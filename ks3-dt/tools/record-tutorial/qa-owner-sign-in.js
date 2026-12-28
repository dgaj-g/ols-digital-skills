/* qa-owner-sign-in.js - the platform owner opens the staff side with his own Google
   account and no passcode; everybody else still needs it (Damien, 28 Dec 2026).

   SERVER (the real Code.gs.template, run with stand-ins for Google's services)
   A1 his account, no passcode            -> in
   A2 his account, a wrong passcode       -> in
   A3 a teacher, a Head of Department, a pupil, look-alike addresses and nobody
      signed in, each with no passcode or a wrong one -> refused, on every kind of call
   A4 a request that only CLAIMS to be him -> refused
   A5 a teacher with the right passcode   -> in, as before
   A6 no passcode set on the server       -> only he gets in
   SCREEN
   B1 owner: the panel opens by itself, and closing then opening again does the same
   B2 anyone else: the passcode box stays, a wrong code is refused, the right one opens it
   B3 anyone else, coming back: the box again
   B5 the account check is lost, or never answers: the box works and the line goes
   B4 owner's reply lands after he closed the panel: it stays shut
   CONTROL: main before this change (CTL_REF) must fail A1 and B1. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..');
const CTL_REF = '1b96c86c';
const now = f => fs.readFileSync(path.join(ROOT, 'ks3-dt/platform', f), 'utf8');
const old = f => execFileSync('git', ['show', CTL_REF + ':ks3-dt/platform/' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 4e7 });
const HIM = 'dgartland021@c2ken.net';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0; const fails = [];
const ok = (c, m) => { if (c) { pass++; console.log('  PASS  ' + m); } else { fails.push(m); console.log('  FAIL  ' + m); } };

function admin(src, email, req, passcode) {
  const props = { staffPasscode: passcode === undefined ? 'right-one' : passcode,
    hods: JSON.stringify(['head@c2ken.net']),
    classes: JSON.stringify([{ name: 'T1', owner: 'teacher@c2ken.net', year: 'j1', created: '' }]) };
  const store = { getProperty: k => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = v; },
    deleteProperty: k => { delete props[k]; }, getProperties: () => Object.assign({}, props), getKeys: () => Object.keys(props) };
  const cache = { get: () => null, put() {}, remove() {}, getAll: () => ({}), putAll() {} };
  const box = { console, JSON, Math, Date,
    Session: { getActiveUser: () => ({ getEmail: () => email }), getEffectiveUser: () => ({ getEmail: () => email }) },
    PropertiesService: { getScriptProperties: () => store, getUserProperties: () => store },
    CacheService: { getScriptCache: () => cache, getUserCache: () => cache },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
    UrlFetchApp: { fetch: () => { throw new Error('no network here'); } },
    Utilities: {}, ScriptApp: {}, HtmlService: {}, SpreadsheetApp: {}, DriveApp: {}, Logger: { log() {} } };
  vm.createContext(box);
  vm.runInContext(src, box);
  box.__req = req;
  return vm.runInContext('apiAdmin(__req)', box);
}

function server(src) {
  const blank = admin(src, HIM, { sub: 'check', passcode: '' });
  if (src !== now('server/Code.gs.template')) return blank;
  console.log('\n== SERVER ==');
  ok(blank.ok === true && blank.email === HIM, 'A1 his account opens with no passcode');
  ok(admin(src, HIM.toUpperCase(), { sub: 'check' }).ok === true, 'A1 capital letters in his address make no difference');
  ok(admin(src, HIM, { sub: 'check', passcode: 'nope' }).ok === true, 'A2 a wrong passcode does not shut him out');
  const others = ['teacher@c2ken.net', 'head@c2ken.net', 'pupil1@c2ken.net', '', 'dgartland02@c2ken.net',
    'dgartland0211@c2ken.net', 'xdgartland021@c2ken.net', 'dgartland021@gmail.com', 'dgartland021@c2ken.net.example.com'];
  others.forEach(e => {
    const all = ['check', 'classes', 'dashboard', 'locks', 'setLock', 'deleteClass', 'keyinfo', 'resetLesson'].every(sub =>
      ['', undefined, 'nope', 'owner-account'].every(p => {
        const r = admin(src, e, { sub, passcode: p, className: 'T1' });
        return r && r.ok === false && r.error === 'bad-passcode';
      }));
    ok(all, 'A3 ' + (e || '(nobody signed in)') + ' is refused every call without the passcode');
  });
  ok(admin(src, 'pupil1@c2ken.net', { sub: 'check', email: HIM, me: HIM, owner: 1, passcode: '' }).error === 'bad-passcode', 'A4 saying you are him in the request changes nothing');
  ok(admin(src, 'teacher@c2ken.net', { sub: 'check', passcode: 'Right-One' }).ok === true, 'A5 a teacher with the passcode still gets in');
  ok(admin(src, 'teacher@c2ken.net', { sub: 'check', passcode: '' }, '').error === 'bad-passcode' && admin(src, HIM, { sub: 'check' }, '').ok === true, 'A6 with no passcode set, only he gets in');
  return blank;
}

const { chromium } = require('playwright');
const URL0 = (process.env.KS3DT_SERVER || 'http://localhost:8096') + '/ks3-dt/platform/index.html';
async function open(browser, owner, isOld) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 681 } });
  if (isOld) {
    const body = old('staff.js');
    await ctx.route(/\/platform\/staff\.js(\?.*)?$/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body }));
  }
  const page = await ctx.newPage();
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  await page.goto(URL0, { waitUntil: 'domcontentloaded' });
  await sleep(1500);
  /* the preview writes its store on the first call */
  await page.evaluate(async o => { await OLS_DEV_SERVER.call({ action: 'admin', sub: 'check', passcode: 'demo' });
    const s = JSON.parse(localStorage.getItem('ks3dt-dev')); s.ownerSignedIn = o ? 1 : 0; localStorage.setItem('ks3dt-dev', JSON.stringify(s)); }, owner);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(1500);
  return { ctx, page };
}
const state = page => page.evaluate(() => ({ box: !!document.querySelector('#sf-pass'), tabs: !!document.querySelector('#staff-body .staff-tabs'),
  rows: document.querySelectorAll('#staff-body .staff-row').length, msg: (document.querySelector('#sf-msg') || {}).textContent || '',
  shut: document.querySelector('#staff-modal').hidden }));

