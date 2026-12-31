/* J3 Lesson 9, The Tribunal: every word the pupil reads.
   Laws: a job line and a sentence are 14 words or fewer. A help step is 10 words or fewer. Help has one to three steps.
   UK spelling. "Click", because pupils use a mouse. Quiz questions list the right answer first; the page shuffles them.
   Opinions are never marked: verdicts, votes, the rules she runs and safeguards (bar the one that changes nothing) are hers.
   Facts are marked: which card tests a claim, what a study found, higher or lower, what a figure counts.
   Every line with a real figure names its source (src = the S number in SOURCES.md). Cards marked made:1 belong to the made-up case.
   side on a card: 0 = it points to Fine, 1 = it points to Harmful. */
(function (g) {
  g.STRINGS = {
    title: 'The Tribunal',
    helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips: ['Start', 'The voice clip', 'The homework helper', 'The data centre', 'The appeal', 'More to try', 'End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result',
    helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', tagCard: 'Click a card', tagReply: 'Choose a reply', tagEv: 'Click one piece of evidence', tagStamp: 'Choose a stamp',
    next: 'Next', check: 'Check', right: 'Right.',
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}',
      jobNext: 'See if you were right. Then click {b}.', helpNext: ['Your answer is marked on the screen.', 'Read the line below the answers.', 'Click {b}.'] },
    readOn: { job: 'Read the new line. Then click {b}.', help: ['Read the newest line on the screen.', 'It says what your last click did.', 'Click {b}.'] },

    verdicts: ['Clearly fine', 'Needs safeguards', 'Clearly harmful'],
    sides: ['Fine', 'Harmful'],
    called: 'You predicted {n} of {of} right.', hit: 'You were right.', miss: 'Not what you predicted.',

    /* ---------- the first two minutes: a guess, the surprise, her first verdict ---------- */
    hook: {
      helpGut: ['The stamp says how your stop went.', 'The lines under it are the case.', 'Click the verdict that feels fair to you.'],
      helpSoon: ['You stopped with lots of time to spare.', 'Try again: let the bar fill further.', 'Stop just before the bar is full.'],
      jobSoon: 'Click Try again. Or click your first verdict.',
      soonBig: 'Stopped at {s} seconds. Safe, but very early. Let it listen longer.',
      big: "Conor plays Maeve's voice to an AI app.", who: 'They are classmates. The app can copy a voice.', ask: 'How long dare you let it listen?',
      job: 'Click Play the clip. Stop it before the bar is full.', jobRun: 'Click Stop the clip just before the bar is full.',
      help: ['Click Play the clip.', 'A bar fills up on the right.', 'Click Stop the clip before the bar is full.'],
      helpRun: ['The clip is playing now.', 'The bar fills as the AI listens.', 'Click Stop the clip before the bar is full.'],
      wave: "Maeve's voice message", need: 'What the AI has heard', secs: '{s} seconds', play: 'Play the clip', stop: 'Stop the clip', again: 'Try again', best: 'Your closest stop: {s} seconds',
      stamps: ['Stopped in time', 'Voice copied', 'Too soon'],
      winBig: 'Stopped at {s} seconds. It needs about three.', loseBig: 'Too late. It needed about three seconds.',
      defs: 'A verdict is your decision. A safeguard is a rule that makes something safer.'
    },
    about: {
      kicker: 'What today is about',
      tease: ['A copied voice. Joke or harm?', 'An AI homework helper. Help or harm?', 'A giant building of computers for AI. Build it?'],
      lines: ['You are the judge today. Three cases about AI.', 'Test the evidence. Then give your verdict, your decision.', 'A safeguard is a rule that makes something safer.'],
      ask: 'Which case will be hardest to judge?',
      job: 'Click the case that looks hardest.', help: ['These are the three cases for today.', 'Which one sounds hardest to judge?', 'Click it. No answer is wrong.']
    },

    /* ---------- words shared by every case ---------- */
    cs: {
      caseOf: 'Case {n} of {of}: {c}', caseN: 'Case {n}: {c}',
      file: { job: 'Click your first verdict.', help: ['Read the case.', 'A verdict is your decision. No verdict is wrong.', 'Click one of the three verdicts.'] },
      cards: {
        count: 'Evidence {i} of {of}', putOn: 'Put it on {s}', madeLab: 'From the case file. The case is made up.', srcLab: 'Source: {s}',
        job: 'Put this card on the scale.',
        help: ['Read the evidence card.', 'Does it make this more fine or more harmful?', 'Click that side. No answer is wrong.'],
        lean: ['Your scale leans towards Fine.', 'Your scale is level.', 'Your scale leans towards Harmful.'],
        scaleLab: 'Your scale'
      },
      rev: {
        big: 'All the cards are on your scale.', say: 'Click a card to move it across.',
        job: 'Move any card you want. Then click Next.',
        help: ['Click Next when both sides look right.', 'Want a change first? Click a card on your scale.', 'A click moves that card across.']
      },
      verdict: {
        firstWas: 'Your first verdict: {g}.', scaleIs: 'Cards on your scale: {a} on Fine, {b} on Harmful.',
        job: 'Click your verdict.', help: ['Count the cards on each side of the scale.', 'The scale is a guide. The verdict is yours.', 'Click one of the three verdicts.']
      },
      why: {
        stem: 'Which one card decides it for you?',
        job: 'Click the one that decides it for you.', help: ['Think about your verdict.', 'Which one matters most to you?', 'Click it.'],
        moved: 'You started at {g}. The evidence moved you to {v}.', held: 'You said {v} at the start. You still do.', kept: 'Noted. You kept both.',
        sealed: 'Ruling sealed',
        tell: 'Tell the person beside you your verdict and why.'
      },
      look: {
        kicker: 'Look again', one: 'Your verdict is {v}.', two: 'But the evidence you chose points to {s}.',
        chV: 'Change my verdict', chC: 'Change my evidence', keep: 'Keep both',
        job: 'Read the message. Then click one button.',
        help: ['Your verdict and your evidence point opposite ways.', 'Change one of them, or keep both.', 'Click the button you want.']
      }
    },

    /* ---------- Case 1, game 1: cross-examine Conor. Each claim is tested by exactly one card. ---------- */
    cx: {
      helpEnd: ['All six claims are tested now.', 'The scale shows where the evidence points.', 'Click {b} to give your verdict.'],
      jobEnd: 'Read your score. Then click {b}.',
      helpRes: ['The stamp shows if his claim stood.', 'The scale on the right has moved.', 'Click {b} for his next claim.'],
      helpLast: ['The stamp shows if his claim stood.', 'The scale on the right has moved.', 'Click {b} to hear his last words.'],
      jobRes: 'Read what the card showed. Then click {b}.',
      helpPlayMiss: ['That was not what his card does.', 'Read his claim, then the card, slowly.', 'Same thing? Then: agree, or the opposite?'],
      helpPlay: ["Read Conor's claim. Then read his card.", 'Do they talk about the same thing?', 'If yes: does the card agree with him?'],
      jobPlay: 'Read his card. Click what it does.',
      playNo: 'Not so. Read his card again.',
      playOpts: ['It proves his claim', 'It says the opposite', 'It is about something else'],
      playAsk: 'What does his card do?',
      playLab: 'Conor plays this card',
      twist: 'Conor changes his plan. Now he plays the cards.',
      plays: [[], [], [], [{ card: 1, is: 0 }], [{ card: 1, is: 2 }, { card: 3, is: 0 }], [{ card: 5, is: 1 }]],
      /* round 9: a dare on claim 3, a two-card trick on claim 5, and Conor's last words (one line is a lie the card can catch) */
      dare: { kicker: 'Counts double: claim {i} of {of}', says: 'I dare you. This claim counts double.', odds: 'Right first time: 2 rounds to you. One slip: 2 rounds to Conor.',
        opts: ['Take the dare', 'Play it safe'], job: 'Choose: take his dare, or play it safe.',
        help: ['A dare is a risk. Read his claim first.', 'Sure you can test his claim? Take the dare.', 'Not sure? Play it safe for 1 round.'],
        won: 'Dare won. 2 rounds to you.', lost: 'Dare lost. 2 rounds to Conor.' },
      trick: { lab: 'Conor plays two cards. One is a trick.', ask: 'Which card proves his claim?', no: 'That card is about something else.',
        job: 'Click the card that proves his claim.',
        help: ['Read his claim again.', 'One card is about something else.', 'Click the card about his claim.'],
        helpMiss: ['That card was the trick.', 'It is about something else.', 'Click the card that is left.'] },
      last: { kicker: 'Last words: worth 2 rounds', ask: 'Conor says three things. Which one is a lie?',
        lines: ['I posted it just after four.', 'It was gone within the hour.', 'I said sorry two minutes after deleting it.'], lie: 1,
        no: 'That line is true. Check the times again.', job: 'Click the line that is a lie.',
        help: ['Each line can be checked on the card.', 'Take one line. Find its fact on the card.', 'The line the card does not back is the lie.'],
        helpMiss: ['That line matched the card.', 'Work out how long the clip stayed up.', 'Click the line that does not fit.'],
        stamps: ['Caught him', 'Caught, at last'], res: 'Posted 4.10pm. Deleted 8.30pm. That is over four hours.', conor: 'Fine. It felt like an hour.',
        pts: ['Lie caught first time. 2 rounds to you.', 'Not first time. 2 rounds to Conor.'],
        jobRes: 'Read how you caught him. Then click {b}.',
        helpRes: ['The stamp shows you caught his lie.', 'The line under it shows the times.', 'Click {b} for the final score.'] },
      duel: 'Rounds: you {a}, Conor {b}', duelEnd: ['You beat Conor, {a} rounds to {b}.', 'A draw: {a} rounds each.', 'Conor beat you, {a} rounds to {b}.'], ptYou: 'Right first time. Round to you.', ptHim: 'Not first time. Round to Conor.',
      lost: 'Not first time, so Conor wins this round.',
      rules: 'Right first time: you win the round. If not, Conor wins it.',
      aboutNo: 'That card is about {a}. It does not test this claim.',
      about: ['what Maeve posted', 'his words under the clip', 'whether he asked her', 'what he did that evening', 'how easy copying is', 'voice scams'],
      hand: ["Maeve's page", 'Under the clip', 'The messages', 'That evening', 'A company test', 'A survey'],
      kicker: 'Claim {i} of {of}', saysLab: 'Conor says', handLab: 'Your evidence',
      job: 'Click the evidence that tests his claim.',
      help: ['Read what Conor says.', 'Where would proof of that be found?', 'Click the card from that place.'],
      helpShow: ['Read what Conor says.', 'The ringed card can prove him right or wrong.', 'Click the ringed card.'],
      stamps: ['The claim stands', 'The claim breaks'],
      toSide: 'This card goes on the {s} side.',
      claims: [
        { say: 'Maeve knew. I asked her first.', card: 2, stands: 0, res: 'Not true. He never asked her.' },
        { say: 'Maeve does this kind of thing to me too.', card: 0, stands: 1, res: 'True. She posted a joke clip of him.' },
        { say: 'Copying a voice is hard. Hardly anyone can do it.', card: 4, stands: 0, res: 'Not true. Three seconds was enough.' },
        { say: 'I said it was fake when I posted it.', card: 1, stands: 1, res: 'True. He wrote it under the clip.' },
        { say: 'I took it down the same day and said sorry.', card: 3, stands: 1, res: 'True. He deleted it that evening.' },
        { say: 'Fake voices never hurt anybody.', card: 5, stands: 0, res: 'Not true. Fake voices are used in scams.' }
      ],
      callAsk: 'Does his claim stand or break?', callOpts: ['It stands', 'It breaks'], callNo: 'Not so. Read the card again.', slipStamp: 'Got past you',
      grin: ['Conor grins. That one got past you.', 'Conor laughs. That is two past you.'],
      /* Case 1 exhibits as she meets them in the cross-examination: the raw message or post, made up, so she works out what it shows. The two sourced cards keep their own words. */
      raw: ['Maeve, last month: "Conor asleep in class. Enjoy, everyone."', 'Conor, 4.10pm, under the clip: "Obviously fake. Relax, everyone."', 'Maeve, 6.05pm: "Is that MY voice? Who said you could?"', 'Clip posted 4.10pm. Deleted 8.30pm. Conor, 8.32pm: "Sorry, Maeve."'],
      cardLab: 'The evidence',
      jobCall: 'Read the card. Click It stands or It breaks.',
      helpCall: ['Read the evidence card.', 'Does it agree with what Conor says?', 'If it agrees, his claim stands.'],
      helpCallMiss: ['Read the evidence card once more.', 'It does not match what you clicked.', 'Click the other one.'],
      streak: 'Right first time in a row: {n}',
      conor: ['OK. I never asked her.', 'See? She did it to me too.', 'Fine. It only took me seconds.', 'Told you. I wrote fake.', 'I did say sorry. That counts.', 'OK. Some fakes do hurt people.'],
      prize: 'Win more rounds than Conor: 2 extra points.', prizeEnd: ['+2 extra points', 'No extra points'],
      quip: ['Conor: "Yes! Told you it was a joke."', 'Conor: "Safeguards? So am I in trouble?"', 'Conor: "Harmful? It was one short clip!"'],
      endBig: 'The scale is level.', endSay: 'The evidence will not decide for you.',
      bestRun: 'Your longest run of right answers: {n}'
    },
    /* ---------- Case 1, game 2: Conor tries again, with one safeguard in his way ---------- */
    again: {
      kicker: 'Conor tries again', ask: 'Rewind to before the clip. Which safeguard do you add?',
      job: 'Click one safeguard.', help: ['A safeguard is a rule that makes something safer.', 'Pick one. Then watch what Conor does.'],
      jobDud: 'Click a different safeguard.', helpDud: ['That one changed nothing.', 'Click a different safeguard.'],
      clipLab: "Conor's clip of Maeve:", found: 'Safeguards that work: {n} of {of} found.', more: 'Try another safeguard',
      jobDone: 'Read what happened. Then click Next.', helpDone: ['The stamp shows what happened to the clip.', 'The lines say what Conor did.', 'Try another safeguard, or click Next.']
    },

    /* ---------- Case 2, game 1: predict a real study ---------- */
    study: {
      helpRes: ['The bars show what the study found.', 'Compare the two bars.', 'Click {b} for the next part of the study.'],
      helpLast: ['The bars show what the study found.', 'Compare the two bars.', 'Click {b} to run the helper for one term.'],
      jobRes: 'Look at the two bars. Then click {b}.',
      kicker: 'A real study, {i} of {of}', lab: 'Some pupils practised maths with an AI chatbot. The rest had no chatbot.',
      opts: ['Better than the rest', 'About the same', 'Worse than the rest'],
      rounds: [
        { ask: 'On practice questions, how did the chatbot pupils do?', right: 0, show: 'They did 48% better than the rest.', bars: [100, 148], cap: 'Chatbot pupils, practice' },
        { ask: 'Then a test, with no chatbot. How did they do?', right: 2, show: 'They did 17% worse than the rest.', bars: [100, 83], cap: 'Chatbot pupils, test' },
        { ask: "Another group's chatbot gave hints, never answers. How was their test?", right: 1, show: 'About the same as the rest. Hints did no harm.', bars: [100, 100], cap: 'Hints pupils, test' }
      ],
      restCap: 'The rest', src: 'S9', by: 'Bastani and others, 2025. About 1,000 pupils in Turkey.',
      job: 'Click what you predict.', help: ['This is a prediction. You are not meant to know.', 'Click what you think happened.']
    },
    /* ---------- Case 2, game 2: run a school term. Lines: test, same, alone, help. titles = [went well, went badly] ---------- */
    term: {
      helpV: ['Read what the study found, on the right.', 'Think how your own term went.', 'Click the verdict that fits both.'],
      sawK: 'What the study found', saw: 'Without their chatbot, pupils in one study scored 17% lower than other pupils.', tease: ['Two things to weigh, judge.', 'The study, and your own term.'],
      dare: ['I ran this term too. Only 2 of my 4 results were good.', 'Beat that, judge.'], vs: ['You beat Ms Devlin.', 'Level with Ms Devlin.', 'Ms Devlin is ahead.'], vsTop: 'You win. Three is the most.',
      ask: 'Run the helper for one term.', rule: 'The school allows two rules.',
      helperLab: 'The AI helper', onOff: ['Switched on', 'Switched off'], rulesLab: 'Rules for the helper',
      run: 'Run the term', keep: 'Keep this term',
      job: 'Choose your settings. Then click Run the term.', help: ['Click up to two rules.', 'The helper can be on or off. You choose.', 'Click Run the term.'],
      helpOff: ['The helper is switched off now.', 'Click Switched on to use the rules.', 'Or click Run the term with it off.'],
      helpFull: ['Two rules are switched on already.', 'Click one of those two to drop it.', 'Then click the rule you want instead.'],
      jobRun: 'Read the report. Run again, or keep this term.',
      helpRun: ['Each line shows what happened.', 'Change a setting and run again.', 'Or click Keep this term.'],
      report: 'Term report {n}', score: '{n} of {of} went well.', tags: ['Went well', 'Went badly'],
      lines: [
        { titles: ['Test scores held up', 'Test scores dropped'], fix: 0 },
        { titles: ['No copied paragraphs', 'Six pupils copied one paragraph'], fix: 2 },
        { titles: ['Pupils still wrote alone', 'Pupils never wrote without it'], fix: 1 },
        { titles: ['Help at 10 pm', 'No help at 10 pm'], fix: -1 }
      ],
      dud: 'Faster changed nothing.',
      full: 'Two rules at most. Switch one off first.', offNote: 'Rules only work when the helper is on.',
      sum: 'Your term: {a} went well, {b} went badly.', stem: 'Which line of your term decides it for you?'
    },

    /* ---------- Case 3, game 1: higher or lower ---------- */
    hl: {
      helpRes: ['The chart on the right has a new bar.', 'The small print says who measured it.', 'Click {b} for the next number.'],
      helpLast: ['The chart on the right has a new bar.', 'The small print says who measured it.', 'Click {b} for two numbers about water.'],
      jobRes: 'Look at the new bar. Then click {b}.',
      kicker: 'Higher or lower, {i} of {of}', opts: ['Higher', 'Lower'],
      rounds: [
        { lab: "Data centres used about 1.5% of the world's electricity in 2024.", labSrc: 'S1', ask: 'By 2030, will that share be higher or lower?', vals: [1.5, 3],
          show: 'Higher. It may double by 2030.', src: 'S1', by: 'International Energy Agency, 2025. All data centres, not only AI.' },
        { lab: 'The world: about 1.5% of its electricity in 2024.', labSrc: 'S1', ask: "Ireland's share in 2024: higher or lower?", vals: [1.5, 22],
          show: "Higher. Data centres used 22% of Ireland's electricity in 2024.", src: 'S2', by: 'Central Statistics Office, Ireland. All data centres, not only AI.' },
        { lab: 'Ireland: 22% of its electricity in 2024.', labSrc: 'S2', ask: "Ireland's share in 2015: higher or lower?", vals: [22, 5],
          show: 'Lower. In 2015 it was 5% of the electricity.', src: 'S2', by: 'Central Statistics Office, Ireland. All data centres, not only AI.' },
        { lab: 'Ireland: 22% of its electricity in 2024.', labSrc: 'S2', ask: 'One year earlier, in 2023: higher or lower?', vals: [22, 21],
          show: 'Lower, just. In 2023 it was 21% of the electricity.', src: 'S2', by: 'Central Statistics Office, Ireland. All data centres, not only AI.' },
        { lab: 'A survey asked 73 data centres in England. 51% use no water for cooling.', labSrc: 'S5', ask: 'The share that use little water, or none: higher or lower?', vals: [51, 64],
          show: 'Higher. 64% used under 10 million litres in a year. For a data centre, that is little.', src: 'S5', by: 'techUK with the Environment Agency, 2025. A survey of 73 data centres.',
          labOwn: 'Share of the 73 data centres', own: [{ cap: 'Use no water for cooling', txt: '51%', v: 51 }, { cap: 'Use little water, or none', txt: '64%', v: 64 }] }
      ],
      bars: [{ cap: 'The world, 2024', txt: 'about 1.5%', v: 1.5, at: 0, src: 'S1' }, { cap: 'The world, 2030', txt: 'may double', v: 3, at: 1, src: 'S1' }, { cap: 'Ireland, 2015', txt: '5%', v: 5, at: 3, src: 'S2' }, { cap: 'Ireland, 2023', txt: '21%', v: 21, at: 4, src: 'S2' }, { cap: 'Ireland, 2024', txt: '22%', v: 22, at: 2, src: 'S2' }],
      labChart: 'Share of electricity used by data centres', streak: 'Right in a row: {n}',
      job: 'Click Higher or Lower.', helps: [
        ['Read the number and what it measures.', 'Is the world using AI more or less?', 'A wrong guess only ends your run.'],
        ['Read the number for the whole world.', 'Does Ireland have many data centres, or few?', 'A wrong guess only ends your run.'],
        ['Read the number for Ireland in 2024.', 'Were there more data centres in 2015, or fewer?', 'A wrong guess only ends your run.'],
        ['Look at Ireland in 2015 and in 2024.', 'Is its share growing or shrinking?', 'A wrong guess only ends your run.'],
        ['Read the share that use no water for cooling.', 'Do those count as using little water too?', 'A wrong guess only ends your run.']
      ]
    },
    /* ---------- Case 3, game 2: two numbers that both describe AI and water ---------- */
    two: {
      helpRes: ['Both numbers are real.', 'One counts a question. One counts a whole data centre.', 'Click {b} to vote for the town.'],
      jobRes: 'Read why. Then click {b}.',
      kicker: 'Two numbers about water',
      nums: [
        { who: 'Google says', text: 'Asking an AI one typed question: about five drops of water.', name: 'Five drops', src: 'S3', by: 'Google, 2025. Its own measure.' },
        { who: 'A study institute says', text: 'One large data centre: up to 19 million litres a day.', name: '19 million litres', src: 'S4', by: 'Environmental and Energy Study Institute, 2025.' }
      ],
      opts: ['Google', 'The institute', 'Neither'],
      job: 'Is one of them wrong? Click who, or click Neither.', help: ['Read what each number counts.', 'One question, or a whole data centre for a day?', 'Then decide if either must be wrong.'],
      hitBig: 'Right. Neither number is wrong.', missBig: 'Neither number is wrong.', both: 'Both numbers are real. One counts a single question. One counts a whole data centre.', twoDev: 'Ms Devlin: "Two true numbers. I shall use whichever suits me."'},
    /* ---------- Case 3, game 3: she is the council. pages: 0 let them build, 1 refuse, 2 to 5 the four conditions in order ---------- */
    vote: {
      kicker: 'You are the town council. You decide what gets built.', ask: 'The company says the data centre will bring 120 jobs. How do you vote?',
      opts: ['Let them build', 'Build, with one condition', 'Refuse'],
      job: 'Click your vote.', help: ['You decide for the town.', 'No vote is wrong.', 'Click one of the three votes.'],
      condAsk: 'Which one condition do you set?', jobCond: 'Click one condition.', helpCond: ['A condition is a rule the company must follow.', 'Click the one you want.'],
      paper: 'The Town Paper', year: 'One year later',
      pages: [
        { title: 'Data centre opens: 120 jobs', lines: ['The town gets its 120 jobs.', "It shares the town's water and electricity."] },
        { title: 'Council says no to data centre', lines: ['The company builds beside another town.', 'The 120 jobs go there too.'] },
        { title: 'Data centre opens with no-water cooling', lines: ['The town gets its 120 jobs.', 'The site uses far less water.', "It still shares the town's electricity."] },
        { title: 'Data centre must publish its numbers', lines: ['The town gets its 120 jobs.', 'The town can check what it uses.', 'It uses just as much.'] },
        { title: 'Data centre makes its own power', lines: ['The town gets its 120 jobs.', "It takes less of the town's electricity.", 'It still uses water daily.'] },
        { title: 'Data centre opens, painted green', lines: ['The town gets its 120 jobs.', 'It uses the same water and electricity.', 'Only the look changed.'] }
      ],
      jobPage: 'Read the front page. Keep your vote, or vote again.',
      helpPage: ['This is what your vote did.', 'Click Keep my vote to go on.', 'Or go back a year and vote again.'],
      keep: 'Keep my vote', back: 'Go back a year', cond: 'Condition: {c}.',
      dud: 'That condition changed nothing.', jobDud: 'Click Go back a year.', helpDud: ['Paint does not change water or electricity.', 'Click Go back a year.'],
      stem: 'Which one fact decides it for you?'
    },

    /* ---------- the three cases ---------- */
    cases: [
      { name: 'The voice clip',
        big: "Conor copied Maeve's voice with AI.", lines: ['He posted a fake clip of Maeve insulting a teacher.', 'He calls it a joke.'],
        lab: "Case 1: Conor copied Maeve's voice with AI and posted a fake clip.",
        ask: 'What is your verdict on the voice clip?',
        cards: [
          { title: 'Friends who prank', text: 'Maeve posted a joke clip of Conor last month.', made: 1, side: 0 },
          { title: 'He called it fake', text: 'Conor wrote "obviously fake" under the clip.', made: 1, side: 0 },
          { title: 'Maeve was never asked', text: 'Conor did not ask Maeve before he copied her voice.', made: 1, side: 1 },
          { title: 'He took it down', text: 'Conor deleted the clip that evening. He said sorry.', made: 1, side: 0 },
          { title: 'Three seconds of voice', text: "In one company's test, about three seconds of voice was enough to copy it.", src: 'S10', by: 'McAfee, a security company. Its own test, 2023.', side: 1 },
          { title: 'Real voice scams', text: 'A survey asked adults about AI voice scams. One in four had met one, or knew someone who had.', src: 'S10', by: 'McAfee survey of about 7,000 adults, 2023.', side: 1 }
        ],
        guards: { options: ['Ask the person before you copy a voice', 'A "Made with AI" label that cannot be removed', 'The app checks that the voice is yours', 'A longer password on the app'],
          stamps: ['Never made', 'Labelled fake', 'App refused', 'Posted again'],
          plays: [['Conor has to ask Maeve first.', 'Maeve says no.', 'No clip is ever made.'],
            ['Conor posts the clip. The label is on it.', 'Someone sends it on. The label stays on it.', 'Everyone can see it is fake.'],
            ["Conor gives the app Maeve's voice.", 'The app asks him to speak. No match.', 'The app refuses. No clip is made.'],
            ['Conor types his longer password.', 'It is his own account. He is in.', 'The clip is posted, just as before.']] } },

      { name: 'The homework helper',
        big: 'A school gives every pupil an AI writing helper.', lines: ['It is switched on for all homework.'],
        lab: 'Case 2: a school switches on an AI writing helper for all homework.',
        ask: 'What is your verdict on the homework helper?',
        cards: [
          { title: 'Help at 10 pm', text: 'It explains a hard question at 10 pm, when no teacher is there.', made: 1, side: 0 },
          { title: 'Better in practice', text: 'A study gave some pupils an AI chatbot. They did 48% better on practice questions than the rest.', src: 'S9', by: 'Bastani and others, 2025. About 1,000 pupils in Turkey.', side: 0 },
          { title: 'Worse in the test', text: 'Then the chatbot was taken away for a test. Those pupils did 17% worse than the rest.', src: 'S9', by: 'Bastani and others, 2025. The same study.', side: 1 },
          { title: 'Hints, not answers', text: 'A version that gave hints, not answers, did not harm the test scores.', src: 'S9', by: 'Bastani and others, 2025. The same study.', side: 0 },
          { title: 'Ideas onto the page', text: 'A pupil with dyslexia says it helps her get ideas onto the page.', made: 1, side: 0 },
          { title: 'Six the same', text: 'A teacher finds that six pupils handed in the same AI paragraph.', made: 1, side: 1 }
        ],
        guards: { options: ['Hints only, never full answers', 'Switch it off for some homework', 'Show the teacher what the AI wrote', 'Make the AI answer faster'] } },

      { name: 'The data centre',
        big: 'A company wants a data centre beside a town.', lines: ['That is a building full of computers. They run AI.'],
        lab: 'Case 3: a company wants a data centre for AI beside a town.',
        ask: 'What is your verdict on the data centre?',
        cards: [
          { title: 'Jobs for the town', text: 'The company says the site will bring 120 jobs to the town.', made: 1, side: 0 },
          { title: 'Five drops', text: 'Google measured one typed question to its AI. It used 0.24 watt-hours of electricity and five drops of water.', src: 'S3', by: 'Google, 2025. Its own measure. It leaves out training: teaching the AI before anyone uses it.', note: 'A watt-hour measures electricity. Google says 0.24 is under nine seconds of television.', side: 0 },
          { title: 'Cooling without water', text: 'A survey covered 73 data centres in England. About half used cooling that needs no water.', src: 'S5', by: 'techUK with the Environment Agency, 2025.', side: 0 },
          { title: "The world's electricity", text: "Data centres used about 1.5% of the world's electricity in 2024. That may double by 2030.", src: 'S1', by: 'International Energy Agency, 2025. All data centres, not only AI.', side: 1 },
          { title: 'Ireland', text: 'In Ireland, data centres used 22% of the electricity in 2024. In 2015 it was 5%.', src: 'S2', by: 'Central Statistics Office, Ireland. All data centres, not only AI.', side: 1 },
          { title: 'Water each day', text: 'A large data centre can use up to 19 million litres of water daily.', src: 'S4', by: 'Environmental and Energy Study Institute, 2025.', side: 1 }
        ],
        facts: [0, 1, 2, 4, 5],
        guards: { options: ['Cooling that needs no water', 'Publish its electricity and water use each year', 'Build its own wind or solar power', 'Paint the building green'] } }
    ],

    /* ---------- the question that runs through the lesson: will her rulings stand? ---------- */
    bet: {
      kicker: 'One more thing', who: 'Ms Devlin, appeal lawyer',
      says: ['I appeal every ruling you make today.', 'Other judges check it. Weak evidence, and it is thrown out.'],
      def: 'A ruling is your verdict and the evidence behind it.',
      ask: 'How many of your three rulings will stand?', opts: ['All three', 'Two', 'One', 'None'],
      job: 'Click how many will stand.',
      help: ['Ms Devlin will test your evidence later.', 'Guess how many rulings will survive her.', 'Click your guess.']
    },
    /* The evidence each ruling can rest on. card = a card of that case (its words and source are not typed twice).
       kind: 0 strong, 1 an opinion, 2 off the point. obj = the objection Ms Devlin tries on strong evidence (1 opinion, 2 not this case, 3 other side); it is false.
       obj2 = her second try (case 2). alt = what she tries in place of 3 when the verdict is Needs safeguards, which has no other side. lim = the real limit of a figure, which she raises in case 3. */
    ev: [
      [{ card: 1, obj: 2 }, { card: 3, obj: 1 }, { card: 2, obj: 3, alt: 1 }, { card: 5, obj: 1 },
        { title: 'Just banter', text: 'Jokes like this are just banter.', kind: 1 }, { title: 'The late bus', text: 'The school bus was late that morning.', kind: 2 }],
      [{ card: 1, obj: 1, obj2: 3, alt: 2 }, { card: 3, obj: 3, obj2: 1, alt: 2 }, { card: 2, obj: 1, obj2: 3, alt: 2 }, { card: 5, obj: 2, obj2: 1 },
        { title: 'It is cheating', text: 'AI homework tools are cheating.', kind: 1 }, { title: 'The new carpet', text: 'The library got a new carpet this term.', kind: 2 }],
      [{ card: 1, obj: 1, lim: 'Google measured its own AI. Nobody else checked.' }, { card: 2, obj: 3, alt: 1, lim: 'Only about half of the sites did that.' },
        { card: 4, obj: 1, lim: 'That counts every data centre, not only AI.' }, { card: 5, obj: 3, alt: 1, lim: 'It says "up to". That is the top figure.' },
        { title: 'Bad for the planet', text: 'AI is bad for the planet.', kind: 1 }, { title: 'Green paint', text: 'The building will be painted green.', kind: 2 }]
    ],
    rest: {
      /* round 9, the knockout of Case 3: a cull (she says three fakes, there are two), two duels and a final. After every pick the screen says whether she bluffed. */
      ko: { line: "Ms Devlin's bluffs you caught: {n} of {b}.",
        cullSays: ['I slipped three fakes into your evidence.', 'Throw them out, judge.'], cullMore: 'Two out. Where is my third fake, judge?',
        cullStem: 'Which cards are fakes?', cullRule: 'A fake is just an opinion, or it would change nothing.', cullStem2: 'Is there a third fake, or is she bluffing?', cullOut: ['Out. That was only an opinion.', 'Out. The colour of a building does no harm or good.'],
        cullStay: 'That one is real evidence. It stays.', cullBtn: 'There is no third fake',
        cullWhy: ['There were only two fakes. The four left are real.', 'That card is real evidence. There were only two fakes.'],
        jobCull: 'Throw out the cards that are not evidence.', jobCull2: 'Throw out a third card, or call her bluff.',
        helpCull: ['Read each card. Could somebody check it?', 'Nobody can check an opinion. That is a fake.', 'Would the colour of a building matter? Click those.'],
        helpCull2: ['Ms Devlin said three fakes. You found two.', 'Read the four cards left. Can each be checked?', 'No fake left? Click There is no third fake.'],
        helpCullRes: ['The stamp shows if you caught her bluff.', 'The line beside it says how many fakes.', 'Click {b}.'],
        round: ['Duel 1 of 3', 'Duel 2 of 3', 'The final'],
        says: ['No help from me this time, judge.', 'My pick is marked. Would I bluff, judge?', 'Not that card, judge! Anything but that.'],
        marks: ['Ms Devlin says pick this.', 'Ms Devlin says not this one.'],
        stem: ['Which card backs your verdict?', 'Which card do you trust more?'],
        stamps: ['Bluff caught', 'She bluffed you', 'No bluff', 'She meant it', 'Your call'],
        why: ['She backed the card that argues against your verdict.', 'That card argues against your verdict. Knock it out in the final.',
          'That card argues against your verdict. You can still change it.', 'She meant it. That card backs your verdict.',
          'You doubted her. Your card argues against your verdict.', 'Both cards back your verdict. She told the truth.',
          'Both cards back your verdict. Your pick is good too.', 'That card is good evidence. She wanted it gone.',
          'The card she attacked was good evidence too.', 'Both cards back your verdict. This one is now your evidence.',
          'Neither card backs your verdict. You can still change it.'],
        job: 'Click the card that backs your verdict.', jobMid: 'Click the card you trust more.', jobRes: 'Read the result. Then click {b}.',
        helpBack: ['Ms Devlin backs one card. She may be bluffing.', 'Read both cards. Which side does each help?', 'Click the one that backs your verdict.'],
        helpMid: ['Needs safeguards means you see good and bad.', 'So either card can back your verdict.', 'Click the one you trust more.'],
        helpAttack: ['Ms Devlin wants one card gone. She may be bluffing.', 'Read the card she attacks. Can it be checked?', 'Good evidence is worth keeping. Click your pick.'],
        helpFinal: ['Two cards are left. The winner is your evidence.', 'Read both. Which side does each help?', 'Click the one on the side of your verdict.'],
        helpFinalMid: ['Two cards are left. The winner is your evidence.', 'With Needs safeguards, either card can back you.', 'Click the one you would rather defend.'],
        helpRes: ['The stamp shows how the duel went.', 'The line beside it says why.', 'Click {b}.'] },
      dealFirst: 'You took the very first piece.',
      dealLine1: 'You passed one piece to get it.',
      dealLine: 'You passed {n} pieces to get it.',
      goneLab: 'Passed and gone',
      dealDev: 'Pass, and it is gone. Choose well, judge.',
      passBtn: 'Pass',
      restBtn: 'Rest my ruling on this',
      dealK: 'Evidence {i} of {of}',
      lastSay: 'This is the last piece. Your ruling rests on it.',
      helpLast: ['You passed every other piece.', 'Only this one is left.', 'Click Rest my ruling on this.'],
      jobLast: 'This is the last piece. Click Rest my ruling on this.',
      helpDeal: ['Read this piece of evidence.', 'Can it be checked? Is it about this case?', 'If yes and it backs you, rest on it.'],
      jobDeal: 'Rest on this evidence, or pass it.',
      stem: 'Which evidence does your ruling rest on?', warn: 'Ms Devlin will attack it at the appeal.',
      job: 'Click your strongest piece of evidence.',
      help: ['Strong evidence can be checked.', 'It is about this case.', 'It backs your verdict. Click one.'],
      sealed: 'Ruling sealed', benchOn: 'Sealed', benchOff: 'Still to come', restsOn: 'It rests on: {t}.', who: 'Ms Devlin',
      hardSay: 'You said this case would be the hardest. Was it?',
      taunts: ['I will read that evidence very closely.', 'Is that the best you have, judge?', 'Three rulings. I only need one weak one.'],
      stakeSay: 'Bet on this ruling. If it stands first time at the appeal, you win the points. If not, you lose them.', stakeLab: 'Your bet:', stakes: ['1 point', '2 points', '3 points'],
      jobSealed: 'How sure are you? Click a bet.', helpSealed: ['Ms Devlin will attack this ruling soon.', 'Very sure of it? Bet more points.', 'Click a bet, or click {c} instead.']
    },
    ap: {
      stakeWon: ['You win 1 point.', 'You win 2 points.', 'You win 3 points.'], stakeLost: ['You lose 1 point.', 'You lose 2 points.', 'You lose 3 points.'],
      stakeWon2: ['Your doubled bet wins 2 points.', 'Your doubled bet wins 4 points.', 'Your doubled bet wins 6 points.'], stakeLost2: ['Your doubled bet loses 2 points.', 'Your doubled bet loses 4 points.', 'Your doubled bet loses 6 points.'],
      /* round 9: double or nothing before the last ruling */
      dnd: { says: ['Last ruling, judge. Feeling brave?', 'Double your bet on it.'], opts: ['Double my bet', 'Keep my bet'], job: 'Choose: double your bet, or keep it.',
        help: ['Is your evidence good enough to stand?', 'Stands first time: double wins twice the points.', 'If not: double loses twice the points.'] },
      /* round 9: a comeback for each kind of objection, in the judge's own voice. Comeback j answers objection j + 1. */
      come: [['It is not just talk. Anyone can check it.', 'It is about this very case.', 'It backs my verdict, not yours.'],
        ['It is a fact. It can be checked.', 'It is about exactly this case.', 'It backs my verdict. Read it again.'],
        ['It was measured. It is not a view.', 'It tells us plenty about this case.', 'It argues for me, Ms Devlin.']],
      koTell: [['I told you which cards to pick. Some of that was a bluff.', 'You never fell for it.'], ['I told you which cards to pick. Some of that was a bluff.', 'You fell for it once.'], ['I told you which cards to pick. Some of that was a bluff.', 'You fell for it more than once.']],
      kicker: 'The appeal: ruling {n} of {of}', yourV: 'Your verdict', yourE: 'Your evidence', who: 'Ms Devlin',
      /* one set of objections and one set of replies for each ruling, so the three appeals do not read alike */
      obj: [['', 'Objection! Who says so? That is just talk.', 'Objection! What has that to do with this case?', 'Objection! That card helps MY side, judge.'],
        ['', 'Objection! Is that a fact, or a feeling?', 'Objection! That is not about this case at all.', 'Objection! That evidence backs the other verdict.'],
        ['', 'Objection! Nobody measured that. It is a view.', 'Objection! That tells us nothing about this case.', 'Objection! That evidence argues against you, judge.']],
      rule: ['Overruled! She is wrong.', 'Sustained. She is right.'], prove: 'Then prove it, judge. Answer me!',
      job: 'Is Ms Devlin right about your evidence? You rule.', jobProof: 'Click the comeback that beats her objection.',
      helpProof: ['Read her objection again.', 'What does she say is wrong with it?', 'Click the comeback that answers exactly that.'],
      helpO1: ['Could a stranger check your evidence card?', 'Nobody could? She is right. Click Sustained.', 'Somebody could? She is bluffing. Click Overruled.'],
      helpO2: ['Does your card name something from this case?', 'It does not? She is right. Click Sustained.', 'It does? She is bluffing. Click Overruled.'],
      helpO3: ['Does the card make your verdict more likely?', 'No? Then she is right. Click Sustained.', 'Yes? Then she is bluffing. Click Overruled.'],
      flip: { cardLab: "Ms Devlin's card", says: [['Then I play a card of my own!', 'Beat this, judge.'], ['Bah! Then try this one, judge.']],
        opts: ['Objection! Only an opinion.', 'Objection! Not about this case.', 'No objection. It is a fair card.'], out1: 'Her first card: thrown out.',
        job: 'What is wrong with her card? Click one.', jobMiss: 'Read why. Then click another answer.',
        help: ['Read the card Ms Devlin played.', 'Could anyone check it? Is it about homework?', 'Click an objection that fits. Fair card? Click No objection.'],
        helpMiss: ['That is not what is wrong with it.', 'Read the line under the three answers.', 'Click another answer.'],
        miss: [['', 'It is about homework. That is this case.', 'Nobody could check or measure that card.'], ['It was measured. That makes it a fact.', '', 'It is true. But which case is it about?']] },
      miss: 'That does not answer her point.', jobMiss: 'Read her objection again. Click another comeback.',
      helpMiss: ['That comeback answered a different objection.', 'Read hers again. What is her complaint?', 'Click a comeback that answers it.'],
      stamps: ['Ruling stands', 'Overturned'],
      standsSay: 'The judges agree with you.', dev: ['Hmph. One to you, judge.', 'Twice! You came prepared.', 'Very well. It stands.'],
      over: ['', 'The judges checked. It is an opinion, not a fact.', 'The judges checked. It is not about this case.', 'The judges checked. It points away from your verdict.'],
      fold: 'A fair call. That evidence was weak.', foldStrong: 'You gave in too soon. That evidence was strong.',
      devOver: 'Thrown out. Rule again, judge.', devFold: 'Wise. Rule again, judge.', devFoldStrong: 'Ha! I was bluffing.',
      ruleAgain: 'Rule again', jobOver: 'Read why it fell. Then click Rule again.', helpOver: ['The line beside the card says why.', 'That is the weakness to avoid next time.', 'Click Rule again. You keep your verdict.'],
      jobOverStrong: 'Read what went wrong. Then click Rule again.', helpOverStrong: ['Your evidence was strong. You dropped it.', 'Next time, answer her. Keep strong evidence.', 'Click Rule again. You keep your verdict.'],
      againStem: 'Rule again. Which evidence is stronger?', jobAgain: 'Click stronger evidence, or change your verdict.',
      helpAgain: ['The faded evidence was weak.', 'Pick evidence that can be checked.', 'It must back your verdict.'],
      againStemOpen: 'Rule again. Which evidence backs your verdict?', jobAgainOpen: 'Click your evidence, or change your verdict.',
      helpAgainStrong: ['The evidence you dropped was strong.', 'You can click it again.', 'This time, answer Ms Devlin.'],
      helpAgainOpen: ['Read your verdict at the top.', 'Pick evidence that can be checked.', 'It must back your verdict.'],
      chV: 'Change my verdict', vStem: 'What is your verdict now?', jobV: 'Click your verdict now.', helpV: ['Your verdict is your own view.', 'It is never marked.', 'Click one of the three.'],
      lim: {
        lead: 'Your figure does not tell you everything, judge.', replies: ['True. But the figure still counts.', 'No. That figure has no limits.', 'Then I drop that evidence.'],
        job: 'Click the best reply to Ms Devlin.',
        help: ['Ms Devlin says what your figure leaves out.', 'Is she right? Check your card.', 'If she is, is your figure still true?'],
        miss: ['', 'Every figure has limits. Hers is true.', 'No need. A limit does not make it worthless.'],
        jobMiss: 'Read your evidence card. Click another reply.',
        helpMiss: ['That reply did not answer her.', 'Her limit is true. Look at your card.', 'A fact with a limit is still a fact.'],
        noted: 'Limit noted. The evidence still counts.'
      },
      jobEnd: 'Your ruling stands. Click {b}.', helpEnd: ['The stamp shows your ruling stood.', 'Ms Devlin answers on the right.', 'Click {b}.'],
      first: 'Stood first time', later: 'Stood after a new ruling', shook: 'Stood, but not first time', shaken: ['Shaken', 'Cracking'], nextAp: 'Next ruling', toEnd: 'See how you did'
    },
    out: {
      big: 'The appeals are over.', stakes: 'Your points: {n}.', stood: 'Rulings that stood first time: {n} of {of}.',
      bet: 'You guessed {b}.', betHit: 'Your guess was right.', betLow: 'You beat your own guess.', betHigh: 'Ms Devlin did better than you thought.',
      betWords: ['three', 'two', 'one', 'none'], who: 'Ms Devlin',
      dev: ['None stood first time. I win this one, judge.', 'One stood first time. I expected none.', 'Two stood first time. You made me work.', 'All three stood first time. I have never lost like this.'],
      job: 'Click Next for more to try.', help: ['Under the three cards: rulings that stood first time.', 'The next line checks your guess from the start.', 'Click Next for games and more cases.']
    },

    /* ---------- More to try: two new games ---------- */
    judge: {
      kicker: 'Level {l} of {of}: ruling {i} of {n}', vLab: 'The verdict', eLab: 'The evidence it rests on',
      opts: ['It stands', 'Overturn it'], whys: ['It is an opinion', 'It is off the point', 'It backs the other side'],
      job: 'Stamp the ruling. Click It stands or Overturn it.',
      help: ['Read the verdict, then its evidence.', 'Checkable, about this case, and backing the verdict?', 'Three yeses: it stands. Any no: overturn it.'],
      whyAsk: 'Why does it fall?', jobWhy: 'Click the reason the ruling falls.', helpWhy: ['Cannot be checked? It is an opinion.', 'About something else? It is off the point.', 'Points away from the verdict? The other side.'],
      undo: 'No, it stands',
      failBig: 'Level lost.', truth: ['That evidence was strong. The ruling stands.', 'That evidence was an opinion.', 'That evidence was off the point.', 'That evidence backed the other side.'],
      retry: 'Try the level again', jobFail: 'Read what went wrong. Then click Try the level again.', helpFail: ['Read what the evidence really was.', 'Click Try the level again.', 'You get a new set of rulings.'],
      passBig: 'Level {l} cleared.', nextSay: 'Level {l} has {n} rulings.', longSay: 'The long run has no levels. One slip ends it.', longBtn: 'The long run', toLevels: 'Back to the levels', newBestLv: 'That is your best level yet.', nextLv: 'Next level', best: 'Best level cleared: {n}', allBig: 'All ten levels cleared.', allSay: 'Ms Devlin wants your job.',
      jobPass: 'Click Next level, or try The long run.', helpPass: ['Each level has one more ruling.', 'Click Next level to go on.', 'The long run is one run with no levels.'],
      jobAll: 'Click The long run, or click Back to the list.', helpAll: ['You cleared every level.', 'The long run has no levels.', 'Click The long run to start.'],
      runKick: 'The long run: ruling {i}', runSo: 'Right so far: {n}', runBest: 'Best run: {n} rulings', runOver: 'You stamped {n} right before the slip.', runAll: 'You stamped all {n} rulings right.', runNew: 'That is your best run yet.',
      jobOver: 'Click Go again, or click Back to the list.', helpOver: ['Read what the evidence really was.', 'Click Go again for a new run.', 'Every run has a new order.']
    },
    stop: {
      big: 'Stop the clip just before three seconds.', say: 'The clock hides after one second. Count in your head.',
      hid: 'Clock hidden', over: 'Too late. The AI has the voice.', res: 'You stopped at {s} seconds.', gap: 'That is {g} seconds from the line.',
      best: 'Your closest stop: {s} seconds', newBest: 'That is your closest yet.',
      job: 'Click Play the clip. Count to three.', jobRun: 'Click Stop the clip just before three seconds.',
      help: ['Click Play the clip.', 'Count the seconds in your head.', 'Click Stop the clip just before three.'],
      helpRun: ['The clip is playing now.', 'Count: one, two, then stop.', 'Click Stop the clip just before three.'],
      jobEnd: 'Click Go again, or click Back to the list.', helpEnd: ['The line shows how far from three you were.', 'Count one thousand, two thousand, three thousand.', 'Click Go again to get closer.'],
      helpLate: ['You went past three seconds, so nothing was scored.', 'Next time, stop a little sooner.', 'Click Go again.']
    },

    /* ---------- More to try ---------- */
    x: {
      job: 'Choose something to try.', help: ['Click any box to open it.', 'You can come back to this list at any time.'],
      back: 'Back to the list', again: 'Go again', doneTag: 'Done',
      tiles: [
        { id: 'judge', t: 'Appeal judge', d: 'Ten levels. Stamp each ruling. One slip and the level is lost.' },
        { id: 'stop', t: 'Beat the three seconds', d: 'Stop the clip with the clock hidden. How close can you get?' },
        { id: 'shop', t: 'The shop camera', d: 'A fourth case: cameras that check every face.' },
        { id: 'quick', t: 'Quick verdicts', d: 'Five short situations. Can Ms Devlin guess what you do?' },
        { id: 'fact', t: 'Fact or opinion sprint', d: 'Sixty seconds. Sort as many as you can.' },
        { id: 'scam', t: 'Hang up in time', d: 'Six calls. Some are scams. Hang up at the first sign.' },
        { id: 'mind', t: 'Change my mind', d: 'Four loud views. Find the evidence that challenges each one.' },
        { id: 'label', t: 'Label it', d: 'Which of these need a "Made with AI" label?' },
        { id: 'order', t: 'Put them in order', d: 'Four AI jobs. Put the least energy first.' },
        { id: 'headline', t: 'Fair headline', d: 'Build a headline that does not push the reader.' }
      ],
      jobEnd: 'Click Go again, or click Back to the list.', helpEnd: ['Go again to beat your last try.', 'Or click Back to the list for another.']
    },

    shop: {
      helpV: ['Would the cameras stop theft?', 'Could they stop the wrong person?', 'Click the verdict you would give the shop.'],
      helpEnd: ['Case 4 is closed with your verdict.', 'Go again to weigh the cards another way.', 'Or click Back to the list.'],
      jobEnd: 'Click Go again, or click Back to the list.',
      helpRes: ['Your card is stamped with your verdict.', 'The line says if the evidence moved you.', 'Click {b}.'],
      jobRes: 'Read how the case closed. Then click {b}.',
      end: 'Case 4 is closed. Your verdict: {v}.',
      c: { name: 'The shop camera',
        lab: 'Case 4: a shop is trying out face cameras. They look for people caught stealing before.',
        ask: 'What is your verdict on the shop camera?',
        cards: [
          { title: 'Stock stolen', text: 'The shop lost £9,000 of stock to theft last year.', made: 1 },
          { title: 'Staff feel safer', text: 'Staff say they feel safer since the cameras went in.', made: 1 },
          { title: 'Wrong matches', text: 'Face systems can match the wrong person. For Asian and Black faces, often 10 to 100 times more.', src: 'S11', by: 'US National Institute of Standards and Technology tests, 2019. Compared with white faces.' },
          { title: 'Wrongly stopped', text: 'A woman was wrongly stopped at the door. Nobody told her why.', made: 1 }
        ] }
    },

    quick: {
      helpEnd: ['The stamp names your style of judging.', 'It comes from your five verdicts.', 'Go again, or click Back to the list.'],
      jobEnd: 'Click Go again, or click Back to the list.',
      endCh: 'You changed {n} of your {of} verdicts.',
      chg: 'Change it',
      keep: 'Keep my verdict',
      helpChg: ['You chose to think again.', 'The question in the box is still there.', 'Click the verdict you hold now.'],
      jobChg: 'Click your new verdict.',
      helpKeep: ['Read the question in the box.', 'Ms Devlin has guessed what you will do.', 'Does it change your mind? Keep or change.'],
      jobKeep: 'Read the thing to weigh. Keep or change your verdict.',
      betK: 'A bet on yourself', betStem: 'How many of your five verdicts will you change?', betSay: 'After each verdict, you get one more thing to think about.', betOpts: ['None', 'One', 'Two', 'Three', 'Four', 'All five'],
      betJob: 'Click your bet. Then judge five situations.', betHelp: ['Five situations are coming.', 'Each one has a thing to weigh.', 'Guess how often you will change. Click it.'],
      endBet: ['Bet won. You know your own mind.', 'Bet lost. You bet {b} and changed {n}.'],
      count: 'Situation {i} of {of}', weighK: 'One thing to weigh',
      sealG: 'Ms Devlin has sealed her guess: keep or change?', devScore: 'You fooled her: {a}. She read you: {b}.', endDev: 'Ms Devlin guessed right on {n} of {of}.',
      dev: [['Ms Devlin: "I guessed keep. You fooled me."', 'Ms Devlin: "I guessed keep. I read you!"'], ['Ms Devlin: "I guessed change. You fooled me."', 'Ms Devlin: "I guessed change. I read you!"']],
      job: 'Click your verdict on this one.', help: ['Read the situation.', 'Go with your own view.', 'Click one of the three verdicts.'],
      items: [
        { cap: 'A pupil uses AI to write a birthday poem for her granny.', w: 'Does it matter if granny thinks she wrote it herself?' },
        { cap: 'A shop uses an AI voice that sounds like a famous actor.', w: 'Did the actor agree? Is the actor paid?' },
        { cap: 'A council uses AI to decide who gets a home visit first.', w: 'Who checks the list when the AI gets it wrong?' },
        { cap: 'A pupil asks AI to explain fractions three different ways.', w: 'Is the pupil still doing the thinking?' },
        { cap: 'A news site uses AI pictures of a real flood.', w: 'Will readers know these are not real photographs?' }
      ],
      endLab: 'Your five verdicts', end: 'Clearly fine {a}. Needs safeguards {b}. Clearly harmful {c}.', styles: ['An open judge', 'A careful judge', 'A strict judge', 'A balanced judge'],
      styleSay: ['You found most of these fine.', 'You wanted safeguards on most of these.', 'You saw harm in most of these.', 'Your verdicts were spread across all three.']
    },

    fact: {
      helpEnd: ['A fact can be looked up and checked.', 'Words like best, ugly or should mark a view.', 'Go again: the sentences come in a new order.'],
      jobEnd: 'Click Go again, or click Back to the list.',
      count: 'Sentence {i} of {of}', ruleLab: 'A fact can be checked. An opinion is a view.', opts: ['Fact', 'Opinion'],
      job: 'Click Fact or Opinion.', help: ['Read the sentence.', 'Could you look it up and check it?', 'Yes? Click Fact. No? Click Opinion.'],
      intro: 'Sixty seconds. Sort as many as you can.', cost: 'A wrong click costs five seconds.', go: 'Start the clock',
      jobGo: 'Click Start the clock.', helpGo: ['The clock starts when you click.', 'You sort sentences: fact or opinion.', 'Click Start the clock.'],
      clock: 'Seconds left: {s}', sofar: 'Right so far: {n}',
      wasFact: 'Wrong. The last one was a fact. Five seconds lost.', wasOp: 'Wrong. The last one was an opinion. Five seconds lost.',
      endTime: 'Time is up. You sorted {n} right.', endPile: 'You cleared the whole pile. You sorted {n} right.', best: 'Your best score: {n}', newBest: 'That is a new best.',
      more: ['AI is the best invention ever.', 'Data centres are ugly buildings.', 'Homework is better without any help.', 'Nobody should copy a voice for a joke.',
        'AI will ruin school for everyone.', 'Fake clips are always funny.', 'The town should be grateful for the jobs.', 'Online pranks are worse than real ones.',
        'Using AI for homework feels wrong.', 'Companies care more about money than water.'],
      items: [
        { t: "Data centres used about 1.5% of the world's electricity in 2024.", fact: 1, src: 'S1', by: 'International Energy Agency, 2025.' },
        { t: 'AI is bad for the planet.', fact: 0 },
        { t: 'A large data centre can use up to 19 million litres of water daily.', fact: 1, src: 'S4', by: 'Environmental and Energy Study Institute, 2025.' },
        { t: 'Pupils should never use AI for homework.', fact: 0 },
        { t: 'Without their chatbot, pupils in one study scored 17% lower than other pupils.', fact: 1, src: 'S9', by: 'Bastani and others, 2025.' },
        { t: 'Voice copying is just a bit of fun.', fact: 0 },
        { t: "In one company's test, about three seconds of voice was enough to copy it.", fact: 1, src: 'S10', by: 'McAfee, a security company, 2023.' },
        { t: 'AI companies cannot be trusted.', fact: 0 }
      ],
      end: 'You sorted {r} of {of} correctly.'
    },

    scam: {
      count: 'Call {i} of {of}', like: 'The voice sounds just like {w}.', voice: 'The caller', listen: 'Keep listening', hang: 'Hang up', heardLab: 'Heard so far',
      job: 'Click Keep listening or Hang up.', signs: 'Signs of a scam: a rush, a secret, money, codes, or no checking allowed.',
      help: ['Read the newest line of the call.', 'Is it one of the signs on the screen?', 'A sign? Hang up. No sign? Keep listening.'],
      jobRes: 'Read how you did. Then click {b}.',
      helpRes: ['The stamp says how you did.', 'The line on the right was the first sign.', 'Click {b} to go on.'],
      helpResReal: ['The stamp says how you did.', 'This call had no sign at all.', 'Click {b} to go on.'],
      jobEnd: 'Click Go again, or click Back to the list.',
      helpEnd: ['Three points means out at the first sign.', 'A real call scores only if you stay.', 'Go again: six other callers ring this time.'],
      tags: ['Out at the first sign', 'Out before any sign', 'Out, but late', 'Scammed', 'That was a real call', 'A real call, heard out'],
      pts: 'Points for this call: {p} of 3.', rule: 'Not sure? Hang up. Ring the number you know.', noSign: 'No sign in this call', signLab: 'The first sign',
      nextCall: 'Next call', seeScore: 'See my score', end: 'You scored {n} of {of} points.', best: 'Your best score: {n}', newBest: 'That is a new best.',
      /* sign = the line (counted from 0) with the first sign of a scam; -1 = a real call. Made-up calls. */
      calls: [
        { who: 'your cousin', sign: 2, why: 'A rush for money is a sign. Real family can wait.',
          lines: ['Hi, it is me. Can you hear me?', 'I am in a bit of trouble.', 'I need money sent in the next ten minutes.', 'Buy gift cards and read me the codes.'] },
        { who: 'Mum', sign: -1, why: 'No rush, no secret, no money. Nothing to fear here.',
          lines: ['Hi love, it is Mum.', 'I am at the shop. Do we need milk?', 'I will be home about six.', 'See you then. Bye.'] },
        { who: 'your big brother', sign: 0, why: 'A secret call is a sign. Scammers fear you checking.',
          lines: ['Do not tell anyone about this call.', 'I have done something stupid.', 'I need your bank card number.', 'Read it out now.'] },
        { who: 'a bank worker', sign: 1, why: 'A real bank lets you hang up and ring back.',
          lines: ['This is the fraud team at your bank.', 'Do not hang up to check. Stay on this line.', 'Someone is using your account.', 'Tell me the code we just sent you.'] },
        { who: 'Granny', sign: -1, why: 'She asked for nothing risky. A real call can be dull.',
          lines: ['Hello pet, it is Granny.', 'I cannot find my glasses again.', 'Ask your dad to ring me later. No rush.', 'Love you. Bye bye.'] },
        { who: 'your friend Aoife', sign: 3, why: 'Gift card codes are a sign. No friend needs those.',
          lines: ['Hey, it is Aoife.', 'I am in town. My phone is nearly dead.', 'Can you do me a favour?', 'Buy a gift card and read me the code.'] }
      ]
      ,
      /* The second set of six, heard on every other play. Made-up calls. */
      calls2: [
        { who: 'your football coach', sign: 1, why: 'A coach never asks a pupil for card details.',
          lines: ['Hello, it is your coach here.', "I need your mum's card number for the kit.", 'Read it out to me now.', 'Do not bother her about it.'] },
        { who: 'Dad', sign: -1, why: 'A plain plan with no rush. Nothing to fear here.',
          lines: ['Hi, it is Dad.', 'I am running late at work.', 'Put the oven on at five, please.', 'Thanks. See you soon.'] },
        { who: 'your aunt', sign: 3, why: 'Never share a code sent to your phone.',
          lines: ['Hi, it is your aunt.', 'I got a new phone today.', 'I am setting up my account.', 'Read me the code sent to your phone.'] },
        { who: 'a delivery driver', sign: 2, why: 'A fee to be paid at once is a sign.',
          lines: ['Hello, I have a parcel for you.', 'Your house was hard to find.', 'Pay a small fee now or lose it.', 'Give me the long card number.'] },
        { who: 'your best friend', sign: 0, why: 'A rush and a secret together. Two signs at once.',
          lines: ['Quick, tell no one I rang.', 'I lost my wallet in town.', 'Send me twenty pounds on your phone.', 'Do it before the bus comes.'] },
        { who: 'the school secretary', sign: -1, why: 'It asked for nothing. You could check it at school.',
          lines: ['Hello, this is the school office.', 'Your PE kit was handed in.', 'Collect it at break tomorrow.', 'Thank you. Goodbye.'] }
      ]
    },

    mind: {
      helpEnd: ['You met four loud views.', 'Fewer wrong clicks score more points.', 'Go again, or click Back to the list.'],
      jobEnd: 'Click Go again, or click Back to the list.',
      helpNext: ['The stamp shows the view is challenged.', 'The line under it says why.', 'Click {b}.'],
      jobNext: 'Read why it worked. Then click {b}.',
      job: 'Click the evidence that challenges the view.',
      help: ['Read the view in the speech bubble.', 'Find the evidence that shows it is too strong.', 'Click that answer.'],
      jobMiss: 'Read the answer back. Then click other evidence.',
      helpMiss: ['Read the answer in the second bubble.', 'The line under it says why that missed.', 'Click evidence that goes against the view.'],
      count: 'View {i} of {of}', score: 'Points so far: {n}', stamp: 'View challenged',
      ptsLine: ['No points this time', '1 point', '2 points', '3 points'],
      best: 'Your best score: {n} points.', newBest: 'A new best score.',
      loud: ['Someone says:', 'Louder now:', 'Even louder:', 'Shouting now:'],
      claims: ['AI costs nothing. It all happens in the cloud.', 'AI homework helpers always make pupils learn more.', 'A copied voice is only ever a harmless joke.', 'Data centres always waste huge amounts of water.'],
      back: [['That is a feeling, not a cost. Next!', 'Quick? That says nothing about cost!', 'Common is not costly. Try harder!'],
        ['Disliking it proves nothing. Next!', 'Yes! That is my point exactly. Thanks!', 'Phones? What has that to do with learning?'],
        ['See? Funny. You are agreeing with me!', 'Easy to get. So what? Still a joke.', 'Not funny is not the same as harmful.'],
        ['Big buildings. And? I said water.', 'True. That is why the waste matters!', 'A huge figure! You just proved my point.']],
      gave: ['Fine. The cloud is real buildings.', 'OK. Not always, then.', 'OK. Not only ever a joke.', 'Fine. Not always, then.'],
      qs: [
        { stem: 'Which evidence best challenges this view about cost?', pic: 'mind0',
          options: ["Data centres, where AI runs, used about 1.5% of the world's electricity in 2024", 'Some people do not like using AI', 'AI can write a poem in seconds', 'Many phones now have AI built in'],
          explain: ['Yes. The cloud is real buildings that use electricity. Source: International Energy Agency, 2025. All data centres, not only AI.', 'That is a view. It does not show a cost.', 'Speed is not cost. It does not challenge the view.', 'That shows AI is common, not what it costs.'] },
        { stem: 'Which evidence best challenges this view about learning?', pic: 'mind1',
          options: ['Without their chatbot, pupils in one study scored 17% lower than other pupils', 'Some teachers dislike AI', 'AI can explain things at any hour', 'Most pupils own a phone'],
          explain: ['Yes. A test result is evidence against "always". Source: Bastani and others, 2025.', 'A dislike is a view, not evidence.', 'That supports the view. It does not challenge it.', 'That has nothing to do with learning more.'] },
        { stem: 'Which evidence best challenges this view about voices?', pic: 'mind2',
          options: ['One in four adults had met a voice scam, or knew someone who had', 'My friends thought the clip was funny', 'Voice apps are easy to download', 'Some jokes are not very funny'],
          explain: ['Yes. Scams are harm, and the survey gives a number. Source: McAfee survey, 2023.', 'That supports the view. It does not challenge it.', 'Easy to get does not mean harmful or harmless.', 'That is a view about jokes, not evidence of harm.'] },
        { stem: 'Which evidence best challenges this view about water?', pic: 'mind3',
          options: ['About half of 73 sites surveyed in England used cooling that needs no water', 'Data centres are very large buildings', 'Water is important to everyone', 'One large site can use 19 million litres a day'],
          explain: ['Yes. That shows "always" is too strong. Source: techUK with the Environment Agency, 2025.', 'Size alone says nothing about water.', 'True, but it does not challenge the view.', 'That supports the view. It does not challenge it. Source: Environmental and Energy Study Institute, 2025.'] }
      ],
      end: 'Four loud views challenged. You scored {n} of {of} points.'
    },

    label: {
      helpEnd: ['Every label is right now.', 'Label what AI made or changed, if it seems real.', 'Go again, or click Back to the list.'],
      jobEnd: 'Click Go again, or click Back to the list.',
      ruleLab: 'Label it when AI made or changed something that looks or sounds real.',
      job: 'Click everything that needs a label. Then click Check.',
      help: ['Read the rule at the top.', 'Ask of each: did AI make or change it?', 'And does it seem real? Both yes: click it.'],
      jobFix: 'Change the marked ones. Then click Check.', helpFix: ['A marked one has the wrong label.', 'Test it: did AI make it? Does it seem real?', 'Both yes: label on. Otherwise: label off.'],
      tagOn: 'Made with AI', tagPick: 'Click each one that needs a label', left: 'Not right yet: {n} marked. Read the notes.', left1: 'Not right yet: 1 marked. Read the note.',
      why: ['AI made or changed it, and it looks or sounds real.', 'AI made it, but nobody would think it is real.', 'No AI made or changed this.'],
      items: [
        { t: 'A photo of a real politician, changed by AI to show a fall.', ai: 1, real: 1 },
        { t: 'A cartoon dragon drawn by AI for a game.', ai: 1, real: 0 },
        { t: 'A voice clip of a classmate, made by AI.', ai: 1, real: 1 },
        { t: 'A holiday photo, cropped by hand.', ai: 0, real: 1 },
        { t: 'A news picture of a flood, made by AI.', ai: 1, real: 1 },
        { t: 'A graph a pupil drew in a spreadsheet.', ai: 0, real: 0 },
        { t: 'A video of a teacher, with AI changing her words.', ai: 1, real: 1 },
        { t: 'A photo of the school, taken on a phone.', ai: 0, real: 1 }
      ],
      end: 'All eight are right. Checks you needed: {n}.'
    },


    order: {
      helpEnd: ['The big line says how your order did.', 'Each figure came from a real study.', 'Go again, or click Back to the list.'],
      jobEnd: 'Click Go again, or click Back to the list.',
      helpRes: ['Your order is locked in.', 'The lines name the studies behind the figures.', 'Click {b}.'],
      jobRes: 'Read the source. Then click {b}.',
      slotLab: 'Least energy first', job: 'Click the job that uses the least energy.', jobNext: 'Click the next smallest job.',
      help: ['Think how much the computer must make.', 'Bigger output takes more energy.', 'Click the smallest job left.'],
      helpNext: ['Your list is on the right.', 'Look only at the jobs still left.', 'Click the one that makes the least.'],
      jobLast: 'Click the last job.', helpLast: ['Only one job is left.', 'Click it to finish your list.'],
      no: 'Not that one. A job that is left uses less.',
      items: [
        { title: 'Sorting one message as spam or not spam', rank: 1 },
        { title: 'Writing one text answer', rank: 2 },
        { title: 'Making one image', rank: 3 },
        { title: 'Teaching one large AI system before anyone can use it', rank: 4 }
      ],
      end: 'All four are in order.',
      facts: ['Researchers measured these jobs. Images used far more energy than text.', 'Teaching one large AI system used about 1,287 million watt-hours of electricity.'],
      srcs: ['S8', 'S7'], by: 'That could power about 120 homes in the United States for a year. Sources: Luccioni and others, 2024. Patterson and others, 2021. MIT News, 2025.'
    },

    headline: {
      helpEnd: ['Both headlines are fair now.', 'Ask of any headline: what did it count?', 'Go again, or click Back to the list.'],
      jobEnd: 'Click Go again, or click Back to the list.',
      helpRes: ['Your headline matches the figure now.', 'A fair headline says what was counted.', 'Click {b}.'],
      jobRes: 'Read the fair headline. Then click {b}.',
      count: 'Headline {i} of {of}', aim: 'Build a fair headline. State the fact. Use no word that tells the reader what to feel.', factLab: 'The fact:', yoursLab: 'Your headline',
      job: 'Click one piece in each row. Then click Check.', help: ['Click one piece in the marked row.', 'Choose words that only state the fact.', 'Fill every row. Then click Check.'],
      jobAll: 'Read your headline. Then click Check.', helpAll: ['Read your headline.', 'Does it only state the fact?', 'If it does, click Check.'],
      jobFix: 'Change the marked row. Then click Check.', helpFix: ['A marked row has a word that pushes the reader.', 'Click a calmer piece in that row.', 'Click Check.'],
      no: '"{w}" pushes the reader. Pick a calmer piece.', yes: 'Fair. It states the fact and lets the reader decide.',
      rounds: [
        { fact: "Data centres used 22% of Ireland's electricity in 2024.", src: 'S2', by: 'Central Statistics Office, Ireland.',
          slots: [
            { fair: 'Data centres', loaded: [{ cap: 'Power-hungry data centres', w: 'Power-hungry' }, { cap: 'Vital data centres', w: 'Vital' }] },
            { fair: 'used', loaded: [{ cap: 'devoured', w: 'devoured' }, { cap: 'only needed', w: 'only' }] },
            { fair: "22% of Ireland's electricity", loaded: [{ cap: "a shocking 22% of Ireland's electricity", w: 'shocking' }, { cap: "just 22% of Ireland's electricity", w: 'just' }] }
          ] },
        { fact: 'Without their chatbot, pupils in a study scored 17% lower than other pupils.', src: 'S9', by: 'Bastani and others, 2025.',
          slots: [
            { fair: 'Pupils who used a chatbot', loaded: [{ cap: 'Lazy pupils who used a chatbot', w: 'Lazy' }, { cap: 'Clever pupils who used a chatbot', w: 'Clever' }] },
            { fair: 'scored 17% lower', loaded: [{ cap: 'crashed 17% lower', w: 'crashed' }, { cap: 'scored a mere 17% lower', w: 'mere' }] },
            { fair: 'in a test without it', loaded: [{ cap: 'in a disastrous test without it', w: 'disastrous' }, { cap: 'in one little test without it', w: 'little' }] }
          ] }
      ],
      end: 'Two fair headlines. Each states the fact and lets readers decide.'
    },

    ruling: { yourV: 'Your verdict: {v}.', sideLab: 'Points to {s}' },

    /* ---------- the end ---------- */
    end: {
      helpNext: ['Your answer is marked. The right one is shown.', 'Read the line under the answers.', 'Click {b}.'],
      jobNext: 'Check your answer. Then click {b}.',
      job: 'Click the right answer.', help: ['Read the question, then all four answers.', 'Rule out the ones you know are wrong.', 'Think back to the three cases. Click one.'],
      /* help for each end question in turn: where to look, never the answer */
      helps: [['Think back to Case 3, the data centre.', 'What did the town worry it would use up?', 'Click the answer that names real things.'],
        ['Think of the appeal against your rulings.', 'Which rulings stood up to Ms Devlin?', 'Click what made those rulings strong.'],
        ['A fact can be checked by anyone.', 'Ask of each answer: could I look it up?', 'Click the one that could be checked.'],
        ['Read all four answers. Two go much too far.', 'Would a fair judge throw evidence away?', 'Would a fair judge trust it without checking?'],
        ['The chatbot did the hard thinking in practice.', 'In the test, the pupils were on their own.', 'Click what you think happened then.']],
      qs: [
        { stem: 'What do big AI systems use up when they run?',
          options: ['Electricity and water in data centres', 'Nothing. It all happens in the cloud', 'Only the battery in your phone', 'Only the time it takes to type'],
          explain: 'Data centres use electricity, and many use water for cooling.' },
        { stem: 'A verdict is strongest when it is backed by what?',
          options: ['Specific evidence you can point to', 'The loudest voice in the room', 'What most people on social media say', 'A feeling you cannot explain'],
          explain: 'A verdict needs evidence that other people can check.' },
        { stem: 'Which of these is a fact, not an opinion?',
          options: ["Data centres used about 1.5% of the world's electricity in 2024", 'AI is bad for the planet', 'AI homework tools are cheating', 'Voice copying is always just a joke'],
          explain: 'Only the electricity figure can be checked. The others are opinions.' },
        { stem: 'A company measures its own AI and reports good news. What should you do?',
          options: ['Use it, but note who measured it', 'Ignore it completely', 'Believe it without question', 'Assume the opposite is true'],
          explain: "A company's own figure is still evidence. Note who measured it." },
        { stem: 'In a study, a chatbot gave pupils full answers. They did better in practice. What happened in the test without it?',
          options: ['They did worse than pupils with no AI', 'They did far better again', 'They did exactly the same as before', 'They did the same as pupils with no AI'],
          explain: 'They scored about 17% worse in the test taken without it.' }
      ],
      toFelt: 'Next',
      feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['These are about you. No answer is wrong.', 'Yes means you could do it alone.', 'Click one on each line. Then click Finish.'],
      felt: ['I can back up my verdict with specific evidence.', 'I can describe a real cost of AI.', 'I listened to a view different from mine.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['Your work and your score are saved.', 'The extra games stay open until the bell.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
