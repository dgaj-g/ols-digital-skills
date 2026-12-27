/* J2 L10 Outbreak: SMALL WINDOW gate. Inside the platform a 1366 x 520 window leaves the lesson 379 px.
   Every state of the seven core parts, with its help open, must fit that height, for a pupil who gets it right and for one who loses first:
   no words outside their box, nothing off the screen, no help on top of its own ring, the job line or a button. (helpcheck.js does the same for the ten extras.)
   Control: the same walk with buttons far too big must be caught.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/outbreak/small-gate.js */
const fs = require('fs'), os = require('os'), path = require('path'), { execFile } = require('child_process');
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'outbreak', 'hour'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'ob-small-'));
const run = (part, lose, big) => new Promise(done => { const d = path.join(T, [part, lose, big].join('_')); fs.mkdirSync(d);
  execFile('node', [path.join(__dirname, 'walk_game.js'), d, part, '3', 'careful'], { cwd: HOUR, maxBuffer: 1e8, env: Object.assign({}, process.env, { REC: d, VP: '1366x379', CAP: big ? '25' : '240' }, lose ? { LOSE: '1' } : {}, big ? { OVERSIZE: '1' } : {}) }, () => {
    const f = fs.readdirSync(d).find(f => /\.json$/.test(f)), j = f ? JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) : { states: [], stop: 'no record', err: [] };
    done({ part, lose, stop: j.stop, err: j.err, n: j.states.length, bad: [...new Set(j.states.flatMap(s => s.bad.map(b => b + ' [' + s.job.slice(0, 40) + ']')))] }); }); });
(async () => {
  const P = ['start', 'night1', 'night2', 'street', 'night3', 'night4', 'show'], jobs = P.flatMap(p => [[p, 0], [p, 1]]).concat([['start', 0, 1]]), out = []; let bad = 0;
  await Promise.all([...Array(6)].map(async () => { while (jobs.length) { const j = jobs.shift(); out.push(Object.assign(await run(...j), { big: j[2] })); } }));
  const say = (ok, t, x) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t + (x ? ' | ' + x : '')); };
  out.sort((a, b) => P.indexOf(a.part) - P.indexOf(b.part) || a.lose - b.lose).forEach(r => r.big ? say(r.bad.length > 0, 'control: buttons that are far too big are caught', r.bad.slice(0, 2).join(' / ')) :
    say(r.stop === 'done' && !r.err.length && r.n > 2 && !r.bad.length, r.part + (r.lose ? ', losing first' : ', right first') + ': ' + r.n + ' states fit 1366 x 379', [r.stop].concat(r.err, r.bad).join(' / ')));
  fs.rmSync(T, { recursive: true, force: true }); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
