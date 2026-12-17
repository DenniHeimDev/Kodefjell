const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');

async function verify(browser,url){
  const p=await browser.newPage({offline:url.startsWith('file:')});
  p.setDefaultTimeout(10000);
  const errors=[];
  p.on('pageerror',err=>{console.error(err.message);errors.push(err.message)});
  const lang=async code=>{
    await p.selectOption('#language',code);
    assert.equal(await p.getAttribute('html','lang'),code);
  };
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('kodefjell-v1')));
  const width=async w=>{
    await p.setViewportSize({width:w,height:840});
    assert.equal(await p.evaluate(()=>document.body.scrollWidth),w,'overflow '+w);
  };
  await p.goto(url);
  await p.waitForSelector('#language');
  await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.inputValue('#language'),'nn');
  await lang('nb');
  assert.equal(await p.innerText('h1'),'Veien til A');
  await p.reload();
  assert.equal(await p.inputValue('#language'),'nb');
  assert.match(await p.innerText('.path'),/Grunnleggende C/);
  for(const w of [320,360,375,390,440,441,568,768,900,901,990,1056,1071,1120,1221,1280])await width(w);
  await p.click('a.start');
  await p.click('.cm-content');
  await p.keyboard.press('Control+a');
  const code='#include <stdio.h>\nint main(void) { puts("Hei, fjell!"); }';
  await p.keyboard.insertText(code);
  await p.fill('#input','test data');
  await lang('nn');
  assert.equal(await p.inputValue('#input'),'test data');
  assert.equal((await saved()).draft['c0-0'],code);
  assert.match(await p.innerText('.cm-content'),/Hei, fjell!/);
  await p.click('#test');
  await p.waitForSelector('#feedback .success');
  await lang('nb');
  assert.match(await p.innerText('#feedback'),/godkjent/);
  assert.match(await p.innerText('#run'),/Kjør kode/);
  await p.click('#feedback .primary');
  await p.click('.quiz [data-i="1"]');
  await lang('nn');
  await p.click('#answer');
  await lang('nb');
  assert.match(await p.innerText('#feedback'),/Riktig svar/);
  assert.equal(Object.keys((await saved()).done).length,2);
  await p.click('nav a[href="#eksamen"]');
  await p.check('input[value="90"]');
  await lang('nn');
  assert(await p.isChecked('input[value="90"]'));
  await p.click('[data-act=begin]');
  await p.click('.quiz [data-i="2"]');
  const attempt=(await saved()).attempt;
  await lang('nb');
  assert.deepEqual((await saved()).attempt,attempt);
  assert.match(await p.innerText('.quiz'),/The build process/);
  await p.click('[data-act=finish]');
  await p.click('[data-act=submit]');
  await p.waitForSelector('.report');
  assert.match(await p.innerText('h1'),/^8 out of 100/);
  await lang('nn');
  assert.match(await p.innerText('.report'),/Decisions, arrays and functions/);
  for(const [i,title,correct] of [[1,'Linker errors',1],[2,'Compiler diagnostics',3]]){
    await p.click('nav a[href="#eksamen"]');
    await p.click('[data-act=paper][data-i="'+i+'"]');
    assert.equal(await p.locator('.subject').count(),14);
    await p.click('[data-act=begin]');
    await p.click('.quiz [data-i="'+correct+'"]');
    await p.reload();
    await p.waitForSelector('.quiz');
    assert.match(await p.innerText('.quiz'),new RegExp(title));
    assert.equal((await saved()).attempt.paper,i);
    await p.click('.examsteps a[href="#eksamen/e2"]');
    await p.waitForSelector('.cm-content');
    assert.equal(await p.getAttribute('main','lang'),'en');
    assert.match(await p.innerText('main'),/Run code/);
    assert.doesNotMatch(await p.innerText('main'),/[æøå]/i);
    await p.click('[data-act=finish]');
    await p.click('[data-act=submit]');
    await p.waitForSelector('.report');
    assert.match(await p.innerText('h1'),/^8 out of 100/);
  }
  await p.click('nav a[href="#eksamen"]');
  await p.click('[data-act=paper][data-i="0"]');
  await p.click('a[href="#eksamen/resultat/0"]');
  await p.reload();
  await p.waitForSelector('.report');
  assert.match(await p.innerText('.report'),/The build process/);
  assert.deepEqual(errors,[]);
  console.log('Verified',url);
  await p.close();
}

(async()=>{
  const {courses}=await import('../dist/bokmal.js');
  {
    const nb=courses.nb.all,nn=courses.nn.all;
    assert.equal(nb.length,nn.length);
    for(const [i,item] of nb.entries()){
      assert.notEqual(item.question,nn[i].question,item.id);
      assert.equal(item.answers?.length,nn[i].answers?.length);
      for(const k of ['id','correct','xp','points','tests','starter','tail','solution','sample'])
        assert.deepEqual(item[k],nn[i][k],item.id+' '+k);
    }
  }
  const browser=await chromium.launch({executablePath:process.env.BROWSER});
  try{
    await verify(browser,process.env.TEST_URL||'http://127.0.0.1:5173/');
    await verify(browser,pathToFileURL(resolve(__dirname,'../../Kodefjell.html')).href);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
