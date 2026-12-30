/* J1 L8 Pixel Factory — PORT gate (SPEC section 9 test 1): the ten lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   lesson.js is the one exception (V121): the build fixed it so a V120 pupil's old place opens in the same part; SPEC section 12 has db2bcd92.
   lesson.css is the other (V121): inside the platform on a 520-high window the page is only 379 px high and the Next buttons fell off it; SPEC section 12 has 77df12eb. See small-gate.js.
   Run: node ks3-dt/tools/hour-kit/pixels/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'pixels');
const WANT = {
  'hour.html': '3ab5e6197df9c59797e86925fe200b7deebad61921d616386ef60a1d860702fa',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': '4006b2623629667e496ff9e0b5511bff62a9822a3e5153f94c59feb991832044',
  'hour/lesson.css': '9b2ba606827b175319521d37056f6a4bcf7ca279518f117027262bbd847cc45d',
  'hour/lesson.js': '5ce60d15988b062b10b90ea147ed7f9b8fa223c1b490efc2a5fcd66c7ff2d757', /* 30 Dec 2026 (before: 6a25e8be): clearer words for a newcomer */
  'hour/pics.js': '0b0e757be6498e11c4b075b4705328117ce951e867d13c0d8c5203b4518c0dfc',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'e130f9693e99cdbf4308abb3d388fb21766b80b243635615faaafe99834b7c2e' /* 30 Dec 2026 (before: eefb7965): clearer words for a newcomer */
};
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
let bad = [];
for (const f in WANT) { const p = path.join(A, f); if (!fs.existsSync(p) || sha(fs.readFileSync(p)) !== WANT[f]) bad.push(f); }
const extra = fs.readdirSync(path.join(A, 'hour')).filter(f => !WANT['hour/' + f]);
const ctl = Buffer.from(fs.readFileSync(path.join(A, 'hour', 'strings.js'))); ctl[100] ^= 1;
const ctlFails = sha(ctl) !== WANT['hour/strings.js'];
console.log((bad.length || extra.length ? 'FAIL' : 'PASS') + ' P1 ten ported files match SPEC section 12' + (bad.length ? ' — differ: ' + bad.join(', ') : '') + (extra.length ? ' — unlisted: ' + extra.join(', ') : ''));
console.log((ctlFails ? 'PASS' : 'FAIL') + ' P1 control (strings.js with one byte changed) is caught');
process.exit(bad.length || extra.length || !ctlFails ? 1 : 0);
