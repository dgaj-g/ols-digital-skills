#!/usr/bin/env node
/* THE PICTURES ON GAME STUDIO'S (j1-05) OPENING AND STOP SLIDES.
   opening-shots.js drives the hour lessons, which are one screen each inside a frame. Lesson 5 is made of
   the platform's own cards (contracts, studio desk, Press Night, Drive check), so it needs this one.
   A robot pupil walks the built lesson. Each picture is cut from the real screen, and the places the slide's
   labels point at (`marks`) are measured on that screen, never typed in by hand.
     node opening-shots-studio.js [--base http://localhost:8461] [--only contracts,desk] */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const T = require('../slides-deck/capture-teacher-layer.js'), WALK = require('./lib/walk-moves.js');
const LESSON = 'j1-05', DIR = path.join(__dirname, '../../platform/assets/img/deck', LESSON), MAN = path.join(DIR, 'shots-manifest.json');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; }, ONLY = arg('--only', '');
const click = s => ['click', s], type = (s, t) => ['type', s, t];
/* `cut` keeps only the top left of a tall part ([wide, high]); `lift` takes in a little more above it.
   `at` is a selector that must be on the screen, `not` one that must not be; `part` is what is cut out */
const SHOTS = [
  { name: 'contracts', chunk: 'sign', at: '.std-contracts .std-open-chip', not: '.std-signed-chip', part: ['.std-contract', '.std-contract ~ .std-contract ~ .std-contract'],
    marks: { catch: '.std-contract', maze: '.std-contract ~ .std-contract', quiz: '.std-contract ~ .std-contract ~ .std-contract' } },
  { name: 'contract', chunk: 'sign', at: '.std-contracts .std-open-chip', not: '.std-signed-chip', before: [click('.std-contract')], after: [click('.std-back')],
    part: ['.std-sig-label', '.std-sig-input', '.std-sign'], marks: { name: '.std-sig-input', sign: '.std-sign' } },
  { name: 'kit', chunk: 'build', at: '.std-qa-row.locked', part: '.std-tool', cut: [442, 262] },
  { name: 'blueprint', chunk: 'build', at: '.std-qa-row.locked', part: '.std-tool ~ .std-tool', cut: [442, 262] },
  { name: 'qa', chunk: 'build', at: '.std-qa-row:not(.locked)', not: '.std-qa-row.pass', part: '.std-qadesk', cut: [442, 262] },
  { name: 'test', chunk: 'build', at: '.std-qa-row:not(.locked)', not: '.std-qa-row.pass', before: [['open', '.std-qa-row .std-qa-head']], part: '.std-qa-row', cut: [760, 400],
    marks: { what: '.std-qa-body', run: '.std-qa-run' }, px: { what: [12, 128, 1508, 185] } },
  { name: 'press', chunk: 'press', at: '.gal-marquee-card.clickable', part: ['.gal-marquee-head', '.gal-marquee-grid'], crowd: true, cutTo: 'game', marks: { studio: '.gal-marquee-grid .gal-marquee-card .gal-mq-studio', game: '.gal-marquee-card.clickable ~ .gal-marquee-card.clickable' } },
  { name: 'review', chunk: 'press', at: '.gal-marquee-card.clickable', before: [click('.gal-marquee-card.clickable')], after: [click('.gal-desk .std-back')], crowd: true, cut: [1e4, 227],
    part: ['.gal-desk .gal-stem-input', '.gal-desk .gal-stem-input[data-stem=wonder]', '.gal-desk .gal-file-btn'], lift: 26, marks: { like: '.gal-stem-input[data-stem=like]', wonder: '.gal-stem-input[data-stem=wonder]', file: '.gal-file-btn' },
    px: { like: [12, 64, 1120, 96], wonder: [12, 221, 1120, 96], file: [12, 337, 476, 107] } }
];
/* the film's own snack machine, cut above its caption. Places are measured on the 1280x720 frame. */
const FILM = { name: 'open-snack', src: 'assets/video/l5/l5-half1.mp4', t: 244, crop: [0, 70, 1280, 515], marks: { question: [660, 150, 280, 75], yes: [610, 250, 370, 75], no: [610, 465, 370, 75], machine: [85, 95, 310, 480] } };
function filmFrame() {
  const src = path.join(__dirname, '../../platform', FILM.src), out = path.join(DIR, 'shot-' + FILM.name + '.png'), [x, y, w, h] = FILM.crop, marks = {};
  for (const k in FILM.marks) { const m = FILM.marks[k]; marks[k] = [m[0] - x, m[1] - y, m[2], m[3]]; }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(FILM.t), '-i', src, '-frames:v', '1', '-vf', 'crop=' + [w, h, x, y].join(':'), out]);
  return { name: FILM.name, kind: 'film-frame', src: FILM.src, tSeconds: FILM.t, filmHash: require('crypto').createHash('md5').update(fs.readFileSync(src)).digest('hex').slice(0, 12), crop: FILM.crop, ring: null, inset: null,
    says: 'the snack machine from the film, with the question and the two parts of the if/else block', contentVersion: T.CONTENT_VERSION, px: w + 'x' + h, by: 'opening-shots', marks };
}
const want = SHOTS.filter(s => !ONLY || ONLY.split(',').includes(s.name)), got = {};
(async () => {
  const lj = T.lessonJson(LESSON), b = await T.chromium.launch({ headless: true });
  const ctx = await b.newContext({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 });
  const page = await T.pupil(ctx, 'anya', LESSON, true);
  if (want.some(s => s.crowd)) for (const who of ['sean', 'cara', 'erin']) await T.stagePressNight(ctx, page, LESSON, who);
  const act = q => page.evaluate(q => {
    const e = [...document.querySelectorAll('.chunk-host ' + q[1].replace(/^\.chunk-host /, ''))].find(x => x.offsetParent !== null); if (!e) throw new Error('nothing to ' + q[0] + ': ' + q[1]);
    if (q[0] === 'click') e.click(); if (q[0] === 'open' && !e.closest('.open')) e.click();
    if (q[0] === 'type') { e.value = q[2]; e.dispatchEvent(new Event('input', { bubbles: true })); }
  }, q);
  const on = s => page.evaluate(s => {
    const k = window.App && App.state && App.state.chunks[App.state.chunkIdx]; if (!k || k.id !== s.chunk) return false;
    const see = q => [...document.querySelectorAll(q)].some(e => e.offsetParent !== null); return see(s.at) && !(s.not && see(s.not));
  }, { chunk: s.chunk, at: s.at, not: s.not });
  async function shoot(s) {
    for (const q of s.before || []) { await act(q); await T.sleep(500); }
    await page.evaluate(() => { window.scrollTo(0, 0); document.activeElement && document.activeElement.blur(); document.querySelectorAll('.toast').forEach(t => t.remove()); }); await T.sleep(700);
    const m = await page.evaluate(s => {
      const host = document.querySelector('.chunk-host'), list = v => Array.isArray(v) ? v : [v];
      const box = (v, from) => { const r = list(v).map(q => { const e = [...from.querySelectorAll(q)].find(x => x.offsetParent !== null) || [...document.querySelectorAll(q)].find(x => x.offsetParent !== null); if (!e) throw new Error('no such place: ' + q); return e.getBoundingClientRect(); });
        const x = Math.min(...r.map(a => a.left)), y = Math.min(...r.map(a => a.top)); return [x, y + scrollY, Math.max(...r.map(a => a.right)) - x, Math.max(...r.map(a => a.bottom)) - y]; };
      const first = list(s.part).map(q => document.querySelector(q.startsWith('.chunk-host') ? q : '.chunk-host ' + q)); if (first.some(e => !e)) throw new Error('no such part: ' + s.part);
      const marks = {}; for (const k in s.marks || {}) marks[k] = box(s.marks[k], first[0]);
      return { clip: box(s.part, host), marks, lines: first.map(e => e.innerText).join('\n').split('\n').map(t => t.replace(/\s+/g, ' ').trim()).filter(Boolean) };
    }, { part: s.part, marks: s.marks });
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
  for (let turn = 0; turn < 700 && want.some(s => !got[s.name]); turn++) {
    const ready = []; for (const s of want) if (!got[s.name] && await on(s)) ready.push(s);
    if (ready.length) { await shoot(ready[0]); continue; }
    const st = await page.evaluate(WALK.detectKind), mv = WALK.MOVES[st.kind];
    try { if (mv) await page.evaluate(mv); else if (WALK.ACTIONS[st.kind]) await WALK.ACTIONS[st.kind](page); } catch (e) { /* the screen changed under the move; look again */ }
    await T.sleep(WALK.SETTLE[st.kind] || 700);
  }
  await b.close();
  const m = JSON.parse(fs.readFileSync(MAN, 'utf8')); for (const k in got) m.shots['open-' + k] = got[k]; if (!ONLY || ONLY.split(',').includes('snack')) m.shots[FILM.name] = filmFrame(); fs.writeFileSync(MAN, JSON.stringify(m, null, 1));
  const miss = want.filter(s => !got[s.name]).map(s => s.name); console.log('studio shots: ' + Object.keys(got).length + ' taken' + (miss.length ? ', NEVER REACHED ' + miss.join(', ') : '')); process.exit(miss.length ? 1 : 0);
})().catch(e => { console.log('studio shots: FAILED ' + e.message); process.exit(1); });
