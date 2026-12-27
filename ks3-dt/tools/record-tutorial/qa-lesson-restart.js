/* qa-lesson-restart.js - his two rulings of 27 Dec 2026.
 *   DFM 413: J1-Test, J2-Test and J3-Test always have every lesson open, and the
 *            test pupil can start a lesson again. Every other class is as it was.
 *   DFM 414: a teacher can start one lesson again for the pupils they pick, in
 *            their own class only, and nobody else in the class changes.
 *
 *   A) SERVER  the real Code.gs.template in Node, one user store per person
 *   B) CONTROLS  the same questions put to a broken copy: each must be caught
 *   C) BROWSER  the preview server and the real screens
 *   node qa-lesson-restart.js [--server] [--shots <folder>]
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '../../..');
const SRC = fs.readFileSync(path.join(ROOT, 'ks3-dt/platform/server/Code.gs.template'), 'utf8');
const CONTENT = path.join(ROOT, 'ks3-dt/content');
const PAGE = (process.env.KS3DT_SERVER || 'http://localhost:8096') + '/ks3-dt/platform/index.html';
const SHOTS = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let PASS = 0; const FAILS = [];
function check(ok, msg) { if (ok) { PASS++; console.log('  PASS  ' + msg); } else { FAILS.push(msg); console.log('  FAIL  ' + msg); } }
function section(t) { console.log('\n== ' + t + ' =='); }

function makeEnv(source) {
  const store = new Map(), users = {}, cache = new Map();
  const props = get => ({
    getProperty: k => (get().has(k) ? get().get(k) : null),
    setProperty(k, v) { if (String(v).length > 9216) throw new Error('Argument too large: value'); get().set(k, String(v)); return this; },
    deleteProperty(k) { get().delete(k); return this; },
    getProperties() { const o = {}; get().forEach((v, k) => { o[k] = v; }); return o; }
  });
  const sb = {
    CURRENT_EMAIL: '', console, Date, Math, JSON, String, Number, Object, Array, isNaN, parseInt, parseFloat, Error,
    Logger: { log() {} },
    PropertiesService: { getScriptProperties: () => props(() => store), getUserProperties: () => props(() => (users[sb.CURRENT_EMAIL] = users[sb.CURRENT_EMAIL] || new Map())) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock() { return true; }, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: k => (cache.has(k) ? cache.get(k) : null), put: (k, v) => cache.set(k, String(v)), remove: k => cache.delete(k) }) },
    Session: { getActiveUser: () => ({ getEmail: () => sb.CURRENT_EMAIL }) },
    UrlFetchApp: { fetch(url) {
      const p = path.join(CONTENT, url.replace(/^.*\/ks3-dt\/content\//, '')), is = fs.existsSync(p);
      return { getResponseCode: () => (is ? 200 : 404), getContentText: () => (is ? fs.readFileSync(p, 'utf8') : '') };
    } },
    Utilities: { DigestAlgorithm: { SHA_256: 'S' }, Charset: { UTF_8: 'U' }, computeDigest: () => new Array(32).fill(1), base64Decode: () => [] },
    SpreadsheetApp: { openById: () => ({ getSheets: () => [], getSheetByName: () => null, insertSheet: () => null }), flush() {} },
    DriveApp: {}, HtmlService: {}, ScriptApp: {}
  };
  sb.global = sb; vm.createContext(sb); vm.runInContext(source, sb, { filename: 'Code.gs.template' });
  sb.lessonKeys_ = () => ({});   /* the answers are locked away; which one is right does not matter here */
  return { S: sb, store };
}

