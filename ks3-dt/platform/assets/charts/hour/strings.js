/* J2 Lesson 7, Chart Crimes: every word a pupil reads, and every number the charts use.
   Laws: job line 14 words at most · a sentence 14 words at most · a help step 10 words at most · 25 words of prose on a first view. */
(function (g) {
  g.STRINGS = {
    title: 'Chart Crimes',
    helpBtn: 'Stuck? Show me', helpBack: 'Got it', jobLead: 'Your job now: ',
    chips: ['Start', 'Spot the trick', 'Make it lie', 'Pick the chart', 'Make it honest', 'More to try', 'End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result',
    helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', tagDrag: 'Drag this', tagHours: 'Click these', tagTabs: 'Click a tab', tagType: 'Type here',
    next: 'Next', start: 'Start', back: 'Back', check: 'Check',
    fair: 'Fair', notFair: 'Not fair',
    types: ['Bar', 'Line', 'Pie'],
    tricks: ['The scale does not start at 0', 'Some of the numbers are left out', 'The shapes are the wrong size', 'There are no labels or numbers', 'It is the wrong kind of chart'],
    scaleAt: 'The scale starts at {n}',
    realNums: 'The real numbers',
    newsletter: 'Lumen newsletter',

    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}',
      jobNext: 'Read the line under the answers. Then click {b}.', helpNext: ['Read the line under the answers.', 'Click {b}.'] },

    /* ---------- the numbers. Every chart and every table is drawn from here. ---------- */
    data: {
      hook: { head: 'Ticket sales shoot up!', side: 'Tickets sold', vals: [['Last year', 1150], ['This year', 1200]], start: 1140, step: 20 },
      weeks: { title: 'Tickets sold each week', side: 'Tickets sold', vals: [['Week 1', 50], ['Week 2', 80], ['Week 3', 110], ['Week 4', 150], ['Week 5', 200], ['Week 6', 260], ['Week 7', 200], ['Week 8', 150]] },
      visitors: { title: 'Visitors on the field each hour, Saturday', side: 'Number of visitors',
        vals: [['12:00', 150], ['13:00', 380], ['14:00', 480], ['15:00', 600], ['16:00', 700], ['17:00', 760], ['18:00', 820], ['19:00', 950], ['20:00', 1100], ['21:00', 1050], ['22:00', 600]] },
      stalls: { title: 'Meals sold at each food stall', side: 'Meals sold', vals: [['Burgers', 520], ['Noodles', 480], ['Pizza', 610], ['Wraps', 350], ['Chips', 440]] },
      money: { title: 'Where the money came from', side: 'Pounds', pound: 1, vals: [['Tickets', 30000], ['Car parking', 1500], ['T-shirts', 4800]] },
      parking: { head: 'Car parking doubles!', side: 'Cars parked', vals: [['Last year', 250], ['This year', 300]], max: 240, step: 10 },
      burgers: { head: 'Nobody wants our burgers any more', title: 'Burgers sold each hour', side: 'Burgers sold',
        vals: [['12:00', 30], ['13:00', 70], ['14:00', 50], ['15:00', 40], ['16:00', 45], ['17:00', 85], ['18:00', 100], ['19:00', 65], ['20:00', 35]] },
      tea: { title: 'Cups of tea sold', side: 'Cups of tea', vals: [['Saturday', 50], ['Sunday', 55]] },
      pics: {
        t0: { head: 'Programme sales rocket!', kind: 'bar', side: 'Programmes sold', vals: [['Friday', 100], ['Saturday', 110]], start: 90 },
        t1: { head: 'Ice cream sales are melting away', kind: 'line', side: 'Ice creams sold', vals: [['Saturday', 150], ['Sunday', 60]], all: [['Thursday', 40], ['Friday', 90], ['Saturday', 150], ['Sunday', 60]] },
        t2: { head: 'Gate B was far busier', kind: 'circles', unit: 'visitors', vals: [['Gate A', 300], ['Gate B', 600]] },
        t3: { head: 'Our crowd was much bigger', kind: 'bar', vals: [['', 700], ['', 900]], nums: false },
        t4: { head: 'Coffee beat tea', kind: 'bar', side: 'Cups sold', vals: [['Tea', 240], ['Coffee', 300]] },
        t5: { head: 'How ticket sales changed week by week', kind: 'pie', data: 'weeks' },
        h0: { data: 'stalls', kind: 'bar', plain: 1 },
        h1: { data: 'weeks', kind: 'line', plain: 1 },
        h2: { title: 'Cars parked', side: 'Cars parked', kind: 'bar', vals: [['Last year', 250], ['This year', 300]], plain: 1 },
        h3: { data: 'money', kind: 'bar', plain: 1 },
        h4: { data: 'visitors', kind: 'line', plain: 1 },
        m0: { title: '', side: 'Meals sold', kind: 'bar', vals: [['Burgers', 520], ['Noodles', 480], ['Pizza', 610]], plain: 1 },
        m1: { title: 'Meals sold at each food stall', side: 'Meals sold', kind: 'bar', vals: [['Burgers', 520], ['Noodles', 480], ['Pizza', 610]], nums: false, plain: 1 },
        m2: { title: 'Burger stall, Saturday', kind: 'bar', vals: [['12:00', 30], ['13:00', 70], ['14:00', 50], ['15:00', 40]], plain: 1 },
        m3: { title: 'Meals sold at each food stall', side: 'Meals sold', kind: 'bar', vals: [['', 520], ['', 480], ['', 610]], plain: 1 }
      },
      acts: { title: 'Which acts did you watch?', side: 'People who watched', vals: [['Ivy Rain', 80], ['The Larks', 45], ['DJ Moss', 35]] },
      spotPairs: [['Saturday', 'Sunday'], ['Last year', 'This year'], ['Gate A', 'Gate B'], ['Stage 1', 'Stage 2'], ['Tea', 'Coffee'], ['Friday', 'Saturday']],
      read: [
        { title: 'Ice creams sold', side: 'Ice creams', vals: [['Saturday', 200], ['Sunday', 400]], start: 150 },
        { title: 'Programmes sold', side: 'Programmes', vals: [['Friday', 100], ['Saturday', 300]], start: 50 },
        { title: 'Wristbands scanned', side: 'Wristbands', vals: [['Gate A', 400], ['Gate B', 600]], start: 300 }
      ]
    },

    hook: {
      say0: 'This chart was in the Lumen festival newsletter.',
      job0: 'Drag the slider to the left, all the way to 0.',
      help0: ['Find the slider under the chart.', 'Drag it left until the scale starts at 0.'],
      big: 'Both charts show the same two numbers.',
      say1: 'The first chart made a small rise look huge.',
      job1: 'Try the slider again. Then click Next.',
      help1: ['Drag the slider to watch the bars change.', 'Click Next.']
    },
    about: {
      kicker: 'What today is about',
      lines: ['Charts can use true numbers and still trick people.', 'Today you catch them. Then you make an honest one.'],
      job: 'Read this. Then click Start.', help: ['Read the two lines.', 'Click Start.']
    },
    brief: {
      kicker: 'The complaints',
      lines: ['Readers have complained about four charts in the Lumen newsletter.', 'Some trick people. Some may be fair.'],
      go: 'Judge the charts',
      job: 'Read this. Then click Judge the charts.', help: ['Read the two lines.', 'Click Judge the charts.']
    },

    /* ---------- Part 1: four charts to judge ---------- */
    cases: {
      count: 'Chart {i} of 4',
      askFair: 'Is this chart fair?', askTrick: 'What is the trick?',
      jobA: 'Compare the chart with the real numbers. Then choose Fair or Not fair.',
      jobB: 'Choose the trick this chart uses.',
      jobC: 'Click {b}.',
      helpA: ['Read the headline above the chart.', 'Read the real numbers beside the chart.', 'Is the picture fair to the numbers? Choose.'],
      helpB: ['Look at the scale, the shapes and the labels.', 'Click the trick you can see.'],
      helpC: ['You have judged this chart.', 'Click {b}.'],
      nextChart: 'Next chart', checkAll: 'Check all four', backChart: 'Chart before',
      list: [
        { id: 'scale', head: 'Burgers are three times as popular as noodles!', kind: 'bar', table: 'Meals sold', side: 'Meals sold', vals: [['Burgers', 520], ['Noodles', 480]], start: 460, fair: 0, trick: 0,
          why: 'The scale starts at 460, so a small gap looks huge.',
          hint: 'Look at the number where the scale starts.',
          fairSay: 'Now the scale starts at 0. Burgers are only a little ahead.' },
        { id: 'left', head: 'Ticket sales keep falling', kind: 'line', table: 'Tickets sold each week', side: 'Tickets sold', data: 'weeks', show: [5, 6, 7], start: 0, fair: 0, trick: 1,
          why: 'Five weeks are left out. Sales rose in those weeks.',
          hint: 'Count the weeks in the table. Then count them on the chart.',
          fairSay: 'Now all eight weeks show. Sales rose until Week 6.' },
        { id: 'fair', head: 'Three times as many people watched Ivy Rain as The Larks', kind: 'bar', table: 'People in the crowd', side: 'People in the crowd', vals: [['The Larks', 350], ['Ivy Rain', 1050]], start: 0, fair: 1, trick: -1,
          why: 'The scale starts at 0. The bars and numbers are labelled.',
          hint: 'Check the scale, the labels and the numbers. Is anything wrong?' },
        { id: 'shape', head: 'T-shirt sales have exploded!', kind: 'circles', table: 'T-shirts sold', side: 'T-shirts sold', vals: [['Last year', 200], ['This year', 400]], start: 0, fair: 0, trick: 2,
          why: 'Sales doubled. The big circle covers four times the space.',
          hint: 'Sales doubled. How much bigger does the big circle look?',
          fairSay: 'Bars from 0 show it fairly: twice as tall.' }
      ]
    },
    record: {
      big: 'You judged {n} of the 4 charts right.', bigAll: 'You judged all 4 charts right.',
      row: 'Chart {i}', right: 'Right', again: 'Look again',
      go: 'Go through the charts',
      job: 'See how you did. Then click Go through the charts.',
      help: ['Read your four results.', 'Click Go through the charts.']
    },
    replay: {
      right: 'Right. ', youSaid: 'You said: {v}.', notYet: 'Not yet. ',
      showFair: 'Show the fair chart', showNews: 'Show the newsletter chart',
      jobFairChart: 'Click Show the fair chart. Then click {b}.',
      jobRead: 'Read the line under the chart. Then click {b}.',
      jobAgain: 'Look again at this chart. Choose again, then click Check.',
      helpFairChart: ['Click Show the fair chart.', 'See what changes.', 'Click {b}.'],
      helpRead: ['Read the line under the chart.', 'Click {b}.'],
      helpAgain: ['Compare the chart with the real numbers.', 'Choose Fair or Not fair.', 'Click Check.'],
      tellFair: ['This chart is fair.', 'Nothing is hidden or stretched.', 'Choose Fair. Click Check.'],
      tellNot: ['This chart is not fair.', 'The trick: {t}.', 'Choose both. Click Check.'],
      nextChart: 'Next chart', done: 'Next'
    },

    /* ---------- Part 2: make it lie ---------- */
    lieA: {
      looks: 'This year\'s bar looks {x} times as tall as last year\'s.', really: 'The real numbers are 250 and 300. That is only {x} times as many cars.',
      job: 'Your turn: drag until this year\'s bar looks twice as tall. Click Check.',
      help: ['Drag right. The bottom of the scale moves up.', 'One bar starts to look much taller.', 'Stop at 2 times or more. Click Check.'],
      no: 'Not yet. The bar looks only {x} times as tall.',
      ok: 'That is the trick. The numbers are true, but the picture lies.',
      jobOk: 'Read the line under the chart. Then click Next.', helpOk: ['Read the line under the chart.', 'Click Next.']
    },
    lieB: {
      lab: 'Hours on the chart',
      job: 'Hide hours until the line only goes down. Then click Check.',
      help: ['Click an hour to hide it.', 'Hide the hours where the line climbs.', 'Keep at least three hours. Click Check.'],
      few: 'Not yet. Keep at least three hours on the chart.',
      up: 'Not yet. The line still climbs somewhere. Hide that hour.',
      ok: 'You hid {n} hours. Now the chart tells a false story.',
      show: 'Show the person beside you. Can they tell what you hid?',
      jobOk: 'Read the lines under the chart. Then click Next.', helpOk: ['Read the lines under the chart.', 'Click Next.']
    },

    /* ---------- Part 3: which chart ---------- */
    rules: {
      list: ['Bar chart: compares separate things.', 'Line chart: shows change over time.', 'Pie chart: shows parts of one whole.'],
      job: 'Read the three rules. Then click Next.', help: ['Read the rule under each chart.', 'Click Next.']
    },
    which: {
      count: 'Table {i} of 4', lab: 'Which chart fits this best?',
      job: 'Choose the chart that fits this table best.',
      jobNext: 'Click {b}.', jobBad: 'You chose {t}. Choose a different chart. Then click {b}.',
      help: ['Bar: separate things.', 'Line: change over time.', 'Pie: parts of one whole.'],
      helpNext: ['You can still change your choice.', 'Click {b}.'],
      nextTable: 'Next table', checkAll: 'Check all four', backTable: 'Table before',
      items: [
        { data: 'visitors', want: 1, nudge: 'These numbers change over time.', bar: 'A bar chart would work. A line shows the change better.' },
        { data: 'stalls', want: 0, nudge: 'These are separate things to compare.' },
        { data: 'money', want: 2, nudge: 'These parts add up to one whole.' },
        { data: 'weeks', want: 1, nudge: 'These numbers change over time.', bar: 'A bar chart would work. A line shows the change better.' }
      ],
      resAll: 'All four right.', resSome: '{n} of 4 right.',
      right: 'Right', again: 'Look again', youChose: 'You chose: {t}',
      change: 'Change my answers',
      jobAll: 'You chose well. Click Next.', helpAll: ['All four charts fit.', 'Click Next.'],
      jobSome: 'Find the tables marked Look again. Then click Change my answers.',
      helpSome: ['Find the tables marked Look again.', 'Click Change my answers.'],
      lookAgain: 'Look again. '
    },

    /* ---------- Part 4: make it honest ---------- */
    honest: {
      tabs: ['Chart', 'Scale', 'Title', 'Side label', 'Hours'],
      scale: ['Starts at 0', 'Starts at 100', 'Starts at 140'], scaleVals: [0, 100, 140],
      title: ['Visitors on the field each hour, Saturday', 'Lumen was PACKED all day!', 'Chart 1'],
      side: ['Number of visitors', 'Numbers', 'No label'],
      hours: ['All 11 hours', 'Only 15:00 to 22:00', 'Only 18:00 to 22:00'], hoursFrom: [0, 3, 6],
      empty: 'Your chart appears here.',
      send: 'Send to four readers', sending: 'Sending…',
      job: 'Build this chart for the newsletter. Choose something on all five tabs.',
      help: ['Click a tab above the choices.', 'Choose one. Watch the chart change.', 'Do all five tabs.'],
      jobSend: 'Check your chart. Then click Send to four readers.',
      helpSend: ['Look at your chart once more.', 'Click Send to four readers.'],
      repKicker: 'What the four readers said',
      readers: ['A parent', 'A stall holder', 'A neighbour', 'A ticket holder'],
      clear: 'Clear to me.', later: 'Waiting for your next chart',
      says: {
        pie: 'I cannot see how the crowd changed through the day.',
        scale: 'The scale starts at {n}, so the changes look too big.',
        boast: 'The title says packed all day. The chart does not.',
        blank: 'What is this chart about? The title does not say.',
        side: 'What do the numbers up the side count?',
        hours: 'The table has 11 hours. I can only count {n}.'
      },
      change: 'Change my chart',
      jobFix: 'Read what the readers said. Then click Change my chart.',
      helpFix: ['Read each reader\'s line.', 'Click Change my chart.', 'Fix what confused them.'],
      jobClear: 'Every reader understood your chart. Click Next.',
      helpClear: ['Your chart is honest and clear.', 'Click Next.']
    },
    out: {
      big: 'Your chart is in the newsletter.',
      say: 'It tells the truth. Nobody complained this time.',
      go: 'More to try',
      job: 'Look at your chart in print. Then click More to try.',
      help: ['Find your chart on the page.', 'Click More to try.']
    },

    /* ---------- More to try ---------- */
    x: {
      job: 'Choose something to try.', help: ['Click any box to open it.', 'You can come back to this list at any time.'],
      back: 'Back to the list', again: 'Go again', best: 'Most charts right: {n}', doneTag: 'Done',
      tiles: [
        { id: 'spot', t: 'Spot it fast', d: 'Fair or not fair? Judge charts for 90 seconds.' },
        { id: 'fix', t: 'Fix the chart', d: 'Three charts that trick people. Put each one right.' },
        { id: 'pie', t: 'Pie trouble', d: 'A pie chart that adds up to too much.' },
        { id: 'stretch', t: 'Stretch it', d: 'Change the shape of a chart. Make its line look steep, then flat.' },
        { id: 'read', t: 'Read the scale', d: 'Work out how big the gap really is.' },
        { id: 'own', t: 'Your own chart', d: 'Type your own numbers. Draw a fair chart.' },
        { id: 'trick', t: 'Name the trick', d: 'Six more charts. Say what is wrong with each one.' },
        { id: 'head', t: 'The right headline', d: 'Five fair charts. Choose the headline each one backs up.' },
        { id: 'sums', t: 'Read the chart', d: 'Find numbers on a chart. Type your answers.' },
        { id: 'miss', t: 'What is missing?', d: 'Four charts. Each one has left something out.' }
      ],
      jobEnd: 'Go again or go back to the list.', helpEnd: ['Click Go again for another try.', 'Or click Back to the list.']
    },
    spot: {
      say0: 'In this game, check two things. Fair: the scale starts at 0 and shows numbers. Not fair: anything else.',
      rule0: 'A wrong answer costs 3 seconds.',
      go: 'Start the 90 seconds',
      job0: 'Click Start the 90 seconds.', help0: ['Read the box.', 'Click Start the 90 seconds.'],
      job1: 'Fair or not fair? Click your answer.', help1: ['Look at the bottom of the scale.', 'From 0 with numbers: Fair.', 'Anything else: Not fair.'],
      score: 'Charts right so far: {n}', left: '{s} seconds left',
      end: 'Time is up. Charts you judged right: {n}.',
      job2: 'Read your score. Go again or go back.', help2: ['Click Go again to beat your score.', 'Or click Back to the list.']
    },
    fix: {
      count: 'Chart {i} of 3',
      list: [
        { head: 'Burgers are three times as popular as noodles!', job: 'Drag the slider until this chart is fair. Then click Check.', help: ['Drag the slider under the chart.', 'Think where a fair scale starts.', 'Click Check.'],
          no: 'Not yet. Look at where the scale starts.', ok: 'Fixed. From 0, the bars show the real gap.' },
        { head: 'Ticket sales keep falling', job: 'Put back what is missing. Then click Check.', help: ['Some weeks are hidden.', 'Click each hidden week to show it.', 'Click Check.'],
          no: 'Not yet. Some weeks are still hidden.', ok: 'Fixed. All eight weeks tell the whole story.', lab: 'Weeks on the chart' },
        { head: 'Visitors on the field each hour', job: 'Choose a better kind of chart. Then click Check.', help: ['Bar: separate things.', 'Line: change over time.', 'Pie: parts of one whole.'],
          no: 'Not yet. Can you see how the crowd changed?', ok: 'Fixed. Now you can see the crowd grow and fall.', lab: 'Kind of chart' }
      ],
      jobOk: 'Read the line under the chart. Then click {b}.', helpOk: ['Read the line under the chart.', 'Click {b}.'],
      nextChart: 'Next chart', finish: 'Finish',
      done: 'All three charts are fair now.', job2: 'Go again or go back to the list.', help2: ['Click Go again to fix them again.', 'Or click Back to the list.']
    },
    pie: {
      note: 'This pie chart came from a festival survey.',
      labSum: 'The three slices add up to', pc: '%',
      job0: 'Add up the three slices. Type the total, then click Check.',
      help0: ['Read the three numbers on the chart.', 'Add them. Type the total.', 'Click Check.'],
      no0: 'Not yet. Add 80%, 45% and 35% again.',
      ok0: 'Right. The slices make 160%. A pie only holds 100%, so every slice is drawn too small.',
      q: { stem: 'Why do these slices add up to more than 100%?', options: ['People could choose more than one act', 'The chart is too small', 'Somebody added the numbers wrongly', 'Three slices are too few for a pie'], explain: 'One person could pick two acts, so they were counted twice.' },
      jobQ: 'Click the answer you think is right.', helpQ: ['Read the question at the top.', 'Click the answer you think is right.'],
      labType: 'Which chart fits these numbers?',
      job2: 'Choose a chart that fits these numbers. Then click Check.',
      help2: ['The acts are separate things.', 'Choose the chart for separate things.', 'Click Check.'],
      no2: 'Not yet. These are three separate counts.', ok2: 'Right. Bars compare the three acts fairly.',
      done: 'Done',
      jobOk: 'Read the line under the chart. Then click {b}.', helpOk: ['Read the line under the chart.', 'Click {b}.']
    },
    stretch: {
      head: 'Tickets sold in the first six weeks',
      wide: 'How wide the chart is', tall: 'How tall the chart is',
      angle: 'The line climbs at {n} degrees.',
      jobA: 'Make it look steep: drag until it says 55 degrees or more. Click Check.',
      jobB: 'Make it look flat: drag until it says 15 degrees or less. Click Check.',
      helpA: ['Drag How wide to the left.', 'Drag How tall to the right.', 'Stop at 55 degrees or more. Click Check.'],
      helpB: ['Drag How wide to the right.', 'Drag How tall to the left.', 'Stop at 15 degrees or less. Click Check.'],
      noA: 'Not yet. The line climbs at only {n} degrees.', noB: 'Not yet. The line still climbs at {n} degrees.',
      okA: 'Steep. It looks like sales shot up.', okB: 'Flat. The same numbers now look dull.',
      end: 'You never changed a number. Only the shape of the chart.',
      nextB: 'Now make it flat',
      jobOk: 'Read the line under the chart. Then click {b}.', helpOk: ['Read the line under the chart.', 'Click {b}.'],
      job2: 'Go again or go back to the list.', help2: ['Click Go again to stretch it again.', 'Or click Back to the list.']
    },
    read: {
      qs: [
        { stem: 'Look at the numbers. How many times as big is Sunday really?', pic: 'read0', options: ['2 times', '5 times', '3 times', '4 times'], explain: 'Sunday is 400 and Saturday is 200. That is 2 times.' },
        { stem: 'Look at the numbers. How many times as big is Saturday really?', pic: 'read1', options: ['3 times', '5 times', '2 times', '6 times'], explain: 'Saturday is 300 and Friday is 100. That is 3 times.' },
        { stem: 'Look at the numbers. How many times as big is Gate B really?', pic: 'read2', options: ['One and a half times', '3 times', '2 times', '6 times'], explain: 'Gate B is 600 and Gate A is 400. That is one and a half times.' }
      ],
      job: 'Read the numbers on the scale. Then click your answer.', help: ['Find the top of each bar.', 'Read its number on the scale.', 'Compare the two numbers.'],
      end: 'You got {n} of 3 right.', job2: 'Go again or go back to the list.', help2: ['Click Go again for another try.', 'Or click Back to the list.']
    },
    trick: {
      qs: [
        { stem: 'What is wrong with this chart?', pic: 't0', options: ['The scale does not start at 0', 'The shapes are the wrong size', 'It is the wrong kind of chart', 'Nothing is wrong. It is fair.'], explain: 'The scale starts at 90. A rise of 10 programmes looks huge.' },
        { stem: 'What is wrong with this chart?', pic: 't1', options: ['Some of the numbers are left out', 'The scale does not start at 0', 'The shapes are the wrong size', 'Nothing is wrong. It is fair.'], explain: 'Thursday and Friday are left out. Sales rose until Saturday.' },
        { stem: 'What is wrong with this chart?', pic: 't2', options: ['The shapes are the wrong size', 'Some of the numbers are left out', 'The scale does not start at 0', 'Nothing is wrong. It is fair.'], explain: 'Gate B had twice as many. Its circle covers four times the space.' },
        { stem: 'What is wrong with this chart?', pic: 't3', options: ['There are no labels or numbers', 'The scale does not start at 0', 'It is the wrong kind of chart', 'Nothing is wrong. It is fair.'], explain: 'Nothing says what the bars count or how big they are.' },
        { stem: 'What is wrong with this chart?', pic: 't4', options: ['Nothing is wrong. It is fair.', 'The scale does not start at 0', 'Some of the numbers are left out', 'There are no labels or numbers'], explain: 'The scale starts at 0 and both numbers are shown.' },
        { stem: 'What is wrong with this chart?', pic: 't5', options: ['It is the wrong kind of chart', 'The scale does not start at 0', 'There are no labels or numbers', 'Nothing is wrong. It is fair.'], explain: 'A pie cannot show how sales changed week by week.' }
      ],
      job: 'Look at the chart. Then click what is wrong with it.', help: ['Read the headline above the chart.', 'Look at the scale, the shapes and the labels.', 'Click what is wrong.'],
      end: 'You named {n} of 6 right.'
    },
    head: {
      qs: [
        { stem: 'Which headline is fair to this chart?', pic: 'h0', options: ['Pizza was the top seller', 'Burgers were the top seller', 'Pizza sold three times as many as wraps', 'Nobody wanted wraps'], explain: 'Pizza sold 610 meals. That is the most.' },
        { stem: 'Which headline is fair to this chart?', pic: 'h1', options: ['Sales rose for six weeks, then fell', 'Sales fell every week', 'Sales rose every week', 'Sales stayed the same all summer'], explain: 'Sales rose until Week 6. Then they fell.' },
        { stem: 'Which headline is fair to this chart?', pic: 'h2', options: ['More cars parked this year than last year', 'Car parking doubles', 'Car parking has fallen', 'Car parking is ten times bigger'], explain: 'Last year 250 cars parked. This year 300 did.' },
        { stem: 'Which headline is fair to this chart?', pic: 'h3', options: ['Most of the money came from tickets', 'T-shirts made the most money', 'Car parking made more than T-shirts', 'Each part made about the same'], explain: 'Tickets made £30,000. That is far more than the rest.' },
        { stem: 'Which headline is fair to this chart?', pic: 'h4', options: ['The field was busiest at 20:00', 'The field was busiest at 12:00', 'The crowd grew all day and never fell', 'The field was empty by 15:00'], explain: 'The most visitors, 1,100, were there at 20:00.' }
      ],
      job: 'Read the chart. Then click the headline that is fair to it.', help: ['Read the numbers on the chart.', 'Read each headline.', 'Click the one the numbers back up.'],
      end: 'You chose {n} of 5 fair headlines.'
    },
    sums: {
      qs: [
        { pic: 'h1', q: 'How many tickets were sold in the best week?', a: 260, hint: 'Find the highest point on the line.', ok: 'Right. Week 6 was the best week, with 260 tickets.' },
        { pic: 'h0', q: 'How many more meals did Pizza sell than Chips?', a: 170, hint: 'Find Pizza and Chips. Take the smaller number away.', ok: 'Right. Pizza sold 170 more meals than Chips.' },
        { pic: 'h4', q: 'How many visitors were on the field at 18:00?', a: 820, hint: 'Find 18:00 along the bottom. Read its number.', ok: 'Right. 820 visitors were there at 18:00.' },
        { pic: 'h2', q: 'How many more cars parked this year than last year?', a: 50, hint: 'Take last year away from this year.', ok: 'Right. 50 more cars parked this year.' },
        { pic: 'h1', q: 'How many tickets were sold in Week 1 and Week 2 together?', a: 130, hint: 'Add the first two numbers on the line.', ok: 'Right. The two weeks sold 130 tickets together.' }
      ],
      count: 'Question {i} of 5', lab: 'Your answer', done: 'Done',
      job: 'Find the answer on the chart. Type it, then click Check.', help: ['Find the bar or point the question names.', 'Read its number on the chart.', 'Type your answer. Click Check.'],
      jobOk: 'Read the line under the chart. Then click {b}.', helpOk: ['Read the line under the chart.', 'Click {b}.']
    },
    miss: {
      qs: [
        { stem: 'What does this chart need?', pic: 'm0', options: ['A title', 'Numbers on the scale', 'A label up the side', 'Names under the bars'], explain: 'Without a title, a reader has to guess what the chart shows.' },
        { stem: 'What does this chart need?', pic: 'm1', options: ['Numbers on the scale', 'A title', 'A label up the side', 'Names under the bars'], explain: 'Without numbers, nobody can tell how big the bars are.' },
        { stem: 'What does this chart need?', pic: 'm2', options: ['A label up the side', 'A title', 'Numbers on the scale', 'Names under the bars'], explain: 'The numbers could count anything. A side label says what they count.' },
        { stem: 'What does this chart need?', pic: 'm3', options: ['Names under the bars', 'A title', 'Numbers on the scale', 'A label up the side'], explain: 'Without names, nobody knows which stall each bar is.' }
      ],
      job: 'Look at the chart. Then click what it needs.', help: ['Look for a title, a scale and labels.', 'One of them is missing.', 'Click the one that is missing.'],
      end: 'You found {n} of 4 missing parts.'
    },
    own: {
      name: 'Name', value: 'Number', titleLab: 'Title', titleHint: 'What your chart is about',
      seed: [['Maths', 4], ['PE', 9], ['Art', 6], ['Music', 7]], seedTitle: 'Favourite subjects in my class',
      fairLine: 'This chart is fair. The scale starts at 0.',
      job: 'Type your own names and numbers. Choose a kind of chart.',
      help: ['Click a box and type.', 'Use whole numbers up to 9999.', 'Choose Bar, Line or Pie.']
    },

    end: {
      job: 'Answer five questions about today.', help: ['Read the question at the top.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'The scale on a bar chart starts at 460, not at 0. What does that do?', options: ['It makes small gaps look big', 'It makes the numbers wrong', 'It makes the bars easier to count', 'It does nothing to the chart'],
          explain: 'The bottom of every bar is hidden. Small gaps then look huge.' },
        { stem: 'You want to show how a crowd changed hour by hour. Which chart fits best?', options: ['A line chart', 'A pie chart', 'Two circles of different sizes', 'One bar for the whole day'],
          explain: 'A line chart shows change over time.' },
        { stem: 'What does a pie chart show best?', options: ['Parts of one whole', 'Change over time', 'Very large numbers', 'Two lists side by side'],
          explain: 'A pie chart shows how one whole splits into parts.' },
        { stem: 'A chart shows only the last three days of ticket sales. What should you ask?', options: ['What do the other days show?', 'Why is the line not straight?', 'Should it be a pie chart?', 'Are three days too many?'],
          explain: 'Left-out numbers can hide the real story. Ask to see them all.' },
        { stem: 'Look at this chart. Is it fair?', pic: 'tea', options: ['Yes. The scale starts at 0 and it is labelled.', 'No. The bars are nearly the same height.', 'No. The scale should start at 50.', 'No. A chart needs more than two bars.'],
          explain: 'The bars are close because the numbers are close. That is fair.' }
      ],
      toFelt: 'Next',
      feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can spot the ways a chart can trick people.', 'I can choose a chart that suits the data.', 'I can make a chart that tells the truth.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then try something more.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then go back to where you were.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
