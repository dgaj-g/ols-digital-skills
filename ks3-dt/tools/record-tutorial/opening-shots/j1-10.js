module.exports = { title: 'The Packet Journey', parts: ['run1', 'keep1', 'run2', 'goose', 'keep2', 'x-menu'], shots: [
  { name: 'open-plan', at: '^start\\|Nan is', after: .3, marks: { job: '#job', choices: '#row' }, px: {strip: [16, 146, 142, 38], pick: [487, 444, 662, 68], barry: [343, 262, 106, 208]} },
  { name: 'open-pieces', at: '^start\\|Your message breaks', after: 1.5, px: {piece: [1172, 350, 76, 46], nan: [1077, 60, 550, 72], router: [758, 328, 84, 84], house: [215, 160, 140, 98]} },
  { name: 'open-wrong', at: '^start\\|New photo: ', after: .3, px: {photos: [1050, 128, 578, 82], strip: [16, 146, 668, 40]} },
  { name: 'open-send', at: '^run1\\|A ship is dropping', after: 12, marks: { job: '#job' }, px: {router: [916, 243, 90, 90], cut: [560, 200, 300, 56], nan: [1075, 120, 560, 66], again: [1413, 193, 214, 150], room: [8, 334, 512, 232]} },
  { name: 'open-ships', at: '^run2\\|.*ship', after: 6 },
  { name: 'open-street', at: '^keep1\\|The .* coming!', after: 1, marks: { job: '#job' }, px: {post: [393, 245, 96, 48], van: [250, 228, 74, 98], lady: [950, 208, 68, 94], house: [1471, 234, 166, 150], vans: [228, 490, 420, 72], cross: [1018, 508, 314, 48]} },
  { name: 'open-cables', at: '^goose\\|Good\\. #', after: .4, marks: { job: '#job' }, px: {left: [1030, 134, 296, 58], router: [90, 314, 84, 92], off: [1165, 240, 142, 92], up: [1443, 501, 181, 60], tea: [1364, 118, 270, 140]} },
  { name: 'open-goose', at: '^goose\\|A goose! It eats', after: .8, marks: { job: '#job' }, px: {on: [1030, 134, 296, 58], goose: [1395, 290, 100, 92], barry: [1118, 252, 64, 112], tea: [1485, 222, 118, 38]} },
  { name: 'open-rush', at: '^keep2\\|A digger', after: 1, px: {hole: [1135, 340, 120, 78], vans: [228, 490, 608, 72], cross: [1018, 508, 366, 48]} },
  { name: 'open-more', at: 'x-menu', size: [1366, 768], px: {tile: [1169, 211, 330, 174], end: [1373, 5, 240, 38]} },
] };
