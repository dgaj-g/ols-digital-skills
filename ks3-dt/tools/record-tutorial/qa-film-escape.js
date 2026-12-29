/* qa-film-escape.js - a teacher plays a pupil's film from the Live tab (J3 L12).
 * Escape closes the film and leaves the staff panel open behind it; a second Escape closes the panel.
 * CONTROL: the first version of the listener (on the document, on the way up) must close both at once.
 *   node qa-film-escape.js          (KS3DT_SERVER)
 */
const { chromium } = require('playwright');
const SERVER = process.env.KS3DT_SERVER || 'http://localhost:8096';
let bad = 0; const check = (c, m) => { if (!c) bad++; console.log((c ? '  ok   ' : '  FAIL ') + m); };
const CLS = 'QA-Film-j3', NEW = "window.addEventListener('keydown', esc1, true);";

function stage() {
  const now = Date.now(), tmin = Math.floor((now - 1767225600000) / 60000);
  return { passcode: 'demo', classes: [{ name: CLS, owner: 'teacher@demo', year: 'j3', created: new Date(now - 7 * 864e5).toISOString() }],
    locks: { [CLS]: { '12': { u: tmin - 60, on: 1 } } }, hods: [], team: {}, userProps: {},
    cfg: { [CLS]: { lb: { mode: 'off', basis: 'xp', names: 'codename', topN: 0 }, absDays: 5, cover: { on: 0, lesson: '', ts: 0 }, pairing: { on: 1 }, tn: { mode: 'team' } } },
    pupils: { [CLS + ':p1@demo']: { n: 'Pupil One', cn: 'Heron 1', j: tmin - 60, xp: 5, g: '', L: { '12': [2, 40, '', '', '', tmin - 5, 40, 0, '', 6, 7] } } } };
}
async function run(browser, old) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 657 } });
  if (old) await page.route('**/platform/staff.js*', async r => {
    const x = await r.fetch(), t = await x.text();
    if (t.indexOf(NEW) < 0) check(false, 'the control could not find the line it puts back');
    await r.fulfill({ response: x, body: t.replace(NEW, "document.addEventListener('keydown', esc1);").replace('e.stopImmediatePropagation(); ', '') });
  });
  await page.goto(SERVER + '/ks3-dt/platform/index.html', { waitUntil: 'domcontentloaded' });
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('ks3dt-dev', JSON.stringify(s)); }, stage());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.Staff);
  await page.evaluate(() => {
    const c = window.App.call;
    window.App.call = (a, p) => a === 'admin' && p && p.sub === 'films' ?
      Promise.resolve({ ok: true, count: 1, films: [{ name: 'Pupil One', email: 'p1@demo', film: '{"v":1,"n":"Gulp","t":"One","c":6,"l":"a","f":"q"}', t: 1 }] }) : c(a, p);
    window.Staff.open();
  });
  await page.waitForSelector('#sf-pass, .staff-tab', { timeout: 20000 });
  if (await page.$('#sf-pass')) { await page.fill('#sf-pass', 'demo'); await page.click('[data-action="gate-go"]'); }
  await page.waitForSelector('[data-action="select-class"]', { timeout: 20000 });
  await page.evaluate(c => document.querySelector('[data-action="select-class"][data-class="' + c + '"]').click(), CLS);
  await page.waitForTimeout(150);
  await page.evaluate(() => document.querySelector('.staff-tab[data-tab="live"]').click());
  const play = '[data-action="film-play"]';
  const now = () => page.evaluate(() => { const t = document.querySelector('.staff-tab'); return { film: !!document.querySelector('.film-play-back'), panel: !!t && t.getBoundingClientRect().width > 0 }; });
  await page.waitForSelector(play, { timeout: 20000 }); await page.click(play); await page.waitForSelector('.film-play-back');
  const a = await now(); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  const b = await now();
  let c = null, d = null;
  if (b.panel) {
    await page.click(play); await page.click('.film-play-back button'); await page.waitForTimeout(200); c = await now();
    await page.keyboard.press('Escape'); await page.waitForTimeout(500); d = await now();
  }
  await page.close(); return { a, b, c, d };
}
(async () => {
  const browser = await chromium.launch();
  const n = await run(browser, false);
  check(n.a.film && n.a.panel, 'Play opens the film over the staff panel');
  check(!n.b.film && n.b.panel, 'Escape closes the film and the staff panel stays open');
  check(!!n.c && !n.c.film && n.c.panel, 'Close the film does the same');
  check(!!n.d && !n.d.panel, 'with no film open, Escape still closes the staff panel');
  const o = await run(browser, true);
  check(o.a.film && !o.b.panel, 'CONTROL: the first version closes the staff panel as well');
  await browser.close();
  console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
