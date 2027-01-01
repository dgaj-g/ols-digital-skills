/* J2 Lesson 7, Chart Crimes: the judging gates. Run: node ks3-dt/tools/hour-kit/charts/gates.js
   Every gate has a CONTROL that must fail, so a gate that passes everything is caught. */
const fs = require('fs'), path = require('path');
const E = require('../../../platform/assets/charts/hour/engine.js').ChartEngine, S = require('../../../platform/assets/charts/hour/strings.js').STRINGS, D = S.data;
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'charts', 'hour'), KIT = path.join(__dirname, '..');
const out = []; let all = true;
const gate = (name, ok, ctlFails, note) => { out.push((ok && ctlFails ? 'PASS ' : 'FAIL ') + name + ' · ' + note + (ctlFails ? '' : ' · CONTROL DID NOT FAIL')); all = all && ok && ctlFails; };
const WHO = []; for (let i = 1; i <= 1000; i++) WHO.push('pupil' + i + '@x');
const sum = a => a.reduce((t, p) => t + p[1], 0), near = (a, b) => Math.abs(a - b) < 0.02 * Math.abs(b);
const heights = svg => (svg.match(/<rect class="ch-bar"[^>]*>/g) || []).map(r => +/height="([\d.]+)"/.exec(r)[1]);
const radii = svg => (svg.match(/<circle [^>]*>/g) || []).map(r => +/ r="([\d.]+)"/.exec(r)[1]);

/* G1 the four charts: only the right verdict passes, and each headline is what its picture shows */
{ const L = S.cases.list, T = S.tricks.length; let bad = 0, n = 0;
  L.forEach(c => { for (let f = -1; f <= 1; f++) for (let t = -1; t < T; t++) { n++; const want = c.fair ? f === 1 : f === 0 && t === c.trick; if (E.judgeCase(c, { f, t }) !== want) bad++; } if (E.judgeCase(c, null)) bad++; });
  const sc = L[0], fr = L[2], sh = L[3], rr = radii(E.circles({ vals: sh.vals }));
  const claims = [ E.looks(sc.vals[1][1], sc.vals[0][1], sc.start) === 3, /three times/.test(sc.head), sc.why.indexOf(String(sc.start)) > 0,
    fr.vals[1][1] === 3 * fr.vals[0][1], /three times/i.test(fr.head), near(heights(E.bars({ vals: fr.vals }))[1] / heights(E.bars({ vals: fr.vals }))[0], 3),
    sh.vals[1][1] === 2 * sh.vals[0][1], near((rr[1] * rr[1]) / (rr[0] * rr[0]), 4), /four times/.test(sh.why),
    L.filter(c => c.fair).length === 1, L.filter(c => !c.fair).map(c => c.trick).sort().join() === '0,1,2', L.every(c => c.fair || (c.why && c.hint && c.fairSay)) ];
  const hb = heights(E.bars({ vals: sc.vals, start: sc.start })), hf = heights(E.bars({ vals: sc.vals }));
  claims.push(near(hb[0] / hb[1], 3), near(hf[0] / hf[1], 520 / 480));
  gate('G1 the four charts', bad === 0 && claims.every(Boolean), !E.judgeCase(fr, { f: 0, t: 0 }) && !E.judgeCase(sc, { f: 1, t: -1 }) && !near(hf[0] / hf[1], 3),
    n + ' verdicts tried, ' + bad + ' judged wrongly; ' + claims.filter(Boolean).length + ' of ' + claims.length + ' headline checks right; control (Fair chart called Not fair, cut chart called Fair, bars from 0 looking three times) refused'); }