const OWN = 'owner@demo', OTHER = 'other@demo', HOD = 'hod@demo', REAL = 'J1-8A';
const [A, B, C, D] = ['anya@demo', 'beth@demo', 'cara@demo', 'dara@demo'];
/* every question is asked through `must`, so a broken copy can be put to the same list */
function questions(source, must) {
  const { S, store } = makeEnv(source), sp = S.PropertiesService.getScriptProperties(), t = S.tmin_();
  const get = k => JSON.parse(store.get(k) || 'null'), rec = (c, e) => get('p:' + c + ':' + e);
  const as = (e, fn, p) => { S.CURRENT_EMAIL = e; return S[fn](p); };
  const admin = (e, p) => as(e, 'apiAdmin', Object.assign({ passcode: 'demo' }, p));
  const classes = ['J1-Test', 'J2-Test', 'J3-Test', 'J1-Test2', 'j1-tests', REAL];
  sp.setProperty('classes', JSON.stringify(classes.map(n => ({ name: n, owner: OWN, year: n === 'J2-Test' ? 'j2' : n === 'J3-Test' ? 'j3' : 'j1' }))));
  sp.setProperty('staffPasscode', 'demo');
  sp.setProperty('hods', JSON.stringify([HOD]));
  const lesson = xp => [2, xp, 'b1=1', '1', '222|0', t, 9, 0, '', 0, 0];
  classes.forEach(c => {
    sp.setProperty('lock:' + c, JSON.stringify({ '1': { u: t - 9000, on: 1 }, '2': { u: t - 9000, on: 1 }, '3': { u: t - 9000, on: 0 } }));
    [A, B, C, D].forEach((e, i) => sp.setProperty('p:' + c + ':' + e, JSON.stringify({ n: 'Pupil ' + i, cn: 'Name ' + i, j: t, xp: 90, mx: 90, g: '', L: { '1': lesson(40), '2': lesson(50) } })));
  });
  const ready = y => JSON.parse(fs.readFileSync(path.join(CONTENT, y + '/manifest.json'), 'utf8')).lessons.filter(l => l.status === 'ready').map(l => String(l.num));

  /* 413 */
  ['J1-Test', 'J2-Test', 'J3-Test'].forEach(c => {
    const st = as(A, 'apiState', { classCode: c }), all = ready(c.slice(0, 2).toLowerCase());
    must('open ' + c, st.ok && st.test === 1 && all.every(n => st.locks[n] && st.locks[n].on === 1), c + ': all ' + all.length + ' lessons are open');
    must('no flags ' + c, (st.absence || []).length === 0, c + ': nobody is marked absent');
    must('save ' + c, as(A, 'apiSaveEvent', { classCode: c, lessonNum: '9', kind: 'badge', detail: 'q=1', xp: 5 }).ok === true, c + ': work in a lesson nobody unlocked is saved');
  });
  must('stored locks', JSON.stringify(get('lock:J1-Test')['3']) === JSON.stringify({ u: t - 9000, on: 0 }) && !get('lock:J1-Test')['9'], 'the test class\'s stored locks are not rewritten');
  [REAL, 'J1-Test2', 'j1-tests'].forEach(c => {
    const st = as(A, 'apiState', { classCode: c });
    must('locked ' + c, st.test === 0 && !(st.locks['3'] && st.locks['3'].on) && !st.locks['9'], c + ': locked lessons are still locked');
    must('refuse save ' + c, as(A, 'apiSaveEvent', { classCode: c, lessonNum: '9', kind: 'badge', detail: 'q=1', xp: 5 }).error === 'locked', c + ': work in a locked lesson is refused');
    const was = store.get('p:' + c + ':' + A);
    must('refuse restart ' + c, as(A, 'apiTestRestart', { classCode: c, lessonNum: '2' }).error === 'not-a-test-class' && store.get('p:' + c + ':' + A) === was, c + ': a pupil cannot start a lesson again');
  });
  must('passcode', as(A, 'apiAdmin', { sub: 'setLock', className: 'J1-Test', lessonNum: '3', on: 1 }).ok !== true && as(A, 'apiAdmin', { sub: 'resetLesson', className: 'J1-Test', lessonNum: '2', passcode: 'nope' }).ok !== true, 'the staff area of a test class still needs the passcode');
  const others = [B, C, D].map(e => store.get('p:J1-Test:' + e)).join();
  must('test restart', as(A, 'apiTestRestart', { classCode: 'J1-Test', lessonNum: '2' }).cleared === 1 && !rec('J1-Test', A).L['2'] && !!rec('J1-Test', A).L['1'], 'the test pupil starts Lesson 2 again and keeps Lesson 1');
  must('test restart others', [B, C, D].map(e => store.get('p:J1-Test:' + e)).join() === others, 'nobody else in the test class changes');

  /* 414 */
  const reset = (e, p) => admin(e, Object.assign({ sub: 'resetLesson', className: REAL, lessonNum: '2' }, p));
  const snap = () => [A, B, C, D].map(e => store.get('p:' + REAL + ':' + e)).join();
  const s0 = snap();
  must('other teacher', reset(OTHER, { emails: [A] }).error === 'not-owner' && reset(OTHER, {}).error === 'not-owner' && snap() === s0, 'another teacher is refused, for one pupil and for the class');
  must('empty list', reset(OWN, { emails: [] }).error === 'no-pupils' && snap() === s0, 'an empty list changes nobody');
  must('stranger', reset(OWN, { emails: ['nobody@demo'] }).error === 'no-pupils' && snap() === s0, 'a name not in the class changes nobody');
  /* A and C are partners half way through; B and D have finished as partners; B also has a saved place */
  const id = JSON.parse(fs.readFileSync(path.join(CONTENT, 'j1/manifest.json'), 'utf8')).lessons.find(l => String(l.num) === '2').id;
  const rk = S.pairRegKey_(REAL, id);
  sp.setProperty(rk, JSON.stringify({ P: { p1: { m: [A, C], cn: ['x', 'y'], t: 1 }, p2: { m: [B, D], cn: ['x', 'y'], t: 1, done: 5 } }, solo: [] }));
  const runB = Number(as(B, 'apiState', { classCode: REAL }).resets['2'] || 0);
  const keepC = store.get('p:' + REAL + ':' + C), keepD = store.get('p:' + REAL + ':' + D);
  must('reset two', reset(OWN, { emails: [A, B] }).cleared === 2 && !rec(REAL, A).L['2'] && !rec(REAL, B).L['2'], 'the class teacher sends two chosen pupils back');
  must('others kept', store.get('p:' + REAL + ':' + C) === keepC && store.get('p:' + REAL + ':' + D) === keepD, 'the pupils not chosen are exactly as they were');
  must('other lessons', !!rec(REAL, A).L['1'] && rec(REAL, A).xp === 40 && rec(REAL, A).mx === 90 && rec(REAL, A).cn === 'Name 0', 'a chosen pupil keeps Lesson 1, its XP, the codename and everything unlocked');
  must('place kept', !Number(as(D, 'apiState', { classCode: REAL }).resets['2'] || 0), 'a pupil not chosen keeps the saved place');
  must('place dropped', Number(as(B, 'apiState', { classCode: REAL }).resets['2'] || 0) > runB, 'a chosen pupil\'s saved place is dropped');
  const reg = get(rk), P = reg.P;
  must('partner', reg.solo.includes(C) && !reg.solo.includes(A), 'the partner of a chosen pupil carries on alone');
  must('finished partner', !Number(P.p2.dis || 0) && Number(P.p2.done) === 5 && S.pairOf_(reg, D) !== null && S.pairOf_(reg, B) === null, 'a finished pair stays finished for the partner, and the chosen pupil can pair again');
  must('stale save', as(B, 'apiSaveEvent', { classCode: REAL, lessonNum: '2', kind: 'badge', detail: 'late=1', xp: 9, rs: runB }).error === 'restarted' && !rec(REAL, B).L['2'], 'a late save from before does not bring the work back');
  must('stale exit', as(B, 'apiSubmitExit', { classCode: REAL, lessonId: id, answers: [0, 0, 0, 0, 0], selfEval: {}, rs: runB }).error === 'restarted' && !rec(REAL, B).L['2'], 'late end answers do not either');
  const runNew = as(B, 'apiState', { classCode: REAL }).resets['2'];
  must('new save', as(B, 'apiSaveEvent', { classCode: REAL, lessonNum: '2', kind: 'badge', detail: 'new=1', xp: 9, rs: runNew }).ok === true && !!rec(REAL, B).L['2'], 'work in the new run is saved');
  must('old page', as(D, 'apiSaveEvent', { classCode: REAL, lessonNum: '2', kind: 'badge', detail: 'z=1', xp: 1 }).ok === true, 'a page opened before this update can still save');
  must('hod', reset(HOD, { email: C }).cleared === 1, 'the Head of Department can do it in any class');
  must('whole class', reset(OWN, {}).cleared === 2 && [A, B, C, D].every(e => !rec(REAL, e).L['2'] && !!rec(REAL, e).L['1']), 'the whole class still works, and leaves Lesson 1 alone');
}

