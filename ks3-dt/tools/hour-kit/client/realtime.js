/* Real-time check: plays a game WITHOUT the fast flag, with real clicks, real clocks and real waits, and times it.
   node ks3-dt/tools/hour-kit/client/realtime.js <game> [seconds] [mode]
     game = core (hook to the end of the core, timed screen by screen) | hook | lots | hold | pitch | week | x-<extra id>
     mode = (none) a pupil who always clicks the next right thing · slow = the same, three times slower · miss = wrong clicks first · idle = never clicks while a clock runs
   SHOTS=<folder under walks> = a picture at every new state (for the reader packets: real speed, not the perfect walker)
   PACE=ms between her clicks (default 900) · SIZE=1920x1080 = window size (default 1366x379) · PAUSE=1 = click Pause mid-game: the game must wait, then carry on */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs');
const PAGE = path.join(path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'client'), 'hour.html'), PICS = process.env.PICS || path.join(require('os').tmpdir(), 'j3l10-rt'); fs.mkdirSync(path.join(PICS, process.env.SHOTS || ''), { recursive: true });   /* pictures go outside the repo */
const game = process.argv[2] || 'hook', maxS = +(process.argv[3] || 240), mode = process.argv[4] || '';
const PACE = +(process.env.PACE || 900) * (mode === 'slow' ? 3 : 1), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ headless: 'shell' }), p = await b.newPage(), errs = [];
  const SZ = (process.env.SIZE || '1366x379').split('x'); await p.setViewport({ width: +SZ[0], height: +SZ[1] });
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  const x = /^x-/.test(game), core = game === 'core';
  await p.goto('file://' + PAGE + '?f=new' + (x ? '-xmenu' : core || game === 'hook' ? '' : '-at_' + game) + '#' + encodeURIComponent(JSON.stringify({ who: process.env.WHO || 'rt' })));
  await sleep(600);
  if (await p.evaluate(() => !document.getElementById('veil').hidden)) await p.click('#veilBtn');
  if (x) await p.click('#stage .tile[data-arg="' + game.slice(2) + '"]');
  if (process.env.LVL) await p.evaluate((g, n) => { App.st().x[g].lvl = n; Shell.render(); }, game.slice(2), +process.env.LVL);
  const info = () => p.evaluate(() => { var i = App.info(), c = document.getElementById('cf-clk') || document.getElementById('cf-tk'), h = document.getElementById('cf-hold'); return { scr: i.scr, state: String(i.state), clock: !!c || /^(play|bid)/.test(String(i.state)), hold: !!h, tall: document.documentElement.scrollHeight - innerHeight }; });
  const t0 = Date.now(), log = [], per = {}; let last = '', lastT = t0, lastScr = '', n = 0, out = 'TIMEOUT', paused = 0, tall = 0, ends = 0, gone = 0, tallAt = '';
  while (Date.now() - t0 < maxS * 1000) {
    const i = await info(), key = i.scr + ':' + i.state, now = Date.now();
    if (i.tall > tall) { tall = i.tall; tallAt = i.state; }
    if (key !== last) { log.push((core ? i.scr + '.' : '') + i.state + '@' + ((now - t0) / 1000).toFixed(1)); last = key;
      if (process.env.SHOTS) { await sleep(+(process.env.SHOTWAIT || 350)); await p.screenshot({ path: path.resolve(PICS, process.env.SHOTS, String(log.length).padStart(3, '0') + '-' + key.replace(/[^a-z0-9]+/gi, '_') + '.png') }); } }
    if (lastScr) per[lastScr] = (per[lastScr] || 0) + (now - lastT); lastT = now; lastScr = i.scr;
    if (core ? i.scr === 'out' : i.scr !== game) { out = core ? 'REACHED the end of the core' : 'LEFT to ' + i.scr; break; }
    if (!core && /^end/.test(i.state)) { ends++; if (x || mode || ends > 0) { out = 'ENDED ' + i.state; break; } }
    n++; if (errs.length) { out = 'PAGE ERROR'; break; }
    if (process.env.PAUSE && !paused && i.clock && n > 6) { paused = 1;
      await p.click('#pauseBtn'); await sleep(500); const s1 = await p.evaluate(() => JSON.stringify(App.st())); await sleep(3000); const s2 = await p.evaluate(() => JSON.stringify(App.st()));
      await p.click('#veilBtn'); await sleep(2500); const s3 = await p.evaluate(() => JSON.stringify(App.st()));
      console.log('PAUSE: game waited ' + (s1 === s2) + ' · game moved on after ' + (s3 !== s2)); if (s1 !== s2) errs.push('GAME MOVED WHILE PAUSED'); if (s3 === s2) errs.push('GAME DID NOT CARRY ON'); }
    if (i.hold || (mode === 'idle' && i.clock)) { await sleep(150); continue; }   /* a wait that ends by itself, or a pupil who does nothing */
    if (process.env.SHOTS && process.env.EVERY && i.clock && now - (per._s || 0) > +process.env.EVERY * 1000) { per._s = now; await p.screenshot({ path: path.resolve(PICS, process.env.SHOTS, 't' + String(Math.round((now - t0) / 1000)).padStart(3, '0') + '.png') }); }
    if (mode !== 'miss' && i.clock && await p.evaluate(() => !!window.CFBOT && document.getElementById('veil').hidden)) { await p.evaluate(() => window.CFBOT()); await sleep(+(process.env.BOT || (game === 'x-drop' ? 1500 : 80))); continue; }   /* games of aim and timing: the page's own steady player moves */
    let st = null;
    if (mode === 'miss') st = await p.evaluate(() => { var w = window.Lesson.wrong && window.Lesson.wrong(); return w && w.length ? w[0] : null; });
    if (!st) st = await p.evaluate(() => { var a = App.auto(); return a && a.length ? a[0] : null; });
    if (typeof st === 'string' && !/"tick"/.test(st)) { const ok = await p.evaluate(s => { var e = document.querySelector(s); return !!e && !e.disabled; }, st); if (ok) await p.click(st).catch(() => { gone++; }); }
    await sleep(PACE);
  }
  const secs = (Date.now() - t0) / 1000;
  console.log(game + (mode ? ' ' + mode : '') + ' at ' + SZ.join('x') + ' pace ' + PACE + ' ms: ' + out + ' after ' + secs.toFixed(0) + ' s · states ' + log.length + ' · most the page ran over ' + tall + ' px' + (tall ? ' (at ' + tallAt + ')' : '') + ' · notes gone before the click ' + gone + ' · errors ' + (errs.length ? errs.slice(0, 3).join(' | ') : 'none'));
  if (core) console.log('seconds a screen: ' + Object.keys(per).map(k => k + ' ' + Math.round(per[k] / 1000)).join(' · '));
  console.log('result: ' + await p.evaluate(g => { var s = App.st(), G = (s.x && s.x[g.replace(/^x-/, '')]) || {}; return JSON.stringify({ rush: s.rush, res: s.res, best: G.best, won: G.won, line: (document.querySelector('#stage .cf-end .say, #stage .say') || {}).textContent }); }, game));
  console.log(log.join(' ').slice(0, +(process.env.LOG || 700)));
  await p.screenshot({ path: path.resolve(PICS, 'rt-' + game + (mode ? '-' + mode : '') + (process.env.SIZE ? '-' + process.env.SIZE : '') + '.png') });
  await b.close();
})();
