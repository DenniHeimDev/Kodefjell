// Pass the packaged Kodefjell.exe to exercise the exact Windows build before release.
const { _electron: electron } = require('playwright-core');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { resolve, join } = require('node:path');

const profile = mkdtempSync(join(tmpdir(), 'kodefjell-test-'));
const executable = process.argv[2];
const launch = () => electron.launch({
  executablePath: executable ? resolve(executable) : require('electron'),
  args: ['--user-data-dir=' + profile, ...(executable ? [] : [resolve(__dirname, '..')])]
});

(async () => {
  let app = await launch();
  try {
    const page = await app.firstWindow();
    page.setDefaultTimeout(20000);
    page.on('pageerror', console.error);
    page.on('console', msg => { if (msg.type() === 'error') console.error(msg.text()); });
    await page.waitForSelector('.hero');
    assert.equal(await page.evaluate(() => typeof require), 'undefined');
    assert.equal(await page.evaluate(() => !!window.kodefjell), true);
    await page.click('.profile');
    if (executable) {
      assert.equal(await page.locator('[data-act=updates]').count(), 1);
      assert.equal(await page.evaluate(() => window.kodefjell.version), require('../package.json').version);
    }
    await page.click('dialog summary');
    const backup = {
      format: 'kodefjell-v1',
      state: { name: 'Turkamerat', avatar: 15, sound: false, goal: 3, done: {},
        draft: {}, seen: {}, dates: {}, rewards: [], results: [] }
    };
    page.once('dialog', d => d.accept());
    await page.setInputFiles('#restoreFile', {
      name: 'Kodefjell.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup))
    });
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('kodefjell-v1'))?.name === 'Turkamerat');
    await page.waitForSelector('dialog[open]', { state: 'hidden' });
    await page.click('a.start');
    await page.click('.cm-content');
    await page.keyboard.press('Control+a');
    await page.keyboard.insertText('#include <stdio.h>\nint main(void){puts("Hei, fjell!");}');
    await page.click('#test');
    await page.waitForSelector('#feedback .success').catch(async error => {
      console.error(await page.innerText('#feedback'));
      throw error;
    });
    await app.close();
    app = await launch();
    const reopened = await app.firstWindow();
    await reopened.waitForSelector('.overall:has-text("1 av 48")');
    const saved = await reopened.evaluate(() => JSON.parse(localStorage.getItem('kodefjell-v1')));
    assert.equal(saved.name, 'Turkamerat');
    assert.match(saved.draft['c0-0'], /Hei, fjell!/);
    await reopened.click('nav a[href="#eksamen"]');
    await reopened.click('[data-act=paper][data-i="2"]');
    await reopened.click('[data-act=begin]');
    await reopened.click('.quiz [data-i="3"]');
    await reopened.click('[data-act=finish]');
    await reopened.click('[data-act=submit]');
    await reopened.waitForSelector('.report');
    assert.equal(await reopened.innerText('h1'),'8 out of 100 points');
    assert.match(await reopened.innerText('.report'), /Practice exam C/i);
    console.log('OK: practice exam C, import, local C compiler, persistent progress and code after restart');
  } finally {
    await app.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; })
  .finally(() => rmSync(profile, { recursive: true, force: true, maxRetries: 5 }));
