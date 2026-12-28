/* qa-evaluation-page.js - the staff side's Evaluations tab, for EVERY lesson.
 *
 * DAMIEN, 28 Dec 2026: "yes, build the evaluation page with those two changes" and
 * "make sure that every lesson is able to use this new layout" (DFM 420).
 * The two changes: every comment shows in full (more than ten: the first eight and a
 * "Show all N" button), and the sort buttons are "Who to speak to first" / "A to Z",
 * which only ever change the order.
 *
 * Nothing here is a list of lessons: the lessons come from the three manifests, so a
 * lesson written next year is checked the day it exists. The expected numbers are worked
 * out from the staged class, never read back from the page's own code.
 *
 *   node qa-evaluation-page.js          (KS3DT_SERVER, KS3DT_SRC)
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '../../..');
const SRC = process.env.KS3DT_SRC || '/Users/damiengartland/Desktop/Claude Work/KS3 DT Platform/content-src';
const SERVER = process.env.KS3DT_SERVER || 'http://localhost:8096';
const staff = fs.readFileSync(path.join(ROOT, 'ks3-dt/platform/staff.js'), 'utf8');
const KEYS = JSON.parse(fs.readFileSync(path.join(ROOT, 'ks3-dt/content/dev-keys.json'), 'utf8'));
const FAILS = []; let PASS = 0;
function check(ok, msg) { if (ok) PASS++; else { FAILS.push(msg); console.log('  FAIL  ' + msg); } }
const said = m => console.log(m);

/* ---------- every lesson, from the manifests ---------- */
const LESSONS = [];
['j1', 'j2', 'j3'].forEach(y => {
  const man = JSON.parse(fs.readFileSync(path.join(SRC, y, 'manifest.json'), 'utf8'));
  (man.lessons || []).forEach(le => {
    const file = path.join(SRC, /\.json$/.test(le.file) ? le.file : le.file + '.json');
    if (!fs.existsSync(file)) return;
    const L = JSON.parse(fs.readFileSync(file, 'utf8'));
    const o = { y, num: String(le.num), id: le.id, title: le.title, statements: [], older: false, enjoy: false, exit: [] };
    if (L.exit && L.exit.items) o.exit = L.exit.items;
    (L.chunks || []).forEach(c => {
      const g = c.config || {};
      if (c.engine === 'exitcheck' && g.items && !(L.exit && L.exit.items)) o.exit = g.items;
      if (c.engine === 'selfeval') { o.statements = g.statements; o.older = true; }
      if (g.felt) o.statements = g.felt;
      if (g.enjoy) o.enjoy = true;
    });
    const k = Object.keys(KEYS).find(x => x === le.id || x.split('/').pop() === le.id) || Object.keys(KEYS).find(x => x.split('/').pop() === path.basename(file, '.json'));
    o.key = KEYS[k] || {};
    LESSONS.push(o);
  });
});

/* ---------- A. every lesson has what the page needs ---------- */
said('== A. every lesson has what the page needs');
check(LESSONS.length >= 31, 'all the lessons were found (' + LESSONS.length + ')');
const m = /\/\* EVAL_SHORT start \*\/([\s\S]*?)\/\* EVAL_SHORT end \*\//.exec(staff);
const SHORT = m ? new Function(m[1] + '; return EVAL_SHORT;')() : {};
const shortOk = s => typeof SHORT[s] === 'string' && SHORT[s].length > 2 && SHORT[s].length <= 24;
const used = {};
LESSONS.forEach(L => {
  const at = L.y + ' lesson ' + L.num;
  check(L.statements.length >= 3, at + ' has its evaluation statements');
  check(L.older || L.enjoy, at + ' asks how the hour felt, or whether she enjoyed it');
  check(L.exit.length > 0 && L.exit.every(it => L.key[it.id]), at + ' has end questions with a key');
  L.statements.forEach(s => { used[s] = 1; check(shortOk(s), at + ': no short column name (24 letters or fewer) in EVAL_SHORT for "' + s + '"'); });
  check(new Set(L.statements.map(s => SHORT[s])).size === L.statements.length, at + ': two columns share one short name');
});
Object.keys(SHORT).forEach(s => check(used[s], 'EVAL_SHORT names a statement no lesson has: "' + s + '"'));
check(!shortOk('I can do a thing nobody wrote a short name for.'), 'CONTROL: a new statement with no short name is caught');

