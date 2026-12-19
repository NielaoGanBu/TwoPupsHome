// One sphere serves the hand, floor, doorway and both pups. The committed
// centre and angular velocity outlive the gesture. Distances are GLB units.
const shellRadius=ballRadius+.001,ballGravity=11.52,ballInertia=.54;
const ballFinishes={
  // rolling resistance, viscous loss, kinetic friction, lively rebound, quiet rebound
  tile:  {roll:.79,drag:.27,slip:.33,elastic:.666,soft:.39},
  wood:  {roll:1.08,drag:.32,slip:.38,elastic:.606,soft:.33},
  rug:   {roll:1.73,drag:.41,slip:.54,elastic:.452,soft:.21},
  grass: {roll:2.58,drag:.48,slip:.63,elastic:.345,soft:.135},
  cloth: {roll:2.91,drag:.54,slip:.68,elastic:.281,soft:.085},
  wall:  {roll:1.05,drag:.3,slip:.19,elastic:.611,soft:.26},
  door:  {roll:1.06,drag:.3,slip:.21,elastic:.534,soft:.27},
  pup:   {roll:2.12,drag:.38,slip:.31,elastic:.398,soft:.17}
};
function floorFinish(x,z){
  if(x< -11.137)return 'grass';
  if(z>10.6)return 'tile';
  // Use the same top triangle that supports the ball, including the mats
  // on the kitchen and bathroom tiles. Headless route tests have no GLB.
  const layer=floorAt.finish?.(x,z);
  if(layer)return layer;
  if(((x-1.376)/2.633)**2+((z-2.8)/1.936)**2<1||
     ((x-6.23)/2.537)**2+((z-5.16)/1.76)**2<1||
     abs(x-tableX)<2.413&&abs(z-tableZ)<1.793||x< -8.22&&abs(z-2.76)<1.09)return 'rug';
  if(z< -2.37&&x<3.05||z>7.32&&x>3.33||z>4.83&&x< -3.18)return 'tile';
  return 'wood';
}
function groundGrip(p){return ballFinishes[floorFinish(p.x,p.z)].roll}
const raisedEdges=[
  [4.367,7.963,1.64,2.28,1.414,'cloth'], // sofa back, arms and two cushions
  [4.367,4.852,2.27,3.18,.936,'cloth'],[7.469,7.963,2.27,3.18,1.06,'cloth'],
  [4.849,8.251,-6.611,-5.3,1.316,'cloth'],[4.99,8.11,-5.3,-3.419,1.07,'cloth'],
  [6.054,6.718,-.136,.439,1.745],[7.09,9.79,-.331,.201,1.34],
  [5.794,6.673,4.843,5.479,1.021],[-2.854,-.921,-2.949,-2.358,1.65],
  [-9.082,-7.642,-3.419,-2.713,1.34],[-7.711,-6.09,7.709,8.251,1.085],
  [2.172,2.969,6.153,6.462,1.065,'cloth'],
  ...stations.seat.map(p=>[p.x-.412,p.x+.412,p.z+.318,p.z+.447,1.161]),
  [tableX-.151,tableX+.151,tableZ-.521,tableZ-.356,1.247]
];
let lastBorders=null,lastSolids=null;
function ballBorders(){
  if(lastSolids===extensionSolids)return lastBorders;
  const [l,r,n,s]=ROOM.floor,west=rooms.find(q=>q.floor[1]===l),south=rooms.find(q=>q.floor[2]===s);
  const b=[[l,r,n,n],[r,r,n,s]];
  if(west){
    const [a,,c,d]=west.floor;
    const z=ROOM.sockets.door.at[2],gap=ROOM.sockets.door.width/2-.074;
    b.push([l,l,n,z-gap],[l,l,z+gap,s],[a,a,c,d],[a,l,c,c],[a,l,d,d]);
  }else b.push([l,l,n,s]);
  if(south){
    const [a,h,,d]=south.floor;
    const x=ROOM.sockets.arcade.at[0],gap=PLAN.southDoor[1]/2-.081;
    b.push([l,x-gap,s,s],[x+gap,r,s,s],[a,a,s,d],[h,h,s,d],[a,h,d,d]);
  }else b.push([l,r,s,s]);
  lastSolids=extensionSolids;
  // A walker's hinge reservation is never a barrier to an airborne ball.
  lastBorders=[...b,...originalWalls,...floorSolids,...raisedEdges,...extensionSolids.filter(box=>!box.doorSweep)];
  return lastBorders;
}
function doorBox(x,z,yaw,box,low=0,high=3){
  return {x,z,c:cos(yaw),s:sin(yaw),box,low,high};
}
function doorOverlap(p,d,r=shellRadius){
  const y=p.y==null?0:p.y-clamp(p.y,d.low,d.high);
  if(abs(y)>=r)return false;
  const x=p.x-d.x,z=p.z-d.z;
  return hitsFootprint({x:x*d.c-z*d.s,z:x*d.s+z*d.c},d.box,sqrt(r*r-y*y));
}
function floorInside(p,doors){
  if(!rooms.some(t=>includesPoint(t.floor,p)))return false;
  const r=shellRadius-.0001;
  for(const b of ballBorders()){
    if(p.x<b[0]-r||p.x>b[1]+r||p.z<b[2]-r||p.z>b[3]+r)continue;
    const rise=p.y!=null&&b[4]?max(0,p.y-b[4]):0;
    if(rise<r&&hitsFootprint(p,b,sqrt(r*r-rise*rise)))return false;
  }
  if(doors)for(const d of doors)if(doorOverlap(p,d,r))return false;
  return true;
}
// The sphere may fly over a low pouf, land on a table and roll off its
// edge. For a planned pass, a high landing still requires a floor position.
function ballSupport(p){
  const ground=floorAt(p.x,p.z);
  let y=ground+ballRadius,finish=null;
  if(p.y>ballRadius+.083){
    const borders=ballBorders();
    for(const b of borders){
      const r=shellRadius;
      if(!b[4]||p.x<b[0]-r||p.x>b[1]+r||p.z<b[2]-r||p.z>b[3]+r)continue;
      let top=b[4]+r;
      const dx=p.x-clamp(p.x,b[0],b[1]),dz=p.z-clamp(p.z,b[2],b[3]);
      const overhang=dx*dx+dz*dz;
      if(overhang>1e-14){
        if(overhang>=r*r)continue;
        top=b[4]+sqrt(r*r-overhang);
        if(abs(p.y-top)>.00023)continue;
        // A rim narrower than a diameter beside a wall can support the
        // sphere on two opposing normals. A free rim must still let it fall.
        const m=sqrt(overhang);
        const braced=borders.some(other=>{
          if(other===b||other[4]<p.y)return false;
          const ux=p.x-clamp(p.x,other[0],other[1]),uz=p.z-clamp(p.z,other[2],other[3]);
          return ux*ux+uz*uz<(r+.00016)**2&&dx*ux+dz*uz<-.999*m*r;
        });
        if(!braced)continue;
        if(abs(p.y-top)<.000045)top=p.y;
      }
      if(top>y&&p.y>=top-.0001){y=top;finish=b[5]||'wood'}
    }
  }
  return {y,finish:finish||floorFinish(p.x,p.z)};
}
function spinAxis(q,ax,ay,az){
  const angle=sqrt(ax*ax+ay*ay+az*az);
  if(angle<1e-10)return;
  const k=sin(.5*angle)/angle,a=ax*k,b=ay*k,c=az*k,w=cos(.5*angle);
  const x=q[0],y=q[1],z=q[2],v=q[3];
  q[0]=w*x+a*v+b*z-c*y;q[1]=w*y+b*v+c*x-a*z;
  q[2]=w*z+c*v+a*y-b*x;q[3]=w*v-a*x-b*y-c*z;
}
function spinOver(q,dx,dz){spinAxis(q,dz/ballRadius,0,-dx/ballRadius)}
function sphereVelocity(v){
  const speed=hypot(v.x,v.z);
  if(speed>7.25){const k=7.25/speed;v.x*=k;v.z*=k}
  v.y=clamp(v.y,-10.8,5.25);
}
function sphereBody(spot,motion={}){
  const p=groundBall(spot),finite=(n,lo,hi)=>Number.isFinite(n)?clamp(n,lo,hi):0;
  p.y+=finite(motion.height,0,3.49);
  const v={x:finite(motion.vx,-7.25,7.25),z:finite(motion.vz,-7.25,7.25),y:finite(motion.vy,-10.8,5.25)};
  sphereVelocity(v);
  const q=motion.spin,r=motion.omega;
  const spin=Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&abs(hypot(...q)-1)<.001?q.slice():[0,0,0,1];
  const omega=Array.isArray(r)&&r.length===3&&r.every(Number.isFinite)?r.map(n=>clamp(n,-52,52)):
    [v.z/ballRadius,0,-v.x/ballRadius]; // older saves stored a rolling velocity only
  return {p,v,spin,omega,gates:[{touch:false,wait:0},{touch:false,wait:0}],previous:null,impact:0,ricochet:0,
    elapsed:0,strikes:0,travel:0,slide:0,bump:null,settled:false};
}

