/* J2 L9 Query Quest — PORT gate (SPEC section 9 test 1): the nine lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/quest/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'quest');
const WANT = {
  'hour.html': '8fbc789e460f87a4567b34a94d464e221191d2ce0931faa7f938f5e5be7380fd',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': '06b08af3ad05a356049453ad08bece508513409491b46cb2d770c6c5405db501',
  'hour/lesson.css': '5592aa2cf2a9e0c6e5c2dd25782856ecb46158c330d2c108039ed012cb2d8e8d',
  'hour/lesson.js': '8e751ebc5515bad2eaededbb46ddb28b2b90ef437e34f414ca37fe9048829a56',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': '16119b4d950e6b34fea799009cf1fdd546338e9fded6e6e9cd0e1edcb197fb97', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'd24cde7a8d04c38870c080f1668c8f8f9f646646cab14a7f2261c01744d4e0a9' /* 28 Dec 2026 (before: fb2083b5): one 'I can' line made plainer, two readers. Earlier: 28 Dec 2026 (before: 8af8fdc7): the line about the minutes left also reads right for 1 */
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
