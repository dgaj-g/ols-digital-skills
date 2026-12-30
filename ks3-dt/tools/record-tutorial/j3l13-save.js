#!/usr/bin/env node
/* J3 L13 FILM TRAILER · gate: the lesson ON THE PLATFORM (served, with its dev server). Real mouse, real clips.
 * One pupil opens the lesson, plays Start and the Do-Now. Then four copies of her, each in its own browser store holding her real save, play different parts of the hour at the same time:
 *   A  her character lost once and then finished, the frame at four screen sizes, a reload in the middle of How late dare you on the platform's save alone, then the Laugh to its end
 *   B  the sneak lost once and then won
 *   D  the last scene and the film show, the finished film sent to the teacher, two extras, a reload, Go to the end questions from inside an extra, Finish filed ONCE, and the shape of what was filed
 *   E  finishes from inside an extra, then review files and saves nothing, the CONTROL, and a staff "Start again" (which takes her film away too)
 * In every game Stuck? Show me is what the bot follows: it must always point or speak.
 * Every LANDMARKS['j3-13'] (sit-wrongpath.js) is stood on; the shape equals EXPECT['j3-13'] (sit-review.js).
 * CONTROL: with her draft and the page's copy deleted (no reset), the reopened lesson must NOT keep her place.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/record-tutorial/j3l13-save.js [--base http://localhost:8171] [--only A,D] [--speed 4] */
'use strict';
const puppeteer = require('puppeteer');
const path = require('path'), fs = require('fs'), D = require('../hour-kit/pearl/drive.js');
const args = process.argv.slice(2), argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', process.env.KS3DT_SERVER || 'http://localhost:8171'), ONLY = argOf('--only', 'A,B,D,E').split(','), CLASS = 'Demo-10A', EMAIL = 'orla.mccann@demo';
const URL = BASE + '/ks3-dt/platform/index.html?class=' + CLASS + '&as=orla&speed=' + argOf('--speed', '4');
const LIBBAR = +(/const BAR = \+argOf\('--bar', (\d+)\)/.exec(fs.readFileSync(path.join(__dirname, 'j3l7see-lib.js'), 'utf8')) || [])[1];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let checks = 0; const FAILS = [];
const must = (ok, what) => { checks++; console.log((ok ? '  PASS ' : '  FAIL ') + what); if (!ok) FAILS.push(what); return ok; };
const control = (failed, what) => { checks++; console.log((failed ? '  PASS CONTROL (it failed, as it must): ' : '  FAIL CONTROL DID NOT FAIL: ') + what); if (!failed) FAILS.push('control: ' + what); };

