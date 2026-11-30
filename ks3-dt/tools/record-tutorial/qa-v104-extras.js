#!/usr/bin/env node
/* qa-v104-extras.js — THE NEW EXTRA JOBS IN J1 L2–L5 AND J3 L4 (V104, 29 Nov 2026).
 *
 * His ask, 29 Nov: "I want everything completely built and sorted in this run. So if
 * that means creating new activities, then create them and build them." Five lessons
 * had no way to fill the hour after the core. V104 gives each one an Extra jobs screen
 * (the items engine's extrasMode, DFM 265: optional, no points, a way out on every
 * screen). This gate holds the five to that law, from the content AND from the engine
 * mounted on a real page:
 *
 *   (1) the extras chunk sits after the core work and straight before the Exit Check;
 *   (2) it is an items chunk with extrasMode, 0 minutes and NO badge (no points);
 *   (3) four jobs of five questions, four answers each, every question keyed, the key's
 *       right answer is options[0] (the cold-read packets were judged on that claim),
 *       and every key has its reason;
 *   (4) mounted: the hub says what it is before it lists what to click, lists four jobs,
 *       and carries "Nearly time up?";
 *   (5) every question of every job, clicked: a wrong answer says "Not this time." and
 *       shows the right one; a right answer says "Correct."; both show the key's reason;
 *       the way out (back + finish) is there on every question;
 *   (6) the job's end card scores it, Back returns to the list with the job ticked, and
 *       when all four are done the hub promotes "Finish the rest of the lesson";
 *   (7) Finish from INSIDE a half-done job goes on with no badge and no points;
 *   (8) review mode opens the zone live with the review line first.
 *
 * CONTROLS (each must FAIL the check it guards, or the check is vacuous):
 *   - origin/main's packed J1 L2 has no extras chunk: check (1)-(3) must fail on it;
 *   - a planted key whose right answer is not options[0]: check (3) must fail;
 *   - the same chunk with extrasMode removed must NOT draw the extras hub.
 *
 *   node qa-v104-extras.js           (content-src must be in its V104 state)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('./node_modules/playwright');

const REPO = path.resolve(__dirname, '..', '..', '..');
const ENGINES = path.join(REPO, 'ks3-dt', 'platform', 'engines.js');
const STYLE = path.join(REPO, 'ks3-dt', 'platform', 'style.css');
const SRC = process.env.KS3DT_SRC ||
  path.join(process.env.HOME, 'Desktop/Claude Work/KS3 DT Platform/content-src');

let failures = 0;
const check = (ok, m) => { console.log((ok ? '  PASS  ' : '  FAIL  ') + m); if (!ok) failures++; };
const control = (fired, m) => { console.log((fired ? '  CTRL  ' : '  FAIL  ') + 'CONTROL: ' + m); if (!fired) failures++; };

const LESSONS = [
  { id: 'j1-02', year: 'j1', prefix: 'e12' },
  { id: 'j1-03', year: 'j1', prefix: 'e13' },
  { id: 'j1-04', year: 'j1', prefix: 'e14' },
  { id: 'j1-05', year: 'j1', prefix: 'e15' },
  { id: 'j3-04', year: 'j3', prefix: 'e34' }
];
const load = (L) => JSON.parse(fs.readFileSync(path.join(SRC, L.year, 'lessons', L.id + '.json'), 'utf8'));

/* (1)-(3) from the content alone. Returns a list of faults (empty = sound). */
function structural(L, lesson) {
  const f = [];
  const ids = (L.chunks || []).map(c => c.id);
  const xi = ids.indexOf('extras');
  if (xi === -1) { f.push('no extras chunk'); return f; }
  if (ids[xi + 1] !== 'exit') f.push('extras is not straight before the Exit Check (next is ' + ids[xi + 1] + ')');
  if (xi < 1) f.push('extras comes before any core work');
  const c = L.chunks[xi], cfg = c.config || {};
  if (c.engine !== 'items') f.push('engine is ' + c.engine + ', not items');
  if (cfg.extrasMode !== true) f.push('extrasMode is not set');
  if (Number(c.minutes || 0) !== 0) f.push('minutes is ' + c.minutes + ', not 0');
  if (c.badge) f.push('the extras chunk carries a badge (it must pay nothing)');
  ['kicker', 'title', 'intro', 'reviewIntro', 'finishLabel', 'backLabel', 'scoreTick', 'scoreLine',
    'doneSay', 'allDoneLabel', 'allDoneSay', 'job', 'help'].forEach(k => {
    if (!String(cfg[k] || '').trim()) f.push('config.' + k + ' is empty');
  });
  if (!Array.isArray(cfg.showMe) || !cfg.showMe.length) f.push('no showMe');
  const jobs = cfg.jobs || [];
  if (jobs.length !== 4) f.push(jobs.length + ' jobs, not 4');
  const seen = {};
  jobs.forEach((j, ji) => {
    if (!j.id || !j.title || !j.whiff) f.push('job ' + ji + ' lacks id/title/whiff');
    const items = j.items || [];
    if (items.length !== 5) f.push('job ' + j.id + ' has ' + items.length + ' questions, not 5');
    items.forEach(it => {
      if (seen[it.id]) f.push('question id ' + it.id + ' used twice'); seen[it.id] = 1;
      if (lesson && String(it.id).slice(0, 3) !== lesson.prefix) f.push(it.id + ' does not start ' + lesson.prefix);
      if (!String(it.stem || '').trim()) f.push(it.id + ' has no stem');
      const o = it.options || [];
      if (o.length !== 4 || o.some(x => !String(x).trim())) f.push(it.id + ' does not have four answers');
      if (new Set(o.map(String)).size !== o.length) f.push(it.id + ' repeats an answer');
      const k = (L.keys || {})[it.id];
      if (!k) { f.push(it.id + ' has no key'); return; }
      if (Number(k.a) !== 0) f.push(it.id + ' key says answer ' + k.a + ', not options[0]');
      if (!String(k.explain || '').trim()) f.push(it.id + ' key has no reason');
    });
  });
  const promise = JSON.stringify(cfg).match(/\b(\d+\s*XP|bonus|extra points|earn points)\b/i);
  if (promise) f.push('an extras string promises points: ' + promise[0]);
  return f;
}

