/* qa-v106-code-questions — 30 Nov 2026 live walk, F-J3L4-12.
   J3 L4's end question 4 shows ten lines of code (dash() and five calls). On a school PC
   (1366 x 737) the answers started at 672 and ended at 866, below the window, and once she
   scrolled the sticky job bar covered "4 of 5" and the def line. Long code (5+ lines) now
   sits beside the question on a wide screen.
   Checks, on the local platform as a demo pupil:
     - end questions 1, 3 and 4 (5, 6 and 10 lines of code) at 1366 x 737: every answer is inside
       the window, "n of 5" is below the job bar, and the code box is fully on screen;
     - the same question 4 at 820 x 900 (narrow): code stacks above the question, no sideways scroll;
     - F-J3L4-3: the Rescue's left caption clears Pause the story in the 1366 x 596 story frame.
   CONTROL: ROOT=<a checkout of origin/main> must FAIL the 737 checks on question 4. */
const puppeteer = require('puppeteer'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.resolve(process.env.ROOT || path.join(__dirname, '../../..'));
const PORT = +(process.env.PORT || 8868);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('  PASS ', m); } else { fail++; console.log('  FAIL ', m, d === undefined ? '' : JSON.stringify(d)); } };

async function toQuestion(browser, W, H, QN) {
  const page = await browser.newPage(); await page.setViewport({ width: W, height: H });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-10A&as=orla`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
  await sleep(600);
  await page.evaluate(() => { const past = Date.now() - 3 * 864e5; App.state.locks = {}; App.state.me.L = {};
    (App.state.man.lessons || []).forEach(l => { App.state.locks[String(l.num)] = { u: past, on: 1 }; }); App.state.absence = []; App.openLesson('j3-04', {}); });
  await page.waitForFunction(() => App.state.chunks && App.state.chunks.length, { timeout: 20000 });
  await sleep(1500);
  await page.evaluate(() => { const i = App.state.chunks.findIndex(c => c.engine === 'exitcheck'); App.state.chunkIdx = i - 1; App.nextChunk(); });
  await sleep(2500);
  const prog = () => page.evaluate(() => { const r = document.querySelector('#player .runner-progress'); return r ? +r.textContent.trim().split(' ')[0] : 0; });
  for (let k = 0; k < 40 && (await prog()) < QN; k++) {
    await page.evaluate(() => { const o = [...document.querySelectorAll('#player .q-opt')].find(x => x.offsetParent && !x.disabled); if (o) { o.click(); return; }
      const b = [...document.querySelectorAll('#player button.primary-btn')].find(x => x.offsetParent && !x.disabled && !/back to the story/i.test(x.textContent)); if (b) b.click(); });
    await sleep(700);
  }
  await sleep(600);
  const m = await page.evaluate(() => {
    const r = e => e ? e.getBoundingClientRect() : null;
    const opts = [...document.querySelectorAll('#player .q-opt')].filter(x => x.offsetParent);
    const job = document.querySelector('.job-wrap'), pre = document.querySelector('#player .q-pre'), pg = document.querySelector('#player .runner-progress');
    return { q: pg && pg.textContent.trim(), vh: innerHeight, n: opts.length,
      lastOpt: opts.length ? r(opts[opts.length - 1]).bottom : null, jobBottom: job ? r(job).bottom : 0, progTop: pg ? r(pg).top : null,
      preTop: pre ? r(pre).top : null, preBottom: pre ? r(pre).bottom : null, preLeft: pre ? r(pre).left : null, stemTop: r(document.querySelector('#player .q-stem')).top,
      sideways: document.scrollingElement.scrollWidth > innerWidth + 1 };
  });
  m.errs = errs; await page.close(); return m;
}

(async () => {
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  try {
    for (const QN of [1, 3, 4]) {
      const m = await toQuestion(browser, 1366, 737, QN);
      console.log(`question ${QN} at 1366x737`);
      ok(m.q === QN + ' of 5', `reached ${QN} of 5`, m.q);
      ok(m.n === 3 && m.lastOpt <= m.vh, `all 3 answers inside the window (last ends ${Math.round(m.lastOpt)} of ${m.vh})`, m);
      ok(m.progTop >= m.jobBottom, `"${QN} of 5" sits below the job bar`, m);
      ok(m.preTop >= m.jobBottom && m.preBottom <= m.vh, 'the whole code box is on screen', m);
      ok(m.errs.length === 0, 'no page errors', m.errs);
    }
    const n = await toQuestion(browser, 820, 900, 4);
    console.log('question 4 at 820x900 (narrow)');
    ok(n.q === '4 of 5', 'reached 4 of 5', n.q);
    ok(n.preBottom <= n.stemTop, 'code stacks above the question', n);
    ok(!n.sideways, 'no sideways scroll', n);
    /* F-J3L4-3: the Rescue's left caption ("The ladder is 8 rungs too short…") sat on Pause the story
       in the 596-high frame a 737 school PC gives the story. */
    const rp = await browser.newPage(); await rp.setViewport({ width: 1366, height: 596 });
    await rp.goto(`http://localhost:${PORT}/ks3-dt/platform/assets/rescue/hour.html?mute&speed=3&hspeed=3`, { waitUntil: 'load' });
    await sleep(1500);
    await rp.evaluate(() => { const a = document.querySelector('#answer'); if (a) a.click(); });
    let cap = null;
    for (let i = 0; i < 60 && !cap; i++) {
      await sleep(500);
      cap = await rp.evaluate(() => { const c = document.querySelector('#cap'), p = document.querySelector('#hpause');
        if (!c.classList.contains('left') || +getComputedStyle(c).opacity < 0.5) return null;
        const a = c.getBoundingClientRect(), b = p.getBoundingClientRect();
        return { capBottom: a.bottom, capLeft: a.left, pauseTop: b.top, pauseRight: b.right, text: c.textContent.slice(0, 30) }; });
    }
    console.log('Rescue intro at 1366x596 (the story frame on a 737 school PC)');
    ok(!!cap, 'the left caption appeared', cap);
    ok(cap && (cap.capBottom <= cap.pauseTop - 8 || cap.capLeft >= cap.pauseRight + 8), 'the caption clears Pause the story', cap);
    await rp.close();
  } finally { await browser.close(); srv.kill(); }
  console.log(`qa-v106-code-questions: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
