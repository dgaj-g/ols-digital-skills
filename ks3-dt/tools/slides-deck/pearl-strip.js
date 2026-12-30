#!/usr/bin/env node
/* J3 LESSON 13 — the picture along the foot of the Film Trailer deck: the queue outside The Pearl, rendered from the lesson's OWN wooden people
 * (platform/assets/pearl/hour/game/toy.js), so the board and the pupils' screens match. Writes pearl/strip.png, see-through; make-deck-art.js lays it on the slide.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/slides-deck/pearl-strip.js */
'use strict';
const puppeteer = require('puppeteer'), fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', '..', 'platform', 'assets', 'pearl', 'hour', 'game'), OUT = path.join(__dirname, 'pearl');
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); await p.setViewport({ width: 1440, height: 240, deviceScaleFactor: 2 });
  await p.setContent('<body style="margin:0;background:transparent"><canvas id=c style="width:1440px;height:240px;display:block"></canvas></body>');
  /* the same people every time */
  await p.evaluate(() => { let s = 13; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await p.addScriptTag({ content: fs.readFileSync(path.join(G, 'three.min.js'), 'utf8') });
  await p.addScriptTag({ content: fs.readFileSync(path.join(G, 'toy.js'), 'utf8').replace('antialias:true,', 'antialias:true,alpha:true,').replace('R.render(scene,cam);},\n px', 'R.render(scene,window.__cam||cam);},\n px') + '\nwindow.Toy=Toy;' });
  await p.evaluate(() => {
    const T = THREE; Toy.init(document.getElementById('c')); Toy.size(1440, 240, 2);
    const probe = Toy.add(new T.Group()), scene = probe.parent; scene.children.forEach(m => { if (!m.isLight) m.visible = false; }); scene.background = null; scene.fog = null;
    const cam = window.__cam = new T.PerspectiveCamera(2 * Math.atan(1.02 / 60) * 180 / Math.PI, 6, 1, 200); cam.position.set(0, 3, 60); cam.lookAt(0, .92, 0);
    for (let i = 0; i < 14; i++) { const q = Toy.person({ kind: i % 6 }), g = q.isObject3D ? q : q.g; g.position.set(-5.5 + i * .85, 0, 0); g.rotation.y = i % 3 ? .35 : -.2; g.visible = true; if (!g.parent) Toy.add(g); if (q.face) q.face(i % 4 === 2 ? 'laugh' : 'happy'); }
    Toy.draw(0.01, false);
  });
  fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: path.join(OUT, 'strip.png'), omitBackground: true }); await b.close(); console.log('wrote pearl/strip.png');
})().catch(e => { console.error(e); process.exit(1); });
