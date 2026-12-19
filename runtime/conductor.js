// Calendar decisions are owned here. The renderer never changes the clock.
let library,arrangeTab='play',pickedMeal=0;
function rebuildDay(){
  library=eventLibrary(state.day);
  plan=buildDay(state.day);
  rug?.dance.calendar(plan);
}
function atClock(){
  const f=sampleDay(plan,state.minute,state.day);
  return rug?.living(f)??f;
}
function releaseActors(){
  foley?.stop();
  $('#notice')?.classList.remove('visible');
  view.locked=false;
}
function requestEvent(id,aim=0,fromMap=false){
  let def=library.get(id);
  if(def?.act==='lean')def={...def,title:scopeTitle(state.minute,state.day)};
  if(!def||!ready||tour?.active||stories?.active)return false;
  if((def.act==='fetch'||def.act==='sniff')&&ballAsleep()){
    notify('它们睡着了，等醒了再约它们传球吧');return false;
  }
  ballAttention?.clear();
  if(rug?.active)rug.stop('replace');
  if(manual?.live)abandonPursuit();
  if(manual?.id===id&&manual.t<manual.playEnd&&!current.missingPass){
    if(def.act==='fetch')manual.aim=aim;
    extendEvent();return true;
  }
  releaseActors();
  const base=rootInvitation()?.base||atClock();
  const previousPause=manual?.paused??state.paused;
  manual=makeJob(current,def,aim,state.plays++,base,previousPause);
  rug?.dance.prepare(manual);
  state.paused=false;roomActions?.hide();rememberActivity(id);
  if(view.mode==='free'||view.mode==='home'&&fromMap||!['pair','home'].includes(view.mode))setView('pair',true);
  updatePlay();updateInvite();save();
  return true;
}
function extendEvent(){
  if(!manual||manual.id==='resume'||manual.noExtend||manual.film)return;
  if(manual.def.loop){notify('它们会一直陪着你，点「回日常」结束');return}
  if(manual.t>=manual.playEnd){
    const id=manual.id;
    return requestEvent(id);
  }
  appendRound(manual);rug?.dance.prepare(manual);state.paused=false;
  updatePlay();updateInvite();notify('再来一轮 · '+manual.title);
}
function endEvent(){
  if(rug?.active){rug.stop();return}
  if(!manual||manual.id==='resume'||manual.t>=manual.playEnd)return;
  if(manual.live){return leavePursuit(false)}
  if(stories?.active){stories.skip();return}
  releaseActors();
  manual=cancelJob(current,manual);
  state.paused=false;updatePlay();updateInvite();save();
}
function commitBall(spot){
  if(redBall.commit(spot,null,!ballAsleep()&&!state.paused,true)){
    notify('小球放在'+ballArea(spot)+(ballAsleep()?' · 让它们好好睡吧':''));
  }
}
function evaluatePups(f,kinematic=false){
  for(let i=0;i<2;i++)characters[i].update(ballAttention.actorFrame(f,i),realTime,kinematic);
  // Original contact coordinates remain in the unobserving partner's own
  // action. A runner cannot stretch that partner's arm across the room.
  pairContact(f.originalPair?{...f,pair:f.originalPair}:f);
  if(!kinematic)observatory.draw(f);
  ballAttention.reach(f);
}
function prepareBallFrame(f,dt){
  // A transition can retain a snapshot of the previous pose. Ball gaze
  // belongs only to this frame's observer, never to a queued invitation.
  if(f.phase==='out'||f.phase==='restore')for(const p of f.pair){
    if(p.watch?.kind==='ball')p.watch=null;
    p.pursuing=false;p.touchBall=null;
  }
  redBall.prepare(f);
  ballAttention.compose(f,dt);
}
function advanceHouse(dt,drawLast=false){
  let left=dt,frame;
  while(left>1e-8&&!state.paused){
    const rate=manual?(manual.film||manual.live?.held?1:state.playSpeed):state.speed;
    // Bound the distance between motion samples even at 16x. Drawing and
    // texture updates are still limited to the final foreground frame.
    const slice=min(left,1/(36*rate)),job=manual;left-=slice;
    advanceAgenda(slice);
    // Hand the exact last pose back to a suspended scene. A late frame's
    // remaining milliseconds do not advance the newly restored invitation.
    if(job&&job!==manual&&job.t>=job.end)left=0;
    frame=current=manual?sampleExtra(manual):atClock();
    const step=slice*rate;
    prepareBallFrame(frame,step);
    roomActions.cabinets.update(slice,frame);
    if(drawLast&&left<=1e-8)frame.ballStep=step;
    else {
      // During a free gesture even the invisible substeps evaluate the
      // real head transform and paw motion. No camera, painting or GPU work.
      const bones=ballAttention.active||redBall.moving&&frame.pair.some(p=>dist(p,redBall.position)<2.17);
      if(bones)evaluatePups(frame,true);
      redBall.update(frame,step,bones?characters:null);
    }
  }
  return frame;
}
function advanceAgenda(dt){
  if(manual?.quilt){rug.tick(dt);return}
  if(manual?.live){advancePursuit(dt);return}
  if(manual){
    const speed=manual.film?1:state.playSpeed;
    manual.t+=dt*speed;
    studio?.time(manual);
    if(manual.def.loop&&manual.t>=manual.playEnd){
      // Quiet company does not accumulate stages. Vary the small gestures.
      const phase=manual.stages[0];
      manual.t-=phase.seconds;phase.v.style=wrap(phase.v.style+1,4);phase.v.leader^=1;
    }
    if(manual.t>=manual.end){
      const finished=manual;
      manual=finished.after||null;state.paused=finished.paused;view.locked=false;
      if(finished.base?.c.act!=='dance')rug?.dance.calendar(plan);
      stories?.returned(finished);studio?.returned(finished);
      updatePlay();updateInvite();save();
    }
  }else{
    const before=state.minute;advanceClock(dt);studio?.auto(before,state.minute);outings?.auto(before,state.minute);
  }
}
function advanceClock(dt){
    const old=state.minute;
    state.minute+=toMinutes(dt*state.speed);
    if(floor(old)!==floor(state.minute)&&plan.some(c=>c.v.ballStage&&old<c.start&&state.minute>=c.start))retargetCalendarBall();
    if(state.minute>=1440){
      state.minute-=1440;state.day++;rebuildDay();
      if(panel==='timeline'||panel==='arrange')drawPanel();
      save();
    }
}
let lastInvite='';
function updateInvite(){
  const el=$('#invite');
  if(!el)return;
  el.hidden=!manual||!!manual?.quilt||!!panel||!!tour?.active||!!stories?.filming||!!roomActions?.mapping;
  if(el.hidden){lastInvite='';return}
  const back=manual.id==='resume'||manual.t>=manual.playEnd;
  const stage=manual.stages.find(c=>manual.t<c.at+c.length);
  const walking=stage&&manual.t<stage.at+stage.enter;
  const remaining=stage?Math.ceil((stage.at+stage.length-manual.t)/state.playSpeed):0;
  const progress=back?(manual.after?'正在回到刚才':'正在回到日常'):state.paused?'活动已暂停':manual.live?toys.label(manual):
    rug?.dance.hint(manual)?rug.dance.hint(manual):
    manual.def.loop?'一直陪着你':walking?'正在过去':(manual.stages.length>1&&stage?stage.title+' · ':'还剩 ')+remaining+' 秒';
  const key=progress+'/'+manual.loops+'/'+manual.id+'/'+!!manual?.live?.after;
  if(key===lastInvite)return;
  lastInvite=key;
  const renew=control('extendEvent'),done=control('endEvent');
  el.querySelector('span').textContent=progress;
  const replay=!!manual.live&&manual.live.kind!=='ball';
  renew.hidden=back||!replay&&(manual.noExtend||manual.def.loop||manual.id==='toy.visit');
  renew.querySelector('span').textContent=replay?'重玩':'再玩一轮';
  renew.title=replay?'重新开始这个玩具':'接着再玩一轮';
  renew.setAttribute('aria-label',renew.title);
  done.hidden=back;
  if(!back)done.setAttribute('aria-label',manual.destination?'回家':manual.live?.after?'回到刚才':'结束陪玩，回日常');
  done.querySelector('span').textContent=manual.destination?'回家':manual?.live?.after?'回到刚才':'回日常';
}
function invitationCommand(id,btn){
  switch(id){
    case 'arrangeTab':
      arrangeTab=btn.dataset.section;uiSession.filter='';drawPanel();
      $('#sheet .invites').scrollTop=0;break;
    case 'chooseMeal':pickedMeal=Number(btn.dataset.index);drawPanel();$('#sheet .invites').scrollTop=0;break;
    case 'startEvent':showPanel('');requestEvent(btn.dataset.id,0,true);break;
    case 'extendEvent':
      if(manual?.live&&manual.live.kind!=='ball')toys.begin(manual.live.kind);
      else extendEvent();
      break;
    case 'endEvent':endEvent();break;
    case 'objects':showPanel('');roomActions.toggle();break;
    case 'placeBall':showPanel('');roomActions.place();break;
    case 'roomObject':roomActions.activate(btn.dataset.id);break;
    case 'fx':
      state.fx=!state.fx;foley.unlock();foley.setLevel();save();drawPanel();
      if(state.fx)foley.play('pickup',null,.75,1,true);break;
    default:return false;
  }
  return true;
}
