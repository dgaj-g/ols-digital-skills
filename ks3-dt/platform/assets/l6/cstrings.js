/* J1 L6 V2 THE CONTEST — every pupil-facing string of contest.html (Version 96; V97 adds Leave the contest).
   COPIED from the design's source of record (J1_L6_REDESIGN/prototype/strings.js = spec §5), never retyped. Under the
   26 Nov ruling (≤25 words a screen, ≤14 a sentence) some cards are TRIMMED: a trim keeps the source's own words in
   order and drops the rest; a dropped line moves into the help list of the same screen. The few lines that are not a
   plain trim are listed in REWRITES with the reason; tools/record-tutorial/l6-contest-test.js holds every string to
   that rule (a sentence is a word-for-word cut of a source sentence, or it is in REWRITES).
   The help layer's words (Stuck? Show me, Got it, Do this, Press this, Choose one, the still-stuck line) are the
   platform's own, copied from see/hour.html. {x} are filled in by the page. */
(function (root) {
  var S = {
    callsigns: { A: 'Dr Marmalade', B: 'Dr Custard', C: 'Dr Pickle', Z: 'Bernadette' },
    top: {
      begin: 'The contest · Against {partner}',
      round: 'Round {n} of 4 · {roundName} · Question {k} of {total} · Against {partner}',
      roundIntro: 'Round {n} of 4 · {roundName} · Against {partner}',
      film: "Round 3 of 4 · Inside Bernadette's head · The film · Against {partner}",
      result: 'The result · Against {partner}',
      you: 'You are {me}',
      team: 'You are a team',
      job: 'Extra jobs · {job} · On your own',
      hub: 'Extra jobs · On your own',
      solo: 'On your own · You are {me}',
      pair: 'With your partner · You are {me}',
      leave: 'Leave the contest'
    },
    /* the job line ("Your job now: …"), ≤14 words each */
    job: {
      begin: 'Read the card, then press Start round 1.',
      intro: 'Read the card, then press {btn}.',
      pickPart: 'Click the part this computer needs.',
      pickOne: 'Click the right answer.',
      order: 'Move the four steps into the right order, then press Lock in this order.',
      locked: 'Your answer is locked in. Wait for the other answer.',
      next: 'Read the answers, then press {btn}.',
      film: 'Watch the film. It is short and has no sound.',
      filmSeen: 'Press On to the questions. Or watch it again first.',
      result: 'Read the result, then press Continue.',
      notice: 'Read the card, then press {btn}.',
      away: 'Sit together at one PC. Use your PC or your partner\'s PC.',
      hub: 'Click a job to start it.',
      job: 'To leave this job, click Back to the extra jobs at the top.',
      leave: 'Press Leave the contest, or press Stay in the contest.',
      leaving: 'Wait a moment. The extra jobs come next.'
    },
    /* V97: the way out part-way (Leave the contest, top right of the bar), for when the teacher says STOP */
    leave: {
      title: 'Leave the contest?',
      pair: ['Bernadette answers for you from now on.', 'You cannot come back.', 'Next you choose from six extra jobs about computer parts.'],
      alone: ['The contest stops here for you.', 'You cannot come back.', 'Next you choose from six extra jobs about computer parts.'],
      yes: 'Leave the contest',
      no: 'Stay in the contest',
      busy: 'Leaving the contest'
    },
    begin: {
      kicker: 'You worked with your partner. Now you play against them.',
      soloKicker: 'On your own · Against Bernadette',
      teamKicker: 'You are a team · Against Bernadette',
      title: 'The contest',
      lines: ['Now you play against each other, in four rounds.', 'Answer on your own.', 'One point for each right answer.'],
      solo: ['Bernadette is awake now. She wants to play against you.', 'You answer first. Then Bernadette answers.', 'One point for each right answer.'],
      team: ['You and {name} share this PC as one team.', 'You play against Bernadette, in four rounds.', 'Agree each answer, then click it.'],
      button: 'Start round 1'
    },
    rounds: [
      { kicker: 'Round 1 of 4 · Against {partner}', title: 'Ward round', lines: ['Six more computers are broken.', 'Each one tells you what is wrong, in its own words.', 'Click the part it needs.'], button: 'See the first computer' },
      { kicker: 'Round 2 of 4 · Against {partner}', title: 'Who is in charge?', lines: ['Bernadette has seven parts.', 'One program tells them all what to do.', 'It is called the operating system.'], button: 'First question' },
      { kicker: 'Round 3 of 4 · Against {partner}', title: "Inside Bernadette's head", lines: ['Watch Bernadette add 4 and 3.', 'Then you answer two questions and put four steps in order.'], button: 'Play the film', again: 'Watch it again', go: 'On to the questions' },
      { kicker: 'Round 4 of 4 · Against {partner}', title: 'The real names', lines: ['You know what each part does. Now match each job to the real name.', 'The letters in brackets are short names, like CPU.'], button: 'First question' }
    ],
    film: ['Bernadette wants to add 4 and 3.', 'Memory holds the instruction: add 4 and 3.', 'The processor reads the instruction from memory.', 'The processor does it. 4 + 3 = 7.', 'The answer, 7, goes back into memory.', 'Then the processor reads the next instruction. Then it reads the one after that.', 'Every computer works like this. It does these steps millions of times every second.'],
    filmBoard: { think: '4 + 3 = ?', mem: 'Memory', cpu: 'Processor', waiting: ['add 7 and 2', 'take 1 from 9', 'add 5 and 5'], current: 'add 4 and 3' },
    q: {
      says: '{patient} says:',
      orderLock: 'Lock in this order',
      up: 'Move up', down: 'Move down'
    },
    wait: {
      partner: 'Wait for {partner} to answer.',
      others: 'Wait for the others to answer.',
      behind: '{partner} has not reached this question yet.',
      bernadette: 'Bernadette is thinking.',
      gone: '{partner}\'s PC has sent nothing for 30 seconds. Bernadette answers for {partner} until it does.',
      late: '{partner} took too long. Bernadette answered instead.',
      back: "{partner}'s PC is linked to yours again.",
      partnerAnswered: '{partner} has answered this one.',
      linkLost: "Your PC has lost its link to your partner's PC. Wait for the link to come back.",
      left: 'Bernadette answers for {partner} from now on.'
    },
    rev: {
      kicker: 'Question {k} of {total} · The answer',
      you: 'You',
      chipRight: 'Right', chipWrong: 'Not right',
      answer: 'The answer: {right}.',
      orderRight: 'Your order was right.', orderWrong: 'Your order was not right.',
      standInForMe: "Your PC lost its link to your partner's PC for a moment. Bernadette answered this question for you.",
      standInLate: 'Bernadette answered this question for you because you took too long.',
      next: 'Next', nextRound: 'On to round {n}', toResult: 'See the result'
    },
    score: {
      head: 'Points so far',
      legendRight: 'right', legendWrong: 'not right', legendHidden: 'answered, but the answer is hidden for now',
      me: '(you)',
      answered: '{partner} has answered.',
      thinking: '{partner} is still on this question.',
      behind: '{partner} is on question {k} of round {r}.',
      gone: "{partner}'s PC has lost its link to yours.",
      solo: 'Bernadette answers after you.',
      ahead: '{partner} is on the next question and is waiting for you.',
      left: '{partner} has left the contest.'
    },
    result: {
      title: 'The result',
      winMe: 'You are head surgeon. You scored {a} points. Your partner scored {b}.',
      winThem: '{winner} is head surgeon. {winner} scored {a} points. You scored {b}.',
      draw: 'It is a draw. You each have {a} points. You are both head surgeons.',
      trio: '{winner} is head surgeon with {a} points.',
      soloWin: 'You beat Bernadette. You scored {a} points. She scored {b}.',
      soloLose: 'Bernadette won. She scored {b} points. You scored {a}.',
      soloDraw: 'It is a draw with Bernadette. You each have {a} points.',
      reveal: '{partner} was {name}.',
      revealSolo: 'You played on your own today.',
      roundCol: 'Round',
      button: 'Continue'
    },
    fixes: {
      fallbackMe: "This PC cannot link to your partner's PC. Your partner is {name}.",
      fallbackSit: 'Sit together at one PC. Use your PC or your partner\'s PC.', /* 'You play as a team.' moved to help.away: a first name with an accent (Bríd) counts as two words */
      fallbackButton: 'We are together. Carry on',
      linkAlone: 'Carry on against Bernadette',
      team: 'You are a team',
      /* the operation (operation.html) */
      fallbackPC: "This PC cannot link to your partner's PC.",
      fallbackGo: 'Go and sit with {name}.',
      doorInside: 'There are seven parts inside {him}. Take each one out and find its job.', /* 'Each part does one job.' moved to help.door */
      fluffMe: 'That was fluff, not a part. Dust stops the fan from cooling the PC.',
      fluffThem: '{partner} cleaned out the fluff.',
      fluffTile: 'Cleaned',
      opDone: 'Continue to the contest',
      ownCores: "This PC's processor can do {n} things at once.",
      ownMem: 'This PC has about {n} gigabytes (GB) of memory.', /* 'GB is how memory is measured. More GB means more room.' moved to help.own */
      ownScreen: "This PC's screen is {w} by {h} dots.",
      ownUnknown: 'This PC does not say how much memory it has.',
      /* V103 (29 Nov live walk): three read-only cards were a thin extra. She guesses each fact first. */
      ownCoresQ: "How many things can this PC's processor do at once?",
      ownMemQ: 'Memory is measured in gigabytes (GB). More GB holds more. How many does this PC have?',
      ownScreenQ: "How many dots wide is this PC's screen?",
      ownDots: 'Dots, made bigger',
      ownRight: 'Yes! Good guess.', ownWrong: 'Not this time.',
      ownJob: 'Click your guess. Then see the real answer.'
    },
    /* THE EXTRA JOBS (the platform's hub card, then each job's own screen) */
    hub: {
      kicker: 'On your own · Extra jobs',
      title: 'Six extra jobs. Do any, in any order.',
      intro: 'When your teacher says stop, click Finish the lesson.', /* V97: names the button; the leave-a-job line moved to help.hub. V108 (X1): no shouted STOP */
      jobs: [
        { id: 'desmond', title: 'Operate on Desmond', whiff: 'Desmond is a second patient. You take out all seven parts by yourself.' },
        { id: 'nigel', title: 'Operate on Nigel', whiff: 'Nigel is a third patient. He talks more than the other patients.' },
        { id: 'find', title: 'Find the parts in a real PC', whiff: 'You see a photo of a PC with its case open. The screen shows the name of one part. Click that part in the photo.' },
        { id: 'customers', title: 'The right part for three customers', whiff: 'Three customers in a computer shop say what their PC needs. Click the part to add to each PC.' },
        { id: 'own', title: 'Your own PC', whiff: 'Guess three facts about the PC you are sitting at. Then see the real answers.' },
        { id: 'letter', title: 'The discharge letter', whiff: "This is Bernadette's letter home. It lists what you did today." }
      ],
      finish: 'Finish the lesson',
      finished: 'Next is the exit check. It is four questions. You answer them on your own.',
      back: 'Back to the extra jobs',
      done: 'Job done'
    },
    find: { ask: 'Click the {part}.', right: 'Yes. That is the {part}.', wrong: 'That is not the {part}. Try again.', done: 'You found all seven.', /* V103 (29 Nov live walk): the wrong line names the part; Show me says where it is */
      /* V108 (S1): each where line is now a Show me step: a verb first, at most 10 words */
      where: { mem: 'Look for the long stick above the square black block.', drive: 'Look for the flat silver boxes, low on the right.', cpu: 'Look for the square black block with a fan.',
        gpu: 'Look for the black card at the lower left.', fan: 'Look for the big green box on the left.', psu: 'Look for the box with a label, at the top.', board: 'Look for the big purple board everything plugs into.' } },
    cust: {
      says: '{customer} says:',
      question: 'Which part should the computer shop add to this customer\'s PC?',
      people: [
        { who: 'Aoife', need: 'I edit videos and the picture on my screen keeps jumping.', right: 'gpu', why: 'The graphics card draws the picture. A better one keeps video smooth.' },
        { who: 'Mr Doyle', need: 'I keep thousands of photos and I have no room left.', right: 'drive', why: 'Photos live on the storage drive. A bigger one holds more.' },
        { who: 'Sam', need: 'When I have lots of things open, my computer slows right down.', right: 'mem', why: 'Memory holds everything that is open right now.', more: 'With more memory, the computer has more room.' }
      ],
      right: 'Yes. {why}', wrong: 'That is not the right part. Read what the customer says again.', done: 'You have helped all three customers.', next: 'Next customer'
    },
    /* the operation's own lines, cut from the live V1 lines2.js (frozen copy in tools/record-tutorial/l6v2-src) */
    op: { together: '{p} is your partner, at another PC in this room.', together3: '{p} and {q} are your partners, at other PCs in this room.', alone: 'You work alone on {me}.', found: '{p} found {n} of the 7 jobs.',
      /* V108 (N1): the done card counts only the jobs she found; the jobs the patient told her are said apart */
      told1: '{me} told you one job.', toldN: '{me} told you {n} jobs.' },
    parts: { mem: 'memory', drive: 'storage drive', cpu: 'processor', gpu: 'graphics card', fan: 'fan', psu: 'power supply', board: 'motherboard' },
    /* THE HELP LIST per screen ("Do this"). V108 (1 Dec 2026 live walk, S1): every list is one to three steps; each
       step starts with a verb, is at most 10 words, and names the thing to click by its words. The lists are per
       screen AND per mode (pair, a trio, solo against Bernadette, a team at one PC) AND per question type.
       tools/record-tutorial/l6-contest-test.js (HELP STEPS) holds every list to that rule. {btn} is the live button. */
    help: {
      begin: ['Read the card.', 'Score the most points to be head surgeon.', 'Press Start round 1.'],
      beginSolo: ['Read the card.', 'Score more points than Bernadette to win.', 'Press Start round 1.'],
      beginTeam: ['Read the card with your partner.', 'Agree each answer, then click it.', 'Press Start round 1.'],
      rounds: [
        ['Read the card.', 'Score one point for each computer you fix.', 'Press See the first computer.'],
        ['Read the card.', 'Remember: Windows, ChromeOS, iPadOS and Android are operating systems.', 'Press First question.'],
        ['Read the card.', 'Press Play the film.', 'Watch memory and the processor add 4 and 3.'],
        ['Read the card.', 'Read the real names of the parts in each question.', 'Press First question.']
      ],
      film: ['Watch memory and the processor add 4 and 3.', 'Wait for the film to end.'],
      filmSeen: ['Press On to the questions.', 'Press Watch it again to see the film again.'],
      /* a question still open: q[type][mode] */
      q: {
        part: {
          pair: ['Read what the computer says.', 'Click the part this computer needs.', 'Wait for your partner to answer too.'],
          trio: ['Read what the computer says.', 'Click the part this computer needs.', 'Wait for the others to answer too.'],
          solo: ['Read what the computer says.', 'Click the part this computer needs.', 'Wait while Bernadette answers too.'],
          team: ['Read what the computer says.', 'Agree the part with your partner.', 'Click the part you agree on.']
        },
        mcq: {
          pair: ['Read the question.', 'Click the answer you think is right.', 'Wait for your partner to answer too.'],
          trio: ['Read the question.', 'Click the answer you think is right.', 'Wait for the others to answer too.'],
          solo: ['Read the question.', 'Click the answer you think is right.', 'Wait while Bernadette answers too.'],
          team: ['Read the question with your partner.', 'Agree on one answer.', 'Click the answer you agree on.']
        },
        order: {
          pair: ['Put the four steps in the order they happen.', 'Press Move up or Move down to move a step.', 'Press Lock in this order.'],
          trio: ['Put the four steps in the order they happen.', 'Press Move up or Move down to move a step.', 'Press Lock in this order.'],
          solo: ['Put the four steps in the order they happen.', 'Press Move up or Move down to move a step.', 'Press Lock in this order.'],
          team: ['Agree the order with your partner.', 'Press Move up or Move down to move a step.', 'Press Lock in this order.']
        }
      },
      /* her answer is in, the others' are not: locked[mode] (a team and solo wait for Bernadette) */
      locked: {
        pair: ['Wait for your partner to answer.', 'Read the answers when they appear.'],
        trio: ['Wait for the others to answer.', 'Read the answers when they appear.'],
        solo: ['Wait for Bernadette to answer.', 'Read the answers when they appear.']
      },
      reveal: ['Read who was right.', 'Read why the answer is right.', 'Press {btn}.'],
      notice: ['Read the card.', 'Press {btn}.'],
      result: ['Read the result.', 'Press Continue.'],
      away: ['Sit with {name} at one PC.', 'Play as one team on that PC.', 'Press the button "We are together. Carry on".'],
      leave: ['Press Leave the contest to go to the extra jobs.', 'Press Stay in the contest to keep playing.'],
      leaving: ['Wait. The extra jobs come next.'],
      /* the operation and the extra jobs */
      door: ['Read what {me} says. Press Next.', 'Press Begin the operation.', 'Then you take out one part at a time.'],
      opAway: ['Go and sit with {name}.', 'Press the button "We are together. Carry on".'],
      hub: ['Click a job to start it.', 'Do the jobs in any order.', 'Press Finish the lesson when your teacher says stop.'],
      find: ['Read the name of the part to find.', 'Click that part in the photo.'],
      cust: ['Read what the customer says.', 'Click the part this customer needs.'],
      custNext: ['Read why that part is right.', 'Press {btn}.'],
      own: ['Read the real answer from this PC.', 'Remember: more GB means the memory can hold more.', 'Press {btn}.'],
      ownGuess: ['Click your guess.', 'Read the real answer this PC shows.'],
      ownRead: ['Read the real answer from this PC.', 'Press {btn}.'],
      jobDone: ['Press {btn} to choose another job.'],
      letter: ["Read Bernadette's letter home.", 'Press {btn}.']
    },
    /* the platform's own help layer (see/hour.html), copied */
    layer: {
      jobLead: 'Your job now: ', helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'Do this',
      tagPress: 'Press this', tagChoose: 'Choose one',
      helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.'
    }
  };
  /* The lines that are not a word-for-word cut of a source sentence, with why (the cold readers check each). */
  S.REWRITES = {
    'Move the four steps into the right order, then press Lock in this order.': 'source "then press Lock in." names a button that is called Lock in this order',
    'Read the card, then press {btn}.': 'source "Read the card, then press the button." names the button, as the begin line does',
    'Wait for the others to answer.': 'trio form of wait.partner (two seats still to answer)',
    'Windows is the operating system. It runs the whole PC. It starts your programs and lets each one use the parts.': 'Q8 why (contest.js): the source\'s four sentences (25 words) cannot sit beside the answer chips; cold readers r1 (27 Nov 2026), both readers failed it: "boss program" came without its real name, and "shares out the parts" was too vague to picture; cold readers r2 (27 Nov 2026), both readers failed it: "them" was unclear and "shares the PC\'s parts" too abstract (both); "boss program" read as a metaphor (reader a); the line now echoes the answer chip, runs the machine and starts your programs',
    'Press the button "We are together. Carry on".': 'the help names the fallback button by its words, never by colour (26 Nov); cold readers r1 (27 Nov 2026), both readers failed it: the button\'s own full stop split the line into two sentences, so its words now sit in quotes',
    '{partner}\'s PC has sent nothing for 30 seconds. Bernadette answers for {partner} until it does.': 'cold readers r1 (27 Nov 2026), both readers failed it: "the link" is a word she was never given; the line now says whose PC went quiet; cold readers r2 (27 Nov 2026), both readers failed it: "gone quiet" is an idiom, a PC does not talk, and "until that PC is back" left back from where open; 30 seconds is the engine\'s GONE_MS; trimmed from reader b\'s rewrite to fit the 25-word card',
    'There are seven parts inside {him}. Take each one out and find its job.': 'cold readers r1 (27 Nov 2026), both readers failed it: "Inside her are seven parts" turns the sentence round and had to be read twice; cold readers r2 (27 Nov 2026), both readers failed it: "One thing inside her is not a part" read as a riddle, and "inside her" came twice',
    '{p} is your partner, at another PC in this room.': 'cold readers r1 (27 Nov 2026), both readers failed it: "at the same table" read as a real table, but the partner sits at another PC in the room',
    '{p} and {q} are your partners, at other PCs in this room.': 'cold readers r1 (27 Nov 2026), both readers failed it: the team-of-three form of the line above, same fault',
    'Read what {me} says next.': 'cold readers r1 (27 Nov 2026), both readers failed it: "See what goes wrong" did not say where to look; the patient\'s words are the clue',
    'You can leave a job at any time. Press "Back to the extra jobs" at the top.': 'cold readers r1 (27 Nov 2026), both readers failed it: "the Back button" is not the button\'s name, and "at any moment" is an idiom',
    'You see a photo of a PC with its case open. The screen shows the name of one part. Click that part in the photo.': 'cold readers r1 (27 Nov 2026), both readers failed it: "an open PC" and "A line" did not say what she sees (kept the same as the lesson card); cold readers r2 (27 Nov 2026), both readers failed it: "The screen names" read as a noun pair, so the line was read twice (kept the same as the lesson card)',
    'You are a team · Against Bernadette': 'team kicker: fixes.team + the mode line (modes announce themselves)',
    'Question {k} of {total} · The answer': 'reveal kicker: the top bar\'s question count + "The answer" from rev.answer',
    'Answer four marked questions on your own.': 'exit check job line (lesson JSON c8): the live line "Answer three marked questions on your own." with the count moved from three to four (spec §2, §5.9: x5 joins)',
    'Four questions before you finish': 'exit check card title (lesson JSON c8): the live "Three questions before you finish" with the count moved to four (spec §5.9)',
    'Leave the contest': 'V97 (his ask, 27 Nov 2026): the way out part-way when the teacher says STOP; the button names what it does, as Back to the extra jobs does',
    'Leave the contest?': 'V97: the confirm card asks the button\'s own words back, so she knows what she pressed',
    'Bernadette answers for you from now on.': 'V97: what her partner\'s screen does after she leaves (the stand-in rule, DFM 391/399)',
    'You cannot come back.': 'V97: the one thing leaving cannot undo, said before she presses; shortened from "You cannot come back to the contest." (the title above it already says the contest) so the card keeps to 25 words once the next line says what the extra jobs are (my call after round v97-r2)',
    'Next you choose from six extra jobs about computer parts.': 'V97: where Leave the contest goes; the extra jobs list holds Finish the lesson; cold readers v97-r1 (27 Nov 2026), both readers failed it: "extra jobs" was never explained before this card (was "Next are the extra jobs."); cold readers v97-r2 (27 Nov 2026), both readers failed it again: "six extra jobs" still said nothing about what they are, so the line now says they are about computer parts (my call after the two rounds, keeping the name the next screen uses)',
    'The contest stops here for you.': 'V97: the same card when nobody else is linked (on her own, a team at one PC, or the link has gone)',
    'Stay in the contest': 'V97: the way back from the confirm card, named by what it does',
    'Leaving the contest': 'V97: the busy state on the button while her last answer goes to her partner\'s PC',
    'Press Leave the contest, or press Stay in the contest.': 'V97: the confirm card\'s job line names both buttons by their words',
    'Wait a moment. The extra jobs come next.': 'V97: the job line while the busy button waits',
    'Bernadette answers for {partner} from now on.': 'V97: the partner\'s screen after she leaves; the same reason on every screen (DFM 399)',
    '{partner} has left the contest.': 'V97: the state line names the thing that changed (DFM 397)',
    'Press Leave the contest to go to the extra jobs.': 'V97: help for the confirm card, one line per button; cold readers v97-r1 (27 Nov 2026), both readers failed it: the button\'s words opened the sentence as if they were a command (was "Leave the contest takes you to the extra jobs.")',
    'The five questions use the real names of the parts.': 'V97 dispute 3 (my call, 27 Nov 2026): the source "It uses the real names." follows a line about the box, so "It" could mean the box; the round is named instead; cold readers v97-r1 (27 Nov 2026), both readers failed it: "the real names" could mean the pupils\' real names; the line now says of the parts; the two sentences were then joined into one so the round card keeps to 25 counted words (it was 28; my call, 27 Nov 2026, same meaning as the line both v97-r2 readers passed)',
    'When your teacher says stop, click Finish the lesson.': 'V97 dispute 6 (my call, 27 Nov 2026): the source "The lesson stops when your teacher says STOP." never said what to press; the line names the button on the same screen; V108 (X1, 1 Dec 2026 live walk): stop is no longer shouted in capitals',
    'Sit together at one PC. Use your PC or your partner\'s PC.': 'away card + its job line: the source "Sit together at one of your two PCs." made her ask which PC and whose; build reader r1-b and v97-r1-a both failed it (27 Nov 2026); then cold readers v97-r2 (27 Nov 2026), both readers failed it again: "Use yours or a partner\'s." left out the noun twice, so the line now says PC both times (my call after the two rounds)',
    'Which part should the computer shop add to this customer\'s PC?': 'customers job: the source "Which part should the computer shop add?" did not say add to what; build reader jobs-r1-a and v97-r1-a both failed it (27 Nov 2026)',
    'You work alone on {me}.': 'door, on her own: the source "You work on {me} on your own." piles two "on"s round the name; build reader jobs-r1-a and v97-r1-a both failed it (27 Nov 2026)',
    'Go and sit with {name}.':'the operation\'s blocked link runs both surgeons on seat A\'s PC (as V1), so seat B is sent to A by her real name: the live V1 line "Go and sit with {p}." with its second sentence dropped',
    /* V103 (29 Nov 2026 live walk): the own-PC job became a guessing job; these lines had no entry, so STRINGS failed on main */
    "How many things can this PC's processor do at once?": 'V103 (29 Nov 2026 live walk): she guesses each fact before she sees it; the question form of fixes.ownCores',
    'Memory is measured in gigabytes (GB). More GB holds more. How many does this PC have?': 'V103 (29 Nov 2026 live walk): she guesses each fact before she sees it; the question form of fixes.ownMem',
    "How many dots wide is this PC's screen?": 'V103 (29 Nov 2026 live walk): she guesses each fact before she sees it; the question form of fixes.ownScreen',
    'Click your guess. Then see the real answer.': 'V103 (29 Nov 2026 live walk): the guess card\'s job line names the click, then what comes after it',
    'Guess three facts about the PC you are sitting at. Then see the real answers.': 'V103 (29 Nov 2026 live walk): the own-PC job is now a guessing job, so its line on the list of jobs says so',
    '{me} told you one job.': 'V108 (N1, 1 Dec 2026 live walk): the done card counted the jobs the patient told her as found; they are now said on their own',
    '{me} told you {n} jobs.': 'V108 (N1, 1 Dec 2026 live walk): the many form of the line above'
  };
  /* V108 (1 Dec 2026 live walk, S1 and the find help): the Show me steps. Each is one to three steps, a verb first, at
     most 10 words, and names the thing to click by its words, so few of them can be a cut of the older source lines. */
  [
    ['Show me steps for the begin and round cards: read, what wins, the button by its words', ['Score the most points to be head surgeon.', 'Score more points than Bernadette to win.', 'Read the card with your partner.', 'Score one point for each computer you fix.', 'Press See the first computer.', 'Remember: Windows, ChromeOS, iPadOS and Android are operating systems.', 'Read the real names of the parts in each question.']],
    ['Show me steps for the film: what to watch, and its two buttons by their words', ['Watch memory and the processor add 4 and 3.', 'Wait for the film to end.', 'Press Watch it again to see the film again.']],
    ['Show me steps for a question, per type (part, answer, order) and per mode (pair, three, solo, team): read, click, wait', ['Read what the computer says.', 'Wait for your partner to answer too.', 'Wait for the others to answer too.', 'Wait while Bernadette answers too.', 'Agree the part with your partner.', 'Click the part you agree on.', 'Click the answer you think is right.', 'Read the question with your partner.', 'Click the answer you agree on.', 'Put the four steps in the order they happen.', 'Press Move up or Move down to move a step.', 'Press Lock in this order.', 'Agree the order with your partner.']],
    ['Show me steps once her answer is in, and on the answer card: who she waits for, what to read', ['Wait for your partner to answer.', 'Read the answers when they appear.', 'Read why the answer is right.']],
    ['Show me steps for the away card and Leave the contest: where to sit, each button by its words', ['Sit with {name} at one PC.', 'Play as one team on that PC.', 'Press Stay in the contest to keep playing.', 'Wait. The extra jobs come next.']],
    ['Show me steps for the operation and the extra jobs: the click, then the button by its words', ['Click the job that part did.', 'Do the jobs in any order.', 'Press Finish the lesson when your teacher says stop.', 'Read the name of the part to find.', 'Click the part this customer needs.', 'Read why that part is right.', 'Read the real answer from this PC.', 'Remember: more GB means the memory can hold more.', 'Read the real answer this PC shows.', 'Press {btn} to choose another job.']],
    ['the find help says where the part is as a step that starts Look for (was a statement such as "Memory is the long stick…")', [S.find.where.mem, S.find.where.drive, S.find.where.cpu, S.find.where.gpu, S.find.where.fan, S.find.where.psu, S.find.where.board]]
  ].forEach(function (g) { g[1].forEach(function (k) { S.REWRITES[k] = 'V108 (1 Dec 2026 live walk): ' + g[0]; }); });
  root.L6C_STRINGS = S;
  if (typeof module !== 'undefined' && module.exports) module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
