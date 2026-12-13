/* J2 Lesson 7, Chart Crimes: the LESSON FILE gate (SPEC §9 test 5).
   Run: node ks3-dt/tools/hour-kit/charts/lesson-file-gate.js   (exit 0 = pass)
   Reads the PACKED lesson the platform serves, never the source, and checks it against the hour's own strings:
   the five end questions are the ones the pupil sees, the lesson is two hour chunks on the charts page,
   the manifest says ready and the recap pool holds five Lesson 7 items of three options each.
   Every check runs again on broken copies (the CONTROLS), which must fail. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const S = require(path.join(ROOT, 'platform', 'assets', 'charts', 'hour', 'strings.js')).STRINGS;
const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j2', 'lessons', 'j2-07.json'), 'utf8'));
const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j2', 'manifest.json'), 'utf8'));
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j2', 'recap-pool.json'), 'utf8'));

/* Q5 is a picture question on the page ("Look at this chart. Is it fair?"). The platform's exit screen and the
   staff views have no picture, so the lesson file says the chart in words (SPEC §5). Everything else is byte-identical. */
const Q5_STEM = 'A bar chart shows 50 cups of tea on Saturday and 55 on Sunday. Its scale starts at 0. Is it fair?';

function problems(lesson, manifest, pool) {
  const p = [];
  const items = (lesson.exit && lesson.exit.items) || [];
  if (items.length !== 5 || S.end.qs.length !== 5) p.push('end questions: ' + items.length + ' in the lesson, ' + S.end.qs.length + ' on the page (want 5 and 5)');
  S.end.qs.forEach((q, i) => {
    const it = items[i] || {};
    const want = i === 4 ? Q5_STEM : q.stem;
    if (it.stem !== want) p.push('end question ' + (i + 1) + ' stem: "' + it.stem + '" is not "' + want + '"');
    if (JSON.stringify(it.options) !== JSON.stringify(q.options)) p.push('end question ' + (i + 1) + ' options differ from the page');
    if (it.id !== 'j2x7-' + (i + 1)) p.push('end question ' + (i + 1) + ' id is ' + it.id);
  });
  const ch = lesson.chunks || [];
  if (ch.length !== 2) p.push('chunks: ' + ch.length + ' (want 2)');
  const [a, b] = ch;
  const page = 'assets/charts/hour.html';
  if (!a || a.id !== 'hour-first' || a.engine !== 'hour' || !a.config || a.config.page !== page || a.config.first !== 1 || a.config.beforeRecap !== true || a.config.lesson !== 'j2-07' || a.config.key !== 'charts')
    p.push('chunk 1 is not the hour-first charts chunk before the warm-up');
  if (!b || b.id !== 'hour' || b.engine !== 'hour' || !b.config || b.config.page !== page || b.config.lesson !== 'j2-07' || b.config.key !== 'charts' || b.config.enjoy !== 1 ||
      !b.config.stretch || b.config.stretch.extras !== 10 || b.config.stretch.refusable !== true)
    p.push('chunk 2 is not the hour chunk with ten refusable extras and the enjoy question');
  if (!fs.existsSync(path.join(ROOT, 'platform', page))) p.push('the hour page ' + page + ' is missing');
  const row = (manifest.lessons || manifest).find(l => l.id === 'j2-07');
  if (!row || row.status !== 'ready' || row.file !== 'j2/lessons/j2-07.json' || row.num !== 7) p.push('manifest row for j2-07 is missing or not ready');
  if (row && row.story) p.push('manifest row for j2-07 carries a story key');
  if (lesson.id !== 'j2-07' || lesson.num !== 7 || lesson.title !== S.title) p.push('lesson id, number or title is wrong');
  const rec = (pool.items || []).filter(it => it.lesson === 'j2-07');
  if (rec.length !== 5) p.push('recap items for j2-07: ' + rec.length + ' (want 5)');
  rec.forEach(it => {
    if (!it.options || it.options.length !== 3 || new Set(it.options).size !== 3) p.push('recap ' + it.id + ' does not have three different options');
    if (!pool.threads || !pool.threads[it.thread]) p.push('recap ' + it.id + ' thread ' + it.thread + ' is not in the pool');
  });
  return p;
}

const real = problems(L, M, R);
const clone = o => JSON.parse(JSON.stringify(o));
const c1 = clone(L); c1.exit.items[1].options[0] = 'A bar chart';                       // CONTROL 1: one end-question option changed
const c2 = clone(L); c2.chunks.pop();                                                    // CONTROL 2: the hour chunk dropped
const c3 = clone(M); (c3.lessons || c3).find(l => l.id === 'j2-07').status = 'soon';    // CONTROL 3: manifest not ready
const c4 = clone(R); c4.items.find(i => i.lesson === 'j2-07').options.push('A fourth');  // CONTROL 4: a recap item with four options
const ctl = [problems(c1, M, R), problems(c2, M, R), problems(L, c3, R), problems(L, M, c4)].map(x => x.length > 0);

real.forEach(x => console.log('  ' + x));
console.log((real.length === 0 ? 'PASS' : 'FAIL') + ' lesson file · ' + real.length + ' problems · controls failed: ' + ctl.filter(Boolean).length + ' of 4');
process.exit(real.length === 0 && ctl.every(Boolean) ? 0 : 1);
