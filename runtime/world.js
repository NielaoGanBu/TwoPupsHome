// 生活时钟使用游戏分钟。动作、路线和灯光都能从同一个时间点重新求值。
const PI = Math.PI, TAU = PI * 2;
const {sin, cos, abs, hypot, max, min, floor, atan2, sqrt, exp} = Math;
const clamp = (x, a=0, b=1) => max(a,min(x,b));
const mix = (a,b,k) => a+(b-a)*k;
const wrap = (x,m) => ((x % m)+m)%m;
const smooth = t => (t=clamp(t), t*t*(3-2*t));
const ramp = (t,a,b) => smooth((t-a)/(b-a));
const bell = (t,a,b,c,d) => ramp(t,a,b)*(1-ramp(t,c,d));
const turn = (a,b,t) => a + (wrap(b-a+PI,TAU)-PI)*t;
const dist = (a,b) => hypot(b.x-a.x,b.z-a.z);
const clockText = m => [floor(m/60)%24,floor(m)%60].map(n=>String(n).padStart(2,'0')).join(':');
const DAY_SECONDS=48*60, CLOCK_RATE=1440/DAY_SECONDS;
const toSeconds=minutes=>minutes/CLOCK_RATE;
const toMinutes=seconds=>seconds*CLOCK_RATE;
const PLAN=ROOM.plan,K=JSON.parse(JSON.stringify(ROOM.kitchen)),D=ROOM.dining,A=ROOM.anchors;
for(const k of ['oven','fridge','counter','sink','hob','pastry','runner','bar'])K[k][0]+=PLAN.kitchenX;
for(const k of ['tile','pantry'])for(const n of [0,1])K[k][n]+=PLAN.kitchenX;
for(const k of ['prep','dishes','stools'])for(const p of K[k])p[0]+=PLAN.kitchenX;
const bathX=x=>x+PLAN.washX,sofaZ=z=>z+PLAN.livingZ,tableTopZ=A.atelier[2];
const [tableX,tableZ]=D.table,chairZ=tableZ+D.seatOffset;
let floorAt=()=>.038;
let ballHome={x:ROOM.ball.x,z:ROOM.ball.z};
function setBallHome(spot){ballHome={x:spot.x,z:spot.z}}
function groundBall(at=ballHome) {
  return {x:at.x,y:floorAt(at.x,at.z)+ROOM.ball.radius,z:at.z,roll:0,show:1};
}
const pos = (x,z,r=0,on='floor') => ({x,z,r,on});
const signOf = i => i ? 1 : -1;
const stations = {
  art: [-1,1].map(s=>pos(A.atelier[0]+s*.573,tableTopZ-1.049,-.039*s)),
  chores: [pos(.14,2.06,.24),pos(5.95,sofaZ(1.27),.04,'sofa')],
  garden: [pos(-7.126,3.119,.189),pos(-8.444,0.657,-1.64)],
  swap: [pos(-8.65,-5.79,-1.39),pos(-7.977,-4.023,.78)],
  rinseBai: [pos(-9.15,-5.97,.25),pos(-7.46,-5.45,PI)],
  surprise: [pos(.32,2.75,1.19),pos(2.04,2.75,-1.19)],
  pillow: [pos(5.92,-4.75,0,'bed'), pos(7.18,-4.75,0,'bed')],
  edge: [pos(5.92,-3.92,.06,'edge'), pos(7.18,-3.92,-.06,'edge')],
  bath: [pos(-7.45,-5.48,PI),pos(-8.95,-5.53,PI-.22)],
  rinse: [pos(-7.46,-5.45,PI),pos(-9.15,-5.97,.25)],
  drain: [pos(-7.48,-5.46,PI),pos(-8.104,-4.067,1.65)],
  prep: K.prep.map(([x,z],i)=>pos(x,z,PI+(i?0:.12))),
  table: [-1,1].map(s=>pos(tableX+s*D.side,tableZ+.23,-PI/2*s)),
  seat: [-1,1].map(s=>pos(tableX+s*D.places,chairZ,PI+.09*s,'chair')),
  dishes: K.dishes.map(([x,z])=>pos(x,z,PI)),
  pastries: [-1,1].map(s=>pos(K.pastry[0]+s*.59,K.pastry[1]+1.239,PI+.121*s)),
  breakfastBar: K.stools.map(([x,z],i)=>pos(x,z,PI+signOf(i)*.09,'stool')),
  idle: [pos(.532,2.673,.33),pos(2.045,2.634,-.36)],
  sun: [pos(-2.132,3.73,.244),pos(-.925,3.946,-.238)],
  foyer: [pos(-8.012,2.59,-.89),pos(-6.853,2.68,-1.223)],
  nook: [pos(.776,9.423,.041,'nook'),pos(2.007,9.423,-.061,'nook')],
  couch: [pos(5.58,sofaZ(1.25),.10,'sofa'),pos(6.72,sofaZ(1.25),-.10,'sofa')],
  observatory:[pos(4.357,7.417,-.584),pos(6.525,8.622,-1.178)],
  close: [pos(.71,2.85,.21),pos(1.78,2.85,-.21)],
  dance: [pos(.24,2.56,.26),pos(2.17,2.67,-.10)],
  ball: [pos(.15,2.62,.73),pos(2.56,2.62,-.64)],
  run: [pos(-.91,2.98,.06),pos(3.01,2.98,PI-.08)],
  hello: [pos(-.27,2.35,PI/2),pos(.91,2.35,-PI/2)],
  rest: [pos(.54,2.8,.15,'mat'),pos(1.69,2.8,-.19,'mat')]
};

