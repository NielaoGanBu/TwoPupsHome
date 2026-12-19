// A standard build reads the pinned renderer from vendor and requires only Node.
const fs=require('node:fs'),crypto=require('node:crypto');
const rendererFile='vendor/renderer.min.js';
if(process.argv.includes('--engine')){
  const esbuild=require('esbuild');
  fs.mkdirSync('vendor',{recursive:true});
  // Both the glTF loader and WebGLRenderer must share one instance of Three.
  const out=esbuild.buildSync({
    stdin:{contents:"import * as THREE from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';export {THREE,GLTFLoader};",
      resolveDir:process.cwd()},
    target:'es2021',format:'iife',globalName:'PupRenderer',bundle:true,legalComments:'inline',write:false,minify:true
  }).outputFiles[0].text;
  fs.writeFileSync(rendererFile,out);
  fs.writeFileSync(rendererFile+'.sha256',crypto.createHash('sha256').update(out).digest('hex')+'\n');
}
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const engine=read(rendererFile);
if(crypto.createHash('sha256').update(engine).digest('hex')!==read(rendererFile+'.sha256').trim())throw Error('Renderer checksum mismatch');
const simulation=require('./simulation.cjs');
simulation.checkScene();
const audio=JSON.parse(read('sounds/credits.json')).clips,bank={};
for(const [key,clip] of Object.entries(audio)){
  const b=fs.readFileSync('sounds/'+key+'.wav');
  if(require('node:crypto').createHash('sha256').update(b).digest('hex')!==clip.wavSha256)throw Error('Sound changed: '+key);
  bank[key]=b.toString('base64');
}
const sources=['runtime/companion.js','runtime/moving.js','interior.js','contacts.js','portrait.js','household.js','lamplight.js','acoustics.js','memories.js',
 'runtime/conductor.js','runtime/transition.js','runtime/live.js','runtime/records.js','runtime/stories.js','runtime/works.js','runtime/atelier.js','runtime/collectibles.js','runtime/post.js','runtime/letters.js','runtime/unseal.js','runtime/outings.js','runtime/tailor.js','runtime/softness.js','runtime/dressing.js','runtime/foley.js','runtime/breakfast.js','runtime/cabinets.js','runtime/objects.js','runtime/extensions.js',
 'runtime/pointing.js','runtime/visibility.js','runtime/ball-sight.js','runtime/ball-attention.js','runtime/ball-life.js','runtime/observatory.js','ui/illustrations.js','ui/shell.js','ui/pages.js','trails/presents.js',
 'trails/pattern.js','trails/weave.js','trails/living.js','trails/set.js','trails/controls.js','trails/play.js','trails/wax.js','trails/kiln.js','trails/song.js','trails/dance.js',
 'runtime/main.js','keepsakes.js','verify.js','runtime/proofs.js'];
const previewPlates=process.argv.includes('--plates');
if(previewPlates)sources.push('runtime/cardart.js');
const albumArt={};
if(!previewPlates){
  const manifest=JSON.parse(read('cards/manifest.json'));
  if(Object.keys(manifest).length!==20)throw Error('Expected 20 card illustrations');
  for(const [name,m] of Object.entries(manifest)){
    const b=fs.readFileSync('cards/'+name+'.webp');
    if(crypto.createHash('sha256').update(b).digest('hex')!==m.sha256)throw Error('Card changed: '+name);
    albumArt[name]='data:image/webp;base64,'+b.toString('base64');
  }
}
const app=sources.map(f=>read(f).replace(/^import [^;]+;\s*$/gm,'')).join('\n');
const game="const {THREE,GLTFLoader}=PupRenderer;\nconst CARD_ART="+JSON.stringify(albumArt)+";const AUDIO_BANK="+JSON.stringify(bank)+';\n'+simulation.code()+'\n'+app;
const js='(()=>{"use strict";\n'+engine+'\n'+game+'\n})();';
new Function(js); // syntax validation only, no execution outside the browser
const css=['runtime/style.css','keepsakes.css','memories.css','runtime/invitations.css','runtime/atelier.css','runtime/post.css','runtime/dressing.css','runtime/unseal.css','runtime/moving.css','trails/home.css','trails/short.css'].map(read).join('\n');
const source=require('node:zlib').gzipSync(fs.readFileSync('home.glb'),{level:8}).toString('base64')
const license=read('THREE-LICENSE.txt')
const html='<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><meta name="theme-color" content="#fff4df"><title>两只的家 · 小白和小金毛</title><style>'+css+'</style></head><body><script>window.HOME="'+source+'";<\/script><script>'+js.replace(/<\/script/ig,'<\\/script')+'<\/script><!-- three.js\n'+license+' --></body></html>'
fs.writeFileSync(previewPlates?'card-atelier.tmp.html':'两只的家.html',html)
console.log('Offline build', Math.round(html.length/1024),'KB')
