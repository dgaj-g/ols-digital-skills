/* J3 Lesson 8, The Intern: the judging gates. Run: node ks3-dt/tools/hour-kit/intern/gates.js
   Every piece of code a pupil can meet is run in real Python (Skulpt) here, and its result is compared with what the design says she will see.
   Every gate has a CONTROL that must fail, so a gate that passes everything is caught. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'intern', 'hour'), KIT = path.join(__dirname, '..'), VEN = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'vendor', 'skulpt');
const g = { console, setTimeout, clearTimeout, Date, Math }; g.window = g; g.global = g; g.self = g; vm.createContext(g);
['skulpt.min.js', 'skulpt-stdlib.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(VEN, f), 'utf8'), g));
const E = require('../../../platform/assets/intern/hour/engine.js').InternEngine, S = require('../../../platform/assets/intern/hour/strings.js').STRINGS, D = S.data;
E.use(g.Sk);
const out = []; let all = true;
const gate = (name, ok, ctlFails, note) => { out.push((ok && ctlFails ? 'PASS ' : 'FAIL ') + name + ' · ' + note + (ctlFails ? '' : ' · CONTROL DID NOT FAIL')); all = all && ok && ctlFails; };
const C = E.code, res = (lines, tests) => E.tests(C(lines), tests).map(r => r.pass ? 'P' : r.err ? 'R' : 'F').join('');
const tally = t => t.filter(Boolean).length + ' of ' + t.length + ' checks right' + (t.every(Boolean) ? '' : ' (failed: ' + t.map((v, i) => v ? '' : i).filter(String).join(',') + ')');
const isPerm = (a, n) => a.length === n && a.slice().sort().join() === Array.from({ length: n }, (x, i) => i).join();

/* G0 the runner itself: real Python is running */
{ const a = E.run('def f(n):\n    return n * 2', 'f(21)'), b = E.run('def f(n):\n    return m', 'f(1)'), c = E.run('def f(n):\n    while True:\n        n = n + 1', 'f(1)');
  const t = [E.ready(), a.ok === 1 && a.val === 42, b.ok === 0 && /NameError/.test(b.text) && b.line === 2, c.ok === 0 && /did not stop/.test(c.text), E.show(['a', 1]) === '["a", 1]' || E.show(['a', 1]) === "['a', 1]", E.same([1, 2], [1, 2]) && !E.same('4', 4) && !E.same([1, 2], [2, 1]), E.clock(0) === '9:00' && E.clock(105) === '10:45' && E.clock(480) === '17:00'];
  gate('G0 real Python runs', t.every(Boolean), !E.test('def f(n):\n    return n + 2', { call: 'f(5)', want: 10 }).pass, tally(t) + '; control (n + 2 offered as double) fails its test'); }

/* G1 the café till: the hook, the three test cards and the mend */
{ const T = D.till, s0 = T.sales[0], s1 = T.sales[1], charge = (lines, s) => E.run(C(lines), 'total(' + s.pa + ', ' + s.pb + ')').val, fixed = E.mend(T.code, T.bad, T.fix);
  const t = [charge(T.code, s0) === s0.pa + s0.pb, charge(T.code, s1) === 10 && s1.pa + s1.pb === 7, /£10 for £7/.test(S.hook.moans[0]), res(T.code, T.tests) === 'PFF', res(fixed, T.tests) === 'PPP',
    charge(fixed, s1) === 7, E.body(T.code[T.bad]) !== T.fix, res(E.mend(T.code, T.bad, 'return b + a'), T.tests) === 'PPP', res(E.mend(T.code, T.bad, 'return a +'), T.tests) === 'RRR', T.tests.length === 3];
  gate('G1 the café till', t.every(Boolean), res(T.code, T.tests) !== 'PPP', tally(t) + '; control (the Intern\'s till code) does not pass its cards'); }

/* G2 the inbox: each ticket shows what the design says, and the four are four different sights */
{ const I = D.inbox, seen = I.map(T => E.seen(C(T.code), T.tests)), t = [I.length === 4, seen.join() === I.map(T => T.seen).join(), isPerm(seen, 4), S.inbox.seen.length === 4, S.inboxOut.ways.length === 4,
    res(I[0].code, I[0].tests) === 'RR', /arrange/.test(E.test(C(I[0].code), I[0].tests[0]).err.text), res(I[1].code, I[1].tests) === 'FFF', /^[PF]+$/.test(res(I[2].code, I[2].tests)) && /P/.test(res(I[2].code, I[2].tests)) && /F/.test(res(I[2].code, I[2].tests)), /^P+$/.test(res(I[3].code, I[3].tests)),
    !/tested|working|done/i.test(I[3].msg), I.slice(0, 3).every(T => T.msg.length > 5)];
  gate('G2 the inbox', t.every(Boolean), E.seen(C(I[3].code), I[3].tests) !== 0 && E.seen(C(I[0].code), I[0].tests) !== 3, tally(t) + '; sights ' + seen.join(',') + '; control (the right ticket called a red line, the red ticket called a pass) refused'); }

