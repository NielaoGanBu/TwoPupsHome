// Hand-authored short films. A film is deliberately absent from the activity
// catalogue. Only a physical prop or an ordered sequence can open its first run.
function takeLens(){
  const shot={actualYaw:atan2(view.eye.x,view.eye.z),actualPitch:Math.asin(view.eye.y),hud:$('#controls').hidden};
  for(const k of ['mode','pitch','yaw','zoom','freeHeight','height','orbit','distance','locked'])shot[k]=view[k];
  shot.center=view.center.clone();shot.target=view.target.clone();
  return shot;
}
function restoreLens(shot){
  if(!shot)return;
  resetPoseBridge();
  for(const k of ['mode','pitch','yaw','zoom','freeHeight','height','orbit','distance','locked'])view[k]=shot[k];
  view.center.copy(shot.center);view.target.copy(shot.target);
  orientView(shot.actualYaw,shot.actualPitch);projectView();refreshViewButtons();
  $('#controls').hidden=shot.hud;$('#unhide').hidden=!shot.hud;
}
function fixedShot(x,y,z,yaw,pitch,height,width=0,distance=33.5){
  view.center.set(x,y,z);view.target.copy(view.center);
  view.distance=distance;view.height=max(height,width/viewport.aspect);
  orientView(yaw,pitch);projectView();
}
function libraryModel(id,parent=scene){
  const o=home.getObjectByName(id);
  if(!o)throw Error('没有找到模型 '+id);
  const item=o.clone(true);
  item.visible=true;item.position.set(0,0,0);
  item.name='OnStage_'+id;delete item.userData.libraryPart;
  parent.add(item);return item;
}
function arriveForScene(def,options={}){
  if(!ready||stories?.active||!options.auto&&(tour.active||studio?.viewing))return;
  const live=manual?.live;
  const tray=options.film?(manual?.tray||props.packDishes(current)):null;
  const after=options.interrupt?resumableJob(manual):null;
  const actualPause=state.paused,previousPause=manual?.paused??actualPause;
  if(live)abandonPursuit();
  const snapshot=after?sampleExtra(after):rootInvitation()?.base||atClock();
  releaseActors();
  if(!options.auto){roomActions.hide();showPanel('')}
  const job=makeJob(current,def,0,state.plays++,snapshot,after?false:previousPause);
  job.after=after;job.tray=tray;job.initialPause=actualPause;
  manual=job;state.paused=false;
  if(!options.film&&!options.auto)setView('pair',true);
  updatePlay();updateInvite();save();
  return job;
}
const littleFilms={
  outage:{title:'黑暗里，多了一双脚',no:'01',clue:'卧室门边的小太阳，身上有两颗螺丝。',steps:['rocker']},
  ocean:{title:'客厅里有鲸鱼',no:'02',clue:'唱片里的海，窗边的雨，还有客厅的一束光。',steps:['record.1','plant','lamp']},
  sneeze:{title:'请把胡子还给我',no:'03',clue:'吹一串泡泡。摸摸白、金、白，像敲门一样。',steps:['foam','pet.0','pet.1','pet.0']},
  alive:{title:'从纸上走下来的朋友',no:'04',clue:'先把一幅蜡笔画放进心里，再给它捏一双脚。',steps:['pinnedDrawing','firedClay']}
};
function filmScript(id){
  const fix=[pos(2.326,.526,2.555),pos(3.572,.178,-3.105)];
  const rug=[pos(.481,2.563,.498),pos(1.917,2.54,-.478)];
  const gift=[pos(.636,2.7,.874),pos(1.941,2.702,-.835)];
  const story={
    outage:[
      ['search',3.64,fix,'灯绳没动呀。','找找开关'],
      ['wander',2.5,[pos(.391,1.874,.795),pos(1.815,2.739,.04)],'少一颗星形保险扣。','去地毯找找'],
      ['where',3.11,[pos(1.808,1.491,0),pos(1.815,2.739,.025)],'咦？刚才还在的。','数一数脚步'],
      ['boo',2.84,[pos(.517,2.472,.594),pos(1.815,2.739,.025)],'……哇！','背后的脚步'],
      ['gift',4.48,gift,'咯咯。这个给你。','星星在盒子里'],
      ['repair',4.29,fix,'一、二，按！','把星星装回去']
    ],
    ocean:[
      ['sail',4.4,rug,'把刚才的海，折成一条小船。','一张船票'],
      ['breach',5.97,gift,'等一下，那朵浪花在眨眼。','鲸鱼来接我们了'],
      ['farewell',3.72,rug,'下次也坐靠窗的位子吧。','小船靠岸']
    ],
    sneeze:[
      ['beard',4.17,rug,'你也长了白胡子。','泡泡胡子'],
      ['achoo',3.12,gift,'啊、啊……嚏！','憋不住了'],
      ['twins',3.88,rug,'现在连眉毛也一样了。','泡泡双胞胎']
    ],
    alive:[
      ['mould',4.36,stations.art,'这只小家伙，少了点什么？','捏两颗小脚丫'],
      ['hop',5.61,stations.art,'脚印怎么跑到纸外面了？','第一步'],
      ['bloom',4.02,stations.art,'它刚刚说了谢谢。','回礼']
    ]
  }[id];
  return {id:'film.'+id,title:littleFilms[id].title,act:'story',sequence:story.map(([beat,seconds,marks,line,title])=>({
    id:'film.'+id+'.'+beat,act:'story',beat,marks,seconds,title,line,meal:-1,pose:actFilm
  }))};
}
function actFilm(f){
  if(f.arrival<1)return;
  const {u,c,active:t,weight:w,pair}=f;
  const toward=atan2(pair[1].x-pair[0].x,pair[1].z-pair[0].z);
  for(const [i,p] of pair.entries()){
    const s=signOf(i),m=p.mime={arms:[0,0],spread:[0,0],opacity:w};
    const reply=i?bell(u,.226,.41,.69,.884):bell(u,0,.161,.333,.58);
    const nervous=sin(t*7.8+i),breathe=sin(t*2.6+i);
    const glance=clamp(turn(0,toward+i*PI-p.r,1),-.86,.86);
    switch(c.beat){
      case 'search':case 'repair':{
        const fix=c.beat==='repair',reach=bell(u,.139,.391,.638,.777);
        m.arms[i]=-1.411;m.arms[1-i]=i?-1.02-reach*1.01:-.67;
        m.yaw=glance*(1-reach)*.64+.221*breathe;
        m.nod=fix?-.16*reach:.074+.137*breathe;
        m.tilt=s*.116; m.ear=.117*nervous;m.jaw=.473*reply;
        if(fix&&u>.621){
          const cheer=bell(u,.634,.724,.839,.982);
          m.arms[1-i]-=cheer*1.15;m.spread[i]=cheer*.68;
          p.r=turn(p.r,-.12*s,ramp(u,.638,.784)*w);
          m.hop=.184*cheer;m.jaw=.689*cheer;m.blink=cheer;
        }
        break;
      }
      case 'wander':
        m.arms[i]=-1.44;m.nod=.291+.135*breathe;m.yaw=.467*breathe;
        m.tilt=s*(.177+.063*nervous);m.pitch=.197;break;
      case 'where':
        if(i){
          m.yaw=.782*sin(t*3.26);m.tilt=.214*cos(t*3.26);m.ask=true;
          m.arms[1]=-1.47;m.nod=-.06+.094*breathe;
        }else{
          m.pitch=.182;m.bob=-.132;m.arms[0]=-1.7;m.nod=.146;m.blink=.18;
        }
        break;
      case 'boo':{
        const delay=i?.397:.083,duration=i?.663:.516;
        const leap=clamp((t-delay)/duration),air=4*leap*(1-leap);
        const surprise=bell(t,delay,delay+.132,delay+.35,delay+duration+.118);
        const crouch=bell(t,delay-.134,delay-.058,delay+.006,delay+.117);
        const settle=bell(t,delay+duration-.061,delay+duration+.041,delay+duration+.103,delay+duration+.285);
        const giggle=bell(u,.279,.42,.883,1);
        m.arms=i?[-1.93*surprise,-1.35-.752*surprise]:[-2.57*surprise-.98*giggle,-2.192*surprise-1.33*giggle];
        m.spread=[.686*surprise,.663*surprise];m.hop=(i?.273:.157)*air;
        m.ear=(i?.656:.241)*surprise-.171*settle;m.jaw=.82*surprise+.714*giggle;
        m.ask=i&&t<1.32;m.blink=i?0:giggle;
        m.yaw=glance*(i?ramp(t,.54,.983):.7);m.nod=-.297*surprise;
        m.bob=(i?.01:.041)*sin(t*12.7)*giggle-.066*crouch-.071*settle;m.tilt=-s*.148;
        m.pitch=.137*crouch+.127*settle-.112*air;
        if(i)p.r=turn(p.r,-1.174,ramp(t,.677,1.28)*w);
        break;
      }
      case 'gift':{
        const take=i?ramp(u,.286,.572):1-ramp(u,.556,.799);
        m.arms=[-1.571*take,-1.603*take];m.nod=.157+.157*reply;
        m.yaw=glance*(1-reply)*.316;m.blink=bell(u,i?.629:.123,i?.711:.241,i?.88:.433,.966);
        m.jaw=.41+.227*nervous;m.bob=i?0:.036*sin(t*14);
        m.tilt=s*.163;break;
      }
      case 'sail':case 'breach':case 'farewell':
        m.arms=[-1.64*reply,-1.431*reply];m.yaw=.527*cos(t*1.81);
        m.nod=c.beat==='breach'?-.316*sin(PI*u):.194;m.roll=.167*breathe;
        m.spread=[.464*reply,.736*reply];m.tilt=.17*sin(t*3.61);m.jaw=.634;
        if(c.beat==='farewell')m.arms[1-i]=-1.991-.461*nervous;
        if(c.beat==='breach')m.hop=.081*ramp(nervous,.23,1);
        break;
      case 'beard':case 'achoo':case 'twins':{
        const lag=i?0:.068;
        const sneeze=c.beat==='achoo'?bell(u-lag,.26,.341,.386,.512):0;
        const inhale=c.beat==='achoo'?bell(u-lag,.033,.197,.27,.346):0;
        m.yaw=glance*.54;m.arms[1-i]=-1.681*reply;m.nod=-.31*inhale+.479*sneeze;
        m.pitch=.333*sneeze-.199*inhale;m.hop=i?.123*sneeze:0;m.ear=.67*sneeze;
        m.jaw=.838*inhale+.471*reply;m.blink=clamp(sneeze+reply*.86);m.tilt=s*.196;
        const bounceBack=c.beat==='achoo'?bell(u-lag,.435,.502,.544,.696):0;
        if(!i)m.bob=.036*sin(t*11)*w;
        m.ear-=.173*bounceBack;m.nod-=.137*bounceBack;m.pitch-=.063*bounceBack;
        break;
      }
      case 'mould':case 'hop':case 'bloom':
        m.arms=[-1.231-.383*reply,-1.221-.376*reply];m.pitch=.118;
        m.nod=.263+.062*breathe;m.yaw=-s*.329+.27*sin(t*2.61);
        m.tilt=.147*s;m.jaw=reply*.607;m.ear=.151*nervous;
        if(c.beat==='bloom'){m.arms[1-i]=-1.813;m.blink=reply}
        break;
    }
    if(m.hop){p.hop=m.hop*w/.29;p.y+=m.hop*w}
  }
}
function createStories(){
  const legal=arr=>Array.isArray(arr)?Object.keys(littleFilms).filter(id=>arr.includes(id)):[];
  const db=state.cinema={found:legal(saved.cinema?.found),watched:legal(saved.cinema?.watched)};
  const trail=new Map();
  let film=null,dark=0,lastCamera='',returnAt=0;
  const code='is-screening',shell=$('#pup-home'),strip=document.createElement('section');
  strip.id='screen-talk';strip.hidden=true;
  strip.innerHTML='<div class="scene-label"><small></small><b></b></div><div class="film-buttons">'+
    button('filmPause','暂停或继续','pause','暂停')+button('filmSnap','拍下这一幕','camera','拍照')+
    button('filmExit','跳过并恢复镜头',null,'跳过')+'</div><div class="cinema-line" role="status"></div>'+
    '<div class="cinema-time"><i></i></div>';
  shell.append(strip);
  const caption=strip.querySelector('.cinema-line'),progress=strip.querySelector('.cinema-time i');
  const rocker=home.getObjectByName('Cut_Rocker'),switchAt=new V3(...A.rocker);
  const pin=oval(scene,new THREE.MeshBasicMaterial({color:0xffc277}),switchAt.x,switchAt.y+.066,switchAt.z+.05,.027,.028,.012);
  const stage=group(scene);stage.name='Movie set';stage.visible=false;
  const gift=libraryModel('Prop_Parcel',stage),boat=libraryModel('Prop_Boat',stage),whale=libraryModel('Prop_Whale',stage);
  const yaxis=new V3(0,1,0),zaxis=new V3(0,0,1);
  const glow=put(scene,new THREE.PointLight(0xffc869,0,3.23,1.36),0,0,0);
  const lamps=[0,1].map(i=>{
    const torch=libraryModel('Prop_Lamp'+i,stage);
    const spot=put(scene,new THREE.SpotLight(i?0xffda7b:0xffedae,0,5.27,.286,.61,1.34));
    spot.target=group(scene);
    const haze=new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
      uniforms:{strength:{value:0}},
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 v;uniform float strength;void main(){gl_FragColor=vec4(1.,.817,.466,.134*strength*(.05+v.y)*(1.-pow(abs(v.y*2.-1.),5.)));}'
    });
    const cone=shape(stage,new THREE.CylinderGeometry(.081,.72,1,28,1,true),haze,0,0,0);
    const beam=oval(stage,new THREE.MeshBasicMaterial({color:0xfff7c4}),0,0,0,.088,.088,.049);
    cone.visible=beam.visible=torch.visible=false;
    return {torch,spot,haze,cone,beam};
  });
  const sea=group(stage);
  const waveMat=new THREE.MeshStandardMaterial({color:0x5cbcc2,transparent:true,opacity:.74,roughness:.42});
  const ripples=Array.from({length:14},(_,i)=>oval(sea,i%3?waveMat:0xfaf7dc,0,0,0,.341,.084,.162));
  const suds=group(stage),bubbles=[];
  for(let i=0;i<32;i++){
    const m=oval(suds,i%3?0xfff7eb:0xd4eff5,0,0,0,.07);
    const dot=oval(suds,0xffffff,0,0,0,.028);
    bubbles.push({m,dot});
  }
  const star=group(stage);
  for(let i=0;i<5;i++){
    const a=i*TAU/5;
    oval(star,0xffc84d,.079*sin(a),.079*cos(a),0,.079,.124,.053).rotation.z=-a;
  }
  oval(star,0xffe291,0,0,.038,.083,.083,.049);
  function turnOn(id){
    if(film||!ready||tour.active||roomActions.holding)return;
    if(desk?.open)desk.close();
    const lens=takeLens(),job=arriveForScene(filmScript(id),{film:true,interrupt:true});
    if(!job)return;
    film={id,lens,job,returning:false,beats:new Set(),initialPause:job.initialPause};
    job.film=id;
    studio?.replyStarted(job);
    if(!db.found.includes(id))db.found.push(id);
    trail.clear();records.quiet();foley.stop();
    if(musicEnabled)albumAct('sound');
    glow.color.setHex(0xffc869);control('filmPause').innerHTML=icon('pause')+'暂停';
    film.last=0;dark=id==='outage'?.88:0;lastCamera='';
    if(id==='outage')foley.play('light',switchAt,1.3,.761);
    shell.classList.add(code);strip.hidden=false;if(uiSession.keys)control('filmPause').focus({preventScroll:true});
    strip.querySelector('small').textContent='小小放映室  /  '+littleFilms[id].no;
    strip.querySelector('b').textContent=littleFilms[id].title;caption.textContent='';progress.style.transform='scaleX(0)';
    view.mode='pair';view.locked=false;save();
  }
  function signal(key){
    if(film||!key)return;
    for(const [id,def] of Object.entries(littleFilms)){
      let n=trail.get(id)||0;
      if(def.steps[n]===key)n++;
      else if(def.steps[0]===key)n=1;
      else if((key.startsWith('pet.')&&id==='sneeze')||id==='ocean'&&key.startsWith('record.'))n=0;
      trail.set(id,n);
      if(n===def.steps.length){turnOn(id);return}
    }
  }
  function hideStage(){
    dark=0;stage.visible=false;glow.intensity=0;
    for(const l of lamps){l.spot.intensity=0;l.beam.visible=l.torch.visible=l.cone.visible=false}
    shell.classList.remove(code);strip.hidden=true;rocker.rotation.x=.164;
  }
  function skip(){
    if(!film||film.returning)return;
    const j=film.job;
    film.returning=true;film.skipped=true;
    studio?.acceptReply(j,true);
    foley.stop();records.quiet();hideStage();restoreLens(film.lens);
    const stop=cancelJob(current,j);
    stop.after=j.after;stop.film=j.film;stop.tray=j.tray;
    manual=stop;state.paused=false;view.locked=false;film.job=stop;
    updatePlay();updateInvite();save();
  }
  function returned(j){
    if(!j.film||!film)return;
    studio?.acceptReply(j);
    hideStage();restoreLens(film.lens);
    state.paused=film.initialPause;
    returnAt=realTime;film=null;save();
  }
  function abort(){
    if(!film)return;
    hideStage();restoreLens(film.lens);film=null;
  }
  function command(id){
    if(!film)return false;
    if(film.returning&&['pause','photo','speed'].includes(id))return false;
    if(id==='filmPause'||id==='pause'){
      state.paused=!state.paused;
      if(state.paused){foley.stop();records.quiet()}
      control('filmPause').innerHTML=icon(state.paused?'play':'pause')+(state.paused?'继续':'暂停');updatePlay();save();
    }else if(id==='filmSnap'||id==='photo')takePhoto();
    else if(['filmExit','endEvent','next'].includes(id))skip();
    return true;
  }
  function filmView(f){
    if(!film)return realTime===returnAt&&returnAt>0;
    const {job,id}=film;
    if(film.returning){
      if(film.lens.mode==='pair'||film.lens.mode==='jin'||film.lens.mode==='bai')frameView(f,.023);
      return true;
    }
    const {t,playEnd}=job;
    if(t>=playEnd){
      film.returning=true;
      if(!db.watched.includes(id)&&parcels?.fullFilm(job))db.watched.push(id);
      hideStage();restoreLens(film.lens);save();return true;
    }
    const {pair:[a,b],u,c,phase}=f,x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=.81+(a.y+b.y)*.5;
    let angle=.047,pitch=.318,h=3.23,w=4.022,cx=x,cz=z,cy=y,shot='wide';
    const duration=playEnd-job.release;
    const walking=phase!=='play',beat=c.beat,q=clamp((t-job.release)/duration);
    const lift=id==='outage'&&beat==='repair'?ramp(u,.568,.661):0;
    dark=id==='outage'?1-lift:id==='ocean'?.56*bell(q,0,.167,.811,1):0;
    rocker.rotation.x=.164-dark*.325;
    if(walking){
      const d=dist(a,b);
      angle=-.314;pitch=.579;h=max(4.079,d*.7+3.4);w=max(4.66,d+2.85);
      cy+=.05;shot='trail';
      if(beat==='where'||beat==='boo'){
        cx=1.816;cz=2.688;cy=1.071;pitch=.063;angle=.012;h=2.351;w=2.311;shot='overlap';
      }else if(beat==='repair'||beat==='search'){
        pitch=.674;angle=.642;h=max(h,4.9);w=max(w,4.97);
      }
    }else{
      if(beat==='search'||beat==='repair'){
        cx=3.019;cy=.872;cz=.161;
        angle=beat==='search'?.32:-.518;pitch=beat==='search'?.831:.919;w=3.633;h=3.17;
        shot=beat==='repair'?'click':'fault';
      }
      if(beat==='where'){
        cx=1.815;cz=2.739;cy=1.054;
        pitch=.052;angle=.001;h=2.134;w=1.963;shot='alone';
      }
      if(beat==='boo'){angle=.124;pitch=.166;h=2.987;w=3.499;shot='pop'}
      if(beat==='gift'){angle=-.046;pitch=.17;h=2.84;w=3.488;shot='gift'}
      if(id==='ocean'){pitch=.244;h=3.927;w=5.423;cy=1.088;cz=z+.344;shot='sea'}
      if(id==='alive'){pitch=beat==='hop'?.548:.438;h=3.112;w=3.893;cz=z+.471;shot='clay'}
      if(id==='sneeze'){angle=-.095;pitch=.162;h=2.78;w=3.485;shot='bubbles'}
    }
    const line=walking?(phase==='out'&&id==='outage'?'咔哒。':''):c.line;
    if(caption.textContent!==line)caption.textContent=line;
    progress.style.transform='scaleX('+q.toFixed(4)+')';
    if(!motionReduced&&shot==='alone')h-=.163*smooth(u);
    if(!motionReduced&&shot==='gift')h-=.15*smooth(u);
    const close=shot==='overlap'||shot==='alone';
    if(viewport.aspect<.75&&!close)pitch=max(pitch,.556);
    fixedShot(cx,cy,cz,angle,pitch,h,w,close?2.48:shot==='gift'||shot==='pop'||shot==='bubbles'?2.77:33.5);
    lastCamera=shot;
    return true;
  }
  function one(key,test,fn){
    if(test&&!film.beats.has(key)){film.beats.add(key);fn()}
  }
  function torches(f){
    const {c,u,active:t,phase}=f,beat=c.beat;
    const walk=phase!=='play',e=film.job.t;
    for(const [i,dog] of characters.entries()){
      const {torch,spot,haze,cone,beam}=lamps[i];
      const start=max(.252,film.job.release-.107)+i*.143;
      let amount=ramp(e,start,start+.411)*dark;
      if(!i&&beat==='wander'&&!walk)amount*=1-ramp(u,.514,.88);
      if(beat==='where'&&!i||beat==='boo'&&!i||beat==='gift'||beat==='repair')amount=0;
      if(beat==='boo'&&i&&!walk)amount*=1-ramp(u,.22,.53);
      torch.visible=cone.visible=beam.visible=amount>.002;spot.intensity=0;
      if(!torch.visible)continue;
      const p=f.pair[i],hand=1-i,s=signOf(hand);
      const grip=dog.root.localToWorld(new V3(s*.314,.714,.448));
      const panel=(beat==='search'&&!walk)||beat==='repair';
      const azimuth=p.r+.621*sin(e*2.12+i*3.38),x=p.x+2.065*sin(azimuth),z=p.z+2.065*cos(azimuth);
      aimPaw(dog,hand,grip,amount);
      torch.position.copy(dog.paw[hand]);
      const end=new V3(x,floorAt(x,z)+.015,z);
      if(panel)end.lerp(switchAt.clone().add(new V3(.19*sin(t*2.76+i),.14*cos(t*3.61+i),.011)),
        ramp(t,0,.372));
      const v=end.clone().sub(torch.position).normalize();
      torch.quaternion.setFromUnitVectors(zaxis,v);torch.scale.setScalar(amount);
      spot.position.copy(torch.position).addScaledVector(v,.271*amount);
      spot.target.position.copy(end);spot.intensity=amount*(panel?4.29:12.14);
      beam.position.copy(spot.position);beam.quaternion.copy(torch.quaternion);beam.scale.setScalar(.089*amount);
      const d=end.distanceTo(spot.position);
      cone.position.copy(spot.position).lerp(end,.5);
      cone.scale.set(.396*d,d,.396*d);cone.quaternion.setFromUnitVectors(yaxis,v.clone().negate());
      haze.uniforms.strength=amount;
    }
  }
  function render(f){
    pin.visible=visibleMesh(rocker)&&!dark;pin.scale.setScalar(.027+.006*sin(f.time*2.3));
    if(!film||film.returning)return;
    const {job,id}=film,{c,u,active:t,weight:w,pair,phase}=f;
    const beat=c.beat,walk=phase!=='play',elapsed=job.t;
    const a=characters[0],b=characters[1];
    stage.visible=true;glow.intensity=0;
    sea.visible=boat.visible=whale.visible=suds.visible=star.visible=gift.visible=false;
    if(id==='outage'){
      torches(f);
      const litPanel=beat==='search'||beat==='repair';
      const aim=litPanel?new V3(3.029,1.581,-.191):new V3(pair[1].x,1.376,pair[1].z+1.216);
      glow.position.copy(aim);glow.intensity=(litPanel?1.32:.88)*dark;
      if(beat==='search'||beat==='repair'){
        const reach=walk?0:bell(u,.118,.372,.63,.804);
        aimPaw(b,1,switchAt.clone().add(new V3(.027,.051,.072)),reach);
        if(beat==='repair'){
          const put=walk?0:ramp(u,.191,.581);
          const anchor=b.root.localToWorld(new V3(.247,.798,.456)).lerp(switchAt,put);
          star.visible=true;star.position.copy(anchor);star.rotation.z=.361;
          star.scale.setScalar(.7*w*(1-ramp(put,.91,1)));
          aimPaw(b,1,anchor,w*(1-ramp(u,.639,.75)));
          one('switch',!walk&&u>.589,()=>{foley.play('light',switchAt,1.34);records.voice('spark')});
        }
      }
      if(beat==='boo'&&!walk){
        one('boo',t>.343,()=>records.voice('gasp'));
        one('laugh',t>1.134,()=>records.voice('laugh'));
        glow.position.set(1.361,1.098,3.564);
        glow.intensity=1.669*ramp(t,.508,.912);
      }
      if(beat==='gift'){
        const reveal=walk?0:ramp(u,0,.197),take=ramp(u,.326,.688);
        gift.visible=true;
        const origin=new V3(pair[0].x+.432,.574,pair[0].z+.413);
        const to=new V3(pair[1].x-.43,.6,pair[1].z+.411);
        gift.position.copy(origin).lerp(to,take);
        gift.position.y+=.079*sin(PI*take)-.041*bell(u,.674,.72,.754,.848);
        gift.scale.setScalar(reveal*(1-ramp(u,.927,1)));gift.rotation.y=.193*sin(t*2.1);
        for(const [i,dog] of characters.entries()){
          const k=i?ramp(u,.213,.435):1-ramp(u,.573,.781);
          for(const hand of [0,1]){
            const grip=gift.position.clone().add(new V3(.132*signOf(i),-.014,.127*signOf(hand)));
            aimPaw(dog,hand,grip,k*w);
          }
        }
        glow.position.copy(gift.position);glow.position.z+=.376;glow.position.y+=.285;
        glow.intensity=1.261+reveal*.719;
        one('paper',reveal>.581,()=>{foley.play('paper',origin);records.voice('spark')});
      }
    }else if(id==='ocean'&&beat){
      sea.visible=boat.visible=whale.visible=true;
      const n=(job.t-job.release)/(job.playEnd-job.release);
      const swell=bell(n,.058,.19,.834,1),peak=beat==='breach'&&!walk?sin(PI*u):0;
      boat.position.set(1.259+.793*sin(elapsed*1.728),.271+.061*sin(elapsed*4.69),3.486);
      boat.rotation.z=.131*sin(elapsed*4.688);boat.scale.setScalar(swell*.711);
      for(let i=0;i<ripples.length;i++){
        const a=i*.625;
        ripples[i].position.set(1.187+(i-6.5)*.305,.117+.059*sin(elapsed*4+a*2),3.43+.096*cos(a));
        ripples[i].scale.y=(.061+.047*sin(elapsed*3.84+a))*swell;
      }
      whale.position.set(2.871-3.493*u,1.087+1.133*peak,2.941);
      whale.rotation.z=.427*cos(u*PI);whale.scale.setScalar(1.12*peak);
      glow.position.set(1.227,1.36,3.702);glow.color.setHex(0x91e7ff);glow.intensity=1.627*swell;
      one('wave',peak>.151,()=>{foley.play('water',boat.position);records.voice('spark')});
    }else if(id==='sneeze'&&beat){
      suds.visible=true;
      const sneeze=beat==='achoo'?ramp(u,.333,.688):0;
      one('achoo',sneeze>.004,()=>records.voice('gasp'));
      one('laugh',beat==='twins'&&t>.077,()=>records.voice('laugh'));
      for(let i=0;i<bubbles.length;i++){
        const {m,dot}=bubbles[i],k=+(i>15),dog=characters[k],j=i%16;
        const side=signOf(j%2),a=j*2.41;
        const brow=beat==='twins'&&j>=10?1:0;
        const v=dog.bones.Head.localToWorld(new V3(side*(.069+.021*(j%8)),brow?.186:-.116+.036*sin(a),brow?.407:.464+.016*cos(a)));
        if(sneeze){v.x+=sneeze*.531*cos(a);v.y+=sneeze*.837*abs(sin(a));v.z+=sneeze*.613}
        m.position.copy(v);dot.position.copy(v).add(new V3(-.018,.029,.043));
        const size=(.054+.013*cos(a))*w;
        m.scale.setScalar(max(.001,size));dot.scale.setScalar(max(.001,size*.36));
      }
    }
  }
  function clues(){
    return '<p class="hint">藏在家里的 4 部小电影。按提示试试，发现后可以重看。</p><div class="clue-list">'+
      Object.entries(littleFilms).map(([id,s])=>{
        const found=db.found.includes(id);
        const n=trail.get(id)||0;
        const status=db.watched.includes(id)?'已看完':found?'已发现':'线索 '+n+' / '+s.steps.length;
        const hint=({outage:'卧室门边',ocean:'窗边的雨',sneeze:'一串泡泡',alive:'工作室里'})[id];
        return '<article class="clue"><div><strong>'+icon(found?'cinema':'lock')+s.no+'　'+(found?s.title:hint)+'</strong><small>'+status+'</small></div><p>'+s.clue+
          '</p>'+(found?button('watchFilm','重看','play','再看一遍','data-id="'+id+'"'):'')+'</article>';
      }).join('')+'</div><div class="setting-row">'+button('home','看全屋','home','去屋里找找')+button('studio','打开工作室','crayon','工作室')+'</div>';
  }
  return {command,signal,skip,abort,returned,filmView,render,clues,
    replay:id=>{if(db.found.includes(id))turnOn(id)},
    get active(){return !!film},get filming(){return !!film&&!film.returning},get dark(){return dark},
    inspect:()=>({...db,trail:Object.fromEntries(trail),id:film?.id,beat:current?.c.beat,shot:lastCamera,dark,
      beams:lamps.map(l=>l.spot.intensity),gift:stage.visible&&gift.visible,lightsOn:!dark,
      cut:film?.returning,voices:film?[...film.beats]:[],stage:stage.visible})};
}
