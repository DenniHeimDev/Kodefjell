const {chromium}=require('playwright-core')
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER})
 try {
  const p=await browser.newPage();
  p.on('console',m=>console.log(m.text()))
  await p.goto(process.env.TEST_URL||'http://127.0.0.1:5173/');
  const summary=await p.evaluate(async()=>{
   let {all}=await import('/course.js'),{exams}=await import('/exam.js'),{check}=await import('/check.js');
   const issues=[];
   let tests=0;
   for (const item of all.concat(exams.flat())) {
     if(item.answers) {
       if(!item.answers[item.correct]||!item.why) issues.push(item.id);
       continue;
     }
     console.log(item.id);
     const result=await check(item,item.solution);
     if(!result.pass) issues.push({id:item.id,result});
     const start=await check(item,item.starter);
     if(start.pass) issues.push({id:item.id,acceptedStarter:true});
     tests+=item.tests.length;
   }
   return {issues,tests,points:exams.map(exam=>exam.reduce((n,t)=>n+t.points,0))}
  });
  console.dir(summary,{depth:null});
  assert.deepEqual(summary.points,[100,100,100]);
  assert.deepEqual(summary.issues,[]);
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
