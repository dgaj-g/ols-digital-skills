/* The Tribunal. No picture shows an answer to a claim, a study result or the length of clip the AI needs. */
const HELP = '#helpBtn', S = [1100, 540];
module.exports = { title: 'The Tribunal', shots: [
  { name: 'open-hook', at: '^hook\\|[^|]*\\|run', size: [1000, 520], live: 1, before: [{ wait: 700 }], marks: { job: '#job', help: HELP, wave: '#trWave', meter: '.tr-meter', stop: '.tr-l .row button' } },
  { name: 'open-claim', at: '^c1x\\|[^|]*\\|q0', size: S, marks: { job: '#job', claim: '.tr-claim', cards: '#trHand', scale: '.tr-scale' } },
  { name: 'open-study', at: '^c2study\\|[^|]*\\|q0', size: S, part: '.tr-l' },
  { name: 'open-term', at: '^c2term\\|[^|]*\\|t0', size: S, marks: { job: '#job', onoff: '#trSw', rules: '#trRules', run: '.tr-l .row button', devlin: '.tr-dev' } },
  { name: 'open-p2', at: '^c2term\\|[^|]*\\|t0', size: S, part: '#trRules' },
  { name: 'open-p3', at: '^c2why\\|[^|]*\\|d0i0', size: [800, 540], part: '#trPick' },
  { name: 'open-hl', at: '^c3hl\\|[^|]*\\|q0', size: S, part: '.tr-l' },
  { name: 'open-vote', at: '^c3vote\\|[^|]*\\|v', size: [800, 540], part: ['#stage h2.stem', '#trPick'] },
  { name: 'open-fakes', at: '^c3why\\|[^|]*\\|k0c0', size: [800, 540], part: '.tr-dev' },
  { name: 'open-appeal', at: '^ap1\\|[^|]*\\|o0t', size: S, marks: { job: '#job', ruling: '.tr-rul', obj: '.tr-obj', over: '#trPick button:nth-child(1)', sus: '#trPick button:nth-child(2)' } }
] };
