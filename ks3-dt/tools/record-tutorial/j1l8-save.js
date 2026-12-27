#!/usr/bin/env node
/* J1 L8 PIXEL FACTORY · gate: the lesson ON THE PLATFORM (served, with its dev server). SPEC §10 (the served lesson).
 *   - Lesson 8's card opens on the mystery picture and the "Today" card, then the platform's Do-Now, then the hour at Paint by numbers
 *   - the frame is the size every page gate assumes, at four screen sizes, and the first screen fits it
 *   - a reload in the middle of the wink trick keeps the numbers she changed (the platform's save alone: the page's own copy is wiped)
 *   - a reload in Right for the job, after a picture was sent back, keeps her stars, her order and her sliders
 *   - OLD SAVES: a real save from every screen of the first version (V120, j1l8-v120-saves.json) opens at the start of the same part,
 *     with her extras and end answers kept; also when she was in the end questions and goes back. CONTROL: a screen name no version had.
 *   - two extras opened, one refused (Back to where I was); Go to the end questions clicked from inside an extra
 *   - Finish files the end questions ONCE (submitExit called once, five answers); a second Finish files nothing
 *   - reopened after it is finished (review), going to the end files nothing and saves nothing
 *   - a staff "Start again" on Lesson 8 starts her clean: no record, no welcome back, at the mystery picture
 *   - every LANDMARKS['8'] (sit-wrongpath.js) is stood on; the shape equals EXPECT['8'] (sit-review.js)
 * CONTROL: with her draft and the page's copy deleted (no reset), the reopened lesson must NOT keep her place.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/record-tutorial/j1l8-save.js [--base http://localhost:8147] [--only main|old] (both run side by side) */
'use strict';
const puppeteer = require('puppeteer');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', process.env.KS3DT_SERVER || 'http://localhost:8147'), CLASS = 'Demo-8A', EMAIL = 'cara.devlin@demo';
const URL = BASE + '/ks3-dt/platform/index.html?class=' + CLASS + '&as=cara';
const ONLY = argOf('--only', ''), LIBBAR = +(/const BAR = \+argOf\('--bar', (\d+)\)/.exec(fs.readFileSync(path.join(__dirname, 'j3l7see-lib.js'), 'utf8')) || [])[1];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let checks = 0; const FAILS = [];
const must = (ok, what) => { checks++; console.log((ok ? '  PASS ' : '  FAIL ') + what); if (!ok) FAILS.push(what); return ok; };
const control = (failed, what) => { checks++; console.log((failed ? '  PASS CONTROL (it failed, as it must): ' : '  FAIL CONTROL DID NOT FAIL: ') + what); if (!failed) FAILS.push('control: ' + what); };

