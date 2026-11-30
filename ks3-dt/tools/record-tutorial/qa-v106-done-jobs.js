/* KS3 DT V106 · done screens, Do-Now help on the live page, started tiles: the 30 Nov live walk.
   F-PLAT-1  when a part's work is finished and the ring sits on the one button that goes on, the job line and
             the Show me steps say to click it; when work comes back, the part's own words return. Quiz Next,
             the pair wait, a playing film, and a line that already names the button are left alone.
   F-PLAT-3  the live page (PathB_Index.html) keeps the built-in Show me words for the Do-Now and catch-up cards.
   F-PLAT-4  a lesson she has started says Continue on its year-map tile, not Ready.
   CONTROL: ROOT=<a checkout of origin/main> must FAIL the [engine] checks.
   NODE_PATH=$(npm root -g) PORT=8883 node tools/record-tutorial/qa-v106-done-jobs.js */
const puppeteer = require('puppeteer'), path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const ROOT = path.resolve(process.env.ROOT || path.join(__dirname, '../../..'));
const PORT = +process.env.PORT || 8883;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (c, msg, kind) => { if (c) pass++; else fail++; console.log((c ? '  ok    ' : '  FAIL  ') + '[' + (kind || 'engine') + '] ' + msg); return c; };

(async () => {
  /* F-PLAT-3: the live page carries the words */
  const pb = fs.readFileSync(path.join(ROOT, 'ks3-dt/platform/server/PathB_Index.html'), 'utf8');
  const m = pb.match(/<div id="sm-builtin" hidden>([\s\S]*?)<\/div>/);
  let words = null;
  try { words = m && JSON.parse(m[1].replace(/&lt;/g, '<').replace(/&amp;/g, '&')); } catch (e) { words = null; }
  check(!!words, 'live page keeps the built-in Show me words (#sm-builtin)');
  check(!!(words && words.recap && words.recap.job && words.recap.showMe && words.recap.showMe.length), 'live page: Do-Now has a job line and steps');
  check(!!(words && words.catchupintro && words.catchupintro.job), 'live page: catch-up card has a job line');

  const srv = spawn('node', [path.join(ROOT, 'ks3-dt/tools/dev-static.js'), String(PORT), ROOT], { stdio: 'ignore' });
  await sleep(900);
  const browser = await puppeteer.launch({ headless: 'shell', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage(); await page.setViewport({ width: 1366, height: 737 });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(`http://localhost:${PORT}/ks3-dt/platform/index.html?class=Demo-10A&as=orla`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.App && App.state && App.state.man && document.querySelector('#hub') && !document.querySelector('#hub').hidden, { timeout: 25000 });
    await sleep(600);

    /* F-PLAT-4: started lesson tile */
    const tiles = await page.evaluate(() => {
      const past = Date.now() - 3 * 864e5; App.state.locks = {}; App.state.absence = [];
      (App.state.man.lessons || []).forEach(l => { App.state.locks[String(l.num)] = { u: past, on: 1 }; });
      App.state.me.L = { '1': [2], '2': [1] };
      App.showHub();
      const out = {};
      [...document.querySelectorAll('.tile')].forEach(t => { const n = (t.querySelector('.tile-num') || {}).textContent; const s = (t.querySelector('.tile-state') || {}).textContent; if (n && !(n in out)) out[n] = (s || '').trim(); });
      return out;
    });
    check(tiles['Lesson 2'] === 'Continue', 'started, unfinished lesson tile says Continue (got "' + tiles['Lesson 2'] + '")');
    check(tiles['Lesson 3'] === 'Ready', 'open lesson not started still says Ready (got "' + tiles['Lesson 3'] + '")', 'control');
    check(/Complete/.test(tiles['Lesson 1'] || ''), 'finished lesson still says Complete', 'control');

    await page.evaluate(() => { App.state.me.L = {}; App.openLesson((App.state.man.lessons.find(l => Number(l.num) === 2) || App.state.man.lessons[1]).id, {}); });
    await page.waitForFunction(() => App.state.chunks && App.state.chunks.length && !document.getElementById('player').hidden, { timeout: 20000 });
    await sleep(1500);

    const JOB = 'Build the program that prints your name.', STEPS = ['Click Run my program.', 'Fix the line that is wrong.'];
    /* each screen starts with work on it (an empty box and Run), then the work is done and the screen changes */
    const WORK = '<div class="card"><input type="text"><button class="primary-btn" type="button">Run my program</button></div>';
    const put = async (html, job, noWork) => {
      await page.evaluate((first, job, steps) => {
        document.getElementById('chunk-host').innerHTML = first;
        App.showMe.mount({ id: 'zz', engine: 'zz', config: { job: job, showMe: steps } });
      }, noWork ? html : WORK, job || JOB, STEPS);
      if (noWork) return;
      await sleep(900);
      await page.evaluate(h => { document.getElementById('chunk-host').innerHTML = h; }, html);
    };
    const read = () => page.evaluate(() => ({ job: document.getElementById('job-text').textContent, steps: [...document.querySelectorAll('#showme-steps li')].map(l => l.textContent) }));

    await put('<div class="card"><h2>Build 1 done</h2><p>Your program printed the right words.</p><button class="primary-btn" type="button">Next build</button></div>');
    await sleep(1000);
    let r = await read();
    check(r.job === 'Click Next build.', 'done screen: job line says "Click Next build." (got "' + r.job + '")');
    check(r.steps.length === 1 && r.steps[0] === 'Click Next build.', 'done screen: Show me steps say "Click Next build." (got ' + JSON.stringify(r.steps) + ')');
    await page.click('#job-help'); await sleep(700);
    const ringed = await page.evaluate(() => { const b = document.querySelector('#chunk-host .primary-btn'); return b.classList.contains('sm-ring'); });
    check(ringed, 'done screen: Show me rings Next build');
    await page.evaluate(() => App.showMe.close());

    await page.evaluate(() => { const c = document.querySelector('#chunk-host .card'); const i = document.createElement('input'); i.type = 'text'; c.insertBefore(i, c.querySelector('button')); });
    await sleep(1000);
    r = await read();
    check(r.job === JOB && r.steps.join('|') === STEPS.join('|'), 'work comes back: the part\'s own job line and steps return (got "' + r.job + '")');

    await put('<div class="card"><button class="primary-btn" type="button">Continue &rarr;</button></div>');
    await sleep(1000);
    r = await read();
    check(r.job === 'Click Continue.', 'arrow stripped from the label: "Click Continue." (got "' + r.job + '")');

    /* left alone */
    const same = async (html, job, msg, noWork) => { await put(html, job, noWork); await sleep(1000); const x = await read(); check(x.job === (job || JOB), msg + ' (got "' + x.job + '")', 'control'); };
    await same('<div class="q-card"><div class="q-feedback"><p>Right.</p><button class="primary-btn" type="button">Next</button></div></div>', null, 'quiz Next keeps the quiz job line');
    await same('<div class="pair-wait"><p>Waiting for your partner.</p><button class="primary-btn pw-own" type="button">Carry on by myself</button></div>', null, 'pair wait keeps its job line');
    await same('<div class="card"><button class="primary-btn" type="button">Finish the lesson</button></div>', 'Read your results, then click the button at the bottom.', 'a line that points at "the button" is kept');
    await same('<div class="card"><button class="primary-btn" type="button">Next build</button></div>', 'Click Next build when your program works.', 'a line that already names the button is kept');
    await same('<div class="card"><button class="primary-btn" type="button">Run my room</button></div>', null, 'a button that does not go on keeps the job line');
    await same('<div class="card"><p>Read the three rules.</p><button class="primary-btn" type="button">Continue</button></div>', 'Read the three rules.', 'a reading card that never had work keeps its own line', true);
    await same('<div class="card intro-card"><button class="primary-btn" type="button">Continue</button></div>', null, 'the part\'s opening card keeps its job line');
    await same('<div class="card"><button class="primary-btn" type="button">Start again</button></div>', null, 'a Start button outside the Do-Now done card keeps the job line');

    /* F-PLAT-5 (30 Nov V106 re-walk): the Do-Now done card's one way on is Start today's lesson */
    await put('<div class="card recap-done"><h2>Your brain is warmed up.</h2><p class="recap-score">You got 5 of the 5 questions right.</p><p>You remembered every answer.</p><button class="primary-btn" type="button">Start today’s lesson</button></div>');
    await sleep(1000);
    r = await read();
    check(r.job === 'Click Start today’s lesson.' && r.steps.join('|') === 'Click Start today’s lesson.', 'Do-Now done card: job line and steps say "Click Start today’s lesson." (got "' + r.job + '" / ' + JSON.stringify(r.steps) + ')');

    /* an engine's own words (say) still win until the screen changes */
    await put('<div class="card"><button class="primary-btn" type="button">See the optional twist</button></div>');
    await sleep(1000);
    r = await read();
    check(r.job === 'Click See the optional twist.', 'published card: "Click See the optional twist." (got "' + r.job + '")');
    await page.evaluate(() => App.showMe.say('Click See the optional twist, or stop here.', ['Click See the optional twist.']));
    await sleep(1000);
    r = await read();
    check(r.job === 'Click See the optional twist, or stop here.', 'an engine line that names the button stays (got "' + r.job + '")', 'control');

    /* F-J2L4-6: on the J2 L4 published card the ring goes to the way on, not back to Run */
    await page.evaluate(() => {
      App.showMe.close();
      const host = document.getElementById('chunk-host');
      host.innerHTML = '<div class="pyrun"><textarea class="pyrun-code"></textarea><button class="primary-btn pyrun-run" type="button">Run my program</button>' +
        '<div class="pth-published"><p>Your adventure is published.</p><button class="primary-btn pth-published-go" type="button">See the optional twist</button></div></div>';
      host.querySelector('textarea').value = 'print("hi")';
      App.showMe.mount({ id: 'zz2', engine: 'pyrun', config: { job: 'Publish your adventure.', showMe: ['Click Publish.'] } });
    });
    await sleep(600);
    await page.click('#job-help'); await sleep(700);
    const pr = await page.evaluate(() => [...document.querySelectorAll('#chunk-host .sm-ring')].map(e => e.className));
    check(pr.length === 1 && /pth-published-go/.test(pr[0]), 'J2 L4 published card: Show me rings See the optional twist (got ' + JSON.stringify(pr) + ')');
    await page.evaluate(() => App.showMe.close());

    check(errs.length === 0, 'no page errors ' + JSON.stringify(errs.slice(0, 3)), 'control');
  } finally { await browser.close(); srv.kill(); }
  console.log('qa-v106-done-jobs: ' + pass + ' pass, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
