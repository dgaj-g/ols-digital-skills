/* flat.js: for a computer with no 3D. It draws the same clay scene as flat shapes, so every part still plays. */
(function (g) {
  g.Flat = function (cv) {
    var T3 = g.THREE, x = cv.getContext('2d'), P = 1, W = 1, H = 1, m = new T3.Matrix4(), v = new T3.Vector3();
    function pts(geo) { if (geo.userData.flat) return geo.userData.flat; var a = geo.attributes.position, st = Math.max(1, Math.floor(a.count / 90)), o = []; for (var i = 0; i < a.count; i += st) o.push(a.getX(i), a.getY(i), a.getZ(i)); return (geo.userData.flat = o); }
    function hull(p) { p.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var h = []; function half(q) { var s = h.length; q.forEach(function (c) { while (h.length - s > 1) { var a = h[h.length - 2], b = h[h.length - 1]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) h.pop(); else break; } h.push(c); }); h.pop(); } half(p); half(p.slice().reverse()); return h; }
    /* wall first, then floor, then everything else from the back */
    function rank(e) { return e.cut ? 1 : e.r - e.l > cv.width * .95 && e.z < -4 ? 0 : 2; }
    return { shadowMap: {}, flat: true, domElement: cv, setPixelRatio: function (p) { P = p; }, setClearColor: function () {}, setSize: function (w, h) { W = w; H = h; cv.width = w * P; cv.height = h * P; },
      render: function (sc, cam) {
        sc.updateMatrixWorld(true); cam.updateMatrixWorld(true); m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); var L = [], cw = cv.width, ch = cv.height;
        (function walk(o) { if (!o.visible) return; if (o.isMesh) L.push(o); o.children.forEach(walk); })(sc);
        L = L.map(function (o) { var a = pts(o.geometry), q = [], cut = 0, z = 0, n = 0, top = 1e9, bot = -1e9, lf = 1e9, rt = -1e9; for (var i = 0; i < a.length; i += 3) { v.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(o.matrixWorld); z += v.z; n++; v.applyMatrix4(m); if (v.z > 1 || v.z < -1) { cut = 1; continue; } var X = (v.x + 1) / 2 * cw, Y = (1 - v.y) / 2 * ch; q.push([X, Y]); top = Math.min(top, Y); bot = Math.max(bot, Y); lf = Math.min(lf, X); rt = Math.max(rt, X); } if (cut && q.length > 1) { q.push([0, ch], [cw, ch], [0, top], [cw, top]); lf = 0; rt = cw; bot = ch; } return { o: o, cut: cut, q: q, z: z / n, t: top, b: bot, l: lf, r: rt }; }).filter(function (e) { return e.q.length > 2 && e.r > 0 && e.l < cw && e.b > 0 && e.t < ch; });
        L.sort(function (a, b) { return rank(a) - rank(b) || a.z - b.z; }); x.fillStyle = '#ffe9c9'; x.fillRect(0, 0, cw, ch);
        L.forEach(function (e) { var mt = e.o.material; if (Array.isArray(mt)) mt = mt[0]; if (!mt || !mt.color) return; var c = '#' + mt.color.getHexString(), h = hull(e.q), big = e.r - e.l > cw * .8; x.globalAlpha = mt.transparent ? mt.opacity : 1; x.fillStyle = c; x.beginPath(); h.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath(); x.fill();
          if (!big) { var s = x.createLinearGradient(e.l, e.t, e.l, e.b); s.addColorStop(0, 'rgba(255,255,255,.22)'); s.addColorStop(.5, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(42,36,64,.2)'); x.fillStyle = s; x.fill(); } });
        x.globalAlpha = 1; } };
  };
})(window);
