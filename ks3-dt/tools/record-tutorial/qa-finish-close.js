#!/usr/bin/env node
/* qa-finish-close.js - A FINISH IS NEVER LOST (V137, 28 Dec 2026).
   submitExit waits up to 5 seconds before it sends, so a class does not send at once. A pupil who clicked
   Finish and closed the page inside those seconds lost her finish, her three ratings and her comment, and a lesson
   that ends inside its own page never sends them twice. Held here, on J1 Lesson 8 with the dev server:
     A  Finish, page left at once, opened again: finished, ratings and comment on her record
     B  the same with every send cut off before she leaves (a crash, no internet): it still arrives when she is back
     C  she stays: it is sent once, the kept copy is cleared, and the chip says Saving until the server has it
     D  leaving the page sends it there and then
     E  the lesson was withdrawn before she came back: her next save still goes, and the finish is kept, then lands
        once the lesson is open again
   CONTROL: B with the kept copy deleted must NOT be recorded.
     export NODE_PATH=$(npm root -g); node ks3-dt/tools/record-tutorial/qa-finish-close.js [--base http://localhost:8147] */
'use strict';
const puppeteer = require('puppeteer');
const args = process.argv.slice(2), at = args.indexOf('--base');
const BASE = at >= 0 ? args[at + 1] : process.env.KS3DT_SERVER || 'http://localhost:8147';
const CLS = 'Demo-8A', KEY = CLS + ':cara.devlin@demo', URL = BASE + '/ks3-dt/platform/index.html?class=' + CLS + '&as=cara';
const SAY = 'I need help with "sliders" & that', sleep = ms => new Promise(r => setTimeout(r, ms));
let n = 0; const FAILS = [];
const must = (ok, what) => { n++; console.log((ok ? '  PASS ' : '  FAIL ') + what); if (!ok) FAILS.push(what); };

async function open(page) {
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('.tile') && window.App && App.state.me, { timeout: 30000 });
  await sleep(1200);
}
const stored = page => page.evaluate(k => ((JSON.parse(localStorage.getItem('ks3dt-dev')).pupils[k] || {}).L || {})['8'] || null, KEY);
const kept = page => page.evaluate(() => Object.keys(localStorage).filter(k => /^ks3dt-finish:/.test(k)).length);
/* a new pupil in Lesson 8, with every wait at its longest (Math.random is only pinned for the finish) */
async function inLesson(browser) {
  const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
  await page.setViewport({ width: 1366, height: 627 });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(k => { const d = JSON.parse(localStorage.getItem('ks3dt-dev') || 'null'); return d && d.pupils && d.pupils[k]; }, { timeout: 30000 }, KEY);
  await page.evaluate((k, cls) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000), r = db.pupils[k];
    db.locks = db.locks || {}; db.locks[cls] = {}; r.L = {};
    for (let i = 1; i <= 8; i++) db.locks[cls][i] = { u: now, on: 1 };
    for (let i = 1; i <= 7; i++) r.L[i] = [2, 10, 'x', '1', '222|1', 100 + i, 10, 0, '', 0, 0];
    localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  }, KEY, CLS);
  await open(page);
  await page.evaluate(() => { const b = document.querySelector('.intro-skip'); if (b) b.click(); });
  await sleep(500);
  await page.evaluate(() => Array.from(document.querySelectorAll('.tile')).find(t => /Pixel Factory/i.test(t.textContent)).click());
  for (let i = 0; i < 60 && !await page.$('#chunk-host iframe.see-frame'); i++) {   // the lesson's own opening, or the platform's Do-Now first: straight to the hour
    await sleep(500);
    await page.evaluate(() => { const s = App.state; if (s.chunks && s.chunks[s.chunkIdx] && s.chunks[s.chunkIdx].engine !== 'hour' && !s.advancing) App.nextChunk(); });
  }
  const fr = await (await page.waitForSelector('#chunk-host iframe.see-frame', { timeout: 20000 })).contentFrame();
  await fr.waitForFunction(() => window.App && App.info && window.Shell, { timeout: 20000 });
  await page.evaluate(() => { window._calls = 0; const real = App.call; App.call = function (a) { if (a === 'submitExit') { window._calls++; if (window._cut) return new Promise(function () {}); } return real.apply(App, arguments); }; Math.random = () => 0.9; });
  return { ctx, page, fr };
}
const finish = o => o.fr.evaluate(say => { st.scr = 'e-felt'; st.eq = { i: 4, pick: 0, right: 5, done: 1, ans: [0, 1, 0, 0, 0] }; st.felt = [0, 1, 2, 1]; st.say = say; Shell.render(); const b = Array.from(document.querySelectorAll('#stage button')).find(x => x.dataset.act === 'go'); b.click(); }, SAY);
const right = r => !!r && r[0] === 2 && /^012\|e1$/.test(r[4]) && r[8] === SAY;

