/* J1 Lesson 8, Pixel Factory: PixelEngine. Every sum and every judgement the lesson makes is made here.
   No screen code and no words of its own: every number comes from STRINGS.data. Loads in the page and in node (tools/gates.js). */
(function (g) {
  'use strict';
  var S = typeof window !== 'undefined' ? window.STRINGS : require('./strings.js').STRINGS, D = S.data;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function perm(n, r) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- the sums ---------- */
  function pixels(across) { return across * across; }
  function colours(bits) { return Math.pow(2, bits); }
  function bitsOf(across, bits) { return across * across * bits; }
  function bytes(across, bits) { return across * across * bits / 8; }
  function kb(n) { return Math.round(n / D.kb); }
  /* What a pupil typed, as a whole number: commas and spaces are fine. -1 when it is not a number. */
  function typed(text) { var t = String(text == null ? '' : text).replace(/[,\s]/g, ''); return /^\d{1,7}$/.test(t) ? parseInt(t, 10) : -1; }
  function typedRight(text, want) { return typed(text) === want; }

  /* ---------- pictures as rows of digits ---------- */
  function flat(rows) { return rows.join(''); }
  function blank(n) { var s = ''; while (s.length < n) s += '.'; return s; }
  function setAt(grid, i, ch) { return grid.slice(0, i) + ch + grid.slice(i + 1); }
  /* grid is one string, '.' where nothing is painted. from = the first cell she must paint. Returns the cells that are wrong. */
  function wrongCells(rows, grid, from) { var want = flat(rows), out = []; for (var i = from || 0; i < want.length; i++) if (grid.charAt(i) !== want.charAt(i)) out.push(i); return out; }
  function filled(grid, from) { return grid.slice(from || 0).indexOf('.') < 0; }
  function score(rows, grid) { return flat(rows).length - wrongCells(rows, grid, 0).length; }
  /* The start of Part 1: the machine has painted the first rows. */
  function machineGrid(rows, nRows) { var want = flat(rows), w = rows[0].length; return want.slice(0, nRows * w) + blank(want.length - nRows * w); }
  /* A round circle as a bitmap, side by side: 1 inside the circle. */
  function circle(side) {
    var rows = [], c = (side - 1) / 2, r = side / 2 - 0.3;
    for (var y = 0; y < side; y++) { var s = ''; for (var x = 0; x < side; x++) s += Math.sqrt((x - c) * (x - c) + (y - c) * (y - c)) <= r ? '1' : '0'; rows.push(s); }
    return rows;
  }

  /* ---------- Part 4: the three orders. ai and bi are slider stops (places in D.across and D.bits). ---------- */
  function judgeJob(i, ai, bi) {
    var J = D.jobs[i], a = D.across[ai], b = D.bits[bi], n = bytes(a, b);
    var v = { across: a, bits: b, bytes: n, blur: a < J.minAcross, flat: b < J.minBits, big: J.max > 0 && n > J.max };
    v.ok = !v.blur && !v.flat && !v.big;
    return v;
  }
  /* Every pair of stops the customer would accept. */
  function jobWays(i) { var out = []; D.across.forEach(function (a, ai) { D.bits.forEach(function (b, bi) { if (judgeJob(i, ai, bi).ok) out.push([ai, bi]); }); }); return out; }
  /* The answer the lesson shows after too many tries: the smallest file that works. */
  function jobAnswer(i) { var w = jobWays(i).sort(function (p, q) { return bytes(D.across[p[0]], D.bits[p[1]]) - bytes(D.across[q[0]], D.bits[q[1]]); })[0]; return { ai: w[0], bi: w[1], across: D.across[w[0]], bits: D.bits[w[1]] }; }

  /* ---------- extras ---------- */
  /* Hit the size: every pair of stops that makes exactly n bytes. */
  function golfWays(n) { var out = []; D.across.forEach(function (a, ai) { D.bits.forEach(function (b, bi) { if (bytes(a, b) === n) out.push([ai, bi]); }); }); return out; }
  function golfHit(n, ai, bi) { return bytes(D.across[ai], D.bits[bi]) === n; }
  /* Colour mixer: for each light, -1 too low, 1 too high, 0 right. */
  function mixJudge(target, rgb) { return target.map(function (t, k) { return rgb[k] < t ? -1 : rgb[k] > t ? 1 : 0; }); }
  function mixRight(target, rgb) { return mixJudge(target, rgb).every(function (x) { return x === 0; }); }
  function css(rgb) { return 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')'; }
  /* Bits and colours: the four answers offered for a step. The right one is first; the page shuffles by the plan. */
  function rungOpts(bits) {
    var prev = colours(bits - 1), right = prev * 2, out = [right];
    [prev + 2, bits * 2, prev * 4, prev * 3, prev + bits, right + 1, right - 1].forEach(function (c) { if (out.length < 4 && out.indexOf(c) < 0) out.push(c); });
    return out;
  }
  /* Fix the picture: one pixel of each picture is given a wrong colour. Different for each pupil. */
  function fault(who, round) {
    var name = D.fix[round], rows = D.pics4[name], want = flat(rows), r = rng(hash('fix|' + who + '|' + round));
    var i = Math.floor(r() * want.length), was = Number(want.charAt(i)), bad = (was + 1 + Math.floor(r() * 3)) % 4;
    return { pic: name, i: i, row: Math.floor(i / rows[0].length) + 1, was: was, bad: bad, grid: setAt(want, i, String(bad)) };
  }

  /* ---------- each pupil's own order ---------- */
  function plan(who) {
    var r = rng(hash('pixels|' + who)), rungs = {}, b;
    var names = perm(S.hook.names.length, r);
    for (b = D.rungs.from; b <= D.rungs.to; b++) rungs[b] = perm(4, r);
    return { names: names, rungs: rungs, faults: D.fix.map(function (n, k) { return fault(who, k); }), beat: Math.floor(r() * D.beat.pics.length) };
  }

  g.PixelEngine = {
    esc: esc, num: num, hash: hash, rng: rng, perm: perm,
    pixels: pixels, colours: colours, bitsOf: bitsOf, bytes: bytes, kb: kb, typed: typed, typedRight: typedRight,
    flat: flat, blank: blank, setAt: setAt, wrongCells: wrongCells, filled: filled, score: score, machineGrid: machineGrid, circle: circle,
    judgeJob: judgeJob, jobWays: jobWays, jobAnswer: jobAnswer,
    golfWays: golfWays, golfHit: golfHit, mixJudge: mixJudge, mixRight: mixRight, css: css, rungOpts: rungOpts, fault: fault, plan: plan
  };
})(typeof window !== 'undefined' ? window : module.exports);
