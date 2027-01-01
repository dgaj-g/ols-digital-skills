/* Animation: the pictures on the opening and the stop-and-look slides */
module.exports = { title: 'Animation', width: 1180, parts: ['make', 'spit', 'laugh', 'drop', 'sneak', 'licked', 'inside', 'chase', 'scene', 'show', 'x-menu'], shots: [
  { name: 'open-clay', at: '^start\\|He is sucking', after: 8, px: {} },
  { name: 'open-pose', at: '^make\\|Clay moves when', after: .3, px: {} },
  { name: 'open-change', at: '^make\\|Now a very different', after: .8, px: {} },
  { name: 'open-tongue', at: '^make\\|His tongue has', after: .3, px: {} },
  { name: 'open-spit', at: '^spit\\|Dodge, catch or throw', after: .3, px: {} },
  { name: 'open-laugh', at: '^laugh\\|Same pose again', after: .3, px: {} },
  { name: 'open-drop', at: '^drop\\|(?!Biscuit|Did he)', after: .05, px: {} },
  { name: 'open-fell', at: '^drop\\|Did he believe', after: .3, px: {} },
  { name: 'open-walk', at: '^sneak\\|(?!Gulp took|That is your|Hold the|Oh no)', after: .05, px: {} },
  { name: 'open-sneak', at: '^sneak\\|Hold the button', after: 1.5, px: {} },
  { name: 'open-strip', at: '^licked\\|Click Gulp before', after: 2, px: {} },
  { name: 'open-run', at: '^chase\\|Space bar', after: 4, px: {} },
  { name: 'open-keys', at: '^scene\\|You made', after: .1, px: {} },
  { name: 'open-dance', at: '^show\\|Do what Gulp', after: 3, px: {} },
  { name: 'open-more', at: 'x-menu', size: [1366, 768], px: {} },
] };