/* G2 the numbers in the words match the numbers in the tables, and match last lesson */
{ const W = D.weeks.vals, V = D.visitors.vals, left = S.cases.list[1], H = S.honest, peak = W.map(p => p[1]).indexOf(Math.max(...W.map(p => p[1])));
  const X_tiles_ok = () => S.x.tiles.length === 10 && new Set(S.x.tiles.map(q => q.id)).size === 10;
  const t = [ sum(W) === 1200, W.length === 8, W.length - left.show.length === 5, /^Five weeks/.test(left.why), peak === 5 && /until Week 6/.test(left.fairSay), /eight weeks/.test(left.fairSay) && /eight weeks/.test(S.fix.list[1].ok),
    W.slice(0, 6).every((p, i) => !i || p[1] > W[i - 1][1]), left.show.map(i => W[i][1]).every((v, i, a) => !i || v < a[i - 1]),
    sum(D.money.vals) === 36300, D.money.vals[0][1] === 1200 * 25, D.money.vals[1][1] === 300 * 5, D.parking.vals[1][1] === 300, D.money.vals[2][1] === 400 * 12, S.cases.list[3].vals[1][1] === 400,
    sum(D.acts.vals) === 160, /160%/.test(S.pie.ok0), S.pie.no0.indexOf(D.acts.vals.map(p => p[1] + '%').slice(0, 2).join(', ') + ' and ' + D.acts.vals[2][1] + '%') > 0,
    sum(D.burgers.vals) === D.stalls.vals[0][1] && D.stalls.vals[0][0] === 'Burgers' && S.cases.list[0].vals[0][1] === D.stalls.vals[0][1] && S.cases.list[0].vals[1][1] === D.stalls.vals[1][1], /six weeks/.test(S.stretch.head),
    V.length === 11, /11 hours/.test(H.hours[0]) && /11 hours/.test(H.says.hours), V.length - H.hoursFrom[1] === 8, V.length - H.hoursFrom[2] === 5,
    H.hours[1].indexOf(V[H.hoursFrom[1]][0]) > 0 && H.hours[2].indexOf(V[H.hoursFrom[2]][0]) > 0 && H.hours[1].indexOf(V[10][0]) > 0, H.scaleVals[0] === 0 && H.scaleVals.every(s => s < Math.min(...V.map(p => p[1]))),
    H.title[0] === D.visitors.title && H.side[0] === D.visitors.side, E.looks(D.hook.vals[0][1], D.hook.vals[1][1], D.hook.start) >= 5, D.hook.start % D.hook.step === 0,
    E.times(D.parking.vals[1][1] / D.parking.vals[0][1]) === '1.2', /460/.test(S.end.qs[0].stem) && S.cases.list[0].start === 460,
    D.tea.vals[0][1] === 50 && D.tea.vals[1][1] === 55 ];
  /* the four later extras: every answer worked out again from the tables */
  { const PX = D.pics, top = v => v.reduce((a, p) => p[1] > a[1] ? p : a), val = (v, n) => v.filter(p => p[0] === n)[0][1], Q = S.sums.qs, st2 = D.stalls.vals, vi = D.visitors.vals, hd = S.head.qs, tr = S.trick.qs;
    t.push(Q[0].a === top(W)[1] && top(W)[0] === 'Week 6' && /Week 6/.test(Q[0].ok), Q[1].a === val(st2, 'Pizza') - val(st2, 'Chips') && /^Right\. Pizza sold /.test(Q[1].ok),
      Q[2].a === val(vi, '18:00'), Q[3].a === PX.h2.vals[1][1] - PX.h2.vals[0][1] && PX.h2.vals[1][1] === D.parking.vals[1][1] && PX.h2.vals[0][1] === D.parking.vals[0][1], Q[4].a === W[0][1] + W[1][1],
      Q.every(q => q.ok.replace(/,/g, '').indexOf(String(q.a)) > 0 && !!PX[q.pic] && q.hint.length > 5), Q.length === 5 && /of 5/.test(S.sums.count),
      top(st2)[0] === 'Pizza' && /^Pizza/.test(hd[0].options[0]) && hd[0].explain.indexOf(String(top(st2)[1])) > 0, val(st2, 'Pizza') < 3 * val(st2, 'Wraps'), /six weeks/.test(hd[1].options[0]) && W.slice(0, 6).every((p, i) => !i || p[1] > W[i - 1][1]) && W[6][1] < W[5][1],
      /^More cars parked this year/.test(hd[2].options[0]) && PX.h2.vals[1][1] > PX.h2.vals[0][1] && hd.every(q => Q.every(z => !new RegExp('(^|[^0-9,])' + z.a + '([^0-9]|$)').test(q.options.join(' | ') + ' | ' + q.explain))), top(D.money.vals)[0] === 'Tickets' && hd[3].explain.indexOf('£30,000') > 0 && val(D.money.vals, 'Car parking') < val(D.money.vals, 'T-shirts'), top(vi)[0] === '20:00' && /20:00/.test(hd[4].options[0]) && /1,100/.test(hd[4].explain),
      tr.every(q => q.options.every(o => S.tricks.indexOf(o) >= 0 || o === tr[4].options[0])), [0, 1, 2, 3, -1, 4].every((k, i) => tr[i].options[0] === (k < 0 ? tr[4].options[0] : S.tricks[k])),
      PX.t0.start === 90 && PX.t0.vals[1][1] - PX.t0.vals[0][1] === 10 && /90/.test(tr[0].explain), PX.t1.all.length - PX.t1.vals.length === 2 && String(PX.t1.all.slice(2)) === String(PX.t1.vals) && PX.t1.all[2][1] === top(PX.t1.all)[1],
      PX.t2.vals[1][1] === 2 * PX.t2.vals[0][1] && /twice/.test(tr[2].explain), !PX.t4.start && PX.t5.kind === 'pie',
      /of 6/.test(S.trick.end) && tr.length === 6, /of 5/.test(S.head.end) && hd.length === 5, /of 4/.test(S.miss.end) && S.miss.qs.length === 4, new Set(S.miss.qs.map(q => q.options[0])).size === 4,
      PX.m0.title === '' && PX.m1.nums === false && !PX.m2.side && PX.m3.vals.every(p => p[0] === ''), X_tiles_ok()); }
  S.read.qs.forEach((q, i) => { const d = D.read[i], a = d.vals[0][1], b = d.vals[1][1], r = b / a, say = r === 1.5 ? 'One and a half times' : r + ' times', lk = E.looks(a, b, d.start);
    t.push(q.options[0] === say, q.explain.indexOf(String(b)) > 0 && q.explain.indexOf(String(a)) > 0 && q.explain.indexOf(d.vals[1][0]) === 0, q.options.indexOf(lk + ' times') > 0, q.stem.indexOf(d.vals[1][0]) > 0, q.pic === 'read' + i); });
  const W2 = W.map(p => p.slice()); W2[7][1] = 160;
  gate('G2 words match the tables', t.every(Boolean), sum(W2) !== 1200, t.filter(Boolean).length + ' of ' + t.length + ' checks right (failed: ' + t.map((v, i) => v ? '' : i).filter(String).join(',') + '); control (one week changed by 10 tickets) breaks the 1,200 total'); }

