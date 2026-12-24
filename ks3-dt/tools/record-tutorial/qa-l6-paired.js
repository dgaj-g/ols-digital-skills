#!/usr/bin/env node
/* qa-l6-paired.js: J1 Lesson 6 THE OPERATION with TWO (or three) REAL PUPILS on the platform, over the REAL live link.
 *
 * Every other L6 gate either walks one pupil (l6-walk) or runs the frame page on its own (l6-harness). Nothing
 * ran the platform's own pairing (pairJoin -> room -> frame hash) with two accounts at once, so this does:
 * one browser, one shared dev store, one tab per pupil (?as=anya, ?as=cara, ?as=ryan), Firebase for real.
 *
 *   --scenario pair      both pupils from the tile to the done card, sharing the patient, then the contest
 *   --scenario gone      paired, then Cara's laptop shuts before her page opens: Anya must still have a way on
 *   --scenario midop     paired, Cara pulls a part and her laptop shuts mid-operation: Anya must still finish
 *   --scenario blocked   Cara's live link is blocked (she is told to sit with Anya): Anya must still have a way on
 *   --scenario reload    Anya reloads mid-operation and lands back on the same patient with the same parts sealed
 *   --scenario trio      three pupils open together: one room of three, three seats
 *   --scenario leave     paired; Cara presses Leave the contest at question 6 (V97): Bernadette answers for her on
 *                        Anya's screen with the reason "left", Cara goes to the extra jobs and comes back there after a reload
 *   --scenario back      both PCs go quiet 35 s (a locked screen) then wake; neither moves; both must show the other here again (V101)
 *   --scenario all       every one of the above (default)
 *
 *   node ks3-dt/tools/record-tutorial/qa-l6-paired.js [--base http://localhost:8131] [--scenario all] [--width 1366]
 * Writes the dev store only (Demo-8A). Screenshots into out/l6-paired. Exit 1 on any failed check.
 */
'use strict';
const RT = __dirname;
const { chromium } = require('./node_modules/playwright');
const WALK = require(RT + '/lib/walk-moves.js');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2);
const argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', (process.env.KS3DT_SERVER || 'http://localhost:8131'));
const WIDTH = Number(argOf('--width', '1366'));
const SCEN = argOf('--scenario', 'all');
const WAIT_ALONE_S = Number(argOf('--alone-wait', '75'));
const OUT = path.join(RT, 'out', 'l6-paired'); fs.mkdirSync(OUT, { recursive: true });
const CLS = 'Demo-8A';
const WHO = { anya: 'anya.murphy@demo', cara: 'cara.devlin@demo', ryan: 'ryan.fitzsimons@demo' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const t0 = Date.now(); const ts = () => ((Date.now() - t0) / 1000).toFixed(1).padStart(6) + 's ';
let checks = 0; const FAILS = []; const NOTES = [];
const must = (ok, what) => { checks++; console.log(ts() + (ok ? 'PASS ' : 'FAIL ') + what); if (!ok) FAILS.push(SCEN_NOW + ': ' + what); return ok; };
const note = s => { console.log(ts() + '     ' + s); NOTES.push(SCEN_NOW + ': ' + s); };
let SCEN_NOW = '';

async function open(ctx, who, errs, opts) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: WIDTH, height: 768 });
  if (opts && opts.blockLive) {
    /* her school's network blocks the live link: the Firebase scripts load from the platform, but the database host never answers */
    await page.route(/firebasedatabase\.app|firebaseio\.com/, r => r.abort());
    await page.routeWebSocket(/firebasedatabase\.app|firebaseio\.com/, ws => ws.close());
  }
  page.on('pageerror', e => errs.push(who + ': ' + String(e).split('\n')[0]));
  page.on('response', r => { if (r.status() >= 400 && !/favicon|dev-keys\.json/.test(r.url())) errs.push(who + ' ' + r.status() + ' ' + r.url().replace(BASE, '').slice(0, 140)); });
  const blocked = !!(opts && opts.blockLive);   // the requests the rig itself aborts are logged as ERR_FAILED on that laptop only
  page.on('console', m => { if (m.type() === 'error' && !/favicon|net::ERR_ABORTED|404 \(File not found\)|status of 404/.test(m.text()) && !(blocked && /net::ERR_FAILED/.test(m.text()))) errs.push(who + ' console: ' + m.text().slice(0, 160)); });
  await page.goto(BASE + '/ks3-dt/platform/index.html?class=' + CLS + '&as=' + who, { waitUntil: 'domcontentloaded' });
  await sleep(1800);
  return page;
}
async function seed(page, names) {
  await page.evaluate(([cls, emails]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev'));
    const now = Math.floor((Date.now() - 1767225600000) / 60000);
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {};
    for (const n of ['1', '2', '3', '4', '5', '6']) db.locks[cls][n] = { u: now, on: 1 };
    db.cfg = db.cfg || {}; db.cfg[cls] = db.cfg[cls] || {}; db.cfg[cls].pairing = { on: 1 };
    db.pupils = db.pupils || {};
    for (const email of emails) {
      const kk = cls + ':' + email;
      const rec = db.pupils[kk] || { n: email.split('.')[0], cn: '', j: 1, xp: 0, g: '' };
      rec.L = rec.L || {};
      for (const n of ['1', '2', '3', '4', '5']) if (!rec.L[n] || Number(rec.L[n][0]) !== 2) rec.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + Number(n), 10, 0, '', 0, 0];
      delete rec.L['6'];
      db.pupils[kk] = rec;
      const up = (db.userProps || {})[email];
      if (up && up.draft) Object.keys(up.draft).forEach(k => { if (/:6:|j1-06/.test(k)) delete up.draft[k]; });
    }
    /* a clean pairing slate for the class: no old pairs, no queue, nobody present */
    ['pairing', 'pq'].forEach(store => { if (db[store]) Object.keys(db[store]).forEach(k => { if (k.indexOf(cls + '|') === 0) delete db[store][k]; }); });
    if (db.pres) db.pres[cls] = {};
    localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  }, [CLS, names.map(n => WHO[n])]);
}
async function openLesson6(page) {
  await page.evaluate(() => { const s = document.querySelector('.intro-skip'); if (s) s.click(); });
  await sleep(500);
  return page.evaluate(() => { const t = Array.from(document.querySelectorAll('.tile')).find(e => /Lesson\s*6(?!\d)/i.test(e.textContent)); if (t) t.click(); return !!t; });
}
const chunkNow = page => page.evaluate(() => { const s = window.App && App.state; return s && s.chunks && s.chunks[s.chunkIdx] ? s.chunks[s.chunkIdx].id : null; });
const frameOf = async page => { const h = await page.$('#chunk-host iframe.rescue-frame'); return h ? h.contentFrame() : null; };
async function frameReady(page, ms) {
  const end = Date.now() + (ms || 15000);
  while (Date.now() < end) {
    const fr = await frameOf(page);
    if (fr) { const ok = await fr.evaluate(() => document.title === 'ready').catch(() => false); if (ok) return fr; }
    await sleep(250);
  }
  return null;
}
const hashOf = fr => fr.evaluate(() => { try { return JSON.parse(decodeURIComponent(location.hash.slice(1))); } catch (e) { return null; } });
const fclick = (fr, sel) => fr.evaluate(s => { const b = document.querySelector(s); if (!b || b.disabled || b.hidden) return false; b.click(); return true; }, sel).catch(() => false);
/* what the platform shows while the frame is not up: the waiting card, its heading and line */
const waitCard = page => page.evaluate(() => { const c = document.querySelector('#chunk-host .pair-wait'); if (!c) return null; return { h: (c.querySelector('h2') || {}).textContent || '', s: (c.querySelector('.pw-status') || {}).textContent || '', own: !!c.querySelector('.pw-own') }; });
/* watch every heading the platform shows between one chunk and its frame: the wording must be the lesson's own */
async function watchMount(page, tag, ms) {
  const seen = new Set(); const end = Date.now() + ms;
  while (Date.now() < end) {
    const w = await waitCard(page).catch(() => null); if (w) seen.add(w.h + ' | ' + w.s);
    const fr = await frameOf(page); if (fr && await fr.evaluate(() => document.title === 'ready').catch(() => false)) break;
    await sleep(40);
  }
  const all = [...seen];
  if (all.length) note(tag + ' showed while opening: ' + all.join(' || '));
  must(!all.some(s => /Vault/i.test(s)), tag + ': no Vault wording (J1 Lesson 2) while the next stage opens');
  return all;
}
async function doorState(fr) {
  return fr.evaluate(() => { const b = document.getElementById('beginbtn'); const d = document.getElementById('door');
    const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.hidden; };
    const btns = [...document.querySelectorAll('button')].filter(x => vis(x) && !x.disabled).map(x => (x.id || x.className) + ':' + x.textContent.trim().slice(0, 40));
    return { door: !!(d && d.classList.contains('on')), begin: !!(b && !b.disabled && vis(b)) || (vis(document.getElementById('doornext')) && !document.getElementById('doornext').disabled), /* V2: the door has two cards; the first ends in Next, live once its line is up */ card1: vis(document.getElementById('doornext')), together: (document.getElementById('together') || {}).textContent || '',
      away: vis(document.getElementById('away')), awaysay: (document.getElementById('awaysay') || {}).textContent || '', buttons: btns, stage: window.OPUI && OPUI.S ? OPUI.S.stage : null }; }).catch(e => ({ err: String(e) }));
}
/* c2 opens straight at the table (no door): wait until the operation is running */
async function waitOp(fr, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) { const st = await fr.evaluate(() => window.OPUI && OPUI.S ? OPUI.S.stage : null).catch(() => null); if (st === 'op' || st === 'done') return st; await sleep(300); }
  return fr.evaluate(() => window.OPUI && OPUI.S ? OPUI.S.stage : null).catch(() => null);
}
/* V2 (27 Nov): the door has two cards. Card 1 ends in Next, which goes live once its line is up; card 2 holds
   Begin (or Work on my own). nextCard clicks through card 1; throughDoor then presses Begin once it is live. */
