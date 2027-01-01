/* THE PICTURES FOR A DECK'S OPENING SLIDES, taken from the built lesson by a robot pupil with real clicks and keys.
 * What to photograph is in tools/record-tutorial/opening-shots/<lesson>.js. Each picture is a real screen (or part of one),
 * and its row in shots-manifest.json keeps the words that were on it, the packed chunk's fingerprint and the place of
 * every named part, so a label on a slide points at the thing itself.
 *   export NODE_PATH=$(npm root -g)
 *   node opening-shots.js <lesson> [--base http://localhost:8461] [--only a,b] [--dump <folder>]
 * --dump keeps every screen it meets and what is on it, and writes nothing in the repo: use it to plan. */
'use strict';
const puppeteer = require('puppeteer'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; };
const ID = process.argv[2], BASE = arg('--base') || 'http://localhost:8461', DUMP = arg('--dump'), ONLY = arg('--only') ? arg('--only').split(',') : null;
const P = require('./opening-shots/' + ID + '.js'), YEAR = ID.slice(0, 2), NUM = +ID.slice(3);
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(ROOT, 'platform', 'assets', 'img', 'deck', ID), MAN = path.join(OUT, 'shots-manifest.json');
const WHO = YEAR === 'j3' ? ['Demo-10A', 'orla', 'orla.mccann@demo', 3] : YEAR === 'j2' ? ['Demo-9A', 'aoife', 'aoife.mcgrath@demo', 2] : ['Demo-8A', 'cara', 'cara.devlin@demo', 1];
const URL_ = BASE + '/ks3-dt/platform/index.html?class=' + WHO[0] + '&as=' + WHO[1], z = ms => new Promise(r => setTimeout(r, ms));
const lesson = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', YEAR, 'lessons', ID + '.json'), 'utf8'));
/* the fingerprint of the packed chunk a picture belongs to: 'hour', or the chunk a shot names (a lesson that opens with one screen before the warm-up) */
const hashOf = id => { const cut = JSON.parse(JSON.stringify(lesson.chunks.find(c => c.id === id))); for (const k of ['job', 'showMe', 'soloJob', 'soloShowMe', 'felt', 'again']) if (cut.config) delete cut.config[k]; return crypto.createHash('md5').update(JSON.stringify(cut)).digest('hex').slice(0, 12); };
const contentVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'index.json'), 'utf8')).contentVersion;
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'], protocolTimeout: 120000 }), p = await b.newPage();
  const SIZE = P.size || [1366, 520]; const view = (w, h, d) => p.setViewport({ width: w, height: h, deviceScaleFactor: d || 2 });   /* size: [w, h, 6] = a close-up, 6 pixels to the point */ await view(...SIZE);
  await p.goto(URL_, { waitUntil: 'domcontentloaded' }); await z(2500);
  await p.evaluate(([cls, email, year, num]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), kk = cls + ':' + email, now = Math.floor((Date.now() - 1767225600000) / 60000);
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {}; for (let i = 1; i <= num; i++) db.locks[cls][i] = { u: now, on: 1 };
    const r = db.pupils[kk] || { n: 'Test Pupil', cn: '', j: year, xp: 0, g: '' }; r.L = r.L || {};
    for (let i = 1; i < num; i++) r.L[i] = [2, 10, 'sit' + i + '=1', '1', '222|1', 100 + i, 10, 0, '', 0, 0]; delete r.L[String(num)];
    db.pupils[kk] = r; localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  }, [WHO[0], WHO[2], WHO[3], NUM]);
  await p.goto(URL_, { waitUntil: 'domcontentloaded' }); await z(2500);
  await p.evaluate(() => { const x = document.querySelector('.intro-skip'); if (x) x.click(); }); await z(700);
  if (!await p.evaluate(re => { const e = [...document.querySelectorAll('.tile')].find(e => new RegExp(re, 'i').test(e.textContent)); if (e) e.click(); return !!e; }, P.title)) throw new Error('no tile ' + P.title);
  await z(2000);
  const warm = () => p.evaluate(() => { const v = e => e.offsetParent !== null && !e.disabled, h = document.getElementById('chunk-host') || document, o = [...h.querySelectorAll('.q-opt')].find(v), g = [...h.querySelectorAll('button')].filter(v).find(x => /Warm up|Next|Continue|Check|Done|Go|Start|Finish|On to|Got it/i.test(x.textContent)); if (o && !h.querySelector('.q-opt.picked,.q-opt.right,.q-opt.wrong,.q-opt.correct,.q-opt.sel')) o.click(); else if (g) g.click(); else if (o) o.click(); });
  const frameOf = async () => { for (let k = 0; k < 200; k++) { const f = p.frames().find(f => f.url().includes('/hour.html')); try { if (f && await f.evaluate(() => !!(window.App && App.info && window.st && st.scr))) return f; } catch (e) { /* changing */ } if (!f && k > 2) await warm(); await z(350); } throw new Error('the lesson never opened'); };
  const ev = async (f, a) => { for (let k = 0; ; k++) try { return await (await frameOf()).evaluate(f, a); } catch (e) { if (k > 8) throw e; await z(200); } };
  const act = async s => { const f = await frameOf();
    try {
      if (typeof s === 'string') { const e = await f.$(s); if (!e || await e.evaluate(x => x.disabled)) return; await e.click(); return; }
      if (s.wait) return z(s.wait);
      if (s.key) return p.keyboard.press(s.key);
      if (s.draw) { const q = await (await f.$(s.draw)).boundingBox(), t0 = Date.now(); let k = 0; while ((k = (Date.now() - t0) / s.ms) < 1) { await p.mouse.move(q.x + q.width / 2, q.y + q.height * (.5 + (s.tall || .36) * Math.sin(k * 6.283 * s.waves))); await z(12); } return; }   // a hand moving the mouse up and down over a picture
      if (s.at) { const e = await f.$(s.at); await e.evaluate(x => x.focus()); return; }
      if (s.slide) { const e = await f.$(s.slide); if (!e) return; const r = await e.evaluate(x => { x.focus(); return { v: +x.value, min: +x.min, max: +x.max, step: +x.step || 1 }; });
        if (s.to <= r.min) await p.keyboard.press('Home'); else if (s.to >= r.max) await p.keyboard.press('End'); else { const k = Math.round((s.to - r.v) / r.step); for (let j = 0; j < Math.abs(k); j++) await p.keyboard.press(k > 0 ? 'ArrowRight' : 'ArrowLeft'); } return; }
      const e = await f.$(s.type); if (!e) return; await e.click(); await e.evaluate(x => x.select()); await p.keyboard.type(s.text, { delay: 5 });
    } catch (e) { /* redrawn under the click: the loop looks again */ } };
  const key = i => [i.scr, i.extra && i.extra.kind ? i.extra.d + '-' + i.extra.i + '-' + i.extra.kind : (i.extra && i.extra.step) || '', i.state == null ? '' : i.state, i.shown || ''].join('|');
  const got = {}, seen = {}, want = P.shots.filter(s => !ONLY || ONLY.includes(s.name)); let n = 0, last = '', same = 0;
  async function dump(k) {
    if (seen[k] || (P.dumpMax && n > P.dumpMax)) return; seen[k] = 1; n++;
    const f = String(n).padStart(3, '0') + '-' + k.replace(/[^a-z0-9-]/gi, '_').slice(0, 50); await p.screenshot({ path: DUMP + '/' + f + '.png' });
    const dom = await ev(() => [...document.querySelectorAll('body *')].filter(e => e.offsetParent && !/^(SPAN|B|I|EM|STRONG|path|g|rect|circle)$/.test(e.tagName)).map(e => { const r = e.getBoundingClientRect(); return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().replace(/\s+/g, '.') : '') + ' [' + [r.x, r.y, r.width, r.height].map(Math.round) + '] ' + (e.children.length ? '' : (e.textContent || '').trim().slice(0, 60)); }).join('\n'));
    fs.writeFileSync(DUMP + '/' + f + '.txt', dom);
  }
  async function shoot(s) {
    if (s.size) { await view(...s.size); await z(700); }
    for (const q of s.before || []) { await act(q); await z(120); }
    await ev(() => document.activeElement && document.activeElement.blur()); if (!s.live) { await p.mouse.move(700, 8); await z(s.settle || 900); }
    for (let w = 0; !s.live && w < 40 && await p.evaluate(() => /Saving/.test(document.body.innerText)); w++) await z(250);
    await p.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (!e.children.length && /^\s*PREVIEW/.test(e.textContent)) e.style.visibility = 'hidden'; });
    const fb = await (await p.$('#chunk-host iframe.see-frame')).boundingBox();
    const m = await ev(([part, marks]) => {
      const one = q => { const a = (Array.isArray(q) ? q : [q]).map(x => [...document.querySelectorAll(x)].filter(e => e.getClientRects().length)).flat(); if (!a.length) return null; const r = a.map(e => e.getBoundingClientRect()), l = Math.min(...r.map(x => x.left)), t = Math.min(...r.map(x => x.top)); return [l, t, Math.max(...r.map(x => x.right)) - l, Math.max(...r.map(x => x.bottom)) - t]; };
      let low = 0; for (const e of document.body.querySelectorAll('*')) { if (e.children.length && !/BUTTON|CANVAS/.test(e.tagName)) continue; const q = e.getBoundingClientRect(); if (q.width > 1 && q.height > 1) low = Math.max(low, q.bottom); }
      const o = {}; for (const k in marks) o[k] = Array.isArray(marks[k]) && typeof marks[k][0] === 'number' ? marks[k] : one(marks[k]); return { part: part ? (typeof part[0] === 'number' ? part : one(part)) : null, marks: o, low, words: document.body.innerText.replace(/\s+/g, ' ').trim(), job: document.getElementById('job') ? document.getElementById('job').innerText.replace(/\s+/g, ' ').trim() : '' };
    }, [s.part || null, s.marks || {}]);
    if (s.part && !m.part) throw new Error(s.name + ': that part is not on the screen');
    for (const k in m.marks) if (!m.marks[k]) throw new Error(s.name + ': nothing on the screen for the label "' + k + '" (now at ' + key(await ev(() => App.info())) + ')');
    const g = s.pad === undefined ? (s.part && typeof s.part[0] !== 'number' ? 8 : 0) : s.pad, c = m.part ? [Math.max(0, m.part[0] - g), Math.max(0, m.part[1] - g), 0, 0] : [0, 0, fb.width, Math.min(fb.height, m.low + 10)];
    if (m.part) { c[2] = Math.min(fb.width, m.part[0] + m.part[2] + g) - c[0]; c[3] = Math.min(fb.height, m.part[1] + m.part[3] + g) - c[1]; }
    const file = path.join(DUMP || OUT, 'shot-' + s.name + '.png'); await p.screenshot({ path: file, clip: { x: fb.x + c[0], y: fb.y + c[1], width: c[2], height: c[3] } });
    const wide = Math.min(Math.round(c[2] * (s.size && s.size[2] || 2)), s.wide || 1640); execFileSync('magick', [file, '-resize', wide + 'x', '-colors', '256', '-strip', 'PNG8:' + file]);
    const png = fs.readFileSync(file), W = png.readUInt32BE(16), H = png.readUInt32BE(20), k = W / c[2], marks = {};
    for (const q in m.marks) marks[q] = [m.marks[q][0] - c[0], m.marks[q][1] - c[1], m.marks[q][2], m.marks[q][3]].map(v => Math.round(v * k));
    Object.assign(marks, s.px);   /* px: marks set by eye, in pixels of the finished picture */
    got[s.name] = { name: s.name, kind: 'app', chunkId: s.chunk || 'hour', selector: '#chunk-host iframe.see-frame', screen: (await ev(() => App.info().scr)), textSnippet: m.job, cardText: m.words, chunkHash: hashOf(s.chunk || 'hour'), contentVersion, px: W + 'x' + H, by: 'opening-shots' };
    if (s.marks) got[s.name].marks = marks;
    console.log('  took', s.name, W + 'x' + H, Math.round(png.length / 1024) + 'K');
    for (const q of s.after || []) { await act(q); await z(150); }
    if (s.size) { await view(...SIZE); await z(500); }
  }
  for (let g = 0; g < 9000; g++) {
    if (await ev(() => App.veil && App.veil())) { await act('#veilBtn'); await z(250); }
    const i = await ev(() => App.info()), k = key(i); if (k === last) same++; else { same = 0; last = k; }
    if (DUMP) await dump(k);
    const s = want.find(s => !got[s.name] && new RegExp(s.at).test(k)); if (s) { await shoot(s); continue; }
    if (want.length && want.every(s => got[s.name]) && !DUMP) break;
    if (i.scr === 'x-menu' || i.scr === 'e-done') break;
    const own = P.steps && P.steps(k, i); const steps = own || await ev(() => App.auto()); if (!steps.length) { await z(200); if (same > 200) throw new Error('stuck at ' + k); continue; }
    for (const q of steps) { await act(q); await z(P.pace || 35); } await z(30);
  }
  await b.close();
  const miss = want.filter(s => !got[s.name]).map(s => s.name); if (miss.length) { console.log('opening shots: FAILED, never reached ' + miss.join(', ')); process.exit(1); }
  if (!DUMP) { const m = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : { lesson: ID, shots: {} }; Object.assign(m.shots, got); fs.writeFileSync(MAN, JSON.stringify(m, null, 1)); }
  console.log('opening shots: ' + Object.keys(got).length + ' taken'); process.exit(0);
})().catch(e => { console.log('opening shots: FAILED ' + e.message); process.exit(1); });
