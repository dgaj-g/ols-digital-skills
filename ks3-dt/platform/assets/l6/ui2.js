/* THE OPERATION · mechanic 2 · ui. One patient, two surgeons. Build once, patch every tick. Cause and effect on THIS screen (DFM 316c).
   URL: seat=A|B|C room=xxxx | solo=1 [bot=1 computer partner] | robot=1 (computer plays me) fast=1 seed=n at=door|table|done trio=1 lag=ms idle=ms still=1 */
(function () {
  var L = LINES, OP = OPENGINE2, U = L.ui2, $ = function (id) { return document.getElementById(id); };
  var Q = {}; location.search.slice(1).split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); Q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '1'); });
  /* THE LESSON ROUTE (spec §7): the platform hands the stage, seat and room in the hash; the query string above is the tester's
     only, and only on this machine (DFM 323: pupils never see a tester lobby). */
  var H = null; try { if (location.hash.length > 1) H = JSON.parse(decodeURIComponent(location.hash.slice(1))); } catch (e) { H = null; }
  var LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  if (!LOCAL) Q = {};
  if (H) { Q = {}; Q.at = H.stage === 'op' ? 'table' : null; if (H.seed != null) Q.seed = String(H.seed); }
  var STAGE = H ? (H.stage || 'door') : (Q.stage || 'door');
  if (['ward', 'letter', 'find', 'customers', 'own', 'boss', 'names', 'machine'].indexOf(STAGE) !== -1) { window.OPHASH = H || { stage: STAGE, seat: Q.seat || 'A', seats: (Q.seats || 'A').split(''), room: Q.room || null }; return; }
  /* V2 (spec §6): an extra job that is a second patient (Desmond, Nigel) is the same door and table, on her own, in
     this window only; its top bar says where she is and keeps the way back to the jobs. C = the V2 strings (cstrings.js). */
  var JOB = H && (STAGE === 'desmond' || STAGE === 'nigel') ? STAGE : null;
  var C = window.L6C_STRINGS, LY = window.OPLAYER;
  U.fluffMe = C.fixes.fluffMe; U.fluffThem = C.fixes.fluffThem.replace('{partner}', '{p}');
  function post(type, data) { if (window.parent === window) return; var m = { op: 1, type: type }; for (var k in data || {}) m[k] = data[k]; window.parent.postMessage(m, '*'); }
  var NAMES = (H && H.names) || null;
  var FAST = Q.fast === '1', PACE = FAST ? 0.3 : 1;
  var LAG = Q.lag != null ? +Q.lag : (FAST ? 500 : 2000), IDLE = Q.idle != null ? +Q.idle : (FAST ? 12000 : 40000), HOLDQ = Q.hold != null ? +Q.hold : null; /* V114 J1-A: hold=ms for the gates */
  var solo = Q.solo === '1', bot = Q.bot === '1', seat = Q.seat || (solo ? 'A' : null), room = Q.room, robotMe = Q.robot === '1', AT = Q.at;
  var seats = Q.trio === '1' ? ['A', 'B', 'C'] : (solo && !bot ? ['A'] : ['A', 'B']);
  var live = false; /* true: the Firebase room (the lesson route, or the tester with fire=1) */
  if (H) { seats = (H.seats && H.seats.length) ? H.seats : ['A']; seat = H.seat || 'A'; room = H.room || null; solo = seats.length < 2 || !room; live = !solo; }
  else if (!LOCAL) { solo = true; seat = 'A'; seats = ['A']; }
  else if (Q.fire === '1' && room) live = true;
  if (Q.still === '1') document.documentElement.classList.add('still');
  var clock = { now: function () { return Date.now(); }, setTimeout: function (f, ms) { return setTimeout(f, ms); } };
  function seeded(s) { s = s >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  var rnd = Q.seed ? seeded(+Q.seed) : Math.random;
  var base = location.pathname.split('/').pop() || 'operation-test-2.html';
  function qs(o) { var keep = ['fast', 'lag', 'idle', 'hold', 'seed', 'trio', 'robot', 'still']; var out = []; for (var k in o) if (o[k] != null) out.push(k + '=' + encodeURIComponent(o[k])); keep.forEach(function (k) { if (Q[k] != null && o[k] == null) out.push(k + '=' + encodeURIComponent(Q[k])); }); return base + '?' + out.join('&'); }
  function words(t) { return (t || '').split(/\s+/).filter(Boolean).length; }
  function pace(t) { return (1200 + 350 * words(t)) * PACE; }
  /* V101 (fault u): in a short window the page scrolls and the job line (#bar) stays over its foot, and in the extras
     a strip (#xtop) stays over its top. A thing a pupil must see is brought out from under both (live 29 Nov at 1093x545:
     the seventh job card sat under the job line, short of the window's edge, so it was never brought up). */
  function bringIn(el) {
    if (!el) return null;
    var r = el.getBoundingClientRect(), bar = $('bar'), xt = $('xtop'), foot = window.innerHeight, top = 0;
    if (bar && bar.offsetParent && !bar.contains(el) && !el.contains(bar)) foot = Math.min(foot, bar.getBoundingClientRect().top);
    if (xt && !xt.hidden && !xt.contains(el)) top = Math.max(top, xt.getBoundingClientRect().bottom);
    if (r.top < top || r.bottom > foot) { try { el.scrollIntoView({ block: 'nearest' }); } catch (e) {} r = el.getBoundingClientRect(); }
    /* a thing taller than the gap keeps its top clear of the strip (1366x460, second patient: the question and the first
       job card sat under #xtop, so 6 of 7 cards were seen) */
    if (r.top < top - 1) { window.scrollBy(0, r.top - top); r = el.getBoundingClientRect(); }
    return r;
  }
  /* ---------- lobby ---------- */
  $('openpair').textContent = U.lobby.pair; $('openbot').textContent = U.lobby.robot; $('opensolo').textContent = U.lobby.solo; $('lobbynote').textContent = U.lobby.note;
  if (!seat && LOCAL && !H) {
    $('openpair').onclick = function () { var r = Math.random().toString(36).slice(2, 6); var w = Math.round(screen.availWidth / 2); window.open(qs({ seat: 'B', room: r }), 'op-B', 'width=' + w + ',height=' + screen.availHeight + ',left=' + w + ',top=0'); location.replace(qs({ seat: 'A', room: r })); };
    $('openbot').onclick = function () { location.replace(qs({ solo: 1, bot: 1 })); };
    $('opensolo').onclick = function () { location.replace(qs({ solo: 1 })); };
    document.title = 'ready'; window.OPUI = { stage: 'lobby' }; return;
  }
  if (!seat) { solo = true; seat = 'A'; seats = ['A']; }
  $('lobby').classList.remove('on');
  /* ---------- bus ---------- */
  function makeChannelBus(room, lag) {
    var id = Math.random().toString(36).slice(2), n = 0, seen = {}, hs = [], key = 'op2-' + room;
    var bc = ('BroadcastChannel' in window) ? new BroadcastChannel(key) : null;
    function deliver(m) { if (!m || !m.id || seen[m.id]) return; seen[m.id] = 1; setTimeout(function () { hs.forEach(function (h) { h(m); }); }, lag); }
    if (bc) bc.onmessage = function (e) { deliver(e.data); };
    window.addEventListener('storage', function (e) { if (e.key === key && e.newValue) { try { deliver(JSON.parse(e.newValue)); } catch (_) { } } });
    return { on: function (h) { hs.push(h); }, send: function (type, data) { var m = Object.assign({ type: type, t: Date.now(), id: id + '-' + (++n) }, data); if (bc) bc.postMessage(m); try { localStorage.setItem(key, JSON.stringify(m)); } catch (_) { } } };
  }
  /* ---------- the live room (spec §4): Firebase, no sign-in; never a dead screen ---------- */
  /* the blocked link (spec §6.5): seat A's PC runs both surgeons; seat B is sent to A by her real first name */
  var FALLBACK = false;
  function firstOf(s) { var i = seats.indexOf(s), n = NAMES && NAMES[i]; return n ? String(n).trim().split(/\s+/)[0] : L.callsigns[s]; }
  function fbText(w) { var F = C.fixes; return w === 'B' ? F.fallbackPC + ' ' + F.fallbackGo.replace('{name}', firstOf('A')) : F.fallbackMe.replace('{name}', firstOf('B')); }
  function awayCard() {
    $('awaysay').textContent = fbText('B'); $('awaybtn').textContent = C.fixes.fallbackButton;
    if (LY) LY.job(C.job.intro.replace('{btn}', C.fixes.fallbackButton), C.help.opAway.map(function (l) { return l.replace('{name}', firstOf('A')); }), LY.press($('awaybtn')));
  }
  function openLive() {
    var hs = [], fb = null, timer;
    var w = { on: function (h) { hs.push(h); }, send: function (t, d) { if (fb && !FALLBACK) fb.send(t, d); } };
    try {
      if (!window.firebase || !window.LIVE_CONFIG || !window.OPLIVE) throw new Error('files');
      var app = firebase.apps.length ? firebase.app() : firebase.initializeApp(window.LIVE_CONFIG);
      fb = OPLIVE.makeFireBus(app.database(), room, seat);
      fb.on(function (m) { if (!FALLBACK) hs.forEach(function (h) { h(m); }); });
      window.OPBUS = fb;
    } catch (e) { fb = null; }
    if (!fb || (H && H.fallback)) { setTimeout(goFallback, 0); return w; }
    timer = setTimeout(function () { if (!fb.connected()) goFallback(); }, OPLIVE.FALLBACK_MS);
    fb.whenConnected(function () { clearTimeout(timer); });
    return w;
  }
  function goFallback() {
    if (FALLBACK) return; FALLBACK = true; post('fallback');
    if (window.OPBUS) window.OPBUS.close();
    if (seat !== 'A') { $('door').classList.remove('on'); $('app').hidden = true; $('tour').hidden = true; $('away').hidden = false; awayCard(); document.title = 'ready'; return; }
    /* seat A's PC runs both surgeons, taking turns, part by part */
    var pair = ['A', 'B'], lb = OP.makeLocalBus(150, clock), ea = lb.endpoint(), eb = lb.endpoint();
    var stage = S.stage; E = OP.makeEngine({ seat: 'A', seats: pair, bus: ea, rnd: rnd, clock: clock, idleMs: IDLE, holdMs: 1e12, nudgeMs: 1e12 }); /* V114: one PC taking turns, so no hold release or nudge */ ea.on(E.receive);
    EB = OP.makeEngine({ seat: 'B', seats: pair, bus: eb, rnd: rnd, clock: clock, idleMs: IDLE, holdMs: 1e12, nudgeMs: 1e12 }); eb.on(EB.receive);
    if (stage !== 'door') { E.begin(); EB.begin(); }
    S = E.S; E.hello(); EB.hello(); turns.on = true; turns.n = 0; resetSpeech(); cardsFor = null; last.chart = ''; last.strip = ''; $('team').innerHTML = teamHTML(); render();
  }
  var turns = { on: false, n: 0 };
  function turnTick() { /* the part is back in: hand the PC to the other surgeon */
    if (!turns.on || S.stage !== 'op' || S.my.out) return; var n = E.sealedCount(); if (n === turns.n) return; turns.n = n;
    var t = E; E = EB; EB = t; S = E.S; sp.seen = S.said.length; sp.q = []; cardsFor = null; last.chart = ''; last.strip = ''; $('team').innerHTML = teamHTML();
  }
  var E, EB, robot, robotB, bus;
  if (solo) {
    bus = OP.makeLocalBus(LAG, clock); var epA = bus.endpoint(); E = OP.makeEngine({ seat: 'A', seats: seats, bus: epA, rnd: rnd, clock: clock, idleMs: IDLE, holdMs: HOLDQ }); epA.on(E.receive);
    if (bot) { var epB = bus.endpoint(); EB = OP.makeEngine({ seat: 'B', seats: seats, bus: epB, rnd: rnd, clock: clock, idleMs: IDLE, holdMs: HOLDQ }); epB.on(EB.receive); robotB = OP.makeRobot(EB, rnd, clock, FAST ? 0.35 : 1); EB.hello(); }
  } else if (live) {
    bus = openLive(); E = OP.makeEngine({ seat: seat, seats: seats, bus: bus, rnd: rnd, clock: clock, idleMs: IDLE, holdMs: HOLDQ }); bus.on(E.receive);
  } else { bus = makeChannelBus(room, LAG); E = OP.makeEngine({ seat: seat, seats: seats, bus: bus, rnd: rnd, clock: clock, idleMs: IDLE, holdMs: HOLDQ }); bus.on(E.receive); }
  if (robotMe) robot = OP.makeRobot(E, rnd, clock, FAST ? 0.35 : 1);
  var S = E.S, P = function () { return L.patients[S.pid]; };
  if (JOB) { E.setRound(JOB === 'desmond' ? 1 : 2); if (LY) LY.top(H.extras && H.extras.title); }
  else if (H && H.round > 0) E.setRound(+H.round);
  E.hello(); var helloTimer = setInterval(function () { if (S.others.every(function (s) { return S.presence[s].here; })) clearInterval(helloTimer); else E.hello(); }, 1500);
  /* ---------- face (carried from mechanic 1: it was never the fault) ---------- */
  var face = window.OPFACE;
  var faceKey = null; function setFace(el, mood, shake) { var k = el.id + mood + (shake ? '!' : ''); if (k === faceKey && !shake) return; faceKey = k; el.innerHTML = face(mood); if (shake) el.firstElementChild.classList.add('shake'); }
  var NAME = { mem: 'memory', drive: 'storage drive', cpu: 'processor', gpu: 'graphics card', fan: 'fan', psu: 'power supply', board: 'motherboard' };
  /* ---------- build once ---------- */
  var ORDER = OP.shuffle(['mem', 'drive', 'cpu', 'gpu', 'fan', 'psu', 'board', 'fluff'], rnd);
  function build() {
    $('stages').innerHTML = U.stages.map(function (s, i) { return '<span data-i="' + i + '">' + s + '</span>'; }).join('');
    $('team').innerHTML = teamHTML(); $('touragain').textContent = C.layer.helpBtn; $('joblead').textContent = C.layer.jobLead; $('doornext').textContent = U.tourNext; $('lobbylab').textContent = U.lobby.lab;
    var h = ''; ORDER.forEach(function (p) {
      h += '<button class="slot" data-part="' + p + '" type="button" aria-label="' + (p === 'fluff' ? 'a bit of fluff' : 'a part') + '">' + '<img src="../img/l6/' + p + '.jpg" alt="" draggable="false">' + '<span class="badge"></span><span class="name"></span><span class="tick">✓</span></button>';
    }); $('slots').innerHTML = h;
    var ln = ''; for (var i = 0; i < 7; i++) ln += '<div class="ln" data-i="' + i + '"><span class="num">' + (i + 1) + '</span><span class="body"><span class="dots">' + U.emptyLine + '</span></span></div>'; $('lines').innerHTML = ln;
    $('beginbtn').textContent = U.begin; $('againbtn').textContent = U.again2; $('caselab').textContent = E.fmt(U.caselab);
    /* V102 (29 Nov live paired walk): in a short window too (a school PC gives a 540px frame) the partner's line sits in the job line's bar, just before the green help;
       under the chart it went under the job line once the chart grew */
    var mq = window.matchMedia('(max-width:1000px),(max-height:620px)'); function place() { var st = $('strip'); if (mq.matches) $('bar').insertBefore(st, $('touragain')); else $('chartcol').appendChild(st); } place(); mq.addEventListener('change', place);
    $('slots').querySelectorAll('.slot').forEach(function (b) { b.querySelectorAll('.badge,.name,.tick').forEach(function (x) { x.style.display = 'none'; }); });
  }
  /* ---------- speech: paced, one line at a time, never skipped ---------- */
  var sp = { q: [], cur: null, until: 0, seen: 0, lastTag: '' };
  function speechTick(now) {
    while (sp.seen < S.said.length) { sp.q.push(S.said[sp.seen++]); }
    if (sp.q.length && (!sp.cur || now >= sp.until)) { sp.cur = sp.q.shift(); sp.until = now + pace(sp.cur.tag === 'quiet' ? U.quiet : sp.cur.text); showLine(sp.cur); }
  }
  function showLine(e) {
    var quiet = e.tag === 'quiet'; var text = quiet ? E.fmt(U.quiet) : e.text;
    $('bwho').textContent = P().name; $('say').textContent = text; $('bubble').classList.toggle('quiet', quiet); $('bubble').classList.remove('empty');
    if (e.tag === 'idle') { $('instr').classList.remove('pulse'); void $('instr').offsetWidth; $('instr').classList.add('pulse'); }
    sp.lastTag = e.tag;
  }
  function resetSpeech() { sp.q = []; sp.cur = null; sp.until = 0; sp.seen = 0; $('say').textContent = ''; $('bubble').classList.add('empty'); }
  /* ---------- door ---------- */
  /* V2 (D1): two cards of 25 words or fewer. Card 1: who she is and the patient. Next. Card 2: what is inside, who is at
     the table, Begin the operation. The help keeps the lines the cards dropped (help.door). */
  var door = { shown: false, t0: 0, timers: [], card: 1 };
  function doorKick() { if (JOB) return ''; var o = S.others.length; return (o === 0 ? C.top.solo : o === 1 ? C.top.pair : C.top.you).replace('{me}', S.me); }
  function showDoor() {
    door.shown = true; door.card = 1; door.t0 = clock.now(); door.timers.forEach(clearTimeout); door.timers = [];
    $('door').classList.add('on'); $('door').classList.remove('c2'); $('app').hidden = true; resetSpeech();
    $('doorface').innerHTML = face('happy'); $('doorname').textContent = P().name; $('doorwho').textContent = P().name; $('doorsay').textContent = P().open[0];
    $('doorkick').textContent = doorKick();
    var ps = $('goal').querySelectorAll('p'); ps.forEach(function (p) { p.classList.remove('on'); p.textContent = ''; }); $('begin').classList.remove('on');
    $('together').hidden = true; $('beginbtn').hidden = true; $('alonebtn').hidden = true; $('doornext').hidden = false;
    door.ready = false;
    var txt = E.fmt(U.door[0]);
    door.timers.push(setTimeout(function () { ps[0].textContent = txt; ps[0].classList.add('on'); door.ready = true; doorBegin(); }, pace(P().open[0]) * 0.6));
    doorJob(); document.title = 'ready';
  }
  function doorCard2() {
    door.card = 2; $('door').classList.add('c2');
    var ps = $('goal').querySelectorAll('p'); ps[0].textContent = E.fmt(C.fixes.doorInside); ps[0].classList.add('on');
    $('doornext').hidden = true; $('beginbtn').hidden = false; $('together').hidden = false;
    var o = S.others;
    door.togetherHtml = bold(E.fmt(o.length === 0 ? C.op.alone : o.length === 1 ? C.op.together : C.op.together3, { p: L.callsigns[o[0]], q: L.callsigns[o[1]] }));
    $('together').innerHTML = door.togetherHtml;
    doorBegin();
  }
  function doorJob() {
    if (!LY || !door.shown) return;
    var btn = door.card === 1 ? $('doornext') : (!$('alonebtn').hidden ? $('alonebtn') : $('beginbtn'));
    /* V108 (S1): Show me is at most three steps (the together line is on the card itself) */
    var lines = C.help.door.map(function (l) { return E.fmt(l); });
    LY.job(C.job.intro.replace('{btn}', btn.textContent), lines, LY.press(btn));
  }
  function allHere() { return solo || turns.on || S.others.every(function (s) { return S.presence[s].here || S.presence[s].gone; }); }
  /* a partner the room has heard nothing from for LATE_MS: never arrived, or her PC went (DFM: no one-way doors) */
  var LATE_MS = 40000;
  function late(s) { return !!(live && !FALLBACK && window.OPBUS && OPBUS.quietFor && !S.presence[s].here && OPBUS.quietFor(s) > LATE_MS); }
  function doorBegin() {
    if (!door.shown) return; var here = allHere();
    cls($('begin'), 'on', door.ready);
    if (door.card === 1) { $('doornext').disabled = !door.ready; doorJob(); return; }
    var away = S.others.filter(function (s) { return !S.presence[s].here; }), lateAll = !here && away.every(late);
    door.lateOk = lateAll && away.length < S.others.length; /* a trio: go on with the partner who is here */
    door.canAlone = lateAll && !door.lateOk && !!(H && H.alone && STAGE === 'door'); /* nobody came: the lesson's own way on */
    $('beginbtn').disabled = door.sent || !(here || door.lateOk);
    var ab = $('alonebtn'); ab.hidden = !door.canAlone; ab.disabled = !!door.sent; if (door.canAlone && ab.textContent !== H.alone.label) ab.textContent = H.alone.label;
    var html = !away.length ? door.togetherHtml : bold(away.map(function (s) { return E.fmt(U.presence.away, { p: L.callsigns[s] }); }).join(' ')) + (door.canAlone ? ' ' + esc(H.alone.say) : '');
    if ($('together').innerHTML !== html) $('together').innerHTML = html;
    doorJob();
  }
  $('doornext').onclick = function () { if (door.ready && door.card === 1) doorCard2(); };
  function esc(t) { return String(t || '').replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function hideDoor() { door.shown = false; door.timers.forEach(clearTimeout); if (LY) LY.off(); $('door').classList.remove('on'); $('app').hidden = false; $('bubble').classList.add('empty'); showParts(); }
  /* V101 (fault u, 1366x460 and 683x540): the job line says "Click a part to take it out." When the table opens (and
     when the tour ends) the parts are brought out from under the job line; before, a short window showed none of them. */
  function showParts() { setTimeout(function () { if (!(TOUR && TOUR.active()) && !$('app').hidden) bringIn($('slots')); }, 80); }
  function bold(t) { return t.replace(/Dr \w+/g, function (m) { return '<b class="' + (m === S.me ? 'me' : 'them') + '">' + m + '</b>'; }); }
  /* V108 (T1): a tour step is at most 10 words; a three says it in one sentence (teamTrio), as three callsigns are 6 words */
  function teamHTML() { var o = S.others; if (o.length > 1 && U.teamTrio) return bold(E.fmt(U.teamTrio.replace('{s}', S.me), { p: L.callsigns[o[0]], q: L.callsigns[o[1]] })); return bold(E.fmt(U.team, { p: S.me }) + ' ' + E.fmt(o.length === 0 ? U.teamAlone : o.length === 1 ? U.teamWith : U.teamWith3, { p: L.callsigns[o[0]], q: L.callsigns[o[1]] })); }
  /* ---------- the spotlight tour (DFM 322): each area lit in turn, one sentence, Next; once, reopenable ---------- */
  var TOUR = (function () {
    var KEY = 'op2.tour.seen', steps = [], i = -1, on = false;
    function enabled() { if (Q.tour === '0' || (AT && !H)) return false; if (Q.tour === '1') return true; try { return !localStorage.getItem(KEY); } catch (e) { return true; } }
    function build() {
      steps = []; var o = S.others;
      (S.stage === 'op' && S.my.out ? (S.my.out === 'board' ? U.tourBoard : U.tourCards) : U.tour).forEach(function (t) {
        if (t.pair && !o.length) return;
        var html = t.at === 'team' ? teamHTML() : t.at === 'strip' ? bold(E.fmt(o.length === 1 ? U.tourStrip : U.tourStrip3, { p: L.callsigns[o[0]], q: L.callsigns[o[1]] })) : E.fmt(t.say);
        steps.push({ at: t.at, html: html });
      });
    }
    function fits(b, W, H) { return b.left >= 16 && b.top >= 12 && b.left + b.w <= W - 16 && b.top + b.h <= H - 12; }
    function place() {
      var s = steps[i]; if (!s) return; var el = $(s.at); var r = el.getBoundingClientRect(), pad = 8;
      /* V101: a short window scrolls (fault u); the lit area is brought on screen first */
      r = bringIn(el);
      var spot = $('spot'); spot.style.left = (r.left - pad) + 'px'; spot.style.top = (r.top - pad) + 'px'; spot.style.width = (r.width + 2 * pad) + 'px'; spot.style.height = (r.height + 2 * pad) + 'px';
      $('tourstep').textContent = U.tourStep.replace('{n}', i + 1).replace('{t}', steps.length); $('toursay').innerHTML = s.html; $('tournext').textContent = i === steps.length - 1 ? U.tourStart : U.tourNext;
      var box = $('tourbox'), W = window.innerWidth, H = window.innerHeight, bw = box.offsetWidth, bh = box.offsetHeight, gap = 14;
      var sl = r.left - pad, st = r.top - pad, sr = r.right + pad, sb = r.bottom + pad;
      var cx = Math.max(16, Math.min(sl, W - bw - 16));
      var cands = [{ left: cx, top: sb + gap }, { left: cx, top: st - gap - bh }, { left: sr + gap, top: Math.max(12, Math.min(st, H - bh - 12)) }, { left: sl - gap - bw, top: Math.max(12, Math.min(st, H - bh - 12)) }];
      var pick = null; for (var k = 0; k < cands.length && !pick; k++) { var c = cands[k]; c.w = bw; c.h = bh; if (fits(c, W, H)) pick = c; }
      if (!pick) pick = { left: Math.max(16, (W - bw) / 2), top: Math.max(12, H - bh - 12) };
      box.style.left = pick.left + 'px'; box.style.top = pick.top + 'px';
      S.lastAct = clock.now();
    }
    function start() { build(); if (!steps.length) return; i = 0; on = true; $('tour').hidden = false; place(); }
    function end() { on = false; i = -1; $('tour').hidden = true; try { localStorage.setItem(KEY, '1'); } catch (e) {} S.lastAct = clock.now(); showParts(); }
    function next() { i++; if (i >= steps.length) end(); else place(); }
    $('tournext').onclick = next; $('touragain').onclick = function () { if (S.stage !== 'door') start(); };
    window.addEventListener('resize', function () { if (on) place(); });
    window.addEventListener('scroll', function () { if (on) place(); }, { passive: true });
    return { enabled: enabled, start: start, end: end, next: next, active: function () { return on; }, step: function () { return i; }, steps: function () { return steps; } };
  })();
  $('beginbtn').onclick = function () {
    if (door.sent || door.card !== 2 || !(allHere() || door.lateOk)) return;
    if (H && STAGE === 'door') { door.sent = true; $('beginbtn').disabled = true; post('begin'); return; }
    if (turns.on && EB) EB.begin();
    if (E.begin()) { hideDoor(); render(); if (TOUR.enabled()) TOUR.start(); }
  };
  /* ---------- her hand: tap, or a drag that starts on a part (a teacher will drag) ---------- */
  var press = null;
  $('slots').addEventListener('pointerdown', function (e) { var b = e.target.closest('.slot'); if (!b) return; press = { part: b.dataset.part, t: clock.now() }; e.preventDefault(); });
  window.addEventListener('pointerup', function () { if (!press) return; var p = press; press = null; if (clock.now() - p.t <= 1500) act(p.part); });
  window.addEventListener('pointercancel', function () { press = null; });
  $('slots').addEventListener('click', function (e) { if (e.detail !== 0) return; var b = e.target.closest('.slot'); if (b) act(b.dataset.part); }); /* keyboard */
  $('slots').addEventListener('dragstart', function (e) { e.preventDefault(); });
  var cardsFor = null, wrongLocal = {};
  function act(part) {
    var r = E.tap(part); var b = $('slots').querySelector('[data-part="' + part + '"]');
    if (r === 'board') { setFace($('facewrap'), 'happy', true); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    if (r === 'theirs' || r === 'sealed') { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    render();
  }
  $('cardlist').addEventListener('click', function (e) { var c = e.target.closest('.card'); if (!c || c.classList.contains('wrong')) return; var r = E.card(c.dataset.key); if (r === 'wrong') { c.classList.add('wrong'); wrongLocal[c.dataset.key] = 1; } render(); });
  $('alonebtn').onclick = function () { if (door.sent || !door.canAlone) return; door.sent = true; $('alonebtn').disabled = true; $('beginbtn').disabled = true; post('alone'); };
  $('againbtn').onclick = function () { if (E.again()) { if (turns.on && EB) { EB.setRound(S.round); turns.n = 0; } cardsFor = null; post('save', { round: S.round }); showDoor(); } };
  /* ---------- render: patch, never rebuild ---------- */
  var last = { bar: '', count: -1, chart: '', strip: '', stage: '', face: '', pr: '' };
  function cls(el, name, on) { if (el.classList.contains(name) !== !!on) el.classList.toggle(name, !!on); }
  function render() {
    var now = clock.now(), pr = E.prompt();
    if (FALLBACK && seat !== 'A') return;
    if (S.stage === 'door') { if (!door.shown) showDoor(); doorBegin(); } else if (door.shown || $('app').hidden) hideDoor();
    var stage = S.stage === 'door' ? 0 : S.stage === 'done' ? 2 : 1;
    $('stages').querySelectorAll('span').forEach(function (s, i) { cls(s, 'lit', i === stage); });
    /* face: her own cut, nothing else */
    var mood = S.my.out && S.my.out !== 'board' ? S.my.out : 'happy'; setFace($('facewrap'), mood, false);
    /* slots */
    $('slots').querySelectorAll('.slot').forEach(function (b) {
      var p = b.dataset.part;
      if (p === 'fluff') { var cl = S.fluff !== 'in', nm = b.querySelector('.name'); cls(b, 'clean', cl); nm.style.display = cl ? '' : 'none'; if (cl && nm.textContent !== C.fixes.fluffTile) nm.textContent = C.fixes.fluffTile; return; }
      var x = S.parts[p]; var mineOut = x.status === 'out' && x.by === S.seat, theirs = x.status === 'out' && x.by !== S.seat, sealed = x.status === 'sealed';
      cls(b, 'out', mineOut && p !== 'board'); cls(b, 'theirs', theirs); cls(b, 'sealed', sealed); cls(b, 'told', sealed && x.told);
      var badge = b.querySelector('.badge'), name = b.querySelector('.name'), tick = b.querySelector('.tick');
      badge.style.display = theirs ? '' : 'none'; if (theirs && badge.textContent !== L.callsigns[x.by]) badge.textContent = L.callsigns[x.by];
      name.style.display = sealed ? '' : 'none'; if (sealed && name.textContent !== NAME[p]) name.textContent = NAME[p];
      tick.style.display = sealed ? '' : 'none';
    });
    /* chart */
    var key = S.chart.join() + '|' + S.pid; if (key !== last.chart) {
      last.chart = key; $('charttitle').textContent = E.fmt(U.chart); $('chartsub').textContent = U.chartSub;
      $('lines').querySelectorAll('.ln').forEach(function (ln, i) {
        var p = S.chart[i], body = ln.querySelector('.body');
        if (!p) { body.innerHTML = '<span class="dots">' + U.emptyLine + '</span>'; ['.by', '.job'].forEach(function (c) { var e = ln.querySelector(c); if (e) e.remove(); }); return; }
        var x = S.parts[p]; body.innerHTML = '<img src="../img/l6/' + p + '.jpg" alt=""><span class="sent">' + E.fmt(L.jobs[p].line).replace('{part}', '<b>' + NAME[p] + '</b>') + '</span>';
        var job = ln.querySelector('.job'); if (job) job.remove();
        var by = ln.querySelector('.by'); if (!by) { by = document.createElement('span'); by.className = 'by'; ln.appendChild(by); } var mine = x.by === S.seat; by.textContent = E.fmt(x.told ? (mine ? U.toldMe : U.toldBy) : (mine ? U.foundMe : U.foundBy), { p: L.callsigns[x.by] }); cls(by, 'me', mine);
      });
    }
    var n = E.sealedCount(); if (n !== last.count) { last.count = n; $('count').textContent = E.fmt(U.count, { n: n }); }
    /* strip */
    var strip = $('strip'); if (!S.others.length) strip.hidden = true; else {
      var txt = S.stage === 'done' && !H ? E.fmt(S.others.length === 1 ? U.reveal : U.reveal3) : E.presence().map(function (x) { return x.text; }).join('\n');
      if (txt !== last.strip) { last.strip = txt; strip.innerHTML = txt.split('\n').map(function (t) { return '<div>' + t.replace(/^(Dr \w+)/, '<b>$1</b>') + '</div>'; }).join(''); }
    }
    /* cards */
    var showCards = S.stage === 'op' && !!S.my.out; cls($('cards'), 'on', showCards);
    if (showCards && cardsFor !== S.my.out) {
      cardsFor = S.my.out; wrongLocal = {}; var board = cardsFor === 'board';
      $('cardimg').src = '../img/l6/' + cardsFor + '.jpg'; $('cardcap').textContent = board ? U.stays : U.took; $('cardh').textContent = board ? U.whichBoard : U.which;
      $('cardlist').innerHTML = E.cards().map(function (c) { return '<button class="card" type="button" data-key="' + c.key + '">' + c.job + '</button>'; }).join('');
      /* V101 (fault u): in a short window the page scrolls; it is brought to the whole set of job cards */
      setTimeout(function () { bringIn($('cards')); }, 60);
    }
    /* 31 Dec 2026 clarity: her words are the clue, and the cards cover her face: the last thing she said about this part is kept beside the cards */
    if (showCards) { var hd = ''; for (var hi = S.said.length - 1; hi >= 0 && !hd; hi--) { var he = S.said[hi]; if (/^(pulled|pulled2|refuse|no)$/.test(he.tag)) hd = he.text; else if (he.tag === 'quiet') hd = E.fmt(U.quiet); } if (last.heard !== hd) { last.heard = hd; $('cardsay').innerHTML = '<b></b><span></span>'; $('cardsay').firstChild.textContent = hd === E.fmt(U.quiet) ? '' : E.fmt(U.heard) + ' '; $('cardsay').lastChild.textContent = hd; } }
    if (!showCards) cardsFor = null;
    /* bar */
    var barText = H && S.stage === 'done' ? C.job.intro.replace('{btn}', $('nextbtn').textContent) : pr.text;
    if (barText !== last.bar) { last.bar = barText; $('instr').textContent = barText; cls($('instr'), 'sting', /again|lost|theirs|sealed|freed|cardWait/.test(pr.kind)); }
    /* done */
    var done = S.stage === 'done'; cls($('done'), 'on', done);
    if (done && last.stage !== 'done') {
      $('doneh').textContent = U.done;
      /* V2 (D5): in the lesson her own count only (the names are revealed at the contest's result); taking turns, both */
      /* V108 (N1, 1 Dec live walk): a part the patient told her is not a job she found; found counts only hers, and the
         told ones are said in a line of their own (S.counts still holds every part each seat sealed, for the save) */
      var foundBy = function (s) { return S.chart.filter(function (p) { return S.parts[p].by === s && !S.parts[p].told; }).length; };
      var toldBy = function (ss) { return S.chart.filter(function (p) { return S.parts[p].told && ss.indexOf(S.parts[p].by) !== -1; }).length; };
      var toldLine = function (n) { return n === 0 ? '' : ' ' + E.fmt(n === 1 ? C.op.told1 : C.op.toldN, { n: n }); };
      if (H && !turns.on) $('donep').textContent = E.fmt(C.op.found, { p: 'You', n: foundBy(S.seat) }) + toldLine(toldBy([S.seat]));
      else $('donep').textContent = S.seats.map(function (s) { return E.fmt(H ? C.op.found : U.found, { p: L.callsigns[s], n: foundBy(s) }); }).join(' ') + toldLine(toldBy(S.seats));
      if (H) { $('donereveal').textContent = ''; $('againbtn').hidden = true; } else revealNames();
      $('donenote').textContent = S.others.length && !H ? U.revealNote : '';
      post('done', { save: { pid: S.pid, round: S.round, seats: S.seats, counts: S.counts, chart: S.chart.map(function (p) { return { part: p, by: S.parts[p].by, told: !!S.parts[p].told }; }) } });
      /* V101 (fault u): in a short window the page scrolls; it is brought to the finished panel and its button */
      setTimeout(function () { bringIn($('done')); }, 60);
    }
    last.stage = S.stage;
    speechTick(now);
    var hint = S.others.length && !solo && !H ? U.lobby.note : ''; if ($('hint').textContent !== hint) $('hint').textContent = hint;
    var ln = turns.on ? fbText('A') : ''; if ($('livenote').textContent !== ln) { $('livenote').textContent = ln; $('livenote').hidden = !ln; cls($('app'), 'fb', !!ln); }
  }
  /* the real names, from the platform once the chart is complete (as Lesson 1's reveal) */
  function revealNames() {
    var o = turns.on ? [] : S.others, el = $('donereveal');
    if (!o.length) { el.textContent = ''; return; }
    if (H && !NAMES) { el.textContent = ''; return; }
    var nm = function (s) { var i = S.seats.indexOf(s); return NAMES && NAMES[i] ? NAMES[i] : L.callsigns[s]; };
    el.textContent = E.fmt(o.length === 1 ? U.reveal : U.reveal3, { p: nm(o[0]) }).replace(L.callsigns[o[1]] || '\u0000', o[1] ? nm(o[1]) : '');
  }
  window.addEventListener('message', function (e) {
    var m = e.data; if (e.source !== window.parent || !m || m.op !== 1) return;
    if (m.type === 'names' && m.names) { NAMES = m.names; if (S.stage === 'done' && !H) revealNames(); if (FALLBACK && seat !== 'A') awayCard(); }
  });
  if (H) { $('nextbtn').textContent = JOB ? (H.extras && H.extras.back) || C.hub.back : C.fixes.opDone; $('nextbtn').hidden = false; $('nextbtn').onclick = function () { post('next'); }; $('awaybtn').textContent = C.fixes.fallbackButton; $('awaybtn').onclick = function () { post('next'); }; }
  build();
  var cardsOnce = false;
  /* mid-operation, a partner gone quiet for GONE_MS: the part in her hand goes back in, so the patient can still be finished */
  function goneTick() {
    if (!live || FALLBACK || !window.OPBUS || !OPBUS.quietFor || S.stage === 'door' || S.stage === 'done') return;
    S.others.forEach(function (s) {
      var q = OPBUS.quietFor(s);
      if (!S.presence[s].gone && q > OPLIVE.GONE_MS) E.gone(s);
      /* V101 (29 Nov live walk): her beats came back (screen woke, tab came back) but a gone partner was only
         marked here again by her next MOVE, so two idle pupils both read "not here". Ask: her reply marks her here. */
      else if (S.presence[s].gone && q < BACK_FRESH_MS && Date.now() - backAskAt > BACK_ASK_MS) { backAskAt = Date.now(); E.hello(); }
    });
  }
  var backAskAt = 0, BACK_FRESH_MS = 10000, BACK_ASK_MS = 3000;
  function loop() { if (FALLBACK && seat !== 'A') return; goneTick(); E.tick(); if (EB) { EB.tick(); if (robotB && !TOUR.active()) robotB.tick(); } if (robot) robot.tick(); turnTick(); render(); }
  setInterval(loop, 100);
  /* jumps for the look and the harness */
  if (AT === 'table' || AT === 'done') { E.begin(); }
  if (AT === 'done') { OP.PARTS.forEach(function (p) { E.tap(p); E.card(p); }); }
  render(); document.title = 'ready';
  /* the lesson route: her Begin was on the door page, so the tour Begin starts (spec §3.1, DFM 322) opens here, at the table.
     After a beat, so a seat sent to her partner's PC (goFallback, queued above) is not toured over the away card */
  if (H && AT === 'table') setTimeout(function () { if (!(FALLBACK && seat !== 'A') && S.stage === 'op' && TOUR.enabled()) TOUR.start(); }, 0);
  post('ready', { stage: STAGE });
  window.OPUI = { tour: TOUR, get E() { return E; }, get EB() { return EB; }, get S() { return S; }, fallback: function () { return FALLBACK; }, goFallback: goFallback, act: act, card: function (k) { var r = E.card(k); render(); return r; }, begin: function () { var r = E.begin(); render(); return r; }, render: render, speech: sp, Q: Q };
})();
