/* The lesson as the platform serves it, played at real speed by a robot pupil with a real mouse. It times every part and keeps a picture of every help card, to be read by eye.
     export NODE_PATH=$(npm root -g); node ks3-dt/tools/hour-kit/packet/served.js --out <folder> --pupil careful|quick [--extras rope,goose] [--only-extras] [--size 1366x520]
   careful = loses each part once with the help open, thinks 1.6 s before every click. quick = wins first time, thinks 0.35 s.
   Writes times.json, cards.json and the pictures. It is a player, not a check: it has no pass or fail. */
'use strict';
const puppeteer = require('puppeteer'), fs = require('fs'), path = require('path'), D = require('./drive.js');
const A = process.argv.slice(2), arg = (n, d) => { const i = A.indexOf(n); return i < 0 ? d : A[i + 1]; };
const BASE = arg('--base', process.env.KS3DT_SERVER || 'http://localhost:8171'), OUT = arg('--out', 'served-out'), CARE = arg('--pupil', 'quick') === 'careful', EX = arg('--extras', '').split(',').filter(Boolean), OX = A.includes('--only-extras'), FROM = arg('--from', '');   /* --from keep1 = start the five parts there */
const [VW, VH] = arg('--size', '1366x520').split('x').map(Number), CLASS = 'Demo-8A', EMAIL = 'cara.devlin@demo', URL = BASE + '/ks3-dt/platform/index.html?class=' + CLASS + '&as=cara', z = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
async function frameOf(page) { const h = await page.waitForSelector('#chunk-host iframe.see-frame', { timeout: 15000 }), fr = await h.contentFrame(); await fr.waitForFunction(() => window.App && App.info && window.Host && window.st && st.scr, { timeout: 15000 }); return fr; }
const chunk = page => page.evaluate(() => { const s = App.state; return s.chunks && s.chunks[s.chunkIdx] ? s.chunks[s.chunkIdx].id : null; });
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', handleSIGTERM: false, handleSIGINT: false, args: ['--mute-audio'] }), page = await b.newPage(); await page.setViewport({ width: VW, height: VH });
  const times = {}, cards = [], seen = new Set(), errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('requestfailed', r => errs.push('lost ' + r.url().split('/').slice(-2).join('/') + ' ' + (r.failure() || {}).errorText)); page.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  const keep = () => { fs.writeFileSync(OUT + '/times.json', JSON.stringify({ pupil: CARE ? 'careful' : 'quick', times, errs }, null, 1)); fs.writeFileSync(OUT + '/cards.json', JSON.stringify(cards, null, 1)); };
  let part = 'start';
  const onHelp = async (h, s) => { const k = part + '|' + s.job.replace(/\d+/g, '#') + '|' + h.tip.replace(/\d+/g, '#'); if (seen.has(k)) return; seen.add(k); const png = part + '-' + String(cards.length + 1).padStart(3, '0') + '.png'; await page.screenshot({ path: path.join(OUT, png) }); cards.push({ part, view: s.view, job: s.job, tip: h.tip, ring: h.ring, row: s.row, png }); keep(); };
  const play = async (name, o) => { part = name; const t = Date.now(), r = await D.part(page, () => frameOf(page), Object.assign({ think: CARE ? 1600 : 350, lose: CARE, peek: 1200, onHelp, cap: 900000 }, o)); times[name] = +((Date.now() - t) / 60000).toFixed(2); keep(); console.log(name, times[name], 'min →', r); return r; };
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await z(2500);
  await page.evaluate(([e, c]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), kk = c + ':' + e, now = Math.floor((Date.now() - 1767225600000) / 60000); db.locks = db.locks || {}; db.locks[c] = db.locks[c] || {}; for (let n = 1; n <= 10; n++) db.locks[c][n] = { u: now, on: 1 }; db.pupils = db.pupils || {}; const r = db.pupils[kk] || { n: 'Cara Devlin', cn: '', j: 1, xp: 0, g: '' }; r.L = r.L || {}; for (let n = 1; n <= 9; n++) r.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + n, 10, 0, '', 0, 0]; delete r.L['10']; db.pupils[kk] = r; localStorage.setItem('ks3dt-dev', JSON.stringify(db)); }, [EMAIL, CLASS]);
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await z(2200); await page.evaluate(() => { const x = document.querySelector('.intro-skip'); if (x) x.click(); }); await z(600);
  await page.evaluate(() => [...document.querySelectorAll('.tile')].find(e => /The Packet Journey/i.test(e.textContent)).click()); await z(2500);
  await play('start', OX || FROM ? { lose: false, think: 60, onHelp: null } : {});
  await z(1200); for (let k = 0; k < 90 && await chunk(page) !== 'hour'; k++) { await page.evaluate(() => { const v = e => e.offsetParent !== null && !e.disabled, h = document.getElementById('chunk-host'), o = [...h.querySelectorAll('.q-opt')].find(v), g = [...h.querySelectorAll('button')].filter(v).find(x => /Warm up|Next|Continue|Check|Done|Go|Start|Finish|On to/i.test(x.textContent)); if (o && !h.querySelector('.q-opt.picked,.q-opt.right,.q-opt.wrong,.q-opt.correct,.q-opt.sel')) o.click(); else if (g) g.click(); else if (o) o.click(); }); await z(500); }
  let fr = await frameOf(page); if (FROM) { await fr.evaluate(k => { st.scr = k; Shell.save(); Shell.render(); }, FROM); await z(500); } if (OX) { await fr.evaluate(() => { st.scr = 'x-menu'; Shell.save(); Shell.render(); }); await z(500); }
  for (let scr; (scr = await (await frameOf(page)).evaluate(() => st.scr)) !== 'x-menu';) await play(scr, {});
  await page.screenshot({ path: OUT + '/menu.png' });
  for (const id of EX) { fr = await frameOf(page); await (await fr.$('button[data-arg="' + id + '"]')).click(); await z(700); await play('x-' + id, {}); await page.screenshot({ path: OUT + '/after-' + id + '.png' }); }
  keep(); console.log('cards', cards.length, 'page errors', errs.length); await b.close();
})().catch(e => { console.error(String(e)); process.exit(1); });
