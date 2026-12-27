/* Plays the game inside the lesson page, wherever that page is held (the platform, its dev server or the live site).
   The game runs in its own frame, so every place it points to is turned into a place on the browser window, and every click is a real mouse click.
     const D = require('../hour-kit/packet/drive.js');
     await D.part(page, frameOf, { lose, until, onHelp, think, peek })   plays from the part she is on until the lesson moves on, or until() says so
   frameOf() gives the lesson page's frame. It is asked again each time, because a reload makes a new one. */
'use strict';
const zz = ms => new Promise(r => setTimeout(r, ms));
/* cable laying, the silly sign and every "press to begin" have no clock: a pupil who does nothing would sit there for ever, so a losing pupil still does these */
const SETUP = /Set it up|Bring it on|Start the party|Change my cables|What can we do|silly sign|Put it up|Keep her out|Here she comes|Send her for milk|Send the pieces|Try again|^Start$|^Next$/;
const inner = fr => fr.childFrames().find(f => /game\.html/.test(f.url())) || null;
async function at(gf, X, Y) { const h = await gf.$('#c'), b = await h.boundingBox(); await h.dispose(); return b && [b.x + X * b.width / 1366, b.y + Y * b.height / 379]; }
async function mid(gf, sel) { const h = await gf.$(sel); if (!h) return null; const b = await h.boundingBox(); await h.dispose(); return b && [b.x + b.width / 2, b.y + b.height / 2]; }
const see = gf => gf.evaluate(setup => { const re = new RegExp(setup), B = [...document.querySelectorAll('#row button')].filter(b => b.offsetWidth && !b.disabled); return { done: G.done, view: G.view(), aim: G.aim(), sign: G.sign(), log: G.log.map(a => a[0]), row: B.map(b => b.textContent), setup: /Cable left/.test(document.body.innerText) || B.some(b => re.test(b.textContent)) || !!document.querySelector('#row input'), job: document.getElementById('job').innerText.replace(/\s+/g, ' ') }; }, SETUP.source);
const help = gf => gf.evaluate(() => { const t = document.getElementById('tip'), h = J1.probe().h, g = document.getElementById('ring'), on = g.style.display === 'block', r = g.getBoundingClientRect(), s = document.getElementById('s').getBoundingClientRect(), K = s.width / 1366; return { tip: t.style.display === 'block' ? t.textContent : '', ring: on && h ? [(r.left + r.width / 2 - s.left) / K, (r.top + r.height / 2 - s.top) / K] : null }; });
async function part(page, frameOf, o) {
  o = o || {}; const think = o.think || 350, t0 = Date.now(), cap = o.cap || 300000; let fr = await frameOf(), was = await fr.evaluate(() => st.scr), from = -1, last = '';
  while (Date.now() - t0 < cap) {
    try {
      if (!await page.$('#chunk-host iframe.see-frame') && await page.$('#chunk-host')) { await zz(600); if (!await page.$('#chunk-host iframe.see-frame')) return 'gone'; }   /* the platform has moved her on to another page of the lesson */
      fr = await frameOf(); const scr = await fr.evaluate(() => st.scr); if (scr !== was) return scr;
      if (await fr.evaluate(() => App.veil())) { const b = await fr.$('#veilBtn'); await b.click(); await zz(300); continue; }
      const gf = inner(fr); if (!gf || !await gf.evaluate(() => !!(window.G && window.J1 && J1.HOST && J1.HOST.id()))) { await zz(150); continue; }
      const s = await see(gf); if (from < 0) from = s.log.length;
      const mine = s.log.slice(from); if (o.until && await o.until(Object.assign({ scr, mine }, s), gf, fr)) return 'until';
      if (o.onState && s.job !== last) { last = s.job; await o.onState(s, gf, fr); }
      if (s.done) { await zz(200); continue; }
      if (/^x-/.test(scr) && s.row.some(b => /Play again/.test(b))) { const n = await gf.evaluateHandle(() => [...document.querySelectorAll('#row button')].find(b => /Back to More to try/.test(b.textContent))); await n.asElement().click(); await zz(400); continue; }
      const losing = o.lose && !mine.some(l => / lost/.test(l));
      if (s.view === 'mini' || (losing && !s.setup && /live|street|goose/.test(s.view))) {
        if (s.view === 'mini' && !losing) await gf.evaluate(w => { window.PILOT = window.PILOT || w; }, { r: .28, e: 7, s: .95 });   /* the ten small games have their own robot hand */
        if (o.peek && o.onHelp && s.view !== 'done') { const k = await gf.$('#help'); await k.click(); await zz(60); await o.onHelp(await help(gf), s, gf, fr); await zz(o.peek); }   /* reads the help while she is losing, and does not follow it */
        await zz(200); continue;
      }
      if (s.aim) { const p = await at(gf, s.aim[0], s.aim[1]); await zz(120); await page.mouse.move(p[0], p[1]); continue; }
      if (s.sign) { await zz(think + 400); const n = await gf.evaluate(() => G.sign()); if (n && n.length) { const p = await at(gf, n[0], n[1]); await page.mouse.click(p[0], p[1]); } continue; }
      const hb = await gf.$('#help'); await hb.click(); await zz(40); const h = await help(gf); if (o.onHelp) await o.onHelp(h, s, gf, fr);
      if (h.ring) { const p = await at(gf, h.ring[0], h.ring[1]); await page.mouse.click(p[0], p[1]); }
      const ty = h.tip.match(/^Type (?:"([^"]+)"|(\d+))/) || (/^Type any words/.test(h.tip) ? [0, o.words || 'Your shoes are on fire'] : null);
      if (ty) { await gf.evaluate(() => { const i = document.querySelector('#row input'); i.value = ''; i.focus(); }); await page.keyboard.type(ty[1] || ty[2]); }
      await zz(h.ring ? think : 260);
    } catch (e) { if (!/detached|Execution context|Protocol|null|not clickable|Node is/i.test(e.message)) throw e; await zz(200); }   /* the frame was loaded again between two looks */
  }
  throw new Error('the part did not end in ' + cap / 1000 + ' s');
}
module.exports = { part, inner, at, mid, see, help };
