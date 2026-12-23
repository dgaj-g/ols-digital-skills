/* Real-time check: plays each clock game WITHOUT the fast flag, with a real mouse and keyboard, and times it.
   node ks3-dt/tools/hour-kit/booth/realtime.js <game> [seconds]   game = hook | bluff | lev | stick | sq | live | x-rec | x-remix | x-samp | x-nums | x-lr | x-mix   (4th word: miss = a pupil who gets it wrong, mash = a key masher)
   SIZE=1920x1080 = window size (default 1366x379) · MUTE=1 = a PC with no sound device · PAUSE=1 = click Pause mid-game: the sound must stop, the game must wait, both come back */
const puppeteer = require('puppeteer'), path = require('path');
const SHOTS = process.env.SHOTS || path.join(require('os').tmpdir(), 'booth-rt'); require('fs').mkdirSync(SHOTS, { recursive: true });
const game = process.argv[2] || 'hook', maxS = +(process.argv[3] || 150);
const RT = { hook: /^draw/, lev: /^play/, stick: /^play/, live: /^play/, bluff: /^wait/, sq: /^p\d/, 'x-rec': /^on/, 'x-remix': /^free|^d\d/, 'x-samp': /^play/, 'x-nums': /^show|^turn/, 'x-lr': /^p\d/, 'x-mix': /^p/ };
(async () => {
  const b = await puppeteer.launch({ headless: 'shell', args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage(), errs = [];
  const SZ = (process.env.SIZE || '1366x379').split('x'); await p.setViewport({ width: +SZ[0], height: +SZ[1] });
  await p.evaluateOnNewDocument(() => { window.__snd = 0; ['AudioBufferSourceNode', 'OscillatorNode'].forEach(k => { var P = window[k] && window[k].prototype; if (!P) return; var a = P.start, z = P.stop; P.start = function () { window.__snd++; this.__on = 1; this.addEventListener('ended', () => { if (this.__on) { this.__on = 0; window.__snd--; } }); return a.apply(this, arguments); }; P.stop = function () { if (this.__on) { this.__on = 0; window.__snd--; } return z.apply(this, arguments); }; }); });   // counts the sounds really playing
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  const x = /^x-/.test(game);
  if (process.env.MUTE) await p.evaluateOnNewDocument(() => { try { Object.defineProperty(window, 'AudioContext', { value: undefined }); Object.defineProperty(window, 'webkitAudioContext', { value: undefined }); } catch (e) {} });   // a PC with no sound device
  await p.goto('file://' + path.resolve(__dirname, '..', '..', '..', 'platform', 'assets', 'booth', 'hour.html') + '?f=new' + (x ? '-xmenu' : game === 'hook' ? '' : '-at_' + game) + '#' + encodeURIComponent(JSON.stringify({ who: 'rt' })));
  await new Promise(r => setTimeout(r, 600));
  if (await p.evaluate(() => !document.getElementById('veil').hidden)) await p.click('#veilBtn');
  if (x) await p.click('#stage .tile.sb-t-' + game.slice(2));
  const info = () => p.evaluate(() => { var i = App.info(); return { scr: i.scr, state: String(i.state), nudge: i.nudge }; });
  const t0 = Date.now(), log = []; let last = '', n = 0, out = 'TIMEOUT';
  while (Date.now() - t0 < maxS * 1000) {
    const i = await info(), key = i.scr + ':' + i.state, s = ((Date.now() - t0) / 1000).toFixed(1);
    if (key !== last) { log.push(i.state + '@' + s); last = key; }
    if (i.scr !== game) { out = 'LEFT to ' + i.scr; break; }
    if (/^end|^saved/.test(i.state)) { out = 'ENDED ' + i.state; if (game === 'live') out += ' · listeners kept ' + await p.evaluate(() => App.st().li.n); break; }
    if (RT[game].test(i.state)) {
      n++;
      if (process.env.PAUSE && n === 25) { const z = () => p.evaluate(() => window.__snd), w = ms => new Promise(r => setTimeout(r, ms)); const a = await z(); await p.click('#pauseBtn'); await w(800); const b2 = await z(), s1 = await p.evaluate(() => JSON.stringify(App.st())); await w(2500); const s2 = await p.evaluate(() => JSON.stringify(App.st())); await p.click('#veilBtn'); await w(900); const c = await z(); await w(1500); const s3 = await p.evaluate(() => JSON.stringify(App.st()));
        console.log('PAUSE: sounds playing before ' + a + ' · while paused ' + b2 + ' (must be 0) · after carry on ' + c + ' · game waited ' + (s1 === s2) + ' · game moved on after ' + (s3 !== s2)); if (b2 !== 0) errs.push('SOUND STILL PLAYING WHILE PAUSED'); if (s1 !== s2) errs.push('GAME MOVED WHILE PAUSED'); }
      const box = await p.evaluate(() => { var c = document.querySelector('#stage canvas'); if (!c) return null; var r = c.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
      if (game === 'hook' && box) await p.mouse.move(box[0] + box[2] / 2, box[1] + (n % 2 ? 6 : box[3] - 6), { steps: 2 });
      else if (game === 'lev' && box) { const y = await p.evaluate((H, miss) => { var G = App.st().lv, E = BoothEngine, L = E.levels(G.bits), want = E.nearest(E.waveV(G.base + G.k), L); if (miss) want = (want + 2) % L; var Z = +document.getElementById('stage').style.zoom || 1; H = H / Z; return (H - 14 - want / (L - 1) * (H - 28)) * Z; }, box[3], process.argv[4] === 'miss' && n % 5 === 0); await p.mouse.move(box[0] + box[2] / 2, box[1] + y, { steps: 2 }); }
      else if (game === 'stick') { if (n % 10 === 0) { const ks = ['b', 'ArrowDown', 'Space', 'r', 'ArrowDown', 'ArrowDown', 'Space', 'ArrowUp', 'Space']; await p.keyboard.press(ks[(n / 10) % ks.length]); } }
      else if (game === 'live') {   /* a pupil who makes one click every N loops (third argument; default 6), always the next right one; 'one' uses the samples buttons only; 'none' never clicks */
        const mode = process.argv[4] || ''; if (mode !== 'none' && n % (+mode || 6) === 0) { const s2 = await p.evaluate(mode => { var a = (App.auto() || []).filter(function (x) { return x !== '#clkw' && (mode !== 'one' || /rate/.test(x)); }); return a[0] || ''; }, mode); if (s2) await p.click(s2).catch(() => { }); }
        if (n === 150) await p.screenshot({ path: path.join(SHOTS, 'rt-live-mid' + (process.env.SIZE ? '-' + process.env.SIZE : '') + '.png') }); }
      else if (game === 'sq') { const mode = process.argv[4] || '';   /* a pupil who reacts once a sound is a third of the way across; 'pitch' never spots the stuck ones; 'none' clicks nothing */
        const hit = await p.evaluate(mode => { var G = App.st().sq, E = BoothEngine, W = E.zapWave(App.st().grid, E.seedOf(Shell.who, 'zap', G.play)), i, b, el;
          for (i = 0; i < W.length; i++) { b = W[i]; if (G.zap.indexOf(i) >= 0 || mode === 'none' || !b.hid || (mode === 'pitch' && b.kind === 'mask')) continue; if (G.t < b.at + b.cross * 0.33 || G.t >= b.at + b.cross) continue; el = document.getElementById('zb' + i); if (!el || el.style.display === 'none') continue; var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; } return null; }, mode);
        if (hit) await p.mouse.click(hit[0], hit[1]);
        if (n === 200) await p.screenshot({ path: path.join(SHOTS, 'rt-sq-mid' + (process.env.SIZE ? '-' + process.env.SIZE : '') + '.png') }); }
      else if (game === 'x-remix') { if (n === 1) await p.click('#stage [data-act="dare"]').catch(() => { }); else if (n % (+process.argv[4] || 9) === 0) { const sel = await p.evaluate(() => (App.auto() || [])[0]); if (sel) await p.click(sel).catch(() => { }); } if (n === 30) await p.screenshot({ path: path.join(SHOTS, 'rt-remix-mid' + (process.env.SIZE ? '-' + process.env.SIZE : '') + '.png') }); }
      else if (game === 'x-samp') {   /* a pupil with steady hands: Space as each dot reaches the line (in-page timer, real key events); miss = never presses; mash = presses every 150 ms */
        if (n === 1) await p.evaluate(mode => { var last = -1; window.__bot = setInterval(function () { var G = App.st().x.samp, E = BoothEngine, M = E.sampMarks(); if (!G || G.ph !== 'play' || !Shell.live()) return; function press() { document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); }
          if (mode === 'miss') return; if (mode === 'mash') { if (Date.now() - (window.__lp || 0) > 150) { window.__lp = Date.now(); press(); } return; }
          if (G.g.k !== last && M[G.g.k] && G.t >= M[G.g.k].at - 6) { last = G.g.k; press(); } }, 8); }, process.argv[4] || '');
        if (n === 120) await p.screenshot({ path: path.join(SHOTS, 'rt-samp-mid' + (process.env.SIZE ? '-' + process.env.SIZE : '') + '.png') }); }
      else if (game === 'x-nums') { const mode = process.argv[4] || '';   /* clicks the list back from memory, one bar about every 300 ms; miss = clicks a wrong bar each time */
        if (/^turn/.test(i.state) && n % 4 === 0) { const s2 = await p.evaluate(mode => { var a = (App.auto() || [])[0] || ''; if (mode === 'miss') a = a.replace(/data-arg="(\d)"/, function (m, d) { return 'data-arg="' + ((+d + 3) % 8) + '"'; }); return a; }, mode); if (s2 && s2 !== 'none') await p.click(s2).catch(() => { }); }
        if (n === 60) await p.screenshot({ path: path.join(SHOTS, 'rt-nums-mid' + (process.env.SIZE ? '-' + process.env.SIZE : '') + '.png') }); }
      else if (game === 'x-mix') { const mode = process.argv[4] || '';   /* a pupil who reacts in about half a second and rides the note; miss = clicks when told not to and clicks nothing else */
        const j = await p.evaluate(miss => { var G = App.st().x.mix, E = BoothEngine, R = E.mixRound(E.seedOf(Shell.who, 'mix', G.play || 0), G.g.i), s = R.k === 'hush' ? (miss ? '#mxb' : '') : miss ? '' : R.k === 'stop' ? (G.t / R.ms > R.z + R.w * 0.3 ? '[data-act="halt"]' : '') : R.k === 'mash' ? '[data-act="mash"]' : R.k === 'pop' ? '.sb-mxp' : R.k === 'ride' ? '#mxn' : '[data-act="one"][data-arg="' + R.a + '"]', el = s && G.t > (R.k === 'ear' ? 1000 : 480) && document.querySelector(s); if (!el) return null; var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, R.k === 'ride' ? 0 : 1]; }, mode === 'miss');
        if (j) { if (j[2]) { await p.mouse.click(j[0], j[1]); await new Promise(r => setTimeout(r, 130)); } else await p.mouse.move(j[0], j[1]); } }
      else if (game === 'x-lr') { const mode = process.argv[4] || '';   /* answers with the arrow keys about 450 ms after the sound starts; miss = never answers */
        if (mode !== 'miss') { const k = await p.evaluate(() => { var G = App.st().x.lr, a = (App.auto() || [])[0] || '', m = /data-arg="(\w)"/.exec(a); return G && G.t >= 450 && m ? m[1] : ''; }); if (k) await p.keyboard.press({ l: 'ArrowLeft', b: 'ArrowUp', r: 'ArrowRight' }[k]); }
        if (n === 60) await p.screenshot({ path: path.join(SHOTS, 'rt-lr-mid' + (process.env.SIZE ? '-' + process.env.SIZE : '') + '.png') }); }
      else if (game === 'x-rec' && n > 40) { await p.click('#stage [data-act="halt"]').catch(() => { }); n = 0; }
      await new Promise(r => setTimeout(r, 60)); continue;
    }
    const st = await p.evaluate(() => { var a = App.auto(); return a && a.length ? a[0] : null; });
    if (typeof st === 'string') await p.click('#stage ' + st.replace(/^#stage /, '')).catch(e => errs.push('click ' + st));
    await new Promise(r => setTimeout(r, 350));
  }
  console.log(game + ' at ' + SZ.join('x') + ' zoom ' + (await p.evaluate(() => document.getElementById('stage').style.zoom || '1')) + (process.env.MUTE ? ' MUTED' : '') + ': ' + out + ' after ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s · states ' + log.length + ' · errors ' + (errs.length ? errs.slice(0, 3).join(' | ') : 'none'));
  if (x) console.log('result: ' + await p.evaluate(g => { var G = App.st().x[g] || {}, o = G.g || {}; return JSON.stringify({ best: G.best, got: o.got, done: o.done, score: o.score, lives: o.lives, won: (document.querySelector('#stage .big') || {}).textContent }); }, game.slice(2)));
  console.log(log.join(' ').slice(0, +(process.env.LOG || 900)));
  await p.screenshot({ path: path.join(SHOTS, 'rt-' + game + (process.env.SIZE ? '-' + process.env.SIZE : '') + (process.env.MUTE ? '-mute' : '') + '.png') });
  await b.close();
})();
