/* THE OPERATION · mechanic 2 · the plain strings (never a joke inside, 289e). Patients, parts and jokes come from op/lines.js. */
(function (root) {
  var L = root.LINES || (typeof require !== 'undefined' ? require('./lines.js') : null);
  L.jobs = { /* the child's words for each job: card = what she picks, line = the chart sentence (DFM 320). {part} = the part name in bold */
    mem:   { card: 'Remembers what {pro} is doing right now',   line: '{His} {part} remembers what {pro} is doing right now.' },
    drive: { card: 'Keeps {his} files, even when {pro} is off', line: '{His} {part} keeps {his} files, even when {pro} is off.' },
    cpu:   { card: 'Does all {his} thinking',                   line: '{His} {part} does all {his} thinking.' },
    gpu:   { card: 'Draws the picture on {his} screen',         line: '{His} {part} draws the picture on {his} screen.' },
    fan:   { card: 'Stops {him} getting too hot',               line: '{His} {part} stops {him} getting too hot.' },
    psu:   { card: 'Brings the electricity in from the wall',   line: '{His} {part} brings the electricity in from the wall.' },
    board: { card: 'Joins all the other parts together',        line: '{His} {part} joins all the other parts together.' }
  };
  L.ui2 = {
    door: ['This is {me}. {Pro} is a computer.',
           'Seven parts inside {him} each do one job. Nobody has written down which part does what.',
           'Click a part to take it out. See what goes wrong. Fill in {his} chart.'],
    begin: 'Begin the operation',
    together: '{p} is at the same table. You work on {me} together.',
    team: 'You are {p}.',
    teamWith: '{p} works with you.', /* V108 (T1): the tour step 'You are X. Y works with you.' keeps to 10 words */
    teamWith3: '{p} and {q} work on {me} with you.',
    teamAlone: 'You work alone on {me}.',
    tour: [
      { at: 'facecol', say: 'This is {me}. Watch {his} face. Read what {pro} says.' },
      { at: 'case',    say: '{His} parts are inside. Click one to take it out.' },
      { at: 'chart',   say: 'This is {his} chart. Every job you find goes here.' },
      { at: 'team',    say: '' },
      { at: 'strip',   say: '', pair: true },
      { at: 'bar',     say: 'This line always tells you what to do next.' }
    ],
    /* 31 Dec 2026 clarity: the help while the job cards are open (it used to replay the tour of the table) */
    tourCards: [
      { at: 'cardpic',  say: 'Look at the part. Read what {me} said.' },
      { at: 'cardlist', say: 'Which job stopped? Click that card.' }
    ],
    tourBoard: [
      { at: 'cardpic',  say: 'This part stays in. Read what {me} said.' },
      { at: 'cardlist', say: 'Click the job that matches {his} words.' }
    ],
    heard: '{me} says:',
    tourStrip: 'This shows what {p} is doing right now.',
    tourStrip3: 'This shows what {p} and {q} are doing.', /* V108 (T1): 10 words with two callsigns */
    teamTrio: 'You are {s}, with {p} and {q}.', /* V108 (T1): the team step of a three in 10 words (three callsigns are 6) */
    tourStep: 'Step {n} of {t}',
    tourNext: 'Next',
    tourStart: 'Start',
    tourAgain: 'Show me around again',
    together3: '{p} and {q} are at the same table. You work on {me} together.',
    alone: 'You work alone on {me}.',
    pull: 'Click a part to take it out.',
    card: 'Read what {me} said. Then click the job this part did.',
    cardBoard: 'That one stays in. Read what {me} said. Then click its job.',
    again: 'Not that one. Read what {me} says. Click another job card.',
    told: '{me} told you the job. It is written on the chart.',
    wait: 'Your partner has the last part. If they take over a minute, it goes back in.',
    /* V114 J1-A: a part held over a minute while she had nothing to take went back in */
    freed: '{p} took over a minute, so the part went back in. Click it to take it out.',
    freedMine: 'You took over a minute, so the part went back in for {p}.',
    cardWait: '{p} is waiting for you. Click the job this part did.',
    done: 'The chart is complete.', /* V108 (N1): the line under it says who found how many, and how many {me} told */
    lost: '{p} got there first. Click another part.',
    theirs: '{p} has that one. Click another part.',
    sealed: 'That one is done. Click another part.',
    quiet: '{me} has gone quiet.',
    took: 'You took this part out.',
    stays: 'This part stays in.',
    which: 'Which job did this part do?',
    whichBoard: 'What is its job?',
    chart: '{me}’s chart',
    chartSub: 'Which part does which job? The answers go here.',
    caselab: 'Inside {me}.',
    count: '{n} of 7 jobs on the chart', /* V108 (N1): the chart holds told jobs too, so it never says 7 found when she found 5 */
    emptyLine: 'Not found yet.',
    foundMe: 'You found this one.',
    foundBy: '{p} found this one.',
    toldMe: '{me} told you this one.',
    toldBy: '{me} told {p} this one.',
    cleaned: 'You cleaned out the fluff.',
    found: '{p} found {n} of the 7 jobs.',
    reveal: 'Your partner was {p}.',
    reveal3: 'Your partners were {p} and {q}.',
    revealNote: 'Prototype note: in the lesson, the real name is shown here.',
    again2: 'Operate again',
    presence: { away: '{p} is not here yet.', gone: '{p}’s PC has stopped answering. You can keep going without {p}.', look: '{p} is looking at {me}.', pull: '{p} has a part out.', seal: '{p} found a job. {n} of 7 jobs are on the chart.', done: '{p} has finished.' },
    stages: ['1 Meet the patient', '2 The operation', '3 Chart complete'],
    lobby: { pair: 'Open my partner’s window', robot: 'Let the computer play my partner', solo: 'Work on my own', note: 'Put the two windows side by side.', lab: 'Tester’s panel. Pupils never see this. In the lesson the two pupils are paired for them.' }
  };
  if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
