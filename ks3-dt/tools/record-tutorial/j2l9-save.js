#!/usr/bin/env node
/* J2 L9 QUERY QUEST · gate: the lesson ON THE PLATFORM (served, with its dev server, real time: no fast flag). SPEC §9 test 7.
 *   - Lesson 9's card opens on the hand race: she clicks tickets one at a time, one query finds them all, then "What today is about", then the platform's Do-Now, then Megaphone with no Welcome back box
 *   - in Megaphone a wrong query marks the field and moves Cormac on; the crackle hides a word of the order while the round runs and gives it back when the round ends
 *   - the frame is the size every page gate assumes, at four screen sizes, and the first screen fits it
 *   - a reload in the middle of Fill the tent, and another at the end of the core, keep her place, her scores, her Shush cards and her discs (the platform's save alone: the page's own copy is wiped)
 *   - two extras are played, one to its end for a disc; Go to the end questions works from inside the other
 *   - Finish files the end questions ONCE (submitExit called once, five answers); a second Finish files nothing
 *   - reopened after it is finished (review), going to the end files nothing and saves nothing
 *   - a staff "Start again" on Lesson 9 starts her clean: no record, no welcome back, at the hand race
 *   - Stuck? Show me opens with steps in the four games
 *   - every LANDMARKS['j2-9'] (sit-wrongpath.js) is stood on; the shape equals EXPECT['j2-9'] (sit-review.js)
 * CONTROL: with her draft and the page's copy deleted (no reset), the reopened lesson must NOT keep her place.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/record-tutorial/j2l9-save.js [--base http://localhost:8162]   (about 6 minutes: the games are played on their real clocks) */
'use strict';
const puppeteer = require('puppeteer');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', process.env.KS3DT_SERVER || 'http://localhost:8162'), CLASS = 'Demo-9A', EMAIL = 'aoife.mcgrath@demo';
const URL = BASE + '/ks3-dt/platform/index.html?class=' + CLASS + '&as=aoife';
const LIBBAR = +(/const BAR = \+argOf\('--bar', (\d+)\)/.exec(fs.readFileSync(path.join(__dirname, 'j3l7see-lib.js'), 'utf8')) || [])[1];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let checks = 0; const FAILS = [];
const must = (ok, what) => { checks++; console.log((ok ? '  PASS ' : '  FAIL ') + what); if (!ok) FAILS.push(what); return ok; };
const control = (failed, what) => { checks++; console.log((failed ? '  PASS CONTROL (it failed, as it must): ' : '  FAIL CONTROL DID NOT FAIL: ') + what); if (!failed) FAILS.push('control: ' + what); };

