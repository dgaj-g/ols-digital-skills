/* lesson.js: the order of the evening, More to try, and what is saved. The games are in hour/game/. */
(function () {
  var S = STRINGS, MAIN = ['start', 'hunt', 'cut', 'chase', 'club'], T = S.menu;
  function has(a, k) { return a.indexOf(k) >= 0; }
  /* her three stories from Lesson 10 come in as place.carry; anything missing or broken falls back to the ready-made three */
  var MODEL = [{ who: 'nophone', want: 'night' }, { who: 'member', want: 'table' }, { who: 'member', want: 'away' }];
  function carried(l) { return Array.isArray(l) && l.length === 3 && l.every(function (s) { return s && /^(night|away|table|subs)$/.test(s.want); }) ? l.map(function (s) { return { who: s.who === 'nophone' ? 'nophone' : 'member', want: s.want }; }) : null; }
  function data() { var o = Object.assign({}, st.g || {}); o.stories = st.stories || MODEL; o.mine9 = st.stories ? 1 : 0; o.x = st.x; o.marks = {}; E.X.forEach(function (q) { o.marks[q.id] = q.m; }); return o; }
  function keep(o) { st.g = st.g || {}; Object.keys(o).forEach(function (k) { st.g[k] = o[k]; }); }
  function lay() { var s = document.querySelector('.strip').getBoundingClientRect(), f = document.getElementById('game'); f.style.top = Math.ceil(s.bottom) + 'px'; f.style.height = Math.max(200, innerHeight - Math.ceil(s.bottom)) + 'px'; }
  addEventListener('resize', lay);
  function part(id, chip, after) {
    return function () { return { chip: chip, job: '', help: [], stage: '', state: 'game', cls: 'game', acts: {}, auto: function () { return []; },
      after: function () { lay(); if (id === 'hunt' && !Shell.FIRST) keep({ met: 1 }); Host.play(id, id, data(), function (o) { var sc = o.score; delete o.score; keep(o); after(sc); Shell.save(); Shell.render(); }); } }; };
  }
  /* a best is kept the moment a go ends, not when she clicks on; harder levels are kept with it */
  Host.best = function (id, n, lv) { if (st.x[id] == null || n > st.x[id]) st.x[id] = n || 0; if (lv) keep(JSON.parse(JSON.stringify(lv))); Shell.save(); };
  /* no Welcome back the first time she comes to Hiding, straight from the warm-up */
  var QUIET = ['start'];
  var SCREENS = {};
  MAIN.forEach(function (k, i) { SCREENS[k] = part(k, i, function () { go(MAIN[i + 1] || 'x-menu'); if (!i) Shell.firstDone(); }); });
  E.X.forEach(function (q) { SCREENS['x-' + q.id] = part('x-' + q.id, 5, function (n) { if (n != null) st.x[q.id] = Math.max(st.x[q.id] == null ? 0 : st.x[q.id], n); go('x-menu'); }); });
  function card(q) { var b = st.x[q.id], n = E.stars(q.id, b); return '<button data-act="open" data-arg="' + q.id + '"><img src="hour/more/' + q.id + '.jpg" alt=""><span>' + esc(q.t) + '</span> <i>' + '★★★'.slice(0, n) + '</i><b>' + esc(b == null ? T.none : f(T.best, { n: b })) + '</b><small>' + esc(q.d) + '</small></button>'; }
  SCREENS['x-menu'] = function () {
    return { chip: MAIN.length, job: T.job, help: T.help, state: 'menu', acts: { open: function (id) { go('x-' + id); } }, auto: function () { return ['#stage button']; },
      stage: '<h2>' + esc(T.big) + '</h2><div class="xs">' + E.X.map(card).join('') + '</div>' };
  };
  Shell.start({ name: 'j3-11', key: 'j3l11-', S: S, first: 'start', firstScreens: ['start'], quiet: QUIET, menu: 'x-menu', screens: SCREENS, pic: function () { return ''; },
    fresh: function () { return { scr: 'start', g: {}, x: {} }; }, isMain: function (s) { return has(MAIN, s); }, isExtra: function (s) { return /^x-/.test(s); }, busy: function () { return false; },
    before: function () { if (!has(MAIN, st.scr) && !/^x-(?!menu)/.test(st.scr)) Host.stop(); }, noIdle: function () { return Host.id() !== null; }, onHelp: function () {},
    onLoad: function (s) { var m = /at_([a-z]+)/.exec(Shell.FLAG); s.g = s.g || {}; s.x = s.x || {}; s.stories = carried(Shell.place && Shell.place.carry) || s.stories || null; if (m && has(MAIN, m[1])) s.scr = m[1]; if (m && E.by(m[1])) s.scr = 'x-' + m[1]; if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu'; if (s.scr === 'hunt' && !s.g.met) QUIET.push('hunt'); },
    onLeave: function () {}, info: function () { return { step: has(MAIN, st.scr) ? st.scr : '', x: st.x, g: st.g }; } });
  window.Lesson = { steps: MAIN.slice(1), firstScreens: ['start'], extras: E.X.map(function (x) { return x.id; }), mid: 'chase', wrong: function () { return null; }, lateAt: function (i) { return i.scr === 'club'; }, place: function () { return JSON.stringify([st.scr, st.g, st.x]); } };
})();
