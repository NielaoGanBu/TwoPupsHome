// A slot has a stable ID. Its hour is only used by the calendar. Invitations
// reuse the same descriptions and actions with their own travel and play times.
const mealNames=['早餐','午餐','晚餐'],menuKeys=['breakfast','lunch','dinner'];
const mealPhases=[
  [0,'cook','prep',name=>'一起做'+name,17],
  [15,'serve','table',()=> '开饭啦，端上桌',5.6],
  [25,'bow','seat',()=> '坐好，等你一起',6.4],
  [31,'eat','seat',name=>'慢慢吃'+name,21],
  [49,'share','seat',()=> '好吃的，分你一口',8.2],
  [56,'drink','seat',()=> '碰杯，喝口水',8.6],
  [64,'clear','table',()=> '叠好盘子',5.1],
  [72,'clean','dishes',()=> '一个洗，一个擦',13.6]
];
const playTimes={
  sleep:90,wake:18,brush:21,tidy:25,book:38,stretch:22,fetch:42,chase:28,hug:25,
  wash:16,nap:72,dance:36,paws:24,groom:28,plants:26,atlas:41,concert:38,flower:19,
  lean:45,shower:22,shake:16,yawn:18,idle:110,sniff:7.6,bread:27,juice:26
};
// A fresh physical phrase is chosen each time through a long activity. A
// step, a blink and a catch are timed in seconds, independent of the clock.
const phrases={fetch:10.5,dance:9,chase:7,hug:8.3,paws:7.9,groom:9.9,stretch:7.3,shake:5.2,
  yawn:8.4,brush:9.9,book:12.2,atlas:13.4,wake:8.9,tidy:11.3,wash:8.25,shower:9.4,
  concert:12.7,idle:11.5,lean:16,plants:13,bread:13.5,juice:13};
