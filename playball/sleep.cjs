'use strict';
// Covers sofa naps, overnight bed support, explicit invitations, wake-up
// boundaries and a save reopened while the ball is still in the air.
require('./rig.cjs')('sleep',async({page,hp,at,tick,move,grab,press,wait,release,place,lens,key,click,settle,read,verify,
                                   equal,normal,report,save,resume,data})=>{
  const list=report.scenes=[];
  const quiet=(row)=>!row.attention.visible&&!row.attention.walking&&!row.attention.attention&&
    !row.attention.dogs.some(p=>p.target||p.visible||p.returning)&&row.eyes.every(e=>!e.watch);
  const set=async (minute,job)=>{
    await at(minute);
    if(job){
      const ok=await page.evaluate(id=>PupHome.v1.events.start(id),job);
      if(!ok)throw Error('manual start '+job);
      await hp('pose',0,.36);await key('1');await settle();
    }
  };
  const basePose=async(minute,job)=>{
    await set(minute,job);const samples=[];
    for(const sec of [.312,.407,.379,.261,.74]){await tick(sec);samples.push(await read('baseline-'+minute+'-'+(job||'daily')+'-'+samples.length))}
    return samples;
  };
  for(const [tag,minute,id,home,target] of [
    ['nap',828,null,[4.052,4.08],[5.35,3.86]],['night',1355,null,[4.994,-1.395],[5.582,-1.617]],
    ['invited-nap',603.45,'noon.nap',[4.052,4.08],[5.35,3.86]],['invited-bed',603.45,'night.sleep',[4.994,-1.395],[5.582,-1.617]]
  ]){
    // Set the ball at an accessible location before comparing identical ticks.
    await at(603.45,'1',false);await place(1.322,3.508);
    const baseline=await basePose(minute,id);
    // Compare the same invitation serial. Successive requests deliberately
    // alternate which pup leads and which one leans in first.
    if(id){await hp('pose',0,.36);await key('1');await settle(3)}
    else await set(minute,id);
    const start=await read(tag+'-start');
    const times=[];
    const take=async (n,dt,pic=false)=>{await tick(dt);const r=await read(tag+'-'+n,pic);times.push(r);return r};
    await grab();await move(...home);await wait(209);await take('held',.312,true);
    await release();await take('placed',.407);
    await press();await take('tapped',.379);
    await grab();await move(...(target[1]<0?[4.1,-1.32]:home));await wait(176);await move(...target);await release();
    const flight=await take('flight',.261,true);
    await key('b');await click('toys');await click('chooseToy','[data-id=ball]');await settle();
    const end=await take('blocked-invite',.74);
    const api=await page.evaluate(()=>[PupHome.v1.events.start('morning.fetch'),PupHome.v1.events.start('toy.visit')]);
    const check=await read(tag+'-final');
    verify(tag+'-locked',[start,...times,check].every(v=>v.locked&&quiet(v)&&!v.paused&&v.job===id&&v.event===start.event));
    verify(tag+'-real-motion',flight.physics.launch?.type==='throw'&&flight.physics.speed>1.3&&flight.ball[1]>.529&&
      Math.hypot(flight.ball[0]-start.ball[0],flight.ball[2]-start.ball[2])>1.15,flight.physics.launch);
    verify(tag+'-no-invitations',equal(api,[false,false])&&end.attention.dogs.every((q,i)=>q.calls===start.attention.dogs[i].calls));
    verify(tag+'-same-pose',times.every((r,i)=>normal(r,baseline[i],0)&&normal(r,baseline[i],1)));
    verify(tag+'-same-quilt',times.every((r,i)=>equal(r.quilt,baseline[i].quilt)));
    verify(tag+'-breathing',!equal(start.eyes[0].head,end.eyes[0].head));
    verify(tag+'-clock',id?end.taskTime>start.taskTime+2&&start.minute===end.minute:end.minute>start.minute+1);
    if(tag==='night'||tag==='invited-bed')verify(tag+'-drape',end.quilt.visible&&end.quilt.vertices>4000&&end.quilt.checksum!==start.quilt.checksum,end.quilt);
    await key('2');await settle(4);await read(tag+'-portrait','canvas');
    list.push({tag,minute,job:id,stage:start.event,from:start.minute,to:end.minute,before:start.taskTime,after:end.taskTime,
      unchanged:times.map((r,i)=>[normal(r,baseline[i],0),normal(r,baseline[i],1),equal(r.quilt,baseline[i].quilt)]),
      ballHeight:flight.ball[1],speed:flight.physics.speed,api});
    console.log(tag,JSON.stringify(list.at(-1)));save();
  }
  for(const [tag,m]of [['nap',853.902],['night',404.934]]){
    await at(m,'1',false);await place(1.322,3.508);await key('1');await click('pause');await settle();
    await grab();await move(1.11,4.051);await tick(.089);
    const start=await read(tag+'-before-wake');
    await tick(2.881);const waking=await read(tag+'-waking',true);
    await move(tag==='nap'?5.914:5.585,tag==='nap'?3.932:-1.617);await tick(.313);
    const held=await read(tag+'-old-gesture');
    await release();await tick(1.13);const wake=await read(tag+'-awake');
    verify(tag+'-held-across-wake',start.locked&&waking.action==='wake'&&held.holding&&
      held.attention.protectedGrab&&[waking,held,wake].every(quiet)&&!wake.attention.kind);
    verify(tag+'-no-wake-queue',wake.attention.dogs.every((q,i)=>q.seen===start.attention.dogs[i].seen));
  }
  await at(828,'1',false);await place(1.322,3.508);await key('1');await click('pause');await settle();
  await place(1.45,4.567);await tick(.39);const placed=await read('map-drop');
  verify('asleep-map-drop',placed.locked&&quiet(placed)&&!placed.job&&Math.abs(placed.ball[2]-4.567)<.047);
  await key('1');await settle();await grab();await move(1.32,-2.12);await wait(189);await move(1.32,-.36);await release();await tick(.204);
  await click('pause');await settle();const old=await read('saved',true);
  const snapshot=await page.evaluate(()=>JSON.parse(localStorage.getItem('two-pups.home.v3')));
  report.savedFields=Object.keys(snapshot.ballMotion);
  await page.reload();await resume();const restored=await read('reloaded',true);
  verify('restored-height-spin-motion',old.physics.speed>1&&Math.abs(old.physics.speed-restored.physics.speed)<1e-8&&
    equal(old.physics.ballMotion,restored.physics.ballMotion)&&equal(old.physics.ball,restored.physics.ball));
  verify('restored-no-memory',restored.paused&&restored.locked&&quiet(restored)&&!restored.attention.kind&&
    !('attention' in snapshot)&&!('target' in snapshot.ballMotion));
  await click('pause');await tick(1.672);const next=await read('reload-motion');
  verify('reopened-running',!next.paused&&quiet(next)&&next.minute>old.minute+.79&&
    Math.hypot(next.ball[0]-old.ball[0],next.ball[2]-old.ball[2])>1);
  await at(603.45,'1',false);await place(1.322,3.508);
  await key('b');await settle();const invited=await read('awake-request');
  verify('explicit-after-wake',invited.job==='morning.fetch'&&!invited.paused);
  await hp('pose',0,.129);await settle(3);const pass=await read('awake-transfer',true);
  verify('actual-pass',pass.physics.owner==='exchange'&&pass.ball[1]>.46,pass.physics);
  await grab();await move(-.89,1.251);await wait(205);await tick(.28);await release();await tick(.065);
  const stolen=await read('explicit-takeover');
  verify('takeover',stolen.physics.owner==='floor'&&stolen.mesh===pass.mesh&&Math.abs(stolen.ball[0]+.89)<.063,stolen.ball);
  await key('b');await tick(.39);await hp('pose',0,.16);await settle();const other=await read('invite-again');
  verify('invite-again',other.physics.owner==='exchange'&&other.job==='morning.fetch',other.physics);
},{reload:true});
