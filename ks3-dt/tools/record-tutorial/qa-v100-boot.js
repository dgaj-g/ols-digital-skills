/* qa-v100-boot.js  (V100, from the 28 Nov 2026 forced-call walk of V99 on the live app)

   HIS LIVE-WALK RULE 3: "A forced lost or slow call on each first load (pupil boot,
   staff boot, each staff tab): the page must show Loading and a Try again card,
   never a blank or empty screen." And a late reply must never paint into a new view.

   What the live walk found (seat 2, every google.script.run callback aborted or held):
     LOST  a pupil who came in on her CLASS link landed on the bare-link screen
           ("ask your teacher for your class link") with no button at all.
     SLOW  "Getting your details" stayed up 70 s and more with no way out.

   Every server call goes through the local FakeServer (dev-server.js), wrapped so the
   gate can make it 'ok', 'lost' (rejects, as a failed google.script.run does) or
   'slow' (the real answer, held HOLD ms).

   PUPIL
   P1  lost first load  -> Try again card ("The page did not load."), NOT the join screen
   P2  lost twice       -> the card adds "tell your teacher"
   P3  Try again after the connection is back -> the hub opens
   P4  slow first load  -> after 20 s, Try again under the spinner
   P5  Try again on a slow load -> the hub opens; the old reply, when it lands, is dropped
       (exactly one 'join' call, hub still up)
   P6  slow lesson open -> Try again under "Opening your lesson"; the retry opens it and the
       late first fetch is dropped (one 'lessonKeys' call)
   R1  bare link (no class) still shows the join screen        (regression, not a control)
   R2  unknown class still says "That class link is not active" (regression, not a control)
   STAFF
   S1  lost tab load    -> "Could not load..." AND a Try again button; Try again loads it
   S2  slow tab load    -> after 15 s, Try again in the pane
   S3  stale reply      -> a slow Lessons reply that lands after she moved to Options never
       paints the lock grid over Options
   S4  slow passcode check -> after 15 s Unlock is usable again with "Still checking"

   CONTROL: the same run with app.js + staff.js from main @ 23a5c126 (V99, the build the
   walk found these on) must FAIL P1 P2 P3 P4 P5 P6 S1 S2 S3 S4, or the gate proves nothing.

   Usage: node qa-v100-boot.js        (starts its own static server on 8137)
          ONLY=now|ctl                to run one half
          KS3DT_V100_CTL_REF=<ref>    to move the control's pinned ref */
const path = require('path');
const { spawn, execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..');
const PORT = +(process.env.KS3DT_OWN_PORT || 8137);
const URL0 = 'http://localhost:' + PORT + '/ks3-dt/platform/index.html';
const CTL_REF = process.env.KS3DT_V100_CTL_REF || '23a5c126';
const ONLY = process.env.ONLY || '';
const HOLD = 30000;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gitShow = rel => execSync('git -C "' + ROOT + '" show ' + CTL_REF + ':' + rel, { maxBuffer: 40 * 1024 * 1024 }).toString('utf8');
const MUST_FAIL = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'S1', 'S2', 'S3', 'S4'];

function newRun(label) {
  const res = {};
  return {
    res,
    check(id, c, m) {
      if (!(id in res)) res[id] = true;
      if (!c) res[id] = false;
      console.log('  [' + label + '] ' + (c ? 'PASS' : 'FAIL') + '  ' + id + '  ' + m);
    }
  };
}

