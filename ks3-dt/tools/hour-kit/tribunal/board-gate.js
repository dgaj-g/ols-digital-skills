// The Tribunal: the final board says what really happened at each appeal, and the stamp on Conor's clip never covers its name.
// A ruling she kept after a slip was "Shaken, but it stood"; only one she ruled again on stood "after a new ruling".
// node ks3-dt/tools/hour-kit/tribunal/board-gate.js [picture folder]
'use strict';
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs');
const DIR = path.resolve(__dirname, '../../../platform/assets/tribunal'), PAGE = 'file://' + DIR + '/hour.html', LESSON = DIR + '/hour/lesson.js';
const OUT = process.argv[2] || '';
const SIZES = [[1366, 379], [1366, 520], [1024, 768], [1920, 1080]];
const NEW = 'A[k].first ? S.ap.first : A[k].re ? S.ap.later : S.ap.shook', OLD = 'A[k].first ? S.ap.first : S.ap.later';
const CENTRE = '.tr-played .tr-stamp { margin-left:0 !important; transform-origin:center !important; animation-name:trStamp !important; }';
const open = async (b, w, h, scr, who, old) => {
  const g = await b.newPage(); await g.setViewport({ width: w, height: h });
  if (old) { await g.setRequestInterception(true); g.on('request', r => /hour\/lesson\.js/.test(r.url()) ? r.respond({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(LESSON, 'utf8').replace(NEW, OLD) }) : r.continue()); }
  await g.goto(PAGE + '?f=new-at_' + scr + '#' + encodeURIComponent(JSON.stringify({ who: who, words: {} })));
  await g.waitForFunction(s => typeof App !== 'undefined' && App.info && App.info().scr === s, { timeout: 15000 }, scr);
  await g.evaluate(() => { const v = document.getElementById('veilBtn'); if (v && v.offsetParent) v.click(); });
  return g;
};
async function board(b, w, h, old) {
  const g = await open(b, w, h, 'out', 'bd' + w + 'x' + h + (old ? 'c' : ''), old);
  const r = await g.evaluate(() => {
    const A = App.st().m.ap; A[0].first = 1; A[0].re = 0; A[1].first = 0; A[1].re = 0; A[2].first = 0; A[2].re = 1; Shell.render();
    const T = STRINGS.ap, all = [T.first, T.shook, T.later], cards = Array.from(document.querySelectorAll('.tr-three > *'));
    const spill = Array.from(document.querySelectorAll('.tr-three *')).filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0).length;
    return { got: cards.map(c => all.filter(t => c.textContent.includes(t)).join('+')), want: all, spill, low: Math.round(Math.max(...cards.map(c => c.getBoundingClientRect().bottom))) };
  });
  if (OUT) await g.screenshot({ path: path.join(OUT, 'board-' + w + 'x' + h + (old ? '-control' : '') + '.png') });
  await g.close();
  if (r.got.join('|') !== r.want.join('|')) return { bad: 'the cards say ' + r.got.join(' | ') };
  if (r.spill) return { bad: r.spill + ' words spill out of a card' };
  if (r.low > h) return { bad: 'a card runs below the window' };
  return { ok: r.got.join(' | ') };
}
async function stamp(b, w, h, css) {
  const g = await open(b, w, h, 'c1guard', 'st' + w + 'x' + h + (css ? 'c' : '')); if (css) await g.addStyleTag({ content: css });
  let least = 999; const n = await g.$$eval('#trPick button', q => q.length);
  for (let i = 0; i < n; i++) {
    const r = await g.evaluate(k => {
      const more = document.querySelector('[data-act="more"]'); if (more) more.click();
      const q = document.querySelectorAll('#trPick button')[k]; if (!q || q.disabled) return null; q.click();
      const s = document.querySelector('.tr-played .tr-stamp'), t = document.querySelector('.tr-played > .words'); if (!s || !t) return null;
      const R = document.createRange(); R.selectNodeContents(t); let gap = 999;
      const a = s.getAnimations()[0]; if (!a) return -99; a.pause();
      for (let ms = 1600; ms <= 1900; ms += 25) {                            /* every moment of the stamp landing, and at rest */
        a.currentTime = ms; const x = s.getBoundingClientRect(), y = R.getBoundingClientRect();
        gap = Math.min(gap, x.top >= y.bottom ? x.top - y.bottom : x.left - y.right);
      }
      a.finish(); return gap;
    }, i);
    if (r !== null) least = Math.min(least, r);
  }
  if (OUT) { await g.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* endless ones */ } })); await g.screenshot({ path: path.join(OUT, 'stamp-' + w + 'x' + h + (css ? '-control' : '') + '.png') }); }
  await g.close(); least = Math.round(least * 10) / 10;
  if (least === 999) return { bad: 'no stamp was seen' };
  return least < 1 ? { bad: 'the stamp covers the clip name (gap ' + least + ' px)' } : { ok: 'gap ' + least + ' px at its closest' };
}
(async () => {
  if (!fs.readFileSync(LESSON, 'utf8').includes(NEW)) { console.log('BOARD GATE FAILS the control cannot find its line in lesson.js'); process.exit(1); }
  const b = await puppeteer.launch({ headless: 'shell' }); let bad = 0;
  const say = (name, r, control) => { const good = control ? !!r.bad : !r.bad; if (!good) bad++; console.log((good ? 'PASS ' : 'FAIL ') + name + ' · ' + (control ? (r.bad ? 'is caught: ' + r.bad : 'was NOT caught') : r.bad || r.ok)); };
  const B = await Promise.all(SIZES.map(z => board(b, z[0], z[1]))), T = await Promise.all(SIZES.map(z => stamp(b, z[0], z[1], '')));
  SIZES.forEach((z, i) => { say('BD ' + z.join(' x ') + ' final board', B[i]); say('ST ' + z.join(' x ') + ' clip stamp', T[i]); });
  say('control (the old board line)', await board(b, 1366, 520, 1), 1); say('control (the stamp growing from its middle)', await stamp(b, 1366, 520, CENTRE), 1);
  await b.close(); console.log(bad ? 'BOARD GATE FAILS' : 'BOARD GATE PASSES'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('BOARD GATE FAILS ' + e.message); process.exit(1); });
