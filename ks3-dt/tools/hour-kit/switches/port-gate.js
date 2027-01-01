/* J1 L7 Switches & Secrets — PORT gate (SPEC section 9 test 1): the nine lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/switches/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'switches');
const WANT = {
  'hour.html': 'a937ed278b416752502644b175d93296bdf3fafcff7fe2d4e8da3b85757ba29d',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': '3548f735624596fdc0b5cbb6926cadfa278cfe6163d727302522b6a9d78b9c16',
  'hour/lesson.css': 'ad90b8afa08c7bb7ae082fdd9d99299ae2d269e8da9131dc0495f0a39bb23d38',   // build fix 9 Dec: five letter groups stay on one row at 1536x730 (handover 35c69ab3…)
  'hour/lesson.js': '88ac5a9b4ee52024fad73fff45d58ce90a0ec796cbeae2619fee69a8ace50df0',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': '16119b4d950e6b34fea799009cf1fdd546338e9fded6e6e9cd0e1edcb197fb97', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': '1a0fb2a049e8f0eb3278ecae849cbfc9e815fe3fff2bc7a5961560e4e784fb2f' /* 28 Dec 2026 (before: 2cc7d313): the line about the minutes left also reads right for 1 */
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
