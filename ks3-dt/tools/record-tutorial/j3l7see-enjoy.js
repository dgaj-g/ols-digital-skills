/* J3 L7 TEACH IT TO SEE · gate for the V116 enjoyment changes (A drawing first, B her own two things, C three of each,
   D her drawings on the card, E "Did you enjoy today?").
   Every check runs twice: on this build (it must PASS) and on the build before V116 (--base, it must FAIL: that is the control).
   The page runs inside a frame, as on the platform, so the messages it sends (save, done, end) are caught and judged.
     node j3l7see-enjoy.js --url http://localhost:8137/ks3-dt/platform/assets/see/hour.html
                           --base http://localhost:8138/ks3-dt/platform/assets/see/hour.html --baseRoot ~/Sites/ols-wt-j3l7base
   puppeteer runs headless 'shell' (NODE_PATH=$(npm root -g)). */
'use strict';
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), vm = require('vm');
const A = process.argv, argOf = (n, d) => { const i = A.indexOf(n); return i === -1 ? d : A[i + 1]; };
const ROOT = path.resolve(__dirname, '../../..');
const URL_NEW = argOf('--url', 'http://localhost:8137/ks3-dt/platform/assets/see/hour.html');
const URL_OLD = argOf('--base', 'http://localhost:8138/ks3-dt/platform/assets/see/hour.html');
const ROOT_OLD = argOf('--baseRoot', path.join(process.env.HOME, 'Sites/ols-wt-j3l7base'));
const People = require(path.join(ROOT, 'ks3-dt/platform/assets/see/see/people.js')).SeePeople;
const SIZES = (process.env.SIZES ? JSON.parse(process.env.SIZES) : [[1366, 768], [1024, 768], [1280, 720], [1920, 1080]]), BAR = 141;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let browser, NEWSAVE = null;

