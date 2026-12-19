// The little sculptures are built from our own curved profiles. Bake
// per-part transforms and colour into four draw batches, one per clay pass.
// A full shelf never costs dozens of additional meshes per animal.
const clayTones=[0xea865c,0x57b4a8,0xe6a53f,0x7895ca,0xdb7e98,0x8da95a];
const kilnInk=0x48302b,porcelain=0xffebc3;
let firedMaterial;
function dryClay(){
  if(firedMaterial)return firedMaterial;
  const m=firedMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.712,metalness:0});
  m.customProgramCacheKey=()=> 'thumbprint-2';
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 clayPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nclayPoint=position;');
    shader.fragmentShader=`varying vec3 clayPoint;
      float clayNoise(vec3 p){
        p=fract(p*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p=clayPoint;
        float pores=clayNoise(floor(p*715.));
        float grains=clayNoise(floor(p*195.));
        float scope=1.-smoothstep(.00135,.008,length(fwidth(p)));
        float shell=1.-smoothstep(.0,.64,p.y);
        diffuseColor.rgb*=1.+scope*(.137*(pores-.5)+.038*(grains-.5)-.16*step(grains,.024));
        diffuseColor.rgb*=1.-vec3(.064,.093,.105)*shell;
        float rings=length(vec2(p.x-.036,p.y-.187)*vec2(.81,1.105));
        float tooth=sin(rings*934.+.86*sin(51.*p.z)+.49*sin(p.y*84.));
        diffuseColor.rgb*=1.+scope*.021*tooth;
      `);
  };
  return m;
}
function moulded(work,near=false){
  const node=new THREE.Group();
  const seed=work.seed>>>0,random=paletteSeed(seed),s=work.subject,c=clayTones[work.hue];
  const detail=clayTones[(work.hue+3+(seed%2))%6],accent=[0x4a938b,0xe9734e,0x577fa6,0xea724a,0x3c9888,0xdb6350][work.hue];
  const cream=porcelain,slip=0xffce9d,ink=kilnInk,pink=0xf88b7d,white=0xfff9eb,honey=0xffbc37;
  const bun=s===0,whale=s===1,fox=s===2,sprout=s===3,bear=s===4,owl=s===5;
  const meshes=Array.from({length:4},()=>({positions:[],normals:[],colors:[],indices:[]}));
  let layer=0,parts=0;
  const grain=random()*.88+.12,theta=random()*TAU;
  const color=new THREE.Color(),q=new THREE.Quaternion(),euler=new THREE.Euler(),v=new V3(),p=new V3();
  const origin=new V3(),normal=new V3();
  const shared=new Map();
  const baseK=near?32:18,minorK=near?18:10;
  function append(geo,hue,x,y,z,sx=1,sy=sx,sz=sx,rot=null,thumb=0){
    const out=meshes[layer],start=out.positions.length/3;
    const a=geo.getAttribute('position'),n=geo.getAttribute('normal'),idx=geo.index;
    const f=typeof hue==='number'?hue:hue[0];
    color.setHex(f);origin.set(x,y,z);parts++;
    if(rot)q.setFromEuler(euler.set(...rot,'YXZ'));else q.identity();
    for(let j=0;j<a.count;j++){
      v.fromBufferAttribute(a,j);normal.fromBufferAttribute(n,j);
      if(thumb){
        const bend=1+thumb*(.009*cos(7*v.y+theta+v.x*4)*sin(6*v.z+v.y*3)+.006*sin(4*v.x+7*v.z+theta));
        v.x*=bend;v.z*=bend;
        v.x+=thumb*.012*(1-v.y*v.y)*sin(theta+v.y*2.1);
      }
      v.set(v.x*sx,v.y*sy,v.z*sz).applyQuaternion(q).add(origin);
      normal.set(normal.x/sx,normal.y/sy,normal.z/sz).normalize().applyQuaternion(q);
      const a0=(f===ink||f===white)?1:clamp(.964+.038*normal.y+.021*normal.z,.877,1.014);
      out.positions.push(v.x,v.y,v.z);out.normals.push(normal.x,normal.y,normal.z);
      out.colors.push(color.r*a0,color.g*a0,color.b*a0);
    }
    if(idx)for(let k=0;k<idx.count;k++)out.indices.push(start+idx.getX(k));
    else for(let k=0;k<a.count;k++)out.indices.push(start+k);
  }
  function ell(hue,x,y,z,a,b=a,d=a,roll=0,yaw=0,pitch=0,rough=0){
    const n=max(a,b,d)>.103?baseK:max(a,b,d)>.034?minorK+2:minorK;
    if(!shared.has(n))shared.set(n,new THREE.SphereGeometry(1,n,max(6,Math.round(n*.659))));
    append(shared.get(n),hue,x,y,z,a,b,d,[pitch,yaw,roll],rough);
  }
  // Authored horizontal rings with a different centre, width and depth per
  // latitude. Elliptic lofts have a flattened heel to sit on the turntable.
  function loft(hue,rings,move=[0,0,0],mirror=1){
    const steps=near?56:32,position=[],indices=[];
    // Interpolate radius and centre without changing the authored axial
    // bounds. A cut end remains planar and still seats against a base.
    const src=rings.map(r=>[r[0],r[1],r[2],r[3]||0,r[4]||0]),sub=near?4:2;
    rings=[];
    for(let j=0;j<src.length-1;j++){
      const a=src[max(0,j-1)],b=src[j],c=src[j+1],d=src[min(src.length-1,j+2)];
      for(let n=0;n<sub;n++){
        const t=n/sub,tt=t*t;
        const values=b.map((v,k)=>{
          const l=c[k]-a[k],r=d[k]-b[k],span=c[k]-v;
          const left=span*l>0?Math.sign(l)*min(abs(l)*.5,abs(span)*2):0;
          const right=span*r>0?Math.sign(r)*min(abs(r)*.5,abs(span)*2):0;
          return mix(v,c[k],tt*(3-2*t))+left*t*(1-t)**2-right*tt*(1-t);
        });
        rings.push(values);
      }
    }
    rings.push(src.at(-1));
    for(const [j,[y,a,b,x=0,z=0]] of rings.entries()){
      for(let i=0;i<steps;i++){
        const angle=i*TAU/steps;
        const wobble=1+.008*sin(3*angle+y*13+theta)+.005*sin(7*angle+y*19-theta);
        position.push(mirror*x+a*cos(angle)*wobble,y,z+b*sin(angle)*wobble);
        if(!j)continue;
        const k=(j-1)*steps+i,next=(j-1)*steps+(i+1)%steps;
        indices.push(k,k+steps,next,next,k+steps,next+steps);
      }
    }
    for(let i=1;i<steps-1;i++){
      const offset=(rings.length-1)*steps;
      indices.push(0,i,i+1,offset,offset+i+1,offset+i);
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
    geo.setIndex(indices);geo.computeVertexNormals();append(geo,hue,...move);geo.dispose();
  }
  function cord(hue,r,...points){
    const tube=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new V3(...p))),
      (near?4:2)*(points.length-1),r,near?9:6,false);
    append(tube,hue,0,0,0);tube.dispose();
    for(const at of [points[0],points.at(-1)])ell(hue,...at,r);
  }
  function leaf(x,y,z,a,k,col){
    ell(col,x,y,z,a*.49,a,a*.214,-.78*k,-.028,.09,1);
    const vein=col===c?detail:0x5d8845;
    cord(vein,.0035,[x-a*.51*k,y-a*.52,z+a*.134],[x,y,z+a*.225],[x+a*.47*k,y+a*.47,z+a*.158]);
  }
  const eyesY=whale?.181:sprout?.225:owl?.319:bear?.278:.261;
  const spot=whale?.091:sprout?.068:owl?.083:.079;
  const eyeZ=whale?.151:owl?.193:sprout?.146:bear?.176:.169;
  const noseZ=whale?.171:owl?.207:sprout?.158:bear?.213:.205;
  const baseColor=sprout?0xb86b43:c;
  if(whale){
    loft(c,[[.005,.079,.059],[.019,.14,.111],[.043,.193,.139],[.084,.229,.157],
      [.132,.251,.164],[.179,.255,.162],[.219,.242,.148],[.267,.207,.131,-.012],[.306,.141,.103,-.016],
      [.329,.074,.059,-.024],[.336,.012,.017,-.027]]);
    // Lifted tail stock and a pair of cupped flukes keep the silhouette legible
    // even from the back. Compressed splash beads form a tiny heart.
    layer=1;
    ell(c,.222,.19,-.05,.087,.139,.071,-.673,.209,0,1);
    ell(c,.29,.297,-.07,.124,.051,.052,.236,.075,0,1);
    ell(c,.234,.328,-.063,.088,.047,.049,-1.092,.035,.047,1);
    ell(0x64b9cf,-.036,.358,-.007,.037,.052,.036,.104);
    for(let k of [-1,1]){
      ell(detail,k*.191,.126,.104,.098,.038,.055,.593*k,.067*k,0,1);
      cord(0x64b9cf,.014,[-.034,.365,0],[-.034+k*.038,.421,0],[-.034+k*.092,.441,0],[-.034+k*.122,.421,0]);
      ell(0xa1dfdf,-.034+k*.122,.399,0,.021,.029,.018,k*.2);
    }
    layer=2;
    ell(cream,-.006,.104,.127,.198,.071,.052);
    for(let j=-2;j<=2;j++)cord(slip,.0036,[.051*j,.136,.178-.004*j*j],[.045*j,.093,.179-.004*j*j],[.031*j,.066,.17-.004*j*j]);
    for(let j=0;j<5;j++)ell(cream,-.156+j*.079,.129+.028*cos(j*1.54),-.123-.042*sin(j*PI/4),.023,.028,.009,0,-.41+.187*j);
  }else{
    const scale=sprout?.848:1;
    const profile=owl?[[.015,.102,.108],[.049,.152,.133],[.114,.197,.165],[.238,.213,.186],[.316,.206,.181],
      [.394,.174,.165],[.441,.102,.113],[.459,.041,.042],[.464,.007,.007]]:
      bear?[[.007,.115,.107],[.046,.161,.148],[.112,.169,.151],[.18,.158,.139],[.216,.187,.166],[.288,.203,.181],
        [.339,.193,.164],[.391,.155,.141],[.429,.098,.096],[.441,.012,.012]]:
      [[.008,.086,.086],[.023,.127,.118],[.064,.156,.14],[.141,.174,.159],[.189,.195,.172],
        [.246,.204,.181],[.289,.201,.178],[.351,.177,.157],[.392,.125,.12],[.417,.068,.068],[.424,.009,.008]];
    loft(c,profile.map(([y,a,b])=>[y*scale,a*scale,b*scale,.004*grain*sin(y*14),0]));
    if(sprout){
      loft(baseColor,[[.001,.113,.111],[.011,.123,.123],[.139,.16,.16],[.146,.169,.169],[.181,.17,.17],[.186,.164,.164]]);
      layer=2;
      for(let j=0;j<2;j++){
        const geo=new THREE.TorusGeometry(j?.138:.171,.0075,9,46);
        append(geo,cream,0,j?.056:.155,0,1,1,1,[PI*.5,0,0]);geo.dispose();
      }
      for(let i=0;i<15;i++){
        const a=TAU*i/15;
        ell(i%2===0?cream:honey,.148*cos(a),.096,.148*sin(a),.012,.014,.012);
      }
    }else{
      layer=0;
      for(let k of [-1,1]){
        ell(owl?0xe89039:c,k*.092,.041,.091,.074,.044,.091,-k*.048,k*.172,.023,1);
        if(!owl)ell(c,k*.159,.142,.078,.053,.084,.055,-k*.341,k*.08,0,1);
      }
    }
    layer=1;
    if(bun){
      const bias=.024*(grain-.5);
      for(let k of [-1,1]){
        const angle=k<0?.23+bias:-.431-.193*grain;
        ell(c,.091*k,k<0?.468:.462,-.023,.059,.143,.048,angle,0,.033,1);
        ell(0xffb2a1,.095*k,k<0?.478:.467,.014,.03,.101,.016,angle,0,.04);
      }
      ell(cream,-.071,.113,-.154,.067,.068,.069);
      for(let j=0;j<7;j++)ell(cream,-.071+.043*sin(j*TAU/7),.113+.045*cos(j*TAU/7),-.195,.027);
    }else if(fox||owl){
      for(let k of [-1,1]){
        const y=owl?.03:0;
        loft(c,[[.297+y,.076,.057,.112],[.364+y,.088,.063,.121],[.396+y,.074,.053,.136],
          [.455+y,.038,.03,.167],[.486+y,.014,.017,.179],[.492+y,.006,.007,.179]],[0,0,-.025],k);
        loft(owl?cream:0xf8b096,[[.356+y,.039,.018,.133],[.406+y,.028,.018,.149],[.452+y,.007,.008,.173]],[0,0,.024],k);
      }
      if(fox){
        loft(c,[[.042,.069,.057,.136],[.071,.094,.078,.185],[.121,.102,.083,.209],
          [.188,.079,.073,.251],[.232,.067,.061,.27]],[0,0,-.096]);
        loft(cream,[[.216,.07,.059,.261],[.249,.062,.052,.284],[.296,.041,.044,.296],
          [.339,.013,.014,.274],[.342,.006,.006,.267]],[0,0,-.096]);
      }else{
        for(let k of [-1,1]){
          ell(detail,.182*k,.184,-.014,.069,.137,.128,-k*.159,0,.51,1);
          for(let n=0;n<3;n++)ell(c,.233*k,.182-.043*n,.042-.03*n,.012,.035,.042,.171*k,-.136,.41);
        }
        for(const k of [-1,0,1])ell(detail,.067*k,.093,-.143,.043,.107,.039,-k*.26,.11*k,.51);
      }
    }else if(sprout){
      const green=work.hue===5?0x3e8750:0x57964e;
      cord(0x557e45,.014,[0,.318,0],[0,.403,0],[.033,.477,0]);
      leaf(-.063,.427,0,.104,-1,green);leaf(.071,.471,-.001,.117,1,0x90b850);
      for(let k of [-1,1])ell(c,k*.154,.202,.053,.046,.036,.053,.391*k);
      ell(cream,0,.236,-.145,.026,.028,.013);
    }else if(bear){
      for(let k of [-1,1]){
        ell(c,k*.142,.392,-.005,.077,.079,.06,0,0,.104,1);
        ell(0xeea184,k*.149,.4,.041,.041,.039,.024);
      }
      ell(c,.057,.124,-.141,.056);
    }
    layer=2;
    if(!sprout){
      ell(cream,0,.129,.139,owl?.134:.102,owl?.137:.115,.039);
      for(const k of [-1,1]){
        if(owl){
          ell(cream,k*spot,eyesY,.145,.1,.096,.051);
          ell(0xcc844a,k*spot,eyesY,.184,.061,.062,.017);
          ell(honey,k*spot,eyesY,.191,.048,.049,.014);
        }else{
          for(const j of [-1,0,1])ell(0xf4b18d,.091*k+.022*j,.053+.009*(j===0),.179-.003*j*j,.008,.009,.006);
        }
      }
      if(owl){
        for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
          const x=k*.056,y=.177-.039*j,z=.181-.003*(j-1)**2-.004*abs(k);
          cord(accent,.004,[x-.013,y,z],[x,y-.012,z+.002],[x+.013,y,z]);
        }
      }else if(fox){
        for(const k of [-1,1])ell(cream,k*.065,.224,.153,.103,.055,.039,k*.207,-k*.13);
        ell(cream,0,.228,.173,.065,.043,.036);
        for(const k of [-1,1])for(let j=0;j<3;j++)ell(ink,k*(.056+.016*j),.212+.01*(j%2),.194-.003*j,.0045);
      }else if(bear){
        ell(cream,0,.248,.17,.091,.056,.043);
        // A honey pot pinched between the forepaws and glazed at the lip.
        loft(0xba6638,[[.031,.045,.045],[.054,.071,.055],[.099,.073,.059],[.133,.057,.053],[.147,.067,.058]],[0,0,.167]);
        ell(honey,0,.148,.168,.068,.016,.06);ell(honey,.024,.126,.218,.011,.029,.009);
        for(let k of [-1,1])ell(c,k*.09,.116,.166,.054,.038,.047,k*.26);
        ell(cream,0,.091,.226,.036,.026,.006);
        for(const k of [-1,1])ell(roseGlaze(),k*.009,.094,.231,.009,.015,.004,-k*.584);
      }else{
        for(const k of [-1,1])ell(cream,.032*k,.224,.179,.041,.034,.024);
        for(const k of [-1,1])ell(accent,k*.041,.154,.179,.043,.028,.017,k*.263);
        ell(detail,0,.152,.191,.021);
      }
      if(!work.memory&&!owl&&!bear){
        // A slip-painted paw seal on the back.
        const z=-.169;
        ell(cream,0,.206,z,.038,.027,.009);
        for(let j=-1;j<=1;j++)ell(cream,j*.033,.247-.009*abs(j),z-.008,.012,.014,.006);
      }
    }
  }
  function roseGlaze(){return 0xc95343}
  layer=3;
  if(work.memory){
    const at=whale?[.147,-.16]:sprout?[.097,-.149]:owl?[.287,-.183]:[.253,-.179];
    littlePresents.seal(work.memory,at,ell,cord);
  }
  const smile=seed%5===0&&s!==5;
  for(let k of [-1,1]){
    const x=spot*k,y=eyesY,z=eyeZ;
    const eyeSize=owl?.036:.019;
    if(smile){
      cord(ink,.006,[x-.018,y-.008,z+.009],[x,y+.006,z+.013],[x+.018,y-.008,z+.009]);
    }else{
      ell(ink,x,y,z+.009,eyeSize,eyeSize*1.114,eyeSize*.759,0,k*.183);
      ell(white,x-.005,y+.007,z+eyeSize*.752+.009,eyeSize*.315);
      if(owl)ell(cream,x+.012,y-.009,z+.034,.0043);
    }
    const low=owl?.077:fox?.04:sprout?.028:whale?.029:.043;
    ell(pink,k*spot*1.425,y-low,(whale?.153:sprout?.132:owl?.169:fox?.19:.149),.026,.012,.01,0,k*.398);
  }
  const noseY=whale?.154:sprout?.204:bear?.251:owl?.252:.236;
  if(owl){
    loft(0xea8231,[[.218,.004,.004],[.249,.03,.028],[.264,.029,.026],[.276,.01,.011]],[0,0,.194]);
  }else if(whale||sprout){
    cord(ink,.0044,[-.023,noseY,.162],[-.012,noseY-.013,.168],[.009,noseY-.012,.168],[.018,noseY,.162]);
  }else{
    ell(bun?0xec776b:ink,0,noseY,noseZ,.019,.014,.009);
    ell(white,-.004,noseY+.005,noseZ+.008,.004,.002,.002);
    for(let k of [-1,1])cord(ink,.0035,[0,noseY-.007,noseZ+.002],[k*.012,noseY-.021,noseZ-.001],[k*.024,noseY-.014,noseZ-.004]);
  }
  const stages=meshes.map(({positions,normals,colors,indices})=>{
    const g=new THREE.BufferGeometry();
    for(const [key,values] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(key,new THREE.Float32BufferAttribute(values,3));
    g.setIndex(indices);g.computeBoundingBox();
    const m=shape(node,g,dryClay(),0,0,0);m.castShadow=true;
    m.userData.parts=parts;
    return m;
  });
  for(const g of shared.values())g.dispose();
  node.rotation.y=(grain-.55)*.248;
  const anchors=stages.map(m=>m.geometry.boundingBox.getCenter(new V3()));
  function shapeAt(u,t=0){
    const base=stages[0],squash=(1-ramp(u,.119,.379))*(.112*sin(t*7.726)+.044*cos(t*3.3));
    const form=ramp(u,.029,.367),side=.071*sin(5.23*t)*(1-form);
    base.scale.set(1.14-.14*form+squash+side,mix(.369,1,form)-squash,1.131-.131*form+squash-side);
    for(let j=1;j<4;j++){
      const k=ramp(u,[0,.226,.449,.683][j],[0,.493,.697,.866][j]),release=sin(PI*k);
      const m=stages[j],p=anchors[j],a=.024+.976*k;
      m.visible=k>.002;
      // Build out from the mass. Pegs and eyes press into the face rather
      // than sprouting from the floor below the paws.
      const scaleY=j===1?a:mix(.56,1,k);
      m.scale.set(mix(.61,1,k),scaleY,a);
      m.position.set(.021*release*sin(j*4.1),p.y*(1-scaleY)-(j===1?.118:.03)*release,p.z*(1-a)-.038*release);
    }
  }
  shapeAt(1);return {node,stages,shapeAt,parts};
}
