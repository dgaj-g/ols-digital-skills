/* J1 Lesson 8, Pixel Factory: the lesson's own screens. The shared shell (shell.js) draws the strip, the job line, the help and the end questions.
   Order: hook -> about (the platform's first chunk ends here) -> the machine paints -> she paints -> bits -> the pixel budget (four orders)
          -> the switches and two bets -> the disk (two saves) -> the brief -> three orders -> out -> extras -> end questions.
   Every judgement is made by PixelEngine (engine.js). Every word and number comes from STRINGS (strings.js). The photograph is in pics.js. */
(function () {
  'use strict';
  var S = window.STRINGS, E = window.PixelEngine, D = S.data, X = S.x, P = E.plan(Shell.who), PICS = window.PICS;
  var MAIN = ['run', 'trick', 'budget', 'paints', 'weigh', 'job', 'out'];
  var START = [[2, 4], [0, 0], [4, 4]];                 /* where the two sliders sit when each order opens */
  var sending = false, machine = { at: 0, t: 0 }, beatT = { left: 0 }, drag = { on: false, from: null, moved: false }, lastCell = -1, lastNum = -1, grow = false;

  /* ---------- small builders ---------- */
  function say(t, cls) { return '<p class="say' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function big(t, cls) { return '<p class="big' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function idea(t) { return '<p class="idea new">' + esc(t) + '</p>'; }
  function kick(t) { return '<div class="kicker">' + esc(t) + '</div>'; }
  function lab(t, cls) { return '<p class="lab' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function row(h) { return '<div class="row">' + h + '</div>'; }
  function msg(h) { return '<div id="pxMsg">' + (h || '') + '</div>'; }
  function two(l, r, cls) { return '<div class="px-two' + (cls ? ' ' + cls : '') + '"><div class="px-l">' + l + '</div><div class="px-r">' + r + '</div></div>'; }
  function card(k, lines) { return '<div class="card">' + kick(k) + lines.map(function (l) { return say(l); }).join('') + '</div>'; }
  function setSpot(sel, tag) { var c = Shell.cur(); c.spot = sel; c.spotTag = tag; Shell.spot(); }
  function readOn(b) { return { job: f(S.readOn.job, { b: b }), help: f(S.readOn.help, { b: b }) }; }
  function slider(id, max, val, label, text, off, min, step) {
    return '<div class="px-slide"><div class="px-sl"><span class="lab">' + esc(label) + '</span><span class="px-at" id="' + id + 'At">' + esc(text) + '</span></div><input type="range" id="' + id + '" min="' + (min || 0) + '" max="' + max + '" step="' + (step || 1) + '" value="' + val + '" aria-label="' + esc(label) + '"' + (off ? ' disabled' : '') + '></div>';
  }
  function acrossText(a) { return f(S.acrossAt, { a: a, p: E.num(E.pixels(a)) }); }
  function bitsText(b) { return b === 1 ? S.bitAt : f(S.bitsAt, { b: b, c: b === 24 ? D.manyColours : E.num(E.colours(b)) }); }
  function sizeText(n) { return n >= D.kb ? f(S.kbAt, { n: E.num(n), k: E.num(E.kb(n)) }) : f(S.sizeAt, { n: E.num(n) }); }

  /* ---------- the photograph: any number of squares across, any colour depth, drawn on a canvas ---------- */
  var IMG = {}, CACHE = {};
  function cv(n) { var c = document.createElement('canvas'); c.width = c.height = n; return c; }
  D.bits.forEach(function (b) { var im = new Image(); im.onload = function () { IMG[b] = im; paintPics(); }; im.src = PICS.src[b]; });
  function small(n) {   /* the full-colour photograph at n squares across: each halving averages four pixels into one */
    var key = 's' + n, size = PICS.size, src = IMG[24], c = null, x;
    if (CACHE[key]) return CACHE[key]; if (!src) return null;
    while (size > n) { size = size / 2; c = cv(size); x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(src, 0, 0, size, size); src = c; }
    if (!c) { c = cv(n); c.getContext('2d').drawImage(src, 0, 0); }
    return (CACHE[key] = c);
  }
  function palette(b) {   /* the colours the photograph keeps at this depth */
    var key = 'p' + b, c, x, d, seen = {}, out = [], i, k;
    if (CACHE[key]) return CACHE[key]; if (!IMG[b]) return null;
    c = cv(PICS.size); x = c.getContext('2d'); x.drawImage(IMG[b], 0, 0); d = x.getImageData(0, 0, PICS.size, PICS.size).data;
    for (i = 0; i < d.length; i += 4) { k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; if (!seen[k]) { seen[k] = 1; out.push([d[i], d[i + 1], d[i + 2]]); } }
    return (CACHE[key] = out);
  }
  function photo(n, b) {
    var key = n + '|' + b, s, c, x, im, d, pal, i, j, q, best, bd, dd, r, g, bl;
    if (CACHE[key]) return CACHE[key];
    if (b === 24) return small(n);
    if (n === PICS.size) { if (!IMG[b]) return null; c = cv(n); c.getContext('2d').drawImage(IMG[b], 0, 0); return (CACHE[key] = c); }
    s = small(n); pal = palette(b); if (!s || !pal) return null;
    c = cv(n); x = c.getContext('2d'); x.drawImage(s, 0, 0); im = x.getImageData(0, 0, n, n); d = im.data;
    for (i = 0; i < d.length; i += 4) {
      bd = 1e9; r = d[i]; g = d[i + 1]; bl = d[i + 2];
      for (j = 0; j < pal.length; j++) { q = pal[j]; dd = (r - q[0]) * (r - q[0]) + (g - q[1]) * (g - q[1]) + (bl - q[2]) * (bl - q[2]); if (dd < bd) { bd = dd; best = q; } }
      d[i] = best[0]; d[i + 1] = best[1]; d[i + 2] = best[2];
    }
    x.putImageData(im, 0, 0); return (CACHE[key] = c);
  }
  function paintPics() {
    document.querySelectorAll('canvas.px-pic').forEach(function (c) {
      var n = +c.getAttribute('data-n'), b = +c.getAttribute('data-b'), src = photo(n, b); if (!src) return;
      if (c.width !== n) { c.width = n; c.height = n; }
      c.classList.toggle('px-soft', n >= 160);
      var x = c.getContext('2d'), r = c.getAttribute('data-rows');   /* data-rows = only that many rows are painted yet */
      if (r === null) x.drawImage(src, 0, 0); else { x.clearRect(0, 0, n, n); if (+r > 0) x.drawImage(src, 0, 0, n, +r, 0, 0, n, +r); }
    });
  }
  function pic(n, b, id) { return '<canvas class="px-pic" ' + (id ? 'id="' + id + '" ' : '') + 'data-n="' + n + '" data-b="' + b + '" width="' + n + '" height="' + n + '" role="img" aria-label="' + esc(S.picLab) + '"></canvas>'; }
  new MutationObserver(paintPics).observe($('stage'), { childList: true });

  /* ---------- pictures made of squares: a number sheet, a grid to paint, the key ---------- */
  function sheet(rows, hi) {
    var h = '<div class="px-sheet" style="--n:' + rows[0].length + '">';
    rows.forEach(function (r, y) { h += '<span class="px-rl">' + esc(f(S.rowLab, { r: y + 1 })) + '</span>'; for (var x = 0; x < r.length; x++) h += '<span class="px-d' + (hi !== undefined && y >= hi ? ' px-hi' : '') + '">' + r.charAt(x) + '</span>'; });
    return h + '</div>';
  }
  /* g = one character for each square ('.' = not painted). o.act = the squares are buttons. o.from = the first square she may paint. o.marks = { square: the number it needs }. */
  function grid(g, o) {
    o = o || {}; var side = o.side || 8, key = o.key || D.key, h = '<div class="px-grid' + (o.cls ? ' ' + o.cls : '') + '" id="' + (o.id || 'pxGrid') + '" style="--n:' + side + '">', i, ch, m, can, at;
    for (i = 0; i < g.length; i++) {
      ch = g.charAt(i); m = o.marks && o.marks[i] !== undefined ? o.marks[i] : null; can = o.act && i >= (o.from || 0);
      at = ' class="px-c' + (ch === '.' ? ' px-e' : '') + (m !== null ? ' px-m' : '') + '"' + (ch === '.' ? '' : ' style="background:' + key[+ch] + '"');
      h += can ? '<button' + at + ' data-act="' + o.act + '" data-arg="' + i + '" aria-label="' + esc(f(S.rowLab, { r: Math.floor(i / side) + 1 })) + '">' + (m || '') + '</button>' : '<span' + at + '>' + (m || '') + '</span>';
    }
    return h + '</div>';
  }
  function pair(l, r, cls) { return '<div class="px-pair' + (cls ? ' ' + cls : '') + '"><div>' + lab(S.sheetLab) + l + '</div><div>' + lab(S.picLab) + r + '</div></div>'; }
  function names(n) { return n === 4 ? S.colours : S.colours8; }
  function keyOf(n) { return n === 4 ? D.key : D.key8; }
  function keyList(n) { return lab(S.keyLab) + '<div class="px-key words">' + keyOf(n).slice(0, n).map(function (c, k) { return '<span class="px-k"><i style="background:' + c + '"></i><b>' + k + '</b> ' + esc(names(n)[k]) + '</span>'; }).join('') + '</div>'; }
  function pal(n, cur, off) {
    return lab(S.keyLab) + '<div class="pick px-pal' + (n > 4 ? ' px-pal8' : '') + '" id="pxPal">' + keyOf(n).slice(0, n).map(function (c, k) { return '<button data-act="col" data-arg="' + k + '" class="' + (cur === k ? 'on' : '') + '"' + (off ? ' disabled' : '') + '><i style="background:' + c + '"></i><b>' + k + '</b> ' + esc(names(n)[k]) + '</button>'; }).join('') + '</div>';
  }
  function marksOf(list, rows) { var want = E.flat(rows), m = {}; list.forEach(function (i) { m[i] = want.charAt(i); }); return m; }
  function without(list, i) { return list.filter(function (k) { return k !== i; }); }
  function paintCell(el, key, ch) { if (!el) return; el.style.background = key[+ch]; el.classList.remove('px-e', 'px-m'); el.textContent = ''; }
  function cellSel(i) { return '[data-act="cell"][data-arg="' + i + '"]'; }
  /* the clicks that finish a painting: choose the colour the next wrong square needs, then every square of that colour */
  function paintSteps(rows, g, pc, from) {
    var want = E.flat(rows), w = E.wrongCells(rows, g, from), c; if (!w.length) return [];
    c = +want.charAt(w[0]); if (pc !== c) return ['[data-act="col"][data-arg="' + c + '"]'];
    return w.filter(function (i) { return +want.charAt(i) === c; }).map(cellSel);
  }
  function focusCell() { var i = lastCell; lastCell = -1; return i >= 0 ? '#pxGrid [data-arg="' + i + '"]' : null; }

  /* ---------- a question with a typed number: a hint after one miss, the working after two. Nobody is ever stuck. ---------- */
  function newT() { return { val: '', tries: 0, ok: 0 }; }
  function typedScr(o) {
    var q = o.q, t = o.t, told = !t.ok && t.tries >= 2, fin = t.ok || told, nl = o.nextLab || S.next, T = S.typed, R = readOn(nl);
    var m = t.ok ? say(q.ok, 'new verdict ok') : told ? say(T.told + ' ' + q.work, 'new verdict no') + say(f(T.answer, { a: E.num(q.a) }), 'new') : t.tries ? say(T.no + ' ' + q.how, 'new verdict no') : '';
    var go1 = fin ? btn('next', nl, 0, 1) : '<button data-act="check" data-enter="1"' + (t.val ? ' data-want="1"' : ' disabled') + '>' + esc(S.check) + '</button>';
    var right = (o.kick ? kick(o.kick) : '') + '<h2 class="stem">' + esc(q.q) + '</h2><div class="px-type">' + lab(T.lab) + '<input type="text" id="pxNum" inputmode="numeric" maxlength="7" autocomplete="off" value="' + esc(t.val) + '"' + (fin ? ' disabled' : '') + ' aria-label="' + esc(T.lab) + '"></div>' + msg(m + (fin && o.after ? o.after : '')) + (o.back ? backRow(go1) : row(go1));
    return { chip: o.chip, job: fin ? R.job : T.job, help: fin ? R.help : [T.readQ, q.how, T.doIt], state: (o.pre || '') + (t.ok ? 'k' : told ? 't' : t.tries ? 'n' : ''),
      stage: o.left ? two(o.left, right) : right, spot: fin || t.val ? null : '#pxNum', spotTag: S.tagType, focus: fin ? null : '#pxNum',
      acts: { check: function () { if (E.typedRight(t.val, q.a)) { t.ok = 1; snd('ding'); } else { t.tries++; t.val = ''; snd('thud'); } }, next: o.next, back: back },
      input: function (el) {
        if (el.id !== 'pxNum') return; t.val = el.value.replace(/[^\d,]/g, '').slice(0, 7); if (el.value !== t.val) el.value = t.val;
        var b = document.querySelector('#stage [data-act="check"]'); if (b) { b.disabled = !t.val; b.toggleAttribute('data-want', !!t.val); } setSpot(t.val ? null : '#pxNum', S.tagType); Shell.save();
      },
      auto: function () { return fin ? ['[data-act="next"]'] : E.typed(t.val) === q.a ? ['[data-act="check"]'] : [{ type: '#pxNum', text: String(q.a) }]; } };
  }
  /* the colours each number of bits gives; the last line is hidden until she has found it */
  function ladderTable(upto, shown) {
    var h = '<table class="px-ladder"><tr><th>' + esc(S.paints.chainBits) + '</th><th>' + esc(S.paints.chainCols) + '</th></tr>', b;
    for (b = 1; b <= upto; b++) h += '<tr><td>' + b + '</td><td>' + (b < upto || shown ? E.num(E.colours(b)) : '?') + '</td></tr>';
    return h + '</table>';
  }

  /* ---------- the three games of Parts 2 and 3: what each one remembers ---------- */
  /* the pixel budget: i = the order, a = the size she clicked (-1 = none yet), res = how the last painting ended, first = orders right first go, seen = the sizes whose pixels she has found */
  function openB(b, i) { var r = D.budget[i]; b.i = i; b.a = r.lock ? D.across.indexOf(r.lock) : -1; b.res = ''; b.rows = 0; b.tries = 0; b.ok = 0; b.ph = 0; b.off = {}; b.miss = 0; return b; }
  function newB(i) { return openB({ first: 0, seen: {} }, i); }
  /* the switches: i = the step, sw = the two switches, found = the patterns she has made, pick = her bet, ran = the machine has counted, won = bets won */
  function openP(p, i) { p.i = i; p.sw = [0, 0]; p.found = i === 0 ? { '0': 1 } : i === 1 ? { '00': 1 } : {}; p.pick = -1; p.ran = 0; return p; }
  function newP(i) { return openP({ won: 0 }, i); }
  /* the two tricks: i = the trick, g = her numbers, key = the colour each number means, sel = the key number she is changing, res = how the last check ended */
  function newTr(i) { return { i: i, g: E.flat(D.pics4.toad), key: D.recolour.start.slice(), sel: -1, pk: 0, res: '', n: 0, ok: 0, tries: 0 }; }
  /* which file is bigger: i = the round, pick = her call, won = calls she got right */
  function newW(i) { return { i: i || 0, pick: '', won: 0 }; }
  function openJob(s, n) { s.j = n; s.ja = START[n].slice(); s.jok = 0; s.jr = 0; s.jt = 0; }
  function starsOf(n) { return '<p class="px-stars" role="img" aria-label="' + esc(f(S.job.starsAria, { n: n })) + '">' + [0, 1, 2].map(function (k) { return '<i class="' + (k < n ? 'on' : '') + '">★</i>'; }).join('') + '</p>'; }

  /* a picture that is only part painted: rows = how many rows are on it so far */
  function picRows(n, b, id, rows) { return pic(n, b, id).replace('<canvas ', '<canvas data-rows="' + rows + '" '); }
  /* the machine paints row by row. The button waits (busy) until it stops; then the screen is drawn again with the result. */
  function runPaint(n, rows, tick, end) {
    var at = 0, step = Math.max(1, Math.ceil(n / 40)), fin = function () { clearInterval(machine.t); sending = false; end(); Shell.save(); Shell.render(); };
    sending = true;
    if (Shell.FAST || !rows) { setTimeout(fin, 0); return; }
    machine.t = setInterval(function () {
      var c = $('pxPhoto'); at = Math.min(rows, at + step);
      if (c) { c.setAttribute('data-rows', at); paintPics(); } if (tick) tick(at); snd('tick');
      if (at >= rows) fin();
    }, 45);
  }
  /* the machine counts: the pots or links appear one at a time, then the screen is drawn again with the verdict */
  function runCount(items, gap, end) {
    var at = 0, fin = function () { clearInterval(machine.t); sending = false; end(); Shell.save(); Shell.render(); };
    sending = true;
    if (Shell.FAST) { setTimeout(fin, 0); return; }
    machine.t = setInterval(function () {
      var r = $('pxRack'); if (at >= items.length) { fin(); return; }
      if (r) r.insertAdjacentHTML('beforeend', items[at]); at++; snd('tick');
    }, gap);
  }
  /* the five sizes as price tags: a click buys that size. The pixels a size needs show once she has seen it painted. */
  function tags(b, off) {
    var B = S.budget;
    return lab(B.headAcross) + '<div class="pick px-tags" id="pxTags">' + D.across.map(function (a, i) {
      return '<button data-act="size" data-arg="' + i + '" class="' + (b.a === i ? 'on' : '') + (b.off[i] ? ' px-gone' : '') + '"' + (off || b.off[i] ? ' disabled' : '') + '><b>' + esc(f(B.tag, { a: a })) + '</b><span>' + esc(b.seen[a] ? f(B.price, { p: E.num(E.pixels(a)) }) : B.priceNo) + '</span></button>';
    }).join('') + '</div>';
  }
  function pot(colour, text, cls) { return '<span class="px-pot' + (cls ? ' ' + cls : '') + '"><i' + (colour ? ' style="background:' + colour + '"' : '') + '></i><b>' + esc(text) + '</b></span>'; }
  function link(b) { return '<span class="px-link"><b>' + esc(f(S.paints.link, { b: b })) + '</b>' + E.num(E.colours(b)) + '</span>'; }
  /* ---- Part 2, the pixel budget: two orders where she buys a size, the boss's order, then the customer's ---- */
  function budgetScr() {
    var B = S.budget, b = st.b, r = D.budget[b.i]; if (r.order) return orderScr(); if (r.lock) return bossScr();
    var on = b.a >= 0, a = D.across[on ? b.a : 0], v = on ? E.budgetJudge(r.n, b.a) : null, bi = E.bestAcross(r.n), R = readOn(B.next), m = '', left = function (n, rows) { return f(B.left, { n: E.num(r.n - rows * n) }); };
    if (b.ok) m = say(B.best, 'new verdict ok') + say(f(B.bestSum, { a: a, p: E.num(v.need) }), 'new') + idea([B.idea0, B.idea1][b.i]);
    else if (b.res === 'out') m = say(B.out, 'new verdict no') + (b.tries >= D.tellAfter ? say(f(B.tell, { a: D.across[bi] }), 'new') : say(f(B.outSum, { a: a, p: E.num(v.need), n: E.num(r.n) }), 'new') + (b.tries >= D.hintAfter ? say(f(B.hint, { n: E.num(r.n) }), 'new') : ''));
    else if (b.res === 'fit') m = say(f(B.fit, { n: E.num(v.left) }), 'new verdict ok') + say(B.fitMore, 'new') + row(btn('keep', B.keep, 1));
    return { chip: 2, job: b.ok ? R.job : b.res === 'out' ? B.jobOut : b.res === 'fit' ? B.jobFit : B.job, help: b.ok ? R.help : b.res === 'out' ? B.helpOut : b.res === 'fit' ? B.helpFit : B.help,
      state: 'b' + b.i + (b.ok ? 'k' : b.res === 'out' ? 'n' + Math.min(b.tries, D.tellAfter) : b.res === 'fit' ? 'f' : '') + (sending ? 'w' : ''),
      stage: two(picRows(a, 24, 'pxPhoto', b.rows) + '<p class="px-size" id="pxPix">' + esc(b.res === 'out' ? f(B.rows, { r: v.rows, a: a }) : left(a, b.rows)) + '</p>',
        kick(f(B.count, { i: b.i + 1 })) + say(f(B.has, { n: E.num(r.n) })) + say(B.pick) + tags(b, b.ok || sending) + msg(sending ? lab(B.painting) : m) +
          (b.ok ? row(btn('next', B.next, 0, 1)) : ''), 'px-job'),
      acts: {
        size: function (arg) {
          var i = +arg, n = D.across[i], w = E.budgetJudge(r.n, i); b.a = i; b.res = ''; b.rows = 0;
          runPaint(n, w.rows, function (rows) { var z = $('pxPix'); if (z) z.textContent = left(n, rows); }, function () {
            b.rows = w.rows; b.seen[n] = 1;
            if (!w.whole) { b.res = 'out'; b.tries++; b.miss = 1; b.off[i] = 1; snd('thud'); }
            else if (w.best) { b.res = 'best'; b.ok = 1; if (!b.miss) b.first++; snd('fanfare'); }
            else { b.res = 'fit'; b.miss = 1; snd('ding'); }
          });
        },
        keep: function () { openB(b, b.i + 1); }, next: function () { openB(b, b.i + 1); } },
      auto: function () { return b.ok ? ['[data-act="next"]'] : ['#pxTags [data-arg="' + bi + '"]']; } };
  }
  /* the boss doubles the squares across and orders twice the pixels: the machine stops half way, and she works out why */
  function bossScr() {
    var B = S.budget, G = B.boss, b = st.b, r = D.budget[b.i], a = r.lock, half = E.rowsPainted(r.n, a), t = st.t.boss, fin = t.ok || t.tries >= 2;
    if (b.ph) return typedScr({ chip: 2, kick: G.half, q: G, t: t, pre: 'b' + b.i, left: (fin ? pic(a, 24) : picRows(a, 24, null, half) + lab(G.cap, 'px-cap')), after: idea(G.idea), nextLab: B.next,
      next: function () { if (t.ok && !t.tries) b.first++; b.seen[a] = 1; openB(b, b.i + 1); } });
    return { chip: 2, job: G.job, help: G.help, state: 'b' + b.i + (sending ? 'w' : ''),
      stage: two(picRows(a, 24, 'pxPhoto', 0) + '<p class="px-size" id="pxPix">' + esc(f(B.left, { n: E.num(r.n) })) + '</p>',
        kick(f(B.count, { i: b.i + 1 })) + G.say.map(function (l) { return say(l); }).join('') + tags(b, 1) + msg('') +
          row(btn('paint', sending ? B.painting : B.paint, 0, 1, null, sending)), 'px-job'),
      acts: { paint: function () { runPaint(a, half, function (rows) { var z = $('pxPix'); if (z) z.textContent = f(B.left, { n: E.num(r.n - rows * a) }); }, function () { b.ph = 1; snd('thud'); }); } },
      auto: function () { return ['[data-act="paint"]']; } };
  }
  /* the last order: she orders the pixels for the full photograph. A short order stops the machine; too many are wasted. */
  function orderScr() {
    var B = S.budget, O = B.order, b = st.b, r = D.budget[b.i], n = r.order, right = E.pixels(n), R = readOn(S.next), m = '', v = b.pick ? E.orderJudge(n, b.pick) : null;
    if (b.ok) m = say(O.ok, 'new verdict ok') + idea(O.idea) + lab(f(O.score, { n: b.first }));
    else if (b.res === 'short') m = say(f(O.short, { r: v.rows }), 'new verdict no') + (b.tries >= D.hintAfter ? say(O.hint, 'new') : '');
    else if (b.res === 'waste') m = say(f(O.waste, { n: E.num(v.left) }), 'new verdict no') + (b.tries >= D.hintAfter ? say(O.hint, 'new') : '');
    return { chip: 2, job: b.ok ? R.job : b.tries ? O.jobBad : O.job, help: b.ok ? R.help : O.help, state: 'b' + b.i + (b.ok ? 'k' : 'n' + b.tries) + (sending ? 'w' : ''),
      stage: two(picRows(n, 24, 'pxPhoto', b.rows) + '<p class="px-size" id="pxPix">' + (b.pick ? esc(f(B.left, { n: E.num(b.pick - b.rows * n) })) : '') + '</p>',
        kick(f(B.count, { i: b.i + 1 })) + O.say.map(function (l) { return say(l); }).join('') +
          '<div class="pick" id="pxOrder">' + r.opts.map(function (o) { return '<button data-act="order" data-arg="' + o + '" class="' + (b.pick === o ? 'on' : '') + '"' + (b.ok || b.off[o] ? ' disabled' : '') + '>' + esc(f(O.opt, { n: E.num(o) })) + '</button>'; }).join('') + '</div>' +
          msg(m) + (b.ok ? row(btn('next', S.next, 0, 1)) : ''), 'px-job'),
      acts: {
        order: function (arg) {
          var pick = +arg, w = E.orderJudge(n, pick); b.pick = pick; b.rows = 0; b.res = '';
          runPaint(n, w.rows, function (rows) { var z = $('pxPix'); if (z) z.textContent = f(B.left, { n: E.num(pick - rows * n) }); }, function () {
            b.rows = w.rows; b.seen[n] = 1;
            if (w.ok) { b.ok = 1; if (!b.miss) b.first++; snd('fanfare'); } else { b.off[pick] = 1; b.miss = 1; b.tries++; b.res = w.whole ? 'waste' : 'short'; snd('thud'); }
          });
        },
        next: function () { st.p = newP(0); go('paints'); } },
      auto: function () { return b.ok ? ['[data-act="next"]'] : ['[data-act="order"][data-arg="' + right + '"]']; } };
  }

  /* ---- Part 3, the switches: find every pattern, then bet on how many colours the next switch unlocks ---- */
  function switchScr() {
    var P = S.paints, p = st.p, bits = p.i + 1, T = p.i ? P.two : P.one, pats = E.patterns(bits), key = bits === 1 ? [D.key8[0], D.key8[1]] : D.key, rows = bits === 1 ? D.pics1.face : D.pics4.toad;
    var n = pats.filter(function (q) { return p.found[q]; }).length, done = n === pats.length, now = p.sw.slice(0, bits).join(''), R = readOn(T.next);
    var g = E.flat(rows).split('').map(function (ch) { return p.found[pats[+ch]] ? ch : '.'; }).join('');
    var sws = '<div class="px-sws" id="pxSws" data-group="1">' + p.sw.slice(0, bits).map(function (v, i) { return '<button class="px-sw' + (v ? ' on' : '') + '" data-act="sw" data-arg="' + i + '" aria-label="' + esc(f(P.swLab, { i: i + 1 })) + '">' + v + '</button>'; }).join('') + '</div>';
    var rack = '<div class="px-rack" id="pxRack">' + pats.map(function (q, i) { return p.found[q] ? pot(key[i], q, q === now ? 'px-now' : '') : pot('', '?', 'px-no'); }).join('') + '</div>';
    return { chip: 3, job: done ? R.job : T.job, help: done ? R.help : P.help, state: 'p' + p.i + '-' + n,
      stage: two(grid(g, { key: key, cls: 'px-sm' }), kick(f(P.count, { n: n, of: pats.length })) + T.say.map(function (l) { return say(l); }).join('') + lab(P.labSw) + sws + rack + msg(done ? say(T.ok, 'new verdict ok') : '') + (done ? row(btn('next', T.next, 0, 1)) : '')),
      spot: done ? null : '#pxSws', spotTag: S.tagPress,
      acts: {
        sw: function (arg) {
          var i = +arg, q; p.sw[i] = p.sw[i] ? 0 : 1; q = p.sw.slice(0, bits).join('');
          if (!p.found[q]) { p.found[q] = 1; snd(n + 1 === pats.length ? 'fanfare' : 'ding'); } else snd(p.sw[i] ? 'on' : 'off');
        },
        next: function () { openP(p, p.i + 1); } },
      auto: function () {
        if (done) return ['[data-act="next"]'];
        var want = pats.filter(function (q) { return !p.found[q]; })[0], i = 0; while (want.charAt(i) === String(p.sw[i])) i++;
        return ['[data-act="sw"][data-arg="' + i + '"]'];
      } };
  }
  function betScr() {
    var P = S.paints, p = st.p, Q = p.i === 2 ? P.bet3 : P.bet8, R = readOn(S.next), won = p.pick === Q.a, m = '';
    var items = Q.bits === 3 ? E.patterns(3).map(function (q, i) { return pot(D.key8[i], q); }) : [5, 6, 7, 8].map(link);
    if (p.ran) m = say(won ? f(P.won, { b: Q.bits, a: E.num(Q.a) }) : f(P.lost, { n: E.num(p.pick), a: E.num(Q.a) }), 'new verdict ' + (won ? 'ok' : 'no')) + say(Q.after, 'new');
    return { chip: 3, job: p.ran ? R.job : P.jobBet, help: p.ran ? R.help : P.helpBet, state: 'p' + p.i + (p.ran ? 'k' : '') + (sending ? 'w' : ''),
      stage: two(ladderTable(Q.bits === 3 ? 3 : 4, Q.bits !== 3 || p.ran), '<h2 class="stem">' + esc(Q.q) + '</h2>' +
        '<div class="pick" id="pxBet">' + Q.opts.map(function (o) { return '<button data-act="bet" data-arg="' + o + '" class="' + (p.pick === o ? 'on' : '') + '"' + (p.pick >= 0 ? ' disabled' : '') + '>' + esc(f(P.optAt, { n: E.num(o) })) + '</button>'; }).join('') + '</div>' +
        '<div class="px-rack' + (Q.bits === 3 ? '' : ' px-chain') + '" id="pxRack">' + (p.ran ? items.join('') : '') + '</div>' + msg(m) + (p.ran ? row(btn('next', S.next, 0, 1)) : '')),
      acts: {
        bet: function (arg) { p.pick = +arg; runCount(items, Q.bits === 3 ? 140 : 350, function () { p.ran = 1; if (p.pick === Q.a) { p.won++; snd('fanfare'); } else snd('thud'); }); },
        next: function () { openP(p, p.i + 1); } },
      auto: function () { return p.ran ? ['[data-act="next"]'] : ['[data-act="bet"][data-arg="' + Q.a + '"]']; } };
  }
  function allScr() {
    var P = S.paints, A = P.all, p = st.p, R = readOn(S.next);
    return { chip: 3, job: p.ran ? R.job : A.job, help: p.ran ? R.help : A.help, state: 'p' + p.i + (p.ran ? 'k' : ''),
      stage: two(pic(D.full, p.ran ? 24 : 8), A.say.map(function (l) { return say(l); }).join('') + msg(p.ran ? big(A.big, 'new') + idea(A.idea) + lab(f(A.score, { n: p.won })) : '') + row(p.ran ? btn('next', S.next, 0, 1) : btn('all', A.go, 0, 1))),
      acts: { all: function () { p.ran = 1; snd('fanfare'); }, next: function () { st.w = newW(0); go('weigh'); } },
      auto: function () { return [p.ran ? '[data-act="next"]' : '[data-act="all"]']; } };
  }

  /* ---- Part 1, trick 1: change numbers on the sheet until one eye is shut ---- */
  function sheetEdit(g, rows, bad) {
    var want = E.flat(rows), h = '<div class="px-sheet px-edit" id="pxSheet" data-group="1" style="--n:8">', i;
    for (i = 0; i < 64; i++) {
      if (i % 8 === 0) h += '<span class="px-rl">' + esc(f(S.rowLab, { r: i / 8 + 1 })) + '</span>';
      h += '<button class="px-d' + (g.charAt(i) !== want.charAt(i) ? ' px-hi' : '') + (bad.indexOf(i) >= 0 ? ' px-bad' : '') + '" data-act="num" data-arg="' + i + '">' + g.charAt(i) + '</button>';
    }
    return h + '</div>';
  }
  function sheetShow(g, rows) {
    var want = E.flat(rows), h = '<div class="px-sheet" style="--n:8">', i;
    for (i = 0; i < 64; i++) { if (i % 8 === 0) h += '<span class="px-rl">' + esc(f(S.rowLab, { r: i / 8 + 1 })) + '</span>'; h += '<span class="px-d' + (g.charAt(i) !== want.charAt(i) ? ' px-hi' : '') + '">' + g.charAt(i) + '</span>'; }
    return h + '</div>';
  }
  function winkSteps(rows, g) {   /* the clicks that shut the first eye and put every other number back */
    var want = E.winkGrid(rows, 0), out = [], i, k;
    for (i = 0; i < 64; i++) for (k = (+want.charAt(i) - +g.charAt(i) + 4) % 4; k > 0; k--) out.push('#pxSheet [data-arg="' + i + '"]');
    return out;
  }
  function winkScr() {
    var T = S.trick, W = T.wink, t = st.tr, rows = D.pics4.toad, v = E.winkJudge(rows, t.g), R = readOn(W.next), bad = t.res === 'other' ? v.other : [], m = '', todo = winkSteps(rows, t.g), fo = lastNum;
    lastNum = -1;
    if (t.ok) return { chip: 1, job: R.job, help: R.help, state: 't0k',
      stage: two(pair(sheetShow(t.g, rows), grid(t.g)), kick(f(T.count, { i: 1 })) + big(W.big, 'new') + say(W.ok, 'new') + row(btn('next', W.next, 0, 1))),
      acts: { next: function () { st.tr = newTr(1); } }, auto: function () { return ['[data-act="next"]']; } };
    if (t.res === 'other') m = say(bad.length === 1 ? W.other1 : f(W.other, { n: bad.length }), 'new verdict no');
    else if (t.res) m = say({ both: W.both, two: W.two, half: W.half, col: W.col }[t.res], 'new verdict no') + say(t.tries >= D.tellAfter ? W.tell : t.tries >= D.hintAfter ? W.hint : { both: W.bothSay, two: W.twoSay, half: W.halfSay, col: W.colSay }[t.res], 'new');
    return { chip: 1, job: t.res === 'other' ? W.jobOther : v.changed ? W.jobTry : W.job, help: t.res === 'other' ? W.helpOther : W.help, state: 't0' + t.res + (t.res ? Math.min(t.tries, D.tellAfter) : '') + (v.changed ? 'c' : ''),
      stage: two(pair(sheetEdit(t.g, rows, bad), grid(t.g, { marks: marksOf(bad, rows) })),
        kick(f(T.count, { i: 1 })) + say(W.say[0]) + (m ? '' : say(W.say[1])) + keyList(4) + msg(m) + row(btn('check', S.check, 0, v.ok, null, !v.changed) + btn('reset', T.reset, 1, 0, null, !v.changed))),
      spot: v.ok ? null : t.res === 'other' ? '[data-act="reset"]' : todo[0], spotTag: t.res === 'other' ? S.tagPress : T.tagNum, focus: fo >= 0 ? '#pxSheet [data-arg="' + fo + '"]' : null,
      acts: {
        num: function (i) { i = +i; t.g = E.setAt(t.g, i, String((+t.g.charAt(i) + 1) % 4)); lastNum = i; if (t.res !== 'other' || !E.winkJudge(rows, t.g).other.length) t.res = ''; snd('tick'); },
        reset: function () { t.g = E.flat(rows); t.res = ''; snd('toggle'); },
        check: function () {
          var w = E.winkJudge(rows, t.g), cells = w.ok ? D.wink.eyes[w.eye] : [], want = E.flat(rows);
          if (!w.ok) { t.res = w.res; t.tries++; snd('thud'); return; }
          t.res = ''; t.ok = 1; snd('fanfare');
          if (!Shell.FAST) [1, 0, 1, 0].forEach(function (open, k) {   /* the eye opens and shuts twice: a wink */
            setTimeout(function () { var el = $('pxGrid'); if (!el || st.scr !== 'trick' || st.tr.i !== 0) return; cells.forEach(function (c) { paintCell(el.children[c], D.key, open ? want.charAt(c) : D.wink.skin); }); }, 350 * (k + 1));
          });
        } },
      auto: function () { return todo.length ? todo : ['[data-act="check"]']; } };
  }
  /* ---- Part 1, trick 2: the numbers stay; she changes what colour a number means ---- */
  function keyScr() {
    var T = S.trick, K = T.key, t = st.tr, rows = D.pics4.toad, R = D.recolour, cols = R.cols, key = t.key.map(function (k) { return cols[k]; }), N = readOn(S.next), v = E.keyJudge(rows, t.key), m = '';
    if (t.ok) m = big(f(K.big, { c: K.names[t.key[R.skin]].toLowerCase() }), 'new') + say(f(K.ok, { n: t.n }), 'new') + idea(K.idea);
    else if (t.res) m = say({ still: K.still, gone: K.gone, clash: K.clash }[t.res], 'new verdict no') + say({ still: K.stillSay, gone: K.goneSay, clash: K.clashSay }[t.res], 'new');
    var keyRow = lab(K.labKey) + '<div class="pick px-pal px-keyrow" id="pxKey">' + t.key.map(function (c, k) { return '<button data-act="knum" data-arg="' + k + '" class="' + (t.sel === k ? 'on' : '') + '"' + (t.ok ? ' disabled' : '') + '><i style="background:' + cols[c] + '"></i><b>' + k + '</b> ' + esc(K.names[c]) + '</button>'; }).join('') + '</div>';
    var colRow = lab(t.sel < 0 ? K.labCols0 : f(K.labCols, { k: t.sel })) + '<div class="pick px-c8" id="pxCols">' + cols.map(function (c, j) { return '<button data-act="kcol" data-arg="' + j + '" class="' + (t.sel >= 0 && t.key[t.sel] === j ? 'on' : '') + '" style="background:' + c + '" aria-label="' + esc(K.names[j]) + '"' + (t.sel < 0 || t.ok ? ' disabled' : '') + '></button>'; }).join('') + '</div>';
    var pick = t.sel >= 0 && !t.pk;
    return { chip: 1, job: t.ok ? N.job : pick ? f(K.job1, { k: t.sel }) : t.sel >= 0 ? K.jobTry : K.job0, help: t.ok ? N.help : pick ? K.help1 : t.sel >= 0 ? K.helpTry : K.help0,
      state: 't1' + (t.ok ? 'k' : t.res + t.sel + (t.pk ? 'p' : '')),
      stage: two(pair(sheet(rows), grid(E.flat(rows), { key: key })),
        kick(f(T.count, { i: 2 })) + (t.ok ? '' : say(K.say[0]) + (m ? '' : say(K.say[1]))) + (t.ok ? '' : keyRow + colRow) + msg(m) + row(t.ok ? btn('next', S.next, 0, 1) : btn('check', S.check, 0, v.ok && !pick, null, !v.res))),
      spot: t.ok || (v.ok && !pick) ? null : pick ? '#pxCols' : t.sel >= 0 && v.res ? null : '#pxKey [data-arg="' + R.skin + '"]', spotTag: pick ? S.tagChoose : S.tagPress,
      acts: {
        knum: function (k) { t.sel = +k; t.pk = 0; t.res = ''; snd('toggle'); },
        kcol: function (j) { if (t.sel < 0) return; t.key[t.sel] = +j; t.pk = 1; t.res = ''; snd('tick'); },
        check: function () { var w = E.keyJudge(rows, t.key); if (w.ok) { t.ok = 1; t.n = w.n; t.res = ''; t.sel = -1; snd('fanfare'); } else { t.res = w.res; t.tries++; t.sel = -1; t.pk = 0; snd(w.res === 'still' ? 'thud' : 'clunk'); } },
        next: function () { go('budget'); } },
      auto: function () {
        if (t.ok) return ['[data-act="next"]'];
        if (v.ok) return ['[data-act="check"]'];
        return ['#pxKey [data-arg="' + R.skin + '"]', '#pxCols [data-arg="6"]', '[data-act="check"]'];
      } };
  }

  /* ---- Part 3, which file is bigger: she calls it, then the machine weighs both ---- */
  function weighScr() {
    var W = S.weigh, w = st.w, last = w.i >= D.weigh.length - 1, nl = last ? S.next : W.next, R = readOn(w.i >= D.weigh.length ? S.next : nl);
    if (w.i >= D.weigh.length) return { chip: 3, job: R.job, help: R.help, state: 'wend',
      stage: two(pic(D.full, 24) + '<p class="px-size">' + esc(sizeText(E.bytes(D.full, 24))) + '</p>', kick(f(W.score, { n: w.won })) + idea(W.end.idea) + say(f(W.end.sum, { p: E.num(E.pixels(D.full)), b: 24, n: E.num(E.bytes(D.full, 24)) }), 'new') + say(W.end.say, 'new') + row(btn('next', S.next, 0, 1))),
      acts: { next: function () { openJob(st, 0); go('job'); } }, auto: function () { return ['[data-act="next"]']; } };
    var r = D.weigh[w.i], flip = P.flips[w.i], sides = flip ? [r.r, r.l] : [r.l, r.r], size = sides.map(function (x) { return E.bytes(x[0], x[1]); }), max = Math.max(size[0], size[1]);
    var ans = size[0] > size[1] ? 'l' : size[1] > size[0] ? 'r' : 's', caps = [W.capA, W.capB], done = w.pick !== '', won = done && E.weighJudge(w.i, w.pick, flip), g = grow;
    var cards = '<div class="px-weigh">' + sides.map(function (x, k) {
      return '<div class="px-wc' + (done && size[k] === max && ans !== 's' ? ' px-top' : '') + '">' + lab(caps[k], 'px-wn') + pic(x[0], x[1]) + lab(f(W.picAt, { a: x[0], b: x[1] }), 'px-cap') +
        (done ? lab(f(W.sum, { p: E.num(E.pixels(x[0])), b: x[1] }), 'px-cap') + '<div class="px-bar"><i data-w="' + Math.round(100 * size[k] / max) + '" style="width:' + (g ? 0 : Math.round(100 * size[k] / max)) + '%"></i></div><p class="px-bytes">' + esc(f(W.bytes, { n: E.num(size[k]) })) + '</p>' : '') + '</div>';
    }).join('') + '</div>';
    var opts = '<div class="pick" id="pxWeigh">' + [['l', W.capA], ['s', W.same], ['r', W.capB]].map(function (o) { return '<button data-act="pick" data-arg="' + o[0] + '" class="' + (w.pick === o[0] ? 'on' : '') + '"' + (done ? ' disabled' : '') + '>' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    var m = done ? say((won ? W.won : W.lost) + ' ' + (ans === 's' ? W.isSame : f(W.bigger, { x: caps[ans === 'l' ? 0 : 1] })), 'new verdict ' + (won ? 'ok' : 'no')) + say(W.after[w.i], 'new') : '';
    return { chip: 3, job: done ? R.job : W.job, help: done ? R.help : W.help, state: 'w' + w.i + w.pick,
      stage: two(cards, kick(f(W.count, { i: w.i + 1 })) + big(W.q) + (w.i === 0 && !done ? say(W.intro) : '') + opts + msg(m) + (done ? row(btn('next', nl, 0, 1)) : ''), 'px-wtwo'),
      spot: done ? null : '#pxWeigh', spotTag: S.tagChoose,
      acts: {
        pick: function (a) {
          if (w.pick) return; w.pick = a; var ok = E.weighJudge(w.i, a, flip); if (ok) w.won++; snd(ok ? 'ding' : 'thud');
          if (Shell.FAST) return; grow = true;
          setTimeout(function () { grow = false; document.querySelectorAll('.px-bar i').forEach(function (el) { el.style.width = el.getAttribute('data-w') + '%'; }); }, 60);
        },
        next: function () { w.i++; w.pick = ''; } },
      auto: function () { return [done ? '[data-act="next"]' : '[data-act="pick"][data-arg="' + ans + '"]']; } };
  }

  /* ---------- the main lesson ---------- */
  var SCREENS = {
    hook: function () {
      var H = S.hook, a = D.hook[st.hk], max = st.hk >= D.hook.length - 1, R = readOn(S.next), credit = '<p class="px-credit">' + esc(H.credit) + '</p>';
      if (st.hok) return { chip: 0, job: R.job, help: R.help, state: 'k',
        stage: two(pic(a, 24, 'pxPhoto') + credit, big(f(H.big, { p: E.num(E.pixels(a)) }), 'new') + say(f(H.sum, { a: a, p: E.num(E.pixels(a)) }), 'new') + say(f(H.say1, { full: E.num(E.pixels(D.full)) }), 'new') + row(btn('next', S.next, 0, 1))),
        acts: { next: function () { go('about'); } }, auto: function () { return ['[data-act="next"]']; } };
      return { chip: 0, job: max ? H.jobMax : H.job0, help: max ? H.helpMax : H.help0, state: 'h' + st.hk + (st.hm ? 'n' : ''),
        stage: two(pic(a, 24, 'pxPhoto'), say(f(H.say0, { a: a })) + row('<button id="pxSharp" data-act="sharp"' + (max ? ' disabled' : '') + '>' + esc(H.sharper) + '</button>') + lab(H.ask) +
          '<div class="pick px-names" id="pxNames">' + P.names.map(function (k) { return '<button data-act="name" data-arg="' + k + '"' + (st.hb[k] ? ' disabled' : '') + '>' + esc(H.names[k]) + '</button>'; }).join('') + '</div>' + msg(st.hm ? say(max ? H.noMax : H.no, 'new verdict no') : '')),
        spot: max ? '#pxNames' : '#pxSharp', spotTag: max ? S.tagChoose : S.tagPress,
        acts: { sharp: function () { if (!max) { st.hk++; st.hm = 0; snd('tick'); } },
          name: function (k) { if (+k === 0) { st.hok = 1; st.hm = 0; snd('fanfare'); } else { st.hb[+k] = 1; st.hm = 1; snd('thud'); } } },
        auto: function () { return st.hk < 2 ? ['#pxSharp'] : ['[data-act="name"][data-arg="0"]']; } };
    },
    about: function () {
      var A = S.about;
      return { chip: 0, job: A.job, help: A.help, stage: card(A.kicker, A.lines) + row(btn('go', S.start, 0, 1)),
        acts: { go: function () { go('run'); Shell.firstDone(); } }, auto: function () { return ['[data-act="go"]']; } };
    },
    run: function () {
      var R = S.run, rows = D.pics4.toad, done = st.run, O = readOn(R.nextLab);
      var g = done ? E.flat(rows) : sending ? E.flat(rows).slice(0, machine.at) + E.blank(64 - machine.at) : E.blank(64);
      return { chip: 1, job: done ? O.job : R.job0, help: done ? O.help : R.help0, state: done ? 'k' : sending ? 'w' : '',
        stage: two(pair(sheet(rows), grid(g)), say(done ? R.say1 : R.say0, done ? 'new' : '') + keyList(4) + row(done ? btn('next', R.nextLab, 0, 1) : btn('go', sending ? R.busy : R.go, 0, 1, null, sending))),
        acts: { go: function () {
            sending = true; machine.at = 0;
            var end = function () { clearInterval(machine.t); sending = false; st.run = 1; snd('ding'); Shell.save(); Shell.render(); };
            if (Shell.FAST) { setTimeout(end, 0); return; }
            machine.t = setInterval(function () {
              var el = $('pxGrid'); if (el && st.scr === 'run') paintCell(el.children[machine.at], D.key, E.flat(rows).charAt(machine.at));
              machine.at++; if (machine.at % 8 === 0) snd('tick'); if (machine.at >= 64) end();
            }, 45);
          }, next: function () { st.tr = newTr(0); go('trick'); } },
        auto: function () { return [done ? '[data-act="next"]' : '[data-act="go"]']; } };
    },
    trick: function () { return st.tr.i ? keyScr() : winkScr(); },
    budget: budgetScr,
    paints: function () {
      var p = st.p, t = st.t.four, fin = t.ok || t.tries >= 2;
      if (p.i < 2) return switchScr();
      if (p.i === 3) return typedScr({ chip: 3, q: S.paints.four, t: t, pre: 'p3', left: ladderTable(4, fin), next: function () { openP(p, 4); } });
      return p.i === 5 ? allScr() : betScr();
    },
    weigh: weighScr,
    job: function () {
      var J = S.job, it = J.list[st.j], Q = D.jobs[st.j], lim = Q.max, v = E.judgeJob(st.j, st.ja[0], st.ja[1]), nl = st.j < 2 ? J.nextOrder : J.lastOrder, R = readOn(nl), ans = E.jobAnswer(st.j), m = '';
      var jb = bitsText;
      var wayAt = function () { var k = -1; E.jobWays(st.j).forEach(function (w, i) { if (w[0] === st.ja[0] && w[1] === st.ja[1]) k = i; }); return k; };
      if (st.jok) m = say(J.sent, 'new verdict ok') + say(Q.best ? it.oks[st.j3] : it.ok, 'new') + starsOf(st.stars[st.j]) + (st.j ? '' : lab(J.starsWhy));
      else if (st.jr) m = say(J.back, 'new verdict no') + (st.jt >= D.tellAfter ? say(f(J.tell, { a: ans.across, b: ans.bits }), 'new') : st.jt >= D.hintAfter && !Q.best ? say(f(J.hint, { a: Q.minAcross, b: Q.minBits }), 'new') :
        ['blur', 'flat', 'big', 'beaten'].map(function (k) { return v[k] ? say(it[k], 'new') : ''; }).join('') + (Q.best && st.jt >= D.hintAfter ? say(v.big ? J.hintBig : J.hintBest, 'new') : ''));
      return { chip: 4, job: st.jok ? R.job : st.jr ? J.jobBad : J.job0, help: st.jok ? R.help : it.help, state: st.j + (st.jok ? 'k' : st.jr ? 'n' + Math.min(st.jt, D.tellAfter) : '') + (sending ? 'w' : ''),
        stage: two(pic(v.across, v.bits, 'pxPhoto') + '<p class="px-size' + (v.big ? ' px-over' : '') + '" id="pxSize">' + esc(sizeText(v.bytes)) + '</p>' + lab(f(J.limit, { n: E.num(lim) }), 'px-lim'),
          kick(f(J.count, { i: st.j + 1 })) + '<h2 class="px-name">' + esc(it.name) + '</h2>' + '<p class="px-needs"><b>' + esc(J.needs) + ':</b> ' + it.needs.map(esc).join(' ') + '</p>' +
            '<div id="pxSliders" data-group="1">' + slider('pxA', D.across.length - 1, st.ja[0], J.labAcross, acrossText(v.across), st.jok) + slider('pxB', D.bits.length - 1, st.ja[1], J.labBits, jb(v.bits), st.jok) + '</div>' + msg(m) +
            row(st.jok ? btn('next', nl, 0, 1) : btn('send', sending ? J.sending : J.send, 0, 1, null, sending)), 'px-job'),
        spot: st.jok || v.ok ? null : '#pxSliders', spotTag: S.tagDrag,
        acts: { send: function () {
            sending = true; st.sends++;
            setTimeout(function () {
              sending = false;
              if (E.judgeJob(st.j, st.ja[0], st.ja[1]).ok) { st.jok = 1; st.jr = 0; st.stars[st.j] = E.stars(st.jt); if (Q.best) st.j3 = wayAt(); snd('fanfare'); } else { st.jt++; st.jr = 1; snd('clunk'); }
              Shell.save(); Shell.render();
            }, Shell.FAST ? 0 : 700);
          },
          next: function () { if (st.j >= 2) { go('out'); return; } openJob(st, st.j + 1); } },
        input: function (t) {
          if (t.id !== 'pxA' && t.id !== 'pxB') return; st.ja[t.id === 'pxA' ? 0 : 1] = +t.value; st.jr = 0;
          var w = E.judgeJob(st.j, st.ja[0], st.ja[1]), c = $('pxPhoto'), z = $('pxSize'); c.setAttribute('data-n', w.across); c.setAttribute('data-b', w.bits); paintPics();
          $('pxAAt').textContent = acrossText(w.across); $('pxBAt').textContent = jb(w.bits); z.textContent = sizeText(w.bytes); z.classList.toggle('px-over', w.big); $('pxMsg').innerHTML = '';
        },
        auto: function () {
          if (st.jok) return ['[data-act="next"]'];
          return st.ja[0] !== ans.ai ? [{ slide: '#pxA', to: ans.ai }] : st.ja[1] !== ans.bi ? [{ slide: '#pxB', to: ans.bi }] : ['[data-act="send"]'];
        } };
    },
    out: function () {
      var O = S.out, caps = S.job.list[2].caps, n = st.stars[0] + st.stars[1] + st.stars[2], mine = st.j3;
      var three = '<div class="px-three">' + E.jobWays(2).map(function (w, k) {
        return '<div class="px-tc' + (k === mine ? ' px-mine' : '') + '">' + pic(D.across[w[0]], D.bits[w[1]]) + lab(caps[k], 'px-cap') + (k === mine ? '<b class="px-yours">' + esc(O.yours) + '</b>' : '') + '</div>'; }).join('') + '</div>';
      return { chip: 4, job: O.job, help: O.help, stage: big(O.big) + (mine < 0 ? '' : say(n >= 9 ? O.sayBest : f(O.say, { n: n }))) + three + lab(mine < 0 ? O.labThree0 : O.labThree) + row(btn('more', O.go, 0, 1)),
        acts: { more: function () { go('x-menu'); } }, auto: function () { return ['[data-act="more"]']; } };
    }
  };

  /* ---------- more to try ---------- */
  function xs(id, base) { if (!st.x[id]) st.x[id] = base; return st.x[id]; }
  function backRow(more) { return row((more || '') + btn('back', X.back, 1)); }
  function back() { go('x-menu'); }
  function newQ() { return { i: 0, pick: -1, right: 0 }; }
  function endScr(text, again, extra) {
    return { chip: 5, job: X.jobEnd, help: X.helpEnd, state: 'end', stage: big(text) + (extra || '') + backRow(btn('again', X.again, 0, 1)), acts: { again: again, back: back }, auto: function () { return []; } };
  }
  function withBack(o) { o.stage += backRow(); o.acts.back = back; return o; }
  function newBeat(o) { return { ph: 0, g: E.blank(64), pc: -1, best: o ? o.best : -1, r: o ? o.r : 0, last: 0, secs: 0, n: o ? o.n : 0 }; }
  function newSecret(n) { return { i: 0, g: zeros(64), pm: [], ok: 0, n: n || 0 }; }
  function newMix(n) { return { i: 0, v: [102, 102, 102], res: null, ok: 0, n: n || 0 }; }
  function newGolf(n) { return { i: 0, w: 0, a: [2, 2], first: null, said: '', ok: 0, n: n || 0 }; }
  function newFix(n) { return { i: 0, miss: 0, found: 0, said: '', ok: 0, n: n || 0 }; }
  function newRungs(n) { return { b: D.rungs.from, off: {}, said: 0, n: n || 0 }; }
  function newZoom(n) { return { ph: 0, z: D.zoom.min, seen: 0, q: newQ(), n: n || 0 }; }
  function newSums(n) { return { i: 0, t: newT(), n: n || 0 }; }
  function zeros(n) { var s = ''; while (s.length < n) s += '0'; return s; }
  function tileNote(id) { var x = st.x[id]; if (!x) return ''; if (id === 'beat') return x.best >= 0 ? f(X.best, { n: x.best }) : ''; return x.n ? X.doneTag : ''; }
  function beatRows(x) { return D.pics4[D.beat.pics[(P.beat + x.r) % D.beat.pics.length]]; }
  function leftText(s) { return s <= 1 ? S.beat.left1 : f(S.beat.left, { s: s }); }
  function beatEnd(x) { x.last = E.score(beatRows(x), x.g); x.secs = Math.max(1, Math.ceil(beatT.left)); x.best = Math.max(x.best, x.last); x.ph = 2; x.n = 1; snd('fanfare'); }
  function zoomBox(z) {
    var Z = S.zoom, c = E.circle(D.zoom.side), h = '<div class="px-zoom" id="pxZoom" style="--z:' + z + '"><figure><div class="px-win"><div class="px-bmp" style="--n:' + D.zoom.side + '">';
    c.forEach(function (r) { for (var i = 0; i < r.length; i++) h += '<i' + (r.charAt(i) === '1' ? ' class="on"' : '') + '></i>'; });
    return h + '</div></div><figcaption>' + esc(Z.labA) + '</figcaption></figure><figure><div class="px-win"><div class="px-vec"></div></div><figcaption>' + esc(Z.labB) + '</figcaption></figure></div>';
  }
  function zoomText(z) { return z <= D.zoom.min ? S.zoom.at1 : f(S.zoom.at, { z: z }); }

  var EXTRA = {
    'x-menu': function () {
      return { chip: 5, job: X.job, help: X.help,
        stage: '<div class="tiles">' + X.tiles.map(function (t) { var note = tileNote(t.id); return '<button class="tile" data-act="open" data-arg="' + t.id + '"><strong>' + esc(t.t) + '</strong>' + esc(t.d) + (note ? '<small class="tag">' + esc(note) + '</small>' : '') + '</button>'; }).join('') + '</div>',
        acts: { open: function (a) {
          var x = st.x[a];
          if (x) {
            if (a === 'beat') st.x.beat = newBeat(x);
            if (a === 'secret' && x.i > 2) st.x.secret = newSecret(x.n);
            if (a === 'mix' && x.i > 2) st.x.mix = newMix(x.n);
            if (a === 'golf' && x.i > 2) st.x.golf = newGolf(x.n);
            if (a === 'fix' && x.i > 2) st.x.fix = newFix(x.n);
            if (a === 'rungs' && x.b > D.rungs.to) st.x.rungs = newRungs(x.n);
            if (a === 'zoom' && x.ph > 1) st.x.zoom = newZoom(x.n);
            if (a === 'sums' && x.i > 4) st.x.sums = newSums(x.n);
            if (a === 'which' && x.ph) { x.ph = 0; x.q = newQ(); }
          }
          go('x-' + a);
        } }, auto: function () { return []; } };
    },
    'x-beat': function () {
      var B = S.beat, x = xs('beat', newBeat()), rows = beatRows(x);
      if (x.ph === 2) return endScr(x.last === 64 ? (x.secs <= 1 ? B.endAll1 : f(B.endAll, { s: x.secs })) : f(B.end, { n: x.last }), function () { st.x.beat = newBeat({ best: x.best, r: x.r + 1, n: x.n }); }, say(f(X.best, { n: x.best })));
      if (!x.ph) return { chip: 5, job: B.job0, help: B.help0, state: 0, stage: say(B.say0) + (x.best >= 0 ? say(f(X.best, { n: x.best })) : '') + backRow(btn('go', B.go, 0, 1)),
        acts: { go: function () { x.ph = 1; x.g = E.blank(64); x.pc = -1; beatT.left = D.beat.secs; snd('on'); }, back: back }, auto: function () { return ['[data-act="go"]']; } };
      return { chip: 5, job: B.job1, help: B.help1, state: '1' + (x.pc < 0 ? 'a' : 'b'),
        stage: two(pair(sheet(rows), grid(x.g, { act: 'cell' })), '<p class="px-left" id="pxLeft">' + esc(leftText(Math.ceil(beatT.left))) + '</p>' + pal(4, x.pc) + backRow(btn('done', B.done, 0, E.filled(x.g, 0)))),
        spot: E.filled(x.g, 0) ? null : x.pc < 0 ? '#pxPal' : '#pxGrid', spotTag: x.pc < 0 ? S.tagChoose : S.tagPaint, focus: focusCell(),
        acts: { col: function (k) { x.pc = +k; snd('toggle'); }, cell: function (i) { if (x.pc < 0) { snd('thud'); return; } x.g = E.setAt(x.g, +i, String(x.pc)); lastCell = +i; snd('tick'); },
          done: function () { beatEnd(x); }, back: function () { x.ph = 0; back(); } },
        drag: function (i, el) { if (x.pc < 0) return; x.g = E.setAt(x.g, i, String(x.pc)); paintCell(el, D.key, x.pc); },
        auto: function () { var s = paintSteps(rows, x.g, x.pc, 0); return s.length ? s : ['[data-act="done"]']; } };
    },
    'x-secret': function () {
      var C = S.secret, x = xs('secret', newSecret());
      if (x.i > 2) return endScr(C.end, function () { st.x.secret = newSecret(x.n); });
      var name = D.secret[x.i], rows = D.pics1[name], w = E.wrongCells(rows, x.g, 0), nl = x.i < 2 ? C.nextPic : C.done, R = readOn(nl), bad = x.pm.length;
      return { chip: 5, job: x.ok ? R.job : C.job, help: x.ok ? R.help : C.help, state: x.i + (x.ok ? 'k' : bad ? 'n' : ''),
        stage: kick(f(C.count, { i: x.i + 1 })) + two(pair(sheet(rows), grid(x.g, { key: D.key8, act: x.ok ? '' : 'cell', marks: marksOf(x.pm, rows) })),
          (x.ok ? say(C.names[name], 'new verdict ok') + say(C.ok, 'new') : say(C.say0)) + msg(bad ? say(bad === 1 ? C.bad1 : f(C.bad, { n: bad }), 'new verdict no') : '') + backRow(x.ok ? btn('next', nl, 0, 1) : btn('check', S.check, 0, !w.length))),
        spot: x.ok || !w.length ? null : '#pxGrid', spotTag: S.tagPaint, focus: focusCell(),
        acts: { cell: function (i) { i = +i; x.g = E.setAt(x.g, i, x.g.charAt(i) === '1' ? '0' : '1'); x.pm = without(x.pm, i); lastCell = i; snd('toggle'); },
          check: function () { if (w.length) { x.pm = w; snd('thud'); } else { x.pm = []; x.ok = 1; snd('fanfare'); } },
          next: function () { x.i++; x.g = zeros(64); x.pm = []; x.ok = 0; if (x.i > 2) { x.n = 1; snd('fanfare'); } }, back: back },
        auto: function () { return x.ok ? ['[data-act="next"]'] : w.length ? w.map(cellSel) : ['[data-act="check"]']; } };
    },
    'x-mix': function () {
      var M = S.mix, x = xs('mix', newMix());
      if (x.i > 2) return endScr(M.end, function () { st.x.mix = newMix(x.n); });
      var tg = D.mix.targets[x.i], good = E.mixRight(tg, x.v), nl = x.i < 2 ? M.nextCol : M.done, R = readOn(nl);
      var m = x.ok ? say(M.ok, 'new verdict ok') : x.res ? x.res.map(function (r, k) { return say(f(r < 0 ? M.low : r > 0 ? M.high : M.okC, { c: M.chan[k] }), 'new' + (r ? ' verdict no' : ' verdict ok')); }).join('') : x.i === 0 ? say(M.say0) : '';
      return { chip: 5, job: x.ok ? R.job : M.job, help: x.ok ? R.help : M.help, state: x.i + (x.ok ? 'k' : x.res ? 'n' : ''),
        stage: kick(f(M.count, { i: x.i + 1 })) + two('<div class="px-sw2"><figure><div class="px-sw" style="background:' + E.css(tg) + '"></div><figcaption>' + esc(M.labTarget) + '</figcaption></figure><figure><div class="px-sw" id="pxMine" style="background:' + E.css(x.v) + '"></div><figcaption>' + esc(M.labYours) + '</figcaption></figure></div>',
          '<div id="pxSliders" data-group="1">' + x.v.map(function (v, k) { return slider('pxM' + k, 255, v, M.chan[k], String(v), x.ok, 0, D.mix.step); }).join('') + '</div>' + msg(m) + backRow(x.ok ? btn('next', nl, 0, 1) : btn('check', S.check, 0, good))),
        spot: x.ok || good ? null : '#pxSliders', spotTag: S.tagDrag,
        acts: { check: function () { x.res = E.mixJudge(tg, x.v); if (good) { x.ok = 1; x.res = null; snd('fanfare'); } else snd('thud'); },
          next: function () { x.i++; x.v = [102, 102, 102]; x.res = null; x.ok = 0; if (x.i > 2) { x.n = 1; snd('fanfare'); } }, back: back },
        input: function (t) { var k = /^pxM(\d)$/.exec(t.id); if (!k) return; x.v[+k[1]] = +t.value; x.res = null; $('pxMine').style.background = E.css(x.v); $(t.id + 'At').textContent = t.value; $('pxMsg').innerHTML = ''; },
        auto: function () {
          if (x.ok) return ['[data-act="next"]'];
          for (var k = 0; k < 3; k++) if (x.v[k] !== tg[k]) return [{ slide: '#pxM' + k, to: tg[k] }];
          return ['[data-act="check"]'];
        } };
    },
    'x-golf': function () {
      var G = S.golf, x = xs('golf', newGolf());
      if (x.i > 2) return endScr(G.end, function () { st.x.golf = newGolf(x.n); });
      var n = D.golf[x.i], a = D.across[x.a[0]], b = D.bits[x.a[1]], hit = E.golfHit(n, x.a[0], x.a[1]), same = x.w === 1 && x.first && x.first[0] === x.a[0] && x.first[1] === x.a[1];
      var nl = x.w === 0 ? G.nextWay : x.i < 2 ? G.nextSize : G.done, R = readOn(nl), ways = E.golfWays(n);
      var want = ways.filter(function (w) { return !(x.w === 1 && x.first && w[0] === x.first[0] && w[1] === x.first[1]); })[0];
      var m = x.ok ? say(x.w === 0 ? G.ok1 : G.ok2, 'new verdict ok') : x.said === 'same' ? say(G.same, 'new verdict no') : x.said === 'no' ? say(f(G.no, { n: E.num(n) }), 'new verdict no') : '';
      return { chip: 5, job: x.ok ? R.job : G.job, help: x.ok ? R.help : G.help, state: x.i + '' + x.w + (x.ok ? 'k' : x.said ? 'n' : ''),
        stage: two(pic(a, b, 'pxPhoto') + '<p class="px-size" id="pxSize">' + esc(sizeText(E.bytes(a, b))) + '</p>',
          kick(f(G.count, { i: x.i + 1 })) + say(f(x.w ? G.other : G.target, { n: E.num(n) })) + '<div id="pxSliders" data-group="1">' + slider('pxA', D.across.length - 1, x.a[0], S.job.labAcross, acrossText(a), x.ok) + slider('pxB', D.bits.length - 1, x.a[1], S.job.labBits, bitsText(b), x.ok) + '</div>' + msg(m) +
          backRow(x.ok ? btn('next', nl, 0, 1) : btn('check', S.check, 0, hit && !same)), 'px-golf'),
        spot: x.ok || (hit && !same) ? null : '#pxSliders', spotTag: S.tagDrag,
        acts: { check: function () { if (hit && same) { x.said = 'same'; snd('thud'); } else if (hit) { x.ok = 1; x.said = ''; snd('ding'); } else { x.said = 'no'; snd('thud'); } },
          next: function () { x.ok = 0; x.said = ''; if (x.w === 0) { x.w = 1; x.first = x.a.slice(); } else { x.i++; x.w = 0; x.first = null; x.a = [2, 2]; if (x.i > 2) { x.n = 1; snd('fanfare'); } } }, back: back },
        input: function (t) {
          if (t.id !== 'pxA' && t.id !== 'pxB') return; x.a[t.id === 'pxA' ? 0 : 1] = +t.value; x.said = '';
          var aa = D.across[x.a[0]], bb = D.bits[x.a[1]], c = $('pxPhoto'); c.setAttribute('data-n', aa); c.setAttribute('data-b', bb); paintPics();
          $('pxAAt').textContent = acrossText(aa); $('pxBAt').textContent = bitsText(bb); $('pxSize').textContent = sizeText(E.bytes(aa, bb)); $('pxMsg').innerHTML = '';
        },
        auto: function () {
          if (x.ok) return ['[data-act="next"]'];
          return x.a[0] !== want[0] ? [{ slide: '#pxA', to: want[0] }] : x.a[1] !== want[1] ? [{ slide: '#pxB', to: want[1] }] : ['[data-act="check"]'];
        } };
    },
    'x-fix': function () {
      var F = S.fix, x = xs('fix', newFix());
      if (x.i > 2) return endScr(F.end, function () { st.x.fix = newFix(x.n); });
      var ft = P.faults[x.i], rows = D.pics4[ft.pic], nl = x.i < 2 ? F.nextPic : F.done, R = readOn(nl), mk = {}; if (x.found && !x.ok) mk[ft.i] = '';
      var m = x.ok ? say(F.ok, 'new verdict ok') : x.said === 'noCol' ? say(F.noCol, 'new verdict no') : x.found ? say(F.found, 'new verdict ok') :
        x.said === 'no' ? say(F.no, 'new verdict no') + (x.miss >= D.fixRowAfter ? say(f(F.row, { r: ft.row }), 'new') : '') : say(F.say0);
      return { chip: 5, job: x.ok ? R.job : x.found ? F.job1 : F.job0, help: x.ok ? R.help : x.found ? F.help1 : F.help0, state: x.i + (x.ok ? 'k' : x.found ? 'f' + (x.said === 'noCol' ? 'n' : '') : x.said ? 'n' + Math.min(x.miss, D.fixRowAfter) : ''),
        stage: kick(f(F.count, { i: x.i + 1 })) + two(pair(sheet(rows), grid(x.ok ? E.flat(rows) : ft.grid, { act: x.found ? '' : 'cell', marks: mk })), msg(m) + (x.ok ? '' : x.found ? pal(4, -1) : keyList(4)) + backRow(x.ok ? btn('next', nl, 0, 1) : '')),
        spot: x.ok ? null : x.found ? '#pxPal' : '#pxGrid', spotTag: x.found ? S.tagChoose : S.tagPaint,
        acts: { cell: function (i) { if (+i === ft.i) { x.found = 1; x.said = ''; snd('ding'); } else { x.miss++; x.said = 'no'; snd('thud'); } },
          col: function (k) { if (+k === ft.was) { x.ok = 1; x.said = ''; snd('fanfare'); } else { x.said = 'noCol'; snd('thud'); } },
          next: function () { x.i++; x.miss = 0; x.found = 0; x.said = ''; x.ok = 0; if (x.i > 2) { x.n = 1; snd('fanfare'); } }, back: back },
        auto: function () { return x.ok ? ['[data-act="next"]'] : x.found ? ['[data-act="col"][data-arg="' + ft.was + '"]'] : [cellSel(ft.i)]; } };
    },
    'x-draw': function () {
      var W = S.draw, side = D.draw.side, x = xs('draw', { g: zeros(side * side), pc: 1, show: 0, n: 0 }), rows = [], y;
      for (y = 0; y < side; y++) rows.push(x.g.substr(y * side, side));
      var g = grid(x.g, { side: side, key: D.key8, act: 'cell', cls: 'px-g12' });
      return { chip: 5, job: W.job, help: W.help, state: x.show ? 's' : '',
        stage: two(x.show ? pair(sheet(rows), g, 'px-p12') : g, pal(8, x.pc) + say(W.note) + (x.show ? say(W.sum, 'new') : '') + row(btn('show', x.show ? W.hide : W.show, 1) + btn('clear', W.clear, 1)) + backRow(), 'px-draw'),
        spot: '#pxGrid', spotTag: S.tagPaint, focus: focusCell(),
        acts: { col: function (k) { x.pc = +k; snd('toggle'); }, cell: function (i) { x.g = E.setAt(x.g, +i, String(x.pc)); x.n = 1; lastCell = +i; snd('tick'); },
          show: function () { x.show = x.show ? 0 : 1; snd('toggle'); }, clear: function () { x.g = zeros(side * side); snd('off'); }, back: back },
        drag: function (i, el) { x.g = E.setAt(x.g, i, String(x.pc)); x.n = 1; paintCell(el, D.key8, x.pc); },
        auto: function () { return []; } };
    },
    'x-rungs': function () {
      var G = S.rungs, x = xs('rungs', newRungs()), b, h;
      if (x.b > D.rungs.to) return endScr(G.end, function () { st.x.rungs = newRungs(x.n); }, say(G.bonus));
      var opts = E.rungOpts(x.b);
      h = '<table class="px-ladder px-rungs">'; for (b = 1; b < x.b; b++) h += '<tr><td>' + esc(b === 1 ? G.rowBit : f(G.rowBits, { b: b })) + '</td><td>' + esc(f(G.rowCols, { c: E.num(E.colours(b)) })) + '</td></tr>'; h += '</table>';
      return { chip: 5, job: G.job, help: G.help, state: x.b + (x.said ? 'n' : ''),
        stage: two(h, '<h2 class="stem">' + esc(f(G.ask, { b: x.b })) + '</h2><div class="pick px-opts" id="pxRungs">' + P.rungs[x.b].map(function (k) { return '<button data-act="rung" data-arg="' + k + '"' + (x.off[k] ? ' disabled' : '') + '>' + E.num(opts[k]) + '</button>'; }).join('') + '</div>' +
          msg(x.said ? say(f(G.no, { n: E.num(E.colours(x.b - 1)) }), 'new verdict no') : '') + backRow(), 'px-rung'),
        spot: '#pxRungs', spotTag: S.tagChoose,
        acts: { rung: function (k) { if (+k === 0) { x.b++; x.off = {}; x.said = 0; if (x.b > D.rungs.to) { x.n = 1; snd('fanfare'); } else snd('ding'); } else { x.off[+k] = 1; x.said = 1; snd('thud'); } }, back: back },
        auto: function () { return ['[data-act="rung"][data-arg="0"]']; } };
    },
    'x-zoom': function () {
      var Z = S.zoom, x = xs('zoom', newZoom()), R = readOn(S.next), o;
      if (x.ph > 1) return endScr(f(Z.end, { n: x.q.right }), function () { st.x.zoom = newZoom(x.n); });
      if (x.ph === 1) { o = withBack(Shell.quiz(Z.qs, x.q, Z, 5, S.next, function () { x.ph = 2; x.n = 1; })); o.state = 'q' + o.state; return o; }
      return { chip: 5, job: x.seen ? R.job : Z.job0, help: x.seen ? R.help : Z.help0, state: x.seen ? 'k' : '',
        stage: two(zoomBox(x.z), (x.seen ? say(Z.say1, 'new') + say(Z.names, 'new') : say(Z.say0)) + slider('pxZ', D.zoom.max, x.z, S.picLab, zoomText(x.z), 0, D.zoom.min) + backRow(x.seen ? btn('next', S.next, 0, 1) : ''), 'px-zm'),
        spot: x.seen ? null : '#pxZ', spotTag: S.tagDrag,
        acts: { next: function () { x.ph = 1; x.q = newQ(); }, back: back },
        input: function (t) { if (t.id !== 'pxZ') return; x.z = +t.value; if (x.z >= D.zoom.max) x.seen = 1; $('pxZoom').style.setProperty('--z', x.z); $('pxZAt').textContent = zoomText(x.z); },
        auto: function () { return x.seen ? ['[data-act="next"]'] : [{ slide: '#pxZ', to: D.zoom.max }]; } };
    },
    'x-sums': function () {
      var M = S.sums, x = xs('sums', newSums());
      if (x.i > 4) return endScr(M.end, function () { st.x.sums = newSums(x.n); });
      return typedScr({ chip: 5, pre: String(x.i), kick: f(M.count, { i: x.i + 1 }), q: M.qs[x.i], t: x.t, back: 1, nextLab: x.i < 4 ? M.nextSum : M.done, next: function () { x.i++; x.t = newT(); if (x.i > 4) { x.n = 1; snd('fanfare'); } } });
    },
    'x-which': function () {
      var F = S.which, x = xs('which', { ph: 0, q: newQ(), n: 0 });
      if (x.ph) return endScr(f(F.end, { n: x.q.right }), function () { x.ph = 0; x.q = newQ(); });
      return withBack(Shell.quiz(F.qs, x.q, F, 5, S.next, function () { x.ph = 1; x.n = 1; }));
    }
  };
  Object.keys(EXTRA).forEach(function (k) { SCREENS[k] = EXTRA[k]; });
  /* the screens of the first version, and the part each one is in now. shell.js throws away a save whose screen it does not know,
     before onLoad can move her on, so the old names stay known here; onLoad changes them before anything is drawn. */
  var OLDSCR = { paint: 'trick', bits: 'trick', disk: 'weigh', look: 'budget', count: 'budget', double: 'budget', detail: 'budget', depth: 'paints', ladder: 'paints', size: 'paints', brief: 'job' };
  Object.keys(OLDSCR).forEach(function (k) { SCREENS[k] = SCREENS[OLDSCR[k]]; });

  /* a slider redraws its picture while it moves (the screen's own input routine); when she lets go, the whole screen is drawn again so the job line and the help keep up */
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || t.type !== 'range' || !window.st) return;
    var id = t.id; Shell.save(); Shell.render(); var el = $(id); if (el && !el.disabled) el.focus();
  });
  /* painting by dragging: hold the mouse button down and move across the squares. A plain click still paints one square. */
  function cellOf(e) { return e.target && e.target.closest ? e.target.closest('#stage .px-c[data-act="cell"]') : null; }
  document.addEventListener('mousedown', function (e) { var c = cellOf(e); drag.on = !!c && e.button === 0 && !!Shell.cur().drag && Shell.live(); drag.from = c; drag.moved = false; });
  document.addEventListener('mouseover', function (e) {
    if (!drag.on) return; if (!(e.buttons & 1)) { drag.on = false; return; }
    var c = cellOf(e), cur = Shell.cur(); if (!c || !cur.drag) return;
    if (!drag.moved && drag.from && drag.from !== c) cur.drag(+drag.from.getAttribute('data-arg'), drag.from);
    if (c !== drag.from || drag.moved) { drag.moved = true; cur.drag(+c.getAttribute('data-arg'), c); }
  });
  document.addEventListener('mouseup', function () { if (drag.on && drag.moved) setTimeout(function () { snd('tick'); Shell.save(); Shell.render(); }, 0); drag.on = false; });
  /* Beat the clock: the 60 seconds run only while she can work */
  var last = Date.now();
  setInterval(function () {
    var now = Date.now(), dt = (now - last) / 1000; last = now;
    var x = window.st && st.x && st.x.beat;
    if (!x || st.scr !== 'x-beat' || x.ph !== 1 || !Shell.live() || dt > 5) return;
    beatT.left -= dt;
    if (beatT.left <= 0) { beatT.left = 0; beatEnd(x); Shell.save(); Shell.render(); }
    else { var l = $('pxLeft'); if (l) l.textContent = leftText(Math.ceil(beatT.left)); }
  }, 250);

  /* ---------- where she is, for the test tools ---------- */
  function stepKey() {
    var s = st.scr;
    return s === 'job' ? 'job-' + st.j : s === 'budget' ? 'budget-' + st.b.i : s === 'paints' ? 'paints-' + st.p.i : s === 'weigh' ? 'weigh-' + st.w.i : s === 'trick' ? 'trick-' + st.tr.i : MAIN.indexOf(s) >= 0 ? s : '';
  }
  var STEPS = ['run', 'trick-0', 'trick-1', 'budget-0', 'budget-1', 'budget-2', 'budget-3', 'paints-0', 'paints-1', 'paints-2', 'paints-3', 'paints-4', 'paints-5', 'weigh-0', 'weigh-1', 'weigh-2', 'weigh-3', 'job-0', 'job-1', 'job-2', 'out'];
  function jump(s, key) {
    var m = /^(job|budget|paints|weigh|trick)-(\d)$/.exec(key), at = STEPS.indexOf(key), after = function (k) { return at > STEPS.indexOf(k); }, n = m ? +m[2] : 0, is = function (k) { return m && m[1] === k ? n : 0; }; if (at < 0) return;
    s.hok = 1; s.hk = 2; s.scr = m ? m[1] : key; s.shown = 0; s.run = after('run') ? 1 : 0;
    s.tr = newTr(is('trick')); s.b = newB(is('budget')); s.p = newP(is('paints')); s.w = newW(is('weigh')); s.t.boss = newT(); s.t.four = newT(); s.stars = [0, 0, 0]; s.j3 = -1;
    if (m && m[1] === 'job') { openJob(s, n); s.sends = n; s.stars = [0, 1, 2].map(function (k) { return k < n ? 3 : 0; }); }
    if (key === 'out') { s.j = 2; s.jok = 1; s.sends = 3; s.stars = [3, 3, 3]; s.j3 = 1; }
  }
  var wrongDone = {};
  function wrong() {   /* wrong tries at each place, for the wrong-answer walk. Returns the steps, or nothing. */
    var s = st.scr, key = s, steps = null, x, t, no = [{ type: '#pxNum', text: '1' }, '[data-act="check"]'], i;
    if (s === 'hook') { if (!st.hok && !st.hm) steps = ['[data-act="name"][data-arg="' + (st.hk ? 2 : 1) + '"]']; key = s + st.hk; if (st.hk > 0 && st.hk < D.hook.length - 1) steps = null; if (!st.hok && st.hk === 0 && st.hb[1] && !wrongDone.hookUp) { wrongDone.hookUp = 1; return ['#pxSharp', '#pxSharp', '#pxSharp', '#pxSharp', '[data-act="name"][data-arg="2"]']; } }
    else if (s === 'trick') {
      t = st.tr; key = s + t.i + '-' + t.tries;
      if (!t.ok && !t.tries) steps = t.i ? ['#pxKey [data-arg="' + D.recolour.skin + '"]', '#pxCols [data-arg="' + D.recolour.start[D.recolour.leaf] + '"]', '[data-act="check"]'] : ['#pxSheet [data-arg="0"]', '[data-act="check"]'];
    }
    else if (s === 'budget') {
      var b = st.b, r = D.budget[b.i]; key = s + b.i + '-' + b.ph + '-' + b.tries + b.res;
      if (r.order) { if (!b.ok && b.tries < 2) steps = ['[data-act="order"][data-arg="' + r.opts[b.tries ? 3 : 0] + '"]']; }
      else if (r.lock) { t = st.t.boss; key += t.tries; if (b.ph === 1 && !t.ok && t.tries < 2) steps = no; }
      else if (!b.ok && b.res !== 'fit') {                      /* a wrong size first: one that fits with pixels to spare, or three too sharp in a row (the hint, then the answer) */
        var w = r.start + b.tries;
        if (b.tries < D.tellAfter && w < D.across.length && (b.tries ? !E.budgetJudge(r.n, w).whole : !b.miss)) steps = ['#pxTags [data-arg="' + w + '"]'];
      }
    }
    else if (s === 'paints') {
      var p = st.p; key = s + p.i; t = st.t.four;
      if ((p.i === 2 || p.i === 4) && p.pick < 0) steps = ['[data-act="bet"][data-arg="' + S.paints[p.i === 2 ? 'bet3' : 'bet8'].opts[1] + '"]'];
      else if (p.i === 3) { key += t.tries; if (!t.ok && t.tries < 1) steps = no; }
    }
    else if (s === 'weigh') { var w = st.w; key = s + w.i; if (w.i === 0 && !w.pick) steps = ['[data-act="pick"][data-arg="' + (E.weighJudge(0, 'l', P.flips[0]) ? 'r' : 'l') + '"]']; }
    else if (s === 'job') {
      key = s + st.j + '-' + st.jt;
      if (!st.jok && st.j === 2 && st.jt === 1) steps = [{ slide: '#pxA', to: 0 }, { slide: '#pxB', to: 0 }, '[data-act="send"]'];   /* a toad that fits, but a better one fits too */
      else if (!st.jok && st.jt < (st.j === 0 ? D.tellAfter : 1) && !E.judgeJob(st.j, st.ja[0], st.ja[1]).ok) steps = ['[data-act="send"]'];
    }
    else if (s === 'x-secret') { x = st.x.secret; key = s + (x ? x.i : ''); if (x && x.i === 0 && !x.ok && !x.pm.length) steps = [cellSel(0), '[data-act="check"]']; }
    else if (s === 'x-mix') { x = st.x.mix; key = s + (x ? x.i : ''); if (x && x.i === 0 && !x.ok && !x.res) steps = ['[data-act="check"]']; }
    else if (s === 'x-golf') { x = st.x.golf; key = s + (x ? x.i + '' + x.w : ''); if (x && x.i === 0 && !x.ok && !x.said) steps = ['[data-act="check"]']; }
    else if (s === 'x-fix') { x = st.x.fix; key = s + (x ? x.i + '' + x.found : ''); if (x && x.i === 0 && !x.ok) { var ft = P.faults[0]; steps = x.found ? ['[data-act="col"][data-arg="' + ((ft.was + 1) % 4) + '"]'] : [cellSel((ft.i + 1) % 64), cellSel((ft.i + 9) % 64)]; } }
    else if (s === 'x-draw') { steps = [cellSel(14), '[data-act="col"][data-arg="2"]', cellSel(15), cellSel(27), '[data-act="show"]']; }
    else if (s === 'x-rungs') { x = st.x.rungs; key = s + (x ? x.b : ''); if (x && x.b === D.rungs.from && !x.said) steps = ['[data-act="rung"][data-arg="1"]']; }
    else if (s === 'x-sums') { x = st.x.sums; key = s + (x ? x.i + '' + x.t.tries : ''); if (x && x.i === 0 && !x.t.ok && x.t.tries < 2) steps = no; }
    if (!steps || wrongDone[key]) return null;
    wrongDone[key] = 1; return steps;
  }

  Shell.start({
    name: 'j1-08', key: 'j1l8-', S: S, first: 'hook', firstScreens: ['hook', 'about'], quiet: ['hook', 'about', 'run'], menu: 'x-menu', screens: SCREENS,
    fresh: function () {
      return { hk: 0, hb: [0, 0, 0, 0], hm: 0, hok: 0, run: 0, tr: newTr(0),
        t: { boss: newT(), four: newT() }, b: newB(0), p: newP(0), w: newW(0),
        j: 0, ja: START[0].slice(), jr: 0, jt: 0, jok: 0, sends: 0, stars: [0, 0, 0], j3: -1, x: {} };
    },
    isMain: function (s) { return MAIN.indexOf(s) >= 0; },
    isExtra: function (s) { return /^x-/.test(s); },
    busy: function () { return sending; },
    fit: function (over) { var b = document.body; b.classList.remove('px-s', 'px-xs'); if (over()) { b.classList.add('px-s'); if (over()) b.classList.add('px-xs'); } },
    onLoad: function (s) {
      if (!s.x) s.x = {};
      /* a place saved by the first version of this lesson: its old screens are gone, so she starts that part again */
      if (!s.b) s.b = newB(0); if (!s.p) s.p = newP(0); if (!s.t.boss) s.t.boss = newT(); if (!s.t.four) s.t.four = newT();
      /* a place saved before the tricks, the weighing and the stars: those parts open fresh */
      if (!s.tr) s.tr = newTr(0); if (!s.w) s.w = newW(0); if (!s.stars) { s.stars = [0, 0, 0]; s.j3 = -1; if (s.scr === 'job' || s.ret === 'job') openJob(s, 0); }
      if (s.scr === 'brief' || s.ret === 'brief') openJob(s, 0); if (s.b.i >= D.budget.length) s.b = newB(0);
      if (OLDSCR[s.scr]) s.scr = OLDSCR[s.scr]; if (OLDSCR[s.ret]) s.ret = OLDSCR[s.ret];   /* ret: where Back to where I was leads from the end questions */
      if (/^(look|count|double|detail)$/.test(s.scr)) s.scr = 'budget'; if (s.b.i >= D.budget.length) s.b = newB(0); if (/^(depth|ladder|size)$/.test(s.scr)) s.scr = 'paints';
      if (s.x.beat && s.x.beat.ph === 1) s.x.beat.ph = 0;        /* a timed round does not carry over a reload */
      var m = /at_([a-z]+(?:-[a-z0-9]+)?)/.exec(Shell.FLAG);     /* test flag: at_paints-1 opens that step with the steps before it done */
      if (m) jump(s, m[1]);
      if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu';
    },
    onLeave: function () { if (st.scr === 'x-beat' && st.x.beat && st.x.beat.ph === 1) st.x.beat.ph = 0; },
    info: function () { return { step: stepKey(), x: st.x, sends: st.sends }; }
  });
  window.Lesson = { steps: STEPS, firstScreens: ['hook', 'about'], extras: X.tiles.map(function (t) { return t.id; }), mid: 'paints-1', plan: P, wrong: wrong,
    lateAt: function (i) { return i.scr === 'paints'; },
    place: function () { return JSON.stringify([st.scr, st.hk, st.tr, st.t, st.b, st.p, st.w, st.j, st.ja, st.x]); } };
})();
