/* J3 L7 TEACH IT TO SEE · gate for her own two things (V116, changes B and C).
   For every pair from the chooser list and every teaching count (3, 4, 5 of each), 300 simulated pupils run the
   engine gate's G1–G4 on that pair. Prints the cat's misread (which of her things, how sure) and which stranger
   styles fool it. A pair is offered only if it passes at the count the lesson uses.
   CONTROL (must FAIL): a too-alike pair (her sun against a second "thing" drawn by the same sun rule).
     node j3l7see-pairs.js [--n 3] [--things sun,fish,tree] [--json out.json]
   If hour.html has var PAIRS (the chooser's allowed pairs), only those pairs are judged.
   Exit 0 only if every pair passes at --n (default: the count in hour.html) and the control fails. */
'use strict';
const path = require('path'), fs = require('fs');
const SEE = path.resolve(__dirname, '../../platform/assets/see');
const E = require(path.join(SEE, 'see/engine.js')).SeeEngine, People = require(path.join(SEE, 'see/people.js')).SeePeople;
const A = process.argv, argOf = (k, d) => { const i = A.indexOf(k); return i === -1 ? d : A[i + 1]; };
const HOUR = fs.readFileSync(path.join(SEE, 'hour.html'), 'utf8');
const pageN = +((HOUR.match(/var NEED = (\d)/) || [])[1] || 5);
const pageList = (HOUR.match(/\bTHINGS = \[([^\]]*)\]/) || [])[1];
const LIST = (argOf('--things', null) || (pageList ? pageList.replace(/['\s]/g, '') : 'sun,fish,tree,heart,moon,boat,car,flower')).split(',');
const pagePairs = (HOUR.match(/var PAIRS = (\[\[[^;]*\]\]);/) || [])[1];
const PAIRS = argOf('--things', null) || !pagePairs ? null : JSON.parse(pagePairs.replace(/'/g, '"'));
const ONLY = argOf('--n', null), COUNTS = ONLY ? [+ONLY] : [3, 4, 5], USE = ONLY ? +ONLY : pageN, N = +argOf('--seeds', 300);
const T1 = [1, 0, 0, 1, 0], STY = ['a', 'b', 'c'], STR2 = [[0, 'a'], [1, 'a'], [1, 'b'], [0, 'c']];
const v = s => E.raster(s), say = (s, sets) => E.classify(v(s), sets), pc = (a, b) => Math.round(100 * a / b);

function run(pair, n, alike) {
  const draw = (P, k, st) => alike && k === 1 ? P[pair[0]](st) : P[pair[k]](st);
  let own = 0, ownN = 0, someWrong = 0, ctlSome = 0, up = 0, same = 0, down = 0, catSure = 0, catN = 0, sum1 = 0;
  const catAs = [0, 0], miss = {};
  for (let seed = 1; seed <= N; seed++) {
    const me = People(seed), sets = [[], []];
    for (let i = 0; i < n; i++) { sets[0].push(v(draw(me, 0))); sets[1].push(v(draw(me, 1))); }
    T1.forEach(w => { ownN++; if (say(draw(me, w), sets).c === w) own++; });
    let r1 = 0, c1 = 0; const sd = []; let i = 0;
    STY.forEach(st => [0, 1].forEach(w => { const d = draw(People(1000 + seed * 7 + i++), w, st), g = say(d, sets); sd.push([d, w]);
      if (g.c === w) r1++; else miss[pair[w] + ' ' + st] = (miss[pair[w] + ' ' + st] || 0) + 1;
      if (say(draw(me, w), sets).c === w) c1++; }));
    sum1 += r1; if (r1 < 6) someWrong++; if (c1 < 6) ctlSome++;
    sd.forEach(q => sets[q[1]].push(v(q[0])));
    let r2 = 0; STR2.forEach((q, k) => { if (say(draw(People(5000 + seed * 7 + k), q[0], q[1]), sets).c === q[0]) r2++; });
    const a = r1 / 6, b = r2 / 4; if (b > a) up++; else if (b === a) same++; else down++;
    [me.cat(), me.house()].forEach((d, k) => { catN++; const g = say(d, sets); if (g.p >= .75) catSure++; if (k === 0) catAs[g.c]++; });
  }
  const r = { pair: pair.join('+'), n, g1: pc(own, ownN), g2: pc(someWrong, N), g2ctl: pc(ctlSome, N), up: pc(up, N), same: pc(same, N), down: pc(down, N), g4: pc(catSure, catN),
    mean1: +(sum1 / N).toFixed(1), catAs: pair[0] + ' ' + pc(catAs[0], N) + ' % / ' + pair[1] + ' ' + pc(catAs[1], N) + ' %',
    miss: Object.keys(miss).sort((x, y) => miss[y] - miss[x]).slice(0, 3).map(k => k + ' ' + pc(miss[k], N) + '%').join(', ') };
  r.fails = [r.g1 >= 95 ? '' : 'G1', r.g2 >= 90 && r.g2ctl < 20 ? '' : 'G2', r.up >= 70 && r.down <= 10 ? '' : 'G3', r.g4 >= 70 ? '' : 'G4'].filter(Boolean);
  r.ok = r.fails.length === 0; return r;
}
const rows = [];
for (const n of COUNTS) { if (PAIRS) PAIRS.forEach(pr => rows.push(run(pr, n))); else for (let x = 0; x < LIST.length; x++) for (let y = x + 1; y < LIST.length; y++) rows.push(run([LIST[x], LIST[y]], n)); }
if (PAIRS) { const bad = PAIRS.filter(pr => pr.some(k => LIST.indexOf(k) === -1)); if (bad.length) { console.log('PAIRS name a thing not in THINGS: ' + JSON.stringify(bad)); process.exit(1); } }
const ctl = run(['sun', 'sun2'], USE, true);
const lines = rows.map(r => (r.ok ? 'PASS ' : 'FAIL ') + r.pair + ' @' + r.n + ' · G1 ' + r.g1 + ' · G2 ' + r.g2 + ' (ctl ' + r.g2ctl + ', mean ' + r.mean1 + '/6) · G3 up ' + r.up + ' down ' + r.down + ' · G4 ' + r.g4 + ' · cat as ' + r.catAs + ' · misses ' + r.miss + (r.ok ? '' : ' · ' + r.fails.join(',')));
lines.push('CONTROL too-alike sun+sun @' + USE + ': G1 ' + ctl.g1 + ' → ' + (ctl.ok ? 'PASSED (CONTROL DID NOT FAIL)' : 'fails as it must (' + ctl.fails.join(',') + ')'));
console.log(lines.join('\n'));
const at = rows.filter(r => r.n === USE), allOk = at.every(r => r.ok) && !ctl.ok;
if (argOf('--json', null)) fs.writeFileSync(argOf('--json'), JSON.stringify({ rows, ctl }, null, 1));
console.log(allOk ? 'ALL PAIRS PASS at ' + USE + ' of each (' + at.length + ' pairs)' : 'PAIRS FAILED at ' + USE + ': ' + at.filter(r => !r.ok).map(r => r.pair).join(' ') + (ctl.ok ? ' + control did not fail' : ''));
process.exit(allOk ? 0 : 1);
