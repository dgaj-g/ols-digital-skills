// GATE (29 Nov 2026, live paired walk, V102): on the operation table, nothing a pupil needs sits under the job line.
// Live at school size (1366x681, a 540px frame) with 2 of 7 jobs found: one wrapped chart line stretched all seven
// lines (1fr rows), the chart grew, the partner's line went wholly under the job line and the bottom row of parts half.
// Checks, paired (Dr Marmalade's finds carry the two-line "found this one." label), at 0, 2, 6 found and the cards open:
//   every part on the table, the chart's count line and the partner's line are fully on screen and above the job line,
//   with nothing scrolled; no chart line is cut off.
// Control: --control points at a V101 copy (base2) and must FAIL at 1366x540.
// usage: node qa-l6-opfit.js [base] [shotdir]
const puppeteer = require('puppeteer');
const base = process.argv[2] || (process.env.KS3DT_SERVER || 'http://localhost:8142');
const shots = process.argv[3] || '';
const sizes = [[1366, 540], [1280, 560], [1440, 640], [1366, 627], [1920, 860], [1600, 740], [1093, 545], [1001, 540]];
const FOUND = [0, 2, 6];
(async () => {
  const br = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  let bad = 0;
  for (const [w, h] of sizes) for (const nFound of FOUND) {
    const p = await br.newPage();
    await p.setViewport({ width: w, height: h });
    const hash = encodeURIComponent(JSON.stringify({ stage: 'op', seat: 'A', seats: ['A', 'B'], room: '', seed: 1832259016, names: null, round: 0, fallback: 0 }));
    await p.goto(base + '/ks3-dt/platform/assets/l6/operation.html#' + hash, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1200));
    await p.evaluate(() => { if (window.OPUI && OPUI.S && OPUI.S.stage === 'door') OPUI.begin(); });
    await new Promise(r => setTimeout(r, 400));
    await p.evaluate(() => { const t = document.getElementById('tour'); if (t && !t.hidden) { const b = document.getElementById('tournext'); for (let i = 0; i < 9 && !t.hidden; i++) b.click(); } });
    /* found jobs: alternate partner (B) and me (A); the longest sentences first, the worst case for the chart */
    await p.evaluate(n => {
      const S = OPUI.S, E = OPUI.E; const L = E.L;
      const ks = E.PARTS.slice().sort((a, b) => (L.jobs[b].line || '').length - (L.jobs[a].line || '').length).slice(0, n);
      ks.forEach((k, i) => { const x = S.parts[k]; x.status = 'sealed'; x.by = i % 2 ? 'A' : 'B'; x.told = false; S.chart.push(k); S.counts[x.by] = (S.counts[x.by] || 0) + 1; });
      OPUI.render();
    }, nFound);
    await new Promise(r => setTimeout(r, 700));
    const r = await p.evaluate(() => {
      const R = e => e.getBoundingClientRect();
      const bar = document.getElementById('bar'), bt = R(bar).top;
      const vis = e => e && !e.hidden && getComputedStyle(e).display !== 'none' && R(e).height > 0;
      const under = (e, name) => { if (!vis(e)) return null; const b = R(e); const inBar = bar.contains(e); return (b.top < -0.5 || b.bottom > innerHeight + 0.5 || (!inBar && b.bottom > bt + 0.5)) ? name + ' ' + Math.round(b.top) + '-' + Math.round(b.bottom) + ' (job line at ' + Math.round(bt) + ')' : null; };
      const out = [];
      [...document.querySelectorAll('#slots .slot')].filter(vis).forEach((s, i) => { const u = under(s, 'part ' + (s.dataset.part || i)); if (u) out.push(u); });
      const strip = document.getElementById('strip');
      const stripShown = vis(strip) && strip.textContent.trim().length > 0;
      if (stripShown) { const u = under(strip, 'partner line'); if (u) out.push(u); if (strip.scrollHeight > strip.clientHeight + 1) out.push('partner line cut inside its box'); }
      const cnt = document.getElementById('count'); { const u = under(cnt, 'count line'); if (u) out.push(u); }
      const lines = [...document.querySelectorAll('#lines .ln')];
      lines.forEach((l, i) => { const u = under(l, 'chart line ' + (i + 1)); if (u) out.push(u); if (l.scrollHeight > l.clientHeight + 1) out.push('chart line ' + (i + 1) + ' cut (' + l.scrollHeight + ' in ' + l.clientHeight + ')'); });
      const sy = document.scrollingElement.scrollTop;
      return { out, stripShown, sy, sh: document.scrollingElement.scrollHeight, ih: innerHeight, found: OPUI.E.sealedCount(), others: OPUI.S.others.length, lineH: lines.map(l => Math.round(R(l).height)).join('/') };
    });
    const ok = r.out.length === 0 && r.stripShown && r.sy === 0 && r.found === nFound;
    if (!ok) bad++;
    console.log((ok ? 'PASS' : 'FAIL') + ` ${w}x${h} found ${nFound} ` + JSON.stringify(r));
    if (shots) await p.screenshot({ path: `${shots}/opfit-${w}x${h}-${nFound}.png` });
    await p.close();
  }
  await br.close();
  console.log(bad ? `OPFIT FAIL ${bad}` : 'OPFIT PASS');
  process.exit(bad ? 1 : 0);
})();
