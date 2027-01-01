/* THE OPENING SLIDES, LAID OUT ONCE (31 Dec 2026, Damien's approved Outbreak sample).
 * A deck writes a slide as { kind:'scene', kicker, heading, sub, show:[blocks], notes }. This file turns it into a flat
 * list of boxes, pictures, lines and words. The Apps Script builder, the preview and the geometry check all call it,
 * so what is checked is what is drawn. Word widths are measured (scene-fonts.json), never estimated.
 * Blocks, drawn down the slide in order:
 *   { rows:[[label, words]…], label:190 }          a list with a label on the left
 *   { cards:[[picture|null, title, words]…] }      pictures side by side with words under them
 *   { three:[[title, words]…] }                    short boxes side by side (two to four)
 *   { places:[[picture, name, words]…] }           a strip of the screen for each part of the lesson
 *   { picture:'name', share:0.6 }                  one wide picture
 *   { labels:'name', up:[…], down:[…] }            a picture with named labels joined to it. A label is
 *                                                  [name, words, mark, width share, route]; marks are in shots-manifest.json.
 *                                                  route: 'edge', or [x, x2, y2] in picture pixels: leave the label at x, end at x2, y2.
 *                                                  A line that runs across another labelled thing is a fault: give it a route.
 *   { beside:'name', with:[[title, words, mark]…], share:0.5 }  a picture on the left, boxes on the right. The mark is
 *                                                  optional: a box with one is joined to that part of the picture.
 *   { bar:'words' }                                one sentence that matters */
'use strict';
const F = require('./scene-fonts.json'), W = 720, H = 405, L = 32, IN = W - 64, END = 397, PAD = 7.2;
function runs(s) { return String(s).split('**').map((t, i) => [t, i % 2]); }
function width(s, z, font, bold) { const f = F[font] || F.Nunito; let w = 0; for (const [t, b] of runs(s)) for (const c of t) { const q = bold || b ? f.b : f.r; w += (q[c] === undefined ? .62 : q[c]) * z; } return w; }
function lines(s, z, w, font, bold) { let n = 1, at = 0, b = 0; const sp = width(' ', z, font, bold);
  for (const raw of String(s).split(' ')) { const m = raw.split('**').length - 1, k = b || raw.startsWith('**'), q = width(raw.replace(/\*\*/g, ''), z, font, bold || k); b = (b + m) % 2; if (at && at + sp + q > w) { n++; at = q; } else at += (at ? sp : 0) + q; if (q > w) n++; } return n; }
