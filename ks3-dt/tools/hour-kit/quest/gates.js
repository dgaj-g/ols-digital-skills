// Query Quest (j2-09): the gates. Run: node ks3-dt/tools/hour-kit/quest/gates.js   Every gate has a control that must fail.
const fs = require('fs'), path = require('path');
const SIM = require('./sims.js'), E = SIM.E, P = E.people();
let S = null; try { S = require('../../../platform/assets/quest/hour/strings.js').STRINGS; } catch (e) { S = null; }
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'quest', 'hour'), KIT = path.join(__dirname, '..');
const out = []; let all = true;
const gate = (name, faults, ctl, note) => { const ok = !faults.length, c = ctl.length > 0; out.push((ok && c ? 'PASS ' : 'FAIL ') + name + ' · ' + (ok ? note : faults.slice(0, 12).join(' | ')) + (c ? '' : ' · CONTROL DID NOT FAIL')); all = all && ok && c; };
const WHO = []; for (let i = 1; i <= 1000; i++) WHO.push('pupil' + i + '@x');
const SD = SIM.seeds(300), SD2 = SD.slice(0, 150), c = E.c, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const pct = SIM.pct, med = SIM.median, band = (f, name, v, lo, hi) => { if (v < lo || v > hi) f.push(name + ' ' + v + ' (wanted ' + lo + ' to ' + hi + ')'); return name + ' ' + v; };
const DAYS = E.FIELDS.day.vals, ACTS = E.FIELDS.act.vals, AGES = E.FIELDS.age.vals;
const ONES = []; E.ORDER.forEach(f => E.FIELDS[f].vals.forEach(v => ONES.push(c(f, '=', v)))); for (let v = 10; v <= 16; v++) ONES.push(c('age', '>', v), c('age', '<', v + 1)); for (let v = 10; v <= 15; v++) for (let w = v + 1; w <= 17; w++) ONES.push(c('age', 'BETWEEN', v, w));

// Q1 the shell files are the kit's, byte for byte
{ const chk = files => files.filter(([a, b]) => !fs.readFileSync(a).equals(fs.readFileSync(b))).map(x => path.basename(x[0]) + ' differs');
  gate('Q1 shell copies', chk(['shell.css', 'shell.js', 'sound.js'].map(n => [path.join(HOUR, n), path.join(KIT, n)])), chk([[path.join(HOUR, 'engine.js'), path.join(KIT, 'shell.js')]]), 'shell.css, shell.js and sound.js match the kit'); }

// Q2 the field: 80 people, the same for every pupil, every value in use, the counts in SOURCES.md
{ const chk = (people, want) => { const f = []; if (people.length !== 80) f.push(people.length + ' people'); if (!eq(people, E.people())) f.push('the field changes between calls');
    Object.keys(want).forEach(k => { const [fl, v] = k.split('='), n = people.filter(p => String(p[fl]) === v).length; if (n !== want[k]) f.push(k + ' is ' + n); });
    E.ORDER.forEach(fl => E.FIELDS[fl].vals.forEach(v => { if (people.filter(p => p[fl] === v).length < 5) f.push('fewer than 5 with ' + fl + ' ' + v); }));
    people.forEach((p, i) => { if (p.id !== i) f.push('id ' + i); }); return f; };
  const W = { 'day=fri': 26, 'day=sat': 31, 'day=sun': 23, 'act=ivy': 28, 'act=larks': 25, 'act=moss': 27, 'camp=yes': 29 };
  gate('Q2 the field', chk(P, W), chk(P.slice(1), W), '80 people: Fri 26, Sat 31, Sun 23; Ivy Rain 28, The Larks 25, DJ Moss 27; camping 29'); }

// Q3 the logic facts, proved over the 80 people for every pair of tests
{ const chk = count => { const f = [], snap = JSON.stringify(P); let pairs = 0;
    ONES.forEach(A => { const nA = count([[A]]), notA = count([[c(A.f, A.op, A.v, A.v2, true)]]); if (nA + notA !== 80) f.push('NOT ' + E.qStr([[A]]));
      if (A.op === 'BETWEEN') { const sum = AGES.filter(a => a >= A.v && a <= A.v2).reduce((n, a) => n + count([[c('age', '=', a)]]), 0); if (sum !== nA) f.push('BETWEEN ends ' + E.qStr([[A]])); }
      ONES.forEach(B => { pairs++; const nB = count([[B]]), and = count([[A], [B]]), or = count([[A, B]]); if (and > Math.min(nA, nB)) f.push('AND grew ' + E.qStr([[A], [B]])); if (or < Math.max(nA, nB)) f.push('OR shrank ' + E.qStr([[A, B]])); if (or !== nA + nB - and) f.push('OR sum ' + E.qStr([[A, B]])); }); });
    if (count([[c('age', 'BETWEEN', 12, 14)]]) <= count([[c('age', '=', 13)]])) f.push('BETWEEN 12 AND 14 is no bigger than 13 alone');
    if (JSON.stringify(P) !== snap) f.push('a query changed the data'); chk.pairs = pairs; return f; };
  const f = chk(q => E.count(q)); gate('Q3 logic facts', f, chk(q => q.length > 1 ? Math.min(80, q.reduce((n, r) => n + E.count([r]), 0)) : E.count(q)), chk.pairs + ' pairs: AND never more, OR never fewer, OR = A + B − both, NOT = 80 − A, BETWEEN has both ends, data unchanged'); }

