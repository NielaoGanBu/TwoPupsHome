// A flat copy, never nested works. The companion draws the actual bend,
// places a tiny version of the leading motif or puts the tune on a keepsake.
// The original 48-item ledger and pin limits continue to own their works.
const littlePresents=(()=>{
  const tones=[0xdb5946,0x318878,0x5876b5,0xe7a235,0xbf628c];
  function stamp(raw){
    if(!raw||!Number.isSafeInteger(raw.source)||raw.source<=0||
      !['garden','boat'].includes(raw.kind)||!Array.isArray(raw.line)||raw.line.length!==25||
      raw.line.some(p=>!Array.isArray(p)||p.length!==2||p.some(n=>!Number.isInteger(n)||n<0||n>1000))||
      !Array.isArray(raw.colors)||raw.colors.length<1||raw.colors.length>6||raw.colors.some(n=>!Number.isInteger(n)||n<0||n>4))return;
    const notes=Array.isArray(raw.notes)&&raw.notes.length<=8&&raw.notes.every(n=>Number.isInteger(n)&&n>=0&&n<=4)?raw.notes.slice():[];
    return {kind:raw.kind,source:raw.source,line:raw.line.map(p=>p.slice()),colors:raw.colors.slice(),notes,wet:!!raw.wet};
  }
  function recipe(page){
    const {at}=stitchBook.pathFor(page.path);
    return {source:page.id,kind:page.kind,colors:page.knots.map(n=>n.color),notes:page.song?.notes.map(n=>n[0])||[],
      wet:cloudCover(state.day,state.minute)>.26,
      line:Array.from({length:25},(_,i)=>at(i/24).map(Math.round))};
  }
  function inspire(projects,kind,auto){
    const db=state.trails;
    if(!db)return;
    const page=db.pages.find(p=>p.id===db.mat||p.id===db.book);
    if(!page)return;
    const chosen=+(page.kind==='boat'),other=chosen^1;
    // Alternate between original and answering maker according to occasion.
    const maker=auto?other:chosen;
    const item=projects[maker];
    item.memory=recipe(page);
    if(kind==='crayon'){
      item.subject=item.memory.wet?5:page.kind==='boat'?1:2;
    }else{
      const hasSong=page.song?.notes.length;
      item.subject=page.kind==='boat'?(hasSong?5:1):(hasSong?0:3);
    }
    // Keep the random pairing, title, original colour rules and reward rank.
    if(projects[1-maker].subject===item.subject){
      const friend=projects[1-maker];friend.subject=(item.subject+1+(friend.seed%5))%6;
    }
  }
  function paint(m,g){
    const {line,quad,pup,egg,dot,star,paw,ink,leaf,red,blue,cream,milk,gold,sky,fill}=g;
    const water=m.kind==='boat',colors=stitchBook.colors,first=colors[m.colors[0]];
    const path=m.line.map(([x,y])=>[26+x*.445,92+y*.283]);
    sky(!m.wet);
    const curve=(color,width,dy=0)=>line(color,width,path.map(([x,y])=>[x,y+dy]));
    fill(water?'#abced1':'#bfd596',231,222,199,46,10);
    if(m.wet){
      for(let j=0;j<4;j++)g.arc([red,gold,leaf,blue][j],6,224,83,77-j*7,59-j*6,PI,TAU);
      for(let j=0;j<6;j++){
        const x=46+j*13;
        line(blue,2.9,[[x,43+j%2*9],[x-6,51+j%2*9]]);
      }
    }else{
      quad(leaf,4,[85,143],[101,89],[135,129]);quad(leaf,4,[307,133],[346,99],[396,140]);
    }
    curve(milk,water?32:18);curve(water?'#579db3':first,water?25:12);
    if(water)curve('#95d3d9',14);
    for(let j=0;j<22;j+=2){
      const p=path[j],q=path[j+1];line(milk,2.345,[p,[mix(p[0],q[0],.376),mix(p[1],q[1],.376)]]);
    }
    // Reproduce which colours the player touched in order; the score goes
    // along the lower edge as notes of progressively different heights.
    const low=[...m.colors];
    for(const [j,key] of low.entries()){
      const idx=Math.round(j*23/max(1,low.length-1)),[x,y]=path[idx];
      const size=8.36;
      if(water){
        const q=y+(j%2?21:-26);
        star(x,q,size,colors[key]);dot(milk,x,q,2.4);
      }else{
        const q=y-9;
        for(let i=0;i<5;i++){
          const a=i*TAU/5;
          line(colors[key],5.6,[[x+3*cos(a),q+3*sin(a)],[x+size*cos(a),q+size*sin(a)]]);
        }
        dot(gold,x,q,4.2);
      }
    }
    if(water){
      const [x,y]=path[15];
      line(red,5,[[x-22,y],[x-14,y+9],[x+13,y+9],[x+21,y],[x-22,y]]);
      line(ink,2.55,[[x,y-2],[x,y-32]]);
      line(gold,4,[[x+4,y-28],[x+16,y-6],[x+4,y-6],[x+4,y-28]]);
      line(milk,4,[[x-4,y-23],[x-16,y-5],[x-4,y-6],[x-4,y-23]]);
    }
    const makers=m.wet?[[164,81],[304,81]]:[[185,62],[286,61]];
    for(const [i,[x,y]] of makers.entries())pup(x,y,.668,!!i,i===Number(water),false);
    if(m.notes.length){
      const dx=min(35,190/m.notes.length);
      for(const [j,key] of m.notes.entries()){
        const x=233+(j-(m.notes.length-1)/2)*dx,y=265-key*4;
        const c=colors[key];egg(c,x,y,5.1,4.3,'');line(c,3,[[x+4,y],[x+4,y-13],[x+11,y-11]]);
      }
    }else{
      paw(209,259,.83,colors[low[0]]);paw(254,257,.83,colors[low.at(-1)]);
    }
  }
  function seal(m,at,ell,cord){
    const star=m.kind==='boat',pattern=m.notes.length?m.notes:m.colors;
    // The back has a raised cream medallion and a row of glazed dots
    // corresponding to the rhythm. It remains on the same mesh when turned.
    const [y,z]=at,face=z-.012;
    ell(0xffe7b9,0,y,z,.084,.079,.014);
    const c=tones[m.colors[0]];
    if(star){
      const pts=Array.from({length:11},(_,i)=>{
        const a=TAU*i/10,r=i%2?.018:.039;
        return [r*sin(a),y+r*cos(a)+.012,face-.003];
      });
      cord(c,.005,...pts);
    }else{
      for(let k=0;k<6;k++){
        const a=k*TAU/6;
        ell(c,.022*sin(a),y+.024*cos(a)+.012,face-.002,.011,.02,.005,-a);
      }
      ell(0xebad42,0,y+.012,face-.006,.014,.014,.006);
    }
    for(const [j,key] of pattern.entries())ell(tones[key],(j-(pattern.length-1)/2)*.0136,y-.045,face-.001,.0057);
  }
  return {inspire,stamp,paint,seal};
})();
