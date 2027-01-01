/* Film Trailer: the pictures on the opening and the stop-and-look slides */
module.exports = { title: 'Film Trailer', width: 1180, parts: ['street', 'chop', 'dare', 'scary', 'beat', 'words', 'mine', 'poster', 'duel', 'trailer', 'x-menu'], shots: [
  { name: 'open-popcorn', at: '^start\\|Nora needs', after: 2, px: {} },
  { name: 'open-street', at: '^street\\|Someone is shouting', after: .3, px: {} },
  { name: 'open-slice', at: '^chop\\|Slice adverts', after: 3, px: {} },
  { name: 'open-trim', at: '^chop\\|Trim off', after: 1, px: {} },
  { name: 'open-hold', at: '^dare\\|What is he hiding', after: .3, px: {} },
  { name: 'open-dez', at: '^scary\\|Pick four clips', after: .3, px: {} },
  { name: 'open-dark', at: '^scary\\|Hold Space to make it dark\\. Let go when his', after: .8, px: {} },
  { name: 'open-beat', at: '^beat\\|Hit the notes', after: .3, px: {} },
  { name: 'open-words', at: '^words\\|Shot', after: 1, px: {} },
  { name: 'open-button', at: '^mine\\|Keep Button', after: 1.5, px: {} },
  { name: 'open-poster', at: '^poster\\|Make it', after: .3, px: {} },
  { name: 'open-van', at: '^poster\\|Move your words', after: .3, px: {} },
  { name: 'open-name', at: '^duel\\|Click your four', after: .3, px: {} },
  { name: 'open-trailer', at: '^trailer\\|Make them', after: .3, px: {} },
  { name: 'open-people', at: '^trailer\\|Watch the people', after: 1.5, px: {} },
  { name: 'open-more', at: 'x-menu', size: [1366, 768], px: {} },
] };
