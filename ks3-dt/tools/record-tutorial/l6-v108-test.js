#!/usr/bin/env node
/* J1 L6 V108 — the 1 Dec 2026 live walk of the contest and the operation, one gate per fault, each with a control
   run against the files at git HEAD (V107) that MUST fail.
   STRING GATES (no browser):
     HELP STEPS (S1)  every "Stuck? Show me" list in cstrings.js (and the find job's "Look for" lines) is 1 to 3 steps;
                      each step is 10 words or fewer once filled, starts with a verb, and a "Press ..." step names a
                      real button (or {btn}, filled with the button's own words).
     CAPS (C1)        no shouting capitals in lines.js, lines2.js, cstrings.js or xjobs.js (PC, CPU, RAM, GB, USB, OS
                      and the like are fine); no name.toUpperCase() in ui2.js; no text-transform:uppercase in
                      contest.html or operation.html.
     STOP (X1)        the hub's intro says "says stop", in lower case.
   BROWSER GATES (Playwright on --base, default http://localhost:8151):
     CONTEST HELP (S1) the help a pupil sees is the one for the question's type and her mode (part, mcq, order; solo,
                      team), and the answer screen's help names its button.
     CONTEST COVER (S1 + P1) at 1366x625, 1366x681, 1024x768 and the lesson's frame sizes 1366x484, 1366x540, 1024x627,
                      a solo contest is played to round 3 and a team one to round 2: on the first part question, the
                      R2Q1 question (Choose one), the R2Q1, R3Q1 and R3Q2 answer screens (Press this) and the order
                      question, with the help open and with the ring shown after 40 s idle, the tag covers no line of
                      words, button or picture, the help strip covers nothing but the top bar it stands in for, and
                      the thing to click is ringed.
     EXTRAS COVER (S1) the three extra jobs (the real PC's photo, the customers, your own PC) at the same sizes: the
                      same, and the photo's top and the question line sit below the help strip.
     TOUR (T1)        every step of the table's tour is 10 words or fewer: on her own, with a partner, in a three.
     DONE (N1)        the done card counts only the jobs she found; the ones the patient told her are said apart.
   node tools/record-tutorial/l6-v108-test.js [--base http://localhost:8151] [--shots <dir>] [--only strings|contest|extras|op]
   Exit 1 on any failure. */
