/* every word on the lesson page around the game (J3 L12, Gulp!) */
(function (g) {
  g.STRINGS = {
    title:'Gulp!', helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips:['Your star','Dot','Moss','Biscuit','Pip','Your film','More to try','End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result', helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', start: 'Start',
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to the film you made.', 'Click the answer you think is right.'],
      qs: [
      { stem: 'What is a frame?', options: ['One picture in a film', 'The edge of the screen', 'The sound in a film', 'The last scene of a film'], explain: 'A film is lots of still pictures shown one after another. Each one is a frame.' },
      { stem: 'A ball in your film looks as if it is floating down. What makes it drop fast?', options: ['Make each gap bigger than the last.', 'Make all the gaps the same.', 'Make each gap smaller than the last.', 'Use the same picture five times.'], explain: 'Growing gaps look like falling. Even gaps look like floating.' },
      { stem: 'You show the same pictures at 24 a second, not 6. What changes?', options: ['Each picture is gone sooner.', 'Each picture stays up for longer.', 'The film gets more pictures.', 'The pictures get bigger.'], explain: 'More pictures a second means each one is on the screen for less time.' },
      { stem: 'What is a keyframe?', options: ['A main picture in a move', 'The first page of a script', 'A picture with a mistake in it', 'A picture of a key'], explain: 'Animators make the main pictures first. Then they fill in the pictures between them.' },
      { stem: 'Why do animators squash a character when it lands?', options: ['It looks soft and heavy.', 'It makes the film shorter.', 'It hides the floor.', 'It saves using a frame.'], explain: 'This is called squash and stretch. It makes a landing look real.' }
    ],
    toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can make a character move by changing it a little in each frame.', 'I can explain how the number of frames each second changes the way movement looks.', 'I can watch my animation back, find what looks wrong and improve it.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    menu: { job: 'Click a film or a game.', help: ['Click any picture you like.', 'You can do each one as often as you want.', 'When you are ready, click Go to the end questions.'], big:'Your film is finished. Now try these.', none: 'Not played yet' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
