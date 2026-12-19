// The fitting room has its own two rigs. It cannot pollute the calendar pose,
// attach a second sleeve to an actor or save a garment just by trying it on.
function createDressingRoom(){
  const backdrop=new THREE.Scene(),lens=new THREE.OrthographicCamera(-3,3,2,-2,.1,31);
  backdrop.background=new THREE.Color(0xf2e4c8);
  const originals=['Bai','Jin'].map(name=>home.getObjectByName(name).clone(true));
  const names=['小白','小金毛'],ids=['bai','jin'];
  const room=group(backdrop);
  const fill=put(backdrop,new THREE.HemisphereLight(0xfff5d8,0xffded0,2.247));
  const key=put(backdrop,new THREE.DirectionalLight(0xfff3df,1.636),-4,8,5);
  put(backdrop,new THREE.DirectionalLight(0xffe4da,.704),5,4,-2);
  const stands=[],preview=[];
  const colors=[0xfdf1d1,0xdbab75,0xc58159,0x366d64];
  const anchor=new V3(1.377,.038,2.799);
  const row=group(room,anchor.x,0,anchor.z);
  for(let k=0;k<4;k++){
    const slab=disc(row,colors[k],0,.018-.047*k,0,1.073+.018*k,.047);
    slab.receiveShadow=true;
  }
  for(let n=0;n<40;n++){
    const a=n*TAU/40;
    oval(row,n%2?0xe4a370:0x89b0a0,.931*cos(a),.043,.931*sin(a),.038,.004,.016).rotation.y=-a;
  }
  // Timber and mint half arch inspired by the new book gallery.
  for(const k of [-1,1]){
    cube(room,k<0?0x9eb39d:0x709e8a,anchor.x+1.148*k,.831,anchor.z-.751,.108,2.469,.122);
    disc(room,0xb47851,anchor.x+1.148*k,-.101,anchor.z-.751,.128,.211);
    oval(room,0xf6ba73,anchor.x+1.148*k,1.946,anchor.z-.761,.097);
  }
  const top=shape(room,new THREE.TorusGeometry(1.147,.054,10,56,PI),0x86ad96,anchor.x,1.439,anchor.z-.753);
  const velvet=new THREE.MeshBasicMaterial({color:0xe5d0a8});
  for(let k=0;k<6;k++){
    const angle=TAU*k/6;
    oval(room,velvet,anchor.x+sin(angle)*.867,1.136+.816*cos(angle),anchor.z-1.721,.036,.041,.024);
  }
  let chosen=0,slot='body',rotation=.18,pose='wave',draft={},since=0,active=false;
  let angle=.18,oldAngle=.18,turnAt=-1,lastPose=null,priorPose=null,retained=false;
  function build(){
    if(preview.length)return;
    for(const [i,root] of originals.entries()){
      const g=group(backdrop);stands.push(g);g.add(root);
      preview.push(createDog(i,root,g));
    }
  }
  const api=()=>window.PupHome.v1;
  const tag=()=>ids[chosen];
  const items=()=>api().wardrobe.list(tag());
  function open(){
    build();active=true;
    if(retained){retained=false;refresh();return}
    draft={bai:api().wardrobe.outfit('bai'),jin:api().wardrobe.outfit('jin')};
    rotation=angle=oldAngle=.18;since=realTime;pose='wave';turnAt=-1;lastPose=priorPose=null;refresh();
  }
  function stop(keep=false){retained=keep;active=false}
  function panel(){
    const list=items().filter(v=>v.slot===slot);
    const on=draft[tag()][slot],other=draft[ids[1-chosen]];
    const altered=ids.some(t=>JSON.stringify(api().wardrobe.outfit(t))!==JSON.stringify(draft[t]));
    const wardrobe=list.map(o=>{
      const used=Object.values(other).includes(o.id)&&api().inventory.count(o.id)<2;
      return '<button data-do="fitItem" data-id="'+o.id+'" aria-pressed="'+(o.id===on)+'" '+(used?'disabled':'')+
        '><i style="--fabric:'+o.color+'">'+collectiblePlate(o)+'</i><span>'+o.label.replace(/[<>&]/g,'')+
        (used?'<small>另一只正在穿</small>':'')+'</span>'+(on===o.id?icon('check'):'')+'</button>';
    }).join('');
    const count=ids.map(t=>Object.keys(draft[t]).length);
    return '<div class="fitting-head">'+names.map((name,n)=>'<button data-do="selectPup" data-dog="'+n+'" aria-pressed="'+(chosen===n)+'">'+homeArt(ids[n])+name+'<small>'+count[n]+' 件</small></button>').join('')+
      '</div><div class="fitting-tabs">'+['body','head','neck'].map(kind=>button('selectSlot',fabricNames[kind],null,fabricNames[kind],
        'data-slot="'+kind+'" aria-pressed="'+(kind===slot)+'"')).join('')+
      '</div><div class="garments">'+button('noItem','取下当前款式','close',slot==='body'?'换下衣服':'取下'+fabricNames[slot],'aria-pressed="'+!on+'"')+
      wardrobe+button('getClothes','去图鉴找新款','stack',list.length?'找新款':'暂无款式，去图鉴')+
      '</div><p class="fit-hint" role="status">'+(altered?'试穿中 · 关闭会放弃未保存的搭配':'点一件试穿，可以给两只分别选。')+
      '</p><div class="fit-save">'+button('resetDog','还原这一只','reset','全部换下')+
      button('saveFit','保存两只的搭配','save','保存搭配','class="main-action" '+(altered?'':'disabled'))+'</div>'+
      '<div id="fit-spin" class="paper">'+button('turnLeft','向左转','left','左转')+
      button('poseTest','换个动作','paw','换动作')+
      button('turnRight','向右转','right','右转')+'</div>';
  }
  function refresh(){
    if(!active)return;
    const shelf=new Map(api().catalog.list().map(o=>[o.id,o]));
    for(const [n,id] of ids.entries()){
      stands[n].visible=n===chosen;
      const defs=Object.fromEntries(Object.entries(draft[id]).map(([k,v])=>[k,shelf.get(v)]));
      preview[n].tailor.apply(defs);
    }
  }
  function tryOn(id){
    const item=items().find(v=>v.id===id);
    if(!item)return;
    slot=item.slot;draft[tag()][slot]=id;
  }
  function command(id,vals){
    switch(id){
      case 'selectPup':chosen=+vals.dog;since=realTime;rotation=angle=oldAngle=.18;turnAt=-1;lastPose=priorPose=null;break;
      case 'selectSlot':slot=vals.slot;break;
      case 'fitItem':tryOn(vals.id);break;
      case 'noItem':delete draft[tag()][slot];break;
      case 'resetDog':draft[tag()]={};break;
      case 'turnLeft':case 'turnRight':
        oldAngle=angle;rotation+=id==='turnLeft'?-PI/4:PI/4;turnAt=realTime;return;
      case 'poseTest':
        priorPose=lastPose;pose=({wave:'dance',dance:'bow',bow:'wave'})[pose];since=realTime;break;
      case 'saveFit':
        try{
          api().wardrobe.changeOutfits(draft);
          foley.play('draw',null,.823,.938,true);
          if(!writeBlocked&&!desktopDirty)notify(homePort?'已换上搭配':'已保存两只的搭配');refresh();
        }catch(e){notify(e.message)}
        break;
      default:return;
    }
    desk.render();
  }
  function paint(){
    const {width,height,aspect}=viewport,small=width<740&&height>width*.94;
    const panel=modalSize(width,height,small);
    const x=small?.5:(width-panel.w)*.5/width;
    const y=small?(height-panel.h-50)*.554/height:.477;
    const seenW=small?width:width-panel.w,seenH=small?height-panel.h-61:height-76;
    const scale=max(3.049*height/max(seenH,140),2.884*height/max(seenW,120));
    const t=motionReduced?.778:realTime-since;
    const actor=preview[chosen];
    const v={leader:chosen,side:1,style:0,giver:0,familiar:true,accent:.6};
    angle=mix(oldAngle,rotation,motionReduced?1:ramp(realTime-turnAt,0,.247));
    const a=atRest(pos(anchor.x,anchor.z,angle)),b=atRest(pos(anchor.x+1.54,anchor.z,-1.718));
    const pair=chosen?[b,a]:[a,b],u=wrap(t,6.5)/6.5;
    const ball=playMotion('walk',pair,0,1,v);
    const p=pair[chosen];
    p.mime={opacity:1,jaw:.36,ear:.077*sin(6*t),tilt:.059*sin(2.584*t),arms:[-.216,-.19],spread:[.079,.086]};
    if(pose==='wave'){
      const k=bell(wrap(t,4.155),.22,.673,1.993,2.66);
      p.mime.arms[chosen]-=1.832*k;p.mime.spread[chosen]+=(.759+.29*sin(t*8))*k;p.mime.tilt+=signOf(chosen)*.117*k;
    }else if(pose==='dance'){
      p.mime.arms=[-1.923-.74*sin(t*4),-1.923+.648*sin(t*4)];p.mime.roll=.193*sin(t*4);
      p.mime.spread=[.651,.621];p.mime.ear=.263*cos(t*6.2);
      p.r+=.26*sin(t*3.768);
    }else{
      p.seat=1;p.y=-.067;p.mime.nod=.183+.227*sin(t*2.351);p.mime.pitch=.067;
    }
    if(priorPose){
      const e=motionReduced?1:ramp(t,0,.283);
      for(const key of ['seat','y'])p[key]=mix(priorPose[key],p[key],e);
      for(const key of ['arms','spread'])p.mime[key]=p.mime[key].map((x,j)=>mix(priorPose.mime[key][j],x,e));
      for(const key of ['pitch','roll','tilt','ear','nod','jaw'])p.mime[key]=mix(priorPose.mime[key]||0,p.mime[key]||0,e);
      p.r+=mix(priorPose.offset,0,e);
      if(e===1)priorPose=null;
    }
    lastPose={seat:p.seat,y:p.y,mime:p.mime,offset:p.r-angle};
    const f={c:{act:'fitting',meal:-1},v,ball,pair,u,time:t,active:t,weight:1,arrival:1};
    actor.update(f,realTime);actor.soft.update(f,null,false);
    const focus=new V3(anchor.x,.907,anchor.z);
    lens.position.copy(focus).add(new V3(0,1.819,7.513));lens.lookAt(focus);
    lens.left=-x*scale*aspect;lens.right=(1-x)*scale*aspect;
    lens.top=y*scale;lens.bottom=-(1-y)*scale;
    lens.updateProjectionMatrix();
    renderer.clear();renderer.render(backdrop,lens);
  }
  function modalSize(w,h,narrow){
    return narrow?{w,h:min(448,Math.round(h*.55))+8}:{w:min(440,Math.round(w*.49))+14,h};
  }
  function inspect(){
    const activeParts=characters?.map(a=>({
      slots:Object.keys(a.tailor.chosen),coat:a.tailor.shell.map(p=>({name:p.name,visible:p.visible})),hidden:a.tailor.hidden,
      head:a.tailor.wear.get('head')?.visible,neck:a.tailor.wear.get('neck')?.visible
    }));
    return {active,draft:active?draft:null,chosen,mode:pose,angle:rotation,original:activeParts,slot,preview:active?preview[chosen].tailor.shell.map(p=>p.name):[]};
  }
  return {open,stop,paint,tryOn,refresh,panel,command,inspect};
}
