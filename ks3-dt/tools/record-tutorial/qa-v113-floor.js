/* KS3 DT V113 · J1 L5 Press Night: the gallery floor tells no story before the server answers (1 Dec 2026 live walk).
   The fault: the floor paints once BEFORE the first galleryFeed reply. With no reply yet, the floor said
   "Your doors are not open yet — finish the Studio Desk first." and "No other studios have opened yet", although
   her doors WERE open and other studios were waiting. A pupil who had just shipped read that she had not.
   The fix: until the first reply lands, her card stays empty and the marquee keeps "Raising the marquee…".
   The gate mounts the real gallery engine (real engines.js, the lesson's own Press Night card) in the dev platform
   page with a stand-in server whose replies the gate controls:
     A  a slow first reply: before it lands neither false line shows and the marquee says "Raising the marquee";
        after it lands her own card and the two other studios show
     B  a lost first reply: the floor keeps "Raising the marquee", says neither false line, and the next poll fills it
     C  a reply that really has no studio for her and no others: both true lines DO show (they are not just deleted)
   CONTROL=1 serves engines.js from origin/main at d65c34d2 (V112, before the fix): the [engine] checks must FAIL.
   NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v113-floor.js [--port=8852] */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..'), PORT = +arg('port', process.env.KS3DT_OWN_PORT || 8852), CONTROL = process.env.CONTROL === '1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let PASS = 0, ENG_FAIL = 0; const FAILS = [];
const check = (ok, msg, kind) => { kind = kind || 'engine'; if (ok) { PASS++; console.log('  PASS  [' + kind + '] ' + msg); } else { FAILS.push(msg); if (kind === 'engine') ENG_FAIL++; console.log('  FAIL  [' + kind + '] ' + msg); } };
const oldEngines = CONTROL ? execFileSync('git', ['show', 'd65c34d2:ks3-dt/platform/engines.js'], { cwd: ROOT, maxBuffer: 1 << 27 }) : null;
const lesson = JSON.parse(fs.readFileSync(path.join(ROOT, 'ks3-dt/content/j1/lessons/j1-05.json'), 'utf8'));
const chunk = (lesson.chunks || []).find(c => c.engine === 'gallery');
const DOORS = /Your doors are not open yet/, NONE = /No other studios have opened yet/, RAISING = /Raising the marquee/;
const FULL = { ok: true, given: 0, total: 5, studioCount: 3, myReviews: [], studios: [
  { sid: 'me', mine: true, sn: 'Studio Anya', gt: 'Sushi Drop', gh: 'Catch the sushi before it lands.', rn: 0, tpl: 'catch' },
  { sid: 's2', sn: 'Studio Two', gt: 'Maze Run', gh: 'Find the way out of the maze.', rn: 0, tpl: 'maze' },
  { sid: 's3', sn: 'Studio Three', gt: 'Quiz Night', gh: 'Answer five questions.', rn: 1, tpl: 'quiz' }] };
const EMPTY = { ok: true, given: 0, total: 0, studioCount: 0, myReviews: [], studios: [] };