// Q4 the builder: every order can be built click by click; the help's next click always gets there; no stray act changes anything
{ const targets = []; SD.slice(0, 120).forEach(s => { ['mega', 'crack', 'fix'].forEach(m => { for (let i = 0; i < E.RACE[m].n; i++) { const o = E.raceOrder(m, s, i); targets.push({ q: o.q, pre: o.pre }); } }); for (let i = 0; i < 3; i++) targets.push({ q: E.raceOrder('spot', s, i).q }); });
  const walk = (next, T, B) => { let n = 0; while (n++ < 40) { const a = next(B, T); if (a === 'run') return E.bReady(B) && E.same(B.q.concat(B.cur && E.ok(B.cur) ? [] : []), T) ? B : null; const x = a.split(':'), B2 = E.bStep(B, x[0], x[1]); if (B2 === B) return null; B = B2; } return null; };
  const chk = next => { const f = []; targets.forEach((t, i) => { const r = E.rng(i + 1);
      if (!walk(next, t.q, E.bNew())) f.push('cannot build ' + E.qStr(t.q)); if (t.pre && !walk(next, t.q, E.bNew(t.pre))) f.push('cannot mend ' + E.qStr(t.pre) + ' to ' + E.qStr(t.q));
      let B = E.bNew(); for (let k = 0; k < 6; k++) { const ph = E.bPhase(B), acts = ph === 'field' ? ['f:day', 'f:age', 'f:act', 'f:camp', 'not'] : ph === 'op' ? ['op:=', 'op:>', 'op:<', 'op:BETWEEN'] : ph === 'done' ? ['and', 'or', 'undo'] : E.bVals(B).map(v => 'v:' + v), a = acts[Math.floor(r() * acts.length)].split(':'); B = E.bStep(B, a[0], a[1]); }
      if (!walk(next, t.q, B)) f.push('cannot recover from ' + E.bPack(B) + ' to ' + E.qStr(t.q));
      if (!eq(E.bSeq(E.bOpen(E.bPack(B))), E.bSeq(B))) f.push('builder does not reload: ' + E.bPack(B)); if (E.qStr(E.qParse(E.qStr(t.q))) !== E.qStr(t.q)) f.push('query does not reload: ' + E.qStr(t.q)); });
    const B = E.bNew(); ['and', 'or', 'v:13', 'op:>', 'run', 'zzz'].forEach(a => { const x = a.split(':'); if (E.bStep(B, x[0], x[1]) !== B) f.push('"' + a + '" did something on an empty builder'); });
    if (E.bReady(E.bNew())) f.push('an empty builder can run'); return f; };
  gate('Q4 the builder', chk(E.bNext), chk(() => 'run'), targets.length + ' queries: each builds from nothing, from Cormac\'s wrong query and from six random clicks; reloads the same'); }

