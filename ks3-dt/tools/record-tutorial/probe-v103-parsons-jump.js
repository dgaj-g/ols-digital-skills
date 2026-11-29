/* probe: z/aa from the 29 Nov live walk (J1 L4 exit Part 2 at a school PC, 1366x540 frame).
   Real mouse clicks at the place the block was a moment before: does the next click land on the block she aimed at,
   does the page jump, and does ONE click on Continue after the check move her on? */
const puppeteer = require('puppeteer'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8866, H = +(process.env.H || 540);
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  for (const [lesson, part] of [['j1-04', 'exitp'], ['j1-05', 'exitp'], ['j1-02', 'exitp'], ['j1-03', 'exitp']]) {
    const page = await browser.newPage(); await page.setViewport({ width: 1366, height: H });
    await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-8A&as=anya`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
    await sleep(600);
    await page.evaluate((id) => { const past = Date.now() - 3 * 864e5; App.state.locks = {}; App.state.me.L = {}; (App.state.man.lessons || []).forEach(l => { App.state.locks[String(l.num)] = { u: past, on: 1 }; }); App.state.absence = []; App.openLesson(id, {}); }, lesson);
    await page.waitForFunction((p) => App.state.chunks && App.state.chunks.some(c => c.id === p), { timeout: 20000 }, part);
    await sleep(1800);
    await page.evaluate((p) => { const i = App.state.chunks.findIndex(c => c.id === p); App.state.chunkIdx = i - 1; App.nextChunk(); }, part);
    await sleep(1200);
    if (!(await page.$('.parsons-card .pt-list .parsons-block'))) await page.evaluate(() => { const b = [...document.querySelectorAll('#player .primary-btn')].find(x => x.offsetParent && !x.disabled); if (b) b.click(); });
    await page.waitForSelector('.parsons-card .pt-list .parsons-block', { timeout: 15000 }); await sleep(500);
    const out = [];
    for (let k = 0; k < 12; k++) {
      /* aim at the LAST tray block (lowest on screen), scrolled into view as she would scroll to it */
      const aim = await page.evaluate(() => { const bs = [...document.querySelectorAll('.parsons-card .pt-list .parsons-block')]; if (!bs.length) return null; const b = bs[bs.length - 1]; b.scrollIntoView({ block: 'end' }); const r = b.getBoundingClientRect(); return { t: b.textContent, x: r.left + r.width / 2, y: r.top + r.height / 2, sy: scrollY, n: bs.length }; });
      if (!aim) break;
      await page.mouse.click(aim.x, aim.y); await sleep(250);
      const after = await page.evaluate(() => ({ sy: scrollY, placed: [...document.querySelectorAll('.parsons-card .pp-list .parsons-block')].map(b => b.textContent) }));
      out.push({ k, got: after.placed.indexOf(aim.t) !== -1, jump: Math.round(after.sy - aim.sy) });
      /* the next aim uses the OLD spot of the next block: does a block still sit under the cursor? */
      const under = await page.evaluate((x, y) => { const e = document.elementFromPoint(x, y); const b = e && e.closest('.parsons-block'); return b ? (b.closest('.pt-list') ? 'tray' : 'prog') : (e ? e.className : 'none'); }, aim.x, aim.y);
      out[out.length - 1].under = under;
    }
    console.log(lesson, part, H, JSON.stringify(out));
    await page.evaluate(() => document.querySelector('.parsons-check').scrollIntoView({ block: 'end' }));
    const ck = await page.evaluate(() => { const r = document.querySelector('.parsons-check').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await page.mouse.click(ck.x, ck.y); await sleep(1500);
    const idx0 = await page.evaluate(() => App.state.chunkIdx);
    const cont = await page.evaluate(() => { const b = document.querySelector('.q-feedback:not([hidden]) .primary-btn'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, sy: scrollY, vis: r.top >= 0 && r.bottom <= innerHeight, job: (document.querySelector('.job-line, #jobLine, .job-text') || {}).textContent }; });
    if (!cont) { console.log(lesson, 'no Continue'); await page.close(); continue; }
    await page.mouse.move(cont.x, cont.y); await sleep(200);
    const pre = await page.evaluate(() => scrollY);
    await page.mouse.click(cont.x, cont.y); await sleep(1200);
    const idx1 = await page.evaluate(() => App.state.chunkIdx), sy1 = await page.evaluate(() => scrollY);
    console.log(lesson, 'continue', JSON.stringify({ visible: cont.vis, syAtCheck: cont.sy, syBeforeClick: pre, syAfter: sy1, advanced: idx1 !== idx0 }));
    await page.close();
  }
  await browser.close(); srv.kill();
})();
