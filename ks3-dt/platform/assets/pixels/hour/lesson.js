/* J1 Lesson 8, Pixel Factory: the lesson's own screens. The shared shell (shell.js) draws the strip, the job line, the help and the end questions.
   Order: hook -> about (the platform's first chunk ends here) -> the machine paints -> she paints -> bits -> fewer squares -> count -> three questions -> the idea
          -> colours -> the ladder -> file size -> the brief -> three orders -> out -> extras -> end questions.
   Every judgement is made by PixelEngine (engine.js). Every word and number comes from STRINGS (strings.js). The photograph is in pics.js. */
(function () {
  'use strict';
  var S = window.STRINGS, E = window.PixelEngine, D = S.data, X = S.x, P = E.plan(Shell.who), PICS = window.PICS;
  var MAIN = ['run', 'paint', 'bits', 'look', 'count', 'double', 'detail', 'depth', 'ladder', 'size', 'brief', 'job', 'out'];
  var START = [[4, 4], [0, 0], [2, 2]];                 /* where the two sliders sit when each order opens */
  var sending = false, machine = { at: 0, t: 0 }, beatT = { left: 0 }, drag = { on: false, from: null, moved: false }, lastCell = -1;
  var FROM = D.machineRows * 8;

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
      c.getContext('2d').drawImage(src, 0, 0);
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
    var right = (o.kick ? kick(o.kick) : '') + '<h2 class="stem">' + esc(q.q) + '</h2><div class="px-type">' + lab(T.lab) + '<input type="text" id="pxNum" inputmode="numeric" maxlength="7" autocomplete="off" value="' + esc(t.val) + '"' + (fin ? ' disabled' : '') + ' aria-label="' + esc(T.lab) + '"></div>' + msg(m) + (o.back ? backRow(go1) : row(go1));
    return { chip: o.chip, job: fin ? R.job : T.job, help: fin ? R.help : [T.readQ, q.how, T.doIt], state: (o.pre || '') + (t.ok ? 'k' : told ? 't' : t.tries ? 'n' : ''),
      stage: o.left ? two(o.left, right) : right, spot: fin || t.val ? null : '#pxNum', spotTag: S.tagType, focus: fin ? null : '#pxNum',
      acts: { check: function () { if (E.typedRight(t.val, q.a)) { t.ok = 1; snd('ding'); } else { t.tries++; t.val = ''; snd('thud'); } }, next: o.next, back: back },
      input: function (el) {
        if (el.id !== 'pxNum') return; t.val = el.value.replace(/[^\d,]/g, '').slice(0, 7); if (el.value !== t.val) el.value = t.val;
        var b = document.querySelector('#stage [data-act="check"]'); if (b) { b.disabled = !t.val; b.toggleAttribute('data-want', !!t.val); } setSpot(t.val ? null : '#pxNum', S.tagType); Shell.save();
      },
      auto: function () { return fin ? ['[data-act="next"]'] : E.typed(t.val) === q.a ? ['[data-act="check"]'] : [{ type: '#pxNum', text: String(q.a) }]; } };
  }
  function frame(n, b, lines, cap) { return '<div class="px-frame' + (lines ? ' px-lines' : '') + '" style="--n:' + n + '">' + pic(n, b) + '</div>' + (cap || []).map(function (c) { return lab(c, 'px-cap'); }).join(''); }
  function ladderTable(upto, shown) {
    var L = S.ladder, h = '<table class="px-ladder"><tr><th>' + esc(L.headBits) + '</th><th>' + esc(L.headCols) + '</th></tr>';
    for (var b = 1; b <= upto; b++) h += '<tr><td>' + b + '</td><td>' + (b < upto || shown ? E.num(E.colours(b)) : '?') + '</td></tr>';
    return h + '</table>';
  }

  /* ---------- the main lesson ---------- */
  var SCREENS = {
    hook: function () {
      var H = S.hook, a = D.hook[st.hk], max = st.hk >= D.hook.length - 1, R = readOn(S.next), credit = '<p class="px-credit">' + esc(H.credit) + '</p>';
      if (st.hok) return { chip: 0, job: R.job, help: R.help, state: 'k',
        stage: two(pic(a, 24, 'pxPhoto') + credit, big(f(H.big, { p: E.num(E.pixels(a)) }), 'new') + say(f(H.say1, { full: E.num(E.pixels(D.full)) }), 'new') + row(btn('next', S.next, 0, 1))),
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
      var g = done ? E.machineGrid(rows, D.machineRows) : sending ? E.machineGrid(rows, D.machineRows).slice(0, machine.at) + E.blank(64 - machine.at) : E.blank(64);
      return { chip: 1, job: done ? O.job : R.job0, help: done ? O.help : R.help0, state: done ? 'k' : sending ? 'w' : '',
        stage: two(pair(sheet(rows), grid(g)), say(done ? R.say1 : R.say0, done ? 'new' : '') + keyList(4) + row(done ? btn('next', R.nextLab, 0, 1) : btn('go', sending ? R.busy : R.go, 0, 1, null, sending))),
        acts: { go: function () {
            sending = true; machine.at = 0;
            var end = function () { clearInterval(machine.t); sending = false; st.run = 1; snd('ding'); Shell.save(); Shell.render(); };
            if (Shell.FAST) { setTimeout(end, 0); return; }
            machine.t = setInterval(function () {
              var el = $('pxGrid'); if (el && st.scr === 'run') paintCell(el.children[machine.at], D.key, E.flat(rows).charAt(machine.at));
              machine.at++; if (machine.at % 8 === 0) snd('tick'); if (machine.at >= FROM) end();
            }, 45);
          }, next: function () { go('paint'); } },
        auto: function () { return [done ? '[data-act="next"]' : '[data-act="go"]']; } };
    },
    paint: function () {
      var F = S.paint, rows = D.pics4.toad, full = E.filled(st.g, FROM), bad = st.pm.length, R = readOn(S.next);
      if (st.pok) return { chip: 1, job: R.job, help: R.help, state: 'k',
        stage: two(pair(sheet(rows), grid(st.g)), big(f(F.big, { n: 64 - FROM }), 'new') + say(F.say, 'new') + row(btn('next', S.next, 0, 1))),
        acts: { next: function () { go('bits'); } }, auto: function () { return ['[data-act="next"]']; } };
      return { chip: 1, job: bad ? F.jobBad : full ? F.jobFull : st.pc < 0 ? F.job0 : F.job1, help: bad ? F.helpBad : full ? F.helpFull : F.help, state: bad ? 'n' : full ? 'f' : st.pc < 0 ? 'a' + (st.pn ? 'n' : '') : 'b',
        stage: two(pair(sheet(rows, D.machineRows), grid(st.g, { act: 'cell', from: FROM, marks: marksOf(st.pm, rows) })),
          pal(4, st.pc) + msg(bad ? say(bad === 1 ? F.bad1 : f(F.bad, { n: bad }), 'new verdict no') : st.pn ? say(F.noCol, 'new verdict no') : '') + row(btn('check', S.check, 0, full && !bad, null, !full))),
        spot: bad ? '#pxGrid' : full ? null : st.pc < 0 ? '#pxPal' : '#pxGrid', spotTag: !bad && st.pc < 0 ? S.tagChoose : S.tagPaint, focus: focusCell(),
        acts: { col: function (k) { st.pc = +k; st.pn = 0; snd('toggle'); },
          cell: function (i) { i = +i; if (st.pc < 0) { st.pn = 1; snd('thud'); return; } st.g = E.setAt(st.g, i, String(st.pc)); st.pm = without(st.pm, i); lastCell = i; snd('tick'); },
          check: function () { var w = E.wrongCells(rows, st.g, FROM); if (w.length) { st.pm = w; snd('thud'); } else { st.pm = []; st.pok = 1; snd('fanfare'); } } },
        drag: function (i, el) { if (st.pc < 0 || i < FROM) return; st.g = E.setAt(st.g, i, String(st.pc)); st.pm = without(st.pm, i); paintCell(el, D.key, st.pc); },
        auto: function () { var s = paintSteps(rows, st.g, st.pc, FROM); return s.length ? s : ['[data-act="check"]']; } };
    },
    bits: function () {
      return typedScr({ chip: 1, q: S.bits, t: st.t.bits, left: grid(E.flat(D.pics4.toad), { cls: 'px-sm' }) + lab(S.bits.cap, 'px-cap'), next: function () { go('look'); } });
    },
    look: function () {
      var L = S.look, a = D.across[st.la], seen = st.lseen, R = readOn(S.next);
      return { chip: 2, job: seen ? R.job : L.job0, help: seen ? R.help : L.help0, state: seen ? 'k' : '',
        stage: two(pic(a, 24, 'pxPhoto'), say(seen ? L.say1 : L.say0, seen ? 'new' : '') + slider('pxA', D.across.length - 1, st.la, S.job.labAcross, acrossText(a)) + (seen ? idea(L.idea) + row(btn('next', S.next, 0, 1)) : '')),
        spot: seen ? null : '#pxA', spotTag: S.tagDrag,
        acts: { next: function () { go('count'); } },
        input: function (t) { if (t.id !== 'pxA') return; st.la = +t.value; if (st.la === 0) st.lseen = 1; $('pxPhoto').setAttribute('data-n', D.across[st.la]); paintPics(); $('pxAAt').textContent = acrossText(D.across[st.la]); },
        auto: function () { return seen ? ['[data-act="next"]'] : [{ slide: '#pxA', to: 0 }]; } };
    },
    count: function () {
      return typedScr({ chip: 2, q: S.count, t: st.t.count, left: frame(D.across[0], 24, 1), next: function () { go('double'); } });
    },
    double: function () { var o = Shell.quiz(S.double.qs, st.dq, S.double, 2, S.next, function () { go('detail'); }); if (st.dq.i > 0 && st.dq.pick < 0) o.help = S.double.help2; return o; },
    detail: function () {
      var A = S.detail;
      return { chip: 2, job: A.job, help: A.help, stage: card(A.kicker, A.lines) + row(btn('next', S.next, 0, 1)), acts: { next: function () { go('depth'); } }, auto: function () { return ['[data-act="next"]']; } };
    },
    depth: function () {
      var L = S.depth, b = D.bits[st.db], seen = st.dseen, R = readOn(S.next);
      return { chip: 3, job: seen ? R.job : L.job0, help: seen ? R.help : L.help0, state: seen ? 'k' : '',
        stage: two(pic(D.full, b, 'pxPhoto'), say(seen ? L.say1 : L.say0, seen ? 'new' : '') + slider('pxB', D.bits.length - 1, st.db, S.job.labBits, bitsText(b)) + (seen ? idea(L.idea) + row(btn('next', S.next, 0, 1)) : '')),
        spot: seen ? null : '#pxB', spotTag: S.tagDrag,
        acts: { next: function () { go('ladder'); } },
        input: function (t) { if (t.id !== 'pxB') return; st.db = +t.value; if (st.db === 0) st.dseen = 1; $('pxPhoto').setAttribute('data-b', D.bits[st.db]); paintPics(); $('pxBAt').textContent = bitsText(D.bits[st.db]); },
        auto: function () { return seen ? ['[data-act="next"]'] : [{ slide: '#pxB', to: 0 }]; } };
    },
    ladder: function () {
      var t = st.t.ladder;
      return typedScr({ chip: 3, q: S.ladder, t: t, left: ladderTable(4, t.ok || t.tries >= 2), next: function () { go('size'); } });
    },
    size: function () {
      var Z = S.size, a = D.across[0], caps = [acrossText(a), bitsText(4)], R = readOn(S.next);
      if (st.sz === 0) return typedScr({ chip: 3, pre: 'a', q: Z.qa, t: st.t.sa, left: frame(a, 4, 0, caps), nextLab: Z.nextQ, next: function () { st.sz = 1; } });
      if (st.sz === 1) return typedScr({ chip: 3, pre: 'b', q: Z.qb, t: st.t.sb, left: frame(a, 4, 0, caps), next: function () { st.sz = 2; } });
      return { chip: 3, job: R.job, help: R.help, state: 'c',
        stage: two(frame(a, 4, 0, caps.concat(sizeText(E.bytes(a, 4)))), say(Z.say, 'new') + idea(Z.idea) + row(btn('next', S.next, 0, 1))),
        acts: { next: function () { go('brief'); } }, auto: function () { return ['[data-act="next"]']; } };
    },
    brief: function () {
      var A = S.brief;
      return { chip: 4, job: A.job, help: A.help, stage: card(A.kicker, A.lines) + row(btn('go', A.go, 0, 1)),
        acts: { go: function () { st.j = 0; st.ja = START[0].slice(); st.jok = 0; st.jr = 0; st.jt = 0; go('job'); } }, auto: function () { return ['[data-act="go"]']; } };
    },
    job: function () {
      var J = S.job, it = J.list[st.j], lim = D.jobs[st.j].max, v = E.judgeJob(st.j, st.ja[0], st.ja[1]), nl = st.j < 2 ? J.nextOrder : J.lastOrder, R = readOn(nl), ans = E.jobAnswer(st.j), m = '';
      if (st.jok) m = say(J.sent, 'new verdict ok') + say(it.ok, 'new');
      else if (st.jr) m = say(J.back, 'new verdict no') + (st.jt >= D.tellAfter ? say(f(J.tell, { a: ans.across, b: ans.bits }), 'new') : st.jt >= D.hintAfter ? say(f(J.hint, { a: D.jobs[st.j].minAcross, b: D.jobs[st.j].minBits }), 'new') :
        ['blur', 'flat', 'big'].map(function (k) { return v[k] ? say(it[k], 'new') : ''; }).join(''));
      return { chip: 4, job: st.jok ? R.job : st.jr ? J.jobBad : J.job0, help: st.jok ? R.help : J.help, state: st.j + (st.jok ? 'k' : st.jr ? 'n' + Math.min(st.jt, D.tellAfter) : '') + (sending ? 'w' : ''),
        stage: two(pic(v.across, v.bits, 'pxPhoto') + '<p class="px-size' + (v.big ? ' px-over' : '') + '" id="pxSize">' + esc(sizeText(v.bytes)) + '</p>' + lab(lim ? f(J.limit, { n: E.num(lim) }) : J.noLimit, 'px-lim'),
          kick(f(J.count, { i: st.j + 1 })) + '<h2 class="px-name">' + esc(it.name) + '</h2>' + '<p class="px-needs"><b>' + esc(J.needs) + ':</b> ' + it.needs.map(esc).join(' ') + '</p>' +
            '<div id="pxSliders" data-group="1">' + slider('pxA', D.across.length - 1, st.ja[0], J.labAcross, acrossText(v.across), st.jok) + slider('pxB', D.bits.length - 1, st.ja[1], J.labBits, bitsText(v.bits), st.jok) + '</div>' + msg(m) +
            row(st.jok ? btn('next', nl, 0, 1) : btn('send', sending ? J.sending : J.send, 0, 1, null, sending)), 'px-job'),
        spot: st.jok || v.ok ? null : '#pxSliders', spotTag: S.tagDrag,
        acts: { send: function () {
            sending = true; st.sends++;
            setTimeout(function () { sending = false; if (E.judgeJob(st.j, st.ja[0], st.ja[1]).ok) { st.jok = 1; st.jr = 0; snd('fanfare'); } else { st.jt++; st.jr = 1; snd('clunk'); } Shell.save(); Shell.render(); }, Shell.FAST ? 0 : 700);
          },
          next: function () { if (st.j >= 2) { go('out'); return; } st.j++; st.ja = START[st.j].slice(); st.jok = 0; st.jr = 0; st.jt = 0; } },
        input: function (t) {
          if (t.id !== 'pxA' && t.id !== 'pxB') return; st.ja[t.id === 'pxA' ? 0 : 1] = +t.value; st.jr = 0;
          var w = E.judgeJob(st.j, st.ja[0], st.ja[1]), c = $('pxPhoto'), z = $('pxSize'); c.setAttribute('data-n', w.across); c.setAttribute('data-b', w.bits); paintPics();
          $('pxAAt').textContent = acrossText(w.across); $('pxBAt').textContent = bitsText(w.bits); z.textContent = sizeText(w.bytes); z.classList.toggle('px-over', w.big); $('pxMsg').innerHTML = '';
        },
        auto: function () {
          if (st.jok) return ['[data-act="next"]'];
          return st.ja[0] !== ans.ai ? [{ slide: '#pxA', to: ans.ai }] : st.ja[1] !== ans.bi ? [{ slide: '#pxB', to: ans.bi }] : ['[data-act="send"]'];
        } };
    },
    out: function () {
      var O = S.out;
      return { chip: 4, job: O.job, help: O.help, stage: big(O.big) + say(st.sends <= 3 ? O.sayBest : f(O.say, { n: st.sends })) + row(btn('more', O.go, 0, 1)),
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
        stage: kick(f(F.count, { i: x.i + 1 })) + two(pair(sheet(rows), grid(x.ok ? E.flat(rows) : ft.grid, { act: x.found ? '' : 'cell', marks: mk })), msg(m) + (x.found && !x.ok ? pal(4, -1) : '') + backRow(x.ok ? btn('next', nl, 0, 1) : '')),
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

  /* the two pictures beside the first of the three questions */
  function qpic(name) {
    if (name !== 'pair') return '';
    return '<div class="px-qpic"><figure>' + pic(D.across[0], 24) + '<figcaption>' + esc(S.double.capA) + '</figcaption></figure><figure>' + pic(D.across[1], 24) + '<figcaption>' + esc(S.double.capB) + '</figcaption></figure></div>';
  }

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
  function stepKey() { return st.scr === 'job' ? 'job-' + st.j : MAIN.indexOf(st.scr) >= 0 ? st.scr : ''; }
  var STEPS = ['run', 'paint', 'bits', 'look', 'count', 'double', 'detail', 'depth', 'ladder', 'size', 'brief', 'job-0', 'job-1', 'job-2', 'out'];
  function jump(s, key) {
    var m = /^job-(\d)$/.exec(key), at = STEPS.indexOf(key), after = function (k) { return at > STEPS.indexOf(k); }, done = { val: '', tries: 0, ok: 1 }; if (at < 0) return;
    s.hok = 1; s.hk = 2; s.scr = m ? 'job' : key; s.shown = 0; s.run = after('run') ? 1 : 0;
    if (after('paint')) { s.g = E.flat(D.pics4.toad); s.pok = 1; s.pm = []; }
    ['bits', 'count', 'ladder'].forEach(function (k) { if (after(k)) s.t[k] = { val: '', tries: 0, ok: 1 }; });
    if (after('look')) { s.la = 0; s.lseen = 1; } if (after('depth')) { s.db = 0; s.dseen = 1; }
    if (after('size')) { s.sz = 2; s.t.sa = done; s.t.sb = { val: '', tries: 0, ok: 1 }; }
    if (m) { s.j = +m[1]; s.ja = START[s.j].slice(); s.jok = 0; s.jr = 0; s.jt = 0; s.sends = s.j; }
    if (key === 'out') { s.j = 2; s.jok = 1; s.sends = 3; }
  }
  var wrongDone = {};
  function wrong() {   /* wrong tries at each place, for the wrong-answer walk. Returns the steps, or nothing. */
    var s = st.scr, key = s, steps = null, x, t, no = [{ type: '#pxNum', text: '1' }, '[data-act="check"]'], i;
    if (s === 'hook') { if (!st.hok && !st.hm) steps = ['[data-act="name"][data-arg="' + (st.hk ? 2 : 1) + '"]']; key = s + st.hk; if (st.hk > 0 && st.hk < D.hook.length - 1) steps = null; if (!st.hok && st.hk === 0 && st.hb[1] && !wrongDone.hookUp) { wrongDone.hookUp = 1; return ['#pxSharp', '#pxSharp', '#pxSharp', '#pxSharp', '[data-act="name"][data-arg="2"]']; } }
    else if (s === 'paint') { if (!st.pok && st.pc < 0 && !st.pn) { steps = [cellSel(FROM), '[data-act="col"][data-arg="0"]']; for (i = FROM; i < 64; i++) steps.push(cellSel(i)); steps.push('[data-act="check"]'); } }
    else if (s === 'bits' || s === 'ladder' || s === 'count') { t = st.t[s]; key = s + t.tries; if (!t.ok && t.tries < (s === 'count' ? 2 : 1)) steps = no; }
    else if (s === 'size') { t = st.sz === 0 ? st.t.sa : st.t.sb; key = s + st.sz + t.tries; if (st.sz < 2 && !t.ok && t.tries < (st.sz ? 2 : 1)) steps = no; }
    else if (s === 'job') { key = s + st.j + '-' + st.jt; if (!st.jok && st.jt < (st.j === 0 ? D.tellAfter : 1) && !E.judgeJob(st.j, st.ja[0], st.ja[1]).ok) steps = ['[data-act="send"]']; }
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
    name: 'j1-08', key: 'j1l8-', S: S, first: 'hook', firstScreens: ['hook', 'about'], quiet: ['hook', 'about', 'run'], menu: 'x-menu', screens: SCREENS, pic: qpic,
    fresh: function () {
      return { hk: 0, hb: [0, 0, 0, 0], hm: 0, hok: 0, run: 0, g: E.machineGrid(D.pics4.toad, D.machineRows), pc: -1, pn: 0, pm: [], pok: 0,
        t: { bits: newT(), count: newT(), ladder: newT(), sa: newT(), sb: newT() }, la: D.across.length - 1, lseen: 0, db: D.bits.length - 1, dseen: 0, dq: newQ(), sz: 0,
        j: 0, ja: START[0].slice(), jr: 0, jt: 0, jok: 0, sends: 0, x: {} };
    },
    isMain: function (s) { return MAIN.indexOf(s) >= 0; },
    isExtra: function (s) { return /^x-/.test(s); },
    busy: function () { return sending; },
    fit: function (over) { var b = document.body; b.classList.remove('px-s', 'px-xs'); if (over()) { b.classList.add('px-s'); if (over()) b.classList.add('px-xs'); } },
    onLoad: function (s) {
      if (!s.x) s.x = {};
      if (s.x.beat && s.x.beat.ph === 1) s.x.beat.ph = 0;        /* a timed round does not carry over a reload */
      var m = /at_([a-z]+(?:-[a-z0-9]+)?)/.exec(Shell.FLAG);     /* test flag: at_depth opens that step with the steps before it done */
      if (m) jump(s, m[1]);
      if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu';
    },
    onLeave: function () { if (st.scr === 'x-beat' && st.x.beat && st.x.beat.ph === 1) st.x.beat.ph = 0; },
    info: function () { return { step: stepKey(), x: st.x, sends: st.sends }; }
  });
  window.Lesson = { steps: STEPS, firstScreens: ['hook', 'about'], extras: X.tiles.map(function (t) { return t.id; }), mid: 'depth', plan: P, wrong: wrong,
    lateAt: function (i) { return i.scr === 'depth'; },
    place: function () { return JSON.stringify([st.scr, st.hk, st.g, st.t, st.la, st.db, st.sz, st.j, st.ja, st.x]); } };
})();
