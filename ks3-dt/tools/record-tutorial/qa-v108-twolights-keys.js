/* KS3 DT V108 · the lighthouse (J3 L5): the 1 Dec live walk (F-J3L5-15; V109 adds F-J3L5-16, the fault cards on Name;
   V110 adds F-J3L5-17, the way out of the code box on Fix: Tab and Shift+Tab move on, Escape goes to RUN, Enter runs).
   The click-the-line pickers take the keyboard too. A pupil who presses Tab reaches each line she can pick, the focus shows,
   and Enter or Space picks the line, both on the warm-up ("Remember: a function") and in the code box on Point.
   CONTROL=1 ROOT=<main's platform folder>: the [engine] checks must go RED.
   NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v108-twolights-keys.js */
const puppeteer = require('puppeteer');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.env.ROOT || path.join(__dirname, '..', '..', 'platform'));
const PORT = +process.env.PORT || 8797;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const HOST = `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;overflow:hidden">
<iframe id="f" style="border:0;width:100vw;height:100vh;display:block"></iframe><script>
var q = new URLSearchParams(location.search);
document.getElementById('f').src = '/assets/twolights/hour.html?speed=' + (q.get('speed') || 10) + '#' + encodeURIComponent(JSON.stringify({ stage: q.get('stage') || 'story' }));
window.replies = {}; window.msgs = [];
addEventListener('message', function (e) { var m = e.data; if (!m || m.tl !== 1) return; msgs.push(m.type); if (m.type === 'stuck') replies[m.id] = m.shown; });
var n = 0;
window.ask = function () { var id = ++n; document.getElementById('f').contentWindow.postMessage({ tl: 1, type: 'stuck', id: id }, '*');
  return new Promise(function (r) { var t = 0, i = setInterval(function () { if (id in replies || ++t > 20) { clearInterval(i); r(id in replies ? replies[id] : 'no answer'); } }, 50); }); };
window.pairUp = function (p) { document.getElementById('f').contentWindow.postMessage({ tl: 1, type: 'pair', pair: p }, '*'); };
</script></body></html>`;
function serve() {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const u = q.url.split('?')[0];
      if (u === '/__host.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(HOST); }
      const f = path.join(ROOT, decodeURIComponent(u));
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(PORT, () => res(s));
  });
}
let pass = 0, fail = 0;
const check = (c, msg, kind) => { if (c) pass++; else fail++; console.log((c ? '  ok    ' : '  FAIL  ') + '[' + (kind || 'engine') + '] ' + msg); return c; };
async function fclick(f, sel, ms) { await f.waitForSelector(sel, { visible: true, timeout: ms || 8000 }); await f.evaluate(s => document.querySelector(s).click(), sel); await sleep(150); }
async function open(browser, stage, errs) {
  const p = await browser.newPage(); await p.setViewport({ width: 1366, height: 680 });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/__host.html?stage=${stage}`, { waitUntil: 'load' });
  let f = null; for (let i = 0; i < 60 && !f; i++) { f = p.frames().find(x => x.url().includes('twolights/hour.html')); if (!f) await sleep(100); }
  await f.waitForFunction(() => window.SameLightDebug, { timeout: 10000 });
  return { p, f };
}
// what beats now (the class stays on for about a second)
const beating = f => f.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.tlbeat'), e => (e.id ? '#' + e.id : '') + '.' + (e.className.baseVal == null ? e.className : '').split(' ').join('.') + ' ' + (e.getAttribute('data-act') || e.getAttribute('data-x') || '')));

// press Tab until a line with data-n=n has the focus (a real keyboard walk, no focus() calls)
async function tabTo(p, f, sel, n, max) {
  for (let i = 0; i < (max || 25); i++) {
    await p.keyboard.press('Tab'); await sleep(60);
    const at = await f.evaluate(s => { const a = document.activeElement; return a && a.matches && a.matches(s) ? a.getAttribute('data-n') : null; }, sel);
    if (at === String(n)) return i + 1;
  }
  return 0;
}
(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  const errs = [];
  try {
    const { p, f } = await open(browser, 'story', errs);
    await p.setViewport({ width: 1366, height: 625 });
    await fclick(f, 'button[data-act="horn"]'); await fclick(f, 'button[data-act="yes"]');
    await p.evaluate(() => window.pairUp({ room: 'solo' + Math.random().toString(36).slice(2, 8), seat: 'A', mode: 'solo' }));
    for (let i = 0; i < 80; i++) {
      const w = await f.evaluate(() => { const tr = document.getElementById('tour'); if (tr && tr.classList.contains('show')) return 'tour';
        const b = document.querySelector('#page.show button[data-act="pair"], #page.show button[data-act="cold"]'); if (b) { b.click(); return 'b'; } return 'wait'; });
      if (w === 'tour') break; await sleep(400);
    }
    for (let i = 0; i < 8; i++) {
      const up = await f.evaluate(() => { const tr = document.getElementById('tour'); return !!(tr && tr.classList.contains('show')); });
      if (!up) break; await fclick(f, '#tcard button'); await sleep(100);
    }
    console.log('\n1. Remember: a function (the warm-up)');
    await f.waitForSelector('#page.show .prog.ask', { timeout: 10000 });
    const lines = await f.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.prog.ask .ln'), e => e.getAttribute('tabindex') + '/' + e.getAttribute('role')));
    check(lines.length === 4 && lines.every(x => x === '0/button'), 'each line she can pick takes the focus (' + JSON.stringify(lines) + ')');
    // start from the frame's body, as a pupil does after clicking the page
    await f.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
    const tabs = await tabTo(p, f, '.prog.ask .ln', 4);
    check(tabs > 0, 'Tab reaches line 4 (' + tabs + ' presses)');
    const ring = await f.evaluate(() => { const a = document.activeElement; if (!a || !a.classList.contains('ln')) return 'no focus'; const cs = getComputedStyle(a); return cs.outlineStyle + ' ' + cs.outlineWidth; });
    check(/solid 3px/.test(ring), 'the focused line shows a ring (' + ring + ')');
    if (tabs) { await p.keyboard.press('Enter'); await sleep(300); }
    const pick = await f.evaluate(() => ({ pick: SameLightDebug.L.r1.pick, verdict: (document.querySelector('#page.show .verdict') || {}).textContent || '' }));
    check(pick.pick === 4 && pick.verdict.length > 0, 'Enter on line 4 picks it and the answer shows (' + JSON.stringify(pick) + ')');
    const after = await f.evaluate(() => document.querySelectorAll('.prog .ln[tabindex]').length);
    check(after === 0, 'after the pick the lines no longer take the focus (' + after + ')');
    await fclick(f, 'button[data-act="r1"]');
    await f.waitForFunction(() => SameLightDebug.state().phase !== 'pre1', { timeout: 10000 });
    if (await f.evaluate(() => SameLightDebug.state().phase === 'w1')) { await f.waitForSelector('#page.show button[data-act="skip"]', { timeout: 6000 }); await fclick(f, 'button[data-act="skip"]'); }
    console.log('\n2. Point: the code box');
    await f.waitForFunction(() => { const x = SameLightDebug.state(); return x.ch && x.ch.fault; }, { timeout: 40000 });
    if (await f.evaluate(() => SameLightDebug.state().ch.fault.step === 'run')) {
      await f.waitForFunction(() => !document.getElementById('card').classList.contains('show') && !document.getElementById('run').disabled, { timeout: 15000 });
      await fclick(f, '#run');
      await f.waitForFunction(() => SameLightDebug.state().ch.fault.step !== 'run', { timeout: 15000 });
    }
    await f.waitForFunction(() => SameLightDebug.state().ch.fault.step === 'point' && !document.getElementById('card').classList.contains('show'), { timeout: 20000 });
    const vl = await f.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#view .ln'), e => e.getAttribute('tabindex')));
    check(vl.length > 0 && vl.every(x => x === '0'), 'on Point every code line takes the focus (' + vl.length + ' lines)');
    await f.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
    const t2 = await tabTo(p, f, '#view .ln', 2, 40);
    check(t2 > 0, 'Tab reaches code line 2 (' + t2 + ' presses)');
    if (t2) { await p.keyboard.press(' '); await sleep(700); }
    const pk = await f.evaluate(() => { const x = SameLightDebug.state(), fl = x.ch.fault; return { pick: fl.picks[SameLightDebug.seat], wrong: fl.wrongAgreed, step: fl.step }; });
    check(pk.pick === 2 || pk.wrong === true, 'Space on line 2 points at it (solo: a wrong line is answered at once) (' + JSON.stringify(pk) + ')');
    const kept = await f.evaluate(() => { const a = document.activeElement; return a && a.classList && a.classList.contains('ln') ? a.getAttribute('data-n') : (a ? a.tagName : 'none'); });
    check(kept === '2', 'after the answer the focus stays on line 2, so she can Tab on (' + kept + ')');
    const right = await f.evaluate(() => SameLightDebug.state().ch.fault.right);
    let t3 = 0;
    for (let i = 0; i < 12 && kept === '2'; i++) { await p.keyboard.press('Tab'); await sleep(60); const at = await f.evaluate(() => { const a = document.activeElement; return a && a.classList && a.classList.contains('ln') ? a.getAttribute('data-n') : null; }); if (at === String(right)) { t3 = i + 1; break; } }
    check(t3 > 0, 'Tab goes on from line 2 to the faulty line ' + right + ' (' + t3 + ' presses)');
    if (t3) { await p.keyboard.press('Enter'); await sleep(900); }
    const moved = await f.evaluate(() => SameLightDebug.state().ch.fault.step);
    check(moved !== 'point', 'Enter on the faulty line answers Point and the fault moves on (step ' + moved + ')');
    console.log('\n3. Fix: out of the code box by keyboard (F-J3L5-17)');
    check(moved === 'fix', 'solo: Point leads to Fix (' + moved + ')', 'setup');
    if (moved === 'fix') {
      await f.waitForFunction(() => !document.getElementById('ed').classList.contains('hide') && !document.getElementById('card').classList.contains('show'), { timeout: 8000 });
      await f.evaluate(() => { const e = document.getElementById('ed'); e.selectionStart = e.selectionEnd = 0; document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
      let te = 0;
      for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); await sleep(60); if (await f.evaluate(() => document.activeElement && document.activeElement.id === 'ed')) { te = i + 1; break; } }
      check(te > 0, 'Tab reaches the code box (' + te + ' presses)', 'setup');
      const w0 = await f.evaluate(() => document.getElementById('ed').value);
      await p.keyboard.press('Tab'); await sleep(120);
      const thru = await f.evaluate(() => ({ at: document.activeElement ? document.activeElement.id || document.activeElement.tagName : 'none', v: document.getElementById('ed').value }));
      check(thru.at !== 'ed' && thru.v === w0, 'Tab straight through the code box, without typing, moves on and types nothing (focus ' + thru.at + ')');
      // her fix, typed (the typing itself is the browser's; the keys under test are Tab, Shift+Tab and Escape)
      const v0 = await f.evaluate(() => { const e = document.getElementById('ed'); e.focus(); e.value = e.value.replace('lampp_on()', 'lamp_on()'); e.dispatchEvent(new Event('input', { bubbles: true }));
        const at = e.value.indexOf('lamp_on()\n') >= 0 ? e.value.indexOf('lamp_on()\n') + 9 : e.value.lastIndexOf('lamp_on()') + 9; e.selectionStart = e.selectionEnd = at; return e.value; });
      await sleep(500);
      await f.waitForFunction(() => !document.getElementById('run').disabled, { timeout: 8000 });
      await p.keyboard.press('Tab'); await sleep(120);
      const out = await f.evaluate(() => ({ at: document.activeElement ? document.activeElement.id || document.activeElement.tagName : 'none', v: document.getElementById('ed').value }));
      check(out.at === 'run' && out.v === v0, 'after her typing, Tab leaves the code box for RUN and types nothing (focus ' + out.at + ', changed ' + (out.v !== v0) + ')');
      // Tab in a line's indent still indents
      const ind = await f.evaluate(() => { const e = document.getElementById('ed'); e.focus(); const i = e.value.indexOf('\n    ') + 1; e.selectionStart = e.selectionEnd = i - 1; return { i: i, len: e.value.length }; });
      await p.keyboard.press('ArrowRight'); await sleep(60);   // she moves to the start of the line herself
      await p.keyboard.press('Tab'); await sleep(120);
      const ind2 = await f.evaluate(() => { const e = document.getElementById('ed'); return { at: document.activeElement.id, len: e.value.length, caret: e.selectionStart }; });
      check(ind.i > 0 && ind2.at === 'ed' && ind2.len === ind.len + 4 && ind2.caret === ind.i + 4, 'Tab at the start of a line still indents it by four spaces (' + JSON.stringify(ind2) + ')');
      await f.evaluate((v) => { const e = document.getElementById('ed'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.selectionStart = e.selectionEnd = 0; }, v0);
      await sleep(300);
      await p.keyboard.down('Shift'); await p.keyboard.press('Tab'); await p.keyboard.up('Shift'); await sleep(120);
      const back = await f.evaluate(() => ({ at: document.activeElement ? document.activeElement.id || document.activeElement.tagName : 'none', v: document.getElementById('ed').value }));
      check(back.at !== 'ed' && back.v === v0, 'Shift+Tab leaves the code box backwards and types nothing (focus ' + back.at + ')');
      await f.evaluate(() => { const e = document.getElementById('ed'); e.focus(); e.selectionStart = e.selectionEnd = 0; });
      await p.keyboard.press('Escape'); await sleep(120);
      const esc = await f.evaluate(() => document.activeElement ? document.activeElement.id || document.activeElement.tagName : 'none');
      check(esc === 'run', 'Escape in the code box goes straight to RUN (focus ' + esc + ')');
      const ring = await f.evaluate(() => { const b = document.getElementById('run'), c = getComputedStyle(b); return c.outlineStyle + ' ' + c.outlineWidth; });
      check(/solid 3px/.test(ring), 'RUN shows the ring when she lands on it (' + ring + ')');
      if (esc === 'run') { await p.keyboard.press('Enter'); await sleep(300); } else await fclick(f, '#run');
      await f.waitForFunction(() => SameLightDebug.state().ch.fault.step !== 'fix', { timeout: 15000 }).catch(() => {});
      const ran = await f.evaluate(() => SameLightDebug.state().ch.fault.step);
      check(ran === 'name', 'Enter on RUN runs her fix and the fault moves to Name (step ' + ran + ')');
    }
    console.log('\n4. Name: the fault cards (F-J3L5-16)');
    await f.waitForFunction(() => { const fl = SameLightDebug.state().ch.fault; return fl.step === 'name' && !fl.name; }, { timeout: 15000 });
    await f.waitForFunction(() => document.querySelectorAll('#cards .fcard.pick').length === 3, { timeout: 8000 });
    const cv = await f.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#cards .fcard'), e => e.getAttribute('tabindex') + '/' + e.getAttribute('role')));
    check(cv.length === 3 && cv.every(x => x === '0/button'), 'each fault card she can pick takes the focus (' + JSON.stringify(cv) + ')');
    const kind = await f.evaluate(() => SameLightDebug.state().ch.fault.kind);
    let tc = 0;
    await f.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
    for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); await sleep(60); const at = await f.evaluate(() => { const a = document.activeElement; return a && a.classList && a.classList.contains('fcard') ? a.getAttribute('data-card') : null; }); if (at === kind) { tc = i + 1; break; } }
    check(tc > 0, 'Tab reaches the ' + kind + ' card (' + tc + ' presses)');
    const cring = await f.evaluate(() => { const a = document.activeElement, c = getComputedStyle(a); return c.outlineStyle + ' ' + c.outlineWidth; });
    check(/solid 3px/.test(cring), 'the focused card shows a ring (' + cring + ')');
    const before = await f.evaluate(() => { const x = SameLightDebug.state(); return { fixed: x.fixedCount, coins: x.coins, id: x.ch.fault.id }; });
    if (tc) { await p.keyboard.press('Enter'); await sleep(250); }
    const nm = await f.evaluate((b) => { const x = SameLightDebug.state(), fl = x.ch.fault, n = fl.id === b.id ? fl.name : null; return { card: n ? n.card : null, right: n ? n.right : null, fixed: x.fixedCount, coins: x.coins, wasFixed: b.fixed, wasCoins: b.coins }; }, before);
    check(nm.fixed === nm.wasFixed + 1 && nm.coins === nm.wasCoins + 1 && (nm.card === null || (nm.card === kind && nm.right === true)), 'Enter on the right card names the fault: fixed and coins go up by one (' + JSON.stringify(nm) + ')');
    const cafter = await f.evaluate(() => document.querySelectorAll('#cards .fcard[tabindex]').length);
    check(cafter === 0, 'after naming, the cards no longer take the focus (' + cafter + ')');
    const bring = await f.evaluate(() => { const b = document.getElementById('pausebtn'); b.focus(); const c = getComputedStyle(b); return c.outlineStyle + ' ' + c.outlineWidth; });
    check(/solid 3px/.test(bring), 'a focused button shows a clear ring too (' + bring + ')');
    check(errs.length === 0, 'no page errors (' + errs.join(' | ') + ')', 'setup');
  } catch (e) { check(false, 'crashed: ' + e.message, 'setup'); }
  await browser.close(); srv.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
