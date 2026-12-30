/* engine.js: the games in More to try and their marks (silver, gold; bronze is for scoring at all). No page in here.
   low: 1 means a smaller number is better. */
(function (g) {
  var X = [
    { id: 'pepper', t: 'Pepper’s turn', d: 'New sausage tricks. Can you win all six dogs?', b: 'Best: {n} of 6 dogs', m: [4, 6] },
    { id: 'sid', t: 'Sid wants a bad board', d: 'Make the worst board in town, on purpose.', b: 'Sneaky tricks: {n} of 5', m: [3, 5] },
    { id: 'dawn', t: 'Sid is back', d: 'Five mornings. Beat the bus every time.', b: 'Best: {n} of 5 mornings', m: [3, 5] },
    { id: 'job', t: 'The job machine', d: 'Spin for a mad customer, and make their board.', b: 'Boards made: {n}', m: [2, 5] },
    { id: 'long', t: 'The long road', d: 'Read the boards. Three misses and you stop.', b: 'Best: {n} boards', m: [12, 25] }
  ];
  g.E = { X: X, by: function (id) { return X.filter(function (x) { return x.id === id; })[0]; },
    better: function (id, a, b) { if (a == null) return b; if (b == null) return a; return g.E.by(id).low ? Math.min(a, b) : Math.max(a, b); },
    stars: function (id, best) { var x = g.E.by(id); if (!(best > 0)) return 0; return x.low ? (best <= x.m[1] ? 3 : best <= x.m[0] ? 2 : 1) : best >= x.m[1] ? 3 : best >= x.m[0] ? 2 : 1; } };
})(typeof window !== 'undefined' ? window : module.exports);
