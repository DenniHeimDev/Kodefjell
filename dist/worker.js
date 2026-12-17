import {init,compile,WASI,File,OpenFile,ConsoleStdout,PreopenDirectory} from './lib/compiler.js';

const ready=init();
const encoder = new TextEncoder();
const decoder = new TextDecoder();

async function run(module,{input='',file}){
  const bytes = [];
  const write = new ConsoleStdout(data => {
    if (bytes.length + data.length > 32768) throw Error('For mykje utskrift. Har du ei løkke som aldri stoppar?');
    bytes.push(...data);
  });
  const files = new Map();
  if (file !== undefined) files.set('tur.txt',new File(encoder.encode(file)));
  const folder = new PreopenDirectory('.',files);
  const wasi = new WASI(['tur'],[],[new OpenFile(new File(encoder.encode(input))),write,write,folder],{debug:false});
  const instance=await WebAssembly.instantiate(module,{wasi_snapshot_preview1:wasi.wasiImport});
  const status=wasi.start(instance);
  const copy=folder.dir.contents.get("kopi.txt");
  return {out:decoder.decode(Uint8Array.from(bytes)),status,copy:copy && decoder.decode(copy.data.subarray(0,32768))};
}

self.onmessage = async ({data:{source,cases}}) => {
  try {
    await ready;
    self.postMessage({phase:'compile'});
    const {module,compileOutput}=await compile({source,fileName:'main.c',flags:['-x','c','-std=c17','-Wall','-Wextra','-Werror=return-type','-Wl,--max-memory=33554432','-lm']});
    if (!module) return self.postMessage({error:compileOutput || 'Kompileringa stoppa. Sjekk main og #include.'});
    self.postMessage({phase:'run'});
    const results=[];
    for (const test of cases) {
      try {
        results.push(await run(module,test));
      } catch(e) {
        results.push({out:'',status:-1,error:String(e.message)});
      }
    }
    self.postMessage({results,warnings:compileOutput});
  } catch (e) {
    self.postMessage({error:'Klarte ikkje å køyre koden. '+e.message});
  }
};
