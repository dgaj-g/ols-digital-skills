/* J3 Lesson 8, The Intern: the judge. It runs real Python (Skulpt, the same runner the platform's code rooms use)
   and compares what the code gives with what a test card wants. Nothing here is a stored verdict:
   every pass, fail and red line a pupil sees comes from running the code.
   In the page Skulpt is loaded before this file. The gates load it in node and hand it in with use(). */
(function (g) {
  'use strict';
  var Sk = null, memo = {};
  function use(sk) { Sk = sk; memo = {}; }
  function ready() { if (!Sk && g.Sk) Sk = g.Sk; return !!(Sk && Sk.importMainWithBody && Sk.builtinFiles && Sk.builtinFiles.files); }
  function read(x) { if (Sk.builtinFiles.files[x] === undefined) throw "File not found: '" + x + "'"; return Sk.builtinFiles.files[x]; }

  /* run(code, call): the code, then one call whose answer is kept. { ok, out, val } or { ok: 0, type, line, text } */
  function run(code, call) {
    var key = code + '\u0001' + (call || ''); if (memo[key]) return memo[key];
    var out = '', res, n = code.split('\n').length;
    try {
      Sk.configure({ output: function (t) { out += t; }, read: read, execLimit: 1500, __future__: Sk.python3 });
      Sk.execStart = new Date();
      var m = Sk.importMainWithBody('<stdin>', false, code + '\n' + (call ? '__r = ' + call + '\n' : ''), false), r = m.$d.__r;
      res = { ok: 1, out: out, val: r === undefined ? null : Sk.ffi.remapToJs(r) };
    } catch (e) {
      var type = (e && e.tp$name) || 'Error', line = e && e.traceback && e.traceback[0] ? e.traceback[0].lineno : 0, text = String(e);
      if (type === 'TimeLimitError') { text = 'TimeLimitError: the code did not stop'; line = 0; }
      if (line > n) { text = text.replace(/ on line \d+$/, ''); line = 0; }   /* the fault showed on the test's own line, not in her code */
      res = { ok: 0, out: out, type: type, line: line, text: text };
    }
    memo[key] = res; return res;
  }
  /* how a value is written on a card: the way she would type it in Python */
  function show(v) {
    if (v === null || v === undefined) return 'None';
    if (typeof v === 'string') return '"' + v + '"';
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    if (Array.isArray(v)) return '[' + v.map(show).join(', ') + ']';
    return String(v);
  }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b) && typeof a === typeof b; }
  function call(name, args) { return name + '(' + args.map(show).join(', ') + ')'; }
  /* one test card { call, want } against the code: { pass, got, err } */
  function test(code, t) {
    var r = run(code, t.call);
    return { pass: !!r.ok && same(r.val, t.want), got: r.ok ? show(r.val) : '', err: r.ok ? null : r };
  }
  function tests(code, list) { return list.map(function (t) { return test(code, t); }); }
  function allPass(code, list) { return tests(code, list).every(function (r) { return r.pass; }); }
  /* what she saw: 0 a red line · 1 every test fails · 2 some pass, some fail · 3 every test passes */
  function seen(code, list) {
    var rs = tests(code, list), p = rs.filter(function (r) { return r.pass; }).length;
    if (rs.some(function (r) { return r.err; })) return 0;
    return p === 0 ? 1 : p < rs.length ? 2 : 3;
  }
  function counts(code, list) { var rs = tests(code, list); return { pass: rs.filter(function (r) { return r.pass; }).length, fail: rs.filter(function (r) { return !r.pass && !r.err; }).length, red: rs.filter(function (r) { return r.err; }).length }; }
  /* her typed line goes in place of line i, with that line's own indent */
  function clean(t) { return String(t == null ? '' : t).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\t/g, ' ').replace(/^\s+|\s+$/g, '').slice(0, 60); }
  function mend(lines, i, text) { var c = lines.slice(), ind = /^ */.exec(lines[i])[0]; c[i] = ind + clean(text); return c; }
  function body(line) { return line.replace(/^ +/, ''); }
  function code(lines) { return lines.join('\n'); }
  /* a whole small program: what it prints, or its red line */
  function prints(lines) { var r = run(code(lines), ''); return r.ok ? { ok: 1, out: r.out.replace(/\n$/, '') } : { ok: 0, text: r.text, line: r.line, type: r.type }; }

  /* the right answers for tests a pupil makes up herself */
  var REF = {
    double: function (n) { return 2 * n; },
    last: function (a) { return a[a.length - 1]; },
    total: function (a) { return a[0] + a[1] + a[2]; },
    greet: function (n) { return 'Hello, ' + n + '!'; },
    count: function (a) { return a.length; }
  };
  /* the day clock in Your call: minutes after 9:00 */
  function clock(min) { var h = 9 + Math.floor(min / 60), m = min % 60; return h + ':' + (m < 10 ? '0' : '') + m; }
  /* each pupil's own order, from her name: the same every time she comes back */
  function seedOf(who) { var h = 2166136261; for (var i = 0; i < who.length; i++) { h ^= who.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rnd(seed) { var s = seed || 1; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function mix(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function plan(who) {
    var r = rnd(seedOf(String(who || 'me'))), order = mix([0, 1, 2, 3], r);
    if (order[0] === 3) { order[0] = order[1]; order[1] = 3; }   /* the ticket that is right is never the first one she opens */
    return { order: order, seenOpts: mix([0, 1, 2, 3], r), board: mix([0, 1, 2, 3, 4, 5, 6, 7], r), sure: mix([0, 1, 2, 3, 4, 5], r), day: mix([0, 1, 2], r) };
  }
  g.InternEngine = { use: use, ready: ready, run: run, show: show, same: same, call: call, test: test, tests: tests, allPass: allPass, seen: seen, counts: counts,
    clean: clean, mend: mend, body: body, code: code, prints: prints, REF: REF, clock: clock, plan: plan };
})(typeof window !== 'undefined' ? window : module.exports);
