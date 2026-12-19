// Windows x64 offline build. Run from anywhere with node desktop/build.cjs.
// Uses only Node built-ins, the in-box .NET Framework compiler and checked files.
'use strict';
const child=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),crypto=require('node:crypto'),path=require('node:path');
const root=path.resolve(__dirname,'..');
process.chdir(root);
if(!process.env.SystemRoot)throw Error('Windows x64 and .NET Framework 4.x are required for the desktop build');
const compiler=path.join(process.env.SystemRoot,'Microsoft.NET','Framework64','v4.0.30319','csc.exe');
const hash=filename=>crypto.createHash('sha256').update(fs.readFileSync(filename)).digest('hex');
const vendor='desktop/vendor/',pinned=JSON.parse(fs.readFileSync(vendor+'webview2.json','utf8'));
for(const [name,data] of Object.entries(pinned.files)){
  if(!/^[A-Za-z0-9.]+$/.test(name)||hash(vendor+name)!==data.sha256)throw Error('SDK hash mismatch '+name);
}
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'two-pups-build-'));
const run=(cmd,args)=>child.execFileSync(cmd,cmd===compiler?args.map(a=>a.replaceAll('desktop/','desktop\\').replaceAll('vendor/','vendor\\').replaceAll('tests/','tests\\')):args,{stdio:'inherit',windowsHide:true});
const options=['/nologo','/utf8output','/codepage:65001','/platform:x64','/optimize+','/debug-','/warnaserror+','/r:System.Drawing.dll','/r:System.Web.Extensions.dll'];
const drawing=['Ink','Dogs','Motion','Stage','Props','Table','Toys'].map(n=>'desktop/'+n+'.cs');
const exe='两只的家.exe';
try{
  const studio=path.join(temp,'Studio.exe');
  if(process.argv.includes('--icon')||!fs.existsSync('desktop/pups.ico')){
    run(compiler,[...options,'/out:'+studio,...drawing,'desktop/tests/ArtStudio.cs']);
    run(studio,['icon','desktop/pups.ico']);
  }
  run(process.execPath,['build.cjs']);
  const resources={'home.html':'两只的家.html','pups.ico':'desktop/pups.ico','THREE-LICENSE.txt':'THREE-LICENSE.txt','sound.txt':'sounds/NOTICE.md'};
  for(const name of Object.keys(pinned.files))resources[name]=vendor+name;
  const parts=['Program','House','Layer','Shelf','Widget','Menu'].map(n=>'desktop/'+n+'.cs');
  const dlls=['Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll'];
  const out=path.join(temp,exe);
  run(compiler,[...options,'/target:winexe','/win32manifest:desktop/app.manifest','/win32icon:desktop/pups.ico','/r:System.Windows.Forms.dll',
    ...dlls.map(d=>'/r:'+vendor+d),...Object.entries(resources).map(([name,file])=>'/resource:'+file+','+name),
    '/out:'+out,...parts,...drawing]);
  const binary=fs.readFileSync(out);
  if(binary.toString('ascii',0,2)!=='MZ'||binary.readUInt16LE(binary.readUInt32LE(0x3c)+4)!==0x8664)throw Error('Missing x64 PE header');
  for(const [id,file] of Object.entries(resources)){
    if(binary.indexOf(fs.readFileSync(file))<0)throw Error('Missing embedded resource '+id);
  }
  fs.copyFileSync(out,exe+'.part');
  fs.renameSync(exe+'.part',exe);
  console.log(JSON.stringify({file:exe,bytes:binary.length,sha256:hash(exe),web_sha256:hash(resources['home.html']),resources:Object.keys(resources).length,webView2Sdk:pinned.version},null,2));
}finally{
  for(const name of ['Studio.exe',exe])if(fs.existsSync(path.join(temp,name)))fs.unlinkSync(path.join(temp,name));
  fs.rmdirSync(temp);
}
