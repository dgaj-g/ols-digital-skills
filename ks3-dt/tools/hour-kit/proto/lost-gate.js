/* J3 L11 Prototype Sprint: LOST PICTURE gate (SPEC section 9 test 8). A browser can throw a canvas picture away at any time.
   For the scene on screen and for the two scratch pads off the screen: wipe it, send contextlost and contextrestored, and the whole scene must come back.
   The game paints everything again in every frame, so the picture must come back at least 97% covered and close to what it was.
   Controls: pads never painted again, and a main picture never painted again, must both be caught.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/proto/lost-gate.js */
const pp = require('puppeteer'), path = require('path');
const GAME = 'file://' + path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'proto', 'hour', 'game.html');
const PARTS = 'start,hunt,cut,post,chase,club,x-tin,x-knight,x-flick,x-bus,x-plates,x-flat,x-bell,x-cutting,x-corridor,x-hide,x-lid'.split(',');
const zz = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await pp.launch({ headless: 'shell' });
  const one = async (part, control) => {
    const p = await b.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); await p.setViewport({ width: 1366, height: 379 });
    await p.evaluateOnNewDocument(() => { const ra = window.requestAnimationFrame.bind(window), pn = performance.now.bind(performance); window.requestAnimationFrame = f => ra(t => f(window.__still || t)); performance.now = () => window.__still || pn(); window.__cv = []; const o = document.createElement; document.createElement = function (t) { const e = o.apply(document, arguments); if (/^canvas$/i.test(t)) window.__cv.push(e); return e; }; });
    await p.goto(GAME + '?part=' + part); await zz(1200);
    for (let i = 0; i < 6; i++) { await p.evaluate(() => { const e = [...document.querySelectorAll('#row button')].find(e => e.offsetParent !== null && !e.disabled); if (e) e.click(); }); await zz(700); }
    const r = await p.evaluate(async control => {
      const main = document.getElementById('c');
      const frames = n => new Promise(z => { (function f() { n-- ? requestAnimationFrame(f) : z(); })(); });
      const data = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      const cover = d => { let n = 0, k = 0; for (let i = 3; i < d.length; i += 4 * 97) { k++; if (d[i] > 250) n++; } return n / k; };
      const near = (a, b) => { let n = 0, k = 0; for (let i = 0; i < a.length; i += 4 * 97) { k++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) < 60) n++; } return n / k; };
      const lose = c => { c.dispatchEvent(new Event('contextlost', { cancelable: true })); c.width = c.width; c.dispatchEvent(new Event('contextrestored')); };
      window.__still = performance.now();   /* no time passes while the two pictures are compared, so the game stands still but still draws */
      await frames(3);
      /* this game keeps no finished picture: its two spare canvases are scratch pads for "the light through the holes", painted again in every frame. So the test is that both pads and the main picture are the same after every one of them is lost */
      const pads = window.__cv.filter(c => c !== main && c.width >= 1000), before = data(main), had = cover(before), was = pads.map(data);
      if (control === 'pads') window.onto = onto = () => {};
      pads.forEach(lose); await frames(4); const same = S.scene === 'cut' ? pads.filter((c, i) => near(was[i], data(c)) > .97).length : pads.length;
      if (control === 'main') window.requestAnimationFrame = () => 0;
      if (control !== 'main') { lose(main); await frames(4); } else main.width = main.width;
      const after = data(main);
      return { view: S.scene, kept: pads.length, same, had: +had.toFixed(3), cover: +cover(after).toFixed(3), near: +near(before, after).toFixed(3) };
    }, control);
    await p.close(); return Object.assign(r, { part, err });
  };
  const good = r => !r.err.length && r.same === r.kept && r.cover >= Math.min(.97, r.had - .01) && r.near > .75; let bad = 0;
  const say = (ok, t, r) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t + ' | ' + JSON.stringify(r)); };
  const out = []; for (let i = 0; i < PARTS.length; i += 8) out.push(...await Promise.all(PARTS.slice(i, i + 8).map(p => one(p))));
  out.forEach(r => say(good(r), r.part + ' comes back whole', r));
  say(out.some(r => r.view === 'cut'), 'the scene that paints on the scratch pads was tested', out.filter(r => r.view === 'cut').map(r => r.part));
  for (const [p, c] of [['cut', 'pads'], ['hunt', 'main'], ['chase', 'main']]) { const r = await one(p, c); say(!good(r), 'control: ' + p + ', ' + (c === 'pads' ? 'scratch pads never painted again' : 'main picture never painted again') + ', is caught', r); }
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
