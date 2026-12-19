// The temporary playcloth, the permanent inlay and the paper in the book are
// different surfaces. All three read the same pattern in board coordinates.
function makeStitchSet(){
  const {WIDTH:W,HEIGHT:H,colors}=stitchBook;
  const X=A.play[0],Z=3.198,Y=.066,wide=3.854,deep=2.252;
  const rugY=.0438,depth=2.041,span=3.598,az=2.956;
  const actors=[pos(X-.818,1.482,.158),pos(X+.818,1.482,-.158)];
  const world=(p,y=0)=>new V3(X+(p[0]/W-.5)*wide,Y+y,Z+(p[1]/H-.5)*deep);
  const set=group(scene);set.name='Story quilt • play';set.visible=false;
  let paper=null,table=null,still={},guide=null,figureId='';
  let skiff,blooms,lights,ink,marker,bird,friend,flowers,token,lanterns,can,stream,breath,keys;
  const dyes=new Map(),plain=new WeakMap();
  const dye=(o,index)=>{
    if(o.userData.thread===index)return;
    o.userData.thread=index;
    o.traverse(p=>{
      if(!p.isMesh)return;
      if(!plain.has(p))plain.set(p,p.geometry);
      const original=plain.get(p),key=original.uuid+'/'+index;
      if(!dyes.has(key)){
        const geometry=original.clone(),c=geometry.getAttribute('color');
        const hue=new THREE.Color(colors[index]);
        const felt=new THREE.Color(0xeb6375);
        if(c)for(let j=0;j<c.count;j++){
          const delta=abs(c.getX(j)-felt.r)+abs(c.getY(j)-felt.g)+abs(c.getZ(j)-felt.b);
          if(delta<.024)c.setXYZ(j,hue.r,hue.g,hue.b);
        }
        dyes.set(key,geometry);
      }
      p.geometry=dyes.get(key);
    });
  };
  function dyeCloth(tex){
    const m=new THREE.MeshStandardMaterial({map:tex,roughness:.94,alphaTest:.45,metalness:0});
    m.customProgramCacheKey=()=> 'rug-cotton-1';
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p = vMapUv * vec2(137.,77.);
        float line = cos(p.x * 6.283185 + sin(p.y*3.14159)) * cos(p.y * 6.283185);
        diffuseColor.rgb *= 1. + .055 * line * (1. - smoothstep(.3,.83,length(fwidth(p))));
      `);
    };
    return m;
  }
  function support(x,z){
    if(!still.mat)return;
    const dx=abs(x-X)-span*.5+.192,dz=abs(z-az)-depth*.5+.192;
    if(hypot(max(dx,0),max(dz,0))<=.192)return rugY;
  }
  function mark(parent,w,d,opacity){
    const o=contact(parent,w,d,opacity);
    o.position.y=.0039;return o;
  }
  function fringe(parent,w,d){
    const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),material(0xeab675),72);
    parent.add(m);const matrix=new THREE.Matrix4();
    let n=0;
    for(const k of [-1,1])for(let i=0;i<36;i++){
      matrix.makeScale(.073+.012*cos(i*5.13),.0063,.014);
      matrix.setPosition(k*(w*.5+.021),-.008,(i/35-.5)*(d-.462));
      m.setMatrixAt(n++,matrix);
    }
    m.receiveShadow=true;
  }
  function deploy(mat,book){
    for(const [name,slot] of Object.entries({mat,book})){
      const last=still[name];
      if(last?.id===slot?.page.id)continue;
      if(last){
        last.tex.dispose();last.material.dispose();
        if(last.node){last.node.geometry.dispose();last.node.removeFromParent()}
      }
      if(!slot){delete still[name];continue}
      const {tex}=trailPaper(slot.page,true),o=still[name]={tex,id:slot.page.id};
      if(name==='mat'){
        o.material=dyeCloth(tex);
        const node=o.node=shape(scene,new THREE.PlaneGeometry(span,depth),o.material,X,rugY,az);
        node.rotation.x=-PI/2;node.name='StoryRug';
      }else{
        const m=o.material=paperStock('StitchedPaper',tex);m.side=THREE.DoubleSide;
        m.emissiveIntensity=.162;
      }
    }
  }
  function prop(name,parent){
    const o=libraryModel(name,parent);o.traverse(n=>{if(n.isMesh){n.castShadow=n.receiveShadow=true}});
    return o;
  }
  function butterfly(parent){
    const g=group(parent),wings=[];
    oval(g,0x6e4035,0,0,0,.019,.021,.078);
    for(const s of [-1,1]){
      const wing=group(g);
      oval(wing,0xea7241,.073*s,0,-.021,.073,.014,.091).rotation.y=s*.48;
      oval(wing,0xf3af44,.05*s,0,.069,.044,.013,.057).rotation.y=s*.23;
      oval(wing,0xffedb6,.072*s,.011,-.047,.031,.007,.035);
      oval(wing,0x704737,.043*s,.021,-.021,.013);
      wings.push(wing);
    }
    g.userData.wings=wings;return g;
  }
  function makeCan(){
    can=group(set);can.name='Mint watering pot';
    const turquoise=0x44a294,rind=0xffe9b8;
    disc(can,turquoise,0,0,0,.141,.204);
    disc(can,0x236e68,0,.102,0,.131,.008);
    ring(can,rind,0,.106,0,.139,.012);
    ring(can,0x378b80,0,-.092,0,.142,.012);
    ring(can,turquoise,0,.027,-.149,.119,.019).rotation.set(0,PI/2,0);
    disc(can,turquoise,0,.021,.21,.031,.25).rotation.x=1.038;
    disc(can,0xffbe53,0,.081,.314,.055,.057).rotation.x=1.038;
    disc(can,rind,0,.097,.335,.052,.008).rotation.x=1.038;
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      oval(can,0x7ba296,.035*cos(a),.103+.029*sin(a),.34-.018*sin(a),.006);
      oval(can,0xfff1d6,.042*cos(a),.041*sin(a),.138,.037,.016,.005).rotation.z=a;
    }
    oval(can,0xffb52d,0,0,.148,.023,.023,.009);
    can.traverse(o=>{if(o.isMesh)o.castShadow=true});
    stream=Array.from({length:17},(_,k)=>oval(set,k%4?0x64bfdd:0xe3fbff,0,0,0,.019));
    breath=Array.from({length:17},(_,k)=>{
      const mat=new THREE.MeshBasicMaterial({color:k%4?0xfffbf3:0x9ddae3,transparent:true,depthWrite:false});
      return oval(set,mat,0,0,0,.024);
    });
  }
  function partners(f,s,boat,garden){
    const {t,impact,wind}=s,age=t-impact.at;
    const a=characters[0],b=characters[1];
    can.visible=garden;
    const pouring=garden&&s.d.knots.length&&impact.point;
    const volume=pouring?bell(age,.001,.124,.511,.886):0;
    let lip,water;
    if(garden){
      const target=world(s.aim||[480,270]),p=f.pair[0];
      const yaw=clamp(atan2(target.x-p.x,target.z-p.z),-.78,.975);
      const rise=bell(age,.012,.156,.324,.641);
      can.position.set(p.x+.013+.166*sin(yaw),.514+.046*rise+.016*cos(t*4.67),p.z+.538+.072*cos(yaw));
      can.rotation.set(.006+.684*volume,yaw,.043*sin(t*3.4),'YXZ');
      can.scale.setScalar(.86);
      for(const k of [0,1]){
        const h=can.localToWorld(new V3(.121*signOf(k),.026,-.098));
        aimPaw(a,k,h,1);
      }
      lip=can.localToWorld(new V3(0,.101,.343));
      water=pouring?world(impact.point,.028):target;
    }
    const source=boat?b.bones.Head.localToWorld(new V3(.007,-.066,.477)):null;
    for(let i=0;i<stream.length;i++){
      const drop=stream[i],spark=breath[i];
      drop.visible=!!(volume>.045&&!motionReduced);
      spark.visible=!!(boat&&wind>.09&&!motionReduced);
      if(drop.visible){
        const v=wrap(age*1.941+i/stream.length,1);
        drop.position.copy(lip).lerp(water,v);
        drop.position.y+=.212*v*(1-v);
        drop.position.x+=sin(i*4.21)*v*.042;
        drop.scale.setScalar((.012+.012*v)*volume);
      }
      if(spark.visible){
        const u=wrap(t*1.626+i*.541,1),q=sin(PI*u);
        spark.position.copy(source).lerp(skiff.position,u*.931);
        spark.position.y+=.116*q+.092*sin(u*TAU*2+i)*q;
        spark.position.x+=.103*cos(u*12+i*.597)*q;
        spark.scale.setScalar(.009+.017*q);spark.material.opacity=q*wind*.771;
      }
    }
  }
  function prepare(){
    if(skiff)return;
    const loom=group(set,X,Y,Z);
    fringe(loom,wide,deep);
    const edging=new THREE.Shape(),a=wide*.5,b=deep*.5,r=.235;
    edging.moveTo(-a+r,-b);edging.lineTo(a-r,-b);edging.quadraticCurveTo(a,-b,a,-b+r);
    edging.lineTo(a,b-r);edging.quadraticCurveTo(a,b,a-r,b);
    edging.lineTo(-a+r,b);edging.quadraticCurveTo(-a,b,-a,b-r);
    edging.lineTo(-a,-b+r);edging.quadraticCurveTo(-a,-b,-a+r,-b);
    const backing=shape(loom,new THREE.ExtrudeGeometry(edging,{depth:.009,bevelThickness:.004,bevelSize:.004,
      bevelSegments:2,steps:1,curveSegments:8}),material(0xab6e41),0,-.015,0);
    backing.rotation.x=-PI/2;
    const shade=mark(loom,4.886,3.143,.34);shade.position.y=-.019;
    makeCan();
    blooms=Array.from({length:5},()=>{
      const g=group(set),stem=prop('Prop_FeltSprig',g);
      mark(g,.59,.39,.43);return {g,stem};
    });
    skiff=prop('Prop_PaperSkiff',set);
    lights=Array.from({length:3},()=>{
      const g=group(set),lamp=prop('Prop_WishLight',g);
      const gleam=oval(g,new THREE.MeshBasicMaterial({color:0xffed99,transparent:true,depthWrite:false}),0,.106,0,.158);
      const hoop=ring(g,0xffecb2,0,.019,0,.157,.013);
      mark(g,.427,.329,.42);return {g,lamp,gleam,hoop};
    });
    marker=group(set);mark(marker,.848,.407,.42);
    for(let i=0;i<3;i++){
      const r=ring(marker,i===0?0x53a4b4:0xfff1d1,0,.012+i*.003,0,.131+i*.084,.011);
      r.scale.y=.517;
    }
    bird=butterfly(set);
    ink=Array.from({length:10},(_,i)=>oval(set,i%3?0xa3dff0:0xf8f3ca,0,0,0,.013,.018,.016));
  }
  function prepareGift(){
    if(token)return;
    friend=group(scene);friend.name='Kept together';
    token=prop('Prop_PaperSkiff',friend);flowers=prop('Prop_FeltSprig',friend);
    lanterns=prop('Prop_WishLight',friend);
  }
  function paint(stage,renew=false){
    const {d,route}=stage;
    if(renew||!paper){
      prepare();
      if(table){table.material.dispose();table.geometry.dispose();table.removeFromParent();paper.tex.dispose()}
      paper=trailPaper(d);
      table=shape(set,new THREE.PlaneGeometry(wide,deep),dyeCloth(paper.tex),X,Y,Z);table.rotation.x=-PI/2;
      table.name='Drawing cloth';
      const id=d.figure?JSON.stringify(d.figure):'';
      if(id!==figureId){
        if(guide)clearArtwork(guide);
        guide=d.figure?moulded(d.figure).node:null;figureId=id;
        if(guide)set.add(guide);
      }
    }
    paper.paint(d,route,false);
    if(stage.music){
      paper.paint(d,route,true);pawsSong.decorate(paper.canvas.getContext('2d'),stage);
    }
  }
  function paperLife(f){
    const note=f.souvenir,g=note&&note.weight>.003&&!note.reading&&!tour.active;
    if(!g){if(friend)friend.visible=false;return}
    prepareGift();friend.visible=true;
    const {kind,lead,pass,spin,turn,lift,idea,point}=note;
    const w=note.weight*(f.fade??1);
    const boat=kind==='boat';
    const k=new V3(point.x,point.y,point.z);
    for(const [i,dog] of characters.entries()){
      const giver=i===lead,s=signOf(i);
      const amount=boat?(giver?1-ramp(pass,.034,.282):ramp(pass,.705,.969)):
        (giver?1-ramp(pass,.41,.84):ramp(pass,.093,.53));
      const grip=k.clone();grip.x+=s*(boat?.096:.03);grip.z-=boat?.034:.014;
      grip.y-=boat?.031:.015;aimPaw(dog,1-i,grip,amount*w);
    }
    // When carried, anchor directly to the solved tip. The boat only flies
    // free during the pass; the bouquet is held by one or both paws.
    const grip=[0,1].map(i=>characters[i].paw[1-i].clone().add(new V3(-signOf(i)*(boat?.096:.03),.028,.017)));
    k.lerp(grip[lead].lerp(grip[1-lead],pass),boat?1-smooth(turn*1.42):1);
    flowers.visible=!boat;token.visible=boat;lanterns.visible=boat&&idea.visited&&idea.through;
    if(boat){
      token.position.copy(k);token.position.y-=.066;
      token.rotation.set(-.062+.081*turn,spin,spin*.441,'YXZ');token.scale.setScalar(.718*w);
      if(lanterns.visible){
        lanterns.position.copy(k);lanterns.position.x+=.181;lanterns.position.y+=.048;
        lanterns.scale.setScalar(.417*w);
      }
    }else{
      dye(flowers,idea.color);flowers.scale.setScalar(w*(.87+.125*lift));
      flowers.position.copy(k);flowers.position.y-=.081;flowers.position.z+=.048;
      flowers.rotation.set(-.04,.113*sin(PI*pass),spin+.163*signOf(lead)*(1-2*pass));
    }
  }
  function musicStage(stage){
    if(!keys){
      keys=Array.from({length:5},(_,i)=>{
        const g=group(set);
        const stem=prop('Prop_FeltSprig',g),lamp=prop('Prop_WishLight',g);
        dye(stem,i);
        const halo=ring(g,new THREE.MeshBasicMaterial({color:0xffeb72}),0,.009,0,.278,.016);
        const pad=disc(g,new THREE.Color(colors[i]).getHex(),0,.019,0,.176,.038);
        ring(g,0xffedb6,0,.034,0,.175,.009);
        mark(g,.561,.451,.41);
        return {g,stem,lamp,halo,pad};
      });
    }
    const {d,t,music}=stage,boat=d.kind==='boat';
    for(const [k,{g,stem,lamp,halo,pad}] of keys.entries()){
      const last=music.active,age=last?t-last.at:1e3;
      const played=k===last?.key;
      const active=played?bell(age,0,.058,.149,.427):0;
      g.visible=true;g.position.copy(world(stage.keys[k]));
      lamp.visible=boat;stem.visible=!boat;
      const pop=motionReduced?0:active;
      pad.scale.y=.038-.022*pop;
      lamp.position.y=.037+.137*pop;lamp.scale.setScalar(1.361);
      stem.position.y=.036+.066*pop;stem.scale.setScalar(.973+.193*pop);
      stem.rotation.z=pop*.261*signOf(k%2);lamp.rotation.y=pop*.44;
      halo.visible=active>.08;halo.scale.setScalar(1+.147*pop);
    }
  }
  function draw(f,stage){
    const show=!!(stage&&f.c.act==='quilt'&&f.arrival===1&&f.phase==='play');
    set.visible=show;
    if(still.mat)still.mat.node.visible=!show;
    props.ball.visible=!show;
    if(show)props.ballShadow.visible=false;
    paperLife(f);
    if(!show)return;
    if(keys)for(const q of keys)q.g.visible=false;
    if(stage.music){
      for(const o of [skiff,marker,bird,can,guide,...stream,...breath,...ink,...blooms.map(p=>p.g),...lights.map(p=>p.g)])if(o)o.visible=false;
      musicStage(stage);return;
    }
    const {t,d,route,impact,wind,markers,birth}=stage;
    const garden=d.kind==='garden',boat=d.kind==='boat',sail=d.distance/1000;
    const age=t-impact.at,quiet=motionReduced;
    const boatPoint=boat?route.at(sail):null;
    skiff.visible=marker.visible=boat;
    if(boat){
      const loc=world(boatPoint,.014);
      const prev=route.at(max(0,sail-.031)),next=route.at(min(1,sail+.031));
      const yaw=clamp(-atan2(next[1]-prev[1],max(abs(next[0]-prev[0]),22)),-.566,.566);
      const y=.036+.018*(quiet?0:sin(t*4.97))+.018*wind;
      skiff.scale.setScalar(.874);skiff.position.copy(loc);skiff.position.y+=y;
      skiff.rotation.set(.067*sin(t*3.17),yaw,.066*sin(t*5.09)*(quiet?.18:1),'YXZ');
      marker.position.copy(loc);marker.position.y=Y;marker.rotation.y=yaw;
    }
    for(const [i,o] of lights.entries()){
      o.g.visible=boat&&sail<markers[i]+.089&&!d.knots.some(k=>k.star&&abs(k.u-markers[i]*1000)<1);
      if(!o.g.visible)continue;
      const u=markers[i],lit=abs(sail-u)<.084;
      if(o.route!==route){
        o.route=route;o.bank=world(stitchBook.bank(route,u,signOf(i%2),85));
      }
      o.g.position.copy(o.bank);
      const gap=dist(o.g.position,skiff.position);
      const veil=ramp(gap,.238,.361);
      o.g.scale.setScalar(max(.001,(lit?1.14:.927)*(1-.87*ramp(sail,u+.038,u+.086))*veil));
      o.hoop.scale.setScalar(quiet?1:1+.14*sin(t*5.1+i));
      o.gleam.material.opacity=lit?.423:.084+.04*sin(t*4.1+i*.184);
      o.lamp.position.y=.01+(quiet?.004:.009+.009*cos(t*4+i));
    }
    for(const [i,o] of blooms.entries()){
      const knot=garden?d.knots[i]:null;
      o.g.visible=!!knot;if(!knot)continue;
      const e=t-(birth[i]??-9),growth=quiet?1:ramp(e,0,.451);
      const side=signOf(i%2),v=route.at(knot.u/1000);
      o.g.position.copy(world(v,.004));o.g.scale.setScalar(.823+.142*sin(i*3.91));
      o.stem.scale.set(.97*growth,.12+.98*growth+.14*bell(e,.218,.374,.408,.693),.97*growth);
      o.stem.rotation.set(.013,side*.218,.076*sin(2.9*t+i)+side*.135*cos(e*13)*exp(-max(0,e)*3.49),'YXZ');
      dye(o.stem,knot.color);
    }
    const last=d.knots.at(-1);
    const u=last?last.u/1000:0;
    const here=route?route.at(u):[479,281];
    const anchor=world(here);
    if(guide){
      guide.visible=true;
      if(boat){
        guide.position.copy(skiff.localToWorld(new V3(.173,.169,0)));
        guide.rotation.y=skiff.rotation.y+.08;guide.scale.setScalar(.434);
      }else{
        const pos=anchor.clone();
        pos.x+=here[0]<480?.293:-.292;pos.z+=here[1]<369?.149:-.134;
        if(route&&garden&&last&&stage.guideFor!==last){
          stage.guideFor=last;
          stage.guidePoint=world(stitchBook.bank(route,last.u/1000,here[0]<480?-1:1,111));
        }
        if(garden&&last&&stage.guidePoint)pos.copy(stage.guidePoint);
        pos.y+=quiet?.012:.012+.083*bell(age,.02,.186,.216,.461);
        guide.position.copy(pos);guide.scale.setScalar(.677);guide.rotation.y=.236*sin(t*2.6);
      }
    }
    bird.visible=garden;
    if(garden){
      const target=route.at(stage.nextU??u);
      const focus=stage.finished?here:target;
      const p=world(focus,.321);
      const from=age<.65&&impact.point?world(impact.point,.411):p;
      const amount=quiet?1:ramp(age,.173,.683);
      bird.position.copy(from).lerp(p,amount);
      if(!quiet){
        bird.position.y+=.085*sin(6*t)+.11*sin(PI*amount);
        bird.position.x+=.098*cos(3.73*t);
      }
      bird.position.x+=focus[0]<670?.117:-.117;
      bird.rotation.y=.122+.619*sin(t*3.01);
      for(const [k,wing] of bird.userData.wings.entries())wing.rotation.z=signOf(k)*(quiet?.45:.52+.479*sin(t*21.16));
    }
    for(const [i,dot] of ink.entries()){
      const ripple=boat&&wind>.22&&route;
      const a=ripple?wrap(t*1.41+i*.103,1):age-.019*i;
      dot.visible=!!(!quiet&&a>=0&&a<.573&&(impact.point||ripple)&&d.kind!=='draw');
      if(!dot.visible)continue;
      const x=a/.573,s=signOf(i%2);
      const target=ripple?world(route.at(sail-x*.115)):world(impact.point);
      dot.position.copy(target);dot.position.x+=s*(.118+.044*sin(i))*x;
      dot.position.y+=(ripple?.113:.39)*sin(PI*x)+.047;
      dot.position.z+=s*.092*x*cos(i*2.4);
      dot.scale.setScalar(.024*(1-x)+.008);
    }
    partners(f,stage,boat,garden);
  }
  // The scene camera has no yaw. The projected cloth is therefore a
  // rectangle and pointer coordinates come directly from its four corners.
  function focus(stage){
    if(!stage)return false;
    const {width:w,height:h,aspect}=viewport;
    const skinny=aspect<.79,low=h<=480;
    const pitch=skinny?.858:low?.707:.736;
    const padT=(low?57:skinny?118:97),padB=low?65:skinny?171:118;
    const display=max(h*.488,h-padT-padB);
    const bottom=Y*cos(pitch)-(Z+deep/2)*sin(pitch);
    const top=1.739*cos(pitch)-1.126*sin(pitch);
    const height=max((top-bottom+.136)*h/display,(wide+.412)/aspect);
    const mid=(bottom+top)/2-(padB-padT)*height/(2*h);
    fixedShot(X,.72,(.72*cos(pitch)-mid)/sin(pitch),0,pitch,height,0,6.86);
    return true;
  }
  function bounds(){
    const a=world([0,0]).project(camera),b=world([W,H]).project(camera);
    return {x:(a.x+1)*.5*viewport.width,y:(1-a.y)*.5*viewport.height,
      w:(b.x-a.x)*.5*viewport.width,h:(a.y-b.y)*.5*viewport.height};
  }
  function clear(){
    if(guide){clearArtwork(guide);guide=null;figureId=''}
    if(table){table.material.dispose();table.geometry.dispose();table.removeFromParent();paper.tex.dispose();table=paper=null}
    set.visible=false;props.ball.visible=true;
    if(still.mat)still.mat.node.visible=true;
  }
  return {actors,support,deploy,paint,draw,focus,bounds,clear,
    get page(){return still.book?.material},get visible(){return set.visible},
    inspect:()=>({mat:still.mat?.id,book:still.book?.id,playing:set.visible,visibleGift:friend?.visible?token.visible?'boat':'garden':null,
      sprigs:blooms?.filter(b=>b.g.visible).length,boat:skiff?.visible?skiff.position.toArray():null})};
}
