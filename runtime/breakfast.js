// The board, two pieces of bread, press and glasses come from the GLB.
// A transfer is the path of a physical prop for both sets of paws.
function breakfastActions(){
  const get=n=>home.getObjectByName('Cut_'+n);
  const slices=[get('Slice0'),get('Slice1')],cups=[get('Juice0'),get('Juice1')],lever=get('PressArm');
  const base=new Map([...slices,...cups].map(o=>[o,o.position.clone()]));
  const crumbs=Array.from({length:9},()=>oval(scene,0xe8a45e,0,0,0,.021,.016,.023));
  const juice=Array.from({length:7},()=>oval(scene,0xffad30,0,0,0,.014,.029,.014));
  const spreader=group(scene);
  cube(spreader,0xae633b,0,0,-.093,.055,.049,.233);
  oval(spreader,0xe3b46b,0,0,.108,.06,.019,.143);
  oval(spreader,0xd5462b,.004,.016,.152,.057,.027,.086);
  const [bx,bz]=K.pastry,[cx,cz]=K.bar;
  let prev='';
  function reset(){
    for(const [o,p] of base){
      o.position.copy(p);o.rotation.set(0,0,0);o.scale.setScalar(1);
    }
    lever.rotation.x=0;
    for(const o of [...crumbs,...juice,spreader])o.visible=false;
  }
  reset();
  return f=>{
    const {c,u,pair,weight:w}=f,act=c.act,active=act==='juice'||act==='bread';
    if(!active&&!prev)return;
    reset();prev=active?act:'';
    if(!active||!w)return;
    if(act==='bread'){
      const leader=f.v.leader,guest=1-leader;
      const give=ramp(u,.178,.407),take=ramp(u,.414,.61),pass=bell(u,.233,.408,.45,.639);
      const cut=bell(u,.025,.079,.156,.209)*w;
      const chef=characters[leader],mixK=leader?1:0;
      const spread=new V3(bx+.139*signOf(leader)+.123*sin(f.active*6.18),1.274+.051*cos(f.active*5.12),bz+.377);
      aimPaw(chef,mixK,spread,cut);
      spreader.visible=cut>.006;spreader.scale.setScalar(cut);
      spreader.position.copy(chef.paw[mixK]);
      spreader.rotation.set(.455,PI+.51*sin(f.active*6.18),-.064,'YXZ');
      for(let n=0;n<2;n++){
        const receiver=n?leader:guest,slice=slices[n];
        const dog=characters[receiver],s=signOf(receiver);
        const bite=bell(u,n?.601:.471,n?.738:.607,n?.826:.723,n?.882:.808);
        const reach=n?ramp(u,.417,.672):give;
        const start=base.get(slice);
        const first=new V3(bx+.312*signOf(leader),1.183,bz+.679);
        const offer=new V3(bx,1.124+.036*pass,bz+.721);
        const palm=new V3(bx+s*.412,1.092+.027*sin(f.active*4),bz+.725);
        const lips=dog.bones.Head.localToWorld(new V3(-.094*s,-.121,.535));
        const dest=start.clone().lerp(first,ramp(reach,0,.67));
        dest.lerp(offer,ramp(reach,.419,1));dest.lerp(palm,n?reach:take);
        dest.lerp(lips,bite);
        dest.y+=.066*sin(PI*reach);
        const eat=n?ramp(u,.722,.898):ramp(u,.599,.791);
        const replenish=ramp(u,.906,.997);
        slice.position.copy(start).lerp(dest,w*(1-replenish));
        slice.rotation.set(.233*reach,.216*s*reach,1.284*reach-.197*s*bite);
        slice.scale.setScalar(max(.001,1-w*eat*(1-replenish)));
        if(!n)aimPaw(chef,mixK,dest.clone().add(new V3(signOf(leader)*.114,-.079,.007)),bell(u,.125,.248,.428,.552)*w);
        aimPaw(dog,receiver,dest.clone().add(new V3(s*.098,-.116,-.028)),
          (n?bell(u,.522,.611,.803,.901):bell(u,.31,.403,.727,.818))*w);
        for(let j=n;j<crumbs.length;j+=2){
          const t=clamp((u-(n?.765:.617)-j*.003)/.093);
          crumbs[j].visible=t>0&&t<1;
          crumbs[j].position.copy(lips).add(new V3(.119*sin(j*3.41)*t,-.524*t*t,.091*cos(j)*t));
          crumbs[j].scale.setScalar(.018*sin(t*PI));
        }
      }
    }else{
      const push=bell(u,.068,.169,.207,.251)+bell(u,.249,.293,.328,.391);
      const press=bell(u,.008,.082,.331,.408)*w;
      lever.rotation.x=.252*push*w;
      const grip=lever.localToWorld(new V3(0,0,.707));
      aimPaw(characters[1],0,grip,press);
      for(let i=0;i<juice.length;i++){
        const d=juice[i],k=wrap(i*.231+f.active*1.69,1);
        d.visible=push>.392;
        d.position.set(cx+.794+.103*cos(2.393*i),1.472+.219*sin(PI*k),cz+.091+.103*sin(i*2.393));
        d.scale.setScalar(.02*push*sin(PI*k));
      }
      for(const [i,cup] of cups.entries()){
        const dog=characters[i],s=signOf(i),p=base.get(cup);
        const lift=bell(u,i?.357:.279,i?.476:.421,.864,.981);
        const clink=bell(u,.418,.508,.554,.649);
        const sip=bell(u,i?.6:.551,i?.721:.671,.818,.932);
        const target=new V3(cx-.076+s*.344,1.276,cz+.456);
        target.lerp(new V3(cx-.076+s*.138,1.338,cz+.455),clink);
        target.lerp(dog.bones.Head.localToWorld(new V3(-.103*s,-.467,.561)),sip);
        cup.position.copy(p).lerp(target,lift*w);
        cup.rotation.x=.067*sip*w;
        const k=i?1:0;
        aimPaw(dog,k,cup.localToWorld(new V3(.079*s,.128,.096)),lift*w);
        aimPaw(dog,1-k,cup.localToWorld(new V3(-s*.089,.135,.081)),sip*w*.866);
      }
    }
  };
}
