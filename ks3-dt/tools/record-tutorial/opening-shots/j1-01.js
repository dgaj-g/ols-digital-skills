/* J1 Lesson 1: the screens the opening slides point at. `top` takes in the job line above the card. */
module.exports = { kind: 'cards', shots: [
  { name: 'question', chunk: 'calibration', at: '.q-opt', says: 'very top right', part: '.q-card', top: '.job-strip', cut: [900, 330],
    marks: { job: '.job-line', help: '.job-strip button', stem: '.q-stem', answers: '.q-opt' } },
  { name: 'vault', chunk: 'b3-vault', at: '.vault-inbox', part: ['.vault-inbox', '.vault-folders'],
    marks: { inbox: '.vault-inbox', folders: '.vault-folders', file: '.vault-file', never: '.vault-folder:last-child' } },
  { name: 'codename', chunk: 'b5-codename', at: '.codename-display', part: '.codename-card',
    marks: { name: '.codename-display', shuffle: '.codename-actions .ghost-btn', keep: '.codename-actions .primary-btn' } },
  { name: 'oath', chunk: 'b5-codename', at: '.oath-sign', part: ['.oath-lines', '.oath-sign'], before: [['wait', 9000]], marks: { lines: '.oath-lines', sign: '.oath-sign' } },
  { name: 'drive', chunk: 'realvault', at: '.step-card .confirm-box', part: '.step-card', marks: { how: '.step-clip-btn', tick: '.confirm-step' } },
] };
