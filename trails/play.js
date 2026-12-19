// Family quilt: one active physical play surface and one resumable draft.
// Draft actions are local edits, never post office entries. The only commit
// that can change daily behaviour is a player's explicit placement.
function createQuilt(){
  const db=state.trails=stitchBook.load(saved.trails),display=makeStitchSet(),ui=makeStitchControls(db);
  const dance=makeRehearsal(db);dance.calendar(plan);
  const {pathFor,pt,reduce,space}=stitchBook;
  let stage=null,hand=null,lens=null,galleryAt=-1,mat=null,book=null,calendarDay=0;
  let invitation='',guideKey='',suggested=0,concert=null;
  const get=id=>db.pages.find(p=>p.id===id);
  function slot(id){
    const page=get(id);
    return page?{page,idea:stitchBook.idea(page,state.day)}:null;
  }
  function intentions(){
    calendarDay=state.day;mat=slot(db.mat);book=slot(db.book);
  }
  function expose(){
    intentions();display.deploy(mat,book);
    if(!manual&&current)current=atClock();
  }
  function living(f){
    if(calendarDay!==state.day)intentions();
    return lifeWithStitches(f,mat,book);
  }
  function currentPage(){
    return db.pages.find(p=>p.id===db.mat||p.id===db.book);
  }
  function suggestion(p=currentPage()){
    if(!p)return '一起画条路';
    const other=p.kind==='garden'?'小金毛':'小白';
    return state.day>p.day?other+'想接着玩':p.kind==='garden'?'带纸船去花园':'沿河种些花';
  }
  function title(){
    return db.draft?stitchBook.done(db.draft)?'安放故事毯':db.draft.kind==='draw'?'接着画路线':db.draft.kind==='garden'?'接着种花':'接着放纸船':suggestion();
  }
  function perform(f){
    const p=db.play?get(db.play):null;
    const choreo=f.c.act==='dance'&&manual?.songDance&&!manual.record;
    concert=pawsSong.live(p,f,concert,!holdingPanel(),choreo);
    if(concert){
      concert.workName??=stitchBook.name(p).split(' · ')[0];
      f.duoTune={...concert,title:choreo?dance.label(f):pawsSong.names[concert.player]+'领奏 · '+concert.workName};
    }
  }
  function song(id){
    const page=get(id)||currentPage()||db.pages[0];
    if(!page)return;
    if(db.take?.page&&db.take.page!==page.id){
      notify('还有一段小曲没敲完，先在工作室点「接着编」吧');return;
    }
    begin({music:page});
  }
  function homeNote(){
    const wait=state.workroom.waiting;
    const allow=!db.quiet&&!inBackground&&!desktopClosing&&!manual&&!panel&&!stories?.active&&!tour?.active&&
      !desk?.open&&!roomActions?.mapping&&!roomActions?.holding&&!studio.viewing&&!$('#controls').hidden&&!$('dialog[open]');
    if(!allow){ui.invite('',false);return}
    const page=currentPage();
    const key=[state.day,!!wait,page?.id,db.take?.page,!!page?.song,db.draft?.kind,db.draft?.distance,db.draft?.knots.length].join('/');
    if(key!==guideKey){
      invitation=wait?'给画的回礼':db.take?'接着敲小曲':!db.draft&&page&&!page.song?
        page.kind==='garden'?'和金毛敲花朵':'和小白敲花灯':title();guideKey=key;
    }
    ui.invite(invitation,true);
  }
  function keep(){
    if(!stage)return;
    if(stage.music){
      if(!stage.committed)pawsSong.saveTake(stage.music,db);
      save();return;
    }
    const {d}=stage;
    db.draft=d.path.length||d.print||d.figure||d.echo?d:null;
    save();
  }
  function targetNext(){
    const {d,route}=stage;
    stage.nextU=route?.stops.find(t=>!d.knots.some(k=>k.u===Math.round(1000*t)));
  }
  function hit(point){
    stage.impact={at:stage.t,point};stage.mood=(stage.mood+1)%4;
  }
  function branch(kind){
    const {d}=stage;
    if(!stage.route){
      d.path=stitchBook.suggestion(suggested++%4);
      stage.route=pathFor(d.path);
    }
    d.kind=kind;d.knots=[];d.distance=0;d.petal=d.color;
    stage.finished=false;stage.birth=[];stage.confirm=false;stage.hover=null;
    stage.sail=0;stage.wind=0;
    targetNext();hit(stage.route.start);
    display.paint(stage,true);keep();ui.tools(stage,true);
    records.voice('call',+(kind==='boat'));
  }
  function notePath(list,undo=true){
    const {d,history}=stage;
    if(undo){history.push(d.path);if(history.length>16)history.shift()}
    d.path=reduce(list);stage.route=pathFor(d.path);
    if(stage.route)hit(stage.route.end);
    display.paint(stage);keep();ui.tools(stage,true);
  }
  function resetToLine(s){
    s.d.kind='draw';s.d.knots=[];s.d.distance=0;
    s.birth=[];s.finished=false;s.wind=s.sail=0;s.confirm=false;
    display.paint(s,true);keep();ui.tools(s,true);
  }
  function ready(){return stage?.opened&&!state.paused&&!stage.replace&&!stage.confirm&&!inBackground&&!document.hidden}
  function begin(options={}){
    if(stage||stories.active||tour.active||desk?.open||inBackground||roomActions.holding||$('dialog[open]'))return;
    const from=options.from??currentPage();
    if(db.draft&&(options.blank||options.from)){
      notify('还有一张草稿。先接着做，或在毯子上点重画。');return;
    }
    let d=options.music||db.draft||(from&&!options.blank&&!options.art?stitchBook.carry(from):stitchBook.fresh());
    if(options.art){
      const w=options.art;
      const key=w.kind==='crayon'?'print':'figure';
      if(d[key]&&w.id!==d[key].id){
        notify('草稿里已经有一件同类作品，可以先做完或清空草稿');return;
      }
      d[key]=stitchBook.art(w,w.kind);
    }
    if(studio.viewing)studio.close();
    const oldLens=takeLens();
    const def={id:'quilt.play',title:options.music?'敲响故事毯':'和两只做故事毯',act:'quilt',meal:-1,marks:display.actors,
      seconds:3600,pose:f=>stitchTogether(f,stage)};
    const job=arriveForScene(def);
    if(!job)return;
    job.quilt=true;job.noExtend=true;
    stage={d,job,t:0,writer:from?.kind==='garden'?1:0,route:pathFor(d.path),markers:[.218,.506,.802],
      history:[],wind:0,sail:d.distance/1000,birth:[],finished:stitchBook.done(d),opened:false,
      mood:0,impact:{at:-12,point:null},hover:null,confirm:false,replace:null};
    if(options.music){
      stage.music=pawsSong.begin(d,db,state.day);stage.finished=false;
      stage.keys=pawsSong.keys;stage.writer=stage.music.lead;
    }
    lens=oldLens;galleryAt=-1;hand=null;targetNext();
    parcels.clear();display.paint(stage,true);ui.visible(true);ui.tools(stage,false);ui.bed.hidden=true;
    keep();
  }
  function stop(reason='leave'){
    if(!stage)return;
    cancelHand();keep();
    const job=stage.job,old=lens;
    if(state.paused)job.paused=true;
    stage=null;lens=null;display.clear();ui.visible(false);
    parcels.clear();resetPoseBridge();guideKey='';
    // A jump or a replacement must not resurrect the loop. The original
    // explicit pause belongs to the user and is restored after walking back.
    if(reason==='jump'){
      if(manual===job)state.paused=job.paused;
    }else if(manual===job){
      manual=cancelJob(current,job);state.paused=false;current=sampleExtra(manual);
    }
    restoreLens(old);
    if(manual?.id==='resume')view.locked=false;
    updatePlay();updateInvite();save();
  }
  function finishStep(){
    if(!stage||stage.finished)return;
    stage.finished=true;stage.hover=null;stage.wind=0;
    if(hand)releasePointer();
    keep();ui.tools(stage,true);records.voice('spark');
  }
  function bloom(u){
    if(!ready()||stage.d.kind!=='garden'||stage.finished||u==null)return;
    const {d,route,birth,t}=stage;
    if(d.knots.some(k=>k.u===Math.round(u*1000)))return;
    const spot=route.at(u);
    d.knots.push({u:Math.round(u*1000),color:d.petal,star:false});
    birth.push(t);hit(spot);targetNext();
    d.petal=(d.petal+(d.echo?2:1))%5;
    ui.paintChips(d);display.paint(stage);
    foley.play('water',null,.59,1.12);
    records.voice('pop',0);
    if(d.knots.length===route.stops.length)finishStep();else keep();
  }
  function water(a,b){
    const {route}=stage,dx=b[0]-a[0],dy=b[1]-a[1],den=dx*dx+dy*dy;
    const candidates=route.stops.map(t=>{
      const p=route.at(t);
      const amount=den?clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/den):0;
      return {t,amount,dist:space(p,[a[0]+dx*amount,a[1]+dy*amount])};
    }).sort((p,q)=>p.amount-q.amount||p.dist-q.dist);
    const radius=clamp(stitchBook.WIDTH*21/max(180,ui.bed.offsetWidth),71,101);
    for(const {t,dist} of candidates)if(dist<radius){
      bloom(t);
      if(!den)break;
    }
  }
  function knot(landing=false){
    if(!stage||stage.d.kind!=='boat'||stage.finished)return;
    const {d,markers,route,sail}=stage,u=Math.round(sail*1000);
    const landingLight=markers.find(t=>abs(t-sail)<.084);
    const star=landingLight!==undefined,spot=star?Math.round(landingLight*1000):u;
    if(!d.knots.some(k=>abs(k.u-spot)<38)){
      if(d.knots.length>=6){
        const i=d.knots.findIndex(k=>!k.star);if(i>=0)d.knots.splice(i,1);
      }
      d.knots.push({u:spot,color:(d.color+d.knots.length+(d.echo?1:0))%5,star});
      hit(route.at(spot/1000));display.paint(stage);
      if(!landing){records.voice(star?'spark':'pop',1);foley.play('paper',null,.66,1.18)}
    }
    if(landing)finishStep();else keep();
  }
  function puff(tap=false){
    const s=stage;if(!s||s.finished||s.d.kind!=='boat')return;
    if(tap)s.sail=clamp(s.sail+.106);
    s.d.distance=Math.round(s.sail*1000);
    const arrived=s.sail>=.9995;
    if(arrived){s.d.distance=1000;s.sail=1}
    if(tap||arrived)knot(arrived);
  }
  function put(where,replace=0){
    if(!stage||!stage.finished||!['mat','book'].includes(where))return;
    if(db.pages.length>=stitchBook.limit&&!replace){
      stage.replace=db.pages.at(-1);stage.where=where;return;
    }
    const page=stitchBook.place(db,state.day,where,replace);
    if(!page)return;
    // Make the placement and draft removal one local snapshot. Calling
    // stop() cannot restore the old draft after a completed placement.
    stage.d=stitchBook.fresh();guideKey='';keep();
    expose();stage.job.base=atClock();planReturn(stage.job);
    stop('commit');
    const who=page.kind==='garden'?'小白':'小金毛';
    if(where==='book'){
      requestEvent('morning.book',0,true);notify('夹进绘本了 · 一起翻到这一页');
    }else notify(who+'把故事毯铺好了，点它敲一支小曲');
    foley.play('paper',null,.86,1.123);
  }
  function tick(dt){
    if(!stage||!manual?.quilt)return;
    const s=stage,j=manual;
    // In-session gestures have the same timing at every calendar speed.
    // Freeze at a safe interior sample during very long, idle sessions.
    j.t=min(j.playEnd-2,j.t+dt);
    if(j.t<j.start.duration)return;
    s.t+=dt;
    const target=s.hover||s.impact.point||[480,270];
    s.aim??=target.slice();s.aim=s.aim.map((v,i)=>mix(v,target[i],1-exp(-dt*7.67)));
    if(s.music){pawsSong.advance(s);return}
    if(s.d.kind!=='boat'||s.finished||s.confirm||s.replace)return;
    const pressed=hand?.kind==='wind';
    s.wind=mix(s.wind,pressed?1:0,1-exp(-dt*9.6));
    if(pressed){
      const duration=clamp(2.969+s.route.total*.00136,3.65,7.475);
      s.sail=clamp(s.sail+dt*(.681+.489*s.wind)/duration);puff();
    }
  }
  function frame(f){
    const s=stage;
    if(s&&s.job!==manual)stop('replace');
    display.draw(f,stage);homeNote();
    if(!stage)return;
    if(!s.opened&&display.visible&&s.t>(motionReduced?.029:.689)){
      s.opened=true;records.voice('reply',s.writer);
    }
    if(display.visible)ui.matchBed(display.bounds(),s.opened&&!state.paused&&!s.confirm&&!s.replace&&!s.finished);
    ui.tools(s,s.opened);
  }
  function pointerPoint(e){
    const r=ui.bed.getBoundingClientRect();
    return pt((e.clientX-r.left)*960/max(r.width,1),(e.clientY-r.top)*540/max(r.height,1));
  }
  function releasePointer(){
    if(!hand)return;
    const h=hand;hand=null;
    if(h.target.hasPointerCapture(h.id))h.target.releasePointerCapture(h.id);
    if(stage)stage.hover=null;
  }
  function cancelHand(){
    if(!hand)return;
    const was=hand;releasePointer();
    if(!stage)return;
    if(was.kind==='draw')display.paint(stage);
    if(was.kind==='wind'){
      stage.wind=0;
      // A lost pointer may advance the boat, but cannot catch a lantern.
      stage.sail=was.distance/1000;stage.d.distance=was.distance;
    }
  }
  function down(e){
    const target=e.target.closest('#trail-bed,[data-do=sendWind]');
    if(hand){cancelHand();e.preventDefault();return}
    if(!target||e.button!==0||!ready()||stage.finished||!e.isPrimary)return;
    e.preventDefault();const s=stage,{d}=s;
    const p=pointerPoint(e),kind=d.kind==='boat'?'wind':d.kind;
    if(s.music){
      const key=s.keys.map((q,index)=>({index,d:space(p,[q[0],q[1]-24])})).sort((a,b)=>a.d-b.d)[0];
      if(key.d<118){pawsSong.tap(s,key.index);keep()}
      return;
    }
    target.setPointerCapture(e.pointerId);
    hand={target,id:e.pointerId,kind,points:[p],point:p,t:s.t,distance:d.distance};
    if(kind==='wind'){foley.play('paper',null,.66);hit(s.route.at(s.sail));return}
    s.hover=p;
    if(kind==='garden')water(p,p);
    else{foley.play('draw',null,.66);hit(p)}
  }
  function move(e){
    if(!hand||e.pointerId!==hand.id||!ready()||hand.kind==='wind')return;
    const s=stage,h=hand,p=pointerPoint(e);
    if(space(h.point,p)<3)return;
    s.hover=p;
    if(h.kind==='garden')water(h.point,p);
    else{
      h.points.push(p);
      if(h.points.length>300)h.points=reduce(h.points,134);
      // One texture upload per displayed frame even with a high-rate pen.
      s.preview=true;
    }
    h.point=p;
  }
  function up(e){
    if(!hand||e.pointerId!==hand.id)return;
    if(!ready()||e.type!=='pointerup'){cancelHand();return}
    move(e);if(!hand)return;
    const h=hand,s=stage;
    releasePointer();s.preview=false;
    if(h.kind==='draw'){
      notePath([...s.d.path,...h.points]);
      s.writer=+(h.point[0]>480);records.voice('pop',s.writer);
    }else if(h.kind==='wind'){
      if(s.t-h.t<.157)puff(true);
      else knot();
    }
  }
  ui.root.addEventListener('pointerdown',down);
  ui.root.addEventListener('pointermove',move);
  for(const n of ['pointerup','lostpointercapture','pointercancel'])ui.root.addEventListener(n,up);
  ui.root.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('blur',cancelHand);
  window.addEventListener('resize',cancelHand);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHand()});
  function cameraShot(f){
    if(!stage||f.c.act!=='quilt'||f.arrival!==1||f.phase!=='play')return false;
    if(stage.preview&&hand?.kind==='draw'){
      const {d}=stage;
      const path=reduce([...d.path,...hand.points]);
      display.paint({...stage,route:pathFor(path)});
      stage.preview=false;
    }
    return display.focus(stage);
  }
  let discard=false;
  function galleryStep(delta=0){
    galleryAt=wrap(galleryAt+delta,db.pages.length);drawPanel(false);
    $('#sheet [data-do=closeTrails]')?.focus({preventScroll:true});
  }
  function placeExisting(spot,page){
    if(!['book','mat'].includes(spot)||!page)return;
    db[spot]=db[spot]===page.id?0:page.id;
    expose();save();drawPanel();
    notify(db[spot]?spot==='book'?'下次共读会翻到这一页':'已铺在客厅':'先替你收在故事册里');
  }
  function command(id,b){
    if(!stage){
      switch(id){
        case 'discardTrace':discard=true;drawPanel();break;
        case 'keepTrace':discard=false;drawPanel();break;
        case 'wipeTrace':
          if(discard){db.draft=null;discard=false;guideKey='';save();drawPanel();notify('草稿已清空，展柜和做好的故事还在')}
          break;
        case 'nextTrail':
          if(state.workroom.waiting)studio.command('answerClay');
          else if(db.take)song(db.take.page);
          else if(!db.draft&&currentPage()&&!currentPage().song)song(currentPage().id);
          else begin();
          break;
        case 'stepTrail':dance.start();break;
        case 'freeSteps':dance.releaseMemory();break;
        case 'makeTunes':song(db.take?.page);break;
        case 'pageTune':song(db.pages[galleryAt]?.id);break;
        case 'recallTune':{
          const page=db.pages[galleryAt];if(!page?.song)break;
          db.play=db.play===page.id?0:page.id;save();drawPanel();
          if(db.play){showPanel('');requestEvent('evening.concert',0,true)}
          break;
        }
        case 'toggleTrails':case 'quietTrail':
          db.quiet=id==='quietTrail'||!db.quiet;save();
          if(panel==='studio')drawPanel();
          else if(db.quiet)notify('邀请收好了，想玩就点工作室');
          break;
        case 'beginTrail':begin();break;
        case 'stampTrail':begin({art:studio.work(+b.dataset.id)});break;
        case 'openTrails':if(db.pages.length){galleryAt=0;galleryStep()}break;
        case 'closeTrails':galleryAt=-1;drawPanel(false);control('openTrails')?.focus();break;
        case 'earlierTrail':galleryStep(-1);break;
        case 'laterTrail':galleryStep(1);break;
        case 'moveTrail':placeExisting(b.dataset.spot,db.pages[galleryAt]);break;
        case 'remixTrail':begin({from:db.pages[galleryAt]});break;
        case 'cleanTrail':begin({blank:true});break;
        default:return false;
      }
      return true;
    }
    if(id==='trailPause'||id==='pause'){
      cancelHand();pauseHome();ui.tools(stage,stage.opened);return true;
    }
    if(['putAside','endEvent','next'].includes(id)){stop();return true}
    if(id==='trailSnap'||id==='photo'){takePhoto();return true}
    if(!stage.opened||state.paused||hand)return true;
    const s=stage,{d}=s;
    if(s.music){
      const track=s.music;
      if(id==='trySong'){
        track.notes=[];track.queue=[];track.active=null;track.answerAt=-1;track.mode='record';track.started=true;
        keep();
      }else if(id==='otherVoice'){
        track.lead^=1;
        pawsSong.play(track,s.t,track.notes.length?track.notes:track.prompt,track.lead,track.notes.length?'reply':'ask');keep();
      }else if(id==='finishSong'&&track.notes.length>=3){
        d.song={lead:track.lead,day:state.day,notes:track.notes.map(n=>n.slice())};
        db.play=d.id;db.take=null;s.committed=true;guideKey='';
        stop('commit');records.quiet();requestEvent('evening.concert',0,true);
        notify('记住了 · 客厅合奏会弹你敲的这一段');
      }
      return true;
    }
    if(s.replace){
      if(id==='cancelReplace')s.replace=null;
      else if(id==='pickEarlier'||id==='pickLater'){
        const n=wrap(db.pages.indexOf(s.replace)+(id==='pickEarlier'?-1:1),db.pages.length);
        s.replace=db.pages[n];
      }else if(id==='acceptReplace')put(s.where,s.replace.id);
      return true;
    }
    if(s.confirm){
      if(id==='keepMarks')s.confirm=false;
      if(id==='editMarks')resetToLine(s);
      return true;
    }
    if(id==='changeThread'){
      if(d.knots.length||d.distance)s.confirm=true;else resetToLine(s);
    }else if(id==='trailColor'){
      const i=+b.dataset.value;
      if(d.kind==='draw')d.color=i;else d.petal=i;
      ui.paintChips(d);display.paint(s);keep();
    }else if(id==='sendWind'){
      if(!s.finished)puff(true);
    }else if(d.kind==='draw'){
      switch(id){
        case 'trailGrow':branch('garden');break;
        case 'trailSail':branch('boat');break;
        case 'helpThread':notePath(stitchBook.suggestion(suggested++%4));break;
        case 'undoThread':notePath(s.history.pop()||[],false);break;
        case 'clearThread':notePath([]);break;
      }
    }else if(id==='nextFlower')bloom(stage.nextU);
    else if(id==='readTrail')put('book');
    else if(id==='layTrail')put('mat');
    return true;
  }
  // Pointer wind is continuous. Ignore its synthetic click; keyboard and
  // assistive activations use the discrete breeze instead.
  ui.root.addEventListener('click',e=>{
    if(e.detail>0&&e.target.closest('[data-do=sendWind]')){e.preventDefault();e.stopPropagation()}
  },true);
  function key(e){
    if(!stage)return false;
    if(e.key==='Tab')return false;
    if(e.key==='Escape'||e.key==='Backspace'){
      if(hand)cancelHand();
      else if(stage.replace||stage.confirm){stage.confirm=false;stage.replace=null}
      else stop();
    }else if(stage.music&&ready()&&/^[1-5]$/.test(e.key)&&!e.repeat){pawsSong.tap(stage,Number(e.key)-1);keep()}
    else if(e.key===' '&&!e.repeat)command('pause');
    else if(e.key.toLowerCase()==='p'&&!e.repeat)takePhoto();
    else if(e.key.toLowerCase()==='n'&&!e.repeat)stop();
    return true;
  }
  function renderGallery(){
    const canvas=$('#trail-print'),page=db.pages[galleryAt];if(!canvas||!page)return;
    const p=trailPaper(page,true);canvas.getContext('2d').drawImage(p.canvas,0,0);p.tex.dispose();
  }
  expose();
  return {living,perform,song,frame,tick,stop,command,key,begin,cameraShot,cancelHand,renderGallery,dance,
    enterPanel:()=>{galleryAt=-1;discard=false},
    gallery:()=>galleryAt>=0?ui.gallery(galleryAt):'',
    entry:()=>ui.studioIntro(title(),discard),
    support:display.support,get page(){return display.page},get active(){return !!stage},get singing(){return !!stage?.music},
    get inAlbum(){return galleryAt>=0},get surface(){return db.mat},
    inspect:()=>({...display.inspect(),draft:db.draft?.kind,ready:stage?.opened,
      marks:stage?.route?.stops.map(u=>stage.route.at(u)),markers:stage?.markers,
      active:!!stage,clock:stage?.t,hand:hand?.kind,listed:db.pages.length,music:stage?.music,
      intention:mat&&{lead:mat.idea.leader,side:mat.idea.side,day:calendarDay,shape:mat.idea.shape}})};
}