async function seed(page, keep13) {
  await page.evaluate(([email, cls, keep]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000), kk = cls + ':' + email;
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13']) db.locks[cls][n] = { u: now, on: 1 };
    db.pupils = db.pupils || {};
    const rec = db.pupils[kk] || { n: 'Orla McCann', cn: '', j: 3, xp: 0, g: '' }; rec.L = rec.L || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11']) if (!rec.L[n] || Number(rec.L[n][0]) !== 2) rec.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + Number(n), 10, 0, '', 0, 0];
    if (!keep) delete rec.L['13'];
    db.pupils[kk] = rec;
    const up = (db.userProps || {})[email];
    if (up && up.draft && !keep) Object.keys(up.draft).forEach(k => { if (/:13:/.test(k)) delete up.draft[k]; });
    localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  }, [EMAIL, CLASS, !!keep13]);
}
const chunkNow = page => page.evaluate(() => { const s = App.state; return s.chunks && s.chunks[s.chunkIdx] ? s.chunks[s.chunkIdx].id : null; });
/* the lesson page's frame. The game is a page inside it: (await D.game(fr)). */
async function frameOf(page) {
  const h = await page.waitForSelector('#chunk-host iframe.see-frame', { timeout: 60000 }), fr = await h.contentFrame();
  await fr.waitForFunction(() => window.App && App.info && window.Host && window.st && st.scr, { timeout: 60000 });
  return fr;
}
async function openTile(page) {
  await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2200);
  await page.evaluate(() => { const b = document.querySelector('.intro-skip'); if (b) b.click(); }); await sleep(600);
  const tile = await page.evaluate(() => { const t = Array.from(document.querySelectorAll('.tile')).find(e => /Film Trailer/i.test(e.textContent)); if (t) t.click(); return !!t; });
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
const info = fr => fr.evaluate(() => App.info()), st = fr => fr.evaluate(() => JSON.parse(JSON.stringify(App.st()))), scrOf = fr => fr.evaluate(() => App.st().scr);
async function press(page, fr, sel) { const e = await fr.$(sel); if (!e) return false; await e.click(); return true; }
function table(file, re, key) {
  const src = fs.readFileSync(path.join(__dirname, file), 'utf8'), at = src.search(re); if (at < 0) return null;
  const k = src.indexOf("'" + key + "':", at); if (k < 0) return null;
  let i = src.indexOf(':', k) + 1; while (/\s/.test(src[i])) i++;
  const open = src[i], close = open === '[' ? ']' : '}'; let d = 0, j = i;
  for (; j < src.length; j++) { if (src[j] === open) d++; else if (src[j] === close && --d === 0) break; }
  return (new Function('return ' + src.slice(i, j + 1)))();
}
const LANDMARKS = (table('sit-wrongpath.js', /const\s+LANDMARKS\s*=/, 'j3-13') || []).slice(), EXPECT = table('sit-review.js', /const\s+EXPECT\s*=/, 'j3-13');
const stood = {}, walked = [];
const VISIBLE = sel => { for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0) return true; } return false; };
async function look(page) {
  const ck = await chunkNow(page).catch(() => null); if (!ck) return; if (walked.indexOf(ck) === -1) walked.push(ck);
  const h = await page.$('#chunk-host iframe.see-frame').catch(() => null), fr = h ? await h.contentFrame() : null, gf = fr && await D.game(fr);
  for (const [label, sel, at] of LANDMARKS) {
    if (at !== ck || stood[label]) continue;
    for (const f of [page, fr, gf]) if (f && !stood[label] && await f.evaluate(VISIBLE, sel).catch(() => false)) stood[label] = true;
  }
}
const away = async page => { await page.goto(BASE + '/ks3-dt/platform/assets/pearl/hour/strings.js', { waitUntil: 'domcontentloaded' }); await sleep(800); };
const wipeLocal = page => page.evaluate(() => { const k = Object.keys(localStorage).filter(k => /^j3l13-/.test(k)); k.forEach(x => localStorage.removeItem(x)); return k.length; });
/* Her record without position 5, the minute she was last seen: any save or reopening after
   Finish moves it, so comparing it failed whenever a minute turned over between the two reads. */
