#!/usr/bin/env node
/* G15 — slides that move (v26, 31 Dec 2026). He asked for the slide viewer to play the animations of the slideshow, not show stills.
 * PART 1, the files. COVERAGE is derived from the source decks (deck_sources.tsv) by tools/deck_motion.py: every slide on which
 *   something travels, leaves or comes in part way through a click must be in that deck's `moves` in lessons.js, and no other; its
 *   m/NN.json must hold exactly the times and paths in the PowerPoint; the m folder holds exactly the pictures the json files name;
 *   and every picture at rest (NN-k.webp, NN.webp) must be its own layers put together, so a movement ends on the picture.
 * PART 2, the page, as a pupil on the dev harness. For every moving slide and every click: something is part way there at half time,
 *   each layer is where the PowerPoint times and path put it (worked out here, not by the viewer), the stage covers the slide exactly,
 *   and the click ends on the right picture with the stage gone. Then: Next during a movement jumps to its end and stays on the slide;
 *   Show it again plays it again; fast clicking, Previous, All slides and leaving in the middle leave nothing behind; pictures that
 *   arrive late are waited for; pictures that never arrive fall back to the ordinary picture; "reduce motion" plays only when asked.
 * CONTROLS that must fail: the V25 page, a timeline with one time changed, a stray layer, a rest picture from another click.
 * Run: S1_REPO=… node gates/g15-slide-motion.js   G15_VIEW=WxH,WxH picks the sizes. Exit 0 = GREEN. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { spawn, execSync, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const DESIGN = process.env.S1U1_DESIGN || '/Users/damiengartland/Desktop/Claude Work/S1 Unit 1 Platform';
const REPO = process.env.S1_REPO || '/Users/damiengartland/Sites/s1-wt-platform';
const NPM = execSync('npm root -g').toString().trim(), puppeteer = require(path.join(NPM, 'puppeteer')), sharp = require(path.join(NPM, 'sharp'));
const S1L = require(path.join(ROOT, 'platform', 'lessons.js')), L = S1L.S;
const PORT0 = +(process.env.G15_PORT || 8840), OWNER = 'dgartland021@c2ken.net', P = 'pupil1@c2ken.net', CLS = '11a-dt';
const VIEWS = (process.env.G15_VIEW || '1280x800,1920x1080,1366x768,1024x768,390x844').split(',').map((v) => v.split('x').map(Number));
const SHOTS = process.env.G15_SHOTS || path.join(os.tmpdir(), 'g15-shots'); fs.mkdirSync(SHOTS, { recursive: true });
const V25 = process.env.G15_CONTROL || 'aba63569';
const log = [], res = { pass: 0, fail: 0 };
function check(name, good, detail) { good ? res.pass++ : res.fail++; log.push((good ? 'PASS ' : 'FAIL ') + name + (detail != null && !good ? ' · ' + String(detail).slice(0, 400) : '')); }
const pad = (i) => (i < 10 ? '0' : '') + i, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ONLY = process.env.G15_DECK || '', TAG = ONLY ? '-' + ONLY : ''; // G15_DECK=id checks one slide set, so the sets can run side by side (each with its own G15_PORT)
const decks = [].concat(...S1L.topics.map((t) => t.decks.map((d) => Object.assign({ topic: t.id }, d)))).filter((d) => !ONLY || d.id === ONLY);
if (!decks.length) { console.error('no slide set called ' + ONLY); process.exit(1); }
const DEMO = 'demo2', clsOf = (d) => (d.trial ? DEMO : CLS); // a set being tried out shows in the demo classes only
const src = {}; fs.readFileSync(process.env.S1U1_SOURCES || path.join(DESIGN, 'deck_sources.tsv'), 'utf8').split('\n').filter(Boolean).forEach((l) => { const [id, p] = l.split('\t'); src[id] = p; });
const py = (cmd, f) => JSON.parse(execFileSync('python3', [path.join(ROOT, 'tools', 'deck_motion.py'), cmd, f], { encoding: 'utf8', maxBuffer: 1 << 26 }));

// ---- the reference: where a layer stands, worked out from the PowerPoint numbers by adding up small steps of speed
function along(e, u) { const N = 2000, sp = (x) => (e.a && x < e.a ? x / e.a : e.b && x > 1 - e.b ? (1 - x) / e.b : 1); let tot = 0, got = 0;
  for (let i = 0; i < N; i++) { const x = (i + 0.5) / N; tot += sp(x); if (x < u) got += sp(x); } let left = got / tot, len = [], all = 0;
  for (let i = 1; i < e.pts.length; i++) { const d = Math.hypot((e.pts[i][0] - e.pts[i - 1][0]) * 1280, (e.pts[i][1] - e.pts[i - 1][1]) * 720); len.push(d); all += d; } left *= all;
  for (let i = 0; i < len.length; i++) { if (left <= len[i] || i === len.length - 1) { const z = len[i] ? left / len[i] : 1; return [0, 1].map((q) => e.pts[i][q] + (e.pts[i + 1][q] - e.pts[i][q]) * z); } left -= len[i]; } return e.pts[0]; }
function at(fx, click, ms) { let o = fx.length && fx[0].k === 'in' ? 0 : 1, x = 0, y = 0;
  for (const e of fx) { if (e.c > click || (e.c === click && ms < e.t)) continue; const u = e.c < click || !e.d ? 1 : Math.min(1, (ms - e.t) / e.d);
    if (e.k === 'move') [x, y] = along(e, u); else o = e.k === 'in' ? u : 1 - u; } return { o, x, y }; }

function sameTimeline(js, fx) { const have = {}; js.layers.forEach((l) => { have[l.i] = l.fx; }); return fx.every((f, i) => JSON.stringify(have[i] || []) === JSON.stringify(f)) && js.layers.every((l) => l.i < fx.length); }
function strays(dir, moves) { const want = new Set(); moves.forEach((n) => { want.add(pad(n) + '.json'); JSON.parse(fs.readFileSync(path.join(dir, pad(n) + '.json'), 'utf8')).layers.forEach((l) => want.add(pad(n) + '-' + l.i + '.webp')); });
  const have = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => !/^\./.test(f)) : []; return have.filter((f) => !want.has(f)).map((f) => 'stray ' + f).concat([...want].filter((f) => !have.includes(f)).map((f) => 'missing ' + f)); }
async function restDiff(dir, n, js, k, file, dx) { // pixels of the picture at rest after k clicks that are not its layers put together; a difference counts when it is two pixels each way (measured on the 40 Networks slides: 0 on every one when right, 5,227 at least when parts are two pixels out)
  const W = 1280, H = 720, parts = [];
  for (const l of js.layers.slice(1)) { const s = at(l.fx, k + 1, -1); if (!s.o) continue; const b = fs.readFileSync(path.join(dir, 'm', pad(n) + '-' + l.i + '.webp')), m = await sharp(b).metadata();
    let left = Math.round(l.box[0] / 100 * W) + Math.round(s.x * W), top = Math.round(l.box[1] / 100 * H) + Math.round(s.y * H); const cx = Math.max(0, -left), cy = Math.max(0, -top), w = Math.min(m.width - cx, W - left - cx), h = Math.min(m.height - cy, H - top - cy); if (w <= 0 || h <= 0) continue;
    parts.push({ input: await sharp(b).extract({ left: cx, top: cy, width: w, height: h }).png().toBuffer(), left: left + cx, top: top + cy }); }
  if (dx) parts.forEach((p) => { p.left += dx; });
  const a = await sharp(await sharp(path.join(dir, 'm', pad(n) + '-0.webp')).extend({ right: 8, background: '#000' }).composite(parts).png().toBuffer()).extract({ left: 0, top: 0, width: W, height: H }).removeAlpha().raw().toBuffer(), b = await sharp(file).removeAlpha().raw().toBuffer(); if (a.length !== b.length) return 1e9;
  // the picture format blurs COLOUR over two pixels at the edge of gold and red words, and keeps BRIGHTNESS sharp, so brightness is what is compared
  const lum = (p, q) => 0.299 * p[q] + 0.587 * p[q + 1] + 0.114 * p[q + 2], f = new Uint8Array(W * H); for (let i = 0; i < f.length; i++) f[i] = Math.abs(lum(a, i * 3) - lum(b, i * 3)) > 40 ? 1 : 0;
  let c = 0; for (let i = 0; i < f.length - W - 1; i++) if (f[i] && f[i + 1] && f[i + W] && f[i + W + 1]) c++; return c; }

// ---- the page
const MIME = { '.webp': 'image/webp', '.json': 'application/json', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
// one picture server on four ports, which differ in what they do with the layers: as they are, slow, crawl (past her four seconds), gone
const NET = { ok: PORT0 + 90, slow: PORT0 + 91, crawl: PORT0 + 92, gone: PORT0 + 93 };
const serve = (q, rs) => { const u = decodeURIComponent(new URL(q.url, 'http://x/').pathname), at = q.socket.localPort, slow = at === NET.slow ? 250 : at === NET.crawl ? 1500 : 0, gone = at === NET.gone, p = u, f = path.normalize(path.join(REPO, p)), layer = /\/m\//.test(p);
  if (!f.startsWith(REPO)) { rs.writeHead(403); return rs.end(); }
  const send = () => fs.readFile(f, (e, b) => { if (e || (gone && layer)) { rs.writeHead(404, { 'access-control-allow-origin': '*' }); return rs.end(); } rs.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'access-control-allow-origin': '*' }); rs.end(b); });
  slow && layer ? setTimeout(send, slow) : send(); };
const stats = Object.values(NET).map((p) => http.createServer(serve).listen(p));
async function harness(index, port) { const store = path.join(os.tmpdir(), 'g15-' + port + '-' + process.pid + '.json');
  const srv = spawn('node', [path.join(ROOT, 'tools', 'dev-server.js'), String(port)], { env: Object.assign({}, process.env, { S1U1_STORE: store, S1U1_INDEX: index }), stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((ok, no) => { srv.stdout.on('data', (d) => { if (/dev harness on/.test(d)) ok(); }); setTimeout(() => no(new Error('harness did not start')), 10000); });
  const post = async (p, body, user) => (await fetch('http://localhost:' + port + p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-dev-user': user }, body: JSON.stringify(body) })).json();
  await post('/api/apiStaff', { op: 'create', name: '11A DT' }, OWNER);
  await post('/api/apiStaff', { op: 'create', name: 'Demo2' }, OWNER);
  for (const c of [CLS, DEMO]) { for (const t of S1L.topics) await post('/api/apiStaff', { op: 'setTopic', cls: c, topic: t.id, open: true }, OWNER); await post('/api/apiName', { cls: c, name: 'Aoife' }, P); }
  return { srv, url: (net, d) => 'http://localhost:' + port + '/?class=' + clsOf(d) + '&as=' + encodeURIComponent(P) + '&actbase=' + encodeURIComponent('http://localhost:' + NET[net || 'ok'] + '/') }; }
async function open(br, H, d, vw, vh, o) { o = o || {}; const pg = await br.newPage(); pg.errs = []; pg.on('pageerror', (e) => pg.errs.push(e.message));
  await pg.setViewport({ width: vw, height: vh }); if (o.calm) await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pg.goto(H.url(o.net, d), { waitUntil: 'domcontentloaded' }); await pg.waitForSelector('[data-open="' + d.topic + '"]', { timeout: 15000 }); await pg.evaluate((t) => document.querySelector('[data-open="' + t + '"]').click(), d.topic);
  await pg.waitForSelector('[data-deck="' + d.id + '"]', { timeout: 10000 }); await pg.evaluate((t) => document.querySelector('[data-deck="' + t + '"]').click(), d.id); await pg.waitForSelector('#simg', { timeout: 10000 }); return pg; }
const jump = async (pg, n) => { await pg.evaluate((n) => { document.getElementById('sall').click(); document.querySelector('.sthumb[data-k="' + n + '"]').click(); }, n); };
// v29: a slide that plays by itself starts as it opens; All slides and back stops it, and then Next shows one part at a time
const hush = (pg) => pg.evaluate(() => { document.getElementById('sall').click(); document.getElementById('spback').click(); });
const click = (pg, id) => pg.evaluate((id) => document.getElementById(id).click(), id);
const still = (pg, ms) => pg.waitForFunction(() => { const s = document.getElementById('smove'), i = document.getElementById('simg'); return s && s.hidden && !s.children.length && i.complete && i.naturalWidth && !i.hidden && !document.getElementById('snext').classList.contains('busy'); }, { timeout: ms || 15000, polling: 40 }).then(() => true, () => false);
const LOOK = () => { const q = (id) => document.getElementById(id), s = q('smove'), im = q('simg'), r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }, drawn = (e) => { const b = r(e), f = Math.min(b[2] / 16, b[3] / 9); return [b[0] + (b[2] - f * 16) / 2, b[1] + (b[3] - f * 9) / 2, f * 16, f * 9]; }, a = q('sagain');
  return { on: !!s && !s.hidden, n: s ? s.children.length : 0, src: (im.getAttribute('src') || '').split('/').pop().split('?')[0], img: drawn(im), stage: s && !s.hidden ? r(s) : null, more: q('smore').textContent, again: !!a && !a.hidden, againText: a ? a.textContent : '', againOff: !!a && a.disabled, busy: q('snext').classList.contains('busy'), fail: !q('sfail').hidden,
    fit: ['sagain', 'sall', 'sfull', 'snext', 'sprev'].every((id) => { const e = q(id); return !e || e.hidden || (e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1); }), side: document.documentElement.scrollWidth > innerWidth + 1, count: q('scount').textContent }; };
const freeze = (pg, ms) => pg.evaluate((ms) => { const s = document.getElementById('smove'); s.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = ms; }); const b = s.getBoundingClientRect();
  return [...s.children].map((e) => { const r = e.getBoundingClientRect(); return { f: e.src.split('/').pop(), o: +getComputedStyle(e).opacity, x: (r.left - b.left) / b.width, y: (r.top - b.top) / b.height }; }); }, ms);
// one click, frozen at several moments and compared with PowerPoint's numbers. The stage's own timer is held off by a clock the page keeps.
async function walk(pg, d, n, js, k, sz, shot) { const bad = [], end = Math.max(...js.layers.map((l) => Math.max(0, ...l.fx.filter((e) => e.c === k).map((e) => e.t + e.d)))), nm = pad(n) + (k < js.clicks ? '-' + k : '') + '.webp';
  await pg.evaluate(() => { window.__st = window.setTimeout; window.setTimeout = function (f, ms) { if (ms > 0) { (window.__held = window.__held || []).push(f); return 0; } return window.__st(f, ms); }; document.getElementById('snext').click(); window.setTimeout = window.__st; });
  const v = await pg.evaluate(LOOK); if (!v.on || v.n !== js.layers.length) return { bad: ['the stage did not start: ' + JSON.stringify(v)], went: false };
  if (v.stage.some((q, i) => Math.abs(q - v.img[i]) > 1)) bad.push('the stage ' + v.stage + ' is not on the picture ' + v.img);
  let went = false, worst = 0;
  // and half way through every move of this click, as a short move can fall between the five moments
  const mids = js.layers.flatMap((l) => l.fx.filter((e) => e.c === k && e.k === 'move' && e.d).map((e) => (e.t + e.d / 2) / end)), us = [...new Set([0.02, 0.25, 0.5, 0.75, 1, ...mids])].sort((a, b) => a - b);
  for (const u of us) { const ms = end * u, got = await freeze(pg, ms); if (shot && u === 0.5) { const e = await pg.$('#slide'); await e.screenshot({ path: path.join(SHOTS, d.id + '-' + pad(n) + '-c' + k + '-' + sz + '.png') }); }
    js.layers.forEach((l, i) => { const w = at(l.fx, k, u === 1 ? 1e9 : ms), g = got[i], ex = l.box[0] / 100 + w.x, ey = l.box[1] / 100 + w.y, off = w.o || g.o ? Math.max(Math.abs(g.x - ex), Math.abs(g.y - ey) * 9 / 16) : 0; worst = Math.max(worst, off);
      if (off > 0.004) bad.push('layer ' + l.i + ' at ' + Math.round(ms) + ' ms is ' + (off * 1280).toFixed(1) + ' px out'); if (Math.abs(g.o - w.o) > 0.05) bad.push('layer ' + l.i + ' at ' + Math.round(ms) + ' ms shows ' + g.o.toFixed(2) + ' not ' + w.o.toFixed(2));
      if (u > 0.02 && u < 1 && w.o > 0 && l.fx.some((e) => e.c === k && e.k === 'move' && ms > e.t && ms < e.t + e.d)) went = true; }); }
  await pg.evaluate(() => { (window.__held || []).splice(0).forEach((f) => f()); }); if (!(await still(pg))) bad.push('the movement did not finish'); const a = await pg.evaluate(LOOK); if (a.src !== nm) bad.push('ended on ' + a.src + ' not ' + nm); if (a.side) bad.push('the page scrolls sideways'); if (!a.fit) bad.push('words do not fit a button');
  return { bad, went, worst, a }; }

(async () => {
  let all = 0; const TL = {};
  for (const d of decks) { const mv = d.moves || [], dir = path.join(REPO, 's1_platform', 'decks', d.id), map = py('map', src[d.id]), fx = py('json', src[d.id]);
    check(d.id + ': the moving slides in lessons.js are the moving slides in the PowerPoint (' + mv.length + ')', JSON.stringify(mv.map(String)) === JSON.stringify(Object.keys(map).sort((a, b) => a - b)), 'lessons ' + mv + ' · deck ' + Object.keys(map));
    if (!mv.length) { check(d.id + ': no layers folder, as nothing moves', !fs.existsSync(path.join(dir, 'm'))); continue; }
    check(d.id + ': the layers folder holds exactly what its slides use', !strays(path.join(dir, 'm'), mv).length, strays(path.join(dir, 'm'), mv).slice(0, 5));
    for (const n of mv) { all++; const js = JSON.parse(fs.readFileSync(path.join(dir, 'm', pad(n) + '.json'), 'utf8')); TL[d.id + n] = js; let w = 0;
      check(d.id + ' ' + n + ': times and paths are the PowerPoint\'s own', !!fx[n] && js.clicks === map[n] && js.clicks === (d.steps || {})[n] && sameTimeline(js, fx[n]));
      for (let k = 0; k <= js.clicks; k++) w = Math.max(w, await restDiff(dir, n, js, k, path.join(dir, pad(n) + (k < js.clicks ? '-' + k : '') + '.webp')));
      check(d.id + ' ' + n + ': every picture at rest is its layers put together', w < 20, w + ' pixels differ'); log.push('INFO ' + d.id + ' ' + n + ' most pixels different at rest: ' + w);
      if (all === 1) { const c = JSON.parse(JSON.stringify(js)), e = c.layers.find((l) => l.fx.length).fx[0]; e.t += 100; check('CONTROL a time 0.1 s out is caught', !sameTimeline(c, fx[n]));
        const x = await restDiff(dir, n, js, 0, path.join(dir, pad(n) + '.webp')); check('CONTROL a picture from another click is caught', x >= 20, x); const y = await restDiff(dir, n, js, js.clicks, path.join(dir, pad(n) + '.webp'), 2); check('CONTROL parts two pixels out of place are caught', y >= 20, y); log.push('INFO controls: another click ' + x + ', two pixels out ' + y);
        const t = fs.mkdtempSync(path.join(os.tmpdir(), 'g15m-')); fs.readdirSync(path.join(dir, 'm')).forEach((f) => fs.copyFileSync(path.join(dir, 'm', f), path.join(t, f))); fs.writeFileSync(path.join(t, pad(n) + '-99.webp'), 'x'); check('CONTROL a stray layer is caught', strays(t, mv).length === 1); } } }
  if (!all && process.env.G15_DECK) { console.log('g15: no slide of ' + process.env.G15_DECK + ' moves, so there is nothing to play: ' + (res.fail ? 'RED' : 'GREEN')); process.exit(res.fail ? 1 : 0); }
  check('at least one slide moves, so the page is really tested', all > 0);
  const br = await puppeteer.launch({ headless: 'shell' }), H = await harness(path.join(ROOT, 'server', 'Index.html'), PORT0), moving = decks.filter((d) => (d.moves || []).length);
  try {
    await Promise.all(VIEWS.map(async ([vw, vh]) => { const sz = vw + 'x' + vh; for (const d of moving) { const pg = await open(br, H, d, vw, vh); if (vw === 1366 || vw === 1920) await click(pg, 'sfull'); await wait(300);
      for (const n of d.moves) { const js = TL[d.id + n]; await jump(pg, n); if ((d.plays || []).includes(n)) await hush(pg); await pg.waitForNetworkIdle({ idleTime: 200, timeout: 15000 }).catch(() => {}); await wait(150); const bad = []; let went = false, worst = 0;
        for (let k = 1; k <= js.clicks; k++) { const r = await walk(pg, d, n, js, k, sz, vw === 1280 || vw === 390); bad.push(...r.bad.map((b) => 'click ' + k + ': ' + b)); went = went || r.went; worst = Math.max(worst, r.worst || 0); }
        check(d.id + ' ' + n + ' at ' + sz + ': every click plays as in PowerPoint and ends on its picture', !bad.length && went === js.layers.some((l) => l.fx.some((e) => e.k === 'move')), bad.slice(0, 4).join(' | ') + ' went=' + went); if (vw === 1280) log.push('INFO ' + d.id + ' ' + n + ' furthest any part was from PowerPoint: ' + (worst * 1280).toFixed(2) + ' px of 1280'); }
      check('no page errors at ' + sz + ' (' + d.id + ')', !pg.errs.length, pg.errs.join(' | ')); await pg.close(); } }));
    // ---- what she can do in the middle, in real time
    if (moving[0].plays) { log.push('INFO ' + ONLY + ': what she can do in the middle of slides that play by themselves is g16'); } else {
    const d = moving[0], goes = (n, k) => TL[d.id + n].layers.some((l) => l.fx.some((e) => e.c === k && e.k === 'move')), n = d.moves.find((x) => [1, 2, 3, 4, 5].some((k) => goes(x, k))), js = TL[d.id + n], k1 = [1, 2, 3, 4, 5].find((k) => goes(n, k)), pic = (k) => pad(n) + (k < js.clicks ? '-' + k : '') + '.webp';
    const to = async (pg) => { await jump(pg, n); await pg.waitForNetworkIdle({ idleTime: 200, timeout: 15000 }).catch(() => {}); await wait(150); for (let k = 1; k < k1; k++) { await click(pg, 'snext'); await still(pg); } };
    await Promise.all([
      // on a phone the line under the slide needs two lines while it moves: the buttons below must not jump when it changes
      (async () => { for (const w of [390, 360, 320]) { const pg = await open(br, H, d, w, 844); const nextAt = () => pg.evaluate(() => { const r = document.getElementById('snext').getBoundingClientRect(); return Math.round(r.top + scrollY); });
        const jumps = async () => { await to(pg); const p0 = await nextAt(); await click(pg, 'snext'); await wait(300); const v = await pg.evaluate(LOOK), p1 = await nextAt(); await still(pg); const p2 = await nextAt(); return { on: v.on, at: [p0, p1, p2], moved: Math.max(p0, p1, p2) - Math.min(p0, p1, p2) }; };
        const a = await jumps(); check('at ' + w + ' wide Next stays where it is before, during and after a movement', a.on && a.moved <= 1, JSON.stringify(a));
        if (w === 390) { await pg.addStyleTag({ content: '.smore{min-height:1.45em!important}' }); const c = await jumps(); check('CONTROL with room for one line only, the jump is caught', c.moved > 1, JSON.stringify(c)); }
        await pg.close(); } })(),
      (async () => { const pg = await open(br, H, d, 1280, 800); await to(pg); await click(pg, 'snext'); await wait(500); const a = await pg.evaluate(LOOK); check('while it moves she is told Next jumps to the end', a.on && a.more === L.slideWatch, JSON.stringify(a));
        await click(pg, 'snext'); const ok = await still(pg, 1500), b = await pg.evaluate(LOOK); check('Next in the middle jumps to the end of that part and stays on the slide', ok && b.src === pic(k1), JSON.stringify(b));
        check('"' + L.slideAgain + '" is then there to press and its words fit', b.again && !b.againOff && b.againText === L.slideAgain && b.fit, JSON.stringify(b));
        await click(pg, 'sagain'); await wait(400); const c = await pg.evaluate(LOOK); const e = await still(pg), f = await pg.evaluate(LOOK); check('"' + L.slideAgain + '" plays the same part again and ends on the same picture', c.on && c.againOff && e && f.src === pic(k1), JSON.stringify([c, f]));
        const seen = () => pg.evaluate(() => document.getElementById('sagain').getClientRects().length > 0), p0 = await seen(); await click(pg, 'sall'); await wait(200); const p1 = await seen(); await click(pg, 'spback'); await wait(200); const p2 = await seen(); check('"' + L.slideAgain + '" goes away while All slides is open and comes back after', p0 && !p1 && p2, JSON.stringify([p0, p1, p2]));
        await pg.addStyleTag({ content: '.slides.picking .sleft{display:flex!important}' }); await click(pg, 'sall'); await wait(200); check('CONTROL "' + L.slideAgain + '" left over the grid is caught', await seen()); await click(pg, 'spback'); await wait(200);
        await click(pg, 'snext'); await wait(150); await click(pg, 'sprev'); const g = await still(pg, 2000), g2 = await pg.evaluate(LOOK); check('Previous in the middle goes back one click', g && g2.src === pic(k1), JSON.stringify(g2));
        await click(pg, 'snext'); await wait(150); await click(pg, 'sall'); await wait(300); const st = await pg.evaluate(LOOK); await click(pg, 'spback'); await wait(100); const s2 = await still(pg, 2000); check('All slides in the middle finishes the movement', !st.on && s2, JSON.stringify(st));
        await jump(pg, n); await wait(200); await pg.evaluate((c) => { for (let q = 0; q < c * 2; q++) document.getElementById('snext').click(); }, js.clicks); const z = await still(pg), z2 = await pg.evaluate(LOOK); check('pressing Next again and again quickly leaves a whole slide', z && !z2.fail, JSON.stringify(z2));
        await to(pg); await click(pg, 'snext'); await wait(200); await pg.keyboard.press('End'); await wait(300); const y = await pg.evaluate(LOOK); check('leaving in the middle leaves nothing behind', !y.on && y.n === 0, JSON.stringify(y));
        await to(pg); const t0 = Date.now(); await click(pg, 'snext'); await still(pg, 30000); const took = Date.now() - t0, due = Math.max(...js.layers.map((l) => Math.max(0, ...l.fx.filter((e) => e.c === k1).map((e) => e.t + e.d)))); check('in real time the movement takes as long as in PowerPoint', took > due && took < due + 900, took + ' ms, PowerPoint ' + due);
        check('no page errors in the middle', !pg.errs.length, pg.errs.join(' | ')); await pg.close(); })(),
      (async () => { const pg = await open(br, H, d, 1280, 800, { calm: true }); await to(pg); await click(pg, 'snext'); await wait(150); const a = await pg.evaluate(LOOK); check('with "reduce motion" on, Next shows the picture without movement', !a.on && a.src === pic(k1) && a.again && a.againText === L.slideMoving, JSON.stringify(a));
        await click(pg, 'sagain'); await wait(200); const b = await pg.evaluate(LOOK), c = await still(pg); check('with "reduce motion" on, "' + L.slideMoving + '" plays it', b.on && c, JSON.stringify(b)); await pg.close(); })(),
      (async () => { const pg = await open(br, H, d, 1280, 800, { net: 'gone' }); await jump(pg, n); await wait(500); const bad = []; for (let k = 1; k <= js.clicks; k++) { await click(pg, 'snext'); await wait(400); const a = await pg.evaluate(LOOK); if (a.on || a.src !== pic(k) || a.fail || a.again || a.busy) bad.push(JSON.stringify(a)); } check('if the moving parts never load, every click still shows its picture', !bad.length, bad[0]); await pg.close(); })(),
      (async () => { const pg = await open(br, H, d, 1280, 800, { net: 'slow' }); await jump(pg, n); await click(pg, 'snext'); await wait(150); const a = await pg.evaluate(LOOK); check('if the moving parts are late, Next shows it is waiting and the slide stays as it was', a.busy && !a.on && a.src === pic(0), JSON.stringify(a));
        const on = await pg.waitForFunction(() => !document.getElementById('smove').hidden, { timeout: 4000 }).then(() => true, () => false), b = await still(pg), c = await pg.evaluate(LOOK); check('and it then plays by itself', on && b && c.src === pic(1), JSON.stringify([on, c])); await pg.close(); })(),
      (async () => { const pg = await open(br, H, d, 1280, 800, { net: 'crawl' }); await jump(pg, n); await click(pg, 'snext'); await wait(4600); const a = await pg.evaluate(LOOK); check('if the moving parts take more than four seconds she gets the picture and can go on', !a.busy && !a.on && a.src === pic(1), JSON.stringify(a));
        const b = await pg.waitForFunction(() => !document.getElementById('sagain').hidden, { timeout: 15000 }).then(() => true, () => false); if (b) await click(pg, 'sagain'); await wait(200); const c = await pg.evaluate(LOOK); check('and "' + L.slideAgain + '" comes when they arrive, and plays', b === js.layers.some((l) => l.fx.some((e) => e.c === 1 && e.k === 'move')) || c.on, JSON.stringify([b, c])); await pg.close(); })(),
      (async () => { const f = path.join(os.tmpdir(), 'g15-v25-' + process.pid + '.html'); fs.writeFileSync(f, execSync('git -C "' + ROOT + '" show ' + V25 + ':s1-unit1/server/Index.html', { maxBuffer: 1 << 26 })); const C = await harness(f, PORT0 + 1); try { const pg = await open(br, C, d, 1280, 800); await jump(pg, n); await wait(300); await click(pg, 'snext'); await wait(200); const on = await pg.evaluate(() => { const s = document.getElementById('smove'); return !!s && !s.hidden; }); check('CONTROL the V25 page, which shows stills, is caught', !on); await pg.close(); } finally { C.srv.kill(); } })(),
    ]); }
  } catch (e) { check('the page could be driven to the end', false, e.stack); }
  finally { await br.close(); H.srv.kill(); stats.forEach((x) => x.close()); }
  log.push((res.fail ? 'RED' : 'GREEN') + ' · ' + res.pass + ' pass · ' + res.fail + ' fail · moving slides: ' + all);
  fs.writeFileSync(path.join(DESIGN, 'gates', 'g15-run' + TAG + '.log'), log.join('\n') + '\n'); console.log(log.filter((l) => !/^PASS/.test(l)).join('\n')); process.exit(res.fail ? 1 : 0);
})();
