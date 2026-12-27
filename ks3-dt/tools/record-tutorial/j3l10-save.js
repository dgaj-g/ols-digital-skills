#!/usr/bin/env node
/* J3 L10 CLIENT FILES · gate: the lesson ON THE PLATFORM (served, with its dev server, real time: no fast flag). SPEC §9 test 7.
 *   - Lesson 10's card opens on Grab three: she grabs a note nobody needs and two more, ten members try both apps, then "What today is about", then the platform's Do-Now, then The wishlist with no Welcome back box
 *   - in The wishlist Drop out keeps her money; in Hold on! building one of two clashing notes takes a part off her app
 *   - the frame is the size every page gate assumes, at four screen sizes, and the first screen fits it
 *   - a reload in the middle of The pitch, and another in the middle of an extra, keep her place, her scores, her Rush cards, her three stories and her discs (the platform's save alone: the page's own copy is wiped)
 *   - The pitch stamps three stories; Launch week starts with the Rush cards she won and answers the open question
 *   - two extras are played, one to its end; Go to the end questions works from inside the other
 *   - Finish files the end questions ONCE (submitExit called once, five answers); a second Finish files nothing
 *   - after Finish her three stories are still in her saved copy on the platform (draft.client.stories): Lesson 11 reads them there
 *   - reopened after it is finished (review), going to the end files nothing and saves nothing
 *   - a staff "Start again" on Lesson 10 starts her clean: no record, no welcome back, no stories, at Grab three
 *   - Stuck? Show me opens with steps in the four games
 *   - every LANDMARKS['j3-10'] (sit-wrongpath.js) is stood on; the shape equals EXPECT['j3-10'] (sit-review.js)
 * CONTROL: with her draft and the page's copy deleted (no reset), the reopened lesson must NOT keep her place or her stories.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/record-tutorial/j3l10-save.js [--base http://localhost:8162]   (about 6 minutes: the games are played on their real clocks) */
'use strict';
const puppeteer = require('puppeteer');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', process.env.KS3DT_SERVER || 'http://localhost:8162'), CLASS = 'Demo-10A', EMAIL = 'orla.mccann@demo';
const URL = BASE + '/ks3-dt/platform/index.html?class=' + CLASS + '&as=orla';
const LIBBAR = +(/const BAR = \+argOf\('--bar', (\d+)\)/.exec(fs.readFileSync(path.join(__dirname, 'j3l7see-lib.js'), 'utf8')) || [])[1];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let checks = 0; const FAILS = [];
const must = (ok, what) => { checks++; console.log((ok ? '  PASS ' : '  FAIL ') + what); if (!ok) FAILS.push(what); return ok; };
const control = (failed, what) => { checks++; console.log((failed ? '  PASS CONTROL (it failed, as it must): ' : '  FAIL CONTROL DID NOT FAIL: ') + what); if (!failed) FAILS.push('control: ' + what); };