'use strict';
const pw = require('/Users/damiengartland/Sites/ols-digital-skills/ks3-dt/tools/record-tutorial/node_modules/playwright');
const path = require('path'), fs = require('fs'), vm = require('vm'), { execSync } = require('child_process');
const args = process.argv.slice(2);
const arg = k => (args.indexOf(k) !== -1 ? args[args.indexOf(k) + 1] : null);
const BASE = arg('--base') || 'http://localhost:8151';
const SHOTS = arg('--shots'); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const ONLY = arg('--only');
const ROOT = path.join(__dirname, '../../..');
const L6 = path.join(ROOT, 'ks3-dt/platform/assets/l6');
const CONTEST = BASE + '/ks3-dt/platform/assets/l6/contest.html';
const OPPAGE = BASE + '/ks3-dt/platform/assets/l6/operation.html';
const headCache = {};
function head(f) { if (f in headCache) return headCache[f]; let t = null; try { t = execSync('git show HEAD:ks3-dt/platform/assets/l6/' + f, { cwd: ROOT, maxBuffer: 8e6, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch (e) { t = null; } return (headCache[f] = t); }
function cur(f) { return fs.readFileSync(path.join(L6, f), 'utf8'); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hash = o => '#' + encodeURIComponent(JSON.stringify(o));
const results = [];
function ok(name, pass, note) { results.push({ name, pass: !!pass, note: note || '' }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (note ? '  — ' + note : '')); }
function control(name, failed, note) { results.push({ name: 'CONTROL ' + name, pass: !!failed, note: failed ? 'the gate caught it' + (note ? ': ' + note : '') : 'THE GATE DID NOT CATCH IT' }); console.log((failed ? 'PASS CONTROL ' : 'FAIL CONTROL ') + name + '  — ' + (failed ? 'the gate caught it' + (note ? ': ' + note : '') : 'THE GATE DID NOT CATCH IT')); }

/* ---------- loading the string files from text (now, or as they were at HEAD) ---------- */
function ctx() { const sb = {}; sb.window = sb; sb.globalThis = sb; return vm.createContext(sb); }
function loadS(src) { const c = ctx(); vm.runInContext(src, c); return c.L6C_STRINGS; }
function loadLines(src1, src2) { const c = ctx(); vm.runInContext(src1 + '\n;window.LINES = LINES;', c); vm.runInContext(src2, c); return c.LINES; }
function W(s) { return (String(s || '').match(/[A-Za-z0-9][A-Za-z0-9'’\-]*/g) || []).length; }
function walk(x, p, f) { if (typeof x === 'string') f(x, p); else if (Array.isArray(x)) x.forEach((v, k) => walk(v, p + '[' + k + ']', f)); else if (x && typeof x === 'object') Object.keys(x).forEach(k => { if (k !== 'REWRITES') walk(x[k], p + '.' + k, f); }); }

/* =================== HELP STEPS (S1) =================== */
const VERBS = ['Read', 'Press', 'Click', 'Wait', 'Watch', 'Score', 'Remember', 'Use', 'Agree', 'Put', 'Sit', 'Play', 'Look', 'Go', 'Do'];
const FILL = { btn: 'See the first computer', name: 'Aoife and Niamh', me: 'Bernadette', his: 'her', His: 'Her', pro: 'she', partner: 'Aoife' };
function fillIn(s) { return String(s).replace(/\{(\w+)\}/g, (m, k) => (FILL[k] != null ? FILL[k] : m)); }
function labelsOf(S, L) { /* every short label the pages show on a button: a leaf string of 6 words or fewer, no full stop */
  const out = new Set(['Next', 'Next customer']);
  const add = s => { s = String(s).trim(); if (s && W(s) <= 6 && !/[.?!:]$/.test(s) && /^[A-Z]/.test(s) && !/\{/.test(s)) out.add(s); };
  walk(S, 'S', add); if (L && L.ui2) walk(L.ui2, 'U', add);
  return out;
}
function helpLists(S) { /* every Show me list: arrays of strings under S.help, plus the find job's "Look for" lines (each is step 1 of that job's list) */
  const lists = [];
  (function rec(x, p) { if (Array.isArray(x) && x.every(v => typeof v === 'string')) lists.push({ p, steps: x }); else if (Array.isArray(x)) x.forEach((v, k) => rec(v, p + '[' + k + ']')); else if (x && typeof x === 'object') Object.keys(x).forEach(k => rec(x[k], p + '.' + k)); })(S.help, 'help');
  if (S.find && S.find.where) Object.keys(S.find.where).forEach(k => lists.push({ p: 'find.where.' + k + ' + help.find[1]', steps: [S.find.where[k], S.help.find[1]] }));
  return lists;
}
function helpGate(S, L) {
  const bad = [], labels = labelsOf(S, L);
  helpLists(S).forEach(({ p, steps }) => {
    if (steps.length < 1 || steps.length > 3) bad.push(p + ': ' + steps.length + ' steps');
    steps.forEach((raw, k) => {
      const s = fillIn(raw), n = W(s), first = (s.match(/^[A-Za-z]+/) || [''])[0];
      if (n > 10) bad.push(p + '[' + k + '] ' + n + ' words: ' + s);
      if (VERBS.indexOf(first) === -1) bad.push(p + '[' + k + '] does not start with a verb: ' + s);
      if (first === 'Press') {
        const rest = String(raw).replace(/^Press\s+/, '').replace(/\.$/, '');
        rest.split(' or ').forEach(alt => {
          const named = alt.indexOf('{btn}') === 0 || [...labels].some(l => alt.indexOf(l) === 0 || alt.indexOf('the button "' + l) === 0);
          if (!named) bad.push(p + '[' + k + '] "Press" names no button: ' + raw);
        });
      }
    });
  });
  return bad;
}

/* =================== CAPS (C1) and STOP (X1) =================== */
const CAPS_OK = /^(PC|PCs|CPU|RAM|GB|USB|OS|SSD|GPU|PSU|HDD|UDP|XP|ID|TV|MB|TB|KB|GHz|MHz|DT|ICT|AI|LED|DVD|CD|A|I)$/;
function stripC(t) { return t.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/^\s*\/\/.*$/mg, ' '); }
function capsGate(src) { /* src: { lines, lines2, cstrings, xjobs, ui2, contestHtml, operationHtml } (text) */
  const hits = [];
  const shout = (s, p) => (String(s).match(/\b[A-Z][A-Z]+\b/g) || []).forEach(w => { if (!CAPS_OK.test(w)) hits.push(p + ': ' + w + ' :: ' + String(s).slice(0, 70)); });
  walk(loadLines(src.lines, src.lines2), 'LINES', shout);
  walk(loadS(src.cstrings), 'S', shout);
  const re = /'((?:[^'\\\n]|\\.)*)'/g; let m; const xt = stripC(src.xjobs);
  while ((m = re.exec(xt))) if (/\s/.test(m[1]) && /[a-z]/.test(m[1])) shout(m[1], 'xjobs.js');
  if (/\.name\.toUpperCase\(\)|\(\)\.name\)?\.toUpperCase\(\)/.test(stripC(src.ui2)) || /toUpperCase\(\)/.test(stripC(src.ui2))) hits.push('ui2.js: a name in capitals (toUpperCase)');
  if (/text-transform\s*:\s*uppercase/i.test(stripC(src.contestHtml))) hits.push('contest.html: text-transform:uppercase');
  if (/text-transform\s*:\s*uppercase/i.test(stripC(src.operationHtml))) hits.push('operation.html: text-transform:uppercase');
  return hits;
}
function stopGate(S) { const t = String(S.hub && S.hub.intro || ''); const bad = []; if (/\bSTOP\b/.test(t)) bad.push('hub.intro shouts STOP: ' + t); if (!/says stop/.test(t)) bad.push('hub.intro does not say "says stop": ' + t); return bad; }

function stringGates() {
  const NOW = { lines: cur('lines.js'), lines2: cur('lines2.js'), cstrings: cur('cstrings.js'), xjobs: cur('xjobs.js'), ui2: cur('ui2.js'), contestHtml: cur('contest.html'), operationHtml: cur('operation.html') };
  const HEAD = { lines: head('lines.js'), lines2: head('lines2.js'), cstrings: head('cstrings.js'), xjobs: head('xjobs.js'), ui2: head('ui2.js'), contestHtml: head('contest.html'), operationHtml: head('operation.html') };
  const S = loadS(NOW.cstrings), L = loadLines(NOW.lines, NOW.lines2), SH = loadS(HEAD.cstrings), LH = loadLines(HEAD.lines, HEAD.lines2);
  let b = helpGate(S, L);
  ok('HELP STEPS every Show me list is 1–3 steps, each ≤ 10 words, verb first, a Press step names its button (' + helpLists(S).length + ' lists)', !b.length, b.slice(0, 6).join(' | '));
  b = helpGate(SH, LH); control('HELP STEPS cstrings.js at HEAD', b.length > 0, b.length + ' faults, e.g. ' + (b[0] || ''));
  b = helpGate(Object.assign({}, S, { help: Object.assign({}, S.help, { notice: ['Press the big button.'] }) }), L); control('HELP STEPS a Press step that names no real button', b.length > 0);
  b = capsGate(NOW);
  ok('CAPS no shouting capitals in lines.js, lines2.js, cstrings.js, xjobs.js; no toUpperCase name; no uppercase CSS', !b.length, b.slice(0, 6).join(' | '));
  b = capsGate(HEAD); control('CAPS the files at HEAD', b.length > 0, b.length + ' hits, e.g. ' + (b[0] || ''));
  b = stopGate(S); ok('STOP the hub intro says "says stop" in lower case', !b.length, b.join(' | ') || S.hub.intro);
  b = stopGate(SH); control('STOP cstrings.js at HEAD', b.length > 0, b[0] || '');
}

/* =================== browser: what covers what =================== */
/* runs in the page: every line of words, button and picture on the screen (clipped by scrolling parents and the
   window), then what the tag and the help strip sit on. o.under: selectors the help strip stands in for (the top bar). */
function measureFn(o) {
  const Wd = innerWidth, Ht = innerHeight, memo = new Map();
  const gone = e => { for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.opacity === '0') return true; } return getComputedStyle(e).visibility === 'hidden'; };
  function vis(e, r) {
    let L = Math.max(0, r.left), T = Math.max(0, r.top), R = Math.min(Wd, r.right), B = Math.min(Ht, r.bottom);
    for (let p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      let c = memo.get(p); if (c === undefined) { const cs = getComputedStyle(p); c = /(auto|scroll|hidden|clip)/.test(cs.overflowX + ' ' + cs.overflowY) ? p.getBoundingClientRect() : null; memo.set(p, c); }
      if (c) { L = Math.max(L, c.left); T = Math.max(T, c.top); R = Math.min(R, c.right); B = Math.min(B, c.bottom); }
    }
    return R - L > 1 && B - T > 1 ? { left: L, top: T, right: R, bottom: B } : null;
  }
  const obs = [], rg = document.createRange(), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) {
    if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (!e || e.closest('script, style, #tag') || gone(e)) continue;
    rg.selectNodeContents(n);
    for (const r of rg.getClientRects()) { if (r.width < 1 || r.height < 1) continue; const v = vis(e, r); if (v) obs.push({ r: v, e, what: '"' + n.nodeValue.trim().slice(0, 28) + '"' }); }
  }
  document.querySelectorAll('button, input, select, textarea, img, canvas, video, svg').forEach(e => {
    if (e.closest('#tag') || (e.tagName.toLowerCase() === 'svg' && e.parentElement && e.parentElement.closest('svg')) || gone(e)) return;
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return; const v = vis(e, r);
    if (v) obs.push({ r: v, e, what: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ' "' + String(e.textContent || e.getAttribute('alt') || '').trim().slice(0, 20) + '"' });
  });
  const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  const tg = document.getElementById('tag'), tOn = !!tg && getComputedStyle(tg).display !== 'none' && tg.offsetWidth > 0;
  const tr = tOn ? tg.getBoundingClientRect() : null;
  const hp = document.getElementById('help'), hOn = !!hp && !hp.hidden && hp.offsetHeight > 0, hr = hOn ? hp.getBoundingClientRect() : null;
  const tagHits = tOn ? obs.filter(x => hit(tr, x.r)).map(x => x.what) : [];
  const helpHits = hOn ? obs.filter(x => !x.e.closest('#help') && !(o.under || []).some(s => x.e.closest(s)) && hit(hr, x.r)).map(x => x.what) : [];
  const below = (o.below || []).map(sel => { const e = document.querySelector(sel); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null; const r = e.getBoundingClientRect(); return { sel, top: Math.round(r.top), ok: !hOn || r.top >= hr.bottom - 1, onScreen: r.top < Ht && r.bottom > 0 }; }).filter(Boolean);
  return { tag: tOn ? tg.textContent : '', tagRect: tr && [Math.round(tr.left), Math.round(tr.top), Math.round(tr.width), Math.round(tr.height)], tagHits, help: hOn, helpBottom: hr && Math.round(hr.bottom), helpHits, spots: document.querySelectorAll('.spot').length,
    helpText: hOn ? [...document.querySelectorAll('#helpText li')].map(l => l.textContent) : [], below };
}
async function routeHead(p) {
  await p.route(/\/assets\/l6\/[^/?#]+\.(js|html|css)(\?[^#]*)?$/, r => {
    const f = new URL(r.request().url()).pathname.split('/').pop(), t = head(f);
    if (t == null) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ status: 200, contentType: /html$/.test(f) ? 'text/html' : /css$/.test(f) ? 'text/css' : 'application/javascript', body: t });
  });
}
async function shiftClock(p, ms) { await p.evaluate(ms => { window.__sh = (window.__sh || 0) + ms; if (!window.__dn) { window.__dn = Date.now; Date.now = () => window.__dn() + window.__sh; } }, ms); }

