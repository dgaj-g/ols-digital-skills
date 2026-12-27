/* Plays the game inside the lesson page, wherever that page is held (the platform, its dev server or the live site).
   The game runs in its own frame, so every place it points to is turned into a place on the browser window, and every click is a real mouse click.
   The quick-hands games are played by pilot.js, the same robot hands that walk_game.js uses; everything else is done by reading Stuck? Show me and doing what it says.
     const D = require('../hour-kit/proto/drive.js');
     await D.part(page, frameOf, { quick, lose, until, onHelp, onState, onEnd, think, peek, cap })   plays from the part she is on until the lesson moves on, or until() says so
   frameOf() gives the lesson page's frame. It is asked again each time, because a reload makes a new one. */
'use strict';
const PIL = require('./pilot.js'), zz = ms => new Promise(r => setTimeout(r, ms));
const inner = fr => fr.childFrames().find(f => /game\.html/.test(f.url())) || null;
async function at(gf, X, Y) { const h = await gf.$('#c'), b = await h.boundingBox(); await h.dispose(); return b && [b.x + X * b.width / 1366, b.y + Y * b.height / 379]; }
async function mid(gf, sel) { const h = await gf.$(sel); if (!h) return null; const b = await h.boundingBox(); await h.dispose(); return b && [b.x + b.width / 2, b.y + b.height / 2]; }
const see = gf => gf.evaluate(() => ({ done: !!G.done, view: S.scene, live: !!(C && C.live), log: G.log.map(a => a.join(' ')), row: [...document.querySelectorAll('#row button')].filter(b => b.offsetWidth && !b.disabled).map(b => b.textContent.trim()), job: document.getElementById('job').innerText.replace(/\s+/g, ' ') }));
/* what the help says now: its words as they stand on the screen, the middle of the ring in the picture's own numbers, the place to drag to, and whether it points to the typing box */
const help = gf => gf.evaluate(() => { const t = document.getElementById('tip'), h = window.HELP && HELP(), g = document.getElementById('ring'), on = g.style.display === 'block', r = g.getBoundingClientRect(), s = document.getElementById('s').getBoundingClientRect(), K = s.width / 1366; return { tip: t.style.display === 'block' ? t.textContent : '', ring: on ? [(r.left + r.width / 2 - s.left) / K, (r.top + r.height / 2 - s.top) / K] : null, to: h && h.to || null, inp: !!(h && h.el && h.el.tagName === 'INPUT') }; });
const LOST = l => / try \d| again |^lost /.test(l + ' ');
async function hands(gf, quick, lose, n0) { await gf.evaluate(`if(!window.PILOTX)(${PIL.fn.toString()})(${!!quick});PILOTX.lose=${!!lose};PILOTX.q=${!!quick};PILOTX.n0=${n0 || 0};`); }
async function type(page, gf, w, cps) { const p = await mid(gf, '#row input'); if (!p) return; await page.mouse.click(p[0], p[1], { clickCount: 3 }); for (const ch of w) { await page.keyboard.type(ch); await zz(1000 / cps); } await page.keyboard.press('Enter'); }
async function part(page, frameOf, o) {
  o = o || {}; const quick = o.quick !== false, think = o.think || (quick ? 350 : 1600), cps = quick ? 6 : 3, words = PIL.words(quick), t0 = Date.now(), cap = o.cap || 300000;
  let fr = await frameOf(), was = await fr.evaluate(() => st.scr), from = -1, last = '', wi = 0, looked = '', wrong = 0;
  while (Date.now() - t0 < cap) {
    try {
      if (!await page.$('#chunk-host iframe.see-frame') && await page.$('#chunk-host')) { await zz(600); if (!await page.$('#chunk-host iframe.see-frame')) return 'gone'; }   /* the platform has moved her on to another page of the lesson */
      fr = await frameOf(); const scr = await fr.evaluate(() => st.scr); if (scr !== was) return scr;
      if (await fr.evaluate(() => App.veil())) { const b = await fr.$('#veilBtn'); await b.click(); await zz(300); continue; }
      const gf = inner(fr); if (!gf || !await gf.evaluate(() => !!(window.G && window.HOST && HOST.id()))) { await zz(150); continue; }
      const s = await see(gf); if (from < 0 || from > s.log.length) from = s.log.length;
      const mine = s.log.slice(from), losing = !!o.lose && !mine.some(LOST); await hands(gf, quick, losing, from);
      if (o.until && await o.until(Object.assign({ scr, mine }, s), gf, fr)) return 'until';
      if (s.job !== last) { last = s.job; if (o.onState) await o.onState(s, gf, fr); if (!s.live) await zz(think); }
      if (s.done) { await zz(200); continue; }
      if (/^x-/.test(scr) && s.row.some(b => /Play again/.test(b))) { if (o.onEnd) await o.onEnd(s, gf, fr); const n = await gf.evaluateHandle(() => [...document.querySelectorAll('#row button')].find(b => /Back to More to try/.test(b.textContent))); await n.asElement().click(); await zz(400); continue; }
      const ask = async () => { const k = await gf.$('#help'); await k.click(); await zz(60); const h = await help(gf); if (o.onHelp) await o.onHelp(h, s, gf, fr); return h; };
      const away = () => gf.evaluate(() => { if (document.getElementById('tip').style.display === 'block') hide(); });
      if (s.live) {   /* the clock is running: pilot.js plays, and the typing box is hers. The help is read once for every new job line, and every few seconds */
        const slot = s.job + '|' + Math.floor((Date.now() - t0) / (o.every || 9000)); let h = null;
        if (slot !== looked) { looked = slot; h = await ask(); if (o.peek) await zz(o.peek); await away(); } 
        const inp = await gf.evaluate(() => { const i = document.querySelector('#row input'); return !!(i && i.offsetWidth && !i.disabled); });
        if (inp) { await zz(quick ? 900 : 2200); if (!losing) await type(page, gf, words[wi++ % words.length], cps); }
        await zz(150); continue;
      }
      const h = await ask();
      if (h.inp) { const q = [...h.tip.matchAll(/"([^"]+)"/g)].pop(); await zz(think); await type(page, gf, q ? q[1] : words[wi++ % words.length], cps); await zz(300); continue; }
      if (h.ring && h.to) { await away(); const a = await at(gf, h.ring[0], h.ring[1]), b = await at(gf, h.to[0], h.to[1]); await page.mouse.move(a[0], a[1]); await page.mouse.down(); await page.mouse.move(b[0], b[1], { steps: 8 }); await page.mouse.up(); await zz(think); continue; }
      if (h.ring) { await zz(think); const now = await see(gf); if (now.job !== s.job || now.row.join() !== s.row.join()) continue; const p = await at(gf, h.ring[0], h.ring[1]); await away(); await page.mouse.click(p[0], p[1]); await zz(300); continue; }
      if (/Which file can still/.test(h.tip)) { await zz(think); await gf.evaluate(t => { const b = [...document.querySelectorAll('#row button')].find(e => e.innerText.trim() === t); if (b) b.click(); }, o.lose && !wrong++ ? 'The flat picture (PNG)' : 'The design file'); }
      await zz(260);
    } catch (e) { if (!/detached|Execution context|Protocol|null|not clickable|Node is|Session closed/i.test(e.message)) throw e; await zz(200); }   /* the frame was loaded again between two looks */
  }
  let where = was; try { const s = await see(inner(await frameOf())); where += ' | job: ' + s.job + ' | row: ' + s.row.join(' / ') + ' | live ' + s.live + ' done ' + s.done + ' | log: ' + s.log.slice(-4).join(' ; '); } catch (e) { where += ' | ' + e.message.split('\n')[0]; }
  throw new Error('the part did not end in ' + cap / 1000 + ' s (' + where + ')');
}
module.exports = { part, inner, at, mid, see, help };
