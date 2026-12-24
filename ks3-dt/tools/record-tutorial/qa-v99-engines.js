/* qa-v99-engines.js  (V99, from the 28 Nov 2026 paired live walk of J3 L3)

   THREE FAULTS, ONE PAIR OF TEST PUPILS (orla + katie, Demo-10A, local FakeServer):

   E27  THE SLOWER PUPIL SAW THE REVEAL BEFORE SHE LOCKED IN. Anya locked round 1;
        Jarlath's screen at once showed "What it really printed" and "YOU undefined".
        The duel's maybeReveal() asked whether the PARTNER was in, never whether SHE was.
        Gate: A locks, B waits 4 s without locking -> B has no reveal and no "undefined";
        then B locks -> both reveal, and B's own row shows B's own pick.
   E29  THE PARTNER'S THREE-LINE PICK ARRIVED ON ONE LINE. The option
        "Opening Night\nCurtain Up\nLast Bus Home" crossed the channel, the server turned
        the line breaks into spaces, and her row showed a different option from the one
        her partner picked (and judged it against the real output as that other option).
        Gate: A picks the three-line option; on B the partner row reads exactly that,
        line breaks and all, and is marked right/wrong the same way A's own row is.
   E35  "SEND MY CARD" NEVER STOPPED ASKING. After the card was sent the page asked the
        server for the partner's card every 2.5 s, for the rest of the lesson, if the
        partner never sent one. Gate: A sends her card, then moves on; for 8 s after
        that no 'pairBlob' call leaves the page.

   CONTROL: the same run with engines.js + app.js from main @ 30f109f9 (V98, the build
   the walk found these on) must FAIL E27, E29 and E35, or the gate proves nothing.

   Usage: node qa-v99-engines.js          (starts its own static server on 8135)
          KS3DT_V99_CTL_REF=<ref>         to move the control's pinned ref
          ONLY=now|ctl                    to run one half */
const path = require('path');
const { spawn, execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..');
const PORT = +(process.env.KS3DT_OWN_PORT || 8135);
const BASE = 'http://localhost:' + PORT + '/ks3-dt/platform/index.html?class=Demo-10A&as=';
const CTL_REF = process.env.KS3DT_V99_CTL_REF || '30f109f9';
const ONLY = process.env.ONLY || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const THREE = 'Opening Night\nCurtain Up\nLast Bus Home';
const ENGINE_OK = [
  'import random',
  'playlist = ["Echo", "Bravo", "Delta", "Alpha", "Charlie"]',
  'playlist.append("Foxtrot")',
  'playlist.remove("Echo")',
  'print("Tonight: " + random.choice(playlist))',
  'playlist.sort()',
  'print("Now Playing - Top 3")',
  'for song in playlist[0:3]:',
  '    print(song)'
].join('\n');

let PASS = 0; const FAILS = [];
function check(c, m) { if (c) { PASS++; console.log('  PASS  ' + m); } else { FAILS.push(m); console.log('  FAIL  ' + m); } }
const gitShow = rel => execSync('git -C "' + ROOT + '" show ' + CTL_REF + ':' + rel, { maxBuffer: 40 * 1024 * 1024 }).toString('utf8');

async function openPupil(ctx, who, old) {
  const page = await ctx.newPage();
  page.__errs = [];
  page.on('pageerror', e => page.__errs.push(e.message));
  if (old) {
    const eng = gitShow('ks3-dt/platform/engines.js'), app = gitShow('ks3-dt/platform/app.js');
    await page.route(/\/platform\/(engines|app)\.js(\?.*)?$/, r => r.fulfill({
      status: 200, contentType: 'application/javascript',
      body: /engines\.js/.test(r.request().url()) ? eng : app }));
  }
  /* every server call is counted, by name, from the first script on */
  await page.addInitScript(() => {
    window.__calls = [];
    const hook = () => {
      if (!window.App || !window.App.call || window.App.call.__wrapped) return;
      const real = window.App.call;
      window.App.call = function (name, req) { window.__calls.push({ n: name, op: req && req.op, t: Date.now() }); return real.apply(this, arguments); };
      window.App.call.__wrapped = true;
    };
    setInterval(hook, 50);
  });
  await page.goto(BASE + who, { waitUntil: 'domcontentloaded' });
  await sleep(2200);
  return page;
}

async function seed(page) {
  await page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev'));
    const now = Math.floor((Date.now() - 1767225600000) / 60000);
    db.locks = db.locks || {}; db.locks['Demo-10A'] = db.locks['Demo-10A'] || {};
    for (const n of ['1', '2', '3']) db.locks['Demo-10A'][n] = { u: now, on: 1 };
    db.cfg['Demo-10A'] = db.cfg['Demo-10A'] || {};
    db.cfg['Demo-10A'].pairing = { on: 1 };
    localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  });
}

