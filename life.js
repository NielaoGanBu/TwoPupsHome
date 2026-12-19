// Quiet signals. Calendar, companion habits and household weather use game time only.
const favoriteKey='duo-favorite-1';
function cloudCover(day,m){
  return day%7===2?1:day%7===6?1-ramp(m,604,660):0;
}
function rememberGame(act,day) {
  try {
    const memo=typeof getFavourites==='function'?getFavourites():JSON.parse(localStorage.getItem(favoriteKey)||'{}');
    if(!memo[day])memo[day]={};
    memo[day][act]=(memo[day][act]||0)+1;
    for(const key of Object.keys(memo))if(Number(key)<day-7)delete memo[key];
    if(typeof putFavourites==='function')putFavourites(memo);
    else localStorage.setItem(favoriteKey,JSON.stringify(memo));
  }catch{}
}
function afternoon(day) {
  const options={dance:['踩着昨天的节拍','dance','dance'],hug:['再抱一会儿','hug','close'],fetch:['昨天的小球还在呢','fetch','ball']};
  let scores={};
  try{scores=(typeof getFavourites==='function'?getFavourites():JSON.parse(localStorage.getItem(favoriteKey)||'{}'))[day-1]||{}}catch{}
  const winner=Object.keys(options).sort((a,b)=>(scores[b]||0)-(scores[a]||0))[0];
  if(scores[winner])return options[winner];
  return [
    ['午后追逐赛','chase','run'],['再玩一次传球','fetch','ball'],['雨天一起读绘本','book','couch'],
    ['给你顺顺毛','groom','rest'],['晒太阳，伸伸腰','stretch','dance'],['听见唱片机了吗','dance','dance'],['把快乐传给你','paws','hello']
  ][day%7];
}
function createHousehold(){
  const errands=makeErrands();
  const ambience=livedIn(),breakfast=breakfastActions();
  // rain runs in front of the glass but behind the wooden rails
  const rain=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),material(0xf1fbff),68);
  rain.frustumCulled=false;
  scene.add(rain);
  const m=new THREE.Matrix4();

  const lampDots=[];
  for(const [x,z] of [[4.508,-6.07],[8.418,2.742]]){
    const g=oval(scene,new THREE.MeshBasicMaterial({color:0xffebbb,transparent:true,depthWrite:false}),x,x<5?1.272:1.968,z,.188,.125,.188);
    lampDots.push(g)
  }
  let last=-1;
  return f=>{
    errands(f);
    ambience(f);breakfast(f);
    const wet=f.day%7===2||f.day%7===6 && f.minute<630;
    rain.visible=wet;
    for(const [i,g] of lampDots.entries())g.material.opacity=(i&&state.lamp!=null?+state.lamp:1-bell(f.minute,352,441,1044,1139))*(1-(stories?.dark||0));
    if(!wet||Math.abs(f.time-last)<.036)return;
    last=f.time;
    for(let i=0;i<68;i++){
      const v=wrap(.618033*i-f.time*(.36+.026*(i%9)),1),u=wrap(i*.4142,1);
      const x=(i<44?6.31:-4.24)+(u-.5)*(i<44?2.773:1.61);
      m.makeScale(.009,.023+(i%4)*.008,.006);m.setPosition(x,1.314+v*1.58,-7.034);
      rain.setMatrixAt(i,m)
    }
    rain.instanceMatrix.needsUpdate=true;
  }
}


