/* J3 Lesson 9, The Tribunal: the gates. Run: node ks3-dt/tools/hour-kit/tribunal/gates.js
   Each gate has a control that MUST fail. The judging lives in hour/engine.js; this file only asks it questions. */
const fs = require('fs'), path = require('path');
const E = require('../../../platform/assets/tribunal/hour/engine.js').TribunalEngine, S = require('../../../platform/assets/tribunal/hour/strings.js').STRINGS;
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'tribunal', 'hour'), KIT = path.join(__dirname, '..');
const out = []; let all = true;
const gate = (name, ok, ctlFails, note) => { out.push((ok && ctlFails ? 'PASS ' : 'FAIL ') + name + ' · ' + note + (ctlFails ? '' : ' · CONTROL DID NOT FAIL')); all = all && ok && ctlFails; };
const WHO = []; for (let i = 1; i <= 1000; i++) WHO.push('pupil' + i + '@x');
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), wc = t => t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
const isPerm = (a, n) => a.length === n && a.slice().sort((x, y) => x - y).every((v, i) => v === i);
const ALL64 = []; for (let m = 0; m < 64; m++) ALL64.push([0, 1, 2, 3, 4, 5].map(b => (m >> b) & 1));

/* G1 the cases: three cases of six cards, a fact question and four safeguards each; the extra case has four cards.
   A card screen is the job line (6 words) plus the card, so a card is 19 words at most. */
{ const okCard = k => !!k.title && wc(k.title) <= 4 && !!k.text && wc(k.text) <= 19 && (k.made === 1) !== !!k.src && (!k.src || !!k.by);
  const okCase = (c, n) => !!c.name && !!c.lab && !!c.ask && c.cards.length === n && c.cards.every(okCard) && new Set(c.cards.map(k => k.title)).size === n;
  const full = c => okCase(c, 6) && !!c.big && c.lines.length >= 1 && c.guards.options.length === 4 && c.cards.every(k => k.side === 0 || k.side === 1) && c.cards.filter(k => k.src).length >= 2 && c.cards.filter(k => k.made).length >= 1;
  const jobW = wc(S.cs.cards.job), longest = Math.max.apply(null, S.cases.concat([S.shop.c]).map(c => Math.max.apply(null, c.cards.map(k => wc(k.text)))));
  const fileW = S.cases.map(c => wc(S.cs.file.job) + wc(c.big) + c.lines.reduce((a, l) => a + wc(l), 0));
  gate('G1 the cases', S.cases.length === 3 && S.cases.every(full) && okCase(S.shop.c, 4) && jobW + longest <= 25 && fileW.every(w => w <= 25),
    !okCase({ name: 'x', lab: 'x', ask: 'x', cards: S.cases[0].cards.slice(0, 5) }, 6) && !okCard({ title: 'A', text: 'Some text.', made: 1, src: 'S1', by: 'x' }),
    S.cases.length + ' cases, ' + S.cases.map(c => c.cards.length).join(' + ') + ' cards, extra case ' + S.shop.c.cards.length + '; longest card ' + longest + ' words + job ' + jobW + ' = ' + (jobW + longest) + ' (25 at most); case file screens ' + fileW.join(', ') + ' words; control (five cards; a card both made-up and sourced) is caught'); }

/* G2 the sources: every real figure names a source that is in SOURCES.md, and every number on it is in that source's entry */
{ const SRC = fs.readFileSync(path.join(__dirname, 'SOURCES.md'), 'utf8'), sec = {};
  SRC.split(/\n(?=S\d+\. )/).forEach(b => { const m = /^S\d+/.exec(b); if (m) sec[m[0]] = b; });
  const nums = t => (t.match(/\d[\d,.]*\d|\d/g) || []), inSec = (id, n) => !!sec[id] && new RegExp('(^|[^\\d.,])' + n.replace(/[.]/g, '\\.') + '(?![\\d])').test(sec[id]);
  const bad = it => !sec[it[0]] ? ['no entry ' + it[0]] : nums(it[1]).filter(n => !inSec(it[0], n)).map(n => it[0] + ' lacks ' + n + ' · ' + it[1]);
  const items = E.sourced(), faults = [].concat.apply([], items.map(bad));
  const PHR = [['S10', 'three seconds'], ['S10', 'one in four'], ['S3', 'five drops'], ['S5', '51'], ['S9', 'hints'], ['S8', 'image'], ['S11', '10 to 100']], noPhr = PHR.filter(p => !sec[p[0]] || sec[p[0]].toLowerCase().indexOf(p[1]) < 0);
  const loose = []; S.cases.concat([S.shop.c]).forEach(c => c.cards.forEach(k => { if (!k.src && !k.made) loose.push(k.title); })); S.headline.rounds.forEach(r => { if (!r.by) loose.push(r.fact); }); S.fact.items.forEach(it => { if (E.isFact(it) && (!it.src || !it.by)) loose.push(it.t); if (!E.isFact(it) && /\d/.test(it.t)) loose.push(it.t); });
  const used = Array.from(new Set(items.map(i => i[0]))).sort((a, b) => a.slice(1) - b.slice(1));
  if (faults.length) out.push(faults.map(x => '   ' + x).join('\n')); if (noPhr.length) out.push('   phrase not in source entry: ' + JSON.stringify(noPhr));
  gate('G2 the sources', faults.length === 0 && loose.length === 0 && noPhr.length === 0 && items.length >= 18 && Object.keys(sec).length === 11,
    bad(['S1', 'Data centres used about 9.9% of electricity.']).length === 1 && bad(['S99', 'x 5']).length === 1,
    items.length + ' sourced lines using ' + used.join(' ') + ' of ' + Object.keys(sec).length + ' entries; ' + faults.length + ' numbers not in their entry, ' + loose.length + ' figures without a source, ' + noPhr.length + ' of ' + PHR.length + ' word figures missing; control (a figure of 9.9%; a source S99) is caught'); }