/* ---------- the staged class: 24 pupils, every kind of answer ---------- */
const NAMES = ['Anya Murphy', 'Anya McCann', 'Beth Rooney', 'Cara Small', 'Dana Quinn', 'Eimear O\'Hare', 'Fay Larkin', 'Grace Boyle', 'Holly Devlin',
  'Isla Fearon', 'Jane Magee', 'Kate Toner', 'Lucy Doran', 'Maeve Hughes', 'Niamh Rice', 'Orla Devine', 'Poppy Carr', 'MOBrien482',
  'Rose Keenan', 'Sinead Farrell', 'Tara Cunningham-McLoughlin', 'Una Grant', 'Vera Lynch', 'Zoe Mackin'];
const LONG = 'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW'; // 60, no spaces: the worst fit
function answers(L, i) {
  /* pupil 22 never started; 21 is part way; the rest finished */
  const n = L.statements.length, q = L.exit.length;
  if (i === 22) return null;
  if (i === 21) return { st: 1, conf: '', exit: '', diff: '', comment: '' };
  let conf = '2'.repeat(n), right = q, comment = '';
  if (i === 4) { conf = '0'.repeat(n); right = 0; comment = 'I got lost when it sped up <b>& "stopped"</b>'; }
  else if (i === 9) { conf = '2'.repeat(n); right = 0; }
  else if (i === 11) { conf = '1'.repeat(n); right = 0; }
  else if (i === 0) { conf = '0' + '2'.repeat(n - 1); }
  else if (i === 1) { conf = '0' + '1'.repeat(n - 1); comment = LONG; }
  else if (i % 5 === 3) conf = '2'.repeat(n - 1) + '1';
  if (i === 6) comment = 'Loved it';
  if (L.many && i >= 7 && !comment) comment = 'Comment number ' + i + ' from me';
  let exit = L.exit.map((it, j) => { const a = Number(L.key[it.id].a); return j < right ? String(a) : String(a === 0 ? 1 : 0); }).join('');
  if (i === 11) exit = 'x' + exit.slice(1);
  return { st: 2, conf, exit, diff: L.older ? String(i % 3) : (L.enjoy ? 'e' + (i % 3) : ''), comment };
}
function stage(y, list, now) {
  const CLS = 'QA-Eval-' + y, tmin = Math.floor((now - 1767225600000) / 60000);
  const s = { passcode: 'demo', classes: [{ name: CLS, owner: 'teacher@demo', year: y, created: new Date(now - 7 * 864e5).toISOString() }],
    locks: { [CLS]: {} }, hods: [], cfg: {}, team: {}, pupils: {}, userProps: {} };
  s.cfg[CLS] = { lb: { mode: 'off', basis: 'xp', names: 'codename', topN: 0 }, absDays: 5, cover: { on: 0, lesson: '', ts: 0 }, pairing: { on: 1 }, tn: { mode: 'team' } };
  list.forEach((L, i) => { s.locks[CLS][L.num] = { u: tmin - 9000 + i * 100, on: 1 }; });
  NAMES.forEach((name, i) => {
    const rec = { n: name, cn: 'Heron ' + i, j: tmin - 9000, xp: 50, g: '', L: {} };
    list.forEach(L => {
      const a = answers(L, i);
      if (a) rec.L[L.num] = [a.st, 40, '', a.exit, a.conf ? a.conf + '|' + a.diff : '', tmin - 5, 40, 0, a.comment, 6, 7];
    });
    s.pupils[CLS + ':p' + i + '@demo'] = rec;
  });
  return { CLS, s };
}

