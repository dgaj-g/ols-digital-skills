// GATE (29 Nov 2026, live paired walk fault j): "Which job was it doing?" must show all 7 jobs with no inner scroll.
// Control: V100 operation.html FAILS 6 of 7 sizes (only 3 of 7 jobs showed at 1366x540, the school PC frame).
// Does the "Which job was it doing?" list show all 7 choices without an inner scroll?
// usage: node cardfit.js <base> [shotdir]
const puppeteer = require('puppeteer');
const base = process.argv[2] || (process.env.KS3DT_SERVER || 'http://localhost:8142');
const shots = process.argv[3] || '';
const sizes = [[1366, 540], [1280, 560], [1440, 640], [1920, 860], [683, 540], [1001, 540], [1366, 460], [683, 627], [1000, 640]];
(async () => {
  const br = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  let bad = 0;
  for (const [w, h] of sizes) {
    const p = await br.newPage();
    await p.setViewport({ width: w, height: h });
    const hash = encodeURIComponent(JSON.stringify({ stage: 'op', seat: 'A', seats: ['A'], room: '', seed: 1832259016, names: null, round: 0, fallback: 0 }));
    await p.goto(base + '/ks3-dt/platform/assets/l6/operation.html#' + hash, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));
    await p.evaluate(() => { const t = document.getElementById('tour'); if (t && !t.hidden) { const b = document.getElementById('tournext'); for (let i = 0; i < 9 && !t.hidden; i++) b.click(); } });
    await p.evaluate(() => { const s = [...document.querySelectorAll('#slots .slot')].find(x => !x.disabled); if (s) s.click(); });
    await new Promise(r => setTimeout(r, 800));
    const r = await p.evaluate(() => {
      const L = document.getElementById('cardlist'), C = document.getElementById('cards');
      if (!C || !C.classList.contains('on')) return { open: false };
      const lb = L.getBoundingClientRect();
      const cards = [...L.querySelectorAll('.card')];
      const hidden = cards.filter(c => { const b = c.getBoundingClientRect(); return b.bottom > lb.bottom + 0.5 || b.top < lb.top - 0.5 || b.bottom > innerHeight; }).length;
      const clipped = cards.filter(c => c.scrollWidth > c.clientWidth + 1).length;
      const img = document.getElementById('cardimg').getBoundingClientRect();
      const face = document.getElementById('facecol').getBoundingClientRect();
      return { open: true, n: cards.length, hidden, clipped, scroll: L.scrollHeight - L.clientHeight, imgH: Math.round(img.height), faceH: Math.round(face.height), font: getComputedStyle(cards[0]).fontSize };
    });
    const ok = r.open && r.n === 7 && r.hidden === 0 && r.scroll <= 1 && r.clipped === 0;
    if (!ok) bad++;
    console.log((ok ? 'PASS' : 'FAIL') + ` ${w}x${h} ` + JSON.stringify(r));
    if (shots) await p.screenshot({ path: `${shots}/cardfit-${w}x${h}.png` });
    await p.close();
  }
  await br.close();
  console.log(bad ? `CARDFIT FAIL ${bad}` : 'CARDFIT PASS');
  process.exit(bad ? 1 : 0);
})();
