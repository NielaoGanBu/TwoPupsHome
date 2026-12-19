// Columns 1–4 are the placement footprint. Low furniture also carries the
// collision height and, for fabric surfaces, the finish. Split assemblies
// (bench/back, tabletop/cups etc.) have extra upper parts in rolling.js.
const defaultSolidFootprints=[
  [-9.85,-.474,-7,-5.693],[1.529,2.863,-7,-5.958,1.48],[-.36,.665,-3.72,-2.843,1.156],
  [-9.538,-6.861,4.878,5.581],[-8.046,-5.484,7.328,8.339,.633],[-9.979,-9.232,8.093,9.282,.92],
  [-8.121,-3.318,9.548,10.597],[-3.984,-3.227,5.941,7.394,1.24],[-7.36,-6.778,3.721,4.68],
  [-7.792,-7.38,-.896,1.416],[-9.547,-7.791,3.823,4.824,1.19],[-4.145,-2.905,3.951,4.698,.775],
  [-3.082,-.095,9.001,10.22,1.26],[-2.05,-1.178,8.43,9.209,.487,'cloth'],[-.287,3.46,9.011,10.225,1.337,'cloth'],
  [3.628,4.464,9.187,10.083,1.59],[6.395,8.193,6.96,7.535,1.681],[7.26,9.593,-1.842,-.789,.56,'cloth'],
  [K.pastry[0]-1.17,K.pastry[0]+1.17,K.pastry[1]-.603,K.pastry[1]+.657,1.057],
  [K.bar[0]-K.barWidth*.5,K.bar[0]+K.barWidth*.5,K.bar[1]-K.barDepth*.5,K.bar[1]+K.barDepth*.5,1.153],
  ...K.stools.map(([x,z])=>[x-.347,x+.347,z-.347,z+.347,.801,'cloth']),
  [tableX-1.234,tableX+1.234,tableZ-.747,tableZ+.747,.896],
  ...stations.seat.map(p=>[p.x-.445,p.x+.445,p.z-.419,p.z+.472,.551,'cloth']),
  [4.849,8.251,-6.611,-2.739,.69,'cloth'],[4.1,4.917,-6.47,-5.666,1.39],[8.187,8.997,-6.477,-5.654,1.53],[8.84,10,-6.667,-3.16],
  [4.367,7.963,1.62,3.227,.503,'cloth'],[6.049,9.891,-.349,.582,1.056],[8.092,8.743,2.415,3.075],
  [5.214,7.277,4.579,5.778,.678],[4.542,5.569,5.643,6.68,.493,'cloth'],[7.437,8.51,4.514,5.587,.493,'cloth'],
  [9.057,9.905,3.92,6.11],[2.074,3.126,5.73,6.77,.85,'cloth'],[-10,-9.087,-1.043,1.528,1.627],
  [-9.58,-8.813,1.782,2.371,.225],[-9.696,-8.817,3.147,3.816,.225]
];
let floorSolids=defaultSolidFootprints;
const ballRadius=ROOM.ball.radius;
function ballArea(p){
  if(!Number.isFinite(p.x+p.z))return '';
  const room=rooms.find(r=>includesPoint(r.floor,p,ballRadius+.01));
  if(!room)return '';
  if(room.id!=='home')return room.label;
  if(p.z>4.84&&p.x< -3.18)return '创意工作室';
  if(p.z>7.324)return p.x>4.493?'玻璃暖房':'南窗书廊';
  if(p.z< -2.47&&p.x>-.36&&p.x<3.052)return '浴室';
  if(p.z< -.491&&p.x>3.032)return '卧室';
  if(p.z<K.tile[3]&&p.x< -.36)return '厨房';
  if(p.x< -7.72)return '玄关';
  if(p.x< -.205&&p.z>=4.701)return '南窗';
  if(p.x< -2.251)return '餐厅';
  return '客厅';
}
function hitsFootprint(p,b,r=ballRadius+.014){
  if(p.x<b[0]-r||p.x>b[1]+r||p.z<b[2]-r||p.z>b[3]+r)return false;
  return hypot(p.x-clamp(p.x,b[0],b[1]),p.z-clamp(p.z,b[2],b[3]))<r;
}
function validBall(p){
  const area=ballArea(p);
  if(!area)return '屋子外面';
  if(p.x< -10&&p.x> -12.21&&p.z>1.675&&p.z<4.107&&hypot(p.x+10.228,p.z-3.632)<1.996)return '给入户门留点位置';
  if(originalWalls.some(b=>hitsFootprint(p,b)))return '这里有墙';
  if(floorSolids.some(b=>hitsFootprint(p,b))||extensionSolids.some(b=>hitsFootprint(p,b)))return '这里有家具';
  return '';
}
function rollingSpace(a,b){
  const n=Math.ceil(dist(a,b)/.121);
  for(let i=0;i<=n;i++){
    const k=i/max(1,n);
    if(validBall({x:mix(a.x,b.x,k),z:mix(a.z,b.z,k)}))return false;
  }
  return true;
}
function groundStage(spot=ballHome,prefer=0,sniff=false,checkOnly=false){
  // Search a fan of paired stances, with room to bend at the edge of a rug.
  // The first nose is always within a little more than half a unit of the toy.
  const widths=sniff?[1.464,1.284]:[2.604,2.321,1.994,1.661,1.364];
  let best=null,bestCost=Infinity;
  for(const width of widths){
    for(let step=0;step<32;step++){
      const a=PI/16*(step%2?-(step+1)/2:step/2),dx=cos(a),dz=sin(a);
      for(const owner of [prefer,1-prefer]){
        const dir=owner?-1:1;
        const offset=sniff?.645:.504;
        const d=sniff?.438:.306;
        const cost=abs(a)*.484+(owner!==prefer?.143:0)+(widths[0]-width)*1.42;
        if(cost>=bestCost)continue;
        const spots=[0,1].map(i=>{
          const h=((i===owner?0:width)-offset)*dir;
          const p=pos(spot.x+h*dx+dz*d,spot.z+h*dz-dx*d,-a-signOf(i)*.817);
          if(sniff)p.r=atan2(spot.x-p.x,spot.z-p.z)*.89;
          return p;
        });
        if(!spots.every(isWalkable)||!clearPath(...spots)||!canApproach(spots[0]))continue;
        const end={x:spot.x+(width-offset*2)*dx*dir,z:spot.z+(width-offset*2)*dz*dir};
        if(!rollingSpace(spot,end))continue;
        // A green placement ring needs proof of a legal pair, not its best
        // choreography. Real chase planning always ranks every candidate.
        if(checkOnly)return true;
        bestCost=cost;best={spots,owner,angle:a,compact:width<1.89,spot:{...spot}};
      }
    }
    if(best&&bestCost<.77)break;
  }
  if(best)return best;
  // An alcove can fit the ball without enough width for a throw. Find an
  // unobstructed sniff and a second waiting point on the same side of the wall.
  const near=[];
  for(const len of [.557,.707,.926,1.212,1.591,1.967,2.303,2.767,3.327]){
    for(let j=0;j<24;j++){
      const a=TAU*j/24,p=pos(spot.x+sin(a)*len,spot.z+cos(a)*len,a+PI);
      if(!isWalkable(p)||!rollingSpace(spot,p)||!canApproach(p))continue;
      const first=near.find(q=>dist(p,q)>1.119&&clearPath(p,q));
      if(first)return {spots:prefer?[p,first]:[first,p],owner:prefer,angle:0,
        compact:true,quiet:true,spot:{...spot}};
      near.push(p);
    }
  }
  return null;
}
function reachableBallStage(spot,prefer=0,sniff=false){
  const regular=groundStage(spot,prefer,sniff);
  if(regular)return regular;
  // A free ball may roll into a narrow corner or stop on a sill that is
  // deliberately not a drop zone. Approach from the same side and inspect
  // it there. Never teleport it (or a dog) to the last green drop ring.
  const choices=[];
  for(const gap of [.608,.789,1.039,1.386,1.806,2.271,2.713,3.317]){
    for(let i=0;i<24;i++){
      const a=i*TAU/24,p=pos(spot.x+sin(a)*gap,spot.z+cos(a)*gap,a+PI);
      if(!canApproach(p))continue;
      let ok=true;
      for(let s=.11;s<gap;s+=.114){
        if(!floorInside({x:spot.x+sin(a)*s,z:spot.z+cos(a)*s})){ok=false;break}
      }
      if(!ok)continue;
      const first=choices.find(t=>dist(t,p)>1.123&&clearPath(t,p));
      if(first)return {spots:prefer?[p,first]:[first,p],owner:prefer,angle:0,spot:{...spot},quiet:true,compact:true};
      choices.push(p);
    }
  }
  // A custom extension can create a non-walkable pocket. Wait at the
  // nearest two walkable nodes and leave the actual ball where it is.
  const list=reachable.slice().sort((a,b)=>dist(a,spot)-dist(b,spot));
  const first=list[0],second=list.find(q=>dist(q,first)>1.126&&clearPath(first,q))||stations.idle[1];
  const spots=[first,second].map(p=>pos(p.x,p.z,atan2(spot.x-p.x,spot.z-p.z)));
  return {spots,owner:0,angle:0,spot:{...spot},quiet:true,compact:true};
}
function tossBetween(pair,a,b,u,duration,v,ball,aim){
  const stage=v.ballStage;
  if(!stage)return;
  const span=max(3.5,duration),elapsed=span*u;
  const owner=stage.owner,short=stage.compact;
  const pickup=min(1.45,span*.209),putBack=span-pickup;
  const carry=bell(elapsed,.21,pickup,putBack,span-.21);
  // Every exchange has an even number of throws, ending where it began.
  const count=2*max(1,Math.round((span-2*pickup)/(short?2.69:3.46)));
  const phase=count*clamp((elapsed-pickup)/(span-2*pickup));
  const j=min(count-1,floor(phase)),s=phase-j;
  const first=(j+owner)%2,k=ramp(s,.154,.864);
  const dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz);
  const ax=dx/len,az=dz/len,side=first?1-k:k;
  const prep=bell(elapsed,0,pickup*.446,pickup*.59,pickup*1.37)+bell(elapsed,putBack-.264,span-.551,span-.32,span);
  const bounce=!short&&(j+v.style)%3===1;
  const w=bell(u,0,.045,.956,1);
  for(let i=0;i<2;i++){
    const p=pair[i],thrower=i===first;
    p.throwing=thrower;
    p.scoop=i===owner?prep:0;
    p.anticipation=thrower?bell(s,0,.071,.151,.287):bell(s,.384,.692,.856,.997);
    p.hit=w*(thrower?1-ramp(s,.164,.358):ramp(s,.657,.861));
    const lean=(thrower?.075:.109)*p.hit*(1-p.scoop);
    p.x-=signOf(i)*ax*lean;p.z-=signOf(i)*az*lean;
    p.r=turn(p.r,atan2(-signOf(i)*ax,-signOf(i)*az),w*.146);
  }
  const lateral=(.306+sin(PI*k)*(short?.044:.087+.09*aim))*(stage.flipped?-1:1);
  const x=mix(pair[0].x+.504*ax,pair[1].x-.504*ax,side)-az*lateral;
  const z=mix(pair[0].z+.504*az,pair[1].z-.504*az,side)+ax*lateral;
  const floorY=floorAt(x,z)+ballRadius;
  const q=k<.542?k/.542:(1-k)/.458;
  const arch=bounce?mix(.668,floorY,q)+.297*4*q*(1-q):.668+(short?.266:.527+v.accent*.337)*4*k*(1-k);
  ball.x=mix(ball.x,x,carry);ball.z=mix(ball.z,z,carry);
  ball.y=max(floorY,mix(ball.y,arch,carry));
  ball.roll=TAU*(j+k)+.364*sin(PI*carry);
  ball.air=carry;ball.bounce=bounce;ball.owner=owner;
}
function sniffBall(pair,u,v,ball){
  const w=bell(u,0,.149,.841,1);
  for(let i=0;i<2;i++){
    const p=pair[i],d=dist(p,ball);
    const delay=i===v.ballStage.owner?0:.305;
    p.invite=bell(u,.006+delay,.124+delay,.351+delay,.655+delay);
    p.scoop=p.invite*(d<.961?.848:.426);
    p.hit=p.invite*+(d<.864);
    p.r=turn(p.r,atan2(ball.x-p.x,ball.z-p.z),w*.704);
    p.attend=turn(0,atan2(ball.x-p.x,ball.z-p.z)-p.r,1);
  }
  const signal=bell(u,.184,.252,.308,.408)+bell(u,.505,.59,.664,.771);
  ball.roll=.674*signal;
  if(!v.ballStage.quiet)ball.y+=.055*signal;
}
