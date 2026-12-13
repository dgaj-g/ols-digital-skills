/* J2 Lesson 7, Chart Crimes: ChartEngine. Every judgement the lesson makes is made here, and every chart is drawn here by code.
   No screen code and no words of its own: labels and numbers come from STRINGS.data. Loads in the page and in node (tools/gates.js). */
(function (g) {
  'use strict';
  var S = typeof window !== 'undefined' ? window.STRINGS : require('./strings.js').STRINGS, D = S.data;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function perm(n, r) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function vals(d) { return typeof d === 'string' ? D[d].vals : d; }

  /* ---------- each pupil's own order: the four charts, the five tricks, the title and side-label choices ---------- */
  function plan(who) {
    var r = rng(hash('charts|' + who)), order = perm(4, r);
    if (S.cases.list[order[0]].fair) { var t = order[0]; order[0] = order[1]; order[1] = t; }   /* the fair chart is never the first one she meets */
    return { order: order, tricks: perm(S.tricks.length, r), titles: perm(3, r), sides: perm(3, r), scales: perm(3, r), hours: perm(3, r) };
  }

  /* ---------- judging ---------- */
  /* How many times as tall the second bar LOOKS beside the first when the scale starts at s. */
  function looks(a, b, s) { return (b - s) / (a - s); }
  function times(x) { var t = Math.round(x * 10) / 10; return t === Math.round(t) ? String(Math.round(t)) : t.toFixed(1); }
  /* A verdict is { f: 1 fair | 0 not fair | -1 none, t: trick number | -1 }. */
  function answered(v) { return !!v && (v.f === 1 || (v.f === 0 && v.t >= 0)); }
  function judgeCase(c, v) { return answered(v) && (c.fair ? v.f === 1 : v.f === 0 && v.t === c.trick); }
  function falling(list) { if (list.length < 3) return false; for (var i = 1; i < list.length; i++) if (!(list[i] < list[i - 1])) return false; return true; }
  /* Part 2b: off[i] = 1 means that hour is hidden. */
  function lieB(off) {
    var seen = D.burgers.vals.filter(function (p, i) { return !off[i]; }).map(function (p) { return p[1]; });
    return { n: seen.length, hid: D.burgers.vals.length - seen.length, few: seen.length < 3, ok: falling(seen) };
  }
  function whichRight(i, pick) { return S.which.items[i].want === pick; }
  /* Part 4. h = { type: 0 bar | 1 line | 2 pie, scale, title, side, hours } as option numbers (-1 = not chosen). Option 0 is the honest one each time. */
  function honestDone(h) { return h.type >= 0 && h.scale >= 0 && h.title >= 0 && h.side >= 0 && h.hours >= 0; }
  function honestFaults(h) {
    var pie = h.type === 2, shown = D.visitors.vals.length - S.honest.hoursFrom[h.hours];
    return [
      pie ? { key: 'pie' } : null,
      !pie && h.scale !== 0 ? { key: 'scale', n: S.honest.scaleVals[h.scale] } : null,
      h.title === 1 ? { key: 'boast' } : h.title === 2 ? { key: 'blank' } : (!pie && h.side !== 0 ? { key: 'side' } : null),
      h.hours !== 0 ? { key: 'hours', n: shown } : null
    ];
  }
  /* What the four readers send back: at most two complaints in words at a time, so the screen stays short. */
  function report(h) {
    var said = 0, rows = honestFaults(h).map(function (fl) {
      if (!fl) return { state: 'clear' };
      if (said < 2) { said++; return { state: 'says', key: fl.key, n: fl.n }; }
      return { state: 'later' };
    });
    return { rows: rows, clear: rows.every(function (r) { return r.state === 'clear'; }) };
  }
  /* Spot it fast: card k of a round. Fair only when the scale starts at 0 AND the scale shows its numbers. */
  function spotCard(seed, k) {
    var r = rng(hash(seed + '|' + k)), kind = Math.floor(r() * 6), a = 20 + 10 * Math.floor(r() * 30), gap = 10 * (1 + Math.floor(r() * 8)), b = a + gap, flip = r() < 0.5;
    var start = kind === 3 || kind === 4 ? Math.max(10, a - 10 * (1 + Math.floor(r() * 2))) : 0, nums = kind !== 5;   /* half fair, a third cut, a sixth with no numbers */
    var pair = D.spotPairs[Math.floor(r() * D.spotPairs.length)];
    return { vals: flip ? [[pair[0], b], [pair[1], a]] : [[pair[0], a], [pair[1], b]], start: start, nums: nums, fair: start === 0 && nums };
  }
  /* Stretch it: the angle the line climbs at on a chart w wide and h tall (the same sums the drawing uses). */
  var SM = { l: 46, r: 10, t: 10, b: 26, top: 300 };
  function angle(w, h) {
    var v = D.weeks.vals.slice(0, 6), pw = w - SM.l - SM.r, ph = h - SM.t - SM.b, rise = (v[5][1] - v[0][1]) / SM.top * ph;
    return Math.round(Math.atan2(rise, pw) * 180 / Math.PI);
  }

  /* ---------- drawing ---------- */
  var INK = '#14262d', GRID = '#d6cfbf', BAR = '#1d6f8c', BAR2 = '#e0862a';
  function tickStep(lo, max) { var raw = (max - lo) / 5, mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / mag; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * mag; }
  function ticks(lo, max) { var st = tickStep(lo, max), out = [], n = Math.ceil((max - lo) / st - 1e-9); for (var i = 0; i <= n; i++) out.push(Math.round((lo + i * st) * 100) / 100); return out; }
  function colour(i, n) { return n <= 2 ? [BAR, BAR2][i] : 'hsl(' + Math.round(195 + i * 360 / n) % 360 + ',' + (i % 2 ? 62 : 55) + '%,' + (i % 2 ? 52 : 38) + '%)'; }
  function open(W, H, alt, cls) { return '<svg class="ch-svg' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(alt || '') + '" font-family="Nunito, sans-serif">'; }
  /* The frame every bar and line chart shares: scale numbers, grid lines, the side label. */
  function frame(o) {
    var v = o.vals, W = o.w || (v.length > 8 ? 520 : 440), H = o.h || 250, L = (o.side ? 22 : 0) + (o.nums === false ? 16 : o.pound ? 60 : 46), R = 12, T = 22, B = 30;
    var lo = o.start || 0, max = Math.max.apply(null, v.map(function (p) { return p[1]; })), tk = ticks(lo, Math.max(max, lo + 1)), hi = tk[tk.length - 1];
    var y = function (val) { return T + (H - T - B) * (1 - (Math.max(val, lo) - lo) / (hi - lo)); };
    var s = open(W, H, o.alt);
    tk.forEach(function (t) {
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="' + GRID + '" stroke-width="1"/>';
      if (o.nums !== false) s += '<text x="' + (L - 6) + '" y="' + (y(t) + 4) + '" text-anchor="end" font-size="12" font-weight="700" fill="' + INK + '">' + (o.pound ? '£' : '') + num(t) + (o.pc ? '%' : '') + '</text>';
    });
    s += '<line x1="' + L + '" x2="' + L + '" y1="' + T + '" y2="' + (H - B) + '" stroke="' + INK + '" stroke-width="2"/><line x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B) + '" y2="' + (H - B) + '" stroke="' + INK + '" stroke-width="2"/>';
    if (o.side) s += '<text transform="translate(13,' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="12" font-weight="800" fill="' + INK + '">' + esc(o.side) + '</text>';
    return { s: s, L: L, R: R, T: T, B: B, W: W, H: H, y: y, slot: (W - L - R) / v.length, lo: lo, hi: hi };
  }
  function xlab(F, i, text, small) { return '<text x="' + (F.L + F.slot * (i + 0.5)) + '" y="' + (F.H - F.B + 17) + '" text-anchor="middle" font-size="' + (small ? 10.5 : 13) + '" font-weight="800" fill="' + INK + '">' + esc(text) + '</text>'; }
  /* o = { vals: [[label, value]…], start, side, nums (false hides every number), tops (false hides the numbers on the bars), pound, alt } */
  function bars(o) {
    var F = frame(o), s = F.s, n = o.vals.length, bw = Math.min(110, F.slot * 0.62);
    o.vals.forEach(function (p, i) {
      var x = F.L + F.slot * (i + 0.5) - bw / 2, yy = F.y(p[1]), h = F.H - F.B - yy;
      s += '<rect class="ch-bar" x="' + x + '" y="' + yy + '" width="' + bw + '" height="' + Math.max(0, h) + '" fill="' + (n <= 2 ? colour(i, 2) : BAR) + '"/>';
      if (o.nums !== false && o.tops !== false) s += '<text x="' + (x + bw / 2) + '" y="' + (yy - 5) + '" text-anchor="middle" font-size="' + (n > 8 ? 10.5 : 13) + '" font-weight="800" fill="' + INK + '">' + (o.pound ? '£' : '') + num(p[1]) + (o.pc ? '%' : '') + '</text>';
      s += xlab(F, i, p[0], n > 6);
    });
    return s + '</svg>';
  }
  function line(o) {
    var F = frame(o), s = F.s, n = o.vals.length, pts = o.vals.map(function (p, i) { return [F.L + F.slot * (i + 0.5), F.y(p[1])]; });
    s += '<polyline fill="none" stroke="' + BAR + '" stroke-width="3.5" stroke-linejoin="round" points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '"/>';
    o.vals.forEach(function (p, i) {
      s += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="5" fill="' + BAR + '"/>';
      var dip = i > 0 && o.vals[i - 1][1] > p[1] && (i === n - 1 || o.vals[i + 1][1] >= p[1]) && pts[i][1] + 19 < F.H - F.B - 2;
      if (o.nums !== false && o.tops !== false) s += '<text x="' + pts[i][0] + '" y="' + (dip ? pts[i][1] + 18 : pts[i][1] - 9) + '" text-anchor="middle" font-size="' + (n > 8 ? 10.5 : 13) + '" font-weight="800" fill="' + INK + '">' + (o.pound ? '£' : '') + num(p[1]) + (o.pc ? '%' : '') + '</text>';
      s += xlab(F, i, p[0], n > 6);
    });
    return s + '</svg>';
  }
  /* o.mode: 'share' writes each slice's share of the whole · 'raw' writes the number given with a % sign (the broken survey pie) */
  function pie(o) {
    var W = o.w || 440, H = o.h || 250, v = o.vals, n = v.length, sum = v.reduce(function (a, p) { return a + p[1]; }, 0) || 1, r = Math.min(H / 2 - 14, 118), cx = r + 22, cy = H / 2, a0 = -Math.PI / 2, s = open(W, H, o.alt);
    var row = Math.min(24, (H - 20) / n), ly = cy - row * n / 2 + row / 2;
    v.forEach(function (p, i) {
      var a1 = a0 + p[1] / sum * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0;
      if (p[1] / sum > 0.9999) s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + colour(i, Math.max(n, 3)) + '"/>';
      else s += '<path d="M' + cx + ',' + cy + ' L' + (cx + r * Math.cos(a0)) + ',' + (cy + r * Math.sin(a0)) + ' A' + r + ',' + r + ' 0 ' + big + ' 1 ' + (cx + r * Math.cos(a1)) + ',' + (cy + r * Math.sin(a1)) + ' Z" fill="' + colour(i, Math.max(n, 3)) + '" stroke="#fbf8f1" stroke-width="2"/>';
      var txt = p[0] + (o.mode === 'raw' ? ': ' + p[1] + '%' : o.mode === 'none' ? '' : o.mode === 'num' ? ': ' + num(p[1]) : ': ' + Math.round(p[1] / sum * 100) + '%');
      s += '<rect x="' + (cx + r + 26) + '" y="' + (ly + i * row - 7) + '" width="14" height="14" rx="3" fill="' + colour(i, Math.max(n, 3)) + '"/><text x="' + (cx + r + 48) + '" y="' + (ly + i * row + 5) + '" font-size="' + (n > 8 ? 12 : 14) + '" font-weight="800" fill="' + INK + '">' + esc(txt) + '</text>';
      a0 = a1;
    });
    return s + '</svg>';
  }
  /* Two circles whose WIDTH follows the number: twice the number is drawn twice as wide, which covers four times the space. */
  function circles(o) {
    var W = o.w || 440, H = o.h || 250, v = o.vals, max = Math.max(v[0][1], v[1][1]), R = Math.min(118, (H - 64) / 2), base = H - 46, s = open(W, H, o.alt);
    [0, 1].forEach(function (i) {
      var r = R * v[i][1] / max, cx = i ? W * 0.66 : W * 0.2;
      s += '<circle cx="' + cx + '" cy="' + (base - r) + '" r="' + r + '" fill="' + colour(i, 2) + '"/>';
      s += '<text x="' + cx + '" y="' + (base + 18) + '" text-anchor="middle" font-size="13" font-weight="800" fill="' + INK + '">' + esc(v[i][0]) + '</text><text x="' + cx + '" y="' + (base + 36) + '" text-anchor="middle" font-size="15" font-weight="800" fill="' + INK + '">' + num(v[i][1]) + (o.unit ? ' ' + esc(o.unit) : '') + '</text>';
    });
    return s + '</svg>';
  }
  function draw(kind, o) { return (kind === 2 || kind === 'pie' ? pie : kind === 1 || kind === 'line' ? line : kind === 'circles' ? circles : bars)(o); }
  /* The little pictures on the three rules: shapes only, no words. */
  function mini(kind) {
    var s = '<svg class="ch-mini" viewBox="0 0 120 80" aria-hidden="true">';
    if (kind === 0) s += [[14, 30], [42, 52], [70, 18], [98, 40]].map(function (b) { return '<rect x="' + b[0] + '" y="' + (72 - b[1]) + '" width="18" height="' + b[1] + '" fill="' + BAR + '"/>'; }).join('');
    else if (kind === 1) s += '<polyline fill="none" stroke="' + BAR + '" stroke-width="4" stroke-linejoin="round" points="10,62 38,44 62,50 88,22 112,12"/>';
    else s += '<circle cx="60" cy="40" r="34" fill="' + BAR + '"/><path d="M60,40 L60,6 A34,34 0 0 1 92.3,50.5 Z" fill="' + BAR2 + '"/><path d="M60,40 L92.3,50.5 A34,34 0 0 1 66,73.5 Z" fill="#2a9d6f"/>';
    return s + '<line x1="4" x2="116" y1="74" y2="74" stroke="' + INK + '" stroke-width="' + (kind === 2 ? 0 : 2) + '"/></svg>';
  }
  /* Stretch it: drawn at its true size in pixels, so the pupil really sees the shape change. */
  function stretch(w, h) {
    var v = D.weeks.vals.slice(0, 6), pw = w - SM.l - SM.r, ph = h - SM.t - SM.b, s = '<svg class="ch-stretch" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(D.weeks.title) + '" font-family="Nunito, sans-serif">';
    var y = function (val) { return SM.t + ph * (1 - val / SM.top); }, x = function (i) { return SM.l + pw * i / 5; };
    [0, 100, 200, 300].forEach(function (t) {
      if (ph < 70 && t % 300) return;
      s += '<line x1="' + SM.l + '" x2="' + (w - SM.r) + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="' + GRID + '"/><text x="' + (SM.l - 6) + '" y="' + (y(t) + 4) + '" text-anchor="end" font-size="12" font-weight="700" fill="' + INK + '">' + t + '</text>';
    });
    s += '<line x1="' + SM.l + '" x2="' + SM.l + '" y1="' + SM.t + '" y2="' + (h - SM.b) + '" stroke="' + INK + '" stroke-width="2"/><line x1="' + SM.l + '" x2="' + (w - SM.r) + '" y1="' + (h - SM.b) + '" y2="' + (h - SM.b) + '" stroke="' + INK + '" stroke-width="2"/>';
    s += '<polyline fill="none" stroke="' + BAR + '" stroke-width="3.5" stroke-linejoin="round" points="' + v.map(function (p, i) { return x(i) + ',' + y(p[1]); }).join(' ') + '"/>';
    v.forEach(function (p, i) {
      s += '<circle cx="' + x(i) + '" cy="' + y(p[1]) + '" r="4.5" fill="' + BAR + '"/>';
      if (i === 0 || i === 5 || pw > 300) s += '<text x="' + x(i) + '" y="' + (h - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === 5 ? 'end' : 'middle') + '" font-size="' + (pw < 160 ? 9 : 11) + '" font-weight="800" fill="' + INK + '">' + esc(p[0]) + '</text>';
    });
    return s + '</svg>';
  }

  g.ChartEngine = {
    plan: plan, looks: looks, times: times, answered: answered, judgeCase: judgeCase, falling: falling, lieB: lieB, whichRight: whichRight,
    honestDone: honestDone, honestFaults: honestFaults, report: report, spotCard: spotCard, angle: angle,
    ticks: ticks, num: num, esc: esc, vals: vals, bars: bars, line: line, pie: pie, circles: circles, draw: draw, mini: mini, stretch: stretch,
    STRETCH: { wMin: 130, wMax: 430, hMin: 90, hMax: 260, steep: 55, flat: 15 }
  };
})(typeof window !== 'undefined' ? window : module.exports);
