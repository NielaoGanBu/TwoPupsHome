const projectTitles=[
  ['抱抱的午后','给海风的信','开花那一天','月亮在左边','给你留灯','雨停以后'],
  ['垂耳小兔','鲸鱼水壶','栗子小狐','刚发芽','蜂蜜熊','夜班猫头鹰']
];
function workName(o){
  if(o.memory&&o.kind==='crayon')return (o.memory.wet?'雨中的':'我们画的')+(o.memory.kind==='boat'?'小河':'花路');
  return projectTitles[o.kind==='clay'?1:0][o.subject]+(o.memory?' · 纪念款':o.duet?' · 合作款':'');
}
function actorName(o){return o.duet?'共同创作':o.artist?'小金毛':'小白'}
function artSessionMotion(f){
  if(f.arrival<1)return;
  const {active:t,progress:u,weight:w,c}=f;
  for(const [i,p] of f.pair.entries()){
    const clay=c.medium==='clay',phase=sin(t*(clay?6.173:5.371)+.927*i),s=signOf(i),m=p.mime={opacity:w};
    const first=bell(u,.217+i*.046,.264+i*.046,.312+i*.046,.39+i*.046);
    const second=bell(u,.538-i*.024,.592-i*.024,.638-i*.024,.695-i*.024);
    const turnBack=(i?.86:1)*first+(i?1:.71)*second;
    const done=ramp(u,.838+.012*i,.937+.012*i);
    const check=bell(u,.739,.78,.819,.856);
    m.pitch=.027+.021*phase*(1-done)-.063*done;
    m.nod=.036+phase*.027-.172*done-.169*turnBack-(clay?.058:0);
    m.yaw=-s*(turnBack*.366+done*.106)+.072*sin(t*3.73);
    m.tilt=.061*s+.047*sin(t*3.1);m.ear=phase*.09;
    m.arms=[-1.188,-1.189];m.arms[i]+=.238*phase;
    m.spread=[-.132,-.131];m.jaw=done*.381+turnBack*.267;
    const press=clay?bell(wrap(t/1.31-.139*i,1),.031,.231,.36,.682)*(1-done):0;
    m.bob=(clay?.019*phase-.047*press:.011*phase)+.026*check;
    m.pitch+=.081*press-.052*check;
    m.yaw+=s*(.113*press-.173*check);m.blink=.76*bell(u,.821+i*.017,.844+i*.017,.857+i*.017,.878+i*.017);
    m.roll=(clay?.058:.032)*phase*(1-done)+s*done*.043;
    m.ear+=.126*check-.123*press;m.jaw+=.174*check;
    const wait=i?first:second,respond=i?second:first;
    p.feeling={intent:w,lookX:mix(.28*sin(t*2.597),-s*.98,turnBack),
      lookY:mix(.752,-.209,clamp(turnBack+done)),focus:1-clamp(turnBack+done),
      ask:wait*.836,cheer:respond*.742+done,smile:.137+.876*done+.647*respond};
  }
}
function createAtelier(){
  const old=saved.workroom||{},limit=48,pinLimit=12;
  const valid=w=>w&&Number.isSafeInteger(w.id)&&w.id>0&&['crayon','clay'].includes(w.kind)&&
    Number.isInteger(w.subject)&&w.subject>=0&&w.subject<6&&
    Number.isInteger(w.hue)&&w.hue>=0&&w.hue<(w.kind==='crayon'?4:6)&&
    [0,1].includes(w.artist)&&Number.isInteger(w.seed)&&Number.isInteger(w.day);
  const works=(Array.isArray(old.works)?old.works:[]).filter(valid).slice(0,limit);
  for(const work of works)if(work.memory){
    const stamp=littlePresents.stamp(work.memory);if(stamp)work.memory=stamp;else delete work.memory;
  }
  const stateArt=state.workroom={version:1,works,serial:max(0,Number.isSafeInteger(old.serial)?old.serial:0,...works.map(w=>w.id)),
    auto:old.auto!==false,lastDay:clamp(floor(+old.lastDay||0),0,99999),
    retired:max(0,floor(+old.retired||0)),latestPicture:works.find(w=>w.id===old.latestPicture&&w.kind==='crayon')?.id,pinnedDrawing:works.some(w=>w.id===old.pinnedDrawing&&w.pin&&w.kind==='crayon')?old.pinnedDrawing:null};
  // An answer is a tiny pair of recipes. Keep it even if either unpinned
  // original later rotates off the shelf. Never store a live scene or a timer.
  for(const key of ['waiting','featured']){
    const pair=old[key];
    if(valid(pair?.print)&&pair.print.kind==='crayon'&&valid(pair?.figure)&&pair.figure.kind==='clay'){
      stateArt[key]={print:copyArtRecipe(pair.print),figure:copyArtRecipe(pair.figure)};
    }
  }
  let shelfDirty=false;
  if(valid(old.stand))stateArt.stand=copyArtRecipe(old.stand);
  let stand=null,viewingCopy=false;
  const [x,y,z]=A.atelier,oz=z-.411,[sx,,sz]=A.cabinet,root=group(scene),deskArt=group(scene),display=group(scene);
  root.name='Still life';display.name='Exhibited works';
  const rack=home.getObjectByName('Cut_Crayons');
  let active=null,finished='',showing=null,lens=null,exam=null,collab=null;
  const exhibited=[],sessions=[],cursor=[];
  const paddles=[0,1].map(i=>{
    const g=group(root);
    const shaft=new THREE.MeshStandardMaterial({color:i?0xffb74f:0xe46547,roughness:.891});
    disc(g,shaft,0,.145,0,.031,.241);
    disc(g,0xffe6bb,0,.131,0,.033,.119);
    for(const at of [.079,.182])disc(g,shaft,0,at,0,.034,.016);
    shape(g,new THREE.CylinderGeometry(.032,.007,.061,14),shaft,0,.03,0);
    return {g,shaft};
  });
  const wheels=[0,1].map(i=>{
    const g=group(root,x+signOf(i)*.573,y+.026,.037+oz);
    disc(g,0xa86648,0,.036,0,.261,.073);
    disc(g,0xffda96,0,.084,0,.281,.045);
    ring(g,0xc98755,0,.106,0,.206,.009);
    return g;
  });
  const unitY=new V3(0,1,0),aim=new V3(),tip=new V3(),palm=new V3();
  const reader=document.createElement('div');reader.id='study-work';reader.hidden=true;
  $('#pup-home').append(reader);
  function generate(kind,force=false,seed){
    const n=seed??crypto.getRandomValues(new Uint32Array(1))[0],roll=paletteSeed(n);
    const co=force||roll()<.124;
    const shape=floor(roll()*6),hue=floor(roll()*(kind==='crayon'?4:6));
    return [0,1].map(i=>({kind,artist:i,seed:floor(roll()*4294967295),subject:(shape+i*(1+floor(roll()*5)))%6,
      hue:co?hue:(hue+i*(1+floor(roll()*2)))%(kind==='crayon'?4:6),day:state.day,duet:co,pin:false}));
  }
  function start(kind,autonomous=false){
    if(!['crayon','clay'].includes(kind))return;
    const fired=!autonomous&&kind==='clay'&&!stateArt.waiting&&stateArt.pinnedDrawing;
    const projects=generate(kind,!!fired);
    littlePresents.inspire(projects,kind,autonomous);
    const def={id:'art.'+kind,title:(projects[0].duet?'一起做一套':'')+(kind==='clay'?'陶土小动物':'蜡笔明信片'),
      act:'making',medium:kind,place:'art',seconds:kind==='clay'?18.5:17.8,meal:-1,pose:artSessionMotion};
    const job=arriveForScene(def,{auto:autonomous});
    if(!job)return;
    job.project={kind,projects,commission:fired,automatic:autonomous};
    job.noExtend=true;lastInvite='';updateInvite();
    const memory=projects.find(o=>o.memory);
    if(!autonomous)notify(memory?(memory.artist?'小金毛':'小白')+'想起了第 '+memory.memory.source+' 张故事毯':
      projects[0].duet?'它们选好了同一套颜色，想合作一次！':kind==='clay'?'转盘动了，先把泥团拍圆。':'两张白纸，今天画什么好呢？');
    save();return true;
  }
  function auto(before,now){
    if(!stateArt.auto||manual||stateArt.lastDay===state.day||roomActions.holding||holdingPanel())return;
    const at=state.day%2?617:894;
    if(before<at&&now>=at&&now-before<1.1){
      if(start(state.day%2?'crayon':'clay',true)){stateArt.lastDay=state.day;save()}
    }
  }
  function makeFrame(work,near=false){
    const frame=group(new THREE.Group());
    const isColor=work.kind==='crayon';
    if(isColor){
      const picture=drawCrayon(work,near);picture.advance(1);
      cube(frame,work.artist?0xad6c43:0x976147,0,.243,0,.675,.462,.046);
      cube(frame,0xfff5d4,0,.243,.023,.644,.432,.018);
      const mat=paperStock('Wax drawing',picture.tex);mat.emissiveIntensity=.157;
      mat.userData.paper=true;
      shape(frame,new THREE.PlaneGeometry(.596,.373),mat,0,.243,.034);
      for(const k of [-1,1])cube(frame,work.artist?0xdd927b:0x61a392,.292*k,.425,.036,.106,.042,.009).rotation.z=k*-.73;
      frame.rotation.x=-.098;
    }else{
      const figure=moulded(work,near);
      frame.add(figure.node);figure.node.position.y=.057;figure.node.scale.setScalar(.943);
      disc(frame,0x9a5a39,0,.018,0,.263,.038);
      disc(frame,0xf2c484,0,.044,0,.254,.026);
      ring(frame,0xd9985d,0,.057,0,.237,.005);
      const contactPatch=contact(frame,.556,.397,.483);
      contactPatch.material.userData.patch=true;contactPatch.position.y=.058;
      if(near){
        ring(frame,0xffe7ac,0,.039,0,.252,.006);
        const rivets=new THREE.InstancedMesh(new THREE.SphereGeometry(.007,9,6),material(0xf6c283),16);
        frame.add(rivets);
        for(let j=0;j<16;j++){
          const a=TAU*j/16;
          rivets.setMatrixAt(j,new THREE.Matrix4().makeTranslation(.263*cos(a),.019,.263*sin(a)));
        }
      }
    }
    if(work.duet){
      for(const k of [-1,1])oval(frame,0xf1ac45,(isColor?.258:.125)+k*.017,isColor?.064:.029,isColor?.041:.232,.024,.014,.009).rotation.z=.49*k;
    }
    if(work.pin){
      for(const k of [-1,1])oval(frame,0xcf4140,(isColor?-.265:-.139)+k*.013,isColor?.064:.036,isColor?.041:.216,.014,.028,.009).rotation.z=-k*.68;
    }
    frame.userData.artId=work.id;
    frame.userData.pinned=!!work.pin;
    frame.traverse(m=>{if(m.isMesh&&!m.material.transparent){m.receiveShadow=true;m.castShadow=true}});
    return frame;
  }
  function artSlot(work,n,prior){
    const o=prior||makeFrame(work);
    display.add(o);o.position.set(sx+(n%3-1)*.824,.256+(n<3?.735:0),sz+.025);
    o.rotation.order='YXZ';o.rotation.y=0;
    return o;
  }
  // The rail is already part of the library arch. This copy takes no
  // pin slot and remains operable even if the unpinned original retires.
  function showStand(){
    if(stand)clearArtwork(stand);
    stand=null;
    if(!stateArt.stand)return;
    const o=stand=makeFrame(stateArt.stand);
    o.name='One favourite in the reading nook';o.userData.stand=true;
    o.position.set(-1.746,.942,7.328);o.scale.setScalar(1.228);o.rotation.y=.099;
    const base=group(o,0,0,0);
    const width=stateArt.stand.kind==='clay'?.581:.719;
    cube(base,0xb16b48,0,.008,0,width,.025,.424);
    cube(base,0xf2c887,0,.018,0,width-.048,.015,.397);
    // The plinth and the portrait move together.
    for(const part of o.children)if(part!==base)part.position.y+=.024;
    scene.add(o);
  }
  function swapStand(){
    if(!showing?.id)return;
    if(stateArt.stand?.id===showing.id){
      delete stateArt.stand;showStand();
      if(viewingCopy&&!works.some(w=>w.id===showing.id)){save();close(true);return}
      examine(showing.id);notify('从书廊收好了');
    }else{
      stateArt.stand=copyArtRecipe(showing);showStand();examine(showing.id);
      notify('摆在书廊的栏杆上了，点实物还能拿起来看');
    }
    save();
  }
  function refresh(){
    if(inBackground){shelfDirty=true;return}
    shelfDirty=false;
    const previous=exhibited.splice(0);
    const favorites=works.filter(w=>w.pin).slice(0,3);
    const selected=[...favorites,...works.filter(w=>!favorites.includes(w))].slice(0,6);
    for(const [i,work] of selected.entries()){
      const keep=previous.find(o=>o.userData.artId===work.id&&o.userData.pinned===!!work.pin);
      exhibited.push(artSlot(work,i,keep));
    }
    for(const slot of previous)if(!exhibited.includes(slot))clearArtwork(slot);
  }
  function complete(job){
    const project=job.project;
    if(!project||project.done)return;
    project.done=true;
    for(const p of project.projects){
      p.id=++stateArt.serial;
      works.unshift({...p});
    }
    while(works.length>limit){
      const index=works.findLastIndex(w=>!w.pin&&w.id!==stateArt.stand?.id);
      works.splice(index<0?works.length-1:index,1);stateArt.retired++;
    }
    refresh();
    finished=project.projects.map(workName).join('、');
    if(!project.automatic&&project.commission&&project.commission===stateArt.pinnedDrawing&&!stateArt.waiting){
      const print=works.find(w=>w.id===project.commission&&w.pin);
      if(print){
        stateArt.waiting={print:copyArtRecipe(print),figure:copyArtRecipe(project.projects[1])};
        job.startCollab=true;
      }
    }
    if(!inBackground)notify('两件新作已陈列 · '+finished);
    if(panel==='studio')drawPanel();
    save();
  }
  function time(job){
    if(job?.project&&job.t>=job.playEnd)complete(job);
  }
  function answer(){
    if(!stateArt.waiting||stories.active||inBackground||document.hidden||desktopClosing||holdingPanel()||roomActions.holding||
      desk?.open||tour.active||showing||$('dialog[open]'))return;
    stories.signal('pinnedDrawing');stories.signal('firedClay');
  }
  function replyStarted(job){
    const pair=stateArt.waiting;
    if(!pair||job.film!=='alive')return;
    job.reply=pair.figure.id;
    stateArt.featured=pair;stateArt.latestPicture=pair.print.id;
  }
  function acceptReply(job,explicit=false){
    const pair=stateArt.waiting;
    if(!pair||job.reply!==pair.figure.id||!explicit&&(job.missed||inBackground||document.hidden||desktopClosing))return;
    if(stateArt.pinnedDrawing===pair.print.id)stateArt.pinnedDrawing=null;
    delete stateArt.waiting;save();
  }
  function returned(job){
    if(job.startCollab&&!job.missed&&!panel&&!roomActions.mapping)answer();
  }
  function createActive(job){
    active=job.project;
    for(const o of active.projects){
      const groupArt=group(deskArt,x+signOf(sessions.length)*.573,y+.027,.097+oz);
      if(o.kind==='crayon'){
        const picture=drawCrayon(o,false,true),mat=new THREE.MeshStandardMaterial({map:picture.tex,roughness:.92});
        mat.userData.paper=true;
        const board=shape(groupArt,new THREE.PlaneGeometry(.883,.544),mat,0,0,0);
        board.rotation.x=-PI/2;
        sessions.push({picture,board,groupArt});
      }else{
        const piece=moulded(o);
        groupArt.position.z=.037+oz;groupArt.position.y+=.106;piece.node.scale.setScalar(.731);
        groupArt.add(piece.node);
        sessions.push({piece,groupArt});
      }
    }
  }
  function updateArt(f){
    const t=f.active,u=f.progress,w=f.weight;
    const edge=ramp(w,0,.847);
    cursor.length=0;
    for(let i=0;i<2;i++){
      const {picture,board,groupArt:g,piece}=sessions[i],dog=characters[i],hand=1-i;
      const delay=i*.041;
      const work=ramp(u,.034+delay,.864+delay);
      const done=ramp(u,.855+i*.012,.959+.012*i),move=bell(u,0,.057,.847+.012*i,.917+.012*i)*edge;
      const pen=paddles[i],wheel=wheels[i];
      pen.g.visible=!!picture&&move>.001;wheel.visible=!!piece;
      g.visible=u>.0001;
      g.scale.setScalar(max(.001,edge));
      wheel.scale.setScalar(max(.001,edge));
      if(picture){
        const stroke=picture.advance(work);
        board.rotation.x=mix(-PI/2,-.492,done);
        board.position.y=done*.159;board.position.z=-done*.052;
        board.scale.setScalar(1-.103*done);
        pen.shaft.color.set(stroke.c);
        const q=stroke.a;
        tip.set((q[0]/480-.5)*.883,(.5-q[1]/300)*.544,.006+stroke.lift);
        board.localToWorld(tip);
        aim.set(g.position.x+signOf(hand)*.23,.793,-.196+oz);
        aim.lerp(tip,.416);aim.y=.758+.023*cos(t*6.41)+stroke.lift;
        aimPaw(dog,hand,aim,move);
        pen.g.position.copy(tip);
        const delta=palm.copy(dog.paw[hand]).sub(tip);
        pen.g.quaternion.setFromUnitVectors(unitY,delta.clone().normalize());
        pen.g.scale.set(move,max(.01,delta.length()/.236)*move,move);
        aim.set(.359*signOf(i),-.218,.005);board.localToWorld(aim);
        aimPaw(dog,i,aim,w*.83);
        if(done>.014)aimPaw(dog,hand,board.localToWorld(new V3(-.352*signOf(i),-.193,.009)),w*done);
        cursor.push({kind:'crayon',count:picture.count,total:picture.total,tip:tip.toArray(),hue:pen.shaft.color.getHexString()});
      }else{
        const press=bell(wrap(t/1.31-.139*i,1),.031,.231,.36,.682);
        const squeeze=.027*(1-press)-.012*press;
        piece.shapeAt(u,t);g.rotation.y=bell(u,.026,.149,.826,.971)*.301*sin(t*2.341)+TAU*ramp(u,.103,.448);
        g.position.y=y+.133;
        for(const k of [0,1]){
          aim.set(g.position.x+signOf(k)*(.16+squeeze),g.position.y+.061+.064*ramp(u,.065,.394)+.044*sin(4.18*t+k*PI)-.029*press,g.position.z-.103);
          aimPaw(dog,k,aim,w);
        }
        cursor.push({kind:'clay',parts:piece.stages.filter(p=>p.visible).length,height:piece.stages[0].scale.y,turn:g.rotation.y});
      }
    }
  }
  function render(f){
    if(shelfDirty&&!inBackground)refresh();
    const job=manual?.project?manual:manual?.after?.project?manual.after:null;
    root.visible=deskArt.visible=f.c.act==='making'&&(f.sourceArrival??f.arrival)===1&&!!(job||active&&f.phase==='out')&&!tour.playing;
    if(!(active&&root.visible&&!job)&&(!job||job.project!==active)){
      for(const session of sessions)clearArtwork(session.groupArt);
      sessions.length=0;active=null;cursor.length=0;
    }
    if(root.visible){
      if(!active&&job)createActive(job);
      updateArt(f);
    }
    const film=f.c.act==='story'&&['mould','hop','bloom'].includes(f.c.beat)&&f.phase!=='out';
    rack.visible=!film;
    if(film){
      if(!collab){
        const w=stateArt.featured?.figure||works.find(o=>o.kind==='clay')||{seed:309,hue:1,subject:3};
        collab=moulded(w);scene.add(collab.node);
        const remembered=stateArt.featured?.print||works.find(o=>o.id===stateArt.latestPicture)||works.find(o=>o.kind==='crayon');
        if(remembered){
          const print=drawCrayon(remembered);print.advance(1);
          const mat=new THREE.MeshStandardMaterial({map:print.tex,roughness:.88});mat.userData.paper=true;
          collab.leaf=shape(scene,new THREE.PlaneGeometry(.979,.602),mat,x-.567,y+.031,z-.147);
          collab.leaf.rotation.x=-PI/2;collab.trail=group(scene);
          for(let j=0;j<5;j++){
            const ink=group(collab.trail,x-.204+j*.141,y+.033,z-.138+(j%2?-.068:.068));
            const o=oval(ink,0xaa624f,0,0,0,.035,.003,.043);
            for(let k=-1;k<=1;k++)oval(ink,0xaa624f,.039,.002,k*.034,.014,.003,.012);
          }
        }
      }
      const t=f.active,a=f.c.beat,step=a==='hop'?ramp(f.u,0,.978):a==='bloom'?1:0;
      const wave=wrap(f.u*3,1);
      const move=a==='hop'?4*wave*(1-wave):0;
      if(collab.trail)for(const [i,mark] of collab.trail.children.entries())mark.visible=step>.28+.136*i;
      if(a==='bloom'&&f.u>.53&&!collab.sound){records.voice('spark');collab.sound=true}
      collab.shapeAt(a==='mould'?f.u:1,t);
      collab.node.position.set(x-.458+step*.919,y+.051+.173*move,.167+oz);
      collab.node.rotation.set(-.16*move*cos(PI*wave),.223*sin(t*4.71),.182*move*sin(t*4.39));
      collab.node.scale.setScalar(1.17*(a==='bloom'?1-ramp(f.u,.821,1):1));
      const p=characters[+(step>.5)];
      aimPaw(p,+(step<.5),collab.node.position.clone().add(new V3(0,.076,-.074)),f.weight*.777);
    }else if(collab){clearArtwork(collab.leaf);clearArtwork(collab.trail);clearArtwork(collab.node);collab=null}
  }
  function close(again=false){
    if(!showing)return;
    if(exam){clearArtwork(exam);exam=null}
    showing=null;reader.hidden=true;
    $('#pup-home').classList.remove('at-wall');display.visible=true;
    restoreLens(lens);lens=null;
    if(again)showPanel('studio');else control('studio').focus({preventScroll:true});
  }
  function seeShelf(){
    if(!showing){
      lens=takeLens();showPanel('');roomActions.hide();
      $('#pup-home').classList.add('at-wall');
    }
    if(exam){clearArtwork(exam);exam=null}
    showing={id:0,kind:'shelf'};display.visible=true;
    reader.hidden=false;
    reader.innerHTML='<div class="paper work-slip"><b>工作室展柜</b><small>'+(exhibited.length?'点一件作品，就能拿到眼前。':'展柜还空着，做点什么吧。')+'</small>'+
      (exhibited.length?'':button('backWorks','去画画或捏陶土','crayon','开始创作'))+'</div>'+
      '<div class="paper">'+button('backWorks','回作品册','diary','作品册')+button('endLook','回到刚才','back','回到刚才')+'</div>';
    studyView();control('endLook').focus({preventScroll:true});
  }
  function examine(id){
    const lastKey=document.activeElement?.dataset?.do;
    const live=works.find(w=>w.id===id);
    const work=live||(id===stateArt.stand?.id?stateArt.stand:null);
    if(!work)return;
    viewingCopy=!live;
    if(!showing){
      lens=takeLens();showPanel('');roomActions.hide();
      $('#pup-home').classList.add('at-wall');
    }
    if(exam)clearArtwork(exam);
    showing=work;display.visible=false;
    // Newest and archived pieces use exactly the same recipe and model as
    // the shelf. Pull the chosen plate forward for a glare-free look.
    exam=makeFrame(work,true);scene.add(exam);exam.position.set(sx,.999,sz+.683);
    exam.rotation.order='YXZ';exam.rotation.y=0;exam.userData.spin=0;
    reader.hidden=false;
    reader.innerHTML='<div class="paper work-slip"><small>第 '+work.day+' 天　/　'+actorName(work)+'　·　'+(work.kind==='crayon'?'蜡笔':'陶土')+
      (work.memory?'　·　取自故事毯 '+work.memory.source:'')+
      '</small><b>'+workName(work)+'</b><div>'+button('workPrev','上一件','left','上一件')+
      (work.kind==='clay'?button('turnWork','转一转','reset','转动'):'')+
      (live?button('pinWork',work.pin?'取消收藏':'收藏','heart',work.pin?'已收藏':'收藏','aria-pressed="'+!!work.pin+'"'):'')+
      button('stampTrail',work.kind==='crayon'?'把画印到故事毯上':'带这只陶偶去故事毯',null,work.kind==='crayon'?'印到毯上':'带去玩','data-id="'+work.id+'"')+
      button('workNext','下一件','right','下一件')+'</div></div><div class="paper work-place">'+
      button('onStand','书廊陈列','home',stateArt.stand?.id===id?'收回':'摆到书廊')+
      button('shelf','看展柜','clay','展柜')+button('backWorks','回作品册','diary','作品册')+
      button('endLook','回到刚才','back','回到刚才')+'</div>';
    studyView();
    const last=['workNext','workPrev','pinWork','turnWork','onStand'].includes(lastKey)?lastKey:'endLook';
    (control(last)||control('endLook')).focus({preventScroll:true});
  }
  function studyView(){
    if(!showing)return false;
    if(showing.kind==='shelf'){
      fixedShot(sx,.974,sz+.09,0,.154,max(2.918,2.22/max(.52,1-159/viewport.height)),3.328,1.849);
      return true;
    }
    exam.rotation.y=mix(exam.userData.before??0,exam.userData.spin,
      motionReduced?1:ramp(realTime-(exam.userData.at??-1),0,.266));
    const near=showing.kind==='clay';
    fixedShot(sx,1.18+(near?.038:0),sz+.696,0,near?.247:.096,
      max(near?.935:.811,(near?.711:.602)/max(.38,1-238/viewport.height)),near?.946:.911,1.77);
    return true;
  }
  function favorite(work){
    if(!work||viewingCopy)return;
    if(!work.pin&&works.filter(w=>w.pin).length>=pinLimit){notify('已收藏 12 件，先腾一个位置吧');return}
    work.pin=!work.pin;
    if(work.kind==='crayon'){
      if(work.pin){stateArt.pinnedDrawing=work.id;stories.signal('pinnedDrawing')}
      else if(stateArt.pinnedDrawing===work.id)stateArt.pinnedDrawing=null;
    }
    refresh();save();
    if(showing)examine(work.id);else drawPanel();
  }
  function artPanel(){
    if(rug?.inAlbum)return rug.gallery();
    return (stateArt.waiting?'<div class="reply-note">'+button('answerClay','看看它们给这幅画的回应','cinema','看看「'+workName(stateArt.waiting.print)+'」的回礼')+'</div>':'')+
      (rug?.entry()||'')+
      (stateArt.stand?'<div class="reply-note">'+button('visitStand','看看书廊里的作品','home','书廊 · '+workName(stateArt.stand))+'</div>':'')+
      '<p class="hint">选一种材料，两只会各做一件。</p><div class="work-choices">'+
      '<button data-do="startMaking" data-kind="crayon">'+homeArt('studio')+'<span>画蜡笔画<small>两张明信片</small></span></button>'+
      '<button data-do="startMaking" data-kind="clay">'+homeArt('clay')+'<span>捏陶土<small>一对小动物</small></span></button>'+
      '</div><div class="work-count"><b>作品册　'+works.length+' / '+limit+'</b>'+
      button('autoArt','空闲时自动创作',null,stateArt.auto?'空闲创作 · 开':'空闲创作 · 关','aria-pressed="'+stateArt.auto+'"')+'</div>'+
      '<div class="setting-row">'+button('shelf','看全部展品','clay','看六格展柜')+button('clues','查看故事线索','cinema','故事线索')+'</div>'+
      '<p class="hint">已收藏 '+works.filter(w=>w.pin).length+' / 12 件。优先展出 3 件收藏。满册后会替换最早的未收藏作品。</p>'+
      (works.length?'<div class="work-log">'+works.map(w=>'<button data-do="studyWork" data-id="'+w.id+'">'+
        '<i style="background:'+['#498b86','#bb7053','#9f763b','#697a9e','#c46259','#7b8959'][w.hue]+'">'+icon(w.kind)+'</i>'+
        '<span>'+workName(w)+'<small>'+actorName(w)+'　/　第 '+w.day+' 天'+(w.memory?'　·　故事毯 '+w.memory.source:'')+(exhibited.some(o=>o.userData.artId===w.id)?'　·　在展':'')+'</small></span>'+
        icon(w.pin?'heart':'right')+'</button>').join('')+'</div>':'<p class="blank-prompt">作品册还空着，选上面的画笔或陶土开始吧。</p>');
  }
  function command(id,btn){
    if(id==='onStand'){swapStand();return true}
    if(id==='visitStand'&&stateArt.stand){examine(stateArt.stand.id);return true}
    if(id==='answerClay'){answer();return true}
    if(id==='shelf'){seeShelf();return true}
    if(id==='studio'){showPanel('studio');return true}
    if(id==='autoArt'){stateArt.auto=!stateArt.auto;save();drawPanel();return true}
    if(id==='startMaking'){start(btn.dataset.kind);return true}
    if(id==='studyWork'){examine(+btn.dataset.id);return true}
    if(!showing)return false;
    if(id==='endLook')close();
    if(id==='backWorks')close(true);
    if(id==='pinWork'&&showing.id)favorite(showing);
    if(id==='turnWork'&&exam){
      exam.userData.before=exam.rotation.y;exam.userData.at=realTime;exam.userData.spin+=PI/3;
    }
    if(works.length&&(id==='workNext'||id==='workPrev'))examine(works[wrap(works.indexOf(showing)+(id==='workNext'?1:-1),works.length)].id);
    return true;
  }
  function key(e){
    if(!showing)return false;
    const op=({Escape:'endLook',ArrowLeft:'workPrev',ArrowRight:'workNext',Enter:'pinWork'})[e.key];
    if(op&&!e.repeat)command(op);return true;
  }
  function select(o){
    for(let n=o;n;n=n.parent)if(n.userData.artId)return n.userData.artId;
  }
  function artCamera(f){
    if(f.arrival!==1||view.mode!=='pair'||f.c.act!=='making')return false;
    const painting=f.c.medium==='crayon',angle=painting?mix(.755,.393,ramp(f.u,.849,.965)):.754-.062*ramp(f.u,.829,.957);
    const goalH=max(3.173,3.891/viewport.aspect);
    const ease=motionReduced?1:ramp(f.active,0,.687);
    const height=mix(view.height,goalH/view.zoom,ease);
    fixedShot(mix(view.center.x,x,ease),mix(view.center.y,.733,ease),mix(view.center.z,-.054+oz,ease),
      turn(atan2(view.eye.x,view.eye.z),view.yaw-(painting?.163:.424),ease),mix(Math.asin(view.eye.y),clamp(angle+view.pitch-.579,.14,1.318),ease),
      height,0,4.36);
    return true;
  }
  refresh();showStand();
  return {auto,start,render,time,returned,acceptReply,replyStarted,panel:artPanel,studyView,artCamera,select,command,key,examine,close,
    work:id=>works.find(w=>w.id===id)||(id===stateArt.stand?.id?stateArt.stand:null),
    pickables:()=>stand?[display,stand]:[display],get lookingAtCase(){return showing?.kind==='shelf'},get viewing(){return !!showing},
    inspect:()=>({...stateArt,finished,display:exhibited.map(o=>o.userData.artId),cursor:root.visible?cursor:[],
      examining:showing?.id,visible:root.visible,collab:!!collab,active:active?.kind})};
}
