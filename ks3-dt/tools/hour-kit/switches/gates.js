/* J1 Lesson 7, Switches & Secrets: the judging gates. Run: node ks3-dt/tools/hour-kit/switches/gates.js
   Every gate has a CONTROL that must fail, so a gate that passes everything is caught. */
const fs = require('fs'), path = require('path');
const E = require('../../../platform/assets/switches/hour/engine.js').SwitchEngine, S = require('../../../platform/assets/switches/hour/strings.js').STRINGS;
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'switches', 'hour'), KIT = path.join(__dirname, '..');
const out = []; let all = true;
const gate = (name, ok, ctlFails, note) => { out.push((ok && ctlFails ? 'PASS ' : 'FAIL ') + name + ' · ' + note + (ctlFails ? '' : ' · CONTROL DID NOT FAIL')); all = all && ok && ctlFails; };
const WHO = []; for (let i = 1; i <= 1000; i++) WHO.push('pupil' + i + '@x');

/* G1 a row of lamps and its number agree, both ways, for every row of 2 to 8 lamps */
{ let bad = 0, ctl = 0; const rev = b => E.value(b.slice().reverse());
  for (let n = 2; n <= 8; n++) for (let v = 0; v < E.patterns(n); v++) { const b = E.bitsOf(v, n); if (E.value(b) !== v || b.length !== n) bad++; if (rev(b) !== v) ctl++; }
  gate('G1 lamps and numbers agree', bad === 0 && E.vals(5).join() === '16,8,4,2,1' && E.maxOf(8) === 255 && E.patterns(3) === 8, ctl > 0, bad + ' rows wrong of 508; control (lamps read backwards) ' + ctl + ' wrong'); }

/* G2 every word the lesson can show turns into lamps and back again */
{ const words = [].concat(E.POOLS.w3, E.POOLS.w4, E.POOLS.spell, E.SETWORDS, E.LONG.map(t => t.replace(/ /g, '')));
  const bad = words.filter(w => E.decode(E.encode(w)) !== w || !/^[A-Z]+$/.test(w));
  const four = w => w.split('').map(c => E.letterOf(E.value(E.bitsOf(E.numOf(c), 4))) || '?').join(''), ctl = words.filter(w => four(w) !== w);
  const lens = E.POOLS.w3.every(w => w.length === 3) && E.POOLS.w4.every(w => w.length === 4) && E.POOLS.spell.every(w => w.length >= 3 && w.length <= 4) && E.SETWORDS.every(w => w.length === 3);
  gate('G2 words survive lamps', bad.length === 0 && lens && new Set(E.SETWORDS).size === E.SETWORDS.length, ctl.length > 0, words.length + ' words, ' + bad.length + ' wrong; control (four lamps a letter) breaks ' + ctl.length); }

/* G3 every number a pupil is asked to make can be made, and no pupil gets the same number twice in a row of tasks */
{ let bad = 0, need8 = 0, dup = 0; const seenWords = new Set();
  WHO.forEach(w => { const p = E.plan(w), five = [].concat(p.seen, p.blind, p.bare, p.read);
    five.forEach(t => { if (!(t >= 1 && t <= 31)) bad++; }); p.byte.forEach(t => { if (!(t > 31 && t <= 255)) need8++; });
    if (new Set(five).size !== five.length) dup++; seenWords.add(p.w3 + p.w4 + p.spell);
    if (E.POOLS.w3.indexOf(p.w3) < 0 || E.POOLS.w4.indexOf(p.w4) < 0 || E.POOLS.spell.indexOf(p.spell) < 0) bad++; });
  gate('G3 every target can be made', bad === 0 && need8 === 0 && dup === 0 && seenWords.size > 20, !E.tryLock(E.bitsOf(32, 5), 32).ok,
    '1000 pupils: ' + bad + ' out of range, ' + need8 + ' eight-lamp targets that five lamps could make, ' + dup + ' repeats, ' + seenWords.size + ' different word sets; control (32 on five lamps) cannot open'); }

