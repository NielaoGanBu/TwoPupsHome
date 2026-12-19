// Local content extension protocol v1. Declarative item definitions persist,
// trusted game code can re-register optional handlers on puphome:ready.
// Neither receipt IDs nor saved inventory are a purchase validation system.
function createExtensions(){
  const copy=v=>JSON.parse(JSON.stringify(v));
  const assert=(ok,reason)=>{if(!ok)throw new Error('PupHome v1 · '+reason)};
  const key=s=>typeof s==='string'&&/^[a-z][a-z0-9_.-]{1,69}$/.test(s)&&!['constructor','prototype','toString'].includes(s);
  const supported={head:['sprout','ribbon','flower','beret','baker'],neck:['bow','scarf'],
    body:['stripe','sailor','overalls','apron','comet','vest','argyle','porcelain','fireflies'],
    furniture:['radio','plant','pouf','phone','tulips','wind','bath','planet'],room:['porch','lawn','arcade','loft']};
  const wearSlots=['head','neck','body'];
  const ids=['bai','jin'];
  const savedExt=saved.collection?.version===1?saved.collection:{};
  const db=state.collection={version:1,definitions:[],owned:{},receipts:{},sockets:{},outfits:{bai:{},jin:{}},furniture:{},rooms:{}};
  const legacy=saved.collection?.version===0?saved.collection:{};
  const catalog=new Map(),sockets=new Map(),mounted=new Map(),worn=new Map(),listeners=new Map();
  const origin=ROOM.sockets.window;
  sockets.set('window',{type:'furniture',...copy(origin)});
  sockets.set('door',{type:'room',...copy(ROOM.sockets.door)});
  for(const [id,s] of Object.entries(ROOM.sockets))if(s.type)sockets.set(id,copy(s));
  let restoring=true;
  function changed(type,id){
    if(restoring)return;
    save();window.dispatchEvent(new CustomEvent('puphome:change',{detail:{version:1,type,id}}));
  }
  function fields(def){
    assert(def?.version===1&&key(def.id),'无效版本或 ID');
    const kind=def.kind,slot=kind==='wearable'?def.slot:kind;
    assert(['wearable','furniture','room'].includes(kind)&&Object.hasOwn(supported,slot)&&
      supported[slot].includes(def.shape)&&(!(kind==='wearable')||wearSlots.includes(slot)),'挂点或模型类型不支持');
    const color=def.color||'#80b59d';
    assert(/^#[0-9a-f]{6}$/i.test(color),'颜色需要六位十六进制数');
    const label=String(def.label||def.id).slice(0,44);
    const allowed=def.for??ids;
    assert(Array.isArray(allowed)&&allowed.length>0&&allowed.every(p=>ids.includes(p)),'未知角色');
    const item={version:1,id:def.id,label,kind,shape:def.shape,color};
    if(kind==='wearable'){item.slot=slot;item.for=[...new Set(allowed)]}
    if(kind==='furniture'){
      const size=def.size||[.774,.615];
      assert(Array.isArray(size)&&size.length===2&&size.every(n=>Number.isFinite(n)&&n>=.413&&n<=1.35),'家具尺寸越界');
      item.size=[...size];
      assert(!def.action||key(def.action),'交互 ID 无效');
      item.action=def.action||'object.toggle';
    }
    if(kind==='room')item.action=def.action&&key(def.action)?def.action:'porch.chime';
    return item;
  }
  function define(raw){
    const d=fields(raw);
    if(catalog.has(d.id)){
      assert(JSON.stringify(catalog.get(d.id))===JSON.stringify(d),'同名物品定义冲突');
    }else{
      catalog.set(d.id,d);db.definitions.push(d);
      changed('register',d.id);
    }
    return copy(d);
  }
  function grant(payload){
    assert(payload?.version===1&&key(payload.receipt),'缺少奖励流水号');
    assert(Array.isArray(payload.items)&&payload.items.length>0,'奖励为空');
    const subtotal=new Map();
    for(const {id,qty=1} of payload.items){
      assert(catalog.has(id),'未知物品 '+id);assert(Number.isSafeInteger(qty)&&qty>0&&qty<=999,'数量无效');
      subtotal.set(id,(subtotal.get(id)||0)+qty);
    }
    const signature=JSON.stringify([...subtotal].sort(([a],[b])=>a.localeCompare(b)));
    if(Object.hasOwn(db.receipts,payload.receipt)){
      assert(db.receipts[payload.receipt]===signature,'重复流水内容不同');
      return {accepted:false,duplicate:true};
    }
    for(const [id,qty] of subtotal)assert((db.owned[id]||0)+qty<=9999,'持有量超过上限');
    for(const [id,qty] of subtotal)db.owned[id]=(db.owned[id]||0)+qty;
    db.receipts[payload.receipt]=signature;
    changed('grant',payload.receipt);return {accepted:true,duplicate:false,added:Object.fromEntries(subtotal)};
  }
  function free(id){
    const wearing=ids.flatMap(dog=>Object.values(db.outfits[dog]));
    return (db.owned[id]||0)-[...wearing,...Object.values(db.furniture),...Object.values(db.rooms)].filter(s=>s===id).length;
  }
  function getItem(id,kind){
    const def=catalog.get(id);
    assert(def&&def.kind===kind,'未知的'+kind+'物品');
    assert(free(id)>0,'未持有或正在使用 '+id);
    return def;
  }
  function markMeshes(g){
    g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  }
  function refreshOutfit(dog){
    const actor=characters[ids.indexOf(dog)];
    const chosen=Object.fromEntries(Object.entries(db.outfits[dog]).map(([slot,id])=>[slot,catalog.get(id)]));
    const refs=actor.tailor.apply(chosen);
    for(const slot of wearSlots){
      const key=dog+'.'+slot;
      worn.delete(key);
      if(refs.has(slot))worn.set(key,refs.get(slot));
    }
  }
  function unequip(dog,slot,persist=true){
    assert(ids.includes(dog)&&wearSlots.includes(slot),'角色或衣柜位置无效');
    const ref=dog+'.'+slot;
    delete db.outfits[dog][slot];refreshOutfit(dog);
    if(persist)changed('unequip',ref);
    return true;
  }
  function equip(dog,id){
    assert(ids.includes(dog),'角色无效');
    if(Object.values(db.outfits[dog]).includes(id))return true;
    const item=getItem(id,'wearable');assert(item.for.includes(dog),'这件衣服不适合该角色');
    db.outfits[dog][item.slot]=id;refreshOutfit(dog);changed('equip',id);return true;
  }
  function changeOutfits(next){
    // Validate both pups and stock before either new outfit is persisted.
    const load=new Map(),out={bai:{},jin:{}};
    for(const dog of ids){
      for(const [slot,id] of Object.entries(next[dog]||{})){
        const item=catalog.get(id);
        assert(item?.kind==='wearable'&&item.slot===slot&&item.for.includes(dog),'装扮不适合这个位置');
        load.set(id,(load.get(id)||0)+1);
        assert(load.get(id)<=db.owned[id],'没有足够的装扮');
        out[dog][slot]=id;
      }
    }
    db.outfits=out;
    for(const dog of ids)refreshOutfit(dog);
    changed('outfits','both');return true;
  }
  function furnitureModel(root,item){
    const c=parseInt(item.color.slice(1),16);
    if(item.shape==='radio'){
      cube(root,0x764538,0,.277,0,.76,.475,.416);
      cube(root,c,0,.278,.213,.709,.419,.032);
      for(let i=-2;i<=2;i++)cube(root,0xffebc4,-.13,.268+i*.046,.239,.261-.019*abs(i),.019,.022);
      for(let i=0;i<2;i++)disc(root,0xffdfa5,.197,.192+i*.179,.264,.071,.058).rotation.x=PI/2;
      for(const k of [-1,1]){
        cube(root,0xbf784e,k*.25,.557,0,.052,.109,.062);
        cube(root,0x764538,k*.266,.033,0,.105,.066,.357);
      }
      cube(root,0xcb8854,0,.627,0,.535,.057,.076);
    }else if(item.shape==='plant'){
      disc(root,c,0,.219,0,.283,.427);
      disc(root,0x764423,0,.436,0,.261,.024);
      for(let i=0;i<7;i++){
        const a=i*TAU/7;
        oval(root,0x709f65,.136*cos(a),.615+.062*cos(a*3),.136*sin(a),.097,.23,.081).rotation.z=-.501*cos(a);
      }
    }else{
      oval(root,c,0,.178,0,.388,.179,.302);
      const cord=ring(root,0xffe7c3,0,.18,0,.385,.01);cord.scale.y=.782;
      oval(root,0xffcc98,0,.351,0,.052,.018,.052);
    }
    root.scale.set(item.size[0]/.8,1,item.size[1]/.634);
  }
  function porch(root,c){
    const size=3.24,len=4.48;
    cube(root,0xb7784e,-len/2,-.187,0,len,.37,size);
    for(let j=0;j<10;j++)cube(root,j%2?0xf1c79c:0xefd1ac,-len*.5,-.031,(j-4.5)*.324,len-.01,.059,.316);
    for(const side of [-1,1]){
      for(let j=0;j<9;j++)cube(root,c,-.221-j*.499,.441,side*1.578,.085,.873,.074);
      cube(root,0xcf8657,-2.235,.89,side*1.578,4.456,.086,.101);
      cube(root,0xe3a775,0,.31,side*1.268,.119,.635,.644);
    }
    for(let j=0;j<7;j++)cube(root,c,-4.433,.441,(j-3)*.494,.086,.871,.082);
    cube(root,0xcf8657,-4.433,.886,0,.111,.092,3.23);
    // A brass bell on the end of the rail is the room's own interaction.
    disc(root,0x865338,-4.333,1.179,-.538,.038,.689);
    cube(root,0x865338,-4.235,1.519,-.538,.276,.061,.08);
    disc(root,0xefa443,-4.122,1.364,-.538,.116,.208);
    oval(root,0xffe7a2,-4.122,1.231,-.538,.052);
  }
  function rebuildWorld(){
    rooms.splice(1);portals=[];extensionSolids=[];blocks.splice(fixedBlocks.length);
    for(const [socket,t] of mounted){
      if(t.room){rooms.push(t.room);portals.push(t.portal)}
      for(const b of (t.solid?[t.solid]:t.contours||[])){
        const [x0,x1,z0,z1]=b;
        extensionSolids.push(b);blocks.push([x0-.506,x1+.506,z0-.506,z1+.506]);
      }
    }
    home.getObjectByName(ROOM.sockets.arcade.wall).userData.unmounted=!!db.rooms.arcade;
    rebuildGraph();
    if(!restoring&&ready){
      rebuildDay();
      if(view.mode==='home')frameView(current,0,true);
    }
  }
  function registerSocket(spec){
    const {id,at,width,depth,parent='home'}=spec||{};
    assert(spec?.version===1&&key(id),'挂点编号或版本无效');
    assert(Array.isArray(at)&&at.length===3&&at.every(Number.isFinite)&&at[1]===0,'挂点应位于地面');
    assert([width,depth].every(n=>Number.isFinite(n)&&n>=.413&&n<=1.35),'挂点尺寸不支持');
    const room=parent==='home'?rooms[0]:mounted.get(parent)?.room;
    assert(room,'请先安装对应的房间');
    const [x,,z]=at;
    const rect=[x-width/2,x+width/2,z-depth/2,z+depth/2];
    const overlap=(a,b)=>a[0]<b[1]+.045&&a[1]>b[0]-.045&&a[2]<b[3]+.045&&a[3]>b[2]-.045;
    const entry={version:1,id,type:'furniture',parent,at:[...at],width,depth};
    if(sockets.has(id)){
      assert(JSON.stringify(sockets.get(id))===JSON.stringify(entry),'挂点标识冲突');return copy(entry);
    }
    assert(includesPoint(room.floor,{x:rect[0],z:rect[2]},.128)&&includesPoint(room.floor,{x:rect[1],z:rect[3]},.128),
      '超出可用地面');
    for(const m of sockets.values())if(m.type==='furniture'){
      const [u,,v]=m.at;assert(!overlap(rect,[u-m.width/2,u+m.width/2,v-m.depth/2,v+m.depth/2]),'挂点重叠');
    }
    assert(![...floorSolids,...originalWalls,...portals].some(b=>overlap(rect,b)),'与墙、门或家具相交');
    const checkpoints=Object.values(stations).flat().map(gate);
    assert(!checkpoints.some(p=>hitsFootprint(p,rect,.603)),'需要保留活动站位');
    assert(!overlap(rect,[-1.642,3.797,.76,5.007]),'需要保留地毯活动区');
    db.sockets[id]=entry;sockets.set(id,entry);changed('socket',id);
    return copy(entry);
  }
  function unregisterSocket(id){
    assert(Object.hasOwn(db.sockets,id)&&!mounted.has(id),'挂点已经占用或属于内建布局');
    sockets.delete(id);delete db.sockets[id];changed('unsocket',id);
    return true;
  }
  function mount(socket,id){
    const spot=sockets.get(socket);
    assert(spot&&!mounted.has(socket),'挂点不存在或已占用');
    const item=getItem(id,spot.type);
    const [x,y,z]=spot.at,entry={item,socket,active:false};
    if(item.kind==='room'&&item.shape!=='porch'){
      assert(socket===(item.shape==='lawn'?'door':item.shape),'这个房间需要它自己的出入口');
      Object.assign(entry,annexEntry(spot,item));
      assert(restoring||!entry.contours.some(b=>hitsFootprint(ballHome,b)),'请先挪开小球');
      assert(!current?.pair.some(p=>entry.contours.some(b=>hitsFootprint(p,b,.482))),'请等小狗让开');
    }else
    if(item.kind==='room'){
      assert(socket==='door','露台要装在玄关');
      const origin=-10,zc=spot.at[2];
      entry.room={id:item.id,label:item.label,floor:[origin-4.48,origin,zc-1.62,zc+1.62],walk:[origin-3.927,origin-.48,zc-1.057,zc+1.057]};
      entry.portal=[origin-.618,origin+.78,zc-.24,zc+.206];
      entry.contours=[[-11.997,-10.143,3.553,4.205]];
    }else{
      const [w,d]=item.size;
      assert(w<=spot.width&&d<=spot.depth,'家具超出挂点');
      entry.solid=[x-w*.5,x+w*.5,z-d*.5,z+d*.5];
      assert(restoring||!hitsFootprint(ballHome,entry.solid),'请先挪开小球');
      assert(!current?.pair.some(p=>hitsFootprint(p,entry.solid,.531)),'小狗需要先让开');
      if(manual&&!manual.live){
        const routes=[...manual.stages.map(c=>c.paths),manual.back];
        const barrier=[entry.solid[0]-.506,entry.solid[1]+.506,entry.solid[2]-.506,entry.solid[3]+.506];
        blocks.push(barrier);
        try{
          assert(!routes.some(pair=>pair.some(r=>r.points.some((q,i)=>i>0&&!clearPath(r.points[i-1],q)))),
            '家具占用了本次邀约路线');
        }finally{blocks.pop()}
      }
    }
    if(socket==='door')Object.defineProperty(entry.contours[0],'doorSweep',{value:true});
    const root=entry.node=group(scene,item.kind==='room'&&socket==='door'?-10:x,y,z);
    root.name='Mounted_'+socket;root.userData.roomItem='addon.'+socket;
    if(item.kind==='room'){
      if(!furnishAnnex(entry)){
        porch(root,parseInt(item.color.slice(1),16));
        sockets.set(socket+'.shelf',{type:'furniture',at:[-13.32,0,z-.966],width:.926,depth:.809,parent:socket});
      }
      if(item.shape==='lawn'){
        sockets.set('garden.wind',{type:'furniture',at:[-15.27,0,5.085],width:.715,depth:.686,parent:socket});
        sockets.set('garden.bath',{type:'furniture',at:[-10.591,0,.617],width:.774,depth:.793,parent:socket});
      }
      db.rooms[socket]=id;
    }else{
      if(!furnishAnnex(entry))furnitureModel(root,item);db.furniture[socket]=id;
    }
    markMeshes(root);
    const at=entry.room?[-4.133,1.346,-.537]:[0,.581,.062];
    entry.glow=put(root,new THREE.PointLight(0xffc886,0,2.315),...at);
    if(entry.item.kind==='room')entry.glow.visible=false;
    mounted.set(socket,entry);
    try{
      rebuildWorld();
      if(entry.solid||entry.contours){
        assert(restoring||floorInside(redBall?.position||ballHome),'会挡住小球的通路');
        assert(Object.values(stations).flat().map(gate).every(canApproach),'会切断日常活动路线');
      }
    }catch(error){remove(socket,true);throw error}
    changed('mount',id);return true;
  }
  function remove(socket,force=false){
    const item=mounted.get(socket);
    assert(item,'挂点为空');
    if(item.storey&&!force)assert(!manual&&!current.pair.some(p=>p.on==='starloft'),'请等两只下楼');
    if(item.room&&!force){
      assert(![...sockets].some(([k,b])=>b.parent===socket&&mounted.has(k)),'请先收起房间内的家具');
      assert(!hitsFootprint(ballHome,item.room.floor)&&!current?.pair.some(p=>includesPoint(item.room.floor,p))&&
        !manual?.base.pair.some(p=>includesPoint(item.room.floor,p)),'请先把小球和小狗带回屋里');
      assert(!manual,'请等本次邀请结束再收起房间');
    }
    if(item.room||item.storey){
      for(const [k,v] of sockets)if(v.parent===socket){sockets.delete(k);delete db.sockets[k]}
      delete db.rooms[socket];
    }
    else delete db.furniture[socket];
    item.node.removeFromParent();mounted.delete(socket);rebuildWorld();
    if(!force)changed('remove',item.item.id);
    return true;
  }
  function interactionFor(o){
    const node=branchName(o),id=node?.userData.roomItem;
    if(!id)return;
    return {id,label:mounted.get(id.slice(6))?.item.label};
  }
  function activate(id){
    if(!id?.startsWith('addon.'))return false;
    const socket=id.slice(6),t=mounted.get(socket);
    if(!t)return false;
    if(outings?.activate(t))return true;
    t.active=!t.active;t.glow.intensity=t.active?1.853:0;
    foley.play(t.room?'glass':'light',t.node.position,.896);
    let message=t.item.label+(t.active?' · 亮起来了':' · 休息一下');
    const handler=listeners.get(t.item.action);
    if(handler){
      try{
        const result=handler({id:t.item.id,socket,active:t.active,version:1});
        if(typeof result==='string')message=result;
      }catch{message='这个物件暂时没有回应'}
    }
    notify(message);return true;
  }
  // Restore only validated definitions. Malformed or stale optional records do
  // not prevent the base game, original diary or refrigerator photo loading.
  const recover=fn=>{try{fn()}catch{}};
  for(const p of [...initialWear,...prizes])define(p.def);
  for(const def of Array.isArray(savedExt.definitions)?savedExt.definitions:[])recover(()=>define(def));
  for(const [id,count] of Object.entries(savedExt.owned||legacy.owned||{})){
    if(catalog.has(id)&&Number.isInteger(count)&&count>0&&count<=9999)db.owned[id]=count;
  }
  for(const [id,value] of Object.entries(savedExt.receipts||{}))if(key(id)&&typeof value==='string')db.receipts[id]=value;
  for(const p of initialWear)db.owned[p.id]=max(2,db.owned[p.id]||0);
  for(const dog of ids){
    const outfit=savedExt.outfits?.[dog]||{};
    // Interim colour-card IDs now identify shirts. An already equipped
    // shirt wins when a pre-release save contains both fields.
    for(const slot of wearSlots){
      const id=outfit[slot]||(slot==='body'?outfit.skin:null);
      if(id&&catalog.get(id)?.slot===slot)recover(()=>equip(dog,id));
    }
  }
  for(const [socket,id] of Object.entries(savedExt.rooms||{}))recover(()=>mount(socket,id));
  for(const spec of Object.values(savedExt.sockets||{}))recover(()=>registerSocket(spec));
  for(const [socket,id] of Object.entries(savedExt.furniture||{}))recover(()=>mount(socket,id));
  restoring=false;
  const api={
    version:1,
    catalog:{define,list:()=>copy(db.definitions)},
    rewards:{grant},
    inventory:{snapshot:()=>copy(db),count:id=>catalog.has(id)?db.owned[id]||0:0,available:id=>catalog.has(id)?free(id):0},
    wardrobe:{
      list:dog=>copy([...catalog.values()].filter(a=>a.kind==='wearable'&&a.for.includes(dog)&&db.owned[a.id])),
      outfit:dog=>copy(db.outfits[dog]||{}),equip,changeOutfits,unequip:(dog,slot)=>unequip(dog,slot)
    },
    world:{
      sockets:()=>copy(Object.fromEntries(sockets)),registerSocket,unregisterSocket,place:mount,remove:socket=>remove(socket),
      inspect:()=>copy({rooms,levels:[...mounted.values()].map(s=>s.storey).filter(Boolean),obstacles:extensionSolids,portals,placed:[...mounted].map(([key,m])=>({key,id:m.item.id,active:m.active}))}),
      path:(a,b)=>{assert(isWalkable(a)&&isWalkable(b),'不能落脚');return walkPath(a,b).map(p=>({x:p.x,z:p.z}))},
      registerInteraction:(id,fn)=>{
        assert(key(id)&&typeof fn==='function','必须提供交互编号与回调');
        listeners.set(id,fn);return ()=>{if(listeners.get(id)===fn)listeners.delete(id)};
      },
      interact:socket=>activate('addon.'+socket)
    },
    events:{
      list:()=>[...library.values()].map(c=>({id:c.id,title:c.title,seconds:c.seconds,loop:!!c.loop,steps:c.sequence?.map(s=>s.id)})),
      start:id=>requestEvent(id,0,true),extend:extendEvent,stop:endEvent,
      status:()=>({day:state.day,minute:state.minute,paused:state.paused,id:manual?.id||current.c.id,
        phase:current.phase||'daily',elapsed:current.elapsed,round:current.round,invited:!!manual,
        ball:ballAttention?.phase||'',watching:ballAttention?.visible||0,runners:(current.ballWalk||0)&(current.ballEyes||0)})
    }
  };
  window.PupHome=Object.freeze({version:1,v1:api});
  return {pickables:()=>[...mounted.values()].map(t=>t.node),interactionFor,activate,
    get mounted(){return mounted},get worn(){return worn}};
}
