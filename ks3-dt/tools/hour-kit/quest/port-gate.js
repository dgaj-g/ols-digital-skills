/* J2 L9 Query Quest — PORT gate (SPEC section 9 test 1): the nine lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/quest/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'quest');
const WANT = {
  'hour.html': '8fbc789e460f87a4567b34a94d464e221191d2ce0931faa7f938f5e5be7380fd',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': '06b08af3ad05a356049453ad08bece508513409491b46cb2d770c6c5405db501',
  'hour/lesson.css': '4e320436a3a8a69f0a6e58fe3735ee50c8b49b14f39e52346ecec95e0d8c52cf',
  'hour/lesson.js': 'b471c18e0359660d6edc5c4e87595482960d91c00a2f28b798d0b86cb380c174',
  'hour/shell.css': '6363627505db09fcf6c9e7017d13576e5b0e2a35e7f818fdea6a850e1233f6c0',
  'hour/shell.js': '29e8d83c8a7c3080996d79c645ec7a9f8c47aed6e84b788f139ac5007d8af4b9',
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'fb2083b5cbe04d4a0a58153f568f8b6a084ae6424a635051f2a0a1fd508f3db1' /* 28 Dec 2026 (before: 8af8fdc7): the line about the minutes left also reads right for 1 */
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