async function seed(page, keepL7) {
  await page.waitForFunction(([email, cls]) => { const d = JSON.parse(localStorage.getItem('ks3dt-dev') || 'null'); return d && d.pupils && d.pupils[cls + ':' + email]; }, { timeout: 20000 }, [EMAIL, CLASS]);
  await page.evaluate(([email, cls, keep]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000), kk = cls + ':' + email;
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8']) db.locks[cls][n] = { u: now, on: 1 };
    db.pupils = db.pupils || {};
    const rec = db.pupils[kk]; rec.L = rec.L || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7']) if (!rec.L[n] || Number(rec.L[n][0]) !== 2) rec.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + Number(n), 10, 0, '', 0, 0];
    if (!keep) delete rec.L['8'];
    db.pupils[kk] = rec;
    const up = (db.userProps || {})[email];
    if (up && up.draft && !keep) Object.keys(up.draft).forEach(k => { if (/:8:/.test(k)) delete up.draft[k]; });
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
  await page.waitForFunction(() => Array.from(document.querySelectorAll('.tile')).some(e => /Pixel Factory/i.test(e.textContent)), { timeout: 15000 }).catch(() => 0);
  const tile = await page.evaluate(() => { const t = Array.from(document.querySelectorAll('.tile')).find(e => /Pixel Factory/i.test(e.textContent)); if (t) t.click(); return !!t; });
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
function table(file, re, key) {
  const src = fs.readFileSync(path.join(__dirname, file), 'utf8'), at = src.search(re); if (at < 0) return null;
  const k = src.indexOf("'" + key + "':", at); if (k < 0) return null;
  let i = src.indexOf(':', k) + 1; while (/\s/.test(src[i])) i++;
  const open = src[i], close = open === '[' ? ']' : '}'; let d = 0, j = i;
  for (; j < src.length; j++) { if (src[j] === open) d++; else if (src[j] === close && --d === 0) break; }
  return (new Function('return ' + src.slice(i, j + 1)))();
}
const LANDMARKS = (table('sit-wrongpath.js', /const\s+LANDMARKS\s*=/, '8') || []).slice(), EXPECT = table('sit-review.js', /const\s+EXPECT\s*=/, '8');
const stood = {}, walked = [];
const VISIBLE = sel => { for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0) return true; } return false; };
async function look(page) {
  const ck = await chunkNow(page).catch(() => null); if (!ck) return; if (walked.indexOf(ck) === -1) walked.push(ck);
  const h = await page.$('#chunk-host iframe.see-frame'), fr = h ? await h.contentFrame() : null;
  for (const [label, sel, at] of LANDMARKS) {
    if (at !== ck || stood[label]) continue;
    let ok = await page.evaluate(VISIBLE, sel).catch(() => false); if (!ok && fr) ok = await fr.evaluate(VISIBLE, sel).catch(() => false);
    if (ok) stood[label] = true;
  }
}
const away = async page => { await page.goto(BASE + '/ks3-dt/platform/assets/pixels/hour/strings.js', { waitUntil: 'domcontentloaded' }); await sleep(800); };
const wipeLocal = page => page.evaluate(() => { const k = Object.keys(localStorage).filter(k => /^j1l8-/.test(k)); k.forEach(x => localStorage.removeItem(x)); return k.length; });
/* Her record without position 5, the minute she was last seen: opening a finished lesson
   moves it, so comparing it failed whenever a minute turned over between the two reads. */
const workOf = a => JSON.stringify((a || []).map((v, i) => i === 5 ? 0 : v));
const recOf = page => page.evaluate(([email, cls]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), r = db.pupils[cls + ':' + email]; return r && r.L && r.L['8'] || null; }, [EMAIL, CLASS]);
const draftOf = page => page.evaluate(email => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), up = (db.userProps || {})[email]; return JSON.stringify(up && up.draft ? Object.keys(up.draft).filter(k => /:8:/.test(k)).map(k => [k, up.draft[k]]) : []); }, EMAIL);
const spy = page => page.evaluate(() => { window.__subs = []; const o = App.submitExit; App.submitExit = function (a) { window.__subs.push(JSON.parse(JSON.stringify(a))); return o.apply(this, arguments); }; });
/* wait until the platform itself holds what is on her screen now (it saves on a timer of its own) */
async function saved(page, fr) {
  const rev = (await st(fr)).rev;
  for (let k = 0; k < 120; k++) { if (k % 10 === 0) await fr.evaluate(() => App.flush()); await sleep(200); const d = JSON.parse(await draftOf(page)); if (d.length && d[0][1].pixels && d[0][1].pixels.rev >= rev) return true; }
  return false;
}
/* Send it, then wait for the customer's answer (the button is busy while the file goes) */
async function sendIt(page, fr) {
  const n = (await st(fr)).sends; await act(page, fr, '[data-act="send"]');
  for (let k = 0; k < 60; k++) { await sleep(150); const s = await st(fr); if (s.sends > n && (s.jr || s.jok)) return; }
}
/* another computer: the page's own copy is wiped, and the lesson is opened again from her lesson screen */
async function reopen(page) {
  await away(page); const n = await wipeLocal(page); await openTile(page); await doNow(page); if (await chunkNow(page) === 'hour-first') { await sleep(1500); await doNow(page); }
  return n;
}
async function toEnd(fr) { for (let k = 0; k < 80 && (await info(fr)).scr !== 'e-done'; k++) { const s = await fr.evaluate(() => App.auto()); for (const x of s) await fr.evaluate(sel => { const e = document.querySelector(sel); if (e && !e.disabled) e.click(); }, typeof x === 'string' ? x : x.type || x.slide); await sleep(120); } return (await info(fr)).scr; }

