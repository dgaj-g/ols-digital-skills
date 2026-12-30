/* J2 L10 Outbreak: PORT gate (SPEC section 9 test 1). The lesson files served to pupils, sub-folders included,
   match the design window's SHA-256 list (SPEC section 12). Control: one byte changed must fail.
   Run: node ks3-dt/tools/hour-kit/outbreak/port-gate.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'outbreak');
const WANT = {
  'hour.html': '23aae166eec0992af34685d081df92169c8d29cb4e46809a54e8794e30094d60', /* 27 Dec 2026: a lost file loads the page again; design had 7831ea38 */
  'hour/Nunito.ttf': 'bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207',
  'hour/engine.js': '179607cbd0ce979420668506478c6f4ad6209873f6920e9878e1180d08d7e7d2',   // changed on the platform, 27 Dec 2026: a best score of 0 showed a star (the design's file was a640650db20a08e2b9c73e0c20136c2a4d99eedc1b34a44d6e7a757b449eac61)
  'hour/game.html': '051e3a0cc4f4dd4769ae5d1c2534f690d67250e65bcc0ce41d89549ecac2b471', /* 27 Dec 2026: a lost file loads the page again; design had dbe135fe */
  'hour/game/boot.js': 'ea20855f7396c7e0b99166f4d8df115e296ad9db5d443a62fef017cbc9350bef', /* 27 Dec 2026: a lost file loads the page again; design had a5f6c31b */
  'hour/game/gig.js': '89a23c9f02294bc6e6489252fb4103e2aeafb4600d91c86cc537561855eb23da',
  'hour/game/gigview.js': '7ec03b93526194156602a9ee76f9c88ef970e723a1e95a52daa90c1753311ca9', /* 30 Dec 2026 (before: 8d86976f): clearer words for a newcomer */
  'hour/game/night.js': 'e8babc361694c0ed2a07271c22e8bc84663cad0d01a4b8bc2f38ad60d78e5fcc',
  'hour/game/nightview.js': '96845f5db64c65b7140fa9bfcb11762e46123c8838bd5ff29f6d55729e7a8c29', /* 30 Dec 2026 (before: b4f1b411): clearer words for a newcomer */   // changed on the platform, 27 Dec 2026: the count of words and copies under the job line lagged behind the shelf; and in the last fight the help label covered the words to type; a win after a loss said "last night", as if nothing had been lost; and the help said "Nothing is coming" while the job line said something was (the design's file was 04def946a1b90ef730c158b7aa6c598f7f3c5ed421f265b654f54353981cbea0)
  'hour/game/own1.js': 'd1e6c06767d08124854da493a38db42544ff3ea6695f4aecaa456ed92e1e1318',   /* changed on the platform, 27 Dec 2026: a score of 1 said "1 metres" or "1 points" (the design's file was 351e70e3f20ee761c1c86a8be4663f8dab7b8054f5c5558fbed25d786e39b60d); and floating words were cut off at the edge, and the help label could cover the end message; and a score is sent to the lesson page the moment the go ends; and an extra can be left from its first card */
  'hour/game/own2.js': '45a7c589d20f4266a4f272cb1a7cfe98354f522c4a1d6924a51f5fc7b60257a7',   /* changed on the platform, 27 Dec 2026: a shot of 1 said "1 metres" (the design's file was bef986173260b8d7df206f3b010a71640f08b26477092a3a7be37e4796b8fd8f); and the line at five out said "until the time runs out", but the game has no clock; and after the last shot of Fly! the help still promised another */
  'hour/game/own3.js': 'c8a815d23af5078e56268753fd37253a00c00028f2e46dff8e02af0658aec744',
  'hour/game/own4.js': '25d302659e7d30ddeed48610309d8da24eb37f58b697346d169272510279bf4a', /* 30 Dec 2026 (before: 472e49a1): clearer words for a newcomer */   // changed on the platform, 27 Dec 2026: just after a rope closed, the help ring in Fence them in could sit on floor already covered (the design's file was 817d9d2aa9db9f66a8dec573c53f11c2fc5a00f4e63cfdc6daf2db68d21787a9)
  'hour/game/own5.js': '5065d84fcecec2925bb9e4557f4c7d7ddb827c316954bace8fa89f727ef92003', /* 30 Dec 2026 (before: 55c3d3c8): clearer words for a newcomer */
  'hour/game/pet.js': 'c3144ead4a2250ccabf49393cc059b05a31522968ff04c3bc8e3f279f304712b',
  'hour/game/play.js': '0d4cd6f9a63d8717297846e9ccb239fdb996c76695ba06f9c5b2315cf40f69de', /* 28 Dec 2026: the help pointer stays inside the picture when the thing it follows leaves it (ring-gate.js); 27 Dec 2026: the game checks its own size on every frame (a missed resize drew it too tall, seen live); design had 25adee44 */
  'hour/game/start.js': '5a5ad04168457f9f3d9d614de7b489df381a73cf58b19c8bab73a40b8d96933f', /* 30 Dec 2026 (before: 9f7d8370): clearer words for a newcomer */   // changed on the platform, 27 Dec 2026: the Start now shows its egg; boot.js had set the scene to the room, so the egg was never drawn (the design's file was acd7e64ad4a4f507fdbeaa81dcddfff192955ec7c7c0a036f99d3eda2c81e57e); and the last line said the hat never touched the creature after it had landed
  'hour/game/toy.js': '7fa3346e148d0d7082dd0ea1c2938302e1930d196e2ce4dd5918ce96a1db9832',
  'hour/game/tubes.js': '7c04095f357dbe26034ca0424cad073d77f89e26014046ef21d3814ab97c4eeb',
  'hour/game/tubesview.js': '74fe237caacddde8ce3000f2c8c80591a47a0f0e703bbc9c6869a42db9bdb66e', /* 30 Dec 2026 (before: aaa02d82): clearer words for a newcomer */   // changed on the platform, 27 Dec 2026: the job line went back to "Get into seven houses" once all seven were done; and a neighbour could have the same name as the creature; and the end card after a loss spoke as if the loss never happened (the design's file was 6b926e1c4a54f177f424e4199d8fbbf9786f437e4ea784184b93e710e2aea585)
  'hour/host.js': '32b37dbb3cc0d4153bf462ffe0cf3a85769b455d51cbec6987e17834de59e8a1',
  'hour/lesson.css': 'a7917c0b8e029c1c2f5f740f947a21fb30d1e8e16a59beebe760b4170d1dbb54',   // changed on the platform, 27 Dec 2026: the More to try pictures were thin strips at 600 to 760 px high, same fix as J1 L10, and narrow ones cut the creature in half (the design's file was 3651a7ff86c8d22f8913fbb59087211e8cddce857c8f31f6d15899f3af2e5c2e); and the marked answers, the help panel and the small headings were the kit's dark colours on dark words; and Next question was out of reach on a short screen, so the answers sit two by two
  'hour/lesson.js': '1a92e6b07dd908f763588ba3338cc5ae9630d65c2d4d0c16a31fd0db2aebf58d',   // changed on the platform, 27 Dec 2026: no Welcome back on night 1 straight after the warm-up, as in J1 L10 (the design's file was 68700c4fc40cdc5098b4d596944f95d7ce6045bbf75cbdab2de7d9ae64e5a3fd); and Host.best saves a score the moment the go ends; and leaving an extra before playing is not a score of 0
  'hour/more/blanket.jpg': '2bc2dbc605e72340359b5559f5c040233772c23b73d81b100c0d3529293acdb3',
  'hour/more/bump.jpg': '8f664789ebf6358a392998080586d751332da31f336d1d3aeef6cd7d4abcac59',
  'hour/more/cannon.jpg': 'beedbefe6e21464a37883bfd999aa314dc6510c71b87d9898c1413eee8f00638',
  'hour/more/climb.jpg': 'f744d4d50406edca99b2dccf3a1315e7df435e67508913cb4d7d9d80a0ed94f5',
  'hour/more/dot.jpg': '3a2000de988d02c037bacaa2962d162a8f88e4f63412a4d86482e7e984351ecf',
  'hour/more/fence.jpg': '649fe49f84fa5ecd48400adf528da307754dc85bfa32720d184d33ff42b8508d',
  'hour/more/lift.jpg': '6b345658fa5c0491a20b773ca7b0fd5b70da9187b76f1dd76f09d2ec529b6c01',
  'hour/more/pipe.jpg': 'df4548e7be232774308d2e2daa8a0a38375c8ed2006432abcba4dc4b36beb7c3',
  'hour/more/roll.jpg': '6a036616b60516863c607cd83813743e18147e8cedd4ae5510ef077c625a9c8a',
  'hour/more/roofs.jpg': 'cda674a48632ce19b491693f34a49f46a4b70af4f39984feb6326104bec7c878',
  'hour/shell.css': '6b204cc6625553ac374c356656b5e50fd1307268c2cff07c9c0b1a8553791eef', /* 28 Dec 2026 (before: 63636275): the private comment box is on the last screen */
  'hour/shell.js': 'c723cac93d733f88c25ccb2285d4db34872d5817c6b812581279b144cc8490ac', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
  'hour/sound.js': 'be840e1c544cfc007723653c81d90c4b1d450cd534cedb3848b1557386f884a9',
  'hour/strings.js': '5df3a2e3d0f8b7f1947ef9d897556e282ac8c91c11fc11e6aa2f89577342c1b5'   // changed on the platform, 27 Dec 2026: the minutes line said "1 minutes" (the design's file was 0424f30731cf98cc876fc50bb4b21853a7f7bef3bf462cb87f9071814dc4591b)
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
