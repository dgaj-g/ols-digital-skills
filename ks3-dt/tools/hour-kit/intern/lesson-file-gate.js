/* J3 Lesson 8, The Intern: the LESSON FILE gate (SPEC §9 test 5).
   Run: node ks3-dt/tools/hour-kit/intern/lesson-file-gate.js   (exit 0 = pass)
   Reads the PACKED lesson the platform serves and checks it against the hour's own strings:
   the five end questions are the ones the pupil sees (backticks taken out, nothing else changed), the lesson is
   two hour chunks on the intern page, the brief went into the sealed keys, the manifest says ready and the
   recap pool holds five Lesson 8 items of four options each, each with four explain lines.
   The source file (content-src) is read only to see that the brief is there before the pack.
   Every check runs again on broken copies (the CONTROLS), which must fail. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const SRC = process.env.KS3DT_CONTENT_SRC || path.join(process.env.HOME, 'Desktop/Claude Work/KS3 DT Platform/content-src');
const S = require(path.join(ROOT, 'platform', 'assets', 'intern', 'hour', 'strings.js')).STRINGS;
const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j3', 'lessons', 'j3-08.json'), 'utf8'));
const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j3', 'manifest.json'), 'utf8'));
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j3', 'recap-pool.json'), 'utf8'));
const SP = JSON.parse(fs.readFileSync(path.join(SRC, 'j3', 'recap-pool.json'), 'utf8'));   /* the answer keys: packed ones are sealed, so they are read from the source */
const SL = JSON.parse(fs.readFileSync(path.join(SRC, 'j3', 'lessons', 'j3-08.json'), 'utf8'));
const plain = s => String(s).replace(/`/g, '');

function problems(lesson, manifest, pool, src) {
  const p = [];
  const items = (lesson.exit && lesson.exit.items) || [];
  if (items.length !== 5 || S.end.qs.length !== 5) p.push('end questions: ' + items.length + ' in the lesson, ' + S.end.qs.length + ' on the page (want 5 and 5)');
  S.end.qs.forEach((q, i) => {
    const it = items[i] || {};
    if (it.stem !== plain(q.stem)) p.push('end question ' + (i + 1) + ' stem: "' + it.stem + '" is not "' + plain(q.stem) + '"');
    if (JSON.stringify(it.options) !== JSON.stringify(q.options.map(plain))) p.push('end question ' + (i + 1) + ' options differ from the page');
    if (it.id !== 'j3x8-' + (i + 1)) p.push('end question ' + (i + 1) + ' id is ' + it.id);
    if (JSON.stringify(it).indexOf('`') >= 0) p.push('end question ' + (i + 1) + ' still holds a backtick');
  });
  const ch = lesson.chunks || [];
  if (ch.length !== 2) p.push('chunks: ' + ch.length + ' (want 2)');
  const [a, b] = ch;
  const page = 'assets/intern/hour.html';
  if (!a || a.id !== 'hour-first' || a.engine !== 'hour' || !a.config || a.config.page !== page || a.config.first !== 1 || a.config.beforeRecap !== true || a.config.lesson !== 'j3-08' || a.config.key !== 'intern')
    p.push('chunk 1 is not the hour-first intern chunk before the warm-up');
  if (!b || b.id !== 'hour' || b.engine !== 'hour' || !b.config || b.config.page !== page || b.config.lesson !== 'j3-08' || b.config.key !== 'intern' || b.config.enjoy !== 1 ||
      !b.config.stretch || b.config.stretch.extras !== 10 || b.config.stretch.refusable !== true)
    p.push('chunk 2 is not the hour chunk with ten refusable extras and the enjoy question');
  if (!fs.existsSync(path.join(ROOT, 'platform', page))) p.push('the hour page ' + page + ' is missing');
  if (lesson.teacherBrief || lesson.keys) p.push('the packed lesson shows the brief or the keys in the open');
  if (!lesson.keysEnc) p.push('the packed lesson has no sealed keys');
  if (!src.teacherBrief || !src.teacherBrief.runningTheHour || !Array.isArray(src.teacherBrief.resources) || src.teacherBrief.resources.length !== 4)
    p.push('the source lesson has no teacher brief with four resources');
  const row = (manifest.lessons || manifest).find(l => l.id === 'j3-08');
  if (!row || row.status !== 'ready' || row.file !== 'j3/lessons/j3-08.json' || row.num !== 8) p.push('manifest row for j3-08 is missing or not ready');
  if (row && row.story) p.push('manifest row for j3-08 carries a story key');
  if (lesson.id !== 'j3-08' || lesson.num !== 8 || lesson.title !== 'The Intern') p.push('lesson id, number or title is wrong');
  const rec = (pool.items || []).filter(it => it.lesson === 'j3-08');
  if (rec.length !== 5) p.push('recap items for j3-08: ' + rec.length + ' (want 5)');
  rec.forEach(it => {
    if (!it.options || it.options.length !== 4 || new Set(it.options).size !== 4) p.push('recap ' + it.id + ' does not have four different options');
    if (!pool.threads || !pool.threads[it.thread]) p.push('recap ' + it.id + ' thread ' + it.thread + ' is not in the pool');
    const k = SP.keys && SP.keys[it.id];
    if (!k || k.a !== 0 || !Array.isArray(k.explain) || k.explain.length !== 4) p.push('recap ' + it.id + ' has no key with answer 0 and four explain lines');
  });
  return p;
}

const real = problems(L, M, R, SL);
const clone = o => JSON.parse(JSON.stringify(o));
const c1 = clone(L); c1.exit.items[2].stem = 'AI code uses `songs.arrange()`. Python shows a red line. Why?'; // CONTROL 1: a backtick left in
const c2 = clone(L); c2.chunks.pop();                                                     // CONTROL 2: the hour chunk dropped
const c3 = clone(M); (c3.lessons || c3).find(l => l.id === 'j3-08').status = 'soon';     // CONTROL 3: manifest not ready
const c4 = clone(R); c4.items.find(i => i.lesson === 'j3-08').options.pop();              // CONTROL 4: a recap item with three options
const c5 = clone(SL); delete c5.teacherBrief;                                              // CONTROL 5: no brief in the source
const ctl = [problems(c1, M, R, SL), problems(c2, M, R, SL), problems(L, c3, R, SL), problems(L, M, c4, SL), problems(L, M, R, c5)].map(x => x.length > 0);

real.forEach(x => console.log('  ' + x));
console.log((real.length === 0 ? 'PASS' : 'FAIL') + ' lesson file · ' + real.length + ' problems · controls failed: ' + ctl.filter(Boolean).length + ' of 5');
process.exit(real.length === 0 && ctl.every(Boolean) ? 0 : 1);
