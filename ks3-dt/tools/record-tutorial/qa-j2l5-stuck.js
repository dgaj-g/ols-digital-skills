/* J2 L5 The Search · "Stuck? Show me" inside the story · gate written 3 Dec 2026, BEFORE the help was built.
   Pupils do this lesson alone for cover. The shell's corner "Stuck?" only says general things, so the hour gets its own
   green "Stuck? Show me" at the right of the chapter strip. It opens a "Do this" card with the steps for what is on screen
   NOW, rings the next thing to use and tags it. Idle 20 s: the button pulses; 40 s: the ring shows. Spec: STEPS.md in
   KS3 DT Platform/J2L5_STUCK_3DEC.
   Checks (each at 1366x681 unless named):
     - the S.help steps: 1 to 3 a card, each step 10 words or fewer, each sentence 14 or fewer, the still-stuck line on the card;
     - Read it, film Next, tour note, task (empty box, lines typed, wrong run), quiz (all answers ringed, then the ones left),
       guess (every guess, then Run), Stop it, name box, free flight: the right steps, the ring round the right thing, the tag;
     - the tag and the card never cover the panel or the thing ringed;
     - Esc closes the card and never pauses; H opens and closes it; Enter with the card open only closes it;
       Enter still presses Next after help was used;
     - a running clock holds while the card is open and runs again when it closes;
     - idle: the button pulses, then the ring shows, and a key clears both;
     - paused: the button is under the pause screen;
     - fit at 1366x681, 1366x768, 1280x720, 683x384: button, card and tag inside the window, off the panel and the strip words;
     - no page errors.
   Files are served from disk through page.route (no server needed).
   CONTROL=1 serves hour.html, strings.js and help.js from git --base-rev (default origin/main): must go RED.
     node ks3-dt/tools/record-tutorial/qa-j2l5-stuck.js            (expects PASS, exit 0)
     CONTROL=1 node ks3-dt/tools/record-tutorial/qa-j2l5-stuck.js  (expects RED, exit 1) */
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/Users/damiengartland/Sites/ols-digital-skills/ks3-dt/tools/record-tutorial/node_modules/playwright')); }
const ASSETS = path.join(__dirname, '../../platform/assets');
const CONTROL = process.env.CONTROL === '1';
const argOf = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const REV = argOf('--base-rev', 'origin/main');
const ONLY = argOf('--only', '');
const OLD = f => { try { return cp.execSync('git show ' + REV + ':ks3-dt/platform/assets/search/' + f, { cwd: path.join(__dirname, '../../..'), encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } };
const SERVE = {};
for (const f of ['hour.html', 'hour/strings.js', 'hour/help.js']) { const p = path.join(ASSETS, 'search', f); SERVE[p] = CONTROL ? OLD(f) : (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null); }
let passes = 0, fails = 0;
const must = (ok, msg) => { if (ok) passes++; else fails++; console.log((ok ? '  PASS ' : '  FAIL ') + msg); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
const SHOTS = path.join(__dirname, process.env.CONTROL === '1' ? 'out-j2l5-stuck-control' : 'out-j2l5-stuck'); fs.mkdirSync(SHOTS, { recursive: true });

/* ---------- 1. the words, read from strings.js ---------- */
function stringsHelp() {
  const src = SERVE[path.join(ASSETS, 'search/hour/strings.js')]; if (!src) return null;
  const w = { SearchStrings: null }; try { new Function('window', src)(w); } catch (e) { return null; }
  return w.SearchHelp || null;
}
const Hs = stringsHelp();
const TAGP = (Hs && Hs.tagPress) || 'Click this';
must(!!Hs, 'strings.js has window.SearchHelp');
if (Hs) {
  const nWords = s => s.replace(/`[^`]*`/g, 'CODE').trim().split(/\s+/).filter(Boolean).length;
  const lists = [];
  for (const k of Object.keys(Hs)) { if (Array.isArray(Hs[k])) lists.push([k, Hs[k]]); else if (Hs[k] && typeof Hs[k] === 'object') for (const j of Object.keys(Hs[k])) lists.push([k + '.' + j, Hs[k][j]]); }
  let bad = [];
  for (const [k, l] of lists) {
    if (l.length < 1 || l.length > 3) bad.push(k + ' has ' + l.length + ' steps');
    l.forEach(s => { if (nWords(s) > 10) bad.push(k + ': "' + s + '" is ' + nWords(s) + ' words');
      s.replace(/`[^`]*`/g, 'CODE').split(/(?<=[.?!])\s+/).forEach(x => { if (nWords(x) > 14) bad.push(k + ': sentence over 14 words'); }); });
  }
  must(lists.length >= 20 && !bad.length, 'every help step is 10 words or fewer, 1 to 3 a card (' + lists.length + ' cards)' + (bad.length ? ' — ' + bad.join('; ') : ''));
  must(Hs.btn === 'Stuck? Show me' && Hs.back === 'Got it' && Hs.how === 'Do this' && /^Still stuck\? Ask the person beside you\. Then put your hand up\.$/.test(Hs.stuck || ''), 'the house words: Stuck? Show me, Do this, Got it, the still-stuck line');
  const task = Hs.task || {};
  must(['t2', 't3', 't6', 'w2', 'w3', 'w4', 'g2', 'g3', 'h2', 'h3', 'h4'].every(k => Array.isArray(task[k])), 'every task step has its own steps (t2 t3 t6 w2 w3 w4 g2 g3 h2 h3 h4)');
}

