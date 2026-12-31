/* J3 Lesson 10, Client Files: every word a pupil reads. Judgements live in engine.js. */
(function (g) {
  g.STRINGS = {
    title: 'Client Files',
    helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips: ['Start', 'The wishlist', 'Hold on!', 'The pitch', 'Launch week', 'More to try', 'End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result',
    helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    clickB: 'Click {b}.', tagChoose: 'Choose one', tagPress: 'Click this', tagLook: 'Look here',
    next: 'Next', start: 'Start',
    /* outside facts: none. The chess club, its members and Glint are made up (SOURCES.md S2). */
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' },

    /* the ten members, by engine id */
    m: {
      name: ['Bernie', 'Tom', 'Sal', 'Ruairí', 'Áine', 'Peadar', 'Niamh', 'Declan', 'Kasia', 'Eoin'],
      face: ['👵', '👴', '🧒', '👨', '👩', '🧓', '👧', '🧔', '👱', '🧑'],
      nophone: 'no smartphone', mine: 'Your app', his: "Glint's app", uses: 'Helps {n} of {of} members',
      need: { night: 'Which night?', away: 'Away match on?', table: 'League table?', subs: 'Subs paid?' },
      needTo: { night: 'to know which night we play', away: 'to know if the away match is on', table: 'to see the league table', subs: 'to know if my subs are paid' }
    },
    /* what can be built */
    f: { nightApp: 'Club night on the app', nightTxt: 'Club night by text', awayApp: 'Away match news on the app', awayTxt: 'Away match news by text', table: 'League table', subs: 'Club fee (subs) paid or owed',
      logo: 'Spinning logo', hoodie: 'Hoodie shop', dark: 'Dark mode', gallery: 'Photo gallery', chat: 'Chat room' },
    /* user story tiles */
    st: {
      as: 'As a', cost: '{t} · £{c}', want: 'I want to', so: 'so that', gap: 'click a tile',
      who: { member: 'club member', nophone: 'member with no smartphone', studio: 'builder' },
      wants: { night: 'know which night we play', away: 'know if the away match is on', table: 'see the league table', subs: 'see if my subs are paid', logo: 'see a spinning logo', hoodie: 'buy a club hoodie', food: 'order chips to the hall' },
      why: { right: 'I turn up on the right night', wait: 'I do not travel for nothing', stand: 'I know where I stand', cash: 'I know what I owe', modern: 'the club looks modern', season: 'the season goes well' },
      
      fault: {
        empty: 'Too slow. You pitched nothing this round.', builder: 'A user story is about a user, not the builder.', never: 'No member asked for that. Nobody uses it.',
        want: 'That is what Gerry wants. No member needs it.', noreason: 'That reason is too vague to build from.', wrongreason: 'The reason does not fit the want. The builder is lost.',
        notext: 'That does not fit in a text message.', again: 'You pitched that already. Nothing new was built.'
      },
      help: {
        who: ['A user story starts with a person.', 'Who will use the app? Not the builder.', 'The marked tile is a user. Click it.'], want: ['What does that person want the app to do?', 'The marked tile says it. Click it.'],
        why: ['So that… what gets better for them?', 'The marked tile says why. Click it.']
      }
    },
    /* what a member says when they need something, by member id + need */
    ask: {
      '0night': 'I never know which night it is on now.', '1night': 'Is it Thursday this week or not?', '1away': 'I got the bus to an away match. Nobody was there.',
      '2table': 'Did I go up the league after last week?', '3night': 'I work shifts. Which night is it this week?', '3subs': 'Did my subs go through this year?',
      '4away': 'Six of us drove to an away match. It was off.', '5night': 'Somebody tell me when club night moves.', '6table': 'Who is top of the league now?',
      '6night': 'I never know which night it is on since it moved.', '7away': 'Tell me by lunchtime if the away match is off.', '8night': 'I am new. When is club night?',
      '9subs': 'Do I still owe subs for this year?', '9table': 'Where do I stand in the league?'
    },

    hook: {
      kick: 'Grab three',
      say: 'The chess club wants an app. You are making it. Glint Studio is your rival. Grab three ideas before Glint does.',
      goal: "Win: your app helps more members than Glint's", rival: 'Glint grabs three too.',
      got: 'Grabbed: {n} of {of}', gerry: 'Gerry, the club chair', gerrySays: '“Nearly half our members have no smartphone.”',
      note: { logo: 'A spinning logo!', hoodie: 'A hoodie shop!', dark: 'Dark mode!', gallery: 'A photo gallery!', chat: 'A chat room!',
        nightApp: 'Which night is it on?', nightTxt: 'Text me the night.', table: 'Where are we in the league?', awayTxt: 'Text me if the away match is off.', awayApp: 'Is the away match on?', subs: 'Have I paid my subs?' },
      job: { ready: 'Read this. Then click Start.', play: 'Click three notes before the clock runs out.', try: 'Watch the ten members try your app.' },
      help: {
        ready: ['Click Start.', 'Notes will land on the desk. Click three.'],
        wise: ['Small notes are what members asked for.', 'Click the marked note to keep it.'],
        wait: ['Small notes are what members asked for.', 'Click Got it. Then click the next small note.'],
        waitBad: ['Big notes are ideas from Gerry, the club chair.', 'No member asked for them.', 'Click Got it. Then click the next small note.'],
        wiseBad: ['A member needs this one.', 'Click the marked note to keep it.', 'No member asked for the last one you clicked.'],
        try: ["Each member tries your app and Glint's app.", 'A face lights up if your app helps them.', 'Click Got it. The result comes by itself.'],
        endw: ["Your app helps more members than Glint's.", 'Click Next.'],
        endl: ["The big notes were Gerry's ideas. No member uses them.", 'Click Play again and grab the small notes.', 'Or click Carry on.']
      },
      helpMix: {
        wise: ['Size is no clue now. Read the words.', 'Click the marked note to keep it.'],
        wait: ['Nothing to click yet.', "Wait for a member's own words. Then click."],
        waitBad: ["Wait for a member's own words. Then click.", 'No member asked for the last one you clicked.'],
        wiseBad: ['A member needs this one.', 'Click the marked note to keep it.', 'No member asked for the last one you clicked.'],
        endl: ["Gerry's ideas help no member, big or small.", "Click Play again. Grab the members' own words.", 'Or click Carry on.']
      },
      sayMix: "New notes land on your desk. Now Gerry's ideas can be small. Read every note.", mixTag: 'Size is no clue now. Read the words.',
      loseMix: "Some of those were Gerry's ideas. No member asked for them.", drawMix: 'Level with Glint. Read the words, not the size.',
      win: 'You kept what members asked for, not the big notes from Gerry.', lose: 'The big notes were ideas from Gerry, the club chair. No member asked for them.', draw: 'Level with Glint. The small notes were what members asked for.'
    },
    about: { kick: 'What today is about', big: 'What a client wants is not always what users need.', say: 'Find the real needs. Write them as user stories. A user story is one sentence. It says who, what they want and why.',
      job: 'Read this. Then click Next.', help: ['Read what today is about.', 'Click Next.'], btn: 'Next' },

    lots: {
      kick: 'Part one: The wishlist',
      say: 'Gerry, the club chair, sells six ideas. Each one is called a lot. You and Glint bid. Ask one member before each sale.',
      goal: "Win: your app helps more members than Glint's", money: 'You and Glint have £{m} each.', rule: 'The price goes up. Whoever stays in longest buys it at that price.', prize: 'Prize: a Rush card. It speeds up a build in Launch week.',
      lot: 'Lot {i} of {of}', q: 'Would you use this?', price: 'Price: £{p}', me: 'You: £{m} left', co: 'Glint: £{m} left', inn: 'Glint is still in.', mineT: 'Your app', hisT: "Glint's app", none: 'nothing yet',
      begin: 'Start the bidding', drop: 'Drop out', nextLot: 'Next lot', open: 'Open both apps',
      use: 'Yes. I would use that.', useTxt: 'A text reaches my old phone. Yes!', block: 'I need that. But I have no smartphone.', no: 'Not for me. I need {need}.',
      mine: 'Yours for £{p}.', his: 'Glint gets it for £{p}.', hisBroke: 'You could not pay more. Glint gets it for £{p}.', nobody: 'Nobody wanted it.',
      job: { ready: 'Read the rules. Then click Start.', ask: 'Click one member to ask about this lot.', told: 'Read the answer. Then click Start the bidding.', bid: 'Too dear? Click Drop out. Want it? Just wait.',
        sold: 'See who got it. Then click Next lot.', soldLast: 'See who got it. Then click Open both apps.', try: 'Watch the ten members try both apps.' },
      help: {
        ready: ['Click Start.', 'Gerry will sell the first idea.'],
        ask: ['Gerry is selling this: {f}.', 'Click any member. They say if they would use it.'],
        toldUse: ['{name} would use this. It may be worth buying.', 'Click Start the bidding.'],
        toldNo: ['{name} would not use this.', 'Click Start the bidding. Think before you stay in.'],
        toldBlock: ['{name} needs it but cannot open an app.', 'Click Start the bidding.'],
        bidFad: ['No member asked for this.', 'Click Drop out. Let Glint pay for it.'],
        bidStay: ['Members need this one, and the price is fair.', 'Click Got it. Then wait for Glint to drop out.'],
        bidHave: ['Your app already helps the members who need this.', 'Click Drop out. Save your money.'],
        bidOne: ['Only one more member would use this.', 'Click Drop out. Save your money.'], bidOne0: ['Only one member would use this.', 'Click Drop out. Save your money.'],
        bidDear: ['This costs too much now.', 'Click Drop out. Keep money for later lots.'],
        sold: ['The lot is sold. Your money left is shown.', 'Click {b}.'],
        try: ['Each member tries both apps.', 'A face lights up for an app that helps them.', 'Click Got it. The result comes by itself.'],
        endw: ['You won The wishlist and a Rush card.', 'Click Next.'],
        endl: ["Gerry's own ideas cost money. No member uses them.", 'Click Play again to bid on a new set.', 'Or click Carry on.']
      },
      win: 'The members use your app. You bought what they asked for.', lose: "Glint's app wins the club. Buy only what members say they need.", draw: 'A draw. Glint keeps the job. Buy what members asked for.'
    },

    hold: {
      kick: 'Part two: Hold on!',
      say: 'Gerry throws his notes on one desk. You and Glint both grab from it. Finish your app first. Read the words. The colours mean nothing.',
      r1: 'A fact about the club, its members or the app? Click Build it. You get one part.', clash: 'Clash: two notes that cannot both be true', r2: 'Clash? Click Ring Gerry. You get two parts.', r3: 'Chat about something else, like his sore knee? Click Give it to Glint. His builders stop for a while.', goal: 'Win: beat Glint to {n} parts', prize: 'Prize: a Rush card. It speeds up a build in Launch week.',
      round: 'Round {i} of {of}', build: 'Build it', ring: 'Ring Gerry', give: 'Give it to Glint', back: 'Send it back!', parts: '{n} of {of} parts', partsMe: 'You: {n} of {of} parts', partsHis: 'Glint: {n} of {of} parts', goalNext: 'Round two: first to {n} parts.', backSay: 'Glint threw you this:', caught: 'Clashes caught: {n} of {of}', pinned: 'What Gerry told you', inRow: 'Right moves', r4: 'Three right moves in a row? Pull a part off his app!', nextRound: 'Next round', stuck: 'Jammed: {t}', busy: 'Building…', free: 'Builders free', phone: 'Gerry is choosing…', aim: 'Glint wants this',
      fb: { junk: 'That was only chat. Your builders are jammed.', crash: 'That note had a clash. Your app crashed!', noring: 'No clash there. Gerry is cross.', pull: 'Three in a row! You pulled a part off his app!', gave: 'Glint is jammed!', sent: 'Right back at him. Glint is jammed!', gift: 'That was a good note. Glint got a part.', beat: 'You beat Glint to it!', gcrash: 'Glint built a clash. His app crashed!', two: 'Gerry chose one. Two parts!', hit: "Glint's note landed. Your builders are jammed.", wait: 'Your builders are still busy.', line: 'Gerry is still on the phone.' },
      job: { ready: 'Read the rules. Then click Start.', play: 'Click a note. Then click what to do with it.', back: 'Click Send it back! before it lands.', rend: 'Read your score. Then click Next round.' },
      help: {
        ready: ['Click Start.', 'Notes will land on the desk.'],
        ringP: ['Two notes on the desk clash.', 'Click the marked note. Then click Ring Gerry.'], ring: ['This note clashes with another note.', 'Click Ring Gerry. He picks one side.'],
        giveP: ['One note is only chat. It cannot help the app.', 'Click the marked note. Then give it to Glint.'], give: ['This note is no use to an app.', 'Click Give it to Glint. It jams his builders.'],
        buildP: ['Your builders are free, and this note is good.', 'Click the marked note. Then click Build it.'], build: ['This is a good note.', 'Click Build it.'],
        line: ['This note clashes. Gerry is on the phone.', 'Click the marked note while you wait.'], wait: ['Your builders are busy.', 'Click Got it. Then look for two that clash.'], none: ['New notes will land on the desk.', 'Click Got it. Then look for two that clash.'],
        back: ['Glint threw a silly note at your builders.', 'Click Send it back! Glint gets jammed.'],
        rendw: ['You won this round. Glint throws notes next.', 'Click Next round.'],
        half: ['A Rush card needs both rounds won.', 'Click Play again. Or click Carry on.'],
        endl: ['Give Glint silly notes to slow him down.', 'Ring Gerry about clashes for two parts.', 'Click Play again. Or click Carry on.'],
        endw: ['Both rounds won. A Rush card is yours.', 'Click Next.']
      },
      rendw: 'You finished first. Now Glint throws notes back at you!', half: 'You won this round, but not the first. No Rush card yet.', win: 'You beat Glint twice. He built whatever he grabbed.', lose: 'Glint finished more than you. Give him chat sooner next time.'
    },
    /* the brief: clash pairs, how Gerry settles each, the note she pins, and what Glint built from the muddle */
    snap: {
      a: {
        login: ['Every member logs in before seeing anything.', 'Club night must show the second the app opens.'],
        phone: ['Everyone has a smartphone these days.', 'Four of us have phones that only call and text.'],
        money: ['The budget is £{b}. Not a penny more.', 'Add the full hoodie shop. Spend what it takes.'],
        pages: ['Keep it to one simple screen.', 'Give every month of the year its own page.'],
        weeks: ['It must be ready in six weeks.', 'There is no rush. Any time this year will do.'],
        boss: ['I sign off the design myself.', 'The treasurer has the final say on the design.'],
        junior: ['Juniors must be able to use it alone.', 'Under-sixteens only use it with a parent beside them.'],
        news: ['Send away match news the night before.', 'Away matches only get called off that morning.'],
        print: ['Nothing on paper. Paper is finished.', 'Peadar wants the fixture list pinned up in the hall.'],
        subs: ['Members pay their subs by card, through the app.', 'The treasurer takes cash for subs and nothing else.'],
        sound: ['Play a fanfare every time the app opens.', 'The app must make no sound. Games need silence.'],
        photos: ["Show every member's photo beside their name.", 'Some members are children. Their faces stay off it.'],
        table: ['The league table changes after every match.', 'Set the league table in September and leave it.'],
        texts: ['Text every member about every little thing.', 'The club cannot pay for a single text.'],
        colours: ['Use the club colours, green and white.', 'Make it all black and gold.'],
        update: ['I will keep the app up to date myself.', 'I have no time to update anything.']
      },
      ans: {
        login: 'No log in, then. Nobody needs a password to see Thursday.', phone: 'I asked around. Four of our ten have none!', money: '£{b} it is. Forget the hoodies.',
        pages: 'One screen. My nephew wanted the twelve pages.', weeks: 'Six weeks. The season will not wait.', boss: 'Fine, the treasurer. She looks after the money.',
        junior: 'Alone, then. Their parents are never here.', news: 'The morning, then. That is when we find out.', print: 'Keep the printed list. Peadar reads nothing else.',
        subs: 'Cash only. The app just shows who has paid.', sound: 'No sound, then. The players would never forgive me.', photos: 'No photos. I forgot about the juniors.',
        table: 'After every match. Members ask me every week.', texts: 'Texts for big news only. Worth every penny.', colours: 'Green and white. Black and gold was my golf club.',
        update: 'True. Ask the treasurer. She is on top of things.'
      },
      fix: {
        login: 'No log in to see club night.', phone: 'Four of the ten members have no smartphone.', money: 'The budget is £{b}.', pages: 'One simple screen.', weeks: 'Ready in six weeks.',
        boss: 'The treasurer signs it off.', junior: 'Juniors use it on their own.', news: 'Away match news goes out that morning.', print: 'A printed fixture list stays in the hall.',
        subs: 'Subs stay cash. The app shows paid or owed.', sound: 'The app makes no sound.', photos: 'No photos of members.', table: 'The league table changes after every match.',
        texts: 'Texts only for news members must not miss.', colours: 'Club colours: green and white.', update: 'The treasurer keeps the app up to date.'
      },
      built: {
        login: 'Glint built a log in AND an open page. Neither works.', phone: 'Glint built for smartphones only. Four members cannot open it.', money: 'Glint built the hoodie shop. The club cannot pay for it.',
        pages: 'Glint built twelve pages. Nobody can find club night.', weeks: 'Glint booked three months. It missed the season.', boss: 'Glint built it for Gerry. The treasurer said no.',
        junior: 'Glint made juniors bring a parent. No junior uses it.', news: 'Glint sent the news the night before. By morning it was wrong.', print: 'Glint scrapped the printed list. Peadar missed club night.',
        subs: 'Glint built card payments. The treasurer only takes cash.', sound: 'Glint built the fanfare. It went off in a final.', photos: "Glint put every member's photo up. Parents complained.",
        table: 'Glint updated the table once. It was wrong by week two.', texts: 'Glint sent no texts. Four members never got the news.', colours: 'Glint built it black and gold. Nobody knew it was ours.',
        update: 'Glint left the updates to Gerry. Nothing changed after week one.'
      },
      safe: {
        c: ['Club night is on Thursdays.', 'Club night starts at seven.'], t: ['The club has ten members.', 'Members are aged from fifteen to eighty.'],
        f: ['The club plays in the county league.', 'There are six away matches a season.'], g: ['Members ask me the same things every week.', 'Most ask which night we are playing.'],
        h: ['Subs are due every January.', 'The treasurer keeps the list of who has paid.'], k: ['The app is for members, not visitors.', 'Most members will open it once a week.']
      },
      noise: ['The car park is a disgrace.', 'The golf club has an app, you know.', 'My nephew says apps are the future.', 'I won the county cup in my day.', 'The tea urn leaks.', 'My knee is at me again.', 'I saw an app on the news last night.', 'Our old website won a prize once.']
    },

    pitch: {
      kick: 'Part three: The pitch',
      say: 'Glint knows what the club told you. Write one user story a round: who, what they want and why. Members join whichever app helps them first.',
      first: 'Both stories help a member? The first pitch wins them.', score: 'Members: you {n}, Glint {c}',
      goal: "Win: more members join your app than Glint's", budget: 'Each story costs money. The price depends on who it is for. You have £{m} for all {r} stories.', glintAt: 'Glint pitches after {s} seconds. Sooner every round.', prize: 'Prize: a Rush card. It speeds up a build in Launch week.',
      round: 'Round {i} of {of}', left: 'Left: £{m}', yours: 'Your story', glint: "Glint's story", glintWrites: 'Glint is writing…', glintIn: 'Glint pitches in {s} seconds', glintOne: 'Glint pitches in one second', glintDone: 'Glint has pitched.', youFirst: 'You pitched first.',
      go: 'Pitch it', nextRound: 'Next round', see: 'See who won', file: 'Your client file for next lesson', tidied: 'Your builder fixed this one', dear: 'The faded one costs too much.', dearKeep: 'The faded one costs too much. Keep £{m} for later.',
      job: { ready: 'Read the rules. Then click Start.', play: 'Build your story card. Then click Pitch it.', vote: 'Watch the members choose an app.', rend: 'Read what happened. Then click Next round.', rendLast: 'Read what happened. Then click See who won.' },
      help: {
        ready: ['Click Start.', 'A blank story card will open.'],
        done: ['Your story card is complete.', 'Click Pitch it before Glint does.'],
        vote: ['Each member joins the app that helps them first.', 'Click Got it. The result comes by itself.'],
        rendOk: ['Members join the app that helps them first.', 'Click {b}.'],
        rendFault: ['Your story was not built. Read why.', 'Click {b}.'],
        endw: ['You won The pitch and a Rush card.', 'Click Next.'],
        fix: ['This card cannot be built yet.', 'Click the marked part to change it.'],
        endl: ['Six members need the night. Four have no smartphone.', 'A night text reaches most. Pitch it before Glint.', 'Click Play again. Or click Carry on.']
      },
      ok: 'Your story brought in {n} new members.', okOne: 'Your story brought in one new member.', zero: 'Your story was built. No new member needed it.', late: 'Glint pitched first, so those members joined Glint.', hisGot: "Glint's story brought in {n}.",
      win: 'The club picks your app. Your stories are saved for next lesson.', lose: 'Glint wins the pitch. Your stories are still saved for next lesson.',
      tie: 'A draw, so the club stays with Glint. Your stories are still saved for next lesson.', tieX: 'A draw, so the club stays with Glint.'
    },

    week: {
      kick: 'Part four: Launch week', kickRush: 'Rush week',
      say: 'Members arrive and wait {w} seconds. Then they walk to Glint. You choose what gets built next.',
      sayRush: 'Two builders this week, and more members. You still choose what gets built next.',
      goal: 'Win: more members use your app than walk to Glint', build: 'One build takes {b} seconds, so start early. A text reaches every phone. The app needs a smartphone.', rushN: 'Rush cards: {n}', rushWhat: 'A Rush card finishes a build at once.', calls: 'Gerry will ring. Not every call is worth a build.',
      building: 'Building', nextUp: 'Next', idle: 'nothing yet', builtT: 'Built', nobody: '{f} (nobody needed it)', using: 'Using your app: {n}', gone: 'Gone to Glint: {n}', coming: 'Coming', waiting: 'Waiting', gerry: 'Gerry is ringing',
      fad: { logo: '“Build the spinning logo next!”', hoodie: '“Build the hoodie shop next!”', dark: '“Build dark mode next!”', gallery: '“Build the photo gallery next!”', chat: '“Build the chat room next!”' },
      real: '“{name} just rang me. Build this next: {f}.”',
      yes: 'OK, build it next', no: 'Not now, Gerry', rush: 'Use a Rush card',
      job: { ready: 'Read the rules. Then click Start.', play: 'Click what to build next. Watch who is coming.' },
      help: {
        ready: ['Click Start.', 'The first member arrives in a few seconds.'],
        fad: ['No member is waiting for this.', 'Click Not now, Gerry.'],
        real: ['A member needs this soon.', 'Click OK, build it next.'],
        pick: ['{name} needs this one.', 'Click the marked thing. A builder takes it when free.'],
        rush: ['A member is about to walk away.', 'Click Use a Rush card.'],
        full: ['The next job is already set.', 'Click Got it. Then watch the builder finish.'],
        calm: ['Nobody new is in sight yet.', 'Click Got it. Then watch who comes next.'], over: ['All the members have come and gone.', 'Click Got it. Your score is next.'], calmSeen: ['You have already chosen a build for everyone waiting.', 'Click Got it. Then watch who joins the queue.'],
        endw: ['More members use your app than went to Glint.', 'Click Next.'],
        endl: ['Members only wait a few seconds.', "Build what members need. Gerry's own ideas help nobody.", 'Click Play again. Or click Carry on.']
      },
      win: 'The members use your plan. You built what they needed, in time.', lose: 'Glint wins launch week. Build for whoever is coming next.', tie: 'A draw, so Glint wins. You needed one more member.'
    },

    out: {
      kick: 'Your results', job: 'Read your results. Then click See more to try.', help: ['These are your scores.', 'Click See more to try.'],
      lines: { grab: 'Grab three. Members helped: you {n}, Glint {c}', lots: 'The wishlist. Members helped: you {n}, Glint {c}', hold: 'Hold on!: rounds won {r} of {k}. Clashing pairs of notes you caught: {n} of {of}', pitch: 'The pitch. Members who joined: you {n}, Glint {c}', week: 'Launch week. Members won: you {n}, Glint {c}', rush: 'Rush cards won: {n}' },
      say: 'Nine more games are waiting. Win bronze, silver and gold discs in each.', btn: 'See more to try'
    },

    /* shared game words */
    g: {
      job: { ready: 'Read the rules. Then click Start.', end: 'Read your score. Then choose a button.', hold: 'Watch what happens.' },
      help: { endNext: 'Click {b} to go for the next disc.', endSilver: 'Next disc ({g}). {t}.', endGold: 'One left ({g}). {t}.', endAll: 'All three discs won ({g}).', endBack: 'Click Back to More to try.' },
      again: 'Play again', on: 'Carry on', score: 'Score: {s}', best: 'Best: {b}', pts: 'Points', plus: '+{s}', rushWon: 'You won a Rush card.', youN: 'You: {n}', glintN: 'Glint: {n}'
    },
    x: {
      job: 'Click any game. Can you win all {of} discs?', count: 'Discs won: {n} of {of}',
      help: ['Each game has a bronze, silver and gold disc.', 'Finish one go to win its bronze disc.', 'Its tile says how to win the next disc.'],
      helpNext: 'Click the marked game. It has a disc to win.', helpAll: 'You hold every disc. Click any game again.',
      back: 'Back to More to try', all: 'All three discs won', bronze: 'Bronze: finish one go',
      silver: { week: 'Silver: beat Glint', rush: 'Silver: beat Glint', door: 'Silver: win one client', drop: 'Silver: win one client', stack: 'Silver: win one client', face: 'Silver: win one client', luck: 'Silver: win one client', line: 'Silver: win one client', why: 'Silver: beat Glint' },
      gold: { week: 'Gold: {g} members', rush: 'Gold: {g} members', door: 'Gold: win all {g} clients', drop: 'Gold: win all {g} clients', stack: 'Gold: win all {g} clients', face: 'Gold: win all {g} clients', luck: 'Gold: win all {g} clients', line: 'Gold: win all {g} clients', why: 'Gold: {g} votes' },
      tiles: [
        { id: 'door', t: 'Hold the street', d: 'Stop people walking on to Glint.' }, { id: 'drop', t: 'Pop the wall', d: 'Aim. Pop. Bury Glint.' }, { id: 'stack', t: 'Stack it', d: 'Build high. Knock his tower down.' }, { id: 'face', t: 'Face off', d: 'Smash them past Glint. Guard your gate.' }, { id: 'luck', t: 'One more?', d: 'Push your luck. Two bugs crash it.' }, { id: 'line', t: 'The long line', d: 'Lead a crowd. Cut Glint off.' },
        { id: 'week', t: 'Launch week', d: 'A new week. A new queue.' }, { id: 'rush', t: 'Rush week', d: 'Two builders. Twice the rush.' },
        { id: 'why', t: 'Why?', d: 'Dig for the real need.' }
      ]
    },
    cl: {
      farm: { n: 'The farm shop', f: ['Fresh today', 'Shop hours', 'Egg order', 'Find us'], e: ['🥕', '🕐', '🥚', '📍'], w: [['What is fresh?', 'Any new veg?', 'What came in today?', 'Got any carrots yet?', 'Is the corn in?'], ['Are you open?', 'When do you shut?', 'Open on Sunday?', 'Am I too early?', 'Are you there at six?'], ['Can I book eggs?', 'Save me six eggs?', 'Any eggs left?', 'A dozen for Friday?', 'Keep me a box?'], ['Where are you?', 'Which road is it?', 'How do I get there?', 'I drove past it!', 'Left or right at the bridge?']] },
      library: { n: 'The library', f: ['Book search', 'Return dates', 'Quiet rooms', 'Story time'], e: ['🔎', '📅', '🤫', '🧸'], w: [['Got this book?', 'Is it on the shelf?', 'Any books on sharks?', 'Who wrote this one?', 'Is part two here?'], ['When is it due?', 'Is my book late?', 'Can I keep it longer?', 'Do I owe a fine?', 'How many days left?'], ['Where can I study?', 'Anywhere quiet?', 'Is a room free?', 'It is too loud here!', 'I need a desk!'], ['Anything for toddlers?', 'Any story mornings?', 'Who reads to kids?', 'My son loves tales!', 'Is the bear one today?']] },
      gym: { n: 'The gym', f: ['Class times', 'How busy', 'Pay monthly', 'Starter plan'], e: ['🧘', '👥', '💷', '🌱'], w: [['When is yoga?', 'What is on tonight?', 'Any morning classes?', 'Is spin on Monday?', 'Did boxing move?'], ['Is it packed now?', 'Will I get a bike?', 'When is it quiet?', 'Is there a queue?', 'I hate crowds!'], ['How much a month?', 'Can I spread the cost?', 'What does it cost?', 'When am I charged?', 'Is there a joining fee?'], ['I am new. Help!', 'Where do I start?', 'What do I do first?', 'I have never lifted!', 'Is this too hard for me?']] },
      taxi: { n: 'The taxi firm', f: ['Book a taxi', 'Price check', 'Driver map', 'Lost property'], e: ['🚕', '💷', '🗺️', '🧤'], w: [['Taxi for ten, please?', 'Can I get a lift?', 'Pick me up at six?', 'I need a ride home!', 'Seats for five of us?'], ['How much to town?', 'What will it cost?', 'Is it dear at night?', 'Will ten pounds do?', 'Do you charge for bags?'], ['Where is my driver?', 'How far away is he?', 'Is she nearly here?', 'Is he lost?', 'I see no car!'], ['I left my bag!', 'Did you find a glove?', 'My keys are gone!', 'Seen a red scarf?', 'My phone is on the seat!']] },
      hosp: { n: 'The hospital', f: ['Ward finder', 'Visit times', 'Car parking', 'Wait time'], e: ['🧭', '🕐', '🅿️', '⏳'], w: [['Where is ward six?', 'Which floor is she on?', 'I am lost!', 'Which lift do I take?', 'Is this the X-ray door?'], ['Can I visit now?', 'When can I see Gran?', 'Is it too late to visit?', 'Can kids come in?', 'How long can I stay?'], ['Where do I park?', 'Any spaces left?', 'Is parking free?', 'Where do I leave the car?', 'The car park is full!'], ['How long is the wait?', 'Am I next?', 'How many before me?', 'Why is it so slow?', 'Have I time for tea?']] },
      vet: { n: 'The vet', f: ['Book a visit', 'Pet records', 'Jab alerts', 'Out of hours'], e: ['📅', '🐾', '💉', '🌙'] },
      pizza: { n: 'The pizza place', f: ['Build a pizza', 'Order tracker', 'Split the bill', 'Deal finder'], e: ['🍕', '⏱️', '💷', '🏷️'] },
      arcade: { n: 'The arcade', f: ['High scores', 'Top up card', 'Prize list', 'Party booking'], e: ['🏆', '💳', '🧸', '🎈'] },
      stable: { n: 'The riding school', f: ['Ride booking', 'Pony profiles', 'Kit list', 'Mud report'], e: ['🐴', '📖', '🎒', '🌧️'] },
      band: { n: 'The school band', f: ['Practice times', 'Song list', 'Gig map', 'Lift share'], e: ['🥁', '🎵', '📍', '🚗'] },
      comic: { n: 'The comic fair', f: ['Artist map', 'Swap board', 'Costume show', 'Stall list'], e: ['✏️', '🔄', '🦸', '🏪'] },
      craft: { n: 'The craft fair', f: ['Class booking', 'Stall list', 'Free samples', 'Tea room'], e: ['🧶', '🏪', '🎁', '🫖'] },
      game: { n: 'The games night', f: ['Table finder', 'Rule help', 'Team maker', 'Snack order'], e: ['🎲', '📜', '👥', '🍕'] },
      food: { n: 'The food market', f: ['Stall map', 'Allergy list', 'Seat finder', 'Pay by phone'], e: ['🌮', '🥜', '🪑', '📱'] },
      gala: { n: 'The fun run', f: ['Start times', 'Water stops', 'Photo finder', 'Route map'], e: ['🏁', '🚰', '📸', '🗺️'] },
      pool: { n: 'The swimming pool', f: ['Opening times', 'Lane finder', 'Lesson booking', 'Water heat'], e: ['🕐', '🏊', '🎓', '🌡️'], w: [['Is it open?', 'When do you shut?', 'Open on Sunday?', 'Am I too early?'], ['A free lane?', 'Where can I swim fast?', 'Which lane is slow?', 'Is lane two mine?'], ['Can I learn?', 'Who teaches kids?', 'I can only float!', 'Help me dive?'], ['Is it cold?', 'Is the water warm?', 'Will I freeze?', 'Brrr! How cold?']] },
      cinema: { n: 'The cinema', f: ['Film list', 'Seat map', 'Phone ticket', 'Snack order'], e: ['🎬', '💺', '🎟️', '🍿'], w: [['What is on?', 'Any scary films?', 'Is the dog film on?', 'What is new?'], ['Where do I sit?', 'Two at the back?', 'Can we sit together?', 'Is row F free?'], ['Skip the queue?', 'I lost my ticket!', 'Do I print it?', 'Scan my phone?'], ['Any popcorn?', 'I am hungry!', 'Large cola, please?', 'Got any nachos?']] },
      bus: { n: 'The bus company', f: ['Live map', 'Fare list', 'Stop finder', 'Ramp buses'], e: ['📍', '💷', '🚏', '♿'], w: [['Where is my bus?', 'Is it late?', 'Did I miss it?', 'Is it close?'], ['How much is it?', 'Is a day pass cheaper?', 'Do kids pay?', 'Is two pounds enough?'], ['Which stop?', 'Where do I get off?', 'Where do I wait?', 'Is this the stop?'], ['Room for a wheelchair?', 'Can my pram get on?', 'I cannot do steps!', 'Is there a ramp?']] },
      rescue: { n: 'The dog rescue', f: ['Dog finder', 'Lost dog alert', 'Walk booking', 'Donate button'], e: ['🐶', '📢', '🦮', '💝'], w: [['Any small dogs?', 'Any good with cats?', 'I want a puppy!', 'Who needs a home?'], ['I lost my dog!', 'Rex ran off!', 'Seen a brown dog?', 'She slipped her lead!'], ['Can I walk one?', 'Free on Saturday!', 'I want to walk Max!', 'Who needs exercise?'], ['Can I give money?', 'How can I help pay?', 'Take my ten pounds!', 'Who pays for food?']] },
      fest: { n: 'The music festival', f: ['Stage times', 'Tent pin', 'Water taps', 'Rain alert'], e: ['🎸', '⛺', '🚰', '☔'], w: [['Who is on now?', 'When is the headliner?', 'Did I miss them?', 'Which band is next?'], ['Where is my tent?', 'They all look the same!', 'I cannot find my bed!', 'Where did we camp?'], ['I need a drink!', 'Where do I fill this?', 'I am so thirsty!', 'Any free water?'], ['Will it rain?', 'Do I need wellies?', 'Is a storm coming?', 'Is my coat needed?']] },
      camp: { n: 'The campsite', f: ['Pitch finder', 'Shower times', 'Fire rules', 'Shop hours'], e: ['⛺', '🚿', '🔥', '🛒'], w: [['Where do I camp?', 'Which spot is mine?', 'Any space left?', 'Can I be by the river?', 'Is spot nine free?'], ['When can I wash?', 'Is the water hot?', 'Are the showers free?', 'I am covered in mud!', 'Is there a queue to wash?']] },
      bowl: { n: 'The bowling alley', f: ['Lane booking', 'Shoe sizes', 'Score board', 'Snack order'], e: ['🎳', '👟', '🏆', '🍟'], w: [['Is a lane free?', 'Book us for six?', 'How long to wait?', 'Can we play at four?', 'Room for ten of us?'], ['Got a size four?', 'My feet are huge!', 'These are too tight!', 'Do kids fit these?', 'Mine keep slipping!'], ['Who is winning?', 'Did I beat Dad?', 'How many points?', 'Was that a strike?', 'Am I last again?']] },
      ferry: { n: 'The ferry', f: ['Sailing times', 'Sea report', 'Car deck', 'Snack order'], e: ['🕐', '🌊', '🚗', '🍟'], w: [['When do we sail?', 'Did I miss it?', 'When is the last one?', 'Is the noon one gone?', 'Are we late leaving?'], ['Is it rough today?', 'Will I be sick?', 'How big are the waves?', 'Is it windy out there?', 'Will it be calm?']] },
      salon: { n: 'The hair salon', f: ['Book a cut', 'Style photos', 'Price list', 'Wait time'], e: ['✂️', '📸', '💷', '⏳'], w: [['Trim on Friday?', 'Can you fit me in?', 'Is Saturday full?', 'Can I come at noon?', 'Got a slot today?'], ['What would suit me?', 'Show me some looks?', 'Would a fringe work?', 'Would I suit red?', 'I want a new look!'], ['Is it dear?', 'How much for a cut?', 'Do kids pay less?', 'What does colour cost?', 'Is ten pounds enough?']] },
      stad: { n: 'The stadium', f: ['Seat finder', 'Food queues', 'Match clock', 'Lost child help'], e: ['💺', '🌭', '⏱️', '🧒'], w: [['Where do I sit?', 'Which block am I in?', 'Someone is in my seat!', 'Which row is mine?', 'Is this gate nine?'], ['Where is the short queue?', 'I am starving!', 'Any chips left?', 'Is there a pie stand?', 'Which stall is quickest?'], ['When is kick-off?', 'How long is left?', 'Is it half-time yet?', 'Did it start?', 'Is it extra time?']] },
      zoo: { n: 'The zoo', f: ['Feeding times', 'Zoo map', 'Quiet route', 'Snack order'], e: ['🐧', '🗺️', '🤫', '🍦'] },
      ice: { n: 'The ice rink', f: ['Skate hire', 'Crowd count', 'Lesson booking', 'Disco nights'], e: ['⛸️', '👥', '🎓', '🪩'] },
      museum: { n: 'The museum', f: ['New shows', 'Audio guide', 'Price list', 'Large text'], e: ['🦖', '🎧', '💷', '🔍'] },
      chip: { n: 'The chip shop', f: ['Order tracker', 'Allergy list', 'Delivery map', 'Order again'], e: ['⏱️', '🥜', '🛵', '🔁'] },
      park: { n: 'The theme park', f: ['Queue times', 'Height check', 'Family finder', 'Ride alerts'], e: ['⏳', '📏', '👪', '🔔'] },
      market: { n: 'The night market', f: ['Stall map', 'Lost child help', 'Rain plan', 'Last bus times'], e: ['🗺️', '🧒', '☔', '🚌'], w: [['Where is the candle stall?', 'Who sells toys?', 'Is there a book stall?', 'Which way to the hats?'], ['I lost my little boy!', 'Have you seen my son?', 'She is only four!', 'My girl wandered off!'], ['What if it pours?', 'Is it on if it rains?', 'Any cover here?', 'Do I bring a brolly?'], ['How do I get home?', 'When is the last bus?', 'Is there a bus at ten?', 'Did I miss my ride?']] },
      post: { n: 'The post office', f: ['Parcel tracker', 'Stamp prices', 'Queue ticket', 'Holiday hold'], e: ['📦', '💷', '🎫', '🏖️'], w: [['Where is my parcel?', 'Did my box arrive?', 'Has it been sent?', 'It never came!', 'Who signed for it?'], ['How much is a stamp?', 'What does this cost to post?', 'Is first class dear?', 'Cheapest way to send it?', 'Is it more for abroad?'], ['Am I next?', 'Is there a queue?', 'How many before me?', 'Can I sit and wait?', 'I was here first!'], ['We are away all week!', 'Keep my post till Monday?', 'Can you stop my letters?', 'No one will be home!', 'We fly out on Friday!']] },
      air: { n: 'The airport', f: ['Gate finder', 'Bag tracker', 'Delay alerts', 'Pet travel'], e: ['🛫', '🧳', '⏰', '🐕'] },
      surf: { n: 'The surf school', f: ['Wave report', 'Board hire', 'Lesson booking'], e: ['🌊', '🏄', '🎓'], w: [['Is it big today?', 'Is the sea calm?', 'Is it flat out there?', 'When do the waves come?', 'Is the tide in?'], ['I have no board!', 'Can I borrow one?', 'Got a longer board?', 'Mine snapped!', 'Do you rent them?'], ['I am a beginner!', 'Who can teach me?', 'I keep falling off!', 'Can I learn on Sunday?', 'Is there a class at ten?']] },
      cat: { n: 'The cat café', f: ['Cat profiles', 'Table booking', 'Cake menu', 'Nap times'], e: ['🐈', '🪑', '🍰', '😴'] },
      ski: { n: 'The ski slope', f: ['Snow report', 'Lift queues', 'Boot hire', 'Hot drinks'], e: ['❄️', '🚡', '🥾', '☕'] }
    },
    lv: { kick: 'Client {i} of {of}: {c}', next: 'Next client', beat: 'Clients won: {n} of {of}', retry: 'Try again', junk: ['Glitter button', 'Dancing cat', 'Louder adverts', 'Boss selfie', 'Burp sounds', 'Gold buttons', 'Quiz to log in', 'Spinning logo', 'Upside-down mode', 'Pop-up parade'], rec: 'Your record: {n}', left: 'Mistakes left: {n}', aim: 'Target: {n}' },
    door: {
      say: 'People walk along lanes to Glint. Read what each one wants. Put that part in their lane.',
      tw: ['Each part costs {n} coins. A new user pays one back.', "New: Glint's cats stamp on your parts. Click a cat three times.", 'New: some people need two parts in their lane.', 'New: Glint sticks posters over your parts. Click to rip them off.', 'New: longer crowds, cats, posters and two needs.', 'New: people swap lanes, and it never slows down.'],
      goal: 'Lose {n} people and Glint wins', goalE: 'Win {n} users before you lose {m}.', sup: 'Put the same part on one square twice. It then covers the whole lane.', run: 'Three right parts in a row: free parts for {n} seconds.', runN: 'Right in a row: {p}', freeN: 'FREE PARTS: {n}', coins: 'Coins: {n}', in: 'Your users: {n}', left: 'Still to come: {n}', lost: 'Gone to Glint', crowd: 'Crowd coming: {w}', end: 'Glint', poster: 'GLINT', shoo: 'Shoo! ×{n}', march: 'Send a march', marchR: 'When Send a march lights up, click it. Your users clear a whole lane.',
      fb: { 'super': 'Super part! It covers the whole lane.', free: 'Three in a row! Parts are free. Build, build, build!', worn: 'A part wore out. Build another.', stomp: 'A cat stamped on your part!', cat: 'Cat gone! You get a coin.', march: 'Your users march on Glint!', marched: 'They brought one back!', crowd: 'You won the crowd! Three more coins.', hop: 'Watch out! That one changed lane.' }, and: '{a} And: {b}',
      job: { play: 'Pick a part below. Then click a square in the street.' },
      help: { ready: ['Click Start.', 'People will walk in. Read what they want.'], pick: ['Read what the nearest person wants.', 'Click the marked part.'], put: ['You are holding a part.', 'Click the marked square in front of them.'], sup: ['This lane needs more of this part.', 'Click the marked part, then the same square.', 'Two on one square cover the whole lane.'], poor: ['You have too few coins for a part.', 'Click Got it. Each new user pays a coin.'], wait: ['Nobody needs a new part yet.', 'Click Got it. New people walk in soon.'], poster: ['Glint covered one of your parts.', 'Click the marked poster to rip it off.'], cat: ["That is Glint's cat. It stamps on parts.", 'Click the marked cat until it runs off.'], march: ['Your march is ready. It clears a whole lane.', 'Click Send a march.'] },
      win: 'The street is yours. {n} people use your app.', lose: 'Too many walked on to Glint.'
    },
    drop: {
      say: 'Your wall is made of parts. A note from a user waits at the bottom. Fire it at the part that helps.',
      tw: ['Get three of one part side by side and they pop.', 'New note: a black phone card. It clears every part it lands beside.', 'New: four parts in the wall, not three.', 'New: Glint throws in silly ideas. Cut them off or phone them.', 'New: twice as many silly ideas in your wall.', 'New: you slide as you aim, and the wall never stops.'],
      goal: "Win: make Glint's wall drop past the red line before yours does", goalE: 'Pop {n} parts before your wall hits the red line.', miss: 'Too many misses and a new row drops.', cut: 'Cut parts loose and they land on Glint.', chT: 'Three fast pops blow off your bottom row.', shots: 'Misses left: {n}', three: 'Aim with the mouse. Click to fire.', phone: 'CALL THEM ALL', aim: 'Fire here', next: 'Next: {t}', hisWall: "Glint's wall", me: 'Popped: {n}', co: "Glint's rows left: {n}", chain: 'Pops in a row: {n}',
      fb: { pop: '{t}! Quick, pop again!', fall: 'Cut loose! They land on Glint.', blast: 'BOOM! Your bottom row is gone.', bomb: 'One call sorted them all!', row: 'A new row! Pop it before it grows.', none: 'It turned into {t}. Get three side by side.' },
      job: { play: 'Read the note at the bottom. Click the part that helps.' },
      help: { ready: ['Click Start. Read the note at the bottom.', 'Which part would help? Fire it at that part.', 'Three of one part side by side pop.'], hit: ['Read your note. The ring touches the part it needs.', 'Click the ring to fire there.'], near: ['Your note cannot pop three yet.', 'Click the ring to start a new group.'], phone: ['You hold the black card. It calls them all.', 'Click the ring. It clears every part around it.'] },
      win: 'You buried Glint, one need at a time.', lose: 'Your wall came down past the red line.'
    },
    stack: {
      say: 'Build a tower of parts people need. A crane swings each one. Click Drop it when it is over your tower.',
      tw: ['Hang over the edge and that bit snaps off.', 'New: the ice makes every part slide when it lands.', 'New: the lights go out. Remember where your tower is.', 'New: a gull steals parts that hit it.', 'New: the wind blows, so your tower sways.', 'New: the crane jerks, and three mistakes end it.'],
      goal: 'First to {n} floors wins', bank: 'Land a part exactly on top and you win a shot at Glint. Miss the tower and you lose all your shots.', back: 'Glint shoots too. Click FIRE first and you stop him.', fire: 'FIRE! {n} off Glint', load: 'No shots yet', dead: 'Right on top!', aims: 'GLINT AIMS!', goalE: 'Build higher than Glint. He has {n} floors.', silly: 'Read the part. Silly idea? Click Throw at Glint.', meE: 'You: {n} floors', coE: 'Glint: {n} floors', me: 'You: {n} of {of}', co: 'Glint: {n} of {of}', mine: 'YOUR APP', his: 'GLINT', dark: 'Lights out!', drop: 'Drop it', thr: 'Throw at Glint',
      fb: { near: 'Right on top! Shot loaded.', fire: 'Boom! Down come his floors.', stop: 'You stopped his shot!', shot: 'Glint shot your tower! Two floors gone.', on: 'It holds.', miss: 'Missed! Your shots are gone.', topple: 'Your tower toppled!', silly: 'Nobody needs that. A floor fell off.', gull: 'The gull took it!', hit: 'Direct hit! He loses a floor.', gift: 'People needed that! You gave him a floor.', slow: 'Too slow! The crane took it away.' },
      job: { play: 'Good part? Click Drop it. Silly idea? Click Throw at Glint.', fire: 'Glint aims at you! Fire before he does.' },
      help: { ready: ['Click Start.', 'Read each part. Would anyone need it?'], good: ['People need this part.', 'Click Got it. Wait until it is over your tower.', 'Click Drop it.'], fire: ['Glint is about to shoot your tower.', 'Click the marked FIRE button to stop him.'], bad: ['Nobody needs this one. It would wreck your tower.', 'Click Throw at Glint.'] },
      win: 'Your tower is taller, and people need every floor.', lose: "Your tower is not higher than Glint's."
    },
    face: {
      say: 'Bat each person through the door they need. Glint bats them back. Guard your own gate.',
      tw: ['Move the mouse to move your bat. The left half is yours.', 'Three doors now. Read what the person says.', 'New: the doors slide up and down.', 'New: two people at once.', 'New: moving doors and two people.', 'New: Glint talks people into wanting something else.'],
      goal: 'First to {n} goals wins', goalE: 'Score {n} before Glint scores {m}.', wrongR: 'Wrong door? Glint gets the goal.', streak: 'Two in a row gives you a giant bat.', smash: 'Click as you hit to smash it.', me: 'You: {n}', co: 'Glint: {n}', gate: 'YOUR GATE', plus: 'GOAL!',
      fb: { 'in': 'In! That is what they needed.', out: 'Through your gate. Glint scores.', wrong: 'Wrong door! Glint gets that one.', big: 'Two in a row! Giant bat!' },
      job: { play: 'Read what they need. Bat them into that door.' },
      help: { ready: ['Click Start.', 'You will be the teal bat on the left.'], play: ['Read the yellow label. Find the door that helps.', 'Click Got it. Move your mouse to push them there.', 'Glint aims at your gate. Stay near it.'] },
      win: 'They went where they needed to go.', lose: 'Glint wins this one. Score more goals next time.'
    },
    luck: {
      say: 'Turn over cards and score their points. Two bugs in one turn crash the app. When do you stop?',
      tw: ['Launch to keep your points. Crash and the turn scores nothing.', 'New card: a big idea doubles the turn. Dare Glint when he stops.', 'New card: a fix takes one bug away.', 'New card: Poach takes three points from the other app.', 'New: more bugs, and Glint pushes further.', 'New card: Swap. It swaps your score with his.'],
      goal: 'First to {n} points wins', askT: 'Ask a user to see the next card first.', me: 'You {n}', co: 'Glint {n}', pot: 'This turn: {n}', to: 'First to {n}', bugs: 'Bugs', flip: 'Turn a card', bank: 'Launch it', ask: 'Ask a user ({n} left)', next: 'Next card:', pts: '+{n}', bug: 'Bug', bugE: '🐛', dbl: 'Double it', dblE: '💡', fix: 'Bug fix', fixE: '🔧', steal: 'Poach', stealE: '🧲', swap: 'Swap', swapE: '🔀', dare: 'Dare him! ({n} left)', dareQ: 'Glint wants to stop…', dared: 'He takes your dare!', call: 'Call a bug!', callT: 'On his turn, is a bug next? Call it and take his points. Wrong, and he gets two of yours.', calling: 'You called a bug…', wrongCall: 'No bug! Two of your points go to him.', hisTurn: "Glint's turn", myTurn: 'Your turn',
      rv: { crash: 'CRASH! Two bugs. {n} points gone.', bank: 'Launched! {n} points safe.', hcrash: 'Glint CRASHED! He never asks a user.', hbank: 'Glint launched. {n} points for him.', dcrash: 'He took your dare and CRASHED! {n} points for you.', called: 'You called it! His {n} points are yours.' },
      job: { play: 'Click Turn a card, or Launch it to keep your points.', dare: 'Dare Glint to turn again. A crash gives you his points.', his: 'Watch his cards. Is a bug next? Click Call a bug!', hisd: 'Watch Glint push his luck.', rv: 'See what happened. The next turn starts by itself.' },
      help: { ready: ['Click Start.', 'You go first.'], flip: ['No bug yet, or not enough points to stop.', 'Click Turn a card.'], ask: ['You have one bug. Another one crashes the app.', 'Click Ask a user to see the next card.'], bank: ['Your points are at risk.', 'Click Launch it to keep them.'], safe: ['The next card is safe. You can see it.', 'Click Turn a card.'], his: ['Glint turns over his own cards.', 'Click Got it. Let his points grow before you call.'], hisd: ['You made your call for this turn.', 'Click Got it. Two bugs and he scores nothing.'], call: ['He has enough points to be worth taking.', 'Click Call a bug! before his next card.', 'Right? You take his points. Wrong? You lose two points.'], dare: ['If he turns over two bugs, you take his points.', 'If not, he keeps going with more.', 'Click Dare him!'], rv: ['The turn is over.', 'Click Got it. The next turn starts by itself.'] },
      win: 'You knew when to stop.', lose: 'Glint got there first.'
    },
    line: {
      say: 'Lead a line of users round the hall. Pick up people who need the card you hold.',
      tw: ['Use the arrow keys, or click the arrows.', 'New: grab the snowflake to freeze Glint.', 'New: stalls. Hit one and half your line runs off.', 'New: a runaway trolley cuts lines in two. Four needs now.', 'New: a faster hall, with a snowflake too.', 'New: your card changes after every person.'],
      goal: 'Win: the longer line after {n} seconds', cut: 'Hit his line: you lose half of yours. It works on him too!', card: 'Your card', me: 'You {n}', co: 'Glint {n}', keys: 'Arrow keys work too', up: 'Up', down: 'Down', left: 'Left', right: 'Right',
      fb: { join: 'Joined your line!', swap: 'New card! Look who needs it.', wrong: 'Wrong need. Two people left.', crash: 'Crash! Half your line ran off.', gcrash: 'Glint crashed! Grab his people.', star: 'Glint is frozen! Go!', van: 'The trolley split your line!', gvan: 'The trolley hit Glint!' },
      job: { play: 'Steer to people who show the same picture as your card.' },
      help: { ready: ['Click Start.', 'You will be the teal line. Glint is pink.'], play: ['Look at your card. Find that picture in the hall.', 'Click the marked arrow to go that way.'], keep: ['Steer to the person in the ring.', 'Click Got it. Go straight on for now.', 'Turn when you are level.'], near: ['The person in the ring is straight ahead.', 'Click Got it and keep going.', 'Then read your card again.'] },
      win: 'Your line is longer. They all got what they need.', lose: "Your line is not longer than Glint's."
    },
    why: {
      kick: 'Why?',
      say: 'A member asks for something odd. Click Why? to dig for the real need. Then pitch.',
      rule: 'Dig down to the real need for the most votes. Glint takes votes every round too.', clk: 'Pitch before the bar at the top runs out.', walk: 'Ask Why? once too often and they walk off.', txt: 'No smartphone? Pitch a text.', goal: 'Win: more votes than Glint over {n} rounds',
      round: 'Round {i} of {of}', ask: 'Why?', app: 'Pitch an app', text: 'Pitch a text', nextRound: 'Next member', see: 'See who won', votes: 'Votes: {n}', glint: "Glint's votes: {n}",
      walked: '“I just told you!” They walk off.', soon: 'You pitched before you found the real need.', chan: 'That member has no smartphone and cannot open an app.', chanTxt: 'A text was not what that member needed.', full: 'You found the real need. Full votes.', slow: 'Too slow. The member went home.',
      job: { ready: 'Read the rules. Then click Start.', play: 'Click Why? to dig. Or pitch an app or a text.', rend: 'Read what happened. Then click Next member.', rendLast: 'Read what happened. Then click See who won.' },
      help: {
        ready: ['Click Start.', 'The first member will ask for something.'],
        dig: ['This is a want. The real need is hidden.', 'Click Why? until they tell you the real problem.', 'Then stop. One Why? too many and they walk off.'],
        app: ['This is the real need.', 'Click Pitch an app.'],
        text: ['This is the real need. They have no smartphone.', 'Click Pitch a text.'],
        rend: ['The deeper you dig, the more votes.', 'Dig once too often and they walk off.', 'Click {b}.']
      },
      win: 'You dug out the real needs. More votes than Glint.', lose: 'You did not get more votes than Glint. Dig until the need is plain.',
      lad: [
        ['I want a big countdown clock on the first screen.', 'It would show how long it is until chess.', 'I keep turning up on the wrong night.', 'Nobody tells me when the night changes. I have no smartphone.'],
        ['I want confetti on the screen when we win.', 'Then everybody would know we won.', 'Nobody can see where we are in the league.'],
        ['I want a map of every chess club in the county.', 'I could find the away matches with it.', 'I got the bus to an away match and it was off.', 'Nobody told me it was off. I have no smartphone.'],
        ['I want my name in gold on the members screen.', 'Gold would show I am paid up.', 'I never know if I have paid my subs.'],
        ['I want club night at the top of the first screen.', 'I only ever open it to check which night we play.'],
        ["I want the chair's phone number on the app.", 'I would ring him about the away match.', 'I cannot see if the match is on. I have no smartphone.'],
        ['I want a chat room.', 'I could ask the treasurer things in it.', 'I ask him the same thing every month.', 'I never know if I owe subs.'],
        ['I want the league table on a screen of its own.', 'I check where we are after every match.'],
        ['I want the website printed and posted to me.', 'A printed page would show which night to come.', 'I miss it when the night changes. I have no smartphone.'],
        ['I want photos of the bus on the app.', 'A photo would show the bus is going.', 'I waited an hour for a bus that never came.', 'Nobody told me the away match was off.']
      ]
    },
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to the games you played.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'Gerry says, “We want a flashy modern app.” What is that?', options: ['A want.', 'A need.', 'A user story.', "A clash in the client's notes."], explain: 'A want is what the client asks for. A need is what users must have.' },
        { stem: 'Which is a complete user story a builder could build from?', options: ['As a member, I want match news, so that I never travel for nothing.', 'As a builder, I want match news, so that the app looks modern.', 'The app must send match news to every single member, every single week.', 'As a member, I want match news, a hoodie shop and a logo.'], explain: 'A user story names a user, a want and a reason.' },
        { stem: 'Gerry writes, “The car park is a disgrace.” What do you do with it?', options: ['Set it aside. It is only chat.', 'Write a user story about the car park.', 'Ask the builder to fix the car park.', 'Put a car park page on the app first.'], explain: "Some of a client's notes have nothing to do with the job." },
        { stem: "Two of the client's notes cannot both be true. What do you do?", options: ['Ask the client which one is right.', 'Build both and hope that it all works.', 'Pick the one you like best.', 'Bin both notes and carry on.'], explain: 'Only the client can settle a clash. Guessing builds the wrong thing.' },
        { stem: 'Nearly half the members have no smartphone. What does that mean for the app?', options: ['Send their news another way, such as a text.', 'Nothing changes. Everyone will buy a smartphone soon enough.', 'Build it for smartphones only, as Gerry said.', 'Leave those members out of the user stories.'], explain: 'Four of the ten members cannot open an app. A text reaches them.' }
      ],
      toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can tell needs from wants.', 'I can write a user story in the right format.', 'I can spot information that is not actually useful.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    }
  };
})(typeof window !== 'undefined' ? window : module.exports);