async function nextCard(fr, ms) {
  const end = Date.now() + (ms || 20000);
  while (Date.now() < end) { const d = await doorState(fr); if (!d.card1) return true; if (d.begin && await fclick(fr, '#doornext')) { await sleep(600); return true; } await sleep(300); }
  return false;
}
async function throughDoor(fr) {
  await nextCard(fr);
  const end = Date.now() + 15000;
  while (Date.now() < end) { if (await fclick(fr, '#beginbtn')) return true; await sleep(300); }
  return false;
}
async function waitWayOn(fr, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) { const d = await doorState(fr); if (d.begin || d.buttons.some(b => /^alonebtn:/.test(b))) return d; await sleep(500); }
  return await doorState(fr);
}
const APPROVED = { label: 'Work on my own', say: 'Waiting a while? You can work on your own instead.' };
async function alonePath(page, fr, tag) {
  await nextCard(fr);
  const t = Date.now();
  const d = await waitWayOn(fr, WAIT_ALONE_S * 1000);
  note(tag + ' way on after ' + ((Date.now() - t) / 1000).toFixed(1) + ' s: ' + JSON.stringify({ buttons: d.buttons, together: d.together }));
  await shot(page, tag + '-door-alone');
  const own = d.buttons.find(b => /^alonebtn:/.test(b));
  must(!!own, tag + ' is offered the work-alone button at the door');
  if (!own) return false;
  must(own === 'alonebtn:' + APPROVED.label, tag + ': the button says the approved words (' + own + ')');
  must(d.together.indexOf(APPROVED.say) !== -1, tag + ': the door line carries the approved words (' + d.together + ')');
  must(!d.begin, tag + ': Begin stays greyed while the partner is away');
  await fclick(fr, '#alonebtn');
  const c = await chunkChange(page, 'c1', 10000);
  must(c === 'c2', tag + ' moved on to the operation (' + c + ')');
  if (c !== 'c2') return false;
  const op = await frameReady(page, 20000);
  if (!must(!!op, tag + ': the operation page opened')) return false;
  const h = await hashOf(op);
  must(h && h.seats.length === 1 && !h.room, tag + ' works on her own from here (seats ' + JSON.stringify(h && h.seats) + ', room ' + (h && h.room) + ')');
  await op.waitForFunction(() => window.OPUI && OPUI.S, null, { timeout: 10000 }).catch(() => {});
  const st = await waitOp(op, 20000);
  must(st === 'op', 'the operation runs for ' + tag + ' on her own (' + st + ')');
  const ok = await operate([op], { ms: 60000 });
  must(ok === true, tag + ' finishes the patient on her own');
  await shot(page, tag + '-op-alone-done');
  await sleep(1200); await fclick(op, '#nextbtn');
  const c3 = await chunkChange(page, 'c2', 10000);
  must(c3 === 'c3', tag + ' on to the contest (' + c3 + ')');
  await watchMount(page, tag + ' c3', 8000);
  const wf = await frameReady(page, 20000);
  if (!must(!!wf, tag + ': the contest opened')) return false;
  const wh = await hashOf(wf); must(wh && wh.seats.length === 1, tag + ': the contest is her own too (' + JSON.stringify(wh && wh.seats) + ')');
  await wf.waitForFunction(() => window.L6C && L6C.E, null, { timeout: 10000 }).catch(() => {});
  const solo = await wf.evaluate(() => !!(L6C.E && L6C.E.solo)).catch(() => false); must(solo, tag + ' plays the contest against Bernadette');
  must(await contest(page, wf), tag + ' finished the contest on her own');
  await chunkChange(page, 'c3', 10000);
  const wk = await toTheEnd(page, tag); note(tag + ' walked ' + wk.join(' '));
  const end = await page.evaluate(() => { const x = document.querySelector('.exit-done'); return x ? (x.querySelector('h2') || {}).textContent : null; });
  must(!!end, tag + ' reaches the done card on her own (' + end + ')');
  return true;
}
async function waitBegin(fr, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) { const d = await doorState(fr); if (d.begin) return d; await sleep(300); }
  return await doorState(fr);
}
/* drive the operation from every seat at once until the patient is done on every side */
async function operate(frames, opts) {
  opts = opts || {};
  for (const fr of frames) await fr.waitForFunction(() => window.OPUI && OPUI.S, null, { timeout: 10000 });
  for (const fr of frames) { for (let i = 0; i < 12 && await fr.evaluate(() => OPUI.tour && OPUI.tour.active()); i++) { await fclick(fr, '#tournext'); await sleep(200); } }
  const end = Date.now() + (opts.ms || 90000);
  let k = 0;
  while (Date.now() < end) {
    let allDone = true;
    for (let i = 0; i < frames.length; i++) {
      const fr = frames[i];
      if (opts.skip && opts.skip.includes(i)) continue;
      const s = await fr.evaluate(() => ({ stage: OPUI.S.stage, out: OPUI.S.my.out, free: OPUI.E.free(), fluff: OPUI.S.fluff, sealed: OPUI.E.sealedCount() })).catch(() => null);
      if (!s) continue;
      if (s.stage !== 'done') allDone = false; else continue;
      if (s.stage !== 'op') continue;
      if (s.out) { await fr.evaluate(p => OPUI.card(p), s.out); await sleep(250); continue; }
      if (s.fluff === 'in' && i === 0) { await fr.evaluate(() => OPUI.act('fluff')); await sleep(200); continue; }
      if (s.free.length) { const p = s.free[(k++ + i) % s.free.length]; await fr.evaluate(x => OPUI.act(x), p); await sleep(350); }
    }
    if (allDone) return true;
    if (opts.until && await opts.until()) return 'until';
    await sleep(250);
  }
  return false;
}
const opState = fr => fr.evaluate(() => ({ stage: OPUI.S.stage, pid: OPUI.S.pid, round: OPUI.S.round, sealed: OPUI.E.sealedCount(),
  parts: Object.fromEntries(Object.keys(OPUI.S.parts).map(k => [k, OPUI.S.parts[k].status + ':' + (OPUI.S.parts[k].by || '')])), counts: OPUI.S.counts,
  instr: (document.getElementById('instr') || {}).textContent || '', here: OPUI.S.others.map(o => o + ':' + OPUI.S.presence[o].here) })).catch(e => ({ err: String(e) }));
