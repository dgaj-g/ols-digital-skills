#!/usr/bin/env node
/* J1 L11 POSTER DESIGN · the five pupil screens that go on the teacher deck, taken from the BUILT lesson on the platform.
 * The window is 1024 wide (so the words are big enough on the board) and just tall enough for the game: no site header, no empty bands, no PREVIEW badge.
 * The part is played by its own help (hour-kit/walter/drive.js); a picture is taken when the help reaches the step its slide talks about, with the help closed.
 * Each picture writes a manifest row that qa-deck-shots.js re-checks against CHROME_PINS['j1-11'] and the packed chunk's fingerprint.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/record-tutorial/j1l11-deckshots.js [--base http://localhost:8171] [--out folder] [--only walter-tug,walter-more] (--only: keeps the pictures already in the folder) */
'use strict';
const puppeteer = require('puppeteer');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), D = require('../hour-kit/walter/drive.js');
const args = process.argv.slice(2), argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', process.env.KS3DT_SERVER || 'http://localhost:8171'), CLASS = 'Demo-8A', EMAIL = 'cara.devlin@demo', ONLY = argOf('--only', '');
const URL = BASE + '/ks3-dt/platform/index.html?class=' + CLASS + '&as=cara&speed=2';
const ROOT = path.join(__dirname, '..', '..'), OUT = argOf('--out', path.join(ROOT, 'platform', 'assets', 'img', 'deck', 'j1-11'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* the part to play, the step of its help to stop at (the nth time it is met), and how long to wait first */
const SHOTS = {
  'walter-tug': { part: 'tug', tip: /Click .{0,5}Shapes/, n: 1, wait: 1600 },
  'walter-words': { part: 'words', tip: /Just watch this part/, n: 1, wait: 1500 },
  'walter-rush': { part: 'rush', tip: /Ready! Click/, n: 2, wait: 200 },
  'walter-sign': { part: 'door', tip: /Hang it/, n: 1, wait: 200 },
  'walter-more': { part: 'x-menu' }
};
async function seed(page) {
  await page.evaluate(([email, cls]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000), kk = cls + ':' + email;
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {};
    for (let n = 1; n <= 11; n++) db.locks[cls][n] = { u: now, on: 1 };
    db.pupils = db.pupils || {};
    const rec = db.pupils[kk] || { n: 'Cara Devlin', cn: '', j: 1, xp: 0, g: '' }; rec.L = rec.L || {};
    for (let n = 1; n <= 10; n++) if (!rec.L[n] || Number(rec.L[n][0]) !== 2) rec.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + n, 10, 0, '', 0, 0];
    delete rec.L['11']; db.pupils[kk] = rec;
    const up = (db.userProps || {})[email]; if (up && up.draft) Object.keys(up.draft).forEach(k => { if (/:11:/.test(k)) delete up.draft[k]; });
    localStorage.setItem('ks3dt-dev', JSON.stringify(db)); Object.keys(localStorage).filter(k => /^j1l11-/.test(k)).forEach(k => localStorage.removeItem(k));
  }, [EMAIL, CLASS]);
}
const chunkNow = page => page.evaluate(() => { const s = App.state; return s.chunks && s.chunks[s.chunkIdx] ? s.chunks[s.chunkIdx].id : null; });
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await puppeteer.launch({ headless: 'shell', args: ['--autoplay-policy=no-user-gesture-required'] }), page = await b.newPage(); await page.setViewport({ width: 1024, height: 768, deviceScaleFactor: 2 });
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000); await seed(page);
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2200);
  await page.evaluate(() => { const x = document.querySelector('.intro-skip'); if (x) x.click(); }); await sleep(600);
  await page.evaluate(() => Array.from(document.querySelectorAll('.tile')).find(e => /Poster Design/i.test(e.textContent)).click()); await sleep(2500);
  const frameOf = async () => { const h = await page.waitForSelector('#chunk-host iframe.see-frame', { timeout: 15000 }), f = await h.contentFrame(); await f.waitForFunction(() => window.App && window.Host && window.st && st.scr, { timeout: 15000 }); return f; };
  const les = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'j1', 'lessons', 'j1-11.json'), 'utf8')), c = JSON.parse(JSON.stringify((les.chunks || []).find(x => x.id === 'hour')));
  for (const k of ['job', 'showMe', 'soloJob', 'soloShowMe', 'felt', 'again']) if (c.config) delete c.config[k];
  const chunkHash = crypto.createHash('md5').update(JSON.stringify(c)).digest('hex').slice(0, 12), contentVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'index.json'), 'utf8')).contentVersion;
  const MF = path.join(OUT, 'shots-manifest.json'), shots = {}, want = Object.keys(SHOTS).filter(n => !ONLY || ONLY.split(',').includes(n));
  const words = f => f.evaluate(() => [...document.body.querySelectorAll('button, .chip, .say, #job, .job, .strip, h1, h2, h3, p, b, .t')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter((t, i, a) => t && a.indexOf(t) === i).join(' '));
  async function shoot(name, fr, gf) {
    for (let w = 0; w < 40 && await page.evaluate(() => /Saving/.test(document.body.innerText)); w++) await sleep(250);
    await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (!e.children.length && /^\s*PREVIEW/.test(e.textContent)) e.style.visibility = 'hidden'; });
    if (gf) await gf.evaluate(() => { if (HELP.on) HELP.shut(); });
    await sleep(SHOTS[name].wait || 300);
    const box = await (await page.$('#chunk-host iframe.see-frame')).boundingBox();
    const bottom = gf ? box.height : await fr.evaluate(() => { let m = 0; for (const e of document.querySelectorAll('#stage button')) m = Math.max(m, e.getBoundingClientRect().bottom); return m + 16; });
    const file = path.join(OUT, 'shot-' + name + '.png');
    await page.screenshot({ path: file, clip: { x: box.x, y: box.y, width: box.width, height: Math.min(bottom, box.height) } });
    const card = (await words(fr)) + (gf ? ' ' + await words(gf) : ''), png = fs.readFileSync(file), scr = await fr.evaluate(() => st.scr);
    shots[name] = { name, kind: 'app', chunkId: 'hour', selector: '#chunk-host iframe.see-frame', screen: scr, textSnippet: (gf ? await words(gf) : card).slice(0, 80).trim(), cardText: card, chunkHash, contentVersion, px: png.readUInt32BE(16) + 'x' + png.readUInt32BE(20) };
    console.log('  took ' + name + ' ' + shots[name].px + ' on ' + scr + ' · ' + card.slice(0, 260));
  }
  let r = await D.part(page, frameOf, {}); console.log('  the drive ended: ' + r);
  for (let k = 0; k < 100 && await chunkNow(page) !== 'hour'; k++) {
    await page.evaluate(() => { const vis = e => e.offsetParent !== null && !e.disabled, h = document.getElementById('chunk-host'), o = [...h.querySelectorAll('.q-opt')].find(e => vis(e) && !/picked|chosen|right|wrong|correct|sel/.test(e.className)); const go = [...h.querySelectorAll('button')].filter(vis).find(x => /Warm up|Next|Continue|Check|Done|Go|Start|Finish|On to/i.test(x.textContent)); if (o && !h.querySelector('.q-opt.picked, .q-opt.right, .q-opt.wrong, .q-opt.correct, .q-opt.sel')) o.click(); else if (go) go.click(); else if (o) o.click(); });
    await sleep(500);
  }
  await sleep(1500);
  { /* the window just tall enough: the platform's bar, the lesson's strip and the game at full width */
    const top = (await (await page.$('#chunk-host iframe.see-frame')).boundingBox()).y; await page.setViewport({ width: 1024, height: Math.round(top + 38 + 512), deviceScaleFactor: 2 }); await sleep(600);
  }
  for (const name of want) {
    const S = SHOTS[name]; await (await frameOf()).evaluate(k => { st.scr = k; Shell.save(); Shell.render(); }, S.part); await sleep(1200);
    if (S.part === 'x-menu') { await page.setViewport({ width: 1366, height: 768, deviceScaleFactor: 1.5 }); await sleep(900); await shoot(name, await frameOf(), null); continue; }
    let n = 0, hit = false;
    r = await D.part(page, frameOf, { until: () => hit, onHelp: async (d, s, gf) => { if (hit || !S.tip.test(String(d.tip).replace(/<[^>]+>/g, '')) || ++n < S.n) return; await shoot(name, await frameOf(), gf); hit = true; } });
    if (!hit) console.log('  ' + name + ' was never reached: ' + r);
  }
  await b.close();
  const old = fs.existsSync(MF) ? JSON.parse(fs.readFileSync(MF, 'utf8')).shots : {};
  fs.writeFileSync(MF, JSON.stringify({ lesson: 'j1-11', shots: Object.assign(ONLY ? old : {}, shots) }, null, 1));
  const missing = want.filter(n => !shots[n]); if (missing.length) { console.log('deck shots: FAILED, never reached ' + missing.join(', ')); process.exit(1); }
  console.log('deck shots: ' + Object.keys(shots).length + ' taken, manifest written (' + contentVersion + ', chunk ' + chunkHash + ')'); process.exit(0);
})().catch(e => { console.log('deck shots: FAILED ' + e.stack.slice(0, 600)); process.exit(1); });
