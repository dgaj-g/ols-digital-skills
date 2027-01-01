/* J2 Lesson 7, Chart Crimes: the lesson's own screens. The shared shell (shell.js) draws the strip, the job line, the help and the end questions.
   Order: hook -> about (the platform's first chunk ends here) -> brief -> four charts to judge -> record -> go through them
          -> make it lie (two) -> three rules -> four tables -> her own honest chart -> out -> extras -> end questions.
   Every judgement and every chart is made by ChartEngine (engine.js). Every word and number comes from STRINGS (strings.js). */
(function () {
  'use strict';
  var S = window.STRINGS, E = window.ChartEngine, D = S.data, C = S.cases, X = S.x, P = E.plan(Shell.who);
  var MAIN = ['brief', 'case', 'record', 'replay', 'lie-a', 'lie-b', 'rules', 'which', 'which-res', 'honest', 'out'];
  var HK = ['type', 'scale', 'title', 'side', 'hours'], HO = [[0, 1, 2], P.scales, P.titles, P.sides, P.hours], HFIX = { pie: 0, scale: 1, boast: 2, blank: 2, side: 3, hours: 4 };
  var sending = false, spotT = { left: 0 }, ownTyped = 0;

  /* ---------- small builders ---------- */
  function say(t, cls) { return '<p class="say' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function kick(t) { return '<div class="kicker">' + esc(t) + '</div>'; }
  function lab(t) { return '<p class="lab">' + esc(t) + '</p>'; }
  function row(h) { return '<div class="row">' + h + '</div>'; }
  function msg(h) { return '<div id="chMsg">' + (h || '') + '</div>'; }
  function two(l, r, cls) { return '<div class="ch-two' + (cls ? ' ' + cls : '') + '"><div class="ch-l">' + l + '</div><div class="ch-r">' + r + '</div></div>'; }
  function zeros(n) { var a = []; while (a.length < n) a.push(0); return a; }
  function lower(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  /* a chart on its paper card. o.strap = 0 leaves the newsletter name off (her own charts). o.under goes below the chart, inside the card. */
  function paper(head, chart, o) {
    o = o || {};
    return '<div class="ch-paper">' + (o.strap === 0 ? '' : '<div class="ch-strap">' + esc(S.newsletter) + '</div>') + '<h3 class="ch-head" id="chHead">' + esc(head || '') + '</h3><div class="ch-chart" id="chChart">' + chart + '</div>' + (o.under || '') + '</div>';
  }
  function table(cap, vals, pound, plain) {
    return '<div class="solid ch-table' + (vals.length > 6 ? ' ch-many' : '') + '"><div class="ch-cap">' + esc(plain ? cap : S.realNums + ': ' + cap) + '</div><table><tr>' + vals.map(function (p) { return '<th>' + esc(p[0]) + '</th>'; }).join('') + '</tr><tr>' +
      vals.map(function (p) { return '<td>' + (pound ? '£' : '') + E.num(p[1]) + '</td>'; }).join('') + '</tr></table></div>';
  }
  function slider(id, min, max, step, val, text, off) {
    return '<div class="ch-slide"><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-label="' + esc(text) + '"' + (off ? ' disabled' : '') + '><span class="ch-at" id="' + id + 'At">' + esc(text) + '</span></div>';
  }
  function scaleAt(n) { return f(S.scaleAt, { n: E.num(n) }); }
  function typePick(act, cur, off) {
    return '<div class="pick" id="chTypes">' + S.types.map(function (t, i) { return '<button data-act="' + act + '" data-arg="' + i + '" class="' + (cur === i ? 'on' : '') + '"' + (off ? ' disabled' : '') + '>' + esc(t) + '</button>'; }).join('') + '</div>';
  }
  function empty() { return '<p class="ch-empty">' + esc(S.honest.empty) + '</p>'; }
  function setSpot(sel, tag) { var c = Shell.cur(); c.spot = sel; c.spotTag = tag; Shell.spot(); }

  /* ---------- Part 1: the four charts ---------- */
  function newV() { return { f: -1, t: -1 }; }
  function newRp() { return { v: newV(), tries: 0, said: 0, seen: 0, fair: 0 }; }
  function caseAt(pos) { return C.list[P.order[pos]]; }
  function caseVals(c) { var v = E.vals(c.data || c.vals); return c.show ? c.show.map(function (i) { return v[i]; }) : v; }
  function caseChart(c, fair) {
    if (fair) return c.kind === 'line' ? E.line({ vals: E.vals(c.data || c.vals), side: c.side, alt: c.table }) : E.bars({ vals: c.vals, side: c.side, alt: c.table });
    return E.draw(c.kind, { vals: caseVals(c), start: c.start, side: c.side, alt: c.head });
  }
  function vWords(v) { return v.f === 1 ? S.fair : S.tricks[v.t]; }
  function ask(v) {
    var h = lab(C.askFair) + '<div class="pick" id="chFair">' + [[1, S.fair], [0, S.notFair]].map(function (o) { return '<button data-act="fair" data-arg="' + o[0] + '" class="' + (v.f === o[0] ? 'on' : '') + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    if (v.f === 0) h += lab(C.askTrick) + '<div class="pick ch-tricks" id="chTricks">' + P.tricks.map(function (t) { return '<button data-act="trick" data-arg="' + t + '" class="' + (v.t === t ? 'on' : '') + '">' + esc(S.tricks[t]) + '</button>'; }).join('') + '</div>';
    return h;
  }
  function setFair(v, a) { v.f = +a; if (v.f) v.t = -1; snd('toggle'); }
  function rightSteps(c, v, end) {
    var s = [];
    if (v.f !== c.fair) s.push('[data-act="fair"][data-arg="' + c.fair + '"]');
    if (!c.fair && v.t !== c.trick) s.push('[data-act="trick"][data-arg="' + c.trick + '"]');
    return s.concat(end);
  }
  function wrongSteps(c) { return c.fair ? ['[data-act="fair"][data-arg="0"]', '[data-act="trick"][data-arg="' + P.tricks[0] + '"]'] : ['[data-act="fair"][data-arg="1"]']; }

  /* ---------- Part 4: her own chart ---------- */
  function honestChart(h) {
    if (h.type < 0) return empty();
    var H = S.honest, from = h.hours >= 0 ? H.hoursFrom[h.hours] : 0;
    return E.draw(h.type, { vals: D.visitors.vals.slice(from), start: h.scale >= 0 ? H.scaleVals[h.scale] : 0, side: h.side === 0 || h.side === 1 ? H.side[h.side] : '', alt: D.visitors.title });
  }
  function honestPaper(strap) { return paper(st.h.title >= 0 ? S.honest.title[st.h.title] : '', honestChart(st.h), { strap: strap }); }

  var SCREENS = {
    hook: function () {
      var H = S.hook, d = D.hook, on = st.hook;
      function chart() { return E.bars({ vals: d.vals, start: st.hs, side: d.side, alt: d.head }); }
      return { chip: 0, job: on ? H.job1 : H.job0, help: on ? H.help1 : H.help0, state: on,
        stage: two(paper(d.head, chart(), { under: slider('chS', 0, d.start, d.step, st.hs, scaleAt(st.hs)) }), on ? '<p class="big">' + esc(H.big) + '</p>' + say(H.say1) + row(btn('go', S.next, 0, 1)) : say(H.say0)),
        spot: on ? null : '#chS', spotTag: S.tagDrag,
        acts: { go: function () { go('about'); } },
        input: function (t) { if (t.id !== 'chS') return; st.hs = +t.value; $('chChart').innerHTML = chart(); $('chSAt').textContent = scaleAt(st.hs); if (!st.hook && st.hs === 0) { st.hook = 1; snd('ding'); } },
        auto: function () { return st.hook ? ['[data-act="go"]'] : [{ slide: '#chS', to: 0 }]; } };
    },
    about: function () {
      var A = S.about;
      return { chip: 0, job: A.job, help: A.help, stage: '<div class="card">' + kick(A.kicker) + A.lines.map(function (l) { return say(l); }).join('') + '</div>' + row(btn('go', S.start, 0, 1)),
        acts: { go: function () { go('brief'); Shell.firstDone(); } }, auto: function () { return ['[data-act="go"]']; } };
    },
    brief: function () {
      var B = S.brief;
      return { chip: 0, job: B.job, help: B.help, stage: '<div class="card">' + kick(B.kicker) + B.lines.map(function (l) { return say(l); }).join('') + '</div>' + row(btn('go', B.go, 0, 1)),
        acts: { go: function () { go('case'); } }, auto: function () { return ['[data-act="go"]']; } };
    },
    'case': function () {
      var c = caseAt(st.c), v = st.v[P.order[st.c]], done = E.answered(v), last = st.c === 3, nl = last ? C.checkAll : C.nextChart;
      return { chip: 1, job: done ? f(C.jobC, { b: nl }) : v.f === 0 ? C.jobB : C.jobA, help: done ? f(C.helpC, { b: nl }) : v.f === 0 ? C.helpB : C.helpA, state: st.c + (done ? 'C' : v.f === 0 ? 'B' : 'A'),
        stage: kick(f(C.count, { i: st.c + 1 })) + two(paper(c.head, caseChart(c)), table(c.table, E.vals(c.data || c.vals)) + ask(v) + row((st.c ? btn('prev', C.backChart, 1) : '') + btn('next', nl, 0, done, null, !done))),
        spot: done ? null : v.f === 0 ? '#chTricks' : '#chFair', spotTag: S.tagChoose,
        acts: { fair: function (a) { setFair(v, a); }, trick: function (a) { v.t = +a; snd('toggle'); }, prev: function () { st.c--; },
          next: function () {
            if (!last) { st.c++; return; }
            st.ok = C.list.map(function (k, i) { return E.judgeCase(k, st.v[i]) ? 1 : 0; }); st.ok0 = st.ok.slice(); st.r = 0; st.rp = newRp();
            snd(st.ok.indexOf(0) < 0 ? 'fanfare' : 'ding'); go('record');
          } },
        auto: function () { return done ? ['[data-act="next"]'] : rightSteps(c, v, []); } };
    },
    record: function () {
      var R = S.record, n = st.ok0.filter(function (k) { return k; }).length;
      return { chip: 1, job: R.job, help: R.help,
        stage: '<p class="big">' + esc(n === 4 ? R.bigAll : f(R.big, { n: n })) + '</p><div class="ch-rows">' + [0, 1, 2, 3].map(function (pos) { var ok = st.ok0[P.order[pos]];
          return '<div class="ch-row words"><strong>' + esc(f(R.row, { i: pos + 1 })) + '</strong><span>' + esc(caseAt(pos).head) + '</span><em class="' + (ok ? 'ok' : 'no') + '">' + esc(ok ? R.right : R.again) + '</em></div>'; }).join('') + '</div>' + row(btn('go', R.go, 0, 1)),
        acts: { go: function () { st.r = 0; st.rp = newRp(); go('replay'); } }, auto: function () { return ['[data-act="go"]']; } };
    },
    replay: function () {
      var R = S.replay, ci = P.order[st.r], c = C.list[ci], rp = st.rp, ok = st.ok[ci], last = st.r === 3, nl = last ? R.done : R.nextChart;
      function next() { if (last) go('lie-a'); else { st.r++; st.rp = newRp(); } }
      var tab = table(c.table, E.vals(c.data || c.vals)), cnt = kick(f(C.count, { i: st.r + 1 }));
      if (ok) {
        var need = !c.fair && !rp.seen;
        return { chip: 1, job: f(need ? R.jobFairChart : R.jobRead, { b: nl }), help: f(need ? R.helpFairChart : R.helpRead, { b: nl }), state: st.r + (need ? 'f' : rp.fair ? 'g' : 'k'),
          stage: cnt + two(paper(rp.fair ? c.table : c.head, caseChart(c, rp.fair), { strap: rp.fair ? 0 : 1 }) + msg(say(R.right + c.why, 'new verdict ok') + (rp.fair ? say(c.fairSay, 'new') : '')),
            tab + row((c.fair ? '' : btn('flip', rp.fair ? R.showNews : R.showFair, !need, need)) + btn('next', nl, 0, !need, null, need))),
          acts: { flip: function () { rp.fair = rp.fair ? 0 : 1; rp.seen = 1; snd('toggle'); }, next: next },
          auto: function () { return need ? ['[data-act="flip"]'] : ['[data-act="next"]']; } };
      }
      var done = E.answered(rp.v);
      return { chip: 1, job: R.jobAgain, help: rp.tries >= 2 ? (c.fair ? R.tellFair : f(R.tellNot, { t: lower(S.tricks[c.trick]) })) : R.helpAgain, state: st.r + 'x' + Math.min(rp.tries, 2) + (done ? 'b' : rp.v.f === 0 ? 'c' : 'a'),
        stage: cnt + two(paper(c.head, caseChart(c)) + msg(rp.said ? say(R.notYet + c.hint, 'new verdict no') : say(f(R.youSaid, { v: vWords(st.v[ci]) }))),
          tab + ask(rp.v) + row(btn('check', S.check, 0, done, null, !done))),
        spot: done ? null : rp.v.f === 0 ? '#chTricks' : '#chFair', spotTag: S.tagChoose,
        acts: { fair: function (a) { setFair(rp.v, a); }, trick: function (a) { rp.v.t = +a; snd('toggle'); },
          check: function () { if (E.judgeCase(c, rp.v)) { st.ok[ci] = 1; rp.said = 0; snd('ding'); } else { rp.tries++; rp.said = 1; snd('thud'); } } },
        auto: function () { return rightSteps(c, rp.v, ['[data-act="check"]']); } };
    },

    /* ---------- Part 2: make it lie ---------- */
    'lie-a': function () {
      var A = S.lieA, d = D.parking, la = st.la, a = d.vals[0][1], b = d.vals[1][1];
      function x() { return E.looks(a, b, la.s); }
      function chart() { return E.bars({ vals: d.vals, start: la.s, side: d.side, alt: d.head }); }
      var pass = x() >= 2;
      return { chip: 2, job: la.ok ? A.jobOk : A.job, help: la.ok ? A.helpOk : A.help, state: la.ok ? 'ok' : (la.said ? 'no' : '') + (pass ? 'p' : ''),
        stage: two(paper(d.head, chart(), { under: slider('chS', 0, d.max, d.step, la.s, scaleAt(la.s), la.ok) }) + msg(la.ok ? say(A.ok, 'new verdict ok') + say(f(A.really, { x: E.times(b / a) }), 'new') : la.said ? say(f(A.no, { x: E.times(x()) }), 'new verdict no') : ''),
          table(d.side, d.vals) + '<p class="say ch-gauge" id="chLooks">' + esc(f(A.looks, { x: E.times(x()) })) + '</p>' + row(la.ok ? btn('next', S.next, 0, 1) : btn('check', S.check, 0, pass))),
        spot: la.ok || pass ? null : '#chS', spotTag: S.tagDrag,
        acts: { check: function () { if (x() >= 2) { la.ok = 1; snd('fanfare'); } else { la.said = 1; snd('thud'); } }, next: function () { go('lie-b'); } },
        input: function (t) { if (t.id !== 'chS') return; la.s = +t.value; la.said = 0; $('chChart').innerHTML = chart(); $('chSAt').textContent = scaleAt(la.s); $('chLooks').textContent = f(A.looks, { x: E.times(x()) }); $('chMsg').innerHTML = ''; },
        auto: function () { return la.ok ? ['[data-act="next"]'] : pass ? ['[data-act="check"]'] : [{ slide: '#chS', to: d.max }]; } };
    },
    'lie-b': function () {
      var B = S.lieB, d = D.burgers, lb = st.lb, res = E.lieB(lb.off), seen = d.vals.filter(function (p, i) { return !lb.off[i]; }), want = [1, 0, 0, 0, 1, 1, 1, 1, 0];
      var m = lb.ok ? say(f(B.ok, { n: res.hid }), 'new verdict ok') + say(B.show, 'new') : lb.said ? say(B[lb.said], 'new verdict no') : '';
      return { chip: 2, job: lb.ok ? B.jobOk : B.job, help: lb.ok ? B.helpOk : B.help, state: lb.ok ? 'ok' : lb.said + (res.ok ? 'p' : ''),
        stage: two(paper(d.head, seen.length ? E.line({ vals: seen, side: d.side, alt: d.head }) : empty()) + msg(m),
          lab(B.lab) + '<div class="pick ch-hours" id="chHours" data-group="' + esc(S.tagHours) + '">' + d.vals.map(function (p, i) { return '<button data-act="hour" data-arg="' + i + '" class="' + (lb.off[i] ? 'off' : 'on') + '"' + (lb.ok ? ' disabled' : '') + '>' + esc(p[0]) + '</button>'; }).join('') + '</div>' +
          row(lb.ok ? btn('next', S.next, 0, 1) : btn('check', S.check, 0, res.ok))),
        acts: { hour: function (a) { lb.off[+a] = lb.off[+a] ? 0 : 1; lb.said = ''; snd(lb.off[+a] ? 'off' : 'on'); },
          check: function () { if (res.few) { lb.said = 'few'; snd('thud'); } else if (!res.ok) { lb.said = 'up'; snd('thud'); } else { lb.ok = 1; lb.said = ''; snd('fanfare'); } }, next: function () { go('rules'); } },
        auto: function () { if (lb.ok) return ['[data-act="next"]']; var s = []; want.forEach(function (w, i) { if (!!lb.off[i] !== !!w) s.push('[data-act="hour"][data-arg="' + i + '"]'); }); return s.concat('[data-act="check"]'); } };
    },

    /* ---------- Part 3: which chart ---------- */
    rules: function () {
      var R = S.rules;
      return { chip: 3, job: R.job, help: R.help, stage: '<div class="ch-rules">' + R.list.map(function (t, i) { return '<div class="card ch-rule">' + E.mini(i) + say(t) + '</div>'; }).join('') + '</div>' + row(btn('go', S.next, 0, 1)),
        acts: { go: function () { st.w = 0; go('which'); } }, auto: function () { return ['[data-act="go"]']; } };
    },
    which: function () {
      var W = S.which, it = W.items[st.w], d = D[it.data], pk = st.wp[st.w], picked = pk >= 0, last = st.w === 3, nl = last ? W.checkAll : W.nextTable, bad = picked && st.wbad[st.w] === pk;
      return { chip: 3, job: bad ? f(W.jobBad, { t: S.types[pk], b: nl }) : picked ? f(W.jobNext, { b: nl }) : W.job, help: picked && !bad ? f(W.helpNext, { b: nl }) : W.help, state: st.w + (picked ? 'b' : 'a') + (bad ? 'x' : ''),
        stage: kick(f(W.count, { i: st.w + 1 })) + table(d.title, d.vals, d.pound, 1) +
          two(paper(d.title, picked ? E.draw(pk, { vals: d.vals, side: d.side, pound: d.pound, alt: d.title }) : empty(), { strap: 0 }) + msg(bad ? say(W.lookAgain + (pk === 0 && it.bar ? it.bar : it.nudge), 'new verdict no') : ''),
            lab(W.lab) + typePick('type', pk) + row((st.w ? btn('prev', W.backTable, 1) : '') + btn('next', nl, 0, picked && !bad, null, !picked)), 'ch-low'),
        spot: picked && !bad ? null : '#chTypes', spotTag: S.tagChoose,
        acts: { type: function (a) { st.wp[st.w] = +a; snd('toggle'); }, prev: function () { st.w--; },
          next: function () {
            if (!last) { st.w++; return; }
            st.wbad = st.wp.map(function (p, i) { return E.whichRight(i, p) ? -1 : p; }); st.wn = (st.wn || 0) + 1; snd(st.wbad.every(function (b2) { return b2 < 0; }) ? 'fanfare' : 'ding'); go('which-res');
          } },
        auto: function () { return !E.whichRight(st.w, pk) ? ['[data-act="type"][data-arg="' + it.want + '"]'] : ['[data-act="next"]']; } };
    },
    'which-res': function () {
      var W = S.which, n = st.wbad.filter(function (b) { return b < 0; }).length, all = n === 4;
      return { chip: 3, job: all ? W.jobAll : W.jobSome, help: all ? W.helpAll : W.helpSome, state: all ? 'all' : 'some',
        stage: '<p class="big">' + esc(all ? W.resAll : f(W.resSome, { n: n })) + '</p><div class="ch-rows">' + W.items.map(function (it, i) { var ok = st.wbad[i] < 0;
          return '<div class="ch-row words"><strong>' + esc(D[it.data].title) + '</strong><span>' + esc(f(W.youChose, { t: S.types[st.wp[i]] })) + '</span><em class="' + (ok ? 'ok' : 'no') + '">' + esc(ok ? W.right : W.again) + '</em></div>'; }).join('') + '</div>' +
          row(all ? btn('go', S.next, 0, 1) : btn('fix', W.change, 0, 1)),
        acts: { go: function () { go('honest'); }, fix: function () { st.w = st.wbad.findIndex(function (b) { return b >= 0; }); go('which'); } },
        auto: function () { return [all ? '[data-act="go"]' : '[data-act="fix"]']; } };
    },

    /* ---------- Part 4: make it honest ---------- */
    honest: function () {
      var H = S.honest, h = st.h, all = E.honestDone(h), d = D.visitors, tb = table(d.title, d.vals, 0, 1);
      if (st.hr) {
        var rep = E.report(h), first = rep.rows.filter(function (r) { return r.state === 'says'; })[0];
        return { chip: 4, job: rep.clear ? H.jobClear : H.jobFix, help: rep.clear ? H.helpClear : H.helpFix, state: 'rep' + (rep.clear ? 'ok' : 'no'),
          stage: two(honestPaper(0), kick(H.repKicker) + '<div class="ch-rows ch-rep">' + rep.rows.map(function (r, i) {
            return '<div class="ch-row words"><strong>' + esc(H.readers[i]) + '</strong><span class="' + (r.state === 'later' ? 'ch-wait' : '') + '">' + esc(r.state === 'clear' ? H.clear : r.state === 'later' ? H.later : f(H.says[r.key], { n: r.n })) + '</span><em class="' + (r.state === 'clear' ? 'ok' : 'no') + '">' + (r.state === 'clear' ? '✓' : r.state === 'later' ? '…' : '?') + '</em></div>'; }).join('') + '</div>' +
            row(rep.clear ? btn('next', S.next, 0, 1) : btn('change', H.change, 0, 1))),
          acts: { next: function () { go('out'); }, change: function () { st.hr = 0; st.tab = first ? HFIX[first.key] : 0; } },
          auto: function () { return [rep.clear ? '[data-act="next"]' : '[data-act="change"]']; } };
      }
      var k = HK[st.tab], opts = [S.types, H.scale, H.title, H.side, H.hours][st.tab], open = HK.findIndex(function (q) { return h[q] < 0; });
      return { chip: 4, job: all ? H.jobSend : H.job, help: all ? H.helpSend : H.help, state: 'b' + st.tab + (h[k] >= 0 ? 1 : 0) + (all ? 's' : '') + (sending ? 'w' : ''),
        stage: tb + two(honestPaper(0),
          '<div class="ch-tabs" id="chTabs">' + H.tabs.map(function (t, i) { return '<button id="chTab' + i + '" data-act="tab" data-arg="' + i + '" class="ch-tab' + (i === st.tab ? ' on' : '') + (h[HK[i]] >= 0 ? ' done' : '') + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
          '<div class="pick ch-opts" id="chOpts">' + HO[st.tab].map(function (o) { return '<button data-act="opt" data-arg="' + o + '" class="' + (h[k] === o ? 'on' : '') + '">' + esc(opts[o]) + '</button>'; }).join('') + '</div>' +
          row(btn('send', sending ? H.sending : H.send, 0, all, null, !all || sending)), 'ch-low'),
        spot: all ? null : h[k] < 0 ? '#chOpts' : '#chTab' + open, spotTag: h[k] < 0 ? S.tagChoose : S.tagTabs,
        acts: { tab: function (a) { st.tab = +a; snd('tick'); }, opt: function (a) { h[k] = +a; snd('toggle'); },
          send: function () { sending = true; st.hn = (st.hn || 0) + 1; setTimeout(function () { sending = false; st.hr = 1; snd(E.report(st.h).clear ? 'fanfare' : 'clunk'); Shell.save(); Shell.render(); }, Shell.FAST ? 0 : 700); } },
        auto: function () { var i = HK.findIndex(function (q) { return h[q] !== 0; }); return i < 0 ? ['[data-act="send"]'] : i !== st.tab ? ['#chTab' + i] : ['[data-act="opt"][data-arg="0"]']; } };
    },
    out: function () {
      var O = S.out;
      return { chip: 4, job: O.job, help: O.help, stage: two(honestPaper(1), '<p class="big">' + esc(O.big) + '</p>' + say(O.say) + row(btn('more', O.go, 0, 1))),
        acts: { more: function () { go('x-menu'); } }, auto: function () { return ['[data-act="more"]']; } };
    }
  };

  /* ---------- More to try ---------- */
  function xs(id, base) { if (!st.x[id]) st.x[id] = base; return st.x[id]; }
  function backRow(more) { return row((more || '') + btn('back', X.back, 1)); }
  function back() { go('x-menu'); }
  function newQ() { return { i: 0, pick: -1, right: 0 }; }
  function newFix(n) { return { i: 0, s: C.list[0].start, off: [1, 1, 1, 1, 1, 0, 0, 0], t: 2, said: 0, ok: 0, n: n || 0 }; }
  function newPie(n) { return { ph: 0, val: '', said: 0, ok: 0, q: newQ(), t: -1, n: n || 0 }; }
  function newStretch(n) { return { ph: 0, w: 280, h: 170, said: 0, ok: 0, n: n || 0 }; }
  function newOwn() { return { rows: S.own.seed.map(function (r) { return [r[0], r[1]]; }), title: S.own.seedTitle, t: 0 }; }
  function tileNote(id) { var x = st.x[id]; if (!x) return ''; if (id === 'spot') return x.best >= 0 ? f(X.best, { n: x.best }) : ''; return x.n ? X.doneTag : ''; }
  var QX = ['read', 'trick', 'head', 'miss'];
  function newSums(n) { return { i: 0, val: '', said: 0, ok: 0, n: n || 0 }; }
  function quizExtra(id) {   /* a set of picture questions, a score at the end, Go again or back to the list */
    var F = S[id], x = xs(id, { ph: 0, q: newQ(), n: 0 });
    if (x.ph) return { chip: 5, job: X.jobEnd, help: X.helpEnd, state: 'end', stage: '<p class="big">' + esc(f(F.end, { n: x.q.right })) + '</p>' + backRow(btn('again', X.again, 0, 1)), acts: { again: function () { x.ph = 0; x.q = newQ(); }, back: back }, auto: function () { return []; } };
    return Shell.quiz(F.qs, x.q, F, 5, S.next, function () { x.ph = 1; x.n = 1; });
  }
  var EXTRA = {
    'x-trick': function () { return quizExtra('trick'); },
    'x-head': function () { return quizExtra('head'); },
    'x-miss': function () { return quizExtra('miss'); },
    'x-sums': function () {
      var F = S.sums, x = xs('sums', newSums()), it = F.qs[x.i], last = x.i === F.qs.length - 1, nl = last ? F.done : S.next;
      return { chip: 5, job: x.ok ? f(F.jobOk, { b: nl }) : F.job, help: x.ok ? f(F.helpOk, { b: nl }) : F.help, state: x.i + (x.ok ? 'k' : x.said ? 'n' : ''),
        stage: kick(f(F.count, { i: x.i + 1 })) + two(picPaper(it.pic) + msg(x.ok ? say(it.ok, 'new verdict ok') : x.said ? say(S.replay.notYet + it.hint, 'new verdict no') : ''),
          '<h2 class="stem">' + esc(it.q) + '</h2><div class="ch-type">' + lab(F.lab) + '<input type="text" id="chSum" inputmode="numeric" maxlength="4" value="' + esc(x.val) + '"' + (x.ok ? ' disabled' : '') + ' aria-label="' + esc(F.lab) + '"></div>' +
          backRow(x.ok ? btn('next', nl, 0, 1) : '<button data-act="check" data-enter="1"' + (x.val ? ' data-want="1"' : ' disabled') + '>' + esc(S.check) + '</button>')),
        spot: x.ok || x.val ? null : '#chSum', spotTag: S.tagType, focus: x.ok ? null : '#chSum',
        acts: { check: function () { if (+x.val === it.a) { x.ok = 1; x.said = 0; snd('ding'); } else { x.said = 1; snd('thud'); } },
          next: function () { if (last) { st.x.sums = newSums(1); snd('fanfare'); back(); } else { x.i++; x.val = ''; x.ok = 0; x.said = 0; } }, back: back },
        input: function (t) { if (t.id !== 'chSum') return; x.val = t.value.replace(/\D/g, '').slice(0, 4); if (t.value !== x.val) t.value = x.val;
          var b = document.querySelector('#stage [data-act="check"]'); if (b) { b.disabled = !x.val; b.toggleAttribute('data-want', !!x.val); } setSpot(x.val ? null : '#chSum', S.tagType); Shell.save(); },
        auto: function () { return x.ok ? ['[data-act="next"]'] : x.val === String(it.a) ? ['[data-act="check"]'] : [{ type: '#chSum', text: String(it.a) }]; } };
    },
    'x-menu': function () {
      return { chip: 5, job: X.job, help: X.help,
        stage: '<div class="tiles">' + X.tiles.map(function (t) { var note = tileNote(t.id); return '<button class="tile" data-act="open" data-arg="' + t.id + '"><strong>' + esc(t.t) + '</strong>' + esc(t.d) + (note ? '<small class="tag">' + esc(note) + '</small>' : '') + '</button>'; }).join('') + '</div>',
        acts: { open: function (a) {
          var x = st.x[a];
          if (a === 'spot' && x) x.ph = 0;
          if (a === 'fix' && x && x.i > 2) st.x.fix = newFix(x.n);
          if (a === 'stretch' && x && x.ph > 1) st.x.stretch = newStretch(x.n);
          if (QX.indexOf(a) >= 0 && x && x.ph) { x.ph = 0; x.q = newQ(); }
          go('x-' + a);
        } }, auto: function () { return []; } };
    },
    'x-spot': function () {
      var F = S.spot, x = xs('spot', { ph: 0, best: -1 });
      if (!x.ph) return { chip: 5, job: F.job0, help: F.help0, state: 0, stage: '<div class="card">' + say(F.say0) + say(F.rule0) + '</div>' + backRow(btn('start', F.go, 0, 1)),
        acts: { start: function () { x.ph = 1; x.seed = String(Date.now() % 100000); x.k = 0; x.score = 0; spotT.left = Shell.FAST ? 6 : 90; }, back: back }, auto: function () { return ['[data-act="start"]']; } };
      if (x.ph === 2) return { chip: 5, job: F.job2, help: F.help2, state: 2, stage: '<p class="big">' + esc(f(F.end, { n: x.score })) + '</p>' + say(f(X.best, { n: x.best })) + backRow(btn('again', X.again, 0, 1)),
        acts: { again: function () { x.ph = 0; }, back: back }, auto: function () { return []; } };
      var card = E.spotCard(x.seed, x.k);
      return { chip: 5, job: F.job1, help: F.help1, state: 1,
        stage: '<div class="ch-hud"><span id="chScore">' + esc(f(F.score, { n: x.score })) + '</span><span id="chLeft">' + esc(f(F.left, { s: Math.max(0, Math.ceil(spotT.left)) })) + '</span></div>' +
          two(paper('', E.bars({ vals: card.vals, start: card.start, nums: card.nums, alt: S.newsletter }), { strap: 0 }), '<div class="pick ch-ans" id="chAns">' + btn('ans', S.fair, 0, 0, 1) + btn('ans', S.notFair, 0, 0, 0) + '</div>', 'ch-low'),
        spot: '#chAns', spotTag: S.tagChoose,
        acts: { ans: function (a) { if ((+a === 1) === card.fair) { x.score++; snd('ding'); } else { spotT.left -= 3; snd('thud'); } x.k++; } },
        auto: function () { return ['[data-act="ans"][data-arg="' + (card.fair ? 1 : 0) + '"]']; } };
    },
    'x-fix': function () {
      var F = S.fix, x = xs('fix', newFix()), it = F.list[x.i];
      if (x.i > 2) return { chip: 5, job: F.job2, help: F.help2, state: 3, stage: '<p class="big">' + esc(F.done) + '</p>' + backRow(btn('again', X.again, 0, 1)), acts: { again: function () { st.x.fix = newFix(x.n); }, back: back }, auto: function () { return []; } };
      var c0 = C.list[0], wk = D.weeks.vals, vis = D.visitors, nl = x.i < 2 ? F.nextChart : F.finish, good, chart, under = '', ctl = '';
      function c0chart() { return E.bars({ vals: c0.vals, start: x.s, side: c0.side, alt: it.head }); }
      if (x.i === 0) { good = x.s === 0; chart = c0chart(); under = slider('chS', 0, c0.start, 20, x.s, scaleAt(x.s), x.ok); }
      else if (x.i === 1) {
        good = x.off.indexOf(1) < 0; chart = E.line({ vals: wk.filter(function (p, i) { return !x.off[i]; }), side: D.weeks.side, alt: it.head });
        ctl = lab(it.lab) + '<div class="pick ch-hours" data-group="' + esc(S.tagHours) + '">' + wk.map(function (p, i) { return '<button data-act="week" data-arg="' + i + '" class="' + (x.off[i] ? 'off' : 'on') + '"' + (x.ok || !x.off[i] ? ' disabled' : '') + '>' + esc(p[0]) + '</button>'; }).join('') + '</div>';
      } else { good = x.t !== 2; chart = E.draw(x.t, { vals: vis.vals, side: vis.side, alt: it.head }); ctl = lab(it.lab) + typePick('type', x.t, x.ok); }
      return { chip: 5, job: x.ok ? f(F.jobOk, { b: nl }) : it.job, help: x.ok ? f(F.helpOk, { b: nl }) : it.help, state: x.i + (x.ok ? 'k' : x.said ? 'n' : '') + (good ? 'p' : ''),
        stage: kick(f(F.count, { i: x.i + 1 })) + two(paper(it.head, chart, { under: under }) + msg(x.ok ? say(it.ok, 'new verdict ok') : x.said ? say(it.no, 'new verdict no') : ''),
          ctl + backRow(x.ok ? btn('next', nl, 0, 1) : btn('check', S.check, 0, good))),
        spot: x.ok || good ? null : x.i === 0 ? '#chS' : x.i === 2 ? '#chTypes' : null, spotTag: x.i === 0 ? S.tagDrag : S.tagChoose,
        acts: { week: function (a) { x.off[+a] = 0; x.said = 0; snd('on'); }, type: function (a) { x.t = +a; x.said = 0; snd('toggle'); },
          check: function () { if (good) { x.ok = 1; x.said = 0; snd('ding'); } else { x.said = 1; snd('thud'); } },
          next: function () { x.i++; x.ok = 0; x.said = 0; if (x.i > 2) { x.n = 1; snd('fanfare'); } }, back: back },
        input: function (t) { if (t.id !== 'chS') return; x.s = +t.value; x.said = 0; $('chChart').innerHTML = c0chart(); $('chSAt').textContent = scaleAt(x.s); $('chMsg').innerHTML = ''; },
        auto: function () {
          if (x.ok) return ['[data-act="next"]']; if (good) return ['[data-act="check"]'];
          return x.i === 0 ? [{ slide: '#chS', to: 0 }] : x.i === 1 ? x.off.map(function (o, i) { return o ? '[data-act="week"][data-arg="' + i + '"]' : ''; }).filter(Boolean) : ['[data-act="type"][data-arg="1"]'];
        } };
    },
    'x-pie': function () {
      var F = S.pie, x = xs('pie', newPie()), d = D.acts;
      if (x.ph === 1) { var o = Shell.quiz([{ stem: F.q.stem, options: F.q.options, explain: F.q.explain, pic: 'acts' }], x.q, { job: F.jobQ, help: F.helpQ }, 5, S.next, function () { x.ph = 2; x.ok = 0; x.said = 0; }); o.state = 'q' + o.state; return o; }
      if (!x.ph) return { chip: 5, job: x.ok ? f(F.jobOk, { b: S.next }) : F.job0, help: x.ok ? f(F.helpOk, { b: S.next }) : F.help0, state: 'a' + (x.ok ? 'k' : x.said ? 'n' : ''),
        stage: two(paper(d.title, E.pie({ vals: d.vals, mode: 'raw', alt: d.title }), { strap: 0 }) + msg(x.ok ? say(F.ok0, 'new verdict ok') : x.said ? say(F.no0, 'new verdict no') : say(F.note)),
          '<div class="ch-type">' + lab(F.labSum) + '<input type="text" id="chSum" inputmode="numeric" maxlength="4" value="' + esc(x.val) + '"' + (x.ok ? ' disabled' : '') + ' aria-label="' + esc(F.labSum) + '"><span class="lab">' + esc(F.pc) + '</span></div>' +
          backRow(x.ok ? btn('next', S.next, 0, 1) : '<button data-act="check" data-enter="1"' + (x.val ? ' data-want="1"' : ' disabled') + '>' + esc(S.check) + '</button>')),
        spot: x.ok || x.val ? null : '#chSum', spotTag: S.tagType, focus: x.ok ? null : '#chSum',
        acts: { check: function () { if (+x.val === 160) { x.ok = 1; x.said = 0; snd('ding'); } else { x.said = 1; snd('thud'); } }, next: function () { x.ph = 1; x.q = newQ(); }, back: back },
        input: function (t) { if (t.id !== 'chSum') return; x.val = t.value.replace(/\D/g, '').slice(0, 4); if (t.value !== x.val) t.value = x.val;
          var b = document.querySelector('#stage [data-act="check"]'); if (b) { b.disabled = !x.val; b.toggleAttribute('data-want', !!x.val); } setSpot(x.val ? null : '#chSum', S.tagType); Shell.save(); },
        auto: function () { return x.ok ? ['[data-act="next"]'] : x.val === '160' ? ['[data-act="check"]'] : [{ type: '#chSum', text: '160' }]; } };
      var good = x.t === 0;
      return { chip: 5, job: x.ok ? f(F.jobOk, { b: F.done }) : F.job2, help: x.ok ? f(F.helpOk, { b: F.done }) : F.help2, state: 'c' + (x.ok ? 'k' : x.said ? 'n' : '') + (good ? 'p' : ''),
        stage: two(paper(d.title, x.t < 0 || x.t === 2 ? E.pie({ vals: d.vals, mode: 'raw', alt: d.title }) : E.draw(x.t, { vals: d.vals, alt: d.title, side: d.side, pc: 1 }), { strap: 0 }) + msg(x.ok ? say(F.ok2, 'new verdict ok') : x.said ? say(F.no2, 'new verdict no') : ''),
          lab(F.labType) + typePick('type', x.t, x.ok) + backRow(x.ok ? btn('done', F.done, 0, 1) : btn('check', S.check, 0, good, null, x.t < 0))),
        spot: x.ok || good ? null : '#chTypes', spotTag: S.tagChoose,
        acts: { type: function (a) { x.t = +a; x.said = 0; snd('toggle'); }, check: function () { if (good) { x.ok = 1; x.said = 0; snd('fanfare'); } else { x.said = 1; snd('thud'); } },
          done: function () { st.x.pie = newPie(1); back(); }, back: back },
        auto: function () { return x.ok ? ['[data-act="done"]'] : good ? ['[data-act="check"]'] : ['[data-act="type"][data-arg="0"]']; } };
    },
    'x-stretch': function () {
      var F = S.stretch, x = xs('stretch', newStretch()), R = E.STRETCH, B = x.ph === 1;
      function ang() { return E.angle(x.w, x.h); }
      function pass() { return B ? ang() <= R.flat : ang() >= R.steep; }
      if (x.ph > 1) return { chip: 5, job: F.job2, help: F.help2, state: 2, stage: '<p class="big">' + esc(F.end) + '</p>' + backRow(btn('again', X.again, 0, 1)), acts: { again: function () { st.x.stretch = newStretch(x.n); }, back: back }, auto: function () { return []; } };
      var nl = B ? S.next : F.nextB, good = pass();
      return { chip: 5, job: x.ok ? f(F.jobOk, { b: nl }) : B ? F.jobB : F.jobA, help: x.ok ? f(F.helpOk, { b: nl }) : B ? F.helpB : F.helpA, state: x.ph + (x.ok ? 'k' : x.said ? 'n' : '') + (good ? 'p' : ''),
        stage: two('<div class="ch-paper ch-stretchbox"><h3 class="ch-head">' + esc(F.head) + '</h3><div class="ch-chart" id="chChart">' + E.stretch(x.w, x.h) + '</div></div>' +
            '<p class="say ch-gauge" id="chAngle">' + esc(f(F.angle, { n: ang() })) + '</p>',
          lab(F.wide) + slider('chW', R.wMin, R.wMax, 10, x.w, '', x.ok) + lab(F.tall) + slider('chH', R.hMin, R.hMax, 10, x.h, '', x.ok) + backRow(x.ok ? btn('next', nl, 0, 1) : btn('check', S.check, 0, good)) + msg(x.ok ? say(B ? F.okB : F.okA, 'new verdict ok') : x.said ? say(f(B ? F.noB : F.noA, { n: ang() }), 'new verdict no') : ''), 'ch-wide'),
        spot: x.ok || good ? null : '#chW', spotTag: S.tagDrag,
        acts: { check: function () { if (pass()) { x.ok = 1; x.said = 0; snd('ding'); } else { x.said = 1; snd('thud'); } },
          next: function () { x.ph++; x.ok = 0; x.said = 0; if (x.ph > 1) { x.n = 1; snd('fanfare'); } }, back: back },
        input: function (t) { if (t.id !== 'chW' && t.id !== 'chH') return; x[t.id === 'chW' ? 'w' : 'h'] = +t.value; x.said = 0; $('chChart').innerHTML = E.stretch(x.w, x.h); $('chAngle').textContent = f(F.angle, { n: ang() }); $('chMsg').innerHTML = ''; },
        auto: function () {
          if (x.ok) return ['[data-act="next"]']; if (good) return ['[data-act="check"]'];
          var w = B ? R.wMax : R.wMin, h = B ? R.hMin : R.hMax; return x.w !== w ? [{ slide: '#chW', to: w }] : [{ slide: '#chH', to: h }];
        } };
    },
    'x-read': function () {
      var F = S.read, x = xs('read', { ph: 0, q: newQ(), n: 0 });
      if (x.ph) return { chip: 5, job: F.job2, help: F.help2, state: 'end', stage: '<p class="big">' + esc(f(F.end, { n: x.q.right })) + '</p>' + backRow(btn('again', X.again, 0, 1)), acts: { again: function () { x.ph = 0; x.q = newQ(); }, back: back }, auto: function () { return []; } };
      return Shell.quiz(F.qs, x.q, F, 5, S.next, function () { x.ph = 1; x.n = 1; });
    },
    'x-own': function () {
      var O = S.own, x = xs('own', newOwn());
      function vals() { return x.rows.map(function (r) { return [r[0], r[1]]; }); }
      function chart() { return E.draw(x.t, { vals: vals(), alt: x.title }); }
      return { chip: 5, job: O.job, help: O.help,
        stage: two(paper(x.title, chart(), { strap: 0 }) + '<p class="say' + (x.t === 2 ? ' ch-hide' : '') + '" id="chFairLine">' + esc(O.fairLine) + '</p>',
          '<div class="ch-own"><label for="chT">' + esc(O.titleLab) + '</label><input type="text" id="chT" maxlength="40" value="' + esc(x.title) + '" placeholder="' + esc(O.titleHint) + '">' +
          x.rows.map(function (r, i) { return '<input type="text" id="chN' + i + '" maxlength="12" value="' + esc(r[0]) + '" aria-label="' + esc(O.name + ' ' + (i + 1)) + '" placeholder="' + esc(O.name) + '"><input type="text" id="chV' + i + '" inputmode="numeric" maxlength="4" value="' + r[1] + '" aria-label="' + esc(O.value + ' ' + (i + 1)) + '" placeholder="' + esc(O.value) + '">'; }).join('') + '</div>' +
          typePick('type', x.t) + backRow()),
        acts: { type: function (a) { x.t = +a; snd('toggle'); x.n = 1; }, back: back },
        input: function (t) {
          var m = /^ch([NVT])(\d?)$/.exec(t.id); if (!m) return;
          if (m[1] === 'T') { x.title = t.value.slice(0, 40); $('chHead').textContent = x.title; }
          else if (m[1] === 'N') x.rows[+m[2]][0] = t.value.slice(0, 12);
          else { var v = t.value.replace(/\D/g, '').slice(0, 4); if (t.value !== v) t.value = v; x.rows[+m[2]][1] = +v || 0; }
          x.n = 1; $('chChart').innerHTML = chart(); Shell.save();
        },
        auto: function () { if (ownTyped) return []; ownTyped = 1; return [{ type: '#chN0', text: 'Rock' }, { type: '#chV0', text: '12' }, '[data-act="type"][data-arg="2"]', '[data-act="type"][data-arg="0"]']; } };
    }
  };
  ['x-read', 'x-pie', 'x-trick', 'x-head', 'x-miss'].forEach(function (k) {   /* a question inside More to try still has its way back to the list */
    var fn = EXTRA[k]; EXTRA[k] = function () { var o = fn(); if (o.acts.pick && !o.acts.back) { o.stage += backRow(); o.acts.back = back; } return o; };
  });
  Object.keys(EXTRA).forEach(function (k) { SCREENS[k] = EXTRA[k]; });

  function picPaper(name) {   /* one of the named charts in data.pics, on its card */
    var p = D.pics[name], d = p.data ? D[p.data] : p, v = d.vals, head = p.head || (p.title !== undefined ? p.title : d.title);
    var chart = p.kind === 'pie' ? E.pie({ vals: v, mode: 'num', alt: head }) : E.draw(p.kind, { vals: v, start: p.start, side: p.side || (p.data ? d.side : ''), pound: d.pound, nums: p.nums, unit: p.unit, alt: head });
    return paper(head, chart, { strap: p.plain ? 0 : 1, under: p.all ? '<p class="solid ch-under">' + esc(S.realNums + ': ' + p.all.map(function (q) { return q[0] + ' ' + q[1]; }).join(', ')) + '</p>' : '' });
  }
  function pic(name) {
    var m = /^read(\d)$/.exec(name), d;
    if (D.pics[name]) return '<div class="ch-pic">' + picPaper(name) + '</div>';
    if (m) { d = D.read[+m[1]]; return '<div class="ch-pic">' + paper(d.title, E.bars({ vals: d.vals, start: d.start, side: d.side, tops: false, alt: d.title }), { strap: 0 }) + '</div>'; }
    if (name === 'tea') { d = D.tea; return '<div class="ch-pic">' + paper(d.title, E.bars({ vals: d.vals, side: d.side, alt: d.title }), { strap: 0 }) + '</div>'; }
    if (name === 'acts') { d = D.acts; return '<div class="ch-pic">' + paper(d.title, E.pie({ vals: d.vals, mode: 'raw', alt: d.title }), { strap: 0 }) + '</div>'; }
    return '';
  }

  /* a slider redraws its chart while it moves (the screen's own input routine); when she lets go, the whole screen is drawn again so the job line and the help keep up */
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || t.type !== 'range' || !window.st) return;
    var id = t.id; Shell.save(); Shell.render(); var el = $(id); if (el && !el.disabled) el.focus();
  });
  /* Spot it fast: the 90 seconds run only while she can work */
  var last = Date.now();
  setInterval(function () {
    var now = Date.now(), dt = (now - last) / 1000; last = now;
    var x = window.st && st.x && st.x.spot;
    if (!x || st.scr !== 'x-spot' || x.ph !== 1 || !Shell.live() || dt > 5) return;
    spotT.left -= dt;
    if (spotT.left <= 0) { x.ph = 2; x.best = Math.max(x.best, x.score); snd('fanfare'); Shell.save(); Shell.render(); }
    else { var l = $('chLeft'); if (l) l.textContent = f(S.spot.left, { s: Math.ceil(spotT.left) }); }
  }, 250);

  /* ---------- where she is, for the test tools ---------- */
  function stepKey() { return st.scr === 'case' ? 'case-' + st.c : st.scr === 'replay' ? 'replay-' + st.r : st.scr === 'which' ? 'which-' + st.w : MAIN.indexOf(st.scr) >= 0 ? st.scr : ''; }
  var STEPS = ['brief', 'case-0', 'case-1', 'case-2', 'case-3', 'record', 'replay-0', 'replay-1', 'replay-2', 'replay-3', 'lie-a', 'lie-b', 'rules', 'which-0', 'which-1', 'which-2', 'which-3', 'which-res', 'honest', 'out'];
  function jump(s, key) {
    var m = /^(case|replay|which)-(\d)$/.exec(key), scr = m ? m[1] : key, n = m ? +m[2] : 0, at = STEPS.indexOf(key); if (at < 0) return;
    s.hook = 1; s.hs = 0; s.scr = scr; s.shown = 0;
    s.v = C.list.map(function (c, i) { return scr === 'case' && P.order.indexOf(i) >= n ? newV() : { f: c.fair, t: c.trick }; }); s.c = scr === 'case' ? n : 3;
    s.ok = [1, 1, 1, 1]; s.ok0 = [1, 1, 1, 1]; s.r = scr === 'replay' ? n : 0; s.rp = newRp();
    if (at > STEPS.indexOf('lie-a')) { s.la.s = D.parking.max; s.la.ok = 1; }
    s.w = scr === 'which' ? n : 0; s.wp = S.which.items.map(function (it, i) { return at > STEPS.indexOf('which-' + i) ? it.want : -1; }); s.wbad = [-1, -1, -1, -1];
    if (key === 'out') s.h = { type: 1, scale: 0, title: 0, side: 0, hours: 0 };
  }
  var wrongDone = {};
  function wrong() {   /* one wrong try at each place, for the wrong-answer walk. Returns the steps, or nothing. */
    var s = st.scr, key, steps = null, c, x;
    if (s === 'case') { c = caseAt(st.c); var v = st.v[P.order[st.c]]; key = 'case' + st.c; if (v.f < 0) steps = wrongSteps(c); }
    else if (s === 'replay') { c = caseAt(st.r); key = 'replay' + st.r + '-' + st.rp.tries; if (!st.ok[P.order[st.r]] && st.rp.tries < 2) steps = wrongSteps(c).concat('[data-act="check"]'); }
    else if (s === 'lie-a') { key = s; if (!st.la.ok && !st.la.said) steps = ['[data-act="check"]']; }
    else if (s === 'lie-b') { key = s + st.lb.said; if (!st.lb.ok && !st.lb.said) steps = ['[data-act="check"]']; else if (st.lb.said === 'up') steps = st.lb.off.map(function (o, i) { return !o && i < 7 ? '[data-act="hour"][data-arg="' + i + '"]' : ''; }).filter(Boolean).concat('[data-act="check"]'); }
    else if (s === 'which') { key = s + st.w; if (!st.wn && st.wp[st.w] < 0) steps = ['[data-act="type"][data-arg="' + [0, 1, 0, 2][st.w] + '"]', '[data-act="next"]']; }
    else if (s === 'honest') { key = s + st.hn; if (st.hr) steps = null; else if (st.hn === 1) steps = ['#chTab0', '[data-act="opt"][data-arg="1"]', '#chTab2', '[data-act="opt"][data-arg="2"]', '[data-act="send"]']; else if (st.hn === 2) steps = ['#chTab2', '[data-act="opt"][data-arg="0"]', '#chTab1', '[data-act="opt"][data-arg="0"]', '[data-act="send"]']; else if (!st.hn && st.h.type < 0) steps = ['[data-act="opt"][data-arg="2"]', '#chTab1', '[data-act="opt"][data-arg="1"]', '#chTab2', '[data-act="opt"][data-arg="1"]', '#chTab3', '[data-act="opt"][data-arg="1"]', '#chTab4', '[data-act="opt"][data-arg="1"]', '[data-act="send"]']; }
    else if (s === 'x-fix') { x = st.x.fix; key = s + (x ? x.i : ''); if (x && x.i < 3 && !x.ok && !x.said) steps = ['[data-act="check"]']; }
    else if (s === 'x-stretch') { x = st.x.stretch; key = s + (x ? x.ph : ''); if (x && x.ph < 2 && !x.ok && !x.said) steps = ['[data-act="check"]']; }
    else if (s === 'x-sums') { x = st.x.sums; key = s + (x ? x.i : ''); if (x && !x.ok && !x.said) steps = [{ type: '#chSum', text: '1' }, '[data-act="check"]']; }
    else if (s === 'x-pie') { x = st.x.pie; key = s + (x ? x.ph : ''); if (x && !x.ph && !x.ok && !x.said) steps = [{ type: '#chSum', text: '100' }, '[data-act="check"]']; else if (x && x.ph === 2 && !x.ok && !x.said) steps = ['[data-act="type"][data-arg="1"]', '[data-act="check"]']; }
    if (!steps || wrongDone[key]) return null;
    wrongDone[key] = 1; return steps;
  }

  Shell.start({
    name: 'j2-07', key: 'j2l7-', S: S, first: 'hook', firstScreens: ['hook', 'about'], quiet: ['hook', 'about', 'brief'], menu: 'x-menu', screens: SCREENS, pic: pic,
    fresh: function () {
      return { hook: 0, hs: D.hook.start, c: 0, v: [newV(), newV(), newV(), newV()], ok: [0, 0, 0, 0], ok0: [0, 0, 0, 0], r: 0, rp: newRp(), la: { s: 0, said: 0, ok: 0 }, lb: { off: zeros(D.burgers.vals.length), said: '', ok: 0 },
        w: 0, wp: [-1, -1, -1, -1], wbad: [-1, -1, -1, -1], wn: 0, h: { type: -1, scale: -1, title: -1, side: -1, hours: -1 }, tab: 0, hr: 0, hn: 0, x: {} };
    },
    isMain: function (s) { return MAIN.indexOf(s) >= 0; },
    isExtra: function (s) { return /^x-/.test(s); },
    busy: function () { return sending; },
    fit: function (over) { var b = document.body; b.classList.remove('ch-s', 'ch-xs'); if (over()) { b.classList.add('ch-s'); if (over()) b.classList.add('ch-xs'); } },
    onLoad: function (s) {
      if (!s.x) s.x = {};
      if (s.x.spot && s.x.spot.ph === 1) s.x.spot.ph = 0;        /* a timed round does not carry over a reload */
      var m = /at_([a-z]+(?:-[a-z0-9]+)?)/.exec(Shell.FLAG);     /* test flag: at_lie-b opens that step with the steps before it done */
      if (m) jump(s, m[1]);
      if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu';
    },
    onLeave: function () { if (st.scr === 'x-spot' && st.x.spot) st.x.spot.ph = 0; },
    info: function () { return { step: stepKey(), x: st.x, sends: st.hn, first: st.ok0 }; }
  });
  window.Lesson = { steps: STEPS, firstScreens: ['hook', 'about'], extras: X.tiles.map(function (t) { return t.id; }), mid: 'lie-b', plan: P, wrong: wrong,
    lateAt: function (i) { return i.scr === 'which'; },
    place: function () { return JSON.stringify([st.scr, st.c, st.r, st.w, st.tab, st.v, st.wp, st.h, st.x]); } };
})();