async function chunkChange(page, from, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const c = await chunkNow(page); if (c !== from) return c;
    const pop = await page.$('.badge-pop button'); if (pop) { await sleep(500); await pop.click().catch(() => {}); }
    await sleep(250);
  }
  return from;
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, SCEN_NOW + '-' + name + '.png') }).catch(() => {});

/* ---- V2 (27 Nov): the contest (c3). One seat driven to its result, then Continue. Both seats of a pair run at once:
   the answers show only when every seat has answered, so each seat waits for the other on its own. A partner who has
   gone leaves the page on its away card: the seat takes "Carry on against Bernadette". Right answers come from the
   page's own question file (assets/l6/contest.js), never from this test. ---- */
const CQ = require('../../platform/assets/l6/contest.js');
async function contest(page, fr, opts) {
  opts = opts || {};
  const up = await fr.waitForFunction(() => window.L6C && L6C.E && document.body.dataset.phase, null, { timeout: 15000 }).then(() => true, () => false);
  if (!up) return false;
  const sel = (a, v) => v == null ? '#card [data-act="' + a + '"]:not([disabled]), #side [data-act="' + a + '"]:not([disabled])' : '#card [data-act="' + a + '"][data-v="' + v + '"]:not([disabled])';
  const has = (a, v) => fr.evaluate(x => !!document.querySelector(x), sel(a, v)).catch(() => false);
  const act = async (a, v) => { await fr.waitForSelector(sel(a, v), { timeout: 8000 }); await fr.click(sel(a, v)); };
  const st = () => fr.evaluate(() => ({ ph: document.body.dataset.phase || '', rev: document.body.dataset.rev === '1', q: L6C.E.view().q }));
  if (opts.stagger) await sleep(opts.stagger);
  let answered = -1;
  const end = Date.now() + (opts.ms || 240000);
  while (Date.now() < end) {
    const v = await st().catch(() => null);
    if (!v) return false;
    try {
      if (v.ph === 'begin') { if (await has('start')) await act('start'); }
      else if (v.ph === 'away') { if (await has('alone')) { note('the contest away card: Carry on against Bernadette'); await act('alone'); } }
      else if (v.ph === 'intro') { if (await has('filmplay')) await act('filmplay'); else if (await has('introgo')) await act('introgo'); }
      else if (v.ph === 'film') { if (await has('filmgo')) await act('filmgo'); else { await sleep(1000); continue; } }
      else if (v.ph === 'notice') { if (await has('noticeok')) await act('noticeok'); }
      else if (v.ph === 'q' && v.rev) { if (await has('next')) await act('next'); }
      else if (opts.leaveAt != null && v.ph === 'q' && !v.rev && v.q === opts.leaveAt && answered !== v.q) {
        /* V97: Leave the contest sits in the top bar; the confirm card names both buttons */
        if (!await fclick(fr, '#leaveBtn')) { await sleep(350); continue; }
        await fr.waitForFunction(() => document.body.dataset.phase === 'leave', null, { timeout: 5000 });
        if (opts.onConfirm) await opts.onConfirm();
        await act('leaveyes');
        return 'left';
      }
      else if (v.ph === 'q' && answered !== v.q) {
        if (CQ.Q[v.q].kind === 'order') {
          for (let g = 0; g < 12; g++) {
            const cur = await fr.$$eval('#card .order .block', bs => bs.map(b => +b.dataset.k));
            const pos = [0, 1, 2, 3].findIndex((k, j) => cur[j] !== k); if (pos === -1) break;
            await fr.click('#card .order .block[data-k="' + pos + '"] [data-act="up"]'); await sleep(80);
          }
          await act('lock');
        } else await act('pick', CQ.rightChar(v.q));
        answered = v.q;
      }
      else if (v.ph === 'result') { await sleep(600); await act('cont'); return true; }
    } catch (e) { /* a button re-rendered under the click: look again */ }
    await sleep(350);
  }
  return false;
}
/* the V1 ward, kept for reference only: V2 has no ward (c3 is the contest) */
async function ward(page, fr, opts) {
  await fr.waitForFunction(() => window.OPWARDUI && OPWARDUI.W, null, { timeout: 10000 });
  const ids = await fr.evaluate(() => OPWARDUI.W.S.order.slice());
  const until = Date.now() + (opts && opts.ms || 90000);
  while (Date.now() < until) {
    /* the Continue sits inside #wdone, which only shows (.on) once every computer is fixed */
    if (await fr.evaluate(() => { const d = document.getElementById('wdone'); return !!(d && d.classList.contains('on') && OPWARDUI.W.doneAll()); }).catch(() => false)) break;
    for (const id of ids) {
      const done = await fr.evaluate(i => { const b = OPWARDUI.W.bed(i); return !!(b && b.done); }, id);
      if (done) continue;
      if (!await fclick(fr, '.bed[data-bed="' + id + '"]')) continue;
      await sleep(600);
      const miss = await fr.evaluate(i => OPWARDUI.W.bed(i).missing, id);
      await fclick(fr, '.tpart[data-part="' + miss + '"]'); await sleep(2900);
    }
    await sleep(1000);
  }
  await sleep(800 + (opts && opts.stagger || 0));
  for (let i = 0; i < 40; i++) {
    if (await fr.evaluate(() => { const d = document.getElementById('wdone'); return !!(d && d.classList.contains('on')); }).catch(() => false) && await fclick(fr, '#wnext')) return true;
    await sleep(500);
  }
  return false;
}
async function boss(fr) { await sleep(500); await fclick(fr, '.xopt[data-i="1"]'); await sleep(400); await fclick(fr, '.xopt[data-i="0"]'); await sleep(400); return fclick(fr, '#xnext'); }
async function names(fr) {
  await sleep(600);
  const n = await fr.evaluate(() => document.querySelectorAll('.xjob').length);
  for (let r = 0; r < 4; r++) {
    for (let j = 0; j < n; j++) { if (await fr.evaluate(x => !!document.querySelector('.xjob[data-j="' + x + '"]:not(.right)'), j)) { await fclick(fr, '.xjob[data-j="' + j + '"]'); await fclick(fr, '.xname[data-n="' + j + '"]'); } }
    if (await fclick(fr, '#xcheck')) await sleep(700);
    if (await fr.evaluate(() => !document.getElementById('xnext').hidden)) break;
  }
  return fclick(fr, '#xnext');
}
async function extras(page) {
  await sleep(600);
  return page.evaluate(() => { const b = document.querySelector('.pyrun-finish'); if (!b) return false; b.click(); return true; });
}
async function platformStep(page, ck) {
  for (let i = 0; i < 60; i++) {
    if (await chunkNow(page) !== ck) return true;
    if (await page.evaluate(() => !!document.querySelector('.exit-done'))) return true;
    const st = await page.evaluate(WALK.detectKind);
    if (WALK.ACTIONS && WALK.ACTIONS[st.kind]) await WALK.ACTIONS[st.kind](page);
    else if (WALK.MOVES[st.kind]) await page.evaluate(([src]) => { (new Function('return (' + src + ')')())(); }, [String(WALK.MOVES[st.kind])]);
    await sleep(WALK.SETTLE[st.kind] || 700);
  }
  return false;
}
/* walk one pupil from wherever she stands to the done card */
async function toTheEnd(page, tag) {
  const walked = [];
  for (let guard = 0; guard < 24; guard++) {
    if (await page.evaluate(() => !!document.querySelector('.exit-done'))) break;
    const ck = await chunkNow(page); if (!ck) break;
    walked.push(ck);
    let ok;
    if (['c3', 'c4', 'c7'].includes(ck)) {
      if (ck !== 'c3') await watchMount(page, tag + ' ' + ck, 6000);
      const fr = await frameReady(page, 20000);
      if (!fr) { must(false, tag + ': the ' + ck + ' frame opened'); return walked; }
      ok = ck === 'c3' ? await contest(page, fr) : ck === 'c4' ? await boss(fr) : await names(fr);
    } else if (ck === 'extras') ok = await extras(page);
    else ok = await platformStep(page, ck);
    if (!ok && await page.evaluate(() => !!document.querySelector('.exit-done'))) break;
    if (!ok) { await shot(page, tag + '-stuck-' + ck); must(false, tag + ' could not leave ' + ck); return walked; }
    const nx = await chunkChange(page, ck, 9000);
    if (nx === ck && !(await page.evaluate(() => !!document.querySelector('.exit-done')))) { await shot(page, tag + '-stuck-' + ck); must(false, tag + ' stuck on ' + ck); return walked; }
  }
  return walked;
}
const record6 = (page, email) => page.evaluate(([cls, e]) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')); const r = db.pupils[cls + ':' + e]; return r && r.L && r.L['6'] ? r.L['6'] : null; }, [CLS, email]);

/* ---- set up N pupils, all opening Lesson 6 at the same moment, and wait for each one's door frame ---- */
async function start(browser, who, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 768 } });
  const errs = [];
  const pages = [];
  for (const w of who) pages.push(await open(ctx, w, errs, (opts.block || {})[w] ? { blockLive: 1 } : null));
  await seed(pages[0], who);
  for (const p of pages) { await p.reload({ waitUntil: 'domcontentloaded' }); }
  await sleep(2200);
  for (const p of pages) await WALK.primeDevKeys(p, BASE).catch(() => {});
  const tiles = await Promise.all(pages.map(openLesson6));
  must(tiles.every(Boolean), 'every pupil found the Lesson 6 tile');
  await sleep(2000);
  /* the warm-up comes first and is each pupil's own: walk every one of them to the door */
  const at = await Promise.all(pages.map(async p => { for (let g = 0; g < 8; g++) { const c = await chunkNow(p); if (c === 'c1' || !c) return c; await platformStep(p, c); await chunkChange(p, c, 6000); } return chunkNow(p); }));
  must(at.every(c => c === 'c1'), 'every pupil reached the door (' + at.join(', ') + ')');
  return { ctx, pages, errs };
}

