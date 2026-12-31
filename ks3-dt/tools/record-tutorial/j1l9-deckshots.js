#!/usr/bin/env node
/* J1 L9 SOUND BOOTH · the five pupil screens that go on the teacher deck, taken from the BUILT lesson
 * on the platform at 1024x768 (so the words are big enough to read on the board), cropped to the lesson page: no site header, no empty space, no PREVIEW badge. Each picture is taken only while the screen it
 * names is the one showing (checked before and after the shutter), and writes a manifest row that
 * qa-deck-shots.js re-checks against CHROME_PINS['j1-09'] and the packed chunk's fingerprint.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/record-tutorial/j1l9-deckshots.js [--base http://localhost:8148] */
'use strict';
const puppeteer = require('puppeteer');
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const args = process.argv.slice(2), argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', 'http://localhost:8148'), CLASS = 'Demo-8A', EMAIL = 'cara.devlin@demo';
const URL = BASE + '/ks3-dt/platform/index.html?class=' + CLASS + '&as=cara';
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(ROOT, 'platform', 'assets', 'img', 'deck', 'j1-09');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const look = async () => {};
const wipeLocal = page => page.evaluate(() => { const k = Object.keys(localStorage).filter(k => /^j1l9-/.test(k)); k.forEach(x => localStorage.removeItem(x)); return k.length; });
async function seed(page, keepL7) {
  await page.evaluate(([email, cls, keep]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000), kk = cls + ':' + email;
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9']) db.locks[cls][n] = { u: now, on: 1 };
    db.pupils = db.pupils || {};
    const rec = db.pupils[kk]; rec.L = rec.L || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8']) if (!rec.L[n] || Number(rec.L[n][0]) !== 2) rec.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + Number(n), 10, 0, '', 0, 0];
    if (!keep) delete rec.L['9'];
    db.pupils[kk] = rec;
    const up = (db.userProps || {})[email];
    if (up && up.draft && !keep) Object.keys(up.draft).forEach(k => { if (/:9:/.test(k)) delete up.draft[k]; });
    localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  }, [EMAIL, CLASS, !!keepL7]);
}
const chunkNow = page => page.evaluate(() => { const s = App.state; return s.chunks && s.chunks[s.chunkIdx] ? s.chunks[s.chunkIdx].id : null; });
async function frameOf(page) {
  const h = await page.waitForSelector('#chunk-host iframe.see-frame', { timeout: 15000 }), fr = await h.contentFrame();
  await fr.waitForFunction(() => window.App && App.info && document.getElementById('job') && document.getElementById('job').textContent.length > 5, { timeout: 15000 });
  return fr;
}
async function openTile(page) {
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2200);
  await page.evaluate(() => { const b = document.querySelector('.intro-skip'); if (b) b.click(); }); await sleep(600);
  const tile = await page.evaluate(() => { const t = Array.from(document.querySelectorAll('.tile')).find(e => /Sound Booth/i.test(e.textContent)); if (t) t.click(); return !!t; });
  await sleep(2500); return tile;
}
/* the platform's Do-Now, answered as a pupil would: the first answer, then on */
async function doNow(page) {
  for (let k = 0; k < 80 && await chunkNow(page) === '_recap'; k++) {
    await look(page);
    const did = await page.evaluate(() => {
      const vis = e => e.offsetParent !== null && !e.disabled, host = document.getElementById('chunk-host');
      const opt = Array.from(host.querySelectorAll('.q-opt')).find(e => vis(e) && !/picked|chosen|right|wrong|correct|sel/.test(e.className));
      const go = Array.from(host.querySelectorAll('button')).filter(vis).find(b => /Warm up|Next|Continue|Check|Done|Go|Start|Finish|On to/i.test(b.textContent));
      if (opt && !host.querySelector('.q-opt.picked, .q-opt.right, .q-opt.wrong, .q-opt.correct, .q-opt.sel')) { opt.click(); return 'opt'; }
      if (go) { go.click(); return go.textContent.trim(); }
      if (opt) { opt.click(); return 'opt'; }
      return '';
    });
    if (!did) await sleep(400); else await sleep(500);
  }
  return chunkNow(page);
}
const info = fr => fr.evaluate(() => App.info()), st = fr => fr.evaluate(() => JSON.parse(JSON.stringify(App.st())));
async function act(page, fr, s) {
  if (typeof s === 'string') { const e = await fr.$(s); if (!e || await fr.evaluate(x => x.disabled, e)) return false; try { await e.click(); } catch (err) { await fr.evaluate(x => x.click(), e); } return true; }
  if (s.slide) {   /* a slider is moved with real keys: Home and End for the two ends, the arrow keys for anywhere between (as walk.js) */
    const e = await fr.$(s.slide); if (!e) return false;
    const r = await fr.evaluate(x => { x.focus(); return { off: x.disabled, v: +x.value, min: +x.min, max: +x.max, step: +x.step || 1 }; }, e); if (r.off) return false;
    if (s.to <= r.min) await page.keyboard.press('Home'); else if (s.to >= r.max) await page.keyboard.press('End');
    else { const n = Math.round((s.to - r.v) / r.step); for (let j = 0; j < Math.abs(n); j++) await page.keyboard.press(n > 0 ? 'ArrowRight' : 'ArrowLeft'); }
    return true;
  }
  const e = await fr.$(s.type); if (!e) return false; await e.click(); await fr.evaluate(x => x.select(), e); await page.keyboard.type(s.text, { delay: 5 }); return true;
}
/* the robot pupil (the page's own answer steps, with real clicks and keys) until stop(info) says so */
async function drive(page, fr, stop) {
  for (let k = 0; k < 1500; k++) {
    const i = await info(fr); if (await stop(i)) return true;
    await look(page);
    if (i.scr === 'x-menu' || i.scr === 'e-done') return false;
    const steps = await fr.evaluate(() => App.auto());
    if (!steps.length) { await sleep(120); continue; }
    for (const s of steps) { try { await act(page, fr, s); } catch (e) { /* redrawn between find and click */ } await sleep(20); }
    await sleep(40);
  }
  return false;
}

