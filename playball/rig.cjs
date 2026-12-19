// Offline, current release, temporary Edge context. Only the existing local
// #verify inspector supplies timing and coordinates; input is sent to canvas.
'use strict';
const fs=require('node:fs'),path=require('node:path');
process.env.PUP_EVIDENCE||='previews/playball';
const {run}=require('../continuity/edge.cjs');
const seed={schema:5,day:1,minute:603.45,paused:true,speed:1,fx:false,hintRead:true,ball:{x:1.322,z:3.508}};
module.exports=(name,body,opts={})=>run(async api=>{
  const {page,data,settle,report,click,key,wait,shot,write,assert,ready,out,sha}=api;
  const hp=(method,...args)=>page.evaluate(([method,args])=>houseProof[method](...args),[method,args]);
  const hold=()=>page.evaluate(()=>houseProof.hold=true);
  const mount=()=>page.evaluate(()=>{
    const a=PupHome.v1,rooms=[['door','glaze.lawn'],['arcade','moon.arcade'],['loft','moon.loft']];
    a.rewards.grant({version:1,receipt:'sight.rooms',items:rooms.map(([,id])=>({id}))});
    for(const [slot,id] of rooms)a.world.place(slot,id);
    return a.world.inspect();
  });
  const at=async (minute=603.45,view='1',play=true)=>{
    await hold();await hp('at',minute);
    if(play)await click('pause');
    if(view)await key(view);await settle(3);
  };
  const tick=async dt=>{await hp('advance',dt,false);await settle(2)};
  const lens=async (...args)=>{await hp('camera',...args);await settle(3)};
  const screen=async(x,z)=>hp('screen',x,z);
  const move=async(x,z,n=1)=>{
    const p=await screen(x,z);await page.mouse.move(p.x,p.y,{steps:n});return p;
  };
  const grab=async()=>{
    const a=await hp('ballPoint'),o=await hp('pick',a.x,a.y);
    assert.equal(o.id,'ball',JSON.stringify({a,o}));
    await page.mouse.move(a.x,a.y);await page.mouse.down();return a;
  };
  const press=async()=>{const a=await hp('ballPoint');await page.mouse.click(a.x,a.y);await settle()};
  const cancel=async()=>{await key('Escape');await page.mouse.up();await settle(2)};
  const release=async()=>{await page.mouse.up();await settle(3)};
  const place=async (x,z)=>{
    await click('toys');await click('placeBall');await settle(3);
    const p=await screen(x,z);await page.mouse.click(p.x,p.y);await settle(3);
    const d=await data();
    assert.ok(Math.hypot(d.ballHome.x-x,d.ballHome.z-z)<.045,'placement '+JSON.stringify([p,d.ballHome,x,z]));
  };
  report.method='Isolated offline Edge, same shipped bytes with local #verify inspector. Real pointer input and controlled seconds. Production poses, world mesh and rendering. No live profile.';
  report.observations=[];report.shots=[];report.checks={};
  const save=()=>write(name,report);
  const photo=async (id,canvas=false)=>{
    let img;
    if(canvas){
      const frame=await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(document.getElementById('home-scene').toDataURL('image/jpeg',.96)))));
      const file=id+'.jpg',dest=path.join(out,file);
      fs.writeFileSync(dest,Buffer.from(frame.split(',')[1],'base64'));img={file,sha256:sha(dest),canvas:true};
    }else img=await shot(id);
    report.shots.push(img);return img;
  };
  const read=async (tag,pic=false)=>{
    const d=await data(),trace=await hp('ballSight'),q=d.attention;
    const record={tag,minute:d.minute,mode:d.mode,paused:d.paused,event:d.event,action:d.activity,job:d.activeJob?.id||null,taskTime:d.activeJob?.t,
      pos:d.pos,eyes:d.eyes,ball:d.ball,mesh:d.ballUUID,count:d.ballCount,attention:q,trace,physics:d.physics,quilt:await hp('quilt'),
      holding:!!d.held,valid:d.held?.valid,reason:d.held?.error,locked:d.sleepLocked,voices:d.record.voices,
      meal:d.meal,placed:d.placedDishes,orientation:d.pose,seen:d.post.seen};
    if(pic)record.image=(await photo(name+'-'+tag,pic==='canvas')).file;
    report.observations.push(record);
    assert.ok(record.count===1);
    if(!opts.reload)assert.equal(record.mesh,report.observations[0].mesh);
    return record;
  };
  const verify=(id,condition,description='')=>{
    const ok=!!condition;report.checks[id]={ok,description};
    if(!ok)console.log('FAILED',id,JSON.stringify(description).slice(0,370));
  };
  const equal=(x,y)=>require('node:util').isDeepStrictEqual(x,y);
  const normal=(a,b,i)=>equal(a.pos[i],b.pos[i])&&equal(a.eyes[i].head,b.eyes[i].head)&&equal(a.eyes[i].paws,b.eyes[i].paws);
  const resume=async()=>{await ready();await hold();await settle(3)};
  await hold();
  try{
    await body({...api,hp,at,tick,lens,screen,move,grab,press,cancel,release,place,read,photo,save,verify,equal,normal,hold,mount,resume});
    const failed=Object.entries(report.checks).filter(([,row])=>!row.ok).map(([id])=>id);
    report.count=Object.keys(report.checks).length;
    report.pass=!failed.length&&!report.errors.length&&!report.requests.length;
    console.log(name,report.pass,report.count,'checks',report.observations.length,'snapshots',report.shots.length,'frames');
    assert.deepEqual(failed,[]);
  }finally{save()}
},{width:1440,height:900,seed:{...seed,...opts.seed},scale:opts.scale||1}).catch(err=>{console.error(err);process.exitCode=1});
