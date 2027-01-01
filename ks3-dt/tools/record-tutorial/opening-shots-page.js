/* PICTURES FOR A DECK'S OPENING SLIDES, for the older lessons that have their own engine (The Search, Headliner, Night Desk,
 * Two Lights, See, The Rescue). Each picture is a real screen of the lesson's own page, opened at one step and worked with
 * real clicks and keys. Its row in shots-manifest.json is the same as the other picture-takers write.
 *   export NODE_PATH=$(npm root -g)
 *   node opening-shots-page.js <lesson> [--base http://localhost:8461] [--only a,b] [--look <folder>]
 * --look also keeps a small picture and the words of every screen it passes through: use it to plan.
 * What to photograph: opening-shots/<lesson>.js = { kind:'page', chunk, url:'platform/assets/…{at}…', ready:'<js>', view:[w,h],
 *   next:'<button that moves on>', panel:'<where the words are>', shots:[{ name, at, url, until:'<regex in the panel>', before:[…],
 *   part, pad, cut:[x,y,w,h], marks:{}, px:{}, view }] }
 * Two pupils (J3 L5): pairUrl '…room={room}&seat={seat}…' and shots { name, tag:'<l5v2-drive.js moment>', seat:'reader'|'fixer', until:'<js>', … }.
 * Steps in before: ['click',sel], ['type',sel,text], ['key',k], ['wait',ms], ['js',code], ['until',code], ['next',regex]. */
