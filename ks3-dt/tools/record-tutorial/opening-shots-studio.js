#!/usr/bin/env node
/* PICTURES FOR THE OPENING AND STOP SLIDES OF LESSONS MADE OF THE PLATFORM'S OWN CARDS.
   opening-shots.js drives the hour lessons, which are one screen each inside a frame. The older lessons are
   cards (contracts, drag boards, Python builds, film players), so they need this one. What to photograph is in
   opening-shots/<lesson>.js. A robot pupil walks the built lesson. Each picture is cut from the real screen, and the
   places the slide's labels point at (`marks`) are measured on that screen, never typed in by hand.
     node opening-shots-studio.js <lesson> [--base http://localhost:8461] [--only contracts,desk] [--dump <folder>]
   --dump keeps every different screen it meets, with its words, and writes nothing in the repo: use it to plan. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const T = require('../slides-deck/capture-teacher-layer.js'), WALK = require('./lib/walk-moves.js');
const LESSON = process.argv[2], DIR = path.join(__dirname, '../../platform/assets/img/deck', LESSON), MAN = path.join(DIR, 'shots-manifest.json');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; }, ONLY = arg('--only', ''), DUMP = arg('--dump', '');
/* `cut` keeps only the top left of a tall part ([wide, high]); `lift` takes in a little more above it.
   `at` is a selector that must be on the screen, `not` one that must not be; `says` is words that must be in the part;
   `part` is what is cut out; `before` and `after` are [do, selector, words] with do = click, open, type or wait */