for(const k of ['swap','rinseBai','bath','rinse','drain'])for(const p of stations[k])p.x=bathX(p.x);
// 已含半个身宽的家具轮廓。保留床尾与沙发靠背之间的通路。
// 起身、越过椅沿和上床是单独的接触动作，只有脚落地后才参与寻路。
const originalWalls = [
  [-.45,-.27,-7,-2.42],[-.36,.837,-2.61,-2.36],[2.5,3.05,-2.61,-2.36],
  [2.955,3.15,-7,-.42],[3.001,3.671,-.606,-.368],[6.055,10,-.606,-.368],
  [6.05,6.72,-.816,-.604],[-.092,.716,-2.87,-2.558],[-.36,.674,-4.599,-4.496],
  [-10,-6.501,4.711,4.977],[-4.302,-3.131,4.711,4.977],[-3.281,-3.075,4.745,10.6],
  [-3.112,-.368,7.199,7.454]
];
const fixedBlocks = [
  [-.932,.19,-7.5,-1.897],[-.86,1.29,-3.037,-1.883],
  [-.86,1.244,-5.123,-2.397],[2.144,3.611,-3.01,-1.897],
  [K.pastry[0]-1.683,K.pastry[0]+1.683,K.pastry[1]-1.099,K.pastry[1]+1.125],
  [K.bar[0]-.5*K.barWidth-.51,K.bar[0]+.5*K.barWidth+.509,K.bar[1]-.5*K.barDepth-.51,K.stools[0][1]+.845],
  [-10.38,K.fridge[0]+.976,-7.5,K.fridge[1]+1.212],
  [K.fridge[0]+.95,-.217,-7.5,K.counter[1]+.968],
  [2.47,3.628,-7.5,.106],[3.55,4.11,-1.073,.109],[5.614,10.5,-1.075,.1],
  [4.336,8.766,-7.5,-2.214],[8.39,10.5,-7.5,-2.495],[6.916,10.5,-2.102,-.305],
  [3.856,8.994,1.218,3.731],[5.546,10.5,-.506,.962],
  [tableX-1.582,tableX+1.58,tableZ-1.219,tableZ+1.845],[-10.25,-8.644,-1.488,1.963],
  [-8.268,-6.957,-1.406,1.922],[-10.5,-7.264,3.321,4.789],
  [-7.826,-6.355,3.251,4.819],[-4.614,-2.42,3.734,5.167],
  [4.737,7.792,4.106,6.241],[4.065,6.039,5.159,7.164],[6.92,9.004,4.056,6.046],
  [8.582,10,3.511,6.583],[3.004,4.847,8.796,11.117],
  [1.577,3.641,5.195,6.985],
  // Studio portal [-6.02,-4.786], six places on the north wall, clay island.
  [-10.5,-6.019,4.215,5.449],[-4.78,-2.53,4.215,5.446],[-3.775,-2.563,4.167,11.172],
  [-10.5,-6.362,4.71,6.098],[-8.547,-4.972,6.825,8.843],
  [-10.5,-8.764,7.568,9.861],[-8.611,-2.935,9.057,11.172],[-4.514,-3.011,5.448,7.928],
  // The short map rail ends before the open route into the window garden.
  [-3.61,.129,6.701,7.922],[-3.61,3.973,8.338,11.12],
  [5.914,8.713,6.407,8.109]
];
const blocks=[...fixedBlocks];
const rooms=[{id:'home',floor:ROOM.floor,walk:[-9.388,9.388,-6.07,10.054]}];
let portals=[],extensionSolids=[];
const inside = (p,b) => p.x>b[0]+1e-6 && p.x<b[1]-1e-6 && p.z>b[2]+1e-6 && p.z<b[3]-1e-6;
function includesPoint(b,p,margin=0){
  return p.x>=b[0]+margin-1e-6&&p.x<=b[1]-margin+1e-6&&p.z>=b[2]+margin-1e-6&&p.z<=b[3]-margin+1e-6;
}
function isWalkable(p){
  return (rooms.some(r=>includesPoint(r.walk,p))||portals.some(b=>includesPoint(b,p)))&&!blocks.some(b=>inside(p,b));
}
function covered(a,b){
  if(rooms.some(r=>includesPoint(r.walk,a)&&includesPoint(r.walk,b)))return true;
  // Clip the segment to each accessible rectangle. Only continuous coverage
  // through a registered doorway permits travel between rooms.
  const bits=[];
  for(const m of [...rooms.map(r=>r.walk),...portals]){
    let lo=0,hi=1;
    for(const [v,w,l,h] of [[a.x,b.x,m[0],m[1]],[a.z,b.z,m[2],m[3]]]){
      if(abs(v-w)<1e-8){if(v<l-1e-6||v>h+1e-6)hi=-1}
      else {
        const s=(l-v)/(w-v),e=(h-v)/(w-v);
        lo=max(lo,min(s,e));hi=min(hi,max(s,e));
      }
    }
    if(hi>=lo-1e-6)bits.push([lo,hi]);
  }
  bits.sort((a,b)=>a[0]-b[0]);
  let last=0;
  for(const [l,h] of bits){if(l>last+1e-6)break;last=max(h,last)}
  return last>=1-1e-6;
}
function clearPath(a,b) {
  if(rooms.length>1&&!covered(a,b))return false;
  const x=a.x,z=a.z,dx=b.x-x,dz=b.z-z;
  // Clip against the same open rectangles without allocating two arrays
  // per obstacle. This loop runs for every prospective approach to a toy.
  for(let j=0;j<blocks.length;j++){
    const rect=blocks[j];
    let lo=0, hi=1;
    if(abs(dx)<1e-7){
      if(x<=rect[0]+1e-6||x>=rect[1]-1e-6)continue;
    }else{
      const p=(rect[0]+1e-6-x)/dx,q=(rect[1]-1e-6-x)/dx;
      lo=max(0,min(p,q));hi=min(1,max(p,q));
      if(lo>=hi-1e-6)continue;
    }
    if(abs(dz)<1e-7){
      if(z<=rect[2]+1e-6||z>=rect[3]-1e-6)continue;
    }else{
      const p=(rect[2]+1e-6-z)/dz,q=(rect[3]-1e-6-z)/dz;
      lo=max(lo,min(p,q));hi=min(hi,max(p,q));
    }
    if (lo<hi-1e-6) return false;
  }
  return true;
}
let corners=[],graph=[],reachable=[];
function rebuildGraph(){
  corners=[...blocks,...portals].flatMap(([x0,x1,z0,z1])=>[
    pos(x0,z0),pos(x0,z1),pos(x1,z0),pos(x1,z1)
  ]).filter(isWalkable);
  graph=corners.map(p=>corners.map(q=>clearPath(p,q)?dist(p,q):Infinity));
  const center=stations.idle[0];
  const visited=new Set(),queue=[];
  for(let i=0;i<corners.length;i++)if(clearPath(center,corners[i])){visited.add(i);queue.push(i)}
  for(const n of queue)for(let j=0;j<corners.length;j++){
    if(!visited.has(j)&&Number.isFinite(graph[n][j])){visited.add(j);queue.push(j)}
  }
  reachable=[center,...queue.map(i=>corners[i])];
}
rebuildGraph();
function canApproach(p){
  return isWalkable(p)&&reachable.some(c=>clearPath(c,p));
}
function walkPath(a,b) {
  if (clearPath(a,b)) return [a,b];
  const points = [...corners,a,b], start=corners.length, end=start+1;
  const cost=points.map(()=>Infinity), via=[], used=[];
  cost[start]=0;
  for (;;) {
    let v=-1;
    for (let j=0;j<points.length;j++) if(!used[j] && cost[j]<(v<0?Infinity:cost[v])) v=j;
    if (v===end) break;
    if (v===-1) throw Error('通道不连通 '+JSON.stringify([a,b]));
    used[v]=true;
    for(let j=0;j<points.length;j++) {
      if(used[j]) continue;
      const w = v<start && j<start ? graph[v][j] :
        clearPath(points[v],points[j]) ? dist(points[v],points[j]) : Infinity;
      if(cost[v]+w<cost[j]) {cost[j]=cost[v]+w; via[j]=v;}
    }
  }
  const result=[b];
  for (let j=end;j!==start;) result.unshift(points[j=via[j]]);
  return result;
}
function gate(p) {
  switch(p.on) {
    case 'starloft':return loftGate(p);
    case 'bed': case 'edge': return pos(p.x,-2.136);
    case 'sofa': return pos(p.x,sofaZ(2.42));
    case 'nook': return pos(p.x,8.143);
    case 'chair': return pos(tableX+(p.x<tableX?-1:1)*D.side,chairZ,p.r);
    case 'stool': return pos(p.x,K.stools[0][1]+.999,p.r);
    case 'mat': return pos(p.x,p.z,p.r);
    default: return p;
  }
}
function atRest(p) {
  if(p.partial!=null)return mount({...p,partial:null},p.partial);
  const seat = +(p.on!=='floor' && p.on!=='bed' && p.on!=='starloft');
  const sleep = +(p.on==='bed');
  const y = ({bed:1.112,edge:.535,chair:.369,sofa:.335,nook:.741,stool:.606,mat:-.078,starloft:3.271})[p.on]??0;
  return {...p,seat,sleep,y,hop:0,move:0,steps:0};
}
function between(a,b,t) {
  const out={...b,r:turn(a.r,b.r,t)};
  for(const key of ['x','z','seat','sleep','y','move','hop','steps']) out[key]=mix(a[key],b[key],t);
  return out;
}
function mount(p,t) {
  const spot=p.partial!=null?{...p,partial:null}:p;
  const val=mountPose(spot,t);
  // Remember the actual fraction of a climb for an interrupt or a return.
  if(t>0&&t<1&&spot.on!=='floor')val.mount={spot,partial:t};
  if(t===0)return atRest(gate(spot));
  if(t===1)return atRest(spot);
  return val;
}
function mountPose(p,t) {
  if(p.on==='starloft')return climbingFrame(p,t);
  const raw=atRest(gate(p)), dest=atRest(p);
  if(p.on==='floor') return dest;
  if(p.on==='bed' || p.on==='edge') {
    const sitting=atRest(pos(p.x,-3.92,0,'edge'));
    const s=p.on==='edge'?t:min(t/.58,1);
    const val=between(raw,sitting,smooth(s));
    val.y=mix(0,.535,ramp(s,.04,.73))+.46*sin(s*PI);
    val.seat=ramp(s,.49,.96);
    val.hop=sin(s*PI);
    if (p.on==='bed' && t>.58) {
      // 围绕臀部转身躺平，后脑最后落在枕头上。
      const k=ramp(t,.58,1);
      val.sleep=k; val.seat=1-k;
      val.z=mix(sitting.z,dest.z,k)+.13*sin(k*PI);
      val.y=mix(sitting.y,dest.y,k)+.045*sin(k*PI);
    }
    return val;
  }
  const val=between(raw,dest,smooth(t));
  if(p.on!=='mat') {
    val.hop=sin(PI*t); val.y+=.38*val.hop;
    val.seat=ramp(t,.38,.93);
  }
  return val;
}
const mountTime = p => ({bed:2.42,edge:1.4,chair:.93,sofa:1.05,nook:1.24,stool:1.02,mat:.7,starloft:7.7})[p.on]||0;
function pathPoint(plan,d) {
  const {points,lens}=plan;
  for(let n=1;n<points.length;n++) {
    if(d<=lens[n] || n===points.length-1) {
      const a=points[n-1], b=points[n], t=clamp((d-lens[n-1])/max(.00001,lens[n]-lens[n-1]));
      return pos(mix(a.x,b.x,t),mix(a.z,b.z,t));
    }
  }
  return points[0];
}
function trip(from,to,via=null) {
  const a=gate(from), b=gate(to);
  const same=dist(from,to)<.001 && from.on===to.on && from.partial===to.partial && abs(turn(0,from.r-to.r,1))<.015;
  const bedTurn=from.partial==null&&to.partial==null&&((from.on==='bed' && to.on==='edge') || (from.on==='edge' && to.on==='bed'));
  const points=via?[...walkPath(a,via).slice(0,-1),...walkPath(via,b)]:walkPath(a,b), lens=[0];
  for(let k=1;k<points.length;k++) lens.push(lens[k-1]+dist(points[k-1],points[k]));
  const len=lens[lens.length-1], out=mountTime(from)*(from.partial??1), into=mountTime(to)*(to.partial??1);
  const walk=len>.001?len/1.77+.6:abs(a.r-b.r)>.1?.47:0;
  return {from,to,a,b,points,lens,len,out,into,walk,same,bedTurn,
    total:same?0:bedTurn?1.35:out+walk+into,delay:0};
}
function travel(plan,elapsed,centerOnly=false) {
  const {from,to,a,b,len,out,into,walk,total,delay}=plan;
  const t=elapsed-delay;
  if(total===0||t>=total)return atRest(to);
  if(t<0) return atRest(from);
  if(plan.bedTurn) return mount(from.on==='bed'?from:to,.58+.42*(from.on==='bed'?1-t/total:t/total));
  if(t<out){
    const climbing=mount(from,(from.partial??1)*(1-t/out));
    if(from.on==='starloft'){
      const turnDown=bell(t/out,0,.103,.901,1);
      climbing.r+=PI*turnDown;
      if(climbing.treads){
        // Pivot over a moving pair of support centres instead of reversing
        // the foot array halfway through a turn. On the steps each leg
        // still follows the descending tread, with the correct height.
        const pads=climbing.treads;
        const x=(pads[0].x+pads[1].x)*.5,z=(pads[0].z+pads[1].z)*.5;
        const arc=PI*turnDown,dx=cos(arc),dz=sin(arc);
        climbing.treads=pads.map((pad,i)=>{
          const other=pads[i^1],r=pad.x-x,s=pad.z-z;
          return {...pad,x:x+r*dx+s*dz,z:z+s*dx-r*dz,
            yaw:turn(pad.yaw,other.yaw,turnDown)+arc,
            swing:mix(pad.swing,other.swing,turnDown),lift:mix(pad.lift,other.lift,turnDown),
            plane:mix(pad.plane,other.plane,turnDown),planted:turnDown<.01?pad.planted:turnDown>.99&&other.planted};
        });
      }
    }
    return climbing;
  }
  if(t>=out+walk) return mount(to,(to.partial??1)*(t-out-walk)/max(.00001,into));
  if(len<.001) return between(atRest(a),atRest(b),smooth((t-out)/walk));
  const u=(t-out)/walk, edge=min(.22,.31/walk);
  const speed=smooth((plan.rolling?1-u:min(u,1-u))/edge);
  const fraction=plan.rolling?(u<1-edge?u:1-edge*.5-(1-u)**2/(2*edge))/(1-edge*.5):(u<edge ? u*u/(2*edge) : u>1-edge ? 1-edge-(1-u)**2/(2*edge) : u-edge*.5)/(1-edge);
  const d=clamp(fraction)*len;
  // Timing trials need only exact XYZ. Keep full mount/step solutions for
  // every live pose and every transition off the floor.
  const where=pathPoint(plan,d);
  if(centerOnly){where.y=0;return where}
  const p=atRest(where), ahead=pathPoint(plan,d+.23), back=pathPoint(plan,d-.16);
  const yaw=atan2(ahead.x-back.x,ahead.z-back.z);
  // Sidestep shorter transfers instead of rotating through a nearly full
  // circle on the last stride before a chair. Keep a continuous heading.
  const rotateEdge=min(.47,.562/walk);
  const sideStep=1-ramp(len,.961,2.313);
  const direct=turn(a.r,b.r,smooth(u));
  const tangent=turn(turn(a.r,yaw,ramp(u,0,rotateEdge)),b.r,ramp(u,1-rotateEdge,1));
  const drift=turn(0,yaw-direct,1);
  p.r=sideStep>.001?direct+sin(drift)*(1-sideStep)*bell(u,0,rotateEdge,1-rotateEdge,1):tangent;
  const carry=plan.stepsOffset||0;
  p.move=speed;p.steps=d*8.85+carry;
  // Lock each foot in world space for its support half, then arc to the
  // next landing. The feet follow the path through a corner, not the chest.
  const pace=PI/8.85;
  if(speed>.001)p.treads=[0,1].map(k=>{
    const phase=wrap(d/pace+carry/PI-k,2),left=d-pace*phase;
    const swing=smooth(phase-1);
    const planted=phase<=1;
    function toe(s){
      s=clamp(s,0,len);
      const at=pathPoint(plan,s),forward=pathPoint(plan,s+.159),rear=pathPoint(plan,s-.151);
      const tangent=atan2(forward.x-rear.x,forward.z-rear.z);
      const pivot=turn(a.r,b.r,smooth(s/max(.001,len)));
      const yaw=sideStep>.001?pivot+sin(tangent-pivot)*(1-sideStep)*bell(s/len,0,rotateEdge,1-rotateEdge,1):tangent;
      return {x:at.x+.226*signOf(k)*cos(yaw)+.054*sin(yaw),
        z:at.z-.226*signOf(k)*sin(yaw)+.054*cos(yaw),yaw};
    }
    const prev=toe(left+pace*.5),next=toe(left+pace*2.5);
    const arc=sin(PI*swing);
    return {x:mix(prev.x,next.x,swing),z:mix(prev.z,next.z,swing),
      yaw:turn(prev.yaw,next.yaw,swing),lift:.085*arc*speed,swing:arc,planted};
  });
  p.anticipate=plan.rolling?0:bell(u,0,edge*.37,edge*.8,edge*1.78);
  p.brake=bell(u,1-2.04*edge,1-.98*edge,1-edge*.45,1);
  p.veer=turn(0,atan2(ahead.x-p.x,ahead.z-p.z)-yaw,1)*speed*(1-sideStep);
  p.lookAhead=sin(yaw-p.r)*speed*(1-sideStep*.714);
  return p;
}
// 两条路径共用一个窄门时，预先比较不同让行次序和错峰时间。
function routePair(from,to) {
  const paths=[trip(from[0],to[0]),trip(from[1],to[1])];
  // The west plant is just beside a one-body gap between the dining table
  // and boot bench. If front and back positions have to swap, use a clear
  // patch of the rug to change order *before* entering the narrow passage.
  const gardenAt=p=>dist(p[0],stations.garden[0])<.016&&dist(p[1],stations.garden[1])<.016;
  const headingWest=gardenAt(to),headingEast=gardenAt(from);
  if((headingWest||headingEast)&&paths.every(p=>p.len>4.1)){
    const pocket=pos(1.224,4.796);
    const endPair=headingWest?from:to;
    if(endPair.every(p=>p.x>-2.81&&p.z<4.407)&&canApproach(pocket)){
      const a=trip(from[0],to[0],pocket),b=paths[1];
      let best=99;
      for(const [via,first] of [[false,paths[0]],[true,a]]){
        for(const dt of [0,.241,-.241,.531,-.531,.838,-.838,1.276,-1.276,1.79,-1.79,2.41,-2.41,3.161,-3.161]){
          const length=max(first.total+max(0,dt),b.total+max(0,-dt));
          let score=abs(dt)*.041+length*.076;
          for(let t=.021;t<length&&score<best;t+=.089){
            const gap=dist(travel(first,t-max(0,dt),true),travel(b,t-max(0,-dt),true));
            score+=max(0,1.147-gap)**2*8;
          }
          if(score<best){best=score;paths.pocket={via,dt,length}}
        }
      }
      if(paths.pocket){
        const {via,dt,length}=paths.pocket;
        if(via)paths[0]=a;
        paths[0].delay=max(0,dt);b.delay=max(0,-dt);paths.duration=length;
        return paths;
      }
    }
  }
  if(paths[0].total && paths[1].total) {
    let best=Infinity, offset=0;
    for(const delta of [0,-.59,.59,-1.12,1.12,-1.84,1.84,-2.6,2.6,-3.25,3.25]) {
      paths[0].delay=max(0,delta); paths[1].delay=max(0,-delta);
      const limit=max(...paths.map(p=>p.total+p.delay));
      let penalty=abs(delta)*.038;
      for(let t=.08;t<limit;t+=.16) {
        const d=dist(travel(paths[0],t,true),travel(paths[1],t,true));
        if(d<1.07) penalty+=(1.07-d)**2*12;
        if(penalty>=best) break;
      }
      if(penalty<best) { best=penalty; offset=delta; }
      if(best<.001) break;
    }
    paths[0].delay=max(0,offset); paths[1].delay=max(0,-offset);
  }
  // 让先醒的一只和先盖好被子的一只错开半拍。
  if(paths.every(p=>p.bedTurn)) paths[to[0].on==='bed'?0:1].delay=.47;
  paths.duration=max(...paths.map(p=>p.total+p.delay));
  return paths;
}
function walkTogether(paths,t) {
  const pair=paths.map(p=>travel(p,t));
  const [a,b]=pair;
  const d=dist(a,b);
  if(d<1.035 && (a.move || b.move)) {
    const vx=d<.01?1:(b.x-a.x)/d, vz=d<.01?0:(b.z-a.z)/d;
    const push=1.035-d;
    for(const i of [0,1]) {
      const p=pair[i], step=signOf(i)*push*p.move/(a.move+b.move);
      const q=pos(p.x+vx*step,p.z+vz*step);
      if(!p.stair&&clearPath(p,q) && isWalkable(q)) {
        p.x=q.x; p.z=q.z;
      }
    }
  }
  for(const [i,p] of pair.entries()){
    const other=pair[1-i];
    if(p.move>.05||other.move>.05){
      const bearing=atan2(other.x-p.x,other.z-p.z);
      p.waitLook=sin(bearing-p.r)*.79*(1-p.move*.77)*ramp(other.move,0,.853);
    }
  }
  return pair;
}

function houseBounds(){
  const f=rooms.map(r=>r.floor);
  return [min(...f.map(b=>b[0])),max(...f.map(b=>b[1])),min(...f.map(b=>b[2])),max(...f.map(b=>b[3]))];
}
