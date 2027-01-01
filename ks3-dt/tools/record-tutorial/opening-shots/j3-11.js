/* Prototype Sprint: the pictures on the opening and the stop-and-look slides */
module.exports = { title: 'Prototype Sprint', width: 1180, parts: ['hunt', 'cut', 'chase', 'club', 'x-menu'], shots: [
  { name: 'open-box', at: '^start\\|Mrs Pringle is pulling', after: 3, px: {job: [10, 60, 345, 162], left: [1405, 52, 228, 112], type: [610, 442, 425, 68]} },
  { name: 'open-ask', at: '^hunt\\|Bridie wants to know', after: .4, px: {sure: [1120, 52, 368, 122], queue: [1140, 195, 370, 255], out: [300, 300, 160, 140]} },
  { name: 'open-torch', at: '^hunt\\|Torch', after: .6, px: {sure: [1120, 52, 368, 122]} },
  { name: 'open-ear', at: '^hunt\\|Ssh', after: .5, px: {} },
  { name: 'open-card', at: '^hunt\\|You have the card', after: .1, px: {} },
  { name: 'open-two', at: '^hunt\\|\\w+ and \\w+ are both asking', after: .3, px: {bars: [1140, 195, 370, 255]} },
  { name: 'open-slope', at: '^hunt\\|The floor is sloping', after: .4, px: {} },
  { name: 'open-hole', at: '^cut\\|Cut a hole', after: 2.5, px: {card: [1025, 58, 232, 62], inside: [1262, 58, 230, 62]} },
  { name: 'open-light', at: '^cut\\|Mrs Pringle is coming', after: .8, px: {} },
  { name: 'open-low', at: '^cut\\|That one is very low', after: .6, px: {} },
  { name: 'open-many', at: '^cut\\|Eighteen hands', after: 2, px: {} },
  { name: 'open-push', at: '^chase\\|The stairs by', after: 6, px: {cards: [745, 48, 790, 112], extra: [195, 458, 300, 52], left: [1085, 458, 270, 52]} },
  { name: 'open-jump', at: '^chase\\|Club night by', after: 4, px: {cards: [450, 48, 1090, 112], jump: [1400, 442, 182, 64]} },
  { name: 'open-which', at: '^club\\|Which one is she', after: .4, px: {caught: [1025, 48, 465, 98], tools: [505, 438, 662, 68]} },
  { name: 'open-say', at: '^club\\|Read what is on', after: .6, px: {} },
  { name: 'open-more', at: 'x-menu', size: [1366, 768], px: {end: [1362, 2, 260, 54], tile: [1155, 155, 360, 212]} },
] };
