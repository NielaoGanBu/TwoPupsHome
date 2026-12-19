const roomItems=[
  {id:'ball',label:'小球',hint:'轻点推球 · 甩到眼前，谁看见谁追',icon:'ball',nodes:['Toy_Ball']},
  {id:'toys',label:'玩具篮',hint:'吹泡泡、放纸燕或一起拔河',icon:'tug',at:[2.58,.526,6.17],nodes:['Cut_Basket','Toy_Kit']},
  {id:'studio',label:'工作室',hint:'一起画蜡笔画、做陶土',icon:'crayon',at:[A.atelier[0],.92,A.atelier[2]],nodes:['Cut_Easel','Cut_Crayons','Cut_ArtSign']},
  {id:'art.clay',label:'陶轮',hint:'捏一只陶土小动物',icon:'clay',nodes:['Cut_Kiln']},
  {id:'art.crayon',label:'颜料架',hint:'挑一支蜡笔画画',icon:'crayon',nodes:['Cut_Pigment','Cut_Pegboard']}, 
  {id:'case',label:'展柜',hint:'近看作品和收藏',icon:'clay',at:A.cabinet,nodes:['Cut_ArtCase']},
  {id:'bread',label:'分面包',hint:'在餐车边分面包',icon:'bread',event:'afternoon.bread',
    at:[K.pastry[0],1.363,K.pastry[1]],nodes:['Cut_Cart','Cut_Slice0','Cut_Slice1','Cut_Jam']},
  {id:'juice',label:'榨橙汁',hint:'两杯鲜橙汁',icon:'cup',event:'afternoon.juice',
    at:[K.bar[0],1.44,K.bar[1]],nodes:['Cut_Bar','Cut_Juicer','Cut_OrangePress','Cut_PressArm','Cut_Stool0','Cut_Stool1','Cut_Juice0','Cut_Juice1']},
  {id:'vinyl',label:'唱片机',hint:'放一张唱片',icon:'music',at:A.vinyl,nodes:['Cut_Music','Cut_Needle','Cut_Vinyl','Cut_Records']},
  {id:'guitar',label:'合奏',hint:'邀请它们合奏',icon:'music',event:'evening.concert',nodes:['Cut_Guitar','Cut_Stand']},
  {id:'plant',label:'浇花',hint:'给同一盆花浇点水',icon:'drop',at:[A.plant[0],1.571,A.plant[2]],nodes:['Cut_Ficus']},
  {id:'lamp',label:'落地灯',hint:'拉一下灯绳',icon:'bulb',at:A.lamp,nodes:['Cut_FloorLamp']},
  {id:'scope',label:'望远镜',get hint(){return scopeTitle(state.minute,state.day)},icon:'stars',event:'evening.lean',at:A.telescope,
    nodes:['Cut_Scope','Scope_Yoke','Scope_Tube','Scope_Focus']},
  {id:'album',label:'翻游记',hint:'一起翻旅行相册',icon:'diary',event:'afternoon.atlas',at:[1.25,1.043,9.547],nodes:['Cut_Reading']},
  {id:'dining',label:'开饭',hint:'一起做一顿饭',icon:'meal',at:[tableX,1.15,tableZ],nodes:['Cut_Dining','TableBlossom','Cut_Oven','Cut_Kitchen']},
  {id:'closet',label:'衣柜',hint:'打开卧室衣柜',icon:'door',door:'Door_Wardrobe2',at:[8.972,1.539,-4.527]},
  {id:'cupboard',label:'开柜门',hint:'打开餐具柜',icon:'door',door:'Door_Pantry0R',at:[K.pantry[0]+.219,1.832,-5.927]},
  {id:'fridge',label:'冰箱',hint:'拉开冰箱门',icon:'door',door:'Door_FridgeTop',at:[K.fridge[0],1.619,K.fridge[1]+.62]},
  {id:'tea',label:'午睡',hint:'喝完茶，打个盹',icon:'moon',event:'noon.nap',at:A.tea,nodes:['Cut_Tea','Cut_Poufs']},
  {id:'book',label:'共读',hint:'窝在沙发里看书',icon:'diary',event:'morning.book',nodes:['Cut_Sofa','Cut_Throw']},
  {id:'bed',label:'入睡',hint:'回卧室盖好被子',icon:'moon',event:'night.sleep',nodes:['Cut_Bed']},
  {id:'shower',label:'洗澡',hint:'去冲个泡泡浴',icon:'drop',event:'night.rinseJin',nodes:['Cut_Spray','Tray']},
  {id:'photo',label:'拍照',hint:'用纪念柜上的相机拍一张',icon:'camera',nodes:['Cut_ConsoleCamera']}
];
const floorNames=new Set(['Parquet','Carpet','Patch','TeaRug','Mudroom','EntrySill','Tray','BathTile','BathMat','KitchenTile','KitchenMat','DiningRug','Clover','ArtTile','GardenTile','ArtSill','Inlay']);
function branchName(o){
  for(let n=o;n;n=n.parent){if(n.parent===home||n.parent===scene||n.userData.roomItem)return n}
}
function visibleMesh(o){
  for(let n=o;n;n=n.parent)if(!n.visible)return false;
  return true;
}
function setRay(x,y){
  ndc.set(x/viewport.width*2-1,1-y/viewport.height*2);
  ray.setFromCamera(ndc,camera);
}
const groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function floorRay(x,y){
  setRay(x,y);
  const result=new V3(),plane=groundPlane;plane.constant=0;
  if(!ray.ray.intersectPlane(plane,result))return null;
  // Use the tile, rug or parquet height, not the ball centre or another room.
  plane.constant=-floorAt(result.x,result.z);
  return ray.ray.intersectPlane(plane,result);
}
function pick(x,y,touch=false){
  const at=floorRay(x,y);
  const hit=roomPointer.nearest(false);
  const root=hit?branchName(hit.object):null,name=root?.name;
  const work=studio?.select(hit?.object);
  if(work)return {id:'work.'+work,point:hit.point,hint:'近看这件作品'};
  if(['Cut_Rocker','Cut_RockerPlate'].includes(name))return {id:'rocker',point:hit.point,hint:'一枚小太阳'};
  if(name==='Cut_BedEntry'){
    const q=new V3(...A.rocker).project(camera);
    if(hypot(x-(q.x+1)*viewport.width*.5,y-(1-q.y)*viewport.height*.5)<(touch?16:9))
      return {id:'rocker',point:hit.point,hint:'一枚小太阳'};
  }
  const photo=hit&&paperForMesh(hit.object);
  if(photo)return {photo,point:hit.point,hint:photo.place+' · 近看相纸'};
  const offset=props.ball.position.clone().project(camera);
  const radius=ballRadius*viewport.height/view.height;
  const nearBall=hypot(x-(offset.x+1)*viewport.width*.5,y-(1-offset.y)*viewport.height*.5)<max(radius,touch?18:11);
  if(name==='Toy_Ball'||nearBall&&(!hit||floorNames.has(name)||hit.distance>camera.position.distanceTo(props.ball.position)-.35))
    return {ball:true,id:'ball',point:props.ball.position.clone(),hint:roomItems[0].hint};
  for(const d of [0,1])if(root===characters[d].root)return {dog:d,point:hit.point,hint:d?'摸摸小金毛':'摸摸小白'};
  const point=hit?.point||at;
  if(name==='Cut_Console'&&point.y>.991&&abs(point.x-8.535)<.387)
    return {id:'photo',hint:'用柜上的相机拍一张',point};
  const door=roomActions?.cabinets.nearest(name,point);
  if(door)return {id:door.node.name,point,hint:(door.open?'关上':'打开')+door.caption};
  const decoration=extras?.interactionFor(hit?.object);
  if(decoration)return {id:decoration.id,point,hint:decoration.label};
  const obj=roomItems.find(m=>m.nodes?.includes(name));
  if(obj)return {id:obj.id,point,hint:obj.hint};
  const mat=name==='Carpet'||name==='Patch';
  return {point,mat,name,hint:mat&&rug?.surface&&!manual?'点故事毯，敲一支小曲':undefined};
}
function createRoomActions(){
  const canvas=renderer.domElement;
  const cabinets=createCabinets();
  const vinyl=home.getObjectByName('Cut_Vinyl');
  const lamp=home.getObjectByName('Cut_FloorLamp');
  const bulb=put(scene,new THREE.PointLight(0xffb255,0,4.81,1.635),...A.lamp);
  const shade=[];
  lamp.traverse(o=>{
    if(o.isMesh&&o.material.name==='Ink_ffedaa'){
      o.material=o.material.clone();shade.push(o.material);
    }
  });
  const dew=Array.from({length:19},(_,i)=>oval(scene,i%4?0x9bdcd9:0xfffbde,0,0,0,.024,.054,.024));
  const shell=$('#pup-home'),layer=document.createElement('div');
  layer.id='room-tags';layer.hidden=true;shell.append(layer);
  const hint=document.createElement('output'),guide=document.createElement('output');
  hint.id='object-name';guide.id='drop-guide';guide.setAttribute('aria-live','polite');
  hint.hidden=guide.hidden=true;shell.append(hint,guide);
  const strip=document.createElement('div');strip.id='find-ball';strip.className='paper';strip.hidden=true;
  strip.innerHTML='<span>轻点物件 · 拖动小球</span>'+button('placeBall','在全屋点选落点','ball','摆小球')+button('objects','收起互动标记','close','收起');
  $('#controls').append(strip);
  const labels=new Map();
  for(const item of roomItems.filter(m=>m.at||m.id==='ball')){
    const b=document.createElement('button');
    b.type='button';b.dataset.do='roomObject';b.dataset.id=item.id;
    b.setAttribute('aria-label',item.hint);b.title=item.hint;
    b.innerHTML='<i>'+icon(item.icon)+'</i><span>'+item.label+'</span>';
    layer.append(b);labels.set(item,b);
  }
  const ringMat=new THREE.MeshBasicMaterial({color:0x2baf83,transparent:true,opacity:.92,side:THREE.DoubleSide,depthWrite:false,depthTest:false});
  const ring=shape(scene,new THREE.RingGeometry(.253,.321,48),ringMat,0,0,0);
  ring.rotation.x=-PI/2;ring.renderOrder=99;ring.visible=false;
  let mapping=false,placing=false,held=null,hands=null,overAt=0;
  let plantAt=-100,mapLens=null;
  function quiet(){records.quiet()}
  function hide(){
    mapping=placing=false;mapLens=null;layer.hidden=strip.hidden=hint.hidden=true;
    canvas.classList.remove('placing','interactive','ball-hit');
    if(!held)guide.hidden=true;
    ring.visible=false;
    control('objects').setAttribute('aria-pressed','false');
    shell.classList.remove('on-map');
  }
  function overhead(){
    setView('home',true);
    view.yaw=.047;view.pitch=1.061;view.zoom=1;
    frameView(current,0,true);
    $('#notice').classList.remove('visible');
  }
  function dismiss(){
    const lens=mapLens;hide();
    if(lens){restoreLens(lens);control('objects').focus({preventScroll:true})}
    updateInvite();
  }
  function toggle(){
    if(mapping||placing){dismiss();return}
    mapLens=takeLens();
    overhead();mapping=true;shell.classList.add('on-map');
    layer.hidden=strip.hidden=false;control('objects').setAttribute('aria-pressed','true');
    strip.querySelector('span').textContent='点标签或物件';
    strip.querySelector('[data-do=placeBall]').hidden=false;
    projectObjects();strip.querySelector('[data-do=objects]').focus({preventScroll:true});
  }
  function place(){
    if(!mapping)toggle();
    placing=true;mapping=false;
    view.pitch=1.326;view.yaw=0;frameView(current,0,true);
    layer.hidden=true;canvas.classList.add('placing');
    strip.querySelector('span').textContent='点一块空地放下小球';
    strip.querySelector('[data-do=placeBall]').hidden=true;
  }
  function activate(id,allowed=true,stroke=null){
    if(!id)return;
    hint.hidden=true;canvas.classList.remove('interactive','ball-hit');
    if(stories.active)return;
    if(id.startsWith('work.')){studio.examine(Number(id.slice(5)));return}
    if(id==='art.clay'||id==='art.crayon'){hide();studio.start(id.slice(4));return}
    if(id==='case'){hide();studio.command('shelf');return}
    if(id==='studio'){hide();showPanel('studio');return}
    if(id==='closet'){hide();cabinets.toggle('Door_Wardrobe2');desk.show('clothes');return}
    if(id==='rocker'){stories.signal('rocker');return}
    if(cabinets.toggle(id)){
      if(id.startsWith('Door_Wardrobe')&&cabinets.parts.get(id).open)desk.show('clothes');
      return;
    }
    if(extras?.activate(id))return;
    const entry=roomItems.find(a=>a.id===id);
    if(!entry)return;
    hint.hidden=true;
    if(entry.door){cabinets.toggle(entry.door);return}
    if(entry.event){
      hide();requestEvent(entry.event,0,true);return;
    }
    if(id==='toys'){hide();showPanel('toys');return}
    if(id==='photo'){takePhoto();return}
    if(id==='ball'){
      hide();
      if(state.paused)notify('暂停中，拖动红球可以换个位置');
      else {redBall.nudge(allowed&&!ballAsleep(),stroke);if(ballAsleep())notify('轻轻滚一滚，别吵醒它们')}
      return;
    }
    if(id==='dining'){
      hide();
      const meal=state.minute<620?0:state.minute<950?1:2;
      requestEvent('meal.'+menuKeys[meal],0,true);return;
    }
    if(id==='vinyl'){
      hide();
      if(records.playing)records.stop();
      else records.play();
      showPanel('vinyl');return;
    }
    if(id==='lamp'){
      const was=state.lamp??(state.minute<431||state.minute>=1095);
      state.lamp=!was;save();foley.play('light',bulb.position);
      notify(state.lamp?'给晚归的那只留一盏灯':'一起看看窗外的光');stories.signal('lamp');return;
    }
    if(id==='plant'){
      plantAt=realTime;state.watered=state.day;save();
      foley.play('water',new V3(...A.plant),.937);
      notify('小雏菊喝饱了，今天的花开啦');stories.signal('plant');
    }
  }
  function projectObjects(){
    if(!mapping)return;
    const {width,height}=viewport;
    const placed=[];
    const small=width<=710||height<=530;
    for(const [item,b] of labels){
      if(item.id==='scope'&&b.title!==item.hint){b.title=item.hint;b.setAttribute('aria-label',item.hint)}
      const v=item.id==='ball'?props.ball.position.clone():new V3(...item.at);
      v.project(camera);
      const size=small?58:89,top=9,bottom=max(top+1,height-116);
      const left=clamp((1+v.x)*width*.5-(small?29:19),7,width-size-7);
      const y=clamp((1-v.y)*height*.5-43,top,bottom);
      let l=left,t=y,best=Infinity;
      // Try a symmetric ring of candidates. Reserve each rectangle once,
      // including the short landscape strip between the two toolbars.
      for(let ring=0;ring<7;ring++){
        for(let i=-ring;i<=ring;i++)for(let j=-ring;j<=ring;j++){
          if(max(abs(i),abs(j))!==ring)continue;
          const px=clamp(left+i*(size+5),7,width-size-7),py=clamp(y+j*43,top,bottom);
          const cost=(px-left)**2+(py-y)**2;
          if(cost>=best||placed.some(([a,b])=>abs(a-px)<size+1&&abs(b-py)<41))continue;
          best=cost;l=px;t=py;
        }
        if(Number.isFinite(best)&&best<(ring+1)**2*41**2)break;
      }
      placed.push([l,t]);b.hidden=abs(v.x)>1.01||abs(v.y)>1.03;
      const px='translate3d('+Math.round(l)+'px,'+Math.round(t)+'px,0)';
      if(b.style.transform!==px)b.style.transform=px;
    }
  }
  function caption(el,x,y,text,width=182){
    if(el.textContent!==text)el.textContent=text;
    el.hidden=false;
    const left=clamp(x+14,7,viewport.width-width-5),top=clamp(y-63,9,viewport.height-41);
    el.style.transform='translate3d('+Math.round(left)+'px,'+Math.round(top)+'px,0)';
  }
  function hover(x,y){
    if(stories.active||studio.viewing||tour.active||panel||held||mapping){hint.hidden=true;return}
    if(placing){dropPoint(x,y,false);return}
    const now=performance.now();
    if(now-overAt<47)return;
    overAt=now;
    const item=pick(x,y);
    canvas.classList.toggle('interactive',!!item.hint&&!item.ball);
    canvas.classList.toggle('ball-hit',!!item.ball);
    if(item.hint)caption(hint,x,y,item.hint,205);else hint.hidden=true;
  }
  function dropPoint(x,y,dragging){
    const p=floorRay(x,y)||new V3(99,0,99);
    const kind=hands?.kind||'ball';
    let error=x<0||x>=viewport.width||y<0||y>=viewport.height?'画面外':validBall(p)||cabinets.clearance(p);
    if(!error&&(kind==='ball'||!dragging||!manual?.live)&&current.pair.some(d=>
        (d.on==='floor'||d.on==='mat')&&dist(d,p)<.565))error='小狗在这里';
    const stage=!error&&kind!=='ball'?toyStage(kind,p,manual?.live?.stage):null;
    if(!error&&kind!=='ball'&&!stage)error='小狗够不着';
    if(!error){
      // Prevent the projection of a near table edge from accepting a point
      // on the floor far behind it. Rugs and thin floor finishes are allowed.
      const surface=dragSurface();
      if(surface&&!floorNames.has(branchName(surface.object)?.name))error='请放在看得见的空地';
    }
    const valid=!error;
    const drop=valid&&stage?stage.spot:p;
    const floorY=floorAt(drop.x,drop.z);
    ring.visible=true;ring.position.set(drop.x,floorY+.019,drop.z);
    ring.scale.setScalar(max(1,view.height/viewport.height*14/.304));
    ringMat.color.setHex(valid?0x3bb989:0xea6553);
    // Keep the physical depth of the seam and the petals during a drag.
    // Only the red placement warning can be read through furniture.
    ringMat.depthTest=valid;
    guide.classList.toggle('bad',!valid);
    const action=kind==='ball'?(state.paused?'暂停中 · 只摆放':ballAsleep()?'让它们睡吧':'快甩 · 停稳轻放'):playthings[kind].title;
    const message=valid?'✓  '+ballArea(p)+' · '+(dragging?action:'点下放置'):'×  '+error;
    caption(guide,x,y,message,194);
    const lift=({ball:.499,glider:1.33,foam:.904,tug:.497})[kind];
    return {x:p.x,z:p.z,y:floorY+ballRadius+(dragging?lift:0),roll:.724,valid,error,kind,stage:valid?stage:null};
  }
  function begin(e,item){
    const kind=item.ball?'ball':manual?.live?.kind;
    if(tour.active||stories?.active||placing||!kind||!item.ball&&(kind==='ball'||state.paused||item.photo))return false;
    hands={pointer:e.pointerId,x:e.clientX,y:e.clientY,wasLocked:view.locked,kind,history:[],
      allowed:!ballAsleep()&&!state.paused};
    const p=floorRay(e.clientX,e.clientY);
    if(p)hands.history.push({x:p.x,z:p.z,ms:e.timeStamp});
    if(kind==='ball'){
      const pointer=new V3(),center=props.ball.position;
      const plane=new THREE.Plane(new V3(0,1,0),-center.y);
      const at=ray.ray.intersectPlane(plane,pointer);
      const delta=at?hypot(at.x-center.x,at.z-center.z):0;
      const norm=max(.01,hypot(view.eye.x,view.eye.z));
      hands.stroke=delta>.041?{x:(center.x-at.x)/delta,z:(center.z-at.z)/delta}:
        {x:-view.eye.x/norm,z:-view.eye.z/norm};
    }
    hint.hidden=true;
    return true;
  }
  function move(e){
    if(!hands||hands.pointer!==e.pointerId)return false;
    if(!held){
      if(hypot(e.clientX-hands.x,e.clientY-hands.y)<(e.pointerType==='touch'?6:4))return true;
      shell.classList.add('in-hand');canvas.classList.add('holding');
      if(hands.kind==='ball')redBall.grab(hands.allowed);
      foley?.play('pickup',hands.kind==='ball'?props.ball.position:manual?.live?.focus);
    }
    held=dropPoint(e.clientX,e.clientY,true);
    held.movedAt=performance.now();
    const samples=hands.history;
    if(hands.kind==='ball'){
      for(const sample of e.getCoalescedEvents?.()||[]){
        if(sample.timeStamp>=e.timeStamp-.15||sample.timeStamp<=samples.at(-1)?.ms)continue;
        const p=floorRay(sample.clientX,sample.clientY);
        if(p&&(!samples.length||dist(p,samples.at(-1))>.005))samples.push({x:p.x,z:p.z,ms:sample.timeStamp});
      }
      hands.allowed=hands.allowed&&!ballAsleep()&&!ballAttention.protected;
    }
    const last=samples.at(-1);
    if(!last||dist(last,held)>.005)samples.push({x:held.x,z:held.z,ms:e.timeStamp});
    if(samples.length>32)samples.splice(0,samples.length-32);
    if(hands.kind==='ball'){
      const wrist=throwImpulse(samples,e.timeStamp);
      held.lift=wrist?mix(.139,.499,ramp(wrist.y,0,2.66)):.139;
    }
    if(!state.paused&&hands.kind!=='ball'){
      if(manual?.live?.kind!==hands.kind)startPursuit(hands.kind,held,true);
      aimPursuit(manual,held);
    }
    return true;
  }
  function cancel(silent=false,committing=false){
    if(!hands)return false;
    view.locked=hands.wasLocked;hands=null;
    if(held){
      if(!committing&&held.kind==='ball')redBall.cancelGrab();
      else if(!committing&&manual?.live?.held)leavePursuit(false);
      const kind=held.kind;held=null;
      shell.classList.remove('in-hand');canvas.classList.remove('holding');
      ring.visible=false;guide.hidden=true;
      if(!silent)notify(kind==='ball'?'已取消，球还在原处':'收好玩具，回到刚才');
    }
    return true;
  }
  function finish(e){
    if(!hands||e.pointerId!==hands.pointer)return false;
    if(e.type!=='pointerup'){cancel();return true}
    const {kind,history,stroke}=hands;
    const allow=hands.allowed&&!ballAsleep()&&!ballAttention.protected;
    if(!held){
      cancel(true);
      if(kind==='ball'){activate('ball',allow,stroke);ballAttention.handsOff();return true}
      return false;
    }
    const hit=dropPoint(e.clientX,e.clientY,true);
    if(kind==='ball'&&history.length&&dist(hit,history.at(-1))>.006)
      history.push({x:hit.x,z:hit.z,ms:e.timeStamp});
    const v=kind==='ball'&&!state.paused?throwImpulse(history,e.timeStamp):null;
    if(kind==='ball'){
      const height=v?mix(.139,.499,ramp(v.y,0,2.66)):
        mix(held.lift,.041,ramp(performance.now()-held.movedAt,53,154));
      hit.y=floorAt(hit.x,hit.z)+ballRadius+height;
    }
    cancel(true,hit.valid);
    if(hit.valid){
      if(kind==='ball'){
        if(redBall.commit(hit,v,allow)){
          notify(ballAsleep()?'它们还在睡，球照样能玩':v?v.type==='push'?'滚起来了':'飞起来了！':'轻轻放在'+ballArea(hit));
        }else notify('小球碰到门了，已放回原处');
      }else if(manual?.live&&!state.paused)launchPursuit(hit,v);
      hide();
    }else notify(hit.error+'，已放回原处');
    return true;
  }
  function placeAt(x,y){
    if(!placing)return false;
    const hit=dropPoint(x,y,false);
    if(hit.valid){commitBall(hit);hide()}
    else {guide.hidden=true;ring.visible=false;notify(hit.error+'，再换一个位置吧')}
    return true;
  }
  function update(f,dt){
    const lightDay=bell(f.minute,345,437,1061,1193);
    const lampOn=state.lamp==null?1-lightDay:+state.lamp;
    const amount=motionReduced?1:1-exp(-dt*13);
    bulb.intensity=mix(bulb.intensity,state.lamp===true?3.716:0,amount);
    if(state.lamp===false)lighting.lamps[5].intensity=0;
    if(stories.dark)bulb.intensity*=1-stories.dark;
    for(const m of shade){
      m.emissive.setHex(0xffdb82);
      m.emissiveIntensity=(.074+lampOn*.971)*(1-stories.dark);
    }
    const rain=realTime-plantAt;
    for(let i=0;i<dew.length;i++){
      const dot=dew[i],t=clamp((rain-.048*i)/.807);
      dot.visible=t>0&&t<1;
      if(dot.visible)dot.position.set(A.plant[0]+.266*sin(i*2.27),2.161-1.041*t*t,A.plant[2]+.286*cos(i*2.27));
    }
    records.tick(dt,vinyl);
    projectObjects();
  }
  canvas.addEventListener('pointerleave',()=>hint.hidden=true);
  canvas.addEventListener('pointerdown',()=>hint.hidden=true);
  window.addEventListener('keydown',()=>hint.hidden=true);
  return {hover,begin,move,cancel,finish,placeAt,activate,cabinets,quiet,update,toggle,hide,dismiss,place,
    get holdingBall(){return hands?.kind==='ball'},
    get held(){return held},get holding(){return !!hands},get mapping(){return mapping||placing},
    get placing(){return placing},get spinning(){return records.playing},get lamp(){return bulb.intensity}};
}
