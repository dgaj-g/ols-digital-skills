/* Query Quest (J2 L9). Every judgement lives here. No words: values are codes, the strings file names them.
   Loads in the page (window.QuestEngine) and in node (module.exports). */
(function (g) {
  'use strict';
  var E = {};
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  E.rng = function (seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  E.shuffle = function (a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  E.hash = function (s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
  E.seedOf = function (who, what, play) { return E.hash('quest|' + who + '|' + what + '|' + (play || 0)) || 1; };
  function sub(seed, a, b) { return E.rng(E.hash(seed + '|' + a + '|' + (b || 0))); }
  E.sub = sub;
  E.plan = function (who) { var o = {}; ['hook', 'mega', 'dry', 'tent', 'duel'].forEach(function (k) { o[k] = E.seedOf(who, k, 0); }); return o; };

  /* ---------- the field: 80 people, four facts each ---------- */
  E.N = 80;
  E.ORDER = ['age', 'day', 'act', 'camp'];
  E.FIELDS = { age: { ops: ['=', '>', '<', 'BETWEEN'], vals: [10, 11, 12, 13, 14, 15, 16, 17] }, day: { ops: ['='], vals: ['fri', 'sat', 'sun'] }, act: { ops: ['='], vals: ['ivy', 'larks', 'moss'] }, camp: { ops: ['='], vals: ['yes', 'no'] } };
  var DAYS = E.FIELDS.day.vals, ACTS = E.FIELDS.act.vals, AGES = E.FIELDS.age.vals;
  E.SEED_P = 2026;
  E.DAYN = { fri: 26, sat: 31, sun: 23 };
  var PP = null;
  E.people = function () { if (PP) return PP; var r = E.rng(E.SEED_P), days = [], i, P = [];
    DAYS.forEach(function (d) { for (i = 0; i < E.DAYN[d]; i++) days.push(d); }); days = E.shuffle(days, r);
    for (i = 0; i < E.N; i++) P.push({ id: i, age: 10 + Math.floor(r() * 8), day: days[i], act: ACTS[Math.floor(r() * 3)], camp: r() < 0.42 ? 'yes' : 'no' });
    PP = P; return P; };
  E.val = function (f, s) { return f === 'age' ? Number(s) : String(s); };

  /* ---------- a query: every row must be true (AND); a row is true if any of its signs is (OR) ---------- */
  var c = E.c = function (f, op, v, v2, not) { var o = { f: f, op: op, v: v }; if (v2 != null) o.v2 = v2; if (not) o.not = true; return o; };
  E.match = function (k, p) { var x; if (k.op === '=') x = p[k.f] === k.v; else if (k.op === '>') x = p[k.f] > k.v; else if (k.op === '<') x = p[k.f] < k.v; else x = p[k.f] >= k.v && p[k.f] <= k.v2; return k.not ? !x : x; };
  E.whole = function (k) { return !!(k && k.f && k.op && k.v != null && (k.op !== 'BETWEEN' || k.v2 != null)); };
  E.ok = function (q) { return !!q && q.length > 0 && q.every(function (r) { return r.length > 0 && r.every(E.whole); }); };
  E.hit = function (q, p) { return q.every(function (r) { return r.some(function (k) { return E.match(k, p); }); }); };
  E.run = function (q, P) { P = P || E.people(); var ok = E.ok(q); return P.map(function (p) { return ok && E.hit(q, p); }); };
  E.ids = function (q, P) { P = P || E.people(); return P.filter(function (p) { return E.ok(q) && E.hit(q, p); }).map(function (p) { return p.id; }); };
  E.count = function (q, P) { return E.ids(q, P).length; };
  E.same = function (a, b, P) { var x = E.run(a, P), y = E.run(b, P), i; for (i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; return true; };
  E.size = function (q) { var n = 0; (q || []).forEach(function (r) { n += r.length; }); return n; };

  /* ---------- the builder: chips only. field, then sign, then value; + AND starts a new board, + OR adds to the last one ---------- */
  E.bNew = function (q) { return { q: q ? clone(q) : [], cur: null, join: null }; };
  E.bPhase = function (B) { var k = B.cur;
    if (!k || !k.f) return (!B.q.length || B.join) ? 'field' : 'done';
    if (!k.op) return 'op'; if (k.v == null) return 'v'; return 'v2'; };
  E.bVals = function (B) { var k = B.cur, ph = E.bPhase(B); if (ph !== 'v' && ph !== 'v2') return [];
    return E.FIELDS[k.f].vals.filter(function (v) { return ph === 'v' ? (k.op !== 'BETWEEN' || v < 17) : v > k.v; }); };
  E.bStep = function (B0, act, arg) { var B = clone(B0), ph = E.bPhase(B), k = B.cur, v;
    function commit() { var o = c(k.f, k.op, k.v, k.v2, k.not); if (B.join === 'or' && B.q.length) B.q[B.q.length - 1].push(o); else B.q.push([o]); B.cur = null; B.join = null; }
    if (act === 'clear') return E.bNew();
    if (act === 'undo') { if (B.cur) B.cur = null; else if (B.join) B.join = null; else if (B.q.length) { B.q[B.q.length - 1].pop(); if (!B.q[B.q.length - 1].length) B.q.pop(); } else return B0; return B; }
    if (act === 'not' && ph === 'field') { k = B.cur = B.cur || {}; if (k.not) delete k.not; else k.not = true; if (!k.not) B.cur = null; return B; }
    if (act === 'f' && ph === 'field' && E.FIELDS[arg]) { k = B.cur = B.cur || {}; k.f = arg; if (E.FIELDS[arg].ops.length === 1) k.op = '='; return B; }
    if (act === 'op' && ph === 'op' && E.FIELDS[k.f].ops.indexOf(arg) >= 0) { k.op = arg; return B; }
    if (act === 'v' && (ph === 'v' || ph === 'v2')) { v = E.val(k.f, arg); if (E.bVals(B).indexOf(v) < 0) return B0;
      if (ph === 'v2') { k.v2 = v; commit(); } else { k.v = v; if (k.op !== 'BETWEEN') commit(); } return B; }
    if ((act === 'and' || act === 'or') && ph === 'done' && B.q.length) { B.join = act; return B; }
    return B0; };
  E.bReady = function (B) { return E.bPhase(B) === 'done' && E.ok(B.q); };
  /* the clicks that make this builder state, in order */
  E.bSeq = function (B) { var out = [];
    function one(k) { if (k.not) out.push('not'); if (!k.f) return; out.push('f:' + k.f); if (k.f === 'age' && k.op) out.push('op:' + k.op); else if (k.f === 'age') return; if (k.v != null) out.push('v:' + k.v); if (k.v2 != null) out.push('v:' + k.v2); }
    (B.q || []).forEach(function (row, i) { row.forEach(function (k, j) { if (j) out.push('or'); else if (i) out.push('and'); one(k); }); });
    if (B.join) out.push(B.join); if (B.cur) one(B.cur); return out; };
  /* the next click towards target T. A query that already lights the same people is ready to run. */
  E.bNext = function (B, T, P) { var a = E.bSeq(B), t = E.bSeq({ q: T }), i;
    if (E.bReady(B) && E.same(B.q, T, P)) return 'run';
    for (i = 0; i < a.length; i++) if (a[i] !== t[i]) return 'undo';
    return a.length < t.length ? t[a.length] : 'run'; };
  /* the same target with its parts in the order she has started building them, so help never undoes a right part */
  function perms(a) { if (a.length < 2) return [a]; var out = []; a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); }); return out; }
  function cart(ls) { return ls.reduce(function (acc, l) { var out = []; acc.forEach(function (a) { l.forEach(function (x) { out.push(a.concat([x])); }); }); return out; }, [[]]); }
  E.bAim = function (B, T) { var a = E.bSeq(B), best = T, bn = -1; if (E.size(T) > 5) return T;
    cart(T.map(perms)).forEach(function (rows) { perms(rows).forEach(function (q) { var t = E.bSeq({ q: q }), n = 0; while (n < a.length && n < t.length && a[n] === t[n]) n++; if (n > bn) { bn = n; best = q; } }); });
    return best; };
  E.bPlay = function (seq) { var B = E.bNew(); seq.forEach(function (s) { var i = s.indexOf(':'); B = i < 0 ? E.bStep(B, s) : E.bStep(B, s.slice(0, i), s.slice(i + 1)); }); return B; };

  /* ---------- the hook: a hand race for one day's tickets ---------- */
  E.HOOK = { secs: 12, per: 0.85, days: ['sun', 'fri', 'sat'], step: 0.7 };
  E.hookDay = function (play) { return E.HOOK.days[(play || 0) % E.HOOK.days.length]; };
  E.hookCo = function (t, day) { return Math.min(E.DAYN[day || E.HOOK.days[0]], Math.floor(Math.min(t, E.HOOK.secs) / E.HOOK.per)); };
  /* her guess before the query runs: the true total and two near misses, in rising order; the true one's place moves */
  E.hookGuess = function (seed, day) { var all = E.DAYN[day], k = Math.floor(sub(seed, 'guess')() * 3); return k === 0 ? [all - 9, all - 5, all] : k === 1 ? [all - 6, all, all + 7] : [all, all + 6, all + 12]; };
  E.hookHands = function (seed, day) { return E.shuffle(E.ids([[c('day', '=', day || E.HOOK.days[0])]]), sub(seed, 'hook')); };

  /* ---------- races against Cormac's hands: an order, he clicks tickets one by one, she builds one query ---------- */
  var MAKE = {
    day: function (r) { var d = pick(r, DAYS); return { q: [[c('day', '=', d)]], f: { day: d } }; },
    act: function (r) { var a = pick(r, ACTS); return { q: [[c('act', '=', a)]], f: { act: a } }; },
    camp: function () { return { q: [[c('camp', '=', 'yes')]], f: {} }; },
    older: function (r) { var v = 12 + Math.floor(r() * 4); return { q: [[c('age', '>', v)]], f: { v: v } }; },
    younger: function (r) { var v = 12 + Math.floor(r() * 4); return { q: [[c('age', '<', v)]], f: { v: v } }; },
    dayCamp: function (r) { var d = pick(r, DAYS); return { q: [[c('day', '=', d)], [c('camp', '=', 'yes')]], f: { day: d } }; },
    actDay: function (r) { var a = pick(r, ACTS), d = pick(r, DAYS); return { q: [[c('act', '=', a)], [c('day', '=', d)]], f: { act: a, day: d } }; },
    actOlder: function (r) { var a = pick(r, ACTS), v = 11 + Math.floor(r() * 3); return { q: [[c('act', '=', a)], [c('age', '>', v)]], f: { act: a, v: v } }; },
    between: function (r) { var v = 11 + Math.floor(r() * 3); return { q: [[c('age', 'BETWEEN', v, v + 2)]], f: { v: v, v2: v + 2 } }; },
    dayBetween: function (r) { var d = pick(r, DAYS), v = 11 + Math.floor(r() * 3); return { q: [[c('day', '=', d)], [c('age', 'BETWEEN', v, v + 3)]], f: { day: d, v: v, v2: v + 3 } }; },
    dayOr: function (r) { var d = E.shuffle(DAYS, r); return { q: [[c('day', '=', d[0]), c('day', '=', d[1])]], f: { day: d[0], day2: d[1] } }; },
    actOr: function (r) { var a = E.shuffle(ACTS, r); return { q: [[c('act', '=', a[0]), c('act', '=', a[1])]], f: { act: a[0], act2: a[1] } }; },
    notAct: function (r) { var a = pick(r, ACTS); return { q: [[c('act', '=', a, null, true)]], f: { act: a } }; },
    notDayCamp: function (r) { var d = pick(r, DAYS); return { q: [[c('day', '=', d, null, true)], [c('camp', '=', 'yes')]], f: { day: d } }; }
  };
  E.KINDS = Object.keys(MAKE);
  E.KINDS.forEach(function (k) { var fn = MAKE[k]; MAKE[k] = function (r) { var o = fn(r); o.k = k; return o; }; });
  E.RACE = {
    mega: { n: 5, win: 3, secs: [22, 18, 32, 32, 34], clear: 2, pen: 4, hide: { dayCamp: 'day', actDay: 'day', actOlder: 'v', between: 'v2', dayBetween: 'day', dayOr: 'day2', actOr: 'act2', notAct: 'act' }, levels: [['day', 'act', 'camp'], ['older', 'younger'], ['dayCamp', 'actDay', 'actOlder'], ['between', 'dayBetween'], ['dayOr', 'actOr', 'notAct']] },
    crack: { n: 3, win: 2, secs: [32, 34, 36], levels: [['dayCamp', 'actDay'], ['between', 'dayOr', 'actOlder'], ['notAct', 'dayBetween', 'notDayCamp']] },
    fix: { n: 4, win: 3, secs: [22, 20, 22, 20], levels: [['orForAnd', 'extra'], ['ends', 'off'], ['andForOr', 'noNot'], ['orForAnd', 'ends', 'andForOr', 'noNot']] },
    spot: { n: 3, win: 2, secs: [34, 32, 30] },
    min: 8, max: 60, step: 1.5 };
  /* Cormac's broken queries: what he wrote, and the order he was given */
  var BREAK = {
    orForAnd: function (r) { var o = pick(r, [MAKE.dayCamp, MAKE.actDay])(r); o.pre = [[o.q[0][0], o.q[1][0]]]; return o; },
    extra: function (r) { var o = pick(r, [MAKE.day, MAKE.act])(r); o.pre = [o.q[0], [c('camp', '=', 'yes')]]; return o; },
    ends: function (r) { var o = MAKE.between(r); o.pre = [[c('age', '>', o.f.v)], [c('age', '<', o.f.v2)]]; return o; },
    off: function (r) { var o = MAKE.older(r); if (o.f.v > 14) { o.f.v = 14; o.q = [[c('age', '>', 14)]]; } o.pre = [[c('age', '>', o.f.v + 1)]]; return o; },
    andForOr: function (r) { var o = MAKE.dayOr(r); o.pre = [[o.q[0][0]], [o.q[0][1]]]; return o; },
    noNot: function (r) { var o = MAKE.notAct(r); o.pre = [[c('act', '=', o.f.act)]]; return o; }
  };
  E.FAULTS = Object.keys(BREAK);
  E.spotMin = function (id, P) { P = P || E.people(); var p = P[id], best = null, m, q;
    for (m = 1; m < 16; m++) { q = E.ORDER.filter(function (f, i) { return m & (1 << i); }).map(function (f) { return [c(f, '=', p[f])]; });
      if (E.count(q, P) === 1 && (!best || q.length < best.length)) best = q; }
    return best; };
  E.unique = function (P) { P = P || E.people(); var n = {}; function k(p) { return [p.day, p.age, p.act, p.camp].join('|'); } P.forEach(function (p) { n[k(p)] = (n[k(p)] || 0) + 1; }); return P.filter(function (p) { return n[k(p)] === 1; }).map(function (p) { return p.id; }); };
  E.near = function (id, P) { P = P || E.people(); var p = P[id]; return P.filter(function (o) { return E.ORDER.filter(function (f) { return o[f] !== p[f]; }).length === 1; }).map(function (o) { return o.id; }); };
  /* the crackly megaphone: one word of the order is lost. Every other query that word could have made. */
  E.hideAlts = function (o, P) { var h = o.hide, fld = h.charAt(0) === 'v' ? 'age' : h.replace('2', ''), real = o.f[h], out = [];
    E.FIELDS[fld].vals.forEach(function (v) { var q = JSON.parse(JSON.stringify(o.q)), hit = 0, k;
      if (v === real) return; for (k in o.f) if (k !== h && o.f[k] === v) return;
      if (h === 'v2' && v <= o.f.v) return;
      q.forEach(function (row) { row.forEach(function (cd) { if (cd.f !== fld) return; if (h === 'v2') { if (cd.op === 'BETWEEN' && cd.v2 === real) { cd.v2 = v; hit++; } } else if (cd.v === real) { cd.v = v; hit++; } }); });
      if (hit === 1 && E.count(q, P) > 0) out.push(q); });
    return out; };
  E.raceOrder = function (mode, seed, i) { var R = E.RACE[mode], P = E.people(), r = sub(seed, 'race', i), o, k, n, t, u;
    if (mode === 'spot') { u = E.unique(P).filter(function (id) { return E.near(id, P).length > 0; }); k = pick(r, u); o = { k: 'spot', q: E.spotMin(k, P), f: {}, who: k }; }
    else for (t = 0; t < 300; t++) { k = pick(r, R.levels[Math.min(i, R.levels.length - 1)]); o = (MAKE[k] || BREAK[k])(r); if (BREAK[k]) o.fault = k;
      n = E.count(o.q, P); o.hide = mode === 'mega' && i >= R.clear ? R.hide[k] : null;
      if (n >= E.RACE.min && n <= E.RACE.max && (!o.pre || !E.same(o.pre, o.q, P)) && (!o.hide || E.hideAlts(o, P).every(function (q) { return E.count(q, P) !== n; }))) break; }
    o.mode = mode; o.i = i; if (o.hide && !MAKE[k]) o.hide = null; o.want = E.ids(o.q, P); o.n = o.want.length; o.secs = R.secs[Math.min(i, R.secs.length - 1)];
    o.hands = E.shuffle(o.want, sub(seed, 'hands', i)); return o; };
  /* how many tickets Cormac has clicked by hand after t seconds */
  E.raceCo = function (o, t) { return Math.min(o.n, Math.floor(Math.max(0, t) * o.n / o.secs + 1e-9)); };
  E.raceRun = function (o, q, P) { P = P || E.people(); var lit = E.ids(q, P), w = {}, l = {}, extra, miss;
    o.want.forEach(function (id) { w[id] = 1; }); lit.forEach(function (id) { l[id] = 1; });
    extra = lit.filter(function (id) { return !w[id]; }); miss = o.want.filter(function (id) { return !l[id]; });
    return { ok: !extra.length && !miss.length, lit: lit.length, want: o.n, extra: extra, miss: miss, kind: !extra.length && !miss.length ? 'ok' : !lit.length ? 'none' : !miss.length ? 'many' : !extra.length ? 'few' : 'mix' }; };
  /* her score for an order: the whole seconds Cormac still needed. He finished first = 0. */
  E.raceScore = function (o, t) { return t >= o.secs ? 0 : Math.max(1, Math.ceil(o.secs - t)); };
  E.raceWon = function (mode, scores) { return scores.filter(function (s) { return s > 0; }).length >= E.RACE[mode].win; };

  /* ---------- Stay dry: Cormac's cannon soaks every ticket its query lights. A gold drop must light her. ---------- */
  E.DRY = { lives: 3, n: 12, secs: [12, 11, 10, 10, 9, 9, 8, 8, 7, 7, 7, 6], step: 1.5, start: { age: 13, day: 'sat', act: 'ivy', camp: 'no' },
    storm: { n: 12, secs: [14, 14, 13, 13, 12, 12, 11, 11, 10, 10, 10, 10] } };
  var TK = null;
  E.tickets = function () { if (TK) return TK; var out = []; AGES.forEach(function (a) { DAYS.forEach(function (d) { ACTS.forEach(function (x) { E.FIELDS.camp.vals.forEach(function (k) { out.push({ age: a, day: d, act: x, camp: k }); }); }); }); }); TK = out; return out; };
  E.diff = function (a, b) { return E.ORDER.filter(function (f) { return a[f] !== b[f]; }); };
  function dryCond(r, lvl, f) { var not = lvl >= 3 && r() < 0.3, v, op = '=', v2 = null;
    if (f === 'age') { op = pick(r, lvl >= 4 ? ['>', '<', 'BETWEEN', 'BETWEEN'] : ['>', '<', '=']); if (op === 'BETWEEN') { v = 11 + Math.floor(r() * 4); v2 = v + 1 + Math.floor(r() * 2); } else if (op === '>') v = 11 + Math.floor(r() * 5); else if (op === '<') v = 12 + Math.floor(r() * 5); else v = 10 + Math.floor(r() * 8); }
    else v = pick(r, E.FIELDS[f].vals);
    return c(f, op, v, v2, not); }
  function dryQ(r, lvl) { var fs = E.shuffle(E.ORDER, r), s = lvl < 1 ? 0 : lvl < 2 ? pick(r, [0, 1]) : lvl < 4 ? pick(r, [1, 2]) : pick(r, [1, 2, 3, 3]);
    return s === 0 ? [[dryCond(r, lvl, fs[0])]] : s === 1 ? [[dryCond(r, lvl, fs[0])], [dryCond(r, lvl, fs[1])]] : s === 2 ? [[dryCond(r, lvl, fs[0]), dryCond(r, lvl, fs[1])]] : [[dryCond(r, lvl, fs[0]), dryCond(r, lvl, fs[1])], [dryCond(r, lvl, fs[2])]]; }
  E.dryOk = function (cs, tk) { return cs.every(function (k) { return E.hit(k.q, tk) === !!k.gold; }); };
  E.dryFix = function (cs, tk) { var best = null, bd = 9; E.tickets().forEach(function (t) { var d = E.diff(t, tk).length; if (d < bd && E.dryOk(cs, t)) { bd = d; best = t; } }); return best; };
  /* round i against the ticket she holds now: he always aims at HER, so she must change something */
  E.dryRound = function (seed, i, tk, storm) { var D = storm ? E.DRY.storm : E.DRY, r = sub(seed, 'dry', i), lvl = Math.floor(i / 2) + (storm ? 2 : 0), P = E.people(), a = null, b = null, k, q, n, gold, fix;
    gold = lvl >= 1 && r() < 0.28;
    for (k = 0; k < 400 && !a; k++) { q = dryQ(r, lvl); n = E.count(q, P); if (n >= 6 && n <= 62 && E.hit(q, tk) === !gold) a = { q: q, gold: gold }; }
    if (!a) a = { q: [[c('day', '=', tk.day)]], gold: false };
    gold = !a.gold && r() < 0.3;
    for (k = 0; storm && k < 400 && !b; k++) { q = dryQ(r, Math.min(lvl, 3)); n = E.count(q, P); if (n < 6 || n > 62) continue; fix = E.dryFix([a, { q: q, gold: gold }], tk); if (fix && E.diff(fix, tk).length <= 2) b = { q: q, gold: gold }; }
    return { cs: b ? [a, b] : [a], secs: D.secs[Math.min(i, D.secs.length - 1)] }; };
  E.dryJudge = function (cs, tk, left) { var ok = E.dryOk(cs, tk), gold = cs.some(function (k) { return k.gold; });
    return { ok: ok, hits: cs.map(function (k) { return E.hit(k.q, tk); }), pts: ok ? (1 + Math.floor(Math.max(0, left))) * (gold ? 2 : 1) : 0 }; };
  E.dryOver = function (lives, i, storm) { return lives <= 0 || i >= (storm ? E.DRY.storm : E.DRY).n; };
  E.dryWon = function (lives, i, storm) { return lives > 0 && i >= (storm ? E.DRY.storm : E.DRY).n; };

  /* ---------- Fill the tent: turn about, each sign taken joins your tent with OR. Nobody is counted twice. Over the rope = out. ---------- */
  E.TENT = { cap: 40, signs: 7, wins: 2, max: 5, gap: 7, dare: 0.35, big: { cap: 50, signs: 8, gap: 6, dare: 0.5 } };
  E.tentPool = function (big) { var out = [], P = E.people(); AGES.forEach(function (a) { out.push(c('age', '=', a)); }); out.push(c('age', '<', 12), c('age', '>', 15));
    DAYS.forEach(function (d) { out.push(c('day', '=', d)); }); ACTS.forEach(function (a) { out.push(c('act', '=', a)); }); out.push(c('camp', '=', 'yes'));
    if (big) out.push(c('age', 'BETWEEN', 12, 13), c('age', 'BETWEEN', 14, 15), c('camp', '=', 'no'), c('age', '=', 13, null, true));
    return out.map(function (k) { return { c: k, n: E.count([[k]], P) }; }); };
  E.tentSigns = function (seed, round, big) { var T = big ? E.TENT.big : E.TENT, r = sub(seed, 'tent', round), bigN = 0, out = [];
    E.shuffle(E.tentPool(big).filter(function (s) { return s.n >= 5 && s.n <= T.cap - 4; }), r).forEach(function (s) { if (out.length >= T.signs) return; if (s.n > 20) { if (bigN >= 3) return; bigN++; } out.push(s); });
    return out; };
  /* log = [[who, sign], …]; who 0 = her, 1 = Cormac; sign -1 = stick */
  E.tentState = function (seed, round, log, big) { var T = big ? E.TENT.big : E.TENT, P = E.people(), first = round % 2,
    S = { cap: T.cap, big: !!big, round: round, signs: E.tentSigns(seed, round, big).map(function (s) { return { c: s.c, n: s.n, by: -1 }; }), pl: [{ row: [], n: 0, stuck: false, bust: false }, { row: [], n: 0, stuck: false, bust: false }], turn: first, over: false, win: -1, last: null, moves: log.length, seed: seed };
    log.forEach(function (m) { if (S.over) return; var p = S.pl[m[0]], s, before;
      if (m[1] < 0) { p.stuck = true; S.last = { who: m[0], stick: true }; }
      else { s = S.signs[m[1]]; s.by = m[0]; before = p.n; p.row.push(s.c); p.n = E.count([p.row], P); S.last = { who: m[0], sign: m[1], add: p.n - before, dup: s.n - (p.n - before) }; if (p.n > S.cap) { p.bust = true; S.over = true; S.win = 1 - m[0]; } }
      if (!S.signs.some(function (x) { return x.by < 0; })) { S.pl[0].stuck = S.pl[1].stuck = true; }
      if (!S.over && S.pl[0].stuck && S.pl[1].stuck) { S.over = true; S.win = S.pl[0].n > S.pl[1].n ? 0 : S.pl[1].n > S.pl[0].n ? 1 : 2; }
      if (!S.over) S.turn = S.pl[1 - m[0]].stuck ? m[0] : 1 - m[0]; });
    return S; };
  E.tentGain = function (S, who, i) { var p = S.pl[who], n = E.count([p.row.concat([S.signs[i].c])]); return { add: n - p.n, to: n, bust: n > S.cap }; };
  /* Cormac adds the numbers on the signs: he forgets that people already inside are not counted twice */
  E.tentCo = function (S) { var T = S.big ? E.TENT.big : E.TENT, me = S.pl[1], her = S.pl[0], r = sub(S.seed, 'co' + S.round, S.moves), free = [], fits;
    S.signs.forEach(function (s, i) { if (s.by < 0) free.push(i); }); if (!free.length) return -1;
    if (her.stuck && me.n > her.n) return -1;
    fits = free.filter(function (i) { return me.n + S.signs[i].n <= S.cap; }).sort(function (a, b) { return S.signs[b].n - S.signs[a].n; });
    if (fits.length) return fits[0];
    free.sort(function (a, b) { return S.signs[a].n - S.signs[b].n; });
    if (her.stuck && me.n <= her.n) return free[0];
    return (S.cap - me.n >= T.gap && r() < T.dare) ? free[0] : -1; };
  /* her best move, known exactly: the sign that lands nearest the rope without going over, else stick */
  E.tentHint = function (S) { var me = S.pl[0], co = S.pl[1], best = -1, to = me.n;
    if (co.stuck && me.n > co.n) return -1;
    S.signs.forEach(function (s, i) { if (s.by >= 0) return; var x = E.tentGain(S, 0, i); if (!x.bust && x.to > to) { to = x.to; best = i; } });
    return best; };
  E.tentMatch = function (w, round, big) { var T = E.TENT, over = w[0] >= T.wins || w[1] >= T.wins || round >= T.max; return { over: over, won: over && w[0] > w[1] }; };

  /* ---------- Light the lantern: one of the 80 is the winner. YES or NO answers only. Turn about with Cormac. ---------- */
  E.DUEL = { secs: 30, k: 3, k2: 2, head: 1, head2: 0, guessAt: 3, older: 1, step: 3, tokens: 3, l2tokens: 0, par: 12 };
  E.duelWin = function (seed) { var P = E.people(), u = E.unique(P).filter(function (id) { return E.near(id, P).length > 0; }); return u[Math.floor(sub(seed, 'win')() * u.length)]; };
  E.duelPool = function () { var out = []; AGES.forEach(function (a) { out.push(c('age', '=', a)); }); E.ORDER.slice(1).forEach(function (f) { E.FIELDS[f].vals.forEach(function (v) { if (!(f === 'camp' && v === 'no')) out.push(c(f, '=', v)); }); }); return out; };
  var MASK = {};
  E.mask = function (q) { var k = E.qStr(q); return MASK[k] || (MASK[k] = E.people().map(function (p) { return E.hit(q, p) ? 1 : 0; })); };
  /* Cormac's questions. Core: one fact, or older than. Level 2: every kind she has. */
  var COQ = [null, null];
  E.duelCo = function (lvl) { var i = lvl ? 1 : 0, v; if (COQ[i]) return COQ[i]; if (i) return (COQ[i] = E.duelAsks()); COQ[i] = E.duelPool().map(function (k) { return [[k]]; }); if (E.DUEL.older) for (v = 11; v <= 15; v++) COQ[i].push([[c('age', '>', v)]]); return COQ[i]; };
  /* log entries are hers: {q: query} · {n: id she names} · {t: 1} her clock ran out. s: 1 on an entry = she played a Shush with it. */
  E.duelState = function (seed, log, lvl) { var P = E.people(), win = E.duelWin(seed), all = P.map(function (p) { return p.id; }), h, k = lvl ? E.DUEL.k2 : E.DUEL.k,
    S = { win: win, me: all.slice(), co: all.slice(), lines: [], over: false, won: -1, turns: 0, coTurns: 0, used: 0 };
    function coMove() { if (S.over) return; var r = sub(seed, 'coduel', S.coTurns), rem = S.co, t = P[win], cand, x, id, ans; S.coTurns++;
      cand = rem.length <= E.DUEL.guessAt ? [] : E.duelCo(lvl).map(function (q) { var k = E.mask(q), m = rem.filter(function (i) { return k[i]; }).length; return { c: q, m: m, d: Math.abs(m - rem.length / 2) }; }).filter(function (o) { return o.m > 0 && o.m < rem.length; }).sort(function (a, b) { return a.d - b.d; });
      if (!cand.length) { id = rem.length === 1 ? win : rem[Math.floor(r() * rem.length)];
        if (id === win) { S.lines.push({ who: 1, name: id, right: true, left: 1 }); S.over = true; S.won = 1; }
        else { S.co = rem.filter(function (i) { return i !== id; }); S.lines.push({ who: 1, name: id, right: false, left: S.co.length }); } return; }
      x = cand[Math.floor(r() * Math.min(k, cand.length))]; ans = E.hit(x.c, t); S.co = rem.filter(function (i) { return E.hit(x.c, P[i]) === ans; });
      S.lines.push({ who: 1, q: x.c, yes: ans, cut: rem.length - S.co.length, left: S.co.length }); }
    for (h = lvl ? E.DUEL.head2 : E.DUEL.head; h > 0; h--) coMove();
    (log || []).forEach(function (e) { if (S.over) return; var moves = 1, before = S.me.length, ans; S.turns++;
      if (e.q) { ans = E.hit(e.q, P[win]); S.me = S.me.filter(function (i) { return E.hit(e.q, P[i]) === ans; }); S.lines.push({ who: 0, q: e.q, yes: ans, cut: before - S.me.length, left: S.me.length }); }
      else if (e.n != null) { if (e.n === win) { S.lines.push({ who: 0, name: e.n, right: true, left: 1 }); S.over = true; S.won = 0; return; }
        S.me = S.me.filter(function (i) { return i !== e.n; }); S.lines.push({ who: 0, name: e.n, right: false, left: S.me.length }); moves = 2; }
      else S.lines.push({ who: 0, skip: true, left: S.me.length });
      if (e.s) { S.used++; moves--; S.lines.push({ who: 1, shush: true, left: S.co.length }); }
      while (moves-- > 0) coMove(); });
    return S; };
  var ASKS = null;
  E.duelAsks = function () { if (ASKS) return ASKS; var out = [], v, w; E.duelPool().forEach(function (k) { out.push([[k]]); });
    for (v = 10; v <= 16; v++) out.push([[c('age', '>', v)]]);
    for (v = 10; v <= 16; v++) for (w = v + 1; w <= 17; w++) if (!(v === 10 && w === 17)) out.push([[c('age', 'BETWEEN', v, w)]]);
    DAYS.forEach(function (d) { out.push([[c('day', '=', d)], [c('camp', '=', 'yes')]]); ACTS.forEach(function (a) { out.push([[c('day', '=', d)], [c('act', '=', a)]]); out.push([[c('day', '=', d), c('act', '=', a)]]); }); });
    ACTS.forEach(function (a) { out.push([[c('act', '=', a)], [c('camp', '=', 'yes')]]); out.push([[c('act', '=', a), c('camp', '=', 'yes')]]); });
    ASKS = out; return out; };
  /* questions that split her list, best first */
  E.duelRank = function (S) { var P = E.people(), n = S.me.length; return E.duelAsks().map(function (q, i) { var k = E.mask(q), m = S.me.filter(function (id) { return k[id]; }).length; return { q: q, m: m, d: Math.abs(m - n / 2), z: E.size(q), i: i }; }).filter(function (o) { return o.m > 0 && o.m < n; }).sort(function (a, b) { return a.d - b.d || a.z - b.z || a.i - b.i; }); };
  E.duelHint = function (S) { if (S.me.length === 1) return { name: S.me[0] }; var x = E.duelRank(S); return x.length ? { q: x[0].q } : { name: S.me[0] }; };
  E.duelScore = function (S) { return S.won === 0 ? Math.max(1, E.DUEL.par - S.turns) : 0; };

  /* ---------- a query as a short string, for the saved copy: "!d=sun&a~12,14|c=yes" ---------- */
  var FL = { age: 'a', day: 'd', act: 't', camp: 'c' }, LF = { a: 'age', d: 'day', t: 'act', c: 'camp' };
  E.qStr = function (q) { return (q || []).map(function (r) { return r.map(function (k) { return (k.not ? '!' : '') + FL[k.f] + (k.op === 'BETWEEN' ? '~' : k.op) + k.v + (k.v2 != null ? ',' + k.v2 : ''); }).join('|'); }).join('&'); };
  E.qParse = function (s) { if (!s) return []; return String(s).split('&').map(function (r) { return r.split('|').map(function (x) { var not = x.charAt(0) === '!', f, op, v; if (not) x = x.slice(1); f = LF[x.charAt(0)]; op = x.charAt(1); v = x.slice(2).split(',');
    return c(f, op === '~' ? 'BETWEEN' : op, E.val(f, v[0]), v.length > 1 ? E.val(f, v[1]) : null, not); }); }); };
  E.bPack = function (B) { return E.bSeq(B).join(' '); };
  E.bOpen = function (s) { return E.bPlay(s ? String(s).split(' ') : []); };

  /* ---------- quick-fire games: one question at a time, a shrinking clock, three lives, Cormac answers too ---------- */
  E.QUICK = { n: 15, lives: 3, run: 3, step: 2,
    secs: { gate: [10, 6], snap: [14, 9], more: [12, 8], count: [18, 12] },
    co: { gate: 0.74, snap: 0.68, more: 0.7, count: 0.62 } };
  E.QKINDS = Object.keys(E.QUICK.secs);
  E.quickSecs = function (kind, i) { var s = E.QUICK.secs[kind]; return Math.round(s[0] - (s[0] - s[1]) * Math.min(i, 11) / 11); };
  E.quickPts = function (streak) { return streak >= E.QUICK.run ? 2 : 1; };
  E.quickCo = function (kind, seed, i) { return sub(seed, 'co' + kind, i)() < E.QUICK.co[kind]; };
  /* Cormac's points after his first n answers */
  E.quickCoPts = function (kind, seed, n) { var i, s = 0, pts = 0; for (i = 0; i < n; i++) { if (E.quickCo(kind, seed, i)) { s++; pts += E.quickPts(s); } else s = 0; } return pts; };
  E.quickMax = function () { var i, pts = 0; for (i = 1; i <= E.QUICK.n; i++) pts += E.quickPts(i); return pts; };
  /* true if changing ONE fact on this ticket flips the answer: a near miss */
  E.oneOff = function (q, p) { var h = E.hit(q, p); return E.ORDER.some(function (f) { return E.FIELDS[f].vals.some(function (v) { var o; if (v === p[f]) return false; o = { age: p.age, day: p.day, act: p.act, camp: p.camp }; o[f] = v; return E.hit(q, o) !== h; }); }); };
  function tok(b) { return b ? 'T' : 'F'; }
  var SNAP = [
    [0, function (r) { var a = pick(r, [MAKE.dayCamp, MAKE.actDay])(r).q; return [a, [a[1], a[0]]]; }],
    [0, function (r) { var a = pick(r, [MAKE.dayCamp, MAKE.actDay])(r).q; return [a, [[a[0][0], a[1][0]]]]; }],
    [0, function (r) { var d = E.shuffle(DAYS, r); return [[[c('day', '=', d[0], null, true)]], [[c('day', '=', d[1]), c('day', '=', d[2])]]]; }],
    [0, function (r) { var d = E.shuffle(DAYS, r); return [[[c('day', '=', d[0], null, true)]], [[c('day', '=', d[1])]]]; }],
    [1, function () { return [[[c('camp', '=', 'no')]], [[c('camp', '=', 'yes', null, true)]]]; }],
    [1, function (r) { var a = 11 + Math.floor(r() * 3), b = a + 2; return [[[c('age', 'BETWEEN', a, b)]], [[c('age', '>', a - 1)], [c('age', '<', b + 1)]]]; }],
    [1, function (r) { var a = 11 + Math.floor(r() * 3), b = a + 2; return [[[c('age', 'BETWEEN', a, b)]], [[c('age', '>', a)], [c('age', '<', b)]]]; }],
    [2, function (r) { var a = 11 + Math.floor(r() * 5); return [[[c('age', '=', a), c('age', '=', a + 1)]], [[c('age', 'BETWEEN', a, a + 1)]]]; }],
    [2, function (r) { var a = 11 + Math.floor(r() * 5); return [[[c('age', '>', a)]], [[c('age', '<', a, null, true)]]]; }],
    [2, function (r) { var a = 11 + Math.floor(r() * 5); return [[[c('age', '>', a)]], [[c('age', '<', a + 1, null, true)]]]; }],
    [3, function (r) { var a = E.shuffle(ACTS, r); return [[[c('act', '=', a[0])]], [[c('act', '=', a[1], null, true)]]]; }],
    [3, function (r) { var a = E.shuffle(ACTS, r); return [[[c('act', '=', a[0], null, true)], [c('act', '=', a[1], null, true)]], [[c('act', '=', a[2])]]]; }],
    [3, function (r) { var a = 12 + Math.floor(r() * 4); return [[[c('age', '<', a)]], [[c('age', '>', a - 1, null, true)]]]; }],
    [4, function (r) { var a = 11 + Math.floor(r() * 3); return [[[c('age', 'BETWEEN', a, a + 2, null, true)]], [[c('age', '<', a), c('age', '>', a + 2)]]]; }],
    [4, function (r) { var a = 11 + Math.floor(r() * 3); return [[[c('age', 'BETWEEN', a, a + 2, null, true)]], [[c('age', '<', a)], [c('age', '>', a + 2)]]]; }]
  ];
  function upTo(list, lvl, r) { var ok = list.filter(function (x) { return x[0] <= lvl; }), hard = ok.filter(function (x) { return x[0] >= lvl - 1; }); return pick(r, hard.length ? hard : ok)[1]; }
  function qFor(r, lvl, P, lo, hi) { var q, k, n; for (k = 0; k < 300; k++) { q = dryQ(r, lvl); n = E.count(q, P); if (n >= lo && n <= hi) return q; } return [[c('day', '=', 'sat')]]; }
  var CHANGE = [
    function (r, P) { var o = pick(r, [MAKE.day, MAKE.act, MAKE.older, MAKE.between])(r), f = pick(r, ['camp', o.q[0][0].f === 'day' ? 'act' : 'day']); return [o.q, o.q.concat([[c(f, '=', pick(r, E.FIELDS[f].vals))]])]; },
    function (r, P) { var o = pick(r, [MAKE.day, MAKE.act, MAKE.younger, MAKE.between])(r), f = pick(r, ['camp', o.q[0][0].f === 'day' ? 'act' : 'day']); return [o.q, [[o.q[0][0], c(f, '=', pick(r, E.FIELDS[f].vals))]]]; },
    function (r, P) { var o = pick(r, [MAKE.dayCamp, MAKE.actDay, MAKE.actOlder])(r); return [o.q, [[o.q[0][0], o.q[1][0]]]]; },
    function (r, P) { var o = pick(r, [MAKE.dayCamp, MAKE.actDay, MAKE.actOlder])(r); return [[[o.q[0][0], o.q[1][0]]], o.q]; },
    function (r, P) { var v = 12 + Math.floor(r() * 3), d = pick(r, [-1, 1]), op = pick(r, ['>', '<']); return [[[c('age', op, v)]], [[c('age', op, v + d)]]]; },
    function (r, P) { var v = 11 + Math.floor(r() * 3), w = v + 2, d = pick(r, [-1, 1]); return [[[c('age', 'BETWEEN', v, w)]], [[c('age', 'BETWEEN', v, w + d)]]]; },
    function (r, P) { var o = pick(r, [MAKE.day, MAKE.act, MAKE.camp, MAKE.older])(r), k = o.q[0][0]; return [o.q, [[c(k.f, k.op, k.v, null, true)]]]; },
    function (r, P) { var o = pick(r, [MAKE.dayCamp, MAKE.actDay])(r); return [o.q, [o.q[1], o.q[0]]]; },
    function (r, P) { var v = 12 + Math.floor(r() * 4); return [[[c('age', '>', v)]], [[c('age', '<', v + 1, null, true)]]]; },
    function (r, P) { var o = MAKE.dayCamp(r), k = o.q[1][0]; return [o.q, [o.q[0], [c(k.f, k.op, k.v, null, true)]]]; }
  ];
  var QK = {
    gate: function (r, lvl, P) { var q = qFor(r, lvl, P, 10, 60), inn = r() < 0.5, pool = P.filter(function (p) { return E.hit(q, p) === inn; }), near = pool.filter(function (p) { return E.oneOff(q, p); }), p = pick(r, near.length ? near : pool);
      return { q: q, who: p.id, opts: ['in', 'out'], ans: inn ? 0 : 1 }; },
    snap: function (r, lvl, P) { var x = upTo(SNAP, lvl, r)(r); if (r() < 0.5) x = [x[1], x[0]]; return { a: x[0], b: x[1], opts: ['same', 'diff'], ans: E.same(x[0], x[1], P) ? 0 : 1 }; },
    more: function (r, lvl, P) { var x, k, a, b; for (k = 0; k < 60; k++) { x = pick(r, CHANGE.slice(0, Math.min(CHANGE.length, 4 + lvl * 2)))(r, P); a = E.count(x[0], P); b = E.count(x[1], P); if (a >= 4 && a <= 70 && (a !== b || r() < 0.5)) break; }
      return { a: x[0], b: x[1], from: a, to: b, opts: ['more', 'fewer', 'same'], ans: b > a ? 0 : b < a ? 1 : 2 }; },
    count: function (r, lvl, P) { var form = lvl < 1 ? 0 : pick(r, [0, 1, 1, 2, 3, 4].slice(0, 2 + lvl * 2)), fs = E.shuffle(['day', 'act', 'camp'], r), A, B, nA, nB, both, n, q, opts, wrong, lo, k, parts, showBoth = false, o;
      for (k = 0; k < 100; k++) { A = c(fs[0], '=', pick(r, E.FIELDS[fs[0]].vals)); B = form === 2 ? c(fs[0], '=', pick(r, E.FIELDS[fs[0]].vals)) : c(fs[1], '=', pick(r, E.FIELDS[fs[1]].vals)); if (form === 2 && (fs[0] === 'camp' || A.v === B.v)) { fs = E.shuffle(['day', 'act'], r); continue; }
        nA = E.count([[A]], P); nB = E.count([[B]], P); both = E.count([[A], [B]], P); if (both >= 3 || form === 2) break; }
      if (form === 0) { q = [[A], [B]]; n = both; lo = Math.min(nA, nB); wrong = [nA + nB, Math.max(nA, nB) + 3, lo + 5, lo + 9, lo + 2]; parts = [A, B]; }
      else if (form === 1) { q = [[A, B]]; n = nA + nB - both; showBoth = true; wrong = [nA + nB, both, Math.max(nA, nB), n - 4]; parts = [A, B]; }
      else if (form === 2) { q = [[A, B]]; n = nA + nB; wrong = [Math.max(nA, nB), E.N - n, 0, n - 5]; parts = [A, B]; }
      else if (form === 3) { q = [[c(A.f, '=', A.v, null, true)]]; n = E.N - nA; wrong = [nA, E.N, n - 10, n + 6]; parts = [A]; }
      else { q = [[A], [c(B.f, '=', B.v, null, true)]]; n = nA - both; showBoth = true; wrong = [both, nA, nA + nB - both, nB - both]; parts = [A, B]; }
      opts = [n]; wrong.forEach(function (w) { if (opts.length < 4 && w >= 0 && w <= E.N + 20 && opts.indexOf(w) < 0) opts.push(w); });
      for (k = 1; opts.length < 4; k++) if (opts.indexOf(n + 6 + k * 3) < 0) opts.push(n + 6 + k * 3);
      opts = E.shuffle(opts, r); o = { q: q, form: form, parts: parts.map(function (x) { return { c: x, n: E.count([[x]], P) }; }), n: n, opts: opts, ans: opts.indexOf(n) }; if (showBoth) o.both = both; return o; }
  };
  function qKey(o) { return JSON.stringify([o.q, o.a, o.b, o.t, o.who]); }
  function qDraw(kind, seed, i, n) { return QK[kind](sub(seed, 'q' + kind + (n || ''), i), Math.min(5, Math.floor(i / 3)), E.people()); }
  /* never the same question twice running: a repeat is drawn again */
  function qAt(kind, seed, i) { var o = qDraw(kind, seed, i), prev, n; if (i < 1) return o; prev = qKey(qAt(kind, seed, i - 1)); for (n = 1; n < 6 && qKey(o) === prev; n++) o = qDraw(kind, seed, i, n); return o; }
  var QMEMO = {};
  E.quick = function (kind, seed, i) { var key = kind + '|' + seed + '|' + i, o = QMEMO[key] || (QMEMO[key] = JSON.stringify(qAt(kind, seed, i))); o = JSON.parse(o); o.k = kind; o.i = i; o.secs = E.quickSecs(kind, i); return o; };

  /* ---------- Water fight: one cannon query each. A soaked rival counts for you, a soaked friend against you. ---------- */
  E.FIGHT = { n: 3, crew: 5, secs: 40, step: 4, lead: 1, top: 1 };
  var F1 = null, F2 = null, FM = {};
  E.fightOnes = function () { var v; if (F1) return F1; F1 = E.duelPool().map(function (k) { return [[k]]; }); F1.push([[c('camp', '=', 'no')]]); for (v = 11; v <= 15; v++) F1.push([[c('age', '>', v)]]); for (v = 12; v <= 16; v++) F1.push([[c('age', '<', v)]]); return F1; };
  E.fightTwos = function () { var a = E.fightOnes(), i, j, x, y; if (F2) return F2; F2 = [];
    for (i = 0; i < a.length; i++) for (j = i + 1; j < a.length; j++) { x = a[i][0][0]; y = a[j][0][0]; if (x.f !== y.f || x.f === 'age') F2.push([[x], [y]]); F2.push([[x, y]]); }
    return F2; };
  /* net for the side that fires: the other crew's soaked, less its own */
  E.fightNet = function (q, own, other) { var m = E.mask(q), a = 0, b = 0; other.forEach(function (id) { a += m[id]; }); own.forEach(function (id) { b += m[id]; }); return { hit: a, own: b, net: a - b }; };
  function fBest(list, own, other) { var best = null, bn = -99; list.forEach(function (q) { var n = E.fightNet(q, own, other).net; if (n > bn) { bn = n; best = q; } }); return { q: best, net: bn }; }
  /* a round: two crews drawn so that her best two-part query beats every one-part query, and Cormac's best shot */
  E.fightRound = function (seed, i) { var key = seed + '|' + i, P = E.people(), F = E.FIGHT, k, r, ids, me, co, b1, b2, c1, top, shot;
    if (FM[key]) return FM[key];
    for (k = 0; k < 400; k++) { r = sub(seed, 'fight' + k, i); ids = E.shuffle(P.map(function (p) { return p.id; }), r); me = ids.slice(0, F.crew); co = ids.slice(F.crew, F.crew * 2);
      b1 = fBest(E.fightOnes(), me, co); b2 = fBest(E.fightTwos(), me, co); c1 = fBest(E.fightOnes(), co, me);
      if (b2.net >= b1.net + F.lead && b2.net > c1.net && b1.net >= 1 && c1.net >= 2) break; }
    top = E.fightOnes().map(function (q, n) { return { q: q, net: E.fightNet(q, co, me).net, n: n }; }).sort(function (x, y) { return y.net - x.net || x.n - y.n; }).slice(0, F.top);
    shot = top[Math.floor(sub(seed, 'fshot', i)() * top.length)];
    return (FM[key] = { me: me.sort(function (x, y) { return x - y; }), co: co.sort(function (x, y) { return x - y; }), best: b2.q, bestNet: b2.net, oneNet: b1.net, coQ: shot.q, coNet: shot.net }); };
  E.fightMax = function (seed) { var i, n = 0; for (i = 0; i < E.FIGHT.n; i++) n += E.fightRound(seed, i).bestNet; return n; };

  /* ---------- Bullseye: light exactly the target number. Three shots on one clock; the nearest one counts. Cormac shoots too. ---------- */
  E.BULL = { n: 4, shots: 3, secs: 50, step: 3, exact: 15, base: 10, lo: 6, hi: 45, gap: 2, co: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5] };
  var BM = {}, BG = {}, BT = null;
  E.bullPts = function (miss) { return miss === 0 ? E.BULL.exact : Math.max(0, E.BULL.base - miss); };
  /* the numbers a target may be: a two-part query lights exactly that many, and no one-part query comes within the gap */
  E.bullTargets = function () { var P = E.people(), B = E.BULL, ones, by = {}; if (BT) return BT;
    ones = E.fightOnes().map(function (q) { return E.count(q, P); });
    E.fightTwos().forEach(function (q) { var n = E.count(q, P); if (n < B.lo || n > B.hi) return;
      if (Math.min.apply(null, ones.map(function (x) { return Math.abs(x - n); })) < B.gap) return; (by[n] = by[n] || []).push(q); });
    return (BT = { ns: Object.keys(by).map(Number).sort(function (a, b) { return a - b; }), by: by }); };
  /* one go: four different targets, two small and two large, in a mixed order */
  E.bullGo = function (seed) { var T = E.bullTargets(), r, h; if (BG[seed]) return BG[seed]; r = sub(seed, 'bullgo'); h = Math.ceil(T.ns.length / 2);
    return (BG[seed] = E.shuffle(E.shuffle(T.ns.slice(0, h), r).slice(0, 2).concat(E.shuffle(T.ns.slice(h), r).slice(0, 2)), r)); };
  E.bullRound = function (seed, i) { var key = seed + '|' + i, B = E.BULL, n, r, cm, side;
    if (BM[key]) return BM[key];
    n = E.bullGo(seed)[i]; r = sub(seed, 'bull', i); cm = pick(r, B.co); side = r() < 0.5 ? -1 : 1;
    return (BM[key] = { q: pick(r, E.bullTargets().by[n]), n: n, co: n + side * cm, coMiss: cm }); };

  /* ---------- More to try: twelve games, three discs each. bronze = a finished go · silver = beat Cormac · gold = the score mark ---------- */
  E.XIDS = ['gate', 'snap', 'more', 'count', 'fight', 'bull', 'crack', 'fix', 'spot', 'storm', 'bigtop', 'lantern'];
  E.GOLD = { gate: 24, snap: 24, more: 24, count: 22, fight: 11, bull: 46, crack: 50, fix: 44, spot: 38, storm: 104, bigtop: 50, lantern: 5 };
  E.DISCN = 3;
  E.discSet = function (id, x) { return [!!(x && (x.played || x.fin || x.won || x.best)), !!(x && x.won), !!(x && (x.best || 0) >= E.GOLD[id])]; };
  E.discs = function (id, x) { return E.discSet(id, x).filter(Boolean).length; };
  E.discNext = function (id, x) { var d = E.discSet(id, x); return !d[0] ? 0 : !d[1] ? 1 : !d[2] ? 2 : -1; };

  g.QuestEngine = E; if (typeof module !== 'undefined') module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
