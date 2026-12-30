/* J1 L9 Sound Booth — PORT gate (SPEC section 9 test 1): the nine lesson files served to pupils
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/booth/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'booth');
const WANT = {
  'hour.html': '802b9a1aa5c1c736e86924c5d918864912b616ebcd965c23fa5d74953f804bc6',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': '2dc75628af265214ec7ffd586ed94a585908b372b47f4c494f27f6de3210c9b0',
  'hour/lesson.css': '78d54ab33dfc3052e9627d5223e698d250bc3a62e6fbe2f93ed4124b0addd492', /* 30 Dec 2026 (before: e023ac4c): clearer words for a newcomer */
  'hour/lesson.js': 'fd89f3fc80884387b5e063eb70f517101867a934607ab4f47daadbdcfe0a26d3', /* 30 Dec 2026 (before: 6bcc5f7a): clearer words for a newcomer */
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'ed2a067ac6ccf454a90ef3923f07d383e57bb87394c558a91908982db0814429' /* 30 Dec 2026 (before: 5957069a): clearer words for a newcomer */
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
