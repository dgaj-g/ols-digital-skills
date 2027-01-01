/* PLAYLIST ENGINE (j3-03). The platform's own cards. The Match pictures that need a partner (wait, matched) are taken
   by capture-teacher-layer.js; the round itself is taken here against the computer. */
const TOP = ['#player-back', '.job-strip'];
const open = [['click', '.primary-btn'], ['wait', 900]];
const shots = [
  { name: 'film', chunk: 'film-a', at: '.vid-chapter', part: '.card.video-card', marks: { done: '.card.video-card .primary-btn' } },
  { name: 'film2', chunk: 'film-b', at: '.vid-chapter', part: '.card.video-card', marks: { done: '.card.video-card .primary-btn' } },
  { name: 'screen', chunk: 'assembly-2', at: '.primary-btn', part: '.card.parsons-card', top: TOP, cut: [900, 470], before: open,
    px: {goal: [138, 396, 1362, 74]}, marks: { help: '.job-strip button', job: '.job-line', goal: '.parsons-goal', prog: '.parsons-prog' } },
  { name: 'order', chunk: 'assembly-2', at: '.primary-btn', part: ['.parsons-cols', '.parsons-check'], before: open,
    marks: { tray: '.parsons-tray', prog: '.parsons-prog', check: '.parsons-check' } },
  { name: 'round', chunk: 'match', at: '.duel-lock', part: ['.duel-strip', '.duel-locked-note'],
    marks: { strip: '.duel-strip', code: '.duel-code', answers: '.duel-options', lock: '.duel-lock' } },
  { name: 'run', chunk: 'assembly-1', at: '.primary-btn', part: ['.pyw-prog', '.pyw-stage'], before: open,
    marks: { shape: '.py-shape-btn', run: '.pyrun-run', console: '.pyc' } },
  { name: 'gaps', chunk: 'assembly-3', at: '.primary-btn', part: '.pyrun-cols', before: open,
    marks: { tray: '.pyrun-tray', prog: '.pyrun-prog' } },
  { name: 'extras', chunk: 'extras', at: '.pyrun-finish', part: '.card.pyrun-hub', marks: { jobs: '.pyrun-jobs', finish: '.pyrun-finish' } }
];
const film = [
  { name: 'open-rack', src: 'assets/video/j3/j3-l3-a.mp4', t: 68, says: 'a rack of three boxes called playlist, with 0, 1 and 2 under them', crop: [130, 235, 1010, 290],
    marks: { label: [140, 420, 150, 66], boxes: [318, 246, 648, 182], nums: [390, 466, 500, 50] } },
  { name: 'open-top3', src: 'assets/video/j3/j3-l3-b.mp4', t: 62, says: 'the program that prints Now Playing and three titles', crop: [86, 76, 1110, 400], marks: {} }
];
module.exports = { kind: 'cards', shots, film };