const lesson = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j1', 'lessons', 'j1-09.json'), 'utf8'));
const chunk = lesson.chunks.find(c => c.id === 'hour');
const photoPart = c => { const x = JSON.parse(JSON.stringify(c)); if (x.config) for (const k of ['job', 'showMe', 'soloJob', 'soloShowMe', 'felt', 'again']) delete x.config[k]; return x; };
const chunkHash = crypto.createHash('md5').update(JSON.stringify(photoPart(chunk))).digest('hex').slice(0, 12);
const contentVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'index.json'), 'utf8')).contentVersion;
/* name -> the screen it must be, judged from the page's own state */
const WANT = {
  'booth-samples': s => s.scr === 'bluff' && s.bl.ph === 'ready',   /* the rule, before any mystery sound */
  'booth-bits': s => s.scr === 'lev' && s.lv.ph === 'ready',
  'booth-size': s => s.scr === 'stick' && s.sk.ph === 'ready',
  'booth-squeeze': s => s.scr === 'sq' && s.sq.ph === 'play' && !s.sq.zap.length && s.belt.n >= 3 && !s.belt.told && !s.belt.under,   /* the belt running, three sounds on it, nothing thrown away, no dotted line and nothing marked */
  'booth-more': s => s.scr === 'x-menu'
};
/* The belt alone: the counters above it show the Squeezer's percentage, and the line below it is a rule the end asks about. */
const CROP = { 'booth-squeeze': ['.sb-lane'] };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await puppeteer.launch({ headless: 'shell' }), page = await b.newPage(); await page.setViewport({ width: 1024, height: 768, deviceScaleFactor: 2 });
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000); await seed(page); await wipeLocal(page);
  await openTile(page); let fr = await frameOf(page);
  await drive(page, fr, i => i.scr === 'about'); await act(page, fr, '[data-act="next"]'); await sleep(1800);
  await doNow(page); fr = await frameOf(page);
  const shots = {};
  const shoot = async name => {
    const short = /samples|bits|size/.test(name);   /* the rule screens in a shorter window: no empty band above the words */
    if (short) { await page.setViewport({ width: 1024, height: 520, deviceScaleFactor: 2 }); await sleep(900); }
    await fr.evaluate(() => document.activeElement && document.activeElement.blur());   /* no keyboard ring round the slider */
    await page.mouse.move(700, 40); await sleep(name === 'booth-squeeze' ? 0 : 1000);   /* the belt keeps moving */
    for (let w = 0; w < 40 && await page.evaluate(() => /Saving/.test(document.body.innerText)); w++) await sleep(250);   /* the header's Saving pill off the board */
    const file = path.join(OUT, 'shot-' + name + '.png'); 
    const box = await (await page.$('#chunk-host iframe.see-frame')).boundingBox();
    const low = await fr.evaluate(() => { let b = 0; for (const e of document.body.querySelectorAll('*')) { if (e.children.length && !/BUTTON/.test(e.tagName)) continue; const q = e.getBoundingClientRect(); if (q.width > 1 && q.height > 1) b = Math.max(b, q.bottom); } return b; });
    await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (!e.children.length && /^\s*PREVIEW/.test(e.textContent)) e.style.visibility = 'hidden'; });
    let clip = { x: box.x, y: box.y, width: box.width, height: Math.min(low + 18, (short ? 520 : 768) - box.y) };
    if (CROP[name]) {
      const q = await fr.evaluate(sel => { const all = sel.map(x => [...document.querySelectorAll(x)]); if (all.some(a => !a.length)) return null; const rs = all.flat().map(e => e.getBoundingClientRect()); return { l: Math.min(...rs.map(r => r.left)), t: Math.min(...rs.map(r => r.top)), r: Math.max(...rs.map(r => r.right)), b: Math.max(...rs.map(r => r.bottom)) }; }, CROP[name]);
      if (!q) throw new Error(name + ': a part of the picture is not on the screen');
      clip = { x: box.x + q.l - 14, y: box.y + q.t - 5, width: q.r - q.l + 28, height: q.b - q.t + 9 };
    }
    await page.screenshot({ path: file, clip });
    if (short) { await page.setViewport({ width: 1024, height: 768, deviceScaleFactor: 2 }); await sleep(500); }
    const t = await state(true); if (!WANT[name](t)) throw new Error(name + ': the screen changed under the shutter');
    if (name === 'booth-squeeze') await fr.evaluate(() => { delete document.hidden; });
    const card = (await fr.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').trim();
    shots[name] = { name, kind: 'app', chunkId: 'hour', selector: '#chunk-host iframe.see-frame', screen: t.scr, textSnippet: (await fr.evaluate(() => document.getElementById('job').innerText)).replace(/\s+/g, ' ').trim(), cardText: card, chunkHash, contentVersion };
    console.log('  took ' + name + ' on ' + t.scr + ' · ' + card.slice(0, 260));
  };
  /* the belt moves on every frame, so the page stops itself (as it does in a hidden tab) the moment three sounds stand clear of the dashed line; it carries on when the picture is taken */
  await fr.evaluate(() => { const go = () => { const h = document.querySelector('.sb-zhim'), lane = document.querySelector('.sb-lane'); if (h && lane && !window.__took) { const x = h.getBoundingClientRect().left, l = lane.getBoundingClientRect().left + 6, v = [...document.querySelectorAll('.sb-blob')].filter(e => e.offsetParent && e.getBoundingClientRect().left > l);
    if (v.length >= 3 && !document.querySelector('.sb-stuck, .sb-his, .sb-leak') && !v.some(e => { const q = e.getBoundingClientRect(); return q.left < x + 34 && q.right > x - 4; })) { window.__took = 1; Object.defineProperty(document, 'hidden', { value: true, configurable: true }); } } requestAnimationFrame(go); }; go(); });
  const state = async after => { const t = await st(fr); t.belt = await fr.evaluate(after => { const v = [...document.querySelectorAll('.sb-blob')].filter(e => e.offsetParent && e.getBoundingClientRect().left > document.querySelector('.sb-lane').getBoundingClientRect().left + 6); return { n: v.length, told: !!document.querySelector('.sb-stuck, .sb-his, .sb-leak'), under: (() => { const h = document.querySelector('.sb-zhim'); if (!h) return false; const x = h.getBoundingClientRect().left; return v.some(e => { const q = e.getBoundingClientRect(); return q.left < x + 34 && q.right > x - 4; }); })() }; }, !!after); return t; };
  for (let k = 0; k < 6000 && Object.keys(shots).length < 5; k++) {
    const s = await state(), i = await info(fr);
    if (i.busy) { await sleep(120); continue; }
    for (const n of Object.keys(WANT)) if (!shots[n] && WANT[n](s)) await shoot(n);
    if (s.scr === 'x-menu') break;
    if (s.scr === 'sq' && s.sq.ph === 'play' && !shots['booth-squeeze']) { await sleep(40); continue; }   /* nothing is thrown away until the picture is taken */
    const steps = await fr.evaluate(() => App.auto());
    if (!steps.length) { await sleep(120); continue; }
    for (const x of steps) { await act(page, fr, x).catch(() => 0); await sleep(20); }
    await sleep(40);
  }
  await b.close();
  const missing = Object.keys(WANT).filter(n => !shots[n]);
  if (missing.length) { console.log('deck shots: FAILED, never reached ' + missing.join(', ')); process.exit(1); }
  /* each picture's real size: qa-deck-geometry measures how big it lands on the slide */
  for (const n of Object.keys(shots)) { const png = fs.readFileSync(path.join(OUT, 'shot-' + n + '.png')); shots[n].px = png.readUInt32BE(16) + 'x' + png.readUInt32BE(20); }
  fs.writeFileSync(path.join(OUT, 'shots-manifest.json'), JSON.stringify({ lesson: 'j1-09', shots }, null, 1));
  console.log('deck shots: 5 taken, manifest written (' + contentVersion + ', chunk ' + chunkHash + ')'); process.exit(0);
})().catch(e => { console.log('deck shots: FAILED ' + e.message); process.exit(1); });
