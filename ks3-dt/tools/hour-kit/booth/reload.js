/* Reload check: she plays as far as the file-size game, the page is loaded again (no "new" flag), and her beat,
   her scores and her place must all still be there. Then the same after the end of the core.
   node ks3-dt/tools/hour-kit/booth/reload.js      Control (must FAIL): the same comparison against a fresh pupil. */
const puppeteer = require('puppeteer'), path = require('path');
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage(), errs = [];
  await p.setViewport({ width: 1366, height: 379 }); p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  const url = f => 'file://' + path.resolve(__dirname, '..', '..', '..', 'platform', 'assets', 'booth', 'hour.html') + '?f=' + f + '#' + encodeURIComponent(JSON.stringify({ who: 'reload' }));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const open = async f => { await p.goto(url(f)); await sleep(500); if (await p.evaluate(() => !document.getElementById('veil').hidden)) await p.click('#veilBtn'); await sleep(100); };
  const scr = () => p.evaluate(() => App.info().scr), snap = () => p.evaluate(() => App.snap());
  const playTo = async stop => { for (let n = 0; n < 900; n++) { if (await scr() === stop) return true; const steps = await p.evaluate(() => App.auto()); for (const s of steps) { try { await p.click(s); } catch (e) {} await sleep(15); } await sleep(15); } return false; };
  const same = (a, c) => { const A = JSON.parse(a), C = JSON.parse(c), bad = []; Object.keys(A).forEach(k => { if (k === 'rev') return; /* the shell's own save counter, not her work */ if (JSON.stringify(A[k]) !== JSON.stringify(C[k])) bad.push(k); }); return bad; };
  let fail = 0;
  await open('new-fast');
  for (const stop of ['stick', 'out']) {
    const ok = await playTo(stop), before = await snap(); await p.evaluate(() => Shell.save()); await sleep(80);
    await open('fast'); const after = await snap(), now = await scr(), bad = same(before, after);
    const A = JSON.parse(after), grid = A.grid ? Object.keys(A.grid).filter(k => A.grid[k].some(v => v)).length : 0;
    const pass = ok && now === stop && !bad.length && grid >= 3; if (!pass) fail++;
    console.log((pass ? 'PASS' : 'FAIL') + ' reload at ' + stop + ' · reached ' + ok + ' · came back on ' + now + ' · sounds in her beat ' + grid + ' · parts of her saved work that changed: ' + (bad.join(', ') || 'none'));
    if (stop === 'out') { /* control: wipe her saved work, load again: the comparison must now fail */
      await open('new-fast'); /* a fresh pupil: the page saves as it leaves, so clearing the store alone is undone */ const wiped = await snap(), cb = same(before, wiped);
      console.log((cb.length ? 'PASS' : 'FAIL') + ' control · against a fresh pupil the check reports ' + cb.length + ' changed parts (must be more than 0)'); if (!cb.length) fail++;
    }
  }
  console.log('page errors: ' + (errs.join(' | ') || 'none')); if (errs.length) fail++;
  console.log(fail ? 'RELOAD CHECK FAILED' : 'RELOAD CHECK PASSES');
  await b.close(); process.exit(fail ? 1 : 0);
})();
