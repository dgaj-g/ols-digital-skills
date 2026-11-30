/* J2 L5 THE SEARCH, Version 2: the free flight (spec V2 §11.4; challenge cards V104, 29 Nov 2026). The open hill, no clock:
   five challenge cards (a triangle, a pentagon, a star, stairs, growing lines) and her own loop. BEEP draws it in light.
   Py reads it, the same reader as the hour. SearchFree.judge(trace) says, card by card, ok or why not yet.
   A card she gets stays hers: the done cards go back to the platform in her saved place (place.free).
   window.SearchFree.last = { done, src, steps, cards, say } after each Run (the walker reads it). */
(function () {
  'use strict';
  var S = window.SearchStrings, Snd = window.SearchSound, S2 = window.Snd2, P = window.Pics, Py = window.Py, Box = window.Box, $ = U.$;
  var F = window.SearchFree = { last: null }, panel = $('#panel'), PXM = 2.2, CX = 540, CY = 470;
  /* the judge. Lines are the forwards that move; the turn between two lines is the change of heading between them,
     so a turn before the first line (to face another way) does not count */
  F.judge = function (tr) {
    var x = 0, y = 0, h = 0, fw = [], hs = [];
    tr.forEach(function (s) {
      if (s.op === 'forward') {
        if (s.v) { fw.push(s.v); hs.push(h); }
        x += Math.cos(h * Math.PI / 180) * s.v; y += Math.sin(h * Math.PI / 180) * s.v;
      } else if (s.op === 'left' || s.op === 'right') h += (s.op === 'left' ? 1 : -1) * s.v;
    });
    var n = fw.length, ch = [], k;
    for (k = 1; k < n; k++) ch.push(hs[k] - hs[k - 1]);
    function mod(d) { return ((d % 360) + 360) % 360; }
    function signed(d) { var m = mod(d); return m > 180 ? m - 360 : m; }
    function allIn(set) { return ch.length > 0 && ch.every(function (d) { return set.indexOf(Math.round(mod(d) * 1000) / 1000) !== -1; }); }
    var closed = n > 0 && Math.hypot(x, y) < 0.5, equal = n > 0 && fw.every(function (v) { return v === fw[0]; });
    var starTurns = allIn([144, 216]), pentTurns = allIn([72, 288]);
    var quarter = ch.every(function (d) { return Math.abs(signed(d)) === 90; });
    var alt = ch.every(function (d, i) { return i === 0 || signed(d) === -signed(ch[i - 1]); });
    var grows = fw.every(function (v, i) { return i === 0 || v > fw[i - 1]; });
    return { n: n,
      tri: n !== 3 ? 'few' : !equal ? 'equal' : !closed ? 'closed' : 'ok',
      pent: n !== 5 ? 'few' : !equal ? 'equal' : starTurns ? 'cross' : !closed ? 'closed' : 'ok',
      star: n !== 5 ? 'few' : !equal ? 'equal' : (closed && starTurns) ? 'ok' : (closed || pentTurns) ? 'cross' : 'closed',
      stairs: n < 8 ? 'few' : !quarter ? 'turn' : !alt ? 'alt' : 'ok',
      grow: n < 8 ? 'few' : !grows ? 'grow' : 'ok' };
  };
  /* each card's own small picture of what to draw: the same moves, drawn to fit the card */
  var SHAPES = { tri: [[3, 60, 120]], pent: [[5, 60, 72]], star: [[5, 80, 144]], stairs: [[4, 30, 90, 30, -90]], grow: [[12, 'i', 90]] };
  function drawCard(cv, id) {
    var pts = [[0, 0]], x = 0, y = 0, h = 0;
    SHAPES[id].forEach(function (sp) {
      for (var r = 0; r < sp[0]; r++) {
        for (var j = 1; j < sp.length; j += 2) {
          var d = sp[j] === 'i' ? r * 8 : sp[j]; x += Math.cos(h) * d; y -= Math.sin(h) * d; pts.push([x, y]); h += sp[j + 1] * Math.PI / 180;
        }
      }
    });
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
    var W = cv.width, H = cv.height, sc = Math.min((W - 20) / ((x1 - x0) || 1), (H - 20) / ((y1 - y0) || 1));
    var cx = cv.getContext('2d'); cx.clearRect(0, 0, W, H);
    cx.strokeStyle = '#9fd3ff'; cx.lineWidth = 5; cx.lineJoin = 'round'; cx.beginPath();
    pts.forEach(function (p, i) { var px = (W - (x1 - x0) * sc) / 2 + (p[0] - x0) * sc, py = (H - (y1 - y0) * sc) / 2 + (p[1] - y0) * sc; if (i) cx.lineTo(px, py); else cx.moveTo(px, py); });
    cx.stroke();
  }
  window.FreeFlight = async function () {
    var st = { kind: 'hill', ribbons: [], beep: { x: CX, y: CY, h: 0, torch: 1 }, lamb: null, ring0: 0, count: null, baa: null, fade: 0, dark: 0, black: 0, ring: 0, say: null }, over = false, run = 0;
    var oldScene = U.scene; U.scene = function (t, dt) { st.t = t; st.snowT = t; P.plan(Sc().ctx, st); };
    function Sc() { return window.SearchScene; }
    var place = window.SearchBridge.place || {}, CARDS = S.close.freeCards, IDS = CARDS.map(function (c) { return c.id; });
    var done = (Array.isArray(place.free) ? place.free : []).filter(function (id) { return IDS.indexOf(id) !== -1; }), tries = {};
    var sel = IDS.filter(function (id) { return done.indexOf(id) === -1; })[0] || IDS[0];
    U.strip(5, [0, 1, 2, 3, 4]);
    var scr = U.screen({ step: S.close.kicker, h: S.close.freeH, hold: true, next: S.btn.finish,
      html: '<div class="cards">' + CARDS.map(function (c) { return '<button class="ccard" data-id="' + c.id + '"><canvas width="144" height="104"></canvas><span class="cn">' + U.esc(c.name) + '</span><span class="tick">✓</span></button>'; }).join('') +
        '</div><p class="goal"></p><div class="slot"></div>' });
    function card(id) { return CARDS[IDS.indexOf(id)]; }
    function paint() {
      /* each paint draws the card pictures again, so a picture the browser dropped comes back */
      [].forEach.call(panel.querySelectorAll('.ccard'), function (b) { b.classList.toggle('sel', b.dataset.id === sel); b.classList.toggle('got', done.indexOf(b.dataset.id) !== -1); drawCard($('canvas', b), b.dataset.id); });
      $('.goal', panel).textContent = card(sel).goal;
    }
    [].forEach.call(panel.querySelectorAll('.ccard'), function (b) {
      var cv = $('canvas', b); cv.addEventListener('contextrestored', function () { drawCard(cv, b.dataset.id); });
      b.onclick = function () { sel = b.dataset.id; paint(); box.under(''); box.focus(); S2.tick(); };
    });
    var box = Box.make($('.slot', panel), { rows: 4, readyAt: 0, onRun: function (lines) { fly(lines); } });
    paint();
    scr.showNext(0);
    /* Run sits beside Finish on one row, so the panel fits a 768-high screen */
    var runB = $('.slot .run', panel), left = $('.btns > span', panel); if (runB && left) { left.appendChild(runB); runB.classList.remove('hide'); }
    function save() {
      var p = {}; Object.keys(place).forEach(function (k) { if (k !== 'name' && k !== 'stage' && k !== 'test') p[k] = place[k]; });
      p.free = done.slice(); place.free = done.slice(); window.SearchBridge.save(p);
    }
    function say(text, kind) { box.under(text, kind); F.last.say = text; }
    function judgeRun(tr) {
      var r = F.judge(tr), now = IDS.filter(function (id) { return r[id] === 'ok'; }), fresh = now.filter(function (id) { return done.indexOf(id) === -1; });
      fresh.forEach(function (id) { done.push(id); });
      if (fresh.length) save();
      F.last.cards = done.slice();
      var got = r[sel] === 'ok' ? sel : fresh[0];
      if (got) {
        var msg = S.close.freeGot.replace('{name}', card(got).name).replace('{k}', done.length);
        if (done.length === IDS.length) msg = S.close.freeAll;
        else if (got === sel) sel = IDS.filter(function (id) { return done.indexOf(id) === -1; })[0];
        /* the sound and its twin together: the card lights green with its tick, and the line under the box is green */
        paint(); say(msg, 'good'); if (fresh.length) { if (done.length === IDS.length) S2.chord(); else S2.flare(); }
        return;
      }
      var c = card(sel), why = r[sel];
      tries[sel] = (tries[sel] || 0) + 1;
      var line = why === 'few' ? c.few.replace('{n}', r.n) : why === 'equal' ? S.close.freeEqual : why === 'closed' ? S.close.freeClosed : c[why];
      say(S.close.freeNotYet + ' ' + line + (tries[sel] >= 2 ? '\n' + c.hint : ''), 'warn');
    }
    async function fly(lines) {
      if (over) return;
      var r = Py.read(lines, { known: ['forward', 'left', 'right', 'look'], loops: true, i: true });
      F.last = { done: false, src: lines.join('\n'), steps: 0, cards: done.slice(), say: '' };
      if (!r.ok || !r.prog.some(function (s) { return s.type === 'for'; })) {
        /* say what is wrong with her line; the 'on the card' wording belongs to the lessons, not free flight */
        var m = !r.ok && r.msg, ln = m && m.match(/^BEEP cannot read line (\d+)/);
        say(ln ? S.close.freeLine.replace('{n}', ln[1]) : (m && !/card/.test(m) ? m : S.close.freeNotRun), 'warn'); F.last.done = true; return;
      }
      box.under(''); var me = ++run, tr = Py.trace(r.prog, { cap: 40 }).slice(0, 400), b = st.beep, cut = false;
      st.ribbons = []; b.x = CX; b.y = CY; b.h = 0; Snd.rotor(0.6, 0.4);
      await box.run(tr, function (s, dur) {
        if (me !== run || over) { cut = true; return 'stop'; }
        F.last.steps++;
        if (s.op === 'forward') { var x0 = b.x, y0 = b.y, x1 = x0 + Math.cos(b.h) * s.v * PXM, y1 = y0 - Math.sin(b.h) * s.v * PXM, rb = { x0: x0, y0: y0, x1: x1, y1: y1, u: 0 }; st.ribbons.push(rb);
          return U.tween(dur * 0.85, function (k) { rb.u = k; b.x = U.lerp(x0, x1, k); b.y = U.lerp(y0, y1, k); }); }
        if (s.op === 'left' || s.op === 'right') { var h0 = b.h, d = (s.op === 'left' ? 1 : -1) * s.v * Math.PI / 180; return U.tween(dur * 0.6, function (k) { b.h = U.lerp(h0, h0 + d, k); }); }
        return null;
      }, { pace: 0.5 });
      box.endRun(); box.lock(false); Snd.rotor(0.3, 0.6);
      if (!cut && me === run && !over) judgeRun(tr);
      F.last.done = true;
    }
    await scr.done;
    over = true; U.clock.hide();
    U.scene = oldScene;
    U.strip(5, [0, 1, 2, 3, 4, 5]);
    U.screen({ step: S.close.kicker, h: S.close.finished, hold: true });
    $('.btns', panel).classList.add('hide');
    await U.wait(2.5);
    window.SearchBridge.done('end');
  };
})();
