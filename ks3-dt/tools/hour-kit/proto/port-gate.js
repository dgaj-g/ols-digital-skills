/* J3 L11 Prototype Sprint: PORT gate (SPEC section 9 test 1). The lesson files served to pupils, sub-folders included,
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/proto/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'proto');
const WANT = {
  'hour.html': 'f00d92d839138830588243bb19a1096a8d13cc21e73101613890b83e5b95f3ae',
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': 'd542b15a8f7a6345bb5530c4cdaba129cd5ee7a4d1e788232da3b9a8a6a4c330',
  'hour/game.html': 'b44078d2cfa0896f555f10a95ffed839c1c8db7ff098122fd17f257621aa3870',
  'hour/game/belief.js': 'b33af7e8b65bb4c7c101bd6bc8a783f749a79670215f2ac3208e36a261bd469e',
  'hour/game/box.js': '06135e2cafd3136d2c6c35eec354e3fce5c134a98f4f8969ac218acda3b7ebe3',
  'hour/game/boxes.js': '1b708dbaef1ecd64141bc0abd4709a28c3715703f9a6cc3c125873128db3415b',
  'hour/game/boxesview.js': '9655199ae5d480a8869adcff2c8a7fa0b9bcf29bd8723a8763f4b0bb7c8abfe7',
  'hour/game/chase.js': 'cec78397faca1496bd171333bad9ed80bdf869383b8c50b0677100333db394db',
  'hour/game/chaseview.js': '96bcc6ee4d70b38ac17cede16a4c00d04a43b338db51ecbb2f45eb02fce9239a',
  'hour/game/club.js': '626e1cfc525851b4e804062d4074143f99101ca3b7a61a29f444779b76e8504b',
  'hour/game/cutlive.js': '0f4a96be8b1f9c383ce559e98427f95f050dfa3488af009726f1ccfa53a5f3b4',
  'hour/game/duel.js': '480fd3cd4779f17f460ad8a64b097dc73d69c000307b724f1b28d7d7570e0fc6',
  'hour/game/duelview.js': '1cd5a7de3bd3e11121958340da93f634f734901138f8fd539b4c269b6e3e66f9',
  'hour/game/extras.js': '56b983ff5845e39b6d7c4248410f4bde81398367f3dbff632f2ad281bed86c49',
  'hour/game/flick.js': '3aaa5d8e58eba6a5b131cb4dcffe9dd1c7d25dca3f20b3dbeea78a77648f62e7',
  'hour/game/flickview.js': '086925e78986648477731bd05cad78aad07cb6fad8e21756a527314b11c6f060',
  'hour/game/glimpse.js': 'fdec2d394d18c33a2f03fdc320ec5bb5be11e08f78029d455a36774b543e9f27',
  'hour/game/glimpseview.js': 'b577926c200d13a974cccf507af282ac035ea11792526b5dc8ede97711eec81f',
  'hour/game/hall.js': '4da9705ef2e9e5f61e2eafd530f6a14b9b1aac67eb5f5c49e01ed2df19698052',
  'hour/game/hallview.js': '90df2b1570fbafe0a36c1164c10a20e07597f58c84cfee2f0f695ecfb532517d',
  'hour/game/hide.js': '16089243a4da81c6596d18183d9a3082e46af3d6bb91b8a0097ba908435bb42e',
  'hour/game/hunt.js': '98688c083d429d1db7551332c2545a38dc94a43bcf8dbaa61796405051fe3ee5',
  'hour/game/knight.js': '2e74ac6a3a5ab4c01c91b2e4593dd5e94a589e9bcaa2facc891a575a735ad893',
  'hour/game/knightview.js': '737b854cce3f327d3092a4970496fe102ad24ba2bc011269604642f538e5804f',
  'hour/game/lid.js': 'f72e2daa5b157ef6f458b90d04eb63d7da12f413c6a1bcad4f98dbe817165dd8',
  'hour/game/lidview.js': '2bb6288cb3f58b07e1a7d59b4c8f7cacbcb3a344752aa39a6d6a1153c16233eb',
  'hour/game/new3.js': '1fd0f0ff707d741455b38cd97dddfd1bf02ae6814bd71e530d6f9830797a3fb1',
  'hour/game/own.js': '985a211a8740d79b3b26e696e7395c54e35a5d68f8c26d74b4f11a07bf8ba9fd',
  'hour/game/paper.js': 'e9c1de5ba54611fbf59f137afa3eca951930d72bda3402386cc288b9a0d42b74',
  'hour/game/plates.js': '70b0dfcdc9d215d6ef66afa4cf724fb03b8d1dd24e6fb4b0d7c7546a71e8b0b7',
  'hour/game/platesview.js': '3510fc5df578b336487e4e4ea016c19b7b58a9c46709aab344ab3e4423a8b2bb',
  'hour/game/play.js': 'a6961ec656a99848da8c784c9393da9b79209e1a2072776bfa4c805ff23b747d',
  'hour/game/posters.js': 'bac8a9a1d60f1da316538dee5674401d4a08e5d7c1ab619231c3749657440386',
  'hour/game/shell.js': 'e0d49316913f8e312b93ed1c626b9fc359430cab821e5a6b2b340b45fb3e4cde',
  'hour/game/stage.js': 'a8133156e03be1265fb8d01b6633c2269ea5cb33683ba1399a02f5456ff6b959',
  'hour/game/tin.js': 'b7eea563ca975c92371727f44cba5e21de893e66c1ce7aa184f1741829632da1',
  'hour/game/tinview.js': '8f91b067674d60f2bd54ae453aa7edfefe82d24e439fed0e7a3a9c59c1e32aa4',
  'hour/game/tower.js': '36c92f9583c2190c298e665a9e3ab488fd16b3dabc69a39cbdbbee93f8660ae9',
  'hour/game/towerview.js': '34232d0a9d118a58a5cc85b3378a713b086aa11840c893d8b1e65879437f2674',
  'hour/game/view.js': '27a28d8aeb43bc94da03069d667cb0ef2f964d27307583d2ffa1463cdbecba79',
  'hour/game/view2.js': '6da8851d82477d50efd4929d7894d9c9f9bbf742ff25fb00416bf701df2e7c5e',
  'hour/game/view3.js': '513ebc6a3c67624fa6f8de36ae9ee0d19e7a99662b360527d43d9ab3412b06a5',
  'hour/game/warmer.js': '4f2b0b4b2cbfb483f1ac1e3284560aa1f086cc1aa61315a5acf33d9b5e1e2486',
  'hour/game/warmerview.js': '4cd9611a5ac70f8cd6cff3cea9e3980ee6e89b64ac02cb65acaa1aeac7aa9ecd',
  'hour/host.js': '9b883768b23db5ea0fd6119a531cde0fa363b1eb82d2bfef8862a4800eef3d60',
  'hour/lesson.css': 'a3eb7a57e734ee98b98cdfb25aa406a358c871e380ccae1064afe75a65273c51',
  'hour/lesson.js': '435360b4a1fc732fedda26b2c8626ee9fe063913ff88ce0e4c85e0e1e346fdd0',
  'hour/more/bell.jpg': 'a00887fe1a22290a976f44ec4b0ffbcdec1e310d43b2a680c5b42b6adba37ad3',
  'hour/more/bus.jpg': 'fea3c1af4025760cf23bb52404b75d637ed88529596997c4afe55094db3682fa',
  'hour/more/corridor.jpg': '278fc467b68a4dbb580d16abc8329b5283a1fb99286ef753259994082c03dbd8',
  'hour/more/cutting.jpg': '3da16e2b8f3c35e3246540a137d9a441a638642c6ab4c13775bf0ca771c56951',
  'hour/more/flat.jpg': '419aa36ac5dd601e818f97f8ac74dd7f60147f4d54ccb4d9d16f34c0a9049431',
  'hour/more/flick.jpg': '73f581cf617b8a276a5071b3113b3a261905d614eb3d55b8ddb8f6fd0b65f71d',
  'hour/more/hide.jpg': '38589befcdbefe83d9cffa09a84a212a6e8d7f76d7b8bee60f5d2410fd70c2ec',
  'hour/more/knight.jpg': '0fa8b1dcffde736e4ff0c7c13c4bb62c005c454861e744972d87b7cd601e74a7',
  'hour/more/lid.jpg': 'f5aabcc665715a79ff5f4a9067f2ef80a066f476cf6239196f5e2ab2e6542db8',
  'hour/more/plates.jpg': 'adc8a09d77be7d215e4913929a78b40c6b3a6270d3a6ea2798114595b130edd3',
  'hour/more/tin.jpg': '40ac30f34b1624b987afd862396ed0590be6cdbf63fb9788e4877bf057100a98',
  'hour/shell.css': '6363627505db09fcf6c9e7017d13576e5b0e2a35e7f818fdea6a850e1233f6c0',
  'hour/shell.js': '29e8d83c8a7c3080996d79c645ec7a9f8c47aed6e84b788f139ac5007d8af4b9',
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'ff1937b4b9949b94df8a5d00aa627297605050b865336e8c056386b6a4d32fe4'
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
