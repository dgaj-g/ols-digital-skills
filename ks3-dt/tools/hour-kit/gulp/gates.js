/* Gulp!: the rules and the words. Every gate has a control that must fail. node gates.js */
const fs = require('fs'), path = require('path'), LIVE = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'gulp'), PAGE = fs.existsSync(LIVE) ? LIVE : path.join(__dirname, '..', 'build'), HOUR = path.join(PAGE, 'hour'), KIT = fs.existsSync(LIVE) ? path.join(__dirname, '..') : path.join(require('os').homedir(), 'Sites/ols-wt-j3plan/ks3-dt/tools/hour-kit');
const S = require(path.join(HOUR, 'strings.js')).STRINGS, E = require(path.join(HOUR, 'engine.js')).E;
const rd = n => fs.readFileSync(path.join(HOUR, n), 'utf8'), GAME = fs.readdirSync(path.join(HOUR, 'game')).filter(n => /\.js$/.test(n));
let bad = 0;
function gate(name, f, control, say) { const ok = !f.length && control.length > 0; if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '  ' + say : f.length ? '\n     ' + f.slice(0, 12).join('\n     ') : '  its control did not fail')); }
const walk = (T, fn) => (function w(o, p) { if (typeof o === 'string') fn(o, p); else if (o && typeof o === 'object') Object.keys(o).forEach(k => w(o[k], p ? p + '.' + k : k)); })(T, '');
const wc = t => t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;

{ const chk = get => ['shell.js', 'shell.css', 'sound.js'].filter(n => get(n) !== fs.readFileSync(path.join(KIT, n), 'utf8')).map(n => n + ' differs from the kit');
  gate('P1 shared files', chk(rd), chk(n => rd(n) + ' '), 'shell.js, shell.css and sound.js are the kit\'s own'); }

{ const chk = T => { const f = []; walk(T, (o, p) => { const m = o.replace(/\{[a-z0-9]+\}/gi, '').match(/\d+/g); if (m && !/^end\.qs/.test(p)) f.push(p + ': ' + m[0]); }); return f; };
  gate('W1 numbers', chk(S), chk({ a: 'You have 200 left.' }), 'no figure is typed into the page words'); }

{ const BAN = /\b(tap|tapping|trackpad|laptop|touch|swipe|your teacher will|awesome|click here|color|center|gray)\b/i;
  const chk = T => { const f = []; walk(T, (o, p) => { o.split(/(?<=[.?!])\s+/).forEach(s => { if (wc(s) > 14 && !/^end\.felt/.test(p)) f.push(p + ': sentence of ' + wc(s) + ' words'); });
      if (BAN.test(o)) f.push(p + ': banned word'); if (/ {2}|^ /.test(o)) f.push(p + ': spaces'); if (/[’‘]/.test(o)) f.push(p + ': curly mark'); }); return f; };
  gate('W2 words', chk(S), chk({ a: 'Tap this one sentence that has far too many words in it for any pupil.' }), 'short sentences, no banned words'); }

