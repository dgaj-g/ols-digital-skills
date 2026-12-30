/* every word on the lesson page around the game (J2 L11, Gert's Hotel) */
(function (g) {
  g.STRINGS = {
    title:'Gert’s Hotel', helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips:['The sign','The dark','The cat','The bears','The door','The race','Sorry','A page','Smashed','Your place','More to try','End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result', helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', start: 'Start',
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to what you changed.', 'Click the answer you think is right.'],
      qs: [
      { stem: 'The giant cannot read the sign. The letters are tiny. Which line of code do you change?', options: ['font-size', 'color', 'gap', 'border-radius'], explain: 'font-size is how big the letters are.' },
      { stem: 'The cat will only sleep in round rooms. Which line of code do you change?', options: ['border-radius', 'font-size', 'color', 'gap'], explain: 'border-radius is how round the corners are.' },
      { stem: 'The letters are pale yellow on a white page. Nobody can read them. What is the best fix?', options: ['Make the letters much darker', 'Make the letters a brighter yellow', 'Make the corners rounder', 'Make the gap wider'], explain: 'Words are easy to read when they stand out from the colour behind.' },
      { stem: 'The hotel has gap: 40px. You change it to gap: 5px. What do you see?', options: ['The rooms move closer together', 'The letters get smaller', 'The corners go square', 'The background gets darker'], explain: 'gap is the space between the rooms. A smaller number means less space.' },
      { stem: 'The code for a button is <button>Come in</button>. Which part does a visitor see?', options: ['Come in', '<button>', '</button>', 'All of it'], explain: 'The parts in pointed brackets are for the browser. The visitor sees the words between them.' }
    ],
    toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can change the size, colour and shape of things on a web page.', 'I can choose colours that make words easy to read.', 'I can change a web page to suit the people who visit it.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    menu: { job: 'Pick what to play next.', help: ['Click any picture you like.', 'You can do each one as often as you want.', 'When you are ready, click Go to the end questions.'], big:'Your place is open! What will you do next?', none: 'Not played yet', credits: 'Who drew the pictures?' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