/* ---------- the page ---------- */
let allErrs = [];
async function open(b, size, q, hash) {
  const page = await b.newPage({ viewport: { width: size[0], height: size[1] } });
  page.errs = []; page.on('pageerror', e => { const m = String(e).split('\n')[0]; page.errs.push(m); allErrs.push(m); });
  await page.route('http://gate.local/**', route => {
    const u = new URL(route.request().url()); const p = path.join(ASSETS, decodeURIComponent(u.pathname));
    if (p in SERVE) { if (SERVE[p] == null) return route.fulfill({ status: 404, body: '' }); return route.fulfill({ status: 200, contentType: TYPES[path.extname(p)], body: SERVE[p] }); }
    if (!p.startsWith(ASSETS) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(p)] || 'application/octet-stream', body: fs.readFileSync(p) });
  });
  await page.route(/^https?:\/\/(?!gate\.local)/, route => route.abort());
  await page.goto('http://gate.local/search/hour.html?fast=1' + (q ? '&' + q : '') + '#' + encodeURIComponent(hash || '{"test":1}'), { waitUntil: 'load' });
  await page.waitForFunction(() => window.U && (window.__hour || document.querySelector('.ccard')), null, { timeout: 15000 });
  await sleep(300);
  return page;
}
/* what the help shows now, in window pixels */
const SNAP = () => {
  const q = s => document.querySelector(s);
  const R = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const shown = el => !!el && !el.classList.contains('hide') && el.getBoundingClientRect().width > 0;
  const card = q('#helpcard'), tag = q('#helptag'), btn = q('#helpBtn');
  return { has: !!btn, btn: R(btn), open: shown(card), card: R(card), steps: card ? [...card.querySelectorAll('ol li')].map(l => l.textContent.replace(/\s+/g, ' ').trim()) : [],
    rings: [...document.querySelectorAll('.helpring')].filter(shown).map(R), tag: shown(tag) ? { text: tag.textContent.trim(), r: R(tag) } : null,
    nudge: !!(btn && btn.classList.contains('nudge')), paused: !!U.paused, panel: shown(q('#panel')) ? R(q('#panel')) : null,
    stuck: card ? (card.querySelector('.hs') || {}).textContent : '', how: card ? (card.querySelector('.hk') || {}).textContent : '', back: (q('#helpBack') || {}).textContent };
};
const snap = page => page.evaluate(SNAP);
const rectOf = (page, sel) => page.evaluate(s => { const els = [...document.querySelectorAll(s)].filter(e => e.getBoundingClientRect().width > 0 && !e.closest('.hide')); return els.map(e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }); }, sel);
const inside = (a, b, t = 1.5) => a && b && a.x >= b.x - t && a.y >= b.y - t && a.x + a.w <= b.x + b.w + t && a.y + a.h <= b.y + b.h + t;
const hits = (a, b) => a && b && Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1;
const inView = (a, size) => a && a.x >= -0.5 && a.y >= -0.5 && a.x + a.w <= size[0] + 0.5 && a.y + a.h <= size[1] + 0.5;
/* click Next (tour note, film, Read it, panel) until the page matches `until` */
async function advance(page, until, ms = 30000, arg) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const s = await page.evaluate(([u, a]) => {
      if (new Function('a', 'return (' + u + ')')(a)) return 'ok';
      const vis = e => e && !e.closest('.hide') && e.getBoundingClientRect().width > 0;
      const nx = [document.querySelector('#tourtip:not(.hide) .next.on'), document.querySelector('#film:not(.hide) .next.on'), document.querySelector('#readit:not(.hide)'), document.querySelector('#panel:not(.hide) .btns .next.on')].find(vis);
      if (nx) { nx.click(); return 'next'; } return 'wait';
    }, [until, arg]);
    if (s === 'ok') return true;
    await sleep(s === 'next' ? 120 : 100);
  }
  return false;
}
async function openHelp(page) { const s = await snap(page); if (!s.has) return s; if (!s.open) await page.click('#helpBtn'); await sleep(450); return snap(page); }
async function closeHelp(page) { const s = await snap(page); if (s.open) await page.click('#helpBack'); await sleep(200); }
const has = (steps, re) => steps.some(x => re.test(x));
/* the ring encloses each target, the tag says its word, and neither card nor tag covers the target or the panel words */
async function ringCheck(page, tag, sel, word, n) {
  const s = await openHelp(page); const t = await rectOf(page, sel);
  const want = n == null ? t.length : n;
  must(s.open, tag + ': the card opens');
  must(t.length > 0 && s.rings.length === want && t.slice(0, want).every(r => s.rings.some(g => inside(r, g))), tag + ': ' + want + ' ring(s) round ' + sel + ' (rings ' + s.rings.length + ', targets ' + t.length + ')');
  must(s.tag && s.tag.text === word, tag + ': the tag says "' + word + '" (got ' + (s.tag && s.tag.text) + ')');
  must(s.tag && !t.some(r => hits(r, s.tag.r)) && !hits(s.tag.r, s.card), tag + ': the tag covers neither the thing ringed nor the card');
  must(!t.some(r => hits(r, s.card)) && !(s.panel && hits(s.panel, s.card)), tag + ': the card covers neither the thing ringed nor the panel');
  /* 3 Dec live walk: "Click this" sat beside Start again while the ring was on Carry on. The thing nearest the tag
     that she could click or type in must be one of the things ringed. */
  const near = await page.evaluate(sel => {
    const vis = e => e && !e.closest('.hide') && e.getBoundingClientRect().width > 0;
    const tg = document.querySelector('#helptag'); if (!vis(tg)) return null;
    const T = tg.getBoundingClientRect(), targets = [...document.querySelectorAll(sel)].filter(vis);
    const d = (a, b) => Math.hypot(Math.max(0, a.left - b.right, b.left - a.right), Math.max(0, a.top - b.bottom, b.top - a.bottom));
    const cands = [...document.querySelectorAll('#stage button, #stage textarea, #stage input, #stage .opt, #readit')].filter(e => vis(e) && !e.closest('#helpcard') && e.id !== 'helpBtn' && !(e.closest('#strip'))).concat(targets);
    let best = null, bd = 1e9; cands.forEach(e => { const k = d(T, e.getBoundingClientRect()); if (k < bd) { bd = k; best = e; } });
    const far = Math.round(Math.min(...targets.map(t => d(T, t.getBoundingClientRect()))) / T.height * 10) / 10;
    return best ? { ok: targets.some(t => t === best || t.contains(best) || best.contains(t)), what: (best.textContent || best.tagName).trim().slice(0, 30), far } : { ok: false, what: 'nothing', far };
  }, sel);
  must(near && near.ok, tag + ': the nearest thing to the tag is the thing ringed (nearest: ' + (near && near.what) + ')');
  /* 3 Dec live walk: on a talk screen the tag sat a panel's width from Next. It must sit within 2 tag-heights of the thing ringed. */
  must(near && near.far <= 2, tag + ': the tag sits beside the thing ringed (gap ' + (near && near.far) + ' tag-heights)');
  return s;
}