async function main() {
  const b = await puppeteer.launch({ headless: 'shell' }), page = await b.newPage(); await page.setViewport({ width: 1366, height: 768 });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  try {
    await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000); await seed(page); await wipeLocal(page);
    const xpStart = await page.evaluate(() => App.state.xp);
    must(await openTile(page), 'Lesson 8 is on her lesson screen as Pixel Factory');
    must(await chunkNow(page) === 'hour-first', 'it opens on the hour page, before the Do-Now');
    let fr = await frameOf(page); await look(page);
    must((await info(fr)).scr === 'hook' && await fr.evaluate(() => !!document.getElementById('pxSharp')), 'the first screen is the mystery picture, with Sharper');
    must(await drive(page, fr, i => i.scr === 'about'), 'she sharpens the picture, names it, and reaches the next screen');
    await sleep(300); must(await fr.evaluate(() => /^Today$/.test(((document.querySelector('#stage .kicker') || {}).textContent || '').trim())), 'then the "Today" card'); await look(page);
    await act(page, fr, '[data-act="go"]'); await sleep(1800);
    must(await chunkNow(page) === '_recap', 'Start leads to the platform\'s Do-Now');
    must(await doNow(page) === 'hour', 'after the Do-Now the hour is one step, in its frame');
    fr = await frameOf(page);
    must((await info(fr)).scr === 'run' && await fr.evaluate(() => /Paint by numbers/.test((document.querySelector('#steps .chip.on') || {}).textContent || '')), 'the hour opens at Paint by numbers (the machine waits to paint)');
    must(!(await page.evaluate(VISIBLE, '#chunk-host .rescue-loading')), 'no loading line is left on screen once the page is in');
    for (const [W, H] of [[1280, 800], [1366, 768], [1440, 900], [1024, 768]]) {
      await page.setViewport({ width: W, height: H }); await sleep(400);
      const r = await (await page.$('#chunk-host iframe.see-frame')).boundingBox(), inner = await fr.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollHeight, document.documentElement.scrollWidth]);
      must(Math.round(r.y) === LIBBAR && Math.round(r.height) === H - LIBBAR && inner[0] === W, W + 'x' + H + ': the frame starts ' + Math.round(r.y) + ' px down and is ' + inner[0] + 'x' + inner[1] + ' (the page gates assume ' + LIBBAR + ' px)');
      must(inner[2] <= inner[1] && inner[3] <= inner[0], W + 'x' + H + ': the first screen fits its frame with no scroll');
    }
    await page.setViewport({ width: 1366, height: 768 }); await sleep(400);
    await look(page); await fr.evaluate(() => App.help(true)); await sleep(200); await look(page); await fr.evaluate(() => App.help(false));

    /* the wink trick: she changes one number of the eye, not both, and a reload keeps it */
    must(await drive(page, fr, i => i.scr === 'trick'), 'the robot pupil watches the machine paint and reaches the first trick');
    const g0 = (await st(fr)).tr.g, one = await fr.evaluate(() => App.auto()); await act(page, fr, one[0]); await sleep(200);
    const mid = await st(fr), changed = mid.tr.g.split('').filter((c, k) => c !== g0[k]).length;
    must(mid.scr === 'trick' && mid.tr.i === 0 && changed === 1 && !mid.tr.ok, 'make the toad wink: she has changed ' + changed + ' number, and the trick is not done');
    must(await saved(page, fr), 'the platform holds that change');
    must(await reopen(page) > 0, 'the page\'s own copy on this computer is wiped first (another computer)');
    must(await chunkNow(page) === 'hour', 'reopened, she goes straight to the hour (no mystery picture, no second Do-Now)');
    fr = await frameOf(page);
    must(await fr.evaluate(() => App.veil()) === 'welcome', 'reopened, the lesson says welcome back from the platform\'s save alone'); await look(page);
    await act(page, fr, '#veilBtn'); await sleep(300);
    const back = await st(fr);
    must(back.scr === 'trick' && back.tr.i === 0 && back.tr.g === mid.tr.g, 'she is back in the wink trick with the same number changed');

    /* Right for the job: a picture sent back on order 1, won, then one sent back on order 2; a reload keeps all of it */
    must(await drive(page, fr, i => i.scr === 'job'), 'the robot pupil finishes the tricks, Fewer squares and Colours, and reaches Right for the job');
    await sendIt(page, fr); const sent1 = await st(fr);
    must(sent1.jr === 1 && sent1.jt === 1 && !sent1.jok, 'order 1 sent with the sliders as they were: the customer sends it back');
    must(await drive(page, fr, async i => i.scr === 'job' && (await st(fr)).j === 1), 'she puts it right and reaches order 2');
    await sendIt(page, fr); const jm = await st(fr);
    must(jm.j === 1 && jm.jt === 1 && jm.stars[0] > 0 && jm.stars[0] < 3, 'order 1 earned ' + jm.stars[0] + ' stars (one lost), and order 2 was sent back once');
    must(await saved(page, fr) && await reopen(page) > 0, 'the platform holds it, and the page\'s own copy is wiped');
    fr = await frameOf(page); await act(page, fr, '#veilBtn'); await sleep(300); const jb = await st(fr);
    must(['scr', 'j', 'jt', 'jr', 'ja', 'stars', 'sends'].every(k => JSON.stringify(jb[k]) === JSON.stringify(jm[k])), 'back in order 2 with her stars, her sliders and her tries kept (' + JSON.stringify(jb.stars) + ')');

    /* the rest of the four parts, then two extras, then the end from inside the second */
    must(await drive(page, fr, i => i.scr === 'x-menu'), 'the robot pupil finishes the four parts and reaches More to try'); await look(page);
    const tiles = await fr.evaluate(() => Array.from(document.querySelectorAll('#stage .tile[data-arg]')).map(e => e.getAttribute('data-arg')));
    must(tiles.length === 10, 'ten extras are on the menu (' + tiles.length + ')');
    await act(page, fr, '.tile[data-arg="' + tiles[0] + '"]'); await sleep(300); await look(page);
    must((await info(fr)).scr !== 'x-menu' && await fr.evaluate(() => !document.getElementById('endBtn').hidden), 'the first extra opens, and Go to the end questions is there inside it');
    await act(page, fr, '[data-act="back"]'); await sleep(300);
    must((await info(fr)).scr === 'x-menu', 'Back to where I was refuses the extra: she is at the menu');
    await act(page, fr, '.tile[data-arg="' + tiles[1] + '"]'); await sleep(300); await look(page);
    const inX = (await info(fr)).scr;
    must(inX !== 'x-menu' && /^x-/.test(inX), 'a second extra opens (' + inX + ')');
    await spy(page);
    await act(page, fr, '#endBtn'); await sleep(200);
    must((await info(fr)).scr === 'e-q', 'Go to the end questions, clicked inside the second extra, opens the five questions');
    must(await toEnd(fr) === 'e-done', 'five questions, how did it go, Finish: the finished screen (all five right)'); await look(page);
    let rec = null; for (let k = 0; k < 40; k++) { rec = await recOf(page); if (rec && Number(rec[0]) === 2) break; await sleep(300); }
    const subs = await page.evaluate(() => window.__subs);
    must(subs.length === 1 && subs[0].answers.length === 5 && subs[0].answers.every(n => n >= 0 && n <= 3), 'Finish files the end questions once, with five answers (' + JSON.stringify(subs.map(s => s.answers)) + ')');
    must(rec && Number(rec[0]) === 2, 'Lesson 8 is recorded as finished');
    must(!!(await page.$('#chunk-host iframe.see-frame')) && await chunkNow(page) === 'hour', 'the page stays open after Finish');
    await act(page, fr, '[data-act="more"]'); await sleep(200); must((await info(fr)).scr === 'x-menu', 'from the finished screen she goes back to the extras');
    const rec1 = JSON.stringify(rec); await act(page, fr, '#endBtn'); await sleep(200); await toEnd(fr); await sleep(6500);
    must(JSON.stringify(await recOf(page)) === rec1 && (await page.evaluate(() => window.__subs.length)) === 1, 'going to the end a second time files nothing new');

    must(LANDMARKS.length > 0 && !!EXPECT, 'LANDMARKS[\'8\'] and EXPECT[\'8\'] are declared');
    for (const [label] of LANDMARKS) must(!!stood[label], 'stood on: ' + label);
    const shape = { xp: (await page.evaluate(() => App.state.xp)) - xpStart, chunks: walked.length, marks: rec ? Number(rec[1]) || 0 : 0, badges: rec ? (JSON.stringify(rec).match(/bj1-b\d+=1/g) || []).length : 0 };
    console.log('  SHAPE ' + JSON.stringify(shape) + '  walked ' + walked.join(' ') + '  record ' + JSON.stringify(rec).slice(0, 160));
    if (EXPECT) for (const k of ['xp', 'chunks', 'marks', 'badges']) must(EXPECT[k] != null && shape[k] === EXPECT[k], 'shape ' + k + ' = ' + EXPECT[k] + ' (walked ' + shape[k] + ')');

    /* review: reopened when finished, nothing is filed and nothing is saved */
    await fr.evaluate(() => App.flush()); await sleep(1500);
    const d0 = await draftOf(page), r0 = workOf(await recOf(page));
    await openTile(page); await doNow(page);
    must(await page.evaluate(() => !!App.state.review), 'reopened after Finish, the lesson is in review');
    if (await chunkNow(page) !== 'hour') { await page.evaluate(() => { const s = App.state; s.chunkIdx = s.chunks.findIndex(c => c.id === 'hour'); App.remountChunk(); }); await sleep(1500); }
    fr = await frameOf(page); await spy(page);
    if (await fr.evaluate(() => App.veil())) { await act(page, fr, '#veilBtn'); await sleep(300); }
    await act(page, fr, '#endBtn'); await sleep(200); await toEnd(fr); await fr.evaluate(() => App.flush()); await sleep(6500);
    must((await page.evaluate(() => window.__subs.length)) === 0 && workOf(await recOf(page)) === r0, 'in review, Finish files nothing');
    must(await draftOf(page) === d0, 'in review, nothing she does is saved');

    /* CONTROL: her draft and the page's copy deleted, no reset: the reopened lesson must not keep her place */
    await away(page); await seed(page); await wipeLocal(page); await openTile(page);
    const cf = await frameOf(page);
    control((await info(cf)).scr !== 'trick' && await cf.evaluate(() => App.veil()) !== 'welcome', 'her save deleted: no welcome back, and she is not back in the wink trick (' + (await info(cf)).scr + ')');

    /* a staff Start again on Lesson 8 starts her clean */
    await seed(page, true);
    await page.evaluate(([email, cls]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), kk = cls + ':' + email; db.pupils[kk].L['8'] = [2, 10, '', '1', '222|1', 200, 10, 0, '', 0, 0]; localStorage.setItem('ks3dt-dev', JSON.stringify(db)); }, [EMAIL, CLASS]);
    const sp = await b.newPage(); await sp.setViewport({ width: 1366, height: 900 });
    await sp.goto(BASE + '/ks3-dt/platform/index.html?class=' + CLASS, { waitUntil: 'domcontentloaded' }); await sleep(2000);
    await sp.evaluate(() => Staff.open()); await sleep(800);
    await sp.type('input[placeholder=Passcode]', 'demo'); await sp.click('[data-action=gate-go]'); await sleep(1500);
    await sp.evaluate(() => { const c = Array.from(document.querySelectorAll('[data-action=select-class]')).find(e => e.getAttribute('data-class') === 'Demo-8A'); if (c) c.click(); }); await sleep(1500);
    await sp.evaluate(() => { const t = Array.from(document.querySelectorAll('[data-action=switch-tab]')).find(e => /Lessons/.test(e.textContent)); if (t) t.click(); }); await sleep(1500);
    const hasReset = await sp.evaluate(() => { const r = document.querySelector('[data-action=reset-lesson][data-num="8"]'); if (r) r.click(); return !!r; }); await sp.waitForSelector("[data-action=reset-whole]", { timeout: 15000 }); await sp.click("[data-action=reset-whole]"); await sleep(600);
    must(hasReset, 'the staff Lessons tab has Start again for Lesson 8');
    await sp.evaluate(() => { const ok = Array.from(document.querySelectorAll('button')).find(e => /Start it again/.test(e.textContent) && e.offsetParent); if (ok) ok.click(); }); await sleep(2500);
    await sp.close();
    must(!(await recOf(page)), 'after Start again her Lesson 8 record is gone');
    await openTile(page); const rf = await frameOf(page);
    must(await chunkNow(page) === 'hour-first' && (await info(rf)).scr === 'hook' && await rf.evaluate(() => App.veil()) !== 'welcome', 'she starts clean: the mystery picture, no welcome back');
  } catch (e) { must(false, 'the walk stopped: ' + e.message.split('\n')[0]); }
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ').slice(0, 300) : ''));
  await b.close();
}

