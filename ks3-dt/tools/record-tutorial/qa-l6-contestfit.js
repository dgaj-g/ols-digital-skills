/* usage: node ks3-dt/tools/record-tutorial/qa-l6-contestfit.js [--base http://localhost:8142] [--control]
   V101 (29 Nov live walk, fault s): J1 L6 THE CONTEST, the answer card at the sizes the lesson really gives it.
   In the lesson the contest page sits in a frame 141px shorter than the window: a school PC (1366x681) gives it 1366x540.
   Live on V100 the Round 3 order reveal put its Next button below the card's edge (card scrolled 58px): a pupil saw no button.
   A solo contest (Bernadette plays the other seat) is played to the end on every size. On every screen:
     FIT sizes (1366x540 the school PC, 1280x560, 1440x640, 1366x627): nothing in the card is hidden (the card never scrolls),
       and every button on the card can be seen and pressed.
     SMALL sizes (1093x404, 683x399): the card may scroll, but each screen's button(s) are on screen when it opens.
   --control serves the V100 contest.html and contest-ui.js from git HEAD: this gate MUST go red there. Exit 1 on any failure. */
const { chromium } = require('/Users/damiengartland/Sites/ols-digital-skills/ks3-dt/tools/record-tutorial/node_modules/playwright');
const path = require('path'), { execSync } = require('child_process');
const args = process.argv.slice(2);
const BASE = args.indexOf('--base') !== -1 ? args[args.indexOf('--base') + 1] : 'http://localhost:8142';
const CONTROL = args.indexOf('--control') !== -1;
const PAGE = BASE + '/ks3-dt/platform/assets/l6/contest.html';
const FIT = [[1366, 540], [1280, 560], [1440, 640], [1366, 627]];
const SMALL = [[1093, 404], [683, 399]];
const ROOT = path.join(__dirname, '../../..');
const head = f => execSync('git show HEAD:ks3-dt/platform/assets/l6/' + f, { cwd: ROOT, maxBuffer: 8e6 }).toString();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hash = o => '#' + encodeURIComponent(JSON.stringify(o));
let bad = 0; const rows = [];
function gate(ok, line) { if (!ok) bad++; const l = (ok ? '  PASS ' : '  FAIL ') + line; rows.push(l); console.log(l); }

/* every [data-act] button on the card (not the order's Move up/Move down, which a pupil reaches by the wheel) */
function measure(fit) {
  const card = document.getElementById('card'); if (!card) return null;
  const cr = card.getBoundingClientRect(); const cs = getComputedStyle(card);
  const top = cr.top + parseFloat(cs.borderTopWidth), bot = cr.bottom - parseFloat(cs.borderBottomWidth);
  const bs = [...card.querySelectorAll('[data-act]')].filter(b => b.offsetParent && !b.disabled && !/^(up|down)$/.test(b.dataset.act));
  const main = bs.filter(b => b.dataset.act !== 'pick');
  const check = fit ? bs : (main.length ? main : bs.slice(0, 1));
  const off = check.filter(b => { const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return r.top < top - 1 || r.bottom > bot + 1 || r.bottom > innerHeight + 1 || r.top < 0 || !(h && (h === b || b.contains(h))); });
  const h2 = card.querySelector('h1,h2,.headline,.why'); const where = (h2 ? h2.textContent : card.textContent).trim().slice(0, 48);
  /* nothing spills out of its own box (in the first fix the film's stage ran its Memory box over the caption: control checked 29 Nov) */
  const spill = [...card.querySelectorAll('.stage, .stage .box, .caption, .block, .opt, .chip, .verdict, .answer')].filter(e => e.offsetParent && e.scrollHeight > e.clientHeight + 2)
    .map(e => (e.className.split(' ')[0] || e.tagName) + ' +' + (e.scrollHeight - e.clientHeight) + 'px');
  return { spill, acts: bs.map(b => b.dataset.act).join(','), off: off.map(b => b.dataset.act + ' "' + b.textContent.trim().slice(0, 18) + '" ' + Math.round(b.getBoundingClientRect().bottom) + '>' + Math.round(bot)),
    scroll: card.scrollHeight - card.clientHeight, n: check.length, where };
}

(async () => {
  const browser = await chromium.launch();
  const errs = [];
  if (CONTROL) console.log('CONTROL (V100 from git HEAD, must FAIL)');
  const ONLY = args.indexOf('--size') !== -1 ? args[args.indexOf('--size') + 1] : null;
  for (const [w, h] of FIT.concat(SMALL)) {
    if (ONLY && ONLY !== w + 'x' + h) continue;
    const fit = FIT.some(s => s[0] === w && s[1] === h);
    const ctx = await browser.newContext(); const p = await ctx.newPage(); await p.setViewportSize({ width: w, height: h });
    p.on('pageerror', e => errs.push(w + 'x' + h + ' ' + e.message));
    if (CONTROL) for (const f of ['contest.html', 'contest-ui.js']) await p.route('**/assets/l6/' + f + '*', r => r.fulfill({ status: 200, contentType: /html$/.test(f) ? 'text/html' : 'text/javascript', body: head(f) }));
    await p.goto(PAGE + hash({ stage: 'contest', seat: 'A', seats: ['A'], room: '', seed: 'fit' + w + h, names: ['Aoife Testpupil'] }));
    await sleep(1200);
    const seen = new Set(); let screens = 0, fails = 0, ended = false;
    for (let step = 0; step < 220 && !ended; step++) {
      await sleep(350);
      const m = await p.evaluate(measure, fit).catch(() => null);
      if (!m) continue;
      const key = m.acts + '|' + m.where;
      if (m.acts && !seen.has(key)) {
        seen.add(key); screens++;
        const ok = !m.off.length && !m.spill.length && (!fit || m.scroll <= 1);
        if (!ok) { fails++; gate(false, w + 'x' + h + ' "' + m.where + '" (' + m.acts + '): ' + (m.off.length ? m.off.join('; ') + ' off the card' : '') + (fit && m.scroll > 1 ? ' card hides ' + m.scroll + 'px' : '') + (m.spill.length ? ' spills: ' + m.spill.join(', ') : '')); }
      }
      const order = ['cont', 'next', 'noticeok', 'lock', 'pick', 'filmgo', 'introgo', 'filmplay', 'start'];
      const go = order.find(a => m.acts.split(',').includes(a));
      if (!go) continue;
      if (go === 'cont') { ended = true; break; }
      await p.evaluate(a => { const b = [...document.querySelectorAll('#card [data-act="' + a + '"]')].find(x => x.offsetParent && !x.disabled); if (b) b.click(); }, go);
      if (go === 'filmplay') await sleep(500);
    }
    gate(ended && fails === 0, w + 'x' + h + (fit ? ' (fit)' : ' (small)') + ': ' + screens + ' screens, ' + (ended ? 'played to the result' : 'DID NOT REACH THE RESULT') + ', ' + fails + ' with a button off the card, a part spilling out of its box' + (fit ? ' or a hidden part' : ''));
    await ctx.close();
  }
  gate(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await browser.close();
  console.log(bad ? 'qa-l6-contestfit: ' + bad + ' FAILED' : 'qa-l6-contestfit: ALL GREEN');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ERR', e.message); process.exit(2); });
