/* qa-parsons-drag.js - the exit block puzzle: what it says, and what it lets her do.
 *
 * DAMIEN, 4 Aug 2026, sitting Lesson 2:
 *   "I like the blocks/your program question, but the numbers (and their dots)
 *    are too close to the answer labels when moved over. also, i expected to be
 *    able to drag and drop my answer. I see underneath it says 'tap a block to
 *    add it' but I asked you before not to use the word tap, and use click
 *    instead, also, so that i know that i'm supposed to click, then this
 *    instruction needs to go above the blocks/program bit (underneath the
 *    question text) and needs to appear more prominently. On the question text
 *    itself ... You haven't actually told the students that they must build the
 *    program by..."
 * and then, on the trailing dots: "i left the dots in on purpose assuming you
 * knew i meant to incorporate the existing text to explain what they'd be
 * building."
 *
 * So this guard covers all of it: the instruction is above the blocks and says
 * click, the challenge names the ACTION and carries what she is building, the
 * marker has room, and dragging actually works - driven with REAL mouse input
 * (mouse.down/move/up), because a gesture that cannot be driven cannot be
 * proven. That is why the implementation is pointer-based rather than HTML5
 * drag-and-drop: synthetic input cannot start a native drag, so an HTML5 one
 * would have shipped untested.
 *
 * Needs the static server on 8096 (config digital-skills-l4).
 *   node qa-parsons-drag.js
 */
const { chromium } = require('playwright');

const BASE = (process.env.KS3DT_SERVER || 'http://localhost:8096') + '/ks3-dt/platform/index.html?class=Demo-8A&as=anya';
const sleep = ms => new Promise(r => setTimeout(r, ms));

let PASS = 0;
const FAILS = [];
function check(cond, msg) {
  if (cond) { PASS++; console.log('  PASS  ' + msg); }
  else { FAILS.push(msg); console.log('  FAIL  ' + msg); }
}

/* mount the real Lesson 2 puzzle and step past its intro card */
async function mountPuzzle(page, override) {
  await page.evaluate(async (override) => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const lesson = await (await fetch('/ks3-dt/content/j1/lessons/j1-02.json')).json();
    const par = lesson.chunks.find(c => c.engine === 'parsons');
    if (override) Object.assign(par.config, override);
    document.body.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'padding:22px;max-width:820px;margin:0 auto';
    const host = document.createElement('div');
    host.className = 'chunk-host'; host.id = 'chunk-host';
    wrap.appendChild(host); document.body.appendChild(wrap);
    window.Engines.parsons.mount(host, par, {
      draft: {}, review: true, chunk: par,
      markItem: () => Promise.resolve({ ok: true, correct: true }), saveEvent() {}, next() {}
    });
    await sleep(400);
    host.querySelector('button.primary-btn').click();
    await sleep(450);
  }, override || null);
  await sleep(250);
}

const placed = page => page.evaluate(() =>
  Array.from(document.querySelectorAll('.pp-list li:not(.pp-empty) .parsons-block')).map(b => b.textContent));
const trayList = page => page.evaluate(() =>
  Array.from(document.querySelectorAll('.pt-list .parsons-block')).map(b => b.textContent));

