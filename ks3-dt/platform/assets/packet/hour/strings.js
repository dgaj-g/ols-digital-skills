/* every word on the lesson page around the game (J1 L10, The Packet Journey) */
(function (g) {
  g.STRINGS = {
    title:'The Packet Journey', helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips:['Plan','Send it','Signposts','Ships','Goose','Rush hour','More to try','End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result', helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', start: 'Start',
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to the games you played.', 'Click the answer you think is right.'],
      qs: [
      { stem: 'Why do packets often arrive in a different order?', options: ['They can take different routes.', 'They have no numbers on them.', 'The biggest one always goes first.', 'Each one has a different address.'], explain: 'Each packet can take its own route. The numbers put them back in order.' },
      { stem: 'What does a router do with a packet?', options: ['It reads the address and points it on.', 'It opens it and reads the message inside.', 'It cuts it into even smaller packets.', 'It keeps it until every packet arrives.'], explain: 'A router is like a signpost. It only needs the address.' },
      { stem: 'In a star network, each thing has its own cable to one switch. A goose bites the cable to the hot tub. What stops working?', options: ['Only the hot tub', 'Everything', 'Nothing', 'Half of the things'], explain: 'Nothing else uses that cable, so everything else stays on.' },
      { stem: 'The cables in one house join up as a small network. What is it called?', options: ['A LAN', 'A WAN', 'A web page', 'A packet'], explain: 'A LAN is in one place. A WAN joins networks that are far apart.' },
      { stem: 'What is the internet made of?', options: ['Lots of networks joined together', 'All the web pages that people have made', 'One giant computer in Iceland', 'Every message anybody has sent'], explain: 'The web is the pages. The internet is what carries them.' }
    ],
    toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can say what a packet is and why it needs an address.', 'I can name two parts of a network, like a router or a switch.', 'I can say if a network is a LAN or a WAN.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    menu: { job: 'Click a game.', help: ['Click any game you like.', 'You can play each one as often as you want.', 'When you are ready, click Go to the end questions.'], big:'The party goes on. Now try these.', best: 'Best: {n}', none: 'Not played yet' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
