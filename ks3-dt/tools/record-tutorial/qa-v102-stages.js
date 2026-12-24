/* qa-v102-stages — the job line follows her through J1 L2, paired and on a catch-up (V102).
   29 Nov 2026 live walk of J1 L2 on V101, at a school PC (1366x681 window, 540px lesson frame):
     - the ladder kept one job line for the whole climb, so the act-out, each rung and the stretch all
       said "Do the four rung challenges with your partner" — on a catch-up too, with no partner there;
     - the stretch button said "We built it!" to a pupil catching up alone;
     - the pack-up's Stuck? Show me rang the tick box before she had the empty program to clear the board;
     - after "Check my program" the job line still said "Put four blocks in the order…";
     - every exit check's help said "Click Next" on screens that move on by themselves;
     - "Carry on without banking" sat still for seconds while it saved, so she pressed it again.
   For J1 L2 at 1366x540, as a pupil:
     A  paired ladder: the job line and Show me steps change at the act-out, each rung and the stretch;
        the stretch button reads the lesson's doneLabel; each new card's title sits clear of the job line.
     B  catch-up ladder: the same, with the solo words (soloJob, soloShowMe, soloConfirm, soloDoneLabel).
     C  pack-up: each step has its own job line; Show me rings the file link first, then the tick box.
     D  content: no exit check's Show me tells her to click Next or Finish.
     E  build-it question: after the check, the job line says what to do now (after.job, after.showMe).
     F  bank: the skip shows "Saving…" while it saves.
   CONTROL=1 serves origin/main's engines.js + app.js (and reads origin/main's content for D): it must fail.
   Run: NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v102-stages.js [--port=8867] */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..'), PORT = +arg('port', process.env.KS3DT_OWN_PORT || 8867), CONTROL = process.env.CONTROL === '1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let PASS = 0; const FAILS = [];
const check = (ok, msg) => { if (ok) { PASS++; console.log('  PASS  ' + msg); } else { FAILS.push(msg); console.log('  FAIL  ' + msg); } };
const old = f => execFileSync('git', ['show', 'origin/main:ks3-dt/' + f], { cwd: ROOT, maxBuffer: 1 << 27 });
const OLD = CONTROL ? { 'engines.js': old('platform/engines.js'), 'app.js': old('platform/app.js') } : null;
const L2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'ks3-dt/content/j1/lessons/j1-02.json'), 'utf8'));
const cfgOf = id => L2.chunks.find(c => c.id === id).config;
const LAD = cfgOf('ladder'), PK = cfgOf('packup'), EXP = cfgOf('exitp');

