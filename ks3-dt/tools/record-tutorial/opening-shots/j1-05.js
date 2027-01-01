/* GAME STUDIO (j1-05). Lesson 5 is made of the platform's own cards, so opening-shots-studio.js takes these. */
const click = s => ['click', s];
/* `cut` keeps only the top left of a tall part ([wide, high]); `lift` takes in a little more above it.
   `at` is a selector that must be on the screen, `not` one that must not be; `part` is what is cut out */
const shots = [
  { name: 'contracts', chunk: 'sign', at: '.std-contracts .std-open-chip', not: '.std-signed-chip', part: ['.std-contract', '.std-contract ~ .std-contract ~ .std-contract'],
    marks: { catch: '.std-contract', maze: '.std-contract ~ .std-contract', quiz: '.std-contract ~ .std-contract ~ .std-contract' } },
  { name: 'contract', chunk: 'sign', at: '.std-contracts .std-open-chip', not: '.std-signed-chip', before: [click('.std-contract')], after: [click('.std-back')],
    part: ['.std-sig-label', '.std-sig-input', '.std-sign'], marks: { name: '.std-sig-input', sign: '.std-sign' } },
  { name: 'kit', chunk: 'build', at: '.std-qa-row.locked', part: '.std-tool', cut: [442, 262] },
  { name: 'blueprint', chunk: 'build', at: '.std-qa-row.locked', part: '.std-tool ~ .std-tool', cut: [442, 262] },
  { name: 'qa', chunk: 'build', at: '.std-qa-row:not(.locked)', not: '.std-qa-row.pass', part: '.std-qadesk', cut: [442, 262] },
  { name: 'test', chunk: 'build', at: '.std-qa-row:not(.locked)', not: '.std-qa-row.pass', before: [['open', '.std-qa-row .std-qa-head']], part: '.std-qa-row', cut: [760, 400],
    marks: { what: '.std-qa-body', run: '.std-qa-run' }, px: { what: [12, 128, 1508, 185] } },
  { name: 'press', chunk: 'press', at: '.gal-marquee-card.clickable', part: ['.gal-marquee-head', '.gal-marquee-grid'], crowd: true, cutTo: 'game', marks: { studio: '.gal-marquee-grid .gal-marquee-card .gal-mq-studio', game: '.gal-marquee-card.clickable ~ .gal-marquee-card.clickable' } },
  { name: 'review', chunk: 'press', at: '.gal-marquee-card.clickable', before: [click('.gal-marquee-card.clickable')], after: [click('.gal-desk .std-back')], crowd: true, cut: [1e4, 227],
    part: ['.gal-desk .gal-stem-input', '.gal-desk .gal-stem-input[data-stem=wonder]', '.gal-desk .gal-file-btn'], lift: 26, marks: { like: '.gal-stem-input[data-stem=like]', wonder: '.gal-stem-input[data-stem=wonder]', file: '.gal-file-btn' },
    px: { like: [12, 64, 1120, 96], wonder: [12, 221, 1120, 96], file: [12, 337, 476, 107] } }
];
/* the film's own snack machine, cut above its caption. Places are measured on the 1280x720 frame. */
const film = [{ name: 'open-snack', src: 'assets/video/l5/l5-half1.mp4', t: 244, says: 'the snack machine from the film, with the question and the two parts of the if/else block', crop: [0, 70, 1280, 515], marks: { question: [660, 150, 280, 75], yes: [610, 250, 370, 75], no: [610, 465, 370, 75], machine: [85, 95, 310, 480] } }];
module.exports = { kind: 'cards', shots, film, crowd: ['sean', 'cara', 'erin'] };
