// REACH gate: every help card written in strings.js is opened on a real screen, or named below as a fallback the lesson never shows.
// helpcheck.js walks one path plain and one path wrong-first. Some states sit off both paths (a comeback that misses, the helper left off,
// the last piece of evidence, a duel under a verdict that is not the middle one, a changed quick verdict, all ten judge levels cleared).
// This gate goes to each of them with the mouse, opens "Stuck? Show me", and holds it to the same rules.
// Run AFTER helpcheck.js (it reads that run's reports).   node ks3-dt/tools/hour-kit/tribunal/reach-gate.js [picture folder]
const puppeteer = require('puppeteer'), fs = require('fs'), path = require('path'), os = require('os');
const L = path.resolve(__dirname, '..', '..', '..', 'platform', 'assets', 'tribunal'), REP = path.join(os.tmpdir(), 'tribunal-helpcheck'), PIC = process.argv[2];
if (PIC) fs.mkdirSync(PIC, { recursive: true });
/* it reads the help check's reports, so when there are none it runs the help check first */
if (!fs.existsSync(REP)) require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'helpcheck.js')], { stdio: 'inherit', env: process.env });
global.window = {}; require(path.join(L, 'hour/strings.js')); const S = window.STRINGS;
/* the kit's own defaults: each place that would use one passes its own lines instead */
const FALLBACK = { 'quiz.helpNext': 'S.end has its own', 'readOn.help': 'every caller passes its own', 'x.helpEnd': 'every extra has its own', 'end.help': 'S.end.helps has one for each question' };
const q = (a, x) => '#stage [data-act="' + a + '"]' + (x == null ? '' : '[data-arg="' + x + '"]'), fault = [], none = [], seen = new Set(), sleep = ms => new Promise(r => setTimeout(r, ms));
const measure = () => {
  App.help(true); const vis = e => e.offsetParent !== null, box = document.getElementById('help').getBoundingClientRect(), sp = document.querySelector('.spot'), tg = document.getElementById('tag'), stage = document.getElementById('stage'), bad = [];
  const steps = [...document.querySelectorAll('#helpText li')].map(e => e.textContent), job = document.getElementById('job').textContent, tr = tg.style.display === 'block' ? tg.getBoundingClientRect() : null;
  if (!App.info().helpOpen) bad.push('did not open'); if (steps.length < 1 || steps.length > 3) bad.push(steps.length + ' steps');
  steps.forEach(t => { if (t.split(/\s+/).length > 10) bad.push('long step: ' + t); if (/undefined|\{|\}/.test(t)) bad.push('broken step: ' + t); });
  if (!sp) bad.push('nothing is ringed'); else {
    const r = sp.getBoundingClientRect(), bs = sp.matches('button') ? [sp] : [...sp.querySelectorAll('button')];
    if (r.top < box.bottom - 2 && r.bottom > box.top + 2) bad.push('help covers what it points at'); if (r.bottom > innerHeight + 2) bad.push('ring off the screen');
    if (bs.length === 1 && tr && tg.textContent.trim() === 'Choose one') bad.push('the label says choose, but there is one button'); if (bs.length && bs.every(e => e.disabled)) bad.push('the ring is on dead buttons'); if (sp.matches('button') && (job + steps.join(' ')).indexOf(sp.textContent.trim()) < 0) bad.push('the ringed button is not named');
  }
  const tw = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT), rg = document.createRange(), hit = (a, o) => a.left < o.right - 2 && a.right > o.left + 2 && a.top < o.bottom - 2 && a.bottom > o.top + 2; let nd;
  while ((nd = tw.nextNode())) { if (!nd.textContent.trim() || !vis(nd.parentElement)) continue; rg.selectNodeContents(nd); const rs = [...rg.getClientRects()], t = nd.textContent.trim().slice(0, 40); if (tr && rs.some(x => hit(x, tr))) bad.push('the label covers "' + t + '"'); if (rs.some(x => hit(x, box))) bad.push('the help box covers "' + t + '"'); }
  if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('the page is taller than the screen');
  document.querySelectorAll('button').forEach(e => { if (vis(e) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) bad.push('words outside a button: ' + e.textContent.trim().slice(0, 30)); });
  return { bad, steps, job, state: App.info().state, stage: stage.innerText.replace(/\s+/g, ' ').slice(0, 500) };
};
/* each place: the screen to open, a change to the saved state (or none), the clicks that get there, and the help list that must show */
const PLACES = [
  { n: 'helper-off', at: 'c2term', go: [q('sw', 1)], want: S.term.helpOff },
  { n: 'last-evidence', at: 'c2why', go: Array(5).fill(q('pass')), want: S.rest.helpLast },
  { n: 'quick-changed', x: 'quick', go: ['AUTO', q('pick', 0), q('chg')], want: S.quick.helpChg },
  { n: 'judge-all', x: 'judge', set: "App.st().x.judge.ph = 1", go: [], want: S.judge.helpAll },
  { n: 'stop-late', x: 'stop', set: "Object.assign(App.st().x.stop, { ph: 1, g: 1, t: 3400 })", go: [], want: S.stop.helpLate },   /* she let the clip run past three seconds */
  { n: 'fell-strong', at: 'ap1', again: 'strong', stop: 1, want: S.ap.helpOverStrong },   /* she gave in on strong evidence */
  { n: 'again-strong', at: 'ap1', again: 'strong', want: S.ap.helpAgainStrong },
  { n: 'again-open', at: 'ap1', again: 'open', want: S.ap.helpAgainOpen }   /* weak evidence fell, then she changed to a verdict it does back: nothing is faded */
];
[0, 1, 2].forEach(k => [0, 1, 2].forEach(o => PLACES.push({ n: 'come-' + (k + 1) + '-' + o, at: 'ap' + (k + 1), miss: { k, o }, want: S.ap.helpMiss })));
[0, 2].forEach(v => ['Back', 'Final'].forEach(w => PLACES.push({ n: 'duel-' + v + '-' + w.toLowerCase(), at: 'c3why', set: 'App.st().c[2].v = ' + v, duel: w, want: S.rest.ko['help' + w] })));
(async () => {
  const b = await puppeteer.launch({ headless: 'shell' });
  async function one(P, w, h) {
    const c = await b.createBrowserContext(), p = await c.newPage(), at = P.n + ' ' + w + 'x' + h; await p.setViewport({ width: w, height: h }); p.on('pageerror', e => fault.push(at + ': ' + e.message));
    const click = async s => { for (let i = 0; i < 5; i++) { const e = await p.$(s); if (!e) return false; try { await e.click(); await sleep(60); return true; } catch (x) { await sleep(60); } } return false; };
    try {
      await p.goto('file://' + path.join(L, 'hour.html') + '?f=new-fast-' + (P.x ? 'xmenu' : 'at_' + P.at) + '#' + encodeURIComponent(JSON.stringify({ who: 'reach-' + P.n, words: { a: 'b' } })));
      await p.waitForFunction(() => typeof App !== 'undefined' && App.info && document.getElementById('job').textContent.length > 5, { timeout: 20000 });
      if (await p.$eval('#veilBtn', e => !!e.offsetParent).catch(() => 0)) await click('#veilBtn');
      if (P.x) await click('.tile[data-arg="' + P.x + '"]');
      if (P.set) await p.evaluate(s => { eval(s); Shell.render(); }, P.set);
      if (P.miss) {   /* strong evidence, one of her three objections, then both comebacks that miss it */
        const wrong = await p.evaluate(m => {
          const st = App.st(), E = TribunalEngine, A = st.m.ap[m.k], c = st.c[m.k], its = E.evItems(m.k); let hit = null; A.dnd = 1;
          [1, 0, 2].forEach(v => its.forEach((x, i) => { if (!hit && !E.evWeak(x, v) && E.evObj(x, v, 0) === m.o + 1) hit = [v, i]; })); if (!hit) return null;
          c.v = hit[0]; c.why = hit[1]; Shell.render(); return [0, 1, 2].filter(j => E.apOutcome(its[c.why], c.v, m.o + 1, j) === 2);
        }, P.miss);
        if (!wrong) { none.push(P.n); await c.close(); return; }   /* no evidence in this case draws that objection */
        P.go = [q('ovr'), q('reply', wrong[0])]; if (P.miss.o === 1) P.go.push(q('reply', wrong[1]));
      }
      if (P.again) {
        const m = await p.evaluate(kind => {
          const E = TribunalEngine, c = App.st().c[0], its = E.evItems(0); let hit = null;
          [1, 0, 2].forEach(v => its.forEach((x, i) => [0, 1, 2].forEach(v2 => { if (hit) return; if (kind === 'strong' ? !E.evWeak(x, v) : E.evWeak(x, v) && v2 !== v && !E.evWeak(x, v2)) hit = [v, i, v2]; })));
          if (hit) { c.v = hit[0]; c.why = hit[1]; Shell.render(); } return hit;
        }, P.again);
        if (!m) { fault.push(at + ': no evidence leads here'); await c.close(); return; }
        P.go = (P.again === 'strong' ? [q('reply', 3), q('again')] : [q('ovr'), q('again'), q('chv'), q('v', m[2])]).slice(0, P.stop || 9);
      }
      if (P.duel) { P.go = (await p.evaluate(() => TribunalEngine.koFakes(2))).map(i => q('cull', i)).concat([q('bluff'), q('next')]); }
      for (let s of P.go) if (!await click(s === 'AUTO' ? await p.evaluate(() => App.auto()[0]) : s)) { fault.push(at + ': could not click ' + s); break; }
      if (P.duel) for (let i = 0; i < 6; i++) {   /* play on until this duel's own card is the one that would open */
        const hv = await p.evaluate(() => { App.help(true); const t = [...document.querySelectorAll('#helpText li')].map(e => e.textContent).join('|'); App.help(false); return t; });
        if (hv === P.want.join('|')) break; const a = await p.evaluate(() => App.auto()[0]); await click(a);
      }
      const r = await p.evaluate(measure); seen.add(r.steps.join('|')); r.bad.forEach(x => fault.push(at + ': ' + x));
      if (r.steps.join('|') !== P.want.join('|')) fault.push(at + ': wanted "' + P.want[0] + '", the card says "' + r.steps[0] + '"');
      if (PIC) { await p.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter(a => a.effect && a.effect.getComputedTiming().iterations !== Infinity).map(a => a.finished.catch(() => 0))), new Promise(z => setTimeout(z, 1500))])); await p.screenshot({ path: path.join(PIC, P.n + '-' + h + '.png') }); if (h === 520) console.log('  ' + P.n + ' | ' + r.job + ' | ' + r.steps.join(' / ')); }
    } catch (e) { fault.push(at + ': ' + e.message.slice(0, 160)); }
    await c.close();
  }
  const jobs = []; PLACES.forEach(P => [[1366, 520], [1366, 379]].forEach(z => jobs.push([Object.assign({}, P), z[0], z[1]])));
  await Promise.all([0, 1, 2, 3].map(async () => { let j; while ((j = jobs.shift())) await one(j[0], j[1], j[2]); })); 
  /* control: a place that shows the wrong card must be caught */
  const n0 = fault.length; await one({ n: 'control', at: 'c2term', go: [], want: S.term.helpOff }, 1366, 520); const c2 = fault.length === n0 + 1; fault.length = n0; await b.close();
  fs.readdirSync(REP).forEach(d => { const f = path.join(REP, d, 'report.json'); if (fs.existsSync(f)) JSON.parse(fs.readFileSync(f, 'utf8')).forEach(r => { if (r.help) { seen.add(r.help.steps.join('|')); if (r.help.spot && r.help.spot.n === 1 && r.help.tag === S.tagChoose) fault.push(r.tag + ': the label says choose, but there is one button'); } }); });
  const all = [], opened = (list, from) => { const rx = new RegExp('^' + list.join('|').replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+') + '$'); return from.some(s => rx.test(s)); };
  (function go(o, p) { if (Array.isArray(o) && o.length && o.every(x => typeof x === 'string') && /help/i.test(p)) all.push([p, o]); else if (o && typeof o === 'object') Object.keys(o).forEach(k => go(o[k], p ? p + '.' + k : k)); })(S, '');
  const from = [...seen], missed = all.filter(a => !FALLBACK[a[0]] && !opened(a[1], from));
  missed.forEach(a => fault.push('never opened: ' + a[0] + ' "' + a[1][0] + '"')); Object.keys(FALLBACK).forEach(k => { const a = all.find(x => x[0] === k); if (!a) fault.push('no such fallback: ' + k); else if (opened(a[1], from)) fault.push(k + ' is listed as never shown, but a screen shows it'); });
  /* control: a card on no screen must be caught too */
  const c1 = !opened(['This card is on no screen.'], from);
  fault.forEach(x => console.log('   ' + x));
  console.log((fault.length || !c1 || !c2 ? 'FAIL' : 'PASS') + ' REACH · ' + all.length + ' help cards written, ' + (all.length - missed.length - Object.keys(FALLBACK).length) + ' opened, ' + Object.keys(FALLBACK).length + ' fallbacks never shown · ' + (PLACES.length - none.length / 2) + ' places at two sizes · ' + fault.length + ' faults · controls ' + (+c1 + +c2) + '/2');
  process.exit(fault.length || !c1 || !c2 ? 1 : 0);
})();