/* G3 verdict against deciding card: only two pairings clash, and "Needs safeguards" never does */
{ const t = []; [0, 1, 2].forEach(v => [0, 1].forEach(s => { if (E.clash(v, s)) t.push([v, s]); }));
  const agree = [0, 1, 2].every(v => [0, 1].every(s => E.clash(v, s) === !E.backs(v, s))), naive = []; [0, 1, 2].forEach(v => [0, 1].forEach(s => { if (v !== s * 2) naive.push([v, s]); }));
  gate('G3 verdict against card', eq(t, [[0, 1], [2, 0]]) && agree && !E.clash(1, 0) && !E.clash(1, 1) && E.moved(0, 2) && !E.moved(1, 1), naive.length !== 2,
    'clashes: fine + Harmful card, harmful + Fine card; safeguards never clashes; control (a rule that flags every mismatch) flags ' + naive.length + ', not 2'); }

/* G4 the scale: all 64 ways to place six cards */
{ let badT = 0, maxA = 0; ALL64.forEach(s => { const c = E.counts(s), t = E.tilt(s), a = E.angle(s); maxA = Math.max(maxA, Math.abs(a));
    if (c[0] + c[1] !== 6 || t !== c[1] - c[0] || E.leanIdx(s) !== (t < 0 ? 0 : t ? 2 : 1) || Math.sign(a) !== Math.sign(t) || Math.abs(a) > 12) badT++; });
  const part = E.counts([1, 0, 1]), raw = E.tilt([1, 1, 1, 1, 1, 1]) * 4;
  gate('G4 the scale', badT === 0 && maxA === 12 && eq(part, [1, 2]) && E.leanIdx([]) === 1 && S.cs.cards.lean.length === 3, raw > 12,
    '64 placings, ' + badT + ' wrong; the beam turns ' + maxA + ' degrees at most; control (no limit) would turn ' + raw + ' degrees'); }

/* G5 was the gate for the Write your ruling extra, cut on 22 Dec. The number is kept so later gates keep theirs. */

/* G6 the label rule: the answer comes from two facts about each thing (did AI make it, does it look real) */
{ const L = S.label.items, needs = L.map(E.labelNeeds), whys = L.map(E.labelWhy), right = needs.map(x => x ? 1 : 0), allOn = L.map(() => 1);
  gate('G6 the label rule', L.length === 8 && needs.filter(Boolean).length >= 3 && needs.filter(x => !x).length >= 3 && [0, 1, 2].every(w => whys.indexOf(w) >= 0) && S.label.why.length === 3 && E.labelWrong(L, right).length === 0 && E.labelWrong(L, L.map(() => 0)).length === needs.filter(Boolean).length,
    E.labelWrong(L, allOn).length > 0, needs.filter(Boolean).length + ' of 8 need a label; all three reasons are used; control (label everything) has ' + E.labelWrong(L, allOn).length + ' wrong'); }

/* G7 the two-way sort: fact or opinion */
{ const F = S.fact.items, nf = F.filter(E.isFact).length;
  gate('G7 the two-way sort', F.length === 8 && nf === 4 && F.every(it => E.isFact(it) === !!it.src) && new Set(F.map(i => i.t)).size === 8, nf !== 8,
    nf + ' facts and ' + (8 - nf) + ' opinions; every fact names a source; control (always the first button) scores ' + nf + ' of 8'); }

/* G8 the energy order: four jobs, one right order, whatever order they are shown in */
{ const O = S.order.items, uniq = it => new Set(it.map(x => x.rank)).size === it.length, seq = []; let placed = [];
  while (placed.length < O.length) { const i = E.orderNext(O, placed); seq.push(O[i].rank); placed = placed.concat(i); }
  gate('G8 the energy order', O.length === 4 && uniq(O) && eq(seq, [1, 2, 3, 4]) && E.orderNext(O, [0, 1, 2, 3]) === -1 && S.order.facts.length === S.order.srcs.length, !uniq(O.concat([{ title: 'x', rank: 2 }])),
    'right order by rank: ' + seq.join(', ') + '; control (two jobs with the same rank) is caught'); }

/* G9 the fair headline: one fair piece a row; every loaded piece holds its loaded word; no fair piece holds one */
{ const R = S.headline.rounds, faults = []; let combos = 0, badCombos = 0;
  R.forEach((r, ri) => { const words = [].concat.apply([], r.slots.map(s => s.loaded.map(l => l.w.toLowerCase())));
    r.slots.forEach((s, si) => { if (s.loaded.length !== 2) faults.push('slot size'); s.loaded.forEach(l => { if (l.cap.indexOf(l.w) < 0) faults.push(l.cap + ' lacks ' + l.w); });
      words.forEach(w => { if (new RegExp('\\b' + w + '\\b', 'i').test(s.fair)) faults.push(s.fair + ' holds ' + w); }); if (!eq(E.choices(ri, si)[0], s.fair)) faults.push('choice 0'); });
    const pct = (r.fact.match(/\d+%/) || [''])[0]; if (!pct || E.headlineText(ri, [0, 0, 0]).indexOf(pct) < 0) faults.push('fair headline lacks ' + pct);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) { combos++; if (E.headlineBad(ri, [a, b, c]).length) badCombos++; } });
  if (faults.length) out.push('   ' + faults.join('; '));
  gate('G9 the fair headline', R.length === 2 && faults.length === 0 && combos === 54 && badCombos === 52 && E.loadedWord(0, 1, 1) === 'devoured', eq(E.headlineBad(0, [0, 1, 0]), [1]),
    R.length + ' headlines, ' + combos + ' ways to build them, ' + (combos - badCombos) + ' fair; ' + faults.length + ' faults; control (one loaded piece) is marked in its row'); }

