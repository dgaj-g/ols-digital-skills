/* Switches & Secrets. No picture shows a pattern count, a lamp's worth being found out, a secret word solved or the reason for on and off. */
const HELP = '#helpBtn', S = [1100, 520];
module.exports = { title: 'Switches & Secrets', shots: [
  { name: 'open-off', at: '^hook\\|[^|]*\\|0', size: [820, 420], part: '#stage .sw-one' },
  { name: 'open-on', at: '^hook\\|[^|]*\\|1', size: [820, 420], part: '#stage .sw-one' },
  { name: 'open-clock', at: '^ready\\|', size: [820, 420], marks: { start: '#stage button' }, px: { doors: [34, 319, 440, 114] } },
  { name: 'open-find', at: '^door\\|0-0-find\\|0-0-0', size: [820, 420], marks: { job: '#job', help: HELP, time: '.sw-bar > :last-child', lamp: '.sw-col:first-child', found: '.sw-found' } },
  { name: 'open-worth', at: '^door\\|1-0-learn\\|1-0-0', size: [820, 420], marks: { job: '#job', time: '.sw-bar > :last-child', lamps: '.sw-row', total: '.sw-total' } },
  { name: 'open-word', at: '^door\\|2-1-crack\\|2-1-0', size: [820, 620], marks: { lamps: '.sw-grp:first-child .sw-row', box: '.sw-grp:first-child .sw-let', abc: '.sw-abc', go: '#stage .row button' } },
  { name: 'open-dial', at: '^door\\|3-4-dial\\|3-4-0', size: [820, 480], marks: { dial: '.sw-wirebox > div:first-child', nums: '.sw-nums' } },
  { name: 'open-more', at: '^x-menu\\|', size: [820, 760], marks: { end: '#endBtn', tile: '.tile' } },
  { name: 'open-p1', at: '^door\\|0-0-find\\|0-0-0', size: [820, 420], part: '.sw-lock' },
  { name: 'open-p2', at: '^door\\|1-0-learn\\|1-0-0', size: [820, 420], part: '.sw-row' },
  { name: 'open-p3', at: '^door\\|2-1-crack\\|2-1-0', size: [820, 620], part: '.sw-abc' },
  { name: 'open-p4', at: '^door\\|3-4-dial\\|3-4-0', size: [820, 480], part: '.sw-wirebox > div:first-child' }
] };
