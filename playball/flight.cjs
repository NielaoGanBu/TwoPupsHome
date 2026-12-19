'use strict';
// All launches here come from real held/released mouse sequences. Clock
// sampling uses the production small steps, captured at fixed offsets.
require('./rig.cjs')('flight',async({page,report,hp,at,key,click,place,settle,tick,move,lens,grab,cancel,release,read,wait,verify,equal,save,data})=>{
  const atHome=async ()=>{
    await at(603.45,'1',false);await place(1.322,3.508);await key('1');await click('pause');await settle();
  };
  const sequences=report.sequences={};
  const start=async (name,from,to)=>{
    await atHome();await grab();await move(...from);await wait(180);await tick(name==='enter'?.113:.021);
    const pre=await read(name+'-held');
    await move(...to);await release();
    const launch=await read(name+'-free');
    const flight=launch.physics.launch;
    verify(name+'-thrown',flight?.type==='throw'&&flight.v[1]>2.24&&launch.physics.speed>4.63,flight);
    await lens(1.318,.857,name==='enter'?2.46:2.774,.039,.447,5.28);
    const frames=[];
    const times=[.041,.118,.207,.291,.386,.453,.505,.548,.582,.621,.695,.786,.853,.943,1.031,1.141,1.29,1.5,1.78,2.27,2.84,3.32,4.21,6.56,9.118];
    let prev=0;
    const store=name==='enter'?[0,2,4,6,8,9,10,11,12,13,14,15,16,17]:[0,1,2,3,4,5,7,9,11,13,14,15,16];
    for(const [j,t] of times.entries()){
      await tick(t-prev);prev=t;
      const q=await read(name+'-'+String(j).padStart(2,'0'),store.includes(j)?'canvas':false);
      const {visible,attention,walking,dogs}=q.attention;
      frames.push({t,ball:q.ball,speed:q.physics.speed,visible,attention,walking,targets:dogs.map(a=>a.target),
        states:dogs.map(a=>[a.seen,a.calls,a.lost]),trace:q.trace.map(a=>a.reason),bounces:q.physics.bounces,
        spin:q.physics.ballMotion.spin,frame:q.image,contacts:q.physics.contacts});
    }
    sequences[name]={from,to,pre:[pre.attention.visible,pre.attention.walking],launch:flight,frames};
    console.log(name,frames.map(q=>q.t+'='+q.visible+'/'+q.walking).join(' '));
    verify(name+'-valid',frames.every(q=>q.ball.every(Number.isFinite)&&q.ball[1]>.21&&Math.abs(Math.hypot(...q.spin)-1)<1e-6));
    verify(name+'-return',frames.at(-1).walking===0&&frames.at(-1).attention===0,frames.at(-1));
    save();return {pre,launch,frames};
  };
  const a=await start('enter',[1.32,-2.12],[1.32,-.36]);
  const first=a.frames.findIndex(f=>!!f.visible);
  verify('no-early-target',a.pre.attention.visible===0&&first>4&&a.frames.slice(0,first).every(f=>!f.attention&&!f.walking&&
    f.states.every((d,i)=>d[0]===a.pre.attention.dogs[i].seen&&d[1]===a.pre.attention.dogs[i].calls)&&f.targets.every(t=>!t)),first);
  verify('recognized-in-air',first>=0&&a.frames[first].ball[1]>.64&&a.frames[first].bounces===0);
  verify('pursue-after-seeing',a.frames.slice(first+1).some(p=>p.walking===3));
  verify('contact-and-roll',a.frames.some(f=>f.bounces>=1)&&a.frames.some(f=>f.speed>.3&&f.ball[1]<.294));
  const b=await start('exit',[1.29,5.11],[1.29,3.57]);
  const gone=b.frames.findIndex(f=>!f.visible&&f.t>.118);
  const firstBlind=b.frames[gone];
  verify('in-front-then-gone',b.frames[0].visible!==0&&gone!==-1&&firstBlind.ball[1]>.45,gone);
  if(gone>=0){
    const next=b.frames.slice(gone+1).find(f=>f.t>firstBlind.t+.083&&f.t<firstBlind.t+.233);
    verify('kept-last-observation',!!next&&!next.visible&&next.targets.some((q,i)=>q&&equal(q,firstBlind.targets[i]))&&
      Math.hypot(firstBlind.ball[0]-next.ball[0],firstBlind.ball[2]-next.ball[2])>.244,{firstBlind,next});
    verify('out-of-view-expired',b.frames.some(f=>f.t>firstBlind.t+.41&&f.t<firstBlind.t+1.02&&
      !f.visible&&!f.attention&&f.targets.every(t=>!t)));
  }
  // Keep the wrist still. The floor drop is passive until a real forepaw
  // makes contact. Mark actual hit time, surface velocity and outgoing spin.
  await atHome();await grab();await move(1.37,4.72);await wait(229);await tick(.295);await release();
  await lens(1.344,.695,4.133,.02,.287,3.789);
  const soft=await read('soft','canvas');
  verify('soft-no-throw',soft.physics.launch.type==='soft'&&soft.physics.speed===0&&soft.physics.ballMotion.height<.049);
  const touches=[];let prior=soft.physics.contacts;
  for(let i=0;i<40;i++){
    const t=.04*i+.04;await tick(.04);
    const q=await read('paw-'+String(i).padStart(2,'0'),i>=10&&i<=25?'canvas':false);
    const p=q.physics;
    if(p.contacts>prior){touches.push({i,t,contact:p.lastContact});prior=p.contacts}
    if(i===4)verify('gentle-drop-stays',p.settled&&p.speed===0&&p.bounces===0&&p.travel<.001,p);
  }
  report.touches=touches;
  verify('physical-paw',touches.some(({contact:c})=>c.name.startsWith('paw')&&c.active&&c.drive>0&&
    c.distance<=c.radius+.00001&&Math.hypot(...c.measured)>.2),touches);
  await tick(12.6);const end=await read('after-play');
  verify('stopped',end.physics.settled&&end.physics.speed===0&&!end.attention.walking,end.physics);
  await tick(1.386);const rest=await read('no-drift');
  verify('no-rest-tremor',equal(rest.ball,end.ball)&&equal(rest.physics.ballMotion.spin,end.physics.ballMotion.spin));
  // A throw is still grabbable midair. Cancelling restores the exact
  // committed centre, angular state and speed, without applying stale input.
  await atHome();await grab();await move(1.32,-2.12);await wait(174);await move(1.32,-.36);await release();await tick(.236);
  const before=await read('moving');await grab();await move(2.41,4.363);await tick(.91);const held=await read('retaken');
  await cancel();const canceled=await read('cancelled');
  verify('catch-again',held.holding&&held.physics.owner==='held'&&before.physics.speed>3.2&&before.mesh===held.mesh);
  verify('cancel-restores',!canceled.holding&&equal(before.physics.ballMotion,canceled.physics.ballMotion)&&equal(before.ball,canceled.ball));
  await grab();await move(2.97,1.597);await wait(215);await release();await tick(.26);
  const placed=await read('placed');verify('new-drop',!placed.holding&&placed.physics.launch.type==='soft'&&
    Math.hypot(placed.ball[0]-2.97,placed.ball[2]-1.597)<.06,placed.physics);
  // 16x schedule and a late 120 ms display tick. The simulation must
  // still resolve each surface, keeping a valid centre and quaternion.
  await atHome();for(let j=0;j<4;j++)await click('speed');
  await grab();await move(1.31,-2.11);await wait(191);await move(1.31,-.35);await release();
  const fast=await read('fast-start');await tick(.12);const hitch=await read('fast-step');
  const {ballMotion:q}=hitch.physics;
  verify('16x-120ms',Math.abs(hitch.minute-fast.minute-.96)<.00001&&hitch.physics.bounces>0&&
    Math.abs(Math.hypot(...q.spin)-1)<.00001&&hitch.physics.travel>2.1,hitch.physics);
  await tick(.63);const done=await read('fast-return');
  verify('fast-returns',!done.attention.kind&&done.physics.speed===0&&done.job===null,done.physics);
});