/* G10 the orders of play: 1,000 pupils */
{ let badPlan = 0; const orders = new Set(), dudAt = [0, 0, 0, 0], fairAt = [0, 0, 0];
  WHO.forEach(w => { const p = E.plan(w); if (!p.guards.every(a => isPerm(a, 4)) || !isPerm(p.quick, 5) || !isPerm(p.fact, 8) || !isPerm(p.label, 8) || !isPerm(p.first, 8) || !isPerm(p.order, 4) || !isPerm(p.hand, 6) || !isPerm(p.rules, 4) || !isPerm(p.labels, 4) || !p.ev.every(a => isPerm(a, 6)) || p.ev.length !== 3 || !isPerm(p.sprint, E.sprintPool().length) || !p.headline.every(r => r.length === 3 && r.every(a => isPerm(a, 3))) || !isPerm(E.replay(8, w, 2), 8) || !eq(E.plan(w), p)) badPlan++;
    orders.add(p.guards[0].join('')); dudAt[p.guards[0].indexOf(E.guardDud(0))]++; fairAt[p.headline[0][0].indexOf(0)]++; });
  gate('G10 the orders of play', badPlan === 0 && orders.size >= 20 && dudAt.every(n => n > 150) && fairAt.every(n => n > 230) && E.guardDud(0) === 3 && E.guardReal(0, 2) && !E.guardReal(0, 3), !isPerm([0, 0, 1, 2], 4),
    '1,000 plans, ' + badPlan + ' faulty; ' + orders.size + ' of 24 safeguard orders used; the one that changes nothing sits in each place ' + dudAt.join(', ') + ' times; the fair piece ' + fairAt.join(', ') + '; control (a repeated place) is caught'); }

/* G11 the words: every sentence 14 words or fewer, help steps 10 words or fewer and one to three of them, no banned words */
{ const leaves = []; (function walk(o, p) { if (typeof o === 'string') leaves.push([p, o]); else if (o && typeof o === 'object') Object.keys(o).forEach(k => walk(o[k], p.concat(k))); })(S, []);
  const BAN = /\b(tap|tapping|trackpad|laptop|touch|swipe|your teacher will|awesome|click here)\b/i, COLOURBTN = /\b(green|yellow|amber|red|blue|white) (button|box)\b/i;
  const wc = t => t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length, sents = t => t.split(/(?<=[.?!])\s+/);
  const check = (p, t) => { const f = [], isHelp = /help/i.test(p[p.length - 2] || '') || /help/i.test(p[p.length - 1]) || /^helps$/i.test(p[p.length - 3] || '');   /* helps = one help list for each question */
    if (p[0] === 'teacher') return f;
    sents(t).forEach(s => { if (wc(s) > 14) f.push('long sentence'); });
    if (isHelp && /^\d+$/.test(p[p.length - 1]) && wc(t) > 10) f.push('long help step');
    if (/job/i.test(p[p.length - 1]) && wc(t) > 14) f.push('long job');
    if (BAN.test(t) || COLOURBTN.test(t)) f.push('banned word');
    if (/\s{2,}|^\s|\s$/.test(t) && p[0] !== 'jobLead') f.push('stray space');
    if (/[a-z]$/.test(t) && wc(t) > 5 && !/aria|tag|options|^words\.|title|^data\.|\.lab[A-Z]?|At$|\.cap[A-Z]?$/i.test(p.join('.'))) f.push('no full stop');
    return f; };
  const faults = []; leaves.forEach(([p, t]) => check(p, t).forEach(x => faults.push(p.join('.') + ': ' + x + ' · ' + t)));
  let helps = 0, badHelp = 0; (function walk(o) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (/^help/i.test(k) && Array.isArray(o[k])) { (Array.isArray(o[k][0]) ? o[k] : [o[k]]).forEach(h => { helps++; if (h.length < 1 || h.length > 3) badHelp++; }); } else walk(o[k]); }); })(S);
  const ctl = check(['x', 'say'], 'This sentence has far too many words in it for a pupil in Year 10 to read.').length && check(['x', 'say'], 'Tap the switch.').length && check(['x', 'help', '0'], 'This help step runs on for more than ten words in a row.').length;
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
  const QPICS = ['mind0', 'mind1', 'mind2', 'mind3'];
  const okQ = q => q.options.length === 4 && new Set(q.options).size === 4 && !!q.explain && q.stem.length > 5 && (!q.pic || QPICS.indexOf(q.pic) >= 0), bad = qs.filter(x => !okQ(x[1]));
  const lens = S.end.qs.map(q => { const L = q.options.map(o => o.length); return L[0] === Math.max.apply(null, L) && L[0] > 1.5 * Math.max.apply(null, L.slice(1)); }).filter(Boolean).length;
  gate('G13 the questions', bad.length === 0 && qs.length === 9 && S.end.qs.length === 5 && S.end.felt.length === 3 && S.end.feltOpts.length === 3 && S.end.enjoyOpts.length === 3 && lens <= 1,
    !okQ({ stem: 'What is a verdict?', options: ['a', 'a', 'b', 'c'], explain: 'x' }) && !okQ({ stem: 'What is a verdict?', options: ['a', 'b', 'c', 'd'], explain: 'x', pic: 'nopic' }),
    qs.length + ' questions, ' + bad.length + ' faulty; end questions where the right answer is far the longest: ' + lens + ' (at most 1); control (two answers the same, a picture that does not exist) is caught'); }

