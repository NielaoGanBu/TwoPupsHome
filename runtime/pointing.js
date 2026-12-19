// Pointer picking is not a render pass. Reject invisible subtrees and low
// floor finishes *before* testing triangles. The same query handles taps,
// hover, ball placement and carried toys. Actual geometry still decides
// doors, sloping edges, moving props and the cutaway around the camera.
const roomPointer=(()=>{
  const packs=new WeakMap();
  const block=64, stride=block*3;
  const local=new THREE.Ray(),inv=new THREE.Matrix4(),box=new THREE.Box3();
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  const contact=new THREE.Vector3(),hits=[];
  // Blender writes consecutive triangles for each physical part of a
  // combined mesh. Index those short runs in mesh-local space, so a
  // swinging door uses the same index at every angle. No change to
  // triangle order, draw ranges, materials, Three.js or GPU buffers.
  function index(mesh){
    const g=mesh.geometry,p=g.attributes.position,ix=g.index;
    if(!ix||ix.count<stride*2||p.usage!==THREE.StaticDrawUsage||p.isInterleavedBufferAttribute||
       !(p.array instanceof Float32Array)||p.itemSize!==3||p.normalized||mesh.isSkinnedMesh||
       mesh.isInstancedMesh||mesh.isBatchedMesh||mesh.morphTargetInfluences||Array.isArray(mesh.material)||
       mesh.raycast!==THREE.Mesh.prototype.raycast||g.drawRange.start!==0||g.drawRange.count<ix.count)return;
    const old=packs.get(g);
    if(old){
      // Never use stale bounds or rebuild animated vertex data in an input
      // handler. A geometry whose position/index stream changed falls back.
      if(old.p===p&&old.ix===ix&&old.pv===p.version&&old.iv===ix.version)return old;
      return;
    }
    const v=p.array,ids=ix.array,end=ix.count,n=Math.ceil(end/stride);
    const blocks=new Float64Array(n*6);
    const all=new THREE.Box3();
    for(let j=0;j<n;j++){
      const limit=min((j+1)*stride,end);
      let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
      for(let i=j*stride;i<limit;i++){
        const o=ids[i]*3,x=v[o],y=v[o+1],z=v[o+2];
        x0=min(x0,x);y0=min(y0,y);z0=min(z0,z);x1=max(x1,x);y1=max(y1,y);z1=max(z1,z);
      }
      // A small conservative margin protects grazing rays on a flat face.
      box.min.set(x0-1e-6,y0-1e-6,z0-1e-6);box.max.set(x1+1e-6,y1+1e-6,z1+1e-6);
      box.min.toArray(blocks,j*6);box.max.toArray(blocks,j*6+3);all.union(box);
    }
    const entry={blocks,all,p,ix,pv:p.version,iv:ix.version};
    packs.set(g,entry);return entry;
  }
  function prime(root){
    root.traverse(node=>{if(node.isMesh)index(node)});
  }
  function upperBound(m,bounds){
    const w=m.elements,lo=bounds.min,hi=bounds.max;
    return w[13]+w[1]*(w[1]<0?lo.x:hi.x)+w[5]*(w[5]<0?lo.y:hi.y)+w[9]*(w[9]<0?lo.z:hi.z);
  }
  function nearest(drag){
    let best=null;
    function offer(h){
      if((!best||h.distance<best.distance)&&(!drag||h.point.y>.105)&&!reveal.clipped?.(h))best=h;
    }
    function intersect(mesh){
      if(!mesh.layers.test(ray.layers)||mesh.material?.transparent||(!drag&&mesh.material?.name==='Glass'))return;
      if(drag){
        const name=branchName(mesh)?.name;
        if(name==='Bai'||name==='Jin'||name==='Toy_Ball')return;
      }
      const pack=index(mesh);
      if(!pack){
        // Tiny and deforming meshes keep the engine's own ray test.
        mesh.raycast(ray,hits);
        for(let i=0;i<hits.length;i++)offer(hits[i]);
        hits.length=0;return;
      }
      const {blocks,all,p,ix}=pack,w=mesh.matrixWorld;
      if(drag&&upperBound(w,all)<=.105)return;
      local.copy(ray.ray).applyMatrix4(inv.copy(w).invert());
      if(!local.intersectsBox(all))return;
      const side=mesh.material.side,back=side===THREE.BackSide,cull=side!==THREE.DoubleSide;
      const vertex=p.array,ids=ix.array;
      for(let j=0;j<blocks.length;j+=6){
        box.min.fromArray(blocks,j);box.max.fromArray(blocks,j+3);
        if(!local.intersectsBox(box))continue;
        const begin=j/6*stride,end=min(begin+stride,ix.count);
        for(let k=begin;k<end;k+=3){
          a.fromArray(vertex,ids[k]*3);b.fromArray(vertex,ids[k+1]*3);c.fromArray(vertex,ids[k+2]*3);
          if(!local.intersectTriangle(back?c:a,b,back?a:c,cull,contact))continue;
          contact.applyMatrix4(w);
          if(drag&&contact.y<=.105)continue;
          const distance=ray.ray.origin.distanceTo(contact);
          if(distance<ray.near||distance>ray.far||best&&distance>=best.distance)continue;
          offer({object:mesh,point:contact.clone(),distance});
        }
      }
    }
    function visit(node){
      if(!node.visible)return;
      if(node.isMesh)intersect(node);
      for(let i=0;i<node.children.length;i++)visit(node.children[i]);
    }
    visit(home);
    if(!drag&&studio)for(const node of studio.pickables())if(visibleMesh(node))visit(node);
    if(extras)for(const m of extras.mounted.values())if(visibleMesh(m.node))visit(m.node);
    return best;
  }
  // The pups reuse the immutable triangle index, never the camera ray,
  // cutaway, DOM visibility, viewport or the result of pointer picking.
  return {prime,nearest,index};
})();
function dragSurface(){return roomPointer.nearest(true)}
