/* J3 L10 Client Files · lesson screens (design prototype, 23 Dec 2026). Built from hour/parts/L1..L6.js; edit the parts, then join. */
(function () {
  'use strict';
  var S = window.STRINGS, E = window.ClientEngine, X = S.x, P = E.plan(Shell.who), FAST = Shell.FAST;
  var MAIN = ['hook', 'about', 'lots', 'hold', 'pitch', 'week', 'out'], NM = E.M.length;

  function has(a, x) { return a.indexOf(x) >= 0; }
  function say(t, cls) { return '<p class="say' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function big(t, cls) { return '<p class="big' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function kick(t) { return '<div class="kicker">' + esc(t) + '</div>'; }
  function row(h, cls) { return '<div class="row' + (cls ? ' ' + cls : '') + '">' + h + '</div>'; }
  function lab(t, cls, id) { return '<span class="cf-lab solid' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + esc(t) + '</span>'; }
  function labs(a, cls) { return '<div class="cf-labs' + (cls ? ' ' + cls : '') + '">' + a.join('') + '</div>'; }
  function bar(id, act) { return '<div class="cf-clock"' + (act ? ' data-act="' + act + '"' : '') + ' id="' + id + 'w"><i id="' + id + '"></i></div>'; }
  function clickB(b) { return f(S.clickB, { b: b }); }
  /* a label below a second row of tiles would sit under the wrong tile: there the ring alone shows the place */
  function ringOnly() {
    var on = $('stage'), c = Shell.cur(), e = c && c.spot && on.querySelector(c.spot), below = false, b;
    if (e && e.classList.contains('cf-tile')) { b = e.getBoundingClientRect().bottom; [].forEach.call(on.querySelectorAll('.cf-tile'), function (t) { if (t.getBoundingClientRect().top >= b - 2) below = true; }); }
    if (e && e.getAttribute('data-act') === 'pick' && on.querySelector('.cf-lane')) below = true;   /* launch week: a label here would sit on a member's name */
    if (on.classList.contains('cf-ringonly') !== below) on.classList.toggle('cf-ringonly', below);
  }
  window.addEventListener('resize', function () { if ($('stage')) ringOnly(); });
  function sel(act, arg) { return '[data-act="' + act + '"]' + (arg != null ? '[data-arg="' + arg + '"]' : ''); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function secs(n) { return Math.max(0, Math.ceil(n)); }
  function two(a, b, cls) { return '<div class="cf-two' + (cls ? ' ' + cls : '') + '"><div class="cf-l">' + a + '</div><div class="cf-r">' + b + '</div></div>'; }
  function seedFor(what, play) { return E.seedOf(Shell.who, what, play || 0); }

  /* one clock at a time; it stops by itself when the screen that asked for it is not drawn again */
  var RT = { key: null, id: 0, step: null, t: 0 }, WANT = 0, WR = {}, Z = 1, AFT = null;
  function clock(key, step) {
    WANT = 1; if (FAST) return; RT.step = step; if (RT.key === key) return; RT.key = key; RT.t = 0; var id = ++RT.id, last = performance.now();
    (function loop(now) { if (id !== RT.id) return; var dt = Math.min(100, now - last); last = now; if (Shell.live()) RT.step(dt * Shell.SPEED); requestAnimationFrame(loop); })(last);
  }
  function stop() { RT.key = null; RT.id++; }
  function once(k) { if (WR[k]) return false; WR[k] = 1; return true; }
  function redraw() { Shell.save(); Shell.render(); }
  function hold(key, s, done) { clock(key, function (dt) { RT.t += dt; var b = $('cf-hold'); if (b) b.style.width = Math.min(100, RT.t / (s * 10)) + '%'; if (RT.t >= s * 1000) { stop(); done(); redraw(); } }); }
  function holdBar() { return '<div class="cf-holdw"' + (FAST ? ' data-act="tick"' : '') + '><i id="cf-hold"></i></div>'; }
  function setBar(id, left, of) { var b = $(id); if (b) { b.style.width = Math.max(0, Math.min(100, 100 * left / of)) + '%'; b.parentNode.classList.toggle('low', left <= of / 4); } }
  function setTxt(id, t) { var e = $(id); if (e && e.textContent !== t) e.textContent = t; }
  function setCls(id, c, on) { var e = $(id); if (e) e.classList.toggle(c, !!on); }

  /* the ten members: a round face, a first name, and a badge on the four with no smartphone */
  function face(i, cls) { var np = !E.M[i].phone; return '<span class="cf-face' + (np ? ' np' : '') + (cls ? ' ' + cls : '') + '"><b>' + S.m.face[i] + '</b><em class="words">' + esc(S.m.name[i]) + '</em>' + (np ? '<small class="words">' + esc(S.m.nophone) + '</small>' : '') + '</span>'; }
  function faces(cls) { return '<div class="cf-faces' + (cls ? ' ' + cls : '') + '">' + E.M.map(function (m, i) { return face(i); }).join('') + '</div>'; }
  function chips(list, plain) { return list.length ? list.map(function (k) { var ok = E.F[k] || plain; return '<span class="cf-chip' + (ok ? '' : ' fad') + '">' + esc(ok ? S.f[k] : f(S.week.nobody, { f: S.f[k] })) + '</span>'; }).join('') : '<span class="cf-chip none">' + esc(S.lots.none) + '</span>'; }
  /* two phones side by side: hers and Glint's. A face lights when that app really helps that member. */
  function phone(who, list, done) {
    var ids = E.usersIds(list), h = '', i;
    for (i = 0; i < NM; i++) h += '<i class="cf-dot' + (has(ids, i) ? ' on' : '') + '"' + (done ? '' : ' style="animation-delay:' + (0.22 * i + 0.3).toFixed(2) + 's"') + '>' + S.m.face[i] + '</i>';
    return '<div class="cf-phone ' + who + (done ? '' : ' anim') + '"><div class="cf-ph-t solid">' + esc(who === 'me' ? S.m.mine : S.m.his) + '</div><div class="cf-ph-f">' + chips(list) + '</div><div class="cf-dots">' + h + '</div>' +
      '<div class="cf-ph-n solid' + (done ? '' : ' wait') + '">' + esc(f(S.m.uses, { n: ids.length, of: NM })) + '</div></div>';
  }
  function board(mine, his, done) { return '<div class="cf-board">' + phone('me', mine, done) + phone('co', his, done) + '</div>'; }
  /* a user story card: As a …, I want to …, so that … */
  function story(s, cls, tag) {
    return '<div class="cf-story' + (cls ? ' ' + cls : '') + '">' + (tag ? '<span class="cf-st-tag solid">' + esc(tag) + '</span>' : '') +
      '<span class="solid">' + esc(S.st.as) + ' <b>' + esc(s.who ? S.st.who[s.who] : '…') + '</b>, ' + esc(S.st.want) + ' <b>' + esc(s.want ? S.st.wants[s.want] : '…') + '</b>, ' + esc(S.st.so) + ' <b>' + esc(s.why ? S.st.why[s.why] : '…') + '</b>.</span></div>';
  }

  /* saved state */
  function hk0() { return { ph: 'ready', t: 0, got: [], gone: [], play: 0, best: 0 }; }
  function lt0() { return { ph: 'ready', i: 0, mine: [], his: [], me: E.AU.money, co: E.AU.money, asked: -1, p: E.AU.start, res: null, play: 0, best: 0 }; }
  function freshMain() { return { res: {}, rush: { lots: 0, hold: 0, pitch: 0 }, stories: [], hk: hk0(), lt: lt0(), hd: hd0(), pt: pt0(), wk: wk0(), x: {} }; }
  function renew(G, base) { var keep = { play: (G.play || 0) + 1, best: G.best || 0 }, k; if (G.won) keep.won = 1; if (G.played) keep.played = 1; if (G.lvl) keep.lvl = G.lvl; if (G.rec) keep.rec = G.rec; for (k in G) delete G[k]; base = base(); for (k in base) G[k] = base[k]; for (k in keep) G[k] = keep[k]; return G; }
  function back() { stop(); go('x-menu'); }
  function rushN() { return st.rush.lots + st.rush.hold + st.rush.pitch; }
  /* the buttons under a result: in the lesson nothing is ever a locked door; in More to try they are the disc row */
  function endBtns(o, w) { return o.x ? endRow(o.x) : row(w ? btn('next', S.next, 0, 1) + btn('again', S.g.again, 1) : btn('again', S.g.again, 0, 1) + btn('next', S.g.on, 1), 'cf-endrow'); }
  function endOf(o, w, T) { var e; if (o.x) { e = endHelp(o.x); return { help: e.help, state: 'end' + (w ? 'w' : 'l') + e.k, spot: e.spot }; } return { help: w ? T.help.endw : T.help.endl, state: 'end' + (w ? 'w' : 'l'), spot: sel(w ? 'next' : 'again') }; }
  function done(G, w, score) { G.played = 1; G.fin = 1; if (w) G.won = 1; G.best = Math.max(G.best || 0, score); snd(w ? 'fanfare' : 'thud'); }

  var SCREENS = {};

  /* START "Grab three": twenty notes land on the desk for fifteen seconds. Big loud ones are Gerry's ideas; small quiet ones are what members asked for. */
  function grabScr(G, o) {
    var T = S.hook, C = E.G3, mix = !!(o.x || G.play > 0), deck = E.grabDeck(seedFor('hook', G.play + (o.x ? 40 : 0)), mix), HM = T.helpMix, me, co, w, wz, e, h, j;
    function up(n) { return G.t >= n.at && G.t < n.at + n.dur && !has(G.gone, n.id) && !has(G.got, n.k); }
    function toTry() { stop(); G.ph = 'try'; }
    function finish() { var a = E.users(G.got), b = E.users(C.glint); stop(); G.ph = 'end'; done(G, a > b, a); if (!o.x) st.res.grab = { n: a, c: b }; }
    function paint() { setBar('cf-clk', C.secs - G.t, C.secs); }
    function note(n) { return '<button class="cf-note ' + (n.big ? 'big' : 'small') + ' cf-k' + (n.id % 3) + (up(n) ? ' up' : '') + '" id="cf-n' + n.id + '" data-act="grab" data-arg="' + n.id + '">' + esc(T.note[n.k]) + '</button>'; }
    var acts = {
      start: function () { G.ph = 'play'; G.t = 0; G.bad = 0; snd('on'); },
      grab: function (a) { var n = deck[+a]; if (G.ph !== 'play' || !n || !up(n)) return; G.got.push(n.k); G.gone.push(n.id); G.bad = !E.F[n.k]; snd('toggle'); if (G.got.length >= C.pick) toTry(); },
      tick: function () { if (!FAST) return; if (G.ph === 'play') { G.t += 0.5; if (G.t >= C.secs) toTry(); } else if (G.ph === 'try') finish(); },
      again: function () { renew(G, hk0); G.bad = 0; G.ph = 'play'; snd('on'); },
      next: function () { go(o.next); }, back: back
    };
    if (G.ph === 'ready') return { chip: o.chip, job: T.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: two(kick(T.kick) + say(mix ? T.sayMix : T.say) + row(btn('start', S.start, 0, 1)), labs([lab(T.goal, 'goal'), lab(T.rival)]) + faces()), acts: acts, auto: function () { return [sel('start')]; } };
    if (G.ph === 'play') {
      clock('grab' + o.scr + G.play, function (dt) {
        G.t += dt / 1000;
        deck.forEach(function (n) { var el = $('cf-n' + n.id), u = up(n); if (el && el.classList.contains('up') !== u) { el.classList.toggle('up', u); el.classList.toggle('pop', u); } });
        paint(); if (G.t >= C.secs) { toTry(); redraw(); }
      });
      wz = E.grabWise(deck, G.t, G.got);
      for (h = '', j = 0; j < 8; j++) h += '<div class="cf-slot' + (j < 4 ? ' top' : '') + '">' + deck.filter(function (n) { return n.slot === j; }).map(note).join('') + '</div>';
      return { chip: o.chip, job: T.job.play, help: mix ? (wz ? (G.bad ? HM.wiseBad : HM.wise) : G.bad ? HM.waitBad : HM.wait) : wz ? (G.bad ? T.help.wiseBad : T.help.wise) : G.bad ? T.help.waitBad : T.help.wait, state: 'play' + G.got.length + (wz ? 'w' : '') + (G.bad ? 'b' : '') + (mix ? 'm' : ''), spot: wz ? '#cf-n' + wz.id : '.cf-desk', spotTag: wz ? S.tagPress : S.tagLook, cls: 'cf-wide',
        stage: '<div class="cf-top">' + bar('cf-clk', FAST ? 'tick' : null) + lab(f(T.got, { n: G.got.length, of: C.pick })) + (mix ? lab(T.mixTag, 'goal') : '') + G.got.map(function (k) { return '<span class="cf-pin solid">' + esc(T.note[k]) + '</span>'; }).join('') + '</div><div class="cf-desk">' + h + '</div>',
        acts: acts, after: paint, auto: function () { var z = E.grabWise(deck, G.t, G.got); return z ? ['#cf-n' + z.id] : [sel('tick')]; } };
    }
    if (G.ph === 'try') {
      hold('grabtry' + o.scr + G.play, 3.6, finish);
      return { chip: o.chip, job: T.job.try, help: T.help.try, state: 'try', spot: '.cf-board', spotTag: S.tagLook, stage: board(G.got, C.glint, 0) + holdBar(), acts: acts, auto: function () { return [sel('tick')]; } };
    }
    me = E.users(G.got); co = E.users(C.glint); w = me > co; e = endOf(o, w, mix ? { help: { endw: T.help.endw, endl: HM.endl } } : T);
    return { chip: o.chip, job: S.g.job.end, help: e.help, state: e.state, spot: e.spot, spotTag: S.tagPress,
      stage: two(board(G.got, C.glint, 1), say(w ? T.win : me === co ? (mix ? T.drawMix : T.draw) : mix ? T.loseMix : T.lose) + '<div class="cf-quote solid"><b>' + esc(T.gerry) + '</b>' + esc(T.gerrySays) + '</div>' + endBtns(o, w), 'cf-end'),
      acts: acts, auto: function () { return [sel(o.x ? 'back' : 'next')]; } };
  }
  SCREENS.hook = function () { return grabScr(st.hk, { scr: 'hook', chip: 0, next: 'about' }); };

  SCREENS.about = function () {
    var T = S.about;
    return { chip: 0, job: T.job, help: T.help, state: 'about', spot: sel('next'), spotTag: S.tagPress,
      stage: '<div class="cf-about">' + kick(T.kick) + big(T.big) + say(T.say) + row(btn('next', T.btn, 0, 1)) + '</div>',
      acts: { next: function () { go('lots'); Shell.firstDone(); } }, auto: function () { return [sel('next')]; } };
  };

  /* PART 1 "The wishlist": Gerry sells six ideas. She asks ONE member, then bids against Glint as the price climbs. The last one in pays. */
  function lotsScr(G, o) {
    var T = S.lots, A = E.AU, seed = seedFor('lots', G.play + (o.x ? 40 : 0)), lots = E.auLots(seed), lim = E.auLimits(seed, lots), k = lots[G.i], last = G.i >= lots.length - 1, three = E.auFaces(seed, G.i), me, co, w, e, a, kd, t, lbl;
    function add() { return E.users(G.mine.concat([k])) - E.users(G.mine); }
    function top() { var n = add(); return n >= 2 ? Math.min(G.me, n >= 3 ? 110 : 80) : 0; }                       /* the careful pupil's top price: the gates' own policy */
    function kind() { var n = add(); return !E.F[k] ? 'bidFad' : n === 0 ? 'bidHave' : n === 1 ? 'bidOne' : G.p <= top() ? 'bidStay' : 'bidDear'; }
    function settle(r) { stop(); G.res = r; if (r.win === 'me') { G.me -= r.pay; G.mine.push(k); snd('ding'); } else if (r.win === 'co') { G.co -= r.pay; G.his.push(k); snd('clunk'); } else snd('thud'); G.ph = 'sold'; }
    function broke(r) { r.broke = 1; settle(r); }   /* she could not pay the next price: the result says so */
    /* one step of the price, exactly as E.auLot plays it: Glint out at this price = hers; she cannot follow the next price = his */
    function climb() { var r = E.auLot(G.p, lim[G.i], G.me, G.co); if (r.win === 'me') return settle(r); if (G.p + A.step > G.me) return broke(E.auLot(9999, lim[G.i], G.me, G.co)); G.p += A.step; snd('tick'); }
    function finish() { var x = E.users(G.mine), y = E.users(G.his); stop(); G.ph = 'end'; done(G, x > y, x); if (!o.x) { st.res.lots = { n: x, c: y }; if (x > y) st.rush.lots = 1; } }
    function paint() { setTxt('cf-price', f(T.price, { p: G.p })); setBar('cf-tk', A.tick - (G.bt || 0), A.tick); setCls('cf-inn', 'off', !E.auGlintIn(G.p, lim[G.i], G.co)); }
    function lotCard() { return '<div class="cf-lot solid"><small>' + esc(f(T.lot, { i: G.i + 1, of: lots.length })) + '</small><b>' + esc(S.f[k]) + '</b></div>'; }
    function side() { return '<div class="cf-side">' + lab(f(T.me, { m: G.me }), 'me') + '<div class="cf-app me"><span class="cf-app-t solid">' + esc(T.mineT) + '</span>' + chips(G.mine, 1) + '</div>' + lab(f(T.co, { m: G.co }), 'co') + '<div class="cf-app co"><span class="cf-app-t solid">' + esc(T.hisT) + '</span>' + chips(G.his, 1) + '</div></div>'; }
    var acts = {
      start: function () { G.ph = 'ask'; snd('on'); },
      ask: function (m) { if (G.ph !== 'ask') return; G.asked = +m; G.ph = 'told'; snd('toggle'); },
      begin: function () { if (G.ph !== 'told') return; if (G.me < A.start) return broke(E.auLot(0, lim[G.i], G.me, G.co)); G.ph = 'bid'; G.p = A.start; G.bt = 0; snd('on'); },
      drop: function () { if (G.ph !== 'bid') return; settle(E.auLot(G.p === A.start ? 0 : G.p - A.step, lim[G.i], G.me, G.co)); },
      lot: function () { if (G.ph !== 'sold') return; G.res = null; G.asked = -1; if (last) G.ph = 'try'; else { G.i++; G.ph = 'ask'; } },
      tick: function () { if (!FAST) return; if (G.ph === 'bid') climb(); else if (G.ph === 'try') finish(); },
      again: function () { renew(G, lt0); G.ph = 'ask'; snd('on'); },
      next: function () { go(o.next); }, back: back
    };
    if (G.ph === 'ready') return { chip: o.chip, job: T.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: two(kick(o.x ? X.tiles[1].t : T.kick) + say(T.say) + row(btn('start', S.start, 0, 1)), labs([lab(f(T.money, { m: A.money })), lab(T.rule), lab(T.goal, 'goal'), o.x ? '' : lab(T.prize, 'prize')])), acts: acts, auto: function () { return [sel('start')]; } };
    if (G.ph === 'ask') return { chip: o.chip, job: T.job.ask, help: [f(T.help.ask[0], { f: S.f[k] }), T.help.ask[1]], state: 'ask', spot: '.cf-ask3', spotTag: S.tagChoose,
      stage: two(lotCard() + '<div class="cf-askrow">' + lab(T.q, 'q') + '<div class="cf-ask3">' + three.map(function (m) { return '<button class="cf-fbtn" data-act="ask" data-arg="' + m + '">' + face(m) + '</button>'; }).join('') + '</div></div>', side(), 'cf-lots'),
      acts: acts, auto: function () { return [sel('ask', three[0])]; } };
    if (G.ph === 'told') {
      a = E.auAsk(k, G.asked); kd = a.use ? 'toldUse' : a.block ? 'toldBlock' : 'toldNo';
      t = a.use ? (E.F[k] && !E.F[k][1] && !a.phone ? T.useTxt : T.use) : a.block ? T.block : f(T.no, { need: S.m.needTo[a.need] });
      return { chip: o.chip, job: T.job.told, help: [f(T.help[kd][0], { name: S.m.name[G.asked] }), T.help[kd][1]], state: kd, spot: sel('begin'), spotTag: S.tagPress,
        stage: two(lotCard() + '<div class="cf-told">' + face(G.asked) + say(t, 'cf-bubble') + '</div>' + row(btn('begin', T.begin, 0, 1)), side(), 'cf-lots'), acts: acts, auto: function () { return [sel('begin')]; } };
    }
    if (G.ph === 'bid') {
      clock('bid' + o.scr + G.play + '-' + G.i, function (dt) { G.bt = (G.bt || 0) + dt / 1000; if (G.bt >= A.tick) { G.bt = 0; climb(); if (G.ph !== 'bid') return redraw(); } paint(); });
      kd = kind(); w = kd === 'bidStay';
      return { chip: o.chip, job: T.job.bid, help: kd === 'bidOne' && !G.mine.length ? T.help.bidOne0 : T.help[kd], state: kd, spot: w ? '#cf-price' : sel('drop'), spotTag: w ? S.tagLook : S.tagPress,
        stage: two(lotCard() + '<div class="cf-bid"><span class="cf-price solid" id="cf-price">' + esc(f(T.price, { p: G.p })) + '</span>' + bar('cf-tk', FAST ? 'tick' : null) + lab(T.inn, 'inn', 'cf-inn') + '</div>' + row(btn('drop', T.drop)), side(), 'cf-lots'),
        acts: acts, after: paint, auto: function () { return [G.p > top() ? sel('drop') : sel('tick')]; } };
    }
    if (G.ph === 'sold') {
      lbl = last ? T.open : T.nextLot; a = G.res || { win: null, pay: 0 };
      return { chip: o.chip, job: last ? T.job.soldLast : T.job.sold, help: [T.help.sold[0], f(T.help.sold[1], { b: lbl })], state: 'sold' + (last ? 'L' : ''), spot: sel('lot'), spotTag: S.tagPress,
        stage: two(lotCard() + say(a.win === 'me' ? f(T.mine, { p: a.pay }) : a.win === 'co' ? f(a.broke ? T.hisBroke : T.his, { p: a.pay }) : T.nobody, 'cf-sold ' + (a.win || 'none')) + row(btn('lot', lbl, 0, 1)), side(), 'cf-lots'), acts: acts, auto: function () { return [sel('lot')]; } };
    }
    if (G.ph === 'try') {
      hold('lotstry' + o.scr + G.play, 3.6, finish);
      return { chip: o.chip, job: T.job.try, help: T.help.try, state: 'try', spot: '.cf-board', spotTag: S.tagLook, stage: board(G.mine, G.his, 0) + holdBar(), acts: acts, auto: function () { return [sel('tick')]; } };
    }
    me = E.users(G.mine); co = E.users(G.his); w = me > co; e = endOf(o, w, T);
    return { chip: o.chip, job: S.g.job.end, help: e.help, state: e.state, spot: e.spot, spotTag: S.tagPress,
      stage: two(board(G.mine, G.his, 1), say(w ? T.win : me === co ? T.draw : T.lose) + (w && !o.x ? labs([lab(S.g.rushWon, 'rush')]) : '') + endBtns(o, w), 'cf-end'),
      acts: acts, auto: function () { return [sel(o.x ? 'back' : 'next')]; } };
  }
  SCREENS.lots = function () { return lotsScr(st.lt, { scr: 'lots', chip: 1, next: 'hold' }); };
  /* PART 2 "Hold on!": the desk race. Notes land on one desk; she and Glint both grab. Good note = Build it. Two notes that clash = Ring Gerry. Beside the point = Give it to Glint, which jams him.
     Round two: Glint throws silly notes back at her. The Rush card needs both rounds won. */
  var DOWN = 0, LATER = 0;
  document.addEventListener('pointerdown', function () { DOWN = 1; }, true);
  document.addEventListener('pointerup', function () { DOWN = 0; if (LATER) setTimeout(function () { if (LATER) { LATER = 0; redraw(); } }, 30); }, true);
  document.addEventListener('pointercancel', function () { DOWN = 0; }, true);
  function soon() { if (DOWN) LATER = 1; else { LATER = 0; redraw(); } }   /* never redraw between her press and her release: the click would be lost */
  function hd0() { return { ph: 'ready', rd: 0, R: null, fb: '', rs: [], got: [], play: 0, best: 0 }; }
  function bud(t) { return f(t, { b: E.BUDGET }); }
  function noteTxt(id) { var a = String(id).split(':'); return bud(a[0] === 'a' ? S.snap.a[a[1]][a[2] - 1] : a[0] === 'f' ? S.snap.fix[a[1]] : a[0].charAt(0) === 'n' ? S.snap.noise[+a[0].slice(1)] : S.snap.safe[a[0].charAt(1)][+a[0].slice(2) - 1]); }
  function noteCol(id) { return E.hash(String(id)) % 3; }
  SCREENS.hold = function () {
    var G = st.hd, T = S.hold, C = E.RACE, rd = G.rd, D = E.raceDeal(seedFor('hold', G.play), rd, rd ? E.raceDeal(seedFor('hold', G.play), 0).pairs : null), R = G.R || E.raceNew(rd), goal = C.goal[rd], nx, h, w, half, e, OKS = { pull: 1, gave: 1, sent: 1, beat: 1, gcrash: 1, two: 1 };
    var SAY = { hit: 'hit', beat: 'beat', gcrash: 'gcrash', two: 'two', rung: 'noring' };
    function endRound() { var won = E.raceWin(R); stop(); G.rs[rd] = { me: R.me, co: R.co, won: won ? 1 : 0, got: R.got.length }; G.got = G.got.concat(R.got);
      if (!rd) { G.ph = 'rend'; snd(won ? 'ding' : 'thud'); return; }
      w = !!(won && G.rs[0] && G.rs[0].won); G.ph = 'end'; done(G, w, R.me); st.res.hold = { r: (won ? 1 : 0) + (G.rs[0] && G.rs[0].won ? 1 : 0), k: 2, n: G.got.length, of: E.raceDeal(seedFor('hold', G.play), 0).pairs.length + D.pairs.length }; if (w) st.rush.hold = 1; }
    function step(dt) { var ev = E.raceStep(D, R, dt), big = 0; ev.forEach(function (x) { if (SAY[x] && !(x === 'beat' && /^(crash|junk|gift|pull)$/.test(G.fb))) G.fb = SAY[x]; big = 1; snd(x === 'land' ? 'tick' : x === 'two' || x === 'part' ? 'ding' : x === 'hit' ? 'buzz' : 'toggle'); }); if (E.raceOver(D, R)) { endRound(); big = 1; } return big; }
    function act(what) { return function () { var x, s = R.s; if (G.ph !== 'play') return; if (what !== 'back' && s < 0) return; x = E.raceAct(D, R, what, s); G.fb = R.pl ? 'pull' : x === 'busy' ? (what === 'ring' ? 'line' : 'wait') : x === 'ok' || x === 'rang' ? '' : x; snd(x === 'gave' || x === 'sent' ? 'on' : x === 'ok' || x === 'rang' ? 'toggle' : 'buzz'); if (E.raceOver(D, R)) endRound(); }; }
    function paint() { setBar('cf-clk', C.secs - R.t, C.secs); var b = $('cf-aim'), k; if (b) b.style.width = Math.max(0, 100 - 100 * R.gt / C.aim[rd]) + '%';
      k = $('cf-bb'); if (k) k.style.width = (R.j > 0 ? 100 * R.j / C.jam : R.b > 0 ? 100 - 100 * R.b / C.build : 0) + '%'; k = $('cf-rb'); if (k) k.style.width = (R.r > 0 ? 100 - 100 * R.r / C.ring : 0) + '%'; k = $('cf-gj'); if (k) k.style.width = (R.gj > 0 ? 100 * R.gj / C.jam : 0) + '%'; k = $('cf-inc'); if (k) k.style.width = (R.inc ? 100 * R.it / C.back[1] : 0) + '%'; }
    function tower(n, cls) { var x = '', i; for (i = 0; i < goal; i++) x += '<i class="' + (i < n ? 'on' : '') + '"></i>'; return '<div class="cf-tower ' + cls + '">' + x + '</div>'; }
    function side(who) { var me = who === 'me', jam = me ? R.j > 0 : R.gj > 0, t = me ? (jam ? f(T.stuck, { t: noteTxt(R.gw2) }) : R.b > 0 ? T.busy : T.free) : jam ? f(T.stuck, { t: noteTxt(R.gw) }) : '';
      return '<div class="cf-rside ' + who + (jam ? ' jam' : '') + '"><b class="solid">' + esc(me ? S.m.mine : S.m.his) + '</b>' + tower(me ? R.me : R.co, who) + '<span class="solid">' + esc(f(T.parts, { n: me ? R.me : R.co, of: goal })) + '</span><div class="cf-wbar"><i id="' + (me ? 'cf-bb' : 'cf-gj') + '"></i></div><em class="solid">' + esc(t) + '</em></div>'; }
    function pinned() { return G.got.length ? '<div class="cf-pinned">' + lab(T.pinned) + G.got.slice(-4).map(function (c) { return '<div class="cf-sticky solid pin">' + esc(bud(S.snap.fix[c])) + '</div>'; }).join('') + '</div>' : ''; }
    var acts = { start: function () { G.R = E.raceNew(0); G.ph = 'play'; G.fb = ''; snd('on'); }, note: function (a) { if (G.ph === 'play' && R.d[+a]) { R.s = +a; snd('tick'); } }, build: act('build'), ring: act('ring'), give: act('give'), bk: act('back'),
      tick: function () { if (FAST && G.ph === 'play') { for (var i = 0; i < 12 && G.ph === 'play'; i++) step(0.1); } },
      round: function () { if (G.ph !== 'rend') return; G.rd = 1; G.R = E.raceNew(1); G.ph = 'play'; G.fb = ''; snd('on'); }, again: function () { renew(G, hd0); G.R = E.raceNew(0); G.ph = 'play'; snd('on'); }, next: function () { go('pitch'); } };
    if (G.ph === 'ready') return { chip: 2, job: T.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: two(kick(T.kick) + say(T.say) + row(btn('start', S.start, 0, 1)), labs([lab(T.r1), lab(T.clash), lab(T.r2), lab(T.r3), lab(T.r4), lab(f(T.goal, { n: C.goal[0] }), 'goal'), lab(T.prize, 'prize')], 'cols')), acts: acts, auto: function () { return [sel('start')]; } };
    if (G.ph === 'play') {
      clock('hold' + G.play + '-' + rd, function (dt) { if (step(dt / 1000)) soon(); else paint(); });
      nx = (function () { var s = R.s, id = R.d[s], K = E.raceKind(id); if (R.inc) return { k: 'back', a: 'bk' }; if (s >= 0 && id) { if (K === 'junk') return { k: 'give', a: 'give' }; if (E.raceMate(R, s) >= 0) { if (R.r <= 0) return { k: 'ring', a: 'ring' }; } else if (R.b <= 0 && R.j <= 0) return { k: 'build', a: 'build' }; }
        var n = E.raceNext(R); return n ? { k: n[0] + 'P', a: 'note', g: n[1] } : { k: (R.b > 0 || R.j > 0) && R.d.some(Boolean) ? 'wait' : 'none' }; })();
      return { chip: 2, job: nx.k === 'back' ? T.job.back : T.job.play, help: T.help[nx.k], state: 'play' + rd + nx.k, spot: nx.a ? sel(nx.a, nx.g) : '.cf-rdesk', spotTag: nx.a ? S.tagPress : S.tagLook, cls: 'cf-wide',
        stage: '<div class="cf-top">' + lab(f(T.round, { i: rd + 1, of: 2 })) + '<span class="cf-pat cf-inrow solid">' + esc(T.inRow) + [0, 1, 2].map(function (i) { return '<i' + (i < (R.sk || 0) ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' + bar('cf-clk', FAST ? 'tick' : null) + (G.fb ? lab(T.fb[G.fb], 'fb ' + (OKS[G.fb] ? 'ok' : 'no')) : '') + '</div><div class="cf-race">' + side('me') + '<div><div class="cf-rdesk">' +
          R.d.map(function (id, i) { return id ? '<button class="cf-rnote cf-k' + noteCol(id) + (R.s === i ? ' on' : '') + (R.ga === i ? ' aim' : '') + '" data-act="note" data-arg="' + i + '"><span class="words">' + esc(noteTxt(id)) + '</span>' + (R.ga === i ? '<small class="words">' + esc(T.aim) + '</small><i id="cf-aim"></i>' : '') + '</button>' : '<div class="cf-rnote none"></div>'; }).join('') + '</div>' +
          (R.inc ? '<div class="cf-inc"><span class="solid"><b>' + esc(T.backSay) + '</b> ' + esc(noteTxt(R.inc)) + '</span>' + btn('bk', T.back, 0, 1) + '<i id="cf-inc"></i></div>' :
            '<div class="cf-ract">' + btn('build', T.build, 0, 0, null, R.s < 0) + '<button data-act="ring"' + (R.s < 0 ? ' disabled' : '') + ' class="cf-ringb"><span class="words">' + esc(R.r > 0 ? T.phone : T.ring) + '</span><i id="cf-rb"></i></button><button data-act="give"' + (R.s < 0 ? ' disabled' : '') + ' class="cf-giveb"><span class="words">' + esc(T.give) + '</span></button></div>') + '</div>' + side('co') + '</div>',
        acts: acts, after: paint, auto: function () { return [nx.a ? sel(nx.a, nx.g) : sel('tick')]; } };
    }
    h = G.rs[rd] || { me: 0, co: 0, won: 0 }; e = labs([lab(f(T.partsMe, { n: h.me, of: goal }), 'me'), lab(f(T.partsHis, { n: h.co, of: goal }), 'co'), G.ph === 'rend' ? lab(f(T.goalNext, { n: C.goal[1] }), 'goal') : '']);
    if (G.ph === 'rend') { w = !!h.won;
      return { chip: 2, job: w ? T.job.rend : S.g.job.end, help: w ? T.help.rendw : T.help.endl, state: 'rend' + (w ? 'w' : 'l'), spot: sel(w ? 'round' : 'again'), spotTag: S.tagPress,
        stage: two(say(w ? T.rendw : T.lose) + e + row(w ? btn('round', T.nextRound, 0, 1) : btn('again', S.g.again, 0, 1) + btn('round', S.g.on, 1), 'cf-endrow'), pinned(), 'cf-end'), acts: acts, auto: function () { return [sel('round')]; } }; }
    w = !!(h.won && G.rs[0] && G.rs[0].won); half = h.won && !w;
    return { chip: 2, job: S.g.job.end, help: w ? T.help.endw : half ? T.help.half : T.help.endl, state: 'end' + (w ? 'w' : half ? 'h' : 'l'), spot: sel(w ? 'next' : 'again'), spotTag: S.tagPress,
      stage: two(say(w ? T.win : half ? T.half : T.lose) + e + (w ? labs([lab(S.g.rushWon, 'rush')]) : '') + endBtns({}, w), pinned(), 'cf-end'), acts: acts, auto: function () { return [sel('next')]; } };
  };

  /* PART 3 "The pitch": three rounds, one story card a round, built from tiles one slot at a time. Glint's card fills in beside hers and he pitches at a set second.
     Members join whichever app helps them first. Her three stories are saved for Lesson 11 (any that could not be built are replaced from the model set). */
  var SLOTS = ['who', 'want', 'why'], SLOTK = { who: E.WHO, want: E.WANT, why: E.WHY }, SLOTW = { who: S.st.who, want: S.st.wants, why: S.st.why };
  function pt0() { return { ph: 'ready', r: 0, mine: [], firsts: [], card: {}, slot: 'who', t: 0, play: 0, best: 0, lvl: 0 }; }
  function full(c) { return !!(c.who && c.want && c.why); }
  function pitchScr(G, o) {
    var T = S.pitch, C = E.PITCH, lv = o.x ? (G.ph !== 'ready' && G.li != null ? G.li : 1 + (G.lvl || 0)) : 0, seed = seedFor('pitch', G.play + (o.x ? 40 : 0)), his = E.pitchGlint(seed, lv), at = E.pitchAt(lv, G.ph === 'ready' ? 0 : G.r), last = G.r >= C.rounds - 1,
      spent = sum(G.mine.map(function (s) { return E.cost1(s); })), left = E.BUDGET - spent, t, cur, n, bad, tg, fix, lbl, w, e, hc, sh, dear;
    function feats(list) { return list.map(function (s) { return E.storyFeat(s); }).filter(Boolean); }
    function afford(k) { return E.COST[k] <= left - E.COST.member * (C.rounds - 1 - G.r); }
    function fault(c) { var b = E.built(c); if (!b.ok) return b.fault; return has(feats(G.mine), E.storyFeat(c)) ? 'again' : null; }
    function shown() { return G.t >= at ? 4 : C.fill.filter(function (x) { return G.t >= x * at; }).length; }
    function tally() { return E.pitchTally(G.mine, his, G.firsts); }
    /* the card a careful pupil would pitch this round: the best plan for the rounds left, keeping what she has already put on the card where that can still be built */
    function target() {
      var V = E.pitchValid, c = G.card, got = feats(G.mine), F = G.firsts.concat([1, 1, 1]).slice(0, C.rounds), left0 = C.rounds - G.r, best = null,
        V1 = V.filter(function (v) { return !has(got, E.storyFeat(v)) && afford(v.who) && (G.slot === 'who' || !c.who || v.who === c.who) && (G.slot !== 'why' || !c.want || v.want === c.want); });
      if (!V1.length) V1 = V.filter(function (v) { return !has(got, E.storyFeat(v)) && afford(v.who); });
      (function rec(p) {
        var x, d; if (p.length === left0) { if (spent + sum(p.map(function (s) { return E.cost1(s); })) > E.BUDGET) return; x = E.pitchTally(G.mine.concat(p), his, F); d = x.me - x.co; if (!best || d > best.d) best = { p: p, d: d }; return; }
        (p.length ? V : V1).forEach(function (v) { rec(p.concat([v])); });
      })([]);
      return best ? best.p[0] : V1[0] || V[0];
    }
    function firstOff(g) { var i; for (i = 0; i < 3; i++) if (G.card[SLOTS[i]] !== g[SLOTS[i]]) return SLOTS[i]; return null; }
    function pitch(first) { G.mine.push(full(G.card) ? G.card : {}); G.firsts.push(first ? 1 : 0); G.card = {}; G.slot = 'who'; G.ph = 'vote'; stop(); snd('toggle'); }
    function finish() {
      var x = tally(), k = {}, out = []; stop(); G.ph = 'end'; done(G, x.win, x.me);
      if (o.x) { if (x.win) G.lvl = (G.lvl || 0) + 1; return; }
      st.res.pitch = { n: x.me, c: x.co }; if (x.win) st.rush.pitch = 1;
      G.mine.forEach(function (s) { var q = E.storyFeat(s); if (q && !k[q]) { k[q] = 1; out.push({ who: s.who, want: s.want, why: s.why }); } });
      E.MODEL.forEach(function (s) { var q = E.storyFeat(s); if (out.length < C.rounds && !k[q]) { k[q] = 1; out.push({ who: s.who, want: s.want, why: s.why, tidy: 1 }); } });
      st.stories = out;
    }
    function paint() { ringOnly(); setBar('cf-clk', C.secs - G.t, C.secs); setTxt('cf-gin', G.t >= at ? T.glintDone : (Math.ceil(at - G.t) === 1 ? T.glintOne : f(T.glintIn, { s: Math.ceil(at - G.t) }))); }
    function gapBtn(s) { return '<button class="cf-gap' + (G.slot === s ? ' on' : '') + (G.card[s] ? ' full' : '') + '" data-act="slot" data-arg="' + s + '">' + esc(G.card[s] ? SLOTW[s][G.card[s]] : S.st.gap) + '</button>'; }
    function pboard(x, upto, anim) {
      var R = x.rounds.slice(0, upto + 1), now = R[upto] || { me: [], co: [] };
      function ph(who) { var ids = [], fl = [], h = '', i; R.forEach(function (q) { var k = who === 'me' ? q.feat : q.his; ids = ids.concat(q[who]); if (k && !has(fl, k)) fl.push(k); });
        for (i = 0; i < NM; i++) h += '<i class="cf-dot' + (has(ids, i) ? ' on' : '') + (anim && has(now[who], i) ? ' new' : '') + '">' + S.m.face[i] + '</i>';
        return '<div class="cf-phone ' + who + '"><div class="cf-ph-t solid">' + esc(who === 'me' ? S.m.mine : S.m.his) + '</div><div class="cf-ph-f">' + chips(fl) + '</div><div class="cf-dots">' + h + '</div><div class="cf-ph-n solid' + (anim ? ' wait' : '') + '">' + esc(f(S.m.uses, { n: ids.length, of: NM })) + '</div></div>'; }
      return '<div class="cf-board">' + ph('me') + ph('co') + '</div>';
    }
    var acts = {
      start: function () { G.li = lv; G.ph = 'play'; G.t = 0; snd('on'); },
      slot: function (a) { if (G.ph === 'play' && has(SLOTS, a)) { G.slot = a; snd('tick'); } },
      tile: function (a) { var i; if (G.ph !== 'play' || !has(SLOTK[G.slot], a) || (G.slot === 'who' && !afford(a))) return; G.card[G.slot] = a; snd('toggle'); for (i = 0; i < 3; i++) if (!G.card[SLOTS[i]]) { G.slot = SLOTS[i]; break; } },
      pitch: function () { if (G.ph === 'play' && full(G.card)) pitch(G.t < at); },
      tick: function () { if (!FAST) return; if (G.ph === 'play') { G.t += 3; if (G.t >= C.secs) pitch(0); } else if (G.ph === 'vote') G.ph = 'rend'; },
      round: function () { if (G.ph !== 'rend') return; if (last) return finish(); G.r++; G.ph = 'play'; G.t = 0; snd('on'); },
      again: function () { renew(G, pt0); G.li = o.x ? 1 + (G.lvl || 0) : 0; G.ph = 'play'; snd('on'); },
      next: function () { go(o.next); }, back: back
    };
    if (G.ph === 'ready') return { chip: o.chip, job: T.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: two(kick(o.x ? X.tiles[3].t : T.kick) + say(o.x ? S.pitchX.say : T.say) + row(btn('start', S.start, 0, 1)),
        labs([lab(T.first), lab(f(T.budget, { m: E.BUDGET, r: C.rounds })), lab(f(T.glintAt, { s: at })), lab(T.goal, 'goal'), o.x ? '' : lab(T.prize, 'prize')])), acts: acts, auto: function () { return [sel('start')]; } };
    if (G.ph === 'play') {
      clock('pitch' + o.scr + G.play + '-' + G.r, function (dt) { var was = shown(); G.t += dt / 1000; if (G.t >= C.secs) { pitch(0); return redraw(); } if (shown() !== was) return redraw(); paint(); });
      tg = target(); bad = full(G.card) ? fault(G.card) : null; fix = bad ? firstOff(tg) || 'want' : null; sh = shown(); hc = his[G.r];
      dear = G.slot === 'who' && E.WHO.some(function (k) { return !afford(k); });   /* only while the greyed tile is on screen */
      n = !full(G.card) ? { k: '', help: S.st.help[G.slot], spot: sel('tile', tg[G.slot]) } : !bad ? { k: 'done', help: T.help.done, spot: sel('pitch') } :
        fix === G.slot ? { k: 'fx' + fix, help: S.st.help[fix], spot: sel('tile', tg[fix]) } : { k: 'fix' + fix, help: T.help.fix, spot: sel('slot', fix) };
      return { chip: o.chip, job: T.job.play, help: n.help, state: 'play' + G.r + G.slot + n.k, spot: n.spot, spotTag: S.tagPress, cls: 'cf-wide',
        stage: '<div class="cf-top">' + lab(f(T.round, { i: G.r + 1, of: C.rounds })) + lab(f(T.left, { m: left }), 'me') + lab(f(T.score, { n: (w = tally()).me, c: w.co })) + (dear ? lab(E.WHO.some(function (k) { return E.COST[k] > left; }) ? T.dear : f(T.dearKeep, { m: E.COST.member * (C.rounds - 1 - G.r) })) : '') + bar('cf-clk', FAST ? 'tick' : null) + '</div>' +
          two('<div class="cf-card solid"><span class="cf-st-tag solid">' + esc(T.yours) + '</span>' + '<span class="words">' + esc(S.st.as) + '</span> ' + gapBtn('who') + '<span class="words">, ' + esc(S.st.want) + '</span> ' + gapBtn('want') + '<span class="words">, ' + esc(S.st.so) + '</span> ' + gapBtn('why') + '<span class="words">.</span></div>' +
            '<div class="cf-opts">' + E.shuffle(SLOTK[G.slot].slice(), E.sub(seed, 'tiles' + G.slot, G.r)).map(function (k) { return '<button class="cf-tile' + (G.card[G.slot] === k ? ' on' : '') + '" data-act="tile" data-arg="' + k + '"' + (G.slot === 'who' && !afford(k) ? ' disabled' : '') + '><span class="words">' + esc(G.slot === 'who' ? f(S.st.cost, { t: S.st.who[k], c: E.COST[k] }) : SLOTW[G.slot][k]) + '</span></button>'; }).join('') + '</div>',
            story(sh >= 3 ? hc : { who: sh >= 1 && hc.who, want: sh >= 2 && hc.want }, 'co', sh < 4 ? T.glintWrites : T.glint) + lab(G.t >= at ? T.glintDone : (Math.ceil(at - G.t) === 1 ? T.glintOne : f(T.glintIn, { s: Math.ceil(at - G.t) })), 'inn', 'cf-gin') + row(btn('pitch', T.go, 0, 1, null, !full(G.card)), 'cf-go'), 'cf-pitch'),
        acts: acts, after: paint, auto: function () { var g = target(), s = firstOff(g); return [!s ? sel('pitch') : G.slot === s ? sel('tile', g[s]) : sel('slot', s)]; } };
    }
    t = tally();
    if (G.ph === 'vote') {
      hold('pitchvote' + o.scr + G.play + '-' + G.r, 3.2, function () { G.ph = 'rend'; });
      return { chip: o.chip, job: T.job.vote, help: T.help.vote, state: 'vote' + G.r, spot: '.cf-board', spotTag: S.tagLook, stage: pboard(t, G.r, 1) + holdBar(), acts: acts, auto: function () { return [sel('tick')]; } };
    }
    if (G.ph === 'rend') {
      cur = t.rounds[G.r]; n = cur.me.length; lbl = last ? T.see : T.nextRound;
      return { chip: o.chip, job: last ? T.job.rendLast : T.job.rend, help: [T.help[cur.fault ? 'rendFault' : 'rendOk'][0], f(T.help.rendOk[1], { b: lbl })], state: 'rend' + G.r + (cur.fault ? 'f' : 'k'), spot: sel('round'), spotTag: S.tagPress,
        stage: two(pboard(t, G.r, 0), say(cur.fault ? S.st.fault[cur.fault] : n > 1 ? f(T.ok, { n: n }) : n ? T.okOne : !G.firsts[G.r] && cur.co.length ? T.late : T.zero, cur.fault || (!n && !G.firsts[G.r] && cur.co.length) ? 'cf-no' : 'cf-ok') + say(f(T.hisGot, { n: cur.co.length })) + (G.firsts[G.r] ? labs([lab(T.youFirst, 'me')]) : '') + row(btn('round', lbl, 0, 1)), 'cf-end'),
        acts: acts, auto: function () { return [sel('round')]; } };
    }
    w = t.win; e = endOf(o, w, T); lbl = labs([lab(f(S.g.youN, { n: t.me }), 'me'), lab(f(S.g.glintN, { n: t.co }), 'co'), w && !o.x ? lab(S.g.rushWon, 'rush') : '']);
    return { chip: o.chip, job: S.g.job.end, help: e.help, state: e.state, spot: e.spot, spotTag: S.tagPress,
      stage: o.x ? two(pboard(t, C.rounds - 1, 0), say(w ? T.win : t.me === t.co ? T.tieX : T.lose) + lbl + endBtns(o, w), 'cf-end') :
        two(say(w ? T.win : t.me === t.co ? T.tie : T.lose) + lbl + endBtns(o, w), '<div class="cf-file">' + lab(T.file) + st.stories.map(function (s) { return story(s, 'mini', s.tidy ? T.tidied : ''); }).join('') + '</div>', 'cf-end'),
      acts: acts, auto: function () { return [sel(o.x ? 'back' : 'next')]; } };
  }
  SCREENS.pitch = function () { return pitchScr(st.pt, { scr: 'pitch', chip: 3, next: 'week' }); };

  /* PART 4 "Launch week": members arrive, wait, then walk to Glint. She chooses what the builder makes NEXT, answers Gerry's calls and spends her Rush cards.
     The extra "Rush week" is the same screen with two builders and sixteen arrivals. */
  function wk0() { return { ph: 'ready', S: null, play: 0, best: 0 }; }
  function weekScr(G, o) {
    var T = S.week, L = o.rw ? E.LW2 : E.LW, plan = E.lwPlan(seedFor(o.rw ? 'rush' : 'week', G.play + (o.x ? 40 : 0)), L), cards = o.x ? 3 : rushN(), Q = G.S || E.lwNew(L, cards), c, w, e, nd;
    function inHand() { return Q.built.concat(Q.b.filter(Boolean).map(function (x) { return x.k; })).concat(Q.jump).concat(Q.queue); }
    function seen() { return E.lwSeen(plan, Q, L); }
    function need() {
      var ci = E.lwCall(plan, Q, L), cl, k, a, h;
      if (ci >= 0) { cl = plan.calls[ci]; return cl.real ? { k: 'real' + ci, help: T.help.real, spot: sel('yes') } : { k: 'fad' + ci, help: T.help.fad, spot: sel('no') }; }
      if (Q.rush && E.lwCareful.rush(Q, plan, L)) return { k: 'rush', help: T.help.rush, spot: sel('rush') };
      k = E.lwWise(plan, Q, L);
      if (k && Q.queue.length < L.builders) { h = inHand(); a = seen().filter(function (a) { return E.serves(k, E.M[a.m], a.need) && !h.some(function (x) { return E.serves(x, E.M[a.m], a.need); }); })[0];
        return { k: 'pick' + k, help: [f(T.help.pick[0], { name: S.m.name[a ? a.m : 0] }), T.help.pick[1]], spot: sel('pick', k), auto: sel('pick', k) }; }
      return k ? { k: 'full', help: T.help.full, spot: '.cf-builder', look: 1 } : (seen().length ? { k: 'calms', help: T.help.calmSeen, spot: '.cf-lane', look: 1 } : over() ? { k: 'over', help: T.help.over, spot: '.cf-tally.me', look: 1 } : { k: 'calm', help: T.help.calm, spot: '.cf-lane', look: 1 });
    }
    function sig() { var n = E.lwCount(Q); return [need().k, seen().map(function (a) { return a.i + (Q.t >= a.t ? 'w' : 'c'); }).join(), Q.b.map(function (x) { return x ? x.k : '-'; }).join(), Q.built.length, Q.queue.join(), Q.jump.join(), n.mine, n.his, Q.rush].join('|'); }
    function finish() { var n = E.lwCount(Q), win = n.mine > n.his; stop(); G.ph = 'end'; done(G, win, n.mine); if (!o.x) st.res.week = { n: n.mine, c: n.his }; }
    function over() { var n = E.lwCount(Q); return n.mine + n.his >= L.n; }
    /* everyone has come and gone: two seconds to see the last face land, then the score. Never an empty street to watch. */
    function step(dt) { E.lwStep(plan, Q, dt, L); E.lwCall(plan, Q, L); if (over()) Q.tail = (Q.tail || 0) + dt; if (Q.t >= L.secs || Q.tail >= 2) { finish(); return true; } return false; }
    function paint() {
      ringOnly(); setBar('cf-clk', L.secs - Q.t, L.secs);
      Q.b.forEach(function (x, j) { var b = $('cf-bb' + j); if (b) b.style.width = (x ? Math.min(100, 100 * (Q.t - x.at) / Math.max(0.1, x.end - x.at)) : 0) + '%'; });
      seen().forEach(function (a) { if (Q.t >= a.t) setBar('cf-w' + a.i, a.t + L.wait - Q.t, L.wait); });
    }
    function tally(ids, who) { return '<span class="cf-tally solid ' + who + '">' + esc(f(who === 'me' ? T.using : T.gone, { n: ids.length })) + ' ' + ids.map(function (i) { return S.m.face[plan.arr[i].m]; }).join('') + '</span>'; }
    function tallies() { return tally(Object.keys(Q.served), 'me') + tally(Object.keys(Q.gone), 'co'); }
    function lane() { var a = seen(), wt = a.filter(function (x) { return Q.t >= x.t; }), cm = a.filter(function (x) { return Q.t < x.t; });
      function one(x, wait) { return '<span class="cf-mem' + (wait ? ' wait' : '') + '">' + face(x.m) + '<span class="cf-need solid">' + esc(S.m.need[x.need]) + '</span>' + (wait ? '<span class="cf-wbar"><i id="cf-w' + x.i + '"></i></span>' : '') + '</span>'; }
      return '<div class="cf-lane"><div class="cf-lanehalf wait">' + lab(T.waiting) + wt.map(function (x) { return one(x, 1); }).join('') + '</div><div class="cf-lanehalf">' + lab(T.coming) + cm.slice(0, 4).map(function (x) { return one(x, 0); }).join('') + '</div></div>'; }
    function builder() { return '<div class="cf-builder">' + Q.b.map(function (x, j) { return '<div class="cf-bld solid"><small>' + esc(T.building) + '</small><b>' + esc(x ? S.f[x.k] : T.idle) + '</b><span class="cf-bbar"><i id="cf-bb' + j + '"></i></span></div>'; }).join('') +
      '<div class="cf-nextup solid"><small>' + esc(T.nextUp) + '</small> ' + esc(Q.jump.concat(Q.queue).map(function (k) { return S.f[k]; }).join(' · ') || T.idle) + '</div></div>'; }
    function gerry(ci) { var cl = plan.calls[ci]; return '<div class="cf-call"><b class="solid">☎ ' + esc(T.gerry) + '</b><span class="solid">' + esc(cl.real ? f(T.real, { name: S.m.name[cl.m], f: S.f[cl.k] }) : T.fad[cl.k]) + '</span>' + row(btn('yes', T.yes) + btn('no', T.no, 1)) + '</div>'; }
    function things() { return '<div class="cf-things">' + E.REAL.map(function (k) { var bt = has(Q.built, k), bg = !bt && E.lwBusy(Q, k), q = has(Q.queue, k) || has(Q.jump, k);
      return '<button class="cf-thing' + (bt ? ' built' : bg ? ' going' : q ? ' on' : '') + '" data-act="pick" data-arg="' + k + '"' + (bt || bg ? ' disabled' : '') + '>' + (bt ? '✓ ' : '') + esc(S.f[k]) + '</button>'; }).join('') + '</div>'; }
    var acts = {
      start: function () { G.S = E.lwNew(L, cards); G.ph = 'play'; snd('on'); },
      pick: function (k) { if (G.ph === 'play' && has(E.REAL, k) && E.lwPick(Q, k, L)) snd('toggle'); },
      yes: function () { var ci = E.lwCall(plan, Q, L); if (G.ph === 'play' && ci >= 0) { E.lwAnswer(plan, Q, ci, true); snd(plan.calls[ci].real ? 'ding' : 'clunk'); } },
      no: function () { var ci = E.lwCall(plan, Q, L); if (G.ph === 'play' && ci >= 0) { E.lwAnswer(plan, Q, ci, false); snd('tick'); } },
      rush: function () { if (G.ph === 'play' && E.lwRush(Q)) { E.lwStep(plan, Q, 0, L); snd('ding'); } },
      tick: function () { var k, i; if (!FAST || G.ph !== 'play') return; k = need().k; for (i = 0; i < 10; i++) { if (step(0.1)) return; if (need().k !== k) return; } },
      again: function () { renew(G, wk0); G.S = E.lwNew(L, cards); G.ph = 'play'; snd('on'); },
      next: function () { go(o.next); }, back: back
    };
    if (G.ph === 'ready') return { chip: o.chip, job: T.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: two(kick(o.rw ? T.kickRush : o.x ? tileOf('week').t : T.kick) + say(o.rw ? T.sayRush : f(T.say, { w: L.wait })) + row(btn('start', S.start, 0, 1)),
        labs([lab(f(T.build, { b: L.build })), lab(f(T.rushN, { n: cards }), 'rush'), lab(T.rushWhat), lab(T.calls), lab(T.goal, 'goal')])), acts: acts, auto: function () { return [sel('start')]; } };
    if (G.ph === 'play') {
      clock('week' + o.scr + G.play, function (dt) { var was = sig(); if (step(dt / 1000)) return redraw(); if (sig() !== was) return redraw(); paint(); });
      nd = need(); c = E.lwCall(plan, Q, L);
      return { chip: o.chip, job: T.job.play, help: nd.help, state: 'play' + nd.k, spot: nd.spot, spotTag: nd.look ? S.tagLook : S.tagPress, cls: 'cf-wide',
        stage: '<div class="cf-top">' + tallies() + lab(f(T.rushN, { n: Q.rush }), 'rush') + btn('rush', T.rush, 1, 0, null, !Q.rush || !Q.b.some(Boolean)) + bar('cf-clk', FAST ? 'tick' : null) + '</div>' +
          '<div class="cf-week">' + lane() + '<div class="cf-wr">' + builder() + (c >= 0 ? gerry(c) : '') + '</div></div>' + things(),
        acts: acts, after: paint, auto: function () { var n = need(); return [n.look ? sel('tick') : n.spot]; } };
    }
    c = E.lwCount(Q); w = c.mine > c.his; e = endOf(o, w, T);
    return { chip: o.chip, job: S.g.job.end, help: e.help, state: e.state, spot: e.spot, spotTag: S.tagPress,
      stage: two('<div class="cf-wend">' + tallies() + '<div class="cf-builtrow">' + lab(T.builtT) + chips(Q.built) + '</div></div>', say(w ? T.win : c.mine === c.his ? T.tie : T.lose) + labs([lab(f(S.g.youN, { n: c.mine }), 'me'), lab(f(S.g.glintN, { n: c.his }), 'co')]) + endBtns(o, w), 'cf-end'),
      acts: acts, auto: function () { return [sel(o.x ? 'back' : 'next')]; } };
  }
  SCREENS.week = function () { return weekScr(st.wk, { scr: 'week', chip: 4, next: 'out' }); };

  SCREENS.out = function () { var T = S.out, L = T.lines, r = st.res, z = { n: 0, c: 0, of: 0, r: 0, k: 2 }, hd = r.hold || z;
    if (hd.r == null) hd = { n: hd.n, of: hd.of, k: 2, r: (st.hd.rs || []).filter(function (x) { return x && x.won; }).length };   /* a lesson saved before 30 Dec 2026 has no rounds won in it */
    return { chip: 4, job: T.job, help: T.help, state: 'out', spot: sel('more'), spotTag: S.tagPress,
      stage: '<div class="cf-out">' + kick(T.kick) + '<div class="cf-outl">' + [f(L.grab, r.grab || z), f(L.lots, r.lots || z), f(L.hold, hd), f(L.pitch, r.pitch || z), f(L.week, r.week || z), f(L.rush, { n: rushN() })].map(function (t) { return lab(t, 'sc'); }).join('') + '</div>' + say(T.say) + row(btn('more', T.btn, 0, 1)) + '</div>',
      acts: { more: function () { go('x-menu'); } }, auto: function () { return [sel('more')]; } };
  };

  /* ---------- More to try: nine games, three discs each (bronze = finish a go, silver = win, gold = a score) ---------- */
  function wy0() { return { ph: 'ready', i: 0, k: 0, me: 0, co: 0, t: 0, res: null, play: 0, best: 0 }; }
  function lv0() { return { ph: 'ready', D: null, fb: '', play: 0, best: 0, lvl: 0 }; }
  var BASE = { door: lv0, drop: lv0, stack: lv0, face: lv0, luck: lv0, line: lv0, week: wk0, rush: wk0, why: wy0 }, MISS = null;
  function xs(id) { var x = st.x[id]; if (!x) x = st.x[id] = BASE[id](); return x; }
  function discsX(id) { return E.discs(id, st.x[id]); }
  function wonN() { return sum(E.XIDS.map(discsX)); }
  function tileOf(id) { return X.tiles.filter(function (t) { return t.id === id; })[0]; }
  function discNote(id) { var n = E.discNext(id, st.x[id]); return n === 0 ? X.bronze : n === 1 ? f(X.silver[id], { n: E.SILVER[id] }) : n < 0 ? X.all : f(X.gold[id], { g: E.GOLD[id] }); }
  function pips(id) { var n = discsX(id), h = '', i; for (i = 1; i <= E.DISCN; i++) h += '<i class="cf-pip cf-p' + i + (i <= n ? ' on' : '') + '"></i>'; return '<span class="cf-pips">' + h + '</span>'; }
  function endHelp(id, b) {
    var n = E.discNext(id, st.x[id]), H = S.g.help, g = tileOf(id).t;
    if (n < 0) return { k: 'a', help: [f(H.endAll, { g: g }), H.endBack], spot: sel('back') };
    return { k: n < 2 ? 's' : 'g', spot: sel('again'), help: [f(H.endNext, { b: b || S.g.again }), n < 2 ? f(H.endSilver, { g: g, t: f(S.x.silver[id], { n: E.SILVER[id] }) }) : f(H.endGold, { g: g, t: f(S.x.gold[id], { g: E.GOLD[id] }) })] };
  }
  function discPill(id) { return '<span class="cf-discs solid">' + pips(id) + esc(tileOf(id).t + ' · ' + discNote(id)) + '</span>'; }
  function endRow(id) { return row(discPill(id) + btn('again', S.g.again, 0, 1) + btn('back', X.back, 1), 'cf-endrow'); }
  function xb(o) { return o && o.x ? btn('back', X.back, 1) : ''; }
  function xReady(T, acts, rules) {
    return { chip: 5, job: S.g.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: two(kick(T.kick) + say(T.say) + row(btn('start', S.start, 0, 1) + btn('back', X.back, 1)), labs(rules, 'cols'), 'cf-ready'), acts: acts, auto: function () { return [sel('start')]; } };
  }
  function xEnd(id, G, T, left) {
    var e = endHelp(id), w = !!G.w;
    return { chip: 5, job: S.g.job.end, help: e.help, state: 'end' + (w ? 'w' : 'l') + e.k, spot: e.spot, spotTag: S.tagPress,
      stage: two(labs(left.concat([lab(f(S.g.best, { b: G.best }), 'sc')]), 'cols'), say(w ? T.win : T.lose) + endRow(id), 'cf-end'), acts: { again: function () { renew(G, BASE[id]); G.ph = 'play'; snd('on'); }, back: back }, auto: function () { return [sel('back')]; } };
  }
  function xFinish(G, w, score) { stop(); G.ph = 'end'; G.w = w ? 1 : 0; done(G, !!w, score); }

  SCREENS['x-menu'] = function () {
    var of = E.XIDS.length * E.DISCN, low = Math.min.apply(null, E.XIDS.map(discsX)), nx = low >= E.DISCN ? null : X.tiles.filter(function (t) { return discsX(t.id) === low; })[0];
    return { chip: 5, job: f(X.job, { of: of }), state: 'menu' + (nx ? nx.id + discsX(nx.id) : 'all'),
      help: nx ? [X.help[0], X.helpNext, X.help[discsX(nx.id) ? 2 : 1]] : [X.help[0], X.helpAll], spot: nx ? '.cf-t-' + nx.id : '.tiles', spotTag: nx ? S.tagPress : S.tagChoose,
      stage: '<div class="tiles cf-tiles">' + X.tiles.map(function (t) { return '<button class="tile cf-t-' + t.id + '" data-act="open" data-arg="' + t.id + '"><strong class="words">' + esc(t.t) + '</strong><span class="words">' + esc(t.d) + '</span><small class="tag words">' + pips(t.id) + esc(discNote(t.id)) + '</small></button>'; }).join('') +
        '<div class="cf-wonbox solid">' + esc(f(X.count, { n: wonN(), of: of })) + '</div></div>',
      acts: { open: function (a) { var x = st.x[a]; if (x && x.fin) renew(x, BASE[a]); go('x-' + a); } }, auto: function () { return []; } };
  };
  SCREENS['x-week'] = function () { return weekScr(xs('week'), { scr: 'x-week', chip: 5, x: 'week' }); };
  SCREENS['x-rush'] = function () { return weekScr(xs('rush'), { scr: 'x-rush', chip: 5, x: 'rush', rw: 1 }); };

  /* WHY? A member asks for something odd. Each Why? digs one answer deeper. Pitch too soon = few votes. One Why? too many = they walk off. */
  SCREENS['x-why'] = function () {
    var G = xs('why'), T = S.why, W = E.WY, seed = seedFor('why', G.play), deck = E.wyDeck(seed), li = deck[Math.min(G.i, W.rounds - 1)], L = E.LAD[li], lines = T.lad[li], last = G.i >= W.rounds - 1, r = G.res, lbl, nd, digs = '', i;
    function close(v, why) { stop(); var c = E.wyGlint(seed, G.i); G.me += v; G.co += c; G.res = { v: v, c: c, why: why }; G.ph = 'rend'; snd(v >= 6 ? 'ding' : v ? 'tick' : 'thud'); }
    function pitch(chan) { var v = E.wyVotes(L, G.k, chan, false); close(v, v === 9 ? 'full' : (!L.any && (chan === 'txt') !== !!L.tx) ? (chan === 'app' ? 'chan' : 'chanTxt') : 'soon'); }
    function paint() { setBar('cf-clk', W.secs - G.t, W.secs); }
    function top() { return '<div class="cf-top">' + (G.ph === 'play' ? bar('cf-clk', FAST ? 'tick' : null) : '') + lab(f(T.round, { i: G.i + 1, of: W.rounds })) + lab(f(T.votes, { n: G.me }), 'me') + (G.ph === 'rend' ? lab(f(S.g.plus, { s: r.v }), 'plus me') : '') + lab(f(T.glint, { n: G.co }), 'co') + (G.ph === 'rend' ? lab(f(S.g.plus, { s: r.c }), 'plus co') : '') + '</div>'; }
    var acts = {
      start: function () { G.ph = 'play'; G.t = 0; snd('on'); },
      ask: function () { if (G.ph !== 'play') return; if (G.k >= L.d) return close(0, 'walked'); G.k++; snd('toggle'); },
      app: function () { if (G.ph === 'play') pitch('app'); },
      text: function () { if (G.ph === 'play') pitch('txt'); },
      tick: function () { if (!FAST || G.ph !== 'play') return; G.t += 5; if (G.t >= W.secs) close(0, 'slow'); },
      nx: function () { if (G.ph !== 'rend') return; if (last) return xFinish(G, G.me > G.co, G.me); G.i++; G.k = 0; G.t = 0; G.res = null; G.ph = 'play'; snd('on'); },
      back: back
    };
    if (G.ph === 'ready') return xReady(T, acts, [lab(T.rule), lab(T.walk), lab(T.clk), lab(T.txt), lab(f(T.goal, { n: W.rounds }), 'goal')]);
    if (G.ph === 'play') {
      clock('why' + G.play + '-' + G.i, function (dt) { G.t += dt / 1000; paint(); if (G.t >= W.secs) { close(0, 'slow'); redraw(); } });
      nd = G.k < L.d ? { h: T.help.dig, s: 'ask' } : L.tx ? { h: T.help.text, s: 'text' } : { h: T.help.app, s: 'app' };
      for (i = 0; i < G.k; i++) digs += '<i>?</i>';
      MISS = G.k === 0 ? sel('app') : null;
      return { chip: 5, job: T.job.play, help: nd.h, state: 'play' + G.i + '-' + G.k, spot: sel(nd.s), spotTag: S.tagPress,
        stage: top() + two(face(L.m, 'bigf') + '<div class="cf-digs">' + digs + '</div>', say(lines[G.k], 'cf-bubble') + row(btn('ask', T.ask) + btn('app', T.app, 1) + btn('text', T.text, 1), 'cf-whybtns'), 'cf-why'),
        acts: acts, after: paint, auto: function () { return [sel(nd.s)]; } };
    }
    if (G.ph === 'rend') {
      lbl = last ? T.see : T.nextRound;
      return { chip: 5, job: last ? T.job.rendLast : T.job.rend, help: [T.help.rend[0], T.help.rend[1], f(T.help.rend[2], { b: lbl })], state: 'rend' + G.i, spot: sel('nx'), spotTag: S.tagPress,
        stage: top() + two(face(L.m, 'bigf') + '<div class="cf-quote solid">' + esc(lines[L.d]) + '</div>', say(T[r.why]) + row(btn('nx', lbl, 0, 1)), 'cf-why'),
        acts: acts, auto: function () { return [sel('nx')]; } };
    }
    return xEnd('why', G, T, [lab(f(T.votes, { n: G.me }), 'me'), lab(f(T.glint, { n: G.co }), 'co')]);
  };

  /* ---------- the ladder games: five clients each, one twist a client. A win moves her to the next client. ---------- */
  function lvReady(id, G, T, acts, rules) { var L = E[id.toUpperCase()].levels, n = Math.min(G.lvl || 0, L.length - 1);
    return { chip: 5, job: S.g.job.ready, help: T.help.ready, state: 'ready' + n, spot: sel('start'), spotTag: S.tagPress,
      stage: two(kick(f(S.lv.kick, { i: n + 1, of: L.length, c: S.cl[L[n].c].n })) + say(n ? f(T.tw[n], { n: E.DOOR.cost }) : T.say) + row(btn('start', S.start, 0, 1) + btn('back', X.back, 1)) + (L[n].end && G.rec ? lab(f(S.lv.rec, { n: G.rec }), 'sc') : ''), labs((n ? [] : [lab(f(T.tw[0], { n: E.DOOR.cost }))]).concat(rules), 'cols') + '<div class="cf-menuf">' + S.cl[L[n].c].f.slice(0, L[n].k || 4).map(function (x, i) { return '<span class="cf-lab solid">' + S.cl[L[n].c].e[i] + ' ' + esc(x) + '</span>'; }).join('') + '</div>', 'cf-ready'), acts: acts, auto: function () { return [sel('start')]; } }; }
  function aim(G, L) { return G.rec > L.rec ? f(S.lv.rec, { n: G.rec }) : f(S.lv.aim, { n: L.rec }); }
  function lvFinish(id, G, w, n9) { var L = E[id.toUpperCase()].levels.length, n = G.lv; stop(); if (E[id.toUpperCase()].levels[n].end && n9 != null) G.rec = Math.max(G.rec || 0, n9); G.ph = 'end'; G.w = w ? 1 : 0; if (w && n === (G.lvl || 0)) G.lvl = Math.min(L, n + 1); done(G, w, G.lvl || 0); }
  function lvEnd(id, G, T, left, txt) { var w = !!G.w, L = E[id.toUpperCase()].levels.length, nb = w && (G.lvl || 0) < L ? S.lv.next : w ? S.g.again : S.lv.retry, e = endHelp(id, nb);
    return { chip: 5, job: S.g.job.end, help: e.help, state: 'end' + (w ? 'w' : 'l') + e.k, spot: e.spot, spotTag: S.tagPress,
      stage: two(labs(left.concat([lab(f(S.lv.beat, { n: G.lvl || 0, of: L }), 'sc')], G.rec ? [lab(f(S.lv.rec, { n: G.rec }), 'sc')] : []), 'cols'), say(txt) + row(discPill(id) + btn('again', nb, 0, 1) + btn('back', X.back, 1), 'cf-endrow'), 'cf-end'),
      acts: { again: function () { renew(G, BASE[id]); snd('on'); }, back: back }, auto: function () { return [sel(w && (G.lvl || 0) < L ? 'again' : 'back')]; } }; }

  /* HOLD THE STREET: three lanes. People walk left to Glint; a part in their lane stops them and makes them her user. */
  SCREENS['x-door'] = function () {
    var G = xs('door'), T = S.door, C = E.DOOR, lv = G.ph === 'ready' ? Math.min(G.lvl || 0, C.levels.length - 1) : G.lv, L = C.levels[lv], K = S.cl[L.c], P = E.doorPlan(seedFor('door', G.play), lv), D = G.D || E.doorNew(), cw = E.doorCrowd(P, D), nx, k, l, c, h = '', fr0 = D.fr > 0;
    function over() { if (E.doorOver(P, D)) { lvFinish('door', G, E.doorWin(D, lv), D.in); return 1; } return 0; }
    function step(dt) { var ev = E.doorStep(P, lv, D, dt); ev.forEach(function (x) { snd(x === 'crowd' ? 'fanfare' : x === 'in' ? 'ding' : x === 'out' ? 'thud' : x === 'blot' || x === 'stomp' ? 'buzz' : x === 'worn' ? 'clunk' : x === 'hop' ? 'toggle' : 'tick'); G.fb = T.fb[x] ? x : G.fb; if (T.fb[x]) G.ft = D.t; }); return over() || ev.length || !!E.doorCrowd(P, D) !== !!cw || (D.fr > 0) !== fr0; }
    function paint() { D.p.forEach(function (q) { var e = $('cf-p' + q.i); if (e && q.n !== 9) e.className = 'cf-walk' + side(q); if (e) e.style.left = at(q.x, q.n === 9 ? 1.1 : 0.25); }); if (D.mg != null && $('cf-mch')) $('cf-mch').style.left = at(Math.max(D.mx, 1.4), 1.2); setCls('cf-fb', 'gone', D.t - (G.ft || 0) > 2.5); setTxt('cf-run', runT()); setCls('cf-run', 'hot', D.fr > 0); }
    function at(x, k) { return (100 * Math.min(x, C.cols - k) / C.cols) + '%'; }
    /* where a speech bubble goes: behind her; in front of her at the edge; nowhere if it would cover another one. A crowd shares one bubble. */
    function side(q) { var se = document.querySelector('.cf-slanes'), sw = se && se.clientWidth, ln = D.p.filter(function (o) { return o.l === q.l && o.n !== 9 && o !== q; }), cr = q.cr ? ' crowd' : '';
      if (q.cr && ln.some(function (o) { return o.cr && o.n === q.n && o.x < q.x; })) return cr + ' mute';
      if (q.cr && q.x > 0.9) return cr + ' edge';
      if (q.x <= C.cols - Math.max(0.95, 186 * C.cols / (sw || 1200))) return cr;
      return cr + (ln.some(function (o) { return o.x < q.x && q.x - o.x < 1.75; }) ? ' mute' : ' edge'); }
    function runT() { return D.fr > 0 ? f(T.freeN, { n: Math.ceil(D.fr) }) : f(T.runN, { p: '●'.repeat(D.run) + '○'.repeat(C.run - D.run) }); }
    function ask(n, i) { var a = K.w[n]; return a[(i || 0) % a.length]; }
    function want(q) { return q.m >= 0 ? f(T.and, { a: ask(q.n, q.f), b: ask(q.m, q.f + 1) }) : ask(q.n, q.f); }
    var acts = { start: function () { G.lv = lv; G.D = E.doorNew(); G.ph = 'play'; snd('on'); }, tool: function (a) { D.tool = +a; snd('tick'); }, put: function (a) { var x = E.doorPut(D, D.tool, a); snd(x === 'put' || x === 'wipe' ? 'on' : x === 'super' || x === 'free' ? 'fanfare' : 'buzz'); if (x === 'super' || x === 'free') { G.fb = x; G.ft = D.t; } },
      cat: function (a) { var x = E.doorCat(D, +a); snd(x === 'cat' ? 'ding' : 'on'); if (x === 'cat') { G.fb = 'cat'; G.ft = D.t; } }, march: function () { if (E.doorMarch(D, E.doorLane(D))) { snd('fanfare'); G.fb = 'march'; G.ft = D.t; } },
      tick: function () { if (FAST && G.ph === 'play') for (var i = 0; i < 12 && G.ph === 'play'; i++) step(0.1); }, back: back };
    if (G.ph === 'ready') return lvReady('door', G, T, acts, [lab(f(L.end ? T.goalE : T.goal, L.end ? { n: L.rec, m: C.lose } : { n: C.lose }), 'goal'), lab(T.sup), lab(f(T.run, { n: C.free })), lab(T.marchR)]);
    if (G.ph === 'play') {
      clock('door' + G.play, function (dt) { if (step(dt / 1000)) soon(); else paint(); });
      nx = E.doorNext(D); nx = nx && nx[0] === 'cat' ? { k: 'cat', s: sel('cat', nx[1]) } : nx && nx[0] === 'march' ? { k: 'march', s: sel('march') } : !nx ? { k: D.c < C.cost && !(D.fr > 0) ? 'poor' : 'wait', s: '.cf-street' } : D.b ? { k: 'poster', s: sel('put', D.b) } : D.tool === nx[2] ? { k: D.g[nx[1]] ? 'sup' : 'put', s: sel('put', nx[1]) } : { k: 'pick', s: sel('tool', nx[2]) };
      for (l = 0; l < C.lanes; l++) { h += '<div class="cf-slane' + (cw && cw.l === l ? ' warn' : '') + (Object.keys(D.g).some(function (z) { return +z[0] === l && D.g[z][3]; }) ? ' sup' : '') + '">'; for (c = 0; c < C.cols; c++) { k = l + '-' + c; h += '<button class="cf-sq' + (D.g[k] ? ' has' + (D.g[k][1] > 0 && !D.g[k][3] ? ' rest' : '') + (D.g[k][3] ? ' sup' : '') : '') + (D.b === k ? ' post' : '') + '" data-act="put" data-arg="' + k + '">' + (D.b === k ? '<b class="words">' + esc(T.poster) + '</b>' : D.g[k] ? '<b>' + K.e[D.g[k][0]] + '</b><span class="words">' + esc(K.f[D.g[k][0]]) + '</span><i class="cf-wear words">' + '●'.repeat(D.g[k][2]) + '</i>' : '') + '</button>'; }
        h += D.p.filter(function (q) { return q.l === l; }).map(function (q) { if (q.n === 9) return '<button class="cf-walk cat" data-act="cat" data-arg="' + q.i + '" id="cf-p' + q.i + '" style="left:' + at(q.x, 1.1) + '"><b>🐈</b><span class="solid">' + esc(f(T.shoo, { n: q.h })) + '</span></button>'; return '<div class="cf-walk' + side(q) + '" id="cf-p' + q.i + '" style="left:' + at(q.x, 0.25) + '"><b>' + S.m.face[(q.i * 3 + G.play) % NM] + '</b>' + '<span class="solid">' + esc(want(q)) + '</span>' + '</div>'; }).join('') + (D.mg === l ? '<div class="cf-mch" id="cf-mch" style="left:' + at(Math.max(D.mx, 1.4), 1.2) + '">📣🙂😀😄🎉</div>' : '') + '</div>'; }
      return { chip: 5, job: T.job.play, help: T.help[nx.k], state: 'play' + lv + nx.k, spot: nx.s, spotTag: /^\./.test(nx.s) ? S.tagLook : S.tagPress, cls: 'cf-wide',
        stage: '<div class="cf-top">' + lab(f(T.in, { n: D.in }), 'me') + '<span class="cf-pat solid">' + esc(T.lost) + (function () { for (var i = 0, x = ''; i < C.lose; i++) x += '<i' + (i < D.out ? ' class="on"' : '') + '></i>'; return x; })() + '</span>' + lab(L.end ? aim(G, L) : f(T.left, { n: P.length - D.i })) + (cw ? lab(f(T.crowd, { w: ask(cw.n, cw.f) }), 'fb no') : T.fb[G.fb] ? lab(T.fb[G.fb], 'fb ' + (/worn|stomp|out|hop/.test(G.fb) ? 'no' : 'ok'), 'cf-fb') : '') + (FAST ? '<div class="cf-clock" data-act="tick" id="cf-clkw"><i id="cf-clk"></i></div>' : '<i id="cf-tk"></i>') + '</div><div class="cf-street"><div class="cf-gend solid">' + esc(T.end) + '</div><div class="cf-slanes">' + h + '</div></div>' +
          '<div class="cf-shop">' + lab(f(T.coins, { n: D.c }), 'sc') + lab(runT(), 'run' + (D.fr > 0 ? ' hot' : ''), 'cf-run') + K.f.slice(0, L.k).map(function (x, i) { return '<button class="cf-tool' + (D.tool === i ? ' on' : '') + '" data-act="tool" data-arg="' + i + '"' + '><span class="words">' + K.e[i] + ' ' + esc(x) + '</span></button>'; }).join('') + '<button class="cf-tool cf-march" data-act="march"' + (D.mr < C.march ? ' disabled' : '') + '><i style="width:' + (100 * D.mr / C.march) + '%"></i><span class="words">📣 ' + esc(T.march) + '</span></button></div>',
        acts: acts, after: paint, auto: function () { return [/^\./.test(nx.s) ? sel('tick') : nx.s]; } };
    }
    return lvEnd('door', G, T, [lab(f(T.in, { n: D.in }), 'me')], G.w ? f(T.win, { n: D.in }) : T.lose);
  };

  /* ---------- canvas games: one helper sizes the canvas, one key handler, one small list of moving bits ---------- */
  var KEYF = null, AIM = null, FXS = { key: '', a: [] };
  document.addEventListener('keydown', function (e) { if (!KEYF || !$('cf-cv') || !Shell.live() || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (KEYF(e.key)) e.preventDefault(); });
  document.addEventListener('pointermove', function (e) { var c = $('cf-cv'), R; if (!c || !AIM || !Shell.live()) return; R = c.getBoundingClientRect(); AIM((e.clientX - R.left) / R.width, (e.clientY - R.top) / R.height); });
  function canvas() { var c = $('cf-cv'), g, q = window.devicePixelRatio || 1, W, H; if (!c) return null; W = c.clientWidth; H = c.clientHeight; if (c.width !== Math.round(W * q) || c.height !== Math.round(H * q)) { c.width = Math.round(W * q); c.height = Math.round(H * q); } g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 1; return { g: g, W: W, H: H }; }
  function css(v, d) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || d; }
  function rr(g, x, y, w, h, r, fill, line, lw) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.lineWidth = lw || 2; g.strokeStyle = line; g.stroke(); } }
  function txt(g, t, x, y, s, col, w, bold) { g.font = (bold || 800) + ' ' + s + 'px Nunito, sans-serif'; g.fillStyle = col || '#1D2433'; if (w) g.fillText(t, x, y, w); else g.fillText(t, x, y); }
  function emo(g, t, x, y, s) { g.font = s + 'px sans-serif'; g.fillStyle = '#000'; g.fillText(t, x, y + s * 0.06); }
  /* a note's words on one line, or two when the note is narrow */
  function note(g, t, x, y, w, s, col) { g.font = '800 ' + s + 'px Nunito, sans-serif'; if (g.measureText(t).width <= w) return txt(g, t, x, y, s, col); var a = t.split(' '), b = '', i = 0; while (i < a.length - 1 && (b + a[i]).length < t.length / 2) b += a[i++] + ' '; txt(g, b.trim(), x, y - s * 0.48, s - 1, col, w); txt(g, a.slice(i).join(' '), x, y + s * 0.5, s - 1, col, w); }
  function fxs(key) { if (FXS.key !== key) FXS = { key: key, a: [], sh: 0 }; return FXS; }
  function fxStep(F, dt) { F.sh = Math.max(0, (F.sh || 0) - dt); F.a = F.a.filter(function (o) { o.t += dt; return o.t < o.d; }); }
  function fly(F, t, x, y, col, s) { F.a.push({ k: 'txt', w: t, x: x, y: y, t: 0, d: 1.1, c: col, s: s || 22 }); }
  function bits(F, e, x, y, n) { for (var i = 0; i < n; i++) F.a.push({ k: 'emo', w: e, x: x, y: y, vx: (Math.random() - 0.5) * 220, vy: -60 - Math.random() * 140, t: 0, d: 0.8, s: 22 }); }
  function fxPaint(g, F) { F.a.forEach(function (o) { if (o.t < 0) return; g.globalAlpha = Math.max(0, 1 - o.t / o.d); if (o.k === 'txt') { g.lineWidth = 5; g.strokeStyle = '#fff'; g.font = '900 ' + o.s + 'px Nunito, sans-serif'; g.strokeText(o.w, o.x, o.y - 34 * o.t); txt(g, o.w, o.x, o.y - 34 * o.t, o.s, o.c, 0, 900); } else if (o.k === 'emo') emo(g, o.w, o.x + o.vx * o.t, o.y + o.vy * o.t + 260 * o.t * o.t, o.s); }); g.globalAlpha = 1; }
  function vs(G, T, D, more) { return '<div class="cf-top">' + lab(f(T.me, { n: more.me }), 'me', 'cf-lme') + lab(more.coT || f(T.co, { n: more.co }), 'co', 'cf-lco') + (more.x ? lab(more.x) : '') + (more.nob && !FAST ? '' : bar('cf-clk', FAST ? 'tick' : null)) + (more.fb ? lab(more.fb, 'fb ' + (more.bad ? 'no' : 'ok')) : '') + '</div>'; }

  /* SAME NEED: shoot a note at notes with the same need. */
  SCREENS['x-drop'] = function () {
    var G = xs('drop'), T = S.drop, C = E.DROP, lv = G.ph === 'ready' ? Math.min(G.lvl || 0, C.levels.length - 1) : G.lv, L = C.levels[lv], K = S.cl[L.c], D = G.D || E.dropNew(seedFor('drop', G.play), lv), F = fxs('drop' + G.play), nx, id, nw;
    function words(id) { return id === 99 || id === 98 ? T.phone : id >= 90 ? S.lv.junk[id - 90] : K.w[Math.floor(id / C.say)][id % C.say]; }
    var PC = ['#FFD84D', '#9ADAF3', '#BDE59F', '#F9BACD'];
    function coT() { return L.end ? aim(G, L) : f(T.co, { n: Math.max(0, Math.ceil(C.line - D.his)) }); }
    function over() { if (E.dropOver(D)) { lvFinish('drop', G, E.dropWin(D), D.me); return 1; } return 0; }
    function step(dt) { var ev = E.dropStep(D, lv, dt); fxStep(F, dt); if (ev) snd('thud'); return over() || !!ev; }
    function fire(a) { var x; if (G.ph !== 'play' || F.lock > 0) return; x = E.dropFire(D, Math.max(-1.28, Math.min(1.28, a))); F.shot = { path: x.path, id: x.id, r: x.r, c: x.c, x: x, t: 0, d: 0.16 }; F.par = D.par; F.lock = 0.2; G.fb = D.last ? D.last : 'none'; G.what = D.what; G.n = x.pop.length + x.fall.length + (x.blast || []).length; snd(D.last ? D.last === 'pop' ? 'ding' : 'fanfare' : 'tick'); }
    function part(id) { return id >= 90 ? words(id) : K.e[Math.floor(id / C.say)] + ' ' + K.f[Math.floor(id / C.say)]; }
    function paint(dt) {
      if (L.end) setBar('cf-clk', Math.max(4.5, 12 - D.t * 0.05) - D.p, 12); else setBar('cf-clk', C.secs - D.t, C.secs); setTxt('cf-lme', f(T.me, { n: D.me })); setTxt('cf-lco', coT());
      var v = canvas(); if (!v) return; var g = v.g, side = 150, W = v.W - side, sx = W / C.w, sy = v.H / C.h, i, s = F.shot, tw = C.tw * sx - 4, th = C.th * sy - 3, fs = Math.max(11.5, Math.min(14, tw / 9.4)), ang = F.ang || 0, sh = F.sh ? (Math.random() - 0.5) * 6 : 0;
      g.save(); g.translate(sh, 0); rr(g, 0, 0, W, v.H, 0, '#EDE4D2'); g.fillStyle = 'rgba(200,60,40,.16)'; g.fillRect(0, C.line * C.th * sy, W, 3); g.fillStyle = css('--red', '#C8402A'); for (i = 0; i < W; i += 22) g.fillRect(i, C.line * C.th * sy, 12, 3);
      function tile(id, x, y, me) { var w = me ? tw * 1.75 : tw; rr(g, x - w / 2, y - th / 2, w, th, 5, id === 99 || id === 98 ? '#1D2433' : id >= 90 ? '#A9A08F' : me ? '#fff' : PC[Math.floor(id / C.say)], me ? '#1D2433' : 'rgba(90,60,20,.35)', me ? 3 : 1); note(g, me ? words(id) : part(id), x, y, w - 8, me ? 16 : fs, id >= 90 ? '#fff' : '#1D2433'); }
      var wait = s && s.t < s.d, hide = {}; if (wait) { hide[s.r + '-' + s.c] = 1; s.x.pop.concat(s.x.fall, s.x.blast || []).forEach(function (p) { if (!(p[0] === s.r && p[1] === s.c)) tile(p[2], E.dropXY(D, p[0], p[1])[0] * sx, E.dropXY(D, p[0], p[1])[1] * sy); }); }
      D.g.forEach(function (row, r) { row.forEach(function (k, c) { if (k >= 0 && !hide[r + '-' + c]) { var p = E.dropXY(D, r, c); tile(k, p[0] * sx, p[1] * sy); } }); });
      /* the aim: a dotted line, and the note in her hand */
      var sp = E.dropShot(D, ang), pts = sp.path, x0 = pts[0][0] * sx, y0 = pts[0][1] * sy; g.setLineDash([3, 9]); g.lineWidth = 4; g.strokeStyle = css('--teal', '#00897B'); g.beginPath(); g.moveTo(x0, y0); pts.slice(1).forEach(function (p) { g.lineTo(p[0] * sx, p[1] * sy); }); g.stroke(); g.setLineDash([]);
      var e = E.dropXY(D, sp.r, sp.c); rr(g, e[0] * sx - tw / 2, e[1] * sy - th / 2, tw, th, 5, null, css('--teal', '#00897B'), 3);
      if (wait) { var tot = 0, seg = [], q = s.t / s.d, j; for (j = 1; j < s.path.length; j++) { seg.push(Math.hypot(s.path[j][0] - s.path[j - 1][0], s.path[j][1] - s.path[j - 1][1])); tot += seg[j - 1]; } q *= tot; for (j = 0; j < seg.length && q > seg[j]; j++) q -= seg[j]; j = Math.min(j, seg.length - 1); q = seg[j] ? Math.min(1, q / seg[j]) : 1; tile(s.id, (s.path[j][0] + (s.path[j + 1][0] - s.path[j][0]) * q) * sx, (s.path[j][1] + (s.path[j + 1][1] - s.path[j][1]) * q) * sy, 1); }
      else tile(E.dropId(D), x0, v.H - th / 2 - 3, 1);
      /* the chain: it dies if she stops popping */
      if (D.ch > 0) { rr(g, 10, v.H - 34, 178, 28, 14, '#fff', css('--teal', '#00897B'), 2); rr(g, 12, v.H - 32, Math.max(8, 174 * D.cht / C.win), 24, 12, '#8FE0C8'); txt(g, f(T.chain, { n: D.ch }) + ' ' + '●'.repeat(D.ch % 3 || 3), 99, v.H - 20, 15, '#1D2433', 168, 900); }
      fxPaint(g, F); g.restore();
      /* Glint's wall, small, on the right */
      g.fillStyle = css('--magt', '#F6DCE6'); g.fillRect(W + 6, 0, side - 6, v.H); var hh = C.line * C.th * sy, n = Math.min(C.line + 0.5, L.end ? D.me / L.rec * C.line : D.his) * hh / C.line; g.fillStyle = css('--mag', '#C2185B'); for (i = 0; i < n; i += 13) { for (var c2 = 0; c2 < 4; c2++) g.fillRect(W + 14 + c2 * 33 + (Math.floor(i / 13) % 2 ? 5 : 0), i, 29, Math.min(11, n - i)); } g.fillStyle = css('--red', '#C8402A'); g.fillRect(W + 6, hh, side - 6, 3); txt(g, T.hisWall, W + 6 + (side - 6) / 2, v.H - 22, 15, '#1D2433', side - 14, 900);
    }
    function tickS(dt) { if (F.lock > 0) F.lock -= dt; if (F.shot) { var s = F.shot, v = $('cf-cv'); s.t += dt; if (s.t >= s.d) { F.shot = null; if (v) { var sx = (v.clientWidth - 150) / C.w, sy = v.clientHeight / C.h; s.x.pop.forEach(function (p) { var q = E.dropXY(D, p[0], p[1]); bits(F, p[2] >= 90 ? '💨' : K.e[Math.floor(p[2] / C.say)], q[0] * sx, q[1] * sy, 1); }); (s.x.blast || []).forEach(function (p) { var q = E.dropXY(D, p[0], p[1]); bits(F, '💥', q[0] * sx, q[1] * sy, 1); }); s.x.fall.forEach(function (p) { var q = E.dropXY(D, p[0], p[1]); F.a.push({ k: 'emo', w: '⬇️', x: q[0] * sx, y: q[1] * sy, vx: (C.w - q[0]) * sx * 1.1, vy: 0, t: 0, d: 0.8, s: 22 }); }); if (s.x.pop.length) { var z = E.dropXY(D, s.r, s.c); fly(F, '+' + G.n + (D.ch > 1 ? '  ×' + D.ch : ''), z[0] * sx, z[1] * sy, css('--teal2', '#00695C'), 30 + 4 * Math.min(5, D.ch)); if (s.x.fall.length > 1 || s.x.blast) F.sh = 0.3; } } if (over()) return 1; return 1; } } return 0; }
    var acts = { start: function () { G.lv = lv; G.D = E.dropNew(seedFor('drop', G.play), lv); G.ph = 'play'; FXS.key = ''; snd('on'); }, fire: function () { fire(F.ang || 0); if (FAST) { F.lock = 0; F.shot = null; if (!over()) for (var i = 0; i < 18 && G.ph === 'play'; i++) step(0.1); } }, best: function (a) { F.ang = +a; acts.fire(); }, tick: function () { if (FAST) for (var i = 0; i < 30 && G.ph === 'play'; i++) step(0.1); }, back: back };
    if (G.ph === 'ready') return lvReady('drop', G, T, acts, [lab(L.end ? f(T.goalE, { n: L.rec }) : T.goal, 'goal'), lab(T.three), lab(T.miss)].concat(lv ? [lab(T.chT)] : [lab(T.cut)]));
    if (G.ph === 'play') {
      nx = E.dropNext(D); id = E.dropId(D); nw = E.dropId(D, 1); if (F.ang == null) F.ang = 0;
      AIM = function (x, y) { var c = $('cf-cv'), px = x * c.clientWidth / (c.clientWidth - 150) * C.w, py = y * C.h; F.ang = Math.max(-1.28, Math.min(1.28, Math.atan2(px - E.dropX(D), Math.max(4, C.h - 8 - py)))); };
      KEYF = function (k) { if (k === 'ArrowLeft') F.ang = Math.max(-1.28, F.ang - 0.06); else if (k === 'ArrowRight') F.ang = Math.min(1.28, F.ang + 0.06); else if (k === ' ' || k === 'ArrowUp') { fire(F.ang); redraw(); } else return false; return true; };
      window.CFBOT = function () { if (F.lock > 0) return; F.ang = E.dropNext(D).a; if ($('cf-cv')) { $('cf-cv').click(); } };
      clock('drop' + G.play, function (dt) { dt /= 1000; var r = tickS(dt); if (G.ph !== 'play') return redraw(); if (step(dt) || r) soon(); else paint(); });
      var ph = id === 99 ? 'phone' : nx.n ? 'hit' : 'near', p = E.dropXY(D, nx.r, nx.c), fb = G.fb;
      return { chip: 5, job: T.job.play, help: T.help[ph], state: 'play' + lv + ph, spot: sel('best'), spotTag: S.tagPress, cls: 'cf-wide',
        stage: vs(G, T, D, { me: D.me, coT: coT(), x: f(T.shots, { n: Math.max(0, E.dropMiss(D) - D.ms) }), fb: D.last === 'row' ? T.fb.row : T.fb[fb] ? f(T.fb[fb], { t: K.f[G.what] || T.phone }) : '', bad: D.last === 'row' || fb === 'none' }) +
          '<div class="cf-cvw"><canvas id="cf-cv" data-act="fire"></canvas><button class="cf-aimb" data-act="best" data-arg="' + nx.a.toFixed(3) + '" aria-label="' + esc(T.aim) + '" style="left:calc((100% - 150px) * ' + (p[0] / C.w).toFixed(4) + ');top:' + (100 * p[1] / C.h).toFixed(2) + '%"></button><span class="cf-nextn solid words">' + esc(f(T.next, { t: words(nw) })) + '</span></div>',
        acts: acts, after: function () { paint(); }, auto: function () { return [sel('best')]; } };
    }
    return lvEnd('drop', G, T, [lab(f(T.me, { n: D.me }), 'me')], G.w ? T.win : T.lose);
  };

  /* STACK IT: drop good parts on her tower, throw silly ideas at Glint's. */
  SCREENS['x-stack'] = function () {
    var G = xs('stack'), T = S.stack, C = E.STACK, lv = G.ph === 'ready' ? Math.min(G.lvl || 0, C.levels.length - 1) : G.lv, L = C.levels[lv], K = S.cl[L.c], seed = seedFor('stack', G.play), D = G.D || E.stackNew(seed, lv), F = fxs('stack' + G.play), id, bad, was;
    var BAD = { miss: 1, topple: 1, silly: 1, gift: 1, gull: 1, slow: 1, shot: 1 }, am = E.stackAim(D);
    function nm(i) { return i >= 90 ? S.lv.junk[i - 90] : K.f[i]; }
    function over() { if (E.stackOver(D)) { lvFinish('stack', G, E.stackWin(D), Math.max(D.hi, E.stackN(D))); return 1; } return 0; }
    function step(dt) { var ev = E.stackStep(D, dt); fxStep(F, dt); if (F.fall) { F.fall.t += dt; if (F.fall.t > 0.7) F.fall = null; } if (F.thr) { F.thr.t += dt; if (F.thr.t > 0.45) F.thr = null; } if (ev === 'his') F.hb = 0.25; if (ev === 'slow' || ev === 'shot') say2(); F.hb = Math.max(0, (F.hb || 0) - dt); return over() || ev === 'slow' || ev === 'shot' || E.stackAim(D) !== am; }
    function meT() { return f(L.end ? T.meE : T.me, { n: E.stackN(D), of: C.goal }); }
    function coT() { return f(L.end ? T.coE : T.co, { n: D.co, of: C.goal }); }
    function say2() { snd({ near: 'ding', fire: 'fanfare', stop: 'fanfare', shot: 'thud', on: 'on', miss: 'thud', topple: 'thud', silly: 'thud', gull: 'buzz', slow: 'buzz', hit: 'fanfare', gift: 'buzz' }[D.last] || 'tick'); G.fb = D.last; if (/fire|stop|shot|hit|topple|silly/.test(D.last)) F.sh = 0.35; }
    function drop() { if (G.ph !== 'play' || D.wait > 0) return; id = E.stackId(D); was = D.m.length; E.stackDrop(D); F.fall = { t: 0, id: id, cut: D.cut, x: D.hitx, w: D.w, ok: D.m.length > was }; F.pop = D.last === 'near' ? T.dead : ''; if (F.pop) fly(F, F.pop, 0, 70, css('--teal2', '#00695C'), 26); say2(); over(); }
    function fire() { if (G.ph !== 'play' || !E.stackFire(D)) return; F.boom = D.hitn; say2(); over(); }
    function thr() { if (G.ph !== 'play' || D.wait > 0) return; id = E.stackId(D); E.stackThrow(D); F.thr = { t: 0, id: id, x: E.stackX(D) }; say2(); over(); }
    function paint() {
      if (L.end) setBar('cf-clk', C.slow - D.a, C.slow); else setBar('cf-clk', C.secs - D.t, C.secs); setTxt('cf-lme', meT()); setTxt('cf-lco', coT());
      var v = canvas(); if (!v) return; var g = v.g, W = v.W * 0.66, u = W / 100, fh = 25, n = D.m.length, base = v.H - 6, cam = Math.max(0, (n - 4) * fh), sh = F.sh && /topple|silly|shot/.test(D.last) ? (Math.random() - 0.5) * 8 : 0, hs = F.sh && /fire|stop|hit/.test(D.last) ? (Math.random() - 0.5) * 12 : 0, sw = E.stackSway(D), i, x, w, y, dk = E.stackDark(D);
      F.cam = F.cam == null ? cam : F.cam + (cam - F.cam) * 0.15; cam = F.cam; var sky = g.createLinearGradient(0, 0, 0, v.H); sky.addColorStop(0, '#BFE3F2'); sky.addColorStop(1, '#F4EBD8'); g.fillStyle = sky; g.fillRect(0, 0, v.W, v.H);
      g.fillStyle = '#B9A987'; g.fillRect(0, base + cam, v.W, 40);
      function floor(cx, y, w, id, col, lite) { rr(g, cx - w / 2, y - fh + 1, w, fh - 2, 4, col, 'rgba(0,0,0,.35)', 1.5); if (w > 26) { if (lite || w < 110) emo(g, id < 0 ? '🧱' : id >= 90 ? '🤪' : K.e[id], cx, y - fh / 2, 16); else { g.font = '800 14px Nunito, sans-serif'; txt(g, (id >= 90 ? '' : K.e[id] + ' ') + nm(id), cx, y - fh / 2, 14, '#fff', w - 10); } } }
      for (i = 0; i < n; i++) { y = base + cam - i * fh; if (y < 0 || y > v.H + fh) continue; x = D.m[i][0] + sw * (i / Math.max(1, n - 1)); if (i === 0) { rr(g, (x - D.m[0][1] / 2) * u, y - fh + 1, D.m[0][1] * u, fh - 2, 4, '#7A6A4C'); txt(g, T.mine, x * u, y - fh / 2, 14, '#fff'); } else floor(x * u + sh, y, D.m[i][1] * u, D.m[i][2], i % 2 ? css('--teal', '#00897B') : css('--teal2', '#00695C')); }
      /* the crane */
      id = E.stackId(D); x = E.stackX(D); if (D.wait <= 0) { g.strokeStyle = '#1D2433'; g.lineWidth = 3; g.beginPath(); g.moveTo(x * u, 0); g.lineTo(x * u, 16); g.stroke(); w = D.w * u; rr(g, x * u - w / 2, 16, w, fh, 5, '#FFD84D', '#1D2433', 2.5); note(g, nm(id), x * u, 16 + fh / 2, Math.max(60, w - 8), 14, '#1D2433'); }
      if (L.gull) { i = E.stackGull(D); emo(g, '🕊️', i * u, 28, 40); }
      if (F.fall) { i = F.fall; y = 16 + 700 * i.t * i.t; g.globalAlpha = Math.max(0, 1 - i.t * 1.5); if (i.cut) rr(g, i.cut[0] * u, base + cam - n * fh + 420 * i.t * i.t + 5, Math.max(4, (i.cut[1] - i.cut[0]) * u), fh - 4, 4, '#E7B94A', '#1D2433', 1.5); else if (!i.ok) rr(g, i.x * u - 40, y, 80, fh, 4, '#FFD84D'); g.globalAlpha = 1; }
      if (dk) { g.fillStyle = 'rgba(15,18,34,.9)'; g.fillRect(0, 44, W, v.H); txt(g, T.dark, W / 2, 130, 20, '#fff'); }
      F.a.forEach(function (o) { if (o.x === 0) o.x = D.m[n - 1][0] * u; });
      /* Glint's tower */
      g.fillStyle = 'rgba(194,24,91,.10)'; g.fillRect(W + 8, 0, v.W - W - 8, v.H); var hx = W + (v.W - W) / 2 + 4, hc = Math.max(0, (D.co - 6) * fh); F.hc = F.hc == null ? hc : F.hc + (hc - F.hc) * 0.15; for (i = 0; i <= D.co; i++) { y = base + F.hc - i * fh; if (y < 24 || y > v.H + fh) continue; if (i === 0) { rr(g, hx - 80, y - fh + 1, 160, fh - 2, 4, '#7A6A4C'); txt(g, T.his, hx, y - fh / 2, 14, '#fff'); } else floor(hx + Math.sin(i * 2.4) * 9 + hs * (i / D.co), y - (i === D.co ? F.hb * 90 || 0 : 0), 130, i % 4, i % 2 ? css('--mag', '#C2185B') : css('--mag2', '#8E1244'), 1); }
      if (F.thr) { i = F.thr.t / 0.45; emo(g, F.thr.id >= 90 ? '🤪' : K.e[F.thr.id], F.thr.x * u + (hx - F.thr.x * u) * i, 40 - 70 * Math.sin(3.14 * i) + 90 * i, 38); }
      if (F.boom) { bits(F, '💥', hx, Math.max(60, base + F.hc - D.co * fh - 20), 4 + F.boom); fly(F, '-' + F.boom, hx, 110, css('--teal2', '#00695C'), 44); F.boom = 0; }
      if (E.stackAim(D)) { rr(g, hx - 92, 4, 184, 30, 8, '#fff', css('--red', '#C8402A'), 3); rr(g, hx - 89, 7, 178 * D.gs / C.warn, 24, 6, '#F7B1A5'); txt(g, '🎯 ' + T.aims, hx, 19, 16, '#1D2433', 170, 900); }
      fxPaint(g, F);
    }
    function ready() { for (var i = 0; i < 400 && !E.stackOver(D) && E.stackNext(D, 2) === 'wait'; i++) E.stackStep(D, 0.02); }
    var acts = { start: function () { G.lv = lv; G.D = D = E.stackNew(seed, lv); G.ph = 'play'; FXS.key = ''; if (FAST) ready(); snd('on'); }, drop: function () { drop(); if (FAST && !over()) { ready(); over(); } }, thr: function () { thr(); if (FAST && !over()) { ready(); over(); } }, fire: function () { fire(); if (FAST && !over()) { ready(); over(); } }, tick: function () { if (FAST) for (var i = 0; i < 60 && G.ph === 'play'; i++) step(0.1); }, back: back };
    if (G.ph === 'ready') return lvReady('stack', G, T, acts, [lab(f(L.end ? T.goalE : T.goal, { n: L.end ? L.rec : C.goal }), 'goal'), lab(T.silly), lab(T.bank), lab(T.back)]);
    if (G.ph === 'play') {
      id = E.stackId(D); bad = id >= 90; G.sd = D.i;
      KEYF = function (k) { if (k === ' ' || k === 'ArrowDown') { drop(); redraw(); } else if (k === 'ArrowRight') { thr(); redraw(); } else if (k === 'ArrowUp') { fire(); redraw(); } else return false; return true; };
      window.CFBOT = function () { var a = E.stackNext(D, 2.4); if (D.bk && (D.bk > 3 || E.stackAim(D))) { acts.fire(); return redraw(); } if (a === 'drop') acts.drop(); else if (a === 'throw') acts.thr(); else return; redraw(); };
      clock('stack' + G.play, function (dt) { if (step(dt / 1000)) return redraw(); paint(); });
      var fr = am && D.bk > 0, hk = fr ? 'fire' : bad ? 'bad' : 'good', hs2 = sel(fr ? 'fire' : bad ? 'thr' : 'drop'); MISS = bad ? sel('drop') : sel('thr');
      return { chip: 5, job: fr ? T.job.fire : T.job.play, help: T.help[hk], state: 'play' + lv + hk, spot: hs2, spotTag: S.tagPress, cls: 'cf-wide',
        stage: '<div class="cf-top">' + lab(meT(), 'me', 'cf-lme') + lab(coT(), 'co', 'cf-lco') + (L.end ? lab(f(S.lv.left, { n: Math.max(0, C.lives - D.ms) })) : '') + bar('cf-clk', FAST ? 'tick' : null) + (T.fb[G.fb] ? lab(T.fb[G.fb], 'fb ' + (BAD[G.fb] ? 'no' : 'ok')) : '') + '</div><div class="cf-cvw short"><canvas id="cf-cv"></canvas></div><div class="cf-lbar">' + btn('drop', T.drop, 0, 1) + btn('thr', T.thr, 1) + '<button class="cf-tool cf-fire' + (fr ? ' hot' : '') + '" data-act="fire"' + (D.bk ? '' : ' disabled') + '><span class="words">' + '💣'.repeat(D.bk) + ' ' + esc(D.bk ? f(T.fire, { n: Math.min(D.co, C.fire[D.bk]) }) : T.load) + '</span></button></div>',
        acts: acts, after: paint, auto: function () { return [hs2]; } };
    }
    return lvEnd('stack', G, T, [lab(meT(), 'me'), lab(coT(), 'co')], G.w ? T.win : T.lose);
  };

  /* FACE OFF: bat a person through the door with the part they need. */
  SCREENS['x-face'] = function () {
    var G = xs('face'), T = S.face, C = E.FACE, lv = G.ph === 'ready' ? Math.min(G.lvl || 0, C.levels.length - 1) : G.lv, L = C.levels[lv], K = S.cl[L.c], D = G.D || E.faceNew(seedFor('face', G.play), lv), F = fxs('face' + G.play), KC = ['#2F7DC4', '#D9822B', '#5E9C3A'];
    function said(p) { return K.w[p.n][p.f % K.w[p.n].length]; }
    function geo(v) { var k = Math.min(v.W / C.w, v.H / C.h); return { k: k, x: (v.W - C.w * k) / 2, y: (v.H - C.h * k) / 2 }; }
    function over() { if (E.faceOver(D)) { lvFinish('face', G, E.faceWin(D), D.me); return 1; } return 0; }
    function step(dt) { var ev = E.faceStep(D, dt), r = 0, o = canvasGeo(); fxStep(F, dt); ev.forEach(function (x) { if (x === 'wall') return; snd({ bat: 'on', his: 'tick', 'in': 'ding', out: 'thud', wrong: 'buzz' }[x]); if (x === 'in' || x === 'out' || x === 'wrong') { r = 1; if (o) { if (x === 'in') { bits(F, '⭐', o.x + 40 * o.k, o.y + E.faceDoors(D)[D.lx || 0][0] * o.k, 7); fly(F, T.plus, o.x + 36 * o.k, o.y + 5 * o.k, css('--teal2', '#00695C'), 34); } if (x === 'out' || x === 'wrong') { F.sh = 0.3; fly(F, T.plus, o.x + 5 * o.k, o.y + 5 * o.k, css('--mag', '#C2185B'), 34); } } } }); return over() || r; }
    function canvasGeo() { var c = $('cf-cv'); return c ? geo({ W: c.clientWidth, H: c.clientHeight }) : null; }
    function paint() {
      setBar('cf-clk', C.secs - D.t, C.secs); var v = canvas(); if (!v) return; var g = v.g, o = geo(v), k = o.k, X0 = o.x + (F.sh ? (Math.random() - 0.5) * 8 : 0), Y0 = o.y, i;
      rr(g, X0, Y0, C.w * k, C.h * k, 10, '#F4FAFB', '#1D2433', 3); g.fillStyle = 'rgba(0,137,123,.10)'; g.fillRect(X0, Y0, 21 * k, C.h * k); g.fillStyle = 'rgba(194,24,91,.08)'; g.fillRect(X0 + 21 * k, Y0, 21 * k, C.h * k); g.strokeStyle = '#B9AF9A'; g.lineWidth = 3; g.beginPath(); g.moveTo(X0 + 21 * k, Y0); g.lineTo(X0 + 21 * k, Y0 + C.h * k); g.stroke(); g.beginPath(); g.arc(X0 + 21 * k, Y0 + 5 * k, 2.4 * k, 0, 7); g.stroke();
      g.fillStyle = css('--mag', '#C2185B'); g.fillRect(X0 - 6, Y0 + C.gate[0] * k, 14, (C.gate[1] - C.gate[0]) * k); g.save(); g.translate(X0 + 18, Y0 + 5 * k); g.rotate(-Math.PI / 2); txt(g, T.gate, 0, 0, 13, '#1D2433', 0, 900); g.restore();
      function bat(b, r, col, face) { g.beginPath(); g.arc(X0 + b[0] * k, Y0 + b[1] * k, r * k, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = '#1D2433'; g.stroke(); emo(g, face, X0 + b[0] * k, Y0 + b[1] * k, r * k * 1.25); }
      bat(D.m, E.faceR(D), D.sm > 0 ? '#FFD84D' : css('--teal', '#00897B'), '🙂'); bat(D.g, C.rg, css('--mag', '#C2185B'), '😎');
      E.faceDoors(D).forEach(function (d, j) { var y = Y0 + (d[0] - d[1] / 2) * k, h = d[1] * k; rr(g, X0 + C.w * k - 10, y + 1, 16, h - 2, 3, KC[j]); rr(g, X0 + C.w * k - 128, Y0 + d[0] * k - 15, 116, 30, 7, KC[j]); txt(g, K.e[j] + ' ' + K.f[j], X0 + C.w * k - 70, Y0 + d[0] * k, 14, '#fff', 108); });
      D.p.forEach(function (p) { var x = X0 + p.x * k, y = Y0 + p.y * k, w; g.globalAlpha = p.z > 0 ? 0.55 : 1; g.beginPath(); g.arc(x, y, C.rp * k, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1D2433'; g.stroke(); emo(g, S.m.face[(p.f + p.n * 3) % NM], x, y, C.rp * k * 1.45); g.globalAlpha = 1; g.font = '900 16px Nunito, sans-serif'; w = g.measureText(said(p)).width + 16; i = Math.max(X0 + 4 + w / 2, Math.min(X0 + C.w * k - w / 2 - 134, x)); y = p.y > 5 ? y - C.rp * k - 16 : y + C.rp * k + 16; rr(g, i - w / 2, y - 13, w, 26, 9, L.mind && p.ch > 0 ? '#F9A8C6' : '#FFF3B8', '#1D2433', 2); txt(g, said(p), i, y, 16, '#1D2433', 0, 900); });
      fxPaint(g, F);
    }
    function bot() { var w = E.faceNext(D); D.to = [w[0], w[1]]; if (w[2]) D.sm = 0.25; }
    var acts = { start: function () { G.lv = lv; G.D = E.faceNew(seedFor('face', G.play), lv); G.ph = 'play'; FXS.key = ''; snd('on'); }, smash: function () { if (G.ph === 'play') D.sm = 0.25; }, tick: function () { if (FAST) for (var i = 0; i < 50 && G.ph === 'play'; i++) { bot(); step(0.1); } }, back: back };
    if (G.ph === 'ready') return lvReady('face', G, T, acts, [lab(f(L.end ? T.goalE : T.goal, L.end ? { n: L.rec, m: C.goal } : { n: C.goal }), 'goal'), lab(T.wrongR), lab(T.streak), lab(T.smash)]);
    if (G.ph === 'play') {
      AIM = function (x, y) { var c = $('cf-cv'), o = canvasGeo(); D.to = [(x * c.clientWidth - o.x) / o.k, (y * c.clientHeight - o.y) / o.k]; };
      KEYF = function (k) { var d = { ArrowUp: [0, -1.6], ArrowDown: [0, 1.6], ArrowLeft: [-1.8, 0], ArrowRight: [1.8, 0] }[k]; if (k === ' ') { D.sm = 0.25; return true; } if (!d) return false; D.to = [Math.max(1, Math.min(20, D.to[0] + d[0])), Math.max(1, Math.min(9, D.to[1] + d[1]))]; return true; };
      window.CFBOT = bot;
      clock('face' + G.play, function (dt) { if (step(dt / 1000)) soon(); else paint(); });
      return { chip: 5, job: T.job.play, help: T.help.play, state: 'play' + lv, spot: '#cf-cv', spotTag: S.tagLook, cls: 'cf-wide',
        stage: vs(G, T, D, { me: D.me, co: D.co, fb: T.fb[D.last], bad: !/in|big/.test(D.last), nob: L.end, x: L.end ? aim(G, L) : '' }) + '<div class="cf-cvw"><canvas id="cf-cv" data-act="smash"></canvas></div>',
        acts: acts, after: paint, auto: function () { return [sel('tick')]; } };
    }
    return lvEnd('face', G, T, [lab(f(T.me, { n: D.me }), 'me'), lab(f(T.co, { n: D.co }), 'co')], G.w ? T.win : T.lose);
  };

  /* ONE MORE?: push your luck, against somebody who pushes his. */
  SCREENS['x-luck'] = function () {
    var G = xs('luck'), T = S.luck, C = E.LUCK, lv = G.ph === 'ready' ? Math.min(G.lvl || 0, C.levels.length - 1) : G.lv, L = C.levels[lv], K = S.cl[L.c], seed = seedFor('luck', G.play), U = G.U || E.luckNew(), nx, his = U.who === 2, r = G.r;
    function card(c, big) { if (typeof c === 'string') return '<span class="cf-lc ' + c + (big ? ' see' : '') + '"><b>' + T[c + 'E'] + '</b><em class="words">' + esc(T[c]) + '</em></span>'; return '<span class="cf-lc' + (big ? ' see' : '') + '"><b>' + K.e[c[0]] + '</b><em class="words">' + esc(K.f[c[0]]) + '</em><strong>' + esc(f(T.pts, { n: c[1] })) + '</strong></span>'; }
    function flip() { var was = U.pot, x = E.luckFlip(U, seed, lv); if (x === 'crash') { G.r = { k: his ? U.last === 'called' ? 'called' : U.last === 'dcrash' ? 'dcrash' : 'hcrash' : 'crash', n: was }; G.ph = 'rv'; snd(his ? 'ding' : 'thud'); } else snd(x === 'bug' ? 'buzz' : x === 'part' ? 'tick' : 'ding'); }
    function bank() { G.r = { k: his ? 'hbank' : 'bank', n: U.pot }; E.luckBank(U); if (E.luckOver(U, lv)) return lvFinish('luck', G, U.me >= L.goal); G.ph = 'rv'; snd(his ? 'buzz' : 'ding'); }
    function glint() { if (E.luckGlint(U, lv) === 'bank') { if (!G.dr && E.luckDareNow(U)) { G.dr = 1; return; } G.dr = 0; bank(); } else flip(); }
    function pass() { G.dr = 0; if (E.luckOver(U, lv)) return lvFinish('luck', G, U.me >= L.goal); E.luckPass(U); G.ph = 'play'; snd('on'); }
    var acts = { start: function () { G.lv = lv; G.U = E.luckNew(); G.ph = 'play'; snd('on'); }, flip: function () { if (G.ph === 'play' && !his) flip(); }, bank: function () { if (G.ph === 'play' && !his && U.pot) bank(); }, ask: function () { if (G.ph === 'play' && !his) { E.luckAsk(U); snd('toggle'); } },
      call: function () { if (his && G.ph === 'play' && !G.dr && E.luckCall(U)) snd('on'); },
      dare: function () { if (his && G.dr && E.luckDare(U)) { G.dr = 0; snd('on'); G.dd = 1; } },
      tick: function () { if (!FAST) return; if (G.ph === 'rv') pass(); else if (his) glint(); }, back: back };
    if (G.ph === 'ready') return lvReady('luck', G, T, acts, [lab(T.askT), lab(T.callT), lab(f(T.goal, { n: L.goal }), 'goal')]);
    if (G.ph === 'end') return lvEnd('luck', G, T, [lab(f(T.me, { n: U.me }), 'me'), lab(f(T.co, { n: U.co }), 'co')], G.w ? T.win : T.lose);
    if (G.ph === 'rv') hold('luckr' + G.play + '-' + U.n, 1.7, pass); else if (his) { hold('luckh' + G.play + '-' + U.n + (G.dr ? 'd' : '') + (U.dd ? 'x' : '') + (U.cl === 1 ? 'c' : ''), G.dr ? 4 : U.dd || U.cl === 1 ? 1.5 : U.cl || !U.pot ? C.beat : C.think, U.dd ? function () { flip(); U.dd = 0; } : glint); }
    nx = his && G.dr && G.ph !== 'rv' ? 'dare' : his && G.ph !== 'rv' && E.luckCallNow(U) ? 'call' : his || G.ph === 'rv' ? '' : E.luckNext(U, seed, lv);
    var hk = G.ph === 'rv' ? 'rv' : nx === 'dare' ? 'dare' : nx === 'call' ? 'call' : his ? U.cl ? 'hisd' : 'his' : nx === 'flip' && U.see ? 'safe' : nx, cards = U.up.slice(-9).map(function (c) { return card(c); }).join('');
    MISS = !his && G.ph === 'play' && U.pot && nx !== 'bank' ? sel('bank') : null;
    return { chip: 5, job: G.ph === 'rv' ? T.job.rv : nx === 'dare' ? T.job.dare : his ? U.cl ? T.job.hisd : T.job.his : T.job.play, help: T.help[hk], state: hk, spot: nx ? sel(nx) : '.cf-luck', spotTag: nx ? S.tagPress : S.tagLook, cls: 'cf-wide',
      stage: '<div class="cf-top">' + lab(f(T.me, { n: U.me }), 'me') + lab(f(T.co, { n: U.co }), 'co') + lab(f(T.to, { n: L.goal })) + (G.ph === 'rv' ? holdBar() + lab(f(T.rv[r.k], { n: r.n }), 'fb ' + (r.k === 'bank' || r.k === 'hcrash' || r.k === 'dcrash' || r.k === 'called' ? 'ok' : 'no')) : his ? holdBar() + lab(nx === 'dare' ? T.dareQ : U.dd ? T.dared : U.cl === 1 ? T.calling : U.wc === U.n && U.cl ? T.wrongCall : T.hisTurn, 'co') : lab(T.myTurn, 'me')) + '</div>' +
        '<div class="cf-luck' + (his ? ' co' : '') + (G.ph === 'rv' && /crash/.test(r.k) ? ' crash' : '') + '"><div class="cf-lrow">' + (cards || '<span class="cf-lc none"></span>') + (U.see ? '<span class="cf-lnext"><small class="words">' + esc(T.next) + '</small>' + card(E.luckCard(seed, lv, U.n), 1) + '</span>' : '') + '</div></div>' +
        '<div class="cf-lbar"><span class="cf-pot solid">' + esc(f(T.pot, { n: U.pot })) + '</span><span class="cf-pat solid">' + esc(T.bugs) + '<i' + (U.bg > 0 ? ' class="on"' : '') + '></i><i' + (U.bg > 1 ? ' class="on"' : '') + '></i></span>' +
        (his && G.ph !== 'rv' ? btn('call', T.call, 0, nx !== 'dare', null, !!(G.dr || U.cl || U.dd || !U.pot)) + btn('dare', f(T.dare, { n: U.dare }), 0, nx === 'dare', null, nx !== 'dare') + '</div>' : btn('flip', T.flip, 0, 1, null, his || G.ph === 'rv') + btn('bank', T.bank, 1, 0, null, his || G.ph === 'rv' || !U.pot) + btn('ask', f(T.ask, { n: U.ask }), 1, 0, null, his || G.ph === 'rv' || !U.ask || !!U.see) + '</div>'),
      acts: acts, auto: function () { return [nx ? sel(nx) : sel('tick')]; } };
  };

  /* THE LONG LINE: steer a line of users round the hall. Drawn on a canvas, so it glides. */
  var KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  SCREENS['x-line'] = function () {
    var G = xs('line'), T = S.line, C = E.LINE, lv = G.ph === 'ready' ? Math.min(G.lvl || 0, C.levels.length - 1) : G.lv, L = C.levels[lv], K = S.cl[L.c], seed = seedFor('line', G.play), D = G.D || E.lineNew(seed, lv), want, keep;
    function turn(d) { if (G.ph === 'play' && E.lineTurn(D, d)) snd('tick'); }
    function step(dt) { var ev = E.lineStep(D, seed, lv, dt); ev.forEach(function (x) { if (x !== 'step') snd({ join: 'ding', swap: 'on', wrong: 'buzz', crash: 'thud', gcrash: 'fanfare', gvan: 'fanfare', van: 'thud', star: 'fanfare', his: 'tick' }[x]); }); if (E.lineOver(D)) { lvFinish('line', G, E.lineWin(D)); return 1; } return ev.some(function (x) { return x !== 'step' && x !== 'his'; }) || (ev.length && (D.d === E.lineNext(D)) !== keep); }
    function paint() {
      setBar('cf-clk', C.secs - D.t, C.secs); setTxt('cf-lme', f(T.me, { n: D.m.length })); setTxt('cf-lco', f(T.co, { n: D.o.length }));
      var c = $('cf-cv'); if (!c) return; if ($('cf-goal')) $('cf-goal').style.cssText = goalAt(); var g = c.getContext('2d'), R = c.getBoundingClientRect(), q = window.devicePixelRatio || 1, W = R.width, H = R.height, w = W / C.w, h = H / C.h, k = Math.min(w, h), z = Math.min(1, D.a / L.step), cs = getComputedStyle(document.documentElement), i;
      if (c.width !== Math.round(W * q)) { c.width = Math.round(W * q); c.height = Math.round(H * q); } g.setTransform(q, 0, 0, q, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
      for (i = 0; i < C.w * C.h; i++) { g.fillStyle = (i + Math.floor(i / C.w)) % 2 ? '#EFE6D3' : '#F8F1E2'; g.fillRect((i % C.w) * w, Math.floor(i / C.w) * h, w + 1, h + 1); }
      function em(t, x, y, s) { g.font = s + 'px sans-serif'; g.fillStyle = '#000'; g.fillText(t, (x + 0.5) * w, (y + 0.5) * h + s * 0.06); }
      D.w.forEach(function (p) { g.fillStyle = '#C96A3A'; g.fillRect(p[0] * w + 1, p[1] * h + 1, w - 2, h - 2); em('🏪', p[0], p[1], k * 0.72); });
      D.p.forEach(function (p) { var on = p[2] === D.need; g.beginPath(); g.arc((p[0] + 0.5) * w, (p[1] + 0.5) * h, k * 0.47, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = on ? 3 : 1.5; g.strokeStyle = on ? '#1D2433' : '#B9AF9A'; g.stroke(); em(K.e[p[2]], p[0], p[1], k * 0.56); });
      if (D.st) { g.beginPath(); g.arc((D.st[0] + 0.5) * w, (D.st[1] + 0.5) * h, k * (0.55 + 0.07 * Math.sin(D.t * 8)), 0, 7); g.fillStyle = '#BFE8FF'; g.fill(); em('❄️', D.st[0], D.st[1], k * 0.72); }
      if (D.v) { g.fillStyle = 'rgba(200,64,42,.16)'; g.fillRect(0, D.v[1] * h, W, h); [0, 1].forEach(function (i3) { g.fillStyle = '#C8402A'; g.fillRect((D.v[0] + i3) * w, D.v[1] * h + 2, w, h - 4); }); em('🛒', D.v[0] + 0.5, D.v[1], k * 0.85); }
      function snake(a, d, col, o) { a.forEach(function (p, i2) { var n = i2 ? a[i2 - 1] : null, dx = 0, dy = 0; if (n) { dx = n[0] - p[0]; dy = n[1] - p[1]; } else { dx = { left: -1, right: 1 }[d] || 0; dy = { up: -1, down: 1 }[d] || 0; } if (Math.abs(dx) > 1) dx = -Math.sign(dx); if (Math.abs(dy) > 1) dy = -Math.sign(dy); var x = p[0] + dx * z - dx, y = p[1] + dy * z - dy; if (i2 === 0) { x = p[0] - dx * (1 - z); y = p[1] - dy * (1 - z); } g.beginPath(); g.arc((x + 0.5) * w, (y + 0.5) * h, k * (i2 ? 0.44 : 0.5), 0, 7); g.fillStyle = col; g.globalAlpha = o ? 0.5 : 1; g.fill(); g.globalAlpha = 1; em(i2 ? S.m.face[(i2 * 3) % NM] : S.m.face[0], x, y, k * (i2 ? 0.56 : 0.66)); }); }
      snake(D.o, D.e, cs.getPropertyValue('--mag') || '#C2185B', D.y || D.fz); snake(D.m, D.d, cs.getPropertyValue('--teal') || '#00897B', D.z);
    }
    function goalAt() { var p = E.lineGoal(D); return 'left:' + ((p[0] + 0.5) / C.w * 100).toFixed(2) + '%;top:' + ((p[1] + 0.5) / C.h * 100).toFixed(2) + '%'; }
    var acts = { start: function () { G.lv = lv; G.D = E.lineNew(seed, lv); G.ph = 'play'; snd('on'); }, turn: function (d) { turn(d); if (FAST) for (var i = 0; i < 5 && G.ph === 'play'; i++) step(0.1); }, tick: function () { if (!FAST || G.ph !== 'play') return; for (var i = 0; i < 40 && G.ph === 'play'; i++) { step(0.1); if (G.ph === 'play' && i < 38) E.lineTurn(D, E.lineNext(D)); } }, back: back };
    if (G.ph === 'ready') return lvReady('line', G, T, acts, [lab(f(T.goal, { n: C.secs }), 'goal'), lab(T.cut)]);
    if (G.ph === 'play') {
      KEYF = function (k) { if (!KEYS[k]) return false; turn(KEYS[k]); return true; }; window.CFBOT = function () { turn(E.lineNext(D)); }; want = E.lineNext(D); keep = D.d === want;
      clock('line' + G.play, function (dt) { if (step(dt / 1000)) soon(); else paint(); });
      return { chip: 5, job: T.job.play, help: keep ? (E.lineLevel(D) ? T.help.near : T.help.keep) : T.help.play, state: 'play' + (keep ? (E.lineLevel(D) ? 'near' : 'keep') : 'turn'), spot: keep ? '#cf-goal' : sel('turn', want), spotTag: keep ? S.tagLook : S.tagPress, cls: 'cf-wide',
        stage: '<div class="cf-top">' + lab(f(T.me, { n: D.m.length }), 'me', 'cf-lme') + lab(f(T.co, { n: D.o.length }), 'co', 'cf-lco') + bar('cf-clk', FAST ? 'tick' : null) + (T.fb[D.last] ? lab(T.fb[D.last], 'fb ' + (/wrong|^crash|^van/.test(D.last) ? 'no' : 'ok')) : '') + '</div>' +
          '<div class="cf-hallw"><div class="cf-hallb"><canvas id="cf-cv" class="hall"></canvas><i class="cf-goalw"><i id="cf-goal" style="' + goalAt() + '"></i></i></div><div class="cf-hside"><div class="cf-need"><small class="words">' + esc(T.card) + '</small><b>' + K.e[D.need] + '</b><em class="words">' + esc(K.f[D.need]) + '</em></div><div class="cf-pad">' +
          ['up', 'left', 'right', 'down'].map(function (d) { return '<button class="cf-arr cf-a' + d + (D.d === d ? ' on' : '') + '" data-act="turn" data-arg="' + d + '" aria-label="' + esc(T[d]) + '">' + { up: '▲', left: '◀', right: '▶', down: '▼' }[d] + '</button>'; }).join('') + '</div><small class="words">' + esc(T.keys) + '</small></div></div>',
        acts: acts, after: paint, auto: function () { return [keep ? sel('tick') : this.spot]; } };
    }
    return lvEnd('line', G, T, [lab(f(T.me, { n: D.m.length }), 'me'), lab(f(T.co, { n: D.o.length }), 'co')], G.w ? T.win : T.lose);
  };

  /* ---------- start-up: steps, jump, the wrong-first pupil, fit ---------- */
  var STEPS = MAIN.filter(function (k) { return k !== 'hook' && k !== 'about'; });
  function stepKey() { return has(MAIN, st.scr) ? st.scr : ''; }
  function live1(q) { var b = document.querySelector('#stage ' + q); return b && !b.disabled ? b : null; }
  function jump(s, key) { if (has(MAIN, key)) { s.scr = key; s.shown = 0; } }
  /* one honest mistake on each kind of screen, made once */
  function wrong() {
    var s = st.scr, c = Shell.cur() || {}, state = String(c.state || ''), g = s === 'hook' ? 'grab' : s.replace(/^x-/, ''), q;
    if (MISS && live1(MISS) && once(s + 'm')) return [MISS];
    if (g === 'grab' && /^play/.test(state) && (q = [].slice.call(document.querySelectorAll('#stage .cf-note.up')).filter(function (b) { return E.FAD.some(function (k) { return S.hook.note[k] === b.textContent; }); })[0]) && q.id && once(s + 'g')) return ['#' + q.id];
    if (g === 'lots' && state === 'bidStay' && live1(sel('drop')) && once(s + 'd')) return [sel('drop')];
    if (g === 'hold' && /^play\d(give|build)P/.test(state)) { q = [].slice.call(document.querySelectorAll('#stage [data-act="note"]')).filter(function (b) { return E.raceKind(st.hd.R.d[+b.getAttribute('data-arg')]) === 'junk'; })[0]; }
    if (g === 'door' && /pick$/.test(state) && (q = [].slice.call(document.querySelectorAll('#stage .cf-tool[data-act="tool"]')).filter(function (b) { return !b.classList.contains('spot') && sel('tool', b.getAttribute('data-arg')) !== c.spot; })[0]) && once(s + 't')) return [sel('tool', q.getAttribute('data-arg'))];
    if (g === 'pitch' && /^play\dwho$/.test(state) && live1(sel('tile', 'studio')) && once(s + 'p')) return [sel('tile', 'studio')];
    if ((g === 'week' || g === 'rush') && c.spot === sel('no') && live1(sel('yes')) && once(s + 'y')) return [sel('yes')];
    return null;
  }
  function fit(over) {
    var b = document.body, m = document.getElementById('stage'), was = Z + b.className + m.style.marginTop, r, z; b.classList.remove('cf-s', 'cf-xs'); m.style.zoom = ''; m.style.marginTop = ''; Z = 1;
    m.querySelectorAll('*').forEach(function (e) { if (e.closest('button') || e.classList.contains('solid')) return; for (var c = e.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { e.classList.add('solid'); return; } });
    if (over()) { b.classList.add('cf-s'); if (over()) b.classList.add('cf-xs'); }
    else if (CSS.supports && CSS.supports('zoom', '1.2')) {
      r = m.getBoundingClientRect(); z = Math.floor(Math.min(1.5, innerWidth / r.width, (innerHeight - r.top - 8) / r.height) * 20) / 20;
      if (z >= 1.1) { m.style.zoom = z; Z = z; if (over()) { m.style.zoom = ''; Z = 1; } }
      z = innerHeight - r.top - r.height * Z;
      if (z > 90) { m.style.marginTop = Math.round(z / 3 / Z) + 'px'; if (over()) m.style.marginTop = ''; }
    }
    if (Z + b.className + m.style.marginTop !== was && AFT) { try { AFT(); } catch (e) {} }
  }
  Object.keys(SCREENS).forEach(function (k) { var fn = SCREENS[k]; SCREENS[k] = function () { var o = fn.apply(this, arguments); AFT = (o && o.after) || null; if (!WANT) stop(); return o; }; });
  Shell.start({ name: 'j3-10', key: 'j3l10-', S: S, first: 'hook', firstScreens: ['hook', 'about'], quiet: ['hook', 'about', 'lots'], menu: 'x-menu', screens: SCREENS, pic: function () { return ''; },
    fresh: function () { return freshMain(); }, isMain: function (s) { return has(MAIN, s); }, isExtra: function (s) { return /^x-/.test(s); }, busy: function () { return false; }, fit: fit,
    before: function () { WANT = 0; MISS = null; KEYF = null; AIM = null; window.CFBOT = null; }, noIdle: function () { return !!RT.key; }, onHelp: function () { },
    onLoad: function (s) { var F0 = freshMain(), m; Object.keys(F0).forEach(function (k) { if (s[k] == null) s[k] = F0[k]; }); m = /at_([a-z]+)/.exec(Shell.FLAG); if (m) jump(s, m[1]); if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu'; },
    onLeave: function () { stop(); },
    /* the saved copy: a finished game keeps its scores and discs, not its board. If she left many games halfway, those boards go too, so the copy stays small. The game she is in is kept whole. */
    pack: function (o) { var x = o.x || {}, ids = Object.keys(x).filter(function (k) { return o.scr !== 'x-' + k; }); ids.forEach(function (k) { if (x[k].fin) renew(x[k], BASE[k]); });
      ids.sort(function (a, b) { return JSON.stringify(x[b]).length - JSON.stringify(x[a]).length; }).forEach(function (k) { if (JSON.stringify(o).length > 5600) renew(x[k], BASE[k]); }); return o; },
    info: function () { return { step: stepKey(), x: st.x, rush: st.rush, stories: st.stories }; } });
  window.Lesson = { steps: STEPS, firstScreens: ['hook', 'about'], extras: X.tiles.map(function (t) { return t.id; }), mid: 'pitch', plan: P, wrong: wrong,
    lateAt: function (i) { return i.scr === 'week'; }, place: function () { return JSON.stringify([st.scr, st.res, st.rush, st.stories, st.hk, st.lt, st.hd, st.pt, st.wk, st.x]); } };
})();
