/* Outbreak's opening pictures. The bugs come in at random, so these are the frames Damien approved on 31 Dec 2026, not
   fresh ones. This puts them in the deck folder with a manifest row each. node j2-10-import.js <folder of approved jpgs> */
const fs = require('fs'), path = require('path'), { execFileSync: x } = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '../../..'), IMG = path.join(ROOT, 'platform/assets/img/deck/j2-10'), MAN = path.join(IMG, 'shots-manifest.json'), from = process.argv[2];
const les = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/j2/lessons/j2-10.json'))), ver = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/index.json'))).contentVersion;
const c = JSON.parse(JSON.stringify(les.chunks.find(k => k.id === 'hour'))); for (const k of ['job', 'showMe', 'soloJob', 'soloShowMe', 'felt', 'again']) delete c.config[k];
const hash = crypto.createHash('md5').update(JSON.stringify(c)).digest('hex').slice(0, 12), KEEP = 'Keep the words safe. Click any bug that gets in.', VIRUS = 'A file with a virus in it. Click it before Mo opens it. 5 of 5 words with Mo';
const P = {
  hatch: ['egg', 'Something is inside your computer. Click the egg.'], trick: ['dance', 'Now type its word. Then press Enter and watch. jelly?'], guard: ['night1', VIRUS], show: ['show', 'Type two words, then press Enter.'],
  s_start: ['egg', 'Something is inside your computer. Click the egg.'], night: ['night1', KEEP + ' 5 of 5 words with Mo'], street: ['street', "Get into seven houses. Then get into Dot's. Use the arrow keys, or click where to go. The repair crew will chase you."],
  s_storm: ['night4', KEEP + ' 8 of 8 words with Pip'], s_show: ['show', 'Type two words, then press Enter. Never the same mix twice, unless they shout "Again!"'], nightbug: ['night1', VIRUS], nightrow: ['night1', 'Start Night 1 Night 2 Worm Night 3 Storm Show More to try End questions Pause ' + VIRUS],
  sh_a: ['night2', 'Antivirus: out of date. Street cable: out'], sh_b: ['night2', 'Updating 14% Street cable: in'], sh_c: ['night2', 'Antivirus: up to date. Street cable: out'], worm: ['night1', 'the pink worm drawn on the night screen'], file: ['night1', 'the yellow virus file drawn on the night screen'],
  shelf: ['night2', 'Backup shelf: unplugged'], spy: ['night3', 'the purple spy bug drawn on the night screen'], log: ['night3', 'the blue bug drawn on the night screen'], walk: ['night3', 'Mo is walking into trouble. Type one of its words!'], giant: ['night4', 'All the worms joined into one!'] };
const MARKS = { nightbug: { box: [10, 8, 527, 68], moon: [648, 12, 500, 64], stuck: [12, 337, 160, 49], shield: [2, 166, 292, 164], words: [690, 79, 330, 84] }, street: { box: [10, 8, 590, 72], dot: [1254, 150, 116, 134], ill: [396, 240, 94, 100], crew: [654, 262, 44, 56], you: [784, 286, 132, 42] } };
const man = JSON.parse(fs.readFileSync(MAN));
for (const n in P) { const name = 'open-' + n.replace('_', '-'), out = path.join(IMG, 'shot-' + name + '.png');
  if (from) x('magick', [path.join(from, n + '.jpg'), '-strip', '-dither', 'FloydSteinberg', '-colors', '256', 'PNG8:' + out]);
  const px = x('magick', ['identify', '-format', '%wx%h', out]).toString();
  man.shots[name] = { name, kind: 'app', chunkId: 'hour', selector: '#chunk-host iframe.see-frame', screen: P[n][0], textSnippet: P[n][1], cardText: P[n][1], chunkHash: hash, contentVersion: ver, px, by: 'j2-10-import (the approved sample, 31 Dec 2026)' };
  if (MARKS[n]) man.shots[name].marks = MARKS[n]; }
fs.writeFileSync(MAN, JSON.stringify(man, null, 2) + '\n'); console.log(Object.keys(P).length + ' pictures');
