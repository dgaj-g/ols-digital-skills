/* J1 Lesson 9, Sound Booth: the LESSON FILE gate (SPEC §9 test 5).
   Run: node ks3-dt/tools/hour-kit/booth/lesson-file-gate.js   (exit 0 = pass)
   Reads the PACKED lesson the platform serves and checks it against the hour's own strings:
   the five end questions are the ones the pupil sees (stems, options and explain lines byte for byte), the lesson is
   two hour chunks on the booth page, the brief went into the sealed keys, the manifest says ready and the
   recap pool holds five Lesson 9 items of four options each (J1 convention: the key says which option is right, one explain line).
   The source file (content-src) is read only to see that the brief is there before the pack.
   Every check runs again on broken copies (the CONTROLS), which must fail. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const SRC = process.env.KS3DT_CONTENT_SRC || path.join(process.env.HOME, 'Desktop/Claude Work/KS3 DT Platform/content-src');
const S = require(path.join(ROOT, 'platform', 'assets', 'booth', 'hour', 'strings.js')).STRINGS;
const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j1', 'lessons', 'j1-09.json'), 'utf8'));
const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j1', 'manifest.json'), 'utf8'));
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j1', 'recap-pool.json'), 'utf8'));
const SP = JSON.parse(fs.readFileSync(path.join(SRC, 'j1', 'recap-pool.json'), 'utf8'));   /* the answer keys: packed ones are sealed, so they are read from the source */
const SL = JSON.parse(fs.readFileSync(path.join(SRC, 'j1', 'lessons', 'j1-09.json'), 'utf8'));
const plain = s => String(s);

function problems(lesson, manifest, pool, src) {
  const p = [];
  const items = (lesson.exit && lesson.exit.items) || [];
  if (items.length !== 5 || S.end.qs.length !== 5) p.push('end questions: ' + items.length + ' in the lesson, ' + S.end.qs.length + ' on the page (want 5 and 5)');
  S.end.qs.forEach((q, i) => {
    const it = items[i] || {};
    if (it.stem !== plain(q.stem)) p.push('end question ' + (i + 1) + ' stem: "' + it.stem + '" is not "' + plain(q.stem) + '"');
    if (JSON.stringify(it.options) !== JSON.stringify(q.options.map(plain))) p.push('end question ' + (i + 1) + ' options differ from the page');
    if (it.id !== 'j1x9-' + (i + 1)) p.push('end question ' + (i + 1) + ' id is ' + it.id);
    const sk = src.keys && src.keys['j1x9-' + (i + 1)];
    if (!sk || sk.a !== 0 || sk.explain !== q.explain || sk.x !== 1) p.push('end question ' + (i + 1) + ' key is not answer 0 with the page\'s explain line');
  });
  const ch = lesson.chunks || [];
  if (ch.length !== 2) p.push('chunks: ' + ch.length + ' (want 2)');
  const [a, b] = ch;
  const page = 'assets/booth/hour.html';
  if (!a || a.id !== 'hour-first' || a.engine !== 'hour' || !a.config || a.config.page !== page || a.config.first !== 1 || a.config.beforeRecap !== true || a.config.lesson !== 'j1-09' || a.config.key !== 'booth')
    p.push('chunk 1 is not the hour-first booth chunk before the warm-up');
  if (!b || b.id !== 'hour' || b.engine !== 'hour' || !b.config || b.config.page !== page || b.config.lesson !== 'j1-09' || b.config.key !== 'booth' || b.config.enjoy !== 1 ||
      !b.config.stretch || b.config.stretch.extras !== 11 || b.config.stretch.refusable !== true)
    p.push('chunk 2 is not the hour chunk with eleven refusable extras and the enjoy question');
  if (!fs.existsSync(path.join(ROOT, 'platform', page))) p.push('the hour page ' + page + ' is missing');
  if (lesson.teacherBrief || lesson.keys) p.push('the packed lesson shows the brief or the keys in the open');
  if (!lesson.keysEnc) p.push('the packed lesson has no sealed keys');
  if (!src.teacherBrief || !src.teacherBrief.runningTheHour || !Array.isArray(src.teacherBrief.resources) || src.teacherBrief.resources.length !== 3 ||
      src.teacherBrief.resources.some(r => /PENDING/.test(String(r.href || ''))))
    p.push('the source lesson has no teacher brief with three resources and real deck links');
  /* the brief counts the extras twice: both must match the page (found on the live staff panel: "Ten extra games with thirty discs") */
  const words = JSON.stringify(src.teacherBrief || '');
  const n = (words.match(/\w+(?= (?:extra )?games\b)/gi) || []).map(w => w.toLowerCase()).filter(w => /^(?:\d+|ten|eleven|twelve|nine|extra)$/.test(w) && w !== 'extra');
  if (n.length < 3 || n.some(w => w !== 'eleven')) p.push('the brief does not say eleven extra games each time: ' + n.join(', '));
  if (!/ 33 discs/.test(words)) p.push('the brief does not say 33 discs');
  const row = (manifest.lessons || manifest).find(l => l.id === 'j1-09');
  if (!row || row.status !== 'ready' || row.file !== 'j1/lessons/j1-09.json' || row.num !== 9) p.push('manifest row for j1-09 is missing or not ready');
  if (row && !row.coverSuitability) p.push('manifest row for j1-09 has lost its cover setting');
  if (lesson.id !== 'j1-09' || lesson.num !== 9 || lesson.title !== S.title) p.push('lesson id, number or title is wrong');
  const rec = (pool.items || []).filter(it => it.lesson === 'j1-09');
  if (rec.length !== 5) p.push('recap items for j1-09: ' + rec.length + ' (want 5)');
  rec.forEach(it => {
    if (!it.options || it.options.length !== 4 || new Set(it.options).size !== 4) p.push('recap ' + it.id + ' does not have four different options');
    if (!pool.threads || !pool.threads[it.thread]) p.push('recap ' + it.id + ' thread ' + it.thread + ' is not in the pool');
    const k = SP.keys && SP.keys[it.id];
    if (!k || !Number.isInteger(k.a) || k.a < 0 || k.a > 3 || typeof k.explain !== 'string' || !k.explain) p.push('recap ' + it.id + ' has no key with an answer place 0 to 3 and one explain line');
    if (it.thread !== 'kp-sound') p.push('recap ' + it.id + ' is not on the kp-sound thread');
  });
  /* the spec's ids r-901 and r-902 were already side quest j1-sq1's: those two must still be there, as they were */
  const ids = (pool.items || []).map(it => it.id);
  if (new Set(ids).size !== ids.length) p.push('two recap items share an id');
  ['r-901', 'r-902'].forEach(id => { const it = (pool.items || []).find(x => x.id === id); if (!it || it.lesson !== 'j1-sq1') p.push('side quest item ' + id + ' is missing from the pool'); });
  return p;
}