/* G15 the cross-examination: six claims, one card each, three stand and three break, the scale ends level; then Conor plays the cards himself */
{ const C = S.cx.claims, K = S.cases[0].cards, X = S.cx, tiltAt = order => { let t = 0, mx = 0; order.forEach(i => { t += E.cxSide(i) ? 1 : -1; mx = Math.max(mx, Math.abs(t)); }); return [mx, t]; };
  const one = C.every((c, i) => K.filter((k, j) => E.cxRight(i, j)).length === 1), sideOk = C.every((c, i) => K[c.card].side === E.cxSide(i));
  const run = tiltAt([0, 1, 2, 3, 4, 5]), steps = [1, 2, 3, 4, 5, 6].every(n => { const s = E.cxSides(n); return s.filter(x => x >= 0).length === n && Math.abs(E.tilt(s)) <= 2; });
  let badHand = 0; WHO.forEach(w => { if (!isPerm(E.plan(w).hand, 6)) badHand++; });
  const words = C.every(c => wc(c.say) <= 10 && wc(c.res) <= 8), plays = S.cases[0].guards.plays;
  const callOk = C.every((c, i) => E.cxCall(i, c.stands ? 0 : 1) && !E.cxCall(i, c.stands ? 1 : 0)) && X.conor.length === C.length && X.conor.every(l => wc(l) <= 10) && X.callOpts.length === 2;
  /* the neutral card titles say where a card comes from, never what it proves: no title may share a word of four letters or more with the claim it tests */
  const big = s => (s.toLowerCase().match(/[a-z]{4,}/g) || []).filter(w => ['maeve', 'conor'].indexOf(w) < 0), leak = C.filter(c => big(X.hand[c.card]).some(w => big(c.say).indexOf(w) >= 0)).length;
  const handOk = X.hand.length === 6 && X.about.length === 6 && new Set(X.hand).size === 6 && X.hand.every(h => wc(h) <= 3) && X.about.every(a => wc(a) <= 5);
  /* Conor plays: claims 4 to 6. His last card is the right one and it proves him or says the opposite; any earlier card is about something else. One right answer each time. */
  let nPlay = 0, badPlay = 0, proves = 0;
  X.plays.forEach((P, i) => P.forEach((pl, p) => { nPlay++; const last = p === P.length - 1, want = last ? (C[i].stands ? 0 : 1) : 2;
    if (pl.is !== want || (pl.card === C[i].card) !== last || [0, 1, 2].filter(j => E.cxPlayRight(i, p, j)).length !== 1 || !E.cxPlayRight(i, p, want)) badPlay++; if (pl.is === 0) proves++; }));
  const playOk = X.plays.length === 6 && X.plays.slice(0, 3).every(P => P.length === 0) && X.plays.slice(3).every(P => P.length >= 1) && X.playOpts.length === 3 && badPlay === 0 && new Set(X.plays.reduce((a, P) => a.concat(P.map(q => q.is)), [])).size === 3;
  gate('G15 the cross-examination', C.length === 6 && isPerm(C.map(c => c.card), 6) && C.filter(c => c.stands).length === 3 && one && sideOk && steps && run[0] <= 2 && run[1] === 0 && eq(E.cxSides(6), E.sidesOf(0)) && badHand === 0 && words &&
    plays.length === 4 && plays.every(b => b.length === 3 && b.every(l => wc(l) <= 10)) && X.stamps.length === 2 && callOk && handOk && leak === 0 && playOk,
    tiltAt([0, 2, 5, 1, 3, 4])[0] === 3 && !E.cxRight(0, 0) && !E.cxCall(0, 0) && proves < nPlay && !E.cxPlayRight(3, 0, 1),
    C.length + ' claims, each tested by one card; ' + C.filter(c => c.stands).length + ' stand; the scale never leans more than ' + run[0] + ' and ends at ' + run[1] + '; ' + leak + ' card titles give a claim away; Conor plays ' + nPlay + ' cards, ' + badPlay + ' with a wrong key; control (always "It proves his claim") is right on ' + proves + ' of ' + nPlay); }

/* G16 the term: every setting she can run */
{ const subs = []; for (let m = 0; m < 16; m++) subs.push([0, 1, 2, 3].filter(i => m & (1 << i)));
  const ok2 = subs.filter(E.termOk), L = S.term.lines, dud = E.guardDud(1);
  const off = ok2.every(r => eq(E.term(0, r), [0, 0, 0, 1])), onHelp = ok2.every(r => E.term(1, r)[3] === 0), best = Math.max.apply(null, ok2.map(r => E.termScore(E.term(1, r))));
  const mixed = ok2.every(r => [0, 1].every(on => { const t = E.term(on, r); return t.length === 4 && t.indexOf(0) >= 0 && t.indexOf(1) >= 0; }));
  const dudNothing = ok2.filter(r => r.indexOf(dud) < 0).every(r => eq(E.term(1, r), E.term(1, r.concat([dud])))) && E.termDud(1, [dud]) && !E.termDud(0, [dud]) && !E.termDud(1, [0, 1]);
  const fixes = [0, 1, 2].map(r => { const a = E.term(1, []), b = E.term(1, [r]); return a.map((x, i) => x !== b[i] ? i : -1).filter(i => i >= 0); });
  const titles = L.every(l => l.titles.length === 2 && l.titles.every(t => wc(t) <= 6));
  gate('G16 the term', L.length === 4 && ok2.length === 11 && off && onHelp && best === 3 && mixed && dudNothing && fixes.every(x => x.length === 1) && new Set(fixes.map(x => x[0])).size === 3 && titles && S.cases[1].guards.options.length === 4,
    E.termScore(E.term(1, [0, 1, 2])) === 4 && !E.termOk([0, 1, 2]),
    ok2.length + ' rule choices of two at most, helper on or off; best term ' + best + ' of 4; every term has a line that went well and one that went badly; each real rule fixes one line; the dud fixes none; control (three rules) would score 4 of 4 and is refused'); }

/* G17 the fact games: the study, higher or lower, the two numbers */
{ const hl = S.hl.rounds.map((r, i) => E.hlRight(i)), st = S.study.rounds.map(r => r.right), two = S.two;
  const back = S.hl.rounds.map(r => r.vals[0] > r.vals[1] ? 0 : 1), bars = S.hl.bars;
  const stOk = S.study.rounds.every((r, i) => [0, 1, 2].filter(p => E.studyRight(i, p)).length === 1 && r.bars.length === 2 && wc(r.ask) <= 11) && S.study.opts.length === 3;
  gate('G17 the fact games', eq(hl, [0, 0, 1, 1, 0]) && eq(st, [0, 2, 1]) && stOk && S.hl.opts.length === 2 && bars.length === 5 && bars.every(b => b.v > 0 && b.at >= 0 && b.at <= 4) && isPerm(bars.map(b => b.at), 5) &&
    S.hl.rounds.filter(r => r.own).every(r => r.own.length === 2 && eq(r.own.map(b => b.v), r.vals) && !!r.labOwn) &&
    two.nums.length === 2 && two.opts.length === 3 && two.helpRes.length === 3,
    !eq(back, hl),
    'higher or lower answers ' + hl.map(x => S.hl.opts[x]).join(', ') + ' from the figures; study answers ' + st.map(x => S.study.opts[x]).join(' / ') + '; control (the figures read backwards; every label swapped) is caught'); }