async function openTab(page, y, list) {
  const st = stage(y, list, Date.now());
  /* no ?class= : that link would join this browser to the class as a 25th pupil */
  await page.goto(SERVER + '/ks3-dt/platform/index.html', { waitUntil: 'domcontentloaded' });
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('ks3dt-dev', JSON.stringify(s)); }, st.s);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.Staff);
  await page.evaluate(() => window.Staff.open());
  await page.waitForSelector('#sf-pass, .staff-tab', { timeout: 20000 });
  if (await page.$('#sf-pass')) { await page.fill('#sf-pass', 'demo'); await page.evaluate(() => document.querySelector('[data-action="gate-go"]').click()); }
  await page.waitForSelector('[data-action="select-class"]', { timeout: 20000 });
  await page.evaluate(c => document.querySelector('[data-action="select-class"][data-class="' + c + '"]').click(), st.CLS);
  await tab(page, 'evaluations');
}
async function tab(page, id) {
  await page.waitForTimeout(150);
  await page.evaluate(i => { const b = document.querySelector('.staff-tab[data-tab="' + i + '"]'); if (!b) throw new Error('there is no "' + i + '" tab'); b.click(); }, id);
}
const show = async (page, num) => {
  await page.waitForSelector('#eval-lesson-sel', { timeout: 20000 });
  await page.evaluate(n => { const s = document.getElementById('eval-lesson-sel'); s.value = n; s.dispatchEvent(new Event('change', { bubbles: true })); }, num);
  await page.waitForSelector('.ev-page[data-lesson="' + num + '"]', { timeout: 20000 });
};

/* everything the page shows, read once from the real DOM */
const read = page => page.evaluate(() => {
  const t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const all = (s, r) => Array.from((r || document).querySelectorAll(s));
  const P = document.querySelector('.ev-page');
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const cut = e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2;
  const card = document.querySelector('.staff-card').getBoundingClientRect();
  return {
    head: t(P.querySelector('.ev-title')), totals: t(P.querySelector('.ev-totals')), text: t(P),
    bars: all('.ev-can', P).map(b => ({ s: t(b.querySelector('.ev-can-s')), segs: all('.ev-seg', b).map(t), not: t(b.querySelector('.ev-notyet')) })),
    quotes: all('.ev-quote', P).filter(vis).map(x => ({ who: t(x.querySelector('.ev-quote-name')), says: x.querySelector('.ev-quote-text').textContent, cut: cut(x) || cut(x.querySelector('.ev-quote-text')) })),
    quoteHead: t(P.querySelector('.ev-quotes h4')), more: t(P.querySelector('[data-action="ev-quotes"]')),
    cols: all('.ev-table th', P).map(t),
    rows: all('.ev-row', P).filter(vis).map(r => ({ email: r.getAttribute('data-email'), name: t(r.querySelector('.ev-name')), chips: all('.ev-chip', r).map(t), qs: t(r.querySelector('.ev-q')), why: t(r.querySelector('.ev-why')) })),
    sorts: all('[data-action="ev-sort"]', P).map(b => ({ w: t(b), on: b.getAttribute('aria-pressed') })),
    cut: all('.ev-seg, .ev-chip, .ev-btn, .ev-table th, .ev-why, .ev-name', P).filter(vis).filter(cut).map(t),
    wide: all('.ev-page *').filter(vis).filter(e => e.getBoundingClientRect().right > card.right + 1).length,
    side: P.scrollWidth > P.clientWidth + 1
  };
});

