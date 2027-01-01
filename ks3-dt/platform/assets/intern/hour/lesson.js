/* J3 Lesson 8, The Intern: the lesson's own screens. The shared shell (shell.js) draws the strip, the job line, the help and the end questions.
   Order: hook -> about (the platform's first chunk ends here) -> brief -> test the till -> the inbox of four tickets -> her own two tests
          -> the day of three tickets (ship, mend or send back) -> ten extras -> end questions -> the subjects card -> how did it go.
   Every pass, fail and red line is made by InternEngine (engine.js), which runs the code for real. Every word and every piece of code comes from STRINGS (strings.js). */
(function () {
  'use strict';
  var S = window.STRINGS, E = window.InternEngine, D = S.data, X = S.x, P = E.plan(Shell.who);
  var MAIN = ['brief', 'test', 't-out', 'inbox', 'ticket', 'i-out', 'own', 'w-out', 'day', 'c-out'];
  var quickT = { left: 0, ord: [], k: 0 };
  function freshOc() { return { ph: 0, i: 0, picks: [], where: -1, ord: null, at: -1 }; }
  var oc = freshOc();   /* the subjects card: what she clicks there is never saved */

  /* ---------- small builders ---------- */
  function say(t, cls) { return '<p class="say' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function says(a) { return a.map(function (l) { return say(l); }).join(''); }
  function big(t) { return '<p class="big">' + esc(t) + '</p>'; }
  function stat(t) { return '<p class="in-stat">' + esc(t) + '</p>'; }
  function kick(t) { return '<div class="kicker">' + esc(t) + '</div>'; }
  function lab(t) { return '<p class="lab">' + esc(t) + '</p>'; }
  function cap(t) { return '<p class="in-cap">' + esc(t) + '</p>'; }
  function row(h) { return '<div class="row">' + h + '</div>'; }
  function msg(h) { return '<div id="inMsg">' + (h || '') + '</div>'; }
  function two(l, r, cls) { return '<div class="in-two' + (cls ? ' ' + cls : '') + '"><div class="in-l">' + l + '</div><div class="in-r">' + r + '</div></div>'; }
  function setSpot(sel, tag) { var c = Shell.cur(); c.spot = sel; c.spotTag = tag; Shell.spot(); }
  function backRow(more) { return row((more || '') + btn('back', X.back, 1)); }
  function back() { go('x-menu'); }
  function newQ() { return { i: 0, pick: -1, right: 0 }; }
  function passAll(rs) { return rs.every(function (r) { return r.pass; }); }
  function one(sel) { return function () { return [sel]; }; }
  function act(name, arg) { return '[data-act="' + name + '"]' + (arg != null ? '[data-arg="' + arg + '"]' : ''); }

  /* the job the Intern was given, and what it said when it handed the code back */
  function jobCard(ask, m) {
    return '<div class="solid in-job"><span class="in-lab">' + esc(S.askLab) + '</span><span class="in-ask">' + esc(ask) + '</span></div>' +
      (m ? '<div class="solid in-msg"><span class="in-who">' + esc(S.intern) + '</span><span class="in-said">' + esc(m) + '</span></div>' : '');
  }
  /* code with line numbers. o.click: every line is a button · o.inp: that line is a box she types in · o.hit: that line is marked */
  function codeBox(lines, o) {
    o = o || {};
    var h = lines.map(function (ln, i) {
      var no = '<span class="in-no">' + (i + 1) + '</span>', cls = 'in-row' + (o.hit === i ? ' hit' : '') + (o.good === i ? ' good' : '');
      if (o.inp === i) return '<div class="in-row in-edit">' + no + '<code>' + /^ */.exec(ln)[0] + '</code><input type="text" id="inLine" value="' + esc(o.val) + '" maxlength="60" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="' + esc(S.lineLab) + '"></div>';
      if (o.click) return '<button class="in-ln ' + cls + '" data-act="line" data-arg="' + i + '">' + no + '<code>' + esc(ln) + '</code></button>';
      return '<div class="solid ' + cls + '">' + no + '<code>' + esc(ln) + '</code></div>';
    }).join('');
    return (o.lab === 0 ? '' : cap(o.lab || S.codeLab)) + '<div class="in-code"' + (o.click ? ' data-group="' + esc(S.tagLine) + '"' : '') + '>' + h + '</div>';
  }
  /* test cards. rs[j] is the real result of card j, or null when it has not been run. o.run: a Run button on each card not yet run */
  function cards(tests, rs, o) {
    o = o || {};
    var reds = [], h = tests.map(function (t, j) {
      var r = rs && rs[j], cls = !r ? '' : r.pass ? ' pass' : r.err ? ' red' : ' fail', res;
      if (r && r.err && reds.indexOf(r.err.text) < 0) reds.push(r.err.text);
      if (!r && o.run) res = '<button class="sm" data-act="run" data-arg="' + j + '"' + (o.want === j ? ' data-want="1"' : '') + '>' + esc(o.run) + '</button>';
      else res = '<span class="in-res">' + esc(!r ? S.notRun : r.pass ? S.passed : r.err ? S.redLine : f(S.got, { v: r.got })) + '</span>';
      return '<div class="solid in-card' + cls + '"><span class="in-call"><code>' + esc(t.call) + '</code> ' + esc(S.shouldGive) + ' <code>' + esc(E.show(t.want)) + '</code></span>' + res + '</div>';
    }).join('');
    return '<div class="in-cards">' + h + reds.map(function (t) { return '<div class="solid in-red">' + esc(t) + '</div>'; }).join('') + '</div>';
  }
  function box(id, val, o) {
    return '<input type="text" id="' + id + '" value="' + esc(val) + '" inputmode="numeric" maxlength="3" class="in-num"' + (o.off ? ' disabled' : '') + ' autocomplete="off" aria-label="' + esc(o.lab) + '">';
  }
  function enterBtn(actName, label, on, want) { return '<button data-act="' + actName + '" data-enter="1"' + (on ? '' : ' disabled') + (on && want ? ' data-want="1"' : '') + '>' + esc(label) + '</button>'; }
  function till(i, c, cls) { var s = D.till.sales[i]; return '<div class="solid in-till ' + cls + '">' + esc(f(S.hook.sale, { a: s.a, pa: s.pa, b: s.b, pb: s.pb, c: c })) + '</div>'; }
  function charged(lines, i) { var s = D.till.sales[i], r = E.run(E.code(lines), 'total(' + s.pa + ', ' + s.pb + ')'); return r.ok ? E.show(r.val) : '?'; }
  /* a line she types: the box keeps what she typed, the button beside it wakes up, the help points at the right thing */
  function onLine(obj, orig, need) {
    return function (t) {
      if (t.id !== 'inLine') return;
      obj.val = t.value.slice(0, 60);
      var c = E.clean(obj.val), ch = c !== orig, on = need ? !!c : true, b = document.querySelector('#stage [data-enter]');
      if (b) { b.disabled = !on; b.toggleAttribute('data-want', on && ch); }
      setSpot(ch ? null : '#inLine', S.tagType); Shell.save();
    };
  }
  function reader(chip, T, next) {
    return { chip: chip, job: T.job, help: T.help, stage: '<div class="card">' + (T.kicker ? kick(T.kicker) : '') + (T.big ? big(T.big) : '') + says(T.lines) + '</div>' + row(btn('go', S.next, 0, 1)),
      acts: { go: next }, auto: one(act('go')) };
  }

  /* ---------- the day in Your call ---------- */
  function freshDay(best, days) { return { ph: 0, i: 0, min: 0, v: 0, cur: null, ran: [0, 0, 0], mode: 0, sel: -1, val: '', note: '', shipped: 0, bad: 0, okc: 0, best: best || 0, days: days || 0 }; }
  function freshOwn(r) { return { r: r, a: '', b: '', n: -1, pick: -1, said: '', ok: 0, t: null, got: '', red: 0 }; }
  function dayT() { return D.day[P.day[st.dy.i]]; }
  function dayBase(T, v) { return v === 0 ? T.code : T.back[Math.min(v - 1, T.back.length - 1)]; }

  /* ---------- More to try: each one's own small state ---------- */
  var XF = {
    quick: function () { return { ph: 0, score: 0, best: -1, n: 0 }; },
    mend: function () { var it = S.mend.list[0]; return { i: 0, val: E.body(it.code[it.bad]), run: null, said: 0, tries: 0, ok: 0, ph: 0, n: 0 }; },
    real: function () { return { i: 0, pick: -1, right: 0, ph: 0, n: 0 }; },
    ask: function () { return { ph: 0, q: newQ(), n: 0 }; },
    brk: function () { return { i: 0, v: ['', '', ''], said: '', ok: 0, t: null, got: '', pass: 0, ph: 0, n: 0 }; },
    print: function () { return { ph: 0, q: newQ(), n: 0 }; },
    beat: function () { return { i: 0, val: '', run: null, said: '', tries: 0, ok: 0, ph: 0, n: 0 }; },
    sure: function () { return { i: 0, g: -1, right: 0, ph: 0, n: 0 }; },
    keep: function () { return { o: shuffle([0, 1, 2, 3, 4, 5, 6, 7]), a: [-1, -1, -1, -1, -1, -1, -1, -1], bad: [0, 0, 0, 0, 0, 0, 0, 0], ok: 0, said: 0, ph: 0, n: 0 }; },
    line: function () { return { i: 0, said: 0, miss: 0, ok: 0, ph: 0, n: 0 }; }
  };
  function xget(id) { if (!st.x[id]) st.x[id] = XF[id](); return st.x[id]; }
  function xreset(id) { var o = st.x[id], n = XF[id](); if (o) { n.n = o.n || 0; if (o.best != null) n.best = o.best; } st.x[id] = n; return n; }
  function tileNote(id) { var x = st.x[id]; if (!x) return ''; if (id === 'quick') return x.best >= 0 ? f(X.best, { n: x.best }) : ''; return x.n ? X.doneTag : ''; }
  function endScreen(id, bigText, job, help, extra) {
    return { chip: 5, job: job, help: help, state: 'end', stage: big(bigText) + (extra || '') + backRow(btn('again', X.again, 0, 1)),
      acts: { again: function () { xreset(id); }, back: back }, auto: function () { return []; } };
  }
  function quizExtra(id, items, cls) {
    var F = S[id], x = xget(id);
    if (x.ph) return endScreen(id, f(F.end, { n: x.q.right }), X.jobEnd, X.helpEnd);
    var r = Shell.quiz(items, x.q, F, 5, S.next, function () { x.ph = 1; x.n = 1; });
    if (x.q.pick < 0) { r.stage += backRow(); r.acts.back = back; }
    if (cls) r.cls = cls;
    return r;
  }
  function pic(name) { var m = /^print-(\d)$/.exec(name); return m ? '<div class="in-pic">' + codeBox(S.print.qs[+m[1]].code, { lab: 0 }) + '</div>' : ''; }
  function ret() { var b = $('endBtn'); if (b) b.click(); }

  /* ---------- the screens ---------- */
  var SCREENS = {
    hook: function () {
      var H = S.hook, T = D.till, k = st.hk;
      var right = k === 0 ? row(btn('go', H.go0, 0, 1))
        : k === 1 ? till(0, charged(T.code, 0), 'ok') + say(H.fine, 'new verdict ok') + row(btn('go', H.go1, 0, 1))
        : till(0, charged(T.code, 0), 'ok') + till(1, charged(T.code, 1), 'bad') + H.moans.map(function (m) { return say(m, 'new verdict no'); }).join('') + row(btn('go', S.next, 0, 1));
      return { chip: 0, job: H['job' + k], help: H['help' + k], state: 'h' + k, stage: kick(H.kicker) + two(jobCard(T.ask, T.msg) + codeBox(T.code), right),
        acts: { go: function () { if (st.hk < 2) { st.hk++; snd(st.hk === 2 ? 'thud' : 'ding'); } else go('about'); } }, auto: one(act('go')) };
    },
    about: function () {
      var A = S.about;
      return { chip: 0, job: A.job, help: A.help, stage: '<div class="card">' + kick(A.kicker) + says(A.lines) + '</div>' + row(btn('go', S.start, 0, 1)),
        acts: { go: function () { go('brief'); Shell.firstDone(); } }, auto: one(act('go')) };
    },
    brief: function () { return reader(1, S.brief, function () { go('test'); }); },

    /* Part 1: run the tests, find the line, mend it, ship it */
    test: function () {
      var T = D.till, Q = S.test, t = st.t, orig = E.body(T.code[T.bad]);
      var lines = t.ph >= 2 && t.run !== null ? E.mend(T.code, T.bad, t.run) : T.code, rs = t.ph ? E.tests(E.code(lines), T.tests) : null;
      var left = jobCard(T.ask, T.msg) + codeBox(t.ph === 3 ? lines : T.code, t.ph === 1 ? { click: 1 } : t.ph === 2 ? { inp: T.bad, val: t.val, lab: S.myCodeLab } : t.ph === 3 ? { lab: S.myCodeLab, good: T.bad } : {});
      var right = cap(S.testsLab) + cards(T.tests, rs), o = { chip: 1, state: 't' + t.ph + t.said + t.tries };
      if (t.ph === 0) {
        o.job = Q.job0; o.help = Q.help0; right += say(Q.say0) + say(Q.note, 'in-note') + row(btn('run', S.runTests, 0, 1));
        o.acts = { run: function () { t.ph = 1; snd('thud'); } }; o.auto = one(act('run'));
      } else if (t.ph === 1) {
        o.job = Q.job1; o.help = Q.help1; o.spot = '.in-code'; o.spotTag = S.tagLine;
        right += say(Q.say1) + msg(t.said ? say(Q.notLine, 'new verdict no') : '');
        o.acts = { line: function (a) { if (+a === T.bad) { t.ph = 2; t.val = orig; t.said = ''; snd('ding'); } else { t.said = 'l'; snd('thud'); } } };
        o.auto = one(act('line', T.bad));
      } else if (t.ph === 2) {
        var ch = E.clean(t.val) !== orig;
        o.job = Q.job2; o.help = Q.help2; o.spot = ch ? null : '#inLine'; o.spotTag = S.tagType; o.focus = '#inLine';
        right += say(Q.say2) + msg((t.said === 'red' ? say(Q.red, 'new verdict no') : t.said === 'no' ? say(Q.notYet, 'new verdict no') : '') + (t.tries >= 2 ? say(Q.hint, 'new') : '')) +
          row(enterBtn('rerun', S.runAgain, 1, ch) + btn('put', S.putBack, 1));
        o.input = onLine(t, orig, 0);
        o.acts = {
          rerun: function () {
            var c = E.clean(t.val), r2 = E.tests(E.code(E.mend(T.code, T.bad, c)), T.tests); t.run = c;
            if (passAll(r2)) { t.ph = 3; t.said = ''; snd('ding'); } else { t.tries++; t.said = r2.some(function (r) { return r.err; }) ? 'red' : 'no'; snd('thud'); }
          },
          put: function () { t.val = orig; }
        };
        o.auto = function () { return E.clean(t.val) === T.fix ? [act('rerun')] : [{ type: '#inLine', text: T.fix }]; };
      } else {
        o.job = Q.job3; o.help = Q.help3; right += say(Q.ok, 'new verdict ok') + row(btn('ship', S.ship, 0, 1));
        o.acts = { ship: function () { go('t-out'); snd('fanfare'); } }; o.auto = one(act('ship'));
      }
      o.stage = two(left, right); return o;
    },
    't-out': function () {
      var O = S.testOut, T = D.till, lines = E.mend(T.code, T.bad, st.t.ph === 3 && st.t.run !== null ? st.t.run : T.fix);
      return { chip: 1, job: O.job, help: O.help, stage: '<div class="card">' + big(O.big) + till(1, charged(lines, 1), 'ok') + says(O.lines) + '</div>' + row(btn('go', S.next, 0, 1)),
        acts: { go: function () { go('inbox'); } }, auto: one(act('go')) };
    },

    /* Part 2: four tickets. She runs each one's tests and records what she saw. All four are checked together. */
    inbox: function () {
      var I = S.inbox, ib = st.ib, all = ib.rec.every(function (r) { return r >= 0; }), anyBad = ib.bad.some(Boolean);
      var tiles = P.order.map(function (k, j) {
        var note = ib.bad[k] ? I.again : ib.rec[k] >= 0 ? f(I.youSaid, { s: I.seen[ib.rec[k]] }) : I.none;
        return '<button class="tile' + (ib.bad[k] ? ' in-bad' : '') + '" data-act="open" data-arg="' + k + '"><strong>' + esc(f(I.ticket, { i: j + 1 })) + '</strong>' + esc(D.inbox[k].ask) +
          '<small class="' + (ib.bad[k] ? 'in-again' : ib.rec[k] >= 0 ? 'tag' : '') + '">' + esc(note) + '</small></button>';
      }).join('');
      return { chip: 2, job: anyBad ? I.jobFix : all ? I.jobAll : I.job, help: anyBad ? I.helpFix : all ? I.helpAll : I.help, state: 'i' + ib.rec.join('') + ib.bad.join('') + ib.chk,
        spot: all && !anyBad ? null : '.in-inbox', spotTag: S.tagTicket,
        stage: (ib.chk ? '' : says(I.lines)) + '<div class="tiles in-inbox" data-group="' + esc(S.tagTicket) + '">' + tiles + '</div>' + msg(anyBad ? say(I.notAll, 'new verdict no') : '') +
          row(btn('check', I.checkAll, 0, all && !anyBad, null, !all)),
        acts: {
          open: function (a) { var k = +a; if (ib.bad[k]) ib.ran[k] = 0; ib.at = k; go('ticket'); },
          check: function () {
            var wrongs = 0;
            D.inbox.forEach(function (T, k) { ib.bad[k] = ib.rec[k] !== E.seen(E.code(T.code), T.tests) ? 1 : 0; wrongs += ib.bad[k]; });
            if (!wrongs) { go('i-out'); snd('fanfare'); } else { ib.chk++; snd('thud'); }
          }
        },
        auto: function () {
          var k = P.order.filter(function (q) { return ib.bad[q]; })[0];
          if (k == null) k = P.order.filter(function (q) { return ib.rec[q] < 0; })[0];
          return [k == null ? act('check') : act('open', k)];
        } };
    },
    ticket: function () {
      var I = S.inbox, ib = st.ib, k = ib.at < 0 ? P.order[0] : ib.at, T = D.inbox[k], code = E.code(T.code), ran = ib.ran[k], rec = ib.rec[k], bad = ib.bad[k];
      var rs = ran ? E.tests(code, T.tests) : null, truth = E.seen(code, T.tests), c = E.counts(code, T.tests), pick = '';
      if (ran) pick = lab(I.sawLab) + '<div class="pick in-saw" id="inSaw" data-group="' + esc(S.tagChoose) + '">' + P.seenOpts.map(function (o) {
        return '<button data-act="saw" data-arg="' + o + '"' + (rec === o ? ' class="on"' : '') + '>' + esc(I.seen[o]) + '</button>'; }).join('') + '</div>';
      var need = ran && (rec < 0 || bad);
      return { chip: 2, job: !ran ? I.jobRun : need ? I.jobSaw : I.jobBack, help: !ran ? I.helpRun : need ? I.helpSaw : I.helpBack, state: 'k' + k + ran + rec + bad,
        spot: need ? '#inSaw' : null, spotTag: S.tagChoose,
        stage: kick(f(I.count, { i: P.order.indexOf(k) + 1 })) + two(jobCard(T.ask, T.msg) + codeBox(T.code),
          cap(S.testsLab) + cards(T.tests, rs) + (ran ? '' : row(btn('run', S.runTests, 0, 1))) + pick +
          msg(ran && bad ? say(c.red ? I.hintRed : f(I.hintCount, { p: c.pass, f: c.fail }), 'new verdict no') : '') + row(btn('inbox', I.toInbox, !(ran && !need), ran && !need))),
        acts: {
          run: function () { ib.ran[k] = 1; snd('tick'); },
          saw: function (a) { ib.rec[k] = +a; ib.bad[k] = 0; snd('tick'); },
          inbox: function () { ib.at = -1; go('inbox'); }
        },
        auto: function () { return [!ib.ran[k] ? act('run') : ib.rec[k] !== truth ? act('saw', truth) : act('inbox')]; } };
    },
    'i-out': function () {
      var O = S.inboxOut;
      return { chip: 2, job: O.job, help: O.help, stage: kick(O.kicker) + '<div class="in-ways">' + O.ways.map(function (w, i) { return '<div class="solid in-way w' + i + '">' + esc(w) + '</div>'; }).join('') + '</div>' + row(btn('go', S.next, 0, 1)),
        acts: { go: function () { go('own'); } }, auto: one(act('go')) };
    },

    /* Part 3: the Intern's one test passed. She writes a test that catches the code out. */
    own: function () {
      var O = S.own, w = st.ow, r0 = w.r === 0, T = r0 ? D.dbl : D.last, code = E.code(T.code);
      var left = jobCard(T.ask, T.msg) + codeBox(T.code) + cap(O.itsTest) + cards([T.own], [E.test(code, T.own)]);
      var mine = w.t ? cards([w.t], [E.test(code, w.t)]) : '', right = cap(O.myTest) + say(r0 ? O.say0 : O.say1), o = { chip: 3 }, ready, said = '';
      if (w.said === 'nd') said = say(f(O.notDouble, { n: +w.a, w: +w.b }), 'new verdict no');
      else if (w.said === 'nl') said = say(f(O.notLast, { s: T.pool[w.pick] }), 'new verdict no');
      else if (w.said === 'same') said = say(r0 ? O.same : O.same1, 'new');
      else if (w.said === 'ok') said = say(w.red ? O.caughtRed : f(O.caught, { got: w.got, want: E.show(w.t.want) }), 'new verdict ok');
      if (r0) {
        ready = w.a !== '' && w.b !== '';
        right += '<div class="in-type"><label class="lab" for="inA">' + esc(O.lab0a) + '</label>' + box('inA', w.a, { off: w.ok, lab: O.lab0a }) +
          '<label class="lab" for="inB">' + esc(O.lab0b) + '</label>' + box('inB', w.b, { off: w.ok, lab: O.lab0b }) + '</div>';
        o.spot = w.ok ? null : w.a === '' ? '#inA' : w.b === '' ? '#inB' : null; o.spotTag = S.tagType;
        o.focus = w.ok ? null : w.said === 'nd' ? '#inB' : '#inA';
        o.input = function (t) {
          if (t.id !== 'inA' && t.id !== 'inB') return;
          var v = t.value.replace(/\D/g, '').slice(0, 3); if (t.value !== v) t.value = v;
          w[t.id === 'inA' ? 'a' : 'b'] = v;
          var on = w.a !== '' && w.b !== '', b = document.querySelector('#stage ' + act('run'));
          if (b) { b.disabled = !on; b.toggleAttribute('data-want', on); }
          setSpot(w.a === '' ? '#inA' : w.b === '' ? '#inB' : null, S.tagType); Shell.save();
        };
      } else {
        var size = w.n >= 0 ? T.sizes[w.n] : 0, list = T.pool.slice(0, size);
        ready = w.n >= 0 && w.pick >= 0;
        right += lab(O.lab1a) + '<div class="pick" id="inSizes" data-group="' + esc(S.tagChoose) + '">' + T.sizes.map(function (n, i) {
          return '<button data-act="size" data-arg="' + i + '"' + (w.n === i ? ' class="on"' : '') + (w.ok ? ' disabled' : '') + '>' + esc(f(O.size, { n: n })) + '</button>'; }).join('') + '</div>';
        if (w.n >= 0) right += '<p class="in-list"><code>' + esc(E.show(list)) + '</code></p>' + lab(O.lab1b) + '<div class="pick" id="inSongs" data-group="' + esc(S.tagChoose) + '">' + list.map(function (s, i) {
          return '<button data-act="song" data-arg="' + i + '"' + (w.pick === i ? ' class="on"' : '') + (w.ok ? ' disabled' : '') + '>' + esc(s) + '</button>'; }).join('') + '</div>';
        o.spot = w.ok ? null : w.n < 0 ? '#inSizes' : w.pick < 0 ? '#inSongs' : null; o.spotTag = S.tagChoose;
      }
      right += mine + msg(said) + row(w.ok ? btn('next', S.next, 0, 1) : enterBtn('run', O.run, ready, 1));
      o.job = w.ok ? O.jobOk : r0 ? O.job0 : O.job1; o.help = w.ok ? O.helpOk : r0 ? O.help0 : O.help1;
      o.state = 'o' + w.r + w.said + w.ok + w.n + w.pick + (w.t ? w.t.call : '');
      o.stage = two(left, right);
      o.acts = {
        size: function (a) { w.n = +a; w.pick = -1; w.said = ''; w.t = null; snd('tick'); },
        song: function (a) { w.pick = +a; snd('tick'); },
        run: function () {
          var t;
          if (r0) {
            var n = +w.a, want = +w.b; w.t = null;
            if (want !== E.REF.double(n)) { w.said = 'nd'; snd('thud'); return; }
            t = { call: E.call(T.fn, [n]), want: want };
          } else {
            var sz = T.sizes[w.n], l = T.pool.slice(0, sz); w.t = null;
            if (w.pick !== sz - 1) { w.said = 'nl'; snd('thud'); return; }
            t = { call: E.call(T.fn, [l]), want: l[w.pick] };
          }
          var r = E.test(code, t); w.t = t;
          if (r.pass) { w.said = 'same'; snd('tick'); } else { w.said = 'ok'; w.ok = 1; w.got = r.got; w.red = r.err ? 1 : 0; snd('ding'); }
        },
        next: function () { if (r0) st.ow = freshOwn(1); else go('w-out'); }
      };
      o.auto = function () {
        if (w.ok) return [act('next')];
        if (r0) { var g = T.good, d = String(E.REF.double(+g)); return [w.a !== g ? { type: '#inA', text: g } : w.b !== d ? { type: '#inB', text: d } : act('run')]; }
        return [w.n !== 2 ? act('size', 2) : w.pick !== 3 ? act('song', 3) : act('run')];
      };
      return o;
    },
    'w-out': function () { return reader(3, S.ownOut, function () { go('day'); }); },

    /* Part 4: three tickets against the clock. Run a card, mend a line, send it back or ship it: each has its price. */
    day: function () {
      var Y = S.day, d = st.dy, C = D.cost;
      if (!d.ph) return { chip: 4, job: Y.jobIn, help: Y.helpIn, state: 'd-in', stage: '<div class="card">' + says(Y.lines) + '</div>' + row(btn('go', Y.go, 0, 1)),
        acts: { go: function () { d.ph = 1; snd('on'); } }, auto: one(act('go')) };
      var T = dayT(), lines = d.cur || dayBase(T, d.v), code = E.code(lines), last = d.i === 2, nl = last ? Y.endDay : Y.nextT;
      var list = T.tests, rs = E.tests(code, list), hid = E.tests(code, T.hidden);
      if (d.shipped && passAll(rs) && !passAll(hid)) { list = list.concat(T.hidden); rs = rs.concat(hid); }
      var shown = rs.map(function (r, j) { return d.shipped || d.ran[j] ? r : null; });
      var anyFail = shown.some(function (r) { return r && !r.pass; }), nRan = shown.filter(Boolean).length, unrun = shown.indexOf(null), lateNow = d.min >= C.stop;
      var codeLab = d.cur ? S.myCodeLab : S.codeLab, orig = d.mode === 2 ? E.body(lines[d.sel]) : '';
      var left = jobCard(T.ask, T.msg) + codeBox(lines, d.mode === 1 ? { click: 1, lab: codeLab } : d.mode === 2 ? { inp: d.sel, val: d.val, lab: codeLab } : { lab: codeLab });
      var note = d.note ? say(Y[d.note], 'new' + (d.note === 'shipOk' ? ' verdict ok' : d.note === 'shipBad' || d.note === 'sentSame' ? ' verdict no' : '')) : '';
      if (lateNow && !d.shipped && !d.mode) note += say(Y.late, 'new');
      var right = cap(S.testsLab) + cards(list, shown, d.shipped || d.mode ? {} : { run: Y.run, want: anyFail ? -1 : unrun }) + msg(note), o = { chip: 4 };
      if (d.shipped) {
        right += row(btn('next', nl, 0, 1)); o.job = f(Y.jobNext, { b: nl }); o.help = f(Y.helpNext, { b: nl });
      } else if (d.mode === 1) {
        right += row(btn('leave', Y.leave, 1)); o.job = Y.jobLine; o.help = Y.helpLine; o.spot = '.in-code'; o.spotTag = S.tagLine;
      } else if (d.mode === 2) {
        var c2 = E.clean(d.val), ch = c2 !== orig, plain = !d.cur && d.v === 0;
        right += row(enterBtn('save', Y.save, ch && !!c2, 1) + btn('leave', Y.leave, 1));
        o.job = Y.jobBox; o.help = !d.cur && T.bad < 0 ? T.help : plain && d.sel === T.bad ? T.help : Y.helpBox;
        o.spot = !d.cur && T.bad < 0 ? act('leave') : ch ? null : '#inLine'; o.spotTag = !d.cur && T.bad < 0 ? S.tagPress : S.tagType; o.focus = '#inLine';
        o.input = onLine(d, orig, 1);
      } else {
        right += '<div class="row in-acts">' + btn('ship', S.ship, 0, (unrun < 0 && !anyFail) || lateNow) + '<span class="in-ms">' + btn('mend', Y.mend, 1, 0, null, lateNow) + btn('send', Y.send, 1, 0, null, lateNow) + '</span></div>';
        o.job = Y.job; o.help = lateNow ? Y.helpLate : anyFail ? Y.helpFail : nRan ? Y.helpPass : Y.help;
        if (anyFail && !lateNow) { o.spot = '.in-ms'; o.spotTag = S.tagChoose; }
      }
      o.state = 'd' + [d.i, d.v, d.mode, d.sel, d.ran.join(''), d.shipped, d.note, d.cur ? 1 : 0].join('.');
      o.stage = '<div class="in-bar"><span class="in-clock">' + esc(f(Y.clock, { t: E.clock(d.min) })) + '</span>' + kick(f(Y.count, { i: d.i + 1 })) + '</div>' + two(left, right);
      o.acts = {
        run: function (a) { d.ran[+a] = 1; d.min += C.test; d.note = ''; snd(rs[+a].pass ? 'ding' : 'thud'); },
        ship: function () {
          var ok = E.allPass(code, T.tests.concat(T.hidden));
          d.shipped = ok ? 1 : 2; d.mode = 0;
          if (ok) { d.okc++; d.note = 'shipOk'; snd('fanfare'); } else { d.bad++; d.min += C.bad; d.note = 'shipBad'; snd('thud'); }
        },
        mend: function () { d.mode = 1; d.note = ''; },
        line: function (a) { d.mode = 2; d.sel = +a; d.val = E.body(lines[+a]); },
        leave: function () { d.mode = 0; d.sel = -1; d.val = ''; },
        save: function () { d.cur = E.mend(lines, d.sel, d.val); d.min += C.mend; d.ran = [0, 0, 0]; d.mode = 0; d.sel = -1; d.val = ''; d.note = 'mended'; snd('tick'); },
        send: function () {
          var before = E.code(dayBase(T, d.v)); d.v++; d.cur = null; d.ran = [0, 0, 0]; d.min += C.back;
          d.note = E.code(dayBase(T, d.v)) === before ? 'sentSame' : 'sentNew'; snd('clunk');
        },
        next: function () {
          if (last) { d.days++; d.best = d.best ? Math.min(d.best, d.min) : d.min; go('c-out'); snd('fanfare'); return; }
          d.i++; d.v = 0; d.cur = null; d.ran = [0, 0, 0]; d.mode = 0; d.sel = -1; d.val = ''; d.note = ''; d.shipped = 0;
        }
      };
      o.auto = function () {
        if (d.shipped) return [act('next')];
        if (d.mode === 1) return [T.bad < 0 ? act('leave') : act('line', T.bad)];
        if (d.mode === 2) return [E.clean(d.val) === T.fix ? act('save') : { type: '#inLine', text: T.fix }];
        if (anyFail) return [lateNow ? act('ship') : P.day[d.i] === 0 && d.v === 0 && !d.cur ? act('mend') : act('send')];
        return [unrun >= 0 ? act('run', unrun) : act('ship')];
      };
      return o;
    },
    'c-out': function () {
      var O = S.dayOut, d = st.dy;
      return { chip: 4, job: O.job, help: O.help, state: 'c' + d.days,
        stage: '<div class="card">' + big(f(O.big, { t: E.clock(d.min) })) + stat(f(O.clean, { n: d.okc })) + (d.days > 1 ? stat(f(O.best, { t: E.clock(d.best) })) : '') + say(f(O.target, { t: E.clock(D.cost.target) })) + '</div>' +
          row(btn('more', O.more, 0, 1) + btn('again', O.again, 1)),
        acts: { more: function () { go('x-menu'); }, again: function () { st.dy = freshDay(d.best, d.days); st.dy.ph = 1; go('day'); } }, auto: one(act('more')) };
    },

    /* ---------- More to try ---------- */
    'x-menu': function () {
      return { chip: 5, job: X.job, help: X.help,
        stage: '<div class="tiles">' + X.tiles.map(function (t) { var note = tileNote(t.id); return '<button class="tile" data-act="open" data-arg="' + t.id + '"><strong>' + esc(t.t) + '</strong>' + esc(t.d) + (note ? '<small class="tag">' + esc(note) + '</small>' : '') + '</button>'; }).join('') + '</div>',
        acts: { open: function (a) { var x = st.x[a]; if (x && (x.ph || x.ok)) xreset(a); go('x-' + a); } }, auto: function () { return []; } };
    },
    'x-quick': function () {
      var Q = S.quick, x = xget('quick');
      if (x.ph === 0) return { chip: 5, job: Q.job0, help: Q.help0, state: 'q0', stage: '<div class="card">' + say(Q.say0) + say(Q.rule0) + '</div>' + backRow(btn('go', Q.go, 0, 1)),
        acts: { go: function () { x.ph = 1; x.score = 0; x.last = ''; quickT.left = Shell.FAST ? 6 : 90; quickT.ord = shuffle(Q.pool.map(function (_, i) { return i; })); quickT.k = 0; snd('on'); }, back: back }, auto: one(act('go')) };
      if (x.ph === 2) return endScreen('quick', f(Q.end, { n: x.score }), Q.job2, Q.help2, x.best >= 0 ? stat(f(X.best, { n: x.best })) : '');
      if (!quickT.ord.length) quickT.ord = shuffle(Q.pool.map(function (_, i) { return i; }));
      var it = Q.pool[quickT.ord[quickT.k % quickT.ord.length]], truth = E.allPass(E.code(it.code), it.tests);
      return { chip: 5, job: Q.job1, help: Q.help1, state: 'q1', spot: '#inAns', spotTag: S.tagChoose,
        stage: '<div class="in-bar"><span class="in-clock" id="inLeft">' + esc(f(Q.left, { s: Math.max(1, Math.ceil(quickT.left)) })) + '</span><span class="in-score">' + esc(f(Q.score, { n: x.score })) + '</span></div>' +
          two(jobCard(it.ask) + codeBox(it.code, { lab: 0 }), '<div class="pick in-ans" id="inAns" data-group="' + esc(S.tagChoose) + '">' + btn('ans', Q.yes, 0, 0, 1) + btn('ans', Q.no, 0, 0, 0) + '</div>' + (x.last ? say(x.last, 'new verdict ' + (x.lastHit ? 'ok' : 'no')) : '') + backRow()),
        acts: { ans: function (a) {
          var hit = (+a === 1) === truth; x.last = (hit ? Q.lastOk : Q.lastNo) + ' ' + it.why; x.lastHit = hit ? 1 : 0;
          if (hit) { x.score++; snd('ding'); } else { quickT.left -= 3; snd('thud'); }
          quickT.k++; if (quickT.k >= quickT.ord.length) { quickT.ord = shuffle(quickT.ord); quickT.k = 0; }
        }, back: function () { x.ph = 0; back(); } },
        auto: one(act('ans', truth ? 1 : 0)) };
    },
    'x-mend': function () {
      var M = S.mend, x = xget('mend');
      if (x.ph) return endScreen('mend', M.end, M.job2, M.help2);
      var it = M.list[x.i], orig = E.body(it.code[it.bad]), lines = x.run !== null ? E.mend(it.code, it.bad, x.run) : it.code, rs = E.tests(E.code(lines), it.tests);
      var nl = x.i < M.list.length - 1 ? S.next : M.done, ch = E.clean(x.val) !== orig;
      var said = x.ok ? say(M.ok, 'new verdict ok') : x.said ? say(M.notYet + (x.tries >= 2 ? f(M.oneWay, { c: it.fix }) : it.hint), 'new verdict no') : '';
      return { chip: 5, job: x.ok ? f(M.jobOk, { b: nl }) : M.job, help: x.ok ? f(M.helpOk, { b: nl }) : M.help, state: 'm' + x.i + x.ok + x.tries,
        spot: x.ok || ch ? null : '#inLine', spotTag: S.tagType, focus: x.ok ? null : '#inLine', input: onLine(x, orig, 0),
        stage: kick(f(M.count, { i: x.i + 1 })) + two(jobCard(it.ask) + codeBox(x.ok ? lines : it.code, x.ok ? { lab: S.myCodeLab, good: it.bad } : { inp: it.bad, val: x.val, lab: S.myCodeLab }),
          cap(S.testsLab) + cards(it.tests, rs) + msg(said) + backRow(x.ok ? btn('next', nl, 0, 1) : enterBtn('run', S.runTests, 1, ch))),
        acts: {
          run: function () {
            var c = E.clean(x.val); x.run = c;
            if (E.allPass(E.code(E.mend(it.code, it.bad, c)), it.tests)) { x.ok = 1; snd('ding'); } else { x.tries++; x.said = 1; snd('thud'); }
          },
          next: function () {
            if (x.i >= M.list.length - 1) { x.ph = 1; x.n = 1; snd('fanfare'); return; }
            var nx = M.list[x.i + 1]; x.i++; x.val = E.body(nx.code[nx.bad]); x.run = null; x.said = 0; x.tries = 0; x.ok = 0;
          },
          back: back
        },
        auto: function () { return [x.ok ? act('next') : E.clean(x.val) === it.fix ? act('run') : { type: '#inLine', text: it.fix }]; } };
    },
    'x-real': function () {
      var R = S.real, x = xget('real');
      if (x.ph) return endScreen('real', f(R.end, { n: x.right }), X.jobEnd, X.helpEnd, say(R.endSay));
      var it = R.items[P.board[x.i]], done = x.pick >= 0, nl = x.i < R.items.length - 1 ? S.next : R.done;
      var full = [R.setup, it.line].concat(it.after ? [it.after] : []), res = E.prints(full), truth = res.ok ? 1 : 0, right;
      if (done) right = (res.ok ? '<div class="solid in-out">' + esc(f(R.ran, { o: res.out })) + '</div>' : '<div class="solid in-red">' + esc(res.text) + '</div>') +
        say(truth ? (x.pick === 1 ? R.okReal : R.noReal) : (x.pick === 0 ? R.okFake : R.noFake), 'new verdict ' + (x.pick === truth ? 'ok' : 'no')) + backRow(btn('next', nl, 0, 1));
      else right = '<div class="pick in-ans" id="inAns" data-group="' + esc(S.tagChoose) + '">' + btn('ans', R.isReal, 0, 0, 1) + btn('ans', R.isFake, 0, 0, 0) + '</div>' + backRow();
      return { chip: 5, job: done ? f(R.jobNext, { b: nl }) : R.job, help: done ? f(R.helpNext, { b: nl }) : R.help, state: 'r' + x.i + (done ? 'b' : 'a'),
        spot: done ? null : '#inAns', spotTag: S.tagChoose,
        stage: kick(f(R.count, { i: x.i + 1 })) + two(codeBox(done ? full : [R.setup, it.line], { lab: 0, hit: 1 }), right),
        acts: {
          ans: function (a) { x.pick = +a; if (x.pick === truth) { x.right++; snd('ding'); } else snd('thud'); },
          next: function () { if (x.i >= R.items.length - 1) { x.ph = 1; x.n = 1; snd('fanfare'); } else { x.i++; x.pick = -1; } },
          back: back
        },
        auto: function () { return [x.pick >= 0 ? act('next') : act('ans', truth)]; } };
    },
    'x-ask': function () { return quizExtra('ask', S.ask.qs); },
    'x-brk': function () {
      var B = S.brk, x = xget('brk');
      if (x.ph) return endScreen('brk', B.end, B.job2, B.help2);
      var it = B.list[x.i], code = E.code(it.code), nl = x.i < B.list.length - 1 ? S.next : B.done;
      var empty = x.v.indexOf(''), sureRight = !it.good && x.pass >= 2, said = '';
      if (x.said === 'pass') said = say(f(B.pass, { call: x.t.call, got: x.got }), 'new');
      else if (x.said === 'same') said = say(B.passSame, 'new');
      else if (x.said === 'can') said = say(B.canBreak, 'new verdict no');
      else if (x.said === 'broke') said = say(f(B.broke, { got: x.got, want: E.show(x.t.want) }), 'new verdict ok');
      else if (x.said === 'right') said = say(B.isRight, 'new verdict ok');
      if (!x.ok && it.good && x.pass >= 3) said += say(f(B.tryThese, { a: it.good[0], b: it.good[1], c: it.good[2] }), 'new');
      return { chip: 5, job: x.ok ? f(B.jobOk, { b: nl }) : B.job, help: x.ok ? f(B.helpOk, { b: nl }) : sureRight ? B.helpRight : B.help, state: 'b' + x.i + x.ok + x.said + x.pass,
        spot: x.ok ? null : sureRight ? act('cannot') : empty >= 0 ? '#inN' + empty : null, spotTag: sureRight ? S.tagPress : S.tagType, focus: x.ok ? null : '#inN' + (empty >= 0 ? empty : 0),
        input: function (t) {
          var m = /^inN(\d)$/.exec(t.id); if (!m) return;
          var v = t.value.replace(/\D/g, '').slice(0, 3); if (t.value !== v) t.value = v;
          x.v[+m[1]] = v;
          var e2 = x.v.indexOf(''), b = document.querySelector('#stage ' + act('run'));
          if (b) { b.disabled = e2 >= 0; b.toggleAttribute('data-want', e2 < 0); }
          setSpot(e2 >= 0 ? '#inN' + e2 : null, S.tagType); Shell.save();
        },
        stage: kick(f(B.count, { i: x.i + 1 })) + two(jobCard(B.ask, it.msg) + codeBox(it.code),
          lab(B.lab) + '<div class="in-type">' + [0, 1, 2].map(function (j) { return box('inN' + j, x.v[j], { off: x.ok, lab: B.lab }); }).join('') + '</div>' +
          (x.t ? cards([x.t], [E.test(code, x.t)]) : '') + msg(said) + backRow(x.ok ? btn('next', nl, 0, 1) : enterBtn('run', B.run, empty < 0, !sureRight) + btn('cannot', B.cannot, 1))),
        acts: {
          run: function () {
            var nums = x.v.map(Number), t = { call: E.call('total', [nums]), want: E.REF.total(nums) }, r = E.test(code, t);
            x.t = t; x.got = r.got;
            if (r.pass) { x.pass++; x.said = x.i === 1 && nums[0] === nums[1] ? 'same' : 'pass'; snd('tick'); } else { x.ok = 1; x.said = 'broke'; snd('ding'); }
          },
          cannot: function () { if (!it.good) { x.ok = 1; x.said = 'right'; snd('ding'); } else { x.said = 'can'; x.pass++; snd('thud'); } },
          next: function () {
            if (x.i >= B.list.length - 1) { x.ph = 1; x.n = 1; snd('fanfare'); return; }
            x.i++; x.v = ['', '', '']; x.said = ''; x.ok = 0; x.t = null; x.got = ''; x.pass = 0;
          },
          back: back
        },
        auto: function () {
          if (x.ok) return [act('next')];
          if (!it.good) return [act('cannot')];
          for (var j = 0; j < 3; j++) if (x.v[j] !== it.good[j]) return [{ type: '#inN' + j, text: it.good[j] }];
          return [act('run')];
        } };
    },
    'x-print': function () {
      var items = S.print.qs.map(function (q, i) { return { stem: S.print.stem, pic: 'print-' + i, options: q.options, explain: q.explain }; });
      return quizExtra('print', items, 'in-pq');
    },
    'x-beat': function () {
      var B = S.beat, x = xget('beat');
      if (x.ph) return endScreen('beat', B.end, B.job2, B.help2);
      var it = B.list[x.i], nl = x.i < B.list.length - 1 ? S.next : B.done, lines = [it.head, '    ' + (x.run || '')], rs = x.run !== null ? E.tests(E.code(lines), it.tests) : null;
      var c = E.clean(x.val), tip = x.tries >= 2 ? f(B.oneWay, { c: it.one }) : it.hint;
      var said = x.ok ? say(B.ok, 'new verdict ok') : x.said ? say((x.said === 'red' ? B.red : B.notYet) + tip, 'new verdict no') : '';
      return { chip: 5, job: x.ok ? f(B.jobOk, { b: nl }) : B.job, help: x.ok ? f(B.helpOk, { b: nl }) : f(B.help, { h: it.hint }), state: 't' + x.i + x.ok + x.tries,
        spot: x.ok || c ? null : '#inLine', spotTag: S.tagType, focus: x.ok ? null : '#inLine', input: onLine(x, '', 1),
        stage: kick(f(B.count, { i: x.i + 1 })) + two(jobCard(it.ask) + codeBox(lines, x.ok ? { lab: S.myCodeLab, good: 1 } : { inp: 1, val: x.val, lab: S.myCodeLab }),
          cap(S.testsLab) + cards(it.tests, rs) + msg(said) + backRow(x.ok ? btn('next', nl, 0, 1) : enterBtn('run', S.runTests, !!c, 1))),
        acts: {
          run: function () {
            var v = E.clean(x.val), r2 = E.tests(E.code([it.head, '    ' + v]), it.tests); x.run = v;
            if (passAll(r2)) { x.ok = 1; snd('ding'); } else { x.tries++; x.said = r2.some(function (r) { return r.err; }) ? 'red' : 'no'; snd('thud'); }
          },
          next: function () {
            if (x.i >= B.list.length - 1) { x.ph = 1; x.n = 1; snd('fanfare'); return; }
            x.i++; x.val = ''; x.run = null; x.said = ''; x.tries = 0; x.ok = 0;
          },
          back: back
        },
        auto: function () { return [x.ok ? act('next') : E.clean(x.val) === it.one ? act('run') : { type: '#inLine', text: it.one }]; } };
    },
    'x-sure': function () {
      var U = S.sure, x = xget('sure');
      if (x.ph) {
        var sure = U.items.filter(function (q) { return q.sure; });
        return endScreen('sure', f(U.end, { s: sure.length, r: sure.filter(function (q) { return E.allPass(E.code(q.code), q.tests); }).length }), U.job2, U.help2, stat(f(U.endYou, { n: x.right })) + say(U.endSay));
      }
      var it = U.items[P.sure[x.i]], done = x.g >= 0, code = E.code(it.code), truth = E.allPass(code, it.tests) ? 1 : 0, nl = x.i < U.items.length - 1 ? S.next : U.done, right;
      if (done) right = cap(S.testsLab) + cards(it.tests, E.tests(code, it.tests)) + say((x.g === truth ? U.okGuess : U.noGuess) + ' ' + (truth ? U.wasRight : U.wasWrong), 'new verdict ' + (x.g === truth ? 'ok' : 'no')) + backRow(btn('next', nl, 0, 1));
      else right = lab(U.guessLab) + '<div class="pick in-ans" id="inAns" data-group="' + esc(S.tagChoose) + '">' + btn('ans', U.yes, 0, 0, 1) + btn('ans', U.no, 0, 0, 0) + '</div>' + backRow();
      return { chip: 5, job: done ? f(U.jobNext, { b: nl }) : U.job, help: done ? f(U.helpNext, { b: nl }) : U.help, state: 's' + x.i + (done ? 'b' : 'a'),
        spot: done ? null : '#inAns', spotTag: S.tagChoose,
        stage: kick(f(U.count, { i: x.i + 1 })) + two(jobCard(it.ask, it.msg) + codeBox(it.code), right),
        acts: {
          ans: function (a) { x.g = +a; if (x.g === truth) { x.right++; snd('ding'); } else snd('thud'); },
          next: function () { if (x.i >= U.items.length - 1) { x.ph = 1; x.n = 1; snd('fanfare'); } else { x.i++; x.g = -1; } },
          back: back
        },
        auto: function () { return [x.g >= 0 ? act('next') : act('ans', truth)]; } };
    },
    'x-keep': function () {
      var K = S.keep, x = xget('keep'), all = x.a.every(function (v) { return v >= 0; }), anyBad = x.bad.some(Boolean);
      var need = x.o.filter(function (k) { return x.a[k] < 0 || x.bad[k]; })[0];
      var rows = x.o.map(function (k) {
        return '<div class="in-keep' + (x.bad[k] ? ' bad' : '') + '"><span class="solid in-kt">' + esc(K.items[k].t) + (x.bad[k] ? '<em>' + esc(K.again) + '</em>' : '') + '</span><span class="pick" id="inK' + k + '" data-group="' + esc(S.tagChoose) + '">' +
          [0, 1].map(function (v) { return '<button class="sm' + (x.a[k] === v ? ' on' : '') + '" data-act="set" data-arg="' + k + ':' + v + '"' + (x.ok ? ' disabled' : '') + '>' + esc(v ? K.out : K.fine) + '</button>'; }).join('') + '</span></div>';
      }).join('');
      return { chip: 5, job: x.ok ? K.jobOk : K.job, help: x.ok ? K.helpOk : K.help, state: 'p' + x.a.join('') + x.bad.join('') + x.ok + x.said,
        spot: x.ok || need == null ? null : '#inK' + need, spotTag: S.tagChoose,
        stage: say(K.say) + '<div class="in-keeps">' + rows + '</div>' + msg(x.ok ? say(K.ok, 'new verdict ok') : anyBad ? say(K.no, 'new verdict no') : '') +
          backRow(x.ok ? btn('again', X.again, 0, 1) : btn('check', S.check, 0, all && !anyBad, null, !all)),
        acts: {
          set: function (a) { var p = a.split(':'); x.a[+p[0]] = +p[1]; x.bad[+p[0]] = 0; snd('tick'); },
          check: function () {
            var wrongs = 0; K.items.forEach(function (it, k) { x.bad[k] = x.a[k] !== it.out ? 1 : 0; wrongs += x.bad[k]; });
            if (!wrongs) { x.ok = 1; x.n = 1; snd('fanfare'); } else { x.said++; snd('thud'); }
          },
          again: function () { xreset('keep'); },
          back: back
        },
        auto: function () {
          if (x.ok) return [];
          var k = x.o.filter(function (q) { return x.a[q] !== K.items[q].out; })[0];
          return [k == null ? act('check') : act('set', k + ':' + K.items[k].out)];
        } };
    },
    'x-line': function () {
      var N = S.line, x = xget('line');
      if (x.ph) return endScreen('line', N.end, N.job2, N.help2);
      var it = N.list[x.i], nl = x.i < N.list.length - 1 ? S.next : N.done, r = E.test(E.code(it.code), it.test);
      var said = x.ok ? say(it.ok, 'new verdict ok') + say(f(N.shouldBe, { c: it.fix }), 'new') : x.said ? say(N.no + it.hint, 'new verdict no') : '';
      return { chip: 5, job: x.ok ? f(N.jobOk, { b: nl }) : N.job, help: x.ok ? f(N.helpOk, { b: nl }) : N.help, state: 'l' + x.i + x.ok + x.miss,
        spot: x.ok ? null : '.in-code', spotTag: S.tagLine,
        stage: kick(f(N.count, { i: x.i + 1 })) + two(jobCard(it.ask) + codeBox(it.code, x.ok ? { hit: it.bad } : { click: 1 }), cap(S.testsLab) + cards([it.test], [r]) + msg(said) + backRow(x.ok ? btn('next', nl, 0, 1) : '')),
        acts: {
          line: function (a) { if (+a === it.bad) { x.ok = 1; snd('ding'); } else { x.said = 1; x.miss++; snd('thud'); } },
          next: function () { if (x.i >= N.list.length - 1) { x.ph = 1; x.n = 1; snd('fanfare'); } else { x.i++; x.ok = 0; x.said = 0; x.miss = 0; } },
          back: back
        },
        auto: function () { return [x.ok ? act('next') : act('line', it.bad)]; } };
    },

    /* ---------- the end: five questions, then the subjects card, then how it went ---------- */
    'e-q': function () { return Shell.quiz(S.end.qs, st.eq, S.end, S.chips.length - 1, S.end.toFelt, function () { go(st.od ? 'e-felt' : 'e-opt'); }); },
    'e-opt': function () {
      var O = S.opt, chip = S.chips.length - 1, rb = st.ret ? btn('ret', /^x-/.test(st.ret) ? S.end.backX : S.end.backC, 1) : '';
      if (oc.ph === 0) return { chip: chip, job: O.job0, help: O.help0, state: 'o0', stage: '<div class="card">' + kick(O.kicker) + says(O.lines) + '</div>' + row(btn('next', S.next, 0, 1) + rb),
        acts: { next: function () { oc = freshOc(); oc.ph = 1; }, ret: ret }, auto: one(act('next')) };
      if (oc.ph === 1) {
        var p = O.pairs[oc.i];
        if (!oc.ord || oc.at !== oc.i) { oc.ord = shuffle(['design', 'build']); oc.at = oc.i; }
        return { chip: chip, job: O.job, help: O.help, state: 'o1' + oc.i,
          stage: kick(f(O.count, { i: oc.i + 1 })) + '<h2 class="stem">' + esc(p.q) + '</h2><div class="opts" data-group="' + esc(S.tagChoose) + '">' + oc.ord.map(function (k) { return '<button class="opt" data-act="lean" data-arg="' + k + '">' + esc(p[k]) + '</button>'; }).join('') + '</div>' + (rb ? row(rb) : ''),
          acts: { lean: function (a) { oc.picks.push(a === 'build' ? 1 : 0); oc.i++; if (oc.i >= O.pairs.length) oc.ph = 2; snd('tick'); }, ret: ret }, auto: one(act('lean')) };
      }
      var n = oc.picks.reduce(function (a, b) { return a + b; }, 0), chosen = oc.where >= 0;
      return { chip: chip, job: chosen ? O.jobEnd : O.jobRes, help: chosen ? O.helpEnd : O.helpRes, state: 'o2' + oc.where, spot: chosen ? null : '#inWhere', spotTag: S.tagChoose,
        stage: kick(O.kicker) + '<p class="big in-lean">' + esc(O.titles[n]) + '</p>' + say(O.routes[n <= 1 ? 0 : 1]) + say(O.note) + lab(O.whereLab) +
          '<div class="pick" id="inWhere" data-group="' + esc(S.tagChoose) + '">' + O.where.map(function (w, k) { return '<button data-act="where" data-arg="' + k + '"' + (oc.where === k ? ' class="on"' : '') + '>' + esc(w) + '</button>'; }).join('') + '</div>' +
          msg(chosen ? say(O.replies[oc.where], 'new') : '') + row((chosen ? btn('next', S.next, 0, 1) : '') + rb),
        acts: { where: function (a) { oc.where = +a; snd('tick'); }, next: function () { st.od = 1; oc = freshOc(); go('e-felt'); }, ret: ret },
        auto: function () { return [oc.where < 0 ? act('where', 2) : act('next')]; } };
    }
  };

  /* the code runner did not load: say so, and offer the one thing that mends it */
  function failScreen() {
    var F = S.fail;
    return { chip: 0, job: F.job, help: F.help, state: 'fail', stage: '<div class="card">' + big(F.big) + say(F.say) + '</div>' + row(btn('reload', F.go, 0, 1)),
      acts: { reload: function () { location.reload(); } }, auto: function () { return []; } };
  }
  Object.keys(SCREENS).forEach(function (k) {
    if (/^e-/.test(k)) return;
    var fn = SCREENS[k];
    SCREENS[k] = function () { return !E.ready() || /nosk/.test(Shell.FLAG) ? failScreen() : fn(); };
  });

  /* ---------- the 90 seconds of Quick review: the clock stops with the lesson clock ---------- */
  var last = Date.now();
  setInterval(function () {
    var now = Date.now(), dt = (now - last) / 1000; last = now;
    var x = window.st && st.x && st.x.quick;
    if (!x || st.scr !== 'x-quick' || x.ph !== 1 || !Shell.live() || dt > 5) return;
    quickT.left -= dt;
    if (quickT.left <= 0) { x.ph = 2; x.best = Math.max(x.best, x.score); x.n = 1; snd('fanfare'); Shell.save(); Shell.render(); }
    else { var l = $('inLeft'); if (l) l.textContent = f(S.quick.left, { s: Math.ceil(quickT.left) }); }
  }, 250);

  /* ---------- for the frame and the walkers ---------- */
  function stepKey() { var s = st.scr; return s === 'ticket' ? 'ticket-' + Math.max(0, P.order.indexOf(st.ib.at)) : s === 'own' ? 'own-' + st.ow.r : s === 'day' ? 'day-' + st.dy.i : MAIN.indexOf(s) >= 0 ? s : ''; }
  var STEPS = ['brief', 'test', 't-out', 'inbox', 'ticket-0', 'ticket-1', 'ticket-2', 'ticket-3', 'i-out', 'own-0', 'own-1', 'w-out', 'day-0', 'day-1', 'day-2', 'c-out'];
  function jump(s, key) {
    var m = /^(ticket|own|day)-(\d)$/.exec(key);
    if (m && m[1] === 'ticket') { s.scr = 'ticket'; s.ib.at = P.order[+m[2]]; }
    else if (m && m[1] === 'own') { s.scr = 'own'; s.ow = freshOwn(+m[2]); }
    else if (m) { s.scr = 'day'; s.dy.ph = 1; s.dy.i = +m[2]; }
    else if (SCREENS[key]) s.scr = key;
  }
  /* one wrong move for the walker to make first, so every "not yet" line is seen */
  var wrongDone = {};
  function wrong() {
    var s = st.scr, key = null, steps = null, x, w = st.ow, d = st.dy;
    if (s === 'test' && st.t.ph === 1) { key = 't1'; steps = [act('line', 0)]; }
    else if (s === 'test' && st.t.ph === 2) { key = 't2'; steps = [act('rerun')]; }
    else if (s === 'ticket' && st.ib.at === P.order[0] && st.ib.ran[st.ib.at] && st.ib.rec[st.ib.at] < 0) {
      var T = D.inbox[st.ib.at], truth = E.seen(E.code(T.code), T.tests);
      key = 'tk'; steps = [act('saw', (truth + 1) % 4), act('inbox')];
    }
    else if (s === 'own' && w.r === 0 && !w.ok && !w.said) { key = 'o0a'; steps = [{ type: '#inA', text: '2' }, { type: '#inB', text: '5' }, act('run')]; }
    else if (s === 'own' && w.r === 0 && w.said === 'nd') { key = 'o0b'; steps = [{ type: '#inB', text: '4' }, act('run')]; }
    else if (s === 'own' && w.r === 1 && !w.ok && w.n < 0) { key = 'o1a'; steps = [act('size', 1), act('song', 0), act('run')]; }
    else if (s === 'own' && w.r === 1 && w.said === 'nl') { key = 'o1b'; steps = [act('song', 2), act('run')]; }
    else if (s === 'day' && d.ph && !d.shipped && !d.mode && P.day[d.i] === 1 && d.v === 0) { key = 'dB'; steps = [act('send')]; }
    else if (s === 'day' && d.ph && !d.shipped && !d.mode && P.day[d.i] === 2 && d.v === 0 && !d.ran[0]) { key = 'dC'; steps = [act('ship')]; }
    else if (s === 'day' && d.mode === 2 && P.day[d.i] === 0) { key = 'dA'; steps = [{ type: '#inLine', text: 'return first + last' }, act('save')]; }
    else if (s === 'x-mend' && (x = st.x.mend) && !x.ph && !x.ok && !x.tries) { key = 'xm' + x.i; steps = x.i ? null : [act('run')]; }
    else if (s === 'x-real' && (x = st.x.real) && !x.ph && x.pick < 0 && x.i === 0) { key = 'xr'; steps = [act('ans', E.prints([S.real.setup, S.real.items[P.board[0]].line]).ok ? 0 : 1)]; }
    else if (s === 'x-brk' && (x = st.x.brk) && !x.ph && !x.ok && x.i === 0 && !x.pass) { key = 'xb0'; steps = [{ type: '#inN0', text: '1' }, { type: '#inN1', text: '2' }, { type: '#inN2', text: '3' }, act('run')]; }
    else if (s === 'x-brk' && x && !x.ph && !x.ok && x.i === 1 && !x.pass) { key = 'xb1'; steps = [act('cannot')]; }
    else if (s === 'x-beat' && (x = st.x.beat) && !x.ph && !x.ok && x.i === 0 && !x.tries) { key = 'xt'; steps = [{ type: '#inLine', text: 'return 1' }, act('run')]; }
    else if (s === 'x-sure' && (x = st.x.sure) && !x.ph && x.g < 0 && x.i === 0) { var q = S.sure.items[P.sure[0]]; key = 'xs'; steps = [act('ans', E.allPass(E.code(q.code), q.tests) ? 0 : 1)]; }
    else if (s === 'x-keep' && (x = st.x.keep) && !x.ok && !x.said && x.a.every(function (v) { return v < 0; })) { key = 'xk'; steps = x.o.map(function (k) { return act('set', k + ':0'); }).concat([act('check')]); }
    else if (s === 'x-line' && (x = st.x.line) && !x.ph && !x.ok && x.i === 0 && !x.miss) { key = 'xl'; steps = [act('line', 0)]; }
    if (!steps || wrongDone[key]) return null;
    wrongDone[key] = 1; return steps;
  }

  Shell.start({ name: 'j3-08', key: 'j3l8-', S: S, first: 'hook', firstScreens: ['hook', 'about'], quiet: ['hook', 'about', 'brief'], menu: 'x-menu', screens: SCREENS, pic: pic,
    fresh: function () { return { hk: 0, t: { ph: 0, val: '', run: null, said: '', tries: 0 }, ib: { at: -1, rec: [-1, -1, -1, -1], ran: [0, 0, 0, 0], bad: [0, 0, 0, 0], chk: 0 }, ow: freshOwn(0), dy: freshDay(0, 0), od: 0, x: {} }; },
    isMain: function (s) { return MAIN.indexOf(s) >= 0; }, isExtra: function (s) { return /^x-/.test(s); },
    busy: function () { return false; },
    before: function () { if (st.scr === 'e-felt' && !st.od && !st.fin) st.scr = 'e-opt'; },
    fit: function (over) {
      var b = document.body, boxes = document.querySelectorAll('.in-code'), i, c, k, steps = ['in-f1', 'in-f2', 'in-wrap'];
      b.classList.remove('in-s', 'in-xs');
      for (i = 0; i < boxes.length; i++) { c = boxes[i]; c.classList.remove('in-f1', 'in-f2', 'in-wrap'); for (k = 0; k < steps.length && c.scrollWidth > c.clientWidth + 1; k++) c.classList.add(steps[k]); }
      if (over()) { b.classList.add('in-s'); if (over()) b.classList.add('in-xs'); }
    },
    onLoad: function (s) {
      if (!s.x) s.x = {};
      if (s.x.quick && s.x.quick.ph === 1) s.x.quick.ph = 0;
      var m = /at_([a-z]+(?:-[a-z0-9]+)?)/.exec(Shell.FLAG); if (m) jump(s, m[1]);
      if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu';
    },
    onLeave: function () { if (st.scr === 'x-quick' && st.x.quick && st.x.quick.ph === 1) st.x.quick.ph = 0; },
    info: function () { return { step: stepKey(), x: st.x, day: st.dy.min, od: st.od }; } });

  window.Lesson = { steps: STEPS, firstScreens: ['hook', 'about'], extras: X.tiles.map(function (t) { return t.id; }), mid: 'own-1', plan: P, wrong: wrong,
    lateAt: function (i) { return i.scr === 'own'; },
    place: function () { return JSON.stringify([st.scr, st.t, st.ib, st.ow, st.dy, st.x]); } };
})();
