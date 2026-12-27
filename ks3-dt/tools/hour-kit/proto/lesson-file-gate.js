/* J3 Lesson 11, Prototype Sprint: the LESSON FILE gate.
   Run: node ks3-dt/tools/hour-kit/proto/lesson-file-gate.js   (exit 0 = pass)
   Reads the PACKED lesson the platform serves and checks it against the hour's own strings:
   the five end questions are the ones the pupil sees (stems, options and explain lines byte for byte), the lesson is
   two hour chunks on the prototype page, both carrying the Lesson 10 stories, the brief went into the sealed keys, the manifest says ready and the
   recap pool holds five Lesson 11 items of four options each (the right answer in any place, one explain line).
   The source file (content-src) is read only to see that the brief is there before the pack.
   Every check runs again on broken copies (the CONTROLS), which must fail. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const SRC = process.env.KS3DT_SRC || process.env.KS3DT_CONTENT_SRC || path.join(process.env.HOME, 'Desktop/Claude Work/KS3 DT Platform/content-src');
const sandbox = { window: {}, module: {} };
require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'platform', 'assets', 'proto', 'hour', 'strings.js'), 'utf8'), sandbox);
const S = sandbox.window.STRINGS;
const EXTRAS = (/var X = \[([\s\S]*?)\n\s*\];/.exec(fs.readFileSync(path.join(ROOT, 'platform', 'assets', 'proto', 'hour', 'engine.js'), 'utf8')) || ['', ''])[1].split(/\{ id: '/).length - 1;
const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j3', 'lessons', 'j3-11.json'), 'utf8'));
const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j3', 'manifest.json'), 'utf8'));
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j3', 'recap-pool.json'), 'utf8'));
const SP = JSON.parse(fs.readFileSync(path.join(SRC, 'j3', 'recap-pool.json'), 'utf8'));   /* the answer keys: packed ones are sealed, so they are read from the source */
const SL = JSON.parse(fs.readFileSync(path.join(SRC, 'j3', 'lessons', 'j3-11.json'), 'utf8'));
const plain = s => String(s);

