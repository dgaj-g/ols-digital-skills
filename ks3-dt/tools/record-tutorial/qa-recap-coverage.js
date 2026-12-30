/* qa-recap-coverage.js - the Do-Now may only ask what its lesson actually TAUGHT.
 *
 * DAMIEN, 2 Aug 2026 (DFM 134): the warm-up served questions on variables and
 * other untaught content. That was fixed SERVER-side by gating the pool on
 * lessons the pupil has COMPLETED.
 * DAMIEN, 3 Aug 2026 (DFM 138.1.8): the gate held, and the fault came back
 * anyway - r-105 asked what a "Digital Citizen" is, and Lesson 1 never uses
 * the phrase. The lesson TAG was right; the CONTENT behind it was not. His
 * words: "I already asked you to sort this out so that it wouldn't happen
 * again."
 *
 * So the gate is not enough on its own, and neither is a tag. Every recap item
 * is pinned here to the words in ITS OWN lesson's PUPIL-FACING content that
 * teach it. Teacher briefs and answer explanations are deliberately excluded -
 * a pupil never reads those, so they can never be the thing that taught her.
 * Edit a lesson so it stops teaching something, and the item that tests it
 * fails here.
 *
 *   node qa-recap-coverage.js
 *
 * A CONTROL section re-runs the check against the pre-fix r-105 to prove the
 * assertion can actually fail (same law as qa-predeploy.js / qa-l3-rally.js).
 */
const fs = require('fs');
const path = require('path');

const SRC = process.env.KS3DT_SRC || path.resolve(__dirname, '../../../../../Desktop/Claude Work/KS3 DT Platform/content-src');
const ALT = path.resolve(__dirname, '../../content');
const BASE = fs.existsSync(path.join(SRC, 'j1/recap-pool.json')) ? SRC : ALT;

const LESSON_OF_PREFIX = { '1': 'j1-01', '2': 'j1-02', '3': 'j1-03', '4': 'j1-04', '5': 'j1-05', '9': 'j1-sq1' };

/* every item says which lesson it belongs to; the id's first digit is the fallback for the oldest ones */
const lessonOf = item => item.lesson || LESSON_OF_PREFIX[item.id.split('-')[1][0]];

/* item -> the phrase(s) that must appear in that lesson's pupil-facing content.
   At least ONE must be present. Lower-cased substring match. */
const ANCHORS = {
  'r-101': ['password', 'guess'],
  'r-102': ['drive', 'saved'],
  'r-103': ['padlock', 'locked'],
  'r-104': ['c2k'],
  'r-105': ['sign out'],                       // was 'digital citizen' - never taught
  'r-106': ['rules'],
  'r-107': ['only you and your teacher'],
  'r-201': ['input'],
  'r-202': ['on button a pressed', 'show icon'],
  'r-203': ['pause', 'clear screen'],
  'r-204': ['button b'],
  'r-301': ['variable'],
  'r-302': ['change score by'],
  'r-303': ['set score to 0', 'back to 0'],
  'r-304': ['number'],
  'r-305': ['highscore', 'high score'],
  'r-306': ['forever'],
  'r-401': ['green flag', 'hat'],
  'r-402': ['sprite'],
  'r-403': ['forever'],
  'r-404': ['change'],
  'r-405': ['order'],
  'r-501': ['if/else', 'else'],
  'r-502': ['set score to'],
  'r-503': ['catch it'],
  'r-504': ['test again', 'qa'],
  'r-505': ['backdrop', 'brief'],
  'r-601': ['ram', 'memory'],
  'r-602': ['storage'],
  'r-603': ['processor'],
  'r-604': ['motherboard'],
  'r-605': ['graphics card'],
  'r-701': ['a bit'],
  'r-702': ['one byte', 'byte'],
  'r-703': ['16'],
  'r-704': ['255'],
  'r-705': ['mix'],
  'r-801': ['pixel'],
  'r-802': ['pixels'],
  'r-803': ['bits'],
  'r-804': ['resolution'],
  'r-805': ['file'],
  'r-911': ['samples a second', '8,000'],
  'r-912': ['levels'],
  'r-913': ['double'],
  'r-914': ['too few', 'wrong sound'],
  'r-915': ['mp3'],
  'r-901': ['folder'],
  'r-902': ['onedrive', 'google drive'],
  'r-1001': ['cuts every message into numbered'],
  'r-1002': ['reads the address on a packet'],
  'r-1003': [' are lost. click '],                  // the pupil clicks the lost piece to send it again
  'r-1004': ['join networks far apart'],
  'r-1005': ['everything after it stopped'],        // the goose bites the one long line
  /* J1 L11 Poster Design */
  'r-j1-1101': ['three words or fewer', 'big words can be read from far away'],
  'r-j1-1102': ['dark on pale stands out'],
  'r-j1-1103': ['it keeps the dog and takes away what is behind'],
  'r-j1-1104': ['to front puts his layer on top'],
  'r-j1-1105': ['fewer, bigger words'],
  'r-j1-1106': ['the day, the time and the place'],
  'r-j1-1107': ['i can test my design'],            // she tests it on drivers from far back
  /* J1 L12 Comic Design */
  'r-j1-1201': ['readers go from left to right'],
  'r-j1-1202': ['nobody in the story'],
  'r-j1-1203': ['click <b>send to back</b>'],
  'r-j1-1204': ['click <b>flip</b>'],
  'r-j1-1205': ['duplicate makes a copy'],
  'r-j1-1206': ['a close-up fills the panel'],
  'r-j1-1207': ['of the surprise show in panel 1, as a clue']
};

