// Client Files (j3-10): the gates. Run: node tools/gates.js   Every gate has a control that must fail.
const fs = require('fs'), path = require('path');
const E = require('../../../platform/assets/client/hour/engine.js');
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'client', 'hour'), KIT = path.join(__dirname, '..');
// Run whole, the gates are split into parts that run side by side (GPART names one part); the results are joined in order. The checks and the number of seeds are the same.
const GAMES = ['door', 'drop', 'stack', 'face', 'luck', 'line'], PART = process.env.GPART || '';
if (!PART && !process.env.GONE) {
  const cp = require('child_process'), parts = ['C1,C2,C3,C4,C5,C6', 'C7', 'C8', 'C10,C11,W'].concat(GAMES.filter(g => g !== 'drop').map(g => 'C9:' + g), ['C9:drop:0', 'C9:drop:1', 'C9:drop:2', 'C9:drop:3', 'C9:drop:4', 'C9b']), res = []; let next = 0, left = parts.length;
  const go = () => { if (next >= parts.length) return; const i = next++; cp.execFile(process.execPath, [__filename], { env: Object.assign({}, process.env, { GPART: parts[i] }), maxBuffer: 1 << 26 }, (err, so, se) => { const t = so.trim(); res[i] = [t || 'FAIL ' + parts[i] + ' printed nothing ' + se.slice(0, 600), !err && !!t]; if (--left) go(); else { console.log(res.map(r => r[0]).join('\n')); const ok = res.every(r => r[1]); console.log(ok ? 'ALL GATES PASS' : 'SOME GATES FAIL'); process.exitCode = ok ? 0 : 1; } }); };
  for (let k = 0; k < 4; k++) go(); return;
}
const on = c => !PART || PART.split(',').some(p => p.split(':')[0] === c || (c === 'C9' && p === 'C9b')), GAME = (PART.match(/C9:(\w+)/) || [])[1], ONE = (PART.match(/C9:\w+:(\d)/) || [])[1];
const out = []; let all = true;
const gate = (name, faults, ctl, note) => { const ok = !faults.length, c = ctl.length > 0; out.push((ok && c ? 'PASS ' : 'FAIL ') + name + ' · ' + (ok ? note : faults.slice(0, 10).join(' | ')) + (c ? '' : ' · CONTROL DID NOT FAIL')); all = all && ok && c; };
const SD = []; for (let i = 1; i <= 400; i++) SD.push(E.seedOf('pupil' + i + '@x', 'gate', 0));
const pct = f => Math.round(100 * SD.filter(f).length / SD.length), avg = f => +(SD.map(f).reduce((a, b) => a + b, 0) / SD.length).toFixed(2);
const band = (f, name, v, lo, hi) => { if (v < lo || v > hi) f.push(name + ' ' + v + ' (wanted ' + lo + ' to ' + hi + ')'); return name + ' ' + v; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const STORIES = []; E.WHO.forEach(who => E.WANT.forEach(want => E.WHY.forEach(why => STORIES.push({ who, want, why }))));

// C1 the shell files are the kit's, byte for byte
if (on('C1')) { const chk = files => files.filter(([a, b]) => !fs.readFileSync(a).equals(fs.readFileSync(b))).map(x => path.basename(x[0]) + ' differs');
  gate('C1 shell copies', chk(['shell.css', 'shell.js', 'sound.js'].map(n => [path.join(HOUR, n), path.join(KIT, n)])), chk([[path.join(HOUR, 'engine.js'), path.join(KIT, 'shell.js')]]), 'shell.css, shell.js and sound.js match the kit'); }

// C2 the ten members: the same for every pupil; four have no smartphone; every real thing has users; no fad has any
if (on('C2')) { const chk = M => { const f = []; if (M.length !== 10) f.push(M.length + ' members'); if (M.filter(m => !m.phone).length !== 4) f.push('no smartphone: ' + M.filter(m => !m.phone).length);
    M.forEach((m, i) => { if (m.id !== i) f.push('id ' + i); if (!m.needs.length) f.push('member ' + i + ' needs nothing'); if (!m.needs.some(n => E.featsFor(m, n).length)) f.push('member ' + i + ' can never be helped'); m.needs.forEach(n => { if (E.NEEDS.indexOf(n) < 0) f.push('need ' + n); }); });
    const W = { nightTxt: 6, awayTxt: 3, table: 3, subs: 2, nightApp: 3, awayApp: 1 }; Object.keys(W).forEach(k => { const n = M.filter(m => E.serves(k, m)).length; if (n !== W[k]) f.push(k + ' has ' + n + ' users'); });
    E.FAD.forEach(k => { if (M.some(m => E.serves(k, m))) f.push('fad ' + k + ' has a user'); });
    if (M.filter(m => E.REAL.some(k => E.serves(k, m))).length !== M.length) f.push('all six real things do not reach everyone');
    if (M.filter(m => ['nightApp', 'awayApp', 'table', 'subs'].some(k => E.serves(k, m))).length !== 6) f.push('apps alone should reach six');
    return f; };
  gate('C2 the ten members', chk(E.M), chk(E.M.slice(1)), '10 members, 4 with no smartphone · text about club night 6, text about away match 3, league table 3, subs 2, club night screen 3, away match screen 1 · apps alone reach 6 · no fad has a user'); }

// C3 the story judge: of every card that can be made, six are sound, each maps to one thing, each fault is named
if (on('C3')) { const chk = built => { const f = [], ok = STORIES.filter(s => built(s).ok), n = {};
    if (ok.length !== 6) f.push(ok.length + ' sound cards'); if (!eq(ok.map(s => E.storyFeat(s)).sort(), E.REAL.slice().sort())) f.push('sound cards do not match the six real things');
    STORIES.forEach(s => { const b = built(s); if (!b.ok) n[b.fault] = (n[b.fault] || 0) + 1; if (b.ok && (s.who === 'studio' || !E.REASON[s.want] || s.why !== E.REASON[s.want])) f.push('wrongly sound: ' + JSON.stringify(s)); });
    ['builder', 'never', 'want', 'wrongreason', 'notext'].forEach(k => { if (!n[k]) f.push('no card has the fault ' + k); });
    E.REAL.forEach(k => { if (E.storyFeat(E.featStory(k)) !== k) f.push('round trip ' + k); });
    E.M.forEach(m => E.askable(m).forEach(need => { const s = E.orderStory(m, need); if (!E.orderOk(s, m, need)) f.push('own story fails for member ' + m.id); if (STORIES.filter(x => E.orderOk(x, m, need)).length < 1) f.push('no card answers member ' + m.id); if (!m.phone && E.orderOk({ who: 'member', want: need, why: E.REASON[need] }, m, need)) f.push('an app card passes for member ' + m.id + ' with no smartphone'); }));
    if (E.MODEL.some(s => !built(s).ok) || E.cost1(E.MODEL[0]) + E.cost1(E.MODEL[1]) + E.cost1(E.MODEL[2]) > E.BUDGET) f.push('the model set');
    chk.n = n; return f; };
  const f = chk(E.built), n3 = chk.n; gate('C3 story judge', f, chk(s => ({ ok: true, via: 'app', need: s.want })), STORIES.length + ' cards: 6 sound · faults: ' + Object.keys(n3).map(k => k + ' ' + n3[k]).join(', ') + ' · a no-smartphone member is never answered by an app card'); }

// C4 grab three: no two notes share a place; careful clicks beat Glint; Gerry's loud ideas lose
if (on('C4')) { const chk = deckOf => { const f = [], wise = (d, t, got) => E.grabWise(d, t, got), loud = (d, t) => E.grabUp(d, t).filter(n => n.big)[0], first = (d, t) => E.grabUp(d, t)[0];
    const run = (s, pol) => { const deck = deckOf(s), got = []; for (let t = 0; t < E.G3.secs && got.length < 3; t = +(t + 0.25).toFixed(2)) { const n = pol(deck, t, got); if (n && got.indexOf(n.k) < 0) got.push(n.k); } return E.users(got); };
    SD.forEach(s => { const d = deckOf(s); for (let t = 0; t < E.G3.secs; t += 0.1) { const up = E.grabUp(d, t), sl = up.map(n => n.slot); if (new Set(sl).size !== sl.length) { f.push('two notes in one place at ' + t.toFixed(1)); break; } } if (!eq(d, deckOf(s))) f.push('deck changes'); E.FAD.forEach(k => { if (!d.some(n => n.k === k && n.big)) f.push('missing ' + k); }); if (d.some(n => !n.big && !E.F[n.k])) f.push('a quick note is a fad'); if (d.some(n => n.big && E.F[n.k])) f.push('a big note is real'); });
    const g = E.users(E.G3.glint); chk.note = [band(f, 'careful beats Glint %', pct(s => run(s, wise) > g), 100, 100), band(f, 'careful average', avg(s => run(s, wise)), 8.5, 10), band(f, 'loud ideas win %', pct(s => run(s, loud) > g), 0, 0), band(f, 'first three notes win %', pct(s => run(s, first) > g), 0, 45), 'Glint ' + g].join(' · ');
    if (deckOf === E.grabDeck) { const mixRun = (s, pol) => { const deck = E.grabDeck(s, 1), got = []; for (let t = 0; t < E.G3.secs && got.length < 3; t = +(t + 0.25).toFixed(2)) { const n = pol(deck, t, got); if (n && got.indexOf(n.k) < 0) got.push(n.k); } return E.users(got); }, small = (d, t) => E.grabUp(d, t).filter(n => !n.big)[0];
      SD.forEach(s => { const d = E.grabDeck(s, 1), b = d.filter(n => n.big); if (!b.some(n => E.F[n.k]) || !d.some(n => !n.big && !E.F[n.k])) f.push('mixed deck: size still tells'); if (d.length !== 20) f.push('mixed deck size'); for (let t = 0; t < E.G3.secs; t += 0.1) { const sl = E.grabUp(d, t).map(n => n.slot); if (new Set(sl).size !== sl.length) { f.push('mixed: two notes in one place'); break; } } });
      chk.note += ' ·· mixed sizes: ' + [band(f, 'careful beats Glint %', pct(s => mixRun(s, wise) > g), 100, 100), band(f, 'careful average', avg(s => mixRun(s, wise)), 8.5, 10), band(f, 'small notes only win %', pct(s => mixRun(s, small) > g), 30, 75), band(f, 'big notes only win %', pct(s => mixRun(s, loud) > g), 30, 75)].join(' · '); }
    return f; };
  const f = chk(E.grabDeck), note = chk.note; gate('C4 grab three', f, chk(s => E.grabDeck(s).filter(n => n.big)), note); }

// C5 the wishlist: every deal can be won; careful bidding wins; never bidding, chasing Gerry's ideas and never dropping out lose
if (on('C5')) { const smart = (k, i, o) => { const add = E.users(o.mine.concat([k])) - E.users(o.mine); return add >= 2 ? Math.min(o.me, add >= 3 ? 110 : 80) : 0; };
  const chk = run => { const f = []; SD.forEach(s => { const lots = E.auLots(s), lim = E.auLimits(s, lots); if (lots.length !== E.AU.lots || lots.filter(k => !E.F[k]).length !== 2 || lots.indexOf('awayApp') < 0 || new Set(lots).size !== lots.length) f.push('lots ' + lots.join(',')); if (lim.some(v => v < 40 || v > 130 || v % 10)) f.push('limits ' + lim.join(',')); if (!E.auCan(s)) f.push('a deal nobody can win'); const r = run(s, smart); if (r.left < 0 || r.hisLeft < 0) f.push('money below zero'); });
    chk.note = [band(f, 'careful wins %', pct(s => run(s, smart).win), 78, 100), band(f, 'never bids wins %', pct(s => run(s, () => 0).win), 0, 0), band(f, 'chases Gerry wins %', pct(s => run(s, k => E.F[k] ? 0 : 999).win), 0, 0), band(f, 'never drops out wins %', pct(s => run(s, () => 999).win), 10, 45), band(f, 'flat bids win %', pct(s => run(s, () => 60).win), 30, 65)].join(' · '); return f; };
  const f = chk(E.auRun), note = chk.note; gate('C5 the wishlist', f, chk((s, pol) => E.auRun(s, (k, i, o) => pol(k, i, o) ? 0 : 999)), note + ' · every one of 400 deals can be won'); }

// C6 hold on, the desk race: every clash is a true pair, no silly note clashes, the smartphone clash and the car park note always come in round one; quick and steady play win round one, doing nothing or pressing one button all the time loses
if (on('C6')) { const only = w => R => { const i = R.d.findIndex(x => x); return i < 0 ? null : [w, i]; };
  const chk = D0 => { const f = []; [0, 1].forEach(rd => { SD.forEach(s => { const D = D0(s, rd), n = {}; if (D.stream.length < 24) f.push('the notes run out'); if (new Set(D.stream.slice(0, 20)).size !== 20) f.push('a note is dealt twice in the first twenty');
        D.stream.forEach(x => { const a = x.split(':'); if (a[0] === 'a') n[a[1]] = (n[a[1]] || 0) + 1; }); Object.keys(n).forEach(k => { if (n[k] !== 2) f.push('half a clash: ' + k); if (E.SNAP.pool.indexOf(k) < 0) f.push('a clash with no answer'); });
        if (!rd && !(n[E.SNAP.must] === 2 && D.stream.slice(0, 20).indexOf('n0') >= 0)) f.push('the smartphone clash or the car park note is missing'); }); });
    return f; };
  const r = (rd, pol, e) => pct(s => E.raceRun(s, rd, pol, e).win), f = chk(E.raceDeal), notes = [];
  notes.push(band(f, 'round one steady %', r(0, E.raceNext, 3), 90, 100), band(f, 'round one slow %', r(0, E.raceNext, 5), 25, 80), band(f, 'round two quick %', r(1, E.raceNext, 1.8), 85, 100), band(f, 'round two slow %', r(1, E.raceNext, 5), 0, 20));
  [0, 1].forEach(rd => { band(f, 'idle wins %', r(rd, () => null, 2), 0, 0); ['ring', 'give'].forEach(w => band(f, w + ' at everything wins %', r(rd, only(w), 2), 0, 5)); notes.push(band(f, 'build everything, round ' + (rd + 1) + ' %', r(rd, only('build'), 2), 0, 45)); });
  /* the same note is never on the desk twice at once (found on the live lesson, 24 Dec). Control: the older dealer, which copies a note already there. */
  const twice = bad => { const t = []; [0, 1].forEach(rd => [E.raceNext, () => null].forEach(pol => [0.9, 2.2].forEach(ev => SD.forEach(s => { const D = E.raceDeal(s, rd), R = E.raceNew(rd); let w = 0;
        while (!E.raceOver(D, R)) { E.raceStep(D, R, 0.1); w += 0.1; const x = R.d.filter(Boolean); if (bad && x.length > 1 && R.t > 20) x[1] = x[0]; if (new Set(x).size !== x.length) { t.push('the same note twice on the desk, round ' + (rd + 1)); break; } if (w >= ev) { const m = pol(R); if (m) { E.raceAct(D, R, m[0], m[1]); w = 0; } } } })))); return t; };
  gate('C6b one of each note on the desk', twice(false), twice(true), SD.length * 8 + ' games played to the end');
  gate('C6 hold on', f, chk((s, rd) => { const D = E.raceDeal(s, rd); D.stream.pop(); D.stream = D.stream.filter(x => x !== 'n0'); return D; }), notes.join(' · ')); }

// C7 the pitch: a member is counted once; careful play wins at every level; copying Glint loses; a faulty card wins nobody; Glint is a real rival (sound but slow can lose)
if (on('C7')) { const chk = tally => { const f = [], notes = []; [0, 1, 2, 3].forEach(lv => { SD.forEach(s => { const his = E.pitchGlint(s, lv), b = E.pitchBest(his, [1, 1, 1]); if (his.length !== 3 || his.some(x => !x.who)) f.push('Glint cards'); if (!(E.PITCH.fill[1] >= 1 && E.PITCH.fill[2] >= 1)) f.push('Glint shows its want or why before it pitches, so copying it first would win'); if (his.filter(x => x.who === 'nophone').length !== (lv ? 2 : 1)) f.push('Glint text cards at level ' + lv); if (his.some(x => !E.built(x).ok)) f.push('Glint pitches a card that cannot be built');
        const t = tally(b.plan, his, [1, 1, 1]); if (Object.keys(t.by).length !== t.me + t.co) f.push('a member is counted twice'); if (t.me + t.co > 10) f.push('more than ten'); if (!t.win) f.push('careful play loses at level ' + lv);
        if (tally(his, his, [0, 0, 0]).win) f.push('copying Glint wins'); const bad = tally([{ who: 'studio', want: 'night', why: 'right' }, { who: 'member', want: 'logo', why: 'modern' }, { who: 'nophone', want: 'table', why: 'stand' }], his, [1, 1, 1]); if (bad.me) f.push('a faulty card wins members'); if (bad.rounds.some(r => !r.fault)) f.push('a faulty card has no fault named');
        const tw = tally([E.featStory('nightTxt'), E.featStory('nightTxt'), E.featStory('table')], his, [1, 1, 1]); if (tw.rounds[1].fault !== 'again') f.push('the same card twice is not caught'); });
      notes.push('level ' + lv + ': slow but sound wins ' + pct(s => tally(E.MODEL.slice(0, 2).concat([E.featStory('subs')]), E.pitchGlint(s, lv), [0, 0, 0]).win) + '%, apps only ' + pct(s => tally(['nightApp', 'table', 'subs'].map(E.featStory), E.pitchGlint(s, lv), [1, 1, 1]).win) + '%'); });
    band(f, 'lesson: apps only and never first wins %', pct(s => tally(['nightApp', 'table', 'subs'].map(E.featStory), E.pitchGlint(s, 0), [0, 0, 0]).win), 0, 25); band(f, 'lesson: sound but never first wins %', pct(s => tally(E.MODEL, E.pitchGlint(s, 0), [0, 0, 0]).win), 40, 85); band(f, 'lesson: league table first, then slow wins %', pct(s => tally(['table', 'nightTxt', 'awayApp'].map(E.featStory), E.pitchGlint(s, 0), [1, 0, 0]).win), 15, 55);
    band(f, 'apps only at level 1 wins %', pct(s => tally(['nightApp', 'table', 'subs'].map(E.featStory), E.pitchGlint(s, 1), [1, 1, 1]).win), 0, 10);
    if (E.pitchAt(3, 0) >= E.pitchAt(0, 0) || E.pitchAt(0, 2) >= E.pitchAt(0, 0) || E.pitchAt(3, 2) < 10) f.push('Glint does not get faster, or is too fast to beat'); chk.note = notes.join(' · '); return f; };
  const f = chk(E.pitchTally), note = chk.note; gate('C7 the pitch', f, chk((mine, his, firsts) => { const t = E.pitchTally(mine, his, firsts); t.win = true; return t; }), 'careful play wins every one of 400 at four levels · ' + note); }

// C8 launch week: careful choices win with no Rush card; doing nothing, and serving whoever shouts, lose
if (on('C8')) { const chk = (L, name, lo) => { const f = [], idle = {}, care = E.lwCareful, yesAll = { yes: () => true, next: care.next };
    SD.forEach(s => { const p = E.lwPlan(s, L); if (p.arr.length !== L.n) f.push('arrivals'); if (!eq(p, E.lwPlan(s, L))) f.push('plan changes'); p.arr.forEach(a => { if (!E.featsFor(E.M[a.m], a.need).length) f.push('an arrival nobody can help'); if (a.t + L.wait > L.secs) f.push('an arrival cannot finish in the week'); });
      if (p.calls.filter(c => !c.real).length !== L.fadAt.length || p.calls.filter(c => c.real).length !== L.realFor.length) f.push('calls'); p.calls.forEach(c => { if (c.real ? !p.arr[c.a].quiet || !E.serves(c.k, E.M[c.m], c.need) : !!E.F[c.k]) f.push('a call is mislabelled'); if (c.t < 0) f.push('a call before the start'); });
      const r = E.lwRun(s, L, care, 0); if (r.mine + r.his !== L.n) f.push('someone is neither served nor gone'); if (!r.win) f.push(name + ': careful loses'); if (E.lwRun(s, L, care, 3).mine < r.mine) f.push('Rush cards made it worse'); });
    chk.note = [band(f, name + ' careful average', avg(s => E.lwRun(s, L, care, 0).mine), lo, L.n), band(f, 'with three Rush cards', avg(s => E.lwRun(s, L, care, 3).mine), lo + 1, L.n), band(f, 'does nothing wins %', pct(s => E.lwRun(s, L, idle, 0).win), 0, 0), band(f, 'serves whoever shouts wins %', pct(s => E.lwRun(s, L, E.lwNaive, 0).win), 0, 25), band(f, 'yes to every call: average', avg(s => E.lwRun(s, L, yesAll, 0).mine), 3, avg(s => E.lwRun(s, L, care, 0).mine) - 1)].join(' · '); return f; };
  const f = chk(E.LW, 'week', 7.5), n1 = chk.note, f2 = chk(E.LW2, 'rush week', 10.5), n2 = chk.note;
  gate('C8 launch week', f.concat(f2), chk(Object.assign({}, E.LW, { build: 30 }), 'slow', 7.5), n1 + ' ·· ' + n2); }

// C9 the six new games: six clients each; good play wins and gets harder; doing nothing never wins; play with no thought hardly ever wins
if (on('C9')) { const T = SD.slice(0, 60), pc = fn => Math.round(100 * T.filter(s => fn(s).win).length / T.length), CFG = {
      door: { n: E.DOOR, good: (s, l) => E.doorRun(s, l, E.doorNext, 1.8), idle: (s, l) => E.doorRun(s, l, () => null, 3), daft: (s, l) => E.doorRun(s, l, D => { const c = D.t * 7 | 0; return ['put', (c % 3) + '-' + (c % 6), c % E.DOOR.levels[l].k]; }, 3) },
      drop: { n: E.DROP, good: (s, l) => E.dropRun(s, l, 2, 0.02), idle: (s, l) => E.dropRun(s, l, 999), daft: (s, l) => E.dropRun(s, l, 2.5, 'random') },
      stack: { n: E.STACK, good: (s, l) => E.stackRun(s, l, 0.1), idle: (s, l) => E.stackRun(s, l, 0, 'idle'), daft: (s, l) => E.stackRun(s, l, 0, 'random') },
      face: { n: E.FACE, good: (s, l) => E.faceRun(s, l, 0.42, 'good', 2.6), idle: (s, l) => E.faceRun(s, l, 0.4, 'idle'), daft: (s, l) => E.faceRun(s, l, 0.4, 'random') },
      luck: { n: E.LUCK, good: (s, l) => E.luckRun(s, l, E.luckNext), idle: (s, l) => E.luckRun(s, l, U => U.up.length ? 'bank' : 'flip'), daft: (s, l) => E.luckRun(s, l, U => U.pot >= 20 ? 'bank' : 'flip') },
      line: { n: E.LINE, good: (s, l) => E.lineRun(s, l, 0.3, 'good'), idle: (s, l) => E.lineRun(s, l, 9), daft: (s, l) => E.lineRun(s, l, 0.6, 'random') } }, notes = [];
  const chk = (C, say) => { const f = []; Object.keys(C).forEach(k => { const c = C[k], g = [], seen = new Set(c.n.levels.map(L => L.c)); if (c.n.levels.length !== 6 || seen.size !== 6) f.push(k + ': not six different clients'); for (let l = 0; l < 6; l++) { if (ONE && l && l !== +ONE) { g.push(null); continue; } g.push(ONE && !l && +ONE !== 0 && ONE !== '4' ? null : pc(s => c.good(s, l))); if (g[l] === null) continue; if (ONE && l !== +ONE) continue; const i = pc(s => c.idle(s, l)), d = pc(s => c.daft(s, l)), top = k === 'luck' ? 60 : 15; if (i > 2) f.push(k + ' client ' + (l + 1) + ': idle wins ' + i + '%'); if (d > top) f.push(k + ' client ' + (l + 1) + ': no thought wins ' + d + '%'); if (g[l] < 35) f.push(k + ' client ' + (l + 1) + ': good play wins only ' + g[l] + '%'); if (g[l] - d < 15) f.push(k + ' client ' + (l + 1) + ': thinking hardly pays'); } if (g[4] !== null && g[0] !== null && g[4] >= g[0]) f.push(k + ': the last client is no harder'); if (say) notes.push(k + ' ' + g.map(v => v === null ? '-' : v).join('/')); }); return f; };
  const MY = {}; Object.keys(CFG).forEach(k => { if (GAME ? k === GAME : PART !== 'C9b') MY[k] = CFG[k]; }); const first = Object.keys(MY)[0], ctl = {}; if (first) ctl[first] = Object.assign({}, CFG[first], { idle: CFG[first].good });
  if (first) { const f = chk(MY, 1); gate('C9 new games ' + (GAME || ''), f, chk(ctl), 'good play wins % by client: ' + notes.join(' · ') + ' · idle never wins'); }
  const w = E1 => { const f = []; SD.slice(0, 200).forEach(s => { const d = E1.wyDeck(s); if (d.length !== E.WY.rounds || new Set(d).size !== d.length || !d.some(i => E.LAD[i].tx)) f.push('why deck'); });
    E.LAD.forEach((L, i) => { for (let k = 1; k <= L.d; k++) if (E.wyVotes(L, k, L.tx ? 'txt' : 'app', false) <= E.wyVotes(L, k - 1, L.tx ? 'txt' : 'app', false)) f.push('digging deeper does not pay on ladder ' + i); if (E.wyVotes(L, L.d, 'app', true)) f.push('walking off pays'); if (!L.any && E.wyVotes(L, L.d, L.tx ? 'app' : 'txt', false)) f.push('the wrong way to reach them pays'); }); return f; };
  if (PART === 'C9b' || !PART) gate('C9b why', w(E), w({ wyDeck: s => { const d = E.wyDeck(s).slice(); d[1] = d[0]; return d; } }), 'digging deeper always pays, walking off never does'); }

// C10 the discs: every gold can be reached, none is given away
if (on('C10')) { const top = { door: 6, drop: 6, stack: 6, face: 6, luck: 6, line: 6, week: Math.max.apply(null, SD.map(s => E.lwRun(s, E.LW, E.lwCareful, 1).mine)), rush: Math.max.apply(null, SD.map(s => E.lwRun(s, E.LW2, E.lwCareful, 2).mine)), why: E.WY.rounds * 9 };
  const usual = { week: avg(s => E.lwRun(s, E.LW, E.lwCareful, 1).mine), rush: avg(s => E.lwRun(s, E.LW2, E.lwCareful, 2).mine) };
  const chk = G => { const f = []; if (!eq(Object.keys(G).sort(), E.XIDS.slice().sort())) f.push('gold list does not match the games'); E.XIDS.forEach(k => { if (!(G[k] <= top[k])) f.push(k + ' gold ' + G[k] + ' is over the top score ' + top[k]); if (G[k] < top[k] * 0.6) f.push(k + ' gold ' + G[k] + ' is given away (top ' + top[k] + ')'); });
    if (E.discs('door', { played: 1, won: 1, best: G.door }) !== 3 || E.discs('door', {}) !== 0 || E.discNext('door', { played: 1 }) !== 1) f.push('disc count'); return f; };
  gate('C10 the discs', chk(E.GOLD), chk(Object.assign({}, E.GOLD, { why: 400 })), E.XIDS.length + ' games × 3 discs = ' + E.XIDS.length * E.DISCN + ' · top scores ' + E.XIDS.map(k => k + ' ' + top[k]).join(', ') + ' · careful averages ' + Object.keys(usual).map(k => k + ' ' + usual[k]).join(', ')); }

// C11 her own run: pupils get different lessons; a reload gives the same one
if (on('C11')) { const chk = who => { const f = [], sig = w => { const p = E.plan(w); return [E.grabDeck(p.hook).slice(0, 6).map(n => n.k).join(''), E.auLots(p.lots).join(''), E.raceDeal(p.hold, 0).stream.slice(0, 8).join(''), E.pitchGlint(p.pitch, 0).map(s => s.want).join(''), E.lwPlan(p.week).arr.map(a => a.m).join('')]; };
    const sets = [0, 1, 2, 3, 4].map(() => new Set()); who.forEach(w => { const a = sig(w); if (!eq(a, sig(w))) f.push('a reload changes the lesson'); a.forEach((x, i) => sets[i].add(x)); });
    ['notes', 'lots', 'clashes', 'Glint cards', 'arrivals'].forEach((n, i) => { if (sets[i].size < [50, 50, 50, 20, 200][i]) f.push('only ' + sets[i].size + ' different ' + n); }); chk.note = sets.map(s => s.size).join(', '); return f; };
  const WHO = []; for (let i = 1; i <= 1000; i++) WHO.push('pupil' + i + '@x');
  const f = chk(WHO), note = chk.note; gate('C11 her own run', f, chk(WHO.map(() => 'same@x')), '1000 pupils: different notes, lots, clashes, Glint cards and arrivals (' + note + ' kinds); a reload gives the same lesson'); }

let words = null; try { words = require('./gates-words.js'); } catch (e) { words = null; }
if (!on('W')) words = null; else if (words) words(gate, E); else out.push('NOTE the word gates are not written yet');
console.log(out.join('\n')); if (!PART) console.log(all ? 'ALL GATES PASS' : 'SOME GATES FAIL'); process.exit(all ? 0 : 1);
