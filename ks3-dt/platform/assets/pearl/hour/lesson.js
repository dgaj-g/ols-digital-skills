/* lesson.js: the order of the film, More to try, and what is saved. The games are in hour/game/. */
(function () {
  if (window.LOST) return;   /* a file was lost: the page is already loading itself again */
  /* these open with no Welcome back box: Fill the street joins the list the first time, straight from the warm-up */
  var QUIET = ['start'];
  var S = STRINGS, T = S.menu, MAIN = ['start', 'street', 'chop', 'dare', 'scary', 'beat', 'words', 'mine', 'poster', 'duel', 'trailer'], CHIP = [0, 1, 1, 1, 2, 3, 4, 4, 5, 5, 5], MENU = 6;
  function has(a, k) { return a.indexOf(k) >= 0; }
  function data() { var o = Object.assign({}, st.g || {}); o.x = st.x; return o; }
  function keep(o) { st.g = st.g || {}; Object.keys(o).forEach(function (k) { st.g[k] = o[k]; }); }
  function lay() { var s = document.querySelector('.strip').getBoundingClientRect(), f = document.getElementById('game'); f.style.top = Math.ceil(s.bottom) + 'px'; f.style.height = Math.max(200, innerHeight - Math.ceil(s.bottom)) + 'px'; }
  addEventListener('resize', lay);
  /* a score is saved the moment a go ends, so closing the page on the end card loses nothing */
  Host.best = function (id, n) { if (!E.by(id) || !n) return; st.x[id] = E.better(id, st.x[id], n); Shell.save(); };
  function part(id, chip, after) {
    return function () { return { chip: chip, job: '', help: [], stage: '', state: 'game', cls: 'game', acts: {}, auto: function () { return []; },
      after: function () { lay(); if (id === 'street' && !Shell.FIRST) keep({ met: 1 }); Host.play(id, id, data(), function (o) { var sc = o.score, film = o.share; delete o.score; delete o.share; keep(o); if (film) Shell.post('film', { film: film }); after(sc); Shell.save(); Shell.render(); }); } }; };
  }
  var SCREENS = {};
  MAIN.forEach(function (k, i) { SCREENS[k] = part(k, CHIP[i], function () { go(MAIN[i + 1] || 'x-menu'); if (!i) Shell.firstDone(); }); });
  E.X.forEach(function (q) { SCREENS['x-' + q.id] = part('x-' + q.id, MENU, function (n) { if (n) st.x[q.id] = E.better(q.id, st.x[q.id], n); go('x-menu'); }); });
  function card(q) { var b = st.x[q.id], n = E.stars(q.id, b); return '<button data-act="open" data-arg="' + q.id + '"><img src="hour/more/' + q.id + '.jpg" alt=""><span>' + esc(q.t) + '</span> <i>' + '★★★'.slice(0, n) + '</i><b>' + esc(b == null ? T.none : f(q.b, { n: b })) + '</b><small>' + esc(q.d) + '</small></button>'; }
  SCREENS['x-menu'] = function () {
    return { chip: MENU, job: T.job, help: T.help, state: 'menu', acts: { open: function (id) { go('x-' + id); } }, auto: function () { return ['#stage button']; },
      stage: '<h2>' + esc(T.big) + '</h2><div class="xs">' + E.X.map(card).join('') + '</div>' };
  };
  /* the way out of an extra game, back to the list */
  document.getElementById('backX').onclick = function () { if (!document.getElementById('veil').hidden) return; Host.stop(); go('x-menu'); Shell.save(); Shell.render(); };
  Shell.start({ name: 'j3-13', key: 'j3l13-', S: S, first: 'start', firstScreens: ['start'], quiet: QUIET, menu: 'x-menu', backTo: function (r) { return /^x-/.test(r) ? 'x-menu' : r; }, screens: SCREENS, pic: function () { return ''; },
    fresh: function () { return { scr: 'start', g: {}, x: {} }; }, isMain: function (s) { return has(MAIN, s); }, isExtra: function (s) { return /^x-/.test(s); }, busy: function () { return false; },
    before: function () { var b = document.getElementById('backX'); b.textContent = S.end.backX; b.hidden = !/^x-(?!menu)/.test(st.scr); document.body.classList.toggle('xgame', !b.hidden); if (!has(MAIN, st.scr) && !/^x-(?!menu)/.test(st.scr)) Host.stop(); }, noIdle: function () { return Host.id() !== null; }, onHelp: function () {},
    onLoad: function (s) { var m = /at_([a-z0-9]+)/.exec(Shell.FLAG); s.g = s.g || {}; s.x = s.x || {}; if (m && has(MAIN, m[1])) s.scr = m[1]; if (m && E.by(m[1])) s.scr = 'x-' + m[1]; if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu'; if (s.scr === 'street' && !s.g.met) QUIET.push('street'); },
    onLeave: function () {}, info: function () { return { step: has(MAIN, st.scr) ? st.scr : '', x: st.x, g: st.g }; } });
  window.Lesson = { steps: MAIN.slice(1), firstScreens: ['start'], extras: E.X.map(function (x) { return x.id; }), mid: 'scary', wrong: function () { return null; }, lateAt: function (i) { return i.scr === 'trailer'; }, place: function () { return JSON.stringify([st.scr, st.g, st.x]); } };
})();