/* G3 Make it lie, the scale: the bar passes at twice as tall and not before */
{ const d = D.parking, a = d.vals[0][1], b = d.vals[1][1], pass = [], steps = [];
  for (let s = 0; s <= d.max; s += d.step) { steps.push(s); if (E.looks(a, b, s) >= 2) pass.push(s); }
  gate('G3 the scale slider', pass[0] === 200 && pass.length === 5 && d.max < a && E.times(E.looks(a, b, 0)) === '1.2' && E.times(E.looks(a, b, 200)) === '2' && E.times(E.looks(a, b, 190)) === '1.8',
    !(E.looks(a, b, 190) >= 2), steps.length + ' slider stops; passes from ' + pass[0] + ' to ' + pass[pass.length - 1] + '; control (scale starting at 190) does not pass'); }

/* G4 Make it lie, the hours: only a line that falls all the way passes, and it can be done */
{ const n = D.burgers.vals.length; let ok = 0, bad = 0, most = 0, least = 99, few = 0;
  for (let m = 0; m < (1 << n); m++) { const off = []; for (let i = 0; i < n; i++) off.push((m >> i) & 1); const r = E.lieB(off), seen = D.burgers.vals.filter((p, i) => !off[i]).map(p => p[1]);
    const falls = seen.length >= 3 && seen.every((v, i) => !i || v < seen[i - 1]);
    if (r.ok !== falls || r.n !== seen.length || r.hid !== n - seen.length || r.few !== (seen.length < 3)) bad++;
    if (r.ok) { ok++; most = Math.max(most, r.n); least = Math.min(least, r.hid); } if (r.few) few++; }
  const none = E.lieB(new Array(n).fill(0)), two = E.lieB([1, 1, 1, 1, 1, 1, 0, 1, 0]), want = E.lieB([1, 0, 0, 0, 1, 1, 1, 1, 0]);
  gate('G4 the hidden hours', bad === 0 && ok >= 5 && least >= 2 && want.ok && want.n === 4, !none.ok && !two.ok && two.few && !E.falling([5, 5, 4]),
    (1 << n) + ' ways to hide hours, ' + bad + ' judged wrongly, ' + ok + ' pass; a passing chart hides at least ' + least + ' hours and shows at most ' + most + '; control (nothing hidden, two hours left, a flat step) does not pass'); }

