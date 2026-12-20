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
      machineRows: 5, secret: ['heart', 'house', 'face'],
      /* 8 by 8 pictures in one bit: 0 white, 1 black */
      pics1: {
        heart: ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'],
        house: ['00011000', '00111100', '01111110', '11111111', '01000010', '01011010', '01011010', '01111110'],
        face: ['00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100']
      },
      /* the three orders: the fewest squares across, the fewest bits and the most bytes each customer accepts (0 = no limit) */
      jobs: [{ minAcross: 40, minBits: 4, max: 2000 }, { minAcross: 160, minBits: 8, max: 30000 }, { minAcross: 320, minBits: 24, max: 0 }],
      hintAfter: 2, tellAfter: 3, kb: 1000,
      draw: { side: 12, bits: 3 },
      mix: { step: 51, targets: [[255, 255, 0], [255, 153, 0], [102, 204, 255]] },
      golf: [800, 6400, 25600],
      rungs: { from: 2, to: 8 },
      fix: ['mush', 'fish', 'toad'], fixRowAfter: 2,
      beat: { secs: 60, pics: ['mush', 'fish', 'toad'] },
      zoom: { side: 12, min: 1, max: 8 }
    },

    hook: {
      say0: 'This photograph is only {a} squares across.', ask: 'What is it?', sharper: 'Sharper',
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
      say1: 'Each number painted one square. One square is one pixel.', nextLab: 'Paint the rest'
    },
    paint: {
      job0: 'Click a colour. Then click squares to paint them.', job1: 'Paint rows 6, 7 and 8 from the number sheet.',
      help: ['Click a colour. Its number is on it.', 'Find that number in rows 6 to 8.', 'Click the same squares in the picture.'],
      jobFull: 'Every square is painted. Click Check.', helpFull: ['Click Check to test your painting.'],
      noCol: 'Click a colour first.',
      bad: '{n} squares do not match their numbers. They are marked.', bad1: 'One square does not match its number. It is marked.',
      jobBad: 'Paint the marked squares again. Then click Check.', helpBad: ['A marked square shows the number it needs.', 'Click that colour. Then click the square.', 'Click Check.'],
      big: 'You painted {n} pixels from numbers.', say: 'A computer stores a photograph this way.'
    },
    bits: {
      cap: 'Four colours: 2 bits for each pixel',
      q: 'There are 64 pixels. Each uses 2 bits. How many bits altogether?', a: 128, how: 'Multiply 64 by 2.', work: '64 × 2 = 128',
      ok: 'Right. 64 × 2 = 128 bits.'
    },
    look: {
      say0: 'This is the full photograph.', job0: 'Drag the slider left to 20 squares across.', help0: ['Drag the slider to the left.', 'Stop at 20 squares across.'],
      say1: 'The toad is still there. The fine detail is gone.', idea: 'The number of pixels in a picture is its resolution.'
    },
    count: {
      q: 'This picture is 20 pixels across and 20 down. How many pixels altogether?', a: 400, how: 'Multiply 20 by 20.', work: '20 × 20 = 400',
      ok: 'Right. 20 × 20 = 400 pixels.'
    },
    double: {
      job: 'Click the answer you think is right.', help: ['Read the question.', 'Look at both pictures.', 'Click the answer you think is right.'], help2: ['Read the question.', 'Think of 20 across, then 40 across.', 'Click the answer you think is right.'],
      capA: '20 across: 400 pixels', capB: '40 across: how many pixels?',
      qs: [
        { stem: 'The first picture is 20 pixels across and has 400 pixels. The second is 40 pixels across. How many pixels has it?', pic: 'pair',
          options: ['1,600 pixels', '800 pixels', '440 pixels', '4,000 pixels'], explain: 'It is 40 across and 40 down. 40 × 40 = 1,600.' },
        { stem: 'You double the pixels across and down. What happens to the number of pixels?',
          options: ['There are 4 times as many', 'There are 2 times as many', 'There are 8 times as many', 'The number stays the same'], explain: 'Twice as many across and twice as many down makes 4 times.' },
        { stem: 'Fewer pixels leave out fine detail. Which job can live without that detail?',
          options: ['A tiny icon on a phone', 'A poster for the corridor', 'A photograph in a frame', 'A map with small street names'], explain: 'An icon is shown tiny. Nobody would see the extra detail.' }
      ]
    },
    detail: {
      kicker: 'The big idea', lines: ['A picture with fewer pixels leaves out fine detail.', 'Leaving out detail you do not need is called abstraction.'],
      job: 'Read the idea. Then click Next.', help: ['Read the two lines.', 'Click Next.']
    },
    depth: {
      say0: 'Each pixel here can be one of millions of colours.', job0: 'Drag the slider left to 1 bit for each pixel.', help0: ['Drag the slider to the left.', 'Stop at 1 bit for each pixel.'],
      say1: 'With 1 bit, each pixel has only 2 colours.', idea: 'The bits for each pixel are called the colour depth.'
    },
    ladder: {
      headBits: 'Bits for each pixel', headCols: 'Colours',
      q: 'Each extra bit doubles the colours. How many colours do 4 bits give?', a: 16, how: 'Double 8.', work: '8 × 2 = 16',
      ok: 'Right. 4 bits give 16 colours. 8 bits give 256 colours.'
    },
    size: {
      qa: { q: 'A picture has 400 pixels. Each uses 4 bits. How many bits altogether?', a: 1600, how: 'Multiply 400 by 4.', work: '400 × 4 = 1,600', ok: 'Right. The picture is stored in 1,600 bits.' },
      qb: { q: 'There are 8 bits in a byte. How many bytes is 1,600 bits?', a: 200, how: 'Divide 1,600 by 8.', work: '1,600 ÷ 8 = 200', ok: 'Right. The file is 200 bytes.' },
      nextQ: 'Next question', say: 'Big files are counted in kilobytes. 1 KB is about 1,000 bytes.', idea: 'File size = pixels × bits for each pixel.'
    },
    brief: {
      kicker: 'The Pixel Factory', lines: ['Three customers want this photograph.', 'Each one needs different settings.', 'Send each customer a picture that fits.'],
      go: 'First order', job: 'Read the note. Then click First order.', help: ['Read the three lines.', 'Click First order.']
    },
    job: {
      count: 'Order {i} of 3', needs: 'The customer needs', labAcross: 'Squares across', labBits: 'Bits for each pixel',
      list: [
        { name: 'An app icon', needs: ['The phone shows this icon 40 pixels across.', 'It needs 16 colours. The limit is 2,000 bytes.'],
          blur: 'Too few pixels. The phone shows it 40 pixels across.', flat: 'Too few colours. The icon needs 16.', big: 'Too big. The limit is 2,000 bytes.', ok: 'The icon is clear and the file is tiny.' },
        { name: 'A website picture', needs: ['The page shows this picture 160 pixels across.', 'It needs 256 colours. The limit is 30,000 bytes.'],
          blur: 'Too few pixels. The page shows it 160 pixels across.', flat: 'Too few colours. The picture needs 256.', big: 'Too big. The limit is 30,000 bytes.', ok: 'The picture is sharp and the page loads fast.' },
        { name: 'A corridor poster', needs: ['This poster is one metre wide.', 'Give it all the detail and colour you can.'],
          blur: 'Too few pixels. A big poster shows every square.', flat: 'Too few colours. A big print needs them all.', big: '', ok: 'A big print needs every pixel and every colour.' }
      ],
      limit: 'Limit: {n} bytes', noLimit: 'No limit',
      job0: 'Set both sliders. Then click Send it.', help: ['Read what the customer needs.', 'Drag both sliders. Watch the file size.', 'Click Send it.'],
      send: 'Send it', sending: 'Sending…', sent: 'The customer is happy.', back: 'The customer sent it back.',
      jobBad: 'Read what went wrong. Change the sliders. Click Send it.',
      hint: 'Use at least {a} squares across and at least {b} bits.', tell: 'One answer that works: {a} across and {b} bits.',
      nextOrder: 'Next order', lastOrder: 'Finish the orders'
    },
    out: {
      big: 'All three orders are filled.', say: 'You sent {n} pictures to fill 3 orders.', sayBest: 'Every picture was right first time.',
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
      job0: 'Find the pixel that does not match its number. Click it.', help0: ['Check the picture against the sheet, row by row.', 'Click the square that does not match.'],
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
    words: { minsLeft: '{m} minutes of the lesson left', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
