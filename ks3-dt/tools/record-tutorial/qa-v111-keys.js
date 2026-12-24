/* KS3 DT V111 · the 1 Dec live walks, keyboard only.
     K1   every button shows one clear keyboard ring: solid, 3px or more, 2px or more off the edge, and a part of it
          stands out 3:1 or more from what is behind it, on the dark hub AND on a white pop-up card.
          A mouse press shows no ring.
     K2   a pop-up card takes the keyboard: the badge card, the level-up card and the lesson's finish card put
          focus on their button, and Tab stays inside the card.
     X18  J3 L5 extras: after RUN the result ("Fixed") is inside the page's view at school-PC height.
     S4   J3 L1 step 4 "Find the help button": 3 help steps, 10 words or fewer each.
   Real platform pages; the server is stubbed by the Demo class.
   CONTROL=1 serves app.js, style.css, ui.js and j3-01.json from origin/main: K1, K2, X18 and S4 must go red.
   Run: cd ks3-dt && NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v111-keys.js [--port=8151] */
const puppeteer = require('puppeteer'), path = require('path'), http = require('http'), fs = require('fs');
const { execFileSync } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..'), PORT = +arg('port', (process.env.KS3DT_SERVER ? new URL(process.env.KS3DT_SERVER).port : 8151)), CONTROL = process.env.CONTROL === '1';
const PLAT = path.join(ROOT, 'ks3-dt', 'platform'), TPORT = +arg('tport', process.env.KS3DT_OWN_PORT || 8799);
const main = f => execFileSync('git', ['show', 'origin/main:ks3-dt/' + f], { cwd: ROOT, maxBuffer: 1 << 27 });
const OLD = CONTROL ? { app: main('platform/app.js'), css: main('platform/style.css'), ui: main('platform/assets/twolights/ui.js'), j301: main('content/j3/lessons/j3-01.json') } : null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let PASS = 0; const FAILS = [];
const check = (id, ok, msg) => { if (ok) { PASS++; console.log('  PASS  [' + id + '] ' + msg); } else { FAILS.push(id); console.log('  FAIL  [' + id + '] ' + msg); } return ok; };

async function intercept(page) {
  if (!CONTROL) return;
  await page.setRequestInterception(true);
  page.on('request', q => {
    const u = q.url();
    if (/\/platform\/app\.js(\?|$)/.test(u)) return q.respond({ status: 200, contentType: 'text/javascript', body: OLD.app });
    if (/\/platform\/style\.css(\?|$)/.test(u)) return q.respond({ status: 200, contentType: 'text/css', body: OLD.css });
    if (/\/twolights\/ui\.js(\?|$)/.test(u)) return q.respond({ status: 200, contentType: 'text/javascript', body: OLD.ui });
    q.continue();
  });
}

/* the ring as drawn on the focused element, judged against the colour behind it */
const RING = () => {
  const el = document.activeElement, cs = getComputedStyle(el);
  const rgb = c => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  let bg = null, n = el.parentElement;
  while (n && !bg) { const c = rgb(getComputedStyle(n).backgroundColor); if (c && c.a > 0.5) bg = c; n = n.parentElement; }
  bg = bg || { r: 255, g: 255, b: 255 };
  const oc = rgb(cs.outlineColor), sh = rgb((cs.boxShadow.match(/rgba?\([^)]+\)/) || [''])[0]);
  const best = Math.max(oc ? ratio(oc, bg) : 0, sh && sh.a > 0.5 ? ratio(sh, bg) : 0);
  return { tag: el.tagName, text: (el.textContent || '').trim().slice(0, 24), style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) || 0,
    offset: parseFloat(cs.outlineOffset) || 0, fv: el.matches(':focus-visible'), contrast: Math.round(best * 10) / 10, bg: [bg.r, bg.g, bg.b].join(',') };
};
const ringOk = r => r.fv && r.style === 'solid' && r.width >= 3 && r.offset >= 2 && r.contrast >= 3;

