/* J3 Lesson 9, The Tribunal: the screens. Words come from strings.js, judging from engine.js, the frame from shell.js.
   Start: guess how little of a voice the AI needed. Case 1: cross-examine Conor, verdict, the card that decides it, then a safeguard played out.
   Case 2: predict a real study, run her own term with the helper, verdict. Case 3: higher or lower, two true numbers, her vote and its front page.
   Opinions are never marked: verdicts, votes, the rules she runs. Facts are: which card tests a claim, what a study found, what a figure counts.
   The only "look again" is when the thing she says decides it sits on the side her verdict points away from. */
(function () {
  'use strict';
  var S = window.STRINGS, E = window.TribunalEngine, X = S.x, CS = S.cs, P = E.plan(Shell.who);
  var MAIN = ['bet', 'c1x', 'c1verdict', 'c1why', 'c1guard', 'c2file', 'c2study', 'c2term', 'c2verdict', 'c2why', 'c3file', 'c3hl', 'c3two', 'c3vote', 'c3why', 'ap1', 'ap2', 'ap3', 'out'];
  var XC = 5;   /* the chip for More to try */
  var sending = false, lastAng = 0;

  /* ---------- small builders ---------- */
  function say(t, cls) { return '<p class="say' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function big(t, cls) { return '<p class="big' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function kick(t) { return '<div class="kicker">' + esc(t) + '</div>'; }
  function lab(t, cls) { return '<p class="lab' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function stem(t) { return '<h2 class="stem">' + esc(t) + '</h2>'; }
  function row(h) { return '<div class="row">' + h + '</div>'; }
  function msg(h) { return '<div id="trMsg">' + (h || '') + '</div>'; }
  function srcLine(by) { return '<p class="tr-src">' + esc(f(S.cs.cards.srcLab, { s: by })) + '</p>'; }
  function two(l, r, cls) { return '<div class="tr-two' + (cls ? ' ' + cls : '') + '"><div class="tr-l">' + l + '</div><div class="tr-r">' + r + '</div></div>'; }
  function card(k, lines, cls) { return '<div class="card' + (cls ? ' ' + cls : '') + '">' + kick(k) + lines.map(function (l) { return say(l); }).join('') + '</div>'; }
  function readOn(b, T) { return { job: f((T && T.jobRes) || S.readOn.job, { b: b }), help: f((T && T.helpRes) || S.readOn.help, { b: b }) }; }
  function has(a, v) { return a.indexOf(v) >= 0; }
  function pickOf(id, items, cls) { return '<div class="pick' + (cls ? ' ' + cls : '') + '" id="' + id + '">' + items.join('') + '</div>'; }
  function autoNext() { return ['[data-act="next"]']; }
  function newQ() { return { i: 0, pick: -1, right: 0 }; }
  function newCase() { return { gut: -1, i: 0, sides: [], v: -1, why: -1, keep: 0, look: 0 }; }
  function newAp() { return { s: 0, o: 0, first: 1, bad: [], miss: [], lm: [], fold: 0, t: 0, lim: 0, fl: 0, dc: 0, dm: [], dnd: 0 }; }
  function newM() {
    return { hook: { g: -1, t: 0, best: 0 }, bet: -1, rec: { judge: 0, sprint: 0, stop: 0, run: 0, scam: 0, mind: 0 }, hard: -1, deal: { r: 0, i: 0, done: 0 }, ko: { r: 0, i: 0, out: [], win: [], b: 0, cb: 0, f: 0 }, ap: [newAp(), newAp(), newAp()], cx: { i: 0, hit: 0, bad: [], cb: [], n: 0, run: 0, best: 0, p: 0, pb: [], pw: 0, h: 0, dbl: 0, dd: 0, fin: 0, lb: [] }, g1: { pick: -1, bad: [], real: -1, ok: [] }, study: { i: 0, pick: -1, n: 0 },
      term: { on: 1, rules: [], run: 0, res: null, was: '', full: 0 }, hl: { i: 0, pick: -1, n: 0, run: 0 }, two: { s: 0, pick: -1, put: [-1, -1, -1, -1], bad: [] }, vote: { s: 0, v: -1, cond: -1, t: 0 } };
  }
  function vBtns(act, sel, off) {
    return S.verdicts.map(function (v, j) { return '<button data-act="' + act + '" data-arg="' + j + '"' + (off ? ' disabled' : '') + ' class="tr-v' + j + (sel === j ? ' on' : '') + '">' + esc(v) + '</button>'; });
  }

  /* ---------- the scale: a beam that tips towards the heavier side, and the two piles of cards ---------- */
  function scale(C, a, live) {
    var ang = E.angle(a.sides), from = lastAng; lastAng = ang;
    function pan(s) {
      var h = '';
      a.sides.forEach(function (v, i) {
        if (v !== s) return;
        var t = esc(C.cards[i].title);
        h += live ? '<button class="tr-chip" data-act="move" data-arg="' + i + '">' + t + '</button>' : '<span class="tr-chip words">' + t + '</span>';
      });
      return '<div class="tr-pan tr-p' + s + '"><div class="tr-ph words">' + esc(S.sides[s]) + '</div>' + h + '</div>';
    }
    return '<div class="tr-scale"' + (live ? ' id="trScale"' : '') + '><p class="tr-slab">' + esc(CS.cards.scaleLab) + '</p>' +
      '<div class="tr-bw"><div class="tr-post"></div><div class="tr-beam" style="--a:' + ang + 'deg;--f:' + from + 'deg"><i></i><i></i></div></div>' +
      '<div class="tr-pans" style="--l:' + Math.max(0, -ang) + 'px;--r:' + Math.max(0, ang) + 'px">' + pan(0) + pan(1) + '</div><p class="tr-lean">' + esc(CS.cards.lean[E.leanIdx(a.sides)]) + '</p></div>';
  }
  function rulingCard(k, lines, v) { return '<div class="card tr-rul"><div class="tr-rh">' + kick(k) + (v >= 0 ? '<span class="words tr-stamp tr-v' + v + '">' + esc(S.verdicts[v]) + '</span>' : '') + '</div>' + lines.map(function (l) { return '<p class="tr-rl">' + esc(l) + '</p>'; }).join('') + '</div>'; }
  function cardGrid(C, sides, act, offs) {
    return '<div class="tr-cards" id="trCards">' + C.cards.map(function (k, i) {
      return '<button class="tr-cb" data-act="' + act + '" data-arg="' + i + '"' + (offs && has(offs, i) ? ' disabled' : '') + '><strong class="words">' + esc(k.title) + '</strong><span class="words">' + esc(k.text) + '</span><small class="tr-s' + sides[i] + '">' +
        esc(f(S.ruling.sideLab, { s: S.sides[sides[i]] })) + '</small></button>';
    }).join('') + '</div>';
  }

  /* ---------- the three views every case uses. c = { C: the case's words, a: her state for it, chip, back, lookAuto, toVerdict, toWhy, done } ---------- */
  function bk(c) { return c.back ? btn('back', X.back, 1) : ''; }
  function withB(o, c) { if (c.back) o.acts.back = back; return o; }
  function cardsV(c) {
    var C = c.C, a = c.a, n = C.cards.length, T = CS.cards;
    if (a.i >= n) {
      return withB({ chip: c.chip, job: CS.rev.job, help: CS.rev.help, state: 'rev' + a.sides.join(''),
        stage: lab(C.lab, 'tr-case') + two(big(CS.rev.big, 'new') + say(CS.rev.say, 'new') + row(btn('next', S.next, 0, 1) + bk(c)), scale(C, a, 1), 'tr-cs'),
        acts: { move: function (i) { a.sides[+i] = 1 - a.sides[+i]; snd('toggle'); }, next: c.done }, auto: autoNext }, c);
    }
    var k = C.cards[a.i];
    var ev = '<div class="card tr-ev">' + kick(f(T.count, { i: a.i + 1, of: n })) + '<p class="tr-evt">' + esc(k.title) + '</p>' + say(k.text) +
      (k.note ? '<p class="tr-src">' + esc(k.note) + '</p>' : '') + '<p class="tr-src">' + esc(k.made ? T.madeLab : f(T.srcLab, { s: k.by })) + '</p></div>';
    var pick = pickOf('trPick', S.sides.map(function (s, j) { return '<button data-act="put" data-arg="' + j + '">' + esc(f(T.putOn, { s: s })) + '</button>'; }));
    return withB({ chip: c.chip, job: T.job, help: T.help, state: 'c' + a.i,
      stage: lab(C.lab, 'tr-case') + two(ev + pick + (c.back ? row(bk(c)) : ''), scale(C, a, 0), 'tr-cs'), spot: '#trPick', spotTag: S.tagChoose,
      acts: { put: function (j) { a.sides[a.i] = +j; a.i++; snd('clunk'); } },
      auto: function () { return ['[data-act="put"][data-arg="' + (a.i % 2) + '"]']; } }, c);
  }
  function itemGrid(items, act) {
    return '<div class="tr-cards' + (items.length === 4 ? ' tr-c4' : '') + '" id="trCards">' + items.map(function (k, i) {
      return '<button class="tr-cb" data-act="' + act + '" data-arg="' + i + '"><strong class="words">' + esc(k.title) + '</strong>' + (k.text ? '<span class="words">' + esc(k.text) + '</span>' : '') +
        '<small class="tr-s' + k.side + '">' + esc(f(S.ruling.sideLab, { s: S.sides[k.side] })) + '</small></button>';
    }).join('') + '</div>';
  }
  function verdictV(c) {
    var C = c.C, a = c.a, T = CS.verdict, cn = E.counts(a.sides);
    var left = stem(C.ask) + (a.gut >= 0 ? lab(f(T.firstWas, { g: S.verdicts[a.gut] }), 'tr-dim') : '') + lab(c.sum || f(T.scaleIs, { a: cn[0], b: cn[1] }), 'tr-dim') +
      pickOf('trPick', vBtns('v', -1)) + (c.back ? row(bk(c)) : '');
    return withB({ chip: c.chip, job: T.job, help: c.vHelp || T.help, state: 'v', stage: lab(C.lab, 'tr-case') + two(left, c.side || scale(C, a, 0), 'tr-cs'), spot: '#trPick', spotTag: S.tagChoose,
      acts: { v: function (j) { a.v = +j; a.why = -1; a.keep = 0; a.look = 0; snd('tick'); c.toWhy(); } },
      auto: function () { return ['[data-act="v"][data-arg="1"]']; } }, c);
  }
  function whyV(c) {
    var C = c.C, a = c.a, T = CS.why, L = CS.look, vName = S.verdicts[a.v], head = lab(f(S.ruling.yourV, { v: vName }), 'tr-case'), R = readOn(S.next, S.shop);
    var items = c.items || C.cards.map(function (q, i) { return { title: q.title, text: q.text, side: a.sides[i] }; });
    if (a.why < 0 || !items[a.why]) {
      return withB({ chip: c.chip, job: T.job, help: T.help, state: 'w', stage: head + stem(c.stem || T.stem) + itemGrid(items, 'card') + (c.back ? row(bk(c)) : ''), spot: '#trCards', spotTag: S.tagCard,
        acts: { card: function (i) { a.why = +i; a.keep = 0; a.look = E.clash(a.v, items[a.why].side) ? 1 : 0; snd(a.look ? 'thud' : 'ding'); if (!a.look && c.quick) c.done(); } },
        auto: function () { var i = 0; while (i < items.length - 1 && E.clash(a.v, items[i].side)) i++; return ['[data-act="card"][data-arg="' + i + '"]']; } }, c);
    }
    if (a.look) {
      return withB({ chip: c.chip, job: L.job, help: L.help, state: 'look',
        stage: '<div class="card tr-look">' + kick(L.kicker) + say(f(L.one, { v: vName }), 'new') + say(f(L.two, { s: S.sides[items[a.why].side] }), 'new') + '</div>' +
          pickOf('trPick', [['chv', L.chV], ['chc', L.chC], ['keep', L.keep]].map(function (b) { return '<button data-act="' + b[0] + '">' + esc(b[1]) + '</button>'; })) + (c.back ? row(bk(c)) : ''),
        spot: '#trPick', spotTag: S.tagChoose,
        acts: { chv: function () { a.v = -1; a.why = -1; a.look = 0; c.toVerdict(); }, chc: function () { a.why = -1; a.look = 0; }, keep: function () { a.keep = 1; a.look = 0; snd('tick'); if (c.quick) c.done(); } },
        auto: function () { return ['[data-act="' + c.lookAuto + '"]']; } }, c);
    }
    /* the close of a case: her card is stamped with her verdict, and she is told whether the evidence moved her from her first verdict. Case 1 stops here for her to tell the person beside her. Cases 2 and 3 (c.quick) go straight on when she picks, and show this only if she comes back */
    var line = a.keep ? T.kept : a.gut >= 0 && E.moved(a.gut, a.v) ? f(T.moved, { g: S.verdicts[a.gut], v: vName }) : f(T.held, { v: vName });
    var grid = '<div class="tr-cards tr-seal' + (items.length === 4 ? ' tr-c4' : '') + '">' + items.map(function (k, i) {
      return '<div class="tr-cb' + (i === a.why ? ' tr-won' : ' tr-out') + '"><strong class="words">' + esc(k.title) + '</strong>' + (k.text ? '<span class="words">' + esc(k.text) + '</span>' : '') +
        (i === a.why ? '<em class="words tr-stamp tr-v' + a.v + '">' + esc(vName) + '</em>' : '') + '</div>'; }).join('') + '</div>';
    return withB({ chip: c.chip, job: R.job, help: R.help, state: 'done',
      stage: lab(T.sealed, 'tr-case') + say(line, 'new') + grid + (c.tell ? lab(T.tell, 'tr-dim') : '') + row(btn('next', S.next, 0, 1) + btn('chc', L.chC, 1) + bk(c)),
      acts: { next: c.done, chc: function () { a.why = -1; a.look = 0; a.keep = 0; } }, auto: autoNext }, c);
  }
  /* ---------- Ms Devlin, the evidence a ruling rests on, and the appeal ---------- */
  function devB(who, lines, cls) { return '<div class="tr-claim tr-dev' + (cls ? ' ' + cls : '') + '"><span>' + esc(who) + '</span>' + [].concat(lines).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>'; }
  function evGrid(k, act, shut) {
    var items = E.evItems(k);
    return '<div class="tr-cards tr-evs" id="trCards">' + P.ev[k].map(function (i) {
      var it = items[i];
      return '<button class="tr-cb" data-act="' + act + '" data-arg="' + i + '"' + (shut && shut(it, i) ? ' disabled' : '') + '><strong class="words">' + esc(it.title) + '</strong><span class="words">' + esc(it.text) + '</span></button>';
    }).join('') + '</div>';
  }
  function evCard(title, text) { return '<p class="tr-rl tr-evl"><strong>' + esc(title) + '</strong><span>' + esc(text) + '</span></p>'; }
  /* her ruling as a card: the case, her verdict stamped, the evidence it rests on */
  /* the ruling card after a reply that missed: it shakes, cracks and carries a stamp, so a wrong reply is seen to cost something */
  function shakenCard(k, nm) { var h = rulCard(k, 'tr-shk' + Math.min(nm, 2)), at = h.lastIndexOf('</div>'); return h.slice(0, at) + '<span class="words tr-stamp tr-v1 tr-shs">' + esc(S.ap.shaken[Math.min(nm, 2) - 1]) + '</span>' + h.slice(at); }
  function rulCard(k, cls) {
    var a = st.c[k], it = E.evItems(k)[a.why];
    return '<div class="card tr-rul tr-mine' + (cls ? ' ' + cls : '') + '">' + kick(f(CS.caseN, { n: k + 1, c: S.cases[k].name })) + '<div class="tr-jr">' + lab(S.ap.yourV, 'tr-el') + '<span class="words tr-stamp tr-v' + a.v + '">' + esc(S.verdicts[a.v]) + '</span></div>' +
      (it ? lab(S.ap.yourE, 'tr-el') + evCard(it.title, it.text) : '') + '</div>';
  }
  /* the close of a main case: she picks the ONE piece of evidence her ruling rests on. Nothing is marked here: Ms Devlin tests it at the appeal.
     Three different ways, so no two cases end alike: Case 1 a grid, Case 2 the deal (one piece at a time, pass and it is gone), Case 3 a knockout (duels, winner stays). */
  function evOrd(k, r) { return r ? E.replay(6, Shell.who, 'ev' + k + 'r' + r) : P.ev[k]; }
  function repOrd(s) { s = s % 3; return [s, (s + 1) % 3, (s + 2) % 3, 3]; }
  function evV(k) {
    var a = st.c[k], T = S.rest, items = E.evItems(k), vName = S.verdicts[a.v], n = S.cases.length, M = st.m, head = lab(f(S.ruling.yourV, { v: vName }), 'tr-case');
    var d = M.deal || (M.deal = { r: 0, i: 0, done: 0 }), ko = M.ko || (M.ko = { r: 0, i: 0, out: [], win: [], b: 0, cb: 0, f: 0 }), open = a.why < 0 || !items[a.why];
    function weak(i) { return E.evWeak(items[i], a.v); }
    if (open && k === 1) {
      var ord = evOrd(1, d.r), di = Math.min(d.i, ord.length - 1), it = items[ord[di]], last = di >= ord.length - 1;
      return { chip: 2, job: last ? T.jobLast : T.jobDeal, help: last ? T.helpLast : T.helpDeal, state: 'd' + d.r + 'i' + di, spot: '#trPick', spotTag: last ? S.tagPress : S.tagChoose,
        stage: two(head + kick(f(T.dealK, { i: di + 1, of: ord.length })) + '<div class="card tr-ev tr-evc">' + evCard(it.title, it.text) + '</div>' + (last ? say(T.lastSay, 'new') : '') +
            pickOf('trPick', ['<button data-act="rest">' + esc(T.restBtn) + '</button>'].concat(last ? [] : ['<button data-act="pass">' + esc(T.passBtn) + '</button>'])),
          devB(T.who, T.dealDev) + (di ? lab(T.goneLab, 'tr-dim') + '<div class="tr-gone">' + ord.slice(0, di).map(function (i) { return '<s class="words">' + esc(items[i].title) + '</s>'; }).join('') + '</div>' : ''), 'tr-cs'),
        acts: { rest: function () { a.why = ord[di]; d.done = 1; snd('clunk'); }, pass: function () { d.i = di + 1; snd('tick'); } },
        auto: function () { return [last || !weak(ord[di]) ? '[data-act="rest"]' : '[data-act="pass"]']; } };
    }
    if (open && k === 2) {
      /* Case 3. First she throws out what is not evidence, and Ms Devlin lies about how many fakes there are.
         Then three duels: Ms Devlin backs a card, attacks a card or says nothing, and after each pick the screen says whether she was bluffing. */
      var K = T.ko, out = ko.out || (ko.out = []), win = ko.win || (ko.win = []), ordK = evOrd(2, ko.r), nx = f(K.jobRes, { b: S.next });
      var kCard = function (i, act, cls, shut, mark) { return '<button class="tr-cb' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" data-arg="' + i + '"' + (shut ? ' disabled' : '') + '><strong class="words">' + esc(items[i].title) + '</strong><span class="words">' + esc(items[i].text) + '</span>' + (mark ? '<em class="words tr-back">' + esc(mark) + '</em>' : '') + '</button>'; };
      var kTally = function () { return ko.b ? lab(f(K.line, { n: ko.cb || 0, b: ko.b }), 'tr-run') : ''; };
      var kStamp = function (s, why) { return '<div class="tr-kres"><span class="words tr-stamp tr-v' + (s === 0 || s === 2 ? 0 : s === 4 ? 1 : 2) + '">' + esc(K.stamps[s]) + '</span>' + say(why, 'new') + '</div>'; };
      if (!ko.i) {
        if (ko.cv) {   /* the cull is over: did she call the bluff about a third fake? */
          return { chip: 3, job: nx, help: f(K.helpCullRes, { b: S.next }), state: 'k' + ko.r + 'cv' + ko.cv, spot: '[data-act="next"]', spotTag: S.tagPress,
            stage: head + kStamp(ko.cv === 1 ? 0 : 1, K.cullWhy[ko.cv - 1]) + '<div class="tr-cards tr-evs tr-cull">' + ordK.map(function (i) { return kCard(i, 'cull', has(out, i) ? 'tr-out' : 'tr-pk', 1); }).join('') + '</div>' + '<div class="row tr-cullr">' + btn('next', S.next, 0, 1) + kTally() + '</div>',
            acts: { next: function () { ko.i = 1; ko.cv = 0; ko.cm = 0; ko.rv = 0; win.length = 0; } }, auto: autoNext };
        }
        var two2 = out.length >= 2;
        return { chip: 3, job: two2 ? K.jobCull2 : K.jobCull, help: two2 ? K.helpCull2 : K.helpCull, state: 'k' + ko.r + 'c' + out.length + 'm' + (ko.cm || 0), spot: '#trCull', spotTag: S.tagChoose,
          stage: head + devB(S.ap.who, two2 ? K.cullMore : K.cullSays.join(' '), 'tr-wide') + '<div class="tr-factrow">' + stem(two2 ? K.cullStem2 : K.cullStem) + lab(K.cullRule, 'tr-dim') + '</div>' + '<div id="trCull"><div class="tr-cards tr-evs tr-cull">' + ordK.map(function (i) { return kCard(i, 'cull', has(out, i) ? 'tr-out' : '', has(out, i)); }).join('') + '</div>' +
            '<div class="row tr-cullr">' + (two2 ? '<button class="tr-bluff" data-act="bluff">' + esc(K.cullBtn) + '</button>' : '') + msg(ko.cm ? say(ko.cm === 3 ? K.cullStay : K.cullOut[ko.cm - 1], 'new verdict ' + (ko.cm === 3 ? 'no' : 'ok')) : '') + '</div></div>',
          acts: { cull: function (i) {
              i = +i; if (has(out, i) || !items[i]) return;
              if (items[i].kind) { out.push(i); ko.cm = items[i].kind; snd('clunk'); return; }
              if (out.length < 2) { ko.cm = 3; snd('thud'); return; }
              ko.b = (ko.b || 0) + 1; ko.f = (ko.f || 0) + 1; ko.cv = 2; snd('thud');   /* she went looking for a third fake: she fell for the bluff */
            },
            bluff: function () { if (out.length < 2) return; ko.b = (ko.b || 0) + 1; ko.cb = (ko.cb || 0) + 1; ko.cv = 1; snd('ding'); } },
          auto: function () { var fk = E.koFakes(2).filter(function (i) { return !has(out, i); }); return [fk.length ? '[data-act="cull"][data-arg="' + fk[0] + '"]' : '[data-act="bluff"]']; } };
      }
      var stage = Math.min(ko.i, 3) - 1, pairs = E.koPairs(2, ordK);
      if (stage === 2 && (win[0] == null || win[1] == null)) { ko.i = 1; ko.rv = 0; win.length = 0; stage = 0; }
      var pair = stage < 2 ? pairs[stage] : [win[0], win[1]], mv = E.koMove(2, a.v, ko.r, stage, pair, ordK), mid = a.v === 1;
      if (ko.rv) {   /* what her pick showed: the stamp, why, and the count of bluffs caught */
        var rr = ko.rr || E.koReveal(2, a.v, stage, pair, mv, ko.p);
        return { chip: 3, job: nx, help: f(K.helpRes, { b: S.next }), state: 'k' + ko.r + 'i' + ko.i + 'r', spot: '[data-act="next"]', spotTag: S.tagPress,
          stage: head + kick(K.round[stage]) + kStamp(rr.s, K.why[rr.w]) + '<div class="tr-cards tr-evs tr-duel' + (stage === 2 ? ' tr-final' : '') + '">' + pair.map(function (i) { return kCard(i, 'duel', i === ko.p ? 'tr-pk' : 'tr-out', 1, i === mv.card ? K.marks[mv.mode === 2 ? 1 : 0] : ''); }).join('') + '</div>' + '<div class="row tr-cullr">' + btn('next', S.next, 0, 1) + kTally() + '</div>',
          acts: { next: function () { ko.rv = 0; ko.i++; if (ko.i >= 4) { a.why = ko.p; snd('clunk'); } } }, auto: autoNext };
      }
      return { chip: 3, job: mid ? K.jobMid : K.job, help: mv.mode === 2 ? K.helpAttack : stage === 2 ? (mid ? K.helpFinalMid : K.helpFinal) : mid ? K.helpMid : K.helpBack, state: 'k' + ko.r + 'i' + ko.i, spot: '#trCards', spotTag: S.tagEv,
        stage: head + kick(K.round[stage]) + stem(K.stem[mid ? 1 : 0]) + '<div class="tr-cards tr-evs tr-duel' + (stage === 2 ? ' tr-final' : '') + '" id="trCards">' + pair.map(function (i) { return kCard(i, 'duel', i === mv.card ? 'tr-bk' : '', 0, i === mv.card ? K.marks[mv.mode === 2 ? 1 : 0] : ''); }).join('') + '</div>' + devB(S.ap.who, K.says[mv.mode]),
        acts: { duel: function (i) {
          i = +i; if (i !== pair[0] && i !== pair[1]) return;
          var r2 = E.koReveal(2, a.v, stage, pair, mv, i);
          if (mv.bluff) ko.b = (ko.b || 0) + 1; ko.cb = (ko.cb || 0) + r2.caught; ko.f = (ko.f || 0) + r2.fell;
          win[stage] = i; ko.p = i; ko.rr = r2; ko.rv = 1; snd(r2.s === 1 || r2.s === 3 ? 'thud' : r2.s === 4 ? 'tick' : 'ding');
        } },
        auto: function () { return ['[data-act="duel"][data-arg="' + (weak(pair[0]) && !weak(pair[1]) ? pair[1] : pair[0]) + '"]']; } };
    }
    if (open) {
      return { chip: k + 1, job: T.job, help: T.help, state: 'w',
        stage: (k === 0 ? '<div class="tr-vh">' + head + '<span class="words tr-quip">' + esc(S.cx.quip[a.v]) + '</span></div>' : head) + stem(T.stem) + lab(T.warn, 'tr-dim') + evGrid(k, 'ev'), spot: '#trCards', spotTag: S.tagEv,
        acts: { ev: function (i) { a.why = +i; snd('clunk'); } },
        auto: function () { var i = 0; while (i < items.length - 1 && weak(i)) i++; return ['[data-act="ev"][data-arg="' + i + '"]']; } };
    }
    var line = a.gut >= 0 && E.moved(a.gut, a.v) ? f(CS.why.moved, { g: S.verdicts[a.gut], v: vName }) : f(CS.why.held, { v: vName });
    var how = k === 1 && d.done ? lab(d.i > 1 ? f(T.dealLine, { n: d.i }) : d.i ? T.dealLine1 : T.dealFirst, 'tr-dim') : k === 2 && ko.i >= 4 && ko.b ? lab(f(T.ko.line, { n: ko.cb || 0, b: ko.b }), 'tr-dim') : '';
    return { chip: k + 1, job: f(T.jobSealed, { b: S.next }), help: f(T.helpSealed, { b: S.next, c: CS.look.chC }), state: 'done', spot: '#trStk', spotTag: S.tagChoose,
      stage: two(lab(T.sealed, 'tr-case') + rulCard(k) + say(line, 'new') + how, devB(T.who, st.m.hard === k ? T.hardSay : T.taunts[k]) + '<div class="tr-bench">' + S.cases.map(function (c, i) { return '<div class="tr-bf' + (i <= k ? ' on' : '') + '"><b class="words">' + esc(c.name) + '</b><span class="words">' + esc(i <= k ? T.benchOn : T.benchOff) + '</span></div>'; }).join('') + '</div>' + (k === 0 ? lab(CS.why.tell, 'tr-dim') : '') + lab(T.stakeSay, 'tr-dim') + '<div class="row tr-stk" id="trStk"><span class="words tr-stkl">' + esc(T.stakeLab) + '</span>' + T.stakes.map(function (t, i) { return btn('next', t, 0, 1, i + 1); }).join('') + btn('chc', CS.look.chC, 1) + '</div>', 'tr-cs'),
      acts: { next: function (n) { a.stake = +n || 1; go(['c1guard', 'c3file', 'ap1'][k]); },
        chc: function () { a.why = -1; if (k === 1) M.deal = { r: d.r + 1, i: 0, done: 0 }; if (k === 2) M.ko = { r: ko.r + 1, i: 1, out: E.koFakes(2), win: [], b: ko.b || 0, cb: ko.cb || 0, f: ko.f || 0 }; } }, auto: autoNext };
  }
  /* the appeal on ruling k. A.s: 0 her reply to an objection, 1 the ruling fell, 2 she rules again, 5 she changes her verdict, 3 the limit of a figure (Case 3), 4 it stands.
     Every ruling ends standing. "First time" means strong evidence and the right reply at every step. */
  function apV(k) {
    var a = st.c[k], A = st.m.ap[k], T = S.ap, L = T.lim, items = E.evItems(k), n = S.cases.length, chip = 4;
    var head = kick(f(T.kicker, { n: k + 1, of: n })), nextLab = k < n - 1 ? T.nextAp : T.toEnd;
    if (a.v < 0) a.v = 1;
    if (A.s !== 5 && A.s !== 2 && !items[a.why]) A.s = 2;
    var it = items[a.why];
    if (A.s === 5) {
      return { chip: chip, job: T.jobV, help: T.helpV, state: 'v', stage: head + stem(T.vStem) + pickOf('trPick', vBtns('v', -1)), spot: '#trPick', spotTag: S.tagChoose,
        acts: { v: function (j) { if (a.v !== +j) A.fold = 0; a.v = +j; snd('tick'); A.s = 2; } }, auto: function () { return ['[data-act="v"][data-arg="1"]']; } };
    }
    if (A.s === 2) {
      /* she dropped strong evidence: it was not weak, and she may use it again. Nothing faded: the words must not speak of faded cards */
      var kept = A.fold === 2, open = kept || !items.some(function (x, i) { return E.evShut(x, i, a.v, A.bad); });
      return { chip: chip, job: open ? T.jobAgainOpen : T.jobAgain, help: kept ? T.helpAgainStrong : open ? T.helpAgainOpen : T.helpAgain, state: 'again' + a.v + 'b' + A.bad.join('') + (kept ? 'k' : ''),
        stage: head + lab(f(S.ruling.yourV, { v: S.verdicts[a.v] }), 'tr-case') + stem(open ? T.againStemOpen : T.againStem) + evGrid(k, 'ev', function (x, i) { return E.evShut(x, i, a.v, A.bad); }) + row(btn('chv', T.chV, 1)),
        spot: '#trCards', spotTag: S.tagEv,
        acts: { ev: function (i) { a.why = +i; A.s = 0; A.o = 0; A.ov = 0; A.miss = []; A.lm = []; A.fold = 0; A.lim = 0; snd('clunk'); }, chv: function () { A.s = 5; } },
        auto: function () { var i = 0; while (i < items.length - 1 && (E.evWeak(items[i], a.v) || has(A.bad, i))) i++; return ['[data-act="ev"][data-arg="' + i + '"]']; } };
    }
    var weak = E.evWeak(it, a.v), t = E.evObj(it, a.v, A.o), card = rulCard(k);
    if (k === 2 && A.s === 0 && !A.dnd) {   /* the last ruling: Ms Devlin offers double or nothing on her bet, before the objection is heard */
      return { chip: chip, job: T.dnd.job, help: T.dnd.help, state: 'dnd', spot: '#trPick', spotTag: S.tagChoose,
        stage: head + two(card, devB(T.who, T.dnd.says, 'tr-obj') + pickOf('trPick', T.dnd.opts.map(function (o, j) { return '<button data-act="dnd" data-arg="' + j + '">' + esc(o) + '</button>'; }), 'tr-reps'), 'tr-cs'),
        acts: { dnd: function (j) { A.dnd = 1; a.dbl = +j === 0 ? 1 : 0; snd('tick'); } },
        auto: function () { return ['[data-act="dnd"][data-arg="0"]']; } };
    }
    if (A.s === 0) {
      var missed = A.miss.length > 0, cardM = missed ? shakenCard(k, A.miss.length) : card, ovK = [k, A.o, a.why, a.v].join('|'), ov = A.ov === ovK, parts = T.come[k];
      return { chip: chip, job: missed ? T.jobMiss : ov ? T.jobProof : T.job, help: missed ? T.helpMiss : ov ? T.helpProof : [T.helpO1, T.helpO2, T.helpO3][t - 1], state: 'o' + A.o + 't' + t + 'e' + a.why + 'm' + A.miss.join('') + (ov ? 'p' : 'r'),
        stage: head + two(cardM, devB(T.who, ov ? [T.obj[k][t], T.prove] : T.obj[k][t], 'tr-obj') + pickOf('trPick', ov ? repOrd(k + A.o).slice(0, 3).map(function (j) { return '<button data-act="reply" data-arg="' + j + '"' + (has(A.miss, j) ? ' disabled' : '') + '>' + esc(parts[j]) + '</button>'; }) : ['<button data-act="ovr">' + esc(T.rule[0]) + '</button>', '<button data-act="reply" data-arg="3">' + esc(T.rule[1]) + '</button>'], 'tr-reps' + (ov ? ' tr-r1' : '')) + msg(missed ? say(T.miss, 'new verdict no') : ''), 'tr-cs'),
        spot: '#trPick', spotTag: S.tagChoose,
        acts: { ovr: function () { if (weak) { A.first = 0; A.t = t; A.fold = 0; if (!has(A.bad, a.why)) A.bad.push(a.why); A.s = 1; snd('thud'); } else { A.ov = ovK; snd('clunk'); } }, reply: function (j) {
          j = +j; var out = E.apOutcome(it, a.v, t, j);
          if (out === 2) { A.first = 0; if (!has(A.miss, j)) A.miss.push(j); snd('thud'); return; }
          A.miss = [];
          if (out === 0) { if (k === 1 && !A.fl) { A.fl = 1; A.dc = 0; A.dm = []; A.s = 6; snd('ding'); } else if (it.lim && !A.lim) { A.s = 3; snd('ding'); } else { A.s = 4; snd('fanfare'); } return; }
          A.first = 0; A.t = t; A.fold = out === 1 ? 0 : out === 3 ? 1 : 2; if (out !== 4 && !has(A.bad, a.why)) A.bad.push(a.why); A.s = 1; snd(out === 4 ? 'clunk' : 'thud');
        } },
        auto: function () { return [ov ? '[data-act="reply"][data-arg="' + (t - 1) + '"]' : weak && k === 1 ? '[data-act="reply"][data-arg="3"]' : '[data-act="ovr"]']; } };
    }
    if (A.s === 6) {   /* the tables turn on ruling 2: Ms Devlin plays two cards of her own, and the judge finds the hole in each */
      var D = T.flip, dc = A.dc || 0, dm = A.dm || (A.dm = []), dIt = dc ? E.evItems(2).filter(function (x) { return !x.kind; })[0] : items.filter(function (x) { return x.kind === 1; })[0], dR = dc ? 1 : 0;
      return { chip: chip, job: dm.length ? D.jobMiss : D.job, help: dm.length ? D.helpMiss : D.help, state: 'flip' + dc + 'm' + dm.join(''),
        stage: head + two((dc ? lab(D.out1, 'tr-dim') : '') + '<div class="card tr-rul tr-dvc">' + kick(D.cardLab) + evCard(dIt.title, dIt.text) + '</div>', devB(T.who, D.says[dc], 'tr-obj') + pickOf('trPick', D.opts.map(function (o, j) { return '<button data-act="hole" data-arg="' + j + '"' + (has(dm, j) ? ' disabled' : '') + '>' + esc(o) + '</button>'; }), 'tr-reps') + msg(dm.length ? say(D.miss[dc][dm[dm.length - 1]], 'new verdict no') : ''), 'tr-cs'),
        spot: '#trPick', spotTag: S.tagChoose,
        acts: { hole: function (j) { j = +j; if (j === dR) { A.dm = []; if (!dc) { A.dc = 1; snd('ding'); } else if (it.lim && !A.lim) { A.s = 3; snd('ding'); } else { A.s = 4; snd('fanfare'); } } else { A.first = 0; if (!has(dm, j)) dm.push(j); snd('thud'); } } },
        auto: function () { return ['[data-act="hole"][data-arg="' + dR + '"]']; } };
    }
    if (A.s === 1) {
      var why = A.fold === 2 ? T.foldStrong : A.fold === 1 ? T.fold : T.over[A.t], dv = A.fold === 2 ? T.devFoldStrong : A.fold === 1 ? T.devFold : T.devOver;
      return { chip: chip, job: A.fold === 2 ? T.jobOverStrong : T.jobOver, help: A.fold === 2 ? T.helpOverStrong : T.helpOver, state: 'over' + A.fold,
        stage: head + two(rulCard(k, 'tr-fell') + (A.fold ? '' : '<p class="tr-res"><span class="words tr-stamp tr-bigs tr-v2">' + esc(T.stamps[1]) + '</span></p>'), devB(T.who, dv) + say(why, 'new') + row(btn('again', T.ruleAgain, 0, 1) + '<span class="words tr-stkl">' + esc((a.dbl ? T.stakeLost2 : T.stakeLost)[(a.stake || 1) - 1]) + '</span>'), 'tr-cs'),
        spot: '[data-act="again"]', spotTag: S.tagPress,
        acts: { again: function () { a.why = -1; A.s = 2; A.re = 1; } }, auto: function () { return ['[data-act="again"]']; } };
    }
    if (A.s === 3) {
      var lm = A.lm.length > 0;
      return { chip: chip, job: lm ? L.jobMiss : L.job, help: lm ? L.helpMiss : L.help, state: 'lim' + A.lm.join(''),
        stage: head + two(card, devB(T.who, [L.lead, it.lim], 'tr-obj') + pickOf('trPick', L.replies.map(function (r, j) { return '<button data-act="lim" data-arg="' + j + '"' + (has(A.lm, j) ? ' disabled' : '') + '>' + esc(r) + '</button>'; }), 'tr-reps tr-r1') + msg(lm ? say(L.miss[A.lm[A.lm.length - 1]], 'new verdict no') : ''), 'tr-cs'),
        spot: '#trPick', spotTag: S.tagReply,
        acts: { lim: function (j) { j = +j; if (E.limRight(j)) { A.lim = 1; A.s = 4; snd('fanfare'); } else { A.first = 0; if (!has(A.lm, j)) A.lm.push(j); snd('thud'); } } },
        auto: function () { return ['[data-act="lim"][data-arg="0"]']; } };
    }
    return { chip: chip, job: f(T.jobEnd, { b: nextLab }), help: f(T.helpEnd, { b: nextLab }), state: 'stands', spot: '[data-act="next"]', spotTag: S.tagPress,
      stage: head + two(rulCard(k) + '<p class="tr-res"><span class="words tr-stamp tr-bigs tr-v0">' + esc(T.stamps[0]) + '</span></p>', say(T.standsSay, 'new') + devB(T.who, k === 2 && st.m.ko && st.m.ko.b ? T.koTell[Math.min(2, st.m.ko.f || 0)] : T.dev[k]) + lab(A.first ? T.first : A.re ? T.later : T.shook, 'tr-dim') + (A.lim ? lab(L.noted, 'tr-dim') : '') + row(btn('next', nextLab, 0, 1) + (A.re ? '' : '<span class="words tr-stkl">' + esc((A.first ? (a.dbl ? T.stakeWon2 : T.stakeWon) : (a.dbl ? T.stakeLost2 : T.stakeLost))[(a.stake || 1) - 1]) + '</span>')), 'tr-cs'),
      acts: { next: function () { go(k < n - 1 ? 'ap' + (k + 2) : 'out'); } }, auto: autoNext };
  }
  function ctx(k) {
    var p = 'c' + (k + 1), V = st.m.vote;
    var c = { C: S.cases[k], a: st.c[k], chip: k + 1, lookAuto: ['chv', 'chc', 'keep'][k], toVerdict: function () { go(p + 'verdict'); }, toWhy: function () { go(p + 'why'); } };
    if (k === 0) { c.tell = 1; c.done = function () { go('c1guard'); }; }
    if (k === 1) { c.quick = 1; c.stem = S.term.stem; c.done = function () { go('c3file'); }; }
    if (k === 2) {
      c.quick = 1; c.stem = S.vote.stem; c.more = V.v === 1 && V.cond >= 0 ? [f(S.vote.cond, { c: S.cases[2].guards.options[V.cond] })] : [];
      c.toVerdict = function () { st.m.vote = { s: 0, v: -1, cond: -1, t: V.t }; go('c3vote'); };
      c.done = function () { go('out'); };
    }
    return c;
  }
  function fileV(k, chip, next) {
    var C = S.cases[k], a = st.c[k], T = CS.file;
    return { chip: chip, job: T.job, help: T.help,
      stage: '<div class="card tr-file">' + kick(f(CS.caseOf, { n: k + 1, of: S.cases.length, c: C.name })) + big(C.big) + C.lines.map(function (l) { return say(l); }).join('') + '</div>' + pickOf('trPick', vBtns('gut', -1)),
      spot: '#trPick', spotTag: S.tagChoose,
      acts: { gut: function (j) { a.gut = +j; snd('tick'); go(next); } },
      auto: function () { return ['[data-act="gut"][data-arg="1"]']; } };
  }

  /* ---------- the games ---------- */
  function optBtns(act, opts, sel, off) {
    return opts.map(function (o, j) { return '<button data-act="' + act + '" data-arg="' + j + '"' + (off ? ' disabled' : '') + (sel === j ? ' class="on"' : '') + '>' + esc(o) + '</button>'; });
  }
  /* bars: [{ cap, txt, h: 0 to 100, q: not known yet, pop: just arrived }] */
  function bars(list, cls) {
    return '<div class="tr-bars' + (cls ? ' ' + cls : '') + '">' + list.map(function (b) {
      return '<div class="tr-bar' + (b.q ? ' tr-q' : '') + (b.pop ? ' tr-pop' : '') + '"><div class="tr-bh">' + (b.txt ? '<b>' + esc(b.txt) + '</b>' : '') +
        '<i style="height:calc((100% - 30px) * ' + (Math.max(3, b.h) / 100).toFixed(3) + ')"></i></div><span>' + esc(b.cap) + '</span></div>';
    }).join('') + '</div>';
  }
  function numCards(cls) {
    return '<div class="tr-nums' + (cls ? ' ' + cls : '') + '">' + S.two.nums.map(function (q) { return '<div class="card tr-num">' + kick(q.who) + '<p class="tr-nt">' + esc(q.text) + '</p>' + srcLine(q.by) + '</div>'; }).join('') + '</div>';
  }
  function termCur(m) { return (m.on ? 1 : 0) + '|' + m.rules.slice().sort().join(''); }
  /* how: 1 = just run (her new reading), 0 = an older run she has since changed, 2 = shown beside her verdict */
  function termReport(m, how) {
    var T = S.term;
    if (!m.res) return '<div class="tr-rep tr-wait">' + devB(S.ap.who, T.dare) + '</div>';
    var sc = E.termScore(m.res);
    return '<div class="tr-rep' + (how === 0 ? ' tr-old' : how === 1 ? ' tr-live' : '') + '"><div class="tr-rh">' + kick(f(T.report, { n: m.run })) + '<span class="tr-score">' + esc(f(T.score, { n: sc, of: m.res.length })) + '</span></div>' +
      T.lines.map(function (l, i) { var b = m.res[i]; return '<div class="tr-line"><span class="words tr-tag tr-t' + b + '">' + esc(T.tags[b]) + '</span><p class="tr-ln' + (how === 1 ? ' new' : '') + '">' + esc(l.titles[b]) + '</p></div>'; }).join('') +
      (how === 1 && E.termDud(m.on, m.rules) ? say(T.dud, 'new') : '') + (how === 1 ? say(sc >= 3 && !E.termDud(m.on, m.rules) ? T.vsTop : T.vs[sc >= 3 ? 0 : sc === 2 ? 1 : 2], 'new') : '') + '</div>';
  }

  /* ---------- the opening clip: its clock, its bar and her voice message ---------- */
  var clip = { on: 0, t0: 0, id: 0, last: 0 }, CLIP_BARS = 48, CLIP_LEN = 12000, HIDE_MS = 1000;
  function secs(ms) { return (Math.floor(ms / 100) / 10).toFixed(1); }
  function clipEnd() { if (clip.id) clearInterval(clip.id); clip.id = 0; clip.on = 0; }
  function clipLit(ms) { return Math.max(ms > 0 ? 1 : 0, Math.round(ms / CLIP_LEN * CLIP_BARS)); }
  function clipBox(ms, g) {
    var H = S.hook, r = E.rng(E.hash('tribunal|clip')), lit = clipLit(ms), bars = '', i;
    for (i = 0; i < CLIP_BARS; i++) bars += '<i' + (i < lit ? ' class="on"' : '') + ' style="height:' + (22 + Math.round(r() * 70)) + '%"></i>';
    return '<div class="tr-clip' + (g < 0 ? '' : ' tr-c' + g) + '" id="trClip"><p class="tr-slab">' + esc(H.wave) + '</p><div class="tr-wave" id="trWave">' + bars + '</div>' +
      '<p class="tr-clock" id="trSec">' + esc(f(H.secs, { s: secs(ms) })) + '</p>' + (st.m.hook.best ? '<p class="tr-best">' + esc(f(H.best, { s: secs(st.m.hook.best) })) + '</p>' : '') + '<p class="tr-slab">' + esc(H.need) + '</p><div class="tr-meter"><i id="trFill" style="width:' + Math.min(100, ms / E.clipMs * 100) + '%"></i></div></div>';
  }
  function clipTick() {
    var game = st.scr === 'x-stop', now = Date.now();
    if ((st.scr !== 'hook' && !game) || !clip.on) return clipEnd();
    if (!Shell.live()) { clip.t0 += now - clip.last; clip.last = now; return; }   /* the clip waits while help is open */
    clip.last = now;
    var ms = now - clip.t0, el = document.getElementById('trSec'), w = document.getElementById('trWave'), lit = clipLit(ms), i;
    if (E.clipCall(ms)) {
      clipEnd();
      if (game) { var x = xs('stop'); x.g = 1; x.t = E.clipMs; x.ph = 1; x.n++; } else { st.m.hook.g = 1; st.m.hook.t = E.clipMs; }
      snd('clunk'); Shell.save(); Shell.render(); return;
    }
    if (!el || !w) return;
    if (game && ms >= HIDE_MS) { if (el.textContent !== S.stop.hid) { el.textContent = S.stop.hid; document.getElementById('trClip').classList.add('tr-hid'); } return; }
    el.textContent = f(S.hook.secs, { s: secs(ms) }); document.getElementById('trFill').style.width = (ms / E.clipMs * 100) + '%';
    for (i = 0; i < lit && i < w.children.length; i++) w.children[i].className = 'on';
  }
  /* the sound comes first in every timed game: the first sound of the day can hold the page for a moment, and her clock must not run in it */
  function clipGo() { clip.on = 1; clip.t0 = clip.last = Date.now(); }

  /* ---------- the screens ---------- */
  var SCREENS = {
    /* The opening game. The clip plays, the bar fills in three seconds, and she stops it in time or she does not. She can go again. The clock is never saved: a reload starts the clip afresh. */
    hook: function () {
      var C = S.cases[0], a = st.c[0], H = S.hook, m = st.m.hook, T = CS.file, head = kick(f(CS.caseOf, { n: 1, of: S.cases.length, c: C.name }));
      if (m.g < 0) {
        return { chip: 0, job: clip.on ? H.jobRun : H.job, help: clip.on ? H.helpRun : H.help, state: clip.on ? 'run' : 'g', focus: clip.on ? '[data-act="stop"]' : '',
          stage: two('<div class="card tr-file">' + head + big(H.big) + say(H.who) + stem(H.ask) + '</div>' + row(clip.on ? btn('stop', H.stop, 0, 1) : btn('play', H.play, 0, 1)), clipBox(clip.on ? Date.now() - clip.t0 : 0, -1), 'tr-cs'),
          spot: clip.on ? '[data-act="stop"]' : '[data-act="play"]', spotTag: S.tagPress,
          acts: { play: function () { clipEnd(); snd('tick'); clipGo(); },
            stop: function () { var ms = Date.now() - clip.t0; clipEnd(); m.g = ms < E.clipMin ? 2 : E.clipCall(ms); m.t = Math.min(ms, E.clipMs); if (!m.g && m.t > (m.best || 0)) m.best = m.t; snd(m.g ? 'clunk' : 'ding'); } },
          after: function () { if (clip.on && !clip.id) clip.id = setInterval(clipTick, 50); },
          auto: function () { var s = [], i; if (!clip.on) return ['[data-act="play"]']; for (i = 0; i < 80; i++) s.push('#trClip'); s.push('[data-act="stop"]'); return s; } };
      }
      return { chip: 0, job: m.g === 2 ? H.jobSoon : T.job, help: m.g === 2 ? H.helpSoon : H.helpGut, state: 'f' + m.g,
        stage: two('<div class="card tr-file">' + head + '<div class="tr-res"><span class="words tr-stamp tr-v' + [0, 2, 1][m.g] + '">' + esc(H.stamps[m.g]) + '</span></div>' + big(m.g === 1 ? H.loseBig : f(m.g === 2 ? H.soonBig : H.winBig, { s: secs(m.t) }), 'new') + (m.g === 2 ? '' : srcLine(C.cards[4].by)) + C.lines.map(function (l) { return say(l, 'new'); }).join('') + lab(H.defs, 'tr-dim') + '</div>' +
          pickOf('trPick', vBtns('gut', -1)) + row(btn('again', H.again, 1)), clipBox(m.t, m.g), 'tr-cs'),
        spot: m.g === 2 ? '[data-act="again"]' : '#trPick', spotTag: m.g === 2 ? S.tagPress : S.tagChoose,
        acts: { gut: function (j) { a.gut = +j; snd('tick'); go('about'); }, again: function () { m.g = -1; m.t = 0; clipEnd(); } },
        auto: function () { return ['[data-act="gut"][data-arg="1"]']; } };
    },
    /* the end questions: the shell's own quiz, with help that says where to look for each question */
    'e-q': function () { var q = st.eq, scr = Shell.quiz(S.end.qs, q, S.end, S.chips.length - 1, S.end.toFelt, function () { go('e-felt'); }); if (q.pick < 0 && S.end.helps[q.i]) scr.help = S.end.helps[q.i]; return scr; },
    about: function () {
      var A = S.about;
      return { chip: 0, job: A.job, help: A.help, spot: '#trDock', spotTag: S.tagChoose,
        stage: '<div class="card">' + kick(A.kicker) + say(A.lines[0]) + say(A.lines[1]) + lab(A.ask, 'tr-run') + '<div class="tr-docket" id="trDock">' + S.cases.map(function (c, i) { return '<button class="tr-dk" data-act="go" data-arg="' + i + '"><span>' + (i + 1) + '</span><div><b class="words">' + esc(c.name) + '</b><em class="words">' + esc(A.tease[i]) + '</em></div></button>'; }).join('') + '</div>' + lab(A.lines[2], 'tr-dim') + '</div>',
        acts: { go: function (i) { st.m.hard = +i; snd('tick'); go('bet'); Shell.firstDone(); } }, auto: function () { return ['[data-act="go"][data-arg="1"]']; } };
    },

    /* The stake for the whole hour: Ms Devlin will appeal every ruling. She guesses how many will stand. */
    bet: function () {
      var T = S.bet;
      return { chip: 0, job: T.job, help: T.help, spot: '#trPick', spotTag: S.tagChoose,
        stage: two(kick(T.kicker) + devB(T.who, T.says) + lab(T.def, 'tr-dim'), stem(T.ask) + pickOf('trPick', optBtns('bet', T.opts, -1), 'tr-col'), 'tr-cs'),
        acts: { bet: function (j) { st.m.bet = +j; snd('tick'); go('c1x'); } }, auto: function () { return ['[data-act="bet"][data-arg="1"]']; } };
    },

    /* Case 1: cross-examine Conor. One claim at a time; she clicks the evidence card that tests it. The card is marked, her verdict never is. */
    c1x: function () {
      var C = S.cases[0], a = st.c[0], T = S.cx, m = st.m.cx, n = T.claims.length, R = readOn(S.next, T), L = T.last, H = m.h || 0;
      /* the score against Conor, in the head of the scale on every claim: rounds are won and lost, and a dare or his last words count double */
      function duelK(h) { return h.replace('</p>', '<span class="words tr-duel">' + esc(m.i === 0 && m.hit !== 2 && !m.n && !H ? T.prize : f(T.duel, { a: m.n, b: H })) + '</span></p>'); }
      function rawT(ci) { return T.raw[ci] || C.cards[ci].text; }   /* the raw exhibit: she works out what it shows */
      function backB(t) { return '<div class="tr-claim tr-back"><span>' + esc(T.saysLab) + '</span><p>' + esc(t) + '</p></div>'; }
      if (m.i >= n && m.fin === 2) {
        var e = m.n > H ? 0 : m.n < H ? 2 : 1;
        R = readOn(S.next, { jobRes: T.jobEnd, helpRes: T.helpEnd });
        return { chip: 1, job: R.job, help: R.help, state: 'end', spot: '[data-act="next"]', spotTag: S.tagPress,
          stage: two('<p class="tr-res tr-top"><span class="words tr-stamp tr-bigs tr-v' + e + '">' + esc(f(T.duelEnd[e], { a: Math.max(m.n, H), b: Math.min(m.n, H) })) + '</span><span class="words tr-pill tr-p' + (e ? 1 : 0) + '">' + esc(T.prizeEnd[e ? 1 : 0]) + '</span></p>' + say(T.endBig, 'new') + say(T.endSay, 'new') + lab(f(T.bestRun, { n: m.best }), 'tr-dim') + row(btn('next', S.next, 0, 1)), duelK(scale(C, { sides: E.cxSides(n) }, 0)), 'tr-cs'),
          acts: { next: function () { a.sides = E.sidesOf(0); a.i = n; go('c1verdict'); } }, auto: autoNext };
      }
      if (m.i >= n) {   /* Conor's last words, worth 2 rounds: three things he says, and one is a lie the card can catch */
        var lb = m.lb || (m.lb = []), lmiss = lb.length > 0, sc = duelK(scale(C, { sides: E.cxSides(n) }, 0));
        if (m.fin === 1) {
          R = readOn(S.next, L);
          return { chip: 1, job: R.job, help: R.help, state: 'lier', spot: '[data-act="next"]', spotTag: S.tagPress,
            stage: two(kick(L.kicker) + '<p class="tr-res"><span class="words tr-stamp tr-v' + (m.lc ? 0 : 1) + '">' + esc(L.stamps[m.lc ? 0 : 1]) + '</span></p>' + say(L.res, 'new') + backB(L.conor) + lab(L.pts[m.lc ? 0 : 1], 'tr-run') + row(btn('next', S.next, 0, 1)), sc, 'tr-cs'),
            acts: { next: function () { m.fin = 2; } }, auto: autoNext };
        }
        var lo = [0, 1, 2].map(function (x) { return (x + P.hand[0]) % 3; });
        return { chip: 1, job: L.job, help: lmiss ? L.helpMiss : L.help, state: 'lieb' + lb.join(''), spot: '#trPick', spotTag: S.tagChoose,
          stage: two(kick(L.kicker) + '<div class="card tr-ev tr-evc' + (lmiss ? ' tr-hit' : '') + '">' + kick(T.cardLab) + evCard(T.hand[3], rawT(3)) + '</div>' + stem(L.ask) +
            pickOf('trPick', lo.map(function (x) { return '<button data-act="lie" data-arg="' + x + '"' + (has(lb, x) ? ' disabled' : '') + '>' + esc(L.lines[x]) + '</button>'; }), 'tr-reps tr-r1') + msg(lmiss ? say(L.no, 'new verdict no') : ''), sc, 'tr-cs'),
          acts: { lie: function (x) {
            x = +x;
            if (!E.cxLie(x)) { if (!lb.length) { m.h = (m.h || 0) + 2; m.run = 0; } if (!has(lb, x)) lb.push(x); snd('thud'); return; }
            m.lc = lb.length ? 0 : 1; if (m.lc) { m.n += 2; m.run++; if (m.run > m.best) m.best = m.run; } m.fin = 1; snd('ding');
          } },
          auto: function () { return ['[data-act="lie"][data-arg="' + L.lie + '"]']; } };
      }
      var cl = T.claims[m.i], k = C.cards[cl.card], head = kick(f(m.dbl ? T.dare.kicker : T.kicker, { i: m.i + 1, of: n })), bubble = '<div class="tr-claim"><span>' + esc(T.saysLab) + '</span><p>' + esc(cl.say) + '</p></div>';
      var slip = '<span class="words tr-stamp tr-v2 tr-slip">' + esc(T.slipStamp) + '</span>';
      function grinB(nm) { return '<div class="tr-claim tr-smug"><span class="words">' + esc(T.grin[Math.min(nm, T.grin.length) - 1]) + '</span><p>' + esc(cl.say) + '</p></div>'; }
      function scored(clean) { var w = m.dbl ? 2 : 1; m.lc = clean ? 1 : 0; if (clean) { m.n += w; m.run++; if (m.run > m.best) m.best = m.run; } else { m.h = (m.h || 0) + w; m.run = 0; } m.hit = 2; snd(cl.stands ? 'ding' : 'clunk'); }
      if (m.hit === 2) {   /* the result: the stamp, what the card shows, and Conor answers back */
        if (m.i === n - 1) R = readOn(S.next, { jobRes: T.jobRes, helpRes: T.helpLast });
        return { chip: 1, job: R.job, help: R.help, state: 'r' + m.i, spot: '[data-act="next"]', spotTag: S.tagPress,
          stage: two(head + '<p class="tr-res"><span class="words tr-stamp tr-v' + (cl.stands ? 0 : 2) + '">' + esc(T.stamps[cl.stands ? 0 : 1]) + '</span></p>' + say(cl.res, 'new') + (k.by ? srcLine(k.by) : '') +
            backB(T.conor[m.i]) + lab(f(T.toSide, { s: S.sides[E.cxSide(m.i)] }), 'tr-dim') + lab(m.lc ? (m.dbl ? T.dare.won : T.ptYou) : (m.dbl ? T.dare.lost : T.ptHim), 'tr-run') + (m.run >= 2 ? lab(f(T.streak, { n: m.run }), 'tr-run') : '') +
            row(btn('next', S.next, 0, 1)), duelK(scale(C, { sides: E.cxSides(m.i + 1) }, 0)), 'tr-cs'),
          acts: { next: function () { m.i++; m.hit = 0; m.bad = []; m.cb = []; m.p = 0; m.pb = []; m.pw = 0; m.dbl = 0; } }, auto: autoNext };
      }
      if (m.i === 2 && !m.hit && !m.dd && !m.bad.length) {   /* the dare on claim 3: she hears the claim, then chooses whether it counts double */
        return { chip: 1, job: T.dare.job, help: T.dare.help, state: 'dare', spot: '#trPick', spotTag: S.tagChoose,
          stage: two(head + bubble + backB(T.dare.says) + lab(T.dare.odds, 'tr-run') + pickOf('trPick', T.dare.opts.map(function (o, x) { return '<button data-act="dare" data-arg="' + x + '">' + esc(o) + '</button>'; })), duelK(scale(C, { sides: E.cxSides(m.i) }, 0)), 'tr-cs'),
          acts: { dare: function (x) { m.dd = 1; m.dbl = +x === 0 ? 1 : 0; snd('tick'); } },
          auto: function () { return ['[data-act="dare"][data-arg="0"]']; } };
      }
      var plays = E.cxPlays(m.i), trick = E.cxTrick(m.i);
      if (trick >= 0) {   /* claim 5: Conor plays two cards at once, and one of them is about something else */
        var tb = m.pb || [], tmiss = tb.length > 0, K = T.trick, pair = P.hand.filter(function (ci) { return plays.some(function (x) { return x.card === ci; }); });
        return { chip: 1, job: K.job, help: tmiss ? K.helpMiss : K.help, state: 'trick' + m.i + 'b' + tb.join(''), spot: '#trCards', spotTag: S.tagCard,
          stage: two(head + (tmiss ? grinB(tb.length) : lab(K.lab, 'tr-run') + bubble) + stem(K.ask) + '<div class="tr-cards tr-evs tr-duel tr-trk" id="trCards">' + pair.map(function (ci) {
              return '<button class="tr-cb" data-act="trick" data-arg="' + ci + '"' + (has(tb, ci) ? ' disabled' : '') + '><strong class="words">' + esc(T.hand[ci]) + '</strong><span class="words">' + esc(rawT(ci)) + '</span></button>';
            }).join('') + '</div>' + msg(tmiss ? say(K.no, 'new verdict no') : ''), duelK(scale(C, { sides: E.cxSides(m.i) }, 0)), 'tr-cs'),
          acts: { trick: function (ci) { ci = +ci; if (ci !== trick) { if (!has(tb, ci)) tb.push(ci); m.pb = tb; m.pw = (m.pw || 0) + 1; snd('thud'); return; } scored(!m.pw); } },
          auto: function () { return ['[data-act="trick"][data-arg="' + trick + '"]']; } };
      }
      if (plays.length) {   /* claims 4 and 6: Conor plays one card himself, and she says what his card really does */
        var p = Math.min(m.p || 0, plays.length - 1), pl = plays[p], pb = m.pb || [], pmiss = pb.length > 0;
        return { chip: 1, job: T.jobPlay, help: pmiss ? T.helpPlayMiss : T.helpPlay, state: 'play' + m.i + 'p' + p + 'b' + pb.join(''),
          stage: two(head + (m.i === 3 && !p && !pmiss ? lab(T.twist, 'tr-run') : '') + (pmiss ? grinB(pb.length) : bubble) +
            '<div class="card tr-ev tr-evc' + (pmiss ? ' tr-hit' : '') + '">' + (pmiss ? slip : '') + kick(T.playLab) + evCard(T.hand[pl.card], rawT(pl.card)) + '</div>' + stem(T.playAsk) +
            pickOf('trPick', T.playOpts.map(function (o, x) { return '<button data-act="play" data-arg="' + x + '"' + (has(pb, x) ? ' disabled' : '') + '>' + esc(o) + '</button>'; }), 'tr-plays') + msg(pmiss ? say(T.playNo, 'new verdict no') : ''), duelK(scale(C, { sides: E.cxSides(m.i) }, 0)), 'tr-cs'),
          spot: '#trPick', spotTag: S.tagChoose,
          acts: { play: function (x) {
            x = +x;
            if (!E.cxPlayRight(m.i, p, x)) { if (!has(pb, x)) pb.push(x); m.pb = pb; m.pw = (m.pw || 0) + 1; snd('thud'); return; }
            if (p < plays.length - 1) { m.p = p + 1; m.pb = []; snd('tick'); return; }
            scored(!m.pw);
          } },
          auto: function () { return ['[data-act="play"][data-arg="' + pl.is + '"]']; } };
      }
      if (m.hit === 1) {   /* she has the right card: now she reads it and calls the claim */
        var miss = m.cb.length > 0;
        return { chip: 1, job: T.jobCall, help: miss ? T.helpCallMiss : T.helpCall, state: 'call' + m.i + 'b' + m.cb.join(''),
          stage: two(head + (miss ? grinB(m.cb.length) : bubble) + '<div class="card tr-ev tr-evc' + (miss ? ' tr-hit' : '') + '">' + (miss ? slip : '') + kick(T.cardLab) + evCard(T.hand[cl.card], rawT(cl.card)) + '</div>' + stem(T.callAsk) +
            pickOf('trPick', T.callOpts.map(function (o, x) { return '<button data-act="call" data-arg="' + x + '"' + (has(m.cb, x) ? ' disabled' : '') + '>' + esc(o) + '</button>'; })) + msg(miss ? say(T.callNo, 'new verdict no') : ''), duelK(scale(C, { sides: E.cxSides(m.i) }, 0)), 'tr-cs'),
          spot: '#trPick', spotTag: S.tagChoose,
          acts: { call: function (x) {
            x = +x;
            if (!E.cxCall(m.i, x)) { if (!has(m.cb, x)) m.cb.push(x); snd('thud'); return; }
            scored(!m.bad.length && !m.cb.length);
          } },
          auto: function () { return ['[data-act="call"][data-arg="' + (cl.stands ? 0 : 1) + '"]']; } };
      }
      /* claims 1 to 3: all six cards stay in her hand, named by where they come from, so the name never gives the answer away */
      var show = m.bad.length >= 2, lastBad = m.bad.length ? m.bad[m.bad.length - 1] : -1;
      return { chip: 1, job: T.job, help: show ? T.helpShow : T.help, state: 'q' + m.i + 'b' + m.bad.length,
        stage: two(head + bubble + lab(T.handLab, 'tr-dim') + '<div class="tr-hand" id="trHand">' + P.hand.map(function (ci) {
          return '<button class="tr-cb" data-act="card" data-arg="' + ci + '"' + (has(m.bad, ci) ? ' disabled' : '') + (show && ci === cl.card ? ' id="trRight"' : '') + '><strong class="words">' + esc(T.hand[ci]) + '</strong></button>';
        }).join('') + '</div>' + msg(lastBad >= 0 ? say(f(T.aboutNo, { a: T.about[lastBad] }), 'new verdict no') + lab(T.lost, 'tr-dim') : m.i === 0 ? lab(T.rules, 'tr-dim') : ''), duelK(scale(C, { sides: E.cxSides(m.i) }, 0)), 'tr-cs'),
        spot: show ? '#trRight' : '#trHand', spotTag: S.tagCard,
        acts: { card: function (ci) { ci = +ci; if (E.cxRight(m.i, ci)) { m.hit = 1; snd('tick'); } else { if (!has(m.bad, ci)) m.bad.push(ci); snd('thud'); } } },
        auto: function () { return ['[data-act="card"][data-arg="' + cl.card + '"]']; } };
    },
    c1verdict: function () { return verdictV(ctx(0)); },
    c1why: function () { return evV(0); },
    /* Conor tries again: she adds one safeguard and watches what he does. The one that changes nothing sends her back to pick another. */
    c1guard: function () {
      var G = S.cases[0].guards, T = S.again, m = st.m.g1, picked = m.pick >= 0, real = picked && E.guardReal(0, m.pick), dud = picked && !real;
      var ok = m.ok || (m.ok = []), of = G.options.filter(function (o, j) { return E.guardReal(0, j); }).length;
      var left = kick(T.kicker) + stem(T.ask) + pickOf('trPick', P.guards[0].map(function (j) {
        return '<button data-act="g" data-arg="' + j + '"' + (has(m.bad, j) || real || has(ok, j) ? ' disabled' : '') + (m.pick === j ? ' class="on"' : has(ok, j) ? ' class="tr-got"' : '') + '>' + esc(G.options[j]) + '</button>';
      }), 'tr-col');
      var right = !picked ? '<div class="tr-beats tr-wait"></div>' : '<div class="tr-beats">' + G.plays[m.pick].map(function (l, i) { return '<p class="say new tr-beat tr-b' + i + '">' + esc(l) + '</p>'; }).join('') +
        '<div class="tr-played"><span class="words">' + esc(T.clipLab) + '</span><span class="words tr-stamp tr-v' + (dud ? 2 : 0) + '">' + esc(G.stamps[m.pick]) + '</span></div></div>' + lab(f(T.found, { n: ok.length, of: of }), 'tr-run') + (real ? row(btn('next', S.next, 0, 1) + (ok.length < of ? btn('more', T.more, 1) : '')) : '');
      return { chip: 1, job: !picked ? T.job : dud ? T.jobDud : T.jobDone, help: !picked ? T.help : dud ? T.helpDud : T.helpDone, state: 'g' + m.pick + 'b' + m.bad.length,
        stage: two(left, right, 'tr-gd'), spot: real ? null : '#trPick', spotTag: S.tagChoose,
        acts: { g: function (j) { j = +j; m.pick = j; if (E.guardReal(0, j)) { m.real = j; if (!has(ok, j)) ok.push(j); snd(ok.length >= of ? 'fanfare' : 'ding'); } else { if (!has(m.bad, j)) m.bad.push(j); snd('thud'); } },
          more: function () { m.pick = -1; }, next: function () { go('c2file'); } },
        auto: function () { if (real) return autoNext(); var j = P.guards[0].filter(function (q) { return E.guardReal(0, q); })[0]; return ['[data-act="g"][data-arg="' + j + '"]']; } };
    },

    /* Case 2: predict a real study, then run her own term */
    c2file: function () { return fileV(1, 2, 'c2study'); },
    c2study: function () {
      var T = S.study, m = st.m.study, n = T.rounds.length, i = Math.min(m.i, n - 1), r = T.rounds[i], done = m.pick >= 0, hit = done && E.studyRight(i, m.pick), R = readOn(S.next, S.study);
      var chart = bars([{ cap: T.restCap, h: 100 / 1.5 }, { cap: r.cap, h: done ? r.bars[1] / 1.5 : 100 / 1.5, q: !done, pop: done, txt: done ? '' : '?' }], 'tr-b2');
      var head = kick(f(T.kicker, { i: i + 1, of: n })) + lab(T.lab, 'tr-dim');
      if (!done) {
        return { chip: 2, job: T.job, help: T.help, state: 'q' + i, stage: two(head + stem(r.ask) + pickOf('trPick', optBtns('pick', T.opts, -1), 'tr-col'), chart, 'tr-cs'), spot: '#trPick', spotTag: S.tagChoose,
          acts: { pick: function (j) { m.pick = +j; if (E.studyRight(i, m.pick)) { m.n++; snd('ding'); } else snd('clunk'); } },
          auto: function () { return ['[data-act="pick"][data-arg="0"]']; } };
      }
      if (i === n - 1) R = readOn(S.next, { jobRes: T.jobRes, helpRes: T.helpLast });
      return { chip: 2, job: R.job, help: R.help, state: 'r' + i,
        stage: two(head + say(hit ? S.hit : S.miss, 'new ' + (hit ? 'verdict ok' : 'tr-miss')) + say(r.show, 'new') + srcLine(T.by) + (i === n - 1 ? lab(f(S.called, { n: m.n, of: n }), 'tr-dim') : '') + row(btn('next', S.next, 0, 1)), chart, 'tr-cs'),
        acts: { next: function () { if (i < n - 1) { m.i = i + 1; m.pick = -1; } else { m.i = n; go('c2term'); } } }, auto: autoNext };
    },
    c2term: function () {
      var T = S.term, G = S.cases[1].guards, m = st.m.term, cur = termCur(m), fresh = m.run > 0 && m.was === cur;
      var sw = pickOf('trSw', T.onOff.map(function (o, j) { return '<button data-act="sw" data-arg="' + j + '"' + ((j === 0) === !!m.on ? ' class="on"' : '') + '>' + esc(o) + '</button>'; }));
      var rules = pickOf('trRules', P.rules.map(function (j) { return '<button data-act="rule" data-arg="' + j + '"' + (m.on ? '' : ' disabled') + (has(m.rules, j) ? ' class="on"' : '') + '>' + esc(G.options[j]) + '</button>'; }), 'tr-rules');
      var note = !m.on ? say(T.offNote) : m.full ? say(T.full, 'new verdict no') : say(T.rule);
      var left = stem(T.ask) + '<div class="tr-set">' + lab(T.helperLab, 'tr-dim') + sw + '</div><div class="tr-set">' + lab(T.rulesLab, 'tr-dim') + rules + '</div>' + msg(note) +
        row(btn('run', T.run, 0, fresh ? 0 : 1, null, fresh) + (fresh ? btn('keep', T.keep, 0, 1) : ''));
      return { chip: 2, job: fresh ? T.jobRun : T.job, help: fresh ? T.helpRun : m.full ? T.helpFull : m.on ? T.help : T.helpOff, state: 't' + m.run + (fresh ? 'f' : 'c' + cur) + (m.full ? 'x' : ''),
        stage: two(left, termReport(m, fresh ? 1 : 0), 'tr-cs'), spot: fresh ? '[data-act="keep"]' : m.on ? '#trRules' : '#trSw', spotTag: fresh ? S.tagPress : S.tagChoose,
        acts: { sw: function (j) { m.on = +j === 0 ? 1 : 0; m.full = 0; snd('toggle'); },
          rule: function (j) { j = +j; var k = m.rules.indexOf(j); m.full = 0; if (k >= 0) m.rules.splice(k, 1); else if (!E.termOk(m.rules.concat([j]))) { m.full = 1; snd('thud'); return; } else m.rules.push(j); snd('toggle'); },
          run: function () { m.run++; m.res = E.term(m.on, m.rules); m.was = termCur(m); m.full = 0; snd(E.termScore(m.res) >= 3 ? 'ding' : 'clunk'); },
          keep: function () { st.c[1].sides = E.sidesOf(1); go('c2verdict'); } },
        auto: function () {
          if (!fresh) return ['[data-act="run"]'];
          if (m.run !== 1) return ['[data-act="keep"]'];
          var want = [0, 2], steps = [];   /* second run of the walk: the two rules that fix the most */
          m.rules.forEach(function (j) { if (!has(want, j)) steps.push('[data-act="rule"][data-arg="' + j + '"]'); });
          want.forEach(function (j) { if (!has(m.rules, j)) steps.push('[data-act="rule"][data-arg="' + j + '"]'); });
          return steps.concat(['[data-act="run"]']);
        } };
    },
    c2verdict: function () {
      var c = ctx(1), m = st.m.term, sc = m.res ? E.termScore(m.res) : 0;
      c.sum = f(S.term.sum, { a: sc, b: S.term.lines.length - sc }); c.side = '<div class="card tr-look">' + kick(S.term.sawK) + say(S.term.saw) + '</div>' + devB(S.ap.who, S.term.tease); c.vHelp = S.term.helpV; return verdictV(c);
    },
    c2why: function () { return evV(1); },

    /* Case 3: higher or lower, two numbers that are both true, then her vote and its front page */
    c3file: function () { return fileV(2, 3, 'c3hl'); },
    c3hl: function () {
      var T = S.hl, m = st.m.hl, n = T.rounds.length, i = Math.min(m.i, n - 1), r = T.rounds[i], done = m.pick >= 0, hit = done && m.pick === E.hlRight(i), R = readOn(S.next, S.hl);
      var list = r.own ? r.own.map(function (b, j) { var known = j === 0 || done; return { cap: b.cap, txt: known ? b.txt : '?', h: known ? b.v / 70 * 100 : 45, q: !known, pop: done && j === 1 }; }) :
        T.bars.filter(function (b) { return b.at <= i + 1; }).map(function (b) { var known = b.at <= i || done; return { cap: b.cap, txt: known ? b.txt : '?', h: known ? b.v / 22 * 100 : 45, q: !known, pop: done && b.at === i + 1 }; });
      var chart = '<div class="tr-chart">' + lab(r.own ? r.labOwn : T.labChart, 'tr-dim') + bars(list, 'tr-b4' + (list.length > 4 ? ' tr-b5' : '')) + '</div>';
      var head = kick(f(T.kicker, { i: i + 1, of: n }));
      if (!done) {
        return { chip: 3, job: T.job, help: T.helps[i], state: 'q' + i, stage: two(head + say(r.lab) + stem(r.ask) + pickOf('trPick', optBtns('pick', T.opts, -1)), chart, 'tr-cs'), spot: '#trPick', spotTag: S.tagChoose,
          acts: { pick: function (j) { m.pick = +j; if (m.pick === E.hlRight(i)) { m.n++; m.run = (m.run || 0) + 1; snd('ding'); } else { m.run = 0; snd('clunk'); } } },
          auto: function () { return ['[data-act="pick"][data-arg="' + E.hlRight(i) + '"]']; } };
      }
      if (i === n - 1) R = readOn(S.next, { jobRes: T.jobRes, helpRes: T.helpLast });
      return { chip: 3, job: R.job, help: R.help, state: 'r' + i, spot: '[data-act="next"]', spotTag: S.tagPress,
        stage: two(head + say(hit ? S.hit : S.miss, 'new ' + (hit ? 'verdict ok' : 'tr-miss')) + say(r.show, 'new') + srcLine(r.by) + (m.run >= 2 ? lab(f(T.streak, { n: m.run }), 'tr-run') : '') + (i === n - 1 ? lab(f(S.called, { n: m.n, of: n }), 'tr-dim') : '') + row(btn('next', S.next, 0, 1)), chart, 'tr-cs'),
        acts: { next: function () { if (i < n - 1) { m.i = i + 1; m.pick = -1; } else { m.i = n; go('c3two'); } } }, auto: autoNext };
    },
    c3two: function () {
      var T = S.two, m = st.m.two, R = readOn(S.next, T);
      if (m.s === 0) {
        return { chip: 3, job: T.job, help: T.help, state: 'q', stage: kick(T.kicker) + numCards() + pickOf('trPick', optBtns('who', T.opts, -1)), spot: '#trPick', spotTag: S.tagChoose,
          acts: { who: function (j) { m.pick = +j; m.s = 1; snd(m.pick === 2 ? 'ding' : 'clunk'); } },
          auto: function () { return ['[data-act="who"][data-arg="2"]']; } };
      }
      return { chip: 3, job: R.job, help: R.help, state: 'a', spot: '[data-act="next"]', spotTag: S.tagPress,
        stage: kick(T.kicker) + big(m.pick === 2 ? T.hitBig : T.missBig, 'new') + say(T.both, 'new') + say(T.twoDev, 'new') + numCards() + row(btn('next', S.next, 0, 1)),
        acts: { next: function () { go('c3vote'); } }, auto: autoNext };
    },
    c3vote: function () {
      var C = S.cases[2], G = C.guards, T = S.vote, m = st.m.vote, a = st.c[2], head = lab(C.lab, 'tr-case') + kick(T.kicker);
      if (m.s === 0) {
        return { chip: 3, job: T.job, help: T.help, state: 'v', stage: head + stem(T.ask) + pickOf('trPick', optBtns('vote', T.opts, -1)), spot: '#trPick', spotTag: S.tagChoose,
          acts: { vote: function (j) { m.v = +j; m.cond = -1; m.t = (m.t || 0) + 1; m.s = m.v === 1 ? 1 : 2; snd('tick'); } },
          auto: function () { return ['[data-act="vote"][data-arg="' + (m.t ? 1 : 0) + '"]']; } };
      }
      if (m.s === 1) {
        return { chip: 3, job: T.jobCond, help: T.helpCond, state: 'cond', stage: head + stem(T.condAsk) + pickOf('trPick', P.guards[2].map(function (j) {
          return '<button data-act="cond" data-arg="' + j + '">' + esc(G.options[j]) + '</button>'; }), 'tr-col'), spot: '#trPick', spotTag: S.tagChoose,
          acts: { cond: function (j) { m.cond = +j; m.s = 2; snd(E.voteDud(m.v, m.cond) ? 'thud' : 'ding'); } },
          auto: function () { var j = P.guards[2].filter(function (q) { return !E.voteDud(1, q); })[0]; return ['[data-act="cond"][data-arg="' + j + '"]']; } };
      }
      var pg = T.pages[E.votePage(m.v, m.cond)], dud = E.voteDud(m.v, m.cond);
      return { chip: 3, job: dud ? T.jobDud : T.jobPage, help: dud ? T.helpDud : T.helpPage, state: 'page' + m.v + '_' + m.cond,
        stage: '<div class="tr-paper"><div class="tr-pt"><strong>' + esc(T.paper) + '</strong><span>' + esc(T.year) + '</span></div><p class="tr-head">' + esc(pg.title) + '</p>' +
          pg.lines.map(function (l) { return say(l, 'new'); }).join('') + '</div>' + (dud ? say(T.dud, 'new verdict no') : '') +
          row(dud ? btn('again', T.back, 0, 1) : btn('keep', T.keep, 0, 1) + btn('again', T.back, 1)),
        acts: { keep: function () { a.v = m.v; a.sides = E.sidesOf(2); a.why = -1; a.keep = 0; a.look = 0; snd('ding'); go('c3why'); },
          again: function () { m.s = 0; m.v = -1; m.cond = -1; snd('tick'); } },
        auto: function () { return ['[data-act="' + (dud || m.t === 1 ? 'again' : 'keep') + '"]']; } };
    },
    c3why: function () { return evV(2); },
    ap1: function () { return apV(0); },
    ap2: function () { return apV(1); },
    ap3: function () { return apV(2); },

    out: function () {
      var O = S.out, A = st.m.ap, n = S.cases.length, stood = A.filter(function (x) { return x.first; }).length, b = st.m.bet, guess = n - b;
      var cards = S.cases.map(function (C, k) {
        var a = st.c[k], it = E.evItems(k)[a.why], lines = [];
        if (it) lines.push(f(S.rest.restsOn, { t: it.title }));
        lines.push(A[k].first ? S.ap.first : A[k].re ? S.ap.later : S.ap.shook);
        return rulingCard(f(CS.caseN, { n: k + 1, c: C.name }), lines, a.v);
      }).join('');
      var betLine = b < 0 ? '' : f(O.bet, { b: O.betWords[b] }) + ' ' + (stood === guess ? O.betHit : stood > guess ? O.betLow : O.betHigh);
      var pts = 0; st.c.forEach(function (c, k) { if (k < n) pts += (A[k].first ? 1 : -1) * (c.stake || 1) * (c.dbl ? 2 : 1); }); if (st.m.cx.n > (st.m.cx.h || 0)) pts += 2;
      return { chip: 4, job: O.job, help: O.help, spot: '[data-act="next"]', spotTag: S.tagPress,
        stage: kick(O.big) + '<div class="tr-three">' + cards + '</div>' + two(say(f(O.stood, { n: stood, of: n })) + (betLine ? say(betLine) : '') + row(btn('next', S.next, 0, 1) + '<span class="words tr-stkl">' + esc(f(O.stakes, { n: (pts > 0 ? '+' : pts < 0 ? '\u2212' : '') + Math.abs(pts) })) + '</span>'), devB(O.who, O.dev[stood]), 'tr-cs'),
        acts: { next: function () { go('x-menu'); } }, auto: autoNext };
    }
  };

  /* ---------- More to try ---------- */
  var sprint = { id: 0, last: 0 };
  function sprintOver(x) { x.nb = x.r > st.m.rec.sprint ? 1 : 0; if (x.nb) st.m.rec.sprint = x.r; finish(x); }
  function sprintTick() {
    var x = st.x.fact, now = Date.now(), el;
    if (st.scr !== 'x-fact' || !x || !x.s || x.ph) { clearInterval(sprint.id); sprint.id = 0; return; }
    if (Shell.live()) x.left -= now - sprint.last;   /* the clock waits while help is open */
    sprint.last = now;
    if (x.left <= 0) { clearInterval(sprint.id); sprint.id = 0; sprintOver(x); Shell.save(); Shell.render(); return; }
    el = document.getElementById('trSecs'); if (el) el.textContent = f(S.fact.clock, { s: Math.ceil(x.left / 1000) });
  }
  var BASE = {
    shop: function () { return { s: 0, a: newCase() }; },
    quick: function () { return { i: 0, pick: -1, picks: [], ch: 0, was: -1, chd: 0 }; },
    fact: function () { return { s: 0, i: 0, r: 0, left: E.sprintMs, last: -1, nb: 0 }; },
    judge: function () { return { lv: 1, at: 0, i: 0, s: 0, nb: 0, m: 0, li: 0, ls: 0, lp: 0, lb: 0 }; },
    stop: function () { return { g: -1, t: 0, nb: 0 }; },
    scam: function () { return { i: 0, l: 0, out: -1, pts: 0, nb: 0 }; },
    mind: function () { return { i: 0, bad: [], hit: 0, pts: 0 }; },
    label: function () { return { on: [0, 0, 0, 0, 0, 0, 0, 0], bad: [], checks: 0 }; },
    order: function () { return { placed: [], bad: [] }; },
    headline: function () { return { r: 0, sel: [-1, -1, -1], off: [[], [], []], bad: [], w: {}, ok: 0 }; }
  };
  function xs(id) { var x = st.x[id]; if (!x) { x = st.x[id] = BASE[id](); x.n = 0; x.play = 0; x.ph = 0; } return x; }
  function replayX(id) { var o = st.x[id], x = BASE[id](); x.n = o.n; x.play = o.play + 1; x.ph = 0; st.x[id] = x; }
  function finish(x) { x.ph = 1; x.n++; snd('fanfare'); }
  function order(n, plan, play) { return play ? E.replay(n, Shell.who, play) : plan; }
  function backRow(more) { return row((more || '') + btn('back', X.back, 1)); }
  function back() { go('x-menu'); }
  function endScr(text, id, extra) {
    return { chip: XC, job: (S[id] || {}).jobEnd || X.jobEnd, help: (S[id] || {}).helpEnd || X.helpEnd, state: 'end', spot: '#trEnd', spotTag: S.tagChoose, stage: big(text) + (extra || '') + '<div class="row" id="trEnd">' + btn('again', X.again, 0, 1) + btn('back', X.back, 1) + '</div>', acts: { again: function () { replayX(id); }, back: back }, auto: function () { return []; } };
  }
  function withBack(o) {   // Back sits beside the quiz's own button when there is one, so the screen is one row shorter
    var s = o.stage, r = s.lastIndexOf('<div class="row">');
    o.stage = r >= 0 && r > s.lastIndexOf('<div class="opts') && s.slice(-6) === '</div>' ? s.slice(0, -6) + btn('back', X.back, 1) + '</div>' : s + backRow();
    o.acts.back = back; return o;
  }
  function tileNote(id) { var x = st.x[id]; return x && x.n ? X.doneTag : ''; }
  function qpic(name) { var m = /^mind(\d)$/.exec(name); return m ? '<div class="tr-bubble"><span>' + esc(S.mind.saysLab) + '</span><p>' + esc(S.mind.claims[+m[1]]) + '</p></div>' : ''; }
  /* a two-way sort, one item at a time: Fact or opinion, and AI or me first */

  var EXTRA = {
    'x-menu': function () {
      return { chip: XC, job: X.job, help: X.help,
        stage: '<div class="tiles">' + X.tiles.map(function (t) { var note = tileNote(t.id); return '<button class="tile" data-act="open" data-arg="' + t.id + '"><strong>' + esc(t.t) + '</strong>' + esc(t.d) + (note ? '<small class="tag">' + esc(note) + '</small>' : '') + '</button>'; }).join('') + '</div>',
        acts: { open: function (a) { var x = st.x[a]; if (x && x.ph) replayX(a); go('x-' + a); } }, auto: function () { return []; } };
    },
    'x-shop': function () {
      var T = S.shop, x = xs('shop'), a = x.a;
      if (x.ph) return endScr(f(T.end, { v: S.verdicts[a.v] }), 'shop');
      var c = { C: T.c, a: a, chip: XC, back: 1, lookAuto: 'keep', toVerdict: function () { x.s = 1; }, toWhy: function () { x.s = 2; } };
      if (x.s === 0) { c.done = function () { x.s = 1; }; return cardsV(c); }
      if (x.s === 1) { c.vHelp = T.helpV; return verdictV(c); }
      c.done = function () { finish(x); }; return whyV(c);
    },
    'x-quick': function () {
      var T = S.quick, x = xs('quick'), n = T.items.length, t;
      if (x.ph) { t = E.tally(x.picks); var mx = Math.max(t[0], t[1], t[2]), si = mx * 2 > n ? t.indexOf(mx) : 3; var e = endScr(f(T.endCh, { n: x.chd || 0, of: n }), 'quick', say(T.styleSay[si])); e.stage = lab(T.endLab) + '<p class="tr-res"><span class="words tr-stamp tr-bigs tr-v' + si + '">' + esc(T.styles[si]) + '</span></p>' + lab(f(T.end, { a: t[0], b: t[1], c: t[2] }), 'tr-run') + lab((x.bet === (x.chd || 0) ? T.endBet[0] : f(T.endBet[1], { b: T.betOpts[x.bet || 0].toLowerCase(), n: x.chd || 0 })) + ' ' + f(T.endDev, { n: x.dg || 0, of: n }), 'tr-dim') + e.stage; return e; }
      if (x.bp !== (x.play || 0)) return { chip: XC, job: T.betJob, help: T.betHelp, state: 'bet', stage: kick(T.betK) + say(T.betSay) + stem(T.betStem) + pickOf('trPick', T.betOpts.map(function (o, j) { return '<button data-act="bet" data-arg="' + j + '">' + esc(o) + '</button>'; })) + backRow(''), spot: '#trPick', spotTag: S.tagChoose,
        acts: { bet: function (j) { x.bet = +j; x.bp = x.play || 0; snd('tick'); }, back: back }, auto: function () { return ['[data-act="bet"][data-arg="1"]']; } };   /* the stake: she bets how many of her own verdicts will move */
      var it = T.items[order(n, P.quick, x.play)[x.i]], kk = kick(f(T.count, { i: x.i + 1, of: n })), head = (x.sh ? '<div class="tr-vh">' + kk + '<span class="words tr-quip new">' + esc(T.dev[x.lg][x.lr]) + '</span></div>' : kk) + stem(it.cap), weigh = '<div class="card tr-weigh">' + kick(T.weighK) + say(it.w, 'new') + '</div>';
      var tally = x.dg || x.df ? '<span class="words tr-stkl">' + esc(f(T.devScore, { a: x.df || 0, b: x.dg || 0 })) + '</span>' : '';
      function reveal(c) { var g = E.replay(2, Shell.who, 'qg' + (x.play || 0) + 'i' + x.i)[0]; x.lg = g; x.lr = g === c ? 1 : 0; if (x.lr) x.dg = (x.dg || 0) + 1; else x.df = (x.df || 0) + 1; x.sh = 1; snd(x.lr ? 'thud' : 'ding'); }   /* her guess was fixed before the pupil chose */
      function done() { if (x.was >= 0 && x.pick !== x.was) x.chd = (x.chd || 0) + 1; x.picks.push(x.pick); x.pick = -1; x.ch = 0; x.was = -1; if (++x.i >= n) finish(x); }
      if (x.pick < 0) {   /* her verdict: first go, or thinking again with the thing to weigh still on the screen */
        return { chip: XC, job: x.ch ? T.jobChg : T.job, help: x.ch ? T.helpChg : T.help, state: x.i + (x.ch ? 'c' : 'a'),
          stage: head + pickOf('trPick', vBtns('pick', -1)) + (x.ch ? weigh : '') + backRow(tally), spot: '#trPick', spotTag: S.tagChoose,
          acts: { pick: function (j) { x.pick = +j; x.sh = 0; snd('tick'); if (x.ch) done(); }, back: back },
          auto: function () { return ['[data-act="pick"][data-arg="1"]']; } };
      }
      return { chip: XC, job: T.jobKeep, help: T.helpKeep, state: x.i + 'b',
        stage: head + pickOf('trPick', vBtns('pick', x.pick, 1)) + weigh + pickOf('trKeep', ['<button data-act="keep">' + esc(T.keep) + '</button>', '<button data-act="chg">' + esc(T.chg) + '</button>']) + backRow('<span class="words tr-stkl">' + esc(T.sealG) + '</span>'),
        spot: '#trKeep', spotTag: S.tagChoose,
        acts: { keep: function () { reveal(0); done(); }, chg: function () { reveal(1); x.was = x.pick; x.ch = 1; x.pick = -1; }, back: back },
        auto: function () { return ['[data-act="keep"]']; } };
    },
    /* Sixty seconds: fact or opinion. A wrong click costs five seconds. The clock waits while help is open. */
    'x-fact': function () {
      var T = S.fact, x = xs('fact'), pool = E.sprintPool(), ord = order(pool.length, P.sprint, x.play), rec = st.m.rec;
      if (x.ph) return endScr(f(x.i >= pool.length ? T.endPile : T.endTime, { n: x.r }), 'fact', lab(f(T.best, { n: rec.sprint }), 'tr-run') + (x.nb ? say(T.newBest) : ''));
      if (!x.s) {
        return { chip: XC, job: T.jobGo, help: T.helpGo, state: 'go', spot: '[data-act="go"]', spotTag: S.tagPress,
          stage: lab(T.ruleLab, 'tr-case') + big(T.intro) + say(T.cost) + (rec.sprint ? lab(f(T.best, { n: rec.sprint }), 'tr-run') : '') + backRow(btn('go', T.go, 0, 1)),
          acts: { go: function () { x.s = 1; snd('tick'); sprint.last = Date.now(); }, back: back }, auto: function () { return ['[data-act="go"]']; } };
      }
      var it = pool[ord[x.i]];
      return { chip: XC, job: T.job, help: T.help, state: 'run' + x.i, spot: '#trPick', spotTag: S.tagChoose,
        stage: '<div class="tr-sprint"><p class="tr-clock" id="trSecs">' + esc(f(T.clock, { s: Math.max(0, Math.ceil(x.left / 1000)) })) + '</p>' + lab(f(T.sofar, { n: x.r }), 'tr-run') + (x.last >= 0 ? say(x.last ? T.wasFact : T.wasOp, 'new verdict no') : '') + '</div>' +
          lab(T.ruleLab, 'tr-case') + stem(it.t) + pickOf('trPick', optBtns('pick', T.opts, -1)) + backRow(),
        after: function () { if (!sprint.id) { sprint.last = Date.now(); sprint.id = setInterval(sprintTick, 100); } },
        acts: { pick: function (j) {
          if ((+j === 0) === !!it.fact) { x.r++; x.last = -1; snd('ding'); } else { x.left -= E.sprintCost; x.last = it.fact ? 1 : 0; snd('thud'); }
          x.i++; if (x.i >= pool.length || x.left <= 0) sprintOver(x);
        }, back: back },
        auto: function () { return ['[data-act="pick"][data-arg="' + (it.fact ? 0 : 1) + '"]']; } };
    },
    /* Appeal judge: she is the judge now. Ten levels, each one ruling longer. One wrong stamp loses the level. */
    'x-judge': function () {
      var T = S.judge, x = xs('judge'), rec = st.m.rec, of = E.judgeLevels;
      function longGo() { x.m = 1; x.li = 0; x.ls = 0; x.lb = 0; snd('click'); }
      if (x.ph && !x.m) {
        return { chip: XC, job: T.jobAll, help: T.helpAll, state: 'all', spot: '[data-act="long"]', spotTag: S.tagPress,
          stage: big(T.allBig) + say(T.allSay) + say(T.longSay) + (rec.run ? lab(f(T.runBest, { n: rec.run }), 'tr-run') : '') + row(btn('long', T.longBtn, 0, 1) + btn('again', X.again, 1) + btn('back', X.back, 1)),
          acts: { long: longGo, again: function () { replayX('judge'); }, back: back }, auto: function () { return []; } };
      }
      var set = x.m ? E.judgeRun(Shell.who, x.play * 100 + x.lp) : E.judgeSet(x.lv, Shell.who, x.play * 100 + x.at), n = set.length, q = set[Math.min(x.m ? x.li : x.i, n - 1)], it = E.evItems(q.k)[q.e];
      var head = kick(x.m ? f(T.runKick, { i: Math.min(x.li, n - 1) + 1 }) : f(T.kicker, { l: x.lv, of: of, i: Math.min(x.i, n - 1) + 1, n: n }));
      var card = '<div class="card tr-rul tr-mine' + ((x.m ? x.ls : x.s) === 2 ? ' tr-fell' : '') + '">' + kick(f(CS.caseN, { n: q.k + 1, c: S.cases[q.k].name })) + '<div class="tr-jr">' + lab(T.vLab, 'tr-el') + '<span class="words tr-stamp tr-v' + q.v + '">' + esc(S.verdicts[q.v]) + '</span></div>' + lab(T.eLab, 'tr-el') + evCard(it.title, it.text) + '</div>';
      /* the long run: no levels, every ruling once, one slip ends it, best run kept */
      if (x.m) {
        var lNext = function () { x.li++; x.ls = 0; if (x.li >= n) lEnd(3); else snd('ding'); };
        var lEnd = function (how) { x.ls = how; x.lb = x.li > (rec.run || 0) ? 1 : 0; if (x.lb) rec.run = x.li; snd(how === 3 ? 'fanfare' : 'thud'); };
        var slip = x.li >= 3 && !rec.run;   // the test walk plays three right, then slips, so the end of a run is walked too
        if (x.ls >= 2) {
          return { chip: XC, job: T.jobOver, help: T.helpOver, state: 'over' + x.lp, spot: '[data-act="again"]', spotTag: S.tagPress,
            stage: head + two(card, big(f(x.ls === 3 ? T.runAll : T.runOver, { n: x.li }), 'new') + (x.ls === 2 ? say(T.truth[q.why], 'new') : '') + (x.lb ? say(T.runNew, 'new verdict ok') : lab(f(T.runBest, { n: rec.run || 0 }), 'tr-run')) + row(btn('again', X.again, 0, 1) + btn('lv', T.toLevels, 1) + btn('back', X.back, 1)), 'tr-cs'),
            acts: { again: function () { x.lp++; x.li = 0; x.ls = 0; x.lb = 0; }, lv: function () { x.m = 0; x.ls = 0; }, back: function () { x.m = 0; x.ls = 0; back(); } }, auto: function () { return []; } };
        }
        if (x.ls === 1) {
          return { chip: XC, job: T.jobWhy, help: T.helpWhy, state: 'lwhy' + x.lp + '.' + x.li, spot: '#trPick', spotTag: S.tagChoose,
            stage: head + two(card, stem(T.whyAsk) + pickOf('trPick', optBtns('why', T.whys, -1), 'tr-col') + backRow(btn('undo', T.undo, 1)), 'tr-cs'),
            acts: { why: function (j) { if (E.judgeRight(q, 1, +j)) lNext(); else lEnd(2); }, undo: function () { x.ls = 0; }, back: back },
            auto: function () { return ['[data-act="why"][data-arg="' + Math.max(0, q.why - 1) + '"]']; } };
        }
        return { chip: XC, job: T.job, help: T.help, state: 'lst' + x.lp + '.' + x.li, spot: '#trPick', spotTag: S.tagStamp,
          stage: head + two(card, pickOf('trPick', optBtns('stamp', T.opts, -1), 'tr-col tr-stamps') + lab(f(T.runSo, { n: x.li }), 'tr-run') + backRow(), 'tr-cs'),
          acts: { stamp: function (j) { if (+j === 1) { x.ls = 1; snd('tick'); } else if (E.judgeRight(q, 0, 0)) lNext(); else lEnd(2); }, back: back },
          auto: function () { return ['[data-act="stamp"][data-arg="' + ((q.why === 0) !== slip ? 0 : 1) + '"]']; } };
      }
      function next() { x.i++; x.s = 0; if (x.i >= n) { if (!x.n) x.n = 1; x.nb = x.lv > rec.judge ? 1 : 0; if (x.nb) rec.judge = x.lv; if (x.lv >= of) { finish(x); x.n = 1; return; } x.s = 3; snd('fanfare'); } else snd('ding'); }
      function fail() { x.s = 2; snd('thud'); }
      if (x.s === 3) {
        return { chip: XC, job: T.jobPass, help: T.helpPass, state: 'pass' + x.lv, spot: '[data-act="lv"]', spotTag: S.tagPress,
          stage: '<p class="tr-passp"><span class="words tr-stamp tr-bigs tr-v0">' + esc(f(T.passBig, { l: x.lv })) + '</span></p>' + (x.nb ? say(T.newBestLv, 'new verdict ok') : lab(f(T.best, { n: rec.judge }), 'tr-run')) + say(f(T.nextSay, { l: x.lv + 1, n: E.judgeN(x.lv + 1) })) + say(T.longSay) + row(btn('lv', T.nextLv, 0, 1) + btn('long', T.longBtn, 1) + btn('back', X.back, 1)),
          acts: { lv: function () { x.lv++; x.i = 0; x.s = 0; x.at = 0; }, long: longGo, back: back }, auto: function () { return rec.run || x.lp ? [] : ['[data-act="long"]']; } };
      }
      if (x.s === 2) {
        return { chip: XC, job: T.jobFail, help: T.helpFail, state: 'fail', spot: '[data-act="retry"]', spotTag: S.tagPress,
          stage: head + two(card, big(T.failBig, 'new') + say(T.truth[q.why], 'new') + backRow(btn('retry', T.retry, 0, 1)), 'tr-cs'),
          acts: { retry: function () { x.at++; x.i = 0; x.s = 0; }, back: back }, auto: function () { return ['[data-act="retry"]']; } };
      }
      if (x.s === 1) {
        return { chip: XC, job: T.jobWhy, help: T.helpWhy, state: 'why' + x.lv + '.' + x.at + '.' + x.i, spot: '#trPick', spotTag: S.tagChoose,
          stage: head + two(card, stem(T.whyAsk) + pickOf('trPick', optBtns('why', T.whys, -1), 'tr-col') + backRow(btn('undo', T.undo, 1)), 'tr-cs'),
          acts: { why: function (j) { if (E.judgeRight(q, 1, +j)) next(); else fail(); }, undo: function () { x.s = 0; }, back: back },
          auto: function () { return ['[data-act="why"][data-arg="' + Math.max(0, q.why - 1) + '"]']; } };
      }
      return { chip: XC, job: T.job, help: T.help, state: 'st' + x.lv + '.' + x.at + '.' + x.i, spot: '#trPick', spotTag: S.tagStamp,
        stage: head + two(card, pickOf('trPick', optBtns('stamp', T.opts, -1), 'tr-col tr-stamps') + (rec.judge ? lab(f(T.best, { n: rec.judge }), 'tr-run') : '') + backRow(), 'tr-cs'),
        acts: { stamp: function (j) { if (+j === 1) { x.s = 1; snd('tick'); } else if (E.judgeRight(q, 0, 0)) next(); else fail(); }, back: back },
        auto: function () { return ['[data-act="stamp"][data-arg="' + (q.why === 0 ? 0 : 1) + '"]']; } };
    },
    /* The opening game again, harder: the clock hides after one second. Her closest stop is kept. */
    'x-stop': function () {
      var T = S.stop, H = S.hook, x = xs('stop'), rec = st.m.rec;
      function box(ms) {
        var r = E.rng(E.hash('tribunal|clip')), lit = clipLit(ms), bars = '', i;
        for (i = 0; i < CLIP_BARS; i++) bars += '<i' + (i < lit ? ' class="on"' : '') + ' style="height:' + (22 + Math.round(r() * 70)) + '%"></i>';
        return '<div class="tr-clip' + (x.ph ? ' tr-c' + x.g : '') + '" id="trClip"><p class="tr-slab">' + esc(H.wave) + '</p><div class="tr-wave" id="trWave">' + bars + '</div><p class="tr-clock" id="trSec">' + esc(f(H.secs, { s: x.ph ? (ms / 1000).toFixed(2) : secs(ms) })) + '</p>' +
          '<p class="tr-slab">' + esc(H.need) + '</p><div class="tr-meter"><i id="trFill" style="width:' + Math.min(100, ms / E.clipMs * 100) + '%"></i></div></div>';
      }
      var bestL = rec.stop ? lab(f(T.best, { s: (rec.stop / 1000).toFixed(2) }), 'tr-run') : '';
      if (x.ph) {
        var late = x.g === 1;
        return { chip: XC, job: T.jobEnd, help: late ? T.helpLate : T.helpEnd, state: 'end', spot: '[data-act="again"]', spotTag: S.tagPress,
          stage: two(box(x.t), (late ? big(T.over, 'new') : big(f(T.res, { s: (x.t / 1000).toFixed(2) }), 'new') + say(f(T.gap, { g: (E.stopGap(x.t) / 1000).toFixed(2) }), 'new')) + (x.nb ? say(T.newBest, 'new verdict ok') : '') + bestL + backRow(btn('again', X.again, 0, 1)), 'tr-cs'),
          acts: { again: function () { replayX('stop'); }, back: back }, auto: function () { return []; } };
      }
      return { chip: XC, job: clip.on ? T.jobRun : T.job, help: clip.on ? T.helpRun : T.help, state: clip.on ? 'run' : 'ready', spot: clip.on ? '[data-act="stop"]' : '[data-act="play"]', spotTag: S.tagPress,
        stage: two(box(clip.on ? Date.now() - clip.t0 : 0), big(T.big) + say(T.say) + bestL + backRow(clip.on ? btn('stop', H.stop, 0, 1) : btn('play', H.play, 0, 1)), 'tr-cs'),
        after: function () { if (clip.on && !clip.id) clip.id = setInterval(clipTick, 50); },
        acts: { play: function () { snd('tick'); clipGo(); },
          stop: function () { var ms = Date.now() - clip.t0; clipEnd(); if (E.clipCall(ms)) { x.g = 1; x.t = E.clipMs; snd('clunk'); } else { x.g = 0; x.t = ms; x.nb = E.stopBetter(ms, rec.stop) ? 1 : 0; if (x.nb) rec.stop = ms; snd('ding'); } x.ph = 1; x.n++; },
          back: function () { clipEnd(); back(); } },
        auto: function () { return [clip.on ? '[data-act="stop"]' : '[data-act="play"]']; } };
    },
    /* Hang up in time: six calls, one line at a time. Some are scams. Out at the first sign scores three; a real call scores only if she stays. */
    'x-scam': function () {
      var T = S.scam, x = xs('scam'), K = (x.play || 0) % 2 ? T.calls2 : T.calls, n = K.length, rec = st.m.rec;   /* a second set of six callers on every other play */
      if (x.ph) return endScr(f(T.end, { n: x.pts, of: n * 3 }), 'scam', lab(f(T.best, { n: rec.scam || 0 }), 'tr-run') + (x.nb ? say(T.newBest) : ''));
      var c = K[order(n, P.scam, x.play)[x.i]], head = kick(f(T.count, { i: x.i + 1, of: n })), who = f(T.like, { w: c.who });
      if (x.out >= 0) {   /* the call is over: the stamp, why, and the first sign marked */
        var hung = x.out === 1, tag = E.scamTag(c, x.l, hung), p = E.scamScore(c, x.l, hung), b = x.i >= n - 1 ? T.seeScore : T.nextCall;
        return { chip: XC, job: f(T.jobRes, { b: b }), help: f(c.sign < 0 ? T.helpResReal : T.helpRes, { b: b }), state: x.i + 'r' + tag, spot: '[data-act="next"]', spotTag: S.tagPress,
          stage: two(head + '<p class="tr-res"><span class="words tr-stamp tr-v' + [0, 1, 1, 2, 2, 0][tag] + '">' + esc(T.tags[tag]) + '</span></p>' + say(c.why, 'new') + lab(f(T.pts, { p: p }), 'tr-run') + lab(T.rule, 'tr-dim') + backRow(btn('next', b, 0, 1)),
            '<div class="tr-heard">' + lab(c.sign < 0 ? T.noSign : T.signLab, 'tr-dim') + (c.sign < 0 ? '' : '<div class="tr-claim tr-obj"><span>' + esc(T.voice) + '</span><p>' + esc(c.lines[c.sign]) + '</p></div>') + '</div>', 'tr-cs'),
          acts: { next: function () { x.pts += p; x.i++; x.l = 0; x.out = -1; if (x.i >= n) { x.nb = x.pts > (rec.scam || 0) ? 1 : 0; if (x.nb) rec.scam = x.pts; finish(x); } }, back: back }, auto: autoNext };
      }
      return { chip: XC, job: T.job, help: T.help, state: x.i + 'l' + x.l, spot: '#trPick', spotTag: S.tagChoose,
        stage: two(head + lab(who, 'tr-dim') + '<div class="tr-claim"><span>' + esc(T.voice) + '</span><p>' + esc(c.lines[x.l]) + '</p></div>' +
            pickOf('trPick', ['<button data-act="listen">' + esc(T.listen) + '</button>', '<button data-act="hang">' + esc(T.hang) + '</button>']) + backRow(''),
          '<div class="tr-heard">' + lab(T.signs, 'tr-run') + lab(T.heardLab, 'tr-dim') + c.lines.slice(0, x.l).map(function (l) { return '<p class="words tr-old">' + esc(l) + '</p>'; }).join('') + '</div>', 'tr-cs'),
        acts: { listen: function () { if (x.l >= c.lines.length - 1) { x.out = 0; snd(c.sign < 0 ? 'ding' : 'thud'); } else { x.l++; snd('tick'); } },
          hang: function () { x.out = 1; snd(c.sign < 0 ? 'thud' : x.l === c.sign ? 'ding' : 'clunk'); }, back: back },
        auto: function () { return [c.sign >= 0 && x.l >= c.sign ? '[data-act="hang"]' : '[data-act="listen"]']; } };
    },
    'x-mind': function () {
      /* four loud views: a wrong piece of evidence makes the speaker answer back and get louder; the right one quietens the view. Fewer wrong clicks, more points. */
      var T = S.mind, x = xs('mind'), n = T.qs.length, rec = st.m.rec;
      if (x.ph) return endScr(f(T.end, { n: x.pts, of: n * 3 }), 'mind', lab(f(T.best, { n: rec.mind || 0 }), 'tr-run') + (x.nb ? say(T.newBest) : ''));
      var q = T.qs[x.i], miss = x.bad.length, last = miss ? x.bad[miss - 1] : -1, ord = E.replay(4, Shell.who, 'mind' + x.i + 'p' + (x.play || 0)), loud = x.hit ? 0 : Math.min(miss, 3);
      var bub = '<div class="tr-bubble tr-l' + loud + (x.hit ? ' tr-quiet' : '') + '"><span>' + esc(T.loud[loud]) + '</span><p>' + esc(T.claims[x.i]) + '</p></div>', count = kick(f(T.count, { i: x.i + 1, of: n }));
      if (x.hit) {
        var got = Math.max(0, 3 - miss);
        return { chip: XC, job: f(T.jobNext, { b: S.next }), help: f(T.helpNext, { b: S.next }), state: 'r' + x.i, spot: '[data-act="next"]', spotTag: S.tagPress,
          stage: two(count + bub + '<div class="tr-claim tr-back tr-gave"><p>' + esc(T.gave[x.i]) + '</p></div>',
            '<p class="tr-res"><span class="words tr-stamp tr-bigs tr-v0">' + esc(T.stamp) + '</span><span class="words tr-pill tr-p' + (got ? 0 : 1) + '">' + esc(T.ptsLine[got]) + '</span></p>' + say(q.explain[0], 'new') + backRow(btn('next', S.next, 0, 1)), 'tr-mind'),
          acts: { next: function () { x.i++; x.bad = []; x.hit = 0; if (x.i >= n) { x.nb = x.pts > (rec.mind || 0) ? 1 : 0; if (x.nb) rec.mind = x.pts; finish(x); } else snd('tick'); }, back: back }, auto: autoNext };
      }
      return { chip: XC, job: miss ? T.jobMiss : T.job, help: miss ? T.helpMiss : T.help, state: 'q' + x.i + 'b' + miss, spot: '#trPick', spotTag: S.tagChoose,
        stage: two(count + bub + (last < 0 ? '' : '<div class="tr-claim tr-back"><p class="new">' + esc(T.back[x.i][last - 1]) + '</p></div>' + lab(q.explain[last], 'tr-dim')),
          stem(q.stem) + pickOf('trPick', ord.map(function (j) { return '<button data-act="opt" data-arg="' + j + '"' + (has(x.bad, j) ? ' disabled' : '') + '>' + esc(q.options[j]) + '</button>'; }), 'tr-col') +
          backRow('<span class="words tr-stkl">' + esc(f(T.score, { n: x.pts })) + '</span>'), 'tr-mind'),
        acts: { opt: function (j) { j = +j; if (j === 0) { x.hit = 1; x.pts += Math.max(0, 3 - x.bad.length); snd('ding'); } else { if (!has(x.bad, j)) x.bad.push(j); snd('thud'); } }, back: back },
        auto: function () { return ['[data-act="opt"][data-arg="0"]']; } };
    },
    'x-label': function () {
      var T = S.label, x = xs('label'), n = T.items.length;
      if (x.ph) return endScr(f(T.end, { n: x.checks }), 'label');
      var fix = x.bad.length > 0;
      var grid = '<div class="tr-grid" id="trGrid">' + order(n, P.label, x.play).map(function (i) {
        var it = T.items[i], bad = has(x.bad, i);
        return '<button class="tr-lt' + (x.on[i] ? ' on' : '') + (bad ? ' bad' : '') + '" data-act="tog" data-arg="' + i + '"><span>' + esc(it.t) + '</span>' + (x.on[i] ? '<em>' + esc(T.tagOn) + '</em>' : '') +
          (bad ? '<small>' + esc(T.why[E.labelWhy(it)]) + '</small>' : '') + '</button>';
      }).join('') + '</div>';
      var m = fix ? say(x.bad.length === 1 ? T.left1 : f(T.left, { n: x.bad.length }), 'new verdict no') : '';
      return { chip: XC, job: fix ? T.jobFix : T.job, help: fix ? T.helpFix : T.help, state: 'l' + x.on.join('') + '-' + x.bad.join(''),
        stage: lab(T.ruleLab, 'tr-case') + grid + msg(m) + backRow('<button id="trCheck" data-act="check">' + esc(S.check) + '</button>'),
        spot: fix ? '.tr-lt.bad' : '#trGrid', spotTag: fix ? S.tagPress : T.tagPick,
        acts: { tog: function (i) { i = +i; x.on[i] = x.on[i] ? 0 : 1; x.bad = x.bad.filter(function (b) { return b !== i; }); snd('toggle'); },
          check: function () { x.checks++; var w = E.labelWrong(T.items, x.on); if (w.length) { x.bad = w; snd('thud'); } else finish(x); }, back: back },
        auto: function () { var w = E.labelWrong(T.items, x.on); return w.length ? ['[data-act="tog"][data-arg="' + w[0] + '"]'] : ['#trCheck']; } };
    },
    'x-order': function () {
      var T = S.order, x = xs('order'), n = T.items.length, R = readOn(S.next, S.order);
      if (x.ph) return endScr(T.end, 'order');
      var list = lab(T.slotLab) + '<ol class="tr-ol">' + x.placed.map(function (i) { return '<li>' + esc(T.items[i].title) + '</li>'; }).join('') + '</ol>';
      if (x.placed.length >= n) {
        return { chip: XC, job: R.job, help: R.help, state: 'facts',
          stage: two(list, say(T.facts[0], 'new') + say(T.facts[1], 'new') + '<p class="tr-src">' + esc(T.by) + '</p>' + backRow(btn('next', S.next, 0, 1)), 'tr-od'),
          acts: { next: function () { finish(x); }, back: back }, auto: autoNext };
      }
      var want = E.orderNext(T.items, x.placed);
      var pick = pickOf('trPick', order(n, P.order, x.play).filter(function (i) { return !has(x.placed, i); }).map(function (i) {
        return '<button data-act="job" data-arg="' + i + '"' + (has(x.bad, i) ? ' disabled' : '') + '>' + esc(T.items[i].title) + '</button>';
      }), 'tr-col');
      return { chip: XC, job: x.placed.length === n - 1 ? T.jobLast : x.placed.length ? T.jobNext : T.job, help: x.placed.length === n - 1 ? T.helpLast : x.placed.length ? T.helpNext : T.help, state: 'o' + x.placed.length + '-' + x.bad.length,
        stage: two(pick + msg(x.bad.length ? say(T.no, 'new verdict no') : '') + backRow(), list, 'tr-od'), spot: '#trPick', spotTag: x.placed.length === n - 1 ? S.tagPress : S.tagChoose,
        acts: { job: function (i) { i = +i; if (i === want) { x.placed.push(i); x.bad = []; snd('ding'); } else { x.bad.push(i); snd('thud'); } }, back: back },
        auto: function () { return ['[data-act="job"][data-arg="' + want + '"]']; } };
    },
    'x-headline': function () {
      var T = S.headline, x = xs('headline'), n = T.rounds.length;
      if (x.ph) return endScr(T.end, 'headline');
      var r = x.r, H = T.rounds[r], open = -1, fix = x.bad.length > 0, R = readOn(S.next, S.headline);
      x.sel.forEach(function (v, s) { if (v < 0 && open < 0) open = s; });
      var rows = H.slots.map(function (sl, s) {
        var ch = E.choices(r, s), ord = x.play ? E.replay(3, Shell.who + '|' + r + s, x.play) : P.headline[r][s];
        return '<div class="pick tr-hrow' + (has(x.bad, s) ? ' tr-badrow' : '') + '" id="trRow' + s + '">' + ord.map(function (c) {
          return '<button data-act="piece" data-arg="' + s + ',' + c + '"' + (x.ok || has(x.off[s], c) ? ' disabled' : '') + (x.sel[s] === c ? ' class="on"' : '') + '>' + esc(ch[c]) + '</button>';
        }).join('') + '</div>';
      }).join('');
      var m = x.ok ? say(T.yes, 'new verdict ok') : x.bad.map(function (s) { return say(f(T.no, { w: x.w[s] }), 'new verdict no'); }).join('');
      return { chip: XC, job: x.ok ? R.job : fix ? T.jobFix : open < 0 ? T.jobAll : T.job, help: x.ok ? R.help : fix ? T.helpFix : open < 0 ? T.helpAll : T.help, state: 'h' + r + x.sel.join('') + (x.ok ? 'k' : '') + 'b' + x.bad.join(''),
        stage: '<div class="tr-factrow">' + kick(f(T.count, { i: r + 1, of: n })) + lab(T.aim, 'tr-run') + '</div><div class="tr-factrow">' + lab(T.factLab) + say(H.fact) + '</div>' + srcLine(H.by) + rows + lab(T.yoursLab, 'tr-dim') + '<p class="tr-head">' + esc(E.headlineText(r, x.sel)) + '</p>' + msg(m) +
          backRow(x.ok ? btn('next', S.next, 0, 1) : '<button id="trCheck" data-act="check"' + (open < 0 ? '' : ' disabled') + '>' + esc(S.check) + '</button>'),
        spot: x.ok ? null : open >= 0 ? '#trRow' + open : '#trCheck', spotTag: open >= 0 ? S.tagChoose : S.tagPress,
        acts: { piece: function (arg) { var p = String(arg).split(','), s = +p[0]; x.sel[s] = +p[1]; x.bad = x.bad.filter(function (b) { return b !== s; }); snd('tick'); },
          check: function () {
            var b = E.headlineBad(r, x.sel);
            if (!b.length) { x.ok = 1; x.bad = []; snd('ding'); return; }
            x.w = {}; b.forEach(function (s) { x.w[s] = E.loadedWord(r, s, x.sel[s]); x.off[s].push(x.sel[s]); x.sel[s] = -1; }); x.bad = b; snd('thud');
          },
          next: function () { if (r < n - 1) { x.r++; x.sel = [-1, -1, -1]; x.off = [[], [], []]; x.bad = []; x.w = {}; x.ok = 0; } else finish(x); }, back: back },
        auto: function () { return x.ok ? autoNext() : open >= 0 ? ['#trRow' + open + ' [data-arg="' + open + ',0"]'] : ['#trCheck']; } };
    },
  };
  Object.keys(EXTRA).forEach(function (k) { SCREENS[k] = EXTRA[k]; });

  /* ---------- where she is, for the test tools ---------- */
  var STEPS = MAIN.slice();
  function stepKey() { return has(MAIN, st.scr) ? st.scr : ''; }
  function jump(s, key) {
    var at = STEPS.indexOf(key), after = function (k) { return at > STEPS.indexOf(k); }; if (at < 0) return;
    s.scr = key; s.shown = 0; s.m = newM(); s.m.hook.g = 0; s.m.hook.t = 2400; s.c[0].gut = 1;
    if (after('bet')) s.m.bet = 1;
    if (after('c1x')) { s.m.cx.i = S.cx.claims.length; s.m.cx.fin = 2; s.c[0].sides = E.sidesOf(0); s.c[0].i = s.c[0].sides.length; }
    if (after('c1guard')) s.m.g1.real = 0;
    if (after('c2file')) s.c[1].gut = 1;
    if (after('c2study')) s.m.study.i = S.study.rounds.length;
    if (after('c2term')) { s.m.term = { on: 1, rules: [], run: 1, res: E.term(1, []), was: '1|', full: 0 }; s.c[1].sides = E.sidesOf(1); }
    if (after('c3file')) s.c[2].gut = 1;
    if (after('c3hl')) s.m.hl.i = S.hl.rounds.length;
    if (after('c3two')) { s.m.two.s = 1; s.m.two.pick = 2; }
    if (after('c3vote')) { s.m.vote = { s: 2, v: 1, cond: 0, t: 2 }; s.c[2].v = 1; s.c[2].sides = E.sidesOf(2); }
    s.c.forEach(function (a, k) {
      var p = 'c' + (k + 1);
      if (after(p + 'verdict') && k < 2) a.v = 1;
      if (after(p + 'why')) { a.why = evPick(k, a.v, 0); if (k === 2) s.m.ko = { r: 0, i: 4, out: E.koFakes(2), win: [], b: 0, cb: 0, f: 0 }; }
      if (after('ap' + (k + 1))) s.m.ap[k].s = 4;
    });
  }
  /* an evidence item for a ruling: strong (weak = 0) or with the given weakness; falls back to any weak one */
  function evPick(k, v, weak) {
    var items = E.evItems(k), i, any = -1;
    for (i = 0; i < items.length; i++) { var w = E.evWeak(items[i], v); if (w === weak) return i; if (weak && w && any < 0) any = i; }
    return any < 0 ? 0 : any;
  }
  /* the wrong-answer walk at the evidence step: Case 1 a grid, Case 2 the deal, Case 3 the knockout */
  function whyWrong(k, a) {
    var items = E.evItems(k), M = st.m, steps = [], i, ord, champ, ch, pick, target = evPick(k, a.v, [1, 2, 3][k]);
    function sel(act, arg) { return '[data-act="' + act + '"][data-arg="' + arg + '"]'; }
    function weak(i) { return E.evWeak(items[i], a.v); }
    if (a.why >= 0) return null;
    if (k === 0) return [sel('ev', evPick(0, a.v, 0)), '[data-act="chc"]', sel('ev', target)];
    if (k === 1) {
      if (!M.deal || M.deal.i) return null;
      steps = ['[data-act="rest"]', '[data-act="chc"]']; ord = evOrd(1, M.deal.r + 1);
      for (i = 0; i < ord.indexOf(target); i++) steps.push('[data-act="pass"]');
      return steps.concat(['[data-act="rest"]']);
    }
    if (!M.ko || M.ko.i || (M.ko.out || []).length || M.ko.cv) return null;
    /* Case 3: she tries a real card, throws out the two fakes, goes looking for a third (and falls for the bluff),
       wins the duels with good evidence, thinks again, and this time rests her ruling on weak evidence */
    var fk = E.koFakes(2), o1 = evOrd(2, M.ko.r), real = o1.filter(function (x) { return !items[x].kind; });
    function run(o, pickWeak) {
      var prs = E.koPairs(2, o), w = [], q, p, c;
      for (q = 0; q < 3; q++) { p = q < 2 ? prs[q] : [w[0], w[1]]; c = !!weak(p[0]) === !!weak(p[1]) ? p[pickWeak ? 1 : 0] : (weak(p[0]) ? pickWeak : !pickWeak) ? p[0] : p[1]; w[q] = c; steps.push(sel('duel', c), '[data-act="next"]'); }
    }
    steps = [sel('cull', real[0]), sel('cull', fk[0]), sel('cull', fk[1]), sel('cull', real[1]), '[data-act="next"]'];
    run(o1, 0);
    steps.push('[data-act="chc"]');
    run(evOrd(2, M.ko.r + 1), 1);
    return steps;
  }
  var wrongDone = {};
  function wrong() {   /* wrong tries and second thoughts at each place, for the wrong-answer walk. Returns the steps, or nothing. */
    var s = st.scr, key = s, steps = null, mm = /^c(\d)(verdict|why)$/.exec(s), x = st.x[s.slice(2)], a = null, items = null, part = '', i, T, M = st.m;
    function sel(act, arg) { return '[data-act="' + act + '"][data-arg="' + arg + '"]'; }
    if (mm) { a = st.c[mm[1] - 1]; part = mm[2]; }
    else if (s === 'x-shop' && x && !x.ph) { a = x.a; items = a.sides.map(function (v) { return { side: v }; }); part = ['cards', 'verdict', 'why'][x.s]; key = s + part; }
    if (a) {
      if (part === 'cards') { if (a.i >= S.shop.c.cards.length) { key += 'rev'; steps = [sel('move', 0)]; } }
      else if (part === 'verdict') steps = [sel('v', mm && mm[1] === '1' ? 0 : 2)];
      else if (part === 'why' && mm) steps = whyWrong(+mm[1] - 1, a);   /* she seals strong evidence, thinks again, and rests it on weak evidence */
      else if (part === 'why') { if (a.why < 0 && a.v !== 1) { for (i = 0; i < items.length; i++) if (E.clash(a.v, items[i].side)) { steps = [sel('card', i)]; break; } } }
    }
    else if (/^ap\d$/.test(s)) {
      var k = +s.slice(2) - 1, A = M.ap[k], c = st.c[k], its = E.evItems(k), it = its[c.why], w = it ? E.evWeak(it, c.v) : 0, t = it ? E.evObj(it, c.v, A.o) : 0;
      key = s + '.' + A.s + '.' + (w ? 'w' : 's') + A.o + (A.s === 6 ? 'd' + (A.dc || 0) : '');
      if (k === 2 && A.s === 0 && !A.dnd) { key = s + '.dnd'; steps = [sel('dnd', 1)]; }   /* she keeps her bet as it is */
      else if (A.s === 0 && w && !A.miss.length) { for (i = 0; i < 3; i++) if (E.apOutcome(it, c.v, t, i) === 2) { steps = [sel('reply', i)]; break; } }   /* a reply that misses her point, then the walk loses the ruling */
      else if (A.s === 6 && !(A.dm || []).length) steps = [sel('hole', 2)];                          /* she lets each of Ms Devlin's cards through once */
      else if (A.s === 2 && k === 1) steps = ['[data-act="chv"]'];                                   /* she changes her verdict before she rules again */
      else if (A.s === 0 && !w && k === 2 && A.first === 0 && !A.fold) steps = [sel('reply', 3)];    /* she gives in on strong evidence */
      else if (A.s === 0 && !w && !A.miss.length && k === 0) { for (i = 0; i < 3; i++) if (i !== t - 1) { steps = A.ov ? [sel('reply', i)] : ['[data-act="ovr"]', sel('reply', i)]; break; } }
      else if (A.s === 3 && !A.lm.length) steps = [sel('lim', 1), sel('lim', 2)];
    }
    else if (s === 'hook') {
      if (M.hook.g < 0 && !clip.on) steps = ['[data-act="play"]', '[data-act="stop"]'];   /* she stops at once: too soon */
      else if (M.hook.g === 2) { key = s + 'soon'; steps = ['[data-act="again"]', '[data-act="play"]']; for (i = 0; i < 120; i++) steps.push('#trClip'); }   /* then she lets the clip run to the end */
    }
    else if (s === 'c1x') {
      if (M.cx.i >= S.cx.claims.length) { if (!M.cx.fin && !(M.cx.lb || []).length) { key = s + 'lie'; steps = [sel('lie', (S.cx.last.lie + 1) % 3)]; } }   /* she picks a true line first */
      else if (M.cx.i === 2 && !M.cx.hit && !M.cx.dd && !M.cx.bad.length) { key = s + 'dare'; steps = [sel('dare', 1)]; }                                  /* she plays it safe */
      else if (E.cxTrick(M.cx.i) >= 0 && M.cx.hit !== 2 && !(M.cx.pb || []).length) { key = s + 'trick'; steps = [sel('trick', E.cxPlays(M.cx.i)[0].card)]; }   /* she falls for the trick card */
      else if (M.cx.i < 2 && !M.cx.hit && !M.cx.bad.length) {
        key = s + M.cx.i; T = P.hand.filter(function (ci) { return !E.cxRight(M.cx.i, ci); });
        steps = T.slice(0, M.cx.i === 0 ? 2 : 1).map(function (ci) { return sel('card', ci); });
      }
      else if (M.cx.i === 0 && M.cx.hit === 1 && !M.cx.cb.length) { key = s + 'call'; steps = [sel('call', S.cx.claims[0].stands ? 1 : 0)]; }
      else if (E.cxPlays(M.cx.i).length && M.cx.hit !== 2 && !(M.cx.pb || []).length) { T = E.cxPlays(M.cx.i); i = Math.min(M.cx.p || 0, T.length - 1); key = s + 'play' + M.cx.i + i; steps = [sel('play', (T[i].is + 1) % 3)]; }
    }
    else if (s === 'c1guard') { if (M.g1.pick < 0 && !M.g1.bad.length) steps = [sel('g', E.guardDud(0))]; }
    else if (s === 'c2term') {
      if (M.term.run === 0 && !M.term.rules.length) steps = [sel('rule', E.guardDud(1)), sel('rule', 0), sel('rule', 1)];
      else if (M.term.run === 2 && M.term.on && M.term.was === termCur(M.term)) { key = s + 'off'; steps = [sel('sw', 1), '[data-act="run"]']; }
    }
    else if (s === 'c3two') { if (M.two.s === 0) steps = [sel('who', 0)]; }
    else if (s === 'c3vote') {
      if (M.vote.s === 0 && !M.vote.t) steps = [sel('vote', 1), sel('cond', E.guardDud(2))];
      else if (M.vote.s === 0 && M.vote.t === 1) { key = s + 'B'; steps = [sel('vote', 2)]; }
    }
    else if (!x || x.ph) steps = null;
    else if (s === 'x-mind') { if (x.i === 0 && !x.hit && !x.bad.length) steps = [sel('opt', 1), sel('opt', 2)]; }   /* she tries two pieces of evidence that miss */
    else if (s === 'x-quick') { if (x.i === 0 && x.pick >= 0 && !x.chd) steps = ['[data-act="chg"]', sel('pick', 2)]; }   /* she thinks again about her first quick verdict */
    else if (s === 'x-scam') {
      if (x.i === 0 && x.l === 0 && x.out < 0) {   /* first call: she hangs up on a real call, or hears a scam out */
        T = S.scam.calls[order(S.scam.calls.length, P.scam, x.play)[0]];
        steps = T.sign < 0 ? ['[data-act="hang"]'] : T.lines.map(function () { return '[data-act="listen"]'; });
      }
    }
    else if (s === 'x-fact') { if (x.s === 1 && x.i === 0) { T = E.sprintPool(); steps = [sel('pick', T[order(T.length, P.sprint, x.play)[0]].fact ? 1 : 0)]; } }
    else if (s === 'x-judge') {
      if (x.lv === 1 && x.at === 0 && x.i === 0 && x.s === 0) { T = E.judgeSet(1, Shell.who, x.play * 100)[0]; steps = T.why === 0 ? [sel('stamp', 1), '[data-act="undo"]', sel('stamp', 1), sel('why', 0)] : [sel('stamp', 0)]; }
    }
    else if (s === 'x-stop') { if (!clip.on) { steps = ['[data-act="play"]']; for (i = 0; i < 120; i++) steps.push('#trClip'); } }
    else if (s === 'x-order') { if (!x.placed.length && !x.bad.length) steps = ['[data-act="job"][data-arg="' + ((E.orderNext(S.order.items, x.placed) + 1) % S.order.items.length) + '"]']; }
    else if (s === 'x-label') { if (!x.checks && !x.on.some(function (v) { return !!v; })) steps = ['#trCheck']; }
    else if (s === 'x-headline') { if (x.r === 0 && !x.ok && !x.off[0].length && x.sel.every(function (v) { return v < 0; })) steps = ['#trRow0 [data-arg="0,1"]', '#trRow1 [data-arg="1,0"]', '#trRow2 [data-arg="2,0"]', '#trCheck']; }
    if (!steps || wrongDone[key]) return null;
    wrongDone[key] = 1; return steps;
  }

  /* the help label never sits on words she reads: with this mark on every screen the kit shows the ring alone when no free place is left */
  Object.keys(SCREENS).forEach(function (k) {
    var fn = SCREENS[k];
    SCREENS[k] = function () { var r = fn.apply(this, arguments); if (r && typeof r.stage === 'string') r.stage += '<i class="words" hidden></i>'; return r; };
  });
  /* ---------- start ---------- */
  Shell.start({
    name: 'j3-09', key: 'j3l9-', S: S, first: 'hook', firstScreens: ['hook', 'about'], quiet: ['hook', 'about', 'bet', 'c1x'], menu: 'x-menu', screens: SCREENS, pic: qpic,
    fresh: function () { return { c: [newCase(), newCase(), newCase()], m: newM(), x: {} }; },
    isMain: function (s) { return has(MAIN, s); },
    isExtra: function (s) { return /^x-/.test(s); },
    busy: function () { return sending; },
    fit: function (over) { var b = document.body; b.classList.remove('tr-s', 'tr-xs'); if (over()) { b.classList.add('tr-s'); if (over()) b.classList.add('tr-xs'); } },
    onLoad: function (s) {
      if (!s.x) s.x = {};
      if (!s.m) s.m = newM();
      var m = /at_([a-z0-9]+)/.exec(Shell.FLAG);
      if (m) jump(s, m[1]);
      if (/xmenu/.test(Shell.FLAG)) { jump(s, 'out'); s.scr = 'x-menu'; }
    },
    info: function () { return { step: stepKey(), x: st.x }; }
  });
  window.Lesson = { steps: STEPS, firstScreens: ['hook', 'about'], extras: X.tiles.map(function (t) { return t.id; }), mid: 'c2term', plan: P, wrong: wrong,
    lateAt: function (i) { return i.scr === 'c2term'; },
    place: function () { return JSON.stringify([st.scr, st.c, st.m, st.x]); } };
})();
