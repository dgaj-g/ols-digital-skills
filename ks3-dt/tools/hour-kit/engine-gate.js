/* ENGINE GATE (V117, J1 L7; V118 adds J2 L7 Chart Crimes): the platform's Engines.hour talks to a kit lesson page correctly.
   Loads platform/engines.js into a blank headless page with a small App stub, mounts Engines.hour
   with the j1-07 config, then the j2-07, j3-08, j1-08, j2-08, j3-09, j1-09, j2-09, j3-10, j1-10 and j2-10 configs, posts messages FROM the frame, and checks what the engine did.
   Controls (each must FAIL): engines.js with Engines.hour cut out; an engine that ignores the lesson filter.
   Also checks staff.js counts the enjoy answers for 'hour' chunks.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/engine-gate.js */
'use strict';
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer');
const PLAT = path.join(__dirname, '..', '..', 'platform');
const SRC = fs.readFileSync(path.join(PLAT, 'engines.js'), 'utf8');
const CFGS = [{ page: 'assets/switches/hour.html', key: 'switches', lesson: 'j1-07' },
              { page: 'assets/charts/hour.html', key: 'charts', lesson: 'j2-07' },
              { page: 'assets/intern/hour.html', key: 'intern', lesson: 'j3-08' },
              { page: 'assets/pixels/hour.html', key: 'pixels', lesson: 'j1-08' },
              { page: 'assets/bakesale/hour.html', key: 'bakesale', lesson: 'j2-08' },
              { page: 'assets/tribunal/hour.html', key: 'tribunal', lesson: 'j3-09' },
              { page: 'assets/booth/hour.html', key: 'booth', lesson: 'j1-09' },
              { page: 'assets/quest/hour.html', key: 'quest', lesson: 'j2-09' },
              { page: 'assets/client/hour.html', key: 'client', lesson: 'j3-10' },
              { page: 'assets/packet/hour.html', key: 'packet', lesson: 'j1-10' },
              { page: 'assets/outbreak/hour.html', key: 'outbreak', lesson: 'j2-10' }];

function cutHour(src) {
  const a = src.indexOf('  Engines.hour = {');
  const b = src.indexOf('})(window);', a);
  if (a < 0 || b < 0) return src;
  return src.slice(0, a) + src.slice(b);
}
function noFilter(src) {
  return src.replace("|| m.hour !== 1 || m.lesson !== cfg.lesson) return;", '|| m.hour !== 1) return;');
}

