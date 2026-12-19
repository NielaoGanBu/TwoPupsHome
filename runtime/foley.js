// Short, individually licensed sounds. No network, no timer firing background loops.
// The clips are embedded by build.cjs. Decode once after a real player gesture.
function makeFoley(){
  let context,master,meter,decoded=null,prior=null,serial=0,sceneId='',epoch=0;
  const buffers=new Map(),voices=new Set(),last=new Map(),recent=new Map();
  const stats={starts:0,ended:0,peak:0,suppressed:0,errors:[],bySample:{},byKind:{},highestVoices:0};
  const names=Object.keys(AUDIO_BANK);
  const samples=new Float32Array(1024);
  const mixes={
    carpet:[['pad0','pad1','pad2'],.244,.151,1.091],wood:[['wood0','wood1','wood2'],.183,.181,1.117],
    pickup:[['plush0','plush1'],.338,.114,1.26],catch:[['plush0','plush1'],.293,.209,1.057],
    ball:[['bounce0','bounce1'],.312,.15,1.121],clap:[['plush0','plush1'],.245,.372,1.317],
    plate:[['plate','fork1'],.121,.351,.927],fork:[['fork0','fork1'],.14,.534,.975],
    glass:[['glass'],.146,.605,1.005],paper:[['leaf'],.239,.678,1.042],
    latch:[['latch0','latch1'],.14,.136,.892],board:[['latch1','wood2'],.129,.4,1.15],
    draw:[['draw'],.165,.39,1.269],shut:[['shut'],.161,.396,1.237],
    light:[['switch'],.173,.15,1.081],water:[['pour'],.148,2.27,.946]
  };
  function setLevel(){
    if(master)master.gain.setTargetAtTime(state.fx?state.fxVolume:0,context.currentTime,.023);
    if(!state.fx)stop();
  }
  let activated=false;
  // Prepare the decoder during asset loading, but keep output gated behind
  // a real gesture. No sample or audio source starts during preparation.
  function unlock(prepare=false){
    if(!state.fx||!window.AudioContext||document.hidden&&!prepare)return;
    if(!prepare)activated=true;
    try{
      if(!context){
        context=new AudioContext({latencyHint:'interactive'});
        if(prepare)context.suspend().catch(()=>{});
        master=context.createGain();master.gain.value=state.fxVolume;
        meter=context.createAnalyser();meter.fftSize=samples.length;
        master.connect(meter).connect(context.destination);
        decoded=Promise.all(names.map(async key=>{
          const raw=Uint8Array.fromBase64?Uint8Array.fromBase64(AUDIO_BANK[key]):Uint8Array.from(atob(AUDIO_BANK[key]),s=>s.charCodeAt(0));
          const track=await context.decodeAudioData(raw.buffer);
          buffers.set(key,track);
        })).catch(e=>{stats.errors.push(String(e))});
      }
      if(!prepare&&context.state==='suspended')context.resume().catch(()=>{});
    }catch(e){stats.errors.push(String(e))}
  }
  function allowed(){
    return state.fx&&state.fxVolume>0&&!document.hidden&&
      (tour?.playing||(!holdingPanel()&&!state.paused));
  }
  function stop(){
    prior=null;sceneId='';epoch++;
    if(!context)return;
    const now=context.currentTime;
    for(const v of voices){
      v.gain.gain.cancelScheduledValues(now);
      v.gain.gain.setTargetAtTime(0,now,.006);
      try{v.src.stop(now+.031)}catch{}
    }
    voices.clear();last.clear();
  }
  function play(kind,where,level=1,rate=1,preview=false){
    if(!activated||inBackground||!context||!state.fx||document.hidden||(!preview&&!allowed()))return false;
    if(!buffers.size){
      const e=epoch;
      decoded?.then(()=>{if(e===epoch&&buffers.size)play(kind,where,level,rate,preview)});
      return false;
    }
    const now=context.currentTime,[list,gapVolume,wait,speed]=mixes[kind];
    if(context.state!=='running'||now-(last.get(kind)??-9)<wait||voices.size>=4){stats.suppressed++;return false}
    const n=((recent.get(kind)??-1)+1)%list.length,key=list[n];
    const buffer=buffers.get(key);
    if(!buffer)return false;
    recent.set(kind,n);last.set(kind,now);serial++;
    const src=context.createBufferSource(),gain=context.createGain();
    src.buffer=buffer;
    const pan=context.createStereoPanner();
    const relative=where?new V3(where.x,where.y||0,where.z).sub(view.center):new V3();
    const width=max(view.height*viewport.aspect,3);
    pan.pan.value=clamp(relative.dot(view.right)/width*1.34,-.66,.66);
    const distance=preview?1:clamp(1.1-.025*relative.length()-.011*view.height,.42,1);
    src.playbackRate.value=clamp(speed*rate*(1+.058*sin(2.336*serial)),.67,1.479);
    const vol=clamp(gapVolume*level*distance*(.935+.062*cos(5.574*serial)),0,.55);
    gain.gain.value=vol;
    src.connect(gain).connect(pan).connect(master);
    const voice={src,gain};
    voices.add(voice);
    src.onended=()=>{
      stats.ended++;voices.delete(voice);src.disconnect();gain.disconnect();pan.disconnect();
    };
    src.start(now+.002);
    stats.starts++;stats.highestVoices=max(stats.highestVoices,voices.size);
    stats.bySample[key]=(stats.bySample[key]||0)+1;stats.byKind[kind]=(stats.byKind[kind]||0)+1;
    return true;
  }
  function update(f){
    if(!activated||!context)return;
    if(location.hash==='#verify'&&meter){
      meter.getFloatTimeDomainData(samples);
      for(const x of samples)stats.peak=max(stats.peak,abs(x));
    }
    if(!allowed()){
      if(voices.size||prior)stop();
      return;
    }
    const id=(tour?.playing?'memory':manual?'invite':'clock')+'/'+f.day+'/'+(f.c.id||f.c.act);
    if(sceneId&&sceneId!==id)stop();
    sceneId=id;
    const act=f.c.act,ball=f.ball;
    const steps=f.pair.map((p,i)=>characters[i].feet.map((foot,k)=>({
      down:foot.delta<.007,active:p.hop<.015&&p.seat+p.sleep<.05&&(p.move>.24||p.dance?.open>.54),
      position:{x:foot.anchor.x,y:foot.anchor.y,z:foot.anchor.z}
    })));
    const now={steps,round:f.round,u:f.u,actor:f.v.leader,flip:pageTurn(f),bite:[biteBeat(f,0),biteBeat(f,1)],
      ball:ball.y-floorAt(ball.x,ball.z)-ballRadius,
      catch:f.pair.map(p=>p.hit),active:f.active};
    const was=prior;prior=now;
    if(!was||(!manual&&!tour?.playing&&state.speed>4)||f.phase==='restore'||f.phase==='out')return;
    for(const [i,p] of f.pair.entries()){
      for(const [k,foot] of steps[i].entries()){
        const old=was.steps[i][k];
        if(!foot.active||old.down||!foot.down)continue;
        const soft=floorAt(foot.position.x,foot.position.z)>.022;
        const level=p.dance?.open?.44:act==='chase'?.91:.689;
        play(soft?'carpet':'wood',p,level,i?.997:1.078);
      }
    }
    if(f.weight<.17||f.arrival<1)return;
    const crossed=k=>was.round===now.round&&was.u<k&&now.u>=k;
    if(f.missingPass)return;
    if(act==='fetch'){
      if(was.ball>.069&&now.ball<=.069&&ball.bounce)play('ball',ball,.787);
      for(const i of [0,1])if(was.catch[i]<.77&&now.catch[i]>=.77&&!f.pair[i].throwing)play('catch',ball,.81);
      if(crossed(.067))play('pickup',ball,.71);
      if(crossed(.965))play('ball',ball,.55);
    }else if(act==='sniff'&&(crossed(.239)||crossed(.632)))play('pickup',ball,.61);
    else if(act==='paws'&&was.catch[0]<.67&&now.catch[0]>=.67)play('clap',f.pair[0]);
    else if((act==='atlas'||act==='book')&&was.flip<.361&&now.flip>=.361)play('paper',f.pair[0]);
    else if(act==='eat'){
      for(const i of [0,1])if(was.bite[i]<.117&&now.bite[i]>=.117)play('fork',f.pair[i],.786);
    }else if((act==='serve'&&crossed(.721))||(act==='clear'&&crossed(.228))||(act==='clean'&&crossed(.268)))play('plate',f.pair[0]);
    else if(act==='drink'&&crossed(.136)||act==='juice'&&crossed(.511))play('glass',f.pair[0]);
    else if(act==='bread'&&(crossed(.124)||crossed(.203)))play('board',f.pair[0]);
    else if(act==='juice'&&crossed(.182)||['wash','clean','plants','shower'].includes(act)&&crossed(.263))play('water',f.pair[0],act==='shower'?.711:.869);
    else if(act==='cook'&&(crossed(.291)||crossed(.521)))play('fork',f.pair[1],.538,.886);
  }
  function inspect(){
    return {...stats,context:context?.state,ready:buffers.size,expected:names.length,active:voices.size,
      seconds:[...buffers.values()].reduce((n,b)=>n+b.duration,0),on:state.fx,volume:state.fxVolume};
  }
  return {play,stop,unlock,prime:()=>unlock(true),update,setLevel,inspect,decoded:()=>decoded};
}
let foley;