async function makePage(browser, engineSrc) {
  const pg = await browser.newPage({ viewport: { width: 1366, height: 681 } });
  const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message)));
  await pg.goto('about:blank');
  await pg.addStyleTag({ path: STYLE });
  await pg.evaluate(() => {
    window.App = {
      esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
      asset: p => p,
      armButton: (b, fn) => { if (b) b.onclick = fn; },
      toast: () => {}
    };
  });
  await pg.addScriptTag({ content: engineSrc });
  return { pg, errs };
}

/* markItem is the app's own local path (app.js markItem): the key's `a` against her choice */
const MOUNT = `(function(chunk, keys, review){
  window.__nexted = 0; window.__badges = 0; window.__saves = [];
  document.body.innerHTML = '<div id="host"></div>';
  var host = document.getElementById('host');
  window.Engines.items.mount(host, chunk, {
    chunk: chunk, review: !!review, catchup: false,
    awardBadge: function () { window.__badges++; return Promise.resolve({ ok: true }); },
    next: function () { window.__nexted++; },
    saveEvent: function (p) { window.__saves.push(p); return Promise.resolve({ ok: true }); },
    markItem: function (id, choice) {
      var k = keys[id];
      if (!k) return Promise.resolve({ ok: false });
      return Promise.resolve({ ok: true, correct: Number(choice) === Number(k.a), correctIdx: Number(k.a), explain: String(k.explain || '') });
    }
  });
  return true;
})`;

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function hubState(pg) {
  return pg.evaluate(() => {
    const hub = document.querySelector('.xj-hub');
    if (!hub) return null;
    const lead = hub.querySelector('.intro-lead');
    const list = hub.querySelector('.pyrun-jobs');
    return {
      leadFirst: !!(lead && list && (lead.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING)),
      leadText: Array.from(hub.querySelectorAll('.intro-lead')).map(p => p.textContent).join('\n\n'),
      jobs: Array.from(hub.querySelectorAll('.xj-job')).map(b => ({ id: b.getAttribute('data-job'), done: b.classList.contains('done'), tick: (b.querySelector('.pyrun-job-tick') || {}).textContent || '' })),
      finish: (hub.querySelector('.xj-finish') || {}).textContent || '',
      finishPrimary: !!hub.querySelector('.xj-finish.primary-btn'),
      allDoneSay: (hub.querySelector('.pyrun-alldone-say') || {}).textContent || ''
    };
  });
}