// Sweep a sphere over a rounded box. The closest point changes equation at
// each crossed slab face. On each interval the squared gap is a quadratic.
// This hits the true edge or vertex instead of bouncing off a square corner.
// Doors use the same solver in the current hinge's own coordinate system.
function sweepEdge(p,dx,dy,dz,b,d,hit){
  const r=shellRadius,lo=d?d.low:-.6,hi=d?d.high:b[4]??6;
  if(p.y+min(0,dy)>hi+r||p.y+max(0,dy)<lo-r)return;
  let x=p.x,z=p.z;
  if(d){
    const u=x-d.x,w=z-d.z,step=dx;
    x=u*d.c-w*d.s;z=u*d.s+w*d.c;
    dx=step*d.c-dz*d.s;dz=step*d.s+dz*d.c;
  }
  if(x+max(0,dx)<b[0]-r||x+min(0,dx)>b[1]+r||
     z+max(0,dz)<b[2]-r||z+min(0,dz)>b[3]+r)return;
  const orig=[x,p.y,z],delta=[dx,dy,dz],lower=[b[0],lo,b[2]],upper=[b[1],hi,b[3]];
  let t=0;
  for(let n=0;n<7&&t<=hit.t;n++){
    let next=hit.t,aa=0,bb=0,cc=-r*r;
    for(let k=0;k<3;k++){
      const a=orig[k],v=delta[k],q=a+v*t,l=lower[k],h=upper[k];
      const side=q<l-1e-10||q<=l+1e-10&&v<0?l:q>h+1e-10||q>=h-1e-10&&v>0?h:null;
      if(side!==null){
        const g=q-side;
        aa+=v*v;bb+=g*v;cc+=g*g;
      }
      if(abs(v)>1e-12){
        const q0=(l-a)/v,q1=(h-a)/v;
        if(q0>t+1e-9)next=min(next,q0);
        if(q1>t+1e-9)next=min(next,q1);
      }
    }
    const det=bb*bb-aa*cc;
    if(cc< -1e-9||bb< -1e-12&&det>=0){
      const at=t+(cc<=0?0:cc/(-bb+sqrt(det)));
      if(at<=next+1e-10&&at<hit.t+1e-11){
        const cx=x+dx*at,cy=p.y+dy*at,cz=z+dz*at;
        let nx=cx-clamp(cx,b[0],b[1]),ny=cy-clamp(cy,lo,hi),nz=cz-clamp(cz,b[2],b[3]);
        let len=hypot(nx,ny,nz);
        if(len<1e-9){
          // A new level or a moving hinge can leave an old save embedded.
          const ds=[cx-b[0],b[1]-cx,cy-lo,hi-cy,cz-b[2],b[3]-cz];
          const nearest=min(...ds),k=ds.indexOf(nearest);
          nx=k===0?-1:k===1?1:0;ny=k===2?-1:k===3?1:0;nz=k===4?-1:k===5?1:0;
          len=-nearest;
        }else {nx/=len;ny/=len;nz/=len}
        if(len<r-.00000001||nx*dx+ny*dy+nz*dz< -1e-10){
          hit.t=at;hit.gap=max(0,r-len);hit.nx=d?nx*d.c+nz*d.s:nx;
          hit.nz=d?nz*d.c-nx*d.s:nz;hit.ny=ny;
          hit.material=d?'door':b[5]||(b[4]?'wood':'wall');
          hit.kind=d?'leaf':ny>.9999?'top':b[4]?'furniture':'wall';
          hit.pup=null;hit.surface=d;hit.top=hi;hit.box=b;
          return;
        }
      }
    }
    if(next>=hit.t-1e-10)return;
    t=next;
  }
}

