/* film.js: her film as short text, so it fits in her saved work. One picture is about 35 characters.
   Film.pack(frames) gives the text, Film.open(text) gives the frames back. Film.thin(frames,n) keeps n pictures spread evenly. */
(function (g) {
  var A = ''; for (var i = 33; i < 127; i++) { var c = String.fromCharCode(i); if ('"\\<&'.indexOf(c) < 0) A += c; }
  var GR = { h: [-4, 8], z: [-3, 3], q: [0, 2], k: [0, 3], o: [0, 1.2], l: [0, 1.2], n: [-4, 4], ang: [-2, 2], ex: [-1.5, 1.5], ey: [-1.5, 1.5], arm: [0, 2], up: [0, 2] };
  var N = A.length, BG = ['stage', 'bedroom', 'garden', 'table', 'show', 'tummy', 'kitchen'], FR = ['Pip', 'Dot', 'Moss', 'Biscuit'];
  var OB = 'balloon bell biscuit blob box bub coin cup duck gold ingot lamp pencil piano pie plank pumpkin ruler shelf sink soap soup squeak tin wedge'.split(' ');
  var GK = ['h', 'z', 'q', 'k', 'o', 'l', 'n', 'ang', 'ex', 'ey', 'arm', 'up'];
  function one(v, lo, hi) { v = Math.max(lo, Math.min(hi, +v || 0)); return A[Math.round((v - lo) / (hi - lo) * (N - 1))]; }
  function two(v, lo, hi) { v = Math.max(lo, Math.min(hi, +v || 0)); var q = Math.round((v - lo) / (hi - lo) * (N * N - 1)); return A[Math.floor(q / N)] + A[q % N]; }
  function rd(s) { var i = 0; return { one: function (lo, hi) { return lo + A.indexOf(s[i++]) / (N - 1) * (hi - lo); }, two: function (lo, hi) { var a = A.indexOf(s[i++]), b = A.indexOf(s[i++]); return lo + (a * N + b) / (N * N - 1) * (hi - lo); }, n: function () { return A.indexOf(s[i++]); }, more: function () { return i < s.length; } }; }
  function pose(p) { return two(p.x, -16, 16) + two(p.y, -4, 12) + ['a', 'b', 'c', 'd'].map(function (k) { return one(p[k][0], -2, 2) + one(p[k][1], -2, 2); }).join('') + one(p.n, -3, 3) + one(p.m, 0, 3) + one(p.k == null ? 1 : p.k, 0, 3) + one(p.e, -1, 3); }
  function unpose(r) { var p = { x: r.two(-16, 16), y: r.two(-4, 12) }; ['a', 'b', 'c', 'd'].forEach(function (k) { p[k] = [r.one(-2, 2), r.one(-2, 2)]; }); p.n = r.one(-3, 3); p.m = r.one(0, 3); p.k = r.one(0, 3); p.e = r.one(-1, 3); return p; }
  g.Film = { A: A, pose: function (a) { return a.map(pose).join(''); }, poses: function (s) { var r = rd(s || ''), o = []; while (r.more()) o.push(unpose(r)); return o; },
    pack: function (F) { return F.map(function (s) { var q = s.g || {}, fo = s.t && s.o && typeof s.o[0] === 'number', f = (fo ? (FR.indexOf(s.t) >= 0 ? [[s.t, s.o[0], s.o[1], 1]] : []) : s.f || []).slice(0, 8), o = (fo ? [[s.t, s.o[0], s.o[1], 0, 1, 0]] : s.o || []).filter(function (x) { return OB.indexOf(x[0]) >= 0; }).slice(0, 8), away = Math.abs(q.x || 0) > 12.5;
        return A[Math.max(0, BG.indexOf(s.b)) + (s.v ? 10 : 0) + (away ? 20 : 0)] + A[f.length * 9 + o.length] + (s.v ? pose(s.p) : '') +
          (away ? '' : two(q.x, -13, 13) + GK.map(function (k) { return one(q[k] == null ? (k === 'k' || k === 'q' ? 1 : 0) : q[k], GR[k][0], GR[k][1]); }).join('')) +
          f.map(function (x) { return A[Math.max(0, FR.indexOf(x[0]))] + two(x[1], -16, 16) + two(x[2], -4, 12) + one(x[3], 0, 3); }).join('') +
          o.map(function (x) { return A[OB.indexOf(x[0])] + two(x[1], -16, 16) + two(x[2], -4, 12) + one(x[3], 0, 6) + one(x[4], 0, 4) + one(x[5], -3.2, 3.2); }).join(''); }).join(''); },
    open: function (t) { var r = rd(t || ''), F = []; while (r.more()) { var h = r.n(), c = r.n(), s = { b: BG[h % 10] || 'stage', v: h % 20 >= 10, g: { x: 14 }, f: [], o: [] }, i; if (s.v) s.p = unpose(r); else s.p = Clay.stand(0);
        if (h < 20) { s.g = { x: r.two(-13, 13) }; GK.forEach(function (k) { s.g[k] = r.one(GR[k][0], GR[k][1]); }); }
        for (i = 0; i < Math.floor(c / 9); i++) s.f.push([FR[r.n()], r.two(-16, 16), r.two(-4, 12), r.one(0, 3)]);
        for (i = 0; i < c % 9; i++) s.o.push([OB[r.n()], r.two(-16, 16), r.two(-4, 12), r.one(0, 6), r.one(0, 4), r.one(-3.2, 3.2)]); F.push(s); } return F; },
    thin: function (F, n) { if (F.length <= n) return F.slice(); var o = []; for (var i = 0; i < n; i++) o.push(F[Math.round(i * (F.length - 1) / (n - 1))]); return o; },
    /* the copy her teacher and her class can watch: 950 characters at most */
    share: function (S, T, order) { var F = []; order.forEach(function (k) { if (T[k]) F = F.concat(g.Film.open(T[k])); }); var L = Object.assign({}, S.look), o = { v: 1, n: String(S.name || '').slice(0, 14), t: String(S.title || '').slice(0, 30), c: S.took || F.length }, s, m = 24;
      L.bits = (L.bits || []).slice(-8).map(function (b) { return { k: b.k, q: b.q, x: +(+b.x).toFixed(1), y: +(+b.y).toFixed(1) }; }); o.l = L;
      do { o.f = g.Film.pack(g.Film.thin(F, m)); s = JSON.stringify(o); m--; } while (s.length > 950 && m > 3); return s; } };
})(window);
