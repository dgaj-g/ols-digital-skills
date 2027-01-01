/* J2 Lesson 8, The Bake Sale Mystery. The first screen is in the chunk "hour-first", before the warm-up. No picture shows who has the box,
 * the second pupil with the same name, which cells are wrong, or which field is the key. */
'use strict';
const Z = [1060, 760];
module.exports = { title: 'The Bake Sale Mystery', shots: [
  { name: 'open-hook', chunk: 'hour-first', at: '^hook\\|\\|h0', size: Z, part: '#stage', pad: 0, marks: { row: '#bkSheet tr.bk-on', count: '.bk-count' } },
  { name: 'open-screen', at: '^suspect\\|', size: Z, part: ['.strip', '#stage'], pad: 0, marks: { help: '#helpBtn', pause: '#pauseBtn' } },
  { name: 'open-faults', at: '^faults\\|faults\\|f0', size: Z, part: '#stage', pad: 0, marks: { row: '#bkSheet tr.bk-on', did: '.bk-dids' } },
  { name: 'open-desk', at: '^desk\\|desk\\|d01', size: [700, 860], part: '#stage', pad: 0, marks: { slip: '.bk-slip.bk-new', tray: '.bk-tray' }, px: { pick: [44, 630, 890, 122] } },
  { name: 'open-build', at: '^build\\|build\\|p-', size: Z, part: '#stage', pad: 0, marks: { heads: '#bkHeads', boxes: '#bkBoxes', go: '.row button' } },
  { name: 'open-point', at: '^point\\|point\\|r0', size: Z, part: '.bk-l', pad: 6, marks: { record: '#bkPupils tbody tr:nth-child(2)' } },
  { name: 'open-bill', at: '^bill\\|bill\\|', size: Z, part: '.bk-l', pad: 6, marks: { orders: '#bkOrders' } },
  { name: 'open-old', at: '^old\\|old\\|o0', size: Z, part: '#stage', pad: 0, marks: { tally: '.bk-tally', done: '.row button' } },
  { name: 'open-more', at: '^x-menu\\|', size: [1060, 800], part: ['.strip', '#stage'], pad: 0, marks: { end: '#endBtn' }, px: { tile: [1228, 232, 388, 200] } },
] };
