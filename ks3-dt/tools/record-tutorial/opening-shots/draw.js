/* PICTURES DRAWN FOR A SLIDE, for an idea that no screen of the lesson shows on its own. Each is a small web page in
 * opening-shots/<lesson>-draw.js: { name, w, h, says, html, marks:{key:selector} }. Its manifest row is kind 'drawn' and says
 * so, so nobody takes it for a screen.   node opening-shots/draw.js <lesson> */
'use strict';
const puppeteer = require('puppeteer'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ID = process.argv[2], ROOT = path.join(__dirname, '..', '..', '..'), OUT = path.join(ROOT, 'platform', 'assets', 'img', 'deck', ID), MAN = path.join(OUT, 'shots-manifest.json');
(async () => {
  const b = await puppeteer.launch({ headless: 'shell' }), p = await b.newPage(), m = JSON.parse(fs.readFileSync(MAN, 'utf8'));
  for (const s of require('./' + ID + '-draw.js')) {
    await p.setViewport({ width: s.w, height: s.h, deviceScaleFactor: 2 });
    await p.setContent('<style>*{box-sizing:border-box;margin:0}body{width:' + s.w + 'px;height:' + s.h + 'px;overflow:hidden;font-family:Nunito,"Avenir Next",Arial,sans-serif}</style>' + s.html); await new Promise(r => setTimeout(r, 200));
    const marks = await p.evaluate(q => { const o = {}; for (const k in q) { const r = [...document.querySelectorAll(q[k])].map(e => e.getBoundingClientRect()), l = Math.min(...r.map(x => x.left)), t = Math.min(...r.map(x => x.top)); o[k] = [l, t, Math.max(...r.map(x => x.right)) - l, Math.max(...r.map(x => x.bottom)) - t].map(v => Math.round(v * 2)); } return o; }, s.marks || {});
    const f = path.join(OUT, 'shot-' + s.name + '.png'); await p.screenshot({ path: f }); execFileSync('magick', [f, '-colors', '256', '-strip', 'PNG8:' + f]);
    const words = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim());
    m.shots[s.name] = { name: s.name, kind: 'drawn', says: s.says, cardText: words, px: s.w * 2 + 'x' + s.h * 2, by: 'opening-shots/draw' }; if (s.marks) m.shots[s.name].marks = marks;
    console.log('  drew', s.name);
  }
  fs.writeFileSync(MAN, JSON.stringify(m, null, 1)); await b.close();
})();
