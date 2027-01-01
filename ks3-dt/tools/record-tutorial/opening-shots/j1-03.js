/* SCOREBOARD ENGINEER (j1-03). The platform's own cards, and frames from the lesson's own films. */
const shots = [
  { name: 'rung', chunk: 'ladder', at: '.ladder-card .rung-test', says: 'every press of button A count', part: ['.rung-target', '.rung-actions'],
    marks: { target: '.rung-target', test: '.rung-test', worked: '.rung-worked', hint: '.rung-hint-btn', film: '.rung-film-btn' } },
  { name: 'rally', chunk: 'rally', at: '.rally-card .rally-timer-btn', part: ['.rally-timer', '.rally-round'], marks: { start: '.rally-timer-btn', goes: '.rally-round' } }
];
/* places are measured on the 1280x720 frame */
const film = [
  { name: 'open-box', src: 'assets/video/l3/l3-part1.mp4', t: 27, says: 'the box named score with a 3 inside it', crop: [420, 230, 440, 300], marks: { value: [610, 295, 65, 85], name: [568, 408, 152, 72] } },
  { name: 'open-stacks', src: 'assets/video/l3/l3-part3.mp4', t: 128, says: 'the two finished stacks of blocks, with the simulator showing a number', crop: [0, 64, 1150, 440],
    marks: { sim: [10, 78, 410, 334], button: [668, 100, 236, 126], loop: [916, 100, 218, 122] } }
];
module.exports = { kind: 'cards', shots, film };