async function seed(page, keepL9) {
  await page.evaluate(([email, cls, keep]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000), kk = cls + ':' + email;
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9']) db.locks[cls][n] = { u: now, on: 1 };
    db.pupils = db.pupils || {};
    const rec = db.pupils[kk] || { n: 'Aoife McGrath', cn: '', j: 2, xp: 0, g: '' }; rec.L = rec.L || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8']) if (!rec.L[n] || Number(rec.L[n][0]) !== 2) rec.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + Number(n), 10, 0, '', 0, 0];
    if (!keep) delete rec.L['9'];
    db.pupils[kk] = rec;
    const up = (db.userProps || {})[email];
    if (up && up.draft && !keep) Object.keys(up.draft).forEach(k => { if (/:9:/.test(k)) delete up.draft[k]; });
    localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  }, [EMAIL, CLASS, !!keepL9]);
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
  const tile = await page.evaluate(() => { const t = Array.from(document.querySelectorAll('.tile')).find(e => /Query Quest/i.test(e.textContent)); if (t) t.click(); return !!t; });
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
  for (const t0 = Date.now(); Date.now() - t0 < 300000;) {
    const i = await info(fr); if (await stop(i)) return true;
    await look(page);
    if (i.chip >= 1 && i.chip <= 4 && !helped[i.chip] && !i.helpOpen && /^(mega|dry|tent|lan)$/.test(i.scr)) {
      await fr.evaluate(() => App.help(true)); await sleep(250);
      const h = await fr.evaluate(() => ({ open: App.info().helpOpen, n: document.querySelectorAll('#help li').length, spot: !!document.querySelector('.spot') }));
      helped[i.chip] = h.open && h.n >= 1 ? 'open, ' + h.n + ' step(s)' + (h.spot ? ', ring on the control' : '') : 'NOT OPEN';
      await look(page); await fr.evaluate(() => App.help(false)); await sleep(150); continue;
    }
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
const LANDMARKS = (table('sit-wrongpath.js', /const\s+LANDMARKS\s*=/, 'j2-9') || []).slice(), EXPECT = table('sit-review.js', /const\s+EXPECT\s*=/, 'j2-9');
const stood = {}, walked = [], helped = {};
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
const away = async page => { await page.goto(BASE + '/ks3-dt/platform/assets/quest/hour/strings.js', { waitUntil: 'domcontentloaded' }); await sleep(800); };
const wipeLocal = page => page.evaluate(() => { const k = Object.keys(localStorage).filter(k => /^j2l9-/.test(k)); k.forEach(x => localStorage.removeItem(x)); return k.length; });
/* Her record without position 5, the minute she was last seen: opening a finished lesson
   moves it, so comparing it failed whenever a minute turned over between the two reads. */
const workOf = a => JSON.stringify((a || []).map((v, i) => i === 5 ? 0 : v));
const recOf = page => page.evaluate(([email, cls]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), r = db.pupils[cls + ':' + email]; return r && r.L && r.L['9'] || null; }, [EMAIL, CLASS]);
const draftOf = page => page.evaluate(email => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), up = (db.userProps || {})[email]; return JSON.stringify(up && up.draft ? Object.keys(up.draft).filter(k => /:9:/.test(k)).map(k => [k, up.draft[k]]) : []); }, EMAIL);
const spy = page => page.evaluate(() => { window.__subs = []; const o = App.submitExit; App.submitExit = function (a) { window.__subs.push(JSON.parse(JSON.stringify(a))); return o.apply(this, arguments); }; });
async function toEnd(fr) { for (let k = 0; k < 80 && (await info(fr)).scr !== 'e-done'; k++) { const s = await fr.evaluate(() => App.auto()); for (const x of s) await fr.evaluate(sel => { const e = document.querySelector(sel); if (e && !e.disabled) e.click(); }, typeof x === 'string' ? x : x.type || x.slide); await sleep(120); } return (await info(fr)).scr; }