section('A. SERVER');
questions(SRC, (n, ok, msg) => check(ok, msg));

section('B. CONTROLS: every broken copy must be caught');
const BREAK = [
  ['near names count as test classes', "return TEST_CLASSES_.indexOf(str_(cls)) !== -1;", "return /^j\\d-test/i.test(str_(cls));", 'locked J1-Test2'],
  ['every class is a test class', "return TEST_CLASSES_.indexOf(str_(cls)) !== -1;", 'return true;', 'refuse restart ' + REAL],
  ['no test class at all', "return TEST_CLASSES_.indexOf(str_(cls)) !== -1;", 'return false;', 'open J1-Test'],
  ['restart allowed anywhere', "if (!isTestClass_(cls)) return { ok: false, error: 'not-a-test-class' };", '', 'refuse restart ' + REAL],
  ['any teacher may reset', "    if (!canManageClass_(cls, me)) return { ok: false, error: 'not-owner' };\n    var rsNum", '    var rsNum', 'other teacher'],
  ['an empty list means everyone', "if (!rsList.length) return { ok: false, error: 'no-pupils' };", 'if (!rsList.length) rsList = null;', 'empty list'],
  ['the list is ignored', 'num_(resetLessonFor_(cls, rsNum, rsList))', 'num_(resetLessonFor_(cls, rsNum, null))', 'others kept'],
  ['a chosen reset stamps the class', 'if (!emails) stampReset_(cls, rsNum);', 'stampReset_(cls, rsNum);', 'place kept'],
  ['late saves are taken', 'return num_(req.rs) < resetAt_(cls, numStr, rec);', 'return false;', 'stale save'],
  ['pairs are left as they were', '      releasePairs_(cls, rsId, emails);\n', '', 'partner']
];
BREAK.forEach(([what, from, to, want]) => {
  if (SRC.split(from).length !== 2) { check(false, 'control "' + what + '": its line is not in the server file once'); return; }
  const bad = [];
  try { questions(SRC.replace(from, () => to), (n, ok) => { if (!ok) bad.push(n); }); } catch (e) { bad.push('stopped: ' + e.message); }
  check(bad.includes(want), 'caught: ' + what + (bad.includes(want) ? '' : ' (wanted "' + want + '", got ' + (bad.join(', ') || 'nothing') + ')'));
});

