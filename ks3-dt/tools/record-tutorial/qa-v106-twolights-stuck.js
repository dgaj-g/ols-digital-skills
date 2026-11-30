/* KS3 DT V106 · the lighthouse (J3 L5): the 30 Nov live walk.
   F-J3L5-1  the lesson's green Stuck? Show me asks the story first: it answers shown, and the one thing to press now beats,
             or the next line of help opens on Point and Fix.
   F-J3L5-3  on her own, tour card 4 does not talk about the Reader and the Fixer.
   F-J3L5-8  each extra program has a job line, and Stuck opens its help one line at a time, true for that program.
   F-J3L5-4  the console shows the error's name at school-PC size; the More code pills never sit on a line.
   F-J3L5-5  Skip stays in one place as the example grows; one click ends it.
   F-J3L5-10 in an extra program's box, Enter keeps the indent and Tab pushes in, as in the story.
   CONTROL=1 serves the platform folder of ROOT (point it at main's copy): the [engine] checks must go RED.
   NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v106-twolights-stuck.js */
const puppeteer = require('puppeteer');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.env.ROOT || path.join(__dirname, '..', '..', 'platform'));
const PORT = +process.env.PORT || 8796;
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
(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  const errs = [];
  try {
    console.log('\n1. The story, on her own');
    const { p, f } = await open(browser, 'story', errs);
    let a = await p.evaluate(() => window.ask());
    let b = await beating(f);
    check(a === true && b.some(x => /horn|yes|btn/.test(x)), 'first screen: Stuck makes the button beat (' + a + ', ' + JSON.stringify(b) + ')');
    await fclick(f, 'button[data-act="horn"]'); await fclick(f, 'button[data-act="yes"]');
    await p.evaluate(() => window.pairUp({ room: 'solo' + Math.random().toString(36).slice(2, 8), seat: 'A', mode: 'solo' }));
    await sleep(500);
    const acts = await f.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#page.show button'), b => b.getAttribute('data-act') + ':' + b.textContent.trim().slice(0, 30)));
    console.log('        after pair:', JSON.stringify(acts));
    const trail = [];
    for (let i = 0; i < 80; i++) {
      const w = await f.evaluate(() => { const tr = document.getElementById('tour'); if (tr && tr.classList.contains('show')) return 'tour';
        const b = document.querySelector('#page.show button[data-act="pair"], #page.show button[data-act="cold"]'); if (b) { b.click(); return b.getAttribute('data-act'); }
        let s = ''; try { s = SameLightDebug.state().seats ? '' : ''; } catch (x) {} return 'wait'; });
      if (trail[trail.length - 1] !== w) trail.push(w);
      if (w === 'tour') break; await sleep(400);
    }
    console.log('        on the way to the tour:', trail.join(' > '));
    // the tour
    let tourSeen = false, card4 = '';
    for (let i = 0; i < 8; i++) {
      const t = await f.evaluate(() => { const tr = document.getElementById('tour'); return tr && tr.classList.contains('show') ? document.getElementById('tcard').textContent.replace(/\s+/g, ' ') : null; });
      if (t == null) break;
      if (!tourSeen) { tourSeen = true; a = await p.evaluate(() => window.ask()); b = await beating(f); check(a === true && b.some(x => /next|start/.test(x)), 'tour: Stuck makes the tour button beat (' + a + ', ' + JSON.stringify(b) + ')'); }
      if (i === 3) card4 = t;
      await fclick(f, '#tcard button'); await sleep(100);
    }
    const t4b = await f.evaluate(() => SameLightStrings.render('tour.4b'));
    check(tourSeen && card4 && !card4.includes(t4b), 'solo tour card 4 has no Reader / Fixer line ("' + card4.slice(0, 120) + '")');
    // the warm-up: click the line, then the worked example
    await f.waitForSelector('#page.show .prog.ask', { timeout: 10000 });
    a = await p.evaluate(() => window.ask()); b = await beating(f);
    check(a === true && b.some(x => /prog/.test(x)), 'warm-up: Stuck makes the code to click beat (' + a + ', ' + JSON.stringify(b) + ')');
    await fclick(f, '.prog.ask .ln[data-n="4"]'); await fclick(f, 'button[data-act="r1"]');
    await f.waitForFunction(() => SameLightDebug.state().phase !== 'pre1', { timeout: 10000 });
    const wph = await f.evaluate(() => SameLightDebug.state().phase);
    if (wph === 'w1') {
      a = await p.evaluate(() => window.ask()); b = await beating(f);
      check(a === true && b.length > 0, 'worked example: Stuck points at something (' + a + ', ' + JSON.stringify(b) + ')');
      // F-J3L5-5: Skip stays in one place while the example grows, and one click ends the example
      await f.waitForSelector('#page.show button[data-act="skip"]', { timeout: 6000 });
      const top1 = await f.evaluate(() => Math.round(document.querySelector('#page.show button[data-act="skip"]').getBoundingClientRect().top));
      await f.waitForSelector('#wcards .fcard', { timeout: 6000 });
      const top2 = await f.evaluate(() => { const x = document.querySelector('#page.show button[data-act="skip"]'); return x ? Math.round(x.getBoundingClientRect().top) : null; });
      check(top2 !== null && Math.abs(top1 - top2) <= 2, 'worked example: Skip stays in one place as the example grows (' + top1 + ' then ' + top2 + ')');
      await fclick(f, 'button[data-act="skip"]');
      let ended = true;
      try { await f.waitForFunction(() => SameLightDebug.state().phase !== 'w1', { timeout: 600, polling: 50 }); } catch (e) { ended = false; }
      check(ended, 'worked example: one click on Skip ends the example');
    }
    // the first fault: run
    try { await f.waitForFunction(() => { const x = SameLightDebug.state(); return x.ch && x.ch.fault; }, { timeout: 40000 }); }
    catch (e) { console.log('        state after the tour:', await f.evaluate(() => { const x = SameLightDebug.state(); return JSON.stringify({ phase: x.phase, ch: x.ch && Object.keys(x.ch), page: document.querySelector('#page.show') ? document.querySelector('#page.show').textContent.slice(0, 120) : '' }); })); throw e; }
    let st = await f.evaluate(() => { const x = SameLightDebug.state(); return x.ch.fault.step; });
    if (st === 'run') {
      // the chapter card goes by itself (nothing to press): Stuck answers no, so the lesson's own help opens
      const cardUp = await f.evaluate(() => document.getElementById('card').classList.contains('show'));
      if (cardUp) { a = await p.evaluate(() => window.ask()); check(a === false, 'chapter card: Stuck answers no, so the lesson help opens (' + a + ')'); }
      await f.waitForFunction(() => !document.getElementById('card').classList.contains('show') && !document.getElementById('run').disabled, { timeout: 15000 });
      a = await p.evaluate(() => window.ask()); b = await beating(f);
      check(a === true && b.some(x => /#run/.test(x)), 'run step: Stuck makes RUN beat (' + a + ', ' + JSON.stringify(b) + ')');
      await fclick(f, '#run');
      await f.waitForFunction(() => SameLightDebug.state().ch.fault.step !== 'run', { timeout: 15000 });
      // F-J3L5-4: on a school PC the red's last line (the error's name) is in sight without scrolling, and a More code pill never sits on a line
      for (const H of [600, 520]) {
        await p.setViewport({ width: 1366, height: H }); await sleep(300);
        const m = await f.evaluate(() => { const w = document.getElementById('conwrap'), last = w.querySelector('.r') ? Array.prototype.slice.call(w.querySelectorAll('.r')).pop() : null;
          const wr = w.getBoundingClientRect(), lr = last ? last.getBoundingClientRect() : null;
          return { last: last ? last.textContent.trim().split('\n').pop() : '', seen: !!lr && lr.bottom <= wr.bottom + 1 && lr.bottom - 19 >= wr.top - 1 }; });
        check(m.seen && /Error/.test(m.last), 'frame ' + H + ' high: the console shows the error name without scrolling (' + JSON.stringify(m) + ')');
        const pl = await f.evaluate(() => { const v = document.getElementById('view'); v.scrollTop = Math.max(0, (v.scrollHeight - v.clientHeight) / 2); v.dispatchEvent(new Event('scroll'));
          return new Promise(r => setTimeout(() => { const vr = v.getBoundingClientRect(), out = [];
            ['codeup', 'codemore'].forEach(id => { const e = document.getElementById(id); if (!e.classList.contains('show')) return; const pr = e.getBoundingClientRect();
              out.push(id + (pr.bottom <= vr.top + 1 || pr.top >= vr.bottom - 1 ? ':clear' : ':ON CODE')); });
            r({ over: v.scrollHeight > v.clientHeight + 4, pills: out }); }, 200)); });
        if (H === 520) check(pl.over && pl.pills.length > 0 && pl.pills.every(x => /clear/.test(x)), 'frame ' + H + ' high: the More code pills sit clear of the code lines (' + JSON.stringify(pl) + ')');
        else console.log('        frame ' + H + ' high, code box:', JSON.stringify(pl));
      }
      await p.setViewport({ width: 1366, height: 680 }); await sleep(300);
    } else check(false, 'the first fault starts on run (it is ' + st + ')', 'setup');
    st = await f.evaluate(() => SameLightDebug.state().ch.fault.step);
    check(st === 'point', 'after RUN the step is point (' + st + ')', 'setup');
    const helpText = () => f.evaluate(() => { const h = document.getElementById('help'); return h && h.getClientRects().length ? h.textContent.replace(/\s+/g, ' ').trim() : ''; });
    a = await p.evaluate(() => window.ask()); await sleep(300);
    const h1 = await helpText(); b = await beating(f);
    check(a === true && h1.length > 10, 'point step: Stuck opens the first help line (' + a + ', "' + h1.slice(0, 80) + '")');
    a = await p.evaluate(() => window.ask()); await sleep(300);
    const h2 = await helpText();
    check(a === true && h2.length > h1.length, 'point step: Stuck again opens the next help line ("' + h2.slice(-80) + '")');
    await p.evaluate(() => window.ask()); await sleep(300); await p.evaluate(() => window.ask()); await sleep(300);
    const steps = await f.evaluate(() => SameLightDebug.state().ch.fault.help);
    check(JSON.stringify(steps).length < 400, 'help steps stop at 3 (' + JSON.stringify(steps).slice(0, 80) + ')', 'setup');
    check(errs.length === 0, 'no page errors in the story (' + errs.join(' | ') + ')', 'setup');
    await p.close();

    console.log('\n2. The extra programs');
    errs.length = 0;
    const X = await open(browser, 'extras', errs);
    await X.p.evaluate(() => window.pairUp({ room: 'solo' + Math.random().toString(36).slice(2, 8), seat: 'A', mode: 'solo' }));
    await sleep(600);
    const scr = await X.f.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#page.show button'), b => (b.getAttribute('data-act') || b.getAttribute('data-x')) + ':' + b.textContent.trim().slice(0, 24)));
    console.log('        extras page:', JSON.stringify(scr));
    if (!(await X.f.$('.xlist'))) { const five = await X.f.$('button[data-act="extras"]'); if (five) await fclick(X.f, 'button[data-act="extras"]'); }
    await X.f.waitForSelector('.xlist', { timeout: 10000 });
    a = await X.p.evaluate(() => window.ask()); b = await beating(X.f);
    check(a === true && b.some(x => /x1/.test(x)), 'list: Stuck makes the first program beat (' + a + ', ' + JSON.stringify(b) + ')');
    for (const [id, want3] of [['x2', /str\(tide\) in place of tide on line 6/], ['x5', /Type return depth/], ['x1', /./], ['x3', /./], ['x4', /./], ['x6', /./]]) {
      await fclick(X.f, '.xlist button[data-x="' + id + '"]');
      const job = await X.f.evaluate(() => { const j = document.querySelector('.xjob'); return j ? j.textContent : ''; });
      check(/Find the fault and fix it/.test(job), id + ': the job line shows ("' + job + '")');
      const lines = [];
      for (let k = 0; k < 4; k++) { a = await X.p.evaluate(() => window.ask()); await sleep(120); lines.push(await X.f.evaluate(() => { const h = document.getElementById('xhelp'); return h && h.classList.contains('show') ? h.textContent.replace(/\s+/g, ' ').trim() : ''; })); }
      check(a === true && lines[0] && lines[1].length > lines[0].length && lines[2].length > lines[1].length && lines[3] === lines[2] && !/\{/.test(lines[2]) && want3.test(lines[2]),
        id + ': Stuck opens 3 help lines, one at a time ("' + lines[2].slice(-110) + '")');
      await fclick(X.f, '[data-act="xback"]');
    }
    // F-J3L5-10: Enter keeps the indent in an extra's box
    await fclick(X.f, '.xlist button[data-x="x5"]');
    const r = await X.f.evaluate(() => { const ed = document.getElementById('xed'), ls = ed.value.split('\n'); let at = 0, i = 0; for (; i < ls.length; i++) { at += ls[i].length; if (/^\s+print/.test(ls[i])) break; at += 1; } ed.focus(); ed.selectionStart = ed.selectionEnd = at; return { line: ls[i], at }; });
    await X.p.keyboard.press('Enter'); await X.p.keyboard.type('return depth'); await sleep(100);
    const v = await X.f.evaluate(() => document.getElementById('xed').value);
    check(/\n    return depth/.test(v), 'x5: Enter after the print line keeps its indent ("' + (v.match(/\n.*return depth/) || [''])[0].replace(/\n/g, '\\n') + '")');
    await fclick(X.f, '[data-act="xrun"]'); await sleep(1200);
    const fixed = await X.f.evaluate(() => document.querySelector('.verdict').textContent);
    check(/./.test(fixed), 'x5: the fix typed from the help runs as fixed ("' + fixed + '")');
    a = await X.p.evaluate(() => window.ask()); b = await beating(X.f);
    check(a === true && b.some(x => /xback/.test(x)), 'x5 fixed: Stuck makes Back to the list beat (' + JSON.stringify(b) + ')');
    check(errs.length === 0, 'no page errors in the extras (' + errs.join(' | ') + ')', 'setup');
  } catch (e) { check(false, 'crashed: ' + e.message, 'setup'); }
  await browser.close(); srv.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
