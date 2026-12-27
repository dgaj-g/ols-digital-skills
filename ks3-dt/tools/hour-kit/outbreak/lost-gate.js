/* J2 L10 Outbreak: LOST PICTURE gate (SPEC section 9 test 8). A browser can throw a canvas picture away at any time.
   For the scene on screen and for every picture kept off the screen: wipe it, send contextlost and contextrestored, and the whole scene must come back.
   A kept picture (the room, the street) must never be drawn again while it is empty: it is painted afresh on a new canvas the next time it is needed, so the gate goes back to the room to make sure; the scene on screen is redrawn every frame, so it must come back at least 97% covered and close to what it was.
   Control: the same wipe with nothing sent must be caught.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/outbreak/lost-gate.js */
const pp = require('puppeteer'), path = require('path');
const GAME = 'file://' + path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'outbreak', 'hour', 'game.html');
const PARTS = 'start,night1,night2,street,night3,night4,show,x-climb,x-dot,x-fence,x-cannon,x-roll,x-pipe,x-blanket,x-bump,x-roofs,x-lift'.split(',');
const zz = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await pp.launch({ headless: 'shell' });
  const one = async (part, control) => {
    const p = await b.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); await p.setViewport({ width: 1366, height: 379 });
    await p.evaluateOnNewDocument(() => { window.__cv = []; const o = document.createElement; document.createElement = function (t) { const e = o.apply(document, arguments); if (/^canvas$/i.test(t)) window.__cv.push(e); return e; }; });
    await p.goto(GAME + '?part=' + part); await zz(1200);
    for (let i = 0; i < 6; i++) { await p.evaluate(() => { const e = [...document.querySelectorAll('#row button')].find(e => e.offsetParent !== null && !e.disabled); if (e) e.click(); }); await zz(700); }
    const r = await p.evaluate(async control => {
      const main = document.getElementById('c');
      const frames = n => new Promise(z => { (function f() { n-- ? requestAnimationFrame(f) : z(); })(); });
      const data = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      const cover = d => { let n = 0, k = 0; for (let i = 3; i < d.length; i += 4 * 97) { k++; if (d[i] > 250) n++; } return n / k; };
      const near = (a, b) => { let n = 0, k = 0; for (let i = 0; i < a.length; i += 4 * 97) { k++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) < 60) n++; } return n / k; };
      const lose = c => { if (!control || c === main) c.dispatchEvent(new Event('contextlost', { cancelable: true })); c.width = c.width; if (!control || c === main) c.dispatchEvent(new Event('contextrestored')); };
      if (window.C && C.step) C.step = () => {};   /* the game stands still while its two pictures are compared: Roll them up! scrolls, and on a busy computer it had moved on between them */
      const kept = window.__cv.filter(c => c !== main && c.width >= 1000), before = data(main), had = cover(before);
      let stale = new Set(); const dead = new Set(), di = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (c) { if (dead.has(c) && !cover(data(c))) stale.add(c); return di.apply(this, arguments); };
      kept.forEach(c => { dead.add(c); lose(c); }); await frames(4); const was = S.scene; S.scene = 'room'; await frames(4); S.scene = was; await frames(2); const same = kept.length - stale.size;
      lose(main); await frames(4); const after = data(main);
      return { view: G.view().scene, kept: kept.length, same, had: +had.toFixed(3), cover: +cover(after).toFixed(3), near: +near(before, after).toFixed(3) };
    }, control);
    await p.close(); return Object.assign(r, { part, err });
  };
  const good = r => !r.err.length && r.same === r.kept && r.cover >= Math.min(.97, r.had - .01) && r.near > .75; let bad = 0;
  const say = (ok, t, r) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t + ' | ' + JSON.stringify(r)); };
  const out = []; for (let i = 0; i < PARTS.length; i += 8) out.push(...await Promise.all(PARTS.slice(i, i + 8).map(p => one(p))));
  out.forEach(r => say(good(r), r.part + ' comes back whole', r)); const kept = out.filter(r => r.kept).map(r => r.part);
  say(kept.length > 0, 'some parts keep a picture off the screen, so that half of the test is real', kept);
  for (const r of await Promise.all(kept.slice(0, 3).map(p => one(p, 1)))) say(!good(r), 'control: ' + r.part + ' with nothing sent to bring the picture back is caught', r);
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
