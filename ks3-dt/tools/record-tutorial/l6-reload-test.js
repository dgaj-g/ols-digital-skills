/* THE OPERATION · reload gate (V108, F-J1L6-R1 from the 30 Nov live walk). node tools/record-tutorial/l6-reload-test.js
   The live channel (live.js makeFireBus) on a fake database with the compat API, two engines (engine2.js), virtual time.
   A pupil who reloads mid-operation must get HER OWN finds back (the partner's always came back), once each, and only
   for the patient she is on. CONTROL: the V107 live.js + engine2.js from git (05f4f51b) must FAIL the first check.
   Exit 0 only if every gate passes and every control fails. */
var path = require('path'), cp = require('child_process'), Mod = require('module');
var ROOT = path.join(__dirname, '../../..'), L6 = path.join(__dirname, '../../platform/assets/l6');
var fails = 0, n = 0;
function gate(name, ok, detail) { n++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail != null ? '  [' + detail + ']' : '')); if (!ok) fails++; }
function control(name, ok, detail) { n++; console.log((!ok ? 'ok   control fails as it must: ' : 'FAIL control PASSED: ') + name + (detail != null ? '  [' + detail + ']' : '')); if (ok) fails++; }

function fromGit(rev, file) {
  var src = cp.execSync('git -C ' + JSON.stringify(ROOT) + ' show ' + rev + ':ks3-dt/platform/assets/l6/' + file, { encoding: 'utf8' });
  var m = new Mod(path.join(L6, file)); m.filename = path.join(L6, file); m.paths = Mod._nodeModulePaths(L6); m._compile(src, path.join(L6, file)); return m.exports;
}
/* a fake Realtime Database: rooms/{code}/{seat}/{push} lists, child_added replays what is there then streams, all async (a queue) */
function fakeDb() {
  var lists = {}, subs = {}, q = [], key = 0;
  function snap(k, v) { return { key: k, val: function () { return v; } }; }
  function R(p) {
    return {
      child: function (c) { return R(p + '/' + c); },
      push: function (v) { var k = 'k' + String(++key).padStart(6, '0'); (lists[p] = lists[p] || []).push({ k: k, v: v }); (subs[p] || []).forEach(function (f) { q.push(function () { f(snap(k, v)); }); }); return Promise.resolve(); },
      on: function (ev, f) {
        if (p === '.info/connected') { q.push(function () { f(snap(null, true)); }); return; }
        if (ev !== 'child_added') return;
        (lists[p] || []).slice().forEach(function (x) { q.push(function () { f(snap(x.k, x.v)); }); });
        (subs[p] = subs[p] || []).push(f);
      },
      set: function () { return Promise.resolve(); },
      remove: function () { lists = {}; return Promise.resolve(); }
    };
  }
  return { ref: R, flush: function () { var g = 0; while (q.length && g++ < 10000) q.shift()(); } };
}
function world(OPL, OPE) {
  var t = 1000, db = fakeDb(), clock = { now: function () { return t; } }, buses = [];
  function seat(s, round) {
    var bus = OPL.makeFireBus(db, 'R1', s, { now: clock.now, beatMs: 3600000 }); buses.push(bus);
    var E = OPE.makeEngine({ seat: s, seats: ['A', 'B'], bus: bus, rnd: function () { return 0.3; }, clock: clock, idleMs: 40000 });
    if (round) E.setRound(round);
    bus.on(E.receive); E.hello(); return { E: E, bus: bus };
  }
  return { seat: seat, flush: db.flush, at: function (ms) { t = ms; }, close: function () { buses.forEach(function (b) { b.close(); }); } };
}
function solve(E, part) { E.tap(part); return E.card(part); }
function mineOf(E) { return ['mem', 'drive', 'cpu', 'gpu', 'fan', 'psu'].filter(function (p) { return E.S.parts[p].status === 'sealed' && E.S.parts[p].by === E.S.seat; }); }