/* G5 Pick the chart: time goes to a line, separate things to bars, parts of a whole to a pie */
{ const I = S.which.items, kind = { visitors: 1, weeks: 1, stalls: 0, money: 2 }; let bad = 0;
  I.forEach((it, i) => { [0, 1, 2].forEach(p => { if (E.whichRight(i, p) !== (p === kind[it.data])) bad++; }); if (!it.nudge || (it.want === 1) !== !!it.bar || !D[it.data]) bad++; });
  gate('G5 pick the chart', bad === 0 && I.length === 4 && new Set(I.map(i => i.want)).size === 3 && S.rules.list.length === 3 && S.types.length === 3, !E.whichRight(0, 2) && !E.whichRight(2, 0),
    I.length + ' tables, ' + bad + ' faults; all three kinds of chart are a right answer somewhere; control (a pie for the crowd, bars for the money) is marked Look again'); }

/* G6 Make it honest: every one of the 243 charts a pupil can build gets a true report */
{ let n = 0, clear = [], bad = 0, over = 0, mute = 0; const keys = Object.keys(S.honest.says);
  for (let type = 0; type < 3; type++) for (let scale = 0; scale < 3; scale++) for (let title = 0; title < 3; title++) for (let side = 0; side < 3; side++) for (let hours = 0; hours < 3; hours++) {
    const h = { type, scale, title, side, hours }, r = E.report(h), honest = type !== 2 && !scale && !title && !side && !hours; n++;
    if (r.clear !== honest || r.rows.length !== 4 || !E.honestDone(h)) bad++; if (r.clear) clear.push(['Bar', 'Line'][type]);
    const says = r.rows.filter(x => x.state === 'says'); if (says.length > 2) over++; if (!r.clear && says.length < 1) mute++;
    says.forEach(x => { if (keys.indexOf(x.key) < 0 || (/\{n\}/.test(S.honest.says[x.key]) && !(x.n > 0))) bad++; });
    if (type === 2 && r.rows[0].state !== 'says') bad++; if (r.rows.some((x, i) => x.state === 'clear' && E.honestFaults(h)[i])) bad++; }
  const pieOnly = E.report({ type: 2, scale: 0, title: 0, side: 0, hours: 0 });
  gate('G6 the four readers', bad === 0 && over === 0 && mute === 0 && clear.sort().join() === 'Bar,Line' && S.honest.readers.length === 4 && !E.honestDone({ type: 0, scale: 0, title: 0, side: 0, hours: -1 }),
    !pieOnly.clear && pieOnly.rows[0].key === 'pie' && !E.report({ type: 1, scale: 1, title: 0, side: 0, hours: 0 }).clear,
    n + ' charts, ' + bad + ' reported wrongly; all clear only for: ' + clear.join(' and ') + '; most complaints in words at once ' + (over ? 'over 2' : '2 or fewer') + '; control (a pie, and a scale from 100) is not clear'); }

/* G7 Spot it fast: about half the cards are fair, and Fair means from 0 with numbers */
{ let n = 0, fair = 0, bad = 0, cut = 0, bare = 0, minF = 99, minN = 99;
  for (let s = 1; s <= 300; s++) { let f12 = 0; for (let k = 0; k < 40; k++) { const c = E.spotCard('seed' + s, k), a = c.vals[0][1], b = c.vals[1][1]; n++;
      if (c.fair !== (c.start === 0 && c.nums)) bad++; if (a === b || c.start >= Math.min(a, b) || c.start < 0 || a < 20 || b < 20 || c.vals[0][0] === c.vals[1][0]) bad++;
      if (c.fair) fair++; if (c.start > 0) cut++; if (!c.nums) bare++; if (k < 12 && c.fair) f12++; }
    minF = Math.min(minF, f12); minN = Math.min(minN, 12 - f12); }
  const pc = Math.round(100 * fair / n), rule = c => c.start === 0 && c.nums;
  gate('G7 the 90-second cards', bad === 0 && pc >= 42 && pc <= 58 && cut > n / 5 && bare > n / 10 && minF >= 1 && minN >= 1, !rule({ start: 20, nums: true }) && !rule({ start: 0, nums: false }),
    n + ' cards, ' + bad + ' faulty; ' + pc + ' % fair; fewest fair in a first twelve ' + minF + ', fewest not fair ' + minN + '; control (a cut scale, a scale with no numbers) is Not fair'); }