async function toPart(page, id) {
  await page.evaluate(i => {
    App.state.chunkIdx = App.state.chunks.findIndex(c => c.id === i);
    App.remountChunk();
  }, id);
  await sleep(900);
}

async function openMatch(page) {
  await page.evaluate(() => { const b = document.querySelector('.intro-skip'); if (b) b.click(); });
  await sleep(600);
  await page.evaluate(() => App.openLesson('j3-03'));
  await sleep(3000);
  await toPart(page, 'match');
  await page.evaluate(() => {
    const b = Array.from(document.querySelectorAll('.chunk-host button')).find(x => /Start the Match|Take my seat/i.test(x.textContent));
    if (b) b.click();
  });
}

/* through the waiting card and the matched pop, to round 1 on both */
async function toRoundOne(pages) {
  for (let i = 0; i < 60; i++) {
    let ready = 0;
    for (const p of pages) {
      const has = await p.evaluate(() => {
        if (document.querySelector('.duel-card[data-round="0"]')) return true;
        const vis = e => e && e.offsetParent !== null && !e.disabled;
        const b = Array.from(document.querySelectorAll('.pair-pop button')).find(vis);
        if (b) b.click();
        return false;
      });
      if (has) ready++;
    }
    if (ready === pages.length) return true;
    await sleep(700);
  }
  return false;
}

const pick = (page, v) => page.evaluate(val => {
  const b = Array.from(document.querySelectorAll('.duel-card .duel-option')).find(o => o.getAttribute('data-v') === val);
  if (!b) return false;
  b.click();
  return true;
}, v);
const lock = page => page.evaluate(() => { const b = document.querySelector('.duel-card .duel-lock'); if (b && !b.disabled) b.click(); return !!b; });
const cardState = page => page.evaluate(() => {
  const c = document.querySelector('.duel-card');
  const rv = c && c.querySelector('.duel-reveal');
  const rows = Array.from(document.querySelectorAll('.duel-card .duel-pred')).map(r => ({
    mine: r.classList.contains('is-mine'),
    right: r.classList.contains('is-right') ? 1 : (r.classList.contains('is-wrong') ? 0 : null),
    text: (r.querySelector('.duel-pred-text') || {}).innerText || ''
  }));
  return { round: c ? c.getAttribute('data-round') : null, revealUp: !!(rv && !rv.hidden),
    preds: rows, undef: /undefined/.test(c ? c.innerText : ''),
    nextUp: !!document.querySelector('.duel-card .duel-next') };
});
async function waitPreds(page, n, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const s = await cardState(page);
    if (s.preds.length >= n) return s;
    await sleep(300);
  }
  return cardState(page);
}

