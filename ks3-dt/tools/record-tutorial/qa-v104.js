/* qa-v104 — what the 29 Nov live walks found on V103 (the live app, a school PC, 1366x737 tab):
     - side quest: step 1 opened with its tick box cut off at the foot of the page;
     - opening the side quest showed J1 L6's last screen for a moment before the side quest loaded;
     - J1 L6 extra job "Find the parts": Show me rang the whole photo, so "Click the fan." left her guessing;
     - J1 L3 rally (cc): once both goes were in, the timer button vanished and the score tiles jumped up under her
       mouse as she set go 2's score;
     - J1 L3 rally (dd): the reveal showed her team on 0 beside "your points still count", and a 0-0-0 tie said
       "3rd place".
   As a pupil:
     A  side quest, 1366x737: step 1's tick box is fully on screen, and the card's title is not under the job line.
     B  hub: after a lesson, the player holds no old screen; opening the next lesson never shows the last one's.
     C  J1 L6 find job: Show me rings the part's own spot in the photo (.xspot.hint), not the whole photo.
     D  J1 L3 rally (cc): with both goes in, the timer button keeps its space (unseen), and go 2's tiles do not move.
     E  J1 L3 rally (dd): a reveal that lands before her score asks again (at most three more times), the sealed
        lines go when the reveal is up, a 0-0-0 or shared total gives no place, and a clear lead still does.
   CONTROL=1 serves origin/main's engines.js + app.js + assets/l6/extras.js + assets/l6/operation.html: it must fail.
   Run: NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v104.js [--port=8874] */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..'), PORT = +arg('port', process.env.KS3DT_OWN_PORT || 8874), CONTROL = process.env.CONTROL === '1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let PASS = 0; const FAILS = [];
const check = (ok, msg) => { if (ok) { PASS++; console.log('  PASS  ' + msg); } else { FAILS.push(msg); console.log('  FAIL  ' + msg); } };
const old = f => execFileSync('git', ['show', 'origin/main:ks3-dt/' + f], { cwd: ROOT, maxBuffer: 1 << 27 });
const SWAP = { 'platform/engines.js': 'text/javascript', 'platform/app.js': 'text/javascript', 'platform/assets/l6/extras.js': 'text/javascript', 'platform/assets/l6/operation.html': 'text/html' };
const OLD = {}; if (CONTROL) Object.keys(SWAP).forEach(f => { OLD[f] = old(f); });
global.window = {}; eval(fs.readFileSync(path.join(ROOT, 'ks3-dt/platform/assets/l6/cstrings.js'), 'utf8')); const C6 = window.L6C_STRINGS;

