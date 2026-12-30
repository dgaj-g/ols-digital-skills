/* engine.js: the games in More to try and their marks (silver, gold; bronze is for scoring at all). No page in here.
   low: 1 means a smaller number is better. The same numbers are in game/p11.js. */
(function (g) {
  var X = [
    { id: 'boats', t: 'All aboard!', d: 'Throw every cat into a boat before they sail.', b: 'Best: {n} points', m: [24, 45] },
    { id: 'copy', t: 'Copycats', d: 'Make your cat move just like the boss cat.', b: 'Best: {n} copied', m: [9, 16] },
    { id: 'dark', t: 'In the dark', d: 'Five ghost rides. No seconds on the track.', b: 'Best: {n} scream points', m: [280, 460] },
    { id: 'boards', t: 'Boing!', d: 'Bounce the cats across. Three wet cats ends it.', b: 'Best: {n} cats', m: [12, 24] },
    { id: 'rush', t: 'Busload!', d: 'They all want something. Send each cat to the right place, fast.', b: 'Best: {n} cats', m: [14, 26] },
    { id: 'gold', t: 'Hat trick', d: 'Twelve goes at the Golden Hat. The wall moves.', b: 'Best: {n} of 12', m: [3, 6] }
  ];
  g.E = { X: X, by: function (id) { return X.filter(function (x) { return x.id === id; })[0]; },
    better: function (id, a, b) { if (a == null) return b; if (b == null) return a; return g.E.by(id).low ? Math.min(a, b) : Math.max(a, b); },
    stars: function (id, best) { var x = g.E.by(id); if (!(best > 0)) return 0; return x.low ? (best <= x.m[1] ? 3 : best <= x.m[0] ? 2 : 1) : best >= x.m[1] ? 3 : best >= x.m[0] ? 2 : 1; } };
})(typeof window !== 'undefined' ? window : module.exports);
