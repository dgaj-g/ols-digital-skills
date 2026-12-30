/* engine.js: the games in More to try and their marks (silver, gold; bronze is for scoring at all). No page in here.
   low: 1 means a smaller number is better. */
(function (g) {
  var X = [
    { id: 'duel', t: 'Beat the swan', d: 'Glue the story down before he spoils the ending.', b: 'Endings won: {n} of 3', m: [2, 3] },
    { id: 'guess', t: 'No words allowed', d: 'Can a stranger tell what is going on?', b: 'Best: {n} of 6 pictures', m: [4, 6] },
    { id: 'bus', t: 'The late bus', d: 'The same three readers. They are braver now.', b: 'Best: {n} of 30', m: [20, 27] },
    { id: 'big', t: 'The big rubber', d: 'No four o’clock this time. How long can you last?', b: 'Best: {n} seconds', m: [60, 100] },
    { id: 'kevin', t: 'Kevin’s own comic', d: 'He has been up there for years. What does he think?', b: 'Things in it: {n}', m: [8, 12] },
    { id: 'swan', t: 'The swan’s own page', d: 'He says it is time for a better star.', b: 'Things in it: {n}', m: [8, 12] }
  ];
  g.E = { X: X, by: function (id) { return X.filter(function (x) { return x.id === id; })[0]; },
    better: function (id, a, b) { if (a == null) return b; if (b == null) return a; return g.E.by(id).low ? Math.min(a, b) : Math.max(a, b); },
    stars: function (id, best) { var x = g.E.by(id); if (!(best > 0)) return 0; return x.low ? (best <= x.m[1] ? 3 : best <= x.m[0] ? 2 : 1) : best >= x.m[1] ? 3 : best >= x.m[0] ? 2 : 1; } };
})(typeof window !== 'undefined' ? window : module.exports);