async function openCtx(browser, old, mode, query) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 681 } });
  if (old) {
    const app = gitShow('ks3-dt/platform/app.js'), staff = gitShow('ks3-dt/platform/staff.js');
    await ctx.route(/\/platform\/(app|staff)\.js(\?.*)?$/, r => r.fulfill({
      status: 200, contentType: 'application/javascript',
      body: /staff\.js/.test(r.request().url()) ? staff : app }));
  }
  await ctx.addInitScript(({ mode, hold }) => {
    try { localStorage.setItem('ks3dt-intro', new Date().toDateString()); } catch (e) {}
    window.__mode = mode;
    window.__calls = [];
    let real;
    Object.defineProperty(window, 'OLS_DEV_SERVER', {
      configurable: true,
      get() { return real; },
      set(v) {
        real = v;
        const c = v.call.bind(v);
        v.call = function (p) {
          window.__calls.push({ a: p && p.action, sub: p && p.sub, mode: window.__mode, t: Date.now() });
          if (window.__mode === 'lost') return Promise.reject(new Error('forced lost call'));
          const out = c(p);
          if (window.__mode === 'slow') return new Promise((ok, no) => setTimeout(() => out.then(ok, no), hold));
          return out;
        };
      }
    });
  }, { mode, hold: HOLD });
  const page = await ctx.newPage();
  page.__errs = [];
  page.on('pageerror', e => page.__errs.push(e.message));
  await page.goto(URL0 + query, { waitUntil: 'domcontentloaded' });
  return { ctx, page };
}

/* offsetParent is null for position:fixed screens (#guard, #join), so visibility is
   judged by [hidden] on the element or any parent, computed style and a real box */
const vis = (page, sel) => page.evaluate(s => {
  const e = document.querySelector(s);
  if (!e || e.closest('[hidden]')) return false;
  const cs = getComputedStyle(e);
  return cs.display !== 'none' && cs.visibility !== 'hidden' && e.getClientRects().length > 0;
}, sel);
const txt = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, sel);
const setMode = (page, m) => page.evaluate(m => { window.__mode = m; }, m);
const calls = (page, a) => page.evaluate(a => window.__calls.filter(c => c.a === a).length, a);

async function pupilLost(browser, old, T) {
  const { ctx, page } = await openCtx(browser, old, 'lost', '?class=Demo-10A&as=orla');
  await sleep(3000);
  const joinUp = await vis(page, '#join');
  const g = await txt(page, '#guard .guard-text'), more = await txt(page, '#guard-more');
  const btn = await vis(page, '#guard-retry');
  T.check('P1', !joinUp, 'lost first load does not show the bare-link join screen (join visible: ' + joinUp + ')');
  T.check('P1', g === 'The page did not load.', 'guard says "The page did not load." (got "' + g + '")');
  T.check('P1', more === 'Your work is safe. Click Try again.', 'line says "Your work is safe. Click Try again." (got "' + more + '")');
  T.check('P1', btn, 'Try again button is visible');
  if (btn) { await page.click('#guard-retry'); await sleep(1500); }
  const more2 = await txt(page, '#guard-more');
  T.check('P2', btn && /If it still does not load, tell your teacher\.$/.test(more2), 'second lost load adds "tell your teacher" (got "' + more2 + '")');
  await setMode(page, 'ok');
  if (await vis(page, '#guard-retry')) { await page.click('#guard-retry'); }
  await sleep(3500);
  const hub = await vis(page, '#hub'), guard = await vis(page, '#guard');
  T.check('P3', btn && hub && !guard, 'Try again with the connection back opens the hub (hub ' + hub + ', guard ' + guard + ')');
  T.check(old ? 'X' : 'P3', page.__errs.length === 0, 'no page errors (' + page.__errs.join(' | ').slice(0, 200) + ')');
  await ctx.close();
}

async function pupilSlow(browser, old, T) {
  const { ctx, page } = await openCtx(browser, old, 'slow', '?class=Demo-10A&as=orla');
  await sleep(21500);
  const sp = await vis(page, '#guard .guard-spinner'), more = await txt(page, '#guard-more'), btn = await vis(page, '#guard-retry');
  T.check('P4', sp, 'spinner still showing at 21 s');
  T.check('P4', more === 'This is taking a while. Click Try again.', 'slow line at 21 s (got "' + more + '")');
  T.check('P4', btn, 'Try again visible at 21 s');
  await setMode(page, 'ok');
  if (btn) await page.click('#guard-retry');
  await sleep(4000);
  const hub1 = await vis(page, '#hub');
  T.check('P5', btn && hub1, 'Try again on a slow load opens the hub');
  await sleep(10000);               // the first whoami (held 30 s) has landed by now
  const joins = await calls(page, 'join'), hub2 = await vis(page, '#hub'), guard = await vis(page, '#guard');
  T.check('P5', btn && joins === 1 && hub2 && !guard, 'the late first reply is dropped: join calls ' + joins + ', hub ' + hub2 + ', guard ' + guard);
  await ctx.close();
}