// Q4b the help's aim: when she starts the parts in her own order, help carries on from HER parts and never tells her to undo a right one
{ const targets = []; SD.slice(0, 120).forEach(s => { for (let i = 0; i < E.RACE.mega.n; i++) targets.push(E.raceOrder('mega', s, i).q); for (let i = 0; i < 3; i++) targets.push(E.raceOrder('spot', s, i).q); });
  const mix = (a, r) => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const m = Math.floor(r() * (k + 1)), x = a[k]; a[k] = a[m]; a[m] = x; } return a; };
  const chk = aim => { const f = []; let n = 0, moved = 0; targets.forEach((T, i) => { const r = E.rng(900 + i), q = mix(T.map(row => mix(row, r)), r), seq = E.bSeq({ q: q });
      if (E.qStr(q) !== E.qStr(T)) moved++;
      for (let cut = 1; cut < seq.length; cut++) { let B = E.bPlay(seq.slice(0, cut)), k = 0, bad = ''; n++;
        while (k++ < 40) { const a = E.bNext(B, aim(B, T), P); if (a === 'undo' || a === 'clear') { bad = 'help said ' + a; break; } if (a === 'run') { if (!(E.bReady(B) && E.same(B.q, T))) bad = 'ran a query that is not the order'; break; } const x = a.split(':'), B2 = E.bStep(B, x[0], x[1]); if (B2 === B) { bad = 'dead click ' + a; break; } B = B2; }
        if (k > 40) bad = 'never finished'; if (bad) f.push(bad + ' after ' + seq.slice(0, cut).join(' ') + ' for ' + E.qStr(T)); } });
    chk.n = n; chk.moved = moved; return f.slice(0, 5); };
  const f = chk(E.bAim), note = chk.n + ' half-built queries from ' + targets.length + ' orders (' + chk.moved + ' with the parts in her own order): help never undoes a right part and always ends on the order';
  gate('Q4b the help aim', f, chk((B, T) => T), note); }

// Q5 the races (Megaphone, Crack his query, Fix it fast, Spotlight): fair orders, Cormac's hands, who wins
{ const chk = R => { const f = [], kinds = {}, notes = [];
    SD.forEach(s => { ['mega', 'crack', 'fix', 'spot'].forEach(m => { for (let i = 0; i < R[m].n; i++) { const o = E.raceOrder(m, s, i); kinds[o.k || o.fault] = 1; if (o.fault) kinds[o.fault] = 1;
        if (m !== 'spot' && (o.n < R.min || o.n > R.max)) f.push(m + ' order of ' + o.n); if (!eq(o.want, E.ids(o.q))) f.push('want list wrong'); if (o.hands.slice().sort((a, b) => a - b).join() !== o.want.join()) f.push('hands miss a ticket');
        if (E.raceCo(o, 0) !== 0 || E.raceCo(o, o.secs) !== o.n || E.raceCo(o, o.secs / 2) > o.n / 2 + 1) f.push('Cormac\'s hands off pace'); if (!E.raceRun(o, o.q).ok) f.push('the right query is judged wrong');
        if (o.pre) { const j = E.raceRun(o, o.pre); if (j.ok) f.push('his broken query is right: ' + o.fault); if ({ orForAnd: 'many', extra: 'few', ends: 'few', off: 'few', andForOr: 'few' }[o.fault] && j.kind !== { orForAnd: 'many', extra: 'few', ends: 'few', off: 'few', andForOr: 'few' }[o.fault] && !(o.fault === 'andForOr' && j.kind === 'none')) f.push(o.fault + ' gives ' + j.kind); }
        if (m === 'spot') { if (o.n !== 1 || o.want[0] !== o.who) f.push('spotlight lights ' + o.n); if (E.near(o.who).length < 1) f.push('spotlight person has no near miss'); }
        if (E.raceScore(o, o.secs) !== 0 || E.raceScore(o, 0) !== o.secs || E.raceScore(o, o.secs - 0.4) !== 1) f.push('score rule'); } }); });
    E.KINDS.filter(k => [].concat.apply([], R.mega.levels.concat(R.crack.levels)).indexOf(k) >= 0).concat(E.FAULTS).forEach(k => { if (!kinds[k]) f.push('kind never drawn: ' + k); });
    if (new Set(WHO.slice(0, 300).map(w => E.qStr(E.raceOrder('mega', E.plan(w).mega, 4).q))).size < 12) f.push('megaphone orders repeat');
    const row = (m, wants) => notes.push(m + ': ' + Object.keys(wants).map(w => band(f, m + ' ' + w, pct(SD, s => SIM.raceAs(m, s, w).won), wants[w][0], wants[w][1])).join(', '));
    row('mega', { careful: [97, 100], mid: [80, 100], slow: [35, 80], idle: [0, 0] }); row('crack', { careful: [95, 100], slow: [0, 60], idle: [0, 0] }); row('fix', { careful: [95, 100], slow: [0, 60], idle: [0, 0] }); row('spot', { careful: [90, 100], slow: [0, 50], idle: [0, 0] });
    chk.note = notes.join(' · '); return f; };
  const f = chk(E.RACE), note = chk.note, slack = JSON.parse(JSON.stringify(E.RACE)); ['mega', 'crack', 'fix', 'spot'].forEach(m => { slack[m].secs = slack[m].secs.map(x => x * 3); });
  const keep = E.RACE; E.RACE = slack; const ctl = chk(slack); E.RACE = keep; gate('Q5 the races', f, ctl, 'wins in 100 · ' + note); }