/* ---------- the platform's own code, run in node: the order of the chunks, and where a resume lands ---------- */
function platformChecks(root) {
  const app = fs.readFileSync(path.join(root, 'ks3-dt/platform/app.js'), 'utf8');
  const lesson = JSON.parse(fs.readFileSync(path.join(root, 'ks3-dt/content/j3/lessons/j3-07.json'), 'utf8'));
  const other = JSON.parse(fs.readFileSync(path.join(root, 'ks3-dt/content/j3/lessons/j3-06.json'), 'utf8'));
  const fn = /  function buildChunks\(lesson, catchup, review\) \{[\s\S]*?\n  \}\n/.exec(app)[0];
  const build = vm.runInNewContext('(' + fn.trim() + ')');
  const ids = (l, c, r) => build(l, c, r).map(x => x.id);
  const res = /(var done = \(App\.state\.review[\s\S]*?App\.state\.chunkIdx = idx;)/.exec(app)[1];
  const resume = (chunks, done) => { const App = { state: { chunks, draft: { done }, review: false } }; vm.runInNewContext(res, { App }); return App.state.chunkIdx; };
  const live = build(lesson, false, false), o = {};
  o.order = ids(lesson, false, false).join(',') === 'see-first,_recap,see';
  o.review = ids(lesson, false, true).join(',') === 'see';
  o.others = ids(other, false, false)[0] === '_recap' && ids(other, false, false).length === (other.chunks || []).length + 1;
  o.resumeNew = resume(live, []) === 0 && resume(live, ['see-first']) === 1 && resume(live, ['see-first', '_recap']) === 2;
  o.resumeOld = resume(live, ['_recap']) === 2;   /* begun before V116: she never sees the Do-Now twice */
  const eng = fs.readFileSync(path.join(root, 'ks3-dt/platform/engines.js'), 'utf8'), stf = fs.readFileSync(path.join(root, 'ks3-dt/platform/staff.js'), 'utf8');
  o.enjoySaved = /'e' \+ joy/.test(eng) && /place\.first = 1/.test(eng);
  o.staffCounts = /Enjoyed today: /.test(stf) && !/Enjoyed today[^\n]*(r\.name|\.name\b|email)/.test(stf);
  return o;
}

/* ---------- the page, in a frame ---------- */
async function framed(url, place, W, H) {
  const p = await browser.newPage(); await p.setViewport({ width: W, height: H - BAR, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.setContent('<html><body style="margin:0"><script>window.M=[];addEventListener("message",function(e){if(e.data&&e.data.see===1)M.push(JSON.parse(JSON.stringify(e.data)))});</script>' +
    '<iframe id="fr" style="border:0;width:100vw;height:100vh;display:block" src="' + url + '?f=new-fast#' + encodeURIComponent(JSON.stringify(place)) + '"></iframe></body></html>');
  let f = null; for (let k = 0; k < 100 && !f; k++) { f = p.frames().find(x => x !== p.mainFrame() && /hour\.html/.test(x.url())); if (!f) await sleep(50); }
  for (let k = 0; k < 100; k++) { if (await f.evaluate(() => !!window.App && document.readyState === 'complete').catch(() => false)) break; await sleep(50); }
  await f.evaluate(() => document.fonts.ready); p._errs = errs; return { p, f };
}
const msgs = p => p.evaluate(() => window.M);
const info = f => f.evaluate(() => App.info());
async function click(f, sel) { const h = await f.evaluateHandle(s => [...document.querySelectorAll(s)].find(e => e.offsetParent !== null && !e.disabled) || null, sel); const e = h.asElement(); if (!e) return false; await e.click(); return true; }
async function draw(p, f, strokes) {
  const el = await f.$('#pad'), box = el && await el.boundingBox(); if (!box) return;
  const k = (box.width - 8) / 420, X = v => box.x + 4 + (v - 4) * k, Y = v => box.y + 4 + (v - 4) * k;
  for (const s of strokes) { await p.mouse.move(X(s[0][0]), Y(s[0][1])); await p.mouse.down(); for (const q of s.slice(1)) await p.mouse.move(X(q[0]), Y(q[1])); await p.mouse.up(); }
}
async function until(p, f, scr, seed) {
  for (let k = 0; k < 300; k++) {
    const i = await info(f); if (i.scr === scr) return true;
    if (i.play) { await sleep(60); continue; }
    if (process.env.DBG && i.scr === 'c-card' && k % 50 === 1) console.log('  wants', JSON.stringify(await f.evaluate(() => [...document.querySelectorAll('[data-want]')].map(e => e.outerHTML.slice(0, 90) + '|' + (e.offsetParent !== null) + e.disabled))));
    if (await click(f, '#veilBtn')) { await sleep(60); continue; }
    if (i.scr === 'f-who') { await click(f, '[data-act=s]'); continue; }
    if (i.pad && i.draw && !i.shown) { const P = People(seed++); let d = i.draw; if (d === 'own' || d === 'house') d = /cat/.test(i.job) ? 'cat' : 'house'; const s = typeof P[d] === 'function' ? P[d]() : P.house(); await draw(p, f, i.zone ? P.into(s, i.zone) : s); }
    if (!(await click(f, '#draw [data-want], #stage [data-want], #side [data-want]'))) { if (!(await click(f, '[data-want]'))) { if (process.env.DBG) console.log('  stuck at', JSON.stringify(i).slice(0, 300)); return false; } }
  }
  if (process.env.DBG) console.log('  ran out before', scr, JSON.stringify(await info(f)).slice(0,250));
  return false;
}
const inked = (f, sel0) => f.evaluate(sel => [...document.querySelectorAll(sel)].map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0 && (d[i] < 200 || d[i + 1] < 200 || d[i + 2] < 200)) n++; return n; }), sel0);

