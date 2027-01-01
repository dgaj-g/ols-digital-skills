/* CHATBOT WORKSHOP (j2-03). The platform's own cards. The Swap pictures (wait, matched, tester) need two
   pupils at once, so capture-teacher-layer.js takes those. */
const butler = [['click', '.primary-btn'], ['wait', 400], ['click', '.py-style'], ['wait', 600]];
const line = (t) => ['click', '.pyrun-tray .pyrun-line', t];
const shots = [
  { name: 'talk', chunk: 'workshop', at: '.dossier-cta', before: [['wait', 9000]], part: '.dossier-demo .pyx',
    marks: { asks: '.dossier-demo .pyx-row:nth-child(1)', person: '.dossier-demo .pyx-row:nth-child(2)', reply: '.dossier-demo .pyx-row:nth-child(3)' } },
  { name: 'film', chunk: 'film-a', at: '.vid-chapter', says: 'no sound', part: '.card.video-card', marks: { parts: '.vid-chapters', done: '.card.video-card .primary-btn' } },
  { name: 'waiting', chunk: 'training-1', at: '.pyrun-run, .py-style, .primary-btn', part: ['.pyrun-run', '.pyw-stage'],
    before: [...butler, ['click', '.pyrun-run'], ['wait', 2500]],
    marks: { run: '.pyrun-run', bot: '.pyx', reply: '.pyx-ask', console: '.pyc' } },
  { name: 'gaps', chunk: 'training-3', at: '.pyrun-tray .pyrun-line, .primary-btn', part: ['.pyrun-cols', '.pyrun-run'],
    before: [['click', '.primary-btn'], ['wait', 700], line('print("Bench bot, ready.")'), ['wait', 600]],
    marks: { tray: '.pyrun-tray', prog: '.pyrun-prog', gap: '.pyrun-tray .pyrun-line.has-blank', run: '.pyrun-run' } },
  { name: 'bench', chunk: 'mybot', at: '.primary-btn', part: ['.pye-strip-h', '.pye-starter'],
    before: [['click', '.chunk-host .primary-btn'], ['wait', 900]],
    marks: { jobs: '.pyf-list.pye-strip', code: '.pye', shape: '.pye-starter-btn' } },
  { name: 'extras', chunk: 'extras', at: '.pyrun-finish', part: '.card.pyrun-hub', marks: { jobs: '.pyrun-jobs', finish: '.pyrun-finish' } }
];
const film = [{ name: 'open-program', src: 'assets/video/j2/j2-l3-a.mp4', t: 166, says: 'a whole chatbot program: one line to greet, one to ask and keep, one to reply', crop: [86, 76, 1110, 280],
  marks: { greet: [130, 130, 640, 56], ask: [130, 197, 640, 56], reply: [130, 264, 690, 56] } }];
module.exports = { kind: 'cards', shots, film };
