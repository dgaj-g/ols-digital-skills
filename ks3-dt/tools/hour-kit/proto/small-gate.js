/* J3 L11 Prototype Sprint: SMALL WINDOW gate. Inside the platform a 1366 x 520 window leaves the lesson 379 px.
   Every state of the six core games, with its help open, must fit that height, for a pupil who gets it right and for one who loses first:
   no words outside their box, nothing off the screen, no help on top of its own ring, the job line or a button. (helpcheck.js does the same for the eleven extras.)
   Control: the same walk with buttons far too big must be caught.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/proto/small-gate.js */
const fs = require('fs'), os = require('os'), path = require('path'), { execFile } = require('child_process');
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'proto', 'hour'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-small-'));
const run = (part, lose, big) => new Promise(done => { const d = path.join(T, [part, lose, big].join('_')); fs.mkdirSync(d);
  execFile('node', [path.join(__dirname, 'walk_game.js'), d, part, '3', 'careful'], { cwd: HOUR, maxBuffer: 1e8, env: Object.assign({}, process.env, { REC: d, VP: '1366x379', CAP: big ? '25' : '240' }, lose ? { LOSE: '1' } : {}, big ? { OVERSIZE: '1' } : {}) }, () => {
    const f = fs.readdirSync(d).find(f => /\.json$/.test(f)), j = f ? JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) : { states: [], stop: 'no record', err: [] };
    done({ part, lose, stop: j.stop, err: j.err, n: j.states.length, bad: [...new Set(j.states.flatMap(s => s.bad.map(b => b + ' [' + s.job.slice(0, 40) + ']')))] }); }); });
(async () => {
  const P = ['start', 'hunt', 'cut', 'post', 'chase', 'club'], jobs = P.flatMap(p => [[p, 0], [p, 1]]).concat([['start', 0, 1]]), out = []; let bad = 0;
  await Promise.all([...Array(6)].map(async () => { while (jobs.length) { const j = jobs.shift(); out.push(Object.assign(await run(...j), { big: j[2] })); } }));
  const say = (ok, t, x) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t + (x ? ' | ' + x : '')); };
  out.sort((a, b) => P.indexOf(a.part) - P.indexOf(b.part) || a.lose - b.lose).forEach(r => r.big ? say(r.bad.length > 0, 'control: buttons that are far too big are caught', r.bad.slice(0, 2).join(' / ')) :
    say(r.stop === 'done' && !r.err.length && r.n > 2 && !r.bad.length, r.part + (r.lose ? ', losing first' : ', right first') + ': ' + r.n + ' states fit 1366 x 379', [r.stop].concat(r.err, r.bad).join(' / ')));
  /* a crowded picture: every part of it is worth keeping clear, but the job line and the buttons come first. The control puts back the old flat price */
  const P9 = require('puppeteer'), b9 = await P9.launch({ headless: 'shell' }), p9 = await b9.newPage(); await p9.setViewport({ width: 1366, height: 379 });
  await p9.goto('file://' + HOUR + '/game.html?part=chase&speed=1'); await p9.waitForFunction(() => window.C !== undefined && document.getElementById('job').offsetWidth, { timeout: 30000 });
  const crowd = old => p9.evaluate(old => { const was = place, avoid = window.AVOID, tip = $('tip'), s = $('s').getBoundingClientRect(); let n = 0, hit = 0;
    if (old) place = (0, eval)('(' + was.toString().replace('1e6', '4000') + ')'); C = null; HELP = null;
    job('Club night by half past eight!', 'Space bar jumps. Click throws an extra.'); $('row').innerHTML = '<button class="g">Jump (space bar)</button>'; K1 = s.width / 1366;
    for (let seed = 1; seed <= 4; seed++) { window.AVOID = () => [[0, 74, 1366, 305, 7], [0, 74, 1366, 305, 3 + 2 * seed], [360, 0, 1006, 74, 9], [360, 0, 1006, 74, 1 + 2 * seed]];   /* zones lie on top of each other in the game, so their prices add up */
      for (let cx = 60; cx < 1340; cx += 40) for (const cy of [90, 190, 296]) for (const t of ['Jump now! Press the space bar.', 'Stay still and let the tower settle. Fast moves make it wobble.', 'Move the mouse to put the box in the ring. That catches the custard for Biscuit.']) {
        tip.textContent = t; tip.style.display = 'block'; place(tip, [cx - 46, cy - 46, 92, 92], s); const a = tip.getBoundingClientRect(); n++;
        if ([$('job'), $('row').firstChild].some(e => { const z = e.getBoundingClientRect(); return Math.min(a.right, z.right) - Math.max(a.left, z.left) > 1 && Math.min(a.bottom, z.bottom) - Math.max(a.top, z.top) > 1; })) hit++; } }
    place = was; window.AVOID = avoid; return { n, hit }; }, old);
  const now9 = await crowd(false), old9 = await crowd(true); await b9.close();
  say(now9.n > 300 && now9.hit === 0, 'help words on a crowded picture keep off the job line and the buttons', now9.n + ' places tried, ' + now9.hit + ' covered them');
  say(old9.hit > 0, 'control: the old price lets them be covered', old9.hit + ' of ' + old9.n);
  fs.rmSync(T, { recursive: true, force: true }); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
