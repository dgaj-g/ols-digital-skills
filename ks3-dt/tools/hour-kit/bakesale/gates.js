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
    has(S.bill.sayEnd, E.money(sb)) && has(S.bill.sayEnd, E.pounds(bill)) && has(S.bill.sayEnd, (sb - bill) + 'p'), D.suspects.filter(id => id && E.pupil(id).f !== '9C').join() === String(D.sam) && has(S.point.bigEnd, E.pupil(D.sam).n) && has(S.point.bigEnd, E.pupil(D.sam).f) && has(S.point.job1, E.pupil(D.sam).f) && !has(S.point.job1, 'Sam'),
    has(S.hook.bigEnd, tot - E.missing().q) && has(S.hook.sayEnd, 'six') && E.missing().q === 6,
    has(S.faults.yesPrice, E.money(cup)) && has(S.faults.yesPrice, E.money(wrongPrice)), has(S.faults.yesForm, E.pupil(sarah).f) && has(S.faults.yesForm, '9C'),
    has(S.guess.big, E.money(D.newPrice)), has(S.old.job, E.money(D.newPrice)), has(S.new1.sayEnd, tot + ' cupcakes × ' + E.money(D.newPrice) + ' = ' + E.pounds(nb)),
    D.guessOpts.indexOf(E.rowsOf('cake', D.cupcake).length) >= 0, D.guessOpts.indexOf(1) >= 0, E.typedRight('36', bill / 100), E.typedRight('£36.00', bill / 100), !E.typedRight('36.80', bill / 100), !E.typedRight('abc', bill / 100),
    has(S.faults.didName, tot) && has(S.faults.didName, qs[0]), has(S.faults.bigEnd, E.missing().form), has(S.faults.didForm, E.shown(6, 'form')),
    has(S.merge.keep, E.money(E.cakeDrop(0).bill)) && has(S.merge.keep, E.money(wrongPrice)) && E.cakeDrop(0).bill === tot * wrongPrice,
    has(S.merge.say2b, E.money(cup)) && has(S.merge.say2b, E.money(wrongPrice)) && E.rowsOf('cake', D.cupcake).filter(r => E.shown(r, 'price') === cup).length === 4,
    has(S.breakit.big, D.breakForm) && has(S.breakit.big, E.pupil(D.breakPupil).n) && has(S.breakit.bigEnd, D.breakForm) && has(S.breakit.already, D.breakForm) && E.pupil(D.breakPupil).f === D.breakForm && D.breakWas !== D.breakForm,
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

