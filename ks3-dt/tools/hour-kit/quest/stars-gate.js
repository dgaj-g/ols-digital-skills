/* J2 L9 Query Quest — STARS gate (24 Dec, law 3). Once she holds a game's three discs, each win there earns the next of five stars, and every star gives her less time.
   Played in the page itself, in all twelve games: a game with a disc still to win never starts a star go; a star go knows its number; its clock is never longer than the one before and star 5 is shorter than
   an ordinary go; a win earns exactly one star, shows it and is kept; a go that is not won earns nothing; after star 5 nothing more is promised; the list counts to 60.
   Controls (copies that must FAIL): a star for losing; the same clock on every star; star goes before the discs.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/quest/stars-gate.js */
const puppeteer = require('puppeteer'), fs = require('fs'), os = require('os'), path = require('path');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'quest'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'qq-stars-'));
const copy = (name, a, b) => { const d = path.join(T, name), f = path.join(d, 'hour', 'lesson.js'); fs.cpSync(A, d, { recursive: true }); const s = fs.readFileSync(f, 'utf8'); if (s.split(a).length !== 2) throw new Error('control ' + name + ' does not fit lesson.js'); fs.writeFileSync(f, s.replace(a, b)); return d; };
const inPage = async () => {   /* runs in the page */
  const E = QuestEngine, bad = [], ids = E.XIDS, FULL = { ph: 'ready', fin: 1, played: 1, won: 1, best: 999 }, wait = () => new Promise(r => setTimeout(r, 0)), S = window.STRINGS;
  const put = (id, x) => { const s = App.st(); s.x[id] = Object.assign({}, x); s.scr = 'x-menu'; s.done = s.done || {}; Shell.save(); Shell.render(); }, x = id => App.st().x[id];
  const hit = s => { const e = document.querySelector(s); if (!e || e.disabled) return false; e.click(); return true; }, ended = id => x(id).ph === 'end', txt = () => document.getElementById('stage').innerText;
  const start = id => { hit('#stage .tile[data-arg="' + id + '"]'); const lv = x(id).lv || 0; for (let k = 0; k < 6 && x(id).ph === 'ready'; k++) hit(App.auto()[0]); return lv; };
  const play = async (id, lose) => { for (let k = 0; k < 900 && !ended(id); k++) { const t = lose && document.querySelector('[data-act="tick"]'), fire = lose && id === 'storm' && x(id).ph === 'set'; if (!(fire ? hit('[data-act="fire"]') : t ? hit('[data-act="tick"]') : hit(App.auto()[0]))) { if (document.getElementById('qq-hold') || App.info().busy) await new Promise(r => setTimeout(r, 30)); else hit('[data-act="tick"]'); } if (k % 8 === 0) await wait(); } return ended(id); };
  const note = [];
  for (const id of ids) {
    put(id, { ph: 'ready', fin: 1, played: 1, best: 0 }); if (start(id)) bad.push(id + ': a star go with discs still to win');
    let won = 0;
    for (let k = 0; k < 5; k++) {
      put(id, Object.assign({}, FULL, { st: k, play: k })); const lv = start(id); if (lv !== k + 1) bad.push(id + ': star go ' + (k + 1) + ' starts as ' + lv);
      if (!/Star \d/.test(txt())) bad.push(id + ': star go ' + (k + 1) + ' does not show its star');
      if (!await play(id)) { bad.push(id + ': star go ' + (k + 1) + ' never ends'); continue; }
      const g = x(id), up = (g.st || 0) - k, lab = txt().indexOf('Star ' + (k + 1) + ' won!') >= 0; if (up !== (lab ? 1 : 0)) bad.push(id + ': star ' + (k + 1) + ' went up by ' + up + ' and the screen says ' + (lab ? 'won' : 'not won')); won += up;
      if (E.discs(id, g) !== 3) bad.push(id + ': a disc was lost on star go ' + (k + 1));
    }
    if (!won) bad.push(id + ': no star was ever won by right answers');
    put(id, Object.assign({}, FULL, { st: 2 })); start(id); if (!await play(id, true)) bad.push(id + ': a go left to run out never ends'); else { const w = x(id).st || 0, said = /Star \d won!/.test(txt()); if (w !== 2 && !said) bad.push(id + ': a star came without a word'); if (id !== 'bigtop' && w !== 2) bad.push(id + ': a go she never answered earned a star'); }
    put(id, Object.assign({}, FULL, { st: 5 })); if (start(id) !== 5) bad.push(id + ': after star 5 the go is not a star 5 go'); await play(id); if (x(id).st !== 5 || /Star \d won!/.test(txt())) bad.push(id + ': something is promised after star 5');
    note.push(id + ' ' + won);
  }
  ids.forEach(id => { App.st().x[id] = Object.assign({}, FULL, { st: 5 }); }); App.st().scr = 'x-menu'; Shell.save(); Shell.render(); if (!/60 of 60/.test(txt())) bad.push('the list does not count 60 stars');
  return { bad, note };
};
const clocks = async () => {   /* runs in the page at ordinary speed: the length of a clock is the time used so far over the part of the bar that has gone */
  const E = QuestEngine, bad = [], note = [], sleep = n => new Promise(r => setTimeout(r, n)), hit = s => { const e = document.querySelector(s); if (e) e.click(); }, FULL = { fin: 1, played: 1, won: 1, best: 999 };
  for (const id of E.XIDS) { const t = [];
    for (let k = id === 'bigtop' ? 1 : 0; k <= 5; k++) { const s = App.st(); s.x[id] = k ? Object.assign({ ph: 'ready', st: k - 1 }, FULL) : { ph: 'ready', fin: 1, played: 1 }; s.scr = 'x-menu'; Shell.save(); Shell.render(); hit('#stage .tile[data-arg="' + id + '"]'); hit('#stage [data-act="start"]'); await sleep(190);
      for (let w = 0; w < 40; w++) { const g0 = App.st().x[id], c0 = document.getElementById('qq-clk'); if (c0 && g0.t > 0 && parseFloat(c0.style.width) < 99.9) break; await sleep(50); }
      const g = App.st().x[id], c = document.getElementById('qq-clk'); t.push(c && g.t > 0 ? Math.round(g.t / (1 - parseFloat(c.style.width) / 100)) : 0); }
    if (t.some(n => !(n > 0))) bad.push(id + ': a clock is missing (' + t + ')'); t.forEach((n, i) => { if (i && n > t[i - 1]) bad.push(id + ': more time on a later star (' + t + ')'); }); if (t[t.length - 1] >= t[0] * 0.8) bad.push(id + ': star 5 is hardly shorter (' + t + ')'); if (t[t.length - 1] < 4) bad.push(id + ': star 5 is under 4 seconds (' + t + ')'); note.push(id + ' ' + t.join('/')); }
  return { bad, note };
};
(async () => {
  const b = await puppeteer.launch({ headless: 'shell' });
  const run = async (dir, who, fn) => { const p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.setViewport({ width: 1366, height: 520 }); await p.goto('file://' + path.join(dir, 'hour.html') + (fn ? '?f=new#' : '?f=new-fast#') + encodeURIComponent(JSON.stringify({ who, words: {} }))); await p.waitForFunction(() => window.App && App.info && window.QuestEngine); const r = await p.evaluate(fn || inPage); await p.close(); return { bad: r.bad.concat(errs), note: r.note }; };
  const C = [['a star for a go she did not win', copy('lose', 'if (win && G.lv >', 'if (G.lv >')], ['the same clock on every star', copy('pace', 'pace: [0.85, 0.75, 0.67, 0.6, 0.53]', 'pace: [1, 1, 1, 1, 1]')], ['star goes before the discs are won', copy('early', 'E.discs(id, G) >= E.DISCN) { keep.st', 'E.discs(id, G) >= 0) { keep.st')]];
  const rs = await Promise.all([run(A, 's1'), run(A, 's2'), run(A, 's1', clocks)].concat(C.map((c, i) => run(c[1], 's1', i === 1 ? clocks : null))));
  let ok = true; rs.slice(0, 3).forEach((r, i) => { if (r.bad.length) ok = false; console.log((r.bad.length ? 'FAIL' : 'PASS') + (i < 2 ? ' stars, pupil ' + (i + 1) + ' · twelve games · stars won in five goes: ' : ' clocks in seconds, ordinary go then stars 1 to 5: ') + r.note.join(', ')); r.bad.slice(0, 20).forEach(x => console.log('   ' + x)); });
  C.forEach((c, i) => { const r = rs[i + 3]; if (!r.bad.length) ok = false; console.log((r.bad.length ? 'PASS' : 'FAIL') + ' control (' + c[0] + ') is ' + (r.bad.length ? 'caught: ' + r.bad[0] : 'NOT caught')); });
  await b.close(); fs.rmSync(T, { recursive: true, force: true }); console.log(ok ? 'STARS GATE PASSES' : 'STARS GATE FAILED'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('STARS GATE FAILED ' + e.stack); process.exit(1); });
