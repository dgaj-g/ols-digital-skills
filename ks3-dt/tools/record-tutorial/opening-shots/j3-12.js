/* Animation: the pictures on the opening and the stop-and-look slides */
module.exports = { title: 'Animation', width: 1180, parts: ['make', 'spit', 'laugh', 'drop', 'sneak', 'licked', 'inside', 'chase', 'scene', 'show', 'x-menu'], shots: [
  { name: 'open-clay', at: '^start\\|He is sucking', after: 8, px: {breath: [655, 58, 325, 60], heavy: [978, 58, 318, 60]} },
  { name: 'open-pose', at: '^make\\|Clay moves when', after: .3, px: {} },
  { name: 'open-change', at: '^make\\|Now a very different', after: .8, px: {fright: [728, 56, 420, 60], near: [1186, 50, 262, 84], take: [1458, 385, 178, 118]} },
  { name: 'open-tongue', at: '^make\\|His tongue has', after: .3, px: {} },
  { name: 'open-spit', at: '^spit\\|Dodge, catch or throw', after: .3, px: {hits: [655, 58, 315, 58], air: [1152, 52, 290, 80], ring: [630, 262, 116, 116], next: [1350, 354, 274, 60]} },
  { name: 'open-laugh', at: '^laugh\\|Same pose again', after: .3, px: {laughs: [680, 56, 178, 68], needs: [848, 56, 236, 64]} },
  { name: 'open-drop', at: '^drop\\|(?!Biscuit|Did he)', after: .05, px: {think: [1335, 140, 302, 102], gap: [920, 84, 132, 104]} },
  { name: 'open-fell', at: '^drop\\|Did he believe', after: .3, px: {} },
  { name: 'open-walk', at: '^sneak\\|(?!Gulp took|That is your|Hold the|Oh no)', after: .05, px: {} },
  { name: 'open-sneak', at: '^sneak\\|Hold the button', after: 1.5, px: {speed: [450, 430, 548, 80], walk: [976, 430, 210, 80], noise: [656, 118, 324, 62]} },
  { name: 'open-strip', at: '^licked\\|Click Gulp before', after: 2, px: {} },
  { name: 'open-run', at: '^chase\\|Space bar', after: 4, px: {bar: [558, 114, 520, 60]} },
  { name: 'open-keys', at: '^scene\\|You made', after: .1, px: {} },
  { name: 'open-dance', at: '^show\\|Do what Gulp', after: 3, px: {} },
  { name: 'open-more', at: 'x-menu', size: [1366, 768], px: {end: [1354, 2, 272, 58], tile: [1040, 155, 470, 310]} },
] };
