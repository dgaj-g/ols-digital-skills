/* J3 L12 Animation: PORT gate. The lesson files served to pupils, sub-folders included, match the design's SHA-256 list.
   Controls: one byte changed, one file missing and one file too many must each fail.
   Run: node ks3-dt/tools/hour-kit/gulp/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'gulp');
const WANT = {
  'hour.html': 'f51d24493dde0eaa323ed04345408b0b7e29eb44ee9a9b077f1e00000210f88e',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': 'fa2fb0992c375c716e1945b2cc47fd1b563bbfa3d801ace9d963664a0553e391',
  'hour/game.html': 'e5699157204250fd28a9226d5abea63421e3aeee98865a1ed673ad4bbf0f5fe7',
  'hour/game/bomb.js': 'de9a64d273c4cd2a32dc3c8dcb0c52afa59330da27e4fe252880ddde91136295',
  'hour/game/boot.js': 'abcfe929a1fc3ff23b65bd5251d31e28e3affa4887c8d9dabebc71dba7f8060d',
  'hour/game/busy.js': 'f7214184529e349262c149c7c0e60fddbaefeaca9f56f6ebd06249bfac7ca9e1',
  'hour/game/cake.js': '6470458d628eb161e43fa479fdfa987d777aea1eb5873eab776f6ae0cf15df85',
  'hour/game/clay.js': 'd7cb864f724aadfa854c552b51c262b5a472c10ae065a9618b5618a8167d3a46',
  'hour/game/common.js': '08979ce6ebe7aacfa35f4503c1e5e1638fccf7d1aa164951eb16f49694d7a8c2',
  'hour/game/extras.js': '7e99339997b923d3c56f88fe1cc94d84370ff837144884d45bddb7efaf39fe30',
  'hour/game/film.js': '7c7c2adc1b218550809d8f1f8998cbf33db448d94ce756f9785607e781c29b5e',
  'hour/game/flat.js': '6fb84814c713929fbd40bf5f521a3968cf6d5467d8204e6e4932df76d934f390',
  'hour/game/fool.js': '4b66cb846e59b6f9c25761fa202be9a92a8cc0f958457d7b8b642fbef9adb5a1',
  'hour/game/inside.js': 'def5df9cfe61ec29aab34725cc001b8be642ca4a0b8a3080a858ad3019191a59',
  'hour/game/laugh.js': '5cbd1591dcd432b832159217e2576b547d3fa5e8cb04c4ad2e7c0dfc51ee6f80',
  'hour/game/launch.js': '76c767a5089aecd3fe0f6b1ec98714b38b465631d11e2df1cb336523e0b74009',
  'hour/game/leap.js': 'b5333a5a5a7fe85eac50c4791b898db5fc01fc23d4acf984a8db600b65431b43',
  'hour/game/play.js': '6b59c39e6ea1be26686efce0220d9d3339992204d8989918750e55701bb5bc0d',
  'hour/game/scene.js': '744167f35dfc35a3891b26f57b9c2c389addd648f7d205ef679a30907a2270af',
  'hour/game/scenes.js': '9e16f46325a06f0d311af962b508a2e60f665feb6256ac66a0989351c2b943c4',
  'hour/game/scream.js': 'fa86e900fdf29765f98287208af3d271f7ddaf86c7abbd0a67f08cbf89de784f',
  'hour/game/snatch.js': '48c0b037de9b3097d79b3832ef7c0097389d7b8577fd05663eb78357057a853b',
  'hour/game/stick.js': '600a32e3dfd8ef5272091c5d15ab299723c20a00899d9912a2962ca5d5e2c5df',
  'hour/game/sticky.js': '2fb0d31ecb4c05011f7e8d70fdce40f18c514852aa0bbf7bd46bd13fbc35fa7a',
  'hour/game/strip.js': 'ec74bf70344388bdbabae480c591a65097e50cca0ba060295a560d5b40aa68d2',
  'hour/game/three.min.js': '8a5f7249903b54d30f79f708699d2fed2d6a1d0741a4cd41377d1f01bb5a2271',
  'hour/game/throw.js': 'b62ccce09664052162fbe43370ef75f23cd4a7bc13acea77c5b4b538018ce08a',
  'hour/host.js': '32b37dbb3cc0d4153bf462ffe0cf3a85769b455d51cbec6987e17834de59e8a1',
  'hour/lesson.css': '3b1c18f7e9eb9ce5d3b3caa5983db07088f0b7bbb47ace47a51f41e24ab79790',
  'hour/lesson.js': '1188fe46d744113c34a639e2ba4f54b41979880fd115f8917a7a3e9ac856bce7',
  'hour/more/cake.jpg': '2d3bb9bb2c13574e457f535bd1adbb6fbb85df5743ca533327d2f2acf669ecb3',
  'hour/more/climb.jpg': 'd6e8e4c30f00106431996f166860671aece843840e491588aae88f4c26155dcf',
  'hour/more/free.jpg': '74bc56cdad0471f194435520e3712bf26bcd6cab60a3fc1c11130f93fbd4edd7',
  'hour/more/run.jpg': '44b1c1443455fc31da60f39af167d06cffa648aae0ba83147c88f365f3e5bd73',
  'hour/more/sticky.jpg': '0b3bdd77c845ac9706e69a96d03b82b7b1fd5dd28c2a002c5d3e5d7fbc005685',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef',
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac',
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'a9283985d02907cc4446e3a9327cad7aa5728bb19cfae90624aeb597e02eed56'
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
say(c(o => { delete o['hour/game/film.js']; }) === 1, 'control: a missing file is caught');
say(c(o => { o['hour/extra.js'] = Buffer.from('x'); }) === 1, 'control: a file too many is caught');
console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
