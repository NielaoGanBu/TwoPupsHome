// Local source for the 20 exhibition plates. No imported graphics. The
// companion script calls this only on a file://#verify build, never in play.
if(location.hash==='#verify')window.houseProof.cardPlates=async function(){
  const out={},target=new THREE.WebGLRenderTarget(512,512,{samples:4});
  target.texture.colorSpace=THREE.SRGBColorSpace;
  const tile=document.createElement('canvas');tile.width=tile.height=512;
  const g=tile.getContext('2d'),raw=new Uint8Array(512*512*4),pixels=g.createImageData(512,512);
  const oldColor=renderer.getClearColor(new THREE.Color()),oldAlpha=renderer.getClearAlpha();
  const actors=characters.map(dog=>{
    const root=dog.root.clone(true);
    const purge=[];
    root.traverse(n=>{if(n.isMesh&&n.material.transparent)purge.push(n)});
    purge.forEach(n=>n.removeFromParent());
    return root;
  });
  for(const item of prizes){
    const world=new THREE.Scene(),lens=new THREE.OrthographicCamera(-1,1,1,-1,.03,42);
    const color=new THREE.HemisphereLight(0xfffaf3,0xffe1d0,1.89);
    world.add(color);
    put(world,new THREE.DirectionalLight(0xfff2db,1.49),-4.45,7.73,4.62);
    put(world,new THREE.DirectionalLight(0xffecd3,.58),4.1,3.94,-1);
    const stage=group(world),origin=new V3();
    let yaw=.172,pitch=.187,span=2.118,cx=0,cy=.861,cz=0;
    const type=item.shape;
    let dog=null;
    const spin=(target)=>{target.rotation.y=-.137;return target};
    const prop=(name,x=0,y=0,z=0)=>{
      const ref=libraryModel('Add_'+name,stage);ref.position.set(x,y,z);return ref;
    };
    if(item.kind==='wearable'){
      const i=+(item.index%2===1);
      const root=actors[i].clone(true);
      root.traverse(n=>{
        if(n.isMesh&&n.material.name.startsWith('Ink_'))n.visible=true;
      });
      stage.add(root);dog=createDog(i,root,stage);
      const pair=[atRest(pos(-1.38,0)),atRest(pos(1.38,0))];
      const v={side:1,leader:i,style:0,accent:.41,familiar:true};
      pair[i]=atRest(pos(0,0,i?-.203:.372));const p=pair[i];
      const b=playMotion('walk',pair,0,1,v);
      p.mime={arms:[-.184,-.18],spread:[.157,.183],nod:-.103,yaw:i?.118:-.119,tilt:i?.137:-.083,jaw:.412,ear:.046};
      p.mime.arms[i]=-1.358;p.mime.spread[i]=.371;
      dog.tailor.apply({[item.slot]:item});
      dog.update({c:{act:'pose',meal:-1},pair,v,weight:1,active:1.3,time:1.5,u:.237,ball:b},111);
      dog.soft.update({pair,time:1.5},null,false);
      yaw=i?-.06:.117;
      if(item.slot==='head'){
        cy=.978;span=2.115;
      }
      if(item.slot==='body'){span=1.956;cy=.81}
      for(let k=0;k<2;k++){
        const t=signOf(k);
        const flower=group(stage,t*.659,0,.339);
        disc(flower,0x859758,0,.103,0,.008,.199);
        for(let n=0;n<6;n++){
          const a=TAU*n/6;
          oval(flower,k?0xffedbe:0xf1936c,.042*sin(a),.241+.042*cos(a),0,.031,.048,.017).rotation.z=-a;
        }
        oval(flower,0xffc156,0,.241,.019,.042);
      }
      cy-=.054;span*=1.095;
      const pedestal=disc(stage,0xf4c18c,0,-.036,0,.817,.077);
      ring(stage,0xffeed4,0,.003,0,.751,.012);
    }else if(item.kind==='furniture'){
      const dimensions={
        phone:[1.41,.556,.33],wind:[2.138,.827,.255],tulips:[1.494,.633,.198],
        planet:[.984,.386,.381],bath:[1.246,.477,.388]
      };
      [span,cy,pitch]=dimensions[type];cy-=.041;span*=1.091;
      const m=prop(additionShapes[type]);
      if(type==='phone')prop('Receiver',0,.993,-.145);
      if(type==='wind')prop('Fan',0,1.307,.08).rotation.z=.543;
      if(type==='bath'){
        for(let j=0;j<17;j++){
          const n=j/17;
          oval(stage,0x8ddae1,.219*n*cos(j),.717+.274*4*n*(1-n),.219*n*sin(j),.016,.033,.016);
        }
      }
      const pad=disc(stage,0xf4c58a,0,-.026,0,min(span*.383,.489),.057);
      ring(stage,0xffeec6,0,.005,0,min(span*.35,.456),.01);
      yaw=-.409;
    }else{
      if(type==='lawn'){
        prop('Lawn');prop('Wind',-4.78,0,1.587);prop('Fan',-4.78,1.307,1.67);
        prop('Fountain',-1.108,0,-1.994);
        prop('Disc',-3.264,1.064,.025).rotation.z=-.228;
        cx=-3.264;cy=.806;cz=.017;pitch=.739;yaw=.314;span=8.753;
      }
      if(type==='arcade'){
        prop('Games');prop('Table');prop('Bat0',.69,.744,2.737).rotation.y=.214;
        prop('Bat1',-.69,.744,2.737).rotation.y=-.214;
        oval(stage,0xffe697,.133,.937,3.041,.135);
        cy=.872;cz=2.157;pitch=.58;yaw=.309;span=7.906;
      }
      if(type==='loft'){
        prop('Loft');
        cx=7.011;cy=4.866;cz=4.063;pitch=.347;yaw=.353;span=7.794;
        for(let j=0;j<9;j++){
          const g=group(stage,5.41+j*.411,5.3+.357*sin(j*.948),3.418);
          for(const k of [-1,1])oval(g,0xffef9f,0,0,0,k>0?.127:.041,k>0?.04:.147,.034);
        }
      }
    }
    origin.set(cx,cy,cz);
    lens.left=-span*.5;lens.right=span*.5;lens.top=span*.5;lens.bottom=-span*.5;
    lens.position.copy(origin).add(new V3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(16));
    lens.lookAt(origin);lens.updateProjectionMatrix();
    renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear();renderer.render(world,lens);
    renderer.readRenderTargetPixels(target,0,0,512,512,raw);
    for(let i=0;i<512;i++)pixels.data.set(raw.subarray(i*2048,(i+1)*2048),(511-i)*2048);
    g.putImageData(pixels,0,0);
    out[item.id]=tile.toDataURL('image/webp',.929).split(',')[1];
    if(dog)dog.tailor.apply({});
    renderer.setRenderTarget(null);
  }
  renderer.setClearColor(oldColor,oldAlpha);target.dispose();
  return out;
}
