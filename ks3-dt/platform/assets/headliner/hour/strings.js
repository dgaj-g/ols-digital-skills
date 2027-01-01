/* THE HEADLINER — every user-facing string in the hour. Final wording lives HERE; the spec quotes this file.
   Rules: ≤14 words a sentence (DFM 292), ≤40 prose words a screen, plain words first then the technical word (DFM 335),
   full descriptive sentences, a number never without its thing (DFM 294). Keys are stable: the cold reads name them. */
(function (g) {
  g.S = {
    lesson: { title: 'The Headliner', strip: 'J2 · Lesson 6 · The Headliner', slot: 'Festival Planner' },
    chapters: [
      { id: 'donow', label: 'Warm up', min: 5 },
      { id: 'open', label: 'The job', min: 3 },
      { id: 'c1', label: '1 · The grid', min: 7 },
      { id: 'c2', label: '2 · The copy', min: 9 },
      { id: 'c3', label: '3 · The decision', min: 7 },
      { id: 'c4', label: '4 · The call', min: 8 },
      { id: 'c5', label: '5 · Pin a box', min: 9 },
      { id: 'poster', label: 'The festival poster', min: 3 },
      { id: 'close', label: 'Finish', min: 8 }
    ],
    common: { ifNoQuotes: 'Words inside an IF need quote marks round them, like "Book her". Numbers and box names do not.', noEq: 'Put = at the start of the sum. Without =, the box shows your typing, not the answer.', fillEmptyOne: '{boxes} is still empty. Drag the square down to {to}, or press Fill down.', fillEmptyMany: '{boxes} are still empty. Drag the square down to {to}, or press Fill down.', next: 'Next', start: 'Start', check: 'Check', fill: 'Fill down', fillPick: 'Click {from} first. Then press Fill down.', fillNow: '{from} is right. Now press Fill down to copy it down to {to}.', back: 'Back', hint: 'Give me a hint', hint2: 'Another hint', hint3: 'Show me the answer', gotIt: 'Got it', tryAgain: 'Try again', skip: 'I know this. Skip.', watched: 'I have read this. Now I will try.', youAreHere: 'You are here', partOf: 'Part {n} of {total}', minsLeft: 'Minutes left in this hour: {m}', pause: 'Pause', paused: 'Paused. Nothing is lost. Press Pause again to carry on.', welcomeBack: 'Welcome back. You were on {where}. Your sheet is exactly as you left it.', welcomeWhere: { donow: 'the Do now questions', open: 'the screen called The job', poster: 'the festival poster', close: 'the last part' }, outOfTime: 'Time is nearly up. Finish this part. Then press Finish in the row of parts at the top. The other parts stay open for next time.', xp: '+{n} points', done: 'Done', lighter: 'This computer shows the lesson in a simpler way.', nextTime: 'Next time', soundOn: 'Sound is on', soundOff: 'Sound is off', doneWhen: 'This part is done when {what}.' },
    donow: { kicker: 'Warm up', intro: 'Here are five questions from earlier lessons. Click the answer you think is right.', progress: 'Question {n} of 5', right: 'Right.', wrong: 'Not that one. The right answer is shown.', finish: 'The warm-up is done. Now for today’s job.', button: 'On to the job' },
    opening: {
      kicker: 'J2 · Lesson 6',
      line1: 'Today you make a computer do your sums.',
      line2: 'Change one number and it redoes every sum.',
      line3: 'People plan whole festivals like this.',
      button: 'Show me the job'
    },
    story: {
      kicker: '7:02 pm · a message',
      from: 'Aoife · Lumen festival',
      b1: 'Hi! I am Aoife from the Lumen festival. Our planner’s laptop has stopped working.',
      b2: 'The money plan was on it. Tickets go on sale at 8 tonight.',
      b3: 'Ivy Rain is the headliner, the main act. By 8 her manager needs a yes or no. Can we afford her?',
      readAll: 'Read them all',
      reply: 'Reply: Send me the numbers',
      numbersKicker: '7:03 pm · the numbers',
      numbersIntro: 'Here is everything I know.',
      numbers: ['Tickets: 1,200 at £25 each', 'Car parking: 300 cars at £5 each', 'T-shirts: 400 at £12 each', 'Stage and lights: £14,000', 'Toilets and fences: £6,000', 'Ivy Rain’s fee: £18,000'],
      numbersButton: 'Open the plan'
    },
    tour: {
      kicker: 'A quick look round',
      s1: 'This grid is a sheet. Every box has a name. This one is B3: column B, row 3. Letters run along the top. Numbers run down the side.',
      s2: 'This is the sum bar, also called the formula bar. Type sums here. A sum starts with = so the computer works it out.',
      s3: 'Press Enter. The box then shows the answer, not the sum you typed.',
      done: 'Start part 1'
    },
    sheet: { formulaBar: 'Sum bar', locked: 'This box is not yours to change', tabPlan: 'Plan', tabMerch: 'Shop', plan: { A2: 'Thing', B2: 'How many', C2: 'Each £', D2: 'Total £', A3: 'Tickets', A4: 'Car parking', A5: 'T-shirts', A6: 'Money in', A8: 'Stage and lights', A9: 'Toilets and fences', A10: 'Ivy Rain’s fee', A11: 'Money out', A12: 'Profit', A13: 'Book her?' }, merch: { A1: 'VAT rate', A2: 'Item', B2: 'Price £', C2: 'With VAT £', A3: 'T-shirt', A4: 'Hoodie', A5: 'Tote bag', A6: 'Poster' } },
    c1: {
      title: 'Part 1 · The grid',
      goal: 'In this part you make one box do one sum. It is done when D3 shows the ticket money.',
      show1: 'Here is how it works. B3 holds the number of tickets, 1,200. C3 holds the price of each ticket, £25. To get the ticket money, multiply B3 by C3. The * key means times.',
      showDemo: '=B3*C3',
      show2: 'If you type this sum in D3 and press Enter, D3 will show 30,000. The sum stays in the Sum bar. D3 shows only the answer.',
      ask: 'Your turn. Click D3, type =B3*C3 and press Enter.',
      h1: 'Click D3 first. Then type the = sign.',
      h2: 'After the =, type B3, then *, then C3.',
      h3: 'Type exactly this, then press Enter:',
      h3code: '=B3*C3',
      judge: { empty: 'D3 is still empty. Click it, type the sum, press Enter.', typed: 'The number is right, but you typed it. Type a sum instead. Start with =, then the box names.', error: 'The computer cannot read that sum. Check the = and the box names.', wrong: 'That sum gives the wrong number. Multiply tickets by price: B3 * C3.', 'no-follow': 'The number is right, but your sum does not use B3 and C3. Type =B3*C3. Then D3 changes whenever B3 or C3 changes.', ok: 'D3 works out 30,000. That is £30,000 of ticket money.' },
      trickKicker: '7:09 pm · Aoife',
      trick: 'Sorry! Tickets are 1,300, not 1,200. Can you change it?',
      predict: 'Guess first. After B3 becomes 1,300, what will D3 show?',
      predictOptions: ['32,500', '30,000', '31,300'],
      predictRight: 'Yes. 1,300 times 25 is 32,500. Click Next. Then change B3 and watch D3.',
      predictWrong: 'Not that one. 1,300 times 25 is 32,500. Click Next. Then change B3 and watch D3.',
      change: 'Click B3, type 1300 and press Enter.',
      changeJudge: { ok: 'D3 changed on its own. You never touched it.', no: 'B3 is not 1,300 yet. Click it, type 1300, press Enter.' },
      back: 'Aoife again. The 1,200 tickets were right after all. Sorry! Change B3 back to 1200.',
      backJudge: { ok: 'D3 is back to 30,000. Every box that uses B3 changes when B3 changes.', no: 'B3 is not 1,200 yet. Click it, type 1200, press Enter.' },
      doneLine: 'Part 1 is done. Your sum changes when the numbers change.'
    },
    c2: {
      title: 'Part 2 · The copy',
      goal: 'In this part you copy a sum down and add things up. It is done when D12 shows the profit. Profit is the money left after everything is paid.',
      show1: 'D4 and D5 need the same sum as D3. They use the numbers one row lower.',
      show2: 'When you click D3, a little square shows at its bottom right corner. On the next screen you will drag that square down to D5.',
      show3: 'Dragging the square copies the sum. D4 will get =B4*C4. The box names move down one row too.',
      ask: 'Click D3. Then drag its little square down to D5, or click Fill down.',
      h1: 'Click D3. The small square sits at its bottom right corner.',
      h2: 'Press and hold the left mouse button on the square. Drag down over D4 and D5. Then let go.',
      h3: 'Click D3, then press Fill down. It does the drag for you.',
      judge: { empty: 'D3 is empty. Click D3 and type the sum first, then drag it down.', ok: 'D4 shows £1,500 for car parking and D5 shows £4,800 for T-shirts. One copy made both sums.', 'fill-wobble': 'D4 or D5 shows the wrong number. Click D3, then drag the square down again, or press Fill down.', typed: 'You typed a number into D4 or D5. Click D3, then drag the square down or press Fill down.' },
      ask2: 'D6 is the money in. Add the three totals: type =D3+D4+D5.',
      h2_1: 'Click D6. Type the = sign. Then type the three box names, with a + between each one.',
      h2_2: 'The three boxes are D3, D4 and D5.',
      h2_3: 'Type exactly this, then press Enter:',
      h2_3code: '=D3+D4+D5',
      judge2: { empty: 'D6 is still empty.', typed: 'The number is right, but you typed it. Type a sum, so it changes when the boxes change.', error: 'The computer cannot read that sum. Check the = and the box names.', wrong: 'That gives the wrong total. Add D3, D4 and D5.', 'no-follow': 'The number is right, but the boxes are wrong. Add D3, D4 and D5.', ok: '£36,300 is coming in. A shorter way is =SUM(D3:D5). It adds every box from D3 to D5.' },
      ask3: 'D11 is the money out. Add D8, D9 and D10 in D11, with + or SUM.',
      h3_1: 'Click D11 and start with =.',
      h3_2: 'Type either =D8+D9+D10 or =SUM(D8:D10). Both work.',
      h3_3: 'Type exactly this, then press Enter:',
      h3_3code: '=D8+D9+D10',
      judge3: { empty: 'D11 is still empty.', typed: 'The number is right, but you typed it. Type a sum instead.', error: 'The computer cannot read that sum. Check the = and the box names.', wrong: 'That gives the wrong total. Add D8, D9 and D10.', 'no-follow': 'The number is right, but the boxes are wrong. Add D8, D9 and D10.', ok: 'The money out is £38,000. Next, work out the profit. Aoife is waiting for it.' },
      ask4: 'D12 is the profit: money in take away money out. Write that sum.',
      h4_1: 'Profit is D6 minus D11. Minus is the - key.',
      h4_2: 'Type the = sign, then D6. After that, type the - sign and then D11.',
      h4_3: 'Type exactly this, then press Enter:',
      h4_3code: '=D6-D11',
      judge4: { empty: 'D12 is still empty.', typed: 'The number is right, but you typed it. Type a sum instead.', error: 'The computer cannot read that sum. Check the = and the box names.', wrong: 'That is not the profit. Take D11 away from D6: D6 - D11.', 'no-follow': 'The number is right, but the boxes are wrong. Use D6 and D11.', ok: 'D12 shows minus £1,700. The festival would lose money if it booked Ivy Rain.' },
      aoifeKicker: '7:18 pm · Aoife',
      aoife: 'Minus £1,700? Oh no. Hold on, I need to think. Don’t go anywhere.',
      doneLine: 'Part 2 is done. Every total changes when its numbers change.'
    },
    c3: {
      title: 'Part 3 · The decision',
      goal: 'In this part the sheet answers a yes-or-no question by itself. It is done when D13 shows words.',
      show1: 'IF is a kind of sum that asks a question. Then it picks which words to show.',
      showDemo: '=IF(B3>1000,"Big night","Quiet night")',
      show2: 'This is only an example, so do not type it. The > sign means "more than". So the sum asks: is B3 more than 1,000? It is, so a box with this sum would show Big night.',
      show3: 'Three things go in the brackets. First the question. Then the words for yes. Then the words for no.',
      ask: 'Click D13 and write an IF sum. If the profit is more than 0, it must show Book her. Otherwise it must show Not yet.',
      h1: 'Type =IF( to start. Then type the question D12>0. Then type a comma.',
      h2: 'Next type "Book her" in quote marks, then a comma. Then type "Not yet" in quote marks. Last, type a closing bracket.',
      h3: 'Type exactly this, then press Enter:',
      h3code: '=IF(D12>0,"Book her","Not yet")',
      judge: { empty: 'D13 is still empty.', typed: 'You typed the words. Use an IF sum instead, so the words change when the numbers change.', error: 'The computer cannot read that. Check the brackets, commas and quote marks.', wrong: 'It says Book her, but the profit is below zero. Check the order: yes words first, then no words.', 'no-follow': 'The words show correctly now, but the question does not use D12, the profit. Use D12>0 as the question, so the words change when the profit changes.', ok: 'D13 says Not yet. The sheet made its first decision. It will change when the numbers do.' },
      doneLine: 'Part 3 is done. The sheet can answer Aoife now. She is ringing you.'
    },
    c4: {
      title: 'Part 4 · The call',
      goal: 'In this part Aoife asks three questions on the phone. You get 90 seconds for each. It is done when she has three answers.',
      ring: 'Aoife is calling',
      pickUp: 'Answer the call',
      intro: 'I have three questions from Ivy Rain’s manager. You get 90 seconds for each one. If time runs out, I will ask it again. The second time, there is no clock.',
      timer: '{s} seconds left',
      q: [
        { ask: 'If we charge £30 a ticket, do we make money?', predict: 'What do you think, before you try?', change: 'Change C3 to 30, then read D13.', hint: 'Click C3. Type 30 and press Enter. Then look at D13 at the bottom of the sheet. Book her means yes. Not yet means no.', yes: 'Tell her: yes, we make money', no: 'Tell her: no, we lose money', right: 'yes', line: 'At £30 the profit is £4,300, and D13 says Book her.' },
        { ask: 'Ivy Rain’s manager says only 1,000 tickets sell at £30. Do we still make money?', predict: 'What do you think, before you try?', change: 'Change B3 to 1000, then read D13.', hint: 'Click B3. Type 1000 and press Enter. Then look at D13 at the bottom of the sheet. Book her means yes. Not yet means no.', yes: 'Tell her: yes, we still make money', no: 'Tell her: no, we lose money', right: 'no', line: 'The profit is minus £1,700 again. 1,000 tickets at £30 earn the same as 1,200 at £25.' },
        { ask: 'Last one. If 1,100 tickets sell at £32, do we make money?', predict: 'What do you think, before you try?', change: 'Change B3 to 1100 and C3 to 32, then read D13.', hint: 'Click B3, type 1100 and press Enter. Click C3, type 32 and press Enter. Then look at D13. Book her means yes. Not yet means no.', yes: 'Tell her: yes, we make money', no: 'Tell her: no, we lose money', right: 'yes', line: 'The profit is £3,500, so D13 says Book her. Aoife is cheering down the phone.' }
      ],
      predictYes: 'Yes', predictNo: 'No',
      predictedRight: 'Your guess was right. The sheet agrees.', predictedWrong: 'The sheet shows something different from your guess. Checking was a good idea.',
      notYet: 'D13 does not show the answer yet. Make the change that the question asks for. Then read D13 again.',
      wrongAnswer: 'Read D13 again. Your answer does not match it.',
      timeout: 'Time ran out and the call ended. Aoife rings back with the same question. There is no clock this time.',
      hintsOpen: 'You can ask for hints now. If you need one, click Give me a hint.',
      doneLine: 'Part 4 is done. Aoife has her three answers.'
    },
    c5: {
      title: 'Part 5 · Pin a box',
      goal: 'In this part you add VAT, a tax, to the shop prices. It is done when one box changes every price.',
      intro1: 'This is the Shop tab. It holds what we sell. VAT is a tax added to every price.',
      intro2: 'The VAT rate is in B1. Today it is 0.2, which means 20%. It can change later.',
      show1: 'The new price is the old price plus the tax. The tax is 0.2 of the price. Look at 1 + 0.2. The 1 stands for the old price. The 0.2 stands for the tax. For the T-shirt, the sum in C3 is =B3*(1+B1).',
      showDemo: '=B3*(1+B1)',
      ask: 'Click C3 and type the T-shirt sum: =B3*(1+B1). Press Enter.',
      h1: 'Click C3, then type = and B3.',
      h2: 'Then type *, then (1+B1) with the brackets.',
      h3: 'Type exactly this, then press Enter:',
      h3code: '=B3*(1+B1)',
      judge: { empty: 'C3 is still empty.', typed: 'The number is right, but you typed it. Type a sum instead.', error: 'The computer cannot read that. Check the brackets.', wrong: 'That is not £14.40. Multiply the price by (1 + rate): B3*(1+B1).', 'no-follow': 'The number is right, but the boxes are wrong. Use B3 and B1.', ok: 'C3 shows £14.40 for a T-shirt. Now fill it down to C6 for the other items.' },
      ask2: 'Click C3. Drag its little square down to C6, or click Fill down.',
      wobble: 'C4 shows #VALUE!. This means its sum used a word. C5 and C6 are wrong too. Their sums used a price as the VAT rate.',
      wobbleWhy1: 'Look at the Sum bar. The sum in C4 is =B4*(1+B2). Copying the sum down changed B1 to B2.',
      wobbleWhy2: 'But B2 is the word Price, not the rate. The rate must not move.',
      pin1: 'Pin the rate box so copies cannot move it. Write it as $B$1. The two $ signs are the pin.',
      pin2: 'A pinned box stays put when the sum is copied.',
      knew: 'You already pinned B1. Here is why it matters:',
      ask3: 'Click C3, type =B3*(1+$B$1), press Enter. Then click Fill down.',
      h3_1: 'To type a $ sign, hold down Shift and press 4.',
      h3_2: 'Put $ before the B and $ before the 1: $B$1.',
      h3_3: 'Type exactly this, press Enter, then Fill down:',
      h3_3code: '=B3*(1+$B$1)',
      judge3: { empty: 'C3 is still empty.', typed: 'You typed a number into one of the prices. Click C3, then fill down, so all four prices are sums.', error: 'The computer cannot read that. Check the brackets and the $ signs.', wrong: 'C3 is not £14.40. Check the brackets.', 'no-follow': 'The number is right, but C3 does not use both B3 and $B$1. Use B3 and $B$1, with both $ signs.', pinFirst: 'C3 shows the right price, but Fill down would move B1. Type the sum in C3 again with both $ signs: =B3*(1+$B$1).', 'fill-wobble': 'One of the rows below C3 is still wrong. Click C3 and check it says $B$1 with both $ signs. Then press Fill down again.', ok: 'The four prices are 14.40, 36.00, 9.60 and 6.00. All four use the one pinned box.' },
      whatifKicker: '7:31 pm · Aoife',
      whatif: 'VAT might go up to 25% next year. What would the hoodie cost?',
      predict: 'Guess first. After the VAT in B1 goes up to 25%, what will C4 show?',
      predictOptions: ['37.50', '36.00', '37.00'],
      predictRight: 'Yes. The hoodie costs £30. With VAT at 25%, you multiply the price by 1.25. £30 times 1.25 is £37.50. Click Next. Then change B1 and watch C4.',
      predictWrong: 'Not that one. The hoodie costs £30. With VAT at 25%, you multiply the price by 1.25. £30 times 1.25 is £37.50. Click Next. Then change B1 and watch C4.',
      change: 'Click B1, type 0.25 and press Enter.',
      changeJudge: { ok: 'Every price changed. One pinned box controls all of them.', no: 'B1 is not 0.25 yet. Click it, type 0.25, press Enter.', pct: 'Look at C4: the hoodie now costs £780. In B1, 20% is written 0.2, so 25% is written 0.25. Type 0.25 and press Enter.' },
      doneLine: 'Part 5 is done. You can pin a box with $ signs, and you know why it matters.'
    },
    poster: {
      title: 'Your poster',
      intro: 'Here is the night you made possible.',
      festival: 'Lumen', sub: 'One night of lanterns and music by the lough', headliner: 'Ivy Rain', tickets: 'Tickets £32', stamp: 'HEADLINER BOOKED',
      madeBy: 'Plan by you · {today}',
      rename: 'Rename the festival if you like',
      button: 'Finish the hour'
    },
    close: {
      badgesTitle: 'Badges earned',
      badges: [
        { id: 'sum-writer', name: 'Sum Writer', line: 'You wrote a sum with =.' },
        { id: 'the-copy', name: 'The Copy', line: 'You copied a sum down. The box names in it moved down too.' },
        { id: 'decider', name: 'Decider', line: 'The sheet chose with IF.' },
        { id: 'the-call', name: 'The Call', line: 'You answered three questions fast.' },
        { id: 'the-pin', name: 'The Pin', line: '$B$1 stayed put when copied.' }
      ],
      recapTitle: 'You can now',
      recap: ['Write a sum with = and box names.', 'Change a number and every sum that uses it changes too.', 'Fill a sum down, and the box names in it move down too.', 'IF makes a box pick words.', '$B$1 pins a box. Copies cannot move it.'],
      exitTitle: 'Last five questions',
      exitIntro: 'Five questions on today. Click the answer you think is right.',
      exit: [
        { stem: 'Which key starts a sum in a box?', options: ['=', '+', 'Enter'] },
        { stem: 'B3 holds 1,200 and C3 holds 25. What does =B3*C3 show?', options: ['30000', '1225', 'B3*C3'] },
        { stem: 'D3 holds =B3*C3. You fill it down one row. What does D4 read?', options: ['=B4*C4', '=B3*C3', '=B3*C4'] },
        { stem: 'What do the $ signs in $B$1 do?', options: ['Pin B1 in every copy', 'Turn B1 into money', 'Add VAT to B1'] },
        { stem: 'D12 is -1700. What does =IF(D12>0,"Book her","Not yet") show?', options: ['Not yet', 'Book her', '-1700'] }
      ],
      exitRight: 'Right.', exitWrong: 'Not that one. The right answer is shown.',
      feltTitle: 'How did it go?',
      feltIntro: 'Pick what is true for you.',
      felt: ['I can write a sum with box names.', 'I know why box names move when I fill down.', 'I know what $B$1 does.'],
      feltScale: ['Not yet', 'Nearly', 'Yes'],
      difficulty: 'How hard was today?', difficultyScale: ['Easy', 'About right', 'Hard'],
      comment: 'A note for your teacher',
      freeTitle: 'Free time', free: 'Try other acts. The Sunday Club costs £12,000. Marlow costs £9,000. Change D10 and watch D13.',
      end: 'The hour is over. Everything you made is saved.'
    }
  };
})(typeof window !== 'undefined' ? window : global);

