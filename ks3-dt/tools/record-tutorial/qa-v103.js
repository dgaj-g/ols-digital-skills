/* qa-v103 — what the 29 Nov live walks of J1 L3, L4, L5 and the side quest found, on V102, at a school PC
   (1366x681 window, 540px lesson frame):
     - J1 L4 board: the job line said "Find and fix the bugs…" on every board screen, and Show me rang Job 05
       when Evidence Intake came first;
     - J1 L5 studio: the contracts desk, a contract card and the kit desk kept one job line; Show me rang the
       kit link even after she had it; the contract card's way back said "Back to the desk";
     - the Drive checks (J1 L2 bank, L3 rig, L5 ship): after two failed tries the job line still listed the
       steps she had already done, and once the file was found it still said to check;
     - side quest inspection: on a pass the job line still said "Let the website check";
     - build-it puzzles and exit checks: Show me still said "1. Click Ready." after Ready had gone;
     - J1 L4 build-it: each block she clicked left the Blocks panel, the panel shrank, and her next click
       landed on what slid up under the mouse (the Python lines tray in J2/J3 works the same way);
     - the side quest film: Escape did nothing, and Back to the step sat below the fold;
     - the hub kept the old XP and "Ready" after saved work was sent, until a second reload.
   At 1366x540, as a pupil:
     A  J1 L4 board start: the job line is boardIntake's, and Show me rings Evidence Intake.
     B  J1 L5 sign: the contracts desk, then a contract card, each say their own job line; the way back
        reads "Back to the contracts".
     C  J1 L5 build: the kit desk says its own job line; Show me rings the kit link, then (once clicked)
        the tick box.
     D  J1 L2 bank: two failed tries say failStage's job line and the lesson's own no-folder words;
        a found file says foundStage's job line.
     E  side quest inspection: a pass says passJob.
     F  build-it puzzle (J1 L5) and exit check (J1 L5): after Ready, Show me starts at step 2.
     G  J1 L4 build-it: the Blocks panel keeps its height as blocks leave it.
     H  J2 L4 Python lines: the lines tray keeps its height as lines leave it.
     I  side quest film: Back to the step is on screen, and Escape closes the film.
     J  hub: when the last queued write lands with the hub on screen, the state is fetched again.
   CONTROL=1 serves origin/main's engines.js + app.js + style.css: it must fail.
   Run: NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v103.js [--port=8868] */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..'), PORT = +arg('port', process.env.KS3DT_OWN_PORT || 8868), CONTROL = process.env.CONTROL === '1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let PASS = 0; const FAILS = [];
const check = (ok, msg) => { if (ok) { PASS++; console.log('  PASS  ' + msg); } else { FAILS.push(msg); console.log('  FAIL  ' + msg); } };
const old = f => execFileSync('git', ['show', 'origin/main:ks3-dt/' + f], { cwd: ROOT, maxBuffer: 1 << 27 });
const OLD = CONTROL ? { 'engines.js': old('platform/engines.js'), 'app.js': old('platform/app.js'), 'style.css': old('platform/style.css') } : null;
const lesson = (y, id) => JSON.parse(fs.readFileSync(path.join(ROOT, `ks3-dt/content/${y}/lessons/${id}.json`), 'utf8'));
const cfgOf = (L, id) => L.chunks.find(c => c.id === id).config;
const L2 = lesson('j1', 'j1-02'), L4 = lesson('j1', 'j1-04'), L5 = lesson('j1', 'j1-05'), SQ = lesson('j1', 'j1-sq1');

