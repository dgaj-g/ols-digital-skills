// The Tribunal: the clip game's bar can be SEEN, it fills while the clip plays, and a slow first sound costs her no time.
// The job line says "just before the bar is full", so a bar with no width leaves her nothing to judge by.
// (A second use of the class tr-clip once squashed it to nothing, and no other check saw it.)
// node ks3-dt/tools/hour-kit/tribunal/bar-gate.js [picture folder]
'use strict';
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs');
const PAGE = 'file://' + path.resolve(__dirname, '../../../platform/assets/tribunal/hour.html');
const LESSON = path.resolve(__dirname, '../../../platform/assets/tribunal/hour/lesson.js');
const OUT = process.argv[2] || '';
const wait = ms => new Promise(r => setTimeout(r, ms));
const SIZES = [[1366, 379], [1366, 520], [1024, 768], [1920, 1080]];
const SQUASH = '#trClip { display:flex; flex-wrap:wrap; }';
const read = g => g.evaluate(() => {
  const m = document.querySelector('#trClip .tr-meter'), i = document.getElementById('trFill'), c = document.getElementById('trClip');
  if (!m || !i) return null;
  const q = m.getBoundingClientRect(), p = i.getBoundingClientRect(), k = c.getBoundingClientRect();
  return { w: Math.round(q.width), h: Math.round(q.height), fill: Math.round(p.width), panel: Math.round(k.width), low: Math.round(q.bottom), sees: getComputedStyle(m).visibility === 'visible' && +getComputedStyle(c).opacity > 0.9 };
});
async function one(b, w, h, css) {
  const g = await b.newPage(); await g.setViewport({ width: w, height: h });
  await g.goto(PAGE + '#' + encodeURIComponent(JSON.stringify({ who: 'bar' + w + 'x' + h + (css ? 'c' : ''), words: {}, first: 1 })));
  await g.waitForSelector('[data-act="play"], #stage button', { timeout: 8000 }); if (css) await g.addStyleTag({ content: css });
  await wait(500);
  const press = async re => { for (const q of await g.$$('#stage button')) if (re.test(await q.evaluate(e => e.innerText))) { await q.click(); return true; } return false; };
  if (!await press(/Play the clip/)) return { bad: 'no Play the clip button' };
  await wait(500); const a = await read(g); if (OUT) await g.screenshot({ path: path.join(OUT, 'bar-' + w + 'x' + h + (css ? '-control' : '') + '.png') });
  await wait(700); const z = await read(g); await press(/Stop the clip/); await g.close();
  if (!a || !z) return { bad: 'no bar on the screen' };
  if (z.w < z.panel * 0.6 || z.h < 8) return { bad: 'the bar is ' + z.w + ' x ' + z.h + ' in a panel ' + z.panel + ' wide', z };
  if (!a.sees || !z.sees) return { bad: 'the panel is faded while the clip plays', z };
  if (!(z.fill > a.fill && z.fill > 5)) return { bad: 'the bar does not fill (' + a.fill + ' then ' + z.fill + ')', z };
  if (z.low > h) return { bad: 'the bar is below the window', z };
  return { z };
}
/* The first sound of the day can hold the page for up to a second (the browser starts its sound then). Her clock must not run in that time:
   here the sound is made to hold the page for 900 ms, she presses play and stop at once, and the time on file must be close to nothing.
   Control: the lesson file with the old order (clock first, then sound). */
const OLD = s => s.replace(/snd\('tick'\); clipGo\(\);/g, "clipGo(); snd('tick');");
async function slow(b, extra, old) {
  const g = await b.newPage(); await g.setViewport({ width: 1366, height: 520 });
  if (old) { await g.setRequestInterception(true); g.on('request', r => /hour\/lesson\.js/.test(r.url()) ? r.respond({ status: 200, contentType: 'text/javascript', body: OLD(fs.readFileSync(LESSON, 'utf8')) }) : r.continue()); }
  await g.goto(PAGE + '?f=new' + (extra ? '-xmenu' : '') + '#' + encodeURIComponent(JSON.stringify({ who: 'slow' + extra + (old ? 'c' : ''), words: {} })));
  await g.waitForSelector(extra ? '.tile[data-arg="stop"]' : '[data-act="play"]', { timeout: 8000 });
  if (extra) await g.evaluate(() => { const v = document.getElementById('veilBtn'); if (v && v.offsetParent) v.click(); });
  const ms = await g.evaluate(x => {
    if (x) document.querySelector('.tile[data-arg="stop"]').click();
    window.Sound.tick = function () { const t = Date.now(); while (Date.now() - t < 900) { /* hold the page */ } };
    document.querySelector('[data-act="play"]').click(); const q = document.querySelector('[data-act="stop"]'); if (!q) return -1; q.click();
    return x ? App.st().x.stop.t : App.st().m.hook.t;
  }, extra);
  await g.close(); return ms;
}
(async () => {
  const b = await puppeteer.launch({ headless: 'shell' }); let bad = 0;
  for (const x of [0, 1]) {
    const n = x ? 'Beat the three seconds' : 'the opening clip', t = await slow(b, x, 0), c = await slow(b, x, 1), ok = t >= 0 && t < 200, caught = !(c >= 0 && c < 200); if (!ok) bad++; if (!caught) bad++;
    console.log((ok ? 'PASS' : 'FAIL') + ' T ' + n + ' · a slow first sound costs her ' + t + ' ms of the clip'); console.log((caught ? 'PASS' : 'FAIL') + ' control (the clock before the sound) ' + (caught ? 'is caught: ' : 'was NOT caught: ') + c + ' ms');
  }
  for (const [w, h] of SIZES) { const r = await one(b, w, h, ''); if (r.bad) bad++; console.log((r.bad ? 'FAIL' : 'PASS') + ' B ' + w + ' x ' + h + ' · ' + (r.bad || 'the bar is ' + r.z.w + ' x ' + r.z.h + ' and fills')); }
  const c = await one(b, 1366, 520, SQUASH); if (!c.bad) bad++;
  console.log((c.bad ? 'PASS' : 'FAIL') + ' control (the squashed bar) ' + (c.bad ? 'is caught: ' + c.bad : 'was NOT caught'));
  await b.close(); console.log(bad ? 'BAR GATE FAILS' : 'BAR GATE PASSES'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('BAR GATE FAILS ' + e.message); process.exit(1); });
