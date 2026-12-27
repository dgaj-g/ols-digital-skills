/* qa-beacon-25nov — the platform's help button says "Stuck? Show me" and never covers a control.
   25 Nov 2026 live walks, his standard ("obvious Stuck? Show me help, never a bare ?"): the round gold
   "?" in the corner became a labelled green button, the same words and green as the J3 L6 and L7 hours.
   A wider button can sit on top of things the round one missed, so this walks EVERY lesson of every
   year, every part of each lesson (opened as a finished lesson so the rail can jump), at four screen
   sizes, scrolls each screen to the bottom (where a covered button cannot be scrolled out from under it)
   and checks:
     - the hub and every lesson part: the button reads "Stuck? Show me", its words fit, it is on screen;
     - the Night Desk, the J3 L7 hour and the J1 L6 operation, contest and extra jobs (own-help-frame, V101):
       their own green Stuck? on every screen, so it is not shown (and J2 L5 The Search, search-frame, from 3 Dec 2026); V102: the L6 door too (it has its own job line
       and green Stuck? Show me: the 29 Nov live walk saw two), and every L6 page must show its own one;
     - nothing a pupil can click (in the page or inside an hour's frame) is underneath it;
     - clicking it opens the help box, named for the part she is on.
   CONTROL=1 serves origin/main's index.html, app.js and style.css: the bare "?" must fail.
   CONTROL_DOOR=<ref> serves that ref's engines.js (V101: 848f81b3): the L6 door's two Stuck? buttons must fail.
   Run: NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-beacon-25nov.js [--port=8862] [--shots=DIR] */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..'), PORT = +arg('port', process.env.KS3DT_OWN_PORT || 8862), CONTROL = process.env.CONTROL === '1';
const SHOTS = arg('shots', '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let PASS = 0; const FAILS = [];
const check = (ok, msg) => { if (ok) PASS++; else { FAILS.push(msg); console.log('  FAIL  ' + msg); } };
const OLD = {}; const CONTROL_DOOR = process.env.CONTROL_DOOR || '';
if (CONTROL_DOOR) OLD['engines.js'] = execFileSync('git', ['show', CONTROL_DOOR + ':ks3-dt/platform/engines.js'], { cwd: ROOT, maxBuffer: 1 << 27 });
if (CONTROL) ['index.html', 'app.js', 'style.css'].forEach(f => { OLD[f] = execFileSync('git', ['show', 'origin/main:ks3-dt/platform/' + f], { cwd: ROOT, maxBuffer: 1 << 27 }); });
const SIZES = arg('sizes', '1366x625,1280x720,1920x1080,1024x768').split(',').map(s => s.split('x').map(Number));
const YEARS = [['j1', 'Demo-8A', 'anya'], ['j2', 'Demo-9A', 'aoife'], ['j3', 'Demo-10A', 'orla']];

/* four screen sizes, each on its own: they run side by side, and one that loses its browser does not lose the rest */
/* 27 Dec 2026: the four sizes used to start a server each on the same port, so only the first one held it, and the first size to finish
   switched it off under the others (their last lessons then failed to open). One server now, started here and stopped when all four are done. */
const startServer = () => spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
if (!arg('sizes', '') && SIZES.length > 1) {
  const shared = startServer();
  Promise.all(SIZES.map(s => new Promise(done => {
    let out = ''; const p = require('child_process').spawn(process.execPath, [__filename, ...process.argv.slice(2), '--sizes=' + s.join('x'), '--served=1'], { env: process.env });
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); p.on('exit', c => { console.log(out); done(c); });
  }))).then(cs => { shared.kill(); const bad = cs.filter(c => c !== 0).length; console.log(bad ? 'FAIL: ' + bad + ' of the ' + cs.length + ' screen sizes' : 'ALL ' + cs.length + ' SCREEN SIZES PASS'); process.exit(bad ? 1 : 0); });
  return;
}

