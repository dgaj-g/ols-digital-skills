#!/usr/bin/env node
/* G5 — the staff page (SPEC §7, §3.8), driven through the page on the harness at 1280x800.
 * A teacher who is not the script owner opens the staff link (the owner is let in without the door); after the passcode they see no classes, because a
 * passcode teacher sees only the classes they made (v5, DECISIONS §18). The rest runs as the owner, who sees every class. A wrong passcode is refused and shows no tabs; the right one opens Classes / Topics / Rounds / Tracker / Export; the class link
 * is copied by its "Copy class link" button (the long link is not printed, v4) and a class the teacher made is deleted only on a second press (a class
 * they did not make is not in their list at all, v5); Topics locks Digital Data (the pupil's tile then says "Not opened yet" and has no Open) and opens it again (DECISIONS §16); the tracker shows a real pupil's marks and rating, and the two flags fire on synthetic records and stay silent
 * on a control record; every score carries its percentage and ratings show in the pupils' words; the graphs card and "What pupils said"
 * are drawn; a name opens that pupil's page (every answered question with its marks and percentage) and "Back to the tracker" returns;
 * a slow call pulses the button that started it, and the pulse is gone when it lands (v4); the CSV the Export button downloads has exactly SPEC §3.8's columns; nothing is wider than its box;
 * the build token is on the body but its footer shows only with ?build in the link (his ruling, 27 Sep 2026); no console errors.
 * v5: a named teacher goes straight in with no passcode, makes a class and sees only it; the owner sees it marked "made by <first name>";
 * the tracker's second column is "Last used" (Today hh:mm, or the date and "n days ago"), and the pupil page says "Last used: …".
 * CONTROLS (must fail): the control record made flag-worthy must show a flag (so silence is real), a stylesheet that
 * widens the tracker (and removes its scroll box) must be caught by the layout check, a single press of Delete must delete nothing, and the locked-tile check run on an open topic must not pass;
 * a teacher not on the named list must meet the passcode door.
 * Run: node s1-unit1/gates/g5-staff.js  (exit 0 = GREEN). Output: gates/out/g5-staff.txt */
