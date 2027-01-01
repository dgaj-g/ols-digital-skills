module.exports = { title: 'Poster Design', parts: ['tug', 'words', 'rush', 'night', 'prank', 'end', 'door', 'mine', 'x-menu'], shots: [
  { name: 'open-drive', at: '^start\\|.*one point for every', after: .05, px: {orla: [45, 552, 795, 294], engine: [73, 744, 275, 70], board: [890, 271, 322, 170], stuck: [1375, 77, 246, 61]} },
  { name: 'open-result', at: '^start\\|.*driver has only', after: .3 },
  { name: 'open-dogs', at: '^tug\\|# of # dogs look', after: 1.5, px: {count: [1272, 104, 356, 54], asks: [1272, 248, 356, 344], sausage: [1275, 782, 352, 88], board: [460, 325, 780, 390], undo: [450, 113, 80, 45]} },
  { name: 'open-words', at: '^words\\|A NOTE FROM ORLA', after: .3, px: {tools: [6, 112, 106, 505], designs: [135, 150, 275, 435], note: [1330, 150, 293, 294], test: [1330, 460, 293, 59], layers: [1322, 530, 308, 212], board: [460, 313, 830, 416], stuck: [1008, 110, 214, 50]} },
  { name: 'open-van', at: '^rush\\|MAKE IT FIT A phone.*Lovely', after: .3, px: {clock: [447, 182, 225, 105], fit: [1326, 100, 302, 262], orla: [1326, 368, 302, 186], load: [1326, 562, 302, 66], board: [687, 183, 380, 675]} },
  { name: 'open-shadow', at: '^night\\|MILL ROAD', after: 2, px: {cars: [1330, 210, 295, 66], stopped: [1322, 266, 310, 112], board: [440, 163, 872, 717], colour: [135, 395, 285, 145]} },
  { name: 'open-sid', at: '^prank\\|# of # put right', after: .3, px: {count: [1322, 104, 308, 86], says: [1330, 195, 292, 110], layers: [1326, 390, 302, 430], board: [460, 313, 830, 415]} },
  { name: 'open-door', at: '^door\\|WALTER', after: 1, px: {job: [1330, 120, 300, 165], idea: [1330, 313, 292, 58], hang: [1330, 384, 292, 58]} },
  { name: 'open-duke', at: '^mine\\|MAKE IT MOVE', after: 1, px: {animate: [620, 112, 92, 42], arrive: [130, 128, 295, 314], job: [1330, 145, 292, 182], on: [1330, 393, 292, 60], play: [718, 112, 92, 42]} },
  { name: 'open-more', at: 'x-menu', size: [1366, 768], px: {tile: [140, 206, 445, 260], machine: [368, 476, 445, 260], end: [1373, 5, 240, 38]} },
] };