// Use the evaluated joints whenever there is a rig. A sleeping pose never
// becomes a motor. On a quiet background step the gait's planted toes are
// sufficient and no draw call, texture upload or screen projection is needed.
function pupSurfaces(dog,actor,p){
  if(!dog||dog.sleep>.001||dog.stair||dog.on==='starloft'||
      abs(dog.x-p.x)>2.1||abs(dog.z-p.z)>2.1)return null;
  const seated=dog.seat>.16,off=dog.on!=='floor'&&dog.on!=='mat';
  if(!actor&&(dog.y>.215||dog.hop>.21||off))return null;
  const {x,z,r}=dog,ground=floorAt(x,z),foot=dog.contacts||dog.treads;
  const centres=[];
  const shape=(name,x,y,z,radius)=>centres.push({name,x,y,z,radius});
  const joint=(bone,dx,dy,dz,rad,name)=>{
    const m=actor.bones[bone].matrixWorld.elements;
    shape(name,m[0]*dx+m[4]*dy+m[8]*dz+m[12],m[1]*dx+m[5]*dy+m[9]*dz+m[13],
      m[2]*dx+m[6]*dy+m[10]*dz+m[14],rad);
  };
  for(let k=0;k<2;k++){
    const sign=signOf(k),side=k?'R':'L';
    if(actor){
      joint('Leg'+side,sign*.005,-.122,.028,.166,'toe'+side);
      joint('Leg'+side,sign*.009,-.218,.061,.132,'pad'+side);
      joint('Arm'+side,sign*.082,-.279,.091,.111,'paw'+side);
      joint('Arm'+side,sign*.050,-.132,.045,.119,'arm'+side);
    }else{
      const at=foot?.[k],w=at?clamp(dog.dance?.open??dog.move):0;
      const stride=seated?.148:.028+.082*sign*sin(dog.steps)*dog.move;
      let a=x+sign*.222*cos(r)+stride*sin(r),b=z-sign*.222*sin(r)+stride*cos(r);
      if(at){a=mix(a,at.x-.023*sin(at.yaw),w);b=mix(b,at.z-.023*cos(at.yaw),w)}
      shape('toe'+side,a,(at?.plane??floorAt(a,b))+.205+(at?.lift||0)+(dog.platform||0),b,.166);
    }
  }
  if(actor){
    joint('Body',0,-.086,0,.345,'belly');
    joint('Head',0,.074,.024,.428,'head');
    for(const k of [-1,1])joint('Head',k*.193,.068,.027,.307,k<0?'cheekL':'cheekR');
  }else{
    shape('belly',x,ground+(seated?.287:.494)+(dog.platform||0),z,.341);
    shape('head',x,ground+1.082+(dog.platform||0),z,.428);
  }
  return {x,z,centres,seat:seated||off||dog.hop>.17,rig:!!actor};
}
function pupTracks(body,now,dt){
  const before=body.previous;body.previous=now;
  if(!now&&!before)return null;
  const paths=[];
  for(let i=0;i<2;i++){
    const gate=body.gates[i],end=now?.[i],start=before?.[i];
    gate.wait=max(0,gate.wait-dt);
    if(!end){gate.touch=false;continue}
    const continuous=start&&start.rig===end.rig&&start.seat===end.seat&&dist(start,end)<=dt*6.8+.023;
    const rootX=continuous?(end.x-start.x)/dt:0,rootZ=continuous?(end.z-start.z)/dt:0;
    let near=false;
    for(let j=0;j<end.centres.length;j++){
      const n=end.centres[j];
      let a=continuous?start.centres[j]:null;
      const real=a&&a.name===n.name&&hypot(n.x-a.x,n.y-a.y,n.z-a.z)<dt*12.8+.012;
      if(!real)a=n;
      const radius=n.radius+ballRadius;
      const gap=hypot(body.p.x-a.x,body.p.y-a.y,body.p.z-a.z);
      if(gap<radius+.043)near=true;
      // Discontinuous retargets are passive. Reject fake motion caused by
      // breathing, seating or reattaching a hand at a scene boundary.
      const vx=(n.x-a.x)/dt,vy=(n.y-a.y)/dt,vz=(n.z-a.z)/dt;
      const tip=/^(paw|toe|pad)/.test(n.name);
      const maxDrive=end.seat||!continuous?0:tip?5.1:Math.min(3.3,hypot(rootX,rootZ)*1.08);
      const speed=hypot(vx,vy,vz);
      const scale=speed<.126?0:min(1,maxDrive/speed);
      paths.push({a,name:n.name,i,radius,vx,vy,vz,ux:vx*scale,uy:vy*scale,uz:vz*scale,tip});
    }
    if(!near)gate.touch=false;
  }
  return paths.length?paths:null;
}
function sweepPup(p,dx,dy,dz,at,span,o,hit){
  const {a,vx,vy,vz,radius}=o;
  const x=p.x-a.x-vx*at,y=p.y-a.y-vy*at,z=p.z-a.z-vz*at;
  const ux=dx-vx*span,uy=dy-vy*span,uz=dz-vz*span;
  const cc=x*x+y*y+z*z-radius*radius,bb=x*ux+y*uy+z*uz;
  if(cc>=-1e-10&&bb>=-1e-12)return;
  const aa=ux*ux+uy*uy+uz*uz,det=bb*bb-cc*aa;
  if(det<0)return;
  const t=cc<=0?0:cc/(-bb+sqrt(det));
  if(t>hit.t)return;
  let nx=x+ux*t,ny=y+uy*t,nz=z+uz*t;
  const length=hypot(nx,ny,nz);
  if(length>.000001){nx/=length;ny/=length;nz/=length}
  else {nx=signOf(o.i);ny=nz=0}
  // For a toe just above the rug, resolve sideways. A descending forepaw
  // can lift a ball, but it cannot drive the centre below its support.
  if(p.y+dy*t<floorAt(p.x,p.z)+ballRadius+.006&&ny<0){
    const m=hypot(nx,nz);
    if(m>.001){nx/=m;nz/=m;ny=0}
  }
  if(cc<0&&bb>=0&&cc>-.000018)return;
  hit.nx=nx;hit.ny=ny;hit.nz=nz;hit.t=t;hit.pup=o;hit.dist=length;
  hit.material='pup';hit.surface=null;hit.kind='pup';hit.gap=max(0,radius-length);
}