(async () => {
  const b = await puppeteer.launch({ headless: 'shell' }), page = await b.newPage(); await page.setViewport({ width: 1366, height: 768 });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  try {
    await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000); await seed(page); await wipeLocal(page);
    const xpStart = await page.evaluate(() => App.state.xp);
    must(await openTile(page), 'Lesson 9 is on her lesson screen as Query Quest');
    must(await chunkNow(page) === 'hour-first', 'it opens on the hour page, before the Do-Now');
    let fr = await frameOf(page); await look(page);
    const words = () => fr.evaluate(() => document.getElementById('stage').textContent), hook = async () => (await st(fr)).hk;
    must((await info(fr)).scr === 'hook' && !!(await fr.$('#qq-field')) && !!(await fr.$('[data-act="start"]')), 'the first screen is the hand race: the field of tickets and Start');
    /* the race by hand: she reads the tickets one at a time, at a pupil's pace, right ones and wrong ones */
    await act(page, fr, '[data-act="start"]'); await sleep(200);
    must((await hook()).ph === 'play', 'Start: the clock runs'); await look(page);
    const TK = await fr.evaluate(() => Array.from(document.querySelectorAll('#qq-field [data-act="hit"]')).map(e => '#' + e.id));
    for (let k = 0; k < TK.length && (await hook()).ph === 'play'; k++) { try { await act(page, fr, TK[k]); } catch (e) { /* the clock ended */ } await sleep(700); }
    for (let k = 0; k < 60 && (await hook()).ph === 'play'; k++) await sleep(500);
    const h0 = await hook(), line = await fr.evaluate(() => document.querySelector('#stage .qq-ok, #stage .qq-no').textContent);
    must(h0.ph === 'res' && h0.got.length > 0 && h0.t > 5, 'the race ends on its own clock: she found ' + h0.got.length + ' by hand ("' + line + '")'); await look(page);
    must(!!(await fr.$('[data-act="again"]')) && (await fr.$$('[data-act="guess"]')).length >= 3, 'she can race again, or say how many the query will find');
    await act(page, fr, '[data-act="guess"]'); await sleep(500);
    const lit = await fr.evaluate(() => document.querySelectorAll('#qq-field .lit').length);
    must((await hook()).ph === 'run' && lit > h0.got.length, 'one query lights every ticket for the day at once (' + lit + ', she found ' + h0.got.length + ' by hand)'); await look(page);
    await act(page, fr, '[data-act="next"]'); await sleep(500);
    must((await info(fr)).scr === 'about' && /What today is about/i.test(await words()), 'then "What today is about"'); await look(page);
    await act(page, fr, '[data-act="next"]'); await sleep(1800);
    must(await chunkNow(page) === '_recap', 'the button leads to the platform\'s Do-Now');
    must(await doNow(page) === 'hour', 'after the Do-Now the hour is one step, in its frame');
    fr = await frameOf(page);
    must((await info(fr)).scr === 'mega' && !(await fr.evaluate(() => App.veil())), 'the hour opens at Megaphone, with no Welcome back box');
    must(!(await page.evaluate(VISIBLE, '#chunk-host .rescue-loading')), 'no loading line is left on screen once the page is in');
    for (const [W, H] of [[1280, 800], [1366, 768], [1440, 900], [1024, 768]]) {
      await page.setViewport({ width: W, height: H }); await sleep(400);
      const r = await (await page.$('#chunk-host iframe.see-frame')).boundingBox(), inner = await fr.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollHeight, document.documentElement.scrollWidth]);
      must(Math.round(r.y) === LIBBAR && Math.round(r.height) === H - LIBBAR && inner[0] === W, W + 'x' + H + ': the frame starts ' + Math.round(r.y) + ' px down and is ' + inner[0] + 'x' + inner[1] + ' (the page gates assume ' + LIBBAR + ' px)');
      must(inner[2] <= inner[1] && inner[3] <= inner[0], W + 'x' + H + ': the first screen fits its frame with no scroll');
    }
    await page.setViewport({ width: 1366, height: 768 }); await sleep(400);
    await look(page); await fr.evaluate(() => App.help(true)); await sleep(200); await look(page); await fr.evaluate(() => App.help(false));

    /* Megaphone: a wrong query, then the crackle */
    const mg = async () => (await st(fr)).mg, click = async q => { await act(page, fr, q); await sleep(160); }, B = a => '[data-act="b"][data-arg="' + a + '"]';
    await click('[data-act="start"]'); const g0 = await mg(); must(g0.ph === 'play' && g0.i === 0, 'Megaphone starts on its first order');
    const ans = await fr.evaluate(() => App.auto()[0]), field = /f:camp/.test(ans) ? 'f:day' : 'f:camp';
    await click(B(field)); await click(B('op:='));
    const vals = await fr.$$eval('[data-act="b"]', es => es.filter(e => !e.disabled && /^v:/.test(e.getAttribute('data-arg') || '')).map(e => e.getAttribute('data-arg')));
    if (vals[0]) await click(B(vals[0]));
    const t1 = (await mg()).t; await click('[data-act="run"]'); const g1 = await mg();
    must(!!g1.fb && g1.ph === 'play' && g1.t - t1 >= 3.5, 'a wrong query (' + field + ' ' + vals[0] + '): the lesson says what it found, and Cormac moves on (' + (g1.t - t1).toFixed(1) + ' s)'); await look(page);
    must((await fr.$$eval('#qq-field .extra, #qq-field .miss', e => e.length)) > 0, 'the wrong tickets and the missed tickets are marked on the field');
    must(await drive(page, fr, async i => i.scr === 'mega' && await fr.evaluate(() => App.st().mg.ph === 'play' && !!document.querySelector('.qq-kz'))), 'the crackle comes over the megaphone'); await look(page);
    const kz = await fr.evaluate(() => document.querySelector('.qq-order').textContent), kzAt = (await mg()).i;
    must(/KZ+T/i.test(kz), 'order ' + (kzAt + 1) + ' has a word lost: "' + kz + '"');
    must(await drive(page, fr, async () => /lit|lost/.test((await mg()).ph)), 'she works the lost word out');
    const full = await fr.evaluate(() => document.querySelector('.qq-order').textContent); must(!/KZ+T/i.test(full) && full.length > 8, 'when the round ends the whole order is given back: "' + full + '"');

    /* a reload on the platform's save alone; what she had must come back the same */
    const KEEP = s => JSON.stringify({ scr: s.scr, res: s.res, sh: s.sh, hk: [s.hk.play, s.hk.best, s.hk.guess], mg: [s.mg.sc, s.mg.best], dr: [s.dr.pts, s.dr.best], tn: [s.tn.ph, s.tn.round, s.tn.w, s.tn.log, s.tn.best], ln: [s.ln.log, s.ln.best], x: Object.keys(s.x || {}).map(k => [k, s.x[k].best, s.x[k].fin, s.x[k].won]) });
    async function reload(where) {
      await act(page, fr, '#pauseBtn'); await sleep(400); must(!!(await fr.evaluate(() => App.veil())), where + ': Pause stops the lesson');
      const mid = await st(fr); await fr.evaluate(() => App.flush()); await sleep(2500); await away(page);
      must(await wipeLocal(page) > 0, where + ': the page\'s own copy on this computer is wiped first (another computer)');
      await openTile(page); await doNow(page); if (await chunkNow(page) === 'hour-first') { await sleep(1500); await doNow(page); }
      must(await chunkNow(page) === 'hour', where + ': reopened, she goes straight to the hour (no hand race, no second Do-Now)');
      fr = await frameOf(page);
      must(await fr.evaluate(() => App.veil()) === 'welcome', where + ': the lesson says welcome back from the platform\'s save alone'); await look(page);
      const back = await st(fr);
      must(KEEP(back) === KEEP(mid), where + ': her place (' + back.scr + '), her Shush cards, her scores ' + JSON.stringify(back.res) + ' and her games are the same');
      await act(page, fr, '#veilBtn'); await sleep(300); must((await info(fr)).scr === mid.scr, where + ': she carries on at ' + mid.scr);
      return back;
    }
    const mustReach = async (what, stop) => must(await drive(page, fr, stop), what);
    await mustReach('the robot pupil wins Megaphone and Stay dry, and is past the first game of Fill the tent', async i => i.scr === 'tent' && await fr.evaluate(() => { const g = App.st().tn; return g.ph !== 'ready' && g.ph !== 'end' && g.round >= 1; }));
    const t = await reload('mid-game'); must(t.tn.round >= 1 && t.res.dry != null && !!t.sh[0], 'mid-game: tent game ' + (t.tn.round + 1) + ' (' + t.tn.w.join(' to ') + ') kept, and her Megaphone and Stay dry results kept');
    must(await drive(page, fr, i => i.scr === 'x-menu'), 'the robot pupil finishes the four games and reaches More to try'); await look(page);
    const tiles = await fr.evaluate(() => Array.from(document.querySelectorAll('#stage .tile[data-arg]')).map(e => e.getAttribute('data-arg')));
    must(tiles.length === 12, 'twelve extras are on the menu (' + tiles.length + ')');
    const discs = () => fr.evaluate(() => +(/(\d+) of/.exec((document.querySelector('.qq-wonbox') || {}).textContent || '') || [])[1]);
    must(await discs() === 0, 'no discs yet');
    const play = async (id, n) => {
      await act(page, fr, '.tile[data-arg="' + id + '"]'); await sleep(300); await look(page); const seen = {};
      for (let k = 0; k < n; k++) { const i = await info(fr); if (i.scr !== 'x-' + id) break; seen[i.state] = 1; if (/^end/.test(i.state)) break; for (const s of await fr.evaluate(() => App.auto())) { try { await act(page, fr, s); } catch (e) { /* redrawn */ } } await sleep(150); }
      return Object.keys(seen);
    };
    const n1 = await play('gate', 400); must(n1.some(x => /^end/.test(x)), 'the extra "gate" is played to its end (' + n1.length + ' different moments)');
    must(await fr.evaluate(() => !document.getElementById('endBtn').hidden), 'Go to the end questions is there inside an extra');
    await act(page, fr, '[data-act="back"]'); await sleep(300);
    must((await info(fr)).scr === 'x-menu' && await discs() >= 1, 'Back to the list: ' + await discs() + ' disc(s) won'); await look(page);
    const dn = await discs(), a = await reload('end of the core'); must(await discs() === dn && a.res.lan != null && a.sh.every(Boolean), 'end of the core: ' + dn + ' disc(s), the lantern score and all three Shush cards are kept');
    const n2 = await play('snap', 3); must(n2.length >= 1 && (await info(fr)).scr === 'x-snap', 'the extra "snap" opens and plays, and she is still inside it');
    await spy(page);
    await act(page, fr, '#endBtn'); await sleep(200);
    must((await info(fr)).scr === 'e-q', 'Go to the end questions, from inside an extra, opens the five questions');
    must(await toEnd(fr) === 'e-done', 'five questions, how did it go, Finish: the finished screen (all five right)'); await look(page);
    let rec = null; for (let k = 0; k < 40; k++) { rec = await recOf(page); if (rec && Number(rec[0]) === 2) break; await sleep(300); }
    const subs = await page.evaluate(() => window.__subs);
    must(subs.length === 1 && subs[0].answers.length === 5 && subs[0].answers.every(n => n >= 0 && n <= 3), 'Finish files the end questions once, with five answers (' + JSON.stringify(subs.map(s => s.answers)) + ', felt ' + (subs[0] && subs[0].selfEval.conf) + ', ' + (subs[0] && subs[0].selfEval.diff) + ')');
    must(rec && Number(rec[0]) === 2, 'Lesson 9 is recorded as finished');
    must(!!(await page.$('#chunk-host iframe.see-frame')) && await chunkNow(page) === 'hour', 'the page stays open after Finish');
    await act(page, fr, '[data-act="more"]'); await sleep(200); must((await info(fr)).scr === 'x-menu', 'from the finished screen she goes back to the extras');
    const rec1 = JSON.stringify(rec); await act(page, fr, '#endBtn'); await sleep(200); await toEnd(fr); await sleep(6500);
    must(JSON.stringify(await recOf(page)) === rec1 && (await page.evaluate(() => window.__subs.length)) === 1, 'going to the end a second time files nothing new');

    for (const c of [1, 2, 3, 4]) must(helped[c] && helped[c] !== 'NOT OPEN', 'Stuck? Show me in part ' + c + ': ' + helped[c]);
    must(LANDMARKS.length > 0 && !!EXPECT, 'LANDMARKS[\'j2-9\'] and EXPECT[\'j2-9\'] are declared');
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
    control((await info(cf)).scr !== 'x-menu' && !Object.keys((await st(cf)).res || {}).length && await cf.evaluate(() => App.veil()) !== 'welcome', 'her save deleted: no welcome back, no scores, and she is not where she left (' + (await info(cf)).scr + ')');

    /* a staff Start again on Lesson 9 starts her clean */
    await seed(page, true);
    await page.evaluate(([email, cls]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), kk = cls + ':' + email; db.pupils[kk].L['9'] = [2, 10, '', '1', '222|1', 200, 10, 0, '', 0, 0]; localStorage.setItem('ks3dt-dev', JSON.stringify(db)); }, [EMAIL, CLASS]);
    const sp = await b.newPage(); await sp.setViewport({ width: 1366, height: 900 });
    await sp.goto(BASE + '/ks3-dt/platform/index.html?class=' + CLASS, { waitUntil: 'domcontentloaded' }); await sleep(2000);
    await sp.evaluate(() => Staff.open()); await sleep(800);
    await sp.type('input[placeholder=Passcode]', 'demo'); await sp.click('[data-action=gate-go]'); await sleep(1500);
    await sp.evaluate(() => { const c = Array.from(document.querySelectorAll('[data-action=select-class]')).find(e => e.getAttribute('data-class') === 'Demo-9A'); if (c) c.click(); }); await sleep(1500);
    await sp.evaluate(() => { const t = Array.from(document.querySelectorAll('[data-action=switch-tab]')).find(e => /Lessons/.test(e.textContent)); if (t) t.click(); }); await sleep(1500);
    const hasReset = await sp.evaluate(() => { const r = document.querySelector('[data-action=reset-lesson][data-num="9"]'); if (r) r.click(); return !!r; }); await sp.waitForSelector("[data-action=reset-whole]", { timeout: 15000 }); await sp.click("[data-action=reset-whole]"); await sleep(600);
    must(hasReset, 'the staff Lessons tab has Start again for Lesson 9');
    await sp.evaluate(() => { const ok = Array.from(document.querySelectorAll('button')).find(e => /Start it again/.test(e.textContent) && e.offsetParent); if (ok) ok.click(); }); await sleep(2500);
    await sp.close();
    must(!(await recOf(page)), 'after Start again her Lesson 9 record is gone');
    await openTile(page); const rf = await frameOf(page);
    must(await chunkNow(page) === 'hour-first' && (await info(rf)).scr === 'hook' && await rf.evaluate(() => App.veil()) !== 'welcome', 'she starts clean: the hand race, no welcome back');
  } catch (e) { must(false, 'the walk stopped: ' + e.message.split('\n')[0]); }
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ').slice(0, 300) : ''));
  await b.close();
  console.log(FAILS.length ? 'j2l9-save: FAILED (' + FAILS.length + ' of ' + checks + ')\n  ' + FAILS.join('\n  ') : 'j2l9-save: ALL ' + checks + ' CHECKS PASS');
  process.exit(FAILS.length ? 1 : 0);
})();
