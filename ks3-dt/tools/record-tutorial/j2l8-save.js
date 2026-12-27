#!/usr/bin/env node
/* J2 L8 THE BAKE SALE MYSTERY · gate: the lesson ON THE PLATFORM (served, with its dev server). SPEC §9 test 6.
 *   - Lesson 8's card opens on the order sheet (find Sarah's rows), then "Today", then the platform's Do-Now, then the hour at Break the sheet
 *   - the frame is the size every page gate assumes, at four screen sizes, and the first screen fits it
 *   - the four faulty cells; Jack's form changed in some rows only, then the sheet is asked: two forms come back
 *   - a reload there keeps the rows changed (the platform's save alone: the page's own copy is wiped first)
 *   - two extras opened; Go to the end questions clicked from inside the second one
 *   - Finish files the end questions ONCE (submitExit called once, five answers); a second Finish files nothing
 *   - reopened after it is finished (review), going to the end files nothing and saves nothing
 *   - a staff "Start again" on Lesson 8 starts her clean: no record, no welcome back, at the order sheet
 *   - every LANDMARKS['j2-8'] (sit-wrongpath.js) is stood on; the shape equals EXPECT['j2-8'] (sit-review.js)
 * CONTROL: with her draft and the page's copy deleted (no reset), the reopened lesson must NOT keep her place.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/record-tutorial/j2l8-save.js [--base http://localhost:8158] */
'use strict';
const puppeteer = require('puppeteer');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', process.env.KS3DT_SERVER || 'http://localhost:8158'), CLASS = 'Demo-9A', EMAIL = 'aoife.mcgrath@demo';
const URL = BASE + '/ks3-dt/platform/index.html?class=' + CLASS + '&as=aoife';
const LIBBAR = +(/const BAR = \+argOf\('--bar', (\d+)\)/.exec(fs.readFileSync(path.join(__dirname, 'j3l7see-lib.js'), 'utf8')) || [])[1];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let checks = 0; const FAILS = [];
const must = (ok, what) => { checks++; console.log((ok ? '  PASS ' : '  FAIL ') + what); if (!ok) FAILS.push(what); return ok; };
const control = (failed, what) => { checks++; console.log((failed ? '  PASS CONTROL (it failed, as it must): ' : '  FAIL CONTROL DID NOT FAIL: ') + what); if (!failed) FAILS.push('control: ' + what); };

async function seed(page, keepL8) {
  await page.evaluate(([email, cls, keep]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000), kk = cls + ':' + email;
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8']) db.locks[cls][n] = { u: now, on: 1 };
    db.pupils = db.pupils || {};
    const rec = db.pupils[kk] || { n: 'Aoife McGrath', cn: '', j: 3, xp: 0, g: '' }; rec.L = rec.L || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7']) if (!rec.L[n] || Number(rec.L[n][0]) !== 2) rec.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + Number(n), 10, 0, '', 0, 0];
    if (!keep) delete rec.L['8'];
    db.pupils[kk] = rec;
    const up = (db.userProps || {})[email];
    if (up && up.draft && !keep) Object.keys(up.draft).forEach(k => { if (/:8:/.test(k)) delete up.draft[k]; });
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
  const tile = await page.evaluate(() => { const t = Array.from(document.querySelectorAll('.tile')).find(e => /Bake Sale/i.test(e.textContent)); if (t) t.click(); return !!t; });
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
  if (s.slide) { const e = await fr.$(s.slide); if (!e) return false; await fr.evaluate(x => x.focus(), e); await page.keyboard.press(s.to <= 0 ? 'Home' : 'End'); return true; }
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
const LANDMARKS = (table('sit-wrongpath.js', /const\s+LANDMARKS\s*=/, 'j2-8') || []).slice(), EXPECT = table('sit-review.js', /const\s+EXPECT\s*=/, 'j2-8');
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
const away = async page => { await page.goto(BASE + '/ks3-dt/platform/assets/bakesale/hour/strings.js', { waitUntil: 'domcontentloaded' }); await sleep(800); };
const wipeLocal = page => page.evaluate(() => { const k = Object.keys(localStorage).filter(k => /^j2l8-/.test(k)); k.forEach(x => localStorage.removeItem(x)); return k.length; });
/* Her record without position 5, the minute she was last seen: opening a finished lesson
   moves it, so comparing it failed whenever a minute turned over between the two reads. */
const workOf = a => JSON.stringify((a || []).map((v, i) => i === 5 ? 0 : v));
const recOf = page => page.evaluate(([email, cls]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), r = db.pupils[cls + ':' + email]; return r && r.L && r.L['8'] || null; }, [EMAIL, CLASS]);
const draftOf = page => page.evaluate(email => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), up = (db.userProps || {})[email]; return JSON.stringify(up && up.draft ? Object.keys(up.draft).filter(k => /:8:/.test(k)).map(k => [k, up.draft[k]]) : []); }, EMAIL);
const spy = page => page.evaluate(() => { window.__subs = []; const o = App.submitExit; App.submitExit = function (a) { window.__subs.push(JSON.parse(JSON.stringify(a))); return o.apply(this, arguments); }; });
async function toEnd(fr) { for (let k = 0; k < 80 && (await info(fr)).scr !== 'e-done'; k++) { const s = await fr.evaluate(() => App.auto()); for (const x of s) await fr.evaluate(sel => { const e = document.querySelector(sel); if (e && !e.disabled) e.click(); }, typeof x === 'string' ? x : x.type || x.slide); await sleep(120); } return (await info(fr)).scr; }