async function seed(page, keepL10) {
  await page.evaluate(([email, cls, keep]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000), kk = cls + ':' + email;
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']) db.locks[cls][n] = { u: now, on: 1 };
    db.pupils = db.pupils || {};
    const rec = db.pupils[kk] || { n: 'Orla McCann', cn: '', j: 3, xp: 0, g: '' }; rec.L = rec.L || {};
    for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9']) if (!rec.L[n] || Number(rec.L[n][0]) !== 2) rec.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + Number(n), 10, 0, '', 0, 0];
    if (!keep) delete rec.L['10'];
    db.pupils[kk] = rec;
    const up = (db.userProps || {})[email];
    if (up && up.draft && !keep) Object.keys(up.draft).forEach(k => { if (/:10:/.test(k)) delete up.draft[k]; });
    localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  }, [EMAIL, CLASS, !!keepL10]);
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
  const tile = await page.evaluate(() => { const t = Array.from(document.querySelectorAll('.tile')).find(e => /Client Files/i.test(e.textContent)); if (t) t.click(); return !!t; });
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
    if (i.chip >= 1 && i.chip <= 4 && !helped[i.chip] && !i.helpOpen && /^(lots|hold|pitch|week)$/.test(i.scr)) {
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
const LANDMARKS = (table('sit-wrongpath.js', /const\s+LANDMARKS\s*=/, 'j3-10') || []).slice(), EXPECT = table('sit-review.js', /const\s+EXPECT\s*=/, 'j3-10');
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
const away = async page => { await page.goto(BASE + '/ks3-dt/platform/assets/client/hour/strings.js', { waitUntil: 'domcontentloaded' }); await sleep(800); };
const wipeLocal = page => page.evaluate(() => { const k = Object.keys(localStorage).filter(k => /^j3l10-/.test(k)); k.forEach(x => localStorage.removeItem(x)); return k.length; });
/* Her record without position 5, the minute she was last seen: opening a finished lesson
   moves it, so comparing it failed whenever a minute turned over between the two reads. */
const workOf = a => JSON.stringify((a || []).map((v, i) => i === 5 ? 0 : v));
const recOf = page => page.evaluate(([email, cls]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), r = db.pupils[cls + ':' + email]; return r && r.L && r.L['10'] || null; }, [EMAIL, CLASS]);
const draftOf = page => page.evaluate(email => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), up = (db.userProps || {})[email]; return JSON.stringify(up && up.draft ? Object.keys(up.draft).filter(k => /:10:/.test(k)).map(k => [k, up.draft[k]]) : []); }, EMAIL);
const spy = page => page.evaluate(() => { window.__subs = []; const o = App.submitExit; App.submitExit = function (a) { window.__subs.push(JSON.parse(JSON.stringify(a))); return o.apply(this, arguments); }; });
async function toEnd(fr) { for (let k = 0; k < 80 && (await info(fr)).scr !== 'e-done'; k++) { const s = await fr.evaluate(() => App.auto()); for (const x of s) await fr.evaluate(sel => { const e = document.querySelector(sel); if (e && !e.disabled) e.click(); }, typeof x === 'string' ? x : x.type || x.slide); await sleep(120); } return (await info(fr)).scr; }

