/* Pupil models for the gates and the hour sums. No page: they play the engine's rules directly. */
const path = require('path');
const E = require(path.resolve(__dirname, '..', '..', '..', 'platform', 'assets', 'quest', 'hour', 'engine.js'));
const P = E.people();
const S = {};
S.clicks = q => E.bSeq({ q }).length + 1;                       // chips to build it, plus Run
/* a race: think, then so many seconds a chip; `slips` wrong runs cost a rebuild each */
S.race = (mode, seed, m) => { const R = E.RACE[mode], sc = []; for (let i = 0; i < R.n; i++) { const o = E.raceOrder(mode, seed, i), r = E.sub(seed, 'sim' + mode, i);
    let t = m.think + S.clicks(o.q) * m.per; if (o.hide) t += m.think * 1.2 + (r() < 0.5 ? 2 * m.per + 1.5 + (R.pen || 0) : 0); if (r() < m.slip) t += m.think / 2 + S.clicks(o.q) * m.per + (R.pen || 0); sc.push(E.raceScore(o, t)); }
  return { scores: sc, won: E.raceWon(mode, sc), total: sc.reduce((a, b) => a + b, 0) }; };
/* stay dry: reads, then one click a changed fact. m.miss = chance she reads the query wrongly and stays put */
S.dry = (seed, m, storm) => { const D = storm ? E.DRY.storm : E.DRY; let tk = Object.assign({}, E.DRY.start), lives = E.DRY.lives, pts = 0, i = 0, worst = 0;
  for (; i < D.n && lives > 0; i++) { const R = E.dryRound(seed, i, tk, storm), r = E.sub(seed, 'simdry', i), fix = E.dryFix(R.cs, tk), n = fix ? E.diff(fix, tk).length : 9; worst = Math.max(worst, n);
    const t = m.read * R.cs.length + n * m.per; let now = tk; if (fix && t <= R.secs && r() >= m.miss) now = fix;
    const j = E.dryJudge(R.cs, now, R.secs - t); if (j.ok) { pts += j.pts; tk = now; } else lives--; }
  return { won: E.dryWon(lives, i, storm), pts, lives, rounds: i, worst }; };
/* tent players */
S.tentCareful = Sx => { const me = Sx.pl[0], co = Sx.pl[1]; if (co.stuck && me.n > co.n) return -1; let best = -1, to = me.n;
  Sx.signs.forEach((s, i) => { if (s.by >= 0) return; const sameField = me.row.every(k => k.f === s.c.f && k.op === '=' && s.c.op === '=' && !k.not && !s.c.not), sure = sameField ? me.n + s.n : me.n + s.n;   // she only trusts a full fit
    if (sure <= Sx.cap && sure > to) { to = sure; best = i; } });
  if (best < 0 && co.stuck && me.n <= co.n) { Sx.signs.forEach((s, i) => { if (s.by < 0 && (best < 0 || s.n < Sx.signs[best].n)) best = i; }); }
  return best; };
S.tentGreedy = Sx => { const me = Sx.pl[0]; if (Sx.cap - me.n <= 3) return -1; let best = -1; Sx.signs.forEach((s, i) => { if (s.by < 0 && (best < 0 || s.n > Sx.signs[best].n)) best = i; }); return best; };
S.tentHint = Sx => E.tentHint(Sx);
S.tent = (seed, player, big) => { const w = [0, 0]; let round = 0, busts = 0, rounds = 0, best = 0, moves = 0;
  for (;;) { const log = []; let Sx = E.tentState(seed, round, log, big), guard = 0;
    while (!Sx.over && guard++ < 40) { log.push([Sx.turn, Sx.turn ? E.tentCo(Sx) : player(Sx)]); Sx = E.tentState(seed, round, log, big); }
    if (!Sx.over) return { stuck: true }; moves += log.length; rounds++; if (Sx.pl[1].bust) busts++; if (Sx.win === 0) { w[0]++; best = Math.max(best, Sx.pl[0].n); } else if (Sx.win === 1) w[1]++;
    round++; const m = E.tentMatch(w, round, big); if (m.over) return { won: m.won, w, rounds, busts, best, moves }; } };
