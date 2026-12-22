/* J2 Lesson 8, The Bake Sale Mystery: the screens. Every word comes from strings.js and every judgement from engine.js.
   Main part: hook, about, then MAIN in order. More to try: ten activities, in any order. The end questions are the shell's own screens. */
(function () {
  'use strict';
  var S = window.STRINGS, E = window.BakeEngine, D = S.data, X = S.x, P = E.plan(Shell.who);
  var MAIN = ['faults', 'breakit', 'sort', 'build', 'merge', 'point', 'jack', 'link', 'key', 'bill', 'guess', 'old', 'new1', 'out'];
  var COLS = D.cols, ORD = E.orders(), ORD9 = E.orders9(), SARAH = E.rowsOf('pupil', D.sarah), CUPS = E.rowsOf('cake', D.cupcake);
  var FAULTS = E.faultCells().map(function (c) { return c[0] + ',' + COLS.indexOf(c[1]); });
  var TABS = ['pupils', 'cakes', 'orders'], FIVE = { five: 1 }, sending = false;
  /* right first go: each scored task counts once. A miss anywhere in the task takes it off the tally. */
  var FG = ['faults', 'breakit', 'sort', 'build', 'merge', 'point', 'link', 'key', 'bill', 'old', 'new1'];
  function fgMiss(k) { st.fg[k] = 0; }
  function fgWin(k) { if (st.fg[k] == null) st.fg[k] = 1; }
  function freshMain() {
    return { hk: { got: [], m: '' }, fa: { got: [], miss: 0, m: '', mk: '' }, br: { ch: [], asks: 0, m: '', row: 0, who: 0, ok: 0 }, so: { pick: D.sortPairs.map(function () { return ''; }), n: 0, first: -1, ok: 0, bad: [], chg: [] },
      bu: { at: {}, sel: '', built: 0, bad: 0 }, mg: { sel: -1, gone: [], m: '', cm: -1, ph: 0, miss: 0 }, pt: { ph: 0, hit: null, miss: 0 }, jk: { pick: 0, m: '' }, lk: { i: 0, p: 0, c: 0, m: '', bp: 0, bc: 0, bad: 0 },
      ky: { ok: 0, bad: '' }, bl: newT(), gs: 0, ol: { ch: [], asks: 0, v: '', at: 0, row: 0, ok: 0 }, nw: { ok: 0, m: '' }, fg: {}, x: {} };
  }

  /* ---------- small builders ---------- */
  function say(t, cls) { return '<p class="say' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function big(t, cls) { return '<p class="big' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function kick(t) { return '<div class="kicker">' + esc(t) + '</div>'; }
  function lab(t, cls) { return '<p class="lab' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function stem(t) { return '<h2 class="stem">' + esc(t) + '</h2>'; }
  function row(h) { return '<div class="row">' + h + '</div>'; }
  function msg(h) { return '<div id="bkMsg">' + (h || '') + '</div>'; }
  function two(l, r, cls) { return '<div class="bk-two' + (cls ? ' ' + cls : '') + '"><div class="bk-l">' + l + '</div><div class="bk-r">' + r + '</div></div>'; }
  function card(k, lines, cls) { return '<div class="card' + (cls ? ' ' + cls : '') + '">' + kick(k) + lines.map(function (l) { return say(l); }).join('') + '</div>'; }
  function setSpot(sel, tag) { var c = Shell.cur(); c.spot = sel; c.spotTag = tag; Shell.spot(); }
  function readOn(b) { return { job: f(S.readOn.job, { b: b }), help: f(S.readOn.help, { b: b }) }; }
  function has(a, v) { return a.indexOf(v) >= 0; }
  function pickOf(id, items, cls) { return '<div class="pick' + (cls ? ' ' + cls : '') + '" id="' + id + '">' + items.join('') + '</div>'; }
  function nextOnly(to) { return { next: function () { go(to); } }; }
  function autoNext() { return ['[data-act="next"]']; }

  /* ---------- tables ---------- */
  /* a cell is plain text, or { h: html, cls } */
  function cb(act, arg, text, cls, off) { return { h: '<button class="bk-c' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" data-arg="' + arg + '"' + (off ? ' disabled' : '') + '>' + esc(text) + '</button>' }; }
  function rb(act, r) { return { h: '<button class="bk-c bk-rb" data-act="' + act + '" data-arg="' + r + '" aria-label="' + esc(S.rowNo + ' ' + r) + '">' + r + '</button>' }; }
  function mark(t, cls) { return { h: esc(t), cls: cls }; }
  function tbl(id, heads, rows, o) {
    o = o || {};
    var h = '<table class="bk-t words' + (o.cls ? ' ' + o.cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '><tr>' + heads.map(function (t, c) {
      var w = o.wrap ? esc(t).replace(' ', '<br>') : esc(t);
      return '<th class="' + (o.hiCol === c ? 'bk-hc ' : '') + 'solid">' + (o.headAct ? '<button class="bk-hb" data-act="' + o.headAct + '" data-arg="' + c + '">' + w + '</button>' : w) + '</th>';
    }).join('') + '</tr>';
    rows.forEach(function (r) {
      h += '<tr' + (r.cls ? ' class="' + r.cls + '"' : '') + (r.act ? ' data-act="' + r.act + '" data-arg="' + r.arg + '"' : '') + '>' + r.cells.map(function (c, ci) {
        var own = c && c.h != null, cc = ((o.hiCol === ci ? 'bk-hc ' : '') + (own && c.cls ? c.cls + ' ' : '') + 'solid');
        return '<td class="' + cc + '">' + (own ? c.h : esc(c)) + '</td>';
      }).join('') + '</tr>';
    });
    return h + '</table>';
  }
  /* the messy sheet. o.rows = which rows. o.row(r) → { cls, act }. o.cell(r, col, ci, text) → her own cell. o.price(r) → a changed price. */
  function sheet(o) {
    o = o || {};
    var rows = (o.rows || ORD.map(function (x) { return x.id; })).map(function (r) {
      var ro = o.row ? o.row(r) || {} : {};
      return { cls: ro.cls, act: ro.act, arg: r, cells: [ro.act ? rb(ro.act, r) : mark(r, 'bk-n')].concat(COLS.map(function (c, ci) {
        var t = E.cell(r, c, o.price ? o.price(r) : null); return (o.cell ? o.cell(r, c, ci, t) : null) || t;
      })) };
    });
    return lab(o.lab || S.sheetLab) + tbl('bkSheet', [S.rowNo].concat(S.heads), rows, { cls: o.live ? '' : 'words' });
  }
  function pupilsT(o) {
    o = o || {};
    var list = D.pupils.concat(o.five ? [D.newPupil] : []).concat(o.extra || []), heads = (o.plain ? [] : [S.pupilNo]).concat([S.heads[0], S.heads[1]]);
    var rows = list.map(function (p, i) { var bad = o.clash && has(o.clash.ids, p.id); return { cls: o.hiRow === i ? (o.rowCls || 'bk-on') : '', cells: (o.plain ? [] : [String(p.id)]).concat([bad && o.clash.k === 'n' ? mark(p.n, 'bk-badc') : p.n, bad && o.clash.k === 'f' ? mark(p.f, 'bk-badc') : p.f]) }; });
    return '<div class="bk-tab"' + (o.miss ? ' data-act="miss" data-arg="pupils"' : '') + '>' + lab(S.tables.pupils) + tbl('bkPupils', heads, rows, { cls: (o.whole ? 'bk-all ' : '') + (o.headAct ? '' : 'words'), headAct: o.headAct || '', hiCol: o.hiCol, wrap: 1 }) + '</div>';
  }
  function cakesT(o) {
    o = o || {};
    var heads = (o.plain ? [] : [S.cakeNo]).concat([S.heads[2], S.heads[3]]);
    var rows = D.cakes.map(function (c, i) {
      var changed = o.price && c.id === D.cupcake, p = E.money(changed ? o.price : c.p);
      return { cls: o.hiRow === i ? (o.rowCls || 'bk-on') : '', cells: (o.plain ? [] : [String(c.id)]).concat([c.n, o.priceAct ? cb('cprice', c.id, p) : changed ? mark(p, 'bk-ok') : p]) };
    });
    return '<div class="bk-tab">' + lab(S.tables.cakes) + tbl('bkCakes', heads, rows, { cls: (o.whole ? 'bk-all ' : '') + (o.priceAct ? '' : 'words'), hiCol: o.hiCol, wrap: 1 }) + '</div>';
  }
  /* o.list = the orders to show; a part not filled in yet is null and shows as a question mark */
  function ordersT(o) {
    o = o || {};
    function q(v) { return v == null ? mark('?', 'bk-q') : String(v); }
    var list = o.list || ORD9, rows = o.dots ? [{ cls: 'bk-dots', cells: ['…', '…', '…', '…'] }] : [];
    list.forEach(function (x, i) { rows.push({ cls: (o.hi != null && o.hi === x.id) || (o.hiLast && i === list.length - 1) || (o.hiPupil && x.pupil === o.hiPupil) ? 'bk-on' : '', cells: [q(x.id), q(x.pupil), q(x.cake), q(x.q)] }); });
    return '<div class="bk-tab"' + (o.miss ? ' data-act="miss" data-arg="orders"' : '') + '>' + lab(S.tables.orders) + tbl('bkOrders', [S.orderNo, S.pupilNo, S.cakeNo, S.heads[4]], rows, { cls: 'words', hiCol: o.hiCol, wrap: 1 }) + '</div>';
  }
  function three(o) { o = o || {}; return '<div class="bk-three"><div class="bk-col">' + pupilsT(o.p) + cakesT(o.c) + '</div>' + ordersT(o.o) + '</div>'; }
  function qpic(name) { return name === 'three' ? '<div class="bk-qpic">' + three({ p: FIVE }) + '</div>' : ''; }

  /* ---------- a question with a typed number: a hint after one miss, the working after two. Nobody is ever stuck. ---------- */
  function newT() { return { val: '', tries: 0, ok: 0 }; }
  function typedScr(o) {
    var q = o.q, t = o.t, told = !t.ok && t.tries >= 2, fin = t.ok || told, nl = o.nextLab || S.next, T = S.typed, R = readOn(nl);
    var m = fin ? o.fin(t.ok) : t.tries ? say(T.no + ' ' + q.how, 'new verdict no') : '';
    var go1 = fin ? btn('next', nl, 0, 1) : '<button data-act="check" data-enter="1"' + (t.val ? ' data-want="1"' : ' disabled') + '>' + esc(S.check) + '</button>';
    var right = (o.kick ? kick(o.kick) : '') + stem(q.q) + (o.say ? say(o.say) : '') + '<div class="bk-type">' + lab(T.lab) + '<input type="text" id="bkNum" inputmode="decimal" maxlength="7" autocomplete="off" value="' + esc(t.val) + '"' + (fin ? ' disabled' : '') + ' aria-label="' + esc(T.lab) + '"></div>' + msg(m) + (o.back ? backRow(go1) : row(go1));
    return { chip: o.chip, job: fin ? R.job : T.job, help: fin ? R.help : t.tries ? [T.readQ, q.how, T.doIt] : o.help, state: (o.pre || '') + (t.ok ? 'k' : told ? 't' : t.tries ? 'n' : ''),
      stage: two(o.left, right), spot: fin || t.val ? null : '#bkNum', spotTag: S.tagType, focus: fin ? null : '#bkNum',
      acts: { check: function () { if (E.typedRight(t.val, q.a)) { t.ok = 1; if (o.fg) fgWin(o.fg); snd('ding'); if (o.onOk) o.onOk(); } else { t.tries++; t.val = ''; if (o.fg) fgMiss(o.fg); snd('thud'); } }, next: o.next, back: back },
      input: function (el) {
        if (el.id !== 'bkNum') return; t.val = el.value.replace(/[^\d.£]/g, '').slice(0, 7); if (el.value !== t.val) el.value = t.val;
        var b = document.querySelector('#stage [data-act="check"]'); if (b) { b.disabled = !t.val; b.toggleAttribute('data-want', !!t.val); } setSpot(t.val ? null : '#bkNum', S.tagType); Shell.save();
      },
      auto: function () { return fin ? autoNext() : E.typedRight(t.val, q.a) ? ['[data-act="check"]'] : [{ type: '#bkNum', text: String(q.a) }]; } };
  }

  /* ---------- sorting headings into tables: click a heading, then its table. After two misses the heading is placed for her. ---------- */
  function newSort(n) { var at = []; for (var i = 0; i < n; i++) at.push(-1); return { sel: -1, at: at, miss: 0, m: '', w: -1 }; }
  function sortHome(o, i) { for (var t = 0; t < o.tabs.length; t++) if (o.judge(i, t)) return t; return 0; }
  function sortBoxes(o, fin) {
    var a = o.a;
    return '<div class="bk-boxes' + (fin ? ' words' : '') + '" id="bkBoxes"' + (fin ? '' : ' data-group="' + esc(S.tagTable) + '"') + '>' + o.tabs.map(function (t, ti) {
      var mine = o.heads.filter(function (h, i) { return a.at[i] === ti; });
      var inner = '<strong>' + esc(t) + '</strong>' + (mine.length ? mine.map(function (h) { return '<span>' + esc(h) + '</span>'; }).join('') : '<em>' + esc(S.split.empty) + '</em>');
      return fin ? '<div class="bk-box">' + inner + '</div>' : '<button class="bk-box" data-act="tab" data-arg="' + ti + '">' + inner + '</button>';
    }).join('') + '</div>';
  }
  function sortDone(a) { return a.at.every(function (t) { return t >= 0; }); }
  function sorter(o) {
    var a = o.a, T = o.T, Sp = S.split, placed = a.at.filter(function (t) { return t >= 0; }).length;
    var tray = pickOf('bkHeads', o.heads.map(function (h, i) { return a.at[i] >= 0 ? '' : '<button data-act="head" data-arg="' + i + '"' + (a.sel === i ? ' class="on"' : '') + '>' + esc(h) + '</button>'; }), 'bk-heads');
    var m = a.m === 'ok' ? say(o.why[a.w], 'new verdict ok') : a.m === 'no' ? say(Sp.no, 'new verdict no') : a.m === 'told' ? say(f(Sp.told, { t: o.tabs[a.at[a.w]] }), 'new verdict no') + say(o.why[a.w], 'new') : '';
    var scr = { chip: o.chip, job: a.sel < 0 ? T.job0 : T.job1, help: T.help, state: 'p' + placed + (a.sel >= 0 ? 's' + a.sel : '') + a.m + a.miss,
      stage: say(T.say) + tray + sortBoxes(o, false) + msg(m) + (o.back ? backRow() : ''), spot: a.sel < 0 ? '#bkHeads' : '#bkBoxes', spotTag: a.sel < 0 ? S.tagHead : S.tagTable,
      acts: {
        head: function (i) { a.sel = +i; a.m = ''; a.miss = 0; snd('tick'); },
        tab: function (t) {
          if (a.sel < 0) return; t = +t;
          if (o.judge(a.sel, t)) { a.at[a.sel] = t; a.w = a.sel; a.sel = -1; a.m = 'ok'; a.miss = 0; snd('ding'); }
          else if (++a.miss >= 2) { a.at[a.sel] = sortHome(o, a.sel); a.w = a.sel; a.sel = -1; a.m = 'told'; a.miss = 0; snd('clunk'); }
          else { a.m = 'no'; snd('thud'); }
          if (sortDone(a) && o.done) o.done();
        },
        back: back
      },
      auto: function () { var i = a.sel >= 0 ? a.sel : a.at.indexOf(-1), tab = '[data-act="tab"][data-arg="' + sortHome(o, i) + '"]'; return a.sel >= 0 ? [tab] : ['[data-act="head"][data-arg="' + i + '"]', tab]; } };
    return scr;
  }
  function gLab(n) { return n === 1 ? S.guess.opt1 : f(S.guess.optAt, { n: n }); }

  /* ---------- the main lesson ---------- */
  var SCREENS = {
    hook: function () {
      var H = S.hook, a = st.hk, fin = a.got.length >= SARAH.length - 1, R = readOn(S.next);
      var n = a.got.reduce(function (t, r) { return t + ORD[r - 1].q; }, ORD[SARAH[0] - 1].q), count = lab(f(H.countAt, { n: n }), 'bk-count');
      var left = sheet({ live: !fin, row: function (r) { return { cls: r === SARAH[0] || has(a.got, r) ? 'bk-on' : '', act: fin ? '' : 'row' }; } });
      if (fin) return { chip: 0, job: R.job, help: R.help, state: 'k', stage: two(left, big(H.bigEnd, 'new') + say(H.sayEnd, 'new') + count + row(btn('next', S.next, 0, 1))), acts: nextOnly('about'), auto: autoNext };
      var m = { yes: H.yes, sam: H.sam, other: H.other, first: H.first }[a.m];
      return { chip: 0, job: H.job, help: H.help, state: 'h' + a.got.length + a.m, stage: two(left, big(H.big) + say(H.say) + count + msg(m ? say(m, 'new verdict ' + (a.m === 'yes' ? 'ok' : 'no')) : '')),
        spot: '#bkSheet', spotTag: S.tagRow,
        acts: { row: function (r) {
          r = +r; var v = has(a.got, r) ? 'first' : E.judgeHook(r);
          if (v === 'yes') { a.got.push(r); snd(a.got.length >= SARAH.length - 1 ? 'fanfare' : 'ding'); } else snd('thud');
          a.m = v;
        } },
        auto: function () { return ['#bkSheet tr[data-arg="' + SARAH.filter(function (r, i) { return i && !has(a.got, r); })[0] + '"]']; } };
    },
    about: function () {
      var A = S.about;
      return { chip: 0, job: A.job, help: A.help, stage: card(A.kicker, A.lines) + row(btn('go', S.start, 0, 1)), acts: { go: function () { go('faults'); Shell.firstDone(); } }, auto: function () { return ['[data-act="go"]']; } };
    },

    /* Part 1 */
    /* Part 1: break the sheet */
    faults: function () {
      var F = S.faults, a = st.fa, fin = a.got.length >= FAULTS.length, R = readOn(S.next), nf = FAULTS.filter(function (k) { return !has(a.got, k); })[0];
      var left = sheet({ rows: SARAH, live: !fin, row: function (r) { return { cls: r === SARAH[0] ? 'bk-on' : '' }; },
        cell: function (r, c, ci, t) { var k = r + ',' + ci, got = has(a.got, k); return fin ? (got ? mark(t, 'bk-ok') : null) : cb('cell', k, t, got ? 'bk-ok' : a.mk === k ? 'bk-mark' : '', got); } });
      var count = lab(f(F.countAt, { n: a.got.length }), 'bk-count'), kinds = a.got.map(function (k) { return COLS[+k.split(',')[1]]; });
      var did = lab(F.didLab) + '<div class="bk-dids">' + [['name', F.didName], ['price', F.didPrice], ['form', F.didForm]].map(function (d) { var on = has(kinds, d[0]); return '<span class="solid bk-did' + (on ? ' on' : '') + '">' + (on ? esc(d[1]) : '?') + '</span>'; }).join('') + '</div>';
      if (fin) return { chip: 1, job: R.job, help: R.help, state: 'k', stage: two(left, big(F.bigEnd, 'new') + say(F.sayEnd, 'new') + count + did + row(btn('next', S.next, 0, 1))), acts: nextOnly('breakit'), auto: autoNext };
      var good = /^(name|price|form)$/.test(a.m), m = { name: F.yesName, price: F.yesPrice, form: F.yesForm, same: F.same, many: F.many, row1: F.row1 }[a.m];
      var more = good ? '' : a.mk ? F.marked : a.miss >= 2 ? f(F.hint, { c: S.heads[+nf.split(',')[1]] }) : '';
      return { chip: 1, job: F.job, help: F.help, state: 'f' + a.got.length + '-' + a.miss + a.m, stage: two(left, say(F.say) + count + did + msg(m ? say(m, 'new verdict ' + (good ? 'ok' : 'no')) + (more ? say(more, 'new') : '') : '')),
        spot: '#bkSheet', spotTag: S.tagCell,
        acts: { cell: function (k) {
          var r = +k.split(',')[0], col = COLS[+k.split(',')[1]];
          if (r !== SARAH[0] && E.isFault(r, col)) { a.got.push(k); a.m = col; a.miss = 0; a.mk = ''; if (a.got.length >= FAULTS.length) { fgWin('faults'); snd('fanfare'); } else snd('ding'); return; }
          a.m = r === SARAH[0] ? 'row1' : col === 'many' ? 'many' : 'same'; if (++a.miss >= 3) a.mk = nf; fgMiss('faults'); snd('thud');
        } },
        auto: function () { return ['[data-act="cell"][data-arg="' + nf + '"]']; } };
    },
    /* she moves Jack to 9B herself, then asks the sheet. Miss a row and the sheet gives two answers. */
    breakit: function () {
      var B = S.breakit, a = st.br, R = readOn(S.next), mine = E.rowsOf('pupil', D.breakPupil), fm = function (r) { return '[data-act="form"][data-arg="' + r + '"]'; };
      var left = sheet({ live: !a.ok, row: function (r) { return { cls: a.ok && has(mine, r) ? 'bk-onr' : '' }; },
        cell: function (r, c, ci, t) { if (c !== 'form') return null; var on = has(a.ch, r), v = on ? D.breakForm : t; return a.ok ? (on ? mark(v, 'bk-ok') : null) : cb('form', r, v, on ? 'bk-ok' : a.row === r ? 'bk-mark' : ''); } });
      if (a.ok) return { chip: 1, job: R.job, help: R.help, state: 'k', stage: two(left, lab(B.askQ) + big(B.bigEnd, 'new') + say(B.sayEnd, 'new') + say(B.sayEnd2, 'new') + row(btn('next', S.next, 0, 1))), acts: nextOnly('sort'), auto: autoNext };
      var j = E.breakJudge(a.ch), ready = j.v === 'ok', need = j.row || mine[0];
      var m = a.m === 'none' ? say(B.none, 'new verdict no') : a.m === 'already' ? say(B.already, 'new verdict no') : a.m === 'other' ? say(f(B.other, { n: E.cell(a.who, 'name') }), 'new verdict no')
        : a.m === 'half' ? lab(B.askQ) + say(f(B.halfAt, { a: E.formsOf(D.breakPupil, a.ch).join(' and ') }), 'new verdict no') + say(B.halfSay, 'new') + (a.row ? say(B.marked, 'new') : '') : '';
      return { chip: 1, job: B.job, help: B.help, state: 'b' + a.ch.join('.') + a.m + a.asks + '-' + a.row, stage: two(left, big(B.big) + say(B.say) + row(btn('ask', B.ask, 0, ready)) + msg(m)),
        spot: ready ? null : a.asks ? fm(need) : '#bkSheet', spotTag: S.tagForm,
        acts: {
          form: function (r) {
            r = +r; var i = a.ch.indexOf(r);
            if (i >= 0) { a.ch.splice(i, 1); a.m = ''; snd('tick'); return; }
            if (String(E.shown(r, 'form')) === D.breakForm) { a.m = 'already'; snd('thud'); return; }
            a.ch.push(r); a.m = ''; if (a.row === r) a.row = 0; snd('tick');
          },
          ask: function () {
            var v = E.breakJudge(a.ch); a.m = v.v;
            if (v.v === 'ok') { a.ok = 1; a.m = ''; fgWin('breakit'); snd('fanfare'); return; }
            snd('thud'); if (v.v === 'none') return;
            fgMiss('breakit'); a.asks++; a.who = v.row; a.row = v.v === 'half' && a.asks >= 2 ? v.row : 0;
          }
        },
        auto: function () { return a.ch.filter(function (r) { return !has(mine, r); }).concat(mine.filter(function (r) { return !has(a.ch, r); })).map(fm).concat(['[data-act="ask"]']); } };
    },
    /* four pairs of cells, one Check: which kind of trouble is each pair? */
    sort: function () {
      var T = S.sort, a = st.so, R = readOn(S.next), kindOf = function (i) { return E.sortKind(D.sortPairs[i]); };
      var cards = P.sort.map(function (i) {
        var pr = D.sortPairs[i], wrongNow = has(a.bad, i) && !has(a.chg, i), lock = a.ok || (a.n > 0 && !has(a.bad, i));
        var cells = [pr[0], pr[1]].map(function (r) { return '<span class="solid"><em>' + esc(S.rowNo + ' ' + r) + '</em>' + esc(E.cell(r, pr[2])) + '</span>'; }).join('');
        var picks = lock ? '<p class="bk-kindok">' + esc(a.pick[i] === 'R' ? T.r : T.i) + '</p>'
          : '<div class="pick bk-kind" id="bkK' + i + '">' + [['R', T.r], ['I', T.i]].map(function (o) { return '<button data-act="kind" data-arg="' + i + ':' + o[0] + '"' + (a.pick[i] === o[0] ? ' class="on"' : '') + '>' + esc(o[1]) + '</button>'; }).join('') + '</div>';
        var why = wrongNow && a.bad.length < 3 ? say(a.pick[i] === 'R' ? T.whyI : T.whyR, 'new verdict no') : '';
        return '<div class="bk-pc' + (lock ? ' bk-good' : wrongNow ? ' bk-bad' : '') + '">' + lab(S.heads[COLS.indexOf(pr[2])]) + '<div class="bk-pcells">' + cells + '</div>' + picks + why + '</div>';
      }).join('');
      var grid = '<div class="bk-pcs" id="bkCards">' + cards + '</div>', score = lab(f(T.scoreAt, { n: a.first }), 'bk-count');
      if (a.ok) return { chip: 1, job: R.job, help: R.help, state: 'k', stage: grid + score + big(T.bigEnd, 'new') + say(T.sayEnd, 'new') + row(btn('next', S.next, 0, 1)), acts: nextOnly('build'), auto: autoNext };
      var left = a.bad.filter(function (i) { return !has(a.chg, i); }), blank = P.sort.filter(function (i) { return !a.pick[i]; }), ready = !left.length && !blank.length;
      var m = a.n ? score + (a.bad.length >= 3 ? say(T.nudge, 'new') : '') : '';
      return { chip: 1, job: a.n ? T.fix : T.job, help: T.help, state: 's' + a.pick.join('-') + a.n + a.chg.join(''),
        stage: '<div class="bk-defs">' + say(T.rSay) + say(T.iSay) + '</div>' + grid + row(btn('check', S.check, 0, ready, null, !ready)) + msg(m),
        spot: ready ? null : '#bkK' + (left.length ? left[0] : blank[0]), spotTag: S.tagChoose,
        acts: {
          kind: function (v) { var i = +v.split(':')[0], k = v.split(':')[1]; if (a.pick[i] === k) return; a.pick[i] = k; if (has(a.bad, i) && !has(a.chg, i)) a.chg.push(i); snd('tick'); },
          check: function () {
            var sc = E.sortScore(a.pick); a.n++; if (a.first < 0) a.first = sc;
            a.chg = []; a.bad = D.sortPairs.map(function (p, i) { return i; }).filter(function (i) { return a.pick[i] !== kindOf(i); });
            if (!a.bad.length) { a.ok = 1; fgWin('sort'); snd('fanfare'); } else { fgMiss('sort'); snd('thud'); }
          }
        },
        auto: function () { var steps = []; D.sortPairs.forEach(function (p, i) { if (a.pick[i] !== kindOf(i)) steps.push('[data-act="kind"][data-arg="' + i + ':' + kindOf(i) + '"]'); }); return steps.concat(['[data-act="check"]']); } };
    },

    /* Part 2: build the tables */
    /* her own split, built from the real cells of the sheet. A wrong split shows what it would do. */
    build: function () {
      var B = S.build, a = st.bu, R = readOn(S.next), all = COLS.every(function (c) { return a.at[c]; }), hname = function (c) { return S.heads[COLS.indexOf(c)]; };
      if (a.built) {
        var j = E.buildJudge(a.at), T = E.buildTables(a.at), ok = j.v === 'ok';
        var tabs = '<div class="bk-three bk-built">' + TABS.map(function (t) {
          var x = T[t];
          if (!x.cols.length) return '<div class="bk-tab">' + lab(S.tables[t]) + '<p class="bk-none">' + esc(S.split.empty) + '</p></div>';
          var rows = x.rows.map(function (cells) { return { cells: cells.map(function (v, k) { return !ok && j.tab === t && x.cols[k] === j.col ? mark(v, 'bk-badc') : v; }) }; });
          return '<div class="bk-tab">' + lab(S.tables[t] + ' · ' + f(B.rowsAt, { n: x.rows.length })) + tbl('', x.cols.map(hname), rows, { cls: 'words', wrap: 1 }) + '</div>';
        }).join('') + '</div>';
        if (ok) return { chip: 2, job: R.job, help: R.help, state: 'k', stage: two(tabs, big(B.bigEnd, 'new') + say(B.sayEnd, 'new') + say(B.sayEnd2, 'new') + row(btn('next', S.next, 0, 1))), acts: nextOnly('merge'), auto: autoNext };
        var h = j.col ? hname(j.col) : '', m = j.v === 'one' ? say(B.one, 'new verdict no') + say(B.oneSay, 'new') : j.v === 'again' ? say(f(B.again, { h: h }), 'new verdict no') + say(B.againSay, 'new')
          : say(f(B.rows, { h: h, t: B.things[j.tab] }), 'new verdict no') + say(f(B.rowsSay, { T: S.tables[j.tab], n: j.n }), 'new');
        if (a.bad >= 2) m += say(f(B.home, { h: hname(j.wrong[0]), t: S.tables[D.homes[j.wrong[0]]] }), 'new');
        return { chip: 2, job: B.jobFix, help: B.helpFix, state: 'x' + a.bad, stage: two(tabs, msg(m) + row(btn('change', B.change, 0, 1))), acts: { change: function () { a.built = 0; snd('tick'); } }, auto: function () { return ['[data-act="change"]']; } };
      }
      var hb = function (c) { return '<button data-act="head" data-arg="' + c + '"' + (a.sel === c ? ' class="on"' : '') + '>' + esc(hname(c)) + '</button>'; }, hsel = function (c) { return '[data-act="head"][data-arg="' + c + '"]'; };
      var tray = COLS.filter(function (c) { return !a.at[c]; });
      var boxes = '<div class="bk-tbx" id="bkBoxes" data-group="' + esc(S.tagTable) + '">' + TABS.map(function (t) {
        var inb = COLS.filter(function (c) { return a.at[c] === t; });
        return '<div class="bk-tb" data-act="tab" data-arg="' + t + '"><button class="bk-boxb" data-act="tab" data-arg="' + t + '">' + esc(S.tables[t]) + '</button>' + (inb.length ? '<div class="pick bk-in">' + inb.map(hb).join('') + '</div>' : '<em>' + esc(S.split.empty) + '</em>') + '</div>';
      }).join('') + '</div>';
      return { chip: 2, job: a.sel ? B.job1 : all ? B.jobB : B.job0, help: all && !a.sel ? B.helpB : B.help, state: 'p' + COLS.map(function (c) { return (a.at[c] || '-').charAt(0); }).join('') + a.sel,
        stage: say(B.say) + (tray.length ? pickOf('bkHeads', tray.map(hb), 'bk-heads') : '') + boxes + row(btn('go', B.go, 0, all && !a.sel, null, !all)),
        spot: a.sel ? '#bkBoxes' : all ? null : '#bkHeads', spotTag: a.sel ? S.tagTable : S.tagHead,
        acts: {
          head: function (c) { a.sel = a.sel === c ? '' : c; snd('tick'); },
          tab: function (t) { if (!a.sel) return; a.at[a.sel] = t; a.sel = ''; snd('clunk'); },
          go: function () { a.built = 1; if (E.buildJudge(a.at).v === 'ok') { fgWin('build'); snd('fanfare'); } else { a.bad++; fgMiss('build'); snd('thud'); } }
        },
        auto: function () {
          var steps = [], wr = COLS.filter(function (c) { return a.at[c] !== D.homes[c]; });
          if (a.sel && !has(wr, a.sel)) steps.push(hsel(a.sel));
          if (has(wr, a.sel)) wr = [a.sel].concat(wr.filter(function (c) { return c !== a.sel; }));
          wr.forEach(function (c) { if (a.sel !== c) steps.push(hsel(c)); steps.push('button.bk-boxb[data-arg="' + D.homes[c] + '"]'); });
          return steps.concat(['[data-act="go"]']);
        } };
    },
    /* her Pupils table has six rows for four pupils: she merges the ones that are one pupil. Then the cupcake with two prices. */
    merge: function () {
      var M = S.merge, a = st.mg, R = readOn(S.next), PR = E.pupilRows(), CR = E.cakeRows(), sel = function (i) { return '#bkPupils tr[data-arg="' + i + '"]'; };
      if (a.ph >= 2) return { chip: 2, job: R.job, help: R.help, state: 'k', stage: two('<div class="bk-lists">' + pupilsT({ plain: 1 }) + cakesT({ plain: 1 }) + '</div>', big(M.bigEnd, 'new') + say(M.sayEnd, 'new') + row(btn('next', S.next, 0, 1))), acts: nextOnly('point'), auto: autoNext };
      if (a.ph === 1) {
        var bad = CR.map(function (c) { return c.ok; }).lastIndexOf(false), cm = a.m === 'keep' ? M.keep : a.m === 'once' ? M.once : '';
        var crows = CR.map(function (c, i) { return { cls: cm && a.cm === i ? 'bk-mark' : '', act: 'crow', arg: i, cells: [cb('crow', i, c.n), E.money(c.p)] }; });
        return { chip: 2, job: M.job2, help: M.help2, state: 'c' + a.m + a.cm,
          stage: two('<div class="bk-lists">' + pupilsT({ plain: 1 }) + '<div class="bk-tab">' + lab(S.tables.cakes) + tbl('bkCakes', [S.heads[2], S.heads[3]], crows, { wrap: 1 }) + '</div></div>', say(M.say2) + say(M.say2b) + msg(cm ? say(cm, 'new verdict no') : '')),
          spot: cm ? '#bkCakes tr[data-arg="' + bad + '"]' : '#bkCakes', spotTag: S.tagRow,
          acts: { crow: function (i) { var v = E.cakeDrop(+i).v; if (v === 'ok') { a.ph = 2; a.m = ''; fgWin('merge'); snd('fanfare'); return; } a.m = v; a.cm = +i; fgMiss('merge'); snd('thud'); } },
          auto: function () { return ['#bkCakes tr[data-arg="' + bad + '"]']; } };
      }
      var left = PR.map(function (p, i) { return i; }).filter(function (i) { return !has(a.gone, i); }), sarahs = left.filter(function (i) { return PR[i].pupil === D.sarah; }), mk = a.miss >= 2 ? sarahs.slice(0, 2) : [];
      var rows = left.map(function (i) { return { cls: a.sel === i ? 'bk-on' : has(mk, i) ? 'bk-mark' : '', act: 'row', arg: i, cells: [cb('row', i, PR[i].n, a.sel === i ? 'bk-sel' : ''), PR[i].f] }; });
      var m = a.m === 'ok' ? say(M.ok, 'new verdict ok') : a.m === 'sam' ? say(M.sam, 'new verdict no') : a.m === 'no' ? say(M.no, 'new verdict no') : '';
      if (m && a.m !== 'ok' && mk.length) m += say(M.marked, 'new');
      var first = has(sarahs, a.sel) ? a.sel : sarahs[0], second = sarahs.filter(function (k) { return k !== first; })[0];
      return { chip: 2, job: M.job, help: M.help, state: 'm' + a.gone.join('') + '.' + a.sel + a.m + a.miss,
        stage: two('<div class="bk-tab">' + lab(S.tables.pupils) + tbl('bkPupils', [S.heads[0], S.heads[1]], rows, { wrap: 1 }) + '</div>', say(M.say) + lab(f(M.countAt, { n: left.length }), 'bk-count') + msg(m)),
        spot: a.miss ? sel(a.sel === first ? second : first) : '#bkPupils', spotTag: S.tagRow,
        acts: { row: function (i) {
          i = +i; if (a.sel < 0) { a.sel = i; a.m = ''; snd('tick'); return; } if (a.sel === i) { a.sel = -1; snd('tick'); return; }
          var x = a.sel, v = E.mergeJudge(x, i), tr = function (k) { var t = E.pupil(PR[k].pupil); return PR[k].n === t.n && PR[k].f === t.f; };
          a.sel = -1; a.m = v;
          if (v !== 'ok') { a.miss++; fgMiss('merge'); snd('thud'); return; }
          a.gone.push(tr(x) ? i : tr(i) ? x : Math.max(x, i)); a.miss = 0; snd('ding');
          if (a.gone.length >= PR.length - D.pupils.length) { a.ph = 1; a.m = ''; }
        } },
        auto: function () { var steps = []; if (a.sel >= 0 && a.sel !== first) steps.push(sel(a.sel)); if (a.sel !== first) steps.push(sel(first)); return steps.concat([sel(second)]); } };
    },
    /* the two words, found on her own clean table */
    /* one cell is where a record meets a field: she finds two, and a miss lights the record and the field she did click */
    point: function () {
      var T = S.point, a = st.pt, R = readOn(S.next), fin = a.ph >= 2, at = D.pointAt;
      var tabs = [{ key: 'pupils', id: 'bkPupils', list: D.pupils, heads: [S.heads[0], S.heads[1]], vals: function (p) { return [p.n, p.f]; } },
        { key: 'cakes', id: 'bkCakes', list: D.cakes, heads: [S.heads[2], S.heads[3]], vals: function (c) { return [c.n, E.money(c.p)]; } }];
      var sel = function (k, id, c) { return '[data-act="cell"][data-arg="' + k + ':' + id + ':' + c + '"]'; };
      var left = '<div class="bk-lists">' + tabs.map(function (t, k) {
        var live = a.ph === k, done = a.ph > k ? at[k] : null, hit = live && a.hit ? a.hit : null;
        var rows = t.list.map(function (x) {
          return { cls: done && x.id === done.id ? 'bk-onr' : hit && x.id === hit.id ? 'bk-on' : '', cells: t.vals(x).map(function (v, c) {
            return live ? cb('cell', k + ':' + x.id + ':' + c, v, hit && x.id === hit.id && c === hit.c ? 'bk-mark' : '') : mark(v, done && x.id === done.id && c === done.c ? 'bk-ok' : ''); }) };
        });
        return '<div class="bk-tab">' + lab(S.tables[t.key]) + tbl(t.id, t.heads, rows, { cls: live ? '' : 'words', hiCol: done ? done.c : hit ? hit.c : -1, wrap: 1 }) + '</div>';
      }).join('') + '</div>';
      if (fin) return { chip: 2, job: R.job, help: R.help, state: 'k', stage: two(left, big(T.bigEnd, 'new') + say(T.sayEnd, 'new') + row(btn('next', S.next, 0, 1))), acts: nextOnly('jack'), auto: autoNext };
      var t = tabs[a.ph], g = at[a.ph], rec = function (id) { return t.vals(t.list.filter(function (x) { return x.id === id; })[0]); };
      var m = a.hit ? say(f(T.noAt, { r: rec(a.hit.id)[0], f: t.heads[a.hit.c] }), 'new verdict no')
        : a.ph ? say(f(T.okAt, { r: tabs[0].vals(E.pupil(at[0].id))[0], f: tabs[0].heads[at[0].c], v: tabs[0].vals(E.pupil(at[0].id))[at[0].c] }), 'new verdict ok') : '';
      return { chip: 2, job: f(T.jobAt, { r: rec(g.id)[0], f: t.heads[g.c] }), help: [f(T.help1At, { r: rec(g.id)[0] }), f(T.help2At, { f: t.heads[g.c] }), T.help3],
        state: 'r' + a.ph + (a.hit ? a.hit.id + '-' + a.hit.c : '') + (a.miss >= 2 ? 'n' : ''), stage: two(left, big(T.big) + msg(m)),
        spot: a.miss >= 2 ? sel(a.ph, g.id, g.c) : '#' + t.id, spotTag: S.tagCell,
        acts: { cell: function (arg) {
          var p = String(arg).split(':'), id = +p[1], c = +p[2];
          if (id === g.id && c === g.c) { a.ph++; a.hit = null; a.miss = 0; if (a.ph >= 2) { fgWin('point'); snd('fanfare'); } else snd('ding'); }
          else { a.hit = { id: id, c: c }; a.miss++; fgMiss('point'); snd('thud'); }
        } },
        auto: function () { return [sel(a.ph, g.id, g.c)]; } };
    },

    /* Part 3: link the tables */
    /* a question with no right answer: two pupils have the same name, so names cannot link an order to a pupil */
    jack: function () {
      var J = S.jack, a = st.jk, R = readOn(S.next), five = D.pupils.concat([D.newPupil]);
      var note = '<div class="bk-note words">' + lab(J.noteLab) + '<p>' + esc(J.note) + '</p></div>';
      if (a.pick) return { chip: 3, job: R.job, help: R.help, state: 'k', stage: two(pupilsT({ five: 1, hiCol: 0 }), note + big(J.bigEnd, 'new') + say(J.sayEnd, 'new') + say(J.sayEnd2, 'new') + row(btn('next', S.next, 0, 1))), acts: nextOnly('link'), auto: autoNext };
      var rows = five.map(function (p) { return { act: 'who', arg: p.id, cells: [cb('who', p.id, p.n), p.f] }; });
      return { chip: 3, job: J.job, help: J.help, state: 'j' + a.m, stage: two('<div class="bk-tab">' + lab(S.tables.pupils) + tbl('bkPupils', [S.heads[0], S.heads[1]], rows, { wrap: 1 }) + '</div>', big(J.big) + note + msg(a.m ? say(J.notJack, 'new verdict no') : '')),
        spot: '#bkPupils', spotTag: S.tagRow,
        acts: { who: function (id) { if (E.namesakes(E.pupil(+id).n).length > 1) { a.pick = +id; snd('clunk'); } else { a.m = 1; snd('thud'); } } },
        auto: function () { return ['#bkPupils tr[data-arg="' + D.breakPupil + '"]']; } };
    },
    /* two orders to link by number. A wrong number sends the bill to the wrong pupil. */
    link: function () {
      var L = S.link, a = st.lk, R = readOn(S.next), n = D.linkOrders.length;
      if (a.i >= n) return SCREENS.key();
      var id = D.linkOrders[a.i], o = ORD9[id - 1], ready = a.p && a.c;
      var list = ORD9.map(function (x) { var k = D.linkOrders.indexOf(x.id); return k < a.i ? x : { id: x.id, pupil: k === a.i ? a.p || null : null, cake: k === a.i ? a.c || null : null, q: x.q }; });
      var note = '<div class="bk-note words">' + lab(f(L.noteAt, { i: id })) + '<p>' + esc(L.notes[a.i]) + '</p></div>';
      var nums = function (act, pid, t, max, cur) { var b = []; for (var k = 1; k <= max; k++) b.push('<button data-act="' + act + '" data-arg="' + k + '"' + (cur === k ? ' class="on"' : '') + '>' + k + '</button>'); return '<div class="bk-pk">' + lab(t) + pickOf(pid, b, 'bk-nums') + '</div>'; };
      var now = ready ? '<p class="bk-now">' + esc(f(L.nowAt, { i: id, who: f(L.whoAt, { n: E.pupil(a.p).n, f: E.pupil(a.p).f }), what: f(L.whatAt, { q: o.q, c: E.cake(a.c).n }) })) + '</p>' : '';
      var m = a.m === 'ok' ? say(f(L.ok, { i: D.linkOrders[a.i - 1] }), 'new verdict ok') : a.m === 'pupil' ? say(f(L.noPupil, { n: E.pupil(a.bp).n }), 'new verdict no') : a.m === 'twin' ? say(L.noTwin, 'new verdict no')
        : a.m === 'cake' ? say(f(L.noCake, { c: E.cake(a.bc).n.toLowerCase() }), 'new verdict no') : '';
      if (m && a.m !== 'ok' && a.bad >= 2) m += say(a.m === 'cake' ? L.nudgeCake : L.nudge, 'new');
      return { chip: 3, job: L.job, help: L.help, state: 'l' + a.i + a.p + a.c + a.m + a.bad,
        stage: two(three({ p: FIVE, o: { list: list, hi: id } }), (a.i || a.m ? '' : say(L.say)) + note + '<div class="bk-pks">' + nums('p', 'bkP', S.pupilNo, D.pupils.length + 1, a.p) + nums('c', 'bkC', S.cakeNo, D.cakes.length, a.c) + '</div>' + now + row(btn('save', L.save, 0, ready, null, !ready)) + msg(m)),
        spot: !a.p ? '#bkP' : !a.c ? '#bkC' : null, spotTag: S.tagChoose,
        acts: {
          p: function (k) { a.p = +k; a.m = ''; snd('tick'); },
          c: function (k) { a.c = +k; a.m = ''; snd('tick'); },
          save: function () {
            var v = E.linkJudge(id, a.p, a.c);
            if (v === 'ok') { a.i++; a.p = 0; a.c = 0; a.m = 'ok'; if (a.i >= n) { fgWin('link'); snd('fanfare'); st.ky.hi = 1; go('key'); } else snd('ding'); return; }
            a.m = v; a.bp = a.p; a.bc = a.c; a.bad++; fgMiss('link'); snd('thud'); if (v === 'cake') a.c = 0; else a.p = 0;
          }
        },
        auto: function () { var steps = []; if (a.p !== o.pupil) steps.push('[data-act="p"][data-arg="' + o.pupil + '"]'); if (a.c !== o.cake) steps.push('[data-act="c"][data-arg="' + o.cake + '"]'); return steps.concat(['[data-act="save"]']); } };
    },
    /* which field can be the key? A field that repeats shows the rows that clash. */
    /* she arrives here straight from the last saved order: the finished tables stay on screen, and the next job is already hers */
    key: function () {
      var K = S.key, a = st.ky, R = readOn(S.next), clash = a.bad ? { ids: E.keyClash(a.bad), k: a.bad } : null;
      if (a.ok) return { chip: 3, job: R.job, help: R.help, state: 'k', stage: two(three({ p: { five: 1, hiCol: 0 }, c: { hiCol: 0 }, o: { hiCol: 0 } }), big(K.bigEnd, 'new') + say(K.sayEnd, 'new') + say(K.sayEnd2, 'new') + row(btn('next', S.next, 0, 1))), acts: nextOnly('bill'), auto: autoNext };
      return { chip: 3, job: K.job, help: K.help, state: 'y' + a.bad + (a.hi ? 'h' : ''),
        stage: two(three({ p: { five: 1, headAct: 'kf', clash: clash } }), (a.hi ? say(S.link.bigEnd, 'new verdict ok') : '') + big(K.big) + msg(a.bad ? say(a.bad === 'n' ? K.noN : K.noF, 'new verdict no') : '')),
        spot: a.bad ? '[data-act="kf"][data-arg="0"]' : '#bkPupils tr:first-child', spotTag: S.tagHead,
        acts: { kf: function (c) { var k = ['id', 'n', 'f'][+c]; a.hi = 0; if (!E.keyClash(k).length) { a.ok = 1; a.bad = ''; fgWin('key'); snd('fanfare'); } else { a.bad = k; fgMiss('key'); snd('thud'); } } },
        auto: function () { return ['[data-act="kf"][data-arg="0"]']; } };
    },

    /* Part 4: test it */
    bill: function () {
      var B = S.bill, t = st.bl;
      /* right → straight on to the price rise; only a pupil who is told the answer stops here, to read the working */
      return typedScr({ chip: 4, fg: 'bill', q: { q: B.stem, how: B.how, a: E.bill(D.sarah) / 100 }, t: t, say: B.say, help: B.help, left: three({ p: FIVE, o: { hiPupil: t.tries && !t.ok ? D.sarah : 0 } }),
        next: function () { go('guess'); }, onOk: function () { go('guess'); }, fin: function () { return say(S.typed.told + ' ' + B.work, 'new verdict no'); } });
    },
    /* the old sheet shows what it charged her, with the wrong price marked; then the price rise and her guess */
    guess: function () {
      var G = S.guess, bad = E.faultCells().filter(function (c) { return c[1] === 'price'; })[0][0];
      return { chip: 4, job: G.job, help: G.help, stage: two(sheet({ lab: S.oldLab, cell: function (r, c, ci, t) { return r === bad && c === 'price' ? mark(t, 'bk-badc') : null; } }),
        say(S.bill.sayEnd) + big(G.big) + stem(G.stem) + pickOf('bkPick', D.guessOpts.map(function (n) { return '<button data-act="guess" data-arg="' + n + '">' + esc(gLab(n)) + '</button>'; }))),
        spot: '#bkPick', spotTag: S.tagChoose, acts: { guess: function (n) { st.gs = +n; snd('tick'); go('old'); } }, auto: function () { return ['[data-act="guess"][data-arg="' + CUPS.length + '"]']; } };
    },
    /* she changes the price on the old sheet herself, and says when she is done. A missed cell leaves the sheet disagreeing. */
    old: function () {
      var O = S.old, a = st.ol, R = readOn(S.next), pc = function (r) { return '[data-act="price"][data-arg="' + r + '"]'; };
      var left = sheet({ lab: S.oldLab, live: !a.ok, price: function (r) { return has(a.ch, r) ? D.newPrice : null; },
        cell: function (r, c, ci, t) { var on = has(a.ch, r); return c !== 'price' ? null : a.ok ? (on ? mark(t, 'bk-ok') : null) : cb('price', r, t, on ? 'bk-ok' : a.row === r ? 'bk-mark' : ''); } });
      var count = lab(f(O.countAt, { n: a.ch.length }), 'bk-count');
      if (a.ok) return SCREENS.new1();
      var j = E.oldJudge(a.ch), ready = j.v === 'ok', need = j.v === 'extra' ? j.extra[0] : j.missed[0];
      var m = a.v === 'none' ? O.none : a.v === 'missed' ? f(O.missed, { r: a.at, p: E.cell(a.at, 'price') }) : a.v === 'extra' ? f(O.extra, { r: a.at }) : '';
      return { chip: 4, job: O.job, help: O.help, state: 'o' + a.ch.join('.') + a.v + a.asks + '-' + a.row,
        stage: two(left, big(S.guess.big) + count + row(btn('done', O.done, 0, ready)) + msg(m ? say(m, 'new verdict no') + (a.row && a.v === 'missed' ? say(O.marked, 'new') : '') : '')),
        spot: ready ? null : a.asks ? pc(need) : '#bkSheet', spotTag: S.tagPrice,
        acts: {
          price: function (r) { r = +r; var i = a.ch.indexOf(r); if (i >= 0) a.ch.splice(i, 1); else a.ch.push(r); a.v = ''; if (a.row === r) a.row = 0; snd('tick'); },
          done: function () {
            if (!a.ch.length) { a.v = 'none'; snd('thud'); return; }
            var v = E.oldJudge(a.ch);
            if (v.v === 'ok') { a.ok = 1; a.v = ''; fgWin('old'); snd('ding'); go('new1'); return; }
            a.v = v.v; a.at = v.v === 'extra' ? v.extra[0] : v.missed[0]; a.asks++; a.row = a.asks >= 2 || v.v === 'extra' ? a.at : 0; fgMiss('old'); snd('thud');
          }
        },
        auto: function () { return j.extra.concat(j.missed).map(pc).concat(['[data-act="done"]']); } };
    },
    new1: function () {
      var N = S.new1, a = st.nw, R = readOn(S.next);
      if (a.ok) {
        var brows = E.bills(D.newPrice).map(function (b) { return { cells: [String(b.id), b.n, E.money(b.was), b.now !== b.was ? mark(E.money(b.now), 'bk-ok') : E.money(b.now)] }; });
        var bt = '<div class="bk-tab bk-bills">' + lab(N.billsLab) + tbl('bkBills', [S.pupilNo, S.heads[0]].concat(N.billHeads), brows, { cls: 'words', wrap: 1 }) + '</div>';
        return { chip: 4, job: R.job, help: R.help, state: 'k', stage: two(three({ p: FIVE, c: { price: D.newPrice } }), big(N.bigEnd, 'new') + say(N.sayEnd, 'new') + bt + row(btn('next', S.next, 0, 1))), acts: nextOnly('out'), auto: autoNext };
      }
      var m = { noCake: N.noCake, noOrders: N.noOrders, noPupils: N.noPupils }[a.m];
      return { chip: 4, job: N.job, help: N.help, state: 'n' + a.m, stage: two(three({ p: { five: 1, miss: 1 }, c: { priceAct: 1 }, o: { miss: 1 } }), big(S.old.bigEnd, m ? '' : 'new') + (m ? '' : say(st.gs === CUPS.length ? S.old.guessOk : f(S.old.guessNo, { g: gLab(st.gs || 1) }), 'new')) + msg(m ? say(m, 'new verdict no') : '')), spot: '#bkCakes', spotTag: S.tagCell,
        acts: { cprice: function (id) { if (+id === D.cupcake) { a.ok = 1; a.m = ''; fgWin('new1'); snd('fanfare'); } else { a.m = 'noCake'; fgMiss('new1'); snd('thud'); } }, miss: function (w) { a.m = w === 'pupils' ? 'noPupils' : 'noOrders'; fgMiss('new1'); snd('thud'); } },
        auto: function () { return ['[data-act="cprice"][data-arg="' + D.cupcake + '"]']; } };
    },
    out: function () {
      var O = S.out, n = FG.filter(function (k) { return st.fg[k] === 1; }).length;
      return { chip: 4, job: O.job, help: O.help, stage: big(O.big) + say(O.say) + say(O.say2) + lab(f(O.fgAt, { n: n, m: FG.length }), 'bk-count') + row(btn('next', S.next, 0, 1)), acts: nextOnly('x-menu'), auto: autoNext };
    }
  };

  /* ---------- More to try ---------- */
  function newQ() { return { i: 0, pick: -1, right: 0 }; }
  var BASE = {
    parts: function () { return { i: 0, r: 0, bad: [], ok: 0 }; },
    findkey: function () { return { i: 0, ok: 0, bad: -1 }; },
    library: function () { return newSort(D.lib.heads.length); },
    once: function () { return { i: 0, t: newT() }; },
    follow: function () { return { q: newQ() }; },
    same: function () { return { i: 0, r: 0, pick: -1 }; },
    add: function () { return { i: 0, step: 0, first: 0, bad: [], m: '' }; },
    badkeys: function () { return { i: 0, sel: -1, ok: 0, m: '', pr: null }; },
    helpers: function () { return { got: [], miss: 0, m: '', mk: '', t: 0 }; },
    own: function () { return { s: 0, k: -1, sel: [], bad: -1 }; }
  };
  function xs(id) { var x = st.x[id]; if (!x) { x = st.x[id] = BASE[id](); x.n = 0; x.play = 0; x.ph = 0; } return x; }
  function replayX(id) { var o = st.x[id], x = BASE[id](); x.n = o.n; x.play = o.play + 1; x.ph = 0; if (o.best) x.best = o.best; st.x[id] = x; }
  function finish(x) { x.ph = 1; x.n++; snd('fanfare'); }
  function order(n, plan, play) { return play ? E.replay(n, Shell.who, play) : plan; }
  function backRow(more) { return row((more || '') + btn('back', X.back, 1)); }
  function back() { go('x-menu'); }
  function endScr(text, id, extra) {
    return { chip: 5, job: X.jobEnd, help: X.helpEnd, state: 'end', stage: big(text) + (extra || '') + backRow(btn('again', X.again, 0, 1)), acts: { again: function () { replayX(id); }, back: back }, auto: function () { return []; } };
  }
  function withBack(o) {   // Back sits beside the quiz's own button when there is one, so the screen is one row shorter
    var s = o.stage, r = s.lastIndexOf('<div class="row">');
    o.stage = r >= 0 && r > s.lastIndexOf('<div class="opts') && s.slice(-6) === '</div>' ? s.slice(0, -6) + btn('back', X.back, 1) + '</div>' : s + backRow();
    o.acts.back = back; return o;
  }
  function tileNote(id) { var x = st.x[id]; if (!x || !x.n) return ''; return id === 'helpers' && x.best > 1 ? f(X.bestAt, { s: x.best }) : X.doneTag; }

  var EXTRA = {
    'x-menu': function () {
      return { chip: 5, job: X.job, help: X.help,
        stage: '<div class="tiles">' + X.tiles.map(function (t) { var note = tileNote(t.id); return '<button class="tile" data-act="open" data-arg="' + t.id + '"><strong>' + esc(t.t) + '</strong>' + esc(t.d) + (note ? '<small class="tag">' + esc(note) + '</small>' : '') + '</button>'; }).join('') + '</div>',
        acts: { open: function (a) { var x = st.x[a]; if (x && x.ph) replayX(a); go('x-' + a); } }, auto: function () { return []; } };
    },
    'x-parts': function () {
      var T = S.parts, x = xs('parts'), n = D.parts.length;
      if (x.ph) return endScr(f(T.end, { n: x.r }), 'parts');
      var it = D.parts[order(n, P.parts, x.play)[x.i]], last = x.i === n - 1, nl = last ? S.next : T.nextRound, R = readOn(nl);
      var o = it.kind === 0 ? { hiCol: it.at } : it.kind === 1 ? { hiRow: it.at } : { whole: 1 }, t = it.tab === 'pupils' ? pupilsT(o) : cakesT(o);
      var pick = pickOf('bkPick', T.opts.map(function (w, k) { return '<button data-act="pick" data-arg="' + k + '"' + (x.ok || has(x.bad, k) ? ' disabled' : '') + (x.ok && k === it.kind ? ' class="on"' : '') + '>' + esc(w) + '</button>'; }));
      var m = x.ok ? say(S.right + ' ' + T.means[it.kind], 'new verdict ok') : x.bad.length ? say(S.notThat + ' ' + T.means[x.bad[x.bad.length - 1]], 'new verdict no') : '';
      return { chip: 5, job: x.ok ? R.job : T.job, help: x.ok ? R.help : T.help, state: 'r' + x.i + (x.ok ? 'k' : 'n' + x.bad.length),
        stage: two(t, kick(f(T.count, { i: x.i + 1 })) + stem(T.ask) + pick + msg(m) + backRow(x.ok ? btn('next', nl, 0, 1) : '')), spot: x.ok ? null : '#bkPick', spotTag: S.tagChoose,
        acts: { pick: function (k) { k = +k; if (k === it.kind) { x.ok = 1; if (!x.bad.length) x.r++; snd('ding'); } else { x.bad.push(k); snd('thud'); } },
          next: function () { x.ok = 0; x.bad = []; if (last) finish(x); else x.i++; }, back: back },
        auto: function () { return x.ok ? autoNext() : ['[data-act="pick"][data-arg="' + it.kind + '"]']; } };
    },
    'x-findkey': function () {
      var T = S.findkey, x = xs('findkey');
      if (x.ph) return endScr(T.end, 'findkey');
      var K = D.keyTables[x.i], last = x.i === D.keyTables.length - 1, nl = last ? S.next : T.nextTable, R = readOn(nl), good = E.uniqueCols(K.rows)[0], pr = x.bad >= 0 ? E.sharedPair(K.rows, x.bad) : null;
      var rows = K.rows.map(function (r, ri) { return { cells: r.map(function (v, c) { return pr && c === x.bad && has(pr, ri) ? mark(v, 'bk-hi') : x.ok && c === good ? mark(v, 'bk-ok') : v; }) }; });
      var m = x.ok ? say(f(T.yes, { w: K.word }), 'new verdict ok') : pr ? say(f(T.no, { v: K.rows[pr[0]][x.bad] }), 'new verdict no') : '';
      return { chip: 5, job: x.ok ? R.job : T.job, help: x.ok ? R.help : T.help, state: 'k' + x.i + (x.ok ? 'k' : 'n' + x.bad),
        stage: two(lab(T.names[x.i]) + tbl('bkKey', K.heads, rows, { headAct: x.ok ? '' : 'head', cls: x.ok ? 'words' : '' }), kick(f(T.count, { i: x.i + 1 })) + msg(m) + backRow(x.ok ? btn('next', nl, 0, 1) : '')), spot: x.ok ? null : '#bkKey', spotTag: S.tagHead,
        acts: { head: function (c) { c = +c; if (E.sharedPair(K.rows, c)) { x.bad = c; snd('thud'); } else { x.ok = 1; x.bad = -1; snd('ding'); } },
          next: function () { x.ok = 0; x.bad = -1; if (last) finish(x); else x.i++; }, back: back },
        auto: function () { return x.ok ? autoNext() : ['[data-act="head"][data-arg="' + good + '"]']; } };
    },
    'x-library': function () {
      var T = S.library, x = xs('library'), o = { a: x, T: T, heads: D.lib.heads, tabs: D.lib.tabs, why: T.why, chip: 5, back: 1, judge: E.libPlace, done: function () { finish(x); } };
      return x.ph ? endScr(T.end, 'library', sortBoxes(o, true)) : sorter(o);
    },
    'x-once': function () {
      var T = S.once, x = xs('once');
      if (x.ph) return endScr(T.end, 'once');
      var it = D.once[x.i], qs = T.qs[x.i], n = E.changeCount(it), rows = E.rowsOf(it.kind, it.id), last = x.i === D.once.length - 1;
      var q = { q: qs.stem, how: qs.how, a: n, ok: it.old ? T.okOld : T.okNew, work: !it.old ? T.workNew : n === 1 ? f(T.workOld1, { rows: rows[0] }) : f(T.workOld, { rows: rows.join(', '), n: n }) };
      return typedScr({ chip: 5, pre: 'o' + x.i, kick: f(T.count, { i: x.i + 1 }), q: q, t: x.t, help: T.help, back: 1, left: it.old ? sheet({ lab: S.oldLab }) : three({ p: FIVE }),
        fin: function (ok) { return ok ? say(q.ok, 'new verdict ok') : say(S.typed.told + ' ' + q.work, 'new verdict no') + say(f(S.typed.answer, { a: n }), 'new'); },
        next: function () { x.t = newT(); if (last) finish(x); else x.i++; } });
    },
    'x-follow': function () {
      var T = S.follow, x = xs('follow');
      if (x.ph) return endScr(f(T.end, { r: x.q.right }), 'follow');
      return withBack(Shell.quiz(T.qs, x.q, T, 5, S.next, function () { finish(x); }));
    },
    'x-same': function () {
      var T = S.same, x = xs('same'), n = D.same.length;
      if (x.ph) return endScr(f(T.end, { n: x.r }), 'same');
      var pr = D.same[order(n, P.same, x.play)[x.i]], ans = E.same(pr), last = x.i === n - 1, nl = last ? S.next : T.nextPair, R = readOn(nl), done = x.pick >= 0;
      var cards = '<div class="bk-pair words">' + pr.map(function (o) { return '<div class="card">' + lab(T.orderLab) + '<p class="bk-name">' + esc(o.n) + '</p>' + lab(o.id == null ? T.noNum : f(T.numAt, { n: o.id }), o.id == null ? 'bk-dim' : 'bk-count') + '</div>'; }).join('') + '</div>';
      var pick = pickOf('bkPick', T.opts.map(function (w, k) { return '<button data-act="pick" data-arg="' + k + '"' + (done ? ' disabled' : '') + (done && k === ans ? ' class="on"' : '') + '>' + esc(w) + '</button>'; }));
      var m = done ? say(x.pick === ans ? S.right : S.notThat, 'new verdict ' + (x.pick === ans ? 'ok' : 'no')) + say(T.why[ans], 'new') : '';
      return { chip: 5, job: done ? R.job : T.job, help: done ? R.help : T.help, state: 's' + x.i + (done ? 'k' : ''),
        stage: kick(f(T.count, { i: x.i + 1 })) + cards + pick + msg(m) + backRow(done ? btn('next', nl, 0, 1) : ''), spot: done ? null : '#bkPick', spotTag: S.tagChoose,
        acts: { pick: function (k) { x.pick = +k; if (x.pick === ans) { x.r++; snd('ding'); } else snd('thud'); }, next: function () { x.pick = -1; if (last) finish(x); else x.i++; }, back: back },
        auto: function () { return done ? autoNext() : ['[data-act="pick"][data-arg="' + ans + '"]']; } };
    },
    'x-add': function () {
      var T = S.add, x = xs('add');
      if (x.ph) return endScr(T.end, 'add');
      var note = D.addNotes[x.i], rw = E.addRow(x.i), last = x.i === D.addNotes.length - 1, nl = last ? S.next : T.nextOrder, R = readOn(nl), extra = [], built = [], k, a, nn;
      for (k = 0; k <= x.i; k++) {
        a = E.addRow(k); nn = D.addNotes[k];
        if (a.isNew && (k < x.i || x.first)) extra.push({ id: a.pupil, n: nn.who, f: nn.form });
        built.push(k < x.i || x.step > 3 ? a : { id: x.step > 0 ? a.id : null, pupil: x.step > 1 ? a.pupil : null, cake: x.step > 2 ? a.cake : null, q: null });
      }
      var tabs = three({ p: { five: 1, extra: extra }, o: { list: ORD9.slice(-2).concat(built), dots: 1, hiLast: 1 } });
      var head = kick(f(T.count, { i: x.i + 1 })) + '<div class="bk-note words">' + lab(T.noteLab) + '<p>' + esc(T.notes[x.i]) + '</p></div>';
      if (rw.isNew && !x.first) {
        return { chip: 5, job: T.jobFirst, help: T.helpFirst, state: 'a' + x.i + 'f' + x.bad.length,
          stage: two(tabs, head + stem(T.ask) + pickOf('bkPick', E.replay(T.firstOptions.length, Shell.who, x.play + 1).map(function (i) { return '<button data-act="first" data-arg="' + i + '"' + (has(x.bad, i) ? ' disabled' : '') + '>' + esc(T.firstOptions[i]) + '</button>'; }), 'bk-colpick') + msg(x.bad.length ? say(T.firstNo, 'new verdict no') : '') + backRow()),
          spot: '#bkPick', spotTag: S.tagChoose,
          acts: { first: function (i) { i = +i; if (i === 0) { x.first = 1; x.bad = []; x.m = 'fy'; snd('ding'); } else { x.bad.push(i); snd('thud'); } }, back: back },
          auto: function () { return ['[data-act="first"][data-arg="0"]']; } };
      }
      var pupils = D.pupils.concat([D.newPupil]).concat(extra).map(function (p) { return p.id; });
      var opts = [[rw.id - 1, rw.id, rw.id + 1], pupils, D.cakes.map(function (c) { return c.id; }), note.qOpts][x.step], want = [rw.id, rw.pupil, rw.cake, note.q][x.step], fin = x.step > 3;
      var pick = fin ? '' : lab([S.orderNo, S.pupilNo, S.cakeNo, S.heads[4]][x.step]) + pickOf('bkPick', opts.map(function (v) { return '<button data-act="num" data-arg="' + v + '"' + (has(x.bad, v) ? ' disabled' : '') + '>' + v + '</button>'; }), 'bk-nums');
      var m = fin ? say(f(T.rowDone, { i: rw.id }), 'new verdict ok') : x.m === 'n' ? say(T.nos[x.step], 'new verdict no') : x.m === 'fy' ? say(T.firstYes, 'new verdict ok') : '';
      return { chip: 5, job: fin ? R.job : T.jobs[x.step], help: fin ? R.help : [T.helpNo, T.helpPupil, T.helpCake, T.helpMany][x.step], state: 'a' + x.i + x.step + x.m + x.bad.length,
        stage: two(tabs, head + pick + msg(m) + backRow(fin ? btn('next', nl, 0, 1) : '')), spot: fin ? null : '#bkPick', spotTag: S.tagChoose,
        acts: { num: function (v) { v = +v; if (v === want) { x.step++; x.bad = []; x.m = ''; snd(x.step > 3 ? 'ding' : 'tick'); } else { x.bad.push(v); x.m = 'n'; snd('thud'); } },
          next: function () { x.step = 0; x.m = ''; x.bad = []; if (last) finish(x); else x.i++; }, back: back },
        auto: function () { return fin ? autoNext() : ['[data-act="num"][data-arg="' + want + '"]']; } };
    },
    'x-badkeys': function () {
      var T = S.badkeys, x = xs('badkeys'), B = D.bad, n = B.heads.length;
      if (x.ph) return endScr(T.end, 'badkeys');
      var c = order(n, P.bad, x.play)[x.i], pr = E.sharedPair(B.rows, c), h = B.heads[c], last = x.i === n - 1, nl = last ? S.next : T.nextField, R = readOn(nl);
      var rows = B.rows.map(function (r, ri) { return { cells: r.map(function (v, ci) { return ci !== c ? v : x.ok ? mark(v, x.pr && has(x.pr, ri) ? 'bk-ok' : '') : cb('cell', ri, v, x.sel === ri ? 'bk-sel' : ''); }) }; });
      var m = x.ok ? (x.pr ? say(f(T.yes, { v: B.rows[x.pr[0]][c] }), 'new verdict ok') + say(f(T.so, { h: h }), 'new') : say(T.good, 'new verdict ok') + say(T.goodSo, 'new')) : x.m === 'p' ? say(T.noPair, 'new verdict no') : x.m === 'n' ? say(T.noNone, 'new verdict no') : '';
      return { chip: 5, job: x.ok ? R.job : T.job, help: x.ok ? R.help : T.help, state: 'b' + x.i + (x.ok ? 'k' : x.m + (x.sel >= 0 ? 's' : '')),
        stage: two(tbl('bkBad', B.heads, rows, { hiCol: c, cls: x.ok ? 'words' : '' }), kick(f(T.count, { i: x.i + 1 })) + stem(f(T.ask, { h: h })) + (x.ok ? '' : row('<button class="ghost" id="bkNone" data-act="none">' + esc(T.none) + '</button>')) + msg(m) + backRow(x.ok ? btn('next', nl, 0, 1) : '')),
        spot: x.ok ? null : '#bkBad', spotTag: S.tagCell,
        acts: { cell: function (ri) {
            ri = +ri;
            if (x.sel < 0) { x.sel = ri; x.m = ''; snd('tick'); } else if (x.sel === ri) x.sel = -1;
            else if (B.rows[ri][c] === B.rows[x.sel][c]) { x.ok = 1; x.pr = [x.sel, ri]; x.sel = -1; snd('ding'); } else { x.m = 'p'; x.sel = -1; snd('thud'); }
          },
          none: function () { if (pr) { x.m = 'n'; x.sel = -1; snd('thud'); } else { x.ok = 1; x.pr = null; snd('ding'); } },
          next: function () { x.ok = 0; x.pr = null; x.sel = -1; x.m = ''; if (last) finish(x); else x.i++; }, back: back },
        auto: function () { return x.ok ? autoNext() : !pr ? ['#bkNone'] : x.sel === pr[0] ? ['[data-act="cell"][data-arg="' + pr[1] + '"]'] : x.sel >= 0 ? ['[data-act="cell"][data-arg="' + x.sel + '"]'] : ['[data-act="cell"][data-arg="' + pr[0] + '"]', '[data-act="cell"][data-arg="' + pr[1] + '"]']; } };
    },
    'x-helpers': function () {
      var T = S.helpers, x = xs('helpers'), H = D.helpers, sh = E.helpersSheet(E.seedOf(Shell.who, x.play)), all = sh.faults.map(function (c) { return c[0] + ',' + c[1]; }), secs = Math.max(1, Math.round(x.t));
      if (x.ph) return endScr(secs === 1 ? T.end1 : f(T.end, { s: secs }), 'helpers', x.n > 1 && x.isBest ? say(T.endBest) : '');
      var nx = all.filter(function (k) { return !has(x.got, k); })[0];
      var rows = sh.cells.map(function (r, ri) { return { cells: r.map(function (v, ci) { var k = ri + ',' + ci, got = has(x.got, k); return cb('cell', k, v, got ? 'bk-ok' : x.mk === k ? 'bk-mark' : '', got); }) }; });
      var lists = lab(T.listLab) + '<div class="bk-lists"><div>' + lab(T.helperLab) + tbl('', [H.heads[0], H.heads[1]], H.people.map(function (p) { return { cells: [p.n, p.f] }; }), { cls: 'words' }) + '</div><div>' +
        lab(T.stallLab) + tbl('', [H.heads[2], H.heads[3]], H.stalls.map(function (s) { return { cells: [s.n, s.room] }; }), { cls: 'words' }) + '</div></div>';
      var m = { yes: T.yes, no: T.no, hours: T.hours }[x.m];
      return { chip: 5, job: T.job, help: T.help, state: 'h' + x.got.length + '-' + x.miss + x.m,
        stage: two(lists, lab(T.sheetLab) + tbl('bkHelp', H.heads, rows) + lab(f(T.countAt, { n: x.got.length }), 'bk-count') + msg(m ? say(m, 'new verdict ' + (x.m === 'yes' ? 'ok' : 'no')) + (x.m !== 'yes' && x.mk ? say(T.marked, 'new') : '') : '') + backRow(), 'bk-flip'),
        spot: '#bkHelp', spotTag: S.tagCell,
        acts: { cell: function (k) {
            var ri = +k.split(',')[0], ci = +k.split(',')[1];
            if (!E.helperWrong(sh, ri, ci)) { x.m = ci === H.heads.length - 1 ? 'hours' : 'no'; if (++x.miss >= 3) x.mk = nx; snd('thud'); return; }
            x.got.push(k); x.m = 'yes'; x.miss = 0; x.mk = '';
            if (x.got.length >= all.length) { secs = Math.max(1, Math.round(x.t)); x.isBest = !x.best || secs < x.best ? 1 : 0; if (x.isBest) x.best = secs; finish(x); } else snd('ding');
          }, back: back },
        auto: function () { return ['[data-act="cell"][data-arg="' + nx + '"]']; } };
    },
    'x-own': function () {
      var T = S.own, x = xs('own'), O = D.own[x.k];
      if (x.ph) return endScr(T.end, 'own', say(f(T.yes, { w: O.word })));
      if (x.s === 0) return { chip: 5, job: T.job0, help: T.help0, state: 'w0',
        stage: pickOf('bkPick', D.own.map(function (o, k) { return '<button data-act="topic" data-arg="' + k + '">' + esc(o.topic) + '</button>'; }), 'bk-colpick') + backRow(), spot: '#bkPick', spotTag: S.tagChoose,
        acts: { topic: function (k) { x.k = +k; x.s = 1; x.sel = []; x.redo = 0; snd('tick'); }, back: back }, auto: function () { return ['[data-act="topic"][data-arg="0"]']; } };
      var enough = x.sel.length >= 3, uq = function (cs) { return E.uniqueCols(O.rows.map(function (r) { return cs.map(function (c) { return r[c]; }); })).length > 0; }, stuck = x.redo && !uq(x.sel), want = enough && !stuck;
      /* she came back from a table with no key field: help now sends her to add one, not round the same loop */
      if (x.s === 1) return { chip: 5, job: stuck ? T.job1b : T.job1, help: stuck ? T.help1b : T.help1, state: 'w1-' + x.sel.join('') + (stuck ? 'r' : ''),
        stage: say(T.say1) + pickOf('bkPick', O.fields.map(function (w, i) { return '<button data-act="field" data-arg="' + i + '"' + (has(x.sel, i) ? ' class="on"' : '') + '>' + esc(w) + '</button>'; })) + backRow('<button id="bkDone" data-act="done"' + (want ? ' data-want="1"' : enough ? '' : ' disabled') + '>' + esc(T.doneBtn) + '</button>'),
        spot: want ? null : '#bkPick', spotTag: S.tagChoose,
        acts: { field: function (i) { i = +i; if (has(x.sel, i)) x.sel = x.sel.filter(function (v) { return v !== i; }); else { x.sel.push(i); x.sel.sort(function (p, q) { return p - q; }); } snd('tick'); },
          done: function () { x.s = 2; x.bad = -1; }, back: back },
        auto: function () { var i = !has(x.sel, 0) ? 0 : want ? -1 : stuck ? O.fields.map(function (w, k) { return k; }).filter(function (k) { return !has(x.sel, k) && uq([k]); })[0] : enough ? -1 : O.fields.map(function (w, k) { return k; }).filter(function (k) { return !has(x.sel, k); })[0]; return i < 0 ? ['#bkDone'] : ['[data-act="field"][data-arg="' + i + '"]']; } };
      var data = O.rows.map(function (r) { return x.sel.map(function (c) { return r[c]; }); }), good = E.uniqueCols(data), pr = x.bad >= 0 ? E.sharedPair(data, x.bad) : null;
      var rows = data.map(function (r, ri) { return { cells: r.map(function (v, c) { return pr && c === x.bad && has(pr, ri) ? mark(v, 'bk-hi') : v; }) }; });
      var m = pr ? say(f(T.no, { v: data[pr[0]][x.bad] }), 'new verdict no') + (good.length ? '' : say(T.noAdd, 'new')) : '';
      return { chip: 5, job: T.job2, help: T.help2, state: 'w2-' + x.bad,
        stage: two(lab(T.tableLab) + tbl('bkKey', x.sel.map(function (c) { return O.fields[c]; }), rows, { headAct: 'head' }), msg(m) + backRow(btn('change', T.change, 1))), spot: x.bad >= 0 && !good.length ? '[data-act="change"]' : '#bkKey', spotTag: x.bad >= 0 && !good.length ? S.tagPress : S.tagHead,
        acts: { head: function (c) { c = +c; if (E.sharedPair(data, c)) { x.bad = c; snd('thud'); } else finish(x); }, change: function () { x.redo = !good.length; x.s = 1; x.bad = -1; }, back: back },
        auto: function () { return good.length ? ['[data-act="head"][data-arg="' + good[0] + '"]'] : ['[data-act="change"]']; } };
    }
  };
  Object.keys(EXTRA).forEach(function (k) { SCREENS[k] = EXTRA[k]; });

  /* the helpers clock: it only runs while she is playing and the lesson is not paused */
  setInterval(function () { var x = window.st && st.x && st.x.helpers; if (x && !x.ph && st.scr === 'x-helpers' && Shell.live()) x.t += 0.25; }, 250);

  /* ---------- where she is, for the test tools ---------- */
  var STEPS = MAIN.slice();
  function stepKey() { return has(MAIN, st.scr) ? st.scr : ''; }
  function dupRows() { var PR = E.pupilRows(); return PR.map(function (p, i) { return i; }).filter(function (i) { var t = E.pupil(PR[i].pupil); return PR[i].n !== t.n || PR[i].f !== t.f; }); }
  function jump(s, key) {
    var at = STEPS.indexOf(key), after = function (k) { return at > STEPS.indexOf(k); }, F0 = freshMain(); if (at < 0) return;
    Object.keys(F0).forEach(function (k) { if (k !== 'x') s[k] = F0[k]; });
    s.scr = key; s.shown = 0; s.hk = { got: SARAH.slice(1), m: '' };
    if (after('faults')) s.fa.got = FAULTS.slice();
    if (after('breakit')) { s.br.ch = E.rowsOf('pupil', D.breakPupil); s.br.ok = 1; }
    if (after('sort')) { s.so.pick = D.sortPairs.map(function (p) { return E.sortKind(p); }); s.so.n = 1; s.so.first = D.sortPairs.length; s.so.ok = 1; }
    if (after('build')) { COLS.forEach(function (c) { s.bu.at[c] = D.homes[c]; }); s.bu.built = 1; }
    if (after('merge')) { s.mg.gone = dupRows(); s.mg.ph = 2; }
    if (after('point')) s.pt.ph = 2;
    if (after('jack')) s.jk.pick = D.breakPupil;
    if (after('link')) s.lk.i = D.linkOrders.length;
    if (after('key')) s.ky.ok = 1;
    if (after('bill')) s.bl = { val: '', tries: 0, ok: 1 };
    if (after('guess')) s.gs = CUPS.length;
    if (after('old')) { s.ol.ch = CUPS.slice(); s.ol.ok = 1; }
    if (after('new1')) s.nw.ok = 1;
  }
  var wrongDone = {};
  function wrong() {   /* wrong tries at each place, for the wrong-answer walk. Returns the steps, or nothing. */
    var s = st.scr, key = s, steps = null, x = st.x[s.slice(2)], cell = function (k) { return '[data-act="cell"][data-arg="' + k + '"]'; }, no = [{ type: '#bkNum', text: '9' }, '[data-act="check"]'], a, c, pr;
    var fm = function (r) { return '[data-act="form"][data-arg="' + r + '"]'; }, ask = '[data-act="ask"]', pc = function (r) { return '[data-act="price"][data-arg="' + r + '"]'; }, num = function (k, n) { return '[data-act="' + k + '"][data-arg="' + n + '"]'; };
    var prow = function (i) { return '#bkPupils tr[data-arg="' + i + '"]'; };
    var put = function (c, t) { return ['[data-act="head"][data-arg="' + c + '"]', 'button.bk-boxb[data-arg="' + t + '"]']; };
    if (s === 'hook') { if (!st.hk.got.length && !st.hk.m) steps = ['#bkSheet tr[data-arg="5"]', '#bkSheet tr[data-arg="2"]', '#bkSheet tr[data-arg="1"]']; }
    else if (s === 'faults') { if (!st.fa.got.length && !st.fa.miss) steps = [cell('3,2'), cell('6,4'), cell('1,0')]; }
    else if (s === 'breakit') {
      a = st.br;
      if (a.ok) steps = null;
      else if (!a.asks && !a.ch.length && !a.m) { key = s + 1; steps = [fm(1)]; }
      else if (!a.asks && a.m === 'already') { key = s + 2; steps = [ask]; }
      else if (!a.asks && a.m === 'none') { key = s + 3; steps = [fm(4), ask]; }
      else if (a.asks === 1 && a.m === 'other') { key = s + 4; steps = [fm(4), fm(2), ask]; }
    }
    else if (s === 'sort') {
      a = st.so; var flip = function (i, right) { var k = E.sortKind(D.sortPairs[i]); return '[data-act="kind"][data-arg="' + i + ':' + (right ? k : k === 'R' ? 'I' : 'R') + '"]'; };
      /* two cards wrong on the first check, so the walk pictures the reasons (four wrong, the nudge, was walked on 21 Dec: shots/f2) */
      if (!a.n && !a.pick.join('')) { key = s + 1; steps = D.sortPairs.map(function (p, i) { return flip(i, i > 1); }).concat(['[data-act="check"]']); }
    }
    else if (s === 'build') {
      a = st.bu; key = s + a.bad + a.built;
      if (!a.bad && !a.built && !Object.keys(a.at).length) steps = [].concat.apply([], COLS.map(function (c) { return put(c, 'orders'); })).concat(['[data-act="go"]']);
      else if (a.bad === 1 && a.built) steps = ['[data-act="change"]'].concat(put('name', 'pupils'), put('form', 'pupils'), put('cake', 'cakes'), put('price', 'pupils'), ['[data-act="go"]']);
      else if (a.bad === 2 && a.built) steps = ['[data-act="change"]'].concat(put('price', 'orders'), ['[data-act="go"]']);
    }
    else if (s === 'merge') {
      a = st.mg;
      if (!a.ph && !a.gone.length && !a.miss && a.sel < 0) { key = s + 1; steps = [prow(0), prow(4)]; }
      else if (!a.ph && !a.gone.length && a.miss === 1) { key = s + 2; steps = [prow(1), prow(3)]; }
      else if (a.ph === 1 && !a.m) { key = s + 3; steps = ['#bkCakes tr[data-arg="0"]']; }
      else if (a.ph === 1 && a.m === 'keep') { key = s + 4; steps = ['#bkCakes tr[data-arg="1"]']; }
    }
    else if (s === 'point') { a = st.pt; key = s + a.ph; if (a.ph < 2 && !a.hit && !a.miss) steps = ['[data-act="cell"][data-arg="' + (a.ph ? '1:1:1' : '0:2:0') + '"]']; }
    else if (s === 'jack') { if (!st.jk.pick && !st.jk.m) steps = [prow(D.sarah)]; }
    else if (s === 'link') {
      a = st.lk;
      if (a.i === 0 && !a.bad) { key = s + 1; steps = [num('p', 1), num('c', 2), '[data-act="save"]']; }
      else if (a.i === 0 && a.bad === 1) { key = s + 2; steps = [num('p', 3), num('c', 1), '[data-act="save"]']; }
      else if (a.i === 1 && a.bad === 2) { key = s + 3; steps = [num('p', D.breakPupil), num('c', 3), '[data-act="save"]']; }
    }
    else if (s === 'key') { a = st.ky; if (!a.ok && !a.bad) { key = s + 1; steps = ['[data-act="kf"][data-arg="1"]']; } else if (!a.ok && a.bad === 'n') { key = s + 2; steps = ['[data-act="kf"][data-arg="2"]']; } }
    else if (s === 'bill') { a = st.bl; key = s + a.tries; if (!a.ok && a.tries < 2) steps = no; }
    else if (s === 'guess') { steps = ['[data-act="guess"][data-arg="' + D.guessOpts[0] + '"]']; }
    else if (s === 'old') {
      a = st.ol;
      if (a.ok) steps = null;
      else if (!a.asks && !a.ch.length && !a.v) { key = s + 1; steps = ['[data-act="done"]']; }
      else if (!a.asks && a.v === 'none') { key = s + 2; steps = [pc(1), pc(2), '[data-act="done"]']; }
      else if (a.asks === 1 && a.v === 'extra') { key = s + 3; steps = [pc(2), pc(3), pc(4), '[data-act="done"]']; }
    }
    else if (s === 'new1') { if (!st.nw.ok && !st.nw.m) steps = ['.bk-tab[data-arg="orders"]', '.bk-tab[data-arg="pupils"]', '[data-act="cprice"][data-arg="2"]']; }
    else if (!x || x.ph) steps = null;
    else if (s === 'x-parts') { if (x.i === 0 && !x.ok && !x.bad.length) steps = ['[data-act="pick"][data-arg="' + ((D.parts[order(D.parts.length, P.parts, x.play)[0]].kind + 1) % 3) + '"]']; }
    else if (s === 'x-findkey') { if (x.i === 0 && !x.ok && x.bad < 0) steps = ['[data-act="head"][data-arg="0"]']; }
    else if (s === 'x-library') { if (x.at.indexOf(-1) === 0 && x.sel < 0 && !x.m) steps = ['[data-act="head"][data-arg="2"]', '[data-act="tab"][data-arg="0"]', '[data-act="tab"][data-arg="2"]']; }
    else if (s === 'x-once') { key = s + x.i + x.t.tries; if (x.i === 0 && !x.t.ok && x.t.tries < 2) steps = no; }
    else if (s === 'x-same') { if (x.i === 0 && x.pick < 0) steps = ['[data-act="pick"][data-arg="' + ((E.same(D.same[order(D.same.length, P.same, x.play)[0]]) + 1) % 3) + '"]']; }
    else if (s === 'x-add') { a = E.addRow(x.i); key = s + x.i + (a.isNew && !x.first ? 'f' : x.step); if (!x.bad.length) { if (a.isNew && !x.first) steps = ['[data-act="first"][data-arg="1"]']; else if (x.i === 0 && x.step < 4) steps = ['[data-act="num"][data-arg="' + [a.id + 1, 1, 3, 9][x.step] + '"]']; } }
    else if (s === 'x-badkeys') { c = order(D.bad.heads.length, P.bad, x.play)[x.i]; pr = E.sharedPair(D.bad.rows, c); key = s + x.i; if (x.i === 0 && !x.ok && !x.m && x.sel < 0 && pr) steps = ['#bkNone', cell(pr[0]), cell(pr[0] === 0 ? (pr[1] === 1 ? 2 : 1) : 0)]; }
    else if (s === 'x-helpers') { if (!x.got.length && !x.miss) { a = E.helpersSheet(E.seedOf(Shell.who, x.play)); steps = [0, 1, 2, 3, 4, 5].filter(function (ri) { return !a.faults.some(function (ft) { return ft[0] === ri; }); }).slice(0, 2).map(function (ri) { return cell(ri + ',0'); }).concat([cell('0,4')]); } }
    else if (s === 'x-own') { if (x.s === 1 && !x.sel.length) steps = ['[data-act="field"][data-arg="1"]', '[data-act="field"][data-arg="2"]', '[data-act="field"][data-arg="3"]', '#bkDone', '[data-act="head"][data-arg="0"]']; }
    if (!steps || wrongDone[key]) return null;
    wrongDone[key] = 1; return steps;
  }

  /* ---------- start ---------- */
  Shell.start({
    name: 'j2-08', key: 'j2l8-', S: S, first: 'hook', firstScreens: ['hook', 'about'], quiet: ['hook', 'about', 'faults'], menu: 'x-menu', screens: SCREENS, pic: qpic,
    fresh: function () {
      return freshMain();
    },
    isMain: function (s) { return has(MAIN, s); },
    isExtra: function (s) { return /^x-/.test(s); },
    busy: function () { return sending; },
    fit: function (over) { var b = document.body; b.classList.remove('bk-s', 'bk-xs'); if (over()) { b.classList.add('bk-s'); if (over()) b.classList.add('bk-xs'); } },
    onLoad: function (s) {
      var F0 = freshMain(); Object.keys(F0).forEach(function (k) { if (s[k] == null) s[k] = F0[k]; });
      var m = /at_([a-z]+[0-9]?)/.exec(Shell.FLAG);
      if (m) jump(s, m[1]);
      if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu';
    },
    info: function () { return { step: stepKey(), x: st.x }; }
  });
  window.Lesson = { steps: STEPS, firstScreens: ['hook', 'about'], extras: X.tiles.map(function (t) { return t.id; }), mid: 'link', plan: P, wrong: wrong,
    lateAt: function (i) { return i.scr === 'link'; },
    place: function () { return JSON.stringify([st.scr, st.hk, st.fa, st.br, st.so, st.bu, st.mg, st.pt, st.jk, st.lk, st.ky, st.bl, st.gs, st.ol, st.nw, st.fg, st.x]); } };
})();
