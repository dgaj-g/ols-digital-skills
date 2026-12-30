/* engine.js: the games in More to try and their marks (silver, gold; bronze is for scoring at all). No page in here.
   low: 1 means a smaller number is better. */
(function (g) {
  var X = [
    { id: 'beat', t: 'Dance for ever', d: 'The tune gets faster. Keep the street dancing.', b: 'Best: {n} seconds', m: [55, 90] },
    { id: 'dare', t: 'How late dare you?', d: 'A new film, and the big moment comes sooner.', b: 'Best: {n} trailers', m: [5, 10] },
    { id: 'scary', t: 'Big Dez is back', d: 'Scare him with a girl and her dog.', b: 'Best scream: {n} of 100', m: [82, 95] },
    { id: 'duel', t: 'Name it for ever', d: 'MegaMax never stops. Keep your name on your clips.', b: 'Best: {n} names', m: [20, 40] },
    { id: 'trailer', t: 'The film that never was', d: 'Mix both films into a new one.', b: 'Best: {n} tickets', m: [30, 34] }
  ];
  g.E = { X: X, by: function (id) { return X.filter(function (x) { return x.id === id; })[0]; },
    better: function (id, a, b) { if (a == null) return b; if (b == null) return a; return g.E.by(id).low ? Math.min(a, b) : Math.max(a, b); },
    stars: function (id, best) { var x = g.E.by(id); if (!(best > 0)) return 0; return x.low ? (best <= x.m[1] ? 3 : best <= x.m[0] ? 2 : 1) : best >= x.m[1] ? 3 : best >= x.m[0] ? 2 : 1; } };
})(typeof window !== 'undefined' ? window : module.exports);
