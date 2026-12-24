#!/usr/bin/env node
/**
 * OLS KS3 DT - content packer.
 * Reads plaintext content source (WITH answer keys) from the private, iCloud-synced
 * Claude Work folder, encrypts each file's `keys` object, and emits the PUBLIC
 * ks3-dt/content/ JSON the platform fetches. Also emits a git-ignored dev-keys.json
 * so the localhost/github.io FakeServer can mark answers during preview.
 *
 * Usage: node ks3-dt/tools/pack-content.js
 * Secret: Claude Work/KS3 DT Platform/.ks3dt-secret (auto-created on first run).
 * The SAME secret must be set as Script Property KS3DT_SECRET in the Apps Script project.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SRC = process.env.KS3DT_SRC ||
  path.join(process.env.HOME, 'Desktop/Claude Work/KS3 DT Platform/content-src');
/* OUT and the version stamp are env-overridable for one reason only: so the
   version gate below can be PROVED to fail, in a sandbox, without touching a
   byte of the real content or the real stamp (qa-content-version.js). */
const OUT = process.env.KS3DT_OUT || path.join(__dirname, '..', 'content');
const SECRET_FILE = path.join(process.env.HOME, 'Desktop/Claude Work/KS3 DT Platform/.ks3dt-secret');

function secret() {
  if (!fs.existsSync(SECRET_FILE)) {
    fs.writeFileSync(SECRET_FILE, crypto.randomBytes(24).toString('hex'), { mode: 0o600 });
    console.log('Generated new secret at ' + SECRET_FILE +
      ' - set it as Script Property KS3DT_SECRET before deploying.');
  }
  return fs.readFileSync(SECRET_FILE, 'utf8').trim();
}

/* XOR keystream cipher, mirrored in Code.gs.template (decryptKeys_). Beats DevTools
   and repo browsing, which is the whole threat model (red team finding #1). */
function encryptKeys(keysObj, fileId, sec) {
  const data = Buffer.from(JSON.stringify(keysObj), 'utf8');
  const out = Buffer.alloc(data.length);
  for (let block = 0; block * 32 < data.length; block++) {
    const ks = crypto.createHash('sha256').update(sec + '|' + fileId + '|' + block).digest();
    for (let i = 0; i < 32 && block * 32 + i < data.length; i++) {
      out[block * 32 + i] = data[block * 32 + i] ^ ks[i];
    }
  }
  return out.toString('base64');
}

/* The options list of the question with this id (recap pool: items[]; lessons: chunks[].config.items[]).
   null when the id has no options list (a typed answer, a sort). */
function optionsOf(node, id) {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) { for (const x of node) { const o = optionsOf(x, id); if (o) return o; } return null; }
  if (node.id === id && Array.isArray(node.options)) return node.options;
  for (const k of Object.keys(node)) { if (k === 'keys') continue; const o = optionsOf(node[k], id); if (o) return o; }
  return null;
}

function validateLesson(src, file) {
  const problems = [];
  const keys = src.keys || {};
  const wantKey = (id, why) => { if (!(id in keys)) problems.push(file + ': missing key "' + id + '" (' + why + ')'); };
  (src.chunks || []).forEach(ch => {
    (ch.items || []).forEach(it => {
      if (!it.options || it.options.length < 2) problems.push(file + ': item ' + it.id + ' has <2 options');
      if (it.marked !== false) wantKey(it.id, 'chunk ' + ch.id + ' item');
    });
  });
  (src.exit && src.exit.items || []).forEach(it => wantKey(it.id, 'exit item'));
  Object.keys(keys).forEach(k => {
    const key = keys[k];
    if (key && typeof key.a === 'number' && key.a < 0) problems.push(file + ': key ' + k + ' negative answer idx');
  });
  return problems;
}

/* THE LANGUAGE GATE (DFM 172/178). Damien, 9 Aug 2026: "is what I'm trying to
   instruct or communicate clear enough for an 11 or 12 year old?" - asked of every
   pupil-facing sentence, every build, with no way round it. A standard that
   depends on remembering it is not a standard (DFM 150), so the pack itself
   refuses to run when the harness fails. There is deliberately no skip flag. */
/* ══ THE PACK'S OWN FAILURE MESSAGE MUST SURVIVE BEING READ (26 Aug 2026) ══
   Every gate below prints its child's whole output and then exits, and that is
   the message a person reads to know what to fix. `console.error` on a stderr
   that is a PIPE — which is exactly what it is whenever a harness runs the pack
   with spawnSync — is ASYNCHRONOUS, and `process.exit` does not wait for it: the
   text is cut at the pipe's buffer, about 64KB, and the rest is thrown away.
   Nothing said so. It surfaced when qa-year-folders' §5 control began failing:
   the language gate really did name the planted `j9-01`, the pack really did
   stop for that reason, and the gate reading the output could not see the line
   because the log had grown past the cut. A gate condemning text it never
   received is DFM 146a arriving through the plumbing rather than through a rule.
   `fs.writeSync(2, …)` is synchronous, so the message is out before the exit. */
function languageGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-language.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-language.js is missing - the language gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    fs.writeSync(2, (res.stdout || '') + (res.stderr || '') + '\n');
    console.error('\nPACK STOPPED: the communication-of-language harness failed (DFM 172).');
    console.error('Fix the sentences, or record the read-aloud judgement, then pack again.');
    process.exit(1);
  }
  console.log('language gate: PASSED (qa-language)');
}

/* THE XP-CEILING GATE (16 Aug 2026). The deployed server stores at most 40 XP
   per event and 150 per lesson, and says nothing when it truncates — while the
   badge pop prints the number the CONTENT asked for. J2 Lesson 1's inspection
   asked for 63 and would have granted 40 in front of the pupil. The server is
   zero-diff by law, so the content bends to the cap (the DFM 185b precedent),
   and this gate is what makes the cap visible at authoring time. */
function xpCeilingGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-xp-ceiling.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-xp-ceiling.js is missing - the XP gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    fs.writeSync(2, (res.stdout || '') + (res.stderr || '') + '\n');
    console.error('\nPACK STOPPED: a badge promises more XP than the deployed server will store (rule 35).');
    console.error('Lower the content\'s numbers — the server is not changed for this.');
    process.exit(1);
  }
  console.log('xp-ceiling gate: PASSED (qa-xp-ceiling)');
}

/* THE TRAY-ORDER GATE (DFM 258, 25 Aug 2026). His words, sitting J2 Lesson 2:
   "the first four lines were the correct ones for me, in that exact order, the
   lines on the left should be shuffled and you should know this and apply this
   for ALL similar activities." The pyrun tray had no shuffle at all, and every
   build in both Lesson 2s authors its correct lines first. This gate mounts
   every pyrun build of every year in a real browser and requires the served
   order to be a DERANGEMENT of the authored one — a stronger promise than "not
   the same", chosen so the check is deterministic rather than usually true
   (DFM 146a). It also pins the two assembly surfaces that were already right,
   so neither can drift into the same fault. No skip flag. */
function trayOrderGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-tray-order.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-tray-order.js is missing - the tray-order gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    fs.writeSync(2, (res.stdout || '') + (res.stderr || '') + '\n');
    console.error('\nPACK STOPPED: an assembly surface serves its answer in order (DFM 258).');
    process.exit(1);
  }
  console.log('tray-order gate: PASSED (qa-tray-order)');
}

/* ═══ THE ITEM-VALIDITY GATE — §F2, AND IT IS THE AUDIT'S SERIOUS FIND ═══
   `qa-item-validity.js` has existed and worked since 17 August. It was wired
   into NOTHING: the planning audit grepped the whole repo for its name and
   found only the file naming itself, so DFM 235's own gate — the one built
   because "a checklist that exists is not a check" — was itself only a
   checklist, running the day somebody remembered to type the command.
   It blocks the pack from here. Every objective item in a lesson under active
   review must carry a filed row answering DFM 233's five questions; a missing
   row stops the pack, and so does a row filled in with nothing. */
function itemValidityGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-item-validity.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-item-validity.js is missing - the item-validity gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    fs.writeSync(2, (res.stdout || '') + (res.stderr || '') + '\n');
    console.error('\nPACK STOPPED: an objective item has no filed validity judgement (DFM 233/235).');
    console.error('Answer the five questions for it in a COLD_READ_VERDICTS file. A tick is not a judgement.');
    process.exit(1);
  }
  console.log('item-validity gate: PASSED (qa-item-validity)');
}

/* THE DECK-SHOT GATE (DFM 225b). Damien, 15 Aug 2026, on finding the Vault's
   inbox on three slides that named three other screens: "figure out how this
   happened and what you'll do (screenshot reading harness needed) to ensure it
   never happens again." A picture projected to a class is a promise about what
   her screen will look like, so every deck shot must be able to prove which
   screen it was standing on — checked against the lesson's own packed content,
   with a planted mislabelled control. No skip flag here either. */
function deckShotGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-deck-shots.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-deck-shots.js is missing - the deck-shot gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    fs.writeSync(2, (res.stdout || '') + (res.stderr || '') + '\n');
    console.error('\nPACK STOPPED: a deck screenshot cannot prove which screen it shows (DFM 225b).');
    console.error('Re-capture it: node ks3-dt/tools/slides-deck/capture-deck-shots.js');
    process.exit(1);
  }
  console.log('deck-shot gate: PASSED (qa-deck-shots)');
}

/* THE NO-ANSWERS GATE (DFM 37). The deck is delivered at the FRONT and the
   on-screen activities reinforce it afterwards - so a quiz question printed on
   a slide is a question already answered, and the activity that follows it
   measures nothing. Every deck spec this round ends with the words "DFM 37
   sweep", and until this gate existed that sweep was a person reading slides,
   which holds for exactly as long as nobody edits one (DFM 150's law). */
function deckAnswerGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-deck-no-answers.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-deck-no-answers.js is missing - the DFM 37 gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    fs.writeSync(2, (res.stdout || '') + (res.stderr || '') + '\n');
    console.error('\nPACK STOPPED: a slide carries a question or an answer a pupil is meant to work out (DFM 37).');
    process.exit(1);
  }
  console.log('no-answers gate: PASSED (qa-deck-no-answers)');
}

/* THE BRIEF-SHAPE GATE (DFM 227). His 15 Aug redesign: the sections run
   purpose -> preparing -> resources -> running the hour -> the breakdown ->
   what goes wrong; "If you fall behind" is gone from every brief; and the
   minute labels sum to the hour. The order lives in ONE place in staff.js and
   the minutes live in ONE place per brief, so both are checkable - and a
   redesign that quietly half-applies to five briefs and not the sixth is
   exactly what this stops. */
function briefShapeGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-brief-shape.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-brief-shape.js is missing - the brief-shape gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    fs.writeSync(2, (res.stdout || '') + (res.stderr || '') + '\n');
    console.error('\nPACK STOPPED: a teacher brief is not the shape he ruled (DFM 227).');
    process.exit(1);
  }
  /* the named debt prints on every pack, pass or fail (DFM 200's lesson: a
     bounded check that stays silent about what it skipped reads as coverage) */
  (res.stdout || '').split('\n')
    .filter(l => /NAMED DEBT|labels sum to/.test(l))
    .forEach(l => console.log(l.replace(/^\s+/, '  ')));
  console.log('brief-shape gate: PASSED (qa-brief-shape)');
}

/* THE STAFF-DOCS GATE (DFM 279, his 31 Aug 2026 ruling). He opened the slide
   deck from the J2 Lesson 3 brief and the link was dead — a bare DECK_URL
   placeholder that staff.js rendered as an ordinary "open it" link, in front of
   the teachers this platform has been handed to. His ruling: a lesson is not
   FINISHED at pupil-content approval; its brief and its deck are part of the
   same deliverable, and a link that does not work is never rendered. This gate
   is the machine that replaces remembering it: an approved lesson whose brief is
   missing, whose links are bare placeholders or dead, or whose deck no longer
   matches its own run sheet, stops the pack — and every _PENDING link prints as
   standing debt on every pack, so a pending link cannot be forgotten quietly. */
function staffDocsGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-staff-docs.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-staff-docs.js is missing - the staff-docs gate cannot run, so the pack stops.');
    process.exit(1);
  }
  /* the live-link check needs the network. OFFLINE is opt-in and never silent:
     the harness prints its own warning, and it is echoed here too, because a
     pack that skipped it must say so where the pack's own output is read. */
  const args = [harness];
  if (process.argv.includes('--offline')) args.push('--offline');
  const res = require('child_process').spawnSync(process.execPath, args, { encoding: 'utf8' });
  const out = (res.stdout || '') + (res.stderr || '');
  if (res.status !== 0) {
    fs.writeSync(2, out + '\n');
    console.error('\nPACK STOPPED: an approved lesson\'s staff docs are not part of it (DFM 279).');
    console.error('A brief must be whole, its links must be real and must answer, its run sheet and');
    console.error('its deck must describe the same hour, and the .gs must be made of those deck words.');
    process.exit(1);
  }
  out.split('\n')
    .filter(l => /PENDING LINK|--offline|NOT FETCHED|EXEMPT/.test(l))
    .forEach(l => console.log(l.replace(/^\s+/, '  ')));
  console.log('staff-docs gate: PASSED (qa-staff-docs)');
}

/* THE AUDIT GATE (audit gap G7; DFM 195b). Damien: "you've logged rulings as a
   rule. this makes no sense to me. does it have a harness?" Not every rule can
   have one — but no rule may exist without declaring WHICH of the three homes
   enforces it, and that declaration is itself machine-checked. Write rule 199
   tomorrow and forget its row in DFM_ENFORCEMENT_AUDIT.md, and the pack stops.
   Rule 144's law, applied to the file that records rule 144. */
function auditGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-dfm-audit.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-dfm-audit.js is missing - the audit gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    fs.writeSync(2, (res.stdout || '') + (res.stderr || '') + '\n');
    console.error('\nPACK STOPPED: a rule in DAMIEN_FEEDBACK_MASTER.md has no enforcement home.');
    console.error('Add its row to DFM_ENFORCEMENT_AUDIT.md (A harnessed / B judged / D standing');
    console.error('order / E his call / F gap), then pack again.');
    process.exit(1);
  }
  console.log('audit gate: PASSED (qa-dfm-audit)');
}

/* THE COVERAGE GATE (DFM 206). Damien, after his Lesson 5 sit was handed to him
   with the confused-pupil walker reaching four of its twelve surfaces: "how can a
   harness fail to be, well, harnessed? makes no sense and I'm very frustrated."
   Every checker had been pointed at the lesson whose fault created it, and nothing
   mechanical demanded it cover the others. This is that machine: a lesson that
   exists is a lesson that is covered, and it stops the pack when one is not —
   naming lesson x missing harness. Debt is allowed ONLY when written into
   COVERAGE_DEBT.md with a reason, an owner and the lesson's hash, and a lesson
   carrying debt may not be edited at all. */
