#!/usr/bin/env node
/* qa-save-jam.js - THE SAVE JAM (V105, 30 Nov 2026, a live incident in real classes).

   What happened: from about 11:16 on 30 Nov, pupils' saves failed after about 11 s.
   The Executions page showed apiSaveEvent timing out on the script lock. Every click
   in a lesson saved her resume point (the draft) at once, and every one of those
   saves rewrote her whole record under ONE script-wide lock, so a class of 25 sent
   several lock-holding writes a second and the queue jammed. A jammed save threw,
   and a resume point sent by ctx.saveDraft was never retried.

   THE LAW IT HOLDS
   Server (Code.gs.template in a vm, stub Apps Script services, a lock we can hold):
     S1  a draft-only save on a started lesson seen in the last 2 minutes takes NO lock,
         and the draft is stored;
     S2  with the lock held, a draft-only save on a new lesson still stores the draft,
         answers 'busy' and does not throw;
     S3  with the lock held, a badge save answers 'busy' (the client retries it) and
         does not throw;
     S4  with the lock free, a badge save takes the lock, grants the XP once, marks the
         lesson started and stamps the minute;
     S5  a draft-only save on a lesson last seen long ago takes the lock and stamps it;
     S6  minutes still land; a sealed lesson stays sealed and takes no lock;
     S7  with the lock held, a classmate's room still opens (the visit count is best-effort).
   Client (app.js in a real browser on the dev server):
     C1  ten resume-point saves in a burst send ONE call, carrying the newest draft;
     C2  a badge save goes at once, not held back;
     C3  moving to the next part sends at once and the held draft is not sent after it;
     C4  leaving the lesson sends the held draft at once;
     C5  coming straight back reads this page's newest resume point, even while the
         server copy is still on its way;
     C6  a 'busy' answer is queued and retried until it lands (nothing lost).
   CONTROLS (DFM 196): the V104 server (SAVE_JAM_BASE, default c752cf1e) must fail S1,
   S2 and S7; CONTROL=1 serves the V104 app.js, which must fail C1.

   Run: NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-save-jam.js [--port=8876]
        CONTROL=1 ... (client control only) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { execFileSync, spawn } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..');                 // repo root
const TEMPLATE = path.join(ROOT, 'ks3-dt/platform/server/Code.gs.template');
const BASE = process.env.SAVE_JAM_BASE || 'c752cf1e';             // V104, live when the jam was found. PINNED.
const PORT = +arg('port', process.env.KS3DT_OWN_PORT || 8876), CONTROL = process.env.CONTROL === '1';
const sleep = ms => new Promise(r => setTimeout(r, ms));

let PASS = 0; const FAILS = [];
const check = (ok, msg, det) => { if (ok) { PASS++; console.log('  PASS  ' + msg); } else { FAILS.push(msg); console.log('  FAIL  ' + msg + (det ? ' - ' + det : '')); } };

/* ================================================================ server half */
const PUPIL = 'test.pupil@c2ken.net';
function serverHome(src, label) {
  const sp = {}, silos = {}, lock = { wait: 0, tried: 0, held: false };
  const props = store => ({
    getProperty: k => (k in store ? store[k] : null),
    setProperty: (k, v) => { store[k] = String(v); },
    deleteProperty: k => { delete store[k]; },
    getProperties: () => Object.assign({}, store)
  });
  const box = {
    console, JSON, Math, Date, Object, Array, String, Number, Boolean, RegExp, parseInt, parseFloat, isNaN,
    Logger: { log() {} },
    PropertiesService: { getScriptProperties: () => props(sp), getUserProperties: () => props(silos[PUPIL] = silos[PUPIL] || {}) },
    CacheService: { getScriptCache: () => { const c = silos.__c = silos.__c || {}; return { get: k => (k in c ? c[k] : null), put: (k, v) => { c[k] = String(v); }, remove: k => { delete c[k]; }, getAll: () => ({}) }; } },
    LockService: { getScriptLock: () => ({
      waitLock: () => { lock.wait++; if (lock.held) throw new Error('Lock timeout: another process was holding the lock for too long.'); },
      tryLock: () => { lock.tried++; return !lock.held; },
      releaseLock() {}
    }) },
    Session: { getActiveUser: () => ({ getEmail: () => PUPIL }) },
    Utilities: { sleep() {} },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => 404, getContentText: () => '' }) }
  };
  vm.createContext(box);
  vm.runInContext(src, box, { filename: label });
  vm.runInContext('lessonAccessible_ = function () { return true; };', box);
  const now = vm.runInContext('tmin_()', box);
  sp.classes = JSON.stringify([{ name: 'J2-Jam', owner: 'staff@c2ken.net', year: 'j2', created: 1 }]);
  const L = {
    '2': [1, 10, 'b1=1', null, null, now - 1, 5, 0],      // started, seen a minute ago
    '3': [1, 10, 'b1=1', null, null, now - 90, 5, 0],     // started, last seen 90 minutes ago
    '6': [2, 30, 'b1=1', null, null, now - 9000, 20, 4]   // finished and archived: sealed
  };
  sp['p:J2-Jam:' + PUPIL] = JSON.stringify({ n: 'Test Pupil', cn: '', j: 1, xp: 50, L: L });
  const call = req => {
    try { return vm.runInContext('apiSaveEvent(' + JSON.stringify(Object.assign({ classCode: 'J2-Jam' }, req)) + ')', box); }
    catch (e) { return { threw: e.message }; }
  };
  const rec = () => JSON.parse(sp['p:J2-Jam:' + PUPIL]);
  const draftOf = num => { const u = silos[PUPIL] || {}; const k = Object.keys(u).find(x => x.indexOf('draft:') === 0 && x.split(':')[2] === num); return k ? JSON.parse(u[k]) : null; };
  const locks = () => lock.wait + lock.tried;
  /* S7's room: a classmate's published room, number 3, in a stubbed room store */
  const roomStore = { rooms: {} };
  const room = () => {
    box.__roomStore = roomStore;
    roomStore.rooms['classmate@c2ken.net'] = { n: 3, h: 'ab', code: 'print(1)', v: 0 };
    vm.runInContext('roomAuth_ = function () { return { email: "' + PUPIL + '", cls: "J2-Jam", lessonId: "j2-04" }; };' +
      'roomMap_ = function () { return { head: { ns: 1, seq: 1 }, rooms: JSON.parse(JSON.stringify(__roomStore.rooms)) }; };' +
      'shardPut_ = function (b, ns, e, cur) { __roomStore.rooms[e] = JSON.parse(JSON.stringify(cur)); return ns; };' +
      'roomSaveHead_ = function () {};', box);
  };
  const roomGet = req => {
    try { return vm.runInContext('apiRoomGet(' + JSON.stringify(Object.assign({ classCode: 'J2-Jam', lessonId: 'j2-04' }, req)) + ')', box); }
    catch (e) { return { threw: e.message }; }
  };
  const roomV = () => Number(roomStore.rooms['classmate@c2ken.net'].v);
  return { lock, call, rec, draftOf, locks, now, room, roomGet, roomV };
}