// Q5b the crackly megaphone: orders 3 to 5 lose one word; the number Aoife needs fits one word only
{ const chk = clear => { const f = []; let n = 0; SD.slice(0, 200).forEach(s => { for (let i = 0; i < E.RACE.mega.n; i++) { const o = E.raceOrder('mega', s, i);
      if (i < clear) { if (o.hide) f.push('order ' + (i + 1) + ' crackles'); continue; } if (!o.hide) { f.push('order ' + (i + 1) + ' has no lost word'); continue; } n++;
      const alts = E.hideAlts(o); if (!alts.length) f.push('no other word could fit: ' + o.k); alts.forEach(q => { if (E.count(q) === o.n) f.push('the number does not settle the lost word: ' + o.k); });
      if (o.f[o.hide] === undefined) f.push('lost word is not in the order: ' + o.k); } }); chk.n = n; return f; };
  const f = chk(E.RACE.mega.clear), n = chk.n; gate('Q5b the crackly megaphone', f, chk(E.RACE.mega.n), n + ' crackled orders: the number Aoife needs fits one word only'); }

// Q6 Stay dry and Storm cannon: always one or two clicks from safe; careful pupils last, sloppy ones do not
{ const chk = D => { const f = [], notes = []; [false, true].forEach(storm => { const X = storm ? D.storm : D; let worst = 0, golds = 0, n = 0;
      SD.forEach(s => { let tk = Object.assign({}, D.start); for (let i = 0; i < X.n; i++) { const R = E.dryRound(s, i, tk, storm), fix = E.dryFix(R.cs, tk); n++; if (R.cs.length !== (storm ? 2 : 1) && !storm) f.push('cannon count'); if (!fix) { f.push('no safe ticket'); break; }
          const d = E.diff(fix, tk).length; worst = Math.max(worst, d); if (d < 1) f.push('nothing to do in round ' + i); if (R.cs.some(k => k.gold)) golds++; if (!E.dryJudge(R.cs, fix, 0).ok || E.dryJudge(R.cs, tk, 5).ok) f.push('judge wrong'); if (R.secs < d * 2.5) f.push('no time: ' + R.secs + ' s for ' + d + ' clicks'); tk = fix; } });
      if (worst > 2) f.push('a round needs ' + worst + ' changes'); if (golds / n < (storm ? 0.35 : 0.12) || golds / n > (storm ? 0.6 : 0.35)) f.push((storm ? 'storm' : 'dry') + ' prize drops ' + Math.round(100 * golds / n) + '%');
      const W = storm ? { careful: [90, 100], mid: [50, 92], sloppy: [0, 10], idle: [0, 0] } : { careful: [92, 100], mid: [55, 90], sloppy: [0, 15], idle: [0, 0] };
      notes.push((storm ? 'storm' : 'dry') + ': ' + Object.keys(W).map(w => band(f, (storm ? 'storm ' : 'dry ') + w, pct(SD, s => SIM.dry(s, SIM.M.dry[w], storm).won), W[w][0], W[w][1])).join(', ')); });
    if (E.dryWon(0, D.n) || !E.dryWon(1, D.n) || E.dryWon(3, D.n - 1) || !E.dryOver(0, 2)) f.push('win rule'); chk.note = notes.join(' · '); return f; };
  const f = chk(E.DRY), note = chk.note, easy = JSON.parse(JSON.stringify(E.DRY)); easy.secs = easy.secs.map(x => x + 12); easy.storm.secs = easy.storm.secs.map(x => x + 12);
  const keep = E.DRY; E.DRY = easy; const ctl = chk(easy); E.DRY = keep; gate('Q6 stay dry', f, ctl, 'wins in 100 · ' + note); }

