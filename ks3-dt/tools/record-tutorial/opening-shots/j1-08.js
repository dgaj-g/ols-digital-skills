/* Pixel Factory. The mystery picture's name is an answer, so nothing before the class starts shows the animal. */
const JOB = 'div.job', HELP = '#helpBtn';
module.exports = { title: 'Pixel Factory', shots: [
  { name: 'open-hook', at: '^hook\\|\\|h0\\|', size: [1000, 520], marks: { job: '#job', help: HELP, photo: '#stage canvas', sharper: '#pxSharp', names: '#pxNames' } },
  { name: 'open-paint', at: '^trick\\|trick-0\\|t0\\|', size: [1000, 520], marks: { job: '#job', sheet: '#pxSheet', picture: '#pxGrid', key: '#stage .px-key', check: '#stage .px-r .row' }, px: { sheet: [14, 257, 407, 325], check: [791, 420, 158, 83] } },
  { name: 'open-fewer', at: '^budget\\|budget-0\\|b0\\|', size: [1000, 520], marks: { photo: '#pxPhoto', left: '#pxPix', sizes: '#pxTags' } },
  { name: 'open-switch', at: '^paints\\|paints-1\\|p1-1\\|', size: [1000, 520], marks: { grid: '#pxGrid', sws: '#pxSws', rack: '#pxRack' } },
  { name: 'open-job', at: '^job\\|job-0\\|0\\|', size: [1120, 580], marks: { photo: '#pxPhoto', size: '#pxSize', order: ['.px-name', '.px-needs'], sliders: '#pxSliders', across: '.px-slide:nth-child(1)', bits: '.px-slide:nth-child(2)', send: '#stage .px-r .row' }, px: { size: [23, 487, 346, 112], sliders: [393, 245, 848, 166], send: [407, 417, 152, 68] } },
  /* the four parts, one close picture each */
  { name: 'open-p1', at: '^trick\\|trick-0\\|t0\\|', size: [1000, 520], part: '#pxSheet' },
  { name: 'open-p2', at: '^budget\\|budget-0\\|b0\\|', size: [1000, 520], part: ['#pxTags button:nth-child(1)', '#pxTags button:nth-child(3)'] },
  { name: 'open-p3', at: '^paints\\|paints-1\\|p1-1\\|', size: [1000, 520], part: ['#pxSws', '#pxRack'] },
  { name: 'open-p4', at: '^job\\|job-0\\|0\\|', size: [760, 620], part: '#pxSliders' }
] };
