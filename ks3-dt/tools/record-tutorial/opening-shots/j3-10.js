/* Client Files. No picture shows which note is a clash, which tile makes the story or what to build first. */
const HELP = '#helpBtn', S = [1160, 520];
module.exports = { title: 'Client Files', shots: [
  { name: 'open-grab', at: '^hook\\|[^|]*\\|play2', size: [1160, 640], live: 1, marks: { job: '#job', help: HELP, clock: '#cf-clkw', notes: ['#cf-n0', '#cf-n2'] }, px: { notes: [55, 277, 1145, 150] } },
  { name: 'open-ask', at: '^lots\\|[^|]*\\|ask', size: S, marks: { job: '#job', lot: '.cf-lot', members: '.cf-ask3', money: '.cf-side' }, px: { members: [23, 308, 500, 133] } },
  { name: 'open-bid', at: '^lots\\|[^|]*\\|bid', size: S, live: 1, marks: { job: '#job', price: '.cf-bid', drop: '.cf-l .row button', money: '.cf-side' } },
  { name: 'open-hold', at: '^hold\\|[^|]*\\|play1give\\|?', size: S, live: 1, marks: { job: '#job', me: '.cf-rside.me', his: '.cf-rside.co', notes: '.cf-rdesk', acts: '.cf-ract' } },
  { name: 'open-pitch', at: '^pitch\\|[^|]*\\|play0want', size: S, marks: { job: '#job', card: '.cf-card', tiles: '.cf-opts', his: '.cf-story.co', go: '.cf-go button' } },
  { name: 'open-week', at: '^week\\|[^|]*\\|playfad0', size: S, live: 1, marks: { rush: '.cf-top button', lane: '.cf-lane', bld: '.cf-builder', things: '.cf-things', call: '.cf-call' } }
] };
