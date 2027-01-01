/* J2 L11 Web Design 1: PORT gate. The lesson files served to pupils, sub-folders included, match the design's SHA-256 list.
   Controls: one byte changed, one file missing and one file too many must each fail.
   Run: node ks3-dt/tools/hour-kit/gert/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'gert');
const WANT = {
  'hour.html': '41db9320807b7e6667b9229496f4a2c11f3b0ce5705f8c6f4e29a00e6d823614',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/credits.html': 'aa5bc44b31da8e259a047876b5b97f35e89f8b1341724b27a96639ca4f1076f3',
  'hour/engine.js': '023a73b70e621cd506ee9ef65a7ace8c1fadc6b54a0f2e4e83c3cea7bf50a237',
  'hour/game.html': 'c21cdcaa906b4c607d59f739dbec1ec3212c83fa609d430f6f34c7ce66105f91',
  'hour/game/a/ball1.webp': '52c76c08ee82ebfcf7fefc5f2880447b8a3182a2f32c2c6ddba9042af6117e66',
  'hour/game/a/ball2.webp': '251a458d644e5dda39b793b51c961b2000e17b0f46a8ebed12174c269092f7a8',
  'hour/game/a/bat1.webp': 'dd2812da491c413a56db0cbeb274472daee2c92e532d1ff8092dc24f3b8828ae',
  'hour/game/a/bat2.webp': '0ebf825daa4c894be6f4fb4dd7f70f8a87e1ede417bfd8f6730eb6f15adc08a5',
  'hour/game/a/bear.webp': '5d207a8b51d6d3ceb686d9e79d5369881c719d23a6c6e166b42aaf037f155d59',
  'hour/game/a/beauty.webp': '54957530e7aed4388298361a937510a1869f714df34c6c2e47b967497c85eed2',
  'hour/game/a/bow1.webp': '06b7f9762fd1bf9559699626218bdcd2743bee3c6f9fe2f1c293d1994bef8d3b',
  'hour/game/a/bow2.webp': '55137abf52baa854d68e1aec7743f3af813ca55c54713978e37d0f50cecedce4',
  'hour/game/a/cat.webp': '8e75ed725493a7f56cae4169b2eb13c687da8f68a42d89fdd26ab825a82d7f73',
  'hour/game/a/gert.webp': '6dcd028a4129f3ce4577d6ce1a1bcc2b980912acaeae476d243fe21a9a6d2575',
  'hour/game/a/giant.webp': 'a10e82f0f3c1f8ea006421d76d3b08c9d5f946714997bdf60b8c16643d4e7256',
  'hour/game/a/giantg1.webp': 'ef40d3d1253a3bacbb37755fa8fc0c78095a6b0ea6251fcd5595a3c2ca726a1d',
  'hour/game/a/giantg2.webp': 'bdba58ba168931a935b72d35972b5915715361453ef8d791ed6478b88a215724',
  'hour/game/a/owl.webp': 'c8c442ac37498d70ddd4d4baa86c111796abab361a077fd35f7146caa15d27b1',
  'hour/game/a/rags.webp': '6cd44eaf21b20242d8eba8c993205d2d9e8b071101e0841162af7363da56145b',
  'hour/game/a/run.webp': 'c3ec6c85fc61327e33dea05135e6371cbf3397aee8c8897160cdda999eed1bf3',
  'hour/game/a/witch.webp': '6a3f73bbb8d562f5d9f08e2eeeceb9193c0a59d515947cc41da9622c54abe4ea',
  'hour/game/boot.js': '6c2703d9a08b0e4e096d15dbd4d1c9057801a2e1684ab148c51686e9a715d85a',
  'hour/game/clock.js': 'fd24aafc12de8b8856f6f6e9a424642681efb43d670d0644b73894531f1428ea',
  'hour/game/eng.js': '8537d7056e1a8683ced1fffdb77ca82d67db7baab354ea0db6225b61f2964141',
  'hour/game/f/Bangers.woff2': 'd37507cc3862404b3f67db10e94e6e2036052a40fc16ab559c7201edf4a77da4',
  'hour/game/f/Fraunces.woff2': 'c14b7d278b9ee9b4132d16716d3659c7bbf38dbac09be7680cd692aeb2227143',
  'hour/game/f/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/game/f/bebas-neue.woff2': 'c91894899ce6a38df9063343450dcb968795d25e6caebc942dfbac1bbee7f95e',
  'hour/game/f/caveat-bold.woff2': '85950f4c2d4664a04785a6b49855fccd27aaa4477a2e6ef4691d5e92aa889498',
  'hour/game/f/playfair-display.woff2': '38c677da1c9b732ec152cf808dc4fb3038bc0ed2ef9ac27f829fc624429ccf60',
  'hour/game/f/space-grotesk.woff2': 'a0d054c4af557de20afd6ca59f47ab353bcaec49c63ff04b6c9d39d0f8910557',
  'hour/game/game.css': '497a30cd9b7f4ee5da2999e15bd2c815cdd82433777801ac136817b9d46d02b6',
  'hour/game/help.js': '43bd920b05217d921aaa8bcdfc6efd596eaa45d0ed6731bf7b2e14ee8b18f490',
  'hour/game/p1.js': '62cba49f4d0d37323d14b44485778822482241e0c82822e243b583cd73cc28db',
  'hour/game/p2.js': 'e77154b085f515241524b969a06d8d4a9060665467a5daf152b64b7ac44cdff3',
  'hour/game/p3.js': 'a6ccaa97e23be5a62d420557215e6655bbf7d2f64427e18dd938e0fdb9f1b7f3',
  'hour/game/p4.js': 'a218b8072439a5d6c486e63e3644e0841dddee7c54b40a38fbaa12aec84c1b42',
  'hour/game/p5.js': '709aec2418e5432c69646612d42bba5a65c61fe393e783fc00fb0ced1fa3be93',
  'hour/game/p6.js': 'ed7c08e181edd1cd07d8ebb6769bcf00560515b3e05bcf985862b69e1f3d1b68',
  'hour/game/p7.js': '60027b62c245b03ffbbd8607e70413015925d416569ee0178a30012bae291ef7',
  'hour/game/p8.js': '9aeb402e1fe315dbe5f01a344fa155b7965f412d03ed9f07964b06f938d287d8',
  'hour/host.js': '32b37dbb3cc0d4153bf462ffe0cf3a85769b455d51cbec6987e17834de59e8a1',
  'hour/lesson.css': 'c668c42d34cb7258cb2f42e9e4e297c6efd023e0567d5c7ad24a3000cbef5a67',
  'hour/lesson.js': '028fbaf65603906608c966a21577662566a98a93e133c9ede967d210f0a643a3',
  'hour/more/bonk.jpg': '76875bf5a67e05ec9f52e16f24d93e388b82742243a8838ad48a4484477e73ce',
  'hour/more/boo.jpg': 'd13dc20c45453dac8e0d06eb6cd4872ec243a4473bdeeaa42d74bbed851d9860',
  'hour/more/mirror.jpg': '6fc8ae424909c862be40a00d16107bae1c49874e18aee3febbffb168f16bf639',
  'hour/more/rush.jpg': '6112335887863cab01a3b411e696315818c2988171a2fbbbbe35482f00e916f5',
  'hour/more/town.jpg': '28df48061a8bfd7ad4e87b025d1bf52e7226f624669570da9fed4ca939c89fb4',
  'hour/more/tricks.jpg': '940bb6957b3c22e68bb2ecb5867a4fa2f2574812249844ec25e56e0837c69edd',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef',
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac',
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'e22ce2e84c750016f395b4e1a35b70da5cfcaca9259d1fb7eddba421aa3608b5'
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