async function pageChecks(url) {
  const o = {};
  /* A · the first screen alone, before the Do-Now */
  let { p, f } = await framed(url, { who: 'gate1', first: 1 }, 1366, 768);
  const goTxt = await f.evaluate(() => { const b = document.querySelector('[data-act=go]'); return b ? b.textContent.trim() : ''; });
  await draw(p, f, People(3).house()); await sleep(150);
  const goTxt2 = await f.evaluate(() => { const b = document.querySelector('[data-act=go]'); return b && !b.disabled ? b.textContent.trim() : ''; });
  await click(f, '[data-act=go]'); await sleep(300);
  let M = await msgs(p); const iS = M.findIndex(m => m.type === 'save'), iD = M.findIndex(m => m.type === 'done');
  o.firstScreen = (await info(f)).scr !== undefined && /warm-up/.test(goTxt2 || goTxt) && iS !== -1 && iD > iS && M[iS].save && M[iS].save.scr === 'p-pick';
  const saved = iS !== -1 ? M[iS].save : null; await p.close();
  /* A · the lesson proper opens where the first screen left her: the chooser, not the drawing again */
  ({ p, f } = await framed(url, { who: 'gate1', saved }, 1366, 768));
  o.opensAtChooser = (await info(f)).scr === 'p-pick';
  /* B · the chooser: six pictures, every one drawn; after a pick only the pairs that pass stay lit */
  const things = await f.evaluate(() => [...document.querySelectorAll('.thing')].map(b => b.getAttribute('data-arg')));
  const pics = await inked(f, '.thing canvas');
  o.chooserPictures = things.length >= 6 && things.length <= 8 && pics.length === things.length && pics.every(n => n > 40);
  const PAIRS = await f.evaluate(() => typeof PAIRS !== 'undefined' ? PAIRS : null) || [];
  const ok = (a, b) => PAIRS.some(q => (q[0] === a && q[1] === b) || (q[0] === b && q[1] === a));
  let greyRight = things.length > 0;
  for (const t of things) {
    await click(f, '.thing[data-arg="' + t + '"]'); await sleep(40);
    const dis = await f.evaluate(() => [...document.querySelectorAll('.thing')].filter(b => b.disabled).map(b => b.getAttribute('data-arg')));
    things.forEach(u => { if (u !== t && dis.includes(u) === ok(t, u)) greyRight = false; });
    await click(f, '.thing[data-arg="' + t + '"]'); await sleep(40);
  }
  o.chooserGreys = greyRight && !things.includes('cat') && !things.includes('apple');
  /* B · her pair runs the lesson: umbrella and rocket */
  await click(f, '.thing[data-arg="umbrella"]'); await click(f, '.thing[data-arg="rocket"]'); await click(f, '[data-act=go]'); await sleep(80);
  let i = await info(f);
  o.herWords = i.scr === 't-teach' && /umbrella/.test(i.job) && !/\bsun\b|\bfish\b/.test(await f.evaluate(() => document.body.innerText));
  /* C · three of each, then four tests */
  o.threeEach = /of 3\./.test(i.job);
  await until(p, f, 't-test', 40); i = await info(f);
  o.fourTests = /of 4\./.test(i.job) && (await f.evaluate(() => App.st().cls.map(c => c.ex.length).join(','))) === '3,3';
  /* D · the card: her drawings and the cat, at every size, with no scroll */
  await until(p, f, 'c-kept', 80);
  const card = await f.evaluate(() => ({ figs: document.querySelectorAll('.cpics figure').length, cat: (document.querySelector('.cpics .cat') || {}).textContent || '', pair: App.st().pair }));
  const cpics = await inked(f, '.cpics canvas'); NEWSAVE = await f.evaluate(() => App.pack());
  let fits = true;
  for (const [W, H] of SIZES) { await p.setViewport({ width: W, height: H - BAR }); await sleep(200); const m = await f.evaluate(() => { const c = document.querySelector('.cpics'); const r = c ? c.getBoundingClientRect() : null; return { sh: document.documentElement.scrollHeight, ih: innerHeight, sw: document.documentElement.scrollWidth, iw: innerWidth, vis: !!r && r.bottom <= innerHeight && r.top >= 0, px: Math.min(...[...document.querySelectorAll('.cpics canvas')].map(x => x.getBoundingClientRect().width)) }; }); if (process.env.DBG) console.log('  fit', W, H, JSON.stringify(m)); if (process.env.SHOTDIR && m.px) await p.screenshot({ path: path.join(process.env.SHOTDIR, 'card-' + W + 'x' + H + '.png') }); if (m.sh > m.ih + 1 || m.sw > m.iw + 1 || !m.vis || !(m.px >= 60)) fits = false; }
  await p.setViewport({ width: 1366, height: 768 - BAR });
  if (process.env.DBG) console.log('  card', JSON.stringify(card), JSON.stringify(cpics), fits, JSON.stringify(await info(f)).slice(0,200));
  o.cardPictures = card.figs >= 3 && cpics.length >= 3 && cpics.every(n => n > 40);
  o.cardCat = /Your computer said (umbrella|rocket)\. It was \d+ % sure\./.test(card.cat);
  o.cardFits = fits;
  /* E · the end: four lines, the last one "Did you enjoy today?", and her answer leaves with the end answers */
  await until(p, f, 'x-menu', 120); await click(f, '#endBtn'); await sleep(80);
  await until(p, f, 'e-felt', 160);
  const rows = await f.evaluate(() => [...document.querySelectorAll('.feltrow .say')].map(e => e.textContent));
  for (const a of ['0-2', '1-1', '2-2', '3-1']) await click(f, '[data-act=felt][data-arg="' + a + '"]');
  await click(f, '[data-act=go]'); await sleep(200);
  M = await msgs(p); const end = M.find(m => m.type === 'end');
  o.enjoyLine = rows.length === 4 && rows[3] === 'Did you enjoy today?';
  o.enjoySent = !!end && end.enjoy === 1 && (end.felt || []).length === 3;
  o.noErrors = !p._errs.length;
  await p.close();
  return o;
}

