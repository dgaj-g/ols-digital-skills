/* The shared lesson shell (J1 L7, J2 L7, J3 L8). It is the live J3 Lesson 7 page's shell with the drawing box taken out:
   the strip (title, parts of the hour, minutes left, Pause, the end button), the job line with "Stuck? Show me",
   the help band that rings the next control, the idle nudges, the welcome-back veil,
   the end questions, "how did it go" and the save to the platform.

   A lesson page loads strings.js, engine.js, sound.js, then this file, then lesson.js. lesson.js calls
   Shell.start({ name, key, S, first, firstScreens, menu, screens, fresh, isMain, isExtra, ... }).
   The platform asks its own warm-up questions after the opening, so the page has none.

   The platform puts her place after the # as JSON: { who, words, first?, saved?, reset? }.
   Test flags (new, fast, late, idle) come after the # or in ?f= . ?speed=N makes the hour clock run N times faster.
   The page tells the platform: { hour: 1, lesson: name, type: 'save' | 'end' | 'done' | 'badge', ... }. */
(function (g) {
  'use strict';
  var L = null, S = null, st = null, CUR = {};
  var PLACE = null, QS = new URLSearchParams(location.search), FLAG = QS.get('f') || '';
  try { var H0 = decodeURIComponent(location.hash.slice(1)); if (H0.charAt(0) === '{') PLACE = JSON.parse(H0); else FLAG += H0; } catch (e) {}
  var FRAMED = !!PLACE && g.parent !== g, SPEED = Math.max(1, +(QS.get('speed') || 1)), FIRST = !!(PLACE && PLACE.first), FAST = /fast/.test(FLAG);
  var IDLE = /idle/.test(FLAG) ? 700 : 20000;
  var WELCOME = false, PAUSED = false, helpOpen = false, nudge = 0, idleAt = Date.now(), saveT = null, lastPack = 0, KEY = '', W = {}, helpRuns = 0;

  function $(id) { return document.getElementById(id); }
  function f(s, o) { if (Array.isArray(s)) return s.map(function (x) { return f(x, o); }); return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function snd(n) { try { g.Sound && g.Sound[n] && g.Sound[n](); } catch (e) {} }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* btn(act, label, ghost, want, arg): every button a screen shows is made here */
  function btn(act, label, ghost, want, arg, off) {
    return '<button data-act="' + act + '"' + (arg != null ? ' data-arg="' + esc(arg) + '"' : '') + (ghost ? ' class="ghost"' : '') + (want ? ' data-want="1"' : '') + (off ? ' disabled' : '') + '>' + esc(label) + '</button>';
  }
  function post(type, extra) { if (FRAMED) try { g.parent.postMessage(Object.assign({ hour: 1, lesson: L.name, type: type }, extra || {}), '*'); } catch (e) {} }
  function fresh() {
    var b = { rev: 0, scr: L.first, shown: 0, t0: Date.now(), eq: { i: 0, pick: -1, right: 0 }, felt: [-1, -1, -1, -1], fin: 0, ret: null, retShown: 0, x: {} };
    return Object.assign(b, L.fresh ? L.fresh() : {});
  }
  function pack() { var o = JSON.parse(JSON.stringify(st, function (k, v) { return k === 'ord' ? undefined : v; })); return L.pack ? L.pack(o) : o; }
  function sendSave() { saveT = null; if (!FRAMED) return; var p = pack(); lastPack = JSON.stringify(p).length; post('save', { save: p }); }
  function save() { st.rev = (st.rev || 0) + 1; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} if (FRAMED && !saveT) saveT = setTimeout(sendSave, 1500); }
  function flush() { if (saveT) clearTimeout(saveT); sendSave(); return lastPack; }
  /* 1 Jan 2027: the warm-up and the teacher's opening slides have used about 10 minutes before this clock starts */
  function elapsedMin() { return 10 + (Date.now() - st.t0) * SPEED / 60000; }
  function late() { return /late/.test(FLAG) || elapsedMin() > 50; }
  function go(scr) { st.scr = scr; st.shown = 0; }
  /* true while she can work: the lesson's own clocks run only then */
  function live() { return !(PAUSED || WELCOME || helpOpen || document.hidden); }

  /* ---------- questions with four answers: the first answer in the list is the right one, the order is mixed ---------- */
  function quiz(items, q, str, chip, doneLabel, done) {
    var it = items[q.i], nxLabel = q.i < items.length - 1 ? S.quiz.nextQ : doneLabel;
    if (!q.ord || q.at !== q.i) { q.ord = shuffle([0, 1, 2, 3].slice(0, it.options.length)); q.at = q.i; }
    var h = (items.length > 1 ? '<div class="kicker">' + f(S.quiz.count, { i: q.i + 1, of: items.length }) + '</div>' : '') + '<h2 class="stem">' + esc(it.stem).replace(/`([^`]+)`/g, '<code>$1</code>') + '</h2>' + (it.pic && L.pic ? L.pic(it.pic) : '') + '<div class="opts">' + q.ord.map(function (o) {
      var cls = q.pick < 0 ? '' : o === 0 ? 'good' : o === q.pick ? 'bad' : 'off';
      return '<button class="opt ' + cls + '" data-act="pick" data-arg="' + o + '"' + (q.pick >= 0 ? ' disabled' : '') + (o === 0 && q.pick < 0 ? ' data-want="1"' : '') + '>' + esc(it.options[o]) + '</button>';
    }).join('') + '</div>';
    if (q.pick >= 0) h += '<p class="say new verdict ' + (q.pick === 0 ? 'ok">' + S.quiz.right : 'no">' + S.quiz.wrong) + '</p>' + (it.explain && (typeof it.explain !== 'string' || q.pick !== 0) ? '<p class="say new">' + esc(typeof it.explain === 'string' ? it.explain : it.explain[q.pick]) + '</p>' : '') + '<div class="row">' + btn('nx', nxLabel, 0, 1) + '</div>';
    return { chip: chip, job: q.pick >= 0 ? f(str.jobNext || S.quiz.jobNext, { b: nxLabel }) : str.job, help: q.pick >= 0 ? f(str.helpNext || S.quiz.helpNext, { b: nxLabel }) : str.help, stage: h, state: q.i + (q.pick >= 0 ? 'b' : 'a'), acts: {
      pick: function (a) { if (q.pick >= 0) return; q.pick = +a; q.ans = q.ans || []; q.ans[q.i] = q.pick; if (q.pick === 0) { q.right++; snd('ding'); } else snd('thud'); },
      nx: function () { if (q.i < items.length - 1) { q.i++; q.pick = -1; } else { q.done = 1; done(); } } },
      auto: function () { return q.pick < 0 ? ['.opt[data-arg="0"]'] : ['[data-act="nx"]']; } };
  }
  /* the private comment beside Finish (28 Dec 2026): hers to leave empty, read by her teacher on the Live tab. SAY_MAX is the server's own limit (qa-comment-limit.js holds them equal) */
  var SAY_MAX = 60;
  function sayBox() {
    var v = st.say || '';
    return '<label class="lab" for="sayBox">' + esc(W.sayLab) + '</label><input type="text" id="sayBox" autocomplete="off" maxlength="' + SAY_MAX + '" placeholder="' + esc(W.sayHint) + '" value="' + esc(v) + '"><span class="lab sayleft" id="sayLeft">' + esc(f(W.sayLeft, { n: SAY_MAX - v.length })) + '</span>';
  }
  function sayInput(el) { if (el.id !== 'sayBox') return; st.say = el.value.slice(0, SAY_MAX); $('sayLeft').textContent = f(W.sayLeft, { n: SAY_MAX - st.say.length }); save(); }
  var STD = {
    'e-q': function () { return quiz(S.end.qs, st.eq, S.end, S.chips.length - 1, S.end.toFelt, function () { go('e-felt'); }); },
    'e-felt': function () {
      var rows = S.end.felt.concat([S.end.enjoy]).map(function (t, i) {
        var opts = i < 3 ? S.end.feltOpts : S.end.enjoyOpts;
        return '<div class="feltrow"><p class="lab">' + esc(t) + '</p><div class="pick" style="margin:0">' + opts.map(function (o, j) { return '<button data-act="felt" data-arg="' + i + '-' + j + '" class="' + (st.felt[i] === j ? 'on' : '') + '"' + (st.felt[i] < 0 && j === 0 && st.felt.slice(0, i).every(function (v) { return v >= 0; }) ? ' data-want="1"' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div></div>';
      }).join('');
      var all = st.felt.every(function (v) { return v >= 0; });
      return { chip: S.chips.length - 1, job: S.end.feltJob, help: S.end.feltHelp, stage: '<div class="card">' + rows + '</div><div class="row sayrow">' + sayBox() + btn('go', S.end.finish, 0, all, null, !all) + '</div>', input: sayInput,
        spot: all ? null : '.feltrow:nth-child(' + (st.felt.findIndex(function (v) { return v < 0; }) + 1) + ') .pick', spotTag: S.tagChoose,
        acts: { felt: function (a) { var q = a.split('-'); st.felt[+q[0]] = +q[1]; }, go: function () {
          if (!st.fin) post('end', { answers: S.end.qs.map(function (_, i) { var a = (st.eq.ans || [])[i]; return a == null ? -1 : a; }), felt: st.felt.slice(0, 3), enjoy: st.felt[3], comment: (st.say || '').trim() });
          st.fin = 1; snd('fanfare'); go('e-done'); } },
        auto: function () { var i = st.felt.findIndex(function (v) { return v < 0; }); return i >= 0 ? ['[data-act="felt"][data-arg="' + i + '-2"]'] : ['[data-act="go"]']; } };
    },
    'e-done': function () {
      var extra = L.doneLines ? L.doneLines() : [], back = !!st.ret && L.isMain(st.ret);   /* she came from the main lesson: the way back is to where she was */
      return { chip: S.chips.length - 1, job: back ? S.end.doneJobBack : S.end.doneJob, help: back ? S.end.doneHelpBack : S.end.doneHelp,
        stage: '<p class="big">' + esc(S.end.doneBig) + '</p><p class="say">' + esc(f(S.end.score, { r: st.eq.right, of: S.end.qs.length })) + '</p>' + extra.concat(S.end.doneLines).map(function (l) { return '<p class="say">' + esc(l) + '</p>'; }).join('') + '<div class="row">' + btn('more', back ? S.end.backC : S.end.more, 0, 1) + '</div>',
        acts: { more: function () { if (back) goBack(); else { st.ret = null; go(L.menu); } } }, auto: function () { return []; } };
    }
  };

  /* ---------- render ---------- */
  function mins() { $('mins').hidden = FIRST || !!(L.noMins && L.noMins()); $('mins').textContent = f(W.minsLeft, { m: Math.max(0, Math.ceil(60 - elapsedMin())) }); }
  function veil() { var on = WELCOME || PAUSED; $('veil').hidden = !on; if (on) { $('veilSay').textContent = WELCOME ? W.welcome : W.paused; $('veilBtn').textContent = W.carryOn; } }
  function screen() { return (L.screens[st.scr] || STD[st.scr])(); }
  function inEndNow() { return /^e-(q|felt)$/.test(st.scr) && !!st.ret; }
  function render() {
    if (L.before) L.before();
    CUR = screen();
    $('title').textContent = S.title; $('helpBtn').textContent = S.helpBtn; $('pauseBtn').textContent = W.pause; mins(); veil();
    $('steps').innerHTML = S.chips.map(function (t, i) { return '<span class="chip ' + (i === CUR.chip ? 'on' : i < CUR.chip ? 'done' : '') + '">' + esc(t) + '</span>'; }).join('');
    var inEnd = inEndNow();
    $('endBtn').textContent = inEnd ? (L.isExtra(st.ret) ? S.end.backX : S.end.backC) : st.fin ? S.endDone : S.endBtn;
    $('endBtn').hidden = !(inEnd || L.isExtra(st.scr) || (L.isMain(st.scr) && late()));
    $('job').textContent = S.jobLead + CUR.job;
    $('stage').className = CUR.cls || '';
    $('stage').innerHTML = CUR.stage;
    $('helpHow').textContent = S.jobLead + CUR.job; $('helpText').innerHTML = [].concat(CUR.help).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join(''); $('helpStuck').textContent = S.helpStuck; $('helpClose').textContent = S.helpBack;
    document.body.classList.toggle('helping', helpOpen);
    if (CUR.after) CUR.after();
    fit(); spot();
    if (CUR.focus) { var el = document.querySelector(CUR.focus); if (el && document.activeElement !== el && !helpOpen) { try { el.focus(); var n = el.value.length; el.setSelectionRange(n, n); } catch (e) {} } }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!b || b.disabled || PAUSED || WELCOME || (L.busy && L.busy())) return;
    var a = CUR.acts && CUR.acts[b.getAttribute('data-act')]; if (!a) return;
    var was = st.scr + '|' + st.shown + '|' + (CUR.state == null ? '' : CUR.state); poke();
    a(b.getAttribute('data-arg'), b); save(); render();
    /* help stays open while she works on the same step, and closes when the step changes */
    if (helpOpen && was !== st.scr + '|' + st.shown + '|' + (CUR.state == null ? '' : CUR.state)) help(false);
  });
  document.addEventListener('input', function (e) { if (CUR.input) { poke(); CUR.input(e.target); } });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { var b = document.querySelector('#stage [data-enter]:not([disabled])'); if (b) { e.preventDefault(); b.click(); } return; }
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'h' || e.key === 'H') help(!helpOpen);
    if (e.key === 'Escape') help(false);
  });

  /* ---------- Stuck? Show me: ring the next thing, label it, say it in one to three steps ---------- */
  function target() {
    var e = CUR.spot && document.querySelector(CUR.spot); if (e) return { el: e, tag: CUR.spotTag || S.tagChoose };
    var on = $('stage'), b = on.querySelector('[data-want]:not([disabled])') || on.querySelector('[data-act]:not([disabled])');   /* only what is on the screen now */
    if (!b) return null;
    var grp = b.closest('.opts, .pick, .tiles, [data-group]'); return grp ? { el: grp, tag: grp.getAttribute('data-group') || S.tagChoose } : { el: b, tag: S.tagPress };
  }
  var tagRects = null, tagIn = false, tagFar = false, WORDS = 'p, li, h2, h3, label, .lab, .say, .big, .stem, .words';
  function tagFree(x, y, w, h, el) {   /* nothing she reads or presses sits under this place */
    if (!tagRects) {
      tagRects = [$('job').parentNode.getBoundingClientRect()]; if (helpOpen) tagRects.push($('help').getBoundingClientRect());
      document.querySelectorAll('button, input, canvas, h1, h2, h3, p, li, label, .lab, .kicker, .say, .big, .stem, .chip, .opts, .pick, .tiles, .words, .solid').forEach(function (e) {
        if (e.id === 'tag' || e.offsetParent === null || e === el || (el.contains(e) && !tagIn) || e.closest('#help') || (e.contains(el) && !e.matches(WORDS))) return;
        tagRects.push(e.getBoundingClientRect());
      });
    }
    for (var i = 0; i < tagRects.length; i++) { var b = tagRects[i]; if (b.width > 0 && b.height > 0 && x < b.right && x + w > b.left && y < b.bottom && y + h > b.top) return false; }
    return true;
  }
  function ringRoom(el, r) {   /* at the school PC's short window words sit closer than 7 px, so the ring comes in to miss them */
    var room = 7;
    document.querySelectorAll(WORDS + ', input, button').forEach(function (e) {
      if (e.offsetParent === null || e.closest('#help') || el.contains(e) || e.contains(el) || (e.tagName !== 'INPUT' && !e.textContent.trim())) return;
      var b = e.getBoundingClientRect(); if (!b.width || !b.height) return;
      room = Math.min(room, Math.max(b.left - r.right, r.left - b.right, b.top - r.bottom, r.top - b.bottom, 0));
    });
    return room;
  }
  function spot() {
    document.querySelectorAll('.spot').forEach(function (e) { e.classList.remove('spot'); e.style.outlineOffset = ''; });
    var tg = $('tag'), t; tg.style.display = 'none'; tagRects = null; tagIn = false; tagFar = false;
    if (!(helpOpen || nudge > 1)) return;
    t = target(); if (!t) return;
    t.el.classList.add('spot'); var r = t.el.getBoundingClientRect(), floor = Math.max(helpOpen ? $('help').getBoundingClientRect().bottom + 4 : 0, $('job').parentNode.getBoundingClientRect().bottom + 4);
    var off = Math.max(-6, Math.min(3, ringRoom(t.el, r) - 4)); if (off < 3) t.el.style.outlineOffset = off + 'px';
    tg.textContent = t.tag; tg.style.display = 'block'; tg.style.left = Math.max(8, r.left + 10) + 'px';
    /* the label takes the first free place: above the ring, below, right, left, then further out, nearest first, then inside the ring */
    var th = tg.offsetHeight || 26, tw = tg.offsetWidth || 90, Lx = Math.max(8, r.left + 10), side = Math.max(floor, r.top),
      spots = [[Lx, r.top - th - 9], [Lx, r.bottom + 9], [r.right + 15, side], [r.left - 15 - tw, side]], i, x, y;
    for (var d = 9; d <= 189; d += 12) {
      for (var gx = r.left - tw; gx <= r.right; gx += 24) spots.push([gx, r.top - th - d], [gx, r.bottom + d]);
      for (var gy = r.top - th; gy <= r.bottom; gy += 12) spots.push([r.right + d + 6, gy], [r.left - d - 6 - tw, gy]);
    }
    for (i = 0; i < spots.length; i++) {
      x = spots[i][0]; y = spots[i][1];
      if (y >= floor && y + th <= innerHeight - 2 && x >= 4 && x + tw <= innerWidth - 4 && tagFree(x, y, tw, th, t.el)) {
        /* a label that can only sit far from its ring would point at the wrong thing: the ring alone shows the place */
        var gap = Math.max(r.left - (x + tw), x - r.right, r.top - (y + th), y - r.bottom, 0);
        if (gap > 64) { tg.style.display = 'none'; tagFar = true; return; }
        tg.style.left = x + 'px'; tg.style.top = y + 'px'; return; }
    }
    tagRects = null; tagIn = true;
    for (var iy = r.bottom - th - 10; iy >= r.top + 10; iy -= 12) for (var ix = r.right - tw - 10; ix >= r.left + 10; ix -= 24) {
      if (iy >= floor && iy + th <= innerHeight - 2 && ix >= 4 && ix + tw <= innerWidth - 4 && tagFree(ix, iy, tw, th, t.el)) { tagIn = false; tg.style.left = ix + 'px'; tg.style.top = iy + 'px'; return; }
    }
    tagIn = false;
    /* no free place at all: the ring alone shows the place, rather than a label over something she reads */
    if (document.querySelector('#stage .words')) { tg.style.display = 'none'; tagFar = true; return; }
    var top = r.top - th - 9; if (top < floor) top = r.bottom + 9;
    if (top + th > innerHeight) {
      top = Math.max(floor, r.top);
      if (r.right + 15 + tw < innerWidth - 4) tg.style.left = (r.right + 15) + 'px'; else if (r.left - 15 - tw > 4) tg.style.left = (r.left - 15 - tw) + 'px';
      else { top = Math.max(floor, r.top - 15); tg.style.left = Math.max(8, r.right - tw - 10) + 'px'; }
    }
    tg.style.top = top + 'px';
  }
  /* ---------- fit: open help moves the page down, never over it; a short frame closes the spacing up ---------- */
  function fit() {
    var b = document.body, bar = $('job').parentNode, h = $('help'), k, over = function () { return document.documentElement.scrollHeight > innerHeight; };
    b.classList.toggle('tight', innerHeight < 720); b.classList.toggle('short', innerHeight < 560); b.classList.remove('stack', 'squeeze'); b.style.paddingTop = ''; h.style.minHeight = '';
    if ($('steps').offsetHeight > 40) b.classList.add('stack');
    if (helpOpen) { k = bar.getBoundingClientRect().bottom + scrollY; h.style.minHeight = k + 'px'; b.style.paddingTop = Math.max(0, Math.ceil(h.getBoundingClientRect().height - k)) + 'px'; }
    if (L.fit) L.fit(over);
    if (over()) { b.classList.add('squeeze'); if (L.fit) L.fit(over); }
  }
  g.addEventListener('resize', function () { if (!L) return; fit(); spot(); });
  function help(on) {
    helpOpen = on; if (on) helpRuns++; poke();
    $('help').style.display = on ? 'flex' : 'none';
    if (L.onHelp) L.onHelp(on);
    render();
  }
  function poke() { idleAt = Date.now(); if (nudge) { nudge = 0; $('helpBtn').classList.remove('nudge'); spot(); } }
  function backDest() { var r = st.ret || L.menu; if (L.backTo) r = L.backTo(r); return r; }
  function goBack() { var r = backDest(), sh = st.retShown; go(r); st.shown = r === st.ret ? (sh || 0) : 0; st.ret = null; if (L.onBack) L.onBack(r); }

  function start(lesson) {
    L = lesson; S = L.S;
    W = Object.assign({ minsLeft: '{m} minutes of the lesson left', pause: 'Pause', paused: 'The lesson is paused.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.',
      sayLab: 'Anything you want your teacher to know?', sayHint: 'You can leave this empty.', sayLeft: 'Characters left: {n}' }, S.words || {}, PLACE && PLACE.words || {});
    KEY = L.key + (PLACE && PLACE.who || 'me');
    try { if (!/new/.test(FLAG)) st = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    /* a copy started before the teacher's Start again is thrown away */
    if (st && PLACE && PLACE.reset && (st.t0 || 0) < PLACE.reset) st = null;
    /* the platform's copy wins when it is newer (another computer, or this one was cleared) */
    if (PLACE && PLACE.saved && (!st || (PLACE.saved.rev || 0) > (st.rev || 0))) { try { st = L.unpack ? L.unpack(PLACE.saved) : PLACE.saved; } catch (e) {} }
    if (!st || !st.scr || !(L.screens[st.scr] || STD[st.scr])) st = fresh();
    while ((st.felt || (st.felt = [])).length < 4) st.felt.push(-1);
    g.st = st;
    if (L.onLoad) L.onLoad(st);
    var firstSet = L.firstScreens || [L.first];
    if ((L.quiet || firstSet).indexOf(st.scr) < 0 && !FIRST) WELCOME = true;
    ['pointerdown', 'keydown', 'input'].forEach(function (ev) { document.addEventListener(ev, poke, true); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && saveT) { clearTimeout(saveT); sendSave(); } });
    setInterval(function () {
      if (helpOpen || PAUSED || WELCOME || (L.busy && L.busy()) || st.scr === 'e-done' || (L.noIdle && L.noIdle())) { idleAt = Date.now(); return; }
      var idle = Date.now() - idleAt;
      if (idle > IDLE && !nudge) { nudge = 1; $('helpBtn').classList.add('nudge'); }
      if (idle > 2 * IDLE && nudge === 1) { nudge = 2; spot(); }
    }, 250);
    $('helpBtn').onclick = function () { help(!helpOpen); }; $('helpClose').onclick = function () { help(false); };
    $('pauseBtn').onclick = function () { if (WELCOME) return; if (helpOpen) help(false); PAUSED = true; veil(); };
    $('veilBtn').onclick = function () { WELCOME = false; PAUSED = false; poke(); veil(); };
    setInterval(mins, 15000);
    $('endBtn').onclick = function () {
      if (PAUSED || WELCOME) return;
      if (helpOpen) help(false);
      if (/^e-/.test(st.scr)) { goBack(); save(); render(); return; }
      st.ret = st.scr; st.retShown = st.shown; if (L.onLeave) L.onLeave();
      go(st.fin ? 'e-done' : st.eq.done ? 'e-felt' : 'e-q'); save(); render();
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); spot(); });
    if (FIRST && firstSet.indexOf(st.scr) < 0) setTimeout(function () { post('done'); }, 30);
    render();
  }
  /* the first chunk on the platform is the opening only: when she leaves it the page saves and tells the platform */
  function firstDone() { if (FIRST) { save(); flush(); post('done'); } }

  g.$ = $; g.f = f; g.esc = esc; g.snd = snd; g.shuffle = shuffle; g.btn = btn; g.go = go;
  g.Shell = { start: start, render: render, save: save, quiz: quiz, post: post, late: late, live: live, help: help, firstDone: firstDone, elapsedMin: elapsedMin,
    FAST: FAST, FLAG: FLAG, FIRST: FIRST, SPEED: SPEED, who: PLACE && PLACE.who || 'me', place: PLACE,
    helpOpen: function () { return helpOpen; }, cur: function () { return CUR; }, spot: spot, fit: fit, poke: poke };
  g.App = { pack: pack, packSize: function () { return JSON.stringify(pack()).length; }, veil: function () { return WELCOME ? 'welcome' : PAUSED ? 'paused' : ''; }, flush: flush,
    info: function () { var sp = document.querySelector('.spot'); return { scr: st.scr, shown: st.shown, state: CUR.state == null ? '' : String(CUR.state), job: CUR.job, help: CUR.help, helpOpen: helpOpen, helpRuns: helpRuns, nudge: nudge, chip: CUR.chip,
      spot: sp ? (sp.id || sp.className) : null, tag: $('tag').style.display === 'block' ? $('tag').textContent : null, tagFar: tagFar, fin: st.fin, busy: !!(L.busy && L.busy()), extra: L.info ? L.info() : null }; },
    auto: function () { return CUR.auto ? CUR.auto() : []; }, help: help, snap: function () { return JSON.stringify(st); }, st: function () { return st; } };
})(window);