function problems(lesson, manifest, pool, src) {
  const p = [];
  const items = (lesson.exit && lesson.exit.items) || [];
  if (items.length !== 5 || S.end.qs.length !== 5) p.push('end questions: ' + items.length + ' in the lesson, ' + S.end.qs.length + ' on the page (want 5 and 5)');
  S.end.qs.forEach((q, i) => {
    const it = items[i] || {};
    if (it.stem !== plain(q.stem)) p.push('end question ' + (i + 1) + ' stem: "' + it.stem + '" is not "' + plain(q.stem) + '"');
    if (JSON.stringify(it.options) !== JSON.stringify(q.options.map(plain))) p.push('end question ' + (i + 1) + ' options differ from the page');
    if (it.id !== 'j3x11-' + (i + 1)) p.push('end question ' + (i + 1) + ' id is ' + it.id);
    const sk = src.keys && src.keys['j3x11-' + (i + 1)];
    if (!sk || sk.a !== 0 || sk.explain !== q.explain || sk.x !== 1) p.push('end question ' + (i + 1) + ' key is not answer 0 with the page\'s explain line');
  });
  const ch = lesson.chunks || [];
  if (ch.length !== 2) p.push('chunks: ' + ch.length + ' (want 2)');
  const [a, b] = ch;
  const page = 'assets/proto/hour.html';
  if (!a || a.id !== 'hour-first' || a.engine !== 'hour' || !a.config || a.config.page !== page || a.config.first !== 1 || a.config.beforeRecap !== true || a.config.lesson !== 'j3-11' || a.config.key !== 'proto')
    p.push('chunk 1 is not the hour-first proto chunk before the warm-up');
  if (!b || b.id !== 'hour' || b.engine !== 'hour' || !b.config || b.config.page !== page || b.config.lesson !== 'j3-11' || b.config.key !== 'proto' || b.config.enjoy !== 1 ||
      !b.config.stretch || b.config.stretch.extras !== EXTRAS || EXTRAS !== 11 || b.config.stretch.refusable !== true)
    p.push('chunk 2 is not the hour chunk with eleven refusable extras and the enjoy question');
  [a, b].forEach((c, i) => { const y = c && c.config && c.config.carry; if (!y || y.lesson !== '10' || y.key !== 'client' || y.field !== 'stories') p.push('chunk ' + (i + 1) + ' does not carry the Lesson 10 stories'); });
  if (!fs.existsSync(path.join(ROOT, 'platform', page))) p.push('the hour page ' + page + ' is missing');
  if (lesson.teacherBrief || lesson.keys) p.push('the packed lesson shows the brief or the keys in the open');
  if (!lesson.keysEnc) p.push('the packed lesson has no sealed keys');
  if (!src.teacherBrief || !src.teacherBrief.runningTheHour || !Array.isArray(src.teacherBrief.resources) || src.teacherBrief.resources.length !== 3 ||
      src.teacherBrief.resources.some(r => /PENDING|DECK_ID/.test(String(r.href || ''))))
    p.push('the source lesson has no teacher brief with three resources and real deck links');
  /* the brief counts the extras: it must match the page (J1 Lesson 9 went live with a wrong count) */
  const words = JSON.stringify(src.teacherBrief || '');
  const n = (words.match(/\w+(?= (?:extra|more) games\b)/gi) || []).map(w => w.toLowerCase()).filter(w => /^(?:\d+|nine|ten|eleven|twelve|thirteen)$/.test(w));
  if (!n.length || n.some(w => w !== 'eleven')) p.push('the brief does not say eleven extra games each time: ' + n.join(', '));
  const row = (manifest.lessons || manifest).find(l => l.id === 'j3-11');
  if (!row || row.status !== 'ready' || row.file !== 'j3/lessons/j3-11.json' || row.num !== 11) p.push('manifest row for j3-11 is missing or not ready');
  if (row && !row.coverSuitability) p.push('manifest row for j3-11 has lost its cover setting');
  if (lesson.id !== 'j3-11' || lesson.num !== 11 || lesson.title !== S.title) p.push('lesson id, number or title is wrong');
  const rec = (pool.items || []).filter(it => it.lesson === 'j3-11');
  if (rec.length !== 5) p.push('recap items for j3-11: ' + rec.length + ' (want 5)');
  rec.forEach(it => {
    if (!it.options || it.options.length !== 4 || new Set(it.options).size !== 4) p.push('recap ' + it.id + ' does not have four different options');
    if (it.thread !== 'kp-prototype' || !pool.threads || !pool.threads[it.thread]) p.push('recap ' + it.id + ' is not on the kp-prototype thread');
    const k = SP.keys && SP.keys[it.id];
    if (!k || !(k.a >= 0 && k.a < 4) || !Array.isArray(k.explain) || k.explain.length !== 4 || !k.explain.every(e => typeof e === 'string' && e)) p.push('recap ' + it.id + ' has no key with an answer and an explain line');
  });
  const ids = (pool.items || []).map(it => it.id);
  if (new Set(ids).size !== ids.length) p.push('two recap items share an id');
  /* the 54 items the pool held before this lesson are all still there */
  const before = (pool.items || []).filter(it => !(+String(it.lesson).split('-')[1] >= 11)).length;   /* later lessons add their own, so only the earlier ones are counted */
  if (before < 54) p.push('an earlier lesson has lost a recap item: ' + before + ' left of 54');
  return p;
}

const real = problems(L, M, R, SL);
const clone = o => JSON.parse(JSON.stringify(o));
const c1 = clone(L); c1.exit.items[2].stem += ' '; // CONTROL 1: one stem changed by a space
const c2 = clone(L); c2.chunks.pop();                                                     // CONTROL 2: the hour chunk dropped
const c3 = clone(M); (c3.lessons || c3).find(l => l.id === 'j3-11').status = 'soon';     // CONTROL 3: manifest not ready
const c4 = clone(R); c4.items.find(i => i.lesson === 'j3-11').options.pop();              // CONTROL 4: a recap item with three options
const c5 = clone(SL); delete c5.teacherBrief;                                              // CONTROL 5: no brief in the source
const c6 = clone(R); c6.items.splice(c6.items.findIndex(i => i.lesson !== 'j3-11'), 1);     // CONTROL 6: an earlier lesson's item lost
const c7 = clone(SL); c7.teacherBrief = JSON.parse(JSON.stringify(c7.teacherBrief).replace(/eleven ((extra |more )?games)/gi, 'nine $1')); // CONTROL 7: the brief miscounts the extras
const c8 = clone(L); delete c8.chunks[1].config.carry;                                        // CONTROL 8: the main chunk without the Lesson 10 stories
const ctl = [problems(c1, M, R, SL), problems(c2, M, R, SL), problems(L, c3, R, SL), problems(L, M, c4, SL), problems(L, M, R, c5), problems(L, M, c6, SL), problems(L, M, R, c7), problems(c8, M, R, SL)].map(x => x.length > 0);

real.forEach(x => console.log('  ' + x));
console.log((real.length === 0 ? 'PASS' : 'FAIL') + ' lesson file · ' + real.length + ' problems · controls failed: ' + ctl.filter(Boolean).length + ' of 8');
process.exit(real.length === 0 && ctl.every(Boolean) ? 0 : 1);
