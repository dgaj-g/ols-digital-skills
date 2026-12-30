/* host.js: the judged game runs in its own frame under the strip. Same file in all three lessons.
   Host.play(id, part, data, done) starts one part; Host.stop() ends it cleanly (the frame is loaded again).
   The game asks Host.live() before it moves its clock. */
(function (g) {
  var F, ID = null, DONE = null, READY = 0, WANT = null, dirty = 0, ASKED = 0, TRIES = 0;
  /* the game's own page lost on the way: ask for it again, up to six times, waiting a little longer each time */
  function lost() {
    if (!ASKED || READY) return; var ok = 0;
    try { var w = fr().contentWindow; if (w.location.href === 'about:blank') return; ok = /game\.html$/.test(w.location.pathname) && !!w.document.querySelector('script'); } catch (e) {}
    if (ok) { TRIES = 0; return; } if (TRIES > 5) return; ASKED = 0; setTimeout(load, 400 + 600 * TRIES++);
  }
  function fr() { if (!F) { F = document.getElementById('game'); F.addEventListener('load', lost); } return F; }
  function load() { READY = 0; ASKED = 1; dirty = 0; var q = '?speed=' + (g.Shell ? Shell.SPEED : 1); fr().contentWindow.location.replace('hour/game.html' + q); }
  function start() {
    if (!READY || !WANT) return; var w = WANT, c = fr().contentWindow; WANT = null; dirty = 1;
    c.Play(w.part, JSON.parse(JSON.stringify(w.data || {}))); focus();
  }
  function focus() { try { fr().contentWindow.focus(); } catch (e) {} }
  g.Host = {
    ready: function () { READY = 1; start(); },
    play: function (id, part, data, done) {
      fr().classList.add('on'); document.body.classList.add('gaming'); if (ID === id) return; ID = id; DONE = done; WANT = { part: part, data: data };
      if (dirty === 2 || dirty === 1 || !READY) { if (dirty) load(); else if (!fr().getAttribute('data-up')) { fr().setAttribute('data-up', 1); load(); } } else start();
    },
    done: function (out) { if (!DONE) return; var d = DONE; DONE = null; ID = null; dirty = 0; d(out || {}); },
    stop: function () { fr().classList.remove('on'); document.body.classList.remove('gaming'); if (ID !== null) { ID = null; DONE = null; WANT = null; load(); } },
    live: function () { return ID !== null && (!g.Shell || !Shell.live || Shell.live()); },
    id: function () { return ID; }, win: function () { return fr().contentWindow; }, focus: focus, poke: function () { if (g.Shell && Shell.poke) Shell.poke(); }
  };
  /* after Pause or Welcome back the keys go back to the game */
  document.addEventListener('click', function (e) { if (e.target && e.target.id === 'veilBtn' && ID !== null) setTimeout(focus, 30); });
})(window);
