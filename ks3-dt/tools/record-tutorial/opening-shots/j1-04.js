/* THE BROKEN GAME (j1-04). The platform's own cards, and one frame from the lesson's own film. */
const shots = [
  { name: 'board', chunk: 'board', at: '.case-board-grid', says: 'Evidence Intake', part: ['.case-board-count', '.case-board-grid'],
    marks: { intake: '.case-tool[data-view="intake"]', film: '.case-tool[data-view="handbook"]', case1: '.case-file[data-case="c1"]', release: '.case-release' } },
  { name: 'intake', chunk: 'board', at: '.case-filecard .gal-code-rules, .case-filecard .confirm-step', says: 'Get the broken game', part: '.case-filecard',
    marks: { tick: '.confirm-step' } },
  { name: 'ticket', chunk: 'board', at: '.case-filecard .case-ticket', says: 'The Broken Scoreboard', part: ['.case-filecard .intro-kicker', '.case-evidence'],
    marks: { ticket: '.case-ticket', stars: '.case-stars', picture: '.case-evidence' } },
  { name: 'steps', chunk: 'board', at: '.case-filecard .case-ticket', says: 'The Broken Scoreboard', part: ['.case-filecard .case-step', '.case-clue'],
    marks: { clue: '.case-clue-btn', look: '.case-one-thing' } },
  { name: 'log', chunk: 'board', at: '.case-filecard .case-log-input', says: 'The Broken Scoreboard', before: [['type', '.case-log-input', 'The … was wrong, so I changed it to …']],
    part: ['.case-log-input', '.case-close-btn'], marks: { log: '.case-log-input', tick: '.case-close-btn' } },
  { name: 'release', chunk: 'board', at: '.case-rc-list', says: 'The whole-game check', part: ['.case-filecard .intro-kicker', '.case-rc-btn'],
    marks: { list: '.case-rc-list', score: '.case-rc-score', tick: '.case-rc-btn' } }
];
/* places are measured on the 1280x720 frame */
const film = [
  { name: 'open-scratch', src: 'assets/video/l4/l4-tutorial.mp4', t: 190, says: 'the Scratch editor with the shark game open: blocks, scripts, stage and sprites', crop: [0, 40, 1280, 620],
    marks: { scripts: [315, 95, 465, 400], stage: [790, 95, 485, 360], sprites: [790, 562, 170, 82], blocks: [65, 95, 245, 400] } },
  { name: 'open-moth', src: 'assets/img/l4/l4-moth.jpg', t: 0, says: 'the real 1947 notebook page with the moth taped onto it', crop: [0, 250, 950, 500], marks: { moth: [130, 400, 290, 130] } }
];
module.exports = { kind: 'cards', shots, film };
