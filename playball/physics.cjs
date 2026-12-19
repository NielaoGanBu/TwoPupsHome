'use strict';
// Same solver as the game. Fixed geometry samples are independent of the
// graphical, real-mouse checks. No fake impulses are injected after release.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'..'));
const sim=require('../simulation.cjs'),hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const m=new Function(sim.code()+`
  return {sphereBody,advanceSphere,ballSupport,throwImpulse,floorInside,ballRadius,ballGravity,pupSurfaces,
    groundBall,doorBox,doorOverlap,dist,ballBorders,rooms,stations,sampleDay,buildDay,sampleCue,sweepEdge,
    getFloor:(x,z)=>floorAt(x,z),surface:id=>{floorAt.finish=id?()=>id:null},
    install(kind){
      const a=annexEntry(null,{id:kind,label:kind,shape:kind});
      if(kind==='lawn')Object.defineProperty(a.contours[0],'doorSweep',{value:true});
      if(a.room){rooms.push(a.room);portals.push(a.portal)}
      extensionSolids=[...extensionSolids,...a.contours];
      for(const [x,X,z,Z]of a.contours)blocks.push([x-.506,X+.506,z-.506,Z+.506]);
      rebuildGraph();
      floorAt=(x,z)=>extensionFloor(x,z)??.038;
    }
  }
`)();
const out=process.env.PUP_EVIDENCE||'previews/playball';fs.mkdirSync(out,{recursive:true});
const report={sha256:hash('两只的家.html'),sources:Object.fromEntries(sim.sources.map(p=>[p,hash(p)])),
 method:'Headless kinematic and geometric samples. Includes fixed material patches, analytic TOIs, fixed release traces and high rate stress. Real GLB paw contacts and room meshes in flight, room and Windows logs.',
 checks:{},errors:[]};
const check=(name,fn)=>{
  try{report.checks[name]=fn()??true;console.log('OK',name)}
  catch(e){console.error('FAIL',name,e.message.slice(0,280));report.errors.push([name,e.message.slice(0,400)])}
};
const speed=b=>Math.hypot(b.v.x,b.v.z,b.v.y);
const snap=b=>({xyz:[b.p.x,b.p.y,b.p.z],velocity:[b.v.x,b.v.y,b.v.z],spin:b.spin.slice(),omega:b.omega.slice(),
  settled:b.settled,travel:b.travel,metersSlipped:b.slide,impacts:b.strikes});
