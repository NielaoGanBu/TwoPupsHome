'use strict';
// Start from isolated, schema-5 saves only. Geometry, floor heights, door
// matrices, neighbours and all post-load motion come from the shipped game.
require('./rig.cjs')('room',async({page,hp,at,tick,key,click,settle,move,grab,release,place,lens,read,verify,
                                   report,equal,mount,save,resume,data,wait})=>{
  report.rooms=await mount();
  await page.addInitScript(()=>{
    const val=sessionStorage.getItem('next-sphere');
    if(val){sessionStorage.removeItem('next-sphere');localStorage.setItem('two-pups.home.v3',val)}
  });
  const launch=async(x,z,vx,vz,open=false,minute=603.45,extra={})=>{
    await page.evaluate(args=>{
      const d=JSON.parse(localStorage.getItem('two-pups.home.v3'));
      sessionStorage.setItem('next-sphere',JSON.stringify({...d,...args}));
    },{schema:5,day:1,minute,entryOpen:open,speed:1,fx:false,hintRead:true,ball:{x,z},paused:true,
      ballMotion:{vx,vz,vy:0,height:0,spin:[0,0,0,1],leaf:+open,...extra}});
    await page.reload();await resume();await click('pause');await settle();
  };
  await launch(-8.442,2.764,-5.37,0);await tick(.507);
  const closed=await read('closed');verify('actual-closed',closed.physics.ballMotion.vx>0&&closed.ball[0]>-9.8&&closed.physics.ballMotion.leaf===0,closed.physics);
  await launch(-8.442,2.764,-5.37,0,true);await tick(.315);
  await lens(-10.24,1.18,2.78,1.11,.914,5.08);
  const sill=await read('sill','canvas');verify('actual-open',sill.ball[0]<-9.78&&sill.physics.ballMotion.vx<0,sill.ball);
  await click('pause');await settle();const stop=await read('paused');await tick(.48);
  const noMove=await read('paused-again');
  verify('pause-keeps-spin',equal(stop.physics.ballMotion,noMove.physics.ballMotion)&&equal(stop.ball,noMove.ball));
  await page.reload();await resume();const reload=await read('reload-sill');
  verify('sill-saved',reload.paused&&equal(reload.physics.ballMotion,stop.physics.ballMotion)&&equal(reload.ball,stop.ball),reload.physics.ballMotion);
  await click('pause');await tick(3.12);await lens(-12.81,.837,2.765,.576,.783,5.16);
  const lawn=await read('lawn','canvas');
  verify('lawn-rest',lawn.ball[0]<-11.63&&lawn.physics.settled&&lawn.physics.finish==='grass',lawn.physics);
  const refused=await page.evaluate(()=>{try{PupHome.v1.world.remove('door');return ''}catch(e){return e.message}});
  verify('cannot-remove-under-ball',!!refused,refused);
  await launch(-12.175,2.756,6.12,0,true);await tick(.859);const through=await read('inward');
  verify('return-in',through.ball[0]>-9.77,through.ball);
  await hp('toggleDoor','Door_Entry');await tick(.691);const inside=await read('shut');
  verify('closes-in-clear',inside.physics.ballMotion.leaf===0);
  await launch(-10.126,2.764,0,0,true);
  await hp('toggleDoor','Door_Entry');await tick(.739);await lens(-10.24,1.18,2.78,1.11,.914,5.08);
  const guarded=await read('blocked-leaf','canvas');await click('pause');await settle(3);
  await page.reload();await resume();const again=await read('reload-blocked');
  verify('leaf-reopen',guarded.physics.ballMotion.leaf>0&&guarded.physics.ballMotion.leaf<1&&
    guarded.physics.ballMotion.leaf===again.physics.ballMotion.leaf&&guarded.ball[0]===again.ball[0],guarded.physics);
  await launch(6.171,8.611,0,5.71);await tick(.662);await lens(6.171,.76,11.476,.227,.996,5.41);
  const arcade=await read('arcade','canvas');await tick(.636);const rebound=await read('arcade-table');
  verify('arcade-and-table',arcade.ball[2]>10.6&&rebound.ball[2]>10.6&&rebound.physics.ballMotion.vz<0,rebound.ball);
  await launch(7.33,8.883,5.31,.051);await tick(.443);
  const stairs=await read('stairs');verify('stair-barrier',stairs.physics.ballMotion.vx<0&&stairs.ball[0]<8.474,stairs.physics);
  await launch(3.35,2.493,6,.1,false,603.45,{vy:4.22,height:.499});
  await tick(.319);await lens(5.48,.858,2.46,.135,.406,4.883);const high=await read('sofa-over','canvas');
  verify('sofa-airborne',high.ball[0]>4.5&&high.ball[1]>.98,high.ball);
  await tick(3.47);await click('pause');await settle();const top=await read('sofa-top','canvas');
  await page.reload();await resume();const restored=await read('sofa-reopen');
  verify('sofa-support',top.physics.settled&&top.ball[1]>.7&&top.physics.finish==='cloth',top.physics);
  verify('sofa-restored',Math.hypot(...top.ball.map((n,i)=>n-restored.ball[i]))<.0001,restored.ball);
  await at(603.45,'1',false);await place(1.322,3.508);
  const rooms=await page.evaluate(()=>{
    const w=PupHome.v1.world;
    for(const s of ['arcade','door','loft'])w.remove(s);
    const off=w.inspect();
    for(const [s,id]of [['door','glaze.lawn'],['arcade','moon.arcade'],['loft','moon.loft']])w.place(s,id);
    return {removed:off.rooms.length,active:w.inspect().rooms.length,upper:w.inspect().levels.length};
  });
  report.reinstalled=rooms;verify('rebuild',rooms.removed===1&&rooms.active===3&&rooms.upper===1,rooms);
  await at(999.2);await grab();await move(-12.8,2.74);await tick(.172);const leaf=await read('reinstalled');
  verify('rebuild-sight',leaf.trace.some(p=>p.blocked.includes('Door_Entry'))&&!leaf.attention.visible);
  await key('Escape');await page.mouse.up();await settle();
  // Playable release and an ordinary scheduled pickup remain distinct.
  await at(635.71,'2');await tick(1);const schedule=await read('calendar',true);
  verify('daily-pass',schedule.job===null&&schedule.event==='morning.fetch'&&schedule.physics.owner==='exchange',schedule.physics);
  await at(603.45,'2');await key('b');await tick(.624);await hp('pose',0,.107);await settle();
  const caught=await read('caught','canvas');
  await key('Escape');await tick(.019);const freed=await read('freed');
  verify('interruption',caught.physics.owner==='exchange'&&freed.physics.owner==='floor'&&caught.mesh===freed.mesh&&
      Math.hypot(...freed.ball.map((v,i)=>v-caught.ball[i]))<.329);
  await at(603.45,'1',false);await place(1.322,3.508);await key('1');await settle();
  await grab();await move(2.67,4.43);await release();await click('pause');await tick(.7);
  const paused=await read('paused-placement');
  verify('manual-pause-no-delayed-response',paused.physics.speed===0&&!paused.attention.kind&&paused.job===null&&!paused.attention.walking);
},{reload:true});