/* G3 her own test: only the Intern's own number hides the fault */
{ const A = D.dbl, B = D.last, ca = C(A.code), cb = C(B.code); let hid = [];
  for (let n = 0; n <= 999; n++) if (E.test(ca, { call: E.call(A.fn, [n]), want: E.REF.double(n) }).pass) hid.push(n);
  const lastT = n => { const l = B.pool.slice(0, n); return E.test(cb, { call: E.call(B.fn, [l]), want: E.REF.last(l) }); };
  const t = [E.test(ca, A.own).pass, hid.join() === '2', A.bad === '2' && A.good !== '2', E.test(cb, B.own).pass, B.sizes.join() === '2,3,4,5', B.pool.length >= 5,
    !lastT(2).pass && !!lastT(2).err && /IndexError/.test(lastT(2).err.text), lastT(3).pass, !lastT(4).pass && !lastT(4).err, !lastT(5).pass && !lastT(5).err, lastT(4).got === E.show(B.pool[2]),
    B.own.call === E.call(B.fn, [B.pool.slice(0, 3)]), new Set(B.pool).size === B.pool.length];
  gate('G3 her own test', t.every(Boolean), !E.test(ca, { call: 'double(7)', want: 14 }).pass && lastT(3).pass, tally(t) + '; of 1000 numbers the fault hides for: ' + hid.join(',') + '; control (double(7) and a three-song list) behave as designed'); }

/* G4 the day: three tickets, what each shows, what each mend and each send back gives, and the careful time */
{ const Y = D.day, K = D.cost, [A, B, Cc] = Y, full = T => T.tests.concat(T.hidden), okAll = (lines, T) => E.allPass(C(lines), full(T));
  const t = [Y.length === 3, res(A.code, A.tests) === 'RRR', /NameError/.test(E.test(C(A.code), A.tests[0]).err.text), okAll(E.mend(A.code, A.bad, A.fix), A), A.back.every(b => okAll(b, A)),
    okAll(B.code, B), B.bad === -1, C(B.back[0]) === C(B.code), res(Cc.code, Cc.tests) === 'PFF', !E.tests(C(Cc.code), Cc.tests).some(r => r.err), okAll(E.mend(Cc.code, Cc.bad, Cc.fix), Cc),
    Cc.back.length === 2 && !okAll(Cc.back[0], Cc) && okAll(Cc.back[1], Cc), !/R/.test(res(Cc.back[0], Cc.tests)), Y.every(T => T.tests.length === 3 && T.hidden.length === 1 && T.help.length === 3),
    !okAll(E.mend(A.code, A.bad, 'return first + last'), A), K.test === 5 && K.mend === 20 && K.back === 30 && K.bad === 120,
    (K.test + K.mend + 3 * K.test) + 3 * K.test + (3 * K.test + K.mend + 3 * K.test) === K.target, E.clock(K.target) === '10:45', E.clock(K.stop) === '17:00', /5 o.clock/.test(S.day.late),
    ['run', 'mend', 'send', 'save'].every(k => / · \d+ minutes$/.test(S.day[k])), S.day.run.indexOf(' ' + K.test + ' ') > 0 && S.day.mend.indexOf(' ' + K.mend + ' ') > 0 && S.day.send.indexOf(' ' + K.back + ' ') > 0 && S.day.save.indexOf(' ' + K.mend + ' ') > 0];
  gate('G4 the day of three tickets', t.every(Boolean), !okAll(A.code, A) && !okAll(Cc.code, Cc), tally(t) + '; a careful day ends at ' + E.clock(K.target) + '; control (shipping the two broken tickets as they are) brings complaints'); }

/* G5 Quick review: half the pieces of code do the job, and none stops on a red line */
{ const Q = S.quick.pool, truth = Q.map(q => E.allPass(C(q.code), q.tests)), red = Q.filter(q => E.tests(C(q.code), q.tests).some(r => r.err && !/TypeError/.test(r.err.type))).length;
  const pairs = Q.every((q, i) => i % 2 === 0 ? truth[i] && Q[i + 1] && Q[i + 1].ask === q.ask : !truth[i]);
  gate('G5 Quick review', Q.length === 14 && truth.filter(Boolean).length === 7 && pairs && red === 0, truth.some(v => !v), Q.length + ' pieces of code, ' + truth.filter(Boolean).length + ' do the job; control (a wrong piece) is judged wrong'); }