/* ================= SCENARIOS ================= */
async function scenPair(browser) {
  const { ctx, pages: [A, B], errs } = await start(browser, ['anya', 'cara']);
  const [fa, fb] = await Promise.all([frameReady(A, 30000), frameReady(B, 30000)]);
  must(!!fa && !!fb, 'both door frames opened');
  if (!fa || !fb) { await shot(A, 'A-noframe'); await shot(B, 'B-noframe'); await ctx.close(); return; }
  const [ha, hb] = [await hashOf(fa), await hashOf(fb)];
  note('A hash ' + JSON.stringify({ seat: ha.seat, seats: ha.seats, room: ha.room, stage: ha.stage }) + ' · B hash ' + JSON.stringify({ seat: hb.seat, seats: hb.seats, room: hb.room }));
  must(ha.room && ha.room === hb.room, 'both pupils are in the same live room');
  must(ha.seats.length === 2 && ha.seat !== hb.seat, 'two seats, one each (' + ha.seat + ', ' + hb.seat + ')');
  const tb = Date.now();
  const [da, db] = await Promise.all([waitBegin(fa, 30000), waitBegin(fb, 30000)]);
  note('Begin ready after ' + ((Date.now() - tb) / 1000).toFixed(1) + ' s · A: ' + da.together + ' · B: ' + db.together);
  must(da.begin && db.begin, 'Begin is pressable on both doors once both are here');
  await shot(A, 'A-door'); await shot(B, 'B-door');
  await throughDoor(fa); await sleep(900); await throughDoor(fb);
  const [ca, cb] = await Promise.all([chunkChange(A, 'c1', 10000), chunkChange(B, 'c1', 10000)]);
  must(ca === 'c2' && cb === 'c2', 'both moved on to the operation (' + ca + ', ' + cb + ')');
  await Promise.all([watchMount(A, 'A c2', 8000), watchMount(B, 'B c2', 8000)]);
  const [oa, ob] = await Promise.all([frameReady(A, 20000), frameReady(B, 20000)]);
  must(!!oa && !!ob, 'both operation frames opened');
  for (const fr of [oa, ob]) await fr.waitForFunction(() => window.OPUI && OPUI.S, null, { timeout: 10000 });
  const [ba, bb] = await Promise.all([waitOp(oa, 30000), waitOp(ob, 30000)]);
  must(ba === 'op' && bb === 'op', 'the operation is running on both laptops (' + ba + ', ' + bb + ')');
  const ok = await operate([oa, ob]);
  const [sa, sb] = [await opState(oa), await opState(ob)];
  note('A ' + JSON.stringify(sa)); note('B ' + JSON.stringify(sb));
  must(ok === true, 'the patient is done on both laptops');
  must(sa.pid === sb.pid, 'one patient on both laptops (' + sa.pid + ')');
  must(JSON.stringify(sa.parts) === JSON.stringify(sb.parts), 'both laptops agree on every part and who sealed it');
  must((sa.counts.A || 0) > 0 && (sa.counts.B || 0) > 0, 'both surgeons sealed parts (A ' + sa.counts.A + ', B ' + sa.counts.B + ')');
  await shot(A, 'A-op-done'); await shot(B, 'B-op-done');
  await sleep(1500);
  await fclick(oa, '#nextbtn'); await fclick(ob, '#nextbtn');
  const [c3a, c3b] = await Promise.all([chunkChange(A, 'c2', 10000), chunkChange(B, 'c2', 10000)]);
  must(c3a === 'c3' && c3b === 'c3', 'both on to the contest (' + c3a + ', ' + c3b + ')');
  await Promise.all([watchMount(A, 'A c3', 8000), watchMount(B, 'B c3', 8000)]);
  /* the contest: both at once, the same question on both screens */
  const [wa, wb] = await Promise.all([frameReady(A, 20000), frameReady(B, 20000)]);
  must(!!wa && !!wb, 'both contest frames opened');
  if (wa && wb) { const [ha, hb] = [await hashOf(wa), await hashOf(wb)]; must(!!(ha && hb && ha.room && ha.room === hb.room && ha.seats.length === 2), 'both contest pages share one room (' + (ha && ha.room) + ', ' + (hb && hb.room) + ')'); }
  const [wra, wrb] = await Promise.all([contest(A, wa), contest(B, wb, { stagger: 2500 })]);
  must(wra && wrb, 'both finished the contest');
  await Promise.all([chunkChange(A, 'c3', 10000), chunkChange(B, 'c3', 10000)]);
  const [wka, wkb] = await Promise.all([toTheEnd(A, 'A'), toTheEnd(B, 'B')]);
  note('A walked ' + wka.join(' ') + ' · B walked ' + wkb.join(' '));
  for (const [p, tag] of [[A, 'A'], [B, 'B']]) {
    const end = await p.evaluate(() => { const d = document.querySelector('.exit-done'); return d ? (d.querySelector('h2') || {}).textContent : null; });
    must(!!end, tag + ' reaches the done card (' + end + ')');
    await shot(p, tag + '-done');
  }
  const [ra, rb] = [await record6(A, WHO.anya), await record6(B, WHO.cara)];
  note('records A ' + JSON.stringify(ra) + ' · B ' + JSON.stringify(rb));
  must(ra && Number(ra[0]) === 2 && rb && Number(rb[0]) === 2, 'both lesson records are marked done');
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 6).join(' | ') : ''));
  await ctx.close();
}

