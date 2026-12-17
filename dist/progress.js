const format = 'kodefjell-v1';

export function downloadProgress(state, date) {
  const link = document.createElement('a');
  const data = new Blob([JSON.stringify({format, state})], {type:'application/json'});
  link.href = URL.createObjectURL(data);
  link.download = 'Kodefjell-' + date + '.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href), 30000);
}

const text = x => typeof x === 'string';
const flag = x => typeof x === 'boolean';
const date = x => text(x) && /^\d{4}-\d{2}-\d{2}$/.test(x);
const goal = n => [1,3,5,8].includes(n);
const record = (o, key, value) => o && typeof o === 'object' && !Array.isArray(o) &&
  Object.entries(o).every(([k,v])=>key(k) && value(v));
const array = (a, valid) => Array.isArray(a) && a.every(valid);
const lesson = k => /^c(?:[0-9]|1[01])-[0-3]$/.test(k);
const question = k => /^e(?:[0-9]|1[0-3])$/.test(k);
const validPaper = n => n===undefined || [0,1,2].includes(n);
const answers = o => record(o,question,x=>text(x)||[0,1,2,3].includes(x));

export async function readProgress(file) {
  if(file.size>8*1024*1024)throw Error('For stor fil');
  const {format:version,state:s}=JSON.parse(await file.text(),(k,v)=>{
    if(k==='__proto__'||k==='constructor'||k==='prototype') throw Error('Ugyldig nøkkel');
    return v;
  });
  if(version!==format || !s || (s.language!==undefined && !['nn','nb'].includes(s.language)) || !text(s.name) || ![15,5,7,11,2].includes(s.avatar) ||
    !goal(s.goal) || !flag(s.sound) || !record(s.done,lesson,date) ||
    !record(s.seen,lesson,flag) || !record(s.draft,k=>lesson(k)||k==='lab',text) ||
    !record(s.dates,date,n=>Number.isInteger(n)&&n>=0&&n<=48) || !array(s.rewards,date) ||
    !array(s.results,r=>r && validPaper(r.paper) && (r.answers===undefined || answers(r.answers)) && date(r.date) && Number.isFinite(r.score) &&
      array(r.details,flag) && r.details.length===14) ||
    (s.latestAnswers!==undefined && !answers(s.latestAnswers)) ||
    (s.nextGoal && !(date(s.nextGoal.date)&&goal(s.nextGoal.n))) ||
    (s.labInput!==undefined && !text(s.labInput)) ||
    (s.attempt && !(validPaper(s.attempt.paper) && answers(s.attempt.answers) && record(s.attempt.grades,question,flag) &&
      (s.attempt.deadline===null || Number.isSafeInteger(s.attempt.deadline)))))
    throw Error('Ugyldig framgangsfil');
  return s;
}