/* G4 the crackly wire: lamps always read right, the dial mostly does not, and the wire is the reason */
{ let lampBad = 0, lampN = 0, dialOK = 0, dialN = 0, under2 = 0, ctlOK = 0, notThree = 0, sameSent = 0;
  WHO.forEach(w => { const p = E.wirePlan(w); let wrong = 0;
    if (p.dial.length !== 3 || p.lamps.length !== 3) notThree++;
    if (new Set(p.dial.map(d => d.sent)).size !== p.dial.length) sameSent++;
    p.dial.forEach(d => { dialN++; if (d.best === d.sent) dialOK++; else wrong++; if (E.dialRead(E.dialSend(d.sent, 0)) === d.sent) ctlOK++; });
    if (wrong < 2) under2++;
    p.lamps.forEach(l => { lampN++; if (E.value(l.bright.map(E.lampRead)) !== l.sent || l.bits.length !== 4) lampBad++; }); });
  const pc = Math.round(100 * dialOK / dialN);
  gate('G4 the wire spoils the dial, never the lamps', lampBad === 0 && under2 === 0 && notThree === 0 && sameSent === 0 && pc < 40, ctlOK === dialN,
    lampN + ' lamp readings, ' + lampBad + ' wrong; dial read right ' + pc + ' % (needs under 40); pupils with fewer than two wrong dials ' + under2 + '; control (the same dial on a wire that does not move it) reads right ' + Math.round(100 * ctlOK / dialN) + ' %'); }

/* G5 the judging: right answers pass, wrong ones fail and say why */
{ const t = [
    E.tryLock([0, 0, 1, 0, 1], 5).ok, !E.tryLock([0, 0, 1, 0, 0], 5).ok, E.tryLock([0, 0, 1, 0, 0], 5).total === 4,
    E.tryRead('19', [1, 0, 0, 1, 1]).ok, E.tryRead(' 019 ', [1, 0, 0, 1, 1]).ok, !E.tryRead('10011', [1, 0, 0, 1, 1]).ok, !E.tryRead('', [1, 0, 0, 1, 1]).ok, !E.tryRead('19a', [1, 0, 0, 1, 1]).ok, E.readTyped('x') === null,
    E.tryCrack(['K', 'E', 'Y'], 'KEY').ok, E.tryCrack(['K', 'A', ''], 'KEY').wrong.join() === '1,2',
    E.trySpell(E.encode('OUT'), 'OUT').ok, E.trySpell([E.bitsOf(15, 5), E.bitsOf(20, 5), E.bitsOf(20, 5)], 'OUT').wrong.length === 1, E.trySpell([E.bitsOf(15, 5), E.bitsOf(20, 5), E.bitsOf(20, 5)], 'OUT').wrong[0].need === 21,
    E.foundAll({ '00': 1, '01': 1, '10': 1, '11': 1 }, 2), !E.foundAll({ '00': 1, '01': 1, '10': 1 }, 2), E.missing({ '00': 1, '01': 1, '10': 1 }, 2).join() === '11',
    E.onlyOne([0, 0, 1, 0, 0]) === 2, E.onlyOne([0, 1, 1, 0, 0]) === -1, E.letterOf(0) === null, E.letterOf(27) === null, E.letterOf(26) === 'Z',
    E.colour([1, 1, 0, 0, 0, 0]) === 'rgb(255,0,0)', E.colour([0, 0, 0, 0, 0, 0]) === 'rgb(0,0,0)', E.nameRows('Anna-Mae O\'Neill 2').map(r => r.c).join('') === 'ANNAMAEONE' ];
  const picsOK = Object.keys(E.PICS).every(k => E.PICS[k].length === 8 && E.PICS[k].every(v => v >= 0 && v <= 255));
  gate('G5 the judging', t.every(Boolean) && picsOK, !E.tryLock([1, 1, 1, 1, 1], 5).ok && !E.tryCrack(['Q', 'Q', 'Q'], 'KEY').ok, t.filter(Boolean).length + ' of ' + t.length + ' checks right; pictures are 8 rows of 0 to 255: ' + picsOK + '; control (all lamps on for 5, QQQ for KEY) is refused'); }

/* G6 Bigger or smaller: never 0, never two equal numbers, and every third pair has FEWER lamps on the bigger number */
{ const on = n => E.bitsOf(n, 5).filter(Boolean).length, ok = pr => pr[0] >= 1 && pr[1] >= 1 && pr[0] <= 31 && pr[1] <= 31 && pr[0] !== pr[1];
  let bad = 0, trick = 0, trickN = 0;
  for (let s = 1; s <= 500; s++) E.pairs(s, 10).forEach((pr, i) => { if (!ok(pr)) bad++; if (i % 3 === 2) { trickN++; const big = Math.max(pr[0], pr[1]), small = Math.min(pr[0], pr[1]); if (on(big) < on(small)) trick++; } });
  let sp = 0; for (let s = 1; s <= 500; s++) { const t = E.speedTargets(s, 40); t.forEach((v, i) => { if (!(v >= 1 && v <= 31) || (i && v === t[i - 1])) sp++; }); }
  gate('G6 fair pairs and speed targets', bad === 0 && trick === trickN && sp === 0, !ok([0, 5]) && !ok([7, 7]), '5000 pairs, ' + bad + ' unfair; ' + trick + ' of ' + trickN + ' third pairs have fewer lamps on the bigger number; ' + sp + ' bad speed targets; control ([0,5] and [7,7]) is refused'); }

