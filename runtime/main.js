import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';


// RENDERING
const V3=THREE.Vector3;
const ink=0x59382c;
let unseal,toys,records,stories,studio,parcels,outings,closet,desk,rug,observatory;
let tour, lightRoom, reveal, household, scene, camera, renderer, home, characters, blanket, props, lighting, roomActions, extras;
let viewport={width:1,height:1,aspect:1};
const stash=new Map();
function material(color,roughness=.76) {
  const key=color+'@'+roughness;
  if(!stash.has(key)) stash.set(key,new THREE.MeshStandardMaterial({color,roughness}));
  return stash.get(key);
}
const orbGeo=new THREE.SphereGeometry(1,18,12);
const cylinderGeo=new THREE.CylinderGeometry(1,1,1,32);
const boxGeo=new THREE.BoxGeometry(1,1,1);
function put(parent,object,x=0,y=0,z=0) {
  parent.add(object); object.position.set(x,y,z); return object;
}
const group=(parent,...args)=>put(parent,new THREE.Group(),...args);
function shape(parent,geometry,color,x,y,z,sx=1,sy=1,sz=1) {
  const m=put(parent,new THREE.Mesh(geometry,color?.isMaterial?color:material(color)),x,y,z);
  m.scale.set(sx,sy,sz); m.receiveShadow=true;
  return m;
}
const oval=(parent,color,x,y,z,sx,sy=sx,sz=sx)=>shape(parent,orbGeo,color,x,y,z,sx,sy,sz);
const disc=(parent,color,x,y,z,r,h)=>shape(parent,cylinderGeo,color,x,y,z,r,h,r);
const cube=(parent,color,x,y,z,sx,sy,sz)=>shape(parent,boxGeo,color,x,y,z,sx,sy,sz);
function ring(parent,color,x,y,z,r,tube) {
  const o=shape(parent,new THREE.TorusGeometry(r,tube,8,36),color,x,y,z);
  o.rotation.x=PI/2; return o;
}
function fabric(w,h,draw) {
  const sheet=document.createElement('canvas');
  sheet.width=w; sheet.height=h;
  draw(sheet.getContext('2d'),w,h);
  const tex=new THREE.CanvasTexture(sheet);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());
  return tex;
}
let shadeMap;
function contact(parent,w,d,alpha) {
  if(!shadeMap) shadeMap=fabric(128,128,ctx=>{
    const grad=ctx.createRadialGradient(64,64,0,64,64,64);
    for(const [t,k] of [[0,.99],[.35,.65],[.65,.22],[1,0]]) grad.addColorStop(t,'rgba(255,255,255,'+k+')');
    ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  });
  const m=new THREE.MeshBasicMaterial({map:shadeMap,color:0x5d3623,transparent:true,opacity:alpha,depthWrite:false});
  const shadow=shape(parent,new THREE.PlaneGeometry(w,d),m,0,.018,0);
  shadow.rotation.x=-PI/2; shadow.renderOrder=1;
  return shadow;
}
function paperStock(name,map){
  return new THREE.MeshStandardMaterial({name,map,roughness:.86,metalness:0,
    emissive:0xffffff,emissiveMap:map,emissiveIntensity:.227});
}
function createLight() {
  const sky=new THREE.HemisphereLight(0xfff9ef,0xffe1cb,1.85);
  scene.add(sky);
  const key=put(scene,new THREE.DirectionalLight(0xffecd6,2.15),-5,12,7);
  key.castShadow=true;
  const shadow=key.shadow;
  Object.assign(shadow.camera,{left:-13,right:13,bottom:-12.9,top:12.9,near:.5,far:36});
  shadow.camera.updateProjectionMatrix();
  shadow.mapSize.set(2048,2048); shadow.normalBias=.013; shadow.bias=-.00019; shadow.radius=3.79;
  const rim=put(scene,new THREE.DirectionalLight(0xfff6e9,.58),4,7,-6);
  const lamps=[[tableX,3.14,tableZ+.2],[-3.05,3.4,-4.76],[6.58,2.65,-4.77],[2.34,3.1,3.26],[1.16,2.6,-5.06],[A.lamp[0],2.156,A.lamp[2]],[2.313,2.007,9.154],[-6.802,2.975,7.746],[6.232,2.535,9.24]]
    .map(([x,y,z])=>put(scene,new THREE.PointLight(0xffc47f,0,6.4,1.8),x,y,z));
  const glass=new Set(),windows=new Set(),bulbs=new Set();
  const photoCache=new Map();
  home.traverse(n=>{
    if(!n.isMesh) return;
    const materials=Array.isArray(n.material)?n.material:[n.material];
    for(const mat of materials) {
      if(/^Print_/.test(mat.name)){
        if(!photoCache.has(mat.name)){
          mat.map.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());
          photoCache.set(mat.name,paperStock(mat.name,mat.map));
        }
        n.material=photoCache.get(mat.name);
      }
      if(/^Ink_92cfe1/.test(mat.name))windows.add(mat);
      if(/^Ink_ffedaa/.test(mat.name))bulbs.add(mat);
      if(/^Glass(\.|$)/i.test(mat?.name)) {
        glass.add(mat);
        if(!mat.emissive) mat.emissive=new THREE.Color();
        mat.transparent=true; mat.opacity=.158; mat.depthWrite=false;
        mat.needsUpdate=true;
      }
    }
    n.receiveShadow=true; n.castShadow=!materials.some(m=>glass.has(m));
  });
  // 背景绘在相机近景之外，不随拖拽缩放。渐变色与玻璃同时换色。
  const bg=new THREE.Scene(), bgCam=new THREE.OrthographicCamera(-1,1,1,-1,0,2);
  bgCam.position.z=1;
  const gradient=new THREE.ShaderMaterial({
    uniforms:{topColor:{value:new THREE.Color()},baseColor:{value:new THREE.Color()},night:{value:0},aspect:{value:1}},
    depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:[
      'varying vec2 vUv; uniform vec3 topColor,baseColor; uniform float night,aspect;',
      'float noise(vec2 st){ return fract(sin(dot(st,vec2(127.1,311.7)))*43758.5453); }',
      'void main(){ vec2 p=vUv*vec2(aspect,1.); vec3 c=mix(baseColor,topColor,smoothstep(.02,1.,vUv.y));',
      'vec2 g=p*27.; vec2 id=floor(g); vec2 local=fract(g)-.5; float rnd=noise(id);',
      'float star=(1.-smoothstep(.014,.061,length(local)))*step(.936,rnd);',
      'c+=vec3(1.,.88,.65)*star*night*.68; c+=.004*(noise(gl_FragCoord.xy)-.5);',
      'gl_FragColor=vec4(c,1.);',
      '#include <colorspace_fragment>',
      '}'
    ].join('\n')
  });
  bg.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),gradient));
  const swatches=[0x565b87,0xabc1dd,0xfff7e4,0xaaa2b0,0xffd1a7,0xfff5de,0x91aecf,0xf5d1bb,0xffebdf,0xf5faff,0x96b3db,0xffb686,0xffefdc,0x242d52,0xc2e1e5,0xf6b698,0x7d82a3,0xfaf0d9,0xfdd6b9].map(n=>new THREE.Color(n));
  const tint=(target,a,b,c,light,sunset)=>target.copy(swatches[a]).lerp(swatches[b],light).lerp(swatches[c],sunset);
  let last=-9,shade=-1,skySpan='',lampSetting,lastWeather=-1;
  const moon=new THREE.Color(0x7996e6),twilight=new THREE.Color(0x364675);
  const rainCloud=new THREE.Color(0xb9d5ed),rainSky=new THREE.Color(0x829fb8);
  const velvet=new THREE.Color(0xffe7c9),mist=new THREE.Color(0xadc9ff);
  const warm=[8.53,7.19,4.83,6.51,6.93,5.42,6.07,8.23,6.09];
  function update(m) {
    gradient.uniforms.aspect.value=viewport.aspect;
    const dim=stories?.dark||0;
    const bounds=houseBounds(),span=bounds.join('/');
    if(span!==skySpan){
      skySpan=span;
      const extension=rooms.length>1;
      // Directional shadows should reach the orchard, not stop at the
      // previous exterior wall. Keep the original texel density indoors.
      Object.assign(shadow.camera,{left:extension?-18.36:-13,right:extension?17.22:13,
        bottom:extension?-18.5:-12.9,top:extension?17.73:12.9,far:43});
      shadow.camera.updateProjectionMatrix();
    }
    const wet=cloudCover(state.day,m);
    if(abs(last-m)<.187&&abs(shade-dim)<.001&&lampSetting===state.lamp&&abs(lastWeather-wet)<.004)return;
    lampSetting=state.lamp;
    last=m;shade=dim;lastWeather=wet;
    const sun=bell(m,325,480,1020,1198), sunset=bell(m,324,385,405,513)+bell(m,966,1088,1110,1198);
    const awake=bell(m,376,419,1307,1349),hour=clamp((m-720)/393,-1,1);
    const air=wet*sun;
    tint(sky.color,6,9,7,sun,sunset*.37).lerp(rainCloud,air*.7);
    tint(sky.groundColor,0,8,4,sun,sunset*.41).lerp(rainCloud,air*.36);
    tint(key.color,10,12,11,sun,sunset*.76).lerp(rainCloud,air*.872);
    sky.intensity=mix(.867+.257*awake,1.46,sun)+air*.772;
    key.intensity=mix(.51+.172*awake,2.048,sun)*(1-.524*air);
    rim.intensity=.466+.339*sun+.147*sunset;
    rim.color.copy(mist).lerp(velvet,sun*.657+.172*sunset);
    // The winter sun travels left to right. The night direction returns
    // smoothly before dawn. No shadow flip or all-at-once bedtime lamp cut.
    const height=11.937-2.494*abs(hour);
    const orbit=bell(m,281,444,1066,1252);
    key.position.set(mix(5.11,-2.271+hour*10.761,orbit),mix(12.38,height,orbit),mix(-3.8,4.364,orbit));
    key.position.multiplyScalar(1.52);
    shadow.radius=3.78+wet*1.37+(1-sun)*.871;
    for(const [i,light] of lamps.entries()){
      light.intensity=(1-sun+.182*air)*mix(i===2?2.93:.361,warm[i],awake);
      light.color.setHex(i===5?0xffba70:i===2?0xffd399:0xffc987);
      if(i===5&&state.lamp!==null)light.intensity=0;
    }
    tint(gradient.uniforms.topColor.value,13,14,15,sun,sunset);
    tint(gradient.uniforms.baseColor.value,16,17,18,sun,sunset*.86);
    gradient.uniforms.topColor.value.lerp(rainSky,air*.904);
    gradient.uniforms.baseColor.value.lerp(rainCloud,air*.628);
    gradient.uniforms.night.value=(1-sun)*(1-sunset)*(1-.87*wet);
    if(dim){
      sky.color.lerp(moon,dim);sky.groundColor.lerp(twilight,dim);key.color.lerp(moon,dim);
      sky.intensity=mix(sky.intensity,.689,dim);key.intensity=mix(key.intensity,.228,dim);
      rim.intensity=mix(rim.intensity,.159,dim);
      for(const l of lamps)l.intensity*=1-dim;
      gradient.uniforms.topColor.value.lerp(twilight,dim);
      gradient.uniforms.baseColor.value.lerp(moon,dim*.88);
    }
    for(const m of windows){
      tint(m.color,13,14,15,sun,sunset).lerp(rainSky,air*.68);
      m.emissive.copy(m.color);m.emissiveIntensity=.661*(1-.93*dim);
    }
    for(const m of bulbs)m.emissiveIntensity=(.24+.81*(1-sun))*(1-dim);
    for(const mat of glass) {
      tint(mat.color,13,14,15,sun,sunset).lerp(rainSky,air*.6);
      mat.emissive.copy(mat.color); mat.emissiveIntensity=.44+.29*sun;
    }
  }
  return {update,bg,bgCam,lamps,sky,key,rim};
}

// 被面以经纬坐标直接生成。绗缝、滚边和刺绣使用同一套 UV，展开时不会滑离布面。
function quiltPattern(ctx,w,h) {
  ctx.fillStyle='#86bdb7'; ctx.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=64) {
    ctx.fillStyle='#a0cfc5'; ctx.fillRect(i,0,24,h);
    ctx.fillStyle='#c7dfc9'; ctx.fillRect(i+31,0,3,h);
  }
  for(let y=125;y<700;y+=126) for(let x=84+(floor(y/126)%2)*65;x<w-64;x+=128) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(sin(x+y)*.52);
    ctx.fillStyle='#fff3cf';
    for(let i=0;i<6;i++) {
      ctx.rotate(TAU/6); ctx.beginPath(); ctx.ellipse(0,-10,5.2,9,0,0,TAU); ctx.fill();
    }
    ctx.fillStyle='#f9a76c';ctx.beginPath();ctx.arc(0,0,6,0,TAU);ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle='#fff1ce';ctx.fillRect(0,0,w,63);ctx.fillRect(0,h-33,w,33);
  ctx.fillRect(0,0,32,h);ctx.fillRect(w-32,0,32,h);
  ctx.strokeStyle='#528e87';ctx.lineWidth=12;ctx.strokeRect(4,4,w-8,h-8);
  ctx.strokeStyle='#d99569';ctx.lineWidth=3;ctx.setLineDash([8,7]);
  ctx.strokeRect(22,22,w-44,h-44);
  ctx.beginPath();ctx.moveTo(24,51);ctx.lineTo(w-24,51);ctx.stroke();
}
function createBlanket() {
  const nx=76,nz=56;
  const geo=new THREE.PlaneGeometry(1,1,nx,nz);
  const mat=new THREE.MeshStandardMaterial({map:fabric(1024,768,quiltPattern),roughness:.91,side:THREE.DoubleSide});
  const quilt=shape(scene,geo,mat,0,0,0);
  quilt.name='Bed quilt';
  quilt.castShadow=true;quilt.frustumCulled=false;
  const vertices=geo.attributes.position;
  vertices.setUsage(THREE.DynamicDrawUsage);
  const folded=group(scene,6.55,.715,-3.1);
  for(let i=0;i<3;i++) {
    const layer=oval(folded,i===1?0xf7e6bc:0x83bcb1,0,.051*i,0,1.624,.071,.353);
    layer.castShadow=true;
  }
  let lastTime=-10, wasDown;
  return frame=>{
    const [a,b]=frame.pair, t=frame.time;
    const cover=max(a.sleep,b.sleep);
    if((cover===0 && wasDown===false) || (cover===wasDown && abs(t-lastTime)<.032)) return;
    lastTime=t; wasDown=cover||false;
    folded.visible=cover<.995;
    folded.scale.y=max(.001,1-cover);
    for(let i=0;i<=nx;i++) {
      const u=i/nx, x=6.55+3.416*(u-.5);
      const side=ramp(abs(x-6.55),1.54,1.71);
      const left=1-ramp(x,6.13,6.97);
      const unfold=left*a.sleep+(1-left)*b.sleep;
      const top=-3.462-unfold*1.885+(.038*sin(6*x)+.024*sin(13*x))*unfold;
      const hem=-2.834+.009*sin(x*9);
      const peaks=[];
      for(const [k,p] of frame.pair.entries()) {
        const d=(x-p.x)/.633;
        const lift=clamp(1-d*d);
        peaks.push({k,p,lift});
      }
      for(let j=0;j<=nz;j++) {
        const v=j/nz;
        const z=mix(top,hem,v);
        let base=.737+.122*(1-cover)-side*(.091+.065*unfold);
        let height=base;
        for(const {k,p,lift} of peaks) {
          if(!lift || !p.sleep) continue;
          const along=(z-p.z+.464)/.893;
          const fullness=clamp(lift*1.08-along*along*.82);
          const chest=.015*sin(t*2.3+k*1.36);
          height=max(height,base+p.sleep*(.765+chest)*sqrt(fullness));
          // Bound the fabric below by the two paws; drape over each side separately.
          const toes=(abs(x-p.x)-.235)/.247;
          const toesZ=(z-p.z+.147)/.329;
          const feet=clamp(1-toes*toes-toesZ*toesZ);
          height=max(height,base+p.sleep*(.498+.271*sqrt(feet))*ramp(feet,0,.12));
        }
        const bridge=min(a.sleep,b.sleep)*exp(-((x-6.55)**2)/.192-((z+5.1)**2)/.54);
        height=max(height,base+.304*bridge);
        const puff=.025*sin(16*x+v*4.2)+.013*cos(x*29-v*2)+.011*sin(z*15+x*2);
        height+=puff*(.35+.65*unfold);
        height+=.058*exp(-((v-.045)**2)/.00085)-.04*exp(-v*v/.000206);
        height+=.013*cos(TAU*u*16)*unfold-.067*ramp(v,.94,1);
        height+=.125*sin(unfold*PI)*exp(-v*3.4);
        vertices.setXYZ(j*(nx+1)+i,x+.016*sin(9*v+x)*side,height,z+.017*sin(11*x)*v);
      }
    }
    vertices.needsUpdate=true;geo.computeVertexNormals();
  };
}

