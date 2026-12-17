const { test } = require('node:test');
const assert = require('node:assert/strict');

test('all papers keep the same topics, points and question types',async()=>{
  const {exams}=await import('../dist/exam.js');
  const {chapters}=await import('../dist/course.js');
  assert.equal(exams.length,3);
  for(const paper of exams){
    assert.deepEqual(paper.map(t=>t.ch),[0,1,2,3,4,5,5,6,7,6,8,9,10,11]);
    assert.deepEqual(paper.map(t=>t.points),[8,8,9,5.5,6,5.5,8,6,8,5,6,10,8,7]);
    assert.deepEqual(paper.filter(t=>t.answers).map(t=>t.index),[0,1,5,9,12]);
    const totals=[0,0,0,0];
    for(const task of paper){
      totals[chapters[task.ch].group]+=task.points;
      assert.doesNotMatch(JSON.stringify(task),/[æøå]|Skriv koden din her/i);
      if(task.answers)assert.ok(task.answers[task.correct] && task.why);
      else assert.ok(task.tests.length>=3 && task.solution && task.hint);
    }
    assert.deepEqual(totals,[25,25,25,25]);
  }
  assert.equal(new Set(exams.flat().map(t=>t.title)).size,42);
});

test('progress backups distinguish papers and still accept earlier backups',async()=>{
  const {readProgress}=await import('../dist/progress.js');
  const result={date:'2026-12-17',score:8,details:Array(14).fill(false)};
  const state={name:'Test',avatar:15,sound:false,goal:3,done:{},seen:{},dates:{},rewards:[],draft:{},
    results:[result],latestAnswers:{e0:2}};
  const read=()=>readProgress(new Blob([JSON.stringify({format:'kodefjell-v1',state})]));
  assert.deepEqual(await read(),state);
  result.answers=state.latestAnswers;
  delete state.latestAnswers;
  state.attempt={paper:2,answers:{e1:1},deadline:null,grades:{}};
  assert.deepEqual(await read(),state);
  state.attempt.paper=3;
  await assert.rejects(read);
});

test('legacy drafts can use their original function signatures',async()=>{
  const {exams,forLegacyDraft}=await import('../dist/exam.js');
  const task=exams[0][7];
  const old=forLegacyDraft(task,'int verdi(struct Vare v){ return v.tal*v.pris; }');
  assert.match(old.tail,/struct Vare/);
  assert.match(old.tail,/verdi\(v\)/);
  assert.equal(forLegacyDraft(task,task.solution),task);
});
