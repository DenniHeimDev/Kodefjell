const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { createUpdateCheck } = require('../desktop/updates.cjs');

function setup(...responses) {
  const calls = [], messages = [];
  const updater = Object.assign(new EventEmitter(), {
    async checkForUpdates() {
      calls.push('check');
      return { isUpdateAvailable: true, updateInfo: { version: '1.2.0' } };
    },
    async downloadUpdate() { calls.push('download'); },
    quitAndInstall() { calls.push('restart'); }
  });
  const win = { isDestroyed: () => false, setProgressBar() {} };
  const dialog = {
    async showMessageBox(parent, data) {
      messages.push(data);
      return { response: responses.shift() };
    }
  };
  return { calls, messages, updater, check: createUpdateCheck(updater, win, dialog, '1.0.0') };
}

test('automatic check offers a new version and respects a refusal', async () => {
  const { check, updater, calls, messages } = setup(1);
  assert.equal(updater.autoDownload, false);
  assert.equal(updater.allowDowngrade, false);
  await check(false, 'nn');
  assert.deepEqual(calls, ['check']);
  assert.match(messages[0].message, /1\.2\.0/);
});

test('only downloads once, then restarts on request', async () => {
  const { check, calls } = setup(0, 0);
  await Promise.all([check(false, 'nn'), check(true, 'nn')]);
  assert.deepEqual(calls, ['check', 'download', 'restart']);
});

test('a manual check during startup gets feedback even when already up to date', async () => {
  const { check, updater, messages } = setup();
  updater.checkForUpdates = async () => ({ isUpdateAvailable: false });
  await Promise.all([check(false, 'nn'), check(true, 'nn')]);
  assert.equal(messages.length, 1);
  assert.match(messages[0].detail, /nyaste/);
});

test('install on exit can be changed to restart now without a new download', async () => {
  const { check, updater, calls } = setup(0, 1, 0);
  await check(true, 'nb');
  assert.equal(updater.autoInstallOnAppQuit, true);
  assert.deepEqual(calls, ['check', 'download']);
  await check(true, 'nb');
  assert.deepEqual(calls, ['check', 'download', 'restart']);
});

test('offline startup is quiet, manual checks give feedback and can retry', async () => {
  const { check, updater, messages } = setup();
  updater.checkForUpdates = async () => { throw Error('offline'); };
  await check(false, 'nn');
  assert.equal(messages.length, 0);
  await check(true, 'nn');
  assert.match(messages[0].message, /ikkje/);
  updater.checkForUpdates = async () => ({ isUpdateAvailable: false });
  await check(true, 'nb');
  assert.match(messages[1].detail, /nyeste/);
});

test('a failed download reports an error and never restarts', async () => {
  const { check, updater, calls, messages } = setup(0);
  updater.downloadUpdate = async () => { throw Error('checksum mismatch'); };
  await check(false, 'nn');
  assert.equal(messages.length, 2);
  assert.match(messages[1].message, /ikkje/);
  assert.deepEqual(calls, ['check']);
});
