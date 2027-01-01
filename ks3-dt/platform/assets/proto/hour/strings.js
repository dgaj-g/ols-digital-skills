/* every word on the lesson page around the game (J3 L11, Prototype Sprint) */
(function (g) {
  g.STRINGS = {
    title: 'Prototype Sprint', helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips: ['Start', 'Hiding', 'Cutting', 'The corridor', 'Club night', 'More to try', 'End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result', helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', start: 'Start',
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to the games you played.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'You hid in a cardboard box and pretended to be the machine. What was the box?', options: ['An early version to try on real people', 'The finished machine, ready to be sold to other clubs', 'A drawing that shows where each part will go', 'A mistake that wasted an evening'], explain: 'A prototype is an early version. It does not have to be finished. It has to show you what works.' },
        { stem: 'Kit could not reach the holes. When was the best time to find that out?', options: ['While it was still made of cardboard', 'After Gerry had paid for the real one', 'On the day the real machine arrives at the club', 'Never, because it only affects one person'], explain: 'A hole in cardboard takes seconds to move. Changing a finished machine costs time and money.' },
        { stem: 'The builders want to change your design. Which file do you send them?', options: ['The design file, with its parts still separate', 'A PNG, because everybody is able to open and see it', 'A photo of the box', 'A printed poster'], explain: 'A design file keeps every part separate, so it can be changed. A PNG is flat: good for looking at, not for changing.' },
        { stem: 'You have one evening and five user stories. What should you build first?', options: ['The ones people need the most', 'The ones that look best', 'The quickest ones, even if nobody needs them', 'All five at the same time'], explain: 'Build what people need most first. The others are not thrown away. They wait their turn.' },
        { stem: 'A pair builds a fancy moving logo that nobody asked for. The person they are making it for needs a booking calendar. It is not built yet. What has happened?', options: ['Scope creep: they built an extra', 'Good work: a moving logo is harder to make', 'Nothing: that person will be pleased anyway', 'Good testing: they tried a new idea'], explain: 'The time went on the logo, but the calendar needed it. So the client still cannot take a booking.' }
      ],
      toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can choose what to build first when I can\'t do everything.', 'I can build something that a real person needs.', 'I can tell when something I am doing does not help the person I am making it for.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    menu: { job: 'Click a game.', help: ['Click any game you like.', 'You can play each one as often as you want.', 'When you are ready, click Go to the end questions.'], big: 'The club stays open. Now try these.', best: 'Best: {n}', none: 'Not played yet' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
