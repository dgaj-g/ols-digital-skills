/* Teach It To See · drawings made by rule. Used for (1) the stranger in Part 2 when nobody sits beside her, (2) the walker and the gates.
   Every drawing is a list of strokes on the 420 x 420 pad. A seed makes the same drawing every time. */
(function (g) {
  function mul(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function People(seed) {
    var r = mul(seed), j = function (a) { return (r() - .5) * a; };
    function ell(cx, cy, rx, ry, a0, a1, n) { var s = []; n = n || 26; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; s.push([cx + rx * Math.cos(a) + j(5), cy + ry * Math.sin(a) + j(5)]); } return s; }
    function rays(cx, cy, r0, r1, n, a0, a1) { var s = []; for (var k = 0; k < n; k++) { var a = a0 + (a1 - a0) * k / n; s.push([[cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)], [cx + (r1 + j(10)) * Math.cos(a), cy + (r1 + j(10)) * Math.sin(a)]]); } return s; }
    var T = 6.283;
    var me = {
      sun: function (style) {
        var cx, cy, R, s;
        if (style === 'a') { cx = 300 + j(20); cy = 115 + j(20); R = 38 + j(8); return [ell(cx, cy, R, R, 0, T)].concat(rays(cx, cy, R + 8, R + 75, 6, 0, T)); }
        if (style === 'b') { cx = 210 + j(20); cy = 210 + j(20); s = []; for (var i = 0; i <= 70; i++) { var a = i / 70 * T * 3, q = 6 + i * 1.5; s.push([cx + q * Math.cos(a) + j(4), cy + q * Math.sin(a) + j(4)]); } return [s]; }
        if (style === 'c') { cx = 210 + j(30); cy = 400; R = 105 + j(15); return [ell(cx, cy, R, R, 3.1416, T, 20)].concat(rays(cx, cy, R + 12, R + 80, 6, 3.4, 6.5)); }
        cx = 210 + j(50); cy = 210 + j(50); R = 70 + j(30);
        return [ell(cx, cy, R, R, 0, T)].concat(rays(cx, cy, R + 12, R + 45, 8, 0, T));
      },
      fish: function (style) {
        var cx, cy, w;
        if (style === 'a') { cx = 235 + j(30); cy = 210 + j(40); w = 95 + j(20); return [ell(cx, cy, w, w * .45, 0, T), [[cx - w, cy], [cx - w - 55, cy - 45 + j(8)], [cx - w - 55, cy + 45 + j(8)], [cx - w, cy]], [[cx + w * .5, cy - 8], [cx + w * .5 + 3, cy - 8]]]; }
        if (style === 'b') { cx = 210 + j(30); cy = 185 + j(30); w = 95 + j(15); return [ell(cx, cy, w * .45, w, 0, T), [[cx, cy + w], [cx - 45 + j(8), cy + w + 55], [cx + 45 + j(8), cy + w + 55], [cx, cy + w]], [[cx - 8, cy - w * .5], [cx - 8, cy - w * .5 + 3]]]; }
        if (style === 'c') { cx = 120 + j(20); cy = 320 + j(20); w = 48 + j(8); return [ell(cx, cy, w, w * .5, 0, T), [[cx + w, cy], [cx + w + 30, cy - 24], [cx + w + 30, cy + 24], [cx + w, cy]]]; }
        cx = 190 + j(50); cy = 210 + j(50); w = 95 + j(30);
        return [ell(cx, cy, w, w * .45, 0, T), [[cx + w, cy], [cx + w + 55, cy - 45 + j(8)], [cx + w + 55, cy + 45 + j(8)], [cx + w, cy]], [[cx - w * .5, cy - 8], [cx - w * .5 + 3, cy - 8]]];
      },
      cat: function () {
        var cx = 210 + j(30), cy = 235 + j(30), R = 85 + j(15);
        return [ell(cx, cy, R, R * .9, 0, T), [[cx - R * .8, cy - R * .5], [cx - R * .75, cy - R * 1.5], [cx - R * .2, cy - R * .85]], [[cx + R * .8, cy - R * .5], [cx + R * .75, cy - R * 1.5], [cx + R * .2, cy - R * .85]],
          [[cx - 30, cy - 15], [cx - 27, cy - 15]], [[cx + 30, cy - 15], [cx + 27, cy - 15]], [[cx - 20, cy + 25], [cx - R - 40, cy + 15]], [[cx + 20, cy + 25], [cx + R + 40, cy + 15]], [[cx - 20, cy + 35], [cx - R - 35, cy + 50]], [[cx + 20, cy + 35], [cx + R + 35, cy + 50]]];
      },
      star: function () {
        var cx = 210 + j(40), cy = 215 + j(40), R = 120 + j(30), s = [];
        for (var i = 0; i <= 5; i++) { var a = -1.5708 + i * 2 * T / 5; s.push([cx + R * Math.cos(a) + j(6), cy + R * Math.sin(a) + j(6)]); }
        return [s];
      },
      house: function () {
        var x = 110 + j(30), y = 190 + j(30), w = 200 + j(30), h = 170 + j(20);
        return [[[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], [[x - 15, y], [x + w / 2, y - 110], [x + w + 15, y]], [[x + w * .4, y + h], [x + w * .4, y + h * .5], [x + w * .6, y + h * .5], [x + w * .6, y + h]]];
      },
      /* her own two things (V116): each has her style (no style) and three stranger styles a, b, c that sit, turn or shape it differently */
      tree: function (style) {
        var cx, b, th, tw, R;
        if (style === 'a') { cx = 200 + j(30); var tp = 55 + j(12), q = function (dx, y) { return [cx + dx + j(6), y + j(6)]; };
          return [[q(0, tp), q(-55, tp + 95), q(-25, tp + 95), q(-85, tp + 190), q(-35, tp + 190), q(-115, tp + 285), q(115, tp + 285), q(35, tp + 190), q(85, tp + 190), q(25, tp + 95), q(55, tp + 95), q(0, tp)], [[cx - 18, tp + 285], [cx - 18, tp + 330], [cx + 18, tp + 330], [cx + 18, tp + 285]]]; }
        if (style === 'b') { cx = 320 + j(20); b = 175 + j(15); R = 38 + j(6); return [[[cx - 8, b], [cx - 8, b - 45]], [[cx + 8, b], [cx + 8, b - 45]], ell(cx, b - 45 - R * .9, R, R * .9, 0, T, 18)]; }
        if (style === 'c') { cx = 110 + j(20); b = 400; var t2 = 110 + j(20);
          return [[[cx, b], [cx + j(8), t2]], [[cx, 270 + j(15)], [cx - 70 + j(12), 200 + j(12)]], [[cx, 240 + j(15)], [cx + 85 + j(12), 160 + j(12)]], [[cx, 180 + j(15)], [cx - 55 + j(12), 120 + j(12)]], [[cx, 165 + j(10)], [cx + 60 + j(12), 95 + j(12)]]]; }
        cx = 210 + j(50); b = 370 + j(20); th = 110 + j(25); tw = 20 + j(8); R = 85 + j(20);
        return [[[cx - tw, b], [cx - tw, b - th]], [[cx + tw, b], [cx + tw, b - th]], [[cx - tw - 10, b], [cx + tw + 10, b]], ell(cx, b - th - R * .8, R, R * .85, 0, T)];
      },
      heart: function (style) {
        function h(cx, cy, k, rot, n) { var s = []; n = n || 32; for (var i = 0; i <= n; i++) { var t = i / n * T, x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), c = Math.cos(rot || 0), sn = Math.sin(rot || 0);
          s.push([cx + k * (x * c - y * sn) + j(5), cy + k * (x * sn + y * c) + j(5)]); } return [s]; }
        if (style === 'a') return h(105 + j(16), 105 + j(16), 4 + j(1), 0, 22);
        if (style === 'b') return h(215 + j(25), 210 + j(25), 8 + j(1.5), 1.5708);
        if (style === 'c') return h(305 + j(20), 320 + j(20), 4.6 + j(1), -.5, 24);
        return h(210 + j(40), 215 + j(40), 9 + j(2.5));
      },
      moon: function (style) {
        function cres(cx, cy, R, flip, a0) { var d = flip ? -1 : 1, o = ell(cx, cy, R, R, (a0 || 0) + 1.25, (a0 || 0) + 5.03, 26).map(function (p) { return [cx + d * (p[0] - cx), p[1]]; }),
          i2 = ell(cx + d * R * .42, cy, R * .78, R * .9, (a0 || 0) + 4.75, (a0 || 0) + 1.53, 22).map(function (p) { return [cx + d * (p[0] - cx), p[1]]; }); return [o.concat(i2)]; }
        if (style === 'a') return cres(318 + j(20), 100 + j(20), 45 + j(8), true);
        if (style === 'b') { var cx = 165 + j(25), cy = 200 + j(25), R = 90 + j(12); return [ell(cx, cy, R, R, 0, T), ell(cx - 30, cy - 25, 18, 18, 0, T, 12), ell(cx + 28, cy + 30, 24, 22, 0, T, 12)]; }
        if (style === 'c') { var x = 210 + j(30), y = 250 + j(20), r2 = 110 + j(12); return [ell(x, y, r2, r2, .2, 2.94, 22).concat(ell(x, y - r2 * .35, r2 * .85, r2 * .9, 2.7, .44, 20))]; }
        return cres(210 + j(45), 210 + j(45), 115 + j(20), false);
      },
      boat: function (style) {
        var cx, y, w;
        function hull(cx, y, w, d) { return [[cx - w, y], [cx + w, y], [cx + w * .65, y + d], [cx - w * .65, y + d], [cx - w, y]]; }
        if (style === 'a') { cx = 210 + j(30); y = 330 + j(15); w = 125 + j(15); return [hull(cx, y, w, 50), [[cx - 40, y - 60], [cx + 50, y + 45]]]; }
        if (style === 'b') { cx = 110 + j(16); y = 140 + j(14); w = 58 + j(8); return [hull(cx, y, w, 28), [[cx, y], [cx, y - 85]], [[cx, y - 80], [cx + w * .8, y - 10], [cx, y - 10]]]; }
        if (style === 'c') { cx = 210 + j(30); y = 190 + j(20); w = 80 + j(10); var wv = []; for (var i = 0; i <= 24; i++) wv.push([20 + i * 16, 330 + 22 * Math.sin(i * 1.1) + j(5)]); return [hull(cx, y, w, 45), [[cx, y], [cx, y - 110]], wv]; }
        cx = 210 + j(40); y = 285 + j(25); w = 140 + j(20);
        return [hull(cx, y, w, 70), [[cx, y], [cx + j(6), y - 210]], [[cx, y - 200], [cx + w * .8, y - 20], [cx, y - 20]]];
      },
      car: function (style) {
        function body(cx, y, w, k) { return [[[cx - w, y], [cx - w, y - 70 * k], [cx - w * .5, y - 70 * k], [cx - w * .3, y - 140 * k], [cx + w * .4, y - 140 * k], [cx + w * .6, y - 70 * k], [cx + w, y - 70 * k], [cx + w, y], [cx - w, y]], ell(cx - w * .55, y, 32 * k, 32 * k, 0, T, 16), ell(cx + w * .55, y, 32 * k, 32 * k, 0, T, 16)]; }
        if (style === 'a') return body(305 + j(20), 370 + j(12), 70 + j(8), .45);
        if (style === 'b') return body(135 + j(20), 165 + j(16), 90 + j(10), .6);
        if (style === 'c') { var x = 210 + j(30), y2 = 150 + j(25), w = 120 + j(15); return [[[x - w, y2], [x + w, y2], [x + w, y2 + 120], [x - w, y2 + 120], [x - w, y2]], [[x - w * .7, y2], [x - w * .5, y2 - 70], [x + w * .5, y2 - 70], [x + w * .7, y2]], ell(x - w * .6, y2 + 60, 22, 22, 0, T, 12), ell(x + w * .6, y2 + 60, 22, 22, 0, T, 12)]; }
        return body(210 + j(40), 270 + j(30), 150 + j(20), 1);
      },
      flower: function (style) {
        function fl(cx, cy, r, n, stem) { var s = [ell(cx, cy, r, r, 0, T, 14)]; for (var k = 0; k < n; k++) { var a = k / n * T, px = cx + r * 1.9 * Math.cos(a), py = cy + r * 1.9 * Math.sin(a); s.push(ell(px, py, r * .9, r * .9, 0, T, 12)); } if (stem) s.push([[cx, cy + r * 2.8], [cx + j(8), stem]]); return s; }
        if (style === 'a') return fl(110 + j(16), 270 + j(16), 16 + j(3), 5, 390);
        if (style === 'b') { var x = 210 + j(30), y = 150 + j(20); return [[[x - 60, y], [x - 30, y + 30], [x, y], [x + 30, y + 30], [x + 60, y], [x + 55, y + 90], [x, y + 120], [x - 55, y + 90], [x - 60, y]], [[x, y + 120], [x + j(8), 400]], [[x, y + 220], [x - 60, y + 180]]]; }
        if (style === 'c') return fl(320 + j(16), 100 + j(16), 20 + j(4), 6, 0);
        return fl(210 + j(40), 160 + j(30), 30 + j(8), 6, 395);
      },
      apple: function (style) {
        function ap(cx, cy, R) { var b = ell(cx - R * .28, cy, R * .78, R, 1.5708, 4.71, 18).concat(ell(cx + R * .28, cy, R * .78, R, -1.5708, 1.5708, 18).reverse().reverse()); return [ell(cx, cy, R, R * .95, -1.4, 4.7, 30), [[cx, cy - R * .8], [cx + 6 + j(4), cy - R * 1.3]], ell(cx + R * .35, cy - R * 1.05, R * .3, R * .14, 0, T, 12)]; }
        if (style === 'a') return ap(320 + j(16), 110 + j(16), 40 + j(6));
        if (style === 'b') { var cx = 140 + j(16), cy = 300 + j(16), R = 70 + j(8); var o = ell(cx, cy, R, R * .95, -1.4, 3.6, 26); return [o.concat(ell(cx - R, cy - R * .5, R * .45, R * .45, -.2, 1.6, 10).reverse()), [[cx, cy - R * .8], [cx + 4, cy - R * 1.3]]]; }
        if (style === 'c') { var x = 250 + j(20), y = 330 + j(14), r = 55 + j(6); return [ell(x, y, r * 1.1, r * .8, 0, T, 24), [[x + r, y - r * .3], [x + r * 1.5, y - r * .6]]]; }
        return ap(210 + j(40), 225 + j(40), 110 + j(20));
      },
      umbrella: function (style) {
        function um(cx, top, R, k) { var c = ell(cx, top + R, R, R, 3.1416, T, 26), sc = []; for (var i = 0; i <= 4; i++) sc = sc.concat(ell(cx - R + R * .25 + i * R * .5, top + R, R * .25, R * .14, 0, 3.1416, 8).reverse());
          return [c, sc, [[cx, top + R], [cx + j(4), top + R + R * k], [cx + R * .25, top + R + R * k + R * .2], [cx + R * .45, top + R + R * k]]]; }
        if (style === 'a') { var x = 210 + j(30); return [[[x - 70, 350], [x + 40, 90], [x + 75, 110], [x - 60, 355]], [[x - 70, 350], [x - 95, 395]]]; }
        if (style === 'b') return um(115 + j(16), 40 + j(14), 62 + j(8), 1.2);
        if (style === 'c') return um(305 + j(16), 250 + j(14), 55 + j(8), 1);
        return um(210 + j(40), 55 + j(30), 145 + j(20), 1.2);
      },
      rocket: function (style) {
        function rk(cx, cy, h, w, rot) { var c = Math.cos(rot), sn = Math.sin(rot), P = function (x, y) { return [cx + x * c - y * sn + j(5), cy + x * sn + y * c + j(5)]; };
          return [[P(0, -h), P(w, -h * .5), P(w, h * .6), P(-w, h * .6), P(-w, -h * .5), P(0, -h)], [P(-w, h * .2), P(-w * 1.9, h * .85), P(-w, h * .6)], [P(w, h * .2), P(w * 1.9, h * .85), P(w, h * .6)], ell(cx + 0, cy - h * .2, w * .4, w * .4, 0, T, 12).map(function (q) { return P(q[0] - cx, q[1] - cy); })]; }
        if (style === 'a') return rk(310 + j(16), 115 + j(16), 75, 28, .78);
        if (style === 'b') return rk(210 + j(30), 210 + j(25), 130, 45, 1.5708);
        if (style === 'c') { var x = 115 + j(14), y = 300 + j(14), s = rk(x, y, 70, 26, 0); s.push([[x - 14, y + 45], [x, y + 95], [x + 14, y + 45]]); return s; }
        return rk(210 + j(40), 205 + j(30), 165 + j(20), 55 + j(10), j(.15));
      },
      kite: function (style) {
        function kt(cx, cy, w, h, rot, tail) { var c = Math.cos(rot), sn = Math.sin(rot), P = function (x, y) { return [cx + x * c - y * sn + j(5), cy + x * sn + y * c + j(5)]; }, s = [[P(0, -h), P(w, -h * .25), P(0, h), P(-w, -h * .25), P(0, -h)], [P(0, -h), P(0, h)], [P(-w, -h * .25), P(w, -h * .25)]];
          if (tail) { var t = []; for (var i = 0; i <= 14; i++) t.push(P(18 * Math.sin(i * .9), h + i * tail)); s.push(t); } return s; }
        if (style === 'a') return kt(320 + j(16), 100 + j(16), 40, 60, .3, 5);
        if (style === 'b') return kt(200 + j(25), 210 + j(25), 110, 80, 1.5708, 0);
        if (style === 'c') return kt(110 + j(14), 300 + j(14), 42, 62, -.4, 0).concat([[[110, 362], [190, 405]]]);
        return kt(210 + j(40), 150 + j(25), 100 + j(15), 120 + j(15), j(.2), 8);
      },
      /* numbers for The post office: written tall, in the middle of the pad (x 120 to 300) */
      one: function (style) { var cx = 210 + j(16), t = 60 + j(16), b = 365 + j(14), s = [[cx + j(10), t], [cx + j(8), b]];
        if (style === 'a') return [[[cx - 38, t + 40 + j(8)], [cx, t]].concat([s[1]])];
        if (style === 'b') return [[[cx - 36, t + 36], [cx, t], [cx + j(6), b]], [[cx - 40, b], [cx + 40, b]]];
        return [s]; },
      four: function (style) { var cx = 210 + j(14), t = 60 + j(14), b = 365 + j(14), m = 255 + j(14);
        if (style === 'a') return [[[cx - 50, t + j(8)], [cx - 62 + j(8), m], [cx + 62, m]], [[cx + 25, t + 30 + j(8)], [cx + 25 + j(6), b]]];
        return [[[cx + 28, b], [cx + 28 + j(6), t], [cx - 70 + j(8), m], [cx + 66, m]]]; },
      seven: function (style) { var cx = 210 + j(14), t = 65 + j(14), b = 365 + j(14), s = [[[cx - 68, t + j(8)], [cx + 68, t + j(8)], [cx - 18 + j(16), b]]];
        if (style === 'a') s.push([[cx - 34, 215 + j(10)], [cx + 46, 215 + j(10)]]);
        return s; },
      two: function () { var cx = 210 + j(14), t = 65 + j(14), b = 360 + j(14);
        return [[[cx - 62, t + 50], [cx - 30, t + 6], [cx + 18, t], [cx + 60, t + 36], [cx + 52, t + 110 + j(14)], [cx - 66, b], [cx + 72, b + j(8)]]]; },
      nine: function () { var cx = 210 + j(14), cy = 135 + j(12), r = 58 + j(8);
        return [ell(cx, cy, r, r * .95, 0, T, 22), [[cx + r, cy], [cx + r - 8 + j(8), 365 + j(12)]]]; },
      /* shrink a drawing into a box [x, y, w, h] on the pad */
      into: function (strokes, box) { return strokes.map(function (s) { return s.map(function (p) { return [box[0] + box[2] * (.12 + .76 * p[0] / 420), box[1] + box[3] * (.12 + .76 * p[1] / 420)]; }); }); }
    };
    return me;
  }
  g.SeePeople = People;
})(typeof window !== 'undefined' ? window : module.exports);
