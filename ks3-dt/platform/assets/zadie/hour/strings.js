/* every word on the lesson page around the game (J1 L12, Zadie Never Looks Down) */
(function (g) {
  g.STRINGS = {
    title:'Zadie Never Looks Down', helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips:['The edge','The gap','Run','Hide','Questions','Scream','Rubber','Your page','Page two','More to try','End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result', helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', start: 'Start',
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to the comic you made.', 'Click the answer you think is right.'],
      qs: [
      { stem: 'The swan must not know Zadie’s secret. Which bubble do you use for it?', options: ['A thought bubble', 'A speech bubble', 'A shout bubble', 'A yellow caption box'], explain: 'A thought stays in her head. The reader can see it, but nobody in the story hears it.' },
      { stem: 'The sofa should hide Zadie, but she is sitting in front of it. You click the sofa. What do you click next?', options: ['Bring to front', 'Duplicate', 'Flip', 'Undo'], explain: 'You click the sofa, then Bring to front. The things in front hide the things behind.' },
      { stem: 'You want three of the same swan in one panel. What is the quickest way?', options: ['Use Duplicate twice', 'Draw two more swans', 'Flip the swan twice', 'Make the swan three times bigger'], explain: 'Duplicate makes a copy of the thing you picked.' },
      { stem: 'You want the reader to see how scared Zadie is. What helps the most?', options: ['A close-up of her face', 'A tiny Zadie, far away', 'A different sky colour', 'A longer caption'], explain: 'A close-up fills the panel with her face, so nobody can miss it.' },
      { stem: 'Zadie jumps, and the trampoline arrives after that. How do you save her?', options: ['Put the trampoline panel first', 'Make the trampoline bigger', 'Send Zadie to the back', 'Give Zadie a shout bubble'], explain: 'Readers go from left to right. Change the order and you change the story.' }
    ],
    toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can tell a story in pictures, one panel at a time.', 'I can use size, flip, layers and duplicate to build a picture.', 'I can pick the right bubble for talking, thinking and shouting.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    menu: { job: 'Pick what to play next.', help: ['Click any picture you like.', 'You can do each one as often as you want.', 'When you are ready, click Go to the end questions.'], big:'Your pages are printed! What will you do next?', none: 'Not played yet', credits: 'Who drew the pictures?' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