/* old saved work (suns and fish, five of each, made by the page before V116) loads into this one and can finish */
async function oldSaveChecks(urlOld, urlNew) {
  let { p, f } = await framed(urlOld, { who: 'gate2' }, 1366, 768);
  await until(p, f, 'c-kept', 200); const save = await f.evaluate(() => App.pack()); await p.close();
  const run = async (sv) => {
    const want = (sv.cls || []).map(a => a.length).join(',');
    ({ p, f } = await framed(urlNew, { who: 'gate3', saved: sv }, 1366, 768));
    const s = await f.evaluate(() => { const s = App.st(); return { scr: s.scr, pair: (s.pair || []).join('+'), need: s.need, n: s.cls.map(c => c.ex.length).join(',') }; });
    const figs = await f.evaluate(() => document.querySelectorAll('.cpics figure').length);
    if (process.env.DBG) console.log('  old', JSON.stringify(s), want, figs);
    const fin = await until(p, f, 'x-menu', 300) && await click(f, '#endBtn') && await until(p, f, 'e-felt', 400);
    await p.close(); return s.scr === 'c-kept' && s.pair === 'sun+fish' && s.need === 5 && s.n === want && figs >= 2 && fin;
  };
  const good = await run(save);
  /* control: the same judge, given work made by THIS page (her own pair, three each), must say it is not the old work */
  const bad = NEWSAVE || {};
  return { good, controlFails: !(await run(bad)) };
}

(async () => {
  browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox', '--disable-features=site-per-process'] });
  const fails = []; let checks = 0;
  const must = (ok, what) => { checks++; console.log((ok ? '  PASS ' : '  FAIL ') + what); if (!ok) fails.push(what); };
  const control = (failed, what) => { checks++; console.log((failed ? '  PASS CONTROL (it failed, as it must): ' : '  FAIL CONTROL DID NOT FAIL: ') + what); if (!failed) fails.push('control: ' + what); };
  const NAMES = {
    order: 'A · the drawing comes before the Do-Now in J3 L7', review: 'A · a re-read leaves out both', others: 'A · every other lesson still opens on its Do-Now',
    resumeNew: 'A · a resume lands on the next chunk', resumeOld: 'A · work begun before V116 never repeats the Do-Now',
    enjoySaved: 'E · the enjoy answer is filed with the end answers (engines.js)', staffCounts: 'E · staff see counts only, never names',
    firstScreen: 'A · the first screen alone: draw, read "No idea", Go to the warm-up (saves, then leaves)', opensAtChooser: 'A · the lesson opens on the chooser, not the drawing again',
    chooserPictures: 'B · six to eight things, each a drawn picture', chooserGreys: 'B · after a pick, only partners that pass stay lit (no cat-like thing offered)',
    herWords: 'B · her two things name every screen (no sun, no fish)', threeEach: 'C · three teaching drawings of each', fourTests: 'C · four tests, three of each saved',
    cardPictures: 'D · the kept card shows her drawings and the cat, drawn from saved strokes', cardCat: 'D · the cat carries its wrong answer and how sure', cardFits: 'D · the card fits at 1366x768, 1024x768, 1280x720, 1920x1080 with no scroll, every picture at least 60 px',
    enjoyLine: 'E · the end screen has "Did you enjoy today?"', enjoySent: 'E · her enjoy answer leaves with the end answers', noErrors: 'no page errors'
  };
  console.log('THIS BUILD (must pass):');
  const nP = platformChecks(ROOT), nG = await pageChecks(URL_NEW);
  const all = Object.assign({}, nP, nG); Object.keys(NAMES).forEach(k => must(all[k], NAMES[k]));
  const os = await oldSaveChecks(URL_OLD, URL_NEW);
  must(os.good, 'old saved work (sun and fish, five each) loads on its card, keeps every drawing, and reaches the end questions');
  control(os.controlFails, 'the old-work judge rejects new work (umbrella and rocket, three each)');
  console.log('THE BUILD BEFORE V116 (each new check must fail):');
  let oP = {}, oG = {};
  try { oP = platformChecks(ROOT_OLD); } catch (e) { oP = {}; }
  try { oG = await pageChecks(URL_OLD); } catch (e) { console.log('  (old page stopped: ' + e.message.slice(0, 80) + ')'); }
  const old = Object.assign({}, oP, oG);
  ['order', 'resumeOld', 'enjoySaved', 'staffCounts', 'firstScreen', 'opensAtChooser', 'chooserPictures', 'chooserGreys', 'herWords', 'threeEach', 'fourTests', 'cardPictures', 'cardCat', 'enjoyLine', 'enjoySent'].forEach(k => control(!old[k], NAMES[k]));
  await browser.close();
  console.log(fails.length ? 'j3l7see-enjoy: FAILED (' + fails.length + ' of ' + checks + ')\n  ' + fails.join('\n  ') : 'j3l7see-enjoy: ALL ' + checks + ' CHECKS PASS');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
