/* J1 L12 Comic Strip: PORT gate. The lesson files served to pupils, sub-folders included, match the design's SHA-256 list.
   Controls: one byte changed, one file missing and one file too many must each fail.
   Run: node ks3-dt/tools/hour-kit/zadie/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'zadie');
const WANT = {
  'hour.html': '86150bb374cd41a2f047f967ed04355436662816febd3106274743ed5cbe7cae',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/credits.html': 'da1c8371f366978003099cf4001b509f7e06699b7332f022ad83e330e6d432a6',
  'hour/engine.js': 'c67120a89155887df043f154b4e6551d9b0d58ebd3a94689297463237723ebca',
  'hour/game.html': 'ad5286497c2aea6e40e2928ea843884fad6f78693853b13cd52eb15fedb28f96',
  'hour/game/a/crocodile.png': '4d76f538e52935940b4481ff1d43d2dec69df0e296f36178f4bb2733cc9bca63',
  'hour/game/a/giraffe.png': '03535cb026c1c843b0936a84cf958632d1c1c3ba2929330025c570b9c5a22553',
  'hour/game/a/goldfish.png': '644580502a2dba5b4172799a5d37b69d85df58390afdeecfb25b2f16a3cc1988',
  'hour/game/a/harp.png': '80f9538d7aee43db52e4bbc5100c1e639719e33b2ea51f7e3382fd340a4f1817',
  'hour/game/a/hippo.png': 'c1b7ad179aa3ada32604060ecad6c219c6f4f5444e5308cdec47a23f5f5ff0fb',
  'hour/game/a/moon.png': '0660528d412567f2830d5fd905f1fc46938316d25d0f92f9efd83e755b7a91b5',
  'hour/game/a/octopus.png': 'a92d42a8a6f3ddd8e701db6cfa48933d2d04ff5bee7efc85d0d6b977cdfa4c1c',
  'hour/game/a/ostrich.png': '8b4a8c45e081d73a0d63e5b761cc339c330bc2ea58bbc9a0be8ececef9a83854',
  'hour/game/a/parachute.png': '87e645236f81857e64d850f78b7d36a268b35463c6a34039c632d9a9c6e25a9e',
  'hour/game/a/pelican.png': 'effc2a7530c574e51357fb850b4e075b6c2fc7b038ee1993af4f031b22ff001b',
  'hour/game/a/pineapple.png': 'ba08a8bd7c9b48bfe2c9b252de1999a9c54a7fc1a8838ba9450d84974f639894',
  'hour/game/a/reader1.png': '2187857bc1714c5676bad3198ef8e90671c6da2b2c58e3df1185ea03bf07dcce',
  'hour/game/a/reader2.png': '165750b2b79e0cbc50be232bb27de3e1bc19703d01eda12d9d64b415437a7b9b',
  'hour/game/a/reader3.png': '158e5af6a0514bf922fe9f36b00483eb75dc32b981b32d71908fcc53479dcdcb',
  'hour/game/a/rowboat.png': '6d604c190778aa1f698bd86ed4ad92c1f4a39a81e918557511be1fbe955b83bd',
  'hour/game/a/snail.png': '2c1e1b296d5f9fddf99d509430be5469b08bb7ba41dc7e5cf2e94b9b7bcf46e4',
  'hour/game/a/sofa.png': '97c695634050d48d0a4fabe03ddb004af27939592bcc53277b5d9849f2d00af3',
  'hour/game/a/swan.png': '20a3785b33a23fdc1e287a575d02d2d82cc015bab1f529a2d87c23d05ab82e6c',
  'hour/game/a/trampoline.png': '879aa549562101809740e6777cb74c742e3bb894e3923071d7110c2571117086',
  'hour/game/a/umbrella.png': '96650f08bfa938a25e82f696802c750fc2d5b52366efc73d8e2da6c722eb1e46',
  'hour/game/a/z-arms.png': '875e01620671340d788ce42f0b583a626d926d88e87424a90dcb6f2c7e478633',
  'hour/game/a/z-cross.png': '855908f5bb9d6e0f867ebeffd1443b395d1e5d35483fb24eeae1562f7557cae3',
  'hour/game/a/z-floor.png': 'db3887fcece0a65f1b9bfa6f903dd60abb05d0997a3e887327fccf1c2c6d4722',
  'hour/game/a/z-point.png': 'f26e91ea1d8f4731b63127d111ea82ddbc5a40a7787b43e57ccd4f98ec9fb33e',
  'hour/game/a/z-sit.png': 'daf19c26c39d14d1c7905de33bd2844b73ad2461a86754d26a140556be0bd8bf',
  'hour/game/a/z-walk.png': '4ba5a2ae676ef7cb0501f954201a33159221130884cb88b380950c46b4efe394',
  'hour/game/boot.js': '2d255367a4ead8081571ea70206d0763e4379f44e0a5816926748a0e7a2a4869',
  'hour/game/clock.js': '99d05bd22c8c40df7027c7df687f7d264c5b5d4701705bb3f0a6ce3e6ad33f2b',
  'hour/game/data.js': '4c24a7a405eff3de51d173bf75e52a5850d58cf31b940310b5bf47d6b9cf7729',
  'hour/game/desk.js': '0020ce8f583caabd1c248766676f24757e2a18aa0fc40cc6e067273e370dca7f',
  'hour/game/eng.js': 'ff0a40774b1573f18cd428879c585d3fddb51efd46c7883420c0c793ccad3f39',
  'hour/game/extras.js': 'bdf9a00d88aebbecbed085d58dc2d8a466d0413037fe777de9ab8bf8e4575855',
  'hour/game/f/Bangers.woff2': 'd37507cc3862404b3f67db10e94e6e2036052a40fc16ab559c7201edf4a77da4',
  'hour/game/f/ComicNeue.woff2': '18e9d8e67a65aed631e25fd649b8a10293ac607a0c3a55a55de909da7d64386e',
  'hour/game/help.js': '0d808e104ef55122f3400ff3c7845c5aadaeb98b0e5f467609e728cc727e403b',
  'hour/game/parts2.js': 'd282d341d72cfccb0620d09465c4672b96c5747c1f8ff4ad767b0d58d478aae0',
  'hour/game/parts3.js': '3e8e7bff05f09ee44d786d18668dfe85cc70772127f14a01685976c60641717b',
  'hour/game/parts4.js': '568af408a01a6dcce536fe4ba32a6c0c1a0a8f354f6c0a69fba21dd0d580002b',
  'hour/game/scenes.js': 'a2ec45c222f102e694d2841f9061a3471ef959b4a6e370005e71b8c21286ee28',
  'hour/host.js': '32b37dbb3cc0d4153bf462ffe0cf3a85769b455d51cbec6987e17834de59e8a1',
  'hour/lesson.css': 'd01b4c11adecf03b5e4a38ed4d01c8d95ef9bff07e2b3950cfad1c2579d13e56',
  'hour/lesson.js': '1207fb0ccdbe1ed9b1ff0303e2a77771fe7080d0823f5e87a273325da3a37f12',
  'hour/more/big.jpg': '485cafe7f19844ddd962b5b99f8e6487f5a73f76e7be1ea9f6fb3fe3ed826cb2',
  'hour/more/bus.jpg': '8dbfefb6af82b200ad525b13e5b3b8e239b8b0d0d853ade024b4d73c0eefe8a5',
  'hour/more/duel.jpg': 'cd8748d2059d8f88a76161201c3685ecfa9f7bee433df3354795c627dc5fce43',
  'hour/more/guess.jpg': '305017df65da91f145e575aa321ae133b340641f2a5750a182b909ef04a85e99',
  'hour/more/kevin.jpg': '498e02d93a84e27f5adae145c2b4ebb7921a183ac5bd4a39f6fa198ec4208db9',
  'hour/more/swan.jpg': '705c9bb9baf84c27a82ad77912fe0820a677b321f19bc8cbfce47ab72ae81306',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef',
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac',
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'b6104203624177c9ad393965bcb17e7f2a8e0b0413971521abcbe74ceea27d3d'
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