async function freshPage(browser, cls, who) {
  const cx = await browser.createBrowserContext();
  const page = await cx.newPage(); await page.setViewport({ width: 1366, height: 540 });
  page.on('close', () => cx.close().catch(() => {}));
  page._errs = []; page.on('pageerror', e => page._errs.push(e.message));
  if (CONTROL) {
    await page.setRequestInterception(true);
    page.on('request', q => {
      const m = q.url().match(/\/platform\/(engines\.js|app\.js|style\.css)(\?|$)/);
      return m ? q.respond({ status: 200, contentType: m[1].endsWith('.css') ? 'text/css' : 'text/javascript', body: OLD[m[1]] }) : q.continue();
    });
  }
  /* file links would start a download: keep the click, drop the navigation */
  await page.evaluateOnNewDocument(() => {
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[download], a.step-link')) e.preventDefault(); }, true);
  });
  await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=${cls || 'Demo-8A'}&as=${who || 'anya'}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
  await sleep(600);
  return page;
}
async function openAt(page, id, part, before) {
  await page.evaluate((id) => {
    const past = Date.now() - 3 * 864e5; App.state.locks = {}; App.state.me.L = {};
    (App.state.man.lessons || []).forEach(l => { App.state.locks[String(l.num)] = { u: past, on: 1 }; });
    App.state.absence = [];
    App.openLesson(id, {});
  }, id);
  await page.waitForFunction((p) => App.state.chunks && App.state.chunks.some(c => c.id === p), { timeout: 20000 }, part);
  await sleep(1800);
  if (before) await page.evaluate(before);
  await page.evaluate((p) => { const i = App.state.chunks.findIndex(c => c.id === p); App.state.chunkIdx = i - 1; App.nextChunk(); }, part);
  await sleep(1200);
}
/* press the card's own way in (intro card, Ready, Open my studio) until `sel` is on screen */
async function enter(page, sel, tries) {
  for (let k = 0; k < (tries || 3); k++) {
    if (await page.$(sel)) return true;
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('#chunk-host .primary-btn')].find(x => x.offsetParent && !x.disabled);
      if (b) b.click();
    });
    await sleep(900);
  }
  return !!(await page.$(sel));
}
const words = page => page.evaluate(() => ({
  job: (document.getElementById('job-text') || {}).textContent || '',
  steps: [...document.querySelectorAll('#showme-steps li')].map(l => l.textContent)
}));
/* open Show me, report whether every ring matches `want` (and how many there are), close it again */
async function rings(page, want) {
  await page.click('#job-help'); await sleep(700);
  const r = await page.evaluate((w) => {
    const rs = [...document.querySelectorAll('.sm-ring')];
    return { n: rs.length, ok: rs.length > 0 && rs.every(e => e.matches(w)), cls: rs.map(e => e.className).slice(0, 3) };
  }, want);
  await page.click('#job-help'); await sleep(300);
  return r;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const noErrs = (page, tag) => check(page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);

async function board(browser) {
  const tag = 'A J1 L4 board';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'j1-04', 'board');
    await enter(page, '.case-tool[data-view="intake"]');
    const sj = cfgOf(L4, 'board').stageJobs.boardIntake;
    const w = await words(page);
    check(w.job === sj.job, `${tag}: the board's first job line is "${w.job}"`);
    check(same(w.steps, sj.showMe), `${tag}: its Show me steps ${JSON.stringify(w.steps)}`);
    const r = await rings(page, '.case-tool[data-view="intake"]');
    check(r.ok, `${tag}: Show me rings Evidence Intake ${JSON.stringify(r.cls)}`);
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function sign(browser) {
  const tag = 'B J1 L5 sign';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'j1-05', 'sign');
    await enter(page, '.std-contract');
    const sj = cfgOf(L5, 'sign').stageJobs;
    let w = await words(page);
    check(w.job === sj.contracts.job, `${tag}: the contracts desk says "${w.job}"`);
    await sleep(500);
    await page.click('.std-contract'); await sleep(900);
    w = await words(page);
    check(w.job === sj.contract.job, `${tag}: a contract card says "${w.job}"`);
    check(same(w.steps, sj.contract.showMe), `${tag}: the contract card's Show me steps ${JSON.stringify(w.steps)}`);
    const back = await page.$eval('.std-back', b => b.textContent.trim()).catch(() => '');
    check(/Back to the contracts/.test(back), `${tag}: the way back reads "${back}"`);
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function build(browser) {
  const tag = 'C J1 L5 build';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'j1-05', 'build');
    for (let k = 0; k < 3 && !(await page.$('.std-tool a[download]')); k++) {
      if (await page.$('.std-fallback-pick')) { await sleep(500); await page.click('.std-fallback-pick'); await sleep(900); }
      else await enter(page, '.std-tool a[download], .std-fallback-pick', 1);
    }
    const kit = cfgOf(L5, 'build').stageJobs.kit;
    const w = await words(page);
    check(w.job === kit.job, `${tag}: the kit desk says "${w.job}"`);
    check(same(w.steps, kit.showMe), `${tag}: the kit desk's Show me steps ${JSON.stringify(w.steps)}`);
    let r = await rings(page, '.std-tool a[download]');
    check(r.ok, `${tag}: Show me rings the kit link first ${JSON.stringify(r.cls)}`);
    await page.click('.std-tool a[download]'); await sleep(900);
    r = await rings(page, '.std-kit-confirm');
    check(r.ok, `${tag}: once she has the kit, Show me rings the tick box ${JSON.stringify(r.cls)}`);
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function bank(browser, found) {
  const tag = found ? 'D J1 L2 bank (found)' : 'D J1 L2 bank (no folder, twice)';
  const page = await freshPage(browser);
  try {
    await page.evaluate(() => {});
    await openAt(page, 'j1-02', 'bank', new Function(`
      const orig = App.call;
      App.call = function (a) {
        if (a === 'artifactCheck') return Promise.resolve(${found
          ? "{ ok: true, found: true, name: 'my-game.hex', ageMin: 2 }"
          : "{ ok: true, found: false, noFolder: true }"});
        if (a === 'saveEvent') return Promise.resolve({ ok: true });
        return orig.apply(App, arguments);
      };`));
    await enter(page, '.af-card .rung-actions .primary-btn');
    const cfg = cfgOf(L2, 'bank');
    for (let t = 0; t < (found ? 1 : 2); t++) {
      await page.waitForSelector('.af-card .rung-actions .primary-btn:not([disabled])', { visible: true, timeout: 10000 });
      await sleep(400);
      await page.click('.af-card .rung-actions .primary-btn');
      await sleep(900);
    }
    const w = await words(page);
    if (found) {
      check(w.job === cfg.foundStage.job, `${tag}: the job line says "${w.job}"`);
    } else {
      const miss = await page.$eval('.af-card .dc-row.miss', e => e.textContent).catch(() => '');
      check(miss.indexOf(cfg.noFolderText) !== -1, `${tag}: the card shows the lesson's no-folder words ("${miss.slice(0, 60)}…")`);
      check(w.job === cfg.failStage.job, `${tag}: after two tries the job line says "${w.job}"`);
      check(same(w.steps, cfg.failStage.showMe), `${tag}: and Show me names the way out ${JSON.stringify(w.steps)}`);
    }
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function inspectPass(browser) {
  const tag = 'E side quest inspection';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'j1-sq1', 'sq-inspect', () => {
      const orig = App.call;
      App.call = function (a) {
        if (a === 'driveCheck') return Promise.resolve({ ok: true, school: true, dtwork: true });
        return orig.apply(App, arguments);
      };
    });
    await enter(page, '.dc-card', 3);
    const cfg = cfgOf(SQ, 'sq-inspect');
    const w = await words(page);
    check(w.job === cfg.passJob, `${tag}: on a pass the job line says "${w.job}"`);
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function later(browser) {
  for (const [part, sel, tag] of [['exitp', '.parsons-card .pt-list .parsons-block', 'F J1 L5 build-it puzzle'],
                                   ['exit', '.q-card, .ec-q, .exit-q, .q-options button', 'F J1 L5 exit check']]) {
    const page = await freshPage(browser);
    try {
      await openAt(page, 'j1-05', part);
      const cfg = cfgOf(L5, part);
      await enter(page, sel, 2);
      await sleep(400);
      const w = await words(page);
      check(same(w.steps, cfg.showMe.slice(1)), `${tag}: after Ready, Show me starts at step 2 ${JSON.stringify(w.steps)}`);
      noErrs(page, tag);
    } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
    await page.close();
  }
}

/* click the last item in a tray three times; the tray must not get shorter */
async function trayHold(page, tag, zoneSel, itemSel) {
  const h0 = await page.$eval(zoneSel, z => z.getBoundingClientRect().height);
  const hs = [];
  for (let k = 0; k < 3; k++) {
    const ok = await page.evaluate((s) => { const bs = [...document.querySelectorAll(s)]; if (!bs.length) return false; bs[bs.length - 1].click(); return true; }, itemSel);
    if (!ok) break;
    await sleep(350);
    hs.push(Math.round(await page.$eval(zoneSel, z => z.getBoundingClientRect().height)));
  }
  check(hs.length === 3 && hs.every(h => h >= Math.round(h0) - 1),
    `${tag}: the tray keeps its height as items leave it (${Math.round(h0)}px, then ${hs.join(', ')})`);
}

async function parsonsHold(browser) {
  const tag = 'G J1 L4 build-it';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'j1-04', 'exitp');
    await enter(page, '.parsons-card .pt-list .parsons-block', 2);
    await sleep(500);
    await trayHold(page, tag, '.parsons-card .parsons-tray', '.parsons-card .pt-list .parsons-block');
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function pyHold(browser) {
  const tag = 'H J2 L4 Python lines';
  const page = await freshPage(browser, 'Demo-9A', 'aoife');
  try {
    await openAt(page, 'j2-04', 'training-3');
    await enter(page, '.pyt-list .in-tray', 4);
    await sleep(500);
    await trayHold(page, tag, '.pyrun-tray', '.pyt-list .in-tray');
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function film(browser) {
  const tag = 'I side quest film';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'j1-sq1', 'sq-drive');
    await enter(page, '.step-clip-btn', 2);
    await sleep(500);
    await page.click('.step-clip-btn'); await sleep(1200);
    const b = await page.evaluate(() => {
      const c = document.querySelector('.clip-close'); if (!c) return null;
      const r = c.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: innerHeight };
    });
    check(b && b.top >= 0 && b.bottom <= b.h, `${tag}: Back to the step is on screen ${JSON.stringify(b)}`);
    await page.keyboard.press('Escape'); await sleep(700);
    const open = await page.evaluate(() => !!document.querySelector('.clip-close'));
    check(!open, `${tag}: Escape closes the film`);
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function hubRedraw(browser) {
  const tag = 'J hub';
  const page = await freshPage(browser);
  try {
    const n = await page.evaluate(async () => {
      let calls = 0;
      const orig = App.call;
      App.call = function (a) { return a === 'qaV103Write' ? Promise.resolve({ ok: true }) : orig.apply(App, arguments); };
      App.refreshState = function () { calls++; return Promise.resolve(false); };
      App.enqueue('qaV103Write', {});
      await new Promise(r => setTimeout(r, 900));
      return calls;
    });
    check(n >= 1, `${tag}: the last queued write landing on the hub fetches the state again (${n} fetch)`);
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

(async () => {
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  try {
    await board(browser);
    await sign(browser);
    await build(browser);
    await bank(browser, false);
    await bank(browser, true);
    await inspectPass(browser);
    await later(browser);
    await parsonsHold(browser);
    await pyHold(browser);
    await film(browser);
    await hubRedraw(browser);
  } finally {
    await browser.close(); srv.kill();
  }
  console.log((CONTROL ? 'CONTROL ' : '') + 'qa-v103: ' + PASS + ' pass, ' + FAILS.length + ' fail');
  process.exit(FAILS.length ? 1 : 0);
})();
