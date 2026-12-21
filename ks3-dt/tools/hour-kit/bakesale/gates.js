/* J2 Lesson 8, The Bake Sale Mystery: the gates. Run: node ks3-dt/tools/hour-kit/bakesale/gates.js
   Each gate has a control that must fail. The judge here is separate from the page: it reads strings.js and engine.js only. */
const fs = require('fs'), path = require('path');
const E = require('../../../platform/assets/bakesale/hour/engine.js').BakeEngine, S = require('../../../platform/assets/bakesale/hour/strings.js').STRINGS, D = S.data;
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'bakesale', 'hour'), KIT = path.join(__dirname, '..');
const out = []; let all = true;
const gate = (name, ok, ctlFails, note) => { out.push((ok && ctlFails ? 'PASS ' : 'FAIL ') + name + ' · ' + note + (ctlFails ? '' : ' · CONTROL DID NOT FAIL')); all = all && ok && ctlFails; };
const WHO = []; for (let i = 1; i <= 1000; i++) WHO.push('pupil' + i + '@x');
const has = (t, n) => String(t).indexOf(String(n)) >= 0, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const R8 = [1, 2, 3, 4, 5, 6, 7, 8];

/* G1 the bake sale numbers: every number in the words is worked out again from the tables */
{ const sarah = D.sarah, rows = E.rowsOf('pupil', sarah), qs = rows.map(r => D.sheet[r - 1].q), tot = E.total(sarah), bill = E.bill(sarah), sb = E.sheetBill(sarah), cup = E.cake(D.cupcake).p, nb = E.bill(sarah, D.newPrice);
  const wrongPrice = E.shown(E.faultCells().filter(f => f[1] === 'price')[0][0], 'price');
  const checks = [tot === 24, bill === 3600, sb === 3680, nb === 4200, E.rowsOf('cake', D.cupcake).length === 5,
    has(S.hook.big, qs[0]), has(S.hook.say, tot), has(S.hook.bigEnd, tot),
    has(S.bill.work, qs.join(' + ') + ' = ' + tot), has(S.bill.work, tot + ' × ' + E.money(cup) + ' = ' + E.pounds(bill)), has(S.bill.how, E.money(cup)),
    has(S.bill.sayEnd, E.money(sb)), D.pointAt.length === 2 && !!E.pupil(D.pointAt[0].id) && !!E.cake(D.pointAt[1].id) && D.pointAt.every(p => p.c === 0 || p.c === 1),
    has(S.faults.yesPrice, E.money(cup)) && has(S.faults.yesPrice, E.money(wrongPrice)), has(S.faults.yesForm, E.pupil(sarah).f) && has(S.faults.yesForm, '9C'),
    has(S.guess.big, E.money(D.newPrice)), has(S.old.job, E.money(D.newPrice)), has(S.new1.sayEnd, tot + ' cupcakes × ' + E.money(D.newPrice) + ' = ' + E.pounds(nb)),
    D.guessOpts.indexOf(E.rowsOf('cake', D.cupcake).length) >= 0, D.guessOpts.indexOf(1) >= 0, E.typedRight('36', bill / 100), E.typedRight('£36.00', bill / 100), !E.typedRight('36.80', bill / 100), !E.typedRight('abc', bill / 100),
    has(S.faults.didName, tot) && has(S.faults.didName, qs[0]), has(S.faults.didPrice, (sb - bill) + 'p'), has(S.faults.didForm, E.shown(6, 'form')),
    has(S.merge.keep, E.money(E.cakeDrop(0).bill)) && has(S.merge.keep, E.money(wrongPrice)) && E.cakeDrop(0).bill === tot * wrongPrice,
    has(S.merge.say2b, E.money(cup)) && has(S.merge.say2b, E.money(wrongPrice)) && E.rowsOf('cake', D.cupcake).filter(r => E.shown(r, 'price') === cup).length === 4,
    has(S.breakit.big, D.breakForm) && has(S.breakit.big, E.pupil(D.breakPupil).n) && has(S.breakit.bigEnd, D.breakForm) && E.pupil(D.breakPupil).f !== D.breakForm,
    eq(E.bills(D.newPrice).map(b => [b.was, b.now]), [[3600, 4200], [780, 830], [930, 1005], [500, 500], [200, 200]]), E.bills(D.newPrice)[0].now === nb];
  gate('G1 the bake sale numbers', checks.every(Boolean), !has(S.bill.sayEnd, E.money(3700)),
    'Sarah: ' + qs.join(' + ') + ' = ' + tot + ' cupcakes; right bill ' + E.money(bill) + ', sheet bill ' + E.money(sb) + ', new bill ' + E.money(nb) + '; ' + checks.filter(Boolean).length + ' of ' + checks.length + ' checks hold; control (a sheet bill of £37.00) is not in the words'); }