const quietActs=new Set(['idle','nap','sleep']);
function mealSteps(index,start=0){
  return mealPhases.map(([delta,act,place,label,seconds])=>({
    id:menuKeys[index]+'.'+act,title:label(mealNames[index]),act,place,meal:index,start:start+delta,seconds
  }));
}
function dailyList(day){
  const list=[];
  const add=(start,id,title,act,place)=>list.push({start,id,title,act,place,meal:-1,seconds:playTimes[act]});
  const meal=(start,n)=>list.push(...mealSteps(n,start));
  add(0,'night.dream','听着呼吸声入睡','sleep','pillow');
  add(405,'morning.wake','早安，伸个懒腰','wake','edge');
  add(416,'morning.brush','洗脸，刷刷牙','brush','bath');
  meal(435,0);
  add(517,'morning.window','看看窗外的天气','idle','sun');
  add(548,'morning.tidy','扫扫地，叠叠毛巾','tidy','chores');
  add(562,'morning.book','窝在沙发里读书','book','couch');
  add(578,'morning.stretch','跟我一起伸懒腰','stretch','dance');
  add(590,'morning.free','自由时间，等你来玩','idle','idle');
  add(631,'morning.fetch','把小球传给你','fetch','ball');
  add(649,'morning.chase','追上我啦','chase','run');
  add(662,'morning.hug','靠近一点点','hug','close');
  add(673,'noon.wash','吃饭前洗爪爪','wash','drain');
  meal(685,1);
  add(767,'noon.free','晒一会儿太阳','idle','rest');
  add(803,'noon.nap','肩靠肩打个盹','nap','couch');
  add(854,'noon.wake','再眯一小会儿','wake','couch');
  add(870,'afternoon.'+(day%2?'dance':'paws'),day%2?'地毯上的双人舞':'你拍一下，我拍一下',
    day%2?'dance':'paws',day%2?'dance':'hello');
  add(886,'afternoon.free','各自趴一会儿','idle','couch');
  add(907,'afternoon.groom','晒太阳，梳梳毛','groom','rest');
  add(921,'afternoon.juice','分一杯鲜橙汁','juice','breakfastBar');
  add(933,'afternoon.plants','小白浇花，金毛放唱片','plants','garden');
  add(948,'afternoon.atlas','窗边翻旅行相册','atlas','nook');
  const favorite=afternoon(day);
  add(971,'favorite.'+favorite[1],...favorite);
  add(985,'afternoon.bread','第一片面包给你','bread','pastries');
  add(997,'afternoon.sun','坐在门口等风来','idle','foyer');
  add(1009,'afternoon.hug','今天也要贴贴','hug','close');
  add(1020,'evening.wash','洗干净再做饭','wash','drain');
  meal(1035,2);
  add(1117,'evening.free','饭后在窗边歇歇','idle','nook');
  add(1153,'evening.dance','踩着拍子摇尾巴','dance','dance');
  add(1173,'evening.concert','小金毛弹琴，小白打拍子','concert','rest');
  add(1191,'evening.paws','默契击爪','paws','hello');
  add(1200,'evening.quiet','坐下来听你说','idle','rest');
  add(1209,'evening.flower','把小雏菊送给你','flower','surprise');
  add(1226,'evening.lean',scopeTitle(1226,day),'lean','observatory');
  add(1246,'night.rinseJin','洗去一天的泡泡','shower','rinse');
  add(1256,'night.swap','擦擦耳朵，换你啦','shake','swap');
  add(1263,'night.rinseBai','轮到小白冲澡啦','shower','rinseBai');
  add(1274,'night.shake','吹干毛，抖一抖','shake','dance');
  add(1282,'night.free','再陪你一会儿','idle','close');
  add(1290,'night.brush','晚安前刷刷牙','brush','bath');
  add(1310,'night.yawn','爬上床，说晚安','yawn','edge');
  add(1325,'night.sleep','盖好被子，一起睡','sleep','pillow');
  return list;
}
function eventLibrary(day){
  const catalog=new Map();
  const add=c=>catalog.set(c.id,c);
  for(const n of [1,2])for(const c of dailyList(n))add(c);
  const variants=[
    ['chase','run','午后追逐赛'],['fetch','ball','再玩一次传球'],['book','couch','雨天一起读绘本'],
    ['groom','rest','给你顺顺毛'],['stretch','dance','晒太阳，伸伸腰'],['dance','dance','听见唱片机了吗'],
    ['paws','hello','把快乐传给你'],['hug','close','再抱一会儿']
  ];
  for(const [act,place,title] of variants)add({id:'favorite.'+act,title,act,place,meal:-1,seconds:playTimes[act]});
  for(const c of dailyList(day))add(c);
  for(const [i,key] of menuKeys.entries()){
    const sequence=mealSteps(i);
    add({id:'meal.'+key,title:'一起吃'+mealNames[i],sequence,seconds:sequence.reduce((s,c)=>s+c.seconds,0)});
  }
  add({id:'toy.visit',title:'小球在哪儿呀',act:'sniff',place:'ball',meal:-1,seconds:playTimes.sniff});
  add({id:'quiet.stay',title:'自在相处',act:'idle',place:'here',meal:-1,seconds:playTimes.idle,loop:true});
  return catalog;
}
function hereOrRug(pair){
  if(pair.every(p=>p.on==='floor'&&isWalkable(p))&&dist(...pair)<3.8)return poseAnchors(pair);
  return stations.idle;
}
function planCue(def,from,day,index,serial=0,flexible=false,playSpot=ballHome){
  const c={...def,index};
  c.v=encounter(from,index,day,serial);
  if(c.act==='fetch'||c.act==='sniff'){
    const area=reachableBallStage(playSpot,c.v.leader,c.act==='sniff');
    c.spots=area.spots;c.v.ballStage=area;c.v.leader=area.owner;
  }else if(def.marks)c.spots=def.marks;
  else if(def.place==='here')c.spots=hereOrRug(from);
  else if(flexible&&['dance','hug'].includes(c.act))c.spots=stageFor({pair:from},c.act,c.v);
  else c.spots=stations[def.place];
  c.paths=routePair(from,c.spots);
  if(def.wait>0){
    for(const route of c.paths)route.delay+=def.wait;
    c.paths.duration+=def.wait;
  }
  c.enter=c.paths.duration;
  return c;
}
function buildDay(day){
  const list=dailyList(day),cues=[];
  for(let j=0;j<list.length;j++){
    const def=list[j],prev=list[(j+list.length-1)%list.length];
    const from=cues.at(-1)?.spots||stations[prev.place];
    const c=planCue(def,from,day,j);
    c.prev=prev.act;c.end=list[j+1]?.start??1440;
    c.length=toSeconds(c.end-c.start);
    // Keep adequate contact time even on the longest path from the annex.
    c.enter=min(c.paths.duration,c.length*.64);
    cues.push(c);
  }
  return cues;
}
function phraseAt(c,elapsed,length){
  const period=phrases[c.act];
  const count=period?max(1,Math.round(length/period)):1;
  const duration=length/count;
  const round=min(count-1,floor(elapsed/duration)),active=clamp(elapsed-duration*round,0,duration);
  const u=active/duration;
  const v=round?{...c.v,style:wrap(c.v.style+round,4),leader:c.v.ballStage?c.v.leader:c.v.leader^(round&1),
    side:c.v.side*(round%2?-1:1),accent:wrap(c.v.accent+.381966*round,1)}:c.v;
  const lesson=c.rehearsal?.[round];
  return {round,rounds:count,duration,active,u,v:lesson?{...v,...lesson}:v,progress:elapsed/length,elapsed,length};
}
function perform(c,t,day,minute,time,aim=0){
  const arrival=c.enter>0?clamp(t/c.enter):1;
  const length=c.length-c.enter,elapsed=clamp(t-c.enter,0,length);
  const pair=walkTogether(c.paths,c.paths.duration*arrival);
  const phase=phraseAt(c,elapsed,length);
  const {v,u,duration,active}=phase;
  const ball=playMotion(c.act,pair,u,duration,v,aim,phase.progress,length);
  // Props stay in the paws between repeated phrases. A single rise and
  // release avoids making the book, guitar or care tools pop out each round.
  const weight=bell(elapsed,0,min(.52,length*.2),length-min(.52,length*.18),length);
  // Role changes happen on a neutral beat. Props have their own lifetime;
  // the hands remain in contact between pages, during carry and on stage.
  const leadIn=min(.327,duration*.122),rest=min(.402,duration*.125);
  const phraseWeight=phase.rounds>1?bell(active,0,leadIn,duration-rest,duration):1;
  const frame={c,...phase,t,arrival,pair,ball,day,minute,weight,time,phraseWeight,manual:false};
  if(c.act==='lean')scopeSession(frame);
  if(c.pose)c.pose(frame);
  return frame;
}
function sampleCue(c,minute,day){
  const t=clamp(toSeconds(minute-c.start),0,c.length);
  return perform(c,t,day,minute,(day-1)*DAY_SECONDS+toSeconds(minute));
}
function sampleDay(cues,minute,day){
  let i=cues.length-1;
  while(i>0&&cues[i].start>minute)i--;
  return sampleCue(cues[i],minute,day);
}
function poseAnchors(pair){
  return pair.map(p=>p.mount?{...p.mount.spot,partial:p.mount.partial}:pos(p.x,p.z,p.r,p.on));
}
const quickEvents={fetch:'morning.fetch',dance:'evening.dance',hug:'morning.hug',sniff:'toy.visit'};
function eventSteps(def){
  if(def.sequence)return def.sequence;
  // If a single carrying stage is invited, give it a physical source.
  if(def.act==='serve')return [{...mealSteps(def.meal)[0],seconds:6.6,assist:true},def];
  if(def.act==='clean')return [{...mealSteps(def.meal)[6],seconds:4.2,assist:true},def];
  return [def];
}
function makeJob(source,def,aim,serial,base=source,paused=false){
  const job={source,base,def,act:def.act||'meal',id:def.id,title:def.title,aim,serial,paused,
    t:0,stages:[],release:source.c.meal>=0?.82:source.c.act==='fetch'?.74:source.pair.some(p=>p.move>.02)?.21:.419,
    finalBlend:base.c.meal>=0||base.c.act==='fetch'?.79:.428,loops:0};
  job.from=poseAnchors(source.pair);
  job.playEnd=job.release;
  if(!def.abort)appendRound(job);
  else planReturn(job);
  return job;
}
function appendRound(job){
  const {base,def,serial}=job;
  let from=job.stages.at(-1)?.spots||job.from;
  const n=job.loops++;
  for(const part of eventSteps(def)){
    const idx=base.c.index??0;
    const goal=(part.act==='fetch'||part.act==='sniff')&&typeof redBall!=='undefined'?redBall?.forecast():undefined;
    const c=planCue(part,from,base.day,idx,serial+n*3+job.stages.length,true,goal);
    c.prev=job.stages.at(-1)?.act;
    c.at=job.playEnd;c.length=c.enter+part.seconds;
    job.stages.push(c);
    job.playEnd+=c.length;from=c.spots;
    if(job.stages.length===1){
      job.start={duration:c.at+c.enter};job.target=c.spots;job.duration=part.seconds;job.v=c.v;
    }
  }
  planReturn(job);
}
function planReturn(job){
  job.back=routePair(job.stages.at(-1)?.spots||job.from,poseAnchors(job.base.pair));
  job.end=job.playEnd+job.back.duration+job.finalBlend;
}
function activity(base,act,aim=0,serial=0){
  return makeJob(base,eventLibrary(base.day).get(quickEvents[act]||act),aim,serial);
}
function neutralFrame(job,pair,time,phase){
  const {base,t}=job;
  const v=job.v||base.v;
  const ball=playMotion('walk',pair,0,1,v);
  return {c:{id:job.id,title:job.title,act:'walk',meal:-1,index:base.c.index},manual:true,
    pair,t,time,v,ball,weight:0,arrival:0,active:0,elapsed:0,progress:0,length:1,duration:1,u:0,
    day:base.day,minute:base.minute,phase};
}
function fadePose(job,frame,anchors,time,amount,phase){
  // Blend the exact lifted platform, climb, seat, gait or animated contact back
  // into the same root pose. No actor is sent through an obstacle to reset it.
  const pair=frame.pair.map((p,i)=>{
    const out={...p,...between(atRest(anchors[i]),p,amount)};
    for(const key of ['hit','scoop','platform','invite','anticipate','brake','veer','lookAhead','waitLook','ready','anticipation'])if(p[key])out[key]=p[key]*amount;
    out.steps=p.steps;
    if(out.mime)out.mime={...out.mime,opacity:(out.mime.opacity??1)*amount};
    if(out.observe){
      out.observe={...out.observe};
      for(const key of ['approach','eye','adjust','point','reply'])out.observe[key]*=amount;
    }
    if(out.contest)out.contest={...out.contest,pull:out.contest.pull*amount,brace:out.contest.brace*amount};
    if(out.watch){
      out.watch={...out.watch};
      for(const k of ['seek','cue','reach','lean','grip','high','push','brace','squat','wait','ready','purse'])
        if(out.watch[k]!=null)out.watch[k]*=amount;
    }
    if(out.dance)out.dance={...out.dance,hold:out.dance.hold*amount,open:out.dance.open*amount,solo:out.dance.solo*amount};
    return out;
  });
  const ball=groundBall();
  if(!frame.ignoreBall){
    for(const key of ['x','z','y','roll'])ball[key]=mix(ball[key],frame.ball[key],amount);
    ball.y+=sin(amount*PI)*.092;
  }
  const resume=phase==='restore';
  const clock=resume?frame.time+job.t-job.end:time;
  return {...frame,pair,time:clock,restoreClock:resume?time:undefined,resumeAmount:amount,
    scope:frame.scope?{...frame.scope,fade:(frame.scope.fade??1)*amount}:undefined,
    sourceArrival:frame.sourceArrival??frame.arrival,ball,manual:true,weight:frame.weight*amount,
    fade:(frame.fade??1)*amount,phase,arrival:0};
}
function sampleExtra(job){
  if(job.live)return samplePursuit(job);
  const {base,source,t}=job;
  const time=source.time+t;
  if(t<job.release)return fadePose(job,source,job.from,time,1-smooth(t/job.release),'out');
  if(t>=job.end)return base;
  if(t>=job.end-job.finalBlend)return fadePose(job,base,poseAnchors(base.pair),time,
    ramp(t,job.end-job.finalBlend,job.end),'restore');
  if(t>=job.playEnd)return neutralFrame(job,walkTogether(job.back,t-job.playEnd),time,'return');
  const c=job.stages.find(s=>t<s.at+s.length)||job.stages.at(-1);
  const f=perform(c,t-c.at,base.day,base.minute,time,job.aim);
  f.manual=true;f.phase=f.arrival===1?'play':'travel';
  if(c.meal>=0&&c===job.stages.at(-1)&&c.act!=='clean'){
    // A stand-alone course leaves no dishes attached to a returning dog.
    f.fade=1-ramp(t,c.at+c.length-.571,c.at+c.length);
  }
  if(f.arrival<1&&c.meal>=0&&!c.prev&&c.act!=='serve'&&c.act!=='clean'){
    // Only a tray that has actually been picked up travels with the dogs.
    f.mealSet=ramp(f.arrival,.65,1);
  }
  return f;
}
function cancelJob(source,job){
  const stop={id:'resume',title:'回到刚才',act:'walk',meal:-1,abort:true};
  return makeJob(source,stop,0,job.serial,job.base,job.paused);
}
