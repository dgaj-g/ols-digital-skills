// The platform's side of a lesson page, acted out: the page sits in a frame, as it does on the platform, and this checks what it tells the platform.
// node ks3-dt/tools/hour-kit/frame.js ks3-dt/platform/assets/<name>          (prints PASS / FAIL lines, then ALL FRAME CHECKS PASS)
// Checks: the opening chunk says "done" only when she leaves the opening; a reload of a finished opening says "done" at once;
// the main chunk opens with no "Welcome back" box; a reload in the middle shows it and keeps her place; every step in the lesson's own list is reached;
// the end sends five answers, three "how did it go" answers and the enjoyment answer; the saved copy stays small.
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs');
const DIR = path.resolve(process.argv[2]), PAGE = 'file://' + path.join(DIR, 'hour.html'), WHO = 'frame1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const src = (flags, place) => PAGE + '?f=' + flags + '#' + encodeURIComponent(JSON.stringify(Object.assign({ who: WHO, words: {} }, place || {})));
(async () => {
  const wrap = path.join(__dirname, path.basename(DIR), 'frame.html');
  fs.writeFileSync(wrap, '<!doctype html><meta charset="utf-8"><title>frame</title><body style="margin:0"><iframe id="f" style="width:100vw;height:100vh;border:0"></iframe><script>window.msgs=[];addEventListener("message",function(e){if(e.data&&e.data.hour===1)msgs.push(e.data)});</script>');
  const b = await puppeteer.launch({ headless: 'shell' }), p = await b.newPage(); await p.setViewport({ width: 1366, height: 600 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + wrap);
  let fr = null;
  async function load(flags, place) {
    await p.evaluate(u => { window.msgs = []; document.getElementById('f').src = 'about:blank'; setTimeout(() => { document.getElementById('f').src = u; }, 30); }, src(flags, place));
    for (let i = 0; i < 100; i++) { await sleep(50); fr = p.frames().find(f => f.url().indexOf('hour.html') > 0); if (fr && await fr.evaluate(() => !!(window.App && window.st)).catch(() => false)) return; }
    throw new Error('the page did not load in the frame');
  }
  const msgs = () => p.evaluate(() => window.msgs), types = async () => (await msgs()).map(m => m.type);
  const info = () => fr.evaluate(() => App.info());
  async function act(s) {
    for (let k = 0; k < 4; k++) { try {
      if (typeof s === 'string') { const e = await fr.$(s); if (!e) return 'missing ' + s; await e.click(); return ''; }
      if (s.slide) { const e = await fr.$(s.slide); if (!e) return 'missing ' + s.slide; const r = await fr.evaluate(x => { x.focus(); return { v: +x.value, min: +x.min, max: +x.max, step: +x.step || 1 }; }, e);
        if (s.to <= r.min) await p.keyboard.press('Home'); else if (s.to >= r.max) await p.keyboard.press('End'); else { const n = Math.round((s.to - r.v) / r.step); for (let j = 0; j < Math.abs(n); j++) await p.keyboard.press(n > 0 ? 'ArrowRight' : 'ArrowLeft'); }
        await sleep(30); return ''; }
      const e = await fr.$(s.type); if (!e) return 'missing ' + s.type; await e.click(); await fr.evaluate(x => x.select(), e); await p.keyboard.type(s.text, { delay: 4 }); return '';
    } catch (e) { await sleep(40); } } return 'could not click';
  }
  async function auto() { const steps = await fr.evaluate(() => App.auto()); for (const s of steps) { const r = await act(s); if (r) return r; await sleep(12); } return steps.length ? '' : 'none'; }
  const out = []; let all = true;
  const check = (name, ok, note) => { out.push((ok ? 'PASS ' : 'FAIL ') + name + ' · ' + note); all = all && ok; };

  // 1 the opening chunk
  await load('new-fast', { first: 1 });
  const first = await fr.evaluate(() => Lesson.firstScreens), want = await fr.evaluate(() => Lesson.steps ? Lesson.steps.slice() : Lesson.DOORS.map((D, d) => D.map((s, i) => d + '-' + i + '-' + s.k)).flat()), MID = await fr.evaluate(() => Lesson.mid || '');
  await sleep(250); const early = (await types()).indexOf('done') >= 0;
  let guard = 0; while (first.indexOf((await info()).scr) >= 0 && guard++ < 60) { if (await auto()) break; await sleep(15); }
  await sleep(120);
  let t = await types(), i1 = await info();
  check('F1 the opening says done when she leaves it, not before', !early && t.indexOf('done') >= 0 && t.indexOf('save') >= 0 && t.indexOf('save') < t.lastIndexOf('done') && first.indexOf(i1.scr) < 0, 'done before she did anything: ' + early + '; messages ' + t.join(',') + '; now on ' + i1.scr);
  const pack1 = (await msgs()).filter(m => m.type === 'save').pop().save;

  // 2 the opening chunk again, already finished (she reloaded): done at once, nothing to click
  await load('new-fast', { first: 1, saved: pack1 });
  await sleep(300); t = await types();
  check('F2 a finished opening says done at once on reload', t.indexOf('done') >= 0, 'messages ' + t.join(','));

  // 3 the main chunk opens where the opening left her, with no Welcome back box
  await load('new-fast', { saved: pack1 });
  let v = await fr.evaluate(() => !document.getElementById('veil').hidden), i3 = await info();
  check('F3 the main chunk opens with no Welcome back box', !v && i3.scr === i1.scr, 'box showing: ' + v + '; on ' + i3.scr);

  // 4 on into the lesson, then a reload in the middle: Welcome back shows, her place is kept
  const seen = {}; let packMax = 0, midDone = false, ended = false, tiles = null, stuck = '';
  guard = 0;
  while (!ended && guard++ < 2500) {
    const i = await info();
    if (i.extra && i.extra.kind) seen[i.extra.d + '-' + i.extra.i + '-' + i.extra.kind] = 1;
    if (i.extra && i.extra.step) seen[i.extra.step] = 1;
    const here = j => MID ? !!j.extra && j.extra.step === MID : j.scr === 'door' && j.extra.d === 1 && j.extra.i === 3;
    if (!midDone && here(i)) {
      midDone = true; await fr.evaluate(() => App.flush()); await sleep(60);
      const pk = (await msgs()).filter(m => m.type === 'save').pop().save;
      await load('new-fast', { saved: pk });
      const vv = await fr.evaluate(() => !document.getElementById('veil').hidden), j = await info();
      await act('#veilBtn'); await sleep(40);
      const gone = await fr.evaluate(() => document.getElementById('veil').hidden);
      check('F4 a reload in the middle shows Welcome back and keeps her place', vv && gone && here(j), 'box showing: ' + vv + '; closes: ' + gone + '; back on ' + (MID ? j.extra.step : 'door ' + (j.extra.d + 1) + ' step ' + (j.extra.i + 1)));
      continue;
    }
    if (i.scr === 'e-done') { ended = true; break; }
    if (i.scr === 'x-menu') {
      if (!tiles) { tiles = await fr.$$eval('#stage .tile', a => a.map(e => e.getAttribute('data-arg'))); seen.tiles = tiles.length; }
      if (tiles.length) { await act('.tile[data-arg="' + tiles.shift() + '"]'); continue; }
      await act('#endBtn'); continue;
    }
    const r = await auto();
    if (r === 'none') { if (/^x-/.test(i.scr)) { await act('[data-act="back"]'); continue; } stuck = 'nothing to do on ' + i.scr; break; }
    if (r) { stuck = r + ' on ' + i.scr; break; }
    await sleep(12);
  }
  await sleep(150);
  const all4 = await msgs(); all4.filter(m => m.type === 'save').forEach(m => { packMax = Math.max(packMax, JSON.stringify(m.save).length); });
  const missed = want.filter(k => !seen[k]), xs = await fr.evaluate(() => Lesson.extras.length);
  check('F5 every step in the lesson\'s own list is reached', !stuck && missed.length === 0 && seen.tiles === xs, want.length + ' steps in the list, ' + missed.length + ' not reached ' + missed.slice(0, 4).join(' ') + '; activities offered ' + seen.tiles + ' of ' + xs + (stuck ? '; STUCK: ' + stuck : ''));
  const end = all4.filter(m => m.type === 'end'), e = end[0] || {}, nQ = await fr.evaluate(() => STRINGS.end.qs.length);
  const okEnd = end.length === 1 && Array.isArray(e.answers) && e.answers.length === nQ && nQ === 5 && e.answers.every(a => a >= 0 && a <= 3) && Array.isArray(e.felt) && e.felt.length === 3 && e.felt.every(a => a >= 0 && a <= 2) && e.enjoy >= 0 && e.enjoy <= 2;
  check('F6 the end sends five answers, three how-did-it-go answers and the enjoyment answer, once', ended && okEnd, 'end messages ' + end.length + ': ' + JSON.stringify({ answers: e.answers, felt: e.felt, enjoy: e.enjoy }));
  check('F7 the saved copy stays small', packMax > 0 && packMax < 6000, 'largest saved copy ' + packMax + ' characters (limit 6000)');
  check('F8 every message carries the lesson name and the hour flag', all4.length >= 3 && all4.every(m => m.hour === 1 && m.lesson === all4[0].lesson && !!m.lesson), all4.length + ' messages for ' + all4[0].lesson);
  check('F9 no page errors', errs.length === 0, errs.length + ' errors ' + errs.slice(0, 2).join(' | '));
  console.log(out.join('\n')); console.log(all ? 'ALL FRAME CHECKS PASS' : 'FRAME CHECKS FAILED');
  await b.close(); process.exit(all ? 0 : 1);
})().catch(e => { console.error('FRAME CHECKS FAILED', e); process.exit(1); });
