'use strict';
// The Intern: the opening pictures for the slide deck. Sizes are tall so the words read big on a board.
const Z = [1060, 760];
module.exports = { title: 'The Intern', shots: [
  { name: 'open-hook', chunk: 'hour-first', at: '^hook.*h0', size: Z, part: '#stage', pad: 0, px: {ship: [827, 64, 173, 92]}, marks: { ship: '.in-two .in-r button' } },
  { name: 'open-screen', at: '^test.*t00', size: Z, part: ['.strip', '#stage'], pad: 0, px: {help: [1314, 132, 299, 86], pause: [1473, 3, 140, 71], cards: [829, 262, 782, 197], run: [829, 555, 260, 88]}, marks: { help: '#helpBtn', pause: '#pauseBtn', cards: '.in-cards', run: '.in-r .row button' } },
  { name: 'open-card', at: '^test.*t10', size: [1060, 760, 5], part: '.in-cards .in-card:nth-child(2)', pad: 4, px: {"call": [62, 28, 400, 84], "want": [770, 28, 90, 84], "got": [1130, 28, 475, 84]}, marks: {} },
  { name: 'open-inbox', at: '^inbox.*i-1-1-1-1', size: Z, part: ['.job', '#stage'], pad: 0, px: {one: [826, 208, 788, 150]}, marks: { one: '#stage button' } },
  { name: 'open-ticket', at: '^ticket.*ticket-0.k.0-1', size: Z, part: ['.job', '#stage'], pad: 0, px: {cards: [829, 168, 782, 310], run: [829, 478, 260, 88]}, marks: { cards: '.in-cards', run: '.in-r .row button' } },
  { name: 'open-own', at: '^own.*own-0.o00', size: Z, part: ['.job', '#stage'], pad: 0, px: {mine: [829, 92, 782, 366]}, marks: { mine: '.in-r' } },
  { name: 'open-list', at: '^own.*own-1.o10-1', size: Z, part: ['.job', '#stage'], pad: 0, px: {size: [829, 275, 782, 88]}, marks: { size: '#inSizes' } },
  { name: 'open-day', at: '^day.*day-0.d0.0.0.-1.000', size: Z, part: ['.job', '#stage'], pad: 0, px: {run: [852, 238, 242, 62], ship: [829, 536, 144, 76], back: [1200, 612, 392, 80]}, marks: { run: '.in-cards', acts: '.in-r > .row' } },
  { name: 'open-menu', at: '^x-menu', size: Z, part: ['.strip', '#stage'], pad: 0, px: {end: [1262, 3, 350, 71], tile: [1213, 224, 400, 195]}, marks: { end: '#endBtn', tile: '.tiles .tile:nth-child(4)' } }
] };
