/* V108 · J1 Lesson 5 Press Night · the faults found on the 1 Dec live paired walk, one check each.
   Real platform page, real engines.js + app.js + packed lesson, at his window size (1366 x 625).
     S1/B1  after signing, her place is kept, Open my studio sits in view, one click takes it and shows it is working
     W1     the contracts page and a contract card hold 25 reading words or fewer
     C1     the brief chips are not in capitals (QA and XP stay)
     W2     the Studio Sprint card holds 25 reading words or fewer, steps held apart, no capitals beyond QA
     W4     the Press Night closing card holds 25 reading words or fewer
     H1     ship: after one miss the job says what to try; after two, Show me has 1 to 3 short steps and rings Carry on
     J1     the floor, the review desk, the V2 note, the filed note and the closing card each name their own job (14 words or fewer)
     R1     a reviewed game is marked on the marquee; its desk stops her before she types; no spaced hyphens in the words
     W5/S2  the build puzzle holds 25 reading words or fewer, and with Show me open the description stays in view, not under the help
     E1     a wrong build puzzle never gets "Nailed it."; the results card shows Part 2 and the right order
   Expected words come from the worktree lesson, so an old lesson cannot pass by matching itself.
   CONTROL=1 serves engines.js, app.js and the packed j1-05 lesson from git HEAD (before V108): every fix must go red.
   Screenshots (normal run only): ks3-dt/probes/v108-l5/
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/record-tutorial/l5-v108-test.js [--port=8163] [--ref=HEAD] */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..'), PORT = +arg('port', 8163), REF = arg('ref', 'HEAD'), CONTROL = process.env.CONTROL === '1';
const SHOTS = path.join(ROOT, 'ks3-dt/probes/v108-l5');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let PASS = 0; const FAILS = []; const RED = new Set();
const FIXES = ['S1/B1', 'W1', 'C1', 'W2', 'W4', 'H1', 'J1', 'R1', 'W5/S2', 'E1'];
const check = (fix, ok, msg) => {
  if (ok) { PASS++; console.log('  PASS  [' + fix + '] ' + msg); }
  else { FAILS.push(fix + ' ' + msg); RED.add(fix); console.log('  FAIL  [' + fix + '] ' + msg); }
};
const old = f => execFileSync('git', ['show', REF + ':ks3-dt/' + f], { cwd: ROOT, maxBuffer: 1 << 27 });
const OLD = CONTROL ? { 'engines.js': old('platform/engines.js'), 'app.js': old('platform/app.js'), 'j1-05.json': old('content/j1/lessons/j1-05.json') } : null;
const L5 = JSON.parse(fs.readFileSync(path.join(ROOT, 'ks3-dt/content/j1/lessons/j1-05.json'), 'utf8'));
const cfgOf = id => L5.chunks.find(c => c.id === id).config;
const W = s => (String(s || '').match(/[A-Za-z0-9][A-Za-z0-9'’\-]*/g) || []).length;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const shortSteps = st => Array.isArray(st) && st.length >= 1 && st.length <= 3 && st.every(s => W(s) <= 10);
const capsWords = (s, allow) => (String(s || '').match(/\b[A-Z]{2,}\b/g) || []).filter(w => (allow || []).indexOf(w) === -1);
const sentences = s => String(s || '').split(/\n+|(?<=[.!?:])\s+/).map(x => x.trim()).filter(Boolean);
const shot = async (page, name) => { if (!CONTROL) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name) }); } };