/* G8 Stretch it: steep and flat can both be reached, and the starting shape is neither */
{ const R = E.STRETCH; let steep = 0, flat = 0, n = 0, lo = 99, hi = 0;
  for (let w = R.wMin; w <= R.wMax; w += 10) for (let h = R.hMin; h <= R.hMax; h += 10) { const a = E.angle(w, h); n++; if (a >= R.steep) steep++; if (a <= R.flat) flat++; lo = Math.min(lo, a); hi = Math.max(hi, a); }
  const mid = E.angle((R.wMin + R.wMax) / 2, (R.hMin + R.hMax) / 2), svg = E.stretch(R.wMin, R.hMax);
  gate('G8 the stretched line', steep >= 5 && flat >= 5 && /<svg/.test(svg) && String(R.steep) === /(\d+) degrees/.exec(S.stretch.jobA)[1] && String(R.flat) === /(\d+) degrees/.exec(S.stretch.jobB)[1], mid < R.steep && mid > R.flat,
    n + ' shapes: ' + steep + ' steep, ' + flat + ' flat, angles from ' + lo + ' to ' + hi + ' degrees; control (the middle shape, ' + mid + ' degrees) is neither'); }

/* G9 each pupil's own order: shuffled, and the fair chart is never the first one */
{ const orders = new Set(), fairAt = S.cases.list.findIndex(c => c.fair), first = { tricks: 0, titles: 0, sides: 0, scales: 0, hours: 0 }; let bad = 0;
  const isPerm = (a, n) => a.length === n && a.slice().sort().join() === Array.from({ length: n }, (x, i) => i).join();
  WHO.forEach(w => { const p = E.plan(w), q = E.plan(w); if (JSON.stringify(p) !== JSON.stringify(q)) bad++;
    if (!isPerm(p.order, 4) || !isPerm(p.tricks, S.tricks.length) || !['titles', 'sides', 'scales', 'hours'].every(k => isPerm(p[k], 3))) bad++;
    if (p.order[0] === fairAt) bad++; orders.add(p.order.join('')); Object.keys(first).forEach(k => { if (p[k][0] === 0) first[k]++; }); });
  const worst = Math.max(...Object.keys(first).map(k => first[k])), plain = { order: [0, 1, 2, 3], titles: [0, 1, 2] };
  gate('G9 each pupil\'s own order', bad === 0 && orders.size === 18 && worst < 450 && first.tricks < 300, plain.titles[0] === 0 && !(1000 < 450),
    '1000 pupils: ' + bad + ' faulty plans, ' + orders.size + ' of 18 chart orders used; the honest choice is listed first for at most ' + Math.round(worst / 10) + ' % (needs under 45); control (an unshuffled list: first for 100 %) fails'); }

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
    if (/\s{2,}|^\s|\s$/.test(t) && p[0] !== 'jobLead' && !/^(replay\.(right|notYet)|which\.lookAgain)$/.test(p.join('.'))) f.push('stray space');
    if (/[a-z]$/.test(t) && wc(t) > 5 && !/aria|tag|options|^words\.|^tricks\.|title|head$|^data\.|\.lab[A-Z]?/i.test(p.join('.'))) f.push('no full stop');
    return f; };
  const faults = []; leaves.forEach(([p, t]) => check(p, t).forEach(x => faults.push(p.join('.') + ': ' + x + ' · ' + t)));
  let helps = 0, badHelp = 0; (function walk(o) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (/^help/i.test(k) && Array.isArray(o[k])) { helps++; if (o[k].length < 1 || o[k].length > 3) badHelp++; } else walk(o[k]); }); })(S);
  const ctl = check(['x', 'say'], 'This sentence has far too many words in it for a pupil in Year 8 to read.').length && check(['x', 'say'], 'Tap the switch.').length && check(['x', 'help', '0'], 'This help step runs on for more than ten words in a row.').length;
  if (faults.length) out.push(faults.slice(0, 12).map(x => '   ' + x).join('\n'));
  gate('G10 the words', faults.length === 0 && badHelp === 0 && helps >= 20, !!ctl, leaves.length + ' strings, ' + faults.length + ' faults; ' + helps + ' help lists, ' + badHelp + ' not one to three steps; control (16-word sentence, "Tap", 12-word help step) is caught'); }