// Q7 Fill the tent and Big top: true counts, overlap never counted twice, Cormac's mistake is real, thinking beats grabbing
{ const chk = T => { const f = [], notes = []; [false, true].forEach(big => { const X = big ? T.big : T; let rounds = 0, busts = 0, dups = 0, moves = 0, longest = 0;
      SD.forEach(s => { for (let round = 0; round < 2; round++) { const signs = E.tentSigns(s, round, big); if (signs.length !== X.signs) f.push('sign count'); signs.forEach(g => { if (g.n !== E.count([[g.c]])) f.push('sign count wrong ' + E.qStr([[g.c]])); if (g.n > X.cap) f.push('one sign bursts the tent'); });
          if (new Set(signs.map(g => E.qStr([[g.c]]))).size !== signs.length) f.push('a sign twice'); const log = []; let St = E.tentState(s, round, log, big), g = 0;
          while (!St.over && g++ < 30) { const mv = St.turn ? E.tentCo(St) : SIM.tentThinker(St); if (mv >= 0) { const gain = E.tentGain(St, St.turn, mv), who = St.turn; log.push([who, mv]); St = E.tentState(s, round, log, big); if (St.last.add !== gain.add || St.pl[who].n !== gain.to) f.push('gain differs from the result'); if (St.last.dup > 0) dups++; moves++; if (St.pl[who].n !== new Set([].concat.apply([], St.pl[who].row.map(k => E.ids([[k]])))).size) f.push('people counted twice'); }
            else { log.push([St.turn, -1]); St = E.tentState(s, round, log, big); } }
          if (!St.over) f.push('a round never ends'); longest = Math.max(longest, log.length); rounds++; if (St.pl[1].bust) busts++; if (St.pl[0].n > X.cap !== St.pl[0].bust) f.push('bust rule');
          if (St.first === undefined && E.tentState(s, round, [], big).turn !== round % 2) f.push('who starts'); } });
      const tag = big ? 'big top ' : 'tent '; notes.push(tag + [band(f, tag + 'Cormac snaps his rope in 100 rounds', Math.round(100 * busts / rounds), 12, 45), band(f, tag + 'thinker', pct(SD, s => SIM.tent(s, SIM.tentThinker, big).won), 45, 78), band(f, tag + 'best move', pct(SD, s => SIM.tent(s, SIM.tentHint, big).won), 75, 97), band(f, tag + 'grabber', pct(SD, s => SIM.tent(s, SIM.tentGreedy, big).won), 0, big ? 40 : 15)].join(', '));
      if (dups / moves < 0.25) f.push(tag + 'overlap is rare: ' + Math.round(100 * dups / moves) + '%'); if (longest > X.signs + 2) f.push(tag + 'round of ' + longest + ' moves'); });
    chk.note = notes.join(' · '); return f; };
  const f = chk(E.TENT), note = chk.note, keep = E.tentCo; E.tentCo = St => E.tentHint({ pl: [St.pl[1], St.pl[0]], signs: St.signs, cap: St.cap }); const ctl = chk(E.TENT); E.tentCo = keep;
  gate('Q7 fill the tent', f, ctl, note); }

// Q8 Light the lantern: a winner worth finding, honest answers, seven questions for 80, the Shush cards matter, she can lose
{ const chk = (winOf, D) => { const f = [], notes = [], wins = new Set();
    WHO.forEach(w => { const id = winOf(E.plan(w).duel); wins.add(id); if (E.unique().indexOf(id) < 0) f.push('winner ' + id + ' is not one of a kind'); else if (!E.near(id).length) f.push('winner ' + id + ' has no near miss'); });
    if (wins.size < 20) f.push('only ' + wins.size + ' winners'); if (!(Math.pow(2, 6) < E.N && E.N <= Math.pow(2, 7))) f.push('7 questions is not the halving figure for ' + E.N);
    SD2.forEach(s => { [0, 1].forEach(l => { const g = SIM.duel(s, SIM.duelCareful, 0, l), St = E.duelState(s, g.log, l), win = E.duelWin(s); if (!g.over) f.push('a duel never ends'); if (St.me.indexOf(win) < 0 || (St.won !== 1 && St.co.indexOf(win) < 0)) f.push('an answer was a lie'); if (g.asks > 8) f.push('careful pupil needed ' + g.asks + ' questions');
        St.lines.forEach(L => { if (L.q && L.cut < 0) f.push('a list grew'); }); });
      const a = E.duelState(s, [{ q: [[c('day', '=', 'sat')]] }], 0), b = E.duelState(s, [{ q: [[c('day', '=', 'sat')]], s: 1 }], 0); if (b.coTurns !== a.coTurns - 1 || b.used !== 1) f.push('a Shush does not cost him one turn');
      const wrong = P.find(p => p.id !== E.duelWin(s)).id, w0 = E.duelState(s, [{ n: wrong }], 0); if (w0.coTurns !== a.coTurns + 1 || w0.over && w0.won === 0) f.push('a wrong name does not cost her a turn'); if (!E.duelState(s, [{ n: E.duelWin(s) }], 0).over) f.push('the right name does not win'); });
    const W = [['careful', SIM.duelCareful, [[10, 40], [45, 78], [82, 100], [93, 100]]], ['middling', SIM.duelMid, [[10, 40], [40, 70], [62, 90], [85, 100]]], ['sloppy', SIM.duelSloppy, [[0, 15], [0, 20], [0, 28], [0, 35]]], ['guesser', SIM.duelNamer, [[0, 8], [0, 12], [0, 15], [0, 20]]]];
    W.forEach(([n, fn, bands]) => notes.push(n + ' ' + bands.map((b, t) => { band(f, n + ' with ' + t + ' Shush', pct(SD2, s => SIM.duel(s, fn, t, 0).won), b[0], b[1]); return pct(SD2, s => SIM.duel(s, fn, t, 0).won); }).join('/')));
    notes.push('level 2: ' + band(f, 'level 2 careful', pct(SD2, s => SIM.duel(s, SIM.duelCareful, D.l2tokens, 1).won), 35, 70) + ', ' + band(f, 'level 2 sloppy', pct(SD2, s => SIM.duel(s, SIM.duelSloppy, D.l2tokens, 1).won), 0, 20));
    chk.note = notes.join(' · '); return f; };
  const f = chk(E.duelWin, E.DUEL), note = chk.note; gate('Q8 light the lantern', f, chk(s => E.rng(s)() < 2 ? P.findIndex(p => E.unique().indexOf(p.id) < 0) : 0, E.DUEL), wins => 0 || 'wins in 100 with 0/1/2/3 Shush cards · ' + note); out[out.length - 1] = out[out.length - 1].replace(/wins => .*$/, 'wins in 100 with 0/1/2/3 Shush cards · ' + note); }

