/* V108 · F-J1L6-B1: a repeat badge must not say "Badge earned +20 XP" when the server gives no XP.
   Real platform page and app.js at 1366 x 625; the server is stubbed.
     B1a  repeat badge (XP total comes back unchanged): the open card turns into "You already have this badge", no +XP
     B1b  new badge (XP total rises): the card still says "Badge earned" and "+20 XP"
     B1c  review mode: already-held card from the start (unchanged behaviour)
   CONTROL=1 serves app.js from git HEAD (before V108): B1a must go red.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/record-tutorial/b1-badge-test.js [--port=8151] */
const puppeteer = require('puppeteer'), path = require('path'), { execFileSync } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..'), PORT = +arg('port', 8151), CONTROL = process.env.CONTROL === '1';
const OLDAPP = CONTROL ? execFileSync('git', ['show', 'HEAD:ks3-dt/platform/app.js'], { cwd: ROOT, maxBuffer: 1 << 27 }) : null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let PASS = 0; const FAILS = [];
const check = (id, ok, msg) => { if (ok) { PASS++; console.log('  PASS  [' + id + '] ' + msg); } else { FAILS.push(id); console.log('  FAIL  [' + id + '] ' + msg); } };

async function page0(browser) {
  const cx = await browser.createBrowserContext();
  const page = await cx.newPage(); await page.setViewport({ width: 1366, height: 625 });
  page._errs = []; page.on('pageerror', e => page._errs.push(e.message));
  if (CONTROL) {
    await page.setRequestInterception(true);
    page.on('request', q => /\/platform\/app\.js(\?|$)/.test(q.url()) ? q.respond({ status: 200, contentType: 'text/javascript', body: OLDAPP }) : q.continue());
  }
  await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-8A&as=anya`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
  return page;
}

async function award(page, serverXp, review) {
  return page.evaluate(async (serverXp, review) => {
    const s = App.state; s.xp = 157; s.review = !!review; s.lessonEntry = s.lessonEntry || { num: 6 };
    App.call = function (a) { return new Promise(r => setTimeout(() => r({ ok: true, xp: serverXp }), 300)); };
    const ctx = App.engineCtx({ id: 'x' });
    ctx.awardBadge({ id: 'surgeon', name: 'Surgeon', xp: 20, icon: 'badges/b1.svg' });
    await new Promise(r => setTimeout(r, 900));
    const card = document.querySelector('.badge-pop .badge-pop-card');
    const out = { h: card && card.querySelector('h2') && card.querySelector('h2').textContent,
      xp: card && card.querySelector('.badge-pop-xp') ? card.querySelector('.badge-pop-xp').textContent : '',
      text: card ? card.innerText : '' };
    const b = card && card.querySelector('button'); if (b) b.click();
    await new Promise(r => setTimeout(r, 400));
    return out;
  }, serverXp, review);
}

(async () => {
  const browser = await puppeteer.launch({ headless: 'shell' });
  try {
    console.log(CONTROL ? 'CONTROL (HEAD app.js): B1a must FAIL' : 'B1 badge test');
    let p = await page0(browser);
    const a = await award(p, 157, false);
    check('B1a', a.h === 'You already have this badge' && !/\+\d+ XP/.test(a.text) && /You earned it the first time/.test(a.text) && /Surgeon/.test(a.text), 'repeat badge: ' + JSON.stringify(a));
    const b = await award(p, 177, false);
    check('B1b', b.h === 'Badge earned' && b.xp === '+20 XP', 'new badge: ' + JSON.stringify(b));
    const c = await award(p, 157, true);
    check('B1c', c.h === 'You already have this badge' && !/\+\d+ XP/.test(c.text), 'review: ' + JSON.stringify(c));
    check('ERR', p._errs.length === 0, 'no page errors ' + JSON.stringify(p._errs.slice(0, 3)));
  } finally { await browser.close(); }
  console.log(`\n${PASS} pass, ${FAILS.length} fail${FAILS.length ? ': ' + FAILS.join(', ') : ''}`);
  if (CONTROL) { const ok = FAILS.includes('B1a'); console.log(ok ? 'CONTROL OK: B1a caught' : 'CONTROL BROKEN: B1a not caught'); process.exit(ok ? 0 : 1); }
  process.exit(FAILS.length ? 1 : 0);
})().catch(e => { console.error('ERR', e); process.exit(2); });
