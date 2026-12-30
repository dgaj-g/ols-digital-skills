/* J2 L11 Web Design 1: PORT gate. The lesson files served to pupils, sub-folders included, match the design's SHA-256 list.
   Controls: one byte changed, one file missing and one file too many must each fail.
   Run: node ks3-dt/tools/hour-kit/pinch/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'pinch');
const WANT = {
  'hour.html': '2f1327f9675a6e97b3e2489afa4042884e8715742d66557bc9f08794a5dfc158',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/credits.html': 'a4c5a744522ceb11b85f6570feda12ec3091443760ef9e6bded6e9c0ec238647',
  'hour/engine.js': 'da335127e1676e05590f155bf739d4500dd0dab71e4752b1fc21cfd29c37121b',
  'hour/game.html': '2de640e25224bfb6b9d6b8ad8338efe2000279a1cea54c9589a03e8cd300cbb1',
  'hour/game/a/blue.webp': '70f0dc17f6ce56e769d8f591f4efb52c545974883ef9b643c83bf443c299dfb3',
  'hour/game/a/cello.webp': '9d9f16a2cd57e6220de5b1a26c9ddb7f17a14f1d56da95488bb95b838e24fa33',
  'hour/game/a/cold.webp': 'a805c774dc35ce2d491665feb6ce2de0a7ac896b0ffbdaab408efb6bd959e540',
  'hour/game/a/drum.webp': '4e3378ca4f88574db8d672da13f1aa747f34d30b87c9d988d38b692f224ff260',
  'hour/game/a/gold.webp': '6e9f68d8beedadcff05e6b88d2efade76a6242807e977eae2728e5f973013d30',
  'hour/game/a/hat1.webp': 'e4734643550fbf5c1baeaf67aa684cee29b0d78ba2cf385f1f090746654bb0ce',
  'hour/game/a/hat2.webp': '988c19d75828392f9171d130bf81951deba24790403731dbf70f717dcb8084a3',
  'hour/game/a/hat3.webp': '74b1f6658ea14b472104515d29ffc441555d0d1830b6dc53a984e0ed8c25a5aa',
  'hour/game/a/kit.webp': '648e5fd0b0ea9b45d382148c37ab15710ca6bc4d18197f8fa8b66946f25ddefd',
  'hour/game/a/pale.webp': '242c8deeb92b108df84ddc0354f05c5286f9dd794527b7fd5c810e21a9d25357',
  'hour/game/a/pink.webp': '9e4b7c2b499956b61ec9ed3a2dcfdf039fba275ebd66ea524c2181bdbde1bdb6',
  'hour/game/a/pipe.webp': 'acbcc31e7db16929d7bb4332b3f52b4844bfa8d1e5c6585b2e239f363199b4b8',
  'hour/game/a/red.webp': '16b753c33a3bc355941dc5b5deae2f86b1e949b63116eb64b15f9247d0fdd836',
  'hour/game/a/scarf.webp': 'c6523207324d60737ec09d10c019490f108b54447d070e2a8227fa5c8e1faced',
  'hour/game/a/tab.webp': '75b1ba192475f80070c696db96f9ec0da5760ea9f217592f9ef7cf167d5217a9',
  'hour/game/a/throw.webp': '7554ac07cce8e88268827447d288b3d4eb549ce5b49871982eead4e2c31b17a3',
  'hour/game/a/tuba.webp': 'f64a3d1f9b49546e7b3d8906805fac8a3a642029aaf8f970f208befec5057457',
  'hour/game/boot.js': '3332eae7bfeb02b99e3c183c6cb73323942d15c05f08bdcbdff517fce6c3917d',
  'hour/game/clock.js': 'fd24aafc12de8b8856f6f6e9a424642681efb43d670d0644b73894531f1428ea',
  'hour/game/eng.js': '3c7ed67ab21c71dc16332da52f74584c2b814b328a1db41c1eb4638f78ad5cf1',
  'hour/game/f/anton.woff2': '23aab0b2692a0c89eb7997d3c7cf5bda41276d6cd4ab6cc0edc3edfcece32b09',
  'hour/game/f/asap600.woff2': '70525c43f3f1c973a4ff26e5ed213035965ea8a871bef6ab45f41db48fd88461',
  'hour/game/f/asap700.woff2': '46b1e75b90456169da111cbf58b733e752a60097de1852f30c9742ab1eeb5a77',
  'hour/game/game.css': '1522765239a34fb8724e5f23cc2da61f44bcf08bef99bc9ebe840f0eebe2c4bd',
  'hour/game/help.js': 'faf640bdebde18f24e94a7cfaa9ac91f36192ed58e37ea30978076ec385165ed',
  'hour/game/p1.js': '37813b3d4de41caa654b06acdc4a15cb1cb96fce5af203586f3e105e87f034ab',
  'hour/game/p10.js': '83958df1ce0a51e005e4a6a1e5a030770d87ffaf76314f3d583772fdf9607e59',
  'hour/game/p11.js': '6f5f4df1f0399cc9e7ee52824117ead0ec9cee7116d9b12febc9eb8024fad5ce',
  'hour/game/p2.js': 'a6b55a304ef7dfc78f7cfc28bb2674620bb2fd383361b54b4e688baf16389c5a',
  'hour/game/p3.js': '8002976253968e55cd74ba2222d75af255d80ea67df673e6fbd46e3b956a22db',
  'hour/game/p4.js': 'd5fb4cc8873c4385642310bfaa38f7d64614f8745e4c06633e5908588a66b6ea',
  'hour/game/p5.js': '0fbd9df29567c67e3f74a5c6ca87450409529e912f6bffdf805441d81935bd1a',
  'hour/game/p6.js': '0fda3aa10a2953021b45095bf74995ae8528f8235aa890217432048a2a325248',
  'hour/game/p7.js': '0b63285daa004035836a7b19762fcfe0894671c2e706ecd4986b0521d98bcb8c',
  'hour/game/p8.js': 'f5892ea6ad0370b475e714cdb1d13722ea412614f129b7c11911353c3c4dce51',
  'hour/game/p9.js': 'c922ef88de37694ae06c96fb5ffabab7effbef9a33d5aae56b19e418696414d0',
  'hour/host.js': '32b37dbb3cc0d4153bf462ffe0cf3a85769b455d51cbec6987e17834de59e8a1',
  'hour/lesson.css': 'b020f6a89696104a11e04cb0961d53625c259b6e8d740a1d926b8136ceaf63d0',
  'hour/lesson.js': '53979f9f5892f3c475e91a64d0be918f3a9c47ebf3e87b96fa7688ee06f6f64f',
  'hour/more/boards.jpg': 'e37ba392da9e320b49cb64e5479bf3dd9112b485d09d2974a4bed842db72e164',
  'hour/more/boats.jpg': '0cfc137c11424d8e4047bae6791229d25ca5ff3b2300b003953ab16799ec4417',
  'hour/more/copy.jpg': '1cde2fa1412ea46f670199373fe189745de76d1f45c7638f995878f66c3b2360',
  'hour/more/dark.jpg': 'f6a0ec273010820610aa906ad5ede6688cda83614026ea61728be8183284ed5a',
  'hour/more/gold.jpg': '822b55736ecfdb6881495d00fcedd1a1255c9d844a068d158479162d70437e2f',
  'hour/more/rush.jpg': 'c266718fed37f2967579888b0aa055adc508b0bbf780193dbaee954edef885f5',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef',
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac',
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': '47ed0a6ad7f2ab9ead7666bfb930678ed12adfcaac43799c68b33c79d49d87ae'
};
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name[0] === '.' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const real = {}; walk(A).forEach(f => { real[path.relative(A, f).split(path.sep).join('/')] = fs.readFileSync(f); });
const judge = files => { const p = [];
  Object.keys(WANT).forEach(k => { if (!files[k]) p.push('missing ' + k); else if (crypto.createHash('sha256').update(files[k]).digest('hex') !== WANT[k]) p.push('changed ' + k); });
  Object.keys(files).forEach(k => { if (!WANT[k]) p.push('not in the list ' + k); }); return p; };
let bad = 0; const say = (ok, t) => { console.log((ok ? 'PASS ' : 'FAIL ') + t); if (!ok) bad++; };
const got = judge(real); say(!got.length && Object.keys(real).length > 30, Object.keys(real).length + ' lesson files match the list' + (got.length ? ': ' + got.join(', ') : ''));
const c = f => { const o = Object.assign({}, real); f(o); return judge(o).length; };
say(c(o => { const b = Buffer.from(o['hour/lesson.js']); b[9] ^= 1; o['hour/lesson.js'] = b; }) === 1, 'control: one byte changed is caught');
say(c(o => { delete o['hour/game/eng.js']; }) === 1, 'control: a missing file is caught');
say(c(o => { o['hour/extra.js'] = Buffer.from('x'); }) === 1, 'control: a file too many is caught');
console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
