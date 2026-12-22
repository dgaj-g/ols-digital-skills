/* J2 Lesson 8, The Bake Sale Mystery: every word the pupil reads and every number the lesson uses.
   Laws: a job line and a sentence are 14 words or fewer. A help step is 10 words or fewer. Help has one to three steps.
   UK spelling. "Click", because pupils use a mouse. Quiz questions list the right answer first; the page shuffles them.
   Prices are in pence. The engine works every total out from the tables below; no total is typed in twice. */
(function (g) {
  g.STRINGS = {
    title: 'The Bake Sale Mystery',
    helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips: ['Start', 'Break the sheet', 'Build the tables', 'Link the tables', 'Test it', 'More to try', 'End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result',
    helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', tagType: 'Type here', tagRow: 'Click a row', tagCell: 'Click a cell', tagForm: 'Click a form', tagPrice: 'Click a price', tagTable: 'Click a table', tagHead: 'Click a heading',
    next: 'Next', start: 'Start', check: 'Check', yes: 'Yes.', right: 'Right.', notThat: 'Not that one.',
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}',
      jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    readOn: { job: 'Read the new line. Then click {b}.', help: ['Read the new line on the screen.', 'Click {b}.'] },
    typed: { lab: 'Your answer', job: 'Type your answer. Then click Check.', readQ: 'Read the question.', doIt: 'Type your answer. Click Check.',
      no: 'Not yet.', told: 'Here is the working.', answer: 'The answer is {a}.' },
    heads: ['Pupil name', 'Form', 'Cake', 'Price', 'How many'],
    tables: { pupils: 'Pupils', cakes: 'Cakes', orders: 'Orders' },
    pupilNo: 'Pupil number', cakeNo: 'Cake number', orderNo: 'Order number', rowNo: 'Row',
    sheetLab: 'The bake sale sheet', oldLab: 'The old sheet',

    data: {
      pupils: [{ id: 1, n: 'Sarah Murphy', f: '9B' }, { id: 2, n: 'Jack Byrne', f: '9A' }, { id: 3, n: 'Aoife Kelly', f: '9C' }, { id: 4, n: 'Sam Murphy', f: '9A' }],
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
      newOrder: { pupil: 5, cake: 3, q: 2 }, breakForm: '9B', breakPupil: 2, linkOrders: [8, 9], pointAt: [{ id: 4, c: 1 }, { id: 2, c: 1 }],
      sortPairs: [[1, 4, 'price'], [1, 3, 'price'], [1, 6, 'form'], [4, 8, 'name']],
      parts: [{ tab: 'pupils', kind: 0, at: 2 }, { tab: 'cakes', kind: 1, at: 1 }, { tab: 'cakes', kind: 2, at: 0 }, { tab: 'cakes', kind: 0, at: 2 }, { tab: 'pupils', kind: 1, at: 2 }, { tab: 'pupils', kind: 2, at: 0 }],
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
        [{ n: 'Jack Byrne', id: 2 }, { n: 'Jack Byrne', id: 5 }], [{ n: 'S. Murphy', id: 1 }, { n: 'Sarah Murphy', id: 1 }],
        [{ n: 'Jack Byrne' }, { n: 'Jack Byrne' }], [{ n: 'S. Murphy' }, { n: 'Sam Murphy' }],
        [{ n: 'Sarah M.', id: 1 }, { n: 'Sam Murphy', id: 4 }], [{ n: 'Aoife Kelly', id: 3 }, { n: 'A. Kelly', id: 3 }],
        [{ n: 'J. Byrne', id: 5 }, { n: 'Jack Byrne', id: 5 }], [{ n: 'S. Murphy' }, { n: 'S. Murphy' }]
      ],
      addNotes: [{ who: 'Sam Murphy', what: 'Brownie', q: 6, qOpts: [4, 6, 9] }, { who: 'Aoife Kelly', what: 'Flapjack', q: 2, qOpts: [2, 3, 10] }, { who: 'Niamh Daly', form: '9B', what: 'Cupcake', q: 5, qOpts: [1, 5, 11] }],
      bad: { heads: ['Pupil number', 'First name', 'Surname', 'Form', 'Date of birth'],
        rows: [['1', 'Cara', 'Quinn', '9A', '14 March 2014'], ['2', 'Liam', 'Doherty', '9B', '2 September 2013'], ['3', 'Cara', 'Magee', '9B', '30 January 2014'],
          ['4', 'Ronan', 'Quinn', '9A', '14 March 2014'], ['5', 'Erin', 'Hughes', '9C', '9 October 2013'], ['6', 'Liam', 'Burns', '9C', '21 May 2014']] },
      helpers: { heads: ['Helper', 'Form', 'Stall', 'Room', 'Hours'],
        people: [{ n: 'Orla Burns', f: '9A', alt: 'O. Burns' }, { n: 'Finn Daly', f: '9B', alt: 'F. Daly' }, { n: 'Maya Chen', f: '9C', alt: 'M. Chen' }, { n: 'Conor Hughes', f: '9A', alt: 'C. Hughes' }],
        stalls: [{ n: 'Cakes', room: 'Room 12' }, { n: 'Games', room: 'Hall' }, { n: 'Books', room: 'Room 7' }],
        rows: [[0, 0, 2], [1, 1, 1], [2, 0, 2], [0, 2, 1], [3, 1, 2], [1, 2, 1]] },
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
      help: ['Row 1 is Sarah Murphy. It is bright.', 'Look for her name typed a different way.', 'Click that row.'],
      yes: 'Yes. That is Sarah, typed a different way.', sam: 'That is Sam Murphy. He is a different pupil.', other: 'That order is from a different pupil.', first: 'That row is already counted.',
      bigEnd: 'Sarah was right. She ordered 24 cupcakes.', sayEnd: 'Her name was typed three different ways.'
    },
    about: {
      kicker: 'Today', lines: ['Sarah was typed three different ways.', 'Today you find out why that goes wrong.', 'Then you rebuild it as tables that link together.'],
      job: 'Click Start.', help: ['Read the three lines.', 'Click Start.']
    },

    /* ---------- Part 1: spot the faults, then break the sheet herself ---------- */
    faults: {
      say: 'These three rows are all Sarah Murphy.', countAt: 'Faults found: {n} of 4',
      job: 'Click the four cells that do not match row 1.',
      help: ['Row 1 is right. Compare the other two with it.', 'Go along a row, one cell at a time.', 'Click a cell that is different.'],
      yesName: 'Yes. Her name is typed a different way.', yesPrice: 'Yes. A cupcake costs £1.50, not £1.60.', yesForm: 'Yes. Sarah is in 9B, not 9C.',
      same: 'That cell matches row 1.', many: 'Orders can be different sizes. That is fine.', row1: 'Row 1 is the right one. Check the other two.',
      hint: 'Look in the {c} column.', marked: 'One faulty cell is marked for you.',
      didLab: 'What the faults did', didName: 'Her 24 cupcakes looked like 10.', didPrice: 'She was charged 80p too much.', didForm: 'Her cakes went to 9C.',
      bigEnd: 'Four faults in two rows.', sayEnd: 'The sheet stores her details again in every order.'
    },
    breakit: {
      big: 'Jack Byrne moves to form 9B.', say: 'Change his form on the sheet.',
      job: 'Click a form to change it. Then click Ask the sheet.',
      help: ['Find every row for Jack Byrne.', 'Click the form in each one.', 'Click Ask the sheet.'],
      ask: 'Ask the sheet', askQ: 'Which form is Jack Byrne in?',
      none: 'No form has changed yet.', already: 'That row already says 9B.',
      other: 'You also moved {n}. Click that form again to undo it.',
      halfAt: 'The sheet says {a}.', halfSay: 'It cannot tell you which one is true.', marked: 'The form you missed is marked for you.',
      bigEnd: 'The sheet says 9B.', sayEnd: 'His form is typed in two rows. That is redundant data.', sayEnd2: 'Miss one and they disagree. That is inconsistent data.'
    },
    sort: {
      r: 'Redundant data', i: 'Inconsistent data', rSay: 'Redundant data: the same fact stored twice.', iSay: 'Inconsistent data: two copies that do not agree.',
      job: 'Choose a kind for every card. Then click Check.',
      help: ['Read the two cells on a card.', 'The same? Click Redundant data.', 'Different? Click Inconsistent data.'],
      whyR: 'Both cells say the same thing.', whyI: 'The two cells are different.',
      scoreAt: 'Right first go: {n} of 4', fix: 'Change the marked cards. Then click Check again.',
      nudge: 'Same in both cells is redundant. Different is inconsistent.',
      bigEnd: 'This sheet types the same facts again and again.', sayEnd: 'That is how two copies ended up disagreeing.'
    },

    /* ---------- Part 2: build the tables, then clean them ---------- */
    split: { no: 'Not there.', told: 'It goes in the {t} table.', empty: 'No headings yet' },
    build: {
      say: 'One sheet is doing three jobs. Split it your way.',
      job0: 'Click a heading. Then click the table it belongs in.', job1: 'Now click the table this heading belongs in.', jobB: 'Click Build it to see your tables.', jobFix: 'Read what went wrong. Then click Change my tables.',
      help: ['Click one heading.', 'Is it about a pupil, a cake or an order?', 'Click that table.'],
      helpB: ['Every heading has a table now.', 'Click Build it.'], helpFix: ['Read what went wrong.', 'Click Change my tables.', 'Move that heading to a different table.'],
      go: 'Build it', change: 'Change my tables', rowsAt: '{n} rows',
      one: 'That is the sheet you started with.', oneSay: 'Use all three tables.',
      again: '{h} is typed again in every order.', againSay: 'It could go wrong the same way again.',
      rows: '{h} does not describe a {t}.', rowsSay: 'Your {T} table has {n} rows.', things: { pupils: 'pupil', cakes: 'cake' },
      home: '{h} belongs in the {t} table.',
      bigEnd: 'Three tables. Each one is about one thing.', sayEnd: 'They are built from the real sheet.', sayEnd2: 'Some rows are still wrong. You fix them next.'
    },
    merge: {
      say: 'Your Pupils table has six rows. There are only four pupils.', countAt: 'Rows in Pupils: {n}',
      job: 'Click two rows that are the same pupil.',
      help: ['Sarah Murphy is typed three ways.', 'Click one of her rows.', 'Click another of her rows.'],
      ok: 'Merged. Those two rows were one pupil.', sam: 'That is Sam Murphy. He would get the bill for Sarah.', no: 'Those are two different pupils.', marked: 'Two of her rows are marked for you.',
      say2: 'Your Cakes table has two prices for a cupcake.', say2b: 'Four orders said £1.50. One said £1.60.',
      job2: 'Click the cupcake row with the wrong price.',
      help2: ['A cupcake costs £1.50.', 'Find the cupcake row that says £1.60.', 'Click that row.'],
      keep: 'Then every cupcake costs £1.60. Sarah would pay £38.40.', once: 'That cake is only in the table once.',
      bigEnd: 'Four pupils. Three cakes. Each one stored once.', sayEnd: 'Now nothing in these tables can disagree.'
    },
    point: {
      big: 'A record goes across. A field goes down.',
      jobAt: 'Click where the {r} record meets the {f} field.',
      help1At: 'Find {r}. That whole row is the record.', help2At: 'Find the {f} heading. That column is the field.', help3: 'Click the cell where the row and column cross.',
      noAt: 'That is the {r} record, in the {f} field.', okAt: 'Yes. {r} and {f} meet at {v}.',
      bigEnd: 'One cell is where a record meets a field.', sayEnd: 'Every table in a database is built this way.'
    },

    /* ---------- Part 3: link the tables ---------- */
    jack: {
      big: 'Another Jack Byrne joins the school.', noteLab: 'A new order', note: 'Jack Byrne wants 2 flapjacks.',
      job: 'Click the pupil this order belongs to.',
      help: ['Read the name on the order.', 'Find that name in the Pupils table.', 'Click the row you think it is.'],
      notJack: 'That pupil is not called Jack Byrne.',
      bigEnd: 'Nobody can tell. The note only says Jack Byrne.', sayEnd: 'So every pupil gets a number that never repeats.', sayEnd2: 'Cakes and orders get numbers too.'
    },
    link: {
      say: 'Orders 1 to 7 are linked already.', noteAt: 'The note for order {i}', notes: ['Aoife Kelly wants 4 brownies.', 'Jack Byrne in 9C wants 2 flapjacks.'],
      job: 'Click a pupil number and a cake number. Then click Save order.',
      help: ['Read the name on the note.', 'Click the number for that pupil.', 'Do the same for the cake. Click Save order.'],
      nowAt: 'Order {i} now says: {who}, {what}.', whoAt: '{n} in {f}', whatAt: '{q} × {c}', save: 'Save order',
      noPupil: '{n} would pay for this order.', noTwin: 'That is Jack Byrne in 9A. The note says 9C.', noCake: 'The note does not say {c}.',
      nudge: 'Find the name in the Pupils table. Its number is beside it.', nudgeCake: 'Find the cake in the Cakes table. Its number is beside it.', ok: 'Saved. Order {i} is linked.',
      bigEnd: 'Nine orders. No name is typed twice.'
    },
    key: {
      big: 'A key field is different in every record.',
      job: 'In the Pupils table, click the key field heading.',
      help: ['Look down each column of the Pupils table.', 'Find the one where nothing repeats.', 'Click its heading.'],
      noN: 'Two pupils are called Jack Byrne.', noF: 'Form repeats. Two pupils are in 9A and two in 9C.',
      bigEnd: 'Pupil number is the key field.', sayEnd: 'It finds one pupil, every time.', sayEnd2: 'Cake number and order number are key fields too.'
    },

    /* ---------- Part 4: test it ---------- */
    bill: {
      stem: 'Work out the bill for Sarah, in pounds.', say: 'Sarah is pupil 1. A cupcake is cake 1.',
      how: 'Add her three orders. Then multiply by £1.50.', work: '10 + 8 + 6 = 24 cupcakes. 24 × £1.50 = £36.',
      help: ['Find the orders for pupil 1.', 'Add them. Multiply by the cupcake price.', 'Type the answer. Click Check.'],
      sayEnd: 'The old sheet charged her £36.80.'
    },
    guess: {
      big: 'Cupcakes go up to £1.75.', stem: 'On the old sheet, how many cells must change?', optAt: '{n} cells', opt1: '1 cell',
      job: 'Click your best guess.', help: ['Look at the old sheet.', 'Count the rows that sell a cupcake.', 'Click that number.']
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
      job: 'Now the database. Click the cupcake price in the Cakes table.', help: ['The price is stored in one table only.', 'Find Cupcake in the Cakes table.', 'Click its price.'],
      noCake: 'That is not the cupcake.', noOrders: 'The price is not stored in Orders.', noPupils: 'The price is not stored in Pupils.',
      bigEnd: 'One cell. Every bill is worked out again.', sayEnd: 'The new bill for Sarah: 24 cupcakes × £1.75 = £42.',
      billsLab: 'Every bill, before and now', billHeads: ['Bill before', 'Bill now']
    },
    out: {
      big: 'You fixed the bake sale.', say: 'Each fact is stored once, so nothing can disagree.', say2: 'Key fields link the tables.', fgAt: 'Right first go: {n} of {m}',
      job: 'Click Next for more to try.', help: ['The main part is finished.', 'Click Next.']
    },

    /* ---------- More to try ---------- */
    x: {
      job: 'Choose something to try.', help: ['Click any box to open it.', 'You can come back to this list at any time.'],
      back: 'Back to the list', again: 'Go again', doneTag: 'Done', bestAt: 'Best: {s} seconds',
      tiles: [
        { id: 'parts', t: 'Field, record or table?', d: 'Name the bright part of a table. Six rounds.' },
        { id: 'findkey', t: 'Find the key', d: 'Three new tables. Find the key field in each.' },
        { id: 'library', t: 'Sort the library', d: 'Split a library sheet into three tables.' },
        { id: 'once', t: 'Change it once', d: 'Count the cells that change. Old sheet or new tables?' },
        { id: 'follow', t: 'Follow the link', d: 'Answer five questions by following the numbers.' },
        { id: 'same', t: 'Same pupil?', d: 'Eight pairs of orders. Same pupil or not?' },
        { id: 'add', t: 'Add an order', d: 'Three new orders arrive. Add them the right way.' },
        { id: 'badkeys', t: 'Bad keys', d: 'Test five fields. Could each one be the key field?' },
        { id: 'helpers', t: 'Festival helpers', d: 'Find three wrong cells. A new sheet every time.' },
        { id: 'own', t: 'Your own table', d: 'Design a table and choose its key field.' }
      ],
      jobEnd: 'Click Go again, or click Back to the list.', helpEnd: ['Click Go again for another try.', 'Or click Back to the list.']
    },
    parts: {
      count: 'Round {i} of 6', ask: 'What is the bright part?', opts: ['A field', 'A record', 'A table'],
      means: ['A field is one column.', 'A record is one row.', 'A table is the whole set of rows.'],
      job: 'Look at the bright part. Click its name.', help: ['A field is one column.', 'A record is one row.', 'A table is all of it.'],
      nextRound: 'Next round', end: 'You named {n} of 6 at the first try.'
    },
    findkey: {
      count: 'Table {i} of 3', names: ['Library books', 'Pets at the vet', 'Cars in the car park'],
      job: 'Click the heading that could be the key field.', help: ['A key field never repeats.', 'Look down each column for a repeat.', 'Click the heading with no repeats.'],
      no: 'Not that one. Two rows say {v}.', yes: 'Yes. Every {w} is different.', nextTable: 'Next table', end: 'You found all three key fields.'
    },
    library: {
      say: 'A library keeps one sheet for every loan.', job0: 'Click a heading. Then click the table it belongs in.', job1: 'Now click the table this heading belongs in.',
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
      end: 'You got {r} of 5 right by following the numbers.'
    },
    same: {
      count: 'Pair {i} of 8', orderLab: 'An order from', numAt: 'Pupil number {n}', noNum: 'No pupil number',
      opts: ['Same pupil', 'Different pupils', 'Cannot tell'],
      why: ['Same pupil. The pupil numbers match.', 'Different pupils. The pupil numbers are different.', 'You cannot tell. There is no pupil number.'],
      job: 'Are these two orders from the same pupil? Click one.', help: ['Look for a pupil number on each order.', 'The same number means the same pupil.', 'No number? Then you cannot tell.'],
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
      help: ['Look down the bright column.', 'Click two cells that say the same thing.', 'None the same? Click No two rows match.'],
      yes: 'Yes. Two rows say {v}.', so: '{h} is a bad key field.', good: 'Right. Every pupil number is different.', goodSo: 'Pupil number is a good key field.',
      noPair: 'Those two are different. Look again.', noNone: 'Not yet. Two rows do match. Look again.',
      nextField: 'Next field', end: 'Four bad key fields and one good one.'
    },
    helpers: {
      listLab: 'These lists are right', sheetLab: 'The helpers sheet', helperLab: 'Helpers', stallLab: 'Stalls', countAt: 'Wrong cells found: {n} of 3',
      job: 'Click the three cells that do not match the lists.', help: ['The two small lists are right.', 'Check one row of the sheet against them.', 'Click a cell that is different.'],
      yes: 'Yes. That cell does not match the lists.', no: 'That cell matches the lists.', hours: 'Hours are different for every job. That is fine.', marked: 'One wrong cell is marked for you.',
      end: 'You found all three wrong cells in {s} seconds.', end1: 'You found all three wrong cells in 1 second.', endBest: 'That is your best time.'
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
    words: { minsLeft: '{m} minutes of the lesson left', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