// Contact-point slip includes the bottom seam's spin and the surface's own
// velocity. With I = 0.54 m r², a tangential impulse transfers part of the
// slip to rotation. Friction is bounded by the normal impulse (Coulomb).
function rub(body,nx,ny,nz,sx,sy,sz,limit){
  const {v,omega:w}=body,r=ballRadius;
  let x=v.x-sx-r*(w[1]*nz-w[2]*ny),y=v.y-sy-r*(w[2]*nx-w[0]*nz),z=v.z-sz-r*(w[0]*ny-w[1]*nx);
  const vn=x*nx+y*ny+z*nz;
  x-=nx*vn;y-=ny*vn;z-=nz*vn;
  const slip=hypot(x,y,z);
  if(slip<1e-8||limit<=0)return slip;
  const k=min(limit/slip,ballInertia/(1+ballInertia));
  x*=k;y*=k;z*=k;
  v.x-=x;v.y-=y;v.z-=z;
  const factor=1/(ballInertia*r);
  w[0]+=(ny*z-nz*y)*factor;w[1]+=(nz*x-nx*z)*factor;w[2]+=(nx*y-ny*x)*factor;
  return slip;
}
function contactImpulse(body,h,at){
  const {v,p}=body,{nx,ny,nz,pup:o,surface:d,material}=h;
  const mat=ballFinishes[material];
  let sx=0,sy=0,sz=0;
  const gate=o&&body.gates[o.i];
  const pressing=!o&&h.box&&body.lastWall===h.box&&body.elapsed+at-body.wallAt<.033;
  const first=!pressing&&(!gate||!gate.touch&&gate.wait<=0);
  if(o){
    sx=o.ux;sy=o.uy;sz=o.uz;
  }else if(d?.angular||d?.slide){
    sx=clamp((d.angular||0)*(p.z-d.z),-4,4);
    sz=clamp((d.slide||0)-(d.angular||0)*(p.x-d.x),-4,4);
  }
  const drive=nx*sx+ny*sy+nz*sz,vn=nx*v.x+ny*v.y+nz*v.z;
  const closing=drive-vn;
  if(closing<=.00001)return;
  if(!o&&h.box){body.lastWall=h.box;body.wallAt=body.elapsed+at}
  let e=mix(mat.soft,mat.elastic,ramp(closing,.27,3.75));
  const up=ny>.72;
  // A quiet last bounce loses its spring. Continuous touches slide instead
  // of adding a new kick at every frame of a pinned or resting contact.
  if(!first||closing<(up?.67:.208)||e*closing<(up?.272:.095))e=0;
  if(o&&drive>.1)e*=.695;
  const impulse=closing*(1+e);
  const incoming=[v.x,v.y,v.z];
  v.x+=nx*impulse;v.y+=ny*impulse;v.z+=nz*impulse;
  const slide=rub(body,nx,ny,nz,sx,sy,sz,impulse*mat.slip);
  if(o&&first&&o.tip&&drive>2.1&&p.y-floorAt(p.x,p.z)<=ballRadius+.023){
    v.y=max(v.y,min(1.38,max(0,(drive-2.1)*.291+sy*.43)));
  }
  sphereVelocity(v);
  if(o){
    if(first&&closing>.107&&(drive>.127||vn<-.096)){
      gate.touch=true;gate.wait=.097;
      body.onContact?.(o.i,{name:o.name,nx,ny,nz,drive,vn,dist:min(h.dist,o.radius),r:o.radius,
        incoming,raw:[o.vx,o.vy,o.vz],tip:[sx,sy,sz],time:body.elapsed+at},p,v);
    }
  }else if(first&&closing>.18){
    body.impact=max(body.impact,closing);
    if(e&&ny>.28&&v.y>.23&&incoming[1]<0)body.ricochet++;
  }
  if(first&&closing>.24){
    body.strikes++;
    const touch={time:body.elapsed+at,kind:h.kind,material,part:o?.name,normal:[nx,ny,nz],
      incoming,outgoing:[v.x,v.y,v.z],position:[p.x,p.y,p.z],speed:closing,slide,e};
    body.onImpact?.(touch);
    if(!body.bump||body.bump.time<touch.time-.025||body.bump.speed<closing)body.bump=touch;
  }
}

