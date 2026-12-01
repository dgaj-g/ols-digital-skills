/* WHERE THE TAG SITS: the contest page (contest-ui.js) and the operation page (xjobs.js) both use this.
   V108 (1 Dec 2026 live walk, S1 + P1): the "Choose one" tag sat across option A on a round 2 question, and the
   "Press this" tag sat across words on the answer screens at 1366x625. The tag now takes the first free place round
   the ring, as see/hour.html spot() does (V107): above the ring, below, right, left, then further out, nearest first,
   then an empty part inside the ring. A place is free only when no line of words, button, picture or blocked strip
   (the job line, the help strip) sits under it. When no place is free the tag is not shown: the ring alone shows the
   thing to click, and nothing she reads is covered. The ring itself comes in when words sit close to it (ringRoom). */
window.L6TAG = (function () {
  var MEDIA = 'button, input, select, textarea, img, svg, canvas, video, .xdots';
  function hiddenEl(e, memo) {
    if (memo.has(e)) return memo.get(e);
    var cs = getComputedStyle(e), h = cs.visibility === 'hidden' || cs.opacity === '0';
    memo.set(e, h); return h;
  }
  /* a box that a scrolling or clipping parent hides is not on the screen, so it does not count */
  function shown(e, b, memo) {
    if (b.bottom <= 0 || b.top >= innerHeight || b.right <= 0 || b.left >= innerWidth) return false;
    for (var p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      var c = memo.get(p);
      if (c === undefined) { var cs = getComputedStyle(p); c = /(auto|scroll|hidden|clip)/.test(cs.overflowX + ' ' + cs.overflowY) ? p.getBoundingClientRect() : null; memo.set(p, c); }
      if (c && (b.bottom <= c.top + 1 || b.top >= c.bottom - 1 || b.right <= c.left + 1 || b.left >= c.right - 1)) return false;
    }
    return true;
  }
  /* every line of words, every button and every picture on the screen now, with the element it belongs to */
  function boxes() {
    var out = [], vis = new Map(), clip = new Map(), rg = document.createRange();
    var skip = function (e) { return !e || e.closest('#help, #tag') || hiddenEl(e, vis); };
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      var e = n.parentElement; if (skip(e) || e.closest('script, style')) continue;
      rg.selectNodeContents(n);
      var rs = rg.getClientRects();
      for (var i = 0; i < rs.length; i++) if (rs[i].width > 0 && rs[i].height > 0 && shown(e, rs[i], clip)) out.push({ r: rs[i], e: e });
    }
    document.querySelectorAll(MEDIA).forEach(function (e) {
      if (skip(e) || (e.parentElement && e.parentElement.closest('svg'))) return;
      var b = e.getBoundingClientRect(); if (b.width > 0 && b.height > 0 && shown(e, b, clip)) out.push({ r: b, e: e });
    });
    return out;
  }
  function hit(a, x, y, w, h) { return x < a.right && x + w > a.left && y < a.bottom && y + h > a.top; }
  /* the ring sits outside the thing by its outline offset plus its 4px line: when words sit closer, it comes in */
  function ring(el, list) {
    el.style.outlineOffset = '';
    var r = el.getBoundingClientRect(), def = parseFloat(getComputedStyle(el).outlineOffset) || 0, room = 99;
    (list || boxes()).forEach(function (x) {
      if (el.contains(x.e) || x.e.contains(el)) return;
      var b = x.r; room = Math.min(room, Math.max(b.left - r.right, r.left - b.right, b.top - r.bottom, r.top - b.bottom, 0));
    });
    var off = Math.max(-6, Math.min(def, room - 5));
    if (off < def) el.style.outlineOffset = off + 'px';
    return off;
  }
  /* place(tag element, the ringed element, the tag's words, {floor: the lowest top it may take, block: [rects]}) */
  function place(tg, el, text, o) {
    o = o || {};
    var list = boxes(), floor = o.floor || 0;
    ring(el, list);
    tg.textContent = text; tg.style.display = 'block'; tg.style.left = '0px'; tg.style.top = '-300px';
    var th = tg.offsetHeight || 26, tw = tg.offsetWidth || 90, r = el.getBoundingClientRect();
    var rects = list.map(function (x) { return x.r; }).concat((o.block || []).filter(function (b) { return b && b.width > 0 && b.height > 0; }));
    var free = function (x, y) {
      if (y < floor || y + th > innerHeight - 2 || x < 4 || x + tw > innerWidth - 4) return false;
      for (var i = 0; i < rects.length; i++) if (hit(rects[i], x, y, tw, th)) return false;
      return true;
    };
    var L = Math.max(8, r.left + 10), side = Math.max(floor, r.top),
      spots = [[L, r.top - th - 9], [L, r.bottom + 9], [r.right + 15, side], [r.left - 15 - tw, side]];
    for (var d = 9; d <= 189; d += 12) {
      for (var gx = r.left - tw; gx <= r.right; gx += 24) spots.push([gx, r.top - th - d], [gx, r.bottom + d]);
      for (var gy = r.top - th; gy <= r.bottom; gy += 12) spots.push([r.right + d + 6, gy], [r.left - d - 6 - tw, gy]);
    }
    for (var iy = r.bottom - th - 10; iy >= r.top + 10; iy -= 12) for (var ix = r.right - tw - 10; ix >= r.left + 10; ix -= 24) spots.push([ix, iy]);
    for (var k = 0; k < spots.length; k++) {
      var x = Math.round(spots[k][0]), y = Math.round(spots[k][1]);
      if (free(x, y)) { tg.style.left = x + 'px'; tg.style.top = y + 'px'; return true; }
    }
    tg.style.display = 'none';
    return false;
  }
  return { place: place, ring: ring, boxes: boxes };
})();