/* THE YEAR-FOLDER GATE (the J2/J3 stand-up, 14 Aug 2026).
   The packer SHIPS every .json it finds under the content source - a raw
   recursive walk. The coverage gate, by contrast, only walks years DECLARED in
   index.json. Those two facts together are a hole with the exact shape of the
   one DFM 206 was written about: a year folder that exists on disk but is not
   declared would reach pupils having skipped the machine whose whole job is to
   refuse an uncovered lesson. Nothing would say a word.
   It is guarded in BOTH directions, because both are silent:
     folder with no declaration -> it ships uncovered;
     declaration with no folder -> the coverage gate's builtLessons() returns
     early on the missing manifest and the year is silently judged as nothing.
   The second direction is what makes "declare the year and create its folder in
   ONE commit" a rule the machine enforces rather than a habit.
   It runs FIRST, ahead of every other gate, because it is the gate that decides
   whether the other gates can see the whole tree. */
function yearFolderGate() {
  const indexPath = path.join(SRC, 'index.json');
  if (!fs.existsSync(indexPath)) {
    console.error('PACK STOPPED: no index.json at ' + SRC + ' - there is nothing to declare years in.');
    process.exit(1);
  }
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  const declared = (index.years || []).map(y => y.id);
  const onDisk = fs.readdirSync(SRC, { withFileTypes: true })
    .filter(e => e.isDirectory() && /^j\d+$/i.test(e.name)).map(e => e.name).sort();

  const undeclared = onDisk.filter(n => !declared.includes(n));
  if (undeclared.length) {
    console.error('PACK STOPPED: year folder(s) on disk that index.json does not declare: ' + undeclared.join(', '));
    console.error('  The packer ships every .json it finds, but the coverage gate only walks');
    console.error('  DECLARED years - so ' + undeclared.join(', ') + ' would reach pupils having skipped it');
    console.error('  entirely, and no lesson in it would owe a landmark list, a pinned sit shape');
    console.error('  or a filed cold read. Declare the year in index.json, or remove the folder.');
    process.exit(1);
  }
  const missing = declared.filter(id => !fs.existsSync(path.join(SRC, id)));
  if (missing.length) {
    console.error('PACK STOPPED: index.json declares year(s) with no folder on disk: ' + missing.join(', '));
    console.error('  A declared year whose manifest is missing is skipped in silence by the');
    console.error('  coverage gate, so the year would read as "nothing to cover" rather than as');
    console.error('  a mistake. Create the folder and its manifest, or remove the declaration.');
    process.exit(1);
  }
  console.log('year-folder gate: PASSED - ' + onDisk.length + ' year folder(s), each declared: ' + onDisk.join(', '));
}

function tileTextGate() {
  /* THE WORDS ON A LESSON TILE LIVE IN TWO FILES, AND ON 19 AUG 2026 THEY HAD
     DRIFTED (DFM 179d's one-fact law). `app.js` renders `man.lessons[].tagline`
     and `.title` on the tile — the manifest copy. Every lesson file ALSO carries
     a `title` and `tagline`, and NOTHING renders them: they are a second copy
     that no pupil ever reads.
     Both copies are in the read-aloud ledger, so the language gate was asking a
     reader to judge a sentence nobody sees, while the sentence she DOES see was
     judged separately — and the two had come apart on j1-04 ("One shipped game.
     You're QA." on the tile, "One broken game. You're the bug detectives." in
     the file) long before this round noticed. Nothing was wrong on screen; the
     record simply described a different lesson from the one on the tile.
     THE RULE: where a lesson file exists, its title and tagline must be word for
     word the manifest's. This does not pick a winner — it refuses to let one
     fact be two. */
  const bad = [];
  (JSON.parse(fs.readFileSync(path.join(SRC, 'index.json'), 'utf8')).years || []).forEach(y => {
    const mf = path.join(SRC, y.id, 'manifest.json');
    if (!fs.existsSync(mf)) return;
    (JSON.parse(fs.readFileSync(mf, 'utf8')).lessons || []).forEach(le => {
      const lf = path.join(SRC, y.id, 'lessons', le.id + '.json');
      if (!fs.existsSync(lf)) return;
      const L = JSON.parse(fs.readFileSync(lf, 'utf8'));
      ['title', 'tagline'].forEach(k => {
        if ((le[k] || '') !== (L[k] || '')) {
          bad.push(le.id + ' \u00b7 ' + k + '\n      tile (manifest): ' + JSON.stringify(le[k] || '') +
            '\n      lesson file   : ' + JSON.stringify(L[k] || ''));
        }
      });
    });
  });
  if (bad.length) {
    console.error('PACK STOPPED: ' + bad.length + ' lesson tile string(s) disagree with the lesson file.');
    console.error('  The TILE renders the manifest copy; the lesson-file copy is rendered nowhere,');
    console.error('  and both are in the read-aloud ledger. Two copies of one fact means one of the');
    console.error('  two judgements describes words no pupil reads (DFM 179d).');
    bad.forEach(b => console.error('    ' + b));
    process.exit(1);
  }
  console.log('tile-text gate: PASSED - every built lesson\'s title and tagline match its tile');
}