// Q9 the quick-fire games: every answer checked a second way, both answers come up, Cormac is beatable but not a pushover
{
  const right = { gate: o => E.hit(o.q, P[o.who]) ? 0 : 1, snap: o => E.ids(o.a).join() === E.ids(o.b).join() ? 0 : 1,
    more: o => { const a = E.ids(o.a).length, b = E.ids(o.b).length; return o.from !== a || o.to !== b ? -1 : b > a ? 0 : b < a ? 1 : 2; }, count: o => o.opts.filter(n => n === E.ids(o.q).length).length === 1 && new Set(o.opts).size === 4 ? o.opts.indexOf(E.ids(o.q).length) : -1 };
  const chk = (quick, Q) => { const f = [], notes = []; E.QKINDS.forEach(k => { const seen = {}; let rep = 0, n = 0;
      SD.slice(0, 200).forEach(s => { let last = ''; for (let i = 0; i < Q.n; i++) { const o = quick(k, s, i), r = right[k](o), key = JSON.stringify([o.q, o.a, o.b, o.t, o.who]); n++; if (r < 0 || r !== o.ans) f.push(k + ' answer wrong at ' + s + '/' + i); seen[o.ans] = (seen[o.ans] || 0) + 1; if (key === last) rep++; last = key; if (o.secs !== E.quickSecs(k, i)) f.push('clock'); if (k === 'count' && o.parts.some(x => x.n !== E.count([[x.c]]))) f.push('count parts wrong'); } });
      o: for (let a = 0; a < (k === 'more' ? 3 : k === 'count' ? 4 : 2); a++) if ((seen[a] || 0) / n < (k === 'more' && a === 2 ? 0.05 : 0.12)) f.push(k + ' answer ' + a + ' comes up ' + Math.round(100 * (seen[a] || 0) / n) + '%');
      if (rep / n > 0.02) f.push(k + ' repeats back to back ' + rep); if (E.quickSecs(k, 14) >= E.quickSecs(k, 0)) f.push(k + ' clock does not shrink');
      notes.push(k + ' ' + [band(f, k + ' sharp', pct(SD, s => SIM.quick(k, s, 0.95).won), 85, 100), band(f, k + ' steady', pct(SD, s => SIM.quick(k, s, 0.85).won), 35, 75), band(f, k + ' coin', pct(SD, s => SIM.quick(k, s, 0.5).won), 0, 5)].map(x => x.split(' ').pop()).join('/')); });
    if (E.quickPts(Q.run) !== 2 || E.quickPts(Q.run - 1) !== 1) f.push('streak rule'); chk.note = notes.join(' · '); return f; };
  const f = chk(E.quick, E.QUICK), note = chk.note; gate('Q9 quick-fire', f, chk((k, s, i) => { const o = E.quick(k, s, i); o.ans = (o.ans + 1) % o.opts.length; return o; }, E.QUICK), '12,000 questions answered a second way · beats Cormac in 100, sharp/steady/coin: ' + note); }

