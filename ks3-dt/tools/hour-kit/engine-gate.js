/* ENGINE GATE (V117, J1 L7; V118 adds J2 L7 Chart Crimes): the platform's Engines.hour talks to a kit lesson page correctly.
   Loads platform/engines.js into a blank headless page with a small App stub, mounts Engines.hour
   with the j1-07 config, then the j2-07, j3-08, j1-08, j2-08, j3-09, j1-09, j2-09, j3-10, j1-10, j2-10, j3-11, j3-12, j1-11, j1-12, j2-11 and j2-12 configs, posts messages FROM the frame, and checks what the engine did.
   Controls (each must FAIL): engines.js with Engines.hour cut out; an engine that ignores the lesson filter; an engine that never carries, and one that waits for ever (the carry tests).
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
              { page: 'assets/walter/hour.html', key: 'walter', lesson: 'j1-11' },
               { page: 'assets/zadie/hour.html', key: 'zadie', lesson: 'j1-12' },
               { page: 'assets/gert/hour.html', key: 'gert', lesson: 'j2-11' },
               { page: 'assets/pinch/hour.html', key: 'pinch', lesson: 'j2-12' },
              { page: 'assets/outbreak/hour.html', key: 'outbreak', lesson: 'j2-10' },
              { page: 'assets/proto/hour.html', key: 'proto', lesson: 'j3-11' },
              { page: 'assets/gulp/hour.html', key: 'gulp', lesson: 'j3-12' },
              { page: 'assets/pearl/hour.html', key: 'pearl', lesson: 'j3-13' }];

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
    post({ hour: 1, lesson: CFG.lesson, type: 'end', answers: [0, 1, 0, 2, 0, 9], felt: [2, 1, 5], enjoy: 2, comment: '  ' + 'c'.repeat(70) }); await wait(80);
    post({ hour: 1, lesson: CFG.lesson, type: 'end', answers: [1, 1, 1, 1, 1], felt: [0, 0, 0], enjoy: 0 }); await wait(80);
    const x = LOG.exits[0] || {};
    ok('end is filed once', LOG.exits.length === 1);
    ok('end answers are the first five', JSON.stringify(x.answers) === '[0,1,0,2,0]');
    ok('her private comment goes in, trimmed to the 60 letters the server keeps', x.selfEval && x.selfEval.comment === 'c'.repeat(60));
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

/* CARRY (Version 134, J3 L11): config.carry brings a pupil's saved work from an earlier lesson into the page's place.
   Five cases: saved stories; a pupil with none; a failed call; a call that never answers; a lesson with no carry (which must not call at all). */
const CARRY = { lesson: '10', key: 'client', field: 'stories' };
async function carryCase(browser, src, kind) {
  const page = await browser.newPage();
  await page.setContent('<!doctype html><html><body><div id="host"></div></body></html>');
  await page.evaluate(kind => {
    window.CALLS = [];
    window.App = { esc: String, state: { email: 'test.pupil@example.org', draft: {} }, asset: () => 'about:blank', submitExit: () => {},
      call: (n, p) => { CALLS.push([n, p]); return kind === 'saved' ? Promise.resolve({ ok: true, draft: { client: { stories: [{ who: 1 }, { who: 2 }] } } }) : kind === 'none' ? Promise.resolve({ ok: true, draft: null }) : kind === 'failed' ? Promise.reject(new Error('lost')) : new Promise(() => {}); } };
  }, kind);
  await page.addScriptTag({ content: src });
  const r = await page.evaluate(async (carry, kind) => {
    const t = performance.now(), cfg = { page: 'assets/proto/hour.html', key: 'proto', lesson: 'j3-11' }; if (kind !== 'nocarry') cfg.carry = carry;
    Engines.hour.mount(document.getElementById('host'), { id: 'hour', engine: 'hour', title: 'x', config: cfg }, { review: false, lessonEntry: { num: 11 }, saveEvent: () => {}, next: () => {} });
    const f = document.querySelector('#host iframe'), now = !!f.getAttribute('src'); while (!f.getAttribute('src') && performance.now() - t < 5000) await new Promise(z => setTimeout(z, 50));
    let place = null; try { place = JSON.parse(decodeURIComponent(f.src.split('#')[1])); } catch (e) {}
    return { now, ms: performance.now() - t, carry: place && place.carry || null, opened: !!place, calls: CALLS };
  }, CARRY, kind);
  await page.close(); return r;
}
const CARRY_OK = {
  saved: r => r.opened && r.carry && r.carry.length === 2 && r.ms < 1000 && r.calls.length === 1 && r.calls[0][0] === 'loadDraft' && r.calls[0][1].lessonNum === '10',
  none: r => r.opened && !r.carry && r.ms < 1000, failed: r => r.opened && !r.carry && r.ms < 1000,
  silent: r => r.opened && !r.carry && r.ms > 3500 && r.ms < 5000, nocarry: r => r.now && !r.carry && r.calls.length === 0 };
