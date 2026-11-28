/* KS3 DT V99 · the lighthouse (J3 L5 Bug Bounty): faults found on the 28 Nov paired live walk.
   G42  the platform pairs the hour by message after load: tour card 5 is the paired card (tour.5b), not the solo one.
   G43b at 1366x540 and 1366x680 the console box and RUN sit inside the frame at every step (the page cannot scroll).
   G43  when the code box hides lines below, a "more code below" cue shows.
   G48  in a red Point and in Fix the fault's line is inside the code box on every seat, without her scrolling.
   G49  a line that Help or "Show where" names is inside that seat's code box.
   G45  two different picks: both job lines name both lines (never "Waiting for your partner's click").
   G50  the red Point job asks for the LAST line number in the red, and that number is the fault's line, every red fault.
   G54  once the story is home, a partner who leaves raises no "gone quiet" bar.
   G52  More faults: an unfixed run with no red says so; light, horn and radio results show in the console.
   Clicks are DOM clicks, so nothing scrolls a box for her. ROOT=<a platform folder> serves another copy: the control
   serves main's code (V98) and must go RED.   NODE_PATH=$(npm root -g) node tools/record-tutorial/qa-v99-twolights.js */
const puppeteer = require('puppeteer');
const http = require('http'), fs = require('fs'), path = require('path');
const { drive } = require('./l5v2-drive');
const ROOT = path.resolve(process.env.ROOT || path.join(__dirname, '..', '..', 'platform'));
const PORT = +process.env.PORT || 8791, K = 10;
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const run = id => !ONLY.length || ONLY.includes(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
// the platform's side of the frame: it loads the hour with a hash, then posts the pair once both pupils are in
const HOST = `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;overflow:hidden">
<iframe id="f" style="border:0;width:100vw;height:100vh;display:block"></iframe><script>
var q = new URLSearchParams(location.search);
document.getElementById('f').src = '/assets/twolights/hour.html#' + encodeURIComponent(JSON.stringify({ stage: q.get('stage') || 'story' }));
window.msgs = []; addEventListener('message', function (e) { if (e.data && e.data.tl === 1) window.msgs.push(e.data.type); });
window.pairUp = function (p) { document.getElementById('f').contentWindow.postMessage({ tl: 1, type: 'pair', pair: p }, '*'); };
</script></body></html>`;
function serve() {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const u = q.url.split('?')[0];
      if (u === '/__host.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(HOST); }
      const f = path.join(ROOT, decodeURIComponent(u));
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(PORT, () => res(s));
  });
}
const fails = [], errors = [], notes = [];
let checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) fails.push('FAIL ' + msg); return cond; };
const rnd = () => Math.random().toString(36).slice(2, 8).toUpperCase();
// a page whose clicks are DOM clicks: a real click scrolls the target into view, which would hide G43b/G48
function domPage(p) {
  return new Proxy(p, { get(t, k) {
    if (k === 'click') return async (sel, o) => { await t.waitForSelector(sel, { visible: true, timeout: (o && o.timeout) || 8000 }); await t.evaluate(s => document.querySelector(s).click(), sel); };
    const v = t[k]; return typeof v === 'function' ? v.bind(t) : v;
  } });
}
async function fclick(f, sel, ms) { await f.waitForSelector(sel, { visible: true, timeout: ms || 8000 }); await f.evaluate(s => document.querySelector(s).click(), sel); await sleep(150); }