// Q9b Water fight: her best two-part query beats every one-part query and Cormac's shot; one-part queries alone rarely win
{ const chk = round => { const f = [], F = E.FIGHT, ones = E.fightOnes(), twos = E.fightTwos(); if (ones.length !== 26) f.push('one-part list is ' + ones.length);
    SD.forEach(s => { for (let i = 0; i < F.n; i++) { const R = round(s, i), net = q => E.fightNet(q, R.me, R.co).net, b1 = Math.max(...ones.map(net)), b2 = Math.max(...twos.map(net)), cb = Math.max(...ones.map(q => E.fightNet(q, R.co, R.me).net));
        if (R.me.length !== F.crew || R.co.length !== F.crew || new Set(R.me.concat(R.co)).size !== F.crew * 2) f.push('crews wrong at ' + s + '/' + i);
        if (net(R.best) !== b2 || R.bestNet !== b2) f.push('best query is not the best at ' + s + '/' + i); if (b2 < b1 + F.lead) f.push('a one-part query does as well at ' + s + '/' + i); if (b2 <= cb) f.push('Cormac can match her best at ' + s + '/' + i);
        if (R.coQ.length !== 1 || R.coQ[0].length !== 1 || E.fightNet(R.coQ, R.co, R.me).net !== R.coNet || R.coNet !== cb) f.push('Cormac does not fire his best one-part query at ' + s + '/' + i);
        let B = E.bNew(), n = 0, a; while ((a = E.bNext(B, R.best, P)) !== 'run' && n++ < 14) { a = a.split(':'); B = E.bStep(B, a[0], a[1]); } if (a !== 'run' || net(B.q) !== b2) f.push('the help does not reach the best query at ' + s + '/' + i); } });
    const one = SD.map(s => { let me = 0, co = 0; for (let i = 0; i < F.n; i++) { const R = round(s, i); me += R.oneNet; co += Math.max(0, R.coNet); } return me > co; });
    chk.note = [band(f, 'best pupil', pct(SD, s => SIM.fight(s, 'fast').won), 97, 100), band(f, 'careful pupil', pct(SD, s => SIM.fight(s, 'careful').won), 75, 100), band(f, 'weak pupil', pct(SD, s => SIM.fight(s, 'slow').won), 0, 10), band(f, 'one-part only', Math.round(100 * one.filter(Boolean).length / one.length), 0, 45)].map(x => x.split(' ').pop()).join('/'); return f; };
  const f = chk(E.fightRound), note = chk.note; gate('Q9b water fight', f, chk((s, i) => { const R = Object.assign({}, E.fightRound(s, i)); R.best = R.coQ; return R; }), SD.length * E.FIGHT.n + ' rounds · beats Cormac in 100, best/careful/weak/one-part only: ' + note); }

// Q9c Bullseye: every target can be hit exactly by a two-part query and by no one-part query; four different targets a go
{ const chk = round => { const f = [], U = E.BULL, T = E.bullTargets(), ones = E.fightOnes().map(q => E.count(q, P)); if (T.ns.length < 8) f.push('only ' + T.ns.length + ' targets');
    T.ns.forEach(n => { if (!T.by[n].length || T.by[n].some(q => E.count(q, P) !== n)) f.push('target ' + n + ' has a wrong query'); if (ones.some(x => Math.abs(x - n) < U.gap)) f.push('a one-part query nearly lights ' + n); });
    SD.forEach(s => { const seen = new Set(); for (let i = 0; i < U.n; i++) { const R = round(s, i); seen.add(R.n); if (E.count(R.q, P) !== R.n) f.push('the answer does not light the target at ' + s + '/' + i); if (Math.abs(R.co - R.n) !== R.coMiss || R.co < 0 || R.co > E.N) f.push('Cormac shot wrong at ' + s + '/' + i);
        let B = E.bNew(), n = 0, a; while ((a = E.bNext(B, R.q, P)) !== 'run' && n++ < 14) { a = a.split(':'); B = E.bStep(B, a[0], a[1]); } if (a !== 'run' || E.count(B.q, P) !== R.n) f.push('the help does not reach the target at ' + s + '/' + i); }
      if (seen.size !== U.n) f.push('a target repeats at ' + s); });
    if (E.bullPts(0) !== U.exact || E.bullPts(1) >= E.bullPts(0) || E.bullPts(3) >= E.bullPts(2) || E.bullPts(99) !== 0) f.push('points rule');
    chk.note = [band(f, 'best pupil', pct(SD, s => SIM.bull(s, 'fast').won), 97, 100), band(f, 'careful pupil', pct(SD, s => SIM.bull(s, 'careful').won), 75, 100), band(f, 'weak pupil', pct(SD, s => SIM.bull(s, 'slow').won), 0, 12)].map(x => x.split(' ').pop()).join('/'); return f; };
  const f = chk(E.bullRound), note = chk.note; gate('Q9c bullseye', f, chk((s, i) => { const R = Object.assign({}, E.bullRound(s, i)); R.n = E.bullRound(s, 0).n; return R; }), E.bullTargets().ns.length + ' targets (' + E.bullTargets().ns.join(' ') + ') · beats Cormac in 100, best/careful/weak: ' + note); }

