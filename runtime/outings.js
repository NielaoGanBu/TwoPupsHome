const excursions={
  lawn:{title:'草地接力赛',line:'飞盘往哪儿飞？',action:'掷飞盘',seconds:26,
    marks:[pos(-15.039,2.575,.708),pos(-12.865,2.575,-.708)]},
  arcade:{title:'叮叮！双爪弹珠台',line:'看准弹珠碰到挡板时拍一下',action:'弹一下',seconds:24,
    marks:[pos(5.568,12.312,.185),pos(6.774,12.312,-.185)]},
  loft:{title:'阁楼里接住一颗星',line:'替两只点亮头顶的星座',action:'点星星',seconds:23,marks:starPerch}
};
function stationMotion(f){
  const {u,c,active:t,weight:w,pair}=f;
  if(f.arrival<1)return;
  for(const [i,p] of pair.entries()){
    const s=signOf(i),pulse=sin(t*4.371+i*2.096),k=i?0:1;
    const m=p.mime={arms:[0,0],spread:[0,0],opacity:w};
    if(c.act==='disc'){
      const fraction=discTime(t),turn=floor(fraction)%2;
      const toss=wrap(fraction,1);
      const caught=i===turn?1-ramp(toss,.15,.37):ramp(toss,.686,.85);
      const motion=sin(t*3.019+i*PI)*w;
      const start=pos(p.x,p.z,p.r);
      const set=bell(toss,.014,.109,.151,.255),launch=bell(toss,.14,.228,.306,.489);
      const ready=bell(toss,.543,.71,.861,.99);
      p.z+=.237*motion;p.x+=.114*s*sin(t*3.018)*w;
      p.move=w;p.steps=t*9.057+i*.41*PI;
      p.treads=strideOnCurve(t,f.length,i,9.057/PI,t0=>{
        const a=bell(t0,0,.52,f.length-.52,f.length);
        return pos(start.x+.114*s*sin(t0*3.018)*a,start.z+.237*sin(t0*3.019+i*PI)*a,start.r);
      },w);
      m.arms[k]=-1.483*caught-.518;m.spread[1-k]=.54;
      m.roll=motion*.107;m.ear=motion*.23+.196*launch;m.pitch=.124*caught;
      m.bob=-(i===turn?.059*set:.077*ready);
      m.twist=s*(i===turn?.214*set-.134*launch:-.126*ready);
      m.arms[i]-=(i===turn?.587*launch:.811*ready);m.blink=.461*set*+(turn===i);
      m.jaw=.49+.3*caught;m.yaw=s*mix(.086,-.348,i===turn?ramp(toss,.122,.371):1-ramp(toss,.661,.942));m.nod=-.217*sin(PI*toss);
    }else if(c.act==='pinball'){
      const bat=bell(wrap(t/1.681+i*.5,1),.016,.126,.233,.417);
      m.arms=[-1.264,-1.264];m.arms[i]-=.58*bat;
      m.nod=.18+.059*bat;m.yaw=.361*sin(t*3.739-s*.146);
      m.pitch=.112+.077*bat;m.bob=-.041*bat;m.tilt=.079*pulse;
      m.jaw=.171+.4*bat;m.ear=.217*bat;
    }else if(c.act==='chart'){
      const reach=bell(wrap(t/3.694+i*.5,1),0,.147,.53,.739);
      m.arms[k]=-2.336*reach;m.spread[k]=.617*reach;
      m.yaw=.326*cos(t*1.97+i*PI);m.tilt=s*.162;m.jaw=.452;m.nod=-.297+.089*pulse;
      m.ear=.149*pulse;m.bob=.026*pulse;
    }else if(c.act==='call'){
      m.arms[k]=-1.45; m.nod=-.032;m.yaw=-s*.335;m.jaw=.344+.161*pulse;m.tilt=.151*s;
      const listen=bell(u,.298,.37,.516,.588),reply=bell(u,.492,.576,.738,.829);
      if(i){
        m.arms[1]=-.54-1.246*reply;m.nod+=.121*reply*cos(t*11);
        m.ear=.168*reply;m.tilt-=.22*listen;
      }else{
        m.blink=listen*.646;m.jaw=.223+.528*reply*(.66+.34*pulse);
        m.pitch=.194*bell(u,.041,.171,.213,.323);m.tilt+=.118*listen;
      }
    }else if(c.act==='hello'){
      m.arms[k]=-1.72+.691*pulse;m.spread[k]=.467;
      m.yaw=clamp(turn(0,-1.371-p.r,1),-.63,.6);m.ear=.219*pulse;m.nod=.137;m.jaw=.65;
    }else if(c.act==='party'||c.act==='bye'){
      const guest=f.c.act==='bye'?1:0;
      const lap=t/1.897,active=+(floor(lap)%2===i);
      const at=guest?bell(wrap(t/2.149+i*.5,1),.054,.178,.341,.569):
        active*bell(wrap(lap,1),.044,.241,.467,.711);
      m.arms[k]=-1.029-.987*at;m.spread[k]=.197+.446*at;
      m.jaw=.612;m.roll=.125*s*at;m.nod=.25-.231*at;
      m.ear=.307*at;m.yaw=-s*.35+(.266*guest)*pulse;
      if(!guest){
        const jump=active*bell(wrap(lap,1),.208,.332,.382,.502)*w;
        p.hop=jump;p.y+=jump*(i?.122:.092);
        m.bob=-.058*active*bell(wrap(lap,1),.12,.168,.201,.265);
      }
    }
  }
}
function discTime(t){
  const j=typeof manual!=='undefined'?manual:null;
  // A press briefly accelerates a pass without moving the frisbee forward
  // by an entire time increment on the button-down frame.
  return (t+(j?.discKicks||[]).reduce((sum,start)=>sum+.206*ramp(j.t-start,0,.521),0))/2.081;
}
const visitorNames=['棉耳兔 · 饼饼','栗尾松鼠 · 阿松'];
function guestScript(){
  const come=[pos(-8.199,2.447,-1.364),pos(-6.861,3.133,-1.592)];
  const carpet=[pos(.091,2.723,.673),pos(2.271,2.718,-.661)];
  const beats=[
    ['call',3.92,[pos(-2.011,5.031,.079),pos(-.616,5.129,-.71)],'把听筒凑到耳边'],
    ['hello',3.26,come,'快看，门口有客人'],
    ['party',15.56,carpet,'来玩三只接力'],
    ['bye',6.62,come,'送到门口，下次见']
  ];
  return {id:'home.visit',act:'friend',title:'有朋友来敲门',sequence:beats.map(([act,seconds,marks,title])=>({
    act,id:'visitor.'+act,title,meal:-1,seconds,marks,pose:stationMotion,wait:act==='bye'?1.46:0
  }))};
}
function createOutings(){
  const api=window.PupHome.v1,world=api.world;
  const old=saved.neighbors||{};
  const data=state.neighbors={count:[0,1].map(i=>max(0,floor(+old.count?.[i]||0))),
    last:old.last===1?1:0,today:max(0,floor(+old.today||0)),auto:old.auto!==false,
    records:Object.fromEntries(Object.keys(excursions).map(s=>[s,clamp(floor(+old.records?.[s]||0),0,9999)])),
    on:Array.isArray(old.on)?old.on.filter(k=>Object.hasOwn(additionShapes,k)):[]};
  const shelf=extras.mounted;
  const groupFor=(name)=>{const g=group(scene);g.name=name;g.visible=false;return g};
  const guests=visitorNames.map((_,i)=>{
    const o=libraryModel('Add_Guest'+i,scene),joints={};
    o.traverse(n=>{if(n.userData.visitorJoint)joints[n.userData.visitorJoint]=n});
    o.joints=joints;
    return o;
  });
  guests.forEach(o=>o.visible=false);
  const visitorShade=contact(scene,1.136,.849,.397);
  const prop=groupFor('Players • pass'),discToy=libraryModel('Add_Disc',prop),moth=libraryModel('Add_Moth',prop);
  const game=groupFor('Players • marble'),puck=oval(game,0xfff5c9,0,0,0,.09);
  const blips=Array.from({length:6},(_,j)=>oval(game,j%2?0xf9956c:0xffec97,0,0,0,.051));
  const night=groupFor('Players • star atlas'),stars=[];
  const starSound=put(scene,new THREE.PointLight(0xffda8b,0,4.423,1.531),6.94,5.343,4.242);
  // Fixed pins connected in order, forming a paw in the attic sky.
  const arch=[[5.604,5.095],[5.151,5.812],[5.619,6.115],[6.071,5.639],[6.131,6.166],[6.696,6.327],
    [6.971,5.694],[7.593,6.172],[8.026,5.983],[7.875,5.441],[8.422,5.639],[8.611,5.142],
    [7.892,4.917],[7.123,5.047],[6.594,5.071],[6.085,4.924]];
  for(const [j,[x,y]] of arch.entries()){
    const g=group(night,x,y,3.719+.093*sin(j*2.341));
    const color=new THREE.MeshBasicMaterial({color:0xffdc77});
    for(let n=0;n<4;n++){
      const a=n*PI*.5;
      oval(g,color,.061*sin(a),.061*cos(a),0,.04,.081,.025).rotation.z=-a;
    }
    const wire=disc(night,new THREE.MeshBasicMaterial({color:0xeab16e}),0,0,0,.007,.13);
    stars.push({g,color,wire});
  }
  const axis=new V3(0,1,0);
  for(const [j,{g,wire}] of stars.entries()){
    const p=stars[wrap(j-1,stars.length)].g.position;
    wire.position.copy(g.position).lerp(p,.5);
    wire.quaternion.setFromUnitVectors(axis,p.clone().sub(g.position).normalize());wire.scale.y=g.position.distanceTo(p);
  }
  const batLight=new THREE.MeshBasicMaterial({color:0xffed89});
  const puffs=Array.from({length:16},(_,j)=>oval(scene,j%2?0xa3dfe3:0xd9f7ff,0,0,0,.026,.041,.026));
  const orbit=Array.from({length:9},()=>oval(scene,batLight,0,0,0,.029));
  const buttonRow=document.createElement('div');buttonRow.id='outside-action';buttonRow.className='paper';buttonRow.hidden=true;
  $('#controls').append(buttonRow);
  let previous='',animationClock=0,guestPhase='',guestCenter=new V3();
  const installed=shape=>[...shelf.values()].find(e=>e.item.shape===shape);
  const idFor=shape=>prizes.find(o=>o.shape===shape);
  const owns=card=>api.inventory.count(card.id)>0;
  for(const g of data.on){const e=installed(g);if(e)e.active=true}
  function findSocket(item){
    if(item.shape==='lawn')return 'door';
    if(['wind','bath'].includes(item.shape)&&installed('lawn'))return 'garden.'+item.shape;
    return item.socket;
  }
  function install(item){
    if(installed(item.shape))return true;
    const socket=findSocket(item);
    if(shelf.has(socket))throw Error('这里已有家具。请先收起占用的物件');
    world.place(socket,item.id);
    return true;
  }
  function rearrange(item,outside){
    const e=installed(item.shape);
    if(!e)return;
    const was=e.socket,next=outside?'garden.'+item.shape:item.socket;
    if(next===was)return;
    const active=e.active;
    world.remove(was);
    try{world.place(next,item.id)}catch(err){world.place(was,item.id);throw err}
    installed(item.shape).active=active;save();
  }
  function use(item){
    try{
      if(!owns(item))throw Error('先在图鉴里收集这张卡');
      if(manual?.live)throw Error('请先结束手上的玩具，再布置新家');
      if(manual?.destination||manual?.visit)throw Error('这次出游还没有结束，先带两只回家吧');
      install(item);
      if(item.kind==='room'){
        if(item.shape==='lawn')for(const shape of ['wind','bath']){
          const other=installed(shape);
          if(other)try{rearrange(idFor(shape),true)}catch{}
        }
        desk.close();go(item.shape);return;
      }
      if(item.shape==='phone'){
        desk.showGuests();
        return;
      }
      desk.close();
      const entry=installed(item.shape);activate(entry);
      const [x,,z]=entry.node.position.toArray();
      setView('free');view.target.set(x,.585,z);view.pitch=item.shape==='planet'?.876:.684;view.yaw=item.shape==='tulips'?PI:item.shape==='planet'?.84:.039;view.freeHeight=max(2.982,2.763/viewport.aspect);
      frameView(current,0,true);view.distance=2.081;projectView();
    }catch(error){notify(error.message.replace('PupHome v1 · ',''))}
  }
  function go(kind,auto=false){
    if(!installed(kind)||!Object.hasOwn(excursions,kind))return;
    const e=excursions[kind],act=({lawn:'disc',arcade:'pinball',loft:'chart'})[kind];
    const j=arriveForScene({...e,id:'out.'+kind,act,pose:stationMotion,meal:-1},{auto});
    if(!j)return;
    j.destination=kind;j.noExtend=true;j.autoVisit=auto;j.score=0;j.tapAt=-10;
    j.kick=0;j.side=0;lastInvite='';updateInvite();
    if(!auto)notify(e.title+' · 两只正往那儿走');
  }
  function invite(n){
    const p=idFor('phone');
    if(!owns(p))return;
    if(manual?.live||manual?.destination||manual?.visit){notify('等两只回到屋里再拨号吧');return}
    try{install(p)}catch(error){notify(error.message);return}
    desk.close();
    const job=arriveForScene(guestScript());
    if(!job)return;
    job.noExtend=true;job.visit={n,arrived:false,played:false,called:false};
    lastInvite='';data.last=n;updateInvite();save();notify('拨给'+visitorNames[n]);
  }
  function activate(entry){
    const kind=entry.item.shape;
    if(!idFor(kind))return false;
    if(kind==='phone'){desk.showGuests();return true}
    if(excursions[kind]){
      if(manual?.destination===kind)tap();
      else go(kind);
      return true;
    }
    entry.active=!entry.active;
    data.on=[...shelf.values()].filter(v=>additionShapes[v.item.shape]&&v.active).map(v=>v.item.shape);
    foley.play(kind==='bath'?'water':'light',entry.node.position,.892);
    notify(entry.item.label+(entry.active?' · 动起来了':' · 安静下来'));save();return true;
  }
  function auto(before,now){
    if(!data.auto||state.day===data.today||roomActions.holding||manual||holdingPanel())return;
    const kinds=Object.keys(excursions).filter(installed);
    if(!kinds.length)return;
    if(before<609&&now>=609&&now-before<1.1){
      data.today=state.day;go(kinds[(state.day-1)%kinds.length],true);
    }
  }
  function tap(){
    const job=manual,e=job?.destination;
    if(e&&state.paused){notify('先点「继续」，再一起玩');return}
    if(!e||job.t<job.start.duration||job.t>=job.playEnd||job.t-job.tapAt<.307)return;
    const t=job.t-job.start.duration;
    const window=wrap(t,1.681);
    job.tapAt=job.t;job.side^=1;job.kick++;
    if(e==='lawn')(job.discKicks??=[]).push(job.t);
    const hit=e!=='arcade'||min(window,1.681-window)<.331||abs(window-.84)<.226;
    if(hit)job.score++;
    else notify('再靠近挡板一点，就能弹起来');
    if(hit&&job.score>data.records[e]){data.records[e]=job.score;save()}
    foley.play(e==='lawn'?'catch':e==='arcade'?'glass':'paper',current.pair[0],.732);
    if(e==='loft')records.voice('spark');
  }
  function command(id,info){
    const card=prizesById.get(info.id);
    try{
      if(id==='placePrize'&&card)use(card);
      if(id==='callGuest')invite(+info.guest);
      if(id==='autoGoing'){data.auto=!data.auto;save();desk.render(true)}
      if(id==='roomCard')desk.show('cards');
      if(id==='movePrize'&&card){rearrange(card,info.outside==='1');desk.render(true)}
      if(id==='storePrize'&&card){
        const e=installed(card.shape);
        if(manual?.live||manual?.destination||manual?.visit)throw Error('等两只回家再收起吧');
        if(card.shape==='lawn')for(const key of ['wind','bath']){
          if(installed(key)?.socket.startsWith('garden.'))rearrange(idFor(key),false);
        }
        if(e)world.remove(e.socket);
        desk.render(true);if(e)notify('已收起'+card.label+'，可以随时再摆放');
      }
    }catch(e){notify(e.message.replace('PupHome v1 · ',''))}
  }

  function propertyPanel(){
    const places=prizes.filter(p=>p.kind==='room');
    const decor=prizes.filter(p=>p.kind==='furniture'&&p.shape!=='phone');
    const phone=idFor('phone');
    function tile(card){
      const room=card.kind==='room',e=installed(card.shape);
      const ready=owns(card),outside=e?.socket.startsWith('garden.');
      const expandable=['bath','wind'].includes(card.shape)&&e&&installed('lawn');
      return '<article class="property level-'+card.rank+'"><i>'+collectiblePlate(card)+'</i><div><h4>'+card.label+
        (e?'<small>　'+(room?'已开放':outside?'在门外':'屋里')+'</small>':'<small>　'+(ready?'已获得':'待解锁')+'</small>')+'</h4><p>'+card.about+'</p>'+
        (room&&e?'<small>最佳成绩　'+data.records[card.shape]+'</small>':'')+
        '<div class="property-controls">'+(ready?
          button('placePrize','使用'+card.label,null,room?(e?'去玩':'开放并前往'):e?'去看看':'摆放','data-id="'+card.id+'" class="main-action"')+
          (expandable?button('movePrize','换一处',null,outside?'拿回屋':'移到草坪','data-id="'+card.id+'" data-outside="'+(outside?0:1)+'"'):'')+
          (e?button('storePrize','收起'+card.label,null,'收起','data-id="'+card.id+'"'):''):
          button('card','查看'+card.label+'的兑换办法','lock','兑换 · '+exchangeCost[card.rank]+' 星砂','data-id="'+card.id+'"'))+'</div></div></article>';
    }
    return '<div class="house-links">'+[['rooms','扩建'],['guest','电话邀客'],['decor','家具']].map(([section,label])=>button('houseSection',label,null,label,'data-section="'+section+'"')).join('')+'</div>'+
      '<section data-house="rooms"><div class="album-top"><h3>扩建房间</h3>'+button('autoGoing','每天自动出游',null,data.auto?'空闲出游开':'空闲出游关','aria-pressed="'+data.auto+'"')+
      '</div><div class="property-list">'+places.map(tile).join('')+'</div>'+
      '</section><section data-house="guest"><div class="phone-aside"><i>'+collectiblePlate(phone)+'</i><div><h3>电话邀客</h3><p>用旋盘电话邀请饼饼或阿松来家里玩。</p></div></div>'+
      (owns(phone)?'<div class="call-buttons">'+visitorNames.map((label,i)=>button('callGuest',label,'paw',label+'　'+data.count[i]+' 次','data-guest="'+i+'"')).join('')+
         (installed('phone')?button('storePrize','收起电话',null,'收起电话','data-id="'+phone.id+'"'):'')+'</div>':
         button('card','兑换电话',null,'旋盘电话 · 3 星砂','data-id="'+phone.id+'"'))+
      '</section><section data-house="decor"><h3 class="decor-title">家具和花园</h3><div class="property-list decor-list">'+decor.map(tile).join('')+'</div></section>';
  }
  function decoration(dt,f){
    if(!state.paused&&!holdingPanel()&&!document.hidden)animationClock+=dt;
    const t=animationClock;
    const wind=installed('wind'),planet=installed('planet'),bath=installed('bath'),flowers=installed('tulips');
    if(wind?.active&&!state.paused&&!holdingPanel())wind.fan.rotation.z-=dt*4.693;
    if(planet)planet.glow.intensity=planet.active?2.878+.532*sin(t*3):0;
    if(flowers)flowers.main.rotation.z=flowers.active?.108*sin(t*4.171):0;
    for(const [k,dot] of puffs.entries()){
      dot.visible=!!bath?.active;
      if(dot.visible){
        const u=wrap(t*1.571+k*.49,1);
        dot.position.copy(bath.node.position).add(new V3(.273*u*cos(k*5.972),.687+.519*4*u*(1-u),.258*u*sin(k*5.972)));
      }
    }
    for(const [k,dot] of orbit.entries()){
      dot.visible=!!planet?.active;
      if(dot.visible)dot.position.copy(planet.node.position).add(new V3(.451*cos(k*2+t),.521+.17*cos(k*2+t),.36*sin(k*2+t)));
    }
    const loft=installed('loft');
    if(loft)loft.upper.visible=f.pair.some(p=>p.on==='starloft'&&p.y>.06)&&!tour.playing;
  }
  function visitProgress(f){
    const v=manual?.visit;
    if(!v||f.phase!=='play'||f.arrival<1)return;
    if(f.c.act==='hello'&&f.u>.089&&!v.arrived){
      v.arrived=true;data.count[v.n]++;records.voice('reply',v.n);save();
    }
  }
  function visit(f){
    const j=manual;
    const station=installed('phone');
    if(station){station.handset.position.set(0,.993,-.145);station.handset.rotation.z=0}
    const v=j?.visit;
    for(const one of guests)one.visible=false;
    visitorShade.visible=false;guestPhase='';
    if(!v||f.phase==='out'||f.phase==='return'||f.phase==='restore'||tour.playing)return;
    const {active:t,c,u,weight:w,pair}=f,k=v.n,friend=guests[k];
    guestPhase=c.act;
    if(c.act==='call'&&f.arrival===1&&station){
      $('#notice').classList.remove('visible');
      if(!v.called){v.called=true;records.voice('ring')}
      const dog=characters[0],target=dog.bones.Head.localToWorld(new V3(.481,-.112,.377));
      const base=station.node.localToWorld(new V3(0,.993,-.145));
      const lift=bell(u,.087,.321,.733,.921);
      const end=base.clone().lerp(target,lift);end.y+=sin(lift*PI)*.107;end.x+=.123*sin(lift*PI);
      station.handset.position.copy(station.node.worldToLocal(end.clone()));
      station.handset.rotation.z=1.118*lift;
      aimPaw(dog,1,end.clone().add(new V3(.069*lift,-.073*lift,-.087)),w);
      return;
    }
    if(!['hello','party','bye'].includes(c.act))return;
    const time=j.t;let x=0,z=0,yaw=0,size=1;
    const path=(points,u)=>{
      const plan={points,lens:[0]};
      for(let n=1;n<points.length;n++)plan.lens.push(plan.lens[n-1]+dist(points[n-1],points[n]));
      const step=plan.lens.at(-1)*clamp(u);
      const to=pathPoint(plan,step),next=pathPoint(plan,min(step+.13,plan.lens.at(-1))),prev=pathPoint(plan,max(step-.13,0));
      return {...to,yaw:atan2(next.x-prev.x,next.z-prev.z)};
    };
    const doorPoint=pos(-10.852,2.788),turnAt=pos(-7.963,2.773),atMat=pos(1.198,4.186);
    if(c.act==='hello'){
      const a=ramp(u,.089,.912);
      if(f.arrival<1||!a)return;
      x=mix(doorPoint.x,-9.254,a);z=doorPoint.z;yaw=1.327;
      size=ramp(u,.089,.187);
      visitProgress(f);
    }else if(c.act==='party'){
      if(f.arrival<1){
        const p=path([pos(-9.254,2.788),pos(-7.681,2.583),pos(-4.942,2.745),pos(-2.355,3.629),atMat],
          ramp(f.arrival,.105,1)*.332+.668*clamp((f.arrival-.108)/.892));
        x=p.x;z=p.z;yaw=p.yaw;
      }else{
        v.played=true;
        const move=bell(u,0,.061,.928,1);
        x=atMat.x+.51*sin(3.257*t)*move;z=atMat.z+.157*cos(4.287*t)*move;
        yaw=-.081+.467*sin(t*3.236)*move;
        const phase=wrap(t/1.897,1),n=floor(t/1.897)%2;
        // Begin and end each leg at the visitor. This prevents the disc from
        // jumping from one dog to the other when the next leg starts.
        const p=pair[n],near=new V3(p.x-.433*signOf(n),.634+p.y,p.z+.399);
        const to=new V3(x,.448,z-.32);
        const fwd=bell(phase,.056,.402,.527,.948);
        discToy.position.copy(to).lerp(near,fwd);discToy.position.y+=.366*sin(PI*fwd);
        discToy.rotation.y=time*6.934;discToy.scale.setScalar(w*.649);
        aimPaw(characters[n],1-n,near,w*ramp(fwd,.59,.982));
        prop.visible=true;discToy.visible=true;moth.visible=false;
      }
    }else{
      const p=path([atMat,pos(-.72,4.033),pos(-2.397,3.177),pos(-5.911,2.728),turnAt,pos(-9.349,2.763)],
        .106*ramp(f.arrival,0,.759)+.894*clamp(f.arrival/.759));
      x=p.x;z=p.z;yaw=p.yaw;
      if(f.arrival===1){
        x=mix(-9.349,-10.916,ramp(u,.293,.913));z=2.763;
        yaw=turn(1.177,-PI/2,ramp(u,.146,.42))+.298*bell(u,.552,.654,.711,.809);
        size=1-ramp(u,.783,.913);
      }
    }
    const passing=c.act==='party'&&f.arrival===1;
    const travel=f.arrival<1||c.act==='hello'&&u<.873||c.act==='bye'&&u>.29;
    const step=time*(k?11.71:8.247),bounce=travel?(k?.025:.087):passing?.057:.012;
    const hop=sin(PI*wrap(step/PI,1))**2;
    friend.visible=size>.002;friend.scale.setScalar(max(.001,size));
    friend.position.set(x,floorAt(x,z)+bounce*hop,z);
    friend.rotation.set(.018*sin(time*6.8),yaw,.038*sin(step*.52),'YXZ');
    const joints=friend.joints;
    const salute=+(c.act==='hello'||c.act==='bye')*bell(u,.072,.185,.441,.716);
    for(const [side,letter] of [[-1,'L'],[1,'R']]){
      const stride=sin(step)*side;
      const take=passing?bell(wrap(t/1.897,1),.672,.814,.971,1):0;
      const foot=joints['Foot'+letter],arm=joints['Arm'+letter],ear=joints['Ear'+letter];
      foot.position.y=.081+(travel?.064*max(0,stride):0);
      foot.position.z=.057+(travel?.067*cos(step)*side:0);
      arm.rotation.x=-.39-.741*take+(travel?.514*stride:0);
      arm.rotation.z=side*(.127+(side>0?salute*(1.991+.46*sin(time*9)):0)+.298*take);
      ear.rotation.z=side*(.054+.097*sin(step-.661)+.159*salute);
      ear.rotation.x=(k?.074:.272)*sin(step-.37);
    }
    if(joints.Tail)joints.Tail.rotation.y=.617*sin(time*5.699+.297);
    visitorShade.visible=friend.visible;visitorShade.position.set(x,floorAt(x,z)+.007,z);
    visitorShade.material.opacity=.291*size;
    guestCenter.copy(friend.position);
  }
  function play(f){
    const d=manual?.destination,playing=d&&f.phase==='play'&&f.arrival===1&&!tour.playing;
    const signature=playing&&!panel&&!roomActions.mapping&&!desk.open&&!tour.active&&!studio.viewing?d+'-'+manual.score:'';
    if(signature!==previous){
      previous=signature;buttonRow.hidden=!signature;
      if(signature)$('#notice').classList.remove('visible');
      if(signature)buttonRow.innerHTML='<span>'+excursions[d].line+'</span>'+button('excursionTap',excursions[d].action,'paw',excursions[d].action+
        '　'+manual.score);
    }
    if(!playing)return;
    const j=manual,dt=j.t-j.tapAt,press=bell(dt,0,.053,.144,.396);
    const {pair,active:t,weight:w,u}=f;
    if(d==='lawn'){
      prop.visible=discToy.visible=moth.visible=true;
      const a=discTime(t),k=floor(a)%2,q=wrap(a,1);
      const hand=dog=>new V3(pair[dog].x-.519*signOf(dog),.721,pair[dog].z+.294);
      const pass=ramp(q,.169,.869);
      discToy.position.copy(hand(k)).lerp(hand(1-k),pass);
      discToy.position.y+=sin(pass*PI)*(.824+.279*press);
      discToy.scale.setScalar(max(.001,w));discToy.rotation.set(.149*sin(t*6),t*7,.18*cos(PI*a));
      for(const i of [0,1])aimPaw(characters[i],1-i,hand(i),w*(i===k?1-pass:pass));
      moth.position.set(-13.895+1.217*cos(2.716*t),1.401+.527*sin(3.762*t),2.924+.548*sin(1.66*t));
      moth.rotation.z=sin(t*12.313)*.492;moth.scale.set(w,(1.11+sin(t*16.46)*.631)*w,w);
      if(dt<.233)discToy.position.y+=press*.123*sin(pass*PI);
    }else if(d==='arcade'){
      const e=installed('arcade');
      if(!e)return;
      game.visible=true;
      const phase=t*TAU/1.681;
      for(const [i,m] of e.bats.entries()){
        const swing=bell(wrap(t/1.681+i*.5,1),.031,.147,.259,.446);
        m.rotation.y=signOf(i)*(.37-.93*max(press,swing))*w;
        const p=e.node.localToWorld(new V3(signOf(i)*1.041,.856-.056*max(press,swing),2.545));
        aimPaw(characters[i],i,p,w);
      }
      puck.position.set(6.171+1.107*cos(phase),.809+.086*abs(sin(phase*3))+.413*press,13.51+.376*sin(phase*2));
      puck.scale.setScalar(.09*w);
      for(const [n,b] of blips.entries()){
        const hot=wrap(phase/TAU*6-n,6)<1;
        b.position.set(6.171+signOf(n%2)*(.251+floor(n*.5)*.286),13*.069,13.839+.072*cos(floor(n*.5)*3.499));
        b.scale.setScalar((hot?.081:.031)*w);
      }
      if(floor(t/.84)>j.side+1&&dt>.47){foley.play('glass',puck.position,.531);j.side=floor(t/.84)}
    }else{
      night.visible=true;
      const total=stars.length,n=min(total,floor(u*total*1.11)+j.kick*2+1);
      for(const [i,{g,color,wire}] of stars.entries()){
        g.visible=i<n;wire.visible=i<n&&i>0;
        if(i===0)wire.visible=n===total;
        color.color.setHex(i===n-1?0xffffff:0xffde88);
        const age=(u*total*1.11+j.kick*2)-i;
        wire.scale.x=wire.scale.z=.007*w*ramp(i?age:u*total*1.11+j.kick*2-total+1,0,.251);
        const pop=1+.373*bell(age,.03,.145,.206,.417);
        g.scale.setScalar(w*(.672+.172*sin(t*3.436+i*.59)+.257*(1-ramp(age,.698,1.204)))*pop*ramp(age,0,.126));
      }
      starSound.intensity=w*(1.214+2.468*u+.233*sin(t*3.468)+press*1.444);
    }
  }
  function draw(f,dt){
    prop.visible=game.visible=night.visible=false;starSound.intensity=0;
    decoration(dt,f);visit(f);play(f);
  }
  function cameraMode(f){
    if(tour.active||view.mode!=='pair')return false;
    const j=manual,d=j?.destination;
    const upper=f.pair.some(p=>p.on==='starloft');
    if(upper){
      const [a,b]=f.pair;
      if(d==='loft'&&f.phase==='play'){
        fixedShot(6.881,4.677,4.049,.021,.212,4.637/view.zoom,5.512/view.zoom,5.771);
      }else{
        const span=dist(a,b),y=1.085+.5*(a.y+b.y);
        fixedShot((a.x+b.x)*.5,y,(a.z+b.z)*.5,.881,.452,max(6.449,4.524+abs(a.y-b.y),span+3),3.886+span);
      }
      return true;
    }
    if(d&&f.phase==='play'){
      if(d==='lawn')fixedShot(-13.914,.897,2.716,-.137,.457,4.073/view.zoom,5.139/view.zoom,5.237);
      if(d==='arcade')fixedShot(6.171,.967,12.936,.129,.682,3.813/view.zoom,4.437/view.zoom,4.542);
      return true;
    }
    if(j?.visit&&f.phase==='play'){
      const c=f.c.act;
      if(c==='call')fixedShot(-1.563,.932,5.402,.267,.487,3.419,4.756,2.467);
      if(c==='hello'||c==='bye')fixedShot(-8.516,1.042,2.715,2.708,.839,4.099,5.669,3.076);
      if(c==='party')fixedShot(1.229,.791,3.147,.062,.381,3.857,4.619,3.069);
      return true;
    }
    return false;
  }
  return {use,go,invite,activate,auto,tap,command,panel:propertyPanel,draw,cameraMode,visitProgress,
    inspect:()=>({...data,within:manual?.destination,score:manual?.score,guest:guests.findIndex(o=>o.visible),phase:guestPhase,
      upper:!!installed('loft')?.upper.visible,guestAt:guestCenter.toArray(),puck:game.visible?puck.position.toArray():null,
      disc:prop.visible?discToy.position.toArray():null,stars:night.visible?stars.filter(m=>m.g.visible).length:0,
      handset:installed('phone')?.handset.position.toArray(),wind:installed('wind')?.fan.rotation.z,
      spraying:puffs[0].visible,lighting:installed('planet')?.glow.intensity,flower:installed('tulips')?.main.rotation.z})};
}
