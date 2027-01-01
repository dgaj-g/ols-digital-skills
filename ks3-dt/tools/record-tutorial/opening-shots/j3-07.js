/* J3 Lesson 7, Teach It To See: the pictures for the slides. A robot pupil draws; each picture is taken when its `on` is true. */
const PAGE = 'platform/assets/see/hour.html?f=new-fast', FIRST = PAGE + '#' + encodeURIComponent(JSON.stringify({ first: 1 }));
module.exports = { kind: 'page', title: 'Teach It To See', chunk: 'see', url: PAGE, ready: 'window.App && App.info && document.getElementById("job").textContent.length > 5', view: [960, 600], pair: ['sun', 'fish'],
  panel: '#job, #stage, #side, #help', next: '.nothing',
  shots: [
    { name: 'noidea', cut: [0, 0, 960, 575], marks: { thinks: '#side .card' }, chunk: 'see-first', url: FIRST, on: "i.scr === 'about' && ink" },
    { name: 'pick', cut: [0, 0, 720, 360], px: {}, on: "i.scr === 'p-pick' && (s.pk || []).length === 1" },
    { name: 'teach', px: {thinks: [805, 252, 800, 276]}, marks: { pause: '#pauseBtn', stuck: '#helpBtn' }, on: "i.scr === 't-teach' && i.draw === 'sun' && s.cls[0].ex.length === 2 && ink" },
    { name: 'help', marks: { got: '#helpClose', here: '#tag' }, on: "i.scr === 't-teach' && i.draw === 'fish' && s.cls[1].ex.length === 0 && !ink", before: [['js', 'App.help(true)'], ['wait', 2500]], after: [['js', 'App.help(false)']] },
    { name: 'test', cut: [0, 0, 960, 575], marks: { thinks: '#side .card' }, on: "i.scr === 't-test' && i.shown" },
    { name: 'learned', cut: [0, 0, 960, 520], on: "i.scr === 't-sum'" },
    { name: 'who', cut: [0, 0, 720, 300], on: "i.scr === 'f-who'" },
    { name: 'swap', on: "i.scr === 'f-1' && !ink && !i.shown" },
    { name: 'cat', on: "i.scr === 's-cat' && !ink && !i.shown" },
    { name: 'line', cut: [0, 0, 960, 575], px: { numbers: [720, 316, 690, 92] }, on: "i.scr === 's-line' && !s.line" },
    { name: 'card', px: { names: [100, 318, 680, 152], weak: [66, 674, 1484, 250] }, on: "i.scr === 'c-card'" },
    { name: 'more', marks: { end: '#endBtn' }, px: { tile: [1200, 254, 374, 234] }, on: "i.scr === 'x-menu'" },
  ] };