const workOf = a => JSON.stringify((a || []).map((v, i) => i === 5 ? 0 : v));
const recOf = page => page.evaluate(([email, cls]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), r = db.pupils[cls + ':' + email]; return r && r.L && r.L['13'] || null; }, [EMAIL, CLASS]);
const draftOf = page => page.evaluate(email => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), up = (db.userProps || {})[email]; return JSON.stringify(up && up.draft ? Object.keys(up.draft).filter(k => /:13:/.test(k)).map(k => [k, up.draft[k]]) : []); }, EMAIL);
const spy = page => page.evaluate(() => { window.__subs = []; const o = App.submitExit; App.submitExit = function (a) { window.__subs.push(JSON.parse(JSON.stringify(a))); return o.apply(this, arguments); }; });
/* play the part she is on; every look at the help is kept, and every new job line is a chance to stand on a landmark */
const helps = {};
async function play(page, o) {
  o = o || {}; const fr = await frameOf(page), part = await scrOf(fr), H = helps[part] = helps[part] || { n: 0, mute: [] }; let t = 0;
  const r = await D.part(page, fr, { mode: o.lose ? 'lose' : 'help', cap: 600000, until: async (gf, hf, p) => { if (Date.now() - t > 900) { t = Date.now(); await look(page); } return o.until ? await o.until(gf, hf, p) : false; } });
  H.n += r.helps || 0; (r.lines || []).filter(l => /^no ring|STUCK/.test(l)).forEach(l => H.mute.push(l)); lostIn[part] = (lostIn[part] || 0) + (r.lost || 0);
  return r.stuck ? 'stuck on ' + r.scr + ' (' + (r.lines || []).slice(-2) + ')' : r.scr;
}
const lostIn = {};
const filmOf = page => page.evaluate(email => { const t = localStorage.getItem('ks3dt-dev'), out = []; (function w(o, p) { if (o && typeof o === 'object') Object.keys(o).forEach(k => { if (/films:Demo-10A:j3-13/.test(p + k) && JSON.stringify(o[k]).indexOf(email) >= 0) out.push(JSON.stringify(o[k])); else w(o[k], p + k + '/'); }); })(JSON.parse(t), ''); return out.join(''); }, EMAIL);
async function toEnd(page, fr) { for (let k = 0; k < 80 && (await info(fr)).scr !== 'e-done'; k++) { const s = await fr.evaluate(() => App.auto()); for (const x of s) await fr.evaluate(sel => { const e = document.querySelector(sel); if (e && !e.disabled) e.click(); }, typeof x === 'string' ? x : x.type || x.slide); if (k === 1) await look(page); await sleep(120); } return (await info(fr)).scr; }
/* her place, what she made and her best scores must come back the same */
const KEEP = s => JSON.stringify([s.scr, s.g, s.x]);
async function reload(page, where) {
  let fr = await frameOf(page); await press(page, fr, '#pauseBtn'); await sleep(400); must(!!(await fr.evaluate(() => App.veil())), where + ': Pause stops the lesson');
  const mid = await st(fr); await fr.evaluate(() => App.flush()); await sleep(2500); await away(page);
  must(await wipeLocal(page) > 0, where + ': the page\'s own copy on this computer is wiped first (another computer)');
  await openTile(page); await doNow(page); if (await chunkNow(page) === 'hour-first') { await sleep(1500); await doNow(page); }
  must(await chunkNow(page) === 'hour', where + ': reopened, she goes straight to the hour (no Start, no second Do-Now)');
  fr = await frameOf(page);
  must(await fr.evaluate(() => App.veil()) === 'welcome', where + ': the lesson says welcome back from the platform\'s save alone'); await look(page);
  const back = await st(fr); must(KEEP(back) === KEEP(mid), where + ': her place (' + back.scr + '), her films (' + JSON.stringify(back.g).length + ' characters) and her scores ' + JSON.stringify(back.x) + ' are the same');
  must(JSON.stringify(back).length < 6000, where + ': her save is ' + JSON.stringify(back).length + ' characters (the platform takes 6,000)');
  await press(page, fr, '#veilBtn'); await sleep(500); must(await scrOf(fr) === mid.scr, where + ': she carries on at ' + mid.scr);
}
const SIZE = page => page.setViewport({ width: 1366, height: 768 });

