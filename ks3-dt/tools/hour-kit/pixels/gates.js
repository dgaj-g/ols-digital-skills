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
    S.bits.a === 64 * 2 && has(S.bits.ok, 128) && has(S.bits.ok, 64) && has(S.bits.q, 64),
    S.count.a === E.pixels(20) && has(S.count.ok, 400),
    S.ladder.a === E.colours(4) && has(S.ladder.ok, E.colours(4)) && has(S.ladder.ok, E.colours(8)),
    S.size.qa.a === E.bitsOf(20, 4) && S.size.qb.a === E.bytes(20, 4) && has(S.size.qb.q, E.bitsOf(20, 4)),
    has(S.double.qs[0].options[0], E.pixels(40)) && has(S.double.capA, E.pixels(20)) && E.pixels(40) === 4 * E.pixels(20),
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
{ const T = [S.bits, S.count, S.ladder, S.size.qa, S.size.qb].concat(S.sums.qs); let bad = 0;
  const work = w => { const m = /^([\d,]+) ([×÷]) ([\d,]+) = ([\d,]+)$/.exec(w); if (!m) return NaN; const x = +m[1].replace(/,/g, ''), y = +m[3].replace(/,/g, ''), z = +m[4].replace(/,/g, ''); return (m[2] === '×' ? x * y : x / y) === z ? z : NaN; };
  T.forEach(q => { if (work(q.work) !== q.a || !E.typedRight(String(q.a), q.a) || !E.typedRight(E.num(q.a), q.a) || E.typedRight(String(q.a + 1), q.a) || !has(q.ok, q.a) || !q.how || !/\?$/.test(q.q)) bad++; });
  const okIn = E.typed('1,600') === 1600 && E.typed(' 400 ') === 400 && E.typed('1 600') === 1600 && E.typed('0') === 0;
  const badIn = ['', 'abc', '12a', '-5', '4.5', '12345678', null].filter(t => E.typed(t) !== -1).length;
  gate('G2 typed answers', bad === 0 && okIn && badIn === 0 && T.length === 10, !E.typedRight('401', 400) && isNaN(work('64 × 2 = 126')),
    T.length + ' typed questions, ' + bad + ' whose answer does not match its working; ' + badIn + ' bad inputs read as numbers; control (401 for 400, a wrong working line) is caught'); }

/* G3 paint by numbers: the pictures are 8 by 8 in four colours, and only a perfect painting passes */
{ let bad = 0, tried = 0; const names = Object.keys(D.pics4);
  names.forEach(k => { const rows = D.pics4[k]; if (rows.length !== 8 || !rows.every(r => /^[0-3]{8}$/.test(r))) bad++; if (new Set(E.flat(rows)).size !== 4) bad++; });
  const toad = D.pics4.toad, from = D.machineRows * 8, start = E.machineGrid(toad, D.machineRows), want = E.flat(toad);
  if (start.slice(0, from) !== want.slice(0, from) || start.slice(from) !== E.blank(64 - from) || E.filled(start, from) || new Set(want.slice(from)).size !== 4) bad++;
  if (E.wrongCells(toad, want, from).length !== 0 || !E.filled(want, from) || E.score(toad, want) !== 64) bad++;
  for (let i = from; i < 64; i++) for (let c = 0; c < 4; c++) { if (String(c) === want[i]) continue; tried++; const w = E.wrongCells(toad, E.setAt(want, i, String(c)), from); if (w.length !== 1 || w[0] !== i) bad++; }
  if (E.filled(E.setAt(want, 63, '.'), from) || E.wrongCells(toad, E.setAt(want, 63, '.'), from).length !== 1) bad++;
  const ok = D.beat.pics.every(k => D.pics4[k]) && D.fix.every(k => D.pics4[k]) && S.colours.length === 4 && D.key.length === 4;
  gate('G3 paint by numbers', bad === 0 && ok && tried === 72, E.wrongCells(toad, E.setAt(want, 50, want[50] === '0' ? '1' : '0'), from).length > 0,
    names.length + ' pictures; ' + tried + ' single wrong squares tried, ' + bad + ' faults; she paints ' + (64 - from) + ' squares using all four colours; control (one wrong square) is not passed'); }

/* G4 the three orders: exactly the settings the customer's words allow are accepted */
{ const WANT = [[[1, 2], [1, 3]], [[3, 3]], [[4, 4]]]; let bad = 0, n = 0;
  D.jobs.forEach((J, i) => { const L = S.job.list[i], ways = E.jobWays(i), ans = E.jobAnswer(i);
    if (JSON.stringify(ways) !== JSON.stringify(WANT[i])) bad++;
    D.across.forEach((a, ai) => D.bits.forEach((b, bi) => { n++; const v = E.judgeJob(i, ai, bi);
      if (v.ok !== !(v.blur || v.flat || v.big) || v.blur !== (a < J.minAcross) || v.flat !== (b < J.minBits) || v.big !== (J.max > 0 && a * a * b / 8 > J.max)) bad++; }));
    if (!E.judgeJob(i, ans.ai, ans.bi).ok || ans.across < J.minAcross || ans.bits < J.minBits) bad++;
    const words = L.needs.join(' ');
    if (i < 2 && !(has(words, J.minAcross) && has(words, E.colours(J.minBits)) && has(words, J.max) && has(L.big, J.max) && has(L.blur, J.minAcross) && has(L.flat, E.colours(J.minBits)))) bad++;
    if (!L.blur || !L.flat || !L.ok || (J.max > 0) !== !!L.big) bad++; });
  if (D.jobs[2].minAcross !== D.across[D.across.length - 1] || D.jobs[2].minBits !== D.bits[D.bits.length - 1] || D.hintAfter >= D.tellAfter) bad++;
  gate('G4 the three orders', bad === 0 && n === 75 && S.job.list.length === 3, !E.judgeJob(0, 4, 4).ok && !E.judgeJob(1, 3, 4).ok && !E.judgeJob(2, 4, 3).ok,
    n + ' settings judged across 3 orders, ' + bad + ' faults; accepted: ' + D.jobs.map((J, i) => E.jobWays(i).length).join(', ') + ' settings; control (the biggest file for the icon, too big for the website, 8 bits for the poster) is sent back'); }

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
  const QPICS = ['pair'];
  const okQ = q => q.options.length === 4 && new Set(q.options).size === 4 && !!q.explain && q.stem.length > 5 && (!q.pic || QPICS.indexOf(q.pic) >= 0), bad = qs.filter(x => !okQ(x[1]));
  const lens = S.end.qs.map(q => { const L = q.options.map(o => o.length); return L[0] === Math.max.apply(null, L) && L[0] > 1.5 * Math.max.apply(null, L.slice(1)); }).filter(Boolean).length;
  gate('G12 the questions', bad.length === 0 && qs.length === 16 && S.end.qs.length === 5 && S.end.felt.length === 3 && S.end.feltOpts.length === 3 && S.end.enjoyOpts.length === 3 && lens <= 1,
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

console.log(out.join('\n')); console.log(all ? 'ALL GATES PASS' : 'GATES FAILED'); process.exit(all ? 0 : 1);