async function freshPage(browser) {
  const cx = await browser.createBrowserContext();
  const page = await cx.newPage(); await page.setViewport({ width: 1366, height: 625 });
  page.on('close', () => cx.close().catch(() => {}));
  page._errs = []; page.on('pageerror', e => page._errs.push(e.message));
  if (CONTROL) {
    await page.setRequestInterception(true);
    page.on('request', q => {
      const u = q.url();
      const m = u.match(/\/platform\/(engines\.js|app\.js)(\?|$)/);
      if (m) return q.respond({ status: 200, contentType: 'text/javascript', body: OLD[m[1]] });
      if (/\/content\/j1\/lessons\/j1-05\.json(\?|$)/.test(u)) return q.respond({ status: 200, contentType: 'application/json', body: OLD['j1-05.json'] });
      return q.continue();
    });
  }
  await page.evaluateOnNewDocument(() => {
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[download], a.step-link')) e.preventDefault(); }, true);
  });
  const url = `http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-8A&as=anya`;
  const ready = () => page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await ready();
  /* the in-page dev server keeps its own lesson locks: open lessons 1 to 5 there too, as qa-l5-gatefix does */
  await page.evaluate(() => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev'));
    const now = Math.floor((Date.now() - 1767225600000) / 60000) - 60;
    db.locks = db.locks || {}; db.locks['Demo-8A'] = db.locks['Demo-8A'] || {};
    for (const n of ['1', '2', '3', '4', '5']) db.locks['Demo-8A'][n] = { u: now, on: 1 };
    localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await ready();
  await sleep(600);
  return page;
}
async function openAt(page, part, before) {
  await page.evaluate(() => {
    const past = Date.now() - 3 * 864e5; App.state.locks = {}; App.state.me.L = {};
    (App.state.man.lessons || []).forEach(l => { App.state.locks[String(l.num)] = { u: past, on: 1 }; });
    App.state.absence = [];
    App.openLesson('j1-05', {});
  });
  await page.waitForFunction((p) => App.state.chunks && App.state.chunks.some(c => c.id === p), { timeout: 20000 }, part);
  await sleep(1800);
  if (before) await page.evaluate(before);
  await page.evaluate((p) => { const i = App.state.chunks.findIndex(c => c.id === p); App.state.chunkIdx = i - 1; App.nextChunk(); }, part);
  await sleep(1300);
}
async function enter(page, sel, tries) {
  for (let k = 0; k < (tries || 3); k++) {
    if (await page.$(sel)) return true;
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('#chunk-host .primary-btn')].find(x => x.offsetParent && !x.disabled);
      if (b) b.click();
    });
    await sleep(900);
  }
  return !!(await page.$(sel));
}
const words = page => page.evaluate(() => ({
  job: ((document.getElementById('job-text') || {}).textContent || '').trim(),
  steps: [...document.querySelectorAll('#showme-steps li')].map(l => l.textContent.trim())
}));
/* a real mouse click where the element is now, without scrolling it first */
async function clickInPlace(page, sel) {
  const r = await page.$eval(sel, e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await page.mouse.click(r.x, r.y);
}
async function clickText(page, re) {
  const h = await page.evaluateHandle((src) => [...document.querySelectorAll('#chunk-host button')].find(x => new RegExp(src, 'i').test(x.textContent) && x.offsetParent && !x.disabled) || null, re);
  const e = h.asElement(); if (!e) return false;
  await e.click(); return true;
}
/* is the element wholly in the room under the sticky job bar? */
const inRoom = (page, sel) => page.evaluate((sel) => {
  const e = document.querySelector(sel); if (!e) return { ok: false, why: 'missing' };
  const r = e.getBoundingClientRect(), jw = document.getElementById('job-wrap');
  const jr = (jw && !jw.hidden) ? jw.getBoundingClientRect() : null;
  const top = (jr && jr.top < innerHeight / 2) ? jr.bottom : 0;
  return { ok: r.height > 0 && r.top >= top - 1 && r.bottom <= innerHeight + 1, top: Math.round(r.top), bottom: Math.round(r.bottom), room: Math.round(top), vh: innerHeight };
}, sel);

/* the house reading-word count (qa-words-26nov): visible text in the part, not in a button, field, kicker or code face;
   a bench list (numbered steps at the bench) is held apart, at most 6 items of 10 words or fewer */
const BENCH = [['.ladder-setup', 'ol > li'], ['.af-steps', ':scope > li'], ['.case-intro-steps', ':scope > li'],
  ['.rally-rules', ':scope > li'], ['.gal-code-rules', ':scope > li'], ['.gal-code-eg', ':scope > span'], ['.rung-steps', ':scope > li']];
const reading = (page, scope) => page.evaluate(([scope, BENCH]) => {
  const host = document.querySelector(scope || '#chunk-host'); if (!host) return { text: '', bench: [] };
  const cs = e => getComputedStyle(e);
  const vis = e => !!e && !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && cs(e).visibility !== 'hidden' && cs(e).opacity !== '0';
  const SKIP = 'button,a,input,textarea,select,option,label.sr-only,video,code,pre,kbd,samp,.se-rows,.intro-kicker,.dossier-clearance,.dossier-top,[role=button],[aria-hidden=true],.sm-tag,.now-showing,' + BENCH.map(b => b[0]).join(',');
  const blocks = new Map();
  const tw = document.createTreeWalker(host, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) {
    const t = n.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue;
    const p = n.parentElement; if (!p || !vis(p) || p.closest(SKIP)) continue;
    if (/mono|courier|consolas|menlo/.test(cs(p).fontFamily.toLowerCase())) continue;
    const b = p.closest('p,li,h1,h2,h3,h4,figcaption,td,th,dd,dt,blockquote,div') || p;
    blocks.set(b, (blocks.get(b) || '') + ' ' + t);
  }
  const bench = [];
  for (const [box, item] of BENCH) for (const b of host.querySelectorAll(box)) {
    if (!vis(b)) continue;
    bench.push([...b.querySelectorAll(item)].filter(vis).map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
  }
  return { text: [...blocks.values()].map(s => s.trim()).join('\n'), bench };
}, [scope, BENCH]);
const longest = t => sentences(t).reduce((m, s) => W(s) > W(m) ? s : m, '');

/* ---------------- S1/B1, W1, C1: the contracts and signing ---------------- */
async function sign(browser) {
  const tag = 'contracts';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'sign');
    await enter(page, '.std-contract');
    await page.waitForSelector('.std-contract', { visible: true, timeout: 8000 });
    await sleep(600);
    await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
    await shot(page, '01-contracts.png');
    let rd = await reading(page);
    check('W1', W(rd.text) <= 25, `${tag}: the contracts page holds ${W(rd.text)} reading words (25 or fewer) ${JSON.stringify(rd.text.slice(0, 160))}`);
    const brief = await page.$$eval('.std-brief li', ls => ls.map(l => l.textContent.trim()));
    const caps = capsWords(brief.join(' '), ['QA', 'XP']);
    check('C1', brief.length > 0 && caps.length === 0, `${tag}: the brief chips are not in capitals ${JSON.stringify(brief)}`);
    const tiles = await page.$$eval('.std-contract-pitch', ls => ls.map(l => l.textContent.trim()));
    check('W1', tiles.length === 3 && tiles.every(t => W(t) <= 6), `${tag}: each contract tile is 6 words or fewer ${JSON.stringify(tiles)}`);

    await page.click('.std-contract'); await sleep(1200);
    await shot(page, '01b-contract-card.png');
    rd = await reading(page);
    check('W1', W(rd.text) <= 25, `${tag}: a contract card holds ${W(rd.text)} reading words (25 or fewer) ${JSON.stringify(rd.text.slice(0, 200))}`);
    check('W1', W(longest(rd.text)) <= 14, `${tag}: its longest sentence is ${W(longest(rd.text))} words ("${longest(rd.text)}")`);

    /* she scrolls down, types her studio name and signs */
    await page.click('#std-name'); await page.type('#std-name', 'Golden Otter', { delay: 30 });
    await sleep(300);
    const yBefore = await page.evaluate(() => scrollY);
    await page.click('.std-sign'); await sleep(1500);
    const yAfter = await page.evaluate(() => scrollY);
    const room = await inRoom(page, '.std-enter');
    await shot(page, '03-signed-open-studio.png');
    check('S1/B1', room.ok, `${tag}: after signing, Open my studio sits wholly in view under the job bar ${JSON.stringify(room)}`);
    check('S1/B1', !(yBefore > 40 && yAfter < 5), `${tag}: the page did not jump to the top (scroll ${yBefore} then ${yAfter})`);
    /* one real click where the button is, no scrolling first */
    if (!room.ok) await page.$eval('.std-enter', e => e.scrollIntoView({ block: 'center' }));
    await sleep(200);
    const idx0 = await page.evaluate(() => App.state.chunkIdx);
    await clickInPlace(page, '.std-enter');
    await sleep(120);
    const busy = await page.evaluate(() => { const b = document.querySelector('.std-enter'); return b ? { d: b.disabled, a: b.getAttribute('aria-busy'), t: b.textContent.trim() } : { gone: 1 }; });
    check('S1/B1', !!busy.gone || (busy.d === true && busy.a === 'true' && busy.t === cfgOf('sign').strings.enterBusy), `${tag}: the first click shows it is working ${JSON.stringify(busy)}`);
    let moved = false;
    /* the studio badge pops first on the real rail; then the lesson moves on */
    for (let k = 0; k < 25 && !moved; k++) { await sleep(200); moved = await page.evaluate((i0) => App.state.chunkIdx !== i0 || !document.querySelector('.std-enter') || !!document.querySelector('.badge-pop'), idx0); }
    check('S1/B1', moved, `${tag}: that one click opened the studio (badge or next part)`);
    check('S1/B1', page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);
  } catch (e) { check('S1/B1', false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

/* ---------------- W2: the Studio Sprint card ---------------- */
async function sprint(browser) {
  const tag = 'Studio Sprint';
  const page = await freshPage(browser);
  try {
    /* she arrives with a signed contract, as on the real rail */
    await openAt(page, 'build', () => { App.state.draft = App.state.draft || {}; App.state.draft.studio = { tpl: 'catch', sn: 'Golden Otter' }; });
    await page.waitForSelector('#chunk-host .intro-card', { visible: true, timeout: 8000 });
    await sleep(400);
    await shot(page, '02-studio-sprint.png');
    const rd = await reading(page);
    const steps = (rd.bench[0] || []);
    check('W2', W(rd.text) <= 25, `${tag}: the card holds ${W(rd.text)} reading words with its steps held apart (25 or fewer) ${JSON.stringify(rd.text)}`);
    check('W2', steps.length >= 1 && steps.length <= 6 && steps.every(s => W(s) <= 10), `${tag}: ${steps.length} steps of 10 words or fewer ${JSON.stringify(steps)}`);
    const all = rd.text + ' ' + steps.join(' ');
    check('W2', W(all) <= 35, `${tag}: everything on the card, steps included, is ${W(all)} words (35 or fewer)`);
    /* the small kicker label above every card is the house style (capitals by CSS), so it is left out, as the word count does */
    const card = await page.$eval('#chunk-host .intro-card', e => { const c = e.cloneNode(true); c.querySelectorAll('.intro-kicker').forEach(k => k.remove()); return c.textContent; });
    const w = await words(page);
    const caps = capsWords(card + ' ' + w.job + ' ' + w.steps.join(' '), ['QA', 'XP']);
    check('W2', caps.length === 0, `${tag}: no shouting capitals on the card or in Show me ${JSON.stringify(caps)}`);
    const sw = await page.evaluate(() => { const c = App.state.chunks.find(x => x.id === 'build').config; return JSON.stringify([c.showMe, c.help, c.stageJobs]); });
    const capsCfg = capsWords(sw, ['QA', 'XP', 'DT', 'OK', 'IN', 'BETA', 'STUDIO', 'NOTE', 'FOUND', 'BY']);
    check('W2', capsCfg.length === 0, `${tag}: the sprint help and steps say the kit, the blueprint and the QA desk in plain case ${JSON.stringify(capsCfg.slice(0, 6))}`);
    check('W2', page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);
  } catch (e) { check('W2', false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

/* ---------------- H1: ship, after one miss and after two ---------------- */
async function ship(browser) {
  const tag = 'ship';
  const cfg = cfgOf('ship');
  const page = await freshPage(browser);
  try {
    await openAt(page, 'ship', () => {
      const orig = App.call;
      App.call = function (a) {
        if (a === 'artifactCheck') return Promise.resolve({ ok: true, found: false });
        return orig.apply(App, arguments);
      };
    });
    await enter(page, '.af-card .rung-actions .primary-btn');
    const run = async () => {
      await page.waitForSelector('.af-card .rung-actions .primary-btn:not([disabled])', { visible: true, timeout: 10000 });
      await sleep(400); await page.click('.af-card .rung-actions .primary-btn'); await sleep(1100);
    };
    await run();
    let w = await words(page);
    check('H1', w.job === cfg.missStage.job, `${tag}: after one miss the job line says what to try ("${w.job}")`);
    check('H1', same(w.steps, cfg.missStage.showMe) && shortSteps(w.steps), `${tag}: and Show me has 1 to 3 steps of 10 words or fewer ${JSON.stringify(w.steps)}`);
    await run();
    w = await words(page);
    check('H1', w.job === cfg.failStage.job && W(w.job) <= 14, `${tag}: after two misses the job line names the way out ("${w.job}")`);
    check('H1', same(w.steps, cfg.failStage.showMe) && shortSteps(w.steps), `${tag}: Show me has 1 to 3 steps of 10 words or fewer ${JSON.stringify(w.steps)}`);
    await page.click('#job-help'); await sleep(900);
    const r = await page.evaluate(() => {
      const rs = [...document.querySelectorAll('.sm-ring')];
      const g = document.querySelector('.af-card .rung-actions .ghost-btn');
      return { n: rs.length, ok: rs.length === 1 && rs[0] === g, cls: rs.map(e => e.className).slice(0, 3), label: g ? g.textContent.trim() : '' };
    });
    const vis = await inRoom(page, '.af-card .rung-actions .ghost-btn');
    await shot(page, '04-ship-showme-two-fails.png');
    check('H1', r.ok && /Carry on without shipping/.test(r.label), `${tag}: Show me rings Carry on without shipping and nothing else ${JSON.stringify(r)}`);
    check('H1', vis.ok, `${tag}: the ringed button is in view under the help ${JSON.stringify(vis)}`);
    const note = await page.$eval('.af-skip-note', e => e.textContent.trim()).catch(() => '');
    check('H1', note === cfg.skipText && W(note) <= 14, `${tag}: the way-out note is short ("${note}")`);
    check('H1', page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);
  } catch (e) { check('H1', false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

/* ---------------- J1, R1, W4: Press Night, floor to closing card ---------------- */
async function press(browser) {
  const tag = 'Press Night';
  const cfg = cfgOf('press'), sj = cfg.stageJobs || {};
  const page = await freshPage(browser);
  try {
    await openAt(page, 'press', () => {
      window.__feed = { ok: true, given: 0, total: 4, studioCount: 3, myReviews: [], studios: [
        { sid: 'me', mine: true, sn: 'Golden Otter', gt: 'Apple Rush', gh: 'Catch the apples before they land.', rn: 0, tpl: 'catch' },
        { sid: 's2', sn: 'Studio Two', gt: 'Beetle Run', gh: 'Steer the beetle out of the maze.', rn: 0, tpl: 'maze' },
        { sid: 's3', sn: 'Studio Three', gt: 'Quiz Night', gh: 'Answer three questions.', rn: 1, tpl: 'quiz' }] };
      window.__posted = []; window.__toasts = [];
      const t0 = App.toast; App.toast = function (m) { window.__toasts.push(String(m)); return t0.apply(App, arguments); };
      const orig = App.call;
      App.call = function (a, p) {
        if (a === 'galleryFeed') return Promise.resolve(JSON.parse(JSON.stringify(window.__feed)));
        if (a === 'galleryPost') {
          if (window.__posted.indexOf(p.to) !== -1) return Promise.resolve({ ok: false, error: 'already-reviewed' });
          window.__posted.push(p.to); window.__feed.given++; window.__feed.total++;
          return Promise.resolve({ ok: true, given: window.__feed.given });
        }
        if (a === 'galleryOpen' || a === 'saveEvent' || a === 'awardBadge') return Promise.resolve({ ok: true });
        return orig.apply(App, arguments);
      };
    });
    await clickText(page, 'Onto the floor');
    await page.waitForSelector('.gal-marquee-card.clickable', { visible: true, timeout: 8000 });
    await sleep(900);
    let w = await words(page);
    check('J1', !!sj.floor && w.job === sj.floor.job && W(w.job) <= 14, `${tag}: the floor names its job ("${w.job}")`);
    check('J1', !!sj.floor && shortSteps(w.steps), `${tag}: the floor Show me has 1 to 3 short steps ${JSON.stringify(w.steps)}`);

    /* review the first game */
    const review = async (sid) => {
      await page.click(`.gal-marquee-card.clickable[data-sid="${sid}"]`); await sleep(900);
      await page.type('textarea[data-stem="like"]', 'I liked the way the beetle turns at every wall.', { delay: 2 });
      await page.type('textarea[data-stem="wonder"]', 'I wonder if a timer would make it more exciting.', { delay: 2 });
      await page.click('.gal-file-btn'); await sleep(1300);
    };
    await page.click('.gal-marquee-card.clickable[data-sid="s2"]'); await sleep(900);
    w = await words(page);
    check('J1', !!sj.desk && w.job === sj.desk.job && W(w.job) <= 14, `${tag}: the review desk names its own job ("${w.job}")`);
    check('J1', !!sj.desk && shortSteps(w.steps), `${tag}: the desk Show me has 1 to 3 short steps ${JSON.stringify(w.steps)}`);
    await page.type('textarea[data-stem="like"]', 'I liked the way the beetle turns at every wall.', { delay: 2 });
    await page.type('textarea[data-stem="wonder"]', 'I wonder if a timer would make it more exciting.', { delay: 2 });
    await page.click('.gal-file-btn'); await sleep(1300);
    await page.waitForSelector('.gal-marquee-card.clickable', { visible: true, timeout: 8000 });
    await sleep(600);
    const mq = await page.evaluate(() => {
      const c = document.querySelector('.gal-marquee-card[data-sid="s2"]');
      return c ? { reviewed: c.classList.contains('reviewed'), text: c.innerText.replace(/\s+/g, ' ').trim() } : null;
    });
    await page.$eval('.gal-marquee-grid', e => e.scrollIntoView({ block: 'center' })); await sleep(300);
    await shot(page, '05a-floor-reviewed-game.png');
    check('R1', !!mq && mq.reviewed && mq.text.indexOf(cfg.strings.reviewedTag) !== -1, `${tag}: the reviewed game is marked on the marquee ${JSON.stringify(mq)}`);
    /* she opens the same game again */
    await page.click('.gal-marquee-card.clickable[data-sid="s2"]'); await sleep(900);
    const desk = await page.evaluate(() => ({
      seen: (document.querySelector('.gal-desk-seen') || {}).textContent || '',
      boxes: document.querySelectorAll('textarea.gal-stem-input').length
    }));
    w = await words(page);
    await shot(page, '05b-review-desk-reviewed-game.png');
    check('R1', desk.seen.trim() === cfg.strings.reviewedDesk && desk.boxes === 0, `${tag}: its desk stops her before she types ${JSON.stringify(desk)}`);
    check('R1', !!sj.deskReviewed && w.job === sj.deskReviewed.job && shortSteps(w.steps), `${tag}: and names that job ("${w.job}")`);
    await clickText(page, 'Back to the floor'); await sleep(900);

    /* the second game unlocks the V2 note */
    await review('s3');
    await page.waitForSelector('.gal-v2-input', { visible: true, timeout: 8000 });
    await sleep(600);
    w = await words(page);
    check('J1', !!sj.v2 && w.job === sj.v2.job && W(w.job) <= 14, `${tag}: the open V2 note names its own job ("${w.job}")`);
    check('J1', !!sj.v2 && shortSteps(w.steps), `${tag}: the V2 note Show me has 1 to 3 short steps ${JSON.stringify(w.steps)}`);
    await page.type('.gal-v2-input', 'In version 2 I would add a timer because a review said so.', { delay: 2 });
    await page.click('.gal-v2-save'); await sleep(900);
    w = await words(page);
    check('J1', !!sj.v2Done && w.job === sj.v2Done.job && W(w.job) <= 14, `${tag}: the filed note names its next job ("${w.job}")`);
    await page.click('.gal-wrap'); await sleep(1000);
    w = await words(page);
    check('J1', !!sj.wrap && w.job === sj.wrap.job && W(w.job) <= 14, `${tag}: the closing card names its own job ("${w.job}")`);
    const jobs = [sj.floor, sj.desk, sj.v2, sj.wrap].map(x => x && x.job);
    check('J1', new Set(jobs).size === 4, `${tag}: the floor, desk, V2 note and closing card jobs all differ`);
    await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
    await shot(page, '08-closing-card.png');
    const rd = await reading(page);
    check('W4', W(rd.text) <= 25, `${tag}: the closing card holds ${W(rd.text)} reading words (25 or fewer) ${JSON.stringify(rd.text)}`);
    check('W4', W(longest(rd.text)) <= 14, `${tag}: its longest sentence is ${W(longest(rd.text))} words ("${longest(rd.text)}")`);

    /* no spaced hyphen standing in for a dash, in the words she reads here or in the toasts */
    const hy = await page.evaluate(() => {
      const out = [];
      const walk = (v, p) => { if (typeof v === 'string') { if (/\s-\s/.test(v)) out.push(p + ': ' + v); } else if (v && typeof v === 'object') Object.keys(v).forEach(k => { if (k !== 'teacherNotes' && k !== 'teacher') walk(v[k], p + '.' + k); }); };
      ['build', 'press'].forEach(id => { const c = App.state.chunks.find(x => x.id === id); walk(c && c.config && c.config.strings, id + '.strings'); });
      (window.__toasts || []).forEach(t => { if (/\s-\s/.test(t)) out.push('toast: ' + t); });
      return out;
    });
    check('R1', hy.length === 0, `${tag}: no spaced hyphens in the studio and Press Night words or toasts ${JSON.stringify(hy.slice(0, 4))}`);
    check('R1', page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);
  } catch (e) { check('J1', false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

/* ---------------- W5/S2 then E1: the build puzzle, then the results card ---------------- */
async function puzzle(browser) {
  const tag = 'build puzzle';
  const page = await freshPage(browser);
  try {
    await openAt(page, 'exitp');
    await enter(page, '.parsons-card .parsons-block');
    await page.waitForSelector('.parsons-card .parsons-block', { visible: true, timeout: 8000 });
    await sleep(700);
    const rd = await reading(page);
    check('W5/S2', W(rd.text) <= 25, `${tag}: the puzzle holds ${W(rd.text)} reading words, blocks and buttons aside (25 or fewer) ${JSON.stringify(rd.text)}`);
    check('W5/S2', W(longest(rd.text)) <= 14, `${tag}: its longest sentence is ${W(longest(rd.text))} words ("${longest(rd.text)}")`);
    await page.click('#job-help'); await sleep(1100);
    const lay = await page.evaluate(() => {
      const R = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), l: Math.round(b.left), r: Math.round(b.right) }; };
      const bar = document.getElementById('showme-bar'), jw = document.getElementById('job-wrap');
      const tg = document.querySelector('.parsons-target'), ring = document.querySelector('.sm-ring');
      const gl = document.querySelector('.parsons-goal');
      const a = R(jw), t = R(tg), g = (gl && gl.textContent.trim() && gl.offsetHeight) ? R(gl) : null;
      const hit = (x) => !!(a && x) && !(x.b <= a.t || x.t >= a.b || x.r <= a.l || x.l >= a.r);
      return { barOpen: !!bar && !bar.hidden, bar: R(bar), jobWrap: a, target: t, goal: g, ring: R(ring), vh: innerHeight, over: hit(t) || hit(g) };
    });
    await shot(page, '06-build-puzzle-help-open.png');
    check('W5/S2', lay.barOpen && !!lay.target && !lay.over && lay.target.t >= 0 && lay.target.b <= lay.vh, `${tag}: with Show me open the description and its heading sit in view, not under the help ${JSON.stringify({ jobWrap: lay.jobWrap, goal: lay.goal, target: lay.target })}`);
    check('W5/S2', !!lay.ring && lay.ring.t >= (lay.jobWrap ? lay.jobWrap.b : 0) - 1 && lay.ring.b <= lay.vh, `${tag}: the ringed block is in view too ${JSON.stringify(lay.ring)}`);
    await page.click('#job-help'); await sleep(400);

    /* she builds it in a wrong order (the tray order; tried again if that happens to be right) */
    let wrong = false;
    for (let attempt = 0; attempt < 3 && !wrong; attempt++) {
      if (attempt) { await openAt(page, 'exitp'); await enter(page, '.parsons-card .parsons-block'); await sleep(700); }
      for (let k = 0; k < 12; k++) {
        const b = await page.$('.parsons-tray .parsons-block:not([disabled])'); if (!b) break;
        await b.click(); await sleep(250);
      }
      await page.waitForSelector('.parsons-check:not([disabled])', { timeout: 5000 });
      await page.click('.parsons-check'); await sleep(1500);
      wrong = await page.evaluate(() => { const f = document.querySelector('.parsons-card .q-feedback'); return !!f && f.classList.contains('bad'); });
    }
    check('E1', wrong, `${tag}: the puzzle was built in a wrong order for the results check`);
    const kept = await page.evaluate(() => App.state._exitP || null);
    check('E1', !!kept && Number(kept.ok) === 0 && Array.isArray(kept.ans) && kept.ans.length > 1, `${tag}: the result is kept for the results card ${JSON.stringify(kept)}`);

    /* the results card: Part 1 all right, Part 2 wrong */
    await page.evaluate(() => {
      App.submitExit = function (payload, cb) {
        setTimeout(() => cb({ ok: true, right: 2, total: 2, feedback: [{ correct: true, explain: 'Yes.' }, { correct: true, explain: 'Yes.' }] }), 200);
      };
      const i = App.state.chunks.findIndex(c => c.id === 'selfeval'); App.state.chunkIdx = i - 1; App.nextChunk();
    });
    await sleep(1300);
    await page.waitForSelector('.se-card', { visible: true, timeout: 8000 });
    const nRows = await page.$$eval('.se-chips', r => r.length);
    for (let i = 0; i < nRows; i++) { await page.click(`.se-chips[data-row="${i}"] .se-chip[data-v="2"]`); await sleep(120); }
    const diff = await page.$('.se-diff-chips .se-chip[data-d="1"]'); if (diff) { await diff.click(); await sleep(150); }
    await page.waitForSelector('.se-submit:not([disabled])', { timeout: 5000 });
    await page.click('.se-submit');
    await page.waitForSelector('.exit-done', { visible: true, timeout: 8000 });
    await sleep(500);
    const res = await page.evaluate(() => {
      const d = document.querySelector('.exit-done');
      const heads = [...d.querySelectorAll('.exit-part-head')].map(h => h.textContent.trim());
      const bad = [...d.querySelectorAll('.exit-fb.bad')].map(b => b.innerText.replace(/\s+/g, ' ').trim());
      return { title: d.querySelector('h2').textContent.trim(), heads, bad, ans: [...d.querySelectorAll('ol.parsons-answer li')].map(l => l.textContent.trim()) };
    });
    await page.evaluate(() => window.scrollTo(0, 0)); await sleep(200);
    await shot(page, '07-results-wrong-part2.png');
    const pt = cfgOf('selfeval').partTwo;
    check('E1', res.title !== 'Nailed it.', `${tag}: a wrong Part 2 never gets "Nailed it." (title "${res.title}")`);
    check('E1', res.heads.indexOf(pt.label) !== -1, `${tag}: the results card shows Part 2 ${JSON.stringify(res.heads)}`);
    check('E1', res.bad.some(b => b.indexOf(pt.wrongVerdict) !== -1 && b.indexOf(pt.answerLead) !== -1) && res.ans.length === (kept && kept.ans ? kept.ans.length : -1), `${tag}: Part 2 says Not quite and lists the right order ${JSON.stringify(res.bad.slice(-1))}`);
    check('E1', page._errs.length === 0, `${tag}: no page errors ${JSON.stringify(page._errs.slice(0, 2))}`);
  } catch (e) { check('E1', false, `${tag} crashed: ${e.message}`); }
  await page.close();
}

(async () => {
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  try {
    await sign(browser);
    await sprint(browser);
    await ship(browser);
    await press(browser);
    await puzzle(browser);
  } finally {
    await browser.close(); srv.kill();
  }
  console.log((CONTROL ? 'CONTROL (' + REF + ') ' : '') + 'l5-v108-test: ' + PASS + ' pass, ' + FAILS.length + ' fail');
  if (CONTROL) {
    const green = FIXES.filter(f => !RED.has(f));
    console.log('CONTROL red on ' + (FIXES.length - green.length) + ' of ' + FIXES.length + ' fixes' + (green.length ? '; STILL GREEN: ' + green.join(', ') : ''));
  }
  process.exit(FAILS.length ? 1 : 0);
})();
