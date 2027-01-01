/* Web Design 2, "Hold On to Your Hats!": the pictures on the opening and the stop-and-look slides */
module.exports = { title: 'Web Design 2', width: 1180, parts: ['ride', 'board', 'fling', 'signs', 'ghost', 'toms', 'phone', 'queenie', 'heist', 'own', 'x-menu'], shots: [
  { name: 'open-pier', at: '^ride\\|This is Tuppence', after: .5 },
  { name: 'open-wheel', at: '^ride\\|The number is the seconds', after: 1.5 },
  { name: 'open-throw', at: '^ride\\|Pinch the thief', after: 1 },
  { name: 'open-board', at: '^board\\|When a cat steps', after: 1.5 },
  { name: 'open-boat', at: '^fling\\|This boat is far', after: .5 },
  { name: 'open-signs', at: '^signs\\|Read what each cat', after: 1 },
  { name: 'open-ghost', at: '^ghost\\|You are the ghosts', after: 1 },
  { name: 'open-toms', at: '^toms\\|Pinch is throwing tom', after: 1 },
  { name: 'open-squeeze', at: '^phone\\|Pinch is throwing hats', after: 1.5 },
  { name: 'open-scooter', at: '^queenie\\|Go fast to jump', after: 2.5 },
  { name: 'open-golden', at: '^heist\\|Get Tuppence', after: .5 },
  { name: 'open-yours', at: '^own\\|This pier is all yours', after: 2 },
  { name: 'open-day', at: '^own\\|You are open', after: 3 },
  { name: 'open-more', at: 'x-menu', size: [1366, 768] },
] };
