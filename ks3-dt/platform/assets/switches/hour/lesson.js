/* J1 Lesson 7, Switches & Secrets: the lesson's own screens. The shared shell (shell.js) draws the strip, the job line, the help and the end questions.
   Order: hook -> about (the platform's first chunk ends here) -> ready -> four doors of lock steps -> out -> extras -> end questions.
   Every judgement is made by SwitchEngine (engine.js). Every word comes from STRINGS (strings.js). */
(function () {
  'use strict';
  var S = window.STRINGS, E = window.SwitchEngine;
  var CLOCK = 35 * 60;   /* seconds to get out. Tunable: the first class to sit it decides whether 35 minutes is right. */
  var COST = 15;         /* seconds a wrong try at a lock costs. Questions never cost time. */
  var P = E.plan(Shell.who), WP = E.wirePlan(Shell.who);
  function Q(q) { return { stem: q.stem, options: q.options, pic: q.pic, help: q.help, explain: q.options.map(function () { return q.after; }) }; }

  /* ---------- the four doors: each is a list of steps ---------- */
  var DOORS = [
    [{ k: 'find', n: 2 }, { k: 'ask', q: Q(S.d1.ask3) }, { k: 'find', n: 3 }, { k: 'ask', q: Q(S.d1.ask4) }, { k: 'open', o: S.d1.open }],
    [{ k: 'learn' }, { k: 'ask', q: Q(S.d2.ask) },
      { k: 'make', n: 5, t: P.seen[0], mode: 'seen' }, { k: 'make', n: 5, t: P.seen[1], mode: 'seen' },
      { k: 'make', n: 5, t: P.blind[0], mode: 'blind' }, { k: 'make', n: 5, t: P.blind[1], mode: 'blind' },
      { k: 'make', n: 5, t: P.bare[0], mode: 'bare' },
      { k: 'read', t: P.read[0] }, { k: 'read', t: P.read[1] }, { k: 'read', t: P.read[2] }, { k: 'open', o: S.d2.open }],
    [{ k: 'ask', q: Q(S.d3.ask) }, { k: 'crack', w: P.w3 }, { k: 'crack', w: P.w4, more: 1 }, { k: 'spell', w: P.spell }, { k: 'open', o: S.d3.open }],
    [{ k: 'ask', q: Q(S.d4.ask8) }, { k: 'make', n: 8, t: P.byte[0], mode: 'byte' }, { k: 'make', n: 8, t: P.byte[1], mode: 'byte' }, { k: 'max' }, { k: 'dial' }, { k: 'lamps' }, { k: 'ask', q: Q(S.d4.why) }]
  ];
  function step() { return DOORS[st.d][st.i]; }
  function zeros(n) { var a = []; while (a.length < n) a.push(0); return a; }
  function initW(sp) {
    var id = st.d + '-' + st.i;
    switch (sp.k) {
      case 'find': return { id: id, bits: zeros(sp.n), fd: [E.key(zeros(sp.n))], done: 0 };
      case 'ask': return { id: id, i: 0, pick: -1, right: 0 };
      case 'learn': return { id: id, bits: zeros(5), seen: [], done: 0 };
      case 'make': return { id: id, bits: zeros(sp.n), tries: 0, ok: 0, msg: -1 };
      case 'read': return { id: id, val: '', tries: 0, ok: 0, bad: '' };
      case 'crack': return { id: id, let: sp.w.split('').map(function () { return ''; }), tries: 0, ok: 0, wrong: [], said: 0 };
      case 'spell': return { id: id, rows: sp.w.split('').map(function () { return zeros(5); }), tries: 0, ok: 0, wrong: [], said: 0 };
      case 'max': return { id: id, bits: zeros(8), done: 0 };
      case 'dial': case 'lamps': return { id: id, picks: [], done: 0 };
      default: return { id: id };
    }
  }
  function nextStep() {
    st.w = null;
    if (st.i < DOORS[st.d].length - 1) { st.i++; return; }
    if (st.d < DOORS.length - 1) { st.d++; st.i = 0; return; }
    st.outT = st.over ? -1 : Math.ceil(st.clk); go('out'); snd('fanfare');
  }
  function wrongTry() { if (!st.over) st.clk = Math.max(0, st.clk - COST); snd('thud'); }

  /* ---------- drawing ---------- */
  function mmss(s) { s = Math.max(0, Math.ceil(s)); var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
  function clockText() { return st.over ? S.clockOver : f(S.clock, { t: mmss(st.clk) }); }
  function doors(n) {
    var h = '<div class="solid sw-doors" role="img" aria-label="' + esc(f(S.doorsAria, { n: n })) + '">';
    for (var k = 0; k < 4; k++) h += '<span class="sw-door' + (k < n ? ' open' : '') + '"><b>' + (k + 1) + '</b><i></i></span>';
    return h + '</div>';
  }
  function bar() {
    return '<div class="sw-bar"><span class="solid sw-where">' + esc(f(S.where, { d: st.d + 1, i: st.i + 1, of: DOORS[st.d].length })) + '</span><span class="solid sw-clock' + (st.over ? ' over' : '') + '" id="swClock">' + esc(clockText()) + '</span></div>';
  }
  /* a row of lamps. o.act makes each lamp's switch a button; without it the row is only read. */
  function lampRow(bits, o) {
    o = o || {};
    var n = bits.length, v = o.vals || E.vals(n), h = '<div class="sw-row' + (o.cls ? ' ' + o.cls : '') + '"' + (o.group ? ' data-group="' + esc(o.group) + '"' : '') + ' style="--c:' + (o.c || (n > 5 ? 58 : 66)) + 'px">';
    for (var i = 0; i < n; i++) {
      var on = bits[i] ? ' on' : '', lab = o.labels === 0 ? '' : (o.labels && o.labels[i] != null ? o.labels[i] : v[i]);
      var inner = '<span class="sw-lamp"' + (o.bright ? ' style="--b:' + o.bright[i].toFixed(2) + ';--d:' + (-(i * 0.37)).toFixed(2) + 's"' : '') + '></span>' + (o.labels === 0 && !o.keep ? '' : '<span class="sw-val">' + esc(lab) + '</span>');
      var sw = '<span class="sw-sw"><span class="sw-knob"></span></span>';
      if (o.act && !o.off) h += '<button class="sw-col' + on + '" data-act="' + o.act + '" data-arg="' + (o.pre != null ? o.pre + i : (o.base || 0) + i) + '" aria-label="' + esc(f(S.aria, { i: i + 1, s: bits[i] ? S.on : S.off })) + '">' + inner + sw + '</button>';
      else h += '<span class="sw-col ro' + (o.bright ? '' : on) + '">' + inner + (o.act ? sw : '') + '</span>';
    }
    return h + '</div>';
  }
  function sumText(bits) { var v = E.litVals(bits); return v.length > 1 ? v.slice(0, -1).join(', ') + ' and ' + v[v.length - 1] : String(v[0] == null ? 0 : v[0]); }
  function total(bits, show) { return '<div class="solid sw-total"><span class="lab">' + esc(S.total) + '</span><span class="sw-num">' + (show ? E.value(bits) : '?') + '</span></div>'; }
  function plate(n) { return '<div class="solid sw-plate">' + esc(f(S.plate, { n: n })) + '</div>'; }
  function say(t, cls) { return '<p class="say' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</p>'; }
  function tryBtn(off) { return '<button data-act="try" data-enter="1" data-want="1"' + (off ? ' disabled' : '') + '>' + esc(S.tryLock) + '</button>'; }
  function nextBtn() { return '<div class="row">' + btn('next', S.next, 0, 1) + '</div>'; }
  function costText() { return st.over ? '' : ' ' + S.cost; }
  function abc() {
    return '<div class="solid sw-abc">' + E.ABC.split('').map(function (c, i) { return '<span><b>' + c + '</b><i>' + (i + 1) + '</i></span>'; }).join('') + '</div>';
  }
  function pic(id) {
    if (id === 'q8') return '<div class="solid sw-lock sw-picq">' + lampRow(zeros(8), { labels: ['?'] }) + '</div>';
    return '<div class="solid sw-lock sw-picq">' + lampRow(id.split('').map(Number)) + '</div>';
  }
  function toggles(bits, want, act, pre) { var out = []; for (var i = 0; i < want.length; i++) if (!!bits[i] !== !!want[i]) out.push('[data-act="' + act + '"][data-arg="' + (pre || '') + i + '"]'); return out; }

  /* ---------- the lock steps ---------- */
  var KIND = {
    find: function (sp, w) {
      var n = sp.n, of = E.patterns(n), map = {}, cur = E.key(w.bits), F = S.find;
      w.fd.forEach(function (k) { map[k] = 1; });
      var miss = E.missing(map, n), ghost = Shell.helpOpen() && !w.done ? miss[0] : null, slots = '';
      for (var i = 0; i < of; i++) {
        var k = w.fd[i] || (i === w.fd.length ? ghost : null), cls = w.fd[i] ? (w.fd[i] === cur ? ' got cur' : ' got') : k ? ' ghost' : '';
        slots += '<span class="sw-mini' + cls + '">' + (k || E.key(zeros(n))).split('').map(function (b) { return '<i class="' + (k && b === '1' ? 'on' : '') + '"></i>'; }).join('') + '</span>';
      }
      var h = say(n === 2 ? F.say2 : F.say3) + '<div class="sw-lock">' + lampRow(w.bits, { act: 'tog', labels: 0, off: w.done, group: S.tagSwitch, c: 84 }) +
        '<div class="solid sw-found"><span class="lab">' + esc(f(F.count, { n: w.fd.length, of: of })) + '</span><div class="sw-slots n' + n + '">' + slots + '</div></div></div>';
      if (w.done) h += say(f(F.done, { of: of }), 'new verdict ok') + nextBtn();
      return { job: w.done ? S.nextJob : f(F.job, { w: S.nums[n] }), help: w.done ? F.helpDone : F.help, stage: h, state: w.done, spot: w.done ? null : '.sw-row',spotTag: S.tagSwitch,
        acts: { tog: function (a) { w.bits[+a] ^= 1; snd('tick'); var k = E.key(w.bits); if (w.fd.indexOf(k) < 0) { w.fd.push(k); if (w.fd.length >= of) { w.done = 1; snd('clunk'); } else snd('ding'); } }, next: nextStep },
        auto: function () { return w.done ? ['[data-act="next"]'] : toggles(w.bits, miss[0].split('').map(Number), 'tog').slice(0, 1); } };
    },
    ask: function (sp, w) {
      var scr = Shell.quiz([sp.q], w, sp.q.help ? { job: S.ask.job, help: sp.q.help } : S.ask, st.d + 1, S.next, nextStep);
      if (sp.q.pic) scr.cls = 'sw-askpic';
      return scr;
    },
    learn: function (sp, w) {
      var v = E.vals(5), labels = v.map(function (x, i) { return w.seen.indexOf(i) >= 0 ? x : '?'; }), F = S.learn;
      var h = say(F.say) + '<div class="sw-lock">' + lampRow(w.bits, { act: 'tog', labels: labels, off: w.done, group: S.tagSwitch }) + total(w.bits, 1) + '</div>';
      if (w.done) h += say(F.done, 'new verdict ok') + nextBtn();
      return { job: w.done ? F.jobDone || S.nextJob : F.job, help: w.done ? F.helpDone : F.help, stage: h, state: w.done, spot: w.done ? null : '.sw-row', spotTag: S.tagSwitch,
        acts: { tog: function (a) { w.bits[+a] ^= 1; snd('tick'); var o = E.onlyOne(w.bits); if (o >= 0 && w.seen.indexOf(o) < 0) { w.seen.push(o); if (w.seen.length >= 5) { w.done = 1; snd('clunk'); } else snd('ding'); } }, next: nextStep },
        auto: function () { if (w.done) return ['[data-act="next"]']; var t = zeros(5), i = 0; while (w.seen.indexOf(i) >= 0) i++; t[i] = 1; return toggles(w.bits, t, 'tog').slice(0, 1); } };
    },
    make: function (sp, w) {
      var F = S.make, bare = sp.mode === 'bare' && w.tries < 2, showT = sp.mode === 'seen' || w.tries >= 2, t = E.value(w.bits);
      var h = say(F[(sp.mode === 'blind' || sp.mode === 'byte') && (showT || w.ok) ? 'sayShown' : { seen: 'saySeen', blind: 'sayBlind', bare: bare ? 'sayBare' : 'sayBareShown', byte: 'sayByte' }[sp.mode]]) +
        '<div class="sw-lock">' + lampRow(w.bits, { act: 'tog', labels: bare ? 0 : null, keep: 1, off: w.ok, group: S.tagSwitches }) + '<div class="sw-side">' + plate(sp.t) + (showT || w.ok ? total(w.bits, 1) : '') + '</div></div>';
      if (w.ok) h += say(f(F.ok, { sum: sumText(w.bits), n: sp.t }), 'new verdict ok') + nextBtn();
      else h += (w.msg >= 0 ? say(f(F.no, { t: w.msg, n: sp.t }) + costText(), 'new verdict no') : '') + '<div class="row">' + tryBtn() + '</div>';
      var help = w.ok ? F.helpDone : f(sp.mode === 'seen' ? F.helpSeen : sp.mode === 'bare' ? F.helpBare : F.helpBlind, { n: sp.t, t: t });
      return { job: w.ok ? S.nextJob : f(F.job, { n: sp.t }), help: help, stage: h, state: w.ok, spot: w.ok ? null : '.sw-row', spotTag: S.tagSwitches,
        acts: { tog: function (a) { w.bits[+a] ^= 1; w.msg = -1; snd('tick'); },
          try: function () { var r = E.tryLock(w.bits, sp.t); if (r.ok) { w.ok = 1; w.msg = -1; snd('clunk'); } else { w.tries++; w.msg = r.total; wrongTry(); } }, next: nextStep },
        auto: function () { if (w.ok) return ['[data-act="next"]']; var tg = toggles(w.bits, E.bitsOf(sp.t, sp.n), 'tog'); return tg.length ? tg.slice(0, 1) : ['[data-act="try"]']; } };
    },
    read: function (sp, w) {
      var F = S.read, bits = E.bitsOf(sp.t, 5);
      var h = say(F.say) + '<div class="sw-lock">' + lampRow(bits) + '<div class="sw-side"><input type="text" id="swNum" class="sw-in" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="' + esc(S.tagType) + '" value="' + esc(w.val) + '"' + (w.ok ? ' disabled' : '') + '></div></div>';
      if (w.ok) h += say(sp.t === 31 ? F.ok31 : f(F.ok, { sum: sumText(bits), n: sp.t }), 'new verdict ok') + nextBtn();
      else h += (w.bad !== '' ? say(f(F.no, { x: w.bad }) + costText(), 'new verdict no') + (w.tries >= 2 ? say(f(F.hint, { sum: sumText(bits) }), 'new') : '') : '') + '<div class="row">' + tryBtn(E.readTyped(w.val) === null) + '</div>';
      return { job: w.ok ? S.nextJob : F.job, help: w.ok ? F.helpDone : F.help, stage: h, state: w.ok, spot: w.ok ? null : '#swNum', spotTag: S.tagType, focus: w.ok ? null : '#swNum',
        input: function (el) { if (el.id !== 'swNum') return; el.value = el.value.replace(/\D/g, ''); w.val = el.value; var b = document.querySelector('#stage [data-act="try"]'); if (b) b.disabled = E.readTyped(w.val) === null; },
        acts: { try: function () { var r = E.tryRead(w.val, bits); if (r.typed === null) return; if (r.ok) { w.ok = 1; w.bad = ''; snd('clunk'); } else { w.tries++; w.bad = String(r.typed); w.val = ''; wrongTry(); } }, next: nextStep },
        auto: function () { return w.ok ? ['[data-act="next"]'] : [{ type: '#swNum', text: String(sp.t) }, '[data-act="try"]']; } };
    },
    crack: function (sp, w) {
      var F = S.crack, h = say(sp.more ? F.say2 : F.say) + crackUI(sp.w, w);
      if (w.ok) h += say(f(F.ok, { w: sp.w }), 'new verdict ok') + nextBtn();
      else h += (w.said ? say(F.no + costText(), 'new verdict no') + (w.tries >= 2 ? say(F.hint, 'new') : '') : '') + '<div class="row">' + tryBtn(!full(w)) + '</div>';
      return crackScr(sp.w, w, { job: w.ok ? S.nextJob : F.job, help: w.ok ? F.helpDone : F.help, stage: h, state: w.ok,
        acts: { try: function () { var r = E.tryCrack(w.let, sp.w); if (r.ok) { w.ok = 1; w.wrong = []; snd('clunk'); } else { w.tries++; w.wrong = r.wrong; w.said = 1; wrongTry(); } }, next: nextStep } });
    },
    spell: function (sp, w) {
      var F = S.spell, word = sp.w, h = say(F.say) + '<div class="sw-groups">';
      for (var g = 0; g < word.length; g++) {
        h += '<div class="solid sw-grp' + (w.wrong.indexOf(g) >= 0 ? ' bad' : w.ok ? ' good' : '') + '" data-g="' + g + '"><span class="sw-ch">' + word.charAt(g) + '</span>' +
          lampRow(w.rows[g], { act: 'sp', pre: g + '-', off: w.ok, c: 40 }) + '<span class="sw-eq">' + esc(f(S.eq, { n: E.value(w.rows[g]) })) + '</span></div>';
      }
      h += '</div>' + abc();
      var first = w.wrong.length ? w.wrong[0] : -1;
      if (w.ok) h += say(f(F.ok, { w: word }), 'new verdict ok') + nextBtn();
      else h += (w.said && w.wrong.length ? say(F.no + costText(), 'new verdict no') + (w.tries >= 2 ? say(f(F.hint, { c: word.charAt(first), n: E.numOf(word.charAt(first)) }), 'new') : '') : '') + '<div class="row">' + tryBtn() + '</div>';
      var open = 0; while (open < word.length - 1 && E.value(w.rows[open]) === E.numOf(word.charAt(open))) open++;
      return { job: w.ok ? S.nextJob : f(F.job, { w: word }), help: w.ok ? F.helpDone : F.help, stage: h, state: w.ok, cls: 'sw-wide', spot: w.ok ? null : '.sw-grp[data-g="' + (first >= 0 ? first : open) + '"]', spotTag: S.tagSwitches,
        acts: { sp: function (a) { var q = a.split('-'), g = +q[0]; w.rows[g][+q[1]] ^= 1; snd('tick'); var x = w.wrong.indexOf(g); if (x >= 0) w.wrong.splice(x, 1); },
          try: function () { var r = E.trySpell(w.rows, word); if (r.ok) { w.ok = 1; w.wrong = []; snd('clunk'); } else { w.tries++; w.said = 1; w.wrong = r.wrong.map(function (x) { return x.i; }); wrongTry(); } }, next: nextStep },
        auto: function () {
          if (w.ok) return ['[data-act="next"]'];
          var want = E.encode(word);
          for (var g = 0; g < word.length; g++) { var tg = toggles(w.rows[g], want[g], 'sp', g + '-'); if (tg.length) return tg.slice(0, 1); }
          return ['[data-act="try"]'];
        } };
    },
    max: function (sp, w) {
      var F = S.max, h = say(F.say) + '<div class="sw-lock">' + lampRow(w.bits, { act: 'tog', off: w.done, group: S.tagSwitches }) + total(w.bits, 1) + '</div>';
      if (w.done) h += say(F.done, 'new verdict ok') + say(F.idea, 'new idea') + nextBtn();
      return { job: w.done ? F.jobDone || S.nextJob : F.job, help: w.done ? F.helpDone : F.help, stage: h, state: w.done, spot: w.done ? null : '.sw-row', spotTag: S.tagSwitches,
        acts: { tog: function (a) { w.bits[+a] ^= 1; snd('tick'); if (E.value(w.bits) === E.maxOf(8)) { w.done = 1; snd('clunk'); } }, next: nextStep },
        auto: function () { return w.done ? ['[data-act="next"]'] : toggles(w.bits, [1, 1, 1, 1, 1, 1, 1, 1], 'tog').slice(0, 1); } };
    },
    dial: function (sp, w) { return wire(w, S.dial, WP.dial, function (r) { return dialSvg(r.rest); }, function (r) { return r.best; }); },
    lamps: function (sp, w) { return wire(w, S.lamps, WP.lamps, function (r) { return '<div class="sw-lock">' + lampRow(r.bits, { bright: r.bright, cls: 'sw-wire' }) + '</div>'; }, function (r) { return r.sent; }); },
    open: function (sp) {
      var O = sp.o, d = st.d + 2;
      return { job: f(S.open.job, { d: d }), help: f(S.open.help, { d: d }), cls: 'sw-open',
        stage: '<p class="big">' + esc(O.big) + '</p>' + doors(st.d + 1) + say(O.idea, 'idea') + '<div class="row">' + btn('next', f(S.open.go, { d: d }), 0, 1) + '</div>',
        acts: { next: function () { nextStep(); snd('ding'); } }, auto: function () { return ['[data-act="next"]']; } };
    }
  };
  /* three readings off the wire, judged together at the end */
  function wire(w, F, plan, draw, best) {
    var h, k = 0;
    if (!w.done) {
      var r = plan[w.picks.length], nums = '';
      for (var n = 0; n <= 9; n++) nums += '<button data-act="pk" data-arg="' + n + '">' + n + '</button>';
      h = say(F.say) + '<div class="sw-wirebox"><div><div class="kicker">' + esc(f(F.count, { i: w.picks.length + 1 })) + '</div>' + draw(r) + '</div><div class="pick sw-nums">' + nums + '</div></div>';
    } else {
      var rows = '';
      plan.forEach(function (r, i) { var ok = w.picks[i] === r.sent; if (ok) k++; rows += '<tr class="' + (ok ? 'ok' : 'no') + '"><td>' + r.sent + '</td><td>' + w.picks[i] + '</td><td>' + (ok ? '✓' : '✗') + '</td></tr>'; });
      h = '<table class="solid sw-tab"><tr><th>' + esc(F.sent) + '</th><th>' + esc(F.read) + '</th><th></th></tr>' + rows + '</table>' + say(f(F.sum, { k: k }), 'new verdict ' + (k === 3 ? 'ok' : 'no')) +
        say(F === S.lamps && k < 3 ? F.whyLow : F.why, 'new idea') + nextBtn();
    }
    return { job: w.done ? F.jobDone || S.nextJob : F.job, help: w.done ? F.helpDone : F.help, stage: h, state: w.picks.length,
      acts: { pk: function (a) { if (w.done) return; w.picks.push(+a); snd('tick'); if (w.picks.length >= 3) { w.done = 1; snd('clunk'); } }, next: nextStep },
      auto: function () { return w.done ? ['[data-act="next"]'] : ['[data-act="pk"][data-arg="' + best(plan[w.picks.length]) + '"]']; } };
  }
  function dialSvg(x) {
    var a = -90 + x * 180, t = '', cx = 170, cy = 168;
    for (var d = 0; d <= 9; d++) {
      var r = (-180 + d * 20) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      t += '<line x1="' + (cx + c * 128).toFixed(1) + '" y1="' + (cy + s * 128).toFixed(1) + '" x2="' + (cx + c * 146).toFixed(1) + '" y2="' + (cy + s * 146).toFixed(1) + '"/>' +
        '<text x="' + (cx + c * 108).toFixed(1) + '" y="' + (cy + s * 108 + 7).toFixed(1) + '">' + d + '</text>';
    }
    return '<svg class="solid sw-dial" viewBox="0 0 340 186" role="img" aria-label="' + esc(S.dial.aria) + '"><path d="M 24 168 A 146 146 0 0 1 316 168" />' + t +
      '<g class="sw-needle" style="--a:' + a.toFixed(1) + 'deg"><line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - 122) + '"/></g><circle cx="' + cx + '" cy="' + cy + '" r="9"/></svg>';
  }

  /* ---------- a word in lamps, with a box for each letter (Door 3 and Set a secret) ---------- */
  function full(w) { return w.let.every(function (c) { return !!c; }); }
  function crackUI(word, w) {
    var rows = E.encode(word), h = '<div class="sw-groups">';
    for (var g = 0; g < word.length; g++) {
      var bad = w.wrong.indexOf(g) >= 0;
      h += '<div class="solid sw-grp' + (bad ? ' bad' : w.ok ? ' good' : '') + '" data-g="' + g + '">' + lampRow(rows[g], { c: 44, cls: 'words' }) + (bad && w.tries >= 2 ? '<span class="sw-eq">' + esc(f(S.eq, { n: E.value(rows[g]) })) + '</span>' : '') +
        '<input type="text" class="sw-let" data-i="' + g + '" autocomplete="off" autocapitalize="characters" aria-label="' + esc(f(S.letterBox, { i: g + 1 })) + '" value="' + esc(w.let[g] || '') + '"' + (w.ok || w.told ? ' disabled' : '') + '></div>';
    }
    return h + '</div>' + abc();
  }
  function crackScr(word, w, scr) {
    var at = w.wrong.length ? w.wrong[0] : w.let.findIndex(function (c) { return !c; });
    var live = !(w.ok || w.told);
    scr.cls = 'sw-wide';
    scr.spot = live && at >= 0 ? '.sw-grp[data-g="' + at + '"] .sw-row' : null; scr.spotTag = S.tagStart;
    scr.focus = live && at >= 0 ? '.sw-let[data-i="' + at + '"]' : null;
    scr.input = function (el) {
      if (!el.classList.contains('sw-let')) return;
      var i = +el.getAttribute('data-i'), c = el.value.toUpperCase().replace(/[^A-Z]/g, '').slice(-1);
      el.value = c; w.let[i] = c;
      var x = w.wrong.indexOf(i); if (x >= 0) { w.wrong.splice(x, 1); el.parentNode.classList.remove('bad'); }
      if (c) { var nx = document.querySelector('.sw-let[data-i="' + (i + 1) + '"]'); if (nx) { nx.focus(); nx.select(); } }
      var b = document.querySelector('#stage [data-act="try"]'); if (b) b.disabled = !full(w);
    };
    scr.auto = scr.auto || function () {
      if (!live) return ['[data-act="next"]'];
      return word.split('').map(function (c, i) { return { type: '.sw-let[data-i="' + i + '"]', text: c }; }).concat(['[data-act="try"]']);
    };
    return scr;
  }
  document.addEventListener('keydown', function (e) {
    var el = e.target;
    if (!el.classList || !el.classList.contains('sw-let')) return;
    var i = +el.getAttribute('data-i'), to = null;
    if (e.key === 'Backspace' && !el.value) to = i - 1; else if (e.key === 'ArrowLeft') to = i - 1; else if (e.key === 'ArrowRight') to = i + 1;
    if (to === null) return;
    var nx = document.querySelector('.sw-let[data-i="' + to + '"]'); if (nx) { e.preventDefault(); nx.focus(); nx.select(); }
  });
  document.addEventListener('focusin', function (e) { if (e.target.classList && e.target.classList.contains('sw-let')) try { e.target.select(); } catch (x) {} });

  /* ---------- extras ---------- */
  var X = S.x, setChoices = null, spd = { left: 0 }, nameText = '';
  function xs(id, base) { if (!st.x[id]) st.x[id] = base; return st.x[id]; }
  function backRow(more) { return '<div class="row">' + (more || '') + btn('back', X.back, 1) + '</div>'; }
  function back() { go('x-menu'); }
  var COLS = [48, 60, 15, 56, 39], PICN = ['heart', 'face', 'house'];
  function tileNote(id) {
    var x = st.x[id]; if (!x) return '';
    if (id === 'speed' || id === 'big') return x.best >= 0 ? f(id === 'speed' ? X.bestLocks : X.bestBig, { n: x.best }) : '';
    return x.n ? X.done : '';
  }
  var RID = S.riddle.qs;
  function newCrack(word) { return { let: word.split('').map(function () { return ''; }), tries: 0, ok: 0, wrong: [], said: 0 }; }
  function chk(off, label) { return '<button data-act="try" data-enter="1" data-want="1"' + (off ? ' disabled' : '') + '>' + esc(label) + '</button>'; }
  function wrong() {   /* a wrong try in the extras that judge a typed answer, for the wrong-answer walk. Returns the steps, or nothing. */
    var x;
    if (st.scr === 'x-double') { x = st.x.double; if (x && x.ph !== 2 && !x.ok && x.tries < 2) return [{ type: '#swNum', text: '1' }, '[data-act="try"]']; }
    if (st.scr === 'x-riddle') { x = st.x.riddle; if (x && x.w && !x.w.ok && x.w.tries < 2) return RID[x.i].w.split('').map(function (c, i) { return { type: '.sw-let[data-i="' + i + '"]', text: 'Q' }; }).concat(['[data-act="try"]']); }
    return null;
  }
  var EXTRA = {
    'x-menu': function () {
      return { chip: 5, job: X.job, help: X.help,
        stage: '<div class="tiles sw-tiles">' + X.tiles.map(function (t) { var note = tileNote(t.id); return '<button class="tile" data-act="open" data-arg="' + t.id + '"><strong>' + esc(t.t) + '</strong>' + esc(t.d) + (note ? '<small class="tag">' + esc(note) + '</small>' : '') + '</button>'; }).join('') + '</div>',
        acts: { open: function (a) { go('x-' + a); if (a === 'set') { xs('set', { ph: 0, n: 0 }).ph = 0; setChoices = null; } if (a === 'speed') xs('speed', { ph: 0, best: -1 }).ph = 0; if (a === 'big') { var b = xs('big', { ph: 0, best: -1 }); if (b.ph !== 1) newBig(b); } } },
        auto: function () { return []; } };
    },
    'x-set': function () {
      var F = S.set, x = xs('set', { ph: 0, n: 0 });
      if (!x.ph) {
        if (!setChoices) setChoices = shuffle(E.SETWORDS.slice()).slice(0, 6);
        return { chip: 5, job: F.job0, help: F.help0,
          stage: say(F.say0) + '<div class="pick">' + setChoices.map(function (w2) { return '<button data-act="word" data-arg="' + w2 + '">' + w2 + '</button>'; }).join('') + '</div><div class="row">' + btn('solo', F.solo, 1) + btn('back', X.back, 1) + '</div>',
          acts: { word: function (a) { startSet(x, a, 0); }, solo: function () { var pool = E.SETWORDS; startSet(x, pool[Math.floor(Math.random() * pool.length)], 1); }, back: back },
          auto: function () { return ['[data-act="solo"]']; } };
      }
      var over = x.ok || x.told, h = say(x.solo ? F.say1solo : F.say1) + crackUI(x.w, x);
      if (x.ok) h += say(f(F.ok, { w: x.w }), 'new verdict ok');
      else if (x.told) h += say(f(F.told, { w: x.w }), 'new');
      else if (x.said) h += say(F.no, 'new verdict no');
      h += backRow(over ? btn('again', F.again, 0, 1) : tryBtn(!full(x)) + (x.tries >= 2 ? btn('tell', F.tell, 1) : ''));
      return crackScr(x.w, x, { chip: 5, job: over ? F.jobDone : x.solo ? F.job1solo : F.job1, help: over ? F.helpDone : F.help1, stage: h, state: x.ph + '' + (over ? 1 : 0),
        acts: { try: function () { var r = E.tryCrack(x.let, x.w); if (r.ok) { x.ok = 1; x.wrong = []; x.n++; snd('clunk'); } else { x.tries++; x.wrong = r.wrong; x.said = 1; snd('thud'); } },
          tell: function () { x.told = 1; x.wrong = []; x.let = x.w.split(''); }, again: function () { x.ph = 0; setChoices = null; }, back: back },
        auto: function () { return over ? [] : x.w.split('').map(function (c, i) { return { type: '.sw-let[data-i="' + i + '"]', text: c }; }).concat(['[data-act="try"]']); } });
    },
    'x-speed': function () {
      var F = S.speed, x = xs('speed', { ph: 0, best: -1 });
      if (!x.ph) return { chip: 5, job: F.job0, help: F.help0, stage: say(F.say0) + (x.best >= 0 ? say(f(F.best, { n: x.best })) : '') + backRow(btn('go', F.go, 0, 1)),
        acts: { go: function () { x.ph = 1; x.score = 0; x.k = 0; x.seed = 1 + Math.floor(Math.random() * 1e9); x.bits = zeros(5); spd.left = Shell.FAST ? 6 : 60; spd.list = E.speedTargets(x.seed, 60); }, back: back }, auto: function () { return ['[data-act="go"]']; } };
      if (x.ph === 2) return { chip: 5, job: F.job2, help: F.help2, stage: '<p class="big">' + esc(f(F.end, { n: x.score })) + '</p>' + say(f(F.best, { n: x.best })) + backRow(btn('again', F.again, 0, 1)),
        acts: { again: function () { x.ph = 0; }, back: back }, auto: function () { return []; } };
      var tg = spd.list[x.k];
      return { chip: 5, job: F.job1, help: F.help1, state: 'run', spot: '.sw-row', spotTag: S.tagSwitches,
        stage: '<div class="sw-bar"><span class="solid sw-where" id="swScore">' + esc(f(F.score, { n: x.score })) + '</span><span class="solid sw-clock" id="swLeft">' + esc(f(F.left, { s: Math.ceil(spd.left) })) + '</span></div><div class="sw-lock">' + lampRow(x.bits, { act: 'tog', group: S.tagSwitches }) + '<div class="sw-side"><div class="solid sw-plate big">' + esc(f(F.target, { n: tg })) + '</div></div></div>' + backRow(),
        acts: { tog: function (a) { x.bits[+a] ^= 1; snd('tick'); if (E.value(x.bits) === tg) { x.score++; x.k++; x.bits = zeros(5); snd('ding'); } }, back: function () { x.ph = 0; back(); } },
        auto: function () { return toggles(x.bits, E.bitsOf(tg, 5), 'tog').slice(0, 1); } };
    },
    'x-pic': function () {
      var F = S.pic, x = xs('pic', { k: 0, rows: zeros(8), n: 0 }), name = PICN[x.k % PICN.length], want = E.PICS[name], v = E.vals(8), done = 1, h = '<div class="solid sw-picgrid"><div class="words sw-prow head"><span class="sw-pnum"></span>' + v.map(function (n) { return '<span class="sw-pv">' + n + '</span>'; }).join('') + '</div>';
      for (var r = 0; r < 8; r++) {
        var ok = x.rows[r] === want[r], bits = E.bitsOf(x.rows[r], 8); if (!ok) done = 0;
        h += '<div class="words sw-prow' + (ok ? ' ok' : '') + '"><span class="sw-pnum">' + want[r] + '</span>' + bits.map(function (b, c) { return ok ? '<span class="sw-cell' + (b ? ' on' : '') + '"></span>' : '<button class="sw-cell' + (b ? ' on' : '') + '" data-act="cell" data-arg="' + r + '-' + c + '" aria-label="' + esc(f(S.aria, { i: c + 1, s: b ? S.on : S.off })) + '"></button>'; }).join('') + '</div>';
      }
      h += '</div>';
      var first = 0; while (first < 7 && x.rows[first] === want[first]) first++;
      return { chip: 5, job: done ? F.jobDone : F.job, help: done ? F.helpDone : F.help, state: x.k + '' + done, cls: 'sw-picscr', spot: done ? null : '.sw-prow:nth-child(' + (first + 2) + ')', spotTag: S.tagRow,
        stage: '<div class="sw-picwrap">' + h + '<div class="sw-picside">' + (done ? say(f(F.done, { name: F.names[name] }), 'new verdict ok') : say(F.say)) + backRow(done ? btn('again', F.again, 0, 1) : '') + '</div></div>',
        acts: { cell: function (a) { var q = a.split('-'), r2 = +q[0]; x.rows[r2] ^= v[+q[1]]; snd('tick'); if (x.rows[r2] === want[r2]) snd('ding'); if (x.rows.every(function (n, i) { return n === want[i]; })) { x.n++; snd('fanfare'); } },
          again: function () { x.k++; x.rows = zeros(8); }, back: back },
        auto: function () { if (done) return []; return toggles(E.bitsOf(x.rows[first], 8), E.bitsOf(want[first], 8), 'cell', first + '-').slice(0, 1); } };
    },
    'x-colour': function () {
      var F = S.colour, x = xs('colour', { i: 0, bits: zeros(6), ok: 0, n: 0, ph: 0 });
      if (x.ph === 2) return { chip: 5, job: F.jobDone, help: F.helpDone, stage: say(F.done, 'idea') + backRow(btn('again', F.again, 0, 1)), acts: { again: function () { x.ph = 0; x.i = 0; x.bits = zeros(6); x.ok = 0; }, back: back }, auto: function () { return []; } };
      var want = E.bitsOf(COLS[x.i], 6), names = [F.red, F.green, F.blue], sw = '';
      for (var k = 0; k < 3; k++) sw += '<div class="solid sw-grp"><span class="sw-ch sm">' + esc(names[k]) + '</span>' + lampRow(x.bits.slice(k * 2, k * 2 + 2), { act: 'c', base: k * 2, vals: [2, 1], off: x.ok, c: 52 }) + '</div>';
      return { chip: 5, job: x.ok ? F.jobOk : F.job, help: x.ok ? F.helpOk : F.help, state: x.i + '' + x.ok, spot: x.ok ? null : '.sw-groups', spotTag: S.tagSwitches,
        stage: '<div class="kicker">' + esc(f(F.count, { i: x.i + 1 })) + '</div>' + (x.ok ? '' : say(F.say)) + '<div class="sw-colrow"><div class="solid sw-sq"><span class="lab">' + esc(F.target) + '</span><i style="background:' + E.colour(want) + '"></i></div><div class="solid sw-sq"><span class="lab">' + esc(F.yours) + '</span><i style="background:' + E.colour(x.bits) + '"></i></div><div class="sw-groups">' + sw + '</div></div>' +
          (x.ok ? say(F.ok, 'new verdict ok') : '') + backRow(x.ok ? btn('nx', F.nextC, 0, 1) : ''),
        acts: { c: function (a) { x.bits[+a] ^= 1; snd('tick'); if (E.key(x.bits) === E.key(want)) { x.ok = 1; snd('ding'); } },
          nx: function () { if (x.i >= COLS.length - 1) { x.ph = 2; x.n++; snd('fanfare'); } else { x.i++; x.bits = zeros(6); x.ok = 0; } }, back: back },
        auto: function () { return x.ok ? ['[data-act="nx"]'] : toggles(x.bits, want, 'c').slice(0, 1); } };
    },
    'x-big': function () {
      var F = S.big, x = xs('big', { ph: 0, best: -1 });
      if (!x.ph) newBig(x);
      if (x.ph === 2) return { chip: 5, job: F.jobDone, help: F.helpDone, stage: '<p class="big">' + esc(f(F.end, { n: x.right })) + '</p>' + say(f(F.best, { n: x.best })) + backRow(btn('again', F.again, 0, 1)), acts: { again: function () { newBig(x); }, back: back }, auto: function () { return []; } };
      var pr = E.pairs(x.seed, 10)[x.i], hi = Math.max(pr[0], pr[1]), lo = Math.min(pr[0], pr[1]), picked = x.pick >= 0;
      var rows = pr.map(function (n, k) { var cls = !picked ? '' : n === hi ? ' good' : k === x.pick ? ' bad' : ' off';
        return '<button class="sw-pickrow' + cls + '" data-act="row" data-arg="' + k + '"' + (picked ? ' disabled' : '') + '>' + lampRow(E.bitsOf(n, 5), { labels: 0, c: 50 }) + (picked ? '<span class="sw-num">' + n + '</span>' : '') + '</button>'; }).join('');
      var nxB = { b: x.i >= 9 ? F.seeScore : F.nextR };
      return { chip: 5, job: picked ? f(F.jobNext, nxB) : F.job, help: picked ? f(F.helpNext, nxB) : F.help, state: x.i + '' + (picked ? 1 : 0),
        stage: '<div class="kicker">' + esc(f(F.count, { i: x.i + 1 })) + '</div><div class="sw-two" data-group="' + esc(S.tagRow) + '">' + rows + '</div>' +
          (picked ? say(f(pr[x.pick] === hi ? F.right : F.wrong, { a: hi, b: lo }), 'new verdict ' + (pr[x.pick] === hi ? 'ok' : 'no')) : '') + backRow(picked ? btn('nx', x.i >= 9 ? F.seeScore : F.nextR, 0, 1) : ''),
        acts: { row: function (a) { if (picked) return; x.pick = +a; if (pr[x.pick] === hi) { x.right++; snd('ding'); } else snd('thud'); },
          nx: function () { if (x.i >= 9) { x.ph = 2; x.best = Math.max(x.best, x.right); snd('fanfare'); } else { x.i++; x.pick = -1; } }, back: back },
        auto: function () { return picked ? ['[data-act="nx"]'] : ['[data-act="row"][data-arg="' + (pr[0] === hi ? 0 : 1) + '"]']; } };
    },
    'x-riddle': function () {
      var F = S.riddle, x = xs('riddle', { i: 0, w: null, n: 0, ph: 0 });
      if (x.ph === 2) return { chip: 5, job: F.jobDone, help: F.helpDone, stage: say(F.done, 'idea') + backRow(btn('again', F.again, 0, 1)), acts: { again: function () { x.ph = 0; x.i = 0; x.w = null; }, back: back }, auto: function () { return []; } };
      var it = RID[x.i]; if (!x.w || x.w.let.length !== it.w.length) x.w = newCrack(it.w);
      var w = x.w, last = x.i >= RID.length - 1, nx = last ? F.finish : F.nextR;
      var h = '<div class="kicker">' + esc(f(F.count, { i: x.i + 1 })) + '</div><h2 class="stem">' + esc(it.q) + '</h2>' + crackUI(it.w, w);
      if (w.ok) h += say(f(F.ok, { w: it.w }), 'new verdict ok') + backRow(btn('nx', nx, 0, 1));
      else h += (w.said ? say(S.crack.no, 'new verdict no') + (w.tries >= 2 ? say(S.crack.hint, 'new') : '') : '') + backRow(chk(!full(w), F.check));
      return crackScr(it.w, w, { chip: 5, job: w.ok ? f(F.jobOk, { b: nx }) : F.job, help: w.ok ? f(F.helpOk, { b: nx }) : F.help, stage: h, state: x.i + '' + w.ok,
        acts: { try: function () { var r = E.tryCrack(w.let, it.w); if (r.ok) { w.ok = 1; w.wrong = []; snd('ding'); } else { w.tries++; w.wrong = r.wrong; w.said = 1; snd('thud'); } },
          nx: function () { x.w = null; if (last) { x.ph = 2; x.n++; snd('fanfare'); } else x.i++; }, back: back },
        auto: function () { return w.ok ? ['[data-act="nx"]'] : it.w.split('').map(function (c, i) { return { type: '.sw-let[data-i="' + i + '"]', text: c }; }).concat(['[data-act="try"]']); } });
    },
    'x-draw': function () {
      var F = S.draw, x = xs('draw', { rows: zeros(8), n: 0 }), v = E.vals(8), any = x.rows.some(Boolean);
      var h = '<div class="solid sw-picgrid"><div class="words sw-prow head"><span class="sw-pnum"></span>' + v.map(function (n) { return '<span class="sw-pv">' + n + '</span>'; }).join('') + '</div>';
      for (var r = 0; r < 8; r++) h += '<div class="words sw-prow"><span class="sw-pnum">' + x.rows[r] + '</span>' + E.bitsOf(x.rows[r], 8).map(function (b, c) { return '<button class="sw-cell' + (b ? ' on' : '') + '" data-act="cell" data-arg="' + r + '-' + c + '" aria-label="' + esc(f(S.aria, { i: c + 1, s: b ? S.on : S.off })) + '"></button>'; }).join('') + '</div>';
      h += '</div>';
      return { chip: 5, job: F.job, help: F.help, state: any ? 1 : 0, cls: 'sw-picscr', spot: any ? null : '.sw-picgrid', spotTag: F.tag,
        stage: '<div class="sw-picwrap">' + h + '<div class="sw-picside">' + say(F.say) + say(F.say2) + backRow(any ? btn('clear', F.clear, 1) : '') + '</div></div>',
        acts: { cell: function (a) { var q = a.split('-'); x.rows[+q[0]] ^= v[+q[1]]; x.n = 1; snd('tick'); }, clear: function () { x.rows = zeros(8); }, back: back },
        auto: function () { if (any) return []; var out = []; E.PICS.face.forEach(function (n, r2) { out = out.concat(toggles(zeros(8), E.bitsOf(n, 8), 'cell', r2 + '-')); }); return out; } };
    },
    'x-double': function () {
      var F = S.double, x = xs('double', { i: 0, val: '', tries: 0, ok: 0, n: 0, ph: 0 });
      if (x.ph === 2) return { chip: 5, job: F.jobDone, help: F.helpDone, stage: say(F.done, 'idea') + backRow(btn('again', F.again, 0, 1)), acts: { again: function () { x.ph = 0; x.i = 0; x.val = ''; x.tries = 0; x.ok = 0; }, back: back }, auto: function () { return []; } };
      var a = E.DOUBLES[x.i], bits = E.bitsOf(a, 8), after = E.shiftLeft(bits), b = E.value(after), last = x.i >= E.DOUBLES.length - 1, nx = last ? F.finish : F.nextR;
      var h = '<div class="kicker">' + esc(f(F.count, { i: x.i + 1 })) + '</div>' + say(F.say) +
        '<div class="sw-lock">' + lampRow(x.ok ? after : bits) + '<div class="sw-side">' + total(x.ok ? after : bits, 1) + '<label class="lab" for="swNum">' + esc(F.ask) + '</label><input type="text" id="swNum" class="sw-in" inputmode="numeric" autocomplete="off" maxlength="3" value="' + esc(x.val) + '"' + (x.ok ? ' disabled' : '') + '></div></div>';
      if (x.ok) h += say(f(F.ok, { a: a, b: b }), 'new verdict ok') + backRow(btn('nx', nx, 0, 1));
      else h += (x.tries ? say(F.no, 'new verdict no') + (x.tries >= 2 ? say(f(F.hint, { a: a }), 'new') : '') : '') + backRow(chk(!x.val, F.check));
      return { chip: 5, job: x.ok ? f(F.jobOk, { b: nx }) : F.job, help: x.ok ? f(F.helpOk, { b: nx }) : F.help, stage: h, state: x.i + '' + x.ok, spot: x.ok ? null : '#swNum', spotTag: S.tagType, focus: x.ok ? null : '#swNum',
        input: function (el) { if (el.id !== 'swNum') return; el.value = el.value.replace(/\D/g, ''); x.val = el.value; var bt = document.querySelector('#stage [data-act="try"]'); if (bt) bt.disabled = !x.val; },
        acts: { try: function () { if (!x.val) return; if (+x.val === b) { x.ok = 1; snd('ding'); } else { x.tries++; snd('thud'); } },
          nx: function () { if (last) { x.ph = 2; x.n++; snd('fanfare'); } else { x.i++; x.val = ''; x.tries = 0; x.ok = 0; } }, back: back },
        auto: function () { return x.ok ? ['[data-act="nx"]'] : [{ type: '#swNum', text: String(b) }, '[data-act="try"]']; } };
    },
    'x-flip': function () {
      var F = S.flip, x = xs('flip', { i: 0, bits: null, clicks: 0, ok: 0, n: 0, ph: 0 });
      if (x.ph === 2) return { chip: 5, job: F.jobDone, help: F.helpDone, stage: say(F.done, 'idea') + backRow(btn('again', F.again, 0, 1)), acts: { again: function () { x.ph = 0; x.i = 0; x.bits = null; x.clicks = 0; x.ok = 0; }, back: back }, auto: function () { return []; } };
      var lv = E.FLIPS[x.i], len = lv[0], t = lv[1]; if (!x.bits || x.bits.length !== len) x.bits = zeros(len);
      var sol = E.flipSolve(x.bits, t) || [], min = E.flipSolve(zeros(len), t).length, last = x.i >= E.FLIPS.length - 1, nx = last ? F.finish : F.nextP;
      var h = '<div class="kicker">' + esc(f(F.count, { i: x.i + 1 })) + '</div>' + say(F.say) +
        '<div class="sw-lock sw-flip">' + lampRow(x.bits, { act: 'sw', off: x.ok, cls: 'push' }) + '<div class="sw-side"><div class="solid sw-plate">' + esc(f(F.want, { n: t })) + '</div>' + total(x.bits, 1) + '</div></div>';
      if (x.ok) h += say(f(x.clicks === 1 ? F.ok1 : x.clicks === min ? F.okBest : F.ok, { n: x.clicks, m: min }), 'new verdict ok') + backRow(btn('nx', nx, 0, 1));
      else h += backRow(x.clicks ? btn('reset', F.reset, 1) : '');
      return { chip: 5, job: x.ok ? f(F.jobOk, { b: nx }) : f(F.job, { n: t }), help: x.ok ? f(F.helpOk, { b: nx }) : f(F.help, { n: t }), stage: h, state: x.i + '' + x.ok,
        spot: x.ok || !sol.length ? null : '.sw-col[data-arg="' + sol[0] + '"]', spotTag: S.tagPress,
        acts: { sw: function (a2) { if (x.ok) return; x.bits = E.flip(x.bits, +a2); x.clicks++; snd('tick'); if (E.value(x.bits) === t) { x.ok = 1; snd('ding'); } },
          reset: function () { x.bits = zeros(len); x.clicks = 0; },
          nx: function () { if (last) { x.ph = 2; x.n++; snd('fanfare'); } else { x.i++; x.bits = null; x.clicks = 0; x.ok = 0; } }, back: back },
        auto: function () { return x.ok ? ['[data-act="nx"]'] : ['[data-act="sw"][data-arg="' + sol[0] + '"]']; } };
    },
    'x-name': function () {
      var F = S.name, x = xs('name', { n: 0 });
      return { chip: 5, job: F.job, help: F.help, spot: '#swWord', spotTag: S.tagType, focus: '#swWord',
        stage: say(F.say) + '<input type="text" id="swWord" maxlength="10" autocomplete="off" aria-label="' + esc(F.box) + '" value="' + esc(nameText) + '"><div id="swNameOut">' + nameOut() + '</div>' + backRow(),
        input: function (el) { if (el.id !== 'swWord') return; nameText = el.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 10); el.value = nameText; if (nameText) x.n = 1; $('swNameOut').innerHTML = nameOut(); Shell.fit(); },
        acts: { back: back }, auto: function () { return nameText ? [] : [{ type: '#swWord', text: 'HELLO' }]; } };
    }
  };
  function nameOut() {
    var rows = E.nameRows(nameText); if (!rows.length) return '';
    return '<div class="sw-groups sm">' + rows.map(function (r) { return '<div class="solid sw-grp">' + lampRow(r.bits, { labels: 0, c: 26, cls: 'tiny' }) + '<span class="sw-ch sm">' + r.c + '</span></div>'; }).join('') + '</div><p class="lab">' + esc(f(S.name.bits, { n: rows.length * 5 })) + '</p>';
  }
  function startSet(x, word, solo) { x.ph = 1; x.w = word; x.solo = solo; x.let = word.split('').map(function () { return ''; }); x.tries = 0; x.wrong = []; x.ok = 0; x.told = 0; x.said = 0; }
  function newBig(x) { x.ph = 1; x.i = 0; x.pick = -1; x.right = 0; x.seed = 1 + Math.floor(Math.random() * 1e9); }

  /* ---------- the screens ---------- */
  var SCREENS = {
    hook: function () {
      var H = S.hook, sw = '<button class="sw-one' + (st.hk ? ' on' : '') + '" data-act="flip" aria-label="' + esc(f(S.aria, { i: 1, s: st.hk ? S.on : S.off })) + '"><span class="sw-lamp"></span><span class="sw-sw"><span class="sw-knob"></span></span></button>';
      if (!st.hook) return { chip: 0, job: H.job0, help: H.help0, cls: 'sw-dark', state: 0, spot: '.sw-one', spotTag: H.tag, stage: say(H.say0) + sw,
        acts: { flip: function () { st.hk = 1; st.hook = 1; snd('clunk'); } }, auto: function () { return ['[data-act="flip"]']; } };
      return { chip: 0, job: H.job1, help: H.help1, cls: st.hk ? 'sw-lit' : 'sw-dark', state: 1, stage: '<div class="sw-hook">' + sw + '<div><p class="big">' + esc(H.big) + '</p>' + say(H.say1) + '<div class="row">' + btn('next', S.next, 0, 1) + '</div></div></div>',
        acts: { flip: function () { st.hk ^= 1; snd('tick'); }, next: function () { go('about'); } }, auto: function () { return ['[data-act="next"]']; } };
    },
    about: function () {
      var A = S.about;
      return { chip: 0, job: A.job, help: A.help, stage: '<div class="card"><div class="kicker">' + esc(A.kicker) + '</div>' + A.lines.map(function (l) { return say(l); }).join('') + '</div><div class="row">' + btn('go', S.start, 0, 1) + '</div>',
        acts: { go: function () { go('ready'); Shell.firstDone(); } }, auto: function () { return ['[data-act="go"]']; } };
    },
    ready: function () {
      var R = S.ready;
      return { chip: 0, job: R.job, help: R.help, stage: '<p class="big">' + esc(R.big) + '</p>' + say(R.say) + doors(0) + '<div class="row">' + btn('go', R.go, 0, 1) + '</div>',
        acts: { go: function () { st.d = 0; st.i = 0; st.w = null; st.clk = CLOCK; st.over = 0; go('door'); snd('clunk'); } }, auto: function () { return ['[data-act="go"]']; } };
    },
    door: function () {
      var sp = step(), scr = KIND[sp.k](sp, st.w);
      scr.chip = st.d + 1; scr.stage = bar() + scr.stage; scr.state = st.d + '-' + st.i + '-' + (scr.state == null ? '' : scr.state);
      return scr;
    },
    out: function () {
      var O = S.out;
      return { chip: 5, job: O.job, help: O.help, cls: 'sw-lit', stage: '<p class="big sw-out">' + esc(O.big) + '</p>' + doors(4) + say(st.outT >= 0 ? f(O.sayIn, { t: mmss(st.outT) }) : O.sayOver) + '<div class="row">' + btn('more', O.go, 0, 1) + '</div>',
        acts: { more: function () { go('x-menu'); } }, auto: function () { return ['[data-act="more"]']; } };
    }
  };
  Object.keys(EXTRA).forEach(function (k) { SCREENS[k] = EXTRA[k]; });

  /* ---------- the clocks: they run only while she can work ---------- */
  var last = Date.now(), sinceSave = 0;
  setInterval(function () {
    var now = Date.now(), dt = (now - last) / 1000; last = now;
    if (!window.st || !Shell.live() || dt > 5) return;
    if (st.scr === 'door' && !st.over) {
      st.clk -= dt * Shell.SPEED; sinceSave += dt;
      if (st.clk <= 0) { st.clk = 0; st.over = 1; snd('buzz'); Shell.save(); }
      var c = $('swClock'); if (c) { c.textContent = clockText(); c.classList.toggle('over', !!st.over); }
      if (sinceSave > 30) { sinceSave = 0; Shell.save(); }
    }
    var x = st.x && st.x.speed;
    if (st.scr === 'x-speed' && x && x.ph === 1) {
      spd.left -= dt;
      if (spd.left <= 0) { x.ph = 2; x.best = Math.max(x.best, x.score); snd('fanfare'); Shell.save(); Shell.render(); }
      else { var l = $('swLeft'); if (l) l.textContent = f(S.speed.left, { s: Math.ceil(spd.left) }); }
    }
  }, 250);

  Shell.start({
    name: 'j1-07', key: 'j1l7-', S: S, first: 'hook', firstScreens: ['hook', 'about'], quiet: ['hook', 'about', 'ready'], menu: 'x-menu', screens: SCREENS, pic: pic,
    fresh: function () { return { d: 0, i: 0, w: null, clk: CLOCK, over: 0, hk: 0, hook: 0, outT: -1, x: {} }; },
    isMain: function (s) { return s === 'ready' || s === 'door' || s === 'out'; },
    isExtra: function (s) { return /^x-/.test(s); },
    noMins: function () { return st.scr === 'ready' || st.scr === 'door'; },   /* one clock at a time: the doors have their own */
    before: function () { if (st.scr === 'door') { var id = st.d + '-' + st.i; if (!st.w || st.w.id !== id) st.w = initW(step()); } },
    fit: function (over) { var b = document.body; b.classList.remove('sw-s'); if (over()) b.classList.add('sw-s'); },
    onLoad: function (s) {
      if (!s.x) s.x = {};
      if (s.x.speed && s.x.speed.ph === 1) s.x.speed.ph = 0;     /* a speed round does not carry over a reload */
      var m = /at(\d)(?:-(\d+))?/.exec(Shell.FLAG);              /* test flag: at2-3 opens Door 3, step 4 */
      if (m) { s.scr = 'door'; s.d = Math.min(3, +m[1]); s.i = Math.min(DOORS[s.d].length - 1, +(m[2] || 0)); s.w = null; s.hook = 1; }
      if (/xmenu/.test(Shell.FLAG)) s.scr = 'x-menu';
      if (/over/.test(Shell.FLAG)) s.clk = 3;
    },
    onLeave: function () { if (st.scr === 'x-speed' && st.x.speed) st.x.speed.ph = 0; },
    info: function () { var sp = st.scr === 'door' ? step() : null; return { d: st.d, i: st.i, kind: sp ? sp.k : null, steps: DOORS.map(function (D) { return D.length; }), clk: st.clk, over: st.over, x: st.x }; }
  });
  window.Lesson = { DOORS: DOORS, plan: P, wire: WP, CLOCK: CLOCK, COST: COST, firstScreens: ['hook', 'about'], extras: X.tiles.map(function (t) { return t.id; }), wrong: wrong };
})();
