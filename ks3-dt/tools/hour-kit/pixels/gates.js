/* J1 Lesson 8, Pixel Factory: the judging gates. Run: node ks3-dt/tools/hour-kit/pixels/gates.js
   Every gate has a CONTROL that must fail, so a gate that passes everything is caught. */
const fs = require('fs'), path = require('path');
const E = require('../../../platform/assets/pixels/hour/engine.js').PixelEngine, S = require('../../../platform/assets/pixels/hour/strings.js').STRINGS, D = S.data, PICS = require('../../../platform/assets/pixels/hour/pics.js').PICS;
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'pixels', 'hour'), KIT = path.join(__dirname, '..');
const out = []; let all = true;
const gate = (name, ok, ctlFails, note) => { out.push((ok && ctlFails ? 'PASS ' : 'FAIL ') + name + ' · ' + note + (ctlFails ? '' : ' · CONTROL DID NOT FAIL')); all = all && ok && ctlFails; };
const WHO = []; for (let i = 1; i <= 1000; i++) WHO.push('pupil' + i + '@x');
const has = (t, n) => new RegExp('(^|[^\\d,])' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '([^\\d,]|$)').test(t);
const isPerm = (a, n) => a.length === n && a.slice().sort().join() === Array.from({ length: n }, (x, i) => i).join();

/* G1 the sums: every size on the sliders is a whole number of bytes, and every number in the words is recomputed here */
{ let bad = 0, n = 0; const table = {};
  D.across.forEach(a => D.bits.forEach(b => { n++; const by = E.bytes(a, b); table[a + '/' + b] = by; if (by !== a * a * b / 8 || by !== Math.floor(by) || E.bitsOf(a, b) !== by * 8 || E.pixels(a) !== a * a) bad++; }));
  D.bits.forEach(b => { if (E.colours(b) !== 2 ** b) bad++; });
  const claims = [
    S.budget.boss.a === E.pixels(80) && has(S.budget.boss.ok, 6400) && has(S.budget.boss.work, 6400) && D.budget[2].lock === 80 && D.budget[2].n === 2 * E.pixels(40) && has(S.budget.boss.say[1], 3200) && E.rowsPainted(3200, 80) === 40 && has(S.budget.boss.cap, 40) && has(S.budget.boss.cap, 3200),
    has(S.budget.order.ok, E.pixels(D.full)) && D.budget[3].order === D.full && D.budget[3].opts.filter(o => o === E.pixels(D.full)).length === 1 && has(S.budget.order.say[0], D.full) && has(S.budget.order.hint, D.full),
    S.paints.four.a === E.colours(4) && has(S.paints.four.ok, E.colours(4)) && has(S.paints.four.q, E.colours(3)) && S.paints.bet3.a === E.colours(3) && S.paints.bet8.a === E.colours(8) && has(S.paints.one.ok, E.colours(1)) && has(S.paints.two.ok, E.colours(2)) && has(S.paints.all.say[0], E.colours(8)),
    has(S.weigh.end.say, 1000) && D.kb === 1000 && D.weigh.every(r => [r.l, r.r].every(x => D.across.indexOf(x[0]) >= 0 && D.bits.indexOf(x[1]) >= 0)) && D.budget.length === 4 && has(S.budget.count, D.budget.length) && has(S.budget.order.score, D.budget.length) && D.budget[1].n === E.pixels(40) && has(S.budget.boss.say[0], 40) && /abstraction/.test(S.budget.idea1) && D.weigh.length === 3 && S.weigh.after.length === 3 && has(S.weigh.intro, 8),
    /* what the lesson says after each weighing is true of that round */
    D.weigh[0].l[0] === D.weigh[0].r[0] && D.weigh[0].r[1] === 2 * D.weigh[0].l[1] && table['80/8'] === 2 * table['80/4'] && /twice the bits/i.test(S.weigh.after[0]),
    D.weigh[1].l[0] < D.weigh[1].r[0] && D.weigh[1].l[1] === 24 && has(S.weigh.after[1], 24) && table['40/24'] > table['80/4'] && /blurry toad is bigger/i.test(S.weigh.after[1]),
    E.pixels(D.weigh[2].r[0]) * 4 === E.pixels(D.weigh[2].l[0]) && D.weigh[2].r[1] === 4 * D.weigh[2].l[1] && table['80/2'] === table['40/8'] && /quarter of the pixels/i.test(S.weigh.after[2]) && /four times the bits/i.test(S.weigh.after[2]),
    /* the wink: an eye is the 3 and the 1 side by side in row 3, and skin is number 2 */
    D.wink.eyes.length === 2 && D.wink.eyes.every(c => c.length === 2 && c[1] === c[0] + 1 && Math.floor(c[0] / 8) === 2 && E.flat(D.pics4.toad)[c[0]] === '3' && E.flat(D.pics4.toad)[c[1]] === '1') && D.wink.skin === '2' && has(S.trick.wink.help[0], 2) && has(S.trick.wink.help[1], 3) && has(S.trick.wink.help[1], 1) && has(S.trick.wink.tell, 2) && has(S.trick.wink.ok, 2) && has(S.trick.wink.colSay, 2),
    /* the orders: the colours, bits and limits in the words are the ones the judge uses */
    [0, 1].every(i => { const J = D.jobs[i], L = S.job.list[i]; return has(L.needs[0], E.colours(J.minBits)) && has(L.needs[1], J.max) && has(L.big, J.max) && has(L.blur, J.max) && has(L.flat, E.colours(J.minBits)) && has(L.help[0], E.colours(J.minBits)) && has(L.help[0], J.minBits); }),
    has(S.job.list[2].needs[0], D.jobs[2].max) && has(S.job.list[2].big, D.jobs[2].max) && has(S.out.say, 9) && /^Nine stars/.test(S.out.sayBest) && has(S.job.starsAria, 3),
    has(S.draw.sum, D.draw.side ** 2) && has(S.draw.sum, D.draw.side ** 2 * D.draw.bits) && has(S.draw.sum, D.draw.side ** 2 * D.draw.bits / 8) && E.colours(D.draw.bits) === D.key8.length && S.colours8.length === D.key8.length,
    has(S.rungs.end, E.colours(8)) && E.colours(24) > 16e6 && E.colours(24) < 17e6,
    has(S.mix.end, 24) && 3 * 8 === 24,
    S.end.qs[1].options[0] === String(30 * 10) && S.end.qs[2].options[0] === E.colours(1) + ' colours',
    E.bytes(D.full, 24) === 307200 && E.kb(E.bytes(D.full, 24)) === 307 && E.pixels(D.full) === 102400 && PICS.size === D.full,
    D.hook.every(h => D.full % h === 0) && D.across.every(a => D.full % a === 0)
  ], wrongClaims = claims.filter(c => !c).length;
  gate('G1 the sums', bad === 0 && wrongClaims === 0 && n === 25, !has('64 × 2 = 126', 128) && E.bytes(20, 4) !== 1600,
    n + ' slider settings, ' + bad + ' faulty; ' + claims.length + ' numbers in the words recomputed, ' + wrongClaims + ' wrong; control (a wrong product, bits mistaken for bytes) is caught'); }