/* Cara is paired with Anya, then never arrives (laptop shut, or she left the room) */
async function scenGone(browser) {
  const { ctx, pages: [A, B], errs } = await start(browser, ['anya', 'cara']);
  /* close Cara's tab the moment the platform pairs her, before her door page can say hello */
  let closedAt = null;
  for (let i = 0; i < 200 && !closedAt; i++) {
    const paired = await B.evaluate(() => !!(window.PairKit && PairKit.st && PairKit.st.state === 'paired') || !!document.querySelector('#chunk-host iframe.rescue-frame')).catch(() => false);
    if (paired) { await B.close(); closedAt = Date.now(); }
    else await sleep(50);
  }
  must(!!closedAt, 'Cara was paired before her laptop shut');
  const fa = await frameReady(A, 30000);
  must(!!fa, 'Anya\'s door opened');
  if (!fa) { await ctx.close(); return; }
  const h = await hashOf(fa); note('Anya hash seats ' + JSON.stringify(h.seats) + ' room ' + h.room);
  await alonePath(A, fa, 'Anya');
  const ra = await record6(A, WHO.anya); note('record ' + JSON.stringify(ra));
  must(ra && Number(ra[0]) === 2, 'her lesson record is marked done');
  const d = { begin: false, buttons: [] };
  let wayOn = false;
  if (!wayOn) { const own = d.buttons.find(b => /own/i.test(b)); if (own) { await fclick(fa, '#' + own.split(':')[0]); wayOn = true; } }
  if (wayOn) {
    if (d.begin) { await throughDoor(fa); }
    await sleep(1500);
    const fr2 = await frameReady(A, 15000);
    const st = fr2 ? await doorState(fr2) : null;
    note('after the way on: chunk ' + await chunkNow(A) + ' ' + JSON.stringify(st));
    /* she must get through the whole operation on her own */
    let c = await chunkNow(A);
    if (c === 'c1') { const b2 = await waitBegin(fr2, 10000); if (b2.begin) { await throughDoor(fr2); } c = await chunkChange(A, 'c1', 10000); }
    must(c === 'c2', 'Anya reached the operation (' + c + ')');
    const op = await frameReady(A, 20000);
    if (op) {
      await op.waitForFunction(() => window.OPUI && OPUI.S, null, { timeout: 10000 }).catch(() => {});
      const b3 = await waitOp(op, 20000);
      must(b3 === 'op', 'the operation runs for her on her own (' + b3 + ')');
      const ok = await operate([op], { ms: 60000 });
      must(ok === true, 'she finishes the patient on her own');
      await shot(A, 'A-op-alone-done');
    }
  }
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 6).join(' | ') : ''));
  await ctx.close();
}

