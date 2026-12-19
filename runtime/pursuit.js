// Scheduled and invited passes use ball.js. This module only coordinates
// other hand-held toys and measures a free release. Natural chase lives in
// ball-attention.js so a ball can never preempt the pair at pointer-down.
const playthings={
  ball:{title:'接住花球',hint:'邀请两只一起传球，睡醒再玩',icon:'ball',seconds:14.684},
  foam:{title:'吹一串泡泡',hint:'拖动泡泡圈，看它们跳起来拍',icon:'bubble',seconds:12.8},
  glider:{title:'风里的纸燕',hint:'划一道弧线，松手让纸燕滑翔',icon:'flight',seconds:13.4},
  tug:{title:'拔河绳结',hint:'左右拖动小结，和两只一起拔河',icon:'tug',seconds:12.6}
};
function playableLanding(p){
  return !validBall(p)&&!!groundStage(p,0,true)&&!!groundStage(p);
}
function nearestPlayFloor(p,radius=1.65){
  if(playableLanding(p))return {x:p.x,z:p.z};
  for(let r=.26;r<=radius;r+=.32)for(let k=0;k<14;k++){
    const q=pos(p.x+r*cos(k*TAU/14),p.z+r*sin(k*TAU/14));
    if(playableLanding(q))return q;
  }
}
// Fit the final movement in wall time, down-weighting older samples.
// A flick after a long pause, a late reversal and a stopped wrist should
// have different outgoing velocities, even on a low-rate pointer device.
function throwImpulse(history,now){
  const last=history.at(-1);
  if(!last||now-last.ms>119||history.length<2)return null;
  let x=0,z=0,w=0,dx=0,dz=0,span=0;
  for(let i=history.length-1;i>0;i--){
    const b=history[i],a=history[i-1],age=last.ms-b.ms;
    if(age>=113)break;
    const du=max(1,min(118,b.ms-a.ms)),sx=b.x-a.x,sz=b.z-a.z;
    if(span>13&&sx*dx+sz*dz<-.32*hypot(dx,dz)*hypot(sx,sz))break;
    const weight=exp(-age/49);
    x+=sx*weight;z+=sz*weight;w+=du*weight;
    dx+=sx;dz+=sz;span+=du;
    if(du>99)break;
  }
  const d=hypot(x,z),retained=1-ramp(now-last.ms,21,112);
  const speed=d*1000/max(19,w)*retained;
  if(hypot(dx,dz)<.065||speed<.878||d<.0001)return null;
  const lift=ramp(speed,2.38,11.83),amount=.42+6.72*(1-exp(-.111*speed));
  const vx=x/d*amount,vz=z/d*amount,spin=mix(.79,.182,lift);
  const side=clamp((x*dz-z*dx)/max(.001,hypot(dx,dz)*d),-.7,.7);
  return {x:vx,z:vz,y:4.74*lift,type:lift>.058?'throw':'push',
    omega:[spin*vz/ballRadius,side*7,-spin*vx/ballRadius]};
}
function readyPursuit(source,kind,spot,serial,base=source,paused=false){
  if(kind==='ball')throw Error('Free ball input requires a physical observation');
  const from=poseAnchors(source.pair);
  const leader=+(dist(source.pair[1],spot)<dist(source.pair[0],spot));
  const v={...encounter(from,source.c.index||0,base.day,serial),leader};
  const release=source.c.meal>=0?.72:source.pair.some(p=>p.sleep>.1)?.55:.295;
  const live={kind,phase:'held',goal:spot,clock:0,linger:0,release,
    pair:source.pair,paths:null,routeTime:0,repick:-1,focus:{...spot,y:.69},leader,
    roll:0,segments:0,bounces:0,catches:[],lastCatch:-1,
    lastSafe:spot,seconds:playthings[kind].seconds,velocity:null,heldTime:0,held:true};
  const job={id:'live.'+kind,title:playthings[kind].title,serial,t:0,base,source,paused,from,release,v,live,
    stages:[],loops:1,playEnd:Infinity,end:Infinity,def:{act:'pursue',loop:true},act:'pursue'};
  prepareHandToy(job);
  return job;
}
function aimPursuit(job,point){handTarget(job,point,true)}
function releasePursuit(job,point){handTarget(job,point,false)}
function stepPursuit(job,dt){advanceHandToy(job,dt)}
function samplePursuit(job){
  const {live:h,t,source}=job;
  const time=source.time+t;
  const f=t<job.release?fadePose(job,source,job.from,time,1-smooth(t/job.release),'out'):
    neutralFrame(job,h.pair.map(p=>({...p})),time,h.phase);
  f.day=h.day||job.base.day;f.minute=h.minute??job.base.minute;
  const play=h.phase==='exchange',u=clamp(h.linger/h.seconds);
  if(t>=job.release){
    f.c={...f.c,id:job.id,title:job.title,act:'pursue'};
    f.arrival=play?1:0;f.elapsed=h.linger;f.progress=u;f.u=u;f.round=0;
    f.length=f.duration=h.seconds;f.weight=1;f.active=t;
  }
  return sampleHandToy(job,f);
}
