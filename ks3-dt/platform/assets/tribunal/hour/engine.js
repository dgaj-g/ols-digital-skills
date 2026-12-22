/* J3 Lesson 9, The Tribunal: the judging routines. No page code here, so the gates can run every routine in Node.
   Sides of the scale: 0 = Fine, 1 = Harmful. Verdicts: 0 = Clearly fine, 1 = Needs safeguards, 2 = Clearly harmful.
   Opinions are never marked. What IS judged: does her deciding card sit on the side her verdict points to (clash),
   the fact questions, fact or opinion, the label rule, the me-first rule, the energy order and the fair headline. */
(function (g) {
  'use strict';
  var S = typeof window !== 'undefined' ? window.STRINGS : require('./strings.js').STRINGS;
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function perm(n, r) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function seedOf(who) { return hash('tribunal|' + who); }

  /* ---- the scale ---- */
  function counts(sides) { var a = 0, b = 0; (sides || []).forEach(function (s) { if (s === 0) a++; else if (s === 1) b++; }); return [a, b]; }
  function tilt(sides) { var c = counts(sides); return c[1] - c[0]; }               /* above 0: Harmful is heavier */
  function leanIdx(sides) { var t = tilt(sides); return t < 0 ? 0 : t === 0 ? 1 : 2; }
  function angle(sides) { var t = tilt(sides) * 4; return t > 12 ? 12 : t < -12 ? -12 : t; }   /* degrees the beam turns; never more than 12 */

  /* ---- verdict against deciding card ---- */
  function clash(v, side) { return (v === 0 && side === 1) || (v === 2 && side === 0); }
  function backs(v, side) { return v === 0 ? side === 0 : v === 2 ? side === 1 : true; }
  function canBack(v, sides) { return sides.some(function (s) { return backs(v, s); }); }
  function moved(gut, v) { return gut !== v; }
  function tally(picks) { var t = [0, 0, 0]; picks.forEach(function (p) { if (p >= 0 && p < 3) t[p]++; }); return t; }

  /* ---- safeguards: the last one listed in each case changes nothing ---- */
  function guardDud(k) { return S.cases[k].guards.options.length - 1; }
  function guardReal(k, i) { return i >= 0 && i < guardDud(k); }

  /* ---- Case 1: cross-examine Conor. Each claim is tested by one card. A claim that stands puts its card on Fine; one that breaks, on Harmful. ---- */
  function cxRight(i, card) { return S.cx.claims[i].card === +card; }
  function cxSide(i) { return S.cx.claims[i].stands ? 0 : 1; }
  function cxSides(n) { var s = S.cases[0].cards.map(function () { return -1; }); for (var i = 0; i < n && i < S.cx.claims.length; i++) s[S.cx.claims[i].card] = cxSide(i); return s; }
  /* the way each card points, for the deciding evidence and for Write your ruling */
  function sidesOf(k) { return S.cases[k].cards.map(function (c) { return c.side; }); }

  /* ---- Case 2: predict the study, then run a term ---- */
  function studyRight(i, pick) { return S.study.rounds[i].right === +pick; }
  /* one result per report line: 0 went well, 1 went badly. Helper off: only the help line goes badly.
     Helper on: the help line goes well, and each other line goes badly unless the rule that fixes it is switched on. */
  function term(on, rules) {
    return S.term.lines.map(function (l) { return l.fix < 0 ? (on ? 0 : 1) : (on && rules.indexOf(l.fix) < 0 ? 1 : 0); });
  }
  function termOk(rules) { return rules.length <= 2; }
  function termScore(lines) { return lines.filter(function (x) { return x === 0; }).length; }
  function termDud(on, rules) { return !!on && rules.indexOf(guardDud(1)) >= 0; }

  /* ---- Case 3: higher or lower, the two numbers, the vote ---- */
  function hlRight(i) { var v = S.hl.rounds[i].vals; return v[1] > v[0] ? 0 : 1; }     /* 0 = Higher, 1 = Lower */
  /* votes: 0 let them build, 1 build with one condition, 2 refuse. Front pages: 0 built, 1 refused, 2 to 5 the four conditions. */
  function votePage(v, cond) { return v === 0 ? 0 : v === 2 ? 1 : 2 + cond; }
  /* ---- the opening clip: the AI needs about three seconds of her voice (source S10). Stopped before that is in time; at three seconds or after is too late ---- */
  var CLIP_MS = 3000;
  function clipCall(ms) { return ms < CLIP_MS ? 0 : 1; }
  function voteDud(v, cond) { return v === 1 && cond === guardDud(2); }
  function voteOk(v, cond) { return v === 0 || v === 2 || (v === 1 && guardReal(2, cond)); }

  /* ---- the extras ---- */
  function isFact(item) { return !!item.fact; }
  function labelNeeds(item) { return !!(item.ai && item.real); }
  function labelWhy(item) { return item.ai && item.real ? 0 : item.ai ? 1 : 2; }
  function labelWrong(items, on) { var w = []; items.forEach(function (it, i) { if (!!on[i] !== labelNeeds(it)) w.push(i); }); return w; }
  function orderNext(items, placed) { var best = -1; items.forEach(function (it, i) { if (placed.indexOf(i) < 0 && (best < 0 || it.rank < items[best].rank)) best = i; }); return best; }
  function choices(round, slot) { var s = S.headline.rounds[round].slots[slot]; return [s.fair].concat(s.loaded.map(function (l) { return l.cap; })); }   /* choice 0 is the fair one */
  function loadedWord(round, slot, c) { return c > 0 ? S.headline.rounds[round].slots[slot].loaded[c - 1].w : ''; }
  function headlineBad(round, sel) { var b = []; S.headline.rounds[round].slots.forEach(function (s, i) { if (sel[i] !== 0) b.push(i); }); return b; }
  function headlineText(round, sel) { return S.headline.rounds[round].slots.map(function (s, i) { return sel[i] >= 0 ? choices(round, i)[sel[i]] : '…'; }).join(' '); }

  /* ---- the appeal. Evidence a ruling can rest on: kind 0 strong, 1 an opinion, 2 off the point. A card of the case brings its own words, source and side. ---- */
  function evItems(k) {
    return S.ev[k].map(function (e) {
      if (e.card === undefined) return { title: e.title, text: e.text, kind: e.kind, side: -1 };
      var c = S.cases[k].cards[e.card];
      return { title: c.title, text: c.text, by: c.by || '', src: c.src || '', side: c.side, kind: 0, card: e.card, obj: e.obj, obj2: e.obj2 || 0, alt: e.alt || 0, lim: e.lim || '' };
    });
  }
  /* why evidence is weak under a verdict: 0 it is strong, 1 it is an opinion, 2 it is off the point, 3 it points away from the verdict */
  function evWeak(it, v) { return it.kind === 1 ? 1 : it.kind === 2 ? 2 : clash(v, it.side) ? 3 : 0; }
  function objFix(it, o, v) { return o === 3 && v === 1 ? it.alt : o; }
  /* what Ms Devlin objects: the true weakness if there is one; on strong evidence she tries a false one. n = 1 is her second try. */
  function evObj(it, v, n) { var w = evWeak(it, v); return w ? w : objFix(it, n ? it.obj2 : it.obj, v); }
  /* replies: 0 it is a fact, 1 it is about this case, 2 it backs my verdict, 3 I give in. Reply r answers objection r + 1.
     Result: 0 the ruling stands, 1 overturned, 2 the reply misses her point, 3 a fair give-in, 4 gave in on strong evidence. */
  function apOutcome(it, v, objType, reply) {
    var weak = evWeak(it, v) !== 0;
    if (+reply === 3) return weak ? 3 : 4;
    if (+reply !== objType - 1) return 2;
    return weak ? 1 : 0;
  }
  function limRight(reply) { return +reply === 0; }
  /* ruling again: evidence the judges have thrown out stays shut while it is still weak under the verdict she holds now */
  function evShut(it, i, v, bad) { return bad.indexOf(i) >= 0 && evWeak(it, v) !== 0; }
  /* Case 1: does Conor's claim stand (call 0) or break (call 1)? */
  function cxCall(i, j) { return (+j === 0) === !!S.cx.claims[i].stands; }

  /* ---- Appeal judge: every ruling there is (case, verdict, evidence) and whether it stands ---- */
  function judgeAll() {
    var out = [];
    for (var k = 0; k < S.ev.length; k++) { var its = evItems(k); for (var v = 0; v < 3; v++) for (var e = 0; e < its.length; e++) out.push({ k: k, v: v, e: e, why: evWeak(its[e], v) }); }
    return out;
  }
  var JUDGE_LEVELS = 10;
  function judgeN(level) { return level + 2; }
  /* a level's rulings: half stand, the rest fall; a ruling that points the wrong way only comes from level 3 on, and from then on every level has one */
  function judgeSet(level, who, attempt) {
    var r = rng(hash('tribunal|judge|' + who + '|' + level + '|' + (attempt || 0))), all = judgeAll(), n = judgeN(level), nS = Math.floor(n / 2), out = [];
    function draw(pool, m) { var o = perm(pool.length, r); for (var i = 0; i < m && i < pool.length; i++) out.push(pool[o[i]]); }
    draw(all.filter(function (x) { return x.why === 0; }), nS);
    if (level >= 3) { draw(all.filter(function (x) { return x.why === 3; }), 1); draw(all.filter(function (x) { return x.why === 1 || x.why === 2; }), n - nS - 1); }
    else draw(all.filter(function (x) { return x.why === 1 || x.why === 2; }), n - nS);
    return perm(out.length, r).map(function (i) { return out[i]; });
  }
  /* the long run: every ruling there is, once each, in a new order for each run */
  function judgeRun(who, attempt) { var all = judgeAll(), o = perm(all.length, rng(hash('tribunal|run|' + who + '|' + (attempt || 0)))); return o.map(function (i) { return all[i]; }); }
  /* stamp 0 = it stands, 1 = overturn it, with the reason (0 opinion, 1 off the point, 2 backs the other side) */
  function judgeRight(x, stamp, why) { return +stamp === 0 ? x.why === 0 : x.why === +why + 1; }

  /* ---- Fact or opinion sprint: the eight sorted sentences, sourced cards (words not typed twice) and more opinions ---- */
  var SPRINT_MS = 60000, SPRINT_COST = 5000;
  function sprintPool() {
    var out = S.fact.items.map(function (it) { return { t: it.t, fact: !!it.fact }; });
    [[0, 5], [1, 1], [1, 3], [2, 1], [2, 2], [2, 4]].forEach(function (a) { out.push({ t: S.cases[a[0]].cards[a[1]].text, fact: true }); });
    out.push({ t: S.shop.c.cards[2].text, fact: true }); out.push({ t: S.order.facts[1], fact: true });
    S.fact.more.forEach(function (t) { out.push({ t: t, fact: false }); });
    return out;
  }
  /* ---- Beat the three seconds: how far short of the line she stopped; -1 if she ran over ---- */
  function stopGap(ms) { return ms < CLIP_MS ? CLIP_MS - ms : -1; }
  function stopBetter(ms, best) { return stopGap(ms) >= 0 && (!(best > 0) || stopGap(ms) < stopGap(best)); }

  /* ---- every real figure names its source: the list the gates check against SOURCES.md ---- */
  function sourced() {
    var out = [];
    S.cases.concat([S.shop.c]).forEach(function (c) { c.cards.forEach(function (k) { if (k.src) out.push([k.src, k.text + ' ' + k.by]); }); });
    S.fact.items.forEach(function (it) { if (it.src) out.push([it.src, it.t]); });
    S.order.facts.forEach(function (t, i) { out.push([S.order.srcs[i], t]); });
    S.headline.rounds.forEach(function (r) { out.push([r.src, r.fact]); });
    out.push(['S10', S.hook.winBig + ' ' + S.hook.loseBig]);
    out.push([S.study.src, S.study.lab + ' ' + S.study.by]);
    S.study.rounds.forEach(function (r) { out.push([S.study.src, r.show]); });
    S.hl.rounds.forEach(function (r) { out.push([r.labSrc, r.lab]); out.push([r.src, r.show + ' ' + r.by]); (r.own || []).forEach(function (b) { out.push([r.src, b.cap + ' ' + b.txt]); }); });
    S.hl.bars.forEach(function (b) { out.push([b.src, b.cap + ' ' + b.txt]); });
    S.two.nums.forEach(function (n) { out.push([n.src, n.text + ' ' + n.by]); });
    return out;
  }

  /* ---- the order each pupil meets things in ---- */
  function plan(who) {
    var r = rng(seedOf(who));
    var p = { guards: [perm(4, r), perm(4, r), perm(4, r)], quick: perm(5, r), fact: perm(8, r), label: perm(8, r), first: perm(8, r), order: perm(4, r),
      headline: [[perm(3, r), perm(3, r), perm(3, r)], [perm(3, r), perm(3, r), perm(3, r)]], hand: perm(6, r), rules: perm(4, r), labels: perm(4, r) };
    /* added 22 Dec: drawn after everything above, so no earlier order changes */
    p.ev = [perm(6, r), perm(6, r), perm(6, r)]; p.sprint = perm(sprintPool().length, r); p.scam = perm(S.scam.calls.length, r);
    return p;
  }
  /* ---- added 22 Dec (the fun fixes) ---- */
  var CLIP_MIN = 2000;   /* the opening clip stopped before two seconds: safe, but no dare, so that is no win */
  /* Case 1 twist: for the last three claims Conor plays cards himself. is: 0 = it proves his claim, 1 = it says the opposite, 2 = it is about something else. */
  function cxPlays(i) { return S.cx.plays[i] || []; }
  function cxPlayRight(i, p, j) { var pl = cxPlays(i)[p]; return !!pl && pl.is === +j; }
  /* Hang up in time: a call has one first sign (its line number) or none (-1). at = the line on the screen when she hung up. */
  function scamScore(c, at, hung) { if (c.sign < 0) return hung ? 0 : 3; if (!hung) return 0; return at === c.sign ? 3 : 1; }
  function scamTag(c, at, hung) { if (c.sign < 0) return hung ? 4 : 5; if (!hung) return 3; return at === c.sign ? 0 : at < c.sign ? 1 : 2; }
  /* ---- added 22 Dec, round 9 ---- */
  /* Case 1: the claim where Conor plays two cards at once: the card that proves him (the other is the trick), or -1 */
  function cxTrick(i) { var p = cxPlays(i); return p.length === 2 ? p[1].card : -1; }
  function cxLie(j) { return +j === S.cx.last.lie; }
  /* Case 3 knockout. The two cards that are not evidence go out first; the four real cards meet in two duels, one from each side in each. */
  function koFakes(k) { var o = []; evItems(k).forEach(function (it, i) { if (it.kind) o.push(i); }); return o; }
  function koPairs(k, ord) { var it = evItems(k), s = [[], []]; ord.forEach(function (i) { if (!it[i].kind) s[it[i].side ? 1 : 0].push(i); }); return [[s[0][0], s[1][0]], [s[1][1], s[0][1]]]; }
  /* Ms Devlin's move on a pair (stage 0 and 1 the duels, 2 the final). mode 0 she says nothing, 1 she backs a card, 2 she attacks a card.
     bluff 1 = doing as she says would hurt (or, with nothing to lose, she attacks good evidence). In one duel she bluffs, in the other she means it. */
  function koMove(k, v, r, stage, pair, ord) {
    var it = evItems(k), w0 = evWeak(it[pair[0]], v) ? 1 : 0, w1 = evWeak(it[pair[1]], v) ? 1 : 0, flip = (ord[0] + r) % 2;
    if (stage === 2) return w0 !== w1 ? { mode: 1, card: pair[w0 ? 0 : 1], bluff: 1 } : { mode: 0, card: -1, bluff: 0 };
    if (w0 === w1) return stage === 0 ? { mode: 1, card: pair[flip], bluff: 0 } : { mode: 2, card: pair[flip], bluff: 1 };
    return stage === flip ? { mode: 1, card: pair[w0 ? 0 : 1], bluff: 1 } : { mode: 1, card: pair[w0 ? 1 : 0], bluff: 0 };
  }
  /* what her pick showed: the stamp s (0 bluff caught, 1 she bluffed you, 2 no bluff, 3 she meant it, 4 your call) and the line w that says why */
  function koReveal(k, v, stage, pair, mv, pick) {
    var it = evItems(k), wp = evWeak(it[pick], v) ? 1 : 0, other = pair[0] === pick ? pair[1] : pair[0], wo = evWeak(it[other], v) ? 1 : 0, went = pick === mv.card;
    if (mv.mode === 0) return { s: 4, w: wp ? 10 : 9, caught: 0, fell: 0 };
    if (mv.mode === 2) return went ? { s: 0, w: 7, caught: 1, fell: 0 } : { s: 1, w: 8, caught: 0, fell: 1 };
    if (mv.bluff) return went ? { s: 1, w: stage === 2 ? 2 : 1, caught: 0, fell: 1 } : { s: 0, w: 0, caught: 1, fell: 0 };
    if (wp === wo) return { s: 2, w: went ? 5 : 6, caught: 0, fell: 0 };
    return went ? { s: 2, w: 3, caught: 0, fell: 0 } : { s: 3, w: 4, caught: 0, fell: 0 };
  }
  function replay(n, who, play) { return perm(n, rng(hash('tribunal|' + who + '|' + n + '|' + play))); }

  g.TribunalEngine = { hash: hash, rng: rng, perm: perm, seedOf: seedOf, counts: counts, tilt: tilt, leanIdx: leanIdx, angle: angle, clash: clash, backs: backs, canBack: canBack,
    moved: moved, tally: tally, guardDud: guardDud, guardReal: guardReal, isFact: isFact, labelNeeds: labelNeeds, labelWhy: labelWhy, labelWrong: labelWrong,
    orderNext: orderNext, choices: choices, loadedWord: loadedWord, headlineBad: headlineBad, headlineText: headlineText, sourced: sourced, plan: plan, replay: replay,
    cxRight: cxRight, cxSide: cxSide, cxSides: cxSides, sidesOf: sidesOf, studyRight: studyRight, term: term, termOk: termOk, termScore: termScore, termDud: termDud,
    clipMs: CLIP_MS, clipCall: clipCall, hlRight: hlRight, votePage: votePage, voteDud: voteDud, voteOk: voteOk,
    evItems: evItems, evWeak: evWeak, evObj: evObj, apOutcome: apOutcome, limRight: limRight, evShut: evShut, cxCall: cxCall, judgeAll: judgeAll, judgeLevels: JUDGE_LEVELS, judgeN: judgeN, judgeSet: judgeSet, judgeRun: judgeRun, judgeRight: judgeRight,
    sprintMs: SPRINT_MS, sprintCost: SPRINT_COST, sprintPool: sprintPool, stopGap: stopGap, stopBetter: stopBetter,
    clipMin: CLIP_MIN, cxPlays: cxPlays, cxPlayRight: cxPlayRight, cxTrick: cxTrick, cxLie: cxLie, koFakes: koFakes, koPairs: koPairs, koMove: koMove, koReveal: koReveal, scamScore: scamScore, scamTag: scamTag };
})(typeof window !== 'undefined' ? window : module.exports);
