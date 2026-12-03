/* KS3 DT V114 · G3 · J2 L6 The Headliner hour: help that names the fix (STUCK_FIXES_V114_SPEC.md J2-A to J2-F).
   Drives the REAL hour page (assets/headliner/hour.html?at=<screen>, test mode) by clicking boxes and typing,
   as j2l6-walk.js does. The spec words are written here (not read from strings.js) so CONTROL can fail on them.
     A1 c5-fill: hint pressed three times gives c5.f1, f2, f3; none names D3, D4 or D5; no <code>
     B1 D13 =IF(D12>0,"Book her") → wrongFalse      B2 =IF(D12<0,"Book her","Not yet") → the old 'wrong' line
     B3 =IF(D12>0,"Book her","Not yte") → wrongOther  B4 =D12>0 → wrongOther, not wrongFalse
     C1 D6 =D3+D4+D5+D6 and =SUM(D3:D6) → selfRef naming D6
     C2 Shop C3 =B3x(1+B1) and =B3×(1+B1) → timesX    C3 D13 =IF(D12>0,Book her,Not yet) → still ifNoQuotes
     D1 B3 "1300." and B1 ".25" accepted              D2 "1 300" → numSpace, "0,25" → numComma, "1,300" accepted
     E1 idle 20 s → .nudge; 40 s → .nudge2 + "Click this" tag in the coach; a click clears both; after hint 3 no
        tag; the c4 clock screen never; paused never (one real 21 s wait, the rest by moving Hour.state.idleAt back)
     F1 the packed j2-06 free-time help has the new words, and the free-time button reads Done
   CONTROL=1 runs the hour from 672580e7 (git archive into a temp dir) and the 672580e7 packed lesson:
   A1 B1 B3 C1 C2 D1 D2 E1 F1 must FAIL; B2 and C3 must pass on both.
   NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v114-hour.js */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), os = require('os'), { execFileSync, execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..'), CONTROL = process.env.CONTROL === '1', SHA = '672580e7';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MUST_RED = ['A1', 'B1', 'B3', 'C1', 'C2', 'D1', 'D2', 'E1', 'F1'], MUST_GREEN = ['B2', 'C3'];
const res = {}; let PASS = 0; const FAILS = [];
const check = (id, ok, msg) => { (res[id] = res[id] || []).push(!!ok); if (ok) { PASS++; console.log('  PASS  ' + id + ' ' + msg); } else { FAILS.push(id + ' ' + msg); console.log('  FAIL  ' + id + ' ' + msg); } };

const NEW = {
  f1: 'Click C3. The small square sits at its bottom right corner.',
  f2: 'Press and hold the left mouse button on the square. Drag down over C4, C5 and C6. Then let go.',
  f3: 'Click C3, then press Fill down. It does the drag for you.',
  wrongFalse: 'D13 shows FALSE. Add a comma, then "Not yet" in quote marks, before the last bracket.',
  wrongOther: 'D13 should show Not yet. Read the card again, then check your sum.',
  selfRef: '{cell} cannot use itself in its own sum. Leave {cell} out.',
  timesX: 'Use * for times, not x. Hold Shift and press 8.',
  numSpace: 'Type the number with no spaces.',
  numComma: 'Use a full stop for the decimal point, not a comma.',
  clickThis: 'Click this',
  freeHelp: 'You have five challenges to do on your own sheet. Nothing is marked. Press Done when you have finished.'
};

let ASSETS = path.join(ROOT, 'ks3-dt/platform/assets'), LESSON = path.join(ROOT, 'ks3-dt/content/j2/lessons/j2-06.json'), TMP = null;
if (CONTROL) {
  TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-v114-hour-'));
  execSync('git archive ' + SHA + ' ks3-dt/platform/assets/headliner ks3-dt/platform/assets/img ks3-dt/platform/assets/fonts ks3-dt/content/j2/lessons/j2-06.json | tar -x -C "' + TMP + '"', { cwd: ROOT, maxBuffer: 1 << 28 });
  ASSETS = path.join(TMP, 'ks3-dt/platform/assets'); LESSON = path.join(TMP, 'ks3-dt/content/j2/lessons/j2-06.json');
}
const HOUR = 'file://' + path.join(ASSETS, 'headliner/hour.html');
const W = {}; new Function('window', fs.readFileSync(path.join(ASSETS, 'headliner/hour/strings.js'), 'utf8'))(W);
const S = W.S, C = S.common;
const url = at => HOUR + '?at=' + at + '#' + encodeURIComponent(JSON.stringify({ test: 1 }));

let browser;
async function open(at, errs) {
  const page = await browser.newPage(); await page.setViewport({ width: 1366, height: 768 });
  page.on('pageerror', e => errs.push(at + ': ' + e.message));
  await page.goto(url(at), { waitUntil: 'load' });
  await page.waitForFunction(() => window.Hour && window.Hour.screen, { timeout: 15000 });
  await sleep(300);
  return page;
}
async function typeIn(page, ref, text) {
  await page.click('[data-cell="' + ref + '"]'); await sleep(80);
  await page.keyboard.down('Meta'); await page.keyboard.press('a'); await page.keyboard.up('Meta');
  await page.evaluate(() => { const f = document.getElementById('fbar'); if (f) { f.value = ''; } });
  await page.keyboard.type(text); await page.keyboard.press('Enter'); await sleep(250);
  return page.evaluate(() => { const l = document.querySelector('.coach .line'); return { line: l ? l.textContent : '', ok: !!window.Hour.state.ok }; });
}
async function one(at, ref, text, errs) { const p = await open(at, errs); const r = await typeIn(p, ref, text); await p.close(); return r; }
const nudge = page => page.evaluate(() => {
  const b = document.querySelector('[data-act="hint"]'), coach = document.querySelector('.coach');
  const tag = coach ? Array.from(coach.querySelectorAll('*')).some(n => n.children.length === 0 && n.textContent.trim() === 'Click this') : false;
  return { btn: !!b, n1: !!(b && b.classList.contains('nudge')), n2: !!(b && b.classList.contains('nudge2')), tag, anyNudge: !!document.querySelector('.nudge, .nudge2') };
});
const idleBack = (page, ms) => page.evaluate(ms => { if (typeof window.Hour.state.idleAt === 'number') window.Hour.state.idleAt -= ms; }, ms);

(async () => {
  browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const errs = [];
  try {
    console.log('\n== A1 · Part 5 fill hints ==');
    { const p = await open('c5-fill', errs);
      for (let i = 0; i < 3; i++) { await p.click('[data-act="hint"]'); await sleep(150); }
      const h = await p.evaluate(() => ({ hints: Array.from(document.querySelectorAll('.coach .hint')).map(n => n.textContent.trim()), code: document.querySelectorAll('.coach code').length }));
      check('A1', JSON.stringify(h.hints) === JSON.stringify([NEW.f1, NEW.f2, NEW.f3]), 'the three hints are c5.f1-f3 (' + JSON.stringify(h.hints).slice(0, 160) + ')');
      check('A1', !h.hints.some(t => /\bD[345]\b/.test(t)), 'no hint names D3, D4 or D5');
      check('A1', h.code === 0, 'no <code> in the hints (' + h.code + ')');
      await p.close(); }

    console.log('\n== B · Part 3 IF lines ==');
    let r = await one('c3-ask', 'D13', '=IF(D12>0,"Book her")', errs); check('B1', r.line === NEW.wrongFalse, 'one-comma IF → wrongFalse ("' + r.line + '")');
    r = await one('c3-ask', 'D13', '=IF(D12<0,"Book her","Not yet")', errs); check('B2', r.line === S.c3.judge.wrong, 'branches the wrong way → the old wrong line ("' + r.line + '")');
    r = await one('c3-ask', 'D13', '=IF(D12>0,"Book her","Not yte")', errs); check('B3', r.line === NEW.wrongOther, 'misspelt words → wrongOther ("' + r.line + '")');
    r = await one('c3-ask', 'D13', '=D12>0', errs); check('B4', r.line !== NEW.wrongFalse && (r.line === NEW.wrongOther || CONTROL), 'no IF → wrongOther, not wrongFalse ("' + r.line + '")');

    console.log('\n== C · error lines that name the fix ==');
    const sr = NEW.selfRef.split('{cell}').join('D6');
    r = await one('c2-d6', 'D6', '=D3+D4+D5+D6', errs); check('C1', r.line === sr, '=D3+D4+D5+D6 → selfRef D6 ("' + r.line + '")');
    r = await one('c2-d6', 'D6', '=SUM(D3:D6)', errs); check('C1', r.line === sr, '=SUM(D3:D6) → selfRef D6 ("' + r.line + '")');
    r = await one('c5-c3', 'C3', '=B3x(1+B1)', errs); check('C2', r.line === NEW.timesX, '=B3x(1+B1) → timesX ("' + r.line + '")');
    r = await one('c5-c3', 'C3', '=B3×(1+B1)', errs); check('C2', r.line === NEW.timesX, '=B3×(1+B1) → timesX ("' + r.line + '")');
    r = await one('c3-ask', 'D13', '=IF(D12>0,Book her,Not yet)', errs); check('C3', r.line === C.ifNoQuotes, 'IF with no quote marks → ifNoQuotes ("' + r.line + '")');

    console.log('\n== D · typed numbers ==');
    r = await one('c1-change', 'B3', '1300.', errs); check('D1', r.ok, 'B3 "1300." accepted ("' + r.line + '")');
    r = await one('c5-change', 'B1', '.25', errs); check('D1', r.ok, 'B1 ".25" accepted ("' + r.line + '")');
    r = await one('c1-change', 'B3', '1 300', errs); check('D2', !r.ok && r.line === NEW.numSpace, 'B3 "1 300" → numSpace ("' + r.line + '")');
    r = await one('c5-change', 'B1', '0,25', errs); check('D2', !r.ok && r.line === NEW.numComma, 'B1 "0,25" → numComma ("' + r.line + '")');
    r = await one('c1-change', 'B3', '1,300', errs); check('D2', r.ok, 'B3 "1,300" still accepted ("' + r.line + '")');

    console.log('\n== E1 · the hint button nudges ==');
    { const p = await open('c1-ask', errs);
      let s = await nudge(p); check('E1', s.btn && !s.n1 && !s.tag, 'at open: a hint button, no nudge');
      await sleep(21500); s = await nudge(p); check('E1', s.n1 && !s.n2 && !s.tag, 'after a real 21 s idle: .nudge, no ring, no tag (' + JSON.stringify(s) + ')');
      await idleBack(p, 20000); await sleep(1300); s = await nudge(p); check('E1', s.n2 && s.tag, 'at 41 s: .nudge2 and the "Click this" tag in the coach (' + JSON.stringify(s) + ')');
      await p.mouse.click(5, 5); await sleep(1300); s = await nudge(p); check('E1', s.btn && !s.n1 && !s.n2 && !s.tag, 'a click clears both (' + JSON.stringify(s) + ')');
      await idleBack(p, 21000); await sleep(1300); s = await nudge(p); check('E1', s.n1 && !s.n2, 'the count restarted: .nudge again 21 s after the click (' + JSON.stringify(s) + ')');
      for (let i = 0; i < 3; i++) { await p.click('[data-act="hint"]'); await sleep(150); }
      await idleBack(p, 45000); await sleep(1300); s = await nudge(p); check('E1', !s.btn && !s.tag && !s.anyNudge, 'after hint 3: no button, no tag (' + JSON.stringify(s) + ')');
      await p.close(); }
    { const p = await open('c4-q1', errs);
      const ph = await p.evaluate(() => window.Hour.clock().phase);
      await idleBack(p, 45000); await sleep(1300); const s = await nudge(p);
      check('E1', ph === 'predict' && !s.tag && !s.anyNudge, 'the c4 call clock screen: never (' + ph + ', ' + JSON.stringify(s) + ')');
      await p.close(); }
    { const p = await open('c1-ask', errs);
      await p.evaluate(() => { const b = document.querySelector('[data-act="pause"]'); if (b) b.click(); else window.Hour.state.paused = true; });
      await sleep(200); const paused = await p.evaluate(() => window.Hour.state.paused);
      await idleBack(p, 45000); await sleep(1300); const s = await nudge(p);
      check('E1', paused && !s.tag && !s.anyNudge, 'paused: never (' + paused + ', ' + JSON.stringify(s) + ')');
      await p.close(); }
    { /* the tag sits inside the coach panel and inside the window at 1366 x 768 */
      const p = await open('c1-ask', errs); await idleBack(p, 45000); await sleep(1300);
      const fit = await p.evaluate(() => { const b = document.querySelector('[data-act="hint"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { inBtn: b.scrollWidth <= b.clientWidth + 1, right: r.right <= innerWidth }; });
      check('E1', !!fit && fit.inBtn && fit.right, 'the ringing button keeps its words inside and sits in the window (' + JSON.stringify(fit) + ')');
      await p.close(); }

    console.log('\n== F1 · free-time help ==');
    { const L = JSON.parse(fs.readFileSync(LESSON, 'utf8'));
      const free = L.chunks.find(c => c.config && c.config.stage === 'free');
      check('F1', !!free && free.config.help === NEW.freeHelp, 'the packed free-time help has the new words ("' + (free ? free.config.help : '') + '")');
      check('F1', C.done === 'Done', 'the free-time button reads ' + C.done);
      const m = fs.readFileSync(path.join(ASSETS, 'headliner/hour/main.js'), 'utf8');
      check('F1', /data-act="free-done">' \+ esc\(C\.done\)/.test(m), 'the free-time button is drawn from C.done'); }

    check('ALL', errs.length === 0, 'no page errors' + (errs[0] ? ': ' + errs[0].slice(0, 160) : ''));
  } finally { await browser.close(); if (TMP) fs.rmSync(TMP, { recursive: true, force: true }); }
  if (CONTROL) {
    const red = MUST_RED.filter(id => (res[id] || []).some(v => !v));
    const green = MUST_GREEN.filter(id => (res[id] || []).every(v => v));
    const ok = red.length === MUST_RED.length && green.length === MUST_GREEN.length;
    console.log('\nqa-v114-hour (CONTROL ' + SHA + '): red ' + red.join(', ') + ' of ' + MUST_RED.join(', ') + '; green ' + green.join(', ') + ' of ' + MUST_GREEN.join(', ') + ' -> ' + (ok ? 'CONTROL OK (red as it must be)' : 'CONTROL BROKEN'));
    process.exit(ok ? 0 : 1);
  }
  console.log('\nqa-v114-hour: ' + (FAILS.length ? 'RED ' + FAILS.length + ' of ' + (PASS + FAILS.length) : 'PASS ' + PASS));
  process.exit(FAILS.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(2); });