async function pupilOpenSlow(browser, old, T) {
  const { ctx, page } = await openCtx(browser, old, 'ok', '?class=Demo-10A&as=orla');
  await sleep(3500);
  const le = await page.evaluate(() => { const l = (App.state.man.lessons || []).find(x => x.file); return l ? { id: l.id, file: l.file } : null; });
  if (!le) { T.check('P6', false, 'no lesson with a file in the manifest'); await ctx.close(); return; }
  let held = true;
  await page.route(u => held && u.href.includes('/content/') && u.href.includes(le.file), r => setTimeout(() => r.continue().catch(() => {}), 25000));
  await page.evaluate(id => App.openLesson(id, {}), le.id);
  await sleep(21500);
  const g = await txt(page, '#guard .guard-text'), btn = await vis(page, '#guard-retry'), more = await txt(page, '#guard-more');
  T.check('P6', g === 'Opening your lesson…' && btn && more === 'This is taking a while. Click Try again.', 'slow lesson open offers Try again (guard "' + g + '", button ' + btn + ')');
  held = false;
  if (btn) await page.click('#guard-retry');
  await sleep(3000);
  const player1 = await vis(page, '#player');
  await sleep(4000);                // the first (held) fetch lands at 25 s
  const keys = await calls(page, 'lessonKeys'), player2 = await vis(page, '#player'), guard = await vis(page, '#guard');
  T.check('P6', btn && player1 && player2 && !guard && keys === 1, 'retry opens the lesson once: player ' + player1 + '/' + player2 + ', lessonKeys calls ' + keys);
  await ctx.close();
}

async function regressions(browser, old, T) {
  const a = await openCtx(browser, old, 'ok', '');
  await sleep(2000);
  T.check('R1', await vis(a.page, '#join'), 'bare link still shows the join screen');
  await a.ctx.close();
  const b = await openCtx(browser, old, 'ok', '?class=No-Such-Class&as=orla');
  await sleep(3000);
  const fb = await txt(b.page, '#join-fallback');
  T.check('R2', (await vis(b.page, '#join')) && fb === 'That class link is not active. Check with your teacher.', 'unknown class still says the link is not active (got "' + fb + '")');
  await b.ctx.close();
}

