/* KS3 DT V114 · G2 · J1 L6 door: the long-wait line must show even when every call fails (STUCK_FIXES_V114_SPEC.md J1-B).
   The fault: PairKit drew the WAIT_HINT_MS hint and the "Work on my own" button only inside waitUi, which runs at the
   start and after a GOOD reply. With every call failing, or a call that never comes back, she sat on the radar for ever.
   The fix: the hint block runs from a 1-second timer started with the wait card, cleared by stop() and every exit.
   The gate mounts the real PairKit (real engines.js in the dev platform page) with a stand-in ctx.call and
   PairKit.WAIT_HINT_MS = 3000:
     D1 every call {ok:false,error:'transport'}: by 5 s the j1-06 line and ONE "Work on my own"; clicking it ends with 'own'
     D2 the call never resolves: the same
     D3 good 'waiting' replies: the hint and button appear as before
     D4 J1 L1 Vault words (no waitOwnLabel): the hint text as before, no own button
     D5 after leave or PairKit.stop no timer still runs: no page errors, no hint or box comes back in 5 s
   CONTROL=1 serves engines.js from 672580e7: D1 and D2 must FAIL.
   NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v114-doorwait.js [--port=8862] */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..'), PORT = +arg('port', process.env.KS3DT_OWN_PORT || 8862), CONTROL = process.env.CONTROL === '1', SHA = '672580e7';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MUST = ['D1', 'D2'];
const res = {}; let PASS = 0; const FAILS = [];
const check = (id, ok, msg) => { (res[id] = res[id] || []).push(!!ok); if (ok) { PASS++; console.log('  PASS  ' + id + ' ' + msg); } else { FAILS.push(id + ' ' + msg); console.log('  FAIL  ' + id + ' ' + msg); } };
const oldEngines = CONTROL ? execFileSync('git', ['show', SHA + ':ks3-dt/platform/engines.js'], { cwd: ROOT, maxBuffer: 1 << 27 }) : null;
const j6 = JSON.parse(fs.readFileSync(path.join(ROOT, 'ks3-dt/content/j1/lessons/j1-06.json'), 'utf8'));
const j1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'ks3-dt/content/j1/lessons/j1-01.json'), 'utf8'));
const W6 = (j6.chunks.find(c => c.config && c.config.pairWords) || {}).config.pairWords;
const W1 = (j1.chunks.find(c => c.config && c.config.words && c.config.words.waitLongSay) || {}).config.words;