(async () => {
  const browser = await puppeteer.launch({ headless: 'shell' });
  const part = async (name, fn) => { let o; try { o = await inLesson(browser); await fn(o); } catch (e) { must(false, name + ' stopped: ' + e.message.split('\n')[0]); } if (o) await o.ctx.close(); };
  await Promise.all([
    part('A', async o => { await finish(o); await sleep(300); await open(o.page); await sleep(2500); const r = await stored(o.page); must(right(r), 'A finished, then left at once: her finish, ratings and comment are saved ' + JSON.stringify(r)); must(await kept(o.page) === 0, 'A the kept copy is cleared'); }),
    part('B', async o => { await o.page.evaluate(() => { window._cut = 1; }); await finish(o); await sleep(300); must(!right(await stored(o.page)), 'B nothing has been sent yet'); await open(o.page); await sleep(2500); must(right(await stored(o.page)), 'B every send cut off: saved when she is back'); }),
    part('control', async o => { await o.page.evaluate(() => { window._cut = 1; }); await finish(o); await sleep(300); await o.page.evaluate(() => Object.keys(localStorage).filter(k => /^ks3dt-finish:/.test(k)).forEach(k => localStorage.removeItem(k))); await open(o.page); await sleep(2500); must(!right(await stored(o.page)), 'CONTROL (must not be saved): the kept copy deleted'); }),
    part('C', async o => { await finish(o); await sleep(3000); const chip = await o.page.evaluate(() => document.querySelector('#save-chip').textContent); must(!/Saved/.test(chip), 'C while it waits the chip does not say Saved ("' + chip.trim() + '")'); await o.page.waitForFunction(() => App.state.lessonFiled, { timeout: 12000 }); await sleep(600); must(right(await stored(o.page)) && await o.page.evaluate(() => window._calls) === 1, 'C she stays: sent once and saved'); must(await kept(o.page) === 0 && /Saved/.test(await o.page.evaluate(() => document.querySelector('#save-chip').textContent)), 'C then the kept copy is cleared and the chip says Saved'); }),
    part('D', async o => { await finish(o); await sleep(300); await o.page.evaluate(() => window.dispatchEvent(new Event('pagehide'))); must(await o.page.evaluate(() => window._calls) === 1, 'D leaving the page sends it there and then'); }),
    part('E', async o => {
      const lock = on => o.page.evaluate((c, v) => { const d = JSON.parse(localStorage.getItem('ks3dt-dev')); if (v) d.locks[c][8] = { u: 1, on: 1 }; else delete d.locks[c][8]; localStorage.setItem('ks3dt-dev', JSON.stringify(d)); }, CLS, on);
      await o.page.evaluate(() => { window._cut = 1; }); await finish(o); await sleep(300); await lock(0); await open(o.page); await sleep(2500);
      const s = await o.page.evaluate(() => ({ q: JSON.parse(localStorage.getItem('ks3dt-outbox:' + App.state.email) || '[]').length }));
      must(!right(await stored(o.page)) && s.q === 0 && await kept(o.page) === 1, 'E lesson withdrawn: the finish is kept and nothing is held up behind it');
      await lock(1); await open(o.page); await sleep(2500); must(right(await stored(o.page)) && await kept(o.page) === 0, 'E open again: the finish lands'); })
  ]);
  await browser.close();
  console.log(n + ' checks, ' + FAILS.length + ' failed');
  process.exit(FAILS.length || n !== 11 ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