'use strict';
const puppeteer = require('puppeteer'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; };
const ID = process.argv[2], BASE = arg('--base') || 'http://localhost:8461', LOOK = arg('--look'), ONLY = arg('--only') ? arg('--only').split(',') : null;
const P = require('./opening-shots/' + ID + '.js'), YEAR = ID.slice(0, 2), z = ms => new Promise(r => setTimeout(r, ms));
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(ROOT, 'platform', 'assets', 'img', 'deck', ID), MAN = path.join(OUT, 'shots-manifest.json');
const lesson = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', YEAR, 'lessons', ID + '.json'), 'utf8'));
const contentVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'index.json'), 'utf8')).contentVersion;
const hashOf = id => { const c = lesson.chunks.find(c => c.id === id); if (!c) throw new Error('no part called ' + id); const cut = JSON.parse(JSON.stringify(c)); for (const k of ['job', 'showMe', 'soloJob', 'soloShowMe', 'felt', 'again']) if (cut.config) delete cut.config[k]; return crypto.createHash('md5').update(JSON.stringify(cut)).digest('hex').slice(0, 12); };
fs.mkdirSync(OUT, { recursive: true }); if (LOOK) fs.mkdirSync(LOOK, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'], protocolTimeout: 120000 }), got = {}, miss = []; let n = 0;
  const words = p => p.evaluate(q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).map(e => e.innerText).join(' ').replace(/\s+/g, ' ').trim(), P.panel);
  const take = async (p, s, V, errs) => {
      const m = await p.evaluate(([part, marks]) => {
        const one = q => { const a = (Array.isArray(q) ? q : [q]).map(x => [...document.querySelectorAll(x)].filter(e => e.getClientRects().length)).flat(); if (!a.length) return null; const r = a.map(e => e.getBoundingClientRect()), l = Math.min(...r.map(x => x.left)), t = Math.min(...r.map(x => x.top)); return [l, t, Math.max(...r.map(x => x.right)) - l, Math.max(...r.map(x => x.bottom)) - t]; };
        const o = {}; for (const k in marks) o[k] = one(marks[k]); return { part: part ? one(part) : null, marks: o, words: document.body.innerText.replace(/\s+/g, ' ').trim() };
      }, [s.part || null, s.marks || {}]);
      if (s.part && !m.part) throw new Error('that part is not on the screen'); for (const k in m.marks) if (!m.marks[k]) throw new Error('nothing on the screen for the label "' + k + '"');
      const g = s.pad === undefined ? 8 : s.pad; let c = s.cut || [0, 0, V[0], V[1]];
      if (m.part && !s.cut) { c = [Math.max(0, m.part[0] - g), Math.max(0, m.part[1] - g)]; c.push(Math.min(V[0], m.part[0] + m.part[2] + g) - c[0], Math.min(V[1], m.part[1] + m.part[3] + g) - c[1]); }
      const file = path.join(OUT, 'shot-open-' + s.name + '.png'); await p.screenshot({ path: file, clip: { x: c[0], y: c[1], width: c[2], height: c[3] } });
      execFileSync('magick', [file, '-resize', Math.min(Math.round(c[2] * 2), 1640) + 'x', '-colors', '256', '-strip', 'PNG8:' + file]);
      const png = fs.readFileSync(file), W = png.readUInt32BE(16), H = png.readUInt32BE(20), k = W / c[2], marks = {};
      for (const q in m.marks) marks[q] = [m.marks[q][0] - c[0], m.marks[q][1] - c[1], m.marks[q][2], m.marks[q][3]].map(v => Math.round(v * k)); Object.assign(marks, s.px);
      const id = s.chunk || P.chunk, said = await words(p);
      got['open-' + s.name] = { name: 'open-' + s.name, kind: 'app', chunkId: id, selector: P.panel, screen: s.at || s.name, textSnippet: (said.length >= 10 ? said : m.words).slice(0, 90), cardText: (said + ' | ' + m.words).slice(0, 900), chunkHash: hashOf(id), contentVersion, px: W + 'x' + H, by: 'opening-shots-page' };
      if (Object.keys(marks).length) got['open-' + s.name].marks = marks;
      console.log('  took', s.name, W + 'x' + H, Math.round(png.length / 1024) + 'K', JSON.stringify(marks), errs.join(' ; '));
  };
  for (const s of P.shots.filter(s => !s.tag && !s.on && (!ONLY || ONLY.includes(s.name)))) {
    const p = await b.newPage(), V = s.view || P.view || [1180, 640], errs = []; p.on('pageerror', e => errs.push(String(e).split('\n')[0]));
    try {
      await p.setViewport({ width: V[0], height: V[1], deviceScaleFactor: 2 });
      if (P.setup) await p.evaluateOnNewDocument(P.setup);
      await p.goto(BASE + '/ks3-dt/' + (s.url || P.url).replace('{at}', s.at || ''), { waitUntil: 'load' }); await p.waitForFunction(P.ready, { timeout: 20000 });
      const words = () => p.evaluate(q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).map(e => e.innerText).join(' ').replace(/\s+/g, ' ').trim(), P.panel); let last = '';
      const look = async () => { if (!LOOK) return; const t = await words(); if (t === last) return; last = t; const f = path.join(LOOK, String(++n).padStart(3, '0') + '-' + s.name); await p.screenshot({ path: f + '.jpg', type: 'jpeg', quality: 55 }); fs.writeFileSync(f + '.txt', t); };
      const on = sel => p.evaluate(q => { const e = [...document.querySelectorAll(q)].find(e => e.getClientRects().length && !e.disabled && getComputedStyle(e).opacity > .5 && getComputedStyle(e).visibility !== 'hidden'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
      const click = async sel => { for (let k = 0; k < 150; k++) { const at = await on(sel); if (at) { await p.mouse.click(...at); return; } await z(100); } throw new Error('nothing to click: ' + sel); };
      const until = async re => { re = new RegExp(re, 'i'); for (let k = 0; k < 600; k++) { await look(); if (re.test(await words())) return; const at = await on(P.next); if (at) { await p.mouse.click(...at); await z(350); } else await z(150); } throw new Error('never saw ' + re + ' (last: ' + (await words()).slice(0, 90) + ')'); };
      if (s.until) await until(s.until);
      for (const [k, a, c] of s.before || []) {
        if (k === 'click') await click(a); else if (k === 'type') { await click(a); await p.keyboard.type(c, { delay: 12 }); } else if (k === 'key') await p.keyboard.press(a);
        else if (k === 'wait') await z(a); else if (k === 'js') await p.evaluate(a); else if (k === 'until') await p.waitForFunction(a, { timeout: 60000 }); else if (k === 'next') await until(a); else throw new Error('no step called ' + k);
        await z(150); await look();
      }
      if (!s.live) { await p.mouse.move(5, 5); await z(s.settle || 900); } await look();
      await take(p, s, V, errs);
    } catch (e) { miss.push(s.name); console.log('  MISSED', s.name + ':', e.message); await p.screenshot({ path: (LOOK || require('os').tmpdir()) + '/missed-' + s.name + '.png' }).catch(() => 0); }
    await p.close();
  }
  // Teach It To See: a robot pupil draws whatever each screen asks for, and a shot with an `on` is taken the first time that is true (i = App.info(), s = App.st(), ink = is there a drawing)
  const robot = P.shots.filter(s => s.on && (!ONLY || ONLY.includes(s.name)));
  for (const who of [...new Set(robot.map(s => (s.view || P.view).join('x') + '|' + (s.url || P.url)))]) {
    const See = require('./j3l7see-lib.js'), left = new Set(robot.filter(s => (s.view || P.view).join('x') + '|' + (s.url || P.url) === who)), V = [...left][0].view || P.view, p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).split('\n')[0]));
    await p.setViewport({ width: V[0], height: V[1], deviceScaleFactor: 2 }); await p.goto(BASE + '/ks3-dt/' + ([...left][0].url || P.url), { waitUntil: 'load' }); await p.waitForFunction(P.ready, { timeout: 20000 }); await p.evaluate(() => document.fonts.ready);
    let seed = P.seed || 1; const looked = {};
    for (let k = 0; k < 500 && left.size; k++) {
      const i = await See.info(p); if (i.play) { await z(80); continue; }
      const inked = () => p.evaluate(() => JSON.parse(App.snap().split('|').pop()).length > 0), see = async () => {
        const t = await words(p); if (LOOK && !looked[t]) { looked[t] = 1; const f = path.join(LOOK, String(++n).padStart(3, '0') + '-' + i.scr); await p.screenshot({ path: f + '.jpg', type: 'jpeg', quality: 55 }); fs.writeFileSync(f + '.txt', t); }
        for (const s of [...left]) if (await p.evaluate('(function(i,s,ink){return !!(' + s.on + ')})(App.info(),App.st(),' + (await inked()) + ')')) {
          left.delete(s); try { for (const [q, a] of s.before || []) { if (q === 'js') await p.evaluate(a); else if (q === 'wait') await z(a); } await p.mouse.move(5, 5); await z(s.settle || 700); await take(p, s, V, errs); for (const [q, a] of s.after || []) if (q === 'js') await p.evaluate(a); } catch (e) { miss.push(s.name); console.log('  MISSED', s.name + ':', e.message); }
        } };
      await see(); if (!left.size) break;
      if (i.scr === 'p-pick') { const on = await p.evaluate(() => [...document.querySelectorAll('.thing.on')].map(b => b.getAttribute('data-arg'))), nx = P.pair.find(t => !on.includes(t)); if (nx) { await See.click(p, '.thing[data-arg=' + nx + ']'); await z(150); await see(); continue; } }
      if (i.scr === 'f-who') { await See.click(p, '[data-act=n]'); await z(150); continue; }
      if (i.pad && i.draw && !i.shown && !(await inked())) { await See.draw(p, await See.picFor(p, i, seed++, j => /cat/.test(j) ? 'cat' : 'house')); await z(250); await see(); }
      if (!(await See.click(p, '#draw [data-want], #stage [data-want], #side [data-want]')) && !(await See.click(p, '[data-want]')) && !(await See.click(p, '[data-act=menu]'))) { console.log('  the robot stopped on', i.scr); break; }
      await z(200);
    }
    for (const s of left) { miss.push(s.name); console.log('  NEVER REACHED', s.name); } await p.close();
  }
  // two pupils, one room (Bug Bounty): a robot plays both seats, and a shot with a `tag` is taken when the robot gets there
  const tagged = P.shots.filter(s => s.tag && (!ONLY || ONLY.includes(s.name)));
  if (tagged.length) {
    const V = P.pairView || P.view, pages = {}, room = 'P' + Math.random().toString(36).slice(2, 7).toUpperCase(), left = new Set(tagged);
    for (const seat of ['A', 'B']) { const p = pages[seat] = await b.newPage(); await p.setViewport({ width: V[0], height: V[1], deviceScaleFactor: 2 }); await p.goto(BASE + '/ks3-dt/' + P.pairUrl.replace('{room}', room).replace('{seat}', seat), { waitUntil: 'load' }); }
    const onShot = async (tag, st) => {
      for (const s of tagged.filter(s => s.tag === tag && left.has(s))) {
        const f = (await st()).f, seat = f && s.seat === 'reader' ? f.readers[0] : f && s.seat === 'fixer' ? f.fixer : 'A', p = pages[seat];
        try { if (s.until) await p.waitForFunction(s.until, { timeout: 40000 }); await p.mouse.move(5, 5); await z(s.settle || 300); await take(p, s, V, []); } catch (e) { console.log('  MISSED', s.name + ':', e.message); miss.push(s.name); }
        left.delete(s);
      }
      if (!left.size) throw new Error('all taken');
    };
    try { await require('./l5v2-drive.js').drive(pages, { SEATS: ['A', 'B'], PATH: 'right', MODE: 'pair', W: V[0], fails: [], log: () => 0, sleep: z, onShot }); } catch (e) { if (e.message !== 'all taken') { console.log('  the robot stopped:', e.message); } }
    for (const s of left) miss.push(s.name);
  }
  await b.close();
  const man = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : { lesson: ID, shots: {} }; Object.assign(man.shots, got); fs.writeFileSync(MAN, JSON.stringify(man, null, 1));
  console.log('opening shots: ' + Object.keys(got).length + ' taken' + (miss.length ? ', FAILED: ' + miss.join(', ') : '')); process.exit(miss.length ? 1 : 0);
})().catch(e => { console.log('opening shots: FAILED ' + e.message); process.exit(1); });