/* Added 26 Oct 2026 after the first measured walk: a second test in Part 1, two predictions in Part 2, a live test of IF in Part 3, a second what-if in Part 5, and three free-time challenges. V104 (29 Nov): two more judged challenges, the fee and the T-shirts, so five in all. */
(function (S) {
  Object.assign(S.c1, { trick2: 'Here is one more change. The ticket price goes up to £30.', predict2: 'Guess first. After C3 becomes 30, what will D3 show?', predictOptions2: ['36,000', '30,000', '35,000', '1,230'], predictRight2: 'Yes. 1,200 times 30 is 36,000. Click Next. Then change C3 and watch D3.', predictWrong2: 'Not that one. D3 will show 36,000, because 1,200 times 30 is 36,000. Click Next. Then change C3 and watch D3.', change2: 'Click C3, type 30, press Enter.', changeJudge2: { ok: 'D3 jumped to 36,000. You changed one number and the sum did the rest.', no: 'C3 should hold 30. Click C3, type 30, press Enter.' }, back2: 'Put the price back. Click C3, type 25, press Enter.', backJudge2: { ok: 'D3 is back to 30,000. You changed two numbers and never typed the sum again.', no: 'C3 should say 25 again. Click C3, type 25, press Enter.' } });
  Object.assign(S.c2, { predictD6: 'Next you will add up all the money coming in. The total goes in D6. Guess first: 30,000 + 1,500 + 4,800 is…', predictD6Options: ['36,300', '35,300', '36,800', '31,500'], predictD6Right: 'Yes, the answer is 36,300. Click Next. Then type a sum in D6. The sum should make D6 show 36,300.', predictD6Wrong: 'The answer is 36,300. Click Next. Then type a sum in D6. The sum should make D6 show 36,300.', predictD12: 'Next you will work out the profit. Money in is 36,300 and money out is 38,000. Guess first: the profit will be…', predictD12Options: ['below zero', 'above zero', 'exactly zero'], predictD12Right: 'Yes. The money out is bigger than the money in. Click Next. Then type the sum in D12. Look for a minus sign in the answer.', predictD12Wrong: 'The money out is bigger than the money in, so profit is below zero. Click Next. Then type the sum in D12. Look for a minus sign in the answer.' });
  Object.assign(S.c3, { testKicker: 'Test it', test1: 'Wait. What if Ivy Rain’s fee were £9,000 instead of £18,000?', testPredict: 'Guess first. With a fee of £9,000, what will D13 say? Pick one.', testOptions: ['Book her', 'Not yet'], testRight: 'Yes. A cheaper fee leaves a profit above zero. Click Next. Then try the £9,000 fee yourself.', testWrong: 'A cheaper fee leaves a profit above zero, so D13 says Book her. Click Next. Then try the £9,000 fee yourself.', testChange: 'Click D10, type 9000, press Enter.', testChangeJudge: { ok: 'D12 is now 7,300 and D13 says Book her. You did not retype any sum.', no: 'D10 is not 9000 yet. Click D10, type 9000, press Enter.' }, testBack: 'Sadly her fee is £18,000 after all. Click D10, type 18000, press Enter.', testBackJudge: { ok: 'D13 says Not yet again. Your sheet now answers in words.', no: 'D10 is not 18000 yet. Click D10, type 18000, press Enter.' } });
  Object.assign(S.c5, { predict2: 'Next you will change the hoodie price in B4 to £40. Before you do, which boxes in column C will change?', predict2Options: ['C4 only', 'C3 to C6', 'C4 and C5', 'None'], predict2Right: 'Yes, only C4 changes. Each row uses its own price and the one pinned rate in B1.', predict2Wrong: 'Not that one. Only C4 changes. Each row uses its own price and the one pinned rate in B1.', change2: 'Click B4, type 40, press Enter.', change2Judge: { ok: 'C4 now shows 50.00. You changed one price, so only C4 changed.', no: 'B4 is not 40 yet. Click B4, type 40, press Enter.' } });
  Object.assign(S.close, { freeOf: 'Challenge {n} of {of}', wholeShirts: 'Type a whole number of T-shirts, such as 500.', wholePounds: 'For this challenge, use whole pounds only. For example, type 27, not 27.50.',
    setB3: 'First, B3 must say 1,200. Click B3, type 1200, press Enter.', setC3: 'First, C3 must say 25. Click C3, type 25, press Enter.', setD10: 'First, D10 must say 18,000. Click D10, type 18000, press Enter.',
    freeEnd: 'Everything you change is saved. Press Done when you finish.', helpBtn: 'Stuck? Show me', helpHow: 'Do this:', helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.', free: [
    { text: 'Find the lowest whole-pound ticket price that still books Ivy Rain. Keep 1,200 tickets in B3. Try prices in C3.', help: ['Type 25 in C3 and press Enter. D13 says Not yet.', 'Go up one pound each time. Watch D13 after each one.', 'Stop at the first price where D13 says Book her.'], ok: 'You found it. At £27 a ticket you book her, and £700 is left over.', over: 'At £{v} the sheet says Book her. Can a lower price still book her?', under: 'At £{v} the sheet does not say Book her yet. Try a price one pound higher.', },
    { text: 'Put the price back to £25. Now find the fewest tickets that still book her. Try numbers in B3.', help: ['Type 1300 in B3 and press Enter. D13 says Book her.', 'Now try fewer tickets, such as 1250. Watch D13.', 'If D13 says Not yet, try more tickets. If it says Book her, try fewer. Find the smallest number that still says Book her.'], ok: 'You found it. 1,269 tickets at £25 each book her.', over: 'With {v} tickets the sheet says Book her. Can fewer tickets still book her?', under: 'With {v} tickets the sheet does not say Book her yet. Try more tickets.', },
    { text: 'Ivy Rain will take a lower fee. Keep 1,200 tickets at £25. Find the highest fee in D10 that still books her.', help: ['Look at D12. It shows how far the profit is below or above zero.', 'If D12 is below zero, take that amount off the fee in D10. If D12 is above zero, add that amount to the fee.', 'Press Enter. If D13 says Not yet, take one more pound off the fee.'], ok: 'You found it. At £{v} she is booked, and £1 is left over.', over: 'At £{v} she is booked. Could you pay her a little more and still book her?', under: 'At £{v} D13 says Not yet. Try a lower fee. D12 shows how far off you are.', },
    { text: 'Put her fee back to £18,000. Keep 1,200 tickets at £25. Find the fewest T-shirts in B5 that still book her.', help: ['Look at D12. It shows how far the profit is from zero. Each T-shirt brings in £12. How many T-shirts make up the gap in D12?', 'If D12 is below zero, add that many T-shirts to B5. If D12 is above zero, take that many T-shirts off B5.', 'Press Enter. If D13 says Not yet, add one more T-shirt.'], ok: 'You found it. Sell {v} T-shirts and she is booked.', over: 'With {v} T-shirts she is booked. Can fewer T-shirts still book her?', under: 'With {v} T-shirts D13 says Not yet. Try more T-shirts.', },
    { text: 'You choose. Change any numbers, but keep D13 saying Book her. Then tell your teacher your plan.', help: ['Change one number, such as a price in column C.', 'Look at D13 after each change.', 'If it says Not yet, change another number to fix it.'] } ] });
})(window.S);