const make=(x,z,vx=0,vz=0,vy=0,height=0,omega)=>m.sphereBody({x,z},{vx,vz,vy,height,omega});
function pass(b,seconds,step=1/60,doors=null,tracks=null){
  const start=snap(b),hits=[],touches=[],frames=[];
  b.onImpact=h=>hits.push(h);
  b.onContact=(i,h,p,v)=>touches.push({i,...h,xyz:[p.x,p.y,p.z],velocity:[v.x,v.y,v.z]});
  let t=0,peak=b.p.y,timeToRest,maxSpinError=0,minFloor=Infinity,peakVelocity=0;
  while(t<seconds-1e-8){
    const dt=Math.min(step,seconds-t);t+=dt;
    m.advanceSphere(b,dt,doors,tracks?.(t,b));
    assert.ok(m.floorInside(b.p,doors),'escaped room '+JSON.stringify(b.p));
    peak=Math.max(b.p.y,peak);minFloor=Math.min(minFloor,b.p.y-m.getFloor(b.p.x,b.p.z)-m.ballRadius);
    peakVelocity=Math.max(peakVelocity,speed(b));
    maxSpinError=Math.max(maxSpinError,Math.abs(Math.hypot(...b.spin)-1));
    if(b.settled)timeToRest??=t;
    if(!frames.length||t-frames.at(-1).t>.165)frames.push({t,xyz:[b.p.x,b.p.y,b.p.z],speed:speed(b)});
  }
  assert.ok(maxSpinError<1e-7&&minFloor>=-1e-6);
  return {start,end:snap(b),peak,peakVelocity,timeToRest,minFloor,maxSpinError,hits,touches,frames};
}
check('wrist',()=>{
 const read=(pts,ms)=>m.throwImpulse(pts.map(([ms,x,z=0])=>({ms,x,z})),ms);
 const stationary=read([[0,0],[23,1],[51,1.5]],224),slow=read([[0,0],[98,.067]],99),
   roll=read([[0,0],[54,.077],[108,.169]],112),
   loft=read([[0,0],[38,.21],[82,.46]],84),
   fast=read([[0,0],[43,.681],[59,.994]],62),
   reverse=read([[0,0],[40,.3],[68,.647],[96,.208],[110,-.227]],112),
   restThenFlick=read([[0,0],[50,.672],[338,2.134]],339),
   stale=read([[0,0],[23,1.64]],181);
 assert.equal(stationary,null);assert.equal(stale,null);assert.equal(slow,null);
 assert.equal(roll.type,'push');assert.equal(roll.y,0);assert.ok(roll.x<loft.x&&loft.x<fast.x&&loft.y>0&&loft.y<fast.y);
 assert.ok(reverse.x<0&&restThenFlick.y>2&&fast.x<7.26);
 return {stationary,slow,roll,loft,fast,reverse,restThenFlick,stale};
});
check('free-flight-and-independent-spin',()=>{
 const b=make(.2,2.11,3.3,.08,4.34,.499,[0,0,0]);
 const start=b.p.y,path=[];
 for(let i=1;i<=39;i++){
   m.advanceSphere(b,1/120);const t=i/120,ideal=start+4.34*t-.5*m.ballGravity*t*t;
   path.push({t,y:b.p.y,ideal,spin:b.spin.slice()});assert.ok(Math.abs(b.p.y-ideal)<1e-9);
 }
 assert.deepEqual(b.spin,[0,0,0,1]);assert.ok(b.p.x>1);
 return {start,path,travel:b.travel};
});
check('angle-and-roll',()=>{
 const b=make(.225,3.821,1.92,.06),s=pass(b,3.9,1/97);
 assert.equal(speed(b),0);
 const angle=2*Math.acos(b.spin[3]);
 assert.ok(Math.abs(angle-b.travel/m.ballRadius)<1e-6);
 const rest=snap(b);m.advanceSphere(b,1.192);assert.deepEqual(snap(b),rest);
 return {angle,expected:b.travel/m.ballRadius,...s};
});
check('same-start-four-finishes',()=>{
 const values={};
 try{
   for(const f of ['tile','wood','rug','grass']){
     m.surface(f);
     const roll=pass(make(-1.644,3.627,2.46,0),5,1/120);
     const drop=pass(make(-1.644,3.627,0,0,4.74,.499),4,1/120);
     const rebounds=drop.hits.filter(h=>h.kind==='floor');
     assert.ok(roll.end.settled&&drop.end.settled&&rebounds.length>=2);
     assert.ok(rebounds.every((h,i)=>!i||h.speed<rebounds[i-1].speed));
     values[f]={distance:roll.end.travel,time:roll.timeToRest,peak:drop.peak,returnSpeed:rebounds[0].outgoing[1],impacts:rebounds};
   }
 }finally{m.surface(null)}
 for(const k of ['distance','returnSpeed']){
   const {tile,wood,rug,grass}=values;assert.ok(tile[k]>wood[k]&&wood[k]>rug[k]&&rug[k]>grass[k]);
 }
 return values;
});
check('skid-to-grip',()=>{
 const b=make(-1.11,3.6,3.2,.1,0,0,[0,0,0]);
 m.advanceSphere(b,.014);const slip=snap(b);
 m.advanceSphere(b,.362);const rolling=snap(b);
 assert.ok(Math.abs(slip.omega[2])<Math.abs(rolling.omega[2]));
 assert.ok(Math.abs(b.v.x+b.omega[2]*m.ballRadius)<.002&&b.slide>.034);
 return {slip,rolling};
});
check('swept-rounded-corner',()=>{
 const box=[0,.02,-.01,.01],hit={t:1};
 m.sweepEdge({x:-2,y:.3,z:.164},4,0,0,box,null,hit);
 const target=(2-Math.sqrt(.22**2-.154**2))/4;
 assert.ok(Math.abs(hit.t-target)<1e-8&&hit.nz>.6&&hit.nx<-.6);
 const miss={t:1};m.sweepEdge({x:-2,y:.3,z:.231},4,0,0,box,null,miss);
 assert.equal(miss.t,1);return {hit,target,miss};
});
check('wall-and-glancing-brush',()=>{
 const b=make(3.31,2.583,5.2,.698),s=pass(b,.323,.113);
 const first=s.hits[0];assert.ok(first.outgoing[0]<0&&first.outgoing[2]>0&&first.speed>4.2);
 assert.equal(first.material,'cloth');return s;
});
check('flying-over-low-furniture',()=>{
 const low=pass(make(5.12,3.94,0,5),.343,.034),above=pass(make(5.12,3.94,0,5,4.65,.5),.644,.023);
 assert.equal(low.hits[0].kind,'furniture');assert.ok(low.end.velocity[2]<0&&above.end.xyz[2]>6.7&&!above.hits.length);
 const top=pass(make(3.35,2.493,6,.1,4.22,.499),3.5,.12);
 assert.ok(top.hits.some(h=>h.kind==='top')&&top.end.settled&&top.end.xyz[1]>.6);
 return {low,above,top};
});
check('two-walls-same-frame',()=>{
 const b=make(9.552,10.135,6.77,7.1),s=pass(b,.12,.12);
 assert.equal(s.hits.filter(h=>h.kind==='wall').length,2);assert.ok(b.v.x<0&&b.v.z<0);return s;
});
check('hitch-vs-high-refresh',()=>{
 const run=step=>pass(make(9.15,9.65,7.1,6.88),1.92,step);
 const one=run(1.92),regular=run(1/120),fast=run(1/240);
 const difference=(a,b)=>Math.hypot(...a.end.xyz.map((n,i)=>n-b.end.xyz[i]));
 const a=difference(one,regular),b=difference(regular,fast);
 assert.ok(a<.009&&b<.023&&one.hits.length>=3);
 return {singleStep:a,highRefresh:b,one,regular,fast};
});
check('moving-paw-direction',()=>{
 const shot=(hand,side,vx,vz)=>{
   const b=make(1.18,2.899);
   const s=pass(b,.362,1/50,null,t=>{
     const x=1.18-.927*side+t*vx,z=2.742+t*vz;
     const node={x,z,seat:false,centres:[{name:hand,x,z,y:.24,radius:.146}]};return side>0?[node,null]:[null,node];
   });
   assert.ok(s.touches.length===1&&s.touches[0].velocity[0]*side>.2);
   const touch=s.touches[0];assert.ok(Math.abs(touch.raw[0]-vx)<1e-8&&Math.abs(touch.raw[2]-vz)<1e-8);
   return s;
 };
 const soft=shot('pawR',1,1.83,.22),fast=shot('toeL',-1,-3.1,.45);
 assert.ok(fast.peakVelocity>soft.peakVelocity);return {soft,fast};
});
check('airborne-moving-foot',()=>{
 const b=make(-.567,3.39,7.22,0,.71,.226);
 const r=pass(b,.253,.12,null,t=>[{x:.728,z:3.439,seat:false,centres:[{name:'toeR',x:.728-t*.264,y:.295,z:3.439,radius:.163}]},null]);
 const h=r.touches[0];
 assert.ok(h&&h.incoming[0]>6&&h.velocity[0]<.75&&h.velocity[1]>2.2);
 assert.ok(h.nx*(h.velocity[0]-h.tip[0])+h.ny*(h.velocity[1]-h.tip[1])+h.nz*(h.velocity[2]-h.tip[2])>0);
 return r;
});
check('pinned-and-repeated',()=>{
 const s=pass(make(4.117,2.596),1.927,1/72,null,t=>[{x:3.51+Math.min(.441,t*1.174),z:2.596,seat:false,
   centres:[{name:'toeR',x:3.51+Math.min(.441,t*1.174),z:2.596,y:.251,radius:.163}]},null]);
 const [x,y]=s.end.xyz;
 assert.ok(s.touches.length<=2&&s.hits.length<=3&&s.peakVelocity<2.7&&s.end.settled&&Math.hypot(x-3.951,y-.251)>=.38199);
 assert.ok(s.frames.slice(-5).every(v=>v.speed===0&&v.xyz[0]===x&&v.xyz[1]===y));
 return s;
});
check('quiet-joints-and-discontinuity',()=>{
 const b=make(.771,3.491),r=pass(b,1.6,1/70,null,t=>{
   const x=t<.5?-1:.506+Math.sin(t*2)*.004;
   return [null,{x,z:3.53,seat:false,centres:[{name:'toeR',x,z:3.53,y:.251,radius:.169}]}];
 });
 assert.ok(r.touches.length===0&&r.end.travel===0);
 return r;
});
check('free-space-stress',()=>{
 let n=0,impacts=0,stuck=0,escaped=0,drift=0,spin=0,longest=0;
 for(let i=0;i<4000;i++){
  const x=9.5*Math.cos(4.135*i),z=1.81+8.45*Math.sin(.293*i),angle=i*2.3999;
  if(!m.floorInside({x,z}))continue;
  const b=make(x,z,7.1*Math.sin(angle),7.1*Math.cos(angle),i%2?.61:3.2,i%2?0:.49);
  n++;
  for(let j=0;j<82;j++){
    m.advanceSphere(b,.119);if(!m.floorInside(b.p))escaped++;
    spin=Math.max(spin,Math.abs(Math.hypot(...b.spin)-1));
    if(b.settled){
      longest=Math.max(longest,(j+1)*.119);const a=snap(b);m.advanceSphere(b,1);
      if(JSON.stringify(a)!==JSON.stringify(snap(b)))drift++;
      break;
    }
  }
  impacts+=b.strikes;if(!b.settled)stuck++;
 }
 assert.ok(n>=1800&&impacts>3000&&!escaped&&!stuck&&!drift&&spin<1e-7);
 return {n,impacts,escaped,stuck,drift,spin,longest};
});
m.install('lawn');m.install('arcade');m.install('loft');
check('hinged-door',()=>{
 const door=a=>m.doorBox(-10.228,3.632,a,[.087,.211,-1.729,-.008],.012,2.788);
 const shut=pass(make(-8.396,2.725,-5,0),.679,.097,[door(0)]);
 const open=pass(make(-8.396,2.725,-5,0),3.47,.097,[door(1.687)]);
 const into=pass(make(-12.081,2.765,6.25,0),1.351,1/47,[door(1.687)]);
 assert.ok(shut.end.velocity[0]>0&&shut.end.xyz[0]>-10&&shut.hits[0].kind==='leaf');
 assert.ok(open.end.xyz[0]<-11.6&&open.end.settled&&into.end.xyz[0]>-9.68);
 const half=pass(make(-8.82,2.73,-7,0,2.67,.41),1.37,.111,[door(.38)]);
 assert.ok(half.hits.some(h=>h.kind==='leaf'));
 return {shut,open,into,half};
});
check('arcade-lawn-stairs',()=>{
 const arcade=pass(make(6.171,8.58,0,5.74),1.211,.082),lawn=pass(make(-14.68,2.81,-6.89,-.45),1.6,.065),
   stairs=pass(make(7.33,8.883,5.3,.051),.44,.097);
 assert.ok(arcade.frames.some(f=>f.xyz[2]>11.31)&&arcade.end.velocity[2]<0&&stairs.end.velocity[0]<0);
 assert.ok(lawn.hits.length&&lawn.frames.every(f=>f.xyz[0]>-16.5));return {arcade,lawn,stairs};
});
report.count=Object.keys(report.checks).length;report.pass=!report.errors.length;
fs.writeFileSync(path.join(out,'physics.json'),JSON.stringify(report,null,2)+'\n');if(!report.pass)process.exitCode=1;