const varyIdle=(style,i)=>!!((style+i)%2);
function realPetResponse(other,now){return other?bell(now-other.petTime,.167,.455,1.341,2.042):0}
function createDog(i,standIn=null,host=scene) {
  const root=standIn||home.getObjectByName(i?'Jin':'Bai'), prefix=i?'J_':'B_';
  if(!root) throw new Error('模型缺少角色 '+(i?'Jin':'Bai'));
  const bones={}, base={};
  for(const id of ['Body','Head','EarL','EarR','EyeL','EyeR','Mouth','ArmL','ArmR','LegL','LegR','Tail']) {
    const b=root.getObjectByName(prefix+id);
    if(!b) {console.warn('没有找到动作节点',prefix+id); continue;}
    bones[id]=b;
    base[id]={pos:b.position.clone(),s:b.scale.clone(),r:b.rotation.clone()};
  }
  const shadow=contact(host,1.37,.94,.41);
  const headPos=new V3(), paw=[new V3(),new V3()];
  const dog={root,bones,headPos,paw,petTime:-99,petCount:0};
  const portrait=makePortrait(dog,i),plant=setupFeet(dog);
  const pads=[contact(host,.563,.437,.42),contact(host,.563,.437,.42)];
  const s=signOf(i);
  function rotate(id,x,y,z) {
    const n=bones[id];if(!n)return;
    const r=base[id].r;
    n.rotation.set(r.x+x,r.y+y,r.z+z);
  }
  function resize(id,x,y,z) {
    if(bones[id])bones[id].scale.copy(base[id].s).multiply(tempVector.set(x,y,z));
  }
  function shift(id,x,y,z) {
    if(bones[id]) bones[id].position.copy(base[id].pos).add(tempVector.set(x,y,z));
  }
  const tempVector=new V3();
  dog.update=(f,uiTime,kinematic=false)=>{
    dog.followingBall=!!f.pair[i].pursuing;
    if(f.missingPass)f={...f,c:{...f.c,act:'idle'}};
    const {active,weight:w,u,c,ball}=f, p=f.pair[i];
    // The last frame may have used contact solving or a different seat.
    for(const key of ['ArmL','ArmR','LegL','LegR']){
      const b=bones[key],rest=base[key];
      b.position.copy(rest.pos);b.scale.copy(rest.s);b.rotation.copy(rest.r);
    }
    const lead=p.lead, near=+(p.nearSign>0), reply=p.invite;
    const other=f.pair[1-i];
    const look=clamp(turn(0,atan2(other.x-p.x,other.z-p.z)-p.r,1),-.79,.79);
    const t=f.time+i*1.31, gait=sin(p.steps), step=p.move, sit=p.seat, sleep=p.sleep;
    const awake=1-sleep;
    const wave=(freq,offset=0)=>slowWave(f,freq,offset+i*1.31*freq);
    const breath=slowWave(f,2.3,i*1.36);
    const beat=sin((f.elapsed??active)*(lead?4.3:3.628)+p.accent+i*.45),fast=sin((f.elapsed??active)*(i?8.71:9.6)+i),sway=wave(2.52);
    const cue=bell(u,lead?.037:.31,lead?.148:.433,lead?.45:.796,lead?.645:.935);
    const pet=uiTime-dog.petTime, love=bell(pet,0,.14,1.18,1.83);
    const reach=sin(PI*smooth(u));
    const lean=sin(PI*u);
    let bob=(.013*breath+.064*step*abs(gait))*awake;
    let pitch=.042*breath*awake+(i?.162:.11)*step, twist=.085*gait*step, roll=.023*sway*awake+.057*gait*step;
    let nod=-.026+.046*sway-.074*step, glance=.108*wave(1.61)*awake;
    let tilt=(i?.052:.035)*wave(2.3,PI*.5), jaw=.08*breath, eyes=1, tail=1, flap=0;
    // The eyes set off a fraction before the body. A planted dog looks
    // back at the latecomer. The ears follow the stop one beat later.
    const urge=p.anticipate||0,settle=p.brake||0;
    bob-=.037*urge+.048*settle;
    pitch+=.094*urge-.103*settle;nod-=.078*urge-.096*settle;
    roll-=clamp(p.veer||0,-.82,.82)*.098;
    glance+=clamp(p.lookAhead||0,-1,1)*.348+(p.waitLook||0)*.781;
    flap+=(i?.32:.139)*settle-(i?.14:.069)*urge;
    tilt+=(p.waitLook||0)*.15;
    const stride=(i?.48:.638)*gait*step;
    const arms=[stride,-stride],spread=[i?.064:.119,i?.068:.124];
    const boundary=f.c.act==='sleep'||c.act==='walk'||c.act==='pursue'||c.act==='fitting'?1:
      ramp(w,0,.671);
    const phrase=(f.phraseWeight??1)*boundary;
    const neutral=phrase<1?{bob,pitch,twist,roll,nod,glance,tilt,jaw,eyes,tail,flap}:null;
    const up=(l,r=l,a=0,b=a)=>{arms[0]+=l*w;arms[1]+=r*w;spread[0]+=a*w;spread[1]+=b*w;};
    const working=sit*(1-sleep);
    arms[0]-=.65*working+p.hop*.65;arms[1]-=.65*working+p.hop*.65;
    switch(c.act) {
      case 'idle': {
        if(f.souvenir)break;
        const answer=bell(u,lead?.044:.322,lead?.171:.462,lead?.337:.711,lead?.52:.902)*w;
        const watching=bell(u,lead?.398:.058,lead?.523:.165,lead?.753:.47,lead?.96:.632)*w;
        const sleepy=p.seat>.5&&p.on!=='stool';
        const snuggle=bell(u,.517,.704,.824,.983)*w;
        glance+=look*(.538*watching+.722*answer);
        tilt+=p.nearSign*(.157*watching-.207*answer+.044*beat*answer);
        nod+=answer*((lead?.047:.116)*sin(active*5.64)-.082);
        if(varyIdle(f.v.style,i)){
          arms[near]-=answer*(1.271+.384*sin(active*5.7));
          spread[near]+=.294*answer;flap+=(i?.252:.113)*answer;
        }else{
          arms[1-near]-=.874*answer;roll+=p.nearSign*.126*answer;
          nod+=.18*answer;jaw+=.359*answer;
        }
        if(sleepy){nod+=.21*snuggle;eyes*=1-.915*snuggle;tail*=.714}
        tail+=.88*answer;break;
      }
      case 'bread': {
        const chef=i===f.v.leader;
        const pass=bell(u,.171,.399,.51,.726);
        const nibble=bell(u,chef?.634:.491,chef?.794:.663,chef?.835:.739,.953);
        up(-1.193-.399*pass,-1.197-.513*pass,-.147,-.176);
        nod+=w*(.176+.119*pass-.171*nibble);
        roll+=s*.083*nibble;glance+=look*.489*pass*w;
        jaw+=nibble*(.395+.193*fast);flap+=.145*nibble;tail+=.677*nibble;
        break;
      }
      case 'juice':{
        const push=bell(u,.059,.172,.211,.265)+bell(u,.242,.293,.337,.389);
        const sip=bell(u,i?.586:.514,i?.737:.692,.835,.961);
        if(i){arms[0]-=(1.71-.486*push)*w;pitch+=.249*push*w;flap+=push*.139}
        else{arms[1]-=.884*w;glance+=look*(.57-.342*sip)*w}
        nod+=.209*push*w-.263*sip*w;
        tilt+=s*(.188*sip-.095*push);tail+=.617*sip;eyes*=1-.927*sip;
        break;
      }
      case 'tidy':
        if(!i) {
          up(-1.28+.24*beat,-1.61+.24*beat,-.57,-.54);
          twist+=.38*beat*w;nod+=.28*w;roll-=.08*beat*w;
        } else {
          const fold=.5+.5*sin(active*2.1);
          up(-.89-.41*fold,-1.07-.15*fold,-.31-.44*fold,-.26);
          nod+=.31*w;glance+=.16*beat*w;
        }
        break;
      case 'plants':
        if(!i) {
          up(-1.71,-1.88,-.29,-.45);roll+=.14*beat*w;nod+=.133*w;
        } else {
          up(-1.97+.22*beat,-.26,-.06,.35);tilt+=.18*beat*w;
          glance-=.36*w;tail+=.61*w;flap+=.09*beat*w;
        }
        break;
      case 'flower': {
        const give=i===f.v.giver,take=handoff(f);
        const hold=give?1-take:take;
        up(-1.251*hold-.37,-1.207*hold-.37,-.335*hold,-.335*hold);
        nod+=.19*w*sin(PI*u);tilt+=s*.22*w;tail+=1.05*w;
        if(!give)eyes*=1-.94*bell(u,.58,.66,.87,.98);
        break;
      }
      case 'sleep':break;
      case 'lean':{
        const a=p.observe;
        if(!a)break;
        const {approach,adjust,point,reply}=a;
        const aim=a.watch?0:i?0:1;
        nod-=.297*point+.133*approach-.093*reply*cos(6.32*f.elapsed);
        glance+=look*.621*reply;
        tilt+=s*.146*reply;
        flap+=(i?.211:.097)*(point+.513*reply);
        jaw+=.236*point+.349*reply;
        arms[aim]-=1.417*adjust+1.846*point;
        spread[aim]+=.185*adjust+.17*point;
        arms[1-aim]-=.884*reply;
        tail+=.517*reply+.473*point;
        break;
      }
      case 'nap': case 'hug': {
        const doze=c.act==='nap',hug=c.act==='hug',far=1-near;
        // One offers a paw, the other leans in and settles.
        roll-=p.nearSign*(lead?.034:.067)*reply;tilt-=p.nearSign*(lead?.056:.127)*reply;
        glance+=look*(lead?.407:.316)*reply;
        nod+=doze?(lead?.15:.306)*reply:((lead?.073:-.122)+.029*beat)*reply;
        arms[near]-=(1.54-.41*sit)*reply;spread[near]+=.28*reply;
        if(lead&&hug){arms[far]-=(.42+.57*cue)*w;spread[far]+=.42*cue}
        else if(!lead){arms[far]-=(doze?.053:.346)*reply;flap-=.083*reply}
        tail*=1-(doze?.769:.339)*reply;
        if(doze)eyes*=1-.967*bell(u,lead?.07:.213,lead?.19:.36,.873,.983);
        else eyes*=1-.958*bell(u,lead?.27:.159,lead?.433:.346,lead?.734:.857,.951);
        break;
      }
      case 'wake': case 'stretch': case 'yawn': {
        const reach=bell(u,lead?.01:.196,lead?.246:.507,lead?.371:.678,lead?.779:.993);
        if(lead) {
          up(-reach*2.49,-reach*2.51,.426*reach,.431*reach);
          pitch-=.128*reach;flap=(i?.53:.22)*reach;
        } else {
          arms[near]-=.641*reach;
          arms[1-near]-=2.351*reach;spread[1-near]+=.761*reach;
          roll+=p.nearSign*.216*reach;
          glance+=look*.56*(1-reach)*w;flap=-.11*reach;
        }
        nod-=(i?.36:.245)*reach;jaw+=.82*reach;eyes*=1-.969*reach;
        break;
      }
      case 'dance': {
        const d=p.dance;
        if(!d)break;
        const mark=sin(d.rhythm),accent=cos(d.rhythm*2);
        const openHands=1-d.hold,show=d.solo;
        const outer=+(i===0?(f.v.side<0):(f.v.side>0));
        // The caller throws a wide arm up. The answering dog first tucks
        // both paws to the chest, then sweeps the outside one on the reply.
        if(lead){
          up(-.82-.36*mark,-.523+.414*mark,.31,.52);
          arms[outer]-=show*1.74;spread[outer]+=.66*show;
          tilt-=.19*mark*w;flap+=(i?.295:.127)*show;
        }else{
          up(-1.124+.132*accent,-1.17-.119*mark,-.505+.66*show,-.53+.541*show);
          arms[outer]-=show*1.177;spread[1-outer]+=.327*show;
          glance+=look*.68*openHands*w;nod+=.164*mark*w;
          flap+=(i?.434:.139)*show;
        }
        if(d.style%2&&d.hold) {
          arms[outer]-=(lead?1.07+.395*mark:.179+.254*mark)*d.hold;
          spread[outer]+=(lead?.662:.279)*d.hold;
        }
        roll+=((lead?.191:.123)*openHands+.056)*mark*w;
        twist+=(lead?.18:.091)*accent*w*openHands;
        bob+=w*((lead?.024:.018)*accent-.008);
        glance-=sin(p.r)*d.hold*(lead?.464:.319);
        nod-=.123*show+.108*w;
        tail+=(lead?1.199:.715)*w;jaw+=(lead?.301:.177)*w+.371*show;
        flap+=w*(i?.234:.108)*mark;break;
      }
      case 'sniff':case 'fetch':
        if(p.contest){
          const {pull,brace,defend}=p.contest;
          nod+=.278*brace-.115*pull;pitch+=.188*brace-.163*pull;
          bob-=.094*brace+.029*pull;tilt+=s*.134*pull;roll+=s*.107*brace;
          arms[near]-=1.132*brace;arms[1-near]-=1.411*brace;
          jaw+=.507*brace;tail+=.947*brace;flap+=.161*brace*fast;
          eyes*=1-.527*defend*pull;break;
        }
        const scoop=p.scoop||0,wind=p.anticipation||0;
        const eyeLine=turn(0,atan2(ball.x-p.x,ball.z-p.z)-p.r,1);
        glance=mix(glance,clamp(eyeLine*.192,-.247,.247)-sin(p.r)*.19,w);
        tilt+=(i?-.067:.049)*w;
        nod+=w*(.033-.123*ball.y)+.422*scoop;
        bob-=.125*scoop+.028*wind;
        pitch+=.263*scoop+(p.throwing?-.14:.101)*wind;
        twist+=.154*wind*signOf(near);flap-=.119*scoop;
        if(c.act==='sniff'||f.v.ballStage?.quiet){
          up(-.51-.487*scoop,-.67-.287*scoop,.125,.116);
          nod+=.09*fast*scoop;tilt+=s*.253*cue;
          tail+=1.094*cue;flap+=(i?.273:.142)*cue;
          jaw+=cue*.375;break;
        }
        if(p.throwing){
          arms[near]-=.88*p.hit;pitch-=.083*p.hit;
          arms[1-near]-=1.28*p.hit;spread[near]+=.46*w;
          jaw+=.377*p.hit;roll-=.091*signOf(near)*p.hit;
        }else{
          up(-.452-.624*p.hit,-.442-.694*p.hit,.205,.205);
          pitch+=.155*p.hit;jaw+=.398*w;tilt+=.116*signOf(near)*w;
        }
        tail+=.81*w;flap+=(i?.237:.086)*fast*w;
        break;
      case 'paws': {
        const arm=+(signOf(i)*f.v.side<0);
        arms[arm]-=1.811*(p.ready||0);spread[arm]+=.131*w;
        arms[1-arm]-=lead?.337*w:.921*(1-p.hit)*w;
        pitch+=(lead?.141:.079)*p.hit;nod-=(lead?.144:.086)*p.hit;
        tilt+=signOf(arm)*(lead?.138:-.08)*w;tail+=w;jaw+=.422*p.hit;
        break;
      }
      case 'chase':
        pitch+=(lead?.147:.047)*w;flap+=(i?.39:.15)*gait*step;
        glance+=(lead?-.431:.073)*signOf(i)*w*(.52+.48*beat);tail+=w;jaw+=(lead?.514:.314)*w;
        if(!lead)arms[near]-=.611*w*clamp(beat);
        break;
      case 'shake':
        twist+=(i?.279:.171)*fast*w;glance+=.36*fast*w;flap+=(i?.687:.308)*sin(t*12.3)*w;
        arms[lead?0:1]-=cue*1.262;roll+=signOf(i)*.117*cue;
        tilt+=.1*beat*w;up(-.12,-.12,.56+.21*beat,.56-.21*beat);eyes*=1-.9*w;
        break;
      case 'concert':
        if(i){
          up(-1.434,-1.76+.32*fast,-.14,-.321);
          tilt+=.126*beat*w;nod+=.118*w;flap+=.106*beat*w;jaw+=.24*w;tail+=.533*w;
        }else{
          up(-1.139-.783*beat,-1.168+.665*beat,.525,.624);
          roll+=.146*beat*w;nod-=.091*w;glance+=look*.352*w;jaw+=.304*cue;
        }
        break;
      case 'book': case 'atlas': {
        const page=pageTurn(f),flip=sin(page*PI);
        if(lead){
          up(-.771,-.694,-.26,-.341);arms[near]-=.457*flip;
          nod+=.144*w;glance+=w*(.168*sin(active*1.71)+.133*look);tilt+=.044*beat*w;
        }else{
          arms[near]-=1.217*w;arms[1-near]-=(.51+.433*cue)*w;
          nod+=.2*w-.199*flip;tilt-=s*.131*reply;glance+=look*(.537*flip+.2*reply);
          jaw+=.256*flip;flap+=.147*flip;
        }
        pitch+=.034*w;break;
      }
      case 'groom':
        if(lead){
          arms[near]-=w*(1.516+.344*beat);spread[near]+=.371*w;
          tilt+=.079*look*w;glance+=.688*look*w;
        }else{
          tilt+=s*.283*w;nod+=.181*reply;eyes*=1-.911*reply;
          arms[1-near]-=.712*reply;flap-=.121*reply;
        }
        break;
      case 'brush': {
        const k=i?0:1;
        arms[k]-=w*(2.07+.178*fast);spread[k]-=.63*w;
        arms[1-k]-=w*(i?.866:.338);
        glance+=.074*fast*w;tilt+=(i?-.091:.054)*w;nod+=.087*w;jaw+=w*(.346+.172*fast);break;
      }
      case 'wash': case 'shower':
        if(c.act==='shower' && p.x<bathX(-8.5)) {
          up(-2.111+.232*beat,-2.138-.251*beat,.383,.396);
          tilt+=.16*beat*w;eyes*=1-.95*w;flap=.19*beat*w;
        } else {
          if(p.x<bathX(-7.81)){up(-1.62+.172*beat,-1.483-.122*beat,-.265,-.211);tilt-=.169*w;flap+=.231*w*beat}
          else{up(-1.207+.228*beat,-1.218-.231*beat,-.461,-.459);pitch+=.209*w;nod+=.144*w}
        }
        break;
      case 'cook':
        if(i){up(-1.286,-1.964+.22*fast,.066,-.319+.316*beat);twist+=.152*beat*w;flap+=.096*beat*w}
        else{up(-1.477+.137*beat,-1.422-.151*beat,-.366,-.389);glance+=.24*cue*w}
        pitch+=.111*w;nod+=(i?.211:.139)*w;tail+=.316*w;
        break;
      case 'serve': case 'clear': {
        const set=lead?bell(u,.034,.281,.568,.814):bell(u,.175,.485,.734,.961);
        up(-.736*set,-.69*set,-.353*set,-.365*set);
        pitch+=.19*set*w;nod+=.24*set*w;glance+=look*.259*cue;break;
      }
      case 'bow': {
        const bow=bell(u,lead?.125:.32,lead?.33:.503,lead?.58:.719,lead?.839:.963);
        up(-.743,-.761,-.693,-.714);
        pitch+=(i?.265:.337)*bow;nod+=.209*bow;
        eyes*=1-.918*bow;glance+=look*.618*w*(1-bow);break;
      }
      case 'eat': {
        const bite=biteBeat(f,i);
        const spoon=i?0:1;
        arms[spoon]-=(.761+.928*bite)*w;spread[spoon]-=.338*w;
        arms[1-spoon]-=(i?.631:.336)*w;spread[1-spoon]-=.214*w;
        nod+=w*(.106-.175*bite+.032*fast);pitch+=w*(.067-.087*bite);
        jaw+=.538*bite;eyes*=1-.92*w*ramp(bite,.919,.992);tail+=.29*w;break;
      }
      case 'share': {
        const giving=i===(f.day+c.meal)%2;
        arms[near]-=(giving?1.352:.65)*w;spread[near]+=.296*w;
        glance+=look*.294*w;twist+=look*.115*w;nod+=giving?.157*w:-.082*w;
        tilt+=s*(giving?.17:.049)*w;jaw+=(giving?.047:.54)*reply;
        break;
      }
      case 'drink': {
        const sip=cupBeat(f,i);
        arms[1-near]-=w*(1.136+.765*sip);spread[1-near]-=.381*w;
        if(!lead)arms[near]-=.831*sip;
        nod-=(lead?.271:.189)*sip;eyes*=1-.86*sip;break;
      }
      case 'clean':
        if(!i){up(-1.425+.201*fast,-1.424-.211*fast,-.325,-.325);pitch+=.169*w;nod+=.188*w;twist+=.153*w*beat}
        else{up(-1.562,-1.437+.228*beat,-.16,-.273);tilt-=.132*w;glance+=.192*cue*w}
        break;
    }
    // Short accents are timed from the action, not an arbitrary screen frame.
    // Bai often checks the other dog before committing. Jin lands with a
    // deeper settle and a delayed ear beat. Hold objects on their own tracks.
    if((f.sourceArrival??f.arrival)===1&&w>.001&&!sleep){
      const timbre=i?.94:1.08;
      const respond=i?.071:.014;
      if(c.act==='wake'||c.act==='stretch'||c.act==='yawn'){
        const delay=lead?0:.178;
        const inhale=bell(u-delay,.005,.061,.096,.225);
        const settle=bell(u-delay,.473,.55,.611,.741);
        const sleepy=c.act==='yawn';
        bob-=.039*inhale+.024*settle;
        nod+=(sleepy?.192:.118)*inhale+.089*settle;
        flap+=(i?.179:.077)*settle-.046*inhale;
        if(sleepy){eyes*=1-.714*settle;tail*=1-.628*settle}
      }else if(['hug','nap'].includes(c.act)){
        const rest=bell(u,lead?.156:.317,lead?.327:.473,.679,.879);
        const check=bell(u,.067+respond,.137+respond,.194+respond,.283+respond);
        const cuddle=bell(u,.55+respond,.623+respond,.705+respond,.837+respond);
        nod+=.047*rest+.067*check;glance+=look*.237*check;
        tilt-=p.nearSign*(i?.085:.057)*cuddle;
        tail*=1-.566*rest;flap+=(i?.083:.041)*check;
        if(c.act==='nap'){jaw*=.29;bob-=.019*cuddle}
      }else if(c.act==='flower'||c.act==='share'){
        const gift=c.act==='flower',giver=gift?p.giver:i===(f.day+c.meal)%2;
        const anticipation=bell(u,.127,.227,.302,.448),relief=bell(u,.532,.641,.737,.912);
        nod+=.072*anticipation-(giver?.039:.121)*relief;
        flap+=(i?.21:.096)*relief;tail+=relief*(giver?.472:.911);
        if(!giver){tilt+=s*.076*anticipation;jaw+=.196*relief}
      }else if(c.act==='paws'){
        const recoil=clamp((p.ready||0)-p.hit);
        bob-=.058*recoil;flap+=(i?.276:.127)*p.hit;
        tilt+=.062*s*recoil;eyes*=1-.686*p.hit;
      }else if(c.act==='drink'||c.act==='juice'||c.act==='eat'){
        const eat=c.act==='eat';
        const swallow=eat?biteBeat(f,i):c.act==='drink'?cupBeat(f,i):bell(u,i?.619:.542,i?.738:.674,.806,.917);
        const gulp=bell(swallow,.562,.884,.934,1);
        nod+=.043*gulp-.026*swallow;
        eyes*=1-.442*gulp;flap+=.077*gulp;
        if(eat){jaw+=.121*swallow*(1+sin(active*(i?10.718:12.352)));tilt-=s*.057*swallow}
      }else if(c.act==='book'||c.act==='atlas'){
        const page=pageTurn(f),follow=sin(page*PI);
        glance+=timbre*(.123-.246*page)*follow;
        nod-=.047*follow;flap+=.107*follow;
        eyes*=1-.821*bell(page,.691,.812,.878,.982);
      }else if(c.act==='groom'){
        const hush=bell(u,.173,.341,.743,.889);
        nod+=.058*hush;glance+=look*(lead?.157:.083)*hush;
        if(!lead){tail*=1-.64*hush;tilt-=s*.095*hush}
      }else if(c.act==='shake'||c.act==='shower'){
        const shake=c.act==='shake';
        const spray=bell(u,.042+respond,.147+respond,.342+respond,.478+respond)+
          .829*bell(u,.503+respond,.598+respond,.728+respond,.895+respond);
        if(shake){
          const pulse=.443+.557*spray;
          twist*=pulse;glance*=pulse;flap*=pulse;
          eyes=mix(1,eyes,.277+.697*spray);
        }
        tilt+=s*.059*spray;tail*=1-.277*spray;
      }else if(c.act==='concert'){
        const bar=wrap((f.elapsed+.094*i)/1.713,1);
        const pickup=bell(bar,.008,.119,.213,.436),answer=bell(bar,.417,.538,.603,.856);
        bob+=.023*(pickup-answer);tilt+=s*.074*answer;
        jaw+=.263*(i?pickup:answer);flap+=(i?.151:.073)*pickup;
      }else if(c.act==='idle'){
        const watch=bell(u,.148+respond,.219+respond,.352+respond,.592+respond)*w;
        const soft=bell(u,.52+respond,.639+respond,.685+respond,.849+respond)*w;
        if(c.place==='foyer'){glance+=.173*watch;flap+=.189*watch}
        if(c.place==='rest'||c.place==='couch'||c.place==='nook'){nod+=.066*soft;eyes*=1-soft*.52}
        tail*=1-.423*soft;tilt-=s*.053*watch;
      }
    }
    if(neutral){
      // Return to a shared silhouette before swapping the caller. Live prop
      // tracks, gait, breathing and planted feet keep their own clocks.
      const carry=['book','atlas','brush','concert','tidy','plants','juice','bread'].includes(c.act);
      const baseArm=carry?-.873:0;
      for(const k of [0,1]){
        const rest=(k?-stride:stride)-.65*working-.65*p.hop+baseArm*w;
        arms[k]=mix(rest,arms[k],phrase);
        spread[k]=mix(i?.066:.12,spread[k],phrase);
      }
      bob=mix(neutral.bob,bob,phrase);pitch=mix(neutral.pitch,pitch,phrase);
      twist=mix(neutral.twist,twist,phrase);roll=mix(neutral.roll,roll,phrase);
      nod=mix(neutral.nod,nod,phrase);glance=mix(neutral.glance,glance,phrase);
      tilt=mix(neutral.tilt,tilt,phrase);jaw=mix(neutral.jaw,jaw,phrase);
      flap=mix(neutral.flap,flap,phrase);tail=mix(neutral.tail,tail,phrase);
      eyes=mix(1,eyes,phrase);
    }
    // Body support outlives its activity label. Use the bed contact on
    // both sides of waking, getting up and restoring an interrupted nap.
    if(sleep>0){
      nod=mix(nod,.025+.035*breath,sleep);
      tilt+=s*.11*sleep;glance-=s*.14*sleep;
      arms[0]-=(i?.34:.12)*sleep;arms[1]-=(i?.15:.402)*sleep;
      tilt+=sleep*(i?.046*wave(.863):.028*wave(.747,PI*.5));
      if(!i){
        const move=t=>bell(wrap(t,11),1,1.6,2.1,3);
        const amount=f.restoreClock===undefined?move(t):mix(move(f.restoreClock),move(t),f.resumeAmount);
        arms[1]-=.16*amount*sleep;
      }
      spread[0]+=.17*sleep;spread[1]+=.135*sleep;
      jaw+=.06*sleep*breath;tail*=awake;
    }
    // 端菜和收盘共用同一托盘姿态，跨片段时不松爪。
    const hold=c.act==='cook'?ramp(u,.79,1):c.act==='serve'?1-ramp(u,.31,.83):
      c.act==='clear'?ramp(u,.12,.61):c.act==='clean'?1-ramp(u,.04,.29):0;
    if(hold) {
      for(let k=0;k<2;k++) {
        arms[k]=mix(arms[k],-1.78,hold*(f.fade??1));spread[k]=mix(spread[k],-.4,hold*(f.fade??1));
      }
      pitch+=hold*.033*(f.fade??1);
    }
    if(p.mime){
      const a=p.mime,value=a.opacity??1;
      for(let k=0;k<2;k++){
        arms[k]+=value*(a.arms?.[k]||0);spread[k]+=value*(a.spread?.[k]||0);
      }
      bob+=value*(a.bob||0);roll+=value*(a.roll||0);twist+=value*(a.twist||0);
      nod+=value*(a.nod||0);glance+=value*(a.yaw||0);tilt+=value*(a.tilt||0);
      flap+=value*(a.ear||0);pitch+=value*(a.pitch||0);eyes*=1-value*(a.blink||0)*.97;
      jaw+=value*(a.jaw||0);tail+=value*.713;
    }
    if(p.watch){
      const {lead,seek,cue,kind,reach,play,elevation,yaw}=p.watch;
      const focus=(play&&kind==='ball'?.42:1)*seek;
      const bearing=turn(0,yaw-p.r,1);
      const paired=kind==='ball'?0:p.watch.lean;
      const range=mix(.846,.446,paired);
      glance=mix(glance,clamp(bearing*mix(.852,.688,paired),-range,range),focus);
      nod=mix(nod,clamp(elevation*.46,-.51,.389)-.142*cue,focus*(1-(p.scoop||0)));
      tilt+=s*(.177*cue+.044*seek);
      flap+=cue*(i?.457:.194)+.115*reach;tail+=1.054*seek;jaw+=cue*.811;
      if(c.act==='pursue'){
        const arm=p.watch.hand??+(sin(bearing)>.01),side=signOf(arm);
        const support=1-arm,{grip=0,brace=0,high=0,push=0,wait=0,squat=0,lean:lock,beat:phase}=p.watch;
        pitch+=.081*step;
        if(kind==='tug'){
          const reset=sin(TAU*phase*2)*lock;
          roll-=side*(.061*lock+.087*brace);pitch+=-.126*lock+.137*brace;bob-=.053*lock+.033*abs(brace);
          arms[arm]-=1.28*grip;arms[support]-=(i?.617:.793)*lock+.305*brace;
          spread[support]+=.21*lock-.16*brace;twist+=side*.14*brace;
          eyes*=1-.52*clamp(-brace-.08);jaw+=.369*lock+.12*reset;
          const relax=lock*bell(phase,.318,.409,.492,.554);
          nod+=.109*brace-.071*relax;flap+=.119*brace+.061*reset+(i?.136:.067)*relax;
          tail-=.673*lock-.462*relax;jaw+=relax*.197;
        }else if(kind==='foam'){
          arms[arm]-=1.223*grip+2.014*high;spread[arm]+=.286*high;
          arms[support]-=.549*grip+.947*high;spread[support]+=.456*high;
          pitch+=.078*push+.119*squat-.121*high;bob-=.083*squat;
          roll+=side*(.092*high-.068*push);flap+=.317*high-.138*squat;
          jaw+=.272*grip-.147*push+.74*high;eyes*=1-.803*squat;
          tilt-=side*(.081*wait+.095*push);tail+=.672*high-.701*push;
        }else if(kind==='glider'){
          const receive=p.watch.ready||0;
          twist+=side*(.167*push-.148*high);roll+=side*(.132*high-.124*push);
          bob-=.069*push;pitch+=.091*push-.083*high;
          spread[support]+=.419*lock+.571*high;arms[support]-=.58*lock+.415*high;
          arms[arm]-=1.37*grip+1.607*high+.85*receive;spread[arm]+=.24*high+.21*receive;
          arms[support]-=.528*receive;spread[support]+=.196*receive;
          flap+=.238*high-.081*push;jaw+=.526*high+.116*wait;tail+=high-.469*push;
        }else{
          arms[arm]-=1.22*reach;pitch+=.312*reach;bob-=.128*reach;
          jaw+=.462*reach;
        }
        if(lead){const choice=kind==='ball'?near:support;arms[choice]-=1.32*cue;spread[choice]+=.136*cue}
      }
    }
    const peer=realPetResponse(characters?.[1-i],uiTime)*(1-love)*awake;
    if(peer){
      glance+=look*.673*peer;tilt+=s*.19*peer;
      nod-=.137*peer;flap+=.182*peer;tail+=.617*peer;
      if(!p.move&&c.act==='idle')arms[near]-=(i?.804:1.044)*peer;
    }
    const petActive=love*awake;
    tilt+=.17*s*petActive;
    nod-=.26*petActive;eyes*=1-.96*love;
    jaw+=.39*petActive;tail+=1.52*petActive;
    if(c.meal<0 && !sit && step<.1) {
      arms[i]-=1.66*petActive; spread[i]+=(.46+.21*sin(pet*16))*petActive;
    }
    const lid=blinkWave(f,i);
    eyes=max(.064,eyes*min(lid,awake));
    const feeling=faceIntent(f,p,i,glance,look,love,peer);
    glance+=feeling.yaw;nod+=feeling.nod;tilt+=feeling.tilt;
    if(c.act==='idle'&&!f.souvenir){
      glance=mix(glance,flexJointAngle(glance,.232,.394),w);
    }else if(c.act==='flower'){
      glance=mix(glance,flexJointAngle(glance,.092,.18),w);
    }else if(f.souvenir||c.act==='quilt'||c.act==='making'){
      glance=flexJointAngle(glance,.35,.61);
    }
    if(p.observe?.eye){
      const a=p.observe,k=a.eye;
      nod=mix(nod,-a.focus.elevation,k);glance*=1-k;tilt*=1-k;
      pitch*=1-k;twist*=1-k;roll*=1-k;bob*=1-.887*k;
      eyes=mix(eyes,1,k);feeling.gx*=1-k;feeling.gy*=1-k;
      feeling.wink=k;
    }
    root.position.set(p.x,p.y,p.z);
    root.rotation.set(-PI*.5*sleep,p.r,0,'YXZ');
    shift('Body',0,bob,.014*breath*sleep);
    rotate('Body',pitch,twist,roll);
    resize('Body',1+.009*breath,1+.012*breath,1+.015*breath);
    rotate('Head',nod,glance,tilt);
    // A close greeting keeps the shoulder anchors and planted paws in
    // place. Give the two heads just enough side clearance to tip together.
    const shoulderToShoulder=dist(p,other);
    const nearHead=(1-ramp(shoulderToShoulder,1.063,1.267))*(1-sleep);
    const away=atan2(p.x-other.x,p.z-other.z)-p.r;
    shift('Head',.085*sin(away)*nearHead,.009*breath+.014*nearHead,.091*sleep+.037*cos(away)*nearHead);
    portrait(f,p,eyes,jaw,love,glance,feeling,uiTime,kinematic);
    for(const [k,id] of ['L','R'].entries()) {
      const dir=signOf(k);
      rotate('Arm'+id,arms[k],-.085*dir,dir*spread[k]);
      rotate('Leg'+id,dir*gait*step*.67-1.37*sit-.39*p.hop-.05*sleep,0,dir*(.074+.093*sit));
      const inertia=(i?.129:.063)*sin(p.steps-(i?.81:.53))*step;
      const freeSide=1-.761*nearHead*+(dir*signOf(near)>0);
      const turnEar=freeSide*feeling.listen*(.62+.381*dir*feeling.gx);
      const echo=slowWave(f,i?5.12:6.09,(k?-.57:.093)-i*.41);
      const flick=(feeling.flutter+(i?.142:.081)*turnEar*echo)*(motionReduced?.33:1);
      const swing=awake*(.069*sway+flap+step*.18*abs(gait)+inertia+flick);
      const openEar=.06*breath+.11*p.hop+.19*love+flap*.4+
        freeSide*(i?.164:.093)*feeling.peak+(i?.122:-.197)*turnEar+.069*feeling.blow;
      const free=nearHead*+(dir*signOf(near)>0);
      const safeEar=flexJointAngle(swing,i?.41:.287,i?.819:.529);
      // A hanging ear fans out; an upright one tilts in the opposite direction.
      const curl=i?max(-.041,openEar)-free*.051:openEar*.756+free*.166;
      rotate('Ear'+id,safeEar+free*(i?.093:.011),dir*(free*.147+turnEar*.087),dir*flexJointAngle(curl,.204,.43));
    }
    const tuck=clamp(sit*(p.on==='chair'||p.on==='sofa'||p.on==='edge'?1:.459)+sleep);
    const wagRate=i?7.476:8.216;
    const wag=flexJointAngle(.562*wave(wagRate,i+.128*wave(1.694))*tail,.461,i?.987:1.145);
    // Transfer excess yaw into a curling, upward tail. Preserve full root
    // movement in free space and lay the tail along a cushion when seated.
    const lift=-.18+.157*wave(6.6,PI/2)*min(tail,1.962)+.223*abs(wag)+.274*tuck;
    rotate('Tail',lift,mix(wag,(i?1:-1)*1.021+.089*wag,tuck),.268*wave(8.1,PI/2)*min(1.573,tail));
    root.updateWorldMatrix(true,true);
    plant(p);
    if(bones.Head) headPos.set(0,0,0).applyMatrix4(bones.Head.matrixWorld);
    else headPos.copy(root.position).y+=1;
    for(let k=0;k<2;k++) {
      const arm=bones[k?'ArmR':'ArmL'];
      if(arm)pawPoint(k,paw[k]).applyMatrix4(arm.matrixWorld);
      else paw[k].copy(headPos).y-=.32;
    }
    if(kinematic)return;
    dog.tailor?.adapt(f,p);
    const floorY=(p.on==='starloft'?loftSupport(p.x,p.z):floorAt(p.x,p.z))+.009+(p.platform||0);
    const under=({chair:.553,stool:.797,sofa:.502,nook:.917,edge:.702,bed:.701})[p.on]||floorY;
    for(let k=0;k<2;k++){
      const pad=dog.feet[k],fade=clamp(1-sit-sleep-p.hop);
      pads[k].visible=fade>.011;
      if(pads[k].visible){
        pads[k].position.copy(pad.anchor);pads[k].position.y=pad.floor+.005;
        pads[k].material.opacity=fade*.467*(1-clamp(pad.delta/.137));
      }
    }
    const elevated=(sit>.5 || sleep>.2) && p.y>0;
    shadow.position.set(p.x,elevated?under:floorY,p.z-.28*sleep);
    shadow.material.opacity=(.351-.209*clamp(p.hop))*(1-.52*sleep);
    shadow.scale.set(1-.12*sit,1+.65*sleep,1);
  };
  dog.soft=makeSoftContacts(dog,i);dog.tailor=tailor(dog,i);
  return dog;
}