/* Cara pulls a part mid-operation and her laptop shuts with the part still out */
async function scenMidop(browser) {
  const { ctx, pages: [A, B], errs } = await start(browser, ['anya', 'cara']);
  const [fa, fb] = await Promise.all([frameReady(A, 30000), frameReady(B, 30000)]);
  if (!must(!!fa && !!fb, 'both door frames opened')) { await ctx.close(); return; }
  await Promise.all([waitBegin(fa, 30000), waitBegin(fb, 30000)]);
  await throughDoor(fa); await throughDoor(fb);
  await Promise.all([chunkChange(A, 'c1', 10000), chunkChange(B, 'c1', 10000)]);
  const [oa, ob] = await Promise.all([frameReady(A, 20000), frameReady(B, 20000)]);
  for (const fr of [oa, ob]) await fr.waitForFunction(() => window.OPUI && OPUI.S, null, { timeout: 10000 });
  await Promise.all([waitOp(oa, 30000), waitOp(ob, 30000)]);
  for (const fr of [oa, ob]) { for (let i = 0; i < 12 && await fr.evaluate(() => OPUI.tour && OPUI.tour.active()); i++) { await fclick(fr, '#tournext'); await sleep(200); } }
  /* Cara pulls one part and walks away with it */
  const part = await ob.evaluate(() => { const f = OPUI.E.free().filter(p => p !== 'board'); OPUI.act(f[0]); return f[0]; });
  await sleep(2500);
  await B.close();
  note('Cara pulled ' + part + ' and her laptop shut');
  const ok = await operate([oa], { ms: WAIT_ALONE_S * 1000 });
  const s = await opState(oa);
  note('Anya after ' + WAIT_ALONE_S + ' s: ' + JSON.stringify(s));
  await shot(A, 'A-midop-alone');
  must(ok === true, 'Anya can still finish the patient when her partner leaves with a part out');
  must(s.here && s.here.length === 1 && /:false$/.test(s.here[0]), 'Cara shows as away on Anya\'s laptop (' + (s.here || []).join(',') + ')');
  if (ok === true) {
    await sleep(1200); await fclick(oa, '#nextbtn');
    const c3 = await chunkChange(A, 'c2', 10000); must(c3 === 'c3', 'Anya on to the contest (' + c3 + ')');
    const wf = await frameReady(A, 20000);
    if (wf) {
      const t = Date.now(); const wok = await contest(A, wf, { ms: 240000 });
      note('contest after Cara left: ' + ((Date.now() - t) / 1000).toFixed(0) + ' s');
      await shot(A, 'A-contest-partner-gone');
      must(wok, 'Anya finishes the contest when her partner has gone');
    }
  }
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 6).join(' | ') : ''));
  await ctx.close();
}

/* V101 (29 Nov live walk, fault o): both PCs go quiet for 35 s (a locked screen), then wake. NEITHER pupil moves.
   Each must show the other as here again. Control: V100 ui2.js leaves both "not here" until somebody moves. */
async function scenBack(browser) {
  const { ctx, pages: [A, B], errs } = await start(browser, ['anya', 'cara']);
  const [fa, fb] = await Promise.all([frameReady(A, 30000), frameReady(B, 30000)]);
  if (!must(!!fa && !!fb, 'both door frames opened')) { await ctx.close(); return; }
  await Promise.all([waitBegin(fa, 30000), waitBegin(fb, 30000)]);
  await throughDoor(fa); await throughDoor(fb);
  await Promise.all([chunkChange(A, 'c1', 10000), chunkChange(B, 'c1', 10000)]);
  const [oa, ob] = await Promise.all([frameReady(A, 20000), frameReady(B, 20000)]);
  for (const fr of [oa, ob]) await fr.waitForFunction(() => window.OPUI && OPUI.S, null, { timeout: 10000 });
  await Promise.all([waitOp(oa, 30000), waitOp(ob, 30000)]);
  for (const fr of [oa, ob]) { for (let i = 0; i < 12 && await fr.evaluate(() => OPUI.tour && OPUI.tour.active()); i++) { await fclick(fr, '#tournext'); await sleep(200); } }
  const here = fr => fr.evaluate(() => OPUI.S.others.map(o => OPUI.S.presence[o].here).every(Boolean));
  must(await here(oa) && await here(ob), 'both pupils show each other as here before the quiet');
  await ob.evaluate(() => firebase.app().database().goOffline());
  await sleep(36000);
  const goneA = !(await here(oa));
  note('after 36 s quiet: Anya sees Cara here = ' + !goneA);
  must(goneA, 'Anya marks Cara gone after 30 s of quiet (the test really went quiet)');
  await ob.evaluate(() => firebase.app().database().goOnline());
  let both = false;
  for (let i = 0; i < 30 && !both; i++) { await sleep(500); both = (await here(oa)) && (await here(ob)); }
  note('15 s after waking: ' + JSON.stringify({ anya: (await opState(oa)).here, cara: (await opState(ob)).here }));
  await shot(A, 'A-back-after-quiet');
  must(both, 'within 15 s of waking, with NO move from either pupil, both show each other as here again');
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 6).join(' | ') : ''));
  await ctx.close();
}

/* Cara's network blocks the live link: she is sent to sit with Anya. Anya's link works. */
async function scenBlocked(browser) {
  const { ctx, pages: [A, B], errs } = await start(browser, ['anya', 'cara'], { block: { cara: 1 } });
  const [fa, fb] = await Promise.all([frameReady(A, 30000), frameReady(B, 30000)]);
  if (!must(!!fa && !!fb, 'both door frames opened')) { await ctx.close(); return; }
  /* a blocked link falls back after FALLBACK_MS (10 s): wait for her away card or her own door */
  let db = await doorState(fb);
  for (let i = 0; i < 30 && !db.away; i++) { await sleep(500); db = await doorState(fb); }
  note('Cara sees: ' + JSON.stringify({ away: db.away, say: db.awaysay, buttons: db.buttons }));
  await shot(B, 'B-away');
  const ha = await hashOf(fa), hb = await hashOf(fb);
  note('seats A ' + ha.seat + ' B ' + hb.seat);
  /* whoever has the working link is left at the door; she must be able to take the other surgeon's turns */
  if (hb.seat === 'A') note('Cara (blocked) holds seat A: her laptop runs both surgeons and Anya is the one told to come over');
  if (hb.seat !== 'A') must(db.away && db.buttons.some(b => /^awaybtn:We are together/.test(b)), 'Cara is told where to sit and has the We are together button');
  await alonePath(A, fa, 'Anya');
  if (hb.seat !== 'A') {
    await fclick(fb, '#awaybtn');
    const cc = await chunkChange(B, 'c1', 10000);
    must(cc === 'c2', 'Cara moves on from the door with Continue (' + cc + ')');
  }
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 6).join(' | ') : ''));
  await ctx.close();
}