/* ---------- G42: the paired tour when the pair arrives by message ---------- */
async function g42(browser) {
  const room = 'G' + rnd(), seats = [];
  for (const seat of ['A', 'B']) {
    const p = await browser.newPage(); await p.setViewport({ width: 1366, height: 680 });
    p.on('pageerror', e => errors.push('G42 ' + seat + ': ' + e.message));
    await p.goto(`http://localhost:${PORT}/__host.html?stage=story`, { waitUntil: 'load' });
    let f = null; for (let i = 0; i < 60 && !f; i++) { f = p.frames().find(x => x.url().includes('twolights/hour.html')); if (!f) await sleep(100); }
    await f.waitForFunction(() => window.SameLightDebug, { timeout: 10000 });
    seats.push({ p, f, seat });
  }
  for (const o of seats) { await fclick(o.f, 'button[data-act="horn"]'); await fclick(o.f, 'button[data-act="yes"]'); }
  for (const o of seats) await o.p.evaluate((p) => window.pairUp(p), { room, mode: 'pair', seat: o.seat });
  await sleep(600);
  for (const o of seats) await fclick(o.f, 'button[data-act="pair"]', 15000);
  for (const o of seats) await fclick(o.f, 'button[data-act="cold"]', 20000);
  for (const o of seats) {
    for (let i = 0; i < 4; i++) { await fclick(o.f, '#tcard button'); await sleep(80); }
    const r = await o.f.evaluate(() => ({ card: document.getElementById('tcard').textContent, pair: SameLightStrings.render('tour.5b'), solo: SameLightStrings.render('tour.5.solo'), c1: null }));
    ok(r.card.includes(r.pair), `G42 seat ${o.seat}: paired tour card 5 lacks "${r.pair.slice(0, 50)}…"; it says "${r.card.replace(/\s+/g, ' ').slice(0, 110)}"`);
    ok(!r.card.includes(r.solo), `G42 seat ${o.seat}: a paired pupil gets the solo card 5`);
  }
  for (const o of seats) await o.p.close();
}

