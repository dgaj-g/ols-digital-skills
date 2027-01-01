/* J2 Lesson 5, Loop Machines: the pictures for the slides. */
const PAGE = 'platform/assets/search/hour.html', HASH = o => '#' + encodeURIComponent(JSON.stringify(o));
const SCREEN = { card: '#panel .card', box: '#panel textarea', run: '#panel .run', step: '#panel .stepl' };
module.exports = { kind: 'page', title: 'Loop Machines', chunk: 'search', url: PAGE + '?at={at}&fast=1' + HASH({ test: 1 }), ready: 'window.U && window.__hour', view: [1100, 640],
  panel: '#panel, #film, #clock, #msg, #tourtip', next: '#panel .btns .next.on, #film .next.on, .tip .next.on, #readit:not(.hide)',
  shots: [
    { name: 'message', at: 'film', until: 'lamb.s gone', cut: [340, 24, 420, 400] },
    { name: 'clock', at: 't3', until: 'light all 20 prints', marks: { ...SCREEN, clock: '#clock' } },
    { name: 'loop', at: 't6', until: 'Type these 3 lines', cut: [520, 80, 570, 410], marks: SCREEN, px: {"line1": [476, 250, 428, 52], "dots": [480, 304, 92, 106]} },
    { name: 'field', at: 'w2', until: 'Count the walls', marks: SCREEN },
    { name: 'count', at: 'g2', until: 'Type these 2 lines', marks: SCREEN },
    { name: 'bar', at: 'w2', until: 'Count the walls', cut: [0, 424, 1100, 216], marks: { strip: '#strip' }, px: {"pause": [28, 260, 92, 40], "names": [148, 261, 896, 38], "stuck": [1414, 258, 199, 46]} },
    { name: 'guess', at: 'h2', until: 'Read Dad.s flight', marks: { step: SCREEN.step, box: SCREEN.box, run: SCREEN.run, opts: '#panel .opt' } },
    { name: 'flight', chunk: 'flight', url: PAGE + '?fast=1' + HASH({ test: 1, stage: 'free' }), before: [['wait', 1500]] },
  ] };
