/* Help picture gate: opens "Stuck? Show me" and Pause WHILE each clock game runs in real time, and checks the picture is still there.
   Opening help draws the screen again with the clock stopped: before 23 Dec 2026 that left an empty box under "The dashed line is its copy".
   node ks3-dt/tools/hour-kit/booth/help-picture.js        CONTROL: the same run with the still() draw taken out must fail in every game that relied on it (x-samp and x-lr always drew their own picture, so they are not in the control). x-mix draws through its own place(0): the control takes that line out too.
   x-lr-gap opens help in the short gap before a sound starts: the strips must already show the waves the help talks about.
   hook-result opens help before the reveal has drawn the dashed copy: the finished picture must show, because step 1 names the dashed line. */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs');
const DIR = path.resolve(__dirname, '..', '..', '..', 'platform', 'assets', 'booth'), wait = ms => new Promise(r => setTimeout(r, ms));
const GAMES = [['hook', 'new', '#cv', /^draw/], ['hook-result', 'new', '#cv', /^res/], ['lev', 'new-at_lev', '#cv', /^play/], ['x-lev', 'new-xmenu', '#cv', /^play/], ['x-samp', 'new-xmenu', '#smc', /^play/], ['x-lr', 'new-xmenu', '#lrc', /^p\d/], ['bluff', 'new-at_bluff', '#clk', /^(open|bid)/], ['x-mix', 'new-xmenu', '#clk', /^p/], ['x-lr-gap', 'new-xmenu', '#lrc', /^p\d/]];
async function one(b, [name, flag, sel, on], broken) {
  const p = await b.newPage(), bad = []; await p.setViewport({ width: 1366, height: 520 }); p.on('pageerror', e => bad.push('page error ' + e));
  if (broken) { await p.setRequestInterception(true); p.on('request', q => { if (!/hour\/lesson\.js/.test(q.url())) return q.continue(); const s = fs.readFileSync(path.join(DIR, 'hour', 'lesson.js'), 'utf8'), t = s.replace("if (!Shell.live() && RT.step) RT.step(0);", '').replace('G.t >= 0 || !Shell.live(), cc', 'G.t >= 0, cc').replace("if (ph === 'play') place(0);", ''); if (t === s) bad.push('CONTROL NOT APPLIED'); q.respond({ contentType: 'text/javascript', body: t }); }); }
  await p.goto('file://' + path.join(DIR, 'hour.html') + '?f=' + flag + '#' + encodeURIComponent(JSON.stringify({ who: 'hp' }))); await wait(700);
  const state = () => p.evaluate(() => String(App.info().state)), tap = s => p.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, s);
  if (await p.evaluate(() => !document.getElementById('veil').hidden)) await tap('#veilBtn');
  if (/^x-/.test(name)) { await tap('#stage .tile.sb-t-' + name.split('-')[1]); await wait(300); }
  await tap('#stage [data-act="start"]');
  const t0 = Date.now(); let k = 0; while (!on.test(await state()) && Date.now() - t0 < 12000) { const e = await p.$('#stage canvas'), q = e && await e.boundingBox(); if (q) await p.mouse.move(q.x + 200, q.y + (k++ % 2 ? 10 : q.height - 10)); await wait(60); }
  if (!on.test(await state())) bad.push('never reached the game: ' + await state());
  const gap = name === 'x-lr-gap'; await wait(gap ? 60 : name === 'hook-result' ? 300 : 1300);
  const see = () => p.evaluate(sel => { const c = document.querySelector(sel); if (!c) return -1; if (c.tagName !== 'CANVAS') return Math.round(parseFloat(c.style.width) * 10) / 10; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }, sel);
  const out = [];
  for (const [what, open, shut] of [['help', '#helpBtn', '#helpClose'], ['pause', '#pauseBtn', '#veilBtn']].slice(0, gap ? 1 : 2)) {
    const a = await see(); await tap(open); await wait(250); const s1 = await see(); await wait(600); const s2 = await see(); await tap(shut); await wait(name === 'hook-result' ? 1900 : 350); const c = await see();
    out.push(what + ' ' + a + ' > ' + s1 + ' > ' + s2 + ' > ' + c);
    if (gap) { if (!(s1 > a * 1.15)) bad.push(what + ': the waves went: help opened before the sound shows flat strips (' + a + ' to ' + s1 + ')'); } else if (sel === '#clk') { if (!(Math.abs(a - s1) <= 4)) bad.push(what + ': the time bar jumped from ' + a + ' to ' + s1); } else if (!(s1 > a * 0.5)) bad.push(what + ': the picture went (' + a + ' to ' + s1 + ')');
    if (name === 'hook-result' && Math.abs(s1 - c) > 200) bad.push(what + ': the picture went: help opened before the dashed copy was drawn (' + s1 + ', finished ' + c + ')');
    if (s1 !== s2) bad.push(what + ': the picture moved while stopped');
  }
  await p.close(); return { name, bad, out };
}
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: ['--autoplay-policy=no-user-gesture-required'] }); let fail = 0;
  for (const broken of [false, true]) for (const r of await Promise.all(GAMES.filter(g => !broken || !/^x-(samp|lr)$/.test(g[0])).map(g => one(b, g, broken)))) {
    const caught = r.bad.some(x => /went|jumped/.test(x)) && !r.bad.some(x => /NOT APPLIED|never reached|page error/.test(x)), ok = broken ? caught : !r.bad.length; if (!ok) fail++;
    console.log((ok ? 'PASS ' : 'FAIL ') + (broken ? 'control ' : '') + r.name + ' · ' + r.out.join(' · ') + (r.bad.length ? ' · ' + r.bad.join(' · ') : ''));
  }
  await b.close(); console.log(fail ? 'HELP PICTURE GATE FAILS: ' + fail : 'HELP PICTURE GATE PASSES'); process.exit(fail ? 1 : 0);
})();
