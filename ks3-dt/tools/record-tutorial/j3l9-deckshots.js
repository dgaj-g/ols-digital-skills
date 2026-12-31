#!/usr/bin/env node
/* J3 L9 THE TRIBUNAL · the four pupil screens that go on the teacher deck, taken from the BUILT lesson
 * on the platform at 1024x768 (so the words are big enough to read on the board), cropped to the lesson page: no site header, no empty space, no PREVIEW badge. Each picture is taken only while the screen it
 * names is the one showing (checked before and after the shutter), and writes a manifest row that
 * qa-deck-shots.js re-checks against CHROME_PINS['j3-09'] and the packed chunk's fingerprint.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/record-tutorial/j3l9-deckshots.js [--base http://localhost:8159] */
'use strict';
const puppeteer = require('puppeteer');
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const args = process.argv.slice(2), argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', 'http://localhost:8159'), CLASS = 'Demo-10A', EMAIL = 'orla.mccann@demo';
const URL = BASE + '/ks3-dt/platform/index.html?class=' + CLASS + '&as=orla';
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(ROOT, 'platform', 'assets', 'img', 'deck', 'j3-09');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const look = async () => {};
const wipeLocal = page => page.evaluate(() => { const k = Object.keys(localStorage).filter(k => /^j3l9-/.test(k)); k.forEach(x => localStorage.removeItem(x)); return k.length; });
async function seed(page, keepL8) {
  await page.evaluate(([email, cls, keep]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000), kk = cls + ':' + email;
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9']) db.locks[cls][n] = { u: now, on: 1 };
    db.pupils = db.pupils || {};
    const rec = db.pupils[kk] || { n: 'Orla McCann', cn: '', j: 3, xp: 0, g: '' }; rec.L = rec.L || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8']) if (!rec.L[n] || Number(rec.L[n][0]) !== 2) rec.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + Number(n), 10, 0, '', 0, 0];
    if (!keep) delete rec.L['9'];
    db.pupils[kk] = rec;
    const up = (db.userProps || {})[email];
    if (up && up.draft && !keep) Object.keys(up.draft).forEach(k => { if (/:9:/.test(k)) delete up.draft[k]; });
    localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  }, [EMAIL, CLASS, !!keepL8]);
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
  const tile = await page.evaluate(() => { const t = Array.from(document.querySelectorAll('.tile')).find(e => /The Tribunal/i.test(e.textContent)); if (t) t.click(); return !!t; });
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

const lesson = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j3', 'lessons', 'j3-09.json'), 'utf8'));
const chunk = lesson.chunks.find(c => c.id === 'hour');
const photoPart = c => { const x = JSON.parse(JSON.stringify(c)); if (x.config) for (const k of ['job', 'showMe', 'soloJob', 'soloShowMe', 'felt', 'again']) delete x.config[k]; return x; };
const chunkHash = crypto.createHash('md5').update(JSON.stringify(photoPart(chunk))).digest('hex').slice(0, 12);
const contentVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'index.json'), 'utf8')).contentVersion;
/* name -> the screen it must be, judged from the page's own state */
const WANT = {
  'tribunal-case1': s => s.scr === 'c1x' && s.m.cx.i === 0 && !(s.m.cx.hit > 0),
  'tribunal-case2': s => s.scr === 'c2file' && !(s.c[1].gut >= 0),
  'tribunal-case3': s => s.scr === 'c3file' && !(s.c[2].gut >= 0),
  'tribunal-more': s => s.scr === 'x-menu'
};
/* SPEC 7: no slide shows an evidence card, a rule that changes nothing, or the figure in the clip game. So the first
   picture is Conor's claim without the evidence, Cases 2 and 3 are the case file with its three verdicts, and the last
   one is four of the things to try, without the tile that names the figure. */
