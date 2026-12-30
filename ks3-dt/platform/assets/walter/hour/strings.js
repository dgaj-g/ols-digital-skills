/* every word on the lesson page around the game (J1 L11, Look at Walter!) */
(function (g) {
  g.STRINGS = {
    title:'Look at Walter!', helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips:['Drive','Sausages','Words','Van','Shadow','Sid','Saturday','Last board','More to try','End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result', helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', start: 'Start',
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to the boards you made.', 'Click the answer you think is right.'],
      qs: [
      { stem: 'A driver sees your board for three seconds. What helps the most?', options: ['A few big words', 'A long sentence', 'Lots of small pictures', 'Five different fonts'], explain: 'Few words can be big words. Big words can be read from far away.' },
      { stem: 'White words on a pale yellow page are hard to read. What fixes it?', options: ['Make the words a dark colour.', 'Make the page even paler.', 'Move the words nearer the edge.', 'Add more white words.'], explain: 'Dark on pale stands out. So does pale on dark. This is called contrast.' },
      { stem: 'Walter is hidden behind a star. You click Walter. What do you click next?', options: ['Position, then To front', 'Duplicate', 'Crop', 'Flip'], explain: 'Everything on the page is in a layer. To front puts his layer on top.' },
      { stem: 'What does Remove background do to a photo of a dog?', options: ['It keeps the dog and takes away what is behind.', 'It takes away the dog and keeps what is behind.', 'It changes the colour of the page.', 'It turns the photo upside down.'], explain: 'Then you can put the dog on any colour you like.' },
      { stem: 'Everybody loved the poster, but nobody came to meet the dogs. What was missing?', options: ['The day, the time and the place', 'Another big star behind the dogs', 'A bigger photo of all the dogs', 'A brighter colour on the page'], explain: 'A poster has to catch the eye. Then it has to tell people what to do.' }
    ],
    toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can make a poster that people can read from far away.', 'I can use layers, flip and Remove background to build a design.', 'I can test my design, find what is wrong and fix it.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    menu: { job: 'Pick what to play next.', help: ['Click any picture you like.', 'You can do each one as often as you want.', 'When you are ready, click Go to the end questions.'], big:'Walter has a home! What will you do next?', none: 'Not played yet', credits: 'Who took the photos?' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
