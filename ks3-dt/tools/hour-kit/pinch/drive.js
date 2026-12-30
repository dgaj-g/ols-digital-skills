/* Plays ONE part of the Web Design 2 hour with a real mouse and keys, by the help alone, inside whatever page holds it (the platform's own window, or the lesson page alone).
   const D = require('./drive.js'); await D.part(page, getHourFrame, { until, onState, onHelp, cap })
   getHourFrame(): the lesson page's frame, asked for on every turn. until(state): answer true to stop there.
   Returns the screen she is on afterwards: 'gone' when the frame has gone (the platform moved on), 'until', or 'stuck: ...'. */
const sl = ms => new Promise(r => setTimeout(r, ms));
exports.inner = hour => (hour.childFrames() || []).find(f => /game\.html/.test(f.url())) || null;
const STATE = () => ({ ed: !!document.querySelector('#help.ed'), done: !!window.ALLDONE, on: HELP.on, part: window.PART, err: window.HELPERR || ((document.body.innerText.match(/.{0,20}(?:undefined|\bNaN\b|\[object).{0,20}/)||[''])[0]), vis: !!document.querySelector('#help').getClientRects().length, d: HELP.on ? window.HELPDO : null, m: window.DRV && DRV.m, say: ((document.querySelector('.bub') || {}).innerText || '').slice(0, 400), ring: !!(document.querySelector('#ring') || {}).offsetWidth });
exports.state = f => f.evaluate(STATE);
exports.part = async (g, getHour, o = {}) => {
  const t0 = Date.now(); let at = null, last = '', since = Date.now();
  const offs = async fr => { const b = await (await fr.frameElement()).boundingBox(); return b || { x: 0, y: 0 }; };
  while (Date.now() - t0 < (o.cap || 600000)) {
    try {
      const hour = await getHour().catch(() => null); if (!hour) return 'gone';
      const now = await hour.evaluate(() => { if (App.veil()) { const b = document.getElementById('veilBtn'); if (b) b.click(); } return { scr: App.info().scr, gaming: document.body.classList.contains('gaming') }; });
      if (at === null) at = now.scr; if (now.scr !== at) return now.scr; if (/^(x-menu|e-)/.test(at)) return at;
      const fr = exports.inner(hour); if (!fr || !now.gaming) { await sl(150); continue; }
      const s = await fr.evaluate(STATE).catch(() => null); if (!s) { await sl(120); continue; }
      if (s.err) return 'stuck: help error ' + s.err.slice(0, 200);
      if (o.onState) await o.onState(s, fr); if (o.until && await o.until(s, fr)) return 'until';
      if (!s.on) { if (s.vis) await fr.evaluate(() => document.querySelector('#help').click()); await sl(240); continue; }
      if (!s.d) { await sl(100); continue; }
      const d = s.d, k = s.part + '|' + d.tip + '|' + d.k + '|' + s.say.slice(0, 60);
      if (k !== last) { last = k; since = Date.now(); if (o.onHelp) await o.onHelp(d, s, fr); } else if (Date.now() - since > 60000) return 'stuck: ' + k;
      const q = await offs(fr); for (const a of ['x', 'x2']) if (d[a] != null) d[a] += q.x; for (const a of ['y', 'y2']) if (d[a] != null) d[a] += q.y;
      if (d.k === 'wait' && /^(toms|ghost)$/.test(now.scr)) { await sl(40); continue; } // she keeps the help open and waits for it to say Now
      if (d.k === 'wait' || d.k === 'until') {
        if (!s.ed) { await fr.evaluate(() => HELP.shut()); if (d.k === 'until') { for (let i = 0; i < 900; i++) { const m = await fr.evaluate(() => [window.DRV && DRV.m, !!document.querySelector('.snap')]); if (m[0] <= d.m || !m[1]) break; await sl(15); } await g.keyboard.press('Space'); } }
        await sl(d.k === 'wait' ? 600 : 200); continue;
      }
      if (d.k === 'hover') await g.mouse.move(d.x, d.y, { steps: 4 });
      if (d.k === 'click') await g.mouse.click(d.x, d.y);
      if (d.k === 'dbl') await g.mouse.click(d.x, d.y, { clickCount: 2 });
      if (d.k === 'key') await g.keyboard.press(d.key === ' ' ? 'Space' : d.key);
      if (d.k === 'type') {
        if (d.x != null) await g.mouse.click(d.x, d.y);
        await g.keyboard.down('Meta'); await g.keyboard.press('a'); await g.keyboard.up('Meta');
        await fr.evaluate(() => { const e = document.activeElement; if (e.select) e.select(); if (e.isContentEditable) { const r = document.createRange(); r.selectNodeContents(e); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } });
        await g.keyboard.type(d.text);
      }
      if (d.k === 'drag') { await g.mouse.move(d.x, d.y); await g.mouse.down(); for (let i = 1; i <= 8; i++) { await g.mouse.move(d.x + (d.x2 - d.x) * i / 8, d.y + (d.y2 - d.y) * i / 8); await sl(12); } await g.mouse.up(); }
      if (d.k === 'slide') await fr.evaluate(d => { const r = [...document.querySelectorAll('.sl input')].filter(x => x.getAttribute('aria-label') === d.label && x.getClientRects().length)[0]; r.value = d.v; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }, d);
      await sl(400);
    } catch (e) { if (/detached|closed|context|Target|destroyed|navigat/i.test(e.message)) { await sl(500); continue; } throw e; }
  }
  return 'stuck: out of time at ' + last;
};
