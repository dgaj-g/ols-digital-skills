/* THE PICTURES FOR J1 LESSON 6's OPENING AND STOP SLIDES. That lesson is two pages of its own (operation.html and
 * contest.html), so opening-shots.js cannot drive it. Two robot pupils play the real contest room against each other, the
 * way l6-contest-look.js does. The places the slide labels point at (marks) are measured on the screen.
 *   export NODE_PATH=$(npm root -g); node opening-shots-l6.js [--base http://localhost:8461] [--only table,cards] */
'use strict';
const puppeteer = require('puppeteer'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; }, z = ms => new Promise(r => setTimeout(r, ms));
const BASE = arg('--base') || 'http://localhost:8461', ONLY = arg('--only') ? arg('--only').split(',') : null, want = n => !ONLY || ONLY.includes(n);
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(ROOT, 'platform/assets/img/deck/j1-06'), MAN = path.join(OUT, 'shots-manifest.json'), PAGE = BASE + '/ks3-dt/platform/assets/l6/';
const lesson = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/j1/lessons/j1-06.json'), 'utf8')), contentVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/index.json'), 'utf8')).contentVersion;
const hashOf = id => { const c = JSON.parse(JSON.stringify(lesson.chunks.find(c => c.id === id))); if (c.config) for (const k of ['job', 'showMe', 'soloJob', 'soloShowMe', 'felt', 'again']) delete c.config[k]; return crypto.createHash('md5').update(JSON.stringify(c)).digest('hex').slice(0, 12); };
const C = require('../../platform/assets/l6/contest.js'), got = {};
/* part: what is cut out (one box round everything named); marks: name -> selector */
async function shoot(p, name, chunk, part, marks, cut, pad) {
  await p.mouse.move(2, 2); await z(500);
  const m = await p.evaluate((part, marks) => {
    const box = q => { const a = [].concat(q).flatMap(x => [...document.querySelectorAll(x)]).filter(e => e.getClientRects().length); if (!a.length) return null; const r = a.map(e => e.getBoundingClientRect()), l = Math.min(...r.map(x => x.left)), t = Math.min(...r.map(x => x.top)); return [l, t, Math.max(...r.map(x => x.right)) - l, Math.max(...r.map(x => x.bottom)) - t]; };
    const o = {}; for (const k in marks) o[k] = box(marks[k]); return { part: box(part), marks: o, words: document.body.innerText.replace(/\s+/g, ' ').trim(), job: ((document.querySelector('.job,#bar') || {}).innerText || '').replace(/\s+/g, ' ').trim() };
  }, part, marks);
  if (!m.part) throw new Error(name + ': that part is not on the screen'); for (const k in m.marks) if (!m.marks[k]) throw new Error(name + ': nothing for the label ' + k);
  const c = m.part.slice(); if (pad) { c[0] -= pad; c[1] -= pad; c[2] += 2 * pad; c[3] += 2 * pad; } if (cut) { if (cut[0]) c[2] = Math.min(c[2], cut[0]); if (cut[1]) c[3] = Math.min(c[3], cut[1]); }
  for (const q in m.marks) { const b = m.marks[q]; b[2] = Math.min(b[2], c[0] + c[2] - b[0]); b[3] = Math.min(b[3], c[1] + c[3] - b[1]); }   /* a label never reaches past the picture */
  const file = path.join(OUT, 'shot-open-' + name + '.png'); await p.screenshot({ path: file, clip: { x: c[0], y: c[1], width: c[2], height: c[3] } });
  const wide = Math.min(Math.round(c[2] * 2), 1640); execFileSync('magick', [file, '-resize', wide + 'x', '-colors', '256', '-strip', 'PNG8:' + file]);
  const png = fs.readFileSync(file), W = png.readUInt32BE(16), H = png.readUInt32BE(20), k = W / c[2], mk = {}; for (const q in m.marks) mk[q] = [m.marks[q][0] - c[0], m.marks[q][1] - c[1], m.marks[q][2], m.marks[q][3]].map(v => Math.round(v * k));
  got['open-' + name] = { name: 'open-' + name, kind: 'app', chunkId: chunk, selector: [].concat(part).join(', '), textSnippet: m.words.slice(0, 200), cardText: m.words, chunkHash: hashOf(chunk), contentVersion, px: W + 'x' + H, by: 'opening-shots-l6', marks: mk }; console.log('  took', name, W + 'x' + H);
}
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
  const open = async (url, w, h) => { const x = await b.createBrowserContext(), p = await x.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 2 }); await p.goto(url); return p; };
  async function operation() {
    const p = await open(PAGE + 'operation.html?solo=1&bot=1&seed=5&tour=0', 1180, 600); await p.waitForFunction(() => document.title === 'ready'); await z(2500);
    for (let i = 0; i < 20; i++) { const r = await p.evaluate(() => { const v = q => { const e = document.querySelector(q); return e && e.offsetParent && !e.disabled; }; if (v('#beginbtn')) return 1; if (v('#doornext')) document.querySelector('#doornext').click(); return 0; }); if (r) break; await z(900); } await z(500);
    if (want('patient')) await shoot(p, 'patient', 'c1', ['#doorface', '#doorname', '#doorright', '#together', '#beginbtn'], { face: '#doorface', partner: '#together', begin: '#beginbtn' }, null, 22);
    await p.click('#beginbtn'); await z(1800);
    if (want('table')) await shoot(p, 'table', 'c2', ['#top', '#main', '#bar'], { says: '#bubble', parts: '#casewrap', chart: '#chart', job: ['#joblead', '#instr'], partner: '#strip' });
    for (let i = 0; i < 12 && !(await p.$('#cards.on')); i++) { await p.click('.slot[data-part="' + (i % 2 ? 'fan' : 'mem') + '"]'); await z(1200); }   /* the robot partner may be holding one */
    if (want('cards')) await shoot(p, 'cards', 'c2', ['#cardimg', '#cardcap', '#cardsay', '#cardh', '#cardq', '#cardlist'], { part: '#cardimg', says: '#cardsay', jobs: '#cardlist' }, [0, 318], 14);
  }
  async function contest() {
    const room = Array.from({ length: 12 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');
    const url = seat => PAGE + 'contest.html#' + encodeURIComponent(JSON.stringify({ stage: 'contest', seat, seats: ['A', 'B'], room, seed: room, names: ['Aoife', 'Cara'], contest: null }));
    const [A, B] = await Promise.all([open(url('A'), 1180, 600), open(url('B'), 1180, 600)]);
    for (const p of [A, B]) await p.waitForFunction(() => window.L6C && L6C.bus && L6C.bus.connected(), { timeout: 20000 });
    const act = async (p, a, v) => { const s = '#card [data-act="' + a + '"]' + (v == null ? '' : '[data-v="' + v + '"]') + ':not([disabled])'; await p.waitForSelector(s, { timeout: 25000 }); await p.evaluate(s => document.querySelector(s).click(), s); };
    const both = (a, v) => Promise.all([act(A, a, v), act(B, a, v)]); await both('start');
    for (let i = 0; i <= C.Q.findIndex(q => q.kind === 'order'); i++) {
      const q = C.Q[i], r = C.ROUNDS.find(x => x.from <= i && i <= x.to);
      if (i === r.from) {
        if (r.n === 3) { await both('filmplay'); await A.waitForSelector('#card [data-act="filmgo"]:not([disabled])', { timeout: 45000 }); await both('filmgo'); } else await both('introgo');
      }
      await A.waitForFunction(() => document.body.dataset.phase === 'q' && document.querySelector('#card [data-act="pick"],#card .order'), { timeout: 15000 });
      if (i === 0 && want('question')) await shoot(A, 'question', 'c3', ['#top', '#main'], { says: '#card .says', parts: '#card .tray', points: '#side' }, [0, 345]);
      if (q.kind === 'order') { if (want('order')) await shoot(A, 'order', 'c3', '#card', { steps: '#card .order', lock: '#card [data-act="lock"]' }, [0, 335]); await both('lock'); }
      else { await act(A, 'pick', C.rightChar(i)); await act(B, 'pick', C.rightChar(i)); }
      await both('next');
    }
    await A.evaluate(() => L6C.bus.destroy()).catch(() => 0); await z(800);   /* leave no room behind in the live database */
  }
  const op = ['patient', 'table', 'cards'].some(want), co = !ONLY || ONLY.some(n => !['patient', 'table', 'cards'].includes(n));
  const r = await Promise.allSettled([op ? operation() : 0, co ? contest() : 0]); await b.close();
  const m = JSON.parse(fs.readFileSync(MAN, 'utf8')); Object.assign(m.shots, got); fs.writeFileSync(MAN, JSON.stringify(m, null, 1));
  const bad = r.filter(x => x.status === 'rejected'); bad.forEach(x => console.log('FAILED ' + x.reason.message.split('\n')[0])); console.log('opening shots: ' + Object.keys(got).length + ' taken'); process.exit(bad.length ? 1 : 0);
})();