/* G18 the vote: every vote has its own front page, and only the paint condition is sent back */
{ const votes = [[0, -1], [2, -1], [1, 0], [1, 1], [1, 2], [1, 3]], pages = votes.map(v => E.votePage(v[0], v[1])), P = S.vote.pages;
  const notOk = votes.filter(v => !E.voteOk(v[0], v[1])), flat = new Set(votes.map(v => E.votePage(v[0], 0))).size;
  gate('G18 the vote', P.length === 6 && isPerm(pages.slice().sort(), 6) && new Set(pages).size === 6 && notOk.length === 1 && eq(notOk[0], [1, 3]) && E.voteDud(1, 3) && !E.voteDud(0, 3) && !E.voteDud(1, 0) &&
    P.every(p => wc(p.title) <= 7 && p.lines.length >= 2 && p.lines.length <= 3) && S.vote.opts.length === 3 && S.cases[2].guards.options.length === 4,
    flat < 6,
    pages.length + ' votes, ' + new Set(pages).size + ' front pages; sent back to vote again: ' + notOk.length + ' (the paint); control (a page that ignores the condition) gives ' + flat + ' pages, not 6'); }

/* G19 the deciding evidence: whatever her verdict, something on the screen can back it */
{ const sides = [0, 1, 2].map(k => E.sidesOf(k)), F = S.cases[2].facts, fs3 = F.map(i => sides[2][i]);
  const terms = []; for (let m = 0; m < 16; m++) { const r = [0, 1, 2, 3].filter(i => m & (1 << i)); if (E.termOk(r)) { terms.push(E.term(1, r)); terms.push(E.term(0, r)); } }
  const sets = [sides[0], fs3].concat(terms), stuck = sets.filter(s => ![0, 1, 2].every(v => E.canBack(v, s))).length;
  gate('G19 the deciding evidence', eq(E.counts(sides[0]), [3, 3]) && sides.every(s => s.length === 6 && s.every(x => x === 0 || x === 1)) && eq(F, [0, 1, 2, 4, 5]) && eq(fs3, [0, 0, 0, 1, 1]) && stuck === 0,
    !E.canBack(2, [0, 0, 0]),
    'Case 1 cards 3 Fine, 3 Harmful; Case 3 facts ' + fs3.map(x => S.sides[x]).join(', ') + '; ' + sets.length + ' sets of evidence checked, ' + stuck + ' where a verdict has nothing to back it; control (three Fine cards and a Harmful verdict) is caught'); }

/* G20 the opening clip: the bar fills in the three seconds the source gives; stopped before that is in time, at three seconds or after is too late */
{ const SRC = fs.readFileSync(path.join(__dirname, 'SOURCES.md'), 'utf8'), s10 = (SRC.split(/\n(?=S\d+\. )/).filter(b => /^S10\./.test(b))[0] || '').toLowerCase();
  const calls = [0, 400, 2999, 3000, 3001, 9000].map(ms => E.clipCall(ms)), lit = fs.readFileSync(path.join(HOUR, 'lesson.js'), 'utf8');
  gate('G20 the opening clip', E.clipMs === 3000 && s10.indexOf('three seconds') >= 0 && eq(calls, [0, 0, 0, 1, 1, 1]) && /three/.test(S.hook.winBig) && /three seconds/.test(S.hook.loseBig) && S.hook.stamps.length === 3 && E.clipMin === 2000 && E.clipMin < E.clipMs && /\{s\}/.test(S.hook.soonBig) && S.hook.helpSoon.length === 3 && /ms < E\.clipMin \? 2 : E\.clipCall\(ms\)/.test(lit) && !/hook\.g = [01];/.test(lit.replace(/s\.m\.hook\.g = 0;/, '').replace(/st\.m\.hook\.g = 1; st\.m\.hook\.t = E\.clipMs;/, '')),
    E.clipCall(3000) !== 0,
    'the bar fills in ' + (E.clipMs / 1000) + ' seconds (source S10 says three seconds); stops at 0, 0.4 and 2.999 seconds are in time, at 3, 3.001 and 9 seconds too late; a stop before ' + (E.clipMin / 1000) + ' seconds is called too soon and is no win; the page asks the engine; control (a stop at exactly three seconds called in time) is caught'); }


/* G14 the shared shell: the lesson's copies are the kit, byte for byte */
{ const same = ['shell.css', 'shell.js', 'sound.js'].filter(f => fs.readFileSync(path.join(HOUR, f)).equals(fs.readFileSync(path.join(KIT, f))));
  gate('G14 shell copies match the kit', same.length === 3, !fs.readFileSync(path.join(HOUR, 'engine.js')).equals(fs.readFileSync(path.join(KIT, 'shell.js'))), same.length + ' of 3 files identical; control (a different file) differs'); }

