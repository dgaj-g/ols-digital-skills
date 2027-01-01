/* J2 Lesson 8, The Bake Sale Mystery: every word the pupil reads and every number the lesson uses.
   Laws: a job line and a sentence are 14 words or fewer. A help step is 10 words or fewer. Help has one to three steps.
   UK spelling. "Click", because pupils use a mouse. Quiz questions list the right answer first; the page shuffles them.
   Prices are in pence. The engine works every total out from the tables below; no total is typed in twice. */
(function (g) {
  g.STRINGS = {
    title: 'The Bake Sale Mystery',
    helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips: ['Start', 'Break the sheet', 'Build the tables', 'Race the sheet', 'Close the case', 'More to try', 'End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result',
    helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagSame: 'Compare these', tagPress: 'Click this', tagType: 'Type here', tagRow: 'Click a row', tagCell: 'Click a cell', tagForm: 'Click a form', tagPrice: 'Click a price', tagTable: 'Click a table', tagHead: 'Click a heading',
    next: 'Next', start: 'Start', check: 'Check', yes: 'Yes.', right: 'Right.', notThat: 'Not that one.',
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}',
      jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    on: { hook: 'Click Next to see the suspects.', suspect: 'Click Next to open the case.', faults: 'See what the typing errors did. Then click Next.', breakit: 'Click Next to go to the order desk.',
      desk: 'Click Next to build something better.', build: 'Click Next to clean up your tables.', merge: 'Click Next to check the suspects.', point: 'Click Next. Sarah wants to see you.', jack: 'Click Next to link the last two orders.',
      key: 'Click Next to question all four pupils.', alibi: 'Click Next. Sarah has found something.', slip: 'Click Next to write your case report.', new1: 'Click Next. Sarah has a clue for you.', close: 'Click Next to see your detective rank.', tip: 'Click Next to question Aoife.' },
    lineup: { lab: 'Suspects', out: 'Cleared', mine: 'Your pick', mistake: 'A mistake', numAt: '{n}, pupil {p}' },
    readOn: { job: 'Read the new line. Then click {b}.', help: ['Read the new line on the screen.', 'Click {b}.'] },
    typed: { lab: 'Your answer', job: 'Type your answer. Then click Check.', readQ: 'Read the question.', doIt: 'Type your answer. Click Check.',
      no: 'Not yet.', told: 'Here is the working.', answer: 'The answer is {a}.' },
    heads: ['Pupil name', 'Form', 'Cake', 'Price', 'How many'],
    tables: { pupils: 'Pupils', cakes: 'Cakes', orders: 'Orders' },
    pupilNo: 'Pupil number', cakeNo: 'Cake number', orderNo: 'Order number', rowNo: 'Row',
    sheetLab: 'The bake sale sheet', oldLab: 'The old sheet',

    data: {
      pupils: [{ id: 1, n: 'Sarah Murphy', f: '9B' }, { id: 2, n: 'Jack Byrne', f: '9C' }, { id: 3, n: 'Aoife Kelly', f: '9C' }, { id: 4, n: 'Sam Murphy', f: '9A' }],
      newPupil: { id: 5, n: 'Jack Byrne', f: '9C' },
      cakes: [{ id: 1, n: 'Cupcake', p: 150 }, { id: 2, n: 'Brownie', p: 120 }, { id: 3, n: 'Flapjack', p: 100 }],
      /* the messy sheet: who really ordered (pupil), what (cake), how many (q), and any cell the sheet shows wrongly */
      sheet: [
        { pupil: 1, cake: 1, q: 10 },
        { pupil: 2, cake: 2, q: 4 },
        { pupil: 1, cake: 1, q: 8, show: { name: 'S. Murphy', price: 160 } },
        { pupil: 3, cake: 1, q: 3 },
        { pupil: 4, cake: 3, q: 5 },
        { pupil: 1, cake: 1, q: 6, show: { name: 'Sarah M.', form: '9C' } },
        { pupil: 2, cake: 1, q: 2 },
        { pupil: 3, cake: 2, q: 4 }
      ],
      cols: ['name', 'form', 'cake', 'price', 'many'],
      homes: { name: 'pupils', form: 'pupils', cake: 'cakes', price: 'cakes', many: 'orders' },
      sarah: 1, sam: 4, cupcake: 1, newPrice: 175, guessOpts: [1, 3, 5, 8],
      newOrder: { pupil: 5, cake: 3, q: 2 }, breakForm: '9C', breakWas: '9A', breakPupil: 2, linkOrders: [8, 9],
      /* the order desk: eight new slips. A slip shows a pupil (p) or a cake (c), and may carry one detail typed wrongly */
      desk: [{ p: 2 }, { p: 1, form: '9A' }, { c: 2 }, { p: 3, name: 'Aoife Kelley' }, { c: 1, price: 105 }, { p: 3 }, { c: 3 }, { p: 4, form: '9B' }],
      /* who says what: checked against the nine linked orders */
      alibis: [{ who: 4, k: 'only', cake: 3 }, { who: 2, k: 'never', cake: 1 }, { who: 3, k: 'both', cake: 1, cake2: 2 }, { who: 5, k: 'none' }],
      suspects: [2, 3, 4, 0],
      parts: [{ tab: 'pupils', kind: 0, at: 1 }, { tab: 'pupils', kind: 1, at: 2 }, { tab: 'pupils', kind: 2, at: 0 }, { tab: 'cakes', kind: 0, at: 2 }, { tab: 'cakes', kind: 1, at: 0 }, { tab: 'cakes', kind: 2, at: 0 },
        { tab: 'orders', kind: 0, at: 3 }, { tab: 'orders', kind: 1, at: 4 }, { tab: 'orders', kind: 2, at: 0 }, { tab: 'pupils', kind: 0, at: 0 }, { tab: 'pupils', kind: 1, at: 0 }, { tab: 'cakes', kind: 0, at: 1 }],
      keyTables: [
        { heads: ['Title', 'Book number', 'Author', 'Shelf'], word: 'book number',
          rows: [['Storm Island', '101', 'A. Quinn', 'A'], ['The Last Goal', '102', 'M. Doherty', 'B'], ['Storm Island', '103', 'A. Quinn', 'A'], ['Night Train', '104', 'M. Doherty', 'B']] },
        { heads: ['Pet name', 'Animal', 'Microchip number', 'Owner'], word: 'microchip number',
          rows: [['Max', 'Dog', 'M2041', 'Mrs Daly'], ['Bella', 'Cat', 'M2042', 'Mr Okafor'], ['Max', 'Cat', 'M2043', 'Mr Okafor'], ['Coco', 'Dog', 'M2044', 'Mrs Daly']] },
        { heads: ['Make', 'Colour', 'Year', 'Registration'], word: 'registration',
          rows: [['Ford', 'Blue', '2019', 'KFZ 4821'], ['Kia', 'Red', '2021', 'LUI 7305'], ['Ford', 'Red', '2021', 'MXZ 1196'], ['Kia', 'Blue', '2019', 'NJZ 6642']] }
      ],
      lib: { tabs: ['Members', 'Books', 'Loans'], heads: ['Member name', 'Form of member', 'Book title', 'Author', 'Date borrowed', 'Date due back'], home: [0, 0, 1, 1, 2, 2] },
      once: [{ kind: 'cake', id: 2, old: 1 }, { kind: 'pupil', id: 3, old: 1 }, { kind: 'pupil', id: 3, old: 0 }, { kind: 'cake', id: 1, old: 1 }, { kind: 'cake', id: 1, old: 0 }],
      follow: ['who:4', 'unit:8', 'total:3', 'bill:2', 'cake:4'],
      same: [
        [{ id: 3 }, { n: 'Aoife Kelly' }], [{ id: 5 }, { n: 'Jack Byrne', f: '9C' }], [{ id: 4 }, { n: 'S. Murphy', f: '9A' }], [{ id: 1 }, { n: 'S. Murphy', f: '9A' }],
        [{ n: 'S. Murphy' }, { n: 'Sarah Murphy' }], [{ id: 2 }, { id: 5 }], [{ id: 1 }, { n: 'Sarah M.', f: '9B' }], [{ n: 'Sam Murphy' }, { id: 1 }]
      ],
      addNotes: [{ who: 'Sam Murphy', what: 'Brownie', q: 6, qOpts: [4, 6, 9] }, { who: 'Aoife Kelly', what: 'Flapjack', q: 2, qOpts: [2, 3, 10] }, { who: 'Niamh Daly', form: '9B', what: 'Cupcake', q: 5, qOpts: [1, 5, 11] }],
      bad: { heads: ['Pupil number', 'First name', 'Surname', 'Form', 'Date of birth'],
        rows: [['1', 'Cara', 'Quinn', '9A', '14 March 2014'], ['2', 'Liam', 'Doherty', '9B', '2 September 2013'], ['3', 'Cara', 'Magee', '9B', '30 January 2014'],
          ['4', 'Ronan', 'Quinn', '9A', '14 March 2014'], ['5', 'Erin', 'Hughes', '9C', '9 October 2013'], ['6', 'Liam', 'Burns', '9C', '21 May 2014']] },
      helpers: { heads: ['Helper', 'Form', 'Stall', 'Room', 'Hours'],
        people: [{ n: 'Orla Burns', f: '9A', alt: 'O. Burns' }, { n: 'Finn Daly', f: '9B', alt: 'F. Daly' }, { n: 'Maya Chen', f: '9C', alt: 'M. Chen' }, { n: 'Conor Hughes', f: '9A', alt: 'C. Hughes' }],
        stalls: [{ n: 'Cakes', room: 'Room 12' }, { n: 'Games', room: 'Hall' }, { n: 'Books', room: 'Room 7' }],
        rows: [[0, 0, 2], [1, 1, 1], [2, 0, 2], [0, 2, 1], [3, 1, 2], [1, 2, 1]] },
      kase: { names: ['Cara Quinn', 'Liam Doherty', 'Niamh Daly', 'Ronan Magee', 'Erin Hughes', 'Finn Burns', 'Maya Chen', 'Orla Devlin'], forms: ['9A', '9B', '9C'],
        rooms: ['Gym', 'Library', 'Canteen', 'Art room', 'Music room'], days: ['Monday', 'Tuesday', 'Wednesday'], people: 6, visits: 8, most: 3, chances: 3, tries: [3, 3, 3, 3, 3, 2, 2, 2, 1, 1],
        levels: [
          { people: 5, clues: 2, kinds: ['form', 'letter'], tables: 1 },
          { people: 6, clues: 3, kinds: ['form', 'letter', 'day'], tables: 2 },
          { people: 6, clues: 3, kinds: ['form', 'letter', 'room', 'day'], must: 'room', tables: 3 },
          { people: 6, clues: 3, kinds: ['form', 'name', 'room', 'day'], twins: 1, tables: 3 },
          { people: 6, clues: 2, kinds: ['form', 'name', 'room', 'day'], twins: 1, lie: 1, tables: 3 }
        ] },
      own: [
        { topic: 'A football team', word: 'shirt number', fields: ['Shirt number', 'Player name', 'Position', 'Age', 'Goals scored', 'Boot size'],
          rows: [['7', 'Dara Quinn', 'Midfield', '13', '4', '6'], ['9', 'Eoin Daly', 'Midfield', '13', '4', '7'], ['1', 'Dara Quinn', 'Goalkeeper', '14', '0', '6']] },
        { topic: 'A music playlist', word: 'track number', fields: ['Track number', 'Song title', 'Artist', 'Length', 'Year', 'Style'],
          rows: [['1', 'Rain Again', 'The Larks', '3:20', '2024', 'Pop'], ['2', 'Low Tide', 'The Larks', '3:20', '2025', 'Rock'], ['3', 'Rain Again', 'Mona K', '2:58', '2025', 'Pop']] },
        { topic: 'A pet show', word: 'entry number', fields: ['Entry number', 'Pet name', 'Animal', 'Owner', 'Age of pet', 'Prize'],
          rows: [['21', 'Biscuit', 'Rabbit', 'Tara Hughes', '2', 'First'], ['22', 'Shadow', 'Dog', 'Tara Hughes', '5', 'None'], ['23', 'Biscuit', 'Dog', 'Ben Okafor', '2', 'None']] }
      ]
    },

    /* ---------- the first two minutes ---------- */
    hook: {
      big: 'The sheet says Sarah Murphy ordered 10 cupcakes.', say: 'Sarah says she ordered 24 cupcakes.', countAt: 'Cupcakes counted for Sarah: {n}',
      job: 'Click each other row that is an order from Sarah.',
      help: ['Row 1 is Sarah Murphy. It is highlighted.', 'Look for her name typed a different way.', 'Click that row.'],
      yes: 'Yes. That is Sarah, typed a different way.', sam: 'That is Sam Murphy. He is a different pupil.', other: 'That order is from a different pupil.', first: 'That row is already counted.',
      bigEnd: 'Sarah did order 24 cupcakes. She only got 18.', sayEnd: 'One box of six is missing. Where is it?'
    },
    box: { labAt: 'Cupcakes Sarah got: {n} of {m}' },
    clue: { lab: 'Clues', list: ['The box went to 9C.', 'Aoife had the box first.', 'A Jack Byrne signed for it.', 'He is pupil number {p}.'] },
    suspect: {
      big: 'Who has the six missing cupcakes?', job: 'Click your first suspect.',
      help: ['Read the four cards.', 'Nobody knows yet, so go with your gut.', 'Click one card.'],
      cards: { p2: 'There are crumbs on his jumper.', p3: 'She was first at the cake stall.', p4: 'His surname is Murphy too.', p0: 'Maybe the sheet sent them to the wrong place.' }, nobody: 'It was a mistake',
      pickAt: 'You suspect {n}.', pick0: 'You think it was a mistake.', sayEnd: 'You find out if you are right at the end.'
    },
    about: {
      kicker: 'Today', lines: ['Find out what is wrong with the sheet.', 'Build linked tables and race them.', 'Track down who has the box.'],
      job: 'Click Start.', help: ['Read the three lines.', 'Click Start.']
    },

    /* ---------- Part 1: spot the faults, then break the sheet herself ---------- */
    faults: {
      say: 'These three rows are all Sarah Murphy.', countAt: 'Faults found: {n} of 4',
      job: 'Click the four typing errors in her name, form and price.',
      help: ['Row 1 is right. Compare the other two with it.', 'Go along a row, one cell at a time.', 'Click a cell that is different.'],
      yesName: 'Yes. Her name is typed a different way.', yesPrice: 'Yes. A cupcake costs £1.50, not £1.60.', yesForm: 'Yes. Sarah is in 9B, not 9C.',
      same: 'That cell matches row 1.', many: 'Orders can be different sizes. That is fine.', row1: 'Row 1 is the right one. Check the other two.',
      hint: 'Look in the {c} column.', marked: 'One faulty cell is marked for you.',
      didLab: 'What the faults did', didName: 'Her 24 cupcakes looked like 10.', didPrice: 'Her bill came out wrong.', didForm: 'Six cupcakes went to 9C.',
      bigEnd: 'Clue 1: the missing box went to 9C.', sayEnd: 'The sheet stores her form in every order. One was typed wrong.'
    },
    breakit: {
      big: 'Suspect news: Jack Byrne moves to 9C today.', say: 'Change his form on the sheet. Miss a row and you lose him.',
      job: 'Click a form to change it. Then click Find Jack.',
      help: ['Find every row for Jack Byrne.', 'Click the form in each one.', 'Click Find Jack.'],
      ask: 'Find Jack', askQ: 'Which form is Jack Byrne in?',
      none: 'No form has changed yet.', already: 'That row already says 9C.',
      other: 'You also moved {n}. Click that form again to undo it.',
      halfAt: 'The sheet says {a}. You have lost him.', halfSay: 'It cannot tell you which one is true.', marked: 'The form you missed is marked for you.',
      bigEnd: 'Found him. Both of his rows now say 9C.', sayEnd: 'His form is typed in two rows. That is redundant data.', sayEnd2: 'Miss one and they disagree. That is inconsistent data.'
    },
    desk: {
      r: 'Redundant data', i: 'Inconsistent data', rSay: 'Redundant data: the same fact stored twice.', iSay: 'Inconsistent data: two copies that do not agree.',
      job: 'Compare the two cards. Then click Redundant data or Inconsistent data.',
      help: ['Compare the two cards, line by line.', 'All the same? Click Redundant data.', 'Something different? Click Inconsistent data.'],
      sheetLab: 'The sheet says', slipLab: 'New slip', leftAt: 'Slips left: {n}', runAt: '{n} in a row', intro: 'Eight new order slips. A wrong or slow answer loses a cupcake.',
      okR: 'Last slip: right. The sheet already had that, so it was redundant data.', noR: 'Look again. Every line matches, so it is redundant data.',
      okI: { form: 'Last slip: caught it. That box was going to {v}.', price: 'Last slip: caught it. Somebody was going to pay {v}.', name: 'Last slip: caught it. {v} would look like a new pupil.' },
      noI: { form: 'These do not match, so it is inconsistent data. That box went to {v}, not {t}.', price: 'These do not match, so it is inconsistent data. The bill says {v}, not {t}.', name: 'These do not match, so it is inconsistent data. The sheet thinks {v} is a new pupil.' },
      again: 'That slip comes round again.', scoreAt: 'Cupcakes saved: {n} of {m}',
      all: 'Eight out of eight. You saved every cupcake.', most: 'All eight slips are sorted.', sayEnd: 'One row said Sarah was in 9C. So her box went to 9C.',
      secsAt: 'Seconds left: {n}', slow: 'Too slow. That cupcake is gone.', slowR: 'Every line matches, so it is redundant data.', rule: 'Three in a row wins a cupcake back.', back: 'Three in a row. You win a cupcake back.'
    },

    /* ---------- Part 2: build the tables, then clean them ---------- */
    split: { no: 'Not there.', told: 'It goes in the {t} table.', empty: 'No headings yet' },
    build: {
      say: 'One typing error lost a box. Split the sheet into three tables, so each fact is typed once.',
      job0: 'Click a heading. Then click the table it belongs in.', job1: 'Now click the table this heading belongs in.', jobB: 'Click Build it to see your tables.', jobFix: 'Read what went wrong. Then click Change my tables.',
      help: ['Click one heading.', 'Is it about a pupil, a cake or an order?', 'Click that table.'],
      helpB: ['Every heading has a table now.', 'Click Build it.'], helpFix: ['Read what went wrong.', 'Click Change my tables.', 'Move that heading to a different table.'],
      go: 'Build it', change: 'Change my tables', rowsAt: '{n} rows',
      one: 'That is the sheet you started with.', oneSay: 'Use all three tables.',
      again: '{h} is typed again in every order.', againSay: 'It could go wrong the same way again.',
      rows: '{h} is not about a {t}.', rowsSay: 'Your {T} table has {n} rows, but there are not {n} {t}s.', things: { pupils: 'pupil', cakes: 'cake' },
      home: '{h} belongs in the {t} table.',
      bigEnd: 'Three tables. Each one is about one thing.', sayEnd: 'There is no Sarah M. in 9C. That row sent the box away.', sayEnd2: 'Some of these rows are fake. You clear them next.'
    },
    merge: {
      say: 'Six names, but two of them are fake. Sarah is in three times.', countAt: 'Names on the list: {n}',
      job: 'Click two rows that are the same pupil.',
      help: ['Sarah Murphy is typed three ways.', 'Click one of her rows.', 'Click another of her rows.'],
      ok: 'Merged. That Sarah was never real.', sam: 'Sam says, “I am not Sarah!” He would get her bill.', no: 'Those are two different pupils.', marked: 'Two of her rows are marked for you.',
      say2: 'One Sarah left. Now fix the Cakes table: a cupcake has two prices.', say2b: 'Four orders said £1.50. One said £1.60.',
      job2: 'Click the cupcake row with the wrong price.',
      help2: ['A cupcake costs £1.50.', 'Find the cupcake row that says £1.60.', 'Click that row.'],
      keep: 'Sarah says, “£38.40? That is too much!” You kept £1.60.', once: 'That cake is only in the table once.',
      bigEnd: 'Four real pupils. Three cakes. Each one stored once.', sayEnd: 'Now each form and each price is in one place only.'
    },
    point: {
      big: 'A field goes down. A record goes across.', job0: 'Click the field that shows which form a pupil is in.', job1: 'The box went to 9C. Click the record of the suspect in 9A.',
      help0: ['A field is a whole column.', 'Find the column that shows forms.', 'Click that column.'], help1: ['A record is a whole row.', 'Look down the Form field for 9A.', 'Click that row.'],
      no0: 'That field shows their names.', ok0: 'Yes. That whole column is the Form field.', no1At: '{n} is in {f}. Look for {v}.',
      bigEnd: 'Sam Murphy is in 9A. He is cleared.', sayEnd: 'The box went to 9C, so he never had it.', sayEnd2: 'Aoife and Jack are in 9C, so they stay.'
    },

    /* ---------- Part 3: link the tables ---------- */
    jack: {
      big: 'So who has the box?', noteLab: 'Aoife says', note: 'A box came to 9C. I gave it to Jack Byrne.',
      job: 'Click the pupil Aoife gave the box to.',
      help: ['Read what Aoife says.', 'Find that name in the Pupils table.', 'Click that pupil.'],
      notJack: 'Aoife said Jack Byrne. That is a different pupil.', saysLab: 'Jack Byrne says', reply: 'Not me! Aoife never gave me a box.',
      bigEnd: 'There is another Jack Byrne in 9C!', sayEnd: 'He ordered late, so he was not on the old sheet.', sayEnd2: 'Every pupil gets a number that never repeats. Cakes and orders do too.'
    },
    link: {
      say: 'Link the last two orders. Then you can check who is lying.', noteAt: 'The note for order {i}', notes: ['Aoife Kelly wants 4 brownies.', 'The new Jack Byrne wants 2 flapjacks.'],
      job: 'Click a pupil number and a cake number. Then click Save order.',
      help: ['Read the name on the note.', 'Click the number for that pupil.', 'Do the same for the cake. Click Save order.'],
      nowAt: 'Order {i} now says: {who}, {what}.', whoAt: '{n} (pupil {p})', newTag: 'New', whatAt: '{q} × {c}', save: 'Save order',
      noPupil: '{n} would pay for this order.', noTwin: 'That is the first Jack Byrne. The note says the new one.', noCake: 'The note does not say {c}.',
      nudge: 'Find the name in the Pupils table. Its number is beside it.', nudgeCake: 'Find the cake in the Cakes table. Its number is beside it.', ok: 'Saved. Order {i} is linked.',
      bigEnd: 'Nine orders. Not one name typed in the Orders table.'
    },
    key: {
      big: 'A key field is different in every record.', say: 'Which field can tell the two Jacks apart?',
      job: 'In the Pupils table, click the key field heading.',
      help: ['Look down each column of the Pupils table.', 'Find the one where nothing repeats.', 'Click its heading.'],
      noN: 'Two pupils are called Jack Byrne.', noF: 'Form repeats. Three pupils are in 9C.',
      bigEnd: 'Pupil number is the key field.', sayEnd: 'It finds one pupil, every time.', sayEnd2: 'Cake number and order number are key fields too.'
    },

    alibi: {
      big: 'Two of them are lying.', job: 'Choose True or Lie for each one. Then click Check.',
      help: ['Look at the pupil number beside the name.', 'Find that number in the Orders table.', 'Read the cake number. Then click True or Lie.'],
      t: 'True', l: 'Lie', whoAt: '{n}, pupil {p}', says: ['I only ordered flapjacks.', 'I never ordered a cupcake.', 'I ordered cupcakes and brownies.', 'I have not ordered anything.'],
      why1: 'Look at order {i} again.', why2: 'Look at orders {i} again.', fix: 'Change the marked ones. Then click Check again.', scoreAt: 'Right first go: {n} of 4',
      bigEnd: 'Both Jacks lied to you.', sayEnd: 'Orders 7 and 9 prove it.', sayEnd2: 'Aoife and Sam told the truth, so both are cleared.'
    },
    slip: {
      big: 'Sarah finds the empty box, with a slip on it.', noteLab: 'The slip', noteAt: 'Order {i}, the missing box for Sarah, sent to {f}. Signed for by {n}.',
      say: 'That fits both Jacks. Who do you accuse?', job0: 'Accuse one of them.', help0: ['Both names match. Both forms match.', 'Nobody can tell yet, so take a guess.', 'Click one Jack.'], accAt: '{n}, pupil {p}',
      big1: 'Wait. There is writing on the back.', backLab: 'The back of the slip', backAt: 'Pupil number {p}',
      job1: 'Click the pupil the slip names.', help1: ['Read the pupil number on the slip.', 'Find it in the Pupils table.', 'Click that pupil.'], no1: 'That is pupil {k}. The slip says pupil number {p}.',
      bigEnd: 'Caught! Pupil number {p} had the box.', accOk: 'You accused the right Jack, but only the number proves it.', accNo: 'You accused the wrong Jack. The name and form fooled you.',
      saysLab: 'Pupil number {p} says', says: 'It had 9C on it. So 9C ate them.',
      crumbs5: 'Pupil 2 bought two cupcakes. That explains his crumbs.', crumbs2: 'The crumbs on his jumper were a real clue.'
    },

    /* ---------- Part 4: close the case ---------- */
    bill: {
      stem: 'The old sheet says Sarah owes £36.80. What should it say, in pounds?', say: 'Every pupil, cake and order now has a number. The Orders table uses numbers, not names. Sarah is pupil 1. She has a clue, but first she wants her bill fixed.',
      how: 'Add the orders for pupil 1. Then multiply by £1.50.', work: '10 + 8 + 6 = 24 cupcakes. 24 × £1.50 = £36.',
      help: ['Find the orders for pupil 1.', 'Add them. Multiply by the cupcake price.', 'Type the answer. Click Check.'],
      sayEnd: 'Her bill is £36. The old sheet said £36.80, which is 80p too much.'
    },
    guess: {
      big: 'Wait. A cupcake must go up to £1.75.', stem: 'On the old sheet, how many cells must change?', optAt: '{n} cells', opt1: '1 cell',
      job: 'Click your best guess.', help: ['Look at the old sheet.', 'Count the rows that sell a cupcake.', 'Click that number.'],
      why: 'The ingredients cost more, and nobody has paid yet.'
    },
    old: {
      countAt: 'Cells changed: {n}', job: 'Change each cupcake price to £1.75. Then click Done.',
      help: ['Find a row where the cake is Cupcake.', 'Click the price in that row.', 'Click Done when you have them all.'],
      done: 'Done', none: 'No price has changed yet.',
      missed: 'Row {r} still says {p}. The sheet disagrees with itself.', extra: 'Row {r} is not a cupcake. Click its price again.',
      marked: 'That price is marked for you.',
      bigEnd: 'Five cells for one price change.', guessOk: 'Your guess was right.', guessNo: 'You guessed {g}.'
    },
    new1: {
      job: 'Your linked tables are a database. Click the cupcake price in the Cakes table.', help: ['The price is stored in one table only.', 'Find Cupcake in the Cakes table.', 'Click its price.'],
      noCake: 'That is not the cupcake.', noOrders: 'The price is not stored in Orders.', noPupils: 'The price is not stored in Pupils.',
      bigEnd: 'One cell. Every bill is right again.', sayEnd: 'Sarah now owes 24 cupcakes × £1.75 = £42.',
      billsLab: 'Every bill, before and now', billHeads: ['Bill before', 'Bill now'], raceLab: 'The race', oldAt: 'Old sheet: {n} cells, {s} seconds', newAt: 'Your tables: 1 cell, {s} seconds', oldNo: 'Old sheet: {n} cells', newNo: 'Your tables: 1 cell',
      tipBig: 'Sarah keeps her promise.', tipLab: 'Sarah says', tip: 'Thank you. I saw Aoife with a box of cupcakes.'
    },
    close: {
      big: 'Fill in your case report.', job: 'Choose an answer on every line. Then click Check.',
      help: ['Read one line of the report.', 'Click the answer the clues proved.', 'Do every line. Then click Check.'],
      qs: [
        { q: 'Why did the box go missing?', o: ['A form was typed wrong', 'Somebody stole it', 'Sarah forgot it'] },
        { q: 'Who ended up with it?', o: ['Jack Byrne, pupil {k}', 'Jack Byrne, pupil {o}', 'Sam Murphy, pupil 4'] },
        { q: 'What proved it?', o: ['His pupil number', 'His name and form', 'The crumbs'] },
        { q: 'How do you stop it happening again?', o: ['Store each form once', 'Type the form every time', 'Use names only'] }
      ],
      fix: 'Change the marked lines. Then click Check again.', scoreAt: 'Right first go: {n} of 4',
      bigEnd: 'Case closed. The sheet sent the box to 9C, and Jack kept it.', sayEnd: 'Jack bakes six new cupcakes, so Sarah has all 24.',
      you: { p2: 'You suspected Jack Byrne at the start. His number proved which one.', p3: 'You suspected Aoife. She only passed the box on.', p4: 'You suspected Sam. He never saw the box.', p0: 'You were half right. The sheet made a mistake, then Jack kept the box.' }
    },
    out: {
      rankLab: 'Your detective rank', ranks: ['Detective', 'Inspector', 'Chief Inspector'], rankAt: [0, 8, 12],
      say: 'Each fact is stored once, so there is only one copy to get right.', say2: 'Key fields link the tables.', fgAt: 'Puzzles right first go: {n} of {m}',
      job: 'Click Next for more to try.', help: ['The main part is finished.', 'Click Next.'],
      accOk: 'Your accusation was right.', accNo: 'Your accusation was wrong, but the number put it right.'
    },

    /* ---------- More to try ---------- */
    x: {
      job: 'Choose something to try.', help: ['Click any box to open it.', 'You can come back to this list at any time.'],
      back: 'Back to the list', again: 'Go again', doneTag: 'Done', bestAt: 'Best: {s} seconds', timeAt: 'Time: {s} seconds', endBest: 'That is your best time.', solvedAt: 'Cases solved: {n}', solved1: 'Case 1 solved',
      tiles: [
        { id: 'case', t: 'A new case', d: 'Ten more things go missing. The cases get harder.' },
        { id: 'set', t: 'Set your own case', d: 'Choose a thief and clues. Can your partner solve it?' },
        { id: 'parts', t: 'Field, record or table?', d: 'Race the clock. Name 12 highlighted parts.' },
        { id: 'findkey', t: 'Find the key', d: 'Three new tables. Find the key field in each.' },
        { id: 'library', t: 'Sort the library', d: 'Split a library sheet into three tables.' },
        { id: 'once', t: 'Change it once', d: 'Count the cells that change. Old sheet or new tables?' },
        { id: 'follow', t: 'Follow the link', d: 'Race the clock. Five questions about the tables.' },
        { id: 'same', t: 'Same pupil?', d: 'Eight pairs of slips. Same pupil or not?' },
        { id: 'add', t: 'Add an order', d: 'Three new orders arrive. Add them the right way.' },
        { id: 'badkeys', t: 'Bad keys', d: 'Test five fields. Could each one be the key field?' },
        { id: 'helpers', t: 'Festival helpers', d: 'Race the clock. Three sheets, nine wrong cells.' },
        { id: 'own', t: 'Your own table', d: 'Design a table and choose its key field.' }
      ],
      jobEnd: 'Click Go again, or click Back to the list.', helpEnd: ['Click Go again for another try.', 'Or click Back to the list.']
    },
    kase: {
      things: [{ t: 'The school trophy is missing.', a: 'I was only polishing it.' }, { t: 'The class hamster is missing.', a: 'He looked lonely.' }, { t: 'The best guitar is missing.', a: 'I only know one song.' }, { t: 'The biscuit tin is missing.', a: 'It was empty when I got here.' }, { t: 'The quiz buzzer is missing.', a: 'I like the noise it makes.' }, { t: 'The goal nets are missing.', a: 'I needed a hammock.' }, { t: 'The stage curtains are missing.', a: 'I am making a cape.' }, { t: 'The class skeleton is missing.', a: 'He needed some fresh air.' }, { t: 'The school bell is missing.', a: 'I wanted a longer lunch.' }, { t: 'The big telescope is missing.', a: 'I only wanted to see the moon.' }],
      tabs: ['Pupils', 'Rooms', 'Visits'], roomNo: 'Room number', room: 'Room', visitNo: 'Visit number', day: 'Day', levelAt: 'Case {n}', stamps: 'Cases solved', count: 'Clue {i} of {of}', noteLab: 'The clue',
      clue: { form: 'The thief is not in {v}.', name: 'The thief is called {v}.', letter: 'The thief has a surname that starts with {v}.', room: 'The thief went to the {v}.', day: 'The thief made a visit on {v}.', lie: 'Only the thief is lying.' },
      who: '{n}, pupil {p}:', never: 'I was never in the {r}.', wasIn: 'I was in the {r} on {d}.',
      job: 'Click every pupil the clue rules out. Then click Check.', jobLie: 'Click every pupil who told the truth. Then click Check.',
      help: { form: ['Look down the Form field.', 'Click each pupil the clue rules out.', 'Click Check.'], name: ['Look down the Pupil name field.', 'Click each pupil with a different name.', 'Click Check.'],
        letter: ['Read each surname. It is the second name.', 'Click each surname that starts with another letter.', 'Click Check.'],
        room: ['Find the room number in the Rooms table.', 'Find that number in Visits. Read the pupil numbers.', 'Click every other pupil. Click Check.'], day: ['Find that day in the Visits table.', 'Read the pupil numbers beside it.', 'Click every other pupil. Click Check.'],
        lie: ['Read what each suspect says.', 'Find that pupil number in Visits. Is it true?', 'Click each pupil who told the truth. Click Check.'] },
      leftAt: 'Suspects left: {n}', chances: 'Wrong checks left: {n}', extra: 'You crossed out {n} in {f}, but the clue fits. Click to undo.', extraLie: 'One pupil you crossed out is lying. Click to undo.', missed: 'One more pupil does not fit the clue.', missedLie: 'One more pupil told the truth.',
      none: 'Click a pupil first.', ok: 'Good. Here is the next clue.', marked: 'One pupil is marked for you.',
      end: 'Caught! It was {n} in {f}.', saysAt: '{n} says', clean: 'You made no mistakes.', away: 'The thief got away! It was {n} in {f}.', awayWhy: ['One wrong check gave the thief time to run.', 'Two wrong checks gave the thief time to run.', 'Three wrong checks gave the thief time to run.'],
      upNext: ['Next, you get a Visits table too.', 'Next, you get a Rooms table too.', 'Next, two pupils have the same name.', 'Next, the suspects talk. One of them lies.', 'Next, two wrong checks and the thief gets away.', 'Every new case has a liar in it.', 'You are solving the hard ones now.', 'Next, one wrong check and the thief gets away.', 'One more case to solve.', 'You solved all ten cases.'],
      nextCase: 'Next case', another: 'Try another case', jobEnd: 'Click {b}, or click Back to the list.', helpEnd: ['Click {b} to play on.', 'Or click Back to the list.']
    },
    setcase: {
      big0: 'What goes missing?', job0: 'Click the thing that goes missing.', help0: ['Read the five cards.', 'Click the one you like.'],
      big1: 'Who is your thief?', secret: 'Keep it secret from the person beside you.', job1: 'Click the pupil who did it.', help1: ['Look at the Pupils table.', 'Click any pupil to be the thief.'],
      big2: 'Choose up to three clues.', job2: 'Click clues until only your thief is left.', help2: ['Click the clue that is ringed.', 'Watch which pupils it rules out.', 'Click a clue again to take it out.'], fitAt: 'Pupils who fit your clues: {n}',
      useless: 'That clue rules nobody else out. Choose another.', full: 'You have three clues. Click one to take it out.', ready: 'Only {n} is left. Your case works.', other: 'Change the thief', readyBtn: 'My case is ready',
      jobDone: 'Your case works. Click My case is ready.', helpDone: ['Click My case is ready.'],
      big3: 'Swap seats!', say3: 'The person beside you has to catch your thief.', solo: 'Nobody free? Try to solve it yourself.', start: 'Start the case', job3: 'Swap seats. Then click Start the case.', help3: ['Give the person beside you the mouse.', 'They click Start the case.'],
      solved: 'Your case was solved. Can you set a harder one?', solvedClean: 'Solved with no mistakes. Can you set a harder one?', away: 'Your thief got away! It was {n} in {f}.', awayWhy: 'Three wrong checks. Your case was a hard one.', again: 'Set another case'
    },
    parts: {
      count: 'Round {i} of 12', ask: 'What is the highlighted part?', opts: ['A field', 'A record', 'A table'],
      means: ['A field is one column.', 'A record is one row.', 'A table is the whole set of rows.'],
      job: 'Look at the highlighted part. Click its name.', help: ['A field is one column.', 'A record is one row.', 'A table is all of it.'],
      slow: 'That adds 5 seconds.', end: 'You named 12 parts in {s} seconds.'
    },
    findkey: {
      count: 'Table {i} of 3', names: ['Library books', 'Pets at the vet', 'Cars in the car park'],
      job: 'Click the heading that could be the key field.', help: ['A key field never repeats.', 'Look down each column for a repeat.', 'Click the heading with no repeats.'],
      no: 'Not that one. Two rows say {v}.', yes: 'Yes. Every {w} is different.', nextTable: 'Next table', end: 'You found all three key fields.'
    },
    library: {
      say: 'A library keeps every loan on one sheet.', job0: 'Click a heading. Then click the table it belongs in.', job1: 'Now click the table this heading belongs in.',
      help: ['Click one heading.', 'Is it about a member, a book or a loan?', 'Click that table.'],
      why: ['A name belongs to a member.', 'A form belongs to a member.', 'A title belongs to a book.', 'An author belongs to a book.', 'The date borrowed belongs to one loan.', 'The due date belongs to one loan.'],
      end: 'Six headings, three tables. Each table is about one thing.'
    },
    once: {
      count: 'Change {i} of 5',
      qs: [
        { stem: 'Brownies go up to £1.30. How many cells change on the old sheet?', how: 'Count the rows where the cake is Brownie.' },
        { stem: 'Aoife Kelly moves to 9A. How many cells change on the old sheet?', how: 'Count the rows for Aoife Kelly.' },
        { stem: 'Aoife Kelly moves to 9A. How many cells change in the new tables?', how: 'Her form is stored in the Pupils table only.' },
        { stem: 'Cupcake is renamed Fairy cake. How many cells change on the old sheet?', how: 'Count the rows where the cake is Cupcake.' },
        { stem: 'Cupcake is renamed Fairy cake. How many cells change in the new tables?', how: 'The cake name is stored in the Cakes table only.' }
      ],
      workOld: 'Rows {rows} store it. That is {n} cells.', workOld1: 'Only row {rows} stores it. That is 1 cell.', workNew: 'The new tables store it in one place only.',
      okOld: 'Right. Every one of those rows stores it again.', okNew: 'Right. The new tables store it once.',
      help: ['Read the question. Old sheet or new tables?', 'Count the cells that hold that fact.', 'Type the number. Click Check.'],
      end: 'On the old sheet one change means many cells. Now it means one.'
    },
    follow: {
      job: 'Follow the numbers between the tables. Click the answer.', help: ['Find the order in the Orders table.', 'Read its pupil number or cake number.', 'Look that number up in the other table.'],
      qs: [
        { pic: 'three', stem: 'Who made order 4?', options: ['Aoife Kelly', 'Sarah Murphy', 'Jack Byrne', 'Sam Murphy'], explain: 'Order 4 has pupil number 3. Pupil 3 is Aoife Kelly.' },
        { pic: 'three', stem: 'What does one cake in order 8 cost?', options: ['£1.20', '£1.50', '£1.00', '£4.80'], explain: 'Order 8 has cake number 2. Cake 2 is a brownie.' },
        { pic: 'three', stem: 'How many cakes did pupil 3 order in all?', options: ['7 cakes', '3 cakes', '4 cakes', '8 cakes'], explain: 'Pupil 3 made orders 4 and 8. 3 cakes + 4 cakes = 7 cakes.' },
        { pic: 'three', stem: 'What is the bill for order 2?', options: ['£4.80', '£1.20', '£6.00', '£4.00'], explain: 'Order 2 is 4 brownies. 4 × £1.20 = £4.80.' },
        { pic: 'three', stem: 'Which cake did pupil 4 order?', options: ['Flapjack', 'Cupcake', 'Brownie', 'No cake at all'], explain: 'Pupil 4 made order 5. Order 5 has cake number 3.' }
      ],
      end: 'You got {r} of 5 right in {s} seconds.', slow: 'Each wrong answer added 10 seconds.'
    },
    same: {
      count: 'Pair {i} of 8', slipAt: 'Order slip {n}', numAt: 'Pupil number {n}', nameAt: 'Name: {n}', formAt: 'Form: {f}',
      opts: ['Same pupil', 'Different pupils', 'Cannot tell'],
      why: ['Same pupil. Only one pupil fits both slips.', 'Different pupils. No pupil fits both slips.', 'You cannot tell. More than one pupil fits.'],
      job: 'Are these two slips from the same pupil? Click one.', help: ['Read slip 1. Find who it could be.', 'Read slip 2. Find who it could be.', 'Click what that tells you.'],
      nextPair: 'Next pair', end: 'You got {n} of 8 right.'
    },
    add: {
      count: 'New order {i} of 3', noteLab: 'A bake sale note', notes: ['Sam Murphy wants 6 brownies.', 'Aoife Kelly wants 2 flapjacks.', 'Niamh Daly, 9B, wants 5 cupcakes.'],
      jobs: ['Click the next order number.', 'Click the pupil number for this order.', 'Click the cake number for this order.', 'Click how many cakes the note says.'],
      helpNo: ['Look at the last order number.', 'Click the next number up.'], helpPupil: ['Read the name on the note.', 'Find that pupil in the Pupils table.', 'Click the pupil number.'],
      helpCake: ['Read the cake on the note.', 'Find it in the Cakes table.', 'Click its cake number.'], helpMany: ['Read the note again.', 'Click how many cakes it says.'],
      nos: ['Not that one. Order numbers go up by one.', 'Not that one. Find the name in the Pupils table.', 'Not that one. Find the cake in the Cakes table.', 'Not that one. Read the note again.'],
      ask: 'Niamh Daly is not in the Pupils table. What comes first?',
      firstOptions: ['Add her to the Pupils table', 'Type her name into Orders', 'Give her pupil number 1'],
      firstYes: 'Yes. She gets a new row and pupil number 6.', firstNo: 'Not that one. Every pupil needs one row in Pupils.',
      jobFirst: 'Click what must happen first.', helpFirst: ['Look for Niamh Daly in the Pupils table.', 'She needs a row there first.', 'Click the answer that adds her.'],
      rowDone: 'Order {i} is in. No name was typed.', nextOrder: 'Next order', end: 'Three new orders. No name was typed into Orders.'
    },
    badkeys: {
      count: 'Field {i} of 5', ask: 'Could {h} be the key field?', none: 'No two rows match',
      job: 'Click two matching cells. If none match, click the button.',
      help: ['Look down the highlighted column.', 'Click two cells that say the same thing.', 'None the same? Click No two rows match.'],
      yes: 'Found a match. Two rows say {v}.', so: 'So no. {h} is a bad key field.', good: 'Right. Every pupil number is different.', goodSo: 'Pupil number is a good key field.',
      noPair: 'Those two are different. Look again.', noNone: 'Not yet. Two rows do match. Look again.',
      nextField: 'Next field', end: 'Four bad key fields and one good one.'
    },
    helpers: {
      listLab: 'These lists are right', sheetLab: 'The helpers sheet', helperLab: 'Helpers', stallLab: 'Stalls', countAt: 'Sheet {r} of 3. Wrong cells found: {n} of 3',
      job: 'Click the three cells that do not match the lists.', help: ['The two small lists are right.', 'Check one row of the sheet against them.', 'Click a cell that is different.'],
      yes: 'Yes. That cell does not match the lists.', no: 'That cell matches the lists.', hours: 'Hours are different for every job. That is fine.', marked: 'One wrong cell is marked for you.',
      end: 'You found all nine wrong cells in {s} seconds.',
      newSheet: 'Sheet done. Here is a new one.'
    },
    own: {
      job0: 'Click a topic for your table.', help0: ['Read the three topics.', 'Click the one you like.'],
      say1: 'Choose the fields for your table.', job1: 'Click at least three fields. Then click Done choosing.',
      help1: ['Click a field to add it to your table.', 'Click it again to take it out.', 'Click Done choosing when you have three or more.'],
      job1b: 'Add a field that never repeats. Then click Done choosing.',
  help1b: ['Every field you chose has a repeat.', 'A number given to each one never repeats.', 'Add it, then click Done choosing.'],
  doneBtn: 'Done choosing', change: 'Change my fields', tableLab: 'Your table',
      job2: 'Click the heading that should be the key field.', help2: ['A key field never repeats.', 'Look down each column for a repeat.', 'No field fits? Click Change my fields.'],
      no: 'Not that one. Two rows say {v}.', noAdd: 'Add a field that never repeats.', yes: 'Yes. Every {w} is different.',
      end: 'Your table works. Its key field finds one record.'
    },

    /* ---------- the end ---------- */
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'A club sheet repeats one phone number in five rows. What is that called?', options: ['Redundant data', 'A key field', 'A record', 'A linked table'],
          explain: 'Redundant data is the same fact stored more than once.' },
        { stem: 'One row says 9B. Another says 9C for the same pupil. What is wrong?', options: ['The two rows disagree, so one is wrong', 'The pupil must be in two forms at once', 'The form has become a key field', 'Nothing. Both rows can be right'],
          explain: 'Copies that disagree are called inconsistent data.' },
        { stem: 'What is a key field for?', options: ['It picks out one record only', 'It makes the table look tidy', 'It stores the price of each item', 'It counts the rows in a table'],
          explain: 'A key field is different in every record.' },
        { stem: 'Why is the name of a pupil a poor key field?', options: ['Two pupils can share a name', 'A name is too long to type', 'A name has capital letters', 'Names are stored in the Orders table'],
          explain: 'A key field must never repeat. Names can.' },
        { stem: 'A shop saved one customer as Emma Doyle, E. Doyle and Emma D. What can go wrong?', options: ['The shop counts her as three customers', 'Her name becomes a key field', 'The shop can only store two of them', 'Nothing. A computer knows they match'],
          explain: 'A computer sees three different names. It cannot tell they are one person.' }
      ],
      toFelt: 'Next',
      feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can spot repeated data and data that disagrees.', 'I can split one sheet into linked tables.', 'I can explain what a key field is for.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