(async () => {
  server(now('server/Code.gs.template'));
  const browser = await chromium.launch({ headless: true });
  console.log('\n== SCREEN ==');
  let { ctx, page } = await open(browser, true);
  await page.click('#join-staff'); await sleep(2000);
  let s = await state(page);
  ok(s.tabs && !s.box && s.rows > 0, 'B1 owner: the staff side opens by itself, with the classes listed (' + JSON.stringify(s) + ')');
  if (process.env.OUT_SHOT) await page.screenshot({ path: process.env.OUT_SHOT });
  await page.keyboard.press('Escape'); await sleep(300);
  ok((await state(page)).shut && !(await state(page)).tabs, 'B1 closing it still clears everything off the screen');
  await page.evaluate(() => Staff.open()); await sleep(2000);
  ok((await state(page)).tabs, 'B1 opening it again needs no passcode either');
  await page.keyboard.press('Escape');
  await page.evaluate(() => { const c = OLS_DEV_SERVER.call; OLS_DEV_SERVER.call = p => c(p).then(r => new Promise(y => setTimeout(() => y(r), 1500))); Staff.open(); });
  await sleep(200); await page.keyboard.press('Escape'); await sleep(2500);
  s = await state(page);
  ok(s.shut && !s.tabs, 'B4 a reply that lands after he closed the panel does not open it');
  ok(page.errs.length === 0, 'no page errors ' + page.errs.join(' | '));
  await ctx.close();

  ({ ctx, page } = await open(browser, false));
  await page.click('#join-staff'); await sleep(2000);
  s = await state(page);
  ok(s.box && !s.tabs && s.msg === '', 'B2 anyone else gets the passcode box and no stray message');
  await page.fill('#sf-pass', 'nope'); await page.click('[data-action="gate-go"]'); await sleep(1200);
  s = await state(page);
  ok(s.box && !s.tabs && s.msg === 'That passcode was not recognised.', 'B2 a wrong passcode is refused');
  await page.fill('#sf-pass', 'demo'); await page.click('[data-action="gate-go"]'); await sleep(1500);
  ok((await state(page)).tabs, 'B2 the right passcode opens it');
  await page.keyboard.press('Escape'); await page.evaluate(() => Staff.open()); await sleep(1500);
  s = await state(page);
  ok(s.box && !s.tabs, 'B3 coming back, she is asked again');
  ok(page.errs.length === 0, 'no page errors ' + page.errs.join(' | '));
  await ctx.close();

  for (const how of ['lost', 'silent']) {
    ({ ctx, page } = await open(browser, false));
    await page.evaluate(h => { const c = OLS_DEV_SERVER.call; OLS_DEV_SERVER.call = p => p.sub === 'check' && !p.passcode
      ? (h === 'lost' ? Promise.reject(new Error('forced lost call')) : new Promise(() => {})) : c(p); }, how);
    await page.click('#join-staff'); await sleep(700);
    s = await state(page);
    ok(s.box && (how === 'lost' ? s.msg === '' : /^Checking your school account/.test(s.msg)), 'B5 account check ' + how + ': the box is up (line: "' + s.msg + '")');
    if (how === 'silent') { await sleep(15500); s = await state(page); ok(s.box && s.msg === '', 'B5 no answer after 15 seconds: the line goes, the box stays'); }
    await page.fill('#sf-pass', 'demo'); await page.click('[data-action="gate-go"]'); await sleep(1500);
    ok((await state(page)).tabs, 'B5 account check ' + how + ': the passcode still opens it');
    ok(page.errs.length === 0, 'no page errors ' + page.errs.join(' | '));
    await ctx.close();
  }

  console.log('\n== CONTROL: before the change ==');
  ok(server(old('server/Code.gs.template')).error === 'bad-passcode', 'the old server refused him without the passcode');
  ({ ctx, page } = await open(browser, true, true));
  await page.click('#join-staff'); await sleep(2000);
  s = await state(page);
  ok(s.box && !s.tabs, 'the old screen kept the passcode box up for him');
  await browser.close();
  console.log('\n' + (fails.length ? 'FAILED ' + fails.length : 'ALL PASSED') + ' (' + pass + ' passed)');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error('FAILED: ' + e.stack); process.exit(1); });