/* G4 the case: the slips at the desk, the missing box, who is lying, and the new cases */
{ const n = D.desk.map((x, i) => i), k = n.map(i => E.deskKind(i)), nR = k.filter(x => x === 'R').length, src = i => { const d = D.desk[i]; return d.p ? D.pupils.filter(p => p.id === d.p)[0] : D.cakes.filter(c => c.id === d.c)[0]; };
  const desk = n.length === 8 && nR === 4 && n.every(i => { const c = E.deskCards(i), s = src(i), diff = c.was.filter((v, z) => v !== c.now[z]).length; return c.was[0] === s.n && (k[i] === 'R' ? diff === 0 : diff === 1); });
  gate('G4a the order desk', desk, !(eq(E.deskCards(1).was, E.deskCards(1).now)) && k[1] === 'I' && k.every(x => x === 'R') === false,
    k.join(', ') + ' (' + nR + ' redundant, ' + (n.length - nR) + ' inconsistent, one wrong detail in each); control (a 9A slip for a 9B pupil) is not a match');

  const o = E.orders9(), m = E.missing(), sl = D.sheet[m.id - 1], mine = p => o.filter(x => x.pupil === p), all5 = D.pupils.concat([D.newPupil]);
  const truth = a => { const c = mine(a.who).map(x => x.cake); return a.k === 'only' ? c.length > 0 && c.every(x => x === a.cake) : a.k === 'never' ? c.indexOf(a.cake) < 0 : a.k === 'both' ? c.indexOf(a.cake) >= 0 && c.indexOf(a.cake2) >= 0 : c.length === 0; };
  const al = D.alibis.map(truth), lies = D.alibis.filter((a, i) => !al[i]), proof = [].concat.apply([], lies.map(E.alibiLook));
  /* half the class get each Jack, so nobody can copy the answer */
  const thieves = [D.breakPupil, D.newPupil.id].map(id => { let n = 0; for (let i = 0; i < 1000; i++) if (E.plan('p' + i).thief === id) n++; return n; });
  const ok = eq([m.id, m.q, m.form], [6, 6, '9C']) && sl.pupil === D.sarah && eq(al, D.alibis.map(E.alibiTrue)) && eq(al, [true, false, true, false]) && lies.every(a => E.pupil(a.who) ? E.pupil(a.who).n === D.newPupil.n : a.who === D.newPupil.id) && eq(proof, [7, 9]) && proof.every(x => has(S.alibi.sayEnd, x)) &&
    has(S.alibi.says[0], 'flapjacks') && has(S.alibi.says[1], 'cupcake') && has(S.alibi.says[2], 'cupcakes and brownies') && S.alibi.says.length === 4 && has(S.clue.list[0], m.form) && has(S.clue.list[1], 'Aoife') && has(S.clue.list[2], D.newPupil.n) && has(S.clue.list[3], '{p}') && D.newPupil.f === m.form && all5.filter(p => p.n === D.newPupil.n && p.f === m.form).length === 2 &&
    has(S.slip.bigEnd, 'number {p}') && has(S.slip.saysLab, 'number {p}') && thieves.every(n => n > 400 && n < 600) && thieves[0] + thieves[1] === 1000 && D.pupils.filter(p => p.n === D.newPupil.n && p.f === D.newPupil.f).length === 1 && has(S.close.qs[1].o[0], D.newPupil.n) && has(S.close.qs[1].o[0], 'pupil {k}') && has(S.close.qs[1].o[1], 'pupil {o}') && has(S.slip.crumbs5, 'Pupil ' + D.breakPupil) && has(S.slip.crumbs5, 'two cupcakes') && mine(D.breakPupil).some(x => x.cake === D.cupcake && x.q === 2) && S.close.qs.every(q => q.o.length === 3 && new Set(q.o).size === 3) && !/two Jacks|another Jack|other Jack|pupil 5|number 5/i.test(JSON.stringify([S.hook, S.suspect, S.about, S.faults, S.breakit, S.desk, S.build, S.merge, S.point]));
  gate('G4b the missing cupcakes', ok, !truth({ who: 1, k: 'none' }) && !truth({ who: 1, k: 'only', cake: 2 }) && truth({ who: 5, k: 'only', cake: 3 }),
    'order ' + m.id + ', ' + m.q + ' cupcakes, sent to ' + m.form + '; the four stories are ' + al.join(', ') + ', proved by orders ' + proof.join(' and ') + '; the opening does not give the answer away; control (Sarah has ordered nothing, Sarah ordered only brownies) is judged a lie');

  /* judged here from the tables themselves, never with the engine's own rule */
  const been = (cs, id, room, day) => cs.visits.some(v => v.pupil === id && (room == null || v.room === room) && (day == null || v.day === day));
  const honest1 = (cs, id) => { const w = cs.says[id]; return w.day ? been(cs, id, w.room, w.day) : !been(cs, id, w.room); };
  const fits = (cs, c, p) => ({ form: () => p.f !== c.v, name: () => p.n === c.v, letter: () => p.n.split(' ')[1][0] === c.v, room: () => been(cs, p.id, c.v), day: () => been(cs, p.id, null, c.v), lie: () => !honest1(cs, p.id) })[c.k]();
  const judge = cs => { let left = cs.people, each = true; cs.clues.forEach(c => { if (c.k === 'lie' && left.some(p => !cs.says[p.id])) { each = false; return; } const nx = left.filter(p => fits(cs, c, p)); if (nx.length === left.length || !nx.length) each = false; left = nx; }); return each && left.length === 1 && left[0].id === cs.people[cs.thief].id && new Set(cs.people.map(p => p.id)).size === cs.people.length; };
  const out = [], tablesOf = { form: 1, name: 1, letter: 1, room: 3, day: 2, lie: 3 };
  D.kase.levels.forEach((lv, n) => { let bad = 0, need = 0; const orders = {}; for (let s = 1; s <= 600; s++) { const cs = E.whodunnit(s * 7 + n, n + 1); if (!judge(cs)) bad++; if (cs.clues.some(c => tablesOf[c.k] > lv.tables) || cs.clues.length !== lv.clues + (lv.lie || 0) || cs.people.length !== lv.people) need++; orders[cs.clues.map(c => c.k).join(' ')] = 1; } out.push({ bad: bad, need: need, orders: Object.keys(orders).length }); });
  const twins = [1, 2, 3, 4, 5, 6].every(s => { const c = E.whodunnit(s, 4); return new Set(c.people.map(p => p.n)).size < c.people.length; }), liar = [1, 2, 3, 4, 5, 6].every(s => { const c = E.whodunnit(s, 5); return c.clues[c.clues.length - 1].k === 'lie'; });
  const broken = E.whodunnit(7, 3); broken.clues = broken.clues.slice(0, 1); const honest = E.whodunnit(7, 5), hid = honest.people[honest.thief].id; honest.visits = honest.visits.filter(v => v.pupil !== hid); if (honest.says[hid].day) honest.visits.push({ id: 9, pupil: hid, room: honest.says[hid].room, day: honest.says[hid].day });
  gate('G4c the new cases', out.length === 5 && out.every(o => !o.bad && !o.need && o.orders >= 2) && twins && liar && S.kase.upNext.length === 10 && S.data.kase.tries.join('') === '3333322211' && S.kase.things.length === 10, !judge(broken) && !judge(honest), 'five levels, 600 cases each: ' + out.map(o => o.bad).join(' ') + ' without exactly one thief or with a clue that rules nobody out; ' + out.map(o => o.need).join(' ') + ' that need a table not on the screen; clue orders ' + out.map(o => o.orders).join(' ') + '; case 4 has two pupils with one name, case 5 ends with a liar; control (one clue only, a thief who told the truth) fails');
  /* Set your own case: every pupil can be the thief, no single clue gives the thief away, three clues are always enough, every clue offered is true */
  let stuck = 0, single = 0, untrue = 0, tried = 0; const best = (cs, all, th) => { const L = idx => cs.people.filter(p => idx.every(i => fits(cs, all[i], p))).length; for (let a = 0; a < all.length; a++) for (let b = a; b < all.length; b++) for (let c = b; c < all.length; c++) if (L([a, b, c]) === 1) return true; return false; };
  for (let s = 1; s <= 250; s++) { const cs = E.ownCase(s); cs.people.forEach(p => { tried++; const all = E.ownClues(cs, p.id); if (!all.every(c => fits(cs, c, p))) untrue++; if (all.some(c => cs.people.filter(q => fits(cs, c, q)).length === 1)) single++; if (!best(cs, all, p.id)) stuck++; }); }
  const oc = E.ownCase(3), thin = E.ownClues(oc, 1).slice(0, 1);
  gate('G4d set your own case', !stuck && !single && !untrue && D.kase.most === 3, !best(oc, thin, 1), tried + ' thieves in 250 cases: ' + stuck + ' that three clues cannot catch, ' + single + ' given away by one clue, ' + untrue + ' with a clue that is not true; control (one clue offered) cannot catch the thief'); }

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
    eq(drops, ['keep', 'once', 'ok', 'once']) && has(S.merge.say, 'three times') && sar.length === 3 && has(S.merge.say, 'Six names') && has(S.merge.say, 'two of them are fake') && has(S.merge.bigEnd, 'Four real pupils') && has(S.merge.bigEnd, 'Three cakes');
  gate('G6 cleaning her tables', ok, sar.every(a => E.mergeJudge(a, sam) === 'sam') && E.mergeJudge(1, 3) === 'no' && E.cakeDrop(0).v !== 'ok',
    'Pupils has ' + pr.length + ' rows for ' + D.pupils.length + ' pupils, Cakes has ' + cr.length + ' rows for ' + D.cakes.length + ' cakes; cake rows judged: ' + drops.join(', ') + '; control (merging Sam with Sarah, two different pupils, dropping the right price) is refused'); }

