/* The help of "Hold On to Your Hats", judged on every step the help gives. node helpcheck.js : plays every part by the help alone at two sizes, then reads each step. Each rule has a control that must fail. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const PARTS = ['ride','board','fling','signs','ghost','toms','phone','queenie','heist','own','x-boats','x-copy','x-dark','x-boards','x-rush','x-gold'], SIZES = [[1366, 341], [1920, 893]];
const D = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'pier-help-')), J = +(process.env.J || 4);
const wc = s => (String(s).match(/[A-Za-z0-9’']+/g) || []).length, sents = s => String(s).split(/(?<=[.!?])\s+/).filter(Boolean), clean = s => String(s || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
const BAN = /\b(tap|taps|tapped|trackpad|laptop|touch|swipe|awesome|color|center|gray|favorite|your teacher will|leverage|utili[sz]e)\b/i, LAZY = /^(Click here( to go on)?|Click (this|the) button|Go on|Click to go on)\.?$/i;
function judge(s) {
  const f = [], t = clean(s.tip);
  if (!t) return ['no help']; if (t === clean(s.job)) f.push('help only repeats the job line'); if (LAZY.test(t)) f.push('help says nothing useful: ' + t);
  if (wc(t) > 22) f.push('help too long (' + wc(t) + '): ' + t); sents(t).forEach(q => { if (wc(q) > 14 && !/“/.test(q)) f.push('sentence over 14 words: ' + q); });
  if (BAN.test(t)) f.push('banned word: ' + t); if (/ {2}|undefined|NaN|\[object|null/.test(t.replace(/ +$/, ''))) f.push('broken words: ' + t);
  if (!s.vis) f.push('no help button on the screen'); if (!/^(wait|until)$/.test(s.k) && !s.ring) f.push('something to do but nothing ringed: ' + t);
  /* a button named in bold after the word Click must be on the screen */
  if (s.k === 'click') (String(s.tip).match(/Click <b>([^<]+)<\/b>/g) || []).forEach(m => { const n = clean(m).replace(/^Click /, ''); if (!(/^(panel \d|the \w+)$/.test(n) && s.ring) && !s.btn.some(b => b.toLowerCase().includes(n.toLowerCase()))) f.push('help names a button that is not there: ' + n); });
  return f;
}
let bad = 0; const gate = (n, f, control, say) => { const ok = !f.length && control; if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n + ' ' + say + (control ? '' : ' [CONTROL DID NOT FAIL]')); f.slice(0, 40).forEach(x => console.log('   - ' + x.slice(0, 230))); };
(async () => {
  if (!process.argv[2]) { const jobs = []; SIZES.forEach(z => PARTS.forEach(p => jobs.push([p, z]))); console.log('playing ' + jobs.length + ' walks by the help alone, into ' + D);
    const run = ([p, z]) => new Promise(r => cp.execFile(process.execPath, [path.join(__dirname, 'help.js'), p], { env: Object.assign({}, process.env, { SHOTS: D, W: z[0], H: z[1], SPEED: 3, MAX: 300 }), maxBuffer: 1e8 }, () => r()));
    await Promise.all(Array.from({ length: J }, async () => { while (jobs.length) await run(jobs.shift()); })); }
  const W = fs.readdirSync(D).filter(f => /_help_.*json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'))), good = { tip: 'Click <b>Duplicate</b>.', job: 'Two sausages?', k: 'click', vis: true, ring: true, btn: ['Duplicate'] }, V = o => judge(Object.assign({}, good, o)).length > 0;
  const seen = {}; let n = 0; W.forEach(w => w.states.forEach(s => { n++; judge(s).forEach(m => { seen[w.part + ' ' + w.size + ': ' + m] = 1; }); }));
  gate('H1', Object.keys(seen), !V({}) && [V({ tip: '' }), V({ tip: 'Click here.' }), V({ tip: 'Tap <b>Duplicate</b>.' }), V({ ring: false }), V({ vis: false }), V({ btn: ['Delete'] }), V({ tip: 'Click <b>panel 2</b> now.', ring: false }), V({ tip: 'Go undefined.' }), V({ tip: 'Two sausages?' })].every(Boolean), n + ' steps of help: each says what to do, rings it, and is short');
  const need = []; SIZES.forEach(z => PARTS.forEach(p => need.push(p + ' ' + z.join('x')))); const miss = h => need.filter(k => !h.some(w => w.part + ' ' + w.size === k));
  gate('H2', miss(W), miss(W.slice(1)).length > 0, 'every part and every extra played by the help button alone, at two sizes');
  const h3 = X => X.filter(w => w.errs.length).map(w => w.part + ': ' + w.errs.join(' / ')); gate('H3', h3(W), h3([{ part: 'z', errs: ['x'] }]).length > 0, 'no page errors');
  const h4 = X => X.filter(w => !w.ok).map(w => w.part + ' ' + w.size + ' stopped: ' + w.why); gate('H4', h4(W), h4([{ part: 'z' }]).length > 0, 'every one of them reached its end');
  console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