/* a real mouse drag: press, move in steps so pointermove actually fires, release */
async function dragBox(page, from, to) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  for (let i = 1; i <= 6; i++) {
    await page.mouse.move(from.x + (to.x - from.x) * i / 6, from.y + (to.y - from.y) * i / 6);
    await sleep(25);
  }
  await page.mouse.up();
  await sleep(220);
}
const centreOf = (page, sel, nth) => page.evaluate(([sel, nth]) => {
  const el = document.querySelectorAll(sel)[nth];
  const r = el.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
}, [sel, nth]);

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(2200);
  await mountPuzzle(page);

  /* ---------- what the card SAYS (DFM 151) ---------- */
  const words = await page.evaluate(() => {
    const q = s => document.querySelector(s);
    const goal = q('.parsons-goal'), target = q('.parsons-target'), how = q('.parsons-how'), cols = q('.parsons-cols');
    return {
      goal: goal ? goal.textContent.trim() : '',
      target: target ? target.textContent.trim() : '',
      how: how ? how.textContent.trim() : '',
      howAboveBlocks: !!(how && cols) &&
        !!(how.compareDocumentPosition(cols) & Node.DOCUMENT_POSITION_FOLLOWING),
      oldNote: document.querySelectorAll('.parsons-note').length,
      /* "more prominently": the how-to line must not be smaller than the body */
      howPx: how ? parseFloat(getComputedStyle(how).fontSize) : 0,
      bodyPx: parseFloat(getComputedStyle(document.body).fontSize)
    };
  });
  console.log('\n== what the card says ==');
  check(/build the program/i.test(words.goal), 'the challenge names the ACTION: build the program');
  check(/order/i.test(words.goal), 'and says the blocks go in an ORDER');
  check(/shake|ghost/i.test(words.target), 'what she is building is on the card, not left implied');
  check(words.how.length > 0, 'there is a how-to-build line at all');
  check(/click/i.test(words.how), 'it says CLICK');
  check(/drag/i.test(words.how), 'and it says DRAG');
  check(!/\btap/i.test(words.goal + words.target + words.how), 'the word "tap" appears nowhere (DFM 150)');
  check(words.howAboveBlocks, 'the how-to line sits ABOVE the blocks, not under them');
  check(words.oldNote === 0, 'the old small-print note underneath is gone');
  check(words.howPx >= words.bodyPx * 0.9, 'and it is not shrunk into small print (' + words.howPx + 'px)');

  /* ---------- the marker has room (his "numbers and their dots") ---------- */
  await page.evaluate(() => document.querySelector('.pt-list .parsons-block').click());
  await sleep(250);
  /* Measure the whole INDENT - from the list's own left edge to the block
     label - because the "1." marker is painted in the list's padding, OUTSIDE
     the item box. Measuring inside the item (my first attempt) reported 6px and
     said nothing about the crowding he actually saw. */
  const gap = await page.evaluate(() => {
    const ol = document.querySelector('.pp-list');
    const btn = ol.querySelector('li:not(.pp-empty) .parsons-block');
    return Math.round(btn.getBoundingClientRect().left - ol.getBoundingClientRect().left);
  });
  console.log('\n== spacing ==');
  check(gap >= 34, 'the number and its dot have room before the block label (' + gap + 'px of indent)');

  /* DAMIEN, 8 Aug 2026: "when i drag over the snippets to the right there is an
     issue with the alignment". The numbers wandered because .pp-list is a FLEX
     container and ::marker is not reliably placed on a flex item. They are now
     real elements in a fixed right-aligned column - which is why this can be
     measured at all. Checked after EVERY add, because the drift appeared as the
     list grew. */
  await mountPuzzle(page);
  const align = await page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const steps = [];
    for (let i = 0; i < 4; i++) {
      const b = document.querySelector('.pt-list .parsons-block');
      if (b) b.click();
      await sleep(180);
      steps.push({
        numRights: Array.from(document.querySelectorAll('.pp-num')).map(n => Math.round(n.getBoundingClientRect().right)),
        blockLefts: Array.from(document.querySelectorAll('.pp-list .parsons-block')).map(x => Math.round(x.getBoundingClientRect().left))
      });
    }
    return { steps, markers: document.querySelectorAll('.pp-num').length };
  });
  const allSame = arr => arr.every(v => v === arr[0]);
  check(align.markers === 4, 'every placed block carries its own number element (' + align.markers + ')');
  check(align.steps.every(s => allSame(s.numRights)),
    'the numbers stay in one straight column as blocks are added ' +
    JSON.stringify(align.steps.map(s => s.numRights)));
  check(align.steps.every(s => allSame(s.blockLefts)),
    'and every block starts at the same left edge ' + JSON.stringify(align.steps[3].blockLefts));
  /* that block filled the board - hand the next section the state it expects:
     a clean puzzle with exactly one block clicked across */
  await mountPuzzle(page);
  await page.evaluate(() => document.querySelector('.pt-list .parsons-block').click());
  await sleep(250);

  /* ---------- click adds; a click on placed work never takes it away ----------
     DFM 272 (27 Aug 2026): "A SINGLE CLICK NEVER DESTROYS PLACED WORK". This card
     ships trayClickEject:false, so a click on a placed block leaves it where it
     is and the labelled "Put this block back" button is the way back. (This
     section used to expect the click to send it back - the behaviour 272 removed -
     and every drag check below inherited the wrong count; tidied 7 Oct 2026.) */
  console.log('\n== clicking ==');
  check((await placed(page)).length === 1, 'clicking a block in the tray moves it across');
  await page.evaluate(() => document.querySelector('.pp-list .parsons-block').click());
  await sleep(250);
  check((await placed(page)).length === 1, 'clicking the placed block again leaves it placed (DFM 272)');
  const takeBack = await page.evaluate(() => {
    const b = document.querySelector('.pp-list li:not(.pp-empty) .take-back');
    return b ? b.textContent.trim() : '';
  });
  check(/put this block back/i.test(takeBack), 'a labelled way back sits beside it ("' + takeBack + '")');
  await page.click('.pp-list li:not(.pp-empty) .take-back');
  await sleep(250);
  check((await placed(page)).length === 0 && (await trayList(page)).length === 4,
    'pressing it sends the block back to the tray');

  /* ---------- dragging, with a real mouse ---------- */
  console.log('\n== dragging (real mouse input) ==');
  await page.evaluate(() => document.querySelector('.pt-list .parsons-block').click());  // seed one
  await sleep(250);
  const seeded = (await placed(page))[0];

  const fromTray = await centreOf(page, '.pt-list .parsons-block', 0);
  const draggedLabel = await page.evaluate(() => document.querySelectorAll('.pt-list .parsons-block')[0].textContent);
  const firstPlaced = await page.evaluate(() => {
    const r = document.querySelector('.pp-list li:not(.pp-empty)').getBoundingClientRect();
    return { x: Math.round(r.x + r.width / 2), y: Math.round(r.top + 3) };   // ABOVE the existing one
  });
  await dragBox(page, fromTray, firstPlaced);
  const afterDrag = await placed(page);
  check(afterDrag.length === 2, 'dragging a block out of the tray puts it in the program');
  check(afterDrag[0] === draggedLabel,
    'and it lands where it was dropped - above the one already there (' + JSON.stringify(afterDrag) + ')');
  check(afterDrag[1] === seeded, 'the block already there was pushed down, not replaced');

  /* reorder: drag the top one below the second */
  const topBox = await centreOf(page, '.pp-list li:not(.pp-empty) .parsons-block', 0);
  const belowSecond = await page.evaluate(() => {
    const r = document.querySelectorAll('.pp-list li:not(.pp-empty)')[1].getBoundingClientRect();
    return { x: Math.round(r.x + r.width / 2), y: Math.round(r.bottom - 3) };
  });
  await dragBox(page, topBox, belowSecond);
  const afterReorder = await placed(page);
  check(afterReorder[0] === seeded && afterReorder[1] === draggedLabel,
    'dragging a placed block down reorders it (' + JSON.stringify(afterReorder) + ')');

  /* drag back OUT, onto the empty space of the Blocks panel - the whole panel is
     the target, not just the blocks already sitting in it */
  const trayEmptySpace = await page.evaluate(() => {
    const r = document.querySelector('.parsons-tray').getBoundingClientRect();
    return { x: Math.round(r.x + r.width / 2), y: Math.round(r.bottom - 14) };
  });
  const backOut = await centreOf(page, '.pp-list li:not(.pp-empty) .parsons-block', 0);
  const beforeOut = (await placed(page)).length;
  await dragBox(page, backOut, trayEmptySpace);
  const afterOut = await placed(page);
  check(afterOut.length === beforeOut - 1,
    'dragging a block onto the empty part of the Blocks panel takes it out again');
  check((await trayList(page)).length === 3, 'and it is back in the tray');
  check(await page.evaluate(() => document.querySelectorAll('.parsons-ghost').length) === 0,
    'no dragged copy is left stranded on the page afterwards');

  /* ---------- CONTROL 1: the old 20px indent must fail the spacing check ---------- */
  console.log('\n== CONTROL 1: the pre-fix indent must fail the spacing check ==');
  /* Reproduce the CURRENT design's failure mode, not the old one: collapse the
     number column so the label sits hard against the list edge. (Injecting the
     old padding-left now ADDS to the new column and proves nothing.) */
  await page.addStyleTag({ content: '.pp-num { flex-basis: 0 !important; width: 0 !important; overflow: hidden !important; } .pp-list li { gap: 0 !important; }' });
  await mountPuzzle(page);
  await page.evaluate(() => document.querySelector('.pt-list .parsons-block').click());
  await sleep(250);
  const preGap = await page.evaluate(() => {
    const ol = document.querySelector('.pp-list');
    return Math.round(ol.querySelector('li:not(.pp-empty) .parsons-block').getBoundingClientRect().left - ol.getBoundingClientRect().left);
  });
  check(preGap < 34, 'control: the old indent really did crowd the label (' + preGap + 'px)');

  /* ---------- CONTROL 3: the alignment check must be able to fail ----------
     The pre-fix state cannot be reproduced directly: it was a browser ::marker on
     a flex item, and the whole reason it was replaceable is that its position is
     not measurable. So instead prove the ASSERTION discriminates - knock one
     number out of the column and the column check must notice. */
  console.log('\n== CONTROL 3: one number out of line must fail the column check ==');
  const c3 = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await c3.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(2200);
  await c3.addStyleTag({ content: '.pp-list li:nth-child(2) .pp-num { flex-basis: 70px !important; }' });
  await mountPuzzle(c3);
  const skewed = await c3.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 3; i++) { const b = document.querySelector('.pt-list .parsons-block'); if (b) b.click(); await sleep(180); }
    return Array.from(document.querySelectorAll('.pp-num')).map(n => Math.round(n.getBoundingClientRect().right));
  });
  check(!skewed.every(v => v === skewed[0]),
    'control: a number knocked out of the column really does fail the check ' + JSON.stringify(skewed));
  await c3.close();

  /* ---------- CONTROL 4: the click-ejects tray must fail the DFM 272 check ----------
     Same card with the old switch (trayClickEject:true): the body click DOES
     take the block away, so "leaves it placed" would have caught it. */
  console.log('\n== CONTROL 4: a tray whose click ejects must fail the DFM 272 check ==');
  const c4 = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await c4.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(2200);
  await mountPuzzle(c4, { trayClickEject: true });
  await c4.evaluate(() => document.querySelector('.pt-list .parsons-block').click());
  await sleep(250);
  await c4.evaluate(() => document.querySelector('.pp-list .parsons-block').click());
  await sleep(250);
  check((await placed(c4)).length === 0,
    'control: with click-to-eject switched back on, the body click really does remove it');
  await c4.close();

  /* ---------- CONTROL 2: move the how-to line back below the blocks ---------- */
  console.log('\n== CONTROL 2: the how-to line below the blocks must fail ==');
  const nowBelow = await page.evaluate(() => {
    const how = document.querySelector('.parsons-how'), cols = document.querySelector('.parsons-cols');
    cols.parentNode.insertBefore(how, cols.nextSibling);          // put it back where it was
    return !!(how.compareDocumentPosition(cols) & Node.DOCUMENT_POSITION_PRECEDING);
  });
  check(nowBelow, 'control: with the instruction under the blocks, the "above" check fails');

  await browser.close();
  console.log('\n' + (FAILS.length ? 'FAILED ' + FAILS.length : 'ALL BLOCK-PUZZLE CHECKS PASSED') + '  (' + PASS + ' checks)');
  if (FAILS.length) { FAILS.forEach(f => console.log('   - ' + f)); process.exit(1); }
})().catch(e => { console.error('FAILED: ' + e.message); process.exit(1); });
