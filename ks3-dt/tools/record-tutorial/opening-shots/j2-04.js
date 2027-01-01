// J2 L4 Adventure Engine: the pictures its opening and its stop slides use.
const open = [['click', '.chunk-host .primary-btn'], ['wait', 900]];
const shots = [
  { name: 'talk', chunk: 'adventure', at: '.dossier-cta', before: [['wait', 11000]], part: '.dossier-demo .pyx',
    marks: { room: '.dossier-demo .pyx-row.is-bot' } },
  { name: 'film', chunk: 'film-a', at: '.vid-chapter', says: 'no sound', part: '.card.video-card',
    marks: { parts: '.vid-chapters', done: '.card.video-card .primary-btn' } },
  { name: 'canteen', chunk: 'training-1', at: '.pyrun-run, .chunk-host .primary-btn', before: open, part: ['.pyw-prog', '.pyrun-run'],
    marks: { code: '.pyw-list', gap: '.pyw-line.has-blank', shape: '.py-shape-btn', run: '.pyrun-run' } },
  { name: 'road', chunk: 'training-3', at: '.pyrun-tray .pyrun-line, .chunk-host .primary-btn', before: open, part: '.pyrun-cols',
    marks: { tray: '.pyrun-tray', fixed: '.pyp-fixed', gap: '.pyrun-tray .pyrun-line.has-blank' } },
  { name: 'plan', chunk: 'myroom', at: '.pye-start', part: ['.pye-plan-list', '.pye-start'],
    marks: { jobs: '.pye-plan-list', words: '.pth-words', start: '.pye-start' } },
  { name: 'bench', chunk: 'myroom', at: '.pye-start', part: ['.pth-words-pinned', '.pye-starter'],
    before: [['type', '.pth-words label:nth-child(1) input', 'lamp'], ['type', '.pth-words label:nth-child(2) input', 'desk'], ['click', '.pye-start'], ['wait', 900]],
    marks: { jobs: '.pyf-list.pye-strip', code: '.pye', shape: '.pye-starter-btn' } },
  { name: 'extras', chunk: 'extras', at: '.pyrun-finish', part: '.card.pyrun-hub', marks: { jobs: '.pyrun-jobs', finish: '.pyrun-finish' } },
];
const film = [
  { name: 'open-fork', src: 'assets/video/j2/j2-l4-a.mp4', t: 130, says: 'the word left takes the first road', crop: [546, 24, 620, 462], marks: {} },
  { name: 'open-code', src: 'assets/video/j2/j2-l4-a.mp4', t: 130, says: 'the same fork written in Python', crop: [96, 4, 460, 484],
    marks: { ask: [105, 8, 420, 64], first: [105, 78, 440, 138], second: [105, 216, 440, 138], other: [105, 354, 440, 134] } },
];
module.exports = { kind: 'cards', shots, film };