const TRACE = args.includes('--trace');
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: D.ARGS }), errs = [];
  /* each copy of her has its own store, as another computer would */
  async function desk() { const c = await b.createBrowserContext(), p = await c.newPage(); await SIZE(p); p.on('pageerror', e => errs.push(String(e))); p.ctx = c; return p; }
  const LEG = {}, page = await desk(); let xpStart = 0, SAVED = '';
  try {
    await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000); await seed(page); await wipeLocal(page);
    xpStart = await page.evaluate(() => App.state.xp);
    must(await openTile(page), 'Lesson 13 is on her lesson screen as Film Trailer');
    must(await chunkNow(page) === 'hour-first', 'it opens on the hour page, before the Do-Now');
    const fr = await frameOf(page); await look(page);
    must(await scrOf(fr) === 'start' && !(await fr.evaluate(() => App.veil())), 'the first screen is the popcorn queue, with no Welcome back box');
    for (let k = 0; k < 60 && !(await D.game(fr)); k++) await sleep(250);
    must(!!(await D.game(fr)), 'the queue is drawn'); await look(page);
    must(await play(page) === 'gone', 'the queue is fed, what today is about is read, and Start ends'); await sleep(1200);
    must(await chunkNow(page) === '_recap', 'then comes the platform\'s Do-Now');
    must(await doNow(page) === 'hour', 'after the Do-Now the hour is one step, in its frame');
    const f2 = await frameOf(page);
    must(await scrOf(f2) === 'street' && !(await f2.evaluate(() => App.veil())), 'the hour opens at Fill the street, with no Welcome back box');
    { const g = await D.game(f2); for (let k = 0; k < 30 && !(stood['the help, open, with its ring on the thing to click'] && stood['the help, open, with its words']); k++) { if (k % 6 === 0) await g.evaluate(() => document.getElementById('help').click()); await sleep(350); await look(page); } }
    must(!(await page.evaluate(VISIBLE, '#chunk-host .rescue-loading')), 'no loading line is left on screen once the page is in');
    await f2.evaluate(() => App.flush()); await sleep(2500); SAVED = await page.evaluate(() => localStorage.getItem('ks3dt-dev'));
  } catch (e) { must(false, 'the opening stopped: ' + e.message.split('\n')[0]); }
  /* another copy of her, opened from her real save and put at a later part */
  async function copy(at) {
    const p = await desk(); await away(p); await p.evaluate(s => localStorage.setItem('ks3dt-dev', s), SAVED); await openTile(p); await doNow(p);
    if (await chunkNow(p) !== 'hour') throw new Error('a copy of her did not open at the hour'); const fr = await frameOf(p);
    if (await fr.evaluate(() => App.veil())) { await press(p, fr, '#veilBtn'); await sleep(300); }
    await fr.evaluate(k => { st.scr = k; Shell.save(); Shell.render(); }, at); await sleep(400); return p;
  }
  LEG.A = async () => {
    let fr = await frameOf(page);
    for (const [W, H] of [[1280, 800], [1366, 768], [1440, 900], [1024, 768]]) {
      await page.setViewport({ width: W, height: H }); await sleep(400);
      const r = await (await page.$('#chunk-host iframe.see-frame')).boundingBox(), inner = await fr.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollHeight, document.documentElement.scrollWidth]);
      must(Math.round(r.y) === LIBBAR && Math.round(r.height) === H - LIBBAR && inner[0] === W, W + 'x' + H + ': the frame starts ' + Math.round(r.y) + ' px down and is ' + inner[0] + 'x' + inner[1] + ' (the page gates assume ' + LIBBAR + ' px)');
      const g = await (await D.game(fr)).evaluate(() => { const c = document.getElementById('c').getBoundingClientRect(), h = document.getElementById('help').getBoundingClientRect(); return [c.left, c.top, c.right, c.bottom, h.bottom, innerWidth, innerHeight].map(Math.round); });
      must(inner[2] <= inner[1] && inner[3] <= inner[0] && g[0] >= 0 && g[1] >= 0 && g[2] <= g[5] && g[3] <= g[6] && g[4] <= g[6], W + 'x' + H + ': the game fits its frame with no scroll (' + g + ')');
    }
    await SIZE(page); await sleep(400);
    must(await play(page, { lose: true }) === 'chop' && lostIn.street > 0, 'Fill the street: a pupil who does nothing loses, tries again and finishes (lost ' + lostIn.street + ')');
    must(await play(page) === 'dare', 'the slicing is played to its end');
    let n = 0; await play(page, { until: () => ++n > 25 }); must(await scrOf(await frameOf(page)) === 'dare', 'How late dare you has begun');
    await reload(page, 'in the middle of How late dare you');
    must(await play(page) === 'scary', 'after the reload the part is played to its end and leads to Scare Big Dez');
  };
  LEG.B = async () => { const p = await copy('poster'), r = await play(p, { lose: true }); must(r === 'duel' && lostIn.poster > 0, 'the poster: lost ' + lostIn.poster + ', tried again, then on to the next part (' + r + ')'); await p.ctx.close(); };
  LEG.D = async () => {
    const p = await copy('trailer'); must(await play(p) === 'x-menu', 'the trailer and opening night are played to the end and lead to More to try'); await look(p);
    let film = ''; for (let k = 0; k < 30 && !film; k++) { film = await filmOf(p); await sleep(400); } must(film.length > 40, 'her finished film reached the teacher\'s list (' + film.length + ' characters)');
    let fr = await frameOf(p); const open = async id => { await press(p, fr, 'button[data-arg="' + id + '"]'); for (let k = 0; k < 120 && await scrOf(fr) === 'x-menu'; k++) await sleep(500); await sleep(900); await look(p); };
    const cards = await fr.evaluate(() => [...document.querySelectorAll('#stage .xs button')].map(e => e.innerText.replace(/\s+/g, ' ')));
    must(cards.length === 5 && cards.every(c => /Not played yet/.test(c)), 'five extras are on the menu, none played yet (' + cards.length + ')');
    await open('dare'); must(await fr.evaluate(() => { const e = document.getElementById('endBtn'); return !e.hidden && e.offsetWidth > 0; }), 'Go to the end questions is there inside an extra');
    must(await play(p) === 'x-menu' && (await st(fr)).x['dare'] != null, 'the extra "dare" is played to its end (score ' + (await st(fr)).x['dare'] + ')');
    await open('duel'); must(await play(p) === 'x-menu' && (await st(fr)).x['duel'] != null, 'the extra "duel" is played to its end (score ' + (await st(fr)).x['duel'] + ')');
    await reload(p, 'after two extras'); fr = await frameOf(p);
    await open('beat'); must(await scrOf(fr) === 'x-beat', 'a third extra opens, and she is still inside it'); await sleep(1500);
    await spy(p); await press(p, fr, '#endBtn'); await sleep(300);
    must(await scrOf(fr) === 'e-q', 'Go to the end questions, from inside an extra, opens the five questions');
    must(await fr.evaluate(() => { const g = document.getElementById('game'); return !document.body.classList.contains('gaming') && (getComputedStyle(g).display === 'none' || getComputedStyle(g).visibility === 'hidden' || !g.offsetWidth); }), 'the game is put away: nothing covers the questions');
    must(await toEnd(p, fr) === 'e-done', 'five questions, how did it go, Finish: the finished screen'); await look(p);
    let rec = null; for (let k = 0; k < 40; k++) { rec = await recOf(p); if (rec && Number(rec[0]) === 2) break; await sleep(300); }
    const subs = await p.evaluate(() => window.__subs);
    must(subs.length === 1 && subs[0].answers.length === 5 && subs[0].answers.every(n => n >= 0 && n <= 3), 'Finish files the end questions once, with five answers (' + JSON.stringify(subs.map(s => s.answers)) + ', felt ' + (subs[0] && subs[0].selfEval.conf) + ', ' + (subs[0] && subs[0].selfEval.diff) + ')');
    must(rec && Number(rec[0]) === 2, 'Lesson 13 is recorded as finished');
    must(!!(await p.$('#chunk-host iframe.see-frame')) && await chunkNow(p) === 'hour', 'the page stays open after Finish');
    await press(p, fr, '[data-act="more"]'); await sleep(300); must(await scrOf(fr) === 'x-menu', 'from the finished screen she goes back to the extras');
    const rec1 = workOf(rec); await press(p, fr, '#endBtn'); await sleep(200); await toEnd(p, fr); await sleep(6500);
    must(workOf(await recOf(p)) === rec1 && (await p.evaluate(() => window.__subs.length)) === 1, 'going to the end a second time files nothing new');
    LEG.shape = { xp: (await p.evaluate(() => App.state.xp)) - xpStart, chunks: walked.length, marks: rec ? Number(rec[1]) || 0 : 0, badges: rec ? (JSON.stringify(rec).match(/bj3-b\d+=1/g) || []).length : 0 };
    console.log('  SHAPE ' + JSON.stringify(LEG.shape) + '  walked ' + walked.join(' ') + '  record ' + JSON.stringify(rec).slice(0, 160));

    await p.ctx.close();
  };
  LEG.E = async () => {
    const p = await copy('x-menu'); let fr = await frameOf(p); await press(p, fr, 'button[data-arg="dare"]'); await sleep(900); await press(p, fr, '#endBtn'); await sleep(300); await toEnd(p, fr);
    let rec = null; for (let k = 0; k < 40 && !(rec && Number(rec[0]) === 2); k++) { rec = await recOf(p); await sleep(300); }
    must(rec && Number(rec[0]) === 2, 'a copy of her finishes Lesson 13 from inside an extra');

    /* review: reopened when finished, nothing is filed and nothing is saved */
    await fr.evaluate(() => App.flush()); await sleep(4000);
    const d0 = await draftOf(p), r0 = workOf(await recOf(p));
    await openTile(p); await doNow(p);
    must(await p.evaluate(() => !!App.state.review), 'reopened after Finish, the lesson is in review');
    if (await chunkNow(p) !== 'hour') { await p.evaluate(() => { const s = App.state; s.chunkIdx = s.chunks.findIndex(c => c.id === 'hour'); App.remountChunk(); }); await sleep(1500); }
    fr = await frameOf(p); await spy(p);
    must(await scrOf(fr) === 'e-done', 'in review she is on her finished screen');
    if (await fr.evaluate(() => App.veil())) { await press(p, fr, '#veilBtn'); await sleep(300); }
    await press(p, fr, '[data-act="more"]'); await sleep(300); await press(p, fr, '#endBtn'); await sleep(200); await toEnd(p, fr); await fr.evaluate(() => App.flush()); await sleep(6500);
    must((await p.evaluate(() => window.__subs.length)) === 0, 'in review, Finish files nothing (no end questions sent)');
    must(workOf(await recOf(p)) === r0, 'in review, Finish files nothing (her record unchanged)');
    must(await draftOf(p) === d0, 'in review, nothing she does is saved');

    /* CONTROL: her draft and the page's copy deleted, no reset: the reopened lesson must not keep her place */
    await away(p); await seed(p); await wipeLocal(p); await openTile(p);
    const cf = await frameOf(p);
    control(await scrOf(cf) === 'start' && !Object.keys((await st(cf)).x || {}).length && await cf.evaluate(() => App.veil()) !== 'welcome', 'her save deleted: no welcome back, no scores, and she is not where she left (' + await scrOf(cf) + ')');

    /* a staff Start again on Lesson 13 starts her clean */
    await seed(p, true);
    await p.evaluate(([email, cls]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), kk = cls + ':' + email; db.pupils[kk].L['13'] = [2, 10, '', '1', '222|1', 200, 10, 0, '', 0, 0]; localStorage.setItem('ks3dt-dev', JSON.stringify(db)); }, [EMAIL, CLASS]);
    const sp = await p.ctx.newPage(); await sp.setViewport({ width: 1366, height: 900 });
    await sp.goto(BASE + '/ks3-dt/platform/index.html?class=' + CLASS, { waitUntil: 'domcontentloaded' }); await sleep(2000);
    await sp.evaluate(() => Staff.open()); await sleep(800);
    await sp.type('input[placeholder=Passcode]', 'demo'); await sp.click('[data-action=gate-go]'); await sleep(1500);
    await sp.evaluate(() => { const c = Array.from(document.querySelectorAll('[data-action=select-class]')).find(e => e.getAttribute('data-class') === 'Demo-10A'); if (c) c.click(); }); await sleep(1500);
    await sp.evaluate(() => { const t = Array.from(document.querySelectorAll('[data-action=switch-tab]')).find(e => /Lessons/.test(e.textContent)); if (t) t.click(); }); await sleep(1500);
    const hasReset = await sp.evaluate(() => { const r = document.querySelector('[data-action=reset-lesson][data-num="13"]'); if (r) r.click(); return !!r; }); await sp.waitForSelector("[data-action=reset-whole]", { timeout: 15000 }); await sp.click("[data-action=reset-whole]"); await sleep(600);
    must(hasReset, 'the staff Lessons tab has Start again for Lesson 13');
    await sp.evaluate(() => { const ok = Array.from(document.querySelectorAll('button')).find(e => /Start it again/.test(e.textContent) && e.offsetParent); if (ok) ok.click(); }); await sleep(2500);
    await sp.close();
    must(!(await recOf(p)), 'after Start again her Lesson 13 record is gone');
    await openTile(p); const rf = await frameOf(p);
    must(await chunkNow(p) === 'hour-first' && await scrOf(rf) === 'start' && await rf.evaluate(() => App.veil()) !== 'welcome', 'the pupil starts clean: the popcorn queue, no welcome back');
  };
  if (SAVED) await Promise.all(ONLY.map(k => LEG[k]().catch(e => must(false, 'copy ' + k + ' stopped: ' + e.message.split('\n')[0]))));
  if (ONLY.length === 4) {
    for (const k of ['start', 'street', 'chop', 'dare', 'poster', 'trailer']) must(helps[k] && helps[k].n > 0 && !helps[k].mute.length, 'Stuck? Show me in ' + k + ': opened ' + (helps[k] ? helps[k].n : 0) + ' times, it always points or speaks' + (helps[k] && helps[k].mute.length ? ' (silent at: ' + helps[k].mute.slice(0, 3).join(' | ') + ')' : ''));
    must(LANDMARKS.length > 0 && !!EXPECT, 'LANDMARKS[\'j3-13\'] and EXPECT[\'j3-13\'] are declared');
    for (const [label] of LANDMARKS) must(!!stood[label], 'stood on: ' + label);
    if (EXPECT) for (const k of ['xp', 'chunks', 'marks', 'badges']) must(EXPECT[k] != null && LEG.shape && LEG.shape[k] === EXPECT[k], 'shape ' + k + ' = ' + EXPECT[k] + ' (walked ' + (LEG.shape || {})[k] + ')');
  }
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ').slice(0, 300) : ''));
  await b.close();
  console.log(FAILS.length ? 'j3l13-save: FAILED (' + FAILS.length + ' of ' + checks + ')\n  ' + FAILS.join('\n  ') : 'j3l13-save: ALL ' + checks + ' CHECKS PASS');
  process.exit(FAILS.length ? 1 : 0);
})();
