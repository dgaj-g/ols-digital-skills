/* V114 cold-reader + own-look screenshots: each new line in place. node v114-shots.js <outdir> [--port=8863] */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..'), OUT = process.argv[2], PORT = 8863;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const HOUR = 'file://' + path.join(ROOT, 'ks3-dt/platform/assets/headliner/hour.html');
const url = at => HOUR + '?at=' + at + '#' + encodeURIComponent(JSON.stringify({ test: 1 }));
(async () => {
  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(700);
  const b = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const errs = [];
  async function hour(at, w, h) { const p = await b.newPage(); await p.setViewport({ width: w || 1366, height: h || 768 }); p.on('pageerror', e => errs.push(at + ': ' + e.message)); await p.goto(url(at), { waitUntil: 'load' }); await p.waitForFunction(() => window.Hour && window.Hour.screen); await sleep(400); return p; }
  async function type(p, ref, t) { await p.click('[data-cell="' + ref + '"]'); await sleep(80); await p.keyboard.down('Meta'); await p.keyboard.press('a'); await p.keyboard.up('Meta'); await p.evaluate(() => { const f = document.getElementById('fbar'); if (f) f.value = ''; }); await p.keyboard.type(t); await p.keyboard.press('Enter'); await sleep(300); }
  const shot = async (p, name) => { await p.screenshot({ path: path.join(OUT, name + '.png') }); console.log('shot ' + name); };
  try {
    let p = await hour('c5-fill'); for (let i = 0; i < 3; i++) { await p.click('[data-act="hint"]'); await sleep(150); } await shot(p, 'j2-c5-fill-hints-f1-f3'); await p.close();
    for (const [at, ref, t, n] of [['c3-ask', 'D13', '=IF(D12>0,"Book her")', 'j2-c3-wrongFalse'], ['c3-ask', 'D13', '=IF(D12>0,"Book her","Not yte")', 'j2-c3-wrongOther'], ['c2-d6', 'D6', '=SUM(D3:D6)', 'j2-c2-selfRef'], ['c5-c3', 'C3', '=B3x(1+B1)', 'j2-c5-timesX'], ['c1-change', 'B3', '1 300', 'j2-c1-numSpace'], ['c5-change', 'B1', '0,25', 'j2-c5-numComma']]) { p = await hour(at); await type(p, ref, t); await shot(p, n); await p.close(); }
    for (const [w, h] of [[683, 768], [746, 897], [1366, 768], [1920, 1080]]) { p = await hour('c1-ask', w, h); await p.evaluate(() => { window.Hour.state.idleAt -= 41000; }); await sleep(1300); await p.evaluate(() => { const t = document.querySelector('.clickthis'); if (t) t.scrollIntoView({ block: 'center' }); }); await shot(p, 'j2-clickThis-' + w); await p.close(); }
    p = await hour('free'); await shot(p, 'j2-free-done-button'); await p.close();
    /* J1 L6: the four bar lines, real words, at 683 and 1366 */
    const hash = encodeURIComponent(JSON.stringify({ stage: 'op', seat: 'A', seats: ['A', 'B'], room: '', seed: 1832259016, names: null, round: 0, fallback: 0 }));
    for (const [w, h] of [[683, 768], [1366, 768]]) {
      p = await b.newPage(); await p.setViewport({ width: w, height: h }); p.on('pageerror', e => errs.push('l6: ' + e.message));
      await p.goto(`http://localhost:${PORT}/ks3-dt/platform/assets/l6/operation.html#${hash}`, { waitUntil: 'networkidle0' }); await sleep(1200);
      await p.evaluate(() => { if (window.OPUI && OPUI.S && OPUI.S.stage === 'door') OPUI.begin(); }); await sleep(300);
      for (const k of ['wait', 'freed', 'freedMine', 'cardWait']) {
        await p.evaluate(k => { const L = window.LINES; const t = L.ui2[k].replace('{p}', L.callsigns.B); const E = OPUI.E; E.prompt = () => ({ kind: k, text: t }); OPUI.render(); }, k);
        await sleep(200); await shot(p, 'j1-l6-' + k + '-' + w);
      }
      await p.close();
    }
  } finally { await b.close(); srv.kill(); }
  console.log(errs.length ? 'PAGE ERRORS ' + errs.join(' | ') : 'no page errors');
})();