/* G2 the opening: which rows are Sarah's orders */
{ const j = R8.map(r => E.judgeHook(r)), yes = R8.filter(r => j[r - 1] === 'yes'), naive = R8.filter(r => r !== 1 && E.shown(r, 'name') === E.pupil(D.sarah).n);
  gate('G2 the opening', eq(yes, [3, 6]) && j[0] === 'first' && j[4] === 'sam' && j.filter(x => x === 'other').length === 4 && yes.every(r => E.shown(r, 'name') !== E.pupil(D.sarah).n), naive.length !== 2,
    'rows judged: ' + j.join(', ') + '; both of her other rows spell her name a different way; control (matching the typed name) finds ' + naive.length + ' rows, not 2'); }

/* G3 the fault cells: exactly four, all in Sarah's rows; a clean sheet has none */
{ const f = E.faultCells(), clean = E.faultCells(D.sheet.map(l => ({ pupil: l.pupil, cake: l.cake, q: l.q })));
  gate('G3 the fault cells', eq(f, [[3, 'name'], [3, 'price'], [6, 'name'], [6, 'form']]) && f.every(x => D.sheet[x[0] - 1].pupil === D.sarah && E.isFault(x[0], x[1])) && !E.isFault(1, 'name') && !E.isFault(3, 'many'), clean.length === 0,
    f.length + ' fault cells: ' + f.map(x => 'row ' + x[0] + ' ' + x[1]).join(', ') + '; control (a clean sheet) has ' + clean.length); }

/* G4 redundant or inconsistent: each pair holds one fact twice; the kind comes from the sheet */
{ const k = D.sortPairs.map(p => E.sortKind(p)), nR = k.filter(x => x === 'R').length, nI = k.filter(x => x === 'I').length;
  gate('G4 the pairs to sort', k.length === 4 && nR === 2 && nI === 2 && E.sortScore(k) === 4 && E.sortScore(k.map(x => x === 'R' ? 'I' : 'R')) === 0, E.sortKind([1, 2, 'price']) === null && E.sortScore(['R', 'R', 'R', 'R']) === 2,
    k.join(', ') + ' (' + nR + ' redundant, ' + nI + ' inconsistent); control (two rows about different cakes) is not a pair, and calling every card redundant scores 2 of 4'); }

