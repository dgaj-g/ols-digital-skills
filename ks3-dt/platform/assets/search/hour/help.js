/* "Stuck? Show me" (3 Dec 2026, J2L5_STUCK_3DEC/STEPS.md): one green button at the right end of the strip.
   It opens a "Do this" card with 1 to 3 steps for what is on screen NOW, and rings the next thing to use with a small tag.
   Idle with something to do: the button pulses after IDLE seconds, the ring and tag show by themselves after 2 x IDLE.
   A running clock holds while the card is open. Esc, Enter, Space, H or Got it close it; Esc never pauses while it is open.
   It only reads the page: it never presses anything for her. ?idle=n sets IDLE (gates). */
(function () {
  'use strict';
  var U = window.U, H = window.SearchHelp, $ = U.$;
  var stage = $('#stage'), panel = $('#panel');
  var IDLE = (+U.Q.get('idle') || 20) * 1000;
  var all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var shown = function (el) { return !!el && el.getClientRects().length > 0; };
  var on = function (el) { return shown(el) && el.classList.contains('on'); };

  /* ---------- the button, the card, the tag, the rings ---------- */
  var btn = document.createElement('button');
  btn.id = 'helpBtn'; btn.className = 'btn live'; btn.type = 'button'; btn.textContent = H.btn;
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'helpcard');
  var card = document.createElement('div');
  card.id = 'helpcard'; card.className = 'live hide'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', H.how);
  card.innerHTML = '<div class="hk">' + U.esc(H.how) + '</div><ol></ol><p class="hs">' + U.esc(H.stuck) + '</p><div class="hb"><button id="helpBack" class="btn pri" type="button">' + U.esc(H.back) + '</button></div>';
  var tag = document.createElement('div'); tag.id = 'helptag'; tag.className = 'hide';
  stage.appendChild(btn); stage.appendChild(card); stage.appendChild(tag);
  var ol = $('ol', card), back = $('#helpBack', card), rings = [];

  /* ---------- what is on screen now (STEPS.md, checked in this order) ---------- */
  function fill(arr, o) { return arr.map(function (s) { return s.replace('{next}', o.next || 'Next').replace('{who}', o.who || 'BEEP'); }); }
  function st(k, steps, t, tagw, o) { return { k: k, s: fill(steps, o || {}), t: (t || []).filter(shown), tag: tagw || H.tagPress }; }
  /* 3 Dec live walk: Next comes 1.5 to 6 s after the words. Until it shows, the last step says to wait for it. */
  function soon(steps) { return steps.slice(0, -1).concat([H.soon]); }
  function cardText(cardEl) { return all('.ln', cardEl).map(function (l) { return l.textContent.replace(/·/g, ' ').replace(/\s+$/, ''); }).join('\n'); }
  function state() {
    if (U.paused) return { k: 'paused', s: [], t: [] };
    var tip = $('#tourtip');
    if (shown(tip)) { var tn = $('.next.on', tip); return tn ? st('tour', H.tour, [tn]) : st('tour', soon(H.tour)); }
    var ri = $('#readit'); if (shown(ri)) return st('readit', H.readit, [ri]);
    var film = $('#film');
    if (shown(film)) { var fn = $('.next', film); return on(fn) ? st('film', H.film, [fn], H.tagPress, { next: fn.textContent }) : st('wait', H.wait); }
    if (!shown(panel)) return st('wait', H.wait);
    var nx = $('.btns > .next', panel) || $('.next', panel), nxOn = on(nx), nxt = nx ? nx.textContent : 'Next';
    var stop = $('.btn.stopit', panel); if (shown(stop)) return st('stop', H.stop, [stop]);
    var ta = $('textarea', panel), run = $('.run', panel), opts = all('.opt', panel).filter(shown);
    var runOk = shown(run) && !run.disabled ? [run] : [];
    if (opts.length && ta) {                                   /* the guess screen */
      if (nxOn) return st('done', H.done, [nx], H.tagPress, { next: nxt });
      var pk = $('.opt.picked', panel);
      if (pk && !pk.disabled) return st('guessRun', H.guessRun, runOk);
      if (opts.some(function (o) { return o.disabled; })) return st('watch', H.watch);
      return st('guess', H.guess, opts, H.tagChoose);
    }
    if (opts.length) {                                         /* the quiz */
      if ($('.opt.right', panel)) return st('quizDone', nxOn ? H.quizDone : soon(H.quizDone), nxOn ? [nx] : [], H.tagPress, { next: nxt });
      return st('quiz', H.quiz, opts.filter(function (o) { return !o.classList.contains('wrong'); }), H.tagChoose);
    }
    var nb = $('.namebox', panel);
    if (shown(nb)) return nb.value.trim() ? st('name', H.name, nxOn ? [nx] : [], H.tagPress, { next: nxt }) : st('name', H.name, [nb], H.tagType, { next: nxt });
    if ($('.ccard', panel) && ta) return ta.value.trim() ? st('free', H.free, runOk) : st('free', H.free, [ta], H.tagType);
    if (ta) {                                                  /* a task */
      if (nxOn) return st('done', H.done, [nx], H.tagPress, { next: nxt });
      if ($('.boxwrap.locked', panel)) return st('watch', H.watch);
      var at = window.__hour ? window.__hour.at : '', steps = H.task[at === 't7' ? 't6' : at] || H.taskAny;
      var und = $('.under.warn', panel);
      if (und && und.textContent.trim()) return st('warn', H.warn.concat(steps.slice(-2)), [und], H.tagRead); /* 31 Dec: after a wrong run, still say how to do the task */
      var cEl = $('.card', panel), want = cEl ? all('.ln', cEl).length : 0;
      var have = ta.value.split('\n').filter(function (l) { return l.trim(); }).length;
      var same = /^h\d/.test(at) && cEl && ta.value.replace(/\s+$/, '') === cardText(cEl);
      if (ta.readOnly) return st('task', steps, []);
      return (have < want || same || !runOk.length) ? st('task', steps, [ta], H.tagType) : st('task', steps, runOk);
    }
    var tk = $('.talk .who', panel);
    if (tk) return st('talk', nxOn ? H.talk : soon(H.talk), nxOn ? [nx] : [], H.tagPress, { who: tk.textContent, next: nxt });
    if (nxOn) return st('read', H.read, [nx], H.tagPress, { next: nxt });
    return st('wait', H.wait);
  }

  /* ---------- drawing ---------- */
  function stepHtml(s) { return s.split('`').map(function (p, i) { return i % 2 ? '<code class="hcode">' + U.code(p) + '</code>' : U.esc(p); }).join(''); }
  var lastSteps = '';
  function render(S) {
    var key = S.s.join('|'); if (key === lastSteps) return; lastSteps = key;
    ol.innerHTML = S.s.map(function (s) { return '<li>' + stepHtml(s) + '</li>'; }).join('');
  }
  function box(el) { return U.rect(el); }
  function hit(a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }
  function union(rs) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; rs.forEach(function (r) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
  function inside(a, b) { return a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1; }
  /* things drawn on the canvas that the steps tell her to look at: the phone, and the field she is counting */
  var FIELD_AT = { w2: 0, w3: 1, w4: 2 };
  function drawn() {
    var out = [], at = window.__hour && window.__hour.at, F = window.Pics && window.Pics.FIELDS;
    if (shown($('#readit'))) out.push({ q: 'phone', r: { x: 670, y: 96, w: 270, h: 450 } });
    if (F && FIELD_AT[at] != null && F[FIELD_AT[at]]) {
      var xs = F[FIELD_AT[at]].pts.map(function (p) { return p[0]; }), ys = F[FIELD_AT[at]].pts.map(function (p) { return p[1]; }), x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys);
      out.push({ q: 'field', r: { x: x0 - 24, y: y0 - 24, w: Math.max.apply(0, xs) - x0 + 48, h: Math.max.apply(0, ys) - y0 + 48 } });
    }
    return out;
  }
  function obstacles() { return ['#msg', '#film .bar', '#tourtip', '#panel', '#clock', '#lambcap', '#readit'].map(function (q) { var e = $(q); return shown(e) ? { q: q, r: box(e) } : null; }).filter(Boolean).concat(drawn()); }
  function clearMarks() { rings.forEach(function (r) { r.classList.add('hide'); }); tag.classList.add('hide'); }
  function mark(S) {
    if (!S.t.length) { clearMarks(); return null; }
    var rs = S.t.map(box), P = 6;
    while (rings.length < rs.length) { var d = document.createElement('div'); d.className = 'helpring hide'; stage.appendChild(d); rings.push(d); }
    rings.forEach(function (d, i) {
      if (i >= rs.length) { d.classList.add('hide'); return; }
      var r = rs[i]; d.style.cssText = 'left:' + (r.x - P) + 'px;top:' + (r.y - P) + 'px;width:' + (r.w + 2 * P) + 'px;height:' + (r.h + 2 * P) + 'px';
      d.classList.remove('hide');
    });
    /* the tag: beside the box that holds the targets (the panel, the note, the film bar), lined up with the targets */
    if (tag.textContent !== S.tag) tag.textContent = S.tag;
    tag.classList.remove('hide');
    var tw = tag.offsetWidth, th = tag.offsetHeight, u = union(rs), obs = obstacles(), G = 14;
    var holder = obs.filter(function (o) { return inside(u, o.r) && o.q !== '#clock'; })[0], a = holder ? holder.r : { x: u.x - P, y: u.y - P, w: u.w + 2 * P, h: u.h + 2 * P };
    var cx = u.x + u.w / 2 - tw / 2, cy = u.y + u.h / 2 - th / 2;
    var spots = [[a.x + a.w + G, cy], [a.x - tw - G, cy], [cx, a.y + a.h + G], [cx, a.y - th - G]];
    if (holder && holder.q === '#panel') spots = [[a.x - tw - G, cy]];
    else if (!holder) spots = [[cx, a.y + a.h + G], [cx, a.y - th - G], [a.x - tw - G, cy], [a.x + a.w + G, cy]];
    /* 3 Dec live walk: the tag sat left of the panel, so "Click this" lay beside Start again while the ring was on
       Carry on. A side spot is refused when another button lies nearer the tag than the target; the tag then goes
       just above, below, left or right of the target, inside its box, clear of every word and button there. */
    var hEl = holder && $(holder.q), words = [];
    var isT = function (e) { return S.t.some(function (t) { return t === e || t.contains(e) || e.contains(t); }); };
    if (hEl) all('*', hEl).forEach(function (e) {
      if (!shown(e) || isT(e)) return;
      if (/^(BUTTON|TEXTAREA|INPUT|A)$/.test(e.tagName) || e.classList.contains('opt') || [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })) words.push(box(e));
    });
    /* everything else she could click or type in */
    var others = all('#stage button, #stage textarea, #stage input, #stage .opt, #readit').filter(function (e) {
      return shown(e) && !isT(e) && e !== btn && !card.contains(e) && !(e.closest && e.closest('#strip'));
    }).map(box);
    function gap(p, q) { return Math.hypot(Math.max(0, p.x - (q.x + q.w), q.x - (p.x + p.w)), Math.max(0, p.y - (q.y + q.h), q.y - (p.y + p.h))); }
    /* 3 Dec live walk: the tour note lies over the lamb picture and the panel. A spot inside the note is not blocked by
       what the note itself covers: where they overlap, the note must be the thing on top. */
    function under(o, r) {
      var x0 = Math.max(r.x, o.r.x), y0 = Math.max(r.y, o.r.y), x1 = Math.min(r.x + r.w, o.r.x + o.r.w), y1 = Math.min(r.y + r.h, o.r.y + o.r.h);
      var sr = stage.getBoundingClientRect(), k = sr.width / 1600, oEl = $(o.q);
      return [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) / 2, (y0 + y1) / 2]].every(function (p) {
        var px = Math.min(x1 - 1, Math.max(x0 + 1, p[0])), py = Math.min(y1 - 1, Math.max(y0 + 1, p[1]));
        var top = document.elementsFromPoint(sr.left + px * k, sr.top + py * k).filter(function (e) {
          return e !== tag && e !== card && !card.contains(e) && rings.indexOf(e) < 0; })[0];
        return !!top && hEl.contains(top) && !(oEl && oEl.contains(top));
      });
    }
    var inner = hEl ? [[cx, u.y - th - 8, 1], [cx, u.y + u.h + 8, 1], [u.x - tw - 12, cy, 1], [u.x + u.w + 12, cy, 1]] : [];
    spots = spots.map(function (s) { return [s[0], s[1], 0]; });
    /* 3 Dec live walk: on a talk screen the tag sat at the panel's far edge, a panel's width from Next.
       A spot right beside the target, inside its box, comes first; the side of the box is the last try. */
    spots = inner.concat(spots);
    var pick = null;
    spots.some(function (s) {
      var r = { x: Math.round(U.clamp(s[0], 4, 1596 - tw)), y: Math.round(U.clamp(s[1], 4, 848 - th)), w: tw, h: th };
      var bad = rs.some(function (t) { return hit(r, t); });
      if (s[2]) bad = bad || !inside(r, a) || words.some(function (w) { return hit(r, w); }) || obs.some(function (o) { return o !== holder && hit(r, o.r) && !under(o, r); });
      else bad = bad || obs.some(function (o) { return hit(r, o.r); });
      /* 3 Dec live walk: "Click this" sat beside Start again while the ring was on Carry on. The thing nearest
         the tag that she could click or type in must be the thing ringed. */
      var dt = Math.min.apply(0, rs.map(function (t) { return gap(r, t); }));
      bad = bad || others.some(function (o) { return gap(r, o) <= dt; });
      if (!bad) pick = r; return !bad;
    });
    var fb = inner.length ? inner[0] : spots[0];
    if (!pick) pick = { x: Math.round(U.clamp(fb[0], 4, 1596 - tw)), y: Math.round(U.clamp(fb[1], 4, 848 - th)), w: tw, h: th };
    tag.style.left = pick.x + 'px'; tag.style.top = pick.y + 'px';
    return { rs: rs, tag: pick };
  }
  /* the card: on the left over the picture, clear of the targets, the tag and what she must read */
  function placeCard(m) {
    card.style.width = '';
    var avoid = obstacles().map(function (o) { return o.r; });
    if (m) { avoid = avoid.concat(m.rs); avoid.push(m.tag); }
    avoid.push(box(btn));
    function tryAt(spots) { var w = card.offsetWidth, h = card.offsetHeight, pick = null;
      spots.some(function (s) { var y = s[1] < 0 ? 836 - h : s[1], r = { x: s[0], y: y, w: w, h: h }; if (avoid.some(function (a) { return hit(r, a); })) return false; pick = [s[0], y]; return true; });
      return pick; }
    /* -1 = sit on the strip. When nothing is clear (the walls map), a wider, shorter card tries the top and bottom left. */
    var pick = tryAt([[300, -1], [300, 116], [30, -1], [30, 116], [1050, 116], [1050, -1]]);
    if (!pick) { card.style.width = '700px'; pick = tryAt([[30, 108], [30, -1], [30, 116]]); }
    if (!pick) { card.style.width = ''; pick = [300, 836 - card.offsetHeight]; }
    card.style.left = pick[0] + 'px'; card.style.top = Math.max(8, pick[1]) + 'px';
  }

  /* ---------- the clock holds while the card is open (game code always wins) ---------- */
  var C = U.clock, held = false, o0 = { start: C.start, stop: C.stop, hide: C.hide, show: C.show };
  ['start', 'stop', 'hide', 'show'].forEach(function (k) { C[k] = function () { held = false; return o0[k].apply(C, arguments); }; });
  /* 3 Dec live walk: after a wrong run the game starts the clock again when BEEP is back. If the card is open then, the start waits for Got it. */
  C.start = function () { if (open && !U.paused) { held = C.on && !C.run && C.left > 0; return; } held = false; return o0.start.apply(C, arguments); };
  function hold() { if (C.run) { o0.stop.call(C); held = true; } }
  function release() { if (held) { held = false; o0.start.call(C); } }

  /* ---------- open, close, idle ---------- */
  var open = false, prevFocus = null, downFocus = null, idleAt = Date.now(), idleShown = false, sig = '';
  function isOpen() { return open; }
  function show() {
    if (open || U.paused) return;
    prevFocus = downFocus || document.activeElement; downFocus = null; open = true; hold();
    btn.classList.remove('nudge'); idleShown = false; card.classList.remove('hide'); btn.setAttribute('aria-expanded', 'true');
    lastSteps = ''; tick(); back.focus();
  }
  function hide() {
    if (!open) return;
    open = false; card.classList.add('hide'); btn.setAttribute('aria-expanded', 'false'); clearMarks(); release(); idleAt = Date.now();
    var p = prevFocus; prevFocus = null;
    if (p && document.contains(p) && (p.tagName === 'TEXTAREA' || p.tagName === 'INPUT') && !p.readOnly && !p.disabled && shown(p)) p.focus();
    else { var a = document.activeElement; if (a && (a === back || a === btn)) a.blur(); }
  }
  btn.onclick = function () { if (open) hide(); else show(); };
  back.onclick = function () { hide(); };
  function poke() { idleAt = Date.now(); btn.classList.remove('nudge'); if (idleShown && !open) { idleShown = false; clearMarks(); } }
  function tick() {
    var S = state(), now = Date.now(), s2 = S.k + '|' + (window.__hour ? window.__hour.at : '') + '|' + S.t.length;
    if (s2 !== sig) { sig = s2; if (!open) { idleAt = now; btn.classList.remove('nudge'); if (idleShown) { idleShown = false; clearMarks(); } } }
    if (open) { render(S); var m = mark(S); placeCard(m); }
    else if (!S.t.length || U.paused || document.hidden) { idleAt = now; btn.classList.remove('nudge'); if (idleShown) { idleShown = false; clearMarks(); } }
    else {
      var idle = now - idleAt;
      btn.classList.toggle('nudge', idle >= IDLE);
      if (idle >= 2 * IDLE) { idleShown = true; mark(S); }
    }
    /* the 48-minute note sits above the strip, never over the button */
    var note = document.getElementById('note');
    if (note && !note.classList.contains('hide')) note.style.bottom = Math.max(16, Math.round(window.innerHeight - (U.oy + 852 * U.scale) + 10)) + 'px';
  }
  setInterval(tick, 250);

  /* ---------- pointer and keys ---------- */
  window.addEventListener('pointerdown', function (e) {
    poke();
    if (!open && btn.contains(e.target)) downFocus = document.activeElement;   /* the click moves focus to the button: keep where she was */
    if (open && !card.contains(e.target) && !btn.contains(e.target)) hide();
  }, true);
  window.addEventListener('input', poke, true);
  var eatSpaceUp = false;
  window.addEventListener('keydown', function (e) {
    poke();
    if (open) {
      var k = e.key;
      if (k === 'Escape' || k === 'Enter' || k === ' ' || k === 'h' || k === 'H') {
        e.preventDefault(); e.stopImmediatePropagation(); if (k === ' ') eatSpaceUp = true; hide(); return;
      }
      if (k === 'Tab' && (document.activeElement === back || document.activeElement === btn)) return; /* keyboard users move between Got it and the button */
      hide(); return;                                          /* any other key closes it and does its own job */
    }
    if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey && !U.paused) {
      var a = document.activeElement;
      if (a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT')) return;
      e.preventDefault(); e.stopImmediatePropagation(); show();
    }
  }, true);
  window.addEventListener('keyup', function (e) { if (e.key === ' ' && eatSpaceUp) { eatSpaceUp = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  window.__help = { state: state, open: show, close: hide, isOpen: isOpen };
})();
