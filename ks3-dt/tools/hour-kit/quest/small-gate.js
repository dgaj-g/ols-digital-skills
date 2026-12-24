/* J2 L9 Query Quest — SMALL WINDOW gate. Inside the platform a 1366 x 520 window leaves the lesson 379 px.
   Every screen of the walk, right first and wrong first, must fit that height with its help open: no page taller than the frame, no pointer off the screen.
   Control: this lesson fits because the 80 tickets take their height from the window. A copy whose tickets keep a full-size height must fail.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/quest/small-gate.js */
const fs = require('fs'), os = require('os'), path = require('path'), { execFile } = require('child_process');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'quest'), WALK = path.join(__dirname, '..', 'walk.js');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'qq-small-')), OLD = path.join(T, 'old');
fs.cpSync(A, OLD, { recursive: true });
fs.appendFileSync(path.join(OLD, 'hour', 'lesson.css'), '\n.qq-tk { height: 44px !important; }\n');
const run = (dir, n, wrong, star) => new Promise(r => execFile('node', [WALK, dir, '1366', '379', 'fast', path.join(T, n)].concat(wrong ? ['wrong'] : []), { maxBuffer: 1e8, env: Object.assign({}, process.env, star ? { EXTRAS_HAVE: '{"ph":"ready","fin":1,"played":1,"won":1,"best":999,"st":0}' } : {}) }, (e, out) => {
  const tall = (/page taller than window: (.*)/.exec(out) || [, 'NOT REPORTED'])[1], off = (out.match(/pointer off screen/g) || []).length;
  r({ ok: !e && tall === 'none' && !off, tall, off, code: e ? e.code : 0 });
}));
Promise.all([run(A, 'a', 0), run(A, 'b', 1), run(OLD, 'c', 0), run(A, 'd', 1, 1)]).then(([a, b, c, d]) => {
  const say = (ok, t, r) => console.log((ok ? 'PASS ' : 'FAIL ') + t + (ok ? '' : ' — exit ' + r.code + ', taller: ' + r.tall.slice(0, 400) + ', pointers off screen: ' + r.off));
  say(a.ok, 'S1 every screen fits 1366 x 379, right first', a); say(b.ok, 'S2 every screen fits 1366 x 379, wrong first', b); say(d.ok, 'S4 every star go fits 1366 x 379, wrong first', d);
  const caught = !c.ok && c.code === 0 && c.tall !== 'none' && c.tall !== 'NOT REPORTED'; say(caught, 'S3 control (tickets kept at a full-size height) is caught', c);
  fs.rmSync(T, { recursive: true, force: true }); process.exit(a.ok && b.ok && d.ok && caught ? 0 : 1);
});