async function run(label, old, browser) {
  console.log('\n== ' + label + ' ==');
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 681 } });
  const A = await openPupil(ctx, 'orla', old);
  await seed(A);
  await A.reload({ waitUntil: 'domcontentloaded' }); await sleep(2200);
  const B = await openPupil(ctx, 'katie', old);
  await openMatch(A); await openMatch(B);
  const both = await toRoundOne([A, B]);
  check(both, label + ': both pupils reach round 1 of the Prediction Match, paired');
  if (!both) {
    for (const [p, t] of [[A, 'A'], [B, 'B']]) console.log('   [' + t + '] ' + JSON.stringify(await p.evaluate(() =>
      ({ lesson: App.state.lesson && App.state.lesson.id, ci: App.state.chunkIdx, pairing: App.state.pairing,
         st: !!(window.PairKit && PairKit.st),
         text: (document.querySelector('.chunk-host') || document.body).innerText.replace(/\s+/g, ' ').slice(0, 300),
         pop: Array.from(document.querySelectorAll('.pair-pop')).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 120)) }))));
    await ctx.close(); return;
  }
  const paired = await Promise.all([A, B].map(p => p.evaluate(() => !!(window.PairKit && PairKit.st))));
  check(paired[0] && paired[1], label + ': PairKit has a pair on both pages');

  /* ---- E27 + E29: round 1. A picks the three-line option and locks first. ---- */
  await sleep(800);
  const optsA = await A.evaluate(() => Array.from(document.querySelectorAll('.duel-card .duel-option')).map(o => o.getAttribute('data-v')));
  const pickA = optsA.find(v => v === THREE);
  const pickB = optsA.find(v => v !== THREE && v.indexOf('\n') === -1);
  check(!!pickA && !!pickB, label + ': round 1 offers the three-line option (' + JSON.stringify(optsA) + ')');
  await pick(A, pickA); await sleep(300); await lock(A);
  await sleep(4000);
  const b1 = await cardState(B);
  check(!b1.revealUp, label + ': E27 B has NOT locked, so B sees no reveal 4 s after A locked (reveal up: ' + b1.revealUp + ')');
  check(!b1.undef, label + ': E27 B\'s card shows no "undefined"');
  await pick(B, pickB); await sleep(300); await lock(B);
  const sA = await waitPreds(A, 2, 15000), sB = await waitPreds(B, 2, 15000);
  check(sA.preds.length === 2 && sB.preds.length === 2, label + ': both reveal once both have locked (' + sA.preds.length + ', ' + sB.preds.length + ')');
  const bMine = sB.preds.find(r => r.mine), bTheirs = sB.preds.find(r => !r.mine), aMine = sA.preds.find(r => r.mine);
  check(!!bMine && bMine.text === pickB, label + ': E27 B\'s own row shows B\'s own pick (' + JSON.stringify(bMine && bMine.text) + ')');
  check(!sB.undef && !sA.undef, label + ': E27 no "undefined" on either reveal');
  check(!!bTheirs && bTheirs.text === THREE, label + ': E29 B sees A\'s three-line pick with its line breaks (' + JSON.stringify(bTheirs && bTheirs.text) + ')');
  check(!!bTheirs && !!aMine && bTheirs.right === aMine.right, label + ': E29 A\'s pick is judged the same on both screens (A: ' +
    (aMine && aMine.right) + ', on B: ' + (bTheirs && bTheirs.right) + ')');

  /* ---- E35: A builds the Playlist Engine, sends her card, moves on ---- */
  await toPart(A, 'engine');
  await A.evaluate(() => { const b = document.querySelector('.chunk-host .pye-start'); if (b) b.click(); });
  await sleep(800);
  await A.evaluate(c => {
    const ta = document.querySelector('.chunk-host .pye-code');
    if (!ta) return;
    ta.value = c; ta.dispatchEvent(new Event('input', { bubbles: true }));
  }, ENGINE_OK);
  await sleep(400);
  await A.evaluate(() => {
    const b = Array.from(document.querySelectorAll('.chunk-host button')).find(x => /^\s*RUN/i.test(x.textContent) && !x.disabled);
    if (b) b.click();
  });
  let sendUp = false;
  for (let i = 0; i < 40 && !sendUp; i++) { await sleep(500); sendUp = await A.evaluate(() => !!document.querySelector('.chunk-host .pye-send-card')); }
  check(sendUp, label + ': E35 the working program shows "Send my card"');
  if (sendUp) {
    await sleep(800);
    await A.evaluate(() => document.querySelector('.chunk-host .pye-send-card').click());
    await sleep(6000);
    const whileThere = await A.evaluate(() => window.__calls.filter(c => c.n === 'pairBlob' && c.op === 'get').length);
    check(whileThere >= 1, label + ': E35 while the card is on screen it asks for the partner\'s card (' + whileThere + ' asks)');
    await A.evaluate(() => App.nextChunk());
    await sleep(1500);
    const t0 = Date.now();
    await sleep(8000);
    const after = await A.evaluate(t => window.__calls.filter(c => c.n === 'pairBlob' && c.t > t).length, t0);
    check(after === 0, label + ': E35 after she moves on, no pairBlob call for 8 s (' + after + ' calls)');
  }
  /* ---- E36: extras Job 2 (a click-the-lines card). B builds the list, then the
     spare line print(playlist.reverse()), and runs it: the console shows None, and the
     card names that trap in its own words instead of the general "Not yet". ---- */
  await toPart(B, 'extras');
  await B.evaluate(() => { const j = document.querySelector('.chunk-host .pyrun-job[data-job="j3x3-reverse"]'); if (j) j.click(); });
  await sleep(1200);
  for (const si of ['0', '3']) {
    await B.evaluate(s => { const l = document.querySelector('.chunk-host .pyt-list .pyrun-line[data-si="' + s + '"]'); if (l) l.click(); }, si);
    await sleep(500);
  }
  await B.evaluate(() => { const r = document.querySelector('.chunk-host .pyrun-run'); if (r && !r.disabled) r.click(); });
  let noneSay = '';
  for (let i = 0; i < 40 && !noneSay; i++) {
    await sleep(500);
    noneSay = await B.evaluate(() => { const v = document.querySelector('.chunk-host .pyrun-verdict:not([hidden]) .pyrun-vsay'); return v ? v.textContent : ''; });
  }
  check(/printed None/.test(noneSay), label + ': E36 extras Job 2 run that prints None names the None trap (' + JSON.stringify(noneSay.slice(0, 80)) + ')');
  const errs = A.__errs.concat(B.__errs);
  check(errs.length === 0, label + ': no page errors' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  await ctx.close();
}

