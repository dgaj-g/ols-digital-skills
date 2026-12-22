/* J2 Lesson 8, The Bake Sale Mystery: the LESSON FILE gate (SPEC §9 test 5).
   Run: node ks3-dt/tools/hour-kit/bakesale/lesson-file-gate.js   (exit 0 = pass)
   Reads the PACKED lesson the platform serves and checks it against the hour's own strings:
   the five end questions are the ones the pupil sees (stems, options and explain lines byte for byte), the lesson is
   two hour chunks on the bake sale page, the brief went into the sealed keys, the manifest says ready and the
   recap pool holds five Lesson 8 items of three options each (J2 convention: right answer first, one explain line per option).
   The source file (content-src) is read only to see that the brief is there before the pack.
   Every check runs again on broken copies (the CONTROLS), which must fail. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const SRC = process.env.KS3DT_CONTENT_SRC || path.join(process.env.HOME, 'Desktop/Claude Work/KS3 DT Platform/content-src');
const S = require(path.join(ROOT, 'platform', 'assets', 'bakesale', 'hour', 'strings.js')).STRINGS;
const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j2', 'lessons', 'j2-08.json'), 'utf8'));
const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j2', 'manifest.json'), 'utf8'));
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j2', 'recap-pool.json'), 'utf8'));
const SP = JSON.parse(fs.readFileSync(path.join(SRC, 'j2', 'recap-pool.json'), 'utf8'));   /* the answer keys: packed ones are sealed, so they are read from the source */
const SL = JSON.parse(fs.readFileSync(path.join(SRC, 'j2', 'lessons', 'j2-08.json'), 'utf8'));
const plain = s => String(s);

function problems(lesson, manifest, pool, src) {
  const p = [];
  const items = (lesson.exit && lesson.exit.items) || [];
  if (items.length !== 5 || S.end.qs.length !== 5) p.push('end questions: ' + items.length + ' in the lesson, ' + S.end.qs.length + ' on the page (want 5 and 5)');
  S.end.qs.forEach((q, i) => {
    const it = items[i] || {};
    if (it.stem !== plain(q.stem)) p.push('end question ' + (i + 1) + ' stem: "' + it.stem + '" is not "' + plain(q.stem) + '"');
    if (JSON.stringify(it.options) !== JSON.stringify(q.options.map(plain))) p.push('end question ' + (i + 1) + ' options differ from the page');
    if (it.id !== 'j2x8-' + (i + 1)) p.push('end question ' + (i + 1) + ' id is ' + it.id);
    const sk = src.keys && src.keys['j2x8-' + (i + 1)];
    if (!sk || sk.a !== 0 || sk.explain !== q.explain || sk.x !== 1) p.push('end question ' + (i + 1) + ' key is not answer 0 with the page\'s explain line');
  });
  const ch = lesson.chunks || [];
  if (ch.length !== 2) p.push('chunks: ' + ch.length + ' (want 2)');
  const [a, b] = ch;
  const page = 'assets/bakesale/hour.html';
  if (!a || a.id !== 'hour-first' || a.engine !== 'hour' || !a.config || a.config.page !== page || a.config.first !== 1 || a.config.beforeRecap !== true || a.config.lesson !== 'j2-08' || a.config.key !== 'bakesale')
    p.push('chunk 1 is not the hour-first bakesale chunk before the warm-up');
  if (!b || b.id !== 'hour' || b.engine !== 'hour' || !b.config || b.config.page !== page || b.config.lesson !== 'j2-08' || b.config.key !== 'bakesale' || b.config.enjoy !== 1 ||
      !b.config.stretch || b.config.stretch.extras !== 12 || b.config.stretch.refusable !== true)
    p.push('chunk 2 is not the hour chunk with twelve refusable extras and the enjoy question');
  if (!fs.existsSync(path.join(ROOT, 'platform', page))) p.push('the hour page ' + page + ' is missing');
  if (lesson.teacherBrief || lesson.keys) p.push('the packed lesson shows the brief or the keys in the open');
  if (!lesson.keysEnc) p.push('the packed lesson has no sealed keys');
  if (!src.teacherBrief || !src.teacherBrief.runningTheHour || !Array.isArray(src.teacherBrief.resources) || src.teacherBrief.resources.length !== 3 ||
      src.teacherBrief.resources.some(r => /PENDING/.test(String(r.href || ''))))
    p.push('the source lesson has no teacher brief with three resources and real deck links');
  const row = (manifest.lessons || manifest).find(l => l.id === 'j2-08');
  if (!row || row.status !== 'ready' || row.file !== 'j2/lessons/j2-08.json' || row.num !== 8) p.push('manifest row for j2-08 is missing or not ready');
  if (row && row.story) p.push('manifest row for j2-08 carries a story key');
  if (lesson.id !== 'j2-08' || lesson.num !== 8 || lesson.title !== S.title) p.push('lesson id, number or title is wrong');
  const rec = (pool.items || []).filter(it => it.lesson === 'j2-08');
  if (rec.length !== 5) p.push('recap items for j2-08: ' + rec.length + ' (want 5)');
  rec.forEach(it => {
    if (!it.options || it.options.length !== 3 || new Set(it.options).size !== 3) p.push('recap ' + it.id + ' does not have three different options');
    if (!pool.threads || !pool.threads[it.thread]) p.push('recap ' + it.id + ' thread ' + it.thread + ' is not in the pool');
    const k = SP.keys && SP.keys[it.id];
    if (!k || k.a !== 0 || !Array.isArray(k.explain) || k.explain.length !== 3 || k.explain.some(e => typeof e !== 'string' || !e)) p.push('recap ' + it.id + ' has no key with the answer first and an explain line for each option');
    if (it.thread !== 'kp-database') p.push('recap ' + it.id + ' is not on the kp-database thread');
  });
  return p;
}

const real = problems(L, M, R, SL);
const clone = o => JSON.parse(JSON.stringify(o));
const c1 = clone(L); c1.exit.items[2].stem += ' '; // CONTROL 1: one stem changed by a space
const c2 = clone(L); c2.chunks.pop();                                                     // CONTROL 2: the hour chunk dropped
const c3 = clone(M); (c3.lessons || c3).find(l => l.id === 'j2-08').status = 'soon';     // CONTROL 3: manifest not ready
const c4 = clone(R); c4.items.find(i => i.lesson === 'j2-08').options.pop();              // CONTROL 4: a recap item with two options
const c5 = clone(SL); delete c5.teacherBrief;                                              // CONTROL 5: no brief in the source
const ctl = [problems(c1, M, R, SL), problems(c2, M, R, SL), problems(L, c3, R, SL), problems(L, M, c4, SL), problems(L, M, R, c5)].map(x => x.length > 0);

real.forEach(x => console.log('  ' + x));
console.log((real.length === 0 ? 'PASS' : 'FAIL') + ' lesson file · ' + real.length + ' problems · controls failed: ' + ctl.filter(Boolean).length + ' of 5');
process.exit(real.length === 0 && ctl.every(Boolean) ? 0 : 1);