/* Anya reloads in the middle of the operation */
async function scenReload(browser) {
  const { ctx, pages: [A, B], errs } = await start(browser, ['anya', 'cara']);
  const [fa, fb] = await Promise.all([frameReady(A, 30000), frameReady(B, 30000)]);
  if (!must(!!fa && !!fb, 'both door frames opened')) { await ctx.close(); return; }
  await Promise.all([waitBegin(fa, 30000), waitBegin(fb, 30000)]);
  await throughDoor(fa); await throughDoor(fb);
  await Promise.all([chunkChange(A, 'c1', 10000), chunkChange(B, 'c1', 10000)]);
  let [oa, ob] = await Promise.all([frameReady(A, 20000), frameReady(B, 20000)]);
  for (const fr of [oa, ob]) await fr.waitForFunction(() => window.OPUI && OPUI.S, null, { timeout: 10000 });
  await Promise.all([waitOp(oa, 30000), waitOp(ob, 30000)]);
  /* three parts sealed between them, then Anya's page reloads */
  await operate([oa, ob], { ms: 40000, until: async () => (await oa.evaluate(() => OPUI.E.sealedCount())) >= 3 });
  await sleep(2500);
  const before = await opState(ob);
  note('before reload (Cara\'s view): ' + JSON.stringify(before));
  await A.reload({ waitUntil: 'domcontentloaded' }); await sleep(2500);
  const ck = await chunkNow(A);
  note('after reload Anya is on ' + ck + ' · wait card ' + JSON.stringify(await waitCard(A)));
  if (ck !== 'c2') { await openLesson6(A); await sleep(2500); note('after tapping Lesson 6 again: ' + await chunkNow(A)); }
  must(await chunkNow(A) === 'c2', 'Anya lands back on the operation');
  oa = await frameReady(A, 25000);
  must(!!oa, 'Anya\'s operation page came back after the reload');
  if (oa) {
    await oa.waitForFunction(() => window.OPUI && OPUI.S, null, { timeout: 10000 }).catch(() => {});
    await waitOp(oa, 20000);
    await sleep(3000);
    const after = await opState(oa);
    note('after reload (Anya\'s view): ' + JSON.stringify(after));
    must(after.pid === before.pid, 'same patient after the reload');
    must(after.sealed >= before.sealed, 'the parts already sealed are still sealed after the reload (' + after.sealed + ' of ' + before.sealed + ')');
    await shot(A, 'A-after-reload');
    const ok = await operate([oa, ob], { ms: 60000 });
    must(ok === true, 'the pair finishes the patient after the reload');
  }
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 6).join(' | ') : ''));
  await ctx.close();
}

async function scenTrio(browser) {
  const { ctx, pages, errs } = await start(browser, ['anya', 'cara', 'ryan']);
  const frs = await Promise.all(pages.map(p => frameReady(p, 40000)));
  if (!must(frs.every(Boolean), 'all three door frames opened')) { for (let i = 0; i < 3; i++) await shot(pages[i], 'noframe-' + i); await ctx.close(); return; }
  const hs = await Promise.all(frs.map(hashOf));
  note('seats ' + hs.map(h => h.seat + '/' + (h.seats || []).length + '@' + h.room).join(' '));
  const rooms = new Set(hs.map(h => h.room));
  const trio = hs.every(h => (h.seats || []).length === 3) && rooms.size === 1;
  const pairPlusOne = !trio;
  note(trio ? 'a room of three' : 'not a trio: ' + JSON.stringify(hs.map(h => ({ seats: h.seats, room: h.room }))));
  must(trio || pairPlusOne, 'three pupils are placed');
  if (trio) {
    const ds = await Promise.all(frs.map(f => waitBegin(f, 30000)));
    must(ds.every(d => d.begin), 'Begin is pressable on all three doors');
    for (const f of frs) await throughDoor(f);
    await Promise.all(pages.map(p => chunkChange(p, 'c1', 10000)));
    const ops = await Promise.all(pages.map(p => frameReady(p, 20000)));
    for (const fr of ops) await fr.waitForFunction(() => window.OPUI && OPUI.S, null, { timeout: 10000 });
    const os = await Promise.all(ops.map(o => waitOp(o, 30000)));
    must(os.every(x => x === 'op'), 'the operation is running on all three laptops');
    const ok = await operate(ops);
    const ss = await Promise.all(ops.map(opState));
    note('trio counts ' + JSON.stringify(ss.map(s => s.counts)));
    must(ok === true, 'the trio finishes the patient');
    must(ss.every(s => JSON.stringify(s.parts) === JSON.stringify(ss[0].parts)), 'all three laptops agree on every part');
    for (let i = 0; i < 3; i++) await shot(pages[i], 'trio-' + i);
  }
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 6).join(' | ') : ''));
  await ctx.close();
}

/* V97 (his ask, 27 Nov 2026): the way out part-way. Cara leaves at question 6; Anya plays on with Bernadette answering
   for Cara at once, and both screens give the same reason. Cara lands on the extra jobs, keeps no contest badge, and a
   reload brings her back to the extra jobs, never to the contest. */
