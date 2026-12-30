/* clock.js: the game's own time. It stands still when the lesson is paused, hidden or on the welcome box, and when HELPSTOP is set.
   Loaded first, so every timer, tick and animation in the game follows it. HELD() is true while help is open: countdowns wait, the page still moves. */
(function (g) { 'use strict';
  var SPD = +((/[?&]speed=([\d.]+)/.exec(location.search) || [])[1] || 1), rST = g.setTimeout.bind(g), rSI = g.setInterval.bind(g), rNow = performance.now.bind(performance), Q = [], N = 1, T = 0, last = rNow(), was = true, HOLD = [];
  g.HELPSTOP = 0; g.HELPON = 0; g.HELD = function () { return !!g.HELPON; };
  function host() { try { return g.parent !== g && g.parent.Host ? g.parent.Host : null; } catch (e) { return null; } }
  g.HOST = host();
  function live() { return !g.HELPSTOP && (!g.HOST || g.HOST.live()); }
  function add(fn, ms, rep, raf) { Q.push({ id: N, t: T + Math.max(0, +ms || 0), fn: fn, rep: rep, ms: Math.max(4, +ms || 0), raf: raf }); return N++; }
  function del(id) { Q = Q.filter(function (q) { return q.id !== id; }); }
  function anims(stop) { if (!document.getAnimations) return; if (stop) { HOLD = document.getAnimations().filter(function (a) { var e = a.effect && a.effect.target; return a.playState === 'running' && !(e && e.id === 'ring'); }); HOLD.forEach(function (a) { a.pause(); }); } else { HOLD.forEach(function (a) { try { if (a.playState === 'paused') a.play(); } catch (e) {} }); HOLD = []; } }
  function tick() { var n = rNow(), dt = Math.min(250, n - last), on = live(); last = n; if (on !== was) { was = on; anims(!on); } if (!on) return; T += dt * SPD;
    var due = Q.filter(function (q) { return q.t <= T; }).sort(function (a, b) { return a.t - b.t || a.id - b.id; });
    due.forEach(function (q) { if (Q.indexOf(q) < 0) return; if (q.rep) q.t = T + q.ms; else del(q.id); try { q.fn(q.raf ? T : undefined); } catch (e) { rST(function () { throw e; }); } }); }
  rSI(tick, 15);
  g.setTimeout = function (fn, ms) { var a = [].slice.call(arguments, 2); return add(a.length ? function () { fn.apply(null, a); } : fn, ms); };
  g.setInterval = function (fn, ms) { return add(fn, ms, 1); }; g.clearTimeout = g.clearInterval = g.cancelAnimationFrame = del;
  g.requestAnimationFrame = function (fn) { return add(fn, 0, 0, 1); }; performance.now = function () { return T; };
  g.REAL = { every: rSI, after: rST, now: rNow };
  ['pointerdown', 'pointermove', 'keydown'].forEach(function (k) { addEventListener(k, function () { if (g.HOST) g.HOST.poke(); }, true); });
})(window);