async function browser() {
  const { chromium } = require('./node_modules/playwright');
  const b = await chromium.launch({ headless: true });
  const ctx = await b.newContext({ viewport: { width: 1366, height: 700 } }), errs = [];
  const open = async (cls, as) => {
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(PAGE + '?class=' + cls + '&as=' + as, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.App && window.Staff && localStorage.getItem('ks3dt-dev'), null, { timeout: 20000 });
    return p;
  };
  const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, n + '.png') }); } };
  const db = p => p.evaluate(() => JSON.parse(localStorage.getItem('ks3dt-dev')));
  const seed = await open('Demo-8A', 'anya'); await sleep(1500);
  await seed.evaluate(() => {
    const k = 'ks3dt-dev', d = JSON.parse(localStorage.getItem(k)), t = Math.floor((Date.now() - 1767225600000) / 60000);
    const L = xp => [2, xp, 'b1=1', '1', '222|0', t, 9, 0, '', 0, 0];
    if (!d.classes.some(c => c.name === 'J1-Test')) d.classes.push({ name: 'J1-Test', owner: 'teacher@demo', year: 'j1', created: new Date().toISOString() });
    ['anya.murphy', 'beth.kelly', 'cara.quinn', 'dara.a-very-long-surname'].forEach((n, i) => ['Demo-8A', 'J1-Test'].forEach(c => {
      d.pupils[c + ':' + n + '@demo'] = { n: ['Anya Murphy', 'Beth Kelly', 'Cara Quinn', 'Dara Featherstonehaugh-Montgomery'][i], cn: 'Name ' + i, j: 1, xp: 90, mx: 90, g: '', L: { '1': L(40), '2': L(50) } };
    }));
    localStorage.setItem(k, JSON.stringify(d));
  });
  await seed.close();

  section('C. BROWSER: the teacher picks the pupils');
  const s = await open('Demo-8A', 'anya');
  await s.evaluate(() => Staff.open()); await s.waitForSelector('input[placeholder=Passcode]');
  await s.fill('input[placeholder=Passcode]', 'demo'); await s.click('[data-action=gate-go]');
  const lessons = async cls => {
    await s.waitForSelector('[data-action=switch-tab]');
    await s.evaluate(() => Array.from(document.querySelectorAll('[data-action=switch-tab]')).find(e => /Classes/.test(e.textContent)).click());
    await s.waitForSelector('[data-action=select-class][data-class="' + cls + '"]'); await s.click('[data-action=select-class][data-class="' + cls + '"]');
    await sleep(500);
    await s.evaluate(() => Array.from(document.querySelectorAll('[data-action=switch-tab]')).find(e => /Lessons/.test(e.textContent)).click());
    await s.waitForSelector('.lock-cell'); await sleep(400);
  };
  await lessons('Demo-8A');
  check(await s.evaluate(() => !/test class/i.test(document.querySelector('#staff-body').textContent) && !!document.querySelector('.lock-cell.is-off, .lock-cell:not(.is-on)')), 'a real class still shows locked lessons and no test class line');
  await s.click('[data-action=reset-lesson][data-num="2"]'); await s.waitForSelector('.reset-list');
  check(await s.isDisabled('[data-action=reset-picked]'), 'with nobody ticked the button waits');
  await s.click('.reset-row:has-text("Beth Kelly")'); await s.click('.reset-row:has-text("Dara")'); await shot(s, 'staff-pick');
  check(await s.evaluate(() => Array.from(document.querySelectorAll('.reset-row, .reset-actions button')).every(e => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1)), 'every name and button fits its box');
  const was = await db(s);
  await s.click('[data-action=reset-picked]'); await sleep(400); await shot(s, 'staff-confirm');
  const txt = await s.evaluate(() => document.body.innerText);
  check(/Start Lesson 2 again for Beth Kelly and Dara/.test(txt), 'it asks first, naming the pupils');
  await s.evaluate(() => Array.from(document.querySelectorAll('button')).find(e => /^Start it again$/.test(e.textContent.trim()) && e.offsetParent).click());
  await s.waitForSelector('.lock-cell'); await sleep(300); await shot(s, 'staff-done');
  const now = await db(s), P = (d, n, c) => d.pupils[(c || 'Demo-8A') + ':' + n + '@demo'];
  check(!P(now, 'beth.kelly').L['2'] && !P(now, 'dara.a-very-long-surname').L['2'] && !!P(now, 'beth.kelly').L['1'], 'the two ticked pupils are back at the start of Lesson 2 only');
  check(['anya.murphy', 'cara.quinn'].every(n => JSON.stringify(P(now, n)) === JSON.stringify(P(was, n))), 'the pupils left unticked are exactly as they were');
  check(JSON.stringify(P(now, 'beth.kelly', 'J1-Test')) === JSON.stringify(P(was, 'beth.kelly', 'J1-Test')), 'the same pupil in another class is untouched');
  check(await s.evaluate(() => /Lesson 2 is back at the start for Beth Kelly and Dara/.test(document.querySelector('#lock-status').textContent)), 'the Lessons tab says who went back');
  await lessons('J1-Test'); await shot(s, 'staff-test-class');
  check(await s.evaluate(() => { const c = Array.from(document.querySelectorAll('.lock-cell.is-on')); return c.length > 8 && c.every(e => /Always open/.test(e.textContent)) && /test class/.test(document.querySelector('#staff-body').textContent); }), 'a test class says every lesson is always open');
  const locks = JSON.stringify((await db(s)).locks['J1-Test'] || {}); await s.click('.lock-cell.is-on .lc-state'); await sleep(400);
  check(JSON.stringify((await db(s)).locks['J1-Test'] || {}) === locks, 'clicking a lesson there locks nothing');
  await s.close();

  section('D. BROWSER: the test pupil starts a lesson again');
  const hub = async (cls, as) => {
    const p = await open(cls, as);
    for (let i = 0; i < 40; i++) {
      if (await p.evaluate(() => { const x = document.querySelector('.intro-skip, .intro-overlay button'); if (x) x.click(); return document.querySelectorAll('.tile').length; }) > 1) break;
      await sleep(300);
    }
    await sleep(500); return p;
  };
  const r = await hub('Demo-8A', 'anya');
  check(await r.evaluate(() => !document.querySelector('.tile-restart') && !!document.querySelector('.tile.is-locked')), 'a real class has locked lessons and no restart button');
  check((await r.evaluate(() => App.call('testRestart', { lessonNum: '2' }))).error === 'not-a-test-class', 'and the preview server refuses it too');
  await r.close();
  const h = await hub('J1-Test', 'anya');
  check(await h.evaluate(() => document.querySelectorAll('.tile.is-open, .tile.is-done').length > 8), 'in J1-Test every built lesson is open');
  check(await h.evaluate(() => Array.from(document.querySelectorAll('.tile-restart')).map(e => e.getAttribute('data-num')).join() === '1,2'), 'the button is under the two lessons with work in them');
  await h.evaluate(() => document.querySelector('.tile-restart[data-num="2"]').scrollIntoView({ block: 'center' })); await shot(h, 'hub-restart');
  await h.click('.tile-restart[data-num="2"]'); await sleep(400);
  await h.evaluate(() => Array.from(document.querySelectorAll('button')).find(e => /^Start it again$/.test(e.textContent.trim()) && e.offsetParent).click());
  await h.waitForFunction(() => !document.querySelector('.tile-restart[data-num="2"]'), null, { timeout: 8000 }).catch(() => {});
  const d2 = await db(h);
  check(!P(d2, 'anya.murphy', 'J1-Test').L['2'] && !!P(d2, 'anya.murphy', 'J1-Test').L['1'] && !!P(d2, 'cara.quinn', 'J1-Test').L['2'], 'Lesson 2 is back at the start for that pupil alone');
  check(await h.evaluate(() => /is-open/.test(document.querySelector('.tile-restart[data-num="1"]').nextElementSibling.className)), 'and its tile is ready to begin');
  /* sent back while the pupil is inside the lesson */
  await h.evaluate(() => { const t = Array.from(document.querySelectorAll('.tile')).find(e => /is-done/.test(e.className)); t.click(); });
  await h.waitForFunction(() => App.state.lesson, null, { timeout: 10000 }).catch(() => {});
  const inNum = await h.evaluate(() => App.state.lessonEntry && String(App.state.lessonEntry.num));
  await h.evaluate(n => App.call('admin', { passcode: 'demo', sub: 'resetLesson', className: 'J1-Test', lessonNum: n, emails: ['anya.murphy@demo'] }), inNum);
  const late = await h.evaluate(n => App.call('saveEvent', { lessonNum: n, kind: 'badge', detail: 'late=1', xp: 5 }), inNum);
  await sleep(1500);
  check(late.error === 'restarted' && !P(await db(h), 'anya.murphy', 'J1-Test').L[inNum], 'a pupil inside the lesson cannot bring the old work back');
  check(await h.evaluate(() => !App.state.lesson && !document.querySelector('#hub').hidden), 'and is taken to the home page');
  await shot(h, 'hub-sent-back');
  check(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
}
(async () => {
  if (!process.argv.includes('--server')) await browser();
  console.log('\n' + PASS + ' passed, ' + FAILS.length + ' failed');
  FAILS.forEach(f => console.log('FAILED: ' + f));
  process.exit(FAILS.length ? 1 : 0);
})().catch(e => { console.log('FAIL  stopped: ' + e.stack); process.exit(1); });
