/* WELCOME TO THE WORKSHOP (j2-01). The platform's own cards: the website, the inspection, the two sets of questions. */
const TOP = ['#player-back', '#agent-chip', '.job-strip'];
const shots = [
  { name: 'screen', chunk: 'workbench', at: '.step-card .confirm-step', says: 'padlock', part: '.step-card', top: TOP, cut: [1060, 262],
    marks: { back: '#player-back', saved: '#save-chip', name: '#agent-chip', job: '.job-line', help: '.job-strip button' } },
  { name: 'flag', chunk: 'inspection', at: '.insp-stage', says: 'scene 1 of', part: ['.insp-stage', '.insp-actions'],
    before: [['click', '.insp-zone:nth-of-type(2)'], ['wait', 700]], marks: { st1: '.insp-zone', flag: '.insp-zone.is-flagged', file: '.insp-file', count: '.insp-count' } },
  { name: 'snapshot', chunk: 'snapshot', at: '.q-opt', says: 'coat picture', part: '.q-card', marks: { answers: '.q-options' } },
  { name: 'extras', chunk: 'extras', at: '.xj-finish', part: '.card', marks: { finish: '.xj-finish', jobs: '.xj-job' } }
];
module.exports = { kind: 'cards', shots };
