/* KS3 DT V114 · G4 · J3 L7 Teach It To See: a tiny drawing says why the button is grey (STUCK_FIXES_V114_SPEC.md J3-A).
   The fault: ink under 50 px (inkOK) greys the yellow button, and the line S.tooSmall "Draw a bit more first." was
   never shown. Draws in the REAL see hour (assets/see/hour.html, test flags new-fast), as j3l7see-help.js does:
     S1 a collect step (t-teach) with a ~30 px stroke in the box, after mouse-up → warn = tooSmall, button disabled
     S2 drawn on past 50 px → no warn, button enabled
     S3 a stroke out of the dotted box (Bias extra) → S.bad.out, which wins over tooSmall
     S4 sampled during a drag before mouse-up → never tooSmall (the screen's own warn, and the page line)
     S5 the about screen with a tiny stroke → the same warn
   CONTROL=1 runs see/ from 672580e7 (git archive into a temp dir): S1 and S5 must FAIL.
   NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v114-see.js */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), os = require('os'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..'), CONTROL = process.env.CONTROL === '1', SHA = '672580e7';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MUST = ['S1', 'S5'];
const res = {}; let PASS = 0; const FAILS = [];
const check = (id, ok, msg) => { (res[id] = res[id] || []).push(!!ok); if (ok) { PASS++; console.log('  PASS  ' + id + ' ' + msg); } else { FAILS.push(id + ' ' + msg); console.log('  FAIL  ' + id + ' ' + msg); } };
const TOO = 'Draw a bit more first.';

let SEE = path.join(ROOT, 'ks3-dt/platform/assets/see'), TMP = null;
if (CONTROL) {
  TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-v114-see-'));
  execSync('git archive ' + SHA + ' ks3-dt/platform/assets | tar -x -C "' + TMP + '"', { cwd: ROOT, maxBuffer: 1 << 28 });
  SEE = path.join(TMP, 'ks3-dt/platform/assets/see');
}
const People = require(path.join(SEE, 'see/people.js')).SeePeople;
const W = {}; new Function('window', fs.readFileSync(path.join(SEE, 'see/strings.js'), 'utf8'))(W);
const S = W.SeeStrings;
const PAGE = 'file://' + path.join(SEE, 'hour.html');

let browser;
async function fresh() {
  const p = await browser.newPage(); await p.setViewport({ width: 1366, height: 627, deviceScaleFactor: 1 });
  p._errs = []; p.on('pageerror', e => p._errs.push(e.message));
  await p.goto(PAGE + '?f=new-fast', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await sleep(400); return p;
}
const info = p => p.evaluate(() => App.info());
async function click(p, sel) {
  const h = await p.evaluateHandle(s => [...document.querySelectorAll(s)].find(e => e.offsetParent !== null && !e.disabled && !e.closest('[hidden]')) || null, sel);
  const e = h.asElement(); if (!e) return false; await e.click(); return true;
}
async function xy(p) { const box = await (await p.$('#pad')).boundingBox(), k = (box.width - 8) / 420; return { X: v => box.x + 4 + (v - 4) * k, Y: v => box.y + 4 + (v - 4) * k }; }
async function draw(p, strokes) { const { X, Y } = await xy(p); for (const s of strokes) { await p.mouse.move(X(s[0][0]), Y(s[0][1])); await p.mouse.down(); for (const q of s.slice(1)) await p.mouse.move(X(q[0]), Y(q[1])); await p.mouse.up(); } await sleep(200); }
async function until(p, scr) {
  let seed = 500;
  for (let k = 0; k < 400; k++) {
    const i = await info(p); if (i.scr === scr) return true;
    if (i.play) { await sleep(60); continue; }
    if (i.scr === 'f-who') { await click(p, '[data-act=s]'); continue; }
    if (i.pad && i.draw && !i.shown) { const P = People(seed++); let d = i.draw; if (d === 'own') d = 'cat'; const s = d === 'half' ? P.sun().concat(P.fish()) : P[d](); await draw(p, i.zone ? P.into(s, i.zone) : s); }
    if (!(await click(p, '#draw [data-want], #stage [data-want], #side [data-want]'))) { if (!(await click(p, '[data-act=menu]'))) return false; }
  }
  return false;
}
const read = (p, act) => p.evaluate(act => { const b = document.querySelector('#btns [data-act="' + act + '"]'); return { warn: document.getElementById('warn').textContent, dis: b ? b.disabled : null, scr: App.st().scr }; }, act);
const line = (x, y, len) => [[x, y], [x + len / 3, y], [x + 2 * len / 3, y], [x + len, y]];

(async () => {
  if (S.tooSmall !== TOO) { console.log('FAIL see/strings.js tooSmall is not "' + TOO + '"'); process.exit(2); }
  browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const errs = [];
  try {
    console.log('\n== S5 · the about screen ==');
    { const p = await fresh(); const i0 = await info(p);
      await draw(p, [line(180, 200, 30)]); const r = await read(p, 'go');
      check('S5', i0.scr === 'about' && r.warn === TOO && r.dis === true, 'about, a 30 px stroke: warn "' + r.warn + '", go disabled ' + r.dis);
      errs.push(...p._errs); await p.close(); }

    console.log('\n== S1, S2, S4 · a collect step (t-teach) ==');
    { const p = await fresh(); const got = await until(p, 't-teach');
      let r = await read(p, 'keep'); check('S1', got && r.warn === '' && r.dis === true, 'empty box: no warn, keep disabled (' + r.scr + ', "' + r.warn + '")');
      /* S4: during a drag, before mouse-up */
      const { X, Y } = await xy(p); await p.mouse.move(X(150), Y(150)); await p.mouse.down(); await p.mouse.move(X(160), Y(150)); await p.mouse.move(X(175), Y(150)); await sleep(100);
      const mid = await p.evaluate(() => { let w = null; try { w = (typeof SCREENS !== 'undefined' && SCREENS[App.st().scr]) ? SCREENS[App.st().scr]().warn : null; } catch (e) { w = 'ERR ' + e.message; } return { screenWarn: w, page: document.getElementById('warn').textContent }; });
      check('S4', mid.screenWarn !== TOO && mid.page !== TOO, 'during a drag: no tooSmall (screen warn "' + mid.screenWarn + '", page "' + mid.page + '")');
      await p.mouse.move(X(180), Y(150)); await p.mouse.up(); await sleep(250);
      r = await read(p, 'keep'); check('S1', r.warn === TOO && r.dis === true, 'a 30 px stroke, after mouse-up: warn "' + r.warn + '", keep disabled ' + r.dis);
      await draw(p, [line(180, 220, 40)]); r = await read(p, 'keep');
      check('S2', r.warn === '' && r.dis === false, 'drawn on past 50 px: no warn ("' + r.warn + '"), keep enabled ' + !r.dis);
      errs.push(...p._errs); await p.close(); }

    console.log('\n== S3 · out of the dotted box wins ==');
    { const p = await fresh(); const got = await until(p, 'x-menu');
      await click(p, '[data-arg=bad]'); await sleep(300); await click(p, '#stage [data-act=go]'); await sleep(400);
      const i = await info(p);
      if (!got || !i.zone) check('S3', false, 'reached the Bias collect step with a dotted box (' + i.scr + ', zone ' + JSON.stringify(i.zone) + ')');
      else {
        const z = i.zone, oy = z[1] > 200 ? z[1] - 60 : z[1] + z[3] + 40;   // a tiny stroke well outside the box
        await draw(p, [line(z[0] + 20, oy, 20)]); const r = await read(p, 'keep');
        check('S3', r.warn === S.bad.out && r.dis === true, 'a tiny stroke out of the box: "' + r.warn + '"');
      }
      errs.push(...p._errs); await p.close(); }
    check('ALL', errs.length === 0, 'no page errors' + (errs[0] ? ': ' + errs[0].slice(0, 160) : ''));
  } finally { await browser.close(); if (TMP) fs.rmSync(TMP, { recursive: true, force: true }); }
  if (CONTROL) {
    const red = MUST.filter(id => (res[id] || []).some(v => !v)), ok = red.length === MUST.length;
    console.log('\nqa-v114-see (CONTROL ' + SHA + '): red ' + red.join(', ') + ' of ' + MUST.join(', ') + ' -> ' + (ok ? 'CONTROL OK (red as it must be)' : 'CONTROL BROKEN'));
    process.exit(ok ? 0 : 1);
  }
  console.log('\nqa-v114-see: ' + (FAILS.length ? 'RED ' + FAILS.length + ' of ' + (PASS + FAILS.length) : 'PASS ' + PASS));
  process.exit(FAILS.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(2); });