/* G5 building the tables: every heading has exactly one home; her build is made from the real sheet and judged (the bake sale and the library) */
{ const tabs = Object.keys(S.tables), homes = D.cols.map(c => tabs.filter(t => E.place(c, t))), used = tabs.filter(t => D.cols.some(c => E.place(c, t)));
  const L = D.lib, lh = L.heads.map((h, i) => [0, 1, 2].filter(t => E.libPlace(i, t))), lused = [0, 1, 2].filter(t => L.home.indexOf(t) >= 0);
  const at = k => Object.assign({}, D.homes, k || {}), bt = E.buildTables(D.homes), one = {}; D.cols.forEach(c => { one[c] = 'orders'; });
  const built = E.buildJudge(D.homes).v === 'ok' && bt.pupils.rows.length === 6 && bt.cakes.rows.length === 4 && bt.orders.rows.length === 8 && E.buildJudge(at({ many: 'cakes' })).v === 'rows' && E.buildJudge(at({ many: 'cakes' })).n === 7 && E.buildJudge(at({ price: 'pupils' })).n === 8;
  gate('G5 building the tables', built && homes.every(h => h.length === 1) && used.length === 3 && S.heads.length === D.cols.length && lh.every(h => h.length === 1) && lused.length === 3 && L.heads.length === 6 && S.library.why.length === 6 && L.tabs.length === 3,
    !E.place('price', 'orders') && !E.libPlace(3, 2) && E.buildJudge(at({ price: 'orders' })).v === 'again' && E.buildJudge(one).v === 'one',
    'bake sale: ' + D.cols.map((c, i) => c + ' → ' + homes[i][0]).join(', ') + '; her right build has 6, 4 and 8 rows; library: ' + L.home.join('') + '; control (price in Orders, author in Loans, every heading in one table) is refused'); }

/* G6 cleaning her tables: Sarah's three rows merge into one, Sam is never merged with Sarah, and only the wrong cupcake price can go */
{ const pr = E.pupilRows(), cr = E.cakeRows(), sar = pr.map((r, i) => r.pupil === D.sarah ? i : -1).filter(i => i >= 0), sam = pr.findIndex(r => r.pupil === D.sam), drops = cr.map((r, i) => E.cakeDrop(i).v);
  const ok = pr.length === 6 && cr.length === 4 && sar.length === 3 && new Set(pr.map(r => r.pupil)).size === D.pupils.length && sar.every(a => sar.every(b => a === b || E.mergeJudge(a, b) === 'ok')) &&
    eq(drops, ['keep', 'once', 'ok', 'once']) && has(S.merge.say, 'six') && has(S.merge.say, 'four') && has(S.merge.bigEnd, 'Four pupils') && has(S.merge.bigEnd, 'Three cakes');
  gate('G6 cleaning her tables', ok, sar.every(a => E.mergeJudge(a, sam) === 'sam') && E.mergeJudge(1, 3) === 'no' && E.cakeDrop(0).v !== 'ok',
    'Pupils has ' + pr.length + ' rows for ' + D.pupils.length + ' pupils, Cakes has ' + cr.length + ' rows for ' + D.cakes.length + ' cakes; cake rows judged: ' + drops.join(', ') + '; control (merging Sam with Sarah, two different pupils, dropping the right price) is refused'); }

/* G7 linking, key fields, and the two sheets she breaks: one right answer each, worked out from the tables */
{ const o = E.orders9(), all5 = D.pupils.concat([D.newPupil]), L = D.linkOrders, right = L.map(i => [o[i - 1].pupil, o[i - 1].cake]), jack = D.breakPupil, cups = E.rowsOf('cake', D.cupcake);
  const forms = f => all5.filter(p => p.f === f).length;
  const ok = o.length === 9 && eq(L, [8, 9]) && eq(right, [[3, 2], [5, 3]]) && L.every((i, k) => E.linkJudge(i, right[k][0], right[k][1]) === 'ok') && E.linkJudge(8, 1, 2) === 'pupil' && E.linkJudge(8, 3, 1) === 'cake' &&
    has(S.link.notes[0], E.pupil(3).n) && has(S.link.notes[0], o[7].q) && has(S.link.notes[1], D.newPupil.n) && has(S.link.notes[1], D.newPupil.f) && has(S.link.notes[1], o[8].q) && has(S.jack.note, D.newPupil.n) && has(S.jack.note, o[8].q) && has(S.link.bigEnd, 'Nine') &&
    E.namesakes(D.newPupil.n).length === 2 && E.byName(all5, D.newPupil.n) === 0 && eq(E.keyClash('id'), []) && eq(E.keyClash('f'), [2, 3, 4, 5]) && forms('9A') === 2 && forms('9C') === 2 && has(S.key.noF, '9A') && has(S.key.noF, '9C') &&
    eq(E.rowsOf('pupil', jack), [2, 7]) && E.breakJudge([2, 7]).v === 'ok' && E.breakJudge([]).v === 'none' && E.breakJudge([2, 5]).v === 'other' && eq(E.formsOf(jack, [2]), ['9B', '9A']) && eq(E.formsOf(jack, [2, 7]), ['9B']) &&
    E.oldJudge(cups).v === 'ok' && E.oldJudge(cups.concat([2])).v === 'extra' && has(S.old.bigEnd, 'Five') && cups.length === 5;
  gate('G7 linking, key fields and breaking', ok, E.linkJudge(9, 2, 3) === 'twin' && eq(E.keyClash('n'), [2, 5]) && E.breakJudge([2]).v === 'half' && eq(E.oldJudge([1, 4, 6, 7]).missed, [3]),
    'orders 8 and 9 → ' + right.map(x => 'pupil ' + x[0] + ' cake ' + x[1]).join('; ') + '; two pupils are called ' + D.newPupil.n + '; control (the other Jack Byrne, name as the key field, one of two forms changed, the £1.60 row missed) is caught'); }

