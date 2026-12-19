// Geometry in the exported scene is the ground truth. Cache upward triangles in
// small XZ cells so point queries never traverse the entire room during animation.
function floorMap(model) {
  const cells=new Map(),cell=(x,z)=>x*2048+z;
  const set=new Set(['Parquet','Carpet','Patch','Mudroom','EntrySill','TeaRug','DiningRug','BathTile','BathMat','Tray','KitchenMat','KitchenTile','Clover','ArtTile','GardenTile','ArtSill','Inlay']);
  const a=new V3(),b=new V3(),c=new V3();
  const unit=5;
  model.updateMatrixWorld(true);
  for(const node of model.children) if(set.has(node.name))node.traverse(m=>{
    if(!m.isMesh)return;
    const {attributes,index}=m.geometry,vs=attributes.position;
    const pt=(out,k)=>out.fromBufferAttribute(vs,index?index.getX(k):k).applyMatrix4(m.matrixWorld);
    for(let j=0;j<(index?.count||vs.count);j+=3){
      pt(a,j);pt(b,j+1);pt(c,j+2);
      if(max(a.y,b.y,c.y)<-.009||min(a.y,b.y,c.y)>.097)continue;
      const dx=b.x-a.x,dz=b.z-a.z,ex=c.x-a.x,ez=c.z-a.z;
      const area=dx*ez-dz*ex;
      if(area>-.00000001)continue;
      const tri={x:a.x,z:a.z,y:a.y,u0:ez/area,u1:-ex/area,v0:-dz/area,v1:dx/area,
        finish:/Tile$|^Tray$/.test(node.name)?'tile':/^(Parquet|EntrySill|Inlay|ArtSill)$/.test(node.name)?'wood':'rug',
        h:b.y-a.y,g:c.y-a.y};
      for(let x=floor(min(a.x,b.x,c.x)*unit);x<=floor(max(a.x,b.x,c.x)*unit);x++){
        for(let z=floor(min(a.z,b.z,c.z)*unit);z<=floor(max(a.z,b.z,c.z)*unit);z++){
          const key=cell(x,z);
          if(!cells.has(key))cells.set(key,[]);
          cells.get(key).push(tri);
        }
      }
    }
  });
  function probe(x,z,material=false){
    const here=cells.get(cell(floor(x*unit),floor(z*unit)));
    let y=-.0015,finish='wood';
    if(here)for(let i=0;i<here.length;i++){
      const t=here[i],px=x-t.x,pz=z-t.z;
      const u=px*t.u0+pz*t.u1;if(u<-.00001||u>1.00001)continue;
      const v=px*t.v0+pz*t.v1;if(v<-.00001||u+v>1.00001)continue;
      const h=t.y+u*t.h+v*t.g;
      if(h>y&&h<.098){y=h;finish=t.finish}
    }
    return material?finish:y;
  }
  probe.finish=(x,z)=>probe(x,z,true);
  return probe;
}
function setupFeet(dog){
  const limbs=['LegL','LegR'].map((name,k)=>{
    const leg=dog.bones[name],parts=[];
    leg.traverse(m=>{if(m.isMesh)parts.push([m,m.geometry.attributes.position.array])});
    return {leg,parts,k,localPad:new V3(.014*signOf(k),-.331,.054)};
  });
  const world=new V3(),local=new V3(),shift=new V3(),inv=new THREE.Matrix4();
  const axisY=new V3(0,1,0),axisX=new V3(1,0,0);
  const inverseRotation=new THREE.Quaternion(),rotation=new THREE.Quaternion(),toe=new THREE.Quaternion();
  dog.feet=limbs.map(()=>({bottom:0,floor:0,anchor:new V3(),delta:0}));
  function lowest(parts,pad,support) {
    let h=Infinity,x=0,z=0;
    for(const [m,arr] of parts){
      const w=m.matrixWorld.elements;
      for(let j=0;j<arr.length;j+=3){
        const y=w[1]*arr[j]+w[5]*arr[j+1]+w[9]*arr[j+2]+w[13];
        if(y>=h)continue;
        h=y;
        x=w[0]*arr[j]+w[4]*arr[j+1]+w[8]*arr[j+2]+w[12];
        z=w[2]*arr[j]+w[6]*arr[j+1]+w[10]*arr[j+2]+w[14];
      }
    }
    pad.bottom=h;pad.floor=support??floorAt(x,z);pad.delta=h-pad.floor;
  }
  return p=>{
    const w=1-ramp(p.seat+p.sleep+p.hop,.006,.265);
    if(!w)return;
    const support=p.platform?floorAt(p.x,p.z)+p.platform:null;
    const body=dog.bones.Body;
    inv.copy(body.matrixWorld).invert();
    body.getWorldQuaternion(inverseRotation).invert();
    for(const {leg,parts,k,localPad} of limbs){
      const pad=dog.feet[k],contact=p.contacts?.[k]||p.treads?.[k],blend=contact?(p.dance?.open??p.move):0;
      const lift=contact?contact.lift:clamp(p.move)*.062*max(0,sin(p.steps)*signOf(k));
      if(contact){
        rotation.setFromAxisAngle(axisY,contact.yaw)
          .multiply(toe.setFromAxisAngle(axisX,-contact.swing*(p.lead?.33:.19)))
          .premultiply(inverseRotation);
        leg.quaternion.slerp(rotation,blend);
        leg.updateWorldMatrix(false,true);
      }
      world.copy(localPad).applyMatrix4(leg.matrixWorld);
      const dx=contact?(contact.x-world.x)*blend:0,dz=contact?(contact.z-world.z)*blend:0;
      function adjust(x,y,z){
        local.setFromMatrixPosition(leg.matrixWorld).add(shift.set(x,y,z)).applyMatrix4(inv);
        leg.position.copy(local);leg.updateWorldMatrix(false,true);
      }
      if(contact)adjust(dx,0,dz);
      const plane=contact?.plane??(p.on==='starloft'?loftSupport(p.x,p.z):support);
      lowest(parts,pad,plane);
      const offset=(lift-pad.delta)*w;
      adjust(0,contact||w>.995?offset:clamp(offset,-.17,.18),0);
      pad.anchor.copy(localPad).applyMatrix4(leg.matrixWorld);
      lowest(parts,pad,plane);
    }
    // Protect the half-step in which the inside paw cuts across its mate
    // on a wheel or a turn to sit. Only displace the swinging paw.
    const contact=p.contacts||p.treads;
    if(!contact||w<.998)return;
    const k=contact[0].planted?1:0;
    const pad=dog.feet[k],other=dog.feet[k^1],gap=dist(pad.anchor,other.anchor);
    if(gap>=.352||gap<1e-5||contact[k].planted)return;
    const {leg,parts,localPad}=limbs[k];
    shift.copy(pad.anchor).sub(other.anchor);shift.y=0;
    shift.multiplyScalar((.352-gap)/gap);
    local.setFromMatrixPosition(leg.matrixWorld).add(shift).applyMatrix4(inv);
    leg.position.copy(local);leg.updateWorldMatrix(false,true);
    lowest(parts,pad,contact[k].plane??support);
    local.setFromMatrixPosition(leg.matrixWorld);
    local.y+=contact[k].lift-pad.delta;
    leg.position.copy(local.applyMatrix4(inv));leg.updateWorldMatrix(false,true);
    pad.anchor.copy(localPad).applyMatrix4(leg.matrixWorld);
    lowest(parts,pad,contact[k].plane??support);
  };
}

