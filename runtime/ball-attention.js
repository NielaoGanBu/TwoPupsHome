// Direct manipulation never starts a two-pup invitation. Each pup reads its
// own observed sample. A route is made from that sample alone. Neither the
// calendar, partner nor an audio cue can supply a missing target position.
let ballAttention;
function createBallAttention(){
  const sight=createBallSight(),memory=.41;
  let elapsed=0,event=null,number=0,protectedGrab=false,visible=0,attention=0,walking=0;
  const dogs=[0,1].map(i=>({i,seen:0,calls:0,routes:0,pose:null,target:null,age:0,stamp:-9,lost:0}));
  function retire(q){
    q.target=null;q.signal=0;q.route=null;q.age=0;q.tap=-1;
    q.lost=0;q.visible=false;
  }
  function clear(){
    for(const q of dogs){
      retire(q);q.pose=null;q.pads={};q.speed=0;q.mount=null;
    }
    visible=attention=walking=0;event=null;
  }
  function protect(){
    if(roomActions.held?.kind==='ball'||roomActions.holdingBall)protectedGrab=true;
    clear();
  }
  function hand(allowed){
    protectedGrab=!allowed||state.paused||ballAsleep();
    if(protectedGrab){clear();return}
    signal('held');
  }
  function signal(type,permit=true){
    if(!permit||state.paused||ballAsleep()||protectedGrab&&type!=='place'){
      clear();return;
    }
    if(type!=='held'&&event?.kind==='held'){
      event.kind=type;event.at=elapsed;event.settled=null;
      for(const q of dogs)q.tap=-1;
    }else{
      event={id:++number,kind:type,at:elapsed,settled:null,lead:-1};
      visible=0;
      for(const q of dogs)retire(q);
    }
  }
  function cancel(){
    event=null;protectedGrab=false;visible=0;
    for(const q of dogs)retire(q);
  }
  function handsOff(){protectedGrab=false}
  function label(){
    if(!visible)return '';
    const running=(walking&visible);
    return running===3?'一起追花球':running===1?'小白在追花球':running===2?'小金毛在追花球':
      visible===3?'都看见花球了':visible===1?'小白看见了花球':'小金毛看见了花球';
  }
  function mobile(f,p){
    // Shared books, plates and tools remain in their original coordinates.
    // A pup on duty can look up but will not run with a hot dish in its paws.
    if(f.c.meal>=0||f.souvenir||manual?.live||manual?.film||manual?.project||manual?.quilt||
      manual?.destination||manual?.visit||f.phase==='out'||f.phase==='restore'||f.phase==='return')return false;
    if(!['idle','stretch','shake','paws','hug','chase','dance','fetch','sniff'].includes(f.c.act))return false;
    if(p.stair||p.platform||p.hop>.002||p.mount||p.sleep>.001)return false;
    return p.on==='floor'&&isWalkable(p)||p.on==='mat'||p.on==='sofa'||p.on==='nook';
  }
  function movePlan(q,p,goal,peer,back){
    let dest=goal;
    if(!back){
      let best=Infinity;
      const base=atan2(p.x-goal.x,p.z-goal.z);
      // Approach the near side of a moving ball. The observer yields to
      // its partner, who keeps its full original path and planted feet.
      const other=dogs[1-q.i];
      const partner=q.i===1&&other.visible&&other.route&&!other.route.back?other.route.dest:null;
      const reach=q.target.held?.986:.623;
      dest=null;
      for(const radius of [reach,reach+.306,reach+.702,reach+1.273]){
        for(let j=0;j<16;j++){
          const angle=base+(j%2?-(j+1):j)*PI/16;
          const a=pos(goal.x+radius*sin(angle),goal.z+radius*cos(angle));
          if(!isWalkable(a))continue;
          const gap=dist(a,peer);
          if(gap<1.063||partner&&dist(a,partner)<1.114)continue;
          const cost=dist(p,a)+.091*j+.89*radius+(clearPath(p,a)?0:1.83);
          if(cost>=best||!canApproach(a))continue;
          best=cost;dest=a;
          if(!j&&cost<=dist(p,goal)+.11)break;
        }
        if(dest)break;
      }
    }
    q.repick=elapsed+(back?.165:.096);q.last={x:goal.x,z:goal.z};
    q.routeVersion=extensionSolids;q.route=null;
    if(!dest||!isWalkable(p)||!canApproach(dest))return;
    const nodes=walkPath(p,dest);
    // All turns must actually pass their corner. A last seen position on
    // the far side of a closing door expires before a blind detour.
    q.route={nodes,index:1,back,dest};
    q.routes++;
  }
  function stepPup(q,homePose,peer,dt,back){
    let p=q.pose;
    if(!p){
      p=q.pose={...homePose};q.pads={};q.speed=min(2,1.7*p.move);
      if(p.on!=='floor')q.mount={spot:pos(p.x,p.z,p.r,p.on),part:1};
    }
    const spot=homePose.mount?.spot||homePose;
    const base=spot.on==='floor'?homePose:gate(pos(spot.x,spot.z,spot.r,spot.on));
    if(q.mount){
      const m=q.mount,amount=m.part+(back?1:-1)*dt/max(.29,mountTime(m.spot));
      m.part=clamp(amount);
      p=mount(m.spot,m.part);q.pose=p;q.speed=0;
      if(m.part<=0)q.mount=null;
      else if(m.part===1&&back){q.pose=null;q.mount=null;return null}
      else return p;
    }
    const goal=back?base:q.target;
    if(back&&dist(p,base)<.04){
      if(spot.on!=='floor'&&mountTime(spot)){
        q.mount={spot:pos(spot.x,spot.z,spot.r,spot.on),part:0};q.route=null;return p;
      }
      const difference=turn(0,homePose.r-p.r,1);
      if(abs(difference)<.043||!isWalkable(base)){
        q.pose=null;q.route=null;q.pads={};return null;
      }
      q.pose={...atRest(pos(base.x,base.z,p.r+clamp(difference,-dt*7.24,dt*7.24)))};
      return q.pose;
    }
    if(!isWalkable(p)){
      q.pose=null;q.route=null;q.mount=null;return null;
    }
    if(!q.last||q.routeVersion!==extensionSolids||q.route&&q.route.back!==back||
       elapsed>=q.repick&&(!q.route||dist(q.last,goal)>(back?.064:.147))){
      movePlan(q,p,goal,peer,back);
    }
    const r=q.route;
    let next=r?.nodes[r.index]||p;
    // Do not shave a few millimetres off the inside of a cabinet corner.
    // A failed chord would otherwise rebuild exactly the same trip forever.
    while(r&&dist(p,next)<.007&&r.index<r.nodes.length-1&&
      clearPath(p,r.nodes[r.index+1]))next=r.nodes[++r.index];
    const distance=dist(p,next),final=!r||r.index>=r.nodes.length-1;
    const yaw=atan2(next.x-p.x,next.z-p.z);
    const face=back?homePose.r:atan2(goal.x-p.x,goal.z-p.z);
    const orient=turn(yaw,face,final?1-ramp(distance,.034,.639):0);
    const angle=turn(0,orient-p.r,1);
    const heading=p.r+clamp(angle,-6.49*dt,6.49*dt),prior=q.speed;
    const cap=(back?3.73:q.i?3.36:3.03)*(1-.52*ramp(abs(angle),.663,2.21));
    const speed=final?min(cap,sqrt(13.31*distance)):cap;
    q.speed=prior+clamp(speed-prior,-11.83*dt,(back?11.3:8.71)*dt);
    const stride=min(distance,dt*(q.speed+prior)*.5);
    const x=sin(yaw)*stride,z=cos(yaw)*stride;
    const cand=stride>=distance?pos(next.x,next.z,heading):pos(p.x+x,p.z+z,heading);
    const spacing=1.088;
    if(dist(cand,peer)<spacing&&abs((peer.y||0)-(cand.y||0))<1.12){
      const bearing=atan2(cand.x-peer.x,cand.z-peer.z),before=dist(p,peer);
      const slide=sin(yaw-bearing)>.001?1:sin(yaw-bearing)<-.001?-1:signOf(q.i);
      const amount=min(spacing-dist(cand,peer),dt*4.611);
      const arc=slide*stride*.682*ramp(distance,.071,.467);
      cand.x+=amount*sin(bearing)+cos(bearing)*arc;
      cand.z+=amount*cos(bearing)-sin(bearing)*arc;
      if(dist(cand,peer)<min(before,1.041)-.0001){cand.x=p.x;cand.z=p.z}
    }
    const length=dist(p,cand),limit=(back?4.246:3.83)*dt;
    if(length>limit){cand.x=mix(p.x,cand.x,limit/length);cand.z=mix(p.z,cand.z,limit/length)}
    if(!isWalkable(cand)||!clearPath(p,cand)){
      cand.x=p.x;cand.z=p.z;q.route=null;
    }
    const out=atRest(cand),pace=clamp(dist(p,out)/max(.0001,dt*1.554));
    out.move=p.move+clamp(pace-p.move,-dt*6.351,dt*7.16);
    out.steps=p.steps;
    lockedGait(out,p,q.pads,dt);
    q.pose=out;return out;
  }
  // Commit new observations *after* evaluating this instant's pose. No
  // pre-turn, reaction or goal is ever evaluated against an unseen sample.
  function sense(f,ball,dt,held,speed){
    if(!event||dt<=0)return;
    if(ballAsleep(f)){protect();return}
    const valid=!held||floorInside(held,roomActions.cabinets.movingLeaves());
    const started=elapsed-event.at;
    if(!held&&speed<.012)event.settled??=elapsed;
    else event.settled=null;
    const quiet=event.settled!=null?elapsed-event.settled:0;
    // After the actual movement has ended a new spectator cannot join.
    // A pup already watching can finish a short approach to the same spot.
    visible=0;
    for(const q of dogs){
      const i=q.i,old=!!q.target;
      const maySee=valid&&(held||quiet<.084||old&&quiet<1.43);
      const sees=maySee&&sight.evaluate(i,ball);
      q.visible=!!sees;
      if(sees){
        visible|=1<<i;
        if(old&&q.target.held!==!!held){q.last=null;q.tap=-1}
        q.target={x:ball.x,y:ball.y,z:ball.z,held:!!held};
        q.seen++;q.stamp=elapsed;q.lost=0;
        if(!old){
          q.age=0;q.signal=event.id;q.tap=-1;q.last=null;q.route=null;
          if(event.lead===-1)event.lead=i;
          q.lead=event.lead===i;
        }
        if(!q.called||q.called!==event.id){
          // Independent recognition, never a message to an unseen partner.
          if(q.age>(q.lead?.12:.263)&&!q.lost){
            q.called=event.id;q.calls++;
            if(!inBackground)records.voice(q.lead?'call':'reply',q.i);
          }
        }
      }else if(old){
        q.lost=elapsed-q.stamp;
        if(q.lost>=memory||quiet>=1.43)retire(q);
      }
    }
    if(!held&&(quiet>=1.43||quiet>.09&&!dogs.some(q=>q.target)||started>7.4))cancel();
  }
  // Compose a normal calendar frame and, only for a participating pup,
  // a private action layer. Preserve the original pair for partner glances,
  // an open book, a serving tray and all two-body contact targets.
  function compose(f,dt){
    if(ballAsleep(f)){
      if(event||attention||walking||roomActions.holdingBall)protect();
      return f;
    }
    if(!event&&!walking&&!attention)return f;
    if(!f.c.v?.ballStage||f.missingPass)f.ball={...redBall.position};
    elapsed+=dt;
    const origins=f.pair;
    const pair=origins.slice();
    attention=walking=0;
    for(const q of dogs){
      // The first walker yields to the second walker's actual last pose,
      // not the calendar stand-in. The second then sees this committed step.
      const i=q.i,p=origins[i],peer=i?pair[0]:(dogs[1].pose||origins[1]);
      const target=q.target;
      const move=target&&mobile(f,p)&&q.age>(q.i?.219:.176);
      if(target){
        q.age+=dt;attention|=1<<i;
      }
      const back=!move;
      let path=dt&&(move||q.pose)?stepPup(q,p,peer,dt,back):q.pose;
      if(!target&&!path)continue;
      const actor=path?{...path,lead:q.lead,nearSign:p.nearSign,accent:p.accent,style:p.style,invite:0,hit:0,
        pursuing:true,returning:back}:{...p};
      if(path)walking|=1<<i;
      if(target){
        const d=dist(actor,target),yaw=atan2(target.x-actor.x,target.z-actor.z);
        const seek=ramp(q.age,0,.129)*(1-ramp(q.lost,.133,memory));
        const cue=q.visible?bell(q.age,q.lead?.073:.206,q.lead?.207:.359,q.lead?.315:.49,q.lead?.476:.623):0;
        const ready=move&&q.visible&&q.pose&&!actor.hop&&d<(target.held?1.18:.935);
        if(ready&&q.tap<0){q.tap=q.age;q.hand=+(sin(yaw-actor.r)>.018)}
        const reach=ready?bell(wrap(q.age-q.tap,1.334),.011,.224,.329,.592)*ramp(1.18-d,0,.38):0;
        actor.watch={d,yaw,azimuth:yaw,kind:'ball',lead:q.lead,seek,cue,reach,lean:seek,play:false,
          elevation:atan2(1.081+actor.y-target.y,max(.351,d)),visible:q.visible};
        if(path&&reach>.001){
          actor.touchBall={...target,hand:q.hand,reach};
        }
      }
      pair[i]=actor;
    }
    if(walking||attention){
      f.originalPair=origins;f.pair=pair;f.ballEyes=attention;f.ballWalk=walking;
    }
    return f;
  }
  function actorFrame(f,i){
    if(!f.originalPair)return f;
    const p=f.pair[i],both=f.originalPair.slice();both[i]=p;
    if(!p.pursuing)return {...f,pair:both};
    return {...f,pair:both,c:{act:'pursue',id:'red.runner',meal:-1},v:{...f.v,leader:i},weight:1,
      missingPass:false,u:0,elapsed:dogs[i].age,arrival:0,active:dogs[i].age,souvenir:null,toy:null,phraseWeight:1};
  }
  function reach(f){
    for(const [i,p] of f.pair.entries()){
      if(!p.touchBall)continue;
      const q=p.touchBall;
      const bearing=atan2(q.x-p.x,q.z-p.z);
      const aim=new V3(q.x-.085*sin(bearing),q.y+.011,q.z-.085*cos(bearing));
      aimPaw(characters[i],q.hand,aim,q.reach,true);
    }
  }
  function inspect(){
    return {elapsed,kind:event?.kind??null,gesture:event?.id??null,protectedGrab,visible,attention,walking,memory,
      stats:sight.stats(),dogs:dogs.map(q=>({seen:q.seen,calls:q.calls,routes:q.routes,age:q.age,lost:q.lost,
        stamp:q.stamp,visible:q.visible,target:q.target&&{...q.target},returning:!!q.pose&&!q.target,
        route:q.route&&{x:q.route.dest.x,z:q.route.dest.z,back:q.route.back}}))};
  }
  return {inspect,protect,label,hand,signal,handsOff,clear,cancel,compose,sense,actorFrame,reach,
    trace:p=>[0,1].map(i=>sight.evaluate(i,p,true)),
    get active(){return !!(event||walking||attention)},get pursuing(){return attention},
    get phase(){return event?.kind},get visible(){return visible},get protected(){return protectedGrab}};
}