/* ---- THE THREE GATES THIS ROUND ADDS (J13, his 27 Aug 2026 charter) --------
   His demand was that the problems he found "will never happen again", and that
   DFM 270 be MANDATORY rather than a rule that can be ignored. These three are
   the machine half of that answer, and they stop the PACK — the thing that has
   to run before anything can reach him — rather than printing a warning nobody
   is obliged to read.
   They are deliberately the cheap ones. The browser probes that carry the same
   laws per screen (qa-click-safety, qa-empty-elements, qa-drag-smooth,
   qa-staged-editor, and the walkers' own derived audits) live in the battery,
   because a pack that needs a browser is a pack people learn to skip — and that
   boundary is stated here rather than left to be discovered. */
function coldReadGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-cold-read.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-cold-read.js is missing - the separation gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    console.error((res.stdout || '') + (res.stderr || ''));
    console.error('\nPACK STOPPED: a lesson under active review has no CURRENT cold read (DFM 270).');
    console.error('  The verdicts must be filed by a FRESH context given only the rendered pupil');
    console.error('  transcript and COLD_READ_CHECKLIST.md — never the spec, the diff or the');
    console.error('  authoring conversation — and the verdict file must name the transcript hash');
    console.error('  it was written against. A verdict written against text that has since changed');
    console.error('  cannot be spent on today\'s.');
    process.exit(1);
  }
  console.log('cold-read gate: PASSED (qa-cold-read) - current, separated, and every named candidate answered');
}

function numeralTieGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-numeral-tie.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-numeral-tie.js is missing - the numeral gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    console.error((res.stdout || '') + (res.stderr || ''));
    console.error('\nPACK STOPPED: an authored numeral disagrees with a count a machine derives.');
    console.error('  His exhibit: "ALL FOUR" printed over a checklist of THREE, at the moment of');
    console.error('  her success. Compute the count, or template it as {n} — never type it twice.');
    process.exit(1);
  }
  console.log('numeral-tie gate: PASSED (qa-numeral-tie)');
}

function humanPaceGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-human-pace.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-human-pace.js is missing - the human-pace gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    console.error((res.stdout || '') + (res.stderr || ''));
    console.error('\nPACK STOPPED: a time constant has no row in HUMAN_PACE_INVENTORY.md (DFM 269).');
    console.error('  A five-second budget spent on a twelve-year-old typing is what cost him an');
    console.error('  hour. Every clock that can cut a pupil off says what it bounds and why it is');
    console.error('  safe at the pace a real child works.');
    process.exit(1);
  }
  console.log('human-pace gate: PASSED (qa-human-pace)');
}

/* THE TEXT-DAMAGE GATE (DFM 272's execution note (f), 27 Aug 2026). A machine
   applied 109 judge-supplied rewrites and reported success while duplicating 18
   sentences, beheading 12 and eating 6 whole. None of it showed in its own log.
   The two detectors that found it are DERIVED from the content, so they keep
   working on edits nobody thought to list. */
function textDamageGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-text-damage.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-text-damage.js is missing - the text-damage gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  if (res.status !== 0) {
    console.error((res.stdout || '') + (res.stderr || ''));
    console.error('\nPACK STOPPED: a pupil string is repeated, beheaded or eaten.');
    console.error('  A text edit applied by machine is verified by a derived detector, never by');
    console.error('  its own success count. Repair from the base text — never by writing a fresh');
    console.error('  sentence over the damage — and declare a real exemption by name in the harness.');
    process.exit(1);
  }
  console.log('text-damage gate: PASSED (qa-text-damage)');
}

/* ---- THE ENGINE-STRINGS LEDGER IS A GATE NOW (S1, 29 Aug 2026) ----------
   "Exit check — part 2" walked onto a new pupil card while it was sitting on
   line 119 of ENGINE_STRINGS_DEBT.md marked OUTSTANDING, and had been for days.
   Nothing read the file. That is DFM 235 exactly — a rule that is not run is
   not a rule — and it is worse than an unwritten rule, because everyone
   involved believed the debt was being managed.
   TWO HALVES, and this is the cheap one: the SOURCE ratchet. Whatever the
   committed ledger says is the ceiling; a round that adds an engine sentence
   fails the pack and is told which sentence. The expensive half — is a lesson
   RENDERING one of these on a pupil's screen — rides the walkers, where a
   browser already is, and is ratcheted per lesson so old debt on a signed-off
   lesson prints rather than re-opening his approval (DFM 221/273a). */
function engineDebtGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'engine-strings.js');
  if (!fs.existsSync(harness)) {
    console.error('engine-strings.js is missing - the engine-debt ledger cannot be checked, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness, '--check'], { encoding: 'utf8' });
  const out = (res.stdout || '') + (res.stderr || '');
  if (res.status !== 0) {
    console.error(out);
    console.error('\nPACK STOPPED: this round added a pupil sentence that lives in engine code.');
    console.error('  A literal inside an engine is invisible to the language gate: no banned-word');
    console.error('  sweep, no read-aloud record, no ledger row anybody reads. Every sentence a');
    console.error('  round adds is content-owned from birth — put it behind a config lookup and');
    console.error('  let the lesson say it. The ledger can only ever go down.');
    process.exit(1);
  }
  console.log('engine-debt gate: ' + out.trim().split('\n')[0].replace(/^PASS\s+/, 'PASSED - '));
}

/* ---- THE DEPLOYED BUNDLE MUST BE CURRENT WITH ITS SOURCES ---------------
   29 Aug 2026, and it is my own mistake made into a gate. Five readability
   fixes were written AFTER the last `build-pathb.js` run and before the push,
   so `PathB_Index.html` — the one file that actually gets deployed — was a
   build of the tree as it stood twenty minutes earlier. Every gate passed,
   because every gate reads the SERVED dev files (engines.js, style.css,
   content/) and not the bundle. Nothing on the platform had ever asked "is the
   thing you are about to paste made of the thing you just fixed?", so the
   answer could be no and no machine would say a word. Version 60 shipped
   without them and had to be cut again.
   The check is the cheapest possible: rebuild, and require the bundle not to
   move. A bundle that changes when you rebuild it was stale. */
function bundleFreshGate() {
  const builder = path.join(__dirname, '..', 'platform', 'server', 'build-pathb.js');
  const bundle = path.join(__dirname, '..', 'platform', 'server', 'PathB_Index.html');
  const gs = path.join(__dirname, '..', 'platform', 'server', 'PathB_Code.gs');
  if (!fs.existsSync(builder) || !fs.existsSync(bundle)) {
    console.error('build-pathb.js or PathB_Index.html is missing - the bundle gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const crypto = require('crypto');
  const sum = (f) => fs.existsSync(f)
    ? crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 16) : 'missing';
  const beforeHtml = sum(bundle), beforeGs = sum(gs);
  const res = require('child_process').spawnSync(process.execPath, [builder], { encoding: 'utf8' });
  if (res.status !== 0) {
    console.error((res.stdout || '') + (res.stderr || ''));
    console.error('\nPACK STOPPED: build-pathb.js failed, so what would be deployed cannot be known.');
    process.exit(1);
  }
  const afterHtml = sum(bundle), afterGs = sum(gs);
  const moved = [];
  if (beforeHtml !== afterHtml) moved.push('PathB_Index.html ' + beforeHtml + ' -> ' + afterHtml);
  if (beforeGs !== afterGs) moved.push('PathB_Code.gs ' + beforeGs + ' -> ' + afterGs);
  if (moved.length) {
    console.error('\nPACK STOPPED: the deployable bundle was STALE — rebuilding it changed it.');
    moved.forEach(m => console.error('    ' + m));
    console.error('  The bundle has been rebuilt for you, so this pack is now consistent. Re-run it,');
    console.error('  and commit the rebuilt bundle: what gets deployed must be made of what was fixed.');
    process.exit(1);
  }
  console.log('bundle gate: PASSED - PathB_Index.html and PathB_Code.gs are a current build of this tree');
}

function coverageGate() {
  const harness = path.join(__dirname, 'record-tutorial', 'qa-harness-coverage.js');
  if (!fs.existsSync(harness)) {
    console.error('qa-harness-coverage.js is missing - the coverage gate cannot run, so the pack stops.');
    process.exit(1);
  }
  const res = require('child_process').spawnSync(process.execPath, [harness], { encoding: 'utf8' });
  const out = (res.stdout || '') + (res.stderr || '');
  if (res.status !== 0) {
    console.error(out);
    console.error('\nPACK STOPPED: a built lesson is not covered by a harness that applies to it.');
    console.error('Close the cell, or write it into COVERAGE_DEBT.md with a reason, an owner and');
    console.error('the lesson hash. A lesson with no landmark list is a failure, never a skip.');
    process.exit(1);
  }
  /* debt is printed on EVERY pack, never folded away into a quiet exit code */
  const debt = /(\d+) CELL\(S\) OF NAMED DEBT/.exec(out);
  if (debt) {
    console.log('coverage gate: ' + debt[1] + ' CELLS OF NAMED DEBT (see COVERAGE_DEBT.md)');
    /* any year, not a hardcoded j1/j2 pair - a J3 debt row printed nowhere is
       the same silence this gate exists to end */
    out.split('\n').filter(l => /^\s{4}j\d/.test(l)).forEach(l => console.log('   ' + l.trim()));
    console.log('  those surfaces are UNCHECKED - debt, not coverage.');
  } else console.log('coverage gate: PASSED (qa-harness-coverage) - every lesson, every applicable harness');
}

/* THE VERSION GATE (his 11 Aug 2026 find, DFM 189). Every content change since
   4 Aug shipped under the SAME contentVersion "2026-08-03c" - and that string is
   the cache key on BOTH sides: app.js stores each lesson file in localStorage
   under 'ks3dt-content:<version>:<path>' and only purges entries whose version
   DIFFERS, while Code.gs caches each file under 'ks3dt:f:<version>:<path>'. So a
   pupil's browser kept serving a copy from before the change, forever, and a hard
   refresh could never clear it (localStorage survives a reload). He sat a Lesson 3
   that had been fixed and deployed, and read the old sentence off his own screen.
   THE GATE: if the content source changed but contentVersion did not, the pack
   STOPS. Anything a machine can check must not depend on remembering it (DFM 150).
   The digest is taken over the SOURCE (not the packed output, whose encrypted key
   blobs are not byte-stable) and deliberately excludes contentVersion itself, so
   bumping the version can never satisfy the check on its own. */
const STAMP_FILE = process.env.KS3DT_STAMP || path.join(__dirname, 'content-stamp.json');

function contentDigest() {
  const files = [];
  const walk = (dir) => fs.readdirSync(dir).forEach(f => {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) return walk(p);
    /* dev-only companions the client is never served (see main's walk) */
    if (f === 'language-ledger.json' || f === 'vocab.json') return;
    if (f.endsWith('.json')) files.push(p);
  });
  walk(SRC);
  files.sort();
  const h = crypto.createHash('sha256');
  for (const p of files) {
    const rel = path.relative(SRC, p).replace(/\\/g, '/');
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (rel === 'index.json') delete obj.contentVersion;
    h.update(rel + '\0' + JSON.stringify(obj) + '\0');
  }
  return h.digest('hex');
}

function versionGate() {
  const version = String(JSON.parse(fs.readFileSync(path.join(SRC, 'index.json'), 'utf8')).contentVersion || '');
  const digest = contentDigest();
  if (!version) { console.error('index.json has no contentVersion - the pack stops.'); process.exit(1); }
  if (fs.existsSync(STAMP_FILE)) {
    const stamp = JSON.parse(fs.readFileSync(STAMP_FILE, 'utf8'));
    if (stamp.digest !== digest && stamp.contentVersion === version) {
      console.error('\nPACK STOPPED: the content changed but contentVersion did not (DFM 189).');
      console.error('  contentVersion is still "' + version + '" (unchanged since the last pack).');
      console.error('  Every pupil browser caches lesson files under that string in localStorage and');
      console.error('  keeps them until it changes - so this change would reach nobody, and no hard');
      console.error('  refresh would fix it.');
      console.error('  FIX: bump "contentVersion" in content-src/index.json, then pack again.');
      process.exit(1);
    }
  }
  /* field name matters: versionGate READS stamp.contentVersion, so it must WRITE
     contentVersion. Naming it "version" here made the gate silently never fire —
     found by qa-content-version's own control, which is the entire point of it. */
  return { contentVersion: version, digest };
}

/* THE WALK BUILD (19 Aug 2026) — and it is NOT a way past a gate.
   `qa-harness-coverage` demands a PINNED sit-review shape for every built
   lesson, and a pinned shape can only come from a real walk, and a real walk
   needs the packed content the preview serves. So a new lesson could never be
   walked at all without pinning a number nobody had measured — which is DFM 199
   backwards, and exactly the invented-evidence this whole battery exists to
   stop. `--walk-build` writes the packed files for the LOCAL PREVIEW ONLY. It
   still runs every gate that judges whether the SOURCE is sane, it announces
   itself in capitals, and it refuses to move the content stamp — so the shipping
   path (`node pack-content.js`, no flag) is untouched and still runs the lot,
   and no walk build can ever be mistaken for a shipped one. */
const WALK_BUILD = process.argv.includes('--walk-build');

/* For qa-content-version.js only: it packs a throwaway copy seven times to prove the version gate, and does not need the
   other gates (each has its own check) every time. Refused unless the output AND the stamp both sit outside this repo. */
const REPO_ROOT = path.resolve(__dirname, '..', '..') + path.sep, outside = f => !!f && !path.resolve(f).startsWith(REPO_ROOT);
const VERSION_ONLY = process.env.KS3DT_VERSION_ONLY === '1' && outside(process.env.KS3DT_OUT) && outside(process.env.KS3DT_STAMP);

function main() {
  yearFolderGate();
  tileTextGate();
  if (WALK_BUILD) {
    console.log('\n*** WALK BUILD — LOCAL PREVIEW ONLY, NOT SHIPPABLE ***');
    console.log('    The language, XP, tray-order, deck, brief, staff-docs, audit and coverage gates are NOT run.');
    console.log('    The content stamp will NOT move, so the next real pack still sees the');
    console.log('    source as changed. Run `node pack-content.js` with no flag to ship.\n');
  }
  if (VERSION_ONLY) console.log('*** VERSION GATE ONLY — a throwaway copy, nothing that ships ***');
  if (!WALK_BUILD && !VERSION_ONLY) {
    languageGate();
    xpCeilingGate();
    trayOrderGate();
    deckShotGate();
    deckAnswerGate();
    briefShapeGate();
    staffDocsGate();
    itemValidityGate();
    numeralTieGate();
    humanPaceGate();
    engineDebtGate();
    bundleFreshGate();
    auditGate();
    textDamageGate();
    coverageGate();
    /* LAST, because it is the one that reads the FINAL text: every other gate
       above can still change what the transcript says, and a hash checked before
       those runs would be a hash of something else. */
    coldReadGate();
  }
  const stamp = WALK_BUILD ? null : versionGate();
  const sec = secret();
  const devKeys = {};
  const problems = [];
  const walk = (dir) => fs.readdirSync(dir).flatMap(f => {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) return walk(p);
    /* dev-only companions of the content, never served to anyone */
    if (f === 'language-ledger.json' || f === 'vocab.json') return [];
    return f.endsWith('.json') ? [p] : [];
  });
  if (!fs.existsSync(SRC)) { console.error('No content source at ' + SRC); process.exit(1); }
  for (const srcPath of walk(SRC)) {
    const rel = path.relative(SRC, srcPath);
    const src = JSON.parse(fs.readFileSync(srcPath, 'utf8'));
    const fileId = rel.replace(/\\/g, '/').replace(/\.json$/, '');
    const pub = { ...src };
    delete pub.keys;
    // Teacher brief is staff-only: fold it into the encrypted keys blob (reserved
    // id "_brief", returned only via the passcode-gated admin 'brief' call) and
    // strip it from the public JSON so pupils can't read the run sheet in DevTools.
    if (src.keys && src.teacherBrief) {
      src.keys._brief = src.teacherBrief;
      delete pub.teacherBrief;
    }
    // Instant-marking filter (31 Jul 2026, master file rule 97): the exit check
    // and the baseline exam deliberately withhold verdicts on screen, so their
    // keys are tagged x here and apiLessonKeys never hands them to the pupil's
    // page. Everything else marks locally and instantly.
    if (src.keys && src.chunks) {
      src.chunks.forEach(ch => {
        if (ch.engine !== 'exitcheck' && ch.engine !== 'diagnostic') return;
        (((ch.config || {}).items) || []).forEach(it => {
          if (src.keys[it.id]) src.keys[it.id].x = 1;
        });
      });
    }
    // AN EXPLAIN LIST TRAVELS AS JSON TEXT, KEYED BY THE OPTION'S OWN WORDS (25 Nov 2026, found on the live
    // walk: the J3 warm-up said "7 days.,> 40 AND < 46 drops both ends: 5 days.,OR needs..."). The server
    // hands every explain on as a string (str_), so a raw list arrived as its lines glued with commas.
    // Keyed by words, not position, because the warm-up shuffles its options on the server: the page reads
    // the line for the words she clicked (explainFor), whatever order she saw them in.
    // One line per option, in option order: a list of any other length is a problem, never a guess.
    if (src.keys) {
      Object.keys(src.keys).forEach(id => {
        const k = src.keys[id];
        if (!k || !Array.isArray(k.explain)) return;
        const opts = optionsOf(src, id);
        if (!opts) { problems.push(rel + ': ' + id + ' has an explain list but no options to match it to'); return; }
        if (k.explain.length !== opts.length) { problems.push(rel + ': ' + id + ' has ' + k.explain.length + ' explain lines for ' + opts.length + ' options'); return; }
        const byOption = {};
        opts.forEach((o, i) => {
          if (Object.prototype.hasOwnProperty.call(byOption, String(o))) problems.push(rel + ': ' + id + ' has two options worded "' + o + '"');
          byOption[String(o)] = String(k.explain[i]);
        });
        k.explain = JSON.stringify({ byOption });
      });
    }
    if (src.keys) {
      pub.keysEnc = encryptKeys(src.keys, fileId, sec);
      devKeys[fileId] = src.keys;
      if (rel.includes('lessons/')) problems.push(...validateLesson(src, rel));
    }
    const outPath = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(pub, null, 1));
    // Plaintext-leak guard: no correct-answer field may survive in the public
    // file. Covers every answer-shaped field the schema actually uses (review
    // finding: 'map' and 'mis' were missing from the original list).
    const pubText = fs.readFileSync(outPath, 'utf8');
    if (/"(a|correct|answer|explain|map|mis|keys)"\s*:/.test(pubText) && src.keys) {
      problems.push(rel + ': public output still contains a key-like field name - check the source layout');
    }
    console.log('packed ' + rel + (src.keys ? ' (+' + Object.keys(src.keys).length + ' keys)' : ''));
  }
  fs.writeFileSync(path.join(OUT, 'dev-keys.json'), JSON.stringify(devKeys, null, 1));
  console.log('wrote dev-keys.json (git-ignored, preview marking only)');
  if (problems.length) { console.error('\nVALIDATION PROBLEMS:\n' + problems.join('\n')); process.exit(1); }
  /* Only a pack that got this far is a real one, so only now does the stamp move. */
  if (WALK_BUILD) {
    console.log('\n*** WALK BUILD COMPLETE — content written for the preview, stamp NOT moved. ***');
    return;
  }
  fs.writeFileSync(STAMP_FILE, JSON.stringify(stamp, null, 1) + '\n');
  console.log('version gate: contentVersion "' + stamp.contentVersion + '" stamped against this content');
}
main();
