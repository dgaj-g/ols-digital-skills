/* engine.js: the games in More to try and their marks (bronze, silver, gold). No page in here.
   m = [silver, gold]; bronze is for finishing one go. */
(function (g) {
  var X = [
    { id: 'draw', t: 'Draw the cable!', d: 'Barry is racing along behind you.', m: [200, 330] },
    { id: 'up', t: 'Keep it up!', d: 'Let the pieces land in number order.', m: [20, 30] },
    { id: 'tangle', t: 'Jump the wave!', d: 'A signal is running down the cable.', m: [45, 90] },
    { id: 'puffin', t: 'Puffin post', d: 'Drop each letter on the right address.', m: [7, 10] },
    { id: 'goose', t: 'Be the goose!', d: 'Bite the cables. Put the party out.', m: [20, 45] },
    { id: 'rope', t: 'The tightrope', d: 'Carry the cake. Mind the goose.', m: [120, 175] },
    { id: 'ship', t: 'Hook the cable!', d: 'Join it before the sharks eat it.', m: [180, 300] },
    { id: 'photo', t: 'Photo hunt!', d: 'Snap the party. Nan is waiting.', m: [250, 420] },
    { id: 'swing', t: 'Swing, Barry!', d: 'Router to router, on a rope.', m: [250, 420] },
    { id: 'door', t: 'Slam the door!', d: 'Let in only your own packets.', m: [80, 150] }
  ];
  g.E = { X: X, by: function (id) { return X.filter(function (x) { return x.id === id; })[0]; },
    stars: function (id, best) { var x = g.E.by(id); return best == null ? 0 : best >= x.m[1] ? 3 : best >= x.m[0] ? 2 : 1; } };
})(typeof window !== 'undefined' ? window : module.exports);
