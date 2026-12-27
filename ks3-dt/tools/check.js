#!/usr/bin/env node
/* check.js — THE ONE COMMAND. Runs the platform's checks and prints only what failed.

   node ks3-dt/tools/check.js              the checks that fit what you changed (against origin/main)
   node ks3-dt/tools/check.js --all        every check (also what a shared-file change gets by itself)
   node ks3-dt/tools/check.js --only a,b   just these (names as in checks.json; "booth" runs a whole lesson's)
   node ks3-dt/tools/check.js --plan       say what would run and why, run nothing
   node ks3-dt/tools/check.js --selftest   prove the command itself: it must catch a check that fails, hangs or crashes
   Options: --base <ref>  --jobs <n>  --out <dir for the full logs>

   HOW IT PICKS (Damien, 24 Dec 2026):
     a new or edited lesson        that lesson's own checks + every check marked "content"
     a file every lesson shares    every check
     a check, or a file of notes   that check, or nothing
   A changed file it does not recognise counts as shared, so a mistake here costs time, never cover.

   WHERE A CHECK IS DESCRIBED: checks.json. One line each: when it runs ("content", "shared" or a lesson's folder),
   and only if needed args, seconds, alone (it times things, so it runs with nothing beside it).
   A check on disk with no line there stops the run: nothing is left out by being forgotten.

   It starts its own server on a free port and hands every check its own port and temp folder, so two windows can run
   it at the same time. A check that fails beside others is run once more by itself; if it then passes the run says so. */