function makeMeal(i) {
  const dish=group(scene), s=signOf(i);
  const glaze=i?0xe6f2de:0xffecd0, rim=i?0x4c9388:0xd97e5a;
  disc(dish,0xe9d2ac,0,.027,0,.248,.04);
  disc(dish,glaze,0,.053,0,.314,.038);
  ring(dish,glaze,0,.085,0,.296,.026);
  ring(dish,rim,0,.106,0,.291,.007);
  const menus=[group(dish),group(dish),group(dish)];
  const food=group(dish,0,.077,0);
  menus.forEach(g=>food.add(g));
  const [toast,rice,soup]=menus;
  cube(toast,0xaf5f29,-.048,.027,-.01,.288,.067,.299).rotation.y=.18;
  cube(toast,0xffcb75,-.048,.063,-.01,.257,.017,.268).rotation.y=.18;
  oval(toast,0xfff9e7,-.044,.078,-.004,.15,.033,.115);
  oval(toast,0xf5a52e,-.052,.109,-.008,.064,.044,.062);
  for(let k=0;k<3;k++) {
    const x=.143+.034*sin(k*PI/2),z=.097*(k-1);
    oval(toast,0xe25d43,x,.057,z,.055,.056,.053);
    oval(toast,0x649354,x,.11,z,.039,.009,.022).rotation.y=k*2;
  }
  oval(rice,0xfffbde,.076,.057,-.031,.153,.119,.173);
  for(let k=0;k<11;k++) {
    const a=TAU*k/11;
    oval(rice,k%3?0xf9f6dd:0x61784c,.077+.089*cos(a),.159+.012*sin(k*3),-.026+.092*sin(a),.019,.009,.011).rotation.y=k;
  }
  for(let k=0;k<4;k++) {
    oval(rice,0xac582f,-.105,.069,-.165+k*.097,.101,.045,.053).rotation.y=.18;
    oval(rice,0x62a24e,-.086+k*.069,.058,.157,.056,.052,.05);
    cube(rice,0xf4a236,-.196+k*.066,.113,.107,.041,.036,.04).rotation.y=k;
  }
  disc(soup,glaze,0,.046,0,.225,.106);
  ring(soup,rim,0,.106,0,.224,.013);disc(soup,0xc97836,0,.104,0,.211,.008);
  for(let k=0;k<4;k++) {
    const noodle=ring(soup,0xffdb81,.026*cos(k),.114,.009*k,.079+.022*k,.009);
    noodle.scale.x=.78;noodle.rotation.z=k*.7;
    oval(soup,0x80aa59,-.156+.038*k,.124,.091-.019*k,.03,.011,.015).rotation.y=k;
  }
  oval(soup,0xfff6de,.064,.126,-.077,.086,.023,.075);oval(soup,0xffae34,.062,.149,-.079,.041,.015,.038);
  const cup=group(scene);
  disc(cup,glaze,0,.106,0,.11,.195);ring(cup,rim,0,.207,0,.109,.009);
  disc(cup,0xb77c48,0,.2,0,.098,.005);
  ring(cup,glaze,.112*s,.115,0,.069,.017).rotation.x=0;
  const spoon=group(scene);
  oval(spoon,0xd7985d,0,0,0,.023,.016,.168);
  oval(spoon,0xf3c084,0,0,.18,.055,.026,.071);
  const bite=oval(spoon,0xffda8a,0,.031,.186,.046,.034,.048);
  const mat=group(scene,tableX+s*D.places,D.worktop+.008,tableZ+.2);
  oval(mat,i?0xa7c9ad:0xe7a48b,0,0,0,.498,.01,.393);
  oval(mat,0xfce5ba,0,.006,0,.462,.01,.36);
  const snack=group(scene);
  oval(snack,0xe76444,0,0,0,.076,.068,.073);oval(snack,0x55954f,0,.064,0,.048,.012,.032);
  const holder=new V3(),platePos=new V3(),saucer=new V3(tableX+s*D.places,D.worktop+.031,tableZ+.203);
  const counter=new V3(stations.prep[i].x,1.158,K.counter[1]+.332);
  const sink=new V3(stations.dishes[i].x,1.145,K.sink[1]+.238);
  const cupHome=new V3(tableX+s*.996,D.worktop+.009,tableZ-.034);
  const utensilHome=new V3(tableX+s*.276,D.worktop+.052,tableZ+.212);
  const target=new V3();
  function update(f,dog) {
    const {c,u,active,pair}=f, p=pair[i];
    const act=c.act, deploy=(f.mealSet??1)*(f.fade??1),meal=c.meal>=0&&deploy>.005;
    dish.visible=meal; cup.visible=meal; spoon.visible=meal; mat.visible=meal;snack.visible=false;
    if(!meal)return;
    menus.forEach((g,k)=>g.visible=k===c.meal);
    holder.set(p.x+.611*sin(p.r),.763+.026*abs(sin(p.steps))*p.move+p.y,p.z+.611*cos(p.r));
    let size=1, eaten=0, tabletop=1;
    if(act==='cook') {
      platePos.copy(counter).lerp(holder,ramp(u,.82,1)); size=i?ramp(u,.74,.86):ramp(u,.26,.55);tabletop=0;
    } else if(act==='serve') {
      const settle=ramp(u,.086,.736);
      platePos.copy(holder).lerp(saucer,settle);
      platePos.y+=.112*sin(settle*PI);
      tabletop=ramp(u,0,.22);
    } else if(act==='clear') {
      const lift=ramp(u,.2,.88);
      platePos.copy(saucer).lerp(holder,lift);platePos.y+=.093*sin(lift*PI);tabletop=1-ramp(u,.19,.59);
    } else if(act==='clean') {
      platePos.copy(holder).lerp(sink,ramp(u,0,.27));size=1-ramp(u,.53,.93);tabletop=0;
    } else platePos.copy(saucer);
    const carrying=act==='cook'?ramp(u,.783,.979):act==='serve'?1-ramp(u,.14,.724):
      act==='clear'?ramp(u,.318,.839):act==='clean'?1-ramp(u,.077,.313):0;
    if(carrying>.01&&deploy>.1){
      for(const k of [0,1]){
        const grip=platePos.clone();
        grip.x+=.248*signOf(k)*cos(p.r)-.106*sin(p.r);
        grip.z-=.248*signOf(k)*sin(p.r)+.106*cos(p.r);
        grip.y+=.007;
        aimPaw(dog,k,grip,carrying*deploy);
      }
    }
    dish.position.copy(platePos);
    dish.scale.setScalar(max(.001,size*deploy));tabletop*=deploy;
    if(act==='cook') eaten=1-ramp(u,.55,.84);
    if(act==='eat') eaten=.76*u;
    if(act==='share') eaten=.76+.22*ramp(u,.38,.89);
    if(['drink','clear','clean'].includes(act)) eaten=1;
    food.scale.setScalar(max(.001,1-eaten)); food.visible=eaten<.986;
    for(const obj of [mat,spoon,cup]) {
      obj.visible=tabletop>.01; obj.scale.setScalar(max(.001,tabletop));
    }
    cup.position.copy(cupHome);
    if(act==='drink') {
      const lift=cupBeat(f,i),clink=bell(u,.025,.139,.242,.374);
      target.set(tableX+s*.129,1.056,tableZ+.462);
      cup.position.lerp(target,clink);
      const lips=dog.bones.Head.localToWorld(new V3(-s*.041,-.078,.457));
      cup.position.lerp(lips.add(new V3(0,-.177,-.067)),lift);
      cup.rotation.x=.553*lift;
      const hand=i?0:1;
      aimPaw(dog,hand,cup.localToWorld(new V3(.102*s,.091,0)),f.weight);
      if(!p.lead)aimPaw(dog,1-hand,cup.localToWorld(new V3(-.085*s,.047,.041)),lift);
    }else cup.rotation.x=0;
    spoon.position.copy(utensilHome);spoon.scale.setScalar(max(.001,tabletop));spoon.rotation.set(0,PI,0);
    bite.visible=false;
    if(act==='eat') {
      const take=biteBeat(f,i),k=i?0:1;
      const lips=dog.bones.Head.localToWorld(new V3(.051*signOf(k),-.077,.475));
      const scoop=platePos.clone().add(new V3(.074*s,.141,.113));
      target.copy(scoop).lerp(lips,take);
      target.y+=.104*sin(PI*take);
      const grip=target.clone().add(new V3(.177*s,-.21+.175*(1-take),.101));
      aimPaw(dog,k,grip,f.weight);
      spoon.position.lerp(dog.paw[k],f.weight);
      const delta=target.sub(spoon.position);
      spoon.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),delta.clone().normalize()),f.weight);
      spoon.scale.z=clamp(delta.length()/.187,.813,1.492);
      bite.visible=take>.138&&take<.917&&f.weight>.32;
    }
    if(act==='share'&&i===(f.day+c.meal)%2) {
      const receives=characters[1-i];
      const pass=handoff(f);
      snack.visible=true;snack.position.copy(saucer);
      snack.position.lerp(new V3(tableX,1.134,tableZ+.602),ramp(u,.027,.288));
      snack.position.lerp(receives.bones.Head.localToWorld(new V3(-s*.072,-.089,.493)),pass);
      snack.position.y+=.116*sin(PI*pass);
      snack.scale.setScalar(deploy*bell(u,0,.144,.669,.816));
      for(const j of [0,1]) {
        const hand=+(f.pair[j].nearSign>0);
        const grab=j===i?bell(u,.047,.221,.311,.478):bell(u,.164,.363,.68,.885);
        aimPaw(characters[j],hand,snack.position.clone().add(new V3(.064*signOf(j),-.046,.079)),grab*deploy);
      }
    }
  }
  return {update,dish};
}