async function run(browser, src, CFG) {
  const page = await browser.newPage();
  await page.setContent('<!doctype html><html><body><div id="host"></div></body></html>');
  await page.evaluate((key) => {
    window.LOG = { asset: [], saves: 0, exits: [], next: 0 };
    window.App = {
      esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
      state: { email: 'test.pupil@example.org', draft: { [key]: { door: 2 } }, resets: {} },
      asset: p => { LOG.asset.push(p); return 'about:blank'; },
      submitExit: (o, cb) => { LOG.exits.push(o); cb && cb(); }
    };
  }, CFG.key);
  await page.addScriptTag({ content: src });
  return page.evaluate(async (CFG) => {
    const out = [];
    const ok = (name, pass) => out.push([name, !!pass]);
    ok('Engines.hour exists', window.Engines && Engines.hour && typeof Engines.hour.mount === 'function');
    if (!(window.Engines && Engines.hour)) return out;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const ctx = { review: false, lessonEntry: { num: 7 }, saveEvent: () => { LOG.saves++; }, next: () => { LOG.next++; } };
    const chunk = { id: 'hour-first', engine: 'hour', title: 'One switch', config: Object.assign({ first: 1, loading: 'Opening the lesson.' }, CFG) };
    Engines.hour.mount(document.getElementById('host'), chunk, ctx);
    const fr = document.querySelector('#host iframe');
    ok('the frame carries the see-frame class (corner help hidden)', fr && fr.classList.contains('see-frame'));
    ok('the page is config.page', LOG.asset[0] === CFG.page);
    let place = {};
    try { place = JSON.parse(decodeURIComponent(fr.src.split('#')[1] || '{}')); } catch (e) {}
    ok('the place has who, first and her saved draft[key]', place.who && place.first === 1 && place.saved && place.saved.door === 2);
    await wait(150);
    const post = m => fr.contentWindow.eval('parent.postMessage(' + JSON.stringify(m) + ', "*")');
    post({ hour: 1, lesson: CFG.lesson, type: 'save', save: { door: 3 } }); await wait(80);
    ok('a save lands in draft[config.key]', App.state.draft[CFG.key].door === 3 && LOG.saves === 1);
    post({ hour: 1, lesson: CFG.lesson === 'j1-07' ? 'j2-07' : 'j1-07', type: 'save', save: { door: 9 } }); await wait(80);
    ok('another lesson\'s message is ignored', App.state.draft[CFG.key].door === 3 && LOG.saves === 1);
    post({ see: 1, type: 'save', save: { door: 8 } }); await wait(80);
    ok('a see-engine message is ignored', App.state.draft[CFG.key].door === 3 && LOG.saves === 1);
    window.parent.postMessage({ hour: 1, lesson: CFG.lesson, type: 'save', save: { door: 7 } }, '*'); await wait(80);
    ok('a message not from the frame is ignored', App.state.draft[CFG.key].door === 3);
    post({ hour: 1, lesson: CFG.lesson, type: 'end', answers: [0, 1, 0, 2, 0, 9], felt: [2, 1, 5], enjoy: 2 }); await wait(80);
    post({ hour: 1, lesson: CFG.lesson, type: 'end', answers: [1, 1, 1, 1, 1], felt: [0, 0, 0], enjoy: 0 }); await wait(80);
    const x = LOG.exits[0] || {};
    ok('end is filed once', LOG.exits.length === 1);
    ok('end answers are the first five', JSON.stringify(x.answers) === '[0,1,0,2,0]');
    ok('felt and enjoy go in as 210 and e2', x.selfEval && x.selfEval.conf === '210' && x.selfEval.diff === 'e2');
    post({ hour: 1, lesson: CFG.lesson, type: 'badge' }); await wait(60);
    ok('a badge message does nothing', LOG.next === 0 && LOG.exits.length === 1);
    post({ hour: 1, lesson: CFG.lesson, type: 'done' }); await wait(80);
    ok('done moves on once', LOG.next === 1);
    post({ hour: 1, lesson: CFG.lesson, type: 'done' }); await wait(80);
    ok('done is not heard twice', LOG.next === 1);
    /* review mode: nothing saved, nothing filed */
    const before = LOG.saves;
    const ctx2 = { review: true, lessonEntry: { num: 7 }, saveEvent: () => { LOG.saves++; }, next: () => {} };
    document.getElementById('host').innerHTML = '';
    Engines.hour.mount(document.getElementById('host'), { id: 'hour', engine: 'hour', title: 'Switches & Secrets', config: CFG }, ctx2);
    const fr2 = document.querySelector('#host iframe');
    await wait(150);
    fr2.contentWindow.eval('parent.postMessage(' + JSON.stringify({ hour: 1, lesson: CFG.lesson, type: 'save', save: { door: 5 } }) + ', "*")'); await wait(80);
    ok('review mode saves nothing', LOG.saves === before && App.state.draft[CFG.key].door === 3);
    let p2 = {}; try { p2 = JSON.parse(decodeURIComponent(fr2.src.split('#')[1] || '{}')); } catch (e) {}
    ok('the main chunk has no first flag', !p2.first);
    return out;
  }, CFG);
}

(async () => {
  const browser = await puppeteer.launch({ headless: 'shell' });
  let bad = 0;
  for (const CFG of CFGS) {
    const real = await run(browser, SRC, CFG);
    for (const [n, p] of real) { console.log((p ? 'PASS  ' : 'FAIL  ') + CFG.lesson + ' ' + n); if (!p) bad++; }
    if (real.length < 15) { console.log('FAIL  ' + CFG.lesson + ' not every check ran (' + real.length + ')'); bad++; }
    const c1 = await run(browser, cutHour(SRC), CFG);
    const c1caught = c1.some(r => !r[1]);
    console.log((c1caught ? 'PASS  ' : 'FAIL  ') + CFG.lesson + ' control: engines.js without Engines.hour FAILS');
    if (!c1caught) bad++;
    const c2src = noFilter(SRC);
    const c2 = c2src === SRC ? [['mutation applied', false]] : await run(browser, c2src, CFG);
    const c2caught = c2src !== SRC && c2.some(r => !r[1]);
    console.log((c2caught ? 'PASS  ' : 'FAIL  ') + CFG.lesson + ' control: an engine without the lesson filter FAILS');
    if (!c2caught) bad++;
  }
  const staff = fs.readFileSync(path.join(PLAT, 'staff.js'), 'utf8');
  const sOk = /\(ch\.engine === 'see' \|\| ch\.engine === 'hour'\) && cfg\.enjoy/.test(staff);
  console.log((sOk ? 'PASS  ' : 'FAIL  ') + "staff.js counts the enjoy answers for 'hour' chunks"); if (!sOk) bad++;
  await browser.close();
  console.log(bad ? 'ENGINE GATE: ' + bad + ' FAILED' : 'ENGINE GATE: ALL PASS');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
