/* engine.js: the games in More to try and their marks (silver, gold; bronze is for scoring at all). No page in here.
   low: 1 means a smaller number is better. */
(function (g) {
  var X = [
    { id: 'mirror', t: 'The magic mirror', d: 'Make your page match the one in the mirror.', b: 'Best: {n} mirrors', m: [5, 9] },
    { id: 'rush', t: 'Rush hour', d: 'Everybody at once, and they ask in web code.', b: 'Best: {n} guests', m: [15, 30] },
    { id: 'bonk', t: 'Smack the witch', d: 'She is after your sign again. Bonk her with it.', b: 'Best: {n} bonks', m: [6, 11] },
    { id: 'boo', t: 'Boo!', d: 'Hide the sign in the sky. Then scare her.', b: 'Best: {n} boos', m: [8, 16] },
    { id: 'tricks', t: 'Every trick', d: 'The door knows 14 tricks. Can you find them all?', b: 'Found: {n} of 14', m: [9, 14] },
    { id: 'town', t: 'Somewhere new', d: 'Open another place, with a new look and new guests.', b: 'Most guests: {n} of 14', m: [11, 14] }
  ];
  g.E = { X: X, by: function (id) { return X.filter(function (x) { return x.id === id; })[0]; },
    better: function (id, a, b) { if (a == null) return b; if (b == null) return a; return g.E.by(id).low ? Math.min(a, b) : Math.max(a, b); },
    stars: function (id, best) { var x = g.E.by(id); if (!(best > 0)) return 0; return x.low ? (best <= x.m[1] ? 3 : best <= x.m[0] ? 2 : 1) : best >= x.m[1] ? 3 : best >= x.m[0] ? 2 : 1; } };
})(typeof window !== 'undefined' ? window : module.exports);