const WORDS = L => L.older ? ['Not yet', 'Getting there', 'I can'] : ['Not yet', 'Nearly', 'Yes'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function lessonChecks(page, L) {
  const at = L.y + ' lesson ' + L.num;
  await show(page, L.num);
  const d = await read(page), A = NAMES.map((n, i) => answers(L, i)), W = WORDS(L);
  check(d.head.indexOf(L.title) !== -1, at + ': the heading names the lesson');
  check(/22 finished/.test(d.totals) && /1 still working/.test(d.totals) && /1 not started/.test(d.totals), at + ': the totals are right (' + d.totals + ')');
  const c = [0, 1, 2].map(v => A.filter((a, i) => a && a.st === 2 && i % 3 === v).length);
  const want = L.older ? c[0] + ' easy, ' + c[1] + ' just right, ' + c[2] + ' tricky' : c[2] + ' yes, ' + c[1] + ' a bit, ' + c[0] + ' no';
  check(d.totals.indexOf(want) !== -1, at + ': how the hour felt is right as totals (wanted "' + want + '")');
  check(same(d.bars.map(b => b.s), L.statements), at + ': every statement is on the page, in full, in order');
  L.statements.forEach((s, n) => {
    const v = [2, 1, 0].map(k => [A.filter(a => a && a.conf.charAt(n) === String(k)).length, W[k].toLowerCase().replace(/^i /, 'I ')]).filter(x => x[0]).map(x => x[0] + ' ' + x[1]);
    check(d.bars[n] && same(d.bars[n].segs, v), at + ': bar ' + (n + 1) + ' is right (' + (d.bars[n] || {}).segs + ' / ' + v + ')');
  });
  check(/Anya Murphy, Anya McCann|Anya McCann, Anya Murphy/.test(d.bars[0].not) && /Dana Q\./.test(d.bars[0].not), at + ': "not yet" names the girls, in full when two would look the same');
  check(d.rows.length === NAMES.length, at + ': every pupil is in the list (' + d.rows.length + ')');
  check(same(d.cols.slice(1, 1 + L.statements.length), L.statements.map(s => SHORT[s])), at + ': the columns carry the short names');
  A.forEach((a, i) => {
    const r = d.rows.find(x => x.email === 'p' + i + '@demo') || { chips: [] };
    const chips = a && a.conf ? a.conf.split('').map(k => W[Number(k)]) : [];
    check(same(r.chips, chips), at + ': ' + NAMES[i] + "'s answers are hers, in the words she pressed");
  });
  const first = d.rows[0] || {}, by = i => d.rows.find(x => x.email === 'p' + i + '@demo') || {};
  check(first.email === 'p4@demo', at + ': the girl saying not yet to everything is first');
  check(/not yet to all/.test(by(4).why), at + ': and the page says why (' + by(4).why + ')');
  check(/can do all/.test(by(9).why) && /but/.test(by(9).why), at + ': all yes but the questions went wrong is spotted (' + by(9).why + ')');
  check(d.rows.findIndex(x => x.email === 'p9@demo') < 6, at + ': and she is near the top');
  check(by(9).qs === '0 of ' + L.exit.length, at + ': her end questions are counted (' + by(9).qs + ')');
  check(d.rows[23].email === 'p22@demo', at + ': the girl who never started is last');
  const wrote = A.filter(a => a && a.comment);
  check(d.quoteHead.indexOf('(' + wrote.length + ')') !== -1, at + ': the comment count is right');
  check(d.quotes.length === (wrote.length > 10 ? 8 : wrote.length) && d.quotes.every(x => !x.cut && wrote.some(a => a.comment === x.says)), at + ': the comments show in full, word for word');
  check(!d.cut.length, at + ': words cut off: ' + d.cut.slice(0, 3).join(' | '));
  check(!d.wide && !d.side, at + ': nothing runs off the side');
  /* open a girl: every question, in full */
  await page.evaluate(() => document.querySelector('.ev-row[data-email="p4@demo"] [data-action="ev-open"]').click());
  await page.waitForSelector('.ev-more');
  const o = await page.evaluate(() => { const e = document.querySelector('.ev-more'); return { n: e.querySelectorAll('.ev-ask').length, wrong: e.querySelectorAll('.ev-ask.is-wrong').length, t: e.textContent, wide: e.scrollWidth > e.clientWidth + 1, asks: Array.from(e.querySelectorAll('.ev-ask-q')).map(x => x.textContent.replace(/[\s`]+/g, '')) }; });
  check(o.n === L.exit.length && o.wrong === o.n, at + ': opening her shows each end question and that she got it wrong');
  check(same(o.asks, L.exit.map(it => String(it.stem).replace(/[\s`]+/g, ''))), at + ': and each question is there in full');
  check(o.t.indexOf('I got lost when it sped up <b>& "stopped"</b>') !== -1, at + ': and what she wrote, exactly as she typed it');
  check(!o.wide, at + ': the opened part fits');
  check(!/enjoyed/i.test(o.t), at + ': whether she enjoyed it is never shown against her name');
}

async function behaviour(page, L) {
  const at = L.y + ' lesson ' + L.num;
  await show(page, L.num);
  let d = await read(page);
  check(same(d.sorts.map(s => s.w), ['Who to speak to first', 'A to Z']) && /Sort by:/.test(d.text), at + ': the sort buttons say what they do');
  const before = d.rows.map(r => r.email).sort();
  await page.evaluate(() => document.querySelector('[data-action="ev-sort"][data-sort="az"]').click());
  const z = await read(page);
  check(same(z.rows.map(r => r.name), z.rows.map(r => r.name).slice().sort((a, b) => a.localeCompare(b))), at + ': A to Z is A to Z');
  check(same(z.rows.map(r => r.email).sort(), before), at + ': sorting hides nobody');
  check(z.sorts[1].on === 'true' && z.sorts[0].on === 'false', at + ': the button in use is marked');
  await page.evaluate(() => document.querySelector('[data-action="ev-sort"][data-sort="speak"]').click());
  /* comments: eight, then all of them, then eight */
  const all = NAMES.map((n, i) => answers(L, i)).filter(a => a && a.comment);
  check(d.more === 'Show all ' + all.length && d.quotes.length === 8, at + ': many comments: eight and a "Show all ' + all.length + '" button (' + d.more + ')');
  await page.evaluate(() => document.querySelector('[data-action="ev-quotes"]').click());
  d = await read(page);
  check(d.quotes.length === all.length && d.quotes.every(q => !q.cut) && all.every(a => d.quotes.some(q => q.says === a.comment)), at + ': the button opens every one, in full, in the same box');
  check(/Show fewer/.test(d.more), at + ': and there is a way back');
  /* CONTROLS: the reading above has to notice a clipped comment and a hidden girl */
  await page.addStyleTag({ content: '.ev-quote-text{max-width:8ch!important;overflow:hidden!important;white-space:nowrap!important;display:block!important}.ev-row:nth-of-type(3){display:none!important}' });
  const bad = await read(page);
  check(bad.quotes.some(q => q.cut), 'CONTROL: a clipped comment is noticed');
  check(bad.rows.length < NAMES.length, 'CONTROL: a hidden girl is noticed');
  await page.evaluate(() => { const s = document.querySelectorAll('head style, body style'); s[s.length - 1].remove(); });
  /* spoken to: saved, sinks, the Live tab agrees, and it can be undone */
  const rec = () => page.evaluate(c => JSON.parse(localStorage.getItem('ks3dt-dev')).pupils[c.k].L[c.n][2], { k: 'QA-Eval-' + L.y + ':p4@demo', n: L.num });
  const open = () => page.evaluate(() => { if (!document.querySelector('.ev-more')) document.querySelector('.ev-row[data-email="p4@demo"] [data-action="ev-open"]').click(); });
  await open();
  /* a save that fails says so and leaves the button working */
  await page.evaluate(() => { window.__c = window.App.call; window.App.call = function (w, p) { return p && p.sub === 'flagHandled' ? Promise.resolve({ ok: false }) : window.__c.apply(window.App, arguments); }; });
  await page.evaluate(() => document.querySelector('[data-action="ev-spoke"]').click());
  await page.waitForTimeout(400);
  const f = await page.evaluate(() => ({ t: document.querySelector('.ev-more').textContent, dis: document.querySelector('[data-action="ev-spoke"]').disabled }));
  check(/did not save/i.test(f.t) && !f.dis, at + ': a save that fails says so, and can be tried again');
  await page.evaluate(() => { window.App.call = window.__c; document.querySelector('[data-action="ev-spoke"]').click(); });
  check(await page.evaluate(() => /Saving/.test(document.querySelector('.ev-more').textContent)), at + ': the button says Saving while it saves');
  await page.waitForFunction(() => /You spoke to her/.test((document.querySelector('.ev-more') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {});
  check(/hv=[1-9]/.test(await rec()) && /hf=[1-9]/.test(await rec()), at + ': "I have spoken to her" is saved for both of her reasons');
  d = await read(page);
  check(d.rows.length === NAMES.length && d.rows[0].email !== 'p4@demo' && /You spoke to her/.test(d.rows.find(r => r.email === 'p4@demo').why), at + ': she drops below the girls still to see, and stays in the list');
  await tab(page, 'live');
  await page.waitForSelector('.dash-table [data-action="flag-toggle"][data-email="p4@demo"]', { timeout: 20000 });
  check(await page.evaluate(n => Array.from(document.querySelectorAll('[data-action="flag-toggle"][data-email="p4@demo"][data-lesson="' + n + '"]')).every(b => b.classList.contains('flag-done')), L.num), at + ': the Live tab agrees she has been seen');
  await tab(page, 'evaluations');
  await page.waitForSelector('.ev-page');
  await open();
  await page.evaluate(() => document.querySelector('[data-action="ev-spoke"][data-on="0"]').click());
  await page.waitForFunction(() => { const r = document.querySelector('.ev-row'); return r && r.getAttribute('data-email') === 'p4@demo'; }, null, { timeout: 8000 }).catch(() => {});
  d = await read(page);
  check(d.rows[0].email === 'p4@demo' && !/hv=[1-9]/.test(await rec()), at + ': Undo puts her back at the top');
  /* going to another tab while it loads never draws this page over it */
  await tab(page, 'live'); await tab(page, 'evaluations'); await tab(page, 'guide');
  await page.waitForTimeout(1500);
  check(!(await page.$('.ev-page')) && !(await page.$('.dash-table')), at + ': leaving the tab while it loads leaves the new tab alone');
}

(async () => {
  said('== B. every lesson drawn, at his size and a small one');
  const browser = await chromium.launch({ channel: undefined });
  const errs = [];
  await Promise.all(['j1', 'j2', 'j3'].map(async y => {
    const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
    page.on('pageerror', e => errs.push(y + ': ' + e.message));
    try {
      const list = LESSONS.filter(l => l.y === y);
      const many = [list.find(l => l.older), list.filter(l => l.enjoy).pop()].filter(Boolean);
      many.forEach(l => { l.many = true; });
      await openTab(page, y, list);
      for (const L of list) await lessonChecks(page, L);
      for (const L of many) { await tab(page, 'evaluations'); await behaviour(page, L); }
      await tab(page, 'evaluations');
      await page.waitForSelector('.ev-page');
      await page.setViewportSize({ width: 820, height: 900 });
      for (const L of list) { await show(page, L.num); const d = await read(page); check(!d.wide && !d.cut.length, y + ' lesson ' + L.num + ': fits a narrow window (' + d.cut.slice(0, 2).join(' | ') + ')'); }
    } catch (e) { check(false, y + ' stopped: ' + e.message.split('\n')[0]); }
  }));
  check(!errs.length, 'no errors on the page: ' + errs.slice(0, 2).join(' / '));
  await browser.close();
  console.log('\n' + PASS + ' passed, ' + FAILS.length + ' failed');
  process.exit(FAILS.length ? 1 : 0);
})();
