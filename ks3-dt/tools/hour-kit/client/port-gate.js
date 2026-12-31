/* J3 L10 Client Files — PORT gate (SPEC section 9 test 1): the nine lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/client/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'client');
const WANT = {
  'hour.html': 'f943539dd0a52bb0b2d0a21b31748db023690fd0dd4608eae39716a34ecce3a8',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': '7b02c7cb87cd554f6221c2b12b4d543590eef2468f1e5627f95e9488274b9a5e',
  'hour/lesson.css': 'f8c9331fd32c7720908c991e995d85679e2bef328caf2a1378701084b4feeb0f',
  'hour/lesson.js': '98457059b47f1c42f7922466be9cf1c2b60e3e6fb8cb67965ca527ac476ab31c', /* 30 Dec 2026 (before: 77ecf92a): clearer words for a newcomer */
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  /* 24 Dec 2026 (PR 255): the hook's opening screen cut from 32 words to 25 or fewer (say + rival lines); no other line changed */
  'hour/strings.js': 'af0d665dc49d9190185dbcb37818596f40e66a42f1b7da429fff08dc5a56e6a0' /* 30 Dec 2026 (before: c6777f6e): clearer words for a newcomer */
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
