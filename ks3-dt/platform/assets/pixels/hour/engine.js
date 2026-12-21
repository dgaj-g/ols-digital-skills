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
  /* Part 1, trick 1: the wink. An eye is two squares side by side; shut means both are the skin number.
     res: '' nothing changed · 'other' squares that are not an eye were changed · 'both' both eyes shut · 'two' both eyes changed · 'half' one square of the eye still shows · 'col' the eye was changed but not to skin · 'ok'. */
  function winkJudge(rows, grid) {
    var want = flat(rows), W = D.wink, i, e, changed = [], eyeOf = {}, shut = [], touched = [];
    W.eyes.forEach(function (cells, k) { cells.forEach(function (c) { eyeOf[c] = k; }); });
    for (i = 0; i < want.length; i++) if (grid.charAt(i) !== want.charAt(i)) changed.push(i);
    for (e = 0; e < W.eyes.length; e++) {
      shut[e] = W.eyes[e].every(function (c) { return grid.charAt(c) === W.skin; });
      touched[e] = W.eyes[e].some(function (c) { return grid.charAt(c) !== want.charAt(c); });
    }
    var nT = touched.filter(Boolean).length, one = nT === 1 ? (touched[0] ? 0 : 1) : -1;
    var other = changed.filter(function (c) { return eyeOf[c] === undefined; });
    var v = { changed: changed.length, other: other, eye: one >= 0 && shut[one] ? one : -1, res: '' };
    if (!changed.length) v.res = '';
    else if (other.length) v.res = 'other';
    else if (shut[0] && shut[1]) v.res = 'both';
    else if (nT === 2) v.res = 'two';
    else if (shut[one]) v.res = 'ok';
    else v.res = W.eyes[one].some(function (c) { return grid.charAt(c) === W.skin; }) ? 'half' : 'col';
    v.ok = v.res === 'ok';
    return v;
  }
  /* The sheet after a wink of this eye. */
  function winkGrid(rows, eye) { var g = flat(rows); D.wink.eyes[eye].forEach(function (c) { g = setAt(g, c, D.wink.skin); }); return g; }
  /* Part 1, trick 2: the key. key[k] is the place in D.recolour.cols of the colour number k means.
     res: '' unchanged · 'still' the toad is the colour it was · 'gone' the toad matches the leaf · 'clash' two numbers share a colour · 'ok'. n = squares that changed colour. */
  function keyJudge(rows, key) {
    var R = D.recolour, st = R.start, want = flat(rows), n = 0, i, same = true, clash = false, a, b;
    for (i = 0; i < key.length; i++) if (key[i] !== st[i]) same = false;
    for (i = 0; i < want.length; i++) if (key[+want.charAt(i)] !== st[+want.charAt(i)]) n++;
    for (a = 0; a < key.length; a++) for (b = a + 1; b < key.length; b++) if (key[a] === key[b]) clash = true;
    var v = { n: n, res: same ? '' : key[R.skin] === st[R.skin] ? 'still' : key[R.skin] === key[R.leaf] ? 'gone' : clash ? 'clash' : 'ok' };
    v.ok = v.res === 'ok';
    return v;
  }
  /* A round circle as a bitmap, side by side: 1 inside the circle. */
  function circle(side) {
    var rows = [], c = (side - 1) / 2, r = side / 2 - 0.3;
    for (var y = 0; y < side; y++) { var s = ''; for (var x = 0; x < side; x++) s += Math.sqrt((x - c) * (x - c) + (y - c) * (y - c)) <= r ? '1' : '0'; rows.push(s); }
    return rows;
  }

  /* ---------- Part 4: the three orders. ai and bi are slider stops (places in D.across and D.bits). ---------- */
  function judgeJob(i, ai, bi) {
    var J = D.jobs[i], a = D.across[ai], b = D.bits[bi], n = bytes(a, b);
    var v = { across: a, bits: b, bytes: n, blur: false, flat: false, big: J.max > 0 && n > J.max, beaten: false };
    if (J.best) v.beaten = !v.big && D.across.some(function (a2, x) { return D.bits.some(function (b2, y) { return x >= ai && y >= bi && (x > ai || y > bi) && bytes(a2, b2) <= J.max; }); });
    else { v.blur = a < J.minAcross; v.flat = b < J.minBits; }
    v.ok = !v.blur && !v.flat && !v.big && !v.beaten;
    return v;
  }
  /* The stars a customer gives: three, less one for each picture sent back, never fewer than one. */
  function stars(sentBack) { return Math.max(1, 3 - sentBack); }
  /* Every pair of stops the customer would accept. */
  function jobWays(i) { var out = []; D.across.forEach(function (a, ai) { D.bits.forEach(function (b, bi) { if (judgeJob(i, ai, bi).ok) out.push([ai, bi]); }); }); return out; }
  /* The answer the lesson shows after too many tries: the smallest file that works. */
  function jobAnswer(i) { var w = D.jobs[i].tell || jobWays(i).sort(function (p, q) { return bytes(D.across[p[0]], D.bits[p[1]]) - bytes(D.across[q[0]], D.bits[q[1]]); })[0]; return { ai: w[0], bi: w[1], across: D.across[w[0]], bits: D.bits[w[1]] }; }

  /* ---------- Part 2: the pixel budget. The machine paints row by row until the pixels run out. ---------- */
  function rowsPainted(budget, across) { return Math.min(across, Math.floor(budget / across)); }
  /* The place in D.across of the sharpest picture the budget can finish. -1 when none fits. */
  function bestAcross(budget) { var best = -1; D.across.forEach(function (a, i) { if (a * a <= budget) best = i; }); return best; }
  function budgetJudge(budget, ai) {
    var a = D.across[ai], rows = rowsPainted(budget, a), whole = rows === a;
    return { across: a, need: a * a, rows: rows, whole: whole, best: whole && ai === bestAcross(budget), left: whole ? budget - a * a : 0 };
  }
  /* The last order: she orders n pixels for a picture this many squares across. */
  function orderJudge(across, n) { var rows = rowsPainted(n, across), whole = rows === across; return { rows: rows, whole: whole, ok: n === across * across, left: whole ? n - across * across : 0 }; }

  /* ---------- Part 3: switches and colours, then which file is bigger ---------- */
  /* Every pattern of this many bits, in counting order. */
  function patterns(bits) { var out = [], n = Math.pow(2, bits), i, t; for (i = 0; i < n; i++) { t = i.toString(2); while (t.length < bits) t = '0' + t; out.push(t); } return out; }
  /* Which file is bigger? A round is two pictures, each [squares across, bits]. Answer: 'l', 'r' or 's' (the same). */
  function weigh(i) {
    var R = D.weigh[i], l = bytes(R.l[0], R.l[1]), r = bytes(R.r[0], R.r[1]);
    return { l: l, r: r, a: l > r ? 'l' : r > l ? 'r' : 's', max: Math.max(l, r) };
  }
  function weighJudge(i, pick, flip) { var a = weigh(i).a; if (flip && a !== 's') a = a === 'l' ? 'r' : 'l'; return pick === a; }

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
    var rw = rng(hash('weigh|' + who)), flips = D.weigh.map(function () { return rw() < 0.5; });
    return { names: names, rungs: rungs, flips: flips, faults: D.fix.map(function (n, k) { return fault(who, k); }), beat: Math.floor(r() * D.beat.pics.length) };
  }

  g.PixelEngine = {
    esc: esc, num: num, hash: hash, rng: rng, perm: perm,
    pixels: pixels, colours: colours, bitsOf: bitsOf, bytes: bytes, kb: kb, typed: typed, typedRight: typedRight,
    flat: flat, blank: blank, setAt: setAt, wrongCells: wrongCells, filled: filled, score: score, circle: circle, winkJudge: winkJudge, winkGrid: winkGrid, keyJudge: keyJudge,
    rowsPainted: rowsPainted, bestAcross: bestAcross, budgetJudge: budgetJudge, orderJudge: orderJudge, patterns: patterns, weigh: weigh, weighJudge: weighJudge, stars: stars, judgeJob: judgeJob, jobWays: jobWays, jobAnswer: jobAnswer,
    golfWays: golfWays, golfHit: golfHit, mixJudge: mixJudge, mixRight: mixRight, css: css, rungOpts: rungOpts, fault: fault, plan: plan
  };
})(typeof window !== 'undefined' ? window : module.exports);