const CROP = { 'tribunal-case1': ['.tr-claim'], 'tribunal-case2': ['.tr-file', '#trPick button'], 'tribunal-case3': ['.tr-file', '#trPick button'], 'tribunal-more': ['.tiles .tile:nth-child(5)', '.tiles .tile:nth-child(6)', '.tiles .tile:nth-child(9)', '.tiles .tile:nth-child(10)'] };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await puppeteer.launch({ headless: 'shell' }), page = await b.newPage(); await page.setViewport({ width: 1024, height: 768, deviceScaleFactor: 2 });
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000); await seed(page); await wipeLocal(page);
  await openTile(page); let fr = await frameOf(page);
  await drive(page, fr, i => i.scr === 'about'); await act(page, fr, '[data-act="go"]'); await sleep(1800);
  await doNow(page); fr = await frameOf(page);
  const shots = {};
  const shoot = async name => {
    await fr.evaluate(() => document.activeElement && document.activeElement.blur());   /* no keyboard ring round the slider */
    await page.mouse.move(700, 40); await sleep(1000);
    for (let w = 0; w < 40 && await page.evaluate(() => /Saving/.test(document.body.innerText)); w++) await sleep(250);   /* the header's Saving pill off the board */
    const file = path.join(OUT, 'shot-' + name + '.png'); 
    const box = await (await page.$('#chunk-host iframe.see-frame')).boundingBox();
    const low = await fr.evaluate(() => { let b = 0; for (const e of document.body.querySelectorAll('*')) { if (e.children.length && !/BUTTON/.test(e.tagName)) continue; const q = e.getBoundingClientRect(); if (q.width > 1 && q.height > 1) b = Math.max(b, q.bottom); } return b; });
    await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (!e.children.length && /^\s*PREVIEW/.test(e.textContent)) e.style.visibility = 'hidden'; });
    let clip = { x: box.x, y: box.y, width: box.width, height: Math.min(low + 18, 768 - box.y) };
    if (CROP[name]) {
      const q = await fr.evaluate(sel => { const all = sel.map(x => [...document.querySelectorAll(x)]); if (all.some(a => !a.length)) return null; const rs = all.flat().map(e => e.getBoundingClientRect()); return { l: Math.min(...rs.map(r => r.left)), t: Math.min(...rs.map(r => r.top)), r: Math.max(...rs.map(r => r.right)), b: Math.max(...rs.map(r => r.bottom)) }; }, CROP[name]);
      if (!q) throw new Error(name + ': a part of the picture is not on the screen');
      clip = { x: box.x + q.l - 14, y: box.y + q.t - 5, width: q.r - q.l + 28, height: q.b - q.t + 19 };
    }
    await page.screenshot({ path: file, clip });
    const t = await state(); if (!WANT[name](t)) throw new Error(name + ': the screen changed under the shutter');
    const card = (await fr.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').trim();
    shots[name] = { name, kind: 'app', chunkId: 'hour', selector: '#chunk-host iframe.see-frame', screen: t.scr, textSnippet: (await fr.evaluate(() => document.getElementById('job').innerText)).replace(/\s+/g, ' ').trim(), cardText: card, chunkHash, contentVersion };
    console.log('  took ' + name + ' on ' + t.scr + ' · ' + card.slice(0, 260));
  };
  const state = () => st(fr);
  for (let k = 0; k < 2000 && Object.keys(shots).length < 4; k++) {
    const s = await state(), i = await info(fr);
    if (i.busy) { await sleep(120); continue; }
    for (const n of Object.keys(WANT)) if (!shots[n] && WANT[n](s)) await shoot(n);
    if (s.scr === 'x-menu') break;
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
  fs.writeFileSync(path.join(OUT, 'shots-manifest.json'), JSON.stringify({ lesson: 'j3-09', shots }, null, 1));
  console.log('deck shots: 4 taken, manifest written (' + contentVersion + ', chunk ' + chunkHash + ')'); process.exit(0);
})().catch(e => { console.log('deck shots: FAILED ' + e.message); process.exit(1); });
