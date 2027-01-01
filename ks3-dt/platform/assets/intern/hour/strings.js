/* J3 Lesson 8, The Intern: every word a pupil reads, and every piece of code and test card she meets.
   Law for this file: sentences of 14 words or fewer. A job line of 14 words or fewer. Help is 1 to 3 steps of 10 words or fewer.
   No f-strings, no if, no ==, no <, no >, no +=, no minus, no divide, no range, no input: Year 10 have not met them.
   A piece of code never has a word in curly brackets. The first answer of every question is the right one. */
(function (g) {
  'use strict';
  g.STRINGS = {
    title: 'The Intern',
    helpBtn: 'Stuck? Show me', helpBack: 'Got it', jobLead: 'Your job now: ',
    chips: ['Start', 'Test it', 'The inbox', 'Your own test', 'Your call', 'More to try', 'End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result',
    helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', tagType: 'Type here', tagLine: 'Click a line', tagTicket: 'Open one',
    next: 'Next', start: 'Start', back: 'Back to the list', check: 'Check',
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}',
      jobNext: 'Click {b}.', helpNext: ['Read the line under the answers.', 'Click {b}.'] },

    /* shared labels */
    intern: 'The Intern', askLab: 'The job', codeLab: "The Intern's code", myCodeLab: 'The code now', testsLab: 'Test cards',
    shouldGive: 'should give', passed: 'Passed', got: 'Failed: it gave {v}', redLine: 'Failed: red line', notRun: 'Not run yet',
    lineLab: 'Your line of code', runTests: 'Run the tests', runAgain: 'Run the tests again', putBack: "Put the Intern's code back", ship: 'Ship it',
    fail: { big: 'The code runner did not load.', say: 'This lesson needs it to run Python.', go: 'Try again',
      job: 'Click Try again.', help: ['The page did not finish loading.', 'Click Try again.'] },

    /* ---------- the code and the test cards ---------- */
    data: {
      till: {
        ask: 'Add two prices for the café till.', msg: 'Done! Tested and working.',
        code: ['def total(a, b):', '    return a * b'], bad: 1, fix: 'return a + b',
        tests: [{ call: 'total(2, 2)', want: 4 }, { call: 'total(2, 5)', want: 7 }, { call: 'total(1, 3)', want: 4 }],
        sales: [{ a: 'Tea', pa: 2, b: 'scone', pb: 2 }, { a: 'Juice', pa: 2, b: 'pizza', pb: 5 }]
      },
      inbox: [
        { ask: 'Put the songs in A to Z order.', msg: 'Easy! I used the arrange tool.', seen: 0,
          code: ['def in_order(songs):', '    songs.arrange()', '    return songs'],
          tests: [{ call: 'in_order(["Run", "Sky", "Home"])', want: ['Home', 'Run', 'Sky'] }, { call: 'in_order(["Tide", "Ash"])', want: ['Ash', 'Tide'] }] },
        { ask: 'Count the songs on the list.', msg: 'All done. It counts perfectly.', seen: 1,
          code: ['def count_songs(songs):', '    return len(songs[0])'],
          tests: [{ call: 'count_songs(["Run", "Sky"])', want: 2 }, { call: 'count_songs(["Home", "Tide", "Ash"])', want: 3 }, { call: 'count_songs(["Sky"])', want: 1 }] },
        { ask: 'Add up three scores.', msg: 'Checked twice. No mistakes.', seen: 2,
          code: ['def total(scores):', '    return scores[0] + scores[1] + scores[1]'],
          tests: [{ call: 'total([1, 2, 2])', want: 5 }, { call: 'total([3, 4, 5])', want: 12 }, { call: 'total([10, 0, 5])', want: 15 }] },
        { ask: 'Greet a player by name.', msg: 'I think this works. Please check it.', seen: 3,
          code: ['def greet(name):', '    return "Hello, " + name + "!"'],
          tests: [{ call: 'greet("Ana")', want: 'Hello, Ana!' }, { call: 'greet("Sam")', want: 'Hello, Sam!' }] }
      ],
      dbl: { ask: 'Double a number.', msg: 'I tested it with 2. It passed.', code: ['def double(n):', '    return n + 2'], fn: 'double', own: { call: 'double(2)', want: 4 }, good: '7', bad: '2' },
      last: { ask: 'Give the last song on the list.', msg: 'I tested it with three songs. It passed.', code: ['def last_song(songs):', '    return songs[2]'], fn: 'last_song',
        pool: ['Sky', 'Run', 'Home', 'Tide', 'Ash'], sizes: [2, 3, 4, 5], own: { call: 'last_song(["Sky", "Run", "Home"])', want: 'Home' } },
      cost: { test: 5, mend: 20, back: 30, bad: 120, target: 105, stop: 480 },
      day: [
        { ask: 'Join a first name and a surname with a space.', msg: 'Done. This one was simple.',
          code: ['def full_name(first, last):', '    return first + " " + lst'], bad: 1, fix: 'return first + " " + last',
          tests: [{ call: 'full_name("Ana", "Bell")', want: 'Ana Bell' }, { call: 'full_name("Sam", "Orr")', want: 'Sam Orr' }, { call: 'full_name("Jo", "Lee")', want: 'Jo Lee' }],
          hidden: [{ call: 'full_name("Mo", "Day")', want: 'Mo Day' }],
          back: [['def full_name(first, last):', '    return first + " " + last']],
          help: ['Read the red line under the test cards.', 'One word in line 2 is spelt wrong.', 'Type line 2 again with the right word.'] },
        { ask: 'Add a new song to the end of the list.', msg: 'I am fairly sure this is right.',
          code: ['def add_song(songs, new):', '    songs.append(new)', '    return songs'], bad: -1, fix: '',
          tests: [{ call: 'add_song(["Sky"], "Run")', want: ['Sky', 'Run'] }, { call: 'add_song(["Ash", "Tide"], "Home")', want: ['Ash', 'Tide', 'Home'] }, { call: 'add_song([], "Sky")', want: ['Sky'] }],
          hidden: [{ call: 'add_song(["Run", "Sky", "Ash"], "Tide")', want: ['Run', 'Sky', 'Ash', 'Tide'] }],
          back: [['def add_song(songs, new):', '    songs.append(new)', '    return songs']],
          help: ['This code may already be right.', 'Click Leave the code alone.', 'Run the test cards to find out.'] },
        { ask: 'Sort the teams A to Z. Give the first team.', msg: 'Tested and working. Ship it!',
          code: ['def first_team(teams):', '    teams.sort', '    return teams[0]'], bad: 1, fix: 'teams.sort()',
          tests: [{ call: 'first_team(["Ash", "Birch", "Cedar"])', want: 'Ash' }, { call: 'first_team(["Oak", "Elm", "Yew"])', want: 'Elm' }, { call: 'first_team(["Yew", "Ash"])', want: 'Ash' }],
          hidden: [{ call: 'first_team(["Elm", "Cedar", "Ash", "Birch"])', want: 'Ash' }],
          back: [['def first_team(teams):', '    teams.sort()', '    return teams[1]'], ['def first_team(teams):', '    teams.sort()', '    return teams[0]']],
          help: ['Line 2 never sorts the list.', 'It needs brackets: teams.sort()', 'Type that in line 2.'] }
      ]
    },

    /* ---------- the opening: ship it and see ---------- */
    hook: {
      kicker: 'The Intern is an AI helper. It writes code for you.',
      go0: 'Ship it', go1: 'Serve the next customer',
      sale: '{a} £{pa} + {b} £{pb}. The till charged £{c}.', fine: 'That looks right.',
      moans: ['"I was charged £10 for £7 of food!"', '"I want my money back."'],
      job0: 'Read what the Intern says. Click Ship it to use its code.', help0: ['The Intern wrote code for the café till.', 'Click Ship it to use its code.'],
      job1: 'Click Serve the next customer.', help1: ['The first customer paid the right price.', 'Click Serve the next customer.'],
      job2: 'Read the complaints. Then click Next.', help2: ['The code was wrong all along.', 'Click Next.']
    },
    about: {
      kicker: 'What today is about',
      lines: ['AI code can sound sure and be wrong.', 'Today you test its code before anyone uses it.'],
      job: 'Read the two lines. Then click Start.', help: ['Read the two lines.', 'Click Start.']
    },

    /* ---------- Part 1: test before you trust ---------- */
    brief: {
      lines: ['To ship code is to put it to use.', 'To test code, you run it with numbers you choose.', 'Work out the right answer first. Then see if the code agrees.'],
      job: 'Read this. Then click Next.', help: ['Read the lines. You test some code next.', 'Click Next.']
    },
    test: {
      say0: 'Each test card says what the code should give.', note: 'The word return sends the answer out of the code.',
      job0: 'Click Run the tests.', help0: ['Read the three test cards.', 'Click Run the tests.'],
      say1: 'Two tests failed. One line of the code is wrong.',
      job1: 'Click the line of code that is wrong.', help1: ['Look at the two failed test cards.', 'The till should add the two prices.', 'Click the line that does the sum.'],
      notLine: 'That line only names the function. Look at the line with the sum.',
      say2: 'The * means times. Change the line so the till adds the prices.',
      job2: 'Mend the line. Then click Run the tests again.', help2: ['Click in the box.', 'Change the * sign to a + sign.', 'Click Run the tests again.'],
      notYet: 'Not yet. Look at what each test got.', red: 'Python stopped on a red line. Check your typing.',
      hint: 'The till must add. Type this: return a + b',
      ok: 'Every test passes. Now you can ship it.',
      job3: 'Click Ship it.', help3: ['Your mended code passed all three tests.', 'Click Ship it.']
    },
    testOut: {
      big: 'No complaints. The till adds up.', lines: ['The Intern sounded sure. It was still wrong.', 'Only the tests showed it.'],
      job: 'Read this. Then click Next.', help: ['Read the lines.', 'Click Next.']
    },

    /* ---------- Part 2: the inbox ---------- */
    inbox: {
      lines: ['Four jobs came back from the Intern.', 'Test each one. Record what you saw.'],
      ticket: 'Ticket {i}', count: 'Ticket {i} of 4', none: 'Not opened yet', youSaid: 'You recorded: {s}', again: 'Look again', right: 'Right',
      seen: ['A red error line', 'It runs. Every test fails.', 'Some tests pass. Some fail.', 'Every test passes.'],
      checkAll: 'Check all four', toInbox: 'Back to the inbox', sawLab: 'What did you see?',
      job: 'Click a ticket to open it.', help: ['Click any ticket.', 'Run its tests.', 'Record what you saw.'],
      jobAll: 'Click Check all four.', helpAll: ['You have recorded all four tickets.', 'Click Check all four.'],
      jobFix: 'Open each ticket marked Look again.', helpFix: ['Find a ticket marked Look again.', 'Click it and run its tests again.'],
      notAll: 'Not all right yet. Open each marked ticket and look again.',
      jobRun: 'Click Run the tests.', helpRun: ['Read the job and the code.', 'Click Run the tests.'],
      jobSaw: 'Click what you saw. Then go back to the inbox.', helpSaw: ['Look at each test card.', 'Count the passes and the fails.', 'Click the line that matches.'],
      jobBack: 'Click Back to the inbox.', helpBack: ['You have recorded this ticket.', 'Click Back to the inbox.'],
      hintRed: 'Look again. Python stopped on a red line.', hintCount: 'Look again. Tests passed: {p}. Tests failed: {f}.'
    },
    inboxOut: {
      kicker: "Four ways the Intern's code can turn out",
      ways: ['A red line: Python could not run the code.', 'It runs, but every test fails: the code does the wrong job.', 'Some tests fail: the code is right only sometimes.', 'Every test passes: no fault found so far.'],
      job: 'Read the four lines. Then click Next.', help: ['Read the four lines.', 'Click Next.']
    },

    /* ---------- Part 3: write your own test ---------- */
    own: {
      itsTest: "The Intern's own test", myTest: 'Your test', run: 'Run my test',
      say0: "The Intern's one test passed. Write a test of your own.",
      lab0a: 'Number to double', lab0b: 'What it should give',
      job0: 'Type a number and its double. Then click Run my test.', help0: ['Type any whole number in the first box.', 'Type double that number in the second box.', 'Click Run my test.'],
      notDouble: 'Double {n} is not {w}. Work it out again.',
      same: 'That test passed too. Try a different number.',
      caught: 'The code gave {got}, not {want}. You caught the Intern out.',
      say1: "This code passed the Intern's test too. Build your own test.",
      lab1a: 'How many songs are on your list?', lab1b: 'Which song should the code give?', size: '{n} songs',
      job1: 'Choose a list and the right answer. Then click Run my test.', help1: ['Choose how many songs are on your list.', 'Click the last song on that list.', 'Click Run my test.'],
      notLast: 'The last song on your list is not {s}. Look again.',
      same1: 'That test passed too. Try a list of a different length.',
      caughtRed: 'Python stopped on a red line. You caught the Intern out.',
      jobOk: 'Click Next.', helpOk: ['Your test showed the code is wrong.', 'Click Next.']
    },
    ownOut: {
      big: 'One passing test proves very little.', lines: ['Test with values the Intern did not try.'],
      job: 'Read this. Then click Next.', help: ['Read the lines.', 'Click Next.']
    },

    /* ---------- Part 4: your call ---------- */
    day: {
      lines: ['Three tickets. The clock starts at 9:00.', 'Testing and mending cost minutes. Shipping broken code costs two hours.', 'Aim: ship all three with no complaints, as early as you can.'],
      go: 'Start the day', jobIn: 'Click Start the day.', helpIn: ['A ticket is one job for you to check.', 'Click Start the day.'],
      clock: 'Time now: {t}', count: 'Ticket {i} of 3',
      run: 'Run · 5 minutes', mend: 'Mend a line · 20 minutes', send: 'Send it back · 30 minutes', save: 'Save my line · 20 minutes', leave: 'Leave the code alone',
      job: 'Run the test cards. Then ship it, mend it or send it back.',
      help: ['Click Run on a test card.', 'A test failed? Mend a line or send it back.', 'Ship it once you trust it.'],
      helpPass: ['Every test card you ran has passed.', 'Run the others, or click Ship it.'],
      helpFail: ['Look at what the failed test got.', 'Can you see the wrong line? Click Mend a line.', 'Not sure what is wrong? Click Send it back.'],
      helpBox: ['Look at what the failed test got.', 'Type the line as it should be.', 'Click Save my line.'],
      late: 'It is after 5 o’clock. Ship the code as it is.',
      helpLate: ['It is after 5 o’clock.', 'Click Ship it.'],
      jobLine: 'Click the line you want to change.', helpLine: ['Click the line you think is wrong.', 'Or click Leave the code alone.'],
      jobBox: 'Type the line as it should be. Then click Save my line.',
      mended: 'Your line is in. Test the code again.',
      sentNew: 'The Intern sent new code. Test it before you trust it.', sentSame: 'The Intern changed nothing. That cost 30 minutes. Test before you send code back.',
      shipOk: 'Shipped. No complaints.', shipBad: 'Complaints came in. Putting it right cost two hours.',
      nextT: 'Next ticket', endDay: 'End the day',
      jobNext: 'Click {b}.', helpNext: ['This ticket is shipped.', 'Click {b}.']
    },
    dayOut: {
      big: 'Your day ended at {t}.', clean: 'Tickets shipped with no complaints: {n} of 3.', target: 'A careful checker can finish by {t}.',
      best: 'Your earliest finish so far: {t}.', again: 'Try the day again', more: 'More to try',
      job: 'Read your result. Then click More to try.', help: ['Your day is over.', 'Click More to try.', 'Or click Try the day again.']
    },

    /* ---------- More to try ---------- */
    x: {
      job: 'Choose something to try.', help: ['Click any box to open it.', 'You can come back to this list at any time.'],
      back: 'Back to the list', again: 'Go again', best: 'Most answers right: {n}', doneTag: 'Done',
      tiles: [
        { id: 'quick', t: 'Quick review', d: 'Does the code do the job? Judge fast for 90 seconds.' },
        { id: 'mend', t: 'Mend it', d: 'Three broken lines. Type each one right.' },
        { id: 'real', t: 'Made up or real?', d: 'Eight commands for lists. The Intern invented four of them.' },
        { id: 'ask', t: 'Ask it better', d: 'Choose the request that gets better code.' },
        { id: 'brk', t: 'Break it', d: 'Find three numbers that make the code fail.' },
        { id: 'print', t: 'What will it print?', d: 'Read the code. Say what appears.' },
        { id: 'beat', t: 'Beat the Intern', d: 'Write the line yourself. The tests judge you.' },
        { id: 'sure', t: 'It sounds sure', d: 'Guess from its message. Then run the tests.' },
        { id: 'keep', t: 'Keep it out', d: 'What should never be pasted into an AI tool?' },
        { id: 'line', t: 'Find the line', d: 'Longer code. Click the one line that is wrong.' }
      ],
      jobEnd: 'Go again or go back to the list.', helpEnd: ['Click Go again for another try.', 'Or click Back to the list.']
    },
    quick: {
      say0: 'You see a job and some code. Does the code do the job?', rule0: 'A wrong answer costs 3 seconds.',
      go: 'Start the 90 seconds', yes: 'It does the job', no: 'It does not',
      job0: 'Click Start the 90 seconds.', help0: ['Read the two lines.', 'Click Start the 90 seconds.'],
      job1: 'Does the code do the job? Click your answer.', help1: ['Read the job above the code.', 'Work out what the code gives back.', 'Click your answer.'],
      score: 'Answers right so far: {n}', left: '{s} seconds left', lastOk: 'Last one: right.', lastNo: 'Last one: wrong.',
      end: 'Time is up. Pieces of code you judged right: {n}.',
      job2: 'Read your score. Go again or go back.', help2: ['Click Go again to beat your score.', 'Or click Back to the list.'],
      pool: [
        { why: 'The + adds the two numbers.', ask: 'Add two numbers.', code: ['def add(a, b):', '    return a + b'], tests: [{ call: 'add(2, 3)', want: 5 }, { call: 'add(4, 4)', want: 8 }] },
        { why: 'The * means times. It does not add.', ask: 'Add two numbers.', code: ['def add(a, b):', '    return a * b'], tests: [{ call: 'add(2, 3)', want: 5 }, { call: 'add(4, 4)', want: 8 }] },
        { why: 'songs[0] is the first song.', ask: 'Give the first song.', code: ['def first(songs):', '    return songs[0]'], tests: [{ call: 'first(["Sky", "Run"])', want: 'Sky' }] },
        { why: 'Lists count from 0. songs[1] is the second song.', ask: 'Give the first song.', code: ['def first(songs):', '    return songs[1]'], tests: [{ call: 'first(["Sky", "Run"])', want: 'Sky' }] },
        { why: 'len counts the songs on the list.', ask: 'Count the songs.', code: ['def count(songs):', '    return len(songs)'], tests: [{ call: 'count(["Sky", "Run"])', want: 2 }] },
        { why: 'It gives the whole list, not how many songs.', ask: 'Count the songs.', code: ['def count(songs):', '    return songs'], tests: [{ call: 'count(["Sky", "Run"])', want: 2 }] },
        { why: 'songs[0:2] gives the first two songs.', ask: 'Give the first two songs.', code: ['def two(songs):', '    return songs[0:2]'], tests: [{ call: 'two(["Sky", "Run", "Ash", "Tide"])', want: ['Sky', 'Run'] }] },
        { why: 'songs[0:3] gives three songs, not two.', ask: 'Give the first two songs.', code: ['def two(songs):', '    return songs[0:3]'], tests: [{ call: 'two(["Sky", "Run", "Ash", "Tide"])', want: ['Sky', 'Run'] }] },
        { why: 'The * 3 means times 3.', ask: 'Triple a number.', code: ['def triple(n):', '    return n * 3'], tests: [{ call: 'triple(4)', want: 12 }] },
        { why: 'The + 3 adds 3. It does not triple.', ask: 'Triple a number.', code: ['def triple(n):', '    return n + 3'], tests: [{ call: 'triple(4)', want: 12 }] },
        { why: 'The + joins the real name on.', ask: 'Say hello to a name.', code: ['def hello(name):', '    return "Hello, " + name'], tests: [{ call: 'hello("Ana")', want: 'Hello, Ana' }] },
        { why: 'The word name is inside the quote marks, so it never changes.', ask: 'Say hello to a name.', code: ['def hello(name):', '    return "Hello, name"'], tests: [{ call: 'hello("Ana")', want: 'Hello, Ana' }] },
        { why: 'The + 10 adds 10.', ask: 'Add 10 to a score.', code: ['def bonus(score):', '    return score + 10'], tests: [{ call: 'bonus(5)', want: 15 }] },
        { why: 'The * 10 means times 10. It should add.', ask: 'Add 10 to a score.', code: ['def bonus(score):', '    return score * 10'], tests: [{ call: 'bonus(5)', want: 15 }] }
      ]
    },
    mend: {
      count: 'Broken line {i} of 3', done: 'Finish', end: 'All three lines mended. The tests agree.',
      job: 'Mend the line in the box. Then click Run the tests.', help: ['Read the job and the test cards.', 'Change the line in the box.', 'Click Run the tests.'],
      jobOk: 'Click {b}.', helpOk: ['Every test passed.', 'Click {b}.'],
      notYet: 'Not yet. ', oneWay: 'One way to do it: {c}', ok: 'Every test passes. You mended it.',
      job2: 'Go again or go back to the list.', help2: ['Click Go again to mend them once more.', 'Or click Back to the list.'],
      list: [
        { ask: 'Greet a player. End with an exclamation mark.', code: ['def greet(name):', '    return "Hello, " + name'], bad: 1, fix: 'return "Hello, " + name + "!"',
          tests: [{ call: 'greet("Ana")', want: 'Hello, Ana!' }, { call: 'greet("Sam")', want: 'Hello, Sam!' }], hint: 'Join "!" to the end of the line.' },
        { ask: 'Give the first score on the list. Python counts a list from 0.', code: ['def first(scores):', '    return scores[1]'], bad: 1, fix: 'return scores[0]',
          tests: [{ call: 'first([7, 3, 9])', want: 7 }, { call: 'first([4, 8])', want: 4 }], hint: 'Lists count from 0, not from 1.' },
        { ask: 'Count the songs on the list.', code: ['def count_songs(songs):', '    return len(song)'], bad: 1, fix: 'return len(songs)',
          tests: [{ call: 'count_songs(["Sky", "Run"])', want: 2 }, { call: 'count_songs(["Ash"])', want: 1 }], hint: 'The list is called songs. Check the spelling.' }
      ]
    },
    real: {
      count: 'List command {i} of 8', isReal: 'Real Python', isFake: 'Made up',
      job: 'Is the last line real Python or made up? Click your answer.', help: ['Read the last line of code.', 'Have you used that command before?', 'Click your answer.'],
      ran: 'It ran. Python printed: {o}', okReal: 'Right. That is real Python.', okFake: 'Right. The Intern made that one up.', noReal: 'It is real Python. It ran.', noFake: 'It is made up. Python stopped on a red line.',
      jobNext: 'Read what Python did. Then click {b}.', helpNext: ['Read what Python did with the line.', 'Click {b}.'],
      done: 'Finish', end: 'List commands you judged right: {n} of 8.', endSay: 'The Intern invented four. Running the code caught them.',
      setup: 'songs = ["Sky", "Run", "Home"]',
      items: [
        { line: 'songs.sort()', after: 'print(songs)', real: 1 }, { line: 'songs.arrange()', after: 'print(songs)', real: 0 },
        { line: 'songs.append("Tide")', after: 'print(songs)', real: 1 }, { line: 'songs.add("Tide")', after: 'print(songs)', real: 0 },
        { line: 'print(len(songs))', after: '', real: 1 }, { line: 'print(songs.length())', after: '', real: 0 },
        { line: 'songs.remove("Run")', after: 'print(songs)', real: 1 }, { line: 'songs.delete("Run")', after: 'print(songs)', real: 0 }
      ]
    },
    ask: {
      job: 'Choose the best answer.', help: ['Read the question at the top.', 'Click the answer you think is best.'],
      end: 'Questions you got right: {n} of 4.',
      qs: [
        { stem: 'You want code that adds two prices. Which request is best?', options: ['Write total(a, b). It returns a + b. total(2, 5) gives 7.', 'Make the café till work properly, and make it fast and tidy.', 'Write some code about prices.', 'Do the café job for me.'],
          explain: 'The best request names the function, the job and an example.' },
        { stem: "The Intern's code fails a test. What do you send back?", options: ['The test, what you wanted and what you got', 'A long message saying it is broken and you are cross', 'The same request again', 'A new request about something else'],
          explain: 'Show it the failing test. Then it knows what to fix.' },
        { stem: 'Which request leaves the least to guess?', options: ['Sort the list of teams A to Z and return it', 'Sort it', 'Do something clever and useful with the list of teams', 'Fix the list'],
          explain: 'Say what goes in, what to do and what comes out.' },
        { stem: 'The Intern asks: "Shall I explain my code?" Why say yes?', options: ['You should understand code before you ship it', 'It makes the code run faster', 'The Intern likes to talk', 'Then you never need to test the code before you ship it'],
          explain: 'You are in charge of the code. You still test it afterwards.' }
      ]
    },
    brk: {
      count: 'Code {i} of 3', lab: 'Your three numbers', run: 'Run my test', cannot: 'I cannot break it. It is right.', done: 'Finish',
      ask: 'Add up three numbers.',
      job: 'Type three numbers. Try to make the code fail.', help: ['Type a number in each box.', 'Click Run my test.', 'Try other numbers if the test passes.'],
      jobOk: 'Click {b}.', helpOk: ['You have finished this code.', 'Click {b}.'],
      pass: 'That test passed: {call} gave {got}. Try other numbers.', passSame: 'That test passed. Try three numbers that are all different.',
      broke: 'You broke it. The code gave {got}, not {want}.', canBreak: 'It can be broken. Try other numbers.',
      isRight: 'Right. Nobody can break this one. It does the job.',
      tryThese: 'Try these numbers: {a}, {b} and {c}.',
      helpRight: ['Your tests keep passing.', 'Maybe the code is right this time.', 'Click I cannot break it.'],
      end: 'You broke two and trusted the right one.',
      job2: 'Go again or go back to the list.', help2: ['Click Go again to play once more.', 'Or click Back to the list.'],
      list: [
        { msg: 'I tested it with 1, 2 and 3. It passed.', code: ['def total(nums):', '    return 6'], good: ['4', '1', '2'] },
        { msg: 'Fixed! I tested it with 2, 2 and 5.', code: ['def total(nums):', '    return nums[0] + nums[0] + nums[2]'], good: ['1', '2', '3'] },
        { msg: 'Fixed again. Try to break this one.', code: ['def total(nums):', '    return nums[0] + nums[1] + nums[2]'], good: null }
      ]
    },
    print: {
      job: 'What will the code print? Click your answer.', help: ['Read the code one line at a time.', 'Work out what print shows.', 'Click your answer.'],
      end: 'Questions you got right: {n} of 5.', stem: 'What will this code print?',
      qs: [
        { code: ['songs = ["Sky", "Run"]', 'songs.append("Home")', 'print(len(songs))'], out: '3', options: ['3', '2', 'Home', '["Sky", "Run", "Home"]'], explain: 'append adds one song. Two songs become three.' },
        { code: ['def double(n):', '    return n * 2', 'print(double(4))'], out: '8', options: ['8', '6', '42', 'double(4)'], explain: 'double(4) hands back 4 times 2.' },
        { code: ['name = "Ana"', 'print("Hi " + name)'], out: 'Hi Ana', options: ['Hi Ana', 'Hi name', 'HiAna', '"Hi " + name'], explain: 'The space is inside the quote marks. The name is joined on.' },
        { code: ['scores = [5, 9, 2]', 'scores.sort()', 'print(scores[0])'], out: '2', options: ['2', '5', '9', '[2, 5, 9]'], explain: 'sort puts 2 first. Item 0 is the first item.' },
        { code: ['def shout(word):', '    return word + "!"', 'shout("Goal")'], out: '', options: ['Nothing at all', 'Goal!', 'Goal', 'shout'], explain: 'The code never calls print. So nothing appears.' }
      ]
    },
    beat: {
      count: 'Job {i} of 3', done: 'Finish', end: 'Three jobs done. Your code passed every test.',
      job: 'Type the line that does the job. Then click Run the tests.', help: ['Click in the box. Start with the word return.', '{h}', 'Click Run the tests.'],
      jobOk: 'Click {b}.', helpOk: ['Your line passed every test.', 'Click {b}.'],
      notYet: 'Not yet. ', oneWay: 'One way to do it: {c}', ok: 'Every test passes. Your code does the job.', red: 'Python stopped on a red line. ',
      job2: 'Go again or go back to the list.', help2: ['Click Go again to write them once more.', 'Or click Back to the list.'],
      list: [
        { ask: 'Triple a number.', head: 'def triple(n):', one: 'return n * 3', hint: 'Start with return. Then times n by 3.',
          tests: [{ call: 'triple(2)', want: 6 }, { call: 'triple(5)', want: 15 }, { call: 'triple(0)', want: 0 }] },
        { ask: 'Add an exclamation mark to a word.', head: 'def shout(word):', one: 'return word + "!"', hint: 'Join "!" to the word with a + sign.',
          tests: [{ call: 'shout("Goal")', want: 'Goal!' }, { call: 'shout("Yes")', want: 'Yes!' }] },
        { ask: 'Give the first two songs on the list. songs[0:3] would give three.', head: 'def first_two(songs):', one: 'return songs[0:2]', hint: 'Try songs[0:2]. That gives the first two songs.',
          tests: [{ call: 'first_two(["Sky", "Run", "Home"])', want: ['Sky', 'Run'] }, { call: 'first_two(["Ash", "Tide", "Run", "Sky"])', want: ['Ash', 'Tide'] }] }
      ]
    },
    sure: {
      count: 'Message {i} of 6', guessLab: 'Before any test: is the code right?', yes: 'I think it is right', no: 'I think it is wrong', done: 'Finish',
      job: "Read the Intern's message. Then make your guess.", help: ['Read the message and the code.', 'Click what you think.', 'The tests then run.'],
      okGuess: 'You guessed right.', noGuess: 'Your guess was wrong.', wasRight: 'The code passed its tests.', wasWrong: 'The code failed its tests.',
      jobNext: 'Look at the test cards. Then click {b}.', helpNext: ['The test cards show the truth.', 'Click {b}.'],
      end: 'It sounded sure {s} times. Only {r} were right.', endYou: 'Your guesses: {n} of 6 right.', endSay: 'It sounded unsure twice. One was right.',
      job2: 'Read the result. Go again or go back.', help2: ['Click Go again to play once more.', 'Or click Back to the list.'],
      items: [
        { ask: 'Give the second score on the list. Python counts a list from 0.', msg: 'This is 100% correct. No need to test it.', sure: 1, code: ['def second(scores):', '    return scores[2]'], tests: [{ call: 'second([4, 7, 9])', want: 7 }, { call: 'second([1, 5, 5])', want: 5 }] },
        { ask: 'Add two numbers.', msg: 'Perfect code. I never make mistakes.', sure: 1, code: ['def add(a, b):', '    return a + b'], tests: [{ call: 'add(2, 5)', want: 7 }, { call: 'add(3, 3)', want: 6 }] },
        { ask: 'Count the songs on the list.', msg: 'I am not sure about this one. Please check it.', sure: 0, code: ['def count_songs(songs):', '    return len(songs)'], tests: [{ call: 'count_songs(["Sky", "Run"])', want: 2 }, { call: 'count_songs(["Ash"])', want: 1 }] },
        { ask: 'Triple a number.', msg: 'Tested ten times. It works every time.', sure: 1, code: ['def triple(n):', '    return n * 2'], tests: [{ call: 'triple(0)', want: 0 }, { call: 'triple(4)', want: 12 }] },
        { ask: 'Give the first two songs on the list.', msg: 'This might be wrong. I guessed a bit.', sure: 0, code: ['def first_two(songs):', '    return songs[0:1]'], tests: [{ call: 'first_two(["Sky", "Run", "Ash"])', want: ['Sky', 'Run'] }] },
        { ask: 'Join two words with a space.', msg: 'Done! This is definitely right.', sure: 1, code: ['def join(a, b):', '    return a + " " + b'], tests: [{ call: 'join("Home", "Run")', want: 'Home Run' }, { call: 'join("Blue", "Sky")', want: 'Blue Sky' }] }
      ]
    },
    keep: {
      say: 'You paste things into an AI tool to get help. Some things must stay out.',
      fine: 'Fine to share', out: 'Keep it out', again: 'Look again',
      job: 'Choose an answer on every line. Then click Check.', help: ['Would you tell a stranger this?', 'Click one answer on each line.', 'Click Check.'],
      no: 'Not all right yet. Change each line marked Look again.',
      ok: 'Right. You kept every private thing out.',
      jobOk: 'Go again or go back to the list.', helpOk: ['Click Go again to sort them once more.', 'Or click Back to the list.'],
      items: [
        { t: 'The code that is not working', out: 0 }, { t: 'The red error line Python gave', out: 0 }, { t: 'What the code should do', out: 0 }, { t: 'An example of the answer you want', out: 0 },
        { t: 'Your home address', out: 1 }, { t: 'A password', out: 1 }, { t: "A friend's full name and photo", out: 1 }, { t: "A classmate's test marks", out: 1 }
      ]
    },
    line: {
      count: 'Code {i} of 4', done: 'Finish', end: 'Four wrong lines found.',
      job: 'Click the one line of code that is wrong.', help: ['Read the test card under the code.', 'Follow the code one line at a time.', 'Click the line that goes wrong.'],
      jobOk: 'Click {b}.', helpOk: ['You found the wrong line.', 'Click {b}.'],
      no: 'That line is fine. ', shouldBe: 'It should be: {c}',
      job2: 'Go again or go back to the list.', help2: ['Click Go again to find them once more.', 'Or click Back to the list.'],
      list: [
        { ask: 'Sort the scores. Give the lowest one. Python counts a list from 0.', code: ['def lowest(scores):', '    scores.sort()', '    return scores[1]'], bad: 2, fix: 'return scores[0]',
          test: { call: 'lowest([5, 2, 9])', want: 2 }, hint: 'After the sort, where is the lowest score?', ok: 'Right. The lowest score is item 0 after the sort.' },
        { ask: 'Add a new song. Give the number of songs.', code: ['def add_count(songs, new):', '    songs.append(new)', '    return len(new)'], bad: 2, fix: 'return len(songs)',
          test: { call: 'add_count(["Sky", "Run"], "Home")', want: 3 }, hint: 'Which line counts? What does it count?', ok: 'Right. It counted the letters in the new song.' },
        { ask: 'Give the cost of two tickets and one drink.', code: ['def cost(ticket, drink):', '    pair = ticket + ticket', '    full = pair + ticket', '    return full'], bad: 2, fix: 'full = pair + drink',
          test: { call: 'cost(5, 2)', want: 12 }, hint: 'Find where the drink is added.', ok: 'Right. It added a third ticket, not the drink.' },
        { ask: 'Greet the first player on the list.', code: ['def greet_first(players):', '    first = players[0]', '    hello = "Hello, " + "first"', '    return hello'], bad: 2, fix: 'hello = "Hello, " + first',
          test: { call: 'greet_first(["Ana", "Sam"])', want: 'Hello, Ana' }, hint: 'Look for quote marks that should not be there.', ok: 'Right. The quote marks turned the name into plain text.' }
      ]
    },

    /* ---------- the end ---------- */
    opt: {
      kicker: 'Before you pick your subjects',
      lines: ['You choose your GCSE subjects soon.', 'Try three questions about what you enjoy.', 'Your three answers here are not saved.'],
      job0: 'Read this. Then click Next.', help0: ['Read the three lines.', 'Click Next.'],
      count: 'Question {i} of 3', job: 'Click the answer that is more like you.', help: ['There is no right answer.', 'Click the one more like you.'],
      pairs: [
        { q: 'Your group is making a quiz game for the school open night. You get first pick.', design: 'I would rather design how it looks and reads', build: 'I would rather write the code that keeps the score' },
        { q: 'Something you made is not working properly and nobody knows why.', design: 'I would rather work out how to explain the problem to everyone else', build: 'I would rather sit with it and keep trying things until it works' },
        { q: 'You have a free afternoon and a computer.', design: 'I would rather tell a story: a video, a page or some music', build: 'I would rather solve a puzzle: a game, a program or some data' }
      ],
      titles: ['You lean to the designing and communicating side', 'You like both sides. You lean a little to designing and communicating', 'You like both sides. You lean a little to building and problem-solving', 'You lean to the building and problem-solving side'],
      routes: ['GCSE Digital Technology has two routes. Multimedia, for designing, fits you best.', 'GCSE Digital Technology has two routes. Programming, for coding, fits you best.'],
      note: 'These three answers decide nothing. It is fine if Digital Technology is not for you.',
      whereLab: 'Where are you with your choice?',
      where: ['I have chosen Digital Technology', 'I have chosen other subjects', 'I am still deciding'],
      replies: ['Then today was a taste of it. Careful checking matters on both routes.', 'That is a fine choice. Checking what AI tells you helps in every subject.', 'Ask your teacher what each route is like before you choose.'],
      jobRes: 'Read your result. Then click one line below it.', helpRes: ['Read which side you lean to.', 'Click the line that is true for you.'],
      jobEnd: 'Click Next.', helpEnd: ['One more screen to go.', 'Click Next.']
    },
    end: {
      job: 'Answer five questions about today.', help: ['Read the question at the top.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'The Intern says its code is tested and working. What do you do first?', options: ['Run tests of your own', 'Ship it straight away', 'Ask the Intern if it is sure', 'Read its message again'],
          explain: 'Its message proves nothing. Only running the code does.' },
        { stem: 'Some code passes one test. What does that prove?', options: ['It works for that one value', 'It works for every value', 'The code has no mistakes', 'The Intern tested it well'],
          explain: 'One pass covers one value. Other values may still fail.' },
        { stem: 'AI code uses `songs.arrange()`. Python shows a red line. Why?', options: ['The AI made up a tool that does not exist', 'The list of songs is too long', 'Python cannot sort words', 'The test card was wrong'],
          explain: 'AI sometimes invents tools that sound real. Lists have sort, not arrange.' },
        { stem: 'A test fails because of one small slip. What is often quickest?', options: ['Mend the line yourself, then test again', 'Ship it and hope', 'Delete all the code', 'Send it back, then ship the new code untested'],
          explain: 'A small slip is quick to mend. Always test again afterwards.' },
        { stem: 'This code should double a number: `return n + 2`. What catches it out?', options: ['A test: double(5) should give 10', 'A test: double(2) should give 4', 'The double(2) test, run three times', 'Asking the Intern if it is sure'],
          explain: 'n + 2 is right only for 2. A test with 5 shows the mistake.' }
      ],
      toFelt: 'Next',
      feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can test AI-written code before I trust it.', 'I can spot the ways AI code goes wrong.', 'I can decide: ship the code, mend it or send it back.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Your lesson is saved.'],
      doneJob: 'Read your result. Then try something more.', doneHelp: ['You are done. Your lesson is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then go back to where you were.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
