// All points use the 960 by 540 sewing pattern, not device pixels. A page
// contains only bounded integer coordinates, a few knots and optional recipes.
// No timers, renderer objects, pictures, DOM strings or links to retiring art.
const stitchBook=(()=>{
  const colors=['#d84e41','#157c76','#4863b0','#c28121','#aa4c82'];
  const names=['山茶红','薄荷绿','海水蓝','蜜糖黄','梅子紫'];
  const icons=['花','叶','浪','星','果'];
  const WIDTH=960,HEIGHT=540,limit=24,maxPoints=160;
  const nat=(n,hi=999999999)=>Number.isSafeInteger(n)&&n>=0&&n<=hi;
  const validPt=p=>Array.isArray(p)&&p.length===2&&nat(p[0],WIDTH)&&nat(p[1],HEIGHT);
  const pt=(x,y)=>[Math.round(clamp(x,54,906)),Math.round(clamp(y,60,480))];
  const space=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
  const along=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
  function measure(list){
    const length=[0];let total=0;
    for(let i=1;i<list.length;i++)length.push(total+=space(list[i-1],list[i]));
    function at(t){
      if(!total)return list[0]||[480,270];
      const d=clamp(t)*total;let a=1,b=length.length-1;
      while(a<b){const m=(a+b)>>1;if(length[m]<d)a=m+1;else b=m}
      return along(list[a-1],list[a],clamp((d-length[a-1])/max(.00001,length[a]-length[a-1])));
    }
    return {at,total};
  }
  function reduce(list,n=maxPoints){
    const points=[];
    for(const raw of list){
      const p=pt(...raw);if(!points.length||space(points.at(-1),p)>1.99)points.push(p);
    }
    if(points.length<=n)return points;
    const curve=measure(points);
    return reduce(Array.from({length:n},(_,k)=>pt(...curve.at(k/(n-1)))),n);
  }
  function suggestion(variant){
    if(variant===1)return [[91,287],[212,133],[358,387],[514,148],[687,406],[872,210]];
    if(variant===2)return [[163,396],[261,235],[430,124],[703,99],[851,255],[720,427],[478,360],[366,217],[545,185],[596,248]];
    if(variant===3)return [[476,431],[125,244],[155,88],[351,87],[480,254],[637,83],[820,124],[793,290],[476,431]];
    return [[90,374],[158,181],[318,120],[453,355],[626,424],[743,319],[851,127]];
  }
  function pathFor(stroke){
    let raw=reduce(stroke);
    if(!raw.length)return null;
    // A short mark is a usable island. Let the pups draw out to both
    // shores, keeping the player's actual location as the middle stop.
    const span=max(...raw.map(p=>space(raw[0],p)));
    const helped=span<276;
    if(helped){
      const [x,y]=raw[0],d=y<270?1:-1;
      const low=x>200?92:864,high=low===92?864:92;
      const mid=x<200||x>760?[478,y>270?137:405]:null;
      raw=[pt(low,y+148*d),...raw,...(mid?[mid]:[]),pt(high,y+97*d)];
    }
    // Corner cutting removes pointing jitter without overshooting the hem.
    let list=raw;
    for(let j=0;j<2;j++){
      const smooth=[list[0]];
      for(let i=1;i<list.length;i++)smooth.push(along(list[i-1],list[i],.216),along(list[i-1],list[i],.784));
      list=[...smooth,list.at(-1)];
    }
    const curve=measure(list);
    // Keep the holes physically distinct even on a spiral, self-intersection
    // or repeated point. Use arc length for the boat, distance for flowers.
    const stops=[],wanted=curve.total<710?3:curve.total<1220?4:5;
    for(let j=0;j<wanted;j++){
      let best=-1,index=0;
      for(let i=0;i<=96;i++){
        const u=i/96,p=curve.at(u);
        const d=stops.length?min(...stops.map(t=>space(p,curve.at(t)))):1;
        if(d>best){best=d;index=i}
      }
      if(best<110&&stops.length>=3)break;
      if(best<45&&stops.length)break;
      stops.push(index/96);
    }
    stops.sort((a,b)=>a-b);
    const start=curve.at(0),end=curve.at(1);
    const loop=space(start,end)<123&&curve.total>475;
    const shape=loop?'圆舞':curve.total>1300?'百转弯':abs(end[1]-start[1])>240?'山坡':end[0]<start[0]?'归途':'小径';
    return {list,stops,...curve,helped,shape,loop,start,end};
  }
  function art(w,kind){
    if(!w||w.kind!==kind||!nat(w.id,Number.MAX_SAFE_INTEGER)||!w.id||!nat(w.day,99999)||!nat(w.seed,4294967295)||
       !nat(w.artist,1)||!nat(w.subject,5)||!nat(w.hue,kind==='crayon'?3:5))return null;
    return copyArtRecipe(w);
  }
  function bank(route,u,side=1,offset=67){
    // Move older embroidery to the near riverbank, including at a bend.
    // Search the opposite side if the hem or another reach is closer.
    const a=route.at(u),b=route.at(u-.025),c=route.at(u+.025);
    const normal=atan2(c[1]-b[1],c[0]-b[0])+side*PI*.5;
    let best=-1e9,position=a;
    for(const [k,angle] of [0,PI,.624,-.624,PI+.624,PI-.624].entries()){
      const q=pt(a[0]+offset*cos(normal+angle),a[1]+offset*sin(normal+angle));
      let gap=space(q,a);
      for(let i=0;i<36;i++)gap=min(gap,space(q,route.at(i/35)));
      if(gap-2*k>best){best=gap-2*k;position=q}
    }
    return position;
  }
  function copyKnots(knots=[]){
    return knots.map(({u,color,star})=>({u,color,star:!!star}));
  }
  function motif(d){
    return {path:reduce(d.path),color:d.color,kind:d.kind,knots:copyKnots(d.knots)};
  }
  function sanitizeMotif(o,complete=false){
    if(!o||!Array.isArray(o.path)||o.path.length>maxPoints||!o.path.every(validPt)||!nat(o.color,4)||
      !['draw','garden','boat'].includes(o.kind)||!Array.isArray(o.knots)||o.knots.length>6||
      !o.knots.every(n=>n&&nat(n.u,1000)&&nat(n.color,4)))return null;
    const m=motif(o);
    if(!m.path.length&&m.kind!=='draw'||complete&&(m.kind==='draw'||!m.knots.length))return null;
    if(m.kind==='draw')m.knots=[];
    if(m.kind==='garden'){
      const marks=pathFor(m.path).stops.map(t=>Math.round(t*1000));
      const seen=new Set();
      m.knots=m.knots.filter(n=>marks.includes(n.u)&&!seen.has(n.u)&&seen.add(n.u));
      if(complete&&m.knots.length!==marks.length)return null;
    }
    return m;
  }
  function fresh(){
    return {kind:'draw',color:0,path:[],knots:[],distance:0,petal:0,from:0,echo:null,print:null,figure:null};
  }
  function cleanNotes(list){
    return Array.isArray(list)?list.slice(0,8).filter(q=>Array.isArray(q)&&q.length===2&&nat(q[0],4)&&nat(q[1],12))
      .map(([key,delay],i)=>[key,i?max(2,delay):0]):[];
  }
  function score(x){
    const notes=cleanNotes(x?.notes);
    return x&&notes.length>=3&&nat(x.lead,1)&&nat(x.day,99999)?{lead:x.lead,notes,day:x.day}:null;
  }
  function sanitize(o,page=false){
    const m=sanitizeMotif(o,page);
    if(!m)return null;
    const base={...m,from:nat(o.from)?o.from:0,echo:sanitizeMotif(o.echo,true),print:art(o.print,'crayon'),figure:art(o.figure,'clay')};
    if(page){
      if(!nat(o.id)||!o.id||!nat(o.day,99999)||!o.day)return null;
      return {...base,id:o.id,day:o.day,song:score(o.song)};
    }
    return {...base,distance:m.kind==='boat'&&nat(o.distance,1000)?o.distance:0,petal:nat(o.petal,4)?o.petal:0};
  }
  function load(old={}){
    const pages=[],ids=new Set();
    for(const entry of Array.isArray(old?.pages)?old.pages.slice(0,limit):[]){
      const p=sanitize(entry,true);if(p&&!ids.has(p.id)){pages.push(p);ids.add(p.id)}
    }
    const tape=old?.take;
    const take=tape&&ids.has(tape.page)&&nat(tape.lead,1)?{page:tape.page,lead:tape.lead,notes:cleanNotes(tape.notes)}:null;
    const moves=(Array.isArray(old?.moves)?old.moves:[]).slice(-4)
      .filter(q=>q&&nat(q.day,99999)&&q.day>0&&nat(q.who,1)&&nat(q.step,3)&&[1,-1].includes(q.side))
      .map(({day,who,step,side})=>({day,who,step,side}));
    return {version:1,serial:max(nat(old?.serial)?old.serial:0,...ids),pages,moves,
      mat:ids.has(old?.mat)?old.mat:0,book:ids.has(old?.book)?old.book:0,draft:sanitize(old?.draft),quiet:old?.quiet===true,
      take,play:pages.some(p=>p.id===old?.play&&p.song)?old.play:0};
  }
  function done(d){
    if(!d||d.kind==='draw')return false;
    return d.kind==='garden'?d.knots.length===pathFor(d.path).stops.length:d.distance>=1000&&!!d.knots.length;
  }
  function carry(page){
    return {...fresh(),echo:motif(page),color:wrap(page.color+(page.kind==='garden'?2:1),5),
      path:reduce([...page.path].reverse()),from:page.id,print:page.print,figure:page.figure};
  }
  function place(db,day,where,replace=0){
    const d=db.draft;
    if(!done(d)||!['book','mat'].includes(where))return false;
    const full=db.pages.length>=limit;
    if(full&&!db.pages.some(p=>p.id===replace))return false;
    let id=db.serial>=999999999?1:db.serial+1;
    while(db.pages.some(p=>p.id===id))id++;
    const page=sanitize({...d,day,id},true);
    if(!page)return false;
    if(full){
      db.pages=db.pages.filter(p=>p.id!==replace);
      for(const spot of ['book','mat','play'])if(db[spot]===replace)db[spot]=0;
      if(db.take?.page===replace)db.take=null;
    }
    db.serial=id;db.pages.unshift(page);db[where]=id;db.draft=null;
    return page;
  }
  function name(page){
    const p=pathFor(page.path);
    return (p?.shape||'小径')+(page.kind==='garden'?'花园':page.knots.some(k=>k.star)?'星港':'纸船')+
      (page.echo?' · 接力':'');
  }
  // There is no clock counter to farm or expire. A remembered initiative
  // is a pure result of the last *placed* page, the day and the household act.
  function idea(page,day){
    const p=pathFor(page.path),first=page.knots[0],last=page.knots.at(-1);
    const reached=p.at(last.u/1000),owner=+(page.kind==='boat');
    const visited=day>page.day;
    const leader=visited?1-owner:owner,age=max(0,day-page.day);
    const through=!!page.echo&&page.echo.kind!==page.kind;
    const variation=wrap(age+last.color+(p.loop?2:0)+first.u+page.knots.filter(n=>n.star).length,4);
    return {leader,owner,visited,variation,through,side:reached[0]<480?-1:1,
      color:last.color,shape:p.shape,route:p,turn:variation===3||p.loop?3:variation};
  }
  return {colors,names,icons,WIDTH,HEIGHT,limit,maxPoints,pt,space,reduce,measure,suggestion,pathFor,art,bank,load,fresh,carry,done,place,name,idea};
})();
