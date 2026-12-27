/* engine.js: the games in More to try and their marks (silver, gold; bronze is for scoring at all). No page in here.
   m = [silver, gold]; bronze is for any score above 0. */
(function (g) {
  var X = [
    { id: 'climb', t: 'Tower climb', d: 'Better badges bounce you higher. Mind the thief!', m: [300, 550] },
    { id: 'dot', t: 'Save all eight', d: 'Stop the worm before anybody gets it.', m: [5, 7] },
    { id: 'fence', t: 'Fence them in', d: 'Box the worms in before they reach your friends.', m: [200, 500] },
    { id: 'cannon', t: 'Fly!', d: 'Fire your creature across the town.', m: [700, 1000] },
    { id: 'roll', t: 'Roll them up!', d: 'Roll over small worms. Run from big ones.', m: [400, 850] },
    { id: 'pipe', t: 'Big air!', d: 'Spin your tricks to cheer up the ill neighbours.', m: [400, 800] },
    { id: 'blanket', t: 'Catch them!', d: 'Bounce the neighbours to safety.', m: [8, 16] },
    { id: 'bump', t: 'Shove off!', d: "Knock the worms off Dot's tray.", m: [15, 28] },
    { id: 'roofs', t: 'Over the roofs', d: 'Jump the gaps. The worms are behind you.', m: [600, 1100] },
    { id: 'lift', t: 'Airlift!', d: 'Fly ill friends out before it spreads.', m: [350, 750] }
  ];
  g.E = { X: X, by: function (id) { return X.filter(function (x) { return x.id === id; })[0]; },
    stars: function (id, best) { var x = g.E.by(id); return !(best > 0) ? 0 : best >= x.m[1] ? 3 : best >= x.m[0] ? 2 : 1; } };
})(typeof window !== 'undefined' ? window : module.exports);
