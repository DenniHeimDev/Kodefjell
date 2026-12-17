import {execute} from './runner.js';

export function clean(s) {
  return s.replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,'').replace(/\n$/,'');
}
export async function check(t,src,progress) {
  const result=await execute(src+(t.tail||''),t.tests,progress);
  if(result.error) return result;
  const stripped=src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,' ');
  const word=name=>new RegExp('(?:^|\\W)'+name.replace('.','\\.')+'(?:\\W|$)').test(stripped);
  if(t.need && !word(t.need)) return {error:'Bruk '+t.need+' i løysinga di, slik oppgåva ber om.'};
  if(t.ban && word(t.ban)) return {error:'Prøv å løyse denne oppgåva utan '+t.ban+'.'};
  result.results.forEach((r,i)=>{
    const test=t.tests[i];
    const expected=clean(test.out),actual=clean(r.out);
    r.pass=r.status===0 && (actual===expected || actual===t.previousOutput?.[expected]) && (test.copy===undefined||test.copy===r.copy);
  });
  result.pass=result.results.every(r=>r.pass);
  return result;
}
