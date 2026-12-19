// A turn consists of 3–8 touches, their order and the gaps between them.
// Pup improvisations are read-only: they cannot teach or overwrite a tune.
const pawsSong=(()=>{
  const hues=stitchBook.colors;
  const names=['小白','小金毛'];
  function phrase(notes){
    let at=0;
    return notes.map(([key,delay],i)=>({at:at+=(i?delay:0)*.096,key}));
  }
  function prompt(page,day,lead){
    const was=page.song?.notes;
    if(was)return was.map(a=>a.slice());
    const colors=page.knots.map(s=>s.color),h=page.color,k=page.kind==='boat'?2:1;
    // Quiet Bai opens with a spaced pair. Jin picks up the last colour first
    // and answers it quickly. Actual watering / light choices supply notes.
    const base=[colors[0],colors[1]??(h+k)%5,colors.at(-1),h];
    if(lead)base.reverse();
    if(day>page.day&&day%2===1)base.unshift(base.pop());
    return base.map((key,i)=>[key,i?(lead?[0,3,3,6]:[0,6,4,7])[i]:0]);
  }
  function begin(page,db,day){
    const pending=db.take?.page===page.id?db.take:null;
    const lead=pending?.lead??(page.song?(page.song.lead^+(day>page.song.day)):+(page.kind==='garden'));
    return {page:page.id,lead,notes:pending?.notes.map(q=>q.slice())||[],last:-100,
      prompt:prompt(page,day,lead),started:false,queue:[],active:null,answerAt:-1,step:0,mode:'ask',serial:0,calls:0};
  }
  function saveTake(s,db){
    db.take=s.notes.length?{page:s.page,lead:s.lead,notes:s.notes.map(n=>n.slice())}:null;
  }
  function play(s,t,notes,lead,mode='reply'){
    s.mode=mode;s.queue=phrase(notes).map((a,i)=>({...a,at:t+.072+a.at,who:lead,answer:i}));
    if(mode==='reply'){
      // One dog gives the player's phrase verbatim. Its companion returns
      // the last two pitches in the opposite register.
      const t0=s.queue.at(-1).at;
      for(const [i,[key]] of notes.slice(-2).reverse().entries())s.queue.push({at:t0+.45+i*.369,key,who:1-lead,answer:notes.length+i});
    }
    s.answerAt=-1;s.serial++;
  }
  function emit(stage,who,key,mode){
    const s=stage.music,at=stage.t;
    s.active={who,key,at,mode};s.calls++;
    stage.writer=who===2?s.lead:who;
    const pt=stage.keys[key];
    stage.impact={at,point:pt};stage.hover=null;
    records.stitchTone(key,who,who===2?1:.887);
  }
  function tap(stage,key){
    const s=stage.music;
    if(s.notes.length>=8||!Number.isInteger(key)||key<0||key>4)return;
    s.queue.length=0;s.mode='record';s.started=true;
    const gap=clamp(Math.round((stage.t-s.last)/.096),2,12);
    s.notes.push([key,s.notes.length?gap:0]);s.last=stage.t;
    s.answerAt=s.notes.length>=3?stage.t+(s.notes.length===8?.367:1.39):-1;
    emit(stage,2,key,'record');
  }
  function advance(stage){
    const s=stage.music,t=stage.t;
    if(!s.started&&stage.opened&&t>1.021){
      s.started=true;play(s,t,s.notes.length?s.notes:s.prompt,s.lead,s.notes.length?'reply':'ask');
    }
    if(s.answerAt>=0&&t>=s.answerAt)play(s,t,s.notes,s.lead);
    while(s.queue.length&&t>=s.queue[0].at){
      const {who,key}=s.queue.shift();emit(stage,who,key,s.mode);
    }
    if(!s.queue.length&&s.active&&t-s.active.at>.573)s.mode=s.notes.length?'record':'ask';
  }
  const keys=[[118,298],[297,188],[480,316],[663,188],[842,298]];
  function decorate(g,stage){
    const s=stage.music;
    g.save();
    g.fillStyle='#fffcde96';g.beginPath();g.roundRect(38,40,884,460,29);g.fill();
    g.strokeStyle='#9c6644';g.lineWidth=3;g.setLineDash([8,10]);
    g.beginPath();g.moveTo(...keys[0]);for(let j=1;j<5;j++)g.lineTo(...keys[j]);g.stroke();
    g.setLineDash([]);
    for(const [i,[x,y]] of keys.entries()){
      g.beginPath();g.ellipse(x,y,78,84,0,0,TAU);g.fillStyle='#fff8de';g.fill();
      g.lineWidth=5;g.strokeStyle=hues[i];g.stroke();
      g.beginPath();g.ellipse(x,y,66,71,0,0,TAU);g.setLineDash([3,10]);g.lineWidth=3;g.stroke();g.setLineDash([]);
      g.font='bold 33px "Trebuchet MS"';g.textAlign='center';g.fillStyle='#633c2b';g.fillText(String(i+1),x,y+122);
    }
    g.restore();
  }
  function reshape(f,s){
    const active=s.music.active;
    if(!active)return;
    f.taps={...active,age:s.t-active.at};
    for(const [i,p] of f.pair.entries()){
      const m=p.mime;
      if(!m)continue;
      const played=active.who===i,listen=active.who===2?i===s.music.lead:!played;
      const t=s.t-active.at-(played?0:listen?.099:.216);
      const accent=bell(t,0,.074,.141,.393),w=listen?.69:1;
      const sign=signOf(i);
      m.arms[+((active.key===2?1-i:active.key>2))]-=(i?1.029:.781)*w*accent;
      m.bob+=(i?.059:.027)*w*accent;m.tilt+=sign*.171*accent;
      m.ear+=w*(i?.319:.173)*accent;m.jaw+=(i?.397:.557)*w*accent;
      m.nod+=.109*sin(t*17)*accent;
      m.yaw=mix(m.yaw,(active.key-2)*.196,accent);
      p.feeling.cheer=max(p.feeling.cheer,accent*w);
      p.feeling.lookX=(active.key-2)*.44;p.feeling.blow=0;
    }
  }
  function variation(page,day,round){
    const {lead,notes}=page.song,player=lead^+(day>page.song.day)^(round%2);
    const seq=phrase(notes),end=seq.at(-1).at;
    const gap=player?.373:.589;
    const echo=notes.slice(-3).map(n=>n[0]);
    if(player===1)echo.reverse();
    const events=seq.map(n=>({...n,who:player}));
    for(const [i,key] of echo.entries())events.push({key,at:end+.502+gap*i,who:player^1});
    return {events,period:events.at(-1).at+.866,player};
  }
  function live(page,f,previous,enabled,dance=false){
    if(!page?.song||f.c.act!=='concert'&&!dance||f.arrival!==1||f.phase&&f.phase!=='play'||!enabled)return null;
    const stamp=page.id+'/'+f.day+'/'+f.c.id+'/'+f.round;
    const score=previous?.stamp===stamp?previous.score:variation(page,f.day,f.round);
    const {events,period,player}=score;
    const t=max(0,f.active-.431),bar=floor(t/period),time=t%period;
    const i=events.findLastIndex(n=>n.at<=time);
    const event=events[max(0,i)],age=time-event.at;
    const syllable=stamp+'/'+bar+'/'+i;
    // The next note can arrive before the previous arm has come down.
    // End each impulse inside its own note gap, without cutting the tilt.
    const span=min(.417,(events[i+1]?.at??period)-event.at),beat=clamp(age/span);
    const pressure=bell(beat,0,.293,.379,1);
    const strength=ramp(f.active,.214,.656)*f.weight*(f.phraseWeight??1);
    const pressed=pressure*strength;
    const tone=previous?.stamp===stamp&&previous.syllable!==syllable&&previous.t<t&&t-previous.t<.27||
      previous?.waiting&&f.active>=.431&&t<.27;
    if(tone&&f.active>=.431&&!state.paused&&!holdingPanel()&&!inBackground&&
       (manual?state.playSpeed:state.speed)<=2)records.stitchTone(event.key,event.who,.688);
    if(!dance)for(const [j,p] of f.pair.entries()){
      const front=j===event.who;
      const k=front?pressed:bell(beat,.149,.423,.542,1)*.58*strength;
      const m=p.mime={...(p.mime||{}),opacity:f.weight};
      m.nod=(front?-.119:.137)*k;m.tilt=signOf(j)*.138*k;
      m.ear=(j?.242:.126)*k;m.bob=k*(j?.056:.024);m.jaw=.328*k;
      p.feeling={intent:strength,lookX:-signOf(j)*.713,lookY:.039,cheer:k,smile:.421+.565*k};
    }
    return {stamp,score,syllable,t,waiting:f.active<.431,age,event,player,pressed,workName:previous?.stamp===stamp?previous.workName:undefined};
  }
  return {names,begin,keys,tap,advance,saveTake,play,decorate,reshape,variation,live};
})();