async function carryTests(browser) {
  let bad = 0; const say = (p, t, r) => { console.log((p ? 'PASS  ' : 'FAIL  ') + 'j3-11 carry ' + t + (p ? '' : ' ' + JSON.stringify(r))); if (!p) bad++; };
  const mute = SRC.replace('place.carry = d[cfg.carry.field];', ';'), wait = SRC.replace('setTimeout(openPage, 4000);', '');
  const kinds = Object.keys(CARRY_OK), got = await Promise.all(kinds.map(k => carryCase(browser, SRC, k)).concat([carryCase(browser, mute, 'saved'), carryCase(browser, wait, 'silent')]));
  kinds.forEach((k, i) => say(CARRY_OK[k](got[i]), ({ saved: 'brings the saved stories', none: 'opens with none saved', failed: 'opens when the call fails', silent: 'opens inside 5 seconds when nothing answers', nocarry: 'is not used by the other lessons: they open at once and call nothing' })[k], got[i]));
  say(mute !== SRC && !CARRY_OK.saved(got[5]), 'control: an engine that drops the stories FAILS', got[5]); say(wait !== SRC && !CARRY_OK.silent(got[6]), 'control: an engine that waits for ever FAILS', got[6]);
  return bad;
}

/* FILM (Version 139, J3 L12): a page may send its pupil's finished film, for her teacher to play from the Live tab.
   It is sent once, with the lesson's own id; sent again once if the first call is lost; and never in review, never when too long, never by a lesson with no film setting. */
async function filmCase(browser, src, kind) {
  const page = await browser.newPage();
  await page.setContent('<!doctype html><html><body><div id="host"></div></body></html>');
  await page.evaluate(() => { window.App = { esc: String, state: { email: 'test.pupil@example.org', draft: {} }, asset: () => 'about:blank', submitExit: () => {} }; });
  await page.addScriptTag({ content: src });
  const r = await page.evaluate(async kind => {
    const real = window.setTimeout.bind(window), calls = [], wait = ms => new Promise(z => real(z, ms));
    window.setTimeout = (f, ms, ...a) => real(f, ms === 6000 ? 60 : ms, ...a);   /* the 6 second wait, made short */
    const cfg = { page: 'assets/gulp/hour.html', key: 'gulp', lesson: 'j3-12' }; if (kind !== 'nofilm') cfg.film = { page: 'x', title: 'Finished films' };
    Engines.hour.mount(document.getElementById('host'), { id: 'hour', engine: 'hour', title: 'x', config: cfg }, { review: kind === 'review', lesson: { id: 'j3-12' }, lessonEntry: { num: 12 }, saveEvent: () => {}, next: () => {},
      call: (n, p) => { calls.push([n, p]); return kind === 'lost' ? Promise.reject(new Error('lost')) : Promise.resolve({ ok: true, replaced: 0 }); } });
    await wait(120); const fr = document.querySelector('#host iframe');
    fr.contentWindow.eval('parent.postMessage(' + JSON.stringify({ hour: 1, lesson: 'j3-12', type: 'film', film: kind === 'long' ? 'f'.repeat(1001) : '{"v":1}' }) + ', "*")'); await wait(400); return calls;
  }, kind); await page.close(); return r;
}
const FILM_OK = { sent: c => c.length === 1 && c[0][0] === 'filmPut' && c[0][1].lessonId === 'j3-12' && c[0][1].film === '{"v":1}', lost: c => c.length === 2, review: c => c.length === 0, long: c => c.length === 0, nofilm: c => c.length === 0 };
async function filmTests(browser) {
  let bad = 0; const say = (p, t, r) => { console.log((p ? 'PASS  ' : 'FAIL  ') + 'j3-12 film ' + t + (p ? '' : ' ' + JSON.stringify(r).slice(0, 200))); if (!p) bad++; };
  const once = SRC.replace('sendFilm(m.film, 1);', 'sendFilm(m.film, 0);'), always = SRC.replace("m.type === 'film' && cfg.film && !ctx.review &&", "m.type === 'film' &&");
  const kinds = Object.keys(FILM_OK), got = await Promise.all(kinds.map(k => filmCase(browser, SRC, k)).concat([filmCase(browser, once, 'lost'), filmCase(browser, always, 'review'), filmCase(browser, always, 'nofilm')]));
  kinds.forEach((k, i) => say(FILM_OK[k](got[i]), ({ sent: 'is sent once with the lesson id', lost: 'is sent one more time when the first call is lost', review: 'is not sent in review', long: 'is not sent when it is too long', nofilm: 'is not sent by a lesson with no film setting' })[k], got[i]));
  say(once !== SRC && !FILM_OK.lost(got[5]), 'control: an engine that never tries again FAILS', got[5]); say(always !== SRC && !FILM_OK.review(got[6]) && !FILM_OK.nofilm(got[7]), 'control: an engine that always sends FAILS', got[7]);
  return bad;
}

(async () => {
  const browser = await puppeteer.launch({ headless: 'shell' });
  let bad = await carryTests(browser) + await filmTests(browser);
  const c2src = noFilter(SRC);   /* the lessons do not depend on each other, so they run side by side, four at a time */
  const runs = []; for (let i = 0; i < CFGS.length; i += 4) runs.push(...await Promise.all(CFGS.slice(i, i + 4).map(async CFG => [CFG].concat(await Promise.all([run(browser, SRC, CFG), run(browser, cutHour(SRC), CFG), c2src === SRC ? [['mutation applied', false]] : run(browser, c2src, CFG)])))));
  for (const [CFG, real, c1, c2] of runs) {
    for (const [n, p] of real) { console.log((p ? 'PASS  ' : 'FAIL  ') + CFG.lesson + ' ' + n); if (!p) bad++; }
    if (real.length < 15) { console.log('FAIL  ' + CFG.lesson + ' not every check ran (' + real.length + ')'); bad++; }
    const c1caught = c1.some(r => !r[1]);
    console.log((c1caught ? 'PASS  ' : 'FAIL  ') + CFG.lesson + ' control: engines.js without Engines.hour FAILS');
    if (!c1caught) bad++;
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