{ /* a number that can be 1 needs its own word. hits: 20 points at 4 a hit at most, so 5 or more. */
  const NEVER1 = /^(hits|MAX)$/;
  const chk = get => { const f = []; GAME.filter(n => !/three/.test(n)).forEach(n => { for (const m of get(n).matchAll(/(.)([\w.]+|[\w.]+\([^()]*\))\+' (seconds|minutes|people|times|bits|laughs|screams|friends)\b/g)) if (!/[?:]/.test(m[1]) && !NEVER1.test(m[2])) f.push(n + ': ' + m[0]); }); return f; };
  gate('W5 one is not many', chk(n => rd('game/' + n)).filter(q => !/L\.bits|S\.look\.bits|used|toFixed/.test(q)), chk(() => "tx(lf+' seconds left',1)"), 'no number that can be 1 sits beside a word for many'); }

{ /* every way of losing says why in its help, in at least four words, and a part lost in two ways has two lines */
  const TWO = [['throw.js', "r.s==='time'?"], ['strip.js', 'Speed the film up'], ['strip.js', 'A faster film scores more'], ['scenes.js', 'cp0?']];
  const chk = get => { const f = []; GAME.filter(n => !/three/.test(n)).forEach(n => { for (const m of get(n).matchAll(/await lost\(('([^']*)'|\))/g)) if (wc(m[2] || '') < 4) f.push(n + ': lost with no reason'); });
    TWO.forEach(([n, t]) => { if (!get(n).split('await lost(').slice(1).some(q => q.slice(0, 160).includes(t))) f.push(n + ': one line for two ways of losing (' + t + ')'); }); return f; };
  gate('W6 help gives the real reason', chk(n => rd('game/' + n)), chk(n => rd('game/' + n).replace(/r\.s==='time'\?'[^']*':/g, '')), 'each way of losing has its own help line'); }

{ const code = rd('lesson.js') + rd('shell.js') + rd('host.js');
  const chk = T => { const f = [], seen = {}; (function w(o) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (!seen[k]) { seen[k] = 1; if (!new RegExp('\\.\\s*' + k + '\\b|\'' + k + '\'').test(code)) f.push(k); } w(o[k]); }); else if (Array.isArray(o)) o.forEach(w); })(T); return f; };
  gate('W3 every string used', chk(S), chk({ noSuchKey: 'x' }), 'no word is left unused'); }

{ const chk = Q => { const f = []; if (Q.qs.length !== 5) f.push('not five questions'); if (Q.felt.length !== 3) f.push('not three felt lines');
    Q.qs.forEach((q, i) => { const n = q.options.map(o => o.length), a = 'question ' + (i + 1); if (n.length !== 4 || new Set(q.options).size !== 4) f.push(a + ': options'); if (!q.explain) f.push(a + ': no reason'); if (n[0] >= Math.max(...n.slice(1))) f.push(a + ': the right answer is the longest'); }); return f; };
  gate('W4 end questions', chk(S.end), chk({ felt: [], qs: [{ stem: 'a', options: ['longest one', 'b', 'c', 'd'], explain: 'x' }] }), 'five, four options each, the right one never the longest'); }

{ const game = GAME.map(n => rd('game/' + n)).join('\n'), les = rd('lesson.js');
  const chk = X => { const f = []; if (X.length < 5) f.push('fewer than five extras'); X.forEach(x => { if (!new RegExp('SC\\.' + x.id + '\\s*=').test(game)) f.push(x.id + ': no game'); if (!(x.low ? x.m[0] > x.m[1] : x.m[0] < x.m[1])) f.push(x.id + ': gold is not above silver'); if (wc(x.d) > 10) f.push(x.id + ': card words'); }); return f; };
  gate('X1 extras', chk(E.X), chk([{ id: 'none', d: 'x', m: [2, 1] }]), E.X.length + ' extras, each with a game and two marks');
  const st = e => { const f = []; E.X.forEach(x => { const r = [null, 0, 1, x.m[0], x.m[1]].map(v => e(x.id, v)).join(''); if (r !== (x.low ? '00323' : '00123')) f.push(x.id + ': stars ' + r); }); return f; };
  gate('X2 stars', st(E.stars), st(() => 3), 'none before a go or for a score of 0, then bronze, silver, gold'); }

{ const chk = (list, html) => { const u = [...html.matchAll(/src="([^"]+)"/g)].map(m => m[1].replace(/^game\//, '')); return list.filter(n => !u.includes(n)).map(n => 'game/' + n + ' is not loaded by game.html').concat(u.filter(n => /\.js$/.test(n) && !/^\.\.|^https?:/.test(n) && !list.includes(n) && !fs.existsSync(path.join(HOUR, n))).map(n => n + ' is missing')); };
  gate('G1 files', chk(GAME, rd('game.html')), chk(GAME.concat('extra.js'), rd('game.html')), 'every game file is loaded and there'); }

{ const all = ['hour/lesson.js', 'hour/host.js', 'hour/strings.js', 'hour/engine.js', 'hour/lesson.css', 'hour/game.html', 'hour.html'].concat(GAME.map(n => 'hour/game/' + n));
  const chk = get => { const f = []; all.forEach(n => { if (/three/.test(n)) return; const s = get(n).replace(/http:\/\/www\.w3\.org\S*/g, ''); if (/https?:\/\//.test(s)) f.push(n + ': outside address'); if (/\bdebugger\b|console\.log/.test(s)) f.push(n + ': debug line'); }); return f; };
  gate('G2 self-contained', chk(n => fs.readFileSync(path.join(PAGE, n), 'utf8')), chk(() => 'https://x.com'), 'no outside address, no debug line'); }
console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
