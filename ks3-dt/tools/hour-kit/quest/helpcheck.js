// HELP gate for the lesson (his law 2: help that really helps, on every screen and every state).
// It walks the lesson at the two tightest sizes, plain and wrong-answers-first, with "Stuck? Show me" opened on EVERY state,
// 22 Dec: also fails when one help list is shown on two different kinds of screen.
// then fails if: the label covers words she must read; the help box covers words; the ring is on a control she cannot use;
// after a miss the ring still holds the control she just got wrong and the help says the same thing;
// a single button is ringed but neither the job line nor the help names it; a group is ringed with the "Click this" label;
// two different steps of one screen show the same help; the help only repeats the job line.
// node ks3-dt/tools/hour-kit/quest/helpcheck.js [reuse]     (reuse = read the last run's reports instead of walking again)
// Controls (must FAIL): three faulty records are fed to the same judge at the end.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const L = path.resolve(__dirname, '..', '..', '..', 'platform', 'assets', 'quest'), WALK = path.join(__dirname, '..', 'walk.js'), OUT = path.join(require('os').tmpdir(), 'quest-helpcheck'), REUSE = process.argv[2] === 'reuse';
global.window = {}; require(path.join(L, 'hour/strings.js')); const S = window.STRINGS;
/* an extra that is the SAME game played again is one kind of screen with its core part, so it may share that part's help */
const KIND = { 'x-storm': 'dry', 'x-bigtop': 'tent', 'x-lantern': 'lan', 'x-crack': 'mega', 'x-fix': 'mega', 'x-spot': 'mega' };
const RUNS = [[1366, 379, ''], [1366, 379, 'wrong'], [1366, 520, ''], [1366, 520, 'wrong'],
  [1366, 379, '', 1], [1366, 379, 'wrong', 1], [1366, 520, '', 1], [1366, 520, 'wrong', 1]];
