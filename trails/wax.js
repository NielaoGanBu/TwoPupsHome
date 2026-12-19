// Six hand-drawn plates. All marks are polylines; changing paper scale
// changes resolution only. The pencil reveals the same paths that are framed.
function crayonPaths(work){
  const random=paletteSeed(work.seed),paths=[],golden=!!work.artist;
  const [blue,gold,red,leaf,pale,cream]=[
    ['#32708b','#f3b53e','#d95948','#65965f','#a3d2c5','#ffe1a6'],
    ['#416297','#f0993b','#d14b65','#408a78','#9acae0','#ffdfb1'],
    ['#476f65','#ecad36','#c75652','#7089ba','#b5ce9b','#ffdeac'],
    ['#645492','#eab34e','#bb545e','#45888d','#ebb4a5','#fee3a7']
  ][work.hue];
  const ink='#56352c',dark='#433038',milk='#fffdf2',teal='#598e8c',pink='#fa987d';
  const bias=(work.seed%729)/729,choice=work.seed%3;
  const line=(c,w,list)=>{
    const points=[];
    const roll=golden?1.17:.84;
    for(let i=1;i<list.length;i++){
      const a=list[i-1],b=list[i],n=max(1,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/7.5));
      for(let k=0;k<n;k++){
        const amount=min(w*.14,.76)*roll;
        points.push([mix(a[0],b[0],k/n)+amount*(random()-.5),mix(a[1],b[1],k/n)+amount*(random()-.5)]);
      }
    }
    points.push(list.at(-1));paths.push({c,w:w*(golden?1.076:.971),points});
  };
  const arc=(c,w,x,y,rx,ry,start=0,end=TAU,angle=0)=>{
    const steps=max(8,Math.ceil((end-start)*max(rx,ry)/5.9));
    line(c,w,Array.from({length:steps+1},(_,j)=>{
      const t=mix(start,end,j/steps),dx=rx*cos(t),dy=ry*sin(t);
      return [x+dx*cos(angle)-dy*sin(angle),y+dx*sin(angle)+dy*cos(angle)];
    }));
  };
  const quad=(c,w,a,b,d)=>{
    const n=max(7,Math.ceil((hypot(b[0]-a[0],b[1]-a[1])+hypot(b[0]-d[0],b[1]-d[1]))/6.4));
    line(c,w,Array.from({length:n+1},(_,j)=>{
      const t=j/n;
      return a.map((v,k)=>v*(1-t)**2+2*b[k]*t*(1-t)+d[k]*t*t);
    }));
  };
  function fill(c,x,y,rx,ry,step=8,angle=0){
    const rows=max(1,Math.round(2*ry/step)),size=ry*2/rows,stops=[];
    for(let j=0;j<rows;j++){
      const v=mix(-.977,.977,(j+.5)/rows);
      const dx=max(.34,rx*sqrt(1-v*v)-min(step*.31,rx*.31))*(j%2?1:-1);
      for(const s of [-1,1]){
        const xx=s*dx,yy=v*ry+s*size*.073;
        stops.push([x+xx*cos(angle)-yy*sin(angle),y+xx*sin(angle)+yy*cos(angle)]);
      }
    }
    line(c,size*1.14,stops);
  }
  const egg=(c,x,y,rx,ry,edge=ink,w=3.8,angle=0)=>{
    fill(c,x,y,rx,ry,min(8.7,ry*.84),angle);
    if(edge)arc(edge,w,x,y,rx,ry,0,TAU,angle);
  };
  const stripe=(c,w,x0,x1,y,a=0,v=4.5)=>line(c,w,Array.from({length:50},(_,i)=>[mix(x0,x1,i/49),y+v*sin(i*.58+a)]));
  const dot=(c,x,y,r)=>line(c,r*1.91,[[x-.28,y],[x+.31,y]]);
  function heart(x,y,size,color=red){
    const p=Array.from({length:32},(_,j)=>{
      const t=j*TAU/31;
      return [x+size*sin(t)**3,y-size*(13*cos(t)-5*cos(t*2)-2*cos(t*3)-cos(t*4))/16];
    });
    line(color,3.3,p);
    for(const k of [-1,1])fill(color,x+k*size*.39,y-.065*size,.391*size,.81*size,3,k*.566);
    line(milk,2,[[x-size*.51,y-size*.39],[x-size*.34,y-size*.51]]);
  }
  function daisy(x,y,r,col=red,n=6){
    quad(leaf,3.9,[x,y+35],[x-6,y+19],[x,y]);
    for(const k of [-1,1])line(leaf,5,[[x,y+25],[x+13*k,y+15],[x+3*k,y+22]]);
    for(let j=0;j<n;j++){
      const a=j*TAU/n+.3;
      line(col,r*.75,[[x+.42*r*cos(a),y+.42*r*sin(a)],[x+r*cos(a),y+r*sin(a)]]);
    }
    dot(cream,x,y,.57*r);dot(gold,x,y,.379*r);
  }
  function sky(move=true){
    const x=69+random()*41,y=53,r=18+random()*5;
    if(move){
      egg(gold,x,y,r,r,'#d78135',2.5);
      for(let j=0;j<10;j++){
        const a=j*TAU/10;
        line(gold,4,[[x+(r+6)*cos(a),y+(r+6)*sin(a)],[x+(r+13)*cos(a),y+(r+13)*sin(a)]]);
      }
      for(const s of [-1,1])dot(ink,x+7*s,y-2,1.77);
      quad(ink,2,[x-5,y+5],[x,y+11],[x+5,y+5]);
    }
    const cloud=(x,y,s)=>{
      fill('#edf1df',x,y,40*s,10*s);
      line(pale,5,[[x-39*s,y+8*s],[x-37*s,y-3*s],[x-31*s,y-11*s],[x-16*s,y-9*s],[x-8*s,y-21*s],
        [x+7*s,y-21*s],[x+17*s,y-8*s],[x+28*s,y-12*s],[x+39*s,y-4*s],[x+41*s,y+6*s],[x-39*s,y+8*s]]);
      line(pale,2.6,[[x-9*s,y+17*s],[x+24*s,y+16*s]]);
    };
    cloud(359+random()*44,53,.96);cloud(71,111,.501);
    for(let k=0;k<2;k++){
      const x=299+18*k,y=69-15*k;
      quad(blue,2.5,[x-9,y-6],[x,y-6],[x,y]);quad(blue,2.5,[x,y],[x+4,y-6],[x+10,y-6]);
    }
  }
  function paw(x,y,f,c){
    egg(c,x,y,8*f,5.8*f,'');
    for(let j=-1;j<2;j++)dot(c,x+8*f*j,y-f*(10-abs(j)*2.6),3*f);
  }
  function pup(x,y,s,jin,closed=false,body=true){
    const fur=jin?'#f0bf75':milk,shade=jin?'#dda45e':'#ecd6bc',head=jin?48:46;
    const tilt=jin?-.078:.075;
    const xy=(a,b)=>[x+s*(a-b*tilt),y+s*(b+a*tilt)];
    const ov=(c,a,b,w,h,outline=ink,k=3.7,an=tilt)=>egg(c,...xy(a,b),s*w,s*h,outline,s*k,an);
    if(body){
      ov(fur,0,43,35,36);
      for(const k of [-1,1])ov(fur,21*k,69,15,11);
      ov(fur,(jin?1:-1)*32,42,10,18,ink,3.3,jin?-.21:.31);
      ov(fur,(jin?-1:1)*33,48,11,16,ink,3.3,jin?.89:-.87);
    }
    for(const k of [-1,1])if(!jin){
      ov(fur,37*k,-33,13,15);arc(shade,3,...xy(38*k,-32),6*s,6*s,.43,2.32);
    }
    ov(fur,0,-1,head,40,ink,4.3);
    if(jin)for(const k of [-1,1]){
      ov('#e6ad68',42*k,-6,12,28,ink,3.7,-k*.26);
      arc(cream,2.8,...xy(k*43,5),5*s,9*s,.1,2.44);
    }
    for(const k of [-1,1]){
      const xx=16*k;
      if(closed)quad(dark,s*3.4,xy(xx-5,4),xy(xx,-4),xy(xx+5,4));
      else{ov(dark,xx,2,3.9,4.1,'');dot(milk,...xy(xx-1,1),s*1.166)}
      line(pink,s*5.7,[xy(23*k,12),xy(29*k,11)]);
      for(let j=0;j<2;j++)line(red,s*1.64,[xy((25+j*4)*k,9),xy((24+j*4)*k,13)]);
    }
    ov(ink,0,6,5,3.6,'');
    if(jin&&!closed){ov(ink,0,15,6,6,'');ov(pink,0,18,3.4,2.7,'')}
    for(const k of [-1,1])quad(ink,s*3.35,xy(0,8),xy(k*6,18),xy(k*13,10));
    if(jin&&body)quad('#e5524e',5.3*s,xy(-27,32),xy(0,44),xy(27,32));
  }
  function star(x,y,r,color){
    line(color,3.83,Array.from({length:11},(_,j)=>{
      const a=TAU*j/10,R=j%2?r*.49:r;return [x+R*sin(a),y-R*cos(a)];
    }));
  }
  if(work.memory)littlePresents.paint(work.memory,{line,quad,pup,egg,dot,star,paw,ink,leaf,red,blue,cream,milk,gold,sky,fill,arc});
  else switch(work.subject){
    case 0:{
      sky();fill(pale,224,225,196,48,10);
      for(let j=0;j<12;j++){
        const x=57+random()*331;
        line(leaf,2.8,[[x-5,242],[x,246],[x+4,239]]);
      }
      pup(186,149,1.21,false,choice===0);pup(297,147,1.27,true,choice===1);
      heart(243,65,15+3*bias);
      for(const k of [-1,1])heart(241+116*k,104,7,gold);
      daisy(75,192,14);daisy(395,181,13,blue,5);break;
    }
    case 1:{
      sky();fill(pale,239,227,195,41,10);
      for(let j=0;j<5;j++)stripe(j%2?blue:milk,j%2?4:6,37,432,198+j*13,j*.74);
      line(ink,5,[[231,195],[231,48]]);
      for(let i=0;i<10;i++){
        const y=71+i*9;
        line(gold,9,[[219,y],[216-i*9.3,y]]);
        line('#7fb5c4',9.5,[[245,y],[248+i*9.33,y]]);
      }
      line(blue,5,[[216,65],[122,157],[216,157],[216,65]]);
      line(blue,5,[[243,63],[245,157],[341,158],[243,63]]);
      line(red,5,[[233,43],[281,52],[234,66],[233,43]]);
      heart(272,128,9,milk);
      pup(151,167,.55,false,true,false);pup(318,164,.574,true,false,false);
      for(let j=0;j<5;j++)line(j===1?cream:red,10,[[106+11*j,182+j*9],[365-11*j,182+j*9]]);
      line(ink,4.2,[[94,177],[154,224],[315,225],[375,178],[94,177]]);
      for(let j=0;j<4;j++)egg(milk,170+43*j,207,7,7,ink,2.9);
      stripe(milk,6.8,132,344,227);break;
    }
    case 2:{
      sky();
      for(let j=0;j<6;j++)line(pale,13,[[42,171+j*11],[111,120+j*16],[190,166+j*11],[277,101+j*21],[398,175+j*9],[439,178+j*11]]);
      line(blue,3,[[46,162],[111,109],[190,163],[280,92],[401,167]]);
      fill('#a6be70',233,224,205,48,12);
      for(let i=0;i<6;i++){
        const x=59+(i+.27*bias)*64,y=193+random()*29-(i%2?28:0);
        daisy(x,y,13+random()*6,[red,gold,blue][(i+choice)%3],i%2?5:7);
      }
      for(let n=0;n<23;n++){
        const x=75+random()*321,y=232+random()*24;
        line(leaf,3,[[x-3,y-5],[x,y],[x+4,y-7]]);dot(cream,x-4,y-6,2.4);
      }
      const x=181+bias*33;
      for(const k of [-1,1]){
        egg(gold,x+k*11,107,9,15,red,3,k*.72);
        dot(red,x+k*13,104,2.8);
        quad(ink,2,[x,107],[x+3*k,93],[x+8*k,93]);
      }
      line(ink,3.7,[[x,103],[x,119]]);break;
    }
    case 3:{
      fill(blue,238,147,197,120,10);
      for(let j=0;j<21;j++){
        const a=j*2.4,k=sqrt(random());
        const x=240+174*k*cos(a),y=135+97*k*sin(a);
        if((x-167)**2+(y-117)**2<4000)continue;
        dot(cream,x,y,2.3);if(j%3===0){
          line(milk,2.5,[[x-6,y],[x+6,y]]);line(cream,2.6,[[x,y-8],[x,y+8]]);
        }
      }
      egg(gold,156,123,48,48,cream,3.5);fill(blue,176,109,38,39);
      arc(cream,3,176,109,38,39,.071,4.69);
      quad(ink,3,[124,129],[132,137],[138,128]);dot(pink,125,142,3.5);
      pup(298,163,.98,golden,choice!==2);
      stripe(pale,9,71,376,229,1.7);stripe(milk,3,96,344,242,.9);
      heart(236,125,9,pink);break;
    }
    case 4:{
      sky();fill(pale,226,230,197,43,8.7);
      for(let n=0;n<14;n++)line(cream,13.7,[[151+n*12,117],[152+n*12,222]]);
      line(ink,4.7,[[143,135],[144,227],[316,227],[316,134]]);
      for(let j=0;j<8;j++)line(red,11,[[224-15*j,56+j*10],[241+15*j,56+j*10]]);
      line(ink,4.8,[[102,135],[235,48],[355,135],[103,136]]);
      for(let k=1;k<4;k++)quad('#ffc495',3,[222-22*k,65+15*k],[237,75+14*k],[241+21*k,65+15*k]);
      egg(milk,233,99,14,14,ink,3);heart(233,100,6,red);
      for(let j=0;j<4;j++)line(blue,11,[[173+j*12,165],[174+j*12,222]]);
      line(ink,4,[[167,225],[167,158],[215,159],[215,225]]);dot(gold,204,196,3.7);
      for(let k=0;k<4;k++)line(gold,9,[[246+k*10,161],[246+k*10,190]]);
      line(ink,3.7,[[240,154],[283,154],[283,195],[240,195],[240,154],[262,154],[262,195]]);
      line(ink,3.2,[[239,174],[284,174]]);
      quad(cream,13,[185,229],[209,249],[253,262]);
      for(let i=0;i<4;i++)paw(181+i*14,234+7*i,.33,red);
      daisy(101,197,13);daisy(363,192,16,blue);break;
    }
    case 5:{
      const r=128+random()*14;
      for(const [j,col] of [red,gold,cream,leaf,blue].entries())arc(col,12,235,184,r-j*14,r-j*14,PI,TAU);
      for(let i=0;i<3;i++)fill(pale,239,241,139-i*21,12+i,7);
      for(let j=0;j<12;j++){
        const x=52+random()*375,y=50+random()*71;
        if(x>106&&x<367)continue;
        line(blue,3,[[x,y],[x-4,y+7]]);
      }
      pup(142,177,.972,false,true);pup(337,174,1.013,true);
      heart(241,163,16);
      for(let n=0;n<3;n++)paw(202+n*33,223+13*(n%2),.591,blue);break;
    }
  }
  // Both makers sign a collaboration. The two colours follow the maker,
  // independent of the randomly chosen household palette.
  for(let n=0;n<(work.duet?2:1);n++)paw(437-23*n,265-3*n,.876,(golden?!n:n)?'#cf6042':'#417877');
  return paths;
}
