// Run with "node offline.mjs" to make the portable HTML from the static site.
// All script imports, the worker, fonts, art and C toolchain live in one file.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = path => readFileSync(new URL('./dist/'+path,import.meta.url));
const string = path => read(path).toString();
function uri(path) {
  const type = {svg:'image/svg+xml',png:'image/png',webp:'image/webp',woff2:'font/woff2'}[path.split('.').pop()];
  if(!type)throw Error('Unsupported asset: '+path);
  return 'data:'+type+';base64,'+read(path).toString('base64');
}

const scripts = {};
// Dependencies precede their importers. A blob URL works with file:// on
// browsers which disallow importing JS from neighbouring files.
for(const name of ['lib/compiler.js','worker.js','runner.js','check.js','lib/editor.js',
  'course.js','exam.js','bokmal.js','icons.js','progress.js','app.js'])scripts[name]=string(name);

function edit(name, target, replacement) {
  if(!scripts[name].includes(target))throw Error('Missing offline target in '+name+': '+target);
  scripts[name]=scripts[name].replaceAll(target,()=>replacement);
}
// A file:// worker has an opaque origin. It can't always import sibling blob
// modules or fetch their URLs. Bundle it as a classic worker and send the
// compressed compiler files as immutable Blobs on the first job instead.
edit('lib/compiler.js','await fetch(new URL(I+".bin",import.meta.url))','new Response(offlineBinaries[I])');
edit('lib/compiler.js','import.meta.url','self.location.href');
const compiler=scripts['lib/compiler.js'].replace(/export\{([^}]+)\};\s*$/,(_,list)=>{
  const fields=list.split(',').map(pair=>{
    const [local,name]=pair.split(' as ');
    return name?name+':'+local:local;
  });
  return 'return {'+fields.join(',')+'};';
});
if(compiler===scripts['lib/compiler.js'])throw Error('Unexpected compiler exports');
delete scripts['lib/compiler.js'];
edit('worker.js',"import {init,compile,WASI,File,OpenFile,ConsoleStdout,PreopenDirectory} from './lib/compiler.js';",
  'let offlineBinaries;\nconst {init,compile,WASI,File,OpenFile,ConsoleStdout,PreopenDirectory}=(()=>{'+compiler+'})();');
edit('worker.js','const ready=init();','let ready;');
edit('worker.js','await ready;','await (ready ||= init());');
edit('worker.js','self.onmessage = async ({data:{source,cases}}) => {',
  'self.onmessage = async ({data:{source,cases,files}}) => { if(files){offlineBinaries=files;return;}');
edit('runner.js',"worker ||= new Worker(new URL('./worker.js',import.meta.url),{type:'module'});",
  "if(!worker){worker=new Worker('./worker.js');worker.postMessage({files:window.offlineFiles});}");
edit('app.js','art/logo.svg',uri('art/logo.svg'));
edit('app.js','const spriteURL=n=>`art/${n}.webp`;',
  'const sprites='+JSON.stringify(Array.from({length:16},(_,n)=>uri('art/'+n+'.webp')))+';\nconst spriteURL=n=>sprites[n];');
edit('app.js',' Første nedlasting er om lag 25 MB.','');
edit('app.js',' Første nedlasting er på omtrent 25 MB.','');

const binaries = Object.fromEntries(['clang','lld','sysroot'].map(name =>
  [name,read('lib/'+name+'.bin').toString('base64')]));
const css = string('style.css').replace(/url\(([^)]+)\)/g, (_,path)=>'url('+uri(path)+')');
const embed = obj => JSON.stringify(obj).replaceAll('<','\\u003c');

async function bootstrap() {
  const data = document.getElementById('offline-data');
  const {scripts,binaries} = JSON.parse(data.textContent);
  data.remove();
  const urls = {};
  const file = (content,type) => URL.createObjectURL(new Blob([content],{type}));
  window.offlineFiles={};
  for(const [name,encoded] of Object.entries(binaries)){
    const raw=atob(encoded);
    const bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    window.offlineFiles[name]=new Blob([bytes]);
  }
  for(const [name,source] of Object.entries(scripts)){
    let code=source.replace(/(['"])\.\/([\w./-]+\.js)\1/g,(_,quote,id)=>{
      if(!urls[id])throw Error('Missing module: '+id);
      return JSON.stringify(urls[id]);
    });
    urls[name]=file(code,'text/javascript');
  }
  await import(urls['app.js']);
}

const html=string('index.html')
  .replace('art/logo.svg',uri('art/logo.svg'))
  .replace(/<link rel="preload".*>\s*/g,'')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="./app.js"></script>',()=>`
<noscript>Opne Kodefjell i ein nettlesar med JavaScript aktivert.</noscript>
<script type="application/json" id="notices">${embed(string('lib/NOTICE.txt'))}</script>
<script type="application/json" id="offline-data">${embed({scripts,binaries})}</script>
<script type="module">
(${bootstrap.toString()})().catch(e=>{
  console.error(e);
  document.querySelector('main').textContent='Klarte ikkje å starte Kodefjell. Prøv å opne HTML-fila i Chrome eller Edge.';
});
</script>`);
const dest=fileURLToPath(new URL('../Kodefjell.html',import.meta.url));
writeFileSync(dest,html);
console.log(dest,Math.round(Buffer.byteLength(html)/1048576)+' MiB');
