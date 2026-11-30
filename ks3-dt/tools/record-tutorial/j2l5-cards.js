/* J2 L5 THE SEARCH · the free flight's five challenge cards (V104, 29 Nov 2026; replaces the 6-minute free flight).
   1. The judge, run in the SHIPPED page on 19 programs: each card says ok only for its own shape, and the reason when not.
   2. The flight as she meets it at 1366x681: five cards, each with its picture; a card she got before stays ticked;
      the first card not done is picked; Finish is on from the start; no clock.
   3. Attempt first, then guide: a wrong try says "Not yet." and why; the hint shows only from her second try on that card.
   4. A right loop ticks its card, says "{name} done. {k} of 5 cards done.", saves the list (place.free) and picks the next card.
   5. Clicking a card picks it and shows its goal. All five done: the all-done line. Finish ends the flight.
   6. The hour's own saves keep place.free (chapters.js), so a card once got stays hers.
   7. Fit at 1366x681: the cards, their names, the goal, the box, the line under it and the buttons sit inside the panel.
   Controls (must FAIL): a hexagon that ticks a card; a save without the list; a hint on the first try; a name wider than its card.
     node ks3-dt/tools/record-tutorial/j2l5-cards.js [--base http://localhost:8142] */
'use strict';
const { chromium } = require('/Users/damiengartland/Sites/ols-digital-skills/ks3-dt/tools/record-tutorial/node_modules/playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const args = process.argv.slice(2);
const argOf = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const BASE = argOf('--base', 'http://localhost:8142');
const HOUR = path.join(ROOT, 'ks3-dt/platform/assets/search/hour');
const PAGE = BASE + '/ks3-dt/platform/assets/search/hour.html#' + encodeURIComponent(JSON.stringify({ test: 1, stage: 'free', free: ['tri', 'nope'], chapter: 5 }));
const OUT = path.join(__dirname, 'qa-l2-l5-review', 'j2l5-cards'); fs.mkdirSync(OUT, { recursive: true });
let fails = 0, passes = 0;
function must(ok, what) { if (ok) passes++; else fails++; console.log((ok ? '  PASS ' : '  FAIL ') + what); return !!ok; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const P = s => s.split('|');

/* the programs and what each card must say (null: BEEP cannot read it, so no card) */
const C = [
  ['triangle', 'for i in range(3):|    forward(80)|    left(120)', { tri: 'ok', pent: 'few', star: 'few', stairs: 'few', grow: 'few' }],
  ['triangle right', 'for i in range(3):|    forward(50)|    right(120)', { tri: 'ok' }],
  ['triangle, wrong turn', 'for i in range(3):|    forward(80)|    left(90)', { tri: 'closed' }],
  ['triangle twice round', 'for i in range(6):|    forward(80)|    left(120)', { tri: 'few' }],
  ['triangle, growing sides (not readable)', 'for i in range(3):|    forward(i * 10 + 10)|    left(120)', null],
  ['pentagon', 'for i in range(5):|    forward(60)|    left(72)', { pent: 'ok', star: 'cross', tri: 'few' }],
  ['pentagon, turn first', 'left(30)|for i in range(5):|    forward(60)|    right(72)', { pent: 'ok' }],
  ['pentagon, wrong turn', 'for i in range(5):|    forward(60)|    left(60)', { pent: 'closed', star: 'closed' }],
  ['star', 'for i in range(5):|    forward(80)|    right(144)', { star: 'ok', pent: 'cross' }],
  ['star 216', 'for i in range(5):|    forward(80)|    left(216)', { star: 'ok' }],
  ['star, 4 lines', 'for i in range(4):|    forward(80)|    right(144)', { star: 'few' }],
  ['stairs', 'for i in range(4):|    forward(30)|    left(90)|    forward(30)|    right(90)', { stairs: 'ok', grow: 'grow' }],
  ['stairs, too few', 'for i in range(3):|    forward(30)|    left(90)|    forward(30)|    right(90)', { stairs: 'few' }],
  ['stairs, all left', 'for i in range(8):|    forward(30)|    left(90)', { stairs: 'alt', grow: 'grow' }],
  ['stairs, 60 turns', 'for i in range(4):|    forward(30)|    left(60)|    forward(30)|    right(60)', { stairs: 'turn' }],
  ['growing square', 'for i in range(12):|    forward(i * 8)|    left(90)', { grow: 'ok', stairs: 'alt' }],
  ['growing line, straight', 'for i in range(9):|    forward(i * 5)', { grow: 'ok' }],
  ['growing, too few', 'for i in range(8):|    forward(i * 8)|    left(90)', { grow: 'few' }],
  ['hexagon', 'for i in range(6):|    forward(60)|    left(60)', { tri: 'few', pent: 'few', star: 'few', stairs: 'few', grow: 'few' }],
];
const judgeBad = (got, want) => want === null ? (got ? ['read'] : []) : (!got ? ['unread'] : Object.keys(want).filter(k => got[k] !== want[k]));
const ticksNone = got => ['tri', 'pent', 'star', 'stairs', 'grow'].every(k => got[k] !== 'ok');
const saveHas = (saves, ids) => saves.length > 0 && JSON.stringify(saves[saves.length - 1].free) === JSON.stringify(ids);
const hintOk = (line, hint, tryNo) => (line.indexOf(hint) !== -1) === (tryNo >= 2);
const nameFits = c => c.nameW <= c.boxW;

/* 6. the hour's own saves keep the list */
const CH = fs.readFileSync(path.join(HOUR, 'chapters.js'), 'utf8');
must(/got: GOT\.slice\(\), free: \(SearchBridge\.place \|\| \{\}\)\.free \}\)/.test(CH), '6 the hour\'s own saves (chapters.js save) keep place.free, so a card once got stays hers');
must(!/U\.clock\.show/.test(fs.readFileSync(path.join(HOUR, 'free.js'), 'utf8')), '2 the free flight sets no clock');

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1366, height: 681 } });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  try {
    await page.goto(PAGE, { waitUntil: 'load' });
    await page.waitForFunction(() => window.SearchFree && document.querySelectorAll('#panel .ccard').length === 5, null, { timeout: 15000 });
    await sleep(900);
    await page.evaluate(() => { window.__saves = []; window.__done = 0; SearchBridge.save = p => window.__saves.push(JSON.parse(JSON.stringify(p))); SearchBridge.done = () => { window.__done++; }; });
    const S = await page.evaluate(() => window.SearchStrings.close);
    const CARD = id => S.freeCards.find(c => c.id === id);

    /* 1. the judge in the shipped page */
    const got = await page.evaluate(C => C.map(([n, src]) => { const r = Py.read(src.split('|'), { known: ['forward', 'left', 'right', 'look'], loops: true, i: true }); return r.ok ? SearchFree.judge(Py.trace(r.prog, { cap: 40 }).slice(0, 400)) : null; }), C);
    C.forEach(([n, , want], i) => { const bad = judgeBad(got[i], want); must(!bad.length, '1 the judge: ' + n + (bad.length ? ' (' + bad.map(k => k + '=' + (got[i] && got[i][k])).join(', ') + ')' : '')); });
    must(!ticksNone({ tri: 'ok' }), 'CONTROL a hexagon that ticks the triangle fails the "ticks no card" check');
    must(ticksNone(got[C.length - 1]), '1 a hexagon ticks no card');

    const look = () => page.evaluate(() => {
      const pn = document.querySelector('#panel'), pr = pn.getBoundingClientRect();
      const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
      const vis = e => e && e.offsetParent && getComputedStyle(e).visibility !== 'hidden';
      return { panel: box(pn),
        head: (pn.querySelector('h2') || {}).textContent, kicker: (pn.querySelector('.stepl') || {}).textContent,
        cards: [...pn.querySelectorAll('.ccard')].map(b => { const c = b.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) ink++;
          return { id: b.dataset.id, sel: b.classList.contains('sel'), got: b.classList.contains('got'), tick: getComputedStyle(b.querySelector('.tick')).visibility === 'visible', name: b.querySelector('.cn').textContent, ink, nameW: b.querySelector('.cn').scrollWidth, boxW: b.clientWidth, rect: box(b) }; }),
        goal: (pn.querySelector('.goal') || {}).textContent, under: (pn.querySelector('.under') || {}).textContent, kind: (pn.querySelector('.under') || {}).className,
        finishOn: !!pn.querySelector('.btns .next.on'), finish: (pn.querySelector('.btns .next') || {}).textContent,
        runIn: vis(pn.querySelector('.btns .run')), clock: !document.querySelector('#clock').classList.contains('hide'),
        parts: ['.cards', '.goal', '.boxwrap', '.under', '.btns'].map(s => ({ s, r: box(pn.querySelector(s)) })),
        cardsOverflow: pn.querySelector('.cards').scrollWidth > pn.querySelector('.cards').clientWidth + 1 };
    });

    /* 2. the flight as she meets it (the pictures must be there within 5 s) */
    await page.waitForFunction(() => [...document.querySelectorAll('#panel .ccard canvas')].every(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) k++; return k > 150; }), null, { timeout: 5000 }).catch(() => {});
    let L = await look();
    await page.screenshot({ path: path.join(OUT, '1366-open.png') });
    must(L.head === S.freeH, '2 the heading is the design\'s ("' + L.head + '")');
    must(L.cards.map(c => c.name).join('|') === S.freeCards.map(c => c.name).join('|'), '2 five cards, named ' + L.cards.map(c => c.name).join(', '));
    must(L.cards.every(c => c.ink > 150), '2 each card shows its picture (ink ' + L.cards.map(c => c.ink).join(',') + ')');
    must(L.cards[0].got && L.cards[0].tick && L.cards.slice(1).every(c => !c.got && !c.tick), '2 the triangle she got before stays ticked; an unknown id is dropped; the rest are not ticked');
    must(L.cards[1].sel && L.cards.filter(c => c.sel).length === 1, '2 the first card not done (Pentagon) is picked');
    must(L.goal === CARD('pent').goal, '2 the goal line is the picked card\'s ("' + L.goal + '")');
    must(L.finishOn && L.finish.trim() === 'Finish', '2 Finish is on from the start');
    must(L.runIn, '2 Run sits on the button row');
    must(!L.clock, '2 no clock');

    /* 7. fit */
    const inside = r => r && r.l >= L.panel.l - 1 && r.r <= L.panel.r + 1 && r.t >= L.panel.t - 1 && r.b <= L.panel.b + 1;
    const outs = L.parts.filter(p => !inside(p.r)).map(p => p.s);
    must(!outs.length, '7 every part sits inside the panel at 1366x681' + (outs.length ? ' (outside: ' + outs.join(', ') + ')' : ''));
    must(!L.cardsOverflow && L.cards.every(c => inside(c.rect)), '7 the five cards fit across the panel');
    must(L.cards.every(nameFits), '7 every card name fits inside its card (' + L.cards.map(c => c.nameW + '/' + c.boxW).join(' ') + ')');
    must(!nameFits({ nameW: 90, boxW: 84 }), 'CONTROL a name wider than its card fails the fit check');

    const runProg = async src => {
      await page.fill('#panel textarea', src.split('|').join('\n'));
      await page.evaluate(() => { window.SearchFree.last = null; });
      await page.click('#panel .btns .run');
      await page.waitForFunction(() => window.SearchFree.last && window.SearchFree.last.done, null, { timeout: 40000 });
      await sleep(300);
      return look();
    };
    /* 3. attempt first, then guide */
    L = await runProg('for i in range(3):|    forward(80)|    left(120)');
    const few1 = S.freeNotYet + ' ' + CARD('pent').few.replace('{n}', 3);
    must(L.under === few1 && /warn/.test(L.kind), '3 a triangle on the Pentagon card: "' + L.under + '"');
    must(hintOk(L.under, CARD('pent').hint, 1), '3 no hint on her first try');
    must(!hintOk(CARD('pent').hint, CARD('pent').hint, 1), 'CONTROL a hint on the first try fails the hint check');
    L = await runProg('for i in range(5):|    forward(60)|    left(60)');
    must(L.under === S.freeNotYet + ' ' + S.freeClosed + '\n' + CARD('pent').hint, '3 a wrong turn on the Pentagon card, second try: why, then the hint ("' + L.under.replace('\n', ' / ') + '")');
    must(hintOk(L.under, CARD('pent').hint, 2), '3 the hint shows from her second try');
    await page.evaluate(() => { window.__saves = []; });
    /* 4. a right loop; any card she draws counts, even one not picked */
    L = await runProg('for i in range(5):|    forward(80)|    right(144)');
    let saves = await page.evaluate(() => window.__saves);
    must(L.under === S.freeGot.replace('{name}', 'Star').replace('{k}', 2) && /good/.test(L.kind), '4 a star while Pentagon is picked: "' + L.under + '"');
    must(L.cards[2].got && L.cards[2].tick && L.cards[1].sel, '4 the Star card is ticked and Pentagon stays picked');
    must(saveHas(saves, ['tri', 'star']), '4 the list is saved: ' + JSON.stringify(saves.map(s => s.free)));
    must(saves.length && !('name' in saves[0]) && !('stage' in saves[0]) && !('test' in saves[0]) && saves[0].chapter === 5, '4 the save keeps her place and leaves out name, stage and test');
    must(!saveHas([{ chapter: 5 }], ['tri', 'star']), 'CONTROL a save without the list fails the save check');
    L = await runProg('for i in range(5):|    forward(60)|    left(72)');
    must(L.under === S.freeGot.replace('{name}', 'Pentagon').replace('{k}', 3) && L.cards[1].got, '4 "' + L.under + '"');
    must(L.cards[3].sel && L.goal === CARD('stairs').goal, '4 the next card not done (Stairs) is picked');
    await page.screenshot({ path: path.join(OUT, '1366-pentagon-done.png') });
    /* 5. clicking a card picks it */
    await page.click('#panel .ccard[data-id="grow"]'); await sleep(200);
    L = await look();
    must(L.cards[4].sel && L.goal === CARD('grow').goal && L.under === '', '5 clicking Growing picks it, shows its goal and clears the line');
    L = await runProg('for i in range(12):|    forward(i * 8)|    left(90)');
    must(L.under === S.freeGot.replace('{name}', 'Growing').replace('{k}', 4) && L.cards[3].sel, '5 "' + L.under + '", then Stairs is picked');
    L = await runProg('for i in range(4):|    forward(30)|    left(90)|    forward(30)|    right(90)');
    saves = await page.evaluate(() => window.__saves);
    must(L.under === S.freeAll && L.cards.every(c => c.got && c.tick), '5 all five ticked: "' + L.under + '"');
    must(saveHas(saves, ['tri', 'star', 'pent', 'grow', 'stairs']), '5 all five saved');
    await page.screenshot({ path: path.join(OUT, '1366-all-done.png') });
    /* BEEP cannot read it */
    L = await runProg('for i in range(3):|    forwrd(80)');
    must(/warn/.test(L.kind) && L.under.length > 0 && !/card/.test(L.under), '3 a line BEEP cannot read gets her line, never the lessons\' card wording ("' + L.under + '")');
    L = await runProg('forward(80)');
    must(L.under === S.freeNotRun, '3 a program with no loop: "' + L.under + '"');
    /* Finish ends the flight */
    await page.click('#panel .btns .next'); await sleep(3200);
    const end = await page.evaluate(() => ({ head: (document.querySelector('#panel h2') || {}).textContent, done: window.__done }));
    must(end.head === S.finished && end.done === 1, '5 Finish ends the flight ("' + end.head + '", done sent ' + end.done + ')');
    /* a reopened flight keeps every card */
    const p2 = await b.newPage({ viewport: { width: 1366, height: 681 } });
    await p2.goto(BASE + '/ks3-dt/platform/assets/search/hour.html#' + encodeURIComponent(JSON.stringify({ test: 1, stage: 'free', free: ['tri', 'pent', 'grow', 'star', 'stairs'] })), { waitUntil: 'load' });
    await p2.waitForFunction(() => document.querySelectorAll('#panel .ccard.got').length === 5, null, { timeout: 15000 }).catch(() => {});
    must(await p2.evaluate(() => document.querySelectorAll('#panel .ccard.got').length) === 5, '6 reopened with all five saved, all five stay ticked');
    await p2.close();
    must(!errs.length, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  } catch (e) { must(false, 'the run finished (' + e.message.split('\n')[0] + ')'); }
  await b.close();
  console.log('\nj2l5-cards: ' + passes + ' pass, ' + fails + ' fail');
  process.exit(fails ? 1 : 0);
})();