async function floorRun(browser, label, feed, mode) {
  const page = await browser.newPage(); await page.setViewport({ width: 1366, height: 625 });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  if (CONTROL) {
    await page.setRequestInterception(true);
    page.on('request', q => /\/platform\/engines\.js(\?|$)/.test(q.url()) ? q.respond({ status: 200, contentType: 'text/javascript', body: oldEngines }) : q.continue());
  }
  await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-8A&as=anya`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.Engines && window.Engines.gallery && window.App, { timeout: 20000 });
  await sleep(1200);
  await page.evaluate((chunk, feed, mode) => {
    window.__feed = feed; window.__calls = 0;
    const host = document.createElement('div'); host.className = 'chunk-host'; host.id = 'gate-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#fff;overflow:auto;padding:12px';
    document.body.appendChild(host);
    App.state = App.state || {};
    Engines.gallery.mount(host, chunk, {
      draft: {}, catchup: false, review: false, lesson: { id: 'j1-05' }, chunk: chunk,
      call: function (name) {
        if (name !== 'galleryFeed') return Promise.resolve({ ok: true });
        window.__calls++;
        const copy = JSON.parse(JSON.stringify(window.__feed));
        if (window.__calls === 1) {
          /* slow: lands after 3 s. lost: fails after 1 s, so the floor waits for the next 4-second poll */
          return mode === 'lost' ? new Promise((_, no) => setTimeout(() => no(new Error('lost')), 1000))
            : new Promise(r => setTimeout(() => r(copy), 3000));
        }
        return Promise.resolve(copy);
      },
      saveEvent: function () {}, awardBadge: function () { return Promise.resolve(); }, next: function () {}
    });
  }, chunk, feed, mode);
  const clickText = async (re) => {
    const h = await page.evaluateHandle((src) => Array.from(document.querySelectorAll('#gate-host button')).find(x => new RegExp(src, 'i').test(x.textContent) && !x.disabled) || null, re);
    const elh = h.asElement(); if (!elh) return false;
    await elh.evaluate(n => n.scrollIntoView({ block: 'center' })); await sleep(150); await elh.click(); return true;
  };
  const read = () => page.evaluate(() => {
    const m = document.querySelector('#gate-host .gal-mine-card'), g = document.querySelector('#gate-host .gal-marquee-grid');
    return { floor: !!document.querySelector('#gate-host .gal-floor'), mine: m ? m.textContent : null, grid: g ? g.textContent : null,
      mineCards: m ? m.querySelectorAll('.gal-marquee-card').length : 0, gridCards: g ? g.querySelectorAll('.gal-marquee-card').length : 0 };
  });
  await sleep(700);
  check(await clickText('Onto the floor'), label + ': the Reviewer’s Code card opens the floor', 'control');
  return { page, errs, read };
}

(async () => {
  if (!chunk) { console.log('FAIL no gallery card in j1-05.json'); process.exit(2); }
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(700);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });

  console.log('\n== A · a slow first reply ==');
  let r = await floorRun(browser, 'A', FULL, 'slow');
  let early = [];
  for (let i = 0; i < 6; i++) { await sleep(300); early.push(await r.read()); }
  check(early.every(s => s.floor), 'A: the floor is up while the server has not answered', 'control');
  check(early.every(s => !DOORS.test(s.mine || '')), 'A: before the reply, no "Your doors are not open yet" (' + (early[0].mine || '').slice(0, 60) + ')');
  check(early.every(s => !NONE.test(s.grid || '')), 'A: before the reply, no "No other studios have opened yet" (' + (early[0].grid || '').slice(0, 60) + ')');
  check(early.every(s => RAISING.test(s.grid || '')), 'A: before the reply, the marquee says "Raising the marquee"');
  for (let i = 0; i < 20 && (await r.page.evaluate(() => window.__calls)) < 1; i++) await sleep(200);
  await sleep(3300);
  let late = await r.read();
  check(late.mineCards === 1 && !DOORS.test(late.mine), 'A: after the reply, her own studio card shows', 'control');
  check(late.gridCards === 2 && !RAISING.test(late.grid), 'A: after the reply, the two other studios show', 'control');
  check(r.errs.length === 0, 'A: no page errors' + (r.errs.length ? ': ' + r.errs[0].slice(0, 120) : ''), 'control');
  await r.page.close();

  console.log('\n== B · a lost first reply ==');
  r = await floorRun(browser, 'B', FULL, 'lost');
  await sleep(2000); /* the first call has failed; the next poll is 4 s later */
  let lost = await r.read();
  check(!DOORS.test(lost.mine || '') && !NONE.test(lost.grid || ''), 'B: after a lost call, neither false line shows');
  check(RAISING.test(lost.grid || ''), 'B: after a lost call, the marquee still says "Raising the marquee"');
  for (let i = 0; i < 30 && (await r.page.evaluate(() => window.__calls)) < 2; i++) await sleep(300);
  await sleep(500);
  lost = await r.read();
  check(lost.mineCards === 1 && lost.gridCards === 2, 'B: the next poll fills the floor (' + lost.mineCards + ' + ' + lost.gridCards + ')', 'control');
  check(r.errs.length === 0, 'B: no page errors' + (r.errs.length ? ': ' + r.errs[0].slice(0, 120) : ''), 'control');
  await r.page.close();

  console.log('\n== C · the server really has nothing for her ==');
  r = await floorRun(browser, 'C', EMPTY, 'slow');
  for (let i = 0; i < 20 && (await r.page.evaluate(() => window.__calls)) < 1; i++) await sleep(200);
  await sleep(3300);
  const none = await r.read();
  check(DOORS.test(none.mine || ''), 'C: no studio of hers in the reply: "Your doors are not open yet" shows', 'control');
  check(NONE.test(none.grid || ''), 'C: no other studios in the reply: "No other studios have opened yet" shows', 'control');
  await r.page.close();

  await browser.close(); srv.kill();
  const total = PASS + FAILS.length;
  if (CONTROL) {
    const ok = ENG_FAIL >= 5 && FAILS.length === ENG_FAIL;
    console.log('\nqa-v113-floor (CONTROL): ' + ENG_FAIL + ' engine checks failed, ' + (FAILS.length - ENG_FAIL) + ' control checks failed -> ' + (ok ? 'CONTROL OK (red as it must be)' : 'CONTROL BROKEN'));
    process.exit(ok ? 0 : 1);
  }
  console.log('\nqa-v113-floor: ' + (FAILS.length ? 'RED ' + FAILS.length + ' of ' + total : 'PASS ' + PASS));
  process.exit(FAILS.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(2); });