/* G21 the evidence a ruling rests on: per case four strong pieces (two each way), one opinion, one off the point; whatever her verdict, two strong pieces back it;
   and on strong evidence Ms Devlin's objection is always false, so the matching reply wins */
{ const digit = t => /\d/.test(t), EV = [0, 1, 2].map(k => E.evItems(k));
  const shape = its => its.length === 6 && its.filter(i => i.kind === 0 && i.side === 0).length === 2 && its.filter(i => i.kind === 0 && i.side === 1).length === 2 && its.filter(i => i.kind === 1).length === 1 && its.filter(i => i.kind === 2).length === 1 &&
    new Set(its.map(i => i.title)).size === 6 && its.filter(i => i.kind > 0).every(i => !digit(i.title + i.text) && wc(i.title) <= 4 && wc(i.text) <= 19);
  let badObj = 0, thin = 0, n = 0;
  EV.forEach((its, k) => [0, 1, 2].forEach(v => {
    const strong = its.filter(i => E.evWeak(i, v) === 0); if (strong.length < 2) thin++;
    strong.forEach(i => { [0, 1].forEach(t => { if (t && !i.obj2) return; const o = E.evObj(i, v, t); n++;
      if (!(o >= 1 && o <= 3) || (o === 3 && v === 1) || E.apOutcome(i, v, o, o - 1) !== 0) badObj++; });
      if (i.obj2 && E.evObj(i, v, 0) === E.evObj(i, v, 1)) badObj++; });
    its.filter(i => E.evWeak(i, v) !== 0).forEach(i => { if (E.evObj(i, v, 0) !== E.evWeak(i, v) || E.evObj(i, v, 1) !== E.evWeak(i, v)) badObj++; });
  }));
  const second = EV[1].filter(i => i.kind === 0).every(i => i.obj2 > 0), lims = EV[2].filter(i => i.kind === 0).every(i => !!i.lim && wc(i.lim) <= 10);
  const fake = EV[0].map(i => i.kind === 0 ? Object.assign({}, i, { side: 0 }) : i);
  gate('G21 the evidence', EV.every(shape) && badObj === 0 && thin === 0 && second && lims && S.ap.rule.length === 2 && S.ap.obj.length === 3 && S.ap.obj.every(o => o.length === 4) && S.ap.lim.replies.length === 3 && S.rest.taunts.length === 3,
    !shape(fake) && E.evWeak({ kind: 0, side: 1 }, 0) === 3 && E.evWeak({ kind: 0, side: 1 }, 1) === 0 && digit('It used 5 drops.'),
    '3 cases of 6 pieces; ' + n + ' objections on strong evidence checked, ' + badObj + ' that could be true; verdicts with fewer than two strong pieces: ' + thin + '; control (four pieces on one side; a piece that points away from the verdict; a digit in an opinion) is caught'); }

/* G22 the appeal: every reply to every objection has one outcome, giving in is always open, and every ruling ends standing however badly she plays */
{ let bad = 0, n = 0, longest = 0, stuck = 0;
  [0, 1, 2].forEach(k => { const its = E.evItems(k); its.forEach(it => [0, 1, 2].forEach(v => [0, 1].forEach(t => { const o = E.evObj(it, v, t), weak = E.evWeak(it, v) !== 0, res = [0, 1, 2, 3].map(r => E.apOutcome(it, v, o, r)); n++;
    const want = [0, 1, 2].map(r => r === o - 1 ? (weak ? 1 : 0) : 2).concat([weak ? 3 : 4]); if (!eq(res, want)) bad++; }))); });
  /* the worst pupil: always rests on the first open piece and always defends it */
  const play = (its, order, v) => { const badE = []; for (let round = 1; round <= 8; round++) { const open = order.filter(i => !E.evShut(its[i], i, v, badE)); if (!open.length) return 99; const i = open[0], o = E.evObj(its[i], v, 0), r = E.apOutcome(its[i], v, o, o - 1); if (r === 0) return round; badE.push(i); } return 99; };
  WHO.slice(0, 200).forEach(w => { const p = E.plan(w); [0, 1, 2].forEach(k => [0, 1, 2].forEach(v => { const r = play(E.evItems(k), p.ev[k], v); if (r > 8) stuck++; if (r > longest && r < 99) longest = r; })); });
  const allWeak = E.evItems(0).map(i => ({ title: i.title, text: i.text, kind: 1, side: -1 }));
  gate('G22 the appeal', bad === 0 && stuck === 0 && longest <= 5 && E.limRight(0) && !E.limRight(1) && !E.limRight(2),
    play(allWeak, [0, 1, 2, 3, 4, 5], 1) === 99 && E.apOutcome(E.evItems(0)[4], 1, 1, 0) === 1,
    n + ' objections, four replies each, ' + bad + ' wrong outcomes; 1,800 worst-case appeals, ' + stuck + ' never stand, the longest takes ' + longest + ' rulings; control (six opinions and nothing else) never stands, and an opinion defended as fact is overturned'); }

/* G23 Appeal judge: ten levels of generated rulings */
{ let bad = 0, sets = 0, same = 0;
  const all = E.judgeAll(), key = x => x.k + '' + x.v + x.e;
  WHO.slice(0, 200).forEach(w => { for (let L = 1; L <= E.judgeLevels; L++) for (let a = 0; a < 3; a++) { const set = E.judgeSet(L, w, a); sets++;
    const st = set.filter(x => x.why === 0).length, cl = set.filter(x => x.why === 3).length;
    if (set.length !== L + 2 || new Set(set.map(key)).size !== set.length || st !== Math.floor((L + 2) / 2) || st < 1 || set.length - st < 1 || (L < 3 && cl > 0) || (L >= 3 && cl < 1) ||
      set.some(x => x.why !== E.evWeak(E.evItems(x.k)[x.e], x.v) || !E.judgeRight(x, x.why === 0 ? 0 : 1, x.why - 1) || E.judgeRight(x, x.why === 0 ? 1 : 0, 0) && x.why !== 1 || [0, 1, 2].filter(y => E.judgeRight(x, 1, y)).length !== (x.why ? 1 : 0))) bad++;
    if (a === 1 && eq(set.map(key), E.judgeSet(L, w, 0).map(key))) same++; } });
  /* the long run: every ruling once, a new order for each run */
  let runBad = 0, runSame = 0, runs = 0; const allKeys = all.map(key).sort().join();
  const runOK = r => r.length === all.length && r.map(key).sort().join() === allKeys;
  WHO.slice(0, 200).forEach(w => { for (let a = 0; a < 3; a++) { const r = E.judgeRun(w, a); runs++; if (!runOK(r) || r.some(x => x.why !== E.evWeak(E.evItems(x.k)[x.e], x.v))) runBad++; if (a && eq(r.slice(0, 5).map(key), E.judgeRun(w, 0).slice(0, 5).map(key))) runSame++; } });
  const runCtl = !runOK(all.slice(1).concat(all[1])) && !runOK(all.slice(0, 53));
  gate('G23 Appeal judge', runBad === 0 && runSame < runs / 100 && all.length === 54 && bad === 0 && same < sets / 100 && E.judgeLevels === 10 && S.judge.whys.length === 3 && S.judge.truth.length === 4 && S.judge.opts.length === 2,
    runCtl && !E.judgeRight({ why: 1 }, 0, 0) && !E.judgeRight({ why: 3 }, 1, 0) && !E.judgeRight({ why: 0 }, 1, 2),
    all.length + ' possible rulings; ' + sets + ' level sets checked, ' + bad + ' faulty, ' + same + ' second tries the same as the first; ' + runs + ' long runs checked, ' + runBad + ' faulty, ' + runSame + ' starting the same as the run before; control (a run with a ruling twice; a run one short; weak evidence stamped sound; the wrong reason; strong evidence overturned) is refused'); }