async function intercept(page) {
  if (!CONTROL) return;
  await page.setRequestInterception(true);
  page.on('request', q => {
    const u = q.url().split('?')[0].split('#')[0], f = Object.keys(SWAP).find(k => u.endsWith('/ks3-dt/' + k));
    return f ? q.respond({ status: 200, contentType: SWAP[f], body: OLD[f] }) : q.continue();
  });
}
async function freshPage(browser, w, h) {
  const cx = await browser.createBrowserContext();
  const page = await cx.newPage(); await page.setViewport({ width: w || 1366, height: h || 540 });
  page.on('close', () => cx.close().catch(() => {}));
  page._errs = []; page.on('pageerror', e => page._errs.push(e.message));
  await intercept(page);
  await page.evaluateOnNewDocument(() => {
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[download], a.step-link')) e.preventDefault(); }, true);
  });
  await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-8A&as=anya`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
  await sleep(600);
  return page;
}
async function openAt(page, id, part, opts) {
  await page.evaluate((id, opts) => {
    const past = Date.now() - 3 * 864e5; App.state.locks = {}; App.state.me.L = {};
    (App.state.man.lessons || []).forEach(l => { App.state.locks[String(l.num)] = { u: past, on: 1 }; });
    App.state.absence = [];
    App.openLesson(id, opts || {});
  }, id, opts || {});
  await page.waitForFunction((p) => App.state.chunks && App.state.chunks.some(c => c.id === p), { timeout: 20000 }, part);
  await sleep(1800);
  await page.evaluate((p) => { const i = App.state.chunks.findIndex(c => c.id === p); App.state.chunkIdx = i - 1; App.nextChunk(); }, part);
  await sleep(1200);
}
async function enter(page, sel, tries) {
  for (let k = 0; k < (tries || 3); k++) {
    if (await page.$(sel)) return true;
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('#chunk-host .primary-btn')].find(x => x.offsetParent && !x.disabled);
      if (b) b.click();
    });
    await sleep(900);
  }
  return !!(await page.$(sel));
}
const noErrs = (page, tag) => check(page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);

async function sqTick(browser) {
  const tag = 'A side quest tick box';
  const page = await freshPage(browser, 1366, 737);
  try {
    await openAt(page, 'j1-sq1', 'sq-drive');
    await enter(page, '.step-action button', 2);
    await sleep(1500);
    const g = await page.evaluate(() => {
      const b = document.querySelector('.step-action button'); if (!b) return null;
      const card = b.closest('.step-card') || b.closest('.card') || document.querySelector('#chunk-host > *');
      const t = card && card.querySelector('h2, h3, .step-title'), jw = document.getElementById('job-wrap');
      const r = b.getBoundingClientRect(), tr = t ? t.getBoundingClientRect() : null, jr = jw && !jw.hidden ? jw.getBoundingClientRect() : null;
      return { bottom: Math.round(r.bottom), h: innerHeight, titleTop: tr ? Math.round(tr.top) : null, jobBottom: jr ? Math.round(jr.bottom) : 0, scrollY: Math.round(scrollY) };
    });
    check(g && g.bottom <= g.h, `${tag}: step 1's tick box is on screen ${JSON.stringify(g)}`);
    check(g && g.titleTop != null && g.titleTop >= g.jobBottom - 1, `${tag}: the card's title is not under the job line`);
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function hub(browser) {
  const tag = 'B hub and the next lesson';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'j1-06', 'c1');
    const was = await page.evaluate(() => { const h = document.getElementById('chunk-host'); return h.innerHTML.length ? (h.querySelector('iframe') ? 'an embedded screen' : (h.innerText || '').trim().slice(0, 60) || 'a screen') : ''; });
    await page.evaluate(() => App.showHub()); await sleep(500);
    const left = await page.evaluate(() => document.getElementById('chunk-host').innerHTML.length);
    check(was.length > 0 && left === 0, `${tag}: back on the hub, the player holds no old screen (${left} chars left; was "${was}")`);
    /* put an old screen back in the player, as an older build left it, then open the side quest: the first frame
       she sees must not be it */
    /* the player stays hidden while the lesson file loads (the hub shows "Opening your lesson"); the frame that
       matters is the one where the player appears, so watch for it */
    const first = await page.evaluate(() => new Promise((res) => {
      document.getElementById('chunk-host').innerHTML = '<div class="qa-old-screen">OLD SCREEN</div>';
      const player = document.getElementById('player');
      const look = () => ({ old: !!document.querySelector('#chunk-host .qa-old-screen'), text: (document.getElementById('chunk-host').innerText || '').trim().slice(0, 40) });
      const mo = new MutationObserver(() => { if (!player.hidden) { mo.disconnect(); res(look()); } });
      mo.observe(player, { attributes: true, attributeFilter: ['hidden'] });
      setTimeout(() => { mo.disconnect(); res({ old: true, text: 'the player never opened' }); }, 15000);
      const past = Date.now() - 3 * 864e5; (App.state.man.lessons || []).forEach(l => { App.state.locks[String(l.num)] = { u: past, on: 1 }; });
      App.openLesson('j1-sq1', {});
    }));
    check(!first.old, `${tag}: opening the side quest never shows the last screen (first frame "${first.text}")`);
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

async function l6Find(browser) {
  const tag = 'C J1 L6 find job Show me';
  const cx = await browser.createBrowserContext(), page = await cx.newPage();
  await page.setViewport({ width: 1366, height: 540 });
  page._errs = []; page.on('pageerror', e => page._errs.push(e.message));
  await intercept(page);
  try {
    const title = C6.hub.jobs.filter(j => j.id === 'find')[0].title;
    const h = '#' + encodeURIComponent(JSON.stringify({ stage: 'find', seat: 'A', seats: ['A'], extras: { back: C6.hub.back, finish: C6.hub.finish, title } }));
    await page.goto(`http://localhost:${PORT}/ks3-dt/platform/assets/l6/operation.html${h}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.title === 'ready', { timeout: 15000 });
    await page.evaluate(() => { if (window.OPLAYER) OPLAYER.setIdle(600000); });
    await sleep(800);
    const ask = await page.evaluate(() => document.getElementById('xask').textContent);
    await page.click('#helpBtn'); await sleep(500);
    const r = await page.evaluate(() => {
      const s = document.querySelector('.spot'), hint = document.querySelector('#xphoto .xspot.hint'), ph = document.getElementById('xphoto');
      const R = e => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
      return { spot: R(s), hint: R(hint), photo: R(ph), p: hint ? hint.dataset.p : '' };
    });
    const near = (a, b) => a && b && Math.abs(a[0] - b[0]) < 16 && Math.abs(a[1] - b[1]) < 16 && Math.abs(a[2] - b[2]) < 32 && Math.abs(a[3] - b[3]) < 32;
    check(!!r.hint, `${tag}: "${ask}" puts a hint spot on the part (${r.p})`);
    check(near(r.spot, r.hint) && !near(r.spot, r.photo), `${tag}: the ring sits on that spot, not the whole photo ${JSON.stringify(r)}`);
    check(r.p && ask.indexOf(C6.parts[r.p]) !== -1, `${tag}: the ringed part is the one she was asked for`);
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await cx.close().catch(() => {});
}

/* the rally, played as a pupil: two goes (the 5-second timer), a score on each, the tick, Send in my scores */
async function playGo(page, i) {
  const pressed = await page.evaluate(() => { const b = document.querySelector('.rally-timer-btn'); if (!b || b.disabled || b.hidden) return false; b.click(); return true; });
  if (!pressed) return false;
  for (let t = 0; t < 40; t++) {
    await sleep(500);
    const open = await page.evaluate((n) => { const s = document.querySelectorAll('.rally-round')[n], p = s && s.querySelector('.rally-step[data-d="1"]'); return !!p && !p.disabled; }, i);
    if (open) return true;
  }
  return false;
}
const plusTop = (page, i) => page.evaluate((n) => Math.round(document.querySelectorAll('.rally-round')[n].querySelector('.rally-step[data-d="1"]').getBoundingClientRect().top + scrollY), i);
async function rally(browser, tag, answers, want) {
  const page = await freshPage(browser);
  try {
    await openAt(page, 'j1-03', 'rally', want.live ? {} : { catchup: true });
    await enter(page, '.rally-timer-btn', 3);
    await page.evaluate((ans) => {
      window.__tn = 0; const orig = App.call;
      App.call = function (a) {
        if (a === 'tournament') { const k = Math.min(window.__tn++, ans.length - 1); return Promise.resolve({ ok: true, revealed: true, n: 3, teams: ans[k] }); }
        return orig.apply(App, arguments);
      };
    }, answers);
    let mine = 0;
    for (let i = 0; i < 2; i++) {
      if (!(await playGo(page, i))) { check(false, `${tag}: the timer never opened go ${i + 1}`); await page.close(); return; }
      const before = i === 1 ? await plusTop(page, 1) : 0;
      await page.evaluate((n) => { const p = document.querySelectorAll('.rally-round')[n].querySelector('.rally-step[data-d="1"]'); for (let k = 0; k < 5 + n; k++) p.click(); }, i);
      mine += 5 + i;
      if (i === 1 && want.cc) {
        await sleep(300);
        const after = await plusTop(page, 1);
        const tb = await page.evaluate(() => { const b = document.querySelector('.rally-timer-btn'); return b ? { hidden: b.hidden, vis: getComputedStyle(b).visibility, h: b.offsetHeight } : null; });
        check(after === before, `${tag} (cc): go 2's tiles stay put as she sets its score (${before} -> ${after})`);
        check(tb && !tb.hidden && tb.vis === 'hidden' && tb.h > 0, `${tag} (cc): the timer button keeps its space, unseen ${JSON.stringify(tb)}`);
      }
    }
    await page.evaluate(() => { const t = document.querySelector('.rally-confirm'); if (t && !t.classList.contains('ticked')) t.click(); });
    await sleep(700);
    const armed = await page.evaluate(() => { const t = document.querySelector('.rally-transmit'); return !!t && !t.disabled; });
    check(armed, `${tag}: Send in my scores is ready after two goes and the tick`);
    await page.evaluate(() => document.querySelector('.rally-transmit').click());
    await sleep(1400);
    for (let i = 0; i < 25; i++) {
      const gone = await page.evaluate(() => { const b = document.querySelector('.badge-pop button'); if (b) { b.click(); return false; } return !document.querySelector('.badge-pop'); });
      if (gone) break; await sleep(420);
    }
    await page.waitForFunction(() => { const r = document.querySelector('.rally-reveal'); return r && r.childNodes.length; }, { timeout: want.wait || 8000 }).catch(() => {});
    await sleep(400);
    const s = await page.evaluate(() => {
      const r = document.querySelector('.rally-reveal'), sl = document.querySelector('.rally-sealed'), h = r && r.querySelector('h3');
      const mineRow = document.querySelector('.rally-team.is-mine .rally-team-total');
      return { calls: window.__tn, h: h ? h.textContent : '', sealedShown: !!(sl && !sl.hidden && sl.offsetParent), mine: mineRow ? Number(mineRow.textContent) : null };
    });
    check(s.calls === want.calls, `${tag} (dd): asked for the totals ${s.calls} time(s), want ${want.calls}`);
    check(!!s.h && !s.sealedShown, `${tag} (dd): the reveal is up and the sealed lines are gone ("${s.h}")`);
    if (want.place) check(s.h.indexOf(want.place) !== -1, `${tag} (dd): a clear lead still names the place "${want.place}"`);
    else check(!/place/.test(s.h), `${tag} (dd): no made-up place in "${s.h}"`);
    if (want.mineTotal != null) check(s.mine === want.mineTotal, `${tag} (dd): her team shows ${s.mine}, want ${want.mineTotal} (her own ${mine})`);
    noErrs(page, tag);
  } catch (e) { check(false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

(async () => {
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  const T = (n, a, b, c, m) => [{ name: 'Red', total: a, mine: m === 0 }, { name: 'Blue', total: b, mine: m === 1 }, { name: 'Gold', total: c, mine: m === 2 }];
  try {
    await sqTick(browser);
    await hub(browser);
    await l6Find(browser);
    /* 0-0-0 every time: three more asks, 3 s apart, then the plain heading */
    await rally(browser, 'E1 rally, nobody scored', [T(0, 0, 0, 0, 0)], { cc: true, calls: 4, wait: 16000, mineTotal: 0 });
    /* her score lands on the second ask, level with Blue: a shared total, no place */
    await rally(browser, 'E2 rally, a shared total', [T(0, 0, 0, 0, 0), T(0, 11, 11, 3, 0)], { calls: 2, wait: 9000, mineTotal: 11 });
    /* a clear lead on the first ask: no second ask, and the place is named */
    await rally(browser, 'E3 rally, a clear lead', [T(0, 11, 7, 3, 0)], { calls: 1, place: '1st place', mineTotal: 11 });
    /* live class: the poll waits for her score to land before it paints */
    await rally(browser, 'E4 rally in class, score lands late', [T(0, 0, 7, 3, 0), T(0, 11, 7, 3, 0)], { live: true, calls: 2, wait: 14000, place: '1st place', mineTotal: 11 });
  } finally {
    await browser.close(); srv.kill();
  }
  console.log((CONTROL ? 'CONTROL ' : '') + 'qa-v104: ' + PASS + ' pass, ' + FAILS.length + ' fail');
  process.exit(FAILS.length ? 1 : 0);
})();
