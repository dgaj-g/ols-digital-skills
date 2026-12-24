// Robot pupil for a lesson page built on the shared shell. It walks every screen with real clicks and real keys,
// takes a picture of each one, and checks: words fit their buttons, 25 words a screen, 14 words a sentence,
// the Stuck button, no sideways scroll, page no taller than the window, and what "Stuck? Show me" shows.
// node ks3-dt/tools/hour-kit/walk.js ks3-dt/platform/assets/<name> <width> <height> <who> <outdir> [wrong]
//   wrong = also give wrong answers first, so the wrong-answer states are seen and measured.
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs');
const DIR = path.resolve(process.argv[2]), W = +process.argv[3] || 1366, H = +process.argv[4] || 520, WHO = process.argv[5] || 'w1';
const OUT = process.argv[6] || path.join(DIR, 'shots', W + 'x' + H + '-' + WHO), WRONG = process.argv[7] === 'wrong';
const PAGE = 'file://' + path.join(DIR, 'hour.html');
const url = (flags, place) => PAGE + '?f=' + flags + '#' + encodeURIComponent(JSON.stringify(Object.assign({ who: WHO, words: {} }, place || {})));
fs.mkdirSync(OUT, { recursive: true });
fs.readdirSync(OUT).filter(f => f.endsWith('.png')).forEach(f => fs.unlinkSync(path.join(OUT, f)));   // old pictures never mix with this run's
fs.readdirSync(OUT).forEach(f => { if (/\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f)); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ headless: 'shell' });
  const p = await b.newPage(); await p.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.evaluateOnNewDocument(() => addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b) window.__last = b.getAttribute('data-act') + ':' + b.getAttribute('data-arg'); }, true));   // the last control she clicked, for the help check
  await p.goto(url('new-fast'));
  let n = 0, seen = {}, report = [], guard = 0, ended = false, wrongDone = {};
  const info = () => p.evaluate(() => App.info());
  const key = i => [i.scr, i.extra && i.extra.kind ? i.extra.d + '-' + i.extra.i + '-' + i.extra.kind : (i.extra && i.extra.step) || '', i.state == null ? '' : i.state, i.shown || ''].join('|');
  async function snap(tag) {
    if (seen[tag]) return; seen[tag] = 1; n++;
    const m = await p.evaluate(() => {
      const vis = e => e.offsetParent !== null, bad = [], stage = document.getElementById('stage');
      document.querySelectorAll('button').forEach(e => { if (vis(e) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) bad.push(e.textContent.trim().slice(0, 30)); });
      const fresh = [...stage.querySelectorAll('.new')].filter(vis), quiz = !!stage.querySelector('.opts');
      const els = fresh.length ? fresh : [document.getElementById('job')].concat([...stage.querySelectorAll('.say, .big, .stem')]).filter(vis);
      const prose = els.map(e => e.textContent.trim()).filter(Boolean);
      const words = prose.join(' ').replace(/^Your job now: /, '').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
      const all = [document.getElementById('job')].concat([...stage.querySelectorAll('.say, .big, .stem')]).filter(vis).map(e => e.textContent.trim());
      const long = []; all.forEach(t => t.split(/(?<=[.?!])\s+/).forEach(s => { if (s.split(/\s+/).length > 14) long.push(s); }));
      const hbE = document.getElementById('helpBtn'), hb = hbE.getBoundingClientRect(), helpOK = !!hbE.offsetParent && hb.width >= 150 && hb.height >= 40;
      const clip = []; stage.querySelectorAll('*').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1)) clip.push(e.className || e.tagName); else if (e.tagName !== 'INPUT' && e.clientWidth > 40 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible') clip.push('cut off inside ' + (e.className || e.tagName)); });
      return { bad, words, quiz, long, helpOK, clip: clip.slice(0, 3), job: document.getElementById('job').textContent, scrollH: document.documentElement.scrollHeight, hOver: document.documentElement.scrollWidth > innerWidth };
    });
    const h = await p.evaluate(() => {
      const before = App.snap(), bad = [];
      App.help(true);
      const i = App.info(), box = document.getElementById('help').getBoundingClientRect(), sp = document.querySelector('.spot'), steps = [...document.querySelectorAll('#helpText li')].map(e => e.textContent), r = sp && sp.getBoundingClientRect();
      if (!i.helpOpen) bad.push('did not open');
      if (steps.length < 1 || steps.length > 3) bad.push('steps ' + steps.length);
      steps.forEach(t => { if (t.split(/\s+/).length > 10) bad.push('long step: ' + t); if (/undefined|\{|\}/.test(t)) bad.push('broken step: ' + t); });
      if (!sp) bad.push('points at nothing'); else {
        if (r.top < box.bottom - 2 && r.bottom > box.top + 2) bad.push('help covers what it points at');
        if (r.bottom > innerHeight + 2 || r.width < 20) bad.push('pointer off screen');
        if (sp.matches('[data-want]') && sp.closest('.opts, .pick, .tiles')) bad.push('points at the right answer');
        if (!i.tag && !i.tagFar) bad.push('no tag');
      }
      if (document.documentElement.scrollHeight > innerHeight) bad.push('help makes the page taller (' + document.documentElement.scrollHeight + ')');
      // for tools/helpcheck.js: what the label and the help box cover, what the ring is on, what she clicked last
      const stage = document.getElementById('stage'), tg = document.getElementById('tag'), tr = tg && tg.style.display === 'block' ? tg.getBoundingClientRect() : null, cover = [], hid = [];
      const tw = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT), rg = document.createRange(); let nd;
      const hit = (q, o) => q.left < o.right - 2 && q.right > o.left + 2 && q.top < o.bottom - 2 && q.bottom > o.top + 2;
      while ((nd = tw.nextNode())) {
        if (!nd.textContent.trim() || !nd.parentElement.offsetParent) continue; rg.selectNodeContents(nd); const qs = [...rg.getClientRects()];
        if (tr && qs.some(q => hit(q, tr))) cover.push(nd.textContent.trim().slice(0, 40));
        if (qs.some(q => hit(q, box))) hid.push(nd.textContent.trim().slice(0, 40));
      }
      const bs = sp ? (sp.matches('button') ? [sp] : [...sp.querySelectorAll('button')]) : [], sig = e => e.getAttribute('data-act') + ':' + e.getAttribute('data-arg'), st1 = stage.querySelector('.stem, .tr-claim p, .big');
      const spot = sp ? { single: sp.matches('button'), n: bs.length, on: bs.filter(e => !e.disabled).map(sig), labels: bs.filter(e => !e.disabled).map(e => e.textContent.trim().slice(0, 60)), text: sp.textContent.trim().slice(0, 60) } : null;
      return { bad, tag: i.tag || (i.tagFar ? '(ring only)' : null), steps, before, cover, hid, spot, last: window.__last || null, stem: st1 ? st1.textContent.trim().slice(0, 80) : '', scr: i.scr };
    });
    const name = String(n).padStart(3, '0') + '-' + tag.replace(/[^a-z0-9-]/gi, '_') + '.png';
    if (/\|0?\|?$/.test(tag) || n % 4 === 0 || h.bad.length) {
      /* addition 22 Dec: let one-shot animations settle first, so a reader's picture shows the finished screen (a bar caught half grown read as a wrong figure) */
      await p.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter(a => a.effect && a.effect.getComputedTiming().iterations !== Infinity).map(a => a.finished.catch(() => 0))), new Promise(r => setTimeout(r, 2200))]));
      await p.screenshot({ path: path.join(OUT, name.replace('.png', '-help.png')) });
    }
    const after = await p.evaluate(b4 => { App.help(false); const bad = []; if (App.snap() !== b4) bad.push('state changed'); if (document.querySelector('.spot')) bad.push('pointer left behind'); return bad; }, h.before);
    h.bad = h.bad.concat(after); delete h.before; m.help = h;
    if (/undefined|NaN|\{\w+\}/.test(await p.evaluate(() => document.body.innerText))) m.broken = 1;
    await p.screenshot({ path: path.join(OUT, name) });
    report.push({ tag, name, ...m });
  }
  async function act(s) { for (let k = 0; ; k++) { try { return await act1(s); } catch (e) { if (k >= 3 || !/detached|not clickable|not visible/i.test(String(e))) throw e; await sleep(40); } } }   // the page redrew between find and click: find it again
  async function act1(s) {
    if (typeof s === 'string') { const e = await p.$(s); if (!e) return 'missing ' + s; if (await p.evaluate(x => x.disabled, e)) return 'disabled ' + s; await e.click(); return ''; }
    if (s.slide) return slide(s);
    const e = await p.$(s.type); if (!e) return 'missing ' + s.type;
    await e.click(); await p.evaluate(x => x.select(), e); await p.keyboard.type(s.text, { delay: 5 }); return '';
  }
  // a slider is moved with real keys: Home and End for the two ends, the arrow keys for anywhere between
  async function slide(s) {
    const e = await p.$(s.slide); if (!e) return 'missing ' + s.slide;
    const r = await p.evaluate(x => { x.focus(); return { off: x.disabled, v: +x.value, min: +x.min, max: +x.max, step: +x.step || 1 }; }, e); if (r.off) return 'disabled ' + s.slide;
    if (s.to <= r.min) await p.keyboard.press('Home'); else if (s.to >= r.max) await p.keyboard.press('End'); else { const n = Math.round((s.to - r.v) / r.step); for (let j = 0; j < Math.abs(n); j++) await p.keyboard.press(n > 0 ? 'ArrowRight' : 'ArrowLeft'); }
    await sleep(30); const now = await p.$eval(s.slide, x => +x.value).catch(() => null); return now === s.to ? '' : 'slider ' + s.slide + ' at ' + now + ', wanted ' + s.to;
  }
  async function auto() { const steps = await p.evaluate(() => App.auto()); for (const s of steps) { const r = await act(s); if (r) return r; await sleep(15); } return steps.length ? '' : 'none'; }
  // wrong answers first, where a screen can be answered wrongly
  async function wrong(i) {
    const k = i.extra && i.extra.kind, id = key(i).split('|').slice(0, 2).join('|');
    if (!WRONG) return false;
    const own = await p.evaluate(() => window.Lesson && Lesson.wrong ? Lesson.wrong() : null);   // the lesson's own wrong try for this place, if it has one
    if (own) { for (const s of own) { await act(s); await sleep(20); } wrongDone[id + '#'] = (wrongDone[id + '#'] || 0) + 1; await sleep(40); await snap(key(await info()) + '|wrong' + wrongDone[id + '#']); return true; }
    if ((wrongDone[id] || 0) >= 2) return false;
    if (i.scr === 'door' && /^(make|read|crack|spell)$/.test(k) && !/-1$/.test(String(i.state))) {
      wrongDone[id] = (wrongDone[id] || 0) + 1;
      if (k === 'read') await act({ type: '#swNum', text: '0' });
      if (k === 'crack') { const c = await p.$$eval('.sw-let', a => a.length); for (let j = 0; j < c; j++) await act({ type: '.sw-let[data-i="' + j + '"]', text: 'q' }); }
      await act('[data-act="try"]'); await sleep(20); await snap(key(await info()) + '|wrong' + wrongDone[id]); return true;
    }
    if (await p.$('#stage .opt') && !(await p.$('#stage .opt.good, #stage .opt.bad')) && !wrongDone[id]) { wrongDone[id] = 2; await act('.opt[data-arg="1"]'); await sleep(20); await snap(key(await info()) + '|wrongpick'); return true; }
    return false;
  }
  let tiles = null, lastKey = '', same = 0, miss = 0;
  while (!ended && guard++ < 2500) {
    const i = await info(), k = key(i);
    if (k === lastKey) same++; else { same = 0; lastKey = k; }
    await snap(k);
    if (i.scr === 'e-done') { ended = true; break; }
    if (i.scr === 'x-menu') {
      if (!tiles) {
        tiles = await p.$$eval('#stage .tile', a => a.map(e => e.getAttribute('data-arg')));
        /* addition 24 Dec: EXTRAS_HAVE = what she already holds in every extra (JSON), so the later goes of an extra can be walked too; nothing changes when it is not set */
        if (process.env.EXTRAS_HAVE) { await p.evaluate((ids, have) => { const s = App.st(); s.x = s.x || {}; ids.forEach(id => { s.x[id] = Object.assign({}, s.x[id], have); }); Shell.save(); Shell.render(); }, tiles, JSON.parse(process.env.EXTRAS_HAVE)); await sleep(80); }
      }
      if (tiles.length) { await snap('x-menu|' + tiles.length); await act('.tile[data-arg="' + tiles.shift() + '"]'); continue; }
      await snap('x-menu|all-done'); await act('#endBtn'); continue;
    }
    if (await wrong(i)) continue;
    const r = await auto();
    if (r === 'none') { if (/^x-/.test(i.scr)) { await act('[data-act="back"]'); continue; } report.push({ tag: 'STUCK ' + k }); break; }
    if (r) { if ((miss = (miss || 0) + 1) < 4) { await sleep(60); continue; } report.push({ tag: 'STUCK ' + k + ' ' + r }); break; }   // a timed screen can redraw between the plan and the click: look again before calling it stuck
    miss = 0;
    if (same > 600) { report.push({ tag: 'STUCK (no change) ' + k }); break; }
    await sleep(15);
  }
  let backTo = '';
  if (ended) { const bb = await p.$('#stage [data-act]'); if (bb) { await bb.click(); backTo = (await info()).scr; } }
  // the nudge: a pupil who does nothing is offered help, then shown where to go
  const pn = await b.newPage(); await pn.setViewport({ width: W, height: H }); await pn.goto(url('new-fast-idle'));
  await sleep(1200); const n1 = await pn.evaluate(() => App.info().nudge + '/' + document.getElementById('helpBtn').classList.contains('nudge'));
  await sleep(1200); const n2 = await pn.evaluate(() => App.info().nudge + '/' + !!document.querySelector('.spot')); await pn.screenshot({ path: path.join(OUT, 'nudge.png') });
  await pn.mouse.move(300, 300); await pn.mouse.down(); await pn.mouse.up(); const n3 = await pn.evaluate(() => App.info().nudge + '/' + !!document.querySelector('.spot')); await pn.close();
  // late: the end button shows in the main lesson after 50 minutes; she can go to the end questions and come back to the same step
  await p.goto('about:blank'); await p.goto(url('new-fast-late'));
  for (let q = 0; q < 160; q++) { const i = await info(); if (i.scr !== (await p.evaluate(() => App.st().scr)) ) break; if (await p.evaluate(i2 => window.Lesson && Lesson.lateAt ? Lesson.lateAt(i2) : i2.scr === 'door' && i2.extra.i >= 2, i)) break; await auto(); await sleep(15); }
  await auto(); const place = () => p.evaluate(() => { if (window.Lesson && Lesson.place) return Lesson.place(); const s = App.st(); return JSON.stringify([s.scr, s.d, s.i, s.w, s.x]); });
  const mid = await place(), midI = await info();
  const endShown = await p.evaluate(() => !document.getElementById('endBtn').hidden);
  await act('#endBtn'); const at = (await info()).scr; await snap('late|jumped');
  await act('#endBtn'); const quick = (await place()) === mid ? 'kept' : 'LOST';
  await act('#endBtn'); for (let q = 0; q < 40 && (await info()).scr !== 'e-done'; q++) { await auto(); await sleep(15); }
  await snap('late|e-done'); const bb = await p.$('#stage [data-act]'); if (bb) await bb.click(); const back = await info();
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  const skip = r => r.quiz || /^e-|^late/.test(r.tag);
  const over = report.filter(r => r.words > 25 && !skip(r)), long = report.filter(r => r.long && r.long.length && !skip(r)), fit = report.filter(r => r.bad && r.bad.length), scroll = report.filter(r => r.scrollH > H), noHelp = report.filter(r => r.helpOK === false);
  console.log(`${W}x${H} who=${WHO}${WRONG ? ' wrong-first' : ''}: screens ${report.length} · ended ${ended} · back from end to ${backTo} · page errors ${errs.length} ${errs.slice(0, 3).join(' | ')}`);
  console.log('STUCK:', report.filter(r => /^STUCK/.test(r.tag)).map(r => r.tag).join(', ') || 'none');
  console.log('over 25 words:', over.map(r => r.tag + '=' + r.words).join('; ') || 'none');
  console.log('long sentences:', long.map(r => r.tag + ': ' + r.long.join(' / ')).join('; ') || 'none');
  console.log('button overflow:', fit.map(r => r.tag + ': ' + r.bad.join(',')).join('; ') || 'none', '· sideways scroll:', report.filter(r => r.hOver).map(r => r.tag).join('; ') || 'none');
  console.log('off the side:', report.filter(r => r.clip && r.clip.length).map(r => r.tag + ': ' + r.clip.join(',')).join('; ') || 'none');
  console.log('page taller than window:', scroll.map(r => r.tag + '=' + r.scrollH).join('; ') || 'none');
  console.log('broken text (undefined, NaN, {x}):', report.filter(r => r.broken).map(r => r.tag).join('; ') || 'none');
  const hb = report.filter(r => r.help && r.help.bad.length);
  console.log('help faults:', hb.map(r => r.tag + ': ' + r.help.bad.join(', ')).join('; ') || 'none');
  console.log('tags:', JSON.stringify(report.reduce((a, r) => { if (r.help && r.help.tag) a[r.help.tag] = (a[r.help.tag] || 0) + 1; return a; }, {})));
  console.log('Stuck button missing or small:', noHelp.length, '· nudge (want 1/true, 2/true, 0/false):', n1, n2, n3);
  console.log('late exit: end button shown', endShown, '· from', midI.scr, JSON.stringify(midI.extra && (midI.extra.step || [midI.extra.d, midI.extra.i])), 'to', at, '· quick back', quick, '· back after end to', back.scr, JSON.stringify(back.extra && (back.extra.step || [back.extra.d, back.extra.i])), (await place()) === mid ? 'place kept' : 'PLACE LOST');
  await b.close();
})();
