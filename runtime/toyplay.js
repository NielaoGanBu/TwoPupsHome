// Paper, soap and rope have a two-person working line. A ball's one-sided
// sniff position is too close for a wing, a handle or an anchored rope.
function toyStage(kind,target,previous=null,limit=1.42){
  const width=kind==='glider'?1.078:kind==='foam'?.968:1.014;
  const keep=previous?.angle||0;
  function test(center,a,radius){
    const x=cos(a),z=sin(a),dz=.205;
    const spots=[-1,1].map(side=>pos(center.x+side*radius*x+dz*z,center.z+side*radius*z-dz*x,
      -a-side*(kind==='tug'?.701:kind==='foam'?.697:.672)));
    if(!spots.every(isWalkable)||!clearPath(...spots))return;
    // Keep both ends on the same side of a wall, even in recessed bays.
    if(!spots.every(p=>clearPath(p,center)))return;
    return {spots,spot:center,angle:a,x,z,radius,owner:0};
  }
  function find(center){
    if(!canApproach(center)||validBall(center))return;
    const candidates=[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8,-8];
    for(const r of [width,width-.087]){
      if(previous&&abs(keep)<1.607){
        const same=test(center,keep,r);
        if(same&&abs(keep)<.43)return same;
      }
      for(const j of candidates){
        const q=test(center,j*PI/16,r);
        if(q)return q;
      }
    }
  }
  const at=pos(target.x,target.z),exact=find(at);
  if(exact)return exact;
  // Off-centre landings in a small alcove move to the first reachable patch
  // in the same room. Never snap the working line to the far side of a wall.
  for(let r=.173;r<=limit;r+=.219)for(let k=0;k<16;k++){
    const q=pos(at.x+r*cos(k*PI/8),at.z+r*sin(k*PI/8));
    if(!isWalkable(q)||!rollingSpace(at,q))continue;
    const stage=find(q);if(stage)return stage;
  }
}
function prepareHandToy(job){
  const h=job.live;
  const stage=h.goal.stage||toyStage(h.kind,h.goal,null,2.67)||toyStage(h.kind,stations.idle[0]);
  h.goal=stage.spot;h.lastSafe=stage.spot;h.intent=stage;
  h.cursor={...stage.spot};h.lastInput=0;h.waveTime=0;h.grab=0;h.gather=0;
  h.focus={...h.cursor,y:carryHeight(h.kind)};
  h.carryRoute=[];h.handYaw=0;h.pull=0;h.recoil=0;h.still=0;
}
function carryHeight(kind){return kind==='foam'?2.268:kind==='glider'?2.054:2.098}
function handTarget(job,point,held){
  const h=job.live;
  const stage=point.stage||(!point.valid&&held?null:toyStage(h.kind,point,h.intent));
  if(!stage&&held){
    // The red guide can travel through a cabinet but the physical toy stays
    // on the last clear route. Releasing here still counts as cancellation.
    h.held=true;h.phase='held';h.lastInput=job.t;
    return;
  }
  const next=stage||h.intent;
  const pressure=(point.x-h.goal.x)*h.intent.x+(point.z-h.goal.z)*h.intent.z;
  if(held)h.pull=clamp(h.pull+pressure*1.8,-1,1);
  else h.recoil=h.pull;
  // Leave both hands attached while gently playing against the knot.
  // If the pointer pulls through a shoulder, let go before changing lanes.
  const small=h.grab>.24&&h.stage&&dist(next.spot,h.stage.spot)<(h.kind==='tug'?.436:.19);
  if(!small){
    h.goal=next.spot;h.lastSafe=next.spot;h.intent=next;
    if(!h.carryRoute.length||dist(h.carryRoute.at(-1),h.goal)>.044){
      h.carryRoute=walkPath(h.cursor,h.goal).slice(1);
    }
  }
  if(held&&h.phase==='exchange'&&h.grab<.2){
    h.departure=h.display;
    h.depart=0;
  }
  if(!held){
    h.letGo=job.t;h.seconds=playthings[h.kind].seconds;
    h.linger=0;
  }
  h.lastInput=job.t;
  h.held=held;h.phase=held?'held':'approach';
}
function settleHandRoute(job){
  const h=job.live;
  if(h.paths&&dist(h.stage.spot,h.goal)<(h.held?.22:.039))return;
  if(h.paths&&h.held&&job.t<h.repick)return;
  const stage={...h.intent,spots:h.intent.spots.map(p=>({...p}))};
  const from=h.paths?poseAnchors(h.pair):job.from;
  const routes=planChase(from,stage.spots,h);
  if(routes.reversed)stage.spots.reverse();
  stage.flipped=routes.reversed;
  stage.owner=h.leader;
  h.stage=stage;h.paths=routes;h.routeTime=0;h.repick=job.t+.155;h.segments++;
}
function moveHandToy(job,dt){
  const h=job.live;
  h.pull*=exp(-dt*3.56);
  h.recoil*=exp(-dt*5.7);
  if(h.departure){
    h.depart+=dt;
    if(h.depart>.415)h.departure=null;
  }
  let moving=h.paths&&dist(h.stage.spot,h.goal)>(h.held?.22:.039);
  if(moving&&h.grab>0){
    h.grab=max(0,h.grab-dt/.34);
    h.gather=0;
    return;
  }
  // The held prop follows the visibility graph independently of the actors.
  // Sweep in short steps; no lifting through walls or snapping to red points.
  let budget=dt*(h.kind==='glider'?4.836:4.168);
  while(h.carryRoute.length&&budget>1e-7){
    const p=h.carryRoute[0],d=dist(h.cursor,p),amount=min(1,budget/max(.00001,d));
    if(d>.011){
      const turnTo=atan2(p.x-h.cursor.x,p.z-h.cursor.z);
      h.handYaw+=clamp(turn(0,turnTo-h.handYaw,1),-dt*5.1,dt*5.1);
    }
    h.cursor.x=mix(h.cursor.x,p.x,amount);h.cursor.z=mix(h.cursor.z,p.z,amount);
    if(d<=budget)h.carryRoute.shift();
    budget-=d;
  }
  if(job.t<job.release)return;
  settleHandRoute(job);
  const step=dt*(h.kind==='tug'?1.194:1.343);
  h.routeTime+=step;
  h.pair=livePair(h,h.routeTime,step);
  const parked=h.routeTime>=h.paths.duration&&h.pair.every((p,i)=>
    p.on==='floor'&&dist(p,h.stage.spots[i])<.034&&abs(turn(0,h.stage.spots[i].r-p.r,1))<.048);
  const near=parked&&dist(h.cursor,h.stage.spot)<.247;
  h.gather=near?h.gather+dt:0;
  h.grab=clamp(h.grab+(near?dt/.685:-dt/.284));
  if(h.phase==='approach'&&near&&job.t-h.letGo>.125){
    h.phase='exchange';h.linger=0;
  }else if(h.phase==='exchange'){
    h.linger+=dt;
    if(h.linger>=h.seconds)h.done=true;
  }
  if(h.grab>.94)h.waveTime+=dt;
  h.still=near?h.still+dt:0;
}
// All three toys use the same right-handed stage coordinates. The paw is on
// the actor's inside edge, fixed for this route, even as the gaze crosses zero.
function stagePoint(stage,x,y,z){
  return {x:stage.spot.x+x*stage.x-z*stage.z,y,z:stage.spot.z+x*stage.z+z*stage.x};
}
function stageHand(stage,i){return +(i===+stage.flipped)}
function toyTrack(h,t){
  const stage=h.stage||h.intent,k=h.kind;
  const play=h.phase==='exchange',age=h.linger;
  const finish=play?ramp(age,h.seconds-1.075,h.seconds-.242):0;
  const blend=smooth(h.grab)*(1-finish);
  const running=max(0,h.waveTime);
  const period=k==='glider'?3.009:k==='foam'?2.856:2.54;
  const cycle=running/period,n=floor(cycle),q=wrap(cycle,1);
  const giver=(stage.owner??h.leader)^(n&1);
  const startSide=signOf(giver)*(stage.flipped?-1:1);
  const pass=k==='glider'?ramp(q,.246,.844):ramp(q,.656,.956);
  const leadSide=startSide*(1-2*pass);
  const prep=bell(q,.047,.161,.174,.278);
  const send=bell(q,.167,.274,.319,.467);
  const catchIt=bell(q,.621,.781,.833,.946);
  const blow=bell(q,.068,.206,.431,.574);
  const catchBubble=bell(q,.316,.467,.51,.671);
  const spring=bell(q,.235,.287,.318,.421)+.68*bell(q,.553,.621,.665,.744);
  const exert=bell(q,.047,.21,.345,.535)-.846*bell(q,.559,.684,.796,.974);
  const force=clamp(exert*-startSide*.736+h.pull*.88+h.recoil*.56,-1,1);
  const contactHeight=.675+.026*cos(q*TAU*2);
  const toss=sin(PI*pass);
  const line=k==='tug'?force*.169:leadSide*(stage.radius-(k==='foam'?.589:.581));
  const height=k==='tug'?.644+.049*abs(force)+.012*cos(cycle*TAU*4):
    k==='foam'?contactHeight+.312+.037*blow+.143*toss:
    contactHeight-.062*prep+.09*send+.041*catchIt+1.234*toss;
  const front=k==='tug'?.031+.04*sin(cycle*TAU):k==='foam'?.017+.021*blow+.088*toss:.031+.217*toss;
  const target=stagePoint(stage,line,height,front);
  const base={x:h.cursor.x,y:carryHeight(k)+.046*sin(t*3.03),z:h.cursor.z};
  const yaw=k==='glider'?-stage.angle+startSide*(2*ramp(pass,.407,.836)-1)*PI*.5:
    k==='foam'?-stage.angle-leadSide*1.193:-stage.angle;
  const roll=k==='glider'?startSide*(.334*toss-.056*prep+.074*send):k==='foam'?-.107*leadSide:0;
  const pitch=k==='glider'?-.216*send+.211*catchIt-.049-.093*toss:k==='foam'?.09*blow:0;
  const result={kind:k,phase:h.phase,age:t,held:h.held,leader:h.leader,wave:age,
    blend,finish,cycle,q,giver,pass,prep,send,catchIt,blow,catchBubble,spring,exert,force,contacts:[],
    angle:stage.angle,flipped:!!stage.flipped,fade:ramp(t,0,.243)*(1-ramp(age,h.seconds-.254,h.seconds)),
    yaw:turn(k==='glider'?h.handYaw:-stage.angle,yaw,blend),
    roll:mix(k==='glider'?.19*sin(3.724*t):0,roll,blend),pitch:pitch*blend};
  for(const axis of ['x','y','z'])result[axis]=mix(base[axis],target[axis],blend);
  // A paper plane gripped at the trailing fold can point away from each
  // muzzle. It banks and turns nose-first only in the clear central arc.
  if(k==='glider'){
    result.x+=.204*sin(result.yaw)*blend;
    result.z+=.204*cos(result.yaw)*blend;
  }
  if(h.departure){
    const a=h.departure,f=ramp(h.depart,0,.413);
    for(const key of ['x','y','z','pitch','roll'])result[key]=mix(a[key],result[key],f);
    result.yaw=turn(a.yaw,result.yaw,f);
    result.blend=mix(a.blend,blend,f);
  }
  return result;
}
function sampleHandToy(job,f){
  const {live:h,t}=job,rig=f.toy=h.display=toyTrack(h,t);
  const stage=h.stage||h.intent,k=h.kind,b=rig.blend;
  const play=h.phase==='exchange';
  const {q,giver,pass,prep,send,catchIt,blow,catchBubble,spring,force}=rig;
  const awake=1-rig.finish;
  for(const [i,p] of f.pair.entries()){
    const lead=i===h.leader,give=i===giver,d=dist(p,rig),other=f.pair[1-i];
    const elapsed=max(0,t-job.release);
    const cue=lead?bell(elapsed,.006,.135,.308,.543):bell(elapsed,.253,.409,.552,.794);
    const seek=ramp(t,lead?0:.098,lead?.147:.324)*awake;
    const hand=stageHand(stage,i),s=signOf(hand);
    const grip=k==='tug'?1:k==='foam'?(give?1-ramp(q,.671,.739):ramp(q,.846,.948)):
      (give?1-ramp(q,.241,.315):ramp(q,.723,.842));
    const struggle=-s*force;
    const high=k==='foam'&&!give?catchBubble:k==='glider'?(give?send:catchIt):0;
    const agency=k==='tug'?grip:.92*grip+.61*high;
    const handoff=k==='foam'?blow*(give?1:.151):k==='tug'?0:give?prep:catchIt;
    const wait=bell(q,.023,.153,.705,.943);
    let gaze=rig;
    if(k==='foam'&&!give){
      const chase=bell(q,.198,.374,.572,.751)*b;
      gaze={x:mix(rig.x,p.x+.668*s*stage.x,chase),z:mix(rig.z,p.z+.668*s*stage.z,chase),
        y:mix(rig.y,1.472,chase)};
    }
    const eye=atan2(gaze.x-p.x,gaze.z-p.z);
    const greet=atan2(other.x-p.x,other.z-p.z);
    const yaw=turn(eye,greet,cue*(lead?.81:.51)+b*(k==='tug'?.282:.09));
    const reach=clamp(agency)*b;
    const elevation=atan2(p.y+1.056-gaze.y,max(.5,d));
    p.watch={lead,cue,seek,d,yaw,elevation,azimuth:eye,play,reach,lean:b,kind:k,
      hand,grip:grip*b,brace:struggle*b,high:high*b,push:handoff*b,wait:b*(give?0:wait),beat:q,
      ready:b*(give?0:bell(q,.334,.509,.664,.844)),purse:k==='foam'&&give?b*blow:0};
    if(t<job.release)continue;
    p.invite=reach;
    if(k==='foam'&&!give&&b>.01){
      const air=ramp(q,.321,.579);
      p.hop=4*air*(1-air)*b;
      p.y+=p.hop*(i?.183:.14);
      p.watch.squat=spring*b;
    }
    if(b<=.001)continue;
    let contact;
    if(k==='tug'){
      // Shift the weight over planted feet. The handle moves only a few
      // centimetres when the player loads one side of the knot.
      contact=stagePoint(stage,-s*(stage.radius-.586)+.04*force,
        .638+.026*struggle+.026*cos(rig.cycle*TAU*2+i*.5),-.047+.041*struggle);
    }else if(k==='foam'){
      const offset=.289;
      contact={x:rig.x+offset*sin(rig.roll)*cos(rig.yaw)-offset*sin(rig.pitch)*sin(rig.yaw),
        y:rig.y-offset*cos(rig.roll)*cos(rig.pitch),
        z:rig.z-offset*sin(rig.roll)*sin(rig.yaw)-offset*sin(rig.pitch)*cos(rig.yaw)};
      if(!give&&high>.001){
        const tap=stagePoint(stage,-s*(stage.radius-.538),p.y+.91,.019);
        rig.contacts.push({...tap,dog:i,hand,weight:high*b,mode:'pop'});
      }
    }else{
      contact={x:rig.x-.204*sin(rig.yaw)*cos(rig.pitch),y:rig.y+.204*sin(rig.pitch)+.012,
        z:rig.z-.204*cos(rig.yaw)*cos(rig.pitch)};
    }
    // Let the paw catch up to the approaching handle; no unlimited arm
    // stretching just to label a grip as a contact.
    const near=1-ramp(dist(p,contact),.653,.812);
    const weight=grip*b*near*(1-ramp(abs(contact.y-.691),.194,.364));
    if(weight>.001)rig.contacts.push({...contact,dog:i,hand,weight,mode:'grip'});
  }
  return f;
}
function advanceHandToy(job,dt){
  const h=job.live;
  for(let left=dt;left>1e-7;left-=1/60){
    const slice=min(left,1/60);
    job.t+=slice;h.clock=job.t;
    if(h.held)h.heldTime+=slice;
    moveHandToy(job,slice);
    if(h.done)break;
  }
  const target=toyTrack(h,job.t);
  h.focus={x:target.x,y:target.y,z:target.z};
}

