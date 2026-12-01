/* KS3 DT V112 · the 1 Dec live re-walk of J2 L6 and J2 L4 (step 7 of his order).
   F-J2L6-2  Part 5 "Pin a box": =B3*(1+$B1) in C3 was called right ("Now press Fill down") although filling it
             down goes wrong. The top box is only called right when filling it down would work; otherwise the
             line asks for both $ signs. The planned wobble on c5-fill is left alone.
   F-J2L6-1  both "what will it show" questions say the change first: "Guess first. After …".
   F-J2L6-3  free time challenges 3 and 4: the Stuck? Show me steps cover above zero as well as below zero,
             and following them from either side wins the challenge.
   F-J2L4-6b J2 L4 Your room: once the room is ready, the job line says "Click Publish my room to the class
             adventure." and Show me rings that button (not Run).
   CONTROL=1 serves the hour files from git HEAD and ROOT=<a checkout of HEAD> serves the old app.js:
   the [engine] checks must FAIL.
     NODE_PATH=$(npm root -g) PORT=8884 node ks3-dt/tools/record-tutorial/qa-v112-fixes.js
     CONTROL=1 ROOT=<checkout of HEAD> NODE_PATH=$(npm root -g) PORT=8884 node ks3-dt/tools/record-tutorial/qa-v112-fixes.js */
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process'), { spawn } = require('child_process');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/Users/damiengartland/Sites/ols-digital-skills/ks3-dt/tools/record-tutorial/node_modules/playwright')); }
const puppeteer = require('puppeteer');
const ASSETS = path.join(__dirname, '../../platform/assets');
const CONTROL = process.env.CONTROL === '1';
const ROOT = path.resolve(process.env.ROOT || path.join(__dirname, '../../..'));
const PORT = +process.env.PORT || 8884;
const FILES = ['hour.html', 'hour/main.js', 'hour/strings.js', 'hour/judge.js'];
const OLD = f => cp.execSync('git show HEAD:ks3-dt/platform/assets/headliner/' + f, { cwd: path.join(__dirname, '../../..'), encoding: 'utf8', maxBuffer: 1 << 26 });
const SERVE = {};
for (const f of FILES) SERVE[path.join(ASSETS, 'headliner', f)] = CONTROL ? OLD(f) : fs.readFileSync(path.join(ASSETS, 'headliner', f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (c, msg, kind) => { if (c) pass++; else fail++; console.log((c ? '  ok    ' : '  FAIL  ') + '[' + (kind || 'engine') + '] ' + msg); return c; };

/* ---------- static: the words ---------- */
const STR = SERVE[path.join(ASSETS, 'headliner/hour/strings.js')];
const S = (() => { const w = {}; new Function('window', STR)(w); return w.HL_STRINGS || w.STRINGS || w.S || Object.values(w)[0]; })();
check(!!S && !!S.c1 && !!S.c5, 'strings.js loads (' + Object.keys(S || {}).slice(0, 6).join(',') + ')', 'control');
check(/^Guess first\. After B3 becomes 1,300, what will D3 show\?$/.test(S.c1.predict), 'Part 1 question says the change first (' + S.c1.predict + ')');
check(/^Guess first\. After the VAT in B1 goes up to 25%, what will C4 show\?$/.test(S.c5.predict), 'Part 5 question says the change first (' + S.c5.predict + ')');
check(!/Before you change/.test(STR), 'no question starts "Before you change"');
check(/Fill down would move B1\. Type the sum in C3 again with both \$ signs: =B3\*\(1\+\$B\$1\)\./.test(S.c5.judge3.pinFirst || ''), 'Part 5 has a line for a right C3 that will not fill down (pinFirst)');
const help = i => ((S.close && S.close.free && S.close.free[i] && (S.close.free[i].help || [])) || []).join(' ');
check(/If D12 is below zero/.test(help(2)) && /If D12 is above zero/.test(help(2)), 'challenge 3 help covers below zero AND above zero (' + help(2).slice(0, 80) + ')');
check(/If D12 is below zero/.test(help(3)) && /If D12 is above zero/.test(help(3)), 'challenge 4 help covers below zero AND above zero (' + help(3).slice(0, 80) + ')');
check((S.close.free[2].help || []).length === 3 && (S.close.free[3].help || []).length === 3, 'both help sets still have three steps', 'control');

/* ---------- the hour, as a pupil ---------- */
async function open(b, q) {
  const page = await b.newPage({ viewport: { width: 1366, height: 484 } });
  const errs = []; page.on('pageerror', e => errs.push(String(e).split('\n')[0]));
  await page.route('http://gate.local/**', route => {
    const u = new URL(route.request().url()); const p = path.join(ASSETS, decodeURIComponent(u.pathname));
    if (SERVE[p] != null) return route.fulfill({ status: 200, contentType: TYPES[path.extname(p)], body: SERVE[p] });
    if (!p.startsWith(ASSETS) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(p)] || 'application/octet-stream', body: fs.readFileSync(p) });
  });
  await page.route(/^https?:\/\/(?!gate\.local)/, route => route.abort());
  await page.goto('http://gate.local/headliner/hour.html?' + q + '#' + encodeURIComponent(JSON.stringify({ test: 1 })), { waitUntil: 'load' });
  await page.waitForFunction(() => window.Hour, null, { timeout: 15000 });
  page.errs = errs; return page;
}
const cellSel = ref => '[data-cell="' + ref + '"]';
async function type(page, ref, text) { await page.click(cellSel(ref)); await page.keyboard.type(text); await page.keyboard.press('Enter'); await page.waitForTimeout(120); }
const line = page => page.evaluate(() => { const l = document.querySelector('main .line'); return l ? l.textContent : ''; });
const mainText = page => page.evaluate(() => document.querySelector('main').innerText);
async function fill(page, from) { await page.click(cellSel(from)); await page.click('[data-act="fill"]'); await page.waitForTimeout(150); }
/* D12 as a number, the way a pupil reads it: minus sign or brackets mean below zero */
const d12 = page => page.evaluate(() => { const t = document.querySelector('[data-cell="D12"]').textContent.trim(); const n = +t.replace(/[^0-9.]/g, ''); return /^[-−–(]|[-−–]£/.test(t) ? -n : n; });
const cellNum = (page, ref) => page.evaluate(r => +document.querySelector('[data-cell="' + r + '"]').textContent.replace(/[^0-9.]/g, ''), ref);

async function hourChecks(b) {
  /* F-J2L6-2: Part 5, C3 right but not pinned */
  for (const f of ['=B3*(1+$B1)', '=B3*(1+B1)']) {
    const page = await open(b, 'at=c5-pinfill');
    /* as she meets it live: the first fill went wrong, so C4 to C6 hold the wobbled copies */
    await page.evaluate(() => { const M = Hour.book.sheet('merch'); M.set('C3', '=B3*(1+B1)'); M.fillDown('C3', 'C6'); Hour.go(Hour.ids().indexOf('c5-pinfill')); });
    await type(page, 'C3', f); const l = await line(page);
    check(/with both \$ signs: =B3\*\(1\+\$B\$1\)/.test(l) && !/Now press Fill down/.test(l), 'Part 5, C3 ' + f + ': asks for both $ signs, never "Now press Fill down" (' + l.slice(0, 70) + ')');
    await page.close();
  }
  { const page = await open(b, 'at=c5-pinfill');
    await page.evaluate(() => { const M = Hour.book.sheet('merch'); M.set('C3', '=B3*(1+B1)'); M.fillDown('C3', 'C6'); Hour.go(Hour.ids().indexOf('c5-pinfill')); });
    await type(page, 'C3', '=B3*(1+$B$1)'); let l = await line(page);
    check(/C3 is right\. Now press Fill down/.test(l), 'Part 5, C3 =B3*(1+$B$1): still told to press Fill down (' + l.slice(0, 70) + ')', 'control');
    await fill(page, 'C3'); l = await line(page);
    check(/The four prices are 14\.40/.test(l), 'Part 5: fill down then wins (' + l.slice(0, 60) + ')', 'control');
    check(page.errs.length === 0, 'no page errors on Part 5' + (page.errs.length ? ': ' + page.errs.join('; ') : ''), 'control');
    await page.close(); }
  /* B$1 pins the row, which is all a fill down needs: it is told to fill, and the fill wins */
  { const page = await open(b, 'at=c5-pinfill');
    await page.evaluate(() => { const M = Hour.book.sheet('merch'); M.set('C3', '=B3*(1+B1)'); M.fillDown('C3', 'C6'); Hour.go(Hour.ids().indexOf('c5-pinfill')); });
    await type(page, 'C3', '=B3*(1+B$1)'); let l = await line(page);
    check(/C3 is right\. Now press Fill down/.test(l), 'Part 5, C3 =B3*(1+B$1) (fills down safely): told to press Fill down (' + l.slice(0, 70) + ')', 'control');
    await fill(page, 'C3'); l = await line(page);
    check(/The four prices are 14\.40/.test(l), 'Part 5, B$1: fill down then wins, so the line told the truth (' + l.slice(0, 60) + ')', 'control');
    await page.close(); }
  { const page = await open(b, 'at=c5-fill');
    await type(page, 'C3', '=B3*(1+B1)'); let l = await line(page);
    check(!/with both \$ signs/.test(l), 'Part 5 first fill (the planned wobble): no pin line before she fills (' + l.slice(0, 60) + ')', 'control');
    await fill(page, 'C3'); const t = await mainText(page);
    check(!/The four prices are/.test(t) && /C4|C5|C6/.test(t), 'Part 5 first fill still wobbles on purpose', 'control');
    await page.close(); }

  /* F-J2L6-3: reach challenges 3 and 4 the way qa-j2l6-walk does, then follow the new steps from above zero */
  const page = await open(b, 'at=free');
  await type(page, 'B3', '1200'); await type(page, 'C3', '27');
  await type(page, 'C3', '25'); await type(page, 'B3', '1269');
  let t = await mainText(page);
  check(/Challenge 3 of 5/i.test(t), 'reached challenge 3', 'control');
  await type(page, 'B3', '1200');
  /* above zero: the fee is too low */
  await type(page, 'D10', '16000');
  let p = await d12(page);
  check(p > 0, 'challenge 3 at £16,000: D12 is above zero (' + p + ')', 'control');
  await type(page, 'D10', String(16000 + p));                     /* "If D12 is above zero, add that amount to the fee." */
  t = await mainText(page);
  if (/Not yet/.test(await line(page))) { await type(page, 'D10', String(16000 + p - 1)); t = await mainText(page); }   /* "If D13 says Not yet, take one more pound off the fee." */
  check(/You found it\. At £16,299/.test(t), 'challenge 3 from above zero: following the three steps wins at £16,299', 'design');
  check(/Challenge 4 of 5/i.test(t), 'reached challenge 4', 'control');
  await type(page, 'D10', '18000');
  /* above zero: too many T-shirts. Both ways a pupil may round "how many T-shirts bring in that much money" */
  for (const round of ['down', 'up']) {
    await type(page, 'B5', '600');
    p = await d12(page);
    const n = round === 'down' ? Math.floor(p / 12) : Math.ceil(p / 12);
    await type(page, 'B5', String(600 - n));                         /* "If D12 is above zero, take that many T-shirts off B5." */
    let l = await line(page); t = await mainText(page);
    if (/Not yet/.test(l)) { await type(page, 'B5', String(600 - n + 1)); t = await mainText(page); }   /* "If D13 says Not yet, add one more T-shirt." */
    const won = /You found it\. Sell 542 T-shirts/.test(t);
    check(won, 'challenge 4 from 600 (rounding ' + round + ', D12 ' + p + '): following the steps wins at 542', 'design');
    if (won) break;   /* a win moves her on to challenge 5 */
  }
  check(page.errs.length === 0, 'no page errors in free time' + (page.errs.length ? ': ' + page.errs.join('; ') : ''), 'control');
  await page.close();
}

/* ---------- the app: J2 L4 Your room, ready to publish ---------- */
async function appChecks() {
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage(); await page.setViewport({ width: 1366, height: 737 });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-10A&as=orla`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
    await sleep(600);
    await page.evaluate(() => { App.state.me.L = {}; App.openLesson((App.state.man.lessons.find(l => Number(l.num) === 2) || App.state.man.lessons[1]).id, {}); });
    await page.waitForFunction(() => App.state.chunks && App.state.chunks.length && !document.getElementById('player').hidden, { timeout: 20000 });
    await sleep(1500);
    const JOB = 'Build your room, then publish it.';
    const read = () => page.evaluate(() => ({ job: document.getElementById('job-text').textContent, steps: [...document.querySelectorAll('#showme-steps li')].map(l => l.textContent) }));
    /* the room as engines.js draws it: code box, Run, and the publish button greyed until the room is ready */
    await page.evaluate(job => {
      App.showMe.close();
      const host = document.getElementById('chunk-host');
      host.innerHTML = '<div class="pyrun"><textarea class="pyrun-code"></textarea><button class="primary-btn pyrun-run" type="button">Run my program</button>' +
        '<div class="pth-publish"><button class="ghost-btn pth-publish-btn" type="button" disabled>Publish my room to the class adventure</button><p class="pth-publish-note">Finish all three jobs first.</p></div></div>';
      App.showMe.mount({ id: 'zz3', engine: 'pyrun', config: { job: job, showMe: ['Type your room in the box.', 'Click Run my program.'] } });
    }, JOB);
    await sleep(1000);
    let r = await read();
    check(r.job === JOB, 'room not ready (publish greyed): the job line keeps the part\'s own words (got "' + r.job + '")', 'control');
    /* all three jobs done: engines.js setPublish(true) */
    await page.evaluate(() => { const b = document.querySelector('.pth-publish-btn'); b.disabled = false; b.className = 'primary-btn pth-publish-btn'; document.querySelector('.pth-publish-note').textContent = 'Your room is ready.'; });
    await sleep(1000);
    r = await read();
    check(r.job === 'Click Publish my room to the class adventure.', 'room ready: job line says "Click Publish my room to the class adventure." (got "' + r.job + '")');
    check(r.steps.length === 1 && r.steps[0] === 'Click Publish my room to the class adventure.', 'room ready: Show me steps say to click Publish (got ' + JSON.stringify(r.steps) + ')');
    await page.click('#job-help'); await sleep(700);
    const rung = await page.evaluate(() => [...document.querySelectorAll('#chunk-host .sm-ring')].map(e => e.className));
    check(rung.length === 1 && /pth-publish-btn/.test(rung[0]), 'room ready: Show me rings the Publish button, not Run (got ' + JSON.stringify(rung) + ')');
    await page.evaluate(() => App.showMe.close());
    /* published: the ring moves on to the way on (V106 F-J2L4-6 still holds) */
    await page.evaluate(() => { const p = document.querySelector('.pth-publish'); p.outerHTML = '<div class="pth-published"><p>Your room is in the class adventure.</p><button class="primary-btn pth-published-go" type="button">See the optional twist</button></div>'; });
    await sleep(800);
    await page.click('#job-help'); await sleep(700);
    const rung2 = await page.evaluate(() => [...document.querySelectorAll('#chunk-host .sm-ring')].map(e => e.className));
    check(rung2.length === 1 && /pth-published-go/.test(rung2[0]), 'published: Show me rings See the optional twist (got ' + JSON.stringify(rung2) + ')', 'control');
    await page.evaluate(() => App.showMe.close());
    check(errs.length === 0, 'no page errors in the app ' + JSON.stringify(errs.slice(0, 3)), 'control');
  } finally { await browser.close(); srv.kill(); }
}

(async () => {
  const b = await chromium.launch();
  try { await hourChecks(b); } catch (e) { fail++; console.log('  FAIL  [engine] hour gate crashed: ' + String(e).split('\n')[0]); }
  await b.close();
  try { await appChecks(); } catch (e) { fail++; console.log('  FAIL  [engine] app gate crashed: ' + String(e).split('\n')[0]); }
  console.log('qa-v112-fixes' + (CONTROL ? ' CONTROL' : '') + ': ' + pass + ' pass, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
