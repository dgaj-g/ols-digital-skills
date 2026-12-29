/* every word on the lesson page around the game (J3 L13, The Pearl) */
(function (g) {
  g.STRINGS = {
    title:'The Pearl', helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips:['The queue','Clips','Big Dez','Your tune','Your words','Your trailer','More to try','End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result', helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', start: 'Start',
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to the trailer you made.', 'Click the answer you think is right.'],
      qs: [
      { stem: 'What does trimming a clip do?', options: ['It cuts off the start or the end.', 'It makes the whole picture smaller.', 'It plays the clip faster.', 'It takes out the sound.'], explain: 'Trimming keeps only the part of the clip that you want people to see.' },
      { stem: 'You use the same four clips in a new order. What can change?', options: ['The story people think they see', 'How long each of the clips lasts', 'The name of the film', 'Who made the clips'], explain: 'Dez screamed because of the order. The same clips can tell a different story.' },
      { stem: 'Your trailer is for people who want a fright. Which music fits best?', options: ['Slow and creepy', 'Bouncy and cheerful', 'Soft and dreamy', 'Fast and exciting'], explain: 'Music sets the mood. Slow, creepy music tells people to be scared.' },
      { stem: 'You find a clip on the internet. When may you use it in your trailer?', options: ['When the maker says you may', 'When it is free to watch online', 'When it is very short', 'When you change its colours'], explain: 'Being on the internet does not make a clip free to use. The maker decides, and you name the maker.' },
      { stem: 'Who do captions help?', options: ['Anyone who cannot hear the film', 'Only people who read very slowly', 'Only the person who made it', 'Nobody, if the music is good'], explain: 'Rose cannot hear, so she needs the words. So does anyone watching with the sound off.' }
    ],
    toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can choose clips and put them in an order that makes people want to see the film.', 'I can trim clips and match them to music, titles and captions.', 'I can explain why makers are named, and why captions matter.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    menu: { job: 'Click a game to play.', help: ['Click any picture you like.', 'You can do each one as often as you want.', 'When you are ready, click Go to the end questions.'], big:'The Pearl is saved. Now try these.', none: 'Not played yet' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