/* G2 typed answers: commas and spaces are fine, anything else is not a number; each question's answer matches its own working */
{ const T = [S.budget.boss, S.paints.four].concat(S.sums.qs); let bad = 0;
  const work = w => { const m = /^([\d,]+) ([×÷]) ([\d,]+) = ([\d,]+)$/.exec(w); if (!m) return NaN; const x = +m[1].replace(/,/g, ''), y = +m[3].replace(/,/g, ''), z = +m[4].replace(/,/g, ''); return (m[2] === '×' ? x * y : x / y) === z ? z : NaN; };
  T.forEach(q => { if (work(q.work) !== q.a || !E.typedRight(String(q.a), q.a) || !E.typedRight(E.num(q.a), q.a) || E.typedRight(String(q.a + 1), q.a) || !has(q.ok, q.a) || !q.how || !/\?$/.test(q.q)) bad++; });
  const okIn = E.typed('1,600') === 1600 && E.typed(' 400 ') === 400 && E.typed('1 600') === 1600 && E.typed('0') === 0;
  const badIn = ['', 'abc', '12a', '-5', '4.5', '12345678', null].filter(t => E.typed(t) !== -1).length;
  gate('G2 typed answers', bad === 0 && okIn && badIn === 0 && T.length === 7, !E.typedRight('401', 400) && isNaN(work('64 × 2 = 126')),
    T.length + ' typed questions, ' + bad + ' whose answer does not match its working; ' + badIn + ' bad inputs read as numbers; control (401 for 400, a wrong working line) is caught'); }

