/* Plays the game inside the lesson page, wherever that page is held (the platform, its dev server or the live site).
   The game runs in its own frame, so every place it points to is turned into a place on the browser window, and every click is a real mouse click.
     const D = require('../hour-kit/outbreak/drive.js');
     await D.part(page, frameOf, { lose, until, onHelp, think, peek })   plays from the part she is on until the lesson moves on, or until() says so
   frameOf() gives the lesson page's frame. It is asked again each time, because a reload makes a new one. */
'use strict';
const zz = ms => new Promise(r => setTimeout(r, ms));
const inner = fr => fr.childFrames().find(f => /game\.html/.test(f.url())) || null;
async function at(gf, X, Y) { const h = await gf.$('#c'), b = await h.boundingBox(); await h.dispose(); return b && [b.x + X * b.width / 1366, b.y + Y * b.height / 379]; }
async function mid(gf, sel) { const h = await gf.$(sel); if (!h) return null; const b = await h.boundingBox(); await h.dispose(); return b && [b.x + b.width / 2, b.y + b.height / 2]; }
const see = gf => gf.evaluate(() => ({ done: G.done, view: G.view().scene, live: !!(C && C.live), log: G.log.map(a => a.join(' ')), row: [...document.querySelectorAll('#row button')].filter(b => b.offsetWidth && !b.disabled).map(b => b.textContent), job: document.getElementById('job').innerText.replace(/\s+/g, ' ') }));
/* what the help says now: its words as they stand on the screen, the ring, the place in the picture it points to, and whether it points to the typing box */
const help = gf => gf.evaluate(() => { const t = document.getElementById('tip'), h = J2.probe().h, g = document.getElementById('ring'), on = g.style.display === 'block', r = g.getBoundingClientRect(), s = document.getElementById('s').getBoundingClientRect(), K = s.width / 1366; return { tip: t.style.display === 'block' ? t.textContent : '', ring: on && h ? [(r.left + r.width / 2 - s.left) / K, (r.top + r.height / 2 - s.top) / K] : null, at: h && h.at || null, inp: !!(h && h.el && h.el.tagName === 'INPUT') }; });
const aim = gf => gf.evaluate(() => { const h = J2.probe().h; return h && { t: h.t || '', at: h.at || null, inp: !!(h.el && h.el.tagName === 'INPUT') }; });
async function type(page, gf, w, o) {   /* letter by letter; if trouble starts while she is typing, she stops, as a pupil would */
  await gf.evaluate(() => { const i = document.querySelector('#row input'); if (i) { i.value = ''; i.focus(); } });
  for (const ch of w) { await page.keyboard.type(ch); await zz(o.key || 110); const a = await aim(gf); if (a && a.at) { await gf.evaluate(() => { const i = document.querySelector('#row input'); if (i) i.value = ''; }); return; } }
  await page.keyboard.press('Enter');
}
async function part(page, frameOf, o) {
  o = o || {}; const think = o.think || 350, t0 = Date.now(), cap = o.cap || 300000; let fr = await frameOf(), was = await fr.evaluate(() => st.scr), from = -1, last = '';
  while (Date.now() - t0 < cap) {
    try {
      if (!await page.$('#chunk-host iframe.see-frame') && await page.$('#chunk-host')) { await zz(600); if (!await page.$('#chunk-host iframe.see-frame')) return 'gone'; }   /* the platform has moved her on to another page of the lesson */
      fr = await frameOf(); const scr = await fr.evaluate(() => st.scr); if (scr !== was) return scr;
      if (await fr.evaluate(() => App.veil())) { const b = await fr.$('#veilBtn'); await b.click(); await zz(300); continue; }
      const gf = inner(fr); if (!gf || !await gf.evaluate(() => !!(window.G && window.J2 && J2.HOST && J2.HOST.id()))) { await zz(150); continue; }
      const s = await see(gf), mini = /^x-(?!dot)/.test(scr); if (from < 0) from = s.log.length;
      const mine = s.log.slice(from); if (o.until && await o.until(Object.assign({ scr, mine }, s), gf, fr)) return 'until';
      if (o.onState && s.job !== last) { last = s.job; await o.onState(s, gf, fr); }
      if (s.done) { await zz(200); continue; }
      if (/^x-/.test(scr) && s.row.some(b => /Play again/.test(b))) { if (o.onEnd) await o.onEnd(s, gf, fr); const n = await gf.evaluateHandle(() => [...document.querySelectorAll('#row button')].find(b => /Back to More to try/.test(b.textContent))); await n.asElement().click(); await zz(400); continue; }
      const losing = o.lose && !mine.some(l => /(^|[ ,])lost/.test(l));
      const peek = async () => { if (o.onHelp) { const k = await gf.$('#help'); await k.click(); await zz(60); await o.onHelp(await help(gf), s, gf, fr); if (o.peek) await zz(o.peek); } };
      if (s.live && (losing || mini)) {   /* a losing pupil reads the help and does not follow it; the nine small games have their own robot hand */
        if (mini && !losing) await gf.evaluate(w => { window.PILOT = window.PILOT || w; }, { r: .28, e: 7, s: .95 });
        if (o.peek) await peek(); await zz(200); continue;
      }
      if (s.live) {
        if (o.onHelp) { const k = await gf.$('#help'); await k.click(); await zz(30); await o.onHelp(await help(gf), s, gf, fr); await gf.evaluate(() => J2.probe().hide()); }
        const a = await aim(gf), q = a && [...a.t.matchAll(/"([^"]+)"/g)].shift();
        if (a && a.at) { const p = await at(gf, a.at[0], a.at[1]); await page.mouse.click(p[0], p[1]); await zz(think > 800 ? 1300 : 800); }
        else if (a && a.inp && q) { await zz(think); await type(page, gf, q[1], o); await zz(250); }
        else await zz(200);
        continue;
      }
      const hb = await gf.$('#help'); await hb.click(); await zz(40); const h = await help(gf); if (o.onHelp) await o.onHelp(h, s, gf, fr);
      if (h.inp) { const q = [...h.tip.matchAll(/"([^"]+)"/g)].pop(); await zz(think); if (q) await type(page, gf, q[1], o); await zz(260); continue; }
      if (h.ring) { await zz(think); const now = await see(gf); if (now.job !== s.job || now.row.join() !== s.row.join()) continue; const p = await at(gf, h.ring[0], h.ring[1]); await page.mouse.click(p[0], p[1]); }
      await zz(260);
    } catch (e) { if (!/detached|Execution context|Protocol|null|not clickable|Node is/i.test(e.message)) throw e; await zz(200); }   /* the frame was loaded again between two looks */
  }
  let where = was; try { const s = await see(inner(await frameOf())); where += ' | job: ' + s.job + ' | row: ' + s.row.join(' / ') + ' | live ' + s.live + ' done ' + s.done + ' | log: ' + s.log.slice(-4).join(' ; '); } catch (e) { where += ' | ' + e.message.split('\n')[0]; }
  throw new Error('the part did not end in ' + cap / 1000 + ' s (' + where + ')');
}
module.exports = { part, inner, at, mid, see, help };