// Only the soft forearm stretches. The terminal point is calibrated from
// plush.py at u = -1. A bounded shoulder translation absorbs short reaches.
function pawPoint(k,out=new V3()) {return out.set(.105*signOf(k),-.369,.089)}
function aimPaw(dog,k,point,amount=1,ball=false) {
  if(amount<=.001||dog.followingBall&&!ball)return;
  const hand=dog.bones[k?'ArmR':'ArmL'],local=hand.parent.worldToLocal(point.clone()).sub(hand.position);
  const rest=pawPoint(k),span=clamp(sqrt(max(.001,local.lengthSq()-rest.x**2-rest.z**2))/abs(rest.y),.77,1.265);
  const ray=rest.clone();ray.y*=span;
  const rot=new THREE.Quaternion().setFromUnitVectors(ray.clone().normalize(),local.clone().normalize());
  const slide=local.clone().sub(ray.applyQuaternion(rot)).clampLength(0,.088);
  hand.quaternion.slerp(rot,amount);
  hand.position.addScaledVector(slide,amount);
  hand.scale.y=mix(1,span,amount);
  hand.updateWorldMatrix(false,true);
  dog.paw[k].copy(rest).applyMatrix4(hand.matrixWorld);
}
function pairContact(f){
  const [a,b]=f.pair,act=f.c.act,w=f.weight;
  if(!w)return;
  const dir=new V3(b.x-a.x,0,b.z-a.z).normalize(),side=new V3(dir.z,0,-dir.x);
  const center=new V3((a.x+b.x)*.5,.707,(a.z+b.z)*.5);
  const d=a.dance;
  if(d||act==='paws'){
    const grip=d?d.hold:a.hit;
    center.y=d?.687+.044*sin(d.beat):.893;
    for(const i of [0,1]){
      for(const k of [0,1]){
        const axis=signOf(k)*(i?-1:1);
        if(!d && axis!==f.v.side)continue;
        if(d&&d.style%2&&axis!==f.v.side)continue;
        const target=center.clone().addScaledVector(dir,signOf(i)*.0008).addScaledVector(side,axis*.327);
        aimPaw(characters[i],k,target,grip);
      }
    }
  }else if(act==='hug'||act==='nap'){
    // The inside paws meet below the faces. Which paw is inside depends on the actual side.
    center.z+=.426;center.y=.604+a.y+.033*sin(f.active*3.15);
    for(const i of [0,1]){
      const p=f.pair[i],k=+(p.nearSign>0);
      aimPaw(characters[i],k,center.clone().addScaledVector(dir,.028*signOf(i)),
        p.invite*min(1,act==='hug'?1:.88));
    }
  }else if(act==='flower'){
    const amount=handoff(f),giver=f.v.giver;
    center.y=.56+.065*sin(PI*amount);center.z+=.197;
    center.addScaledVector(dir,signOf(giver)*.128*(1-amount*2));
    f.flower=center;
    for(const i of [0,1]){
      const take=i===giver?1-ramp(f.u,.501,.679):ramp(f.u,.257,.442);
      aimPaw(characters[i],+(dir.x*signOf(i)<0),center.clone().addScaledVector(dir,signOf(i)*.026),take*w);
    }
  }else if(act==='groom'){
    const i=f.v.leader,guest=characters[1-i],k=+(f.pair[i].nearSign>0);
    const part=guest.bones[i?'EarR':'EarL'];
    const stroke=.5+.5*sin(f.active*3.74);
    const target=part.localToWorld(new V3(.031*signOf(i),-.169+.19*stroke,.105));
    aimPaw(characters[i],k,target,f.pair[i].invite*.89);
  }else if((act==='fetch'||act==='sniff')&&!f.missingPass){
    const ball=new V3(f.ball.x,f.ball.y,f.ball.z);
    for(const i of [0,1]){
      const p=f.pair[i],k=+(p.nearSign>0);
      if(p.contest){
        for(const hand of [0,1]){
          const target=ball.clone().addScaledVector(dir,.15*signOf(i)).addScaledVector(side,.099*signOf(hand)*signOf(i));
          aimPaw(characters[i],hand,target,p.hit);
        }
        continue;
      }
      const target=ball.clone().addScaledVector(dir,.147*signOf(i));
      target.y+=p.scoop>.1?.033:-.079;
      aimPaw(characters[i],k,target,p.hit);
      if(!p.throwing||p.scoop>.1)aimPaw(characters[i],1-k,ball.clone().addScaledVector(side,-.155),p.hit*.729);
    }
  }
}