const fs = require('fs'), path = require('path'), net = require('net'), os = require('os');
const { spawn, execFileSync } = require('child_process');
const TOOLS = __dirname, REPO = path.resolve(TOOLS, '..', '..');
const argv = process.argv.slice(2), has = f => argv.includes(f), val = (f, d) => has(f) ? argv[argv.indexOf(f) + 1] : d;
const git = (...a) => execFileSync('git', a, { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n').filter(Boolean);

/* ---- every check on disk, and its line in checks.json */
function onDisk() {
  const out = {}, rt = path.join(TOOLS, 'record-tutorial'), hk = path.join(TOOLS, 'hour-kit');
  fs.readdirSync(rt).filter(f => /^qa-.*\.js$/.test(f)).forEach(f => { out[f.slice(3, -3)] = path.join(rt, f); });
  fs.readdirSync(rt).filter(f => /^j\dl\d+[a-z]*-save\.js$/.test(f)).forEach(f => { out[f.slice(0, -3)] = path.join(rt, f); });   /* the lesson saved on the platform, played for real */
  const isGate = f => /^gates.*\.js$|-gate\.js$|^helpcheck\.js$/.test(f);
  fs.readdirSync(TOOLS).concat(fs.readdirSync(hk).map(f => 'hour-kit/' + f)).filter(isGateIn).forEach(f => { out[path.basename(f, '.js')] = path.join(TOOLS, f); });
  function isGateIn(f) { return isGate(path.basename(f)); }
  fs.readdirSync(hk, { withFileTypes: true }).filter(d => d.isDirectory()).forEach(d =>
    fs.readdirSync(path.join(hk, d.name)).filter(isGate).forEach(f => { out[d.name + '/' + f.slice(0, -3)] = path.join(hk, d.name, f); }));
  return out;
}
const lessonOf = name => name.includes('/') ? name.split('/')[0] : null;
function load() {
  const disk = onDisk(), rows = JSON.parse(fs.readFileSync(path.join(TOOLS, 'checks.json'), 'utf8')).checks;
  const missing = Object.keys(disk).filter(n => !rows[n] && !lessonOf(n)), gone = Object.keys(rows).filter(n => !disk[n]);
  if (missing.length || gone.length) {
    if (missing.length) console.log('No line in checks.json for: ' + missing.join(', '));
    if (gone.length) console.log('In checks.json but not on disk: ' + gone.join(', '));
    process.exit(2);
  }
  return Object.keys(disk).map(n => Object.assign({ name: n, file: disk[n], when: lessonOf(n) || 'shared' }, rows[n]));
}

/* ---- what changed, and so what runs */
const KITS = fs.readdirSync(path.join(TOOLS, 'hour-kit'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
function kitOfLesson(id) {   /* j1-09 -> booth, read from the lesson file itself */
  const f = path.join(REPO, 'ks3-dt/content', id.slice(0, 2), 'lessons', id + '.json');
  const s = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; return KITS.filter(k => s.includes('assets/' + k + '/'));
}
function classify(f) {   /* -> {all} | {content} | {lesson} | {check} | {} */
  let m;
  if (!f.startsWith('ks3-dt/')) return {};
  if (/\.(md|txt|sh)$/.test(f)) return {};
  if ((m = f.match(/^ks3-dt\/platform\/assets\/([^/]+)\//)) && KITS.includes(m[1])) return { lesson: [m[1]], content: 1 };
  if (/^ks3-dt\/platform\/assets\/(img|video|badges|files)\//.test(f)) return { content: 1 };
  if ((m = f.match(/^ks3-dt\/content\/j\d\/(?:lessons|decks)\/(j\d-\d\d)/))) return { lesson: kitOfLesson(m[1]).concat(m[1]), content: 1 };
  if (/^ks3-dt\/content\/(index\.json|j\d\/(manifest|recap-pool)\.json)$/.test(f)) return { content: 1 };
  if (/^ks3-dt\/tools\/(content-stamp\.json|slides-deck\/)/.test(f)) return { content: 1 };
  if ((m = f.match(/^ks3-dt\/tools\/hour-kit\/([^/]+)\//))) return { lesson: [m[1]] };
  if (/^ks3-dt\/tools\/(check\.js|checks\.json)$/.test(f)) return { selftest: 1 };
  if ((m = f.match(/^ks3-dt\/tools\/record-tutorial\/qa-(.*)\.js$/))) return { check: m[1] };
  if ((m = f.match(/^ks3-dt\/tools\/record-tutorial\/(j\dl\d+[a-z]*-save)\.js$/))) return { check: m[1] };
  if (/^ks3-dt\/tools\/record-tutorial\/(lib|node_modules)\/|^ks3-dt\/tools\/record-tutorial\/package/.test(f)) return { all: 1 };
  if (/^ks3-dt\/tools\/record-tutorial\/retired\//.test(f)) return {};
  if (/^ks3-dt\/tools\/record-tutorial\/film-times\//.test(f)) return { uses: 'film-times' };
  if (/^ks3-dt\/tools\/hour-kit\/(shell|frame|sound)\.(js|css)$/.test(f)) return { lesson: KITS, uses: path.basename(f) };
  if (/^ks3-dt\/tools\/(record-tutorial|hour-kit|rescue)\/|^ks3-dt\/tools\/(brief-preview|extract-pupil-transcript|make-inspection-scenes|baseline-overlap|storage-projection|dev-static)\.js$|^ks3-dt\/probes\//.test(f)) {
    const base = path.basename(f); return { uses: base };
  }
  return { all: 1 };
}
function pick(checks, files) {
  const why = {}, add = (c, r) => { if (!why[c.name]) why[c.name] = r; };
  let all = null;
  files.forEach(f => {
    const k = classify(f);
    if (k.all) all = all || f;
    (k.lesson || []).forEach(l => checks.filter(c => [].concat(c.when).includes(l)).forEach(c => add(c, f)));
    if (k.content) checks.filter(c => [].concat(c.when).includes('content')).forEach(c => add(c, f));
    if (k.check) checks.filter(c => c.name === k.check).forEach(c => add(c, f));
    if (k.uses) checks.filter(c => fs.readFileSync(c.file, 'utf8').includes(k.uses)).forEach(c => add(c, f));   /* a helper script: the checks that name it */
  });
  if (all) checks.forEach(c => add(c, all));
  return { list: checks.filter(c => why[c.name]), shared: all, why };
}

/* ---- the lesson source the checks read. It lives outside the repo and every window shares it, so another window's half-built
   lesson would fail checks here. Each run takes its own copy and keeps only the lessons this branch has packed. */
function snapshot(to) {
  const from = process.env.KS3DT_SRC || '/Users/damiengartland/Desktop/Claude Work/KS3 DT Platform/content-src', left = [];
  if (!fs.existsSync(from)) return null;
  fs.cpSync(from, to, { recursive: true, filter: f => !/\.bak/.test(f) });
  const J = f => JSON.parse(fs.readFileSync(f, 'utf8')), W = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 1)), mine = path.join(REPO, 'ks3-dt/content');
  fs.readdirSync(to).filter(y => /^j\d$/.test(y)).forEach(y => {
    const at = path.join(to, y), here = path.join(mine, y);
    const gone = fs.readdirSync(path.join(at, 'lessons')).filter(f => f.endsWith('.json') && !fs.existsSync(path.join(here, 'lessons', f))).map(f => f.slice(0, -5));
    if (!gone.length) return; left.push(...gone);
    gone.forEach(id => { fs.rmSync(path.join(at, 'lessons', id + '.json')); fs.rmSync(path.join(at, 'decks', id + '.deck.json'), { force: true }); });
    const m = J(path.join(at, 'manifest.json')), mm = J(path.join(here, 'manifest.json')); m.lessons = m.lessons.map(l => gone.includes(l.id) ? mm.lessons.find(x => x.id === l.id) || l : l); W(path.join(at, 'manifest.json'), m);
    const p = J(path.join(at, 'recap-pool.json')), drop = p.items.filter(i => gone.includes(i.lesson)).map(i => i.id); p.items = p.items.filter(i => !drop.includes(i.id)); drop.forEach(i => { if (p.keys) delete p.keys[i]; }); W(path.join(at, 'recap-pool.json'), p);
    /* the sentence record follows the hub line this branch really has (it was judged when this branch packed it) */
    const lf = path.join(to, 'language-ledger.json'), led = J(lf), sha = t => require('crypto').createHash('sha1').update(t, 'utf8').digest('hex').slice(0, 16);
    gone.forEach(id => { const l = m.lessons.find(x => x.id === id) || {}; ['title', 'tagline'].forEach(k => { const e = led.entries[id + ' \u203a manifest \u203a ' + k]; if (e && l[k]) e.sha1 = sha(l[k]); }); });
    W(lf, led);
  });
  return { dir: to, left };
}

/* ---- running them. Other windows use this Mac too: when it is already busy, wait before starting another check, so neither
   window's results are spoiled. A check's time limit stretches with how busy the Mac is. */
const CORES = os.cpus().length, load1 = () => os.loadavg()[0] / CORES, nap = ms => new Promise(r => setTimeout(r, ms));
let running = 0, waits = true; const live = new Set();
async function room(quiet) {   /* quiet: a check that times things, or a second go, wants the Mac nearly idle. Five minutes at most. */
  if (waits) for (const t0 = Date.now(); Date.now() - t0 < 300000; await nap(3000)) if (load1() < (quiet ? 0.7 : 1.4) || (!quiet && !running)) return;
}
const killTree = (p, sig) => { try { process.kill(-p.pid, sig); } catch (e) { try { p.kill(sig); } catch (e2) {} } };   /* its browsers go with it */
const freePort = () => new Promise((ok, no) => { const s = net.createServer(); s.on('error', no); s.listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
async function runOne(c, ctx, quiet) {
  await room(quiet); running++;
  const own = await freePort(), tmp = path.join(ctx.tmp, c.name.replace(/\W/g, '-').slice(0, 24) + '-' + own); fs.mkdirSync(tmp, { recursive: true });
  const env = Object.assign({}, process.env, { KS3DT_SERVER: 'http://localhost:' + ctx.port, KS3DT_OWN_PORT: String(own), PORT: String(own), TMPDIR: tmp, NODE_PATH: ctx.nodePath }, ctx.src ? { KS3DT_SRC: ctx.src.dir, KS3DT_CONTENT_SRC: ctx.src.dir } : {}, c.env || {});
  const log = path.join(ctx.out, c.name.replace(/\//g, '--') + '.log'), fd = fs.openSync(log, 'w'), t0 = Date.now(), limit = (c.seconds || 480) * 1000 * Math.min(4, Math.max(1, load1()));
  return new Promise(done => {
    const p = spawn('node', [c.file].concat(c.args || []), { cwd: REPO, env, stdio: ['ignore', fd, fd], detached: true }); live.add(p);
    let late = false, hard;
    const t = setTimeout(() => { late = true; killTree(p, 'SIGTERM'); hard = setTimeout(() => killTree(p, 'SIGKILL'), 5000); }, limit);
    p.on('exit', (code, sig) => { clearTimeout(t); clearTimeout(hard); running--; live.delete(p); killTree(p, 'SIGKILL'); fs.closeSync(fd); fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
      fs.appendFileSync(path.join(ctx.out, 'progress.txt'), (code === 0 && !late ? 'ok   ' : 'FAIL ') + Math.round((Date.now() - t0) / 1000) + 's ' + c.name + '\n');
      done({ c, ok: code === 0 && !late, late, code: code === null ? sig : code, secs: Math.round((Date.now() - t0) / 1000), log }); });
  });
}
async function runAll(list, ctx, jobs) {
  const res = [], queue = list.filter(c => !c.alone).sort((a, b) => (b.seconds || 0) - (a.seconds || 0)), alone = list.filter(c => c.alone);
  await Promise.all(Array.from({ length: jobs }, async () => { while (queue.length) res.push(await runOne(queue.shift(), ctx)); }));
  for (const c of alone) res.push(await runOne(c, ctx, true));
  for (const r of res.filter(r => !r.ok && !r.c.alone && ctx.retry)) {   /* once more, with nothing beside it */
    const first = r.log + '.first'; fs.copyFileSync(r.log, first); const again = await runOne(r.c, ctx, true);
    if (again.ok) { r.ok = true; r.busy = true; }
    r.log = again.log; r.code = again.code; r.late = again.late;
  }
  return res;
}
const tailOf = f => { const L = fs.readFileSync(f, 'utf8').split('\n').map(s => s.trim()).filter(Boolean); const bad = L.filter(s => /^(x|✗|✘|❌|FAIL|FAULT|not ok|Error|TypeError|ReferenceError|TimeoutError)|FAIL\b/.test(s));
  return (bad.length ? bad : L.slice(-4)).slice(0, 8).map(s => '     ' + s.slice(0, 230)).join('\n'); };

async function context(retry) {
  const port = await freePort(), out = path.resolve(val('--out', path.join(os.tmpdir(), 'ks3-checks-' + port))); fs.mkdirSync(out, { recursive: true });
  const server = spawn('node', [path.join(TOOLS, 'dev-static.js'), String(port), REPO], { stdio: 'ignore' });
  const nodePath = [process.env.NODE_PATH, execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim()].filter(Boolean).join(':');
  const tmp = fs.mkdtempSync('/tmp/ks3c-');   /* short on purpose: Chrome will not start from a long path */
  const stop = () => { server.kill(); fs.rmSync(tmp, { recursive: true, force: true }); };
  ['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(sig => process.on(sig, () => { live.forEach(p => killTree(p, 'SIGKILL')); stop(); process.exit(130); }));
  for (let i = 0; i < 50; i++) { if (await new Promise(r => { const s = net.connect(port, 'localhost', () => { s.end(); r(true); }); s.on('error', () => r(false)); })) break; await new Promise(r => setTimeout(r, 100)); }
  return { port, out, nodePath, tmp, stop, retry, src: snapshot(path.join(tmp, 'src')) };
}
function ready() {   /* a fresh copy of the repo lacks two things git does not hold: say so instead of failing 40 checks */
  const miss = [];
  if (!fs.existsSync(path.join(TOOLS, 'record-tutorial/node_modules/playwright'))) miss.push('cd ' + path.join(TOOLS, 'record-tutorial') + ' && npm install');
  if (!fs.existsSync(path.join(REPO, 'ks3-dt/content/dev-keys.json'))) miss.push('node ks3-dt/tools/pack-content.js');
  if (miss.length) { console.log('This copy is not set up yet. Run first:\n  ' + miss.join('\n  ')); process.exit(2); }
}

async function selftest() {
  waits = false; const ctx = await context(true), f = (n, s) => { const p = path.join(ctx.tmp, n + '.js'); fs.writeFileSync(p, s); return p; }, mk = (name, src, o) => Object.assign({ name, file: f(name, src) }, o);
  const flag = path.join(ctx.tmp, 'seen');
  const R = await runAll([mk('good', 'process.exit(0)'), mk('bad', 'console.log("FAIL planted fault");process.exit(1)'), mk('crash', 'throw new Error("planted crash")'), mk('hang', 'setInterval(()=>{},1000)', { seconds: 2 }),
    mk('busy', 'const fs=require("fs");if(fs.existsSync(' + JSON.stringify(flag) + '))process.exit(0);fs.writeFileSync(' + JSON.stringify(flag) + ',"");process.exit(1)'),
    mk('served', 'require("http").get(process.env.KS3DT_SERVER+"/ks3-dt/tools/check.js",r=>process.exit(r.statusCode===200?0:1))')], ctx, 3);
  const by = {}; R.forEach(r => { by[r.c.name] = r; }); const bad = [], must = (ok, m) => { if (!ok) bad.push(m); };
  must(by.good.ok, 'a passing check was called a failure'); must(!by.bad.ok, 'a failing check was missed'); must(!by.crash.ok, 'a crash was missed'); must(!by.hang.ok && by.hang.late, 'a hang was missed');
  must(by.busy.ok && by.busy.busy, 'a check that passes by itself was not marked so'); must(by.served.ok, 'the server does not serve this copy');
  const cs = load(), names = fs => pick(cs, fs).list.map(c => c.name), allN = cs.length;
  must(names(['ks3-dt/platform/engines.js']).length === allN, 'a shared file did not get every check');
  must(names(['ks3-dt/platform/server/Code.gs.template']).length === allN, 'the server file did not get every check');
  must(names(['ks3-dt/platform/brand-new.js']).length === allN, 'an unknown file did not get every check');
  must(names(['ks3-dt/tools/hour-kit/shell.js']).length > 0, 'the shared lesson shell got nothing');
  const les = names(['ks3-dt/content/j1/lessons/j1-09.json', 'ks3-dt/platform/assets/booth/hour/hour.js']);
  must(les.includes('booth/gates') && les.includes('language') && !les.includes('quest/gates') && les.length < allN / 2, 'a new lesson got the wrong checks (' + les.length + ' of ' + allN + ')');
  must(names(['README.md', 'ks3-dt/NOTES.md']).length === 0, 'notes got checks');
  waits = true; ctx.stop(); console.log(bad.length ? 'SELFTEST FAILED\n  ' + bad.join('\n  ') : 'Selftest passed: failures, crashes and hangs are all caught, and the picking is right.'); return !bad.length;
}

(async () => {
  if (has('--help')) { console.log(fs.readFileSync(__filename, 'utf8').match(/\/\*[\s\S]*?\*\//)[0]); return; }
  if (has('--selftest')) process.exit(await selftest() ? 0 : 1);
  const checks = load(); let sel;
  if (has('--only')) { const want = val('--only').split(','); const unknown = want.filter(w => !checks.some(c => c.name === w || [].concat(c.when).includes(w))); if (unknown.length) { console.log('No such check: ' + unknown.join(', ')); process.exit(2); }
    sel = { list: checks.filter(c => want.some(w => c.name === w || [].concat(c.when).includes(w))), why: {} }; }
  else if (has('--all')) sel = { list: checks, why: {} };
  else {
    const base = val('--base', 'origin/main'), files = [...new Set(git('diff', '--name-only', git('merge-base', base, 'HEAD')[0]).concat(git('ls-files', '--others', '--exclude-standard')))];
    sel = pick(checks, files);
    console.log(files.length + ' files changed. ' + (sel.shared ? 'Every check runs, because every lesson shares ' + sel.shared : sel.list.length + ' of ' + checks.length + ' checks fit the change.'));
    if (files.some(f => classify(f).selftest) && !has('--plan') && !await selftest()) process.exit(1);
  }
  if (has('--plan')) { sel.list.forEach(c => console.log('  ' + c.name + (sel.why[c.name] ? '   (' + sel.why[c.name] + ')' : ''))); return; }
  if (!sel.list.length) { console.log('Nothing to run.'); return; }
  ready();
  const ctx = await context(true), t0 = Date.now(), res = await runAll(sel.list, ctx, +val('--jobs', Math.max(2, Math.floor(os.cpus().length / 2)))); ctx.stop();
  fs.writeFileSync(path.join(ctx.out, 'results.json'), JSON.stringify(res.map(r => ({ name: r.c.name, ok: r.ok, late: r.late, busy: !!r.busy, code: r.code, secs: r.secs })), null, 1));
  const bad = res.filter(r => !r.ok).sort((a, b) => a.c.name < b.c.name ? -1 : 1), busy = res.filter(r => r.busy);
  bad.forEach(r => console.log('\n✗ ' + r.c.name + (r.late ? '  (stopped after ' + (r.c.seconds || 480) + ' s)' : '') + '\n' + tailOf(r.log) + '\n     full log: ' + r.log));
  if (ctx.src && ctx.src.left.length) console.log('\nLeft out, because this branch has not packed them: ' + ctx.src.left.join(', '));
  if (busy.length) console.log('\nFailed beside others, passed by themselves: ' + busy.map(r => r.c.name).join(', '));
  console.log('\n' + (bad.length ? bad.length + ' of ' + res.length + ' checks FAILED' : 'All ' + res.length + ' checks passed') + ' in ' + Math.round((Date.now() - t0) / 60000 * 10) / 10 + ' min.');
  process.exit(bad.length ? 1 : 0);
})();