// 轻量布告与蒸汽都取自本地画布，悬浮符号不依赖系统的彩色表情字体。
function makeMark(type) {
  const map=fabric(128,128,c=>{
    c.lineCap='round';c.lineJoin='round';
    c.lineWidth=10;c.strokeStyle='#fff7db';c.fillStyle='#ee715f';
    c.beginPath();
    if(type==='heart') {
      c.moveTo(63,112); c.bezierCurveTo(48,94,6,72,10,39);c.bezierCurveTo(13,8,53,9,64,35);
      c.bezierCurveTo(79,7,118,11,118,42);c.bezierCurveTo(117,72,85,96,63,112);
      c.stroke();c.fill();
    } else if(type==='sleep') {
      c.moveTo(35,29);c.lineTo(98,29);c.lineTo(33,91);c.lineTo(100,91);
      c.lineWidth=25;c.stroke();c.strokeStyle='#5d708f';c.lineWidth=12;c.stroke();
    } else if(type.startsWith('key')){
      const n=+type.slice(3);
      c.beginPath();c.arc(64,64,51,0,TAU);c.fillStyle=stitchBook.colors[n];c.fill();c.stroke();
      c.fillStyle='#fff6d9';c.textAlign='center';c.font='bold 72px Trebuchet MS';c.fillText(String(n+1),64,89);
    } else if(type==='music') {
      c.moveTo(43,82);c.lineTo(43,31);c.lineTo(101,18);c.lineTo(101,76);
      c.lineWidth=25;c.stroke();c.strokeStyle='#70988c';c.lineWidth=13;c.stroke();
      for(const [x,y] of [[29,89],[87,80]]) {
        c.beginPath();c.ellipse(x,y,19,14,-.4,0,TAU);c.fillStyle='#70988c';c.fill();
      }
    } else if(type==='call'||type==='reply'){
      c.fillStyle=type==='call'?'#ef8757':'#3e9188';
      c.beginPath();c.arc(64,63,55,0,TAU);c.fill();c.stroke();
      c.fillStyle='#fff8de';c.textAlign='center';c.font='900 92px sans-serif';
      c.fillText(type==='call'?'!':'?',64,96);
    } else if(type==='spark') {
      c.moveTo(64,9);c.quadraticCurveTo(68,57,115,64);c.quadraticCurveTo(67,74,64,119);
      c.quadraticCurveTo(57,74,13,64);c.quadraticCurveTo(56,53,64,9);
      c.fillStyle='#ffc356';c.stroke();c.fill();
    } else if(type==='mist') {
      const glow=c.createRadialGradient(64,64,1,64,64,57);
      glow.addColorStop(0,'#fffffff0');glow.addColorStop(1,'#ffffff00');c.fillStyle=glow;c.fillRect(0,0,128,128);
    } else if(type==='bubble') {
      c.arc(64,64,56,0,TAU);c.strokeStyle='#edffffe0';c.stroke();c.fillStyle='#d0faff66';c.fill();
      c.beginPath();c.arc(64,64,37,3.7,4.39);c.stroke();
    }
  });
  return map;
}
function createEffects() {
  const marks=Object.fromEntries(['heart','sleep','spark','music','mist','bubble','call','reply'].map(k=>[k,makeMark(k)]));
  function noteMark(k){const name='key'+k;marks[name]??=makeMark(name);return name}
  const pool=[];
  for(let j=0;j<36;j++) {
    const m=new THREE.SpriteMaterial({map:marks.heart,transparent:true,depthWrite:false,toneMapped:false});
    const sprite=new THREE.Sprite(m);sprite.renderOrder=6;pool.push(sprite);scene.add(sprite);
  }
  let count=0;
  function puff(kind,x,y,z,size,opacity=1,rotation=0) {
    if(count===pool.length || opacity<.01)return;
    const a=pool[count++];a.visible=true;a.position.set(x,y,z);
    a.material.map=marks[kind];a.scale.setScalar(size);
    a.material.opacity=opacity;a.material.rotation=rotation;
  }
  return (f,real,plates)=>{
    count=0;
    const {c,weight:w,u}=f;
    for(let i=0;i<2;i++) {
      const dog=characters[i], head=dog.headPos, p=f.pair[i], s=signOf(i);
      const t=f.time+i*.783;
      const song=f.duoTune?.event||f.taps;
      if(song&&song.who===i){
        const t=f.duoTune?.age??f.taps.age;
        const lift=motionReduced?0:ramp(t,0,.436);
        puff(noteMark(song.key),head.x+.722*s,head.y+.13+.174*lift,head.z-.126,
          .319+.034*(1-lift),bell(t,-.004,.034,.287,.482),.071*s);
      }
      const love=real-dog.petTime;
      if(love<2) for(let k=0;k<3;k++) {
        const a=clamp((love-.19*k)/1.25);
        puff(k===2?'spark':'heart',head.x+.32*sin(k*4.5+a),head.y+.34+.83*a,head.z+.03,.25+.095*cos(k),bell(a,0,.17,.67,1),.16*cos(k+a));
      }
      if(p.watch?.cue>.015){
        puff(p.watch.lead?'call':'reply',head.x+s*.438,head.y+.578+.11*p.watch.cue,head.z,
          max(.435,.032*view.height),p.watch.cue,-s*.061);
      }
      if(p.sleep>.76 || c.act==='nap' && w>.65) {
        for(let k=0;k<2;k++) {
          const a=wrap(t*.37+.5*k,1);
          puff('sleep',head.x+s*(.32+.26*a),head.y+.35+.66*a,head.z,.19+a*.18,sin(PI*a),s*(a-.43)*.44);
        }
      }else if(p.observe?.point>.05&&f.scope?.daylight<.5){
        const k=p.observe.point;
        puff('spark',head.x+s*.29,head.y+.663+.03*sin(f.active*6.91),head.z,.224,k*.83,.186);
      }else if(['hug','paws','share','yawn','dance','fetch'].includes(c.act)) {
        const a=wrap(t*.47,1);
        const type=c.act==='dance'?'music':c.act==='fetch'?'spark':'heart';
        if(c.act!=='fetch'||p.hit>.12) puff(type,head.x+s*.36,head.y+.54+.32*a,head.z,.29,w*sin(PI*a),s*.18);
      }
      if(c.meal>=0 && plates[i].dish.visible && ['cook','serve','bow','eat'].includes(c.act)) {
        const src=plates[i].dish.position;
        const opacity=c.act==='eat'?.39*(1-u):.44;
        for(let k=0;k<4;k++) {
          const a=wrap(t*.64+.25*k,1);
          puff('mist',src.x+.071*sin(a*7+k),src.y+.19+.48*a,src.z+.06*cos(k),.125+.16*a,opacity*sin(PI*a));
        }
      }
      if(c.act==='concert'&&i===1){
        for(let k=0;k<2;k++){
          const cycle=wrap(f.active*.857+.5*k,1);
          puff('music',head.x+.38+.17*cycle,head.y+.25+.64*cycle,head.z,.267,w*sin(PI*cycle),.16*cos(t));
        }
      }
      if(['wash','shower','brush','clean'].includes(c.act)) {
        const bath=c.act==='shower'&&p.x<bathX(-8.5);
        for(let k=0;k<(bath?15:6);k++) {
          const a=wrap(t*.56+k*.262,1);
          const cx=bath?p.x:head.x, cz=bath?p.z:head.z-.39;
          puff('bubble',cx+sin(k*7.68+a)*(bath?.55:.29),(bath?.55:.82)+(bath?1.37:.62)*a,
            cz+cos(k*5.2)*(bath?.42:.1),(.085+.094*abs(sin(k*4)))*(.78+a*.32),sin(PI*a)*w);
        }
      }
    }
    for(let j=count;j<pool.length;j++) pool[j].visible=false;
  };
}

