/* J2 Lesson 6, Festival Planner: the pictures for the slides. */
const PAGE = 'platform/assets/headliner/hour.html', HASH = o => '#' + encodeURIComponent(JSON.stringify(o));
const cell = r => '[data-cell="' + r + '"]';
module.exports = { kind: 'page', title: 'Festival Planner', chunk: 'headliner', url: PAGE + '?at={at}' + HASH({ test: 1 }), ready: 'window.Hour', view: [1280, 800],
  panel: 'main', next: '.nothing',
  shots: [
    { name: 'message', at: 'story', before: [['wait', 9000]], until: 'Lumen', part: 'main .phone', pad: 8 },
    { name: 'numbers', at: 'numbers', until: 'everything I know', part: 'main .phone', pad: 8 },
    { name: 'sheet', at: 'c1-ask', until: 'Your turn', before: [['click', cell('D3')]], marks: { b3: cell('B3'), d3: cell('D3'), bar: '#fbar', panel: '.coach', hint: '.coach .btn.ghost, .coach .btn.stuck' } },
    { name: 'strip', at: 'c2-fill', until: 'little square', cut: [0, 0, 1280, 300], marks: { strip: '.rail' } },
    { name: 'guess', at: 'c1-predict', until: 'Guess first', part: '.coach', pad: 8, marks: { opts: '.opts' } },
    { name: 'copy', at: 'c2-fill', until: 'little square', before: [['click', cell('D3')]], cut: [0, 60, 1280, 420], marks: { d3: cell('D3'), fill: '[data-act="fill"]' } },
    { name: 'if', at: 'c3-show', until: 'IF is a kind', part: '.coach', pad: 8, marks: { demo: '.coach .demo' } },
    { name: 'call', at: 'c4-q1', until: '30 a ticket', part: '.coach', pad: 8 },
    { name: 'pin', at: 'c5-why', until: 'The rate must not move', before: [['js', "(function(){var M=Hour.book.sheet('merch');M.set('C3','=B3*(1+B1)');M.fillDown('C3','C6');Hour.go(Hour.ids().indexOf('c5-why'));})()"], ['wait', 500]], cut: [0, 80, 1280, 366], marks: { bar: '#fbar', b1: cell('B1'), c4: cell('C4') } },
    { name: 'free', chunk: 'free', url: PAGE + '?x=0' + HASH({ test: 1, stage: 'free' }), marks: { panel: '.coach', stuck: '.btn.stuck' } },
  ] };