'use strict';
const fs = require('fs'), path = require('path'), { spawn, execSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const DESIGN = process.env.S1U1_DESIGN || '/Users/damiengartland/Desktop/Claude Work/S1 Unit 1 Platform';
const puppeteer = require(path.join(execSync('npm root -g').toString().trim(), 'puppeteer'));
const Policy = require(path.join(ROOT, 'platform', 'sitpolicy.js'));
const BANK = require(path.join(DESIGN, 'content', 'bank_digital_data.js'));
const PORT = 8770, BASE = 'http://localhost:' + PORT, OWNER = 'dgartland021@c2ken.net', TEACHER = 'mcolleague@c2ken.net', NAMED = 'teacher3@c2ken.net', CLS = '11a-dt', T = 'digital-data';
const STORE = path.join(DESIGN, 'gates', 'g5-store.json');
const PASS = fs.readFileSync(path.join(DESIGN, 'STAFF_PASSCODE.txt'), 'utf8').split('\n').map((l) => l.trim()).filter(Boolean)[1];
const SPEC = fs.readFileSync(path.join(DESIGN, 'SPEC.md'), 'utf8');
const COLS = SPEC.match(/columns `([^`]+)`/)[1].split(',').map((c) => c.trim()).join(',');
const HIGH = "Thinks it's fine, isn't", LOW = "Doing fine, doesn't think so";
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const log = [], res = { pass: 0, fail: 0 };
function check(name, good, detail) { good ? res.pass++ : res.fail++; log.push((good ? 'PASS ' : 'FAIL ') + name + (detail != null && !good ? ' · ' + detail : '')); }
async function post(p, body, user) { const r = await fetch(BASE + p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-dev-user': user || OWNER }, body: JSON.stringify(body || {}) }); return r.json(); }
const api = (fn, body, user) => post('/api/' + fn, body, user);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// v6: round 1 holds only its own questions (from/upto, DECISIONS 19.7)
const inR1 = (q) => !q.from || q.from <= 1;
const x = BANK.stages.map((s) => s.questions.filter(inR1).reduce((t, q) => t + q.marks, 0)), nq = BANK.stages.map((s) => s.questions.filter(inR1).length);
const syn = (e, m) => ({ s: { 1: { a: nq[0], m: m[0], f: [], e: e[0] }, 2: { a: nq[1], m: m[1], f: [], e: e[1] }, 3: { a: nq[2], m: m[2], f: [], e: e[2] }, 4: { a: nq[3], m: m[3], f: [], e: e[3] } } });
const CONTROL_OK = syn([{ r: 3, t: [1] }, { r: 2, t: [1] }, { r: 4, t: [] }, { r: 1, t: [] }], [Math.ceil(x[0] * 0.5), Math.floor(x[1] * 0.74), x[2], 0]);
const CONTROL_BAD = syn([{ r: 4, t: [1] }, null, null, null], [Math.floor(x[0] * 0.2), 0, 0, 0]);
const LAYOUT = `(() => { const bad = []; if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('page scrolls sideways');
  document.querySelectorAll('header.bar, .card, .tabs, .srow, table, td, th, .btn, .chip, h1, h2, p').forEach((e) => { if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'auto') bad.push((e.className || e.tagName) + ' ' + e.scrollWidth + '>' + e.clientWidth); });
  return bad; })()`;
async function trackerRows(page) { return page.evaluate(() => [...document.querySelectorAll('table.track tr')].slice(1).map((tr) => ({ name: tr.querySelector('td').innerText.trim(), text: tr.innerText }))); }
async function clickTab(page, name) { await page.evaluate((n) => [...document.querySelectorAll('.tabs .tab')].find((b) => b.innerText.trim() === n).click(), name); await wait(400); }
(async () => {
  try { fs.unlinkSync(STORE); } catch (e) {}
  // v34: every topic now has activities, so this gate's own copy of the build has 1.9 emptied: the "no activities" line stays proved
  const TC = require('./test-catalogue'), CAT = STORE + '.cat';
  fs.writeFileSync(CAT + '.gs', TC.emptyInSource(fs.readFileSync(process.env.S1U1_CODE || path.join(DESIGN, 'deploy', 'Code.gs'), 'utf8')));
  fs.writeFileSync(CAT + '.html', TC.emptyInSource(fs.readFileSync(process.env.S1U1_INDEX || path.join(ROOT, 'server', 'Index.html'), 'utf8')));
  const srv = spawn('node', [path.join(ROOT, 'tools', 'dev-server.js'), String(PORT)], { env: Object.assign({}, process.env, { S1U1_STORE: STORE, S1U1_CODE: CAT + '.gs', S1U1_INDEX: CAT + '.html' }), stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((ok, no) => { srv.stdout.on('data', (d) => { if (/dev harness on/.test(d)) ok(); }); setTimeout(() => no(new Error('harness did not start')), 10000); });
  let browser;
  try {
    // ---- records: a class, one real pupil through stage 1 with a card, three synthetic pupils
    const made = await api('apiStaff', { op: 'create', name: '11A DT' });
    const born = await api('apiStaff', { op: 'topics', cls: CLS });
    check('a new class starts with Digital Data locked', born.ok && born.topics[0].open === false, JSON.stringify(born));
    await api('apiStaff', { op: 'setTopic', cls: CLS, topic: T, open: true });
    const P = 'pupil1@c2ken.net';
    await api('apiName', { cls: CLS, name: 'Aoife' }, P);
    await api('apiBoot', { cls: CLS }, P);
    const s = await api('apiStage', { cls: CLS, topic: T, round: 1, stage: 1 }, P);
    let m = 0; for (let i = 0; i < s.order.length; i++) { const r = await api('apiMark', { cls: CLS, topic: T, round: 1, qid: s.order[i], answer: Policy.answer(s.views[i], P + '|1'), idk: !!Policy.answer(s.views[i], P + '|1').idk }, P); m += r.r ? r.r.marks : 0; }
    const card = await api('apiEval', { cls: CLS, topic: T, round: 1, stage: 1, payload: { rating: 2, ticks: [0], stageNote: 'bit rate' } }, P);
    check('records made (class, pupil stage 1 ' + m + '/' + x[0] + ', card)', made.ok && card.ok, JSON.stringify([made, card]).slice(0, 200));
    const setRec = (e, name, R) => post('/__set', { script: { ['p:' + CLS + ':' + e]: JSON.stringify({ n: name, j: 1, o: {}, R: { 1: R } }) } });
    await setRec('flaghigh@c2ken.net', 'High', syn([{ r: 4, t: [1] }, { r: 3, t: [1] }, null, null], [Math.floor(x[0] * 0.49), Math.floor(x[1] * 0.2), 0, 0]));
    await setRec('flaglow@c2ken.net', 'Low', syn([{ r: 1, t: [0] }, { r: 2, t: [0] }, null, null], [Math.ceil(x[0] * 0.75), x[1], 0, 0]));
    await setRec('control@c2ken.net', 'Control', CONTROL_OK);
    const sixAgo = new Date(); sixAgo.setDate(sixAgo.getDate() - 6); sixAgo.setHours(10, 5, 0, 0); // "last used" 6 days ago, for the date form
    await post('/__set', { script: { ['s:' + CLS + ':flaghigh@c2ken.net']: String(Math.floor((sixAgo.getTime() - 1767225600000) / 60000)) } });
    // ---- the page
    browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 60000 });
    const page = await browser.newPage(), errs = [];
    await page.setViewport({ width: 1280, height: 800 });
    page.on('console', (c) => { if (c.type() === 'error') errs.push('console: ' + c.text()); });
    page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    page.on('response', (r) => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
    await page.evaluateOnNewDocument(() => { window.__clip = null; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.__clip = t; return Promise.resolve(); } } }); } catch (e) {} window.prompt = (a, b) => { window.__clip = b; return null; }; });
    await page.evaluateOnNewDocument(() => { const o = URL.createObjectURL; URL.createObjectURL = (b) => { window.__blob = b; return o.call(URL, b); }; });
    await page.goto(BASE + '/?as=' + encodeURIComponent(TEACHER), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#pw', { timeout: 15000 });
    const tok = await page.evaluate(() => ({ b: document.body.dataset.build, f: (document.querySelector('.build') || {}).innerText || '' }));
    check('door: passcode box, no tabs; build token on the body, no build footer', !(await page.$('.tabs')) && /^s1u1-/.test(tok.b || '') && tok.f === '', JSON.stringify(tok));
    const pb = await browser.newPage(); await pb.goto(BASE + '/?build&as=' + encodeURIComponent(TEACHER), { waitUntil: 'domcontentloaded' }); await pb.waitForSelector('#pw', { timeout: 15000 });
    const tokB = await pb.evaluate(() => (document.querySelector('.build') || {}).innerText || ''); await pb.close();
    check('with ?build in the link the footer shows the token', tokB.trim() === tok.b, tokB);
    await page.type('#pw', 'not-the-passcode'); await page.click('#enter'); await wait(700);
    const err1 = await page.evaluate(() => (document.getElementById('err') || {}).innerText || '');
    check('wrong passcode refused: "Passcode not recognised." and no tabs', err1.trim() === 'Passcode not recognised.' && !(await page.$('.tabs')), err1);
    await page.click('#pw', { clickCount: 3 }); await page.type('#pw', PASS); await page.click('#enter');
    await page.waitForSelector('.tabs', { timeout: 10000 });
    const tabs = await page.evaluate(() => [...document.querySelectorAll('.tabs .tab')].map((b) => b.innerText.trim()).join('|'));
    check('right passcode opens the seven tabs (v11 adds Activities and Topic checks)', tabs === 'Classes|Topics|Activities|Topic checks|Rounds|Tracker|Export', tabs);
    const tNone = await page.evaluate(() => ({ t: document.getElementById('app').innerText, n: document.querySelectorAll('ul.clist li').length }));
    check('Classes: a passcode teacher who has made no class sees "No classes yet. Add one below." and not the owner\'s 11A DT', tNone.n === 0 && tNone.t.indexOf('No classes yet. Add one below.') !== -1 && tNone.t.indexOf('11A DT') === -1, JSON.stringify(tNone).slice(0, 200));
    const tTrack = await api('apiStaff', { op: 'tracker', cls: CLS }, TEACHER);
    check('a passcode teacher asking for the owner\'s tracker gets "unknown-class"', !tTrack.ok && tTrack.error === 'unknown-class', JSON.stringify(tTrack).slice(0, 120));
    // ---- the owner: straight in, sees every class
    await page.goto(BASE + '/?as=' + encodeURIComponent(OWNER), { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.tabs', { timeout: 15000 });
    const clsText = await page.evaluate(() => document.getElementById('app').innerText);
    const li = await page.evaluate(() => [...document.querySelectorAll('ul.clist li')].map((l) => ({ s: l.dataset.s, b: l.querySelector('b').innerText, copy: !!l.querySelector('[data-copy]'), del: !!l.querySelector('[data-del]') })));
    check('Classes: one line "11A DT · 4 pupils · created <date>" with Copy class link; the long link is not printed', li.length === 1 && /^11A DT · 4 pupils · created \d{1,2} \w{3,4} \d{4}$/.test(li[0].b) && li[0].copy && !/\?class=/.test(clsText), JSON.stringify(li) + ' · ' + clsText.slice(0, 200));
    check('Classes: the owner\'s own class has Delete and no "made by"', li.length === 1 && li[0].del && !/made by/.test(li[0].b), JSON.stringify(li));
    await page.click('ul.clist li [data-copy]'); await wait(300);
    const clip = await page.evaluate(() => ({ c: window.__clip, t: (document.getElementById('toast') || {}).innerText || '' }));
    check('Classes: Copy class link puts …?class=11a-dt on the clipboard and says "Class link copied."', /^http:\/\/localhost:\d+\/?.*\?class=11a-dt$/.test(clip.c || '') && clip.t.trim() === 'Class link copied.', JSON.stringify(clip));
    check('Classes: says a new class starts locked', clsText.indexOf('A new class starts with its topics locked. Open them on the Topics tab.') !== -1, clsText.slice(-200));
    let lay = await page.evaluate(LAYOUT); check('Classes: nothing wider than its box', lay.length === 0, lay.join(' | '));
    // ---- Topics: lock, see the pupil's tile, open again
    const topicRows = () => page.evaluate(() => [...document.querySelectorAll('.tlist .trow')].map((r) => r.innerText.replace(/\s+/g, ' ').trim()));
    const pupilTile = async () => { const pp = await browser.newPage(); await pp.setViewport({ width: 1280, height: 800 }); pp.on('pageerror', (e) => errs.push('pupil pageerror: ' + e.message));
      await pp.goto(BASE + '/?class=' + CLS + '&as=' + encodeURIComponent(P), { waitUntil: 'domcontentloaded' }); await pp.waitForFunction(() => App.t.cur().screen === 'home', { timeout: 15000 });
      const t = await pp.evaluate(() => ({ text: document.querySelector('.tiles .topic').innerText.replace(/\s+/g, ' '), open: !!document.querySelector('.tiles .topic [data-open="digital-data"]'), sw: (document.querySelectorAll('.tiles .topic')[1] || {}).innerText.replace(/\s+/g, ' '), swOpen: !!document.querySelector('.tiles .topic [data-open="software"]'), db: ((document.querySelectorAll('.tiles .topic')[2] || {}).innerText || '').replace(/\s+/g, ' '), ss: ((document.querySelectorAll('.tiles .topic')[3] || {}).innerText || '').replace(/\s+/g, ' '), newOpen: !!document.querySelector('.tiles .topic [data-open="databases"], .tiles .topic [data-open="spreadsheets"]') })); await pp.close(); return t; };
    const lockedTile = (t) => /Not opened yet/.test(t.text) && /Your teacher opens topics in class\./.test(t.text) && !t.open;
    await clickTab(page, 'Topics'); await page.waitForSelector('.tlist', { timeout: 10000 });
    let tr = await topicRows();
    check('Topics: nine rows; Digital Data "Open" with a Lock button; Software, Database applications, Spreadsheet applications and (v11) the other five "Locked" with an Open button', tr.length === 9 && /^1\.1 Digital data Open Lock$/.test(tr[0]) && /^1\.2 Software Locked Open$/.test(tr[1]) && /^1\.3 Database applications Locked Open$/.test(tr[2]) && /^1\.4 Spreadsheet applications Locked Open$/.test(tr[3]) && /^1\.5 Computer hardware Locked Open$/.test(tr[4]) && tr.slice(4).every((r) => /Locked Open$/.test(r)) && (await page.$$('[data-t]')).length === 9, tr.join(' | ') + ' · buttons ' + (await page.$$eval('[data-t]', (b) => b.map((e) => e.outerHTML).join(' '))));
    const tText = await page.evaluate(() => document.getElementById('app').innerText);
    check('Topics: the note "Pupils see locked topics as “Not opened yet”."', tText.indexOf('Pupils see locked topics as “Not opened yet”.') !== -1, tText.slice(0, 300));
    lay = await page.evaluate(LAYOUT); check('Topics: nothing wider than its box', lay.length === 0, lay.join(' | '));
    const openTile = await pupilTile();
    check('CONTROL the locked-tile check, run on the open topic, does not pass', !lockedTile(openTile) && openTile.open, JSON.stringify(openTile));
    await page.click('[data-t="digital-data"]'); await page.waitForFunction(() => /Locked/.test((document.querySelector('.tlist .trow') || {}).innerText || ''), { timeout: 10000 });
    tr = await topicRows();
    check('Topics: Lock pressed -> "Locked" with an Open button', /^1\.1 Digital data Locked Open$/.test(tr[0]), tr[0]);
    try { await page.screenshot({ path: path.join(OUT, 'g5-topics.png') }); } catch (e) {}
    const shutTile = await pupilTile();
    check('pupil home: the locked tile says "Not opened yet" / "Your teacher opens topics in class." and has no Open', lockedTile(shutTile), JSON.stringify(shutTile));
    const refused = await api('apiStage', { cls: CLS, topic: T, round: 1, stage: 1 }, P);
    check('pupil: a stage of the locked topic is refused', !refused.ok && refused.error === 'locked', JSON.stringify(refused).slice(0, 120));
    await page.click('[data-t="digital-data"]'); await page.waitForFunction(() => /Open Lock$/.test(((document.querySelector('.tlist .trow') || {}).innerText || '').replace(/\s+/g, ' ').trim()), { timeout: 10000 });
    const backTile = await pupilTile();
    check('Topics: Open pressed -> the pupil tile has Open again', !lockedTile(backTile) && backTile.open, JSON.stringify(backTile));
    // ---- v6: Software opens on its own; the pupil sees a second live tile; the staff topic picker switches the tracker
    check('CONTROL pupil home: Software, still locked, has no Open on its tile', !backTile.swOpen && /Not opened yet/.test(backTile.sw), JSON.stringify(backTile));
    check('pupil home (v7): the third and fourth tiles are Database applications and Spreadsheet applications, both "Not opened yet" with no Open', /Database applications/.test(backTile.db) && /Spreadsheet applications/.test(backTile.ss) && /Not opened yet/.test(backTile.db) && /Not opened yet/.test(backTile.ss) && !backTile.newOpen, JSON.stringify(backTile));
    await page.click('[data-t="software"]'); await page.waitForFunction(() => /Open Lock$/.test((([...document.querySelectorAll('.tlist .trow')][1] || {}).innerText || '').replace(/\s+/g, ' ').trim()), { timeout: 10000 });
    tr = await topicRows();
    check('Topics: Software Open pressed -> "1.2 Software Open Lock"; Digital Data unchanged', /^1\.2 Software Open Lock$/.test(tr[1]) && /^1\.1 Digital data Open Lock$/.test(tr[0]), tr.slice(0, 2).join(' | '));
    const swTile = await pupilTile();
    check('pupil home (v13): the Software tile has Open and reads "1 slide set · 5 activities · exam questions" and "Exam questions: Round 1 · not started"; Digital data (v21) reads "1 slide set · 5 activities · exam questions"', /1 slide set · 5 activities · exam questions/.test(swTile.text) && swTile.swOpen && /1 slide set · 5 activities · exam questions/.test(swTile.sw) && /Exam questions: Round 1 · not started/.test(swTile.sw) && swTile.open, JSON.stringify(swTile));
    await clickTab(page, 'Tracker'); await page.waitForSelector('table.track', { timeout: 10000 });
    const h1 = () => page.evaluate(() => (document.querySelector('h1') || {}).innerText || '');
    const pk = await page.evaluate(() => { const q = document.getElementById('tq'); return q ? [...q.options].map((o) => o.value + '=' + o.text).join('|') : null; });
    let h1t = await h1();
    check('Tracker: a Topic picker lists the nine topics (v34); the heading names Digital data', pk === 'digital-data=Digital data|software=Software|databases=Database applications|spreadsheets=Spreadsheet applications|hardware=Computer hardware|networks=Network technologies|cyberspace=Cyberspace, network security and data transfer|cloud=Cloud computing|impact=Ethical, legal and environmental impact' && /· Digital data ·/.test(h1t) && !/Software/.test(h1t), pk + ' · ' + h1t);
    await page.select('#tq', 'software'); await page.waitForFunction(() => /· Software ·/.test((document.querySelector('h1') || {}).innerText || ''), { timeout: 10000 }).catch(() => {});
    h1t = await h1();
    const swRows = await trackerRows(page);
    check('Tracker: picking Software -> "Tracker · <class> · Software · Round 1", the picker still on Software, 4 pupils', /^Tracker · .+ · Software · Round 1$/.test(h1t) && (await page.$eval('#tq', (e) => e.value)) === 'software' && swRows.length === 4, h1t + ' · rows ' + swRows.length);
    await page.select('#tq', 'digital-data'); await page.waitForFunction(() => /· Digital data ·/.test((document.querySelector('h1') || {}).innerText || ''), { timeout: 10000 }).catch(() => {});
    check('Tracker: picking Digital data again -> its heading is back', /· Digital data ·/.test(await h1()), await h1());
    await clickTab(page, 'Topics'); await page.waitForSelector('.tlist', { timeout: 10000 });
    await clickTab(page, 'Rounds');
    const rText = await page.evaluate(() => document.getElementById('app').innerText);
    check('Rounds: "Digital data · Round 1 open" and the two open buttons', /Digital data · Round 1 open/.test(rText) && /Open round 2 for the class/.test(rText) && /Open round 2 for one pupil/.test(rText), rText.slice(0, 300));
    lay = await page.evaluate(LAYOUT); check('Rounds: nothing wider than its box', lay.length === 0, lay.join(' | '));
    await clickTab(page, 'Tracker');
    await page.waitForSelector('table.track', { timeout: 10000 });
    let rows = await trackerRows(page); const row = (n) => rows.find((r) => r.name === n) || { text: '' };
    const lu = await page.evaluate(() => ({ th: [...document.querySelectorAll('table.track th')].map((t) => t.innerText.trim()), td: [...document.querySelectorAll('table.track tr')].slice(1).map((tr) => [tr.children[0].innerText.trim(), tr.children[1].innerText.replace(/\s+/g, ' ').trim()]) }));
    const luOf = (n) => (lu.td.find((r) => r[0] === n) || [])[1] || '';
    check('Tracker: the second column is "Last used"', lu.th[1] === 'Last used' && lu.th.filter((t) => t === 'Last used').length === 1, lu.th.join('|'));
    check('Tracker: Aoife, who used it just now, reads "Today hh:mm"', /^Today \d\d:\d\d$/.test(luOf('Aoife')), luOf('Aoife'));
    check('Tracker: High, last used 6 days ago, reads "<day> <date> <month> hh:mm 6 days ago"', /^\w{3} \d{1,2} \w{3,4} \d\d:\d\d 6 days ago$/.test(luOf('High')), luOf('High'));
    check('Tracker: a pupil never seen reads "—"', luOf('Low') === '—', luOf('Low'));
    const pcA = Math.round(100 * m / x[0]), RATE2 = "I got some, but I'm not sure why";
    check('Tracker: the real pupil shows ' + m + '/' + x[0] + ' · ' + pcA + '% and her rating in words, never "rating 2"', row('Aoife').text.indexOf(m + '/' + x[0] + ' · ' + pcA + '%') !== -1 && row('Aoife').text.indexOf(RATE2) !== -1 && !/rating \d/i.test(row('Aoife').text), row('Aoife').text.replace(/\s+/g, ' ').slice(0, 200));
    const said = await page.evaluate(() => { const c = document.querySelector('.card.said'); return c ? [...c.querySelectorAll('.ev')].map((e) => e.innerText.replace(/\s+/g, ' ')) : null; });
    check('Tracker: "What pupils said" shows Aoife\'s card: her rating words, the ticks she left, her note "bit rate"', !!said && said.some((e) => /^Aoife/.test(e) && e.indexOf(RATE2) !== -1 && /Did not tick: |Ticked all of these/.test(e) && /Note: “bit rate”/.test(e)), JSON.stringify(said).slice(0, 400));
    const gr = await page.evaluate(() => { const c = document.querySelector('.charts'); return c ? { h: [...c.querySelectorAll('h3')].map((x) => x.innerText.trim()), bars: c.querySelectorAll('.hb').length, cols: c.querySelectorAll('.cb').length, text: c.innerText.replace(/\s+/g, ' ') } : null; });
    check('Tracker: the graphs card has its three charts (average by stage, ratings, spread) with bars drawn', !!gr && gr.h.join('|') === 'Average score in each stage|How pupils rated each stage|Spread of total scores' && gr.bars >= 4 && gr.cols >= 1 && /\d+%/.test(gr.text), JSON.stringify(gr).slice(0, 300));
    const fits = await page.evaluate(() => { const t = document.querySelector('.tscroll'); return t ? t.scrollWidth <= t.clientWidth + 1 : false; });
    check('Tracker: the table fits a desktop window without scrolling sideways', fits);
    check('Tracker: "' + HIGH + '" fires on the High record', row('High').text.indexOf(HIGH) !== -1 && row('High').text.indexOf(LOW) === -1, row('High').text.replace(/\s+/g, ' ').slice(0, 200));
    check('Tracker: "' + LOW + '" fires on the Low record', row('Low').text.indexOf(LOW) !== -1 && row('Low').text.indexOf(HIGH) === -1, row('Low').text.replace(/\s+/g, ' ').slice(0, 200));
    check('Tracker: the control record (rating 3 at 50%, 2 at 74%, 4 at 100%, 1 at 0%) shows no flag', row('Control').text && row('Control').text.indexOf(HIGH) === -1 && row('Control').text.indexOf(LOW) === -1, row('Control').text.replace(/\s+/g, ' ').slice(0, 200));
    lay = await page.evaluate(LAYOUT); check('Tracker: nothing wider than its box', lay.length === 0, lay.join(' | '));
    try { await page.screenshot({ path: path.join(OUT, 'g5-tracker.png') }); } catch (e) {}
    try { await page.evaluate(() => document.querySelector('.card.said').scrollIntoView()); await wait(300); await page.screenshot({ path: path.join(OUT, 'g5-said.png') }); await page.evaluate(() => window.scrollTo(0, 0)); } catch (e) {}
    // ---- one pupil's page
    await page.evaluate(() => [...document.querySelectorAll('table.track [data-p]')].find((x) => x.innerText.trim() === 'Aoife').click());
    await page.waitForSelector('#back', { timeout: 10000 });
    const pp = await page.evaluate(() => ({ text: document.getElementById('app').innerText, qrows: [...document.querySelectorAll('table.qs tr')].slice(1).map((tr) => [...tr.children].map((td) => td.innerText.replace(/\s+/g, ' ').trim())) }));
    check('Pupil page: "Aoife · Round 1", Back to the tracker, her total with its %, "Their card" with her rating words', /Aoife · Round 1/.test(pp.text) && /Back to the tracker/.test(pp.text) && pp.text.indexOf('Total: ' + m + '/' + x[0] + ' · ' + pcA + '%') !== -1 && /Their card/.test(pp.text) && pp.text.indexOf(RATE2) !== -1, pp.text.replace(/\s+/g, ' ').slice(0, 300));
    check('Pupil page: one row per answered stage 1 question (' + nq[0] + '), each with the question, her answer and "m/x · p%"', pp.qrows.length === nq[0] && pp.qrows.every((r) => r.length === 3 && r[0].length > 8 && r[1].length > 0 && /^\d+\/\d+ · \d+%$/.test(r[2])), JSON.stringify(pp.qrows.filter((r) => !(r.length === 3 && /^\d+\/\d+ · \d+%$/.test(r[2]))).slice(0, 3)));
    check('Pupil page: "Last used: Today hh:mm" under the heading', /Last used: Today \d\d:\d\d/.test(pp.text), (pp.text.match(/Last used[^\n]*/) || [''])[0]);
    check('Pupil page: stages not started say "Not answered yet: n questions."', (pp.text.match(/Not answered yet: \d+ questions\./g) || []).length === 3, (pp.text.match(/Not answered yet[^\n]*/g) || []).join(' | '));
    lay = await page.evaluate(LAYOUT); check('Pupil page: nothing wider than its box', lay.length === 0, lay.join(' | '));
    await wait(900); try { // the pupil page shows right answers: its pictures stay in the private folder, never the repo
      await page.screenshot({ path: path.join(DESIGN, 'gates', 'g5-pupil.png') }); await page.evaluate(() => { const q = document.querySelector('table.qs'); if (q) q.scrollIntoView(); }); await wait(300); await page.screenshot({ path: path.join(DESIGN, 'gates', 'g5-pupil-answers.png') }); } catch (e) {}
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click('#back'); await page.waitForSelector('table.track:not(.qs)', { timeout: 10000 });
    check('Pupil page: Back to the tracker returns to the tracker', (await trackerRows(page)).length === 4);
    // ---- the busy pulse: a slow call pulses the button that started it, and stops when the call lands
    await page.evaluate(() => { window.__f = window.fetch; window.fetch = (...a) => new Promise((r) => setTimeout(() => r(window.__f(...a)), 1500)); });
    await page.evaluate(() => [...document.querySelectorAll('.tabs .tab')].find((b) => b.innerText.trim() === 'Rounds').click()); await wait(400);
    const busy = await page.evaluate(() => { const b = document.querySelector('.busy'); return b ? { t: b.innerText.trim(), a: getComputedStyle(b).animationName, aria: b.getAttribute('aria-busy') } : null; });
    check('Pulse: during a slow call the Rounds tab pulses (class busy, animation "busy", aria-busy)', !!busy && busy.t === 'Rounds' && busy.a === 'busy' && busy.aria === 'true', JSON.stringify(busy));
    await page.waitForFunction(() => /Digital data · Round 1 open/.test(document.getElementById('app').innerText), { timeout: 15000 }); await wait(300);
    const after = await page.evaluate(() => document.querySelectorAll('.busy, [aria-busy]').length);
    check('Pulse: gone once the call lands', after === 0, after + ' still pulsing');
    // v25: a drop-down pulses too while its answer is on the way (the topic picker, then back again)
    { const other = await page.evaluate(() => { const s = document.querySelector('#tq'); if (!s) return null; const was = s.value, o = [...s.options].find((x) => x.value !== was); return o ? { was, to: o.value } : null; });
      check('Pulse: the Rounds tab has a topic drop-down with another topic to pick', !!other);
      if (other) { await page.select('#tq', other.to); await wait(400);
        const b2 = await page.evaluate(() => { const b = document.querySelector('.busy'); return b ? { id: b.id, a: getComputedStyle(b).animationName, aria: b.getAttribute('aria-busy') } : null; });
        check('Pulse: during a slow call the topic drop-down pulses', !!b2 && b2.id === 'tq' && b2.a === 'busy' && b2.aria === 'true', JSON.stringify(b2));
        const still = async () => { await wait(1800); return page.waitForFunction(() => !document.querySelector('.busy, [aria-busy]'), { timeout: 8000 }).then(() => true, () => false); }; // the tab makes two calls, one after the other
        check('Pulse: the drop-down stops once the calls land, on the topic picked', (await still()) && (await page.$eval('#tq', (s) => s.value)) === other.to);
        await page.select('#tq', other.was); await still(); } }
    await page.evaluate(() => { window.fetch = window.__f; });
    await clickTab(page, 'Export');
    await page.click('#csv'); await page.waitForFunction('window.__blob', { timeout: 10000 });
    const csv = await page.evaluate(() => window.__blob.text());
    const bom = await page.evaluate(async () => [...new Uint8Array(await window.__blob.arrayBuffer()).slice(0, 3)].join(','));
    const head = csv.replace(/^﻿/, '').split(/\r?\n/)[0];
    check('Export: the CSV has exactly SPEC §3.8 columns, with a BOM', head === COLS && bom === '239,187,191', head + ' · first bytes ' + bom);
    check('Export: one row per pupil per stage (4 pupils x 4 stages)', csv.trim().split(/\r?\n/).length === 1 + 16, csv.trim().split(/\r?\n/).length - 1 + ' rows');

    // ---- v11: Activities and Topic checks (Software is open by now; Aoife plays, reads slides and sends her check)
    const SWP = require(path.join(ROOT, 'platform', 'lessons.js')).topics.find((t) => t.id === 'software');
    const lr = await api('apiLessons', { cls: CLS, ops: [{ op: 'finish', id: 'sw1', s: 7, m: 10, u: 'g5a' }, { op: 'finish', id: 'sw1', s: 9, m: 10, u: 'g5b' }, { op: 'slide', deck: 'sw', i: 12, u: 'g5c' }] }, P);
    const ckR = SWP.parts.map((_, k) => 1 + (k % 3));
    const cr = await api('apiCheck', { cls: CLS, topic: 'software', r: ckR, c: 'The slides on utilities helped.' }, P);
    check('v11 records: Aoife plays OS Control Room twice, reads 12 slides, sends her Software check', lr.ok && lr.res.join(',') === 'ok,ok,ok' && cr.ok, JSON.stringify([lr, cr]).slice(0, 200));
    const SIZES = [[1280, 800], [1024, 768], [768, 1024], [390, 844]];
    const fitAll = async (what) => { const bad = []; for (const [w, hh] of SIZES) { await page.setViewport({ width: w, height: hh }); await wait(250); const l = await page.evaluate(LAYOUT); if (l.length) bad.push(w + 'x' + hh + ': ' + l.slice(0, 3).join(', ')); } await page.setViewport({ width: 1280, height: 800 }); await wait(200); check(what + ': nothing wider than its box at 1280, 1024, 768 and 390 wide', bad.length === 0, bad.join(' | ')); };
    await clickTab(page, 'Activities'); await page.waitForSelector('#lq', { timeout: 10000 });
    // v13: the tab opens on the first topic that has activities; a topic with no activities and no slides says so
    const lq0 = await page.$eval('#lq', (s) => s.value), NONE = require(path.join(ROOT, 'platform', 'lessons.js')).S.actsNone;
    await page.select('#lq', 'impact'); await page.waitForFunction(() => /Activity scores · 11A DT · Ethical, legal and environmental impact/.test((document.querySelector('h1') || {}).innerText || ''), { timeout: 10000 });
    const ntA = await page.evaluate(() => ({ none: ((document.getElementById('actsNone') || {}).innerText || '').trim(), table: !!document.querySelector('table.agrid'), csv: !!document.getElementById('acsv') }));
    check('Activities (v21): opens on Digital data, the first topic with activities; a topic with no activities (1.9, emptied in this gate\'s own copy) says "' + NONE + '" with no table and no CSV button', lq0 === 'digital-data' && ntA.none === NONE && !ntA.table && !ntA.csv, JSON.stringify([lq0, ntA]));
    await page.select('#lq', 'software'); await page.waitForFunction(() => /Activity scores · 11A DT · Software/.test((document.querySelector('h1') || {}).innerText || ''), { timeout: 10000 });
    const at = await page.evaluate(() => ({ heads: [...document.querySelectorAll('table.agrid tr:first-child th')].map((t) => t.innerText.trim()), rows: [...document.querySelectorAll('table.agrid tr')].slice(1).map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()), avg: [...document.querySelectorAll('.hb')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()), lock: !!document.querySelector('.lockn') }));
    const aoife = at.rows.find((r) => /^Aoife /.test(r)) || '';
    check('Activities: one column per Software activity plus Pupil, Last used and Slides seen', at.heads.length === 2 + SWP.acts.length + 1 && at.heads[0] === 'Pupil' && at.heads[at.heads.length - 1] === 'Slides seen' && SWP.acts.every((a) => at.heads.indexOf(a.title) !== -1), at.heads.join(' | '));
    check('Activities: Aoife shows best 9/10 · 90%, "First go: 7 of 10 · 2 goes", "12 of 41 slides"; the rest "-"', /9\/10/.test(aoife) && /90%/.test(aoife) && /First go: 7 of 10 · 2 goes/.test(aoife) && /12 of 41 slides/.test(aoife) && at.rows.length === 4 && at.rows.filter((r) => r !== aoife).every((r) => !/\d+\/\d+/.test(r)), at.rows.join(' || '));
    check('Activities: the average card says OS Control Room 90% · 1 pupil; the open topic shows no lock note', at.avg.some((b) => /OS Control Room/.test(b) && /90% · 1 pupil/.test(b)) && !at.lock, at.avg.join(' | '));
    await page.evaluate(() => { window.__blob = null; }); await page.click('#acsv'); await page.waitForFunction('window.__blob', { timeout: 10000 });
    const acsv = await page.evaluate(() => window.__blob.text()), abom = await page.evaluate(async () => [...new Uint8Array(await window.__blob.arrayBuffer()).slice(0, 3)].join(','));
    check('Activities: the CSV has its columns, a BOM, and Aoife\'s 9 of 10 (first 7 of 10, 2 goes)', abom === '239,187,191' && /^class,pupil,email,activity,best score,best out of,best %,first score,first out of,goes,last played/.test(acsv.replace(/^﻿/, '')) && /Aoife,pupil1@c2ken\.net,OS Control Room,9,10,90,7,10,2,/.test(acsv), acsv.slice(0, 300));
    try { await page.screenshot({ path: path.join(OUT, 'g5-activities.png'), fullPage: true }); } catch (e) {}
    await fitAll('Activities');
    await clickTab(page, 'Topic checks'); await page.waitForFunction(() => /How did this topic go\? · 11A DT · Software/.test((document.querySelector('h1') || {}).innerText || ''), { timeout: 10000 });
    const ct = await page.evaluate(() => ({ big: (document.querySelector('.card .big') || {}).innerText || '', tally: [...document.querySelectorAll('.hb.cr')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()), rows: [...document.querySelectorAll('table.cgrid tr')].slice(1).map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()), said: [...document.querySelectorAll('.said .ev')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()) }));
    const RS = ['Got it', 'Getting there', 'Not yet'], ca = ct.rows.find((r) => /^Aoife /.test(r)) || '';
    check('Topic checks: "1 of 4 pupils have sent it" and one tally line per Software line', ct.big.trim() === '1 of 4 pupils have sent it' && ct.tally.length === SWP.parts.length && ct.tally.every((t) => /\d got it · \d getting there · \d not yet/.test(t)), ct.big + ' · ' + ct.tally.join(' | '));
    check('Topic checks: Aoife\'s row has her answers in words; the other three say "Not sent"', ckR.every((v) => ca.indexOf(RS[v - 1]) !== -1) && ct.rows.filter((r) => r !== ca).length === 3 && ct.rows.filter((r) => r !== ca).every((r) => /Not sent/.test(r)), ct.rows.join(' || '));
    check('Topic checks: "What they wrote" quotes her, with "sent today hh:mm"', ct.said.length === 1 && /^Aoife sent today \d{2}:\d{2} “The slides on utilities helped\.”$/.test(ct.said[0]), ct.said.join(' | '));
    await page.evaluate(() => { window.__blob = null; }); await page.click('#ccsv'); await page.waitForFunction('window.__blob', { timeout: 10000 });
    const ccsv = await page.evaluate(() => window.__blob.text());
    check('Topic checks: the CSV has class, pupil, email, sent, one column per line, what they wrote; "not sent" for the others', /what they wrote\r?\n/.test(ccsv) && /The slides on utilities helped\./.test(ccsv) && (ccsv.match(/not sent/g) || []).length === 3, ccsv.split(/\r?\n/)[0]);
    try { await page.screenshot({ path: path.join(OUT, 'g5-checks.png'), fullPage: true }); } catch (e) {}
    await fitAll('Topic checks');
    await page.select('#lq', 'cloud'); await page.waitForFunction(() => /Cloud computing/.test((document.querySelector('h1') || {}).innerText || ''), { timeout: 10000 });
    const nl = await page.evaluate(() => ({ lock: (document.querySelector('.lockn') || {}).innerText || '', big: (document.querySelector('.card .big') || {}).innerText || '' }));
    check('Topic checks: a locked topic says "This topic is locked for this class. Open it on the Topics tab." and nobody has sent it', nl.lock.trim() === 'This topic is locked for this class. Open it on the Topics tab.' && nl.big.trim() === '0 of 4 pupils have sent it', JSON.stringify(nl));
    await page.select('#lq', 'software'); await wait(400);
    check('no console errors or failed requests', errs.length === 0, errs.slice(0, 5).join(' | '));
    // ---- controls
    await setRec('control@c2ken.net', 'Control', CONTROL_BAD);
    await clickTab(page, 'Tracker'); await page.waitForSelector('table.track');
    rows = await trackerRows(page);
    check('CONTROL the control record made flag-worthy (rating 4 at 20%) shows the flag', row('Control').text.indexOf(HIGH) !== -1, row('Control').text.replace(/\s+/g, ' ').slice(0, 200));
    // ---- delete a class the teacher made: one press asks, the second deletes; 11A DT is untouched
    await clickTab(page, 'Classes');
    await page.type('#cn', 'Del Test'); await page.click('#make');
    await page.waitForFunction(() => document.querySelector('ul.clist li[data-s="del-test"] [data-del]'), { timeout: 10000 });
    await api('apiName', { cls: 'del-test', name: 'Dara' }, 'dara@c2ken.net'); await api('apiBoot', { cls: 'del-test' }, 'dara@c2ken.net');
    await page.click('ul.clist li[data-s="del-test"] [data-del]'); await wait(700);
    const armed = await page.evaluate(() => { const b = document.querySelector('ul.clist li[data-s="del-test"] [data-del]'); return b ? { t: b.innerText.trim(), arm: b.classList.contains('arm') } : null; });
    const still = (await api('apiStaff', { op: 'classes' }, OWNER)).classes.map((c) => c.slug).join(',');
    check('CONTROL Delete: a single press deletes nothing and asks "Delete Del Test and every record in it? Press again to confirm."', !!armed && armed.arm && armed.t === 'Delete Del Test and every record in it? Press again to confirm.' && /del-test/.test(still), JSON.stringify(armed) + ' · ' + still);
    await page.click('ul.clist li[data-s="del-test"] [data-del]');
    await page.waitForFunction(() => !document.querySelector('ul.clist li[data-s="del-test"]'), { timeout: 10000 });
    const gone = await api('apiBoot', { cls: 'del-test' }, 'dara@c2ken.net'), keep = await api('apiStaff', { op: 'tracker', cls: CLS }, OWNER);
    check('Delete: the second press removes Del Test (its link now says unknown class); 11A DT keeps its 4 pupils', !gone.ok && gone.error === 'unknown-class' && keep.ok && keep.rows.length === 4, JSON.stringify(gone).slice(0, 100) + ' · ' + (keep.rows || []).length);
    // ---- v5 named teacher: straight in, makes a class, sees only it; the owner sees "made by Orla"
    await post('/__set', { script: { teachers: JSON.stringify([NAMED]) } });
    const nt = await browser.newPage(); await nt.setViewport({ width: 1280, height: 800 }); nt.on('pageerror', (e) => errs.push('named pageerror: ' + e.message));
    await nt.goto(BASE + '/?as=' + encodeURIComponent(NAMED), { waitUntil: 'domcontentloaded' }); await nt.waitForSelector('.tabs, #pw', { timeout: 15000 });
    const ntIn = await nt.evaluate(() => ({ pw: !!document.getElementById('pw'), tabs: !!document.querySelector('.tabs'), t: document.getElementById('app').innerText, n: document.querySelectorAll('ul.clist li').length }));
    check('named teacher: straight in with no passcode box, and sees no classes yet', !ntIn.pw && ntIn.tabs && ntIn.n === 0 && ntIn.t.indexOf('No classes yet. Add one below.') !== -1, JSON.stringify(ntIn).slice(0, 200));
    await nt.type('#cn', '12B DT'); await nt.click('#make');
    await nt.waitForFunction(() => document.querySelector('ul.clist li[data-s="12b-dt"]'), { timeout: 10000 });
    const ntLi = await nt.evaluate(() => [...document.querySelectorAll('ul.clist li')].map((l) => ({ s: l.dataset.s, b: l.querySelector('b').innerText, del: !!l.querySelector('[data-del]') })));
    check('named teacher: makes 12B DT and sees only it, with its Delete and no "made by"', ntLi.length === 1 && ntLi[0].s === '12b-dt' && ntLi[0].del && !/made by/.test(ntLi[0].b), JSON.stringify(ntLi)); await nt.close();
    await clickTab(page, 'Classes'); await page.waitForFunction(() => document.querySelector('ul.clist li[data-s="12b-dt"]'), { timeout: 10000 });
    const oLi = await page.evaluate(() => [...document.querySelectorAll('ul.clist li')].map((l) => l.querySelector('b').innerText));
    check('owner: sees both classes; 12B DT reads "12B DT · 0 pupils · created <date> · made by Orla"', oLi.length === 2 && oLi.some((b) => /^11A DT · 4 pupils · created [^·]+$/.test(b)) && oLi.some((b) => /^12B DT · 0 pupils · created \d{1,2} \w{3,4} \d{4} · made by Orla$/.test(b)), JSON.stringify(oLi));
    const nn = await browser.newPage(); await nn.goto(BASE + '/?as=' + encodeURIComponent('teacher4@c2ken.net'), { waitUntil: 'domcontentloaded' }); await nn.waitForSelector('.tabs, #pw', { timeout: 15000 });
    const nnIn = await nn.evaluate(() => ({ pw: !!document.getElementById('pw'), tabs: !!document.querySelector('.tabs') })); await nn.close();
    check('CONTROL a teacher not on the named list meets the passcode door', nnIn.pw && !nnIn.tabs, JSON.stringify(nnIn));
    await clickTab(page, 'Tracker'); await page.waitForSelector('table.track');
    await page.addStyleTag({ content: '.tscroll{overflow:visible} table.track{min-width:1800px}' });
    lay = await page.evaluate(LAYOUT);
    check('CONTROL a widened tracker is caught by the layout check', lay.length > 0);
  } catch (e) { check('run', false, e.stack || e.message); }
  finally { if (browser) await browser.close(); srv.kill(); ['.gs', '.html'].forEach((x) => { try { fs.unlinkSync(CAT + x); } catch (e) {} }); }
  const txt = 'G5 staff page · ' + new Date().toISOString() + '\n' + log.join('\n') + '\n' + (res.fail ? 'RED' : 'GREEN') + ' · ' + res.pass + ' pass · ' + res.fail + ' fail\n';
  fs.writeFileSync(path.join(OUT, 'g5-staff.txt'), txt); process.stdout.write(txt); process.exit(res.fail ? 1 : 0);
})();