/* G7 linking, key fields, and the two sheets she breaks: one right answer each, worked out from the tables */
{ const o = E.orders9(), all5 = D.pupils.concat([D.newPupil]), L = D.linkOrders, right = L.map(i => [o[i - 1].pupil, o[i - 1].cake]), jack = D.breakPupil, cups = E.rowsOf('cake', D.cupcake);
  const forms = f => all5.filter(p => p.f === f).length;
  const ok = o.length === 9 && eq(L, [8, 9]) && eq(right, [[3, 2], [5, 3]]) && L.every((i, k) => E.linkJudge(i, right[k][0], right[k][1]) === 'ok') && E.linkJudge(8, 1, 2) === 'pupil' && E.linkJudge(8, 3, 1) === 'cake' &&
    has(S.link.notes[0], E.pupil(3).n) && has(S.link.notes[0], o[7].q) && has(S.link.notes[1], D.newPupil.n) && has(S.link.notes[1], 'new') && has(S.link.notes[1], o[8].q) && has(S.jack.note, D.newPupil.n) && has(S.link.bigEnd, 'Nine') &&
    E.namesakes(D.newPupil.n).length === 2 && E.byName(all5, D.newPupil.n) === 0 && eq(E.keyClash('id'), []) && eq(E.keyClash('f'), [2, 3, 5]) && forms('9C') === 3 && has(S.key.noF, 'Three') && has(S.key.noF, '9C') &&
    eq(E.rowsOf('pupil', jack), [2, 7]) && E.breakJudge([2, 7]).v === 'ok' && E.breakJudge([]).v === 'none' && E.breakJudge([2, 5]).v === 'other' && eq(E.formsOf(jack, [2]), ['9C', '9A']) && eq(E.formsOf(jack, [2, 7]), ['9C']) &&
    E.oldJudge(cups).v === 'ok' && E.oldJudge(cups.concat([2])).v === 'extra' && has(S.old.bigEnd, 'Five') && cups.length === 5;
  gate('G7 linking, key fields and breaking', ok, E.linkJudge(9, 2, 3) === 'twin' && eq(E.keyClash('n'), [2, 5]) && E.breakJudge([2]).v === 'half' && eq(E.oldJudge([1, 4, 6, 7]).missed, [3]),
    'orders 8 and 9 → ' + right.map(x => 'pupil ' + x[0] + ' cake ' + x[1]).join('; ') + '; two pupils are called ' + D.newPupil.n + '; control (the other Jack Byrne, name as the key field, one of two forms changed, the £1.60 row missed) is caught'); }

