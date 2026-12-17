const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync, statSync } = require('node:fs');
const { load } = require('js-yaml');
const { version, build } = require('../package.json');

const metadata = load(readFileSync('release/latest.yml', 'utf8'));
const config = load(readFileSync('release/win-unpacked/resources/app-update.yml', 'utf8'));
for (const [key, value] of Object.entries(build.publish)) assert.equal(config[key], value);
const file = build.nsis.artifactName;
const setup = readFileSync('release/' + file);
const hash = createHash('sha512').update(setup).digest('base64');
assert.equal(metadata.version, version);
assert.equal(metadata.files[0].url, file);
assert.equal(metadata.files[0].sha512, hash);
assert.equal(metadata.files[0].size, setup.length);
assert.ok(statSync('release/' + file + '.blockmap').size > 0);
console.log('OK: Windows setup, SHA-512 and GitHub update metadata for ' + version);