let PASS = 0;
const FAILS = [];
function check(cond, msg) {
  if (cond) { PASS++; console.log('  PASS  ' + msg); }
  else { FAILS.push(msg); console.log('  FAIL  ' + msg); }
}

/* pupil-facing only: the chunks a pupil actually sees. teacherBrief and keys
   (the answer explanations, shown only AFTER she has answered) are excluded. */
function pupilText(lessonId) {
  const f = path.join(BASE, 'j1/lessons/' + lessonId + '.json');
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  let text = JSON.stringify(d.chunks);
  /* a lesson that is one page (Lesson 6 on) keeps its words in that page's own folder, not in the lesson file */
  const kits = new Set((d.chunks || []).map(c => String((c.config || {}).page || '').split('/')).filter(p => p[0] === 'assets').map(p => p[1]));
  kits.forEach(k => (function walk(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
      if (e.isDirectory()) walk(path.join(dir, e.name));
      else if (/\.(js|json|html)$/.test(e.name)) text += fs.readFileSync(path.join(dir, e.name), 'utf8');
    });
  })(path.join(__dirname, '../../platform/assets', k)));
  return text.toLowerCase();
}

function auditItem(item, bodies) {
  const lesson = lessonOf(item);
  const anchors = ANCHORS[item.id];
  if (!lesson) return 'no lesson maps to id ' + item.id;
  if (!anchors) return 'no coverage anchor declared for ' + item.id + ' (add one - an unpinned item is how r-105 got through)';
  const body = bodies[lesson];
  const hit = anchors.filter(a => body.indexOf(a) !== -1);
  return hit.length ? null : (item.id + ' (' + item.topic + ') tests content ' + lesson +
    ' never teaches - none of ' + JSON.stringify(anchors) + ' appears in its pupil-facing text');
}

function run() {
  const pool = JSON.parse(fs.readFileSync(path.join(BASE, 'j1/recap-pool.json'), 'utf8'));
  const bodies = {};
  new Set(pool.items.map(lessonOf).concat('j1-01')).forEach(l => { if (l) bodies[l] = pupilText(l); });

  console.log('\n== recap coverage: every item is taught by its own lesson (DFM 134 + 138.1.8) ==');
  console.log('   content read from: ' + BASE);
  pool.items.forEach(item => {
    const problem = auditItem(item, bodies);
    check(!problem, problem || (item.id + '  ' + item.topic + '  <- taught in ' + lessonOf(item)));
  });

  console.log('\n== every item has a key, and the key points at a real option ==');
  pool.items.forEach(item => {
    const k = pool.keys[item.id];
    check(k && typeof k.a === 'number' && item.options[k.a] !== undefined,
      item.id + ' key resolves to "' + (k && item.options[k.a]) + '"');
  });

  /* his 3 Aug instruction, pinned so a later edit cannot quietly undo it */
  console.log('\n== his two 3 Aug rulings on this pool ==');
  const r102 = pool.items.find(i => i.id === 'r-102');
  check(r102 && r102.options[pool.keys['r-102'].a] === 'My Google Drive or OneDrive',
    'r-102 accepts BOTH school clouds (school offers both - DFM 138.1.6)');
  const allText = JSON.stringify(pool).toLowerCase();
  check(allText.indexOf('digital citizen') === -1,
    'no recap item asks about "Digital Citizen" - Lesson 1 never teaches the phrase');

  /* CONTROL: prove the coverage assertion can fail. Re-run it against the exact
     pre-fix item, which is what he found on screen this morning. */
  console.log('\n== CONTROL: the pre-fix r-105 must FAIL this harness ==');
  const prefix105 = { id: 'r-105', topic: 'Digital Citizen' };
  const savedAnchor = ANCHORS['r-105'];
  ANCHORS['r-105'] = ['digital citizen'];
  const controlProblem = auditItem(prefix105, bodies);
  ANCHORS['r-105'] = savedAnchor;
  check(!!controlProblem, 'pre-fix r-105 is rejected: ' + (controlProblem || 'IT PASSED - the check is toothless'));

  console.log('\n' + (FAILS.length ? 'FAILED ' + FAILS.length : 'ALL PASS') + '  (' + PASS + ' checks)');
  if (FAILS.length) { FAILS.forEach(f => console.log('   - ' + f)); process.exit(1); }
}

run();