// Shared object tracks: plant care, putting on a record, tidying and a small gift.
function makeErrands(){
  const tidy=group(scene),garden=group(scene),present=group(scene);
  const broom=group(tidy);
  disc(broom,0xb36c43,0,.505,0,.031,.943);
  cube(broom,0xd2764e,0,.156,0,.512,.093,.141);
  for(let j=-5;j<=5;j++)cube(broom,j%2?0xf9d488:0xeab767,j*.044,.088,0,.041,.119,.107);
  const stack=group(tidy,5.95,.697,sofaZ(1.785));
  for(let i=0;i<2;i++)oval(stack,i?0x89bbb2:0xffd5a1,0,.064*i,0,.388,.061,.213);
  const cloth=group(stack);
  oval(cloth,0xffefe3,0,0,0,.377,.066,.201);
  for(const k of [-1,1])oval(cloth,0xf09481,k*.261,0,0,.021,.056,.159);
  const can=group(garden);
  disc(can,0x7bc5c4,0,0,0,.159,.288);
  disc(can,0x488a89,0,.143,0,.148,.013);
  ring(can,0x5d9e9e,0,.147,0,.16,.019);
  ring(can,0x5d9e9e,0,.02,-.159,.122,.025).rotation.set(0,PI/2,0);
  const spout=disc(can,0x71bfbb,0,.077,.245,.035,.289);
  spout.rotation.x=1.08;
  disc(can,0xffd696,0,.155,.381,.059,.049).rotation.x=1.08;
  const drips=Array.from({length:11},()=>oval(garden,0x92ddff,0,0,0,.014,.027,.014));
  const origin=new V3(),end=new V3(-7.149,.558,3.997);
  const musical=Array.from({length:4},()=>{const note=group(garden);
    oval(note,0x694337,-.051,0,0,.071,.049,.019);
    cube(note,0x694337,0,.093,0,.024,.211,.027);
    cube(note,0x694337,.045,.195,0,.109,.032,.022).rotation.z=-.26;return note});
  disc(present,0x5c985f,0,0,0,.016,.426);
  oval(present,0x65955f,.061,-.013,0,.084,.032,.022).rotation.z=.54;
  const flower=group(present,0,.228,0);
  for(let i=0;i<9;i++){
    const a=TAU*i/9;
    oval(flower,0xfff5dc,.107*cos(a),.107*sin(a),0,.089,.044,.028).rotation.z=a
    oval(flower,0xf3d298,.118*cos(a),.118*sin(a),.027,.026,.004,.002).rotation.z=a;
  }
  oval(flower,0xffae35,0,0,.023,.08,.08,.045);
  for(let j=0;j<7;j++)oval(flower,0xffdd71,.046*cos(j*TAU/7),.046*sin(j*TAU/7),.061,.009,.009,.006);
  const handle=new V3(), normal=new V3(0,1,0), hand=new V3();
  return f=>{
    const {c,weight:w,u,elapsed:t,pair}=f;
    tidy.visible=c.act==='tidy'&&w>.005;
    garden.visible=c.act==='plants'&&w>.005;
    present.visible=c.act==='flower'&&w>.005;
    if(tidy.visible){
      const a=characters[0];
      const motion=sin(t*4.3);
      hand.copy(a.root.localToWorld(new V3(.049+.051*motion,.677,.461)));
      broom.position.copy(a.root.localToWorld(new V3(.062+.376*motion,.042,.676+.071*cos(t*4.3))));
      handle.copy(hand).sub(broom.position);
      const span=handle.length();
      broom.quaternion.setFromUnitVectors(normal,handle.clone().normalize());
      broom.scale.set(w,w*span/.79,w);
      for(const k of [0,1]){
        const grip=broom.position.clone().addScaledVector(handle,k?.837:1.061);
        grip.x+=signOf(k)*.053;
        aimPaw(a,k,grip,w);
      }
      stack.scale.setScalar(w);
      const fold=.5+.5*sin(t*2.1);
      cloth.position.set(.106*fold,.143+.171*fold,0);cloth.scale.x=1-.41*fold;cloth.rotation.z=-.39*fold;
      for(const k of [0,1])aimPaw(characters[1],k,cloth.localToWorld(new V3(signOf(k)*.234,.022,-.109)),w);
    }
    if(garden.visible){
      const a=characters[0];can.position.copy(a.paw[0]).lerp(a.paw[1],.5);
      can.position.x+=.049;can.position.z+=.19;can.position.y+=.084;
      can.rotation.set(.114+.454*sin(u*PI),pair[0].r,0,'YXZ');
      can.scale.setScalar(w);
      can.localToWorld(origin.set(0,.155,.381));
      for(let j=0;j<drips.length;j++){
        const k=wrap(j*.236+t*1.89,1);
        drips[j].position.copy(origin).lerp(end,k);
        drips[j].position.y+=.073*sin(k*PI);
        drips[j].position.z+=.034*sin(j*3.6)*k;
        drips[j].scale.y=.038*bell(u,.07,.21,.73,.92)
      }
      musical.forEach((note,j)=>{
        const k=wrap(t*.551+j*.25,1);
        note.position.set(-9.49+.208*sin(6*k+j),1.304+1.336*k,.65+.13*cos(j));
        note.rotation.z=.27*sin(t*4+j);note.scale.setScalar(w*sin(k*PI))
      })
    }
    if(present.visible){
      if(f.flower)present.position.copy(f.flower);
      else present.position.copy(characters[f.v.giver].paw[1]);
      present.rotation.z=.213*sin(t*2.55);
      present.scale.setScalar(.881*w);flower.rotation.z=t*.21
    }
  }
}