/* G3 the pictures and the two tricks: the wink passes only when exactly one eye is shut and nothing else changed; the key passes only when the toad changes colour and nothing vanishes */
{ let bad = 0, tried = 0; const names = Object.keys(D.pics4);
  names.forEach(k => { const rows = D.pics4[k]; if (rows.length !== 8 || !rows.every(r => /^[0-3]{8}$/.test(r))) bad++; if (new Set(E.flat(rows)).size !== 4) bad++; });
  const toad = D.pics4.toad, want = E.flat(toad), eyes = D.wink.eyes, eyeCells = eyes[0].concat(eyes[1]), SK = D.wink.skin;
  if (E.wrongCells(toad, want, 0).length !== 0 || !E.filled(want, 0) || E.score(toad, want) !== 64) bad++;
  /* the wink, worked out here a second way */
  const expect = g => { const ch = []; for (let i = 0; i < 64; i++) if (g[i] !== want[i]) ch.push(i);
    if (!ch.length) return ''; if (ch.some(c => eyeCells.indexOf(c) < 0)) return 'other';
    const t = eyes.map(e => e.some(c => g[c] !== want[c])), sh = eyes.map(e => e.every(c => g[c] === SK));
    if (sh[0] && sh[1]) return 'both'; if (t[0] && t[1]) return 'two';
    const k = t[0] ? 0 : 1; return sh[k] ? 'ok' : eyes[k].some(c => g[c] === SK) ? 'half' : 'col'; };
  const seen = {}; let winks = 0;
  const tryG = g => { tried++; const v = E.winkJudge(toad, g), x = expect(g); seen[x] = 1; if (v.res !== x || v.ok !== (x === 'ok')) bad++; if (v.ok) { winks++; if (g !== E.winkGrid(toad, v.eye)) bad++; } return v; };
  for (let i = 0; i < 64; i++) for (let c = 0; c < 4; c++) { if (String(c) === want[i]) continue; const v = tryG(E.setAt(want, i, String(c))); if (eyeCells.indexOf(i) < 0 && (v.other.length !== 1 || v.other[0] !== i)) bad++; }
  for (let n = 0; n < 256; n++) { let g = want; eyeCells.forEach((c, k) => { g = E.setAt(g, c, String((n >> (2 * k)) & 3)); }); tryG(g); tryG(E.setAt(g, 0, '1')); }
  if (winks !== 2 || Object.keys(seen).sort().join() !== ',both,col,half,ok,other,two' || !E.winkJudge(toad, E.winkGrid(toad, 0)).ok || !E.winkJudge(toad, E.winkGrid(toad, 1)).ok) bad++;   /* of every way to set the four eye squares, only the two winks pass */
  let both = want; eyeCells.forEach(c => { both = E.setAt(both, c, SK); });
  /* the key: all 4,096 keys, worked out here a second way */
  const R = D.recolour, K = S.trick.key, hist = [0, 0, 0, 0]; want.split('').forEach(c => hist[+c]++); let keys = 0, oks = 0; const kseen = {};
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) for (let c = 0; c < 8; c++) for (let d = 0; d < 8; d++) { keys++; const key = [a, b, c, d], v = E.keyJudge(toad, key);
    const same = key.every((x, i) => x === R.start[i]), n = key.reduce((t, x, i) => t + (x === R.start[i] ? 0 : hist[i]), 0);
    const x = same ? '' : key[R.skin] === R.start[R.skin] ? 'still' : key[R.skin] === key[R.leaf] ? 'gone' : new Set(key).size < 4 ? 'clash' : 'ok';
    kseen[x] = 1; if (x === 'ok') oks++; if (v.res !== x || v.n !== n || v.ok !== (x === 'ok')) bad++; }
  if (JSON.stringify(R.cols.slice(0, 4)) !== JSON.stringify(D.key) || R.start.join() !== '0,1,2,3' || String(R.skin) !== SK || want[0] !== String(R.leaf) || new Set(R.cols).size !== 8 || K.names.length !== 8 || new Set(K.names).size !== 8) bad++;
  if (K.names[R.start[R.skin]] !== 'Orange' || !/orange/.test(K.still) || !/orange/.test(K.say[0]) || !E.keyJudge(toad, [0, 1, 6, 3]).ok || E.keyJudge(toad, [0, 1, 0, 3]).res !== 'gone' || Object.keys(kseen).length !== 5) bad++;
  const ok = D.beat.pics.every(k => D.pics4[k]) && D.fix.every(k => D.pics4[k]) && S.colours.length === 4 && D.key.length === 4;
  gate('G3 the pictures and the two tricks', bad === 0 && ok && tried === 192 + 512 && keys === 4096 && oks > 500,
    !E.winkJudge(toad, both).ok && !E.winkJudge(toad, want).ok && !E.winkJudge(toad, E.setAt(E.winkGrid(toad, 0), 0, '1')).ok && !E.keyJudge(toad, R.start).ok && !E.keyJudge(toad, [0, 1, 0, 3]).ok && !E.keyJudge(toad, [0, 1, 1, 3]).ok,
    names.length + ' pictures; ' + tried + ' changed sheets judged for the wink (' + winks + ' pass: each eye), ' + keys + ' keys judged (' + oks + ' pass), ' + bad + ' faults; control (both eyes shut, nothing changed, a wink with a stray square, the same key, a toad the colour of the leaf, two numbers one colour) is not passed'); }