function createProps() {
  const plates=[makeMeal(0),makeMeal(1)];
  const savedCovers=plates.map(({dish},i)=>{
    const pocket=group(scene),meal=dish.clone(true);
    pocket.name='RestingDish'+i;pocket.visible=false;pocket.add(meal);
    disc(pocket,0xae6743,0,-.018,0,.343,.044);
    return {pocket,meal};
  });
  function placeDishes(f){
    const outing=manual?.live||manual?.film||manual?.fromToy;
    const interrupted=manual?.tray;
    for(const tray of savedCovers)tray.pocket.visible=false;
    if(!outing||!interrupted||tour.active)return;
    const t=manual.t,back=f.phase==='restore';
    const leaving=manual?.live||manual?.film&&manual?.id!=='resume';
    const lower=leaving?ramp(t,0,.571):1;
    const raise=back?ramp(t,manual.end-manual.finalBlend,manual.end):0;
    for(const [i,{pocket,meal}] of savedCovers.entries()){
      const target=interrupted[i];
      if(!target)continue;
      const dish=plates[i].dish;
      const end=new V3(...target.end);
      pocket.position.set(...target.start).lerp(end,lower);
      if(back&&dish.visible)pocket.position.lerp(dish.position,raise);
      pocket.visible=true;pocket.scale.setScalar(target.scale);
      meal.position.set(0,0,0);meal.scale.setScalar(1);
      meal.children[meal.children.length-1].scale.setScalar(target.eaten);
      meal.children[meal.children.length-1].visible=target.eaten>.015;
      const food=meal.children[meal.children.length-1];
      for(let k=0;k<food.children.length;k++)food.children[k].visible=k===target.course;
      if(f.phase==='out'&&leaving||back){
        dish.visible=false;
        if(target.carrying)for(const k of [0,1]){
          const p=f.pair[i],dir=signOf(k);
          const grip=pocket.position.clone().add(new V3(.21*dir*cos(p.r),.049,-.21*dir*sin(p.r)));
          aimPaw(characters[i],k,grip,back?raise:1-ramp(lower,.464,.931));
        }
      }
      if(back&&!dish.visible&&f.c.meal<0)pocket.scale.setScalar(target.scale*(1-raise));
    }
  }
  function packDishes(f){
    if(f.c.meal<0)return;
    return plates.map(({dish},i)=>{
      if(!dish.visible||dish.scale.x<.121)return null;
      const carry=['serve','clean','clear','cook'].includes(f.c.act);
      const table=dist(f.pair[i],stations.table[i])<.382;
      const p=f.pair[i];
      const foot=p.on==='floor'&&isWalkable(p);
      const end=carry&&!table&&foot?[p.x+.376*sin(p.r)+.303*signOf(i)*cos(p.r),
        floorAt(p.x,p.z)+.064,p.z+.376*cos(p.r)-.303*signOf(i)*sin(p.r)]:
        [tableX+signOf(i)*D.places,D.worktop+.042,tableZ+.203];
      if(f.c.act==='cook'&&f.u<.86||f.c.act==='clean'&&f.u>.316)end.splice(0,3,...dish.position.toArray());
      return {start:dish.position.toArray(),end,carrying:carry,course:f.c.meal,scale:dish.scale.x,
        eaten:dish.children.at(-1).visible?dish.children.at(-1).scale.x:0};
    });
  }
  const brushes=[0,1].map(i=>{
    const handle=group(scene);
    cube(handle,i?0x74a99c:0xf88575,0,0,0,.055,.334,.046);
    cube(handle,0xfff4cf,0,.162,.022,.069,.114,.063);
    return handle;
  });
  const ball=home.getObjectByName('Toy_Ball'),ballShadow=contact(scene,.77,.55,.38);
  const pan=group(scene,K.hob[0]-.272,1.171,K.hob[1]+.226);
  disc(pan,0x5b4b42,0,.016,0,.305,.085);
  ring(pan,0x4a8d80,0,.096,0,.27,.056);
  cube(pan,0x9f5d36,.361,.068,.175,.411,.074,.09).rotation.y=-.46;
  oval(pan,0xe4a45f,0,.087,0,.25,.058,.232);
  const peas=[];
  for(let k=0;k<8;k++)peas.push(oval(pan,[0x78ab58,0xe46143,0xffdc92][k%3],.155*cos(k*2.4),.132,.158*sin(k*2.4),.038,.038,.046));
  const spatula=group(scene);
  cube(spatula,0xb77640,0,0,0,.039,.039,.389);
  oval(spatula,0xd99a54,0,-.018,.222,.09,.024,.111);
  const water=group(scene), drops=[];
  const aqua=new THREE.MeshBasicMaterial({color:0xabe1f5,transparent:true,opacity:.58,depthWrite:false});
  for(let j=0;j<29;j++)drops.push(oval(water,aqua,0,0,0,.013,.083,.013));
  const effects=createEffects();
  const originalBall=ball.quaternion.clone(),rollQ=new THREE.Quaternion(),rollAxis=new V3(.39,.73,.48).normalize();
  const compression=new THREE.Matrix4(),baseScale=ball.scale.clone();
  ball.matrixAutoUpdate=false;
  const footstools=[0,1].map(i=>{
    const step=group(scene),color=i?0x609e93:0xce8062;
    const deck=disc(step,0xf1c18f,0,.924,0,.499,.152);
    deck.scale.z=.379;deck.castShadow=true;
    const body=disc(step,color,0,.456,0,.416,.808);body.scale.z=.322;
    for(let n=0;n<3;n++){
      const band=disc(step,0xf8d2a5,0,.124+n*.26,0,.429,.056);
      band.scale.z=.339;
    }
    const hole=oval(step,0x814f3c,0,.585,.322,.152,.072,.019);
    return step;
  });
  const towel=group(scene);
  oval(towel,0xf1cc80,0,0,0,.199,.057,.132);
  for(const s of [-1,1])oval(towel,0xfff2ce,s*.116,.021,0,.021,.048,.121);
  return {
    ball,originalBall,ballShadow,plates,packDishes,savedCovers,
    update(f,real) {
      const {c,u,pair,ball:b,weight:w,time:t}=f;
      for(const [i,stool] of footstools.entries()){
        const p=pair[i];
        stool.visible=p.platform>.002;
        if(stool.visible){
          stool.position.set(p.x,floorAt(p.x,p.z),p.z);
          stool.scale.y=p.platform;
        }
      }
      const held=roomActions?.held?.kind==='ball'?roomActions.held:null;
      const at=held||b;
      ball.position.set(at.x,at.y,at.z);
      if(at.spin)rollQ.fromArray(at.spin);
      else rollQ.setFromAxisAngle(rollAxis,at.roll||0);
      ball.quaternion.copy(originalBall).premultiply(rollQ);
      ball.matrix.compose(ball.position,ball.quaternion,baseScale);
      // A brief compression normal to the actual contact. Apply it after
      // the rolling rotation so the stitched petals do not shear sideways.
      if(at.pulse&&!motionReduced){
        const h=at.pulse,t=clamp((at.age-h.time)/.117);
        const size=clamp((h.speed-.68)*.021,0,.105)*sin(PI*t)*(1-t)**.72;
        const [x,y,z]=h.normal,wide=1/sqrt(1-size),n=1-size-wide;
        compression.set(wide+n*x*x,n*x*y,n*x*z,0,n*x*y,wide+n*y*y,n*y*z,0,n*x*z,n*y*z,wide+n*z*z,0,0,0,0,1);
        ball.matrix.premultiply(compression).setPosition(ball.position);
      }
      ball.matrixWorldNeedsUpdate=true;
      ballShadow.visible=!held||held.valid;
      const support=held?floorAt(at.x,at.z):ballSupport(at).y-ballRadius;
      const lift=max(0,at.y-support-ballRadius);
      ballShadow.position.set(at.x,support+.006,at.z);
      ballShadow.scale.setScalar(1+min(.51,lift*.432));
      ballShadow.material.opacity=.436/(1+lift*2.464);
      towel.visible=c.act==='clean'&&w>.04;
      if(towel.visible){
        const scrub=ramp(f.u,.17,.311)*(1-ramp(f.u,.813,.96));
        const wipe=new V3(K.dishes[1][0]+.096*sin(t*8.62),1.182,K.sink[1]+.333+.062*cos(t*8.62));
        aimPaw(characters[1],1,wipe,scrub);
        towel.position.copy(characters[1].paw[1]);towel.rotation.y=sin(t*4.98)*.317;
        towel.scale.setScalar(scrub);
      }
      const cooking=c.act==='cook';
      pan.visible=cooking;spatula.visible=cooking && w>.1;
      if(cooking) {
        pan.scale.setScalar(max(.001,w*(1-ramp(u,.64,.86))));
        const cook=characters[1],tool=w*(1-ramp(u,.71,.91));
        const blade=new V3(pan.position.x+.15*sin(t*4.7),1.319+.041*sin(t*7.31),pan.position.z+.076*cos(t*5.361));
        const grip=cook.root.localToWorld(new V3(.251+.069*sin(t*4.7),.71+.041*sin(t*7.31),.465));
        aimPaw(cook,1,grip,tool);
        spatula.position.copy(cook.paw[1]);
        const direction=blade.sub(spatula.position);
        spatula.quaternion.setFromUnitVectors(new V3(0,0,1),direction.clone().normalize());
        spatula.scale.set(tool,tool,tool*clamp(direction.length()/.218,.87,1.84));
        peas.forEach((pea,k)=>pea.position.y=.141+.093*clamp(sin(t*7+k))**3);
      }
      for(let i=0;i<2;i++) {
        plates[i].update(f,characters[i]);
        const brush=brushes[i],side=i?0:1;
        brush.visible=c.act==='brush'&&w>.027;
        if(brush.visible) {
          const point=characters[i].bones.Head.localToWorld(new V3(.073*sin(t*(i?9.34:11.74)),-.051,.448));
          const grip=characters[i].root.localToWorld(new V3(signOf(side)*.21,.874,.438));
          aimPaw(characters[i],side,grip,w);
          brush.position.copy(characters[i].paw[side]);
          const delta=point.sub(brush.position);
          brush.quaternion.setFromUnitVectors(new V3(0,1,0),delta.clone().normalize());
          brush.scale.set(w,w*clamp(delta.length()/.166,.886,1.563),w);
        }
      }
      water.visible=(c.act==='shower'||c.act==='wash'||c.act==='clean')&&w>.035;
      if(water.visible) {
        for(const [j,drop] of drops.entries()) {
          const bath=c.act==='shower'&&j>5;
          const a=wrap(t*1.7+j*.618,1), radius=(.137+a*.419)*sqrt((j+1)/29);
          drop.visible=bath||j<=5;
          drop.position.set(bath?bathX(-9.182)+radius*cos(5.3*j):c.act==='clean'?K.sink[0]:bathX(-7.45),
            bath?2.38-a*1.74:1.464-a*.344,bath?-6.062+radius*sin(j*5.3):c.act==='clean'?K.sink[1]-.031:-6.46);
          drop.scale.y=.056*min(w,1-a)*2;
        }
      }
      placeDishes(f);effects(f,real,plates);
    }
  };
}