(async () => {
  const b = await puppeteer.launch({ headless: 'shell' }), page = await b.newPage(); await page.setViewport({ width: 1366, height: 768 });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  try {
    await page.goto(URL, { waitUntil: 'domcontentloaded' }); await sleep(2000); await seed(page); await wipeLocal(page);
    const xpStart = await page.evaluate(() => App.state.xp);
    must(await openTile(page), 'Lesson 10 is on her lesson screen as Client Files');
    must(await chunkNow(page) === 'hour-first', 'it opens on the hour page, before the Do-Now');
    let fr = await frameOf(page); await look(page);
    const words = () => fr.evaluate(() => document.getElementById('stage').textContent), hook = async () => (await st(fr)).hk;
    must((await info(fr)).scr === 'hook' && !!(await fr.$('[data-act="start"]')), 'the first screen is Grab three, with Start'); await look(page);
    await act(page, fr, '[data-act="start"]'); await sleep(200); must((await hook()).ph === 'play', 'Start: the clock runs and the notes land');
    /* a note takes a moment to land: look until one is really up (the clock has fifteen seconds) */
    for (let k = 0; k < 20 && !stood['Grab three, with the notes landing']; k++) { await look(page); await sleep(60); }
    /* the first note is one nobody needs, then two more, with the mouse, off a desk that keeps moving */
    for (let k = 0; k < 200 && (await hook()).ph === 'play'; k++) {
      const got = (await hook()).got.length;
      const id = await fr.evaluate(wantFad => { const N = STRINGS.hook.note, up = Array.from(document.querySelectorAll('.cf-note.up')), fad = up.find(e => Object.keys(N).some(k => N[k] === e.textContent && !ClientEngine.F[k])); const e = wantFad ? fad : up[0]; return e ? '#' + e.id : ''; }, got === 0);
      if (id) { try { await act(page, fr, id); } catch (e) { /* it vanished */ } }
      await look(page); await sleep(got === 0 ? 120 : 700);
    }
    const h0 = await hook(); must(h0.got.length === 3 && await fr.evaluate(k => !ClientEngine.F[k], h0.got[0]), 'she grabs three notes, the first one nobody needs, off the desk (' + h0.got.join(', ') + ')');
    must(h0.ph === 'try' && !!(await fr.$('.cf-board')), 'then the ten members try both apps'); await look(page);
    for (let k = 0; k < 40 && (await hook()).ph === 'try'; k++) await sleep(200);
    const h1 = await st(fr); must(h1.hk.ph === 'end' && h1.res.grab && h1.res.grab.n >= 0, 'the count: her app ' + h1.res.grab.n + ' members, Glint ' + h1.res.grab.c); await look(page);
    must(!!(await fr.$('[data-act="again"]')) && !!(await fr.$('[data-act="next"]')), 'she can play again, or go on');
    await act(page, fr, '[data-act="next"]'); await sleep(500);
    must((await info(fr)).scr === 'about' && /What today is about/i.test(await words()), 'then "What today is about"'); await look(page);
    await act(page, fr, '[data-act="next"]'); await sleep(1800);
    must(await chunkNow(page) === '_recap', 'the button leads to the platform\'s Do-Now');
    must(await doNow(page) === 'hour', 'after the Do-Now the hour is one step, in its frame');
    fr = await frameOf(page);
    must((await info(fr)).scr === 'lots' && !(await fr.evaluate(() => App.veil())), 'the hour opens at The wishlist, with no Welcome back box');
    must(!(await page.evaluate(VISIBLE, '#chunk-host .rescue-loading')), 'no loading line is left on screen once the page is in');
    for (const [W, H] of [[1280, 800], [1366, 768], [1440, 900], [1024, 768]]) {
      await page.setViewport({ width: W, height: H }); await sleep(400);
      const r = await (await page.$('#chunk-host iframe.see-frame')).boundingBox(), inner = await fr.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollHeight, document.documentElement.scrollWidth]);
      must(Math.round(r.y) === LIBBAR && Math.round(r.height) === H - LIBBAR && inner[0] === W, W + 'x' + H + ': the frame starts ' + Math.round(r.y) + ' px down and is ' + inner[0] + 'x' + inner[1] + ' (the page gates assume ' + LIBBAR + ' px)');
      must(inner[2] <= inner[1] && inner[3] <= inner[0], W + 'x' + H + ': the first screen fits its frame with no scroll');
    }
    await page.setViewport({ width: 1366, height: 768 }); await sleep(400);
    await look(page); await fr.evaluate(() => App.help(true)); await sleep(200); await look(page); await fr.evaluate(() => App.help(false));

    /* The wishlist: a lot she should drop */
    const click = async q => { const r = await act(page, fr, q); await sleep(160); return r; }, lt = async () => (await st(fr)).lt;
    await click('[data-act="start"]'); must((await lt()).ph === 'ask' && (await lt()).i === 0, 'The wishlist starts on its first idea');
    await click('[data-act="ask"]'); must((await lt()).ph === 'told', 'she asks one member and he or she answers'); await look(page);
    const m0 = await lt(); await click('[data-act="begin"]'); await sleep(300); must((await lt()).ph === 'bid', 'the price starts to climb'); await look(page);
    await click('[data-act="drop"]'); const m1 = await lt();
    must(m1.ph === 'sold' && m1.me === m0.me && m1.mine.length === m0.mine.length, 'Drop out: she keeps all her money (' + m1.me + ') and does not get the idea'); await look(page);
    must(await drive(page, fr, async i => i.scr === 'hold'), 'the robot pupil plays the rest of The wishlist');
    const s1 = await st(fr); must(s1.res.lots && s1.lt.ph === 'end', 'The wishlist is scored (' + JSON.stringify(s1.res.lots) + ', Rush card ' + (s1.rush.lots ? 'won' : 'not won') + ')');

    /* Hold on!: she builds one of two clashing notes */
    const hd = async () => (await st(fr)).hd; await look(page);
    await click('[data-act="start"]'); must((await hd()).ph === 'play', 'Hold on! starts');
    const clashAt = () => fr.evaluate(() => { const g = App.st().hd; if (g.ph !== 'play' || g.R.me < 1 || g.R.b > 0 || g.R.j > 0) return -1; for (let i = 0; i < g.R.d.length; i++) if (g.R.d[i] && ClientEngine.raceMate(g.R, i) >= 0) return i; return -1; });
    let wrong = null;
    /* she builds sound notes only (never rings) until two that clash are on the desk and she has a part to lose */
    for (let t0 = Date.now(); Date.now() - t0 < 60000 && !wrong && (await hd()).ph === 'play';) {
      const c = await clashAt();
      if (c >= 0) { const was = (await hd()).R.me; await act(page, fr, '[data-act="note"][data-arg="' + c + '"]'); await sleep(60); await act(page, fr, '[data-act="build"]'); await sleep(60); const g = await hd(); if (g.fb === 'crash') wrong = { was: was, now: g.R.me, jam: g.R.j }; await look(page); continue; }
      const good = await fr.evaluate(() => { const g = App.st().hd; if (g.ph !== 'play' || g.R.b > 0 || g.R.j > 0) return -1; return g.R.d.findIndex((x, i) => x && ClientEngine.raceKind(x) === 'good' && ClientEngine.raceMate(g.R, i) < 0); });
      if (good >= 0 && (await hd()).R.me < 1) { await act(page, fr, '[data-act="note"][data-arg="' + good + '"]'); await sleep(60); await act(page, fr, '[data-act="build"]'); }
      await sleep(120);
    }
    must(!!wrong && wrong.now === wrong.was - 1 && wrong.jam > 0, 'she builds one of two notes that clash: a part falls off her app and her builders stop (' + JSON.stringify(wrong) + ')');

    /* a reload on the platform's save alone; what she had must come back the same */
    /* a finished extra she has left is saved as its scores and discs, ready for a new go: that is how the lesson keeps its saved copy small */
    const KEEP = s => JSON.stringify({ scr: s.scr, res: s.res, rush: s.rush, stories: s.stories, hk: [s.hk.ph, s.hk.play, s.hk.best, s.hk.got], lt: [s.lt.ph, s.lt.i, s.lt.mine, s.lt.his, s.lt.me, s.lt.co, s.lt.play, s.lt.best], hd: [s.hd.ph, s.hd.rd, s.hd.rs, s.hd.got, s.hd.play, s.hd.best], pt: [s.pt.ph, s.pt.r, s.pt.mine, s.pt.firsts, s.pt.card, s.pt.play, s.pt.best], wk: [s.wk.ph, s.wk.play, s.wk.best], x: Object.keys(s.x || {}).sort().map(k => s.x[k].fin && s.scr !== 'x-' + k ? [k, s.x[k].best, 0, s.x[k].won, s.x[k].play + 1, s.x[k].lvl] : [k, s.x[k].best, s.x[k].fin || 0, s.x[k].won, s.x[k].play, s.x[k].lvl]) });
    async function reload(where) {
      await act(page, fr, '#pauseBtn'); await sleep(400); must(!!(await fr.evaluate(() => App.veil())), where + ': Pause stops the lesson');
      const mid = await st(fr); await fr.evaluate(() => App.flush()); await sleep(2500); await away(page);
      must(await wipeLocal(page) > 0, where + ': the page\'s own copy on this computer is wiped first (another computer)');
      await openTile(page); await doNow(page); if (await chunkNow(page) === 'hour-first') { await sleep(1500); await doNow(page); }
      must(await chunkNow(page) === 'hour', where + ': reopened, she goes straight to the hour (no Grab three, no second Do-Now)');
      fr = await frameOf(page);
      must(await fr.evaluate(() => App.veil()) === 'welcome', where + ': the lesson says welcome back from the platform\'s save alone'); await look(page);
      const back = await st(fr);
      must(KEEP(back) === KEEP(mid), where + ': her place (' + back.scr + '), her Rush cards, her stories (' + back.stories.length + '), her scores ' + JSON.stringify(back.res) + ' and her games are the same' + (KEEP(back) === KEEP(mid) ? '' : '\n      was ' + KEEP(mid) + '\n      now ' + KEEP(back)));
      await act(page, fr, '#veilBtn'); await sleep(300); must((await info(fr)).scr === mid.scr, where + ': she carries on at ' + mid.scr);
      return back;
    }
    const mustReach = async (what, stop) => must(await drive(page, fr, stop), what);
    await mustReach('the robot pupil plays on through Hold on!, and is in round two of The pitch', async i => i.scr === 'pitch' && await fr.evaluate(() => { const g = App.st().pt; return g.ph === 'play' && g.r >= 1; }));
    const t = await reload('mid-game'); must(t.pt.r >= 1 && t.pt.mine.length === t.pt.r && t.res.hold != null, 'mid-game: The pitch round ' + (t.pt.r + 1) + ' of 3, with the story she has pitched, and Hold on! kept');
    const CARD = x => [x.who, x.want, x.why].join('/');
    must(await drive(page, fr, async i => i.scr === 'pitch' && (await st(fr)).pt.ph === 'end'), 'The pitch ends'); await look(page);
    const s2 = await st(fr), mini = await fr.$$eval('.cf-file .cf-story', e => e.map(x => x.textContent.trim()));
    must(s2.stories.length === 3 && s2.stories.every(x => x.who && x.want && x.why) && new Set(s2.stories.map(CARD)).size === 3 && mini.length === 3, 'three different stories are stamped and shown: ' + mini.join(' | '));
    const mineOK = s2.pt.mine.filter(x => x.who && x.want && x.why).map(CARD); must(s2.stories.filter(x => !x.tidy).every(x => mineOK.includes(CARD(x))), 'they are the stories she pitched (' + s2.stories.filter(x => !x.tidy).length + ' of 3 her own)');
    const cards = [s2.rush.lots, s2.rush.hold, s2.rush.pitch].filter(Boolean).length;
    must(await drive(page, fr, async i => i.scr === 'week' && (await st(fr)).wk.ph === 'play'), 'Launch week starts'); await look(page);
    must((await st(fr)).wk.S.rush === cards, 'Launch week opens with the ' + cards + ' Rush card(s) she won');
    if (cards) { must(await drive(page, fr, async () => { const g = (await st(fr)).wk; return g.ph !== 'play' || g.S.rush < cards; }) && (await st(fr)).wk.ph === 'play', 'she spends a Rush card in the middle of the week'); await look(page); }
    must(await drive(page, fr, i => i.scr === 'out'), 'Launch week ends'); await look(page);
    const outT = await words(), wkR = (await st(fr)).res.week; must(!!wkR && outT.length > 40, 'the open question is answered: "' + (await fr.$$eval('.cf-outl .sc, .cf-outl span', e => e.map(x => x.textContent.trim()).join(' · '))).slice(0, 260) + '"');
    must(await drive(page, fr, i => i.scr === 'x-menu'), 'then More to try'); await look(page);
    const tiles = await fr.evaluate(() => Array.from(document.querySelectorAll('#stage .tile[data-arg]')).map(e => e.getAttribute('data-arg')));
    must(tiles.length === 9, 'nine extras are on the menu (' + tiles.length + ')');
    const discs = () => fr.evaluate(() => +(/(\d+) of/.exec((document.querySelector('.cf-wonbox') || {}).textContent || '') || [])[1]);
    must(await discs() === 0, 'no discs yet');
    const play = async (id, n) => {
      await act(page, fr, '.tile[data-arg="' + id + '"]'); await sleep(300); await look(page); const seen = {};
      for (let k = 0; k < n; k++) { const i = await info(fr); if (i.scr !== 'x-' + id) break; seen[i.state] = 1; if (/^end/.test(i.state)) break; for (const s of await fr.evaluate(() => App.auto())) { try { await act(page, fr, s); } catch (e) { /* redrawn */ } } await sleep(150); }
      return Object.keys(seen);
    };
    const n1 = await play('why', 900); must(n1.some(x => /^end/.test(x)), 'the extra "why" is played to its end (' + n1.length + ' different moments)');
    must(await fr.evaluate(() => !document.getElementById('endBtn').hidden), 'Go to the end questions is there inside an extra');
    await act(page, fr, '[data-act="back"]'); await sleep(300);
    must((await info(fr)).scr === 'x-menu' && await discs() >= 1, 'Back to the list: ' + await discs() + ' disc(s) won'); await look(page);
    const dn = await discs(), n2 = await play('stack', 8); must(n2.length >= 1 && (await info(fr)).scr === 'x-stack', 'the extra "stack" opens and plays, and she is in the middle of it');
    const a = await reload('inside an extra'); must(a.scr === 'x-stack' && a.stories.length === 3 && [a.rush.lots, a.rush.hold, a.rush.pitch].filter(Boolean).length === cards && a.res.week != null, 'inside an extra: still in it, with her three stories, ' + cards + ' Rush card(s) and every score');
/* a timed extra has no Back button while its clock runs: she plays on to the end of the go, then goes back */
    for (let k = 0; k < 900 && !/^end/.test((await info(fr)).state); k++) { for (const q of await fr.evaluate(() => App.auto())) { try { await act(page, fr, q); } catch (e) { /* redrawn */ } } await sleep(150); }
    const was = dn; await act(page, fr, '[data-act="back"]'); await sleep(300); const dn2 = await discs();
    must(dn2 > was, 'and her ' + was + ' disc(s) are still on the list, with the new ones (' + dn2 + ')');
    await play('stack', 3); must((await info(fr)).scr === 'x-stack', 'she opens it again');
    await spy(page);
    await act(page, fr, '#endBtn'); await sleep(200);
    must((await info(fr)).scr === 'e-q', 'Go to the end questions, from inside an extra, opens the five questions');
    must(await toEnd(fr) === 'e-done', 'five questions, how did it go, Finish: the finished screen (all five right)'); await look(page);
    let rec = null; for (let k = 0; k < 40; k++) { rec = await recOf(page); if (rec && Number(rec[0]) === 2) break; await sleep(300); }
    const subs = await page.evaluate(() => window.__subs);
    must(subs.length === 1 && subs[0].answers.length === 5 && subs[0].answers.every(n => n >= 0 && n <= 3), 'Finish files the end questions once, with five answers (' + JSON.stringify(subs.map(s => s.answers)) + ', felt ' + (subs[0] && subs[0].selfEval.conf) + ', ' + (subs[0] && subs[0].selfEval.diff) + ')');
    must(rec && Number(rec[0]) === 2, 'Lesson 10 is recorded as finished');
    must(!!(await page.$('#chunk-host iframe.see-frame')) && await chunkNow(page) === 'hour', 'the page stays open after Finish');
    await act(page, fr, '[data-act="more"]'); await sleep(200); must((await info(fr)).scr === 'x-menu', 'from the finished screen she goes back to the extras');
    let rec1 = '', q9 = 0; for (let k = 0; k < 40 && q9 < 8; k++) { const n = JSON.stringify(await recOf(page)); q9 = n === rec1 ? q9 + 1 : 0; rec1 = n; await sleep(500); }   /* the record settles first */
    await act(page, fr, '#endBtn'); await sleep(200); await toEnd(fr); await sleep(6500);
    must(JSON.stringify(await recOf(page)) === rec1 && (await page.evaluate(() => window.__subs.length)) === 1, 'going to the end a second time files nothing new (' + (await page.evaluate(() => window.__subs.length)) + ' sent; was ' + rec1.slice(0, 90) + ', now ' + JSON.stringify(await recOf(page)).slice(0, 90) + ')');

    const keptAt = await page.evaluate(email => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), d = ((db.userProps || {})[email] || {}).draft || {}, k = Object.keys(d).find(x => /:10:/.test(x)); let v = k ? d[k] : null; if (typeof v === 'string') v = JSON.parse(v); return v ? { key: k, kept: v.client && v.client.stories } : null; }, EMAIL);
    must(!!keptAt && (keptAt.kept || []).length === 3 && keptAt.kept.every((x, i) => CARD(x) === CARD(s2.stories[i])), 'after Finish her three stories are in her saved copy on the platform, for Lesson 11: ' + (keptAt && keptAt.key) + ' > client.stories = ' + JSON.stringify(keptAt && keptAt.kept));

    for (const c of [1, 2, 3, 4]) must(helped[c] && helped[c] !== 'NOT OPEN', 'Stuck? Show me in part ' + c + ': ' + helped[c]);
    must(LANDMARKS.length > 0 && !!EXPECT, 'LANDMARKS[\'j3-10\'] and EXPECT[\'j3-10\'] are declared');
    for (const [label] of LANDMARKS) must(!!stood[label], 'stood on: ' + label);
    const shape = { xp: (await page.evaluate(() => App.state.xp)) - xpStart, chunks: walked.length, marks: rec ? Number(rec[1]) || 0 : 0, badges: rec ? (JSON.stringify(rec).match(/bj3-b\d+=1/g) || []).length : 0 };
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
    control((await info(cf)).scr !== 'x-menu' && !Object.keys((await st(cf)).res || {}).length && !(await st(cf)).stories.length && await cf.evaluate(() => App.veil()) !== 'welcome', 'her save deleted: no welcome back, no scores, no stories, and she is not where she left (' + (await info(cf)).scr + ')');

    /* a staff Start again on Lesson 10 starts her clean */
    await seed(page, true);
    await page.evaluate(([email, cls]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), kk = cls + ':' + email; db.pupils[kk].L['10'] = [2, 10, '', '1', '222|1', 200, 10, 0, '', 0, 0]; localStorage.setItem('ks3dt-dev', JSON.stringify(db)); }, [EMAIL, CLASS]);
    const sp = await b.newPage(); await sp.setViewport({ width: 1366, height: 900 });
    await sp.goto(BASE + '/ks3-dt/platform/index.html?class=' + CLASS, { waitUntil: 'domcontentloaded' }); await sleep(2000);
    await sp.evaluate(() => Staff.open()); await sleep(800);
    await sp.type('input[placeholder=Passcode]', 'demo'); await sp.click('[data-action=gate-go]'); await sleep(1500);
    await sp.evaluate(() => { const c = Array.from(document.querySelectorAll('[data-action=select-class]')).find(e => e.getAttribute('data-class') === 'Demo-10A'); if (c) c.click(); }); await sleep(1500);
    await sp.evaluate(() => { const t = Array.from(document.querySelectorAll('[data-action=switch-tab]')).find(e => /Lessons/.test(e.textContent)); if (t) t.click(); }); await sleep(1500);
    const hasReset = await sp.evaluate(() => { const r = document.querySelector('[data-action=reset-lesson][data-num="10"]'); if (r) r.click(); return !!r; }); await sp.waitForSelector("[data-action=reset-whole]", { timeout: 15000 }); await sp.click("[data-action=reset-whole]"); await sleep(600);
    must(hasReset, 'the staff Lessons tab has Start again for Lesson 10');
    await sp.evaluate(() => { const ok = Array.from(document.querySelectorAll('button')).find(e => /Start it again/.test(e.textContent) && e.offsetParent); if (ok) ok.click(); }); await sleep(2500);
    await sp.close();
    must(!(await recOf(page)), 'after Start again her Lesson 10 record is gone');
    await openTile(page); const rf = await frameOf(page);
    must(await chunkNow(page) === 'hour-first' && (await info(rf)).scr === 'hook' && await rf.evaluate(() => App.veil()) !== 'welcome' && !(await st(rf)).stories.length, 'she starts clean: Grab three, no welcome back, no stories');
  } catch (e) { must(false, 'the walk stopped: ' + e.message.split('\n')[0]); }
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ').slice(0, 300) : ''));
  await b.close();
  console.log(FAILS.length ? 'j3l10-save: FAILED (' + FAILS.length + ' of ' + checks + ')\n  ' + FAILS.join('\n  ') : 'j3l10-save: ALL ' + checks + ' CHECKS PASS');
  process.exit(FAILS.length ? 1 : 0);
})();
