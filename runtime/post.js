function createPost(){
  const api=window.PupHome.v1,old=saved.post||{};
  const natural=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const db=state.post={version:1,fast:!!old.fast,pending:null,serial:natural(old.serial),opened:natural(old.opened),stars:natural(old.stars),marks:natural(old.marks)%3,
    hello:!!old.hello,totals:prizeSets.map((_,i)=>natural(old.totals?.[i])),
    packs:prizeSets.map((_,i)=>natural(old.packs?.[i])),
    daily:{},log:[],draws:[],sources:{},completed:natural(old.completed)};
  const clean=s=>String(s??'').slice(0,49).replace(/[<>&"']/g,'');
  for(const r of Array.isArray(old.log)?old.log.slice(0,32):[]){
    if(!r||!Number.isInteger(r.day))continue;
    db.log.push({day:r.day,from:clean(r.from),what:clean(r.what),seen:clamp(+r.seen||0),type:clean(r.type)});
  }
  for(const q of Array.isArray(old.draws)?old.draws.slice(0,40):[]){
    if(!prizesById.has(q?.id))continue;
    db.draws.push({id:q.id,day:natural(q.day),side:clamp(natural(q.side),0,4),duplicate:!!q.duplicate,exchanged:!!q.exchanged});
  }
  if(old.pending?.serial===db.serial&&prizesById.has(old.pending?.id)&&!old.pending.exchanged&&db.draws[0]?.id===old.pending.id){
    db.pending={...db.draws[0],serial:db.serial,bonus:clamp(natural(old.pending.bonus),1,5)};
  }
  for(const [key,v] of Object.entries(old.sources||{}))if(/^([a-z.]+)$/.test(key))db.sources[key]=natural(v);
  // Only natural slots can be visited after a reload. Manual receipts die with
  // their session, while the awarded packs remain in the same atomic save.
  for(const [key,r] of Object.entries(old.daily||{})){
    if(!/^d[0-9]+\.[A-Za-z0-9.]+$/.test(key)||!r)continue;
    const target={spans:[],seen:0,paid:natural(r.paid),done:!!r.done};
    for(const range of Array.isArray(r.spans)?r.spans:[]){
      if(Array.isArray(range)&&range.length===2&&range.every(Number.isFinite))markViewing(target,...range);
    }
    db.daily[key]=target;
  }
  let sample=null,latest=null,previousLabel='',result=null,artCheck=0,sight=0,previousFrameId='',revision=-1;
  const badge=document.createElement('span');badge.id='post-number';control('mail').append(badge);
  const meter=document.createElement('span');meter.id='seen-bar';meter.hidden=true;meter.innerHTML='<i></i>';
  $('#moment .now').append(meter);
  const meterFill=meter.firstElementChild,witness=$('#witness');
  function count(){return db.packs.reduce((a,b)=>a+b,0)}
  function badgeText(){
    const n=count(),text=String(min(n,99))+(n>99?'+':'');
    if(text===previousLabel)return;
    previousLabel=text;badge.textContent=text;badge.hidden=!n;
    control('mail').setAttribute('aria-label','开包与图鉴 · '+n+' 个待开卡包');
    if(db.hello)$('#quick [data-do=pet] span').textContent='摸摸';
  }
  function record(what,from,seen,type){
    db.log.unshift({day:state.day,what,from,seen,type});
    db.log.length=min(db.log.length,32);
  }
  function present(rank,from,seen,source){
    const pack=prizeSets[rank];
    db.packs[rank]++;db.totals[rank]++;
    db.sources[source]=(db.sources[source]||0)+1;
    record(pack.name,from,seen,source);
    badgeText();save();
    if(!stories?.active&&!roomActions.holding)notify('收到'+pack.name+'　·　'+from);
  }
  function hello(from,seen=0){
    if(db.hello)return false;
    db.hello=true;present(0,from,seen,'first');return true;
  }
  function stamp(from,seen){
    if(++db.marks===3){
      db.marks=0;present(0,from+' · 三枚邮戳',seen,'stamps');
    }else{
      record('邮戳 '+db.marks+' / 3',from,seen,'stamp');save();
    }
  }
  function classification(job,f){
    if(job?.film)return 4;
    if(job?.project)return job.project.projects[0].duet?4:3;
    if(job?.destination)return job.destination==='lawn'?2:3;
    if(job?.visit)return 3;
    if(job?.live)return ['foam','glider'].includes(job.live.kind)||!includesPoint(ROOM.floor,job.live.goal)?2:1;
    if(['plants','atlas'].includes(f.c.act))return 2;
    return job||['dance','flower','paws','fetch','chase','hug','concert','share'].includes(f.c.act)?1:0;
  }
  function entry(f,j=manual){
    if(!f||j?.quilt||j?.id==='resume'||f.phase==='restore'||f.phase==='return'||j&&j.t>=j.playEnd)return;
    const rate=j?(j.film?1:state.playSpeed):state.speed;
    const real=j?.live;
    let from=f.elapsed,length=f.length,name=j?.title||f.c.title,arrived=f.arrival===1;
    let id=j?'m'+j.serial+'.'+j.id:'d'+f.day+'.'+f.c.id,pass=0;
    if(j?.film){
      length=j.playEnd-j.release;from=j.t-j.release;arrived=j.t>=j.release;
    }else if(real){
      if(real.phase!=='exchange')return;
      from=real.linger;length=real.seconds;arrived=true;
    }else if(j){
      if(f.phase!=='play')return;
      const m=j.stages.indexOf(f.c);if(m<0)return;
      const k=eventSteps(j.def).length;
      pass=floor(m/k);id+='.'+pass;
      const start=pass*k;
      const total=(n,p)=>n+p.seconds;
      from=j.stages.slice(start,m).reduce(total,0)+f.elapsed;
      length=j.stages.slice(start,start+k).reduce(total,0);
    }
    if(!arrived||!Number.isFinite(from+length)||length<=0)return;
    const bucket=j?(j.sight??={}):db.daily;
    const book=bucket[id]??={spans:[],seen:0,paid:0,done:false};
    return {id,j,rate,from,length,name,pass,book,rank:classification(j,f),minute:state.minute,day:state.day,t:j?.t};
  }
  function inPicture(f){
    const eyes=new V3(),raycast=new THREE.Raycaster();
    const blockers=home.children.filter(o=>o.visible&&!['Bai','Jin','Toy_Ball'].includes(o.name)&&!floorNames.has(o.name));
    const add=extras.pickables().concat(studio.pickables());
    const planeCheck=stories.filming;
    let visible=0;
    for(const [i,p] of f.pair.entries()){
      eyes.set(p.x,p.y+(p.sleep>.5?.161:1.059),p.z-(p.sleep>.5?.39:0));
      const uv=eyes.clone().project(camera);
      if(abs(uv.x)>.999||abs(uv.y)>.992||uv.z>1||uv.z< -1)continue;
      if(planeCheck){visible|=1<<i;continue}
      raycast.set(eyes,view.eye);raycast.near=.017;raycast.far=max(.018,view.distance-.161);
      const hidden=raycast.intersectObjects(blockers.concat(add),true)
        .some(h=>h.object.isMesh&&visibleMesh(h.object)&&!h.object.material.transparent&&!reveal.clipped?.(h));
      if(!hidden)visible|=1<<i;
    }
    return visible;
  }
  function clear(){
    sample=null;previousFrameId='';artCheck=0;
  }
  function allowed(){
    return !inBackground&&!desktopClosing&&!document.hidden&&!state.paused&&!holdingPanel()&&
      !roomActions.mapping&&!roomActions.placing;
  }
  function frame(f,force=false){
    const q=!tour.playing?entry(f):null;
    if(!q){
      sample=null;meter.hidden=witness.hidden=true;
      if(!tour.playing&&!manual?.film)latest=null;
      return;
    }
    latest=q;
    const value=q.book.done?1:q.book.seen;
    meter.hidden=witness.hidden=false;
    const label=Math.floor(value*100);
    if(meter.dataset.value!==String(label)){
      meter.dataset.value=label;meterFill.style.transform='scaleX('+value.toFixed(4)+')';
      meter.title='已看 '+label+'%';witness.textContent=meter.title;
    }
    if(!allowed()||q.rate>2||q.book.done){sample=null;return}
    // Geometry is probed only when the subject changes or at 4 Hz. The camera
    // frustum is also checked on every rendered frame to catch a sudden pan.
    if(previousFrameId!==q.id||artCheck<=0||force||revision!==roomExposure.revision){
      sight=inPicture(f);artCheck=.247;previousFrameId=q.id;revision=roomExposure.revision;
    }
    const screen=sight&&f.pair.some((p,i)=>{
      if(!(sight&(1<<i)))return false;
      const n=new V3(p.x,p.y+(p.sleep>.5?.161:1.059),p.z-(p.sleep>.5?.39:0)).project(camera);
      return abs(n.x)<.999&&abs(n.y)<.992&&abs(n.z)<=1&&!roomExposure.obscures(n);
    });
    sample=screen?q:null;
  }
  function advance(dt){
    artCheck-=dt;
    const q=sample;sample=null;
    if(!q||!allowed()||q.j!==manual||q.t!==manual?.t||q.day!==state.day||q.minute!==state.minute||q.book.done)return;
    if(q.rate!==(manual?(manual.film?1:state.playSpeed):state.speed))return;
    const b=q.book;
    const prev=b.seen,amount=min(.12,max(0,dt))*q.rate;
    markViewing(b,q.from/q.length,(q.from+amount)/q.length);
    if(q.j?.def?.act==='dance')rug?.dance.witness(q.j,q.t,amount);
    // Only a substantially witnessed first phrase counts as a preference.
    // Use the same unique spans as mail; reopening a panel cannot fill holes.
    const favorite=q.j?.def?.act;
    if(q.j&&!q.j.learned&&['dance','hug','fetch'].includes(favorite)){
      const n=max(1,Math.round(q.length/(phrases[favorite]||9)));
      const span=q.j.live?min(3.8,q.length*.5):q.length/n;
      if(q.from<=span+1e-6&&q.from+amount>=span-1e-6){
        q.j.learned=true;
        const portion=b.spans.reduce((sum,[a,z])=>sum+max(0,min(z*q.length,span)-a*q.length),0);
        if(portion>=span*.9)rememberGame(favorite,state.day);
      }
    }
    if(q.j&&!q.j.project?.automatic&&!q.j.autoVisit&&!b.action){
      b.attention=(b.attention||0)+(b.seen-prev)*q.length/q.rate;
      if(b.attention>=1.93){
        b.action=true;
        if(!hello('第一次陪玩 · '+q.name,b.seen))stamp('主动陪玩 · '+q.name,b.seen);
      }
    }
    for(const [k,cut] of [.25,.6].entries()){
      if(b.seen>=cut&&b.paid<=k){b.paid=k+1;stamp(q.name+' · 目击 '+Math.round(cut*100)+'%',b.seen)}
    }
    // The last displayed interval must cover the end of the event.
    if(b.seen>=.9&&q.from+amount>=q.length-1e-6){
      b.done=true;db.completed++;
      present(q.rank,'看完「'+q.name+'」',b.seen,q.j?.film?'film':q.j?.project?'studio':q.j?.destination?'room':
        q.j?.live?'toy':q.j?.visit?'friend':q.j?'invitation':'day');
    }
  }
  function useItem(item){
    if(!api.inventory.count(item.id))return;
    if(item.kind==='wearable')desk.tryItem(item);
    else outings.use(item);
  }
  function collect(item,side,exchange=false){
    const duplicate=api.inventory.count(item.id)>0;
    const spent=exchange?exchangeCost[item.rank]:0;
    if(exchange&&(duplicate||db.stars<spent))return;
    if(db.pending||!exchange&&!(db.packs[side]>0))return;
    const seq=db.serial+1,receipt='home.pack.'+seq;
    const bonus=exchange?0:1+(duplicate?item.rank+1:0);
    const history={id:item.id,day:state.day,side,duplicate,exchanged:exchange};
    const savedDraws=db.draws.slice();
    // A v1 grant persists the pack debit and the inventory in a single snapshot.
    db.serial=seq;db.stars+=bonus-spent;
    if(!exchange){db.packs[side]--;db.opened++}
    db.draws.unshift(history);db.draws.length=min(40,db.draws.length);
    if(!exchange)db.pending={...history,serial:seq,bonus};
    try{
      if(!duplicate){
        const gift=api.rewards.grant({version:1,receipt,items:[{id:item.id,qty:item.kind==='wearable'?2:1}]});
        if(!gift.accepted)throw Error('同一封信已经拆过');
      }
    }catch(err){
      db.serial--;db.stars-=bonus-spent;db.draws=savedDraws;db.pending=null;
      if(!exchange){db.packs[side]++;db.opened--}
      notify('本次未扣除卡包 · '+err.message);return;
    }
    result={...history,item,bonus,spent,receipt};
    badgeText();save();
    if(exchange){foley.play('paper',null,.86,1.047,true);chime(item.rank>1?[523,659,784,1047]:[587,784])}
    return result;
  }
  function unpack(side){
    if(!prizeSets[side]||!db.packs[side])return;
    return collect(pullTicket(prizeSets[side],fairTicket()),side);
  }
  function exchange(id){
    const item=prizesById.get(id);
    if(item&&item.rank>=0)return collect(item,0,true);
  }
  function status(){
    return latest?{name:latest.name,active:!!sample,seen:latest.book.seen,earned:latest.book.done,rank:latest.rank,rate:latest.rate}:null;
  }
  badgeText();
  function reveal(){
    const v=db.pending;
    if(!v)return;
    result={...v,item:prizesById.get(v.id),receipt:'home.pack.'+v.serial};
    db.pending=null;save();return result;
  }
  return {clear,frame,advance,useItem,unpack,exchange,status,count,db,hello,reveal,
    fullFilm:j=>Object.values(j.sight||{}).some(b=>b.done),get result(){return result},
    clearResult:()=>{result=null},inspect:()=>({...db,status:status(),count:count()})};
}