const tall = (s, z, w, font, bold) => lines(s, z, w - 2 * PAD - 2, font, bold) * z * (F[font] || F.Nunito).lh + 2 * PAD;
/* does a line pass through the inside of a box? */
function crosses(l, x, y, w, h) { for (let i = 0; i <= 200; i++) { const a = l[1] + (l[3] - l[1]) * i / 200, b = l[2] + (l[4] - l[2]) * i / 200; if (a > x + 1 && a < x + w - 1 && b > y + 1 && b < y + h - 1) return true; } return false; }
/* these backgrounds have bulbs or folder tabs along the top edge, so the small line goes beside the heading */
const BUSY_TOP = ['premiere-night', 'studio-desk'];
module.exports = function layout(theme, pics, faults) {
  const A = theme.accent, T = theme.text, M = theme.dim, body = theme.body, disp = theme.display, dark = parseInt(theme.ground.slice(1, 3), 16) < 128, CARD = theme.panel;
  let where = '';
  const bad = s => faults.push(where + ': ' + s);
  const box = (x, y, w, h, o = {}) => ['box', x, y, w, h, o.fill === undefined ? CARD : o.fill, o.stroke || '', o.sw || 0, o.square ? 0 : 1];
  const words = (s, x, y, w, h, z, o = {}) => { const font = o.d ? disp : body; if (tall(s, z, w, font, o.b) > h + 1.5) bad('words do not fit: ' + s); return ['t', s, x, y, w, h, z, o.c || T, o.b ? 1 : 0, o.m ? 'm' : 't', o.d ? 'd' : 'b']; };
  /* one size for a whole group: the largest that lets every one of them fit */
  const size = (list, max, min) => { for (let z = max; z >= min; z -= .5) if (list.every(([s, w, h, b]) => tall(s, z, w, body, b) <= h + 1.5)) return z; bad('too many words even at ' + min + 'pt: ' + list.map(q => q[0]).sort((a, b) => b.length - a.length)[0]); return min; };
  const pic = n => { const q = pics[n]; if (!q) { bad('no picture called ' + n); return { w: 3, h: 1, marks: {} }; } return q; };
  function image(n, x, y, w, h) { const q = pic(n), k = Math.min(w / q.w, h / q.h), pw = q.w * k, ph = q.h * k, px = x + (w - pw) / 2, r = [['img', n, px, y, pw, ph]]; if (dark) r.push(box(px, y, pw, ph, { fill: null, stroke: M, sw: .75, square: 1 })); return { r, x: px, y, w: pw, h: ph, k }; }
  const B = {
    rows(b, y, room) { const n = b.rows.length, lw = b.label || 190, rh = Math.min(b.max || 74, (room - 5 * (n - 1)) / n), ww = IN - lw - 28;
      const z = size(b.rows.map(q => [q[1], ww, rh]), b.size || 18, 14), zl = size(b.rows.map(q => [q[0], lw, rh, 1]), z - 1, 13), r = [];
      b.rows.forEach((q, i) => { const t = y + i * (rh + 5); r.push(box(L, t, IN, rh), words(q[0], 40, t, lw, rh, zl, { c: A, b: 1, m: 1 }), words(q[1], 44 + lw, t, ww, rh, z, { m: 1 })); }); return [r, n * rh + 5 * (n - 1)]; },
    /* `big`: nothing else on the slide needs the space, so the boxes grow to be read from the back of the room */
    three(b, y, room, big) { const n = b.three.length, g = 10, cw = (IN - g * (n - 1)) / n, r = [], th = big ? 46 : 32, hd = big ? 40 : 23; let z = b.size || (big ? 23 : 15.5); const zt = size(b.three.map(q => [q[0], cw - 4, th, 1]), big ? 21 : 16, 13);
      const need = q => Math.max(...b.three.map(c => tall(c[1], q, cw - 4, body))); while (z > 13.5 && need(z) + hd + 1 > room) z -= .5; const h = Math.min(room, need(z) + hd + (big ? 12 : 3));
      b.three.forEach((c, i) => { const x = L + i * (cw + g); r.push(box(x, y, cw, h), words(c[0], x + 2, y + (big ? 4 : 1), cw - 4, th, zt, { c: A, b: 1 }), words(c[1], x + 2, y + hd, cw - 4, h - hd, z)); }); return [r, h]; },
    cards(b, y, room) { const n = b.cards.length, g = 12, cw = (IN - g * (n - 1)) / n, pw = cw - 16, r = [], zt = size(b.cards.map(q => [q[1], cw - 4, 38, 1]), 17, 13);
      const ar = Math.max(...b.cards.map(c => c[0] ? pic(c[0]).h / pic(c[0]).w : 0)); let z = b.size || 17; const need = q => Math.max(...b.cards.map(c => tall(c[2], q, cw - 4, body)));
      while (z > 14 && need(z) + 34 + pw * ar + 8 > room) z -= .5; const th = need(z), ph = Math.min(pw * ar, room - th - 36); if (ar && ph < 60) bad('the pictures in the cards are too small');
      const h = ph + th + 36; b.cards.forEach((c, i) => { const x = L + i * (cw + g); r.push(box(x, y, cw, h)); if (c[0]) { const q = pic(c[0]), h0 = Math.min(ph, pw * q.h / q.w); r.push(...image(c[0], x + 8, y + 8 + (ph - h0) / 2, pw, h0).r); }
        r.push(words(c[1], x + 2, y + ph + 6, cw - 4, 38, zt, { c: A, b: 1 }), words(c[2], x + 2, y + ph + 31, cw - 4, h - ph - 31, z)); }); return [r, h]; },
    places(b, y, room) { const n = b.places.length, rh = Math.min(66, (room - 5 * (n - 1)) / n), pw = b.wide || 166, lw = b.label || 116, r = [], wx = 48 + pw + lw, ww = W - 36 - wx, z = size(b.places.map(q => [q[2], ww, rh]), 15.5, 13.5), zl = size(b.places.map(q => [q[1], lw, rh, 1]), 15, 12.5);
      b.places.forEach((q, i) => { const t = y + i * (rh + 5), p = pic(q[0]), h = Math.min(rh - 8, pw * p.h / p.w); r.push(box(L, t, IN, rh), ...image(q[0], 38, t + (rh - h) / 2, pw, h).r, words(q[1], 42 + pw, t, lw, rh, zl, { c: A, b: 1, m: 1 }), words(q[2], wx, t, ww, rh, z, { m: 1 })); }); return [r, n * rh + 5 * (n - 1)]; },
    picture(b, y, room) { const q = pic(b.picture), h = Math.min(room, room * (b.share || 1), IN * q.h / q.w), i = image(b.picture, L, y, IN, h); if (i.w < 300) bad('picture ' + b.picture + ' is too small to read'); return [i.r, i.h]; },
    beside(b, y, room) { const n = b.with.length, g = 12, pw = (IN - g) * (b.share || .5), bw = IN - g - pw, bx = L + pw + g, r = [], q = pic(b.beside), ph = Math.min(room, pw * q.h / q.w), gap = 6, rh = Math.min(b.max || 92, (room - gap * (n - 1)) / n);
      const z = size(b.with.map(c => [c[1], bw - 4, rh - 21]), b.size || 17, 13.5), zt = size(b.with.map(c => [c[0], bw - 4, 32, 1]), 15, 12.5), hh = n * rh + gap * (n - 1), h = Math.max(ph, hh);
      const i = image(b.beside, L, y + (h - ph) / 2, pw, ph), after = []; if (i.w < 240) bad('picture ' + b.beside + ' is too small to read'); r.push(...i.r);
      b.with.forEach((c, k) => { const t = y + (h - hh) / 2 + k * (rh + gap), m = c[2] && q.marks && q.marks[c[2]]; if (c[2] && !m) bad('label "' + c[0] + '" points at nothing (' + c[2] + ')');
        if (m) { const x0 = i.x + m[0] * i.k, y0 = i.y + m[1] * i.k, w = m[2] * i.k, h0 = m[3] * i.k, path = ['line', bx, t + rh / 2, x0 + w, Math.max(y0 + Math.min(3, h0 / 2), Math.min(y0 + h0 - Math.min(3, h0 / 2), t + rh / 2)), A, 2]; r.push(box(x0, y0, w, h0, { fill: null, stroke: A, sw: 2.5, square: 1 }), path);
          for (const d of b.with) { const v = d[2] && q.marks[d[2]]; if (v && d !== c && crosses(path, i.x + v[0] * i.k, i.y + v[1] * i.k, v[2] * i.k, v[3] * i.k)) bad('the line for "' + c[0] + '" runs across "' + d[0] + '"'); } }
        after.push(box(bx, t, bw, rh, m ? { stroke: A, sw: 1.5 } : {}), words(c[0], bx + 2, t, bw - 4, 32, zt, { c: A, b: 1 }), words(c[1], bx + 2, t + 20, bw - 4, rh - 20, z)); });
      return [r.concat(after), h]; },
    bar(b, y, room) { const z = size([[b.bar, IN - 16, room]], 16, 14), h = Math.min(room, tall(b.bar, z, IN - 16, body) + 6); return [[box(L, y, IN, h), words(b.bar, 40, y, IN - 16, h, z, { m: 1 })], h]; },
    labels(b, y, room) { const g = 10, gap = 13, r = [], after = [], up = b.up || [], down = b.down || [], set = l => { const s = l.reduce((a, q) => a + (q[3] || 1), 0); let x = L; return l.map(q => { const w = (IN - g * (l.length - 1)) * (q[3] || 1) / s, o = { n: q[0], s: q[1], m: q[2], x, w, side: q[4] === 'edge', to: Array.isArray(q[4]) ? q[4] : null }; x += w + g; return o; }); };
      const U = set(up), D = set(down), all = U.concat(D), z = size(all.map(o => [o.s, o.w, b.high || 50]), 14.5, 13), hh = l => l.length ? Math.max(...l.map(o => tall(o.s, z, o.w, body))) + 17 : 0, hu = hh(U), hd = hh(D), ph = room - hu - hd - (hu ? gap : 0) - (hd ? gap : 0);
      const i = image(b.labels, L, y + hu + (hu ? gap : 0), IN, ph), q = pic(b.labels); if (i.w < 420) bad('picture ' + b.labels + ' is too small to label'); r.push(...i.r); const bottom = i.y + i.h + (hd ? gap : 0);
      for (const [l, top, h, isUp] of [[U, y, hu, 1], [D, bottom, hd, 0]]) for (const o of l) { const m = q.marks && q.marks[o.m]; if (!m) { bad('label "' + o.n + '" points at nothing (' + o.m + ')'); continue; }
        const x0 = i.x + m[0] * i.k, y0 = i.y + m[1] * i.k, w = m[2] * i.k, h0 = m[3] * i.k, cx = Math.max(o.x + 12, Math.min(o.x + o.w - 12, x0 + w / 2)), ex = Math.max(x0, Math.min(x0 + w, cx));
        /* 'edge' runs the line down the right-hand edge of the picture and in to the side of the mark, clear of what is above it */
        const lx = o.to && i.x + o.to[0] * i.k; if (o.to && (lx < o.x + 6 || lx > o.x + o.w - 6)) bad('the line for "' + o.n + '" does not start under its own label');
        const path = o.to ? ['line', lx, isUp ? top + h : top, i.x + o.to[1] * i.k, i.y + o.to[2] * i.k, A, 2] : o.side ? ['line', i.x + i.w + 1, isUp ? top + h : top, x0 + w, y0 + h0 / 2, A, 2] : ['line', cx, isUp ? top + h : top, ex, isUp ? y0 : y0 + h0, A, 2];
        if (path[3] < x0 - 1 || path[3] > x0 + w + 1 || path[4] < y0 - 1 || path[4] > y0 + h0 + 1) bad('the line for "' + o.n + '" misses the thing it names');
        for (const c of all) { const v = q.marks[c.m]; if (c.m !== o.m && v && crosses(path, i.x + v[0] * i.k, i.y + v[1] * i.k, v[2] * i.k, v[3] * i.k)) bad('the line for "' + o.n + '" runs across "' + c.n + '"'); }
        r.push(box(x0, y0, w, h0, { fill: null, stroke: A, sw: 2.5, square: 1 }), path); after.push(box(o.x, top, o.w, h, { stroke: A, sw: 1.5 }), words(o.n, o.x, top - 1, o.w, 34, tall(o.n, 14, o.w, body, 1) < 35 ? 14 : 13, { c: A, b: 1 }), words(o.s, o.x, top + 17, o.w, h - 17, z)); }
      return [r.concat(after), bottom + hd - y]; }
  };
  return function expand(s) {
    where = s.heading; const p = []; let z = disp === 'Bebas Neue' ? 30 : 24; const busy = BUSY_TOP.includes(theme.id), kw = width(s.kicker || '', 10, body, 1) + 2 * PAD + 6, hw = W - 88 - (busy ? kw : 0); while (z > 18 && width(s.heading, z, disp, 1) > hw - 2 * PAD - 4) z -= .5; if (width(s.heading, z, disp, 1) > hw - 2 * PAD) bad('the heading is too long for one line');
    p.push(words(s.kicker || '', busy ? W - 44 - kw : 44, busy ? 29 : 5, busy ? kw : W - 88, 30, 10, { c: A, b: 1 }), words(s.heading, 44, 19, hw, 60, z, { b: 1, d: 1 })); let y = 68;
    if (s.sub) { const zs = lines(s.sub, 15, W - 88 - 16, body) === 1 ? 15 : 14, h = tall(s.sub, zs, W - 88, body); if (lines(s.sub, zs, W - 88 - 16, body) > 2) bad('the line under the heading is too long'); p.push(words(s.sub, 44, 53, W - 88, h, zs, { c: M })); y = 53 + h - 1; }
    /* blocks that must be a set height go first; a picture, a list or a set of cards takes what is left */
    const list = s.show, big = list.every(b => b.bar || b.three), bars = list.reduce((a, b) => a + (b.bar ? B.bar(b, 0, 200)[1] + 8 : 0), 0), fixed = list.map(b => b.bar || b.three ? (B[b.bar ? 'bar' : 'three'](b, 0, big ? END - y - bars : 200, big)[1]) : 0), elastic = list.filter((b, i) => !fixed[i]).length || 1, room = END - y - 8 * (list.length - 1) - fixed.reduce((a, b) => a + b, 0);
    list.forEach((b, i) => { const k = Object.keys(B).find(q => b[q] !== undefined); if (!k) return bad('a block this file does not know'); const [q, h] = B[k](b, y, fixed[i] || room / elastic, big); p.push(...q); y += h + 8; });
    if (y - 8 > H - 3) bad('runs off the bottom of the slide'); return p.map(q => q.map(v => typeof v === 'number' ? Math.round(v * 100) / 100 : v));
  };
};
module.exports.words = s => { const o = [s.kicker, s.heading, s.sub]; for (const b of s.show || []) { if (b.bar) o.push(b.bar); for (const k of ['rows', 'three', 'up', 'down', 'with']) for (const q of b[k] || []) o.push(q[0], q[1]); for (const k of ['cards', 'places']) for (const q of b[k] || []) o.push(q[1], q[2]); } return o.filter(Boolean); };
module.exports.pictures = s => { const o = []; for (const b of s.show || []) { if (b.picture) o.push(b.picture); if (b.labels) o.push(b.labels); if (b.beside) o.push(b.beside); for (const k of ['cards', 'places']) for (const q of b[k] || []) if (q[0]) o.push(q[0]); } return o; };
module.exports.sizes = manifest => { const o = {}; for (const n in (manifest && manifest.shots) || {}) { const r = manifest.shots[n], q = String(r.px || '').split('x').map(Number); if (q[0]) o[n] = { w: q[0], h: q[1], marks: r.marks || {} }; } return o; };
