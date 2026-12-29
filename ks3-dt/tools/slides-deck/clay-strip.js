#!/usr/bin/env node
/* J3 LESSON 12 — the picture along the foot of the Animation deck, rendered from the lesson's OWN clay (platform/assets/gulp/hour/game/clay.js),
 * so the board and the pupils' screens show the same characters. Writes clay/strip.png with a see-through background; make-deck-art.js lays it on the slide.
 *   export NODE_PATH=$(npm root -g); node ks3-dt/tools/slides-deck/clay-strip.js */
'use strict';
const puppeteer = require('puppeteer'), fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', '..', 'platform', 'assets', 'gulp', 'hour', 'game'), OUT = path.join(__dirname, 'clay');
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); await p.setViewport({ width: 1440, height: 240, deviceScaleFactor: 2 });
  await p.setContent('<body style="margin:0;background:transparent"><canvas id=c style="width:1440px;height:240px;display:block"></canvas></body>');
  await p.addScriptTag({ content: fs.readFileSync(path.join(G, 'three.min.js'), 'utf8') });
  await p.addScriptTag({ content: fs.readFileSync(path.join(G, 'clay.js'), 'utf8').replace('antialias:true,', 'antialias:true,alpha:true,').replace('CW=1366,CH=379', 'CW=1440,CH=240').replace("setClearColor('#ff9fb6')", "setClearColor('#ff9fb6',0)") });
  const err = await p.evaluate(() => {
    Clay.init(document.getElementById('c')); Clay.set('none');
    const cam = Clay.cam(); cam.aspect = 6; cam.fov = 2 * Math.atan(3.1 / 90) * 180 / Math.PI; cam.far = 200; cam.position.set(0, 4.5, 90); cam.lookAt(0, 2.75, 0); cam.updateProjectionMatrix();
    const L = { skin: 1, body: 0, hair: 1, hc: 4, eyes: 0, top: 1, extra: 0 };
    /* one jump, picture by picture: crouch, off the ground, the top of the jump, coming down, landed */
    [[-12.6, 0, .82, [-.5, -.35], [.5, -.35]], [-9.6, .9, 1.05, [-.6, -.7], [.6, -.6]], [-6.4, 1.75, 1.1, [-.75, .85], [.75, .85]], [-3.2, .95, 1.02, [-.85, .55], [.85, .6]], [-.2, 0, .84, [-.8, .1], [.8, .1]]].forEach(q => {
      const h = Clay.hero(); h.dress(L); const s = Clay.stand(q[0]); s.y += q[1]; s.k = q[2]; s.a = q[3]; s.b = q[4]; if (q[1]) { s.c = [-.4, -.62]; s.d = [.45, -.5]; s.m = 1; } h.set(s); });
    const g = Clay.gulp(); g.set({ x: 10.4, o: .55, l: 0, n: 0, k: 1, q: 1.08 });
    Clay.touch(); Clay.draw(); return 0; });
  fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: path.join(OUT, 'strip.png'), omitBackground: true }); await b.close(); console.log('wrote clay/strip.png');
})().catch(e => { console.error(e); process.exit(1); });
