/* Sound Booth engine. Every judgement and every sample is made here. No words.
   Loads in the page and in node. Sound is made from numbers: no files. */
(function (g) {
  'use strict';
  var E = {};
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  E.rng = rng;
  E.RATE = 48000; E.STEPS = 8; E.STEP_S = 0.25; E.LOOP_S = 2;
  E.INS = ['kick', 'clap', 'bass', 'bell', 'hat'];
  /* highest pitch each instrument needs (Hz). A rate keeps a sound only if rate / 2 is above this. */
  E.TOP = { kick: 150, bass: 330, clap: 1200, bell: 2400, hat: 5000 };
  E.LADDER = [48000, 24000, 12000, 6000, 3000, 1500, 750];

  function voice(name, rate, buf, at, seed) {
    var r = rng(seed + 7), i, n, t, k, ph = 0, parts = [], two = 2 * Math.PI;
    if (name === 'kick') { n = Math.floor(0.2 * rate); for (i = 0; i < n && at + i < buf.length; i++) { t = i / rate; var f = 50 + 100 * Math.exp(-t * 22); ph += two * f / rate; buf[at + i] += 0.55 * Math.sin(ph) * Math.exp(-t * 14); } return; }
    if (name === 'bass') { parts = [[110, 0.30], [220, 0.16], [330, 0.09]]; n = Math.floor(0.23 * rate); }
    if (name === 'bell') { parts = [[2000, 0.16], [2400, 0.13]]; n = Math.floor(0.30 * rate); }
    if (name === 'clap') { for (k = 0; k < 14; k++) parts.push([800 + r() * 400, 0.055, r() * two]); n = Math.floor(0.11 * rate); }
    if (name === 'hat') { for (k = 0; k < 18; k++) parts.push([3600 + r() * 1400, 0.035, r() * two]); n = Math.floor(0.06 * rate); }
    if (name === 'echo') { parts = [[900, 0.012]]; n = Math.floor(0.2 * rate); }          /* a quiet note hidden under the drum */
    if (name === 'rumble') { parts = [[10, 0.06]]; n = Math.floor(0.24 * rate); }                    /* too low for any ear */
    if (name === 'shaker') { for (k = 0; k < 10; k++) parts.push([2600 + r() * 600, 0.012, r() * two]); n = Math.floor(0.09 * rate); } /* quiet, but it plays alone */
    if (name === 'air') { for (k = 0; k < 14; k++) parts.push([20500 + r() * 2500, 0.012, r() * two]); n = Math.floor(0.24 * rate); } /* the very top of the hi-hat */
    var dec = { bass: 9, bell: 11, clap: 30, hat: 60, echo: 10, air: 3, rumble: 2, shaker: 40 }[name];
    for (i = 0; i < n && at + i < buf.length; i++) { t = i / rate; var v = 0; for (k = 0; k < parts.length; k++) v += parts[k][1] * Math.sin(two * parts[k][0] * t + (parts[k][2] || 0)); buf[at + i] += v * Math.exp(-t * dec); }
  }
  /* grid[ins] = array of STEPS 0/1. only = one instrument name (for measuring). loops = how many times round. */
  E.render = function (grid, opt) {
    opt = opt || {}; var rate = opt.rate || E.RATE, loops = opt.loops || 1, stepN = Math.floor(E.STEP_S * rate), buf = new Float32Array(stepN * E.STEPS * loops), l, s, k;
    var list = E.INS.concat(opt.extra || []);
    for (l = 0; l < loops; l++) for (s = 0; s < E.STEPS; s++) for (k = 0; k < list.length; k++) { var ins = list[k]; if (opt.only && opt.only !== ins) continue; if (opt.omit && opt.omit.indexOf(ins) >= 0) continue; var on = E.plays(grid, ins, s); if (on) voice(ins, rate, buf, (l * E.STEPS + s) * stepN, s * 31 + k); }
    return buf;
  };
  /* the quiet layers the booth also recorded: when each one plays */
  E.EXTRA = { air: { pitch: 21000, loud: 1, share: 26 }, echo: { pitch: 900, loud: 1, share: 16, under: 'kick' }, rumble: { pitch: 10, loud: 2, share: 10 }, shaker: { pitch: 3000, loud: 1, share: 8 } };
  E.LOUD = { kick: 5, bass: 4, clap: 4, bell: 3, hat: 2 }; E.PITCH = { kick: 100, bass: 220, clap: 1000, bell: 2400, hat: 4500 };
  E.loudAt = function (grid, s) { return ['kick', 'clap', 'bass'].some(function (n) { return grid[n] && grid[n][s]; }); };
  E.plays = function (grid, ins, s) { if (ins === 'air') return true; if (ins === 'echo') return E.loudAt(grid, s); if (ins === 'rumble') return s % 4 === 0; if (ins === 'shaker') return !E.loudAt(grid, s); return !!(grid[ins] && grid[ins][s]); };
  /* the layers of HER track, with each one's share of the file (they add up to 100) */
  E.layers = function (grid) { var u = E.used(grid), out = [], rest = 100, ex = Object.keys(E.EXTRA).filter(function (x) { for (var s = 0; s < E.STEPS; s++) if (E.plays(grid, x, s)) return true; return false; }); ex.forEach(function (x) { rest -= E.EXTRA[x].share; }); u.forEach(function (n, i) { var sh = Math.floor(rest / u.length) + (i < rest % u.length ? 1 : 0); out.push({ id: n, pitch: E.PITCH[n], loud: E.LOUD[n], share: sh, own: true }); }); ex.forEach(function (k) { out.push({ id: k, pitch: E.EXTRA[k].pitch, loud: E.EXTRA[k].loud, share: E.EXTRA[k].share }); }); return out; };
  /* her squeeze: which listeners of ten notice, and what is saved */
  E.squeeze = function (grid, gone) { var L = E.layers(grid), saved = 0, notice = 0, heard = []; L.forEach(function (l) { if (gone.indexOf(l.id) < 0) return; saved += l.share; var h = E.hears(grid, l); if (h === 'heard') { heard.push(l.id); notice = Math.max(notice, l.loud >= 2 ? 10 : 3); } }); return { saved: saved, notice: notice, heard: heard }; };
  E.safest = function (grid) { var s = 0; E.layers(grid).forEach(function (l) { if (E.hears(grid, l) !== 'heard') s += l.share; }); return s; };
  E.rival = function (grid) { var s = 0; E.layers(grid).forEach(function (l) { if (E.hears(grid, l) === 'pitch') s += l.share; }); return s; };
  /* can an ear hear this layer? Pitch must be 20 to 20,000. A quiet layer is hidden if a much louder one plays every time it plays. */
  E.EAR = { lo: 20, hi: 20000 };
  E.hears = function (grid, L) { if (L.pitch < E.EAR.lo || L.pitch > E.EAR.hi) return 'pitch'; if (L.loud <= 1) { var all = true, any = false, s; for (s = 0; s < E.STEPS; s++) if (E.plays(grid, L.id, s)) { any = true; var cover = E.loudAt(grid, s); if (!cover) all = false; } if (any && all) return 'hidden'; } return 'heard'; };
  /* halve the rate properly: low-pass, then keep every second sample */
  var HB = (function () { var N = 63, M = 31, h = [], i, sum = 0; for (i = 0; i < N; i++) { var x = i - M, s = x === 0 ? 0.5 : Math.sin(Math.PI * 0.5 * x) / (Math.PI * x); h[i] = s * (0.54 - 0.46 * Math.cos(2 * Math.PI * i / (N - 1))); sum += h[i]; } for (i = 0; i < N; i++) h[i] /= sum; return h; })();
  function halve(buf) { var out = new Float32Array(Math.floor(buf.length / 2)), i, k, M = 31; for (i = 0; i < out.length; i++) { var c = i * 2, v = 0; for (k = 0; k < 63; k++) { var j = c + k - M; if (j >= 0 && j < buf.length) v += buf[j] * HB[k]; } out[i] = v; } return out; }
  /* the track as stored at a lower rate (the real numbers kept) */
  E.store = function (buf, base, rate) { var b = buf, r = base; while (r > rate) { b = halve(b); r = r / 2; } return b; };
  /* play the stored numbers straight: each number is held until the next one */
  E.hold = function (stored, factor) { var out = new Float32Array(stored.length * factor), i, k; for (i = 0; i < stored.length; i++) for (k = 0; k < factor; k++) out[i * factor + k] = stored[i]; return out; };
  E.cut = function (buf, base, rate) { return E.hold(E.store(buf, base, rate), base / rate); };
  /* naive measuring: take the sound's value 'rate' times a second and hold it (what a click does) */
  E.measure = function (buf, base, rate) { var out = new Float32Array(buf.length), step = base / rate, i; for (i = 0; i < buf.length; i++) out[i] = buf[Math.min(buf.length - 1, Math.floor(Math.floor(i / step) * step))]; return out; };
  E.measureAt = function (buf, base, times) { var out = new Float32Array(buf.length), i, k = -1, v = 0; var idx = times.map(function (t) { return Math.floor(t * base); }); for (i = 0; i < buf.length; i++) { while (k + 1 < idx.length && idx[k + 1] <= i) { k++; v = buf[Math.min(buf.length - 1, idx[k])]; } out[i] = v; } return out; };
  /* bit depth: round every sample to the nearest of 2^bits levels */
  E.levels = function (bits) { return Math.pow(2, bits); };
  E.quant = function (buf, bits) { var L = E.levels(bits), out = new Float32Array(buf.length), i; for (i = 0; i < buf.length; i++) { var x = Math.max(-1, Math.min(1, buf[i])); out[i] = Math.round((x + 1) / 2 * (L - 1)) / (L - 1) * 2 - 1; } return out; };
  E.nearest = function (v, L) { return Math.round(v * (L - 1)); };          /* v in 0..1 -> level index */
  function energy(b) { var s = 0, i; for (i = 0; i < b.length; i++) s += b[i] * b[i]; return s; }
  E.energy = energy;
  /* share of one instrument's sound that is still there at a rate (measured on the real samples) */
  E.kept = function (ins, rate) { var g1 = {}; g1[ins] = [1, 0, 0, 0, 1, 0, 0, 0]; var a = E.render(g1, { only: ins }), b = E.store(a, E.RATE, rate); return energy(b) * (E.RATE / rate) / energy(a); };
  E.lostAt = function (ins, rate) { return E.TOP[ins] > rate / 2; };
  E.used = function (grid) { return E.INS.filter(function (n) { return grid[n] && grid[n].some(function (x) { return x; }); }); };
  /* limbo: which instruments in HER track are lost at a rate; lowest safe rate for her track */
  E.lostIn = function (grid, rate) { return E.used(grid).filter(function (n) { return E.lostAt(n, rate); }); };
  E.lowestSafe = function (grid) { var best = E.LADDER[0]; E.LADDER.forEach(function (r) { if (!E.lostIn(grid, r).length) best = r; }); return best; };
  /* file size in bytes */
  E.size = function (rate, bits, ch, secs) { return rate * bits * ch * secs / 8; };
  E.times = function (rate) { return E.RATE / rate; };
  /* upload race: seconds a file takes on a line */
  E.sendTime = function (bytes, lineBytesPerSec) { return bytes / lineBytesPerSec; };
  /* the squeezer's rounds: what it throws away, and whether an ear can catch it */
  E.SQUEEZE = [{ gone: 'bell', hear: true }, { gone: 'none', hear: false }, { gone: 'air', hear: false }, { gone: 'hat', hear: true }, { gone: 'echo', hear: false }];
  /* chart battle: 100 listeners. Each has a patience (bytes she will wait for), a fussiness, and some want stereo. */
  E.CHAMP = 86;
  var Q = [[0, 100000], [0.05, 144000], [0.15, 288000], [0.35, 576000], [0.65, 1152000], [0.95, 2880000], [1, 6000000]];
  function waitFor(u) { for (var i = 1; i < Q.length; i++) if (u <= Q[i][0]) return Math.round(Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * (u - Q[i - 1][0]) / (Q[i][0] - Q[i - 1][0])); return Q[Q.length - 1][1]; }
  E.listeners = function () { var r = rng(2026), out = [], i; for (i = 0; i < 100; i++) { var u = (i + r()) / 100, f = r(); out.push({ wait: waitFor(u), fuss: f < 0.1 ? 0 : f < 0.3 ? 1 : f < 0.6 ? 2 : 3, stereo: r() < 0.15, o: r() }); } out.sort(function (a, b) { return a.o - b.o; }); return out; };
  /* quality 0..3: loses one for each lost instrument (two at most) and one for 8 bits; squeezing costs nothing an ear can hear */
  E.quality = function (grid, set) { var q = 3 - Math.min(2, E.lostIn(grid, set.rate).length); if (set.bits === 8) q -= 1; return Math.max(0, q); };
  E.trackBytes = function (set) { var b = E.size(set.rate, set.bits, set.ch, set.secs); return set.squeeze ? Math.round(b / 10) : b; };
  E.chart = function (grid, set) { var q = E.quality(grid, set), by = E.trackBytes(set), L = E.listeners(), res = L.map(function (p) { if (by > p.wait) return 'gave'; if (q < p.fuss) return 'crunch'; if (set.ch === 1 && p.stereo) return 'flat'; return 'vote'; }); return { res: res, votes: res.filter(function (x) { return x === 'vote'; }).length, bytes: by, q: q }; };
  /* the hook tune: five seconds, made of notes */
  E.tune = function (rate) { rate = rate || 44100; var notes = [392, 440, 494, 587, 494, 440, 392, 330, 392, 494, 587, 784, 587, 494, 440, 392, 330, 392, 440, 392], buf = new Float32Array(rate * 5), n = Math.floor(rate * 0.25), i, k; for (k = 0; k < notes.length; k++) for (i = 0; i < n; i++) { var t = i / rate, f = notes[k]; buf[k * n + i] = (0.32 * Math.sin(2 * Math.PI * f * t) + 0.13 * Math.sin(4 * Math.PI * f * t) + 0.06 * Math.sin(6 * Math.PI * f * t)) * Math.exp(-t * 5) * Math.min(1, i / 60); } return buf; };

  /* ---- START: name that tune from the fewest samples ---- */
  var N = { C: 262, D: 294, E: 330, F: 349, G: 392, A: 440, B: 494 };
  E.TUNES = [
    { id: 'twinkle', n: 'C1 C1 G1 G1 A1 A1 G2 F1 F1 E1 E1 D1 D1 C2' },
    { id: 'jingle', n: 'E1 E1 E2 E1 E1 E2 E1 G1 C1 D1 E4' },
    { id: 'mary', n: 'E1 D1 C1 D1 E1 E1 E2 D1 D1 D2 E1 G1 G2' },
    { id: 'frere', n: 'C1 D1 E1 C1 C1 D1 E1 C1 E1 F1 G2 E1 F1 G2' },
    { id: 'london', n: 'G1 A1 G1 F1 E1 F1 G2 D1 E1 F2 E1 F1 G2' },
    { id: 'macdonald', n: 'G1 G1 G1 D1 E1 E1 D2 B1 B1 A1 A1 G2' }];
  E.UNIT = 0.22; E.TLADDER = [100, 200, 400, 800, 1600]; E.TPOINTS = [5, 4, 3, 2, 1]; E.TRECORD = 9;
  E.tuneNotes = function (t) { return t.n.split(' ').map(function (x) { return { f: N[x[0]], len: +x.slice(1) }; }); };
  E.tuneBuf = function (t) { var rate = E.RATE, ns = E.tuneNotes(t), tot = 0; ns.forEach(function (n) { tot += n.len; }); var buf = new Float32Array(Math.floor(tot * E.UNIT * rate)), at = 0;
    ns.forEach(function (n) { var len = Math.floor(n.len * E.UNIT * rate), i; for (i = 0; i < len; i++) { var tt = i / rate; buf[at + i] = (0.34 * Math.sin(2 * Math.PI * n.f * tt) + 0.1 * Math.sin(4 * Math.PI * n.f * tt)) * Math.exp(-tt * 3.5) * Math.min(1, i / 80) * Math.min(1, (len - i) / 300); } at += len; }); return buf; };
  /* measure at a rate: keep one sample, hold it until the next one */
  E.sampleAt = function (buf, base, rate) { var step = Math.round(base / rate), out = new Float32Array(buf.length), i; for (i = 0; i < buf.length; i++) out[i] = buf[i - i % step]; return out; };
  /* the pitch a note seems to have when it is measured too slowly */
  E.alias = function (f, rate) { return Math.abs(f - rate * Math.round(f / rate)); };
  E.tunePoints = function (step, right) { return right ? E.TPOINTS[step] : 0; };

  /* ---- PART 2: hold the levels ---- */
  E.CATCH = { ns: [6, 8, 10, 12, 12, 12], lives: 3, per: [760, 740, 720, 700, 640, 600], record: 16, maxBits: 6, xFrom: 3, ghostMiss: [0, 1, 1, 2] };
  E.catchN = function (bits) { return E.CATCH.ns[bits - 1]; };
  /* Crusher's catcher: 1 = he catches that sample. He always clears the record stage and always crashes on the stage after it. */
  E.ghost = function (seed, bits) {
    var n = E.catchN(bits), r = rng(seed + bits * 7919), a = [], i, top = Math.round(Math.log(E.CATCH.record) / Math.LN2), miss = bits <= top ? E.CATCH.ghostMiss[Math.min(bits, E.CATCH.ghostMiss.length) - 1] : E.CATCH.lives, at;
    for (i = 0; i < n; i++) a.push(1);
    while (miss > 0) { at = Math.floor(r() * n); if (a[at]) { a[at] = 0; miss--; } }
    return a;
  };
  E.ghostHeld = function (seed, from) { var b, held = 0; for (b = from || 1; b <= E.CATCH.maxBits; b++) { if (E.ghost(seed, b).filter(function (x) { return !x; }).length >= E.CATCH.lives) return held; held = E.levels(b); } return held; };
  E.waveV = function (k) { return 0.5 + 0.29 * Math.sin(2 * Math.PI * k / 9) + 0.15 * Math.sin(2 * Math.PI * k / 4 + 1); };
  E.catchOk = function (v, level, bits) { return level === E.nearest(v, E.levels(bits)); };
  E.offBy = function (bits) { return 50 / (E.levels(bits) - 1); };          /* biggest rounding error, % of full height */

  /* ---- PART 3: hold REC ---- */
  E.RECS = [{ rate: 8000, bits: 8, ch: 1, card: 48 }, { rate: 8000, bits: 16, ch: 1, card: 128 }, { rate: 16000, bits: 16, ch: 2, card: 320 }];
  E.RECRIVAL = [88, 90, 92];
  E.kbps = function (s) { return s.rate * s.bits * s.ch / 8 / 1000; };
  E.recLimit = function (s) { return s.card / E.kbps(s); };
  E.recJudge = function (s, secs) { var kb = E.kbps(s) * secs, burst = kb > s.card; return { kb: Math.round(kb), burst: burst, pct: burst ? 0 : Math.floor(kb / s.card * 100) }; };

  /* ---- PART 4: squeeze, note by note ---- */
  var plays0 = E.plays;
  E.plays = function (grid, ins, s) { if (grid.x) { if (grid.x[ins]) return !!grid.x[ins][s]; if (E.EXTRA[ins]) return false; } return plays0(grid, ins, s); };
  E.XROWS = ['shaker', 'air', 'rumble'];
  E.SQW = { kick: 5, clap: 5, bass: 5, bell: 4, hat: 4, shaker: 3, air: 3, rumble: 3 };
  E.SQWHO = { kick: 10, clap: 10, bass: 10, bell: 8, hat: 6, shaker: 3 };
  E.SQTRACKS = [
    { kick: [1, 0, 0, 0, 1, 0, 1, 0], clap: [0, 0, 1, 0, 0, 0, 0, 0], bass: [0, 1, 0, 0, 0, 0, 0, 0], bell: [0, 0, 0, 1, 0, 0, 0, 0], hat: [1, 1, 0, 0, 1, 0, 1, 1] },
    { kick: [1, 0, 0, 0, 0, 0, 0, 0], clap: [0, 0, 0, 0, 1, 0, 0, 0], bass: [0, 0, 0, 0, 0, 0, 1, 0], bell: [0, 1, 0, 1, 0, 1, 0, 0], hat: [0, 0, 1, 0, 0, 0, 0, 1] },
    { kick: [1, 1, 0, 0, 1, 1, 0, 0], clap: [0, 0, 1, 0, 0, 0, 1, 0], bass: [0, 0, 0, 1, 0, 0, 0, 1], bell: [1, 0, 0, 0, 0, 0, 0, 0], hat: [0, 0, 0, 0, 0, 1, 0, 0] },
    { kick: [0, 0, 0, 1, 0, 0, 0, 0], clap: [1, 0, 0, 0, 0, 0, 0, 0], bass: [0, 0, 0, 0, 0, 1, 0, 0], bell: [0, 0, 1, 0, 0, 0, 1, 0], hat: [0, 1, 0, 0, 1, 0, 0, 1] }];
  E.sqGrid = function (grid) { var g2 = {}, k; E.INS.forEach(function (n) { g2[n] = (grid[n] || [0, 0, 0, 0, 0, 0, 0, 0]).slice(); }); g2.x = { shaker: [1, 1, 1, 1, 1, 1, 1, 1], air: [1, 1, 1, 1, 1, 1, 1, 1], rumble: [1, 0, 0, 0, 1, 0, 0, 0] }; return g2; };
  E.sqRows = function () { return E.INS.concat(E.XROWS); };
  E.sqHas = function (g2, row, s) { return !!(g2.x[row] ? g2.x[row][s] : g2[row][s]); };
  /* can an ear tell this note has gone? */
  E.sqHear = function (g2, row, s) { if (row === 'air' || row === 'rumble') return 'pitch'; if (row === 'shaker') return E.loudAt(g2, s) ? 'hidden' : 'heard'; return 'heard'; };
  E.sqTotal = function (g2) { var t = 0; E.sqRows().forEach(function (r) { for (var s = 0; s < 8; s++) if (E.sqHas(g2, r, s)) t += E.SQW[r]; }); return t; };
  /* gone = { 'row:s': 1 } */
  E.sqJudge = function (g2, gone) { var w = 0, notice = 0, heard = []; Object.keys(gone).forEach(function (k) { if (!gone[k]) return; var p = k.split(':'), r = p[0], s = +p[1]; if (!E.sqHas(g2, r, s)) return; w += E.SQW[r]; if (E.sqHear(g2, r, s) === 'heard') { heard.push(k); notice = Math.max(notice, E.SQWHO[r]); } }); return { saved: Math.round(100 * w / E.sqTotal(g2)), notice: notice, heard: heard }; };
  E.sqPick = function (g2, kinds) { var gone = {}; E.sqRows().forEach(function (r) { for (var s = 0; s < 8; s++) if (E.sqHas(g2, r, s) && kinds.indexOf(E.sqHear(g2, r, s)) >= 0) gone[r + ':' + s] = 1; }); return gone; };
  E.sqRival = function (g2) { return E.sqJudge(g2, E.sqPick(g2, ['pitch'])).saved; };
  E.sqBest = function (g2) { return E.sqJudge(g2, E.sqPick(g2, ['pitch', 'hidden'])).saved; };
  E.sqCut = function (g2, gone) { var g3 = { x: {} }, r; E.INS.forEach(function (n) { g3[n] = g2[n].map(function (v, s) { return v && !gone[n + ':' + s] ? 1 : 0; }); }); E.XROWS.forEach(function (n) { g3.x[n] = g2.x[n].map(function (v, s) { return v && !gone[n + ':' + s] ? 1 : 0; }); }); return g3; };
  E.sqRender = function (g3) { return E.render(g3, { extra: E.XROWS }); };

  /* ---- PART 5: the live show ---- */
  E.LIVE = { tick: 500, seg: 5, warn: 3, rival: 64, crowd: 100, top: 96, of: 20, crackle: 8, stereo: 8, everyBits: 4, everyCh: 3, stut: 2 };
  E.LIVERATES = [24000, 12000, 6000, 3000];
  /* halvings the line asks for in each part of the show; the middle parts change order on a new go */
  E.liveSched = function (seed) { var mid = [2, 1, 3, 2, 3, 1, 2, 1, 3], r = rng(seed || 1), i, n = 0, ok = !seed;   /* the line never holds still for two parts running */
    while (!ok && n++ < 400) { for (i = mid.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = mid[i]; mid[i] = mid[j]; mid[j] = t; } ok = mid[0] !== 1; for (i = 1; i < mid.length; i++) if (mid[i] === mid[i - 1]) ok = false; }
    if (!ok) mid = [2, 1, 3, 2, 3, 1, 2, 1, 3];
    return [0, 1].concat(mid).map(function (h) { return E.LIVE.top / Math.pow(2, h); }); };
  E.liveNew = function (grid, seed) { var r = rng(77 + (seed || 0)), L = [], u = E.used(grid); u.forEach(function (n, k) { var each = Math.floor(E.LIVE.crowd / u.length) + (k < E.LIVE.crowd % u.length ? 1 : 0), i; var ix = [], j, t2, c = Math.round(each * E.LIVE.crackle / E.LIVE.of), s = Math.round(each * E.LIVE.stereo / E.LIVE.of); for (i = 0; i < each; i++) ix.push(i); for (i = each - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t2 = ix[i]; ix[i] = ix[j]; ix[j] = t2; }   /* the same number of each kind of listener for every pupil: nobody gets a luckier crowd */
      for (i = 0; i < each; i++) L.push({ ins: n, crackle: ix[i] < c, stereo: ix[i] >= c && ix[i] < c + s, on: true, why: '' }); }); return L; };
  /* the show always has all five sounds: the booth band plays any she left out */
  E.BAND = { kick: [1, 0, 0, 0, 1, 0, 0, 0], clap: [0, 0, 1, 0, 0, 0, 1, 0], bass: [0, 1, 0, 0, 0, 1, 0, 0], bell: [0, 0, 0, 1, 0, 0, 0, 1], hat: [1, 0, 1, 0, 1, 0, 1, 0] };
  E.fullGrid = function (grid) { var g2 = {}; E.INS.forEach(function (n) { g2[n] = (grid[n] && grid[n].some(function (x) { return x; })) ? grid[n].slice() : E.BAND[n].slice(); }); return g2; };
  E.liveCount = function (L) { return L.filter(function (p) { return p.on; }).length; };
  /* one half-second of the show */
  E.liveTick = function (L, grid, set, line, tick) { var out = { stutter: E.kbps(set) > line, left: [] };
    function drop(test, why, n) { for (var i = 0; i < L.length && n > 0; i++) if (L[i].on && test(L[i])) { L[i].on = false; L[i].why = why; out.left.push(why); n--; } }
    if (out.stutter) { drop(function () { return true; }, 'gave', E.LIVE.stut); return out; }
    E.lostIn(grid, set.rate).forEach(function (n) { drop(function (p) { return p.ins === n; }, 'lost', 1); });
    if (set.bits === 8 && tick % E.LIVE.everyBits === 0) drop(function (p) { return p.crackle; }, 'crunch', 1);
    if (set.ch === 1 && tick % E.LIVE.everyCh === 0) drop(function (p) { return p.stereo; }, 'flat', 1);
    return out; };
  /* a run of the whole show under a fixed plan: used to check the rival's number can be beaten */
  E.liveRun = function (grid, sched, plan) { var L = E.liveNew(grid, 0), t, ticks = sched.length * E.LIVE.seg * 2; for (t = 0; t < ticks; t++) { var line = sched[Math.floor(t / (E.LIVE.seg * 2))]; E.liveTick(L, grid, plan(line), line, t); } return E.liveCount(L); };

  /* ---- START: fool the sampler. Her line is PTS heights (0 to 1) over SECS seconds. ---- */
  E.FOOL = { secs: 6, pts: 360, nums: [16, 64], record: [55, 20], off: 0.1, lo: 220, hi: 880 };
  E.copyLine = function (line, n) { var L = line.length, out = new Array(L), i; for (i = 0; i < L; i++) { var x = i / (L - 1) * (n - 1), a = Math.floor(x), b = Math.min(n - 1, a + 1), fa = line[Math.round(a / (n - 1) * (L - 1))], fb = line[Math.round(b / (n - 1) * (L - 1))]; out[i] = fa + (fb - fa) * (x - a); } return out; };
  E.samplePts = function (line, n) { var o = [], i; for (i = 0; i < n; i++) { var k = Math.round(i / (n - 1) * (line.length - 1)); o.push([k / (line.length - 1), line[k]]); } return o; };
  E.fool = function (line, n) { var c = E.copyLine(line, n), bad = 0; line.forEach(function (v, i) { if (Math.abs(v - c[i]) > E.FOOL.off) bad++; }); return Math.round(100 * bad / line.length); };
  E.sineLine = function (hz, amp) { var o = [], i; for (i = 0; i < E.FOOL.pts; i++) o.push(0.5 + (amp || 0.4) * Math.sin(2 * Math.PI * hz * i / E.FOOL.pts * E.FOOL.secs)); return o; };
  E.lineHz = function (v) { return E.FOOL.lo * Math.pow(E.FOOL.hi / E.FOOL.lo, v); };
  /* real samples of a line: a tone whose pitch follows the heights */
  E.lineBuf = function (line, rate) { rate = rate || 24000; var N = Math.floor(rate * E.FOOL.secs / 2), buf = new Float32Array(N), ph = 0, i; for (i = 0; i < N; i++) { var x = i / N * (line.length - 1), a = Math.floor(x), v = line[a] + ((line[Math.min(line.length - 1, a + 1)] - line[a]) * (x - a)); ph += 2 * Math.PI * E.lineHz(v) / rate; buf[i] = 0.5 * Math.sin(ph); } return buf; };
  /* ---- PART 1: call his bluff. A sound survives when the rate is more than twice its pitch. ---- */
  E.BID = [16000, 12000, 10000, 8000, 6000, 5000, 4000, 3000, 2000, 1500, 1000, 500];
  E.REF = [['kick', 150], ['bass', 330], ['clap', 1200], ['bell', 2400], ['hat', 5000]];
  E.MYST = ['whistle', 'triangle', 'bird', 'flute', 'squeak', 'hum', 'siren', 'buzz'];
  E.BLUFF = { rounds: 5, last: 3, secs: 14 };
  E.bluffPts = function (i) { return i === E.BLUFF.rounds - 1 ? E.BLUFF.last : 1; };   /* every round is played; the final round can still turn the match */
  E.bluffSafe = function (top, rate) { return rate > 2 * top; };
  E.bluffLow = function (top) { var best = null; E.BID.forEach(function (b) { if (E.bluffSafe(top, b)) best = b; }); return best || E.BID[0]; };
  E.bluffTop = function (r) { return Math.round(200 * Math.pow(34, r()) / 50) * 50; };            /* 200 to 6,800 Hz */
  E.MYBANDS = [[200, 450, ['hum', 'buzz']], [500, 1150, ['siren', 'flute']], [1200, 2800, ['whistle', 'bird']], [2850, 6800, ['triangle', 'squeak']]];   /* a mystery sound's name fits its pitch */
  E.bluffGame = function (seed, myTop) { var r = rng(seed), bands = E.MYBANDS.slice(), out = [{ name: 'mine', top: myTop, known: true }], i, j, t; for (i = bands.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = bands[i]; bands[i] = bands[j]; bands[j] = t; } for (i = 1; i < E.BLUFF.rounds; i++) { var bd = bands[(i - 1) % bands.length]; out.push({ name: bd[2][Math.floor(r() * bd[2].length)], top: Math.round(bd[0] * Math.pow(bd[1] / bd[0], r()) / 50) * 50, known: false }); } out.forEach(function (o, i) { o.est = o.known ? o.top : o.top * (0.88 + 0.24 * r()); o.limit = E.bluffLow(o.est); o.low = E.bluffLow(o.top); o.opens = i % 2 === 0 ? 'him' : 'me'; }); return out; };
  E.bluffOpen = function (R) { var i = E.BID.indexOf(R.limit); return E.BID[Math.max(0, i - 2)]; };
  /* his move when she has bid `bid`: call, or a lower bid (a bluff when below his own limit) */
  E.bluffRival = function (R, bid, r) { var i = E.BID.indexOf(bid), li = E.BID.indexOf(R.limit); if (i > li) return { call: true }; if (i < li) return { bid: E.BID[r() < 0.45 ? li : Math.min(li, i + 1 + Math.floor(r() * 2))] }; if (i < E.BID.length - 1 && r() < 0.6) return { bid: E.BID[i + 1], bluff: true }; return { call: true }; };
  E.alias = E.alias || function (top, rate) { return Math.abs(top - rate * Math.round(top / rate)); };
  E.bluffJudge = function (R, bid, bidder) { var ok = E.bluffSafe(R.top, bid); return { ok: ok, winner: ok ? bidder : (bidder === 'me' ? 'him' : 'me'), comes: ok ? R.top : Math.abs(R.top - bid * Math.round(R.top / bid)) }; };
  /* samples of the sound taken at `rate`, held, at 48,000 for the speaker */
  E.heldTone = function (top, rate, secs) { var N = Math.floor(48000 * (secs || 0.9)), buf = new Float32Array(N), i; for (i = 0; i < N; i++) { var k = Math.floor(i / 48000 * rate); buf[i] = 0.5 * Math.sin(2 * Math.PI * top * k / rate) * Math.min(1, (N - i) / 4000); } return buf; };
  /* ---- PART 3: stack the stick. Lanes across = quality, columns along = minutes. ---- */
  E.STICK = { cols: 12, lanes: 8, songs: 18, fall: 420, stars: { 4: 5, 2: 3, 1: 1 }, record: 62, cellMB: E.size(22050, 8, 1, 60) / 1e6 };
  E.stickSongs = function (seed) { var r = rng(seed), o = [], i, k, j, t; for (k = 0; k < E.STICK.songs / 3; k++) { var tri = [1, 2, 3]; for (i = 2; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = tri[i]; tri[i] = tri[j]; tri[j] = t; } o = o.concat(tri); } return o.map(function (m, n) { return { mins: m, id: n }; }); };   /* six songs of each length for every pupil, dealt three at a time in her own order: no lucky run of short songs */
  E.stickNew = function () { var d = [], i; for (i = 0; i < E.STICK.lanes; i++) d.push(0); return { depth: d, stars: 0, stored: 0, used: 0, over: false, blocks: [] }; };
  E.stickAt = function (S, lane, w) { var d = 0, i; for (i = lane; i < lane + w; i++) d = Math.max(d, S.depth[i]); return d; };
  E.stickFits = function (S, lane, w, len) { return lane >= 0 && lane + w <= E.STICK.lanes && E.stickAt(S, lane, w) + len <= E.STICK.cols; };
  E.stickLand = function (S, lane, w, len) { if (!E.stickFits(S, lane, w, len)) { S.over = true; return false; } var d = E.stickAt(S, lane, w), i; for (i = lane; i < lane + w; i++) S.depth[i] = d + len; S.stars += E.STICK.stars[w]; S.stored++; S.used += w * len; S.blocks.push({ lane: lane, w: w, len: len, d: d }); return true; };
  E.stickWaste = function (S, lane, w) { var d = E.stickAt(S, lane, w), x = 0, i; for (i = lane; i < lane + w; i++) x += d - S.depth[i]; return x; };
  /* the booth's own way of playing: squash every three-minute song once, sit it where least is wasted */
  E.stickPlan = function (S, song, mode) { var ws = mode === 'all4' ? [4, 2, 1] : (song.mins >= (mode === 'half' ? 1 : mode === 'smart' ? 2 : 3) ? [2, 1] : [4, 2, 1]), k, lane, best = null; for (k = 0; k < ws.length && !best; k++) for (lane = 0; lane + ws[k] <= E.STICK.lanes; lane++) if (E.stickFits(S, lane, ws[k], song.mins)) { var c = E.stickWaste(S, lane, ws[k]) * 10 + E.stickAt(S, lane, ws[k]); if (!best || c < best.c) best = { lane: lane, w: ws[k], c: c }; } return best; };
  E.stickRun = function (seed, mode) { var S = E.stickNew(), songs = E.stickSongs(seed), i; for (i = 0; i < songs.length; i++) { var p = E.stickPlan(S, songs[i], mode); if (!p) { S.over = true; break; } E.stickLand(S, p.lane, p.w, songs[i].mins); } return S; };
  /* ---- PART 4: don't wake the crowd. Take turns pulling one or two notes out. ---- */
  E.PROWS = [{ id: 'air', hz: 22000, loud: 3 }, { id: 'sparkle', hz: 16000, loud: 2 }, { id: 'shaker', hz: 6000, loud: 1 }, { id: 'bell', hz: 2400, loud: 3 }, { id: 'clap', hz: 1000, loud: 4 }, { id: 'bass', hz: 220, loud: 4 }, { id: 'kick', hz: 100, loud: 5 }, { id: 'rumble', hz: 15, loud: 3 }];
  E.CROWDS = [{ id: 'teen', lo: 20, hi: 20000 }, { id: 'gran', lo: 20, hi: 10000 }, { id: 'parent', lo: 20, hi: 15000 }];
  E.PULL = { rounds: 3, take: 2, kb: 6 };
  E.pullTrack = function (seed) { var r = rng(seed), T = { gone: {} }, pat = { kick: [[1, 0, 0, 0, 1, 0, 0, 0], [1, 0, 0, 1, 1, 0, 0, 0], [1, 0, 1, 0, 0, 0, 1, 0]], clap: [[0, 0, 1, 0, 0, 0, 1, 0], [0, 0, 0, 0, 1, 0, 0, 1]], bass: [[1, 0, 0, 1, 0, 0, 0, 0], [0, 1, 0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0, 0, 1]], bell: [[0, 1, 0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0, 1, 0]] };
    function some(n) { var a = [0, 0, 0, 0, 0, 0, 0, 0], c = 0; while (c < n) { var k = Math.floor(r() * 8); if (!a[k]) { a[k] = 1; c++; } } return a; }
    Object.keys(pat).forEach(function (k) { T[k] = pat[k][Math.floor(r() * pat[k].length)].slice(); }); T.shaker = some(5 + Math.floor(r() * 3)); T.sparkle = some(3 + Math.floor(r() * 3)); T.air = some(1 + Math.floor(r() * 3)); T.rumble = some(1 + Math.floor(r() * 2)); return T; };
  E.pullHas = function (T, row, s) { return !!T[row][s] && !T.gone[row + ':' + s]; };
  E.pullHear = function (T, C, row, s) { var R = E.PROWS.filter(function (x) { return x.id === row; })[0]; if (R.hz < C.lo || R.hz > C.hi) return 'pitch'; if (R.loud <= 2 && E.PROWS.some(function (x) { return x.loud >= 4 && E.pullHas(T, x.id, s); })) return 'hidden'; return 'heard'; };
  E.pullSafe = function (T, C) { var o = []; E.PROWS.forEach(function (R) { for (var s = 0; s < 8; s++) if (E.pullHas(T, R.id, s) && E.pullHear(T, C, R.id, s) !== 'heard') o.push(R.id + ':' + s); }); return o; };
  E.pullAll = function (T) { var o = []; E.PROWS.forEach(function (R) { for (var s = 0; s < 8; s++) if (E.pullHas(T, R.id, s)) o.push(R.id + ':' + s); }); return o; };
  E.pullWho = function (row) { var R = E.PROWS.filter(function (x) { return x.id === row; })[0]; return R.loud >= 4 ? 10 : R.loud === 3 ? 8 : R.loud === 2 ? 5 : 3; };
  /* his turn: how many safe notes he takes (0 = none left, he must wake them) */
  E.pullRival = function (n, r) { if (n <= 0) return 0; var best = n % 3; if (best && r() < 0.75) return best; return Math.min(n, 1 + Math.floor(r() * 2)); };
  E.pullFirst = function (n) { return n % 3 !== 0; };            /* true: going first wins with best play */

  /* ---- one pupil, one plan: her seeds come from who she is, so two pupils side by side get different games ---- */
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  E.hash = hash;
  E.seedOf = function (who, what, play) { return hash('booth|' + who + '|' + what + '|' + (play || 0)) || 1; };
  E.plan = function (who) { var o = {}; ['bluff', 'lev', 'stick', 'live', 'size', 'rec', 'tune', 'types', 'fool', 'sqz'].forEach(function (k) { o[k] = E.seedOf(who, k, 0); }); return o; };
  E.myTop = function (grid) { var t = 0; E.used(grid).forEach(function (n) { t = Math.max(t, E.TOP[n]); }); return t; };
  E.BEAT = { min: 3, secs: 30 };
  /* fool the sampler again: three samplers, each with its own bar */
  E.foolWon = function (pct, need) { return pct > need; };
  /* hold the levels: what a run is worth */
  E.catchHeld = function (bitsCleared) { return bitsCleared > 0 ? E.levels(bitsCleared) : 0; };
  /* squeeze: who wins the three goes */
  E.sqWinner = function (best, rival) { return best > rival ? 'me' : best === rival ? 'draw' : 'him'; };
  E.SQGOES = 3;
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  /* hold REC: eight recorders, three a game; the card holds a whole number of seconds */
  E.RECPOOL = [{ rate: 8000, bits: 8, ch: 1, card: 48 }, { rate: 8000, bits: 16, ch: 1, card: 128 }, { rate: 16000, bits: 16, ch: 2, card: 320 }, { rate: 16000, bits: 8, ch: 1, card: 112 },
    { rate: 8000, bits: 16, ch: 2, card: 288 }, { rate: 16000, bits: 16, ch: 1, card: 192 }, { rate: 32000, bits: 8, ch: 1, card: 160 }, { rate: 4000, bits: 8, ch: 1, card: 40 }];
  E.recSet = function (seed) { var r = rng(seed), a = E.RECPOOL.slice(), o = [], i; for (i = 0; i < 3; i++) o.push(a.splice(Math.floor(r() * a.length), 1)[0]); return o; };
  E.recWin = function (s, secs, i) { var j = E.recJudge(s, secs); return !j.burst && j.pct > E.RECRIVAL[i]; };
  /* name that tune: four tunes a game, four names each */
  E.TUNE = { n: 4, record: 12 };
  E.tuneSet = function (seed) { var r = rng(seed), ids = E.TUNES.map(function (t) { return t.id; }), o = [], i, j, t; for (i = ids.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
    for (i = 0; i < E.TUNE.n; i++) { var opts = [ids[i]], rest = ids.filter(function (x) { return x !== ids[i]; }); while (opts.length < 4) opts.push(rest.splice(Math.floor(r() * rest.length), 1)[0]); for (j = 3; j > 0; j--) { var k = Math.floor(r() * (j + 1)); t = opts[j]; opts[j] = opts[k]; opts[k] = t; } o.push({ id: ids[i], opts: opts }); } return o; };
  E.tuneById = function (id) { return E.TUNES.filter(function (t) { return t.id === id; })[0]; };
  /* be the sampler: press as each dot touches the line; the rate climbs a stage at a time */
  E.SAMP = { rates: [2, 3, 4, 5, 6, 7, 8], secs: 3, lives: 3, win: 0.4, cap: 150, lead: 1800, gap: 1000, record: 30, fast: 6, span: 1500, line: 0.25, beep: 90 };
  E.sampMarks = function () { var P = E.SAMP, o = [], t = P.lead, s, i, n, step; for (s = 0; s < P.rates.length; s++) { n = P.rates[s] * P.secs; step = 1000 / P.rates[s]; for (i = 0; i < n; i++) { o.push({ at: Math.round(t), st: s }); t += step; } t += P.gap; } return o; };
  E.sampWin = function (st) { return Math.min(E.SAMP.cap, E.SAMP.win * 1000 / E.SAMP.rates[st]); };
  E.sampNew = function () { return { k: 0, got: 0, lives: E.SAMP.lives, st: 0, over: false, hit: {} }; };
  function sampStep(M, g) { g.k++; var m = M[g.k]; if (!m) { g.over = true; return; } if (m.st !== g.st) { g.st = m.st; g.lives = E.SAMP.lives; } }
  /* a press: inside the window it is a catch; anywhere else it costs one life (and uses up a dot that is close) */
  E.sampPress = function (M, g, t) { var m = M[g.k], d; if (g.over || !m) return 'over'; d = Math.abs(t - m.at);
    if (d <= E.sampWin(m.st)) { g.hit[g.k] = 1; g.got++; sampStep(M, g); return 'hit'; }
    g.lives--; if (g.lives <= 0) { g.over = true; return 'out'; } if (d <= 500 / E.SAMP.rates[m.st]) sampStep(M, g); return 'miss'; };
  /* a dot that gets past the line uncaught costs one life */
  E.sampTick = function (M, g, t) { var ev = null, m; while (!g.over && (m = M[g.k]) && t > m.at + E.sampWin(m.st)) { g.lives--; if (g.lives <= 0) { g.over = true; ev = 'out'; } else { sampStep(M, g); ev = 'miss'; } } return ev; };
  E.sampV = function (t) { return 0.62 * Math.sin(t / 310) + 0.3 * Math.sin(t / 97 + 1); };
  E.sampHim = function (M, t) { var n = 0, i; for (i = 0; i < M.length && i < E.SAMP.record; i++) if (M[i].at <= t) n++; return n; };
  E.sampHz = function (v) { return Math.round(E.FOOL.lo + (E.FOOL.hi - E.FOOL.lo) * (v + 1) / 2); };
  /* number tune: a tune is a list of level numbers; the list grows by one each round */
  E.NUMS = { levels: 8, start: 3, record: 6, lives: 3, fast: 3, max: 12, per: 700, perStep: 45, perMin: 380, on: 0.7, wait: 600, hz: [262, 294, 330, 349, 392, 440, 494, 523], beep: 220 };
  E.numSeq = function (seed) { var r = rng(seed), o = [], v; while (o.length < E.NUMS.max) { v = Math.floor(r() * E.NUMS.levels); if (o.length && v === o[o.length - 1]) continue; if (o.length > 1 && v === o[o.length - 2] && r() < 0.6) continue; o.push(v); } return o; };
  E.numPer = function (len) { return Math.max(E.NUMS.perMin, E.NUMS.per - (len - E.NUMS.start) * E.NUMS.perStep); };
  E.numNew = function () { return { len: E.NUMS.start, j: 0, lives: E.NUMS.lives, done: 0, over: false }; };
  /* one click on a bar: right moves on (a finished list grows by one); wrong costs a life and the list plays again */
  E.numClick = function (seq, g, v) { if (g.over) return 'over'; if (v !== seq[g.j]) { g.lives--; g.j = 0; if (g.lives <= 0) { g.over = true; return 'out'; } return 'wrong'; }
    g.j++; if (g.j < g.len) return 'ok'; g.done = g.len; g.j = 0; if (g.len >= E.NUMS.max) { g.over = true; return 'top'; } g.len++; return 'round'; };
  /* left or right: which speaker has the sound; the time to answer shrinks; Crusher plays the same rounds */
  E.LR = { lives: 3, t0: 2000, k: 0.93, floor: 650, fast: 6, max: 60, blank: 200, hz: 440 };
  E.lrTime = function (i) { return Math.max(E.LR.floor, Math.round(E.LR.t0 * Math.pow(E.LR.k, i))); };
  E.lrSeq = function (seed) { var k, r, o, v, n, h; for (k = 0; k < 50; k++) { r = rng(seed + k * 7919); o = []; while (o.length < E.LR.max) { v = r(); v = v < 0.26 ? 'b' : v < 0.63 ? 'l' : 'r'; n = o.length; if (n > 1 && o[n - 1] === v && o[n - 2] === v) continue; o.push(v); } h = o.slice(0, 10).join(''); if (h.indexOf('b') >= 0 && h.indexOf('l') >= 0 && h.indexOf('r') >= 0) break; } return o; };
  E.lrGhost = function (seed) { var r = rng(seed + 17), m = [4 + Math.floor(r() * 5), 9 + Math.floor(r() * 5), 14 + Math.floor(r() * 6)]; return { miss: m, score: m[2] - 2 }; };
  /* Crusher after i rounds: his score, his lives, whether he missed the round just gone */
  E.lrHim = function (gh, i) { var lost = gh.miss.filter(function (x) { return x < i; }).length, played = Math.min(i, gh.miss[2] + 1); return { score: played - lost, lives: E.LR.lives - lost, out: lost >= E.LR.lives, missed: gh.miss.indexOf(i - 1) >= 0 }; };
  E.lrNew = function () { return { i: 0, lives: E.LR.lives, score: 0, over: false }; };
  E.lrAnswer = function (seq, g, v) { if (g.over) return 'over'; var ok = v === seq[g.i]; if (ok) g.score++; else g.lives--; g.i++; if (g.lives <= 0 || g.i >= seq.length) g.over = true; return ok ? 'ok' : g.over ? 'out' : 'wrong'; };
  /* quick mix: an endless run of tiny studio jobs. Every kind comes once in each bag of eight; the clock shortens after every four; from the second bag some jobs turn round (v = 1) */
  E.MIX = { kinds: ['stop', 'mash', 'hush', 'pop', 'ear', 'side', 'wave', 'ride'], turns: ['ear', 'side', 'wave'], lives: 3, record: 12, up: 4, k: 0.87, floor: 0.34, beat: 0.6, max: 99, fast: 18, card: 1000, cardMin: 560, why: 900, zone: [0.2, 0.11], hold: 0.42, grab: 14, baits: 5,
    ms: { stop: 3000, mash: 3600, hush: 2600, pop: 4200, ear: 4600, side: 2800, wave: 3600, ride: 4200 } };
  E.mixSpeed = function (i) { return Math.max(E.MIX.floor, Math.pow(E.MIX.k, Math.floor(i / E.MIX.up))); };
  E.mixSeq = function (seed) { var r = rng(seed), M = E.MIX, o = [], bag, i, j, t; while (o.length < M.max) { bag = M.kinds.slice(); for (i = bag.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = bag[i]; bag[i] = bag[j]; bag[j] = t; } if (o.length && o[o.length - 1] === bag[0]) { bag[0] = bag[1]; bag[1] = o[o.length - 1]; } o = o.concat(bag); } return o.slice(0, M.max); };
  E.mixRound = function (seed, i) {
    var M = E.MIX, r = rng(seed + 101 * (i + 1)), k = E.mixSeq(seed)[i], R = { k: k, v: 0, ms: Math.round(M.ms[k] * E.mixSpeed(i)) }, a, n, p, x, y;
    function heard() { return r() < 0.35 ? 16000 + Math.floor(r() * 8) * 500 : E.REF[Math.floor(r() * E.REF.length)][1]; } function high() { return 20500 + Math.floor(r() * 10) * 500; }
    r(); if (M.turns.indexOf(k) >= 0 && i >= M.kinds.length) R.v = r() < 0.5 ? 1 : 0;
    if (k === 'stop') { R.w = Math.max(M.zone[1], M.zone[0] - i * 0.003); R.z = 0.45 + r() * 0.33; }
    if (k === 'mash') R.n = 5 + Math.floor(r() * 3);
    if (k === 'pop') { R.at = []; n = [0, 1, 2, 3, 4, 5]; while (R.at.length < (i < 16 ? 4 : 5)) { p = n.splice(Math.floor(r() * n.length), 1)[0]; x = 0.08 + p * 0.155 + r() * 0.05; y = r(); R.at.push([x, y]); } }
    if (k === 'ear') { R.a = Math.floor(r() * 3); R.hz = []; for (n = 0; n < 3; n++) { do { a = (n === R.a) !== !!R.v ? high() : heard(); } while (R.hz.indexOf(a) >= 0); R.hz.push(a); } }
    if (k === 'side') R.a = Math.floor(r() * 4);
    if (k === 'wave') R.a = Math.floor(r() * 3);
    if (k === 'ride' || k === 'hush') { R.p = r() * 6; R.b = Math.floor(r() * M.baits); }
    return R; };
  E.mixCard = function (i, lost) { return Math.max(E.MIX.cardMin, Math.round(E.MIX.card * E.mixSpeed(i))) + (lost ? E.MIX.why : 0); };
  E.mixNew = function () { return { i: 0, lives: E.MIX.lives, score: 0, over: false }; };
  E.mixDone = function (g, ok) { if (g.over) return g; if (ok) g.score++; else g.lives--; g.i++; if (g.lives <= 0 || g.i >= E.MIX.max) g.over = true; return g; };
  /* level 2 of the four core games: one new rule each */
  E.L2 = { stickFall: 330, liveTick: 380, zapSpeed: 1.3 };
  /* squeeze a new mix: the beat is one of the booth's own */
  E.sqMix = function (seed, play) { var t = E.SQTRACKS[(seed + play) % E.SQTRACKS.length]; return E.sqGrid(t.grid || t); };
  /* the live show: the rule the rival's number is checked against */
  E.livePlans = {
    rateOnly: function (line) { var k; for (k = 0; k < E.LIVERATES.length; k++) if (E.kbps({ rate: E.LIVERATES[k], bits: 16, ch: 2 }) <= line) return { rate: E.LIVERATES[k], bits: 16, ch: 2 }; return { rate: E.LIVERATES[E.LIVERATES.length - 1], bits: 16, ch: 2 }; },
    twoTools: function (line) { var sets = [{ rate: 24000, bits: 16, ch: 2 }, { rate: 12000, bits: 16, ch: 2 }, { rate: 12000, bits: 8, ch: 2 }, { rate: 12000, bits: 8, ch: 1 }, { rate: 6000, bits: 8, ch: 1 }, { rate: 3000, bits: 8, ch: 1 }], k; for (k = 0; k < sets.length; k++) if (E.kbps(sets[k]) <= line) return sets[k]; return sets[sets.length - 1]; },
    nothing: function () { return { rate: 24000, bits: 16, ch: 2 }; }
  };
  E.liveShow = function (grid, seed, plan) { return E.liveRun(E.fullGrid(grid), E.liveSched(seed), plan); };
  /* a pupil with a pace: she cuts `early` half-seconds before each drop (or `lateDown` after it), turns back up `lateUp` half-seconds after each rise, or never (`stay`) */
  E.livePupil = function (grid, seed, o) { var g = E.fullGrid(grid), sched = E.liveSched(seed), L = E.liveNew(g, seed), per = E.LIVE.seg * 2, T = sched.length * per, at = [0], k, t, low = E.LIVE.top;
    for (k = 1; k < sched.length; k++) at.push(k * per + (sched[k] < sched[k - 1] ? (o.early ? -o.early : (o.lateDown || 0)) : (o.lateUp || 0)));
    for (t = 0; t < T; t++) { k = 0; while (k + 1 < sched.length && at[k + 1] <= t) k++; low = Math.min(low, sched[k]); E.liveTick(L, g, E.livePlans.twoTools(o.stay ? low : sched[k]), sched[Math.floor(t / per)], t); } return E.liveCount(L); };

  E.LIVEBITS = [16, 8]; E.LIVECH = [2, 1]; E.LISTEN = 10; E.RECBLIND = 2;   /* Hold REC: the clock hides after this many seconds, so she counts in her head */

  /* ---------- CRUSH YOUR BEAT, the dares: hit a file size while a sound stays alive or the bits stay up, against the clock ---------- */
  E.DARE = { secs: 60, rival: 5, forms: ['keep', 'both', 'keep', 'both', 'both', 'keep', 'both', 'keep', 'both', 'both', 'keep', 'both'], allBits: [16, 8, 4, 2], keep: ['clap', 'bell', 'hat'], min: [8, 16], kbits: [4, 8], full: { rate: 48000, bits: 16 } };
  E.dareNeed = function (ins) { var best = E.LADDER[0]; E.LADDER.forEach(function (r) { if (!E.lostAt(ins, r)) best = r; }); return best; };
  E.dareKB = function (rate, bits) { return Math.round(E.size(rate, bits, 1, E.LOOP_S) / 1000); };
  E.dares = function (seed) { var r = rng(seed || 1), out = [], last = '';
    function pick(a) { return a[Math.floor(r() * a.length)]; }
    E.DARE.forms.forEach(function (fm) { var d, k, n = 0;
      do { d = { form: fm }; { d.keep = pick(E.DARE.keep); if (fm === 'both') d.min = pick(E.DARE.min); d.sol = { rate: E.dareNeed(d.keep), bits: d.min || pick(E.DARE.kbits) }; }
        d.kb = E.dareKB(d.sol.rate, d.sol.bits); k = JSON.stringify(d); } while ((k === last || E.dareOne(d)) && n++ < 60);
      last = k; out.push(d); });
    return out; };
  E.dareOne = function (d) { var one = false; E.LADDER.slice(0, 6).forEach(function (r) { if (E.dareOk(d, { rate: r, bits: E.DARE.full.bits })) one = true; }); E.DARE.allBits.forEach(function (b) { if (E.dareOk(d, { rate: E.DARE.full.rate, bits: b })) one = true; }); return one; };   /* true when ONE click would do the dare: never dealt */
  E.dareOk = function (d, set) { return E.dareKB(set.rate, set.bits) <= d.kb && (!d.keep || !E.lostAt(d.keep, set.rate)) && (!d.min || set.bits >= d.min); };

  /* ---------- SQUEEZE IT, the real-time game: click away what no ear can hear before it reaches her file ----------
     A wave is a list of sounds sliding to the file. hid = no ear can hear it (above 20,000 Hz, below 20 Hz, or tiny and stuck to a loud one).
     Clicking a hid sound squeezes it out. Clicking a heard sound makes a listener notice. A hid sound that lands stays in her file. */
  E.ZAP = { his: 0.75, lives: 3, rows: 4, gap: [1500, 900], cross: [6000, 3900], trail: 0.18, show: 0.6, kb: { own: 10, host: 10, nearHi: 10, nearLo: 10, quiet: 6, high: 16, low: 14, mask: 8 },
    open: ['own', 'high', 'own', 'low', 'host'],
    rest: ['own', 'own', 'host', 'host', 'host', 'host', 'host', 'high', 'high', 'high', 'high', 'high', 'low', 'low', 'low', 'low', 'nearHi', 'nearHi', 'nearHi', 'nearLo', 'nearLo', 'nearLo', 'quiet', 'quiet', 'quiet'] };
  function zr(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  E.zapWave = function (grid, seed) {
    var Z = E.ZAP, r = zr(seed), rest = Z.rest.slice(), i, j, t, plan, own = E.used(grid), out = [], at = 0, lastQ = -9;
    if (!own.length) own = E.INS.slice();
    for (i = rest.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = rest[i]; rest[i] = rest[j]; rest[j] = t; }
    plan = Z.open.concat(rest);
    function ri(a, b, step) { return Math.round((a + r() * (b - a)) / step) * step; }
    function ref(id) { var k; for (k = 0; k < E.REF.length; k++) if (E.REF[k][0] === id) return E.REF[k][1]; return 440; }
    plan.forEach(function (kind, n) {
      var f = n / (plan.length - 1), cross = Math.round(Z.cross[0] + (Z.cross[1] - Z.cross[0]) * f), row = n % Z.rows, id, b;
      if (kind === 'own' || kind === 'host') { id = own[Math.floor(r() * own.length)]; b = { id: id, pitch: ref(id), loud: 3 + Math.floor(r() * 3), hid: 0 }; }
      else if (kind === 'high') b = { id: 'air', pitch: ri(20500, 25000, 500), loud: 1 + Math.floor(r() * 4), hid: 1 };
      else if (kind === 'low') b = { id: 'rumble', pitch: ri(5, 18, 1), loud: 2 + Math.floor(r() * 3), hid: 1 };
      else if (kind === 'nearHi') b = { id: 'whistle', pitch: ri(16000, 19500, 500), loud: 2 + Math.floor(r() * 2), hid: 0 };
      else if (kind === 'nearLo') b = { id: 'hum', pitch: ri(22, 45, 1), loud: 2 + Math.floor(r() * 3), hid: 0 };
      else b = { id: 'shaker', pitch: 3000, loud: 1, hid: 0 };
      b.kind = kind === 'host' ? 'own' : kind; b.at = at; b.cross = cross; b.row = row; b.kb = Z.kb[kind]; out.push(b);
      if (kind === 'host') out.push({ id: 'echo', pitch: Math.round(b.pitch * 1.1 / 10) * 10, loud: 1, hid: 1, kind: 'mask', at: at + Math.round(Z.trail * cross), cross: cross, row: row, kb: Z.kb.mask, host: out.length - 1 });
      at += Math.round(Z.gap[0] + (Z.gap[1] - Z.gap[0]) * f);
    });
    return out;
  };
  /* where the game stands: zaps = the sounds she clicked, t = the game clock in ms */
  E.zapJudge = function (wave, zaps, t) {
    var out = 0, total = 0, notices = 0, leak = 0, cur = -1, left = 0, missMask = 0;
    wave.forEach(function (b, i) { var z = zaps.indexOf(i) >= 0, landed = t >= b.at + b.cross; total += b.kb;
      if (z) { if (b.hid) out += b.kb; else notices++; } else if (landed) { if (b.hid) { leak += b.kb; if (b.kind === 'mask') missMask++; } } else { left++; if (cur < 0) cur = i; } });
    return { out: out, total: total, pct: Math.round(out / total * 100), notices: notices, leak: leak, cur: cur, left: left, done: cur < 0, spoil: notices >= E.ZAP.lives, missMask: missMask };
  };
  /* the Squeezer only knows the pitch rule: he never spots a tiny sound stuck to a loud one */
  E.zapRival = function (wave) { var o = 0, t = 0; wave.forEach(function (b) { t += b.kb; if (b.hid && b.kind !== 'mask') o += b.kb; }); return Math.round(o / t * 100); };
  /* the Squeezer works the same belt: his claw sits part of the way along and takes every sound the pitch rule allows */
  E.zapRivalAt = function (wave, t) { var o = 0, tot = 0; wave.forEach(function (b) { tot += b.kb; if (b.hid && b.kind !== 'mask' && t >= b.at + b.cross * E.ZAP.his) o += b.kb; }); return Math.round(o / tot * 100); };
  E.zapHisMiss = function (wave, t) { return wave.filter(function (b) { return b.kind === 'mask' && t >= b.at + b.cross * E.ZAP.his; }).length; };
  E.zapBest = function (wave) { var o = 0, t = 0; wave.forEach(function (b) { t += b.kb; if (b.hid) o += b.kb; }); return Math.round(o / t * 100); };
  E.zapEnd = function (wave) { var b = wave[wave.length - 1]; return b.at + b.cross; };
  /* DISCS: three to win in every extra game. Bronze = finish one go. Silver = the game's own win rule. Gold = a higher mark the rules can reach (gate G23 proves each one). A mark is the lowest best score that earns the disc. */
  E.DISC = {
    samp: { silver: E.SAMP.record + 1, gold: 45 }, nums: { silver: E.NUMS.record + 1, gold: 10 }, lr: { silver: 1, gold: 30 }, rec: { silver: 2, gold: E.RECS.length },
    tune: { silver: E.TUNE.record + 1, gold: 17 }, remix: { silver: E.DARE.rival + 1, gold: 9 }, mix: { silver: E.MIX.record + 1, gold: 25 }, lev: { silver: E.CATCH.record * 2, gold: Math.pow(2, E.CATCH.maxBits) },
    stick: { silver: E.STICK.record + 1, gold: 65 }, live: { silver: E.LIVE.rival + 1, gold: 68 }, sqz: { silver: 1, gold: 51 }
  };
  E.DISCN = 3;
  /* after gold the next thing to beat is her own best, unless it is already the most the rules allow (gate G23) */
  E.MOST = { samp: E.SAMP.rates.reduce(function (a, r) { return a + r * E.SAMP.secs; }, 0), nums: E.NUMS.max, lr: E.LR.max, rec: E.RECS.length, tune: E.TUNE.n * E.TPOINTS[0], remix: E.DARE.forms.length, mix: E.MIX.max, lev: Math.pow(2, E.CATCH.maxBits) };
  E.canBeat = function (id, x) { return !!(x && x.best) && !(E.MOST[id] && x.best >= E.MOST[id]); };
  E.discs = function (id, x, table) { var d = (table || E.DISC)[id], b = x && x.best || 0; if (!d || !x) return 0; return b >= d.gold ? 3 : b >= d.silver ? 2 : (b || x.fin || x.played || x.did) ? 1 : 0; };
  E.discNext = function (id, x, table) { var n = E.discs(id, x, table); return n >= E.DISCN ? null : { disc: n + 1, mark: n === 2 ? (table || E.DISC)[id].gold : n === 1 ? (table || E.DISC)[id].silver : 0 }; };
  /* ---------- the saved copy ----------
     The platform keeps a small copy of her place. Three lists are long (the live crowd, the tune she drew, the packed stick),
     so they travel as short strings and come back exactly as they were. Anything the packer does not know is left alone. */
  E.SAVE = { lists: 2400, why: ['lost', 'crunch', 'flat', 'gave'] };
  function c36(n) { return n.toString(36); }
  function isInt(n, top) { return typeof n === 'number' && n === Math.floor(n) && n >= 0 && n <= top; }
  function packLs(a) { if (!a || !a.map || !a.length) return a; var bad = 0, s = a.map(function (p) { var i = E.INS.indexOf(p.ins), w = p.on ? 0 : E.SAVE.why.indexOf(p.why) + 1; if (i < 0 || (!p.on && !w) || (p.on && p.why) || Object.keys(p).length !== 5) bad = 1; return c36(i * 4 + (p.crackle ? 2 : 0) + (p.stereo ? 1 : 0)) + w; }).join(''); return bad ? a : s; }
  function openLs(s) { if (typeof s !== 'string') return s; var a = [], k, v, w; for (k = 0; k < s.length; k += 2) { v = parseInt(s.charAt(k), 36); w = +s.charAt(k + 1); a.push({ ins: E.INS[v >> 2], crackle: !!(v & 2), stereo: !!(v & 1), on: !w, why: w ? E.SAVE.why[w - 1] : '' }); } return a; }
  function packLine(a) { if (!a || !a.map || !a.length) return a; var bad = 0, s = a.map(function (v) { var n = Math.round(v * 1000); if (typeof v !== 'number' || !isInt(n, 1000) || n / 1000 !== v) bad = 1; return ('0' + c36(n)).slice(-2); }).join(''); return bad ? a : s; }
  function openLine(s) { if (typeof s !== 'string') return s; var a = [], k; for (k = 0; k < s.length; k += 2) a.push(parseInt(s.substr(k, 2), 36) / 1000); return a; }
  function packBlk(a) { if (!a || !a.map || !a.length) return a; var bad = 0, s = a.map(function (b) { if (!b || Object.keys(b).join() !== 'lane,w,len,d' || !isInt(b.lane, 35) || !isInt(b.w, 35) || !isInt(b.len, 35) || !isInt(b.d, 35)) { bad = 1; return ''; } return c36(b.lane) + c36(b.w) + c36(b.len) + c36(b.d); }).join(''); return bad ? a : s; }
  function openBlk(s) { if (typeof s !== 'string') return s; var a = [], k; for (k = 0; k < s.length; k += 4) a.push({ lane: parseInt(s.charAt(k), 36), w: parseInt(s.charAt(k + 1), 36), len: parseInt(s.charAt(k + 2), 36), d: parseInt(s.charAt(k + 3), 36) }); return a; }
  function eachSave(o, ls, line, blk) { if (!o) return o; [o.li, o.x && o.x.live].forEach(function (G) { if (G && G.Ls) G.Ls = ls(G.Ls); }); if (o.hk && o.hk.line) o.hk.line = line(o.hk.line); [o.sk, o.x && o.x.stick].forEach(function (G) { if (G && G.S && G.S.blocks) G.S.blocks = blk(G.S.blocks); }); return o; }
  E.packSave = function (o) { return eachSave(o, packLs, packLine, packBlk); };
  E.openSave = function (o) { return eachSave(o, openLs, openLine, openBlk); };
  g.BoothEngine = E;
})(typeof window !== 'undefined' ? window : module.exports);