function walk(OPL, OPE, stays) {
  var w = world(OPL, OPE), r = {};
  var A = w.seat('A'), B = w.seat('B'); w.flush();
  A.E.begin(); B.E.begin(); w.at(2000);
  r.solved = [solve(A.E, 'mem'), solve(A.E, 'cpu'), solve(A.E, 'fan'), A.E.tap('fluff'), solve(B.E, 'drive')].join(','); w.flush();
  /* as on the live walk, her partner has gone on to the contest (his page is closed), so nobody answers her hello */
  if (!stays) B.bus.close();
  /* she reloads at 5 s: a new page, a new bus, a new engine on the same seat */
  w.at(5000); A.bus.close(); var A2 = w.seat('A'); w.flush(); A2.E.begin();
  r.afterReload = { mine: mineOf(A2.E).join(','), hisDrive: A2.E.S.parts.drive.status === 'sealed' && A2.E.S.parts.drive.by === 'B', fluff: A2.E.S.fluff, countA: A2.E.S.counts.A, countB: A2.E.S.counts.B, n: mineOf(A2.E).length + 1 };
  /* a find made after the reload comes back after the NEXT reload, and nothing is counted twice */
  w.at(6000); r.gpu = solve(A2.E, 'gpu'); w.flush();
  w.at(9000); A2.bus.close(); var A3 = w.seat('A'); w.flush();
  r.second = { mine: mineOf(A3.E).join(','), countA: A3.E.S.counts.A, chart: A3.E.S.chart.length };
  if (stays) r.partnerView = { countA: B.E.S.counts.A, mine: ['mem', 'cpu', 'fan', 'gpu'].every(function (p) { return B.E.S.parts[p].status === 'sealed' && B.E.S.parts[p].by === 'A'; }) };
  /* on the NEXT patient (round 1, from draft.opRound) the last patient's finds stay away */
  w.at(12000); A3.bus.close(); var A4 = w.seat('A', 1); w.flush();
  r.nextPatient = { round: A4.E.S.round, sealed: ['mem', 'drive', 'cpu', 'gpu', 'fan', 'psu'].filter(function (p) { return A4.E.S.parts[p].status === 'sealed'; }).length, fluff: A4.E.S.fluff };
  w.close(); return r;
}

var OPL = require(path.join(L6, 'live.js')), OPE = require(path.join(L6, 'engine2.js'));
var r = walk(OPL, OPE, false);
gate('setup: she found mem, cpu, fan and pulled the fluff; he found drive', /^right,right,right,[^,]+,right$/.test(r.solved), r.solved);
gate('partner gone on: after a reload her own 3 finds are back as hers, his find too, the fluff stays gone', r.afterReload.mine === 'mem,cpu,fan' && r.afterReload.hisDrive && r.afterReload.fluff === 'gone' && r.afterReload.countA === 3 && r.afterReload.countB === 1, JSON.stringify(r.afterReload));
gate('a find made after the reload comes back after the next reload; nothing counted twice', r.gpu === 'right' && r.second.mine.split(',').sort().join(',') === 'cpu,fan,gpu,mem' && r.second.countA === 4 && r.second.chart === 5, JSON.stringify(r.second));
var s2 = walk(OPL, OPE, true);
gate('partner still there: his state reply and her own replay together count her finds once (3, then 4)', s2.afterReload.countA === 3 && s2.afterReload.mine === 'mem,cpu,fan' && s2.second.countA === 4, JSON.stringify([s2.afterReload, s2.second]));
gate('the partner PC still sees her 4 finds once each', s2.partnerView.countA === 4 && s2.partnerView.mine, JSON.stringify(s2.partnerView));
gate('on the next patient the last patient\'s finds do not come back', r.nextPatient.round === 1 && r.nextPatient.sealed === 0 && r.nextPatient.fluff === 'in', JSON.stringify(r.nextPatient));

var old = walk(fromGit('05f4f51b', 'live.js'), fromGit('05f4f51b', 'engine2.js'), false);
control('V107 live.js + engine2.js, partner gone on: her own 3 finds after a reload', old.afterReload.mine === 'mem,cpu,fan' && old.afterReload.countA === 3, JSON.stringify(old.afterReload));

console.log(fails ? fails + ' FAILED of ' + n : 'all ' + n + ' passed');
process.exit(fails ? 1 : 0);
