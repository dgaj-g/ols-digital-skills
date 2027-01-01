/* Web Design 2, "Hold On to Your Hats!": the pictures on the opening and the stop-and-look slides */
module.exports = { title: 'Web Design 2', width: 1180, parts: ['ride', 'board', 'fling', 'signs', 'ghost', 'toms', 'phone', 'queenie', 'heist', 'own', 'x-menu'], shots: [
  { name: 'open-pier', at: '^ride\\|This is Tuppence', after: .5, px: {panel: [964, 243, 574, 143]} },
  { name: 'open-wheel', at: '^ride\\|The number is the seconds', after: 1.5, px: {help: [1425, 57, 200, 50], panel: [965, 243, 570, 143], clock: [763, 58, 226, 46], happy: [1003, 58, 420, 46]} },
  { name: 'open-throw', at: '^ride\\|Pinch the thief', after: 1, px: {letgo: [558, 630, 228, 82], flags: [1370, 600, 222, 80]} },
  { name: 'open-board', at: '^board\\|When a cat steps', after: 1.5, px: {panel: [511, 178, 714, 142], across: [1003, 58, 420, 46]} },
  { name: 'open-boat', at: '^fling\\|This boat is far', after: .5, px: {letgo: [500, 438, 150, 80], boat: [1130, 500, 212, 188]} },
  { name: 'open-signs', at: '^signs\\|Read what each cat', after: 1, px: {panel: [328, 309, 384, 114], pinch: [523, 478, 104, 130]} },
  { name: 'open-ghost', at: '^ghost\\|You are the ghosts', after: 1, px: {panels: [225, 115, 1365, 196], boo: [722, 630, 196, 82]} },
  { name: 'open-toms', at: '^toms\\|Pinch is throwing tom', after: 1, px: {hits: [1216, 58, 200, 46], pinch: [1490, 468, 96, 158]} },
  { name: 'open-squeeze', at: '^phone\\|Pinch is throwing hats', after: 1.5, px: {rule: [1011, 117, 556, 137], handle: [1008, 370, 58, 196]} },
  { name: 'open-scooter', at: '^queenie\\|Go fast to jump', after: 2.5, px: {gap: [693, 425, 158, 100], boat: [770, 58, 240, 46]} },
  { name: 'open-golden', at: '^heist\\|Get Tuppence', after: .5, px: {panels: [155, 120, 1092, 196], go: [1488, 368, 108, 84]} },
  { name: 'open-yours', at: '^own\\|This pier is all yours', after: 2, px: {panel: [1122, 119, 512, 368], tray: [5, 686, 1112, 76]} },
  { name: 'open-day', at: '^own\\|You are open', after: 3, px: {hats: [1107, 58, 150, 46], thief: [724, 620, 92, 48]} },
  { name: 'open-more', at: 'x-menu', size: [1366, 768], px: {end: [1416, 2, 204, 42], tile: [1050, 203, 456, 276]} },
] };
