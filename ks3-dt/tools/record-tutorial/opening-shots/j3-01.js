/* THE STUDIO OPENS (j3-01). The platform's own cards: the website, the room-rule cases, Portfolio Zero, the Compass. */
const TOP = ['#player-back', '#agent-chip', '.job-strip'];
const shots = [
  { name: 'screen', chunk: 'orientation', at: '.step-card .confirm-step', says: 'padlock', part: '.step-card', top: TOP, cut: [1060, 262],
    px: {job: [24, 314, 1075, 62]}, marks: { back: '#player-back', saved: '#save-chip', name: '#agent-chip', job: '.job-line', help: '.job-strip button' } },
  { name: 'step', chunk: 'orientation', at: '.step-card .confirm-step', says: 'padlock', part: '.step-card',
    marks: { text: '.step-text', tick: '.confirm-step' } },
  { name: 'case', chunk: 'code', at: '.q-opt', says: '1 of 6', part: '.q-card',
    px: {story: [56, 128, 1232, 112]}, marks: { story: '.q-stem', answers: '.q-options' } },
  { name: 'zero', chunk: 'portfolio', at: '.q-opt', says: '1 of 12', part: '.q-card', marks: { answers: '.q-options' } },
  { name: 'pairs', chunk: 'compass', at: '.cmp-card', part: '.cmp-card', px: {row: [56, 280, 1232, 356]}, marks: { row: '.cmp-row', button: '.cmp-settle' } },
  { name: 'extras', chunk: 'extras', at: '.xj-finish', part: '.card', marks: { finish: '.xj-finish', jobs: '.xj-job' } }
];
module.exports = { kind: 'cards', shots };