// Q10 the discs: twelve games, bronze for a finished go, silver for beating Cormac, gold hard but reachable
{ const reach = { crack: w => SD.map(s => SIM.raceAs('crack', s, w).total), fix: w => SD.map(s => SIM.raceAs('fix', s, w).total), spot: w => SD.map(s => SIM.raceAs('spot', s, w).total), storm: w => SD.map(s => SIM.dry(s, SIM.M.dry[w === 'slow' ? 'sloppy' : w], true).pts),
    bigtop: w => SD.map(s => { const x = SIM.tent(s, w === 'fast' ? SIM.tentHint : w === 'careful' ? SIM.tentThinker : SIM.tentGreedy, true); return x.won ? x.best : 0; }), lantern: w => SD2.map(s => SIM.duel(s, w === 'slow' ? SIM.duelSloppy : SIM.duelCareful, E.DUEL.l2tokens, 1).score) };
  reach.fight = w => SD.map(s => SIM.fight(s, w).pts); reach.bull = w => SD.map(s => SIM.bull(s, w).pts);
  E.QKINDS.forEach(k => { reach[k] = w => SD.map(s => SIM.quick(k, s, w === 'fast' ? 0.97 : w === 'careful' ? 0.9 : 0.7).pts); });
  const chk = G => { const f = [], notes = []; if (E.XIDS.length !== 12 || E.XIDS.length * E.DISCN !== 36) f.push('not twelve games'); E.XIDS.forEach(id => { if (!(G[id] > 0)) { f.push('no gold mark for ' + id); return; } const hit = w => { const a = reach[id](w); return Math.round(100 * a.filter(v => v >= G[id]).length / a.length); }, fast = hit('fast'), slow = hit('slow');
      if (fast < 30) f.push(id + ' gold reached by the best pupil only ' + fast + '%'); if (slow > 12) f.push(id + ' gold reached by a weak pupil ' + slow + '%'); const care = hit('careful'); if (care < 8 || care > 70) f.push(id + ' gold reached by a careful pupil ' + care + '%'); notes.push(id + ' ' + fast + '/' + care + '/' + slow); });
    if (E.discs('gate', null) !== 0 || E.discs('gate', { played: 1 }) !== 1 || E.discs('gate', { played: 1, won: 1 }) !== 2 || E.discs('gate', { played: 1, won: 1, best: G.gate }) !== 3 || E.discNext('gate', { played: 1 }) !== 1 || E.discNext('gate', { played: 1, won: 1, best: 99 }) !== -1) f.push('disc rule');
    chk.note = notes.join(' · '); return f; };
  const f = chk(E.GOLD), note = chk.note, hard = {}; Object.keys(E.GOLD).forEach(k => { hard[k] = E.GOLD[k] * 3; }); gate('Q10 the discs', f, chk(hard), 'gold in 100 goes, best/careful/weak pupil: ' + note); }

// Q11 her own run: different orders, winners and tents for different pupils; the same pupil gets the same lesson back
{ const chk = who => { const f = [], seen = k => new Set(who.map(w => JSON.stringify(k(w)))).size; if (seen(w => E.plan(w)) < who.length * 0.99) f.push('plans repeat'); if (seen(w => E.duelWin(E.plan(w).duel)) < 20) f.push('winners repeat'); if (seen(w => E.tentSigns(E.plan(w).tent, 0).map(s => E.qStr([[s.c]]))) < 200) f.push('tent signs repeat'); if (seen(w => [0, 1, 2, 3, 4].map(i => E.qStr(E.raceOrder('mega', E.plan(w).mega, i).q))) < 300) f.push('megaphone lists repeat');
    if (!eq(E.plan(who[0]), E.plan(who[0]))) f.push('a pupil gets a new plan on reload'); return f; };
  gate('Q11 her own run', chk(WHO), chk(WHO.map(() => 'same@x')), '1000 pupils: different orders, tents and lantern winners; a reload gives the same lesson'); }

if (S) require('./gates-words.js')({ gate, E, S, SIM, fs, path, HOUR, SD });
console.log(out.join('\n')); console.log(all ? 'ALL GATES PASS' : 'GATES FAILED'); process.exit(all ? 0 : 1);