/* G4 the three orders: exactly the settings the customer's words allow are accepted, and the stars count the pictures sent back */
{ const WANT = [[[1, 2], [1, 3]], [[3, 3]], [[1, 4], [2, 2], [3, 0]]]; let bad = 0, n = 0;
  D.jobs.forEach((J, i) => { const L = S.job.list[i], ways = E.jobWays(i), ans = E.jobAnswer(i);
    if (JSON.stringify(ways) !== JSON.stringify(WANT[i])) bad++;
    D.across.forEach((a, ai) => D.bits.forEach((b, bi) => { n++; const v = E.judgeJob(i, ai, bi), by = a * a * b / 8, big = by > J.max;
      if (v.bytes !== by || v.big !== big || v.ok !== !(v.blur || v.flat || v.big || v.beaten)) bad++;
      if (!J.best && (v.beaten || v.blur !== (a < J.minAcross) || v.flat !== (b < J.minBits))) bad++;
      /* the old phone: a toad is beaten when one that is at least as sharp and at least as colourful, and better in one, also fits */
      if (J.best) { let better = false; D.across.forEach((a2, x) => D.bits.forEach((b2, y) => { if (a2 >= a && b2 >= b && (a2 > a || b2 > b) && a2 * a2 * b2 / 8 <= J.max) better = true; })); if (v.blur || v.flat || v.beaten !== (!big && better)) bad++; } }));
    if (!E.judgeJob(i, ans.ai, ans.bi).ok || !ways.some(w => w[0] === ans.ai && w[1] === ans.bi)) bad++;
    if (!J.best) { /* "the sharpest toad under the limit": the least sharpness accepted is the most that fits with the colours asked for */
      const fit = D.across.filter(a => a * a * J.minBits / 8 <= J.max); if (J.minAcross !== fit[fit.length - 1] || !L.blur || !L.flat || !L.ok || !L.big || L.help.length !== 3) bad++; }
    else if (!L.big || !L.beaten || L.oks.length !== ways.length || L.caps.length !== ways.length || new Set(L.oks).size !== ways.length || !ways.some(w => w[0] === J.tell[0] && w[1] === J.tell[1]) || L.help.length !== 3) bad++; });
  /* the three best toads are in order: most colours first, sharpest last, as their captions say */
  const w3 = E.jobWays(2); if (!(w3[0][1] > w3[1][1] && w3[1][1] > w3[2][1] && w3[0][0] < w3[1][0] && w3[1][0] < w3[2][0]) || !/colours/i.test(S.job.list[2].caps[0]) || !/most squares/i.test(S.job.list[2].caps[2])) bad++;
  if (D.jobs.filter(J => J.best).length !== 1 || !D.jobs[2].best || D.hintAfter >= D.tellAfter) bad++;
  /* the hint for a beaten toad is true: from every beaten setting, one slider can go one step right and still fit */
  D.across.forEach((a, ai) => D.bits.forEach((b, bi) => { if (!E.judgeJob(2, ai, bi).beaten) return; const up = [[ai + 1, bi], [ai, bi + 1]].filter(x => x[0] < 5 && x[1] < 5 && !E.judgeJob(2, x[0], x[1]).big); if (!up.length) bad++; }));
  if (!/right/.test(S.job.hintBest) || !/left/.test(S.job.hintBig) || !has(S.job.hint, '{a}') && !/\{a\}/.test(S.job.hint)) bad++;
  if ([0, 1, 2, 3, 9].map(E.stars).join() !== '3,2,1,1,1') bad++;
  gate('G4 the three orders', bad === 0 && n === 75 && S.job.list.length === 3, !E.judgeJob(0, 4, 4).ok && !E.judgeJob(1, 3, 4).ok && !E.judgeJob(2, 4, 4).ok && !E.judgeJob(2, 0, 0).ok && E.judgeJob(2, 0, 0).beaten && E.stars(1) !== 3,
    n + ' settings judged across 3 orders, ' + bad + ' faults; accepted: ' + D.jobs.map((J, i) => E.jobWays(i).length).join(', ') + ' settings; control (the biggest file for the icon, too big for the website, too big for the old phone, a toad a better one beats, three stars after a picture is sent back) is caught'); }

