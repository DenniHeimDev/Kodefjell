let worker, pending, runs=0;
function openWorker() {
  worker ||= new Worker(new URL('./worker.js',import.meta.url),{type:'module'});
  return worker;
}
export function stop() {
  worker?.terminate();
  worker = null;
  pending?.({error:'Køyringa vart stoppa.'});
}
export function execute(source,cases,progress=()=>{}) {
  if (pending) stop();
  return new Promise(resolve=>{
    if (++runs % 8 === 0) stop();
    const w=openWorker();
    function done(result) {
      clearTimeout(clock);
      pending=null;
      resolve(result);
    }
    function abort(error) {
      done({error});
      stop();
    }
    pending=done;
    let clock = setTimeout(()=>abort('Kompilatoren tok for lang tid å laste. Prøv igjen.'),90000);
    w.onerror=()=>abort('Kompilatoren starta ikkje. Last inn sida på nytt og prøv igjen.');
    w.onmessage=({data})=>{
      if (!data.phase) return done(data);
      clearTimeout(clock);
      progress(data.phase);
      clock=data.phase==='compile'
        ? setTimeout(()=>abort('Kompileringa tok for lang tid.'),14000)
        : setTimeout(()=>abort('Tidsgrensa er nådd. Sjekk om løkka di stoppar.'),2800);
    };
    w.postMessage({source,cases});
  });
}
