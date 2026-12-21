/* J2 L8 The Bake Sale Mystery — SMALL WINDOW gate. Inside the platform a 1366 x 520 window leaves the lesson 379 px.
   Every screen of the walk, right first and wrong first, must fit that height with its help open: no page taller than the frame, no pointer off the screen.
   Control: the same walk without the small-window rules at the end of lesson.css must fail.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/bakesale/small-gate.js */
const fs = require('fs'), os = require('os'), path = require('path'), { execFile } = require('child_process');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'bakesale'), WALK = path.join(__dirname, '..', 'walk.js');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'bs-small-')), OLD = path.join(T, 'old');
fs.cpSync(A, OLD, { recursive: true });
const css = path.join(OLD, 'hour', 'lesson.css'), txt = fs.readFileSync(css, 'utf8'), at = txt.indexOf('/* ---------- inside the platform on a 520-high window');
if (at < 0) { console.log('FAIL S0 the small-window rules are not in lesson.css'); process.exit(1); }
fs.writeFileSync(css, txt.slice(0, at));
const run = (dir, n, wrong) => new Promise(r => execFile('node', [WALK, dir, '1366', '379', 'fast', path.join(T, n)].concat(wrong ? ['wrong'] : []), { maxBuffer: 1e8 }, (e, out) => {
  const tall = (/page taller than window: (.*)/.exec(out) || [, 'NOT REPORTED'])[1], off = (out.match(/pointer off screen/g) || []).length;
  r({ ok: !e && tall === 'none' && !off, tall, off, code: e ? e.code : 0 });
}));
Promise.all([run(A, 'a', 0), run(A, 'b', 1), run(OLD, 'c', 0)]).then(([a, b, c]) => {
  const say = (ok, t, r) => console.log((ok ? 'PASS ' : 'FAIL ') + t + (ok ? '' : ' — exit ' + r.code + ', taller: ' + r.tall.slice(0, 400) + ', pointers off screen: ' + r.off));
  say(a.ok, 'S1 every screen fits 1366 x 379, right first', a); say(b.ok, 'S2 every screen fits 1366 x 379, wrong first', b);
  const caught = !c.ok && c.code === 0 && c.tall !== 'none' && c.tall !== 'NOT REPORTED'; say(caught, 'S3 control (without the small-window rules) is caught', c);
  fs.rmSync(T, { recursive: true, force: true }); process.exit(a.ok && b.ok && caught ? 0 : 1);
});
