// Run after "node offline.mjs". Uses playwright-core and BROWSER if supplied.
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER});
 try{
   const page=await browser.newPage({offline:true});
   const faults=[];
   page.setDefaultTimeout(12000);
   page.on('pageerror',e=>{console.error(e.message);faults.push(e.message)});
   page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))});
   page.on('request',r=>{if(/^https?:/.test(r.url()))faults.push(r.url())});
   await page.goto(pathToFileURL(resolve(__dirname,'../../Kodefjell.html')).href);
   await page.waitForSelector('.hero');
   assert(await page.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth>0)));
   await page.click('a.start');
   await page.waitForSelector('.cm-content');
   await page.click('#test');
   await page.waitForSelector('#feedback .fail');
   console.log('Empty answer:',await page.innerText('#feedback'));
   await page.click('.cm-content');
   await page.keyboard.press('Control+a');
   await page.keyboard.insertText('#include <stdio.h>\nint main(void){puts("Hei, fjell!");}');
   await page.click('#test');
   await page.waitForSelector('#feedback .success');
   console.log('Valid answer:',await page.innerText('#feedback'));
   await page.reload();
   await page.waitForSelector('.cm-content');
   assert.match(await page.innerText('.cm-content'),/Hei, fjell!/);
   await page.click('.profile');
   await page.click('dialog summary');
   const pending=page.waitForEvent('download');
   await page.click('[data-act=backup]');
   const file=await pending;
   await page.evaluate(()=>localStorage.clear());
   await page.goto(page.url().split('#')[0]+'#sti');
   await page.reload();
   await page.click('.profile');
   await page.click('dialog summary');
   page.once('dialog',d=>d.accept());
   await page.setInputFiles('#restoreFile',await file.path());
   await page.waitForSelector('.overall:has-text("1 av 48")');
   await page.click('nav a[href="#lab"]');
   await page.waitForSelector('.cm-content');
   await page.click('[data-act=example][data-i="3"]');
   await page.click('[data-act=replace]');
   await page.click('#run');
   await page.waitForSelector('.output .example');
   assert.match(await page.innerText('.output'),/Dalen\nToppen/);
   await page.click('nav a[href="#eksamen"]');
   await page.click('[data-act=begin]');
   await page.waitForSelector('.quiz');
   assert.deepEqual(faults,[]);
   console.log('OK: no network, persistent drafts, backup/restore, file I/O, exam');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
