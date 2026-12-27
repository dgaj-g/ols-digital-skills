/* J1 L10 The Packet Journey: IDLE gate (SPEC section 9 test 7), at real speed, 1366 x 379.
   A pupil who only clicks the way-on button and never plays must LOSE every timed core part, land back in the same part, and never be moved on.
   Two things wait for her with no clock running: writing the silly sign, and laying the cables. She does those (by Stuck? Show me, as a pupil would) and then plays nothing once the clock starts.
   Each page stops soon after its first loss is seen, so the run is as long as the slowest part. The ten extras run too: no errors, and no gold.
   Control: a pupil who plays Signposts well (the same clicks, plus the right post each time) must NOT look like a loser.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/packet/idle-gate.js [parts,..]      SEC=limit for each part */
const pp = require('puppeteer'), path = require('path');
const GAME = 'file://' + path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'packet', 'hour', 'game.html');
const CORE = ['run1', 'keep1', 'run2', 'goose', 'keep2'], SEC = +(process.env.SEC || 150);
const parts = (process.argv[2] || CORE.concat('x-draw,x-goose,x-door,x-up,x-puffin,x-ship,x-tangle,x-rope,x-swing,x-photo'.split(',')).join()).split(',');
const sets = {};
const zz = ms => new Promise(r => setTimeout(r, ms));
const LOST = l => / lost\b/.test(l) || /^goose\d+ (?!won)/.test(l), WON = l => / won\b/.test(l);
const lose = r => r.log.some(LOST) && !r.log.some(WON) && !r.done;
(async () => {
  const b = await pp.launch({ headless: 'shell' });
  const one = async (part, play) => {
    const p = await b.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); await p.setViewport({ width: 1366, height: 379 });
    await p.goto(GAME + '?part=' + part + (play ? '&speed=2' : '')); const t0 = Date.now(); let seen = 0, r = {}, ends = 0;
    while ((Date.now() - t0) / 1000 < SEC) {
      r = await p.evaluate(() => { const bs = [...document.querySelectorAll('#row button')].filter(e => e.offsetParent !== null && !e.disabled); return { log: G.log.map(a => a[0]), done: !!G.done, b: bs.map(e => e.innerText.trim()), job: document.getElementById('job').innerText.replace(/\s+/g, ' ') }; });
      if (r.done) break;
      if (part[0] === 'x' && r.b.some(t => /Play again/.test(t))) { ends = 1; break; }
      if (play && r.log.some(WON)) break;
      if (!play && part[0] !== 'x' && r.log.some(LOST)) { seen = seen || Date.now(); if (Date.now() - seen > 9000) break; }   /* nine more seconds of clicking on: does it move her out of the part? */
      const setup = await p.evaluate(() => !!document.getElementById('swords') || (/Cable left/.test(document.body.innerText) && ![...document.querySelectorAll('#row button')].some(e => e.offsetParent !== null && !e.disabled && /Start the party/.test(e.textContent))));
      if (setup) { sets[part] = 1;
        if (await p.$('#swords')) { await p.click('#swords', { clickCount: 3 }); await p.keyboard.type('Your shoes are on fire'); await p.keyboard.press('Enter'); await zz(300); continue; }
        await p.evaluate(() => document.getElementById('help').click());
        const h = await p.evaluate(() => { const g = document.getElementById('ring'), a = g.getBoundingClientRect(); return g.style.display === 'block' ? [a.left + a.width / 2, a.top + a.height / 2] : null; });
        if (h) await p.mouse.click(h[0], h[1]); await zz(200); continue; }
      if (r.b.length) await p.evaluate(() => { const bs = [...document.querySelectorAll('#row button')].filter(e => e.offsetParent !== null && !e.disabled), e = bs.find(e => /Start the party/.test(e.textContent)) || bs[0]; if (e) e.click(); });
      if (play) { const h = await p.evaluate(() => { const s = G.sign(), c = document.getElementById('c').getBoundingClientRect(); return s && s.length ? [c.left + s[0] * c.width / 1366, c.top + s[1] * c.height / 379] : null; }); if (h) await p.mouse.click(h[0], h[1]); }
      await zz(play ? 500 : 900);
    }
    await p.close(); return Object.assign(r, { part, err, ends, secs: Math.round((Date.now() - t0) / 1000) });
  };
  const all = await Promise.all(parts.map(p => one(p)).concat(one('keep1', 1))), ctl = all.pop(); let bad = 0;
  const say = (ok, t, x) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t + ' | ' + x); };
  all.forEach(r => { const x = r.secs + 's | ' + r.log.join(', ') + ' | last line: ' + r.job.slice(0, 90) + (r.err.length ? ' | ERROR ' + r.err[0] : '');
    if (r.part[0] === 'x') say(!r.err.length && !/gold/i.test(r.job), r.part + ' runs for an idle pupil and gives no gold', x); else say(!r.err.length && lose(r), r.part + ' is lost by an idle pupil', x); });
  if (parts.includes('keep1') && parts.includes('goose')) say(sets.keep1 && sets.goose, 'both set-ups were done, so the clocks really ran', Object.keys(sets).join());
  say(!lose(ctl) && ctl.log.some(WON), 'control: a pupil who plays Signposts is not called a loser', ctl.secs + 's | ' + ctl.log.join(', '));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