async function freshPage(browser, w, h, cls, who) {
  const page = await browser.newPage(); await page.setViewport({ width: w, height: h });
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.__errs = errs;
  if (CONTROL || CONTROL_DOOR) {
    await page.setRequestInterception(true);
    page.on('request', q => {
      const m = q.url().match(CONTROL_DOOR ? /\/platform\/(engines\.js)(\?|$)/ : /\/platform\/(index\.html|app\.js|style\.css)(\?|$)/);
      if (m) q.respond({ status: 200, contentType: m[1].endsWith('.css') ? 'text/css' : m[1].endsWith('.html') ? 'text/html' : 'text/javascript', body: OLD[m[1]] }); else q.continue();
    });
  }
  await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=${cls}&as=${who}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
  await sleep(700);
  /* every lesson open and finished, so each opens as a re-read whose rail can jump to any part */
  await page.evaluate(() => {
    const past = Date.now() - 3 * 864e5; App.state.locks = {}; App.state.me.L = {};
    (App.state.man.lessons || []).forEach(l => { App.state.locks[String(l.num)] = { u: past, on: 1 }; App.state.me.L[String(l.num)] = [2]; });
    App.state.absence = []; App.showHub();
  });
  await sleep(400);
  return page;
}

/* scroll everything to the bottom, then measure the button and what is under it */
const measure = (page) => page.evaluate(() => {
  const scrollAll = (doc) => {
    try {
      doc.defaultView.scrollTo(0, 1e7);
      Array.prototype.forEach.call(doc.querySelectorAll('*'), (e) => {
        const cs = doc.defaultView.getComputedStyle(e);
        if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 2) e.scrollTop = 1e7;
      });
    } catch (x) { /* cross-origin frame: nothing to scroll */ }
  };
  scrollAll(document);
  Array.prototype.forEach.call(document.querySelectorAll('iframe'), (f) => { try { scrollAll(f.contentDocument); } catch (x) {} });
  const b = document.getElementById('help-beacon');
  const cs = getComputedStyle(b);
  const shown = !b.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' && b.getClientRects().length > 0;
  const r = b.getBoundingClientRect();
  const out = {
    shown, text: b.textContent.trim(), fits: b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1,
    onScreen: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5,
    rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
    frame: (document.querySelector('[class*="-frame"]') || {}).className || '',
    /* V102: a J1 L6 page (door, operation, contest, extra jobs) and whether its own green Stuck? Show me is on screen */
    l6: Array.prototype.some.call(document.querySelectorAll('iframe'), (f) => /assets\/l6\//.test(f.src || '')),
    ownHelp: Array.prototype.some.call(document.querySelectorAll('iframe'), (f) => { try {
      const d = f.contentDocument, w = d.defaultView;
      return Array.prototype.some.call(d.querySelectorAll('button'), (x) => x.textContent.trim() === 'Stuck? Show me' && !x.closest('[hidden]')
        && x.getClientRects().length > 0 && w.getComputedStyle(x).visibility !== 'hidden' && w.getComputedStyle(x).display !== 'none');
    } catch (x) { return false; } }),
    under: [],
    /* since the job line came in (after 25 Nov), a part with a job line has its own green Stuck? Show me
       in that line, and body.sm-on hides the corner button by design */
    sm: document.body.classList.contains('sm-on'),
    jh: (() => { const j = document.getElementById('job-help'); if (!j) return { shown: false };
      const jc = getComputedStyle(j), jr = j.getBoundingClientRect();
      return { shown: j.getClientRects().length > 0 && jc.visibility !== 'hidden', text: j.textContent.trim(),
        fits: j.scrollWidth <= j.clientWidth + 1 && j.scrollHeight <= j.clientHeight + 1,
        onScreen: jr.left >= 0 && jr.top >= 0 && jr.right <= innerWidth + 0.5 && jr.bottom <= innerHeight + 0.5 }; })()
  };
  if (!shown) return out;
  const SEL = 'button, a[href], input, textarea, select, [role=button], [contenteditable=true], .rail-jump';
  const visible = (e, win) => {
    if (e === b || e.closest('[hidden]')) return false;
    const s = win.getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0 || s.pointerEvents === 'none') return false;
    const rr = e.getBoundingClientRect(); return rr.width > 2 && rr.height > 2;
  };
  const collect = (doc, dx, dy, where) => {
    const win = doc.defaultView;
    Array.prototype.forEach.call(doc.querySelectorAll(SEL), (e) => {
      if (!visible(e, win)) return;
      if (e.closest('.modal, .confirm-modal, [role=dialog]') && e.closest('[hidden]')) return;
      const q = e.getBoundingClientRect();
      const L = q.left + dx, T = q.top + dy, R = q.right + dx, B = q.bottom + dy;
      /* only what is actually on the screen can be covered */
      if (B <= 0 || T >= innerHeight || R <= 0 || L >= innerWidth) return;
      const ix = Math.min(R, r.right) - Math.max(L, r.left), iy = Math.min(B, r.bottom) - Math.max(T, r.top);
      if (ix > 1 && iy > 1) out.under.push(where + ' ' + (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className || '').split(' ')[0]) + ' "' + String(e.textContent || e.value || e.getAttribute('aria-label') || '').trim().slice(0, 30) + '"');
    });
  };
  collect(document, 0, 0, 'page');
  Array.prototype.forEach.call(document.querySelectorAll('iframe'), (f) => {
    const fr = f.getBoundingClientRect();
    if (!(fr.width > 2 && fr.height > 2)) return;
    try { if (f.contentDocument) collect(f.contentDocument, fr.left, fr.top, 'frame'); } catch (x) {}
  });
  return out;
});

