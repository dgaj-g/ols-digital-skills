/* J2 L8 The Bake Sale Mystery — PORT gate (SPEC section 9 test 1): the nine lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/bakesale/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'bakesale');
/* 22 Dec 2026, the fun rebuild: engine.js, lesson.js, lesson.css and strings.js changed (a suspect line-up, an order desk with a clock,
   the race before the catch, a second Jack, an accusation, a case ladder and Set your own case). See SPEC section 12. */
const WANT = {
  'hour.html': 'b23e2f68d39cc91a4c189e4f460766ac21a66d55c5220db6698b615b8f36a418',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': 'bb527ebac7a6102b8555e53d5ba4769309b22ea1fb7a8f3ead596c646c0a006c',
  'hour/lesson.css': 'fe3f914b96ac31ad42eb43d641e7299c0015d474174cbd20f55c0d44d3f72701',
  'hour/lesson.js': 'b7b45a999a97d5f01222050847155d508e2a7ae25b74c22f0ce650ae7447cfc9',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'bc1231639cc29b59864c517e01d71c5961e4b3772b6cd2d61e71ce49af2e909b' /* 28 Dec 2026 (before: acadd800): the line about the minutes left also reads right for 1 */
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
