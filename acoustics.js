// The replay button is also the opt-in for a quiet acoustic phrase. No external samples.
function concertSound(){
  let ctx,bus,noise,lastBeat=-1;
  const tune=[52,59,64,68,57,64,69,66,50,57,62,66,55,59,64,62];
  function start(){
    try{
      if(!ctx){
        ctx=new AudioContext();
        bus=ctx.createGain();bus.connect(ctx.destination);
        noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*.072),ctx.sampleRate);
        const data=noise.getChannelData(0);
        let seed=1913;
        for(let i=0;i<data.length;i++){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          data[i]=(seed/2147483648-1)*(1-i/data.length)**2;
        }
      }
      ctx.resume();bus.gain.setTargetAtTime(.63,ctx.currentTime,.021);
    }catch{}
  }
  function stop(){
    lastBeat=-1;
    if(bus)bus.gain.setTargetAtTime(0,ctx.currentTime,.033);
  }
  function play(t){
    if(!bus||ctx.state!=='running')return;
    const beat=floor(t*11.742/PI);
    if(beat===lastBeat)return;
    lastBeat=beat;
    const when=ctx.currentTime+.006;
    const hz=440*2**((tune[beat%tune.length]-69)/12);
    for(let i=0;i<4;i++){
      const os=ctx.createOscillator(),g=ctx.createGain();
      const start=when+.008*i;
      os.frequency.setValueAtTime(hz*[1,2,3.006,4.019][i],start);
      g.gain.setValueAtTime(.0001,start);
      g.gain.exponentialRampToValueAtTime([.068,.039,.012,.006][i],start+.008);
      g.gain.exponentialRampToValueAtTime(.00003,start+.99/(1+i*.411));
      os.connect(g).connect(bus);os.start(start);os.stop(start+1.024);
    }
    const shake=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain();
    shake.buffer=noise;shake.playbackRate.value=1+beat%2*.23;
    filter.type='bandpass';filter.frequency.value=5320;
    level.gain.value=beat%2?.045:.031;shake.connect(filter).connect(level).connect(bus);
    shake.start(when+.045);
  }
  return {start,stop,play};
}
