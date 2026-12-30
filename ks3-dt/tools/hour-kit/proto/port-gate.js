/* J3 L11 Prototype Sprint: PORT gate (SPEC section 9 test 1). The lesson files served to pupils, sub-folders included,
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/proto/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'proto');
const WANT = {
  'hour.html': 'ebae673a4a494edc0283ea1d6350f848458fd38d5e8c3a227d1c08dd390c3cb7', /* 27 Dec 2026: the page loads itself again if one of its files was lost on the way; design had f00d92d8 */
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': 'd02c42e0b7a0df874524193513e3a995f80ece5d726069c0b00199e7f3351bb3', /* 27 Dec 2026: a score of 0 earns no star; design had d542b15a */
  'hour/game.html': '3d308532cec72793f814f0c5a291c08d9472e47380f1181fbfddb88b6c795922', /* 27 Dec 2026: a title for the game page, and it loads itself again if one of its files was lost; design had b44078d2 */
  'hour/game/belief.js': 'b33af7e8b65bb4c7c101bd6bc8a783f749a79670215f2ac3208e36a261bd469e',
  'hour/game/box.js': '06135e2cafd3136d2c6c35eec354e3fce5c134a98f4f8969ac218acda3b7ebe3',
  'hour/game/boxes.js': '1b708dbaef1ecd64141bc0abd4709a28c3715703f9a6cc3c125873128db3415b',
  'hour/game/boxesview.js': '9655199ae5d480a8869adcff2c8a7fa0b9bcf29bd8723a8763f4b0bb7c8abfe7',
  'hour/game/chase.js': 'cec78397faca1496bd171333bad9ed80bdf869383b8c50b0677100333db394db',
  'hour/game/chaseview.js': '96bcc6ee4d70b38ac17cede16a4c00d04a43b338db51ecbb2f45eb02fce9239a',
  'hour/game/club.js': 'feb9aa294f075eacb4d3dfe5e1367502ad37f046cd332f0fb9d69debe3d8ff0f', /* 27 Dec 2026: 1 time is not "1 times"; design had 626e1cfc */
  'hour/game/cutlive.js': '0f4a96be8b1f9c383ce559e98427f95f050dfa3488af009726f1ccfa53a5f3b4',
  'hour/game/duel.js': '480fd3cd4779f17f460ad8a64b097dc73d69c000307b724f1b28d7d7570e0fc6',
  'hour/game/duelview.js': 'a7963543f67e64ea0af117448dee10d20737842babe3993473ac906a4a84ed3b', /* 27 Dec 2026: 1 person is not "1 people"; design had 1cd5a7de */
  'hour/game/extras.js': '921c773b4e2ad58f417bbb99a79d201035e67dab7e036cfec0ebe1a7285d0d20', /* 27 Dec 2026: a best score is saved the moment a go ends; leaving from the first card is not a score of 0; a lost corridor is not a score; design had 56b983ff */
  'hour/game/flick.js': '3aaa5d8e58eba6a5b131cb4dcffe9dd1c7d25dca3f20b3dbeea78a77648f62e7',
  'hour/game/flickview.js': '086925e78986648477731bd05cad78aad07cb6fad8e21756a527314b11c6f060',
  'hour/game/glimpse.js': 'fdec2d394d18c33a2f03fdc320ec5bb5be11e08f78029d455a36774b543e9f27',
  'hour/game/glimpseview.js': 'b577926c200d13a974cccf507af282ac035ea11792526b5dc8ede97711eec81f',
  'hour/game/hall.js': '4da9705ef2e9e5f61e2eafd530f6a14b9b1aac67eb5f5c49e01ed2df19698052',
  'hour/game/hallview.js': '69f08bbb340ae5ff4bb4393dbf0d5bb8e7b96f46346840d10367641721a025e4', /* 27 Dec 2026: the person who runs after them is never one of the people who left; design had 90df2b15 */
  'hour/game/hide.js': '16089243a4da81c6596d18183d9a3082e46af3d6bb91b8a0097ba908435bb42e',
  'hour/game/hunt.js': '98688c083d429d1db7551332c2545a38dc94a43bcf8dbaa61796405051fe3ee5',
  'hour/game/knight.js': '2e74ac6a3a5ab4c01c91b2e4593dd5e94a589e9bcaa2facc891a575a735ad893',
  'hour/game/knightview.js': '737b854cce3f327d3092a4970496fe102ad24ba2bc011269604642f538e5804f',
  'hour/game/lid.js': 'f72e2daa5b157ef6f458b90d04eb63d7da12f413c6a1bcad4f98dbe817165dd8',
  'hour/game/lidview.js': 'dd7cce51d5f92726d5e11848b1112874eaca0a257d2cc05b543b765e884aba70', /* 27 Dec 2026: a way back to More to try, the best score is kept, 1 person is not "1 people", and the help after the lid says what each button does; 1 second is not "1 seconds"; design had 2bb6288c */
  'hour/game/new3.js': 'daf1897422a072b95c45ea263ced35931886fe4dfefe281854f166a31dca201d', /* 28 Dec 2026: the help on "I am going again" gives the way she really lost; 27 Dec 2026: a way back to More to try; the person who runs after them is never one of the people who left; design had 1fd0f0ff */
  'hour/game/own.js': '6365dde6f509dedc160cdcde317f826e4536c332217979a50c237463a77c8b48', /* 27 Dec 2026: the help on an extra said to keep playing after the go had ended; design had 985a211a */
  'hour/game/paper.js': 'e9c1de5ba54611fbf59f137afa3eca951930d72bda3402386cc288b9a0d42b74',
  'hour/game/plates.js': '70b0dfcdc9d215d6ef66afa4cf724fb03b8d1dd24e6fb4b0d7c7546a71e8b0b7',
  'hour/game/platesview.js': '4eaf31b5e4eadc6296d5d0e8fa7dbcae3fc70594686022ec87452a3fc1499530', /* 27 Dec 2026: 1 person is not "1 people"; design had 3510fc5d */
  'hour/game/play.js': '7ddbd2380f3d05defa37042770b2360dc825f1b777d2403cc204bdd2f176374a', /* 27 Dec 2026: the game fits its frame again when the size changes; it does not start when one of its files was lost; the person who runs after them is never one of the people who left; 1 member has, not "1 members have"; design had a6961ec6 */
  'hour/game/posters.js': 'bac8a9a1d60f1da316538dee5674401d4a08e5d7c1ab619231c3749657440386',
  'hour/game/shell.js': '16e89a09095c56620cf8447791fd4487452ca79dd054c18cce98300412af2053', /* 28 Dec 2026: the help pointer stays inside the picture when the thing it follows leaves it (ring-gate.js); 28 Dec 2026: the help on "Try again" said she starts close to where she lost, but that half starts again; 27 Dec 2026: the game fits its frame again when the size changes, and two help lines say what the button does, and the help words never cover the job line or a button however crowded the picture is; design had e0d49316 */
  'hour/game/stage.js': 'a8133156e03be1265fb8d01b6633c2269ea5cb33683ba1399a02f5456ff6b959',
  'hour/game/tin.js': 'b7eea563ca975c92371727f44cba5e21de893e66c1ce7aa184f1741829632da1',
  'hour/game/tinview.js': 'ad31fdd603073a6e6bfc5d50b54b73586f551f510504346ab0a6ac0d18a27e56', /* 27 Dec 2026: how many biscuits the other boxes have taken home is on white paper, not straight on the chessboard floor; 1 second is not "1 seconds"; design had 8f91b067 */
  'hour/game/tower.js': '36c92f9583c2190c298e665a9e3ab488fd16b3dabc69a39cbdbbee93f8660ae9',
  'hour/game/towerview.js': '11f345ea96436240ed777f4e4a9da92a0932b3634ca171db76950a61fffae9b2', /* 28 Dec 2026: the help on "Try that again" gives the way she really lost; 27 Dec 2026: 1 second is not "1 seconds"; design had 34232d0a */
  'hour/game/view.js': '27a28d8aeb43bc94da03069d667cb0ef2f964d27307583d2ffa1463cdbecba79',
  'hour/game/view2.js': '08ddccb4e51fb199010428c818adc12151bb30711950d975e7cb364c5a940611', /* 27 Dec 2026: what a tall member says on the way out is no longer hidden behind the score board; design had 6da8851d */
  'hour/game/view3.js': '513ebc6a3c67624fa6f8de36ae9ee0d19e7a99662b360527d43d9ab3412b06a5',
  'hour/game/warmer.js': '4f2b0b4b2cbfb483f1ac1e3284560aa1f086cc1aa61315a5acf33d9b5e1e2486',
  'hour/game/warmerview.js': '4cd9611a5ac70f8cd6cff3cea9e3980ee6e89b64ac02cb65acaa1aeac7aa9ecd',
  'hour/host.js': '32b37dbb3cc0d4153bf462ffe0cf3a85769b455d51cbec6987e17834de59e8a1',
  'hour/lesson.css': '1fa29b2d6814093aae6c131e043312bf51a71636f36d243aa21b95944164b9a6', /* 27 Dec 2026: words outside the games readable on what is behind them; every button in view at 13 sizes; design had a3eb7a57 */
  'hour/lesson.js': 'f21aa2173924118c9445dd667615f573912204497a40090fc90aed65d46ed052', /* 27 Dec 2026: best scores saved as they happen; stories from Lesson 10; the last minute is not "1 minutes"; design had 435360b4 */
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
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': 'b12cb0e87184edb66142c5e6a5e242dde94e66105c38b3665398441df585e734' /* 27 Dec 2026: the line about the minutes left also reads right for 1; design had ff1937b4 */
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
