/* J2 L11 Web Design 1: PORT gate. The lesson files served to pupils, sub-folders included, match the design's SHA-256 list.
   Controls: one byte changed, one file missing and one file too many must each fail.
   Run: node ks3-dt/tools/hour-kit/pinch/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'pinch');
const WANT = {
  'hour.html': '2f1327f9675a6e97b3e2489afa4042884e8715742d66557bc9f08794a5dfc158',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/credits.html': 'a4c5a744522ceb11b85f6570feda12ec3091443760ef9e6bded6e9c0ec238647',
  'hour/engine.js': '1603e49e469996837219bf9e1f81138c40b081dcd811ac2f7078a74ec340458d',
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
  'hour/game/game.css': '2836391d236226e736ab10a0f4661f9c83ea80bdc6c2086df1ddd5511d8fcd4b',
  'hour/game/help.js': 'ae9e3db9e379c365f9bb2fccb364d90d875db642a8abd2ac00c99164626d1c2c',
  'hour/game/p1.js': '4731c72a3b8ac271437a8aa490553a64e20d28f621094c95fead713ef97d6435',
  'hour/game/p10.js': '5152f15537dc339076d04a3e87cfe2607c0fb1cdf1d3c7b6f86f307f9a140673',
  'hour/game/p11.js': 'f7d9013c1635d064554fa47d289273d5aff211ce97f18c0b70e0de023449c745',
  'hour/game/p2.js': '9de32f16c886e0f02e71818d0c7d50a2b45c0dca9395f007364eb0bf5b767032',
  'hour/game/p3.js': '59fc544b790346a3a7f227d4bd91644f87a3b8e77482fa22575b7efb9ceb75f6',
  'hour/game/p4.js': '3596d193445310a0b26fbf769dac9a7e9a8bdf3477ba1578461dcbf60288c71b',
  'hour/game/p5.js': 'fdad4a5a255134e67d9969e0e377ce241ecba7fa013119924013bf9a1759fd15',
  'hour/game/p6.js': '2cb3746930b6efbf128cfc850e989b312e52037327ff3886c8375bd6992784a2',
  'hour/game/p7.js': '99857e403308ea4b91866dba33efbf5e2a92d87d0b904abd0209f0fc46dd9ae0',
  'hour/game/p8.js': '17ee688515e9f2c4bf26d0bb0794e0006df82d29a93522768d446426c8afb8e1',
  'hour/game/p9.js': '29d985685738fb7a4ea2bb7840c6207fa5d71c39a8ef2766927357cca8ecbe24',
  'hour/host.js': '9b883768b23db5ea0fd6119a531cde0fa363b1eb82d2bfef8862a4800eef3d60',
  'hour/lesson.css': '901c56667e85039013d52ff3a46cc12f29d4133e62d1d94de44381ee79060c71',
  'hour/lesson.js': 'cccb3487d239ebc9155466469df3439a1514e9f11b36eba669418539a18bd6b2',
  'hour/more/boards.jpg': 'e37ba392da9e320b49cb64e5479bf3dd9112b485d09d2974a4bed842db72e164',
  'hour/more/boats.jpg': '0cfc137c11424d8e4047bae6791229d25ca5ff3b2300b003953ab16799ec4417',
  'hour/more/copy.jpg': '1cde2fa1412ea46f670199373fe189745de76d1f45c7638f995878f66c3b2360',
  'hour/more/dark.jpg': 'f6a0ec273010820610aa906ad5ede6688cda83614026ea61728be8183284ed5a',
  'hour/more/gold.jpg': '822b55736ecfdb6881495d00fcedd1a1255c9d844a068d158479162d70437e2f',
  'hour/more/rush.jpg': 'c266718fed37f2967579888b0aa055adc508b0bbf780193dbaee954edef885f5',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef',
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac',
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': '0551b21b465bb4df5be68fcb337dd7616b510cc7de16aea98e2d8fdd514fdf1c'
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