/* =================== CONTEST =================== */
const SIZES = [[1366, 625], [1366, 681], [1024, 768], [1366, 484], [1366, 540], [1024, 627]];
async function contestRun(browser, o) {
  /* o: { w, h, team, headFiles, upTo (question index of the last target), shots } → list of findings */
  const S = loadS(o.headFiles ? head('cstrings.js') : cur('cstrings.js')), SN = loadS(cur('cstrings.js'));
  const c = await browser.newContext({ viewport: { width: o.w, height: o.h } }), p = await c.newPage(), errs = [], out = [];
  p.on('pageerror', e => errs.push(e.message));
  if (o.headFiles) await routeHead(p);
  const H = { stage: 'contest', seat: 'A', seats: ['A'], room: '', seed: 'v108' + o.w + o.h, names: ['Aoife Testpupil'] }; if (o.team) H.contest = { v: 1, mode: 'team' };
  await p.goto(CONTEST + hash(H)); await p.waitForFunction(() => document.title === 'ready' && window.L6C && L6C.E, null, { timeout: 15000 }).catch(() => {});
  await sleep(700);
  const md = o.team ? 'team' : 'solo';
  const targets = [
    { name: 'Q1 part question', when: s => s.q === 0 && !s.rev && s.acts.includes('pick'), help: SN.help.q.part[md] },
    { name: 'R2Q1 question (Choose one)', when: s => s.q === 6 && !s.rev && s.acts.includes('pick'), help: SN.help.q.mcq[md], shot: 'contest-mcq-help' },
    { name: 'R2Q1 answer screen (Press this)', when: s => s.q === 6 && s.rev && s.acts.includes('next'), help: SN.help.reveal.map(l => l.replace('{btn}', SN.rev.next)), shot: 'contest-r2q1-answer' },
    { name: 'R3Q1 answer screen', when: s => s.q === 9 && s.rev && s.acts.includes('next'), help: SN.help.reveal.map(l => l.replace('{btn}', SN.rev.next)) },
    { name: 'R3Q2 answer screen', when: s => s.q === 10 && s.rev && s.acts.includes('next'), help: SN.help.reveal.map(l => l.replace('{btn}', SN.rev.next)) },
    { name: 'R3 order question', when: s => s.q === 11 && !s.rev && s.acts.includes('lock'), help: SN.help.q.order[md], shot: 'contest-order-help' }
  ].filter((t, k) => k <= (o.upTo == null ? 99 : o.upTo));
  const done = new Set();
  for (let step = 0; step < 400 && done.size < targets.length; step++) {
    await sleep(250);
    const s = await p.evaluate(() => { const v = L6C.E.view(); return { q: v.q, rev: !!v.revealed, acts: [...document.querySelectorAll('#card [data-act]')].filter(b => b.offsetParent && !b.disabled).map(b => b.dataset.act) }; }).catch(() => null);
    if (!s) continue;
    const t = targets.find(t => !done.has(t.name) && t.when(s));
    if (t) {
      done.add(t.name); await sleep(400);
      await p.click('#helpBtn'); await sleep(500);
      const m = await p.evaluate(measureFn, { under: ['#top'] });
      if (o.shots && t.shot) await p.screenshot({ path: path.join(o.shots, t.shot + '-' + o.w + 'x' + o.h + (o.team ? '-team' : '') + '.png') });
      out.push({ where: t.name + ', help open', m, helpWant: t.help });
      await p.click('#helpBtn').catch(() => {}); await sleep(250);
      await shiftClock(p, 45000); await sleep(1300);
      const m2 = await p.evaluate(measureFn, { under: ['#top'] });
      if (o.shots && t.shot === 'contest-r2q1-answer') await p.screenshot({ path: path.join(o.shots, t.shot + '-idle-' + o.w + 'x' + o.h + '.png') });
      out.push({ where: t.name + ', ringed after 40 s idle', m: m2 });
      await p.mouse.move(2, 2); await p.evaluate(() => document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
      continue;
    }
    const go = ['next', 'noticeok', 'lock', 'pick', 'filmgo', 'introgo', 'filmplay', 'start'].find(a => s.acts.includes(a));
    if (!go) continue;
    await p.evaluate(a => { const b = [...document.querySelectorAll('#card [data-act="' + a + '"]')].find(x => x.offsetParent && !x.disabled); if (b) b.click(); }, go);
    if (go === 'filmplay') { await shiftClock(p, 60000); await sleep(600); }
  }
  const missed = targets.filter(t => !done.has(t.name)).map(t => t.name);
  await c.close();
  return { out, errs, missed, S };
}
function judge(o, label) { /* findings → faults */
  const f = [];
  o.out.forEach(x => {
    if (x.m.tagHits.length) f.push(label + ' ' + x.where + ': tag "' + x.m.tag + '" covers ' + x.m.tagHits.slice(0, 3).join(', '));
    if (x.m.helpHits.length) f.push(label + ' ' + x.where + ': help strip covers ' + x.m.helpHits.slice(0, 3).join(', '));
    if (!x.m.spots) f.push(label + ' ' + x.where + ': nothing ringed');
    (x.m.below || []).forEach(b => { if (!b.ok) f.push(label + ' ' + x.where + ': ' + b.sel + ' top ' + b.top + ' is above the help strip foot ' + x.m.helpBottom); });
    if (x.helpWant && JSON.stringify(x.m.helpText) !== JSON.stringify(x.helpWant)) f.push(label + ' ' + x.where + ': help says ' + JSON.stringify(x.m.helpText).slice(0, 90) + ' not ' + JSON.stringify(x.helpWant).slice(0, 90));
  });
  o.missed.forEach(t => f.push(label + ' never reached ' + t));
  o.errs.forEach(e => f.push(label + ' page error ' + e));
  return f;
}
async function contestGates(browser) {
  const runs = [];
  SIZES.forEach(([w, h]) => runs.push({ w, h, team: false, shots: SHOTS && w === 1366 && h === 625 ? SHOTS : null }));
  [[1366, 625], [1366, 484]].forEach(([w, h]) => runs.push({ w, h, team: true, upTo: 2 }));
  const res = await Promise.all(runs.map(r => contestRun(browser, r)));
  const faults = [], tagStats = { shown: 0, hidden: 0 };
  res.forEach((x, k) => { const r = runs[k]; faults.push(...judge(x, r.w + 'x' + r.h + (r.team ? ' team' : ' solo'))); x.out.forEach(y => { if (/Choose|Press/.test(y.m.tag)) tagStats.shown++; else tagStats.hidden++; }); });
  const nChecks = res.reduce((a, x) => a + x.out.length, 0);
  ok('CONTEST HELP + COVER ' + nChecks + ' screens (6 sizes solo to the order question, 2 sizes team to R2Q1): help per type and mode, tag and help strip cover no words, button or picture, the thing to click ringed', !faults.length, faults.slice(0, 6).join(' | ') + (faults.length > 6 ? ' … +' + (faults.length - 6) : '') || ('tag shown on ' + tagStats.shown + ', ring alone on ' + tagStats.hidden));
  const ctl = await Promise.all([{ w: 1366, h: 484, headFiles: true, upTo: 2 }, { w: 1366, h: 625, headFiles: true, upTo: 2 }].map(r => contestRun(browser, r)));
  const cf = []; ctl.forEach((x, k) => cf.push(...judge(x, 'HEAD ' + [1366, 1366][k] + 'x' + [484, 625][k])));
  control('CONTEST HELP + COVER contest.html, contest-ui.js and cstrings.js at HEAD', cf.length > 0, cf.length + ' faults, e.g. ' + cf.filter(x => /covers/.test(x)).slice(0, 2).join(' | '));
}

/* =================== EXTRAS =================== */
async function extraRun(browser, o) {
  const S = loadS(cur('cstrings.js'));
  const c = await browser.newContext({ viewport: { width: o.w, height: o.h } }), p = await c.newPage(), errs = [], out = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/\/vendor\/firebase-[a-z-]+\.js/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  if (o.headFiles) await routeHead(p);
  const title = S.hub.jobs.filter(j => j.id === o.stage)[0].title;
  await p.goto(OPPAGE + hash({ stage: o.stage, seat: 'A', seats: ['A'], extras: { back: S.hub.back, finish: S.hub.finish, title } }));
  await p.waitForFunction(() => document.title === 'ready', null, { timeout: 15000 }).catch(() => {});
  await p.evaluate(() => { if (window.OPLAYER) OPLAYER.setIdle(20000); }); await sleep(700);
  const below = { find: ['#xphoto img', '#xask'], customers: ['#xneed', '#xstat'], own: ['#xfimg', '#xfact'] }[o.stage];
  const missed = [], seen = sel => p.evaluate(s => { const e = document.querySelector(s); return !!(e && !e.hidden && e.offsetParent); }, sel);
  async function reach(sel, what) { if (!(await seen(sel))) missed.push(o.stage + ' ' + what + ' (' + sel + ' not on the screen)'); }
  async function look(name, shot) {
    await p.click('#helpBtn'); await sleep(500);
    const m = await p.evaluate(measureFn, { under: ['#xtop'], below });
    if (o.shots && shot) await p.screenshot({ path: path.join(o.shots, shot + '-' + o.w + 'x' + o.h + '.png') });
    out.push({ where: o.stage + ' ' + name + ', help open', m });
    await p.click('#helpBtn').catch(() => {}); await sleep(250);
    await shiftClock(p, 45000); await sleep(900);
    out.push({ where: o.stage + ' ' + name + ', ringed after 40 s idle', m: await p.evaluate(measureFn, { under: ['#xtop'], below: [] }) });
    await p.evaluate(() => document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  }
  if (o.stage === 'find') {
    await look('first part', 'extra-realpc-help');
    for (let k = 0; k < 7; k++) { /* find each part where its box is */
      const ok2 = await p.evaluate(PN => { const t = document.getElementById('xask').textContent; const B = window.OPFIND_BOX; const key = Object.keys(PN).sort((a, b) => PN[b].length - PN[a].length).find(k => t.indexOf(PN[k]) !== -1); if (!key) return false; const img = document.querySelector('#xphoto img').getBoundingClientRect(), b = B[key][0]; window.__pt = [img.left + (b[0] + b[2] / 2) / 100 * img.width, img.top + (b[1] + b[3] / 2) / 100 * img.height]; return true; }, S.parts);
      if (!ok2) break; const pt = await p.evaluate(() => window.__pt); await p.mouse.click(pt[0], pt[1]); await sleep(1700);
    }
    await reach('#xnext', 'the done screen after all seven parts'); await look('done (the button out)', null);
  } else if (o.stage === 'customers') {
    await look('first customer', 'extra-customers-help');
    await p.evaluate(r => { const b = document.querySelector('#xtray .xpart[data-p="' + r + '"]'); if (b) b.click(); }, S.cust ? S.cust.people[0].right : null).catch(() => {});
    await sleep(500); await reach('#xcnext', 'Next customer after the right part'); await look('right part, Next customer', null);
  } else {
    await look('first guess', 'extra-own-help');
    await p.evaluate(() => { const b = document.querySelector('#xfopts .xopt'); if (b) b.click(); }); await sleep(500);
    await reach('#xfnext', 'Next after a guess'); await look('real answer, Next', null);
  }
  await c.close();
  return { out, errs, missed };
}
async function extrasGates(browser) {
  const S = loadS(cur('cstrings.js'));
  if (!S.cust) S.cust = null;
  const runs = []; SIZES.forEach(([w, h]) => ['find', 'customers', 'own'].forEach(stage => runs.push({ w, h, stage, shots: SHOTS && w === 1366 && h === 625 ? SHOTS : null })));
  const res = []; for (let k = 0; k < runs.length; k += 6) res.push(...await Promise.all(runs.slice(k, k + 6).map(r => extraRun(browser, r))));
  const faults = []; res.forEach((x, k) => faults.push(...judge(x, runs[k].w + 'x' + runs[k].h)));
  const n = res.reduce((a, x) => a + x.out.length, 0);
  ok('EXTRAS COVER ' + n + ' screens (find, customers, own at 6 sizes): the photo top and the question line below the help strip; tag and strip cover no words, button or picture; the thing to click ringed', !faults.length, faults.slice(0, 6).join(' | ') + (faults.length > 6 ? ' … +' + (faults.length - 6) : ''));
  const ctl = await Promise.all([{ w: 1366, h: 625, stage: 'find', headFiles: true }, { w: 1366, h: 484, stage: 'own', headFiles: true }].map(r => extraRun(browser, r)));
  const cf = []; ctl.forEach((x, k) => cf.push(...judge(x, 'HEAD')));
  control('EXTRAS COVER operation.html, xjobs.js, extras.js and cstrings.js at HEAD', cf.length > 0, cf.length + ' faults, e.g. ' + cf.slice(0, 2).join(' | '));
}

/* =================== TOUR (T1) and DONE (N1) =================== */
async function tourSteps(browser, seats, headFiles) {
  const c = await browser.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/\/vendor\/firebase-[a-z-]+\.js/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  if (headFiles) await routeHead(p);
  const H = { stage: 'op', seat: 'A', seats, room: seats.length > 1 ? 'v108tour' : null, seed: 5 }; if (seats.length > 1) H.fallback = 1;
  await p.goto(OPPAGE + '?tour=1' + hash(H)); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 15000 }).catch(() => {});
  await sleep(700);
  const steps = [];
  for (let k = 0; k < 8; k++) {
    const s = await p.evaluate(() => ({ on: !!(window.OPUI && OPUI.tour && OPUI.tour.active()), say: (document.getElementById('toursay') || {}).textContent || '' }));
    if (!s.on) break; steps.push(s.say);
    await p.click('#tournext').catch(() => {}); await sleep(200);
  }
  await c.close();
  return { steps, errs };
}
function tourJudge(rs) { const f = []; rs.forEach(r => { if (!r.steps.length) f.push(r.label + ': no tour'); r.steps.forEach((s, k) => { if (W(s) > 10) f.push(r.label + ' step ' + (k + 1) + ' ' + W(s) + ' words: ' + s); }); r.errs.forEach(e => f.push(r.label + ' page error ' + e)); }); return f; }
async function doneCard(browser, headFiles, shots) {
  const c = await browser.newContext({ viewport: { width: 1366, height: 625 } }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/\/vendor\/firebase-[a-z-]+\.js/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  if (headFiles) await routeHead(p);
  await p.goto(OPPAGE + '?tour=0' + hash({ stage: 'op', seat: 'A', seats: ['A'], room: null, seed: 5 }));
  await p.waitForFunction(() => document.title === 'ready', null, { timeout: 15000 }).catch(() => {});
  await sleep(700);
  const t = await p.evaluate(() => {
    const E = OPUI.E, S = E.S;
    E.PARTS.forEach((part, k) => { S.parts[part].status = 'sealed'; S.parts[part].by = 'A'; S.parts[part].told = k < 2; S.parts[part].sealedAt = 1; });
    S.chart = E.PARTS.slice(); S.counts.A = 7; S.stage = 'done'; if (OPUI.tour && OPUI.tour.active()) OPUI.tour.end(); OPUI.render();
    const all = document.body.innerText, says7 = /\b7 of (the )?7 jobs found/i.test(all);
    return document.getElementById('donep').textContent + (says7 ? ' || the screen also says 7 of 7 jobs found' : '');
  }).catch(e => 'ERR ' + e.message);
  await sleep(600);
  if (shots) await p.screenshot({ path: path.join(shots, 'op-done-card-1366x625.png') });
  await c.close();
  return { t, errs };
}
async function opGates(browser) {
  const sets = [['solo', ['A']], ['pair', ['A', 'B']], ['three', ['A', 'B', 'C']]];
  const now = await Promise.all(sets.map(s => tourSteps(browser, s[1], false).then(r => Object.assign(r, { label: s[0] }))));
  let f = tourJudge(now);
  ok('TOUR every step ≤ 10 words, on her own, with a partner and in a three (' + now.map(r => r.label + ' ' + r.steps.length).join(', ') + ' steps)', !f.length, f.slice(0, 4).join(' | '));
  const old = await Promise.all(sets.map(s => tourSteps(browser, s[1], true).then(r => Object.assign(r, { label: 'HEAD ' + s[0] }))));
  f = tourJudge(old); control('TOUR lines2.js and ui2.js at HEAD', f.length > 0, f.slice(0, 2).join(' | '));
  const want = /^You found 5 of the 7 jobs\. Bernadette told you 2 jobs\.$/;
  const d = await doneCard(browser, false, SHOTS);
  ok('DONE five found and two told: "' + d.t + '"', want.test(d.t) && !d.errs.length, d.errs.join(' | '));
  const dh = await doneCard(browser, true, null);
  control('DONE ui2.js, lines2.js and cstrings.js at HEAD ("' + dh.t + '")', !want.test(dh.t));
}

(async () => {
  if (!ONLY || ONLY === 'strings') stringGates();
  if (!ONLY || ONLY !== 'strings') {
    const browser = await pw.chromium.launch();
    try {
      if (!ONLY || ONLY === 'op') await opGates(browser);
      if (!ONLY || ONLY === 'extras') await extrasGates(browser);
      if (!ONLY || ONLY === 'contest') await contestGates(browser);
    } finally { await browser.close(); }
  }
  const fails = results.filter(r => !r.pass).length;
  console.log(fails ? '\nl6-v108: ' + fails + ' FAILED of ' + results.length : '\nl6-v108: ALL ' + results.length + ' GATES PASS, ALL CONTROLS CAUGHT');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('ERR', e.stack || e.message); process.exit(2); });
