// The map is shared by the live floor, the stitched edition and a real page
// of the pups' book. Canvas never stores a copy of a player's private photos.
function trailPaper(page,still=false){
  const {WIDTH:W,HEIGHT:H,colors,pathFor}=stitchBook;
  function sheet(){
    const canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    const g=canvas.getContext('2d');g.lineCap='round';g.lineJoin='round';
    return g;
  }
  const base=sheet(),out=sheet();
  const garden=page.kind==='garden',water=page.kind==='boat';
  const trim=water?'#387f94':garden?'#528663':'#ae6743';
  const pale=water?'#d6e9e7':garden?'#deebc9':'#fff0cd';
  function applique(g,x,y,rx,ry,color,edge='',angle=0,w=3){
    g.beginPath();g.ellipse(x,y,rx,ry,angle,0,TAU);
    g.fillStyle=color;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
  }
  function arc(g,list,color,width,dash=[]){
    if(!list.length)return;
    g.beginPath();g.moveTo(...list[0]);for(let k=1;k<list.length;k++)g.lineTo(...list[k]);
    g.lineWidth=width;g.strokeStyle=color;g.setLineDash(dash);g.stroke();g.setLineDash([]);
  }
  function shape(g,points,fill,line='#733f30',width=3){
    g.beginPath();g.moveTo(...points[0]);for(let k=1;k<points.length;k++)g.lineTo(...points[k]);
    g.closePath();g.fillStyle=fill;g.fill();
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke()}
  }
  function little(g,x,y,size,rot,fn){
    g.save();g.translate(x,y);g.rotate(rot);g.scale(size,size);fn(g);g.restore();
  }
  function paw(g,c){
    applique(g,0,4,13,10,c);
    for(const k of [-1,0,1])applique(g,k*12,-12+abs(k)*4,4.6,6.3,c,'',k*.46);
  }
  function flower(g,c,style=0){
    const n=[6,5,8,5,7][style]||6;
    arc(g,[[-3,31],[0,0]],'#54794e',5);
    for(const k of [-1,1])applique(g,13*k,24+(k>0?2:0),13,5.7,k>0?'#58895b':'#8ea75d','#547b4b',-.42*k,1.8);
    for(let i=0;i<n;i++){
      const a=i*TAU/n;
      applique(g,19*cos(a),19*sin(a)-6,15,style===2?7.7:11.5,c,'#fff6d8',a,3);
      arc(g,[[15*cos(a),-6+15*sin(a)],[24*cos(a),-6+24*sin(a)]],'#fff7d7ad',2);
    }
    applique(g,0,-6,12,12,'#ffc146','#995630',0,2.6);
    applique(g,-3,-9,4,4,'#fff6b5');
  }
  function star(g,c){
    const p=Array.from({length:10},(_,j)=>{
      const r=j%2?15:29,a=(j*.2-.5)*PI;return [r*cos(a),r*sin(a)];
    });
    shape(g,p,c,'#fff9df',6);
    arc(g,[[-11,-3],[-5,-4],[0,-15]],'#fff2bc',4);
  }
  function craft(g,c,figure=null){
    const cream='#fff9e9';
    if(figure){
      const type=figure.subject,col='#'+clayTones[figure.hue].toString(16).padStart(6,'0');
      if(type===1)applique(g,23,-11,12,19,col,'#694331',.63);
      else for(const k of [-1,1]){
        if(type===2||type===5)shape(g,[[k*5,-25],[k*19,-42],[k*23,-20]],col,'#694331',2.6);
        else applique(g,k*12,-30,7,[18,0,0,16,7][type],type===3?'#81a54f':col,'#694331',k*(type===3?.72:.23),2.5);
      }
      applique(g,0,-13,type===1?29:24,21,col,'#694331');
      for(const k of [-1,1])applique(g,k*9,-14,2.8,3.6,'#4d2d29');
      applique(g,0,-7,3,2.6,'#613937');
    }else{
      arc(g,[[-3,10],[-3,-43]],'#73412c',4.5);
      shape(g,[[1,-38],[25,-6],[1,-6]],cream);
      shape(g,[[-8,-34],[-8,-6],[-33,-6]],'#f2b948');
      shape(g,[[-3,-45],[13,-41],[-3,-36]],'#c6573a');
    }
    shape(g,[[-47,0],[47,0],[27,23],[-25,23]],c);
    arc(g,[[-30,6],[31,6]],cream,3,[5,6]);
    for(let j=-1;j<=1;j++){
      arc(g,[[j*32-13,27],[j*32,32],[j*32+14,26]],'#478da3',5);
    }
  }
  function board(g){
    const rect=(pad,r,c,stroke=false,width=1,dash=[])=>{
      g.beginPath();g.roundRect(pad,pad,W-2*pad,H-2*pad,r);
      if(stroke){g.strokeStyle=c;g.lineWidth=width;g.setLineDash(dash);g.stroke();g.setLineDash([])}
      else{g.fillStyle=c;g.fill()}
    };
    rect(0,60,trim);rect(6,55,'#fff2cf');rect(10,52,trim);rect(22,43,'#fff8dd');
    rect(26,39,pale);
    rect(16,47,'#ffeec9',true,4,[8,12]);rect(34,33,trim+'a1',true,2.5,[5,8]);
    g.save();g.beginPath();g.roundRect(36,36,W-72,H-72,34);g.clip();
    const grad=g.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#fff6d97a');grad.addColorStop(.3,'#ffffff18');grad.addColorStop(1,'#b7642610');
    g.fillStyle=grad;g.fillRect(0,0,W,H);
    if(page.print){
      const art=drawCrayon(page.print,true);art.advance(1);
      g.globalAlpha=.62;g.drawImage(art.canvas,36,20,W-72,H-40);g.globalAlpha=1;art.tex.dispose();
    }
    if(page.echo){
      g.save();g.globalAlpha=.87;render(g,page.echo,pathFor(page.echo.path),true,true);g.restore();
    }
    // A tiny woven check with the darker warp visible between the weft.
    for(let j=4;j<W;j+=5){g.fillStyle='#663a240b';g.fillRect(j,0,.91,H)}
    for(let j=4;j<H;j+=5){g.fillStyle='#fffdf130';g.fillRect(0,j,W,.89)}
    const random=paletteSeed(151734+page.color*5);
    for(let j=0;j<1650;j++){
      const x=random()*W,y=random()*H;
      g.fillStyle=j%2?'#714b2515':'#fff9d887';g.fillRect(x,y,.5+random()*3,1.4);
    }
    // A tiny leaf and one of each paw colour mark the family hem.
    for(let j=0;j<28;j++){
      const x=random()*W,y=random()*H;
      if(x>100&&x<860&&y>90&&y<450)continue;
      little(g,x,y,.81,random()*PI,gg=>{
        for(let k=0;k<2;k++)applique(gg,9*k,0,3,8,trim+'4c','',k*.63-.25);
      });
    }
    g.restore();
    for(let k=0;k<2;k++)little(g,k?W-57:57,52,.9,signOf(k)*.28,gg=>paw(gg,k?'#ce6a36':'#3e817d'));
    for(let i=-1;i<=1;i++)applique(g,W*.5+i*17,H-17,5,4,'#ffde8a');
  }
  function render(g,d,route,finished,echo=false){
    if(!route)return;
    const water=d.kind==='boat',garden=d.kind==='garden',c=colors[d.color],l=route.list;
    if(echo){
      arc(g,l,'#ffffe4',15);arc(g,l,c,9,[8,8]);
    }else{
      if(water){
        arc(g,l,'#fff9df',78);arc(g,l,'#4b94ac',68);arc(g,l,'#75c3cd',56);
        arc(g,l,'#9fdfe1',37);arc(g,l,'#e6ffff',5,[22,28]);
      }else if(garden){
        arc(g,l,'#bcce85',51);arc(g,l,'#fbefc2',38);
        arc(g,l,c,13);arc(g,l,'#fff4bd',3.3,[8,10]);
      }else{
        arc(g,l,'#fffdf0',27);arc(g,l,c,18);arc(g,l,'#ffeadab5',4.5,[9,11]);
      }
      const count=min(24,max(4,floor(route.total/92)));
      for(let i=1;i<count;i++){
        const t=i/count,p=route.at(t),q=route.at(min(1,t+.012)),a=atan2(q[1]-p[1],q[0]-p[0]);
        if(p[0]<83||p[0]>877||p[1]<87||p[1]>455)continue;
        little(g,...p,1,a,gg=>{
          const dir=signOf(i%2);
          if(garden){
            for(const k of [-1,1])applique(gg,5*k,31*dir,5,13,k>0?'#7caa6b':'#468060','',k*.59);
          }else if(water){
            for(let k=0;k<2;k++)applique(gg,k*14,dir*(20-k*6),5-k*2,4-k,'#effff2');
          }else little(gg,0,23*dir,.38,1.57,ggg=>paw(ggg,c));
        });
      }
      little(g,...route.start,1,.07,gg=>{applique(gg,0,0,23,23,'#fffae3',c,0,4);paw(gg,c)});
    }
    if(garden){
      for(const [index,t] of route.stops.entries()){
        const knot=d.knots.find(k=>k.u===Math.round(t*1000));
        const p=echo?stitchBook.bank(route,t,signOf(index%2),76):route.at(t);
        if(knot&&finished)little(g,...p,echo?.96:1.34,sin(t*8.1)*.35,gg=>flower(gg,colors[knot.color],knot.color));
        else if(!knot&&!echo){
          applique(g,...p,44,44,'#fff8dcb0','#699047',0,5);
          applique(g,...p,34,34,'#f4cc75','#fff4cf',0,4);
          little(g,...p,.94,0,gg=>{
            arc(gg,[[0,14],[0,1]],'#456c49',6);
            for(const k of [-1,1])applique(gg,10*k,-5,9,17,k>0?'#43805c':'#7ea649','#426949',k*.92,2.6);
          });
        }
      }
    }
    if(water){
      for(const [j,knot] of d.knots.entries()){
        const p=echo?stitchBook.bank(route,knot.u/1000,signOf(j%2),73):route.at(knot.u/1000);
        little(g,...p,echo?.86:knot.star?1.3:.87,.41*knot.u,gg=>star(gg,knot.star?'#f6ae38':colors[knot.color]));
      }
      if(finished)little(g,...(echo?stitchBook.bank(route,1,-1,87):route.end),echo?.79:1.16,-.084,gg=>craft(gg,c,d.figure));
    }else if(!garden)little(g,...route.end,1.02,-.11,gg=>star(gg,'#ffb839'));
    if(finished&&!echo){
      const shoulder=route.start[0]<480?824:132;
      if(garden&&d.figure)little(g,shoulder,424,.99,.06,gg=>craft(gg,c,d.figure));
      for(const k of [-1,1])little(g,475+k*23,474,1.06,k*.25,gg=>paw(gg,k<0?'#bc5935':'#36766c'));
    }
  }
  board(base);
  const tex=new THREE.CanvasTexture(out.canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  if(!still){tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter}
  function paint(d,route,final=false){
    out.clearRect(0,0,W,H);out.drawImage(base.canvas,0,0);
    if(!route&&!d.print&&!d.echo){
      const suggested=pathFor(stitchBook.suggestion(0));
      arc(out,suggested.list,'#ae87584d',7,[7,17]);
      little(out,90,374,1.2,.55,gg=>paw(gg,'#a9815891'));
      little(out,851,127,1.05,.17,gg=>star(gg,'#e4b36b9d'));
    }
    render(out,d,route,final);tex.needsUpdate=true;
  }
  paint(page,pathFor(page.path),still);
  return {tex,canvas:out.canvas,paint};
}
