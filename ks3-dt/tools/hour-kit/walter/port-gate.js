/* J1 L11 Poster Design: PORT gate. The lesson files served to pupils, sub-folders included, match the design's SHA-256 list.
   Controls: one byte changed, one file missing and one file too many must each fail.
   Run: node ks3-dt/tools/hour-kit/walter/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'walter');
const WANT = {
  'hour.html': '77f144384b96b70ff33abf1c4dfc7203391c24e655517e10c494c9347e25b93f',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/credits.html': '2651fa3765a8bb2e3720b4e3cceaa383872602b5bcc8d5ac092527cfb771c5f2',
  'hour/engine.js': '861d928ccb82c0210efba5ce26d75dacd7c2e9618bcc2ddece3ac4c5b39d10d6',
  'hour/game.html': '9f515c6b6493a74b254c845facdf58f4a89439d763ccf862a22b71fe177d4a6b',
  'hour/game/clock.js': '99d05bd22c8c40df7027c7df687f7d264c5b5d4701705bb3f0a6ce3e6ad33f2b',
  'hour/game/drive.js': '667fcb872de903f6527cb140d8e7bcf4f81cdf2fa35023f58ae6442715465625',
  'hour/game/ed.css': 'cf95e974201d43e967868cb02b588ec42a62d2dc816d934b362cd6813632262d',
  'hour/game/ed.js': '847c6523c3f8b620d0580b82ae866751886e68c556d4789fada991aa59f6e342',
  'hour/game/f/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/game/f/bebas-neue.woff2': 'c91894899ce6a38df9063343450dcb968795d25e6caebc942dfbac1bbee7f95e',
  'hour/game/f/caveat-bold.woff2': '85950f4c2d4664a04785a6b49855fccd27aaa4477a2e6ef4691d5e92aa889498',
  'hour/game/f/playfair-display.woff2': '38c677da1c9b732ec152cf808dc4fb3038bc0ed2ef9ac27f829fc624429ccf60',
  'hour/game/f/space-grotesk.woff2': 'a0d054c4af557de20afd6ca59f47ab353bcaec49c63ff04b6c9d39d0f8910557',
  'hour/game/game.js': '49d1a3e8a8d7dd076c2c5165dd221c5f05688cc1b6d7327041accad2b84162c4',
  'hour/game/help.js': '66aee784391985d637ef9410e8c33b4116771b8066eec056acd8a64a44711182',
  'hour/game/measure.js': 'dea9f6e6f98810e47d721dbcff500e693ce30b04baacd3581e8e94bb2442fed4',
  'hour/game/pics/beagle-cut.webp': '5d615ada6fa3d24064fd4122adea5464ef12a68405072bb92949f62c7800cb46',
  'hour/game/pics/beagle.webp': '7ac6acd78c479aca9e9706ac6c1c9a199fa04c4a9059797292d2251533becdcd',
  'hour/game/pics/boxer-cut.webp': '1611aa31e871f072881feeda202fc8332459f5b95d25f98a14b03ce3f803dbc9',
  'hour/game/pics/boxer.webp': '22d91ca4c4d4ab907c72591258c993d6b3754dbd625d36c60cda44720c4e80b1',
  'hour/game/pics/bus.webp': '305020e73fc09df90b9984de6cda3f4a29b1e6d71a3397eef88f4d1e1b048a2b',
  'hour/game/pics/busroad.webp': '0b4ffcdb33f34f31bb6608870d751bd760df326ed9ca68ea111b86ffb61a7786',
  'hour/game/pics/chair.webp': 'a5e8700e55e465b729aa350fcdfd9e8155fe5e539b18d938a5fa5c6c4ba67b7e',
  'hour/game/pics/collie-cut.webp': 'e120f79955d5bfcb6dcb3f12034c0cea63536300ddaa5f9b9407856a0bcd2913',
  'hour/game/pics/collie.webp': '3d36520348885a3042e85081495d2e0eca69d3e1958db6f4b949197a0e7c1150',
  'hour/game/pics/door.webp': 'a06fde0aa09b6c36a04a493f01a96396664565743ae637b84913478ed2a2cc14',
  'hour/game/pics/fluffy-run-cut.webp': '8404a2cc46abff6ade639d7125a15a21fa8568070a7e177e467c5498ec90754f',
  'hour/game/pics/fluffy-run.webp': '3ccd63ec3f77b1c095df0afe8e1c4fca0bcaab262fedad647905dd2276c01e57',
  'hour/game/pics/fluffy-sit-cut.webp': '4a66ad1257ca06c179fcd42107ab9665b32831e98313ffa67cb35b10be59fe78',
  'hour/game/pics/fluffy-sit.webp': '63b695210a9db69a348b80ae74b14522a6b9c3018167db10cad682950dacfa1b',
  'hour/game/pics/labrador-cut.webp': 'e12ec56dfe2e1444b5c3101d73eb6714aabafb5a68c363abcaead34145d850ed',
  'hour/game/pics/labrador.webp': '4bea2826e4db7a3f0e0a33766fcee537d5b38dd4c86254e157c165a9d8b568b5',
  'hour/game/pics/mayor.webp': '6bc0c0204641521df1d5ac1a89ce5e656fd961a2061ca169a1aae3bdefc03ce4',
  'hour/game/pics/mug.webp': '497808045cfe1ed8f847801799d2a7b4e066fc5ebc4c040b4df7f0c68261314e',
  'hour/game/pics/phone.webp': '46ed91ae31c1c7b4a49615e4d3b25c043b19c4de7c4eaf5d4925f5e699c665ee',
  'hour/game/pics/road.webp': '72bf30f8e07082c24eb31c009ad8ba17706788e893ca2f3ac81146f9887a32a9',
  'hour/game/pics/sausages.webp': '16482c94d84c3f25c35d2541881b7c5ab8db67f6b0ae2c7e055bfc8a46c6d5ed',
  'hour/game/pics/shadow-cut.webp': '5e2a7e45e8227c49d57ef18287de543ce9f8590a437279783f762b9a33ea1345',
  'hour/game/pics/shadow.webp': 'c12642a75ca693632358fe9858edad2d44d854568127e1c8cefd12c6bc892ed3',
  'hour/game/pics/spaniel-cut.webp': '14c547282a7c231071906658bfc1fbce5cc4307ccbe82215017e54224fa7fb7c',
  'hour/game/pics/spaniel.webp': '434758981f6426eb224fb5ef517cd77a38558248d74f6bf53dc5f26c2cc2fb78',
  'hour/game/pics/star-close-cut.webp': '89a3f87d643ce63131ed21953f93dd8986bbd22c44879e75d891e5c3650f3aaa',
  'hour/game/pics/star-close.webp': 'ca0a012b207fdf8a63314ac26ecf9784fafe858b9a77e2b8c46e398a76770bfa',
  'hour/game/pics/star-far-cut.webp': '8cdec43f5e8583476c1e28cac4dd87a591b7a8436d3b20ed7da890f9be7ba055',
  'hour/game/pics/star-far.webp': 'c3939f04598b7ca1cb23347ef1cae78e7c3af53358ee1e760835f1be3dfa44bb',
  'hour/game/pics/star-stand-cut.webp': '6b5faf5009bd289013ddcc09ea554af2c3af01639c443974da89084a68c2a90c',
  'hour/game/pics/star-stand.webp': '0af9075f4e9a539f00a20671a90e14068cc0efa81849efbf1d92057ad9bf21fa',
  'hour/game/pics/street-soft.webp': '277100e2b3b2a3323b4b4c46e0bc297305cb9220506771d0c0be4972bc2f38e9',
  'hour/game/pics/street.webp': 'e4b6f6e7fbac3f9bc1c2709a9136a19a81a2461f26380a9bb508ae596e62f03b',
  'hour/game/pics/toast.webp': '6d5e6cc84afc9de75fb076808a5ebdfef088b99b024ba83a91ee4dd4765e8157',
  'hour/game/plays.css': '000f20385fb65be9bd3fb536440ca1a5f7d1e0a845552917680d56dec6d72d80',
  'hour/game/plays.js': 'a2d473efdb1400912bf265db7fdb1c2e5148a049a3589e78e2752c7de014df20',
  'hour/game/ui.css': '0545cf62a2d49a4bccaac40b45c3b8bbc70fd48daf3c9f361d49b66bce91abf0',
  'hour/game/ui.js': '198f6f3e5a0af669f9cef68b9d67197ebed4c2589272879050c147b44019ab98',
  'hour/host.js': '32b37dbb3cc0d4153bf462ffe0cf3a85769b455d51cbec6987e17834de59e8a1',
  'hour/lesson.css': '4839d93cdd901db2fefedd2f004458353821b990789ebb57f696ec603af4cb35',
  'hour/lesson.js': '62d0333657d1e207eaa3716b7c50019255ffe6725b16b8cb9a2d594632d5866a',
  'hour/more/dawn.jpg': '95c2e8c12f1b689989419ba8aa0529b5326ee45cea7ad156e764d052b225e412',
  'hour/more/job.jpg': '77ddeff65585e850190ab80ed2a2ef0c1752dab42940f9fb416d5da0c4b42acc',
  'hour/more/long.jpg': '4c94df05facc4010646aeaa143a88e35c704ec5b2d2307479b746588d304435b',
  'hour/more/pepper.jpg': '266deb9e15dd66e560373c71b2583b61c7e9c680623e4043a82b09d3518527b8',
  'hour/more/sid.jpg': '532260da57e6c868f94b56954c6c2dec29f4fa895659c16ce05bdd6452e352da',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef',
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac',
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': '1cda6cd8a423c1bb247dcd3492d0e7513484cf41b8f9d7170fab0bb3d4cc04a0'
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
say(c(o => { delete o['hour/game/ed.js']; }) === 1, 'control: a missing file is caught');
say(c(o => { o['hour/extra.js'] = Buffer.from('x'); }) === 1, 'control: a file too many is caught');
console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
