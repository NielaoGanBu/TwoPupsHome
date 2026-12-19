'use strict';
require('./rig.cjs')('vision',async({page,report,hp,at,key,tick,move,lens,grab,cancel,read,wait,verify,normal,equal,mount,settle,save})=>{
  const shots=[[603.45,'behind',1.31,1.23,0],[603.45,'white',3.47,3.51,1],
    [603.45,'gold',-1.58,3.42,2],[603.45,'front',1.31,4.83,3],
    [603.45,'wall',-3.75,5.28,0],[610.413,'basket',3.25,7.25,0],
    [568,'book',1.75,5.25,2],[704.227,'tray',-3.75,-1.25,1]];
  const cases=report.subjects={};
  const snapshot=async (tag,pic)=>{
    const a=[];
    for(const [j,t] of [.18,.35,.41].entries()){
      await tick(t);
      a.push(await read(tag+'-'+j,pic&&(j===2||j===0)?'canvas':false));
    }
    return a;
  };
  for(const [minute,tag,x,z,mask] of shots){
    await at(minute);const base=await snapshot(tag+'-control',false);
    await at(minute);
    if(['behind','white','gold','front'].includes(tag)){
      await lens(tag==='gold'?.18:1.59,.647,tag==='behind'?2.16:3.477,
        tag==='white'?-.11:.096,.635,4.81);
    }
    const start=await read(tag+'-start');
    await grab();await move(x,z);
    const test=await snapshot(tag,true),final=test[2];
    const diff=[0,1].map(i=>Math.max(...test.map((q,k)=>Math.hypot(q.pos[i].x-base[k].pos[i].x,q.pos[i].z-base[k].pos[i].z))));
    const got=test.map(q=>q.attention.visible),same=[0,1].map(i=>test.every((o,k)=>normal(o,base[k],i)));
    const result=cases[tag]={mask,got,same,maxPositionDelta:diff,at:[x,z],stage:final.event,
      signals:final.attention.dogs.map((q,i)=>q.calls-start.attention.dogs[i].calls),
      paths:final.attention.dogs.map((q,i)=>q.routes-start.attention.dogs[i].routes),
      reasons:final.trace.map(q=>q.reason),occluders:final.trace.map(q=>q.blocked)};
    console.log(tag,JSON.stringify(result));
    verify(tag+'-gesture',test.every(a=>a.holding&&!a.paused&&a.job===null&&a.event===base[0].event)&&final.minute>minute+.45);
    verify(tag+'-seen',got.every(m=>(m&~mask)===0)&&got.some(m=>m===mask),result);
    for(const i of [0,1]){
      if(mask&(1<<i)){
        verify(tag+'-respond-'+i,result.signals[i]===1&&test.some(o=>o.eyes[i].watch?.seek>.75));
        if(tag!=='book'&&tag!=='tray')verify(tag+'-runs-'+i,diff[i]>.19&&result.paths[i]>0,diff[i]);
      }else verify(tag+'-unchanged-'+i,same[i]&&result.signals[i]===0&&!result.paths[i]&&
        test.every(o=>!o.eyes[i].watch&&!o.attention.dogs[i].target),result);
    }
    if(tag==='tray')verify('plate-kept',test.every((q,i)=>equal(q.meal[1],base[i].meal[1])&&q.placed.every(v=>!v.visible)));
    if(tag==='wall')verify('physical-partition',test[0].trace.some(q=>q.blocked.includes('Cut_ArtPartition')));
    if(tag==='basket')verify('physical-basket',test[0].trace.some(q=>q.blocked.includes('Cut_Basket')));
    if(tag==='white'){
      await move(1.52,5.06);await tick(.32);const later=await read('gold-joins','canvas');
      verify('independent-join',!!(later.attention.visible&2)&&later.attention.dogs[1].seen>final.attention.dogs[1].seen,later.trace);
    }
    await cancel();save();
  }
  await at(603.45);
  const origin=await hp('ballSight'),probes=report.edges=[];
  for(const i of [0,1]){
    const pup=origin[i];
    for(const [test,yaw,pitch,dist,expected] of [['inner',61.82,0,1,true],['outer',62.18,0,1,false],
      ['upper-in',0,43.82,.72,true],['upper-out',0,44.18,.72,false],['lower-in',0,-63.82,.65,true],
      ['lower-out',0,-64.18,.65,false],['far',0,0,7.64,false],['rear',180,0,1.8,false]]){
      const y=yaw*Math.PI/180,p=pitch*Math.PI/180;
      const xyz=pup.origin.map((v,k)=>v+dist*(Math.cos(p)*(Math.cos(y)*pup.forward[k]+Math.sin(y)*pup.axisX[k])+Math.sin(p)*pup.axisY[k]));
      const frame=(await hp('ballSight',...xyz))[i];
      probes.push({i,test,yaw,pitch,dist,expected,xyz,frame});verify(test+'-'+i,frame.seen===expected,frame.reason);
    }
  }
  // Same clock, same ball and head transform. Rotate the player's lens far
  // enough to make the cutaway switch sides. FOV and ray result must match.
  const viewTests=report.orbit=[];
  for(const angle of [-2.81,-1.77,.34,1.78,2.89]){
    await lens(.2,.94,3.44,angle,.538,6.131);
    const record=await read('orbit-'+viewTests.length,viewTests.length%2===0?'canvas':false);
    const list=await page.evaluate(()=>[[3.47,.53,3.51],[1.4,.261,4.57],[-3.75,.71,5.28],[1.3,.43,1.22]]
      .map(p=>houseProof.ballSight(...p)));
    viewTests.push({angle,orientation:record.orientation,tests:list});
  }
  verify('rotate-camera-only',viewTests.every(v=>equal(v.tests,viewTests[0].tests))&&
    viewTests.slice(1).every(v=>!equal(v.orientation,viewTests[0].orientation)));
  report.rooms=await mount();await at(999.2);await grab();await move(-12.8,2.74);
  await tick(.18);const shut=await read('closed','canvas');
  verify('shut-door',!shut.attention.visible&&shut.trace.every(o=>o.blocked.includes('Door_Entry'))&&shut.physics.ballMotion.leaf===0,shut.trace);
  await tick(.76);await hp('toggleDoor','Door_Entry');await tick(.173);const crack=await read('opening','canvas');
  await tick(.527);const open=await read('open','canvas');
  verify('open-door',open.physics.ballMotion.leaf>.99&&open.attention.visible!==0&&open.trace.some(p=>p.seen),open.trace);
  verify('door-moves',crack.physics.ballMotion.leaf>0&&crack.physics.ballMotion.leaf<1);
  await hp('toggleDoor','Door_Entry');await tick(.5);const closing=await read('closing','canvas');
  await tick(.63);const end=await read('closed-again','canvas');
  verify('close-again',!end.attention.visible&&end.physics.ballMotion.leaf<.04&&!end.attention.attention,end.attention);
  await cancel();
  await at(603.45);await grab();await move(1.34,4.82);await tick(.322);
  const seen=await read('seen','canvas');await move(1.33,1.23);await tick(.102);
  const lose=await read('lost','canvas');
  verify('last-seen',!!seen.attention.visible&&!lose.attention.visible&&lose.attention.dogs.every((q,i)=>
    !q.target||equal(q.target,seen.attention.dogs[i].target)),lose.attention);
  await move(1.23,1.13);await tick(.121);const out=await read('more-hidden');
  verify('no-follow-behind',out.attention.dogs.every((q,i)=>!q.target||equal(q.target,lose.attention.dogs[i].target)));
  await tick(.28);const expired=await read('expired','canvas');
  verify('memory-expires',expired.attention.dogs.every(q=>!q.target&&!q.visible),expired.attention);
  await cancel();await tick(2.1);const back=await read('returned');
  verify('home-again',!back.attention.walking&&!back.attention.kind&&!back.job&&back.event==='morning.free');
});
