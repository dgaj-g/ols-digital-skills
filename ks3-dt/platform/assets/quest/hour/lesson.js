/* Query Quest · J2 L9 · every screen. No judgement lives here: QuestEngine decides, STRINGS speaks. */
(function () {
  'use strict';
  var S = window.STRINGS, E = window.QuestEngine, X = S.x, P = E.plan(Shell.who), FAST = Shell.FAST, PP = E.people();
  var MAIN = ['hook', 'about', 'mega', 'dry', 'tent', 'lan', 'out'];
  var OPK = { '=': 'eq', '>': 'gt', '<': 'lt', BETWEEN: 'btw' };
  function has(a, x) { return a.indexOf(x) >= 0; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function say(t, cls) { return '<p class="say' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function big(t, cls) { return '<p class="big' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function kick(t) { return '<div class="kicker">' + esc(t) + '</div>'; }
  function row(h, cls) { return '<div class="row' + (cls ? ' ' + cls : '') + '">' + h + '</div>'; }
  function lab(t, cls, id) { return '<span class="qq-lab solid' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + esc(t) + '</span>'; }
  function bar(id, act) { return '<div class="qq-clock"' + (act ? ' data-act="' + act + '"' : '') + ' id="' + id + 'w"><i id="' + id + '"></i></div>'; }
  function clickB(b) { return f(S.clickB, { b: b }).replace('!.', '!'); }
  function tagOf(g) { var m = /^(Click .{1,14}?)\.?$/.exec(g.help[0]); return m ? m[1] : S.tagPress; }   /* the label may have to sit beside another button: it names the one it means */
  function sel(act, arg) { return '[data-act="' + act + '"]' + (arg != null ? '[data-arg="' + arg + '"]' : ''); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function secs(n) { return Math.max(0, Math.ceil(n)); }

  /* ---------- clocks: one loop at a time; it stops by itself when a screen stops asking for it ---------- */
  var RT = { key: null, id: 0, step: null, t: 0 }, WANT = 0, WR = {}, Z = 1, AFT = null;
  function clock(key, step) { WANT = 1; if (FAST) return; RT.step = step; if (RT.key === key) return; RT.key = key; RT.t = 0; var id = ++RT.id, last = performance.now();
    (function loop(now) { if (id !== RT.id) return; var dt = Math.min(100, now - last); last = now; if (Shell.live()) RT.step(dt * Shell.SPEED); requestAnimationFrame(loop); })(last); }
  function stop() { RT.key = null; RT.id++; }
  function once(k) { if (WR[k]) return false; WR[k] = 1; return true; }
  function redraw() { Shell.save(); Shell.render(); }
  /* a pause that ends by itself: the bar fills, then done() runs. In a fast walk the bar is clicked instead. */
  function hold(key, s, done) { clock(key, function (dt) { RT.t += dt; var b = $('qq-hold'); if (b) b.style.width = Math.min(100, RT.t / (s * 10)) + '%'; if (RT.t >= s * 1000) { stop(); done(); redraw(); } }); }
  function holdBar() { return '<div class="qq-holdw"' + (FAST ? ' data-act="tick"' : '') + '><i id="qq-hold"></i></div>'; }
  function setBar(id, left, of) { var b = $(id); if (b) { b.style.width = Math.max(0, Math.min(100, 100 * left / of)) + '%'; b.parentNode.classList.toggle('low', left <= of / 4); } }
  function setTxt(id, t) { var e = $(id); if (e && e.textContent !== t) e.textContent = t; }

  /* ---------- tickets ---------- */
  function tk(p, cls, act) { var t = act ? 'button' : 'div';
    return '<' + t + ' class="qq-tk qq-d-' + p.day + (p.camp === 'yes' ? ' qq-camp' : '') + (cls ? ' ' + cls : '') + '" id="qq-t' + p.id + '"' + (act ? ' data-act="' + act + '" data-arg="' + p.id + '"' : '') + '><b>' + esc(S.tk[p.day]) + '</b><i>' + p.age + '</i><em>' + esc(S.tk[p.act]) + '</em></' + t + '>'; }
  function field(fn, cls) { return '<div class="qq-field solid words' + (cls ? ' ' + cls : '') + '" id="qq-field">' + PP.map(function (p) { var o = (fn && fn(p)) || {}; return tk(p, o.c, o.a); }).join('') + '</div>'; }
  function bigTk(p, cls, act, arg) { var t = act ? 'button' : 'div';
    return '<' + t + ' class="qq-bt qq-d-' + p.day + (cls ? ' ' + cls : '') + '"' + (act ? ' data-act="' + act + '" data-arg="' + arg + '"' : '') + '><b>' + esc(S.v[p.day]) + '</b><i>' + esc(S.f.age) + ' ' + p.age + '</i><em>' + esc(S.v[p.act]) + '</em><u>' + esc(p.camp === 'yes' ? S.tk.camp : S.tk.home) + '</u></' + t + '>'; }
  function keyLine() { return '<div class="qq-key solid">' + esc(S.key) + '<br>' + esc(S.key2) + '</div>'; }

  /* ---------- a query, drawn as signs on a board ---------- */
  function vL(fd, v) { return fd === 'age' ? String(v) : S.v[v]; }
  function w(t) { return '<b class="qq-w">' + esc(t) + '</b>'; }
  function sg(k) { var h = k.not ? w(S.b.not) + ' ' : '';
    if (!k.f) return h + '…';
    h += esc(S.f[k.f]);
    if (!k.op) return h + ' …';
    if (k.op === 'BETWEEN') return h + ' ' + w(S.b.btw) + ' ' + (k.v == null ? '…' : k.v + ' ' + esc(S.b.to) + ' ' + (k.v2 == null ? '…' : k.v2));
    return h + ' ' + esc(k.op) + ' ' + (k.v == null ? '…' : esc(vL(k.f, k.v))); }
  function sgT(k) { return sg(k).replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&'); }
  function jn(j) { return '<b class="qq-j qq-j' + j + '">' + esc(S.b[j]) + '</b>'; }
  function qH(q) { return q.map(function (r) { var x = r.map(function (k) { return '<span class="qq-sg' + (k.cur ? ' qq-cur' : '') + '">' + sg(k) + '</span>'; }).join(jn('or'));
    return r.length > 1 && q.length > 1 ? '<span class="qq-br">(</span>' + x + '<span class="qq-br">)</span>' : x; }).join(jn('and')); }
  function qT(q) { return q.map(function (r) { var x = r.map(sgT).join(' ' + S.b.or + ' '); return r.length > 1 && q.length > 1 ? '(' + x + ')' : x; }).join(' ' + S.b.and + ' '); }
  function board(q, cls, id) { return '<div class="qq-sign solid' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + qH(q) + '</div>'; }
  /* the builder's board: what is built, plus the part she is in the middle of, in the place it will land */
  function bBoard(B) { var q = clone(B.q), pend = B.cur ? clone(B.cur) : (B.join ? {} : null);
    if (pend) { pend.cur = 1; if (B.join === 'or' && q.length) q[q.length - 1].push(pend); else q.push([pend]); }
    return '<div class="qq-sign qq-mine solid" id="qq-q">' + (q.length ? qH(q) : '<span class="qq-empty">' + esc(S.b.empty) + '</span>') + '</div>'; }
  function pb(arg, label, cls) { return '<button data-act="b" data-arg="' + arg + '" class="qq-pb' + (cls ? ' ' + cls : '') + '">' + esc(label) + '</button>'; }
  function pal(B, fire) { var ph = E.bPhase(B), k = B.cur, h = '<span class="qq-ask solid">' + esc(S.b.pick[fire && ph === 'done' ? 'fire' : ph]) + '</span>';
    if (ph === 'field') h += pb('not', S.b.not, 'qq-kw' + (k && k.not ? ' on' : '')) + E.ORDER.map(function (x) { return pb('f:' + x, S.f[x]); }).join('');
    else if (ph === 'op') h += E.FIELDS[k.f].ops.map(function (o) { return pb('op:' + o, S.b[OPK[o]], o === 'BETWEEN' ? 'qq-kw' : ''); }).join('');
    else if (ph === 'done') h += pb('and', S.b.plusAnd, 'qq-kw') + pb('or', S.b.plusOr, 'qq-kw');
    else h += E.bVals(B).map(function (v) { return pb('v:' + v, vL(k.f, v), 'qq-v'); }).join('');
    return '<div class="qq-pal">' + h + '</div>'; }
  function tools(B, act, label) { var none = !B.q.length && !B.cur && !B.join;
    return '<div class="qq-tools">' + btn(act, label, 0, 1, null, !E.bReady(B)) + '<button data-act="b" data-arg="undo" class="ghost sm"' + (none ? ' disabled' : '') + '>' + esc(S.b.undo) + '</button><button data-act="b" data-arg="clear" class="ghost sm"' + (none ? ' disabled' : '') + '>' + esc(S.b.clear) + '</button></div>'; }
  function bDo(pack, a) { var p = String(a).split(':'); return E.bPack(E.bStep(E.bOpen(pack), p[0], p[1])); }
  /* what help rings next on the builder, aimed at target T in the order she has started */
  /* the part she is about to start, said in the order's own words */
  function fWhy(H, q, B, fk) { var k = [].concat.apply([], q)[E.size(B.q)]; return H.own || !H.fAge ? f(H.f, { f: S.f[fk] }) : fk === 'age' ? H.fAge : fk === 'camp' ? H.fCamp : f(k && k.not ? H.fNot : H.f, { v: S.v[k && k.f === fk ? k.v : ''] || S.f[fk] }); }
  function own(t) { var o = {}, k; for (k in S.bh) o[k] = S.bh[k]; o.f = t || S.bh.fOwn; o.v = o.vCamp = S.bh.vOwn; o.own = 1; return o; }
  function kTxt(k) { return (k.not ? S.b.not + ' ' : '') + S.f[k.f] + ' ' + (k.op === 'BETWEEN' ? S.b.btw + ' ' + k.v + ' ' + S.b.to + ' ' + k.v2 : k.op + ' ' + vL(k.f, k.v)); }
  /* the part of a query that decided it for this ticket: what matched, or the first part that did not */
  function whyQ(q, tk) { var miss = q.filter(function (r) { return !r.some(function (k) { return E.match(k, tk); }); })[0];
    return miss ? miss.map(kTxt).join(' ' + S.b.or + ' ') : q.map(function (r) { return kTxt(r.filter(function (k) { return E.match(k, tk); })[0]); }).join(' ' + S.b.and + ' '); }
  function ruleQ(q) { var L = S.dry.rule, or = q.some(function (r) { return r.length > 1; }); return or && q.length > 1 ? L.br : [].concat.apply([], q).some(function (k) { return k.not; }) ? L.not : or ? L.or : q.length > 1 ? L.and : ''; }
  function guideTo(B, T, act, label, whyRun, H, X) { var n = E.bNext(B, E.bAim(B, T), PP), p = n.split(':'), l, why; H = H || S.bh;
    if (n === 'run') return { n: n, spot: sel(act), help: [clickB(label), whyRun || H.run] };
    if (n === 'undo') { l = S.b.undo; why = H.undo; }
    else if (n === 'and' || n === 'or') { l = n === 'and' ? S.b.plusAnd : S.b.plusOr; why = H[n]; }
    else if (n === 'not') { l = S.b.not; why = H.not; }
    else if (p[0] === 'f') { l = S.f[p[1]]; why = fWhy(H, E.bAim(B, T), B, p[1]); }
    else if (p[0] === 'op') { l = S.b[OPK[p[1]]]; why = H[OPK[p[1]]]; }
    else { l = vL(B.cur.f, B.cur.f === 'age' ? p[1] : p[1]); why = E.bPhase(B) === 'v2' ? H.v2 : f(B.cur.f === 'camp' && H.vCamp || H.v, { v: l, m: X ? X.m : '', n: X ? X.n : '' }); }
    return { n: n, spot: sel('b', n), help: [clickB(l), why] }; }

  /* ---------- shared bits ---------- */
  function cardPips(n) { var h = '', i; if (n == null) n = sum(st.sh); for (i = 0; i < E.DUEL.tokens; i++) h += '<i class="qq-card' + (i < n ? ' on' : '') + '"></i>'; return h; }
  function cards(n) { return '<span class="qq-cards solid">' + esc(S.cards) + cardPips(n) + '</span>'; }
  function askBadge(tail) { return '<span class="qq-askb solid">' + esc(S.ask) + '</span>' + (tail || cards()); }
  function band(h, o, tail) { return '<div class="qq-band"><i class="words"></i>' + h + (o && !o.x ? '<span class="qq-gap"></span>' + askBadge(tail) : '') + '</div>'; }
  function two(a, b, cls) { return '<div class="qq-two' + (cls ? ' ' + cls : '') + '"><div class="qq-l">' + a + '</div><div class="qq-r">' + b + '</div></div>'; }
  function lives(n, of) { var h = '', i; for (i = 0; i < of; i++) h += '<i class="qq-life' + (i < n ? ' on' : '') + '"></i>'; return '<span class="qq-lives solid">' + esc(S.g.lives) + h + '</span>'; }
  function seedFor(what, play) { return E.seedOf(Shell.who, what, play || 0); }

  /* ---------- what is saved: small, and only what she did ---------- */
  function hk0() { return { ph: 'ready', got: [], t: 0, bad: -1, play: 0, best: 0 }; }
  function rc0() { return { ph: 'ready', i: 0, sc: [], b: '', t: 0, fb: null, play: 0, best: 0 }; }
  function dr0() { return { ph: 'ready', i: 0, tk: clone(E.DRY.start), tk0: clone(E.DRY.start), lives: E.DRY.lives, pts: 0, t: 0, last: null, ck: null, play: 0, best: 0 }; }
  function tn0() { return { ph: 'ready', round: 0, log: [], w: [0, 0], top: 0, play: 0, best: 0 }; }
  function ln0() { return { ph: 'ready', log: [], b: '', pick: -1, arm: 0, t: 0, seen: 0, play: 0, best: 0 }; }
  function qf0() { return { ph: 'ready', i: 0, pts: 0, streak: 0, lives: E.QUICK.lives, t: 0, last: null, play: 0, best: 0 }; }
  function freshMain() { return { sh: [0, 0, 0], res: {}, hk: hk0(), mg: rc0(), dr: dr0(), tn: tn0(), ln: ln0(), x: {} }; }
  /* a new go: everything starts again except what she has already earned */
  function renew(G, base, id) { var keep = { play: (G.play || 0) + 1, best: G.best || 0 }, k; if (G.won) keep.won = 1; if (G.fin || G.played) keep.played = 1;
    if (id && E.discs(id, G) >= E.DISCN) { keep.st = G.st || 0; keep.lv = Math.min(STAR.n, keep.st + 1); } for (k in G) delete G[k]; base = base(); for (k in base) G[k] = base[k]; for (k in keep) G[k] = keep[k]; return G; }
  /* stars: once she holds a game's three discs, each win there earns the next of five stars. Every star gives her less time. */
  var STAR = { n: 5, pace: [0.85, 0.75, 0.67, 0.6, 0.53], least: 4, turn: { bigtop: [14, 12, 10, 8, 7], lantern: [25, 21, 18, 15, 13] } };
  function paced(G, s) { return G.lv ? Math.min(s, Math.max(STAR.least, Math.round(s * STAR.pace[G.lv - 1]))) : s; }
  function starUp(G, win) { G.sn = 0; if (win && G.lv > (G.st || 0)) { G.st = G.lv; G.sn = 1; } }
  function stars(id) { return (st.x[id] && st.x[id].st) || 0; }
  function back() { stop(); go('x-menu'); }
  var SCREENS = {};

  /* ---------- START: beat Cormac by hand, then watch one query do it in a click ---------- */
  SCREENS.hook = function () {
    var T = S.hook, G = st.hk, H = E.HOOK, day = E.hookDay(G.play), all = E.DAYN[day], seed = seedFor('hook', G.play), hands = E.hookHands(seed, day), ph = G.ph, n = G.got.length, c = E.hookCo(G.t, day), h, line,
      D = { day: S.v[day], d: S.tk[day], n: n, s: H.secs };
    function fl(a) { return a.map(function (x) { return f(x, D); }); }
    function end() { G.ph = 'res'; G.bad = -1; G.best = Math.max(G.best || 0, G.got.length); stop(); snd(G.got.length > E.hookCo(G.t, day) ? 'fanfare' : 'buzz'); }
    function left(t) { var s = secs(H.secs - t); return f(s === 1 ? T.left1 : T.left, { s: s }); }
    var acts = {
      start: function () { G.ph = 'play'; G.t = 0; G.got = []; G.bad = -1; snd('on'); },
      hit: function (a) { var id = +a; if (G.ph !== 'play') return;
        if (PP[id].day === day) { G.bad = -1; if (!has(G.got, id)) { G.got.push(id); snd('tick'); } } else { G.bad = id; snd('thud'); }
        if (FAST) G.t += H.step; if (G.got.length >= all || G.t >= H.secs) end(); },
      tick: function () { if (FAST && G.ph === 'play') { G.t = H.secs; end(); } },
      guess: function (a) { if (G.ph !== 'res') return; G.guess = +a; G.ph = 'run'; snd(+a === all ? 'fanfare' : 'on'); },
      again: function () { renew(G, hk0); G.ph = 'play'; snd('on'); },
      next: function () { go('about'); }
    };
    function fld(cls) { return field(function (p) { return { c: (has(G.got, p.id) ? 'me' : '') + (ph !== 'ready' && hands.indexOf(p.id) > -1 && hands.indexOf(p.id) < c ? ' co' : '') + (G.bad === p.id ? ' bad' : ''), a: ph === 'play' ? 'hit' : null }; }, cls); }
    if (ph === 'ready') return { chip: 0, job: f(T.job.ready, D), help: fl(T.help.ready), state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: two(fld('dim'), kick(T.kick) + say(T.say) + say(f(T.say2, D)) + keyLine() + row(btn('start', S.start, 0, 1))), acts: acts, auto: function () { return [sel('start')]; } };
    if (ph === 'play') {
      clock('hook' + G.play, function (dt) { G.t += dt / 1000; var k = E.hookCo(G.t, day); setBar('qq-clk', H.secs - G.t, H.secs); setTxt('qq-left', left(G.t));
        if (k !== RT.c) { RT.c = k; hands.slice(0, k).forEach(function (id) { var e = $('qq-t' + id); if (e) e.classList.add('co'); }); setTxt('qq-co', f(T.co, { n: k })); }
        if (G.t >= H.secs) { end(); redraw(); } });
      return { chip: 0, job: f(T.job.play, D), help: fl(G.bad >= 0 ? T.help.miss : T.help.play), state: 'play' + (G.bad >= 0 ? 'm' : ''), spot: '#qq-field', spotTag: S.tagLook, cls: 'qq-wide',
        stage: band(lab(f(T.you, { n: n }), 'qq-me') + lab(f(T.co, { n: c }), 'qq-co', 'qq-co') + (G.best ? lab(f(T.bestBy, { b: G.best }), 'qq-sc') : '') + lab(left(G.t), 'qq-time', 'qq-left') + bar('qq-clk', FAST ? 'tick' : null)) + fld('qq-live'),
        acts: acts, after: function () { setBar('qq-clk', H.secs - G.t, H.secs); }, auto: function () { var nx = PP.filter(function (p) { return p.day === day && !has(G.got, p.id); })[0]; return [nx ? '#qq-t' + nx.id : sel('tick')]; } };
    }
    line = n > c ? f(T.won, { n: n, c: c }) : n < c ? f(T.lost, { n: n, c: c }) : f(T.draw, { n: n });
    if (ph === 'res') return { chip: 0, job: f(T.job.res, D), help: fl(T.help.res), state: 'res', spot: '.qq-guess', spotTag: S.tagChoose,
      stage: two(fld(), say(line, 'new ' + (n > c ? 'qq-ok' : 'qq-no')) + say(T.miss, 'new') + board([[E.c('day', '=', day)]]) +
        row(E.hookGuess(seed, day).map(function (g) { return btn('guess', f(T.guessBtn, { n: g }), 0, 1, g); }).join(''), 'qq-guess') + row(lab(f(T.bestBy, { b: G.best || 0 }), 'qq-sc') + btn('again', T.again, 1))),
      acts: acts, auto: function () { return [sel('guess', all)]; } };
    h = field(function (p) { return { c: p.day === day ? 'lit pop' : 'out' }; });
    return { chip: 0, job: T.job.run, help: fl(T.help.run), state: 'run' + (G.guess === all ? 'y' : 'n'), spot: sel('next'), spotTag: S.tagPress,
      stage: two(h, big(f(T.ran, { all: all }), 'new') + say(G.guess === all ? T.called : f(T.off, { g: G.guess }), 'new ' + (G.guess === all ? 'qq-ok' : 'qq-no')) + board([[E.c('day', '=', day)]], 'ok') + say(T.idea, 'idea new') + row(btn('next', S.next, 0, 1))), acts: acts, auto: function () { return [sel('next')]; } };
  };

  SCREENS.about = function () { var T = S.about;
    return { chip: 0, job: T.job, help: T.help, state: 'about', spot: sel('next'), spotTag: S.tagPress,
      stage: '<div class="qq-about">' + kick(T.kick) + big(T.big) + say(f(T.say, { n: E.N })) + say(T.say2) + row(btn('next', T.btn, 0, 1)) + '</div>',
      acts: { next: function () { go('mega'); Shell.firstDone(); } }, auto: function () { return [sel('next')]; } }; };

  /* ---------- MEGAPHONE (and Crack his query, Fix it, Spotlight): build the query before the clock runs out ---------- */
  var OM = {};
  function order(mode, play, i) { var k = mode + '|' + play + '|' + i; return OM[k] || (OM[k] = E.raceOrder(mode, seedFor(mode, play), i)); }
  function orderP(G, mode, i) { var O = order(mode, G.play, i), c, k; if (!G.lv) return O; c = {}; for (k in O) c[k] = O[k]; c.secs = paced(G, O.secs); return c; }
  function fills(O) { var x = {}, k; for (k in O.f) x[k] = S.v[O.f[k]] || O.f[k]; return x; }
  function kzFills(O) { var x = fills(O); x[O.hide] = S.mega.lostWord; return x; }
  function litLine(q, n) { var L = S.race.lit, k = q[0][0], a;
    if (q.length > 1) { a = E.count([q[0]], PP); if (a > n) return f(L.and, { a: a, n: n }); }
    else if (q[0].length > 1) { a = E.count([[k]], PP); if (a < n) return f(L.or, { a: a, n: n }); }
    else if (k.not) return f(L.not, { a: E.N - n, n: n });
    else if (k.op === 'BETWEEN') return f(L.btw, { n: n });
    return f(L.one, { n: n }); }
  function megaScr(G, o) {
    var T = S[o.sec], R = E.RACE[o.mode], n = R.n, ph = G.ph, O = ph === 'ready' || ph === 'end' ? null : orderP(G, o.mode, G.i), B = E.bOpen(G.b), won = G.sc.filter(function (s) { return s > 0; }).length, g, h, top, fmask, acts, txt, KZ, HANDS = o.mode === 'mega' || o.mode === 'fix';
    function begin() { var O2 = order(o.mode, G.play, G.i); G.t = 0; G.fb = null; G.b = O2.pre ? E.bPack(E.bNew(O2.pre)) : ''; }
    function finish() { var w = E.raceWon(o.mode, G.sc), k = G.sc.filter(function (s) { return s > 0; }).length; G.ph = 'end'; G.fin = 1; G.tot = sum(G.sc); G.best = Math.max(G.best || 0, G.tot); if (w) G.won = 1; starUp(G, w);
      if (!o.x) { if (w) st.sh[0] = 1; st.res.mega = Math.max(st.res.mega || 0, k); } stop(); snd(w ? 'fanfare' : 'buzz'); }
    function nextOrder() { G.i++; if (G.i >= n) finish(); else { G.ph = 'play'; begin(); } }
    function lost() { G.sc.push(0); G.ph = 'lost'; G.fb = null; snd('buzz'); }
    acts = {
      start: function () { G.ph = 'play'; G.i = 0; G.sc = []; begin(); snd('on'); },
      b: function (a) { if (G.ph !== 'play') return; G.b = bDo(G.b, a); G.fb = null; snd('toggle'); if (FAST) { G.t += E.RACE.step; if (G.t >= O.secs) lost(); } },
      run: function () { var r; if (G.ph !== 'play' || !E.bReady(B)) return; r = E.raceRun(O, B.q, PP);
        if (r.ok) { G.sc.push(E.raceScore(O, G.t)); G.ph = 'lit'; G.lq = E.qStr(B.q); G.fb = null; snd('ding'); }
        else { G.fb = { k: r.kind, x: r.extra.length, m: r.miss.length, q: E.qStr(B.q) }; snd('thud'); if (R.pen) { G.t += R.pen; if (G.t >= O.secs) lost(); } } },
      tick: function () { if (!FAST) return; if (G.ph === 'play') { G.t = O.secs; lost(); } else if (G.ph === 'lit' || G.ph === 'lost') nextOrder(); },
      again: function () { renew(G, rc0, o.x); G.ph = 'play'; begin(); snd('on'); },
      next: function () { stop(); o.next(); }, back: back
    };
    if (ph === 'ready') return { chip: o.chip, job: S.g.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: band(kick(T.kick), o) + two(field(null, 'dim') + keyLine(), say(T.say) + row(lab(f(T.goal, { win: R.win, n: n }), 'qq-goal') + (o.x ? discPill(o.x) : lab(S.g.prize, 'qq-prize')) + (R.pen ? lab(f(T.pen, { n: R.pen }), 'qq-pen') : '')) + row(btn('start', S.start, 0, 1) + (o.x ? btn('back', X.back, 1) : ''))),
      acts: acts, auto: function () { return [sel('start')]; } };
    if (ph === 'end') { var w = E.raceWon(o.mode, G.sc);
      if (o.x) return { chip: o.chip, job: S.g.job.end, help: endHelp(o.x).help, state: 'end' + (w ? 'w' : 'l') + endHelp(o.x).k, spot: endHelp(o.x).spot, spotTag: S.tagPress,
        stage: band(kick(T.kick), o) + two(field(null, 'dim'), big(f(T.big, { w: won, n: n }), 'new ' + (w ? 'qq-ok' : 'qq-no')) + row(lab(f(S.g.score, { s: G.tot }), 'qq-sc') + lab(f(S.g.best, { b: G.best }), 'qq-sc')) + endRow(o.x)), acts: acts, auto: function () { return [sel('back')]; } };
      return { chip: o.chip, job: S.g.job.end, help: w ? T.help.won : T.help.lostEnd, state: 'end' + (w ? 'w' : 'l'), spot: sel(w ? 'next' : 'again'), spotTag: S.tagPress,
        stage: band(kick(T.kick), o) + two(field(null, 'dim'), big(f(T.big, { w: won, n: n }), 'new ' + (w ? 'qq-ok' : 'qq-no')) + say(w ? T.wonSay : f(T.lostSay, { win: R.win }), 'new') + row((w ? lab(S.g.card, 'qq-won') : '') + lab(f(S.g.score, { s: G.tot }), 'qq-sc') + lab(f(S.g.best, { b: G.best }), 'qq-sc')) + row(w ? btn('next', S.next, 0, 1) + btn('again', S.g.again, 1) : btn('again', S.g.again, 0, 1) + btn('next', S.g.on, 1))),
        acts: acts, auto: function () { return [sel(w ? 'next' : 'again')]; } }; }
    KZ = !!(O.hide && ph === 'play');
    txt = o.mode === 'crack' ? f(T.order, { n: O.n }) : o.mode === 'spot' ? T.order : f(S.race.orders[O.k], KZ ? kzFills(O) : fills(O));
    top = band('<p class="say qq-order' + (KZ ? ' qq-kz' : '') + '">' + esc(txt) + '</p>' + (KZ ? lab(f(S.mega.need, { n: O.n }), 'qq-need') : '') + lab(f(S.race.order, { i: G.i + 1, n: n }), 'qq-n') + lab(f(S.race.won, { w: won }), 'qq-me') + (HANDS ? lab(f(S.race.co, { c: E.raceCo(O, G.t), m: O.n }), 'qq-co', 'qq-co') : '') + (ph === 'play' ? bar('qq-clk', FAST ? 'tick' : null) : ''), o);
    if (ph === 'play') {
      g = guideTo(B, O.q, 'run', S.b.run, 0, T.f ? own(T.f) : 0); fmask = G.fb ? E.mask(E.qParse(G.fb.q)) : null;
      h = field(function (p) { var want = has(O.want, p.id), c = '';
        if (fmask) c = fmask[p.id] ? (want ? 'lit' : 'extra') : (want ? 'miss' : '');
        if (HANDS && O.hands.indexOf(p.id) < E.raceCo(O, G.t) && want) c += ' co';
        if (o.mode === 'crack' && want && !fmask) c += ' his';
        if (o.mode === 'spot' && p.id === O.who) c += ' star';
        return { c: c }; });
      clock(o.scr + 'p' + G.play + '.' + G.i, function (dt) { var k; G.t += dt / 1000; setBar('qq-clk', O.secs - G.t, O.secs);
        if (HANDS) { k = E.raceCo(O, G.t); if (k !== RT.c) { RT.c = k; O.hands.slice(0, k).forEach(function (id) { var e = $('qq-t' + id); if (e) e.classList.add('co'); }); setTxt('qq-co', f(S.race.co, { c: k, m: O.n })); } }
        if (G.t >= O.secs) { lost(); redraw(); } });
      return { chip: o.chip, job: KZ ? f(T.job.kz, { n: O.n }) : T.job.play, help: !KZ ? g.help : g.n === 'v:' + O.f[O.hide] ? [g.help[0], f(S.mega.help.kz[0], { n: O.n })] : g.help.concat(f(S.mega.help.kzOther, { n: O.n })),   /* the lost-word reason belongs only to the lost word */
        state: 'play' + G.i + '.' + g.n + (G.fb ? 'f' : ''), spot: g.spot, spotTag: tagOf(g),
        stage: top + two(h, bBoard(B) + (G.fb ? say(f(S.race.fb[o.mode === 'spot' && G.fb.m ? (G.fb.x ? 'star' : 'starNone') : G.fb.k], { x: G.fb.x, m: G.fb.m }), 'new qq-fb') + (R.pen ? lab(f(T.pen, { n: R.pen }), 'qq-pen') : '') : '') + pal(B) + tools(B, 'run', S.b.run)),
        acts: acts, after: function () { setBar('qq-clk', O.secs - G.t, O.secs); }, auto: function () { return [g.spot]; } };
    }
    hold(o.scr + 'h' + G.play + '.' + G.i, ph === 'lit' ? 1.7 : 2.8, nextOrder);
    h = field(function (p) { return { c: has(O.want, p.id) ? 'lit' + (ph === 'lit' ? ' pop' : '') : 'out' }; });
    g = ph === 'lit' ? E.qParse(G.lq) : O.q;
    return { chip: o.chip, job: ph === 'lit' ? S.g.job.hold : T.job.lost, help: T.help[ph], state: ph + G.i, spot: '#qq-say', spotTag: S.tagLook,
      stage: top + two(h, board(g, ph === 'lit' ? 'ok' : 'show') + '<p class="say new ' + (ph === 'lit' ? 'qq-ok' : 'qq-no') + '" id="qq-say">' + esc(o.mode === 'fix' ? S.fix.fault[O.fault] : ph === 'lit' ? litLine(g, O.n) : o.mode === 'mega' ? S.race.beaten : S.race.time) + '</p>' + (ph === 'lit' ? row(lab(f(S.g.plus, { s: G.sc[G.sc.length - 1] }), 'qq-plus')) : '') + holdBar()),
      acts: acts, auto: function () { return [sel('tick')]; } };
  }
  SCREENS.mega = function () { return megaScr(st.mg, { mode: 'mega', sec: 'mega', scr: 'mega', chip: 1, next: function () { go('dry'); } }); };
  ['crack', 'fix', 'spot'].forEach(function (id) { SCREENS['x-' + id] = function () { return megaScr(xs(id), { mode: id, sec: id, scr: 'x-' + id, chip: 5, x: id }); }; });

  /* ---------- STAY DRY (and Storm): the query is aimed at her. She changes her own ticket, then the cannon fires. ---------- */
  function dryScr(G, o) {
    var T = S.dry, T2 = o.storm ? S.storm : T, D = o.storm ? E.DRY.storm : E.DRY, seed = seedFor(o.storm ? 'storm' : 'dry', G.play), ph = G.ph, R, acts, fix, df, gold, kind, g, l, top;
    function round() { var r = E.dryRound(seed, G.i, G.tk0, o.storm); r.secs = paced(G, r.secs); return r; }
    function fire() { var r = round(), j = E.dryJudge(r.cs, G.tk, r.secs - G.t); G.last = { ok: j.ok, hits: j.hits, pts: j.pts }; if (j.ok) G.pts += j.pts; else G.lives--; G.ph = 'res'; snd(j.ok ? 'ding' : 'buzz'); }
    function after() { var won; if (G.last.ok) G.tk0 = clone(G.tk); else G.tk = clone(G.tk0); G.i++; G.t = 0; G.last = null;
      if (!E.dryOver(G.lives, G.i, o.storm)) { G.ph = 'set'; return; }
      won = E.dryWon(G.lives, G.i, o.storm); G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, G.pts); if (won) G.won = 1; starUp(G, won); G.w = won ? 1 : 0;
      if (!o.x) { if (won) st.sh[1] = 1; st.res.dry = Math.max(st.res.dry || 0, G.pts); } stop(); snd(won ? 'fanfare' : 'buzz'); }
    acts = {
      start: function () { G.ph = 'set'; snd('on'); },
      set: function (a) { var p = a.split(':'); if (G.ph !== 'set') return; G.tk[p[0]] = E.val(p[0], p[1]); snd('toggle'); if (FAST) { G.t += E.DRY.step; if (G.t >= round().secs) fire(); } },
      fire: function () { if (G.ph === 'set') fire(); },
      tick: function () { if (FAST && G.ph === 'res') after(); },
      again: function () { renew(G, dr0, o.x); G.ph = 'set'; snd('on'); },
      next: function () { stop(); o.next(); }, back: back
    };
    function cannons(r, hits) { return '<div class="qq-cans">' + r.cs.map(function (k, i) { var hit = hits ? hits[i] : null;
      return '<div class="qq-can solid ' + (k.gold ? 'qq-gold' : 'qq-blue') + (hit == null ? '' : hit ? ' hit' : ' missed') + '"><span class="qq-cn">' + esc(k.gold ? T.drop : T.cannon) + '</span>' + board(k.q) + '<i class="qq-jet"></i></div>'; }).join('') + '</div>'; }
    function mine(live, cls) { return '<div class="qq-my solid' + (cls ? ' ' + cls : '') + '"><span class="qq-myh">' + esc(T.mine) + '</span>' + E.ORDER.map(function (fd) {
      return '<div class="qq-vr"><span class="qq-rl">' + esc(S.f[fd]) + '</span>' + E.FIELDS[fd].vals.map(function (v) { return '<button data-act="set" data-arg="' + fd + ':' + v + '" class="qq-vb' + (G.tk[fd] === v ? ' on' : '') + '"' + (live ? '' : ' disabled') + '>' + esc(vL(fd, v)) + '</button>'; }).join('') + '</div>'; }).join('') + '</div>'; }
    function status(clk) { return band(lab(f(T.round, { i: Math.min(G.i + 1, D.n), n: D.n }), 'qq-n') + lives(G.lives, E.DRY.lives) + lab(S.g.pts + ': ' + G.pts, 'qq-me', 'qq-pts') + (clk ? bar('qq-clk') : ''), o); }
    if (ph === 'ready') return { chip: o.chip, job: S.g.job.ready, help: o.x ? T.help.readyStorm : T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: band(kick(T2.kick), o) + '<div class="qq-dry">' + '<div class="qq-intro">' + say(T2.say) + '<div class="qq-key solid">' + esc(T.keyBlue) + '<br>' + esc(T.keyGold) + '</div>' + row((o.x ? discPill(o.x) : lab(S.g.prize, 'qq-prize')) + btn('start', S.start, 0, 1) + (o.x ? btn('back', X.back, 1) : '')) + '</div>' + mine(0, 'dim') + '</div>',
      acts: acts, auto: function () { return [sel('start')]; } };
    if (ph === 'end') { var won = !!G.w, bigT = won ? T.wonBig : f(T.lostBig, { i: G.i }), sc = row(lab(f(S.g.score, { s: G.pts }), 'qq-sc') + lab(f(S.g.best, { b: G.best }), 'qq-sc'));
      if (o.x) return { chip: o.chip, job: S.g.job.end, help: endHelp(o.x).help, state: 'end' + (won ? 'w' : 'l') + endHelp(o.x).k, spot: endHelp(o.x).spot, spotTag: S.tagPress,
        stage: band(kick(T2.kick), o) + '<div class="qq-endp">' + big(bigT, 'new ' + (won ? 'qq-ok' : 'qq-no')) + say(won ? T2.wonSay : f(T2.lostSay, { n: D.n }), 'new') + sc + endRow(o.x) + '</div>', acts: acts, auto: function () { return [sel('back')]; } };
      return { chip: o.chip, job: S.g.job.end, help: won ? T.help.won : T.help.lostEnd, state: 'end' + (won ? 'w' : 'l'), spot: sel(won ? 'next' : 'again'), spotTag: S.tagPress,
        stage: band(kick(T.kick), o) + '<div class="qq-endp">' + big(bigT, 'new ' + (won ? 'qq-ok' : 'qq-no')) + say(won ? T.wonSay : f(T.lostSay, { n: D.n }), 'new') + sc + row(won ? lab(S.g.card, 'qq-won') + btn('next', S.next, 0, 1) + btn('again', S.g.again, 1) : btn('again', S.g.again, 0, 1) + btn('next', S.g.on, 1)) + '</div>',
        acts: acts, auto: function () { return [sel(won ? 'next' : 'again')]; } }; }
    R = round(); gold = R.cs.some(function (k) { return k.gold; }); kind = R.cs.length > 1 ? (gold ? 'Storm' : 'StormB') : gold ? 'Gold' : '';
    if (ph === 'set') {
      fix = E.dryFix(R.cs, G.tk); df = fix ? E.diff(fix, G.tk) : [];
      if (df.length) { l = vL(df[0], fix[df[0]]); g = { n: df[0] + fix[df[0]], spot: sel('set', df[0] + ':' + fix[df[0]]), help: [f(T.help['set' + kind][0], { b: l }), T.help['set' + kind][1]].slice(0, df.length > 1 && R.cs.length < 2 ? 1 : 2).concat(df.length > 1 ? [f(T.help.twoSet, { n: df.length })] : []) }; }
      else g = { n: 'fire', spot: sel('fire'), help: T.help['fire' + kind] };
      clock(o.scr + 's' + G.play + '.' + G.i, function (dt) { G.t += dt / 1000; setBar('qq-clk', R.secs - G.t, R.secs); if (G.t >= R.secs) { fire(); redraw(); } });
      return { chip: o.chip, job: T.job[kind === 'Storm' ? 'storm' : kind === 'StormB' ? 'stormB' : gold ? 'gold' : 'play'], help: g.help, state: 'set' + G.i + '.' + g.n, spot: g.spot, spotTag: tagOf(g),
        stage: status(1) + '<div class="qq-dry">' + cannons(R) + mine(1) + '<div class="qq-firec">' + (R.cs.length < 2 && ruleQ(R.cs[0].q) ? lab(ruleQ(R.cs[0].q), 'qq-rule') : '') + btn('fire', T.fire, 0, 1) + '</div></div>',
        acts: acts, after: function () { setBar('qq-clk', R.secs - G.t, R.secs); }, auto: function () { return [g.spot]; } };
    }
    hold(o.scr + 'r' + G.play + '.' + G.i, G.last.ok ? 2.2 : 3.6, after);
    l = R.cs.length > 1 ? (G.last.ok ? (R.cs.some(function (k) { return k.gold; }) ? T.res.both : T.res.bothB) : R.cs.map(function (k, i) { return !!k.gold === !!G.last.hits[i] ? '' : f(k.gold ? T.res.lostp : T.res.wet, { p: whyQ(k.q, G.tk) }); }).filter(Boolean)[0]) : f(gold ? (G.last.ok ? T.res.got : T.res.lostp) : (G.last.ok ? T.res.dry : T.res.wet), { p: whyQ(R.cs[0].q, G.tk) });
    return { chip: o.chip, job: S.g.job.hold, help: T.help['res' + (R.cs.length > 1 ? 'Storm' : kind)], state: 'res' + G.i + (G.last.ok ? 'y' : 'n'), spot: '#qq-say', spotTag: S.tagLook,
      stage: status(0) + '<div class="qq-dry">' + cannons(R, G.last.hits) + mine(0, (G.last.ok ? 'safe' : 'sad') + (R.cs.some(function (k, i) { return !k.gold && G.last.hits[i]; }) ? ' wet' : '') + (R.cs.some(function (k, i) { return k.gold && G.last.hits[i]; }) ? ' prize' : '')) + '<div class="qq-firec"><p class="say new ' + (G.last.ok ? 'qq-ok' : 'qq-no') + '" id="qq-say">' + esc(l) + '</p>' + (G.last.ok ? lab(f(S.g.plus, { s: G.last.pts }), 'qq-plus') : '') + holdBar() + '</div></div>',
      acts: acts, auto: function () { return [sel('tick')]; } };
  }
  SCREENS.dry = function () { return dryScr(st.dr, { scr: 'dry', chip: 2, next: function () { go('tent'); } }); };
  SCREENS['x-storm'] = function () { return dryScr(xs('storm'), { scr: 'x-storm', chip: 5, x: 'storm', storm: 1 }); };

  /* ---------- FILL THE TENT (and Big top): signs join with OR. Nobody comes in twice. Over the rope and it snaps. ---------- */
  function tentScr(G, o) {
    var T = S.tent, T2 = o.big ? S.bigtop : T, C = o.big ? E.TENT.big : E.TENT, seed = seedFor(o.big ? 'bigtop' : 'tent', G.play), ph = G.ph, Sx, acts, hint, g, x, last, lastT = '', me, co;
    function state() { return E.tentState(seed, G.round, G.log.map(function (m) { return m.slice(); }), o.big); }
    function moved() { var s = state(); G.t = 0; G.ph = s.over ? 'rend' : s.turn ? 'co' : 'me'; if (s.over) snd(s.win === 0 ? 'ding' : s.win === 1 ? 'buzz' : 'clunk'); }
    function coMove() { var s = state(); if (s.over) return moved(); G.log.push([1, E.tentCo(s)]); snd('tick'); moved(); }
    function roundEnd() { var s = state(), m; if (s.win === 0) { G.w[0]++; G.top = Math.max(G.top || 0, s.pl[0].n); } else if (s.win === 1) G.w[1]++;
      G.round++; G.log = []; m = E.tentMatch(G.w, G.round, o.big);
      G.t = 0; if (!m.over) { G.ph = G.round % 2 ? 'co' : 'me'; return; }
      G.ph = 'end'; G.fin = 1; G.mw = m.won ? 1 : 0; starUp(G, m.won); if (m.won) { G.won = 1; G.best = Math.max(G.best || 0, G.top || 0); }
      if (!o.x) { if (m.won) st.sh[2] = 1; st.res.tent = Math.max(st.res.tent || 0, G.top || 0); } stop(); snd(m.won ? 'fanfare' : 'buzz'); }
    acts = {
      start: function () { G.ph = G.round % 2 ? 'co' : 'me'; snd('on'); },
      sign: function (a) { var s = state(), i = +a; if (G.ph !== 'me' || s.over || s.turn || !s.signs[i] || s.signs[i].by >= 0) return; G.log.push([0, i]); snd('toggle'); moved(); },
      stick: function () { var s = state(); if (G.ph !== 'me' || s.over || s.turn) return; G.log.push([0, -1]); snd('clunk'); moved(); },
      tick: function () { if (!FAST) return; if (G.ph === 'co') coMove(); else if (G.ph === 'rend') roundEnd(); else if (G.ph === 'me' && G.lv) acts.stick(); },
      again: function () { renew(G, tn0, o.x); G.ph = 'me'; snd('on'); },
      next: function () { stop(); o.next(); }, back: back
    };
    function tent(p, who, s) { var d = '', i, n = Math.min(p.n, s.cap);
      for (i = 0; i < s.cap; i++) d += '<i' + (i < n ? ' class="in"' : '') + '></i>';
      return '<div class="qq-tent solid qq-tn' + who + (p.bust ? ' bust' : '') + (p.stuck && !p.bust ? ' stuck' : '') + (!s.over && s.turn === who && ph !== 'ready' ? ' turn' : '') + '"><span class="qq-th">' + esc(who ? T.co : T.you) + '</span><div class="qq-roof"></div><div class="qq-ppl' + (s.cap > 40 ? ' big' : '') + '">' + d + '</div>' +
        '<span class="qq-tn" id="qq-n' + who + '">' + esc(f(T.inn, { n: p.n, cap: s.cap })) + '</span>' + (p.bust ? lab(T.snapped, 'qq-snap') : p.stuck ? lab(T.stuck, 'qq-stuck') : '') +
        '<div class="qq-trow">' + (p.row.length ? p.row.map(function (k) { return '<span class="qq-sg solid">' + sg(k) + '</span>'; }).join(jn('or')) : '') + '</div></div>'; }
    function signs(s, live) { return '<div class="qq-signs">' + s.signs.map(function (k, i) { return '<button class="qq-sb' + (k.by >= 0 ? ' gone by' + k.by : '') + '" data-act="sign" data-arg="' + i + '"' + (live && k.by < 0 ? '' : ' disabled') + '><strong class="solid">' + sg(k.c) + '</strong><small class="solid">' + esc(f(T.fits, { n: k.n })) + '</small></button>'; }).join('') +
      '<button class="qq-sb qq-stick" data-act="stick"' + (live ? '' : ' disabled') + '><strong>' + esc(T.stick) + '</strong></button></div>'; }
    function status(clk) { return band(lab(f(T.round, { r: G.round + 1 }), 'qq-n') + lab(f(T.wins, { a: G.w[0], b: G.w[1] }), 'qq-me') + (clk ? bar('qq-clk', FAST ? 'tick' : null) : ''), o); }
    if (ph === 'ready') { Sx = state();
      return { chip: o.chip, job: S.g.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
        stage: band(kick(T2.kick), o) + '<div class="qq-tents">' + tent(Sx.pl[0], 0, Sx) + '<div class="qq-mid">' + say(T2.say) + (o.big ? '' : say(f(T.say2, { cap: C.cap }))) + '<div class="qq-key solid">' + esc(T.keyOr) + ' ' + esc(T.keyDup) + '</div>' + row(lab(f(T.goal, { wins: E.TENT.wins }), 'qq-goal') + (o.x ? discPill(o.x) : lab(S.g.prize, 'qq-prize'))) + row(btn('start', S.start, 0, 1) + (o.x ? btn('back', X.back, 1) : '')) + '</div>' + tent(Sx.pl[1], 1, Sx) + '</div>',
        acts: acts, auto: function () { return [sel('start')]; } }; }
    if (ph === 'end') { var won = !!G.mw, bigT = won ? T.wonBig : G.w[0] === G.w[1] ? T.drawBig : T.lostBig, wl = lab(f(T.wins, { a: G.w[0], b: G.w[1] }), 'qq-sc');
      if (o.x) return { chip: o.chip, job: S.g.job.end, help: endHelp(o.x).help, state: 'end' + (won ? 'w' : 'l') + endHelp(o.x).k, spot: endHelp(o.x).spot, spotTag: S.tagPress,
        stage: band(kick(T2.kick), o) + '<div class="qq-endp">' + big(bigT, 'new ' + (won ? 'qq-ok' : 'qq-no')) + say(won ? T2.wonSay : f(T2.lostSay, { wins: E.TENT.wins }), 'new') + row(wl + lab(f(S.g.best, { b: G.best || 0 }), 'qq-sc')) + endRow(o.x) + '</div>', acts: acts, auto: function () { return [sel('back')]; } };
      return { chip: o.chip, job: S.g.job.end, help: won ? T.help.won : T.help.lostEnd, state: 'end' + (won ? 'w' : 'l'), spot: sel(won ? 'next' : 'again'), spotTag: S.tagPress,
        stage: band(kick(T.kick), o) + '<div class="qq-endp">' + big(bigT, 'new ' + (won ? 'qq-ok' : 'qq-no')) + say(won ? T.wonSay : f(T.lostSay, { wins: E.TENT.wins }), 'new') + row(wl) + row(won ? lab(S.g.card, 'qq-won') + btn('next', S.next, 0, 1) + btn('again', S.g.again, 1) : btn('again', S.g.again, 0, 1) + btn('next', S.g.on, 1)) + '</div>',
        acts: acts, auto: function () { return [sel(won ? 'next' : 'again')]; } }; }
    Sx = state(); last = Sx.last; me = Sx.pl[0]; co = Sx.pl[1];
    if (last) { x = last.who ? 'co' : 'me';
      lastT = last.stick ? f(T.last[x + 'Stick'], { n: Sx.pl[last.who].n }) : Sx.pl[last.who].bust ? f(T.last[x + 'Bust'], { cap: Sx.cap }) : last.dup > 0 ? f(T.last[x + 'Dup'], { add: last.add, dup: last.dup }) : f(T.last[x], { add: last.add }); }
    if (ph === 'rend') { hold(o.scr + 'e' + G.play + '.' + G.round, 2.8, roundEnd);
      return { chip: o.chip, job: T.job.rend, help: T.help.rend, state: 'rend' + G.round + Sx.win, spot: '#qq-say', spotTag: S.tagLook,
        stage: status() + '<div class="qq-tents">' + tent(me, 0, Sx) + '<div class="qq-mid">' + (lastT ? say(lastT, 'new') : '') + '<p class="big new ' + (Sx.win === 0 ? 'qq-ok' : 'qq-no') + '" id="qq-say">' + esc(T.rend[Sx.win === 0 ? 'win' : Sx.win === 1 ? 'lose' : 'draw']) + '</p>' + holdBar() + '</div>' + tent(co, 1, Sx) + '</div>',
        acts: acts, auto: function () { return [sel('tick')]; } }; }
    if (ph === 'co') { hold(o.scr + 'c' + G.play + '.' + G.round + '.' + G.log.length, 1.7, coMove);
      return { chip: o.chip, job: T.job.co, help: T.help.co, state: 'co' + G.round + '.' + G.log.length, spot: '.qq-tn1', spotTag: S.tagLook,
        stage: status() + '<div class="qq-tents">' + tent(me, 0, Sx) + '<div class="qq-mid">' + signs(Sx, 0) + (lastT ? say(lastT, 'new') : '') + holdBar() + '</div>' + tent(co, 1, Sx) + '</div>',
        acts: acts, auto: function () { return [sel('tick')]; } }; }
    hint = E.tentHint(Sx);
    if (hint >= 0) { x = E.tentGain(Sx, 0, hint); g = { spot: sel('sign', hint), help: [T.help.sign[0], f(T.help.sign[1], { add: x.add, to: x.to })] }; }
    else g = { spot: sel('stick'), help: co.stuck && me.n > co.n ? T.help.ahead : T.help.full };
    if (G.lv) { x = STAR.turn.bigtop[G.lv - 1]; g.help = g.help.concat(X.timeUp); clock(o.scr + 'm' + G.play + '.' + G.round + '.' + G.log.length, function (dt) { G.t = (G.t || 0) + dt / 1000; setBar('qq-clk', x - G.t, x); if (G.t >= x) { acts.stick(); redraw(); } }); }
    return { chip: o.chip, job: T.job.me, help: g.help, state: 'me' + G.round + '.' + G.log.length + '.' + hint, spot: g.spot, spotTag: tagOf(g),
      stage: status(G.lv) + '<div class="qq-tents">' + tent(me, 0, Sx) + '<div class="qq-mid">' + signs(Sx, 1) + (lastT ? say(lastT, 'new') : '') + '</div>' + tent(co, 1, Sx) + '</div>',
      acts: acts, after: function () { if (G.lv) setBar('qq-clk', x - (G.t || 0), x); }, auto: function () { return [g.spot]; } };
  }
  SCREENS.tent = function () { return tentScr(st.tn, { scr: 'tent', chip: 3, next: function () { go('lan'); } }); };
  SCREENS['x-bigtop'] = function () { return tentScr(xs('bigtop'), { scr: 'x-bigtop', chip: 5, x: 'bigtop', big: 1 }); };

  /* ---------- LIGHT THE LANTERN (and the rematch): one ticket in 80. Ivy answers YES or NO. Turn about with Cormac. ---------- */
  function lanScr(G, o) {
    var T = S.lan, T2 = o.x ? S.lantern : T, lvl = o.x ? 1 : 0, SEC = G.lv ? STAR.turn.lantern[G.lv - 1] : E.DUEL.secs, seed = seedFor(o.x ? 'lantern' : 'lan', G.play), ph = G.ph, Sx, B, acts, hint, g, tok, fresh, mine, his, won, log, shb, right, body;
    function state() { return E.duelState(seed, G.log.map(function (e) { var x = {}; if (e.q) x.q = E.qParse(e.q); if (e.n != null) x.n = e.n; if (e.t) x.t = 1; if (e.s) x.s = 1; return x; }), lvl); }
    function tokens(s) { return o.x ? E.DUEL.l2tokens : Math.max(0, sum(st.sh) - s.used); }
    function finish(s) { var w = s.won === 0; starUp(G, w); G.ph = 'end'; G.fin = 1; G.w = w ? 1 : 0; if (w) { G.won = 1; G.best = Math.max(G.best || 0, E.duelScore(s)); }
      if (!o.x) { if (w) st.res.lan = Math.min(st.res.lan || 99, s.turns); else st.res.lanNo = 1; } stop(); snd(w ? 'fanfare' : 'buzz'); }
    function move(e) { var s0 = state(), s; if (G.arm && tokens(s0) > 0) e.s = 1; G.seen = s0.lines.length; G.log.push(e); G.arm = 0; G.pick = -1; G.b = ''; G.t = 0; s = state();
      if (s.over && s.won === 0) return finish(s); G.ph = 'co'; snd(e.t ? 'buzz' : e.s ? 'clunk' : 'tick'); }
    function coDone() { var s = state(); if (s.over) return finish(s); G.ph = 'play'; G.t = 0; }
    function turnT() { var n = secs(SEC - G.t); return f(n === 1 ? T.turn1 : T.turn, { s: n }); }
    function lineT(l, i) {
      if (l.who === 0) return l.skip ? T.lines.skip : l.q ? (l.cut ? f(l.yes ? T.lines.yes : T.lines.no, { cut: l.cut }) : T.lines.none) : f(T.lines.wrong, { no: l.name + 1 });
      return l.shush ? T.lines.shush : l.q ? f(i === 0 ? T.lines.first : T.lines.co, { n: l.left }) : l.right ? T.lostBig : T.lines.coWrong; }
    acts = {
      start: function () { G.ph = 'play'; G.t = 0; snd('on'); },
      b: function (a) { if (G.ph !== 'play') return; G.b = bDo(G.b, a); G.pick = -1; snd('toggle'); if (FAST) { G.t += E.DUEL.step; if (G.t >= SEC) move({ t: 1 }); } },
      ask: function () { var Bx = E.bOpen(G.b); if (G.ph === 'play' && E.bReady(Bx)) move({ q: E.qStr(Bx.q) }); },
      pick: function (a) { var s = state(); if (G.ph !== 'play' || s.me.indexOf(+a) < 0) return; G.pick = G.pick === +a ? -1 : +a; snd('toggle'); },
      unpick: function () { G.pick = -1; },
      name: function () { if (G.ph === 'play' && G.pick >= 0) move({ n: G.pick }); },
      sh: function () { if (G.ph === 'play') { G.arm = G.arm ? 0 : 1; snd('toggle'); } },
      tick: function () { if (!FAST) return; if (G.ph === 'co') coDone(); else if (G.ph === 'play') move({ t: 1 }); },
      again: function () { renew(G, ln0, o.x); G.ph = 'play'; snd('on'); },
      next: function () { stop(); o.next(); }, back: back
    };
    function fld(s, live) { return field(function (p) { var inn = s.me.indexOf(p.id) >= 0; return { c: (inn ? 'glow' : 'out') + (G.pick === p.id ? ' sel' : ''), a: live && inn ? 'pick' : null }; }, live ? 'qq-live' : ''); }
    function status(s, clk, tail) { var d = '', i; for (i = 0; i < E.N; i++) d += '<i' + (s.co.indexOf(i) >= 0 ? ' class="on"' : '') + '></i>';
      return band(kick(T2.kick) + lab(f(T.left, { n: s.me.length }), 'qq-me') + '<span class="qq-lab solid qq-co" id="qq-col">' + esc(f(T.coLeft, { n: s.co.length })) + '<span class="qq-dots">' + d + '</span></span>' + (clk ? lab(turnT(), 'qq-time', 'qq-left') + bar('qq-clk', FAST ? 'tick' : null) : ''), o, tail || cards(tokens(s))); }
    Sx = state();
    if (ph === 'ready') return { chip: o.chip, job: S.g.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: band(kick(T2.kick), o) + two(fld(Sx, 0), say(T2.say) + say(T.say2) + (o.x ? '' : '<div class="qq-key solid">' + esc(T.keySh) + '<br>' + esc(T.keyWrong) + '</div>') + row((o.x ? discPill(o.x) : '') + btn('start', S.start, 0, 1) + (o.x ? btn('back', X.back, 1) : ''))),
      acts: acts, auto: function () { return [sel('start')]; } };
    if (ph === 'end') { won = !!G.w;
      body = big(won ? T.wonBig : T.lostBig, 'new ' + (won ? 'qq-ok' : 'qq-no')) + say(f(T.reveal, { no: Sx.win + 1 }), 'new') + row(lab(f(T.asks, { n: Sx.turns }), 'qq-sc') + (o.x ? lab(f(S.g.score, { s: E.duelScore(Sx) }), 'qq-sc') + lab(f(S.g.best, { b: G.best || 0 }), 'qq-sc') : ''));
      right = field(function (p) { return { c: p.id === Sx.win ? 'star glow pop' : 'out' }; });
      if (o.x) return { chip: o.chip, job: S.g.job.end, help: endHelp(o.x).help, state: 'end' + (won ? 'w' : 'l') + endHelp(o.x).k, spot: endHelp(o.x).spot, spotTag: S.tagPress,
        stage: band(kick(T2.kick), o) + two(right, body + endRow(o.x)), acts: acts, auto: function () { return [sel('back')]; } };
      return { chip: o.chip, job: S.g.job.end, help: won ? T.help.won : T.help.lostEnd, state: 'end' + (won ? 'w' : 'l'), spot: sel(won ? 'next' : 'again'), spotTag: S.tagPress,
        stage: band(kick(T.kick), o) + two(right, body + row(won ? btn('next', S.next, 0, 1) + btn('again', S.g.again, 1) : btn('again', S.g.again, 0, 1) + btn('next', S.g.on, 1))),
        acts: acts, auto: function () { return [sel(won ? 'next' : 'again')]; } }; }
    fresh = Sx.lines.slice(G.seen);
    if (ph === 'co') { mine = fresh[0]; his = null; fresh.forEach(function (l, i) { if (i && l.who === 1) his = l; });
      hold(o.scr + 'c' + G.play + '.' + G.log.length, his ? 3 : 2, coDone);
      return { chip: o.chip, job: T.job.co, help: T.help.co, state: 'co' + G.log.length, spot: '#qq-say', spotTag: S.tagLook,
        stage: status(Sx, 0) + two(fld(Sx, 0), '<p class="say new qq-mineline" id="qq-say">' + esc(lineT(mine, 1)) + '</p>' + (his ? say(lineT(his, 1), 'new qq-coline') : '') + holdBar()),
        acts: acts, auto: function () { return [sel('tick')]; } }; }
    B = E.bOpen(G.b); hint = E.duelHint(Sx); tok = tokens(Sx);
    if (hint.name != null && G.pick === hint.name) g = { n: 'name', spot: sel('name'), help: [f(T.help.name[0], { no: G.pick + 1 }), T.help.name[1]] };
    else if (hint.name != null && G.pick < 0) g = { n: 'pick', spot: '#qq-t' + hint.name, help: T.help.pick };
    else if (tok > 0 && !G.arm && Sx.co.length <= 6) g = { n: 'sh', spot: sel('sh'), help: T.help.sh };
    else if (G.pick >= 0) g = { n: 'early', spot: sel('unpick'), help: [T.help.early[0], f(T.help.early[1], { n: Sx.me.length })] };
    else if (E.bReady(B) && !E.same(B.q, hint.q, PP) && (function () { var k = E.mask(B.q), m = Sx.me.filter(function (id) { return k[id]; }).length; return m > 0 && m < Sx.me.length; })()) g = { n: 'own', spot: sel('ask'), help: T.help.own };
    else { var hk = E.mask(hint.q), hx = { m: Sx.me.filter(function (id) { return hk[id]; }).length, n: Sx.me.length }; g = guideTo(B, hint.q, 'ask', T.askBtn, null, T.bh, hx); if (g.n === 'run') g.help = f(T.help.ask, hx); else if (g.n.slice(0, 2) === 'v:' && E.bPhase(B) !== 'v2') { var b2 = E.bPlay(E.bSeq(B).concat([g.n])), k2 = E.bReady(b2) ? E.mask(b2.q) : null; g.help = [g.help[0], k2 ? f(T.bh.v, { m: Sx.me.filter(function (id) { return k2[id]; }).length, n: hx.n }) : f(T.bh.vOn, hx)]; } }
    clock(o.scr + 'p' + G.play + '.' + G.log.length, function (dt) { G.t += dt / 1000; setBar('qq-clk', SEC - G.t, SEC); setTxt('qq-left', turnT()); if (G.t >= SEC) { move({ t: 1 }); redraw(); } });
    log = '<div class="qq-log solid">' + fresh.slice(-2).map(function (l, i) { return '<span class="' + (l.who ? 'qq-coline' : 'qq-mineline') + '">' + esc(lineT(l, G.seen + i + Math.max(0, fresh.length - 2))) + '</span>'; }).join('') + '</div>';
    shb = tok > 0 ? '<button data-act="sh" class="qq-shb' + (G.arm ? ' on' : '') + '">' + esc(G.arm ? T.shOn : T.sh) + cardPips(tok) + '</button>' : '';
    right = G.pick >= 0 ? log + '<div class="qq-pickp">' + lab(f(S.tk.no, { no: G.pick + 1 }), 'qq-n') + bigTk(PP[G.pick]) + '</div><div class="qq-tools">' + btn('name', f(T.name, { no: G.pick + 1 }), 0, 1) + btn('unpick', S.b.undo, 1) + '</div>'
      : log + bBoard(B) + pal(B) + tools(B, 'ask', T.askBtn);
    return { chip: o.chip, job: T.job.play, help: g.help, state: 'play' + G.log.length + '.' + g.n + (G.arm ? 'a' : '') + (G.pick >= 0 ? 'p' : ''), spot: g.spot, spotTag: tagOf(g),
      stage: status(Sx, 1, shb) + two(fld(Sx, 1), right, 'qq-lan'), acts: acts, after: function () { setBar('qq-clk', SEC - G.t, SEC); }, auto: function () { return [g.spot]; } };
  }
  SCREENS.lan = function () { return lanScr(st.ln, { scr: 'lan', chip: 4, next: function () { go('out'); } }); };
  SCREENS['x-lantern'] = function () { return lanScr(xs('lantern'), { scr: 'x-lantern', chip: 5, x: 'lantern' }); };

  /* ---------- her day so far, then More to try ---------- */
  SCREENS.out = function () { var T = S.out, L = T.lines, r = st.res;
    return { chip: 4, job: T.job, help: T.help, state: 'out', spot: sel('more'), spotTag: S.tagPress,
      stage: band(kick(T.kick)) + '<div class="qq-out">' + '<div class="qq-outl">' + [f(L.mega, { n: r.mega || 0 }), f(L.dry, { n: r.dry || 0 }), f(L.tent, { n: r.tent || 0 }), r.lan ? f(L.lan, { n: r.lan }) : L.lanNo, f(L.cards, { n: sum(st.sh) })].map(function (t) { return lab(t, 'qq-sc'); }).join('') + '</div>' + say(T.say) + row(btn('more', T.btn, 0, 1)) + '</div>',
      acts: { more: function () { go('x-menu'); } }, auto: function () { return [sel('more')]; } };
  };

  /* ---------- MORE TO TRY: four quick-fire games against Cormac (new questions every go), then the menu ---------- */
  function fg0() { return { ph: 'ready', i: 0, b: '', t: 0, me: 0, co: 0, last: null, play: 0, best: 0 }; }
  function bl0() { return { ph: 'ready', i: 0, b: '', t: 0, shot: 0, sh: [], miss: null, lit: null, fb: null, me: 0, co: 0, play: 0, best: 0 }; }
  var BASE = { crack: rc0, fix: rc0, spot: rc0, storm: dr0, bigtop: tn0, lantern: ln0, gate: qf0, snap: qf0, more: qf0, count: qf0, fight: fg0, bull: bl0 };
  function xs(id) { var x = st.x[id]; if (!x) x = st.x[id] = BASE[id](); return x; }
  function discsX(id) { return E.discs(id, st.x[id]); }
  function wonN() { return sum(E.XIDS.map(discsX)); }
  function starNote(id) { var k = stars(id) + 1; return k > STAR.n ? X.starAll : STAR.turn[id] ? f(X.starTurn, { k: k, s: STAR.turn[id][k - 1] }) : f(X.star, { k: k }); }
  function starHelp(id, k) { return f(STAR.turn[id] ? S.g.help.starTurn : S.g.help.star, { k: k, s: STAR.turn[id] ? STAR.turn[id][k - 1] : '' }); }
  function discNote(id) { var n = E.discNext(id, st.x[id]); return n === 0 ? X.bronze : n === 1 ? X.silver : n < 0 ? starNote(id) : id === 'bigtop' ? f(X.goldTent, { g: E.GOLD[id] }) : id === 'lantern' ? f(X.goldGoes, { g: E.DUEL.par - E.GOLD[id] }) : f(X.gold, { g: E.GOLD[id] }); }
  function pips(id) { var n = discsX(id), h = '', i; if (n >= E.DISCN) { n = stars(id); for (i = 1; i <= STAR.n; i++) h += '<i class="qq-st' + (i <= n ? ' on' : '') + '"></i>'; return '<span class="qq-pips">' + h + '</span>'; } for (i = 1; i <= E.DISCN; i++) h += '<i class="qq-pip qq-p' + i + (i <= n ? ' on' : '') + '"></i>'; return '<span class="qq-pips">' + h + '</span>'; }
  function endHelp(id) { var n = E.discNext(id, st.x[id]), H = S.g.help, g = X.tiles.filter(function (t) { return t.id === id; })[0].t;
    if (n < 0) { n = stars(id) + 1; return n > STAR.n ? { k: 'a', help: [f(H.endAll, { g: g }), H.endBack], spot: sel('back') } : { k: 'x' + n, help: [f(H.endStar, { k: n }), f(STAR.turn[id] ? H.endTurn : H.endStar2, { g: g, s: STAR.turn[id] ? STAR.turn[id][n - 1] : '' })], spot: sel('again') }; }
    return { k: n < 2 ? 's' : 'g', spot: sel('again'), help: [H.endNext, n < 2 ? f(H.endSilver, { g: g }) : id === 'bigtop' ? f(H.endTent, { g: g, n: E.GOLD[id] }) : id === 'lantern' ? f(H.endGoes, { g: g, n: E.DUEL.par - E.GOLD[id] }) : f(H.endGold, { g: g, n: E.GOLD[id] })] }; }
  function discPill(id) { return '<span class="qq-discs solid">' + pips(id) + esc(discNote(id)) + '</span>'; }
  function endRow(id) { return row((st.x[id].sn ? lab(f(X.starWon, { k: st.x[id].st }), 'qq-won') : '') + discPill(id) + btn('again', S.g.again, 0, 1) + btn('back', X.back, 1), 'qq-endrow'); }

  function quickScr(kind) {
    var T = S[kind], Q = S.qf, G = xs(kind), N = E.QUICK.n, seed = seedFor(kind, G.play), ph = G.ph, q, acts, co, body, opts, L, why, a, b, res;
    function coPts(n) { return E.quickCoPts(kind, seed, n); }
    function answer(i) { var ok = i === q.ans; G.last = { p: i, ok: ok ? 1 : 0 }; if (ok) { G.streak++; G.pts += E.quickPts(G.streak); } else { G.streak = 0; G.lives--; } G.ph = 'hold'; stop(); snd(ok ? 'ding' : i < 0 ? 'buzz' : 'thud'); }
    function after() { G.i++; G.t = 0; G.last = null;
      if (G.lives < 1 || G.i >= N) { G.ph = 'end'; G.fin = 1; G.dead = G.lives < 1 ? 1 : 0; G.co = coPts(N); if (!G.dead) { G.best = Math.max(G.best || 0, G.pts); if (G.pts > G.co) G.won = 1; } starUp(G, !G.dead && G.pts > G.co); snd(!G.dead && G.pts > G.co ? 'fanfare' : 'buzz'); }
      else G.ph = 'play'; }
    function status(clk, done) { return band(kick(T.kick) + lab(f(Q.q, { i: Math.min(N, G.i + 1), n: N }), 'qq-n') + lab(f(Q.you, { n: G.pts }), 'qq-me', 'qq-pts') + lab(f(Q.co, { n: coPts(done) }), 'qq-co') + (G.streak >= E.QUICK.run - 1 && ph !== 'end' ? lab(G.streak >= E.QUICK.run ? Q.dbl : f(Q.streak, { n: G.streak }), 'qq-streak') : '') + lives(G.lives, E.QUICK.lives) + (clk ? bar('qq-clk', FAST ? 'tick' : null) : ''), { x: 1 }); }
    function pick(labels, mark) { return '<div class="pick qq-ans qq-a' + labels.length + '">' + labels.map(function (t, i) { var c = mark == null ? '' : i === q.ans ? ' right' : G.last && G.last.p === i ? ' wrongp' : ' dimp'; return '<button data-act="ans" data-arg="' + i + '" class="qq-ab' + c + '"' + (mark == null ? '' : ' disabled') + '>' + esc(t) + '</button>'; }).join('') + '</div>'; }
    function draw(mark) { return '<div class="qq-stall qq-k-' + kind + '">' + draw0(mark) + '</div>'; }
    function draw0(mark) { var show = mark != null;
      if (kind === 'gate') return two('<div class="qq-qcol">' + board(q.q) + bigTk(PP[q.who], show ? (q.ans === 0 ? 'lit' : 'out') : '') + '</div>', pick([T.opts['in'], T.opts.out], mark), 'qq-quick');
      if (kind === 'snap') return two('<div class="qq-qcol">' + board(q.a) + board(q.b) + '</div>', pick([T.opts.same, T.opts.diff], mark), 'qq-quick');
      if (kind === 'more') return two('<div class="qq-qcol"><div class="qq-ml">' + lab(T.was, 'qq-n') + board(q.a) + lab(f(T.lights, { n: q.from }), 'qq-sc') + '</div><div class="qq-ml">' + lab(T.now, 'qq-n') + board(q.b) + (show ? lab(f(T.lights, { n: q.to }), 'qq-sc') : '') + '</div></div>', pick([T.opts.more, T.opts.fewer, T.opts.same], mark), 'qq-quick');
      return two('<div class="qq-qcol">' + board(q.q) + '<div class="qq-clues">' + q.parts.map(function (p) { return lab(f(T.part, { q: sgT(p.c), n: p.n }), 'qq-sc'); }).join('') + (q.both != null ? lab(f(T.both, { n: q.both }), 'qq-sc') : '') + lab(f(T.all, { n: E.N }), 'qq-sc') + '</div></div>', pick(q.opts.map(String), mark), 'qq-quick'); }
    function whyT() { if (kind === 'gate') return q.ans === 0 ? T.why['in'] : T.why.out; if (kind === 'count') return f(T.why, { n: q.n });
      if (kind === 'more') return f(T.why, { a: q.from, b: q.to }); a = E.count(q.a, PP); b = E.count(q.b, PP); return q.ans === 0 ? f(T.why.same, { a: a }) : a === b ? f(T.why.diffEq, { a: a }) : f(T.why.diff, { a: a, b: b }); }
    acts = {
      start: function () { G.ph = 'play'; G.t = 0; snd('on'); },
      ans: function (a) { if (G.ph === 'play') answer(+a); },
      tick: function () { if (!FAST) return; if (G.ph === 'play') { G.t += E.QUICK.step; if (G.t >= paced(G, q.secs)) answer(-1); } else if (G.ph === 'hold') after(); },
      again: function () { renew(G, qf0, kind); G.ph = 'play'; snd('on'); },
      back: back
    };
    if (ph === 'ready') return { chip: 5, job: S.g.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress,
      stage: band(kick(T.kick), { x: 1 }) + '<div class="qq-intro">' + say(f(T.say, { n: N })) + '<div class="qq-key solid">' + esc(Q.rule) + '</div>' + row(discPill(kind) + btn('start', S.start, 0, 1) + btn('back', X.back, 1)) + '</div>',
      acts: acts, auto: function () { return [sel('start')]; } };
    if (ph === 'end') { co = G.co || 0; res = G.dead ? f(Q.dead, { i: G.i }) : G.pts > co ? f(Q.won, { a: G.pts, b: co }) : G.pts < co ? f(Q.lost, { a: G.pts, b: co }) : f(Q.draw, { a: G.pts });
      return { chip: 5, job: S.g.job.end, help: endHelp(kind).help, state: 'end' + (G.dead ? 'd' : G.pts > co ? 'w' : 'l') + endHelp(kind).k, spot: endHelp(kind).spot, spotTag: S.tagPress,
        stage: status(0, N) + '<div class="qq-endp">' + big(res, 'new ' + (!G.dead && G.pts > co ? 'qq-ok' : 'qq-no')) + row(lab(f(S.g.score, { s: G.pts }), 'qq-sc') + lab(f(S.g.best, { b: G.best || 0 }), 'qq-sc')) + endRow(kind) + '</div>',
        acts: acts, auto: function () { return [sel('back')]; } }; }
    q = E.quick(kind, seed, G.i); q.secs = paced(G, q.secs);
    if (ph === 'hold') { L = G.last || { p: -1, ok: 0 }; hold('x-' + kind + 'h' + G.play + '.' + G.i, L.ok ? 0.9 : 1.8, after);
      return { chip: 5, job: Q.job.hold, help: T.help.hold, state: 'hold' + (L.ok ? 'r' : L.p < 0 ? 's' : 'w'), spot: '#qq-say', spotTag: S.tagLook,
        stage: status(0, G.i + 1) + draw(1) + '<div class="qq-fb' + (L.ok ? ' qq-ok' : ' qq-no') + '"><p class="big new" id="qq-say">' + esc(L.ok ? Q.right : L.p < 0 ? Q.slow : Q.wrong) + '</p>' + say(whyT(), 'new') + holdBar() + '</div>',
        acts: acts, auto: function () { return [sel('tick')]; } }; }
    clock('x-' + kind + 'p' + G.play + '.' + G.i, function (dt) { G.t += dt / 1000; setBar('qq-clk', q.secs - G.t, q.secs); if (G.t >= q.secs) { answer(-1); redraw(); } });
    return { chip: 5, job: T.job.play, help: kind === 'count' ? T.help['f' + q.form] : T.help.play, state: 'play' + (kind === 'count' ? q.form : ''), spot: '.qq-ans', spotTag: S.tagChoose,
      stage: status(1, G.i) + draw(null), acts: acts, after: function () { setBar('qq-clk', q.secs - G.t, q.secs); },
      auto: function () { return [sel('ans', q.ans)]; } };
  }
  E.QKINDS.forEach(function (k) { SCREENS['x-' + k] = function () { return quickScr(k); }; });

  /* ---------- Water fight: her query soaks every ticket it lights; then Cormac fires back ---------- */
  function intro(T, id, key) { return band(kick(T.kick), { x: 1 }) + '<div class="qq-intro">' + say(T.say) + '<div class="qq-key solid">' + esc(key) + '</div>' + row(discPill(id) + btn('start', S.start, 0, 1) + btn('back', X.back, 1)) + '</div>'; }
  function endX(id, top, me, co, best) { var Q = S.qf, e = endHelp(id);
    return { chip: 5, job: S.g.job.end, help: e.help, state: 'end' + (me > co ? 'w' : 'l') + e.k, spot: e.spot, spotTag: S.tagPress,
      stage: top + '<div class="qq-endp">' + big(me > co ? f(Q.won, { a: me, b: co }) : me < co ? f(Q.lost, { a: me, b: co }) : f(Q.draw, { a: me }), 'new ' + (me > co ? 'qq-ok' : 'qq-no')) + row(lab(f(S.g.score, { s: me }), 'qq-sc') + lab(f(S.g.best, { b: best || 0 }), 'qq-sc')) + endRow(id) + '</div>',
      auto: function () { return [sel('back')]; } }; }
  SCREENS['x-fight'] = function () {
    var T = S.fight, F = E.FIGHT, Q = S.qf, G = xs('fight'), SEC = paced(G, F.secs), seed = seedFor('fight', G.play), ph = G.ph, R = E.fightRound(seed, Math.min(G.i, F.n - 1)), B = E.bOpen(G.b), L = G.last, acts, gd, m, o, top;
    function shoot() { var B2 = E.bOpen(G.b), q = E.bReady(B2) ? B2.q : null, r = q ? E.fightNet(q, R.me, R.co) : null;
      G.last = r ? { q: E.qStr(q), hit: r.hit, own: r.own, pts: Math.max(0, r.net) } : { q: '', hit: 0, own: 0, pts: 0 }; G.me += G.last.pts; G.ph = 'shot'; stop(); snd(r && r.net > 0 ? 'ding' : 'thud'); }
    function reply() { G.co += Math.max(0, R.coNet); G.ph = 'back'; snd('buzz'); }
    function nextRound() { G.i++; G.t = 0; G.b = ''; G.last = null;
      if (G.i >= F.n) { G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, G.me); if (G.me > G.co) G.won = 1; starUp(G, G.me > G.co); snd(G.me > G.co ? 'fanfare' : 'buzz'); } else G.ph = 'build'; }
    function crew(ids, cls, title, mk) { return '<div class="qq-crew qq-crew-' + cls + '"><span class="qq-crewn solid">' + esc(title) + '</span><div class="qq-crewc">' + ids.map(function (id) { return bigTk(PP[id], mk && mk[id] ? 'wet' : ''); }).join('') + '</div></div>'; }
    function crews(mk) { return crew(R.co, 'co', T.his, mk) + crew(R.me, 'me', T.mine, mk); }
    acts = {
      start: function () { G.ph = 'build'; G.t = 0; snd('on'); },
      b: function (a) { if (G.ph !== 'build') return; G.b = bDo(G.b, a); snd('toggle'); if (FAST) { G.t += F.step; if (G.t >= SEC) shoot(); } },
      fire: function () { if (G.ph === 'build' && E.bReady(B)) shoot(); },
      tick: function () { if (!FAST) return; if (G.ph === 'build') shoot(); else if (G.ph === 'shot') reply(); else if (G.ph === 'back') nextRound(); },
      again: function () { renew(G, fg0, 'fight'); G.ph = 'build'; snd('on'); },
      back: back
    };
    if (ph === 'ready') return { chip: 5, job: S.g.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress, stage: intro(T, 'fight', T.rule), acts: acts, auto: function () { return [sel('start')]; } };
    top = band(kick(T.kick) + lab(f(T.round, { i: Math.min(F.n, G.i + 1), n: F.n }), 'qq-n') + lab(f(Q.you, { n: G.me }), 'qq-me') + lab(f(Q.co, { n: G.co }), 'qq-co') + (ph === 'build' ? bar('qq-clk', FAST ? 'tick' : null) : ''), { x: 1 });
    if (ph === 'end') { o = endX('fight', top, G.me, G.co, G.best); o.acts = acts; return o; }
    if (ph === 'shot') { hold('x-fights' + G.play + '.' + G.i, 2.2, reply); m = L.q ? E.mask(E.qParse(L.q)) : null;
      return { chip: 5, job: T.job.hold, help: T.help.hold, state: 'shot' + G.i + (L.q ? L.pts > 0 ? 'p' : 'z' : 'n'), spot: '#qq-say', spotTag: S.tagLook, cls: 'qq-fightw',
        stage: top + two(crews(m), (L.q ? board(E.qParse(L.q), 'show') : '') + '<p class="say new ' + (L.pts > 0 ? 'qq-ok' : 'qq-no') + '" id="qq-say">' + esc(L.q ? f(T.shot, { a: L.hit, b: L.own }) : T.none) + '</p>' + row(lab(f(S.g.plus, { s: L.pts }), 'qq-plus')) + holdBar()),
        acts: acts, auto: function () { return [sel('tick')]; } }; }
    if (ph === 'back') { hold('x-fightb' + G.play + '.' + G.i, 2.6, nextRound); m = E.mask(R.coQ); o = E.fightNet(R.coQ, R.co, R.me);
      return { chip: 5, job: T.job.hold, help: T.help.hold, state: 'back' + G.i, spot: '#qq-say', spotTag: S.tagLook, cls: 'qq-fightw',
        stage: top + two(crews(m), board(R.coQ, 'show') + '<p class="say new qq-no" id="qq-say">' + esc(f(T.back, { a: o.hit, b: o.own })) + '</p>' + row(lab(f(S.g.plus, { s: Math.max(0, R.coNet) }), 'qq-plus qq-plusco')) + holdBar()),
        acts: acts, auto: function () { return [sel('tick')]; } }; }
    gd = guideTo(B, R.best, 'fire', T.fireBtn, T.help.run, own());
    clock('x-fight' + G.play + '.' + G.i, function (dt) { G.t += dt / 1000; setBar('qq-clk', SEC - G.t, SEC); if (G.t >= SEC) { shoot(); redraw(); } });
    return { chip: 5, job: T.job.play, help: [T.help.aim].concat(gd.help), state: 'build' + G.i + '.' + gd.n, spot: gd.spot, spotTag: tagOf(gd), cls: 'qq-fightw',
      stage: top + two(crews(null), bBoard(B) + pal(B, 1) + tools(B, 'fire', T.fireBtn)), acts: acts, after: function () { setBar('qq-clk', SEC - G.t, SEC); }, auto: function () { return [gd.spot]; } };
  };

  /* ---------- Bullseye: light an exact number of tickets she cannot see; three shots, Cormac shoots too ---------- */
  SCREENS['x-bull'] = function () {
    var T = S.bull, U = E.BULL, Q = S.qf, G = xs('bull'), SEC = paced(G, U.secs), seed = seedFor('bull', G.play), ph = G.ph, R = E.bullRound(seed, Math.min(G.i, U.n - 1)), B = E.bOpen(G.b), acts, gd, o, top, hit;
    function note(n) { var d = Math.abs(n - R.n); G.shot++; G.sh.push(n); if (G.miss == null || d < G.miss) { G.miss = d; G.lit = n; } return d; }
    function settle() { G.pm = G.miss == null ? 0 : E.bullPts(G.miss); G.me += G.pm; G.co += E.bullPts(R.coMiss); G.fb = null; G.ph = 'res'; stop(); snd(G.miss === 0 ? 'fanfare' : G.miss == null ? 'buzz' : 'ding'); }
    function fire() { var B2 = E.bOpen(G.b), n, d; if (!E.bReady(B2)) return 0; n = E.count(B2.q, PP); d = note(n);
      if (d === 0 || G.shot >= U.shots) settle(); else { G.fb = { n: n, k: n > R.n ? 'many' : 'few' }; snd('thud'); } return 1; }
    function timeUp() { var B2 = E.bOpen(G.b); if (E.bReady(B2) && !G.fb) note(E.count(B2.q, PP)); if (G.ph === 'build') settle(); }
    function nextT() { G.i++; G.t = 0; G.b = ''; G.shot = 0; G.sh = []; G.miss = null; G.lit = null; G.fb = null;
      if (G.i >= U.n) { G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, G.me); if (G.me > G.co) G.won = 1; starUp(G, G.me > G.co); snd(G.me > G.co ? 'fanfare' : 'buzz'); } else G.ph = 'build'; }
    function fact(k, n) { return '<span class="qq-fact">' + esc(f(T.fact, { k: k, n: n })) + '</span>'; }
    function one(fd, v) { return E.count([[E.c(fd, '=', v)]], PP); }
    function facts() { return '<div class="qq-facts solid"><span class="qq-factt">' + esc(T.facts) + '</span><div class="qq-fr">' + E.FIELDS.day.vals.map(function (v) { return fact(S.v[v], one('day', v)); }).join('') + E.FIELDS.act.vals.map(function (v) { return fact(S.v[v], one('act', v)); }).join('') + fact(S.tk.camp, one('camp', 'yes')) + fact(S.tk.home, one('camp', 'no')) + '</div><div class="qq-fr">' +
      E.FIELDS.age.vals.map(function (v) { return fact(f(T.age, { a: v }), one('age', v)); }).join('') + fact(T.all, E.N) + '</div></div>'; }
    function mk(n, cls, t) { return '<b class="qq-mk ' + cls + '" data-at="' + n + '">' + esc(t) + '</b>'; }
    function line(res) { var h = '', i; for (i = 0; i <= E.N; i += 10) h += '<span class="qq-nt" data-at="' + i + '">' + i + '</span>';
      h += mk(R.n, 'qq-flag', f(T.target, { n: R.n }));
      if (res) { if (G.lit != null) h += mk(G.lit, 'qq-mk-me', T.me); h += mk(R.co, 'qq-mk-co', T.co); } else G.sh.forEach(function (n) { h += mk(n, 'qq-mk-me', T.me); });
      return '<div class="qq-nl" id="qq-nl"><i class="qq-nlb"></i>' + h + '</div>'; }
    function place() { [].forEach.call(document.querySelectorAll('#stage [data-at]'), function (e) { e.style.left = (+e.getAttribute('data-at') / E.N * 100) + '%'; }); }
    acts = {
      start: function () { G.ph = 'build'; G.t = 0; snd('on'); },
      b: function (a) { if (G.ph !== 'build') return; G.b = bDo(G.b, a); G.fb = null; snd('toggle'); if (FAST) { G.t += U.step; if (G.t >= SEC) timeUp(); } },
      fire: function () { if (G.ph === 'build') fire(); },
      tick: function () { if (!FAST) return; if (G.ph === 'build') timeUp(); else if (G.ph === 'res') nextT(); },
      again: function () { renew(G, bl0, 'bull'); G.ph = 'build'; snd('on'); },
      back: back
    };
    if (ph === 'ready') return { chip: 5, job: S.g.job.ready, help: T.help.ready, state: 'ready', spot: sel('start'), spotTag: S.tagPress, stage: intro(T, 'bull', f(T.rule, { s: U.shots, e: U.exact })), acts: acts, auto: function () { return [sel('start')]; } };
    top = band(kick(T.kick) + lab(f(T.round, { i: Math.min(U.n, G.i + 1), n: U.n }), 'qq-n') + (ph === 'end' ? '' : lab(f(T.target, { n: R.n }), 'qq-goal')) + (ph === 'build' ? lab(f(T.shots, { s: U.shots - G.shot }), 'qq-sc') : '') + lab(f(Q.you, { n: G.me }), 'qq-me') + lab(f(Q.co, { n: G.co }), 'qq-co') + (ph === 'build' ? bar('qq-clk', FAST ? 'tick' : null) : ''), { x: 1 });
    if (ph === 'end') { o = endX('bull', top, G.me, G.co, G.best); o.acts = acts; return o; }
    if (ph === 'res') { hold('x-bullr' + G.play + '.' + G.i, 3, nextT); hit = G.miss === 0;
      return { chip: 5, job: T.job.hold, help: T.help.hold, state: 'res' + G.i + (hit ? 'h' : G.miss == null ? 'n' : 'm'), spot: '#qq-nl', spotTag: S.tagLook, cls: 'qq-bullw',
        stage: top + two(facts() + line(1), big(hit ? f(T.hit, { n: R.n }) : G.miss == null ? T.none : f(T.near, { a: G.lit }), 'new ' + (hit ? 'qq-ok' : 'qq-no')) + say(f(T.coLit, { b: R.co }), 'new') + row(lab(f(S.g.plus, { s: G.pm || 0 }), 'qq-plus') + lab(f(S.g.plus, { s: E.bullPts(R.coMiss) }), 'qq-plus qq-plusco')) + holdBar()),
        acts: acts, after: place, auto: function () { return [sel('tick')]; } }; }
    gd = guideTo(B, R.q, 'fire', T.fireBtn, T.help.run, own());
    clock('x-bull' + G.play + '.' + G.i, function (dt) { G.t += dt / 1000; setBar('qq-clk', SEC - G.t, SEC); if (G.t >= SEC) { timeUp(); redraw(); } });
    return { chip: 5, job: f(T.job.play, { n: R.n }), help: [f(T.help.aim, { n: R.n })].concat(gd.help), state: 'build' + G.i + '.' + G.shot + '.' + gd.n + (G.fb ? G.fb.k.charAt(0) : ''), spot: gd.spot, spotTag: tagOf(gd), cls: 'qq-bullw',
      stage: top + two(facts() + line(0), bBoard(B) + pal(B, 1) + tools(B, 'fire', T.fireBtn) + (G.fb ? '<p class="say new qq-no" id="qq-say">' + esc(f(T[G.fb.k], { n: G.fb.n })) + '</p>' : '')),
      acts: acts, after: function () { place(); setBar('qq-clk', SEC - G.t, SEC); }, auto: function () { return [gd.spot]; } };
  };

  SCREENS['x-menu'] = function () {
    var ids = E.XIDS, of = ids.length * E.DISCN, ofS = ids.length * STAR.n, low = Math.min.apply(null, ids.map(discsX)), full = low >= E.DISCN, lowS = Math.min.apply(null, ids.map(stars)), any = ids.some(function (id) { return discsX(id) >= E.DISCN; }),
      nx = X.tiles.filter(function (t) { return full ? lowS < STAR.n && stars(t.id) === lowS : discsX(t.id) === low; })[0];
    return { chip: 5, job: full ? f(X.jobStar, { of: ofS }) : f(X.job, { of: of }), state: 'menu' + (nx ? nx.id + (full ? 's' + lowS : discsX(nx.id)) : 'all'),
      help: !nx ? [X.helpAll] : full ? [X.helpStar, X.helpNextS, X.helpTileS] : [X.help[0], X.helpNext, X.help[discsX(nx.id) ? 2 : 1]], spot: nx ? '.qq-t-' + nx.id : '.tiles', spotTag: nx ? S.tagPress : S.tagChoose,
      stage: '<div class="tiles qq-tiles">' + X.tiles.map(function (t) { return '<button class="tile qq-t-' + t.id + (t.l2 ? ' qq-tl2' : '') + '" data-act="open" data-arg="' + t.id + '">' + (t.l2 ? '<em class="qq-l2">' + esc(X.l2) + '</em>' : '') + '<strong>' + esc(t.t) + '</strong><span class="words">' + esc(t.d) + '</span><small class="tag words">' + pips(t.id) + esc(discNote(t.id)) + '</small></button>'; }).join('') +
        '<div class="qq-wonbox solid">' + esc(f(X.count, { n: wonN(), of: of }) + (any ? ' · ' + f(X.countStar, { n: sum(ids.map(stars)), of: ofS }) : '')) + '</div></div>',
      acts: { open: function (a) { var x = st.x[a]; if (x && x.fin) renew(x, BASE[a], a); go('x-' + a); } }, auto: function () { return []; } };
  };

  /* ---------- test hooks, fit, start ---------- */
  var STEPS = MAIN.filter(function (k) { return k !== 'hook' && k !== 'about'; });
  function stepKey() { return has(MAIN, st.scr) ? st.scr : ''; }
  function live1(q) { var b = document.querySelector('#stage ' + q); return b && !b.disabled ? b : null; }
  function jump(s, key) { var i = STEPS.indexOf(key); if (i < 0) return;
    if (i > 0) { s.sh[0] = 1; s.res.mega = 4; } if (i > 1) { s.sh[1] = 1; s.res.dry = 61; } if (i > 2) { s.sh[2] = 1; s.res.tent = 38; } if (i > 3) s.res.lan = 6; s.scr = key; }
  /* the wrong-first pupil: one bad query, then Run */
  function wrongBuild(key, pack, runAct) { var B = E.bOpen(pack), ph = E.bPhase(B);
    if (WR[key + 'd']) return null;
    if (!WR[key]) { if (pack || !live1(sel('b', 'f:camp'))) return null; WR[key] = 1; return [sel('b', 'f:camp')]; }
    if (ph === 'op' && live1(sel('b', 'op:='))) return [sel('b', 'op:=')];
    if (ph === 'v' && live1(sel('b', 'v:yes'))) return [sel('b', 'v:yes')];
    WR[key + 'd'] = 1; return E.bReady(B) && live1(sel(runAct)) ? [sel(runAct)] : null; }
  function wrong() { var s = st.scr, G, q, r, id, n;
    if (s === 'hook') { G = st.hk; if (G.ph === 'play' && once('hook')) { id = PP.filter(function (p) { return p.day !== E.hookDay(G.play); })[0].id; return ['#qq-t' + id]; }
      if (G.ph === 'res' && once('hookg')) { n = E.DAYN[E.hookDay(G.play)]; id = E.hookGuess(seedFor('hook', G.play), E.hookDay(G.play)).filter(function (g) { return g !== n; })[0]; return [sel('guess', id)]; } return null; }
    if (s === 'x-fight' || s === 'x-bull') { G = st.x[s.slice(2)]; return G && G.ph === 'build' && G.i === 0 && !G.play ? wrongBuild(s, G.b, 'fire') : null; }
    if (s === 'mega') { G = st.mg; if (G.ph !== 'play') return null; if (!G.play && live1(sel('tick'))) return [sel('tick')]; return G.play === 1 && G.i === 0 ? wrongBuild('mega', G.b, 'run') : null; }
    if (s === 'x-crack' || s === 'x-fix' || s === 'x-spot') { G = st.x[s.slice(2)]; if (!G || G.ph !== 'play') return null; if (G.i === 1 && live1(sel('tick')) && once(s + 't')) return [sel('tick')]; return G.i === 0 && s !== 'x-fix' ? wrongBuild(s, G.b, 'run') : null; }
    if (s === 'dry') { G = st.dr; return G.ph === 'set' && !G.play && live1(sel('fire')) ? [sel('fire')] : null; }
    if (s === 'x-storm') { G = st.x.storm; return G && G.ph === 'set' && live1(sel('fire')) && once('storm') ? [sel('fire')] : null; }
    if (s === 'tent') { G = st.tn; return G.ph === 'me' && !G.play && live1('.qq-sb:not(.gone):not(.qq-stick)') ? ['.qq-sb:not(.gone):not(.qq-stick)'] : null; }
    if (s === 'lan' || s === 'x-lantern') { G = s === 'lan' ? st.ln : st.x.lantern; if (!G || G.ph !== 'play') return null;
      if (s === 'lan' && !G.play && live1(sel('tick'))) return [sel('tick')];
      if (G.pick < 0 && document.querySelectorAll('#stage .qq-tk[data-act="pick"]').length > 2 && once(s + 'p')) return ['.qq-tk[data-act="pick"]'];
      if (G.pick >= 0 && WR[s + 'p'] && once(s + 'n')) return [sel('name')]; return null; }
    if (/^x-/.test(s) && has(E.QKINDS, s.slice(2))) { G = st.x[s.slice(2)]; if (!G || G.ph !== 'play' || G.play) return null; q = E.quick(s.slice(2), seedFor(s.slice(2), G.play), G.i); n = q.opts.length;
      if (G.i === 1 && once(s + 'w')) return [sel('ans', (q.ans + 1) % n)];
      if (G.i === 3 && live1(sel('tick'))) return [sel('tick')]; }
    return null; }
  function fit(over) {
    var b = document.body, m = document.getElementById('stage'), was = Z + b.className + m.style.marginTop, r, z; b.classList.remove('qq-s', 'qq-xs'); m.style.zoom = ''; m.style.marginTop = ''; Z = 1;
    m.querySelectorAll('*').forEach(function (e) { if (e.closest('button') || e.classList.contains('solid')) return; for (var c = e.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { e.classList.add('solid'); return; } });
    if (over()) { b.classList.add('qq-s'); if (over()) b.classList.add('qq-xs'); }
    else if (CSS.supports && CSS.supports('zoom', '1.2')) {
      r = m.getBoundingClientRect(); z = Math.floor(Math.min(1.5, innerWidth / r.width, (innerHeight - r.top - 8) / r.height) * 20) / 20;
      if (z >= 1.1) { m.style.zoom = z; Z = z; if (over()) { m.style.zoom = ''; Z = 1; } }
      z = innerHeight - r.top - r.height * Z;
      if (z > 90) { m.style.marginTop = Math.round(z / 3 / Z) + 'px'; if (over()) m.style.marginTop = ''; }
    }
    if (Z + b.className + m.style.marginTop !== was && AFT) { try { AFT(); } catch (e) {} }
  }
  Object.keys(SCREENS).forEach(function (k) { var fn = SCREENS[k]; SCREENS[k] = function () { var o = fn.apply(this, arguments), id = k.slice(2), G = /^x-/.test(k) && k !== 'x-menu' ? st.x[id] : null;
    if (G && G.lv) { o.state += '*' + G.lv; if (G.ph === 'ready') { var sh = (G.st || 0) < G.lv ? [starHelp(id, G.lv)] : [], tu = id === 'bigtop' ? [X.timeUp] : [], bh = [].concat(o.help); o.help = bh.slice(0, 1).concat(sh.length && tu.length ? [] : bh.slice(1).slice(-1), sh, tu); } else o.stage = o.stage.replace('<i class="words"></i>', '<i class="words"></i>' + lab(f(X.starGo, { k: G.lv }), 'qq-star')); }
    AFT = (o && o.after) || null; if (!WANT) stop(); return o; }; });

  Shell.start({ name: 'j2-09', key: 'j2l9-', S: S, first: 'hook', firstScreens: ['hook', 'about'], quiet: ['hook', 'about', 'mega'], menu: 'x-menu', screens: SCREENS, pic: function () { return ''; },
    fresh: function () { return freshMain(); }, isMain: function (s) { return has(MAIN, s); }, isExtra: function (s) { return /^x-/.test(s); }, busy: function () { return false; }, fit: fit,
    before: function () { WANT = 0; }, noIdle: function () { return !!RT.key; }, onHelp: function () { },
    onLoad: function (s) { var F0 = freshMain(), m; Object.keys(F0).forEach(function (k) { if (s[k] == null) s[k] = F0[k]; }); m = /at_([a-z]+)/.exec(Shell.FLAG); if (m) jump(s, m[1]); if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu'; },
    onLeave: function () { stop(); },
    info: function () { return { step: stepKey(), x: st.x }; } });
  window.Lesson = { steps: STEPS, firstScreens: ['hook', 'about'], extras: X.tiles.map(function (t) { return t.id; }), mid: 'tent', plan: P, wrong: wrong,
    lateAt: function (i) { return i.scr === 'lan'; }, place: function () { return JSON.stringify([st.scr, st.sh, st.res, st.hk, st.mg, st.dr, st.tn, st.ln, st.x]); } };
})();
