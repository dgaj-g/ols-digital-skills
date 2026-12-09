/* J1 Lesson 7, Switches & Secrets: the LESSON FILE gate (SPEC §9 test 5).
   Run: node ks3-dt/tools/hour-kit/switches/lesson-file-gate.js   (exit 0 = pass)
   Reads the PACKED lesson the platform serves, never the source, and checks it against the hour's own strings:
   the five end questions are the ones the pupil sees, the lesson is two hour chunks on the switches page,
   and the manifest says ready. Every check runs twice more on a broken copy (the CONTROLS), which must fail. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const S = require(path.join(ROOT, 'platform', 'assets', 'switches', 'hour', 'strings.js')).STRINGS;
const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j1', 'lessons', 'j1-07.json'), 'utf8'));
const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j1', 'manifest.json'), 'utf8'));

/* Q4's stem on the platform carries one added sentence: the platform's exit screen has no lamp picture,
   so it says which lamps are on (the hour page shows the picture instead). Everything else is byte-identical. */
const Q4_ADDED = ' The lamps worth 16, 2 and 1 are on.';

function problems(lesson, manifest) {
  const p = [];
  const items = (lesson.exit && lesson.exit.items) || [];
  if (items.length !== 5 || S.end.qs.length !== 5) p.push('end questions: ' + items.length + ' in the lesson, ' + S.end.qs.length + ' on the page (want 5 and 5)');
  S.end.qs.forEach((q, i) => {
    const it = items[i] || {};
    const want = q.stem + (i === 3 ? Q4_ADDED : '');
    if (it.stem !== want) p.push('end question ' + (i + 1) + ' stem: "' + it.stem + '" is not "' + want + '"');
    if (JSON.stringify(it.options) !== JSON.stringify(q.options)) p.push('end question ' + (i + 1) + ' options differ from the page');
  });
  const ch = lesson.chunks || [];
  if (ch.length !== 2) p.push('chunks: ' + ch.length + ' (want 2)');
  const [a, b] = ch;
  const page = 'assets/switches/hour.html';
  if (!a || a.id !== 'hour-first' || a.engine !== 'hour' || !a.config || a.config.page !== page || a.config.first !== 1 || a.config.beforeRecap !== true || a.config.lesson !== 'j1-07')
    p.push('chunk 1 is not the hour-first switch chunk before the Do-Now');
  if (!b || b.id !== 'hour' || b.engine !== 'hour' || !b.config || b.config.page !== page || b.config.lesson !== 'j1-07' || b.config.enjoy !== 1 ||
      !b.config.stretch || b.config.stretch.extras !== 10 || b.config.stretch.refusable !== true)
    p.push('chunk 2 is not the hour chunk with ten refusable extras and the enjoy question');
  if (!fs.existsSync(path.join(ROOT, 'platform', page))) p.push('the hour page ' + page + ' is missing');
  const row = (manifest.lessons || manifest).find ? (manifest.lessons || manifest).find(l => l.id === 'j1-07') : null;
  if (!row || row.status !== 'ready' || row.file !== 'j1/lessons/j1-07.json' || row.num !== 7) p.push('manifest row for j1-07 is missing or not ready');
  if (lesson.id !== 'j1-07' || lesson.num !== 7 || lesson.title !== S.title) p.push('lesson id, number or title is wrong');
  return p;
}

const real = problems(L, M);
const clone = o => JSON.parse(JSON.stringify(o));
const c1 = clone(L); c1.exit.items[1].options[0] = '5 bits';              // CONTROL 1: one end-question option changed
const c2 = clone(L); c2.chunks.pop();                                      // CONTROL 2: the hour chunk dropped
const c3 = clone(M); (c3.lessons || c3).find(l => l.id === 'j1-07').status = 'draft';  // CONTROL 3: manifest not ready
const ctl = [problems(c1, M), problems(c2, M), problems(L, c3)].map(x => x.length > 0);

real.forEach(x => console.log('  ' + x));
console.log((real.length === 0 ? 'PASS' : 'FAIL') + ' lesson file · ' + real.length + ' problems · controls failed: ' + ctl.filter(Boolean).length + ' of 3');
process.exit(real.length === 0 && ctl.every(Boolean) ? 0 : 1);