/* lantern players: (state, r, shushLeft) → log entry */
S.duelCareful = (Sx, r, sh) => { const h = E.duelHint(Sx), e = h.name != null ? { n: h.name } : { q: h.q }; if (sh > 0 && Sx.co.length <= 6) e.s = 1; return e; };
S.duelSloppy = (Sx, r, sh) => { let e; if (Sx.me.length <= 2) e = { n: Sx.me[Math.floor(r() * Sx.me.length)] }; else { const pool = E.duelPool(); e = { q: [[pool[Math.floor(r() * pool.length)]]] }; } if (sh > 0) e.s = 1; return e; };
S.duelNamer = (Sx, r) => ({ n: Sx.me[Math.floor(r() * Sx.me.length)] });
S.duel = (seed, player, tokens, lvl) => { const log = [], r = E.sub(seed, 'simduel'); let Sx = E.duelState(seed, log, lvl), sh = tokens, g = 0;
  while (!Sx.over && g++ < 60) { const e = player(Sx, r, sh); if (e.s) sh--; log.push(e); Sx = E.duelState(seed, log, lvl); }
  return { won: Sx.won === 0, turns: Sx.turns, score: E.duelScore(Sx), asks: log.filter(e => e.q).length, over: Sx.over, log }; };
/* quick-fire: p = chance she is right; slow = chance the clock beats her */
S.quick = (kind, seed, p, slow) => { const Q = E.QUICK, r = E.sub(seed, 'simq' + kind); let lives = Q.lives, pts = 0, s = 0, i = 0;
  for (; i < Q.n && lives > 0; i++) { if (r() < p && r() >= (slow || 0)) { s++; pts += E.quickPts(s); } else { s = 0; lives--; } }
  const co = E.quickCoPts(kind, seed, Q.n); return { pts, co, done: lives > 0, won: lives > 0 && pts > co }; };
S.duelMid = (Sx, r, sh) => { let e; if (Sx.me.length <= 2) e = { n: Sx.me[Math.floor(r() * Sx.me.length)] }; else { const x = E.duelRank(Sx).filter(o => E.size(o.q) === 1 && o.q[0][0].op !== 'BETWEEN'); e = x.length ? { q: x[Math.min(x.length - 1, Math.floor(r() * 3))].q } : { n: Sx.me[0] }; } if (sh > 0 && Sx.co.length <= 8) e.s = 1; return e; };
S.tentThinker = Sx => { const me = Sx.pl[0], co = Sx.pl[1]; if (co.stuck && me.n > co.n) return -1; let best = -1, to = me.n;
  Sx.signs.forEach((s, i) => { if (s.by >= 0) return; const same = me.row.length && me.row.every(k => k.f === s.c.f), est = !me.row.length || same ? me.n + s.n : me.n + Math.round(s.n * (1 - me.n / 80)) + 2; if (est <= Sx.cap && est > to) { to = est; best = i; } });
  if (best < 0 && co.stuck && me.n <= co.n) Sx.signs.forEach((s, i) => { if (s.by < 0 && (best < 0 || s.n < Sx.signs[best].n)) best = i; });
  return best; };
/* the pupils: seconds to think, seconds a click, chance of a slip */
S.M = { race: { fast: { think: 2, per: 1, slip: 0 }, careful: { think: 3.5, per: 1.4, slip: 0.08 }, mid: { think: 5, per: 1.9, slip: 0.2 }, slow: { think: 6, per: 2.4, slip: 0.35 }, idle: { think: 99, per: 9, slip: 1 } },
  think: { mega: 1, crack: 3, fix: 1.3, spot: 2 },
  dry: { fast: { read: 1.5, per: 0.8, miss: 0 }, careful: { read: 2.5, per: 1.2, miss: 0.05 }, mid: { read: 3.3, per: 1.5, miss: 0.12 }, sloppy: { read: 4.5, per: 1.8, miss: 0.25 }, idle: { read: 99, per: 9, miss: 1 } } };