async function staff(browser, old, T) {
  /* Staff is only offered on the bare teacher link (a class link hides it, app.js wireChrome) */
  const { ctx, page } = await openCtx(browser, old, 'ok', '');
  await sleep(2000);
  const pane = () => txt(page, '#staff-pane');
  const retryUp = () => vis(page, '#staff-pane [data-action="retry-tab"]');
  const tab = id => page.click('#staff-body [data-action="switch-tab"][data-tab="' + id + '"]');
  async function unlock() {
    await page.fill('#sf-pass', 'demo');
    await page.click('#staff-body [data-action="gate-go"]');
  }
  await page.click('#join-staff');
  await sleep(600);
  await unlock();
  await sleep(2000);
  await page.click('#staff-body [data-action="select-class"][data-class="Demo-10A"]').catch(() => {});
  await sleep(800);
  // S1: lost tab load
  await setMode(page, 'lost');
  await tab('lessons');
  await sleep(1500);
  const p1 = await pane(), r1 = await retryUp();
  T.check('S1', /Could not load/.test(p1) && r1, 'lost Lessons load shows the error AND Try again (pane "' + p1.slice(0, 70) + '", button ' + r1 + ')');
  await setMode(page, 'ok');
  if (r1) await page.click('#staff-pane [data-action="retry-tab"]');
  await sleep(2500);
  const p1b = await pane();
  T.check('S1', r1 && !/Could not load/.test(p1b) && !(await retryUp()) && p1b.length > 40, 'Try again loads the lock grid ("' + p1b.slice(0, 60) + '")');
  // S2 + S3: slow tab load, then a late reply after moving on
  await setMode(page, 'slow');
  await tab('lessons');
  await sleep(16000);
  const p2 = await pane(), r2 = await retryUp();
  T.check('S2', /This is taking a while\. Click Try again\./.test(p2) && r2, 'slow Lessons load gains Try again at 16 s (button ' + r2 + ')');
  await setMode(page, 'ok');
  await tab('options');
  await sleep(2500);
  const opt = await pane();
  await sleep(13000);               // the held Lessons reply lands at 30 s
  const opt2 = await pane();
  const active = await page.evaluate(() => { const b = document.querySelector('#staff-body .staff-tab.is-active'); return b ? b.getAttribute('data-tab') : ''; });
  T.check('S3', active === 'options' && opt.length > 20 && opt2 === opt, 'the late Lessons reply never paints over Options (same pane: ' + (opt2 === opt) + ')');
  // S4: slow passcode check
  await page.evaluate(() => App.closeModal('staff-modal'));
  await sleep(400);
  await page.click('#join-staff');
  await sleep(600);
  await setMode(page, 'slow');
  await unlock();
  await sleep(16000);
  const dis = await page.evaluate(() => { const b = document.querySelector('#staff-body [data-action="gate-go"]'); return b ? b.disabled : null; });
  const m = await txt(page, '#sf-msg');
  T.check('S4', dis === false && m === 'Still checking. Click Unlock to try again.', 'slow passcode check hands Unlock back at 16 s (disabled ' + dis + ', msg "' + m + '")');
  await setMode(page, 'ok');
  if (dis === false) await page.click('#staff-body [data-action="gate-go"]');
  await sleep(2500);
  const tabs = await vis(page, '#staff-body .staff-tabs');
  T.check('S4', dis === false && tabs, 'Unlock again opens the panel');
  T.check(old ? 'X' : 'S4', page.__errs.length === 0, 'no page errors (' + page.__errs.join(' | ').slice(0, 200) + ')');
  await ctx.close();
}

async function runAll(browser, old) {
  const T = newRun(old ? 'ctl' : 'now');
  await Promise.all([pupilLost(browser, old, T), pupilSlow(browser, old, T), pupilOpenSlow(browser, old, T), regressions(browser, old, T), staff(browser, old, T)]);
  return T.res;
}

(async () => {
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  let browser, bad = 0;
  try {
    await sleep(800);
    const { chromium } = require('./node_modules/playwright');
    browser = await chromium.launch({ headless: true });
    if (ONLY !== 'ctl') {
      console.log('NOW (this branch):');
      const r = await runAll(browser, false);
      const fails = Object.keys(r).filter(k => k !== 'X' && !r[k]);
      console.log(fails.length ? 'NOW FAILED: ' + fails.join(' ') : 'NOW: all ' + Object.keys(r).length + ' checks passed');
      if (fails.length) bad++;
    }
    if (ONLY !== 'now') {
      console.log('CONTROL (app.js + staff.js @ ' + CTL_REF + '):');
      const r = await runAll(browser, true);
      const stillPass = MUST_FAIL.filter(k => r[k] !== false);
      const regress = ['R1', 'R2'].filter(k => r[k] === false);
      console.log(stillPass.length ? 'CONTROL DID NOT FAIL: ' + stillPass.join(' ') : 'CONTROL: failed all of ' + MUST_FAIL.join(' ') + ' as it must');
      if (regress.length) console.log('CONTROL regression checks failed (gate harness fault): ' + regress.join(' '));
      if (stillPass.length || regress.length) bad++;
    }
  } catch (e) { console.error('ERR', e && e.stack || e); bad++; }
  finally { if (browser) await browser.close(); srv.kill(); }
  console.log(bad ? 'GATE FAILED' : 'GATE PASSED');
  process.exit(bad ? 1 : 0);
})();
