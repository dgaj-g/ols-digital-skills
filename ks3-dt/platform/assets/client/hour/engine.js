/* ClientEngine · J3 L10 Client Files · every rule and judgement of the lesson. No pupil words in here. Loads in the page and in node. */
(function (g) {
  'use strict';
  var E = {};
  E.rng = function (s) { return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; };
  E.shuffle = function (a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  E.hash = function (s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
  E.seedOf = function (who, what, play) { return E.hash('client|' + who + '|' + what + '|' + (play || 0)) || 1; };
  function sub(seed, a, b) { return E.rng(E.hash(seed + '|' + a + '|' + (b || 0))); }
  function r2(x) { return Math.round(x * 100) / 100; }
  function id(m) { return m.id; }
  E.sub = sub;
  E.plan = function (who) { var o = {}; ['hook', 'lots', 'hold', 'pitch', 'week'].forEach(function (k) { o[k] = E.seedOf(who, k, 0); }); return o; };

  /* THE TEN MEMBERS who try everything. phone = has a smartphone. needs = what each one must be able to do. Names are in the strings, by id. */
  E.M = [
    { id: 0, age: 72, phone: 0, needs: ['night'] },
    { id: 1, age: 68, phone: 0, needs: ['night', 'away'] },
    { id: 2, age: 15, phone: 1, needs: ['table'] },
    { id: 3, age: 34, phone: 1, needs: ['night', 'subs'] },
    { id: 4, age: 41, phone: 1, needs: ['away'] },
    { id: 5, age: 80, phone: 0, needs: ['night'] },
    { id: 6, age: 16, phone: 1, needs: ['table', 'night'] },
    { id: 7, age: 55, phone: 0, needs: ['away', 'subs'] },
    { id: 8, age: 29, phone: 1, needs: ['night'] },
    { id: 9, age: 47, phone: 1, needs: ['subs', 'table'] }];
  E.NEEDS = ['night', 'away', 'table', 'subs'];
  E.NOPHONE = E.M.filter(function (m) { return !m.phone; }).length;

  /* WHAT CAN BE BUILT. [need, 1 = an app screen (smartphone only) | 0 = a text message (reaches every phone)]. null = a fad: no member needs it. */
  E.F = { nightApp: ['night', 1], nightTxt: ['night', 0], awayApp: ['away', 1], awayTxt: ['away', 0], table: ['table', 1], subs: ['subs', 1], logo: null, hoodie: null, dark: null, gallery: null, chat: null };
  E.REAL = ['nightTxt', 'awayTxt', 'table', 'subs', 'nightApp', 'awayApp']; E.FAD = ['logo', 'hoodie', 'dark', 'gallery', 'chat'];
  E.serves = function (k, m, need) { var f = E.F[k]; return !!f && (!need || f[0] === need) && m.needs.indexOf(f[0]) >= 0 && (!!m.phone || !f[1]); };
  E.cov = function (k) { return E.M.filter(function (m) { return E.serves(k, m); }).map(id); };
  E.usesF = function (list, m) { return list.some(function (k) { return E.serves(k, m); }); };
  E.usersIds = function (list) { return E.M.filter(function (m) { return E.usesF(list, m); }).map(id); };
  E.users = function (list) { return E.usersIds(list).length; };
  E.featsFor = function (m, need) { return E.REAL.filter(function (k) { return E.serves(k, m, need); }); };
  E.askable = function (m) { return m.needs.filter(function (n) { return E.featsFor(m, n).length; }); };
  /* why a member cannot use a list: 'nophone' (the thing is there, but only as an app screen) or 'nothing' */
  E.whyNot = function (list, m) { return !m.phone && list.some(function (k) { var f = E.F[k]; return f && f[1] && m.needs.indexOf(f[0]) >= 0; }) ? 'nophone' : 'nothing'; };

  /* A USER STORY = { who: member | nophone | studio, want: night | away | table | subs | logo | hoodie | food, why: right | wait | stand | cash | modern | season } */
  E.WHO = ['member', 'nophone', 'studio']; E.WANT = ['night', 'away', 'table', 'subs', 'logo', 'hoodie', 'food']; E.WHY = ['right', 'wait', 'stand', 'cash', 'modern', 'season'];
  E.TEXTOK = { night: 1, away: 1 }; E.REASON = { night: 'right', away: 'wait', table: 'stand', subs: 'cash' };
  E.COST = { member: 50, nophone: 90, studio: 50 }; E.BUDGET = 200;
  E.built = function (s) {
    if (!s || !s.who || !s.want) return { ok: false, fault: 'empty' };
    if (s.who === 'studio') return { ok: false, fault: 'builder' };
    if (s.want === 'food') return { ok: false, fault: 'never' };
    if (s.want === 'logo' || s.want === 'hoodie') return { ok: false, fault: 'want' };
    if (!s.why) return { ok: false, fault: 'noreason' };
    if (s.why !== E.REASON[s.want]) return { ok: false, fault: 'wrongreason' };
    if (s.who === 'nophone' && !E.TEXTOK[s.want]) return { ok: false, fault: 'notext' };
    return { ok: true, via: s.who === 'nophone' ? 'text' : 'app', need: s.want };
  };
  E.storyFeat = function (s) { var b = E.built(s); if (!b.ok) return null; return b.need === 'night' ? (b.via === 'text' ? 'nightTxt' : 'nightApp') : b.need === 'away' ? (b.via === 'text' ? 'awayTxt' : 'awayApp') : b.need; };
  E.featStory = function (k) { var f = E.F[k]; return f ? { who: f[1] ? 'member' : 'nophone', want: f[0], why: E.REASON[f[0]] } : null; };
  E.cost1 = function (s) { return (s && s.who && E.COST[s.who]) || 0; };
  E.MODEL = ['nightTxt', 'table', 'awayApp'].map(function (k) { return E.featStory(k); });   /* the set an absent pupil carries to Lesson 11 */
  /* the story a member's own words call for, and whether a story answers them */
  E.orderStory = function (m, need) { return { who: m.phone ? 'member' : 'nophone', want: need, why: E.REASON[need] }; };
  E.orderOk = function (s, m, need) { var k = E.storyFeat(s); return !!k && E.serves(k, m, need); };

  /* START "Grab three": notes pop up at fixed places on the desk for 15 s. Gerry's ideas are big and stay; the members' own words are small and quick. */
  E.G3 = { secs: 15, pick: 3, glint: ['logo', 'hoodie', 'table'], big: 4.5, small: 2.7, slots: 4, quiet: ['nightApp', 'nightTxt', 'table', 'awayTxt', 'subs'] };
  /* mix (every go after the first, and the extra): the words of every second big note and its small partner swap places, so SIZE is no clue and she has to read. */
  E.grabDeck = function (seed, mix) { var r = sub(seed, 'grab'), out = [], big = [], small = [], i, x;
    for (i = 0; i < 2; i++) { big = big.concat(E.shuffle(E.FAD, r)); small = small.concat(E.shuffle(E.G3.quiet, r)); }
    if (mix) for (i = (r() < 0.5 ? 0 : 1); i < 10; i += 2) { x = big[i]; big[i] = small[i]; small[i] = x; }
    for (i = 0; i < 10; i++) { out.push({ k: big[i], big: 1, at: r2(i * 1.4 + 0.2), dur: E.G3.big, slot: i % 4 }); out.push({ k: small[i], big: 0, at: r2(i * 1.2 + 0.9 + r() * 0.5), dur: E.G3.small, slot: 4 + (i % 4) }); }
    out.sort(function (a, b) { return a.at - b.at; }); out.forEach(function (n, j) { n.id = j; }); return out; };
  E.grabUp = function (deck, t) { return deck.filter(function (n) { return t >= n.at && t < n.at + n.dur; }); };
  /* the careful click now: the small note on the desk that brings in the most new members (at least two), else null = wait */
  E.grabWise = function (deck, t, got) { var best = null, bn = 1; E.grabUp(deck, t).forEach(function (n) { var add; if (!E.F[n.k] || got.indexOf(n.k) >= 0) return; add = E.users(got.concat([n.k])) - E.users(got); if (add > bn) { bn = add; best = n; } }); return best; };
  E.grabRun = function (seed, pol, mix) { var deck = E.grabDeck(seed, mix), got = [], t, n; for (t = 0; t < E.G3.secs && got.length < E.G3.pick; t = r2(t + 0.25)) { n = pol(deck, t, got); if (n) got.push(n.k); } return { got: got, me: E.users(got), co: E.users(E.G3.glint), win: E.users(got) > E.users(E.G3.glint) }; };
  E.grabBest = function () { var q = E.G3.quiet, best = 0, a, b, c; for (a = 0; a < q.length; a++) for (b = a + 1; b < q.length; b++) for (c = b + 1; c < q.length; c++) best = Math.max(best, E.users([q[a], q[b], q[c]])); return best; };

  /* PART 1 "The wishlist": an auction against Glint. Six lots, 200 pounds each. The price climbs by itself; the last one in pays. */
  E.AU = { money: 200, start: 20, step: 10, lots: 6, tick: 1 };
  E.auLots = function (seed) { var r = sub(seed, 'lots'); return E.shuffle(E.shuffle(E.REAL.filter(function (k) { return k !== 'awayApp'; }), r).slice(0, 3).concat(['awayApp']).concat(E.shuffle(E.FAD, r).slice(0, 2)), r); };
  E.auLimits = function (seed, lots) { var r = sub(seed, 'limits'); return lots.map(function (k) { return E.F[k] ? 40 + 10 * Math.floor(r() * 6) : 50 + 10 * Math.floor(r() * 9); }); };
  E.auFaces = function (seed, i) { return E.shuffle(E.M.map(id), sub(seed, 'faces', i)).slice(0, 3); };
  E.auAsk = function (k, mid) { var m = E.M[mid], f = E.F[k]; return { use: E.serves(k, m), block: !!f && !!f[1] && !m.phone && m.needs.indexOf(f[0]) >= 0, need: m.needs[0], phone: !!m.phone }; };
  E.auGlintIn = function (price, limit, money) { return price <= limit && price <= money; };
  /* run one lot: mine = the highest price she stays in at (0 = out at once). Returns who wins and what they pay. */
  E.auLot = function (mine, limit, myMoney, hisMoney) { var p = E.AU.start;
    if (!mine || mine < p || myMoney < p) return E.auGlintIn(p, limit, hisMoney) ? { win: 'co', pay: p } : { win: null, pay: 0 };
    if (!E.auGlintIn(p, limit, hisMoney)) return { win: 'me', pay: p };
    for (;;) { p += E.AU.step; if (p > mine || p > myMoney) return { win: 'co', pay: p - E.AU.step }; if (!E.auGlintIn(p, limit, hisMoney)) return { win: 'me', pay: p }; } };
  /* can this deal be won at all? try every set of lots to stay in for (stay until Glint drops), out of the rest at once */
  E.auCan = function (seed) { var n = E.AU.lots, m, best = null, r; for (m = 0; m < (1 << n); m++) { r = E.auRun(seed, function (k, i) { return (m >> i) & 1 ? 999 : 0; }); if (r.win && (!best || r.me - r.co > best.me - best.co)) best = r; } return best; };
  E.auRun = function (seed, pol) { var lots = E.auLots(seed), lim = E.auLimits(seed, lots), me = E.AU.money, co = E.AU.money, mine = [], his = [], log = [];
    lots.forEach(function (k, i) { var o = E.auLot(pol(k, i, { me: me, co: co, mine: mine, his: his, seed: seed }), lim[i], me, co); if (o.win === 'me') { me -= o.pay; mine.push(k); } else if (o.win === 'co') { co -= o.pay; his.push(k); } log.push(o); });
    return { mine: mine, his: his, me: E.users(mine), co: E.users(his), left: me, hisLeft: co, log: log, win: E.users(mine) > E.users(his) }; };

  /* PART 2 "Hold on!": notes deal themselves onto two piles. HOLD ON when the two top notes cannot both be true.
     A note beside the point can land on top of half a clash and hide it: she bins it to find the clash. Three wrong calls and Gerry stops listening. */
  E.SNAP = { patience: 3, must: 'phone',
    pool: ['login', 'phone', 'money', 'pages', 'weeks', 'boss', 'junior', 'news', 'print', 'subs', 'sound', 'photos', 'table', 'texts', 'colours', 'update'],
    safe: ['c', 't', 'f', 'g', 'h', 'k'], noise: 8, slow: 1.5, ans: 3.5,
    levels: [{ n: 4, safes: 2, noise: 2, hidden: 1, must: 1, pace: [5.4, 4.8, 4.2] }, { n: 5, safes: 2, noise: 3, hidden: 2, must: 0, pace: [4.6, 4, 3.4] }] };
  E.snapLevel = function (i) { var L = E.SNAP.levels, b = L[L.length - 1], k; if (i < L.length) return L[i]; k = Math.pow(0.88, i - L.length + 1); return { n: 5, safes: 2, noise: 3, hidden: 2, must: 0, pace: b.pace.map(function (p) { return Math.max(1.8, r2(p * k)); }) }; };
  E.snapPace = function (lv, i, len) { return lv.pace[i < len / 3 ? 0 : i < 2 * len / 3 ? 1 : 2]; };
  E.snapDeal = function (seed, lv, skip) {
    var S = E.SNAP, r = sub(seed, 'snap'), pool = E.shuffle(S.pool.filter(function (x) { return x !== S.must && (skip || []).indexOf(x) < 0; }), r), five = pool.slice(0, lv.n - (lv.must ? 1 : 0)), safes = E.shuffle(S.safe, r).slice(0, lv.safes),
      noise = E.shuffle([0, 1, 2, 3, 4, 5, 6, 7], r), nz = 0, units, hid, deck = [], pile = Math.floor(r() * 2), first;
    if (lv.must) five.push(S.must); five = E.shuffle(five, r);
    units = five.map(function (x) { return { t: 'clash', id: x }; }).concat(safes.slice(1).map(function (x) { return { t: 'safe', id: x }; }));
    for (first = 0; first < lv.noise - lv.hidden; first++) units.push({ t: 'noise' });
    units = [{ t: 'safe', id: safes[0] }].concat(E.shuffle(units, r));
    first = units.filter(function (u) { return u.t === 'clash'; })[0].id;
    hid = E.shuffle(five.filter(function (x) { return x !== first; }), r).slice(0, lv.hidden);
    function put(nid, kind, pair, p, slow, unit) { deck.push({ id: nid, kind: kind, pair: pair, unit: unit || null, pile: p ? 'R' : 'L', slow: !!slow }); }
    units.forEach(function (u) { var p = pile, h;
      if (u.t === 'noise') put('n' + noise[nz++], 'noise', null, p);
      else if (u.t === 'safe') { put(u.id + '1', 'fact', null, p, 0, u.id); put(u.id + '2', 'fact', null, 1 - p, 0, u.id); }
      else { h = hid.indexOf(u.id) >= 0; put(u.id + '1', 'fact', u.id, p, 0, u.id); if (h) put('n' + noise[nz++], 'noise', null, p); put(u.id + '2', 'fact', u.id, 1 - p, h, u.id); }
      pile = 1 - pile; });
    return { five: five, hidden: hid, deck: deck };
  };
  E.snapNew = function () { return { i: 0, L: [], R: [], caught: [], wrong: 0, bins: 0 }; };
  E.snapTop = function (S, p) { var a = S[p]; return a.length ? a[a.length - 1] : null; };
  E.snapClash = function (S) { var a = E.snapTop(S, 'L'), b = E.snapTop(S, 'R'); return a && b && a.pair && a.pair === b.pair ? a.pair : null; };
  E.snapLand = function (deal, S) { var n = deal.deck[S.i]; if (!n) return null; S[n.pile].push(n); S.i++; return n; };
  /* what = 'hold' | 'L' | 'R' (bin the top note of that pile) */
  E.snapCall = function (S, what) { var c, t;
    if (what === 'hold') { c = E.snapClash(S); if (!c) { S.wrong++; return { ok: false }; } S.L.pop(); S.R.pop(); S.caught.push(c); return { ok: true, pair: c }; }
    t = E.snapTop(S, what); if (!t) return { ok: false, none: 1 };
    if (t.kind !== 'noise') { S.wrong++; return { ok: false }; } S[what].pop(); S.bins++; return { ok: true, bin: t.id }; };
  E.snapOut = function (S) { return S.wrong >= E.SNAP.patience; };
  E.snapMissed = function (deal, S) { return deal.five.filter(function (x) { return S.caught.indexOf(x) < 0; }); };
  E.snapNext = function (S) { return E.snapClash(S) ? 'hold' : (E.snapTop(S, 'L') || {}).kind === 'noise' ? 'L' : (E.snapTop(S, 'R') || {}).kind === 'noise' ? 'R' : null; };   /* the careful call now, or null = wait */
  E.snapRun = function (seed, lv, pol, skip) { var d = E.snapDeal(seed, lv, skip), S = E.snapNew(), c, guard = 0;
    while (!E.snapOut(S) && guard++ < 400) { c = pol(S, d); if (c) { E.snapCall(S, c); continue; } if (!E.snapLand(d, S)) break; }
    return { caught: S.caught.length, of: d.five.length, wrong: S.wrong, bins: S.bins, out: E.snapOut(S), missed: E.snapMissed(d, S) }; };
  E.snapWin = function (caught, of, out) { return !out && caught >= of - 1; };
  E.snapPts = function (S) { return S.caught.length * 10 + Math.max(0, E.SNAP.patience - S.wrong) * 5 + S.bins * 2; };
  E.snapMax = function (lv) { return lv.n * 10 + E.SNAP.patience * 5 + lv.noise * 2; };

  /* PART 3 "The pitch": three rounds. One story card each a round. Each side's app GROWS; a member goes to whichever app helps them first.
     Both cards help the same member in one round: the first to pitch gets them. It is a RACE: Glint has read the client file too, and pitches sooner every round and every level. */
  E.PITCH = { secs: 45, rounds: 3, at: [30, 26, 22, 18], step: 3, floor: 12, fill: [0.3, 1, 1] };   /* fill: Glint's WHO shows at 30 % of its time; its want and why stay hidden until Glint pitches. Shown early, a pupil who copied Glint's card and pitched it first won 100 goes in 100 (measured 23 Dec). */
  E.GPOOL = [{ who: 'member', want: 'table', why: 'stand' }, { who: 'member', want: 'night', why: 'right' }, { who: 'member', want: 'subs', why: 'cash' }, { who: 'member', want: 'hoodie', why: 'modern' }, { who: 'member', want: 'away', why: 'wait' }];
  E.GTEXT = [{ who: 'nophone', want: 'night', why: 'right' }, { who: 'nophone', want: 'away', why: 'wait' }];
  /* level 0 (the lesson): two app cards and ONE text card (the night), in a shuffled order. From level 1: one app card and two text cards, and Glint pitches sooner. */
  E.pitchAt = function (level, round) { var a = E.PITCH.at; return Math.max(E.PITCH.floor, a[Math.min(level || 0, a.length - 1)] - E.PITCH.step * (round || 0)); };
  E.pitchGlint = function (seed, level) { var r = sub(seed, 'pitch'), n = E.PITCH.rounds, txt = level ? E.GTEXT.slice(0, 2) : [E.GTEXT[r() < 0.7 ? 0 : 1]], out;
    out = E.shuffle(E.GPOOL.filter(function (s) { return s.want !== 'hoodie' && !txt.some(function (x) { return x.want === s.want; }); }), r).slice(0, n - txt.length).concat(txt);
    return E.shuffle(out, r); };
  E.pitchTally = function (mine, his, firsts) { var by = {}, rounds = [], seen = {}, me = 0, co = 0, r;
    for (r = 0; r < mine.length; r++) (function (r) { var b = E.built(mine[r]), fm = E.storyFeat(mine[r]), fh = E.storyFeat(his[r]), fault = b.ok ? null : b.fault, got = { me: [], co: [] };
      if (fm && seen[fm]) { fault = 'again'; fm = null; } if (fm) seen[fm] = 1;
      E.M.forEach(function (m) { if (by[m.id]) return; var a = !!fm && E.serves(fm, m), c = !!fh && E.serves(fh, m), v = a && c ? (firsts && firsts[r] ? 'me' : 'co') : a ? 'me' : c ? 'co' : null; if (v) { by[m.id] = v; got[v].push(m.id); } });
      me += got.me.length; co += got.co.length; rounds.push({ fault: fault, feat: fm, his: fh, me: got.me, co: got.co, sumMe: me, sumCo: co }); })(r);
    return { by: by, me: me, co: co, rounds: rounds, win: me > co }; };
  E.pitchValid = E.REAL.map(function (k) { return E.featStory(k); });
  E.pitchBest = function (his, firsts) { var V = E.pitchValid, best = null, a, b, c, p, t;
    for (a = 0; a < V.length; a++) for (b = 0; b < V.length; b++) for (c = 0; c < V.length; c++) { p = [V[a], V[b], V[c]]; if (E.cost1(p[0]) + E.cost1(p[1]) + E.cost1(p[2]) > E.BUDGET) continue; t = E.pitchTally(p, his, firsts); if (!best || t.me - t.co > best.d) best = { plan: p, d: t.me - t.co, t: t }; }
    return best; };

  /* PART 4 "Launch week": builders make one thing at a time (10 s each). Members arrive, wait 8 s, then walk across to Glint.
     She chooses what is built NEXT. Gerry rings: some calls are fads, some are a member's real need. A Rush card finishes a build at once. */
  E.LW = { secs: 60, build: 10, wait: 8, look: 6, gap: 4.4, first: 6, answer: 6, ahead: 12, n: 10, builders: 1, fadAt: [3, 21.5], realFor: [4, 8] };
  E.LW2 = { secs: 60, build: 14, wait: 8, look: 6, gap: 2.8, first: 5, answer: 5, ahead: 12, n: 16, builders: 2, fadAt: [2, 16, 30], realFor: [6, 12] };
  E.lwPlan = function (seed, L) { L = L || E.LW; var r = sub(seed, 'week'), ids = E.M.map(id), order = E.shuffle(ids, r), arr, fads, calls = [];
    while (order.length < L.n) order = order.concat(E.shuffle(ids, r)); order = order.slice(0, L.n);
    arr = order.map(function (mid, i) { var ok = E.askable(E.M[mid]); return { i: i, m: mid, t: r2(L.first + i * L.gap), need: ok[Math.floor(r() * ok.length)] }; });
    fads = E.shuffle(E.FAD, r);
    L.fadAt.forEach(function (t, j) { calls.push({ t: t, k: fads[j] }); });
    L.realFor.forEach(function (j) { var a = arr[j]; a.quiet = 1; calls.push({ t: r2(a.t - L.ahead), k: E.featsFor(E.M[a.m], a.need)[0], real: 1, m: a.m, need: a.need, a: j }); });
    calls.sort(function (a, b) { return a.t - b.t; });
    return { arr: arr, calls: calls }; };
  E.lwNew = function (L, rush) { var b = [], i; L = L || E.LW; for (i = 0; i < L.builders; i++) b.push(null); return { t: 0, built: [], b: b, jump: [], queue: [], served: {}, gone: {}, done: {}, rush: rush || 0 }; };
  E.lwBusy = function (S, k) { return S.built.indexOf(k) >= 0 || S.b.some(function (c) { return c && c.k === k; }); };
  E.lwStep = function (plan, S, dt, L) { L = L || E.LW; S.t = r2(S.t + dt);
    S.b.forEach(function (c, j) { if (c && S.t >= c.end) { S.built.push(c.k); S.b[j] = null; } });
    S.b.forEach(function (c, j) { var k = null; if (c) return; while (S.jump.length && !k) { k = S.jump.shift(); if (E.lwBusy(S, k)) k = null; } while (!k && S.queue.length) { k = S.queue.shift(); if (E.lwBusy(S, k)) k = null; } if (k) S.b[j] = { k: k, at: S.t, end: r2(S.t + L.build) }; });
    plan.arr.forEach(function (a) { if (S.served[a.i] || S.gone[a.i] || S.t < a.t) return; if (S.built.some(function (k) { return E.serves(k, E.M[a.m], a.need); })) S.served[a.i] = r2(S.t) || 0.01; else if (S.t >= a.t + L.wait) S.gone[a.i] = r2(S.t); });
    return S; };
  /* she clicks a thing to build next: it joins the queue (one place a builder); clicking it again takes it off; a full queue swaps its last place */
  E.lwPick = function (S, k, L) { var i = S.queue.indexOf(k); L = L || E.LW; if (E.lwBusy(S, k)) return false; if (i >= 0) { S.queue.splice(i, 1); return true; } if (S.queue.length >= L.builders) S.queue.pop(); S.queue.push(k); return true; };
  E.lwRush = function (S) { var c = S.b.filter(Boolean).sort(function (a, b) { return a.end - b.end; })[0]; if (!S.rush || !c) return false; S.rush--; c.end = S.t; return true; };
  E.lwHas = function (S, c) { return S.built.concat(S.b.filter(Boolean).map(function (x) { return x.k; })).concat(S.jump).concat(S.queue).some(function (k) { return c.real ? E.serves(k, E.M[c.m], c.need) : k === c.k; }); };
  /* the call ringing now (index) or -1. A call nobody answers in time: Gerry tells the builder himself. A real need already in hand rings off by itself. */
  E.lwCall = function (plan, S, L) { var open = -1; L = L || E.LW;
    plan.calls.forEach(function (c, i) { if (S.done[i] || S.t < c.t) return; if (c.real && E.lwHas(S, c)) { S.done[i] = 'h'; return; } if (S.t >= c.t + L.answer) { S.done[i] = 't'; if (!c.real) S.jump.push(c.k); return; } if (open < 0) open = i; });
    return open; };
  E.lwAnswer = function (plan, S, i, yes) { if (S.done[i]) return; S.done[i] = yes ? 'y' : 'n'; if (yes) S.jump.push(plan.calls[i].k); };
  E.lwCount = function (S) { return { mine: Object.keys(S.served).length, his: Object.keys(S.gone).length }; };
  E.lwSeen = function (plan, S, L) { L = L || E.LW; return plan.arr.filter(function (a) { return S.t >= a.t - (a.quiet ? 0 : L.look) && !S.served[a.i] && !S.gone[a.i]; }); };
  /* the careful choice now: the thing that helps the most members she can see who are not yet in hand */
  E.lwWise = function (plan, S, L) { var seen = E.lwSeen(plan, S, L), inHand = S.built.concat(S.b.filter(Boolean).map(function (x) { return x.k; })).concat(S.jump).concat(S.queue), best = null, bn = 0;
    E.REAL.forEach(function (k) { var n; if (inHand.indexOf(k) >= 0) return; n = seen.filter(function (a) { return !inHand.some(function (h) { return E.serves(h, E.M[a.m], a.need); }) && E.serves(k, E.M[a.m], a.need); }).length; if (n > bn) { bn = n; best = k; } });
    return best; };
  E.lwRun = function (seed, L, pol, rush) { var plan = E.lwPlan(seed, L), S = E.lwNew(L, rush), c, k, guard = 0; L = L || E.LW; pol = pol || {};
    while (S.t < L.secs && guard++ < 5000) { c = E.lwCall(plan, S, L);
      if (c >= 0 && pol.yes) { k = pol.yes(plan.calls[c], S, plan); if (k === true || k === false) E.lwAnswer(plan, S, c, k); }
      if (pol.next && S.queue.length < L.builders) { k = pol.next(S, plan, L); if (k && S.queue.indexOf(k) < 0) E.lwPick(S, k, L); }
      if (pol.rush && pol.rush(S, plan, L)) E.lwRush(S);
      E.lwStep(plan, S, 0.1, L); }
    c = E.lwCount(S); c.built = S.built; c.win = c.mine > c.his; return c; };
  E.lwCareful = { yes: function (c) { return !!c.real; }, next: function (S, plan, L) { return E.lwWise(plan, S, L); },
    rush: function (S, plan, L) { return plan.arr.some(function (a) { return !S.served[a.i] && !S.gone[a.i] && S.t >= a.t + L.wait - 2.5 && S.b.some(function (c) { return c && E.serves(c.k, E.M[a.m], a.need) && c.end > a.t + L.wait; }); }); } };

  /* a pupil who serves whoever has waited longest, one at a time, and says yes to Gerry every time */
  E.lwNaive = { yes: function () { return true; }, next: function (S, plan, L) { var a = E.lwSeen(plan, S, L).filter(function (a) { return S.t >= a.t; })[0]; return a ? E.featsFor(E.M[a.m], a.need).filter(function (k) { return !E.lwBusy(S, k); })[0] || null : null; } };

  /* EXTRA "Why?": dig under what a member asks for. Stop too soon = a weak story. Ask Why once too often = they walk off. Words are in the strings, by index. */
  E.WY = { secs: 25, rounds: 5 };
  E.LAD = [{ m: 0, tx: 1, d: 3 }, { m: 2, tx: 0, d: 2 }, { m: 1, tx: 1, d: 3 }, { m: 3, tx: 0, d: 2 }, { m: 8, tx: 0, any: 1, d: 1 }, { m: 7, tx: 1, d: 2 }, { m: 9, tx: 0, d: 3 }, { m: 6, tx: 0, d: 1 }, { m: 5, tx: 1, d: 2 }, { m: 4, tx: 0, any: 1, d: 3 }];
  E.wyDeck = function (seed) { var r = sub(seed, 'why'), d = E.shuffle(E.LAD.map(function (l, i) { return i; }), r), out = d.slice(0, E.WY.rounds);
    if (!out.some(function (i) { return E.LAD[i].tx; })) out[0] = d.filter(function (i) { return E.LAD[i].tx; })[0]; return out; };
  /* k = how many answers deep she got; chan 'app' or 'txt'; walked = she asked Why past the real need */
  E.wyVotes = function (L, k, chan, walked) { if (walked) return 0; if (!L.any && (chan === 'txt') !== !!L.tx) return 0; return [9, 6, 3, 1][Math.max(0, Math.min(3, L.d - k))]; };
  E.wyGlint = function (seed, i) { return 4 + Math.floor(sub(seed, 'wyg', i)() * 3); };

  /* EXTRAS "More or fewer?" and "Call it": plans of real things and fads; how many of the ten use each */
  function aPlan(r, n) { var real = E.shuffle(E.REAL, r), fad = E.shuffle(E.FAD, r), nf = Math.floor(r() * (n + 1)), p = fad.slice(0, Math.min(nf, n)).concat(real.slice(0, n - Math.min(nf, n))); return E.shuffle(p, r); }
  E.QUICK = { n: 12, lives: 3, run: 3, secs: 9 };
  E.quickPts = function (streak) { return streak >= E.QUICK.run ? 2 : 1; };
  E.quickMax = function () { var i, p = 0; for (i = 1; i <= E.QUICK.n; i++) p += E.quickPts(i); return p; };
  E.moreDeck = function (seed) { var r = sub(seed, 'more'), out = [], a, b, guard = 0; while (out.length < E.QUICK.n && guard++ < 500) { a = aPlan(r, 2 + Math.floor(r() * 2)); b = aPlan(r, 2 + Math.floor(r() * 2)); if (E.users(a) !== E.users(b)) out.push({ a: a, b: b, na: E.users(a), nb: E.users(b) }); } return out; };
  E.COUNT = { n: 6, exact: 3, near: 1 };
  E.countDeck = function (seed) { var r = sub(seed, 'count'), out = [], i; for (i = 0; i < E.COUNT.n; i++) out.push(aPlan(r, 3)); return out; };
  E.countPts = function (bet, n) { return bet === n ? E.COUNT.exact : Math.abs(bet - n) === 1 ? E.COUNT.near : 0; };
  E.countCo = function (seed, i, n) { var r = sub(seed, 'cco', i), off = [0, 1, 1, 2, 2, 3, -1, -2][Math.floor(r() * 8)]; return Math.max(0, Math.min(E.M.length, n + off)); };

  /* EXTRAS "Story sprint" and "Fix the card": a member says what they need; the story must answer THAT member */
  E.asks = function () { var out = []; E.M.forEach(function (m) { E.askable(m).forEach(function (n) { out.push({ m: m.id, need: n }); }); }); return out; };
  E.FORGE = { secs: 60, pen: 4 };
  E.forgeDeck = function (seed) { var r = sub(seed, 'forge'), a = E.asks(), out = E.shuffle(a, r).concat(E.shuffle(a, r)), i; for (i = 1; i < out.length; i++) if (out[i].m === out[i - 1].m && out[i].need === out[i - 1].need) out.push(out.splice(i, 1)[0]); return out; };
  E.SPOT = { n: 8, secs: 14, lives: 3 };
  E.spotDeck = function (seed) { var r = sub(seed, 'spot'), a = E.shuffle(E.asks(), r), parts = ['who', 'want', 'why'], out = [], i;
    for (i = 0; i < E.SPOT.n; i++) (function (q, part) { var m = E.M[q.m], s = E.orderStory(m, q.need), fix = s[part], bad;
      if (part === 'who') bad = !m.phone && r() < 0.6 ? 'member' : 'studio';
      else if (part === 'want') bad = E.shuffle(E.WANT.filter(function (w) { return w !== q.need; }), r)[0];
      else bad = E.shuffle(E.WHY.filter(function (w) { return w !== fix; }), r)[0];
      s[part] = bad; out.push({ m: q.m, need: q.need, s: s, part: part, fix: fix, bad: bad }); })(a[i % a.length], parts[(i + Math.floor(r() * 3)) % 3]);
    return out; };
  E.spotOk = function (c, part, val) { var s = { who: c.s.who, want: c.s.want, why: c.s.why }; if (part !== c.part) return false; s[part] = val; return E.orderOk(s, E.M[c.m], c.need); };

  /* DESK RACE (Hold on!): one desk, two builders. Notes land; she and Glint both grab. Good note = a part. Clash = ring Gerry (two parts). Silly note = give it to Glint, his builders stop. */
  E.RACE = { desk: 6, secs: 55, goal: [12, 14], build: 2.4, ring: 3, jam: 3.4, crash: 2.5, hot: 3, land: [1.6, 1.4], aim: [1.4, 1.2], rest: [0.8, 0.6], back: [0, 3.2], every: 9, start: 4, row: 3 };
  E.raceDeal = function (seed, rd, skip) {
    var N = E.SNAP, r = sub(seed, 'race', rd), pool = E.shuffle(N.pool.filter(function (x) { return x !== N.must && (skip || []).indexOf(x) < 0; }), r), pairs = pool.slice(0, rd ? 6 : 5), good = [], junk, out = [], i = 0, k = 0, g = 0, j = 0;
    if (!rd) pairs[1] = N.must; ['c', 't', 'f', 'g', 'h', 'k'].forEach(function (u) { good.push('s' + u + '1', 's' + u + '2'); });
    N.pool.forEach(function (x) { if (pairs.indexOf(x) < 0) good.push('f:' + x); }); good = E.shuffle(good, r); junk = E.shuffle([1, 2, 3, 4, 5, 6, 7], r); junk.splice(rd ? 7 : 1, 0, 0);
    while (out.length < 42) { var c = pairs[k % pairs.length], a = r() < 0.5 ? 1 : 2, blk = k < pairs.length ? ['g', 'a:' + c + ':' + a, k % 2 ? 'j' : 'g', 'a:' + c + ':' + (3 - a), 'g', k % 2 ? 'g' : 'j'] : ['g', 'g', 'j', 'g'];
      blk.forEach(function (b) { out.push(b === 'g' ? good[g++ % good.length] : b === 'j' ? 'n' + junk[j++ % 8] : b); }); k++; }
    return { stream: out, pairs: pairs, spare: good.slice(g % good.length).concat(good), rd: rd, seed: seed }; };
  E.raceNew = function (rd) { return { i: 0, d: [0, 0, 0, 0, 0, 0], t: 0, l: 0, b: 0, r: 0, rp: '', j: 0, gj: 0, ga: -1, gt: E.RACE.rest[rd] + 1, gw: '', me: 0, co: 0, s: -1, fb: '', got: [], sp: 0, inc: '', it: 0, ni: 6 }; };
  E.raceKind = function (id) { return !id ? '' : id.charAt(0) === 'n' ? 'junk' : id.charAt(0) === 'a' ? 'clash' : 'good'; };
  E.raceMate = function (R, s) { var a = String(R.d[s] || '').split(':'), i; if (a[0] !== 'a') return -1; for (i = 0; i < R.d.length; i++) if (i !== s && String(R.d[i]).indexOf('a:' + a[1] + ':') === 0) return i; return -1; };
  E.raceLand = function (D, R) { var e = [], i, id, mate, k; for (i = 0; i < R.d.length; i++) if (!R.d[i]) e.push(i); if (!e.length || R.i >= D.stream.length) return false; id = D.stream[R.i]; R.i++;
    if (id.charAt(0) === 'a') { k = 'a:' + id.split(':')[1] + ':'; mate = R.d.some(function (x) { return String(x).indexOf(k) === 0; }); if (!mate && D.stream.slice(0, R.i - 1).some(function (x) { return x.indexOf(k) === 0; })) id = D.spare[R.sp++ % D.spare.length]; }
    for (k = 0; k < 40 && R.d.indexOf(id) >= 0; k++) id = id.charAt(0) === 'n' ? 'n' + (+id.slice(1) + 1) % 8 : D.spare[R.sp++ % D.spare.length];   /* never the same note twice on one desk */
    R.d[e[Math.floor(sub(D.seed, 'slot' + D.rd, R.i)() * e.length)]] = id; return true; };
  E.raceStep = function (D, R, dt) { var C = E.RACE, rd = D.rd, ev = [], g, i, p, hot = R.me - R.co >= C.hot + 3 ? 2.6 : R.me - R.co >= C.hot ? 1.9 : R.co - R.me >= 1 ? 0.7 : 1; R.t += dt; R.l -= dt;
    if (R.l <= 0) { if (E.raceLand(D, R)) ev.push('land'); R.l = C.land[rd]; }
    if (R.j > 0) { R.j -= dt; if (R.j <= 0) ev.push('free'); } else if (R.b > 0) { R.b -= dt; if (R.b <= 0) { R.b = 0; R.me++; ev.push('part'); } }
    if (R.r > 0) { R.r -= dt; if (R.r <= 0) { R.r = 0; if (R.rp) { R.me += 2; R.got.push(R.rp); R.rp = ''; ev.push('two'); } else ev.push('rung'); } }
    if (R.gj > 0) { R.gj -= dt; if (R.gj <= 0) { R.gw = ''; ev.push('gfree'); } }
    else if (R.ga < 0) { R.gt -= dt * hot; if (R.gt <= 0) { g = []; R.d.forEach(function (x, k) { var K = E.raceKind(x); if (K === 'good' || (K === 'clash')) g.push(k); }); if (g.length) { R.ga = g[Math.floor(sub(D.seed, 'aim' + rd, Math.floor(R.t * 10))() * g.length)]; R.gt = C.aim[rd]; ev.push('aim'); } else R.gt = 0.4; } }
    else { R.gt -= dt * hot; if (!R.d[R.ga]) { R.ga = -1; R.gt = 1; ev.push('beat'); } else if (R.gt <= 0) { i = R.ga; p = E.raceMate(R, i); R.ga = -1; R.gt = C.rest[rd]; if (p >= 0) { R.co = Math.max(0, R.co - 1); R.gj = C.crash; R.gw = R.d[i]; ev.push('gcrash'); } else { R.co++; ev.push('gpart'); } R.d[i] = 0; if (R.s === i) R.s = -1; } }
    if (C.back[rd]) { if (R.inc) { R.it -= dt; if (R.it <= 0) { R.j = C.jam; R.gw2 = R.inc; R.inc = ''; ev.push('hit'); } } else { R.ni -= dt; if (R.ni <= 0) { R.inc = 'n' + Math.floor(sub(D.seed, 'inc', Math.floor(R.t))() * 8); R.it = C.back[rd]; R.ni = C.every; ev.push('inc'); } } }
    return ev; };
  E.raceOver = function (D, R) { var g = E.RACE.goal[D.rd]; return R.me >= g || R.co >= g || R.t >= E.RACE.secs; };
  E.raceWin = function (R) { return R.me > R.co; };
  E.raceDo = function (D, R, what, s) { var C = E.RACE, id = R.d[s], K = E.raceKind(id), m = E.raceMate(R, s);
    if (what === 'back') { if (!R.inc) return ''; R.gw = R.inc; R.inc = ''; R.gj = C.jam; return 'sent'; }
    if (!id) return '';
    if (what === 'build') { if (R.b > 0 || R.j > 0) return 'busy'; R.d[s] = 0; R.s = -1; if (K === 'junk') { R.j = C.jam; R.gw2 = id; return 'junk'; } if (m >= 0) { R.me = Math.max(0, R.me - 1); R.j = C.crash; R.gw2 = id; return 'crash'; } R.b = C.build; return 'ok'; }
    if (what === 'ring') { if (R.r > 0) return 'busy'; R.r = C.ring; R.s = -1; if (m >= 0) { R.rp = id.split(':')[1]; R.d[s] = 0; R.d[m] = 0; return 'rang'; } R.rp = ''; return 'noring'; }
    if (what === 'give') { R.d[s] = 0; R.s = -1; if (K === 'junk') { R.gj = C.jam; R.gw = id; return 'gave'; } R.co++; return 'gift'; } return ''; };
  /* three right moves in a row pull a part off Glint's app */
  E.raceAct = function (D, R, what, s) { var x = E.raceDo(D, R, what, s); R.pl = 0; if (x === 'ok' || x === 'rang' || x === 'gave' || x === 'sent') { R.sk = (R.sk || 0) + 1; if (R.sk >= E.RACE.row) { R.sk = 0; if (R.co > 0) { R.co--; R.pl = 1; } } } else if (x && x !== 'busy') R.sk = 0; return x; };
  /* the careful move now: [what, slot] or null = wait */
  E.raceNext = function (R) { var i, a = null; if (R.inc) return ['back', -1]; for (i = 0; i < R.d.length; i++) if (E.raceMate(R, i) >= 0 && R.r <= 0) return ['ring', i];
    for (i = 0; i < R.d.length; i++) if (E.raceKind(R.d[i]) === 'junk' && R.gj <= 0) return ['give', i];
    if (R.b > 0 || R.j > 0) return null; if (R.ga >= 0 && R.d[R.ga] && E.raceMate(R, R.ga) < 0) return ['build', R.ga];
    for (i = 0; i < R.d.length; i++) if (E.raceKind(R.d[i]) === 'good') a = a || ['build', i]; if (!a) for (i = 0; i < R.d.length; i++) if (E.raceKind(R.d[i]) === 'clash' && E.raceMate(R, i) < 0) a = a || ['build', i]; return a; };
  E.raceRun = function (seed, rd, pol, every) { var D = E.raceDeal(seed, rd), R = E.raceNew(rd), n = 0, m; while (!E.raceOver(D, R)) { E.raceStep(D, R, 0.1); n += 0.1; if (n >= every) { m = pol(R, D); if (m) { E.raceAct(D, R, m[0], m[1]); n = 0; } } } return { me: R.me, co: R.co, t: R.t, win: E.raceWin(R) }; };

  /* FRONT DOOR: three lanes of people. Put the right part in a lane before they walk off to Glint. */
  E.DOOR = { lanes: 3, cols: 6, coins: 6, cost: 2, pay: 1, lose: 5, rest: 2.0, wear: 3, march: 9, hits: 3, sup: 6, run: 3, free: 6,
    levels: [ { c: 'pool', n: 18, k: 3, gap: 1.7, sp: 0.7 }, { c: 'cinema', n: 23, k: 4, gap: 1.15, sp: 0.9, cat: 0.18 }, { c: 'bus', n: 23, k: 4, gap: 1.1, sp: 0.92, two: 0.3 }, { c: 'rescue', n: 32, k: 4, gap: 1.25, sp: 0.86, blot: 9 }, { c: 'fest', n: 36, k: 4, gap: 1.1, sp: 0.95, two: 0.2, blot: 12, cat: 0.12 }, { c: 'market', n: 150, k: 4, gap: 1.75, sp: 0.72, hop: 0.3, end: 1, ramp: 0.02, fl: 0.2, fast: 0.015, rec: 125 } ] };
  E.doorPlan = function (seed, lv) { var L = E.DOOR.levels[lv], r = sub(seed, 'door', lv), out = [], t = 1, i, l = -1, n, la = [-9, -9, -9]; for (i = 0; i < L.n; i++) { l = i && r() < 0.3 ? l : Math.floor(r() * 3); n = Math.floor(r() * L.k); t = Math.max(t, la[l] + 0.95 / L.sp); la[l] = t; out.push({ at: t, l: l, f: Math.floor(sub(seed, 'dl' + lv, i)() * 99), n: L.cat && i > 2 && r() < L.cat ? 9 : n, hp: L.hop && i > 3 && sub(seed, 'dh', i)() < L.hop ? (l + 1 + Math.floor(sub(seed, 'dg', i)() * 2)) % 3 : -1, m: L.two && i > 3 && r() < L.two ? (n + 1 + Math.floor(r() * (L.k - 1))) % L.k : -1 }); t += L.gap * (0.65 + 0.7 * r()) * (L.end ? Math.max(L.fl, 1 - i * L.ramp) : i > L.n * 0.6 ? 0.72 : 1); if (i % 10 === 7 && i < L.n - 4) { t += 5; l = Math.floor(r() * 3); n = Math.floor(r() * L.k); for (var j = 0; j < 4; j++) out.push({ at: t + j * 0.7, l: l, n: n, m: -1, cr: 1, f: j, hp: -1 }); t += 5.5; } } return out; };
  /* the crowd: four people, one lane, one need. She is told five seconds before; one part alone is too slow for all four. */
  E.doorCrowd = function (P, D) { var q = P.filter(function (x) { return x.cr && x.at > D.t; })[0]; return q && D.t < q.at && q.at - D.t <= 5 ? q : null; };
  E.doorNew = function () { return { t: 0, i: 0, c: E.DOOR.coins, g: {}, p: [], in: 0, out: 0, tool: -1, b: '', bt: 9, mr: 0, mu: 0, run: 0, fr: 0 }; };
  E.doorStep = function (P, lv, D, dt) { var C = E.DOOR, L = C.levels[lv], ev = []; D.t += dt; D.fr = Math.max(0, D.fr - dt); Object.keys(D.g).forEach(function (k) { if (D.g[k][1] > 0) D.g[k][1] = Math.max(0, D.g[k][1] - dt); });
    while (D.i < P.length && P[D.i].at <= D.t) { D.p.push({ i: D.i, l: P[D.i].l, n: P[D.i].n, m: P[D.i].n === 9 ? -1 : P[D.i].m, x: C.cols, cr: P[D.i].cr, f: P[D.i].f, hp: P[D.i].hp, h: C.hits }); D.i++; ev.push('come'); }
    function sup(l, n) { return n < 0 || n === 9 ? '' : Object.keys(D.g).filter(function (k) { var o = D.g[k]; return o[3] && +k[0] === l && o[0] === n && o[1] <= 0 && D.b !== k; })[0] || ''; }
    function use(k, q) { var o = D.g[k]; o[1] = o[3] ? 0.5 : C.rest; o[2]--; if (o[2] <= 0) { delete D.g[k]; ev.push('worn'); } else ev.push('help'); }
    if (D.mg != null) { D.mx += 5 * dt; if (D.mx > C.cols + 0.4) { D.mg = null; ev.push('marched'); } }
    D.p = D.p.filter(function (q) { var k, c; q.x -= L.sp * (L.end ? 1 + D.t * L.fast : 1) * dt; if (q.hp >= 0 && q.x < 3.4) { q.l = q.hp; q.hp = -1; ev.push('hop'); } c = Math.floor(q.x); k = q.l + '-' + c; if (D.mg === q.l && q.x <= D.mx) { if (q.n === 9) { ev.push('shoo'); return false; } q.n = -1; q.m = -1; D.mw = (D.mw || 0) + 1; } if (q.n === 9) { if (D.g[k]) { delete D.g[k]; ev.push('stomp'); } if (q.x < 0) { ev.push('shoo'); return false; } return true; } var u; if (q.n !== 9 && q.x < C.cols - 0.4) { if ((u = sup(q.l, q.n))) { q.n = q.m; q.m = -1; use(u, q); } else if ((u = sup(q.l, q.m))) { q.m = -1; use(u, q); } } if (D.g[k] && !D.g[k][3] && D.g[k][1] <= 0 && D.b !== k) { if (D.g[k][0] === q.n) { q.n = q.m; q.m = -1; use(k, q); } else if (D.g[k][0] === q.m) { q.m = -1; use(k, q); } }
      if (q.n < 0) { D.in++; D.c += C.pay; D.mr = Math.min(C.march, D.mr + 1); ev.push('in'); if (q.cr) { D.cr = (D.cr || 0) + 1; if (D.cr % 4 === 0) { D.c += 3; ev.push('crowd'); } } return false; } if (q.x < 0) { D.out++; ev.push('out'); return false; } return true; });
    if (L.blot) { D.bt -= dt; if (D.bt <= 0) { var ks = Object.keys(D.g); if (ks.length) { D.b = ks[Math.floor(sub(P.length, 'blot', Math.floor(D.t))() * ks.length)]; ev.push('blot'); } D.bt = L.blot; } } return ev; };
  E.doorOver = function (P, D) { return D.out >= E.DOOR.lose || (D.i >= P.length && !D.p.length); };
  E.doorWin = function (D, lv) { var L = E.DOOR.levels[lv]; return L.end ? D.in >= L.rec : D.out < E.DOOR.lose; };
  /* right = somebody in that lane, not yet past the square, needs it. Same part on top = a super part: it helps the whole lane. */
  E.doorFits = function (D, tool, k) { return D.p.some(function (q) { return q.l === +k[0] && q.x > +k.slice(2) && (q.n === tool || q.m === tool); }); };
  E.doorPut = function (D, tool, k) { var C = E.DOOR, o = D.g[k], c = D.fr > 0 ? 0 : C.cost; if (D.b === k) { D.b = ''; return 'wipe'; } if (tool < 0) return 'pick'; if (o && o[3] && o[0] === tool) return 'full'; if (D.c < c) return 'poor'; D.c -= c; if (o && o[0] === tool) { D.g[k] = [tool, 0, C.sup, 1]; return 'super'; } if (o) D.c++; D.g[k] = [tool, 0, C.wear]; if (D.fr > 0) return 'put'; if (!E.doorFits(D, tool, k)) { D.run = 0; return 'put'; } if (++D.run >= C.run) { D.run = 0; D.fr = C.free; return 'free'; } return 'put'; };
  E.doorCat = function (D, i) { var q = D.p.filter(function (x) { return x.i === i && x.n === 9; })[0]; if (!q) return ''; q.h--; q.x = Math.min(E.DOOR.cols, q.x + 0.35); if (q.h <= 0) { D.p.splice(D.p.indexOf(q), 1); D.c++; return 'cat'; } return 'poke'; };
  /* the march: seven new users fill it. Everybody in one lane joins her, and one lost person comes back. */
  E.doorMarch = function (D, l) { if (D.mr < E.DOOR.march) return ''; D.mr = 0; D.mg = l; D.mx = 0; D.mw = 0; D.out = Math.max(0, D.out - 1); return 'march'; };
  E.doorLane = function (D) { var n = [0, 0, 0]; D.p.forEach(function (q) { n[q.l] += q.n === 9 ? 2 : 1; }); return n.indexOf(Math.max.apply(null, n)); };
  /* where a super part pays: three or more people in one lane need a part that already stands there */
  E.doorSup = function (D) { return Object.keys(D.g).map(function (k) { var o = D.g[k]; return o[3] || D.b === k || D.p.filter(function (q) { return q.l === +k[0] && q.x > +k.slice(2) && (q.n === o[0] || q.m === o[0]); }).length < 3 ? null : ['put', k, o[0]]; }).filter(Boolean)[0] || null; };
  E.doorNext = function (D) { var best = null, i, q, c, k, need; q = D.p.filter(function (x) { return x.n === 9; })[0]; if (q && q.x < E.DOOR.cols - 0.3) return ['cat', q.i]; if (D.mr >= E.DOOR.march && D.p.length > 2) return ['march', E.doorLane(D)]; if (D.b) return ['put', D.b]; if (D.c < (D.fr > 0 ? 0 : E.DOOR.cost)) return null; if ((best = E.doorSup(D))) return best;
    D.p.slice().sort(function (a, b) { return a.x - b.x; }).forEach(function (q) { if (best) return; if (q.n === 9) return; [q.n, q.m].forEach(function (need) { if (best || need < 0) return; var ok = false; for (c = 0; c < E.DOOR.cols; c++) { k = q.l + '-' + c; if (D.g[k] && D.g[k][0] === need && (c < Math.floor(q.x) || D.g[k][3])) ok = true; } if (ok) return;
      for (c = Math.floor(q.x - 1.3); c >= 0; c--) { k = q.l + '-' + c; if (!D.g[k]) { best = ['put', k, need]; return; } } }); }); return best; };
  E.doorRun = function (seed, lv, pol, every) { var P = E.doorPlan(seed, lv), D = E.doorNew(), n = 0, m; while (!E.doorOver(P, D)) { E.doorStep(P, lv, D, 0.1); n += 0.1; if (n >= every) { m = pol(D); if (m) { if (m[0] === 'cat') E.doorCat(D, m[1]); else if (m[0] === 'march') E.doorMarch(D, m[1]); else E.doorPut(D, m[2] == null ? -1 : m[2], m[1]); n = m[0] === 'cat' ? every * 0.7 : 0; } } } return { in: D.in, out: D.out, t: D.t, win: E.doorWin(D, lv) }; };

  /* SAME NEED: a wall of notes. Fire a note at notes with the same need, in other words. Three together pop. Four misses bring a row down; whatever hung from them falls on Glint's wall. A wall that reaches the line loses. */
  E.DROP = { cols: 7, tw: 104, th: 30, w: 780, h: 236, line: 6, secs: 75, need: 3, rows: 2, win: 4, say: 5, sp: 1100, levels: [ { c: 'farm', k: 3, miss: 4, his: 0.13 }, { c: 'library', k: 3, miss: 4, his: 0.135, bomb: 7 }, { c: 'gym', k: 4, miss: 4, his: 0.11 }, { c: 'taxi', k: 4, miss: 4, his: 0.08, junk: 1, bomb: 9 }, { c: 'hosp', k: 4, miss: 4, his: 0.07, junk: 2, bomb: 8 }, { c: 'post', k: 4, miss: 4, his: 0, slide: 1, bomb: 10, end: 1, rec: 80 } ] };
  function dropRow(D, junk) { var L = E.DROP.levels[D.l], r = sub(D.s, 'dr' + D.l, D.rn++), a = [], i, n = Math.floor(r() * L.k); for (i = 0; i < 7; i++) { if (i && r() < 0.6) n = Math.floor(r() * L.k); a.push(n * E.DROP.say + Math.floor(r() * E.DROP.say)); } for (i = 0; i < junk; i++) a[Math.floor(r() * 7)] = 90 + Math.floor(r() * 4); return a; }
  E.dropNew = function (seed, lv) { var D = { s: seed, l: lv, rn: 0, par: 0, g: [], i: 0, t: 0, p: 0, ms: 0, due: 0, me: 0, his: 3, last: '', n: 0, big: 0, ch: 0, cht: 0, bc: 0 }; for (var i = 0; i < E.DROP.rows; i++) D.g.push(dropRow(D, 0)); return D; };
  E.dropId = function (D, k) { var L = E.DROP.levels[D.l], i = D.i + (k || 0), r = sub(D.s, 'dn' + D.l, i), on; if (L.bomb && i % L.bomb === L.bomb - 1) return 99; on = {}; D.g.forEach(function (a) { a.forEach(function (x) { if (x >= 0 && x < 90) on[Math.floor(x / E.DROP.say)] = 1; }); }); on = Object.keys(on); return (on.length ? +on[Math.floor(r() * on.length)] : Math.floor(r() * L.k)) * E.DROP.say + Math.floor(r() * E.DROP.say); };
  function dOdd(D, r) { return (r + D.par) % 2; }
  E.dropXY = function (D, r, c) { var C = E.DROP; return [(c + 0.5 + (dOdd(D, r) ? 0.5 : 0)) * C.tw, (r + 0.5) * C.th]; };
  function dNear(D, r, c) { var o = dOdd(D, r) ? 0 : -1; return [[r, c - 1], [r, c + 1], [r - 1, c + o], [r - 1, c + o + 1], [r + 1, c + o], [r + 1, c + o + 1]]; }
  function dAt(D, r, c) { return D.g[r] && c >= 0 && c < 7 && D.g[r][c] != null && D.g[r][c] >= 0 ? D.g[r][c] : -1; }
  /* the flight of a note: ang 0 = straight up. Returns the cell it sticks in and the path. */
  E.dropX = function (D) { var C = E.DROP; return C.w / 2 + (C.levels[D.l].slide ? 120 * Math.sin(D.t * 0.55) : 0); };
  E.dropShot = function (D, ang) { var C = E.DROP, x = E.dropX(D), y = C.h - 8, vx = Math.sin(ang), vy = -Math.cos(ang), path = [[x, y]], n = 0, r, c, best = null, hit = false, rr, cc, q, d; while (n++ < 700) { x += vx * 6; y += vy * 6; if (x < 40) { x = 40; vx = -vx; path.push([x, y]); } if (x > C.w - 40) { x = C.w - 40; vx = -vx; path.push([x, y]); } if (y <= C.th / 2) break; r = Math.floor(y / C.th); for (rr = r - 1; rr <= r + 1 && !hit; rr++) for (cc = 0; cc < 7; cc++) if (dAt(D, rr, cc) >= 0) { q = E.dropXY(D, rr, cc); if (Math.abs(q[0] - x) < 78 && Math.abs(q[1] - y) < 23) { hit = true; break; } } if (hit) break; }
    for (rr = 0; rr <= D.g.length; rr++) for (cc = 0; cc < 7; cc++) if (dAt(D, rr, cc) < 0 && (rr === 0 || dNear(D, rr, cc).some(function (e) { return dAt(D, e[0], e[1]) >= 0; }))) { q = E.dropXY(D, rr, cc); d = Math.pow((q[0] - x) / 3.2, 2) + Math.pow(q[1] - y, 2); if (!best || d < best.d) best = { d: d, r: rr, c: cc }; } path.push(E.dropXY(D, best.r, best.c)); return { r: best.r, c: best.c, path: path }; };
  function dLand(D, s, id) { var grp = [], seen = {}, q, all = 0, a, top = {}, list, j, bomb = id === 99, need = Math.floor(id / E.DROP.say), pop = [], fall = []; while (D.g.length <= s.r) D.g.push([-1, -1, -1, -1, -1, -1, -1]); D.g[s.r][s.c] = bomb ? 98 : id;
    if (bomb) { grp = [[s.r, s.c]].concat(dNear(D, s.r, s.c)); } else { grp = [[s.r, s.c]]; seen[s.r + '-' + s.c] = 1; for (q = 0; q < grp.length; q++) dNear(D, grp[q][0], grp[q][1]).forEach(function (e) { var v = dAt(D, e[0], e[1]); if (v >= 0 && v < 90 && Math.floor(v / E.DROP.say) === need && !seen[e[0] + '-' + e[1]]) { seen[e[0] + '-' + e[1]] = 1; grp.push(e); } }); if (grp.length < E.DROP.need) grp = []; }
    grp.forEach(function (e) { if (dAt(D, e[0], e[1]) >= 0) { pop.push([e[0], e[1], D.g[e[0]][e[1]]]); D.g[e[0]][e[1]] = -1; } });
    if (pop.length) { list = []; for (j = 0; j < 7; j++) if (dAt(D, 0, j) >= 0) { list.push([0, j]); top['0-' + j] = 1; } for (q = 0; q < list.length; q++) dNear(D, list[q][0], list[q][1]).forEach(function (e) { if (dAt(D, e[0], e[1]) >= 0 && !top[e[0] + '-' + e[1]]) { top[e[0] + '-' + e[1]] = 1; list.push(e); } }); D.g.forEach(function (row, r) { row.forEach(function (v, c) { if (v >= 0 && !top[r + '-' + c]) { fall.push([r, c, v]); row[c] = -1; } }); }); }
    while (D.g.length && D.g[D.g.length - 1].every(function (v) { return v < 0; })) D.g.pop(); return { pop: pop, fall: fall, need: bomb ? -1 : need }; }
  /* every third pop in a chain blows the bottom row off her wall */
  function dBlast(D) { var r = D.g.length - 1, a = D.g.pop(), out = []; a.forEach(function (v, c) { if (v >= 0) out.push([r, c, v]); }); while (D.g.length && D.g[D.g.length - 1].every(function (v) { return v < 0; })) D.g.pop(); return out; }
  E.dropFire = function (D, ang) { var id = E.dropId(D), s = E.dropShot(D, ang), x = dLand(D, s, id), n = x.pop.length + x.fall.length; D.i++; D.n++; x.path = s.path; x.id = id; D.me += n; D.what = x.need; if (n) { D.ch = D.cht > 0 ? D.ch + 1 : 1; D.cht = E.DROP.win; D.bc = Math.max(D.bc, D.ch); if (D.ch % 3 === 0 && D.g.length > 1) { x.blast = dBlast(D); D.me += x.blast.length; n += x.blast.length; } D.his += (Math.max(0, n - 2) * 0.13 + (x.fall.length > 1 ? 0.3 : 0)) * (1 + 0.25 * Math.min(4, D.ch - 1)); D.big = Math.max(D.big, n); D.last = x.blast ? 'blast' : id === 99 ? 'bomb' : x.fall.length > 1 ? 'fall' : 'pop'; } else { D.last = ''; if (++D.ms >= E.dropMiss(D)) D.due = 0.3; } if (!D.g.length) { D.his += 1; D.g.push(dropRow(D, 0)); D.par = 1 - D.par; } return x; };
  /* a row comes down only when she has used up her misses. The last client has no end: rows also come on a clock that speeds up. */
  E.dropMiss = function (D) { var L = E.DROP.levels[D.l]; return L.end ? Math.max(2, L.miss - Math.floor(D.me / 40)) : L.miss; };
  E.dropStep = function (D, lv, dt) { var L = E.DROP.levels[lv], ev = ''; D.t += dt; D.p += dt; D.cht = Math.max(0, D.cht - dt); if (!D.cht) D.ch = 0; if (!L.end) D.his = Math.max(1, D.his - L.his * dt * (D.his > 4.6 ? 2 : 1)); if (D.due > 0) { D.due -= dt; if (D.due <= 0) { D.due = 0; D.ms = 0; ev = 'row'; } } if (L.end && D.p >= Math.max(4.5, 12 - D.t * 0.05)) { D.p = 0; ev = 'row'; } if (ev) { D.g.unshift(dropRow(D, L.junk || 0)); D.par = 1 - D.par; D.last = 'row'; } return ev; };
  E.dropOver = function (D) { var L = E.DROP.levels[D.l]; return D.g.length > E.DROP.line || (L.end ? D.t >= 300 : D.his >= E.DROP.line + 0.5 || D.t >= E.DROP.secs); };
  E.dropWin = function (D) { var L = E.DROP.levels[D.l]; return L.end ? D.me >= L.rec : D.g.length <= E.DROP.line && (D.his >= E.DROP.line + 0.5 || D.his > D.g.length); };
  E.dropNext = function (D) { var best = null, a, k, s, x, v, id = E.dropId(D); for (a = -1.28; a <= 1.281; a += 0.04) { s = E.dropShot(D, a); k = { l: D.l, s: D.s, t: D.t, rn: D.rn, par: D.par, g: D.g.map(function (r) { return r.slice(); }) }; v = 0; if (id < 90) dNear(D, s.r, s.c).forEach(function (e) { var u = dAt(D, e[0], e[1]); if (u >= 0 && u < 90 && Math.floor(u / E.DROP.say) === Math.floor(id / E.DROP.say)) v += 0.6; }); x = dLand(k, s, id); v += x.pop.length * 2 + x.fall.length * 3 - k.g.length * 0.8 - Math.abs(a) * 0.3; if (!best || v > best.v) best = { v: v, a: a, r: s.r, c: s.c, n: x.pop.length }; } return best; };
  E.dropRun = function (seed, lv, every, pol) { var D = E.dropNew(seed, lv), n = 0; while (!E.dropOver(D)) { E.dropStep(D, lv, 0.1); n += 0.1; if (n >= every && !E.dropOver(D)) { n = 0; E.dropFire(D, pol === 'random' ? sub(seed, 'dx', D.n)() * 2.4 - 1.2 : E.dropNext(D).a + (sub(seed, 'dy', D.n)() - 0.5) * 2 * (pol || 0)); } } return { me: D.me, co: D.his, h: D.g.length, t: D.t, win: E.dropWin(D) }; };

  /* STACK IT: a crane swings a part over her tower. Drop it. What hangs over is cut off. Silly ideas get thrown at Glint's tower. */
  E.STACK = { goal: 22, junk: 10, slow: 7, lives: 3, secs: 75, base: 34, near: 1.9, min: 5, back: 1.5, bank: 5, pa: 0.35, pb: 0.25, pk: 0.2, aim: 13, warn: 3.5, dmg: 2, fire: [0, 1, 2, 4, 6, 9], levels: [ { c: 'zoo', k: 4, sp: 50, his: 2.6, silly: 0.2 }, { c: 'ice', k: 4, sp: 50, his: 2.6, silly: 0.2, slide: 5 }, { c: 'museum', k: 4, sp: 52, his: 3, silly: 0.22, push: 3, dark: 1 }, { c: 'chip', k: 4, sp: 54, his: 2.9, silly: 0.22, push: 3, gull: 1 }, { c: 'park', k: 4, sp: 54, his: 2.6, silly: 0.26, push: 3, sway: 6 }, { c: 'air', k: 4, sp: 54, his: 3, silly: 0.24, jerk: 1, end: 1, rec: 20 } ] };
  E.stackNew = function (seed, lv) { return { s: seed, l: lv, t: 0, a: 0, m: [[50, E.STACK.base, 0]], ms: 0, hi: 0, co: E.STACK.levels[lv].end ? E.STACK.levels[lv].rec : 0, ht: 0, i: 0, bk: 0, gs: E.STACK.aim, last: '', w: E.STACK.base, wait: 0 }; };
  E.stackId = function (D) { var L = E.STACK.levels[D.l], r = sub(D.s, 'st' + D.l, D.i); if (D.i > 1 && r() < L.silly) return 90 + Math.floor(r() * E.STACK.junk); return Math.floor(r() * 4); };
  function stA(D) { return E.STACK.levels[D.l].jerk ? D.a + 0.23 * Math.sin(4 * D.a) : D.a; }
  E.stackX = function (D) { var L = E.STACK.levels[D.l], v = L.sp * (1 + Math.min(24, D.m.length) * 0.025), z = (stA(D) * v + (D.i % 2 ? 80 : 0)) % 160; return z < 80 ? 10 + z : 170 - z; };
  E.stackDir = function (D) { var L = E.STACK.levels[D.l], v = L.sp * (1 + Math.min(24, D.m.length) * 0.025); return (stA(D) * v + (D.i % 2 ? 80 : 0)) % 160 < 80 ? 1 : -1; };
  E.stackSway = function (D) { var L = E.STACK.levels[D.l]; return L.sway ? L.sway * Math.min(1, D.m.length / 6) * Math.sin(D.t * 1.5) : 0; };
  E.stackGull = function (D) { return E.STACK.levels[D.l].gull ? 110 - (D.t * 26) % 170 : -99; };
  E.stackDark = function (D) { return !!E.STACK.levels[D.l].dark && D.t > 4 && D.t % 5 > 3.2; };
  function stNext(D) { D.i++; D.a = 0; D.wait = 0.45; }
  E.stackDrop = function (D) { if (D.wait > 0) return ''; var L = E.STACK.levels[D.l], id = E.stackId(D), x = E.stackX(D), top = D.m[D.m.length - 1], d, l, r, n; D.cut = null; D.hitx = x;
    if (L.gull && Math.abs(x - E.stackGull(D)) < 9) { D.bk = 0; stNext(D); return D.last = 'gull'; }
    if (id >= 90) { n = Math.min(2, D.m.length - 1); while (n--) D.m.pop(); D.w = D.m[D.m.length - 1][1]; D.bk = 0; D.ms++; stNext(D); return D.last = 'silly'; }
    x = x - E.stackSway(D) + (L.slide ? L.slide * E.stackDir(D) : 0); d = x - top[0];
    if (Math.abs(d) <= E.STACK.near) { D.bk = Math.min(E.STACK.bank, D.bk + 1); D.w = Math.min(E.STACK.base, top[1] + E.STACK.back); D.m.push([top[0], D.w, id]); stNext(D); return D.last = 'near'; }
    l = Math.max(x - D.w / 2, top[0] - top[1] / 2); r = Math.min(x + D.w / 2, top[0] + top[1] / 2); D.cut = [d > 0 ? r : x - D.w / 2, d > 0 ? x + D.w / 2 : l];
    if (r - l < E.STACK.min) { D.bk = 0; D.cut = [x - D.w / 2, x + D.w / 2]; if (r - l > 0) { n = Math.floor(D.m.length / 3); while (n-- && D.m.length > 1) D.m.pop(); D.w = Math.max(20, D.m[D.m.length - 1][1]); D.m[D.m.length - 1] = [50, D.w, D.m[D.m.length - 1][2]]; D.ms++; stNext(D); return D.last = 'topple'; } D.ms++; stNext(D); return D.last = 'miss'; }
    D.w = r - l; D.m.push([(l + r) / 2, D.w, id]); stNext(D); return D.last = 'on'; };
  E.stackThrow = function (D) { if (D.wait > 0) return ''; var id = E.stackId(D); D.cut = null; stNext(D); if (id >= 90) { D.co = Math.max(0, D.co - 1); D.ht = Math.min(D.ht, 0); return D.last = 'hit'; } D.co++; D.ms++; D.bk = 0; return D.last = 'gift'; };
  /* she chooses when to fire what she has saved. Waiting pays more, and one slip loses the lot. */
  E.stackFire = function (D) { var n = E.STACK.fire[D.bk]; if (!n) return ''; n = Math.min(n, D.co); D.co -= n; D.bk = 0; D.hitn = n; if (D.gs <= E.STACK.warn) { D.gs = E.STACK.aim; return D.last = 'stop'; } return D.last = 'fire'; };
  /* Glint fires back. She sees him aim. Any shot of hers stops his. */
  E.stackAim = function (D) { return D.gs <= E.STACK.warn; };
  /* Glint builds faster the further she is ahead of him, and slower when he leads */
  /* he presses harder on a fast builder from client three on: her rate past half a floor a second counts as extra lead */
  E.stackPace = function (D) { var n = E.stackN(D), d = n - D.co + (D.t > 6 ? (E.STACK.levels[D.l].push || 0) * Math.max(0, Math.min(1, (n / D.t - 0.42) / 0.2)) : 0); return d > 0 ? Math.max(E.STACK.pk, 1 - E.STACK.pa * d) : Math.min(2, 1 - E.STACK.pb * d); };
  E.stackStep = function (D, dt) { var L = E.STACK.levels[D.l]; D.t += dt; if (D.wait > 0) D.wait = Math.max(0, D.wait - dt); else D.a += dt; D.ht += dt; D.gs -= dt; D.hi = Math.max(D.hi, E.stackN(D)); if (D.gs <= 0) { D.gs = E.STACK.aim; var k = Math.min(E.STACK.dmg, D.m.length - 1); while (k--) D.m.pop(); D.w = D.m[D.m.length - 1][1]; D.last = 'shot'; return 'shot'; } if (L.end && D.a > E.STACK.slow) { D.ms++; D.bk = 0; stNext(D); D.last = 'slow'; return 'slow'; } if (D.ht >= L.his * (L.end ? 1 : E.stackPace(D)) * (0.8 + 0.4 * sub(D.s, 'sh', D.co)())) { D.ht = 0; D.co++; return 'his'; } return ''; };
  E.stackN = function (D) { return D.m.length - 1; };
  E.stackOver = function (D) { if (E.STACK.levels[D.l].end) return D.ms >= E.STACK.lives || D.t >= 300; return E.stackN(D) >= E.STACK.goal || D.co >= E.STACK.goal || D.t >= E.STACK.secs; };
  E.stackWin = function (D) { if (E.STACK.levels[D.l].end) return Math.max(D.hi, E.stackN(D)) > D.co; return E.stackN(D) > D.co; };
  /* what a good pupil does now: throw a silly idea, drop when the part is over the tower, or wait */
  E.stackNext = function (D, slop) { if (D.wait > 0) return 'wait'; if (E.stackId(D) >= 90) return 'throw'; var L = E.STACK.levels[D.l], x = E.stackX(D), top = D.m[D.m.length - 1]; if (L.gull && Math.abs(x - E.stackGull(D)) < 12) return 'wait'; return Math.abs(x - E.stackSway(D) + (L.slide ? L.slide * E.stackDir(D) : 0) - top[0]) <= (slop || 1.5) ? 'drop' : 'wait'; };
  E.stackRun = function (seed, lv, err, pol) { var D = E.stackNew(seed, lv), r = sub(seed, 'sk', lv), at = -1, w, a; while (!E.stackOver(D)) { E.stackStep(D, 0.02); if (pol === 'idle') continue; if (D.bk && (D.bk >= (pol === 'hold' ? 5 : pol === 'now' ? 1 : 4) || E.stackAim(D) || D.co >= E.STACK.goal - 2)) E.stackFire(D); if (pol === 'random') { if (r() < 0.012) E.stackDrop(D); continue; } if (at >= 0) { at -= 0.02; if (at <= 0) { at = -1; if (w === 'throw') E.stackThrow(D); else E.stackDrop(D); } continue; } a = E.stackNext(D, 2); if (a === 'throw') { w = a; at = 0.7; } else if (a === 'drop' && D.a > 0.35) { w = a; at = 0.001 + Math.abs(err * (r() + r() - 1)) * 1.6; if (L0(lv).dark && E.stackDark(D)) at *= 2; } } return { win: E.stackWin(D), me: E.stackN(D), co: D.co, t: D.t }; };
  function L0(lv) { return E.STACK.levels[lv]; }

  /* FACE OFF: bat and puck. The puck is a person with one need. Behind Glint are doors, one for each part. Only the right door makes them her user. */
  E.FACE = { w: 42, h: 10, rb: 1.35, rg: 1.1, rp: 0.95, goal: 5, secs: 60, top: 27, gap: 0.8, big: 7, gate: [1.5, 8.5], levels: [ { c: 'camp', pull: 1.9, k: 2, hit: 17, g: 4.5, err: 2.2 }, { c: 'bowl', pull: 1.8, k: 3, hit: 21, g: 5, err: 2 }, { c: 'ferry', pull: 1.4, k: 2, hit: 21, g: 5.5, err: 1.9, move: 1 }, { c: 'salon', pull: 1.7, k: 3, hit: 22, g: 6, err: 1.7, two: 1 }, { c: 'stad', pull: 1.6, k: 3, hit: 24, g: 7, err: 1.5, move: 1, two: 1 }, { c: 'surf', pull: 2, k: 3, hit: 22, g: 6, err: 1.8, mind: 1, end: 1, rec: 7 } ] };
  function puck(D, i, side) { var L = E.FACE.levels[D.l], r = sub(D.s, 'pk' + D.l, D.np++); return { x: side < 0 ? 15 : 27, y: 2 + r() * 6, vx: side < 0 ? -5 : 5, vy: (r() - 0.5) * 6, n: Math.floor(r() * L.k), f: Math.floor(r() * 9), z: 0.8 }; }
  E.faceNew = function (seed, lv) { var D = { s: seed, l: lv, t: 0, me: 0, co: 0, np: 0, m: [5, 5, 0, 0], g: [36, 5, 0, 0], to: [5, 5], sm: 0, bg: 0, st: 0, p: [], last: '', gs: 0 }; D.p.push(puck(D, 0, -1)); if (E.FACE.levels[lv].two) { D.p.push(puck(D, 1, 1)); } return D; };
  E.faceDoors = function (D) { var L = E.FACE.levels[D.l], a = [], i, s = L.move ? Math.sin(D.t * 0.9) * 0.9 : 0; for (i = 0; i < L.k; i++) a.push([(i + 0.5) * 10 / L.k + s, 10 / L.k - E.FACE.gap]); return a; };
  function batTo(b, x, y, sp, dt) { var dx = x - b[0], dy = y - b[1], d = Math.sqrt(dx * dx + dy * dy), m = Math.min(d, sp * dt), nx = d ? b[0] + dx / d * m : b[0], ny = d ? b[1] + dy / d * m : b[1]; b[2] = (nx - b[0]) / dt; b[3] = (ny - b[1]) / dt; b[0] = nx; b[1] = ny; }
  function strike(b, p, boost, his, rb) { var C = E.FACE, dx = p.x - b[0], dy = p.y - b[1], d = Math.sqrt(dx * dx + dy * dy) || 0.01, R = (his ? C.rg : rb) + C.rp, nx, ny, v, s; if (d >= R) return false; nx = dx / d; ny = dy / d; p.x = b[0] + nx * R; p.y = b[1] + ny * R; v = (p.vx - b[2] * 0.8) * nx + (p.vy - b[3] * 0.8) * ny; if (v < 0) { p.vx -= 1.85 * v * nx; p.vy -= 1.85 * v * ny; } if (boost) { p.vx += nx * 12; p.vy += ny * 12; } s = Math.sqrt(p.vx * p.vx + p.vy * p.vy); if (s < 15) { p.vx *= 15 / (s || 1); p.vy *= 15 / (s || 1); s = 15; } if (his && p.x < b[0] + 0.5) { s = his; v = sub(Math.floor(p.y * 997), 'hs')(); d = Math.sqrt(p.x * p.x + 100); p.vx = -s; p.vy = (v < 0.5 ? (1.4 + 7.2 * v * 2 - p.y) : (v < 0.75 ? -1 : 1) * (12 + 4 * v)) / Math.max(8, p.x) * s; } if (s > C.top) { p.vx *= C.top / s; p.vy *= C.top / s; } return true; }
  E.faceStep = function (D, dt) { var C = E.FACE, L = C.levels[D.l], ev = [], n = Math.max(1, Math.round(dt / 0.012)), h = dt / n, k, doors, up = L.end ? 1 + D.me * 0.035 : 1; D.t += dt; D.bg = Math.max(0, D.bg - dt); D.sm = Math.max(0, D.sm - dt);
    for (k = 0; k < n; k++) { doors = E.faceDoors(D); batTo(D.m, Math.max(C.rb, Math.min(20, D.to[0])), Math.max(C.rb, Math.min(C.h - C.rb, D.to[1])), 55, h);
      var q = D.p.slice().sort(function (a, b) { return (b.x + b.vx * 0.3) - (a.x + a.vx * 0.3); })[0], r = sub(D.s, 'gg', Math.floor(D.t * 2.2)), gx = 37.5, gy = 5 + (q.y - 5) * 0.75 + (r() - 0.5) * 2 * L.err; if (q.x > 21.5 && q.z <= 0 && (q.x > D.g[0] || q.vx < 9)) { if (q.x > D.g[0] + 0.3) { gx = 40; gy = q.y > 5 ? q.y - 2.6 : q.y + 2.6; } else { gx = q.x + (Math.abs(q.y - D.g[1]) < 1.2 ? 0 : 3); gy = q.y + (r() - 0.5) * L.err; } } batTo(D.g, Math.max(22.4, Math.min(C.w - C.rb, gx)), Math.max(C.rb, Math.min(C.h - C.rb, gy)), L.g * up * (q.x > 21.5 && q.vx < 9 ? 1.5 : 0.65), h);
      D.p.forEach(function (p, i) { if (p.ch > 0) p.ch -= h; if (p.z > 0) { p.z -= h; return; } if (p.by === 1 && p.vx > 0 && p.x > 14) p.vy += ((doors[p.n][0] - p.y) * p.vx / Math.max(3, C.w - p.x) - p.vy) * Math.min(1, L.pull * h); p.x += p.vx * h; p.y += p.vy * h; var f = 1 - 0.18 * h, s; p.vx *= f; p.vy *= f; s = Math.abs(p.vx) + Math.abs(p.vy); if (s < 3.5) { p.vx += (p.x < 21 ? -1 : 1) * 3 * h; }
        if (p.y < C.rp) { p.y = C.rp; p.vy = Math.abs(p.vy); ev.push('wall'); } if (p.y > C.h - C.rp) { p.y = C.h - C.rp; p.vy = -Math.abs(p.vy); ev.push('wall'); }
        if (strike(D.m, p, D.sm > 0, 0, E.faceR(D))) { if (!(D.t - p.bt < 0.15)) ev.push('bat'); p.bt = D.t; D.sm = 0; p.by = 1; } if (strike(D.g, p, 0, L.hit * up)) { ev.push('his'); p.by = 2; if (L.mind && !(p.ch > 0)) { p.n = (p.n + 1 + (D.mc = (D.mc || 0) + 1) % (L.k - 1)) % L.k; p.f++; } p.ch = 0.6; if (p.vx > 0 && p.x > D.g[0]) p.vx *= 0.3; }
        if (p.x < C.rp) { if (p.y > C.gate[0] && p.y < C.gate[1]) { D.co++; D.st = 0; D.last = 'out'; ev.push('out'); D.p[i] = puck(D, i, -1); } else { p.x = C.rp; p.vx = Math.abs(p.vx); } }
        if (p.x > C.w - C.rp) { var d = -1; doors.forEach(function (o, j) { if (Math.abs(p.y - o[0]) < o[1] / 2) d = j; }); if (d === p.n) { D.me++; D.last = 'in'; D.lx = d; ev.push('in'); if (++D.st % 2 === 0) { D.bg = C.big; D.last = 'big'; } D.p[i] = puck(D, i, 1); } else if (d >= 0 && p.by === 1) { D.co++; D.st = 0; D.last = 'wrong'; D.lx = d; ev.push('wrong'); D.p[i] = puck(D, i, -1); } else { p.x = C.w - C.rp; p.vx = -Math.max(7, Math.abs(p.vx) * 0.8); } } }); }
    return ev; };
  E.faceR = function (D) { return E.FACE.rb * (D.bg > 0 ? 1.45 : 1); };
  E.faceOver = function (D) { if (E.FACE.levels[D.l].end) return D.co >= E.FACE.goal || D.t >= 300; return D.me >= E.FACE.goal || D.co >= E.FACE.goal || (D.t >= E.FACE.secs && D.me !== D.co) || D.t >= E.FACE.secs + 20; };
  E.faceWin = function (D) { var L = E.FACE.levels[D.l]; if (L.end) return D.me >= L.rec; return D.me > D.co; };
  /* a wrong door is Glint's goal only when she hit the person last; off his bat they bounce back */
  /* where a good pupil moves her bat: get behind the person, then push them at the right door */
  E.faceNext = function (D) { var C = E.FACE, q = D.p.slice().sort(function (a, b) { return a.x - b.x; })[0], o = E.faceDoors(D)[q.n], dx, dy, d, bx, by; if (q.x > 20 || (q.vx > 6 && q.x > 10)) return [5, 5 + (q.y - 5) * 0.6, 0]; if (q.x < D.m[0] - 0.4) return [1.4, q.y > 5 ? q.y - 1 : q.y + 1, 0]; dx = C.w - q.x; dy = o[0] - q.y; d = Math.sqrt(dx * dx + dy * dy); bx = q.x - dx / d * 2.6; by = q.y - dy / d * 2.6; if (Math.abs(D.m[0] - bx) + Math.abs(D.m[1] - by) < 1.3) return [q.x + dx / d * 2, q.y + dy / d * 2, 1]; return [bx, by, 0]; };
  E.faceRun = function (seed, lv, every, pol, sp) { var D = E.faceNew(seed, lv), n = 0, r = sub(seed, 'fr', lv), w; while (!E.faceOver(D)) { E.faceStep(D, 0.024); n += 0.024; if (n >= every) { n = 0; if (pol === 'good') { w = E.faceNext(D); D.to = [w[0] + (r() - 0.5) * sp, w[1] + (r() - 0.5) * sp]; if (w[2] && r() < 0.5) D.sm = 0.25; } if (pol === 'random') D.to = [r() * 20, r() * 10]; } } return { win: E.faceWin(D), me: D.me, co: D.co, t: D.t }; };

  /* ONE MORE: push your luck. Turn over parts and take the points, but two bugs in one turn crash the app and the turn is worth nothing. Asking a user shows the next card. */
  E.LUCK = { ask: 3, dare: 2, call: 6, miss: 2, think: 1.6, bugs: 2, beat: 0.9, levels: [ { c: 'vet', goal: 25, bug: 0.24, stop: 8 }, { c: 'pizza', goal: 28, bug: 0.26, stop: 9, dbl: 0.08 }, { c: 'arcade', goal: 30, bug: 0.28, stop: 10, fix: 0.1 }, { c: 'stable', goal: 32, bug: 0.28, stop: 11, dbl: 0.07, steal: 0.05 }, { c: 'band', goal: 36, bug: 0.3, stop: 12, dbl: 0.09, fix: 0.08, steal: 0.06 }, { c: 'cat', goal: 36, bug: 0.26, stop: 12, dbl: 0.08, steal: 0.05, swap: 0.09 } ] };
  E.luckNew = function () { return { n: 0, me: 0, co: 0, pot: 0, bg: 0, up: [], who: 1, ask: E.LUCK.ask, dare: E.LUCK.dare, see: 0, t: 0, last: '' }; };
  E.luckCard = function (seed, lv, n) { var L = E.LUCK.levels[lv], r = sub(seed, 'luck' + lv, n)(), x = L.bug; if (r < x) return 'bug'; if (L.dbl && r < (x += L.dbl)) return 'dbl'; if (L.fix && r < (x += L.fix)) return 'fix'; if (L.steal && r < (x += L.steal)) return 'steal'; if (L.swap && r < (x += L.swap)) return 'swap'; r = sub(seed, 'luckv' + lv, n)(); return [Math.floor(r * 4), 1 + Math.floor(sub(seed, 'luckp' + lv, n)() * 4)]; };
  function luckPass(U) { U.pot = 0; U.bg = 0; U.up = []; U.who = 3 - U.who; U.see = 0; U.dd = 0; U.cl = 0; }
  /* her dare: he must turn one more. If he crashes on a dare turn, his whole pile is hers. */
  E.luckDare = function (U) { if (!U.dare || U.who !== 2 || !U.up.length) return false; U.dare--; U.dd = 1; return true; };
  /* her call, once in each of his turns: a bug next? Right = his pile is hers and his turn ends. Wrong = two of her points go to him. */
  E.luckCall = function (U) { if (U.who !== 2 || U.cl || U.dd || !U.pot) return false; U.cl = 1; return true; };
  E.luckCallNow = function (U) { return U.who === 2 && !U.cl && !U.dd && U.pot >= E.LUCK.call; };
  E.luckDareNow = function (U) { return U.dare > 0 && U.who === 2 && U.bg === 1 && U.pot >= 5; };
  E.luckFlip = function (U, seed, lv) { var c = E.luckCard(seed, lv, U.n), k = U.who === 1 ? 'co' : 'me', s; U.n++; U.see = 0; U.up.push(c); if (k === 'me' && U.cl === 1) { U.cl = 2; if (c === 'bug') { U.won = U.pot; U.me += U.pot; U.pot = 0; U.last = 'called'; return 'crash'; } s = Math.min(E.LUCK.miss, U.me); U.me -= s; U.co += s; U.wc = U.n; } if (c === 'bug') { U.bg++; if (U.bg >= E.LUCK.bugs) { U.last = 'crash'; if (U.who === 2 && U.dd) { U.last = 'dcrash'; U.me += U.pot; } U.won = U.pot; U.pot = 0; return 'crash'; } return U.last = 'bug'; } if (c === 'dbl') { U.pot *= 2; return U.last = 'dbl'; } if (c === 'fix') { U.bg = Math.max(0, U.bg - 1); return U.last = 'fix'; } if (c === 'steal') { s = Math.min(3, U[k]); U[k] -= s; U.pot += s; return U.last = 'steal'; } if (c === 'swap') { s = U.me; U.me = U.co; U.co = s; return U.last = 'swap'; } U.pot += c[1]; return U.last = 'part'; };
  E.luckBank = function (U) { U[U.who === 1 ? 'me' : 'co'] += U.pot; U.last = 'bank'; };
  E.luckPass = luckPass;
  E.luckAsk = function (U) { if (!U.ask || U.see) return false; U.ask--; U.see = 1; return true; };
  E.luckOver = function (U, lv) { var g = E.LUCK.levels[lv].goal; return U.me >= g || U.co >= g; };
  /* Glint stops at his number, but keeps going when she is nearly home; he never asks a user */
  E.luckGlint = function (U, lv) { var L = E.LUCK.levels[lv]; if (U.co + U.pot >= L.goal) return 'bank'; if (U.me >= L.goal - 6) return U.pot >= L.stop + 6 && U.bg ? 'bank' : 'flip'; return U.pot >= (U.bg ? L.stop - 2 : L.stop + 4) ? 'bank' : 'flip'; };
  E.luckNext = function (U, seed, lv) { var L = E.LUCK.levels[lv], c = E.luckCard(seed, lv, U.n); if (U.me + U.pot >= L.goal) return 'bank'; if (U.see) return (c === 'bug' && U.bg) || (c === 'swap' && U.me > U.co && U.pot) ? 'bank' : 'flip'; if (!U.bg) return 'flip'; var far = L.goal >= 34; if (U.ask && U.pot >= (far ? 11 : 5)) return 'ask'; return U.pot >= (far ? 13 : 6) ? 'bank' : 'flip'; };
  E.luckRun = function (seed, lv, pol) { var U = E.luckNew(), m, n = 0, x; while (!E.luckOver(U, lv) && n++ < 900) { m = U.who === 2 ? E.luckGlint(U, lv) : pol(U, seed, lv); if (m === 'bank' && pol === E.luckNext && E.luckDareNow(U)) { E.luckDare(U); m = 'flip'; } if (m === 'flip' && pol === E.luckNext && E.luckCallNow(U)) E.luckCall(U); if (m === 'ask') { E.luckAsk(U); continue; } if (m === 'bank') { E.luckBank(U); if (!E.luckOver(U, lv)) luckPass(U); } else { x = E.luckFlip(U, seed, lv); if (x === 'crash') luckPass(U); } } return { win: U.me >= E.LUCK.levels[lv].goal, me: U.me, co: U.co, n: n }; };

  /* THE LONG QUEUE: she leads a line of users round the hall. Only people whose need matches her card may join. Glint takes anybody. Walk into the other line and half of yours run off. */
  E.LINE = { w: 20, h: 7, secs: 50, swap: 3, levels: [ { c: 'comic', k: 2, step: 0.3, on: 7, wild: 0.6 }, { c: 'craft', k: 3, step: 0.27, on: 7, wild: 0.5, star: 1 }, { c: 'game', k: 3, step: 0.29, on: 8, wild: 0.55, wall: 4 }, { c: 'food', k: 4, step: 0.29, on: 9, wild: 0.6, wall: 3, van: 1 }, { c: 'gala', k: 4, step: 0.27, on: 10, wild: 0.55, wall: 3, van: 1, star: 1 }, { c: 'ski', k: 4, step: 0.28, on: 11, wild: 0.5, wall: 4, star: 1, swap: 1 } ] };
  var DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  E.lineNew = function (seed, lv) { var L = E.LINE.levels[lv], i, D = { t: 0, a: 0, n: 0, d: 'right', q: '', e: 'left', m: [[3, 3], [2, 3], [1, 3]], o: [[16, 3], [17, 3], [18, 3]], p: [], w: [], need: Math.floor(sub(seed, 'ln', 0)() * L.k), got: 0, last: '', best: 3, z: 0, y: 0 }; for (i = 0; i < (L.wall || 0); i++) { D.w.push([5 + Math.floor(sub(seed, 'lwx', i)() * 10), [0, 1, 5, 6][Math.floor(sub(seed, 'lwy', i)() * 4)]]); } while (D.p.length < L.on) lineAdd(D, seed, lv); return D; };
  function has(a, x, y) { return a.some(function (q) { return q[0] === x && q[1] === y; }); }
  function lineAdd(D, seed, lv) { var L = E.LINE.levels[lv], C = E.LINE, x, y, g = 0, r, n; do { r = sub(seed, 'lp', D.n++); x = Math.floor(r() * C.w); y = Math.floor(r() * C.h); } while (g++ < 60 && (has(D.p, x, y) || has(D.m, x, y) || has(D.o, x, y) || has(D.w, x, y))); n = D.p.filter(function (q) { return q[2] === D.need; }).length < 2 ? D.need : Math.floor(r() * L.k); D.p.push([x, y, n, D.n]); }
  E.lineTurn = function (D, d) { var v = DIR[d], c = DIR[D.d]; if (!v || (v[0] === -c[0] && v[1] === -c[1])) return false; D.q = d; return true; };
  function ahead(C, h, d) { return [(h[0] + DIR[d][0] + C.w) % C.w, (h[1] + DIR[d][1] + C.h) % C.h]; }
  function dist(C, a, b) { var x = Math.abs(a[0] - b[0]), y = Math.abs(a[1] - b[1]); return Math.min(x, C.w - x) + Math.min(y, C.h - y); }
  function steer(D, who, want, bad) { var C = E.LINE, me = who === 1 ? D.m : D.o, d = who === 1 ? D.d : D.e, best = null; ['up', 'right', 'down', 'left'].forEach(function (k) { var v = DIR[k], c = DIR[d], a, s; if (v[0] === -c[0] && v[1] === -c[1]) return; a = ahead(C, me[0], k); s = 40; D.p.forEach(function (p) { if (want(p)) s = Math.min(s, dist(C, a, p)); else if (bad && p[0] === a[0] && p[1] === a[1]) s += 30; }); if (has(who === 1 ? D.o : D.m, a[0], a[1]) || has(D.w, a[0], a[1])) s += 100; if (k === d) s -= 0.1; if (!best || s < best[1]) best = [k, s]; }); return best[0]; }
  E.lineStep = function (D, seed, lv, dt) { var C = E.LINE, L = C.levels[lv], ev = [], h, i, cut; D.t += dt; D.a += dt; if (D.a < L.step) return ev; D.a -= L.step; D.z = Math.max(0, D.z - 1); D.y = Math.max(0, D.y - 1); ev.push('step');
    if (L.star && !D.st && D.t > (D.sn || 0)) { var sr = sub(seed, 'star', Math.floor(D.t)); D.st = [4 + Math.floor(sr() * 12), 1 + Math.floor(sr() * 5)]; D.sn = D.t + 11; if (has(D.w, D.st[0], D.st[1])) D.st = null; }
    if (L.van) { D.vn = (D.vn || 0) + 1; D.v = [10 - (D.vn >> 1) % 34 + 14, D.vn % 136 < 68 ? 2 : 4]; [D.m, D.o].forEach(function (l, i3) { if (!(i3 ? D.y : D.z) && l.some(function (q) { return q[1] === D.v[1] && (q[0] === D.v[0] || q[0] === D.v[0] + 1); })) { lose(l, i3 ? 'gvan' : 'van'); D.last = i3 ? 'gvan' : 'van'; if (i3) D.y = 8; else D.z = 8; } }); }
    if (D.fz > 0) D.fz--; if (D.q) { D.d = D.q; D.q = ''; } if (!D.y) D.e = sub(seed, 'lg', Math.floor(D.t * 10))() < L.wild ? D.e : steer(D, 2, function () { return true; });
    function lose(l, k) { cut = Math.floor(l.length / 2); while (cut-- > 0 && l.length > 1) { i = l.pop(); if (D.p.length < 14 && !has(D.p, i[0], i[1])) D.p.push([i[0], i[1], (i[0] + i[1]) % L.k, D.n++]); } ev.push(k); }
    h = ahead(C, D.m[0], D.d); if (!D.z && (has(D.o, h[0], h[1]) || has(D.w, h[0], h[1]))) { lose(D.m, 'crash'); D.last = 'crash'; D.z = 8; }
    D.m.unshift(h); i = D.p.findIndex(function (p) { return p[0] === h[0] && p[1] === h[1]; }); if (i >= 0) { if (D.p[i][2] === D.need) { D.p.splice(i, 1); D.got++; D.best = Math.max(D.best, D.m.length); D.last = 'join'; ev.push('join'); if (D.got % (L.swap || C.swap) === 0) { D.need = (D.need + 1 + Math.floor(sub(seed, 'ls', D.got)() * (L.k - 1))) % L.k; D.last = 'swap'; ev.push('swap'); } } else { D.p.splice(i, 1); D.m.pop(); if (D.m.length > 1) D.m.pop(); D.last = 'wrong'; ev.push('wrong'); } } else D.m.pop();
    if (D.st && h[0] === D.st[0] && h[1] === D.st[1]) { D.st = null; D.sn = D.t + 9; D.fz = 13; D.last = 'star'; ev.push('star'); }
    if (!D.fz) { h = ahead(C, D.o[0], D.e); if (!D.y && (has(D.m, h[0], h[1]) || has(D.w, h[0], h[1]))) { lose(D.o, 'gcrash'); D.last = 'gcrash'; D.y = 8; } D.o.unshift(h); i = D.p.findIndex(function (p) { return p[0] === h[0] && p[1] === h[1]; }); if (i >= 0) { D.p.splice(i, 1); ev.push('his'); D.hg = (D.hg || 0) + 1; if (D.hg % 5 > 1) D.o.pop(); } else D.o.pop(); }
    while (D.p.length < L.on || D.p.filter(function (q) { return q[2] === D.need; }).length < 2) lineAdd(D, seed, lv); return ev; };
  E.lineOver = function (D) { return D.t >= E.LINE.secs; }; E.lineWin = function (D) { return D.m.length > D.o.length && D.got > 2; };
  E.lineNext = function (D) { return steer(D, 1, function (p) { return p[2] === D.need; }, 1); };
  E.lineGoal = function (D) { var C = E.LINE, a = ahead(C, D.m[0], E.lineNext(D)), b = null, s = 99; D.p.forEach(function (p) { var k = dist(C, a, p); if (p[2] === D.need && k < s) { s = k; b = p; } }); return b || D.p[0]; };
  E.lineLevel = function (D) { var h = D.m[0], p = E.lineGoal(D); return D.d === 'left' || D.d === 'right' ? p[1] === h[1] : p[0] === h[0]; };
  E.lineRun = function (seed, lv, every, pol) { var D = E.lineNew(seed, lv), n = 0; while (!E.lineOver(D)) { E.lineStep(D, seed, lv, 0.05); n += 0.05; if (n >= every) { n = 0; if (pol === 'good') E.lineTurn(D, E.lineNext(D)); if (pol === 'random') E.lineTurn(D, ['up', 'down', 'left', 'right'][Math.floor(sub(seed, 'lr', Math.floor(D.t * 20))() * 4)]); } } return { win: E.lineWin(D), me: D.m.length, co: D.o.length }; };

  /* MORE TO TRY: nine games, three discs each. bronze = finish one go · silver = win · gold = a best score */
  E.DISCN = 3; E.XIDS = ['door', 'drop', 'stack', 'face', 'luck', 'line', 'week', 'rush', 'why'];
  E.GOLD = { door: 6, drop: 6, stack: 6, face: 6, luck: 6, line: 6, week: 9, rush: 14, why: 38 };
  E.SILVER = {};
  E.discSet = function (xid, x) { x = x || {}; return [(x.played || 0) >= 1, !!x.won, (x.best || 0) >= E.GOLD[xid]]; };
  E.discs = function (xid, x) { return E.discSet(xid, x).filter(Boolean).length; };
  E.discNext = function (xid, x) { var d = E.discSet(xid, x); return !d[0] ? 0 : !d[1] ? 1 : !d[2] ? 2 : -1; };

  g.ClientEngine = E; if (typeof module !== 'undefined') module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