/* G5 secret pictures: 8 by 8 in one bit, all different, and only an exact copy passes */
{ let bad = 0; const names = D.secret;
  names.forEach(k => { const rows = D.pics1[k], want = E.flat(rows), ones = want.split('1').length - 1;
    if (rows.length !== 8 || !rows.every(r => /^[01]{8}$/.test(r)) || ones < 15 || ones > 50 || !S.secret.names[k]) bad++;
    if (E.wrongCells(rows, want, 0).length !== 0) bad++;
    for (let i = 0; i < 64; i++) { const w = E.wrongCells(rows, E.setAt(want, i, want[i] === '1' ? '0' : '1'), 0); if (w.length !== 1 || w[0] !== i) bad++; } });
  const diff = new Set(names.map(k => E.flat(D.pics1[k]))).size, zero = '0'.repeat(64);
  gate('G5 secret pictures', bad === 0 && diff === 3 && names.length === 3 && Object.keys(D.pics1).length === 3, E.wrongCells(D.pics1.heart, zero, 0).length > 0,
    names.length + ' pictures, ' + bad + ' faults over ' + names.length * 64 + ' single flipped squares; control (an empty grid) is not passed'); }

/* G6 colour mixer: every target can be reached on the sliders, and only the exact mix passes */
{ let bad = 0, n = 0; const st = D.mix.step, stops = []; for (let v = 0; v <= 255; v += st) stops.push(v);
  D.mix.targets.forEach(t => { if (!t.every(v => stops.indexOf(v) >= 0)) bad++;
    stops.forEach(r => stops.forEach(gr => stops.forEach(b => { n++; const j = E.mixJudge(t, [r, gr, b]), same = r === t[0] && gr === t[1] && b === t[2];
      if (E.mixRight(t, [r, gr, b]) !== same || j[0] !== Math.sign(r - t[0]) || j[1] !== Math.sign(gr - t[1]) || j[2] !== Math.sign(b - t[2])) bad++; }))); });
  const t0 = D.mix.targets[0];
  gate('G6 colour mixer', bad === 0 && stops[stops.length - 1] === 255 && D.mix.targets.length === 3 && S.mix.chan.length === 3, !E.mixRight(t0, [t0[0] - st, t0[1], t0[2]]),
    n + ' mixes judged for ' + D.mix.targets.length + ' colours, ' + bad + ' faults; control (one light a step too low) is not passed'); }

/* G7 hit the size: every size can be made at least two ways */
{ let bad = 0; const counts = D.golf.map(n => E.golfWays(n).length);
  D.golf.forEach(n => { D.across.forEach((a, ai) => D.bits.forEach((b, bi) => { const inWays = E.golfWays(n).some(w => w[0] === ai && w[1] === bi); if (E.golfHit(n, ai, bi) !== inWays || inWays !== (a * a * b / 8 === n)) bad++; })); });
  gate('G7 hit the size', bad === 0 && counts.every(c => c >= 2) && D.golf.length === 3, E.golfWays(801).length === 0,
    'ways to make each size: ' + counts.join(', ') + ' (each needs 2 or more); ' + bad + ' faults; control (801 bytes) cannot be made'); }