/* G8 one change, how many cells */
{ const n = D.once.map(x => E.changeCount(x));
  gate('G8 change counts', eq(n, [2, 2, 1, 5, 1]) && S.once.qs.length === D.once.length && eq(E.rowsOf('cake', 2), [2, 8]) && eq(E.rowsOf('pupil', 3), [4, 8]) && eq(E.rowsOf('cake', 1), [1, 3, 4, 6, 7]), E.changeCount({ kind: 'cake', id: 1, old: 0 }) !== 5,
    'cells to change: ' + n.join(', ') + '; control (the new tables) needs 1 cell, not 5'); }

/* G9 the extras: every judgement has one right answer that the engine works out */
{ const c = [];
  c.push(['parts', D.parts.length === 6 && [0, 1, 2].every(k => D.parts.filter(p => p.kind === k).length === 2) && S.parts.opts.length === 3 && S.parts.means.length === 3]);
  const uk = D.keyTables.map(t => E.uniqueCols(t.rows));
  c.push(['findkey', uk.every(u => u.length === 1) && D.keyTables.every((t, i) => t.heads[uk[i][0]].toLowerCase() === t.word && t.rows.every(r => r.length === t.heads.length)) && new Set(uk.map(u => u[0])).size === 3 && S.findkey.names.length === 3]);
  const fa = D.follow.map(s => E.follow(s)), fmt = [v => v, v => E.money(v), v => v + ' cakes', v => E.money(v), v => v];
  c.push(['follow', S.follow.qs.length === 5 && fa.every((v, i) => S.follow.qs[i].options[0] === fmt[i](v)) && has(S.follow.qs[0].stem, '4') && has(S.follow.qs[1].stem, '8') && has(S.follow.qs[2].stem, '3') && has(S.follow.qs[3].stem, '2') && has(S.follow.qs[4].stem, '4')]);
  const sk = D.same.map(p => E.same(p));
  c.push(['same', D.same.length === 8 && [0, 1, 2].every(k => sk.filter(x => x === k).length >= 2) && S.same.opts.length === 3 && S.same.why.length === 3]);
  const ar = [0, 1, 2].map(i => E.addRow(i));
  c.push(['add', eq(ar.map(r => [r.id, r.pupil, r.cake, r.q, r.isNew]), [[10, 4, 2, 6, false], [11, 3, 3, 2, false], [12, 6, 1, 5, true]]) && D.addNotes.every((n, i) => has(S.add.notes[i], n.who) && has(S.add.notes[i], n.q) && n.qOpts.indexOf(n.q) >= 0) && has(S.add.firstYes, ar[2].pupil) && S.add.jobs.length === 4 && S.add.helpNo.length === 2 && S.add.nos.length === 4 && S.add.firstOptions.length === 3]);
  c.push(['badkeys', eq(E.uniqueCols(D.bad.rows), [0]) && D.bad.rows.every(r => r.length === 5) && D.bad.heads.length === 5]);
  c.push(['own', D.own.length === 3 && D.own.every(t => eq(E.uniqueCols(t.rows), [0]) && t.fields.length === 6 && t.rows.length === 3 && t.rows.every(r => r.length === 6) && t.fields[0].toLowerCase() === t.word)]);
  const bad = c.filter(x => !x[1]).map(x => x[0]);
  gate('G9 the extras', bad.length === 0, E.same([{ n: 'Jack Byrne' }, { n: 'Jack Byrne' }]) !== 0 && E.uniqueCols(D.bad.rows).indexOf(1) < 0,
    c.length + ' extras checked, faulty: ' + (bad.join(', ') || 'none') + '; look-ups: ' + fa.join(', ') + '; control (two orders with one name and no number; first name as a key) is not accepted'); }

