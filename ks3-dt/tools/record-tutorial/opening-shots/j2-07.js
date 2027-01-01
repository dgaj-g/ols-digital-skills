/* J2 Lesson 7, Chart Crimes. The first two screens are in the chunk "hour-first", before the warm-up. No picture shows which charts are fair,
 * which chart fits a table, or a finished honest chart. */
'use strict';
const Z = [1060, 760];
module.exports = { title: 'Chart Crimes', shots: [
  { name: 'open-hook', chunk: 'hour-first', at: '^hook\\|\\|0', size: Z, part: '.ch-paper', marks: { slider: '.ch-slide' }, px: { bar: [678, 178, 236, 410] } },
  { name: 'open-screen', at: '^case\\|case-0\\|0A', size: Z, part: ['.strip', '#stage'], pad: 0, marks: { help: '#helpBtn', table: '.ch-r .ch-table', next: '.ch-r .row button' } },
  { name: 'open-case', at: '^case\\|case-3\\|3A', size: Z, part: '#stage', pad: 0, marks: { table: '.ch-r .ch-table', pick: '#chFair', next: '.ch-r .row' } },
  { name: 'open-lie', at: '^lie-a\\|lie-a\\|\\|', size: Z, part: '#stage', pad: 0, marks: { table: '.ch-r .ch-table', gauge: '#chLooks', check: '.ch-r .row button' } },
  { name: 'open-hours', at: '^lie-b\\|lie-b\\|\\|', size: Z, part: '#stage', pad: 0, marks: { hours: '#chHours', check: '.ch-r .row button' } },
  { name: 'open-which', at: '^which\\|which-0\\|0a', size: Z, part: '#stage', pad: 0, marks: { table: '.ch-table', pick: '.ch-r .pick', next: '.ch-r .row button' } },
  { name: 'open-honest', at: '^honest\\|honest\\|b00', size: Z, part: '#stage', pad: 0, marks: { table: '.ch-table', tabs: '#chTabs', send: '.ch-r .row button' } },
  { name: 'open-readers', at: '^honest\\|honest\\|repok', size: Z, part: '.ch-rep', pad: 3 },
  { name: 'open-more', at: '^x-menu\\|', size: [1060, 800], part: ['.strip', '#stage'], pad: 0, marks: { end: '#endBtn' }, px: { tile: [1214, 226, 402, 192] } },
] };