/* Deck, teacher brief and Do-Now pool items — added 26 Oct 2026 for the cold read. */
(function () {
  var S = window.S;
  S.deck = [
  {
    "id": "d1",
    "kind": "title",
    "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
    "heading": "The Headliner",
    "sub": "Today you make a computer do your sums for you. When one number changes, it redoes every sum on its own. People use spreadsheets to plan parties, trips and whole festivals.",
    "notes": "SAY: read the sentences on the slide aloud, once, then stop. Say nothing about what happens on screen. The hour is a surprise."
  },
  {
    "id": "d2",
    "kind": "bullets",
    "heading": "What you will do today",
    "bullets": [
      "Write a sum that uses box names, like =B3*C3.",
      "Change one number and watch every sum change.",
      "Copy a sum down a column.",
      "Make a box answer in words with IF.",
      "Pin a box with $ signs so it does not move when you copy a sum."
    ],
    "notes": "SAY: these are the five things. Do not explain them now. The screens teach them one at a time, with an example before every task."
  },
  {
    "id": "d3",
    "kind": "bullets",
    "heading": "Headphones on",
    "bullets": [
      "The hour has sound. Put your headphones on now.",
      "No headphones? Press the speaker button to turn sound off.",
      "Every sound also has its words on the screen. With the sound off, you can still read every word."
    ],
    "notes": "SAY: headphones on. If you have none, turn the sound off with the speaker button."
  },
  {
    "id": "d4",
    "kind": "bullets",
    "heading": "On your own",
    "bullets": [
      "You work through your own screens at your own pace.",
      "Stuck? Press Give me a hint. The last hint shows the exact sum.",
      "Hints never cost you anything."
    ],
    "notes": "SAY: this is your own hour. Stuck means press the hint button, not put your hand up."
  },
  {
    "id": "d5",
    "kind": "bullets",
    "heading": "Read every screen",
    "bullets": [
      "Every screen says what to do and when it is done.",
      "The strip at the top shows which part you are in.",
      "Lost? Read the screen again from the top."
    ],
    "notes": "SAY: nothing on these screens is decoration. Read every line."
  },
  {
    "id": "d6",
    "kind": "stop",
    "beacon": "1",
    "heading": "Start now",
    "bullets": [
      "Open the link and sign in with your school account.",
      "Start with the five warm-up questions.",
      "When a screen says Finish, you are done."
    ],
    "notes": "SAY: go. Leave the deck on this slide for the rest of the hour."
  },
  {
    "id": "d7",
    "kind": "bullets",
    "heading": "The last screens",
    "bullets": [
      "When you reach the badges, you are nearly finished.",
      "You answer five last questions about today. Then you fill in a short page about how it went.",
      "Press Finish. Everything you made is saved."
    ],
    "notes": "SAY: when you see your badges, you have about ten minutes left. Finish the last questions."
  },
  {
    "id": "d8",
    "kind": "closer",
    "heading": "Before you leave",
    "sub": "See you in a fortnight.",
    "bullets": [
      "Your work is saved. You have nothing to print.",
      "Finished early? The last screen offers more to try."
    ],
    "notes": "SAY: everything is saved. See you in a fortnight."
  }
];
  S.brief = {
  "purpose": [
    "Pupils learn to use a spreadsheet that works out the answers for them. They write a sum with box names, such as =B3*C3. They change one number and every sum that uses it changes. They fill down, which copies a sum down a column. They use IF to make a box answer in words. They pin a box by writing $B$1, so a copied sum keeps pointing at that box.",
    "Pupils make the money plan for a one-night festival. They decide whether the festival can afford to book the headliner, the main act, Ivy Rain. Once the headliner is booked, each pupil sees a poster. The poster stays on that pupil\'s screen. Nothing prints."
  ],
  "prepare": [
    {
      "title": "Nothing to print",
      "text": "Each pupil needs the link, signed in with the school account, and headphones if they have them. Put the slide deck on the board before the class starts."
    },
    {
      "title": "Do not give away the story",
      "text": "The slides do not mention Ivy Rain or the festival plan. Please do not describe what happens on the pupils’ screens. The pupils start with five warm-up questions. After them, the pupils’ first screen says what the hour is for. That screen uses the same words as slide 1."
    }
  ],
  "resources": [
    {
      "label": "The lesson",
      "what": "This is the pupils’ lesson, J2 Lesson 6, on the platform. Each pupil opens one link and signs in with the school account.",
      "href": ""
    },
    {
      "label": "The deck",
      "what": "The deck has eight slides. It does not tell the festival story. Slide 6 says Start now. Leave slide 6 on the board for the whole hour.",
      "href": ""
    }
  ],
  "runningTheHour": [
    {
      "part": "Do-Now · Slide 1",
      "mins": 5,
      "text": "The platform asks five questions from earlier lessons. They self-mark and nothing is recorded against the pupil.",
      "say": "Five warm-up questions. Click the answer you think is right."
    },
    {
      "part": "The job · Slides 2–6",
      "mins": 5,
      "text": "After the five warm-up questions, a screen says what the hour is for. Then the pupil reads the messages from Aoife at the festival. A tour of the spreadsheet follows over three screens.",
      "say": "Read every screen. A screen moves on only when you press its button."
    },
    {
      "part": "Parts 1 to 3",
      "mins": 20,
      "text": "Pupils first write a sum with box names. Then they fill down, which copies a sum down a column, and add totals. Then they use IF. Every part shows a worked example before any task. The last hint gives the exact sum to type.",
      "say": "Stuck? Press Give me a hint. The last hint shows you the sum."
    },
    {
      "part": "Part 4",
      "mins": 8,
      "text": "Aoife from the festival rings with three questions. Pupils get 90 seconds for each one. If the clock runs out, the same question comes back with no clock and the hints turn on. The pupil loses nothing.",
      "say": "If the clock runs out, you get the same question back with no clock."
    },
    {
      "part": "Part 5",
      "mins": 10,
      "text": "Pupils add VAT, a tax, to the prices on the Shop tab. The VAT rate sits in box B1. They fill the sum down, and the prices go wrong on purpose. In the copied sum, B1 moves down to B2. Then the pupil pins B1 by writing $B$1, and the prices come out right.",
      "say": "Watch what the copy does to B1."
    },
    {
      "part": "Finishing · Slides 7–8",
      "mins": 12,
      "text": "The pupil finishes with a poster, badges, a recap, five last questions and a short page on how the hour went. Pupils who finish early get five free tasks on the sheet.",
      "say": "When you reach the badges, you are nearly done."
    }
  ],
  "atAGlance": [
    {
      "part": "Do-Now",
      "what": "Five recap questions"
    },
    {
      "part": "Part 1",
      "what": "Pupils write =B3*C3 in box D3. Then they run two tests. In each test they guess the answer, change a number and check the guess."
    },
    {
      "part": "Part 2",
      "what": "Fill down, SUM, the profit in D12"
    },
    {
      "part": "Part 3",
      "what": "IF in D13 decides whether to book the headliner"
    },
    {
      "part": "Part 4",
      "what": "Three timed questions from Aoife"
    },
    {
      "part": "Part 5",
      "what": "VAT on the Shop tab and the $B$1 pin"
    },
    {
      "part": "Close",
      "what": "Poster, badges, recap, exit ticket"
    }
  ],
  "goesWrong": [
    {
      "q": "A pupil typed the number instead of a sum.",
      "a": "The screen tells the pupil what is wrong and asks for a sum. Point the pupil to the Give me a hint button. Do not tell the pupil the sum."
    },
    {
      "q": "The 90-second clock ran out.",
      "a": "The same question comes back with no clock. The pupil loses nothing."
    },
    {
      "q": "The sheet looks wrong after fill down in Part 5.",
      "a": "The prices going wrong is meant to happen. In the copied sum, B1 (the VAT rate) moved to B2. The next screen shows the pupil how to pin B1."
    },
    {
      "q": "A pupil finished early.",
      "a": "The pupil can try five free tasks on the sheet. They find the lowest ticket price that still books the headliner. They find the fewest tickets that still book the headliner. They find the highest fee and the fewest T-shirts that still book the headliner. Then they make a plan of their own."
    },
    {
      "q": "No headphones.",
      "a": "The speaker button turns sound off. Every sound has its words on screen too."
    }
  ]
};
  S.recapPool = [
    { id: 'r-j2-601', lesson: 'j2-06', stem: 'In a sheet, B5 holds 300 and C5 holds 5. Which sum in D5 shows 1,500?', options: ['=B5*C5', '=B5+C5', '=B5/C5'] },
    { id: 'r-j2-602', lesson: 'j2-06', stem: 'In a sheet, D3 holds =B3*C3. You change the number in B3. What happens to D3?', options: ['It changes on its own', 'It stays the same', 'It goes blank'] },
    { id: 'r-j2-603', lesson: 'j2-06', stem: 'In D5 you type =B5*C5, then fill it down one row. What does D6 read?', options: ['=B6*C6', '=B5*C5', '=B5*C6'] },
    { id: 'r-j2-604', lesson: 'j2-06', stem: 'In the festival sheet, D12 holds the profit, 7,300. To decide on Ivy Rain, you type =IF(D12>0,"Book her","Not yet") in D13. What does D13 show?', options: ['Book her', 'Not yet', '7,300'] },
    { id: 'r-j2-605', lesson: 'j2-06', stem: 'A sum in C3 uses the rate in B1. You fill it down to C6. You want every copy to use B1. How do you write B1 so it does not move?', options: ['$B$1', 'B1', 'B2'] }
  ];
})();

