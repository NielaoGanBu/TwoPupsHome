// A low, fork-mounted refractor, shared by both pups. Same station, lens,
// timing and legacy ID work in the schedule, invitations and memory replay.
function scopeLight(minute){
  return bell(minute,315,461,1045,1197);
}
function scopeTitle(minute,day){
  return scopeLight(minute)>.5?
    cloudCover(day,minute)>.5?'用望远镜看雨中的村庄':'用望远镜看远山':
    cloudCover(day,minute)>.5?'用望远镜看云间的星星':'轮流用望远镜看星星';
}
function ocularPose(i,daylight){
  // Face coordinates match the two different painted eye spacings.
  const x=i?-.17303:-.18222,y=i?.06275:.068875;
  const u=(y-.083)/.421,co=sqrt(1-u*u),w=(i?.516:.509)*co**.91*(1-.145*u-.038*u*u);
  const z=.032-.042*u+.422*co**.89*sqrt(1-(x/w)**2);
  const yaw=i?-.855:-.793,elevation=mix(i?.315:.277,.081,daylight);
  const d=.825+z,forward=d*cos(elevation)-y*sin(elevation);
  const height=1.02+y*cos(elevation)+d*sin(elevation);
  const mark=pos(A.telescope[0]-forward*sin(yaw)-x*cos(yaw),
    A.telescope[2]-forward*cos(yaw)+x*sin(yaw),yaw);
  return {x,y,z,mark,yaw,elevation,height};
}
function scopeSession(f){
  if(f.arrival<1)return;
  // Two observing turns per story, with different heights and bearings.
  // The first observer steps fully aside before the second steps forward.
  const t=f.progress,daylight=scopeLight(f.minute);
  const first=f.c.v.leader;
  const v=first^(t>=.5?1:0),q=wrap(2*t,1);
  const approach=bell(q,.064,.227,.671,.824);
  const leanIn=bell(q,.217,.343,.599,.688);
  const adjust=bell(q,.159,.236,.376,.447);
  const reply=bell(q,.631,.786,.843,.987);
  const point=bell(q,.467,.563,.727,.873);
  const lens=ocularPose(v,daylight);
  const swing=bell(q,.012,.245,.706,.934);
  const wobble=sin(ramp(q,.144,.329)*PI*2)*adjust;
  const yaw=mix(-.813,lens.yaw,swing)+.032*wobble;
  const elevation=mix(.279,lens.elevation,swing)+.046*wobble;
  const height=mix(A.telescope[1],lens.height,swing)-.014*wobble;
  f.scope={viewer:v,first,q,approach,leanIn,adjust,reply,point,lens,yaw,elevation,height,
    wheel:1.16*sin(ramp(q,.183,.39)*PI*2),daylight};
  for(const [i,p] of f.pair.entries()){
    const watch=v===i,mark=stations.observatory[i],mate=f.pair[1-i];
    const at=u=>{
      const a=watch?bell(u,.064,.227,.671,.824):0;
      // Pass around the tripod and stay clear of the optional fountain.
      const z=i?a:a*(.51+.49*a);
      const near=watch?.056*(a-bell(u,.217,.343,.599,.688)):0;
      return pos(mix(mark.x,lens.mark.x,a)-sin(lens.yaw)*near,
        mix(mark.z,lens.mark.z,z)-cos(lens.yaw)*near,turn(mark.r,lens.yaw,a));
    };
    const foot=at(q);
    p.x=foot.x;p.z=foot.z;p.r=foot.r;
    const look=atan2(mate.x-p.x,mate.z-p.z);
    const travel=watch?bell(q,.065,.097,.189,.227)+bell(q,.671,.699,.794,.824):0;
    const offer=watch?reply*.853:reply*.694;
    p.r=turn(p.r,look,offer);
    if(!watch)p.r=turn(p.r,atan2(A.telescope[0]-p.x,A.telescope[2]-p.z),.338*point);
    p.move=travel;p.steps=2.75*PI*(approach+(q>.671?2*(1-approach):0));
    if(travel>.001){
      const duration=f.length*.5;
      const count=3/.161;
      p.treads=strideOnCurve(q*duration,duration,i,count/duration,s=>at(s/duration),travel);
    }
    p.observe={watch,approach:watch?approach:0,eye:watch?leanIn:0,adjust:watch?adjust:0,
      point:watch?0:point,reply,focus:lens,angle:look};
    p.invite=reply;
  }
}