/* G10 the helpers sheet and her own order of play: 1,000 pupils */
{ let badSheet = 0; const sheets = new Set(), H = D.helpers, sortOrders = new Set(); let badFirst = 0, badPlan = 0;
  const isPerm = (a, n) => a.length === n && new Set(a).size === n && a.every(x => x >= 0 && x < n);
  WHO.forEach(w => { for (let play = 0; play < 3; play++) { const sh = E.helpersSheet(E.seedOf(w, play)); let wrong = 0;
      sh.cells.forEach((row, ri) => row.forEach((v, ci) => { if (E.helperWrong(sh, ri, ci)) wrong++; }));
      if (wrong !== 3 || sh.faults.length !== 3 || !sh.faults.every(f => E.helperWrong(sh, f[0], f[1])) || sh.faults.map(f => f[1]).sort().join() !== '0,1,3' || new Set(sh.faults.map(f => f[0])).size !== 3) badSheet++;
      sheets.add(JSON.stringify(sh.cells)); }
    const p = E.plan(w); sortOrders.add(p.sort.join('')); if (p.bad[0] === 0) badFirst++; if (!isPerm(p.sort, 4) || !isPerm(p.parts, 6) || !isPerm(p.same, 8) || !isPerm(p.bad, 5) || !isPerm(E.replay(8, w, 2), 8)) badPlan++; });
  const clean = H.rows.map((x, ri) => [0, 1, 2, 3, 4].filter(ci => E.helperWrong({ cells: H.rows.map((y, r2) => [0, 1, 2, 3, 4].map(c2 => E.helperTruth(r2, c2))) }, ri, ci)).length).reduce((a, b) => a + b, 0);
  gate('G10 helpers sheets and orders of play', badSheet === 0 && sheets.size >= 100 && badFirst === 0 && badPlan === 0 && sortOrders.size >= 20 && H.rows.length === 6, clean !== 3,
    '3,000 sheets: ' + badSheet + ' without exactly three wrong cells (one name, one form, one room), ' + sheets.size + ' different sheets; 1,000 plans: ' + badPlan + ' faulty, ' + sortOrders.size + ' of 24 card orders used, pupil number asked first ' + badFirst + ' times; control (a sheet copied from the lists) has ' + clean + ' wrong cells'); }

