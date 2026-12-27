/* every word on the lesson page around the game (J2 L10, Outbreak) */
(function (g) {
  g.STRINGS = {
    title:'Outbreak', helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips:['Start','Night 1','Night 2','Worm','Night 3','Storm','Show','More to try','End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result', helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', start: 'Start',
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to the games you played.', 'Click the answer you think is right.'],
      qs: [
      { stem: 'The same file turns up on three computers overnight. Nobody opened anything. What did it?', options: ['A worm', 'A virus', 'A Trojan', 'A keylogger'], explain: 'A worm copies itself across a network. Nobody has to open anything.' },
      { stem: 'A free game has something nasty hidden inside it. What is that called?', options: ['A Trojan', 'A worm', 'A backup', 'A firewall'], explain: 'A Trojan looks like something you want. The nasty part is hidden inside.' },
      { stem: 'One computer in a room has a worm. What do you do first?', options: ['Unplug it from the network.', 'Copy its files to every computer.', 'Turn the screen off.', 'Wait until the morning.'], explain: 'The worm cannot reach the others down a cable that is out.' },
      { stem: 'What is a backup for?', options: ['Getting your files back', 'Stopping an attack getting in', 'Making the computer faster', 'Finding out who sent the worm'], explain: 'A backup does not stop an attack. It brings back what you lost.' },
      { stem: 'What does a keylogger do?', options: ['It writes down every key you press.', 'It locks the keyboard.', 'It copies itself down the network cable.', 'It keeps your passwords safe.'], explain: 'It is spying on what you type. It is after your passwords.' }
    ],
    toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can say what a virus, a worm, a Trojan, a keylogger and spyware each do.', 'I can pick the right way to stop an attack and say why.', 'I can say how a threat spreads if nobody stops it.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    menu: { job: 'Click a game.', help: ['Click any game you like.', 'You can play each one as often as you want.', 'When you are ready, click Go to the end questions.'], big:'The street is safe. Now try these.', best: 'Best: {n}', none: 'Not played yet' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
