// Physical locations in the Blender house. Each memory is a view into the
// same room, including its real printed paper, lighting and surrounding objects.
const memories=[
  {
    title:'一面墙，三个季节',name:'合照墙',place:'客厅',symbol:'landscape',
    note:'出发前，小白把相机交给小金毛。快门改成十秒倒计时，谁也不用缺席了。',
    anchor:[7.952,2.17,-.258],pose:[8.045,2.051,-.30,-.084,.123,4.231,2.88],
    keep:['Cut_BedWall','Cut_Gallery','Cut_Console'],play:'atlas',link:'一起翻相册'
  },{
    title:'回程多坐了一站',name:'车票与地图',place:'南窗',symbol:'ticket',
    note:'小金毛在车上睡着了，小白没叫醒它。下车多买的那张票，现在压着地图最容易卷起的角。',
    anchor:[-1.396,1.067,9.668],pose:[-1.779,.89,9.602,-.092,.896,4.124,2.287],
    keep:['Cut_Desk','Cut_Suitcase'],photo:5
  },{
    title:'先把你的鞋摆好',name:'门边的围巾',place:'玄关',symbol:'paw',
    note:'薄荷绿的一双总摆得很齐。小白一听见开锁声，就把另一双往门口踢。雪地里那条围巾，回来后一直挂在布袋旁边。',
    anchor:[-8.585,1.452,4.28],pose:[-8.786,1.322,4.252,2.88,.388,5.22,3.811],
    keep:['Cut_Door','Cut_Left2','Cut_EntryBench','Mudroom','Cut_Suitcase'],photo:2
  },{
    title:'唱片的第一道划痕',name:'西窗的唱片',place:'西窗',symbol:'music',
    note:'小金毛把拨片夹在琴弦下。唱针一跳，小白就举起两只沙锤，替最熟的那首曲子补一拍。',
    anchor:[-9.347,1.283,-.334],pose:[-9.438,1.036,-.278,1.321,.427,4.432,2.624],
    keep:['Cut_Music','Cut_Needle','Cut_Records','Cut_Vinyl','Cut_Guitar','Cut_Stand','Cut_Left1','Cut_BathEntry'],play:'concert',link:'听它们合奏'
  },{
    title:'第一片总归你',name:'案板上的面包屑',place:'厨房',symbol:'meal',
    note:'小白喜欢烤得脆脆的边，小金毛要厚厚的中间。每天切完第一片，案板旁总剩几粒还没顾上扫的面包屑。',
    anchor:[K.pastry[0],1.2,K.pastry[1]+.058],pose:[K.pastry[0]-.021,.886,K.pastry[1]+.057,-.273,.728,3.39,2.423],
    keep:['Cut_Cart'],play:'eat',link:'去吃早餐'
  },{
    title:'踩着小花换个位置',name:'地毯的补丁',place:'客厅',symbol:'flower',
    note:'那次抢球，地毯破了一个小口。小白用沙发毯剩下的线缝了一朵花。后来每次踩到花心，两只就轮流领舞。',
    anchor:[2.998,.058,3.781],pose:[2.273,.055,3.251,-.149,1.169,4.329,2.738],
    keep:['Carpet','Patch'],play:'dance',link:'看一支双人舞'
  },{
    title:'两杯茶，一颗星',name:'茶壶上的金线',place:'沙发前',symbol:'stars',
    note:'留在壶身上的金线，是小金毛一段段补好的。每晚泡好茶，两只就把窗边的望远镜转向最先亮起来的那颗星。',
    anchor:[6.188,.847,5.148],pose:[6.253,.803,5.159,-.237,.552,3.468,2.178],
    keep:['Cut_Tea','Cut_Poufs'],play:'lean',link:'一起看星星'
  },{
    title:'另一边也要盖好',name:'两只的床头',place:'卧室',symbol:'moon',
    note:'左边的小书夹着旧车票，右边的水杯每晚都要添满。最后钻进被窝的那一只，还要看看另一边的脚有没有盖好。',
    anchor:[6.583,1.536,-5.893],pose:[6.467,1.222,-5.357,.089,.613,5.559,3.679],
    keep:['Cut_Bed','Cut_BackBed','Cut_Prints','Cut_Pictures','Cut_BedPapers'],play:'sleep',link:'看它们入睡'
  }
];
const travelPrints=[
  {title:'海风把耳朵吹起来了',name:'海边',piece:'Print_Coast',size:1.342,
    note:'等到潮水快退完，小金毛才按下快门。小白眨了一只眼。柜子上那座红白灯塔，就是照着身后那座挑的。'},
  {title:'枫叶车站的慢车',name:'秋日车站',piece:'Print_Rail',size:1.043,
    note:'两只用一只小皮箱装完了行李。箱子蹭掉了漆，车票也快褪色了，站牌上那朵红花却还记得清清楚楚。'},
  {title:'初雪那天，来了第三位',name:'初雪',piece:'Print_Hill',size:.901,
    note:'小金毛把自己的绿帽子借给雪人。回到家，小白照着帽子的颜色，又给围巾缝了两条浅色的边。'}
];

