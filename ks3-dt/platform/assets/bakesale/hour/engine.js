/* J2 Lesson 8, The Bake Sale Mystery: the judging. No words of its own: every word and number comes from strings.js.
   Rows of the sheet and order numbers count from 1, as the pupil sees them. Prices are in pence. */
(function (g) {
  'use strict';
  var S = typeof window !== 'undefined' ? window.STRINGS : require('./strings.js').STRINGS, D = S.data;

  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function perm(n, r) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function money(p) { return '£' + (p / 100).toFixed(2); }
  function pounds(p) { return p % 100 ? money(p) : '£' + p / 100; }

  /* ---------- the tables the sheet should have been ---------- */
  function pupil(id) { var all = D.pupils.concat([D.newPupil]); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; return null; }
  function cake(id) { for (var i = 0; i < D.cakes.length; i++) if (D.cakes[i].id === id) return D.cakes[i]; return null; }
  function line(r) { return D.sheet[r - 1]; }
  function truth(r, col) { var l = line(r); return col === 'name' ? pupil(l.pupil).n : col === 'form' ? pupil(l.pupil).f : col === 'cake' ? cake(l.cake).n : col === 'price' ? cake(l.cake).p : l.q; }
  function shown(r, col) { var l = line(r); return l.show && l.show[col] != null ? l.show[col] : truth(r, col); }
  function cell(r, col, price) { var v = shown(r, col); return col === 'price' ? money(price == null ? v : price) : String(v); }
  function isFault(r, col) { return shown(r, col) !== truth(r, col); }
  function faultCells(sheet) { var out = []; (sheet || D.sheet).forEach(function (l, i) { D.cols.forEach(function (c) { if (l.show && l.show[c] != null && l.show[c] !== truth(i + 1, c)) out.push([i + 1, c]); }); }); return out; }
  function rowsOf(kind, id) { var out = []; D.sheet.forEach(function (l, i) { if (l[kind] === id) out.push(i + 1); }); return out; }

  /* ---------- the opening: which rows are Sarah's ---------- */
  function judgeHook(r) { var l = line(r); return l.pupil !== D.sarah ? (l.pupil === D.sam ? 'sam' : 'other') : r === rowsOf('pupil', D.sarah)[0] ? 'first' : 'yes'; }
  function total(id) { return rowsOf('pupil', id).reduce(function (a, r) { return a + line(r).q; }, 0); }
  function bill(id, price) { return rowsOf('pupil', id).reduce(function (a, r) { var c = cake(line(r).cake); return a + line(r).q * (price != null && c.id === D.cupcake ? price : c.p); }, 0); }
  function sheetBill(id) { return rowsOf('pupil', id).reduce(function (a, r) { return a + line(r).q * shown(r, 'price'); }, 0); }

  /* ---------- the order desk: a new slip against what the sheet already says ---------- */
  function deskCards(i) {
    var d = D.desk[i], t = d.p ? pupil(d.p) : cake(d.c), was = d.p ? [t.n, t.f] : [t.n, money(t.p)];
    return { heads: d.p ? ['name', 'form'] : ['cake', 'price'], was: was, now: d.p ? [d.name || t.n, d.form || t.f] : [d.name || t.n, money(d.price || t.p)] };
  }
  function deskDiff(i) { var c = deskCards(i); return c.was[0] !== c.now[0] ? 0 : c.was[1] !== c.now[1] ? 1 : -1; }
  function deskKind(i) { return deskDiff(i) < 0 ? 'R' : 'I'; }

  /* ---------- the missing box: the order from Sarah that went to the wrong form ---------- */
  function missing() {
    var id = rowsOf('pupil', D.sarah).filter(function (x) { return shown(x, 'form') !== truth(x, 'form'); })[0];
    return { id: id, q: line(id).q, form: shown(id, 'form') };
  }
  /* ---------- who is lying: each story against the nine linked orders ---------- */
  function mineOf(p) { return orders9().filter(function (o) { return o.pupil === p; }); }
  function against(a) { return mineOf(a.who).filter(function (o) { return a.k === 'none' || (a.k === 'never' && o.cake === a.cake) || (a.k === 'only' && o.cake !== a.cake); }); }
  function alibiTrue(a) {
    var m = mineOf(a.who), some = function (c) { return m.some(function (o) { return o.cake === c; }); };
    return a.k === 'both' ? some(a.cake) && some(a.cake2) : a.k === 'only' ? m.length > 0 && !against(a).length : !against(a).length;
  }
  function alibiLook(a) { var x = against(a); return (x.length ? x : mineOf(a.who)).map(function (o) { return o.id; }); }

  /* ---------- the cases: a few pupils, a few clues, one thief left. Every clue rules somebody out. ----------
     A clue is { k: kind, v: value }. The kinds: not in a form, the full name, the first letter of the surname, a room visited, a day of a visit, and "only the thief is lying". */
  function surname(n) { return n.split(' ')[1]; }
  function went(cs, id, room, day) { return cs.visits.some(function (v) { return v.pupil === id && (room == null || v.room === room) && (day == null || v.day === day); }); }
  function saysTrue(cs, w, id) { return w.day ? went(cs, id, w.room, w.day) : !went(cs, id, w.room); }
  function clueFits(cs, c, p) {
    if (c.k === 'form') return p.f !== c.v;
    if (c.k === 'name') return p.n === c.v;
    if (c.k === 'letter') return surname(p.n).charAt(0) === c.v;
    if (c.k === 'lie') { var w = cs.says[p.id]; return !!w && !saysTrue(cs, w, p.id); }
    return c.k === 'room' ? went(cs, p.id, c.v) : went(cs, p.id, null, c.v);
  }
  function leftOf(cs, out) { return cs.people.filter(function (p) { return out.indexOf(p.id) < 0; }); }
  function ruledOut(cs, i, out) { return leftOf(cs, out).filter(function (p) { return !clueFits(cs, cs.clues[i], p); }).map(function (p) { return p.id; }); }
  function sayFor(cs, p, lie, r) {   /* one thing a suspect says about the Visits table: true, or a lie from the thief */
    var K = D.kase, all = [];
    cs.rooms.forEach(function (q) {
      var been = went(cs, p.id, q.id); if (been === lie && !cs.clues.some(function (c) { return c.k === 'room' && c.v === q.id; })) all.push({ room: q.id });
      K.days.forEach(function (d) { if (went(cs, p.id, q.id, d) !== lie) all.push({ room: q.id, day: d }); });
    });
    return all.length ? all[Math.floor(r() * all.length)] : null;
  }
  function tablesFor(seed, L, r) {
    var K = D.kase, int = function (n) { return Math.floor(r() * n); }, nm = perm(K.names.length, r).slice(0, L.people - (L.twins ? 1 : 0)).map(function (x) { return K.names[x]; });
    if (L.twins) nm.splice(1 + int(nm.length), 0, nm[0]);
    var visits = []; for (var v = 0; v < K.visits; v++) visits.push({ id: v + 1, pupil: 1 + int(L.people), room: 1 + int(3), day: K.days[int(K.days.length)] });
    return { people: nm.map(function (n, i) { return { id: i + 1, n: n, f: K.forms[int(K.forms.length)] }; }), visits: visits, rooms: perm(K.rooms.length, r).slice(0, 3).map(function (x, i) { return { id: i + 1, n: K.rooms[x] }; }) };
  }
  function whodunnit(seed, level) {
    var K = D.kase, L = K.levels[(level || 4) - 1], r = rng(seed), int = function (n) { return Math.floor(r() * n); };
    for (var go = 0; go < 20000; go++) {
      var cs = tablesFor(seed, L, r), tw = cs.people.filter(function (p) { return p.n === cs.people[0].n; });
      if (L.twins && tw[0].f === tw[1].f) continue;
      var thief = int(L.people), t = cs.people[thief], his = cs.visits.filter(function (x) { return x.pupil === t.id; }); if (!his.length) continue;
      var one = his[int(his.length)], not = K.forms.filter(function (f) { return f !== t.f; }), val = { form: not[int(not.length)], name: t.n, letter: surname(t.n).charAt(0), room: one.room, day: one.day };
      cs.thief = thief; cs.says = {};
      cs.clues = perm(L.kinds.length, r).slice(0, L.clues).map(function (x) { return { k: L.kinds[x], v: val[L.kinds[x]] }; });
      if (L.must && !cs.clues.some(function (c) { return c.k === L.must; })) continue;
      var out = [], left = [], fine = true, n = L.lie ? L.clues + 1 : L.clues;
      for (var c = 0; c < n && fine; c++) {
        if (c === L.clues) {
          leftOf(cs, out).forEach(function (p) { cs.says[p.id] = sayFor(cs, p, p.id === t.id, r); if (!cs.says[p.id]) fine = false; });
          cs.clues.push({ k: 'lie' });
        }
        var gone = fine ? ruledOut(cs, c, out) : []; if (!gone.length) fine = false; out = out.concat(gone); left.push(L.people - out.length);
      }
      if (fine && left[n - 1] === 1 && left[n - 2] >= (L.lie ? 3 : 2) && (n < 3 || left[0] >= 3)) return cs;
    }
    return null;
  }
  function clueWord(cs, i) { var c = cs.clues[i]; return c.k === 'room' ? cs.rooms[c.v - 1].n : c.v; }

  /* ---------- set your own case: she picks the thief, then up to three true clues that leave only the thief ---------- */
  function ownClues(cs, id) {   /* every true clue about this pupil, except one that gives the thief away alone */
    var K = D.kase, p = cs.people[id - 1], all = [];
    K.forms.forEach(function (f) { if (f !== p.f) all.push({ k: 'form', v: f }); });
    all.push({ k: 'letter', v: surname(p.n).charAt(0) });
    cs.rooms.forEach(function (q) { if (went(cs, id, q.id)) all.push({ k: 'room', v: q.id }); });
    K.days.forEach(function (d) { if (went(cs, id, null, d)) all.push({ k: 'day', v: d }); });
    return all.filter(function (c) { var n = cs.people.filter(function (x) { return clueFits(cs, c, x); }).length; return n > 1 && n < cs.people.length; });
  }
  function ownLeft(cs, all, cl) { return cs.people.filter(function (p) { return cl.every(function (i) { return clueFits(cs, all[i], p); }); }).map(function (p) { return p.id; }); }
  function ownNext(cs, all, cl) {   /* the next clue to click: one that can finish the case, or the last one to take out */
    var best = null;
    (function step(now) {
      var left = ownLeft(cs, all, now).length;
      if (left === 1) { if (!best || now.length < best.length) best = now; return; }
      if (now.length >= D.kase.most) return;
      all.forEach(function (c, i) { if (now.indexOf(i) < 0 && ownLeft(cs, all, now.concat(i)).length < left) step(now.concat(i)); });
    })(cl);
    return best ? (best.length > cl.length ? best[cl.length] : -1) : cl[cl.length - 1];
  }
  function ownCase(seed) {
    var K = D.kase, r = rng(seed);
    for (var go = 0; go < 20000; go++) {
      var cs = tablesFor(seed, { people: K.people }, r);
      if (cs.people.every(function (p) { return went(cs, p.id) && ownNext(cs, ownClues(cs, p.id), []) != null; })) return cs;
    }
    return null;
  }

  /* ---------- splitting a sheet: each heading has one home ---------- */
  function place(col, tab) { return D.homes[col] === tab; }
  function libPlace(i, t) { return D.lib.home[i] === t; }
  function isRepeat(r) { return rowsOf('pupil', line(r).pupil)[0] !== r; }
  function repeats() { var out = []; D.sheet.forEach(function (l, i) { if (isRepeat(i + 1)) out.push(i + 1); }); return out; }

  /* ---------- break it: one pupil moves form on the messy sheet. ch = the rows she changed ---------- */
  function formsOf(id, ch) { var out = []; rowsOf('pupil', id).forEach(function (r) { var v = ch.indexOf(r) >= 0 ? D.breakForm : id === D.breakPupil ? D.breakWas : String(shown(r, 'form')); if (out.indexOf(v) < 0) out.push(v); }); return out; }
  function breakJudge(ch) {
    var mine = rowsOf('pupil', D.breakPupil), other = ch.filter(function (r) { return mine.indexOf(r) < 0; }), left = mine.filter(function (r) { return ch.indexOf(r) < 0; });
    if (other.length) return { v: 'other', row: other[0] };
    return { v: !ch.length ? 'none' : left.length ? 'half' : 'ok', row: left[0] || 0 };
  }

  /* ---------- build it: her own tables, made from the real cells of the sheet. at = { heading: table } ---------- */
  function buildTables(at) {
    var out = {};
    ['pupils', 'cakes', 'orders'].forEach(function (t) {
      var cols = D.cols.filter(function (c) { return at[c] === t; }), rows = [], seen = {};
      if (cols.length) D.sheet.forEach(function (l, i) { var cells = cols.map(function (c) { return cell(i + 1, c); }), k = cells.join('|'); if (t === 'orders' || !seen[k]) { seen[k] = 1; rows.push(cells); } });
      out[t] = { cols: cols, rows: rows };
    });
    return out;
  }
  function buildJudge(at) {
    var wrong = D.cols.filter(function (c) { return at[c] !== D.homes[c]; }), tabs = D.cols.map(function (c) { return at[c]; });
    if (!wrong.length) return { v: 'ok', wrong: wrong };
    if (tabs.every(function (t) { return t === tabs[0]; })) return { v: 'one', wrong: wrong, tab: tabs[0] };
    var c = wrong[0], t = at[c];
    return { v: t === 'orders' ? 'again' : 'rows', wrong: wrong, col: c, tab: t, n: buildTables(at)[t].rows.length };
  }

  /* ---------- merge: the rows her tables start with, and which of them are one pupil or one cake ---------- */
  function pupilRows() { var out = [], seen = {}; D.sheet.forEach(function (l, i) { var n = cell(i + 1, 'name'), fm = cell(i + 1, 'form'), k = n + '|' + fm; if (!seen[k]) { seen[k] = 1; out.push({ n: n, f: fm, pupil: l.pupil }); } }); return out; }
  function cakeRows() { var out = [], seen = {}; D.sheet.forEach(function (l, i) { var n = cell(i + 1, 'cake'), p = shown(i + 1, 'price'), k = n + '|' + p; if (!seen[k]) { seen[k] = 1; out.push({ n: n, p: p, cake: l.cake, ok: !isFault(i + 1, 'price') }); } }); return out; }
  function mergeJudge(a, b) {
    var R = pupilRows(), x = R[a], y = R[b]; if (!x || !y || a === b) return 'no';
    if (x.pupil === y.pupil) return 'ok';
    return (x.pupil === D.sam && y.pupil === D.sarah) || (y.pupil === D.sam && x.pupil === D.sarah) ? 'sam' : 'no';
  }
  function cakeDrop(i) {
    var R = cakeRows(), x = R[i], twins = R.filter(function (y) { return y.cake === x.cake; });
    if (twins.length < 2) return { v: 'once' };
    return x.ok ? { v: 'keep', bill: total(D.sarah) * twins.filter(function (y) { return !y.ok; })[0].p } : { v: 'ok' };
  }

  /* ---------- the linked tables ---------- */
  function orders() { return D.sheet.map(function (l, i) { return { id: i + 1, pupil: l.pupil, cake: l.cake, q: l.q }; }); }
  function orders9() { var n = D.newOrder; return orders().concat([{ id: D.sheet.length + 1, pupil: n.pupil, cake: n.cake, q: n.q }]); }
  function linkJudge(id, p, c) {
    var o = orders9()[id - 1];
    if (p !== o.pupil) return namesakes(pupil(o.pupil).n).indexOf(p) >= 0 ? 'twin' : 'pupil';
    return c === o.cake ? 'ok' : 'cake';
  }
  function keyClash(k) { var all = D.pupils.concat([D.newPupil]); return all.filter(function (p) { return all.some(function (q) { return q !== p && q[k] === p[k]; }); }).map(function (p) { return p.id; }); }
  function oldJudge(ch) {
    var cups = rowsOf('cake', D.cupcake), missed = cups.filter(function (r) { return ch.indexOf(r) < 0; }), extra = ch.filter(function (r) { return cups.indexOf(r) < 0; });
    return { v: extra.length ? 'extra' : missed.length ? 'missed' : 'ok', missed: missed, extra: extra };
  }
  function billOf(list, id, price) { return list.filter(function (o) { return o.pupil === id; }).reduce(function (a, o) { return a + o.q * (price != null && o.cake === D.cupcake ? price : cake(o.cake).p); }, 0); }
  function bills(price) { var list = orders9(); return D.pupils.concat([D.newPupil]).map(function (p) { return { id: p.id, n: p.n, f: p.f, was: billOf(list, p.id), now: billOf(list, p.id, price) }; }); }
  function byName(list, n) { var hit = list.filter(function (x) { return x.n === n; }); return hit.length === 1 ? hit[0].id : 0; }
  function namesakes(n) { return D.pupils.concat([D.newPupil]).filter(function (x) { return x.n === n; }).map(function (x) { return x.id; }); }
  function changeCount(item) { return item.old ? rowsOf(item.kind, item.id).length : 1; }
  function follow(spec) {
    var k = spec.split(':')[0], n = +spec.split(':')[1], o = line(n);
    return k === 'who' ? pupil(o.pupil).n : k === 'unit' ? cake(o.cake).p : k === 'total' ? total(n) : k === 'bill' ? o.q * cake(o.cake).p : cake(line(rowsOf('pupil', n)[0]).cake).n;
  }
  /* a slip may carry a number, a form and a name (perhaps shortened). Which pupils fit it? */
  function nameFits(w, full) { var a = w.split(' '), b = full.split(' '); return a.every(function (x, i) { return /\.$/.test(x) ? b[i].charAt(0) === x.charAt(0) : b[i] === x; }); }
  function slipFits(s) { return D.pupils.concat([D.newPupil]).filter(function (p) { return (s.id == null || s.id === p.id) && (!s.f || s.f === p.f) && (!s.n || nameFits(s.n, p.n)); }).map(function (p) { return p.id; }); }
  function same(pair) { var a = slipFits(pair[0]), b = slipFits(pair[1]); return !a.some(function (x) { return b.indexOf(x) >= 0; }) ? 1 : a.length === 1 && b.length === 1 ? 0 : 2; }
  function nextNumber(list) { return list.reduce(function (a, x) { return Math.max(a, x.id); }, 0) + 1; }
  function addRow(i) {
    var n = D.addNotes[i], all = D.pupils.concat([D.newPupil]), pid = byName(all, n.who), isNew = !pid; if (isNew) pid = nextNumber(all);
    return { id: orders9().length + i + 1, pupil: pid, cake: byName(D.cakes, n.what), q: n.q, isNew: isNew };
  }

  /* ---------- key fields: a column that never repeats ---------- */
  function sharedPair(rows, c) { for (var i = 0; i < rows.length; i++) for (var j = i + 1; j < rows.length; j++) if (rows[i][c] === rows[j][c]) return [i, j]; return null; }
  function uniqueCols(rows) { var out = []; for (var c = 0; c < rows[0].length; c++) if (!sharedPair(rows, c)) out.push(c); return out; }

  /* ---------- the helpers sheet: three wrong cells, different every time ---------- */
  function helpersSheet(seed) {
    var H = D.helpers, r = rng(seed), cells = H.rows.map(function (x) { var p = H.people[x[0]], s = H.stalls[x[1]]; return [p.n, p.f, s.n, s.room, String(x[2])]; });
    var rowsAt = perm(cells.length, r).slice(0, 3), faults = [], kinds = perm(3, r);
    rowsAt.forEach(function (ri, k) {
      var x = H.rows[ri], kind = kinds[k], others;
      if (kind === 0) { cells[ri][0] = H.people[x[0]].alt; faults.push([ri, 0]); }
      else if (kind === 1) { others = H.people.map(function (p) { return p.f; }).filter(function (v, i, a) { return v !== H.people[x[0]].f && a.indexOf(v) === i; }); cells[ri][1] = others[Math.floor(r() * others.length)]; faults.push([ri, 1]); }
      else { others = H.stalls.map(function (s) { return s.room; }).filter(function (v) { return v !== H.stalls[x[1]].room; }); cells[ri][3] = others[Math.floor(r() * others.length)]; faults.push([ri, 3]); }
    });
    return { cells: cells, faults: faults };
  }
  function helperTruth(ri, c) { var H = D.helpers, x = H.rows[ri], p = H.people[x[0]], s = H.stalls[x[1]]; return [p.n, p.f, s.n, s.room, String(x[2])][c]; }
  function helperWrong(sheet, ri, c) { return sheet.cells[ri][c] !== helperTruth(ri, c); }

  /* ---------- a typed number: pounds may carry a point ---------- */
  function typed(v) { var t = String(v == null ? '' : v).replace(/[£,\s]/g, ''); return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; }
  function typedRight(v, a) { return typed(v) === a; }

  /* ---------- her own order of play: the same pupil always gets the same one ---------- */
  function badOrder(r) { var rest = perm(D.bad.heads.length - 1, r).map(function (x) { return x + 1; }), at = 2 + Math.floor(r() * (rest.length - 1)); rest.splice(at, 0, 0); return rest; }
  function plan(who) { var r = rng(hash('bakesale|' + who)); return { desk: perm(D.desk.length, r), close: S.close.qs.map(function (q) { return perm(q.o.length, r); }), parts: perm(D.parts.length, r), same: perm(D.same.length, r), bad: badOrder(r), thief: hash('thief|' + who) % 2 ? D.breakPupil : D.newPupil.id }; }
  function replay(n, who, play) { return perm(n, rng(hash('bakesale|' + who + '|' + n + '|' + play))); }
  function seedOf(who, play) { return hash('bakesale|helpers|' + who + '|' + play); }

  g.BakeEngine = { hash: hash, rng: rng, perm: perm, money: money, pounds: pounds, pupil: pupil, cake: cake, truth: truth, shown: shown, cell: cell, isFault: isFault, faultCells: faultCells, rowsOf: rowsOf,
    judgeHook: judgeHook, total: total, bill: bill, sheetBill: sheetBill, deskCards: deskCards, deskDiff: deskDiff, deskKind: deskKind, missing: missing, alibiTrue: alibiTrue, alibiLook: alibiLook, whodunnit: whodunnit, ownCase: ownCase, ownClues: ownClues, ownLeft: ownLeft, ownNext: ownNext, saysTrue: saysTrue, slipFits: slipFits, clueFits: clueFits, ruledOut: ruledOut, clueWord: clueWord, formsOf: formsOf, breakJudge: breakJudge, buildTables: buildTables, buildJudge: buildJudge,
    pupilRows: pupilRows, cakeRows: cakeRows, mergeJudge: mergeJudge, cakeDrop: cakeDrop, orders9: orders9, linkJudge: linkJudge, keyClash: keyClash, oldJudge: oldJudge, bills: bills, place: place, libPlace: libPlace, isRepeat: isRepeat, repeats: repeats, orders: orders, byName: byName,
    namesakes: namesakes, changeCount: changeCount, follow: follow, same: same, nextNumber: nextNumber, addRow: addRow, sharedPair: sharedPair, uniqueCols: uniqueCols,
    helpersSheet: helpersSheet, helperTruth: helperTruth, helperWrong: helperWrong, typed: typed, typedRight: typedRight, plan: plan, replay: replay, seedOf: seedOf };
})(typeof window !== 'undefined' ? window : module.exports);