// 镜头使用投影后的横、纵跨度取景。两只分开时，自动后退以保留各自的空间。
const view={
  mode:'pair',yaw:atan2(4,21),pitch:atan2(14,hypot(4,21)),zoom:1,
  center:new V3(1.18,.77,2.52),target:new V3(),height:4.86,freeHeight:4.86,
  distance:33.5,right:new V3(),up:new V3(),eye:new V3(),point:new V3()
};
const reduceMedia=window.matchMedia?.('(prefers-reduced-motion: reduce)');
let motionReduced=!!reduceMedia?.matches;
function syncGentle(){
  motionReduced=!!(state.gentle||reduceMedia?.matches);
  document.documentElement.toggleAttribute('data-gentle',motionReduced);
}
reduceMedia?.addEventListener?.('change',()=>{syncGentle();if(panel==='options')drawPanel()});
function resize() {
  view.locked=false;
  const width=max(1,window.innerWidth),height=max(1,window.innerHeight);
  renderer.setPixelRatio(min(window.devicePixelRatio||1,2,sqrt(3700000/(width*height))));
  renderer.setSize(width,height,false);
  viewport={width,height,aspect:width/height};
  tour?.resize();syncFraming();
}
function orientView(yaw,pitch) {
  view.right.set(cos(yaw),0,-sin(yaw));
  view.up.set(-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch));
  view.eye.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
}
const viewMatrix=new THREE.Matrix4();
function projectView(){
  camera.position.copy(view.eye).multiplyScalar(view.distance).add(view.center);
  camera.quaternion.setFromRotationMatrix(viewMatrix.makeBasis(view.right,view.up,view.eye));
  camera.top=view.height*.5;camera.bottom=-camera.top;
  camera.right=camera.top*viewport.aspect;camera.left=-camera.right;
  framePapers();camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
function frameView(f,dt,snap=false) {
  // Stop a partially completed camera follow at the exact frame the player paused.
  // Refreshing a memory, or briefly switching to a replay, cannot advance this pose.
  if(!state.paused||snap)view.locked=false;
  if(view.locked&&!tour?.playing)return;
  const {mode,right,up,eye,target,center}=view;
  // The telescope is viewed from inside the reading gallery. The nearby
  // camera stays behind the tip of the eyepiece, ahead of the gallery rail.
  view.distance=33.5;
  // Turn towards the table for seated shots, then arc back to the open wall.
  const dining=['bow','eat','share','drink'].includes(f.c.act);
  const following=['pair','jin','bai'].includes(mode);
  const handToy=f.toy&&f.toy.kind!=='ball'&&f.phase!=='out'&&following;
  const centerX=(f.pair[0].x+f.pair[1].x)*.5,centerZ=(f.pair[0].z+f.pair[1].z)*.5;
  const crossing=following&&extras?.mounted.has('door')&&!manual?.visit?
    (1-ramp(abs(centerX+10.08),1.39,3.43))*(1-ramp(abs(centerZ-2.764),.524,1.48)):0;
  const goal=following?(dining?2.666:f.c.act==='plants'?-2.103:f.c.act==='shower'?.085:f.c.act==='brush'?2.898:
    f.c.act==='lean'?-2.428:f.c.act==='atlas'?-.309:
    ['brush','wash','cook','clean'].includes(f.c.act)?2.597:
    f.c.act==='bread'?2.481:f.c.act==='juice'?3.245:
    f.c.act==='fetch'||f.c.act==='sniff'?-(f.v.ballStage?.angle||0)-.206:0):0;
  const approach=f.arrival<1&&!f.toy?ramp(f.arrival,.714,1):1;
  const face=handToy?-.176-f.toy.angle*f.toy.blend:goal*approach;
  const orbit=mix(face,2.524,crossing);
  view.orbit=mix(view.orbit||0,orbit,(snap||motionReduced)?1:1-exp(-dt*(crossing?4.8:2.15)));
  const yaw=view.yaw+view.orbit;
  const sleeping=mode==='pair'||mode==='jin'||mode==='bai'?(f.pair[0].sleep+f.pair[1].sleep)*.5:0;
  const extra=({bread:.076,juice:.028,sniff:-.079,atlas:.123,book:.096,lean:-.369,dance:-.162,concert:-.219,hug:-.198,flower:-.182,fetch:-.246,
    eat:-.082,bow:-.044,drink:-.038,share:-.077,cook:.04,clean:.059,brush:-.066,shower:-.206})[f.c.act]||0;
  const tilt=handToy?-.129*f.toy.blend:extra*f.weight;
  const pitch=clamp(view.pitch+.386*sleeping+(following?tilt:0)+.431*crossing,.179,1.35);
  const {aspect}=viewport;
  orientView(yaw,pitch);
  let h=view.freeHeight;
  if(mode==='home') {
    const [west,east,north,south]=houseBounds();
    target.set((west+east)*.5,1.18,(north+south)*.5);
    const fitWidth=(east-west+.83)*abs(right.x)+(south-north+.83)*abs(right.z);
    const fitHeight=(east-west+.83)*abs(up.x)+(south-north+.83)*abs(up.z)+3.48*up.y;
    const free=max(.59,1-(viewport.width<700?123:174)/viewport.height);
    h=max(fitWidth*1.079/aspect,fitHeight/free);
  } else if(mode==='pair') {
    const [a,b]=f.pair,dx=a.x-b.x,dz=a.z-b.z;
    const bed=(a.sleep+b.sleep)*.5;
    target.set((a.x+b.x)*.5,.83+.25*bed+.37*(a.seat+b.seat)*.5,
      (a.z+b.z)*.5-.25-.33*bed);
    const spanX=abs(dx*right.x+dz*right.z), spanY=abs(dx*up.x+dz*up.z);
    h=max(4.01+bed*.81,(spanX+2.97)/aspect,spanY+3.27);
    if(f.c.id==='morning.free'&&!manual)h=max(h,4.61);
    if(f.c.act==='atlas'||f.c.act==='book'){
      target.y+=(f.c.act==='atlas'?.423:.085)*f.weight;target.z+=.338*f.weight;
      h=mix(h,max(3.293,3.92/aspect),f.weight);
    }
    if(['brush','wash','cook','clean'].includes(f.c.act)){
      target.y+=(.383+(f.c.act==='brush'?.044:0))*f.weight;
      h=mix(h,max(3.397,(spanX+2.635)/aspect),f.weight);
    }
    if(f.c.act==='bread'||f.c.act==='juice'){
      target.y+=.423*f.weight;target.z-=.161*f.weight;
      h=mix(h,max(3.445,4.457/aspect),f.weight);
    }
    if(f.c.act==='fetch'||f.c.act==='sniff'){
      target.z+=.184*f.weight;h=mix(h,max(3.521,(spanX+2.65)/aspect),f.weight);
    }
    if(f.c.act==='hug')h=mix(h,max(3.284,3.601/aspect),f.weight);
    if(f.c.act==='concert') {h=max(3.37,4.085/aspect);target.z+=.197;target.y-=.19}
    if(f.c.act==='dance'&&f.pair[0].dance)h=mix(h,max(3.48,4.457/aspect),f.weight);
    if(f.c.act==='lean'){
      const settled=f.arrival===1?f.weight:0;
      target.x=mix(target.x,4.937,settled);
      target.z=mix(target.z,9.015,settled);
      target.y=mix(target.y,1.284,settled);
      const safe=viewport.width<660?max(.636,1-138/viewport.width):1;
      h=mix(h,max(4.027,4.372/(aspect*safe)),settled);
      if(cos(yaw)<-.247&&pitch<.729)view.distance=mix(33.5,2.772,settled);
    }
    if(f.c.act==='plants') {
      target.x-=.532*f.weight;target.z+=.626*f.weight;target.y+=.211*f.weight;
      h=mix(h,max(4.792,5.913/aspect),f.weight);
      if(f.weight>.92)view.distance=3.579;
    }
    if(f.arrival===1&&f.c.act==='shower'){
      target.y=1.147;target.z=-5.601;target.x=1.335;h=max(3.975,4.099/aspect);
      view.distance=1.773;
    }
    if(f.arrival===1&&f.c.act==='brush')view.distance=1.897;
    if(f.c.act==='chase') h=max(h,5.05,6.82/aspect);
    if(handToy){
      const reach=hypot(target.x-f.toy.x,target.z-f.toy.z);
      target.x=mix(target.x,f.toy.x,.328*(1-f.toy.blend));
      target.z=mix(target.z+.26,f.toy.z,.328*(1-f.toy.blend));
      view.distance=mix(33.5,3.267,smooth(f.toy.blend));
      target.y+=.128+.201*(1-f.toy.blend);
      h=max(h,4.325-.327*f.toy.blend,reach+2.738,(reach+2.196)/aspect);
    }
    if(crossing){
      target.y+=.282*crossing;target.z=mix(target.z,2.779,crossing*.784);
      h=max(h,4.83*crossing,(spanX+3.279*crossing)/aspect);
      view.distance=mix(33.5,3.893,smooth(crossing));
    }
    if(f.ballEyes&&ballAttention.visible&&ballAttention.phase==='flight'){
      const span=hypot(target.x-f.ball.x,target.z-f.ball.z);
      target.x=mix(target.x,f.ball.x,.41);target.z=mix(target.z,f.ball.z,.41);
      h=max(h,span+2.975,(span+2.971)/aspect);
    }
    if(f.c.meal>=0 && !['cook','clean'].includes(f.c.act)) {
      h=max(h,4.85,6.05/aspect);
      if(['eat','bow','share','drink'].includes(f.c.act)) target.z-=.56;
    }
  } else if(mode==='bai'||mode==='jin') {
    const p=f.pair[mode==='bai'?0:1];
    target.set(p.x,.82+.28*p.seat+.26*p.sleep,p.z-.09-.59*p.sleep);
    h=max(2.924,2.55/aspect);
  }
  const factor=(snap||motionReduced)?1:1-exp(-dt*(mode==='free'?15:6.9));
  center.lerp(target,factor);
  if(center.distanceToSquared(target)<1e-7)center.copy(target);
  const wanted=clamp(h/view.zoom,max(1.98,1.59/aspect),max(31,32/aspect));
  view.height=mix(view.height,wanted,factor);
  if(abs(view.height-wanted)<.001)view.height=wanted;
  projectView();
}
function setView(mode,reset=false) {
  if(mode!==view.mode||reset&&mode==='home')resetPoseBridge();
  view.locked=false;
  if(reset) {
    view.yaw=mode==='home'?.143:atan2(4,21);view.pitch=mode==='home'?.764:atan2(14,hypot(4,21));
  }
  if(mode!=='free' && view.mode==='free' && abs(view.yaw)>1.3)view.yaw=atan2(4,21);
  if(mode==='free' && view.mode!=='free') {
    view.yaw+=view.orbit||0;view.orbit=0;
    view.target.copy(view.center);
    view.freeHeight=view.height; view.zoom=1;
  } else if(mode!=='free') view.zoom=1;
  view.mode=mode;refreshViewButtons();
  if(ready&&mode==='home')frameView(current,0,true);
}
function zoom(amount) {
  if(tour?.active){tour.zoom(amount);return}
  view.locked=false;
  view.zoom=clamp(view.zoom*amount,.42,4.8);
}
function pan(dx,dy) {
  setView('free');
  const units=view.height/viewport.height;
  view.target.addScaledVector(view.right,-dx*units);
  const z=-dy*units/sin(view.pitch);
  const bounds=houseBounds();
  view.target.x=clamp(view.target.x+z*sin(view.yaw),bounds[0]-.1,bounds[1]+.1);
  view.target.z=clamp(view.target.z+z*cos(view.yaw),bounds[2]-.36,bounds[3]+.36);
}
const ray=new THREE.Raycaster(), ndc=new THREE.Vector2();
// UI 仅在按钮、时刻或状态变化时写入，所有图标是内联线稿。
const icons={
  ...deskSymbols,
  spark:'<path d="M12 1Q13 11 23 12 13 13 12 23 11 13 1 12 11 11 12 1Z"/>',
  check:'<path d="m5 12 4 4 10-10"/>',
  mail:'<rect x="2" y="5" width="20" height="15" rx="3"/><path d="m3 7 9 7 9-7M3 18l6-6m6 0 6 6"/>',
  hanger:'<path d="M9 6a3 3 0 1 1 4 3l-1 1v2M3 19q-2-1-1-2l10-5 10 5q1 2-1 2Z"/>',
  leaf:'<path d="M19 3Q4 1 4 12c0 6 4 9 10 7 6-1 6-9 5-16ZM3 21l12-13"/>',
  crayon:'<path d="M3 21l1-6L17 2l5 5L9 20zm2-7 5 5m5-15 5 5M8 12l4 4"/><path d="m15 21 2-2 2 2 3-2"/>',
  clay:'<ellipse cx="12" cy="5" rx="5.5" ry="2"/><path d="M6.5 5q1 3-2 6c-3 4 0 9 3 10h9c3-1 6-6 3-10q-3-3-2-6M4 13q8 4 16 0M5 17q7 3 14 0"/>',
  bubble:'<circle cx="8" cy="14" r="6"/><circle cx="17" cy="6" r="4"/><circle cx="19" cy="17" r="2"/><path d="M5 14q0-3 3-3"/>',
  flight:'<path d="M2 10 22 3l-5 18-6-6-4 3 1-5zm6 3 14-10-11 12"/>',
  tug:'<path d="m6 13 8-8 5 5-8 8zm-2-2 9 9m-3-6-6 7m0-5-2 3m6 0-1 3M12 4l8 8m-5-6 5-4m-3 7 5-3"/>',
  arrange:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2.5 2.5L16 13"/>',
  hand:'<path d="M9 12V5a1.8 1.8 0 1 1 3.6 0v6m0-1.4a1.8 1.8 0 1 1 3.6 0V12m0-1.4a1.7 1.7 0 1 1 3.4 0V15c0 4.5-2.2 6.5-6.4 6.5-2.8 0-4.4-1-5.7-2.6l-3.4-4.3c-1.5-2.2.7-4.1 2.5-2.7L9 14ZM4 4l1.4 1.2M2 8h2M17 3l-1 2"/>',
  bread:'<path d="M5 20V12C1 11 1 4 7 5c2-3 8-3 10 0 6-1 6 6 2 7v8Z" fill="#f3bc73"/><path d="M9 9v1m5-2v1m0 5h1"/>',
  cup:'<path d="M6 8h13l-2 13H8L6 8Zm5 4 3-9h6"/><path d="M5 7a3 3 0 1 1 5-2m-2 8h9"/>',
  drop:'<path d="M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0C19 10 14 6 12 2Z" fill="#b4d9d9"/><path d="M9 14q0 3 3 3"/>',
  bulb:'<path d="M8 16c0-3-3-4-3-8a7 7 0 0 1 14 0c0 4-3 5-3 8Z" fill="#ffe198"/><path d="M9 19h6m-5 3h4"/>',
  door:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18m-3-9v2m6-2v2"/>',
  sound:'<path d="M3 8h4l5-4v16l-5-4H3Zm13-2q6 6 0 12m3-15q7 9 0 18"/>',
  back:'<path d="m8 4-6 6 6 6m-6-6h12a6 6 0 1 1 0 12"/>',
  repeat:'<path d="M4 10a8 8 0 0 1 13-5l3 3m0-5v5h-5M20 14a8 8 0 0 1-13 5l-3-3m0 5v-5h5"/>',
  landscape:'<rect x="3" y="5" width="18" height="15" rx="2.7"/><path d="m4 16 4-4a2 2 0 0 1 3 0l2 2 2-2a2 2 0 0 1 3 0l3 3"/><circle cx="15.3" cy="9" r="1.2" fill="currentColor"/>',
  album:'<rect x="6" y="6" width="15" height="15" rx="2.3"/><path d="M3 16V5q0-2 2-2h11M8 17l4-4 2 2 2-2 3 3"/><circle cx="15.7" cy="10" r="1"/>',
  ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z"/><path d="M15 8v1m0 3v1m0 3v1M7 10h4m-4 4h2"/>',
  flower:'<path d="M9 7a3 3 0 1 1 6 0 3 3 0 1 1 3 5 3 3 0 1 1-3 5 3 3 0 1 1-6 0 3 3 0 1 1-3-5 3 3 0 1 1 3-5Z"/><circle cx="12" cy="12" r="2.2"/>',
  sun:'<circle cx="12" cy="12" r="4.5" fill="#ffd67c"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon:'<path d="M20.8 14.1A9.2 9.2 0 0 1 9.9 3.2a9.1 9.1 0 1 0 10.9 10.9Z" fill="#ffdd94"/><path d="M17 2v6m-3-3h6"/>',
  dawn:'<path d="M2 18h20M5 22h14M6 15a6 6 0 0 1 12 0M12 2v4M2.8 6.3l2.7 2.6m15.7-2.6-2.7 2.6M2 14h1m18 0h1"/>',
  home:'<path d="m2 11 8.4-7.4a2.2 2.2 0 0 1 3.2 0L22 11m-18-1v9.2a1.8 1.8 0 0 0 1.8 1.7H10v-6h4v6h4a1.8 1.8 0 0 0 2-1.8V10"/>',
  focus:'<path d="M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4"/><circle cx="12" cy="12" r="4"/>',
  reset:'<path d="M3 4v6h6M3.6 10a8.5 8.5 0 1 1 .7 6"/>',
  camera:'<path d="M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Z"/><circle cx="12" cy="13" r="4.1"/>',
  paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10.5" rx="2.35" ry="3" transform="rotate(-23 4 10.5)"/><ellipse cx="9" cy="6.2" rx="2.45" ry="3.3"/><ellipse cx="15.2" cy="6.2" rx="2.45" ry="3.3"/><ellipse cx="20" cy="10.5" rx="2.35" ry="3" transform="rotate(23 20 10.5)"/><path d="M12 10.3c-3 0-7.4 5.1-7.4 8 0 2.7 2.6 3.6 5 2.7q2.4-1 4.8 0c2.4.9 5 0 5-2.7 0-2.9-4.4-8-7.4-8Z"/></g>',
  heart:'<path d="M12 21S2 14.8 2 8.4C2 3 9 1.1 12 6.3 15 1.1 22 3 22 8.4 22 14.8 12 21 12 21Z" fill="#f7a78e"/>',
  ball:'<circle cx="12" cy="12" r="9.5" fill="#ffd581"/><path d="M4 7c6 4 10 2 12-3m4 13c-6-4-10-2-12 3"/>',
  music:'<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="5.5" cy="18" rx="3.5" ry="2.9"/><ellipse cx="17.5" cy="16" rx="3.5" ry="2.9"/>',
  play:'<path d="M6 4q0-2 2-1l12 8q1.6 1 0 2L8 21q-2 1-2-1Z" stroke="none" fill="currentColor"/>',
  pause:'<rect x="5" y="4" width="5" height="16" rx="1.6" fill="currentColor" stroke="none"/><rect x="14" y="4" width="5" height="16" rx="1.6" fill="currentColor" stroke="none"/>',
  next:'<path d="m4 5 11 7-11 7Z" fill="currentColor"/><path d="M19 5v14" stroke-width="3"/>',
  right:'<path d="m9 5 7 7-7 7"/>', left:'<path d="m15 5-7 7 7 7"/>',
  down:'<path d="m5 9 7 7 7-7"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
  diary:'<path d="M6 3h12q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2ZM2 7h4m-4 5h4m-4 5h4M9 3v18m3-13h5m-5 4h3"/>',
  more:'<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
  save:'<path d="M5 3h11l5 5v11q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM8 3v6h8V3M7 21v-8h10v8"/>',
  hide:'<path d="M2 12c5-10 15-10 20 0-5 10-15 10-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  time:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v7l4 2"/>',
  meal:'<path d="M3 3v6q0 3 3 3t3-3V3M6 3v18M19 3c-4 0-5 6-5 10h5m0-10v18"/>',
  stars:'<path d="M10 2c1 7 2 9 9 10-7 1-8 3-9 10-1-7-2-9-9-10 7-1 8-3 9-10ZM19 2v6m-3-3h6"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
const button=(id,label,symbol,txt='',attr='')=>'<button type="button" data-do="'+id+'" title="'+label+'" aria-label="'+label+'" '+attr+'>'+(symbol?icon(symbol):'')+(txt?'<span>'+txt+'</span>':'')+'</button>';
const $=sel=>document.querySelector(sel);
const control=id=>$('[data-do="'+id+'"]');
const stamps=[
  ['flower','一朵小雏菊','heart'],['tidy','家务搭档','home'],['plants','花与唱片','music'],
  ['fetch','传球高手','ball'],['chase','你追我跑','paw'],['hug','贴贴时间','heart'],
  ['eat','一起开饭','meal'],['share','分你一口','heart'],['clean','洗碗搭档','stars'],
  ['book','共读一页','diary'],['dance','客厅舞会','music'],['shower','泡泡浴','sun'],
  ['sleep','同一个梦','moon'],['pet','摸摸脑袋','paw'],['photo','珍藏此刻','camera']
];
const saveKey='two-pups.home.v3';
const speeds=[.5,1,2,4,8,16],inviteSpeeds=[.5,1,1.5,2];
let saved={},writeBlocked=false;
try {saved=homePort?(homeRecord.state||{}):(JSON.parse(localStorage.getItem(saveKey)||'{}')||{});} catch {}
function previousToy(){
  const b=saved.ball;
  if(!Number.isFinite(b?.x)||!Number.isFinite(b?.z))return {x:ROOM.ball.x,z:ROOM.ball.z};
  const p={x:b.x,z:b.z};
  if((saved.schema||0)<5&&p.x>=-10){
    if(p.z<-2.43&&p.x< -6.56)p.x+=PLAN.washX;
    else if(p.z<-2.04&&p.x> -6.56&&p.x<3)p.x+=PLAN.kitchenX;
    else if(p.z>4.967&&p.x<-4.935){p.x+=PLAN.map[0];p.z+=PLAN.map[1]}
    else if(p.z>4.967&&p.x<-.755){p.x+=PLAN.book[0];p.z+=PLAN.book[1]}
    else if(p.x>4.2&&p.z>-.2)p.z+=PLAN.livingZ;
    if(!playableLanding(p))return nearestPlayFloor(p,2.292)||{x:ROOM.ball.x,z:ROOM.ball.z};
  }
  return p;
}
const state={
  schema:5,day:clamp(floor(Number(saved.day)||1),1,99999),
  memories:Array.isArray(saved.memories)?saved.memories.filter(n=>Number.isInteger(n)&&n>=0&&n<8):[],
  fx:saved.fx!==false,fxVolume:Number.isFinite(saved.fxVolume)?clamp(saved.fxVolume):.54,
  ball:previousToy(),
  doors:Array.isArray(saved.doors)?saved.doors.filter(n=>typeof n==='string'&&/^(Door|Drawer)_/.test(n)):[],
  entryOpen:saved.entryOpen===true,
  lamp:typeof saved.lamp==='boolean'?saved.lamp:null,
  watered:Number.isInteger(saved.watered)?saved.watered:0,
  hintRead:saved.hintRead===true,
  recentActs:Array.isArray(saved.recentActs)?[...new Set(saved.recentActs.filter(n=>typeof n==='string'&&/^[A-Za-z]+\.[A-Za-z]+$/.test(n)))].slice(0,6):[],
  gentle:saved.gentle===true,
  minute:Number.isFinite(saved.minute)?clamp(saved.minute,0,1439.999):603.45,
  speed:speeds.includes(saved.speed)?saved.speed:1,paused:!!saved.paused,
  playSpeed:inviteSpeeds.includes(saved.playSpeed)?saved.playSpeed:1,
  fridgePhoto:Number.isSafeInteger(saved.fridgePhoto)?saved.fridgePhoto:undefined,
  plays:clamp(floor(Number(saved.plays)||0),0,9999999),
  album:{},pets:clamp(floor(Number(saved.pets)||0),0,9999999),sound:saved.sound===true
};
for(const [id] of stamps) {
  const mark=saved.album?.[id];
  if(mark && Number.isInteger(mark.day) && Number.isFinite(mark.minute)) state.album[id]={day:mark.day,minute:mark.minute};
}
let plan=[],manual=null,current,ready=false;
let panel='', clockPreview=false, toastTimer=0, lastTitle='', lastClock='', realTime=0;
let audioContext;
function chime(notes=[523,659,784]) {
  if(!state.sound||inBackground)return;
  try {
    if(!audioContext)audioContext=new AudioContext();
    if(audioContext.state==='suspended')audioContext.resume();
    notes.forEach((hz,k)=>{
      const start=audioContext.currentTime+.089*k;
      const tone=audioContext.createOscillator(),gain=audioContext.createGain();
      tone.frequency.value=hz; tone.type='sine';
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.042,start+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.45);
      tone.connect(gain).connect(audioContext.destination);
      tone.start(start);tone.stop(start+.48);
    });
  } catch {state.sound=false;}
}

function save(show=false) {
  if(homePort){
    if(!ready)return;
    postHome('save',{record:JSON.stringify({state:snapshotState(),favorites:getFavourites()}),show});
    return;
  }
  try { localStorage.setItem(saveKey,JSON.stringify(snapshotState())); writeBlocked=false;if(show)notify('已保存到这台设备'); }
  catch { if(show||!writeBlocked)notify('存储不可用，进度仅留在本页。请用「存档」导出');writeBlocked=true; }
}
function unlock(id) {
  if(state.album[id] || !stamps.some(a=>a[0]===id))return;
  state.album[id]={day:state.day,minute:floor(state.minute)};
  control('diary').classList.add('fresh');
  if(panel==='diary')drawPanel();
  save();
}
function jump(minute,day=state.day) {
  if(manual)state.paused=state.paused||!!rootInvitation()?.paused;
  rug?.stop('jump');redBall?.reset();
  resetPoseBridge();parcels?.clear();stories?.abort();releaseActors();roomActions?.hide();manual=null;
  rug?.dance.calendar(plan);
  const next=clamp(floor(day),1,99999);
  if(next!==state.day){state.day=next;rebuildDay()}
  state.minute=clamp(minute,0,1439.999);
  retargetCalendarBall();
  current=atClock();
  if(view.mode==='free')setView('pair',true);
  frameView(current,0,true);
  updatePlay(); updateUI(current);save();
}
function jumpToCue(c) {
  const invitation=c.rehearsal?.[0]?.kept||(state.trails?.play&&c.act==='concert');
  const instant=c.start+toMinutes(c.enter+(c.length-c.enter)*(invitation ? .061 : .34));
  jump(instant);
}
function pet(which) {
  if(!ready)return;
  lastPetAt=realTime;
  const selected=which===undefined?[0,1]:[which];
  for(const i of selected) {
    const dog=characters[i];dog.petTime=realTime;dog.petCount++;
  }
  const hello=which===undefined?'摸摸两只':which?'摸摸小金毛':'摸摸小白';
  if(!parcels?.hello(hello)&&!stories?.active)notify(hello+' · 它们听见啦');
  if(which!==undefined)stories?.signal('pet.'+which);
  if(!stories?.active)rug?.dance.touch(which);
  state.pets++;unlock('pet');chime(which===1?[587,880]:[659,988]);
}
function requestPlay(act,aim=0){return requestEvent(quickEvents[act]||act,aim,true)}
function nextCue(){
  if(manual){endEvent();return}
  const next=plan[current.c.index+1];
  if(!next){jump(0,state.day+1);jumpToCue(plan[1])}
  else jumpToCue(next);
}
function takePhoto() {
  albumAct('snap'); unlock('photo'); chime([880,1318]);
}
function toggleHUD(force) {
  showPanel('');roomActions?.hide();
  const hide=force??!$('#controls').hidden;
  const hadFocus=document.activeElement===$('#unhide');
  $('#controls').hidden=hide;$('#unhide').hidden=!hide;
  if(hide){$('#notice').classList.remove('visible');$('#unhide').focus({preventScroll:true})}
  else if(hadFocus)control('hide')?.focus({preventScroll:true});
  syncPaperBack();
}
function handleButton(id,btn) {
  if(stories?.active&&!stories.filming&&!['photo','speed','pause'].includes(id)){
    notify('两只正在走回来，马上就到。');return;
  }
  if(unseal?.command(id,btn)||desk?.command(id,btn)||stories?.command(id)||rug?.command(id,btn)||studio?.command(id,btn))return;
  if(paperCommand(id,btn))return;
  if(id==='excursionTap'){outings.tap();return}
  if(id==='clues'){showPanel('clues');return}
  if(id==='watchFilm'){stories.replay(btn.dataset.id);return}
  if(tour?.command(id,btn))return;
  if(toys?.command(id,btn)||records?.command(id,btn))return;
  if(['home','follow','reset'].includes(id))roomActions.hide();
  if(id==='photos'){showPanel('');albumAct('book');return;}
  if(id==='melody'){albumAct('sound');drawPanel();return;}
  if(invitationCommand(id,btn))return;
  if(['timeline','more','diary','arrange'].includes(id)) {showPanel(id);return;}
  if(id==='prevDay'||id==='nextDay') {jump(state.minute,state.day+(id==='prevDay'?-1:1));drawPanel();return;}
  if(id==='sound') {state.sound=!state.sound;chime();save();drawPanel();return;}
  if(id==='save') {save(true);return;}
  if(id==='moveHouse'){showPanel('');openMoveHouse();return}
  if(id==='timeMenu') {showPanel('timeline');return;}
  showPanel('');
  switch(id) {
    case 'jump':jumpToCue(plan[Number(btn.dataset.index)]);notify('已跳到 '+clockText(state.minute)+' · '+current.c.title);break;
    case 'home':setView('home',true);break;
    case 'follow':setView(({pair:'bai',bai:'jin',jin:'pair'})[view.mode]||'pair',view.mode==='home');break;
    case 'reset':setView('pair',true);break;
    case 'pause':state.paused=!state.paused;view.locked=state.paused;
      if(state.paused){foley?.stop();roomActions?.quiet()}
      updatePlay();save();break;
    case 'speed':
      if(manual)state.playSpeed=inviteSpeeds[(inviteSpeeds.indexOf(state.playSpeed)+1)%inviteSpeeds.length];
      else state.speed=speeds[(speeds.indexOf(state.speed)+1)%speeds.length];
      updatePlay();save();
      notify(manual?'陪玩 '+state.playSpeed+' 倍':state.speed+' 倍 · 一天 '+48/state.speed+' 分钟'+(state.speed>2?'，不计观看奖励':''));
      break;
    case 'next':nextCue();break;
    case 'photo':takePhoto();break;
    case 'pet':pet();break;
    case 'dance':case 'hug':case 'fetch':requestPlay(id);break;
    case 'show':case 'hide':toggleHUD(id==='hide');break;
  }
}
function bindInput() {
  const canvas=renderer.domElement, pointers=new Map();
  let dragged=false, resist=false, lastTap=0, lastX=0,lastY=0, pinch=0;
  let clickTimer=0;
  const gap=()=>{const [a,b]=pointers.values();return hypot(a.x-b.x,a.y-b.y);};
  function tap(x,y,touch){
    if(roomActions.placeAt(x,y))return;
    const now=performance.now(),item=pick(x,y,touch);
    if(item.photo){
      lastTap=0;tour.enter(item.photo.story,item.photo.i);return;
    }
    if(tour.active)return;
    if(now-lastTap<340&&hypot(x-lastX,y-lastY)<28){
      clearTimeout(clickTimer);lastTap=0;
      if(item.dog!==undefined)setView(item.dog?'jin':'bai');
      else if(item.point&&ballArea(item.point)){
        setView('free');view.target.copy(item.point);view.target.y=max(.57,item.point.y);
        view.freeHeight=max(3.69,3.9/viewport.aspect);view.zoom=1;
      }else setView('pair',true);
      return;
    }
    lastTap=now;lastX=x;lastY=y;
    if(item.dog!==undefined)pet(item.dog);
    else if(item.id){
      if(item.id==='Door_Entry'||roomActions.cabinets.parts.has(item.id)){lastTap=0;roomActions.activate(item.id)}
      else clickTimer=setTimeout(()=>{if(!tour.active)roomActions.activate(item.id)},272);
    }else if(item.mat)clickTimer=setTimeout(()=>{if(!tour.active){
      if(rug?.surface&&!manual)rug.song(rug.surface);else notify('拖动红球，或者按 B 请它们传球');
    }},272);
  }
  function clearGestures(){
    clearTimeout(clickTimer);pointers.clear();roomActions.cancel(true);
    dragged=true;lastTap=0;canvas.classList.remove('drag');
  }
  uiSession.closeClick=()=>{clearTimeout(clickTimer);lastTap=0};
  uiSession.cancelGestures=clearGestures;
  // A touch can expose a different element under the finger (e.g. closing a
  // selector reveals the clock). The canvas consumes its own pointer events.
  // Discard the associated compatibility click, never the next real press.
  let canvasTouch=false;
  window.addEventListener('pointerdown',e=>{
    canvasTouch=e.target===canvas&&e.pointerType!=='mouse';
    foley.unlock();
  },true);
  window.addEventListener('click',e=>{
    const consumed=canvasTouch;canvasTouch=false;
    if(consumed&&e.detail>0&&e.target!==canvas){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  window.addEventListener('keydown',()=>foley.unlock(),true);
  window.addEventListener('blur',clearGestures);
  canvas.addEventListener('pointerdown',e=>{
    if(studio?.lookingAtCase){
      const id=pick(e.clientX,e.clientY,e.pointerType==='touch').id;
      if(id?.startsWith('work.'))studio.examine(Number(id.slice(5)));return;
    }
    if(!ready||desk?.open||stories?.active||studio?.viewing||rug?.active||$('dialog[open]'))return;
    if(panel){
      if(e.cancelable)e.preventDefault();
      showPanel('');clearGestures();return;
    }
    clearTimeout(clickTimer);
    canvas.setPointerCapture(e.pointerId);
    const {clientX:x,clientY:y}=e,right=e.button!==0||e.shiftKey;
    if(!pointers.size){
      dragged=false;resist=false;
      if(!resist&&!right&&!tour.active&&!roomActions.placing)roomActions.begin(e,pick(x,y,e.pointerType==='touch'));
    }
    pointers.set(e.pointerId,{x,y,x0:x,y0:y,right});
    if(pointers.size>=2){roomActions.cancel(true);dragged=true;pinch=gap()}
  });
  canvas.addEventListener('pointermove',e=>{
    const p=pointers.get(e.pointerId);
    if(!p){if(e.pointerType!=='touch'&&ready)roomActions.hover(e.clientX,e.clientY);return}
    const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y;
    if(hypot(x-p.x0,y-p.y0)>4)dragged=true;
    p.x=x;p.y=y;
    if(roomActions.move(e))return;
    if(!dragged)return;
    canvas.classList.add('drag');
    if(pointers.size>=2){
      const now=gap();if(pinch>2&&now>2)zoom(now/pinch);pinch=now;
    }else if(tour.active)tour.drag(dx,dy,p.right);
    else if(p.right){
      resetPoseBridge();view.locked=false;
      view.yaw=clamp(view.yaw-dx*.007,-3.14,3.14);
      view.pitch=clamp(view.pitch+dy*.006,.188,1.348);
    }else pan(dx,dy);
  });
  const release=e=>{
    const p=pointers.get(e.pointerId);
    if(!p)return;
    pointers.delete(e.pointerId);
    const caught=roomActions.finish(e);
    if(!caught&&!dragged&&!resist&&!p.right&&e.type==='pointerup')tap(e.clientX,e.clientY,e.pointerType==='touch');
    if(!pointers.size)canvas.classList.remove('drag');
  };
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,release);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(roomActions.holding||desk?.open||stories?.active||studio?.viewing||rug?.active||panel&&panel!=='camera')return;
    zoom(exp(-clamp(e.deltaY*(e.deltaMode?17:1),-220,220)*.00142));
  },{passive:false});
  window.addEventListener('keydown',e=>{
    if(!ready||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||$('dialog[open]'))return;
    if(e.target.matches('input,textarea,select,[contenteditable=true]')){
      if(e.key==='Escape'){e.preventDefault();showPanel('')}
      return;
    }
    if(e.key==='Backspace'&&pageBack(true)){e.preventDefault();return}
    if(e.target.closest('button')&&(e.key==='Enter'||e.key===' '&&uiSession.keys)&&!unseal?.active){
      if(e.repeat)e.preventDefault();
      return;
    }
    if(e.key==='Tab'&&!unseal?.active&&!desk?.open)return;
    if(unseal?.active){unseal.key(e);e.preventDefault();return}
    if(desk?.open){if(desk.key(e))e.preventDefault();return}
    if(rug?.key(e)){e.preventDefault();return}
    if(studio?.key(e)){e.preventDefault();return}
    if(stories?.filming){
      const op=({Escape:'filmExit',' ':'filmPause',p:'filmSnap',n:'filmExit'})[e.key];
      if(op&&!e.repeat)stories.command(op);e.preventDefault();return;
    }
    if(roomActions.holding){
      if(e.key==='Escape'){clearGestures();notify('已取消，原来的位置还在')}
      e.preventDefault();return;
    }
    if(e.key==='Escape'&&roomActions.mapping){roomActions.dismiss();e.preventDefault();return}
    if(!panel&&!manual&&ballAttention.active&&e.key==='Escape'){
      e.preventDefault();ballAttention.cancel();return;
    }
    if(tour.active){
      if(tour.key(e)){e.preventDefault();return}
      if(tour.active)return;
    }
    if(e.key==='Escape'){
      if(pageBack())e.preventDefault();
      else if(manual&&manual.id!=='resume'){endEvent();e.preventDefault()}
      return;
    }
    if(e.target.tagName==='INPUT')return;
    const key=e.key.toLowerCase();
    if(e.repeat && !['=','+','-','arrowup','arrowdown','arrowleft','arrowright'].includes(key))return;
    const modes={'1':'home','2':'pair','3':'bai','4':'jin'};
    const actions={c:'mail',w:'wardrobe',v:'studio',l:'residence',' ':'pause',r:'reset',n:'next',p:'photo',t:'timeline',j:'diary',b:'fetch',g:'arrange',i:'objects'};
    if(stories?.active&&!stories.filming&&key!==' '){e.preventDefault();return}
    if(key==='x'&&manual?.destination){outings.tap()}
    else if(key==='e'){tour.command('memories',null,true)}
    else if(modes[key]){showPanel('');roomActions.hide();setView(modes[key],key==='1')}
    else if(actions[key]){
      if($('#controls').hidden&&['fetch','objects','mail','wardrobe','residence','arrange'].includes(actions[key]))toggleHUD(false);
      handleButton(actions[key]);
    }
    else if(key==='h')toggleHUD();
    else if(key==='+'||key==='=')zoom(1.12);
    else if(key==='-')zoom(1/1.12);
    else if(key.startsWith('arrow'))pan((+(key==='arrowleft')-+(key==='arrowright'))*40,(+(key==='arrowup')-+(key==='arrowdown'))*40);
    else return;
    e.preventDefault();
  });
}

function paint() {
  if(desk?.tab==='clothes'){closet.paint();return}
  renderer.clear();
  renderer.render(lighting.bg,lighting.bgCam);
  renderer.clearDepth();
  renderer.render(scene,camera);
}
let lastStamp=0, lastSave=0, lastFrame=0, stampId='';
function tick(ms) {
  queuedFrame=0;
  if(inBackground||desktopClosing)return;
  const dt=lastFrame?clamp((ms-lastFrame)/1000,0,.12):0;
  lastFrame=ms;realTime+=dt;
  unseal?.tick(dt);
  if(document.hidden){lastFrame=0;queueHouseFrame();return}
  roomExposure.refresh();
  const frozen=holdingPanel()||window.houseProof?.hold;
  // Only the fitting room and a full opaque page replace all house pixels.
  // The binder, time sheet, journal, exhibit and native dialogs stay live.
  if(roomExposure.cover&&!tour.playing){
    if(roomExposure.cover==='closet')closet.paint();
    reportHome();queueHouseFrame();return;
  }
  let step;
  if(!state.paused&&!frozen){parcels?.advance(dt);step=advanceHouse(dt,true)}
  const source=current=step||(manual?sampleExtra(manual):atClock());
  if(!step){prepareBallFrame(source,0);roomActions.cabinets.update(dt,source)}
  let f=source;
  if(!tour.active){
    if(f.c.act!==stampId) {stampId=f.c.act;lastStamp=realTime;}
    if(f.arrival===1 && realTime-lastStamp>.85 && !state.album[stampId])unlock(stampId);
    // A paused calendar still accepts pan, wheel zoom and a chosen camera.
    // The bridge freezes its own in-flight pose, not direct view controls.
    composeCamera(f,dt,ms===0||!!window.houseProof?.hold);
    if(view.locked&&uiSession.framing)projectView();
  }else if(tour.playing){
    resetPoseBridge();f=tour.moment(source,window.houseProof?.hold?0:dt);
  }else {resetPoseBridge();tour.position(dt)}
  lighting.update(f.minute);
  if(!tour.playing)rug.perform(f);
  evaluatePups(f);
  if(!tour.playing)redBall.update(f,f.ballStep||0,characters);
  blanket(f);props.update(f,realTime);
  household(f);roomActions.update(f,frozen?0:dt);toys.update(f);stories.render(f);studio.render(f);outings.draw(f,frozen?0:dt);
  rug.frame(f);settlePlush(f);
  reveal(f,dt);lightRoom(f);updateUI(source);
  foley.update(f);paint();afterPicture(f);parcels?.frame(f);
  desk?.syncProgress();syncMovingSummary();
  if(realTime-lastSave>15) {save();lastSave=realTime;}
  reportHome();queueHouseFrame();
}
function failed(error) {
  console.error(error);ready=false;
  postHome('failure',{label:String(error?.message||'无法载入游戏').slice(0,210)});
  const loading=$('#loading');
  loading.hidden=false;
  loading.querySelector('strong').textContent='小屋暂时没能打开';
  loading.querySelector('small').textContent='请用支持 WebGL 2 的浏览器或桌面版，重新打开完整的游戏文件。';
  const retry=document.createElement('button');
  retry.type='button';retry.className='plain-action';retry.textContent='重新打开';
  retry.onclick=()=>location.reload();loading.firstElementChild.appendChild(retry);
}
async function initModel(gltf) {
  try {
    home=gltf.scene;scene.add(home);
    for(const source of gltf.scenes)if(source!==home){
      for(const o of [...source.children])if(o.userData.libraryPart)home.add(o);
    }
    for(const n of home.children)if(n.userData.libraryPart)n.visible=false;
    surfaceDetails();lighting=createLight();reveal=cutawayRoom();
    const baseFloor=floorMap(home);floorAt=(x,z)=>extensionFloor(x,z)??rug?.support(x,z)??baseFloor(x,z);lightRoom=makeRoomLight();
    floorAt.finish=(x,z)=>rug?.support(x,z)!=null?'rug':baseFloor.finish(x,z);
    closeFurniture=makeFurnitureHulls();closet=createDressingRoom();
    characters=[createDog(0),createDog(1)];
    household=createHousehold();observatory=createObservatory();
    blanket=createBlanket();props=createProps();
    foley=makeFoley();
    tour=createMemories();
    setBallHome(state.ball);extras=createExtensions();
    const resumeBall=sphereBody(state.ball,saved.ballMotion||{}).p;
    if(floorInside(resumeBall))state.ball={x:state.ball.x,z:state.ball.z};
    else state.ball=nearestPlayFloor(state.ball,1.724)||{x:ROOM.ball.x,z:ROOM.ball.z};
    setBallHome(state.ball);
    roomPointer.prime(home);
    records=createRecordPlayer();toys=makePlaythings();stories=createStories();studio=createAtelier();roomActions=createRoomActions();
    redBall=createFloorBall();ballAttention=createBallAttention();rebuildDay();bindInput();resize();
    parcels=createPost();outings=createOutings();desk=createBinder();unseal=createUnseal();rug=createQuilt();
    foley.prime();
    // Compile the paper's double-sided material, soft toys, first-use props
    // and architectural cutaways before the first gesture. This prepares
    // programs only. No visit, calendar tick, reward or 3D frame is emitted.
    if(renderer.compileAsync){
      const label=$('#loading small');
      if(label)label.textContent='正在准备光影和小道具…';
      await Promise.all([renderer.compileAsync(scene,camera),reveal.prime()]);
    }
    window.addEventListener('resize',resize);
    window.addEventListener('pagehide',()=>{if(!desktopClosing)save()});
    document.addEventListener('visibilitychange',()=>{
      lastFrame=0;parcels?.clear();
      if(homePort){switchHome(foregroundRequested);return}
      if(document.hidden){foley.stop();uiSession.cancelGestures?.();roomActions.quiet();save()}
    });
    roomExposure.watch();
    if(homePort){
      current=atClock();updateUI(current);albumFrame=keepsakes(renderer.domElement);
    }else tick(0);
    ready=true;window.dispatchEvent(new CustomEvent('puphome:ready',{detail:{version:1}}));
    $('#loading').hidden=true;
    if(parcels.db.pending)desk.show('packs');
    else if(!state.hintRead&&location.hash!=='#verify'){
      notify('点小狗摸摸头，把红球甩到它们眼前');
      state.hintRead=true;
    }
    connectHome();
  } catch(e){failed(e);}
}
async function start() {
  syncGentle();buildUI();
  try {
    if(!window.HOME)throw new Error('缺少内置住宅模型，请打开完整游戏文件。');
    scene=new THREE.Scene();
    camera=new THREE.OrthographicCamera(-6,6,4,-4,.1,90);
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.NeutralToneMapping??THREE.LinearToneMapping;
    renderer.toneMappingExposure=.99;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=THREE.PCFShadowMap;
    renderer.autoClear=false;
    renderer.domElement.id='home-scene';
    renderer.domElement.setAttribute('aria-label','两只的家，拖动移动镜头，轻点小狗摸摸头');
    document.body.prepend(renderer.domElement);
    const packed=Uint8Array.fromBase64?Uint8Array.fromBase64(window.HOME):Uint8Array.from(atob(window.HOME),c=>c.charCodeAt(0));
    delete window.HOME;
    const buffer=packed[0]===31&&packed[1]===139?
      await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():packed.buffer;
    new GLTFLoader().parse(buffer,'',initModel,failed);
  } catch(e){failed(e);}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
else start();