function serverChecks(src, label) {
  const R = {};
  let h = serverHome(src, label);
  // S1
  let n0 = h.locks(), r = h.call({ lessonNum: '2', draft: { done: ['a', 'b'], t: 1 } });
  R.S1 = r.ok === true && h.locks() === n0 && JSON.stringify(h.draftOf('2')) === JSON.stringify({ done: ['a', 'b'], t: 1 });
  R.S1d = JSON.stringify({ r, locksTaken: h.locks() - n0, draft: h.draftOf('2') });
  // S2
  h.lock.held = true;
  r = h.call({ lessonNum: '4', draft: { done: ['x'], t: 2 } });
  R.S2 = !r.threw && r.ok === false && r.error === 'busy' && JSON.stringify(h.draftOf('4')) === JSON.stringify({ done: ['x'], t: 2 });
  R.S2d = JSON.stringify({ r, draft: h.draftOf('4') });
  // S3
  r = h.call({ lessonNum: '2', detail: 'b2=1', xp: 5 });
  R.S3 = !r.threw && r.ok === false && r.error === 'busy' && h.rec().xp === 50;
  R.S3d = JSON.stringify({ r, xp: h.rec().xp });
  h.lock.held = false;
  // S4
  n0 = h.locks();
  r = h.call({ lessonNum: '5', detail: 'b1=1', xp: 7 });
  const r2 = h.call({ lessonNum: '5', detail: 'b1=1', xp: 7 });   // the outbox replays it: no second grant
  const a5 = h.rec().L['5'] || [];
  R.S4 = r.ok && h.locks() > n0 && h.rec().xp === 57 && r2.xp === 57 && a5[0] === 1 && a5[5] >= h.now;
  R.S4d = JSON.stringify({ r, r2, a5 });
  // S5
  n0 = h.locks();
  r = h.call({ lessonNum: '3', draft: { done: ['y'], t: 3 } });
  R.S5 = r.ok && h.locks() > n0 && (h.rec().L['3'] || [])[5] >= h.now;
  R.S5d = JSON.stringify({ r, a: h.rec().L['3'] });
  // S6
  r = h.call({ lessonNum: '2', minDelta: 4 });
  const minsOk = r.ok && (h.rec().L['2'] || [])[6] === 9;
  n0 = h.locks();
  r = h.call({ lessonNum: '6', detail: 'b9=1', xp: 10 });
  R.S6 = minsOk && r.ok && r.sealed === true && h.locks() === n0 && h.rec().xp === 57;
  R.S6d = JSON.stringify({ minsOk, r, locksTaken: h.locks() - n0 });
  // S7: opening a classmate's room never fails on a busy lock (the visit count is best-effort)
  h.room();
  h.lock.held = true;
  r = h.roomGet({ n: 3 });
  const heldOk = !r.threw && r.ok === true && r.code === 'print(1)' && h.roomV() === 0;
  h.lock.held = false;
  const r3 = h.roomGet({ n: 3 });
  R.S7 = heldOk && r3.ok === true && h.roomV() === 1;
  R.S7d = JSON.stringify({ held: r, free: r3, visits: h.roomV() });
  return R;
}