const CFG = fs.existsSync(path.join(__dirname, 'opening-shots', LESSON + '.js')) ? require('./opening-shots/' + LESSON + '.js') : { shots: [] }, SHOTS = CFG.shots, FILMS = CFG.film || [];
function filmFrame(FILM) {
  const src = path.join(__dirname, '../../platform', FILM.src), out = path.join(DIR, 'shot-' + FILM.name + '.png'), [x, y, w, h] = FILM.crop, marks = {};
  for (const k in FILM.marks || {}) { const m = FILM.marks[k]; marks[k] = [m[0] - x, m[1] - y, m[2], m[3]]; }
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...(FILM.t ? ['-ss', String(FILM.t)] : []), '-i', src,   /* t: 0 = a still photograph */
    '-frames:v', '1', '-vf', 'crop=' + [w, h, x, y].join(':'), out]);
  return { name: FILM.name, kind: 'film-frame', src: FILM.src, tSeconds: FILM.t, filmHash: require('crypto').createHash('md5').update(fs.readFileSync(src)).digest('hex').slice(0, 12), crop: FILM.crop, ring: null, inset: null,
    says: FILM.says || 'a moment from the film', contentVersion: T.CONTENT_VERSION, px: w + 'x' + h, by: 'opening-shots', marks };
}
const want = SHOTS.filter(s => !ONLY || ONLY.split(',').includes(s.name)), got = {};
(async () => {
  const lj = T.lessonJson(LESSON), b = await T.chromium.launch({ headless: true });
  const ctx = await b.newContext({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 });
  const page = await T.pupil(ctx, 'anya', LESSON, true);
  if (want.some(s => s.crowd)) for (const who of CFG.crowd) await T.stagePressNight(ctx, page, LESSON, who);
  const act = q => page.evaluate(q => {
    const e = [...document.querySelectorAll('.chunk-host ' + q[1].replace(/^\.chunk-host /, ''))].find(x => x.offsetParent !== null && (q[0] !== 'click' || !q[2] || x.innerText.trim() === q[2])); if (!e) throw new Error('nothing to ' + q[0] + ': ' + q.slice(1).join(' '));
    if (q[0] === 'click') e.click(); if (q[0] === 'open' && !e.closest('.open')) e.click();
    if (q[0] === 'wait') return;
    if (q[0] === 'type') { e.value = q[2]; e.dispatchEvent(new Event('input', { bubbles: true })); }
  }, q);
  const on = s => page.evaluate(s => {
    const k = window.App && App.state && App.state.chunks[App.state.chunkIdx]; if (!k || k.id !== s.chunk) return false;
    const see = q => [...document.querySelectorAll(q)].some(e => e.offsetParent !== null); return see(s.at) && !(s.not && see(s.not)) && !(s.says && !new RegExp(s.says, 'i').test((document.querySelector('.chunk-host') || {}).innerText || ''));
  }, { chunk: s.chunk, at: s.at, not: s.not, says: s.says });
  async function shoot(s) {
    for (const q of s.before || []) { if (q[0] === 'wait') { await T.sleep(q[1]); continue; } await act(q); await T.sleep(500); }
    await page.evaluate(() => { window.scrollTo(0, 0); document.activeElement && document.activeElement.blur(); document.querySelectorAll('.toast').forEach(t => t.remove()); }); await T.sleep(700);
    const m = await page.evaluate(s => {
      const host = document.querySelector('.chunk-host'), list = v => Array.isArray(v) ? v : [v];
      const box = (v, from) => { const r = list(v).map(q => { const e = [...from.querySelectorAll(q)].find(x => x.offsetParent !== null) || [...document.querySelectorAll(q)].find(x => x.offsetParent !== null); if (!e) throw new Error('no such place: ' + q); return e.getBoundingClientRect(); });
        const x = Math.min(...r.map(a => a.left)), y = Math.min(...r.map(a => a.top)); return [x, y + scrollY, Math.max(...r.map(a => a.right)) - x, Math.max(...r.map(a => a.bottom)) - y]; };
      const first = list(s.part).map(q => document.querySelector(q.startsWith('.chunk-host') ? q : '.chunk-host ' + q)); if (first.some(e => !e)) throw new Error('no such part: ' + s.part);
      const marks = {}; for (const k in s.marks || {}) marks[k] = box(s.marks[k], first[0]);
      const clip = box(s.part, host); if (s.top) { const u = box(s.top, document), x = Math.min(clip[0], u[0]), y = Math.min(clip[1], u[1]); clip[2] = Math.max(clip[0] + clip[2], u[0] + u[2]) - x; clip[3] = Math.max(clip[1] + clip[3], u[1] + u[3]) - y; clip[0] = x; clip[1] = y; }   /* top: take in the job line above */
      return { clip, marks, lines: first.map(e => e.innerText).join('\n').split('\n').map(t => t.replace(/\s+/g, ' ').trim()).filter(Boolean) };
    }, { part: s.part, marks: s.marks, top: s.top });
    const p = 6, up = p + (s.lift || 0), cut = s.cut || [1e4, 1e4], c = [Math.max(0, m.clip[0] - p), Math.max(0, m.clip[1] - up), Math.min(cut[0], m.clip[2] + 2 * p), Math.min(cut[1], m.clip[3] + p + up)], raw = path.join(require('os').tmpdir(), 'open-' + s.name + '-' + process.pid + '.png'), out = path.join(DIR, 'shot-open-' + s.name + '.png');
    if (s.cutTo) c[2] = Math.min(c[2], m.marks[s.cutTo][0] + m.marks[s.cutTo][2] + p - c[0]);   /* stop at the right-hand edge of this mark: staged quiz cards carry the wrong kind of game */
    await page.screenshot({ path: raw, fullPage: true, clip: { x: c[0], y: c[1], width: c[2], height: c[3] } });
    execFileSync('magick', [raw, '-resize', '1640x>', '-colors', '256', '-strip', 'PNG8:' + out]); fs.unlinkSync(raw);
    const png = fs.readFileSync(out), W = png.readUInt32BE(16), H = png.readUInt32BE(20), k = W / c[2], marks = {};
    for (const q in m.marks) marks[q] = [m.marks[q][0] - c[0], m.marks[q][1] - c[1], m.marks[q][2], m.marks[q][3]].map(v => Math.round(v * k)).map((v, i, a) => i === 2 ? Math.min(v, W - a[0]) : i === 3 ? Math.min(v, H - a[1]) : v);
    Object.assign(marks, s.px);   /* px: marks set by eye, in pixels of the finished picture */
    const long = m.lines.filter(l => l.length >= 20).sort((x, y) => y.length - x.length), name = 'open-' + s.name;
    got[s.name] = { name, kind: 'app', chunkId: s.chunk, selector: [].concat(s.part).join(', '), textSnippet: (long[0] || m.lines.join(' ')).slice(0, 200), contentAnchor: T.contentAnchor(lj, s.chunk, m.lines),
      cardText: m.lines.join(' ').slice(0, 1500), chunkHash: T.chunkHash(lj, s.chunk), contentVersion: T.CONTENT_VERSION, px: W + 'x' + H, by: 'opening-shots', marks };
    console.log('  took', s.name, W + 'x' + H, Math.round(png.length / 1024) + 'K');
    for (const q of s.after || []) { await act(q); await T.sleep(600); }
  }
  const seen = new Set(); let nd = 0;
  async function dump() {
    const d = await page.evaluate(() => { const k = App.state.chunks[App.state.chunkIdx], h = document.querySelector('.chunk-host'); return { id: k ? k.id : 'none', words: h ? h.innerText.replace(/[ \t]+/g, ' ') : '',
      parts: h ? [...new Set([...h.querySelectorAll('[class]')].filter(e => e.offsetParent !== null).map(e => '.' + String(e.className.baseVal || e.className).trim().split(/\s+/).join('.')))].slice(0, 90).join(' ') : '' }; });
    const key = d.id + '|' + d.words.replace(/\d+:\d\d/g, '').slice(0, 900); if (seen.has(key) || !d.words) return; seen.add(key);
    const f = path.join(DUMP, String(++nd).padStart(3, '0') + '-' + d.id); await page.screenshot({ path: f + '.png', fullPage: true }); fs.writeFileSync(f + '.txt', d.words + '\n\nPARTS ' + d.parts + '\n');
  }
  if (DUMP) fs.mkdirSync(DUMP, { recursive: true });
  for (let turn = 0; turn < 900 && (DUMP || want.some(s => !got[s.name])); turn++) {
    if (DUMP) { await dump(); if (await page.evaluate(() => !App.state || App.state.chunkIdx >= App.state.chunks.length - 1)) break; }
    const ready = []; for (const s of want) if (!got[s.name] && await on(s)) ready.push(s);
    if (ready.length) { await shoot(ready[0]); continue; }
    const st = await page.evaluate(WALK.detectKind), mv = WALK.MOVES[st.kind];
    if (process.env.SAY) console.log(turn, st.kind, await page.evaluate(() => (App.state.chunks[App.state.chunkIdx] || {}).id));
    try { if (mv) await page.evaluate(mv); else if (WALK.ACTIONS[st.kind]) await WALK.ACTIONS[st.kind](page); } catch (e) { /* the screen changed under the move; look again */ }
    await T.sleep(WALK.SETTLE[st.kind] || 700);
  }
  await b.close(); if (DUMP) { console.log('screens kept: ' + nd); process.exit(0); }
  const m = JSON.parse(fs.readFileSync(MAN, 'utf8')); for (const k in got) m.shots['open-' + k] = got[k]; for (const F of FILMS) if (!ONLY || ONLY.split(',').includes(F.name.replace('open-', ''))) m.shots[F.name] = filmFrame(F); fs.writeFileSync(MAN, JSON.stringify(m, null, 1));
  const miss = want.filter(s => !got[s.name]).map(s => s.name); console.log('studio shots: ' + Object.keys(got).length + ' taken' + (miss.length ? ', NEVER REACHED ' + miss.join(', ') : '')); process.exit(miss.length ? 1 : 0);
})().catch(e => { console.log('studio shots: FAILED ' + e.message); process.exit(1); });
