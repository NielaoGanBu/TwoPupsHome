// Four original scores. Each row is a bar. Zero is a rest. Positive notes
// are MIDI pitch numbers. Doublets swing only on the second side.
const recordShelf=[
  {title:'窗台的三步舞',style:'钢琴 · 拨弦低音',meter:'3/4',bpm:94,n:6,color:'#b85b4b',icon:'flower',
    bars:[
      [72,76,79,0,76,74],[72,0,69,67,64,0],[65,69,72,74,76,77],[76,0,74,0,67,71],
      [72,0,76,79,81,0],[83,81,79,0,76,72],[74,0,71,67,69,71],[72,0,0,0,67,0],
      [69,72,76,81,79,76],[74,0,77,76,74,0],[72,74,76,79,76,0],[71,67,69,71,74,0],
      [77,0,76,72,69,0],[76,79,84,0,83,81],[79,0,77,74,71,74],[72,0,0,0,0,0]],
    bass:[48,45,41,43,48,45,43,48,45,38,40,43,41,45,43,48],minor:[1,5,8,9,10,13]},
  {title:'海盐汽水',style:'摇摆单簧管 · 刷鼓',meter:'4/4',bpm:118,n:8,color:'#378a91',icon:'bubble',
    bars:[
      [0,69,72,73,74,0,0,78],[81,78,76,74,0,69,0,66],[67,0,71,74,0,78,79,78],[76,0,73,69,0,0,0,0],
      [0,66,69,74,78,0,76,74],[71,69,66,0,0,64,66,69],[67,0,69,70,71,74,0,71],[69,0,0,0,0,0,73,76],
      [78,0,0,74,81,78,76,74],[79,0,0,78,76,74,71,0],[76,74,72,71,69,0,66,69],[73,0,76,0,0,0,0,76],
      [79,78,76,74,0,0,67,71],[74,0,78,81,83,0,81,78],[76,74,73,69,0,64,66,69],[74,0,0,0,0,0,0,0]],
    bass:[38,47,43,45,38,47,43,45,47,43,40,45,43,38,45,38],minor:[1,5,8,10]},
  {title:'橘子小巴',style:'尼龙弦 · 沙锤与木鱼',meter:'4/4',bpm:102,n:8,color:'#c4822c',icon:'sun',
    bars:[
      [64,0,69,0,72,71,0,69],[0,67,0,65,67,69,0,0],[62,0,0,65,69,0,72,74],[0,71,0,68,0,64,68,0],
      [69,0,72,76,0,0,72,0],[69,0,67,0,65,64,0,62],[0,65,69,72,0,69,65,0],[68,71,0,0,0,0,64,0],
      [0,72,76,0,79,0,76,74],[0,74,0,71,67,0,74,0],[0,69,72,0,76,0,72,71],[0,69,0,65,64,0,60,0],
      [62,65,69,0,0,72,0,69],[0,67,71,0,74,0,71,0],[68,0,0,64,71,0,68,71],[69,0,0,0,0,0,0,0]],
    bass:[45,41,38,40,45,41,38,40,48,43,45,41,38,43,40,45],minor:[0,2,4,6,10,12,15]},
  {title:'晚安，北极星',style:'玻璃琴 · 暖弦乐',meter:'6/8',bpm:64,n:6,sub:3,color:'#66679b',icon:'stars',
    bars:[
      [79,0,0,83,0,78],[76,0,0,0,74,0],[72,0,0,76,0,79],[81,0,0,78,0,0],
      [74,0,79,83,0,86],[88,0,0,86,0,83],[81,0,78,74,0,69],[71,0,0,0,0,0],
      [72,0,0,74,0,76],[71,0,0,79,0,0],[69,0,71,72,0,76],[78,0,0,74,0,0],
      [79,0,0,76,0,71],[72,0,0,74,0,76],[81,0,0,78,0,74],[79,0,0,0,0,0]],
    bass:[43,40,36,38,43,40,38,43,36,40,45,38,40,36,38,43],minor:[1,5,9,10,12]}
];
function createRecordPlayer(){
  const data=state.turntable={side:clamp(floor(+saved.turntable?.side||0),0,3),
    volume:Number.isFinite(saved.turntable?.volume)?clamp(saved.turntable.volume):.53};
  let ctx,main,fx,hiss,scope,playing=false,audible=false,offset=0,cursor=0,origin=0,timer=0;
  let stats={notes:0,bass:0,drums:0,voices:0,bars:0,peak:0},lastVoice=-1;
  const active=new Set(),trace=new Float32Array(512);
  function open(){
    if(!window.AudioContext)return false;
    try{
      if(!ctx){
        ctx=new AudioContext();
        scope=ctx.createAnalyser();scope.fftSize=512;
        main=ctx.createGain();main.gain.value=0;fx=ctx.createGain();
        main.connect(scope).connect(ctx.destination);fx.connect(ctx.destination);
        hiss=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.314),ctx.sampleRate);
        let seed=167137;const arr=hiss.getChannelData(0);
        for(let i=0;i<arr.length;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;arr[i]=seed/2147483648-1}
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      return true;
    }catch{return false}
  }
  const hz=n=>440*2**((n-69)/12);
  function sound(when,freq,amp,len,type='sine',attack=.005,bend=0,bus=main){
    const s=type==='noise'?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain();
    if(type==='noise'){
      s.buffer=hiss;
      const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=.83;
      s.connect(f).connect(g);
    }else{
      s.type=type;s.frequency.setValueAtTime(freq,when);
      if(bend)s.frequency.exponentialRampToValueAtTime(bend,when+len*.68);
      s.connect(g);
    }
    g.gain.setValueAtTime(.000001,when);
    g.gain.exponentialRampToValueAtTime(amp,when+attack);
    g.gain.exponentialRampToValueAtTime(.00001,when+len);
    g.connect(bus);active.add(s);s.effect=bus===fx;
    s.onended=()=>{active.delete(s);g.disconnect();s.disconnect()};
    s.start(when);s.stop(when+len+.02);
  }
  function mallet(when,pitch,amp,span,partials,attack=.01){
    for(const [ratio,vol,decay=1] of partials)sound(when,hz(pitch)*ratio,vol*amp,span*decay,'sine',attack);
  }
  const timbres=[
    [[1,1],[2.002,.39,.71],[3.01,.12,.36],[4.018,.049,.29]],
    [[1,.87],[3,.249,.92],[5,.074,.78]],
    [[1,.908],[1.996,.49,.73],[3.013,.129,.48],[5.02,.039,.18]],
    [[1,1],[2.01,.268,.819],[3.817,.11,.433],[5.316,.037,.235]]
  ];
  function playStep(when,index){
    const side=data.side,s=recordShelf[side],k=index%s.n,bar=floor(index/s.n)%s.bars.length;
    const pitch=s.bars[bar][k],root=s.bass[bar],minor=s.minor.includes(bar);
    const change=bar>=8,beat=60/s.bpm;
    if(!k)stats.bars++;
    if(pitch){
      stats.notes++;
      const life=beat*[2.07,1.34,1.59,2.71][side];
      mallet(when,pitch,[.105,.11,.084,.078][side]*(k?.941:1.08),life,timbres[side],side===1?.033:.009);
      if(side===2)sound(when,1947,.024,.068,'noise');
      if(change&&side===3&&k===0)mallet(when+beat*.52,pitch-12,.036,1.96,timbres[3]);
    }
    const chord=[root+12,root+(minor?15:16),root+19,root+(minor?22:23)];
    const bass=n=>{mallet(when,n,.093,beat*1.76,[[1,1],[2,.278,.63]]);stats.bass++};
    const drum=(tone,amp,dur,noise=false)=>{sound(when,tone,amp,dur,noise?'noise':'sine',.003,noise?0:tone*.397);stats.drums++};
    if(side===0){
      if(!k)bass(root);
      if(k===2||k===4)for(let j=0;j<3;j++)mallet(when+.016*j,chord[(j+1)%3],k===2?.043:.031,beat*1.145,timbres[0]);
      if(change&&k===5)mallet(when,chord[1]+12,.041,.64,timbres[0]);
    }else if(side===1){
      if(k%2===0)bass([root,root+(minor?3:4),root+7,root+(change?10:7)][k/2]);
      if([2,3,6].includes(k))for(const p of chord.slice(1))sound(when,hz(p),.028,beat*.914,'triangle');
      drum(k%2?6190:2871,k%4===2?.072:.026,k%2?.047:.139,true);
      if(k%4===0)drum(117,.069,.147);
    }else if(side===2){
      if(k===0||k===3||k===6)bass(root+(k===3?7:0));
      if([0,3,5,7].includes(k))for(const [j,n] of chord.slice(0,3).entries())mallet(when+.012*j,n,.027,.59,timbres[2]);
      if([0,3,6].includes(k))drum(plusWood(bar,k),.048,.102);
      drum(5211,k%2?.049:.017,.072,true);
    }else{
      if(!k){
        bass(root);
        chord.slice(0,3).forEach((p,i)=>sound(when+.024*i,hz(p),.04,beat*3.2,'triangle',.294));
      }
      const n=[0,1,2,3,2,1][k];
      mallet(when,chord[n],.032,1.29,timbres[0]);
    }
  }
  function plusWood(bar,k){return k===3?835:bar%2?619:529}
  function planAudio(){
    if(document.hidden||!audible||!playing||state.paused||holdingPanel()||stories?.active){quiet();return}
    if(rug?.singing||current?.duoTune){quiet(false);return}
    const s=recordShelf[data.side],len=60/s.bpm/(s.sub||2),now=ctx.currentTime;
    if(origin+cursor*len<now-.18)cursor=Math.ceil((now-origin)/len);
    while(origin+cursor*len<now+.19){
      const swing=data.side===1&&cursor%2?len*.247:0;
      playStep(max(now+.001,origin+cursor*len+swing),cursor++);
    }
    if(location.hash==='#verify'){
      scope.getFloatTimeDomainData(trace);
      for(const x of trace)stats.peak=max(stats.peak,abs(x));
    }
  }
  function quiet(all=true){
    if(!ctx)return;
    const now=ctx.currentTime;
    if(audible)offset=max(0,now-origin);
    audible=false;
    clearInterval(timer);timer=0;
    main.gain.setTargetAtTime(0,now,.011);
    if(all)fx.gain.setTargetAtTime(0,now,.015);
    for(const s of active)if(all||!s.effect)try{s.stop(now+.041)}catch{}
  }
  function wake(){
    if(!ctx||audible)return;
    audible=true;origin=ctx.currentTime+.023-offset;
    const s=recordShelf[data.side];cursor=Math.ceil(offset*s.bpm*(s.sub||2)/60);
    main.gain.setTargetAtTime(data.volume,ctx.currentTime,.014);
    planAudio();if(audible)timer=setInterval(planAudio,76);
  }
  function play(side=data.side){
    if(!open()){notify('设备暂时无法播放音乐');return}
    quiet(false);offset=0;
    data.side=wrap(side,recordShelf.length);playing=true;
    if(musicEnabled)albumAct('sound');
    stats={...stats,notes:0,bass:0,drums:0,bars:0,peak:0};
    if(manual?.id==='evening.dance'){
      const previous=manual;
      manual=makeJob(current,library.get('evening.dance'),0,state.plays++,previous.base,previous.paused);
      updateInvite();
    }else requestEvent('evening.dance',0,true);
    if(manual?.id==='evening.dance')manual.record=true;
    if(manual?.record){
      const s=recordShelf[data.side];
      for(const c of manual.stages){delete c.rehearsal;c.v.style=data.side;c.v.bpm=s.bpm;c.v.leader=data.side%2}
    }
    state.paused=false;updatePlay();
    wake();save();
    stories?.signal('record.'+data.side);
    if(panel==='vinyl')drawPanel();
  }
  function stop(){
    playing=false;quiet(false);offset=0;
    if(manual?.record)endEvent();
    if(panel==='vinyl')drawPanel();
  }
  function tick(dt,vinyl){
    if(!playing)return;
    if(state.paused||document.hidden||holdingPanel()||stories?.active||rug?.singing||current?.duoTune){
      if(audible)quiet(false);
    }else{
      if(!audible)wake();
      vinyl.rotation.y-=3.47*dt;
    }
  }
  function stitchTone(key,who,volume=1){
    if(!state.fx||!state.fxVolume||inBackground||document.hidden||state.paused||holdingPanel()||
      !Number.isInteger(key)||key<0||key>4||!open())return false;
    const t=ctx.currentTime+.009,pitch=[60,62,64,67,69][key]+(who===0?12:0);
    fx.gain.setTargetAtTime(state.fxVolume,t,.006);
    const strength=.119*volume*(playing?.58:1);
    // Bai plays glass chimes, Jin plucks the short guitar string. Fingertips
    // use a muted wooden note so all three voices can be recognised.
    const source=who===0?[[1,1],[2.01,.31],[3.92,.087]]:who===1?[[1,1],[2,.49],[3,.127]]:[[1,1],[2,.223]];
    for(const [ratio,amp] of source)sound(t,hz(pitch)*ratio,strength*amp,(who===0?1.012:who===1?.66:.47)/sqrt(ratio),'sine',.008,0,fx);
    if(who===1)sound(t,1367,.021,.081,'noise',.003,0,fx);
    stats.stitchNotes=(stats.stitchNotes||0)+1;
    return true;
  }
  function voice(kind,who=0){
    if(!state.fx||!state.fxVolume||inBackground||document.hidden||state.paused||!open())return;
    const now=ctx.currentTime;
    if(kind==='pop'&&now-lastVoice<.147)return;
    lastVoice=now;stats.voices++;
    fx.gain.setTargetAtTime(state.fxVolume,now,.007);
    const yip=(at,root,bend,len,level=.079)=>{
      for(const [ratio,vol] of [[1,1],[2,.426],[3,.281],[4,.076]])
        sound(at,root*ratio,level*vol,len,'sine',.024,bend*ratio,fx);
      sound(at,1724,.041,.111,'noise',.017,0,fx);
    };
    if(kind==='pop')sound(now,523,.056,.098,'sine',.004,1465,fx);
    if(kind==='call'||kind==='reply'){
      const base=who?371:486;yip(now,base,base*1.481,.184);
      if(kind==='call')yip(now+.163,base*1.261,base*.789,.176);
    }
    if(kind==='laugh')for(let j=0;j<5;j++)yip(now+j*.129,768-j*35,549-j*18,.143,.057);
    if(kind==='ring')for(let j=0;j<3;j++)for(const freq of [742,1017])sound(now+.145*j,freq,.058,.316,'sine',.005,0,fx);
    if(kind==='gasp')yip(now,313,862,.32);
    if(kind==='spark')for(let j=0;j<4;j++)sound(now+.099*j,hz(76+j*3),.065,.526,'sine',.009,0,fx);
  }
  function jingle(phrase,value=0){
    if(!state.fx||!state.fxVolume||document.hidden||!open())return;
    const now=ctx.currentTime;
    fx.gain.setTargetAtTime(state.fxVolume,now,.009);
    const hit=(n,when=0,level=.09,length=.501)=>{
      const a=now+when;
      const beat=hz(n);
      for(const [f,v,r] of [[1,1,1],[2.003,.26,.777],[2.996,.069,.614]])
        sound(a,beat*f,level*v,length*r,'sine',.004,0,fx);
      sound(a,beat*.52,level*.376,.094,'triangle',.002,beat*.33,fx);
    };
    if(phrase==='rip'){
      sound(now,1658+value*194,.055,.087,'noise',.003,0,fx);
      hit([60,64,67,72,76][value%5],0,.041,.138);
    }
    if(phrase==='seal'){
      for(let j=0;j<6;j++)sound(now+j*.023,1149+428*j,.167,.093,'noise',.006,0,fx);
      sound(now+.019,153,.166,.368,'sine',.003,77,fx);
      hit(55,0,.101,.303);hit(64,.084,.074,.291);
    }
    if(phrase==='paw'){
      const n=[67,72,76,79,84][value%5];hit(n,0,.134,.519);
      hit(n-12,.049,.062,.276);
    }
    if(phrase==='flip'){
      sound(now,3711,.12,.121,'noise',.006,0,fx);
      sound(now,204,.083,.151,'sine',.006,663,fx);
    }
    if(phrase==='prize'){
      const tune=[[72,79,76,84],[72,79,76,84,86],[72,79,76,84,91,88,84],[72,79,76,84,86,91,95,96]][value];
      const step=[0,.1,.202,.391,.486,.634,.741,.936];
      for(let j=0;j<tune.length;j++)hit(tune[j],step[j],.117-j*.006,j===tune.length-1?1.29:.586);
      for(const k of [0,1,2])sound(now+.383,hz([48,55,64][k]),.049+.006*value,.981,'triangle',.011,0,fx);
      if(value>1)for(let j=0;j<6;j++)hit(91+([0,4,7][j%3]),.643+j*.079,.021,.402);
    }
  }
  function volume(n){
    data.volume=clamp(n/100);save();
    if(audible)main.gain.setTargetAtTime(data.volume,ctx.currentTime,.023);
    $('#recordLevel').textContent=n+'%';
  }
  function recordList(){
    const cur=recordShelf[data.side];
    return '<p class="hint">点唱片播放，两只会跟着节拍跳舞。</p><div class="record-now" style="--side:'+cur.color+'"><i class="'+(playing?'spinning':'')+'">'+icon(cur.icon)+'</i><div><small>'+
      (playing?'正在播放':'已停下')+'　/　0'+(data.side+1)+'</small><strong>'+cur.title+'</strong><small>'+cur.style+'</small></div></div>'+
      '<div class="record-transport">'+button('recordPrev','上一首','left','上一首')+
      button('recordSwitch',playing?'停止播放':'开始播放',playing?'pause':'play',playing?'停止':'播放')+
      button('recordNext','下一首','right','下一首')+'</div><div class="sound-row">'+icon('sound')+
      '<input aria-label="唱片音量" type="range" id="recordVolume" min="0" max="100" value="'+Math.round(data.volume*100)+'"><output id="recordLevel">'+Math.round(data.volume*100)+'%</output></div>'+
      '<div class="record-list">'+recordShelf.map((r,i)=>'<button data-do="recordSide" data-index="'+i+'" aria-pressed="'+(data.side===i)+'"><i style="background:'+r.color+'">'+icon(r.icon)+'</i><span>'+r.title+'</span><small>'+r.meter+'　'+r.bpm+' 拍'+'</small></button>').join('')+'</div>';
  }
  function command(id,btn){
    if(id==='vinyl'){showPanel('vinyl');return true}
    if(id==='recordSide')play(+btn.dataset.index);
    else if(id==='recordPrev')play(data.side-1);
    else if(id==='recordNext')play(data.side+1);
    else if(id==='recordSwitch')playing?stop():play();
    else return false;
    return true;
  }
  return {get playing(){return playing},get side(){return data.side},play,stop,quiet,panel:recordList,volume,tick,voice,stitchTone,jingle,command,
    inspect:()=>({...stats,playing,audible,side:data.side,volume:data.volume,title:recordShelf[data.side].title,
      voicesPlaying:[...active].filter(s=>!s.effect).length,bpm:recordShelf[data.side].bpm})};
}
