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
  'hour/game/gigview.js': 'cdd3a477a0170957ddf72cfa5843c9e5b34e2c4e8666451daf7551a3768775db', /* 31 Dec 2026 (before: 7ec03b93): reworded after a fresh read */ /* 30 Dec 2026 (before: 8d86976f): clearer words for a newcomer */
  'hour/game/night.js': 'e8babc361694c0ed2a07271c22e8bc84663cad0d01a4b8bc2f38ad60d78e5fcc',
  'hour/game/nightview.js': '4d5404fb6f862167b3572278a2f52a15ea4b54afb68a45a47c7ccf8a083a4bc5', /* 31 Dec 2026 (before: 83836f15): reworded after a fresh read */   // changed on the platform, 27 Dec 2026: the count of words and copies under the job line lagged behind the shelf; and in the last fight the help label covered the words to type; a win after a loss said "last night", as if nothing had been lost; and the help said "Nothing is coming" while the job line said something was (the design's file was 04def946a1b90ef730c158b7aa6c598f7f3c5ed421f265b654f54353981cbea0)
  'hour/game/own1.js': '540880765acac10b0f3d6a7255f6e525ad25b107ae1f11b5a217268786611e6f', /* 30 Dec 2026 (before: d1e6c067): clearer words for a newcomer */
  'hour/game/own2.js': '2e4517c574513923014512045dade73938c678349037ba5b04f0e9e65d1177f8', /* 31 Dec 2026 (before: fecdec6e): reworded after a fresh read */ /* 30 Dec 2026 (before: 45a7c589): clearer words for a newcomer */
  'hour/game/own3.js': '0098cac9b4eb8fbe2938a9cfebe42dcdb87d8c958482e247122885e01a102bb6', /* 31 Dec 2026 (before: c8a815d2): reworded after a fresh read */
  'hour/game/own4.js': '1ddfb9a488bea1296ba1b1a3e4eea6a1071f6aa6216b3f04d01f9039dd660a4b', /* 31 Dec 2026 (before: 25d30265): reworded after a fresh read */ /* 30 Dec 2026 (before: 472e49a1): clearer words for a newcomer */   // changed on the platform, 27 Dec 2026: just after a rope closed, the help ring in Fence them in could sit on floor already covered (the design's file was 817d9d2aa9db9f66a8dec573c53f11c2fc5a00f4e63cfdc6daf2db68d21787a9)
  'hour/game/own5.js': '5065d84fcecec2925bb9e4557f4c7d7ddb827c316954bace8fa89f727ef92003', /* 30 Dec 2026 (before: 55c3d3c8): clearer words for a newcomer */
  'hour/game/pet.js': 'c3144ead4a2250ccabf49393cc059b05a31522968ff04c3bc8e3f279f304712b',
  'hour/game/play.js': '0f8d07d22d9fa1facc72821296998ea5dc5ec7982f37a864619fb28b16c336dc', /* 30 Dec 2026 (before: 0d4cd6f9): clearer words for a newcomer */
  'hour/game/start.js': '5a5ad04168457f9f3d9d614de7b489df381a73cf58b19c8bab73a40b8d96933f', /* 30 Dec 2026 (before: 9f7d8370): clearer words for a newcomer */   // changed on the platform, 27 Dec 2026: the Start now shows its egg; boot.js had set the scene to the room, so the egg was never drawn (the design's file was acd7e64ad4a4f507fdbeaa81dcddfff192955ec7c7c0a036f99d3eda2c81e57e); and the last line said the hat never touched the creature after it had landed
  'hour/game/toy.js': '7fa3346e148d0d7082dd0ea1c2938302e1930d196e2ce4dd5918ce96a1db9832',
  'hour/game/tubes.js': '7c04095f357dbe26034ca0424cad073d77f89e26014046ef21d3814ab97c4eeb',
  'hour/game/tubesview.js': '9c5dbb729e7949d09bc8520271d65151b59a08f683372f55b39cbdb0892ae5a4', /* 31 Dec 2026 (before: 74fe237c): reworded after a fresh read */   // changed on the platform, 27 Dec 2026: the job line went back to "Get into seven houses" once all seven were done; and a neighbour could have the same name as the creature; and the end card after a loss spoke as if the loss never happened (the design's file was 6b926e1c4a54f177f424e4199d8fbbf9786f437e4ea784184b93e710e2aea585)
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
  'hour/shell.js': '16119b4d950e6b34fea799009cf1fdd546338e9fded6e6e9cd0e1edcb197fb97', /* 28 Dec 2026 (before: 29e8d83c): the private comment box is on the last screen */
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