async function hub(browser) {
  const cx = await browser.createBrowserContext();
  const page = await cx.newPage(); await page.setViewport({ width: 1366, height: 625 });
  page._errs = []; page.on('pageerror', e => page._errs.push(e.message));
  await intercept(page);
  await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-8A&as=anya`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
  await sleep(800);
  return page;
}
async function tabToButton(page) {
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab'); await sleep(40);
    const t = await page.evaluate(() => { const a = document.activeElement; return a && a.tagName === 'BUTTON' && a.offsetParent ? a.tagName : ''; });
    if (t) return true;
  }
  return false;
}
/* who has focus once a pop-up card is up, and where Tab goes next */
const POPFOCUS = async (page) => page.evaluate(async () => {
  const ov = document.querySelector('.badge-pop'), a = document.activeElement;
  return { up: !!ov, inCard: !!(ov && ov.contains(a)), on: a ? a.tagName + ':' + (a.textContent || '').trim().slice(0, 20) : '' };
});
async function tabStays(page) {
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); await sleep(40); }
  return page.evaluate(() => { const ov = document.querySelector('.badge-pop'); return !!(ov && ov.contains(document.activeElement)); });
}
async function closePop(page) {
  await page.evaluate(() => { const b = document.querySelector('.badge-pop button.primary-btn') || document.querySelector('.badge-pop button'); if (b) b.click(); });
  await sleep(500);
  await page.evaluate(() => document.querySelectorAll('.badge-pop').forEach(o => o.remove()));
}

function serveTwolights() {
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
  const HOST = `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;overflow:hidden">
<iframe id="f" style="border:0;width:100vw;height:100vh;display:block"></iframe><script>
document.getElementById('f').src = '/assets/twolights/hour.html?speed=10#' + encodeURIComponent(JSON.stringify({ stage: 'extras' }));
window.pairUp = function (p) { document.getElementById('f').contentWindow.postMessage({ tl: 1, type: 'pair', pair: p }, '*'); };
</script></body></html>`;
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const u = q.url.split('?')[0];
      if (u === '/__host.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(HOST); }
      if (CONTROL && u === '/assets/twolights/ui.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(OLD.ui); }
      const f = path.join(PLAT, decodeURIComponent(u));
      if (!f.startsWith(PLAT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(TPORT, () => res(s));
  });
}

(async () => {
  console.log(CONTROL ? 'CONTROL (origin/main files): K1, K2, X18 and S4 must FAIL' : 'V111 keyboard gate');
  const browser = await puppeteer.launch({ headless: 'shell' });
  let srv = null;
  try {
    /* ---- K1 + K2 on the real hub ---- */
    const p = await hub(browser);
    const found = await tabToButton(p);
    const r1 = await p.evaluate(RING);
    check('K1-dark', found && ringOk(r1) && r1.contrast >= 3, 'hub button by Tab: ' + JSON.stringify(r1));

    // a mouse press shows no ring
    const box = await p.evaluate(() => { const b = Array.from(document.querySelectorAll('#hub button')).find(x => x.offsetParent && x.getBoundingClientRect().width > 20); if (!b) return null; b.setAttribute('data-k1', '1'); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    let r2 = null;
    if (box) { await p.mouse.move(box.x, box.y); await p.mouse.down(); await sleep(80); r2 = await p.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return { mine: a.hasAttribute('data-k1'), fv: a.matches(':focus-visible'), style: cs.outlineStyle, w: parseFloat(cs.outlineWidth) || 0 }; });
      await p.mouse.move(2, 2); await p.mouse.up(); await sleep(100); }
    check('K1-mouse', !!r2 && (!r2.mine || (!r2.fv && (r2.style === 'none' || r2.w === 0))), 'mouse press on a hub button: ' + JSON.stringify(r2));

    // badge card: focus on its button (white card), Tab stays inside
    await p.keyboard.press('Tab'); await sleep(40);
    await p.evaluate(() => { App.badgeCelebration({ id: 'k2', name: 'Keyboard', xp: 20, icon: 'badges/b1.svg' }); });
    await sleep(500);
    const f1 = await POPFOCUS(p);
    check('K2-badge', f1.up && f1.inCard && /Onward|Keep looking/.test(f1.on), 'badge card takes focus: ' + JSON.stringify(f1));
    const r3 = await p.evaluate(RING);
    check('K1-white', f1.inCard && ringOk(r3), 'ring on the white card button: ' + JSON.stringify(r3));
    check('K2-badge-tab', await tabStays(p), 'Tab stays inside the badge card');
    await closePop(p);

    // a pupil on the mouse: no keyboard ring on her card, focus not left on a page button,
    // and her next Enter lands on the card (it does not press anything behind it)
    const hb = await p.evaluate(() => { const h = document.querySelector('#hub h1, #hub h2, #hub .hub-title') || document.querySelector('#hub'); const r = h.getBoundingClientRect(); return { x: r.x + Math.min(40, r.width / 2), y: r.y + Math.min(20, r.height / 2) }; });
    if (hb) { await p.mouse.click(hb.x, hb.y); await sleep(300); }
    await p.evaluate(() => { window.__pressed = 0; document.querySelectorAll('#hub button').forEach(b => b.addEventListener('click', () => { window.__pressed++; })); App.badgeCelebration({ id: 'k2m', name: 'Mouse', xp: 20, icon: 'badges/b1.svg' }); });
    await sleep(500);
    const fm = await p.evaluate(() => { const ov = document.querySelector('.badge-pop'), a = document.activeElement; return { up: !!ov, on: a ? a.tagName : '', pageBtn: !!(a && a.tagName === 'BUTTON' && !(ov && ov.contains(a))), fv: a.matches(':focus-visible'), outline: getComputedStyle(a).outlineStyle }; });
    check('K2-mouse', !!hb && fm.up && !fm.pageBtn && !fm.fv && fm.outline === 'none', 'after a mouse click the card shows no keyboard ring: ' + JSON.stringify(fm));
    await p.keyboard.press('Enter'); await sleep(200);
    const fk = await p.evaluate(() => { const ov = document.querySelector('.badge-pop'), a = document.activeElement; return { up: !!ov, inCard: !!(ov && ov.contains(a)), pressed: window.__pressed }; });
    check('K2-mouse-key', fk.up && fk.inCard && fk.pressed === 0, 'her next Enter lands on the card, nothing behind it pressed: ' + JSON.stringify(fk));
    await closePop(p);

    // level-up card on the hub
    await p.evaluate(() => { const s = App.state; try { localStorage.setItem('ks3dt-clearance:' + (s.email || 'x'), '1'); } catch (e) {} s.xp = 5000; App.showHub(); });
    await sleep(700);
    const f2 = await POPFOCUS(p);
    check('K2-level', f2.up && f2.inCard && /^BUTTON:Later/.test(f2.on), 'level-up card takes focus on Later: ' + JSON.stringify(f2));
    check('K2-level-tab', f2.up && await tabStays(p), 'Tab stays inside the level-up card');
    await p.evaluate(() => { const b = document.querySelector('.badge-pop [data-act=later]'); if (b) b.click(); });
    await sleep(600); await p.evaluate(() => document.querySelectorAll('.badge-pop').forEach(o => o.remove()));

    // the lesson's finish card
    await p.evaluate(() => { const s = App.state; s.review = true; s.chunks = []; s.chunkIdx = 0; s.lessonEntry = { num: 1 }; s.lesson = { title: 'Gate lesson' }; s.catchup = false; s.advancing = false; App.finishLesson(); });
    await sleep(500);
    const f3 = await POPFOCUS(p);
    check('K2-finish', f3.up && f3.inCard && /^BUTTON:Back to/.test(f3.on), 'finish card takes focus: ' + JSON.stringify(f3));
    check('ERR', p._errs.length === 0, 'no page errors on the hub ' + JSON.stringify(p._errs.slice(0, 3)));

    /* ---- X18: J3 L5 extras, the result comes into view ---- */
    srv = await serveTwolights();
    const tp = await browser.newPage(); await tp.setViewport({ width: 1366, height: 520 });
    const terrs = []; tp.on('pageerror', e => terrs.push(e.message));
    await tp.goto(`http://localhost:${TPORT}/__host.html`, { waitUntil: 'load' });
    let f = null; for (let i = 0; i < 60 && !f; i++) { f = tp.frames().find(x => x.url().includes('twolights/hour.html')); if (!f) await sleep(100); }
    await f.waitForFunction(() => window.SameLightDebug, { timeout: 10000 });
    await tp.evaluate(() => window.pairUp({ room: 'solo' + Math.random().toString(36).slice(2, 8), seat: 'A', mode: 'solo' }));
    await sleep(600);
    if (!(await f.$('.xlist'))) { const five = await f.$('button[data-act="extras"]'); if (five) { await f.evaluate(() => document.querySelector('button[data-act="extras"]').click()); await sleep(200); } }
    await f.waitForSelector('.xlist', { timeout: 10000 });
    await f.evaluate(() => document.querySelector('.xlist button[data-x="x5"]').click()); await sleep(300);
    await f.evaluate(() => { const ed = document.getElementById('xed'); ed.value = ed.value.replace(/(\n    print\("Depth " \+ str\(depth\)\))/, '$1\n    return depth'); ed.dispatchEvent(new Event('input', { bubbles: true })); });
    await f.evaluate(() => { document.getElementById('page').scrollTop = 0; document.querySelector('[data-act="xrun"]').click(); });
    await sleep(1600);
    const x = await f.evaluate(() => { const pg = document.getElementById('page'), v = document.querySelector('.verdict'), pr = pg.getBoundingClientRect(), vr = v.getBoundingClientRect();
      return { verdict: v.textContent, top: Math.round(vr.top), bottom: Math.round(vr.bottom), viewTop: Math.round(Math.max(pr.top, 0)), viewBottom: Math.round(Math.min(pr.bottom, innerHeight)), scrollTop: Math.round(pg.scrollTop), scrollH: pg.scrollHeight, clientH: pg.clientHeight }; });
    check('X18-setup', /./.test(x.verdict) && x.scrollH > x.clientH, 'x5 runs as fixed and the extras page is taller than its view: ' + JSON.stringify(x));
    check('X18', /./.test(x.verdict) && x.top >= x.viewTop && x.bottom <= x.viewBottom, '"Fixed" is inside the page view after RUN: ' + JSON.stringify(x));
    check('ERR-tl', terrs.length === 0, 'no page errors in the extras ' + JSON.stringify(terrs.slice(0, 3)));

    /* ---- S4: J3 L1 step 4 help card ---- */
    const j = JSON.parse(CONTROL ? OLD.j301.toString('utf8') : fs.readFileSync(path.join(ROOT, 'ks3-dt/content/j3/lessons/j3-01.json'), 'utf8'));
    const st = j.chunks[1].config.steps[3], sm = st.showMe || [];
    const wc = t => t.trim().split(/\s+/).length;
    check('S4', st.title === 'Find the help button' && sm.length === 3 && sm.every(t => wc(t) <= 10), 'J3 L1 step 4 help: ' + sm.length + ' steps, words ' + JSON.stringify(sm.map(wc)));
  } finally { await browser.close(); if (srv) srv.close(); }
  console.log(`\n${PASS} pass, ${FAILS.length} fail${FAILS.length ? ': ' + FAILS.join(', ') : ''}`);
  if (CONTROL) {
    const want = ['K1-dark', 'K1-white', 'K2-badge', 'K2-mouse-key', 'K2-level', 'K2-finish', 'X18', 'S4'];
    const missed = want.filter(w => !FAILS.includes(w));
    console.log(missed.length ? 'CONTROL BROKEN: not caught ' + missed.join(', ') : 'CONTROL OK: all ' + want.length + ' caught');
    process.exit(missed.length ? 1 : 0);
  }
  process.exit(FAILS.length ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
