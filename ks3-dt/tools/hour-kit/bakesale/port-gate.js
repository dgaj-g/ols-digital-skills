/* J2 L8 The Bake Sale Mystery — PORT gate (SPEC section 9 test 1): the nine lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/bakesale/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'bakesale');
const WANT = {
  'hour.html': 'b23e2f68d39cc91a4c189e4f460766ac21a66d55c5220db6698b615b8f36a418',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': 'eec4f7ed4a61e0bc7f233583d564d2ea0bbbe8b51cd3e5f78bc9b49e741e586a',
  'hour/lesson.css': '75a2cbe6c62df4a7f2acbc91a6f19366e8d261c101650bfe6a471bb624c376ed',
  'hour/lesson.js': 'a9b8feb6d39efbd70978da3bf9fef1198083939b888ed110eb8a1b27873080b8',
  'hour/shell.css': '6363627505db09fcf6c9e7017d13576e5b0e2a35e7f818fdea6a850e1233f6c0',
  'hour/shell.js': '29e8d83c8a7c3080996d79c645ec7a9f8c47aed6e84b788f139ac5007d8af4b9',
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': '20a868443d3b1ac90d87ca867c6c1682986f3324bbe9dac55a914f5c9fa33f70'
};
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
let bad = [];
for (const f in WANT) { const p = path.join(A, f); if (!fs.existsSync(p) || sha(fs.readFileSync(p)) !== WANT[f]) bad.push(f); }
const extra = fs.readdirSync(path.join(A, 'hour')).filter(f => !WANT['hour/' + f]);
const ctl = Buffer.from(fs.readFileSync(path.join(A, 'hour', 'strings.js'))); ctl[100] ^= 1;
const ctlFails = sha(ctl) !== WANT['hour/strings.js'];
console.log((bad.length || extra.length ? 'FAIL' : 'PASS') + ' P1 nine ported files match SPEC section 12' + (bad.length ? ' — differ: ' + bad.join(', ') : '') + (extra.length ? ' — unlisted: ' + extra.join(', ') : ''));
console.log((ctlFails ? 'PASS' : 'FAIL') + ' P1 control (strings.js with one byte changed) is caught');
process.exit(bad.length || extra.length || !ctlFails ? 1 : 0);
