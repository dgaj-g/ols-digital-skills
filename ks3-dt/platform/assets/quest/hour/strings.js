/* J2 Lesson 9, Query Quest: every word a pupil reads. Judgements live in engine.js. */
(function (g) {
  g.STRINGS = {
    title: 'Query Quest',
    helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips: ['Start', 'Megaphone', 'Stay dry', 'Fill the tent', 'Light the lantern', 'More to try', 'End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result',
    helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    clickB: 'Click {b}.', tagChoose: 'Choose one', tagPress: 'Click this', tagLook: 'Look here',
    next: 'Next', start: 'Start',
    /* outside facts: none. The festival field is made up (SOURCES.md S2). */

    /* the field: names for every code the rules use */
    f: { age: 'Age', day: 'Day', act: 'Act', camp: 'Camping' },
    v: { fri: 'Friday', sat: 'Saturday', sun: 'Sunday', ivy: 'Ivy Rain', larks: 'The Larks', moss: 'DJ Moss', yes: 'Yes', no: 'No' },
    tk: { fri: 'Fri', sat: 'Sat', sun: 'Sun', ivy: 'IR', larks: 'TL', moss: 'DJ', no: 'Ticket {no}', camp: 'Camping', home: 'Not camping' },
    key: 'On each ticket: day, triangle if camping, age, act.', key2: 'IR is Ivy Rain. TL is The Larks. DJ is DJ Moss.',
    ask: 'Who lights the lantern tonight?', cards: 'Shush cards',

    /* the query builder, shared by every game that builds */
    b: { not: 'NOT', and: 'AND', or: 'OR', eq: '= is', gt: '> more than', lt: '< less than', btw: 'BETWEEN', to: 'and', plusAnd: '+ AND', plusOr: '+ OR', run: 'Run', undo: 'Undo', clear: 'Clear', empty: 'Your query goes here',
      pick: { field: 'Start a part:', op: 'Choose a sign:', v: 'Choose a value:', v2: 'Choose the top age:', done: 'Run it, or add a part:', fire: 'Fire it, or add a part:' } },
    bh: { f: 'Aoife wants tickets with {v} on them.', fNot: 'Aoife does not want tickets with {v} on them.', fAge: 'The order gives an age.', fCamp: 'The order is about camping.', fOwn: 'Add a part about {f}.', eq: 'One exact age uses the = sign.', gt: 'Older than uses the > sign.', lt: 'Younger than uses the < sign.', btw: 'From one age to another uses BETWEEN.', v: 'The order says {v}.', vCamp: 'Yes means camping. No means not camping.', vOwn: 'This part needs {v}.', v2: 'BETWEEN needs its top age too.', and: 'Both parts must be true. That is AND.', or: 'Either part will do. That is OR.', not: 'NOT leaves a group out. It goes first.', run: 'The tickets your query picks light up yellow.', undo: 'Your query has a wrong part. Undo back to it.' },

    /* words shared by the games */
    g: { job: { ready: 'Read the rules. Then click Start.', end: 'Read your score. Then choose a button.', hold: 'Watch what happens.' },
      help: { endNext: 'Click Play again to win the next disc.', endSilver: '{g}: silver needs a win.', endGold: '{g}: gold needs {n} points.', endTent: '{g}: gold needs a win with {n} inside.', endGoes: '{g}: win in {n} goes or fewer for gold.', endAll: 'You have every disc and star for {g}.', endStar: 'Click Play again to try for star {k}.', star: 'Win to get star {k}. You have less time now.', starTurn: 'Win to get star {k}, with {s} seconds a turn.', endStar2: 'To get it, win {g} with less time.', endTurn: 'To get it, win with {s} seconds a turn.', endBack: 'Click Back to More to try.' },
      again: 'Play again', on: 'Carry on', score: 'Score: {s}', best: 'Best: {b}', card: 'Shush card won!', prize: 'Prize: a Shush card. It makes Cormac miss a go.', lives: 'Lives', pts: 'Points', plus: '+{s}' },

    hook: {
      kick: 'Beat Cormac by hand',
      job: { ready: 'Click Start. Then click every {day} ticket.', play: 'Click every {day} ticket you can find.', res: 'How many {day} tickets are there? Click your guess.', run: 'Read this. Then click Next.' },
      help: { ready: ['Click Start.', 'Then click each ticket that says {d}.'], play: ['{day} tickets say {d} at the top.', 'Click each one. Be quick.'], miss: ['That ticket was not a {day} one.', '{day} tickets say {d} at the top.'], res: ['Guess how many {day} tickets there are.', 'You found {n}. There are at least that many.', 'Click a number. That runs the query.'], run: ['The query lit every {day} ticket at once.', 'Click Next.'] },
      say: 'Lumen is a music festival. You are helping Aoife with the tickets. Cormac is your rival.', say2: 'Aoife needs every {day} ticket. Find more than Cormac in {s} seconds.',
      you: 'You: {n}', co: 'Cormac: {n}', left: '{s} seconds', left1: '{s} second',
      won: 'You found {n}. Cormac found {c}. You win!', lost: 'You found {n}. Cormac found {c}. He wins.', draw: 'You found {n}. So did Cormac.',
      miss: 'Aoife has a faster way: a query.', bestBy: 'Best by hand: {b}',
      guessBtn: '{n} tickets', again: 'Race again',
      ran: 'All {all}, in one click.', called: 'You called it!', off: 'You guessed {g}.', idea: 'You just asked a question. That question is called a query.'
    },
    about: { kick: 'What today is about', big: 'A query asks a database a question.', say: 'A database is a big list a computer can search. Yours holds these {n} tickets.', say2: 'Ivy Rain is the singer tonight. One ticket holder will light the big lantern with her. Your queries will find out who.', job: 'Read this. Then click Grab the megaphone.', help: ['Read what today is about.', 'Click Grab the megaphone.'], btn: 'Grab the megaphone' },

    /* the four races that build a query against the clock */
    race: {
      order: 'Order {i} of {n}', co: 'Cormac: {c} of {m}', won: 'Won: {w}',
      fb: { none: 'No tickets lit. Your query is too strict.', many: '{x} too many. Your query is too loose.', few: '{m} missing. Your query is too strict.', mix: '{x} wrong tickets lit. Tickets still missing: {m}.', star: '{x} wrong tickets lit. Your starred ticket is not lit.', starNone: 'No tickets lit. Your starred ticket is not lit.' },
      lit: { one: 'Yes! {n} tickets.', and: 'Yes! AND narrows: {a} down to {n}.', or: 'Yes! OR widens: {a} up to {n}.', not: 'Yes! NOT flips it: {a} becomes {n}.', btw: 'Yes! BETWEEN counts both ends: {n} tickets.' },
      time: 'Time! This query does it.', beaten: 'Cormac got there first. This query does it.',
      orders: { day: 'Every {day} ticket!', act: 'Everyone here for {act}!', camp: 'Everyone who is camping!', older: 'Everyone older than {v}!', younger: 'Everyone younger than {v}!', dayCamp: '{day} tickets who are camping!', actDay: '{act} fans with a {day} ticket!', actOlder: '{act} fans older than {v}!', between: 'Everyone aged {v} to {v2}. Both ends count!', dayBetween: '{day} tickets aged {v} to {v2}!', dayOr: '{day} or {day2} tickets!', actOr: '{act} or {act2} fans!', notAct: 'Everyone except {act} fans!', notDayCamp: 'Campers who do not have a {day} ticket!' }
    },
    mega: {
      kick: 'Megaphone', say: 'Aoife shouts an order. Build its query before Cormac finds the tickets.', goal: 'Get {win} of {n} orders to win',
      job: { play: 'Build the query for the order. Then click Run.', lost: 'Time is up. See the query that works.', kz: 'One word is lost. Find the word that lights {n}.' },
      lostWord: 'KZZT', need: 'Aoife needs: {n} tickets', pen: 'Run a wrong query and Cormac gets {n} extra seconds.',
      help: { ready: ['Click Start.', 'Aoife shouts who she wants.', 'Your query picks them. They light up yellow.'], lit: ['Read the line under your query.', 'It says what your query did.'], lost: ['Read the query on the sign.', 'It lights exactly who Aoife wanted.'], kz: ['Then click Run. That word lights {n} tickets.'], kzOther: 'The KZZT word is lost. Your query must light {n}.',
        won: ['Click Next to play Stay dry.', 'Or click Play again for a higher score.'], lostEnd: ['Click Play again to win the megaphone.', 'Or click Carry on to play Stay dry.'] },
      big: 'You won {w} of {n} orders.', wonSay: 'The megaphone is yours. So is a Shush card.', lostSay: 'Cormac keeps the megaphone. Win {win} orders to take it.'
    },
    crack: {
      kick: 'Crack his query', say: 'Cormac ran a secret query. Build one that lights the very same tickets.', goal: 'Get {win} of {n} to win',
      order: 'Cormac lit these {n}. What was his query?',
      job: { play: 'Build his query. Then click Run.', lost: 'Time is up. See his secret query.' },
      help: { ready: ['Click Start.', 'Cormac will light some tickets.', 'Find what the blue tickets all share.'], lit: ['Read the line under your query.', 'You lit the same tickets as Cormac.'], lost: ['Read his secret query on the sign.', 'Check it against the lit tickets.'] },
      big: 'You cracked {w} of {n}.', f: 'Look at {f} on the blue tickets.'
    },
    fix: {
      kick: 'Fix it', say: 'Cormac built the wrong query for each order. Mend it before the clock runs out.', goal: 'Fix {win} of {n} to win',
      job: { play: 'Mend his query to match the order. Click Run.', lost: 'Time is up. See the query that works.' },
      help: { ready: ['Click Start.', 'You will see an order and his query.', 'Cormac\'s query is wrong. You mend it.'], lit: ['Read what Cormac got wrong.', 'Your mended query is on the sign.'], lost: ['Read what Cormac got wrong.', 'The sign shows the mended query.'] },
      fault: { orForAnd: 'He used OR. The order needed AND.', extra: 'He added a part nobody asked for.', ends: 'His signs left out both end ages.', off: 'His number was one too high.', andForOr: 'He used AND. No ticket has two days.', noNot: 'He forgot NOT. He lit the wrong group.' },
      big: 'You fixed {w} of {n}.'
    },
    spot: {
      kick: 'Spotlight', say: 'One ticket has a gold star. Build a query that lights it and no other.', goal: 'Get {win} of {n} to win',
      order: 'Light only the starred ticket.',
      job: { play: 'Light only the starred ticket. Then click Run.', lost: 'Time is up. See a query that works.' },
      help: { ready: ['Click Start.', 'Find the gold star. Start with its age.', 'Add AND. Then add another thing about it.'], lit: ['Read the line under your query.', 'Only the starred ticket is lit.'], lost: ['Read the query on the sign.', 'It lights the starred ticket and no other.'] },
      big: 'You lit {w} of {n} starred tickets with no others.', f: 'Look at {f} on the starred ticket.'
    },

    dry: {
      kick: 'Stay dry', say: 'Cormac aims the water cannon with a query. Change your ticket so it misses.',
      keyBlue: 'Blue query: water. Your ticket must not match it.', keyGold: 'Gold query: a prize. Your ticket must match it.',
      rule: { and: 'AND: every part must match to hit you.', or: 'OR: one matching part is enough to hit you.', not: 'NOT flips it. NOT Friday means any other day.', br: 'Work out the part in brackets first.' },
      job: { play: 'Change your ticket so it does not match. Click Fire.', gold: 'Gold! Change your ticket so it does match. Click Fire.', storm: 'Do not match blue. Do match gold. Click Fire.', stormB: 'Two cannons! Do not match either query. Click Fire.' },
      help: { ready: ['Click Start.', 'The water hits every ticket that matches its query.', 'Change your ticket so it does not match.'], readyStorm: ['Click Start.', 'Two queries fire at the same time.', 'Do not match blue. Do match gold.'],
        set: ['Click {b} on your ticket.', 'Then your ticket will not match the query.'], setGold: ['Click {b} on your ticket.', 'Then your ticket will match the gold query.'], setStorm: ['Click {b} on your ticket.', 'Your ticket must match gold, but not blue.'], setStormB: ['Click {b} on your ticket.', 'Your ticket must not match either query.'],
        twoSet: 'You have {n} changes to make. This is the first.', fire: ['Click Fire.', 'Your ticket does not match, so the water misses.'], fireGold: ['Click Fire.', 'Your ticket matches the gold query now.'], fireStorm: ['Click Fire.', 'Your ticket matches gold and not blue now.'], fireStormB: ['Click Fire.', 'Your ticket does not match either query now.'],
        res: ['Read why you stayed dry or got soaked.', 'The next query comes by itself.'], resGold: ['Read why you won or missed the prize.', 'The next query comes by itself.'], resStorm: ['Read whether both queries were right for you.', 'The next round comes by itself.'],
        won: ['Click Next to fill the tent.', 'Or click Play again for more points.'], lostEnd: ['Click Play again to stay dry longer.', 'Or click Carry on to fill the tent.'] },
      mine: 'Your ticket', cannon: 'Cannon', drop: 'Prize drop', fire: 'Fire', round: 'Query {i} of {n}',
      res: { dry: 'Dry! Your ticket did not match {p}.', wet: 'Soaked! Your ticket matched {p}.', got: 'Prize! Your ticket matched {p}.', lostp: 'No prize. Your ticket did not match {p}.', both: 'Safe! You matched gold and not blue.', bothB: 'Safe! You did not match either query.' },
      wonBig: 'Dry to the end!', lostBig: 'Soaked after {i} queries.', wonSay: 'You beat every query. A Shush card is yours.', lostSay: 'Last through all {n} queries to win a Shush card.'
    },
    storm: { kick: 'Storm', say: 'Two cannons fire at once. Match the gold query. Do not match a blue one.', wonSay: 'You beat both cannons every time.', lostSay: 'Last through all {n} rounds to win.' },

    tent: {
      kick: 'Fill the tent', say: 'Pick a sign. Everyone it fits comes into your tent.', say2: 'Fullest tent wins. Over {cap}, your rope snaps. Click Stick to stop adding people.', goal: 'First to {wins} rounds',
      keyOr: 'Your signs join with OR.', keyDup: 'Nobody comes in twice.',
      job: { me: 'Click a sign to let more people in. Or click Stick.', co: 'Cormac is choosing. Watch his tent.', rend: 'Read who won the round.' },
      help: { ready: ['Click Start.', 'Signs come next. Each one adds people.', 'A sign only adds people not in your tent yet.'], sign: ['Click the marked sign.', 'It lets in {add} more. That makes {to}.'], ahead: ['Click Stick.', 'Cormac has stuck. Your tent is fuller.'], full: ['Click Stick.', 'No sign left can add to your tent safely.'],
        co: ['Watch the number on Cormac\'s tent.', 'Your go comes when he has chosen.'], rend: ['The fuller tent wins. An overfilled tent loses.', 'The next round starts by itself.'],
        won: ['Click Next to light the lantern.', 'Or click Play again for a fuller tent.'], lostEnd: ['Click Play again to win the tent match.', 'Or click Carry on to light the lantern.'] },
      you: 'Your tent', co: 'Cormac', inn: '{n} of {cap}', fits: 'fits {n}', stick: 'Stick', round: 'Round {r}', wins: 'Rounds won: you {a}, Cormac {b}', snapped: 'Snapped!', stuck: 'Stopped',
      last: { me: 'You let in {add}.', meDup: 'You let in {add}. {dup} were inside already.', co: 'Cormac let in {add}.', coDup: 'Cormac let in {add}. {dup} were inside already.', meStick: 'You stick at {n}.', coStick: 'Cormac sticks at {n}.', meBust: 'You went over {cap}. Your rope snapped!', coBust: 'Cormac went over {cap}. His rope snapped!' },
      rend: { win: 'You win the round.', lose: 'Cormac wins the round.', draw: 'A draw. Nobody wins the round.' },
      wonBig: 'You won the tent match.', lostBig: 'Cormac won the tent match.', drawBig: 'Nobody won the tent match.', wonSay: 'Your tent was fullest. A Shush card is yours.', lostSay: 'Win {wins} rounds to take a Shush card.'
    },
    bigtop: { kick: 'Big top', say: 'A bigger tent, more signs and a braver Cormac.', wonSay: 'The big top is yours.', lostSay: 'Win {wins} rounds to take the big top.' },

    lan: {
      kick: 'Light the lantern', say: 'Ivy Rain has picked one ticket. Your queries get a yes or no.', say2: 'Name the ticket before Cormac does.',
      keySh: 'A Shush card makes Cormac miss a go.', keyWrong: 'A wrong name gives him two goes.',
      job: { play: 'Ask Ivy a query. Or click a ticket to name it.', co: 'Cormac is asking Ivy. Watch how many he has left.' },
      help: { ready: ['Click Start.', 'Each answer rules tickets out.', 'Name the ticket when one is left.'], ask: ['Click Ask Ivy.', 'Your query fits {m} of your {n} lit tickets.'], pick: ['Click the marked ticket.', 'It is the only one still lit.'], name: ['Click Name ticket {no}.', 'Only one ticket is left. It must be this one.'], sh: ['Click Play a Shush card.', 'Cormac is close. Make him miss a go.'], early: ['Click Undo.', '{n} tickets are still lit. Ask more first.'], own: ['Click Ask Ivy.', 'Your query will rule some tickets out.'], won: ['Click Next to see your results.', 'Or click Play again for a faster win.'], lostEnd: ['Click Play again to beat Cormac.', 'Or click Carry on.'], co: ['Read the line about your go.', 'Then watch how many tickets Cormac has left.'] },
      bh: { f: 'A query about {f} splits your lit tickets.', eq: 'Ask about one exact age with the = sign.', gt: 'Ask Ivy if the age is more than a number.', lt: 'Ask Ivy if the age is less than a number.', btw: 'Ask Ivy if the age is between two ages.', v: 'That query would fit {m} of your {n} lit tickets.', vOn: 'Keep building. Aim to split your {n} lit tickets.', v2: 'That is the top age for your BETWEEN.', and: 'Add AND so both parts must be true.', or: 'Add OR so either part will do.', not: 'NOT asks about everyone outside the group.', run: 'Your query is ready for Ivy.', undo: 'That part will not split your tickets. Take it off.' },
      askBtn: 'Ask Ivy', sh: 'Play a Shush card', shOn: 'Shush card ready', name: 'Name ticket {no}', left: 'You: {n} tickets left', coLeft: 'Cormac: {n} tickets left', turn: '{s} seconds', turn1: '{s} second',
      lines: { yes: 'Ivy says YES. {cut} ruled out.', no: 'Ivy says NO. {cut} ruled out.', none: 'That told you nothing new.', co: 'Cormac whispers a query. He has {n} tickets left.', coWrong: 'Cormac named the wrong ticket!', shush: 'Shush! Cormac misses his go.', wrong: 'Ticket {no} is wrong. Cormac gets two goes.', skip: 'Too slow. You missed your go.', first: 'Cormac asked first. He has {n} tickets left.' },
      wonBig: 'You named it first!', lostBig: 'Cormac named it first.', reveal: 'Ticket {no} lights the lantern with Ivy Rain tonight.', asks: 'Your goes: {n}'
    },
    lantern: { kick: 'Lantern rematch', say: 'A new secret ticket. No Shush cards. Cormac asks sharper queries.' },

    out: { kick: 'Your day at Lumen', job: 'Read your results. Then click See more to try.', help: ['These are your scores.', 'Click See more to try.'],
      lines: { mega: 'Megaphone orders won: {n}', dry: 'Stay dry points: {n}', tent: 'Fullest tent: {n}', lan: 'Lantern named in {n} goes', lanNo: 'Lantern: Cormac got there first', cards: 'Shush cards won: {n}' },
      say: 'Twelve more games are waiting. Each has three discs to win.', btn: 'See more to try' },

    /* quick-fire: fifteen questions, three lives, Cormac scoring beside her */
    qf: {
      q: 'Question {i} of {n}', you: 'You: {n}', co: 'Cormac: {n}', streak: 'Streak: {n}', dbl: 'Double points',
      right: 'Right!', wrong: 'No.', slow: 'Too slow.',
      job: { hold: 'See the answer. The next one comes by itself.' },
      won: 'You beat Cormac, {a} to {b}.', lost: 'Cormac beat you, {b} to {a}.', draw: 'A draw, {a} each.', dead: 'Out of lives on question {i}.',
      rule: 'Three right in a row doubles your points.'
    },
    gate: { kick: 'On the gate', say: 'Does the query let this ticket in? Beat Cormac over {n} tickets.', job: { play: 'Does the query light this ticket? Click In or Out.' }, opts: { in: 'In', out: 'Out' }, why: { in: 'The query is true for this ticket.', out: 'The query is false for this ticket.' },
      help: { ready: ['Click Start.', 'A ticket gets in when the query is true.'], hold: ['Read why the ticket was in or out.', 'The next ticket comes by itself.'], play: ['Check the ticket against each part of the query.', 'AND needs every part true. OR needs one.', 'Click In or Out.'] } },
    snap: { kick: 'Snap', say: 'Two queries. Do they light the very same tickets?', job: { play: 'Do both queries light the same tickets? Click one.' }, opts: { same: 'Same', diff: 'Different' }, why: { same: 'Same tickets: {a} each.', diff: 'Different tickets: {a} and {b}.', diffEq: 'Different tickets, though both light {a}.' },
      help: { ready: ['Click Start.', 'Same means every ticket matches.'], hold: ['Read how many tickets each query lit.', 'The next pair comes by itself.'], play: ['Read both queries.', 'Swapping the parts round changes nothing.', 'Swapping AND for OR changes a lot.'] } },
    more: { kick: 'More or fewer', say: 'One thing in the query changes. Will it light more tickets or fewer?', job: { play: 'Will the new query light more or fewer? Click one.' }, opts: { more: 'More', fewer: 'Fewer', same: 'Same' }, was: 'Before', now: 'Now', lights: 'lights {n}', why: 'It lit {a}. Now it lights {b}.',
      help: { ready: ['Click Start.', 'You will see a query change.', 'Say if it lights more or fewer.'], hold: ['Compare the two counts in the answer.', 'The next change comes by itself.'], play: ['Find the one change in the new query.', 'An extra AND part can only cut tickets.', 'An extra OR part can only add tickets.'] } },
    fight: { kick: 'Water fight', say: 'Your query soaks every ticket it lights. Soak his crew, not yours!', rule: 'Each of his you soak scores one. Each of yours loses one.',
      job: { play: 'Soak his crew, not yours. Build a query, then click Fire.', hold: 'Watch who gets soaked.' },
      his: 'His crew: soak them', mine: 'Your crew: keep them dry', round: 'Round {i} of {n}', fireBtn: 'Fire!',
      shot: 'You soaked {a} of his crew and {b} of yours.', back: 'Cormac soaked {a} of your crew and {b} of his.', none: 'Time ran out. You did not fire.',
      help: { ready: ['Click Start.', 'Your query soaks the tickets it lights.'], aim: 'Look for something his crew share.', run: 'This query soaks more of his crew than yours.', hold: ['See who got soaked.', 'The next part comes by itself.'] } },
    bull: { kick: 'Bullseye', say: 'Light exactly the target number. You cannot see the tickets, so plan it!', rule: 'You get {s} shots at each target. A bullseye scores {e}.',
      job: { play: 'Build a query to light exactly {n} tickets. Then click Fire.', hold: 'See how close you and Cormac got.' },
      target: 'Target: {n}', round: 'Target {i} of {n}', shots: 'Shots left: {s}', fireBtn: 'Fire!', facts: 'Ticket counts', fact: '{k}: {n}', age: 'Age {a}', all: 'All tickets', me: 'You', co: 'Cormac',
      many: '{n} lit. Too many! Narrow it with AND.', few: '{n} lit. Too few! Widen it with OR.',
      hit: 'Bullseye! Exactly {n} lit.', near: 'Your best shot lit {a}.', none: 'You did not fire.', coLit: 'Cormac lit {b}.',
      help: { ready: ['Click Start.', 'A query must light exactly the target number.'], aim: 'Plan for exactly {n} with the ticket counts.', run: 'This query lights exactly the target.', hold: ['See how close each shot was.', 'The next target comes by itself.'] } },
    count: { kick: 'Hit the number', say: 'How many tickets will the query light? Use the counts to work it out.', job: { play: 'Work out how many tickets it lights. Click a number.' }, part: '{q}: {n}', both: 'In both: {n}', all: 'All tickets: {n}', why: 'It lights {n}.',
      help: { ready: ['Click Start.', 'Each query comes with counts as clues.'], hold: ['Read the number the query lights.', 'The next query comes by itself.'], f0: ['AND keeps only tickets in both groups.', 'So the answer is smaller than both counts.'], f1: ['Add the two counts.', 'Then take away the tickets in both.'], f2: ['No ticket is in both groups.', 'So add the two counts.'], f3: ['NOT lights the tickets that do not fit.', 'Take the count away from all the tickets.'], f4: ['Start with the first count.', 'Take away the tickets in both.'] } },

    /* More to try */
    x: {
      job: 'Click any game. Can you win all {of} discs?', count: 'Discs won: {n} of {of}',
      help: ['Each game has a bronze, silver and gold disc.', 'Finish one go to win its bronze disc.', 'Its tile says how to win the next disc.'],
      helpNext: 'Click the marked game. It has a disc to win.', helpAll: 'You hold every disc and star. Click any game again.',
      jobStar: 'Click any game. Can you win all {of} stars?', helpStar: 'You have every disc. Now win stars.', helpNextS: 'Click the marked game. It has a star to win.', helpTileS: 'Win again with a shorter timer to get one.',
      star: 'Star {k}: win with less time', starTurn: 'Star {k}: win, {s} seconds a turn', starAll: 'All discs and stars won', starGo: 'Star {k}', starWon: 'Star {k} won!', countStar: 'Stars won: {n} of {of}', timeUp: 'If your time runs out, you stick.',
      back: 'Back to More to try', l2: 'Level 2', silver: 'Silver: beat Cormac', gold: 'Gold: {g} points', bronze: 'Bronze: finish one go', goldTent: 'Gold: win with {g} in your tent', goldGoes: 'Gold: win in {g} goes or fewer',
      tiles: [
        { id: 'gate', t: 'On the gate', d: 'Is this ticket in or out?' },
        { id: 'snap', t: 'Snap', d: 'Do two queries match?' },
        { id: 'more', t: 'More or fewer', d: 'One change. Which way?' },
        { id: 'count', t: 'Hit the number', d: 'How many will it light?' },
        { id: 'fight', t: 'Water fight', d: 'Soak his crew, not yours.' },
        { id: 'bull', t: 'Bullseye', d: 'Light an exact number.' },
        { id: 'crack', t: 'Crack his query', d: 'See his tickets. Build his query.' },
        { id: 'fix', t: 'Fix it', d: 'Mend his broken queries.' },
        { id: 'spot', t: 'Spotlight', d: 'Light one ticket alone.' },
        { id: 'storm', t: 'Storm', d: 'Two cannons at once.', l2: 1 },
        { id: 'bigtop', t: 'Big top', d: 'A bigger tent to fill.', l2: 1 },
        { id: 'lantern', t: 'Lantern rematch', d: 'No Shush cards this time.', l2: 1 }
      ]
    },

    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Think back to the games you played.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'You want people older than 13 who do NOT have a Sunday ticket. Which query is right?', options: ['Age > 13 AND NOT Day = Sunday', 'Age > 13 OR NOT Day = Sunday', 'Age > 13 AND Day = Sunday', 'Age BETWEEN 13 AND Sunday'], explain: 'Both parts must be true, so use AND. NOT leaves Sunday out.' },
        { stem: 'You add AND Camping = Yes to a query. What can happen to the tickets it lights?', options: ['It lights the same tickets or fewer.', 'It always lights more tickets.', 'It lights every ticket.', 'It deletes tickets from the database.'], explain: 'AND narrows. Every part must be true, so tickets can only drop out.' },
        { stem: 'Which ages does Age BETWEEN 12 AND 14 light?', options: ['12, 13 and 14', '13 only', '12 and 13', '13 and 14'], explain: 'BETWEEN counts both ends.' },
        { stem: 'Your query lights no tickets at all. What should you do next?', options: ['Loosen it. It is too strict.', 'Add another AND part.', 'Say the database is broken.', 'Run the same query again.'], explain: 'No results means the query is too strict. The database is fine.' },
        { stem: 'Which tickets does Day = Friday OR Day = Saturday light?', options: ['Every Friday ticket and every Saturday ticket.', 'Only tickets with both days on them.', 'No tickets, because a ticket has one day.', 'Only the Friday tickets.'], explain: 'OR widens. One true part is enough.' }
      ],
      toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can build a query using AND, OR or BETWEEN.', 'I can say how AND and OR change my results.', 'I can fix my own query when it gives too many or too few results.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
