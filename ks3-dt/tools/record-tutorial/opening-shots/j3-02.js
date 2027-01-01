/* FIRST WORDS IN PYTHON (j3-02). The platform's own cards, plus two still frames from the film. */
const TOP = ['#player-back', '.job-strip'];
const open = [['click', '.primary-btn'], ['wait', 900]];
const line = (t) => ['click', '.pyrun-tray .pyrun-line', t];
const shots = [
  { name: 'film', chunk: 'film', at: '.vid-chapter', says: 'no sound', part: '.card.video-card', marks: { parts: '.vid-chapters', done: '.card.video-card .primary-btn' } },
  { name: 'build', chunk: 'callsheet-a', at: '.primary-btn', part: ['.pyrun-target', '.pyrun-run'], before: open,
    marks: { target: '.pyrun-target', tray: '.pyrun-tray', prog: '.pyrun-prog', run: '.pyrun-run' } },
  { name: 'moved', chunk: 'callsheet-a', at: '.primary-btn', part: ['.pyrun-cols', '.pyrun-run'],
    before: [...open, ['click', '.pyrun-tray .pyrun-line'], ['wait', 700]],
    px: {gap: [838, 142, 424, 68]}, marks: { gap: '.pyrun-prog .pyrun-blank', back: '.take-back', run: '.pyrun-run' } },
  { name: 'screen', chunk: 'callsheet-a', at: '.primary-btn', part: '.card.pyrun-card', top: TOP, cut: [900, 470], before: open,
    px: {goal: [138, 464, 1365, 78]}, marks: { back: '#player-back', job: '.job-line', help: '.job-strip button', tabs: '.pyrun-steps', goal: '.pyrun-goal', target: '.pyrun-target' } },
  { name: 'nearly', chunk: 'callsheet-a', at: '.primary-btn', part: ['.pyrun-cols', '.pyrun-verdict'],
    before: [...open, ['click', '.pyrun-tray .pyrun-line'], ['wait', 500], ['type', '.pyrun-prog .pyrun-blank', 'the harbour light'], ['click', '.pyrun-run'], ['wait', 12000]],
    px: {typed: [838, 142, 424, 68]}, marks: { typed: '.pyrun-prog .pyrun-blank', console: '.pyc', verdict: '.pyrun-verdict' } },
  { name: 'venue', chunk: 'callsheet-b', at: '.primary-btn', part: ['.pyrun-target', '.pyrun-run'], before: open,
    marks: { target: '.pyrun-target', gap: '.pyrun-tray .pyrun-line.has-blank', tray: '.pyrun-tray' } },
  { name: 'extras', chunk: 'extras', at: '.pyrun-finish', part: '.card.pyrun-hub', marks: { jobs: '.pyrun-jobs', finish: '.pyrun-finish' } }
];
const film = [
  { name: 'open-lines', src: 'assets/video/j3/j3-l2.mp4', t: 100, says: 'two print lines in a program', crop: [86, 150, 640, 300],
    marks: { first: [120, 246, 520, 66], second: [120, 316, 520, 66] } },
  { name: 'open-box', src: 'assets/video/j3/j3-l2.mp4', t: 170, says: 'one line that fills a box and two lines that use it', crop: [86, 140, 740, 310],
    marks: { fill: [110, 210, 530, 64], use: [110, 282, 690, 130] } }
];
module.exports = { kind: 'cards', shots, film };