/* G24 the sprint and the stop game */
{ const pool = E.sprintPool(), facts = pool.filter(x => x.fact), ops = pool.filter(x => !x.fact), src = E.sourced().map(a => a[1]);
  const unsourced = facts.filter(x => !src.some(t => t.indexOf(x.t) >= 0)), digits = ops.filter(x => /\d/.test(x.t) && S.fact.more.indexOf(x.t) >= 0);
  gate('G24 the sprint and the stop game', pool.length >= 24 && facts.length >= 12 && ops.length >= 12 && new Set(pool.map(x => x.t)).size === pool.length && unsourced.length === 0 && digits.length === 0 && pool.every(x => wc(x.t) <= 19) &&
    S.fact.more.length === 10 && E.sprintMs === 60000 && E.sprintCost === 5000 && WHO.slice(0, 50).every(w => isPerm(E.replay(pool.length, w, 1), pool.length)) &&
    E.stopGap(2999) === 1 && E.stopGap(3000) === -1 && E.stopGap(0) === 3000 && E.stopBetter(2900, 2000) && !E.stopBetter(3100, 2000) && !E.stopBetter(1000, 2900) && E.stopBetter(2000, 0),
    !src.some(t => t.indexOf('AI is bad for the planet.') >= 0) && E.stopGap(3001) === -1,
    pool.length + ' sentences: ' + facts.length + ' facts, every one from a sourced line, and ' + ops.length + ' opinions, none with a figure; control (an opinion is not in the sourced list; a stop after three seconds does not count) is caught'); }

/* G25 Hang up in time: two sets of six calls, two real in each; each scam has one first sign; the best play scores 18 and no lazy plan comes near it */
{ const T = S.scam, note = []; let ok = T.tags.length === 6 && Array.isArray(T.calls2), ctl = true;
  [T.calls, T.calls2 || []].forEach(K => { const scams = K.filter(c => c.sign >= 0), real = K.filter(c => c.sign < 0);
    const best = K.reduce((a, c) => a + (c.sign < 0 ? E.scamScore(c, c.lines.length - 1, false) : E.scamScore(c, c.sign, true)), 0);
    const hangAll = K.reduce((a, c) => a + E.scamScore(c, 0, true), 0), listenAll = K.reduce((a, c) => a + E.scamScore(c, c.lines.length - 1, false), 0);
    const tags = new Set(); K.forEach(c => c.lines.forEach((l, at) => [true, false].forEach(h => { if (h || at === c.lines.length - 1) tags.add(E.scamTag(c, at, h)); })));
    const shape = K.length === 6 && real.length === 2 && K.every(c => c.lines.length === 4 && c.lines.every(l => wc(l) <= 12) && wc(c.why) <= 12 && wc(c.who) <= 3 && c.sign >= -1 && c.sign <= 3) && new Set(scams.map(c => c.sign)).size === scams.length;
    let badPlan = 0; WHO.forEach(w => { if (!isPerm(E.plan(w).scam, K.length)) badPlan++; });
    ok = ok && shape && best === 18 && tags.size === 6 && badPlan === 0 && E.scamScore(scams[0], scams[0].sign, true) === 3 && E.scamScore(real[0], 0, true) === 0;
    ctl = ctl && hangAll < 9 && listenAll < 9;
    note.push(K.length + ' calls, ' + real.length + ' real; first signs at lines ' + scams.map(c => c.sign + 1).join(', ') + '; best play ' + best + '; ' + tags.size + ' outcomes; hang up at once scores ' + hangAll + ', hear all out scores ' + listenAll); });
  const all = T.calls.concat(T.calls2 || []), whos = new Set(all.map(c => c.who)), firsts = new Set(all.map(c => c.lines[0]));
  gate('G25 hang up in time', ok && whos.size === 12 && firsts.size === 12 && /calls2 : T\.calls/.test(fs.readFileSync(path.join(HOUR, 'lesson.js'), 'utf8')), ctl, 'two sets, no caller twice · ' + note.join(' · ')); }

/* G26 Case 1, round 9: one claim has a two-card trick (the right card is the claim's own, the other is about something else); Conor's last words hold exactly one lie, and the card shows the times that catch it */
{ const X = S.cx, C = X.claims, L = X.last, tr = C.map((c, i) => E.cxTrick(i)), at = tr.findIndex(x => x >= 0);
  const trickOk = tr.filter(x => x >= 0).length === 1 && tr[at] === C[at].card && X.plays[at].length === 2 && X.plays[at][0].is === 2 && X.plays[at][0].card !== C[at].card && !!C[at].stands;
  const lastOk = Q => Q.lines.length === 3 && [0, 1, 2].filter(j => +j === Q.lie).length === 1 && new Set(Q.lines).size === 3;
  const raw = X.raw[3] || '', times = /4\.10pm/.test(raw) && /8\.30pm/.test(raw) && /8\.32pm/.test(raw) && /4\.10pm/.test(L.res) && /8\.30pm/.test(L.res);
  const lieOne = [0, 1, 2].filter(j => E.cxLie(j)).length === 1 && E.cxLie(L.lie) && /hour/.test(L.lines[L.lie]);
  const words = L.lines.every(l => wc(l) <= 9) && X.dare.opts.length === 2 && L.pts.length === 2 && L.stamps.length === 2;
  gate('G26 the dare, the trick and the last words', trickOk && lastOk(L) && times && lieOne && words, !lastOk({ lines: L.lines, lie: 3 }) && !lastOk({ lines: L.lines.slice(0, 2), lie: 1 }),
    'trick on claim ' + (at + 1) + ' (card ' + tr[at] + ' proves it, card ' + X.plays[at][0].card + ' is the trick); last words: 3 lines, the lie is line ' + (L.lie + 1) + ', the card shows all three times; control (no lie; two lines) is caught'); }