async function runLesson(browser, eng, lesson) {
  console.log('\n— ' + lesson.id + ' —');
  const L = load(lesson);
  const faults = structural(L, lesson);
  check(faults.length === 0, lesson.id + ' content: extras after the core, before the Exit Check; extrasMode, 0 minutes, no badge; 4 jobs × 5 questions, four answers, keyed options[0] with a reason' +
    (faults.length ? ' — ' + faults.slice(0, 6).join('; ') : ''));
  if (faults.length) return;
  const chunk = L.chunks.find(c => c.id === 'extras');
  const cfg = chunk.config;
  const { pg, errs } = await makePage(browser, eng);
  await pg.evaluate(MOUNT + '(' + JSON.stringify(chunk) + ',' + JSON.stringify(L.keys) + ', false)');
  await sleep(50);
  let h = await hubState(pg);
  check(!!h, 'the extras hub draws');
  if (!h) { await pg.close(); return; }
  check(h.leadFirst && h.leadText.trim() === cfg.intro.trim(), 'the hub says what it is (the intro) before it lists the jobs');
  check(h.jobs.length === 4 && h.jobs.every((j, i) => j.id === cfg.jobs[i].id && !j.done), 'the hub lists the four jobs, none ticked');
  check(h.finish.trim() === cfg.finishLabel && !h.finishPrimary, 'the hub carries "' + cfg.finishLabel + '" as a quiet way out');

  let everyQ = true, verdicts = true, reasons = true, wayOut = true, reveal = true, scored = true, backs = true, ticks = true;
  for (let ji = 0; ji < cfg.jobs.length; ji++) {
    const job = cfg.jobs[ji];
    await pg.click('.xj-job[data-job="' + job.id + '"]');
    await sleep(30);
    const kick = await pg.evaluate(() => (document.querySelector('.xj-run .q-card .xj-kicker') || {}).textContent || '');
    if (kick !== job.title) { everyQ = false; console.log('    job ' + job.id + ': kicker "' + kick + '"'); }
    let right = 0;
    for (let qi = 0; qi < job.items.length; qi++) {
      const it = job.items[qi];
      const key = L.keys[it.id];
      await sleep(380); /* past the runner's 350 ms ghost-click guard */
      const goRight = qi !== 0; /* the first question of each job is answered WRONG */
      const want = goRight ? String(it.options[Number(key.a)]) : String(it.options.find((o, i) => i !== Number(key.a)));
      const st = await pg.evaluate((want) => {
        const card = document.querySelector('.xj-run .q-card');
        const row = document.querySelector('.xj-rowcard');
        const out = { stem: (card && card.querySelector('.q-stem') || {}).textContent || '',
          back: !!(row && row.querySelector('.xj-back') && !row.querySelector('.xj-back').disabled),
          finish: !!(row && row.querySelector('.xj-finish') && !row.querySelector('.xj-finish').disabled) };
        const norm = s => String(s).replace(/`/g, '').replace(/\s+/g, ' ').trim();
        const btn = Array.from(card ? card.querySelectorAll('.q-opt') : []).find(b => {
          const t = b.cloneNode(true); const l = t.querySelector('.q-letter'); if (l) l.remove();
          return norm(t.textContent) === norm(want);
        });
        out.found = !!btn;
        if (btn) btn.click();
        return out;
      }, want);
      if (!st.found) { everyQ = false; console.log('    ' + it.id + ': answer "' + want + '" not on screen'); break; }
      if (!st.back || !st.finish) { wayOut = false; console.log('    ' + it.id + ': way out missing'); }
      await sleep(40);
      const fb = await pg.evaluate(() => {
        const f = document.querySelector('.xj-run .q-feedback');
        return f && !f.hidden ? { cls: f.className, verdict: (f.querySelector('.q-verdict') || {}).textContent || '',
          explain: (f.querySelector('.q-explain') || {}).textContent || '', btn: (f.querySelector('button') || {}).textContent || '',
          reveal: !!document.querySelector('.xj-run .q-opt.reveal') } : null;
      });
      if (!fb) { everyQ = false; console.log('    ' + it.id + ': no feedback shown'); break; }
      const okVerdict = goRight ? (/good/.test(fb.cls) && fb.verdict === 'Correct.') : (/bad/.test(fb.cls) && fb.verdict === 'Not this time.');
      if (!okVerdict) { verdicts = false; console.log('    ' + it.id + ': verdict "' + fb.verdict + '" (' + fb.cls + ')'); }
      if (!goRight && !fb.reveal) { reveal = false; console.log('    ' + it.id + ': the right answer was not shown after a wrong one'); }
      const norm = s => String(s).replace(/`/g, '').replace(/\s+/g, ' ').trim();
      if (!fb.explain || norm(fb.explain) !== norm(key.explain)) { reasons = false; console.log('    ' + it.id + ': reason shown "' + fb.explain.slice(0, 60) + '"'); }
      if (goRight) right++;
      const last = qi === job.items.length - 1;
      if (fb.btn.trim() !== (last ? 'Finish' : 'Next')) { everyQ = false; console.log('    ' + it.id + ': button "' + fb.btn + '"'); }
      await pg.click('.xj-run .q-feedback button');
      await sleep(30);
    }
    const done = await pg.evaluate(() => {
      const d = document.querySelector('.xj-done');
      return d ? { h: (d.querySelector('h2') || {}).textContent || '', backPrimary: !!d.querySelector('.xj-back.primary-btn'), finish: !!d.querySelector('.xj-finish') } : null;
    });
    const wantLine = cfg.scoreLine.replace('{right}', right).replace('{total}', job.items.length);
    if (!done || done.h !== wantLine || !done.backPrimary || !done.finish) { scored = false; console.log('    job ' + job.id + ' end card: ' + JSON.stringify(done)); continue; }
    await pg.click('.xj-done .xj-back');
    await sleep(30);
    h = await hubState(pg);
    if (!h) { backs = false; console.log('    job ' + job.id + ': Back did not return to the list'); break; }
    const tick = cfg.scoreTick.replace('{right}', right).replace('{total}', job.items.length);
    const me = h.jobs.find(j => j.id === job.id);
    if (!me || !me.done || me.tick !== tick) { ticks = false; console.log('    job ' + job.id + ': tick ' + JSON.stringify(me)); }
  }
  check(everyQ, 'every question of every job opens under its job\'s name and can be answered (20 questions)');
  check(verdicts, 'a wrong answer says "Not this time." and a right one says "Correct." (the keys match the answers)');
  check(reveal, 'after a wrong answer the right one is shown');
  check(reasons, 'every question shows its key\'s reason after the click');
  check(wayOut, 'Back and "Nearly time up?" are on every question');
  check(scored, 'each job ends on a card that scores it, with Back as the main button');
  check(backs && ticks, 'Back returns to the list and the finished job carries its score tick');
  check(!!h && h.finishPrimary && h.finish.trim() === cfg.allDoneLabel && h.allDoneSay.trim() === cfg.allDoneSay,
    'with all four done, the list promotes "' + cfg.allDoneLabel + '"');
  check((await pg.evaluate(() => [window.__nexted, window.__badges, window.__saves.length])).join() === '0,0,0',
    'nothing has moved on, paid or saved while she worked through the jobs');

  /* (7) time up from INSIDE a half-done job */
  await pg.evaluate(MOUNT + '(' + JSON.stringify(chunk) + ',' + JSON.stringify(L.keys) + ', false)');
  await sleep(30);
  await pg.click('.xj-job[data-job="' + cfg.jobs[1].id + '"]');
  await sleep(400);
  await pg.click('.xj-rowcard .xj-finish');
  await sleep(80);
  const fin = await pg.evaluate(() => ({ n: window.__nexted, b: window.__badges, s: window.__saves }));
  check(fin.n === 1 && fin.b === 0 && fin.s.every(p => !p || !Number(p.xp)),
    'Finish from inside a half-done job goes on to the rest of the lesson, no badge and no points');

  /* (8) review mode */
  await pg.evaluate(MOUNT + '(' + JSON.stringify(chunk) + ',' + JSON.stringify(L.keys) + ', true)');
  await sleep(30);
  const rv = await hubState(pg);
  check(!!rv && rv.leadText.startsWith(cfg.reviewIntro) && rv.jobs.length === 4,
    'review mode opens the zone live, the review line first');
  check(errs.length === 0, 'no page errors' + (errs.length ? ' — ' + errs.slice(0, 2).join(' | ') : ''));
  await pg.close();
}

(async () => {
  console.log('qa-v104-extras — the new Extra jobs in J1 L2–L5 and J3 L4\n');
  const eng = fs.readFileSync(ENGINES, 'utf8');

  /* CONTROL 1: the lesson as it shipped before V104 */
  let mainL = null;
  try {
    mainL = JSON.parse(execFileSync('git', ['-C', REPO, 'show', 'origin/main:ks3-dt/content/j1/lessons/j1-02.json'],
      { encoding: 'utf8', maxBuffer: 40 * 1024 * 1024 }));
  } catch (e) { /* reported below */ }
  control(!!mainL && structural(mainL, LESSONS[0]).length > 0,
    'origin/main\'s J1 L2 (before V104) fails the content check — it has no Extra jobs');

  /* CONTROL 2: a planted key that points away from options[0] */
  const planted = load(LESSONS[0]);
  const pid = planted.chunks.find(c => c.id === 'extras').config.jobs[0].items[0].id;
  planted.keys[pid] = Object.assign({}, planted.keys[pid], { a: 2 });
  control(structural(planted, LESSONS[0]).some(f => f.indexOf(pid) === 0),
    'a planted key whose right answer is not options[0] is caught');

  const browser = await chromium.launch({ headless: true });
  try {
    /* CONTROL 3: without extrasMode the same chunk must not draw the extras hub */
    const plain = JSON.parse(JSON.stringify(load(LESSONS[0]).chunks.find(c => c.id === 'extras')));
    delete plain.config.extrasMode;
    const { pg } = await makePage(browser, eng);
    await pg.evaluate(MOUNT + '(' + JSON.stringify(plain) + ',{}, false)').catch(() => {});
    await sleep(50);
    control(!(await pg.$('.xj-hub')), 'the same chunk without extrasMode does not draw the extras hub');
    await pg.close();

    for (const lesson of LESSONS) await runLesson(browser, eng, lesson);
  } finally {
    await browser.close();
  }
  console.log('\n' + (failures ? failures + ' FAILED' : 'qa-v104-extras: ALL GREEN'));
  process.exit(failures ? 1 : 0);
})();