// A planted toe can close the last few centimetres against a solid wall.
// The only free separating direction may then be up and over the toe.
// Solve that height exactly instead of reflecting repeatedly along a
// blocked normal. As soon as the foot retracts, support disappears.
function supportedByPaw(p,paths,at,solids){
  if(!paths)return 0;
  for(const o of paths){
    if(!o.tip)continue;
    const dx=p.x-o.a.x-o.vx*at,dz=p.z-o.a.z-o.vz*at,y=o.a.y+o.vy*at;
    const planar=dx*dx+dz*dz,needed=o.radius*o.radius-planar;
    if(needed<=0||p.y<y-.023||p.y>y+o.radius+.002)continue;
    const level=y+sqrt(needed);
    if(level<p.y-.0005||level>p.y+.131)continue;
    const reach=sqrt(planar)*shellRadius;
    for(const b of solids){
      if(b[4]&&p.y>b[4])continue;
      const x=p.x-clamp(p.x,b[0],b[1]),z=p.z-clamp(p.z,b[2],b[3]);
      if(x*x+z*z<(shellRadius+.0015)**2&&dx*x+dz*z<-.829*reach)return level;
    }
  }
  return 0;
}
// Integrate the remaining fraction after each impact, including multiple
// rebounds in one display frame. Only a small chord is linearized for a
// curved flight. Free vertical motion is the exact constant-gravity arc.
function advanceSphere(body,dt,doors=null,now=null){
  const {p,v,omega:w,spin}=body;
  body.impact=0;body.ricochet=0;
  if(!(dt>0))return;
  const paths=pupTracks(body,now,dt);
  const rest=ballSupport(p);
  if(v.x===0&&v.y===0&&v.z===0&&abs(p.y-rest.y)<.00005&&!paths&&floorInside(p,doors)){
    p.y=rest.y;body.elapsed+=dt;body.settled=true;body.finish=rest.finish;return;
  }
  const list=ballBorders();
  const count=max(1,Math.ceil(dt*120-1e-7)),ds=dt/count,hit={};
  body.settled=false;
  for(let j=0;j<count;j++){
    const fromX=p.x,fromY=p.y,fromZ=p.z;
    let left=ds,turns=0,at=j*ds,supported=false;
    while(left>1e-8&&turns++<7){
      const support=ballSupport(p),ground=v.y<=.00001&&v.y>-.071&&p.y<support.y+.000035;
      if(ground){p.y=support.y;v.y=0}
      const gravity=supported?0:ballGravity;
      const dx=v.x*left,dz=v.z*left,dy=ground?0:left*(v.y-.5*gravity*left);
      const lower=floorAt(p.x+dx,p.z+dz)+ballRadius;
      hit.t=1;hit.kind=null;hit.pup=null;hit.surface=null;hit.box=null;
      if(!ground&&p.y+dy<=lower&&dy<0){
        // Solve vy*t - g*t²/2 = floorY - py for the descending root.
        const disc=v.y*v.y+2*ballGravity*(p.y-lower);
        const t=disc>=0?(v.y+sqrt(disc))/ballGravity:0;
        hit.t=clamp(gravity?t/left:(lower-p.y)/dy);hit.kind='floor';hit.nx=hit.nz=hit.gap=0;hit.ny=1;
        hit.material=floorFinish(p.x+dx*hit.t,p.z+dz*hit.t);
      }
      if(dx||dz||dy){
        for(let k=0;k<list.length;k++)sweepEdge(p,dx,dy,dz,list[k],null,hit);
        if(doors)for(const d of doors)sweepEdge(p,dx,dy,dz,d.box,d,hit);
      }
      if(paths)for(const o of paths){
        if(o.skip===j)continue;
        // A passive resting neighbour cannot inject energy into a ball
        // through an IK transition or the small motion of its breathing.
        if(!dx&&!dy&&!dz&&!o.ux&&!o.uy&&!o.uz)continue;
        sweepPup(p,dx,dy,dz,at,left,o,hit);
      }
      const fraction=clamp(hit.t),elapsed=fraction*left;
      const travelX=dx*fraction,travelZ=dz*fraction;
      if(elapsed>0){
        p.x+=travelX;p.z+=travelZ;
        body.travel+=hypot(travelX,travelZ);
        if(ground){
          const mat=ballFinishes[support.finish];
          const slip=rub(body,0,1,0,0,0,0,mat.slip*ballGravity*elapsed);
          body.slide+=slip*elapsed;
          if(slip<.02)spinOver(spin,travelX,travelZ);
          else spinAxis(spin,w[0]*elapsed,w[1]*elapsed,w[2]*elapsed);
          if(slip<.02&&w[1])spinAxis(spin,0,w[1]*elapsed,0);
          const s=hypot(v.x,v.z),ratio=mat.roll/mat.drag;
          const k=s?max(0,((s+ratio)*exp(-mat.drag*elapsed)-ratio)/s):0;
          v.x*=k;v.z*=k;w[0]*=k;w[2]*=k;w[1]*=exp(-5*elapsed);
          if(s*k<.019&&slip<.087){v.x=v.z=w[0]=w[1]=w[2]=0}
          const next=floorAt(p.x,p.z)+ballRadius;
          if(next>p.y||p.y-next<.012)p.y=next;
        }else{
          p.y+=hit.kind==='floor'?elapsed*(v.y-.5*gravity*elapsed):dy*fraction;
          v.y-=gravity*elapsed;
          const loss=exp(-.107*elapsed);
          v.x*=loss;v.z*=loss;
          spinAxis(spin,w[0]*elapsed,w[1]*elapsed,w[2]*elapsed);
          const slow=exp(-.162*elapsed);w[0]*=slow;w[1]*=slow;w[2]*=slow;
        }
      }
      left-=elapsed;at+=elapsed;
      if(!hit.kind)break;
      if(hit.kind==='floor')p.y=floorAt(p.x,p.z)+ballRadius;
      else {
        if(hit.pup)hit.pup.skip=j;
        const correction=hit.pup?min(hit.gap+.00001,ds*4.21):hit.gap+.000004;
        p.x+=hit.nx*correction;p.y+=hit.ny*correction;p.z+=hit.nz*correction;
        if(hit.kind==='top')p.y=hit.top+shellRadius;
      }
      contactImpulse(body,hit,at);
      // A resting edge supports only the normal component of gravity.
      // Apply the rest once along its tangent, otherwise a rounded lip
      // would keep re-hitting at t=0 and consume the whole iteration limit.
      if(!hit.pup&&hit.ny>0&&hit.ny<1&&left>0&&!supported){
        const {nx,ny,nz}=hit;
        const incoming=v.x*nx+v.y*ny+v.z*nz;
        if(incoming<.004){
          const force=gravity*left*ny;
          v.x+=nx*force;v.y+=ny*force-gravity*left;v.z+=nz*force;
          rub(body,nx,ny,nz,0,0,0,force*ballFinishes[hit.material].slip);
          supported=true;
        }
      }
      if(hit.pup||hit.ny<0)p.y=max(p.y,floorAt(p.x,p.z)+ballRadius);
    }
    // A corner or two simultaneous paws can exhaust the iterations. A
    // blocked correction must never deposit the ball behind a wall.
    if(turns>=7&&left>1e-8){
      v.x=v.y=v.z=w[0]=w[1]=w[2]=0;
    }
    if((turns>1||paths)&&!floorInside(p,doors)){
      p.x=fromX;p.y=fromY;p.z=fromZ;
      v.x=v.z=w[0]=w[1]=w[2]=0;
      if(v.y<0)v.y=0;
    }
    const surface=ballSupport(p);
    if(paths&&v.y<.14){
      const level=supportedByPaw(p,paths,(j+1)*ds,list);
      if(level>surface.y){
        surface.y=level;surface.finish='pup';p.y=level;v.y=0;
        if(hypot(v.x,v.z)<.079)v.x=v.z=0;
      }
    }
    body.finish=surface.finish;
    if(p.y<surface.y){p.y=surface.y;v.y=max(0,v.y)}
    if(abs(p.y-surface.y)<.00005&&abs(v.y)<.016){
      p.y=surface.y;v.y=0;
      if(hypot(v.x,v.z)<.012&&hypot(w[0],w[2])<.31)v.x=v.z=0;
    }
    if(!v.x&&!v.z&&!v.y&&p.y===surface.y){
      w[0]=w[1]=w[2]=0;
      body.settled=true;
      if(!paths)break;
    }else body.settled=false;
  }
  const len=hypot(...spin);
  if(abs(len-1)>1e-10)for(let i=0;i<4;i++)spin[i]/=len;
  body.elapsed+=dt;
}
