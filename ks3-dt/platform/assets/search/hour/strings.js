/* J2 L5 THE SEARCH — every pupil-facing string of the hour, in one table.
   The bang's captions live in the frozen search/film.js (chapter 0) and are not repeated here.
   {n}-style slots are filled by the engine with HER numbers. The words gate (hour/wordsgate.js) reads this file. */
(function () {
  'use strict';
  var S = {};
  S.strip = ['Do now', '1 The tracks', '2 The walls', '3 The growing square', '4 The way home', 'Home'];
  S.btn = { next: 'Next', back: 'Back', run: 'Run', stop: 'Stop it', pause: 'Pause', home: 'Home', carryOn: 'Carry on', startAgain: 'Start again',
    nameHer: 'Name her', finish: 'Finish', tryAgain: 'Try again' };
  S.common = { paused: 'Paused. Click Pause again to carry on.', runningOut: 'Running out of time? You have finished this chapter, and your place is saved. Click Home to stop here. To keep going, click Carry on.',
    welcome: 'Welcome back, {name}. You were at {chapter}. {lamb} is safe in the barn.', welcomeNoLamb: 'Welcome back, {name}. You were at {chapter}.',
    windBack: 'BEEP is back where this step began. The code you typed is still there.' };
  S.close = { kicker: 'HOME',
    barn: ['The lamb is in the barn, out of the snow. Her mother has found her.', 'NUALA: Thank you. Thank you. Thank you.', 'BEEP: Your short loops made me carry out over 100 instructions tonight.', 'BEEP: A loop lets a few short lines do a lot of work.'],
    nameTalk: 'Dad says whoever found the lamb gets to name her.', nameH: 'Type a name for the lamb, then click Name her.', nameEmpty: 'Type a name for the lamb first.', named: '{lamb} it is. Welcome home, {lamb}.',
    badges: [['The Tracks', 'You flew your first loop.'], ['The Growing Square', 'You used i to make the square grow.'], ['The Way Home', 'You named three loop bugs.']], badgeKicker: 'BADGE EARNED', badgesKicker: 'BADGES EARNED',
    recapH: 'What you did in this lesson.', recap: ['A loop does the same job many times. range says how many.', 'First count the things BEEP must light. If there are 4 walls, you write range(4).',
      'The counter i counts the rounds, and it starts at 0. The loop can use it, for example forward(i * 10).', 'A loop bug has a name: off by one, wrong turn, never stops.'],
    freeH: 'Pick a card. Write a loop that draws it.',
    freeCards: [
      { id: 'tri', name: 'Triangle', goal: 'Draw 3 equal sides. BEEP must end where it began.', few: 'A triangle has 3 sides. Yours has {n}.', hint: 'Hint: use left(120) after each side.' },
      { id: 'pent', name: 'Pentagon', goal: 'Draw 5 equal sides. BEEP must end where it began.', few: 'A pentagon has 5 sides. Yours has {n}.', hint: 'Hint: use left(72) after each side.', cross: 'That is a star. The sides of a pentagon never cross.' },
      { id: 'star', name: 'Star', goal: 'Draw 5 equal lines that make a star.', few: 'This star has 5 lines. Yours has {n}.', hint: 'Hint: use left(144) after each line.', cross: 'The lines must cross. Turn further after each line.' },
      { id: 'stairs', name: 'Stairs', goal: 'Draw 8 or more lines, like stairs. Turn left(90), then right(90), and repeat.', few: 'Stairs need 8 or more lines. Yours has {n}.', hint: 'Hint: in the loop, write forward(30), then left(90), then forward(30), then right(90).', turn: 'Every turn must be left(90) or right(90).', alt: 'Turn left, then right, then left again.' },
      { id: 'grow', name: 'Growing', goal: 'Draw 8 or more lines. Make each line longer than the one before.', few: 'Make 8 or more lines. Yours has {n}.', hint: 'Hint: forward(i * 10) makes each line longer.', grow: 'Each line must be longer than the one before.' }],
    freeNotYet: 'Not yet.', freeEqual: 'Make every line the same length.', freeClosed: 'BEEP must end where it began.',
    freeGot: '{name} done. {k} of 5 cards done.', freeAll: 'All 5 cards done. Draw anything you like, then click Finish.',
    freeNotRun: 'BEEP cannot fly that. Type a for loop.',
    freeLine: 'BEEP cannot read line {n}. Check what you typed on that line.',
    finished: 'The Search is finished. Your place is saved.' };
  /* "Stuck? Show me" (hour/help.js, 3 Dec 2026): the steps for what is on screen now. `code` shows as code.
     {next} is the words on the button she must press; {who} is BEEP or NUALA. Each step 10 words or fewer.
     Kept apart from S (window.SearchHelp) because S mirrors config.strings in content-src j2-05.json; the words gate reads both. */
  var HELP = { btn: 'Stuck? Show me', how: 'Do this', back: 'Got it', stuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagPress: 'Click this', tagChoose: 'Choose one', tagType: 'Type here', tagRead: 'Read this',
    soon: 'Wait for the {next} button to appear. Then click it.',
    tour: ['Read the note.', 'Click Next on the note.'],
    readit: ['Look at the phone. A message has come in.', 'Click Read it.'],
    film: ['Read the words on the screen.', 'Click Next.'],
    stop: ['Look at BEEP. It will never stop on its own.', 'Click Stop it.'],
    watch: ['Watch BEEP fly your lines.', 'Wait for BEEP to stop.'],
    guess: ["Read Dad's flight in the box.", 'Click the button that says what you think will happen.', 'Then click Run to see.'],
    guessRun: ['Click Run to see if you were right.'],
    quiz: ['Read the question.', 'Click the answer you think is right.', 'If it is wrong, read why. Then pick again.'],
    quizDone: ['Read why your answer is right.', 'Click {next}.'],
    name: ['Click in the box.', 'Type a name for the lamb.', 'Click {next}.'],
    free: ['Pick a card. Read its goal under the cards.', 'Type a for loop in the box. Click Run.', 'Click Finish when you want to stop.'],
    warn: ['Read the orange line under the box. It says what is wrong.'],
    done: ['Read the line under the box.', 'Click {next}.'],
    talk: ['Read what {who} says.', 'Click {next}.'],
    read: ['Read the words on the right.', 'Click {next}.'],
    wait: ['Watch the story.', 'Wait a moment for the next thing to do.'],
    taskAny: ['Read the lines on the card.', 'Type them in the box.', 'Click Run.'],
    task: {
      t2: ['Click in the box.', 'Type `forward(10)`, then press Enter.', 'Type `look()`, then click Run.'],
      t3: ['Type `forward(10)`, then press Enter.', 'Type `look()`, then press Enter.', 'Repeat both lines for each print. Click Run any time.'],
      t6: ['Type `for i in range(20):` then press Enter.', 'Type `forward(10)`. The box puts the spaces in.', 'Press Enter, type `look()`, then click Run.'],
      w2: ['Count the walls of the field on the map.', 'Type the first line. Change the ? to your count.', 'Type the other 2 lines, then click Run.'],
      w3: ['Count the walls of the sheepfold on the map.', 'Type the first line. Change the ? to your count.', 'Type the other 2 lines, then click Run.'],
      w4: ['Count the walls of the field on the map.', 'Type the first line. Change the ? to your count.', 'Type the other 2 lines, then click Run.'],
      g2: ['Type `for i in range(3):` then press Enter.', 'Type `say(i)`, then click Run.', 'Listen to BEEP count the rounds.'],
      g3: ['Type the 3 lines from the card.', 'The box puts the spaces in for you.', 'Click Run. Watch the square grow.'],
      h2: ["Read Dad's flight. Which number says how many rounds?", 'Change that number so BEEP lights 6 gates.', 'Click Run.'],
      h3: ["Read Dad's flight. Which number is the turn?", 'Use the turn you used for the square field.', 'Change it, then click Run.'],
      h4: ['Change `while True:` to a for loop with range.', 'How many 10 metre steps make 60 metres?', 'Put that number inside `range( )`, then click Run.'] } };
  window.SearchStrings = S;
  window.SearchHelp = HELP;
})();