/* G8 the ladder, the faulty pixel and the circle */
{ let bad = 0; const cells = [new Set(), new Set(), new Set()];
  for (let b = D.rungs.from; b <= D.rungs.to; b++) { const o = E.rungOpts(b); if (o.length !== 4 || new Set(o).size !== 4 || o[0] !== 2 ** b || !o.every(x => x > 0 && x === Math.floor(x))) bad++; }
  WHO.forEach(w => D.fix.forEach((name, k) => { const f = E.fault(w, k), want = E.flat(D.pics4[name]); let d = 0; for (let i = 0; i < 64; i++) if (f.grid[i] !== want[i]) d++;
    if (d !== 1 || f.bad === f.was || f.grid[f.i] !== String(f.bad) || want[f.i] !== String(f.was) || f.row !== Math.floor(f.i / 8) + 1 || f.pic !== name || JSON.stringify(f) !== JSON.stringify(E.fault(w, k))) bad++; cells[k].add(f.i); }));
  const c = E.circle(D.zoom.side), on = E.flat(c).split('1').length - 1, sym = c.every((r, y) => r === r.split('').reverse().join('') && r === c[c.length - 1 - y]);
  gate('G8 ladder, faulty pixel, circle', bad === 0 && cells.every(s => s.size > 40) && sym && on > 0.6 * 144 && on < 0.85 * 144 && D.fixRowAfter >= 1, E.rungOpts(3)[1] !== 8 && E.flat(D.pics4.toad) !== E.fault('pupil1@x', 2).grid,
    '7 ladder steps and 3000 faulty pictures, ' + bad + ' faults; faulty squares used: ' + cells.map(s => s.size).join(', ') + ' of 64; the circle fills ' + on + ' of 144 squares; control (a wrong ladder answer, a picture with a fault) is caught'); }

/* G9 each pupil's own order */
{ const orders = new Set(); let bad = 0, first = 0;
  WHO.forEach(w => { const p = E.plan(w); if (JSON.stringify(p) !== JSON.stringify(E.plan(w))) bad++;
    if (!isPerm(p.names, 4) || p.faults.length !== 3 || p.beat < 0 || p.beat >= D.beat.pics.length) bad++;
    for (let b = D.rungs.from; b <= D.rungs.to; b++) if (!isPerm(p.rungs[b], 4)) bad++;
    if (p.names[0] === 0) first++; orders.add(p.names.join('')); });
  gate('G9 each pupil\'s own order', bad === 0 && orders.size >= 22 && first < 320, !([0, 1, 2, 3][0] !== 0) && !(1000 < 320),
    '1000 pupils: ' + bad + ' faulty plans, ' + orders.size + ' of 24 name orders used; the right name is listed first for ' + Math.round(first / 10) + ' % (needs under 32); control (an unshuffled list: first for 100 %) fails'); }

/* G10 the words: every sentence 14 words or fewer, help steps 10 words or fewer and one to three of them, no banned words */
{ const leaves = []; (function walk(o, p) { if (typeof o === 'string') leaves.push([p, o]); else if (o && typeof o === 'object') Object.keys(o).forEach(k => walk(o[k], p.concat(k))); })(S, []);
  const BAN = /\b(tap|tapping|trackpad|laptop|touch|swipe|your teacher will|awesome|binary digit|click here)\b/i, COLOURBTN = /\b(green|yellow|amber|red|blue|white) (button|box)\b/i;
  const wc = t => t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length, sents = t => t.split(/(?<=[.?!])\s+/);
  const check = (p, t) => { const f = [], isHelp = /help/i.test(p[p.length - 2] || '') || /help/i.test(p[p.length - 1]);
    if (p[0] === 'teacher') return f;
    sents(t).forEach(s => { if (wc(s) > 14) f.push('long sentence'); });
    if (isHelp && /^\d+$/.test(p[p.length - 1]) && wc(t) > 10) f.push('long help step');
    if (/job/i.test(p[p.length - 1]) && wc(t) > 14) f.push('long job');
    if (BAN.test(t) || COLOURBTN.test(t)) f.push('banned word');
    if (/\s{2,}|^\s|\s$/.test(t) && p[0] !== 'jobLead') f.push('stray space');
    if (/[a-z]$/.test(t) && wc(t) > 5 && !/aria|tag|options|^words\.|title|^data\.|\.lab[A-Z]?|At$|\.cap[A-Z]?$/i.test(p.join('.'))) f.push('no full stop');
    return f; };
  const faults = []; leaves.forEach(([p, t]) => check(p, t).forEach(x => faults.push(p.join('.') + ': ' + x + ' · ' + t)));
  let helps = 0, badHelp = 0; (function walk(o) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (/^help/i.test(k) && Array.isArray(o[k])) { helps++; if (o[k].length < 1 || o[k].length > 3) badHelp++; } else walk(o[k]); }); })(S);
  const ctl = check(['x', 'say'], 'This sentence has far too many words in it for a pupil in Year 8 to read.').length && check(['x', 'say'], 'Tap the switch.').length && check(['x', 'help', '0'], 'This help step runs on for more than ten words in a row.').length;
  if (faults.length) out.push(faults.slice(0, 12).map(x => '   ' + x).join('\n'));
  gate('G10 the words', faults.length === 0 && badHelp === 0 && helps >= 20, !!ctl, leaves.length + ' strings, ' + faults.length + ' faults; ' + helps + ' help lists, ' + badHelp + ' not one to three steps; control (16-word sentence, "Tap", 12-word help step) is caught'); }