async function run(browser, label, words, mode, after) {
  const page = await browser.newPage(); await page.setViewport({ width: 1366, height: 627 });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  if (CONTROL) {
    await page.setRequestInterception(true);
    page.on('request', q => /\/platform\/engines\.js(\?|$)/.test(q.url()) ? q.respond({ status: 200, contentType: 'text/javascript', body: oldEngines }) : q.continue());
  }
  await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-8A&as=anya`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.PairKit && window.App && window.App.armButton, { timeout: 20000 });
  /* the dev page draws its hub (showHub sets App.state.lesson = null) a few seconds after load: let it settle first,
     or the gate's stand-in lesson is wiped and PairKit rightly treats the wait as stale */
  await page.waitForNetworkIdle({ idleTime: 800, timeout: 20000 }).catch(() => {});
  await sleep(2500);
  await page.evaluate((words, mode) => {
    App.GHOST_MS = 0;
    window.__calls = 0; window.__cb = null;
    const host = document.createElement('div'); host.id = 'gate-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#fff;overflow:auto;padding:12px';
    document.body.appendChild(host);
    App.state = App.state || {}; App.state.pairing = 1; App.state.chunkIdx = 0; App.state.lesson = { id: 'j1-06' };
    PairKit.WAIT_HINT_MS = 3000;
    const ctx = { lesson: { id: 'j1-06' }, call: function (name) {
      window.__calls++;
      if (mode === 'transport') return Promise.resolve({ ok: false, error: 'transport' });
      if (mode === 'never') return new Promise(function () {});
      return Promise.resolve({ ok: true, state: 'waiting' });
    } };
    PairKit.ensure(ctx, host, function (m) { window.__cb = m; }, words, { quiet: true });
  }, words, mode);
  const read = () => page.evaluate(() => {
    const h = document.querySelector('#gate-host .pw-hint');
    return { box: !!document.querySelector('#gate-host .pair-wait'), hint: h && !h.hidden ? h.textContent : '', own: document.querySelectorAll('#gate-host .pw-own').length, cb: window.__cb, calls: window.__calls };
  });
  const out = await after(page, read);
  check(label, errs.length === 0, 'no page errors' + (errs[0] ? ': ' + errs[0].slice(0, 120) : ''));
  await page.close();
  return out;
}

(async () => {
  if (!W6 || !W6.waitOwnLabel || !W1 || W1.waitOwnLabel) { console.log('FAIL the j1-06 or j1-01 pair words are not as the gate expects'); process.exit(2); }
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(700);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  try {
    for (const [id, mode, what] of [['D1', 'transport', 'every call fails'], ['D2', 'never', 'the call never comes back']]) {
      console.log('\n== ' + id + ' · ' + what + ' ==');
      await run(browser, id, W6, mode, async (page, read) => {
        await sleep(5000);
        const s = await read();
        check(id, s.hint === W6.waitLongSay, 'by 5 s the hint says "' + s.hint + '"');
        check(id, s.own === 1, 'one "' + W6.waitOwnLabel + '" button (' + s.own + ')');
        await sleep(2500);
        check(id, (await read()).own === 1, 'still one button after more ticks');
        await page.evaluate(() => { const b = document.querySelector('#gate-host .pw-own'); if (b) b.click(); });
        await sleep(300);
        const e = await read();
        check(id, e.cb === 'own' && !e.box, 'clicking it ends the wait with own (' + e.cb + ', box ' + e.box + ')');
      });
    }
    console.log('\n== D3 · good waiting replies ==');
    await run(browser, 'D3', W6, 'good', async (page, read) => {
      await sleep(5000);
      const s = await read();
      check('D3', s.hint === W6.waitLongSay && s.own === 1, 'the hint and one button appear (' + s.own + ')');
    });
    console.log('\n== D4 · J1 L1 Vault words ==');
    await run(browser, 'D4', W1, 'good', async (page, read) => {
      await sleep(5000);
      const s = await read();
      check('D4', s.hint === W1.waitLongSay && s.own === 0, 'the Vault hint as before, no own button ("' + s.hint + '", ' + s.own + ')');
    });
    await run(browser, 'D4', W1, 'transport', async (page, read) => {
      await sleep(5000);
      check('D4', (await read()).own === 0, 'calls failing: still no own button');
    });
    console.log('\n== D5 · nothing runs after leave or stop ==');
    const WL = Object.assign({}, W6, { leaveLabel: 'Leave', leaveSay: 'You can leave.' });
    await run(browser, 'D5', WL, 'transport', async (page, read) => {
      await sleep(1000);
      await page.evaluate(() => { const b = document.querySelector('#gate-host .pw-leave'); if (b) b.click(); });
      await sleep(300);
      const a = await read();
      await sleep(5000);
      const b = await read();
      check('D5', a.cb === 'left' && !a.box && !b.box && b.calls === a.calls, 'after leave: no box comes back and no call is made (' + a.calls + ' → ' + b.calls + ')');
    });
    await run(browser, 'D5', W6, 'transport', async (page, read) => {
      await sleep(1000);
      await page.evaluate(() => PairKit.stop());
      const a = await read();
      await sleep(5000);
      const b = await read();
      check('D5', !b.hint && b.own === 0 && b.calls === a.calls, 'after PairKit.stop: no hint, no button, no call in 5 s (' + a.calls + ' → ' + b.calls + ')');
    });
  } finally { await browser.close(); srv.kill(); }
  if (CONTROL) {
    const red = MUST.filter(id => (res[id] || []).some(v => !v));
    const ok = red.length === MUST.length;
    console.log('\nqa-v114-doorwait (CONTROL ' + SHA + '): red ' + red.join(', ') + ' of ' + MUST.join(', ') + ' -> ' + (ok ? 'CONTROL OK (red as it must be)' : 'CONTROL BROKEN'));
    process.exit(ok ? 0 : 1);
  }
  console.log('\nqa-v114-doorwait: ' + (FAILS.length ? 'RED ' + FAILS.length + ' of ' + (PASS + FAILS.length) : 'PASS ' + PASS));
  process.exit(FAILS.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(2); });
