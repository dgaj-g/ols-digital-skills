'use strict';
const Z = [1060, 760], Y = [1160, 760];  // above 1150 wide the query is beside the tickets, as on a school screen
module.exports = { title: 'Query Quest', shots: [
  { name: 'open-hook', chunk: 'hour-first', at: '^hook.hook.play', size: Z, part: '#stage', pad: 0, marks: {} },
  { name: 'open-screen', at: '^about.', size: Z, part: ['.strip', '#stage'], pad: 0, marks: { help: '#helpBtn', pause: '#pauseBtn' } },
  { name: 'open-mega', at: '^mega.mega.play0.v.sun', size: Y, part: ['.job', '#stage'], pad: 0, marks: { order: '.qq-order', clock: '#qq-clkw', query: '#qq-q' } },
  { name: 'open-ticket', at: '^mega.mega.play0', size: [1160, 760, 6], part: ['#qq-t2', '#qq-t3', '#qq-t4'], pad: 5, marks: {} },
  { name: 'open-lit', at: '^mega.mega.lit0', size: Y, live: 1, part: '#stage', pad: 0, marks: {} },
  { name: 'open-lost', at: '^mega.mega.play2.op', size: Y, part: '#stage', pad: 0, marks: { order: '.qq-order' } },
  { name: 'open-dry', at: '^dry.dry.set0', size: Y, part: '#stage', pad: 0, marks: { sign: '.qq-sign', my: '.qq-my', fire: '.qq-firec button' } },
  { name: 'open-gold', at: '^dry.dry.set3', size: Y, part: '#stage', pad: 0, marks: { sign: '.qq-sign', my: '.qq-my', fire: '.qq-firec button' } },
  { name: 'open-tent', at: '^tent.tent.me0.0.1', size: Y, part: '#stage', pad: 0, marks: { mine: '.qq-tent.qq-tn0', his: '.qq-tent.qq-tn1', stick: '.qq-stick' } },
  { name: 'open-lan', at: '^lan.lan.play1.f.age', size: Y, part: '#stage', pad: 0, marks: { query: '#qq-q' } },
  { name: 'open-more', at: '^x-menu.', size: [1060, 800], part: ['.strip', '#stage'], pad: 0, marks: { end: '#endBtn' }, px: { tile: [1218, 324, 394, 138] } },
] };
