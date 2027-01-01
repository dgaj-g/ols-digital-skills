/* J3 L11 Prototype Sprint: LOST FILE gate. School wifi can drop one file the first time a class opens the lesson.
   Every script and style sheet of the lesson page and of the game page is dropped once, one at a time: the page must load itself again and the Start must come up, playable.
   A second set drops the same file three times running. Control: the same page with the reload line taken out must stay broken.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/proto/lostfile-gate.js */
const http = require('http'), fs = require('fs'), path = require('path'), P = require('puppeteer');
const dir = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'proto');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.png': 'image/png' }, zz = ms => new Promise(r => setTimeout(r, ms));
const files = f => [...fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/(?:<script src|<link rel="stylesheet" href)="([^"]+)"/g)].map(m => path.posix.join(path.posix.dirname(f), m[1]));
const LIST = [...files('hour.html'), ...files('hour/game.html')];
(async () => {
  const b = await P.launch({ headless: 'shell', args: ['--mute-audio'] }); let bad = 0;
  const say = (ok, t, r) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t + (r ? ' | ' + r : '')); };
  const one = async (file, times, bare) => {
    let left = times, dropped = 0;
    const s = http.createServer((q, r) => {
      const u = decodeURIComponent(q.url.split('?')[0]).slice(1);
      if (u === 'parent') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<body style="margin:0"><iframe style="border:0;width:100vw;height:100vh" src="/hour.html#' + encodeURIComponent(JSON.stringify({ who: 'k3f9', first: 1 })) + '"></iframe>'); }
      if (u === file && left > 0) { left--; dropped++; r.writeHead(503); return r.end(); }   /* refused, not cut: Chrome tries a cut line again by itself */
      fs.readFile(path.join(dir, u), (e, x) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(u)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(e ? '' : bare && /html$/.test(u) ? String(x).replace(/<script>\/\* a file lost[\s\S]*?<\/script>/, '') : x); });
    }).listen(0);
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: 1366, height: 520 });
    await p.goto('http://localhost:' + s.address().port + '/parent', { waitUntil: 'domcontentloaded' });
    let up = false;
    for (const end = Date.now() + (bare ? 6000 : 25000); !up && Date.now() < end; await zz(150)) {
      const l = p.frames().find(f => /hour\.html/.test(f.url())), g = p.frames().find(f => /game\.html/.test(f.url()));
      if (l && g && dropped >= times) up = await Promise.all([l.evaluate(() => !!(window.Host && Host.id() === 'start' && getComputedStyle(document.querySelector('.strip')).borderBottomStyle === 'solid')), g.evaluate(() => typeof S === 'object' && (S.scene === 'cast' || S.scene === 'lid') && !!document.getElementById('job').textContent.trim())]).then(v => v[0] && v[1]).catch(() => false);
    }
    await c.close(); s.closeAllConnections(); s.close(); return { up, dropped };
  };
  const jobs = [...LIST.map(f => [f, 1]), ['hour/host.js', 3], ['hour/game/club.js', 3]], out = [];
  for (let i = 0; i < jobs.length; i += 6) out.push(...await Promise.all(jobs.slice(i, i + 6).map(j => one(...j))));
  jobs.forEach((j, i) => say(out[i].up && out[i].dropped === j[1], j[0] + ' lost ' + (j[1] > 1 ? j[1] + ' times' : 'once') + ': the Start still comes up', out[i].up ? '' : JSON.stringify(out[i])));
  say(LIST.length > 20, LIST.length + ' files looked at');
  for (const [f, r] of await Promise.all(['hour/host.js', 'hour/game/club.js'].map(async f => [f, await one(f, 1, true)]))) say(!r.up, 'control: ' + f + ' lost with no reload line is caught');
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