/* the card must not cover what its own steps tell her to look at (stage units) */
async function cardClear(page, r) {
  return page.evaluate(r => { const c = document.querySelector('#helpcard'); if (!c || c.classList.contains('hide')) return false;
    const a = { x: c.offsetLeft, y: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight };
    return a.x + a.w <= r.x || r.x + r.w <= a.x || a.y + a.h <= r.y || r.y + r.h <= a.y; }, r);
}
const PHONE = { x: 690, y: 111, w: 225, h: 416 };
const FIELDBOX = [{ x: 90, y: 560, w: 180, h: 180 }, { x: 420, y: 444, w: 360, h: 312 }, { x: 250, y: 200, w: 180, h: 156 }];
async function main() {
  const b = await chromium.launch({ headless: true });
  const S1 = [1366, 681];
  const run = async (name, fn) => { if (ONLY && ONLY.split(',').indexOf(name) === -1) return; console.log('— ' + name); try { await fn(); } catch (e) { must(false, name + ' threw: ' + String(e).split('\n')[0]); } };

  await run('readit', async () => {
    const page = await open(b, S1, 'at=film');
    await advance(page, "!!document.querySelector('#readit:not(.hide)')", 10000);
    let s = await snap(page);
    must(s.has && inView(s.btn, S1), 'the green Stuck? Show me button is on the first screen, inside the window');
    s = await ringCheck(page, 'Read it', '#readit', TAGP);
    must(has(s.steps, /Click Read it\./), 'Read it: the card says Click Read it.');
    must(s.how === 'Do this' && s.back === 'Got it' && /Still stuck\?/.test(s.stuck || ''), 'the card has Do this, Got it and the still-stuck line');
    must(await cardClear(page, PHONE), 'Read it: the card does not cover the phone it tells her to look at');
    await page.screenshot({ path: path.join(SHOTS, 'readit-open.png') });
    await page.keyboard.press('Escape'); await sleep(250); s = await snap(page);
    must(!s.open && !s.paused, 'Esc closes the card and does not pause');
    await page.keyboard.press('h'); await sleep(250); s = await snap(page); must(s.open, 'H opens the card');
    await page.keyboard.press('h'); await sleep(250); s = await snap(page); must(!s.open, 'H closes the card');
    await page.keyboard.press('h'); await sleep(250); await page.keyboard.press('Enter'); await sleep(300); s = await snap(page);
    const still = await page.evaluate(() => !document.querySelector('#readit').classList.contains('hide'));
    must(!s.open && still, 'Enter with the card open only closes the card');
    await page.keyboard.press('Enter'); await sleep(400);
    must(await page.evaluate(() => document.querySelector('#readit').classList.contains('hide')), 'after help, Enter still presses Read it');
    await advance(page, "!!document.querySelector('#film:not(.hide) .next.on')", 8000);
    s = await ringCheck(page, 'film', '#film .next.on', TAGP);
    must(has(s.steps, /^\d?\.?\s*Click Next\.$/) || has(s.steps, /Click Next\./), 'film: the card says Click Next.');
    await page.keyboard.press('Escape'); await sleep(200); s = await snap(page); must(!s.open && !s.paused, 'film: Esc closes the card, no pause');
    await page.keyboard.press('Escape'); await sleep(250); s = await snap(page);
    const top = await page.evaluate(() => { const r = document.querySelector('#helpBtn').getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && e.id; });
    must(s.paused && top !== 'helpBtn', 'paused: the pause screen covers the help button');
    must(!page.errs.length, 'Read it: no page errors ' + page.errs.join(' | '));
    await page.close();
  });

  await run('t2', async () => {
    const page = await open(b, S1, 'at=t2');
    must(await advance(page, "!!document.querySelector('#tourtip:not(.hide) .next.on')", 20000), 't2: the tour note shows');
    let s = await ringCheck(page, 'tour', '#tourtip .next.on', TAGP);
    await page.screenshot({ path: path.join(SHOTS, 'tour-open.png') });
    must(has(s.steps, /Click Next on the note\./), 'tour: the card says Click Next on the note.');
    await closeHelp(page);
    must(await advance(page, "document.querySelector('#tourtip').classList.contains('hide') && !!document.querySelector('#panel .slot textarea')", 20000), 't2: the task box shows');
    s = await ringCheck(page, 't2 empty box', '#panel .slot textarea', 'Type here');
    must(has(s.steps, /Type forward\(10\), then press Enter\./), 't2: the card says Type forward(10), then press Enter.');
    await page.screenshot({ path: path.join(SHOTS, 't2-open.png') });
    await closeHelp(page);
    await page.click('#panel .slot textarea'); await page.keyboard.type('forward(10)'); await page.keyboard.press('Enter'); await page.keyboard.type('look()'); await sleep(200);
    s = await ringCheck(page, 't2 typed', '#panel .run', TAGP);
    await closeHelp(page);
    must(await page.evaluate(() => document.activeElement && document.activeElement.tagName === 'TEXTAREA'), 'closing the card puts her back in the box');
    await page.evaluate(() => { const t = document.querySelector('#panel .slot textarea'); t.value = 'forwrd(10)\nlook()'; t.dispatchEvent(new Event('input')); });
    await page.click('#panel .run');
    await page.waitForFunction(() => { const u = document.querySelector('#panel .under.warn'); return u && u.textContent.trim(); }, null, { timeout: 15000 });
    await sleep(300);
    s = await ringCheck(page, 't2 wrong run', '#panel .under.warn', 'Read this');
    must(has(s.steps, /Do what it says to fix your lines\./), 't2 wrong run: the card says to change what the line says');
    await page.screenshot({ path: path.join(SHOTS, 't2-wrong.png') });
    must(!page.errs.length, 't2: no page errors ' + page.errs.join(' | '));
    await page.close();
  });

  await run('idle', async () => {
    const page = await open(b, S1, 'at=t2&idle=1.5');
    await advance(page, "document.querySelector('#tourtip').classList.contains('hide') && !!document.querySelector('#panel .slot textarea')", 30000);
    await page.mouse.move(5, 5); await page.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
    await sleep(500); let s = await snap(page); must(!s.nudge && !s.rings.length, 'idle: nothing pulses straight after a click');
    await sleep(1600); s = await snap(page); must(s.nudge && !s.open, 'idle: the button pulses after the idle time');
    await sleep(1800); s = await snap(page); must(s.rings.length === 1 && s.tag && !s.open, 'idle: after twice the idle time the ring and tag show, the card stays shut');
    await page.screenshot({ path: path.join(SHOTS, 'idle-ring.png') });
    await page.keyboard.press('Shift'); await sleep(350); s = await snap(page); must(!s.nudge && !s.rings.length, 'idle: a key clears the pulse and the ring');
    await page.close();
  });

  await run('clock', async () => {
    const page = await open(b, S1, 'at=t3');
    must(await advance(page, "document.querySelector('#tourtip').classList.contains('hide') && !!document.querySelector('#panel .slot textarea:not([readonly])') && U.clock.on", 30000), 't3: the timed box shows');
    await page.click('#panel .slot textarea'); await page.keyboard.type('f'); await sleep(500);
    must(await page.evaluate(() => U.clock.run), 't3: the clock runs once she types');
    let s = await openHelp(page); must(has(s.steps, /Click Run any time\./), 't3: the card has the t3 steps');
    const l0 = await page.evaluate(() => U.clock.left); await sleep(1500); const l1 = await page.evaluate(() => U.clock.left);
    must(Math.abs(l1 - l0) < 0.05 && !(await page.evaluate(() => U.clock.run)), 't3: the clock holds while the card is open (' + l0.toFixed(2) + ' → ' + l1.toFixed(2) + ')');
    await page.keyboard.press('Escape'); await sleep(600);
    const l2 = await page.evaluate(() => U.clock.left);
    must(await page.evaluate(() => U.clock.run) && l2 < l1, 't3: the clock runs again when the card closes');
    must(!page.errs.length, 't3: no page errors ' + page.errs.join(' | '));
    await page.close();
  });

  /* 3 Dec live walk: after a wrong run on w3 the game started the clock again while the card was open */
  await run('clock miss', async () => {
    const page = await open(b, S1, 'at=w3');
    must(await advance(page, "!!document.querySelector('#panel .slot textarea:not([readonly])') && document.querySelector('#tourtip').classList.contains('hide') && U.clock.on", 40000), 'w3: the timed field task shows');
    await page.click('#panel .slot textarea'); await page.keyboard.type('for i in range(5):\nforward(100)\nleft(60)'); await sleep(300);
    must(await page.evaluate(() => U.clock.run), 'w3: the clock runs once she types');
    await page.click('#panel .run'); await sleep(200);
    await openHelp(page);
    await page.waitForFunction(() => { const u = document.querySelector('#panel .under.warn'); return u && u.textContent.trim(); }, null, { timeout: 20000 });
    await page.waitForFunction(() => { const t = document.querySelector('#panel .slot textarea'); return t && !t.readOnly; }, null, { timeout: 20000 });
    await sleep(400);
    const l0 = await page.evaluate(() => U.clock.left); await sleep(1500); const l1 = await page.evaluate(() => U.clock.left);
    must(Math.abs(l1 - l0) < 0.05 && !(await page.evaluate(() => U.clock.run)), 'w3 wrong run: BEEP is back and the clock still holds while the card is open (' + l0.toFixed(2) + ' → ' + l1.toFixed(2) + ')');
    await page.keyboard.press('Escape'); await sleep(600);
    const l2 = await page.evaluate(() => U.clock.left);
    must(await page.evaluate(() => U.clock.run) && l2 < l1, 'w3 wrong run: the clock runs again when the card closes');
    must(!page.errs.length, 'w3: no page errors ' + page.errs.join(' | '));
    await page.close();
  });

  await run('quiz', async () => {
    const page = await open(b, S1, 'at=t8');
    must(await advance(page, "!!document.querySelector('#panel .opts .opt') && !document.querySelector('#panel .slot')", 30000), 't8: the quiz shows');
    const n = (await rectOf(page, '#panel .opts .opt')).length;
    let s = await ringCheck(page, 'quiz', '#panel .opts .opt', 'Choose one');
    must(s.rings.length === n && n >= 2, 'quiz: every answer is ringed, never only the right one');
    await page.screenshot({ path: path.join(SHOTS, 'quiz-open.png') });
    await closeHelp(page);
    /* find a wrong answer: click each until one is marked wrong, without solving */
    const order = await page.evaluate(() => [...document.querySelectorAll('#panel .opts .opt')].map(o => o.dataset.i));
    let wrongDone = false;
    for (const i of order) {
      await page.click('#panel .opts .opt[data-i="' + i + '"]'); await sleep(200);
      const k = await page.evaluate(i => document.querySelector('#panel .opts .opt[data-i="' + i + '"]').className, i);
      if (/wrong/.test(k) && !wrongDone) { wrongDone = true; s = await openHelp(page); must(s.rings.length === n - 1, 'quiz: after a wrong answer, the answers left are ringed (' + s.rings.length + ' of ' + n + ')'); await closeHelp(page); }
      if (/right/.test(k)) break;
    }
    await page.waitForSelector('#panel .btns .next.on', { timeout: 10000 });
    s = await ringCheck(page, 'quiz solved', '#panel .btns .next.on', TAGP);
    must(has(s.steps, /Click Next\./), 'quiz solved: the card says Click Next.');
    await closeHelp(page);
    const h0 = await page.evaluate(() => document.querySelector('#panel h2') && document.querySelector('#panel h2').textContent);
    await page.keyboard.press('Enter'); await sleep(600);
    const h1 = await page.evaluate(() => document.querySelector('#panel h2') && document.querySelector('#panel h2').textContent);
    must(h0 !== h1, 'quiz: after help was used, Enter still presses Next');
    must(!page.errs.length, 'quiz: no page errors ' + page.errs.join(' | '));
    await page.close();
  });

  await run('guess', async () => {
    const page = await open(b, S1, 'at=h2');
    must(await advance(page, "!!document.querySelector('#panel .opts .opt') && !!document.querySelector('#panel .slot')", 30000), 'h2: the guess screen shows');
    let s = await ringCheck(page, 'guess', '#panel .opts .opt', 'Choose one');
    must(has(s.steps, /Click the button that says what you think will happen\./), 'guess: the card says which button to click');
    await closeHelp(page);
    await page.click('#panel .opts .opt'); await sleep(200);
    s = await ringCheck(page, 'guess picked', '#panel .run', TAGP);
    await page.screenshot({ path: path.join(SHOTS, 'guess-picked.png') });
    must(has(s.steps, /Click Run to see if you were right\./), 'guess picked: the card says Click Run.');
    await closeHelp(page); await page.click('#panel .run');
    await page.waitForSelector('#panel .btns .next.on', { timeout: 20000 });
    await advance(page, "!!document.querySelector('#panel .slot textarea:not([readonly])') && !document.querySelector('#panel .opts')", 20000);
    s = await openHelp(page);
    must(has(s.steps, /Which number says how many rounds\?/), 'h2 fix: the card has the h2 steps');
    must(!page.errs.length, 'h2: no page errors ' + page.errs.join(' | '));
    await page.close();
  });

  await run('stop', async () => {
    const page = await open(b, S1, 'at=h4');
    await advance(page, "!!document.querySelector('#panel .opts .opt') && !!document.querySelector('#panel .slot')", 30000);
    await page.click('#panel .opts .opt'); await sleep(150); await page.click('#panel .run');
    await page.waitForFunction(() => { const s = document.querySelector('.btn.stopit'); return s && s.getBoundingClientRect().width > 0; }, null, { timeout: 15000 });
    const s = await ringCheck(page, 'Stop it', '.btn.stopit', TAGP);
    must(has(s.steps, /Click Stop it\./), 'Stop it: the card says Click Stop it.');
    must(!page.errs.length, 'h4: no page errors ' + page.errs.join(' | '));
    await page.close();
  });

  /* 3 Dec live walk: on Nuala's talk screen "Click this" sat at the panel's far edge, a panel's width from Next */
  await run('talk', async () => {
    const page = await open(b, S1, 'at=t1');
    must(await advance(page, "!!document.querySelector('#panel .talk') && !!document.querySelector('#panel .btns .next.on') && document.querySelector('#tourtip').classList.contains('hide')", 20000, null), 'talk: the talk screen shows');
    const s = await ringCheck(page, 'talk', '#panel .btns .next.on', TAGP);
    must(has(s.steps, /Read what NUALA says\./), 'talk: the card says Read what NUALA says.');
    await page.screenshot({ path: path.join(SHOTS, 'talk-open.png') });
    await page.close();
  });

  /* 3 Dec live walk (second pass): Next comes 1.5 to 6 s after a talk screen or tour note shows. In that gap the card
     said "Click Next." with no Next on screen. Until Next shows, the last step says to wait for it, and nothing is ringed. */
  await run('soon', async () => {
    const page = await open(b, S1, 'at=t1');
    must(await advance(page, "!!document.querySelector('#panel .talk') && !!document.querySelector('#panel .btns .next.on') && document.querySelector('#tourtip').classList.contains('hide')", 20000, null), 'soon: the talk screen shows');
    await page.evaluate(() => document.querySelector('#panel .btns .next').classList.remove('on'));
    let s = await openHelp(page);
    must(has(s.steps, /^Wait for the Next button to appear\. Then click it\.$/) && !has(s.steps, /^Click Next\.$/), 'soon: before Next shows, the talk card says Wait for the Next button to appear. Then click it. (' + s.steps.join(' / ') + ')');
    must(s.rings.length === 0 && !s.tag, 'soon: before Next shows, nothing is ringed or tagged');
    await page.evaluate(() => document.querySelector('#panel .btns .next').classList.add('on')); await sleep(700);
    s = await snap(page);
    must(has(s.steps, /^Click Next\.$/) && s.rings.length === 1 && s.tag && s.tag.text === TAGP, 'soon: when Next shows, the open card says Click Next. and rings it');
    await closeHelp(page); await page.close();
    const p2 = await open(b, S1, 'at=t2');
    must(await advance(p2, "!!document.querySelector('#tourtip:not(.hide) .next.on')", 20000), 'soon: the tour note shows');
    await p2.evaluate(() => document.querySelector('#tourtip .next').classList.remove('on'));
    s = await openHelp(p2);
    must(has(s.steps, /^Wait for the Next button to appear\. Then click it\.$/) && !has(s.steps, /Click Next on the note\./), 'soon: before the note\'s Next shows, the card says to wait for it (' + s.steps.join(' / ') + ')');
    must(s.rings.length === 0 && !s.tag, 'soon: before the note\'s Next shows, nothing is ringed');
    must(!page.errs.length && !p2.errs.length, 'soon: no page errors');
    await p2.close();
  });

  await run('walls', async () => {
    const page = await open(b, S1, 'at=w2');
    must(await advance(page, "!!document.querySelector('#panel .slot textarea:not([readonly])') && document.querySelector('#tourtip').classList.contains('hide')", 30000), 'w2: the field task shows');
    const s = await ringCheck(page, 'w2', '#panel .slot textarea', 'Type here');
    must(has(s.steps, /Count the walls of the field on the map\./), 'w2: the card says to count the walls on the map');
    must(await cardClear(page, FIELDBOX[0]), 'w2: the card does not cover the field she must count');
    await page.screenshot({ path: path.join(SHOTS, 'w2-open.png') });
    await page.close();
  });
  for (const [at, fi, word] of [['w3', 1, /walls of the fold on the map/], ['w4', 2, /walls of the field on the map/]]) {
    await run('walls ' + at, async () => {
      const page = await open(b, S1, 'at=' + at);
      must(await advance(page, "!!document.querySelector('#panel .slot textarea:not([readonly])') && document.querySelector('#tourtip').classList.contains('hide')", 40000), at + ': the field task shows');
      const s = await ringCheck(page, at, '#panel .slot textarea', 'Type here');
      must(has(s.steps, word), at + ': the card says to count the walls on the map');
      must(await cardClear(page, FIELDBOX[fi]), at + ': the card does not cover the field she must count');
      await page.screenshot({ path: path.join(SHOTS, at + '-open.png') });
      await page.close();
    });
  }

  await run('name', async () => {
    const page = await open(b, S1, 'at=close');
    must(await advance(page, "!!document.querySelector('#panel .namebox')", 40000), 'close: the name box shows');
    let s = await ringCheck(page, 'name empty', '#panel .namebox', 'Type here');
    must(has(s.steps, /Type a name for the lamb\./) && has(s.steps, /Click Name her\./), 'name: the card says type a name, then Click Name her.');
    await closeHelp(page);
    await page.click('#panel .namebox'); await page.keyboard.type('Snowy'); await sleep(200);
    s = await ringCheck(page, 'name typed', '#panel .btns .next.on', TAGP);
    await page.close();
  });

  /* 3 Dec live walk: the welcome-back card has Start again beside Carry on; the tag must name Carry on */
  await run('welcome', async () => {
    const page = await open(b, S1, '', '{"test":1,"v":2,"step":"w2","name":"D"}');
    must(await advance(page, "/Welcome back/.test((document.querySelector('#panel')||{}).textContent||'')", 15000), 'welcome: the welcome-back card shows');
    const s = await ringCheck(page, 'welcome', '#panel .btns .next.on', TAGP);
    must(has(s.steps, /Click Carry on\./), 'welcome: the card says Click Carry on.');
    await page.screenshot({ path: path.join(SHOTS, 'welcome-open.png') });
    await page.close();
  });

  await run('free', async () => {
    const page = await open(b, S1, '', '{"test":1,"stage":"free"}');
    await page.waitForSelector('#panel .ccard', { timeout: 10000 }); await sleep(300);
    let s = await ringCheck(page, 'free empty', '#panel .slot textarea', 'Type here');
    must(has(s.steps, /Click Finish when you want to stop\./), 'free: the card has the free-flight steps');
    await page.close();
  });

  /* fit: the task screen and the Read it screen at four sizes */
  for (const size of [[1366, 681], [1366, 768], [1280, 720], [683, 384]]) {
    await run('fit', async () => {
      const page = await open(b, size, 'at=t2');
      await advance(page, "document.querySelector('#tourtip').classList.contains('hide') && !!document.querySelector('#panel .slot textarea')", 30000);
      const s = await openHelp(page);
      const words = await rectOf(page, '#strip .pause, #strip .ch, #strip .sep');
      const tag = 'fit ' + size.join('x');
      must(inView(s.btn, size) && !words.some(r => hits(r, s.btn)), tag + ': the button is inside the window and off the strip words');
      must(inView(s.card, size) && !hits(s.card, s.panel) && !hits(s.card, s.btn), tag + ': the card is inside the window, off the panel and the button');
      /* 3 Dec: the tag may now sit inside the panel, right beside the box, but never on a word, button or the box */
      const pw = await page.evaluate(() => { const vis = e => !e.closest('.hide') && e.getBoundingClientRect().width > 0;
        return [...document.querySelectorAll('#panel *')].filter(e => vis(e) && (/^(BUTTON|TEXTAREA|INPUT)$/.test(e.tagName) || [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())))
          .map(e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }); });
      must(s.tag && inView(s.tag.r, size) && !hits(s.tag.r, s.card) && !pw.some(r => hits(r, s.tag.r)), tag + ': the tag is inside the window, off the card and off every word and box in the panel');
      const over = await page.evaluate(() => { const c = document.querySelector('#helpcard'); const o = [...c.querySelectorAll('*')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible'); return c.scrollHeight > c.clientHeight + 1 || o.length; });
      must(!over, tag + ': nothing spills out of the card');
      await page.screenshot({ path: path.join(SHOTS, 'fit-' + size.join('x') + '.png') });
      await page.close();
    });
  }

  await b.close();
  must(!allErrs.length, 'no page errors anywhere' + (allErrs.length ? ': ' + [...new Set(allErrs)].join(' | ') : ''));
  console.log((fails ? 'RED' : 'GREEN') + ' — ' + passes + ' passed, ' + fails + ' failed' + (CONTROL ? ' (CONTROL: base ' + REV + ')' : ''));
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(2); });