S.raceAs = (mode, seed, who) => { const m = Object.assign({}, S.M.race[who]); m.think *= S.M.think[mode]; return S.race(mode, seed, m); };
S.seeds = n => Array.from({ length: n }, (_, i) => E.seedOf('p' + i, 'sim', 0));
S.pct = (seeds, fn) => Math.round(100 * seeds.filter(fn).length / seeds.length);
S.median = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
S.share = (n, fn) => { let k = 0; for (let i = 0; i < n; i++) if (fn(E.seedOf('p' + i, 'sim', 0), i)) k++; return Math.round(100 * k / n); };
/* Water fight. best: the best two-part query every round. careful: finds it 6 times in 10, else her best one-part. weak: one of the five best one-part queries. */
S.fight = (seed, w) => { const F = E.FIGHT, r = E.sub(seed, 'simf' + w); let me = 0, co = 0;
  for (let i = 0; i < F.n; i++) { const R = E.fightRound(seed, i), ones = E.fightOnes().map(q => E.fightNet(q, R.me, R.co).net).sort((a, b) => b - a);
    const net = w === 'idle' ? 0 : w === 'fast' ? R.bestNet : w === 'careful' ? (r() < 0.6 ? R.bestNet : ones[0]) : ones[Math.floor(r() * 5)];
    me += Math.max(0, net); co += Math.max(0, R.coNet); }
  return { pts: me, co, won: me > co }; };
/* Bullseye. best: the exact query first time. careful: plans from the ticket counts (a count she can add up exactly first, then two guesses across fields, judged as if the fields were independent).
   weak: one of the four nearest one-part queries, one shot. */
S.bullKnown = null;
S.bull = (seed, w, coList) => { const B = E.BULL, r = E.sub(seed, 'simb' + w), cnt = q => E.count(q, P); let me = 0, co = 0;
  const ones = E.fightOnes(), twos = E.fightTwos();
  if (!S.bullKnown) { S.bullKnown = ones.concat(twos.filter(q => q.length === 1 && q[0].length === 2 && q[0][0].f === q[0][1].f && q[0][0].op === '=' && q[0][1].op === '=')).map(q => ({ q, n: cnt(q) }));
    S.bullGuess = twos.filter(q => q.length === 2 ? q[0][0].f !== q[1][0].f : q[0][0].f !== q[0][1].f).map(q => { const a = cnt([[q.length === 2 ? q[0][0] : q[0][0]]]), b = cnt([[q.length === 2 ? q[1][0] : q[0][1]]]); return { q, n: cnt(q), est: q.length === 2 ? a * b / E.N : a + b - a * b / E.N }; }); }
  for (let i = 0; i < B.n; i++) { const R = E.bullRound(seed, i); let miss = null;
    if (w === 'fast') miss = 0;
    else if (w === 'slow') miss = ones.map(q => Math.abs(cnt(q) - R.n)).sort((a, b) => a - b)[Math.floor(r() * 4)];
    else if (w === 'careful') { const k = S.bullKnown.slice().sort((a, b) => Math.abs(a.n - R.n) - Math.abs(b.n - R.n)); miss = Math.abs(k[r() < 0.8 ? 0 : 1].n - R.n);
      let pool = S.bullGuess.slice().sort((a, b) => Math.abs(a.est - R.n) - Math.abs(b.est - R.n));
      for (let s = 1; s < B.shots && miss > 0; s++) { if (r() < 0.25) break; const g = pool[Math.floor(r() * 3)]; miss = Math.min(miss, Math.abs(g.n - R.n)); pool = pool.filter(x => x !== g); } }
    const cm = coList ? coList[Math.floor(E.sub(seed, 'simbc', i)() * coList.length)] : R.coMiss;
    me += miss == null ? 0 : E.bullPts(miss); co += E.bullPts(cm); }
  return { pts: me, co, won: me > co }; };
S.E = E; S.P = P;
module.exports = S;
