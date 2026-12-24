/* qa-pair-pop-teardown.js  (V98, 28 Nov 2026 live paired walk)

   THE FAULT: Anya was released solo at J1 L6's door. The NO PARTNER card came up.
   She clicked "<- Mission Control", then Leave, then opened J1 L1. The NO PARTNER
   card was still on screen, floating over Lesson 1's first screen. The pair cards
   (partner / three / solo) are appended to document.body, so nothing that swapped
   the lesson out took them down.

   THE GATE (one preview pupil, the local FakeServer):
     1. A pair card that is up when she leaves the lesson is gone at the hub.
     2. It is still gone after she opens another lesson.
     3. A pair card that is up when another part mounts is gone.
     4. PairKit.stop() takes a pair card down.
   CONTROL: the same checks against the V97 engines.js + app.js (main @ e819a507, the
   time of writing, pinned below) must FAIL check 1, or the gate proves nothing.

   Usage: node qa-pair-pop-teardown.js            (starts its own static server)
          KS3DT_POP_PREFIX_REF=<ref> to move the control's pinned ref. */
const path = require('path');
const { spawn, execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..');
const PORT = +(process.env.KS3DT_OWN_PORT || 8133);
const BASE = 'http://localhost:' + PORT + '/ks3-dt/platform/index.html?class=Demo-8A&as=';
const PREFIX_REF = process.env.KS3DT_POP_PREFIX_REF || 'e819a507';
const sleep = ms => new Promise(r => setTimeout(r, ms));

let PASS = 0; const FAILS = [];
function check(c, m) { if (c) { PASS++; console.log('  PASS  ' + m); } else { FAILS.push(m); console.log('  FAIL  ' + m); } }
const gitShow = rel => execSync('git -C "' + ROOT + '" show ' + PREFIX_REF + ':' + rel, { maxBuffer: 40 * 1024 * 1024 }).toString('utf8');

async function run(ctx, label, old) {
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  if (old) {
    const eng = gitShow('ks3-dt/platform/engines.js'), app = gitShow('ks3-dt/platform/app.js');
    await page.route(/\/platform\/(engines|app)\.js(\?.*)?$/, r => r.fulfill({
      status: 200, contentType: 'application/javascript',
      body: /engines\.js/.test(r.request().url()) ? eng : app }));
  }
  await page.goto(BASE + 'anya', { waitUntil: 'domcontentloaded' });
  await sleep(2400);
  await page.evaluate(() => { const b = document.querySelector('.intro-skip, .intro-overlay button'); if (b) b.click(); });
  await sleep(800);

  const pop = () => page.evaluate(() => window.PairKit._statePop({
    kicker: 'NO PARTNER', title: 'There is nobody left to pair you with.',
    lines: ['You work on the patient on your own today.'], button: 'Continue' }, function () {}));
  const count = () => page.evaluate(() => document.querySelectorAll('.pair-pop').length);
  const openLesson = async id => { await page.evaluate(i => window.App.openLesson(i), id); await sleep(2500); };
  const leave = async () => {
    await page.evaluate(() => window.App.confirmLeaveLesson());
    await sleep(400);
    await page.evaluate(() => document.querySelector('#confirm-ok').click());
    await sleep(2500);
  };

  // 1 + 2: leave with the card up, then open another lesson
  await openLesson('j1-06');
  await pop(); await sleep(300);
  const up = await count();
  await leave();
  const atHub = await count();
  const hub = await page.evaluate(() => !document.querySelector('#hub').hidden);
  await openLesson('j1-01');
  const inL1 = await count();

  // 3: a card up when another part mounts
  await pop(); await sleep(300);
  await page.evaluate(() => window.App.nextChunk && window.App.nextChunk());
  await sleep(1200);
  const afterMount = await count();

  // 4: PairKit.stop
  await pop(); await sleep(300);
  await page.evaluate(() => window.PairKit.stop());
  const afterStop = await count();
  await page.close();
  return { up, atHub, hub, inL1, afterMount, afterStop, errs };
}

(async () => {
  console.log('qa-pair-pop-teardown (control ref ' + PREFIX_REF + ')');
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  let browser;
  try {
    const { chromium } = require('./node_modules/playwright');
    browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 681 } });

    console.log('\n== NOW (working tree) ==');
    const n = await run(ctx, 'now', false);
    check(n.up === 1, 'the NO PARTNER card is up in J1 L6 (' + n.up + ')');
    check(n.hub, 'Leave takes her to the hub');
    check(n.atHub === 0, 'LEFT WITH THE CARD UP: no pair card at the hub (' + n.atHub + ')');
    check(n.inL1 === 0, 'and none over J1 L1 when she opens it (' + n.inL1 + ')');
    check(n.afterMount === 0, 'a pair card up when the next part mounts is taken down (' + n.afterMount + ')');
    check(n.afterStop === 0, 'PairKit.stop() takes a pair card down (' + n.afterStop + ')');
    check(n.errs.length === 0, 'no page errors' + (n.errs.length ? ': ' + n.errs.slice(0, 2).join(' | ') : ''));

    const ctx2 = await browser.newContext({ viewport: { width: 1366, height: 681 } });
    console.log('\n== CONTROL (' + PREFIX_REF + ', V97) ==');
    const o = await run(ctx2, 'old', true);
    check(o.up === 1, 'CONTROL: the card comes up on V97 too (' + o.up + ')');
    check(o.atHub >= 1 && o.inL1 >= 1, 'CONTROL: on V97 the card follows her to the hub and over J1 L1 (' +
      o.atHub + ', ' + o.inL1 + ') - the fault the walk found');
  } catch (e) {
    check(false, 'harness threw: ' + e.message);
  } finally {
    if (browser) await browser.close();
    srv.kill();
  }
  console.log('\nCHECKS RUN: ' + (PASS + FAILS.length) + '   PASSED: ' + PASS + '   FAILED: ' + FAILS.length);
  if (FAILS.length) { FAILS.forEach(f => console.log('  FAILED: ' + f)); process.exit(1); }
  console.log('ALL PAIR-POP TEARDOWN CHECKS PASSED');
})();
