// The Tribunal: the shop scale leans without its beam covering the heading "Your scale".
// The beam's two ends rise as the cards pile up, so the heading sits over the middle, where the beam never moves.
// node ks3-dt/tools/hour-kit/tribunal/scale-gate.js [picture folder]
'use strict';
const puppeteer = require('puppeteer'), path = require('path');
const PAGE = 'file://' + path.resolve(__dirname, '../../../platform/assets/tribunal/hour.html');
const OUT = process.argv[2] || '';
const wait = ms => new Promise(r => setTimeout(r, ms));
const SIZES = [[1366, 379], [1366, 520], [1024, 768], [1920, 1080]];
const LEFT = '.tr-scale .tr-slab { text-align:left !important; }';
const read = g => g.evaluate(() => {
  const t = document.querySelector('.tr-scale .tr-slab'), b = document.querySelectorAll('.tr-scale .tr-beam i');
  if (!t || b.length < 2) return null;
  const r = document.createRange(); r.selectNodeContents(t); const q = r.getBoundingClientRect();
  const e = Array.from(b).map(x => { const k = x.getBoundingClientRect(); return { x: (k.left + k.right) / 2, y: (k.top + k.bottom) / 2, r: k.width / 2 }; });
  let gap = 999;
  for (let i = 0; i <= 200; i++) {
    const f = i / 200, x = e[0].x + (e[1].x - e[0].x) * f, y = e[0].y + (e[1].y - e[0].y) * f, rad = i < 6 || i > 194 ? e[0].r : 4;
    const dx = Math.max(q.left - x, 0, x - q.right), dy = Math.max(q.top - y, 0, y - q.bottom);
    gap = Math.min(gap, Math.hypot(dx, dy) - rad);
  }
  return { gap: Math.round(gap * 10) / 10, lean: Math.round(Math.abs(e[0].y - e[1].y)) };
});
async function one(b, w, h, side, css) {
  const g = await b.newPage(); await g.setViewport({ width: w, height: h });
  const who = 'sc' + w + 'x' + h + side + (css ? 'c' : '');
  await g.goto(PAGE + '?f=xmenu#' + encodeURIComponent(JSON.stringify({ who: who, words: {} })));
  if (css) await g.addStyleTag({ content: css });
  await g.waitForFunction(() => Array.from(document.querySelectorAll('#stage button')).some(q => q.innerText.trim().startsWith('The shop camera')), { timeout: 15000 });
  if (await g.$('#veil:not([hidden])')) { await g.click('#veilBtn'); await wait(300); }   // "Welcome back", then Carry on
  for (const q of await g.$$('#stage button')) if ((await q.evaluate(e => e.innerText.trim())).startsWith('The shop camera')) { await q.click(); break; }
  let r = { gap: 999, lean: 0 };
  for (let n = 0; n < 4; n++) {
    await g.waitForFunction(s => Array.from(document.querySelectorAll('#stage button')).some(q => q.innerText.trim() === 'Put it on ' + s), { timeout: 8000 }, side);
    for (const q of await g.$$('#stage button')) if ((await q.evaluate(e => e.innerText.trim())) === 'Put it on ' + side) { await q.click(); break; }
    await wait(700); const k = await read(g); if (!k) { r = null; break; }
    r = { gap: Math.min(r.gap, k.gap), lean: Math.max(r.lean, k.lean) };
  }
  if (OUT) await g.screenshot({ path: path.join(OUT, 'scale-' + who + '.png') });
  await g.close();
  if (!r) return { bad: 'no scale on the screen' };
  if (r.lean < 10) return { bad: 'the scale never leaned (' + r.lean + ' px)' };
  return r.gap < 1 ? { bad: 'the beam covers the heading (gap ' + r.gap + ' px, lean ' + r.lean + ' px)' } : { r };
}
(async () => {
  const b = await puppeteer.launch({ headless: 'shell' }); let bad = 0;
  const jobs = []; for (const z of SIZES) for (const s of ['Fine', 'Harmful']) jobs.push([z[0], z[1], s]);
  const got = [];
  for (let i = 0; i < jobs.length; i += 4) got.push(...await Promise.all(jobs.slice(i, i + 4).map(j => one(b, j[0], j[1], j[2], ''))));   // four windows at a time
  for (let i = 0; i < jobs.length; i++) {
    const j = jobs[i], r = got[i]; if (r.bad) bad++;
    console.log((r.bad ? 'FAIL' : 'PASS') + ' SC ' + j[0] + ' x ' + j[1] + ', all on ' + j[2] + ' · ' + (r.bad || 'gap ' + r.r.gap + ' px at a lean of ' + r.r.lean + ' px'));
  }
  const c = await one(b, 1366, 520, 'Harmful', LEFT); if (!c.bad) bad++;
  console.log((c.bad ? 'PASS' : 'FAIL') + ' control (the heading at the left) ' + (c.bad ? 'is caught: ' + c.bad : 'was NOT caught'));
  await b.close(); console.log(bad ? 'SCALE GATE FAILS' : 'SCALE GATE PASSES'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('SCALE GATE FAILS ' + e.message); process.exit(1); });
