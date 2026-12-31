/* Sound Booth (j1-09): the screens. Every word is in strings.js; every judgement is in engine.js. */
(function () {
  'use strict';
  var S = window.STRINGS, E = window.BoothEngine, X = S.x, P = E.plan(Shell.who), FAST = Shell.FAST;
  var MAIN = ['hook', 'about', 'beat', 'bluff', 'lev', 'stick', 'sq', 'live', 'out'];
  var COL = { kick: '#FF3D8B', clap: '#FFC400', bass: '#2F6BFF', bell: '#19C39A', hat: '#9B5DE5', ink: '#1B2456', blue: '#2F6BFF', orange: '#FF7A00', green: '#0A8F6B', red: '#E5263C', grid: '#DDE6F7' };

  /* one song, not 1 songs: a count of one drops the s (never after a full stop or a comma, so 5.1 seconds and 1,001 samples stay) */
  var fill = window.f;
  function one(t) { return t.replace(/(^|[^\d.,])1 (song|sample|number|dare|job|recorder|point|star|listener|level|second)s\b/g, function (_, a, w) { return a + '1 ' + w; }); }
  function f(s, o) { var r = fill(s, o); return Array.isArray(r) ? r.map(one) : one(r); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function num(n) { return Number(n).toLocaleString('en-GB'); }
  function say(t, cls) { return '<p class="say' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function big(t, cls) { return '<p class="big' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function kick(t) { return '<div class="kicker">' + esc(t) + '</div>'; }
  function row(h, cls) { return '<div class="row' + (cls ? ' ' + cls : '') + '">' + h + '</div>'; }
  function lab(t, cls, id) { return '<span class="sb-lab solid' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + esc(t) + '</span>'; }
  function face(m) { return '<i class="sb-face sb-f-' + m + '" aria-hidden="true">' + S.faces[m] + '</i>'; }   /* the rival's face changes as the score does */
  function rlab(t, m, cls) { return '<span class="sb-lab solid sb-rl' + (cls ? ' ' + cls : '') + '">' + face(m) + esc(t) + '</span>'; }
  function cap(t, cls) { return '<p class="sb-cap' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function two(a, b, cls) { return '<div class="sb-two' + (cls ? ' ' + cls : '') + '"><div class="sb-l">' + a + '</div><div class="sb-r">' + b + '</div></div>'; }
  function cvs(id, cls, act) { return '<canvas id="' + id + '" class="sb-cv' + (cls ? ' ' + cls : '') + '"' + (act ? ' data-act="' + act + '"' : '') + '></canvas>'; }
  function bar(id, act) { return '<div class="sb-clock"' + (act ? ' data-act="' + act + '"' : '') + ' id="' + id + 'w"><i id="' + id + '"></i></div>'; }
  function clickB(b) { return f(S.clickB, { b: b }); }
  function sel(act, arg) { return '[data-act="' + act + '"]' + (arg != null ? '[data-arg="' + arg + '"]' : ''); }
  function mk(sec, ph, o) { var T = S[sec]; if (!o.job) o.job = typeof T.job === 'string' ? T.job : T.job[ph]; if (!o.help) o.help = Array.isArray(T.help) ? T.help : T.help[ph]; if (!o.state) o.state = ph; return o; }

  /* ---------- canvas, clock and sound: nothing here is saved ---------- */
  var RT = { key: null, id: 0, step: null, cx: null, cy: null, t: 0, line: [], bad: 0, scr: '' }, KEY = null, AC = null, CUR = null, PL = null, WR = {};
  var HD = '';   // the tune she has already heard at this number of samples (for the help card only)
  var Z = 1, AFT = null;   // Z: how far the stage is grown on a big screen (fit); AFT: the screen's draw step, run again when Z changes
  function cv(id) { var c = $(id); if (!c) return null; var r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1; c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d)); var x = c.getContext('2d'); x.setTransform(d * Z, 0, 0, d * Z, 0, 0); return { c: c, x: x, W: r.width / Z, H: r.height / Z, r: r }; }
  function run(key, step) { RT.step = step; if (RT.key === key) return still(); RT.key = key; RT.t = 0; RT.scr = st.scr; var id = ++RT.id, last = performance.now(); (function loop(now) { if (id !== RT.id) return; var dt = Math.min(100, now - last); last = now; if (Shell.live()) RT.step(dt * Shell.SPEED); else toneOff(); requestAnimationFrame(loop); })(last); still(); }
  function still() { if (!Shell.live() && RT.step) RT.step(0); }   // help open or paused: the clock waits, but the picture is drawn, so the help never points at an empty box
  function stop() { RT.key = null; RT.id++; toneOff(); }
  function once(k) { if (WR[k]) return false; WR[k] = 1; return true; }
  document.addEventListener('mousemove', function (e) { RT.cx = e.clientX; RT.cy = e.clientY; RT.kb = 0; });
  document.addEventListener('keydown', function (e) { if (KEY && Shell.live() && KEY(e.key === ' ' ? 'Space' : e.key, e.repeat)) e.preventDefault(); });
  function ac() { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
  function hush() { if (CUR) { try { CUR.onended = null; CUR.stop(); } catch (e) {} CUR = null; } PL = null; }
  function play(buf, rate, loop, tag) {   /* real sound made from the numbers; the moving line on the picture is its twin for a pupil with no headphones */
    hush(); PL = { t0: performance.now(), dur: buf.length / rate * 1000, loop: !!loop, tag: tag || '', a: [buf, rate] }; if (FAST) return;
    try { var a = ac(), b = a.createBuffer(1, buf.length, rate); b.copyToChannel(buf, 0); var s = a.createBufferSource(), gn = a.createGain(); s.buffer = b; s.loop = !!loop; gn.gain.value = 0.7; s.connect(gn); gn.connect(a.destination); s.onended = function () { if (CUR === s) { CUR = null; PL = null; } }; s.start(); CUR = s; } catch (e) {}
  }
  /* paused, on another tab, or the welcome card: the booth goes silent; a looped track comes back when she carries on */
  var HELD = null;
  setInterval(function () {
    if (!Shell.live() && !Shell.helpOpen()) { if (PL && PL.loop && !HELD) HELD = { a: PL.a, tag: PL.tag, scr: st.scr }; hush(); toneOff(); }
    else if (HELD) { var h = HELD; HELD = null; if (h.scr === st.scr && Shell.live()) { play(h.a[0], h.a[1], true, h.tag); head(); } }
  }, 250);
  function playing(tag) { return !!PL && PL.tag === tag && (PL.loop || performance.now() - PL.t0 < PL.dur); }
  function head() { var w = document.querySelector('#stage .sb-wave'); if (!w || !PL) return; var el = performance.now() - PL.t0; if (!PL.loop && el > PL.dur) return; var h = document.createElement('i'); h.className = 'sb-head'; h.style.animation = 'sb-run ' + PL.dur + 'ms linear ' + (-(el % PL.dur)) + 'ms ' + (PL.loop ? 'infinite' : '1 forwards'); w.appendChild(h); }
  function tone(hz, pan) { if (FAST || !Shell.live()) return; try { var a = ac(); if (!RT.osc) { RT.osc = a.createOscillator(); RT.og = a.createGain(); RT.og.gain.value = 0.12; RT.pn = a.createStereoPanner ? a.createStereoPanner() : null; RT.osc.connect(RT.og); if (RT.pn) { RT.og.connect(RT.pn); RT.pn.connect(a.destination); } else RT.og.connect(a.destination); RT.osc.start(); } RT.osc.frequency.value = hz; if (RT.pn) RT.pn.pan.value = pan || 0; } catch (e) {} }
  function toneOff() { if (RT.osc) { try { RT.osc.stop(); } catch (e) {} RT.osc = null; } }
  function wave(c, buf, col) { var x = c.x, W = c.W, H = c.H, n = Math.max(1, Math.floor(buf.length / W)), i, k; x.clearRect(0, 0, W, H); x.strokeStyle = COL.grid; x.lineWidth = 1; x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); x.strokeStyle = col || COL.blue; x.beginPath(); for (i = 0; i < W; i++) { var lo = 1, hi = -1; for (k = i * n; k < (i + 1) * n && k < buf.length; k++) { if (buf[k] < lo) lo = buf[k]; if (buf[k] > hi) hi = buf[k]; } if (hi < lo) continue; x.moveTo(i + 0.5, H / 2 - hi * H * 0.46); x.lineTo(i + 0.5, H / 2 - lo * H * 0.46 + 1); } x.stroke(); }
  var BUF = {};
  function beatBuf(g, opt) { var k = JSON.stringify([g, opt || 0]); if (!BUF[k]) { BUF = {}; BUF[k] = E.render(g, opt); } return BUF[k]; }
  var TUNE = null; function tuneBuf() { return TUNE || (TUNE = E.tune(44100)); }

  /* ---------- her saved place ---------- */
  function grid0() { var g = {}; E.INS.forEach(function (n) { g[n] = [0, 0, 0, 0, 0, 0, 0, 0]; }); g.kick[0] = 1; g.kick[4] = 1; return g; }
  function hk0() { return { r: 0, ph: 'ready', line: [], pct: [], goes: 0, clicks: 0, won: 0, wins: 0 }; }
  function bl0() { return { ph: 'ready', i: 0, me: 0, him: 0, n: 0, bid: null, by: null, last: null, play: 0 }; }
  function lv0() { return { ph: 'ready', bits: 1, lives: E.CATCH.lives, held: 0, k: 0, base: 0, done: [], gd: [], gl: E.CATCH.lives, gout: 0, best: 0, play: 0 }; }
  function sk0() { return { ph: 'ready', S: E.stickNew(), i: 0, cur: null, play: 0, best: 0 }; }
  function sq0() { return { ph: 'ready', play: 0, t: 0, zap: [], goes: [], ev: '', evx: '', lk: 0, pct: 0, spoil: 0, miss: 0 }; }
  function li0() { return { ph: 'intro', tick: 0, set: { rate: E.LIVERATES[0], bits: E.LIVEBITS[0], ch: E.LIVECH[0] }, Ls: null, ev: '', n: 0, play: 0, best: 0 }; }
  function freshMain() { return { grid: grid0(), bt: { warn: 0 }, hk: hk0(), bl: bl0(), lv: lv0(), sk: sk0(), sq: sq0(), li: li0(), res: {}, x: {} }; }
  function used() { return E.used(st.grid); }

  /* ---------- START: fool the sampler ---------- */
  function drawTune(c, line, dots, copy, fr) {
    var x = c.x, W = c.W, H = c.H, N = E.FOOL.pts, i; fr = fr == null ? 1 : fr;
    function Y(v) { return H - 8 - v * (H - 16); } function Xk(k) { return k / (N - 1) * W; }
    x.clearRect(0, 0, W, H); x.setLineDash([]); x.strokeStyle = COL.grid; x.lineWidth = 1; for (i = 1; i < 6; i++) { x.beginPath(); x.moveTo(0, i * H / 6); x.lineTo(W, i * H / 6); x.stroke(); }
    if (line.length) { x.strokeStyle = COL.blue; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath(); line.forEach(function (v, k) { if (k) x.lineTo(Xk(k), Y(v)); else x.moveTo(Xk(k), Y(v)); }); x.stroke(); }
    if (copy && fr > 0.5) { var to = Math.floor((fr - 0.5) * 2 * N); x.strokeStyle = COL.orange; x.lineWidth = 3; x.setLineDash([9, 5]); x.beginPath(); for (i = 0; i < to && i < copy.length; i++) { if (i) x.lineTo(Xk(i), Y(copy[i])); else x.moveTo(Xk(i), Y(copy[i])); } x.stroke(); x.setLineDash([]); }
    if (dots) dots.forEach(function (d) { if (d[0] > fr * 2) return; x.fillStyle = COL.orange; x.strokeStyle = COL.ink; x.lineWidth = 2; x.beginPath(); x.arc(d[0] * W, Y(d[1]), dots.length > 30 ? 4 : 7, 0, 7); x.fill(); x.stroke(); });
  }
  function foolDone(G, o, line) { var n = o.nums[G.r]; G.line = line.map(function (v) { return Math.round(v * 1000) / 1000; }); var p = E.fool(G.line, n); G.pct[G.r] = p; G.won = E.foolWon(p, o.record[G.r]) ? 1 : 0; G.goes++; G.rep = 0; G.ph = 'res'; RT.rev = 0; RT.revOn = 1; stop(); snd(G.won ? 'ding' : 'thud'); if (o.done) o.done(G); }
  function foolScr(G, o) {
    var T = S.hook, n = o.nums[G.r], need = o.record[G.r], last = G.r === o.nums.length - 1, retry = G.r === 0 && !G.won && G.goes < 2, h, acts, go;
    function after() {
      var c = cv('cv'); if (!c) return;
      if (G.ph === 'ready') drawTune(c, []);
      if (G.ph === 'draw') { if (FAST) drawTune(c, RT.line); else run(o.scr + 'draw' + G.r, function (dt) {
        if (st.scr !== o.scr || G.ph !== 'draw') return stop(); var c2 = cv('cv'); if (!c2) return; RT.t += dt;
        var p = Math.min(1, RT.t / (E.FOOL.secs * 1000)), k = Math.floor(p * E.FOOL.pts), v = RT.cy == null ? 0.5 : 1 - Math.max(0, Math.min(1, (RT.cy - c2.r.top) / c2.r.height));
        while (RT.line.length < k) RT.line.push(v); drawTune(c2, RT.line); c2.x.fillStyle = COL.kick; c2.x.beginPath(); c2.x.arc(Math.max(8, p * c2.W), c2.H - 8 - v * (c2.H - 16), 9, 0, 7); c2.x.fill();
        $('clk').style.width = (100 - 100 * p) + '%'; $('left').textContent = f(T.left, { s: Math.ceil(E.FOOL.secs * (1 - p)) }); tone(E.lineHz(v));
        if (p >= 1) { foolDone(G, o, RT.line); Shell.save(); Shell.render(); } }); }
      if (G.ph === 'res') { var dots = E.samplePts(G.line, n), copy = E.copyLine(G.line, n); if (!Shell.live()) RT.rev = 1; /* help names the dashed line, so it is there at once */ if (RT.revOn && !FAST) run(o.scr + 'rev' + G.r + '.' + G.goes, function (dt) { var c3 = cv('cv'); if (st.scr !== o.scr || G.ph !== 'res' || !c3) return stop(); RT.rev = Math.min(1, RT.rev + dt / 1600); drawTune(c3, G.line, dots, copy, RT.rev); if (RT.rev >= 1) { RT.revOn = 0; stop(); } }); else drawTune(c, G.line, dots, copy, 1); head(); }
    }
    function draw() { G.ph = 'draw'; G.clicks = 0; RT.t = 0; RT.line = []; snd('on'); }
    acts = {
      start: draw,
      pen: function () { if (!FAST || G.ph !== 'draw') return; G.clicks++; var full = RT.bad ? E.sineLine(0, 0) : E.sineLine(3, 0.4); RT.line = full.slice(0, Math.floor(full.length * G.clicks / 3)); if (G.clicks >= 3) { RT.bad = 0; foolDone(G, o, full); } },
      mine: function () { play(E.lineBuf(G.line), 24000, false, 'mine'); }, copy: function () { play(E.lineBuf(E.copyLine(G.line, n)), 24000, false, 'copy'); },
      again: function () { G.ph = 'ready'; },
      /* the bigger sampler is handed HER OWN tune: no second wiggle unless she asks for one */
      more: function () { G.r++; G.goes = 0; G.rep = 1; G.pct[G.r] = E.fool(G.line, o.nums[G.r]); G.won = E.foolWon(G.pct[G.r], o.record[G.r]) ? 1 : 0; G.ph = 'res'; RT.rev = 0; RT.revOn = 1; snd(G.won ? 'ding' : 'toggle'); },
      dare: function () { hush(); draw(); }, next: function () { hush(); o.next(); }
    };
    if (G.ph === 'ready') return mk('hook', 'ready', { chip: o.chip, state: 'ready' + G.r, stage: kick(T.kick) + say(f(T.say, { n: n, need: need })) + '<div class="sb-wave sb-pad">' + cvs('cv') + '</div>' + row(btn('start', T.start, 0, 1)), acts: acts, after: after, auto: function () { return [sel('start')]; } });
    if (G.ph === 'draw') return mk('hook', 'draw', { chip: o.chip, state: 'draw' + G.r + (FAST ? G.clicks : ''), stage: row(lab(T.pen) + lab(f(T.keeps, { n: n })) + lab(f(T.left, { s: E.FOOL.secs }), 'sb-r', 'left'), 'sb-hud') + bar('clk') + '<div class="sb-wave sb-pad">' + cvs('cv', 'sb-live', FAST ? 'pen' : '') + '</div>', acts: acts, after: after, spot: '#cv', spotTag: S.tagMove, auto: function () { return ['#cv']; } });
    go = last ? btn('next', T.next, 0, 1) + btn('dare', T.dare, 1) : (retry ? btn('again', T.again, 0, 1) + btn('more', f(T.more, { n: o.nums[G.r + 1] }), 1) : btn('more', f(T.more, { n: o.nums[G.r + 1] }), 0, 1));
    h = say(G.rep ? f(G.won ? T.same1 : T.same0, { n: n }) : G.won ? T.won : T.lost, 'new ' + (G.won ? 'sb-ok' : 'sb-no')) + (last ? say(f(T.end1, { a: o.nums[0], pa: G.pct[0], b: n, pb: G.pct[G.r] }), 'new') + say(f(T.cd, { cd: num(S.data.cd) }), 'new') : say(f(T.pct, { p: G.pct[G.r], need: need }), 'new') + (retry ? say(T.tip, 'new') : ''));
    return mk('hook', 'res', { chip: o.chip, state: 'res' + G.r + (G.won ? 'w' : 'l') + (retry ? 'r' : '') + (G.rep ? 'p' : ''), help: last ? T.help.last : retry ? T.help.res : T.help.res1,
      stage: two('<div class="sb-wave sb-pad">' + cvs('cv') + '</div>' + cap(T.key), h + row(btn('mine', T.hearMine, 1) + btn('copy', T.hearCopy, 1), 'sb-tight') + row(go)), acts: acts, after: after,
      auto: function () { return [sel(last ? 'next' : 'more')]; } });
  }

  var SCREENS = {
    hook: function () { return foolScr(st.hk, { scr: 'hook', chip: 0, nums: E.FOOL.nums, record: E.FOOL.record, next: function () { go('about'); }, done: function (G) { if (G.r === 0) st.res.fool = Math.max(st.res.fool || 0, G.pct[0]); } }); },
    about: function () { var T = S.about; return mk('about', 'about', { chip: 0, stage: kick(T.kick) + big(T.big) + say(f(T.say, { n: E.LIVE.rival })) + row(btn('next', T.btn, 0, 1)), acts: { next: function () { go('beat'); Shell.firstDone(); } }, auto: function () { return [sel('next')]; } }); },

    /* ---------- her beat: five sounds, eight squares ---------- */
    beat: function () {
      var T = S.beat, u = used(), ok = u.length >= E.BEAT.min, ph = ok ? 'ok' : 'few', on = playing('beat');
      var g = '<div class="sb-grid" data-group="1">' + E.INS.map(function (n) { return '<div class="sb-grow"><span class="sb-gname">' + esc(S.names[n]) + '</span>' + st.grid[n].map(function (v, i) { return '<button class="sb-sq sb-' + n + (v ? ' on' : '') + '" data-act="sq" data-arg="' + n + ':' + i + '" aria-label="' + esc(S.names[n]) + ' ' + (i + 1) + '"></button>'; }).join('') + '</div>'; }).join('') + '</div>';
      var r = (ok ? say(T.stored) + say(f(T.stored2, { r: num(E.RATE), kb: Math.round(E.size(E.RATE, S.data.songBits, 1, E.LOOP_S) / 1000), s: E.LOOP_S })) : st.bt.warn ? say(f(T.need, { n: E.BEAT.min, k: u.length }), 'sb-no') : say(T.say)) + '<div class="sb-wave sb-mini">' + cvs('wv') + '</div>' + cap(T.wave) + row(btn('play', on ? T.stop : T.play, 1) + btn('keep', T.keep, 0, ok ? 1 : 0));
      return mk('beat', ph, { chip: 0, state: ph + (st.bt.warn && !ok ? 'w' : ''), stage: two(g, r, 'sb-beat'), spot: ok ? null : '.sb-grid', spotTag: S.tagGrid,
        acts: { sq: function (a) { var p = a.split(':'), row = st.grid[p[0]]; row[+p[1]] = row[+p[1]] ? 0 : 1; if (playing('beat')) play(beatBuf(st.grid), E.RATE, true, 'beat'); else if (row[+p[1]]) { var g1 = {}; E.INS.forEach(function (n) { g1[n] = [0, 0, 0, 0, 0, 0, 0, 0]; }); g1[p[0]][0] = 1; play(E.render(g1).subarray(0, E.RATE / 2), E.RATE, false, 'one'); } },
          play: function () { if (playing('beat')) hush(); else play(beatBuf(st.grid), E.RATE, true, 'beat'); },
          keep: function () { if (!ok) { st.bt.warn = 1; snd('thud'); return; } hush(); snd('ding'); go('bluff'); } },
        after: function () { var c = cv('wv'); if (c) wave(c, beatBuf(st.grid), COL.blue); head(); },
        auto: function () { var want = ['clap:2', 'bass:1', 'hat:3', 'bell:6'].filter(function (a) { var p = a.split(':'); return !st.grid[p[0]].some(function (v) { return v; }); }); return ok ? [sel('keep')] : [sel('sq', want[0])]; } });
    }
  };

  /* ---------- SAMPLES: call his bluff ---------- */
  function strip(c, hz, col, rate) {
    var x = c.x, W = c.W, H = c.H, i, n; x.clearRect(0, 0, W, H); x.setLineDash([]); x.strokeStyle = col; x.lineWidth = rate ? 2 : 2.5; x.beginPath();
    for (i = 0; i <= W; i += 0.5) { var y = H / 2 - Math.sin(2 * Math.PI * hz * 0.01 * i / W) * H * 0.4; if (i) x.lineTo(i, y); else x.moveTo(i, y); } x.stroke();
    if (!rate) return; n = Math.floor(rate * 0.01); var pts = []; for (i = 0; i <= n; i++) pts.push([i / rate / 0.01 * W, H / 2 - Math.sin(2 * Math.PI * hz * i / rate) * H * 0.4]);
    x.strokeStyle = E.bluffSafe(hz, rate) ? COL.green : COL.red; x.lineWidth = 3; x.beginPath(); pts.forEach(function (p, k) { if (k) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke();
    pts.forEach(function (p) { x.fillStyle = COL.orange; x.strokeStyle = COL.ink; x.lineWidth = 1.5; x.beginPath(); x.arc(p[0], p[1], n > 60 ? 2.5 : 4.5, 0, 7); x.fill(); x.stroke(); });
  }
  function blGame(G, o) { return E.bluffGame(E.seedOf(Shell.who, 'bluff', (o.x ? 50 : 0) + G.play), Math.max(E.myTop(st.grid), E.TOP.kick)); }
  function blOver(G) { return G.i >= E.BLUFF.rounds; }
  function blRound(G, R) { G.n = 0; G.last = null; if (R.opens === 'him') { G.bid = E.bluffOpen(R); G.by = 'him'; G.ph = 'bid'; } else { G.bid = null; G.by = null; G.ph = 'open'; } }
  function blRev(G, R, last) { G.last = last; G.ph = 'rev'; if (last.J.winner === 'me') G.me += E.bluffPts(G.i); else G.him += E.bluffPts(G.i); stop(); snd(last.J.winner === 'me' ? 'ding' : 'thud'); if (!last.slow) play(E.heldTone(R.top, G.bid, 0.8), 48000, false, 'rev'); }
  function blRival(G, R) { var m = E.bluffRival(R, G.bid, E.rng(E.seedOf(Shell.who, 'rival', G.play * 100 + G.i * 10 + G.n))); if (m.call) blRev(G, R, { bidder: 'me', J: E.bluffJudge(R, G.bid, 'me') }); else { G.bid = m.bid; G.by = 'him'; G.ph = 'bid'; G.n++; snd('tick'); } }
  function bluffScr(G, o) {
    var T = S.bluff, GM = blGame(G, o), R = GM[Math.min(G.i, GM.length - 1)], ph = G.ph, name = T.names[R.name], acts, hud, h;
    hud = row(lab(f(T.round, { i: Math.min(G.i, E.BLUFF.rounds - 1) + 1, n: E.BLUFF.rounds })) + lab(f(T.score, { a: G.me, b: G.him }), 'sb-sc') + (G.i >= E.BLUFF.rounds - 1 ? lab(f(T.worth, { n: E.BLUFF.last }), 'sb-badge sb-dbl') : ''), 'sb-hud');
    acts = {
      start: function () { blRound(G, R); snd('on'); },
      bid: function (a) { if (ph !== 'open' && ph !== 'bid') return; G.bid = +a; G.by = 'me'; G.ph = 'wait'; snd('toggle'); },
      think: function () { if (FAST && G.ph === 'wait') blRival(G, R); },
      call: function () { if (ph !== 'bid') return; blRev(G, R, { bidder: 'him', J: E.bluffJudge(R, G.bid, 'him') }); },
      hear: function () { if (ph === 'rev') play(E.heldTone(R.top, G.bid, 0.8), 48000, false, 'rev'); else play(E.heldTone(R.top, 48000, 0.7), 48000, false, 'myst'); },
      next: function () { hush(); G.i++; if (blOver(G)) { G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, G.me); if (!o.x) st.res.bluff = { a: G.me, b: G.him }; snd(G.me > G.him ? 'fanfare' : 'thud'); } else blRound(G, GM[G.i]); },
      again: function () { var b = G.best, p = G.play + 1, k; var n0 = bl0(); for (k in n0) G[k] = n0[k]; G.best = b; G.play = p; G.fin = 0; },
      done: function () { hush(); o.next(); }, back: function () { hush(); back(); }
    };
    function after() {
      E.REF.forEach(function (r, k) { var c = cv('rf' + k); if (c) strip(c, r[1], COL[r[0]]); });
      var m = cv('my'); if (m) strip(m, R.top, COL.ink); var rv = cv('rv'); if (rv) strip(rv, R.top, COL.ink, G.bid);
      if (FAST) return;
      if (ph === 'open' || ph === 'bid') run(o.scr + ph + G.i + '.' + G.n, function (dt) { RT.t += dt; var p = RT.t / (E.BLUFF.secs * 1000), b = $('clk'); if (b) b.style.width = Math.max(0, 100 - 100 * p) + '%'; if (p >= 1) { blRev(G, R, { slow: true, J: { winner: 'him', ok: true, comes: R.top } }); Shell.save(); Shell.render(); } });
      else if (ph === 'wait') run(o.scr + 'w' + G.i + '.' + G.n, function (dt) { RT.t += dt; if (RT.t >= 1500) { stop(); blRival(G, R); Shell.save(); Shell.render(); } });
      else stop();
    }
    if (ph === 'ready') return mk('bluff', 'ready', { chip: o.chip, stage: kick(T.kick) + say(T.rule) + say(T.ruleCall) + say(f(T.rule2, { n: E.BLUFF.rounds, k: E.BLUFF.last })) + row(btn('start', S.start, 0, 1)), acts: acts, after: after, auto: function () { return [sel('start')]; } });
    if (ph === 'end') { var won = G.me > G.him; return mk('bluff', 'end', { chip: o.chip, state: 'end' + (won ? 'w' : 'l'), help: o.x ? T.help.endX : T.help.end,
      stage: kick(T.kick) + big(f(won ? T.endWin : T.endLose, { a: G.me, b: G.him }), 'new ' + (won ? 'sb-ok' : 'sb-no')) + say(T.fact, 'new') + row(o.x ? btn('again', T.again, 0, 1) + btn('back', X.back, 1) : btn('done', T.next, 0, 1) + btn('again', T.again, 1)), acts: acts, after: after, auto: function () { return [sel(o.x ? 'back' : 'done')]; } }); }
    var strips = '<div class="sb-strips">' + E.REF.map(function (r, k) { return '<div class="sb-srow"><span class="sb-sn">' + esc(S.names[r[0]]) + '</span><span class="sb-hz">' + esc(f(S.hz, { n: num(r[1]) })) + '</span>' + cvs('rf' + k, 'sb-st') + '</div>'; }).join('') +
      '<div class="sb-srow sb-my"><span class="sb-sn">' + esc(R.known ? name : T.myst) + '</span><span class="sb-hz">' + esc(R.known ? f(S.hz, { n: num(R.top) }) : T.q) + '</span>' + cvs('my', 'sb-st') + '</div></div>' + cap(T.strips) + cap(T.dbl);
    if (ph === 'rev') { var L = G.last, J = L.J, w = J.winner === 'me', re = L.slow ? 'slow' : L.bidder === 'me' ? (J.ok ? 'heOops' : 'heGot') : (J.ok ? 'heTrue' : 'heCaught');
      h = hud + '<div class="sb-him sb-re' + (w ? ' sb-shake' : '') + '"><strong>' + face(w ? (re === 'heCaught' ? 'sad' : 'worry') : 'smug') + esc(T.him) + '</strong>' + say(T.react[re]) + '</div>' + (L.slow ? '' : say(f(J.ok ? T.ok : J.comes % R.top ? T.bad : T.none, { hz: num(R.top), out: num(J.comes) }), 'new ' + (J.ok ? 'sb-ok' : 'sb-no'))) + say(f(T.need, { name: name, hz: num(R.top), n: num(2 * R.top) }), 'new') + row((L.slow ? '' : lab(f(w ? T.win : T.lose, { n: E.bluffPts(G.i) }), 'sb-badge ' + (w ? 'sb-won' : 'sb-lost'))) + btn('next', T.nextR, 0, 1) + (L.slow ? '' : btn('hear', T.hear, 1)));
      return mk('bluff', 'rev', { chip: o.chip, state: 'rev' + G.i + (w ? 'w' : 'l') + (L.slow ? 's' : ''), help: L.slow ? T.help.revS : J.ok ? T.help.rev : T.help.revBad, stage: two('<div class="sb-wave sb-pad sb-rv">' + cvs('rv') + '</div>' + cap(T.why), h), acts: acts, after: after, auto: function () { return [sel('next')]; } }); }
    var mine = ph !== 'wait', speech = ph === 'open' ? T.openSay : ph === 'wait' ? f(T.mine, { n: num(G.bid) }) : f(G.n ? T.under : T.his, { n: num(G.bid) });
    h = hud + '<div class="sb-him' + (ph === 'wait' ? ' sb-think' : '') + '"' + (FAST && ph === 'wait' ? ' data-act="think"' : '') + '><strong>' + face(ph === 'wait' ? 'think' : G.me > G.him ? 'worry' : G.him > G.me ? 'smug' : 'calm') + esc(T.him) + '</strong>' + say(speech) + (ph === 'wait' ? '<span class="sb-dots"><i></i><i></i><i></i></span>' : '') + '</div>' +
      (mine && !FAST ? '<div class="sb-crow">' + lab(T.clock) + bar('clk') + '</div>' : '') +
      '<div class="sb-bids" data-group="1">' + E.BID.map(function (b) { return '<button class="sm sb-bid' + (G.by === 'me' && G.bid === b ? ' on' : '') + '" data-act="bid" data-arg="' + b + '"' + (!mine || (G.bid != null && b >= G.bid) ? ' disabled' : '') + '>' + num(b) + '</button>'; }).join('') + '</div>' +
      row('<button data-act="call"' + (ph === 'bid' ? '' : ' disabled') + '>' + esc(T.call) + '</button>' + btn('hear', T.hear, 1), 'sb-tight');
    var floor = ph === 'bid' && G.bid != null && G.bid <= E.BID[E.BID.length - 1];
    return mk('bluff', ph, { chip: o.chip, state: ph + G.i, stage: two(strips, h, 'sb-bl'), help: floor ? T.help.floor : R.known && ph === 'open' ? T.help.openK : R.known && ph === 'bid' ? T.help.bidK : null, spot: floor ? sel('call') : ph === 'wait' ? '.sb-him' : '.sb-bids', spotTag: floor ? S.tagPress : ph === 'wait' ? S.tagLook : S.tagChoose, acts: acts, after: after,
      auto: function () { if (ph === 'wait') return [sel('think')]; if (ph === 'bid' && (!E.bluffSafe(R.top, G.bid) || R.low >= G.bid)) return [sel('call')]; return [sel('bid', R.low)]; } });
  }
  SCREENS.bluff = function () { return bluffScr(st.bl, { scr: 'bluff', chip: 1, next: function () { go('lev'); } }); };

  /* ---------- BITS: hold the levels ---------- */
  var LV = { GX: 150, gap: 48, pad: 14, VX: 0.3, flash: 1100 };
  function lvLevel(G, c) { var L = E.levels(G.bits); if (RT.kb) return Math.max(0, Math.min(L - 1, RT.kl || 0)); var my = RT.cy == null ? c.H / 2 : (RT.cy - c.r.top) / Z; return Math.max(0, Math.min(L - 1, Math.round((c.H - LV.pad - my) / (c.H - 2 * LV.pad) * (L - 1)))); }
  var MB = [2, 4, 8, 16];
  function hearts(n) { return new Array(Math.max(0, n) + 1).join('♥'); }
  function lvSeed(G) { return E.seedOf(Shell.who, 'ghost', G.play); }
  function ghLevel(G, k) { var L = E.levels(G.bits), n = E.nearest(E.waveV(G.base + k), L); return E.ghost(lvSeed(G), G.bits)[k] ? n : n + (n + 1 < L ? 1 : -1); }
  function ghCatch(G, k) { if (G.gout) return; var ok = E.ghost(lvSeed(G), G.bits)[k]; G.gd.push(ok ? 1 : 0); if (!ok) { G.gl--; if (G.gl <= 0) G.gout = G.bits; } }
  function lvDraw(G, c, t, mine) {
    var x = c.x, W = c.W, H = c.H, L = E.levels(G.bits), per = E.CATCH.per[G.bits - 1], n = E.catchN(G.bits), k, i, GX2 = LV.GX - LV.gap;
    function ly(n) { return H - LV.pad - n / (L - 1) * (H - 2 * LV.pad); } function vy(v) { return H - LV.pad - v * (H - 2 * LV.pad); }
    x.clearRect(0, 0, W, H); x.strokeStyle = '#9FB2E0'; x.lineWidth = L > 16 ? 0.7 : 1.6; for (i = 0; i < L; i++) { x.beginPath(); x.moveTo(0, ly(i)); x.lineTo(W, ly(i)); x.stroke(); }
    x.strokeStyle = COL.ink; x.lineWidth = 3; x.beginPath(); x.moveTo(LV.GX, 0); x.lineTo(LV.GX, H); x.stroke();
    if (!G.gout) { x.strokeStyle = '#8A93B5'; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(GX2, 0); x.lineTo(GX2, H); x.stroke(); x.setLineDash([]); }
    for (k = Math.max(0, G.k - 1); k < Math.min(n, G.k + 7); k++) { var px = LV.GX + ((k + 1) * per - t) * LV.VX; if (px > W + 10) break; if (k < G.k && (G.gout || px < GX2)) continue; x.globalAlpha = k < G.k ? 0.45 : 1; x.fillStyle = COL.orange; x.strokeStyle = COL.ink; x.lineWidth = 2; x.beginPath(); x.arc(px, vy(E.waveV(G.base + k)), 8, 0, 7); x.fill(); x.stroke(); x.globalAlpha = 1; }
    G.done.forEach(function (d, j) { x.fillStyle = d ? '#19C39A' : COL.red; x.fillRect(LV.GX - (G.done.length - j) * 12 - 2, H - 12, 10, 10); });
    if (!G.gout) {   /* Crusher's grey catcher sits one sample behind hers, so it never shows her the answer */
      G.gd.forEach(function (d, j) { x.fillStyle = d ? '#9AA6C4' : '#F2A1A1'; x.fillRect(GX2 - (G.gd.length - j) * 9 - 2, 2, 7, 7); });
      i = G.k ? ghLevel(G, G.k - 1) : Math.floor(L / 2); x.fillStyle = '#C9D0E3'; x.strokeStyle = '#6B7699'; x.lineWidth = 2; x.fillRect(GX2 - 11, ly(i) - 8, 22, 16); x.strokeRect(GX2 - 11, ly(i) - 8, 22, 16);
    }
    x.fillStyle = COL.kick; x.strokeStyle = COL.ink; x.lineWidth = 2; x.fillRect(LV.GX - 13, ly(mine) - 9, 26, 18); x.strokeRect(LV.GX - 13, ly(mine) - 9, 26, 18);
    if (G.flash && t < LV.flash) { x.font = '900 34px Nunito, sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = '#fff'; x.fillStyle = COL.ink; x.strokeText(f(S.lev.flash, { l: L }), W * 0.62, H / 2 + 12); x.fillText(f(S.lev.flash, { l: L }), W * 0.62, H / 2 + 12); }
  }
  /* a stage is cleared: the next one starts by itself, with twice the levels and no stop */
  function lvStage(G) {
    G.held = E.levels(G.bits); G.best = Math.max(G.best || 0, G.held); snd('ding'); play(E.quant(tuneBuf().subarray(0, 88200), G.bits), 44100, false, 'q');
    if (G.bits >= E.CATCH.maxBits) { G.ph = 'res'; G.fin = 1; return; }
    G.bits++; G.lives = E.CATCH.lives; if (!G.gout) G.gl = E.CATCH.lives; G.base += G.k; G.k = 0; G.done = []; G.gd = []; G.flash = 1;
  }
  function lvCrash(G) { G.ph = 'res'; G.fin = 1; G.crash = 1; snd('buzz'); }
  function levScr(G, o) {
    var T = S.lev, from = o.x ? E.CATCH.xFrom : 1, ph, L, acts, h;
    if (G.ph === 'ready' && G.bits < from) G.bits = from;
    ph = G.ph; L = E.levels(G.bits);
    var hud = row(lab(f(G.bits === 1 ? T.hud1 : T.hud, { b: G.bits, l: L })) + lab(T.lives + ' ' + hearts(G.lives), 'sb-lives') + lab(f(T.held, { n: G.held })) + rlab(G.gout ? T.gout : T.ghost + ' ' + hearts(G.gl), G.gout ? 'sad' : G.gl < E.CATCH.lives ? 'worry' : 'calm', 'sb-gh'), 'sb-hud');
    function begin(bits) { var n0 = lv0(), k, b = G.best, p = G.play + (G.fin ? 1 : 0); for (k in n0) G[k] = n0[k]; G.best = b; G.play = p; G.fin = 0; G.crash = 0; G.bits = bits; G.held = bits > from ? E.levels(bits - 1) : 0; G.base = (G.play * 5) % 9; G.ph = 'play'; snd('on'); }
    acts = {
      start: function () { begin(from); },
      hold: function () { var i, n = E.catchN(G.bits); if (!FAST || G.ph !== 'play') return; if (RT.bad) { RT.bad = 0; G.done = [0, 0, 0]; G.k = 3; G.lives = 0; lvCrash(G); } else { G.done = []; for (i = 0; i < n; i++) { G.done.push(1); ghCatch(G, i); } G.k = n; lvStage(G); } if (!o.x) st.res.lev = Math.max(st.res.lev || 0, G.held); },
      again: function () { hush(); begin(G.crash ? G.bits : from); }, next: function () { hush(); if (o.x) return back(); o.next(); }, back: function () { hush(); back(); }
    };
    function after() {
      var c = cv('cv'); if (!c) return stop(); if (ph !== 'play' || FAST) { lvDraw(G, c, G.k * E.CATCH.per[G.bits - 1], Math.floor(L / 2)); if (ph !== 'play') stop(); return; }
      var per = E.CATCH.per[G.bits - 1], n = E.catchN(G.bits), fresh = RT.key !== o.scr + 'p' + G.play + '.' + G.bits;
      KEY = function (k) { if (k !== 'ArrowUp' && k !== 'ArrowDown') return false; var c2 = cv('cv'); if (!RT.kb && c2) RT.kl = lvLevel(G, c2); RT.kb = 1; RT.kl = Math.max(0, Math.min(E.levels(G.bits) - 1, (RT.kl || 0) + (k === 'ArrowUp' ? 1 : -1))); return true; };
      run(o.scr + 'p' + G.play + '.' + G.bits, function (dt) {
        var c2 = cv('cv'); if (!c2 || G.ph !== 'play') return stop(); RT.t += dt; var mine = lvLevel(G, c2), ch = 0, adv = 0;
        while (G.ph === 'play' && !adv && RT.t >= (G.k + 1) * per) { var ok = E.catchOk(E.waveV(G.base + G.k), mine, G.bits); G.done.push(ok ? 1 : 0); ghCatch(G, G.k); G.k++; ch = 1; if (ok) snd('tick'); else { G.lives--; snd('thud'); } if (G.lives <= 0) lvCrash(G); else if (G.k >= n) { lvStage(G); adv = 1; } }
        if (G.ph !== 'play' || adv) { if (!o.x) st.res.lev = Math.max(st.res.lev || 0, G.held); if (adv && RT.kb) RT.kl = (RT.kl || 0) * 2; stop(); Shell.save(); return Shell.render(); }
        if (ch) { var lv = document.querySelector('#stage .sb-lives'); if (lv) lv.textContent = T.lives + ' ' + hearts(G.lives); lv = document.querySelector('#stage .sb-gh'); if (lv) lv.lastChild.textContent = G.gout ? T.gout : T.ghost + ' ' + hearts(G.gl); }
        lvDraw(G, c2, RT.t, mine);
      });
      if (fresh) RT.t = G.k * per;
    }
    if (ph === 'ready') return mk('lev', 'ready', { chip: o.chip, stage: kick(T.kick) + say(T.say) + say(T.say2) + cap(T.keys) + row(btn('start', S.start, 0, 1) + (o.x ? btn('back', X.back, 1) : '')), acts: acts, after: after, auto: function () { return [sel('start')]; } });
    if (ph === 'play') return mk('lev', 'play', { chip: o.chip, state: 'play' + G.bits, help: G.bits > from ? T.help.more : T.help.play, stage: hud + '<div class="sb-wave sb-lev">' + cvs('cv', 'sb-live', FAST ? 'hold' : '') + '</div>', spot: '#cv', spotTag: S.tagMove, acts: acts, after: after, auto: function () { return ['#cv']; } });
    var won = G.held > E.CATCH.record;
    h = (G.crash ? row(lab(f(T.crash, { l: L, n: E.CATCH.lives }), 'sb-badge sb-lost')) : '') + say(G.held ? f(G.held < 3 ? T.res1 : T.res, { l: G.held, b: Math.round(Math.log(G.held) / Math.LN2) }) : T.res0, 'new') + say(won ? T.beat : f(T.under, { n: E.CATCH.record }), 'new ' + (won ? 'sb-ok' : '')) + say(T.depth, 'new') + cap(f(T.song, { b: S.data.songBits, l: num(E.levels(S.data.songBits)) })) +
      row(o.x ? discPill('lev') + btn('again', G.crash ? f(T.againAt, { l: L }) : T.again, 0, 1) + btn('back', X.back, 1) : btn('next', T.next, won || !G.crash ? 0 : 1, won || !G.crash ? 1 : 0) + btn('again', G.crash ? f(T.againAt, { l: L }) : T.again, won || !G.crash ? 1 : 0, won || !G.crash ? 0 : 1));
    return mk('lev', 'res', { chip: o.chip, state: 'res' + (G.crash ? 'c' : '') + G.held, help: o.x ? (G.crash ? T.help.resX : T.help.resXw) : won || !G.crash ? T.help.res : T.help.res0, stage: kick(T.kick) + h, acts: acts, after: after, auto: function () { return [sel(o.x ? 'back' : 'next')]; } });
  }
  SCREENS.lev = function () { return levScr(st.lv, { scr: 'lev', chip: 2, next: function () { go('stick'); } }); };

  /* ---------- FILE SIZE: stack the stick ---------- */
  var SK = E.STICK, ENT = 6, ALLC = SK.cols + ENT;
  function skSongs(G, o) { return E.stickSongs(E.seedOf(Shell.who, 'stick', (o.x ? 50 : 0) + G.play)); }
  function skSpawn(G, songs) { var s = songs[G.i]; G.cur = s ? { w: 4, lane: 2, c: 0, len: s.mins, rate: S.data.cd, bits: S.data.songBits } : null; }
  function skLim(G) { return ALLC - E.stickAt(G.S, G.cur.lane, G.cur.w); }
  function skEnd(G, o, full) { G.ph = 'end'; G.fin = 1; G.full = full ? 1 : 0; G.cur = null; G.best = Math.max(G.best || 0, G.S.stars); if (!o.x) st.res.stick = Math.max(st.res.stick || 0, G.S.stars); stop(); snd(G.S.stars > SK.record ? 'fanfare' : full ? 'buzz' : 'ding'); }
  function skLand(G, o, songs) { var c = G.cur; if (!E.stickLand(G.S, c.lane, c.w, c.len)) return skEnd(G, o, true); snd('clunk'); G.i++; if (G.i >= songs.length) return skEnd(G, o, false); skSpawn(G, songs); if (G.cur.len > skLim(G)) skEnd(G, o, true); }
  function skBox(c, col, cls, id) { return '<i class="sb-blk ' + cls + ' sb-w' + c.w + '"' + (id ? ' id="' + id + '"' : '') + ' style="left:calc(var(--cw)*' + col + ');top:calc(var(--cw)*' + c.lane + ');width:calc(var(--cw)*' + c.len + ' - 3px);height:calc(var(--cw)*' + c.w + ' - 3px)">' + SK.stars[c.w] + '★</i>'; }
  function stickScr(G, o) {
    var T = S.stick, ph = G.ph, songs = skSongs(G, o), c = G.cur, acts, h;
    var total = Math.round(SK.cols * SK.lanes * SK.cellMB);
    function pic() { return '<div class="sb-stk"><div class="sb-ent"></div><div class="sb-usb"><span>' + esc(f(T.label, { mb: total })) + '</span></div>' + G.S.blocks.map(function (b) { return skBox(b, ALLC - b.d - b.len, 'sb-in'); }).join('') + (c ? skBox(c, c.c, 'sb-cur', 'blk') : '') + '</div>'; }
    function hud() { return row(lab(f(T.stars, { n: G.S.stars }), 'sb-sc') + lab(f(T.rec, { n: SK.record })) + (c ? lab(f(T.come, { k: songs.length - G.i - 1 })) : ''), 'sb-hud'); }
    acts = {
      start: function () { var b = G.best, p = G.play + (G.fin ? 1 : 0), n0 = sk0(), k; for (k in n0) G[k] = n0[k]; G.best = b; G.play = p; G.fin = 0; G.full = 0; G.ph = 'play'; skSpawn(G, skSongs(G, o)); snd('on'); },
      up: function () { acts.move(-1); }, down: function () { acts.move(1); },
      move: function (d) { if (!c) return; var nl = c.lane + d; if (nl >= 0 && nl + c.w <= SK.lanes && c.c + c.len <= ALLC - E.stickAt(G.S, nl, c.w)) { c.lane = nl; snd('tick'); } else snd('thud'); },
      rate: function () { if (c && c.rate === S.data.cd) { c.rate /= 2; c.w /= 2; snd('toggle'); } },
      bits: function () { if (c && c.bits === S.data.songBits) { c.bits /= 2; c.w /= 2; snd('toggle'); } },
      send: function () { if (!c) return; c.c = Math.max(c.c, skLim(G) - c.len); skLand(G, o, songs); },
      again: function () { acts.start(); G.ph = 'ready'; G.cur = null; }, done: function () { o.next(); }, back: function () { back(); }
    };
    function after() {
      if (ph !== 'play' || FAST) return stop();
      KEY = function (k) { var m = { ArrowUp: 'up', ArrowDown: 'down', r: 'rate', R: 'rate', b: 'bits', B: 'bits', Space: 'send' }[k]; if (!m || G.ph !== 'play') return false; c = G.cur; acts[m](); Shell.save(); Shell.render(); return true; };
      run(o.scr + 'f' + G.play + '.' + G.i, function (dt) { RT.t += dt; var gap = Math.max(260, (o.x ? E.L2.stickFall : SK.fall) - G.i * 8), cc = G.cur; if (RT.t < gap || !cc) return; RT.t -= gap;
        if (cc.c + cc.len >= skLim(G)) { skLand(G, o, songs); Shell.save(); return Shell.render(); } cc.c++; var el = $('blk'); if (el) el.style.left = 'calc(var(--cw)*' + cc.c + ')'; });
    }
    if (ph === 'ready') return mk('stick', 'ready', { chip: o.chip, stage: kick(T.kick) + say(f(T.say, { a: SK.stars[4] })) + say(T.say2) + cap(T.keys) + row(btn('start', S.start, 0, 1) + (o.x ? btn('back', X.back, 1) : '')), acts: acts, after: after, auto: function () { return [sel('start')]; } });
    if (ph === 'end') { var won = G.S.stars > SK.record;
      h = big(G.full ? f(T.full, { k: songs.length - G.i }) : f(T.all, { n: songs.length }), 'new ' + (G.full ? 'sb-no' : 'sb-ok')) + (won ? row(lab(T.beat, 'sb-badge sb-won')) : '') + (G.full ? say(T.why, 'new') : '') + say(T.fact, 'new') + say(T.fact2, 'new') + row(o.x ? discPill('stick') + btn('again', T.again, 0, 1) + btn('back', X.back, 1) : btn('done', T.next, 0, 1) + btn('again', T.again, 1));
      return mk('stick', 'end', { chip: o.chip, state: 'end' + (G.full ? 'f' : 'a') + (won ? 'w' : ''), help: o.x ? [T.help.endx, clickB(T.again)] : T.help.end, stage: two(hud() + pic() + cap(f(T.used, { a: Math.round(G.S.used * SK.cellMB), b: total })), h, 'sb-sk'), acts: acts, after: after, auto: function () { return [sel(o.x ? 'back' : 'done')]; } }); }
    var mb = E.size(c.rate, c.bits, 1, c.len * 60) / 1e6;
    h = say(f(T.info, { i: G.i + 1, of: songs.length, m: c.len, r: num(c.rate), b: c.bits, mb: mb.toFixed(1) }), 'sb-info') + row(lab(f(T.worth, { n: SK.stars[c.w] }), 'sb-sc')) +
      '<div class="sb-pad5">' + btn('up', T.up, 1) + btn('down', T.down, 1) + '<button class="ghost" data-act="rate"' + (c.rate === S.data.cd ? '' : ' disabled') + '>' + esc(T.rate) + '</button><button class="ghost" data-act="bits"' + (c.bits === S.data.songBits ? '' : ' disabled') + '>' + esc(T.bits) + '</button>' + btn('send', T.send, 0, 1) + '</div>' + cap(T.keys);
    var pl = E.stickPlan(G.S, { mins: c.len }, 'smart'), mv = !pl ? 'stuck' : c.w > pl.w ? (c.rate === S.data.cd ? 'rate' : 'bits') : c.lane !== pl.lane ? (c.lane > pl.lane ? 'up' : 'down') : 'send';
    return mk('stick', 'play', { chip: o.chip, stage: two(hud() + pic(), h, 'sb-sk'), help: mv === 'send' && !G.i && c.w === 4 ? T.help.rate1 : T.help[mv].map(function (x) { return f(x, { n: pl ? Math.abs(c.lane - pl.lane) : 0 }); }), spot: sel(mv === 'stuck' ? 'send' : mv), spotTag: S.tagPress, acts: acts, after: after,
      auto: function () { return [sel(mv === 'stuck' || RT.bad ? 'send' : mv)]; } });
  }
  SCREENS.stick = function () { return stickScr(st.sk, { scr: 'stick', chip: 3, next: function () { go('sq'); } }); };

  /* ---------- SQUEEZE: click away what no ear can hear before it reaches her file ---------- */
  var XL = ['air', 'echo', 'rumble', 'shaker'];
  function sqBuf(gone) { var g = {}, k; for (k in st.grid) g[k] = has(gone, k) ? st.grid[k].map(function () { return 0; }) : st.grid[k]; return E.render(g, { loops: 2, extra: XL.filter(function (x) { return !has(gone, x); }) }); }
  function sqScr(G, o) {
    var T = S.sq, ph = G.ph, Z = E.ZAP, W = E.zapWave(st.grid, E.seedOf(Shell.who, o.x ? 'zapx' : 'zap', G.play)), J = E.zapJudge(W, G.zap, G.t), rival = E.zapRival(W), c = J.cur, b, lone, acts, h;
    /* real play: help rings the first sound on the belt that she should click, not a sound she should leave */
    if (!FAST) W.some(function (x, i) { if (x.hid && !has(G.zap, i) && G.t >= x.at && G.t < x.at + x.cross) { c = i; return true; } });
    b = c < 0 ? null : W[c];
    /* an echo whose loud sound was clicked away or has landed: no dotted line is on the screen */
    lone = b && b.kind === 'mask' && (has(G.zap, b.host) || (!FAST && G.t >= W[b.host].at + W[b.host].cross));
    var EAR = { lo: num(S.data.earLo), hi: num(S.data.earHi) };
    function nm(x) { return S.names[x.id] || T.short[x.id]; }
    function fastTo() { if (!FAST) return; var j = E.zapJudge(W, G.zap, G.t); if (j.cur >= 0) G.t = Math.max(G.t, W[j.cur].at + Z.show * W[j.cur].cross); }
    function finish(j) { G.ph = 'end'; G.spoil = j.spoil ? 1 : 0; G.pct = j.spoil ? 0 : j.pct; G.miss = j.missMask; G.goes.push(G.pct); if (o.x) { G.fin = 1; if (G.pct > rival) G.best = Math.max(G.best || 0, G.pct); } else st.res.sq = Math.max.apply(null, G.goes); stop(); snd(G.pct > rival ? 'fanfare' : 'thud'); }
    function chk() { var j = E.zapJudge(W, G.zap, G.t); if (j.spoil || j.done) finish(j); }
    function blob(x, i) { if (i === G.zi && has(G.zap, i) && !FAST) return '<span class="sb-pop sb-r' + x.row + (x.hid ? ' sb-good' : ' sb-bad') + '" style="left:' + ((G.zt - x.at) / x.cross * 100).toFixed(2) + '%">' + esc(nm(x)) + ' ' + esc(f(T.hz, { n: num(x.pitch) })) + '</span>';
      var e = W[i + 1];   /* walker pictures: the clicks jump the clock, so the loud sound that hides the current echo has left the belt. Draw it where real play shows it, joined by its dotted line. It is a picture only: no click. */
      if (FAST && e && e.host === i && !has(G.zap, i + 1) && G.t >= e.at && G.t < e.at + e.cross && G.t >= x.at + x.cross) return '<span class="sb-blob sb-stuck sb-r' + x.row + '" style="left:' + (((G.t - e.at) / e.cross + (e.at - x.at) / x.cross) * 100).toFixed(2) + '%;--l:' + x.loud + '"><i></i><span>' + esc(nm(x)) + ' ' + esc(f(T.hz, { n: num(x.pitch) })) + '</span></span>';
      if (has(G.zap, i) || G.t >= x.at + x.cross) return ''; var on = G.t >= x.at;
      return '<button class="sb-blob sb-r' + x.row + (W[i + 1] && W[i + 1].host === i && !has(G.zap, i + 1) && G.t >= W[i + 1].at ? ' sb-stuck' : '') + (x.hid && x.kind !== 'mask' && G.t >= x.at + x.cross * Z.his ? ' sb-his' : '') + '" id="zb' + i + '" data-act="zap" data-arg="' + i + '" style="left:' + ((on ? (G.t - x.at) / x.cross : 0) * 100).toFixed(2) + '%;--l:' + x.loud + (on ? '' : ';display:none') + '"><i></i><span>' + esc(nm(x)) + ' ' + esc(f(T.hz, { n: num(x.pitch) })) + '</span></button>'; }
    function lane(livef) { return '<div class="sb-lane"><div class="sb-track">' + (livef ? W.map(blob).join('') : '') + (livef ? '<i class="sb-zhim" style="left:' + (Z.his * 100) + '%"><b>' + esc(T.his) + '</b></i>' : '') + '</div><div class="sb-zfile' + (G.ev === 'leak' && livef ? ' sb-leak' : '') + '" id="zfile"' + (FAST && livef ? ' data-act="tick"' : '') + '><b>' + esc(T.file) + '</b></div></div>'; }
    function evLine(k, x) { return say(k === 'oops' ? f(T.oops, { x: x }) : k === 'leak' ? T.leak : k === 'gone' ? T.gone : f(T.rule, EAR), k ? 'new ' + (k === 'gone' ? 'sb-ok' : 'sb-no') : ''); }
    acts = {
      start: function () { G.zap = []; G.zi = -1; G.t = 0; G.ev = ''; G.evx = ''; G.lk = 0; G.ph = 'play'; snd('on'); fastTo(); },
      zap: function (a) { var i = +a, x = W[i]; if (ph !== 'play' || !x || has(G.zap, i)) return; G.zap.push(i); G.zi = i; G.zt = G.t; G.ev = x.hid ? 'gone' : 'oops'; G.evx = x.hid ? '' : nm(x); snd(x.hid ? 'ding' : 'buzz'); fastTo(); chk(); },
      tick: function () { if (!FAST || ph !== 'play' || !b) return; G.t = b.at + b.cross + 1; if (b.hid) { G.ev = 'leak'; G.evx = ''; } fastTo(); chk(); },
      again: function () { G.play++; acts.start(); }, next: function () { G.ph = 'saved'; },
      full: function () { play(sqBuf([]), E.RATE, false, 'full'); }, mine: function () { play(sqBuf(XL), E.RATE, false, 'mine'); },
      done: function () { hush(); go('live'); }, back: function () { hush(); back(); }
    };
    function after() {
      if (ph !== 'play' || FAST) return stop();
      run('sq' + G.play, function (dt) { G.t += dt * (o.x ? E.L2.zapSpeed : 1); var j = E.zapJudge(W, G.zap, G.t), i, x, el, ev, hv = E.zapRivalAt(W, G.t), hm = E.zapHisMiss(W, G.t);
        if (hv !== RT.zh) { RT.zh = hv; el = document.querySelector('#stage .sb-zrv'); if (el) { el.lastChild.textContent = f(T.rivalNow, { n: hv }); el.classList.remove('sb-shk'); void el.offsetWidth; el.classList.add('sb-shk'); } }
        if (hm > (G.zm || 0)) { G.zm = hm; ev = $('zev'); if (ev) ev.innerHTML = say(T.heMiss); }
        for (i = 0; i < W.length; i++) { el = $('zb' + i); if (!el) continue; x = W[i];
          if (G.t >= x.at + x.cross) el.style.display = 'none'; else if (G.t >= x.at) { el.style.display = ''; el.style.left = ((G.t - x.at) / x.cross * 100).toFixed(2) + '%'; if (W[i + 1] && W[i + 1].host === i && G.t >= W[i + 1].at && !has(G.zap, i + 1)) el.classList.add('sb-stuck'); if (x.hid && x.kind !== 'mask' && G.t >= x.at + x.cross * Z.his) el.classList.add('sb-his'); } }
        if (j.leak > (G.lk || 0)) { G.lk = j.leak; G.ev = 'leak'; G.evx = ''; snd('thud'); ev = $('zev'); if (ev) ev.innerHTML = evLine('leak'); el = $('zfile'); if (el) el.className = 'sb-zfile sb-leak'; }
        if (j.done) { finish(j); Shell.save(); Shell.render(); } });
    }
    if (ph === 'ready') return mk('sq', 'ready', { chip: o.chip, stage: '<div class="sb-zap sb-zready">' + kick(T.kick) + say(f(T.say1, EAR)) + say(T.say2) + say(f(T.open, { n: rival })) + row(btn('start', S.start, 0, 1), 'sb-tight') + lane(false) + '</div>', acts: acts, after: after, auto: function () { return [sel('start')]; } });
    if (ph === 'end') { var w = G.spoil ? 'spoil' : G.pct > rival ? 'me' : G.pct === rival ? 'draw' : 'him';
      h = big(G.spoil ? f(T.spoil, { n: Z.lives }) : f(w === 'me' ? T.win : w === 'draw' ? T.draw : T.lose, { n: G.pct, r: rival }), 'new ' + (w === 'me' ? 'sb-ok' : 'sb-no')) +
        '<div class="sb-vs"><span><b style="width:' + Math.max(4, G.pct) + '%"></b><em>' + esc(f(T.you, { n: G.pct })) + '</em></span><span class="sb-vsh"><b style="width:' + rival + '%"></b><em>' + face(G.spoil || G.pct < rival ? 'smug' : G.pct > rival ? 'sad' : 'think') + esc(f(T.rivalNow, { n: rival })) + '</em></span></div>' +
        say(G.spoil || !G.miss ? f(T.fact1, EAR) : T.fact2, 'new') + row(o.x ? discPill('sqz') + btn('again', T.again, 0, 1) + btn('back', X.back, 1) : btn('next', T.next, 0, 1) + btn('again', T.again, 1), 'sb-tight');
      return mk('sq', 'end', { chip: o.chip, job: o.x ? T.job.endX : T.job.end, help: G.spoil ? (o.x ? T.help.spoilX : T.help.spoil).map(function (x) { return f(x, { n: Z.lives }); }) : o.x ? T.help.endX : T.help.end, state: 'end' + w, stage: '<div class="sb-zap">' + h + '</div>', acts: acts, after: after, auto: function () { return [sel(o.x ? 'back' : 'next')]; } }); }
    if (ph === 'saved') return mk('sq', 'saved', { chip: o.chip, stage: '<div class="sb-zap">' + big(T.saved, 'new sb-ok') + say(f(T.fact3, { x: S.data.mp3 }), 'new') + row(btn('full', T.full, 1) + btn('mine', T.mine, 1), 'sb-tight') + row(btn('done', T.next, 0, 1), 'sb-tight') + '</div>', acts: acts, after: after, auto: function () { return [sel('done')]; } });
    var hp = !b ? T.help.wait : b.kind === 'high' ? T.help.high : b.kind === 'low' ? T.help.low : b.kind === 'mask' ? (lone ? T.help.lone : T.help.mask) : b.kind === 'quiet' ? T.help.quiet : T.help.keep; hp = hp.map(function (x) { return f(x, EAR); });
    h = row(lab(f(T.out, { n: J.pct }), 'sb-sc') + rlab(f(T.rivalNow, { n: FAST ? rival : E.zapRivalAt(W, G.t) }), J.pct > rival ? 'worry' : J.notices > 1 ? 'smug' : 'calm', 'sb-zrv') + lab(f(T.seen, { n: J.notices, of: Z.lives }), J.notices ? 'sb-warn' : '') + lab(f(T.left, { n: J.left })), 'sb-hud');
    return mk('sq', 'play', { chip: o.chip, state: 'p' + c + (lone ? 'a' : b && b.hid ? 'h' : 'k') + J.notices, help: hp, spot: b ? '#zb' + c : '.sb-track', spotTag: b && b.hid ? (b.kind === 'mask' ? T.tagMask : S.tagPress) : S.tagLook,
      stage: '<div class="sb-zap">' + h + lane(true) + '<div class="sb-says" id="zev">' + evLine(G.ev, G.evx) + '</div></div>', acts: acts, after: after,
      auto: function () { return [b && b.hid ? sel('zap', c) : sel('tick')]; } });
  }
  SCREENS.sq = function () { return sqScr(st.sq, { chip: 4 }); };
  SCREENS['x-sqz'] = function () { return sqScr(xs('sqz'), { chip: 6, x: 1 }); };


  /* ---------- LIVE SHOW ---------- */
  function liSeed(G, o) { return E.seedOf(Shell.who, 'live', (o.x ? 50 : 0) + G.play); }
  function liveScr(G, o) {
    var T = S.live, ph = G.ph, grid = E.fullGrid(st.grid), sched = E.liveSched(liSeed(G, o)), per = E.LIVE.seg * 2, total = sched.length * per, acts, ctl;
    function seg() { return Math.min(sched.length - 1, Math.floor(G.tick / per)); }
    function tick() { var o2 = E.liveTick(G.Ls, grid, G.set, sched[seg()], G.tick); G.tick++; G.ev = o2.stutter ? 'stut' : o2.left.length ? { lost: 'lost', crunch: 'crunch', flat: 'flat', gave: 'stut' }[o2.left[0]] : 'hold'; G.n = E.liveCount(G.Ls); return o2; }
    function end() { G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, G.n); if (!o.x) st.res.live = Math.max(st.res.live || 0, G.n); stop(); hush(); snd(G.n > E.LIVE.rival ? 'fanfare' : 'thud'); }
    function sound() { play(E.quant(E.cut(beatBuf(grid, { loops: 1 }), E.RATE, G.set.rate), G.set.bits), E.RATE, true, 'live'); }
    function sour(p) { return G.ph === 'play' && p.on && (E.lostAt(p.ins, G.set.rate) || (G.set.bits === E.LIVEBITS[1] && p.crackle) || (G.set.ch === E.LIVECH[1] && p.stereo)); }   /* she can SEE who her settings are about to lose */
    function crowd() { return '<div class="sb-crowd">' + G.Ls.map(function (p) { return '<i class="' + (p.on ? 'on' + (sour(p) ? ' sb-risk' : '') : 'sb-' + p.why) + '"></i>'; }).join('') + '</div><div class="sb-keys">' + ['on', 'on sb-risk', 'sb-gave', 'sb-lost', 'sb-crunch', 'sb-flat'].map(function (c, k) { return '<span><i class="' + c + '"></i>' + esc(T.key[k]) + '</span>'; }).join('') + '</div>'; }
    function dyn() { var s = seg(), line = sched[s], nx = sched[s + 1], left = E.LIVE.seg - (G.tick % per) / 2, kb = E.kbps(G.set), hot = nx != null && nx !== line && left <= E.LIVE.warn;
      return '<div class="sb-lc">' + crowd() + '</div><div class="sb-lmid">' + row(lab(f(T.listening, { n: G.n }), 'sb-sc') + lab(f(T.last, { n: E.LIVE.rival }))) +
        '<div class="sb-lbar"><i class="sb-line" style="width:' + (100 * line / E.LIVE.top) + '%"></i><span>' + esc(f(T.line, { n: line })) + '</span></div>' +
        '<div class="sb-lbar' + (kb > line ? ' sb-over' : '') + '"><i class="sb-str" style="width:' + (100 * kb / E.LIVE.top) + '%"></i><span>' + esc(f(T.stream, { n: kb })) + '</span></div>' +
        row(lab(hot ? f(nx < line ? T.drops : T.rises, { n: nx, s: Math.ceil(left) }) : T.steady, 'sb-warn' + (hot ? ' sb-hot' : ''))) + say(kb > line ? T.stut : hot && nx < line && kb > nx ? T.soon : G.ev !== 'stut' && G.ev !== 'hold' && T[G.ev] ? T[G.ev] : !G.Ls.some(sour) ? T.hold : E.kbps(E.livePlans.twoTools(aim())) > kb ? T.leakUp : T.leakHold, 'sb-ev' + (kb > line ? ' sb-no' : '')) + '</div>'; }
    acts = {
      go: function () { var b = G.best, p = G.play + (G.fin ? 1 : 0), n0 = li0(), k; for (k in n0) G[k] = n0[k]; G.best = b; G.play = p; G.fin = 0; G.Ls = E.liveNew(grid, liSeed(G, o)); G.n = E.liveCount(G.Ls); G.ph = 'play'; snd('on'); sound(); },
      rate: function (a) { G.set.rate = +a; sound(); }, bits: function (a) { G.set.bits = +a; sound(); }, ch: function (a) { G.set.ch = +a; sound(); },
      tick: function () { if (!FAST || G.ph !== 'play') return; var mark = per - E.LIVE.warn * 2, to = G.tick % per < mark ? G.tick - G.tick % per + mark : G.tick - G.tick % per + per; while (G.tick < to && G.tick < total) tick(); if (G.tick >= total) end(); },
      again: function () { acts.go(); }, next: function () { o.next(); }, back: function () { back(); }
    };
    function after() {
      if (ph !== 'play' || FAST) { if (ph !== 'play') stop(); return; }
      run(o.scr + 'l' + G.play, function (dt) { RT.t += dt; var ch = 0, TK = o.x ? E.L2.liveTick : E.LIVE.tick; while (RT.t >= TK && G.ph === 'play') { RT.t -= TK; var o2 = tick(); ch = 1; if (o2.stutter && G.tick % 2) snd('thud'); if (G.tick >= total) end(); }
        var b = $('clk'); if (b) b.style.width = (100 * (G.tick + RT.t / (o.x ? E.L2.liveTick : E.LIVE.tick)) / total) + '%'; if (!ch) return; Shell.save(); if (G.ph !== 'play') return Shell.render(); var d = $('lv'); if (d) d.innerHTML = dyn(); });
      if (!playing('live')) sound();
    }
    if (ph === 'intro') return mk('live', 'intro', { chip: o.chip, stage: kick(T.kick) + say(T.intro1) + say(T.intro2) + say(f(T.intro3, { n: E.LIVE.rival })) + row(btn('go', T.go, 0, 1) + (o.x ? btn('back', X.back, 1) : '')), acts: acts, after: after, auto: function () { return [sel('go')]; } });
    if (ph === 'end') { var w = G.n > E.LIVE.rival, d = G.n === E.LIVE.rival;
      return mk('live', 'end', { chip: o.chip, state: 'end' + (w ? 'w' : d ? 'd' : 'l'), help: o.x ? T.help.endX : T.help.end, stage: two('<div class="sb-lc">' + crowd() + '</div>', big(f(w ? T.win : d ? T.draw : T.lose, { n: G.n, r: E.LIVE.rival }), 'new ' + (w ? 'sb-ok' : '')) + row(['gave', 'lost', 'crunch', 'flat'].map(function (y, k) { return lab(f(T.left[k], { n: G.Ls.filter(function (p) { return !p.on && p.why === y; }).length }), 'sb-lf sb-lf-' + y); }).join(''), 'new') + say(T.fact, 'new') + row(o.x ? discPill('live') + btn('again', T.again, 0, 1) + btn('back', T.nextX, 1) : btn('next', T.next, 0, 1) + btn('again', T.again, 1)), 'sb-lv'), acts: acts, after: after, auto: function () { return [sel(o.x ? 'back' : 'next')]; } }); }
    function grp(l, act, vals, cur, names) { return '<div class="sb-crow">' + lab(l) + '<span class="sb-seg" data-group="1">' + vals.map(function (v, k) { return '<button class="sm' + (cur === v ? ' on' : '') + '" data-act="' + act + '" data-arg="' + v + '">' + esc(names ? names[k] : num(v)) + '</button>'; }).join('') + '</span></div>'; }
    var lost = E.lostIn(grid, G.set.rate);
    ctl = '<div class="sb-ctl">' + grp(T.rateL, 'rate', E.LIVERATES, G.set.rate) + grp(T.bitsL, 'bits', E.LIVEBITS, G.set.bits) + grp(T.chL, 'ch', E.LIVECH, G.set.ch, [T.stereo, T.mono]) + '</div>' +
      '<div class="sb-snds">' + E.INS.map(function (n) { var g = has(lost, n); return '<span class="sb-snd sb-' + n + (g ? ' sb-out' : '') + '">' + esc(S.names[n]) + (g ? ' <b>' + esc(T.gone) + '</b>' : '') + '</span>'; }).join('') + (G.set.bits === E.LIVEBITS[1] ? '<span class="sb-snd sb-out"><b>' + esc(T.crackle) + '</b></span>' : '') + '</div>' + cap(T.band) +
      '<div class="sb-crow">' + lab(T.clock) + bar('clk', FAST ? 'tick' : '') + '</div>';
    function aim() { var l = sched[seg()], nx = sched[seg() + 1]; return nx != null && nx < l && E.LIVE.seg - (G.tick % per) / 2 <= E.LIVE.warn ? nx : l; }
    var lvLine = sched[seg()], lvAim = aim();   /* once the drop is warned, the line to fit is the one that is coming */
    var lvOver = E.kbps(G.set) > lvLine, lvWarn = !lvOver && E.kbps(G.set) > lvAim, lvTop = G.set.rate === E.LIVERATES[0] && G.set.bits === E.LIVEBITS[0] && G.set.ch === E.LIVECH[0], lvRoom = !lvOver && !lvWarn && !lvTop && E.kbps(G.set) * 2 <= lvAim, lvHelp = lvOver ? T.help.play : lvWarn ? T.help.playWarn : lvTop ? T.help.playTop : lvRoom ? T.help.playCut : T.help.playHold;
    return mk('live', 'play', { chip: o.chip, state: 'play' + seg() + (lvOver ? 'o' : lvWarn ? 'w' : lvTop ? 't' : lvRoom ? 'c' : 'h'), help: lvHelp, stage: '<div class="sb-liv"><div class="sb-lvw" id="lv">' + dyn() + '</div><div class="sb-lr">' + ctl + '</div></div>', spot: lvOver || lvWarn || lvRoom ? '.sb-ctl' : '.sb-lmid', spotTag: lvOver || lvWarn || lvRoom ? S.tagChoose : S.tagLook, acts: acts,
      after: function () { after(); var b = $('clk'); if (b) b.style.width = (100 * G.tick / total) + '%'; },
      auto: function () { var want = RT.bad ? G.set : E.livePlans.twoTools(aim()), steps = []; if (want.rate !== G.set.rate) steps.push(sel('rate', want.rate)); if (want.bits !== G.set.bits) steps.push(sel('bits', want.bits)); if (want.ch !== G.set.ch) steps.push(sel('ch', want.ch)); steps.push('#clkw'); return steps; } });
  }
  SCREENS.live = function () { return liveScr(st.li, { scr: 'live', chip: 5, next: function () { go('out'); } }); };
  SCREENS.out = function () {
    var T = S.out, r = st.res, bl = r.bluff || { a: 0, b: 0 };
    var li = [f(T.lines.fool, { n: r.fool || 0 }), f(T.lines.bluff, bl), f(T.lines.lev, { n: r.lev || 0 }), f(T.lines.stick, { n: r.stick || 0 }), f(T.lines.sq, { n: r.sq || 0 }), f(T.lines.live, { n: r.live || 0 })];
    return { chip: 5, job: T.job, help: T.help, stage: kick(T.kick) + '<div class="sb-res">' + li.map(function (x) { return lab(x, 'sb-sc'); }).join('') + '</div>' + say(T.say) + row(btn('more', T.btn, 0, 1)), acts: { more: function () { go('x-menu'); } }, auto: function () { return [sel('more')]; } };
  };

  /* ---------- MORE TO TRY ---------- */
  function back() { stop(); hush(); go('x-menu'); }
  var BASE = {
    rec: function () { return { ph: 'ready', i: 0, wins: 0, t: 0, res: null }; },
    tune: function () { return { ph: 'play', i: 0, step: 0, score: 0, pick: '', got: 0 }; },
    lev: lv0, stick: sk0, live: li0,
    sqz: sq0,
    samp: function () { return { ph: 'ready', t: 0, g: E.sampNew(), last: '', lost: 0 }; },
    nums: function () { return { ph: 'ready', t: 0, g: E.numNew(), last: '', lost: 0 }; },
    lr: function () { return { ph: 'ready', t: 0, g: E.lrNew(), last: '' }; },
    mix: function () { return { ph: 'ready', t: 0, g: E.mixNew(), last: '', n: 0, got: [] }; },
    remix: function () { return { ph: 'free', grid: JSON.parse(JSON.stringify(st.grid)), rate: E.LADDER[0], bits: MB[3], did: 0, done: 0, t: 0 }; }
  };
  function xs(id) { var x = st.x[id]; if (!x) { x = st.x[id] = BASE[id](); x.play = x.play || 0; } return x; }
  function replayX(id) { var o = st.x[id], x = BASE[id](); x.play = (o.play || 0) + 1; if (o.best) x.best = o.best; if (o.best || o.fin || o.played || o.did) x.played = 1; st.x[id] = x; }
  var WIN = E.DISC;   /* the eleven games with discs; the marks and E.discs live in the engine, proved by gate G23 */
  function discsX(id) { return E.discs(id, st.x[id]); }
  function wonX(id) { return discsX(id) >= 2; }
  function wonN() { var n = 0, k; for (k in WIN) n += discsX(k); return n; }
  function pips(id) { var n = discsX(id), h = '', i; for (i = 1; i <= E.DISCN; i++) h += '<i class="sb-pip sb-p' + i + (i <= n ? ' on' : '') + '"></i>'; return '<span class="sb-pips">' + h + '</span>'; }
  function discNote(id, tile) { var nx = E.discNext(id, st.x[id]), n = discsX(id); if (!n) return ''; if (!nx) return tile || E.canBeat(id, st.x[id]) ? f(tile ? X.best : X.beatBest, { g: f(X.goal[id], { n: st.x[id].best }) }) : X.all; return f(nx.disc === 2 ? X.silver : X.gold, { g: nx.mark > 1 ? f(X.goal[id], { n: nx.mark }) : X.beat[id] }); }
  function tileNote(id) { return pips(id) + esc(discNote(id, 1)); }
  function discPill(id) { return '<span class="sb-discs solid">' + pips(id) + esc(discNote(id)) + '</span>'; }
  function endRow(again, id) { return row(discPill(id) + btn('again', again, 0, 1) + btn('back', X.back, 1), 'sb-endrow'); }

  SCREENS['x-menu'] = function () {
    var of = Object.keys(WIN).length * E.DISCN, low = Math.min.apply(null, X.tiles.map(function (t) { return discsX(t.id); })), nx = low >= E.DISCN ? null : X.tiles.filter(function (t) { return discsX(t.id) === low; })[0];   /* the help names the first game she has still to win */
    return { chip: 6, job: f(nx ? X.job : X.jobAll, { of: of }), state: 'menu' + (nx ? nx.id + discsX(nx.id) : 'all'), help: nx ? [X.help[0], X.helpNext, X.help[discsX(nx.id) ? 2 : 1]] : [X.help[0], X.helpAll], spot: nx ? '.sb-t-' + nx.id : '.tiles', spotTag: nx ? S.tagPress : S.tagChoose,
      stage: '<div class="tiles">' + X.tiles.map(function (t) { var note = tileNote(t.id); return '<button class="tile sb-t-' + t.id + (t.l2 ? ' sb-tl2' : '') + '" data-act="open" data-arg="' + t.id + '">' + (t.l2 ? '<em class="sb-l2">' + esc(X.l2) + '</em>' : '') + '<strong>' + esc(t.t) + '</strong>' + esc(t.d) + '<small class="tag">' + note + '</small>' + '</button>'; }).join('') + '<div class="sb-wonbox solid">' + esc(f(X.count, { n: wonN(), of: of })) + '</div></div>',
      acts: { open: function (a) { var x = st.x[a]; if (x && x.fin) replayX(a); go('x-' + a); } }, auto: function () { return []; } };
  };
  SCREENS['x-lev'] = function () { return levScr(xs('lev'), { scr: 'x-lev', chip: 6, x: 1 }); };
  SCREENS['x-stick'] = function () { return stickScr(xs('stick'), { scr: 'x-stick', chip: 6, x: 1 }); };
  SCREENS['x-live'] = function () { return liveScr(xs('live'), { scr: 'x-live', chip: 6, x: 1 }); };

  /* hold REC: stop just before the card fills */
  /* be the sampler: she is the sampler; catch each sample as its dot touches the line */
  var SMK = E.sampMarks();
  SCREENS['x-samp'] = function () {
    var T = S.samp, P = E.SAMP, G = xs('samp'), g = G.g, ph = G.ph, hN = ph === 'ready' ? 0 : FAST ? Math.min(P.record, g.k) : E.sampHim(SMK, G.t), hOut = hN >= P.record, acts, hud, ev;
    function end() { G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, g.got); stop(); snd(g.got > P.record ? 'fanfare' : 'thud'); }
    function himTxt(n) { return n >= P.record ? f(T.himOut, { n: P.record }) : f(T.him, { n: n }); }
    function draw(t) { var c = cv('smc'); if (!c) return; var x = c.x, W = c.W, H = c.H, lx = W * P.line, pps = (W - lx) / P.span, mid = H / 2, amp = H * 0.42, w = E.sampWin(g.st) * pps, i, m, px, y;
      x.clearRect(0, 0, W, H); x.fillStyle = '#FFE3EF'; x.fillRect(lx - w, 0, w * 2, H);
      x.strokeStyle = COL.grid; x.lineWidth = 1; x.beginPath(); x.moveTo(0, mid); x.lineTo(W, mid); x.stroke();
      x.strokeStyle = COL.blue; x.lineWidth = 3; x.beginPath(); for (px = 0; px <= W; px += 3) { y = mid - amp * E.sampV(t + (px - lx) / pps); if (px) x.lineTo(px, y); else x.moveTo(px, y); } x.stroke();
      x.strokeStyle = COL.kick; x.lineWidth = 4; x.beginPath(); x.moveTo(lx, 0); x.lineTo(lx, H); x.stroke();
      for (i = Math.max(0, g.k - 14); i < SMK.length; i++) { m = SMK[i]; px = lx + (m.at - t) * pps; if (px > W + 12) break; if (px < -12) continue; y = mid - amp * E.sampV(m.at);
        if (i < g.k) { if (g.hit[i]) { x.strokeStyle = COL.green; x.lineWidth = 3; x.beginPath(); x.moveTo(px, mid); x.lineTo(px, y); x.stroke(); } x.fillStyle = g.hit[i] ? COL.green : '#B8C2DC'; x.beginPath(); x.arc(px, y, 6, 0, 7); x.fill(); }
        else { x.fillStyle = i === g.k ? COL.kick : '#fff'; x.strokeStyle = COL.ink; x.lineWidth = 3; x.beginPath(); x.arc(px, y, i === g.k ? 10 : 8, 0, 7); x.fill(); x.stroke(); } } }
    acts = { start: function () { G.ph = 'play'; G.t = FAST ? SMK[0].at - 400 : 0; RT.tn = 0; snd('on'); },
      samp: function () { if (G.ph !== 'play') return; if (FAST) G.t = SMK[g.k].at; var st0 = g.st, k0 = g.k, e = E.sampPress(SMK, g, G.t);
        if (e === 'hit') { G.last = g.st !== st0 ? 'up' : ''; if (G.last) snd('ding'); tone(E.sampHz(E.sampV(SMK[k0].at))); RT.tn = G.t + P.beep; } else { G.last = 'early'; G.lost = 1; snd('thud'); }
        if (g.over || (FAST && g.k >= P.fast)) end(); else if (FAST) G.t = SMK[g.k].at - 400; },
      skip: function () { if (!FAST || G.ph !== 'play') return; G.t = SMK[g.k].at + E.sampWin(g.st) + 1; if (E.sampTick(SMK, g, G.t)) { G.last = 'miss'; G.lost = 1; } if (g.over) end(); else G.t = SMK[g.k].at - 400; },
      again: function () { replayX('samp'); }, back: function () { back(); } };
    function after() { if (ph === 'ready') { stop(); return draw(SMK[0].at - 500); } if (ph !== 'play') return stop();
      KEY = function (k, rep) { if (k !== 'Space') return false; if (!rep) { acts.samp(); Shell.save(); Shell.render(); } return true; };
      draw(G.t); if (FAST) return stop();
      run('samp' + G.play, function (dt) { G.t += dt; if (RT.tn && G.t > RT.tn) { RT.tn = 0; toneOff(); }
        var e = E.sampTick(SMK, g, G.t), h, l; if (e) { G.last = 'miss'; G.lost = 1; snd('thud'); } if (g.over) end(); if (e || g.over) { Shell.save(); return Shell.render(); }
        h = E.sampHim(SMK, G.t); if (h !== RT.sh) { RT.sh = h; if (h >= P.record) return Shell.render(); l = document.querySelector('#stage .sb-smh'); if (l) l.lastChild.textContent = himTxt(h); }
        draw(G.t); }); }
    if (ph === 'end') return mk('samp', 'end', { chip: 6, stage: kick(T.kick) + big(f(g.got > P.record ? T.win : T.lose, { n: g.got, r: P.record }), 'new') + say(f(T.fact, { r: P.rates[g.st], cd: num(S.data.cd) })) + row(lab(f(T.best, { n: G.best }), 'sb-sc')) + endRow(T.again, 'samp'), acts: acts, after: after, auto: function () { return [sel('back')]; } });
    if (ph === 'ready') return mk('samp', 'ready', { chip: 6, stage: '<div class="sb-rdy">' + kick(T.kick) + say(T.say1) + say(T.say2) + say(f(T.say3, { n: P.record })) + row(btn('start', S.start, 0, 1) + btn('back', X.back, 1), 'sb-tight') + cvs('smc', 'sb-smc') + '</div>', acts: acts, after: after, auto: function () { return [sel('start')]; } });
    ev = G.last === 'up' ? f(T.up, { n: P.rates[g.st] }) : G.last === 'miss' ? T.miss : G.last === 'early' ? T.early : '';
    hud = row(lab(f(T.got, { n: g.got }), 'sb-sc') + lab(T.lives + ' ' + hearts(g.lives), 'sb-lives') + lab(f(T.rate, { n: P.rates[g.st] })) + rlab(himTxt(hN), hOut ? 'sad' : G.lost ? 'smug' : 'calm', 'sb-smh' + (hOut ? ' sb-lost' : '')), 'sb-hud');
    return mk('samp', 'play', { chip: 6, state: 'play' + (G.lost ? 'h' : ''), help: G.lost ? T.help.lost : T.help.play, spot: sel('samp'), spotTag: S.tagPress,
      stage: '<div class="sb-sm">' + hud + cvs('smc', 'sb-smc', FAST ? 'skip' : '') + '<div class="sb-xrow">' + btn('samp', T.btn, 0, 1) + lab(T.keys, 'sb-key') + '<span class="sb-xsay">' + esc(ev) + '</span></div></div>', acts: acts, after: after, auto: function () { return [g.k === 1 && !G.lost ? sel('skip') : sel('samp')]; } });
  };

  /* number tune: a tune is a list of numbers; watch the list, then click it back */
  SCREENS['x-nums'] = function () {
    var T = S.nums, P = E.NUMS, G = xs('nums'), g = G.g, ph = G.ph, seq = E.numSeq(E.seedOf(Shell.who, 'nums', G.play)), out = g.len > P.record, acts, hud, line, stage;
    function end() { G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, g.done); stop(); snd(g.done > P.record ? 'fanfare' : 'thud'); }
    function show() { G.ph = 'show'; G.t = -P.wait; }
    function barsH(live) { var h = '', v; for (v = 0; v < 8; v++) h += '<button class="sb-nb sb-n' + v + (live ? '' : ' sb-nx') + '" id="nb' + v + '"' + (live ? ' data-act="bar" data-arg="' + v + '"' : '') + '><b>' + v + '</b></button>'; return '<div class="sb-nbars"' + (live ? ' data-group="1"' : '') + '>' + h + '</div>'; }
    function boxesH(n, upto, tick) { var h = '', k; for (k = 0; k < n; k++) h += '<span class="sb-nbox' + (k < upto ? ' sb-f' : '') + '">' + (k < upto ? seq[k] : '') + '</span>'; return '<div class="sb-nboxes solid" id="nbx"' + (tick ? ' data-act="tick"' : '') + '>' + h + '</div>'; }
    acts = { start: function () { RT.tn = 0; show(); snd('on'); }, tick: function () { if (FAST && G.ph === 'show') G.ph = 'turn'; },
      bar: function (a) { if (G.ph !== 'turn') return; var v = +a, e = E.numClick(seq, g, v); G.last = e;
        if (e === 'ok') { tone(P.hz[v]); RT.tn = P.beep; return; } toneOff(); RT.tn = 0;
        if (e === 'round') { snd('ding'); if (FAST && g.done - P.start + 1 >= P.fast) end(); else show(); } else if (e === 'wrong') { snd('buzz'); G.lost = 1; show(); } else end(); },
      again: function () { replayX('nums'); }, back: function () { back(); } };
    function after() { var el; if ((ph !== 'show' && ph !== 'turn') || FAST) return stop(); RT.nv = -2;
      if (ph === 'turn' && G.last === 'ok' && RT.tn > 0 && g.j) { el = $('nb' + seq[g.j - 1]); if (el) el.classList.add('sb-on'); }
      run('nums' + G.play, function (dt) { var per, idx, v, i, e2, bx;
        if (G.ph === 'turn') { if (RT.tn > 0) { RT.tn -= dt; if (RT.tn <= 0) { toneOff(); for (i = 0; i < 8; i++) { e2 = $('nb' + i); if (e2) e2.classList.remove('sb-on'); } } } return; }
        if (G.ph !== 'show') return; G.t += dt; per = E.numPer(g.len); idx = G.t < 0 ? -1 : Math.floor(G.t / per);
        if (idx >= g.len) { toneOff(); G.ph = 'turn'; Shell.save(); return Shell.render(); }
        v = idx >= 0 && G.t - idx * per < per * P.on ? seq[idx] : -1; if (v === RT.nv) return; RT.nv = v;
        for (i = 0; i < 8; i++) { e2 = $('nb' + i); if (e2) e2.classList.toggle('sb-on', i === v); } if (v < 0) toneOff(); else tone(P.hz[v]);
        bx = $('nbx'); if (bx) for (i = 0; i < bx.children.length; i++) { bx.children[i].classList.toggle('sb-f', i <= idx); bx.children[i].textContent = i <= idx ? seq[i] : ''; } }); }
    if (ph === 'end') return mk('nums', 'end', { chip: 6, stage: kick(T.kick) + big(f(g.done > P.record ? T.win : T.lose, { n: g.done, r: P.record }), 'new') + say(f(T.fact, { cd: num(S.data.cd) })) + row(lab(f(T.best, { n: G.best }), 'sb-sc')) + endRow(T.again, 'nums'), acts: acts, after: after, auto: function () { return [sel('back')]; } });
    if (ph === 'ready') return mk('nums', 'ready', { chip: 6, stage: '<div class="sb-rdy">' + kick(T.kick) + say(T.say1) + say(T.say2) + say(f(T.say3, { n: P.record })) + row(btn('start', S.start, 0, 1) + btn('back', X.back, 1), 'sb-tight') + barsH(false) + '</div>', acts: acts, after: after, auto: function () { return [sel('start')]; } });
    line = ph === 'show' ? (G.last === 'wrong' ? T.wrong : G.last === 'round' ? T.round : T.watch) : T.go;
    hud = row(lab(f(T.len, { n: g.len }), 'sb-sc') + lab(T.lives + ' ' + hearts(g.lives), 'sb-lives') + rlab(out ? T.himOut : T.him, out ? 'sad' : 'calm', 'sb-nh' + (out ? ' sb-lost' : '')), 'sb-hud');
    stage = '<div class="sb-nm">' + hud + '<div class="sb-xrow">' + boxesH(g.len, ph === 'show' ? (FAST ? g.len : 0) : g.j, FAST && ph === 'show') + '<span class="sb-xsay">' + esc(line) + '</span></div>' + barsH(ph === 'turn') + '</div>';
    if (ph === 'show') return mk('nums', 'show', { chip: 6, state: 'show' + g.len + (G.lost ? 'h' : ''), spot: '#nbx', spotTag: S.tagLook, stage: stage, acts: acts, after: after, auto: function () { return [FAST ? sel('tick') : 'none']; } });
    return mk('nums', 'turn', { chip: 6, state: 'turn' + g.j + 'l' + g.lives + 'n' + g.len, help: T.help.turn.map(function (x) { return f(x, { n: seq[g.j] }); }), spot: '#nb' + seq[g.j], spotTag: S.tagPress, stage: stage, acts: acts, after: after,
      auto: function () { var r = seq[g.j]; return [sel('bar', g.len === P.start + 1 && !g.j && !G.lost ? (r + 1) % 8 : r)]; } });
  };

  /* left or right: stereo is two channels; say which one has the sound before the clock runs out */
  SCREENS['x-lr'] = function () {
    var T = S.lr, P = E.LR, G = xs('lr'), g = G.g, ph = G.ph, sd = E.seedOf(Shell.who, 'lr', G.play), seq = E.lrSeq(sd), gh = E.lrGhost(sd), him = E.lrHim(gh, g.i), cur = seq[Math.min(g.i, seq.length - 1)], win = g.score > gh.score, acts, hud, line, wave;
    function end() { G.ph = 'end'; G.fin = 1; if (g.score > gh.score) G.best = Math.max(G.best || 0, g.score); stop(); snd(g.score > gh.score ? 'fanfare' : 'thud'); }
    function ans(v) { if (G.ph !== 'play') return; var e = E.lrAnswer(seq, g, v); G.last = v === 'x' ? 'late' : e === 'ok' ? 'ok' : 'wrong'; G.t = FAST ? 0 : -P.blank; toneOff(); snd(e === 'ok' ? 'ding' : 'buzz'); if (g.over || (FAST && g.i >= P.fast)) end(); }
    function draw() { var c = cv('lrc'); if (!c) return; var x = c.x, W = c.W, H = c.H, h2 = H / 2, on = ph === 'ready' || G.t >= 0 || !Shell.live(), cc = ph === 'ready' ? 'l' : cur, k, px, y, a;
      x.clearRect(0, 0, W, H); x.strokeStyle = COL.grid; x.lineWidth = 2; x.beginPath(); x.moveTo(0, h2); x.lineTo(W, h2); x.stroke();
      for (k = 0; k < 2; k++) { a = on && (cc === 'b' || cc === 'lr'.charAt(k)) ? h2 * 0.36 : 0; x.strokeStyle = k ? COL.orange : COL.blue; x.lineWidth = 3; x.beginPath();
        for (px = 0; px <= W; px += 3) { y = h2 * (k + 0.5) - a * Math.sin(px / 14 + G.t / 60); if (px) x.lineTo(px, y); else x.moveTo(px, y); } x.stroke(); } }
    acts = { start: function () { G.ph = 'play'; G.t = FAST ? 0 : -P.blank * 3; snd('on'); }, lr: function (a) { ans(a); }, again: function () { replayX('lr'); }, back: function () { back(); } };
    function after() { if (ph === 'end') return stop(); draw(); if (ph !== 'play') return stop();
      KEY = function (k, rep) { var m = { ArrowLeft: 'l', ArrowUp: 'b', ArrowRight: 'r' }[k]; if (!m) return false; if (!rep) { ans(m); Shell.save(); Shell.render(); } return true; };
      if (FAST) return stop();
      run('lr' + G.play, function (dt) { if (G.ph !== 'play') return; G.t += dt; var lim = E.lrTime(g.i), b = $('clk'); if (b) b.style.width = Math.max(0, 100 * (1 - Math.max(0, G.t) / lim)) + '%';
        if (G.t >= lim) { ans('x'); Shell.save(); return Shell.render(); } if (G.t >= 0) tone(P.hz * [1, 1.25, 1.5][g.i % 3], cur === 'l' ? -1 : cur === 'r' ? 1 : 0); draw(); }); }
    wave = '<div class="sb-wave sb-lrw">' + cvs('lrc', 'sb-lrc') + '<span class="sb-lrl sb-lrl0">' + esc(T.lch) + '</span><span class="sb-lrl sb-lrl1">' + esc(T.rch) + '</span></div>';
    if (ph === 'end') return mk('lr', 'end', { chip: 6, stage: kick(T.kick) + big(f(win ? T.win : T.lose, { n: g.score, r: gh.score }), 'new') + say(T.fact) + (G.best ? row(lab(f(T.best, { n: G.best }), 'sb-sc')) : '') + endRow(T.again, 'lr'), acts: acts, after: after, auto: function () { return [sel('back')]; } });
    if (ph === 'ready') return mk('lr', 'ready', { chip: 6, stage: '<div class="sb-rdy">' + kick(T.kick) + say(T.say1) + say(T.say2) + say(T.say3) + row(btn('start', S.start, 0, 1) + btn('back', X.back, 1), 'sb-tight') + wave + '</div>', acts: acts, after: after, auto: function () { return [sel('start')]; } });
    line = (G.last === 'ok' ? T.ok : G.last === 'wrong' ? T.wrong : G.last === 'late' ? T.late : '') + (him.missed ? ' ' + T.heMiss : '');
    hud = row(lab(f(T.score, { n: g.score }), 'sb-sc') + lab(T.lives + ' ' + hearts(g.lives), 'sb-lives') + rlab(him.out ? f(T.himOut, { n: him.score }) : f(T.him, { n: him.score }) + ' ' + hearts(him.lives), him.out ? 'sad' : him.missed ? 'worry' : 'calm', 'sb-lrh' + (him.out ? ' sb-lost' : '') + (him.missed ? ' sb-shk' : '')), 'sb-hud');
    return mk('lr', 'play', { chip: 6, state: 'p' + g.i, help: T.help[cur], spot: sel('lr', cur), spotTag: S.tagPress,
      stage: '<div class="sb-lr">' + hud + '<div class="sb-crow">' + bar('clk') + '</div>' + wave + '<div class="sb-xrow"><div class="sb-lrb" data-group="1">' + btn('lr', T.left, 0, 0, 'l') + btn('lr', T.both, 0, 0, 'b') + btn('lr', T.right, 0, 0, 'r') + '</div>' + lab(T.keys, 'sb-key') + '<span class="sb-xsay">' + esc(line.trim()) + '</span></div></div>',
      acts: acts, after: after, auto: function () { return [sel('lr', g.i === 1 ? (cur === 'l' ? 'r' : 'l') : cur)]; } });
  };

  /* quick mix: tiny studio jobs over her own beat, one short order each, faster and faster */
  SCREENS['x-mix'] = function () {
    var T = S.mix, M = E.MIX, G = xs('mix'), g = G.g, ph = G.ph, sd = E.seedOf(Shell.who, 'mix', G.play), R = E.mixRound(sd, Math.min(g.i, M.max - 1)), k = R.k, kv = R.v ? { ear: 'ear1', side: 'side1', wave: 'wave1' }[k] : k, hi = { hi: num(S.data.earHi) }, win = g.score > M.record, sp = E.mixSpeed(g.i), acts, hud, body = '', n, spot;
    function end() { G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, g.score); stop(); hush(); snd(g.score > M.record ? 'fanfare' : 'thud'); }
    function done(ok) { if (G.ph !== 'play') return; toneOff(); G.last = ok ? 'ok' : k; E.mixDone(g, ok); G.t = 0; G.n = 0; G.got = []; snd(ok ? 'ding' : 'buzz'); if (g.over || (FAST && g.i >= M.fast)) end(); else G.ph = 'card'; }
    function deal() { G.ph = 'play'; G.t = 0; G.n = 0; G.got = []; }
    function pick(a) { done(+a === R.a); }
    function songW(x) { return 92 - 54 * Math.min(1, x / R.n); }   /* the stick is 38 wide: the song fits after the last click */
    acts = { start: function () { G.ph = 'card'; G.t = 0; snd('on'); }, again: function () { replayX('mix'); }, back: function () { back(); },
      tick: function () { if (!FAST) return; if (G.ph === 'card') deal(); else if (k === 'stop') G.t = (R.z + R.w / 2) * R.ms; else if (k === 'hush') done(true); else if (k === 'ride') { G.n += M.hold / 2; if (G.n >= M.hold) done(true); } },
      halt: function () { if (G.ph === 'play' && k === 'stop') done(G.t / R.ms >= R.z && G.t / R.ms <= R.z + R.w); },
      mash: function () { if (G.ph !== 'play' || k !== 'mash') return; G.n++; snd('tick'); if (G.n >= R.n) done(true); },
      noise: function () { if (k === 'hush') done(false); },
      pop: function (a) { if (G.ph !== 'play' || k !== 'pop' || has(G.got, +a)) return; G.got.push(+a); snd('tick'); if (G.got.length >= R.at.length) done(true); },
      one: function (a) { if (G.ph === 'play' && R.a != null) pick(a); } };
    /* where everything is at this moment: the same picture whether the clock runs or waits */
    function place(dt) { var a = $('mxa'), t = G.t, u = t / 1000 / sp, i, el, c, x, W, H, y, r, AW, AH; if (!a) return; r = a.getBoundingClientRect(); AW = r.width / Z; AH = r.height / Z;
      el = $('clk'); if (el) el.style.width = Math.max(0, 100 * (1 - t / R.ms)) + '%';
      if (k === 'stop') { el = $('mxf'); if (el) el.style.width = Math.min(100, 100 * t / R.ms) + '%'; if (dt) tone(220 + 440 * t / R.ms); }
      if (k === 'hush') { el = $('mxb'); if (el) el.style.transform = 'translate(' + (Math.sin(u * 2.4 + R.p) * AW * 0.3).toFixed(1) + 'px,0) rotate(' + (Math.sin(u * 9) * 5).toFixed(1) + 'deg)'; }
      if (k === 'pop') { c = cv('mxs'); if (c) { x = c.x; x.clearRect(0, 0, c.W, c.H); x.strokeStyle = COL.blue; x.lineWidth = 5; x.beginPath(); for (n = 0; n <= c.W; n += 3) { y = c.H / 2 + c.H * 0.3 * Math.sin(n / 38 + u * 3) * Math.sin(n / 150 + u); if (n) x.lineTo(n, y); else x.moveTo(n, y); } x.stroke(); } } if (k === 'pop') R.at.forEach(function (p, j) { el = $('mx' + j); if (el) el.style.transform = 'translate(' + (p[0] * AW + Math.sin(u * 2 + j) * 14).toFixed(1) + 'px,' + (p[1] * (AH - 52) + Math.sin(u * 3 + j * 2) * 3).toFixed(1) + 'px) rotate(' + (u * 70 + j * 40).toFixed(0) + 'deg)'; });
      if (k === 'ear') for (i = 0; i < 3; i++) { el = $('mx' + i); if (el) el.style.transform = 'translate(' + (Math.sin(u * 1.6 + i * 2) * AW * 0.035).toFixed(1) + 'px,' + (Math.sin(u * 2.3 + i * 1.7) * AH * 0.22).toFixed(1) + 'px)'; }
      if (k === 'side') { for (i = 0; i < 4; i++) { el = $('mx' + i); if (el && (i === R.a) !== !!R.v) { y = (u * 1.8 + i * 0.3) % 1; el.parentNode.style.setProperty('--r', (0.72 + y * 0.55).toFixed(2)); el.parentNode.style.setProperty('--o', (1 - y * 0.7).toFixed(2)); } } if (dt && !R.v) tone(440, (R.a - 1.5) / 1.5); }
      if (k === 'wave') for (i = 0; i < 3; i++) { c = cv('mw' + i); if (!c) continue; x = c.x; W = c.W; H = c.H; x.clearRect(0, 0, W, H); x.strokeStyle = [COL.blue, COL.orange, COL.bell][i]; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath(); for (n = 0; n <= W; n += 2) { r = (i === R.a) !== !!R.v ? Math.floor((n + u * 60) / 18) * 18 - u * 60 : n; y = Math.sin((r + u * 60) / 17 + i) * 0.62 + Math.sin((r + u * 60) / 41 + i * 2) * 0.38; if ((i === R.a) !== !!R.v) y = Math.round(y * 2) / 2; y = H / 2 - y * H * 0.4; if (n) x.lineTo(n, y); else x.moveTo(n, y); } x.stroke(); }
      if (k === 'ride') { el = $('mxn'); if (!el) return; x = AW * (0.5 + 0.38 * Math.sin(u * 1.5 + R.p)); y = AH * 0.5 + (AH * 0.5 - 34) * Math.sin(u * 2.9 + R.p * 2); el.style.transform = 'translate(' + (x - 30).toFixed(1) + 'px,' + (y - 30).toFixed(1) + 'px)'; r = el.getBoundingClientRect(); i = RT.cx != null && RT.cx >= r.left - M.grab && RT.cx <= r.right + M.grab && RT.cy >= r.top - M.grab && RT.cy <= r.bottom + M.grab;
        if (dt && i) { G.n += dt / R.ms; tone(300 + 500 * (1 - y / AH)); } else if (dt) toneOff(); el.classList.toggle('sb-on', i); el.style.setProperty('--p', Math.min(100, 100 * G.n / M.hold).toFixed(0) + '%'); } }
    function after() { if (ph !== 'card' && ph !== 'play') return stop(); if (ph === 'play') place(0); if (FAST) return stop();
      if (ph === 'play' && k === 'hush') hush(); else if (Shell.live() && (!playing('mix') || RT.mx !== Math.max(M.beat, sp))) { RT.mx = Math.max(M.beat, sp); play(beatBuf(used().length ? st.grid : grid0()), Math.round(E.RATE / Math.max(M.beat, sp)), true, 'mix'); }   /* her own beat, faster as she lasts */
      run('mix' + G.play, function (dt) { if (G.ph !== 'card' && G.ph !== 'play') return; G.t += dt; var was = G.ph;
        if (G.ph === 'card') { if (G.t >= E.mixCard(g.i, G.last && G.last !== 'ok')) deal(); }
        else { place(dt); if (k === 'ride' && G.n >= M.hold) done(true); else if (G.t >= R.ms) done(k === 'hush'); }
        if (G.ph !== was) { Shell.save(); Shell.render(); } }); }
    if (ph === 'end') return mk('mix', 'end', { chip: 6, stage: kick(T.kick) + big(f(win ? T.win : T.lose, { n: g.score, r: M.record }), 'new') + say(f(T.fact, { u: M.up })) + row(lab(f(T.best, { n: G.best }), 'sb-sc')) + endRow(T.again, 'mix'), acts: acts, after: after, auto: function () { return [sel('back')]; } });
    if (ph === 'ready') return mk('mix', 'ready', { chip: 6, stage: '<div class="sb-rdy">' + kick(T.kick) + say(T.say1) + say(T.say2) + say(f(T.say3, { n: M.record })) + row(btn('start', S.start, 0, 1) + btn('back', X.back, 1), 'sb-tight') + '<div class="sb-mxpre" aria-hidden="true"><span class="sb-mxp"></span><span class="sb-mxhold sb-mxring"><span class="sb-mxs"><i></i></span></span><span class="sb-mxn sb-on"><span>♪</span></span><span class="sb-mxbar"><b style="left:55%;width:24%"></b><i style="width:48%"></i></span></div></div>', acts: acts, after: after, auto: function () { return [sel('start')]; } });
    hud = row(lab(f(T.score, { n: g.score }), 'sb-sc') + lab(T.lives + ' ' + hearts(g.lives), 'sb-lives') + rlab(win ? T.himOut : f(T.him, { n: M.record }), win ? 'sad' : g.score > M.record - 4 ? 'worry' : 'calm'), 'sb-hud');
    if (ph === 'card') { n = G.last && G.last !== 'ok';
      return mk('mix', 'card', { chip: 6, state: 'card' + kv + (n ? 'x' : ''), spot: '#mxc', spotTag: S.tagLook, stage: '<div class="sb-mx">' + hud + '<div class="sb-crow">' + bar('clk') + '</div><div class="sb-mxa sb-mxcard' + (n ? ' sb-mxbad' : '') + '" id="mxa"' + (FAST ? ' data-act="tick"' : '') + '>' + (n ? '<p class="sb-mxw">' + esc(f(T.why[G.last], hi)) + '</p>' : G.last ? '<p class="sb-mxy">' + esc(T.yes[g.i % T.yes.length]) + (g.i % M.up === 0 ? ' ' + esc(T.faster) : '') + '</p>' : '') + '<p class="big sb-mxo" id="mxc">' + esc(T.cmd[kv]) + '</p></div></div>', acts: acts, after: after, auto: function () { return [FAST ? sel('tick') : 'none']; } }); }
    if (k === 'stop') body = '<div class="sb-mxbar"><b style="left:' + (R.z * 100).toFixed(1) + '%;width:' + (R.w * 100).toFixed(1) + '%"></b><i id="mxf"></i></div>' + btn('halt', T.halt);
    if (k === 'mash') body = '<div class="sb-mxfit"><span class="sb-mxsong" style="width:' + songW(G.n) + '%">' + esc(T.song) + '</span><span class="sb-mxstk" style="width:38%">' + esc(T.stick) + '</span></div>' + btn('mash', T.shrink);
    if (k === 'hush') body = '<div class="sb-mxmic"></div><button id="mxb" data-act="noise">' + esc(T.bait[R.b]) + '</button>';
    if (k === 'pop') body = cvs('mxs') + R.at.map(function (p, j) { return has(G.got, j) ? '' : '<button class="sb-mxp" id="mx' + j + '" data-act="pop" data-arg="' + j + '" aria-label="' + esc(T.crackle) + '"></button>'; }).join('');
    if (k === 'ear') body = R.hz.map(function (h, j) { return '<button class="sb-mxe" id="mx' + j + '" data-act="one" data-arg="' + j + '">' + esc(f(T.hz, { n: num(h) })) + '</button>'; }).join('');
    if (k === 'side') body = [0, 1, 2, 3].map(function (j) { return '<span class="sb-mxhold' + ((j === R.a) !== !!R.v ? ' sb-mxring' : '') + '"><button class="sb-mxs" id="mx' + j + '" data-act="one" data-arg="' + j + '" aria-label="' + esc(f(T.spk, { n: j + 1 })) + '"><i></i></button></span>'; }).join('');
    if (k === 'wave') body = [0, 1, 2].map(function (j) { return '<button class="sb-mxv" data-act="one" data-arg="' + j + '" aria-label="' + esc(f(T.snd, { n: j + 1 })) + '">' + cvs('mw' + j) + '</button>'; }).join('');
    if (k === 'ride') body = '<div class="sb-mxn" id="mxn"><span>♪</span></div>';
    spot = k === 'stop' ? sel('halt') : k === 'mash' ? sel('mash') : '#mxa';
    return mk('mix', 'play', { chip: 6, job: T.cmd[kv], state: 'p' + kv + (k === 'mash' && G.n ? 'n' : '') + (k === 'pop' ? G.got.length : ''), help: T.help[kv].map(function (x) { return f(x, hi); }), spot: spot, spotTag: spot === '#mxa' ? S.tagLook : S.tagPress,
      stage: '<div class="sb-mx">' + hud + '<div class="sb-crow">' + bar('clk', FAST ? 'tick' : '') + '</div><div class="sb-mxa sb-mx-' + k + '" id="mxa"' + (k === 'hush' ? ' data-act="noise"' : '') + '>' + body + '</div></div>', acts: acts, after: after,
      auto: function () { var bad = g.i === 1 || g.i === 12; if (k === 'stop') return [FAST && !bad && G.t / R.ms < R.z ? '#clkw' : FAST || (G.t / R.ms > R.z + 0.03) ? sel('halt') : 'none']; if (k === 'mash') return [sel('mash')]; if (k === 'hush') return [bad && FAST ? '#mxb' : FAST ? '#clkw' : 'none']; if (k === 'pop') { for (n = 0; n < R.at.length; n++) if (!has(G.got, n)) return ['#mx' + n]; } if (k === 'ride') return [FAST ? '#clkw' : 'none']; return [sel('one', bad && FAST ? (R.a + 1) % 3 : R.a)]; } });
  };

  SCREENS['x-rec'] = function () {
    var T = S.rec, G = xs('rec'), ph = G.ph, set = E.recSet(E.seedOf(Shell.who, 'rec', G.play)), s = set[Math.min(G.i, set.length - 1)], lim = E.recLimit(s), acts, info;
    function stopRec() { if (G.ph !== 'on') return; stop(); var j = E.recJudge(s, G.t); G.res = { burst: j.burst ? 1 : 0, pct: j.pct, win: E.recWin(s, G.t, G.i) ? 1 : 0 }; if (G.res.win) G.wins++; G.ph = 'res'; snd(j.burst ? 'buzz' : G.res.win ? 'ding' : 'thud'); }
    acts = { rec: function () { G.t = 0; G.ph = 'on'; snd('on'); }, tick: function () { if (FAST && G.ph === 'on') G.t += 1; }, halt: function () { stopRec(); },
      go: function () { G.i++; if (G.i >= set.length) { G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, G.wins); snd(G.wins > 1 ? 'fanfare' : 'thud'); } else { G.ph = 'ready'; G.t = 0; G.res = null; } },
      again: function () { replayX('rec'); }, back: function () { back(); } };
    function after() { if (ph !== 'on' || FAST) return stop(); run('rec' + G.play + '.' + G.i, function (dt) { G.t += dt / 1000; var e = $('secs'); if (e) e.textContent = G.t < E.RECBLIND ? f(T.secs, { s: G.t.toFixed(1) }) : T.blind; if (G.t > lim) { stopRec(); Shell.save(); Shell.render(); } }); }
    if (ph === 'end') return mk('rec', 'end', { chip: 6, stage: kick(T.kick) + big(f(T.end, { w: G.wins, of: set.length }), 'new') + row(lab(f(T.best, { n: G.best || 0, of: set.length }), 'sb-sc')) + endRow(T.again, 'rec'), acts: acts, after: after, auto: function () { return [sel('back')]; } });
    info = row(lab(f(T.no, { i: G.i + 1, of: set.length })) + lab(f(T.card, { n: s.card }), 'sb-sc') + lab(f(T.uses, { r: num(s.rate), b: s.bits, c: s.ch === 1 ? T.one : T.two })) + lab(f(T.fills, { k: E.kbps(s) }), 'sb-sc'), 'sb-hud');
    if (ph === 'ready') return mk('rec', 'ready', { chip: 6, state: 'ready' + G.i, stage: kick(T.kick) + info + row(btn('rec', T.rec, 0, 1) + btn('back', X.back, 1)), acts: acts, after: after, auto: function () { return [sel('rec')]; } });
    if (ph === 'on') return mk('rec', 'on', { chip: 6, state: 'on', stage: info + '<p class="big sb-secs"' + (FAST ? ' data-act="tick"' : '') + ' id="secs">' + esc(G.t < E.RECBLIND || FAST ? f(T.secs, { s: G.t.toFixed(1) }) : T.blind) + '</p>' + row(btn('halt', T.stop, 0, 1)), acts: acts, after: after, auto: function () { return [G.t + 1 < lim ? '#secs' : sel('halt')]; } });
    return mk('rec', 'res', { chip: 6, help: G.res.burst ? T.help.resBurst : T.help.res, state: 'res' + (G.res.burst ? 'b' : G.res.win ? 'w' : 'l'), stage: info + say(G.res.burst ? f(T.burst, { l: num(lim) }) : f(T.ok, { s: G.t.toFixed(1), p: G.res.pct }), 'new ' + (G.res.burst ? 'sb-no' : '')) + say(f(T.him, { n: E.RECRIVAL[G.i] }), 'new') + say(G.res.win ? T.win : T.lose, 'new ' + (G.res.win ? 'sb-ok' : '')) + row(btn('go', T.nextR, 0, 1)), acts: acts, after: after, auto: function () { return [sel('go')]; } });
  };

  /* name that tune: fewer samples, more points. The picture shows the pitch that really comes out. */
  function roll(c, t, rate) { var x = c.x, W = c.W, H = c.H, ns = E.tuneNotes(t), tot = 0, at = 0, out = ns.map(function (n) { tot += n.len; return Math.abs(n.f - Math.round(n.f / rate) * rate); }), lo = Math.min.apply(null, out), hi = Math.max.apply(null, out);
    x.clearRect(0, 0, W, H); x.fillStyle = COL.blue; ns.forEach(function (n, i) { var y = H - 10 - (hi > lo ? (out[i] - lo) / (hi - lo) : 0.5) * (H - 24); x.fillRect(at / tot * W + 1, y - 4, n.len / tot * W - 3, 8); at += n.len; }); }
  SCREENS['x-tune'] = function () {
    var T = S.tune, G = xs('tune'), ph = G.ph, set = E.tuneSet(E.seedOf(Shell.who, 'tune', G.play)), q = set[Math.min(G.i, set.length - 1)], rate = E.TLADDER[G.step], top = G.step >= E.TLADDER.length - 1, hk = G.play + '.' + G.i + '.' + G.step, acts, h;
    acts = { play: function () { HD = hk; play(E.sampleAt(E.tuneBuf(E.tuneById(q.id)), E.RATE, rate), E.RATE, false, 'tune'); },
      more: function () { if (!top) { G.step++; snd('toggle'); hush(); } },
      name: function (a) { if (G.ph !== 'play') return; hush(); G.pick = a; G.got = E.tunePoints(G.step, a === q.id); G.score += G.got; G.ph = 'res'; snd(G.got ? 'ding' : 'buzz'); },
      go: function () { G.i++; if (G.i >= set.length) { G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, G.score); snd(G.score > E.TUNE.record ? 'fanfare' : 'thud'); } else { G.ph = 'play'; G.step = 0; G.pick = ''; } },
      again: function () { replayX('tune'); }, back: function () { back(); } };
    function after() { stop(); var c = cv('cv'); if (c) { roll(c, E.tuneById(q.id), ph === 'res' ? E.TLADDER[E.TLADDER.length - 1] : rate); head(); } }
    if (ph === 'end') return mk('tune', 'end', { chip: 6, stage: kick(T.kick) + big(f(T.end, { n: G.score, b: G.best || 0 }), 'new') + (G.score > E.TUNE.record ? row(lab(T.beat, 'sb-badge sb-won')) : '') + endRow(T.again, 'tune'), acts: acts, auto: function () { return [sel('back')]; } });
    h = row(lab(f(T.no, { i: G.i + 1, of: set.length })) + lab(f(T.score, { n: G.score }), 'sb-sc') + lab(f(T.rec, { n: E.TUNE.record })), 'sb-hud') + '<div class="sb-wave sb-roll">' + cvs('cv') + '</div>';
    if (ph === 'res') return mk('tune', 'res', { chip: 6, help: G.got ? T.help.resOk : T.help.res, state: 'res' + (G.got ? 'r' : 'w'), stage: h + say(G.got ? f(T.right, { p: G.got }) : f(T.wrong, { x: T.names[q.id] }), 'new ' + (G.got ? 'sb-ok' : 'sb-no')) + row(btn('go', T.nextT, 0, 1)), acts: acts, after: after, auto: function () { return [sel('go')]; } });
    return mk('tune', 'play', { chip: 6, help: HD !== hk ? T.help.play : top ? T.help.top : T.help.heard, state: 'play' + G.step + (HD === hk ? 'h' : ''), stage: h + row(lab(f(T.at, { n: num(rate) })) + lab(f(T.worth, { p: E.TPOINTS[G.step] }), 'sb-sc') + btn('play', T.play, 1) + '<button class="ghost" data-act="more"' + (top ? ' disabled' : '') + '>' + esc(T.more) + '</button>', 'sb-tight') +
      '<div class="sb-names" data-group="1">' + q.opts.map(function (id) { return '<button class="sm" data-act="name" data-arg="' + id + '">' + esc(T.names[id]) + '</button>'; }).join('') + '</div>', spot: HD === hk ? '.sb-names' : sel('play'), spotTag: HD === hk ? S.tagChoose : S.tagPress, acts: acts, after: after,
      auto: function () { return HD !== hk ? [sel('play')] : G.i === 1 && G.step < 2 ? [sel('more')] : [sel('name', G.i === 2 ? q.opts.filter(function (x) { return x !== q.id; })[0] : q.id)]; } });
  };

  /* crush your beat: no score, just her own beat breaking */
  SCREENS['x-remix'] = function () {
    var T = S.remix, G = xs('remix'), ph = G.ph || 'free', D = E.DARE, list = E.dares(E.seedOf(Shell.who, 'dare', G.play)), d = list[Math.min(G.done || 0, list.length - 1)], on = playing('rx'), acts, g, r, hp, tgt;
    function buf() { return E.quant(E.cut(beatBuf(G.grid), E.RATE, G.rate), G.bits); }
    function again() { if (playing('rx')) play(buf(), E.RATE, true, 'rx'); }
    function end() { G.ph = 'end'; G.fin = 1; G.best = Math.max(G.best || 0, G.done); stop(); hush(); snd(G.done > D.rival ? 'fanfare' : 'thud'); }
    function chk() { if (G.ph !== 'dare' || !E.dareOk(d, G)) return; G.done++; G.rate = D.full.rate; G.bits = D.full.bits; snd('ding'); if (G.done >= list.length) end(); else again(); }
    acts = { sq: function (a) { var p = a.split(':'); G.grid[p[0]][+p[1]] = G.grid[p[0]][+p[1]] ? 0 : 1; snd('toggle'); again(); }, rate: function (a) { G.rate = +a; again(); chk(); }, bits: function (a) { G.bits = +a; again(); chk(); },
      play: function () { if (playing('rx')) hush(); else { play(buf(), E.RATE, true, 'rx'); G.did = 1; } },
      dare: function () { G.ph = 'dare'; G.done = 0; G.t = 0; G.rate = D.full.rate; G.bits = D.full.bits; snd('on'); again(); },
      again: function () { hush(); replayX('remix'); }, back: function () { hush(); back(); } };
    function grp(l, act, vals, cur) { return '<div class="sb-crow">' + lab(l) + '<span class="sb-seg" data-group="1">' + vals.map(function (v) { return '<button class="sm' + (cur === v ? ' on' : '') + '" data-act="' + act + '" data-arg="' + v + '">' + esc(num(v)) + '</button>'; }).join('') + '</span></div>'; }
    function after() { if (ph !== 'dare' || FAST) { stop(); var c = cv('wv'); if (c) { wave(c, buf(), COL.blue); head(); } return; }
      run('rx' + G.play, function (dt) { G.t += dt / 1000; var b = $('rxc'); if (b) b.style.width = Math.min(100, 100 * G.t / D.secs) + '%'; if (G.t >= D.secs) { end(); Shell.save(); Shell.render(); } }); }
    if (ph === 'end') { var w = G.done > D.rival, dr = G.done === D.rival;
      return { chip: 6, job: T.job.end, help: T.help.end, state: 'end' + (w ? 'w' : dr ? 'd' : 'l'), stage: kick(T.kick) + big(f(w ? T.win : dr ? T.draw : T.lose, { n: G.done, r: D.rival }), 'new ' + (w ? 'sb-ok' : '')) + row(lab(f(T.best, { n: G.best || 0 }), 'sb-sc')) + endRow(T.again, 'remix'), acts: acts, after: after, auto: function () { return [sel('back')]; } }; }
    g = '<div class="sb-grid" data-group="1">' + E.INS.map(function (n) { return '<div class="sb-grow"><span class="sb-gname">' + esc(S.names[n]) + '</span>' + G.grid[n].map(function (v, i) { return '<button class="sb-sq sb-' + n + (v ? ' on' : '') + '" data-act="sq" data-arg="' + n + ':' + i + '" aria-label="' + esc(S.names[n]) + ' ' + (i + 1) + '"></button>'; }).join('') + '</div>'; }).join('') + '</div>';
    r = '<div class="sb-ctl">' + grp(T.rateL, 'rate', E.LADDER.slice(0, 6), G.rate) + grp(T.bitsL, 'bits', MB.slice().reverse(), G.bits) + '</div>' +
      '<div class="sb-snds">' + lab(f(T.size, { kb: num(E.dareKB(G.rate, G.bits)) }), 'sb-sc') + E.INS.map(function (n) { var x = E.lostAt(n, G.rate); return '<span class="sb-snd sb-' + n + (x ? ' sb-out' : '') + '">' + esc(S.names[n]) + (x ? ' <b>' + esc(T.gone) + '</b>' : '') + '</span>'; }).join('') + '</div>';
    if (ph === 'free') return { chip: 6, job: T.job.free, help: T.help.free, state: 'free', spot: sel('dare'), spotTag: S.tagPress,
      stage: two(g, say(f(T.intro, { n: D.rival, s: D.secs })) + r + '<div class="sb-wave sb-mini">' + cvs('wv') + '</div>' + row(btn('dare', T.go, 0, 1) + btn('play', on ? T.stop : T.play, 1) + btn('back', X.back, 1), 'sb-tight'), 'sb-beat'), acts: acts, after: after, auto: function () { return [sel('dare')]; } };
    tgt = G.rate !== d.sol.rate ? sel('rate', d.sol.rate) : sel('bits', d.sol.bits);
    hp = (G.rate === d.sol.rate ? T.help.bitsNow : T.help.keepR).map(function (x) { return f(x, { x: d.keep ? S.names[d.keep] : '', r: num(d.sol.rate), b: d.min || '' }); });
    return { chip: 6, job: T.job.dare, help: hp, state: 'd' + G.done + (G.rate === d.sol.rate ? 'b' : 'r'), spot: tgt, spotTag: S.tagPress,
      stage: two(g, big(f(T.no, { i: G.done + 1 }) + ' ' + f(T.kb, { kb: num(d.kb) }) + (d.keep ? ' ' + f(T.keep, { x: S.names[d.keep] }) : '') + (d.min ? ' ' + f(T.min, { b: d.min }) : ''), 'sb-dare' + (G.done ? ' new' : '')) + r +
        '<div class="sb-crow">' + lab(T.clock) + bar('rxc') + '</div>' + row(lab(f(T.done, { n: G.done }), 'sb-sc') + rlab(f(T.him, { n: D.rival }), G.done > D.rival ? 'sad' : G.done === D.rival ? 'worry' : 'calm') + btn('play', on ? T.stop : T.play, 1), 'sb-tight'), 'sb-beat'), acts: acts, after: after, auto: function () { return [tgt]; } };
  };


  /* ---------- steps, jumps, the wrong-answer walk ---------- */
  var STEPS = MAIN.filter(function (k) { return k !== 'hook' && k !== 'about'; });   /* the opening is its own chunk on the platform */
  function stepKey() { return has(MAIN, st.scr) ? st.scr : ''; }
  function demo(s) { ['kick:0', 'clap:2', 'bass:1', 'hat:3', 'bell:6'].forEach(function (a) { var p = a.split(':'); s.grid[p[0]][+p[1]] = 1; }); }
  function jump(s, key) { var i = MAIN.indexOf(key); if (i < 0) return; if (i > MAIN.indexOf('beat')) demo(s); if (key === 'out') s.res = { fool: 1, bluff: 3, lev: 6, stick: 60, sq: 40, live: 75 }; s.scr = key; }
  function live1(q) { var b = document.querySelector('#stage ' + q); return b && !b.disabled ? b : null; }
  function wrong() {   /* one wrong try at each place, for the wrong-answer walk. Returns the steps, or nothing. */
    var s = st.scr;
    if (s === 'hook' && st.hk.ph === 'draw' && !st.hk.clicks && once('hook')) { RT.bad = 1; return ['#cv', '#cv', '#cv']; }
    if (s === 'hook' && st.hk.ph === 'res' && st.hk.rep && live1(sel('dare')) && once('dare')) return [sel('dare')];
    if (s === 'beat' && E.used(st.grid).length < E.BEAT.min && live1(sel('keep')) && once('beat')) return [sel('keep')];
    if (s === 'bluff' && !st.bl.i && live1(sel('bid', 500)) && once('bluff')) return [sel('bid', 500)];
    if (s === 'lev' && st.lv.ph === 'play' && live1('#cv') && once('lev')) { RT.bad = 1; return ['#cv']; }
    if (s === 'stick' && st.sk.ph === 'play' && !st.sk.play && live1(sel('send'))) return [sel('send')];
    if (s === 'sq' && st.sq.ph === 'play' && !st.sq.zap.length && live1(sel('zap', 0)) && once('sq')) return [sel('zap', 0)];
    if (s === 'live' && st.li.ph === 'play' && !st.li.tick && !st.li.play && live1('#clkw') && once('live')) return ['#clkw'];
  }
  function fit(over) {
    var b = document.body, m = document.getElementById('stage'), was = Z + b.className + m.style.marginTop, r, z; b.classList.remove('sb-s', 'sb-xs'); m.style.zoom = ''; m.style.marginTop = ''; Z = 1;
    /* every word on the stage is marked, so the help label never sits on top of something she reads */
    m.querySelectorAll('*').forEach(function (e) { if (e.closest('button') || e.classList.contains('solid')) return; for (var c = e.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { e.classList.add('solid'); return; } });
    if (over()) { b.classList.add('sb-s'); if (over()) b.classList.add('sb-xs'); }
    else if (CSS.supports && CSS.supports('zoom', '1.2')) {   // room to spare: the whole stage grows, up to half as big again, and never past the window
      r = m.getBoundingClientRect(); z = Math.floor(Math.min(1.5, innerWidth / r.width, (innerHeight - r.top - 8) / r.height) * 20) / 20;
      if (z >= 1.1) { m.style.zoom = z; Z = z; if (over()) { m.style.zoom = ''; Z = 1; } }
      z = innerHeight - r.top - r.height * Z;   // what is still spare sits a third above the stage, two thirds below
      if (z > 90) { m.style.marginTop = Math.round(z / 3 / Z) + 'px'; if (over()) m.style.marginTop = ''; }
    }
    if (Z + b.className + m.style.marginTop !== was && AFT) { try { AFT(); } catch (e) {} }   // the pictures were drawn at the old size: draw them again
  }

  Object.keys(SCREENS).forEach(function (k) { var fn = SCREENS[k]; SCREENS[k] = function () { var o = fn.apply(this, arguments); AFT = (o && o.after) || null; return o; }; });
  Shell.start({
    name: 'j1-09', key: 'j1l9-', S: S, first: 'hook', firstScreens: ['hook', 'about'], quiet: ['hook', 'about', 'beat'], pack: E.packSave, unpack: E.openSave, menu: 'x-menu', screens: SCREENS, pic: function () { return ''; },
    fresh: function () { return freshMain(); },
    isMain: function (s) { return has(MAIN, s); },
    isExtra: function (s) { return /^x-/.test(s); },
    busy: function () { return false; },
    fit: fit,
    before: function () { if (RT.key && RT.scr !== st.scr) stop(); KEY = null; if (RT.last !== st.scr) { hush(); RT.last = st.scr; } },
    noIdle: function () { return !!RT.key; },
    onHelp: function () { },
    onLoad: function (s) {
      var F0 = freshMain(); Object.keys(F0).forEach(function (k) { if (s[k] == null) s[k] = F0[k]; });
      var m = /at_([a-z]+[0-9]?)/.exec(Shell.FLAG);
      if (m) jump(s, m[1]);
      if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu';
    },
    info: function () { return { step: stepKey(), x: st.x }; }
  });
  window.Lesson = { steps: STEPS, firstScreens: ['hook', 'about'], extras: X.tiles.map(function (t) { return t.id; }), mid: 'stick', plan: P, wrong: wrong,
    lateAt: function (i) { return i.scr === 'sq'; },
    place: function () { return JSON.stringify([st.scr, st.grid, st.bt, st.hk, st.bl, st.lv, st.sk, st.sq, st.li, st.res, st.x]); } };
})();