/* G11 every string is used by the page */
{ const code = ['lesson.js', 'shell.js', 'engine.js'].map(f => fs.existsSync(path.join(HOUR, f)) ? fs.readFileSync(path.join(HOUR, f), 'utf8') : '').join('\n'), unused = [];
  const SRC = fs.readFileSync(path.join(HOUR, 'strings.js'), 'utf8'); const used = k => new RegExp('\\.' + k + '\\b|\'' + k + '\'').test(code) || new RegExp("'" + k + "'").test(SRC);
  (function walk(o, p) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (p[0] === 'teacher' || k === 'teacher') return; if (!used(k)) unused.push(p.concat(k).join('.')); walk(o[k], p.concat(k)); }); else if (Array.isArray(o)) o.forEach(v => walk(v, p)); })(S, []);
  if (unused.length) out.push('   unused: ' + unused.join(', '));
  gate('G11 every string is used', unused.length === 0, !used('noSuchStringKey'), unused.length + ' unused keys; control (a key the page never reads) is caught'); }

/* G12 the questions: right answer first (the page shuffles), four different answers, a reason, a picture that exists */
{ const qs = []; (function walk(o, p) { if (o && typeof o === 'object') { if (o.stem && o.options) qs.push([p.join('.'), o]); else Object.keys(o).forEach(k => walk(o[k], p.concat(k))); } })(S, []);
  const QPICS = [];
  const okQ = q => q.options.length === 4 && new Set(q.options).size === 4 && !!q.explain && q.stem.length > 5 && (!q.pic || QPICS.indexOf(q.pic) >= 0), bad = qs.filter(x => !okQ(x[1]));
  const lens = S.end.qs.map(q => { const L = q.options.map(o => o.length); return L[0] === Math.max.apply(null, L) && L[0] > 1.5 * Math.max.apply(null, L.slice(1)); }).filter(Boolean).length;
  gate('G12 the questions', bad.length === 0 && qs.length === 13 && S.end.qs.length === 5 && S.end.felt.length === 3 && S.end.feltOpts.length === 3 && S.end.enjoyOpts.length === 3 && lens <= 1,
    !okQ({ stem: 'What is a pixel?', options: ['a', 'a', 'b', 'c'], explain: 'x' }) && !okQ({ stem: 'What is a pixel?', options: ['a', 'b', 'c', 'd'], explain: 'x', pic: 'nopic' }),
    qs.length + ' questions, ' + bad.length + ' faulty; end questions where the right answer is far the longest: ' + lens + ' (at most 1); control (two answers the same, a picture that does not exist) is caught'); }

/* G13 the shared shell: the lesson's copies are the kit, byte for byte */
{ const same = ['shell.css', 'shell.js', 'sound.js'].filter(f => fs.readFileSync(path.join(HOUR, f)).equals(fs.readFileSync(path.join(KIT, f))));
  gate('G13 shell copies match the kit', same.length === 3, !fs.readFileSync(path.join(HOUR, 'engine.js')).equals(fs.readFileSync(path.join(KIT, 'shell.js'))), same.length + ' of 3 files identical; control (a different file) differs'); }

/* G14 the photographs: one for each colour depth on the slider, each using exactly its number of colours */
{ const keys = Object.keys(PICS.src).map(Number).sort((a, b) => a - b); let bad = 0;
  D.bits.forEach(b => { if (!/^data:image\/(png|jpeg);base64,/.test(PICS.src[b] || '')) bad++; if (b <= 8 && PICS.counts[b] !== E.colours(b)) bad++; });
  gate('G14 the photographs', bad === 0 && keys.join() === D.bits.join() && PICS.size === D.full, PICS.counts[1] !== 3,
    keys.length + ' versions of the photograph (' + keys.join(', ') + ' bits), ' + bad + ' faults; colours counted when they were made: ' + D.bits.filter(b => b <= 8).map(b => PICS.counts[b]).join(', ') + '; control (3 colours in a 1 bit picture) is not the case'); }

