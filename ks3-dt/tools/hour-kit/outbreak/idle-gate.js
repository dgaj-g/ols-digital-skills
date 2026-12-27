/* J2 L10 Outbreak: IDLE gate (SPEC section 9), at real speed, 1366 x 379.
   A pupil who only clicks the way-on button and never plays must LOSE every timed core part, land back in the same part, and never be moved on.
   Where a screen waits for her with no clock running and no button to click (typing a word), she does it by Stuck? Show me, as a pupil would, and then plays nothing once the clock starts.
   Each page stops soon after its first loss is seen, so the run is as long as the slowest part. The ten extras run too: no errors, and never all three stars. (The mud cannon has no clock. It waits for her click, says so, and gives no score.)
   Control: a pupil who plays night 1 by the help button (walk_game.js) must NOT look like a loser.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/outbreak/idle-gate.js [parts,..]      SEC=limit for each part */
const pp = require('puppeteer'), path = require('path'), fs = require('fs'), os = require('os'), { execFile } = require('child_process');
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'outbreak', 'hour'), GAME = 'file://' + path.join(HOUR, 'game.html');
const CORE = ['night1', 'night2', 'street', 'night3', 'night4', 'show'], SEC = +(process.env.SEC || 170);
const parts = (process.argv[2] || CORE.concat('x-climb,x-dot,x-fence,x-cannon,x-roll,x-pipe,x-blanket,x-bump,x-roofs,x-lift'.split(',')).join()).split(',');
const zz = ms => new Promise(r => setTimeout(r, ms));
const TIMED = /^(night\d|be the worm|it got out|show) /, WON = l => TIMED.test(l) && / won\b/.test(l), LOST = l => TIMED.test(l) && !WON(l);
const lose = r => r.log.some(LOST) && !r.log.some(WON) && !r.done;
const control = () => new Promise(ok => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ob-idle-')); execFile('node', [path.join(__dirname, 'walk_game.js'), d, 'night1', '2', 'quick'], { cwd: HOUR, env: Object.assign({}, process.env, { VP: '1366x379', LOSE: '', REC: '', CARDS: '', CAP: String(SEC) }) }, (e, out) => { fs.rmSync(d, { recursive: true, force: true }); ok({ log: (String(out).split('\n')[1] || '').trim().split(' | ') }); }); });
(async () => {
  const b = await pp.launch({ headless: 'shell', args: ['--mute-audio'] });
  const one = async part => {
    const p = await b.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); await p.setViewport({ width: 1366, height: 379 });
    await p.goto(GAME + '?part=' + part); const t0 = Date.now(); let seen = 0, r = {}, helped = 0, stuck = 0;
    while ((Date.now() - t0) / 1000 < SEC) {
      r = await p.evaluate(() => { const bs = [...document.querySelectorAll('#row button')].filter(e => e.offsetParent !== null && !e.disabled); return { log: G.log.map(a => a.join(' ')), done: !!G.done, live: !!(C && C.live), b: bs.map(e => e.innerText.trim()), job: document.getElementById('job').innerText.replace(/\s+/g, ' ') }; });
      if (r.done) break;
      if (part[0] === 'x' && r.b.some(t => /Play again/.test(t)) || part === 'x-cannon' && Date.now() - t0 > 30000) break;
      if (part[0] !== 'x' && r.log.some(LOST)) { seen = seen || Date.now(); if (Date.now() - seen > 9000) break; }   /* nine more seconds of clicking on: does it move her out of the part? */
      if (r.b.length && !r.live) { stuck = 0; await p.evaluate(() => { const e = [...document.querySelectorAll('#row button')].find(e => e.offsetParent !== null && !e.disabled); if (e) e.click(); }); }
      else if (!r.live && ++stuck > 3) { stuck = 0; helped++;   /* nothing to click and no clock: she asks for help and does what it says */
        const h = await p.evaluate(() => { document.getElementById('help').click(); const h = HELP && HELP(), g = document.getElementById('ring'), a = g.getBoundingClientRect(); return { t: h && h.t || '', inp: !!(h && h.el && h.el.tagName === 'INPUT'), at: g.style.display === 'block' ? [a.left + a.width / 2, a.top + a.height / 2] : null }; });
        const q = [...h.t.matchAll(/"([^"]+)"/g)].pop();
        if (h.at) await p.mouse.click(h.at[0], h.at[1]); if (h.inp && q) { await p.keyboard.type(q[1]); await p.keyboard.press('Enter'); } }
      await zz(900);
    }
    await p.close(); return Object.assign(r, { part, err, helped, secs: Math.round((Date.now() - t0) / 1000) });
  };
  const [ctl, ...all] = await Promise.all([control()].concat(parts.map(one))); let bad = 0;
  const say = (ok, t, x) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t + ' | ' + x); };
  all.forEach(r => { const x = r.secs + 's | ' + r.log.join(', ') + ' | by help: ' + r.helped + ' | last line: ' + r.job.slice(0, 110) + (r.err.length ? ' | ERROR ' + r.err[0] : '');
    if (r.part[0] === 'x') say(!r.err.length && (r.b.some(t => /Play again/.test(t)) || r.part === 'x-cannon' && !r.log.length && /^Click to set the angle/.test(r.job)) && !/all three stars/i.test(r.job), r.part + (r.log.length ? ' ends' : ' waits') + ' for an idle pupil and gives no third star', x); else say(!r.err.length && lose(r), r.part + ' is lost by an idle pupil', x); });
  say(!lose(ctl) && ctl.log.some(WON), 'control: a pupil who plays night 1 is not called a loser', ctl.log.join(', '));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
