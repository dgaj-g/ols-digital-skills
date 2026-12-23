/* J1 L9 Sound Booth — SMALL WINDOW gate. Inside the platform a 1366 x 520 window leaves the lesson 379 px.
   Every screen of the walk, right first and wrong first, must fit that height with its help open: no page taller than the frame, no pointer off the screen.
   Control: this lesson fits because its drawings take their height from the window. A copy whose drawings keep a full-size height must fail.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/booth/small-gate.js */
const fs = require('fs'), os = require('os'), path = require('path'), { execFile } = require('child_process');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'booth'), WALK = path.join(__dirname, '..', 'walk.js');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-small-')), OLD = path.join(T, 'old');
fs.cpSync(A, OLD, { recursive: true });
fs.appendFileSync(path.join(OLD, 'hour', 'lesson.css'), '\n#stage canvas { height: 420px !important; min-height: 420px !important; max-height: none !important; }\n#stage .sb-wave, #stage .sb-zone { min-height: 420px !important; max-height: none !important; }\n');
const run = (dir, n, wrong) => new Promise(r => execFile('node', [WALK, dir, '1366', '379', 'fast', path.join(T, n)].concat(wrong ? ['wrong'] : []), { maxBuffer: 1e8 }, (e, out) => {
  const tall = (/page taller than window: (.*)/.exec(out) || [, 'NOT REPORTED'])[1], off = (out.match(/pointer off screen/g) || []).length;
  r({ ok: !e && tall === 'none' && !off, tall, off, code: e ? e.code : 0 });
}));
Promise.all([run(A, 'a', 0), run(A, 'b', 1), run(OLD, 'c', 0)]).then(([a, b, c]) => {
  const say = (ok, t, r) => console.log((ok ? 'PASS ' : 'FAIL ') + t + (ok ? '' : ' — exit ' + r.code + ', taller: ' + r.tall.slice(0, 400) + ', pointers off screen: ' + r.off));
  say(a.ok, 'S1 every screen fits 1366 x 379, right first', a); say(b.ok, 'S2 every screen fits 1366 x 379, wrong first', b);
  const caught = !c.ok && c.code === 0 && c.tall !== 'none' && c.tall !== 'NOT REPORTED'; say(caught, 'S3 control (drawings kept at a full-size height) is caught', c);
  tiles().then(t => { const ok = !t.now.length && t.bad.length > 0 && t.seen === 4 * 3 * 11;
    console.log((ok ? 'PASS ' : 'FAIL ') + 'S4 the disc line stays inside its tile on the More to try menu, four sizes, before silver, before gold and after gold; control (the line may not wrap) is caught' + (ok ? '' : ' — ' + t.seen + ' seen, out now: ' + t.now.slice(0, 6).join(' | ') + ', control: ' + t.bad.length));
    fs.rmSync(T, { recursive: true, force: true }); process.exit(a.ok && b.ok && caught && ok ? 0 : 1); });
});
/* S4: the menu's tiles, with a real browser */
async function tiles() {
  const br = await require('puppeteer').launch({ headless: 'shell' }), g = await br.newPage(), r = { now: [], bad: [], seen: 0 };
  const SETS = [{ samp: 1, nums: 1, lr: 0, rec: 1, tune: 1, remix: 1, mix: 1, lev: 2, stick: 3, live: 4, sqz: 0 }, { samp: 31, nums: 7, lr: 14, rec: 2, tune: 13, remix: 6, mix: 13, lev: 32, stick: 63, live: 65, sqz: 45 }, { samp: 105, nums: 11, lr: 58, rec: 3, tune: 19, remix: 11, mix: 97, lev: 64, stick: 68, live: 88, sqz: 55 }];
  for (const [w, h] of [[1366, 379], [1024, 768], [1280, 720], [1920, 1080]]) {
    await g.setViewport({ width: w, height: h }); await g.goto('file://' + path.join(A, '..', 'booth', 'hour.html') + '?f=new-xmenu'); await new Promise(z => setTimeout(z, 700));
    for (const set of SETS) for (const old of [0, 1]) {
      const o = await g.evaluate((set, old) => { const v = document.querySelector('#veilBtn'); if (v) v.click(); const s = App.st(); s.x = {}; for (const k in set) s.x[k] = { best: set[k], fin: 1, play: 1 }; Shell.render();
        return [...document.querySelectorAll('.tile .tag')].map(t => { if (old) { t.style.whiteSpace = 'nowrap'; t.style.maxWidth = 'none'; } const q = document.createRange(); q.selectNodeContents(t); return [t.innerText.trim(), q.getBoundingClientRect().right > t.parentElement.getBoundingClientRect().right - 6 || t.getBoundingClientRect().bottom > t.parentElement.getBoundingClientRect().bottom - 2]; }); }, set, old);
      if (!old) r.seen += o.length; o.filter(x => x[1]).forEach(x => r[old ? 'bad' : 'now'].push(w + ' ' + x[0]));
    }
  }
  await br.close(); return r;
}
