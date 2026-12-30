/* The Trailer: the rules and the words. Every gate has a control that must fail. node gates.js */
const fs = require('fs'), path = require('path'), LIVE = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'pearl'), PAGE = fs.existsSync(LIVE) ? LIVE : path.join(__dirname, '..', 'build'), HOUR = path.join(PAGE, 'hour'), KIT = fs.existsSync(LIVE) ? path.join(__dirname, '..') : path.join(require('os').homedir(), 'Sites/ols-wt-j3plan/ks3-dt/tools/hour-kit');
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

{ /* a number that can be 1 needs its own word. hits: dare.js n is 2 or more, inside.js KEPT is asked first, NEED is 60. trailer.js q (stars) is over 24, words.js lau (stars) is 45 or more. */
  const NEVER1 = /^(NEED|n|KEPT|q|lau)$/;
  const chk = get => { const f = []; GAME.filter(n => !/three/.test(n)).forEach(n => { for (const m of get(n).replace(/\)\.toFixed\(1\)\+/g, ')').matchAll(/(.)([\w.]+|[\w.]+\([^()]*\))\+' (seconds|minutes|people|times|tickets|laughs|clips|names|trailers|boxes|hearts)\b/g)) if (!/[?:]/.test(m[1]) && !NEVER1.test(m[2])) f.push(n + ': ' + m[0]); }); return f; };
  gate('W5 one is not many', chk(n => rd('game/' + n)), chk(() => "tx(lf+' seconds left',1)"), 'no number that can be 1 sits beside a word for many'); }

{ /* every word a pupil can read inside the games: taken straight from the code */
  const BAN = /\b(tap|tapping|trackpad|laptop|touch|swipe|your teacher|awesome|click here|color|center|gray|good job|well done|theater)\b/i;
  const words = src => { const o = []; for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)) { const t = (m[1] != null ? m[1] : m[2]).replace(/\\u2019/g, '’'); if (/^[“A-Z]/.test(t) && / /.test(t) && wc(t) > 1 && !/[;{}=<]|px /.test(t)) o.push(t); } return o; };
  const chk = get => { const f = []; GAME.filter(n => !/three|clips/.test(n)).forEach(n => words(get(n)).forEach(t => { if (BAN.test(t)) f.push(n + ': banned word: ' + t); if (/ {2}/.test(t)) f.push(n + ': spaces: ' + t); if (wc(t) > 22) f.push(n + ': ' + wc(t) + ' words: ' + t); t.split(/(?<=[.?!])\s+/).forEach(q => { if (wc(q) > 15) f.push(n + ': sentence of ' + wc(q) + ' words: ' + q); }); })); return f; };
  global.WORDS = GAME.filter(n => !/three|clips/.test(n)).map(n => [n, words(rd('game/' + n))]);
  gate('W7 game words', chk(n => rd('game/' + n)), chk(() => "job('Tap the clip.')"), WORDS.reduce((a, b) => a + b[1].length, 0) + ' lines read, all short'); }

{ /* the clips: each one named has its film and its pictures, none is left over, and the makers are named */
  const T = Object.keys(JSON.parse(fs.readFileSync(path.join(HOUR, 'clips/clips.json'), 'utf8'))), D = fs.readdirSync(path.join(HOUR, 'clips'));
  const src = rd('game/clips.js') + rd('game/street.js') + rd('game/trailer.js') + rd('game/toy.js') + rd('game/frame.js') + rd('game/cast.js');
  const chk = have => { const f = []; T.forEach(k => { ['.webm', '.jpg'].forEach(x => { if (!have.includes(k + x)) f.push(k + x + ' is missing'); }); if (!new RegExp('\\b' + k + '\\b').test(src)) f.push(k + ' is never used'); }); have.forEach(n => { if (n !== 'clips.json' && !T.includes(n.replace(/\.\w+$/, ''))) f.push(n + ' is not in the list'); }); return f; };
  gate('C1 clips', chk(D), chk(D.slice(1)), T.length + ' clips, each with its film and its stills');
  const cr = t => /Blender/.test(t) ? [] : ['the makers of the film are not named'];
  gate('C2 makers named', cr(rd('game/trailer.js')).concat(cr(rd('game/watch.js'))), cr(''), 'the trailer and the film player name the makers'); }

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
