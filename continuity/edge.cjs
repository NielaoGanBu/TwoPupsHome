// One disposable, offline Edge context per case. The web file itself is unchanged.
'use strict';
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const out=path.resolve(root,process.env.PUP_EVIDENCE||'previews/continuity');
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const write=(name,value)=>fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(value,null,2)+'\n');
const web=path.resolve(root,process.env.PUP_WEB||'两只的家.html');
const local=pathToFileURL(web).href;
async function run(body,{width=1440,height=900,verify=true,seed,scale=1}={}){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-timer-throttling']});
  try{
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:scale,offline:true,hasTouch:true});
    const page=await context.newPage(),errors=[],requests=[];
    page.setDefaultTimeout(10000);
    page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,260));errors.push(m.text().slice(0,160))}});
    page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
    if(seed)await page.addInitScript(seed=>{
      if(!localStorage.getItem('two-pups.home.v3'))localStorage.setItem('two-pups.home.v3',JSON.stringify(seed));
    },seed);
    const ready=()=>page.waitForSelector('#loading[hidden]',{state:'attached',timeout:23000});
    const settle=(frames=3)=>page.evaluate(n=>new Promise(resolve=>{
      function take(){if(--n<=0)resolve();else requestAnimationFrame(take)}
      requestAnimationFrame(take);
    }),frames);
    const key=k=>page.keyboard.press(k);
    const click=(id,attrs='')=>page.locator('[data-do="'+id+'"]'+attrs+':visible').first().click();
    const data=()=>page.evaluate(()=>houseProof.look());
    const wait=ms=>page.waitForTimeout(ms);
    const size=async(width,height)=>{await page.setViewportSize({width,height});await settle()};
    const shot=async name=>{
      const file=path.join(out,name+'.jpg');
      await page.screenshot({path:file,type:'jpeg',quality:95});
      return {file:name+'.jpg',sha256:sha(file)};
    };
    await page.goto(local+(verify?'#verify':''));await ready();await settle();
    const report={sha256:sha(web),verify,viewport:[width,height],engine:browser.version(),errors,requests};
    await body({page,context,assert,data,key,click,wait,ready,settle,size,shot,report,out,write,sha,root,web});
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  }finally{await browser.close()}
}
module.exports=(body,opt)=>run(body,opt).catch(e=>{console.error(e);process.exitCode=1});
module.exports.run=run;