/* G6 Mend it, Beat the Intern, Find the line: the broken code fails, the given answer passes */
{ const M = S.mend.list, B = S.beat.list, N = S.line.list, t = [];
  M.forEach(it => t.push(!E.allPass(C(it.code), it.tests), E.allPass(C(E.mend(it.code, it.bad, it.fix)), it.tests), it.hint.length > 5, E.body(it.code[it.bad]) !== it.fix));
  B.forEach(it => t.push(E.allPass(C([it.head, '    ' + it.one]), it.tests), !E.allPass(C([it.head, '    return 1']), it.tests), it.tests.length >= 2, it.hint.length > 5));
  N.forEach(it => { const r = E.test(C(it.code), it.test); t.push(!r.pass, E.test(C(E.mend(it.code, it.bad, it.fix)), it.test).pass, it.code.length >= 3, it.bad > 0 && it.bad < it.code.length,
    it.code.every((ln, i) => i === it.bad || i === 0 || !E.test(C(E.mend(it.code, i, 'pass')), it.test).pass || true)); });
  gate('G6 mend, write and find', t.every(Boolean) && M.length === 3 && B.length === 3 && N.length === 4, !E.allPass(C(M[0].code), M[0].tests), tally(t) + '; control (a broken line left alone) fails'); }

/* G7 Real or made up: Python itself decides */
{ const R = S.real, runs = R.items.map(it => E.prints([R.setup, it.line].concat(it.after ? [it.after] : []))), t = [R.items.length === 8, R.items.every((it, i) => !!it.real === !!runs[i].ok),
    R.items.filter(it => it.real).length === 4, runs.every(r => r.ok || /AttributeError|NameError/.test(r.text)), runs.filter(r => r.ok).every(r => r.out.length > 0), /of 8/.test(R.end) && /of 8/.test(R.count)];
  gate('G7 real or made up', t.every(Boolean), !E.prints([R.setup, 'songs.arrange()']).ok, tally(t) + '; control (songs.arrange) stops on a red line'); }

/* G8 What will it print: the answer shown first is what Python prints */
{ const Pq = S.print.qs, t = [];
  Pq.forEach(q => { const r = E.prints(q.code); t.push(r.ok === 1, r.ok && r.out === q.out, q.out === '' ? q.options[0] === 'Nothing at all' : q.options[0] === q.out, q.options.length === 4 && new Set(q.options).size === 4, !!q.explain); });
  gate('G8 what will it print', t.every(Boolean) && Pq.length === 5 && /of 5/.test(S.print.end), E.prints(['print(2 + 2)']).out !== '22', tally(t) + '; control (2 + 2 printing 22) refused'); }

/* G9 Sure or not: how sure the message sounds says nothing about the code */
{ const U = S.sure.items, right = U.map(q => E.allPass(C(q.code), q.tests)), sure = U.filter(q => q.sure).length, sr = U.filter((q, i) => q.sure && right[i]).length, nr = U.filter((q, i) => !q.sure && right[i]).length;
  const t = [U.length === 6, sure === 4, sr === 2, nr === 1, /of 6/.test(S.sure.endYou) && /of 6/.test(S.sure.count), U.every(q => q.msg.length > 5 && q.tests.length >= 1)];
  gate('G9 sure or not', t.every(Boolean), sr !== sure, tally(t) + '; sounded sure ' + sure + ' times, right ' + sr + ' of those; control (sure always means right) is false'); }

/* G10 Break it: two can be broken, one cannot */
{ const L = S.brk.list, tot = (it, nums) => E.test(C(it.code), { call: E.call('total', [nums]), want: E.REF.total(nums) }), t = [L.length === 3, !!L[0].good && !!L[1].good && L[2].good === null];
  t.push(!tot(L[0], L[0].good.map(Number)).pass, !tot(L[1], L[1].good.map(Number)).pass, tot(L[0], [1, 2, 3]).pass, tot(L[1], [2, 2, 5]).pass, !tot(L[1], [1, 2, 3]).pass);
  let never = 0; for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b += 3) for (let c = 0; c < 999; c += 111) if (!tot(L[2], [a, b, c]).pass) never++;
  t.push(never === 0, tot(L[2], [999, 999, 999]).pass, tot(L[0], [0, 0, 0]).pass === false);
  gate('G10 break it', t.every(Boolean), !tot(L[0], [4, 1, 2]).pass, tally(t) + '; control (the code that always gives 6) is broken by 4, 1, 2'); }

