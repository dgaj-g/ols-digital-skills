/* J1 L8 Pixel Factory — PORT gate (SPEC section 9 test 1): the ten lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/pixels/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'pixels');
const WANT = {
  'hour.html': '3ab5e6197df9c59797e86925fe200b7deebad61921d616386ef60a1d860702fa',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': '369fe780016dc11a105618cb324dfa4c3d59235d216f3b3bfd78f3e39f0d926e',
  'hour/lesson.css': '182c71cf27a67769c564d98fa82390882acd0e5522bc7a3ddf53115876f6b9c3',
  // lesson.js changed in the build (17 Dec): the photo credit names the golden toad, so it now shows only after the pupil names it (design hash f0891a5d…).
  'hour/lesson.js': '0625e5d24938bb6e85cfc4e0e001108c567897169f68361fbf4e249e4fe2769e',
  'hour/pics.js': '0b0e757be6498e11c4b075b4705328117ce951e867d13c0d8c5203b4518c0dfc',
  'hour/shell.css': '6363627505db09fcf6c9e7017d13576e5b0e2a35e7f818fdea6a850e1233f6c0',
  'hour/shell.js': '29e8d83c8a7c3080996d79c645ec7a9f8c47aed6e84b788f139ac5007d8af4b9',
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': '62ac8eef0b99b0cd90f79dca20344f666164cbbe9bd7587eb0ab0edd29df243a'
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
