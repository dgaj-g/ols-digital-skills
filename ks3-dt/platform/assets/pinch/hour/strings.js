/* every word on the lesson page around the game (J2 L12, the cats' pier) */
(function (g) {
  g.STRINGS = {
    title:'Hold On to Your Hats!', helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips:['The wheel','The gap','Special delivery','This way','Ghost train','The Toms','The squeeze','Queenie','Golden Hat','Your pier','More to try','End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result', helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', start: 'Start',
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to what you changed.', 'Click the answer you think is right.'],
      qs: [
      { stem: 'A rule on a page starts with .cake:hover. When does it work?', options: ['When somebody points at the cake', 'As soon as the page opens', 'When nobody is looking at it', 'All day and all night'], explain: ':hover means the pointer is on top of it.' },
      { stem: 'A gate has transition: 2s. It opens too slowly. What do you change the 2s to?', options: ['0.3s', '4s', '20s', '2px'], explain: 'The number is how long the move takes. A smaller number is quicker.' },
      { stem: 'A cat must start to dance 3 seconds after the others. Which line of code do you change?', options: ['animation-delay', 'animation-duration', 'opacity', 'font-size'], explain: 'animation-delay is how long it waits before it starts.' },
      { stem: 'The code for a link is <a href="#tea">Bath time</a>. Where does it take you?', options: ['To the part called tea', 'To the part called bath', 'To a page about time', 'Nowhere at all'], explain: 'A link goes to the place in href. The words on it can say anything.' },
      { stem: 'The rule @media (max-width: 600px) stacks the boxes on a page. On which screen do they stack?', options: ['On a phone 400px wide', 'On a big screen 1400px wide', 'On a television 1900px wide', 'On every screen'], explain: 'max-width: 600px means screens up to 600px wide.' }
    ],
    toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can make things on a web page move.', 'I can make something happen when a visitor points or clicks.', 'I can make a page fit a phone as well as a big screen.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    menu: { job: 'Pick what to play next.', help: ['Click any picture you like.', 'You can do each one as often as you want.', 'When you are ready, click Go to the end questions.'], big:'Your pier is open! What will you play next?', none: 'Not played yet', credits: 'Who drew the pictures?' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
