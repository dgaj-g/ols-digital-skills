#!/usr/bin/env node
/* Staff Live tab: the answer bars must fill in proportion to their numbers.
   Renders the bar markup staff.js builds, under the page Apps Script serves
   (PathB_Index.html), and measures each fill. The control takes the
   display rule away again and MUST fail, or the gate is worthless.
     NODE_PATH=$(npm root -g) node ks3-dt/tools/live-bars-gate.js          */
'use strict';
const fs = require('fs'), path = require('path'), puppeteer = require('puppeteer');
const P = path.join(__dirname, '..', 'platform');
const page = fs.readFileSync(path.join(P, 'server', 'PathB_Index.html'), 'utf8');
const staff = fs.readFileSync(path.join(P, 'staff.js'), 'utf8');
const css = (page.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '';
const injected = (staff.match(/\.mis-bar \.mb-fill\.correct\{[^}]*\}/) || [])[0] || '';
const markup = /class="mis-bar"><span class="mb-label">[\s\S]{0,120}<span class="mb-track"><span class="mb-fill'/;
const RULE = /(\.mis-bar \.mb-fill \{) display: block;/;

const rows = [[100, true], [50, false], [25, false], [0, false]];
const html = c => '<style>' + c + '\n' + injected + '</style><div style="width:700px">' + rows.map(r =>
  '<div class="mis-bar"><span class="mb-label">An answer</span><span class="mb-track"><span class="mb-fill' +
  (r[1] ? ' correct' : '') + '" style="width:' + r[0] + '%"></span></span><span class="mb-n">1</span></div>').join('') + '</div>';

(async () => {
  const b = await puppeteer.launch({ headless: 'shell' });
  async function check(c) {
    const t = await b.newPage(), bad = [];
    await t.setContent(html(c));
    const got = await t.evaluate(() => [...document.querySelectorAll('.mis-bar')].map(r => {
      const k = r.querySelector('.mb-track').getBoundingClientRect(), f = r.querySelector('.mb-fill');
      const x = f.getBoundingClientRect();
      return { tw: k.width, th: k.height, w: x.width, h: x.height, bg: getComputedStyle(f).backgroundColor };
    }));
    got.forEach((g, i) => {
      if (g.tw < 100) bad.push('row ' + i + ': no track');
      if (Math.abs(g.w - g.tw * rows[i][0] / 100) > 1) bad.push(rows[i][0] + '% bar is ' + g.w + ' of ' + g.tw + ' px wide');
      if (Math.abs(g.h - g.th) > 0.5) bad.push(rows[i][0] + '% bar is ' + g.h + ' px high, track ' + g.th);
    });
    if (got[0].bg === got[1].bg) bad.push('right answer is the same colour as the others');
    await t.close();
    return bad;
  }
  const bad = await check(css);
  if (!injected) bad.push('staff.js no longer colours the right answer');
  if (!markup.test(staff)) bad.push('staff.js builds the bars differently now: update this gate');
  const control = RULE.test(css) ? await check(css.replace(RULE, '$1')) : [];
  await b.close();
  bad.forEach(x => console.log('FAIL  ' + x));
  console.log('control (rule removed): ' + (control.length ? 'fails as it must, ' + control.length + ' faults' : 'DID NOT FAIL'));
  const ok = !bad.length && control.length > 0;
  console.log(ok ? 'PASS  live bars fill to their numbers' : 'GATE FAILED');
  process.exit(ok ? 0 : 1);
})();
