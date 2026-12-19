// The only calendar is the one in conductor.js. A native wake-up carries no
// fictional time, events, unlocks or user input. A browser gets no host at all.
const homePort=location.href==='https://home.pup.invalid/room'&&window.__pupsBoot&&window.chrome?.webview;
const deskSeed=homePort?JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(window.__pupsBoot),c=>c.charCodeAt(0)))):null;
delete window.__pupsBoot;
const homeRecord=deskSeed?.record?JSON.parse(deskSeed.record):{};
const albumStore=homePort?'home-album-v1-'+deskSeed.slot:'home-album-v1';
let inBackground=!!homePort,desktopClosing=false,foregroundRequested=false,queuedFrame=0;
let lastPulse=0,lastReport=-1,backgroundSave=0,lastPetAt=-10,desktopDirty=false;
function postHome(type,fields={}){
  if(homePort)homePort.postMessage({type,nonce:deskSeed.nonce,...fields});
}
function getFavourites(){
  if(homePort)return homeRecord.favorites??={};
  try{return JSON.parse(localStorage.getItem(favoriteKey)||'{}')||{}}catch{return {}}
}
function putFavourites(memo){
  if(homePort)homeRecord.favorites=memo;
  else localStorage.setItem(favoriteKey,JSON.stringify(memo));
}
function snapshotState(){
  // A session-only invitation may have interrupted an explicit pause. When
  // actually paused at quit, the pause belongs to the player too.
  const back=rootInvitation()?.paused??state.paused;
  return {...state,...redBall?.snapshot(),paused:state.paused||back};
}
function queueHouseFrame(){
  if(!inBackground&&!desktopClosing&&!queuedFrame)queuedFrame=requestAnimationFrame(tick);
}
function holdingPanel(){
  return !inBackground&&!!roomExposure.cover;
}
function companionState(){
  const f=current,c=f.c,j=manual,h=j?.live;
  const back=j&&(j.id==='resume'||j.t>=j.playEnd);
  const travel=!h&&!back&&(f.arrival<1||f.phase==='out');
  let title=back?(j.after?'回到刚才':'回到日常'):j?.title||c.title;
  let act=back||travel?'walk':h?.kind||c.medium||c.act;
  // The stage, invitation and time are all from one frame. Keep the stage
  // name for a whole meal, a film beat or a visitor's arrival.
  let label=back?title:travel?'在路上 · '+title:h?({foam:'吹一串泡泡',tug:'拔河绳结',glider:'风里的纸燕'})[h.kind]:c.title||title;
  if(j?.project&&!back&&!travel)label=j.project.kind==='clay'?'捏陶土小动物':'画蜡笔明信片';
  if(f.souvenir&&!back&&!travel)act=f.souvenir.reading?'book':f.souvenir.kind==='boat'?'boat':'flower';
  if(j?.quilt&&!back&&!travel)act='crayon';
  if(!back&&!travel)label=rug?.dance.label(f)||label;
  const melody=act==='concert'&&state.trails?.play?state.trails.pages.find(p=>p.id===state.trails.play):null;
  const composer=act==='concert'&&melody?.song?melody.song:null;
  const conductor=composer?composer.lead^+(state.day>composer.day)^(f.round%2):null;
  if(composer)label=(conductor?'小金毛':'小白')+'领奏 · '+stitchBook.name(melody).split(' · ')[0];
  if(j?.film&&!back&&!travel)label='放映 · '+c.title;
  if(act==='lean'&&f.scope){
    const pup=f.scope.viewer?'小金毛':'小白';
    label=pup+(f.scope.adjust>.57?'在调望远镜':f.scope.reply>.3?'让你也看一眼':f.scope.daylight>.5?'在看远山':'在看星星');
  }
  const runners=ballAsleep(f)?0:(f.ballWalk||0)&(f.ballEyes||0);
  const free=ballAttention?.phase;
  if(f.missingPass){act='idle';label='在等花球'}
  if(!ballAsleep(f)&&ballAttention?.label())label=ballAttention.label();
  const [a,b]=f.pair,d1=dist(a,f.ball),d2=dist(b,f.ball);
  const fraction=h?h.phase==='exchange'?clamp(h.linger/h.seconds):0:back?clamp((j.t-j.playEnd)/max(.001,j.end-j.playEnd)):
    travel?f.arrival:clamp(f.progress||0);
  return {day:state.day,minute:state.minute,clock:clockText(state.minute),title,label,draws:renderer.info.render.frame,
    act,stage:c.id||'',meal:c.meal??-1,beat:c.beat||'',film:j?.film||'',visitor:j?.visit?.n??-1,
    phase:h?.phase||f.phase||(travel?'travel':'play'),task:j?.id||'',paused:state.paused,
    rolling:free||'',runners,eyes:ballAttention?.visible||0,
    held:!!(!inBackground&&holdingPanel()),sleeping:inBackground,
    speed:j?(j.film||h?.held?1:state.playSpeed):state.speed,progress:fraction,
    age:j?j.t:f.t,style:f.v?.style||0,leader:f.scope?.viewer??conductor??f.toy?.leader??(c.act==='flower'?f.v?.giver:f.v?.leader)??0,bpm:f.v?.bpm||0,
    keepsake:composer?'music':f.souvenir?.kind||'',thread:composer?composer.notes[floor(f.active*2.6)%composer.notes.length][0]:f.souvenir?.idea?.color??-1,pass:f.souvenir?.pass??0,
    toyCycle:f.toy?.cycle??-1,toyGrip:f.toy?.blend||0,toyForce:f.toy?.force||0,
    ball:clamp(d1/max(.001,d1+d2)),height:f.ball?.y||0,pet:max(0,1-(realTime-lastPetAt)/2.1)};
}
function reportHome(force=false){
  if(!homePort||!ready||desktopClosing)return;
  const now=performance.now();
  if(!force&&now-lastReport<145)return;
  lastReport=now;
  postHome('scene',companionState());
}
function quietHome(){
  if(rug?.active)rug.stop('background');
  // If a player-initiated answer crosses a hidden interval, keep the
  // invitation. A normal background project or film can still finish.
  for(let job=manual;job;job=job.after)if(job.project?.commission||job.reply)job.missed=true;
  lastFrame=0;lastReport=-1;parcels?.clear();
  if(queuedFrame)cancelAnimationFrame(queuedFrame);
  queuedFrame=0;
  foley?.stop();records?.quiet();uiSession.cancelGestures?.();roomActions?.quiet();
  if(audioContext?.state==='running')audioContext.suspend().catch(()=>{});
  musicSleep?.(true);
}
function backgroundHouse(now=performance.now()){
  if(!ready||!inBackground||desktopClosing)return;
  // Never pay for a slept PC, a debugger stop or a missed renderer. Bound the
  // substep for pursuit physics and the one-minute auto-activity trigger.
  const elapsed=lastPulse?clamp((now-lastPulse)/1000,0,4):0;
  lastPulse=now;
  if(!state.paused){
    for(let left=elapsed;left>1e-7&&!state.paused;){
      const dt=min(.1,left);left-=dt;
      advanceHouse(dt);
      realTime+=dt;
      // advanceHouse already sampled the same frame, including the live ball.
      if(manual?.visit)outings?.visitProgress(current);
    }
    backgroundSave+=elapsed;
    if(backgroundSave>=12){backgroundSave=0;save()}
  }
  reportHome(true);
}
function switchHome(active){
  if(!homePort||!ready||desktopClosing)return;
  const goQuiet=!active||document.hidden;
  if(goQuiet===inBackground)return;
  if(goQuiet){
    inBackground=true;lastPulse=performance.now();backgroundSave=0;
    quietHome();save();reportHome(true);
  }else{
    backgroundHouse();
    inBackground=false;lastPulse=0;lastFrame=0;lastReport=-1;
    roomExposure.changed();lastStamp=realTime;stampId='';parcels?.clear();
    resetPoseBridge();resize();updateUI(current);updatePlay();musicSleep?.(false);
    if(panel==='timeline')markCue();
    if(state.sound&&audioContext?.state==='suspended')audioContext.resume().catch(()=>{});
    queueHouseFrame();reportHome(true);
  }
}
function pauseHome(){
  if(inBackground)backgroundHouse();
  if(stories?.filming)stories.command('filmPause');
  else{
    state.paused=!state.paused;view.locked=state.paused;
    if(state.paused){foley.stop();roomActions.quiet();records.quiet()}
    updatePlay();save();
  }
  parcels.clear();lastFrame=0;lastPulse=performance.now();reportHome(true);
}
function detachHome(){
  if(inBackground)backgroundHouse();
  desktopClosing=true;quietHome();save();
}
function connectHome(){
  if(!homePort)return;
  homePort.addEventListener('message',event=>{
    const m=event.data;
    if(m==='saved'){desktopDirty=false;notify('已保存到这台电脑');return}
    if(m==='error'){desktopDirty=true;notify('存档没有写入，请检查磁盘空间并导出备份');return}
    if(m==='stay'){desktopClosing=false;switchHome(foregroundRequested);if(!inBackground)queueHouseFrame();return}
    if(desktopClosing)return;
    if(m==='front'||m==='back'){
      foregroundRequested=m==='front';switchHome(foregroundRequested);
    }else if(m==='pulse')backgroundHouse();
    else if(m==='pause')pauseHome();
    else if(m==='finish'){
      detachHome();postHome('finished');
    }else if(m==='files')openMoveHouse();
  });
  lastPulse=performance.now();
  postHome('ready');reportHome(true);
}

