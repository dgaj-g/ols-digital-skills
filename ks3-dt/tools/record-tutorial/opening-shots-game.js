/* THE PICTURES FOR A DECK, for the lessons whose hour is a real game (Packet, Walter, Zadie, Gert, Pinch, Prototype, Gulp, Pearl).
 * A robot pupil plays the built lesson by its own help, and each picture is taken when the screen shows what the slide talks about.
 * What to photograph is in opening-shots/<lesson>.js: { title, parts:[...], shots:[{ name, at, after, nth, marks, px, part, pad, cut, wait, size }] }
 *   at    a pattern tested against "<part>|<job line>|<view>" (every number in the job line is written as #)
 *   after seconds the same line must have stood there first · nth the line's 2nd, 3rd showing · wait ms to let things settle, still moving
 *   marks { name: selector } looked for in the game, then in the lesson page · px { name:[x,y,w,h] } set by eye on the finished picture
 *   part  selector(s) to crop to · cut [x,y,w,h] crop in page pixels · mouse [x,y] where the pointer rests (fractions of the picture)
 *   export NODE_PATH=$(npm root -g)
 *   node opening-shots-game.js <lesson> [--base http://localhost:8462] [--only a,b] [--parts run1,goose] [--dump <folder>]
 * --dump keeps a small picture of every new line it meets and writes nothing in the repo: use it to plan. */
