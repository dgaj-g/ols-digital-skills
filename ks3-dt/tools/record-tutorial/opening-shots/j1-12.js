module.exports = { title: 'Comic Design', width: 1366, parts: ['edge', 'bridge', 'run', 'hide', 'questions', 'peek', 'rubber', 'mine', 'two', 'x-menu'], shots: [
  { name: 'open-edge', at: '^edge\\|Quick, she is falling', after: .3 },
  { name: 'open-bridge', at: '^bridge\\|The gap is too wide', after: 1 },
  { name: 'open-run', at: '^run\\|The swan is after her', after: 1.5 },
  { name: 'open-hide', at: '^hide\\|He is coming back', after: .5 },
  { name: 'open-bubbles', at: '^questions\\|Type the truth', after: .5 },
  { name: 'open-peek', at: '^peek\\|Keep the hippo', after: .5 },
  { name: 'open-rubber', at: '^rubber\\|Keep things in his way', after: 2 },
  { name: 'open-mine', at: '^mine\\|Your turn. Make the next', after: 1 },
  { name: 'open-letters', at: '^mine\\|Readers have sent', after: .5 },
  { name: 'open-more', at: 'x-menu', size: [1366, 768] },
] };