const fridgePrint={title:'留给今天的一张',name:'冰箱合照',piece:'Print_Fridge',size:.47,
  note:'冰箱上的小相纸留给你。按相机拍下喜欢的一刻，再打开生活相册，选「贴到冰箱」。'};
// Every instance, including duplicates printed from the same negative.
const mountedPrints=[
  ['Coast',0,0,'客厅合照墙'],['Rail',1,0,'客厅合照墙'],['Hill',2,0,'客厅合照墙'],
  ['Fridge',3,4,'冰箱上门'],['Map0',0,1,'地图桌左边'],['Map1',1,1,'地图桌右边'],
  ['Oven',1,4,'烤箱上方'],['Bedside',2,7,'床头左边'],
  ['Dream0',1,7,'床头右下'],['Dream1',0,7,'床头右上']
].map(([part,source,story,place],i)=>({
  ...(source===3?fridgePrint:travelPrints[source]),piece:'Print_'+part,source,story,place,i
}));
function printAt(which){return mountedPrints[which]}
function paperForMesh(o){
  for(let n=o;n;n=n.parent){const item=mountedPrints.find(p=>p.piece===n.name);if(item)return item}
}
function mountedFrame(item){
  const node=home.getObjectByName(item.piece);
  // True local axes survive a pitched desk, a rotating fridge and nested props.
  node.updateWorldMatrix(true,false);
  const box=node.geometry.boundingBox;
  if(!box)node.geometry.computeBoundingBox();
  const b=node.geometry.boundingBox,x=b.max.x-b.min.x,y=b.max.y-b.min.y;
  const center=b.getCenter(new V3()).applyMatrix4(node.matrixWorld);
  const right=new V3().setFromMatrixColumn(node.matrixWorld,0);
  const up=new V3().setFromMatrixColumn(node.matrixWorld,1);
  const width=right.length()*x,height=up.length()*y;
  const normal=right.clone().cross(up).normalize();
  right.normalize();up.crossVectors(normal,right).normalize();
  const attitude=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,up,normal));
  return {center,right,up,normal,width,height,attitude};
}
function createMemories(){
  const layer=document.createElement('section');
  layer.id='memories';layer.hidden=true;layer.setAttribute('aria-label','屋里的回忆');
  layer.innerHTML='<div id="memory-bar"><div class="paper">'+button('memoryReturn','回到进入时的镜头','left','返回')+
    '</div><div class="paper" id="m-tools">'+button('memoryMap','回到全屋找回忆','home','地图')+
    button('photo','拍下眼前的回忆 (P)','camera','拍照')+button('photos','生活相册 (A)','album','相册')+
    button('switchPage','打开日记','diary','日记','data-page="diary"')+button('switchPage','故事线索','cinema','线索','data-page="clues"')+'</div></div>'+
    '<div id="m-strip" aria-label="三张旅行相纸"></div><div id="m-pins"></div><section class="paper" id="m-story" aria-live="polite"></section>';
  $('#pup-home').append(layer);
  const card=$('#m-story'),pins=$('#m-pins');
  const strip=$('#m-strip');
  for(const [n,photo] of travelPrints.entries()){
    const thumb=document.createElement('button');
    thumb.type='button';thumb.dataset.do='memoryThumb';thumb.dataset.index=n;
    thumb.setAttribute('aria-label','看合照，'+photo.name);
    const image=document.createElement('canvas');image.width=240;image.height=170;
    const sheet=home.getObjectByName(photo.piece);
    image.getContext('2d').drawImage(sheet.material.map.image,0,0,240,170);
    const label=document.createElement('span');label.textContent=photo.name;thumb.append(image,label);strip.append(thumb);
  }
  const progress=new Set(Array.isArray(saved.memories)?saved.memories.filter(n=>Number.isInteger(n)&&memories[n]):[]);
  const dots=memories.map((m,i)=>{
    const pin=document.createElement('button');
    pin.type='button';pin.className='memory-pin';
    pin.dataset.do='memoryStop';pin.dataset.index=i;
    pin.setAttribute('aria-label',m.place+'，'+m.name);
    pin.innerHTML='<i>'+icon(m.symbol)+'</i><span>'+['合照墙','车票','围巾','唱片','面包屑','补丁','茶壶','床头'][i]+'</span>';
    pins.append(pin);return pin;
  });
  let savedView=null,index=-1,photo=-1,startPose,flight=1,preview=null,stamp=0,keep=[];
  let pitch=.78,yaw=.113,scale=1,dragX=0,dragZ=0;
  let anchor=null,safe=0,lastFocus,orbitX=0,orbitY=0;
  const score=concertSound();
  const mark=new V3(),goal=new V3();
  function capture() {
    const keys=['mode','pitch','yaw','zoom','freeHeight','height','orbit','distance','locked'];
    return {...Object.fromEntries(keys.map(k=>[k,view[k]])),target:view.target.clone(),center:view.center.clone(),
      attitude:camera.quaternion.clone(),actualYaw:atan2(view.eye.x,view.eye.z),actualPitch:Math.asin(clamp(view.eye.y,-1,1))};
  }
  function transition(instant=false) {
    startPose=capture();
    flight=instant||motionReduced?1:0;
    scale=1;dragX=0;dragZ=0;orbitX=orbitY=0;
  }
  function enter(stop=-1,sub=-1,instant=false){
    if(!savedView){
      uiSession.closeClick?.();roomActions?.hide();showPanel('');toggleHUD(false);
      lastFocus=document.activeElement?.closest('#controls button')||control('memories');
      savedView=capture();
      $('#controls').hidden=true;layer.hidden=false;
      $('#notice').classList.remove('visible');
    }
    score.stop();roomExposure.changed();transition(instant);preview=null;index=printAt(sub)?.story??stop;photo=sub;
    view.mode='visit';view.orbit=0;
    const story=memories[index],item=printAt(sub);
    keep=story?.keep||[];
    if(index<0){yaw=.135;pitch=.79;anchor=null}
    else{
      progress.add(index);state.memories=[...progress];save();
      anchor=new V3(...story.anchor);
      yaw=story.pose[3];pitch=story.pose[4];
      if(item){
        const paper=home.getObjectByName(item.piece);
        anchor=mountedFrame(item).center;
        keep=[item.piece,paper.userData.owner];
      }
    }
    layout();
    if(!layer.contains(document.activeElement))control('memoryReturn').focus({preventScroll:true});
  }
  function layout(){
    const map=index===-1,m=memories[index],item=printAt(photo);
    layer.classList.toggle('map',map);
    layer.classList.toggle('playing',!!preview);
    pins.hidden=!map;strip.hidden=!map;control('memoryMap').hidden=map;
    for(let i=0;i<dots.length;i++)dots[i].classList.toggle('read',progress.has(i));
    if(map){
      card.innerHTML='<div class="m-copy"><small>屋里的回忆 · 已看 '+progress.size+' / '+memories.length+'</small>'+
        '<h2>点个物件，读段故事</h2></div>'+
        button('memoryFirst','按顺序浏览回忆','right',progress.size&&progress.size<memories.length?'接着看':'从合照开始');
    }else{
      const num=String(index+1).padStart(2,'0');
      const left=preview?preview.title:item?item.title:m.title;
      const text=photo===3&&state.fridgePhoto?'这张是你替它们拍的。打开生活相册，随时可以换一张，或取下来收好。':preview?'这是循环播放的片段。点「返回」继续原来的日常。':(item?.note||m.note);
      let actions='';
      if(preview)actions=button('memoryAgain','返回刚才的物件','left','回到物件');
      else if(item){
        actions=button('memoryAgain','返回'+m.name,'left',index===0?'整面墙':'回到'+m.place);
        if(photo===3)actions+=button('photos','选择相纸','album','生活相册');
        const samePlace=mountedPrints.filter(p=>p.story===index&&(index!==4||p.source!==3));
        const sameShot=mountedPrints.filter(p=>p.source===item.source&&p.story!==index);
        if(index===0&&item.story===0){
          for(const p of samePlace)actions+=button('memoryPrint','近看'+p.name,null,p.name,
            'data-index="'+p.i+'" aria-pressed="'+(p.i===photo)+'"');
        }
        for(const p of sameShot)actions+=button('memoryPrint','同一张在'+p.place,'landscape',p.place,'data-index="'+p.i+'"');
      }else{
        const papers=mountedPrints.filter(p=>p.story===index);
        for(const p of papers){
          const label=index===0?p.name:p.i===3?'冰箱上的照片':p.place;
          actions+=button('memoryPrint','近看'+label+'合照',index?'landscape':null,label,'data-index="'+p.i+'"');
        }
        if(!papers.length&&m.photo!==undefined)actions=button('memoryPrint','看看这张旅行照','landscape','看当时的照片','data-index="'+m.photo+'"');
      }
      if(!preview&&!item&&m.play)actions+=button('memoryPlay',m.link,'play',m.link);
      card.innerHTML='<div class="m-copy"><small>'+num+' / 08　'+(item?item.place:preview?'生活片段':m.place)+'</small><h2>'+left+
        '</h2><p>'+text+'</p><div class="m-actions">'+actions+'</div></div>'+
        '<nav aria-label="切换故事">'+button('memoryPrev','上一篇回忆','left','上一篇')+button('memoryNext','下一篇回忆','right','下一篇')+'</nav>';
    }
    safe=card.offsetHeight+parseFloat(getComputedStyle(card).bottom)+14;
  }
  function close(){
    if(!savedView)return;
    score.stop();foley?.stop();const snap=savedView;savedView=null;preview=null;anchor=null;index=photo=-1;
    layer.hidden=true;$('#controls').hidden=false;
    for(const key of ['mode','pitch','yaw','zoom','freeHeight','height','orbit','distance','locked'])view[key]=snap[key];
    view.center.copy(snap.center);view.target.copy(snap.target);
    orientView(snap.actualYaw,snap.actualPitch);projectView();view.locked=state.paused;
    refreshViewButtons();save();
    if(lastFocus?.isConnected&&lastFocus.getClientRects().length)lastFocus.focus({preventScroll:true});else control('memories').focus({preventScroll:true});
  }
  function watch(){
    const m=memories[index],c=plan.find(p=>p.act===m.play&&p.start>1);
    if(!c)return;
    foley?.stop();if(m.play==='concert')score.start();
    preview=c;stamp=0;view.mode='pair';view.yaw=.137;view.pitch=.523;view.zoom=1;view.orbit=0;
    layout();
  }
  function command(id,btn,key=false){
    switch(id){
      case 'memories':savedView?close():enter(-1,-1,key);break;
      case 'memoryReturn':close();break;
      case 'memoryThumb':enter(0,Number(btn.dataset.index));break;
      case 'memoryStop':enter(Number(btn.dataset.index));break;
      case 'memoryMap':enter(-1,-1,key);break;
      case 'memoryFirst':enter(max(0,memories.findIndex((_,i)=>!progress.has(i))));break;
      case 'memoryPrev':case 'memoryNext':enter(wrap(index+(id==='memoryNext'?1:-1),memories.length),-1,key);break;
      case 'memoryAgain':enter(index,-1,key);break;
      case 'memoryPrint':{
        const i=Number(btn.dataset.index);enter(printAt(i).story,i,key);break;
      }
      case 'memoryPlay':watch();break;
      default:return false;
    }
    return true;
  }
  function position(dt){
    const {width,height,aspect}=viewport;
    const pad=width<550?.072:.041;
    const top=height<510?58:(index<0&&width<=620&&height/width>1.495?min(244,height*.27):81);
    const room=max(height*.26,height-top-safe);
    let w,h,focusDistance=33.5,attitude=null;
    if(index<0){
      const dx=20.65,dz=18.29;
      w=dx*abs(cos(yaw))+dz*abs(sin(yaw));
      h=(dx*abs(sin(yaw))+dz*abs(cos(yaw)))*sin(pitch)+3.45*cos(pitch);
      goal.set(0,1.29,1.8);
    }else if(photo>=0){
      const item=printAt(photo),frame=mountedFrame(item);
      goal.copy(frame.center);anchor.copy(frame.center);
      const desktop=item.piece.startsWith('Print_Map');
      w=frame.width*(desktop?1.88:photo===3?1.728:1.439);
      h=frame.height*(desktop?2.09:photo===3?1.935:1.634);
      attitude=frame.attitude.multiply(new THREE.Quaternion().setFromEuler(
        new THREE.Euler(-orbitY-(desktop?-.101:.036),orbitX+.021,0,'YXZ')));
      focusDistance=clamp(frame.width*1.116,.445,1.633);
    }else{
      const p=memories[index].pose;
      goal.set(p[0],p[1],p[2]);w=p[5];h=p[6];
      focusDistance=[1.124,3.67,2.121,2.135,2.438,3.618,2.162,3.092][index];
    }
    const extent=max(w/(aspect*(1-2*pad)),h*height/room)/scale;
    flight=min(1,flight+dt/(photo>=0?.373:.428));
    const blend=mix(smooth(flight),1-(1-flight)**3,.243);
    if(!attitude){
      orientView(yaw,pitch);
      attitude=new THREE.Quaternion().setFromRotationMatrix(viewMatrix.makeBasis(view.right,view.up,view.eye));
    }
    const rotation=startPose.attitude.clone().slerp(attitude,blend);
    view.eye.set(0,0,1).applyQuaternion(rotation);
    view.right.set(1,0,0).applyQuaternion(rotation);
    view.up.set(0,1,0).applyQuaternion(rotation);
    view.distance=mix(startPose.distance,focusDistance,blend);
    goal.addScaledVector(view.up,(top-safe)*.5*extent/height);
    if(photo>=0)goal.addScaledVector(view.right,dragX).addScaledVector(view.up,dragZ);
    else{goal.x+=dragX;goal.z+=dragZ}
    view.center.copy(startPose.center).lerp(goal,blend);
    view.height=mix(startPose.height,extent,blend);
    view.target.copy(view.center);view.pitch=pitch;view.yaw=yaw;view.zoom=scale;
    projectView();
    if(index<0)projectPins();
  }
  function projectPins(){
    const {width,height}=viewport;
    const compact=width<=710||height<=530;
    const w=compact?62:91,h=compact?40:44,gap=compact?3:7;
    const taken=[];
    const upper=height<510?58:width<=620&&height/width>1.495?min(244,height*.27):80;
    const lower=max(upper+h,height-safe-3);
    for(let i=0;i<dots.length;i++){
      const el=dots[i];
      mark.set(...memories[i].anchor).project(camera);
      const x=width*(1+mark.x)/2,y=height*(1-mark.y)/2;
      const left=clamp(x-w/2,5,width-w-5),top=clamp(y-h+4,upper,lower-h);
      let px=left,py=top,best=Infinity;
      for(let ring=0;ring<=5;ring++){
        for(let dx=-ring;dx<=ring;dx++)for(let dy=-ring;dy<=ring;dy++){
          if(max(abs(dx),abs(dy))!==ring)continue;
          const a=clamp(left+dx*(w+gap),5,width-w-5),b=clamp(top+dy*(h+gap),upper,lower-h);
          const cost=(a-left)**2+(b-top)**2;
          if(cost>=best||taken.some(([tx,ty])=>abs(a-tx)<w+1&&abs(b-ty)<h+1))continue;
          best=cost;px=a;py=b;
        }
        if(Number.isFinite(best)&&best<(ring+1)**2*h*h)break;
      }
      const gone=flight<.7||abs(mark.x)>1.03||abs(mark.y)>1.03;
      if(el.hidden!==gone){el.hidden=gone;roomExposure.changed()}
      if(!el.hidden)taken.push([px,py]);
      const transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0)';
      if(el.style.transform!==transform){el.style.transform=transform;roomExposure.changed()}
    }
  }
  function moment(source,dt) {
    if(!preview)return source;
    const span=preview.length-preview.enter;
    const start=stamp===0;
    stamp+=dt;
    const t=preview.act==='sleep'?min(span*.65,2+stamp):wrap(stamp+.614,span);
    const instant=preview.start+toMinutes(preview.enter+t);
    const f=sampleCue(preview,instant,state.day);
    if(f.c.act==='concert'&&dt>0)score.play(t);
    frameView(f,dt,start);
    const free=max(.296,(viewport.height-safe-68)/viewport.height);
    const h=max(view.height,(viewport.aspect>1?2.732:1.971)/free);
    const offset=(65-safe)*.5*h/viewport.height;
    view.center.addScaledVector(view.up,offset);
    const old=view.height;
    view.height=h;projectView();
    view.center.addScaledVector(view.up,-offset);
    view.height=old;
    return f;
  }
  function key(event){
    const k=event.key.toLowerCase();
    const btn=event.target.closest('button');
    if((k==='enter'||k===' ')&&btn)return false;
    if(k==='escape'||k==='e'){close();return true}
    if(k==='arrowright'||k==='arrowleft'){command(k==='arrowright'?'memoryNext':'memoryPrev',null,true);return true}
    if(k==='p'){takePhoto();return true}
    if(k==='backspace'){enter(photo>=0||preview?index:-1,-1,true);return true}
    if(['1','2','3','4','r','j','t','h'].includes(k)){close();return false}
    return k!=='tab';
  }
  function drag(dx,dy,turning){
    if(preview)return;
    if(photo>=0){
      if(turning){orbitX=clamp(orbitX-dx*.0057,-.657,.657);orbitY=clamp(orbitY+dy*.005,-.625,.625)}
      else{
        dragX=clamp(dragX-dx*view.height/viewport.height,-2,2);
        dragZ=clamp(dragZ+dy*view.height/viewport.height,-2,2);
      }
      return;
    }
    if(turning){
      yaw+=dx*-.0057;pitch=clamp(pitch+dy*.005,.02,1.38);
    }else{
      const unit=view.height/viewport.height;
      dragX-=unit*(dx*cos(yaw)+dy*sin(yaw));
      dragZ+=unit*(dx*sin(yaw)-dy*cos(yaw));
      dragX=clamp(dragX,-9,9);dragZ=clamp(dragZ,-6.36,6.36);
    }
  }
  return {enter,close,key,command,position,moment,drag,
    zoom(n){if(!preview)scale=clamp(scale*n,.832,2.854)},
    refreshFridge(){if(savedView&&photo===3)layout()},
    resize(){if(savedView)layout()},
    get active(){return !!savedView},get playing(){return !!preview},
    get visible(){return !!savedView&&!preview},get ready(){return flight===1},
    get anchor(){return anchor},get keep(){return keep},
    get title(){return printAt(photo)?.title||memories[index]?.title||'屋里的回忆'},
    get index(){return index},get photo(){return photo}
  };
}