/* G7 the words: every sentence 14 words or fewer, help steps 10 words or fewer and one to three of them, no banned words */
{ const leaves = []; (function walk(o, p) { if (typeof o === 'string') leaves.push([p, o]); else if (o && typeof o === 'object') Object.keys(o).forEach(k => walk(o[k], p.concat(k))); })(S, []);
  const BAN = /\b(tap|tapping|trackpad|laptop|touch|swipe|your teacher will|awesome|binary digit|click here)\b/i, COLOURBTN = /\b(green|yellow|amber|red|blue|white) (button|box)\b/i;
  const wc = t => t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length, sents = t => t.split(/(?<=[.?!])\s+/);
  const check = (p, t) => { const f = [], isHelp = /help/i.test(p[p.length - 2] || '') || /help/i.test(p[p.length - 1]);
    if (p[0] === 'teacher') return f;
    sents(t).forEach(s => { if (wc(s) > 14) f.push('long sentence'); });
    if (isHelp && /^\d+$/.test(p[p.length - 1]) && wc(t) > 10) f.push('long help step');
    if (/job/i.test(p[p.length - 1]) && wc(t) > 14) f.push('long job');
    if (BAN.test(t) || COLOURBTN.test(t)) f.push('banned word');
    if (/\s{2,}|^\s|\s$/.test(t) && p[0] !== 'jobLead') f.push('stray space');
    if (/[a-z]$/.test(t) && wc(t) > 5 && !/aria|tag|options|^words\./i.test(p.join('.'))) f.push('no full stop');
    return f; };
  const faults = []; leaves.forEach(([p, t]) => check(p, t).forEach(x => faults.push(p.join('.') + ': ' + x + ' · ' + t)));
  let helps = 0, badHelp = 0; (function walk(o) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (/^help/i.test(k) && Array.isArray(o[k])) { helps++; if (o[k].length < 1 || o[k].length > 3) badHelp++; } else walk(o[k]); }); })(S);
  const ctl = check(['x', 'say'], 'This sentence has far too many words in it for a pupil in Year 8 to read.').length && check(['x', 'say'], 'Tap the switch.').length && check(['x', 'help', '0'], 'This help step runs on for more than ten words in a row.').length;
  if (faults.length) out.push(faults.slice(0, 12).map(x => '   ' + x).join('\n'));
  gate('G7 the words', faults.length === 0 && badHelp === 0 && helps >= 20, !!ctl, leaves.length + ' strings, ' + faults.length + ' faults; ' + helps + ' help lists, ' + badHelp + ' not one to three steps; control (16-word sentence, "Tap", 12-word help step) is caught'); }

/* G8 every string is used by the page */
{ const code = ['lesson.js', 'shell.js'].map(f => fs.readFileSync(path.join(HOUR, f), 'utf8')).join('\n'), unused = [];
  const used = k => new RegExp('\\.' + k + '\\b|\'' + k + '\'').test(code);
  (function walk(o, p) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (p[0] === 'teacher' || k === 'teacher') return; if (!used(k)) unused.push(p.concat(k).join('.')); walk(o[k], p.concat(k)); }); else if (Array.isArray(o)) o.forEach(v => walk(v, p)); })(S, []);
  if (unused.length) out.push('   unused: ' + unused.join(', '));
  gate('G8 every string is used', unused.length === 0, !used('noSuchStringKey'), unused.length + ' unused keys; control (a key the page never reads) is caught'); }

