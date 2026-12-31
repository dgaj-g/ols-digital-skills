/* node lost-page-gate.js : the LESSON'S OWN page (assets/<name>/hour.html) is lost on its way into the platform: "busy", or no internet at that moment.
   Seen on the live site on 30 Dec 2026: GitHub sent its own "bad day" page and it stayed on the screen.
   Lost once or three times, the lesson must open by itself with its place still in the address. Lost six times, she must see one button
   with plain words, never the other page, and one click must open the lesson. Control: a lesson without the setting is left on the busy page. */
const p = require('puppeteer'), fs = require('fs'), path = require('path'), http = require('http'), ROOT = path.join(__dirname, '../..');
const L = [['walter', 11, 'Demo-8A', 'cara', 'j1/lessons/j1-11'], ['zadie', 12, 'Demo-8A', 'cara', 'j1/lessons/j1-12'], ['gert', 11, 'Demo-9A', 'sinead', 'j2/lessons/j2-11'], ['pinch', 12, 'Demo-9A', 'sinead', 'j2/lessons/j2-12']];
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', ttf: 'font/ttf', woff2: 'font/woff2' }, z = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t); };
const serve = (how, times, old) => new Promise(go => { let n = 0; const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  if (/\/hour\.html$/.test(u) && n++ < times && how === 'busy') { r.writeHead(503, { 'content-type': 'text/html' }); return r.end('<h1>We are having a really bad day.</h1>'); }
  fs.readFile(path.join(ROOT, path.normalize(u)), (e, b) => { if (e) { r.writeHead(404); return r.end(); } if (old && /lessons\/j\d-\d\d\.json$/.test(u)) b = String(b).replace(/"again":\s*"[^"]*",?/g, '').replace(/,(\s*})/g, '$1'); r.writeHead(200, { 'content-type': T[u.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); }); }).listen(0, () => go(s)); s.asked = () => n; });
async function one(b, [kit, num, cls, who], how, times, old) {
  const s = await serve(how, times, old), c = await b.createBrowserContext(), g = await c.newPage(); await g.setViewport({ width: 1366, height: 520 });
  const url = 'http://localhost:' + s.address().port + '/platform/index.html?class=' + cls + '&as=' + who, out = { up: 0, button: 0, words: '', seen: 0, place: 0 };
  let gone = 0; if (how === 'gone') { await g.setRequestInterception(true); g.on('request', r => /\/hour\.html/.test(r.url()) && gone < times ? (gone++, r.abort('internetdisconnected')) : r.continue()); }
  const press = re => g.evaluate(re => { const e = [...document.querySelectorAll('button,[role=button],a,.tile')].find(e => e.getClientRects().length && !e.disabled && new RegExp(re).test(e.innerText.replace(/\s+/g, ' ').trim())); if (e) e.click(); return !!e; }, re);
  const wait = async (f, ms) => { for (const end = Date.now() + ms; Date.now() < end;) { const v = await f().catch(() => 0); if (v) return v; await z(150); } return 0; };
  const F = () => g.frames().find(f => f.url().includes(kit + '/hour.html')), up = async () => { const f = F(); return f && await f.evaluate(() => !!(window.App && App.info && window.st && st.scr)) && await g.evaluate(() => { const e = document.querySelector('.rescue-frame'); return !!e && getComputedStyle(e).visibility === 'visible'; }); };
  const wrong = async () => { const f = g.frames()[1]; const t = f ? await f.evaluate(() => document.body.innerText).catch(() => '') : ''; return /bad day/.test(t) && await g.evaluate(() => getComputedStyle(document.querySelector('.rescue-frame')).visibility === 'visible'); };
  try {
    await g.goto(url, { waitUntil: 'domcontentloaded' }); if (!await wait(() => g.evaluate(() => !!localStorage.getItem('ks3dt-dev')), 9000)) throw new Error('the demo class did not open'); await z(1200);
    await g.evaluate((N, c, who) => { const db = JSON.parse(localStorage.getItem('ks3dt-dev')), now = Math.floor((Date.now() - 1767225600000) / 60000); db.locks = db.locks || {}; db.locks[c] = db.locks[c] || {}; for (let n = 1; n <= N; n++) db.locks[c][n] = { u: now, on: 1 }; const r = db.pupils[Object.keys(db.pupils).find(k => k.startsWith(c + ':' + who))]; r.L = r.L || {}; for (let n = 1; n < N; n++) r.L[n] = [2, 10, 'sit' + n + '=1', '1', '222|1', 100 + n, 10, 0, '', 0, 0]; delete r.L[String(N)]; localStorage.setItem('ks3dt-dev', JSON.stringify(db)); }, num, cls, who);
    await g.goto(url, { waitUntil: 'domcontentloaded' }); let open = 0;
    await wait(async () => { await press('^Skip'); await press('^Continue|Lesson ' + num + '\\b'); return open = await g.evaluate(() => !!document.querySelector('.rescue-frame')); }, 15000); if (!open) throw new Error('the lesson was never opened');
    const end = Date.now() + (old ? 7000 : times > 5 ? 26000 : 16000);
    while (Date.now() < end) { if (await up().catch(() => 0)) { out.up = 1; break; } if (await wrong().catch(() => 0)) out.seen = 1; const w = await g.evaluate(() => { const e = document.querySelector('.rescue-loading button'); return e ? e.innerText : ''; }).catch(() => ''); if (w) { out.button = 1; out.words = w; if (process.env.SHOT) await g.screenshot({ path: process.env.SHOT }); await g.click('.rescue-loading button'); out.up = await wait(up, 9000) ? 1 : 0; break; } await z(120); }
    if (out.up) { out.place = /"who"/.test(decodeURIComponent(F().url())) ? 1 : 0; await z(2600); if (s.asked() + gone !== times + 1) out.extra = 1; }
  } catch (e) { out.err = e.message; } out.asked = s.asked() + gone; await c.close(); s.closeAllConnections(); s.close(); return out;
}
(async () => { const b = await p.launch({ headless: 'shell' });
  const jobs = L.flatMap(l => [[l, 'busy', 0], [l, 'busy', 1], [l, 'gone', 1], [l, 'busy', 3]]).concat([[L[0], 'busy', 6], [L[3], 'gone', 6], [L[0], 'busy', 1, 1], [L[1], 'gone', 1, 1]]);
  let k = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (k < jobs.length) { const [l, how, times, old] = jobs[k++], r = await one(b, l, how, times, old), d = ' (asked ' + r.asked + (r.err ? ', ' + r.err : '') + ')';
    if (old) say(!r.up && (how === 'gone' || r.seen) && r.asked === 1, 'control: without the setting, page ' + how + ' once and the lesson never opens' + d);
    else if (times > 5) say(r.button && r.up && r.place && !r.seen && !r.extra && r.words === 'The lesson did not open. Click here to try again.', l[0] + ': page ' + how + ' six times, one button, one click opens it' + d);
    else say(r.up && !r.button && r.place && !r.seen && !r.extra, l[0] + ': ' + (times ? 'page ' + how + ' ' + times + (times > 1 ? ' times' : ' time') + ', opens by itself' : 'nothing lost, opens once') + d); } }));
  await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); })();