async function saved(page, fr) {
  const rev = (await st(fr)).rev;
  for (let k = 0; k < 120; k++) { if (k % 10 === 0) await fr.evaluate(() => App.flush()); await sleep(200); const d = JSON.parse(await draftOf(page)); if (d.length && d[0][1].bakesale && d[0][1].bakesale.rev >= rev) return true; }
  return false;
}
/* another computer: the page's own copy is wiped, and the lesson is opened again from her lesson screen */
async function reopen(page) {
  await away(page); const n = await wipeLocal(page); await openTile(page); await doNow(page); if (await chunkNow(page) === 'hour-first') { await sleep(1500); await doNow(page); }
  return n;
}
(async () => {
  const b = await puppeteer.launch({ headless: 'shell' }), page = await b.newPage(); await page.setViewport({ width: 1366, height: 768 });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  try {
    await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000); await seed(page); await wipeLocal(page);
    const xpStart = await page.evaluate(() => App.state.xp);
    must(await openTile(page), 'Lesson 8 is on her lesson screen as The Bake Sale Mystery');
    must(await chunkNow(page) === 'hour-first', 'it opens on the hour page, before the Do-Now');
    let fr = await frameOf(page); await look(page);
    must((await info(fr)).scr === 'hook' && await fr.evaluate(() => document.querySelectorAll('#bkSheet tr[data-arg]').length === 8 && /10/.test(document.querySelector('.bk-count').textContent)), 'the first screen is the order sheet, with 10 of Sarah\'s cupcakes counted');
    await act(page, fr, '#bkSheet tr[data-arg="7"]'); await sleep(200);
    must(await fr.evaluate(() => !!document.querySelector('.verdict.no')) && /10/.test(await fr.evaluate(() => document.querySelector('.bk-count').textContent)), 'a row that is not Sarah\'s is answered and not counted');
    for (let k = 0; k < 6 && (await st(fr)).scr === 'hook' && !(await fr.$('[data-act="next"]')); k++) { for (const x of await fr.evaluate(() => App.auto())) await act(page, fr, x); await sleep(200); }
    must(/24/.test(await fr.evaluate(() => document.querySelector('#stage').textContent)) && (await st(fr)).scr === 'hook', 'her other rows found: the count is 24, and one box never came'); await look(page);
    await act(page, fr, '[data-act="next"]'); await sleep(300);
    must((await info(fr)).scr === 'suspect', 'next she picks a first suspect'); await look(page);
    await act(page, fr, (await fr.evaluate(() => App.auto()))[0]); await sleep(200); must((await st(fr)).su.pick >= 0, 'her suspect is kept');
    await act(page, fr, '[data-act="next"]'); await sleep(300);
    must((await info(fr)).scr === 'about' && await fr.evaluate(() => !!document.querySelector('#stage .kicker') && /Today/.test(document.querySelector('#stage .kicker').textContent)), 'then "Today"'); await look(page);
    await act(page, fr, '[data-act="go"]'); await sleep(1800);
    must(await chunkNow(page) === '_recap', 'Start leads to the platform\'s Do-Now');
    must(await doNow(page) === 'hour', 'after the Do-Now the hour is one step, in its frame');
    fr = await frameOf(page);
    must((await info(fr)).scr === 'faults' && await fr.evaluate(() => /Break the sheet/.test(document.querySelector('#steps .chip.on').textContent)), 'the hour opens at Break the sheet');
    must(!(await page.evaluate(VISIBLE, '#chunk-host .rescue-loading')), 'no loading line is left on screen once the page is in');
    for (const [W, H] of [[1280, 800], [1366, 768], [1440, 900], [1024, 768]]) {
      await page.setViewport({ width: W, height: H }); await sleep(400);
      const r = await (await page.$('#chunk-host iframe.see-frame')).boundingBox(), inner = await fr.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollHeight, document.documentElement.scrollWidth]);
      must(Math.round(r.y) === LIBBAR && Math.round(r.height) === H - LIBBAR && inner[0] === W, W + 'x' + H + ': the frame starts ' + Math.round(r.y) + ' px down and is ' + inner[0] + 'x' + inner[1] + ' (the page gates assume ' + LIBBAR + ' px)');
      must(inner[2] <= inner[1] && inner[3] <= inner[0], W + 'x' + H + ': the first screen fits its frame with no scroll');
    }
    await page.setViewport({ width: 1366, height: 768 }); await sleep(400);
    await look(page); await fr.evaluate(() => App.help(true)); await sleep(200); await look(page); await fr.evaluate(() => App.help(false));

    /* Break the sheet: the four faulty cells, then Jack's form in some rows only, and the sheet is asked */
    for (const k of ['4,2', '3,1', '2,1']) if (await fr.$('[data-act="cell"][data-arg="' + k + '"]')) { const n = (await st(fr)).fa.got.length; await act(page, fr, '[data-act="cell"][data-arg="' + k + '"]'); await sleep(150); if ((await st(fr)).fa.got.length === n) break; }
    must(await drive(page, fr, async i => i.scr === 'faults' && !!(await fr.$('[data-act="next"]'))), 'the robot pupil clicks the four faulty cells');
    must((await st(fr)).fa.got.length === 4 && await fr.evaluate(() => document.querySelectorAll('.bk-did.on').length === 3), 'four faults found, and what the three kinds of fault did is on screen');
    await act(page, fr, '[data-act="next"]'); await sleep(300);
    must((await info(fr)).scr === 'breakit', 'next, Jack moves to a new form');
    const jack = (await fr.evaluate(() => App.auto())).filter(x => /"form"/.test(x));
    must(jack.length > 1, 'his form is stored in ' + jack.length + ' rows of the one sheet');
    await act(page, fr, jack[0]); await sleep(150); await act(page, fr, '[data-act="ask"]'); await sleep(300); await look(page);
    must(await fr.evaluate(() => { const v = document.querySelector('.verdict.no'); return !!v && (v.textContent.match(/\b\d+[A-Z]\b/g) || []).filter((x, i, a) => a.indexOf(x) === i).length === 2; }), 'changed in some rows only, the sheet gives two forms: ' + await fr.evaluate(() => (document.querySelector('.verdict.no') || {}).textContent));
    /* a reload in the middle of it: the platform's save alone keeps the row she changed */
    const mid = await st(fr); must(await saved(page, fr), 'the platform holds that change'); must(await reopen(page) > 0, 'the page\'s own copy on this computer is wiped first (another computer)');
    must(await chunkNow(page) === 'hour', 'reopened, she goes straight to the hour (no order sheet, no second Do-Now)');
    fr = await frameOf(page);
    must(await fr.evaluate(() => App.veil()) === 'welcome', 'reopened, the lesson says welcome back from the platform\'s save alone'); await look(page);
    await act(page, fr, '#veilBtn'); await sleep(300);
    const back = await st(fr);
    must(back.scr === 'breakit' && JSON.stringify(back.br.ch) === JSON.stringify(mid.br.ch) && back.br.ch.length === 1, 'she is at the same step, with the row she changed kept (row ' + back.br.ch + ')');
    must(JSON.stringify(back.fa.got) === JSON.stringify(mid.fa.got) && back.fa.got.length === 4, 'the four faults she found are kept');
    /* and again in Link the tables, with one order linked */
    must(await drive(page, fr, i => i.scr === 'link') && await drive(page, fr, async () => (await st(fr)).lk.i === 1), 'the robot pupil builds the tables and links one order');
    const mid2 = await st(fr); must(await saved(page, fr) && await reopen(page) > 0, 'the platform holds it, and the page\'s own copy is wiped');
    fr = await frameOf(page); if (await fr.evaluate(() => App.veil())) { await act(page, fr, '#veilBtn'); await sleep(300); }
    const back2 = await st(fr);
    must(back2.scr === 'link' && back2.lk.i === 1 && JSON.stringify(back2.bu) === JSON.stringify(mid2.bu), 'she is at the same order, and the tables she built are kept');
    /* through the main lesson, refuse an extra, then the end */
    must(await drive(page, fr, i => i.scr === 'x-menu'), 'the robot pupil finishes the main lesson and reaches the extras'); await look(page);
    const tiles = await fr.evaluate(() => Array.from(document.querySelectorAll('#stage .tile[data-arg]')).map(e => e.getAttribute('data-arg')));
    must(tiles.length === 12, 'twelve extras are on the menu (' + tiles.length + ')');
    await act(page, fr, '.tile[data-arg="' + tiles[0] + '"]'); await sleep(300); await look(page);
    must(/^x-/.test((await info(fr)).scr) && (await info(fr)).scr !== 'x-menu', 'the first extra opens (' + (await info(fr)).scr + ')');
    await act(page, fr, '[data-act="back"]'); await sleep(300);
    must((await info(fr)).scr === 'x-menu', 'the way back leaves the extra: she is at the menu');
    await act(page, fr, '.tile[data-arg="' + tiles[8] + '"]'); await sleep(300); await look(page);
    must(/^x-/.test((await info(fr)).scr) && (await info(fr)).scr !== 'x-menu', 'a second extra opens (' + (await info(fr)).scr + ')');
    must(await fr.evaluate(() => !document.getElementById('endBtn').hidden), 'Go to the end questions is there inside it, and is clicked from there');
    await spy(page);
    await act(page, fr, '#endBtn'); await sleep(200);
    must((await info(fr)).scr === 'e-q', 'Go to the end questions opens the five questions');
    must(await toEnd(fr) === 'e-done', 'five questions, how did it go, Finish: the finished screen (all five right)'); await look(page);
    let rec = null; for (let k = 0; k < 40; k++) { rec = await recOf(page); if (rec && Number(rec[0]) === 2) break; await sleep(300); }
    const subs = await page.evaluate(() => window.__subs);
    must(subs.length === 1 && subs[0].answers.length === 5 && subs[0].answers.every(n => n >= 0 && n <= 3), 'Finish files the end questions once, with five answers (' + JSON.stringify(subs.map(s => s.answers)) + ', felt ' + (subs[0] && subs[0].selfEval.conf) + ', ' + (subs[0] && subs[0].selfEval.diff) + ')');
    must(rec && Number(rec[0]) === 2, 'Lesson 8 is recorded as finished');
    must(!!(await page.$('#chunk-host iframe.see-frame')) && await chunkNow(page) === 'hour', 'the page stays open after Finish');
    await act(page, fr, '[data-act="more"]'); await sleep(200); must((await info(fr)).scr === 'x-menu', 'from the finished screen she goes back to the extras');
    const rec1 = JSON.stringify(rec); await act(page, fr, '#endBtn'); await sleep(200); await toEnd(fr); await sleep(6500);
    must(JSON.stringify(await recOf(page)) === rec1 && (await page.evaluate(() => window.__subs.length)) === 1, 'going to the end a second time files nothing new');

    must(LANDMARKS.length > 0 && !!EXPECT, 'LANDMARKS[\'j2-8\'] and EXPECT[\'j2-8\'] are declared');
    for (const [label] of LANDMARKS) must(!!stood[label], 'stood on: ' + label);
    const shape = { xp: (await page.evaluate(() => App.state.xp)) - xpStart, chunks: walked.length, marks: rec ? Number(rec[1]) || 0 : 0, badges: rec ? (JSON.stringify(rec).match(/bj2-b\d+=1/g) || []).length : 0 };
    console.log('  SHAPE ' + JSON.stringify(shape) + '  walked ' + walked.join(' ') + '  record ' + JSON.stringify(rec).slice(0, 160));
    if (EXPECT) for (const k of ['xp', 'chunks', 'marks', 'badges']) must(EXPECT[k] != null && shape[k] === EXPECT[k], 'shape ' + k + ' = ' + EXPECT[k] + ' (walked ' + shape[k] + ')');

    /* review: reopened when finished, nothing is filed and nothing is saved */
    await fr.evaluate(() => App.flush()); await sleep(4000); /* the first Finish's record write can land late: wait it out (flake seen 13 Dec) */
    const d0 = await draftOf(page), r0 = workOf(await recOf(page));
    await openTile(page); await doNow(page);
    must(await page.evaluate(() => !!App.state.review), 'reopened after Finish, the lesson is in review');
    if (await chunkNow(page) !== 'hour') { await page.evaluate(() => { const s = App.state; s.chunkIdx = s.chunks.findIndex(c => c.id === 'hour'); App.remountChunk(); }); await sleep(1500); }
    fr = await frameOf(page); await spy(page);
    if (await fr.evaluate(() => App.veil())) { await act(page, fr, '#veilBtn'); await sleep(300); }
    await act(page, fr, '#endBtn'); await sleep(200); await toEnd(fr); await fr.evaluate(() => App.flush()); await sleep(6500);
    must((await page.evaluate(() => window.__subs.length)) === 0, 'in review, Finish files nothing (no end questions sent)');
    must(workOf(await recOf(page)) === r0, 'in review, Finish files nothing (her record unchanged)');
    must(await draftOf(page) === d0, 'in review, nothing she does is saved');

    /* CONTROL: her draft and the page's copy deleted, no reset: the reopened lesson must not keep her place */
    await away(page); await seed(page); await wipeLocal(page); await openTile(page);
    const cf = await frameOf(page);
    control((await info(cf)).scr !== 'link' && await cf.evaluate(() => App.veil()) !== 'welcome', 'her save deleted: no welcome back, and she is not at her place (' + (await info(cf)).scr + ')');

    /* a staff Start again on Lesson 8 starts her clean */
    await seed(page, true);
    await page.evaluate(([email, cls]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), kk = cls + ':' + email; db.pupils[kk].L['8'] = [2, 10, '', '1', '222|1', 200, 10, 0, '', 0, 0]; localStorage.setItem('ks3dt-dev', JSON.stringify(db)); }, [EMAIL, CLASS]);
    const sp = await b.newPage(); await sp.setViewport({ width: 1366, height: 900 });
    await sp.goto(BASE + '/ks3-dt/platform/index.html?class=' + CLASS, { waitUntil: 'domcontentloaded' }); await sleep(2000);
    await sp.evaluate(() => Staff.open()); await sleep(800);
    await sp.type('input[placeholder=Passcode]', 'demo'); await sp.click('[data-action=gate-go]'); await sleep(1500);
    await sp.evaluate(() => { const c = Array.from(document.querySelectorAll('[data-action=select-class]')).find(e => e.getAttribute('data-class') === 'Demo-9A'); if (c) c.click(); }); await sleep(1500);
    await sp.evaluate(() => { const t = Array.from(document.querySelectorAll('[data-action=switch-tab]')).find(e => /Lessons/.test(e.textContent)); if (t) t.click(); }); await sleep(1500);
    const hasReset = await sp.evaluate(() => { const r = document.querySelector('[data-action=reset-lesson][data-num="8"]'); if (r) r.click(); return !!r; }); await sp.waitForSelector("[data-action=reset-whole]", { timeout: 15000 }); await sp.click("[data-action=reset-whole]"); await sleep(600);
    must(hasReset, 'the staff Lessons tab has Start again for Lesson 8');
    await sp.evaluate(() => { const ok = Array.from(document.querySelectorAll('button')).find(e => /Start it again/.test(e.textContent) && e.offsetParent); if (ok) ok.click(); }); await sleep(2500);
    await sp.close();
    must(!(await recOf(page)), 'after Start again her Lesson 8 record is gone');
    await openTile(page); const rf = await frameOf(page);
    must(await chunkNow(page) === 'hour-first' && (await info(rf)).scr === 'hook' && await rf.evaluate(() => App.veil()) !== 'welcome', 'she starts clean: the order sheet, no welcome back');
  } catch (e) { must(false, 'the walk stopped: ' + e.message.split('\n')[0]); }
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ').slice(0, 300) : ''));
  await b.close();
  console.log(FAILS.length ? 'j2l8-save: FAILED (' + FAILS.length + ' of ' + checks + ')\n  ' + FAILS.join('\n  ') : 'j2l8-save: ALL ' + checks + ' CHECKS PASS');
  process.exit(FAILS.length ? 1 : 0);
})();
