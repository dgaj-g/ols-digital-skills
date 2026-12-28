/* THE HELP POINTER STAYS IN THE PICTURE (28 Dec 2026). The games' help rings what she should look at, and that thing can move:
   a skater in the air or Kit on a sloping floor left the picture for a moment and took the ring off the screen with them.
   In every game page with a moving pointer: aim the help far outside each edge, and the middle of the ring must stay inside the frame.
   Control: the old line (no limits) must be caught.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/ring-gate.js */
const pp = require('puppeteer'), fs = require('fs'), path = require('path');
const ASSETS = path.join(__dirname, '..', '..', 'platform', 'assets');
const GAMES = fs.readdirSync(ASSETS).filter(d => { const g = path.join(ASSETS, d, 'hour', 'game'); return fs.existsSync(g) && fs.readdirSync(g).some(f => /\.js$/.test(f) && /h\.at\[0\]/.test(fs.readFileSync(path.join(g, f), 'utf8'))); });
const HOOK = "$('help').onclick=show;";
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t); };
(async () => {
  const b = await pp.launch({ headless: 'shell' });
  const run = async (name, control) => {
    const p = await b.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); await p.setViewport({ width: 1366, height: 379 });
    /* the page's own code, with a handle on its help (and, for the control, without the limits) */
    let hit = 0; await p.setRequestInterception(true);
    p.on('request', q => {
      const f = q.url().startsWith('file://') && /\.js(\?|$)/.test(q.url()) ? decodeURIComponent(new URL(q.url()).pathname) : '', src = f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
      if (!src.includes(HOOK)) return q.continue();
      let body = src.replace(HOOK, 'window.__show=show;window.__help=function(f){HELP=f;};' + HOOK);
      if (control) { const n = body.length; body = body.replace('Math.max(20,Math.min(1346,h.at[0]))', 'h.at[0]').replace('Math.max(20,Math.min(359,h.at[1]))', 'h.at[1]'); if (body.length === n) err.push('no limits to take out'); }
      hit++; q.respond({ contentType: 'text/javascript', body });
    });
    await p.goto('file://' + path.join(ASSETS, name, 'hour', 'game.html') + '?part=start'); await new Promise(r => setTimeout(r, 1500));
    if (hit !== 1) { await p.close(); return ['the help code was not found']; }
    const out = await p.evaluate(() => {
      const f = document.getElementById('s').getBoundingClientRect(), k = f.width / 1366, miss = [];
      [[683, -90], [683, 520], [-200, 190], [1600, 190], [700, 200]].forEach(at => {
        window.__help(() => ({ t: 'Look here.', at })); window.__show(1);
        const r = document.getElementById('ring').getBoundingClientRect(), x = (r.left + r.width / 2 - f.left) / k, y = (r.top + r.height / 2 - f.top) / k;
        if (!r.width || x < 0 || y < 0 || x > 1366 || y > 379) miss.push(at.join(',')); if (at[0] === 700 && (Math.abs(x - 700) > 8 || Math.abs(y - 200) > 8)) miss.push('a point inside the picture was moved');
      });
      return miss;
    });
    await p.close(); return out.concat(err);
  };
  say(GAMES.length >= 3, 'games with a moving pointer: ' + GAMES.join(', '));
  for (const g of GAMES) { const m = await run(g); say(!m.length, g + ': the pointer stays in the picture' + (m.length ? ' | ' + m.join(' | ') : '')); }
  for (const g of GAMES) { const m = await run(g, true); say(m.length === 4, 'control: ' + g + ' with no limits is caught (' + m.length + ' of 4)'); }
  await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
