// The porch and lawn share a threshold. Manual choices persist independently
// of the temporary opening for pups, carried toys and visiting friends.
function makeEntryDoor(){
  const leaf=home.getObjectByName('Door_Entry'),[x,,z]=ROOM.sockets.door.at;
  let value=+state.entryOpen,assist=0;
  const obstacle=u=>doorBox(leaf.position.x,leaf.position.z,leaf.userData.travel*smooth(u),
    [.087,.211,-1.729,-.008],.012,2.788);
  // A previous quit may have caught the door partway through a close.
  // Restore the clearance separately from the player's requested latch.
  if(extras?.mounted.has('door')&&abs(ballHome.x-x)<2.35&&abs(ballHome.z-z)<1.45){
    if(Number.isFinite(saved.ballMotion?.leaf))value=clamp(saved.ballMotion.leaf);
    if(doorOverlap(ballHome,obstacle(value))){
      for(let j=0;j<=32;j++)if(!doorOverlap(ballHome,obstacle(j/32))){value=j/32;break}
    }
  }
  let solid=obstacle(value);
  function apply(){
    solid=obstacle(value);
    leaf.rotation.y=leaf.userData.travel*smooth(value);
    leaf.updateWorldMatrix(true,true);
  }
  apply();
  function press(){
    if(assist>.1&&!state.entryOpen){notify('先等大家过门，再关好门');return}
    state.entryOpen=!state.entryOpen;
    foley.play('latch',leaf.position,.84,state.entryOpen?1.06:.926);
    if(!extras.mounted.has('door')&&state.entryOpen)notify('点「家居」可以开放门外草坪');
    save();
  }
  function update(dt,f){
    if(tour?.playing&&!inBackground)return;
    let needed=0;
    const watch=p=>{
      const dx=p.x-x,dz=p.z-z;
      if(p.y>2.65||abs(dz)>2.2)return;
      if(manual?.destination==='lawn'&&f.phase==='play'&&p.x< -12.679)return;
      const range=hypot(dx-clamp(dx,-1.62,0),dz-clamp(dz,-.34,.78));
      needed=max(needed,1-ramp(range,.875,1.921));
    };
    if(extras.mounted.has('door')){
      f.pair.forEach(watch);
      if(f.toy&&f.toy.phase!=='flight')watch(f.toy);
      if(f.ball?.air)watch(f.ball);
    }
    if(manual?.visit){
      const act=f.c.act;
      if(act==='hello')needed=max(needed,f.arrival<1?ramp(f.arrival,.887,.998):1);
      if(act==='party')needed=max(needed,1-ramp(f.arrival,.033,.164));
      if(act==='bye'&&f.arrival===1)needed=max(needed,bell(f.u,.154,.281,.919,.998));
    }
    assist=needed;
    const target=max(+state.entryOpen,assist);
    // The distance envelope is also a lower bound after a seek, a hidden
    // window or a high-speed step. Do not close on a trailing ear or tail.
    const next=motionReduced?target:max(assist,value+clamp(target-value,-dt/.56,dt/.493));
    if(abs(value-next)>1e-7){
      // Check the whole leaf arc, including a reduced-motion instant turn.
      // Pause a close on the real ball; don't force open a shut door just
      // because a rolling ball is on its way to it.
      const p=redBall?.position;
      let allowed=next;
      if(p&&extras.mounted.has('door')&&abs(p.x-x)<2.28&&abs(p.z-z)<1.46){
        const slices=max(1,Math.ceil(abs(value-next)*28));
        for(let k=1;k<=slices;k++){
          const u=mix(value,next,k/slices);
          if(doorOverlap(p,obstacle(u),shellRadius+.004)){
            allowed=mix(value,next,(k-1)/slices);break;
          }
        }
      }
      if(allowed!==value){
        const delta=smooth(allowed)-smooth(value);
        value=allowed;apply();
        solid.angular=motionReduced||dt<.001?0:clamp(leaf.userData.travel*delta/dt,-3.5,3.5);
      }
    }
  }
  return {leaf,press,update,get open(){return value>.45},get value(){return value},get assist(){return assist},get solid(){return solid}};
}
// The artist-authored local origin is the hinge or the centre of the runner.
// Compute sweep envelopes once, from the same geometry that renders and picks.
function createCabinets(){
  const entry=makeEntryDoor();
  const parts=new Map(),bodies=new Map();
  const bounds=new THREE.Box3();
  const pose=(d,u)=>{
    if(d.pull||d.slide)d.node.position.z=d.z+d.travel*u;
    else d.node.rotation.y=d.travel*u;
    d.node.updateWorldMatrix(true,true);
  };
  function boxAt(d,u){
    const z=d.z+(d.pull||d.slide?d.travel*u:0),yaw=d.pull||d.slide?0:d.travel*u;
    return doorBox(d.node.position.x,z,yaw,d.local,d.low,d.high);
  }
  const solids=[];
  function movingLeaves(){
    solids.length=0;
    if(extras?.mounted.has('door'))solids.push(entry.solid);
    for(const d of parts.values())if(d.value>0)solids.push(d.solid);
    return solids;
  }
  const saveDoors=()=>{
    state.doors=[...parts.values()].filter(d=>d.open).map(d=>d.node.name);
    save();
  };
  for(const o of home.children){
    const {cabinet,motion,travel,caption}=o.userData;
    if(!cabinet)continue;
    const d={node:o,owner:cabinet,caption,pull:motion==='pull',slide:motion==='slide',travel,z:o.position.z,
      open:state.doors.includes(o.name),value:0,clear:[],low:Infinity,touched:-99};
    for(let i=0;i<=5;i++){
      pose(d,i/5);bounds.setFromObject(o,true);
      const {min:a,max:b}=bounds;
      if(i===0){
        const x=o.position.x,z=o.position.z;
        d.local=[a.x-x,b.x-x,a.z-z,b.z-z];d.high=b.y;
      }
      d.low=min(d.low,a.y);
      d.clear.push([a.x,b.x,a.z,b.z]);
    }
    if(d.open&&d.low<ballRadius*2&&doorOverlap(ballHome,boxAt(d,1)))d.open=false;
    d.value=+d.open;pose(d,d.value);d.solid=boxAt(d,d.value);parts.set(o.name,d);
    if(!bodies.has(cabinet))bodies.set(cabinet,[]);
    bodies.get(cabinet).push(d);
  }
  function nearest(id,point){
    if(id==='Door_Entry'||id==='Cut_Door')return {node:entry.leaf,caption:'入户门',open:entry.open};
    if(parts.has(id))return parts.get(id);
    const options=bodies.get(id);
    if(!options)return;
    if(!point)return options.find(d=>d.open)||options[0];
    const score=d=>{
      const p=d.node.position;
      return hypot(point.x-p.x,point.y-p.y,point.z-p.z)-(d.open?.312:0);
    };
    return [...options].sort((a,b)=>score(a)-score(b))[0];
  }
  function blocked(d,pair,margin=.392){
    return pair?.some(p=>d.clear.some(b=>hitsFootprint(p,b,margin))&&p.y+1.43>d.low);
  }
  function toggle(id){
    if(id==='Door_Entry'){entry.press();return true}
    const d=parts.get(id);
    if(!d)return false;
    if(d.slide&&!d.open){
      const i=Number(id.at(-1));const mate=parts.get('Door_Wardrobe'+(i^1));
      if(mate)mate.open=false;
    }
    if(!d.open){
      if(d.low<ballRadius*2&&d.clear.some(r=>hitsFootprint(ballHome,r))){
        notify('小球挡住了'+d.caption+'，先挪挪它吧');return true;
      }
      if(blocked(d,current?.pair)){notify('等小狗让个位置，再打开'+d.caption);return true}
    }
    d.open=!d.open;d.touched=realTime;
    foley.play(d.pull||d.slide?d.open?'draw':'shut':'latch',d.node.position,.941,d.open?1.08:.914);
    saveDoors();if(!d.slide)notify((d.open?'打开了':'关上了')+d.caption);return true;
  }
  function update(dt,frame){
    if(tour?.playing&&!inBackground)return;
    entry.solid.angular=0;
    entry.update(dt,frame);
    let changed=false;
    for(const d of parts.values()){
      d.solid.angular=d.solid.slide=0;
      if(d.open&&realTime-d.touched>.42&&blocked(d,frame.pair,.526)){
        d.open=false;changed=true;
      }
      if(d.value===+d.open)continue;
      const next=motionReduced?+d.open:clamp(d.value+dt/(d.pull?.387:.409)*(d.open?1:-1));
      const p=redBall?.position;
      const steps=max(1,Math.ceil(abs(next-d.value)*12));
      let free=true;
      if(p)for(let n=1;n<=steps;n++){
        if(doorOverlap(p,boxAt(d,smooth(mix(d.value,next,n/steps))))){free=false;break}
      }
      if(!free)continue;
      const rate=motionReduced||dt<.001?0:d.travel*(smooth(next)-smooth(d.value))/dt;
      d.value=next;d.solid=boxAt(d,smooth(next));
      if(d.pull||d.slide)d.solid.slide=rate;else d.solid.angular=rate;
      pose(d,smooth(next));
    }
    if(changed)saveDoors();
  }
  function clearance(p){
    for(const d of parts.values()){
      if((d.open||d.value>.05)&&d.low<ballRadius*2&&d.clear.some(r=>hitsFootprint(p,r)))return '柜门要从这里经过';
    }
    return '';
  }
  return {parts,nearest,toggle,update,clearance,entry,movingLeaves};
}
