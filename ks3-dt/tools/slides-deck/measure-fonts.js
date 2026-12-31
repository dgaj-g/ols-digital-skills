/* writes scene-fonts.json: how wide each letter is in the fonts the decks use, and how tall a line of it is.
   NODE_PATH=$(npm root -g) node measure-fonts.js   (needs the internet: the fonts come from Google, as they do in Slides) */
const pw = require('puppeteer'), fs = require('fs');
const N = ['Nunito', 'Inter', 'Space Grotesk', 'IBM Plex Mono', 'Bebas Neue', 'Playfair Display', 'Special Elite', 'Chakra Petch', 'Bitter', 'Orbitron', 'Archivo Black'].concat(process.argv.slice(2));
(async () => { const b = await pw.launch({ headless: 'shell' }), p = await b.newPage();
  await p.goto('https://fonts.googleapis.com/'); await p.setContent('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?' + N.map(n => 'family=' + n.replace(/ /g, '+') + (/Bebas|Special|Archivo/.test(n) ? '' : ':wght@400;700')).join('&') + '">', { waitUntil: 'networkidle0' });
  const o = await p.evaluate(async N => { const out = {}, C = []; for (let i = 32; i < 127; i++) C.push(String.fromCharCode(i)); C.push(...'‘’“”–·×÷→←↑↓£éíáóúÉÁ…½\u00a0'); const x = document.createElement('canvas').getContext('2d');
    for (const n of N) { out[n] = {}; for (const [k, w] of [['r', 400], ['b', 700]]) { await document.fonts.load(w + ' 100px "' + n + '"'); x.font = w + ' 100px "' + n + '", monospace'; out[n][k] = {}; for (const c of C) out[n][k][c] = +(x.measureText(c).width / 100).toFixed(3); }
      const m = x.measureText('A'); out[n].lh = +((m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) / 100).toFixed(3); out[n].ok = document.fonts.check('400 100px "' + n + '"'); } return out; }, N);
  for (const n of N) { if (!o[n].ok) throw new Error('font did not load: ' + n); delete o[n].ok; console.log(n, o[n].lh, o[n].r.a, o[n].b.a); } fs.writeFileSync(__dirname + '/scene-fonts.json', JSON.stringify(o)); await b.close(); })();
