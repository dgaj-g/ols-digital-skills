/* Film Trailer: the pictures on the opening and the stop-and-look slides */
module.exports = { title: 'Film Trailer', width: 1180, parts: ['street', 'chop', 'dare', 'scary', 'beat', 'words', 'mine', 'poster', 'duel', 'trailer', 'x-menu'], shots: [
  { name: 'open-popcorn', at: '^start\\|Nora needs', after: 2, px: {clock: [1192, 55, 247, 64], cannon: [735, 295, 225, 210]} },
  { name: 'open-street', at: '^street\\|Someone is shouting', after: .3, px: {clips: [86, 402, 1468, 104], clock: [1192, 55, 247, 64]} },
  { name: 'open-slice', at: '^chop\\|Slice adverts', after: 3, px: {} },
  { name: 'open-trim', at: '^chop\\|Trim off', after: 1, px: {} },
  { name: 'open-hold', at: '^dare\\|What is he hiding', after: .3, px: {} },
  { name: 'open-dez', at: '^scary\\|Pick four clips', after: .3, px: {slots: [344, 259, 954, 132], clock: [1192, 55, 247, 64]} },
  { name: 'open-dark', at: '^scary\\|Hold Space to make it dark\\. Let go when his', after: .8, px: {} },
  { name: 'open-beat', at: '^beat\\|Hit the notes', after: .3, px: {} },
  { name: 'open-words', at: '^words\\|Shot', after: 1, px: {} },
  { name: 'open-button', at: '^mine\\|Keep Button', after: 1.5, px: {shots: [412, 402, 816, 104], him: [1332, 228, 95, 172], clock: [1192, 55, 247, 64]} },
  { name: 'open-poster', at: '^poster\\|Make it', after: .3, px: {tools: [790, 322, 834, 128], up: [1280, 382, 147, 68], clock: [1192, 55, 247, 64]} },
  { name: 'open-van', at: '^poster\\|Move your words', after: .3, px: {} },
  { name: 'open-name', at: '^duel\\|Click your four', after: .3, px: {} },
  { name: 'open-trailer', at: '^trailer\\|Make them', after: .3, px: {strip: [41, 302, 1094, 94], clips: [6, 404, 1628, 100], panel: [1068, 112, 568, 160], test: [1080, 216, 206, 46], open: [1290, 216, 158, 46], clock: [1192, 55, 247, 64]} },
  { name: 'open-people', at: '^trailer\\|Watch the people', after: 1.5, px: {} },
  { name: 'open-more', at: 'x-menu', size: [1366, 768], px: {end: [1368, 2, 248, 50], tile: [1048, 202, 458, 274]} },
] };
