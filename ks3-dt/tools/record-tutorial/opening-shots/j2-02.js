/* TRANSLATION BUREAU (j2-02). The platform's own cards, and one frame from the lesson's own film. */
const line = (t) => ['click', '.pyrun-tray .pyrun-line', t];
const shots = [
  { name: 'film', chunk: 'film', at: '.vid-chapter', says: 'no sound', part: '.card.video-card', marks: { parts: '.vid-chapters', done: '.card.video-card .primary-btn' } },
  { name: 'desk', chunk: 'bureau', at: '.snap-block', says: 'match all six', part: '.snap-cols', cut: [760, 452],
    marks: { block: '.snap-block', words: '.snap-block .snap-gloss', lines: '.snap-pys .snap-list' } },
  { name: 'build', chunk: 'build', at: '.pyrun-tray .pyrun-line', says: 'four of these seven', part: ['.pyrun-target', '.pyrun-run'],
    before: [line('score = 0'), ['wait', 600]], marks: { target: '.pyrun-target', tray: '.pyrun-tray', prog: '.pyrun-prog', run: '.pyrun-run' } },
  { name: 'console', chunk: 'build', at: '.pyrun-tray .pyrun-line', says: 'four of these seven', part: ['.pyrun-console-host', '.pyrun-verdict'],
    before: [line('score = 0'), line('print("Score: " + str(score)'), ['click', '.pyrun-run'], ['wait', 2500]],
    marks: { python: '.pyc-body > *:nth-child(2)', plain: '.pyc-body > *:nth-child(3)', verdict: '.pyrun-verdict' } },
  { name: 'extras', chunk: 'extras', at: '.pyrun-finish', part: '.card.pyrun-hub', marks: { jobs: '.pyrun-jobs', finish: '.pyrun-finish' } }
];
/* places are measured on the 1280x720 frame */
const film = [{ name: 'open-program', src: 'assets/video/j2/j2-l2.mp4', t: 244, says: 'the three-line lives program, and what the console printed', crop: [80, 145, 1120, 480],
  marks: { first: [124, 216, 1046, 58], last: [124, 354, 1046, 58], console: [90, 466, 1102, 150] } }];
module.exports = { kind: 'cards', shots, film };
