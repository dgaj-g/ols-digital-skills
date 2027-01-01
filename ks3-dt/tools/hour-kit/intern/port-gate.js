/* J3 L8 The Intern — PORT gate (SPEC section 9 test 1): the nine lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/intern/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'intern');
const WANT = {
  'hour.html': 'e056222d7e034f2cb54c25e5ee106c03ffa6fb560dae7fc279aca1a007df6d8d',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': 'bc142e61b8d9fc08c954264471a89953051894ba9ec48da0b956cfc370533344',
  'hour/lesson.css': '4ae2921d8f7a363fb2c3bf32f4da4ec04b810487a0a645b1740ba1846103f285',
  'hour/lesson.js': '80600f242b693a561668ba501511d930861bb81f58ea216c96fe199cda380fbd',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': '5b51b13433e776424cf81a1a6d522e8d6197e5403421610b29914a145c971624' /* 28 Dec 2026 (before: 3b1bb84d): one 'I can' line made plainer, two readers. Earlier: 28 Dec 2026 (before: eb146856): the line about the minutes left also reads right for 1 */
};
const VEN = path.join(A, '..', 'vendor', 'skulpt');
const SK = { 'skulpt.min.js': '1a319d8eedf314dba5af2444313e3cf2ac072a335df0f5100277e8f49b64eae9', 'skulpt-stdlib.js': 'e3ecccbc17c6164d19ed3c5561aaaeb752c38c8efa2d88b62b5fb7a7e1b086a7' };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
let bad = [];
for (const f in WANT) { const p = path.join(A, f); if (!fs.existsSync(p) || sha(fs.readFileSync(p)) !== WANT[f]) bad.push(f); }
const skBad = Object.keys(SK).filter(f => sha(fs.readFileSync(path.join(VEN, f))) !== SK[f]);
console.log((skBad.length ? 'FAIL' : 'PASS') + ' P2 the platform Skulpt files match SPEC section 12' + (skBad.length ? ' — differ: ' + skBad.join(', ') : ''));
if (skBad.length) bad.push('skulpt');
const extra = fs.readdirSync(path.join(A, 'hour')).filter(f => !WANT['hour/' + f]);
const ctl = Buffer.from(fs.readFileSync(path.join(A, 'hour', 'strings.js'))); ctl[100] ^= 1;
const ctlFails = sha(ctl) !== WANT['hour/strings.js'];
console.log((bad.length || extra.length ? 'FAIL' : 'PASS') + ' P1 nine ported files match SPEC section 12' + (bad.length ? ' — differ: ' + bad.join(', ') : '') + (extra.length ? ' — unlisted: ' + extra.join(', ') : ''));
console.log((ctlFails ? 'PASS' : 'FAIL') + ' P1 control (strings.js with one byte changed) is caught');
process.exit(bad.length || extra.length || !ctlFails ? 1 : 0);