/* Added 26 Oct 2026 for the spec: strings the platform shows round the hour; the prototype does not render them. */
(function (S) { Object.assign(S.common, { carryOn: 'Carry on', startAgain: 'Start again' }); })(window.S);

/* V114 (3 Dec 2026, STUCK_FIXES_V114_SPEC.md J2-A to J2-E): lines that name the fix. */
(function (S) {
  Object.assign(S.common, {
    selfRef: '{cell} cannot use itself in its own sum. Leave {cell} out.',
    timesX: 'Use * for times, not x. Hold Shift and press 8.',
    numSpace: 'Type the number with no spaces.',
    numComma: 'Use a full stop for the decimal point, not a comma.',
    clickThis: 'Click this'
  });
  Object.assign(S.c5, {
    f1: 'Click C3. The small square sits at its bottom right corner.',
    f2: 'Press and hold the left mouse button on the square. Drag down over C4, C5 and C6. Then let go.',
    f3: 'Click C3, then press Fill down. It does the drag for you.'
  });
  Object.assign(S.c3.judge, {
    wrongFalse: 'D13 shows FALSE. Add a comma, then "Not yet" in quote marks, before the last bracket.',
    wrongOther: 'D13 should show Not yet. Read the card again, then check your sum.'
  });
})(window.S);