'use strict';
const puppeteer = require('puppeteer'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; }, list = n => arg(n) ? arg(n).split(',') : null;
const ID = process.argv[2], BASE = arg('--base') || 'http://localhost:8462', DUMP = arg('--dump'), ONLY = list('--only'), YEAR = ID.slice(0, 2), NUM = +ID.slice(3);
const GPU = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'], SND = ['--autoplay-policy=no-user-gesture-required'];
const KIT = { 'j1-10': ['packet', 'p', '', []], 'j3-11': ['proto', 'p', '', []], 'j1-11': ['walter', 'w', 2, SND], 'j1-12': ['zadie', 'w', 2, SND], 'j2-11': ['gert', 'w', 2, SND], 'j2-12': ['pinch', 'w', 2, SND], 'j3-12': ['gulp', 'g', 4, GPU], 'j3-13': ['pearl', 'g', 4, GPU.concat(SND)] }[ID];
if (!KIT) throw new Error('no game kit for ' + ID);
const [KN, FAM, SPEED, ARGS] = KIT, D = require('../hour-kit/' + KN + '/drive.js'), P = require('./opening-shots/' + ID + '.js'), WIDE = +arg('--width') || P.width || 1024;
const WHO = { j1: ['Demo-8A', 'cara', 'cara.devlin@demo', 1], j2: ['Demo-9A', 'aoife', 'aoife.mcgrath@demo', 2], j3: ['Demo-10A', 'orla', 'orla.mccann@demo', 3] }[YEAR];
const URL_ = BASE + '/ks3-dt/platform/index.html?class=' + WHO[0] + '&as=' + WHO[1] + (SPEED ? '&speed=' + SPEED : ''), z = ms => new Promise(r => setTimeout(r, ms));
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(ROOT, 'platform', 'assets', 'img', 'deck', ID), MAN = path.join(OUT, 'shots-manifest.json');
const lesson = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', YEAR, 'lessons', ID + '.json'), 'utf8'));
const contentVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'index.json'), 'utf8')).contentVersion;
const hashOf = id => { const c = JSON.parse(JSON.stringify(lesson.chunks.find(c => c.id === id))); for (const k of ['job', 'showMe', 'soloJob', 'soloShowMe', 'felt', 'again']) if (c.config) delete c.config[k]; return crypto.createHash('md5').update(JSON.stringify(c)).digest('hex').slice(0, 12); };
const want = (P.shots || []).filter(s => !ONLY || ONLY.includes(s.name)), got = {}, cutSeen = {}; if (DUMP) fs.mkdirSync(DUMP, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: ARGS.concat('--mute-audio'), protocolTimeout: 120000 }), p = await b.newPage(); const DPR = DUMP ? 1 : 2; let SIZE = [1024, 768];
  const view = (w, h) => p.setViewport({ width: w, height: h, deviceScaleFactor: DPR }); await view(...SIZE);
  await p.evaluateOnNewDocument(() => { if (!/game\.html/.test(location.href)) return; const q = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => q(function g(t) { if (window.__still) q(g); else f(t); }); });
  await p.goto(URL_, { waitUntil: 'domcontentloaded' }); await z(2000);
  await p.evaluate(([cls, email, year, num]) => {
    const db = JSON.parse(localStorage.getItem('ks3dt-dev')), kk = cls + ':' + email, now = Math.floor((Date.now() - 1767225600000) / 60000);
    db.locks = db.locks || {}; db.locks[cls] = db.locks[cls] || {}; for (let i = 1; i <= num; i++) db.locks[cls][i] = { u: now, on: 1 };
    db.pupils = db.pupils || {}; const r = db.pupils[kk] || { n: 'Test Pupil', cn: '', j: year, xp: 0, g: '' }; r.L = r.L || {};
    for (let i = 1; i < num; i++) r.L[i] = [2, 10, 'sit' + i + '=1', '1', '222|1', 100 + i, 10, 0, '', 0, 0]; delete r.L[String(num)]; db.pupils[kk] = r;
    localStorage.setItem('ks3dt-dev', JSON.stringify(db));
  }, [WHO[0], WHO[2], WHO[3], NUM]);
  await p.goto(URL_, { waitUntil: 'domcontentloaded' }); await z(2200);
  await p.evaluate(() => { const x = document.querySelector('.intro-skip'); if (x) x.click(); }); await z(700);
  if (!await p.evaluate(t => { const e = [...document.querySelectorAll('.tile')].find(e => e.textContent.includes(t)); if (e) e.click(); return !!e; }, P.title)) throw new Error('no tile ' + P.title);
  await z(2500);
  const chunkNow = () => p.evaluate(() => { const s = App.state; return s.chunks && s.chunks[s.chunkIdx] ? s.chunks[s.chunkIdx].id : ''; });
  const frameOf1 = async () => { const h = await p.waitForSelector('#chunk-host iframe.see-frame', { timeout: 15000 }), f = await h.contentFrame(); await f.waitForFunction(() => window.App && window.Host && window.st && st.scr, { timeout: 15000 }); return f; };
  /* the platform may swap the frame while we look at it: look again */
  const frameOf = async () => { for (let k = 0; ; k++) try { return await frameOf1(); } catch (e) { if (k > 4 || !/detached|destroyed|Execution context/.test(e.message)) throw e; await z(700); } };
  const fit = async () => { const f = await frameOf(), top = (await (await p.$('#chunk-host iframe.see-frame')).boundingBox()).y, strip = await f.evaluate(() => { const e = document.querySelector('.strip'); return e ? e.getBoundingClientRect().bottom : 38; }); SIZE = [WIDE, FAM === 'w' ? Math.round(top + 38 + 512) : Math.ceil(top + strip + WIDE * 379 / 1366)]; await view(...SIZE); await z(500); };
  const boxOf = async f => { const e = await f.frameElement(), q = await e.boundingBox(); await e.dispose(); return q; };
  const hideHelp = gf => gf.evaluate(fam => { if (fam === 'w') { if (window.HELP && HELP.on) HELP.shut(); return; } if (window.J1 && J1.hide) J1.hide(); const t = document.getElementById('tip'), r = document.getElementById('ring'); if (fam === 'g') { t.style.visibility = r.style.visibility = 'hidden'; return; } if (t && t.style.display === 'block' && window.hide) hide(); }, FAM);
  const unhide = gf => FAM === 'g' ? gf.evaluate(() => { for (const i of ['tip', 'ring']) document.getElementById(i).style.visibility = ''; }) : 0;
  const words = f => f.evaluate(() => [...document.body.querySelectorAll('button, .chip, .say, #job, .job, .strip, #strip, h1, h2, h3, p, b, .t, #side, #words, #row, #nan span, #title, #mins')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => e.innerText).join(' ').replace(/\s+/g, ' ').slice(0, 4000));
  const jobIn = f => f.evaluate(() => { const t = s => { const e = [...document.querySelectorAll(s)].find(e => e.offsetWidth && e.innerText.trim()); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }; return t('#job') || t('.say') || t('.job'); });
  const clean = () => p.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (!e.children.length && /^\s*PREVIEW/.test(e.textContent)) e.style.visibility = 'hidden'; });
  async function shoot(s, fr, gf, scr, chunkId) {
    if (gf) { await hideHelp(gf); if (s.wait) await z(s.wait); }
    if (s.size) { await view(...s.size); await z(900); }
    const fb = await (await p.$('#chunk-host iframe.see-frame')).boundingBox(); const m0 = s.mouse || [.68, .02]; await p.mouse.move(fb.x + m0[0] * fb.width, fb.y + m0[1] * fb.height); await z(gf ? 120 : 900);
    if (gf) { await gf.evaluate(() => { window.__still = 1; }); await z(250); }
    for (let w = 0; w < 40 && await p.evaluate(() => /Saving/.test(document.body.innerText)); w++) await z(250); await clean();
    const find = async q => { for (const f of gf ? [gf, fr] : [fr]) { const r = await f.evaluate(q => { const a = (Array.isArray(q) ? q : [q]).map(x => [...document.querySelectorAll(x)].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')).flat(); if (!a.length) return null; const r = a.map(e => e.getBoundingClientRect()), l = Math.min(...r.map(x => x.left)), t = Math.min(...r.map(x => x.top)); return [l, t, Math.max(...r.map(x => x.right)) - l, Math.max(...r.map(x => x.bottom)) - t]; }, q); if (r) { const o = f === fr ? fb : await boxOf(f); return [r[0] + o.x - fb.x, r[1] + o.y - fb.y, r[2], r[3]]; } } return null; };
    const low = gf ? fb.height : Math.min(fb.height, await fr.evaluate(() => { let m = 0; for (const e of document.querySelectorAll('#stage button')) m = Math.max(m, e.getBoundingClientRect().bottom); return m + 16; }));
    let c = s.cut || [0, 0, fb.width, low]; if (s.part) { const q = await find(s.part), g = s.pad === undefined ? 8 : s.pad; if (!q) throw new Error(s.name + ': that part is not on the screen'); const x = Math.max(0, q[0] - g), y = Math.max(0, q[1] - g); c = [x, y, Math.min(fb.width, q[0] + q[2] + g) - x, Math.min(fb.height, q[1] + q[3] + g) - y]; }
    const marks = {}; for (const k in s.marks || {}) { const q = await find(s.marks[k]); if (!q) throw new Error(s.name + ': nothing on the screen for the label "' + k + '"'); marks[k] = q; }
    const file = path.join(DUMP || OUT, 'shot-' + s.name + '.png'); fs.mkdirSync(path.dirname(file), { recursive: true }); await p.screenshot({ path: file, clip: { x: fb.x + c[0], y: fb.y + c[1], width: c[2], height: c[3] } });
    execFileSync('magick', [file, '-resize', Math.min(Math.round(c[2] * 2), s.wide || 1640) + 'x', '-colors', '256', '-strip', 'PNG8:' + file]);
    const png = fs.readFileSync(file), W = png.readUInt32BE(16), H = png.readUInt32BE(20), k = W / c[2]; for (const q in marks) marks[q] = [marks[q][0] - c[0], marks[q][1] - c[1], marks[q][2], marks[q][3]].map(v => Math.round(v * k)); Object.assign(marks, s.px);
    got[s.name] = { name: s.name, kind: 'app', chunkId, selector: '#chunk-host iframe.see-frame', screen: scr, textSnippet: (gf ? await jobIn(gf) : '') || await jobIn(fr), cardText: (await words(fr)) + (gf ? ' ' + await words(gf) : ''), chunkHash: hashOf(chunkId), contentVersion, px: W + 'x' + H, by: 'opening-shots-game', marks };
    if (gf) { await gf.evaluate(() => { window.__still = 0; }); await unhide(gf); } if (s.size) { await view(...SIZE); await z(600); }
    console.log('  took', s.name, W + 'x' + H, Math.round(png.length / 1024) + 'K', '·', got[s.name].textSnippet.slice(0, 80));
  }
  /* look: called on every turn of the robot's play */
  let key = '', t0 = 0, n = 0, lastDump = 0, reps = 0; const shown = {};
  async function look(gf, fr, chunkId) {
    const scr = await fr.evaluate(() => st.scr), job = await jobIn(gf), vw = FAM === 'p' ? await gf.evaluate(() => { try { return typeof G.view === 'function' ? G.view() : String(S.scene); } catch (e) { return ''; } }) : ''; const k = scr + '|' + job.replace(/\d+/g, '#') + '|' + vw;
    if (k !== key) { key = k; t0 = Date.now(); reps = 0; shown[k] = (shown[k] || 0) + 1; } const sec = (Date.now() - t0) / 1000;
    if (DUMP && job && gf && !cutSeen[k]) { const c = await gf.evaluate(() => { const e = document.querySelector('#job'), b = e && e.parentElement; if (!e || !e.offsetWidth) return ''; const r = e.getBoundingClientRect(), q = b.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect(); return b !== document.body && q.height < 120 && (t.top < q.top - 2 || t.bottom > q.bottom + 2) ? Math.round(t.height) + ' high in a bar of ' + Math.round(q.height) : ''; }).catch(() => ''); if (c) { cutSeen[k] = 1; console.log('  JOB LINE CUT OFF (' + c + ')  ' + scr + ' | ' + job); } }
    if (DUMP && job && ((reps === 0 && sec > .35 && shown[k] < 3) || (reps > 0 && reps < 5 && Date.now() - lastDump > 4000 && shown[k] < 2))) {
      reps++; lastDump = Date.now(); n++; await hideHelp(gf); await gf.evaluate(() => { window.__still = 1; }); await z(60);
      const fb = await (await p.$('#chunk-host iframe.see-frame')).boundingBox(), f = DUMP + '/' + String(n).padStart(3, '0') + '-' + scr + (reps > 1 ? '-' + reps : ''); await p.screenshot({ path: f + '.jpg', type: 'jpeg', quality: 70, clip: fb });
      fs.writeFileSync(f + '.txt', k + '\n' + sec.toFixed(1) + 's\n' + await words(gf)); await gf.evaluate(() => { window.__still = 0; }); await unhide(gf);
    }
    for (const s of want) if (!got[s.name] && new RegExp(s.at, 'i').test(k) && sec >= (s.after || .3) && shown[k] >= (s.nth || 1)) { await shoot(s, fr, gf, scr, chunkId); t0 = Date.now() - sec * 1000; }
    return !DUMP && chunkId !== 'hour-first' && want.filter(s => new RegExp('^' + (s.in || s.at.replace(/^\^/, '').split('\\|')[0]) + '$').test(scr)).every(s => got[s.name]);
  }
  const play = async id => { if (FAM === 'p') return D.part(p, frameOf, { think: 120, until: (s, gf, fr) => look(gf, fr, id) }); if (FAM === 'w') return D.part(p, frameOf, { until: async (s, gf) => look(gf, await frameOf(), id) }); return D.part(p, await frameOf(), { until: (gf, fr) => look(gf, fr, id) }); };
  const PARTS = list('--parts') || P.parts; await fit();
  /* the Start part, then the warm-up questions */
  for (let k = 0; k < 4 && await chunkNow() === 'hour-first'; k++) { if (!await p.$('#chunk-host iframe.see-frame')) break; await play('hour-first').catch(e => { console.log('  start: ' + e.message.slice(0, 90)); if (!/Waiting|detached/.test(e.message)) throw e; }); await z(600); if (!DUMP && !(await p.$('#chunk-host iframe.see-frame'))) break; }
  for (let k = 0; k < 120 && await chunkNow() !== 'hour'; k++) { await p.evaluate(() => { const v = e => e.offsetParent !== null && !e.disabled, h = document.getElementById('chunk-host'), o = [...h.querySelectorAll('.q-opt')].find(e => v(e) && !/picked|chosen|right|wrong|correct|sel/.test(e.className)), g = [...h.querySelectorAll('button')].filter(v).find(x => /Warm up|Next|Continue|Check|Done|Go|Start|Finish|On to/i.test(x.textContent)); (g || o || { click() {} }).click(); }); await z(500); }
  if (await chunkNow() !== 'hour') throw new Error('never reached the hour'); await z(1500); await fit();
  for (const part of PARTS) {
    if (part === 'start') continue; const fr = await frameOf(); await fr.evaluate(([k, g]) => { if (g && App.go) { App.go(k); return; } st.scr = k; Shell.save(); Shell.render(); }, [part, FAM === 'g']); await z(1200);
    if (part === 'x-menu') { const f = await frameOf(); for (const s of want) if (!got[s.name] && /x-menu/.test(s.at)) await shoot(Object.assign({ size: [1366, 768] }, s), f, null, 'x-menu', 'hour'); if (DUMP) await p.screenshot({ path: DUMP + '/900-x-menu.jpg', type: 'jpeg', quality: 70 }); continue; }
    const r = await play('hour').catch(e => 'FAILED ' + e.message.slice(0, 200)); console.log('  ' + part + ' → ' + (typeof r === 'string' ? r : JSON.stringify(r).slice(0, 120)));
  }
  await b.close(); const miss = want.filter(s => !got[s.name]).map(s => s.name);
  if (!DUMP && Object.keys(got).length) { const m = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : { lesson: ID, shots: {} }; Object.assign(m.shots, got); fs.writeFileSync(MAN, JSON.stringify(m, null, 1)); }
  console.log('opening shots: ' + Object.keys(got).length + ' taken' + (miss.length ? ', FAILED, never reached ' + miss.join(', ') : '') + (DUMP ? ', ' + n + ' looked at' : '')); process.exit(miss.length && !DUMP ? 1 : 0);
})().catch(e => { console.log('opening shots: FAILED ' + e.stack.slice(0, 500)); process.exit(1); });
