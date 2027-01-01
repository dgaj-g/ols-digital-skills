/* J1 Lesson 7, Switches & Secrets: every word a pupil reads.
   Rules these obey: full sentences; no sentence over 14 words; plain classroom words; "click", never "tap";
   every screen has a job line and a Stuck? Show me help of one to three short steps; 25 prose words a screen at most. */
(function (g) {
  g.STRINGS = {
    title: 'Switches & Secrets',
    jobLead: 'Your job now: ',
    chips: ['Start', 'Door 1', 'Door 2', 'Door 3', 'Door 4', 'More to try', 'End questions'],
    helpBtn: 'Stuck? Show me', helpBack: 'Got it',
    tagPress: 'Click this', tagChoose: 'Choose one', tagSwitch: 'Click a switch', tagSwitches: 'Click the switches', tagType: 'Type here', tagStart: 'Start here', tagRow: 'Click a row',
    helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    endBtn: 'Go to the end questions', endDone: 'See your result',
    next: 'Next', start: 'Start', nextJob: 'Read the line under the lock. Then click Next.',
    words: { sayLeft: 'Letters left: {n}', minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },
    aria: 'Switch {i}, {s}', on: 'on', off: 'off',
    doorsAria: 'Four doors. {n} of them are open.',
    nums: ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'],

    clock: 'Time left to get out: {t}', clockOver: 'The clock has run out. Keep going.',
    where: 'Door {d} · Step {i} of {of}',
    cost: 'That cost you 15 seconds.',
    total: 'The lamps add up to',
    tryLock: 'Try the lock', plate: 'Opens at {n}', letterBox: 'Letter {i}', eq: '= {n}',

    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'Read the line under the answers. Then click {b}.', helpNext: ['Read the line under the answers.', 'Click {b}.'] },
    ask: { job: 'Answer the question.', help: ['Read the question at the top.', 'Click the answer you think is right.'] },

    hook: {
      job0: 'Click the switch.', say0: 'It is dark. There is one switch.', help0: ['Find the switch with the ring round it.', 'Click it.'], tag: 'Click this switch',
      job1: 'Read this. Then click Next.', big: 'You are locked in.', say1: 'Four locked doors stand in your way. Every lock is a row of switches.', help1: ['Read the two lines.', 'Click Next.']
    },
    about: {
      job: 'Read this. Click Start.', kicker: 'What today is about',
      lines: ['A computer is full of tiny switches. Each is on or off.', 'Today you see how they store numbers and words.'],
      help: ['Read the two lines.', 'Click Start.']
    },
    ready: {
      job: 'Start the clock.', big: 'You have 35 minutes to get out.', say: 'There are four doors. A wrong try at a lock costs 15 seconds.',
      go: 'Start the clock', help: ['Click Start the clock.']
    },

    find: {
      job: 'Make every pattern you can with these {w} switches.',
      say2: 'A pattern is which lamps are on and which are off. Make them all to open the lock.', say3: 'You said how many patterns three switches make. Now find them all.',
      count: 'Patterns found: {n} of {of}',
      help: ['Click a switch. Its lamp goes on or off.', 'Make a pattern that is not in your list.', 'The faint lamps show one you have not made.'],
      done: 'All {of} patterns found. The lock opens.',
      helpDone: ['Read the line under the lock.', 'Click Next.']
    },
    learn: {
      job: 'Turn on one lamp at a time. Find what each lamp is worth.', say: 'The lock shows what your lamps add up to.',
      help: ['Turn every lamp off.', 'Turn on one lamp. Read the total.', 'Do the same for each lamp.'],
      done: 'You found all five: 16, 8, 4, 2 and 1.', helpDone: ['Read the line under the lock.', 'Click Next.']
    },
    make: {
      job: 'Make the lamps add up to {n}. Then try the lock.',
      saySeen: 'This lock opens at one number.', sayBlind: 'This lock does not show the total. Add the lamps up yourself.', sayBare: 'These lamps have no numbers on them.', sayBareShown: 'Now the lamps show their numbers.',
      sayByte: 'Eight lamps this time. This lock does not show the total.', sayShown: 'Now the lock shows the total.',
      ok: 'The lock opens. {sum} make {n}.', no: 'The lock stays shut. Your lamps add up to {t}. It needs {n}.',
      helpSeen: ['Click switches to turn lamps on.', 'Watch the total until it says {n}.', 'Click Try the lock.'],
      helpBlind: ['Start with the biggest lamp that fits in {n}.', 'Add smaller lamps until you reach {n}.', 'Now you have {t}. At {n}, click Try the lock.'],
      helpBare: ['The lamps are worth 16, 8, 4, 2 and 1.', 'Start with the biggest lamp that fits in {n}.', 'Now you have {t}. At {n}, click Try the lock.'],
      helpDone: ['Read the line under the lock.', 'Click Next.']
    },
    read: {
      job: 'Work out the number these lamps make. Type it in.', say: 'This lock is already set. What number is it showing?',
      ok: 'The lock opens. {sum} make {n}.', ok31: 'The lock opens. 31 is the biggest number five lamps can make.',
      no: 'The lock stays shut. {x} is not the number.', hint: 'Add up {sum}.',
      help: ['Find the lamps that are on.', 'Add up their numbers.', 'Type the total. Click Try the lock.'], helpDone: ['Read the line under the lock.', 'Click Next.']
    },
    crack: {
      job: 'Work out the secret word. Then try the lock.', say: 'Five lamps make one letter. A is 1, B is 2, up to Z at 26.', say2: 'This word is longer.',
      ok: 'The lock opens. The word was {w}.', no: 'Not yet. The letters with a cross are wrong.', hint: 'Each wrong group now shows what its lamps add up to.',
      help: ['Add up the lamps in one group.', 'Find that number in the alphabet below.', 'Type its letter in the box under the lamps.'], helpDone: ['Read the line under the lock.', 'Click Next.']
    },
    spell: {
      job: 'Make the lamps spell {w}. Then try the lock.', say: 'Now you set the lamps. Each letter has its own five lamps.',
      ok: 'The lock opens. Your lamps spell {w}.', no: 'Not yet. The letters with a cross are wrong.', hint: '{c} is number {n}. Make its lamps add up to {n}.',
      help: ['Find the letter\'s number in the alphabet below.', 'Turn on lamps that add up to that number.', 'Do this for every letter. Then try the lock.'], helpDone: ['Read the line under the lock.', 'Click Next.']
    },
    max: {
      job: 'Turn on every lamp. Find the biggest number this lock can make.', say: 'What do eight lamps add up to when all are on?',
      done: '255 is the biggest number eight bits can store.', idea: 'Eight bits together are called a byte.',
      help: ['Click every switch that is off.', 'Read the total when all eight lamps are on.'], jobDone: 'Read the two lines under the lock. Then click Next.', helpDone: ['Read the two lines under the lock.', 'Click Next.']
    },
    dial: {
      aria: 'A dial with the numbers 0 to 9',
      job: 'Read the dial. Click the number the needle is on.', say: 'A number from 0 to 9 comes down a long, crackly wire.',
      count: 'Reading {i} of 3', sent: 'Number sent', read: 'You read',
      sum: '{k} of your 3 readings matched the number sent.', why: 'The wire moved the needle. Ten numbers on one dial sit too close together.',
      help: ['Watch where the needle rests.', 'Click the number nearest to it.'], jobDone: 'Read your three readings. Then click Next.', helpDone: ['Read your three readings.', 'Click Next.']
    },
    lamps: {
      job: 'Read the lamps. Click the number they make.', say: 'The same wire now carries four lamps. Each is on or off.',
      count: 'Reading {i} of 3', sent: 'Number sent', read: 'You read',
      sum: '{k} of your 3 readings matched the number sent.', why: 'The lamps flickered. You could still tell on from off.', whyLow: 'A bright lamp is on, even when it flickers. A faint glow is off.',
      help: ['Find the lamps that are on.', 'Add up their numbers.', 'Click the total.'], jobDone: 'Read your three readings. Then click Next.', helpDone: ['Read your three readings.', 'Click Next.']
    },
    open: { job: 'Read this. Go to Door {d}.', go: 'Go to Door {d}', help: ['Read the lines.', 'Click Go to Door {d}.'] },

    d1: {
      ask3: { stem: 'Two switches made 4 patterns. How many patterns will three switches make?', options: ['8 patterns', '6 patterns', '5 patterns', '9 patterns'], after: 'Now check it. The next lock has three switches.' },
      ask4: { stem: 'Three switches made 8 patterns. How many patterns will four switches make?', options: ['16 patterns', '12 patterns', '10 patterns', '9 patterns'], after: 'Each extra switch doubles the patterns. Double 8 is 16.' },
      open: { big: 'Door 1 is open.', idea: 'One switch, on or off, is called a bit.' }
    },
    d2: {
      ask: { stem: 'The lamps are worth 16, 8, 4, 2 and 1. What do you notice?', options: ['Each lamp is worth double the lamp on its right.', 'Each lamp is worth 2 more than the lamp on its right.', 'Each lamp is worth 10 more than the lamp on its right.', 'Every lamp is worth the same.'], after: 'Double 1 is 2. Double 2 is 4. Double 4 is 8.' },
      open: { big: 'Door 2 is open.', idea: 'A computer stores a number as a pattern of bits.' }
    },
    d3: {
      ask: { stem: 'There are 26 letters. Each letter needs its own pattern. What is the smallest number of lamps that will do?', options: ['5 lamps', '4 lamps', '3 lamps', '26 lamps'], after: 'Four lamps make only 16 patterns. Five lamps make 32 patterns. That covers 26 letters.',
        help: ['Four lamps make 16 patterns.', 'Each extra lamp doubles the patterns.', 'Click the smallest number that covers 26 letters.'] },
      open: { big: 'Door 3 is open.', idea: 'The same bits can mean a number or a letter.' }
    },
    d4: {
      ask8: { stem: 'This lock has eight lamps. What is the lamp with the question mark worth?', options: ['128', '100', '72', '65'], after: 'Each lamp is worth double the one on its right. Double 64 is 128.', pic: 'q8' },
      why: { stem: 'Why do computers use only on and off?', options: ['On and off are easy to tell apart, even on a bad wire.', 'A switch can only ever store the number 1.', 'On and off make the lamps last longer.', 'Nobody has tried using anything but on and off.'], after: 'On and off are far apart. The ten numbers on a dial get mixed up.' }
    },
    out: {
      job: 'Read your result. Then see what else you can try.', big: 'You are out!',
      sayIn: 'You opened four doors with {t} left on the clock.', sayOver: 'You opened all four doors. The clock had run out.',
      go: 'See more to try', help: ['Read your result.', 'Click See more to try.']
    },

    x: {
      job: 'Choose something to try.', help: ['Click any box to open it.', 'You can come back to this list at any time.'],
      back: 'Back to the list', done: 'Done', bestLocks: 'Most locks opened: {n}', bestBig: 'Most rounds right: {n} of 10',
      tiles: [
        { id: 'set', t: 'Set a secret', d: 'Lock a word in lamps for the person beside you.' },
        { id: 'speed', t: 'Speed locks', d: 'Open as many locks as you can in 60 seconds.' },
        { id: 'pic', t: 'Hidden picture', d: 'Set eight rows of lamps. A picture appears.' },
        { id: 'colour', t: 'Colours are numbers', d: 'Mix a colour with six switches.' },
        { id: 'big', t: 'Bigger or smaller', d: 'Two rows of lamps. Click the bigger number.' },
        { id: 'name', t: 'Your word in lamps', d: 'Type a word. See it as bits.' },
        { id: 'riddle', t: 'Riddles in lamps', d: 'Four riddles. Each answer is hidden in lamps.' },
        { id: 'draw', t: 'Draw in bytes', d: 'Draw your own picture. See its eight numbers.' },
        { id: 'double', t: 'Double it', d: 'The lamps move one place. Work out the new number.' },
        { id: 'flip', t: 'Tangled switches', d: 'Five puzzles. Each switch flips more than one lamp.' }
      ]
    },
    set: {
      job0: 'Choose a word. Do not let the person beside you see.', say0: 'Your word will show as lamps only.', solo: 'Nobody is beside me',
      help0: ['Click one word.', 'Or click Nobody is beside me.'],
      job1: 'Now let the person beside you work out your word.', job1solo: 'Work out the secret word. Then try the lock.', say1: 'Five lamps make one letter. They type the letters in the boxes.', say1solo: 'Five lamps make one letter. A is 1, B is 2.',
      ok: 'Cracked! The word was {w}.', no: 'Not yet. The letters with a cross are wrong.', tell: 'Show the word', told: 'The word was {w}.', again: 'Set another word', jobDone: 'Set another word or go back to the list.',
      help1: ['Add up the lamps in one group.', 'Find that number in the alphabet below.', 'Type its letter in the box under the lamps.'], helpDone: ['Click Set another word to go again.', 'Or click Back to the list.']
    },
    speed: {
      job0: 'Click Start when you are ready.', say0: 'You get 60 seconds. Each lock opens the moment your lamps are right.', help0: ['Click Start.'],
      job1: 'Make the lamps add up to the number.', go: 'Start', target: 'Make {n}', left: '{s} seconds left', score: 'Locks opened: {n}',
      help1: ['Click switches until the lamps add up to the number.', 'The lock opens by itself.'],
      job2: 'Read your score. Then go again or go back.', end: 'You opened {n} locks in 60 seconds.', best: 'Your best is {n} locks.', again: 'Go again', help2: ['Click Go again to beat your score.', 'Or click Back to the list.']
    },
    pic: {
      job: 'Click squares to make each row add up to its number.', say: 'Each row is one byte. A right row stays fixed.',
      help: ['Read the number beside a row.', 'The numbers along the top show each square\'s worth.', 'Click squares until the row adds up to its number.'],
      jobDone: 'Look at your picture. Then try another or go back.', done: 'It is a {name}! Eight bytes made this picture.', names: { heart: 'heart', face: 'face', house: 'house' },
      again: 'Try another picture', helpDone: ['Click Try another picture.', 'Or click Back to the list.']
    },
    colour: {
      job: 'Make your colour match the one on the left.', say: 'Two switches set the red. Two set the green. Two set the blue.',
      count: 'Colour {i} of 5', target: 'Match this', yours: 'Your colour', red: 'Red', green: 'Green', blue: 'Blue',
      ok: 'Matched!', nextC: 'Next colour', jobOk: 'Read this. Then click Next colour.',
      help: ['Click the switches. Watch your colour change.', 'More red lamps on means more red.', 'Make it the same as the colour on the left.'],
      jobDone: 'Read this. Then play again or go back.', done: 'Six bits make 64 colours. Your screen is made of tiny dots. Each dot uses 24 bits for its colour.', again: 'Play again', helpDone: ['Click Play again.', 'Or click Back to the list.'], helpOk: ['Click Next colour.']
    },
    big: {
      job: 'Click the row of lamps that makes the bigger number.', count: 'Round {i} of 10',
      right: 'Right. {a} is bigger than {b}.', wrong: 'No. {a} is bigger than {b}.', nextR: 'Next round', seeScore: 'See my score', jobNext: 'Read the line under the lamps. Then click {b}.', helpNext: ['Read the line under the lamps.', 'Click {b}.'],
      help: ['Find the first lamp that is on in each row.', 'The one further left wins.', 'Both the same? Look at the next lamp that is on.'],
      jobDone: 'Read your score. Then play again or go back.', end: 'You got {n} of 10 right.', best: 'Your best is {n} of 10.', again: 'Play again', helpDone: ['Click Play again to beat your score.', 'Or click Back to the list.']
    },
    name: {
      job: 'Type a word of up to ten letters.', say: 'Every letter you type becomes five bits.', bits: 'Your word uses {n} bits.',
      help: ['Click in the box.', 'Type any word. Watch the lamps.'], box: 'Your word'
    },

    riddle: {
      qs: [{ q: 'What has keys but cannot open a door?', w: 'PIANO' }, { q: 'What has hands but cannot clap?', w: 'CLOCK' }, { q: 'What gets wetter the more it dries?', w: 'TOWEL' }, { q: 'What has teeth but cannot bite?', w: 'COMB' }],
      count: 'Riddle {i} of 4', job: 'Type a letter under every group of lamps. Then click Check.', check: 'Check',
      ok: 'Yes. The answer is {w}.', nextR: 'Next riddle', finish: 'Done',
      jobOk: 'Read the line under the lamps. Then click {b}.', helpOk: ['Read the line under the lamps.', 'Click {b}.'],
      help: ['Add up the lamps in one group.', 'Find that number in the alphabet below.', 'Type its letter under that group. Do every group.'],
      jobDone: 'Read this. Then play again or go back.', done: 'You solved all four riddles. Every letter was only five bits.', again: 'Play again', helpDone: ['Click Play again.', 'Or click Back to the list.']
    },
    draw: {
      job: 'Click squares to draw your own picture.', say: 'Try the first letter of your name.', say2: 'Each row is one byte. Its number is on the left.',
      tag: 'Click squares', clear: 'Clear my picture',
      help: ['Click a square to turn it on.', 'Click it again to turn it off.', 'Watch the number beside that row change.']
    },
    double: {
      count: 'Round {i} of 5', job: 'Work out the new number. Type it, then click Check.',
      say: 'Every lamp that is on will move one place left.', ask: 'What number will the lamps make then?', check: 'Check',
      no: 'Not yet. Each lamp will be worth twice as much.', hint: 'Work out {a} add {a}.',
      ok: 'Right. The lamps moved left. The number {a} became {b}.', nextR: 'Next round', finish: 'Done',
      jobOk: 'Read the line under the lamps. Then click {b}.', helpOk: ['Read the line under the lamps.', 'Click {b}.'],
      help: ['Add up the lamps to find the number now.', 'Each lamp will be worth twice as much.', 'Type the new number. Click Check.'],
      jobDone: 'Read this. Then play again or go back.', done: 'Moving every lamp one place left doubles the number.', again: 'Play again', helpDone: ['Click Play again.', 'Or click Back to the list.']
    },
    flip: {
      count: 'Puzzle {i} of 5', job: 'Make the lamps add up to {n}.', want: 'Make {n}',
      say: 'These switches are tangled. Each one flips its own lamp and the lamps beside it.',
      ok1: 'Solved in 1 click. That is the fewest possible.', okBest: 'Solved in {n} clicks. That is the fewest possible.', ok: 'Solved in {n} clicks. The fewest possible is {m}.',
      reset: 'Start this puzzle again', nextP: 'Next puzzle', finish: 'Done',
      jobOk: 'Read the line under the lamps. Then click {b}.', helpOk: ['Read the line under the lamps.', 'Click {b}.'],
      help: ['Each switch flips the lamps beside it too.', 'Click the switch with the ring round it.', 'The ring moves on. Click each switch it marks.'],
      jobDone: 'Read this. Then play again or go back.', done: 'You solved all five puzzles.', again: 'Play again', helpDone: ['Click Play again.', 'Or click Back to the list.']
    },

    end: {
      job: 'Answer five questions about today.', help: ['Read the question at the top.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'What is a bit?', options: ['One switch that is on or off', 'A row of eight lamps', 'A number bigger than 255', 'One letter of the alphabet'], explain: 'A bit is one switch. It is on or off.' },
        { stem: 'How many bits are in one byte?', options: ['8 bits', '5 bits', '2 bits', '26 bits'], explain: 'Eight bits together are called a byte.' },
        { stem: 'Sam says a bit and a byte are the same thing. Is Sam right?', options: ['No. A byte is eight bits together.', 'Yes. They are two names for one switch.', 'No. A bit is eight bytes together.', 'Yes. Both mean a number up to 255.'], explain: 'A bit is one switch. A byte is eight of them.' },
        { stem: 'What number do these lamps make?', pic: '10011', options: ['19', '3', '25', '10011'], explain: 'The lamps worth 16, 2 and 1 are on. They make 19.' },
        { stem: 'A number is sent down a long, crackly wire. Which is easiest to read correctly?', options: ['Lamps that are on or off', 'A dial with the numbers 0 to 9', 'A dial with the numbers 0 to 99', 'They are all as easy as each other'], explain: 'On and off are far apart. A crackly wire cannot mix them up.' }
      ],
      toFelt: 'Next',
      feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can say what a bit and a byte are.', 'I can turn a row of lamps into a number.', 'I can say why computers use only on and off.'], feltOpts: ['Not yet', 'Nearly', 'Yes'],
      enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'],
      finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then try something more.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then go back to where you were.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },

    /* For the teacher brief (not shown to pupils). */
    teacher: { stop: 'Click Go to the end questions now.' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