/* 24 Dec: the star runs. She holds every disc, so each extra is walked as a star go: its rules, its clock, its result and the list all say something new */
const HAVE = '{"ph":"ready","fin":1,"played":1,"won":1,"best":999,"st":0}';
function judge(recs) {
  const bad = [], byScr = {}, byHelp = {};
  recs.forEach((r, n) => {
    const h = r.help; if (!h || /^late|^STUCK/.test(r.tag)) return;
    const at = r.tag;
    if (h.cover && h.cover.length) bad.push(at + ': the label covers "' + h.cover[0] + '"');
    if (h.hid && h.hid.length) bad.push(at + ': the help box covers "' + h.hid[0] + '"');
    if (!h.spot) { bad.push(at + ': nothing is ringed'); return; }
    if (h.spot.n && !h.spot.on.length) bad.push(at + ': the ring is on a control she cannot use');
    const steps = h.steps.join(' | '), job = r.job || '';
    if (/\|wrong/.test(at) && h.last && h.spot.on.indexOf(h.last) >= 0) {
      /* 24 Dec: the same last click before and after means she clicked nothing in between (the clock ran down), so it is not a miss on that control */
      const prev = recs.slice(0, n).reverse().find(q => q.help && q.help.scr === h.scr && !/\|wrong/.test(q.tag));
      if (prev && prev.help.last !== h.last && prev.help.stem === h.stem && prev.help.steps.join(' | ') === steps && prev.job === job) bad.push(at + ': after a miss the ring still holds the control she got wrong and the help has not changed');
    }
    if (h.spot.single) {
      const lab = h.spot.labels[0] || '';
      if (lab && (job + ' ' + steps).indexOf(lab) < 0 && !/^This |\bmarked\b|\bringed\b/.test(steps)) bad.push(at + ': the ringed button "' + lab + '" is not named in the job line or the help');
    } else if (h.spot.n > 1 && h.tag === S.tagPress) bad.push(at + ': a group is ringed with the label "' + S.tagPress + '"');
    if (h.steps.every(t => job.indexOf(t) >= 0)) bad.push(at + ': the help only repeats the job line');
    if (!r.quiz && !/^e-/.test(h.scr)) { (byScr[h.scr] = byScr[h.scr] || {}); (byScr[h.scr][steps] = byScr[h.scr][steps] || {})[job] = at; (byHelp[steps] = byHelp[steps] || {})[KIND[h.scr] || h.scr] = 1; }
  });
  Object.keys(byScr).forEach(scr => Object.keys(byScr[scr]).forEach(steps => { const jobs = Object.keys(byScr[scr][steps]); if (jobs.length > 1) bad.push(scr + ': the same help on ' + jobs.length + ' different steps (' + jobs.map(j => '"' + j + '"').join(' and ') + ')'); }));
  /* 22 Dec: help written once and shown on two different kinds of screen cannot be about either of them (a core game and its play-again extra are one kind) */
  Object.keys(byHelp).forEach(steps => { const kinds = Object.keys(byHelp[steps]); if (kinds.length > 1) bad.push(kinds.join(' and ') + ': the same help on ' + kinds.length + ' different kinds of screen ("' + steps.slice(0, 60) + '")'); });
  return bad;
}
let all = [], states = 0, fail = 0;
RUNS.forEach(([w, h, m, star]) => {
  const dir = path.join(OUT, w + 'x' + h + (star ? '-stars' : '') + (m ? '-wrong' : ''));
  if (!REUSE) execFileSync('node', [WALK, L, w, h, (star ? 's' : '') + (m ? 'hw' : 'hp') + h, dir].concat(m ? ['wrong'] : []), { env: Object.assign({}, process.env, star ? { EXTRAS_HAVE: HAVE } : {}), stdio: 'ignore', maxBuffer: 1 << 26 });
  const rep = JSON.parse(fs.readFileSync(path.join(dir, 'report.json'), 'utf8')), seen = {}, recs = rep.filter(r => !seen[r.name] && (seen[r.name] = 1));
  const bad = judge(recs), stuck = recs.filter(r => /^STUCK/.test(r.tag)).map(r => r.tag), walkBad = recs.filter(r => r.help && r.help.bad.length).map(r => r.tag + ': ' + r.help.bad.join(', '));
  if (star && !recs.some(r => /\*1/.test(r.name + r.tag))) bad.push('no star go was walked');
  states += recs.filter(r => r.help).length; fail += bad.length + stuck.length + walkBad.length;
  console.log((bad.length + stuck.length + walkBad.length ? 'FAIL' : 'PASS') + ' ' + w + 'x' + h + (star ? ' star goes' : '') + (m ? ' wrong answers first' : ' plain') + ' · ' + recs.filter(r => r.help).length + ' states, help opened on every one · ' + (bad.length + walkBad.length) + ' help faults' + (stuck.length ? ' · ' + stuck.join('; ') : ''));
  bad.concat(walkBad).slice(0, 40).forEach(x => console.log('   ' + x));
});
// controls: each faulty record must be caught
const ok = { tag: 'c|a', job: 'Click Next.', help: { scr: 'c', steps: ['Read the line.', 'Click Next.'], cover: [], hid: [], spot: { single: true, n: 1, on: ['next:null'], labels: ['Next'] }, tag: S.tagPress, stem: 'x' } };
const mk = f => { const r = JSON.parse(JSON.stringify(ok)); f(r); return r; };
const ctl = [
  ['a label over her words', [mk(r => { r.help.cover = ['the cell she must read']; })]],
  ['a ring on a dead control', [mk(r => { r.help.spot.on = []; })]],
  ['the same help on two steps', [ok, mk(r => { r.tag = 'c|b'; r.job = 'Click Stop.'; r.help.spot.labels = ['Stop']; r.help.steps = ['Read the line.', 'Click Next.']; })]],
  ['a miss that changes nothing', [mk(r => { r.help.spot = { single: false, n: 3, on: ['pick:0', 'pick:1'], labels: ['A', 'B'] }; r.help.tag = S.tagChoose; }), mk(r => { r.tag = 'c|a|wrong1'; r.help.last = 'pick:1'; r.help.spot = { single: false, n: 3, on: ['pick:0', 'pick:1'], labels: ['A', 'B'] }; r.help.tag = S.tagChoose; })]],
  ['one help list on two kinds of screen', [ok, mk(r => { r.tag = 'd|a'; r.help.scr = 'd'; })]],
  ['a button the help never names', [mk(r => { r.help.spot.labels = ['Seal it']; })]]
];
const missed = ctl.filter(c => !judge(c[1]).length).map(c => c[0]), clean = judge([ok]).length;
console.log((missed.length || clean ? 'FAIL' : 'PASS') + ' controls · ' + ctl.length + ' faulty records, ' + (ctl.length - missed.length) + ' caught' + (missed.length ? ' · NOT caught: ' + missed.join('; ') : '') + ' · a sound record raises ' + clean + ' faults');
console.log(fail || missed.length || clean ? 'HELP CHECK FAILED' : 'HELP CHECK PASSES · ' + states + ' states');
process.exit(fail || missed.length || clean ? 1 : 0);
