/* MAKE IT MOVE (j1-02). The platform's own cards, and frames from the lesson's own film. */
const shots = [
  { name: 'rung', chunk: 'ladder', at: '.ladder-card .rung-hint-btn', says: 'button B show', part: ['.rung-target', '.rung-actions'],
    marks: { target: '.rung-target', test: '.rung-test', worked: '.rung-worked', hint: '.rung-hint-btn', film: '.rung-film-btn' } },
  { name: 'steps', chunk: 'bank', at: '.af-steps', part: ['.af-steps', '.rung-actions'] },
  { name: 'packup', chunk: 'packup', at: '.step-linkrow .step-link', part: '.step-card', marks: { link: '.step-link', tick: '.confirm-step' } }
];
/* places are measured on the 1280x720 frame */
const src = 'assets/video/l2/l2-tutorial.mp4';
const film = [
  { name: 'open-microbit', src, t: 264, says: 'a real micro:bit with the heart lit, and the photo credit', crop: [250, 190, 780, 358], marks: { a: [535, 355, 40, 48], lights: [600, 335, 95, 95], b: [722, 352, 42, 48] } },
  { name: 'open-makecode', src, t: 130, says: 'MakeCode with the heart program built and the heart lit', crop: [0, 65, 1010, 480], marks: { practice: [20, 82, 408, 335], list: [440, 110, 195, 455], program: [712, 400, 218, 135] } },
  { name: 'open-dl1', src, t: 200, says: 'the Download as File button', crop: [380, 255, 512, 264], marks: {} },
  { name: 'open-dl2', src, t: 222, says: 'the newest file at the top of the download list', crop: [790, 50, 340, 200], marks: {} },
  { name: 'open-dl3', src, t: 244, says: 'MICROBIT (D:) in the list of drives', crop: [275, 362, 300, 163], marks: {} }
];
module.exports = { kind: 'cards', shots, film };