(async () => {
  console.log('qa-v99-engines (control ref ' + CTL_REF + ')');
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  let browser;
  const before = { pass: 0, fails: [] };
  try {
    const { chromium } = require('./node_modules/playwright');
    browser = await chromium.launch({ headless: true });
    if (ONLY !== 'ctl') await run('NOW', false, browser);
    before.pass = PASS; before.fails = FAILS.slice();
    if (ONLY !== 'now') {
      const p0 = PASS, f0 = FAILS.length;
      await run('CONTROL ' + CTL_REF, true, browser);
      /* the control's own lines are not the verdict; whether it FAILED the three is */
      const ctlFails = FAILS.slice(f0);
      PASS = p0; FAILS.length = f0;
      const hit = k => ctlFails.some(f => f.indexOf(k) !== -1);
      check(hit('E27'), 'CONTROL fails E27 (the reveal before she locks) - the fault the walk found');
      check(hit('E29'), 'CONTROL fails E29 (three lines squashed to one)');
      check(hit('E35'), 'CONTROL fails E35 (the card poll never stops)');
      check(hit('E36'), 'CONTROL fails E36 (a None run gets only the general Not yet)');
    }
  } catch (e) {
    check(false, 'harness threw: ' + e.message);
  } finally {
    if (browser) await browser.close();
    srv.kill();
  }
  console.log('\nCHECKS RUN: ' + (PASS + FAILS.length) + '   PASSED: ' + PASS + '   FAILED: ' + FAILS.length);
  if (FAILS.length) { FAILS.forEach(f => console.log('  FAILED: ' + f)); process.exit(1); }
  console.log('ALL V99 ENGINE CHECKS PASSED');
})();