/* G9 the questions: the five end questions and every question on the way. Right answer first (the page shuffles), four different answers, a reason */
{ const qs = []; (function walk(o, p) { if (o && typeof o === 'object') { if (o.stem && o.options) qs.push([p.join('.'), o]); else Object.keys(o).forEach(k => walk(o[k], p.concat(k))); } })(S, []);
  const okQ = q => q.options.length === 4 && new Set(q.options).size === 4 && !!(q.explain || q.after) && q.stem.length > 5, bad = qs.filter(x => !okQ(x[1]));
  const pic = S.end.qs.filter(q => q.pic), picOK = pic.every(q => String(E.value(q.pic.split('').map(Number))) === q.options[0]);
  const lens = S.end.qs.map(q => { const L = q.options.map(o => o.length); return L[0] === Math.max.apply(null, L) && L[0] > 1.5 * Math.max.apply(null, L.slice(1)); }).filter(Boolean).length;
  gate('G9 the questions', bad.length === 0 && S.end.qs.length === 5 && S.end.felt.length === 3 && S.end.feltOpts.length === 3 && S.end.enjoyOpts.length === 3 && picOK && lens <= 1, !okQ({ stem: 'What is a bit?', options: ['a', 'a', 'b', 'c'], explain: 'x' }),
    qs.length + ' questions, ' + bad.length + ' faulty; picture answers match the engine: ' + picOK + '; questions where the right answer is far the longest: ' + lens + ' (at most 1); control (two answers the same) is caught'); }

/* G10 the shared shell: the lesson's copies are the kit, byte for byte */
{ const same = ['shell.css', 'shell.js', 'sound.js'].filter(f => fs.readFileSync(path.join(HOUR, f)).equals(fs.readFileSync(path.join(KIT, f))));
  gate('G10 shell copies match the kit', same.length === 3, !fs.readFileSync(path.join(HOUR, 'lesson.js')).equals(fs.readFileSync(path.join(KIT, 'shell.js'))), same.length + ' of 3 files identical; control (a different file) differs'); }

/* G11 the four later extras: riddles, Double it, Tangled switches, and ten different boxes in the list */
{ const z = n => new Array(n).fill(0), R = S.riddle.qs, t = [];
  t.push(R.length === 4 && /of 4/.test(S.riddle.count), R.every(r => /^[A-Z]{4,5}$/.test(r.w) && E.decode(E.encode(r.w)) === r.w && /\?$/.test(r.q)), new Set(R.map(r => r.w)).size === 4,
    E.DOUBLES.length === 5 && /of 5/.test(S.double.count), E.DOUBLES.every(a => a >= 1 && a <= 127 && E.value(E.shiftLeft(E.bitsOf(a, 8))) === 2 * a), new Set(E.DOUBLES).size === 5,
    E.FLIPS.length === 5 && /of 5/.test(S.flip.count), E.FLIPS.every(l => { const sol = E.flipSolve(z(l[0]), l[1]); if (!sol) return false; let b = z(l[0]); sol.forEach(i => { b = E.flip(b, i); }); return E.value(b) === l[1] && l[1] > 0 && l[1] < (1 << l[0]); }),
    E.flipSolve(z(E.FLIPS[0][0]), E.FLIPS[0][1]).length === 1, E.FLIPS.map(l => E.flipSolve(z(l[0]), l[1]).length).every((n, i, a) => !i || n >= a[i - 1]),
    E.flip([0, 0, 0, 0], 0).join('') === '1100' && E.flip([0, 0, 0, 0], 2).join('') === '0111' && E.flip([1, 1, 0, 0], 0).join('') === '0000',
    S.x.tiles.length === 10 && new Set(S.x.tiles.map(x => x.id)).size === 10 && new Set(S.x.tiles.map(x => x.t)).size === 10,
    S.x.tiles.every(x => fs.readFileSync(path.join(HOUR, 'lesson.js'), 'utf8').indexOf("'x-" + x.id + "'") > 0));
  /* every state a pupil can reach in a puzzle still has a way to the answer (so the ring in the help always has a switch to show) */
  let dead = 0; E.FLIPS.forEach(l => { for (let m = 0; m < (1 << l[0]); m++) if (!E.flipSolve(E.bitsOf(m, l[0]), l[1])) dead++; });
  gate('G11 the later extras', t.every(Boolean) && dead === 0, E.flipSolve(z(5), 1) === null && E.value(E.shiftLeft(E.bitsOf(200, 8))) !== 400,
    t.filter(Boolean).length + ' of ' + t.length + ' checks right; puzzle states with no way to the answer: ' + dead + '; control (five tangled lamps cannot make 1; doubling 200 does not fit in eight lamps) is caught'); }

console.log(out.join('\n')); console.log(all ? 'ALL GATES PASS' : 'GATES FAILED'); process.exit(all ? 0 : 1);
