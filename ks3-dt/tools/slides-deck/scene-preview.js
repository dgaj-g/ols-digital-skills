/* Shows a deck's opening slides as pictures, before anything is sent to Google.
   NODE_PATH=$(npm root -g) node scene-preview.js <lesson> <folder> [slide numbers…]   reads content-src (KS3DT_SRC) */
const fs = require('fs'), path = require('path'), pw = require('puppeteer'), L = require('./scene-layout.js');
const [ID, OUT, ...only] = process.argv.slice(2);
const ROOT = path.join(__dirname, '..', '..');
const SRC = process.env.KS3DT_SRC || path.join(process.env.HOME, 'Desktop/Claude Work/KS3 DT Platform/content-src');
const IMG = path.join(ROOT, 'platform/assets/img/deck', ID);
const deck = JSON.parse(fs.readFileSync(path.join(SRC, ID.slice(0, 2), 'decks', ID + '.deck.json'), 'utf8'));
const man = JSON.parse(fs.readFileSync(path.join(IMG, 'shots-manifest.json'), 'utf8'));
const th = deck.theme, faults = [], draw = L(th, L.sizes(man), faults);
const uri = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const px = (x, y, w, h) => `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
function one(p) {
  if (p[0] === 'box') return `<div style="${px(p[1], p[2], p[3], p[4])}box-sizing:border-box;${p[5] ? 'background:' + p[5] + ';' : ''}${p[6] ? `border:${p[7]}px solid ${p[6]};` : ''}border-radius:${p[8] ? 10 : 0}px"></div>`;
  if (p[0] === 'img') { const f = IMG + '/shot-' + p[1] + '.png'; return fs.existsSync(f) ? `<img src="${uri(f)}" style="${px(p[2], p[3], p[4], p[5])}">` : ''; }
  if (p[0] === 'line') return `<svg style="position:absolute;left:0;top:0" width="720" height="405"><line x1="${p[1]}" y1="${p[2]}" x2="${p[3]}" y2="${p[4]}" stroke="${p[5]}" stroke-width="${p[6]}"/></svg>`;
  return `<div class="t" style="${px(p[2], p[3], p[4], p[5])}box-sizing:border-box;padding:7.2px;display:flex;align-items:${p[9] === 'm' ? 'center' : 'flex-start'};font:${p[8] ? 700 : 400} ${p[6]}px '${p[10] === 'd' ? th.display : th.body}';line-height:normal;color:${p[7]}"><span>${p[1].replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</span></div>`;
}
const slides = [];
let n = 0;
for (const sec of deck.sections) for (const s of sec.slides) { n++; if (s.kind === 'scene' && (!only.length || only.includes(String(n)))) slides.push([n, draw(s)]); }
const fam = [...new Set([th.display, th.body])].map(f => 'family=' + f.replace(/ /g, '+') + (/Bebas|Special|Archivo/.test(f) ? '' : ':wght@400;700')).join('&');
/* words that are bigger in the browser than the box they were given */
const tooBig = () => [...document.querySelectorAll('.t')].filter(e => {
  const r = e.querySelector('span').getBoundingClientRect(), q = e.getBoundingClientRect(), top = e.parentNode.getBoundingClientRect().top;
  return r.bottom - top > 403 || r.right > q.right + 1 || r.bottom > q.bottom + 1 || r.top < q.top - 1;
}).map(e => [e.parentNode.dataset.n, e.innerText]);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await pw.launch({ headless: 'shell' }), p = await b.newPage();
  await p.setViewport({ width: 720, height: 405, deviceScaleFactor: 1.5 });
  const css = `.s{position:relative;width:720px;height:405px;overflow:hidden;background:url(${uri(IMG + '/section-bg.png')}) 0 0/720px 405px}`;
  await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fam}"><style>${css}</style><body style="margin:0">` +
    slides.map(([k, l]) => `<div class="s" data-n="${k}">${l.map(one).join('')}</div>`).join(''), { waitUntil: 'load', timeout: 25000 });
  await p.evaluate(() => document.fonts.ready);
  const loaded = await p.evaluate(() => [...document.fonts].filter(q => q.status === 'loaded').length);
  if (!loaded) console.log('the slide font did not load, so these sizes are not to be trusted');
  for (const [k, w] of await p.evaluate(tooBig)) console.log('slide', k, 'TOO BIG in the browser:', w);
  for (const e of await p.$$('.s')) await e.screenshot({ path: `${OUT}/${(await e.evaluate(q => q.dataset.n)).padStart(2, '0')}.png` });
  await b.close();
  for (const f of faults) console.log('FAULT', f);
  console.log(ID + ': ' + n + ' slides, ' + faults.length + ' faults');
})();