/* G11 the words: every sentence 14 words or fewer, help steps 10 words or fewer and one to three of them, no banned words */
{ const leaves = []; (function walk(o, p) { if (typeof o === 'string') leaves.push([p, o]); else if (o && typeof o === 'object') Object.keys(o).forEach(k => walk(o[k], p.concat(k))); })(S, []);
  const BAN = /\b(tap|tapping|trackpad|laptop|touch|swipe|your teacher will|awesome|click here)\b/i, COLOURBTN = /\b(green|yellow|amber|red|blue|white) (button|box)\b/i;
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
  const ctl = check(['x', 'say'], 'This sentence has far too many words in it for a pupil in Year 9 to read.').length && check(['x', 'say'], 'Tap the switch.').length && check(['x', 'help', '0'], 'This help step runs on for more than ten words in a row.').length;
  if (faults.length) out.push(faults.slice(0, 12).map(x => '   ' + x).join('\n'));
  gate('G11 the words', faults.length === 0 && badHelp === 0 && helps >= 20, !!ctl, leaves.length + ' strings, ' + faults.length + ' faults; ' + helps + ' help lists, ' + badHelp + ' not one to three steps; control (16-word sentence, "Tap", 12-word help step) is caught'); }

/* G12 every string is used by the page */
{ const code = ['lesson.js', 'shell.js', 'engine.js'].map(f => fs.existsSync(path.join(HOUR, f)) ? fs.readFileSync(path.join(HOUR, f), 'utf8') : '').join('\n'), unused = [];
  const SRC = fs.readFileSync(path.join(HOUR, 'strings.js'), 'utf8'); const used = k => new RegExp('\\.' + k + '\\b|\'' + k + '\'').test(code) || new RegExp("'" + k + "'").test(SRC);
  (function walk(o, p) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (p[0] === 'teacher' || k === 'teacher') return; if (!used(k)) unused.push(p.concat(k).join('.')); walk(o[k], p.concat(k)); }); else if (Array.isArray(o)) o.forEach(v => walk(v, p)); })(S, []);
  if (unused.length) out.push('   unused: ' + unused.join(', '));
  gate('G12 every string is used', unused.length === 0, !used('noSuchStringKey'), unused.length + ' unused keys; control (a key the page never reads) is caught'); }

/* G13 the questions: right answer first (the page shuffles), four different answers, a reason, a picture that exists */
{ const qs = []; (function walk(o, p) { if (o && typeof o === 'object') { if (o.stem && o.options) qs.push([p.join('.'), o]); else Object.keys(o).forEach(k => walk(o[k], p.concat(k))); } })(S, []);
  const QPICS = ['pupils5', 'three'];
  const okQ = q => q.options.length === 4 && new Set(q.options).size === 4 && !!q.explain && q.stem.length > 5 && (!q.pic || QPICS.indexOf(q.pic) >= 0), bad = qs.filter(x => !okQ(x[1]));
  const lens = S.end.qs.map(q => { const L = q.options.map(o => o.length); return L[0] === Math.max.apply(null, L) && L[0] > 1.5 * Math.max.apply(null, L.slice(1)); }).filter(Boolean).length;
  gate('G13 the questions', bad.length === 0 && qs.length === 10 && S.end.qs.length === 5 && S.end.felt.length === 3 && S.end.feltOpts.length === 3 && S.end.enjoyOpts.length === 3 && lens <= 1,
    !okQ({ stem: 'What is a field?', options: ['a', 'a', 'b', 'c'], explain: 'x' }) && !okQ({ stem: 'What is a field?', options: ['a', 'b', 'c', 'd'], explain: 'x', pic: 'nopic' }),
    qs.length + ' questions, ' + bad.length + ' faulty; end questions where the right answer is far the longest: ' + lens + ' (at most 1); control (two answers the same, a picture that does not exist) is caught'); }

/* G14 the shared shell: the lesson's copies are the kit, byte for byte */
{ const same = ['shell.css', 'shell.js', 'sound.js'].filter(f => fs.readFileSync(path.join(HOUR, f)).equals(fs.readFileSync(path.join(KIT, f))));
  gate('G14 shell copies match the kit', same.length === 3, !fs.readFileSync(path.join(HOUR, 'engine.js')).equals(fs.readFileSync(path.join(KIT, 'shell.js'))), same.length + ' of 3 files identical; control (a different file) differs'); }

console.log(out.join('\n')); console.log(all ? 'ALL GATES PASS' : 'GATES FAILED'); process.exit(all ? 0 : 1);
