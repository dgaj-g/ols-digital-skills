/* engine.js: the games in More to try and their marks (bronze, silver, gold). No page in here.
   m = [silver, gold]; bronze is for finishing one go. */
(function (g) {
  var X = [
    { id: 'tin', t: 'The biscuit tin', d: 'Creep up while she hums. Freeze when she stops.', m: [6, 12] },
    { id: 'knight', t: 'The knight’s jump', d: 'Jump like a knight. Beat the broom.', m: [22, 40] },
    { id: 'flick', t: 'Flick chess', d: 'Flick her pieces off. She does not wait her turn.', m: [8, 20] },
    { id: 'bus', t: 'The poster on the bus', d: 'The bus drives past. Draw the poster from memory.', m: [300, 420] },
    { id: 'plates', t: 'Spinning plates', d: 'Keep up what people need. Let the rest fall.', m: [13, 17] },
    { id: 'flat', t: 'Hands off!', d: 'Print your poster before Mrs Pringle spoils it.', m: [24, 34] },
    { id: 'bell', t: 'Ask Gerry', d: 'You cannot see. Ring the bell and he points.', m: [5, 8] },
    { id: 'cutting', t: 'Eighteen hands', d: 'Cut holes and save the cardboard.', m: [45,55] },
    { id: 'corridor', t: 'The corridor again', d: 'Beat Mrs Pringle to the stage.', m: [18,28] },
    { id: 'hide', t: 'One more look', d: 'They turn the box. They shake it. Hang on!', m: [9, 16] },
    { id: 'lid', t: 'Keep the lid down', d: 'Fool all seven in 45 seconds.', m: [5, 7] }
  ];
  g.E = { X: X, by: function (id) { return X.filter(function (x) { return x.id === id; })[0]; },
    stars: function (id, best) { var x = g.E.by(id); return best == null ? 0 : best >= x.m[1] ? 3 : best >= x.m[0] ? 2 : 1; } };
})(typeof window !== 'undefined' ? window : module.exports);