async function freshPage(browser) {
  /* a fresh browser context each time, so no ladder draft carries over from the walk before */
  const cx = await browser.createBrowserContext();
  const page = await cx.newPage(); await page.setViewport({ width: 1366, height: 540 });
  page.on('close', () => cx.close().catch(() => {}));
  page._errs = []; page.on('pageerror', e => page._errs.push(e.message));
  if (CONTROL) {
    await page.setRequestInterception(true);
    page.on('request', q => {
      const m = q.url().match(/\/platform\/(engines\.js|app\.js)(\?|$)/);
      return m ? q.respond({ status: 200, contentType: 'text/javascript', body: OLD[m[1]] }) : q.continue();
    });
  }
  /* the pack-up's file link would open a download tab: keep the click, drop the navigation */
  await page.evaluateOnNewDocument(() => {
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a.step-link')) e.preventDefault(); }, true);
  });
  await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-8A&as=anya`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
  await sleep(600);
  return page;
}
async function openAt(page, part, catchup, before) {
  await page.evaluate((catchup) => {
    const past = Date.now() - 3 * 864e5; App.state.locks = {}; App.state.me.L = {};
    (App.state.man.lessons || []).forEach(l => { App.state.locks[String(l.num)] = { u: past, on: 1 }; });
    App.state.absence = [];
    App.openLesson('j1-02', catchup ? { catchup: true } : {});
  }, catchup);
  await page.waitForFunction((p) => App.state.chunks && App.state.chunks.some(c => c.id === p), { timeout: 20000 }, part);
  await sleep(1800);
  if (before) await page.evaluate(before);
  await page.evaluate((p) => { const i = App.state.chunks.findIndex(c => c.id === p); App.state.chunkIdx = i - 1; App.nextChunk(); }, part);
  await sleep(1200);
}
const words = page => page.evaluate(() => ({
  job: (document.getElementById('job-text') || {}).textContent || '',
  steps: [...document.querySelectorAll('#showme-steps li')].map(l => l.textContent)
}));
/* the title of the card now showing sits below the sticky job line, not under it */
const titleClear = page => page.evaluate(() => {
  const c = [...document.querySelectorAll('#chunk-host .card')].pop();
  const h = c && (c.querySelector('.intro-kicker') || c.querySelector('h2'));
  const jw = document.getElementById('job-wrap');
  if (!h || !jw || jw.hidden) return { ok: true, d: 0 };
  const d = Math.round(h.getBoundingClientRect().top - jw.getBoundingClientRect().bottom);
  return { ok: d >= -2, d };
});
async function clickWhenArmed(page, sel) {
  await page.waitForSelector(sel, { visible: true, timeout: 15000 });
  await sleep(500);                       /* App.GHOST_MS: a press straight after a card lands is ignored */
  await page.click(sel);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function ladder(browser, solo) {
  const tag = solo ? 'B catch-up ladder' : 'A paired ladder';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'ladder', solo);
    let w = await words(page);
    check(w.job === (solo ? LAD.soloJob : LAD.job), `${tag}: ladder start says "${w.job}"`);
    await clickWhenArmed(page, '#chunk-host .card.intro-card button.primary-btn');
    await page.waitForSelector('.ladder-card .confirm-step', { visible: true, timeout: 10000 });
    await sleep(400);
    const up = LAD.stageJobs.unplugged;
    w = await words(page);
    check(w.job === (solo ? up.soloJob : up.job), `${tag}: act-out job line is "${w.job}"`);
    check(same(w.steps, solo ? up.soloShowMe : up.showMe), `${tag}: act-out Show me steps ${JSON.stringify(w.steps)}`);
    const lbl = await page.$eval('.ladder-card .confirm-step', b => b.textContent.trim());
    check(lbl === (solo ? LAD.unplugged.soloConfirm : LAD.unplugged.confirm), `${tag}: act-out tick box reads "${lbl}"`);
    await clickWhenArmed(page, '.ladder-card .confirm-step');
    const rg = LAD.stageJobs.rung;
    for (let r = 0; r < LAD.rungs.length; r++) {
      await page.waitForSelector('.ladder-card .rung-worked', { visible: true, timeout: 10000 });
      await sleep(400);
      w = await words(page);
      check(w.job === ((solo && rg.soloJob) || rg.job) && same(w.steps, (solo && rg.soloShowMe) || rg.showMe),
        `${tag}: rung ${r + 1} job line "${w.job}" with its own Show me steps`);
      const tc = await titleClear(page);
      check(tc.ok, `${tag}: rung ${r + 1} card title sits clear of the job line (${tc.d}px)`);
      await clickWhenArmed(page, '.ladder-card .rung-worked');
      await sleep(900);
    }
    await page.waitForSelector('.rung-actions .ghost-btn', { visible: true, timeout: 10000 });
    await sleep(400);
    const st = LAD.stageJobs.stretch;
    w = await words(page);
    check(w.job === ((solo && st.soloJob) || st.job), `${tag}: stretch job line "${w.job}"`);
    check(same(w.steps, (solo && st.soloShowMe) || st.showMe), `${tag}: stretch Show me steps ${JSON.stringify(w.steps)}`);
    const done = await page.$eval('.rung-actions .primary-btn', b => b.textContent.trim());
    const want = solo ? LAD.stretch.soloDoneLabel : LAD.stretch.doneLabel;
    check(done === want, `${tag}: stretch button reads "${done}" (wants "${want}")`);
    const tc = await titleClear(page);
    check(tc.ok, `${tag}: stretch card title sits clear of the job line (${tc.d}px)`);
    check(page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function packup(browser) {
  const tag = 'C pack-up';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'packup', false);
    if (!(await page.$('.step-action .confirm-step'))) await clickWhenArmed(page, '#chunk-host .card.intro-card button.primary-btn');
    await page.waitForSelector('.step-action .confirm-step', { visible: true, timeout: 10000 });
    await sleep(400);
    let w = await words(page);
    check(w.job === PK.steps[0].job && same(w.steps, PK.steps[0].showMe), `${tag}: step 1 job line "${w.job}" with its own steps`);
    await page.click('#job-help'); await sleep(700);
    let rung = await page.evaluate(() => [...document.querySelectorAll('.sm-ring')].map(e => e.className));
    check(rung.length && rung.every(c => /step-link/.test(c)), `${tag}: Show me rings the file link first ${JSON.stringify(rung)}`);
    await page.click('.step-link'); await sleep(1600);
    rung = await page.evaluate(() => [...document.querySelectorAll('.sm-ring')].map(e => e.className));
    check(rung.length && rung.every(c => /confirm-step/.test(c)), `${tag}: once she has the file, it rings the tick box ${JSON.stringify(rung)}`);
    await page.click('#job-help'); await sleep(300);
    await clickWhenArmed(page, '.step-action .confirm-step');
    await sleep(1200);
    await page.waitForSelector('.step-action .confirm-step', { visible: true, timeout: 10000 });
    w = await words(page);
    check(w.job === PK.steps[1].job && same(w.steps, PK.steps[1].showMe), `${tag}: step 2 job line "${w.job}" with its own steps`);
    check(page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

function exitHelp() {
  const tag = 'D exit help';
  const dir = path.join(ROOT, 'ks3-dt/content');
  let n = 0, bad = [];
  for (const y of ['j1', 'j2', 'j3']) {
    for (const f of fs.readdirSync(path.join(dir, y, 'lessons')).filter(f => /\.json$/.test(f))) {
      const rel = `content/${y}/lessons/${f}`;
      let d;
      try { d = JSON.parse(CONTROL ? old(rel).toString() : fs.readFileSync(path.join(ROOT, 'ks3-dt', rel), 'utf8')); } catch (e) { continue; }
      for (const c of d.chunks || []) {
        if (c.engine !== 'exitcheck') continue;
        n++;
        (c.config.showMe || []).forEach(s => { if (/\b(Next|Finish)\b/.test(s)) bad.push(f + ' ' + c.id + ': ' + s); });
      }
    }
  }
  check(n >= 19, `${tag}: ${n} exit checks read`);
  check(bad.length === 0, `${tag}: no exit check help tells her to click Next or Finish${bad.length ? ' — ' + bad.slice(0, 3).join(' | ') : ''}`);
}

async function afterCheck(browser) {
  const tag = 'E build-it question';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'exitp', false);
    if (!(await page.$('.parsons-card .pt-list .parsons-block'))) {
      await page.evaluate(() => { const b = [...document.querySelectorAll('#player .primary-btn')].find(x => x.offsetParent && !x.disabled); if (b) b.click(); });
    }
    await page.waitForSelector('.parsons-card .pt-list .parsons-block', { timeout: 15000 });
    await sleep(500);
    let w = await words(page);
    check(w.job === cfgOf('exitp').job, `${tag}: before the check, "${w.job}"`);
    for (let k = 0; k < 20; k++) { const b = await page.$('.parsons-card .pt-list .parsons-block'); if (!b) break; await b.click(); await sleep(150); }
    await page.click('.parsons-check'); await sleep(900);
    w = await words(page);
    check(w.job === EXP.after.job, `${tag}: after the check, "${w.job}"`);
    check(same(w.steps, EXP.after.showMe), `${tag}: after the check, Show me ${JSON.stringify(w.steps)}`);
    check(page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function bankSkip(browser) {
  const tag = 'F bank skip';
  const page = await freshPage(browser);
  try {
    /* the check cannot reach Drive twice, and the save takes four seconds, as on a slow school line */
    await openAt(page, 'bank', false, () => {
      const orig = App.call;
      App.call = function (a) {
        if (a === 'artifactCheck') return Promise.resolve({ ok: false, error: 'transport' });
        if (a === 'saveEvent') return new Promise(r => setTimeout(() => r({ ok: true }), 4000));
        return orig.apply(App, arguments);
      };
    });
    if (!(await page.$('.af-card .rung-actions .primary-btn'))) await clickWhenArmed(page, '#chunk-host .card.intro-card button.primary-btn');
    for (let t = 0; t < 2; t++) {
      await page.waitForSelector('.af-card .rung-actions .primary-btn:not([disabled])', { visible: true, timeout: 10000 });
      await sleep(300);
      await page.click('.af-card .rung-actions .primary-btn');
      await sleep(700);
    }
    await page.waitForSelector('.af-card .rung-actions .ghost-btn', { visible: true, timeout: 10000 });
    const note = await page.$eval('.af-skip-note', e => e.textContent);
    check(note === cfgOf('bank').skipText, `${tag}: the way-out line is the lesson's own ("${note.slice(0, 50)}…")`);
    await page.click('.af-card .rung-actions .ghost-btn');
    await sleep(400);
    const busy = await page.evaluate(() => { const l = document.querySelector('#chunk-host .panel-loading'); return l && l.offsetParent ? l.textContent.trim() : ''; });
    check(/Saving/.test(busy), `${tag}: while it saves, the card shows "${busy || '(nothing — the button just sits there)'}"`);
    check(page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

(async () => {
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  try {
    await ladder(browser, false);
    await ladder(browser, true);
    await packup(browser);
    exitHelp();
    await afterCheck(browser);
    await bankSkip(browser);
  } finally {
    await browser.close(); srv.kill();
  }
  console.log((CONTROL ? 'CONTROL ' : '') + 'qa-v102-stages: ' + PASS + ' pass, ' + FAILS.length + ' fail');
  process.exit(FAILS.length ? 1 : 0);
})();