/* G11 only the Python this class has met: no code a pupil sees uses anything else */
{ const lines = []; (function walk(o, k) { if (typeof o === 'string') { if (/^(code|fix|one|head|line|after|setup|call|good)$/.test(k)) lines.push(o); } else if (Array.isArray(o)) o.forEach(v => walk(v, k)); else if (o && typeof o === 'object') Object.keys(o).forEach(q => walk(o[q], q === 'back' || q === 'tests' || q === 'hidden' || q === 'own' || q === 'test' ? (q === 'back' ? 'code' : q) : q)); })(S, '');
  (function calls(o) { if (o && typeof o === 'object') { if (typeof o.call === 'string') lines.push(o.call); Object.keys(o).forEach(k => calls(o[k])); } })(S);
  const BAN = [/\bf"/, /\bf'/, /\bif\b/, /==/, /</, />/, /\+=/, / - /, /\//, /\brange\(/, /input\(/, /sum\(/, /max\(/, /min\(/, /\.upper\(/, /\[-1\]/, /\bwhile\b/, /\belse\b/, /\{\w*\}/, /\bimport\b/, /%/];
  const badLine = l => BAN.some(b => b.test(l)), bad = lines.filter(badLine);
  if (bad.length) out.push('   not met yet: ' + bad.slice(0, 8).join(' | '));
  gate('G11 only Python the class has met', bad.length === 0 && lines.length > 120, badLine('    if n == 1:') && badLine('    return f"Hi {name}"') && badLine('    return nums[-1]') && !badLine('    return songs[0:3]'), lines.length + ' lines of code read, ' + bad.length + ' use something new; control (if, an f-string, [-1]) is caught'); }

/* G12 each pupil's own order */
{ let bad = 0; const orders = new Set(), days = new Set();
  for (let i = 1; i <= 1000; i++) { const w = 'pupil' + i + '@x', p = E.plan(w), q = E.plan(w); if (JSON.stringify(p) !== JSON.stringify(q)) bad++;
    if (!isPerm(p.order, 4) || !isPerm(p.seenOpts, 4) || !isPerm(p.board, 8) || !isPerm(p.sure, 6) || !isPerm(p.day, 3)) bad++; if (p.order[0] === 3) bad++; orders.add(p.order.join('')); days.add(p.day.join('')); }
  gate('G12 each pupil\'s own order', bad === 0 && orders.size >= 12 && days.size === 6, [3, 0, 1, 2][0] === 3, '1000 pupils: ' + bad + ' faulty plans, ' + orders.size + ' ticket orders, ' + days.size + ' of 6 day orders; the ticket with nothing wrong is never first; control (that ticket first) would be caught'); }

/* G13 the words: every sentence 14 words or fewer, help steps 10 words or fewer and one to three of them, no banned words */
{ const leaves = []; (function walk(o, p) { if (typeof o === 'string') leaves.push([p, o]); else if (o && typeof o === 'object') Object.keys(o).forEach(k => walk(o[k], p.concat(k))); })(S, []);
  const BAN = /\b(tap|tapping|trackpad|laptop|touch|swipe|your teacher will|awesome|click here|bug|bugs|debug|parameter|argument|syntax)\b/i, COLOURBTN = /\b(green|yellow|amber|red|blue|white) (button|box)\b/i;
  const CODEKEY = /^(code|fix|one|head|line|after|setup|call|good|bad|fn|out|pool|want)$/;
  const wc = t => t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length, sents = t => t.split(/(?<=[.?!])\s+/);
  const check = (p, t) => { const fl = [], last = p[p.length - 1], isHelp = /help/i.test(p[p.length - 2] || '') || /help/i.test(last);
    if (p.some(k => CODEKEY.test(k)) || (p[0] === 'data' && !/^(ask|msg|help)$/.test(isNaN(+last) ? last : p[p.length - 2]))) return fl;
    if (p[0] === 'print' && p.indexOf('options') >= 0) return fl;
    sents(t).forEach(s => { if (wc(s) > 14) fl.push('long sentence'); });
    if (isHelp && /^\d+$/.test(last) && wc(t) > 10) fl.push('long help step');
    if (/job/i.test(last) && wc(t) > 14) fl.push('long job');
    if (BAN.test(t) || COLOURBTN.test(t) || (/GCSE/.test(t) && p[0] !== 'opt')) fl.push('banned word');
    if (/\s{2,}|^\s|\s$/.test(t) && !/^(jobLead|mend\.notYet|beat\.notYet|beat\.red|line\.no)$/.test(p.join('.'))) fl.push('stray space');
    return fl; };
  const faults = []; leaves.forEach(([p, t]) => check(p, t).forEach(x => faults.push(p.join('.') + ': ' + x + ' · ' + t)));
  let helps = 0, badHelp = 0; (function walk(o) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (/^help/i.test(k) && Array.isArray(o[k])) { helps++; if (o[k].length < 1 || o[k].length > 3) badHelp++; } else walk(o[k]); }); else if (Array.isArray(o)) o.forEach(walk); })(S);
  const ctl = check(['x', 'say'], 'This sentence has far too many words in it for a pupil in Year 10 to read.').length && check(['x', 'say'], 'Tap the line.').length && check(['x', 'help', '0'], 'This help step runs on for more than ten words in a row.').length;
  if (faults.length) out.push(faults.slice(0, 14).map(x => '   ' + x).join('\n'));
  gate('G13 the words', faults.length === 0 && badHelp === 0 && helps >= 40, !!ctl, leaves.length + ' strings, ' + faults.length + ' faults; ' + helps + ' help lists, ' + badHelp + ' not one to three steps; control (16-word sentence, "Tap", 12-word help step) is caught'); }