/* G27 Case 3, round 9, the knockout: for every seat, every verdict and three plays. Two fakes go out. Each duel sets one card of each side against the other.
   Under a verdict with a side, each duel has exactly one card that argues against it; Ms Devlin bluffs in exactly one duel (she backs that card) and means it in the other.
   A pick that argues against the verdict is never praised. Under the middle verdict nothing argues against it, and no line says so. */
{ let n = 0, bad = 0, finals = 0; const lines = new Set();
  const check = (move) => { let b = 0; WHO.slice(0, 200).forEach(w => { const P = E.plan(w); [0, 1, 2].forEach(r => { const ord = r ? E.replay(6, w, 'ev2r' + r) : P.ev[2], it = E.evItems(2), fakes = E.koFakes(2), pairs = E.koPairs(2, ord);
    const flat = pairs[0].concat(pairs[1]);
    if (fakes.length !== 2 || new Set(flat).size !== 4 || flat.some(i => it[i].kind) || pairs.some(p => it[p[0]].side === it[p[1]].side)) b++;
    [0, 1, 2].forEach(v => { const wk = i => E.evWeak(it[i], v) ? 1 : 0; let bluffs = 0; n++;
      pairs.forEach((p, st) => { const mv = move(2, v, r, st, p, ord), weakN = wk(p[0]) + wk(p[1]);
        if (v !== 1) { if (weakN !== 1 || mv.mode !== 1 || mv.bluff !== wk(mv.card)) b++; bluffs += mv.bluff; }
        else if (weakN !== 0 || mv.mode !== (st ? 2 : 1) || mv.bluff !== (st ? 1 : 0)) b++;
        p.forEach(pick => { const R = E.koReveal(2, v, st, p, mv, pick); lines.add(R.w);
          if (wk(pick) && (R.s === 0 || R.s === 2)) b++; if (!wk(pick) && v !== 1 && (R.s === 1 || R.s === 3)) b++;
          if (R.fell !== (mv.bluff && (mv.mode === 1 ? pick === mv.card : pick !== mv.card) ? 1 : 0)) b++;
          if (v === 1 && [5, 6, 7, 8].indexOf(R.w) < 0) b++; }); });
      if (v !== 1 && bluffs !== 1) b++;
      pairs[0].forEach(x => pairs[1].forEach(y => { const fp = [x, y], mv = move(2, v, r, 2, fp, ord), weakN = wk(x) + wk(y); finals++;
        if ((weakN === 1) !== (mv.mode === 1) || (mv.mode === 1 && (!wk(mv.card) || !mv.bluff)) || (mv.mode !== 1 && mv.mode !== 0)) b++;
        fp.forEach(pick => { const R = E.koReveal(2, v, 2, fp, mv, pick); lines.add(R.w); if (wk(pick) && (R.s === 0 || R.s === 2 || R.w === 9)) b++; if (!wk(pick) && (R.s === 1 || R.w === 10 || R.w === 2)) b++; }); })); }); }); }); return b; };
  bad = check(E.koMove); const K = S.rest.ko;
  const ctl = check((k, v, r, st, p, ord) => { const m = E.koMove(k, v, r, st, p, ord); return st === 0 && m.mode === 1 ? { mode: 1, card: p[0] === m.card ? p[1] : p[0], bluff: m.bluff } : m; });
  gate('G27 the knockout: bluffs and reveals', bad === 0 && lines.size === K.why.length && K.stamps.length === 5 && K.round.length === 3 && K.says.length === 3 && K.marks.length === 2 && K.why.every(l => wc(l) <= 12), ctl > 0,
    n + ' seat-play-verdicts, ' + finals + ' finals, ' + bad + ' faults; all ' + lines.size + ' of ' + K.why.length + ' reveal lines are reached; control (she backs the other card in duel 1) is caught ' + ctl + ' times'); }

/* G28 the appeal, round 9: three comebacks for each ruling, comeback j answers objection j + 1 (the engine's rule is unchanged, G22); double or nothing shows the doubled bet */
{ const A = S.ap, comeOk = Q => Q.length === 3 && Q.every(r => r.length === 3 && new Set(r).size === 3 && r.every(l => wc(l) <= 9));
  const dbl = [A.stakeWon2, A.stakeLost2].every(L => L.length === 3 && L.every((l, i) => new RegExp('\\b' + (2 * (i + 1)) + ' points').test(l)));
  const it = E.evItems(0)[0], answers = [1, 2, 3].every(t => E.apOutcome(it, 1, t, t - 1) !== 2 && [0, 1, 2].filter(j => E.apOutcome(it, 1, t, j) !== 2).length === 1);
  gate('G28 comebacks and double or nothing', comeOk(A.come) && dbl && answers && A.dnd.opts.length === 2 && A.dnd.says.length === 2, !comeOk(A.come.slice(0, 2)) && !comeOk([A.come[0], A.come[1], [A.come[2][0], A.come[2][0], A.come[2][2]]]),
    '3 rulings x 3 comebacks, one answers each objection; doubled bets of 2, 4 and 6 points; control (two rulings; a comeback twice) is caught'); }

console.log(out.join('\n')); console.log(all ? 'ALL GATES PASS' : 'GATES FAILED'); process.exit(all ? 0 : 1);
