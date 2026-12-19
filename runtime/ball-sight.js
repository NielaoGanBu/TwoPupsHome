// A pup sees through the physical room. A wall that the dollhouse camera
// hides or cuts still blocks both eyes. Only removing the actual partition
// or moving the actual door changes the line of sight.
const ballCone={horizontal:62*PI/180,up:44*PI/180,down:64*PI/180,range:7.6};
function ballAsleep(f=current){
  if(!f)return true;
  // The afternoon nap takes place sitting on the sofa, without a bed pose.
  const asleep=act=>act==='sleep'||act==='nap';
  return asleep(f.c.act)||asleep(manual?.def?.act)||f.pair.some(p=>p.sleep>.0001||p.on==='bed')||
    f.c.act==='wake'&&f.arrival<1;
}
function createBallSight(){
  const local=new THREE.Ray(),world=new THREE.Ray(),broad=new THREE.Box3();
  const a=new V3(),b=new V3(),c=new V3(),hit=new V3(),target=new V3();
  const pupils=[new V3(),new V3()],mid=new V3(),direction=new V3(),optical=new V3();
  const right=new V3(),up=new V3(),point=new V3(),end=new V3();
  const bounds=new THREE.Box3();
  const fixed=[],moving=[];
  let installation,queries=0,rays=0,triangles=0;
  function record(root,dynamic){
    if(root.userData.libraryPart||['Bai','Jin','Toy_Ball'].includes(root.name)||
       floorNames.has(root.name)&&root.name!=='Mudroom')return;
    root.updateWorldMatrix(true,true);
    root.traverse(mesh=>{
      if(!mesh.isMesh||mesh.material?.transparent||mesh.material?.name==='Glass')return;
      const g=mesh.geometry;
      if(!g.boundingBox)g.computeBoundingBox();
      const box=g.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
      if(!dynamic&&(box.max.y<.106||box.min.y>3.29))return;
      const entry={mesh,root,box,pack:roomPointer.index(mesh),inverse:mesh.matrixWorld.clone().invert()};
      (dynamic?moving:fixed).push(entry);
    });
  }
  function build(){
    fixed.length=moving.length=0;
    for(const node of home.children)record(node,!!(node.userData.cabinet||node.userData.entryLeaf||
      /^(Scope_|Cut_(Slice|PressArm|Juice|Needle|Vinyl|Hour|Minute))/.test(node.name)));
    for(const e of extras.mounted.values())record(e.node,true);
    installation=extensionSolids;
  }
  function crosses(entry){
    const {mesh,pack}=entry,g=mesh.geometry;
    const p=g.attributes.position,ix=g.index,indices=ix?.array,len=ix?.count??p.count;
    const tri=(start,stop)=>{
      for(let j=start;j<stop;j+=3){
        a.fromBufferAttribute(p,indices?indices[j]:j);
        b.fromBufferAttribute(p,indices?indices[j+1]:j+1);
        c.fromBufferAttribute(p,indices?indices[j+2]:j+2);
        triangles++;
        if(local.intersectTriangle(a,b,c,false,hit)){
          const distance=hit.distanceToSquared(local.origin);
          if(distance>.000004&&distance<end.distanceToSquared(local.origin)-.000001)return true;
        }
      }
      return false;
    };
    // Static, opaque GLB and installed furniture use model coordinates.
    local.origin.copy(world.origin).applyMatrix4(entry.inverse);
    end.copy(target).applyMatrix4(entry.inverse);
    local.direction.subVectors(end,local.origin).normalize();
    if(!local.intersectsBox(g.boundingBox))return false;
    if(!pack)return tri(0,len);
    const blocks=pack.blocks;
    for(let j=0;j<blocks.length;j+=6){
      broad.min.fromArray(blocks,j);broad.max.fromArray(blocks,j+3);
      if(local.intersectsBox(broad)&&tri(j*32,min(j*32+192,len)))return true;
    }
    return false;
  }
  function blocker(origin){
    rays++;
    world.set(origin,direction.subVectors(target,origin).normalize());
    bounds.min.copy(origin).min(target);bounds.max.copy(origin).max(target);
    for(const list of [fixed,moving])for(let j=0;j<list.length;j++){
      const e=list[j];
      if(e.root.userData.unmounted||e.root.userData.loaned)continue;
      if(list===moving){
        e.mesh.updateWorldMatrix(true,false);
        e.box.copy(e.mesh.geometry.boundingBox).applyMatrix4(e.mesh.matrixWorld);
      }
      if(!bounds.intersectsBox(e.box)||!world.intersectsBox(e.box))continue;
      if(list===moving)e.inverse.copy(e.mesh.matrixWorld).invert();
      if(crosses(e))return e.root.name;
    }
    return '';
  }
  function evaluate(i,ball,detail=false){
    const actor=characters[i],head=actor.bones.Head.matrixWorld;
    // Same pixel centres and cheek surface as portrait.js. Body lean, head
    // tilt, left/right glance and the telescope adjustment are already in
    // world space. An eye hidden by a wink cannot see around a door jamb.
    const face=actor.expression||{},gx=face.gx||0,gy=face.gy||0,ask=face.ask||0;
    const eyelids=face.fold??0;
    const shut=eyelids>.923;
    for(let k=0;k<2;k++){
      const side=signOf(k);
      const x=.784*(side*(i?113:119)+22*gx)/512;
      const y=.026+.49*(160-((i?136:132)+17*gy-4*ask+side*gx*3))/320;
      const u=(y-.083)/.421,co=sqrt(1-u*u),w=(i?.516:.509)*co**.91*(1-.145*u-.038*u*u);
      const z=.032-.042*u+.422*co**.89*sqrt(1-(x/w)**2);
      pupils[k].set(x,y,z).applyMatrix4(head);
    }
    mid.addVectors(...pupils).multiplyScalar(.5);
    optical.setFromMatrixColumn(head,2).normalize();right.setFromMatrixColumn(head,0).normalize();
    up.crossVectors(optical,right).normalize();
    target.set(ball.x,ball.y,ball.z);
    point.subVectors(target,mid);
    const range=point.length(),front=point.dot(optical),side=point.dot(right),rise=point.dot(up);
    const yaw=atan2(side,front),pitch=atan2(rise,hypot(front,side));
    let why=ballAsleep()?'sleep':range>ballCone.range?'range':front<=0?'behind':
      abs(yaw)>ballCone.horizontal?'side':pitch>ballCone.up||pitch< -ballCone.down?'height':shut?'blink':'';
    const blocked=detail?[]:null;
    if(!why){
      if(installation!==extensionSolids)build();
      let clear=false;
      for(let k=0;k<2;k++){
        const closed=face.wink>.91&&k===(current.pair[i].observe?.eye?1:i?0:1);
        const obstacle=closed?'wink':blocker(pupils[k]);
        if(detail)blocked.push(obstacle);
        if(!obstacle){clear=true;if(!detail)break}
      }
      if(!clear)why='occluded';
    }
    queries++;
    if(!detail)return !why;
    return {seen:!why,reason:why||'visible',range,yaw:yaw*180/PI,pitch:pitch*180/PI,
      left:pupils[0].toArray(),right:pupils[1].toArray(),origin:mid.toArray(),
      forward:optical.toArray(),axisX:right.toArray(),axisY:up.toArray(),blocked};
  }
  // Build outside pointer handlers. New mounts rebuild lazily once.
  build();
  return {evaluate,stats:()=>({queries,rays,triangles,fixed:fixed.length,moving:moving.length})};
}
