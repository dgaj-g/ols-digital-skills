/* engine.js: the games in More to try and their marks (silver, gold; bronze is for scoring at all). No page in here.
   low: 1 means a smaller number is better. */
(function (g) {
  var X = [
    { id: 'run', t: 'Run for ever', d: 'Gulp is behind you. How far can you get?', b: 'Best: {n} steps', m: [150, 350] },
    { id: 'sticky', t: 'Sticky ball', d: 'Roll up everything, and then roll up Gulp.', b: 'Best: {n} things', m: [45, 100] },
    { id: 'cake', t: 'Cake tower', d: 'Build a cake faster than Gulp can eat it.', b: 'Best: {n} layers', m: [12, 30] },
    { id: 'climb', t: 'The endless throat', d: 'Jump up his throat. How high can you get?', b: 'Best: {n} steps', m: [35, 60] },
    { id: 'free', t: 'Your own film', d: 'Any film you like, shown to your friends.', b: 'Dares done: {n} of 8', m: [4, 8] }
  ];
  g.E = { X: X, by: function (id) { return X.filter(function (x) { return x.id === id; })[0]; },
    better: function (id, a, b) { if (a == null) return b; if (b == null) return a; return g.E.by(id).low ? Math.min(a, b) : Math.max(a, b); },
    stars: function (id, best) { var x = g.E.by(id); if (!(best > 0)) return 0; return x.low ? (best <= x.m[1] ? 3 : best <= x.m[0] ? 2 : 1) : best >= x.m[1] ? 3 : best >= x.m[0] ? 2 : 1; } };
})(typeof window !== 'undefined' ? window : module.exports);
