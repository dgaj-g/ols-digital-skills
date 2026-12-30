/* lesson.js: the order of the story, More to try, and what is saved. The games are in hour/game/. */
(function () {
  if (window.LOST) return;   /* a file was lost: the page is already loading itself again */
  var QUIET = ['sign', 'dark'];   /* these open with no Welcome back box */
  var S = STRINGS, T = S.menu, MAIN = ['sign', 'dark', 'cat', 'bears', 'button', 'sneak', 'race', 'sorry', 'mine', 'wreck', 'own'], CHIP = [0, 1, 2, 3, 4, 4, 5, 6, 7, 8, 9], MENU = 10;
  function has(a, k) { return a.indexOf(k) >= 0; }
  function data() { var o = Object.assign({}, st.g || {}); o.x = st.x; return o; }
  function keep(o) { st.g = st.g || {}; Object.keys(o).forEach(function (k) { st.g[k] = o[k]; }); }
  function lay() { var s = document.querySelector('.strip').getBoundingClientRect(), f = document.getElementById('game'); f.style.top = Math.ceil(s.bottom) + 'px'; f.style.height = Math.max(200, innerHeight - Math.ceil(s.bottom)) + 'px'; }
  addEventListener('resize', lay);
  /* a score is saved the moment a go ends, so closing the page on the end card loses nothing */
  Host.best = function (id, n) { if (!E.by(id)) return; st.x[id] = E.better(id, st.x[id], n); Shell.save(); };
  /* a page she is still making is saved as she goes */
  Host.draft = function (k, v) { st.g = st.g || {}; if (st.g[k] === v) return; st.g[k] = v; Shell.save(); };
  function part(id, chip, after) {
    return function () { return { chip: chip, job: '', help: [], stage: '', state: 'game', cls: 'game', acts: {}, auto: function () { return []; },
      after: function () { lay(); Host.play(id, id, data(), function (o) { var sc = o.score, film = o.share; delete o.score; delete o.share; keep(o); if (film) Shell.post('film', { film: film }); after(sc); Shell.save(); Shell.render(); }); } }; };
  }
  /* a pupil who needs longer still makes her own page in the hour: past these minutes the story goes round the race, and round the storm.
     Nothing is lost by it, and a pupil who comes back another day (over 75 minutes) gets every part. */
  var ROUND = { race: 27, wreck: 40 };
  function nextOf(i) { var k = MAIN[i + 1], m = Shell.elapsedMin(); if (!k) return 'x-menu'; return ROUND[k] && m > ROUND[k] && m < 75 ? MAIN[i + 2] : k; }
  var SCREENS = {};
  MAIN.forEach(function (k, i) { SCREENS[k] = part(k, CHIP[i], function () { go(nextOf(i)); if (!i) Shell.firstDone(); }); });
  E.X.forEach(function (q) { SCREENS['x-' + q.id] = part('x-' + q.id, MENU, function (n) { if (n) st.x[q.id] = E.better(q.id, st.x[q.id], n); go('x-menu'); }); });
  function card(q) { var b = st.x[q.id], n = E.stars(q.id, b); return '<button data-act="open" data-arg="' + q.id + '"><img src="hour/more/' + q.id + '.jpg" alt=""><span>' + esc(q.t) + '</span> <i>' + '★★★'.slice(0, n) + '</i><b>' + esc(b == null ? T.none : f(q.b, { n: b })) + '</b><small>' + esc(q.d) + '</small></button>'; }
  /* the cards' pictures are fetched early, so no card is ever blank */
  setTimeout(function () { E.X.forEach(function (q) { new Image().src = 'hour/more/' + q.id + '.jpg'; }); }, 4000);
  SCREENS['x-menu'] = function () {
    return { chip: MENU, job: T.job, help: T.help, state: 'menu', acts: { open: function (id) { go('x-' + id); } }, auto: function () { return ['#stage button']; },
      stage: '<h2>' + esc(T.big) + '</h2><div class="xs">' + E.X.map(card).join('') + '</div><a class="cred" href="hour/credits.html" target="_blank" rel="noopener">' + esc(T.credits) + '</a>' };
  };
  Shell.start({ name: 'j2-11', key: 'j2l11-', S: S, first: 'sign', firstScreens: ['sign'], quiet: QUIET, menu: 'x-menu', screens: SCREENS, pic: function () { return ''; },
    fresh: function () { return { scr: 'sign', g: {}, x: {} }; }, isMain: function (s) { return has(MAIN, s); }, isExtra: function (s) { return /^x-/.test(s); }, busy: function () { return false; },
    before: function () { if (!has(MAIN, st.scr) && !/^x-(?!menu)/.test(st.scr)) Host.stop(); }, noIdle: function () { return Host.id() !== null; }, onHelp: function () {},
    onLoad: function (s) { /* back another day: a new lesson, so the clock starts again */ if (Date.now() - (s.t0 || 0) > 75 * 60000) s.t0 = Date.now(); var m = /at_([a-z0-9]+)/.exec(Shell.FLAG); s.g = s.g || {}; s.x = s.x || {}; if (m && has(MAIN, m[1])) s.scr = m[1]; if (m && E.by(m[1])) s.scr = 'x-' + m[1]; if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu'; },
    onLeave: function () {}, info: function () { return { step: has(MAIN, st.scr) ? st.scr : '', x: st.x, g: st.g }; } });
  window.Lesson = { round: ROUND, steps: MAIN.slice(1), firstScreens: ['sign'], extras: E.X.map(function (x) { return x.id; }), mid: 'bears', wrong: function () { return null; }, lateAt: function (i) { return i.scr === 'mine'; }, place: function () { return JSON.stringify([st.scr, st.g, st.x]); } };
})();
