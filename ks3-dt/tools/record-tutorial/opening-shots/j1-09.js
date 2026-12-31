/* Sound Booth. "Saved as track.mp3" answers an end question, so no picture shows it. */
const HELP = '#helpBtn', S = [1100, 520];
module.exports = { title: 'Sound Booth', shots: [
  { name: 'open-hook', at: '^hook\\|[^|]*\\|draw0', size: [1000, 520], live: 1, before: [{ draw: '#cv', ms: 3600, waves: 5 }], marks: { job: '#job', help: HELP, tune: '#cv', left: '.sb-hud', clock: '#clkw' } },
  { name: 'open-copy', at: '^hook\\|[^|]*\\|res0', size: [1000, 520], settle: 3500, marks: { wave: '.sb-l canvas' } },
  { name: 'open-bluff', at: '^bluff\\|[^|]*\\|bid1', size: S, live: 1, marks: { job: '#job', strips: '.sb-srow:not(.sb-my)', mine: '.sb-my', him: '.sb-him', bids: '.sb-bids', call: ['[data-act=call]'], clock: '#clkw' } },
  { name: 'open-p1', at: '^bluff\\|[^|]*\\|bid1', size: S, live: 1, part: '.sb-him', pad: 0 },
  { name: 'open-lev', at: '^lev\\|[^|]*\\|play2', live: 1, before: [{ wait: 1300 }], marks: { job: '#job', lives: '.sb-lives', dots: [560, 170, 640, 90], mine: [197, 198, 29, 20], him: [152, 289, 24, 18] } },
  { name: 'open-p2', at: '^lev\\|[^|]*\\|play2', live: 1, before: [{ wait: 700 }], part: [62, 148, 640, 164] },
  { name: 'open-stick', at: '^stick\\|[^|]*\\|play', size: S, live: 1, before: ['[data-act=send]', { wait: 1500 }], marks: { job: '#job', song: '.sb-ent', stick: '.sb-usb', info: '.sb-info', keys: '.sb-pad5' } },
  { name: 'open-p3', at: '^stick\\|[^|]*\\|play', live: 1, part: '.sb-stk' },
  { name: 'open-sq', at: '^sq\\|[^|]*\\|p0', size: S, live: 1, before: [{ wait: 5200 }], marks: { job: '#job', hud: '.sb-hud', lane: '.sb-track', file: '#zfile', rule: '#stage p.say' }, px: { rule: [614, 464, 412, 33] } },
  { name: 'open-p4', at: '^sq\\|[^|]*\\|p0', size: S, live: 1, before: [{ wait: 5200 }], part: [250, 156, 600, 150] },
  { name: 'open-live', at: '^live\\|[^|]*\\|play0h', size: S, live: 1, marks: { job: '#job', crowd: '.sb-crowd', line: '.sb-lbar', cuts: '.sb-ctl' } },
  { name: 'open-p5', at: '^live\\|[^|]*\\|play0h', size: S, live: 1, part: '.sb-crowd' }
] };
