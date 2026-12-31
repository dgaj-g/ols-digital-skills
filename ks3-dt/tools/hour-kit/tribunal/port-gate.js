/* J3 L9 The Tribunal — PORT gate (SPEC section 9 test 1): the nine lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/tribunal/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'tribunal');
const WANT = {
  'hour.html': '25e582e00c03ad7c79820083427d540f3d4afb9cfcbc6ed13625c9faacbe1c6d',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': '73883dc0825a2073b27852d3b81444d9f13a332dbecc4ac98eb0cf29c96c85a8',
  'hour/lesson.css': '7408569df3e2865c1e2122d3f83e7bc3d52805d12f8b822aaef58d2f06ac6a36',
  'hour/lesson.js': '7876195d6973ea3a2541c6962891208f0ec3ae439927b1276daa88f17aa92736', /* 30 Dec 2026 (before: 0479513d): clearer words for a newcomer */
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'e720f18a686a24e11fe37957a9a1fbca95e6dab7b60d4053ccdf6b04a898bc8d' /* 30 Dec 2026 (before: 99c9c3a0): clearer words for a newcomer */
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
