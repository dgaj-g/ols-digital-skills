/* SAME LIGHT · the screen (spec V2 §3, §6, §8). Renders the folded state; every action is one event on the channel.
   Local only: which page of a reminder she is on, whether she closed the help card, the extras editor. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  /* In the platform (spec §10) the frame's hash is {stage 'story'|'extras', pair, save}: the room is not known until the
     sound check is done and the page has sent 'begin', and the platform's pairing answers with 'pair'. A reload carries
     the pair on the hash, so the page opens the room at once and the room's own log puts her back where she was.
     With no hash (the dev pages and the gates) ?room=&seat=&mode= open a room on this laptop at once. */
  var H = null; try { H = location.hash.length > 1 ? JSON.parse(decodeURIComponent(location.hash.slice(1))) : null; } catch (x) { H = null; }
  var EMB = !!H;
  var ROOM, MODE, SEATS, SEAT, K = Math.max(1, +Q.get('t') || +Q.get('speed') || 1);
  function seatUp(p) {
    ROOM = String(p.room || 'DEMO').toUpperCase(); MODE = p.mode || 'pair';
    SEATS = MODE === 'solo' ? ['A'] : MODE === 'trio' ? ['A', 'B', 'C'] : ['A', 'B'];
    SEAT = String(p.seat || 'A').toUpperCase(); if (SEATS.indexOf(SEAT) < 0) SEAT = SEATS[0];
  }
  seatUp(EMB ? (H.pair || { room: 'WAIT', mode: 'solo' }) : { room: Q.get('room'), mode: Q.get('mode'), seat: Q.get('seat') });
  var NAMES = EMB ? {} : { A: 'Aoife', B: 'Niamh', C: 'Cara' };
  function post(m) { if (!EMB) return; m.tl = 1; try { parent.postMessage(m, '*'); } catch (x) {} }
  var E = SameLight, T = E.T, str = SameLightStrings.render, J = TwoLightsJudge, PR = TwoLightsPrograms, A = TwoArt, Snd = TwoSound;
  var GONE_MS = (+Q.get('gone') || 0) * 1000 || T.GONE;
  var T0 = 0, live = null;
  function now() { var t = Date.now() + (live ? live.offset() : 0); return T0 + (t - T0) * K; }
  function fireDb() {
    if (Q.get('link') === 'blocked' || !window.firebase || !window.LIVE_CONFIG) return null;
    try { return (firebase.apps.length ? firebase.app() : firebase.initializeApp(window.LIVE_CONFIG)).database(); } catch (x) { return null; }
  }
  function start(p) {
    var T0K = 'samelight:t0:' + ROOM; T0 = +localStorage.getItem(T0K) || 0; if (!T0) { T0 = Date.now(); try { localStorage.setItem(T0K, T0); } catch (x) {} }
    var db = EMB && p && p.fire && MODE !== 'solo' ? fireDb() : null;
    if (db) live = SameLive.openFire(db, p.fire, SEAT, onChange, now, { beat: 5000 / K });
    else live = SameLive.open(ROOM, SEAT, onChange, now, { blocked: Q.get('link') === 'blocked', beat: 5000 / K });
  }
  if (!EMB || H.pair) start(EMB ? H.pair : null);
  var $ = function (id) { return document.getElementById(id); };
  var el = { app: $('app'), codemore: $('codemore'), codeup: $('codeup'), pills: $('pills'), coins: $('coins'), latebtn: $('latebtn'), pausebtn: $('pausebtn'), banner: $('banner'), stepstrip: $('stepstrip'), job: $('job'),
    headcode: $('headcode'), gutter: $('gutter'), view: $('view'), ed: $('ed'), run: $('run'), means: $('means'), headcon: $('headcon'), con: $('con'),
    bay: $('bay'), help: $('help'), look: $('look'), late: $('late'), rocks: $('rocks'), crew: $('crew'), helpbtn: $('helpbtn'), sigbtn: $('sigbtn'), sig: $('sig'), helpsign: $('helpsign'), cards: $('cards'), partner: $('partner'),
    page: $('page'), card: $('card'), tour: $('tour'), ring: $('ring'), tcard: $('tcard'), curtain: $('curtain'), linkbar: $('linkbar'), toast: $('toast') };
  var st = null, prev = null, dirty = true, L = { sound: { stage: 0 }, pair: { at: null }, cold: { at: null }, tour: { i: 0, again: false }, r1: { pick: null }, r2: { pick: null },
    t3: { page: 1, pick: null }, help: { closedAt: 0, no: 0 }, look: { closed: false, no: 0 }, late: false, home: 'home', extra: { id: null, src: '', last: null },
    linkLost: false, pairOpenedAt: null, hornUntil: 0, toastUntil: 0, pageKey: '', lastPresence: {} };

  var queued = false;
  function onChange(kind) { if (queued) return; queued = true; setTimeout(function () { queued = false; render(); }, 0); }
  function gone() {
    var g = {};
    SEATS.forEach(function (s) { if (s === SEAT) return; var q = live.quiet(s, GONE_MS); if (q === true) g[s] = true; if (q === null && L.linkLost) g[s] = true; });
    return g;
  }
  function refold() { st = E.fold(live.log(), now(), { seats: SEATS, room: ROOM, mode: MODE, gone: gone() }); }
  var pendingText = null, textTimer = null;
  function flushText() { if (pendingText != null) { live.send('text', { src: pendingText }); pendingText = null; } clearTimeout(textTimer); textTimer = null; }
  function send(k, d) { flushText(); live.send(k, d); render(); }
  document.addEventListener('pointerdown', function () { Snd.unlock(); }, { passive: true });

  /* ---------- helpers ---------- */
  function setHtml(node, html) { if (node.__h !== html) { node.__h = html; node.innerHTML = html; } }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function mine() { return st.local[SEAT]; }
  function activeN() { return SEATS.filter(function (s) { return !st.gone[s]; }).length; }
  function isSolo() { return activeN() <= 1; }
  function fault() { return st.ch && st.ch.fault; }
  function isFx(f) { return f && f.fixerNow === SEAT; }
  function isRd(f) { return f && !isSolo() && f.readersNow.indexOf(SEAT) >= 0; }
  function others() { return SEATS.filter(function (s) { return s !== SEAT; }); }
  function suffix(key) { return isSolo() && SameLightStrings.S[key + '.solo'] ? key + '.solo' : key; }
  function modeKey(base) { return isSolo() ? base + '.solo' : (activeN() >= 3 && SameLightStrings.S[base + '.trio']) ? base + '.trio' : base; }
  function seededShuffle(arr, seed) { var a = arr.slice(), x = 0; for (var i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) >>> 0; for (var j = a.length - 1; j > 0; j--) { x = (x * 1103515245 + 12345) >>> 0; var k = x % (j + 1); var t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function progHtml(src, opts) {
    opts = opts || {}; var ls = String(src).split('\n'), h = '';
    var kb = opts.pick ? ' tabindex="0" role="button"' : ''; /* 1 Dec (F-J3L5-15): a line she can pick takes keyboard focus */
    ls.forEach(function (l, i) { var n = i + 1, cls = 'ln' + (opts.mark && opts.mark[n] ? ' ' + opts.mark[n] : ''); h += '<div class="n">' + n + '</div><div class="' + cls + '" data-n="' + n + '"' + kb + '>' + (esc(l) || ' ') + '</div>'; });
    return h;
  }
  function conHtml(out, red) { var h = (out || []).map(function (l) { return esc(l); }).join('\n'); if (red) h += (h ? '\n' : '') + '<span class="r">' + esc(red) + '</span>'; return h; }
  function fixedProgram(ch) { var s = PR.SEATS.A; return ch === 'ch1' ? PR.ch1(s, 2) : ch === 'ch2' ? PR.ch2(s, true) : ch === 'ch3' ? PR.ch3(s, 'after') : PR.ch4(s, []); }
  function toast(text, ms) { el.toast.textContent = text; el.toast.classList.add('show'); L.toastUntil = Date.now() + (ms || 2500); }
  function cardsHtml(pick, f) {
    var ids = ['red', 'silent', 'none'], h = '';
    ids.forEach(function (id) {
      var cls = 'fcard';
      if (pick) cls += ' pick';
      if (f && f.name && !f.name.skipped) { if (id === f.kind) cls += ' lit'; else if (id === f.name.card) cls += ' no'; }
      h += '<div class="' + cls + '" data-card="' + id + '"' + (pick ? ' tabindex="0" role="button"' : '') + '><b>' + str('fault.' + id) + '</b><span>' + str('fault.' + id + '.line') + '</span></div>';
    });
    return h;
  }

  /* ---------- the strip, banner, steps ---------- */
  var PILLS = ['sound', 'pair', 'cold', 'tour', 'ch1', 'ch2', 'ch3', 'ch4', 'home'];
  function currentPill() {
    var L0 = mine();
    if (st.phase === 'pre1') return L0.stage === 'wait' || L0.stage === 'r1' ? 'ch1' : L0.stage;
    if (st.phase === 'w1' || st.phase === 'ch1' || st.phase === 'pre2' || st.phase === 'w2') return st.phase === 'pre2' || st.phase === 'w2' ? 'ch2' : 'ch1';
    if (st.phase === 'ch2' || st.phase === 'pre3' || st.phase === 'w3') return st.phase === 'ch2' ? 'ch2' : 'ch3';
    return st.phase;
  }
  function renderStrip() {
    var cur = currentPill(), i0 = PILLS.indexOf(cur), h = '';
    PILLS.forEach(function (p, i) { h += '<span class="pill' + (i < i0 ? ' done' : i === i0 ? ' on' : '') + '">' + str('pill.' + p) + '</span>'; });
    setHtml(el.pills, h);
    // a narrow window cannot show every pill: keep the current one in view
    var on = el.pills.querySelector('.on'); if (on && L.pillOn !== cur) { L.pillOn = cur; el.pills.scrollLeft = Math.max(0, on.offsetLeft - 8); }
    setHtml(el.coins, '<img src="img/coin.svg" alt="">' + str('coins', { n: st.coins + (st.extras[SEAT] ? st.extras[SEAT].coins : 0) }));
    var inCh = st.phase[0] === 'c';
    el.latebtn.textContent = str('late.btn'); el.pausebtn.textContent = str('pause.btn');
    el.latebtn.classList.toggle('hide', !inCh); el.pausebtn.classList.toggle('hide', !inCh);
    el.banner.textContent = str(MODE === 'solo' ? 'banner.solo' : isSolo() ? 'banner.solo' : activeN() >= 3 ? 'banner.trio' : 'banner.pair');
  }
  function renderSteps(f) {
    var order = ['run', 'point', 'fix', 'name'], cur = f ? (f.step === 'swap' || f.step === 'over' ? 'name' : f.step) : null, ci = order.indexOf(cur), h = '';
    order.forEach(function (s, i) { h += '<div class="step' + (i < ci ? ' done' : i === ci ? ' on' : '') + '">' + str('step.' + (i + 1)) + '</div>'; });
    setHtml(el.stepstrip, h);
  }
  function jobLine(f) {
    if (!f) return '';
    var n = f.right, nm = E.FN[f.id] || '', kind = f.kind, solo = isSolo(), rd = isRd(f), fx = isFx(f), t = st.now;
    if (f.step === 'run') return str(solo ? 'job.run.solo' : rd ? 'job.run.reader' : 'job.run.fixer');
    if (f.step === 'point') {
      var k = kind === 'red' ? 'red' : kind === 'silent' ? 'silent' : 'none';
      var mineP = f.picks[SEAT], theirs = others().map(function (s) { return f.picks[s]; }).filter(function (v) { return v != null; })[0];
      // an IndentationError's red ends "after function definition on line 8", so its last line number is the def line, not the fault
      var er0 = f.lastRun && (f.lastRun.error || (f.lastRun.run && f.lastRun.run.error));
      if (k === 'red' && er0 && er0.type === 'IndentationError') k = 'red.indent';
      if (f.wrongAgreed && mineP == null) return str(k === 'red' ? 'job.point.wrong' : 'job.point.wrong.' + k);
      // two different picks: both screens name both lines, so nobody waits on the other (fault 45)
      if (!solo && mineP != null && theirs != null && mineP !== theirs) return str('job.point.differ', { a: mineP, b: theirs });
      if (!solo && mineP != null) return str('job.point.mine', { n: mineP });
      if (!solo && theirs != null) return str('job.point.theirs', { n: theirs });
      return str(solo ? 'job.point.' + k + '.solo' : 'job.point.' + k);
    }
    if (f.step === 'fix') {
      if (t < f.stepAt + 1500) return str(solo ? 'job.point.agreed.solo' : 'job.point.agreed', { n: n });
      var k2 = kind === 'red' ? 'red' : kind === 'silent' ? 'silent' : 'none';
      if (fx || solo || f.awake) {
        var er = f.lastRun && (f.lastRun.error || (f.lastRun.run && f.lastRun.run.error));
        if (f.lastRunAt != null && f.lastRunAt > f.stepAt && er && /outside function/.test(er.msg || '')) return str('job.fix.outside');
        if (f.lastRunAt != null && f.lastRunAt > f.stepAt && callInside(f)) return str('job.fix.inside', { name: nm });
        if (f.lastRunAt != null && f.lastRunAt > f.stepAt && t < f.lastRunAt + 4000) return str(k2 === 'red' ? 'job.fix.stillred' : k2 === 'silent' ? 'job.fix.stillsilent' : 'job.fix.stillnone', { n: n, name: nm });
        if (!fx && !solo && f.awake) return str('job.fix.wake');
        return str(solo ? 'job.fix.' + k2 + '.solo' : 'job.fix.' + k2, { n: n, name: nm });
      }
      return str('job.fix.reader');
    }
    if (f.step === 'name' || f.step === 'swap') {
      if (f.name && !f.name.skipped) return str(f.name.right ? 'job.name.right' : 'job.name.wrong');
      if (f.name && f.name.skipped) return str('swap.done', { n: f.no });
      if (f.fixedAt != null && t < f.fixedAt + 2200) {
        var e = st.ch.last && st.ch.last.effects || {}, key = 'job.fix.clean.next';
        if (e.lamp && (f.id === 'S2' || f.id === 'S3' || f.id === 'Q3' || (f.id === 'S1' && st.ch.id === 'ch4'))) key = 'job.fix.clean.lamp';
        if (e.horn && f.id === 'Q1') key = 'job.fix.clean.horn';
        if (e.radio != null && f.id === 'Q2') key = 'job.fix.clean.radio';
        return str(suffix(key), { n: e.radio });
      }
      var nr = st.ch.last && st.ch.last.red ? '.red' : '';   // the whole night: the red on the screen is the next fault, not hers
      return str(solo ? 'job.name.solo' + nr : rd ? 'job.name.reader' + nr : 'job.name.fixer');
    }
    return '';
  }

  /* ---------- the code, run, console ---------- */
  function editable(f) { return !!f && f.step === 'fix' && (isFx(f) || f.awake || isSolo()) && !st.paused; }
  function renderCode(f) {
    el.headcode.textContent = str('head.code'); el.headcon.textContent = str('head.con');
    var src = f ? f.src : (st.ch ? st.ch.src : E.given('ch1', ROOM)), ed = editable(f);
    var ls = src.split('\n'), gh = '';
    var redLine = f && f.step !== 'run' && f.kind === 'red' ? f.right : null;
    for (var i = 1; i <= ls.length; i++) gh += '<div class="' + (i === redLine && (f.step === 'point' || f.step === 'fix') ? 'b' : '') + '">' + i + '</div>';
    setHtml(el.gutter, gh);
    var wasTop = codeBox().scrollTop;
    el.ed.classList.toggle('hide', !ed); el.view.classList.toggle('hide', ed);
    if (ed) {
      if (document.activeElement !== el.ed && el.ed.value !== src) el.ed.value = src;
      el.ed.readOnly = false;
    } else {
      var mark = {};
      if (f && f.step === 'point') { if (f.picks[SEAT] != null) mark[f.picks[SEAT]] = 'mine'; others().forEach(function (s) { if (f.picks[s] != null && !mark[f.picks[s]]) mark[f.picks[s]] = 'theirs'; }); }
      if (f && f.step === 'fix' && f.right) mark[f.right] = 'right';
      if (f && f.lookout && f.lookout.answered && st.now < f.lookout.at + 3000) { mark[f.lookout.want] = 'ok'; if (!f.lookout.right) mark[f.lookout.line] = 'right'; }
      var quiet = !(f && (f.step === 'point' || (f.lookoutShown && !f.lookout.answered && isRd(f))));
      el.view.className = quiet ? 'quiet' : '';
      var kb = quiet ? '' : ' tabindex="0" role="button"', ae = document.activeElement, fn = ae && ae.classList && ae.classList.contains('ln') && el.view.contains(ae) ? ae.getAttribute('data-n') : null;
      var h = ''; ls.forEach(function (l, i) { var n = i + 1; h += '<div class="ln' + (mark[n] ? ' ' + mark[n] : '') + '" data-n="' + n + '"' + kb + '>' + (esc(l) || ' ') + '</div>'; });
      setHtml(el.view, h);
      if (fn && !quiet) { var back = el.view.querySelector('.ln[data-n="' + fn + '"]'); if (back) back.focus({ preventScroll: true }); } /* keep her place after a pick */
    }
    var canRun = f && !st.paused && !el.card.classList.contains('show') && ((f.step === 'run' && (isRd(f) || isSolo())) || (f.step === 'fix' && (isFx(f) || f.awake || isSolo())));
    el.run.disabled = !canRun;
    // 30 Nov live walk (F-J3L5-6): 'your partner's turn' only when there is a partner and no chapter card is up
    el.run.textContent = str(f && (f.step === 'run' || f.step === 'fix') && !canRun && !st.paused && !isSolo() && !el.card.classList.contains('show') ? 'run.wait' : 'run');
    var r = f ? f.lastRun : null;
    var conWas = el.con.innerHTML;
    setHtml(el.con, r ? conHtml(r.console, r.red) : '');
    // 30 Nov live walk (F-J3L5-4): new output shows its last lines, as Python's own window does, so the error's name is in sight
    if (el.con.innerHTML !== conWas) el.con.parentNode.scrollTop = el.con.parentNode.scrollHeight;
    var means = '';
    if (f && f.runAt != null && (f.step === 'point' || f.step === 'fix') && r) {
      if (r.run && r.run.error && SameLightStrings.S['means.' + r.run.error.type]) means = str('means.' + r.run.error.type);
      else if (f.kind === 'silent') means = str(st.ch.id !== 'ch4' ? 'means.silent' : f.id === 'Q1' ? 'means.silent.horn' : 'means.silent.lamp');
      else if (f.kind === 'none') means = str('means.none');
    }
    el.means.textContent = means;
    if (codeBox().scrollTop !== wasTop) codeBox().scrollTop = wasTop;   // the box that swapped in keeps her place
    syncGutter(); codeCue();
  }
  /* the line numbers sit in their own column, so they follow whichever code box is showing as it scrolls */
  function codeBox() { return el.ed.classList.contains('hide') ? el.view : el.ed; }
  function syncGutter() { el.gutter.scrollTop = codeBox().scrollTop; }
  el.view.addEventListener('scroll', function () { syncGutter(); codeCue(); });
  el.ed.addEventListener('scroll', function () { syncGutter(); codeCue(); });
  window.addEventListener('resize', function () { codeCue(); });
  /* a code box taller than the frame says so: "More code below" (fault 43); a click on it scrolls on */
  function codeCue() {
    /* 30 Nov live walk (F-J3L5-4): a box with more code than it shows keeps a thin band at its top and foot for the
       More code pills, so a pill never sits on top of a line. The band is only re-judged when the fit itself changes. */
    var cb = codeBox(), code = el.codemore.parentNode, on = code.classList.contains('over');
    var over = cb.scrollHeight > cb.clientHeight + (on ? 44 : 0) + 4;
    if (over !== on) code.classList.toggle('over', over);
    var b = cb, below = b.scrollHeight - b.clientHeight - b.scrollTop > 4, above = b.scrollTop > 4;
    el.codemore.textContent = below ? str('code.more.down') : ''; el.codemore.classList.toggle('show', below);
    el.codeup.textContent = above ? str('code.more.up') : ''; el.codeup.classList.toggle('show', above);
  }
  el.codemore.addEventListener('click', function () { var b = codeBox(); b.scrollTop += Math.max(42, b.clientHeight - 42); });
  el.codeup.addEventListener('click', function () { var b = codeBox(); b.scrollTop -= Math.max(42, b.clientHeight - 42); });
  /* the line a step, a Help card or "Show where" is about moves into the middle of the box if it is out of sight (faults 48, 49) */
  function showLine(n) {
    var b = codeBox(); if (!n || b.scrollHeight <= b.clientHeight + 2) return;
    var y, lh = 21;
    if (b === el.view) { var r = el.view.querySelector('.ln[data-n="' + n + '"]'); if (!r) return; y = r.getBoundingClientRect().top - b.getBoundingClientRect().top - b.clientTop + b.scrollTop; }
    else { var cs = getComputedStyle(b); lh = parseFloat(cs.lineHeight) || 21; y = (parseFloat(cs.paddingTop) || 0) + (n - 1) * lh; }
    if (y >= b.scrollTop && y + lh <= b.scrollTop + b.clientHeight) return;   // already in sight: never jump
    b.scrollTop = Math.max(0, y - b.clientHeight / 2 + lh / 2); syncGutter(); codeCue();
  }
  function whereLine(f) {
    var ls = f.src.split('\n'), n;
    if (f.kind === 'red') return f.right;
    if (f.kind === 'silent') { n = ls.length; while (n > 1 && !ls[n - 1].trim()) n--; return n; }
    var d = ls.findIndex(function (l) { return /^def bearing/.test(l); });
    n = ls.findIndex(function (l, i) { return i > d && /print\(/.test(l); });
    return n >= 0 ? n + 1 : null;
  }
  function keepLine(f) {
    if (!f) { L.lineKey = ''; return; }
    var help = el.help.classList.contains('show') ? ((el.help.querySelector('b.top') || el.help).textContent || '') : '';
    var inc = E.sigState(st, SEAT).inc, where = inc && inc.s !== 'stuck' ? inc : null;
    var key = [f.no, f.step, help, where ? where.id : ''].join('|');
    if (key === L.lineKey) return; L.lineKey = key;
    var m = help.match(/line (\d+)/i), n = null;
    if (where) n = whereLine(f);
    else if (m) n = +m[1];
    else if (f.step === 'fix' || (f.step === 'point' && f.kind === 'red')) n = f.right;   // a silent or none Point gives nothing away
    showLine(n);
  }
  el.gutter.addEventListener('wheel', function (e) { var b = codeBox(); if (b.scrollHeight > b.clientHeight) { e.preventDefault(); b.scrollTop += e.deltaY; } }, { passive: false });
  el.ed.addEventListener('input', function () {
    pendingText = el.ed.value; clearTimeout(textTimer); textTimer = setTimeout(flushText, 150);
  });
  function enterIndent(line) {
    var lead = (line.match(/^ */) || [''])[0];
    return lead + (/:\s*$/.test(line) ? '    ' : '');
  }
  /* 30 Nov live walk (F-J3L5-10): the extras box keys work as the story's do (Enter keeps the indent, Tab pushes in) */
  function codeKeys(ed, e) {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); var a = ed.selectionStart, z = ed.selectionEnd, v = ed.value, ins = '\n' + enterIndent(v.slice(v.lastIndexOf('\n', a - 1) + 1, a)); ed.value = v.slice(0, a) + ins + v.slice(z); ed.selectionStart = ed.selectionEnd = a + ins.length; ed.dispatchEvent(new Event('input')); return; }
    if (e.key === 'Backspace' && !e.isComposing && ed.selectionStart === ed.selectionEnd) {   // in the indent, one press takes one level (fault 46)
      var a2 = ed.selectionStart, v2 = ed.value, before = v2.slice(v2.lastIndexOf('\n', a2 - 1) + 1, a2);
      if (before.length >= 2 && /^ +$/.test(before)) { e.preventDefault(); var cut = before.length % 4 || 4; ed.value = v2.slice(0, a2 - cut) + v2.slice(a2); ed.selectionStart = ed.selectionEnd = a2 - cut; ed.dispatchEvent(new Event('input')); return; }
    }
    /* 1 Dec (F-J3L5-17): the code box was a keyboard trap: every Tab typed four spaces, so a pupil on the keyboard could never reach RUN.
       Tab still indents where she is in a line's indent once she has typed, used an arrow or clicked in the box; a Tab straight
       through, after other text, with a selection, or with Shift, moves on as Tab does everywhere else. Escape goes straight to RUN. */
    if (e.key !== 'Tab' && e.key !== 'Shift' && e.key !== 'Escape') ed._live = true;
    if (e.key === 'Escape') { var go = ed.id === 'xed' ? el.page.querySelector('button[data-act="xrun"]') : el.run; if (go && !go.disabled) { e.preventDefault(); go.focus(); } return; }
    if (e.key === 'Tab') { var s = ed.selectionStart, t = ed.selectionEnd, lead = ed.value.slice(ed.value.lastIndexOf('\n', s - 1) + 1, s); if (e.shiftKey || s !== t || !ed._live || !/^ *$/.test(lead)) return; e.preventDefault(); ed.value = ed.value.slice(0, s) + '    ' + ed.value.slice(t); ed.selectionStart = ed.selectionEnd = s + 4; ed.dispatchEvent(new Event('input')); }
  }
  el.ed.addEventListener('keydown', function (e) { codeKeys(el.ed, e); });
  el.ed.addEventListener('focus', function () { el.ed._live = false; });   // F-J3L5-17: arriving by Tab is not editing yet
  el.ed.addEventListener('mouseup', function () { el.ed._live = true; });  // a click puts the caret on purpose
  el.run.addEventListener('click', function () { if (!el.run.disabled) send('run', {}); });
  /* 1 Dec (F-J3L5-15): the click-the-line pickers answer Enter and Space too, so a pupil on the keyboard can pick a line */
  function lnKey(e) { var t = e.target; if (!t || !t.classList || !t.classList.contains('ln') || !t.hasAttribute('tabindex')) return; if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); t.click(); } }
  el.view.addEventListener('keydown', lnKey);
  el.page.addEventListener('keydown', lnKey);
  el.view.addEventListener('click', function (e) {
    var row = e.target.closest('.ln'); if (!row) return; var n = +row.getAttribute('data-n'), f = fault(); if (!f || st.paused) return;
    if (f.step === 'point') send('point', { line: n });
    else if (f.step === 'fix' && f.lookoutShown && !f.lookout.answered && isRd(f)) send('lookout', { line: n });
  });

  /* ---------- the bay side ---------- */
  function ladderVars(f) {
    var src = f.src, id = f.id, v = { n: f.right, name: E.FN[id] || '', d: '', text: '' };
    if (id === 'S1') { v.d = E.lineOf(src, 'def lamp_on():'); v.text = 'lamp_on()'; }
    if (id === 'Q1' || id === 'Q3') v.d = E.lineOf(src, E.DEF[id]);
    return v;
  }
  /* 30 Nov live walk (F-J3L5-7): Return after the def's last line auto-indents, so her call lands inside the function and never runs */
  function callInside(f) {
    var nm = f && f.kind === 'silent' && E.FN[f.id];
    if (!nm) return false;
    return String(f.src || '').split('\n').some(function (l) { return /^[ \t]+\S/.test(l) && l.replace(/\s+/g, '') === nm + '()'; });
  }
  function ladderKind(f) { if (callInside(f)) return 'silent.in'; return f.kind === 'red' ? (f.lastRun && f.lastRun.run.error ? f.lastRun.run.error.type : 'NameError') : f.kind; }
  function renderBaySide(f) {
    var solo = isSolo(), rd = isRd(f);
    el.crew.textContent = str(solo ? 'crew.solo' : 'crew', { n: st.fixedCount });
    setHtml(el.helpbtn, '<img src="img/lifebuoy.svg" alt="">' + str('help.btn'));
    var canHelp = f && (f.step === 'point' || f.step === 'fix') && !st.paused;
    el.helpbtn.classList.toggle('hide', !canHelp); el.helpbtn.classList.remove('demo');
    el.helpsign.textContent = canHelp ? str(solo ? 'help.sign.solo' : 'help.sign') : '';
    // partner signals: one message, always under the job line; never a name
    var ss = f ? E.sigState(st, SEAT) : { btn: null }, inc = ss.inc;
    el.sigbtn.classList.toggle('hide', !ss.btn);
    if (ss.btn) { el.sigbtn.textContent = ss.live ? str('sig.sent') : str('sig.' + ss.btn + '.btn'); el.sigbtn.disabled = !!ss.live; }
    el.helpbtn.classList.toggle('urgent', !!(canHelp && inc && inc.s === 'stuck'));
    if (inc) {
      var hb = inc.s === 'stuck' && canHelp ? '<button data-act="sighelp" class="sighelp"><img src="img/lifebuoy.svg" alt="">' + str('help.btn') + '</button>' : '';   // Help right in the message: at one column the Help row is below the fold
      setHtml(el.sig, '<span>' + esc(inc.s === 'stuck' ? str('sig.stuck.msg') : str('sig.where.' + f.kind, { n: f.right })) + '</span>' + hb + '<button data-act="sigok">' + str('sig.ok.btn') + '</button>');
      el.sig.classList.remove('hide');
      var key = f.no + ':' + inc.id; if (L.sigHeard !== key) { L.sigHeard = key; Snd.play('nudge'); }
    } else if (ss.saw) { setHtml(el.sig, '<span>' + esc(str('sig.saw')) + '</span>'); el.sig.classList.remove('hide'); }
    else { el.sig.classList.add('hide'); setHtml(el.sig, ''); }
    // help ladder (shared steps from the fold; closing is local)
    if (f && f.no !== L.help.no) { L.help = { closedAt: 0, no: f.no }; L.look = { closed: false, no: f.no }; }
    var shown = f && (f.step === 'point' || f.step === 'fix') ? f.helpShown : 0;
    if (shown > 0 && shown > L.help.closedAt) {
      var k = ladderKind(f), v = ladderVars(f), h = '';
      for (var i = 1; i <= shown; i++) h += (i === shown ? '<b class="top">' : '<span class="dim">') + str(i === 3 && f.step === 'point' ? 'help.point.3' : 'help.' + k + '.' + i, v) + (i === shown ? '</b>' : '</span><br>');
      h += '<div class="row">' + (shown < 3 ? '<button class="ghost" data-act="more">' + str('help.more') + '</button>' : '') + '<button class="ghost" data-act="close">' + str('help.close') + '</button></div>';
      setHtml(el.help, h); el.help.classList.add('show');
    } else el.help.classList.remove('show');
    // lookout question (reader only)
    var lk = f && f.step === 'fix' && rd && f.lookoutShown;
    if (lk && !f.lookout.answered && !L.look.closed) { setHtml(el.look, '<span class="hand">' + str('look.' + st.ch.id) + '</span>'); el.look.classList.add('show'); }
    else if (lk && f.lookout.answered && st.now < f.lookout.at + 3000) {
      setHtml(el.look, '<span class="hand">' + str(f.lookout.right ? 'look.right' : 'look.wrong', { text: E.lineText(f.src, f.lookout.want), n: f.lookout.want }) + '</span>'); el.look.classList.add('show');
    } else el.look.classList.remove('show');
    // running out of time
    if (L.late && st.ch) {
      var want = fixedProgram(st.ch.id).split('\n'), have = st.ch.src.split('\n').map(J.norm), left = [], extra = 0;
      // each line with where it goes: its number in HER program, or the new line's place
      want.forEach(function (l, i) {
        if (!l.trim() || l.trim()[0] === '#' || have.indexOf(J.norm(l)) >= 0) return;
        var at = /^\s*return/.test(l) ? 'late.under' : i - extra >= have.length || (/\(\)$/.test(l) && have.length + extra < want.length) ? 'late.end' : 'late.at';
        left.push(str(at, { n: i + 1 - extra }) + ':\n' + l); if (at !== 'late.at') extra++;
      });
      setHtml(el.late, '<b class="top">' + str('late.line') + '</b><pre style="margin:8px 0 0;font:14px/20px Menlo,monospace;white-space:pre">' + esc(left.join('\n')) + '</pre><div class="row"><button class="ghost" data-act="closelate">' + str('help.close') + '</button></div>');
      el.late.classList.add('show');
    } else el.late.classList.remove('show');
    // the rocks
    if (f && f.boat && f.boat.black) { setHtml(el.rocks, '<span class="hand">' + str('boat.rocks') + '</span>'); el.rocks.classList.add('show'); el.help.classList.remove('show'); el.look.classList.remove('show'); el.late.classList.remove('show'); } else el.rocks.classList.remove('show');
    // fault cards
    var pick = f && f.step === 'name' && !f.name && (rd || solo) && !st.paused;
    setHtml(el.cards, cardsHtml(pick, f));
    // partner line
    if (solo || MODE === 'solo') el.partner.textContent = '';
    else {
      var p = others().filter(function (s) { return !st.gone[s]; })[0], line = '';
      if (p) {
        var q = live.quiet(p, 20000);
        if (f && f.typingBy === p && st.now - f.typingAt < 3000) line = str('partner.typing');
        else if (q === true) line = str('partner.quiet');
        else if (q === false) line = str('partner.here');
      }
      el.partner.textContent = line;
    }
  }
  el.help.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.getAttribute('data-act') === 'more') send('help', {}); else { L.help.closedAt = fault() ? fault().helpShown : 0; render(); } });
  el.late.addEventListener('click', function (e) { if (e.target.closest('button')) { L.late = false; render(); } });
  el.helpbtn.addEventListener('click', function () { L.help.closedAt = 0; send('help', {}); });
  el.sigbtn.addEventListener('click', function () { var ss = E.sigState(st, SEAT); if (ss.btn && !ss.live) send('signal', { s: ss.btn }); });
  el.sig.addEventListener('mousedown', function (e) { e.preventDefault(); });   // never take focus from the code box
  el.sig.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.getAttribute('data-act') === 'sighelp') { L.help.closedAt = 0; send('help', {}); if (innerWidth < 980) setTimeout(function () { el.help.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80); }
    send('sigok', {});
  });
  el.latebtn.addEventListener('click', function () { L.late = !L.late; render(); });
  el.pausebtn.addEventListener('click', function () { send('pause', {}); });
  el.cards.addEventListener('click', function (e) { var c = e.target.closest('.fcard.pick'); if (c) send('name', { card: c.getAttribute('data-card') }); });
  /* 1 Dec (F-J3L5-16): the fault cards on Name answer Enter and Space too, so a pupil on the keyboard can name the fault */
  el.cards.addEventListener('keydown', function (e) { var c = e.target && e.target.closest ? e.target.closest('.fcard.pick') : null; if (c && (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar')) { e.preventDefault(); c.click(); } });

  /* ---------- the overlays: chapter, swap, pause, link ---------- */
  function renderCard(f) {
    var t = st.now, html = null;
    if (st.ch && f && f.no && st.phase[0] === 'c') {
      var c = st.ch, first = f.no === 1 || (c.ids.length && c.fixedIds.length === 0 && f.stepAt === c.startAt);
      if (first && t < c.startAt + T.CARD) html = str('card.' + c.id) + (c.id === 'ch4' ? '<small>' + str('card.ch4.b') + '</small>' : '');
      else if (first && t < c.startAt + T.CARD + T.SWAP) html = f.no === 1 ? str(isSolo() ? 'swap.first.solo' : isFx(f) ? 'swap.first.fixer' : 'swap.first.reader') : str(isSolo() ? 'swap.solo' : isFx(f) ? 'swap.fixer' : 'swap.reader', { n: f.no });
      else if (f.step === 'swap') {
        if (f.name && f.name.skipped) html = str('swap.done', { n: f.no });
        else if (c.fixedIds.length < c.ids.length && f.no < E.TOTAL) { var nextNo = f.no + 1, nextFx = SEATS[(nextNo - 1) % SEATS.length]; if (st.gone[nextFx]) nextFx = SEATS.filter(function (s) { return !st.gone[s]; })[0]; html = str(isSolo() ? 'swap.solo' : nextFx === SEAT ? 'swap.fixer' : 'swap.reader', { n: nextNo }); }
      }
    }
    if (html) { setHtml(el.card.querySelector('.big'), html); el.card.classList.add('show'); } else el.card.classList.remove('show');
  }
  function renderCurtain() {
    if (st.paused) {
      setHtml(el.curtain, '<div class="line">' + str('pause.curtain') + '</div><button class="btn" data-act="carry">' + str('pause.carry') + '</button><button class="ghost" data-act="again">' + str('tour.again') + '</button>');
      el.curtain.classList.add('show');
    } else el.curtain.classList.remove('show');
    Snd.hold(!!st.paused);
  }
  el.curtain.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.getAttribute('data-act') === 'carry') send('carry', {}); else { L.tour = { i: 0, again: true }; send('carry', {}); } });
  function renderLink() {
    // solo, or the story is home (her partner has gone on to the questions): no partner bar (fault 54)
    if (MODE === 'solo' || (st && st.phase === 'home')) { el.linkbar.className = ''; document.body.classList.remove('linkon'); return; }
    var seen = others().some(function (s) { return live.quiet(s, 1e12) !== null; });
    if (!seen && L.pairOpenedAt != null && Date.now() - L.pairOpenedAt > T.LINK / K) L.linkLost = true;
    if (seen && L.linkLost) { L.linkLost = false; toast(str('link.back')); }
    var goneAny = others().some(function (s) { return st.gone[s]; }); // a partner the fold counts as gone (spec §7, link.gone)
    if (L.linkLost && st.phase !== 'pre1' || (L.linkLost && mine().stage !== 'sound' && mine().stage !== 'pair')) { el.linkbar.textContent = str('link.slow'); el.linkbar.className = 'show'; }
    else if (goneAny) { el.linkbar.textContent = str('link.gone'); el.linkbar.className = 'show'; }
    else el.linkbar.className = '';
    // the bar pushes the page down rather than covering the chapter strip and Pause
    document.body.classList.toggle('linkon', el.linkbar.className === 'show');
  }

  /* ---------- the tour ---------- */
  // built each time from the mode now: the platform's pair arrives by message after load (fault 42)
  function tourSteps() { var so = MODE === 'solo'; return [{ t: 'code', k: so ? 'tour.1.solo' : 'tour.1' }, { t: 'conwrap', k: 'tour.2' }, { t: 'baywrap', k: 'tour.3' }, { t: 'steps', k: 'tour.4a', k2: so ? null : 'tour.4b' }, { t: 'helpgo', k: so ? 'tour.5.solo' : 'tour.5', k2: so ? null : 'tour.5b' }]; }
  function renderTour(on) {
    if (!on) { el.tour.classList.remove('show'); return; }
    var TOUR = tourSteps();
    var i = Math.min(L.tour.i, TOUR.length - 1), step = TOUR[i];
    if (innerWidth < 980 && L.tour.seen !== i) { L.tour.seen = i; $(step.t).scrollIntoView({ block: 'center' }); }   // one column: bring the target into view
    var tg = $(step.t).getBoundingClientRect(), W = innerWidth, H = innerHeight;
    el.ring.style.left = (tg.left - 4) + 'px'; el.ring.style.top = (tg.top - 4) + 'px'; el.ring.style.width = (tg.width + 8) + 'px'; el.ring.style.height = (tg.height + 8) + 'px';
    setHtml(el.tcard, str(step.k) + (step.k2 ? '<br>' + str(step.k2) : '') + '<div class="row"><button class="btn" data-act="' + (i < TOUR.length - 1 ? 'next' : 'start') + '">' + str(i < TOUR.length - 1 ? 'tour.next' : 'tour.start') + '</button></div>');
    el.tour.classList.add('show');
    var cw = el.tcard.offsetWidth || 300, ch = el.tcard.offsetHeight || 150, cx, cy, tcx = tg.left + tg.width / 2, tcy = tg.top + tg.height / 2;
    if (W >= 980 && tg.width < W - cw - 64) { cx = tcx < W / 2 ? Math.min(W - cw - 16, tg.right + 24) : Math.max(16, tg.left - cw - 24); cy = Math.max(60, Math.min(H - ch - 16, tcy - ch / 2)); }
    else { cx = Math.max(16, Math.min(W - cw - 16, tcx - cw / 2)); cy = tcy < H / 2 ? Math.min(H - ch - 16, tg.bottom + 16) : Math.max(60, tg.top - ch - 16); }
    el.tcard.style.left = cx + 'px'; el.tcard.style.top = cy + 'px';
  }
  el.tcard.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.getAttribute('data-act') === 'next') { L.tour.i++; render(); }
    else if (L.tour.again) { L.tour.again = false; L.tour.i = 0; render(); }
    else send('ready', { stage: 'tour' });
  });

  /* ---------- the full pages ---------- */
  function setPage(key, html) { if (L.pageKey !== key) { el.page.innerHTML = '<div class="pg">' + html + '</div>'; L.pageKey = key; } el.page.classList.add('show'); el.app.classList.add('hide'); el.card.classList.remove('show'); el.tour.classList.remove('show'); }
  function pageSound() {
    var s = L.sound.stage, h = '<img class="big" src="img/headphones.svg" alt=""><h1>' + str('sound.put') + '</h1>';
    if (s === 0) h += '<p class="line">' + str('sound.press') + '</p><div class="row"><button class="btn" data-act="horn">' + str('sound.btn') + '</button></div>';
    if (s === 1) h += '<p class="line">' + str('sound.ask') + '</p><div class="row"><button class="btn" data-act="yes">' + str('sound.yes') + '</button><button class="ghost" data-act="no">' + str('sound.no') + '</button></div>';
    if (s === 2) h += '<p class="line">' + str('sound.check') + '</p><div class="row"><button class="btn" data-act="horn">' + str('sound.btn') + '</button><button class="ghost" data-act="without">' + str('sound.without') + '</button></div>';
    setPage('sound' + s, h);
  }
  function pagePair() {
    if (L.pair.at == null) { L.pair.at = Date.now(); L.pairOpenedAt = Date.now(); }
    if (Date.now() < L.pair.at + 2200 / K) { setPage('pair0', '<div class="radar"></div><h1>' + str('pair.finding') + '</h1>'); return; }
    var solo = MODE === 'solo' || L.linkLost, trio = MODE === 'trio', h;
    if (solo) h = '<h1>' + str('pair.solo.1') + '</h1><p class="line">' + str('pair.solo.2') + '</p><p class="line">' + str('pair.solo.3') + '</p>';
    else h = '<h1>' + str('pair.1') + '</h1><p class="line">' + str('pair.2') + '</p><p class="line">' + str(trio ? 'pair.3.trio' : 'pair.3') + '</p><p class="line">' + str(trio ? 'pair.4.trio' : 'pair.4') + '</p><p class="line">' + str('pair.5') + '</p>';
    h += '<div class="row"><button class="btn" data-act="pair">' + str('pair.begin') + '</button></div>';
    // the one-laptop card (link never came) is its own page, so it replaces the pair card when the 10 s run out
    var pk = solo ? 'pair1s' : 'pair1'; if (L.pageKey !== 'pair1' && L.pageKey !== 'pair1s') Snd.play('ceremony');
    setPage(pk, h);
  }
  function pageCold() {
    if (L.cold.at == null) L.cold.at = Date.now();
    var n = Math.min(5, 1 + Math.floor((Date.now() - L.cold.at) / (700 / K))), h = '';
    for (var i = 1; i <= n; i++) h += '<p class="line">' + str('cold.' + i) + '</p>';
    if (n >= 5) h += '<div class="row"><button class="btn" data-act="cold">' + str('cold.btn') + '</button></div>';
    setPage('cold' + n, h);
  }
  var R1 = 'def lamp_on():\n    light(beam)\n\nlamp_on()', R2 = 'blasts = 2\n\ndef fog_horn():\n    horn(blasts)';
  var T3A = 'def bearing():\n    print(214)\n\nb = bearing()\nradio(b)', T3B = 'def bearing():\n    return 214\n\nb = bearing()\nradio(b)';
  function pageR1() {
    var p = L.r1.pick, mark = {}; if (p != null) { mark[4] = 'ok'; if (p !== 4) mark[p] = 'right'; }
    var h = '<h1>' + str('r1.title') + '</h1><div class="prog' + (p == null ? ' ask' : '') + '" data-ask="r1">' + progHtml(R1, { mark: mark, pick: p == null }) + '</div><p class="line">' + str('r1.a') + '</p><p class="line">' + str('r1.b') + '</p><p class="line"><b>' + str('r1.ask') + '</b></p>';
    h += '<div class="verdict">' + (p == null ? '' : str(p === 4 ? 'r1.right' : 'r1.wrong')) + '</div>';
    if (p != null) h += '<div class="row"><button class="btn" data-act="r1">' + str('r.watch') + '</button></div>';
    setPage('r1' + p, h);
  }
  function pageR2() {
    var p = L.r2.pick, opts = seededShuffle(['r2.opt.1', 'r2.opt.2', 'r2.opt.3'], ROOM + 'r2'), h = '<h1>' + str('r2.title') + '</h1><div class="prog">' + progHtml(R2) + '</div><div class="con"></div><p class="line">' + str('r2.a') + '</p><p class="line">' + str('r2.b') + '</p><p class="line"><b>' + str('r2.ask') + '</b></p><div class="opts">';
    opts.forEach(function (k) { h += '<button class="opt' + (p != null ? (k === 'r2.opt.1' ? ' ok' : k === p ? ' no' : '') : '') + '" data-opt="' + k + '">' + str(k) + '</button>'; });
    h += '</div><div class="verdict">' + (p == null ? '' : str(p === 'r2.opt.1' ? 'r2.right' : 'r2.wrong')) + '</div>';
    if (p != null) h += '<div class="row"><button class="btn" data-act="r2">' + str('r.watch') + '</button></div>';
    setPage('r2' + p, h);
  }
  function pageT3() {
    var h = '<h1>' + str('t3.title') + '</h1>';
    if (L.t3.page === 1) { h += '<div class="prog">' + progHtml(T3A, { mark: { 2: 'hot' } }) + '</div><div class="con">214\n<span class="r">The radio got None.</span></div><p class="line">' + str('t3.a') + '</p><p class="line">' + str('t3.b') + '</p><div class="row"><button class="btn" data-act="t3next">' + str('t3.next') + '</button></div>'; setPage('t3a', h); return; }
    var p = L.t3.pick, opts = seededShuffle(['t3.opt.1', 't3.opt.2', 't3.opt.3'], ROOM + 't3');
    h += '<div class="prog">' + progHtml(T3B, { mark: { 2: 'ok' } }) + '</div><div class="con">The radio got 214.</div><p class="line">' + str('t3.c') + '</p><p class="line">' + str('t3.d') + '</p><p class="line"><b>' + str('t3.ask') + '</b></p><div class="opts">';
    opts.forEach(function (k) { h += '<button class="opt' + (p != null ? (k === 't3.opt.1' ? ' ok' : k === p ? ' no' : '') : '') + '" data-opt="' + k + '">' + str(k) + '</button>'; });
    h += '</div><div class="verdict">' + (p == null ? '' : str(p === 't3.opt.1' ? 't3.right' : 't3.wrong')) + '</div>';
    if (p != null) h += '<div class="row"><button class="btn" data-act="t3">' + str('r.watch') + '</button></div>';
    setPage('t3b' + p, h);
  }
  function pageWait() { setPage('wait', '<h1>' + str('partner.reading') + '</h1><div class="cardsrow">' + cardsHtml(false, null) + '</div>'); }
  function pageWorked() {
    var w = E.W[st.w.id], t = st.now - st.w.startAt, src = w.src, mark = {}, con = '', cap = str(w.kind === 'red' ? 'w.run.red' : 'w.run'), cards = null, stepNo = 1, fixT = 14000;
    var fixLen = w.fix.length, typed = Math.max(0, Math.min(fixLen, Math.floor((t - fixT) / (7000 / fixLen))));
    if (t >= 2000) con = conHtml(w.kind === 'none' ? ['Bearing 214'] : [], w.red || (w.kind === 'silent' ? '' : '')) + (w.kind === 'none' ? '\n<span class="r">The radio got None.</span>' : '');
    if (t >= 7000) { mark[w.line] = 'right'; cap = str('w.point', { n: w.line }); stepNo = 2; }
    if (t >= fixT) {
      stepNo = 3; cap = str('w.fix', { text: w.fix }); var part = w.fix.slice(0, typed), ls = src.split('\n');
      if (w.append) { ls.push(part); src = ls.join('\n'); mark[ls.length] = 'hot'; delete mark[w.line]; }
      else if (w.insertAfter) { ls.splice(w.insertAfter, 0, part); src = ls.join('\n'); mark[w.insertAfter + 1] = 'hot'; delete mark[w.line]; }
      else { ls[w.line - 1] = part; src = ls.join('\n'); mark[w.line] = 'hot'; }
    }
    if (t >= 22000) { stepNo = 4; con = conHtml(w.out, ''); if (w.kind === 'none') con += (con ? '\n' : '') + 'The radio got 214.'; mark = {}; cap = str('w.name', { text: str('fault.' + w.card) }); cards = w.card; }
    if (t >= 28000) cap = str(isSolo() ? 'w.turn.solo' : 'w.turn');
    // a stable shell per example: the parts update in place, so a click on Skip never lands on a torn-down button
    // 30 Nov live walk (F-J3L5-5): Skip sits beside the title, so it stays put while the example grows below it
    var skipped = st.w.skipped[SEAT], key = 'w' + st.w.id;
    if (L.pageKey !== key) setPage(key, '<div class="w"><div class="whead"><h1>' + str('w.title') + '</h1><div class="row" id="wrow"></div></div><span class="step" id="wstep"></span><div class="prog" id="wprog"></div><div class="con" id="wcon"></div><p class="cap" id="wcap"></p><div class="cardsrow" id="wcards"></div><p class="sub" id="wsub"></p></div>');
    var q = function (id) { return el.page.querySelector('#' + id); };
    setHtml(q('wstep'), str('step.' + stepNo)); setHtml(q('wprog'), progHtml(src, { mark: mark })); setHtml(q('wcon'), con); setHtml(q('wcap'), esc(cap));
    setHtml(q('wcards'), cards ? ['red', 'silent', 'none'].map(function (id) { return '<div class="fcard' + (id === cards ? ' lit' : '') + '"><b>' + str('fault.' + id) + '</b><span>' + str('fault.' + id + '.line') + '</span></div>'; }).join('') : '');
    setHtml(q('wsub'), skipped ? str('partner.watching') : '');
    setHtml(q('wrow'), (!skipped && t >= T.W_SKIP) ? '<button class="ghost" data-act="skip">' + str('w.skip') + '</button>' : '');
  }
  function pageHome() {
    if (L.home === 'end') { setPage('end', '<h1>' + str('home.1') + '</h1><p class="line">' + str('home.proto') + '</p><div class="row"><button class="ghost" data-act="extras">' + str('home.extras') + '</button></div>'); return; }
    if (L.home === 'extras') { pageExtras(); return; }
    if (EMB && MODE !== 'solo' && !L.askedNames) { L.askedNames = true; post({ type: 'names' }); }
    var names = others().map(function (s) { return NAMES[s]; }), known = names.every(Boolean), reveal = MODE === 'solo' ? str('home.reveal.solo') : names.length >= 2 ? str('home.reveal.trio', { name: names[0], name2: names[1] }) : str('home.reveal', { name: names[0] });
    var h = '<h1>' + str('home.1') + '</h1>' + (known || MODE === 'solo' ? '<p class="line">' + reveal + '</p>' : '') + '<p class="line">' + str(MODE === 'solo' ? 'home.score.solo' : 'home.score', { n: st.fixedCount, c: st.coins }) + '</p><p class="line">' + str('home.badges') + '</p><div>';
    st.badges.forEach(function (b) { h += '<span class="badge">' + str('badge.' + b).replace('Badge earned: ', '').replace('.', '') + '</span>'; });
    h += '</div><div class="row"><button class="btn" data-act="five">' + str('home.btn') + '</button><button class="ghost" data-act="extras">' + str('home.extras') + '</button></div>';
    setPage('home', h);
  }
  function extraCon(last) {
    if (!last) return '';
    var h = conHtml(last.console, '');
    (last.effects || []).forEach(function (e) { h += (h ? '\n' : '') + esc(str('extras.fx.' + e.fx, { v: e.v })); });
    if (last.red) h += (h ? '\n' : '') + '<span class="r">' + esc(last.red) + '</span>';
    else if (!last.fixed) h += (h ? '\n' : '') + '<span class="nf">' + esc(str('extras.notyet')) + '</span>';
    return h;
  }
  function pageExtras() {
    var X = st.extras[SEAT], h = '<h1>' + str('extras.line') + '</h1>';
    if (!L.extra.id) {
      /* 30 Nov live walk (F-J3L5-11/12): ticks from the story stay, and after the questions the way out is the lesson's finish button */
      var XD = {}, dn = 0; ((EXTRAS && H.xdone) || []).forEach(function (id) { XD[id] = 1; });
      h += '<p class="sub">' + str('extras.pick') + '</p><div class="xlist">';
      PR.EXTRAS.forEach(function (x) { var d = X.done[x.id] || XD[x.id]; if (d) dn++; h += '<button data-x="' + x.id + '" class="' + (d ? 'done' : '') + '">' + str('extras.' + x.id) + (d ? ' ✓' : '') + '</button>'; });
      h += '</div><div class="row"><button class="ghost" data-act="home">' + (EXTRAS && H.finish ? esc(H.finish) : str('pill.home')) + '</button></div>';
      setPage('xlist' + dn, h); return;
    }
    var x = PR.EXTRAS.filter(function (q) { return q.id === L.extra.id; })[0], last = X.last && X.last.id === x.id ? X.last : null;
    /* 30 Nov live walk (F-J3L5-8): a job line under the name, and the help the lesson's Stuck? Show me opens, one line at a time */
    h += '<p class="line"><b>' + str('extras.' + x.id) + '</b></p><p class="line xjob">' + str('extras.job') + '</p><textarea class="xed" id="xed" spellcheck="false">' + esc(L.extra.src) + '</textarea><div class="row"><button class="btn" data-act="xrun">' + str('run') + '</button><button class="ghost" data-act="xback">' + str('extras.back') + '</button></div>';
    h += '<div class="xhelp" id="xhelp"></div><div class="con">' + extraCon(last) + '</div><div class="verdict">' + (last && last.fixed ? str('extras.fixed') : '') + '</div>';
    /* V111 F-J3L5-18 (1 Dec live walk): after RUN the result and "Fixed" landed below the fold at 1366x625, so she saw nothing happen; bring them into view */
    if (L.pageKey !== 'x' + x.id) { setPage('x' + x.id, h); } else { var c = el.page.querySelector('.con'), v = el.page.querySelector('.verdict'); c.innerHTML = extraCon(last); v.textContent = last && last.fixed ? str('extras.fixed') : ''; if (last) { try { (v.textContent ? v : c).scrollIntoView({ block: 'nearest' }); } catch (e) {} } }
    var hn = last && last.fixed ? 0 : (L.extra.help || 0), xh = $('xhelp');
    if (xh) { setHtml(xh, hn ? extraHelp(x).slice(0, hn).map(function (t, i) { return i === hn - 1 ? '<b class="top">' + t + '</b>' : '<span class="dim">' + t + '</span><br>'; }).join('') : ''); xh.classList.toggle('show', !!hn); }
  }
  /* the help lines for one extra program, from the story's own help where it fits that program */
  function extraHelp(x) {
    var a = x.src.split('\n'), b = x.fixed.split('\n'), n = 0, d = 0;
    while (n < b.length && a[n] === b[n]) n++;
    a.forEach(function (l, i) { if (!d && /^def /.test(l)) d = i + 1; });
    var v = { n: n + 1, d: d, name: ((a[d - 1] || '').match(/^def (\w+)/) || [])[1] || '', text: (b[n] || '').trim(), v: ((a[n] || '').match(/\+ (\w+) \+/) || [])[1] || '' };
    var K = { name: ['help.NameError.1', 'help.NameError.2', 'help.NameError.3'], type: ['help.TypeError.1', 'help.TypeError.2', 'extras.help.type.3'],
      indent: ['help.IndentationError.1', 'help.IndentationError.2', 'help.IndentationError.3'], called: ['help.silent.1', 'help.silent.2', 'help.silent.3'],
      'return': ['help.none.1', 'extras.help.return.2', 'extras.help.return.3'] }[x.kind];
    return K.map(function (k) { return esc(str(k, v)); });
  }
  el.page.addEventListener('keydown', function (e) { if (e.target && e.target.id === 'xed') codeKeys(e.target, e); });
  el.page.addEventListener('focusin', function (e) { if (e.target && e.target.id === 'xed') e.target._live = false; });
  el.page.addEventListener('mouseup', function (e) { if (e.target && e.target.id === 'xed') e.target._live = true; });
  el.page.addEventListener('click', function (e) {
    var b = e.target.closest('button'), ln = e.target.closest('.prog.ask .ln');
    if (ln) { L.r1.pick = +ln.getAttribute('data-n'); render(); return; }
    if (!b) return;
    var act = b.getAttribute('data-act'), opt = b.getAttribute('data-opt'), x = b.getAttribute('data-x');
    if (opt) { if (opt.indexOf('r2') === 0 && L.r2.pick == null) L.r2.pick = opt; if (opt.indexOf('t3') === 0 && L.t3.pick == null) L.t3.pick = opt; render(); return; }
    if (x) { L.extra = { id: x, src: PR.EXTRAS.filter(function (q) { return q.id === x; })[0].src, last: null }; render(); return; }
    if (act === 'horn') { Snd.play('horn'); L.sound.stage = 1; render(); }
    else if (act === 'yes') soundDone(false);
    else if (act === 'no') { L.sound.stage = 2; render(); }
    else if (act === 'without') soundDone(true);
    else if (act === 'pair') send('ready', { stage: 'pair' });
    else if (act === 'cold') send('ready', { stage: 'cold' });
    else if (act === 'r1') send('ready', { stage: 'r1' });
    else if (act === 'r2') send('ready', { stage: 'r2' });
    else if (act === 't3next') { L.t3.page = 2; render(); }
    else if (act === 't3') send('ready', { stage: 't3' });
    else if (act === 'skip') send('skip', {});
    else if (act === 'five') { L.home = 'end'; send('ready', { stage: 'home' }); post({ type: 'done' }); }
    else if (act === 'extras') { L.home = 'extras'; L.extra.id = null; if (!mine().ready.home) send('ready', { stage: 'home' }); else render(); }
    else if (act === 'home') { if (EXTRAS) { post({ type: 'done' }); return; } L.home = 'home'; render(); }
    else if (act === 'xback') { L.extra.id = null; render(); }
    else if (act === 'xrun') { L.extra.src = $('xed').value; send('extra', { id: L.extra.id, src: L.extra.src }); }
  });

  /* ---------- the bay canvas ---------- */
  var wall0 = Date.now();
  function drawBay() {
    var c = el.bay.getContext('2d'), W = el.bay.clientWidth, H = el.bay.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!W || !H || !st) return;
    if (el.bay.width !== Math.round(W * dpr)) { el.bay.width = Math.round(W * dpr); el.bay.height = Math.round(H * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    var sc = W / 369, h = H / sc, Tm = (Date.now() - wall0) / 1000, f = fault(), bay = st.bay, lamp = bay.lamp ? 1 : 0;
    var done = (st.ch && st.ch.done) || st.phase === 'home', p = f && f.boat ? f.boat : { x: 0, drifting: false, black: false };
    c.save(); c.scale(sc, sc);
    A.sea(c, 369, h, Math.min(90, h * 0.3), Tm);
    var sz = Math.min(23, h / 9.5), x = 150, y = Math.max(8, h * 0.08) + sz * 0.7;
    if (lamp) A.beam(c, x, y, sz * 11, Tm + x, 1, 1);
    A.lighthouse(c, x, y, sz, { awake: lamp, smile: done ? 1 : 0, t: Tm, blink: 0 });
    if (Date.now() < L.hornUntil) { c.save(); c.strokeStyle = 'rgba(242,193,78,.9)'; c.lineWidth = 1.2; var k = ((Date.now() % 900) / 900); for (var i = 0; i < 3; i++) { c.beginPath(); c.arc(x + sz * 1.8, y + sz * 2.4, sz * (0.8 + i * 0.7 + k * 0.7), -0.7, 0.7); c.stroke(); } c.restore(); }
    A.rocks(c, 325, h * 0.72, 22, Tm);
    var bx = 52 + (p.x || 0) * 233, by = h * 0.76;
    A.boat(c, bx, by, Math.min(21, h / 12), done ? 'cheer' : 'worried', Tm, 0.05);
    var lit = lamp + (bay.horn ? 1 : 0) + (bay.radio != null ? 1 : 0);
    A.fog(c, 369, h, Tm, Math.max(0.25, 0.85 - lit * 0.28));
    if (p.drifting && p.x > 0.35) A.inset(c, 6, 6, 150, 82, 'worried', Tm);
    if (bay.radio != null) { c.save(); c.fillStyle = 'rgba(8,20,42,.8)'; A.rrect(c, 369 - 96, 8, 88, 22, 6); c.fill(); c.fillStyle = '#7fe0a8'; c.font = '600 11px Space Grotesk, sans-serif'; c.fillText('RADIO ' + bay.radio, 369 - 88, 23); c.restore(); }
    if (p.black) { c.fillStyle = 'rgba(2,6,14,.92)'; c.fillRect(0, 0, 369, h); }
    if (st.paused) { c.fillStyle = 'rgba(5,12,24,.45)'; c.fillRect(0, 0, 369, h); }
    c.restore();
  }
  function loop() { try { if (st && !el.app.classList.contains('hide')) drawBay(); } catch (e) { console.error(e); } requestAnimationFrame(loop); }

  /* ---------- transitions: sounds, toasts, the rocks ---------- */
  function transitions() {
    if (!prev) return;
    var f = fault(), pf = prev.ch && prev.ch.fault;
    if (f && f.lastRun && (!pf || pf.lastRun !== f.lastRun) && f.lastRunAt != null && f.lastRunAt > (pf && pf.lastRunAt || 0) && f.lastRun.shout) Snd.play('red');
    if (f && f.runAt != null && (!pf || pf.runAt !== f.runAt) && f.lastRun && f.lastRun.shout) Snd.play('red');
    if (st.bay.lamp && !prev.bay.lamp) Snd.play('lamp');
    if (st.bay.horn && !prev.bay.horn) { Snd.play('horn'); L.hornUntil = Date.now() + 3000; }
    if (st.bay.radio != null && prev.bay.radio == null) Snd.play('crackle');
    if (st.coins > prev.coins) Snd.play('coin');
    if (f && f.boat && f.boat.black && !(pf && pf.boat && pf.boat.black)) Snd.play('rewind');
    if (st.badges.length > prev.badges.length) { Snd.play('cheer'); toast(str('badge.' + st.badges[st.badges.length - 1]), 2800); }
    if (prev.phase[0] === 'c' && st.phase[0] !== 'c') Snd.play('cheer');
  }
  function watchRocks() { var f = fault(); if (f && f.rocksAt != null && st.now >= f.rocksAt && !st.paused) send('boat', { fail: true }); }

  /* ---------- render ---------- */
  function render() {
    if (!live) { if (L.begun) setPage('pair0', '<div class="radar"></div><h1>' + str('pair.finding') + '</h1>'); else pageSound(); return; }
    if (EXTRAS) { refold(); prev = st; L.home = 'extras'; pageExtras(); tellParent(); return; }
    refold(); transitions(); prev = st; tellParent();
    var stage = mine().stage, f = fault();
    if (Date.now() > L.toastUntil) el.toast.classList.remove('show');
    renderLink(); renderCurtain();
    // one column (a narrow window): the cards sit below the bay, so the Name step scrolls down to them and the next Run scrolls back up
    var sk = f ? f.no + ':' + f.step : ''; if (sk !== L.scrollStep) { L.scrollStep = sk; if (f && window.innerWidth < 980) { var m = $('main'); m.scrollTo({ top: f.step === 'name' ? m.scrollHeight : 0, behavior: 'smooth' }); } }
    if (st.phase === 'home' && stage === 'home') { pageHome(); renderTour(false); el.card.classList.remove('show'); return; }
    if (st.phase === 'home') { pageHome(); renderTour(false); el.card.classList.remove('show'); return; }
    if (stage === 'sound') { pageSound(); return; }
    if (stage === 'pair') { pagePair(); return; }
    if (stage === 'cold') { pageCold(); return; }
    if (stage === 'r1') { pageR1(); return; }
    if (stage === 'r2') { pageR2(); return; }
    if (stage === 't3') { pageT3(); return; }
    if (stage === 'wait') { pageWait(); return; }
    if (stage === 'watch') { pageWorked(); return; }
    // the hour layout (tour or chapter)
    el.page.classList.remove('show'); el.app.classList.remove('hide'); L.pageKey = '';
    renderStrip(); renderSteps(stage === 'tour' ? null : f); el.job.textContent = stage === 'tour' ? '' : jobLine(f);
    renderCard(f); renderCode(stage === 'tour' ? null : f); renderBaySide(stage === 'tour' ? null : f); keepLine(stage === 'tour' ? null : f);
    renderTour(stage === 'tour' || L.tour.again);
    if (stage === 'tour') { el.run.disabled = true; el.run.textContent = str('run'); el.helpbtn.classList.remove('hide', 'urgent'); el.helpbtn.classList.add('demo'); el.helpsign.textContent = str(isSolo() ? 'help.sign.solo' : 'help.sign'); setHtml(el.cards, cardsHtml(false, null)); el.crew.textContent = ''; }
    watchRocks();
  }
  /* the sound check is done before the room exists, so it rides in with the first move once the room is open */
  function soundDone(nosound) {
    if (live) { send('ready', { stage: 'sound', nosound: nosound }); return; }
    L.nosound = nosound; L.begun = true; post({ type: 'begin' }); render();
  }
  var EXTRAS = EMB && H.stage === 'extras';
  /* the platform keeps her place and pays each badge once (spec §10) */
  function tellParent() {
    if (!EMB || !st) return;
    var f = fault(), key = mine().stage + '|' + (f ? f.no + f.step : '') + '|' + live.log().length;
    if (key !== L.saveKey) { L.saveKey = key; post({ type: 'save', save: { stage: mine().stage, fault: st.faultNo || 0, pos: live.log().length, xd: Object.keys(((st.extras || {})[SEAT] || {}).done || {}) } }); }
    var paidN = L.paidN || 0;
    for (; paidN < st.badges.length; paidN++) post({ type: 'badge', id: st.badges[paidN] });
    L.paidN = paidN;
    // the room goes once every seat is home and has gone on to the questions (spec §7)
    if (live.remove && !L.removed && st.phase === 'home' && SEATS.every(function (s) { return st.local[s] && st.local[s].ready && st.local[s].ready.home; })) { L.removed = true; setTimeout(function () { live.remove(); }, 4000); }
  }
  /* 30 Nov live walk (F-J3L5-1): the lesson's green Stuck? Show me asks this page first, as the Rescue's does. It opens the
     next line of help, or makes the one thing to press now beat. It answers no only when it has nothing to show. */
  function beat(node) {
    if (!node || !node.getClientRects().length) return false;
    node.classList.remove('tlbeat'); void node.offsetWidth; node.classList.add('tlbeat');
    clearTimeout(node.__bt); node.__bt = setTimeout(function () { node.classList.remove('tlbeat'); }, 1000);
    try { node.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) {}
    return true;
  }
  function extraStuck() {
    var x = PR.EXTRAS.filter(function (q) { return q.id === L.extra.id; })[0], X = st.extras[SEAT], last = X.last && X.last.id === x.id ? X.last : null;
    if (last && last.fixed) return beat(el.page.querySelector('[data-act="xback"]'));
    L.extra.help = Math.min(3, (L.extra.help || 0) + 1); render();
    return beat($('xhelp'));
  }
  function stuck() {
    if (el.page.classList.contains('show')) {
      var pg = el.page;
      if (st && (EXTRAS || L.home === 'extras') && pg.querySelector('#xed, .xlist')) {
        if (L.extra.id) return extraStuck();
        return beat(pg.querySelector('.xlist button:not(.done)') || pg.querySelector('.row button'));
      }
      var opts = pg.querySelector('.opts');
      return beat(pg.querySelector('.prog.ask') || (opts && !opts.querySelector('.opt.ok') ? opts : null) || pg.querySelector('.row .btn') || pg.querySelector('#wcap'));
    }
    if (!st) return false;
    if (el.curtain.classList.contains('show')) return beat(el.curtain.querySelector('.btn'));
    if (el.tour.classList.contains('show')) return beat(el.tcard.querySelector('button'));
    var f = fault();
    if (!f || el.card.classList.contains('show')) return false;
    if ((f.step === 'point' || f.step === 'fix') && !el.helpbtn.classList.contains('hide')) {
      var open = f.helpShown > 0 && f.helpShown > L.help.closedAt;
      L.help.closedAt = 0;
      if (!open || f.helpShown < 3) send('help', {}); else render();
      return beat(el.help);
    }
    if (f.step === 'run' && !el.run.disabled) return beat(el.run);
    if (el.cards.querySelector('.fcard.pick')) return beat(el.cards);
    return beat(el.job);
  }
  window.addEventListener('message', function (e) {
    var m = e.data; if (!EMB || e.source !== parent || !m || m.tl !== 1) return;
    if (m.type === 'stuck') { var shown = false; try { shown = !!stuck(); } catch (x) { console.error(x); } post({ type: 'stuck', id: m.id, shown: shown }); return; }
    if (m.type === 'pair' && m.pair && !live) {
      seatUp(m.pair); start(m.pair);
      if (!EXTRAS) send('ready', { stage: 'sound', nosound: !!L.nosound }); else render();
    } else if (m.type === 'names' && m.names) {
      var nm = {}; SEATS.forEach(function (s, i) { nm[s] = Array.isArray(m.names) ? m.names[i] : m.names[s]; }); NAMES = nm; render();
    }
  });
  if (EXTRAS && !live) { seatUp({ room: 'EXTRAS', mode: 'solo', seat: 'A' }); start(null); }
  if (EMB && !EXTRAS) post({ type: 'loaded' });
  setInterval(function () { render(); }, 250);
  render(); loop();
  window.SameLightDebug = { seat: SEAT, state: function () { return st; }, send: send, log: function () { return live.log(); }, L: L, now: now, render: render };
})();
