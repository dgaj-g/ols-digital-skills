// Sound Booth (j1-09): the gates. Run: node tools/gates.js   Every gate has a control that must fail.
const fs = require('fs'), path = require('path');
const E = require('../../../platform/assets/booth/hour/engine.js').BoothEngine, S = require('../../../platform/assets/booth/hour/strings.js').STRINGS;
const HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'booth', 'hour'), KIT = path.join(__dirname, '..');
const out = []; let all = true;
const gate = (name, faults, ctl, note) => { const ok = !faults.length, c = ctl.length > 0; out.push((ok && c ? 'PASS ' : 'FAIL ') + name + ' · ' + (ok ? note : faults.slice(0, 40).join(' | ')) + (c ? '' : ' · CONTROL DID NOT FAIL')); all = all && ok && c; };
const WHO = []; for (let i = 1; i <= 1000; i++) WHO.push('pupil' + i + '@x');
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const rnd = E.rng || (seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
const grids = n => { const o = []; for (let s = 1; s <= n; s++) { const r = rnd(s * 7919), g = {}; E.INS.forEach(k => { g[k] = [0, 0, 0, 0, 0, 0, 0, 0]; }); const use = E.INS.slice().sort(() => r() - 0.5).slice(0, 3 + Math.floor(r() * 3)); use.forEach(k => { for (let i = 0; i < 8; i++) if (r() < 0.4) g[k][i] = 1; g[k][Math.floor(r() * 8)] = 1; }); o.push(g); } return o; };
const GRIDS = grids(200);

// G1 the shell files are the kit's, byte for byte
{ const chk = files => files.filter(([a, b]) => !fs.readFileSync(a).equals(fs.readFileSync(b))).map(x => path.basename(x[0]) + ' differs');
  gate('G1 shell copies', chk(['shell.css', 'shell.js', 'sound.js'].map(n => [path.join(HOUR, n), path.join(KIT, n)])), chk([[path.join(HOUR, 'engine.js'), path.join(KIT, 'shell.js')]]), 'shell.css, shell.js and sound.js match the kit'); }

// G2 fool the sampler: a fast wiggle wins at 16 numbers, a slow or flat line cannot, more numbers copy it better
{ const chk = F => { const f = [], fast = E.sineLine(3, 0.4), slow = E.sineLine(0.3, 0.4), flat = E.sineLine(0, 0);
    if (!E.foolWon(E.fool(fast, F.nums[0]), F.record[0])) f.push('fast wiggle does not win at ' + F.nums[0]);
    if (E.foolWon(E.fool(slow, F.nums[0]), F.record[0])) f.push('slow line wins'); if (E.fool(flat, F.nums[0]) !== 0) f.push('flat line is not 0');
    if (E.fool(fast, F.nums[1]) >= E.fool(fast, F.nums[0])) f.push('more numbers did not copy better');
    if (E.samplePts(fast, F.nums[0]).length !== F.nums[0]) f.push('wrong count of numbers'); return f; };
  gate('G2 fool the sampler', chk(E.FOOL), chk({ nums: [16, 64], record: [99, 20] }), 'fast wins ' + E.fool(E.sineLine(3, 0.4), 16) + '% v ' + E.FOOL.record[0] + '; at 64: ' + E.fool(E.sineLine(3, 0.4), 64) + '%'); }

// G3 call his bluff: the lowest safe bid really is; names fit pitch; he bluffs sometimes; knowing the rule wins, guessing loses
{ const match = (seed, strat) => { const G = E.bluffGame(seed, 2400), r = rnd(seed + 5); let me = 0, him = 0, i = 0; while (i < E.BLUFF.rounds) { const R = G[i]; let bid = R.opens === 'him' ? E.bluffOpen(R) : null, by = bid ? 'him' : null, J = null, guard = 0; while (!J && guard++ < 30) { const m = strat(R, bid, by); if (m.call && by === 'him') J = E.bluffJudge(R, bid, 'him'); else { bid = m.bid != null && (bid == null || m.bid < bid) ? m.bid : E.BID[Math.min(E.BID.length - 1, E.BID.indexOf(bid) + 1)]; by = 'me'; const h = E.bluffRival(R, bid, r); if (h.call) J = E.bluffJudge(R, bid, 'me'); else { bid = h.bid; by = 'him'; } } } if (J && J.winner === 'me') me += E.bluffPts(i); else him += E.bluffPts(i); i++; } return me > him; };
  const knows = (R, bid, by) => by === 'him' && !E.bluffSafe(R.top, bid) ? { call: 1 } : (bid == null || R.low < bid) ? { bid: R.low } : by === 'him' ? { call: 1 } : { bid: R.low };
  const caller = (R, bid, by) => by === 'him' ? { call: 1 } : { bid: E.BID[0] }, lowest = () => ({ bid: E.BID[E.BID.length - 1] });
  const rate = st => { let w = 0; for (let s = 1; s <= 1000; s++) if (match(s, st)) w++; return w / 10; };
  const chk = (lowOf) => { const f = []; let bl = 0, tot = 0; for (let s = 1; s <= 1000; s++) { const G = E.bluffGame(s, 2400), r = rnd(s); if (G.length !== E.BLUFF.rounds || G[0].name !== 'mine') f.push('round list wrong ' + s);
      G.forEach((R, i) => { const lo = lowOf(R), k = E.BID.indexOf(lo); if (!E.bluffSafe(R.top, lo)) f.push('lowest bid unsafe ' + R.top + ' ' + lo); if (k < E.BID.length - 1 && E.bluffSafe(R.top, E.BID[k + 1])) f.push('a lower bid is safe ' + R.top);
        if (i) { const b = E.MYBANDS.find(x => x[2].indexOf(R.name) >= 0); if (!b || R.top < b[0] || R.top > b[1]) f.push(R.name + ' at ' + R.top); if (!S.bluff.names[R.name]) f.push('no name for ' + R.name); }
        const m = E.bluffRival(R, R.limit, r); tot++; if (m.bluff) bl++; }); }
    if (bl / tot < 0.3 || bl / tot > 0.8) f.push('he bluffs ' + Math.round(100 * bl / tot) + '% of the time'); return f; };
  const k = rate(knows), c = rate(caller), l = rate(lowest), f = chk(R => R.low);
  { let tot = 0; for (let i = 0; i < E.BLUFF.rounds; i++) tot += E.bluffPts(i); if (tot % 2 === 0) f.push('a match can end level'); if (E.bluffPts(E.BLUFF.rounds - 1) <= 1) f.push('the final round is worth no more'); }
  if (k < 60) f.push('knowing the rule wins only ' + k + '%'); if (c > 35) f.push('always calling wins ' + c + '%'); if (l > 35) f.push('always bidding lowest wins ' + l + '%');
  gate('G3 call his bluff', f, chk(R => E.BID[Math.min(E.BID.length - 1, E.BID.indexOf(R.low) + 1)]), 'knows the rule ' + k + '% · always calls ' + c + '% · always lowest ' + l + '% of 1000 matches'); }

// G4 hold the levels: only the nearest level counts; one more bit doubles the levels; it speeds up
{ const chk = okFn => { const f = []; for (let b = 1; b <= E.CATCH.maxBits; b++) { if (E.levels(b) !== Math.pow(2, b)) f.push('levels ' + b); for (let k = 0; k < 60; k++) { const v = E.waveV(k), L = E.levels(b), near = E.nearest(v, L); if (v < 0 || v > 1) f.push('wave out of range'); for (let m = 0; m < L; m++) if (okFn(v, m, b) !== (m === near)) f.push('level ' + m + ' judged wrongly at ' + b + ' bits'); } if (b > 1 && E.CATCH.per[b - 1] >= E.CATCH.per[b - 2]) f.push('no faster at ' + b); }
    if (E.catchHeld(3) !== 8 || E.catchHeld(0) !== 0) f.push('held levels wrong'); if (!(E.offBy(8) < E.offBy(4) && E.offBy(4) < E.offBy(2))) f.push('more bits not closer'); return f; };
  gate('G4 hold the levels', chk(E.catchOk), chk((v, m, b) => Math.abs(m - E.nearest(v, E.levels(b))) <= 1), E.CATCH.ns.join('/') + ' samples a stage, ' + E.CATCH.lives + ' lives, record ' + E.CATCH.record + ' levels'); }

// G5 stack the stick: the record falls to a pupil who squashes the long songs, never to all full size or all squashed
{ const runs = m => WHO.map(w => E.stickRun(E.seedOf(w, 'stick', 0), m).stars);
  const chk = rec => { const f = [], sm = runs('smart').filter(x => x > rec).length, a4 = runs('all4').filter(x => x > rec).length, hf = runs('half').filter(x => x > rec).length;
    if (sm < 950) f.push('the thoughtful plan beats the record for only ' + sm + ' of 1000'); if (a4) f.push('all full size beats it for ' + a4); if (hf) f.push('all squashed beats it for ' + hf);
    WHO.slice(0, 50).forEach(w => { const s = E.stickSongs(E.seedOf(w, 'stick', 0)); [1, 2, 3].forEach(m => { if (s.filter(x => x.mins === m).length !== E.STICK.songs / 3) f.push('song mix'); }); }); return f; };
  gate('G5 stack the stick', chk(E.STICK.record), chk(50), 'record ' + E.STICK.record + ' stars; thoughtful plan beats it, all full size and all squashed never do'); }

// G6 squeeze it: what an ear cannot hear goes free; a sound she made is always missed; the Squeezer can be beaten
{ const chk = rivalOf => { const f = []; GRIDS.forEach(g => { const L = E.layers(g), own = L.filter(l => l.own)[0], safe = E.safest(g), rv = rivalOf(g);
      if (!(rv < safe)) f.push('rival ' + rv + ' not under ' + safe); const sh = L.filter(l => l.id === 'shaker')[0]; if (E.squeeze(g, ['shaker']).notice !== (sh && E.hears(g, sh) === 'heard' ? 3 : 0)) f.push('shaker rule'); if (E.squeeze(g, [own.id]).notice !== E.LISTEN) f.push('own sound not caught by all');
      const free = L.filter(l => E.hears(g, l) !== 'heard').map(l => l.id), R = E.squeeze(g, free); if (R.notice || R.saved !== safe) f.push('free sounds: notice ' + R.notice + ' saved ' + R.saved);
      L.forEach(l => { if (!S.sq.layers[l.id] && !S.names[l.id]) f.push('no name ' + l.id); }); });
    E.SQTRACKS.forEach((t, i) => { const g2 = E.sqMix(i, 0); if (!(E.sqRival(g2) < E.sqJudge(g2, E.sqBest(g2)).saved || E.sqRival(g2) < E.sqBest(g2))) f.push('new mix ' + i + ' cannot be won'); }); return f; };
  gate('G6 squeeze it', chk(E.rival), chk(E.safest), 'over 200 beats: the Squeezer is under the best safe squeeze every time'); }

// G16 squeeze it, the real-time game: only what no ear can hear is free to click; the Squeezer can be beaten, and a pitch-only player cannot beat him
{ const chk = rivalOf => { const f = []; let n = 0; WHO.slice(0, 300).forEach((w, wi) => { [0, 1, 2].forEach(p => { const g = GRIDS[(wi + p) % GRIDS.length], W = E.zapWave(g, E.seedOf(w, 'zap', p)); n++;
      const hid = W.map((b, i) => b.hid ? i : -1).filter(i => i >= 0), heard = W.map((b, i) => b.hid ? -1 : i).filter(i => i >= 0), end = E.zapEnd(W) + 1, rv = rivalOf(W), best = E.zapBest(W);
      const all = E.zapJudge(W, hid, end); if (all.notices || all.leak || all.pct !== best || !all.done) f.push('perfect play is not the best');
      if (!(rv < best)) f.push('rival ' + rv + ' not under best ' + best);
      const pitchOnly = E.zapJudge(W, hid.filter(i => W[i].kind !== 'mask'), end); if (pitchOnly.pct > rv) f.push('a pitch-only player beats him');
      const big2 = hid.slice().sort((a, b) => W[b].kb - W[a].kb).slice(2), two = E.zapJudge(W, big2, end); if (!(two.pct > rv)) f.push('two misses lose: ' + two.pct + ' v ' + rv);
      if (!E.zapJudge(W, heard.slice(0, E.ZAP.lives), end).spoil || E.zapJudge(W, heard.slice(0, E.ZAP.lives - 1), end).spoil) f.push('lives');
      if (E.zapJudge(W, [], 0).cur !== 0 || W[0].hid) f.push('first sound must be one ears hear');
      W.forEach((b, i) => { const audible = b.pitch >= E.EAR.lo && b.pitch <= E.EAR.hi;
        if (b.kind === 'mask') { const h = W[b.host]; if (!h || h.hid || h.loud < 3 || h.row !== b.row || b.loud !== 1 || !audible || !b.hid || b.at - h.at > h.cross * 0.25) f.push('mask ' + i); }
        else if (b.kind === 'quiet') { if (b.hid || b.loud !== 1 || !audible) f.push('quiet ' + i); W.forEach((o, k) => { if (k !== i && o.row === b.row && Math.abs(o.at - b.at) < b.cross * 0.3) f.push('quiet is not alone ' + i); }); }
        else if (audible === !!b.hid) f.push('pitch rule ' + i + ' ' + b.pitch);
        if (!S.names[b.id] && !S.sq.short[b.id]) f.push('no name ' + b.id);
        if (i && b.at + b.cross < W[i - 1].at + W[i - 1].cross) f.push('landing order ' + i); }); }); });
    return f.filter((x, i, a) => a.indexOf(x) === i).slice(0, 6); };
  gate('G16 squeeze it, real time', chk(E.zapRival), chk(E.zapBest), '900 mixes: perfect play wins, two misses still win, pitch-only never wins, three wrong clicks spoil it'); }

// G17 crush your beat, the dares: every dare can be done, full quality never does one, one click alone never does one, no dare repeats the one before
{ const chk = (okOf) => { const f = []; WHO.slice(0, 300).forEach((w, wi) => { [0, 1, 2].forEach(p => { const L = E.dares(E.seedOf(w, 'dare', p)); if (L.length < 12) f.push('fewer than twelve dares');
      L.forEach((d, i) => { const rates = E.LADDER.slice(0, 6), bits = [16, 8, 4, 2], ways = []; rates.forEach(r => bits.forEach(b => { if (okOf(d, { rate: r, bits: b })) ways.push(r + ':' + b); }));
        if (!okOf(d, d.sol)) f.push('a dare cannot be done by its own answer'); if (okOf(d, E.DARE.full)) f.push('full quality already does a dare');
        if (!ways.length) f.push('a dare has no way through'); if (ways.some(x => +x.split(':')[0] === E.DARE.full.rate || +x.split(':')[1] === E.DARE.full.bits)) f.push('one click alone does a dare'); if (!d.keep) f.push('a dare keeps no sound alive');
        if (d.keep && E.lostAt(d.keep, d.sol.rate)) f.push('the answer loses the sound it must keep'); if (d.min && d.sol.bits < d.min) f.push('the answer breaks its own bits rule');
        if (d.keep && !S.names[d.keep]) f.push('a kept sound has no name'); if (i && JSON.stringify(L[i - 1]) === JSON.stringify(d)) f.push('a dare repeats the one before'); }); }); });
    if (E.DARE.rival >= E.DARE.forms.length - 2) f.push('Crusher cannot be beaten with room to spare');
    return f.filter((x, i, a) => a.indexOf(x) === i).slice(0, 6); };
  gate('G17 crush your beat, the dares', chk(E.dareOk), chk(() => true), '900 dare lists: each can be done, full quality never does it, one click alone never does it'); }

// G7 live show: one tool alone loses to last week; doing nothing loses everybody; a pupil who uses the warning wins, and wins by more the faster she turns back up; one who never turns back up, or who waits for the stutter, loses
{ const chk = rival => { const f = []; let lo = 999, hi = 0, gap = 999, slow = 0; GRIDS.slice(0, 40).forEach((g, i) => { [0, 1, 2].forEach(play => { const seed = E.seedOf('p' + i, 'live', play), a = E.liveShow(g, seed, E.livePlans.rateOnly), c = E.liveShow(g, seed, E.livePlans.nothing),
        best = E.livePupil(g, seed, {}), good = E.livePupil(g, seed, { early: 1, lateUp: 4 }), stay = E.livePupil(g, seed, { early: 1, stay: 1 }), late = E.livePupil(g, seed, { lateDown: 2, lateUp: 2 }); lo = Math.min(lo, good); hi = Math.max(hi, a); gap = Math.min(gap, best - good); slow = Math.max(slow, stay, late);
        if (!(a < rival)) f.push('rate alone kept ' + a); if (!(best > rival + 5)) f.push('perfect play kept only ' + best); if (!(good > rival)) f.push('using the warning, two seconds slow to turn back up, kept only ' + good); if (!(best - good >= 3)) f.push('turning back up fast is worth only ' + (best - good));
        if (!(stay < rival)) f.push('never turning back up kept ' + stay); if (!(late < rival)) f.push('a second late on every change kept ' + late); if (c !== 0) f.push('doing nothing kept ' + c); }); });
    chk.note = 'rate alone at most ' + hi + ' · uses the warning, 2 s slow back up: at least ' + lo + ' · fast back up is worth at least ' + gap + ' more · never back up or a second late: at most ' + slow + ' · last week ' + rival; return f; };
  const f = chk(E.LIVE.rival), note = chk.note; gate('G7 live show', f, chk(58), note); }

// G8 the extras' rules
{ const chk = (frac) => { const f = []; WHO.slice(0, 200).forEach(w => {
      E.recSet(E.seedOf(w, 'rec', 0)).forEach((s, i) => { const lim = s.card / E.kbps(s); if (lim !== Math.round(lim)) f.push('card not whole seconds'); if (E.recJudge(s, lim + 1).burst !== true || E.recJudge(s, lim).burst) f.push('card burst rule'); if (!E.recWin(s, lim, i)) f.push('a full card does not win'); if (E.recWin(s, lim * frac, i)) f.push('half a card wins'); });
      const ts = E.tuneSet(E.seedOf(w, 'tune', 0)); if (ts.length !== E.TUNE.n || new Set(ts.map(t => t.id)).size !== ts.length) f.push('tune set'); ts.forEach(t => { if (t.opts.length !== 4 || t.opts.indexOf(t.id) < 0 || new Set(t.opts).size !== 4) f.push('tune options'); t.opts.forEach(o => { if (!S.tune.names[o]) f.push('no tune name ' + o); }); }); });
    if (E.TPOINTS.slice(0, E.TUNE.n).reduce((a, b) => a + 5, 0) <= E.TUNE.record) f.push('tune record out of reach'); return f; };
  gate('G8 extras', chk(0.5), chk(1), 'recorders and tunes hold for 200 pupils'); }

// G9 every pupil gets her own run
{ const chk = who => { const f = [], seen = k => new Set(who.map(w => JSON.stringify(k(w)))).size; if (seen(w => E.plan(w)) < who.length * 0.99) f.push('plans repeat'); if (seen(w => E.stickSongs(E.plan(w).stick).map(s => s.mins)) < 200) f.push('song orders repeat'); if (seen(w => E.bluffGame(E.plan(w).bluff, 2400).map(r => [r.name, r.top])) < 500) f.push('bluff games repeat'); if (seen(w => E.liveSched(E.plan(w).live)) < 20) f.push('live lines repeat'); return f; };
  gate('G9 her own run', chk(WHO), chk(WHO.map(() => 'same@x')), '1000 pupils: different songs, mystery sounds and lines'); }

// G10 every number in the words comes from the rules or the sources
{ const FACTS = { cd: 44100, mp3: 10, earLo: E.EAR.lo, earHi: E.EAR.hi, songBits: 16 };
  const ALLOW = [[/^beat\./, [E.BEAT.min]], [/^lev\.res0$/, [E.levels(1)]], [/^sqz?\.caught$/, [E.LISTEN]], [/^live\./, [E.LIVEBITS[1]]], [/^rec\.(one|two)$/, E.LIVECH.slice().reverse()], [/^x\.l2$/, [2]], [/^sqz\.rows\.air$/, [E.EXTRA.air.pitch]], [/^sqz\.rows\.rumble$/, [E.EXTRA.rumble.pitch]]];
  const chk = (T, D) => { const f = []; (function w(o, p) { if (typeof o === 'string') { const m = o.replace(/\{[a-z0-9]+\}/gi, '').replace(/mp3/gi, '').match(/\d[\d,]*/g); if (m && !/^data\./.test(p)) m.forEach(n => { const v = +n.replace(/,/g, ''), a = ALLOW.filter(x => x[0].test(p)); if (!a.some(x => x[1].indexOf(v) >= 0)) f.push(p + ': ' + n); }); } else if (o && typeof o === 'object') Object.keys(o).forEach(k => w(o[k], p ? p + '.' + k : k)); })(T, '');
    Object.keys(FACTS).forEach(k => { if (D[k] !== FACTS[k]) f.push('data.' + k); }); if (Object.keys(D).length !== Object.keys(FACTS).length) f.push('a fact with no source'); return f; };
  gate('G10 numbers', chk(S, S.data), chk({ beat: { job: 'Use at least 4 sounds.' } }, S.data).concat(chk({}, { cd: 48000 })), 'every figure in the words is the rules\' own'); }

// G11 the words: plain, short, UK, click not tap
{ const BAN = /\b(tap|tapping|trackpad|laptop|touch|swipe|your teacher will|awesome|click here|color|center|gray)\b/i, COLOURBTN = /\b(green|yellow|amber|red|blue|white|pink) (button|box)\b/i;
  const wc = t => t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length, sents = t => t.split(/(?<=[.?!])\s+/);
  const LABEL = /aria|tag|^words\.|title|^data\.|chips|\.names\.|^names\.|\.layers\.|\.files\.|\.exts\.|\.jobs\.|\.options\.|\.rows\.|\.key\.|feltOpts|\.tiles\.\d+\.t$|\.(now|stream|drops|rises|row|uses|worth|size|seen)$|Btn$|^(next|start|helpBtn|helpBack|endBtn)$/i;
  const chk = T => { const f = []; let lists = 0; (function w(o, p) { const parts = p.split('.'), last = parts[parts.length - 1];
      if (Array.isArray(o) && parts.indexOf('help') >= 0 && o.every(x => typeof x === 'string')) { lists++; if (o.length < 1 || o.length > 3) f.push(p + ': ' + o.length + ' help steps'); }
      if (typeof o === 'string') { sents(o).forEach(s => { if (wc(s) > 14) f.push(p + ': sentence of ' + wc(s) + ' words'); }); if (parts.indexOf('help') >= 0 && /^\d+$/.test(last) && wc(o) > 10) f.push(p + ': help step of ' + wc(o) + ' words');
        if (parts.some(x => /^job$/i.test(x)) && wc(o) > 14) f.push(p + ': job line of ' + wc(o) + ' words'); if (BAN.test(o)) f.push(p + ': banned word'); if (COLOURBTN.test(o)) f.push(p + ': a button named by colour'); if (/ {2}|^ | $/.test(o) && p !== 'jobLead') f.push(p + ': stray space');
        if (wc(o) > 5 && !/[.?!"…:]$/.test(o) && !LABEL.test(p)) f.push(p + ': no full stop'); }
      else if (o && typeof o === 'object') Object.keys(o).forEach(k => w(o[k], p ? p + '.' + k : k)); })(T, ''); chk.lists = lists; return f; };
  const f = chk(S), n = chk.lists; gate('G11 words', f, chk({ a: { say: 'This one sentence has far too many words in it for any pupil to read at all.', help: { x: ['Tap the switch.', 'This help step is much too long for a pupil to follow now.'] } } }), n + ' help lists, all of one to three steps; no long sentence, no banned word'); }

// G12 every string is used
{ const code = ['lesson.js', 'shell.js', 'engine.js'].map(n => { try { return fs.readFileSync(path.join(HOUR, n), 'utf8'); } catch (e) { return ''; } }).join('\n'), own = fs.readFileSync(path.join(HOUR, 'strings.js'), 'utf8');
  const chk = T => { const f = [], seen = {}; (function w(o, p) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (!seen[k]) { seen[k] = 1; const re = new RegExp("\\.\\s*" + k + "\\b|'" + k + "'|\\[" + k + "\\]"); if (!/^\d+$/.test(k) && !re.test(code) && own.indexOf("'" + k + "'") < 0) f.push(p + '.' + k); } w(o[k], p + '.' + k); }); else if (Array.isArray(o)) o.forEach((x, i) => w(x, p + '.' + i)); })(T, 'S'); return f; };
  gate('G12 every string used', chk(S), chk({ noSuchStringKey: 'x' }), 'no word is left unused'); }

// G13 the end questions
{ const chk = Q => { const f = []; if (Q.qs.length !== 5) f.push('not five questions'); Q.qs.forEach((q, i) => { if (q.options.length !== 4 || new Set(q.options).size !== 4) f.push('question ' + (i + 1) + ' options'); if (!q.explain) f.push('question ' + (i + 1) + ' has no explanation'); }); if ((Q.felt || []).length !== 3) f.push('not three felt lines'); if ((Q.feltOpts || []).length !== 3) f.push('felt options'); return f; };
  gate('G13 end questions', chk(S.end), chk({ qs: S.end.qs.slice(1), felt: [], feltOpts: [] }), 'five questions, four options each, three felt lines'); }

// G14 make your beat: at least three sounds; her highest sound is found
{ const chk = min => { const f = []; if (min !== 3) f.push('beat minimum'); GRIDS.slice(0, 50).forEach(g => { const u = E.used(g); if (E.myTop(g) !== Math.max.apply(null, u.map(n => E.TOP[n]))) f.push('highest sound'); if (E.fullGrid(g) && E.used(E.fullGrid(g)).length !== E.INS.length) f.push('band not full'); }); return f; };
  gate('G14 beat', chk(E.BEAT.min), chk(2), 'three sounds needed; the live band fills any gap'); }

// G15 nothing depends on sound alone: no game reads the sound device; only the five sound helpers touch it
{ const src = fs.readFileSync(path.join(HOUR, 'lesson.js'), 'utf8');
  const chk = code => { const f = [], body = code.split('\n').filter(l => !/^\s*function (ac|hush|play|tone|toneOff)\(/.test(l) && !/^\s*try \{ var a = ac\(\)/.test(l)).join('\n');
    ['AudioContext', '.onended', 'currentTime', 'AC.', 'CUR.', 'RT.osc', '.destination', 'createBuffer'].forEach(w => { if (body.indexOf(w) >= 0) f.push('game code touches the sound device: ' + w); });
    if (!/function play\(buf, rate, loop, tag\)[^\n]*\n\s*hush\(\); PL = \{[^\n]*if \(FAST\) return;/.test(code)) f.push('play() must set the picture clock before any sound call');
    if (!/try \{ var a = ac\(\)[^\n]*\} catch \(e\) \{\}/.test(code)) f.push('a sound fault must never stop a game');
    return f; };
  gate('G15 no sound alone', chk(src), chk(src + "\n  function bad() { if (AC.currentTime > 2) go('x'); }"), 'a PC with no sound plays every game the same; each sound has a moving picture'); }

/* G18 Crusher's catcher: he always holds exactly the record, whoever plays; he can never be copied into a win */
{ const chk = ghost => { const f = []; for (let s = 1; s <= 300; s++) { for (const from of [1, E.CATCH.xFrom]) { let held = 0, out = 0; for (let b = from; b <= E.CATCH.maxBits && !out; b++) { const a = ghost(s * 977, b); if (a.length !== E.catchN(b)) f.push('wrong length at ' + b); if (a.filter(x => !x).length >= E.CATCH.lives) out = b; else held = E.levels(b); }
      if (held !== E.CATCH.record) f.push('seed ' + s + ' from ' + from + ': he holds ' + held); if (held !== E.ghostHeld(s * 977, from) && ghost === E.ghost) f.push('ghostHeld disagrees'); } }
    if (E.CATCH.ns[0] >= E.CATCH.ns[3]) f.push('first stage is not shorter'); return f; };
  gate('G18 Crusher at the levels', chk(E.ghost), chk((s, b) => E.ghost(s, b).map(() => 1)), 'in 300 seeds, from both starts, he holds ' + E.CATCH.record + ' levels and crashes on the next stage'); }

// G19 be the sampler: a paced pupil. Careful timing beats Crusher, sloppy timing does not, mashing never does
{ const gauss = r => Math.sqrt(-2 * Math.log(1 - r() || 1e-9)) * Math.cos(6.283185 * r());
  const M = E.sampMarks(), paced = (sd, seed) => { const r = E.rng(seed), g = E.sampNew(); let guard = 0; while (!g.over && guard++ < 400) { const k = g.k, t = M[k].at + gauss(r) * sd; E.sampTick(M, g, t); if (!g.over && g.k === k) E.sampPress(M, g, t); } return g.got; };
  const chk = (win, cap) => { const f = [], w0 = E.SAMP.win, c0 = E.SAMP.cap; E.SAMP.win = win; E.SAMP.cap = cap; let c = 0, s = 0, i, g, t;
    for (i = 1; i <= 400; i++) { if (paced(40, i * 31) > E.SAMP.record) c++; if (paced(100, i * 37) > E.SAMP.record) s++; }
    if (c < 320) f.push('careful pupil wins only ' + c + ' of 400'); if (s > 80) f.push('sloppy pupil wins ' + s + ' of 400');
    g = E.sampNew(); for (t = 0; t < 60000 && !g.over; t += 150) { E.sampTick(M, g, t); if (!g.over) E.sampPress(M, g, t); } if (g.got > E.SAMP.record) f.push('mashing wins with ' + g.got);
    g = E.sampNew(); M.forEach(m => { if (!g.over) E.sampPress(M, g, m.at); }); if (g.got !== M.length) f.push('perfect play does not clear the wave');
    g = E.sampNew(); E.sampTick(M, g, 1e9); if (!g.over || g.got) f.push('doing nothing does not end it');
    if (E.sampHim(M, 1e9) !== E.SAMP.record || E.sampHim(M, 0)) f.push('Crusher does not stop on his record');
    M.forEach((m, i) => { if (i && m.at <= M[i - 1].at) f.push('marks out of order'); });
    E.SAMP.win = w0; E.SAMP.cap = c0; return f.filter((x, i, a) => a.indexOf(x) === i); };
  gate('G19 be the sampler', chk(E.SAMP.win, E.SAMP.cap), chk(1.6, 600), 'careful timing wins 4 goes in 5, sloppy timing under 1 in 5, mashing never, ' + M.length + ' samples can all be caught'); }

// G20 number tune: the list never repeats a bar twice running, grows by one, and Crusher's record can be beaten
{ const chk = seqOf => { const f = []; WHO.slice(0, 300).forEach(w => { [0, 1].forEach(p => { const q = seqOf(E.seedOf(w, 'nums', p)); if (q.length < E.NUMS.max) f.push('short list');
      q.forEach((v, i) => { if (v < 0 || v >= E.NUMS.levels || v !== Math.floor(v)) f.push('bar off the scale'); if (i && v === q[i - 1]) f.push('same bar twice running'); });
      const bot = mem => { const g = E.numNew(); let n = 0; while (!g.over && n++ < 500) E.numClick(q, g, g.j < mem ? q[g.j] : (q[g.j] + 1) % E.NUMS.levels); return g.done; };
      if (bot(99) !== E.NUMS.max) f.push('perfect memory does not reach the top'); if (bot(E.NUMS.record) !== E.NUMS.record) f.push('a pupil who holds ' + E.NUMS.record + ' ends on ' + bot(E.NUMS.record));
      if (bot(E.NUMS.record + 1) <= E.NUMS.record) f.push('one more than Crusher does not win'); if (bot(0) !== 0) f.push('all wrong still scores'); }); });
    for (let n = E.NUMS.start; n < E.NUMS.max; n++) if (E.numPer(n + 1) > E.numPer(n) || E.numPer(n) < E.NUMS.perMin) f.push('pace at ' + n);
    if (!(E.NUMS.record > E.NUMS.start && E.NUMS.record < E.NUMS.max) || E.NUMS.hz.length !== E.NUMS.levels) f.push('rules'); return f.filter((x, i, a) => a.indexOf(x) === i).slice(0, 6); };
  gate('G20 number tune', chk(E.numSeq), chk(s => E.numSeq(s).map((v, i, a) => i % 5 === 4 ? a[i - 1] : v)), '600 tunes: no bar twice running, perfect memory reaches ' + E.NUMS.max + ', ' + (E.NUMS.record + 1) + ' numbers beats Crusher'); }

// G21 left or right: a paced pupil. A quick pupil usually wins, a slow one usually loses, Crusher always goes out
{ const gauss = r => Math.sqrt(-2 * Math.log(1 - r() || 1e-9)) * Math.cos(6.283185 * r());
  const chk = ghostOf => { const f = []; const rate = (mu, sd, slip) => { let wins = 0; WHO.slice(0, 400).forEach((w, wi) => { const s = E.seedOf(w, 'lr', wi % 3), q = E.lrSeq(s), gh = ghostOf(s), g = E.lrNew(), r = E.rng(s + 5);
        while (!g.over) { const ok = mu + gauss(r) * sd < E.lrTime(g.i) && r() >= slip; E.lrAnswer(q, g, ok ? q[g.i] : 'x'); } if (g.score > gh.score) wins++; }); return wins / 4; };
    const quick = rate(560, 120, 0.04), mid = rate(650, 130, 0.05), slow = rate(760, 150, 0.05), best = rate(0, 0, 0);
    if (quick < 60 || quick > 95) f.push('quick pupil wins ' + quick + '%'); if (mid < 25 || mid > 80) f.push('middling pupil wins ' + mid + '%'); if (slow > 35) f.push('slow pupil wins ' + slow + '%'); if (best !== 100) f.push('perfect play wins ' + best + '%');
    WHO.slice(0, 300).forEach(w => { const s = E.seedOf(w, 'lr', 0), q = E.lrSeq(s), gh = ghostOf(s), end = E.lrHim(gh, q.length);
      if (!end.out || end.score !== gh.score || end.lives !== 0) f.push('Crusher does not go out on his score'); if (!(gh.miss[0] < gh.miss[1] && gh.miss[1] < gh.miss[2] && gh.miss[2] < q.length)) f.push('his misses');
      if (E.lrHim(gh, 0).score !== 0 || E.lrHim(gh, gh.miss[0] + 1).missed !== true) f.push('his live score');
      ['l', 'r', 'b'].forEach(k => { if (q.slice(0, 14).indexOf(k) < 0) f.push('no ' + k + ' in the first 14'); }); q.forEach((v, i) => { if (i > 2 && v === q[i - 1] && v === q[i - 2] && v === q[i - 3]) f.push('four the same'); }); });
    for (let i = 1; i < E.LR.max; i++) if (E.lrTime(i) > E.lrTime(i - 1) || E.lrTime(i) < E.LR.floor) f.push('clock at ' + i); return f.filter((x, i, a) => a.indexOf(x) === i).slice(0, 6); };
  gate('G21 left or right', chk(E.lrGhost), chk(() => ({ miss: [70, 71, 72], score: E.LR.max })), 'a quick pupil wins 60 to 95 in 100, a slow pupil under 35, perfect play always, Crusher always goes out'); }

// G22 level 2 is harder than the core game, and the Squeezer's live score is honest
{ const chk = (L2, at) => { const f = []; if (!(L2.stickFall < E.STICK.fall)) f.push('stick falls no faster'); if (!(L2.liveTick < E.LIVE.tick)) f.push('storm night is no faster'); if (!(L2.zapSpeed > 1)) f.push('belt is no faster'); if (!(E.CATCH.xFrom > 1)) f.push('levels start no higher');
    WHO.slice(0, 200).forEach((w, wi) => { const W = E.zapWave(GRIDS[wi % GRIDS.length], E.seedOf(w, 'zap', wi % 3)), end = Math.max.apply(null, W.map(b => b.at + b.cross)) + 1; let last = 0, t;
      if (at(W, 0) !== 0) f.push('he starts above nothing'); for (t = 0; t <= end; t += 250) { const v = at(W, t); if (v < last) f.push('his score falls'); last = v; }
      if (at(W, end) !== E.zapRival(W)) f.push('his live score ends off his final score'); if (E.zapHisMiss(W, end) !== W.filter(b => b.kind === 'mask').length || E.zapHisMiss(W, 0)) f.push('his misses'); });
    return f.filter((x, i, a) => a.indexOf(x) === i).slice(0, 6); };
  gate('G22 level 2 and the live Squeezer', chk(E.L2, E.zapRivalAt), chk({ stickFall: E.STICK.fall, liveTick: E.LIVE.tick, zapSpeed: 1 }, W => E.zapRival(W)), 'level 2 runs faster in all four games; his score starts at nothing, never falls, ends on his final score'); }

// G23 the discs: every game on the More to try menu has three rising marks; silver is the game's own win rule; gold is above silver and the rules can reach it
{ const TOP = { samp: () => E.SAMP.rates.reduce((a, r) => a + r * E.SAMP.secs, 0), nums: () => E.NUMS.max, lr: () => E.LR.max, mix: () => E.MIX.max, rec: () => E.RECS.length, tune: () => E.TUNE.n * E.TPOINTS[0], remix: () => E.DARE.forms.length, lev: () => Math.pow(2, E.CATCH.maxBits),
    stick: gold => { let ok = 0, n = 0; WHO.slice(0, 150).forEach(w => { [50, 51, 52, 53].forEach(p => { const sd = E.seedOf(w, 'stick', p); n++; if (['all4', 'half', 'smart', 'plain'].some(m => E.stickRun(sd, m).stars >= gold)) ok++; }); }); return ok >= n * 0.85 ? gold : gold - 1; },   /* a plain plan reaches gold on at least 85 in 100 song lists */
    live: gold => { let ok = 0, n = 0; GRIDS.slice(0, 40).forEach((g, i) => { [50, 51, 52].forEach(p => { n++; if (E.livePupil(g, E.seedOf('p' + i, 'live', p), { early: 1, lateUp: 3 }) >= gold) ok++; }); }); return ok >= n * 0.5 ? gold : gold - 1; },   /* a good pupil, a moment slow turning back up, reaches gold on at least half her nights */
    sqz: () => { let lo = 999; GRIDS.slice(0, 40).forEach((g, i) => { [0, 1, 2].forEach(p => { lo = Math.min(lo, E.zapBest(E.zapWave(g, E.seedOf('p' + i, 'zapx', p)))); }); }); return lo; } };
  const OLD = { samp: E.SAMP.record, nums: E.NUMS.record, mix: E.MIX.record, tune: E.TUNE.record, remix: E.DARE.rival, lev: E.CATCH.record * 2 - 1, stick: E.STICK.record, live: E.LIVE.rival };   /* the win rule each game's own end screen uses: beat this figure */
  const chk = (D, discs, tops = E.MOST) => { const f = [], ids = S.x.tiles.map(t => t.id);
    ids.forEach(id => { const d = D[id]; if (!d) { f.push(id + ' has no discs'); return; } const top = TOP[id](d.gold);
      if (!(d.silver >= 1 && d.silver < d.gold) && !(id === 'rec' && d.silver < d.gold)) f.push(id + ' silver ' + d.silver + ' is not under gold ' + d.gold);
      if (!(d.gold <= top)) f.push(id + ' gold ' + d.gold + ' is above what the rules can reach, ' + top);
      if (id in OLD && d.silver !== OLD[id] + 1) f.push(id + ' silver is not its win rule');
      if (discs(id, null, D) !== 0 || discs(id, {}, D) !== 0) f.push(id + ' gives a disc before any go');
      if (discs(id, { fin: 1 }, D) !== 1 || discs(id, { played: 1 }, D) !== 1) f.push(id + ' gives no bronze for a finished go');
      if (d.silver > 1 && discs(id, { best: d.silver - 1 }, D) !== 1) f.push(id + ' gives silver too soon');
      if (discs(id, { best: d.silver }, D) !== 2 || discs(id, { best: d.gold - 1 }, D) !== (d.gold - 1 >= d.silver ? 2 : 1)) f.push(id + ' silver mark is off');
      if (discs(id, { best: d.gold }, D) !== 3 || discs(id, { best: top }, D) !== 3) f.push(id + ' gold mark is off'); });
    Object.keys(D).forEach(id => { if (ids.indexOf(id) < 0) f.push(id + ' has discs but no tile'); });
    if (!S.x.goal || ids.some(id => !S.x.goal[id])) f.push('a game has no words for its gold mark');
    /* after gold: her own best is the next thing to beat, but never when it is already the most the rules allow */
    if (!/\{g\}/.test(S.x.beatBest || '')) f.push('no words for her best score');
    Object.keys(tops).forEach(id => { if (tops[id] !== TOP[id](D[id] && D[id].gold)) f.push(id + ' top score is not the most the rules allow'); if (E.canBeat(id, { best: tops[id] })) f.push(id + ' asks her to beat a score nobody can'); });
    ids.forEach(id => { if (E.canBeat(id, null) || E.canBeat(id, {})) f.push(id + ' has a best before any go'); if (D[id] && !(D[id].gold >= tops[id]) && !E.canBeat(id, { best: D[id].gold })) f.push(id + ' gives nothing to beat after gold'); });
    return f; };
  const bad = (id, o) => { const D = JSON.parse(JSON.stringify(E.DISC)); if (o) Object.assign(D[id], o); else delete D[id]; return chk(D, E.discs); };
  const ctl = [bad('sqz', { gold: 60 }), bad('stick', { gold: 72 }), bad('live', { gold: 80 }), bad('live', { gold: 70 }), bad('samp', { gold: 31 }), bad('tune'), bad('lev', { silver: 9 }), chk(E.DISC, () => 3), chk(E.DISC, E.discs, Object.assign({}, E.MOST, { lev: 128 }))];
  gate('G23 the discs', chk(E.DISC, E.discs), ctl.every(c => c.length) ? ['x'] : [], S.x.tiles.length + ' games, ' + S.x.tiles.length * E.DISCN + ' discs: bronze for a finished go, silver is each game\'s win rule, every gold mark can be reached; after gold her own best is the score to beat; nine faulty tables caught'); }

// G24 the saved copy: the platform keeps a small copy of her place, so the three long lists travel as short strings and come back exactly as they were
{ const mkState = seed => { const r = E.rng(seed), grid = E.fullGrid({}), Ls = E.liveNew(grid, seed), line = [], blocks = []; let k;
    for (k = 0; k < 40; k++) E.liveTick(Ls, grid, { rate: 8000, bits: 4, ch: 1 }, 40 + Math.floor(r() * 200), k);
    for (k = 0; k < E.FOOL.pts; k++) line.push(Math.round(r() * 1000) / 1000);
    for (k = 0; k < E.STICK.songs; k++) blocks.push({ lane: Math.floor(r() * E.STICK.lanes), w: 1 + Math.floor(r() * 4), len: 1 + Math.floor(r() * 3), d: Math.floor(r() * E.STICK.cols) });
    return { scr: 'live', rev: 9, grid: grid, hk: { ph: 'res', line: line }, sk: { S: { stars: 60, blocks: blocks } }, li: { ph: 'play', Ls: Ls, n: E.liveCount(Ls) }, x: { live: { Ls: JSON.parse(JSON.stringify(Ls)) }, stick: { S: { blocks: JSON.parse(JSON.stringify(blocks)) } }, samp: { best: 31 } } }; };
  const chk = (pack, open, max) => { const f = []; if (typeof pack !== 'function' || typeof open !== 'function') return ['no pack or no open']; [1, 2, 3, 4, 5, 6].forEach(seed => { const a = mkState(seed), was = JSON.stringify(a), p = pack(JSON.parse(was)), size = JSON.stringify(p).length, b = JSON.stringify(open(JSON.parse(JSON.stringify(p))));
      if (b !== was) f.push('seed ' + seed + ': her place does not come back the same'); if (size > max) f.push('seed ' + seed + ': the packed copy is ' + size + ' characters (limit ' + max + ')'); if (a.li.Ls.every(x => x.on)) f.push('seed ' + seed + ': the test crowd lost nobody, so the test proves nothing'); });
    const odd = mkState(7); odd.li.Ls[3].on = false; odd.li.Ls[3].why = 'bored'; odd.hk.line[5] = null; odd.sk.S.blocks[2].d = 99; const w2 = JSON.stringify(odd); if (JSON.stringify(open(JSON.parse(JSON.stringify(pack(JSON.parse(w2)))))) !== w2) f.push('a place the packer does not know is changed, not left alone');
    const empty = { scr: 'hook', hk: { line: [] }, li: { Ls: [] }, sk: { S: null }, x: {} }, w3 = JSON.stringify(empty); if (JSON.stringify(open(pack(JSON.parse(w3)))) !== w3) f.push('an empty place is changed');
    return f; };
  const MAX = E.SAVE ? E.SAVE.lists : 0, id = o => o;
  const ctl = [chk(id, id, MAX), chk(o => { const p = E.packSave(o); p.li.Ls = String(p.li.Ls).replace(/[1-9]/g, '0'); return p; }, E.openSave, MAX), chk(o => { const p = E.packSave(o); p.hk.line = String(p.hk.line).slice(2); return p; }, E.openSave, MAX), chk(E.packSave, id, MAX), chk(E.packSave, E.openSave, 400)];
  gate('G24 the saved copy', chk(E.packSave, E.openSave, MAX), ctl.every(c => c.length) ? ['x'] : [], 'six places with a lost crowd, a drawn tune and a packed stick come back exactly; packed size at most ' + MAX + ' characters; an unknown place is left alone; five faulty packers caught'); }

// G25 quick mix: every kind in each bag of eight, no kind twice running, one right answer, the clock only shortens, every job can be done; an average pupil lasts about a minute and nobody lasts for ever
{ const gauss = r => Math.sqrt(-2 * Math.log(1 - r() || 1e-9)) * Math.cos(6.283185 * r());
  const need = (R, q, r) => { const see = q * (1 + 0.18 * gauss(r)); return { mash: see + R.n * 185, pop: R.at && see + R.at.length * (q * 0.75 + 140), ear: see * 2.2 + 200, side: see + 200, wave: see * 1.5 + 200, ride: see + E.MIX.hold * R.ms * 1.25 }[R.k]; };
  const run = (w, p, q, slip, round) => { const s = E.seedOf(w, 'mix', p), r = E.rng(s + 9), g = E.mixNew(); let ms = 0; while (!g.over) { const R = round(s, g.i); let ok; if (R.k === 'hush') ok = r() > slip * 1.5; else if (R.k === 'stop') ok = Math.abs(gauss(r)) * (40 + q * 0.12) < R.w * R.ms / 2; else ok = need(R, q, r) < R.ms && r() > slip; ms += E.mixCard(g.i, false) + (R.k === 'hush' ? R.ms : Math.min(R.ms, need(R, q, r) || R.z * R.ms)); E.mixDone(g, ok); } return { n: g.score, s: ms / 1000 }; };
  const med = a => a.sort((x, y) => x - y)[a.length >> 1];
  const chk = (seq, round) => { const f = [], M = E.MIX; WHO.slice(0, 200).forEach(w => { const s = E.seedOf(w, 'mix', 0), q = seq(s); for (let i = 0; i + 8 <= q.length; i += 8) if (new Set(q.slice(i, i + 8)).size !== M.kinds.length) f.push('a bag misses a kind'); q.forEach((k, i) => { if (i && k === q[i - 1]) f.push('a kind twice running'); });
      for (let i = 0; i < 40; i++) { const R = round(s, i); if (i < 8 && R.v) f.push('a job turned round in the first bag'); if (R.k === 'ear') { const good = R.hz.map(h => (h > E.EAR.hi || h < E.EAR.lo) !== !!R.v); if (good.filter(Boolean).length !== 1 || !good[R.a] || new Set(R.hz).size !== 3) f.push('hearing has no single answer'); }
        if (R.k === 'stop' && (R.w * R.ms < 90 || R.z + R.w > 0.99)) f.push('green part too thin at ' + i); if (R.k === 'pop' && R.at.some((a, x) => R.at.some((b, y) => x < y && Math.abs(a[0] - b[0]) < 0.08))) f.push('crackles sit on each other'); if (R.k === 'mash' && R.n > 8) f.push('too many clicks'); } });
    for (let i = 1; i < M.max; i++) if (E.mixSpeed(i) > E.mixSpeed(i - 1)) f.push('clock grows');
    if (new Set(WHO.map(w => seq(E.seedOf(w, 'mix', 0)).slice(0, 8).join())).size < 600) f.push('mixes repeat'); if (seq(E.seedOf('a@x', 'mix', 0)).join() === seq(E.seedOf('a@x', 'mix', 1)).join()) f.push('the second go is the same mix');
    const G = {}; [['quick', 420, 0.02], ['mid', 600, 0.05], ['slow', 850, 0.08]].forEach(x => { const all = WHO.slice(0, 300).map((w, i) => run(w, i % 3, x[1], x[2], round)); G[x[0]] = { n: med(all.map(a => a.n)), s: med(all.map(a => a.s)), win: all.filter(a => a.n > M.record).length / 3, gold: all.filter(a => a.n >= E.DISC.mix.gold).length / 3, top: Math.max.apply(null, all.map(a => a.n)) }; }); chk.G = G;
    if (G.quick.win < 80) f.push('a quick pupil beats Crusher ' + Math.round(G.quick.win) + '%'); if (G.mid.win < 50) f.push('an average pupil beats Crusher ' + Math.round(G.mid.win) + '%'); if (G.quick.gold < 10) f.push('gold is out of reach'); if (G.quick.gold > 90) f.push('gold is too easy'); if (G.slow.n < 5) f.push('a slow pupil does only ' + G.slow.n); if (G.quick.s > 150 || G.mid.s < 30) f.push('a go is ' + Math.round(G.mid.s) + ' to ' + Math.round(G.quick.s) + ' seconds'); if (G.quick.top >= M.max) f.push('somebody never goes out');
    return f.filter((x, i, a) => a.indexOf(x) === i).slice(0, 8); };
  const f = chk(E.mixSeq, E.mixRound), G = chk.G, c1 = chk(s => E.mixSeq(s).map(k => k === 'ear' ? 'pop' : k), E.mixRound), c2 = chk(E.mixSeq, (s, i) => Object.assign(E.mixRound(s, i), { ms: E.MIX.ms[E.mixRound(s, i).k] })), c3 = chk(E.mixSeq, (s, i) => { const R = E.mixRound(s, i); if (R.k === 'ear') R.a = (R.a + 1) % 3; return R; });
  gate('G25 quick mix', f, c1.length && c2.length && c3.length ? ['x'] : [], 'jobs done, slow ' + G.slow.n + ', average ' + G.mid.n + ', quick ' + G.quick.n + '; a go is about ' + Math.round(G.mid.s) + ' to ' + Math.round(G.quick.s) + ' seconds; gold for ' + Math.round(G.quick.gold) + ' in 100 quick goes; a missing kind, a clock that never shortens and a wrong answer caught'); }

// G26 one of a thing: every counted line filled with 1 reads as one ("1 song", never "1 songs"), and the words on the live show's bars can be read on their fill
{ const L = fs.readFileSync(path.join(HOUR, 'lesson.js'), 'utf8'), C = fs.readFileSync(path.join(HOUR, 'lesson.css'), 'utf8'), src = (L.match(/function (one\(t\) \{.*\})\n/) || [])[1], one = src ? eval('(function ' + src + ')') : x => x;
  const KEEP = /1 (bits|minutes|sounds|rounds|times|discs|needs)\b/,   /* always more than one: 4 sounds, 5 rounds, 11 times, 33 discs */
    lines = [], walk = o => { if (typeof o === 'string') { if (/\{\w+\}/.test(o)) lines.push(o); } else if (o && typeof o === 'object') Object.keys(o).forEach(k => walk(o[k])); }; walk(S);
  const chk = fn => { const f = lines.map(t => fn(t.replace(/\{\w+\}/g, '1'))).filter(t => (t.match(/(^|[^\d.,])1 [a-z]+[^s\W]s\b/g) || []).some(m => !KEEP.test(m))); if (fn('Stopped at 5.1 seconds. 1,001 samples. 11 songs.') !== 'Stopped at 5.1 seconds. 1,001 samples. 11 songs.') f.push('a count that is not one lost its s'); return f; };
  const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }, con = (a, b) => { const x = [lum(a), lum(b)].sort((p, q) => q - p); return (x[0] + 0.05) / (x[1] + 0.05); };
  const bar = css => { const m = [/\.sb-lbar \.sb-str \{[^}]*background:(#[0-9A-F]{6})/i, /\.sb-over \.sb-str \{[^}]*background:(#[0-9A-F]{6})/i, /\.sb-lbar \.sb-line \{[^}]*background:(#[0-9A-F]{6})/i].map(r => (css.match(r) || [])[1]); return m.filter(h => !h || con(h, '#1B2456') < 4.5).map(h => 'bar words hard to read on ' + h); };
  gate('G26 one of a thing', chk(one).concat(bar(C)), chk(x => x).length && chk(t => t.replace(/1 (\w+)s\b/g, '1 $1')).length && bar(C.replace('#8FB6FF', '#2F6BFF')).length ? ['x'] : [], lines.length + ' counted lines read right with one; a plain filler, a greedy one and the old blue bar caught'); }

console.log(out.join('\n')); console.log(all ? 'ALL GATES PASS' : 'GATES FAILED'); process.exit(all ? 0 : 1);