/* G8 one change, how many cells */
{ const n = D.once.map(x => E.changeCount(x));
  gate('G8 change counts', eq(n, [2, 2, 1, 5, 1]) && S.once.qs.length === D.once.length && eq(E.rowsOf('cake', 2), [2, 8]) && eq(E.rowsOf('pupil', 3), [4, 8]) && eq(E.rowsOf('cake', 1), [1, 3, 4, 6, 7]), E.changeCount({ kind: 'cake', id: 1, old: 0 }) !== 5,
    'cells to change: ' + n.join(', ') + '; control (the new tables) needs 1 cell, not 5'); }

/* G9 the extras: every judgement has one right answer that the engine works out */
{ const c = [];
  c.push(['parts', D.parts.length === 12 && eq([0, 1, 2].map(k => D.parts.filter(p => p.kind === k).length), [5, 4, 3]) && new Set(D.parts.map(p => JSON.stringify(p))).size === 12 && S.parts.opts.length === 3 && S.parts.means.length === 3]);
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
  WHO.forEach(w => { for (let play = 0; play < 9; play++) { const sh = E.helpersSheet(E.seedOf(w, play)); let wrong = 0;
      sh.cells.forEach((row, ri) => row.forEach((v, ci) => { if (E.helperWrong(sh, ri, ci)) wrong++; }));
      if (wrong !== 3 || sh.faults.length !== 3 || !sh.faults.every(f => E.helperWrong(sh, f[0], f[1])) || sh.faults.map(f => f[1]).sort().join() !== '0,1,3' || new Set(sh.faults.map(f => f[0])).size !== 3) badSheet++;
      sheets.add(JSON.stringify(sh.cells)); }
    const p = E.plan(w); sortOrders.add(p.desk.join('')); if (!p.close.every(c => isPerm(c, 3)) || p.close.length !== 4) badPlan++; if (p.bad[0] === 0) badFirst++; if (!isPerm(p.desk, 8) || !isPerm(p.parts, 12) || !isPerm(p.same, 8) || !isPerm(p.bad, 5) || !isPerm(E.replay(8, w, 2), 8)) badPlan++; });
  const clean = H.rows.map((x, ri) => [0, 1, 2, 3, 4].filter(ci => E.helperWrong({ cells: H.rows.map((y, r2) => [0, 1, 2, 3, 4].map(c2 => E.helperTruth(r2, c2))) }, ri, ci)).length).reduce((a, b) => a + b, 0);
  gate('G10 helpers sheets and orders of play', badSheet === 0 && sheets.size >= 100 && badFirst === 0 && badPlan === 0 && sortOrders.size >= 900 && H.rows.length === 6, clean !== 3,
    '3,000 sheets: ' + badSheet + ' without exactly three wrong cells (one name, one form, one room), ' + sheets.size + ' different sheets; 1,000 plans: ' + badPlan + ' faulty, ' + sortOrders.size + ' different slip orders, pupil number asked first ' + badFirst + ' times; control (a sheet copied from the lists) has ' + clean + ' wrong cells'); }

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
  const SRC = fs.readFileSync(path.join(HOUR, 'strings.js'), 'utf8'); const used = k => new RegExp('\\.' + k + '\\b|\'' + k + '\'').test(code) || new RegExp("'" + k + "'").test(SRC) || built(k);
  /* a key the page puts together itself: ['p' + number] or [verdict + 'R'], where verdict is 'ok' or 'no' */
  const pre = (code.match(/\['\w+' \+/g) || []).map(x => x.slice(2, -3)), suf = (code.match(/\[verdict \+ '\w+'\]/g) || []).map(x => x.slice(12, -2)), built = k => pre.some(x => new RegExp('^' + x + '\\d+$').test(k)) || suf.some(x => k === 'ok' + x || k === 'no' + x);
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
