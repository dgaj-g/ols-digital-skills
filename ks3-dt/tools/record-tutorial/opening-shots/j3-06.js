/* J3 Lesson 6, Data Newsroom (The Night Desk): the pictures for the slides. */
const PAGE = 'platform/assets/nightdesk/hour.html', HASH = o => '#' + encodeURIComponent(JSON.stringify(o));
module.exports = { kind: 'page', title: 'Data Newsroom', chunk: 'nightdesk', url: PAGE + '?at={at}' + HASH({ test: 1 }), ready: 'window.Hour', view: [1100, 740],
  panel: '#hour', next: '.nothing',
  shots: [
    { name: 'message', at: 'story', before: [['wait', 9500]], until: 'SPIKE means', part: '.phone', pad: 8 },
    { name: 'table', at: 'tour', until: 'Each row is one person', cut: [18, 306, 612, 270] },
    { name: 'rule', at: 'c1-show', before: [['wait', 4500]], until: 'Showing 18 of 60', cut: [16, 118, 1072, 330], marks: { box: '#qbox', count: '.count', demo: '.coach .demo' } },
    { name: 'stamped', at: 'c1-stampshow', before: [['wait', 1500]], until: 'too few people', part: '.coach', pad: 8 },
    { name: 'stamps', at: 'c1-stamp', until: 'Stamp the sleep headline', part: '.coach', pad: 8, marks: { two: '.stamps' } },
    { name: 'desk', view: [900, 760], at: 'c1-ask', until: 'Keep only the people', cut: [0, 0, 900, 520], marks: { pause: '[data-act="pause"]', stuck: '#helpBtn', hint: '[data-act="hint"]', ask: '.coach p.ask', job: '#job', box: '#qbox', run: '[data-act="run"]' } },
    { name: 'help', view: [900, 760], at: 'c1-ask', until: 'Keep only the people', before: [['click', '#helpBtn'], ['wait', 900]], cut: [0, 0, 900, 420] },
    { name: 'hints', at: 'c1-ask', until: 'Hint 1', before: [['click', '[data-act="hint"]'], ['wait', 300]], part: '.coach', pad: 8 },
    { name: 'and', at: 'c2-show', before: [['wait', 4500]], until: 'Showing 3 of 60', cut: [16, 118, 1072, 210], marks: { demo: '.coach .demo', count: '.count' } },
    { name: 'between', at: 'c3-show', before: [['wait', 4500]], until: 'BETWEEN keeps', part: '.coach', pad: 8, marks: { demo: '.coach .demo' } },
    { name: 'or', at: 'c4-show', before: [['wait', 4500]], until: 'OR keeps', part: '.coach', pad: 8, marks: { demo: '.coach .demo' } },
    { name: 'not', at: 'c5-show', before: [['wait', 4500]], until: 'NOT flips', part: '.coach', pad: 8, marks: { demo: '.coach .demo' } },
    { name: 'clock', at: 'c6-ring', before: [['wait', 1500]], until: 'three minutes', cut: [180, 122, 740, 190], marks: { start: '.scene .btn' } },
    { name: 'late', chunk: 'free', url: PAGE + '?late=1' + HASH({ test: 1, stage: 'free' }), until: 'Fionn left more work', cut: [0, 60, 1100, 310], marks: { tiles: '.tiles', leave: '[data-act="late-finish"]' } },
  ] };