(async () => {
  const srv = arg('served', '') ? null : startServer();
  await sleep(700);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  let parts = 0, hidden = 0, jobLine = 0, l6parts = 0;
  try {
    for (const [w, h] of SIZES) {
      console.log('\n== ' + w + 'x' + h + ' ==');
      for (const [year, cls, who] of YEARS) {
        const page = await freshPage(browser, w, h, cls, who);
        let m = await measure(page);
        check(m.shown && m.text === 'Stuck? Show me', `${year} ${w}x${h} hub: the button reads "Stuck? Show me" ("${m.text}", shown ${m.shown})`);
        check(m.fits && m.onScreen, `${year} ${w}x${h} hub: its words fit and it is on screen (${m.rect})`);
        check(!m.under.length, `${year} ${w}x${h} hub: nothing she can click is under it (${m.under.join('; ')})`);
        const lessons = await page.evaluate(() => (App.state.man.lessons || []).filter(l => l.file).map(l => l.id));
        for (const id of lessons) {
          await page.evaluate((id) => App.openLesson(id, {}), id);
          await page.waitForFunction(() => App.state.lesson && document.querySelector('#player') && !document.querySelector('#player').hidden, { timeout: 20000 }).catch(() => {});
          await sleep(900);
          const n = await page.evaluate(() => (App.state.chunks || []).length);
          for (let i = 0; i < n; i++) {
            if (i) {
              const ok = await page.evaluate((i) => { const d = document.querySelectorAll('.rail-dot')[i]; if (!d || !d.classList.contains('rail-jump')) return false; d.click(); return true; }, i);
              if (!ok) { check(false, `${id} part ${i + 1}: the rail could not jump there`); continue; }
            }
            const hasFrame = await page.evaluate(() => !!document.querySelector('.chunk-host iframe, #player iframe'));
            await sleep(hasFrame ? 2600 : 700);
            m = await measure(page);
            const title = await page.evaluate(() => { const c = App.state.chunks[App.state.chunkIdx]; return c && c.title; });
            const tag = `${id} ${w}x${h} part ${i + 1} "${title}"`;
            parts++;
            if (m.l6) {
              hidden++; l6parts++;
              check(!m.shown, `${tag}: the J1 L6 page (door, operation, contest or extra job) has its own Stuck? Show me, so the corner one is hidden (shown ${m.shown})`);
              check(m.ownHelp, `${tag}: the J1 L6 page shows its own green Stuck? Show me`);
            } else if (/(nightdesk|see|own-help|search)-frame/.test(m.frame)) {
              hidden++;
              check(!m.shown, `${tag}: the hour has its own Stuck? Show me, so the platform one is hidden (shown ${m.shown})`);
            } else if (m.sm) {
              jobLine++;
              check(!m.shown, `${tag}: the job line has its own Stuck? Show me, so the corner one is hidden (shown ${m.shown})`);
              check(m.jh.shown && m.jh.text === 'Stuck? Show me', `${tag}: the job line's button reads "Stuck? Show me" ("${m.jh.text}", shown ${m.jh.shown})`);
              check(m.jh.fits && m.jh.onScreen, `${tag}: the job line's button fits and is on screen`);
            } else {
              check(m.shown && m.text === 'Stuck? Show me', `${tag}: the button reads "Stuck? Show me" ("${m.text}", shown ${m.shown})`);
              check(m.fits && m.onScreen, `${tag}: its words fit and it is on screen (${m.rect})`);
              check(!m.under.length, `${tag}: nothing she can click is under it (${m.under.join('; ')})`);
              if (w === 1366 && m.shown) {
                /* An hour in its own frame (The Rescue, J3 L5 Two Lights) is asked first (App.askStory): when it shows its own
                   help (a pulse on the thing to click, a rung under her typing box) the general box rightly stays shut.
                   3 Dec 2026: the check read the box's stale title from the last lesson and failed J3 L5 parts 1 and 4. */
                await page.evaluate(() => { window.__qaStory = null; const a = App.askStory; if (a) App.askStory = function (cb) { return a(function (sh) { window.__qaStory = !!sh; cb(sh); }); }; });
                await page.click('#help-beacon'); await sleep(1200);
                const hm = await page.evaluate(() => { const mo = document.getElementById('help-modal'); return { open: mo && !mo.hidden && mo.getClientRects().length > 0, title: (document.getElementById('help-title') || {}).textContent || '', story: window.__qaStory }; });
                check(hm.story === true ? !hm.open : (hm.open && hm.title.indexOf(title) !== -1), `${tag}: clicking it opens the help for this part (${hm.story === true ? 'the hour showed its own help, box open ' + hm.open : '"' + hm.title + '"'})`);
                if (SHOTS && i < 2) await page.screenshot({ path: path.join(SHOTS, `${id}-p${i + 1}-help.png`) });
                await page.evaluate(() => { const c = document.getElementById('help-close'); if (c) c.click(); }); await sleep(300);
              }
            }
            if (SHOTS && w === 1366) await page.screenshot({ path: path.join(SHOTS, `${id}-p${i + 1}.png`) });
          }
          await page.evaluate(() => { App.state.lesson = null; App.showHub(); }); await sleep(300);
        }
        check(!page.__errs.length, `${year} ${w}x${h}: no page errors (${page.__errs.slice(0, 2).join(' | ')})`);
        await page.close();
      }
    }
  } finally { await browser.close(); if (srv) srv.kill(); }
  console.log(`\n${parts} lesson parts at ${SIZES.length} sizes (${hidden} in hours with their own help, ${l6parts} of them J1 L6 pages, ${jobLine} with a job line's Stuck? Show me)`);
  check(l6parts > 0, 'the walk stood on at least one J1 L6 page');
  console.log(FAILS.length ? `FAILED ${FAILS.length} of ${PASS + FAILS.length} checks` : `PASSED all ${PASS} checks`);
  process.exit(FAILS.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
