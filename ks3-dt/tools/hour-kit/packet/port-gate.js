/* J1 L10 The Packet Journey: PORT gate (SPEC section 9 test 1). The lesson files served to pupils, sub-folders included,
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/packet/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'packet');
const WANT = {
  'hour.html': '9bc44dc5ff76e914140113201c951ea853609cd8d1a1676c2a380bc960c1740c',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': '67c22dd14be2832ec29a48283e334721083a41aaffe8a6e3fbf91d9b3b3eaf4b',
  'hour/game.html': '2c96c18dbe02b424d1f9136bef6d1ceb86abdb51de5831a480ce733cacfdd350',
  'hour/game/boot.js': 'be99c67659e8be3806e33434b189902abfd04681681fcf5936535d12ecf637cd',
  'hour/game/goose.js': '8229bc36d75b4636facee29e525e238609170ce41256486f4d0cf55cd4cd50cc',
  'hour/game/levels.js': '5b448daa009b8db2d22ba3c24386fecaf0cc97d946e472bfbe0b56825f7ddf5d',
  'hour/game/live.js': '971f891c6b455d88e9056b42d46e77e63bf261ce17169a21afe691019fc5fc77',
  'hour/game/map.js': '1ff446c6c4d1019a96707165cc92d4f97097ff1d3896b6b95f4bed220601c790',
  'hour/game/own1.js': 'c555e9c009321480ebd45b821fedf28b479043c09f5df7937bfe2aae2e5ce915',   /* changed on the platform, 27 Dec: the help label no longer covers the count, and the number Barry needs always comes (the design's file was fd22a5770cdcebfa09a4315c8038b16e6ede6107c6e020991dd4a2f000b9b496) */
  'hour/game/own2.js': 'fe21d4b3b0ca266f031b6439d577fbb5a149a31314d433237de5fb4f9eb4b60b',   /* changed on the platform, 26 Dec: a count of one now reads "1 second", "1 point", "1 photo" (the design's file was ce45466aa35f07538a80d7f624ed3ac984077d71e6e15e09cb531614c22dc71b) */
  'hour/game/own3.js': '309acdfcf9a3c0ad3252f85cba340ebb6fb8163e47c518d6cb0b8679b0dc010b',   /* changed on the platform, 27 Dec: the roof no longer sits behind the words (the design's file was 78717ab13edaa5c8994fcdeab9960c9369bb7fd6bc16bf047d6079d4047b52f3) */
  'hour/game/own4.js': 'f44af53b6e9f77627ab548bba6b42032b88f776fbe6814f536eab76a015f9388',   /* changed on the platform: a pupil who scored nothing was told well done; now the game says time is up (the design's file was 077cd2af3970b1399539bd4c6efbf0c3343d76ed867ad8a740a4d9f2c4aac80d) */   /* and 26 Dec: a count of one now reads "1 second", "1 point", "1 photo" */
  'hour/game/own5.js': '87fed8fa1a4f5b122f4213420da625713a64d9d89a1de5545a189471bb301749',   /* changed on the platform: the help label no longer covers Nan's request, and a pupil who scored nothing was told well done; now the game says time is up (the design's file was 7a9e8adef9457ae9daf68adc2092f779b96f93f226248c48843a77593412da87) */
  'hour/game/own6.js': 'f87c4ad363e057bcaddc03af5c00190a010f01a7611ead2057339990f4c92c91',   /* changed on the platform: two result lines were not true at a score of 0 (the design's file was 8d1de8acdf9164644ceb4c45ca6a32a285edfb2ff689742817cbd42ec13a37a0) */   /* and 26 Dec: a count of one now reads "1 second", "1 point", "1 photo" */
  /* play.js: one change made in the build, 26 Dec: opening Stuck? Show me no longer drops the thing she has picked for a cable
     (the design's file was 0a1f10c6c73e4da6af5adfa5ee9f9ac1b91867f09c1cf86895f62fae6da606ac) */
  'hour/game/play.js': 'f9d0ca56c9a92090dba21ab3f18d6ed0828ba85b7abe5fe52097a3a7f928d80b',   /* 28 Dec 2026: the help pointer stays inside the picture when the thing it follows leaves it (ring-gate.js); 27 Dec (before: 6090fc4d…): each extra can be left from its first card, a best score is saved the moment a go ends, and the picture refits when the frame changes size */   /* changed on the platform, 26 Dec: a count of one now reads "1 second", "1 point", "1 photo" (the design's file was 96f137ade9a5905b18f39669d6bf6f61c420eae8d6bb133998266d5073fb95e4) */   /* and 27 Dec: it tells the room when Nan is home too early */
  'hour/game/room.js': 'deca50c687917bbfe3afb3c508f918f56fc4fef75b709ab03fab7c5143f73f34',   /* changed on the platform, 27 Dec: a pupil who lost because Nan got home first still saw "My best birthday ever!" and confetti; now Nan says "My party is not ready!" (the design's file was d65387b00a5e5002cced23dea595ec7160c79de68af496529c8e6f6ed5f29f66) */
  'hour/game/rules.js': 'a0d8e89ac44c287cfb8e3dbe0d2c3acabc3541b395d1b984e313e4a094b02bd4',
  'hour/game/signs.js': '66cb7dac0ee275af84a1a9e416cacf3774aeee48b81fbc344f4c29e299a0ef35',
  'hour/game/signsview.js': 'aead9ea014787c147672b10cebc98ed388750fb6f765ebdc6e9ccaf3338d2a9d',   /* changed on the platform, 27 Dec: the help label no longer covers Nan's crosses, and a count of one now reads "1 second", "1 point", "1 photo" (the design's file was 999a23465f94f28f0be840d5526f9775db5a66ca95a4ba0961173de73078472f) */
  'hour/game/wires.js': '9c1bfe84df90175cb1bdc2fc4b63f2de21d0c9f0fb805c30aeb30968332b071d',
  'hour/game/wiresview.js': '5ba4e2ddc9c8a3999287bc9c1968b4004604700e2af85be74a4bdc570b0337b8',
  'hour/host.js': '9b883768b23db5ea0fd6119a531cde0fa363b1eb82d2bfef8862a4800eef3d60',
  'hour/lesson.css': '572b81baeb04a6d1367b381a9dfbe4dc6fe19cd5da8d78ccf01d055c743963ff',   /* 27 Dec (before: b12f4cee…): the help panel, the marked end answers and the small headings were dark on dark, and Next question was off the page at 1366x379 */   /* changed on the platform: on a page about 600 to 760 high the More to try pictures were thin strips; now the picture sits beside the words there (the design's file was ce170ff6b4f818c56991aa4802e48cda3454d0ac6db91cff26dad2789b5bed76) */
  /* lesson.js: one change made in the build, 26 Dec: no Welcome back the first time she comes to Send it from the warm-up
     (the design's file was 6459435ef90d0eeecc224b204afc9d54e77691b727136043207f326f6eedc685) */
  'hour/lesson.js': 'd9c3e0997fd4eb12f9074637b13fbdf5c29e0fb20a8406ee9eef375cc4c14543',   /* 27 Dec (before: 1d4f2432…): a best score is saved the moment a go ends, and leaving an extra unplayed is not a score of 0 */
  'hour/more/door.jpg': 'a3d15bc9a4cd7036eb576451de0b061108ff5850f66d64dc05d9c6c51ed8887c',
  'hour/more/draw.jpg': '66c84712504294d06b939c662be448aeab9e49e5ee563844a676f742953a032b',
  'hour/more/goose.jpg': '4fda4f5a3bad0a1fa354b24396a625e61593ed469e5f8e21187e6bbf7f83d649',
  'hour/more/photo.jpg': 'ebbc5b49cec3d53acfda76a2e9b7d1dba85a334d2c43bb62dbc099b05bc0bc06',
  'hour/more/puffin.jpg': '9de95946ff035e8932b9d0bc9cb1245665bd8b0d4edaab84261755f5ca455fdb',
  'hour/more/rope.jpg': '748baa42e0aa86c4391d5217ff9482d855b98d371a578eb743d69264a3b9dea7',
  'hour/more/ship.jpg': 'd8b7742366b9399bc462ecdcbdae37e693d00520e234cd5d62388b04c26967c5',
  'hour/more/swing.jpg': '89dfca6d57871c6d942496b2ddf69d92608ac939875ecf9eabec98135aeee46d',
  'hour/more/tangle.jpg': '6de6f8e26ea32f6c9e55a1c31e9ec3aa00a7ebeec3655fbe5f1840f84839e98e',
  'hour/more/up.jpg': '7cbfe434a631e4f25a443615d6234b1bf898876d884bd355d1c961200ac2b463',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'a88103c0705baba0c51bb3b58fdf6c5a89621c6cf7101cc7e20e9ff83c01cbc5'   /* 27 Dec (before: 2b033aeb…): "1 minutes of the lesson left" now reads "Minutes of the lesson left: 1" */
};
const sha = b => crypto.createHash('sha256').update(b).digest('hex'), N = Object.keys(WANT).length;
const walk = d => fs.readdirSync(path.join(A, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const judge = read => Object.keys(WANT).filter(f => { const b = read(f); return !b || sha(b) !== WANT[f]; });
const get = f => { const p = path.join(A, f); return fs.existsSync(p) ? fs.readFileSync(p) : null; };
const bad = judge(get), extra = walk('').filter(f => !WANT[f]);
const ctl = judge(f => { const b = get(f); if (b && f === 'hour/game/play.js') { const c = Buffer.from(b); c[100] ^= 1; return c; } return b; }).includes('hour/game/play.js') && !bad.includes('hour/game/play.js');
console.log((bad.length || extra.length ? 'FAIL' : 'PASS') + ' P1 ' + N + ' ported files match SPEC section 12' + (bad.length ? ' | differ: ' + bad.join(', ') : '') + (extra.length ? ' | unlisted: ' + extra.join(', ') : ''));
console.log((ctl ? 'PASS' : 'FAIL') + ' P1 control (game/play.js with one byte changed) is caught');
process.exit(bad.length || extra.length || !ctl ? 1 : 0);