/* ---------- the hour at a school PC's frame sizes: G43b, G43, G48, G49, G45, G50, G54 ---------- */
const IN_PAGE = {
  // where the visible code box shows line n
  lineAt: n => {
    const ed = document.getElementById('ed'), view = document.getElementById('view'), box = ed.classList.contains('hide') ? view : ed;
    const br = box.getBoundingClientRect(); let top;
    if (box === ed) top = br.top + 8 + (n - 1) * 21 - ed.scrollTop;
    else { const e = view.querySelector('.ln[data-n="' + n + '"]'); top = e ? e.getBoundingClientRect().top : -1e9; }
    const bottom = Math.min(br.top + box.clientHeight, innerHeight);
    return { ok: top >= br.top - 1 && top + 21 <= bottom + 1 && top >= 0, top: Math.round(top), box: [Math.round(br.top), Math.round(bottom)], which: box.id, lines: (box === ed ? ed.value : view.textContent).split('\n').length };
  }
};
async function lineCheck(page, n, what) {
  let r; for (let i = 0; i < 8; i++) { r = await page.evaluate(IN_PAGE.lineAt, n); if (r.ok) return true; await sleep(120); }
  return ok(false, `${what}: line ${n} is outside the code box (line top ${r.top}, box ${r.box}, #${r.which})`);
}
async function hour(browser, W, H) {
  const SEATS = ['A', 'B'], room = 'H' + rnd(), raw = {}, pages = {};
  for (const s of SEATS) {
    const p = await browser.newPage(); await p.setViewport({ width: W, height: H });
    p.on('pageerror', e => errors.push(`${W}x${H} ${s}: ${e.message}`));
    await p.goto(`http://localhost:${PORT}/assets/twolights/hour.html?room=${room}&seat=${s}&mode=pair&t=${K}`, { waitUntil: 'load' });
    raw[s] = p; pages[s] = domPage(p);
  }
  const tag = `${W}x${H}`, seen = new Set();
  let overflowSeen = 0, did45 = false, redSeen = 0, helpLines = 0, whereSeen = 0;
  const st = s => raw[s].evaluate(() => { const x = SameLightDebug.state(), f = x.ch && x.ch.fault; return { phase: x.phase, gone: x.gone, now: x.now, f: f ? { no: f.no, step: f.step, right: f.right, picks: f.picks, stepAt: f.stepAt, helpShown: f.helpShown, fixer: f.fixerNow, readers: f.readersNow, kind: f.kind } : null }; });
  const layout = async (s, key) => {
    const r = await raw[s].evaluate(() => {
      [document.scrollingElement, document.body, document.getElementById('app'), document.getElementById('main')].forEach(e => { if (e) e.scrollTop = 0; });
      const lim = Math.min(innerHeight, document.getElementById('main').getBoundingClientRect().bottom);
      const R = id => { const b = document.getElementById(id).getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
      const ed = document.getElementById('ed'), box = ed.classList.contains('hide') ? document.getElementById('view') : ed;
      const hidden = box.scrollHeight - box.clientHeight - box.scrollTop > 4;
      const cue = document.getElementById('codemore'), cueOn = !!(cue && cue.offsetParent && cue.getBoundingClientRect().height > 0 && /\S/.test(cue.textContent));
      return { lim: Math.round(lim), con: R('conwrap'), run: R('run'), code: R('code'), hidden, cueOn, link: document.getElementById('linkbar').classList.contains('show') };
    });
    if (r.link) { notes.push(`${tag} ${s} ${key}: link bar up, layout not judged`); return; }
    ok(r.con[0] >= 0 && r.con[1] <= r.lim, `G43b ${tag} seat ${s} ${key}: the console box (${r.con}) runs past the frame (${r.lim})`);
    ok(r.run[0] >= 0 && r.run[1] <= r.lim, `G43b ${tag} seat ${s} ${key}: RUN (${r.run}) is outside the frame (${r.lim})`);
    if (r.hidden) { overflowSeen++; ok(r.cueOn, `G43 ${tag} seat ${s} ${key}: the code box hides lines below and shows no "more code" cue`); }
  };
  const look = async (step, f, x) => {
    const key = `${x.phase} f${f.no} ${step}`;
    if (!seen.has(key)) { seen.add(key); await sleep(400); for (const s of SEATS) await layout(s, key); }
    const nopicks = Object.keys(f.picks || {}).length === 0;
    if (step === 'point' && f.kind === 'red' && nopicks && !seen.has(key + ' red')) {
      seen.add(key + ' red'); redSeen++;
      for (const s of SEATS) {
        const r = await raw[s].evaluate(() => ({ job: document.getElementById('job').textContent.trim(), want: SameLightStrings.render('job.point.red'), red: (document.querySelector('#con .r') || {}).textContent || '' }));
        // what the job line asks for must land on the fault line: the last "line N" in the red, or (indent errors) the number after File
        const indent = /IndentationError/.test(r.red);
        if (indent) {
          ok(/line number after File/i.test(r.job), `G50 ${tag} seat ${s} ${key}: the indent-error Point job does not ask for the line number after File: "${r.job}"`);
          const fl = (r.red.match(/File "[^"]*", line (\d+)/g) || []).map(m => +m.match(/(\d+)$/)[1]);
          ok(fl.length && fl[fl.length - 1] === f.right, `G50 ${tag} ${key}: the line number after File (${fl}) is not the fault line ${f.right}`);
        } else {
          ok(/last line number/i.test(r.job), `G50 ${tag} seat ${s} ${key}: the red Point job does not ask for the LAST line number: "${r.job}"`);
          const nums = (r.red.match(/line (\d+)/g) || []).map(m => +m.slice(5));
          ok(nums.length && nums[nums.length - 1] === f.right, `G50 ${tag} ${key}: the last line number in the red (${nums}) is not the fault line ${f.right}`);
        }
        ok(r.job.split(/\s+/).length <= 14, `G50 ${tag} seat ${s} ${key}: the Point job is over 14 words: "${r.job}"`);
        await lineCheck(raw[s], f.right, `G48 ${tag} seat ${s} ${key} (red Point)`);
      }
    }
    if (step === 'point' && nopicks && !seen.has(key + ' help')) {
      seen.add(key + ' help');
      const rd = f.readers[0] || f.fixer;
      for (let level = 1; level <= 2; level++) {
        const before = (await st(rd)).f.helpShown || 0;
        if (level === 1) await raw[rd].evaluate(() => document.getElementById('helpbtn').click());
        else await raw[rd].evaluate(() => { const b = document.querySelector('#help button[data-act="more"]'); if (b) b.click(); });
        for (let i = 0; i < 20; i++) { const y = await st(rd); if (!y.f || y.f.step !== 'point' || (y.f.helpShown || 0) > before) break; await sleep(100); }
        await sleep(350);
        for (const s of SEATS) {
          const t = await raw[s].evaluate(() => { const h = document.getElementById('help'); return h.classList.contains('show') ? (h.querySelector('b.top') || h).textContent : ''; });
          const m = t.match(/line (\d+)/i);
          if (m) { helpLines++; await lineCheck(raw[s], +m[1], `G49 ${tag} seat ${s} ${key} Help "${t}"`); }
        }
      }
      for (const s of SEATS) await raw[s].evaluate(() => { const b = document.querySelector('#help button[data-act="close"]'); if (b) b.click(); });
    }
    if (step === 'point' && nopicks && !did45 && SEATS.length === 2) {
      did45 = true;
      const wrong = f.right > 1 ? f.right - 1 : f.right + 1;
      await raw.A.evaluate(n => document.querySelector('#view .ln[data-n="' + n + '"]').click(), f.right);
      await sleep(250);
      await raw.B.evaluate(n => document.querySelector('#view .ln[data-n="' + n + '"]').click(), wrong);
      await sleep(600);
      const mine = { A: f.right, B: wrong };
      for (const s of SEATS) {
        const j = await raw[s].evaluate(() => document.getElementById('job').textContent.trim());
        const other = s === 'A' ? wrong : f.right;
        ok(new RegExp('line ' + mine[s] + '\\b').test(j) && new RegExp('line ' + other + '\\b').test(j) && !/Waiting for your partner/i.test(j), `G45 ${tag} seat ${s}: picks differ (${mine.A} / ${mine.B}) but the job line says "${j}"`);
      }
    }
    if (step === 'fix' && !seen.has(key + ' fix')) {
      seen.add(key + ' fix');
      for (let i = 0; i < 30; i++) { const y = await st('A'); if (!y.f || y.f.step !== 'fix' || y.now > y.f.stepAt + 1700) break; await sleep(60); }
      for (const s of SEATS) await lineCheck(raw[s], f.right, `G48 ${tag} seat ${s} ${key} (Fix)`);
      const rd = f.readers[0], fx = f.fixer;
      if (rd && rd !== fx) {
        const pressed = await raw[rd].evaluate(() => { const b = document.getElementById('sigbtn'); if (b.classList.contains('hide') || b.disabled) return false; b.click(); return true; });
        if (pressed) {
          let msg = '';
          for (let i = 0; i < 30 && !msg; i++) { msg = await raw[fx].evaluate(() => { const g = document.getElementById('sig'); return g.classList.contains('hide') ? '' : g.textContent; }); if (!msg) await sleep(100); }
          await sleep(300);
          const src = (await raw[fx].evaluate(() => SameLightDebug.state().ch.fault.src)).split('\n');
          let n = null; const m = msg.match(/line (\d+)/i);
          if (m) n = +m[1];
          else if (/end of the program/i.test(msg)) { n = src.length; while (n > 1 && !src[n - 1].trim()) n--; }
          else if (/print line/i.test(msg)) { const d = src.findIndex(l => /^def bearing/.test(l)); n = src.findIndex((l, i) => i > d && /print\(/.test(l)) + 1; }
          if (ok(n, `G49 ${tag} ${key}: "Show where" reached the Fixer as "${msg}", which names no place`)) { whereSeen++; await lineCheck(raw[fx], n, `G49 ${tag} Fixer ${key} Show where "${msg.replace(/OK$/, '')}"`); }
          await raw[fx].evaluate(() => { const b = document.querySelector('#sig button[data-act="sigok"]'); if (b) b.click(); });
        }
      }
    }
    return false;
  };
  const log = () => {};
  try { await drive(pages, { SEATS, PATH: 'right', RELOAD: false, CONTROL: false, MODE: 'pair', W, SHOTS: '', fails, log, sleep, look }); }
  catch (e) { fails.push(`FAIL ${tag} drive: ${String(e.message).slice(0, 220)}`); }
  ok(overflowSeen > 0, `G43 ${tag}: no step hid code lines, so the cue was never judged`);
  ok(redSeen >= 3, `G50 ${tag}: only ${redSeen} red Point steps judged`);
  ok(helpLines >= 3, `G49 ${tag}: only ${helpLines} Help lines that name a line were judged`);
  ok(whereSeen >= 3, `G49 ${tag}: only ${whereSeen} "Show where" signals judged`);
  // G54: at Home the partner goes on to the five questions (her page leaves the room)
  const home = await st('A');
  if (ok(home.phase === 'home', `G54 ${tag}: the hour did not reach Home (${home.phase})`)) {
    await raw.B.close();
    let gone = false; for (let i = 0; i < 60 && !gone; i++) { await sleep(500); gone = !!(await st('A')).gone.B; }
    await sleep(600);
    const bar = await raw.A.evaluate(() => { const b = document.getElementById('linkbar'); return b.classList.contains('show') ? b.textContent : ''; });
    ok(gone, `G54 ${tag}: the partner never counted as gone, so the bar was not judged`);
    ok(!bar, `G54 ${tag}: at Home seat A shows "${bar}" after the partner went on`);
  } else await raw.B.close();
  await raw.A.close();
}

/* ---------- G52: More faults (the platform opens it with the extras hash) ---------- */
async function g52(browser) {
  const p = await browser.newPage(); await p.setViewport({ width: 1366, height: 680 });
  p.on('pageerror', e => errors.push('G52: ' + e.message));
  await p.goto(`http://localhost:${PORT}/assets/twolights/hour.html#` + encodeURIComponent(JSON.stringify({ stage: 'extras' })), { waitUntil: 'load' });
  await p.waitForFunction(() => window.SameLightDebug, { timeout: 10000 });
  const go = async (id, fixed) => {
    await fclick(p, `.xlist button[data-x="${id}"]`);
    await p.waitForSelector('#xed', { visible: true });
    if (fixed) await p.evaluate(id => { document.getElementById('xed').value = TwoLightsPrograms.EXTRAS.find(x => x.id === id).fixed; }, id);
    await fclick(p, 'button[data-act="xrun"]'); await sleep(500);
    const r = await p.evaluate(() => ({ con: document.querySelector('#page .con').textContent, verdict: document.querySelector('#page .verdict').textContent }));
    await fclick(p, 'button[data-act="xback"]');
    return r;
  };
  let r = await go('x4', false);
  ok(/not fixed yet/i.test(r.con), `G52 Night horn unfixed: an empty run says nothing ("${r.con}")`);
  r = await go('x5', false);
  ok(/The radio got None\./.test(r.con), `G52 Depth call unfixed: the console does not show the radio got None ("${r.con}")`);
  ok(/not fixed yet/i.test(r.con), `G52 Depth call unfixed: no "Not fixed yet" ("${r.con}")`);
  r = await go('x5', true);
  ok(/The radio got 20\./.test(r.con) && /Fixed/.test(r.verdict), `G52 Depth call fixed: "${r.con}" / "${r.verdict}"`);
  r = await go('x4', true);
  ok(/horn blew 4 times/i.test(r.con) && /Fixed/.test(r.verdict), `G52 Night horn fixed: "${r.con}" / "${r.verdict}"`);
  r = await go('x3', true);
  ok(/light came on/i.test(r.con) && /Fixed/.test(r.verdict), `G52 Pier lamp fixed: "${r.con}" / "${r.verdict}"`);
  ok(!/not fixed yet/i.test(r.con), `G52 Pier lamp fixed still says not fixed`);
  r = await go('x1', false);
  ok(/NameError/.test(r.con) && !/not fixed yet/i.test(r.con), `G52 Harbour bell unfixed: the red should show alone ("${r.con}")`);
  await p.close();
}

(async () => {
  const srv = await serve();
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  try {
    if (run('g42')) await g42(browser);
    if (run('g52')) await g52(browser);
    if (run('hour')) for (const [W, H] of [[1366, 540], [1366, 680]]) await hour(browser, W, H);
  } catch (e) { fails.push('FAIL crashed: ' + String(e.stack || e.message).slice(0, 300)); }
  await browser.close(); srv.close();
  notes.slice(0, 10).forEach(n => console.log('note', n));
  const all = fails.concat(errors.map(e => 'FAIL page error ' + e)), by = {};
  all.forEach(f => { const g = (f.match(/^FAIL (G\d+b?|page error|crashed|\S+ drive)/) || [, 'other'])[1]; by[g] = (by[g] || 0) + 1; });
  const shown = {}; all.forEach(f => { const g = (f.match(/^FAIL (G\d+b?|page error|crashed|\S+ drive)/) || [, 'other'])[1]; if ((shown[g] = (shown[g] || 0) + 1) <= 4) console.log(f); });
  if (all.length) console.log('by check:', JSON.stringify(by));
  const red = all.length;
  console.log(`V99 lighthouse gate (${ROOT === path.resolve(__dirname, '..', '..', 'platform') ? 'this branch' : ROOT}): ${checks} checks · ${red ? 'RED ' + red : 'PASS'}`);
  process.exit(red ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(2); });
