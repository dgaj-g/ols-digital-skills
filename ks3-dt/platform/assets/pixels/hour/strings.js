/* J1 Lesson 8, Pixel Factory: every word the pupil reads and every number the lesson uses.
   Laws: a job line and a sentence are 14 words or fewer. A help step is 10 words or fewer. Help has one to three steps.
   UK spelling. "Click", because pupils use a mouse. Quiz questions list the right answer first; the page shuffles them. */
(function (g) {
  g.STRINGS = {
    title: 'Pixel Factory',
    helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips: ['Start', 'Paint by numbers', 'Fewer squares', 'Colours', 'Right for the job', 'More to try', 'End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result',
    helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    tagChoose: 'Choose one', tagPress: 'Click this', tagDrag: 'Drag this', tagType: 'Type here', tagPaint: 'Click a square',
    next: 'Next', start: 'Start', check: 'Check',
    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}',
      jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    readOn: { job: 'Read the new line. Then click {b}.', help: ['Read the new line on the screen.', 'Click {b}.'] },
    typed: { lab: 'Your answer', job: 'Type your answer. Then click Check.', readQ: 'Read the question.', doIt: 'Type your answer. Click Check.',
      no: 'Not yet.', told: 'Here is the working.', answer: 'The answer is {a}.' },
    colours: ['Green', 'Black', 'Orange', 'White'],
    colours8: ['White', 'Black', 'Red', 'Yellow', 'Green', 'Blue', 'Orange', 'Brown'],
    rowLab: 'Row {r}', sheetLab: 'The number sheet', picLab: 'The picture', keyLab: 'What each number means',
    acrossAt: '{a} squares across: {p} pixels', bitsAt: '{b} bits for each pixel: {c} colours', bitAt: '1 bit for each pixel: 2 colours',
    sizeAt: 'File size: {n} bytes', kbAt: 'File size: {n} bytes (about {k} KB)',

    /* every number the lesson uses. The engine works out the rest. */
    data: {
      across: [20, 40, 80, 160, 320], bits: [1, 2, 4, 8, 24], hook: [5, 10, 20, 40, 80], full: 320, manyColours: 'over 16 million',
      key: ['#2E8B4A', '#14181A', '#F28C1E', '#FFFFFF'],
      key8: ['#FFFFFF', '#14181A', '#E5392F', '#F2C230', '#2E9E5B', '#2F6FDE', '#F28C1E', '#7A4A21'],
      /* 8 by 8 pictures in four colours: 0 green, 1 black, 2 orange, 3 white */
      pics4: {
        toad: ['00000000', '02200220', '23122312', '22222222', '22222222', '21222212', '02111120', '00233200'],
        mush: ['00111100', '01223210', '12322221', '12222321', '11111111', '00133100', '00133100', '00111100'],
        fish: ['00000000', '20022200', '22222220', '22223120', '22222220', '20022200', '00000000', '00000000']
      },
      /* trick 1: each eye is two squares (white, then its black pupil); shut means both are the skin number */
      wink: { eyes: [[17, 18], [21, 22]], skin: '2' },
      /* trick 2: the eight colours she can give a number; the key starts as the first four */
      recolour: { cols: ['#2E8B4A', '#14181A', '#F28C1E', '#FFFFFF', '#E5392F', '#F2C230', '#2F6FDE', '#7A4A21'], start: [0, 1, 2, 3], skin: 2, leaf: 0 }, secret: ['heart', 'house', 'face'],
      /* 8 by 8 pictures in one bit: 0 white, 1 black */
      pics1: {
        heart: ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'],
        house: ['00011000', '00111100', '01111110', '11111111', '01000010', '01011010', '01011010', '01111110'],
        face: ['00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100']
      },
      /* the three orders. Orders 1 and 2: the bits the colours need, the most bytes, and the sharpest toad that then fits.
         Order 3 (best): any toad that fits and that no other fitting toad beats on both sliders; tell = the stops shown after too many tries */
      jobs: [{ minAcross: 40, minBits: 4, max: 2000 }, { minAcross: 160, minBits: 8, max: 30000 }, { max: 5000, best: true, tell: [2, 2] }],
      hintAfter: 2, tellAfter: 3, kb: 1000,
      /* the pixel budget: three free orders, the helper's order (the slider is locked) and the customer's order (pick the pixels) */
      budget: [{ n: 400, start: 2 }, { n: 1600, start: 0 }, { n: 3200, lock: 80 }, { order: 320, opts: [51200, 64000, 102400, 320000] }],
      /* which file is bigger: each round is two toads, [squares across, bits] */
      weigh: [{ l: [80, 4], r: [80, 8] }, { l: [40, 24], r: [80, 4] }, { l: [80, 2], r: [40, 8] }],
      draw: { side: 12, bits: 3 },
      mix: { step: 51, targets: [[255, 255, 0], [255, 153, 0], [102, 204, 255]] },
      golf: [800, 6400, 25600],
      rungs: { from: 2, to: 8 },
      fix: ['mush', 'fish', 'toad'], fixRowAfter: 2,
      beat: { secs: 60, pics: ['mush', 'fish', 'toad'] },
      zoom: { side: 12, min: 1, max: 8 }
    },

    hook: {
      say0: 'This photograph is only {a} squares across.', ask: 'What is it?', sharper: 'Sharper', sum: '{a} across and {a} down makes {p} squares.',
      names: ['A toad on a leaf', 'A goldfish in a pond', 'An orange on grass', 'A fox in a field'],
      job0: 'Click Sharper until you can name the picture.', help0: ['Click Sharper to add more squares.', 'Click a name when you know what it is.'],
      jobMax: 'Click the name of the picture.', helpMax: ['Look at the shape and the colours.', 'Click the name that fits.'],
      no: 'Not that one. Click Sharper and look again.', noMax: 'Not that one. Look again.',
      big: 'You named it with only {p} squares.', say1: 'The full photograph has {full} squares.',
      credit: 'Golden toad. Photograph: Charles H. Smith, U.S. Fish and Wildlife Service.'
    },
    about: {
      kicker: 'Today', lines: ['A screen picture is a grid of squares.', 'Each square is one pixel, stored as a number.', 'Today you run the Pixel Factory.'],
      job: 'Click Start.', help: ['Read the three lines.', 'Click Start.']
    },
    run: {
      say0: 'This sheet of numbers is a picture.', go: 'Start the machine', busy: 'Painting…',
      job0: 'Click Start the machine.', help0: ['The machine paints one square for each number.', 'Click Start the machine.'],
      say1: 'Each number painted one square. One square is one pixel.', nextLab: 'Change the numbers'
    },
    trick: {
      count: 'Trick {i} of 2', reset: 'Start again', tagNum: 'Click a number',
      wink: {
        say: ['Make the toad wink.', 'Shut one eye: turn its white and black squares orange.'],
        job: 'Click a number on the sheet to change it.', jobTry: 'Click Check when one eye is shut.',
        help: ['Number 2 is orange skin. It covers an eye up.', 'Each eye is a 3 and 1 in row 3.', 'Click both numbers of one eye until they say 2.'],
        other: 'You changed {n} squares that are not an eye. They are marked.', other1: 'You changed one square that is not an eye. It is marked.',
        jobOther: 'Click Start again. Then change one eye only.', helpOther: ['Click Start again.', 'Change only the 3 and 1 of one eye.', 'Click Check.'],
        both: 'Both eyes are shut. That toad is asleep.', bothSay: 'A wink shuts one eye only.', two: 'You changed both eyes.', twoSay: 'A wink shuts one eye only.',
        half: 'Half of that eye still shows.', halfSay: 'An eye is two squares. Make both number 2.',
        col: 'That eye is the wrong colour.', colSay: 'The skin of the toad is number 2.',
        hint: 'The eyes are in row 3. Each is a 3 and a 1.', tell: 'In row 3, change a 3 and the 1 beside it to 2.',
        big: 'The toad winked.', ok: 'You changed 2 numbers, so 2 pixels changed.', next: 'Next trick'
      },
      key: {
        say: ['The customer wants a toad that is not orange.', 'Change the key. The numbers stay the same.'],
        job0: 'Click a number in the key.', job1: 'Click a new colour for number {k}.', jobTry: 'Click Check, or change another number.',
        help0: ['Find the colour of the toad in the key.', 'Click its number.'], help1: ['Click a colour under New colour.', 'Watch the picture change.', 'Then click Check.'], helpTry: ['Click Check to show the customer.'],
        labKey: 'The key', labCols: 'New colour for number {k}', labCols0: 'New colour', names: ['Green', 'Black', 'Orange', 'White', 'Red', 'Yellow', 'Blue', 'Brown'],
        still: 'The toad is still orange.', stillSay: 'The skin of the toad is number 2. Change that one.',
        gone: 'The toad has vanished.', goneSay: 'Its skin is now the same colour as the leaf.',
        clash: 'Part of the toad has vanished.', clashSay: 'Two numbers now mean the same colour.',
        big: 'A {c} toad.', ok: '{n} squares changed colour. No number on the sheet changed.', idea: 'The key says what colour each number means.'
      }
    },
    budget: {
      count: 'Order {i} of 4', has: 'The machine has {n} pixels.', pick: 'Pick the sharpest toad it can finish.',
      job: 'Click a size for the machine to paint.', jobOut: 'Click a smaller size.', jobFit: 'Click a sharper size, or keep this one.',
      help: ['Multiply across by down to find the pixels.', 'Click a size the machine can finish.'],
      helpOut: ['The toad needed too many pixels.', 'Click a smaller size.'],
      helpFit: ['Click a bigger size to try it.', 'Or click Keep this one.'],
      left: 'Pixels left: {n}', rows: 'Rows painted: {r} of {a}', paint: 'Paint it', painting: 'Painting…',
      headAcross: 'Squares across × squares down', tag: '{a} × {a}', price: '{p} pixels', priceNo: '? pixels',
      out: 'The machine ran out.', outSum: '{a} across needs {a} × {a} = {p} pixels. You had {n}.',
      hint: 'Multiply across by down. Keep it at {n} or under.', tell: 'Click the size {a} × {a}.',
      fit: 'It fits, with {n} pixels left over.', fitMore: 'A sharper toad would fit too.', keep: 'Keep this one',
      best: 'The sharpest toad the machine could finish.', bestSum: '{a} × {a} = {p} pixels.', next: 'Next order',
      idea0: 'A picture with fewer pixels leaves out fine detail.', idea1: 'Leaving out detail you do not need is called abstraction.',
      boss: {
        say: ['This toad must be 80 across, not 40.', 'Your helper orders twice the pixels, 3,200. Is that enough?'], job: 'Click Paint it to find out.', help: ['Click Paint it.', 'Watch how far down the machine gets.'],
        half: 'The machine stopped half way.', cap: '3,200 pixels painted 40 of the 80 rows.',
        q: 'How many pixels does 80 across and 80 down need?', a: 6400, how: 'Multiply 80 by 80.', work: '80 × 80 = 6,400', ok: 'Right. 80 × 80 = 6,400 pixels.',
        idea: 'Twice as many across and down needs 4 times the pixels.'
      },
      order: {
        say: ['The customer wants the full photograph, 320 across and 320 down.', 'Order the pixels for it.'], job: 'Click the number of pixels to order.', jobBad: 'Click a different number of pixels.',
        help: ['Multiply 320 by 320.', 'Click the button with that number.'], opt: '{n} pixels',
        short: 'The machine ran out after {r} of 320 rows.', waste: 'It is painted, but {n} pixels were wasted.', hint: 'Multiply 320 by 320.',
        ok: 'Right. 320 × 320 = 102,400 pixels.', idea: 'The number of pixels in a picture is its resolution.', score: 'You got {n} of 4 orders right first go.'
      }
    },
    paints: {
      count: 'Colours unlocked: {n} of {of}', labSw: 'Switches', swLab: 'Switch {i}', chainBits: 'Bits', chainCols: 'Colours',
      help: ['Click a switch to change it.', 'Try every pattern of 0 and 1.'], link: '{b} bits',
      one: { say: ['One bit is one switch. It is 0 or 1.', 'Each pattern unlocks one colour.'], job: 'Click the switch to find both patterns.', ok: '1 bit gives 2 patterns, so 2 colours.', next: 'Add a switch' },
      two: { say: ['Two bits are two switches.', 'Find every pattern to paint the toad.'], job: 'Click the switches to find all four patterns.', ok: '2 bits give 4 patterns, so 4 colours.', next: 'Add a switch' },
      bet3: { q: '3 switches. How many colours will they unlock?', bits: 3, a: 8, opts: [5, 6, 8, 9], after: 'Each extra bit doubles the colours.' },
      bet8: { q: 'A photograph can use 8 bits. How many colours is that?', bits: 8, a: 256, opts: [32, 64, 128, 256], after: 'Each extra bit doubled the colours again.' },
      jobBet: 'Click the number you think is right.', helpBet: ['Look at how the colours grew.', 'Click the number you think is right.'], optAt: '{n} colours',
      won: 'You guessed right. {b} bits give {a} colours.', lost: 'You said {n}. The machine found {a}.',
      four: { q: '3 bits gave 8 colours. How many colours do 4 bits give?', a: 16, how: 'Double 8.', work: '8 × 2 = 16', ok: 'Right. 8 × 2 = 16 colours.' },
      all: {
        say: ['Each pixel here uses 8 bits. It can be one of 256 colours.', 'A camera uses 24 bits for each pixel.'], job: 'Click the button to switch on all 24 bits.', help: ['Click Switch on all 24 bits.'],
        go: 'Switch on all 24 bits', big: 'Over 16 million colours.', idea: 'The bits for each pixel are called the colour depth.', score: 'Guesses right: {n} of 2'
      }
    },
    weigh: {
      count: 'Round {i} of 3', q: 'Which file is bigger?', intro: 'File sizes are counted in bytes. A byte is 8 bits.',
      capA: 'Toad A', capB: 'Toad B', same: 'The same', picAt: '{a} across, {b} bits for each pixel',
      job: 'Click the file you think is bigger.', help: ['Each file is pixels × bits.', 'More pixels or more bits makes it bigger.', 'Click the one you think is bigger.'],
      sum: '{p} pixels × {b} bits ÷ 8', bytes: '{n} bytes',
      won: 'You were right.', lost: 'Not this time.', isSame: 'They are exactly the same size.', bigger: '{x} is the bigger file.',
      after: ['Same pixels, twice the bits. Twice the file.', 'The blurry toad is bigger. Its 24 bits cost more.', 'Toad B has a quarter of the pixels, but four times the bits.'],
      next: 'Next round', score: 'Rounds you got right: {n} of 3',
      end: { say: 'Big files are counted in kilobytes. 1 KB is about 1,000 bytes.', idea: 'File size in bytes = pixels × bits for each pixel ÷ 8.', sum: 'The full toad: {p} × {b} ÷ 8 = {n} bytes.' }
    },
    job: {
      count: 'Order {i} of 3', needs: 'The customer needs', labAcross: 'Squares across', labBits: 'Bits for each pixel', starsWhy: '3 stars if it is right first time. You lose a star each time it comes back.',
      list: [
        { name: 'A phone icon', needs: ['The icon needs 16 colours.', 'Send the sharpest toad under 2,000 bytes.'],
          blur: 'A sharper toad fits under 2,000 bytes.', flat: 'Too few colours. The icon needs 16.', big: 'Too big. The limit is 2,000 bytes.', ok: 'A clear icon in a tiny file.',
          help: ['16 colours need 4 bits.', 'Too big? Drag Squares across left until it fits.', 'Click Send it.'] },
        { name: 'A website picture', needs: ['The page needs 256 colours.', 'Send the sharpest toad under 30,000 bytes.'],
          blur: 'A sharper toad fits under 30,000 bytes.', flat: 'Too few colours. The page needs 256.', big: 'Too big. The limit is 30,000 bytes.', ok: 'Sharp, full of colour, and the page loads fast.',
          help: ['256 colours need 8 bits.', 'Drag Squares across right. Stop before you pass the limit.', 'Click Send it.'] },
        { name: 'An old phone', needs: ['This old phone holds only 5,000 bytes.', 'Send the best toad that fits. You choose how.'],
          big: 'Too big. The phone holds 5,000 bytes.', beaten: 'It fits, but a better toad fits too.',
          oks: ['Lovely colours, but blurry. Like a painting.', 'A fair toad. Some detail and some colour.', 'Very sharp, but only 2 colours. Like a newspaper.'],
          caps: ['Most colours', 'Some of both', 'Most squares'],
          help: ['Too big? Drag a slider left until the file fits.', 'It fits? Drag one right, one stop at a time.', 'Click Send it.'] }
      ],
      limit: 'Limit: {n} bytes',
      job0: 'Set both sliders. Then click Send it.',
      send: 'Send it', sending: 'Sending…', sent: 'The customer is happy.', back: 'The customer sent it back.',
      jobBad: 'Read what went wrong. Change the sliders. Click Send it.',
      hint: 'With {b} bits, {a} squares across is the sharpest that fits.', hintBest: 'You can still move one slider right and stay under 5,000 bytes. Try each one.', hintBig: 'Drag a slider left until the file fits.',
      starsAria: '{n} of 3 stars', tell: 'One answer that works: {a} across and {b} bits.',
      nextOrder: 'Next order', lastOrder: 'Finish the orders'
    },
    out: {
      big: 'All three orders are filled.', say: 'Your factory earned {n} of 9 stars.', sayBest: 'Nine stars out of nine. Every picture was right first time.',
      labThree: 'Three toads fit the old phone best. Yours is marked.', labThree0: 'Three toads fit the old phone best.', yours: 'Yours',
      go: 'See more to try', job: 'Click See more to try.', help: ['The main lesson is done.', 'Click See more to try.']
    },

    x: {
      job: 'Choose something to try.', help: ['Click any box to open it.', 'You can come back to this list at any time.'],
      back: 'Back to the list', again: 'Go again', doneTag: 'Done', best: 'Best: {n} of 64 pixels',
      tiles: [
        { id: 'beat', t: 'Beat the clock', d: 'Paint a picture from its numbers in 60 seconds.' },
        { id: 'secret', t: 'Secret pictures', d: 'Three pictures hidden in rows of 0 and 1.' },
        { id: 'mix', t: 'Colour mixer', d: 'Mix red, green and blue light to match a colour.' },
        { id: 'golf', t: 'Hit the size', d: 'Make a file of an exact size. Then find another way.' },
        { id: 'fix', t: 'Fix the picture', d: 'One pixel is wrong. Find it and put it right.' },
        { id: 'draw', t: 'Draw your own', d: 'Paint your own picture. Watch its numbers grow.' },
        { id: 'rungs', t: 'Bits and colours', d: 'Climb from 1 bit to 8 bits. Double every time.' },
        { id: 'zoom', t: 'Stretch it', d: 'Make two pictures bigger. Only one stays sharp.' },
        { id: 'sums', t: 'How many pixels?', d: 'Five sums about pixels, bits and bytes.' },
        { id: 'which', t: 'Which settings?', d: 'Six jobs. Choose the settings that fit each one.' }
      ],
      jobEnd: 'Click Go again, or click Back to the list.', helpEnd: ['Click Go again for another try.', 'Or click Back to the list.']
    },
    beat: {
      say0: 'Paint the whole picture from its number sheet.', go: 'Start the clock',
      job0: 'Click Start the clock.', help0: ['You have 60 seconds.', 'Click Start the clock.'],
      job1: 'Click a colour. Then click every square with that number.', help1: ['Click a colour. Its number is on it.', 'Click each square with that number.', 'Click Done when it is finished.'],
      left: '{s} seconds left', left1: '1 second left', done: 'Done',
      end: 'You painted {n} of 64 pixels right.', endAll: 'All 64 pixels right, with {s} seconds left.', endAll1: 'All 64 pixels right, with 1 second left.'
    },
    secret: {
      count: 'Picture {i} of 3', say0: 'A 1 is a black square. A 0 stays white.',
      job: 'Click every square that has a 1 on the sheet.', help: ['Read one row of the number sheet.', 'Click the squares where that row has a 1.', 'Do every row. Then click Check.'],
      bad: '{n} squares do not match the sheet. They are marked.', bad1: 'One square does not match the sheet. It is marked.',
      names: { heart: 'It is a heart.', house: 'It is a house.', face: 'It is a smiley face.' },
      ok: 'Each pixel used only 1 bit.', nextPic: 'Next picture', done: 'Done', end: 'You found all three secret pictures.'
    },
    mix: {
      count: 'Colour {i} of 3', labTarget: 'Match this colour', labYours: 'Your colour', chan: ['Red', 'Green', 'Blue'],
      say0: 'A screen mixes red, green and blue light.',
      job: 'Drag the three sliders to match the colour. Then click Check.', help: ['Each slider sets one light from 0 to 255.', 'Drag the sliders. Watch your colour change.', 'Click Check. It says which light to change.'],
      low: '{c} is too low.', high: '{c} is too high.', okC: '{c} is right.',
      ok: 'Matched. Three numbers make one colour.', nextCol: 'Next colour', done: 'Done',
      end: 'Each number from 0 to 255 takes 8 bits. Three numbers take 24 bits.'
    },
    golf: {
      count: 'Size {i} of 3', target: 'Make a file of exactly {n} bytes.', other: 'Now make {n} bytes a different way.',
      job: 'Drag both sliders to hit the size. Then click Check.', help: ['Watch the file size under the picture.', 'More squares or more bits make it bigger.', 'Click Check when the size matches.'],
      no: 'Not {n} bytes yet. Change a slider.', same: 'That is the way you used before. Find another.',
      ok1: 'Right. That is one way.', ok2: 'Right. Different settings can make the same file size.',
      nextWay: 'Find another way', nextSize: 'Next size', done: 'Done', end: 'You hit every size two ways.'
    },
    fix: {
      count: 'Picture {i} of 3', say0: 'One pixel does not match the number sheet.',
      job0: 'Find the pixel that does not match its number. Click it.', help0: ['Each number on the sheet means one colour.', 'Look along row 1. Does each square match its number?', 'Then try row 2. Click the square that is wrong.'],
      no: 'That square matches its number. Look again.', row: 'Look in row {r}.',
      found: 'Found it. Now click the colour the sheet asks for.', job1: 'Click the colour that the sheet asks for.', help1: ['Find the marked square on the number sheet.', 'Click the colour with that number.'],
      noCol: 'Not that colour. Read the number on the sheet.',
      ok: 'Fixed. Every pixel now matches its number.', nextPic: 'Next picture', done: 'Done', end: 'You fixed all three pictures.'
    },
    draw: {
      job: 'Click a colour. Then click squares to paint your picture.', help: ['Click a colour.', 'Click or drag across the squares.', 'Click Show the numbers to see your sheet.'],
      show: 'Show the numbers', hide: 'Hide the numbers', clear: 'Start again',
      sum: '144 pixels × 3 bits = 432 bits. That is 54 bytes.', note: 'Eight colours need 3 bits for each pixel.'
    },
    rungs: {
      rowBits: '{b} bits', rowBit: '1 bit', rowCols: '{c} colours',
      ask: 'How many colours do {b} bits give?',
      job: 'Click the number of colours for the next step.', help: ['Each extra bit doubles the colours.', 'Double the last number in the table.', 'Click that number.'],
      no: 'Not that one. Double {n}.', end: '8 bits give 256 colours: one byte a pixel.', bonus: '24 bits give over 16 million colours.'
    },
    zoom: {
      labA: 'Stored as pixels', labB: 'Stored as drawing instructions', at: '{z} times bigger', at1: 'Its first size',
      say0: 'Both circles start the same size.', job0: 'Drag the slider all the way to the right.', help0: ['Drag the slider to the right.', 'Watch the edges of both circles.'],
      say1: 'The pixels grew into big blocks. The drawing was made again, sharp.', names: 'A pixel picture is a bitmap. A drawn one is a vector.',
      job: 'Click the answer you think is right.', help: ['Read the question.', 'Think about the two circles.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'Which picture stays sharp when you make it bigger?', options: ['The one stored as drawing instructions', 'The one stored as pixels', 'Both stay sharp', 'Neither stays sharp'], explain: 'The instructions are drawn again at the new size.' },
        { stem: 'A logo goes on a pen and on a bus. How should it be stored?', options: ['As drawing instructions', 'As a few big pixels', 'As a 1 bit picture', 'As a small photograph'], explain: 'Instructions can be drawn at any size and stay sharp.' }
      ],
      end: 'You got {n} of 2 right.'
    },
    sums: {
      count: 'Sum {i} of 5',
      qs: [
        { q: 'A picture is 10 pixels across and 10 pixels down. How many pixels is that?', a: 100, how: 'Multiply 10 by 10.', work: '10 × 10 = 100', ok: 'Right. It has 100 pixels.' },
        { q: 'A picture is 30 pixels across and 20 pixels down. How many pixels is that?', a: 600, how: 'Multiply 30 by 20.', work: '30 × 20 = 600', ok: 'Right. It has 600 pixels.' },
        { q: 'A picture has 100 pixels. Each pixel uses 4 bits. How many bits is that?', a: 400, how: 'Multiply 100 by 4.', work: '100 × 4 = 400', ok: 'Right. It uses 400 bits.' },
        { q: 'A picture uses 800 bits. There are 8 bits in a byte. How many bytes is that?', a: 100, how: 'Divide 800 by 8.', work: '800 ÷ 8 = 100', ok: 'Right. It uses 100 bytes.' },
        { q: 'A picture has 50 pixels. Each pixel uses 8 bits. How many bytes is that?', a: 50, how: '8 bits make 1 byte for each pixel.', work: '50 × 1 = 50', ok: 'Right. One byte for each pixel makes 50 bytes.' }
      ],
      nextSum: 'Next sum', done: 'Done', end: 'You finished all five sums.'
    },
    which: {
      job: 'Click the answer you think is right.', help: ['Read the job.', 'Think about detail, colours and file size.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'A black and white code for a phone to scan. Which settings fit?', options: ['Few pixels and 1 bit for each pixel', 'Many pixels and 24 bits for each pixel', 'Few pixels and 24 bits for each pixel', 'Many pixels and 8 bits for each pixel'], explain: 'Black and white is 2 colours. 1 bit is enough.' },
        { stem: 'A class photograph to print and frame. Which settings fit?', options: ['Many pixels and 24 bits for each pixel', 'Few pixels and 1 bit for each pixel', 'Few pixels and 24 bits for each pixel', 'Many pixels and 1 bit for each pixel'], explain: 'People look closely at a print. It needs detail and many colours.' },
        { stem: 'A tiny smiley shown inside a message. Which settings fit?', options: ['Few pixels and a few bits for each pixel', 'Many pixels and 24 bits for each pixel', 'Many pixels and 1 bit for each pixel', 'As many pixels as the camera can take'], explain: 'It is shown tiny. Nobody would see extra pixels.' },
        { stem: 'A picture has 256 colours. How many bits does each pixel need?', options: ['8 bits', '4 bits', '16 bits', '256 bits'], explain: '8 bits give 256 colours. Each extra bit doubles the colours.' },
        { stem: 'A website picture loads too slowly. What is the best fix?', options: ['Use fewer pixels', 'Use more pixels', 'Use more bits for each pixel', 'Make the screen brighter'], explain: 'Fewer pixels make a smaller file. A smaller file loads faster.' },
        { stem: 'Two pictures have the same number of pixels. Which file is bigger?', options: ['The one with more bits for each pixel', 'The one with fewer colours', 'The one that is black and white', 'They are always the same size'], explain: 'File size is pixels multiplied by bits for each pixel.' }
      ],
      end: 'You got {n} of 6 right.'
    },

    end: {
      job: 'Answer five questions about today.', help: ['Read the question at the top.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'What is a pixel?', options: ['One small square of a picture, with one colour', 'A kind of file that stores music', 'The cable that joins a screen to a computer', 'A number that counts the files on a computer'],
          explain: 'A picture is a grid of small squares. Each square is a pixel.' },
        { stem: 'A picture is 30 pixels across and 10 pixels down. How many pixels has it?', options: ['300', '40', '3,010', '30'],
          explain: 'Multiply across by down. 30 × 10 = 300.' },
        { stem: 'Each pixel in a picture uses 1 bit. How many colours can the picture have?', options: ['2 colours', '1 colour', '8 colours', '16 colours'],
          explain: 'One bit is 0 or 1. That gives 2 colours.' },
        { stem: 'You halve the pixels across and down. What happens to the file size?', options: ['It drops to a quarter', 'It drops to a half', 'It stays the same', 'It doubles'],
          explain: 'Half as many across and half as many down leaves a quarter.' },
        { stem: 'Photo A is 4,000 by 3,000 pixels with millions of colours. Photo B is 400 by 300 pixels with 16 colours. Which file is larger?',
          options: ['Photo A, by a long way', 'Photo B, by a long way', 'They are the same size', 'Nobody can tell without opening them'],
          explain: 'Photo A has far more pixels and more bits for each pixel.' }
      ],
      toFelt: 'Next',
      feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can explain what a pixel is.', 'I can say how resolution affects file size.', 'I can pick sensible image settings for a real job.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