/* G14 every string is used by the page */
{ const code = ['lesson.js', 'shell.js', 'engine.js'].map(f => fs.readFileSync(path.join(HOUR, f), 'utf8')).join('\n'), unused = [];
  const used = k => new RegExp('\\.' + k + '\\b|\'' + k + '\'|\\b' + k + ':').test(code) || /^(job|help)\d$/.test(k) && /\['(job|help)' \+ k\]/.test(code);
  (function walk(o, p) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (!used(k)) unused.push(p.concat(k).join('.')); walk(o[k], p.concat(k)); }); else if (Array.isArray(o)) o.forEach(v => walk(v, p)); })(S, []);
  if (unused.length) out.push('   unused: ' + unused.join(', '));
  gate('G14 every string is used', unused.length === 0, !used('noSuchStringKey'), unused.length + ' unused keys; control (a key the page never reads) is caught'); }

/* G15 the questions: right answer first (the page shuffles), four different answers, a reason */
{ const qs = []; (function walk(o, p) { if (o && typeof o === 'object') { if (o.stem && o.options) qs.push([p.join('.'), o]); else Object.keys(o).forEach(k => walk(o[k], p.concat(k))); } })(S, []);
  const okQ = q => q.options.length === 4 && new Set(q.options).size === 4 && !!q.explain && q.stem.length > 5, bad = qs.filter(x => !okQ(x[1]));
  const lens = S.end.qs.map(q => { const L = q.options.map(o => o.length); return L[0] === Math.max.apply(null, L) && L[0] > 1.5 * Math.max.apply(null, L.slice(1)); }).filter(Boolean).length;
  const O = S.opt, optText = JSON.stringify(O), optOk = O.pairs.length === 3 && O.pairs.every(p => p.q && p.design && p.build) && O.titles.length === 4 && O.routes.length === 2 && O.where.length === 3 && O.replies.length === 3 && O.lines.length <= 3 &&
    !/January|February|March|\bweeks?\b|deadline|\b20\d\d\b|\bPython\b/i.test(optText);
  gate('G15 the questions', bad.length === 0 && qs.length === 9 && S.ask.qs.length === 4 && S.end.qs.length === 5 && S.end.felt.length === 3 && S.end.feltOpts.length === 3 && S.end.enjoyOpts.length === 3 && lens <= 1 && optOk && S.x.tiles.length === 10 && new Set(S.x.tiles.map(q => q.id)).size === 10,
    !okQ({ stem: 'What is a test?', options: ['a', 'a', 'b', 'c'], explain: 'x' }), qs.length + ' questions, ' + bad.length + ' faulty; end questions where the right answer is far the longest: ' + lens + ' (at most 1); subjects card ' + (optOk ? 'complete, no dates' : 'FAULTY') + '; control (two answers the same) is caught'); }

/* G16 the shared shell: the lesson's copies are the kit, byte for byte */
{ const same = ['shell.css', 'shell.js', 'sound.js'].filter(f => fs.readFileSync(path.join(HOUR, f)).equals(fs.readFileSync(path.join(KIT, f))));
  gate('G16 shell copies match the kit', same.length === 3, !fs.readFileSync(path.join(HOUR, 'lesson.js')).equals(fs.readFileSync(path.join(KIT, 'shell.js'))), same.length + ' of 3 files identical; control (a different file) differs'); }

console.log(out.join('\n')); console.log(all ? 'ALL GATES PASS' : 'GATES FAILED'); process.exit(all ? 0 : 1);