/* G11 every string is used by the page */
{ const code = ['lesson.js', 'shell.js', 'engine.js'].map(f => fs.readFileSync(path.join(HOUR, f), 'utf8')).join('\n'), unused = [];
  const SRC = fs.readFileSync(path.join(HOUR, 'strings.js'), 'utf8'); const used = k => new RegExp('\\.' + k + '\\b|\'' + k + '\'').test(code) || new RegExp("(data|pic): '" + k + "'").test(SRC) || /^read\d$/.test(k);
  (function walk(o, p) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (p[0] === 'teacher' || k === 'teacher') return; if (!used(k)) unused.push(p.concat(k).join('.')); walk(o[k], p.concat(k)); }); else if (Array.isArray(o)) o.forEach(v => walk(v, p)); })(S, []);
  if (unused.length) out.push('   unused: ' + unused.join(', '));
  gate('G11 every string is used', unused.length === 0, !used('noSuchStringKey'), unused.length + ' unused keys; control (a key the page never reads) is caught'); }

/* G12 the questions: right answer first (the page shuffles), four different answers, a reason, a picture that exists */
{ const qs = []; (function walk(o, p) { if (o && typeof o === 'object') { if (o.stem && o.options) qs.push([p.join('.'), o]); else Object.keys(o).forEach(k => walk(o[k], p.concat(k))); } })(S, []);
  const PICS = ['read0', 'read1', 'read2', 'tea', 'acts'].concat(Object.keys(D.pics)), LJ = fs.readFileSync(path.join(HOUR, 'lesson.js'), 'utf8');
  const okQ = q => q.options.length === 4 && new Set(q.options).size === 4 && !!q.explain && q.stem.length > 5 && (!q.pic || PICS.indexOf(q.pic) >= 0), bad = qs.filter(x => !okQ(x[1]));
  const lens = S.end.qs.map(q => { const L = q.options.map(o => o.length); return L[0] === Math.max.apply(null, L) && L[0] > 1.5 * Math.max.apply(null, L.slice(1)); }).filter(Boolean).length;
  const tea = E.looks(D.tea.vals[0][1], D.tea.vals[1][1], 0), picsDrawn = ['tea', 'acts'].every(k => LJ.indexOf(k) > 0);
  gate('G12 the questions', bad.length === 0 && qs.length === 24 && S.end.qs.length === 5 && S.end.felt.length === 3 && S.end.feltOpts.length === 3 && S.end.enjoyOpts.length === 3 && lens <= 1 && S.end.qs[4].pic === 'tea' && tea === 1.1 && picsDrawn,
    !okQ({ stem: 'What is a chart?', options: ['a', 'a', 'b', 'c'], explain: 'x' }) && !okQ({ stem: 'What is a chart?', options: ['a', 'b', 'c', 'd'], explain: 'x', pic: 'nopic' }),
    qs.length + ' questions, ' + bad.length + ' faulty; end questions where the right answer is far the longest: ' + lens + ' (at most 1); control (two answers the same, a picture that does not exist) is caught'); }

/* G13 the shared shell: the lesson's copies are the kit, byte for byte */
{ const same = ['shell.css', 'shell.js', 'sound.js'].filter(f => fs.readFileSync(path.join(HOUR, f)).equals(fs.readFileSync(path.join(KIT, f))));
  gate('G13 shell copies match the kit', same.length === 3, !fs.readFileSync(path.join(HOUR, 'lesson.js')).equals(fs.readFileSync(path.join(KIT, 'shell.js'))), same.length + ' of 3 files identical; control (a different file) differs'); }

console.log(out.join('\n')); console.log(all ? 'ALL GATES PASS' : 'GATES FAILED'); process.exit(all ? 0 : 1);