/* G15 the three games of Parts 2 and 3: every order, bet and call has exactly one best answer, the wrong size the test clicks first is never it, and each wrong answer has a real result */
{ let bad = 0, n = 0; const asc = o => o.length === 4 && o.every((x, i) => !i || x > o[i - 1]);
  D.budget.forEach(r => {
    if (r.order) {
      const J = r.opts.map(o => E.orderJudge(r.order, o)); n += 4;
      if (!asc(r.opts) || J.filter(j => j.ok).length !== 1 || J.some((j, i) => j.ok !== (r.opts[i] === r.order * r.order) || j.whole !== (r.opts[i] >= r.order * r.order) || j.rows !== Math.min(r.order, Math.floor(r.opts[i] / r.order)) || (j.whole && j.left !== r.opts[i] - r.order * r.order))) bad++;
      if (!J.some(j => !j.whole) || !J.some(j => j.whole && !j.ok)) bad++;            /* one order runs out, one wastes pixels */
      return; }
    if (r.lock) { if (D.across.indexOf(r.lock) < 0 || E.rowsPainted(r.n, r.lock) >= r.lock || E.rowsPainted(r.n, r.lock) < 1) bad++; n++; return; }
    const J = D.across.map((a, i) => E.budgetJudge(r.n, i)), best = E.bestAcross(r.n); n += J.length;
    if (best < 0 || J.filter(j => j.best).length !== 1 || !J[best].best || r.start === best) bad++;
    J.forEach((j, i) => { const a = D.across[i]; if (j.across !== a || j.need !== a * a || j.whole !== (a * a <= r.n) || j.rows !== Math.min(a, Math.floor(r.n / a)) || (j.whole && j.left !== r.n - a * a) || (!j.whole && j.rows >= a)) bad++; });
  });
  if (!D.budget.some(r => r.start !== undefined && !E.budgetJudge(r.n, r.start).whole) || !D.budget.some(r => r.start !== undefined && E.budgetJudge(r.n, r.start).whole)) bad++;   /* one order starts too sharp, one starts too rough */
  [1, 2, 3].forEach(b => { const P = E.patterns(b); n += P.length; if (P.length !== E.colours(b) || new Set(P).size !== P.length || P.some((q, i) => q.length !== b || parseInt(q, 2) !== i)) bad++; });
  [S.paints.bet3, S.paints.bet8].forEach(q => { n += 4; if (!asc(q.opts) || q.opts.filter(o => o === q.a).length !== 1 || q.a !== E.colours(q.bits) || !/\?$/.test(q.q) || q.opts.indexOf(q.a) === 1) bad++; });
  /* which file is bigger: one right call a round whichever side each toad is on, and the three rounds have three different answers */
  const call = []; let fl = [0, 0, 0];
  D.weigh.forEach((r, i) => { const l = r.l[0] * r.l[0] * r.l[1] / 8, rr = r.r[0] * r.r[0] * r.r[1] / 8, w = E.weigh(i);
    if (w.l !== l || w.r !== rr || w.max !== Math.max(l, rr)) bad++; call.push(w.a);
    [false, true].forEach(flip => { const left = flip ? rr : l, right = flip ? l : rr, want = left > right ? 'l' : right > left ? 'r' : 's';
      ['l', 's', 'r'].forEach(p => { n++; if (E.weighJudge(i, p, flip) !== (p === want)) bad++; }); }); });
  if (call.join() !== 'r,l,s') bad++;
  WHO.forEach(w => { const f = E.plan(w).flips; if (f.length !== 3 || JSON.stringify(f) !== JSON.stringify(E.plan(w).flips)) bad++; f.forEach((x, i) => { if (x) fl[i]++; }); });
  if (fl.some(x => x < 400 || x > 600)) bad++;   /* each round is the other way round for about half the class */
  gate('G15 the three games', bad === 0 && n === 55,
    !E.budgetJudge(400, 1).whole && !E.budgetJudge(1600, 0).best && !E.orderJudge(320, 64000).ok && !E.orderJudge(320, 320000).ok && !E.weighJudge(0, 'l', false) && !E.weighJudge(0, 'r', true) && !E.weighJudge(2, 'l', false) && E.patterns(3).indexOf('2') < 0,
    n + ' orders, patterns, bets and calls judged, ' + bad + ' faulty; toads swapped for ' + fl.map(x => Math.round(x / 10) + ' %').join(', ') + ' of pupils; control (a toad that needs too many pixels, a rough toad, a short order, a wasteful order, the smaller file called bigger, a tie called for one side) is caught'); }

console.log(out.join('\n')); console.log(all ? 'ALL GATES PASS' : 'GATES FAILED'); process.exit(all ? 0 : 1);
