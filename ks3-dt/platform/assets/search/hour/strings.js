/* J2 L5 THE SEARCH — every pupil-facing string of the hour, in one table.
   The bang's captions live in the frozen search/film.js (chapter 0) and are not repeated here.
   {n}-style slots are filled by the engine with HER numbers. The words gate (hour/wordsgate.js) reads this file. */
(function () {
  'use strict';
  var S = {};
  S.strip = ['Do now', '1 The tracks', '2 The walls', '3 The growing square', '4 The way home', 'Home'];
  S.btn = { next: 'Next', back: 'Back', run: 'Run', stop: 'Stop it', pause: 'Pause', home: 'Home', carryOn: 'Carry on', startAgain: 'Start again',
    nameHer: 'Name her', finish: 'Finish', tryAgain: 'Try again' };
  S.common = { paused: 'Paused. Click Pause again to carry on.', runningOut: 'Running out of time? Finish this chapter and click Home. Your place is saved.',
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
  window.SearchStrings = S;
})();