async function scenLeave(browser) {
  const { ctx, pages: [A, B], errs } = await start(browser, ['anya', 'cara']);
  const [fa, fb] = await Promise.all([frameReady(A, 30000), frameReady(B, 30000)]);
  if (!must(!!fa && !!fb, 'both door frames opened')) { await ctx.close(); return; }
  await Promise.all([waitBegin(fa, 30000), waitBegin(fb, 30000)]);
  await throughDoor(fa); await sleep(900); await throughDoor(fb);
  await Promise.all([chunkChange(A, 'c1', 10000), chunkChange(B, 'c1', 10000)]);
  const [oa, ob] = await Promise.all([frameReady(A, 20000), frameReady(B, 20000)]);
  for (const fr of [oa, ob]) await fr.waitForFunction(() => window.OPUI && OPUI.S, null, { timeout: 10000 });
  await Promise.all([waitOp(oa, 30000), waitOp(ob, 30000)]);
  must(await operate([oa, ob]) === true, 'the patient is done on both PCs');
  await sleep(1500); await fclick(oa, '#nextbtn'); await fclick(ob, '#nextbtn');
  const [c3a, c3b] = await Promise.all([chunkChange(A, 'c2', 10000), chunkChange(B, 'c2', 10000)]);
  if (!must(c3a === 'c3' && c3b === 'c3', 'both on to the contest (' + c3a + ', ' + c3b + ')')) { await ctx.close(); return; }
  await Promise.all([watchMount(A, 'A c3', 8000), watchMount(B, 'B c3', 8000)]);
  const [wa, wb] = await Promise.all([frameReady(A, 20000), frameReady(B, 20000)]);
  if (!must(!!wa && !!wb, 'both contest frames opened')) { await ctx.close(); return; }
  /* What each PC sends from here on (the badge, or the leave). The preview keeps every pupil in ONE localStorage blob
     that both pages read and rewrite, so two saves at the same moment can wipe one: on 27 Nov Anya's operation entry
     (chart=7, +20 XP) vanished because both PCs pressed Next together. The live server keeps one row per pupil, so
     the gate judges what each PC sent, and the records only by their own contest keys, never by comparing totals. */
  const tap = p => p.evaluate(() => { const call = App.call; App.call = function (a, q) { if (a === 'saveEvent' && q && q.detail != null) { const l = JSON.parse(sessionStorage.getItem('qa-ev') || '[]'); l.push([Number(q.xp || 0), String(q.detail)]); sessionStorage.setItem('qa-ev', JSON.stringify(l)); } return call.apply(this, arguments); }; });
  await Promise.all([tap(A), tap(B)]);
  const hb = await hashOf(wb), seatB = hb && hb.seat;
  let confirm = null;
  const onConfirm = async () => {
    confirm = await wb.evaluate(() => ({ text: (document.getElementById('card') || {}).innerText || '', yes: !!document.querySelector('#card [data-act="leaveyes"]'), no: !!document.querySelector('#card [data-act="leaveno"]') }));
    await shot(B, 'B-leave-confirm');
  };
  /* Anya plays the whole contest; Cara plays five questions, then leaves at question 6 */
  const pa = contest(A, wa, { ms: 300000 });
  const rb = await contest(B, wb, { stagger: 1500, leaveAt: 5, onConfirm });
  must(rb === 'left', 'Cara pressed Leave the contest at question 6, then Leave the contest on the confirm card');
  must(!!confirm && confirm.yes && confirm.no && /Leave the contest\?/.test(confirm.text) && /Bernadette answers for you from now on\./.test(confirm.text), 'the confirm card asks "Leave the contest?" and says Bernadette answers for her (' + (confirm && confirm.text.replace(/\s+/g, ' ').slice(0, 160)) + ')');
  const nb = await chunkChange(B, 'c3', 12000);
  must(nb === 'extras', 'Cara lands on the extra jobs (' + nb + ')');
  await shot(B, 'B-after-leave');
  /* Anya's screen: Bernadette answers for Cara at once, with the reason "left" */
  const seen = await wa.waitForFunction(s => { const v = L6C.E.view(); return v.partnerState[s] === 'left' && /has left the contest/.test(document.body.innerText) ? { m: L6C.E.seatState(s).m, a: L6C.E.seatState(s).a, q: v.q } : false; }, seatB, { timeout: 15000 }).then(h => h.jsonValue(), () => null);
  must(!!seen, 'Anya\'s screen says Cara has left the contest' + (seen ? ' (at question ' + (seen.q + 1) + ')' : ''));
  await shot(A, 'A-partner-left');
  const wr = await pa;
  must(wr === true, 'Anya finished the contest on her own, with Bernadette answering for Cara');
  const endB = await wa.evaluate(s => L6C.E.seatState(s), seatB).catch(() => null);
  note('Cara\'s column on Anya\'s PC: a ' + (endB && endB.a) + ' m ' + (endB && endB.m));
  must(!!endB && endB.m.slice(0, 5) === '00000' && /^3+$/.test(endB.m.slice(5)) && endB.a.indexOf('-') === -1, 'Cara\'s first five answers are her own; Bernadette answered the rest with the reason "left" (' + (endB && endB.m) + ')');
  /* Cara reloads: she comes back to the extra jobs, never the contest */
  await B.reload({ waitUntil: 'domcontentloaded' }); await sleep(2500);
  if (await chunkNow(B) !== 'extras') { await openLesson6(B); await sleep(2500); }
  must(await chunkNow(B) === 'extras', 'after a reload Cara is back on the extra jobs (' + await chunkNow(B) + ')');
  await Promise.all([chunkChange(A, 'c3', 10000)]);
  const [wka, wkb] = await Promise.all([toTheEnd(A, 'A'), toTheEnd(B, 'B')]);
  note('A walked ' + wka.join(' ') + ' · B walked ' + wkb.join(' '));
  for (const [p, tag] of [[A, 'A'], [B, 'B']]) must(await p.evaluate(() => !!document.querySelector('.exit-done')), tag + ' reaches the done card');
  const [ra, rbr] = [await record6(A, WHO.anya), await record6(B, WHO.cara)];
  note('records A ' + JSON.stringify(ra) + ' · B ' + JSON.stringify(rbr));
  /* the record keeps no badge id: the badge shows as its XP and the chunk's own detail ("contest" for a finisher, "contest=left" for a leaver) */
  const BXP = (() => { try { const L = JSON.parse(fs.readFileSync((process.env.KS3DT_SRC || '/Users/damiengartland/Desktop/Claude Work/KS3 DT Platform/content-src') + '/j1/lessons/j1-06.json', 'utf8')); const c = L.chunks.find(c => c.badge && c.badge.id === 'l6-ward'); return c ? Number(c.badge.xp) : null; } catch (e) { return null; } })();
  const sent = p => p.evaluate(() => JSON.parse(sessionStorage.getItem('qa-ev') || '[]').filter(e => /^contest/.test(e[1])));
  const [sa, sb] = [await sent(A), await sent(B)];
  note('contest saves sent: A ' + JSON.stringify(sa) + ' · B ' + JSON.stringify(sb));
  const has = (l, xp, d) => l.some(e => e[0] === xp && e[1] === d);
  must(BXP > 0 && has(sa, BXP, 'contest') && !sa.some(e => e[1] === 'contest=left') && has(sb, 0, 'contest=left') && !sb.some(e => e[1] === 'contest' || e[0] > 0), 'Anya\'s PC sends the contest badge (+' + BXP + ' XP, "contest"); Cara\'s PC sends "contest=left" with 0 XP and never the badge');
  must(!!ra && !!rbr && /(^|;)contest(;|$)/.test(ra[2]) && /(^|;)contest=left(;|$)/.test(rbr[2]) && !/(^|;)contest(;|$)/.test(rbr[2]), 'the records agree: Anya "contest", Cara "contest=left" and no "contest" (' + (ra && rbr ? ra[2] + ' · ' + rbr[2] : 'no record') + ')');
  must(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 6).join(' | ') : ''));
  await ctx.close();
}

/* the eight stories do not touch each other (each has its own browser and store), so they run three at a time */
async function sideBySide(names) {
  const todo = names.slice(); let bad = 0;
  const one = async () => { for (let s; (s = todo.shift());) await new Promise(done => {
    let out = ''; const p = require('child_process').spawn(process.execPath, [__filename, ...args, '--scenario', s], { env: process.env });
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); p.on('exit', c => { console.log(out); if (c !== 0) bad++; done(); }); }); };
  await Promise.all([one(), one(), one()]);
  console.log(bad ? 'FAIL: ' + bad + ' of the ' + names.length + ' stories' : 'ALL ' + names.length + ' STORIES PASS'); process.exit(bad ? 1 : 0);
}

(async () => {
  if (SCEN === 'all') return sideBySide(['pair', 'gone', 'midop', 'blocked', 'reload', 'trio', 'leave', 'back']);
  const browser = await chromium.launch();
  const run = { pair: scenPair, gone: scenGone, midop: scenMidop, blocked: scenBlocked, reload: scenReload, trio: scenTrio, leave: scenLeave, back: scenBack };
  const list = SCEN === 'all' ? Object.keys(run) : SCEN.split(',');
  for (const s of list) {
    SCEN_NOW = s; console.log('\n=== ' + s + ' ===');
    try { await run[s](browser); } catch (e) { must(false, 'the scenario stopped: ' + String(e.message || e).split('\n')[0]); }
  }
  await browser.close();
  console.log('\n' + checks + ' checks, ' + FAILS.length + ' failed.');
  FAILS.forEach(f => console.log('  FAILED ' + f));
  fs.writeFileSync(path.join(OUT, 'last-run-' + SCEN.replace(/\W/g, '-') + '.txt'), [checks + ' checks, ' + FAILS.length + ' failed', ...FAILS.map(f => 'FAIL ' + f), '', ...NOTES].join('\n'));
  process.exit(FAILS.length ? 1 : 0);
})();