const real = problems(L, M, R, SL);
const clone = o => JSON.parse(JSON.stringify(o));
const c1 = clone(L); c1.exit.items[2].stem += ' '; // CONTROL 1: one stem changed by a space
const c2 = clone(L); c2.chunks.pop();                                                     // CONTROL 2: the hour chunk dropped
const c3 = clone(M); (c3.lessons || c3).find(l => l.id === 'j1-09').status = 'soon';     // CONTROL 3: manifest not ready
const c4 = clone(R); c4.items.find(i => i.lesson === 'j1-09').options.pop();              // CONTROL 4: a recap item with three options
const c5 = clone(SL); delete c5.teacherBrief;                                              // CONTROL 5: no brief in the source
const c6 = clone(R); c6.items = c6.items.filter(i => i.id !== 'r-901');                    // CONTROL 6: a side quest item lost
const c7 = clone(SL); c7.teacherBrief = JSON.parse(JSON.stringify(c7.teacherBrief).replace(/play eleven extra games/, 'play ten extra games')); // CONTROL 7: the brief miscounts the extras
const ctl = [problems(c1, M, R, SL), problems(c2, M, R, SL), problems(L, c3, R, SL), problems(L, M, c4, SL), problems(L, M, R, c5), problems(L, M, c6, SL), problems(L, M, R, c7)].map(x => x.length > 0);

real.forEach(x => console.log('  ' + x));
console.log((real.length === 0 ? 'PASS' : 'FAIL') + ' lesson file · ' + real.length + ' problems · controls failed: ' + ctl.filter(Boolean).length + ' of 7');
process.exit(real.length === 0 && ctl.every(Boolean) ? 0 : 1);
