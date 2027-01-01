/* KS3 DT V114 · G1 · J1 L6 The Operation: a partner who holds the last part (STUCK_FIXES_V114_SPEC.md J1-A).
   The fault: her partner takes the last free part and then does nothing with the tab open. The part only went back
   when the partner's PC went quiet, and an open tab beats every 5 s, so she waited for ever.
   The fix: a part out for HOLD_MS (60 s) while she has nothing to take goes back in (bus message 'free'); the holder
   is nudged at NUDGE_MS (30 s) when a present partner holds nothing.
   Engine level, virtual time and makeLocalBus as in l6-engine-test.js (H1–H8), then one check in the page (H9).
   CONTROL=1 loads engine2.js, live.js, lines.js and lines2.js (and serves them to the page) from 672580e7:
   H1, H5, H8 and H9 must FAIL there.
   NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v114-l6hold.js [--port=8861] */
const path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith('--' + k + '=')); return m ? m.slice(k.length + 3) : d; };
const ROOT = path.resolve(__dirname, '../../..'), PORT = +arg('port', process.env.KS3DT_OWN_PORT || 8861), CONTROL = process.env.CONTROL === '1', SHA = '672580e7';
const L6 = 'ks3-dt/platform/assets/l6/', FILES = ['engine2.js', 'live.js', 'lines.js', 'lines2.js', 'ui2.js'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MUST = ['H1', 'H5', 'H8', 'H9'];
const res = {}; let PASS = 0; const FAILS = [];
const check = (id, ok, msg) => { (res[id] = res[id] || []).push(!!ok); if (ok) { PASS++; console.log('  PASS  ' + id + ' ' + msg); } else { FAILS.push(id + ' ' + msg); console.log('  FAIL  ' + id + ' ' + msg); } };

let dir = path.join(ROOT, L6);
const OLD = {};
if (CONTROL) {
  dir = fs.mkdtempSync(path.join(process.env.TMPDIR || require('os').tmpdir(), 'v114-g1-'));
  FILES.forEach(f => { OLD[f] = execFileSync('git', ['show', SHA + ':' + L6 + f], { cwd: ROOT, maxBuffer: 1 << 26 }); fs.writeFileSync(path.join(dir, f), OLD[f]); });
}
const OP = require(path.join(dir, 'engine2.js')), L = require(path.join(dir, 'lines.js')), LIVE = require(path.join(dir, 'live.js'));
const HOLD = 60000, NUDGE = 30000, LAG = 2000, LAST = 'fan';
const NEW = {
  wait: 'Your partner has the last part. If they take over a minute, it goes back in.',
  freed: '{p} took over a minute, so the part went back in. Click it to take it out.',
  freedMine: 'You took over a minute, so the part went back in for {p}.',
  cardWait: '{p} is waiting for you. Click the job this part did.'
};
const sign = s => L.callsigns[s];
const fill = (t, s) => t.replace('{p}', sign(s));

function vclock() { let t = 0; const q = []; return { now: () => t, setTimeout: (f, ms) => q.push({ at: t + ms, f }), run(ms) { const end = t + ms; for (;;) { q.sort((a, b) => a.at - b.at); if (!q.length || q[0].at > end) break; const j = q.shift(); t = j.at; j.f(); } t = end; } }; }
function seeded(s) { s >>>= 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
/* a table where every part but `left` is already sealed, all seats at the operation */
function table(seats, left) {
  const clock = vclock(), rnd = seeded(7), bus = OP.makeLocalBus(LAG, clock), E = {}, errs = [];
  const mk = s => { const ep = bus.endpoint(); const e = OP.makeEngine({ seat: s, seats, bus: ep, rnd, clock, idleMs: 40000, holdMs: HOLD, nudgeMs: NUDGE }); ep.on(m => { if (E[s] === e) { try { e.receive(m); } catch (x) { errs.push(x.message); } } }); return e; };
  seats.forEach(s => { E[s] = mk(s); });
  const run = ms => { while (ms > 0) { const d = Math.min(250, ms); clock.run(d); seats.forEach(s => { try { E[s].tick(); } catch (x) { errs.push(x.message); } }); ms -= d; } };
  seats.forEach(s => E[s].hello()); run(LAG + 100);
  seats.forEach(s => E[s].begin());
  seats.forEach(s => OP.PARTS.forEach(k => { if (left.indexOf(k) < 0) { const x = E[s].S.parts[k]; x.status = 'sealed'; x.by = 'A'; x.told = false; } }));
  return { clock, E, run, errs, mk, seats };
}
const freesSent = e => e.S.log.filter(x => x.k === 'free').length;
const notices = (e, key) => e.S.log.filter(x => x.k === 'notice' && x.d === key).length;

function engineGates() {
  /* H1 */
  console.log('\n== H1 · A takes the last part and idles ==');
  let T = table(['A', 'B'], [LAST]); let A = T.E.A, B = T.E.B;
  check('H1', A.tap(LAST) === 'out', 'A takes the last free part');
  T.run(LAG + 250); /* B has seen it out */
  T.run(HOLD - 1000 - 250);
  let pb = B.prompt();
  check('H1', pb.kind === 'wait' && B.S.parts[LAST].status === 'out', 'at hold−1 s B is still waiting (kind ' + pb.kind + ')');
  check('H1', pb.text === NEW.wait, 'B reads the new wait line: "' + pb.text + '"');
  T.run(2000);
  pb = B.prompt();
  check('H1', pb.kind === 'freed' && pb.text === fill(NEW.freed, 'A'), 'at hold+1 s B reads freed naming A: "' + pb.text + '"');
  check('H1', B.S.parts[LAST].status === 'in', 'the part is in on B');
  T.run(LAG + 250);
  let pa = A.prompt();
  check('H1', A.S.parts[LAST].status === 'in' && A.S.my.out === null, 'the part is in on A and A holds nothing');
  check('H1', pa.kind === 'freedMine' && pa.text === fill(NEW.freedMine, 'B'), 'A reads freedMine naming B: "' + pa.text + '"');
  check('H1', B.tap(LAST) === 'out', 'B clicks it and takes it out');
  check('H1', T.errs.length === 0, 'no engine errors' + (T.errs[0] ? ': ' + T.errs[0] : ''));

  /* H2 */
  console.log('\n== H2 · A seals ten seconds before the hold ==');
  T = table(['A', 'B'], [LAST]); A = T.E.A; B = T.E.B;
  A.tap(LAST); T.run(LAG + 250 + HOLD - 10000);
  check('H2', A.card(LAST) === 'right', 'A seals the part at hold−10 s');
  T.run(20000);
  check('H2', freesSent(A) + freesSent(B) === 0, 'no free is sent');
  check('H2', A.S.parts[LAST].status === 'sealed' && B.S.parts[LAST].status === 'sealed' && A.S.counts.A === 1 && B.S.counts.A === 1, 'sealed once on both (A count ' + A.S.counts.A + ', on B ' + B.S.counts.A + ')');

  /* H3 */
  console.log('\n== H3 · A’s seal and B’s free cross ==');
  T = table(['A', 'B'], [LAST]); A = T.E.A; B = T.E.B;
  A.tap(LAST); T.run(LAG + 250 + HOLD - 3000);
  let k = 0; while (B.S.parts[LAST].status === 'out' && k++ < 80) T.run(250);
  check('H3', B.S.parts[LAST].status === 'in', 'B released the part (the free is on the bus)');
  check('H3', A.card(LAST) === 'right', 'A seals before the free reaches A');
  T.run(LAG * 3);
  check('H3', A.S.parts[LAST].status === 'sealed' && B.S.parts[LAST].status === 'sealed', 'sealed on both');
  check('H3', A.S.counts.A === 1 && B.S.counts.A === 1, 'A’s count is +1 once (A ' + A.S.counts.A + ', on B ' + B.S.counts.A + ')');
  check('H3', ['A', 'B'].every(s => OP.PARTS.every(p => T.E[s].S.parts[p].status !== 'out')) && A.S.my.out === null && B.S.my.out === null, 'nothing is left out');

  /* H4 */
  console.log('\n== H4 · B still has a part to take ==');
  T = table(['A', 'B'], [LAST, 'mem']); A = T.E.A; B = T.E.B;
  A.tap(LAST); T.run(LAG + 250 + HOLD + 1000);
  check('H4', A.S.my.out === LAST && B.S.parts[LAST].status === 'out' && freesSent(B) === 0, 'nothing is released at hold+1 s');

  /* H5 */
  console.log('\n== H5 · the holder’s nudge ==');
  T = table(['A', 'B'], [LAST]); A = T.E.A; B = T.E.B;
  A.tap(LAST); T.run(NUDGE - 1000);
  check('H5', A.prompt().kind === 'card', 'at nudge−1 s A still has the card line');
  T.run(2000);
  pa = A.prompt();
  check('H5', pa.kind === 'cardWait' && pa.text === fill(NEW.cardWait, 'B'), 'at nudge+1 s A reads cardWait naming B: "' + pa.text + '"');
  T = table(['A', 'B'], [LAST, 'mem']); A = T.E.A; B = T.E.B;
  A.tap(LAST); B.tap('mem'); T.run(NUDGE + 1000);
  check('H5', A.prompt().kind === 'card', 'when B holds a part, A keeps the card line (' + A.prompt().kind + ')');
  T = table(['A', 'B'], ['board']); A = T.E.A;
  A.tap('board'); T.run(NUDGE + 1000);
  check('H5', A.prompt().kind === 'cardWait', 'the board too: cardWait (' + A.prompt().kind + ')');

  /* H6 */
  console.log('\n== H6 · B reloads at 40 s ==');
  T = table(['A', 'B'], [LAST]); A = T.E.A;
  A.tap(LAST); T.run(LAG + 250 + 40000);
  const reloadAt = T.clock.now();
  T.E.B = T.mk('B'); B = T.E.B; B.hello(); B.begin();
  T.run(HOLD - 40000 + 2000); /* the old hold has passed */
  check('H6', B.S.parts[LAST].status === 'out' && A.S.my.out === LAST, 'at the old release time the part is still out (re-learnt ' + Math.round((T.clock.now() - reloadAt) / 1000) + ' s after the reload)');
  k = 0; while (B.S.parts[LAST].status === 'out' && k++ < 400) T.run(250);
  const took = T.clock.now() - reloadAt;
  check('H6', B.S.parts[LAST].status === 'in' && took >= HOLD && took <= HOLD + 2 * LAG + 500, 'released one hold after the state reply (hello and state: two lags) (' + took + ' ms)');

  /* H7 */
  console.log('\n== H7 · a three: B and C both free A’s part ==');
  T = table(['A', 'B', 'C'], [LAST]); A = T.E.A; B = T.E.B; const C = T.E.C;
  A.tap(LAST); T.run(LAG + 250 + HOLD + 1000);
  check('H7', freesSent(B) === 1 && freesSent(C) === 1, 'B and C each sent one free (' + freesSent(B) + ', ' + freesSent(C) + ')');
  T.run(LAG + 250);
  check('H7', ['A', 'B', 'C'].every(s => T.E[s].S.parts[LAST].status === 'in') && A.S.my.out === null, 'the part is in on all three');
  check('H7', notices(A, 'freedMine') === 1, 'A is told once (' + notices(A, 'freedMine') + ')');
  check('H7', B.tap(LAST) === 'out', 'B takes it again');
  T.run(LAG + 250);
  const stale = { type: 'free', seat: 'C', round: B.S.round, part: LAST, by: 'A', t: T.clock.now() };
  try { A.receive(stale); B.receive(stale); } catch (x) { T.errs.push(x.message); }
  check('H7', A.S.parts[LAST].status === 'out' && A.S.parts[LAST].by === 'B' && B.S.my.out === LAST && B.S.parts[LAST].status === 'out', 'C’s stale free after B re-took it is ignored');
  check('H7', T.errs.length === 0, 'no engine errors' + (T.errs[0] ? ': ' + T.errs[0] : ''));

  /* H8 */
  console.log('\n== H8 · live.js carries free ==');
  let d = null; try { d = LIVE.codec.decode(LIVE.codec.encode({ type: 'free', seat: 'B', round: 3, part: LAST, by: 'A' })); } catch (x) {}
  check('H8', !!d && d.type === 'free' && d.part === LAST && d.by === 'A' && d.seat === 'B' && +d.round === 3, 'encode→decode round-trips free (' + JSON.stringify(d) + ')');
}

async function pageGate() {
  console.log('\n== H9 · the bar stings for freed and cardWait ==');
  const puppeteer = require('puppeteer');
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(700);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage(); await p.setViewport({ width: 1366, height: 627 });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    if (CONTROL) {
      await p.setRequestInterception(true);
      p.on('request', q => { const m = q.url().match(/\/assets\/l6\/([a-z0-9]+\.js)(\?|$)/); return m && OLD[m[1]] ? q.respond({ status: 200, contentType: 'text/javascript', body: OLD[m[1]] }) : q.continue(); });
    }
    const hash = encodeURIComponent(JSON.stringify({ stage: 'op', seat: 'A', seats: ['A', 'B'], room: '', seed: 1832259016, names: null, round: 0, fallback: 0 }));
    await p.goto(`http://localhost:${PORT}/ks3-dt/platform/assets/l6/operation.html#${hash}`, { waitUntil: 'networkidle0' });
    await sleep(1200);
    await p.evaluate(() => { if (window.OPUI && OPUI.S && OPUI.S.stage === 'door') OPUI.begin(); });
    await sleep(300);
    for (const kind of ['freed', 'cardWait']) {
      const r = await p.evaluate(kind => { const E = OPUI.E; const real = E.prompt; E.prompt = () => ({ kind, text: 'gate line for ' + kind }); OPUI.render(); const i = document.getElementById('instr'); const out = { sting: i.classList.contains('sting'), text: i.textContent }; E.prompt = real; OPUI.render(); return out; }, kind);
      check('H9', r.sting && r.text === 'gate line for ' + kind, 'kind ' + kind + ' gives the bar class sting (' + r.sting + ')');
    }
    check('H9', errs.length === 0, 'no page errors' + (errs[0] ? ': ' + errs[0].slice(0, 120) : ''));
  } finally { await browser.close(); srv.kill(); }
}

(async () => {
  try { engineGates(); } catch (e) { check('H1', false, 'engine run threw: ' + e.message); }
  await pageGate();
  if (CONTROL) {
    const red = MUST.filter(id => (res[id] || []).some(v => !v));
    const ok = red.length === MUST.length;
    console.log('\nqa-v114-l6hold (CONTROL ' + SHA + '): red ' + red.join(', ') + ' of ' + MUST.join(', ') + ' -> ' + (ok ? 'CONTROL OK (red as it must be)' : 'CONTROL BROKEN'));
    process.exit(ok ? 0 : 1);
  }
  console.log('\nqa-v114-l6hold: ' + (FAILS.length ? 'RED ' + FAILS.length + ' of ' + (PASS + FAILS.length) : 'PASS ' + PASS));
  process.exit(FAILS.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(2); });