/* ================================================================ client half */
const OLDAPP = CONTROL ? execFileSync('git', ['show', BASE + ':ks3-dt/platform/app.js'], { cwd: ROOT, maxBuffer: 1 << 27 }) : null;
async function freshPage(browser) {
  const cx = await browser.createBrowserContext();
  const page = await cx.newPage(); await page.setViewport({ width: 1366, height: 737 });
  page.on('close', () => cx.close().catch(() => {}));
  page._errs = []; page.on('pageerror', e => page._errs.push(e.message));
  if (CONTROL) {
    await page.setRequestInterception(true);
    page.on('request', q => (q.url().split('?')[0].endsWith('/ks3-dt/platform/app.js')
      ? q.respond({ status: 200, contentType: 'text/javascript', body: OLDAPP }) : q.continue()));
  }
  /* A spy on the dev transport: every saveEvent is logged; a test can hold
     replies back (slow) or answer 'busy' a set number of times. */
  await page.evaluateOnNewDocument(() => {
    window.__saves = []; window.__slowMs = 0; window.__busy = 0;
    let wrapped = false;
    const wrap = () => {
      const S = window.OLS_DEV_SERVER;
      if (!S || wrapped) return; wrapped = true;
      const real = S.call.bind(S);
      S.call = function (p) {
        if (p && p.action === 'saveEvent') {
          const e = { at: Date.now(), p: JSON.parse(JSON.stringify(p)) }; window.__saves.push(e);
          if (window.__busy > 0) { window.__busy--; e.busy = 1; return Promise.resolve({ ok: false, error: 'busy' }); }
          if (window.__slowMs) { const ms = window.__slowMs; return new Promise(res => setTimeout(() => res(real(p)), ms)); }
        }
        return real(p);
      };
    };
    const t = setInterval(() => { wrap(); if (wrapped) clearInterval(t); }, 5);
  });
  await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-8A&as=anya`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
  await sleep(600);
  return page;
}
async function openLesson(page, id) {
  await page.evaluate(id => {
    const past = Date.now() - 3 * 864e5; App.state.locks = {}; App.state.me.L = {};
    (App.state.man.lessons || []).forEach(l => { App.state.locks[String(l.num)] = { u: past, on: 1 }; });
    App.state.absence = [];
    App.openLesson(id, {});
  }, id);
  await page.waitForFunction(() => App.state.lesson && App.state.chunks && App.state.chunks.length > 2 && !document.querySelector('#player').hidden, { timeout: 20000 });
  await sleep(2500);                                   // let the lesson's own first saves settle
  await page.evaluate(() => { window.__saves = []; });
}
const saves = page => page.evaluate(() => window.__saves.map(e => ({ at: e.at, busy: e.busy || 0, p: e.p })));
const draftOnly = e => e.p.draft != null && e.p.detail == null && !e.p.xp;

async function clientChecks(browser) {
  const page = await freshPage(browser);
  try {
    await openLesson(page, 'j1-02');
    // C1: a burst of ten resume-point saves through both engine doors
    await page.evaluate(() => {
      const ctx = App.engineCtx(App.state.chunks[App.state.chunkIdx]);
      for (let i = 1; i <= 10; i++) {
        const d = Object.assign({}, App.state.draft, { burst: i });
        if (i % 2) ctx.saveDraft(d); else ctx.saveEvent({ draft: d });
      }
    });
    await sleep(600);
    const early = (await saves(page)).filter(draftOnly).length;
    await sleep(3200);
    let s = (await saves(page)).filter(draftOnly);
    check(early === 0 && s.length === 1 && s[0].p.draft.burst === 10,
      'C1 ten resume-point saves in a burst send one call, with the newest draft',
      JSON.stringify({ early, calls: s.length, burst: s.map(e => e.p.draft.burst) }));

    // C2: a badge save is never held back
    await page.evaluate(() => { window.__saves = []; App.engineCtx(App.state.chunks[App.state.chunkIdx]).saveEvent({ detail: 'jam1=1', xp: 0 }); });
    await sleep(300);
    s = await saves(page);
    check(s.length === 1 && s[0].p.detail === 'jam1=1', 'C2 a badge save goes at once', JSON.stringify(s.map(e => e.p)));

    // C3: next part sends at once, and the held draft does not land after it
    await page.evaluate(() => {
      window.__saves = [];
      App.engineCtx(App.state.chunks[App.state.chunkIdx]).saveDraft(Object.assign({}, App.state.draft, { stale: 1 }));
      App.nextChunk();
    });
    await sleep(400);
    const atOnce = (await saves(page)).length;
    await sleep(3200);
    s = await saves(page);
    // the advance carries her newest resume point itself, so the held one must never follow it
    check(atOnce >= 1 && s.length === atOnce && s[0].p.draft != null,
      'C3 the next part saves at once, and the held draft is not sent after it',
      JSON.stringify({ atOnce, calls: s.length }));

    // C4 + C5: leave with a held draft while the server is slow, come straight back
    await page.evaluate(() => {
      window.__saves = []; window.__slowMs = 6000;
      App.engineCtx(App.state.chunks[App.state.chunkIdx]).saveDraft(Object.assign({}, App.state.draft, { newest: 42 }));
    });
    await page.evaluate(() => {
      // the leave path without the confirm box: the same code the Leave button runs
      const b = document.querySelector('#leave-lesson, .leave-btn, [data-act="leave"]');
      App.confirm = function (t, body, ok, cb) { cb(true); };
      if (b) b.click(); else App.confirmLeaveLesson();
    });
    await sleep(500);
    s = await saves(page);
    check(s.some(e => e.p.draft && e.p.draft.newest === 42), 'C4 leaving sends the held resume point at once',
      JSON.stringify(s.map(e => Object.keys(e.p))));
    await page.waitForFunction(() => !document.querySelector('#hub').hidden, { timeout: 15000 }).catch(() => {});
    await page.evaluate(() => { App.openLesson('j1-02', {}); });
    await page.waitForFunction(() => App.state.lesson && App.state.draft && !document.querySelector('#player').hidden, { timeout: 20000 }).catch(() => {});
    await sleep(1500);
    const back = await page.evaluate(() => (App.state.draft || {}).newest);
    check(back === 42, 'C5 coming straight back reads her newest resume point while the server copy is on its way', 'draft.newest=' + back);
    await page.evaluate(() => { window.__slowMs = 0; });
    await sleep(6500);

    // C6: 'busy' is queued and retried until it lands
    await page.evaluate(() => { window.__saves = []; window.__busy = 2; App.engineCtx(App.state.chunks[App.state.chunkIdx]).saveEvent({ detail: 'jam2=1', xp: 0 }); });
    await sleep(9000);
    s = (await saves(page)).filter(e => e.p.detail === 'jam2=1');
    const queued = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('ks3dt-outbox:' + App.state.email) || '[]').length; } catch (e) { return -1; } });
    check(s.length === 3 && s[0].busy && s[1].busy && !s[2].busy && queued === 0,
      "C6 a 'busy' answer is queued and retried until it lands",
      JSON.stringify({ tries: s.length, busy: s.map(e => e.busy), queued }));
    check(page._errs.length === 0, 'client: no page errors', JSON.stringify(page._errs.slice(0, 2)));
  } finally { await page.close(); }
}

/* ================================================================== run */
(async () => {
  if (!CONTROL) {
    console.log('Server, ' + path.relative(ROOT, TEMPLATE));
    const R = serverChecks(fs.readFileSync(TEMPLATE, 'utf8'), 'Code.gs.template');
    check(R.S1, 'S1 a draft-only save on a started, recent lesson takes no lock and stores the draft', R.S1d);
    check(R.S2, "S2 lock held: a draft-only save stores the draft and answers 'busy', no throw", R.S2d);
    check(R.S3, "S3 lock held: a badge save answers 'busy', no throw, no XP yet", R.S3d);
    check(R.S4, 'S4 lock free: a badge save takes the lock, grants XP once, marks the lesson started', R.S4d);
    check(R.S5, 'S5 a draft-only save on a lesson seen long ago takes the lock and stamps the minute', R.S5d);
    check(R.S6, 'S6 minutes land; a sealed lesson stays sealed and takes no lock', R.S6d);
    check(R.S7, "S7 lock held: a classmate's room still opens; the visit is counted once the lock is free", R.S7d);
    console.log('\nServer control, V104 at ' + BASE + ' (must fail S1, S2 and S7)');
    const C = serverChecks(execFileSync('git', ['show', BASE + ':ks3-dt/platform/server/Code.gs.template'], { cwd: ROOT, maxBuffer: 1 << 27 }).toString(), 'V104');
    check(!C.S1, 'control: the V104 server takes the lock for a draft-only save', C.S1d);
    check(!C.S2, 'control: the V104 server loses the draft or throws when the lock is held', C.S2d);
    check(C.S4, 'control: the V104 server agrees on the badge rules (S4)', C.S4d);
    check(!C.S7, "control: the V104 server fails a classmate's room read when the lock is held", C.S7d);
  }
  console.log('\nClient' + (CONTROL ? ' CONTROL (V104 app.js at ' + BASE + ', must fail C1)' : ''));
  const puppeteer = require('puppeteer');
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  try { await clientChecks(browser); }
  finally { await browser.close(); srv.kill(); }
  if (CONTROL) {
    const c1 = FAILS.some(f => f.indexOf('C1') === 0);
    console.log(c1 ? 'CONTROL qa-save-jam: C1 failed on V104 app.js, as it must' : 'CONTROL qa-save-jam: C1 PASSED on V104 app.js - the gate proves nothing');
    process.exit(c1 ? 0 : 1);
  }
  console.log('\nqa-save-jam: ' + PASS + ' pass, ' + FAILS.length + ' fail');
  process.exit(FAILS.length ? 1 : 0);
})();
