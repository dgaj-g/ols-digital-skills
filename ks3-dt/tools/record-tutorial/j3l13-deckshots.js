#!/usr/bin/env node
/* J3 L13 FILM TRAILER · the five pupil screens that go on the teacher deck, taken from the BUILT lesson on the platform.
 * The window is 1024 wide (so the words are big enough on the board) and just tall enough for the game: no site header, no empty bands, no PREVIEW badge.
 * The games run on a clock, so the picture is taken when the scene shows what its slide talks about; the game is held still for the shutter.
 * Each picture writes a manifest row that qa-deck-shots.js re-checks against CHROME_PINS['j3-13'] and the packed chunk's fingerprint.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/record-tutorial/j3l13-deckshots.js [--base http://localhost:8171] [--out folder] [--from scary] (--from: starts at that part and keeps the pictures already in the folder) */
'use strict';
const puppeteer = require('puppeteer');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), D = require('../hour-kit/pearl/drive.js');
const args = process.argv.slice(2), argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', process.env.KS3DT_SERVER || 'http://localhost:8171'), CLASS = 'Demo-10A', EMAIL = 'orla.mccann@demo';
const URL = BASE + '/ks3-dt/platform/index.html?class=' + CLASS + '&as=orla&speed=' + argOf('--speed', '4');
const ROOT = path.join(__dirname, '..', '..'), OUT = argOf('--out', path.join(ROOT, 'platform', 'assets', 'img', 'deck', 'j3-13'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function seed(page) {
  await page.evaluate(([email, cls]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000), kk = cls + ':' + email;
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {};
    for (let n = 1; n <= 13; n++) db.locks[cls][n] = { u: now, on: 1 };
    db.pupils = db.pupils || {};
    const rec = db.pupils[kk] || { n: 'Orla McCann', cn: '', j: 3, xp: 0, g: '' }; rec.L = rec.L || {};
    for (let n = 1; n <= 12; n++) if (!rec.L[n] || Number(rec.L[n][0]) !== 2) rec.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + n, 10, 0, '', 0, 0];
    delete rec.L['13']; db.pupils[kk] = rec;
    const up = (db.userProps || {})[email]; if (up && up.draft) Object.keys(up.draft).forEach(k => { if (/:13:/.test(k)) delete up.draft[k]; });
    localStorage.setItem('ks3dt-dev', JSON.stringify(db)); Object.keys(localStorage).filter(k => /^(j3l13|j3l12)-/.test(k)).forEach(k => localStorage.removeItem(k));
  }, [EMAIL, CLASS]);
}
const chunkNow = page => page.evaluate(() => { const s = App.state; return s.chunks && s.chunks[s.chunkIdx] ? s.chunks[s.chunkIdx].id : null; });
/* the words on the game's job line when each picture is taken */
const READY = {   /* the part, its job line, and (where it matters) the help line that shows how far the pupil has got */
  'pearl-street': ['street', /Make them laugh, then make them jump/],
  'pearl-dez': ['scary', /Last one\. Make it count/],
  'pearl-poster': ['poster', /Make it .*easy to read/],
  'pearl-trailer': ['trailer', /^Make them /, /When somebody walks away/],
  'pearl-more': ['x-menu', /./]
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await puppeteer.launch({ headless: 'shell', args: D.ARGS }), page = await b.newPage(), W = 1024; await page.setViewport({ width: W, height: 768, deviceScaleFactor: 2 });
  /* window.__still holds the game's drawing loop for the shutter */
  await page.evaluateOnNewDocument(() => { if (!/game\.html/.test(location.href)) return; const q = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => q(function g(t) { if (window.__still) q(g); else f(t); }); });
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000); await seed(page);
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2200);
  await page.evaluate(() => { const x = document.querySelector('.intro-skip'); if (x) x.click(); }); await sleep(600);
  await page.evaluate(() => Array.from(document.querySelectorAll('.tile')).find(e => /Film Trailer/.test(e.textContent)).click()); await sleep(2500);
  const frameOf = async () => { const h = await page.waitForSelector('#chunk-host iframe.see-frame', { timeout: 60000 }), f = await h.contentFrame(); await f.waitForFunction(() => window.App && App.info && App.info().scr, { timeout: 60000 }); return f; };
  const contentVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'index.json'), 'utf8')).contentVersion, hashOf = id => {
    const les = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j3', 'lessons', 'j3-13.json'), 'utf8')), c = JSON.parse(JSON.stringify((les.chunks || []).find(x => x.id === id)));
    for (const k of ['job', 'showMe', 'soloJob', 'soloShowMe', 'felt', 'again']) if (c.config) delete c.config[k];
    return crypto.createHash('md5').update(JSON.stringify(c)).digest('hex').slice(0, 12);
  };
  const FROM = argOf('--from', ''), MF = path.join(OUT, 'shots-manifest.json'), shots = {};
  async function shoot(name, fr, gf) {
    if (gf) await gf.evaluate(() => { for (const k of ['tip', 'ring']) { const e = document.getElementById(k); if (e) e.style.visibility = 'hidden'; } window.__still = 1; });
    await page.mouse.move(700, 20); await sleep(gf ? 250 : 900);
    for (let w = 0; w < 40 && await page.evaluate(() => /Saving/.test(document.body.innerText)); w++) await sleep(250);
    await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (!e.children.length && /^\s*PREVIEW/.test(e.textContent)) e.style.visibility = 'hidden'; });
    const box = await (await page.$('#chunk-host iframe.see-frame')).boundingBox();
    const bottom = gf ? box.height : await fr.evaluate(() => { let m = 0; for (const e of document.querySelectorAll('button')) m = Math.max(m, e.getBoundingClientRect().bottom); return m + 16; });
    const file = path.join(OUT, 'shot-' + name + '.png');
    await page.screenshot({ path: file, clip: { x: box.x, y: box.y, width: box.width, height: Math.min(bottom, box.height) } });
    const words = f => f.evaluate(() => [...document.body.querySelectorAll('button, .chip, #job, #side, #words, h2, #row')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => e.innerText).join(' ')).then(t => t.replace(/\s+/g, ' ').trim());
    const scr = await fr.evaluate(() => App.info().scr), snip = gf ? await gf.evaluate(() => document.getElementById('job').innerText.replace(/\s+/g, ' ').trim()) : await fr.evaluate(() => document.getElementById('job').innerText.replace(/\s+/g, ' ').trim());
    const card = (await words(fr)) + (gf ? ' ' + await words(gf) : '');
    const png = fs.readFileSync(file), id = await chunkNow(page);
    shots[name] = { name, kind: 'app', chunkId: id, selector: '#chunk-host iframe.see-frame', screen: scr, textSnippet: snip, cardText: card, chunkHash: hashOf(id), contentVersion, px: png.readUInt32BE(16) + 'x' + png.readUInt32BE(20) };
    fs.writeFileSync(MF, JSON.stringify({ lesson: 'j3-13', shots: Object.assign(fs.existsSync(MF) ? JSON.parse(fs.readFileSync(MF, 'utf8')).shots : {}, shots) }, null, 1));
    if (gf) await gf.evaluate(() => { for (const k of ['tip', 'ring']) { const e = document.getElementById(k); if (e) e.style.visibility = ''; } window.__still = 0; });
    console.log('  took ' + name + ' ' + shots[name].px + ' on ' + scr + ' · ' + card.slice(-240));
  }
  /* the window just tall enough: the platform's bar, the lesson's strip and the game at full width */
  async function fit() { const fr = await frameOf(), strip = await fr.evaluate(() => Math.ceil(document.querySelector('.strip').getBoundingClientRect().bottom)), top = (await (await page.$('#chunk-host iframe.see-frame')).boundingBox()).y; await page.setViewport({ width: W, height: Math.ceil(top + strip + W * 379 / 1366), deviceScaleFactor: 2 }); await sleep(500); }
  const until = async (gf, fr, part) => {
    for (const n of Object.keys(READY)) if (!shots[n] && READY[n][0] === part && READY[n][1].test(await gf.evaluate(() => document.getElementById('job').innerText)) && (!READY[n][2] || READY[n][2].test(await gf.evaluate(() => (document.getElementById('tip') || {}).textContent || '')))) { await sleep(900); await shoot(n, fr, gf); return !!args.includes('--quick'); }
    return false;
  };
  await fit();
  for (let i = 0; i < 4 && await chunkNow(page) === 'hour-first'; i++) { const f = await frameOf().catch(() => null); if (!f) break; const x = await D.part(page, f, { until }); console.log('  played ' + x.scr); if (x.stuck) throw new Error('stuck on ' + x.scr + ': ' + x.lines.slice(-2)); await sleep(1200); }   /* the queue */
  for (let k = 0; k < 100 && await chunkNow(page) !== 'hour'; k++) {
    await page.evaluate(() => { const vis = e => e.offsetParent !== null && !e.disabled, h = document.getElementById('chunk-host'), o = [...h.querySelectorAll('.q-opt')].find(e => vis(e) && !/picked|chosen|right|wrong|correct|sel/.test(e.className)), g = [...h.querySelectorAll('button')].filter(vis).find(x => /Warm up|Next|Continue|Check|Done|Go|Start|Finish|On to/i.test(x.textContent)); if (o && !h.querySelector('.q-opt.picked, .q-opt.right, .q-opt.wrong, .q-opt.correct, .q-opt.sel')) o.click(); else if (g) g.click(); else if (o) o.click(); }); await sleep(500);
  }
  await sleep(1500); await fit();
  if (FROM) await (await frameOf()).evaluate(k => App.go ? App.go(k) : 0, FROM);
  for (let n = 0; n < 24; n++) { const f = await frameOf(), now = await f.evaluate(() => App.info().scr); if (now === 'x-menu') break; console.log('  playing ' + now); const x = await D.part(page, f, { until }); if (x.stuck) throw new Error('stuck on ' + now + ': ' + (x.lines || []).slice(-2)); await sleep(400); }
  /* the menu at a school PC's width, where each game's picture sits beside its words */
  await page.setViewport({ width: 1366, height: 768, deviceScaleFactor: 1.5 }); await sleep(800);
  const fr = await frameOf(); if (await fr.evaluate(() => App.info().scr) === 'x-menu') await shoot('pearl-more', fr, null);
  await b.close();
  const missing = Object.keys(READY).filter(n => !shots[n] && !fs.existsSync(path.join(OUT, 'shot-' + n + '.png'))); if (missing.length) { console.log('deck shots: FAILED, never reached ' + missing.join(', ')); process.exit(1); }
  fs.writeFileSync(path.join(OUT, 'shots-manifest.json'), JSON.stringify({ lesson: 'j3-13', shots: Object.assign(FROM && fs.existsSync(MF) ? JSON.parse(fs.readFileSync(MF, 'utf8')).shots : {}, shots) }, null, 1));
  console.log('deck shots: ' + Object.keys(shots).length + ' taken, manifest written (' + contentVersion + ')'); process.exit(0);
})().catch(e => { console.log('deck shots: FAILED ' + e.stack.slice(0, 600)); process.exit(1); });
