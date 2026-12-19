// The calendar never owns a UI pause bit. The active camera may show the room,
// a separate fitting set, or an explicitly requested replay. Only actual paper
// rectangles can obscure the room. The full-size click shield is transparent.
const roomExposure=(()=>{
  let dirty=true,animateUntil=0,cover='',papers=[],observed=[],focus=null,revision=0;
  const changed=()=>{dirty=true};
  const sizes=new ResizeObserver(changed);
  const layers=new MutationObserver(changed);
  function watch(){
    // Watch layout and layer changes, never the continuously changing clock,
    // progress labels, action pins, foil transforms or WebGL drawing surface.
    for(const id of ['controls','sheet','mail-room','special-delivery','memories','study-work','snapbook']){
      const el=document.getElementById(id);
      if(el)layers.observe(el,{attributes:true,attributeFilter:['hidden','open','class','data-mode'],childList:true});
    }
    layers.observe(document.body,{childList:true});
    for(const name of ['animationstart','animationend','animationcancel']){
      document.addEventListener(name,e=>{
        if(!e.target.matches('#sheet,.post-book,dialog,#special-delivery'))return;
        if(name==='animationstart')animateUntil=performance.now()+225;
        changed();
      },true);
    }
    addEventListener('resize',changed);
    window.visualViewport?.addEventListener('resize',changed);
    document.addEventListener('visibilitychange',changed);
    changed();
  }
  function refresh(){
    const scene=desk?.tab==='clothes'?'closet':tour?.playing?'replay':'';
    const active=!!unseal?.active;
    if(!dirty&&performance.now()>animateUntil&&scene===focus?.scene&&active===focus?.active)return;
    dirty=false;
    const sheet=panel?$('#sheet'):null,binder=desk?.open?$('#mail-room .post-book'):null;
    const dialog=$('dialog[open]'),front=dialog||binder||sheet;
    const nodes=[sheet,binder,dialog,active?$('#special-delivery'):null];
    if(tour?.active)nodes.push(...document.querySelectorAll('#memory-bar>.paper,#m-story,#m-strip:not([hidden]) button,#m-pins:not([hidden]) button:not([hidden])'));
    if(studio?.viewing)nodes.push(...document.querySelectorAll('#study-work>.paper'));
    const visible=nodes.filter(Boolean);
    if(visible.length!==observed.length||visible.some((e,i)=>observed[i]!==e)){
      sizes.disconnect();observed=visible;
      for(const node of visible)sizes.observe(node);
    }
    const bounds=renderer.domElement.getBoundingClientRect();
    const prev=cover;
    cover=scene;papers=[];
    for(const node of visible){
      const rect=node.getBoundingClientRect();
      if(!rect.width||!rect.height)continue;
      const css=getComputedStyle(node);
      if(css.visibility!=='visible'||+css.opacity<=.01)continue;
      papers.push(rect);
      // Content surfaces use an opaque solid paper colour. Never use the
      // dimensions of dialog::backdrop, #mail-room, or an empty wrapper.
      if(!cover&&rect.left<=bounds.left&&rect.right>=bounds.right&&rect.top<=bounds.top&&rect.bottom>=bounds.bottom&&
        +css.opacity===1&&css.backgroundColor.startsWith('rgb(')&&!parseFloat(css.borderTopLeftRadius))
        cover=node.id||'collection';
    }
    const layout=(front?.offsetWidth||0)+'/'+(front?.offsetHeight||0)+'/'+viewport.width+'/'+viewport.height;
    if(front!==focus?.front||layout!==focus?.layout||prev!==cover){
      revision++;
      if(cover||prev){parcels?.clear();if(cover){foley?.stop();records?.quiet()}}
      if(ready&&(!sheet||focus?.front!==sheet))syncFraming(!!front);
    }
    focus={scene,active,front,layout};
  }
  function obscures(ndc){
    const x=(ndc.x+1)*viewport.width*.5,y=(1-ndc.y)*viewport.height*.5;
    for(const r of papers)if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return true;
    return false;
  }
  return {watch,refresh,changed,obscures,get cover(){return cover},get revision(){return revision},
    inspect:()=>({cover,revision,papers:papers.map(r=>[r.left,r.top,r.right,r.bottom])})};
})();