/* OLD SAVES. Each one is put on the platform as the platform stored it, then the lesson is opened from her lesson screen. */
const OLD = JSON.parse(fs.readFileSync(path.join(__dirname, 'j1l8-v120-saves.json'), 'utf8'));
const PART = { run: 'run', paint: 'trick', bits: 'trick', look: 'budget', count: 'budget', double: 'budget', detail: 'budget', depth: 'paints', ladder: 'paints', size: 'paints', brief: 'job', 'job-0': 'job', 'job-1': 'job', 'job-2': 'job', out: 'out', 'x-menu': 'x-menu', extra: 'x-secret', end: 'e-q' };
const atStart = s => ({ trick: s.tr && s.tr.i === 0, budget: s.b && s.b.i === 0, paints: s.p && s.p.i === 0, job: s.j === 0 && !s.jok && !s.jt })[s.scr] !== false;
async function openOld(b, save) {
  const cx = await b.createBrowserContext(), page = await cx.newPage(); await page.setViewport({ width: 1366, height: 768 });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(1500); await seed(page); await wipeLocal(page);
  await page.evaluate(([email, cls, key, draft, rec]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')); db.userProps = db.userProps || {}; const up = db.userProps[email] = db.userProps[email] || {}; up.draft = up.draft || {};
    up.draft[key] = draft; const r = db.pupils[cls + ':' + email]; r.L['8'] = rec; r.L['2'][2] = 'sit2=1;bj1-b2=1'; localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  }, [EMAIL, CLASS, OLD.key, { pixels: save, done: OLD.done, t: OLD.t }, OLD.rec]);
  const others = () => page.evaluate(([email, cls]) => { const L = Object.assign({}, JSON.parse(localStorage.getItem('ks3dt-dev')).pupils[cls + ':' + email].L); delete L['8']; return JSON.stringify(L); }, [EMAIL, CLASS]);
  const before = await others(); await openTile(page);
  const chunk = await chunkNow(page), fr = await frameOf(page), veil = await fr.evaluate(() => App.veil());
  if (veil) { await act(page, fr, '#veilBtn'); await sleep(300); }
  return { cx, page, fr, errs, chunk, veil, s: await st(fr), kept: before === await others(), shown: await fr.evaluate(() => ({ stage: document.getElementById('stage').innerText.trim().length, job: document.getElementById('job').innerText.trim().length })) };
}
async function old() {
  const b = await puppeteer.launch({ headless: 'shell' }), todo = [];
  for (const k of Object.keys(PART)) todo.push(async () => {
    const sv = OLD.saves[k]; if (!must(!!sv, 'old save ' + k + ' is in the file')) return;
    const o = await openOld(b, sv), s = o.s;
    must(o.chunk === 'hour' && s.scr === PART[k] && atStart(s) && s.hok === sv.hok && (k === 'run' || o.veil === 'welcome'), 'old save ' + k + ': opens in ' + PART[k] + ', at its start (' + o.chunk + ' ' + s.scr + ')');
    must(o.shown.stage > 15 && o.shown.job > 10 && o.kept, 'old save ' + k + ': the screen has its words and its job line, and her other lessons and badges are untouched');
    if (k === 'extra' || k === 'end') must(!!s.x.secret && s.x.secret.g === sv.x.secret.g, 'old save ' + k + ': what she did in the extra is kept');
    if (k === 'end') must(s.eq.i === sv.eq.i && JSON.stringify(s.eq.ans) === JSON.stringify(sv.eq.ans) && s.eq.right === sv.eq.right, 'old save end: her end answers are kept');
    /* and it can be worked: the next step moves something, with no error */
    const r0 = s.rev; if (k !== 'x-menu') for (let n = 0; n < 60 && (await st(o.fr)).rev === r0; n++) { const a = await o.fr.evaluate(() => App.auto()); for (const x of a) await act(o.page, o.fr, x).catch(() => 0); await sleep(120); }
    must((k === 'x-menu' || (await st(o.fr)).rev > r0) && !o.errs.length, 'old save ' + k + ': the next step works, no page errors' + (o.errs.length ? ' ' + o.errs[0] : ''));
    await o.cx.close();
  });
  /* in the end questions when the lesson changed: Back to where I was must lead to the same part, not to a screen that is gone */
  for (const [k, part] of [['paint', 'trick'], ['double', 'budget'], ['depth', 'paints'], ['brief', 'job'], ['job-1', 'job']]) todo.push(async () => {
    const o = await openOld(b, Object.assign(JSON.parse(JSON.stringify(OLD.saves[k])), { scr: 'e-q', ret: OLD.saves[k].scr }));
    await act(o.page, o.fr, '#endBtn'); await sleep(300); const s = await st(o.fr);
    must(o.s.scr === 'e-q' && s.scr === part && atStart(s) && !o.errs.length, 'old save, in the end questions from ' + k + ': Back to where I was opens ' + part + ' at its start (' + s.scr + ')'); await o.cx.close();
  });
  todo.push(async () => { const o = await openOld(b, Object.assign({}, OLD.saves.paint, { scr: 'nosuch' })); control(o.s.scr !== 'trick', 'a save at a screen no version had does not open in the wink trick (' + o.s.scr + ')'); await o.cx.close(); });
  await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { while (todo.length) { const t = todo.shift(); try { await t(); } catch (e) { must(false, 'an old save stopped the walk: ' + e.message.split('\n')[0]); } } }));
  await b.close();
}

(async () => {
  await Promise.all([ONLY === 'old' ? 0 : main(), ONLY === 'main' ? 0 : old()]);
  console.log(FAILS.length ? 'j1l8-save: FAILED (' + FAILS.length + ' of ' + checks + ')\n  ' + FAILS.join('\n  ') : 'j1l8-save: ALL ' + checks + ' CHECKS PASS');
  process.exit(FAILS.length ? 1 : 0);
})();
