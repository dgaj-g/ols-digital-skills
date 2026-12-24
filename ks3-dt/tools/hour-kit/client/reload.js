/* Reload check: she plays as far as Launch week, the page is loaded again (no "new" flag), and her Rush cards, her three stories,
   her scores and her place must all still be there. Then the same after the end of the core.
   node ks3-dt/tools/hour-kit/client/reload.js      Control (must FAIL): the same comparison against a fresh pupil. */
const puppeteer = require('puppeteer'), path = require('path');
(async () => {
  const b = await puppeteer.launch({ headless: 'shell' }), p = await b.newPage(), errs = [];
  await p.setViewport({ width: 1366, height: 379 }); p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  const url = f => 'file://' + path.resolve(__dirname, '..', '..', '..', 'platform', 'assets', 'client', 'hour.html') + '?f=' + f + '#' + encodeURIComponent(JSON.stringify({ who: 'reload' }));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const open = async f => { await p.goto(url(f)); await sleep(500); if (await p.evaluate(() => !document.getElementById('veil').hidden)) await p.click('#veilBtn'); await sleep(100); };
  const scr = () => p.evaluate(() => App.info().scr), snap = () => p.evaluate(() => App.snap());
  const playTo = async stop => { for (let n = 0; n < 1500; n++) { if (await scr() === stop) return true; const steps = await p.evaluate(() => App.auto()); for (const s of steps) { try { await p.click(s); } catch (e) {} await sleep(12); } await sleep(12); } return false; };
  const same = (a, c) => { const A = JSON.parse(a), C = JSON.parse(c), bad = []; Object.keys(A).forEach(k => { if (k === 'rev') return; /* the shell's own save counter, not her work */ if (JSON.stringify(A[k]) !== JSON.stringify(C[k])) bad.push(k); }); return bad; };
  let fail = 0;
  await open('new-fast');
  for (const stop of ['week', 'out']) {
    const ok = await playTo(stop), before = await snap(); await p.evaluate(() => Shell.save()); await sleep(80);
    await open('fast'); const after = await snap(), now = await scr(), bad = same(before, after);
    const A = JSON.parse(after), R = A.rush || {}, cards = (R.lots || 0) + (R.hold || 0) + (R.pitch || 0), need = 2, stories = (A.stories || []).length;
    const pass = ok && now === stop && !bad.length && cards >= need && stories === 3; if (!pass) fail++;
    console.log((pass ? 'PASS' : 'FAIL') + ' reload at ' + stop + ' · reached ' + ok + ' · came back on ' + now + ' · Rush cards kept ' + cards + ' (want ' + need + ' or more) · stories kept ' + stories + ' (want 3) · parts of her saved work that changed: ' + (bad.join(', ') || 'none'));
    if (stop === 'out') { /* control: a fresh pupil: the comparison must now fail */
      await open('new-fast'); const wiped = await snap(), cb = same(before, wiped);
      console.log((cb.length ? 'PASS' : 'FAIL') + ' control · against a fresh pupil the check reports ' + cb.length + ' changed parts (must be more than 0)'); if (!cb.length) fail++;
    }
  }
  /* an extra half played: reload keeps the game she is in and her best scores */
  await open('new-fast-xmenu'); await p.click('#stage .tile[data-arg]'); await sleep(60);
  for (let n = 0; n < 6; n++) { const s = await p.evaluate(() => (App.auto() || [])[0]); if (s) await p.click(s).catch(() => {}); await sleep(20); }
  const b2 = await snap(), at = await scr(); await p.evaluate(() => Shell.save()); await sleep(80); await open('fast');
  const a2 = await snap(), bad2 = same(b2, a2); if (bad2.length) fail++;
  console.log((bad2.length ? 'FAIL' : 'PASS') + ' reload inside an extra (' + at + ') · parts that changed: ' + (bad2.join(', ') || 'none') + ' · now on ' + await scr());
  console.log('page errors: ' + (errs.join(' | ') || 'none')); if (errs.length) fail++;
  console.log(fail ? 'RELOAD CHECK FAILED' : 'RELOAD CHECK PASSES');
  await b.close(); process.exit(fail ? 1 : 0);
})();
