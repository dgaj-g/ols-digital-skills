/* J1 L10 The Packet Journey: ENDING gate. Nan may only say "My best birthday ever!" when the party was really ready.
   Found on the live walk, 27 Dec: a pupil who lost Ships because Nan got home first still got the happy words and the confetti.
   Control: the same early arrival told as if Barry had finished must be caught.
   Run: NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/packet/ending-gate.js */
const pp = require('puppeteer'), path = require('path'), fs = require('fs');
const DIR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'packet', 'hour');
(async () => {
  const b = await pp.launch({ headless: 'shell' }); let bad = 0;
  const say = (ok, t, x) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t + (x ? ' | ' + JSON.stringify(x) : '')); };
  const end = async (early) => {
    const p = await b.newPage(), err = []; p.on('pageerror', e => err.push(e.message)); await p.setViewport({ width: 1366, height: 379 });
    await p.goto('file://' + path.join(DIR, 'game.html') + '?part=run2'); await new Promise(r => setTimeout(r, 900));
    const r = await p.evaluate(async early => { let n = 0; const o = Room.confetti; Room.confetti = function () { n++; return o.apply(Room, arguments); }; let done = 0, good; Room.nanIn(early).then(v => { good = v; done = 1; }); for (let i = 0; i < 400 && !done; i++) { Room.tick(.05); await new Promise(z => setTimeout(z, 0)); } if (!done) throw new Error('Nan never arrived'); return { good: !!good, confetti: n, early: Room.txt.early, happy: Room.txt.happy }; }, early);
    await p.close(); return Object.assign(r, { err });
  };
  const [ready, early] = await Promise.all([end(0), end(1)]);
  const honest = r => !r.good && !r.confetti && !r.err.length;
  say(ready.good && ready.confetti === 1 && !ready.err.length, 'a ready party still ends happily, with confetti', ready);
  say(honest(early) && !!early.early, 'Nan home first: no happy ending and no confetti', early);
  say(!honest(ready), 'control: the happy ending told to a pupil who lost is caught');
  const play = fs.readFileSync(path.join(DIR, 'game', 'play.js'), 'utf8');
  const tells = s => /Nan is home first![^}]*R\.nanIn\(1\)/.test(s);
  say(tells(play), 'play.js tells the room when Nan is home first');
  say(!tells(play.replace('R.nanIn(1)', 'R.nanIn()')), 'control: play.js not telling the room is caught');
  await b.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
