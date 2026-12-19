// Rest profiles copied from our own plush.py construction. Signed gaps use the
// actual pear and pea cross-sections rather than an axis-aligned head box.
// Roots intentionally bury a little. The free ends receive the larger correction.
function pearRadius(x,y,z,i){
  const u=(y-.083)/.421;
  if(abs(u)>=1)return 0;
  const h=sqrt(1-u*u),w=(i?.516:.509)*h**.91*(1-.145*u-.038*u*u),rz=.422*h**.89;
  const v=(z-.028+.042*u)/rz;
  return abs(v)<1?w*sqrt(1-v*v):0;
}
function peaSection(y,cloth=false){
  const u=(y+.044)/.478;
  if(abs(u)>=1)return;
  const h=(1-u*u)**.37*(1-.179*u)*(cloth?1.022:1);
  return [.406*h,.335*h,-.017*u];
}
function cocoonX(point,cloth){
  const q=peaSection(point.y,cloth);
  if(!q)return 0;
  const z=(point.z-q[2])/q[1];
  return abs(z)<1?q[0]*sqrt(1-z*z):0;
}
function cocoonBack(point,cloth){
  const q=peaSection(point.y,cloth);
  if(!q||abs(point.x)>=q[0])return .39;
  return q[2]-q[1]*sqrt(max(0,1-(point.x/q[0])**2));
}
function flexJointAngle(a,knee,limit){
  const r=abs(a);
  return r<knee?a:Math.sign(a)*(knee+(limit-knee)*Math.tanh((r-knee)/(limit-knee)));
}
function closestInside(x,z,b){
  const left=x-b[0],right=b[1]-x,back=z-b[2],front=b[3]-z,d=min(left,right,back,front);
  if(d<=0)return null;
  return {dx:d===left?-d:d===right?d:0,dz:d===back?-d:d===front?d:0,depth:d};
}
function makeFurnitureHulls(){
  const bounds=[];
  function rect(box,minY,maxY,name){bounds.push({box,minY,maxY,name})}
  for(const b of originalWalls)rect(b,0,3.473,'wall');
  // Split broad assemblies that share a draw call. Sofa, chairs, stools,
  // bedding and the counter have different contact heights.
  for(const [name,headroom] of [
    ['Cut_ArtCase',2.083],['Cut_Easel',.631],['Cut_Pigment',1.296],['Cut_Kiln',.806],
    ['Cut_Bar',1.166],['Cut_Closet',2.449],['Cut_Scope',.38],['Cut_EntryBench',.796],
    ['Cut_FoyerSlats',1.944],['Cut_Fridge',2.079],['Cut_Worktop',1.074],['Cut_Oven',1.16],
    ['Cut_Cart',1.07],['Cut_Kitchen',1.194],['Cut_FruitCabinet',1.269],['Cut_Pantry',2.715],
    ['Cut_DressingSeat',.537],['Cut_Music',1.038],['Cut_Shelf',1.044],['Cut_Tea',.678],
    ['Cut_Console',1.025],['Cut_Reading',.823],['Cut_Desk',1.003],['Cut_GardenBench',.737]
  ]){
    const n=home.getObjectByName(name);
    if(!n)continue;
    const b=new THREE.Box3().setFromObject(n,true);
    if(name==='Cut_Kiln'||name==='Cut_Cart'&&b.max.x-b.min.x>3.021)continue;
    rect([b.min.x,b.max.x,b.min.z,b.max.z],0,headroom,name);
  }
  rect([4.428,7.917,sofaZ(.293),sofaZ(.873)],.529,1.384,'backrest');
  rect([4.428,7.917,sofaZ(.371),sofaZ(1.731)],0,.497,'sofa seat');
  rect([tableX-1.229,tableX+1.229,tableZ-.742,tableZ+.742],.709,.896,'dining rim');
  for(const p of stations.seat)rect([p.x-.416,p.x+.416,p.z+.326,p.z+.451],.384,.962,'chair');
  for(const [x,z] of K.stools)rect([x-.329,x+.329,z-.329,z+.329],0,.792,'stool');
  rect([4.912,8.19,-6.515,-2.837],0,.681,'mattress');
  rect([-1.673,-.549,8.498,9.261],0,.487,'desk stool');
  return (p)=>{
    const list=[];
    if(p.y>2)return list;
    const near=([x,X,z,Z])=>p.x>x-1.26&&p.x<X+1.26&&p.z>z-1.26&&p.z<Z+1.26;
    for(const e of bounds)if(near(e.box))list.push(e);
    for(const box of extensionSolids)if(near(box))list.push({box,minY:0,maxY:.941,name:'extension'});
    return list;
  };
}
let closeFurniture;
// Area-weighted normals for the indexed float meshes of the ears and tails.
// Same vertex order and precision as the normal buffer. No lower-detail
// stand-in, skipped frames or rest normals on a bending surface.
function updatePlushNormals(geo){
  const {position:p,normal:n}=geo.attributes,ix=geo.index;
  if(!ix||p.isInterleavedBufferAttribute||n?.isInterleavedBufferAttribute||
      p.itemSize!==3||n?.itemSize!==3||!(p.array instanceof Float32Array)||!(n.array instanceof Float32Array)){
    geo.computeVertexNormals();return;
  }
  const v=p.array,out=n.array,indices=ix.array;
  out.fill(0);
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
    const x=v[c]-v[b],y=v[c+1]-v[b+1],z=v[c+2]-v[b+2];
    const u=v[a]-v[b],s=v[a+1]-v[b+1],t=v[a+2]-v[b+2];
    const nx=y*t-z*s,ny=z*u-x*t,nz=x*s-y*u;
    out[a]+=nx;out[a+1]+=ny;out[a+2]+=nz;
    out[b]+=nx;out[b+1]+=ny;out[b+2]+=nz;
    out[c]+=nx;out[c+1]+=ny;out[c+2]+=nz;
  }
  for(let i=0;i<out.length;i+=3){
    const x=out[i],y=out[i+1],z=out[i+2],unit=1/(sqrt(x*x+y*y+z*z)||1);
    out[i]=x*unit;out[i+1]=y*unit;out[i+2]=z*unit;
  }
  n.needsUpdate=true;
}
function makeSoftContacts(actor,index){
  const joints=actor.bones,gold=!!index;
  const W=new THREE.Matrix4(),B=new THREE.Matrix4(),H=new THREE.Matrix4(),toLocal=new THREE.Matrix4();
  const p=new V3(),head=new V3(),body=new V3(),spare=new V3(),step=new V3();
  const anchor=new V3(),toArms=new V3(),otherCenter=new V3();
  // The surface can move only relative to its unmodified rest shape. Positions
  // and normals are private to this rig, including fitting-room copies.
  function section(bone,axis,lo,hi,n){
    const node=bone.children.find(q=>q.isMesh);
    const geo=node.geometry=node.geometry.clone(),a=geo.attributes.position;
    const original=a.array.slice();
    a.setUsage(THREE.DynamicDrawUsage);geo.attributes.normal.setUsage(THREE.DynamicDrawUsage);
    const bins=Array.from({length:n},()=>({keys:[],sample:[],delta:new V3(),smooth:new V3(),centroid:new V3()}));
    const ratios=new Float32Array(a.count);
    for(let j=0;j<a.count;j++){
      const value=original[j*3+axis],u=clamp((value-lo)/(hi-lo)),bin=bins[Math.round(u*(n-1))];
      p.fromArray(original,j*3);
      bin.keys.push(j);bin.centroid.add(p);ratios[j]=u;
    }
    for(const bin of bins){
      bin.centroid.multiplyScalar(1/max(1,bin.keys.length));
      const step=max(1,floor(bin.keys.length/16));
      for(let j=0;j<bin.keys.length;j+=step)bin.sample.push(bin.keys[j]);
    }
    geo.computeBoundingSphere();geo.boundingSphere.radius+=.4;
    return {bone,node,geo,a,original,bins,ratios};
  }
  const ears=[joints.EarL,joints.EarR].map(b=>section(b,1,gold?.049:-.083,gold?-.535:.203,17));
  const tail=section(joints.Tail,2,.009,gold?-.389:-.219,16);
  const linear=new V3(),pushScratch=new V3(),weights=[70,56,28,8,1];
  function apply(part,refine){
    const {bins,a,original,geo,ratios}=part,n=bins.length;
    for(let k=0;k<n;k++){
      const mid=bins[k];
      // A smooth spatial bend has no time history and keeps its volume as
      // the joint swings. Clamped endpoints preserve the root seam.
      mid.smooth.set(0,0,0);
      for(let j=-4;j<=4;j++)mid.smooth.addScaledVector(bins[clamp(k+j,0,n-1)].delta,weights[abs(j)]/256);
    }
    for(let j=0;j<ratios.length;j++){
      const q=clamp(ratios[j])*(n-1),k=min(n-2,floor(q)),u=q-k;
      p.fromArray(original,j*3);
      linear.copy(bins[k].smooth).lerp(bins[k+1].smooth,u).multiplyScalar(ramp(q,0,3.2));
      p.add(linear);
      if(q>3.1)refine(p,ratios[j]);
      a.setXYZ(j,p.x,p.y,p.z);
    }
    a.needsUpdate=true;updatePlushNormals(geo);
  }
  const otherInv=new THREE.Matrix4(),headToMesh=new THREE.Matrix4(),bodyToMesh=new THREE.Matrix4();
  const shared=new V3(),moved=new V3();
  const relax=(d,blend=.013)=>.5*(d+sqrt(d*d+blend*blend));
  const fields={earCorrection:0,tailCorrection:0,fold:0,walk:0,contacts:0,earSelf:0,tailSelf:0};
  // Head, shoulders and the neighbour's skull live in different joint frames.
  function earsAt(pose,other,nearby,coat){
    const facing=other?.bones.Head;
    if(facing){otherCenter.set(0,.058,.035).applyMatrix4(facing.matrixWorld);otherInv.copy(facing.matrixWorld).invert()}
    for(const [k,part] of ears.entries()){
      const dir=signOf(k),{node,original,bins}=part;
      W.copy(node.matrixWorld);
      toLocal.copy(W).invert();
      const arm=joints[k?'ArmR':'ArmL'];
      anchor.set(dir*.012,-.047,.042).applyMatrix4(arm.matrixWorld);
      const ax=toArms.copy(actor.paw[k]).sub(anchor),length=max(.01,ax.lengthSq());
      for(const [j,bin] of bins.entries()){
        const u=j/(bins.length-1),flex=ramp(u,gold?.126:.037,gold?.619:.728);
        const delta=bin.delta;delta.set(0,0,0);
        if(!bin.sample.length||flex===0)continue;
        let press=0,back=0,rise=0;
        const worldPush=pushScratch.set(0,0,0);
        for(const id of bin.sample){
          const v=p.fromArray(original,id*3).applyMatrix4(W);
          head.copy(v).applyMatrix4(H);
          const push=pearRadius(head.x,head.y,head.z,index)-head.x*dir;
          press=max(press,push-(.016+.022*(1-flex)));
          if(gold&&u>.437){
            body.copy(v).applyMatrix4(B);
            press=max(press,cocoonX(body,coat)-body.x*dir-.024);
            const d=spare.copy(v).sub(anchor);
            d.addScaledVector(ax,-clamp(d.dot(ax)/length));
            const distance=d.length();
            if(distance<.128){
              back=max(back,.123-distance);rise=max(rise,.105-distance);
            }
          }
          if(facing){
            spare.copy(v).sub(otherCenter);
            const d=hypot(spare.x/.49,spare.y/.381,spare.z/.429);
            if(d<1.035){
              const depth=(1.035-d)*.41;
              back=max(back,depth*.791);rise=max(rise,depth*.711);
            }
          }
          for(const hull of nearby){
            if(v.y>hull.maxY+.017||v.y<hull.minY)continue;
            const pressure=closestInside(v.x,v.z,hull.box);
            if(pressure&&pressure.depth>worldPush.length())worldPush.set(pressure.dx,0,pressure.dz);
          }
        }
        const localMove=spare.set(dir*min(gold?.103:.021,press*.786),min(.062,rise*.44),-min(.122,back));
        const v=step.copy(bin.centroid).applyMatrix4(W);head.copy(v).applyMatrix4(H).add(localMove).applyMatrix4(joints.Head.matrixWorld);
        head.add(worldPush.clampLength(0,.077));
        delta.copy(head).applyMatrix4(toLocal).sub(bin.centroid).multiplyScalar(flex).clampLength(0,gold?.183:.111);
        fields.earCorrection=max(fields.earCorrection,delta.length());fields.earSelf=max(fields.earSelf,press);
        if(delta.lengthSq()>.000144)fields.contacts++;
      }
      headToMesh.copy(toLocal).multiply(joints.Head.matrixWorld);
      const peer=facing&&otherCenter.distanceToSquared(actor.headPos)<2.48;
      apply(part,(v,u)=>{
        const strength=ramp(u,gold?.186:.134,gold?.536:.527);
        const world=shared.copy(v).applyMatrix4(W);
        head.copy(world).applyMatrix4(H);
        const gap=pearRadius(head.x,head.y,head.z,index)-head.x*dir;
        head.x+=dir*relax(gap-.013,.024)*strength;
        moved.copy(head).applyMatrix4(joints.Head.matrixWorld);
        if(peer){
          const pair=spare.copy(moved).applyMatrix4(otherInv);
          const penetration=pearRadius(pair.x,pair.y,pair.z,1-index)-abs(pair.x);
          if(penetration>-.037){
            // Follow the cheek to the rear of the head when the available
            // width is smaller than a free ear. Do not lever the ear out.
            const bend=relax(penetration-.011,.028)*strength;
            head.z-=min(.101,bend*.79);
            head.y+=min(.066,bend*.413);
            head.x-=dir*min(bend*.904,max(0,head.x*dir-pearRadius(head.x,head.y,head.z,index)+.021));
          }
        }
        v.copy(head).applyMatrix4(headToMesh);
      });
    }
  }
  function tailAt(pose,nearby,coat){
    const {node,original,bins}=tail;
    W.copy(node.matrixWorld);toLocal.copy(W).invert();
    const rest=({sofa:.507,chair:.546,stool:.791,nook:.901,mat:.023,edge:.699,bed:.715})[pose.on];
    for(const [k,bin] of bins.entries()){
      const u=k/(bins.length-1),free=ramp(u,.053,.637);
      const delta=bin.delta;delta.set(0,0,0);
      if(!free||!bin.sample.length)continue;
      const pressure=pushScratch.set(0,0,0);let sink=0,lift=0;
      for(const id of bin.sample){
        const v=p.fromArray(original,id*3).applyMatrix4(W);
        body.copy(v).applyMatrix4(B);
        sink=max(sink,body.z-cocoonBack(body,coat)-.019);
        const h=pose.on==='starloft'?min(pose.y+.01,loftSupport(v.x,v.z)):floorAt(v.x,v.z);
        lift=max(lift,(rest!=null?mix(h,rest,clamp(pose.seat+pose.sleep)):h)+.009-v.y);
        for(const hull of nearby){
          if(v.y<hull.minY-.015||v.y>hull.maxY+.019)continue;
          const touch=closestInside(v.x,v.z,hull.box);
          if(!touch)continue;
          if(hull.maxY-v.y<touch.depth&&hull.maxY-v.y<.189)lift=max(lift,hull.maxY-v.y+.011);
          else if(touch.depth>pressure.length())pressure.set(touch.dx,0,touch.dz);
        }
      }
      const at=step.copy(bin.centroid).applyMatrix4(W);
      body.copy(at).applyMatrix4(B);
      body.z-=min(.123,sink);
      if(pressure.lengthSq()>.000049){
        // A tail in front of a seat back curls towards the free hip, not
        // through its owner's coat. Keep its socket anchored.
        body.x+=(index?.106:-.056)*ramp(pressure.length(),.006,.124);
        body.y+=min(.118,.579*pressure.length());
      }
      body.applyMatrix4(joints.Body.matrixWorld);
      body.add(pressure.clampLength(0,.139));body.y+=min(.131,lift);
      body.applyMatrix4(B);
      body.z=min(body.z,cocoonBack(body,coat)+.017);
      body.applyMatrix4(joints.Body.matrixWorld);
      delta.copy(body).applyMatrix4(toLocal).sub(bin.centroid).multiplyScalar(free).clampLength(0,gold?.192:.132);
      fields.tailCorrection=max(fields.tailCorrection,delta.length());fields.tailSelf=max(fields.tailSelf,sink);
      if(delta.lengthSq()>.000144)fields.contacts++;
    }
    bodyToMesh.copy(toLocal).multiply(joints.Body.matrixWorld);
    apply(tail,(v,u)=>{
      body.copy(v).applyMatrix4(W).applyMatrix4(B);
      const press=body.z-cocoonBack(body,coat);
      const shift=ramp(u,.287,.633)*relax(press-.012,.021);
      body.z-=shift;
      v.copy(body).applyMatrix4(bodyToMesh);
    });
  }
  function update(f,other=null,environment=true){
    const pose=f.pair[index];
    for(const key of Object.keys(fields))fields[key]=0;
    H.copy(joints.Head.matrixWorld).invert();B.copy(joints.Body.matrixWorld).invert();
    const nearby=environment&&closeFurniture?closeFurniture(pose):[];
    const coat=!!actor.tailor?.chosen.body&&!actor.tailor?.hidden;
    actor.tailor?.flex(f,pose);
    earsAt(pose,other,nearby,coat);
    tailAt(pose,nearby,coat);
    fields.fold=actor.tailor?.fold||0;
    fields.walk=pose.move||0;
  }
  return {update,ears,tail,fields};
}
function settlePlush(f){
  for(const [i,dog] of characters.entries())dog.soft.update(f,characters[1-i]);
}
