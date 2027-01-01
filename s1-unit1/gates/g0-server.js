#!/usr/bin/env node
/* gates/g0-server.js — the server's own gate (before any surface). Runs the REAL built Code.gs.
 *   A  pack -> unpack -> judge equals judge, 40 well-formed random answers on each of the 82 questions (in a vm).
 *   B  the API through the dev harness (spawned on :8768 with a scratch store): guard codes, staff door, classes, marking
 *      (incomplete refused, repeat returns the stored result), cards (rating needed, first save wins, order enforced),
 *      rounds (one pupil only; closed round refused; round 1 intact), flags on the tracker (two fire, a control stays
 *      silent), CSV columns, drafts, clearMe, and the storage cost of one pupil-round.
 *   v4 (DECISIONS §17): the pupil page lists every answered question in words; the tracker's percentage base (ax) is the
 *      marks of the questions answered so far; a record written before v4 still loads; Delete class refuses anyone but
 *      the class's maker or the owner, and removes that class only (controls: the other class's records are untouched).
 *   C (8 Nov 2026) the store safeguard: over 350 KB the owner's classes call moves finished rounds' shards, oldest first, to
 *      the archive Sheet word for word and marks them z:1; under the line, a non-owner, or a second visit moves nothing.
 *      Three controls (no archive call, no Sheet rows, newest first) must each fail it.
 * The bank and judge are read from the private DESIGN folder at run time; nothing private is written into this repo.
 * Output: gates/out/g0-server.txt. Exit 1 on any failure. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DESIGN = process.env.S1U1_DESIGN || '/Users/damiengartland/Desktop/Claude Work/S1 Unit 1 Platform';
const Judge = require(path.join(DESIGN, 'judge', 'judge.js'));
const BANK = require(path.join(DESIGN, 'content', 'bank_digital_data.js'));
const BANK_SW = require(path.join(DESIGN, 'content', 'bank_software.js')); // v6
const BANK_DB = require(path.join(DESIGN, 'content', 'bank_databases.js')), BANK_SS = require(path.join(DESIGN, 'content', 'bank_spreadsheets.js')); // v7
const BANK_HW = require(path.join(DESIGN, 'content', 'bank_hardware.js')); // v24
const BANK_NW = require(path.join(DESIGN, 'content', 'bank_networks.js')); // v25
const BANK_CY = require(path.join(DESIGN, 'content', 'bank_cyberspace.js')); // v32
const BANK_CL = require(path.join(DESIGN, 'content', 'bank_cloud.js')); // v33
const BANK_IM = require(path.join(DESIGN, 'content', 'bank_impact.js')); // v34
const BANK_V5 = require(path.join(DESIGN, 'build', 'v6-backup', 'bank_digital_data.v5.js')); // v6: the live v5 bank, to prove round-1 orders did not move
const Policy = require(path.join(ROOT, 'platform', 'sitpolicy.js'));
const OUT = path.join(ROOT, 'gates', 'out', 'g0-server.txt');
const PORT = 8768;
const STORE = path.join(DESIGN, 'gates', 'g0-store.json');
const PASS = (fs.readFileSync(path.join(DESIGN, 'STAFF_PASSCODE.txt'), 'utf8').split('\n').map((l) => l.trim()).filter(Boolean))[1];

const lines = [];
let fails = 0;
const ok = (cond, msg) => { lines.push((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };
const allQ = [];
[BANK, BANK_SW, BANK_DB, BANK_SS, BANK_HW, BANK_NW, BANK_CY, BANK_CL, BANK_IM].forEach((B) => B.stages.forEach((s) => s.questions.forEach((q) => allQ.push(Object.assign({ st: s.n, t: B.id }, { q })))));

// ---------- A: pack round trip in a vm ----------
const ctx = { console, PropertiesService: {}, Session: {}, LockService: {}, UrlFetchApp: {}, ScriptApp: {}, Utilities: {}, SpreadsheetApp: {}, HtmlService: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(DESIGN, 'deploy', 'Code.gs'), 'utf8'), ctx, { filename: 'Code.gs' });
function rnd(seed) { return Judge.rng(seed); }
function randAnswer(q, v, r) { // well-formed and complete; right answers often, from the bank (gate only)
  const pickFrom = (opts, n, keys) => { const pool = r() < 0.5 && keys ? Judge.shuffle(opts.filter((o) => keys.indexOf(o) !== -1), r).concat(Judge.shuffle(opts, r)) : Judge.shuffle(opts, r); const out = []; pool.forEach((o) => { if (out.length < n && out.indexOf(o) === -1) out.push(o); }); return out; };
  if (v.form === 'pick1' || v.form === 'pickN') return { picks: pickFrom(v.options, v.n, q.keys) };
  if (v.form === 'writepick') return { text: r() < 0.3 ? '' : 'some words ' + Math.floor(r() * 99), skipped: r() < 0.3, parts: v.parts.map((p, k) => ({ picks: pickFrom(p.options, p.n, q.parts[k].keys) })) };
  if (v.form === 'type') return { texts: q.items.map((it) => (r() < 0.5 ? it.accept[Math.floor(r() * it.accept.length)] : 'nope ' + Math.floor(r() * 9))) };
  if (v.form === 'pairs') return { map: v.left.map(() => v.right[Math.floor(r() * v.right.length)]) };
  if (v.form === 'choose') return { choices: v.items.map((it) => it.opts[Math.floor(r() * it.opts.length)]) };
  if (v.form === 'gaps') return { fills: q.gaps.map((g) => (v.pool ? v.pool[Math.floor(r() * v.pool.length)] : r() < 0.5 ? g.accept[0] : 'zzz')) };
  return {};
}
let trips = 0, tripFail = 0;
allQ.forEach(({ q }) => {
  for (let t = 0; t < 40; t++) {
    const seed = 'pupil' + t + '@c2ken.net|' + (1 + (t % 3));
    const v = ctx.viewFor_('pupil' + t + '@c2ken.net', 1 + (t % 3), q);
    const r = rnd(seed + '|a|' + q.id);
    const a = randAnswer(q, v, r);
    const direct = Judge.judge(q, a, v);
    const back = ctx.unpack_(v, JSON.parse(JSON.stringify(ctx.pack_(v, a))));
    const via = Judge.judge(q, back, v);
    trips++;
    if (direct.marks !== via.marks || JSON.stringify(direct.per) !== JSON.stringify(via.per) || JSON.stringify(direct.parts || null) !== JSON.stringify(via.parts || null)) {
      tripFail++; if (tripFail < 4) lines.push('  trip mismatch ' + q.id + ' ' + JSON.stringify(a).slice(0, 120));
    }
  }
});
ok(tripFail === 0, 'A pack->unpack->judge == judge on ' + trips + ' answers across ' + allQ.length + ' questions (' + tripFail + ' mismatches)');
// cleaning: a pick that is not an option, and a duplicate, are dropped
{
  const q = allQ.find((x) => x.q.form === 'pickN').q, v = ctx.viewFor_('x@c2ken.net', 1, q);
  const cleaned = ctx.unpack_(v, ctx.pack_(v, { picks: [v.options[0], v.options[0], 'NOT AN OPTION'] }));
  ok(cleaned.picks.length === 1 && cleaned.picks[0] === v.options[0], 'A cleaning drops duplicate and unknown picks (' + q.id + ')');
}
ok(!('keys' in ctx.viewFor_('x@c2ken.net', 1, allQ[0].q)) && allQ.every(({ q }) => !/"(keys|accept|dis|pairs|key)":/.test(JSON.stringify(ctx.viewFor_('x@c2ken.net', 1, q)))), 'A no view carries keys, accept lists, distractor lists or pair keys');

// ---------- C: the store safeguard (8 Nov 2026) ----------
// The owner's 'classes' call moves the answer shards of finished rounds, oldest first, to the archive Sheet once the store
// passes ARCHIVE_AT, and marks those rounds z:1. Runs the real Code.gs in its own vm with an in-memory store. It must pass on
// the real build, and each control (a copy of the build with one fault put in) must fail.
function storeGate(code, tag) {
  const BOSS = 'dgartland021@c2ken.net';
  const out = []; let bad = 0;
  const say = (cond, msg) => { out.push((cond ? 'PASS ' : 'FAIL ') + 'C' + tag + ' ' + msg); if (!cond) bad++; };
  const script = {}, users = {}, sheets = []; let me = BOSS;
  const store = (get) => ({ getProperty: (k) => (k in get() ? get()[k] : null), setProperty: (k, v) => { get()[k] = String(v); }, deleteProperty: (k) => { delete get()[k]; },
    getProperties: () => Object.assign({}, get()), getKeys: () => Object.keys(get()) });
  const c = vm.createContext({ console: { log() {}, error() {} },
    PropertiesService: { getScriptProperties: () => store(() => script), getUserProperties: () => store(() => (users[me] = users[me] || {})) },
    Session: { getActiveUser: () => ({ getEmail: () => me }), getEffectiveUser: () => ({ getEmail: () => me }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
    Utilities: { DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (a, s) => Array.from(require('crypto').createHash('sha256').update(String(s), 'utf8').digest()).map((b) => (b > 127 ? b - 256 : b)) },
    SpreadsheetApp: { create: (n) => { sheets.push({ name: n, rows: [] }); return book(sheets.length - 1); }, openById: (id) => { if (!sheets[id]) throw new Error('no sheet'); return book(id); } },
    UrlFetchApp: {}, ScriptApp: {}, HtmlService: {} });
  function book(id) { const s = sheets[id]; return { getId: () => String(id), getSheets: () => [{ getLastRow: () => s.rows.length, appendRow: (r) => s.rows.push(r),
    getRange: () => ({ setValues: (rows) => rows.forEach((r) => s.rows.push(r)) }) }] }; }
  vm.runInContext(code, c, { filename: 'Code.gs' });
  const call = (who, req) => { me = who; return JSON.parse(JSON.stringify(c.apiStaff(req))); };
  const bytes = () => Object.keys(script).reduce((n, k) => n + k.length + script[k].length, 0);
  const AT = vm.runInContext('ARCHIVE_AT', c), DDT = vm.runInContext('TOPICS[DD]', c), SWT = vm.runInContext("TOPICS['software']", c);
  const made = call(BOSS, { op: 'create', name: '11Z Store' }), slug = made.slug || (made.cls && made.cls.slug) || Object.keys(script).find((k) => /^cls:/.test(k)).slice(4);
  let n = 0; const fill32 = (len) => { let s = ''; while (s.length < len) s += (n = (n * 1103515245 + 12345) % 2147483648).toString(36); return s.slice(0, len); };
  // each pupil: a finished Digital Data round 1 (p: header) and a finished Software round 1 (t: header), every stage's shard ~1.5 KB
  const pupil = (i) => 'store' + i + '@c2ken.net';
  const seed = (from, to) => { for (let i = from; i <= to; i++) {
    const e = pupil(i);
    [[DDT, 'p:' + slug + ':' + e], [SWT, 't:' + slug + ':' + e + ':software']].forEach(([T, hk], j) => {
      script[hk] = JSON.stringify({ n: 'Pupil ' + i, R: { 1: { g: {}, E: { r: 3, u: [], x: '' }, d: 1000 + i * 10 + j * 500 } } });
      T.stages.forEach((S) => { script[c.qKey_(slug, e, 1, T, S.n)] = JSON.stringify({ a: fill32(1500) }); });
    });
  } };
  seed(1, 4);
  const small = JSON.stringify(script), r0 = call(BOSS, { op: 'classes' });
  say(r0.ok && r0.archived === 0 && JSON.stringify(script) === small && !sheets.length, 'under the line (' + Math.round(bytes() / 1024) + ' KB): the owner\'s visit moves nothing');
  seed(5, 32);
  const before = Object.assign({}, script), heads = Object.keys(before).filter((k) => /^[pt]:/.test(k));
  say(bytes() > AT, 'setup: the store is over the line (' + Math.round(bytes() / 1024) + ' KB of ' + AT / 1024 + ')');
  const rc = call('maker@c2ken.net', { op: 'check', pass: PASS }), rt = call('maker@c2ken.net', { op: 'create', name: '11Y Other' }), rt2 = call('maker@c2ken.net', { op: 'classes' });
  say(rc.admitted && rt.ok && rt2.ok && rt2.archived === 0 && Object.keys(before).every((k) => k in script), 'a teacher who is not the owner: the classes call moves nothing');
  const r = call(BOSS, { op: 'classes' });
  const gone = Object.keys(before).filter((k) => !(k in script)), sh = sheets.find((s) => s.name === 'OLS Unit 1 Revision — Archive');
  say(r.ok && r.archived > 0, 'over the line: the owner\'s classes call archives (' + r.archived + ' rounds)');
  say(bytes() < AT * 0.8 + 16 * 1024, 'the store comes back down near 80% of the line (' + Math.round(bytes() / 1024) + ' KB)');
  say(gone.length > 0 && gone.every((k) => /^q:/.test(k)), 'only answer shards left the store (' + gone.length + ' shards)');
  const inSheet = {}; (sh ? sh.rows : []).forEach((w) => { inSheet[w[1]] = w[2]; });
  say(!!sh && gone.every((k) => inSheet[k] === before[k]), 'every shard that left is in the archive Sheet word for word');
  const zs = heads.reduce((t, k) => t + Object.keys(JSON.parse(script[k]).R).filter((x) => JSON.parse(script[k]).R[x].z === 1).length, 0);
  say(zs === r.archived, 'each archived round is marked z:1 in its header (' + zs + ')');
  const stripZ = (k) => { const h = JSON.parse(script[k]); Object.keys(h.R).forEach((x) => delete h.R[x].z); return JSON.stringify(h); };
  say(heads.every((k) => stripZ(k) === before[k]), 'headers keep every total, card and finish time (only z is added)');
  const dOf = (k) => { const b = k.split(':'), T = b.length > 5 ? 500 : 0; return 1000 + Number(b[2].match(/^store(\d+)@/)[1]) * 10 + T; };
  const keptQ = Object.keys(script).filter((k) => /^q:/.test(k)), movedD = gone.map(dOf), keptD = keptQ.map(dOf);
  say(movedD.length && Math.max(...movedD) < Math.min(...keptD), 'the oldest finished rounds went first');
  const r2 = call(BOSS, { op: 'classes' });
  say(r2.ok && r2.archived === 0, 'the next visit moves nothing more');
  return { out, bad };
}
{
  const real = fs.readFileSync(path.join(DESIGN, 'deploy', 'Code.gs'), 'utf8'), g = storeGate(real, '');
  lines.push(...g.out); fails += g.bad;
  const mutants = [
    ['the classes call never archives', "var archived = isOwner_(email) ? withLock_(", 'var archived = false ? withLock_('],
    ['shards deleted without a Sheet row', 'if (rows.length) sheet.getRange(', 'if (false) sheet.getRange('],
    ['newest rounds first', 'cands.sort(function (a, b) { return a.d - b.d; });', 'cands.sort(function (a, b) { return b.d - a.d; });'],
  ];
  mutants.forEach(([name, from, to]) => {
    const found = real.split(from).length === 2, m = found ? storeGate(real.replace(from, to), '-control') : { bad: 0 };
    ok(found && m.bad > 0, 'C control "' + name + '" fails the safeguard gate (' + m.bad + ' checks fail)');
  });
}

// ---------- B: the API through the harness ----------
function post(p, body, user) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body || {});
    const req = http.request({ host: '127.0.0.1', port: PORT, path: p, method: 'POST', headers: { 'content-type': 'application/json', 'x-dev-user': user || 'pupil1@c2ken.net', 'content-length': Buffer.byteLength(data) } }, (res) => {
      let b = ''; res.on('data', (c) => (b += c)); res.on('end', () => { try { resolve(JSON.parse(b)); } catch (e) { reject(new Error(p + ': ' + b.slice(0, 200))); } });
    });
    req.on('error', reject); req.end(data);
  });
}
const api = (fn, req, user) => post('/api/' + fn, req, user);
const OWNER = 'dgartland021@c2ken.net';

async function main() {
  try { fs.unlinkSync(STORE); } catch (e) {}
  const child = spawn(process.execPath, [path.join(ROOT, 'tools', 'dev-server.js'), String(PORT)], { env: Object.assign({}, process.env, { S1U1_STORE: STORE }), stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; child.stdout.on('data', (d) => (log += d)); child.stderr.on('data', (d) => (log += d));
  for (let i = 0; i < 50 && !/harness on/.test(log); i++) await new Promise((r) => setTimeout(r, 100));
  try { await flows(); } catch (e) { ok(false, 'B threw: ' + (e && e.stack || e)); }
  child.kill();
  if (/Error/.test(log)) lines.push('harness log: ' + log.split('\n').filter((l) => /Error/.test(l)).slice(0, 5).join(' | '));
  const head = 'G0 server ' + (fails ? 'RED' : 'GREEN') + ' · ' + new Date().toISOString() + ' · build ' + fs.readFileSync(path.join(DESIGN, 'deploy', 'BUILD.txt'), 'utf8').trim();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, [head].concat(lines).join('\n') + '\n');
  console.log(head); lines.filter((l) => !/^PASS/.test(l)).forEach((l) => console.log(l)); console.log(lines.filter((l) => /^PASS/.test(l)).length + ' passes');
  process.exit(fails ? 1 : 0);
}

async function playStage(user, cls, round, st, opts) {
  const topic = (opts && opts.topic) || 'digital-data';
  const s = await api('apiStage', { cls, topic, round, stage: st }, user);
  let sum = 0, n = 0;
  for (let i = 0; i < s.order.length; i++) {
    if (opts && opts.limit != null && n >= opts.limit) break;
    const qid = s.order[i], v = s.views[i];
    if (s.done[qid]) continue;
    const a = Policy.answer(v, user + '|' + round);
    const r = await api('apiMark', { cls, topic, round, qid, answer: a, idk: !!a.idk }, user);
    if (!r.ok) throw new Error('mark ' + qid + ' ' + r.error);
    const q = allQ.find((x) => x.q.id === qid).q;
    const want = Judge.judge(q, a.idk ? { texts: v.items.map(() => '') } : a, v).marks;
    if (r.r.marks !== want) throw new Error('marks differ on ' + qid + ': server ' + r.r.marks + ' node ' + want);
    if (v.form === 'writepick' && a.text && (!r.a || r.a.text !== a.text)) throw new Error('writing not kept whole on ' + qid + ': ' + (r.a && r.a.text || '').length + ' of ' + a.text.length);
    sum += r.r.marks; n++;
  }
  const back = await api('apiStage', { cls, topic, round, stage: st }, user); // her writing comes back whole on the look back (1,000 characters, 15 Oct 2026)
  s.order.forEach((qid, i) => { const v = s.views[i], d = back.done && back.done[qid]; if (v.form !== 'writepick' || !d) return; const a = Policy.answer(v, user + '|' + round); if (a.text && d.a.text !== a.text) throw new Error('writing not kept whole on ' + qid + ': ' + (d.a.text || '').length + ' of ' + a.text.length); });
  return { s, sum, n };
}

async function flows() {
  const T = 'digital-data', SW = 'software';
  const dd = (b) => (b.topics || []).filter((t) => t.id === T)[0] || {}, sw = (b) => (b.topics || []).filter((t) => t.id === SW)[0] || {};
  let r = await api('apiBoot', { cls: '' });
  ok(r.ok && r.staff === true, 'B boot with no class is the staff door');
  r = await api('apiBoot', { cls: 'nope' });
  ok(!r.ok && r.error === 'unknown-class', 'B unknown class refused (' + r.error + ')');
  r = await api('apiBoot', { cls: 'x' }, 'someone@gmail.com');
  ok(!r.ok && r.error === 'domain', 'B non-c2ken account refused (' + r.error + ')');
  r = await api('apiStaff', { op: 'check' }, 'teacher2@c2ken.net');
  ok(r.ok && r.admitted === false, 'B staff door: stranger without passcode not admitted');
  r = await api('apiStaff', { op: 'classes' }, 'teacher2@c2ken.net');
  ok(!r.ok && r.error === 'not-staff', 'B staff ops refused before the passcode');
  r = await api('apiStaff', { op: 'check', pass: 'wrong-one-11' }, 'teacher2@c2ken.net');
  ok(!r.ok && r.error === 'bad-pass', 'B wrong passcode refused');
  r = await api('apiStaff', { op: 'check', pass: PASS }, 'teacher2@c2ken.net');
  ok(r.ok && r.admitted, 'B right passcode admits');
  r = await api('apiStaff', { op: 'check' }, 'teacher2@c2ken.net');
  ok(r.ok && r.admitted, 'B passcode remembered for that account');
  r = await api('apiStaff', { op: 'check' }, OWNER);
  ok(r.ok && r.admitted && r.owner, 'B owner admitted by email');
  r = await api('apiStaff', { op: 'create', name: '11A DT' }, OWNER);
  ok(r.ok && r.slug === '11a-dt', 'B class made: 11A DT -> 11a-dt');
  r = await api('apiStaff', { op: 'create', name: '11a dt' }, OWNER);
  ok(!r.ok && r.error === 'taken', 'B same class name refused');
  r = await api('apiStaff', { op: 'create', name: '   ' }, OWNER);
  ok(!r.ok && r.error === 'bad-name', 'B blank class name refused');
  const cls = '11a-dt';

  // topic locking (DECISIONS §16): a new class starts locked; staff open and lock it; a class made before locking stays open
  r = await api('apiStaff', { op: 'topics', cls }, OWNER);
  ok(r.ok && r.topics.length === 9 && r.topics[0].id === T && r.topics.filter((t) => t.bank).map((t) => t.id).join() === [T, 'software', 'databases', 'spreadsheets', 'hardware', 'networks', 'cyberspace', 'cloud', 'impact'].join() && r.topics.every((t) => t.open === false), "B v11 a new class starts with all nine topics locked, all nine of them with exam questions (" + (r.topics || []).map((t) => t.id + ':' + t.open).join(' ') + ')');
  r = await api('apiBoot', { cls }, 'early@c2ken.net');
  ok(r.ok && dd(r).open === false, 'B pupil boot says the topic is locked');
  r = await api('apiStage', { cls, topic: T, round: 1, stage: 1 }, 'early@c2ken.net');
  ok(!r.ok && r.error === 'locked', 'B locked: a stage will not load (' + r.error + ')');
  r = await api('apiMark', { cls, topic: T, round: 1, qid: BANK.stages[0].questions[0].id, answer: {} }, 'early@c2ken.net');
  ok(!r.ok && r.error === 'locked', 'B locked: nothing is marked (' + r.error + ')');
  r = await api('apiEval', { cls, topic: T, round: 1, stage: 1, payload: { rating: 3 } }, 'early@c2ken.net');
  ok(!r.ok && r.error === 'locked', 'B locked: no stage card is saved (' + r.error + ')');
  const q1 = BANK.stages[0].questions[0].id;
  r = await api('apiDraft', { cls, topic: T, round: 1, qid: q1, text: 'kept while locked' }, 'early@c2ken.net');
  ok(r.ok, 'B locked: typed writing is still saved as a draft');
  r = await api('apiStaff', { op: 'setTopic', cls, topic: T, open: true }, 'early@c2ken.net');
  ok(!r.ok && r.error === 'not-staff', 'B a pupil cannot open a topic');
  r = await api('apiStaff', { op: 'setTopic', cls, topic: 'no-such-topic', open: true }, OWNER);
  ok(!r.ok && r.error === 'bad-topic', 'B a topic that does not exist cannot be opened');
  r = await api('apiStaff', { op: 'setTopic', cls, topic: T, open: true }, 'teacher2@c2ken.net');
  ok(!r.ok && r.error === 'unknown-class', 'B control (v5): passcode staff cannot open a topic on a class they did not make');
  r = await api('apiStaff', { op: 'setTopic', cls, topic: T, open: true }, OWNER);
  ok(r.ok && r.open === true, 'B the owner opens Digital Data');
  r = await api('apiStaff', { op: 'classes' }, OWNER);
  ok(r.ok && r.classes.filter((c) => c.slug === cls)[0].open === true, 'B the class list shows it open');
  r = await api('apiStaff', { op: 'setTopic', cls, topic: T, open: false }, OWNER);
  const relock = await api('apiStage', { cls, topic: T, round: 1, stage: 1 }, 'early@c2ken.net');
  ok(r.ok && r.open === false && !relock.ok && relock.error === 'locked', 'B locked again: the stage refuses again');
  r = await api('apiStaff', { op: 'setTopic', cls, topic: T, open: true }, OWNER);
  const reopen = await api('apiStage', { cls, topic: T, round: 1, stage: 1 }, 'early@c2ken.net');
  ok(r.ok && reopen.ok && reopen.views.length === 27 && reopen.drafts[q1] === 'kept while locked', 'B opened again: the stage loads with the writing typed while locked');
  await post('/__set', { script: { 'cls:old-9z': JSON.stringify({ name: 'Old 9Z', o: OWNER, c: 1, r: { 'digital-data': 1 } }) } });
  r = await api('apiBoot', { cls: 'old-9z' }, 'early@c2ken.net');
  const oldSt = await api('apiStage', { cls: 'old-9z', topic: T, round: 1, stage: 1 }, 'early@c2ken.net');
  ok(r.ok && dd(r).open === true && oldSt.ok, 'B a class made before topic locking stays open');
  ok(r.ok && sw(r).open === false && sw(r).title === 'Software', 'B v6: on that old class Software starts locked (only Digital Data was ever open there)');
  const tp = (b, id) => (b.topics || []).filter((t) => t.id === id)[0] || {};
  ok(r.ok && r.topics.length === 9 && tp(r, 'impact').open === false && tp(r, 'cloud').open === false && tp(r, 'cyberspace').open === false && tp(r, 'databases').open === false && tp(r, 'spreadsheets').open === false && tp(r, 'hardware').open === false && tp(r, 'networks').open === false && tp(r, 'networks').title === 'Network technologies' && tp(r, 'hardware').title === 'Computer hardware' && tp(r, 'databases').title === 'Database applications' && tp(r, 'spreadsheets').title === 'Spreadsheet applications',
    'B v7: on that old class Databases, Spreadsheets, Computer hardware and Network technologies start locked too (the stays-open rule is Digital Data only)');
  for (const id of ['databases', 'spreadsheets', 'hardware', 'networks', 'cyberspace', 'cloud', 'impact']) { const x = await api('apiStage', { cls: 'old-9z', topic: id, round: 1, stage: 1 }, 'early@c2ken.net'); ok(!x.ok && x.error === 'locked', 'B v7 control: on the old class a ' + id + ' stage will not load (' + x.error + ')'); }

  r = await api('apiBoot', { cls });
  ok(r.ok && r.name === 'Aoife' && !r.needName && dd(r).round === 1 && dd(r).stages.length === 4, 'B pupil boot: name from the account, round 1, four stages');
  const nn = await api('apiBoot', { cls }, 'noname7@c2ken.net');
  ok(nn.ok && nn.needName, 'B no readable name -> needName');
  r = await api('apiName', { cls, name: 'Orla' }, 'noname7@c2ken.net');
  ok(r.ok && r.name === 'Orla', 'B name typed and kept');
  r = await api('apiName', { cls, name: '<b>x</b>' }, 'noname7@c2ken.net');
  ok(!r.ok, 'B a name with markup refused');

  const s1 = await api('apiStage', { cls, topic: T, round: 1, stage: 1 });
  const wantOrder = Judge.shuffle(BANK.stages[0].questions.map((q) => q.id), Judge.rng('pupil1@c2ken.net|1|1'));
  ok(s1.ok && s1.views.length === 27 && JSON.stringify(s1.order) === JSON.stringify(wantOrder), 'B stage 1: 27 views in the seeded order');
  ok(!/"keys"|"accept"|"dis"|"key":/.test(JSON.stringify(s1.views)) && Object.keys(s1.done).length === 0, 'B stage views carry no keys; nothing marked yet');
  const v0 = s1.views[0], q0 = s1.order[0];
  r = await api('apiMark', { cls, topic: T, round: 1, qid: q0, answer: {} });
  ok(!r.ok && r.error === 'incomplete', 'B an incomplete answer is refused, not marked 0');
  const a0 = Policy.answer(v0, 'pupil1@c2ken.net|1');
  r = await api('apiMark', { cls, topic: T, round: 1, qid: q0, answer: a0, idk: !!a0.idk });
  const first = r;
  ok(r.ok && !r.repeat && typeof r.r.marks === 'number' && r.r.scheme && r.r.scheme.lines.length, 'B marked: result + mark scheme come back');
  const other = v0.options ? { picks: v0.options.slice(0, v0.n).reverse() } : a0;
  r = await api('apiMark', { cls, topic: T, round: 1, qid: q0, answer: other });
  ok(r.ok && r.repeat && r.r.marks === first.r.marks && JSON.stringify(r.a) === JSON.stringify(first.a), 'B repeat submission returns the stored result unchanged');
  r = await api('apiFlag', { cls, topic: T, round: 1, qid: s1.order[1], on: true });
  ok(!r.ok && r.error === 'not-marked', 'B cannot flag an unmarked question');
  r = await api('apiFlag', { cls, topic: T, round: 1, qid: q0, on: true });
  ok(r.ok && r.f === true, 'B flag a marked question');
  r = await api('apiEval', { cls, topic: T, round: 1, stage: 1, payload: { rating: 3 } });
  ok(!r.ok && r.error === 'not-finished', 'B stage card refused before the stage is finished');
  // drafts
  r = await api('apiDraft', { cls, topic: T, round: 1, qid: s1.order[2], text: 'half an answer' });
  const s1b = await api('apiStage', { cls, topic: T, round: 1, stage: 1 });
  ok(r.ok && s1b.drafts[s1.order[2]] === 'half an answer' && s1b.done[q0] && s1b.done[q0].f === true, 'B draft kept; marked question and its flag restore');

  // play the whole round for pupil1
  let total = 0, sums = [];
  for (let st = 1; st <= 4; st++) { const p = await playStage('pupil1@c2ken.net', cls, 1, st); total += p.sum + (st === 1 ? first.r.marks : 0); sums.push(p.sum); }
  const s1c = await api('apiStage', { cls, topic: T, round: 1, stage: 1 });
  ok(Object.keys(s1c.drafts).length === 0, 'B drafts deleted once marked');
  r = await api('apiEval', { cls, topic: T, round: 1, stage: 'topic', payload: { rating: 2, unsure: [1], note: '' } });
  ok(!r.ok && r.error === 'not-finished', 'B topic card refused before the four stage cards');
  r = await api('apiEval', { cls, topic: T, round: 1, stage: 1, payload: { ticks: [1] } });
  ok(!r.ok && r.error === 'no-rating', 'B stage card needs a rating');
  for (let st = 1; st <= 4; st++) {
    r = await api('apiEval', { cls, topic: T, round: 1, stage: st, payload: { rating: st, ticks: [1, 0, 1], stageNote: st === 2 ? 'vectors' : '' } });
    if (!r.ok) ok(false, 'B stage card ' + st + ' ' + r.error);
  }
  ok(r.ok && r.allCards === true && r.done === false, 'B four stage cards saved -> allCards');
  r = await api('apiEval', { cls, topic: T, round: 1, stage: 1, payload: { rating: 4 } });
  ok(r.ok && r.repeat && r.e.rating === 1, 'B first save wins on a stage card');
  r = await api('apiEval', { cls, topic: T, round: 1, stage: 'topic', payload: { rating: 3, unsure: [0, 2], note: 'fine' } });
  ok(r.ok && r.done && JSON.stringify(r.e.unsure) === '[0]', 'B topic card saved; "fine" is exclusive');
  r = await api('apiBoot', { cls });
  const R1 = dd(r).rounds['1'];
  const m1 = [1, 2, 3, 4].reduce((t, k) => t + R1.s[k].m, 0), a1 = [1, 2, 3, 4].reduce((t, k) => t + R1.s[k].a, 0);
  ok(R1.done && a1 === 82 && m1 === total, 'B round 1 done: 82 answered, totals ' + m1 + ' = node judge ' + total);
  ok(R1.s[1].f.length === 1 && R1.s[1].f[0].id === q0, 'B flag shows on the round summary');

  // storage cost of one pupil-round
  const store = await post('/__store', {});
  const mine = Object.entries(store.script).filter(([k]) => k.indexOf(':pupil1@c2ken.net') !== -1);
  const writ = mine.reduce((n, [k, v]) => n + ((v.match(/"t":"[^"]*"/g) || []).join('').length), 0); // the unmarked writing, full length in this sit
  const bytes = mine.reduce((n, [k, v]) => n + k.length + v.length, 0) - writ;
  ok(bytes < 4096, 'B one pupil-round costs ' + bytes + ' bytes of Script Properties besides her writing (budget 4096)');
  const bigW = mine.reduce((m, [k, v]) => Math.max(m, Buffer.byteLength(k) + Buffer.byteLength(v)), 0);
  ok(writ > 5000 && bigW < 9216, 'B every record stays under the 9 KB a property holds with every writing box full (largest ' + bigW + ' bytes, writing ' + writ + ')');
  const big = Object.entries(store.script).reduce((m, [k, v]) => Math.max(m, k.length + v.length), 0);
  ok(big < 9216, 'B largest single value ' + big + ' bytes (< 9 KB)');

  // rounds: pupil2 part-way, pupil3 untouched
  await api('apiBoot', { cls }, 'pupil2@c2ken.net'); await api('apiBoot', { cls }, 'pupil3@c2ken.net');
  const p2 = await playStage('pupil2@c2ken.net', cls, 1, 1, { limit: 5 });
  r = await api('apiStaff', { op: 'openPupil', cls, email: 'pupil1@c2ken.net' }, OWNER);
  ok(r.ok && r.round === 2, 'B open round 2 for one pupil');
  const b1 = await api('apiBoot', { cls }), b3 = await api('apiBoot', { cls }, 'pupil3@c2ken.net'), b2 = await api('apiBoot', { cls }, 'pupil2@c2ken.net');
  ok(dd(b1).round === 2 && dd(b3).round === 1 && dd(b2).round === 1, 'B only that pupil moved (pupil1 2, pupil2 1, pupil3 1)');
  ok(dd(b1).rounds['1'].done && [1, 2, 3, 4].reduce((t, k) => t + dd(b1).rounds['1'].s[k].m, 0) === m1, 'B round 1 intact after round 2 opens');
  const r2 = await api('apiStage', { cls, topic: T, round: 2, stage: 1 });
  ok(r2.ok && JSON.stringify(r2.order) !== JSON.stringify(s1.order) && Object.keys(r2.done).length === 0, 'B round 2 is a new draw with nothing marked');
  const ro = await api('apiStage', { cls, topic: T, round: 1, stage: 1 });
  ok(ro.readOnly === true && Object.keys(ro.done).length === 27, 'B round 1 looks back read-only with all 27 answers');
  r = await api('apiStaff', { op: 'openClass', cls }, OWNER);
  ok(r.ok && r.round === 2, 'B open round 2 for the class');
  const unmarked = p2.s.order.find((id) => !p2.s.done[id] && p2.s.order.indexOf(id) >= 5);
  r = await api('apiMark', { cls, topic: T, round: 1, qid: unmarked, answer: Policy.answer(p2.s.views[p2.s.order.indexOf(unmarked)], 'x') }, 'pupil2@c2ken.net');
  ok(!r.ok && r.error === 'round-closed', 'B a closed round cannot be marked (' + r.error + ')');
  r = await api('apiBoot', { cls }, 'pupil2@c2ken.net');
  ok(dd(r).round === 2 && dd(r).rounds['1'].s[1].a === 5, 'B pupil2 now on round 2; round 1 keeps its 5 answers');
  r = await api('apiStaff', { op: 'openPupil', cls, email: 'pupil1@c2ken.net' }, OWNER);
  ok(r.ok && r.round === 3, 'B a pupil ahead of the class goes one further (3)');

  // tracker flags on synthetic records
  // v6: a round holds only its own questions (from/upto, DECISIONS 19.7), so the totals are counted per round
  const inR = (q, n) => (!q.from || n >= q.from) && (!q.upto || n <= q.upto);
  const xr = (n) => BANK.stages.map((s) => s.questions.filter((q) => inR(q, n)).reduce((t, q) => t + q.marks, 0)), qr = (n) => BANK.stages.map((s) => s.questions.filter((q) => inR(q, n)).length);
  const x = xr(2), q2 = qr(2), x1 = xr(1), q1n = qr(1);
  const syn = (e, m) => ({ s: { 1: { a: q2[0], m: m[0], f: [], e: e[0] }, 2: { a: q2[1], m: m[1], f: [], e: e[1] }, 3: { a: q2[2], m: m[2], f: [], e: e[2] }, 4: { a: q2[3], m: m[3], f: ['S4-N8'], e: e[3] } } });
  await post('/__set', { script: {
    'p:11a-dt:flaghigh@c2ken.net': JSON.stringify({ n: 'High', j: 1, o: {}, R: { 2: syn([{ r: 4, t: [1] }, { r: 3, t: [1] }, null, null], [Math.floor(x[0] * 0.49), Math.floor(x[1] * 0.2), 0, 0]) } }),
    'p:11a-dt:flaglow@c2ken.net': JSON.stringify({ n: 'Low', j: 1, o: {}, R: { 2: syn([{ r: 1, t: [0] }, { r: 2, t: [0] }, null, null], [Math.ceil(x[0] * 0.75), x[1], 0, 0]) } }),
    'p:11a-dt:control@c2ken.net': JSON.stringify({ n: 'Control', j: 1, o: {}, R: { 2: syn([{ r: 3, t: [1] }, { r: 2, t: [1] }, { r: 4, t: [] }, { r: 1, t: [] }], [Math.ceil(x[0] * 0.5), Math.floor(x[1] * 0.74), x[2], 0]) } }),
  } });
  r = await api('apiStaff', { op: 'tracker', cls, round: 2 }, OWNER);
  const row = (em) => r.rows.find((w) => w.email === em);
  const hi = row('flaghigh@c2ken.net'), lo = row('flaglow@c2ken.net'), co = row('control@c2ken.net');
  ok(hi && hi.s[1].flags.join() === "Thinks it's fine, isn't" && hi.s[2].flags.join() === "Thinks it's fine, isn't", "B flag \"Thinks it's fine, isn't\" fires (rating 3-4, under 50%)");
  ok(lo && lo.s[1].flags.join() === "Doing fine, doesn't think so" && lo.s[2].flags.join() === "Doing fine, doesn't think so", "B flag \"Doing fine, doesn't think so\" fires (rating 1-2, 75% or more)");
  ok(co && [1, 2, 3, 4].every((k) => co.s[k].flags.length === 0), 'B control record: rating 3 at 50%, rating 2 at 74%, rating 4 at 100%, rating 1 at 0% -> no flags');
  ok(r.maxRound === 3 && r.rows.length >= 6, 'B tracker lists every pupil; max round 3');
  ok(hi.s[4].fl.join() === 'new' || hi.s[4].fl.length === 1, 'B flagged questions shown by paper reference');
  r = await api('apiStaff', { op: 'csv', cls, round: 1 }, OWNER);
  const head = r.csv.split('\r\n')[0];
  ok(head === 'class,pupil,email,round,stage,marks,max,rating,ticks,stageNote,topicRating,unsure,note,flags,flagged,lastUsed', 'B CSV columns in order');
  const p1rows = r.csv.split('\r\n').filter((l) => l.indexOf('pupil1@c2ken.net') !== -1);
  const tk = ',2 of ' + BANK.stages[0].outcomes.length + ',';
  if (!(p1rows.length === 4 && p1rows[0].indexOf(tk) !== -1)) lines.push('  csv: ' + p1rows.join(' // ').slice(0, 600));
  ok(p1rows.length === 4 && p1rows[0].indexOf(tk) !== -1 && /No, I'm fine with all of it/.test(p1rows[0]), 'B CSV: 4 rows per pupil, ticks "2 of ' + BANK.stages[0].outcomes.length + '" (padded to the outcomes), unsure spelled out');
  r = await api('apiStaff', { op: 'pupil', cls, email: 'pupil1@c2ken.net', round: 1 }, OWNER);
  ok(r.ok && r.items.length === 82 && r.items.some((it) => it.text) && r.items.every((it) => it.ans && typeof it.ans === 'string' && it.q && it.i >= 1 && it.max >= 1), 'B pupil page: 82 marked items, each with its question and the answer in words, and the writing');
  ok(r.ok && r.row && [1, 2, 3, 4].every((k) => r.row.s[k].ax === x1[k - 1] && r.row.s[k].a === q1n[k - 1]) && r.stages.every((st, k) => st.outcomes.length === BANK.stages[k].outcomes.length), 'B pupil page: a finished pupil\'s percentage base is the whole stage; stage outcomes sent');
  const typed = r.items.filter((it) => /I don't know/.test(it.ans)).length, pairs = r.items.filter((it) => / → /.test(it.ans)).length;
  ok(pairs > 0, 'B pupil page: a matching answer reads "left → right" (' + pairs + ' items; "I don\'t know" on ' + typed + ')');
  r = await api('apiStaff', { op: 'rounds', cls }, OWNER);
  ok(r.ok && r.round === 2 && r.pupils.find((p) => p.email === 'pupil1@c2ken.net').round === 3, 'B rounds tab: class round 2, pupil1 on 3');
  r = await api('apiStaff', { op: 'classes' }, OWNER);
  ok(r.ok && r.classes.length === 1 && r.classes[0].pupils >= 6 && r.classes[0].mine, 'B classes tab lists the class with its pupils');
  // clearMe
  await api('apiBoot', { cls }, OWNER); await playStage(OWNER, cls, 2, 3, { limit: 3 });
  r = await api('apiStaff', { op: 'clearMe', cls }, OWNER);
  const st2 = await post('/__store', {});
  ok(r.ok && !Object.keys(st2.script).some((k) => k.indexOf(':' + OWNER) !== -1) && Object.keys(st2.script).some((k) => k.indexOf(':pupil1@c2ken.net') !== -1), 'B clearMe removes only the caller\'s record');
  // v4: part-done percentage base
  await api('apiBoot', { cls }, 'part@c2ken.net'); await playStage('part@c2ken.net', cls, 2, 1, { limit: 3 });
  const st3 = await post('/__store', {}), sh = JSON.parse(st3.script['q:' + cls + ':part@c2ken.net:2:1'] || '{}');
  const want = Object.keys(sh).reduce((t, id) => t + allQ.find((y) => y.q.id === id).q.marks, 0);
  r = await api('apiStaff', { op: 'tracker', cls, round: 2 }, OWNER);
  const pr = r.rows.find((w) => w.email === 'part@c2ken.net');
  ok(pr && pr.s[1].a === 3 && pr.s[1].ax === want && want > 0 && want < x[0] && pr.s[2].ax === 0, 'B part-done stage: the percentage base is the ' + want + ' marks answered so far, not the stage\'s ' + x[0]);
  // v4: a record written before v4 (no new fields anywhere) still loads on the tracker and the pupil page
  r = await api('apiStaff', { op: 'pupil', cls, email: 'control@c2ken.net', round: 2 }, OWNER);
  ok(r.ok && r.items.length === 0 && r.row && r.row.s[3].e && r.row.s[3].e.rating === 4 && r.row.E === null, 'B a v3-shaped record opens on the pupil page (cards kept, no answers to list)');
  // v4: Delete class
  await api('apiStaff', { op: 'check', pass: PASS }, 'maker@c2ken.net'); await api('apiStaff', { op: 'check', pass: PASS }, 'other@c2ken.net');
  r = await api('apiStaff', { op: 'create', name: 'Del Test' }, 'maker@c2ken.net');
  const dc = r.slug; await api('apiBoot', { cls: dc }, 'pd@c2ken.net');
  await api('apiStaff', { op: 'setTopic', cls: dc, topic: 'digital-data', open: true }, 'maker@c2ken.net'); await playStage('pd@c2ken.net', dc, 1, 1, { limit: 2 });
  const before = await post('/__store', {}), keep = Object.keys(before.script).filter((k) => k.indexOf(':' + cls + ':') !== -1 || k === 'cls:' + cls).sort();
  const had = Object.keys(before.script).filter((k) => k.indexOf(':' + dc + ':') !== -1).length;
  r = await api('apiStaff', { op: 'delete', cls: dc }, 'other@c2ken.net');
  ok(!r.ok && r.error === 'unknown-class', 'B control: another teacher cannot delete a class they did not make (to them it is not there)');
  r = await api('apiStaff', { op: 'delete', cls: dc }, 'maker@c2ken.net');
  const after = await post('/__store', {}), left = Object.keys(after.script).filter((k) => k.indexOf(':' + dc + ':') !== -1 || k === 'cls:' + dc);
  const kept = Object.keys(after.script).filter((k) => k.indexOf(':' + cls + ':') !== -1 || k === 'cls:' + cls).sort();
  const list = JSON.parse(after.script.classes || '[]');
  ok(r.ok && had >= 3 && left.length === 0 && list.indexOf(dc) === -1 && list.indexOf(cls) !== -1, 'B Delete class removes the class and its ' + had + ' records');
  ok(JSON.stringify(kept) === JSON.stringify(keep) && keep.every((k) => after.script[k] === before.script[k]), 'B control: the other class keeps every record, byte for byte (' + keep.length + ' keys)');
  r = await api('apiBoot', { cls: dc }, 'pd@c2ken.net');
  ok(!r.ok && r.error === 'unknown-class', 'B a deleted class link says it is not a class');

  // v5: named teachers (DECISIONS §18). Straight in with their school account; they see and touch only the classes they made; the owner sees all.
  const NT = 'teacher3@c2ken.net', STR = 'teacher4@c2ken.net';
  await post('/__set', { script: { teachers: JSON.stringify(['Teacher3@c2ken.net']) } });
  r = await api('apiStaff', { op: 'check' }, NT);
  ok(r.ok && r.admitted === true && r.owner === false, 'B named teacher admitted with no passcode');
  r = await api('apiStaff', { op: 'check' }, STR);
  ok(r.ok && r.admitted === false, 'B control: a teacher not on the list and with no passcode is not admitted');
  r = await api('apiStaff', { op: 'classes' }, NT);
  ok(r.ok && r.classes.length === 0, 'B named teacher with no class sees no classes (not the owner\'s ' + cls + ')');
  r = await api('apiStaff', { op: 'create', name: '12B DT' }, NT);
  ok(r.ok && r.slug === '12b-dt', 'B named teacher makes 12B DT');
  r = await api('apiStaff', { op: 'classes' }, NT);
  ok(r.ok && r.classes.map((c) => c.slug).join() === '12b-dt' && r.classes[0].mine === true && r.classes[0].by === '', 'B named teacher sees only 12B DT, as hers');
  r = await api('apiStaff', { op: 'classes' }, OWNER);
  const o12 = r.classes.filter((c) => c.slug === '12b-dt')[0], o11 = r.classes.filter((c) => c.slug === cls)[0];
  ok(r.ok && o12 && o11 && o12.by === 'Orla' && o12.mine === false && o11.by === '' && o11.mine === true, 'B the owner sees 11A DT and 12B DT, "made by Orla" on hers');
  r = await api('apiStaff', { op: 'classes' }, 'teacher2@c2ken.net');
  ok(r.ok && r.classes.length === 0, 'B passcode staff who made no class see no classes');
  const snap = async () => { const st = await post('/__store', {}); return JSON.stringify(Object.keys(st.script).filter((k) => k.indexOf(':' + cls + ':') !== -1 || k === 'cls:' + cls).sort().map((k) => [k, st.script[k]])); };
  const was = await snap(), refused = [];
  for (const q of [{ op: 'topics' }, { op: 'setTopic', topic: T, open: false }, { op: 'rounds' }, { op: 'openClass' }, { op: 'openPupil', email: 'pupil1@c2ken.net' },
    { op: 'tracker' }, { op: 'pupil', email: 'pupil1@c2ken.net', round: 1 }, { op: 'csv', round: 1 }, { op: 'clearMe' }, { op: 'delete' }]) {
    const x = await api('apiStaff', Object.assign({ cls }, q), NT); if (!x.ok && x.error === 'unknown-class') refused.push(q.op);
  }
  ok(refused.length === 10 && (await snap()) === was, 'B control: every staff op on the owner\'s class is refused to the named teacher (' + refused.length + ' of 10) and its records are unchanged');
  r = await api('apiStaff', { op: 'tracker', cls: '12b-dt' }, OWNER);
  ok(r.ok && r.className === '12B DT', 'B the owner opens the named teacher\'s tracker');
  await post('/__set', { script: { hods: JSON.stringify(['hod@c2ken.net']) } });
  r = await api('apiStaff', { op: 'classes' }, 'hod@c2ken.net');
  ok(r.ok && r.classes.length >= 2, 'B a head of department sees every class');

  // ---- v6 (DECISIONS 19.9): Software beside Digital Data. Digital Data keeps its v5 keys and orders; Software has its own keys.
  const c6 = '11c-dt', P6 = 'six@c2ken.net', R6 = 'roundtwo@c2ken.net';
  r = await api('apiStaff', { op: 'create', name: '11C DT' }, OWNER);
  ok(r.ok && r.slug === c6, 'v6 class made: 11C DT');
  r = await api('apiStaff', { op: 'setTopic', cls: c6, topic: SW, open: true }, OWNER);
  ok(r.ok && r.open === true, 'v6 the owner opens Software on its own');
  r = await api('apiBoot', { cls: c6 }, P6);
  const swb = sw(r), swq = swb.stages ? swb.stages.reduce((t, s) => t + s.q, 0) : 0, swx = swb.stages ? swb.stages.reduce((t, s) => t + s.x, 0) : 0;
  ok(r.ok && r.topics.length === 9 && swb.open === true && dd(r).open === false && swb.round === 1 && swb.stages.length === 4 && swq === 29 && swx === 59 && swb.spec === '1.2',
    'v6 pupil boot: Software open (4 stages · ' + swq + ' questions · ' + swx + ' marks), Digital Data still locked');
  r = await api('apiStage', { cls: c6, topic: T, round: 1, stage: 1 }, P6);
  ok(!r.ok && r.error === 'locked', 'v6 control: Digital Data stays locked in that class (' + r.error + ')');
  r = await api('apiStage', { cls: c6, topic: 'not-built', round: 1, stage: 1 }, P6);
  ok(!r.ok && r.error === 'bad-topic', 'v6 control: a topic not built is refused (' + r.error + ')');
  r = await api('apiMark', { cls: c6, topic: SW, round: 1, qid: BANK.stages[0].questions[0].id, answer: {} }, P6);
  ok(!r.ok && r.error === 'locked', 'v6 control: a Digital Data question cannot be marked through the open Software topic (' + r.error + ')');
  let swAll = 0;
  for (let st = 1; st <= 4; st++) { const p = await playStage(P6, c6, 1, st, { topic: SW }); swAll += p.n; }
  ok(swAll === 29, 'v6 Software: all 29 questions marked by the server exactly as the judge marks them (' + swAll + ')');
  const swq1 = BANK_SW.stages[0].questions[0].id;
  await api('apiBoot', { cls: c6 }, 'drafter@c2ken.net');
  const dr6 = await api('apiDraft', { cls: c6, topic: SW, round: 1, qid: swq1, text: 'software draft' }, 'drafter@c2ken.net');
  let st6 = (await post('/__store', {})).script;
  const k6 = Object.keys(st6).filter((k) => k.indexOf(P6) !== -1).sort();
  ok(st6['t:' + c6 + ':' + P6 + ':software'] && JSON.parse(st6['t:' + c6 + ':' + P6 + ':software']).R[1] && st6['p:' + c6 + ':' + P6] &&
    [1, 2, 3, 4].every((st) => st6['q:' + c6 + ':' + P6 + ':1:software:' + st]) && ![1, 2, 3, 4].some((st) => st6['q:' + c6 + ':' + P6 + ':1:' + st]),
    'v6 Software keys: t:<class>:<pupil>:software holds the rounds; shards q:<class>:<pupil>:1:software:<stage>; no Digital Data shard written (' + k6.length + ' keys)');
  const dl6 = await api('apiStage', { cls: c6, topic: SW, round: 1, stage: 1 }, 'drafter@c2ken.net'), dl6d = await api('apiStage', { cls: c6, topic: SW, round: 1, stage: 2 }, 'drafter@c2ken.net');
  ok(dr6.ok && dl6.ok && dl6.drafts[swq1] === 'software draft' && dl6d.ok && !dl6d.drafts[swq1], 'v6 a Software draft comes back with its stage (and not with another stage)');
  r = await api('apiBoot', { cls: c6 }, P6);
  ok(sw(r).rounds['1'] && sw(r).rounds['1'].s[1].a === BANK_SW.stages[0].questions.length && dd(r).rounds['1'] && dd(r).rounds['1'].s[1].a === 0, 'v6 boot after play: Software round 1 answers counted; Digital Data untouched');
  r = await api('apiStaff', { op: 'tracker', cls: c6, topic: SW }, OWNER);
  const tr6 = r.ok && r.rows.find((w) => w.email === P6);
  ok(r.ok && r.title === 'Software' && tr6 && [1, 2, 3, 4].every((k) => tr6.s[k].a === BANK_SW.stages[k - 1].questions.length), 'v6 tracker with topic Software: title and Software rows');
  r = await api('apiStaff', { op: 'tracker', cls: c6 }, OWNER);
  const tr6d = r.ok && r.rows.find((w) => w.email === P6);
  ok(r.ok && r.title === 'Digital data' && (!tr6d || [1, 2, 3, 4].every((k) => !tr6d.s[k].a)), 'v6 control: the Digital Data tracker shows none of the Software answers');
  r = await api('apiStaff', { op: 'csv', cls: c6, topic: SW, round: 1 }, OWNER);
  ok(r.ok && r.filename === c6 + '-software-round-1.csv' && r.csv.split('\r\n').filter((l) => l.indexOf(P6) !== -1).length === 4, 'v6 CSV for Software: own file name, 4 rows for the pupil');
  r = await api('apiStaff', { op: 'rounds', cls: c6, topic: SW }, OWNER);
  ok(r.ok && r.title === 'Software' && r.round === 1, 'v6 Rounds tab with topic Software');

  // Digital Data rounds: round 1 = the v5 questions in the v5 orders; round 2 adds the 2026 questions (from:2) and drops the upto:1 ones
  r = await api('apiStaff', { op: 'setTopic', cls: c6, topic: T, open: true }, OWNER);
  await api('apiBoot', { cls: c6 }, R6);
  let same = 0, shown2 = [], r1ids = [];
  for (let st = 1; st <= 4; st++) {
    const s1 = await api('apiStage', { cls: c6, topic: T, round: 1, stage: st }, R6);
    const v5ids = BANK_V5.stages[st - 1].questions.map((q) => q.id), want = Judge.shuffle(v5ids, Judge.rng(R6 + '|1|' + st));
    if (s1.ok && JSON.stringify(s1.order) === JSON.stringify(want)) same++;
    r1ids = r1ids.concat(s1.order || []);
  }
  ok(same === 4 && r1ids.length === 82, 'v6 Digital Data round 1: every stage order is exactly the v5 order for that pupil (' + same + ' of 4 stages, ' + r1ids.length + ' questions)');
  const from2 = allQ.filter((y) => y.t === T && y.q.from === 2).map((y) => y.q), upto1 = allQ.filter((y) => y.t === T && y.q.upto === 1).map((y) => y.q);
  ok(from2.length && !from2.some((q) => r1ids.indexOf(q.id) !== -1), 'v6 round 1 holds none of the ' + from2.length + ' round-2 questions');
  r = await api('apiMark', { cls: c6, topic: T, round: 1, qid: from2[0].id, answer: {} }, R6);
  ok(!r.ok && r.error === 'bad-question', 'v6 control: a round-2 question cannot be marked in round 1 (' + r.error + ')');
  r = await api('apiStaff', { op: 'openPupil', cls: c6, topic: T, email: R6 }, OWNER);
  ok(r.ok && r.round === 2, 'v6 Digital Data round 2 opened for one pupil');
  r = await api('apiBoot', { cls: c6 }, R6);
  const r2q = dd(r).stages ? dd(r).stages.reduce((t, s) => t + s.q, 0) : 0, r2x = dd(r).stages ? dd(r).stages.reduce((t, s) => t + s.x, 0) : 0;
  ok(dd(r).round === 2 && r2q === 85 && r2x === 131 && sw(r).round === 1, 'v6 Digital Data round 2 = ' + r2q + ' questions · ' + r2x + ' marks; Software still round 1');
  shown2 = [];
  for (let st = 1; st <= 4; st++) { const s2 = await api('apiStage', { cls: c6, topic: T, round: 2, stage: st }, R6); shown2 = shown2.concat(s2.order || []); }
  ok(from2.every((q) => shown2.indexOf(q.id) !== -1) && !upto1.some((q) => shown2.indexOf(q.id) !== -1) && shown2.length === 85, 'v6 round 2 holds every 2026 question and none of the ' + upto1.length + ' round-1-only questions');
  r = await api('apiMark', { cls: c6, topic: T, round: 2, qid: upto1[0].id, answer: {} }, R6);
  ok(!r.ok && r.error === 'bad-question', 'v6 control: a round-1-only question cannot be marked in round 2 (' + r.error + ')');
  st6 = (await post('/__store', {})).script;
  ok(st6['p:' + c6 + ':' + R6] && !st6['t:' + c6 + ':' + R6 + ':digital-data'] && !Object.keys(st6).some((k) => k.indexOf(':digital-data:') !== -1 && /^q:/.test(k)), 'v6 Digital Data still writes the v5 keys (p: header, q: shards without a topic)');

  // ---- v7: Databases (1.3) and Spreadsheets (1.4) beside the first two; locked until opened; formula answers marked by the judge
  const c7 = '11d-dt', A7 = 'seven@c2ken.net', B7 = 'sevenb@c2ken.net';
  r = await api('apiStaff', { op: 'create', name: '11D DT' }, OWNER);
  ok(r.ok && r.slug === c7, 'v7 class made: 11D DT');
  for (const B of [BANK_DB, BANK_SS, BANK_HW, BANK_NW, BANK_CY, BANK_CL, BANK_IM]) {
    const r1 = (q) => (q.from || 1) <= 1; // round 1 only: questions with from:2 join later
    const id = B.id, nq = B.stages.reduce((t, s) => t + s.questions.filter(r1).length, 0), nx = B.stages.reduce((t, s) => t + s.questions.filter(r1).reduce((a, q) => a + q.marks, 0), 0);
    const pq = B.stages[0].questions.find((q) => q.form === 'pick1');
    await api('apiBoot', { cls: c7 }, A7);
    let x = await api('apiStage', { cls: c7, topic: id, round: 1, stage: 1 }, A7);
    const y = await api('apiMark', { cls: c7, topic: id, round: 1, qid: pq.id, answer: { picks: [pq.keys[0]] } }, A7);
    const z = await api('apiEval', { cls: c7, topic: id, round: 1, stage: 1, payload: { rating: 3 } }, A7);
    ok(!x.ok && x.error === 'locked' && !y.ok && y.error === 'locked' && !z.ok && z.error === 'locked', 'v7 ' + id + ' locked: stage, mark and stage card all refused to a pupil (' + [x.error, y.error, z.error].join(' ') + ')');
    r = await api('apiStaff', { op: 'setTopic', cls: c7, topic: id, open: true }, OWNER);
    ok(r.ok && r.open === true, 'v7 the owner opens ' + B.title);
    r = await api('apiBoot', { cls: c7 }, A7);
    const tb = tp(r, id), bq = tb.stages ? tb.stages.reduce((t, s) => t + s.q, 0) : 0, bx = tb.stages ? tb.stages.reduce((t, s) => t + s.x, 0) : 0;
    ok(r.ok && r.topics.length === 9 && tb.open === true && tb.title === B.title && tb.spec === B.spec && tb.stages.length === B.stages.length && bq === nq && bx === nx,
      'v7 pupil boot: ' + B.title + ' (' + tb.spec + ') open, ' + (tb.stages || []).length + ' stages · ' + bq + ' questions · ' + bx + ' marks');
    x = await api('apiStage', { cls: c7, topic: id, round: 1, stage: 1 }, A7);
    ok(x.ok && x.views.length === B.stages[0].questions.filter(r1).length && x.order.indexOf(pq.id) !== -1, 'v7 ' + id + ' stage 1 loads (' + (x.views || []).length + ' questions)');
    const pv = x.views[x.order.indexOf(pq.id)], wrong = pv.options.find((o) => pq.keys.indexOf(o) === -1);
    await api('apiBoot', { cls: c7 }, B7); await api('apiStage', { cls: c7, topic: id, round: 1, stage: 1 }, B7);
    const right = await api('apiMark', { cls: c7, topic: id, round: 1, qid: pq.id, answer: { picks: [pq.keys[0]] } }, A7);
    const bad = await api('apiMark', { cls: c7, topic: id, round: 1, qid: pq.id, answer: { picks: [wrong] } }, B7);
    ok(right.ok && right.r.marks === pq.marks && bad.ok && bad.r.marks === 0, 'v7 ' + id + ' ' + pq.id + ': the right pick scores ' + (right.r || {}).marks + ' of ' + pq.marks + ', a wrong pick scores ' + (bad.r || {}).marks);
  }
  // a formula item: its first accepted formula typed WITHOUT the leading = scores full marks; a rejected formula scores 0
  let fs7 = null;
  BANK_SS.stages.forEach((s) => s.questions.forEach((q) => { if (!fs7 && q.form === 'type' && q.items.length === 1 && q.items[0].formula && /^=/.test(q.items[0].accept[0])) fs7 = { q, st: s.n }; }));
  const fq = fs7.q, fit = fq.items[0], bare = fit.accept[0].replace(/^=/, '');
  for (const u of [A7, B7]) await api('apiStage', { cls: c7, topic: 'spreadsheets', round: 1, stage: fs7.st }, u);
  const fr = await api('apiMark', { cls: c7, topic: 'spreadsheets', round: 1, qid: fq.id, answer: { texts: [bare] } }, A7);
  const fw = await api('apiMark', { cls: c7, topic: 'spreadsheets', round: 1, qid: fq.id, answer: { texts: [fit.reject[0]] } }, B7);
  ok(fr.ok && fr.r.marks === fq.marks && fw.ok && fw.r.marks === 0, 'v7 formula ' + fq.id + ': "' + bare + '" (no =) scores ' + (fr.r || {}).marks + ' of ' + fq.marks + '; rejected "' + fit.reject[0] + '" scores ' + (fw.r || {}).marks);
  const nfT = allQ.filter((y) => y.t === 'spreadsheets' && y.q.form === 'type').reduce((t, y) => t + y.q.items.filter((it) => it.formula).length, 0);
  const nfG = allQ.filter((y) => y.t === 'spreadsheets' && y.q.form === 'gaps').reduce((t, y) => t + y.q.gaps.filter((g) => g.formula).length, 0);
  ok(nfT + nfG === 26, 'v7 Spreadsheets carries ' + (nfT + nfG) + ' formula answers (26 designed: ' + nfT + ' type items, ' + nfG + ' gaps)');
  const gq = allQ.find((y) => y.t === 'spreadsheets' && y.q.form === 'gaps' && y.q.gaps.some((g) => g.formula)), gv = gq && ctx.viewFor_(A7, 1, gq.q);
  ok(gv && Array.isArray(gv.fml) && gv.fml.length === gq.q.gaps.length && gv.fml.some(Boolean), 'v7 a formula gap (' + (gq && gq.q.id) + ') reaches the page view as fml ' + JSON.stringify(gv && gv.fml));
  r = await api('apiStaff', { op: 'tracker', cls: c7, topic: 'spreadsheets' }, OWNER);
  ok(r.ok && r.title === 'Spreadsheet applications' && r.rows.some((w) => w.email === A7), 'v7 tracker with topic Spreadsheets: title and the pupil\'s row');
}
main();
