// A turn chosen by the player has two stages. It first lives on one
// invitation. Only a visibly completed phrase becomes part of the family
// routine. Scores, record sides and the library's four stock variants survive.
function makeRehearsal(db){
  const moves=db.moves,style=['牵爪转圈','牵爪折返','并肩点步','轮流旋转'];
  const names=['小白','小金毛'];
  const melody=()=>db.pages.find(p=>p.id===db.play)?.song;
  const count=c=>max(1,Math.round((c.length-c.enter)/phrases.dance));
  function apply(c,day,personal=false){
    if(c.act!=='dance'||!moves.length&&!(personal&&melody()))return;
    const song=melody();
    const length=personal?count(c):min(count(c),moves.length);
    const turns=Array.from({length},(_,index)=>{
      const saved=moves[index],reply=saved&&!personal&&day>saved.day;
      const leader=saved?saved.who^(reply?1:0):song.lead^(index&1);
      const key=song?.notes?.[index%song.notes.length]?.[0]??0;
      const side=saved?saved.side:key%2?1:-1;
      return {style:saved?.step??(key%4),leader,side,student:!!reply,kept:!!saved,personal};
    });
    c.rehearsal=turns;
  }
  function calendar(cues){
    for(const c of cues)if(c.id==='evening.dance'||c.id==='favorite.dance'){
      delete c.rehearsal;apply(c,state.day);
    }
  }
  function prepare(job){
    if(job.def?.act!=='dance'||job.record)return;
    for(const c of job.stages)if(!c.rehearsal)apply(c,state.day,!!job.songDance);
  }
  function start(){
    if(!db.play)return;
    showPanel('');
    if(records.playing)records.stop();
    if(manual?.def?.act==='dance'&&manual.t<manual.playEnd){
      // Do not change foot targets under planted paws mid-turn.
      manual.songDance=true;extendEvent();prepare(manual);
      for(const c of manual.stages)if(c.at>manual.t)apply(c,state.day,true);
    }else{
      if(!requestEvent('evening.dance',0,true))return;
      manual.songDance=true;
      for(const c of manual.stages)apply(c,state.day,true);
    }
    notify('点小白或小金毛，让它领下一段');
  }
  function coaching(j){
    return j?.def?.act==='dance'&&!j.record&&j.t<j.playEnd;
  }
  function queue(j){
    if(!coaching(j))return;
    for(const c of j.stages){
      const n=count(c),span=(c.length-c.enter)/n,start=c.at+c.enter;
      if(j.t>=start+n*span-.002)continue;
      const k=j.t<start-.023?0:floor(max(0,j.t-start)/span)+1;
      if(k<n)return {c,k,span,at:start+k*span};
    }
  }
  function touch(which){
    if(!coaching(manual)||which!==0&&which!==1||state.paused||panel||inBackground)return false;
    const turn=queue(manual);
    if(!turn){notify('最后一步啦，想领舞就点「再玩一轮」');return true}
    const {c,k,span,at}=turn;
    const old=c.rehearsal?.[k],same=old?.taught&&old.leader===which;
    const step=which?(same&&old.style===3?0:3):(same&&old.style===2?1:2);
    const side=which?1:-1;
    c.rehearsal??=[];
    c.rehearsal[k]={leader:which,side,style:step,taught:true,at,span,seen:0,settled:false,spans:[]};
    records.voice('call',which);lastInvite='';updateInvite();
    notify(names[which]+'领下一段 · '+style[step]+'，再点换步');
    return true;
  }
  function witness(j,t,amount){
    if(!coaching(j)||j!==manual)return;
    for(const c of j.stages){
      if(!c.rehearsal)continue;
      for(const h of c.rehearsal){
        if(!h?.taught||h.settled)continue;
        const end=h.at+h.span;
        const covered=max(0,min(t+amount,end)-max(t,h.at));
        if(!covered)continue;
        markViewing(h,(t-h.at)/h.span,(t+amount-h.at)/h.span);
        if(t+amount>=end-1e-6&&h.seen>=.90){
          h.settled=true;
          const item={day:state.day,who:h.leader,step:h.style,side:h.side};
          // Keep the latest four, without growing history during observation.
          moves.push(item);if(moves.length>4)moves.shift();
          save();notify(names[h.leader]+'记住了'+style[h.style]+' · 晚上再跳给你看');
        }
      }
    }
  }
  function label(f){
    if(f.c.act!=='dance'||f.arrival!==1||f.phase==='out'||f.phase==='restore'||manual?.record)return;
    const v=f.v,who=names[v.leader];
    if(v.taught||v.kept||v.personal){
      return who+(v.student?'学会了':'领舞')+' · '+style[v.style];
    }
  }
  function hint(j){
    if(!coaching(j)||state.paused)return;
    const q=queue(j);if(!q)return;
    const next=q.c.rehearsal?.[q.k];
    return next?.taught?'下段 · '+names[next.leader]:'点一只领舞';
  }
  function releaseMemory(){
    if(!moves.length)return;
    moves.length=0;save();
    for(const c of plan)if(c.rehearsal&&c.id!==current.c.id)delete c.rehearsal;
    if(panel)drawPanel();
    notify('留住小曲，下一支舞由它们自己选');
  }
  function log(){
    if(!moves.length)return '';
    return '<div class="step-line"><p><b>一起编的舞</b><small>'+
     moves.map(d=>names[d.who]+' · '+style[d.step]).join('　')+'</small></p>'+
     button('freeSteps','让两只自己选下支舞','restore','自由跳')+'</div>';
  }
  return {calendar,prepare,start,touch,witness,label,hint,log,releaseMemory};
}
