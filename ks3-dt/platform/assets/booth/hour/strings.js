/* J1 Lesson 9, Sound Booth: every word a pupil reads, and every outside figure. Judgements live in engine.js. */
(function (g) {
  g.STRINGS = {
    title: 'Sound Booth',
    helpBtn: 'Stuck? Show me', helpBack: 'Got it', helpHow: 'What to do', jobLead: 'Your job now: ',
    chips: ['Start', 'Samples', 'Bits', 'File size', 'Squeeze', 'Live show', 'More to try', 'End questions'],
    endBtn: 'Go to the end questions', endDone: 'See your result',
    helpStuck: 'Still stuck? Ask the person beside you. Then put your hand up.',
    clickB: 'Click {b}.', tagChoose: 'Choose one', tagPress: 'Click this', tagMove: 'Move the mouse here', tagLook: 'Look here', tagGrid: 'Click squares here',
    next: 'Next', start: 'Start',
    /* outside facts: each has a line in SOURCES.md */
    data: { cd: 44100, mp3: 10, earLo: 20, earHi: 20000, songBits: 16 },
    names: { kick: 'Drum', clap: 'Clap', bass: 'Bass', bell: 'Bell', hat: 'Hi-hat' },
    hz: '{n} Hz',

    hook: {
      kick: 'Fool the sampler',
      job: { ready: 'Click Start. Then move the mouse up and down.', draw: 'Move the mouse up and down to draw your tune.', res: 'See how wrong its copy is. Then choose a button.' },
      help: { ready: ['Click Start.', 'Then move the mouse up and down, fast.'], draw: ['Move the mouse up and down here.', 'Up is a high note. Wiggle fast.'], res: ['The dashed line is its copy.', 'Click Go again to try once more.', 'Fast wiggles slip between its numbers.'], res1: ['The dashed line is its copy.', 'Click the ringed button to give it more numbers.', 'It then copies your same tune again.'], last: ['The dashed line is its copy.', 'Click Next.', 'Or click Try to fool this one.'] },
      say: 'The sampler is a computer that saves your tune as just {n} numbers. Draw a tune so wiggly that its copy is over {need}% wrong.',
      start: 'Start', left: '{s} seconds left', pen: 'Your tune', keeps: 'It keeps {n} numbers', key: 'Blue: your tune. Orange dots: the numbers it kept. Dashed: its copy.',
      won: 'You fooled it.', lost: 'It copied you almost perfectly.', pct: 'Its copy is {p}% wrong. You needed over {need}%.', tip: 'Wiggle faster next time.',
      same0: 'Same tune, {n} numbers: this time it copied you.', same1: 'Same tune, {n} numbers: you still fooled it!',
      hearMine: 'Hear mine', hearCopy: 'Hear its copy', again: 'Go again', more: 'Give it {n} numbers', dare: 'Try to fool this one',
      end1: '{a} numbers: {pa}% wrong. {b} numbers: {pb}% wrong.',
      cd: 'A CD keeps {cd} numbers a second. No hand can wiggle that fast.', next: 'Next'
    },


    about: {
      kick: 'What today is about', big: 'Sound is stored as numbers. Too few, and it breaks.',
      say: 'At the end you will run a live music show. Last week\u2019s show kept {n} listeners. Can you keep more?',
      job: 'Read this. Then click Make my beat.', help: ['Read the two lines.', 'Click Make my beat.'], btn: 'Make my beat'
    },

    beat: {
      kick: 'Your beat',
      job: { few: 'Click squares to build your beat. Use at least 3 sounds.', ok: 'Play your beat. Change it if you like. Then click This is my beat.' },
      help: { few: ['Click squares in the grid.', 'Use at least 3 different sounds.'], ok: ['Click This is my beat to keep it.', 'Or click Play my beat first to hear it.'] },
      say: 'Each square plays a sound. This beat is yours all lesson.',
      play: 'Play my beat', stop: 'Stop', keep: 'This is my beat', need: 'Use at least {n} sounds. You have used {k}.',
      stored: 'Your beat is saved as numbers. Each number is called a sample.', stored2: 'It takes {r} samples a second: {kb} KB for {s} seconds.', wave: 'Your beat as a wave'
    },

    bluff: {
      kick: 'Call his bluff', him: 'Crusher',
      job: { ready: 'Read the rule. Then click Start.', open: 'You bid first. Pick the fewest samples that still play it.', bid: 'Bid lower than Crusher, or click Call it.', wait: 'Crusher is thinking. Watch what he does.', rev: 'See what came out. Click Carry on.', end: 'Read the result. Then choose a button.' },
      help: { floor: ['Crusher bid the lowest number there is.', 'Click Call it: make him play.'], ready: ['You and Crusher take turns to bid a number.', 'Each bid must be lower than the last one.', 'Think he went too low? Call his bluff.'], open: ['Find a strip like the mystery sound. Read its Hz.', 'Double it. You need more samples than that.', 'Click a number of samples.'], bid: ['Find a strip like the mystery sound. Read its Hz.', 'Double it. You need more samples than that.', 'Is his bid already too low? Call his bluff.'], openK: ['Read the Hz of your highest sound.', 'Double it. You need more samples than that.', 'Click a number of samples.'], bidK: ['Read the Hz of your highest sound.', 'Double it. You need more samples than that.', 'Is his bid already too low? Call his bluff.'], wait: ['Crusher is deciding: bid lower, or call you.', 'Click Got it. Then watch his card.'], rev: ['The green line kept its shape: enough samples.', 'Click Carry on.'], revBad: ['The red line lost its shape: too few samples.', 'Click Carry on.'], revS: ['The clock ran out before you bid.', 'Click Carry on.'], end: ['Read who took the match.', 'Click Next.', 'Or click Play Crusher again for new sounds.'], endX: ['Click Play Crusher again for new sounds.', 'Or click Back to More to try.'] },
      rule: 'Crusher is your rival. You take turns to bid: how few samples a second can play a sound?',
      ruleCall: 'Each bid must be lower. Think his is too low? Call his bluff. If the sound breaks, he loses.',
      rule2: 'There are {n} rounds. The last one scores {k} points.',
      strips: 'Hz is pitch: how high a sound is. Tighter waves are higher.', dbl: 'A sound needs more than double its Hz in samples a second.',
      round: 'Round {i} of {n}', score: 'You {a} · Crusher {b}', worth: 'This round: {n} points', myst: 'Mystery sound', q: '? Hz',
      his: '"I can play it at {n} samples a second."', under: '"Too easy. I can play it at {n}."',
      openSay: 'You bid first. How few samples a second can still play it?', mine: 'You: "I can play it at {n} samples a second."',
      call: 'Call it: make him play', hear: 'Hear it', clock: 'Time to bid',
      react: { heOops: '"I call your bluff\u2026 oh no."', heGot: '"I call your bluff. Crushed!"', heTrue: '"You called me. I was telling the truth."', heCaught: '"You called me. I was bluffing!"', slow: '"Too slow. That round is mine."' },
      ok: 'It worked: {hz} Hz went in and {hz} Hz came out.', bad: 'Broken: {hz} Hz went in, but a lower {out} Hz came out.', none: 'Broken: {hz} Hz went in, but no sound came out.',
      need: '{name}: {hz} Hz. It needs more than double: over {n} samples a second.', why: 'Dark line: the sound. Orange dots: its samples. Green or red line: what came out.',
      win: 'You: +{n}', lose: 'Crusher: +{n}', nextR: 'Carry on',
      endWin: 'You beat Crusher {a} to {b}.', endLose: 'Crusher wins {b} to {a}.',
      fact: 'Samples a second is called the sample rate. High sounds need a high sample rate.',
      again: 'Play Crusher again', next: 'Next',
      names: { mine: 'Your highest sound', whistle: 'Whistle', triangle: 'Triangle', bird: 'Bird call', flute: 'Flute', squeak: 'Door squeak', hum: 'Low hum', siren: 'Siren', buzz: 'Buzzer' }
    },

    lev: {
      kick: 'Hold the levels',
      job: { ready: 'Click Start. Then catch each sample on its nearest level.', play: 'Move the mouse. Put the pink square on the line nearest each dot.', res: 'Read how many levels you held. Then choose a button.' },
      help: { ready: ['Click Start.', 'Then the mouse lifts and lowers a pink catcher.', 'Crusher plays beside you with a grey catcher.'], play: ['Move the mouse up and down here.', 'The pink square is your catcher.', 'Park it on the line nearest each dot.'], more: ['The levels have doubled. The lines are closer.', 'Move the mouse up and down here.', 'Park the pink catcher on the line nearest each dot.'],
        res: ['Read how many levels you held.', 'Click Next.', 'Or try again to hold more levels.'], res0: ['The ringed button starts you where you crashed.', 'Click it to hold more levels.', 'Or click Next.'], resX: ['The ringed button starts you where you crashed.', 'Click it to hold more levels.', 'Or click Back to More to try.'], resXw: ['You held every level.', 'Click Try again for a new go.', 'Or click Back to More to try.'] },
      say: 'Dots slide in. Each dot is a sample, saved on its nearest line, called a level.',
      say2: 'Each extra bit doubles the levels. Last longer than Crusher\u2019s grey catcher.',
      start: 'Start', hud: '{b} bits = {l} levels', hud1: '{b} bit = {l} levels', lives: 'Lives', held: 'Held: {n} levels', ghost: 'Crusher', gout: 'Crusher is out',
      flash: '{l} levels', crash: 'Dots missed: {n}. That ended your go at {l} levels.',
      res: 'You held {l} levels. That is {b} bits for each sample.', res1: 'You held {l} levels. That is {b} bit for each sample.', res0: 'Next time, put the pink square on the line nearest each dot.',
      beat: 'You outlasted Crusher.', under: 'Crusher held {n} levels.', depth: 'The number of bits for each sample is called the bit depth.', song: 'A real song has a bit depth of {b} bits: {l} levels.',
      again: 'Try again', againAt: 'Try {l} levels again', next: 'Next', keys: 'Keys: ↑ and ↓ also move the catcher.'
    },

    stick: {
      kick: 'Stack the stick',
      job: { ready: 'Click Start. Then pack songs onto the stick for stars.', play: 'Line the song up with a space. Too tall? Halve it. Then click Send.', end: 'Read your result. Then choose a button.' },
      help: { ready: ['Click Start.', 'Then songs slide in one at a time.', 'A halved song takes less space, so more songs fit.'], play: ['Up and Down move the song.', 'Halve the rate or the bits to shrink it.', 'Click Send to drop it in.'],
        rate: ['A halved song takes less space, so more songs fit.', 'Click Halve the rate.', 'Then move it level with a space. Click Send ▶.'], rate1: ['A full-size song earns the most stars.', 'This first one fits. Click Send ▶.'], bits: ['This song still takes too much space.', 'Click Halve the bits.'], up: ['A better space for this song is higher up.', 'Click ▲ Up. Clicks needed: {n}.', 'Then click Send ▶.'], down: ['A better space for this song is lower down.', 'Click ▼ Down. Clicks needed: {n}.', 'Then click Send ▶.'],
        send: ['This song is lined up with a good gap.', 'Click Send ▶.'], stuck: ['No gap is left for this song.', 'Click Send ▶.'], end: ['Read how many stars you packed.', 'Click Next.', 'Or click Pack it again to beat your stars.'], endx: 'New songs give you a new chance at more stars.' },
      say: 'Pack songs onto a memory stick. A full-size song earns {a} stars.',
      say2: 'Too tall for a gap? Halve its sample rate or its bits. It then earns fewer stars.',
      start: 'Start', up: '▲ Up', down: '▼ Down', rate: 'Halve the rate', bits: 'Halve the bits', send: 'Send ▶',
      info: 'Song {i} of {of}: {m} min, {r} samples a second, {b} bits: {mb} MB.',
      stars: 'Stars: {n}', rec: 'Booth record: {n}', come: 'Songs to come: {k}', label: 'STICK · {mb} MB', worth: 'This song now: {n} stars',
      full: 'A song got stuck. {k} songs never got on.', why: 'Its row had no space left. Next time, move it or halve it.', all: 'All {n} songs are on.', used: 'You used {a} MB of {b} MB.',
      beat: 'You beat the booth record.',
      fact: 'File size = samples a second × bits a sample × seconds.', fact2: 'Halve one and the file halves.',
      again: 'Pack it again: new songs', next: 'Next', keys: 'Keys: ↑ up, ↓ down, R halve the rate, B halve the bits, Space send.'
    },

    sq: {
      kick: 'Squeeze it', him: 'The Squeezer',
      job: { ready: 'Read the rules. Then click Start.', play: 'Click every sound no ear can hear. Leave the rest.', end: 'Read your result. Click Next, or squeeze again.', endX: 'Read your result. Then choose a button.', saved: 'Hear both tracks. Then click Next.' },
      help: { ready: ['Read the two rules on the screen.', 'Sounds will slide towards your file.', 'Click Start.'], wait: ['The next sound is about to slide in.', 'Click Got it. Then watch the left side.'],
        high: ['The ringed sound is above {hi} Hz.', 'No ear can hear it. Click it.'], low: ['The ringed sound is below {lo} Hz.', 'No ear can hear it. Click it.'],
        mask: ['A dotted line joins the ringed sound to another.', 'That loud sound hides it. Click the ringed sound.'], lone: ['The loud sound beside this echo has gone.', 'Nobody will notice the faint echo. Click it.'],
        keep: ['The ringed sound is between {lo} and {hi} Hz.', 'Ears hear it. Let it go by.'], quiet: ['The ringed sound is tiny, but it plays alone.', 'Ears hear it. Let it go by.'],
        end: ['Read who squeezed out more.', 'Click Next.', 'Or click Squeeze again for a new mix.'], endX: ['Read who squeezed out more.', 'Click Squeeze again for a new mix.', 'Or click Back to More to try.'], spoil: ['You clicked {n} sounds that ears can hear.', 'Click Squeeze again and leave those alone.', 'Or click Next.'], spoilX: ['You clicked {n} sounds that ears can hear.', 'Click Squeeze again and leave those alone.', 'Or click Back to More to try.'], saved: ['Hear the full track and the MP3 if you like.', 'Then click the ringed Next button.'] },
      say1: 'Hz is how high a sound is. Ears only hear {lo} to {hi} Hz.', say2: 'Ears also miss a quiet sound joined by dots to a loud one.', open: 'Click those sounds away. Squeeze out more than the Squeezer.', heMiss: 'The Squeezer missed that one.', his: 'The Squeezer clicks here',
      layers: { air: 'Hiss from the lights', echo: 'Faint echo', rumble: 'Rumble from the road', shaker: 'Quiet shaker' },
      short: { air: 'Whistle', whistle: 'Whistle', rumble: 'Rumble', hum: 'Rumble', echo: 'Echo', shaker: 'Echo' },
      hz: '{n} Hz', file: 'YOUR FILE', rule: 'Ears hear {lo} Hz to {hi} Hz only.',
      out: 'Squeezed out: {n}%', rivalNow: 'The Squeezer: {n}%', you: 'You: {n}%', seen: 'Listeners who noticed: {n} (at {of} you lose)', left: 'Sounds to come: {n}',
      oops: '"Where did the {x} go?" A listener noticed.', leak: 'A sound no ear can hear got into your file.', gone: 'Gone. Nobody will miss it.',
      win: 'You squeezed out {n}%. The Squeezer: {r}%. You win.', draw: 'You squeezed out {n}%. The Squeezer: {r}%. A draw.', lose: 'You squeezed out {n}%. The Squeezer: {r}%. He wins.',
      spoil: '{n} listeners noticed. The mix is spoiled.',
      fact1: 'An ear cannot hear below {lo} Hz or above {hi} Hz.', fact2: 'An ear also misses a quiet sound hidden under a loud one.',
      fact3: 'Throwing away sounds nobody hears is called compression. An MP3 is about {x} times smaller than the full track.',
      saved: 'Saved as track.mp3.', tagMask: 'Click the ringed one', next: 'Next', again: 'Squeeze again', full: 'Hear the full track', mine: 'Hear the MP3'
    },
    live: {
      kick: 'Live show',
      job: { intro: 'Read this. Then click Go live.', play: 'Line drops? Click smaller numbers. Line rises? Click bigger ones.', end: 'Read your result. Then choose a button.' },
      help: { intro: ['The line is how much the internet can carry.', 'Your stream is how much your show sends.', 'Send more than the line and the show stutters.'], play: ['You are sending more than the line can carry.', 'Make one setting lower: samples, bits or speakers.', 'Each cut halves your stream.'], playWarn: ['The line is about to drop.', 'Shrink your stream before it does.', 'Make one setting lower: samples, bits or speakers.'], playTop: ['Your stream fits the line. Nobody is leaving.', 'Click Got it. Change nothing until the line drops.'], playHold: ['Your stream is the right size for now.', 'Click Got it. Change nothing until the line changes.'], playCut: ['The line has room for a bigger stream.', 'Put back one setting you cut.'], end: ['Read how many listeners you kept.', 'Click See my results.', 'Or click Run the show again to beat it.'], endX: ['Click Run the show again to beat it.', 'Or click Back to More to try.'] },
      intro1: 'Your music goes over the internet. The line is how much it can carry.',
      intro2: 'Your stream is what you send. Too big for the line, and it stutters.',
      intro3: "Shrink it when the line drops, but every cut costs listeners. Last week's show kept {n}.", band: 'Sounds you did not use in your beat are added for you.',
      go: 'Go live', line: 'Line: {n} KB a second', stream: 'Your stream: {n} KB a second', drops: 'Line drops to {n} KB. Seconds left: {s}', rises: 'Line rises to {n} KB. Seconds left: {s}', steady: 'Line steady',
      rateL: 'Samples a second', bitsL: 'Bits', chL: 'Speakers', stereo: 'Stereo: two', mono: 'Mono: one', clock: 'Show time', gone: 'gone', crackle: 'crackle',
      listening: 'Listening: {n}', last: 'Last week: {n}',
      stut: 'STUTTER! Your stream is bigger than the line.', lost: 'Somebody left: their favourite sound has gone.', crunch: 'Somebody left: they hate the crackle of 8 bits.', flat: 'Somebody left: they wanted stereo.', hold: 'Nobody is leaving. Hold it there.', soon: 'The line is about to drop. Shrink your stream.', leakUp: 'Some listeners dislike the poorer sound. Put back a setting you cut.', leakHold: 'Some listeners dislike the poorer sound. Wait for the line to rise.',
      key: ['Listening', 'Unhappy', 'Left on a stutter', 'Lost their sound', 'Hates crackle', 'Wants stereo'],
      win: "{n} still listening. You beat last week's {r}.", draw: "{n} still listening. Level with last week.", lose: "{n} still listening. Last week's show kept {r}.",
      left: ['Stutter: {n}', 'Lost sound: {n}', 'Crackle: {n}', 'No stereo: {n}'], fact: 'Fewer samples, bits or speakers shrink the stream.',
      again: 'Run the show again', next: 'See my results', nextX: 'Back to More to try'
    },

    out: {
      kick: 'Your booth results', job: 'Read your results. Then click See more to try.', help: ['These are your scores.', 'Click See more to try.'],
      lines: { fool: "The sampler's copy: {n}% wrong", bluff: 'Against Crusher: {a} to {b}', lev: 'Levels held: {n}', stick: 'Stars on the stick: {n}', sq: 'Squeezed: {n}% smaller', live: 'Live show: {n} listeners' },
      say: 'You can beat every one of these in More to try.', btn: 'See more to try'
    },

    x: {
      job: 'Click any game. Can you win all {of} discs?', jobAll: 'You won all {of} discs! Click any game. Can you beat your best?', count: 'Discs won: {n} of {of}',
      help: ['Each game has a bronze, silver and gold disc.', 'Finish one go to win its bronze disc.', 'Its tile shows the score for the next disc.'], helpNext: 'Click the marked game. It has a disc to win.', helpAll: 'You hold every disc. Click a game and beat your best.',
      back: 'Back to More to try', l2: 'Level 2', silver: 'Silver: {g}', gold: 'Gold: {g}', all: 'All three discs won', best: 'Best: {g}', beatBest: 'Beat your best: {g}',
      goal: { samp: '{n} samples', nums: '{n} numbers', lr: '{n} right', rec: '{n} recorders', tune: '{n} points', remix: '{n} dares', mix: '{n} jobs', lev: '{n} levels', stick: '{n} stars', live: '{n} listeners', sqz: '{n}% out' },
      beat: { lr: 'beat Crusher', sqz: 'beat the Squeezer' },
      tiles: [
        { id: 'samp', t: 'Be the sampler', d: 'Catch every sample on the beat.' },
        { id: 'nums', t: 'Number tune', d: 'A tune is a list. Remember it.' },
        { id: 'lr', t: 'Left or right?', d: 'Call the channel before Crusher.' },
        { id: 'rec', t: 'Hold REC', d: 'Stop just before the card is full.' },
        { id: 'tune', t: 'Name that tune', d: 'Guess it from the fewest samples.' },
        { id: 'remix', t: 'Crush your beat', d: 'Beat the dares against the clock.' },
        { id: 'mix', t: 'Quick mix', d: 'Tiny jobs, faster and faster.' },
        { id: 'lev', l2: 1, t: 'Hold more levels', d: 'Starts with more levels to hold.' },
        { id: 'stick', l2: 1, t: 'Pack it faster', d: 'The songs fall faster.' },
        { id: 'live', l2: 1, t: 'Storm night', d: 'The line changes faster.' },
        { id: 'sqz', l2: 1, t: 'Squeeze it faster', d: 'The sounds slide faster.' }
      ]
    },

    samp: {
      kick: 'Be the sampler',
      job: { ready: 'Read the rules. Then click Start.', play: 'Press Space as each dot touches the pink line.', end: 'Read your score. Then choose a button.' },
      help: { ready: ['Dots ride the wave towards the pink line.', 'You catch each dot as it touches the line.', 'Click Start.'], play: ['Dots ride the wave from the right.', 'Press Space as it touches the pink line.', 'Or click Sample.'], lost: ['A press away from a dot costs a life.', 'Click Sample as a dot touches the pink line.'], end: ['Click Play again to catch more samples.', 'Or click Back to More to try.'] },
      say1: 'You are the sampler.', say2: 'Press Space as each dot touches the pink line.', say3: 'Crusher caught {n}. Beat him.',
      btn: 'Sample', keys: 'Key: Space', got: 'Caught: {n}', lives: 'Lives', rate: '{n} samples a second', him: 'Crusher: {n}', himOut: 'Crusher jammed at {n}',
      up: 'Faster now: {n} samples a second.', miss: 'A dot got past you.', early: 'No dot was on the line.',
      win: 'You caught {n} samples. Crusher only caught {r}.', lose: 'You caught {n} samples. Crusher caught {r}.', fact: 'You kept up with {r} samples a second. A CD takes {cd}.', best: 'Best: {n} samples', again: 'Play again'
    },
    nums: {
      kick: 'Number tune',
      job: { ready: 'Read the rules. Then click Start.', show: 'Watch the bars light up. Remember the order.', turn: 'Click the bars in the same order.', end: 'Read your score. Then choose a button.' },
      help: { ready: ['The bars light up in an order.', 'Then you click them in that order.', 'Click Start.'], show: ['The tune’s numbers show in the ringed boxes.', 'Watch each bar light up as its number plays.', 'Click Got it. Then just watch.'], turn: ['The list plays back in your clicks.', 'Next is number {n}. Click its bar.'], end: ['Click Play again for a new tune.', 'Or click Back to More to try.'] },
      say1: 'A tune is saved as numbers.', say2: 'Watch the list. Then click it back.', say3: 'Crusher forgets after {n}. Beat him.',
      len: 'List: {n} numbers', lives: 'Lives', him: 'Crusher is still in', himOut: 'Crusher forgot this one',
      watch: 'Watch the list.', go: 'Your turn. Click it back.', wrong: 'Not that one. Watch the list again.', round: 'Right. One more number now.',
      win: 'Your longest list: {n} numbers. Crusher managed {r}.', lose: 'Your longest list: {n} numbers. Crusher managed {r}.', fact: 'A sound file is a list like this: {cd} numbers a second.', best: 'Best: {n} numbers', again: 'Play again'
    },
    lr: {
      kick: 'Left or right?',
      job: { ready: 'Read the rules. Then click Start.', play: 'Click Left, Both or Right before the clock runs out.', end: 'Read your score. Then choose a button.' },
      help: { ready: ['A wavy strip has sound in it.', 'You say which speaker the sound is in.', 'Click Start.'], l: ['A wavy strip has sound in it.', 'Only the left strip is wavy. Click Left.'], b: ['A wavy strip has sound in it.', 'Both strips are wavy. Click Both.'], r: ['A wavy strip has sound in it.', 'Only the right strip is wavy. Click Right.'], end: ['Click Play again for a new run.', 'Or click Back to More to try.'] },
      say1: 'Stereo sound is two channels: left and right.', say2: 'Say which speaker has the sound.', say3: 'Crusher plays too. Outscore him.',
      left: 'Left', both: 'Both', right: 'Right', keys: 'Keys: ← ↑ →', lch: 'Left channel', rch: 'Right channel',
      score: 'You: {n}', lives: 'Lives', him: 'Crusher: {n}', himOut: 'Crusher is out on {n}',
      ok: 'Correct.', wrong: 'Wrong speaker.', late: 'Too slow.', heMiss: 'Crusher got that one wrong.',
      win: 'You got {n}. Crusher got {r}. You win.', lose: 'You got {n}. Crusher got {r}.', fact: 'Two speakers need two lists of numbers. That doubles the file.', best: 'Best: {n}', again: 'Play again'
    },
    mix: {
      kick: 'Quick mix',
      job: { ready: 'Read the rules. Then click Start.', card: 'Read the next studio job. It starts in a moment.', end: 'Read your score. Then choose a button.' },
      cmd: { stop: 'Stop the recording in the green part.', mash: 'Click Shrink fast. Make the song fit the stick.', hush: 'Shh! The mic is on. Do not click.', pop: 'Click every crackle out of the song.', ear: 'Click the sound no ear can hear.', ear1: 'Click the only sound an ear can hear.', side: 'Click the speaker with the sound.', side1: 'Click the speaker with no sound.', wave: 'Click the crushed sound.', wave1: 'Click the only sound that is not crushed.', ride: 'Keep the mouse on the jumping note.' },
      help: { ready: ['A studio job shows. Do it before time runs out.', 'Then the next job comes, a little faster.', 'Click Start.'], card: ['The next studio job shows here.', 'Click Got it. Then do what it says.'], end: ['Click Play again for a new mix.', 'Or click Back to More to try.'],
        stop: ['The bar fills as the recording runs.', 'Wait until it reaches the green part.', 'Then click STOP.'], mash: ['The song is wider than the stick.', 'Each click on Shrink makes it smaller.', 'Keep clicking until it fits.'], hush: ['The mic hears every click.', 'Take your finger off the mouse button.', 'Click Got it. Then wait for time to run out.'], pop: ['The spiky shapes are crackles.', 'Click each one to take it out.'],
        ear: ['Ears hear nothing above {hi} Hz.', 'Find the number that is higher.', 'Click it.'], ear1: ['Ears hear nothing above {hi} Hz.', 'Two numbers are higher than that.', 'Click the other one.'], side: ['A speaker with sound has rings round it.', 'Click the one with rings.'], side1: ['A speaker with sound has rings round it.', 'Click the one with no rings.'],
        wave: ['A crushed sound moves in square steps.', 'Click the wave with square steps.'], wave1: ['A crushed sound moves in square steps.', 'Click the smooth wave.'], ride: ['Put the mouse on the jumping note.', 'Move with it. The ring round it fills.', 'Fill the ring to win.'] },
      say1: 'Tiny studio jobs come one after another.', say2: 'Three misses and you are out.', say3: 'Crusher lasted {n} jobs. Beat him.',
      score: 'Jobs done: {n}', lives: 'Lives', him: 'Crusher: {n}', himOut: 'You passed Crusher', faster: 'Faster!',
      yes: ['Got it.', 'Done.', 'Yes.', 'Clean.'],
      why: { stop: 'The recording did not stop in the green part.', mash: 'The song was still too big for the stick.', hush: 'The mic heard your click.', pop: 'A crackle was left in the song.', ear: 'Ears hear nothing above {hi} Hz.', side: 'A speaker with sound has rings round it.', wave: 'A crushed sound moves in square steps.', ride: 'The note got away from you.' },
      halt: 'STOP', shrink: 'Shrink', song: 'Song', stick: 'Stick', bait: ['Click me', 'Go on, click', 'Just one click', 'Win a prize', 'Dare you'], hz: '{n} Hz', spk: 'Speaker {n}', snd: 'Sound {n}', crackle: 'Crackle',
      win: 'You did {n} jobs. Crusher only did {r}.', lose: 'You did {n} jobs. Crusher did {r}.', fact: 'The jobs speed up after every {u} you play. A real studio works to the clock too.', best: 'Best: {n} jobs', again: 'Play again'
    },
    rec: {
      kick: 'Hold REC',
      job: { ready: 'Work out when the card is full. Then click REC.', on: 'Click STOP just before the card is full.', res: 'See how full the card is. Then click Carry on.', end: 'Read your score. Then choose a button.' },
      help: { ready: ['Look at the card size and the KB a second.', 'How many times does one fit into the other?', 'That many seconds fit. Click REC.'], on: ['Divide the card size by KB a second.', 'The clock hides. Count the seconds in your head.', 'Click STOP just before the card is full.'], res: ['See how close you stopped.', 'Click Carry on.'], resBurst: ['You did not stop before the card was full.', 'Click Carry on.', 'Next time, click STOP a little sooner.'], end: ['Click Play again for new recorders.', 'Or click Back to More to try.'] },
      card: 'Card: {n} KB', uses: '{r} samples a second, {b} bits, {c}', fills: 'Fills {k} KB every second', one: '1 speaker', two: '2 speakers',
      rec: 'REC', stop: 'STOP', secs: '{s} seconds', blind: 'Keep counting…', no: 'Recorder {i} of {of}',
      ok: 'Stopped at {s} seconds. The card is {p}% full.', burst: 'The card filled at {l} seconds. The recording is lost.',
      him: 'Crusher filled his to {n}%.', win: 'You beat him.', lose: 'He beats you this time.',
      nextR: 'Carry on', end: 'You beat Crusher on {w} of {of} recorders.', best: 'Best: {n} of {of}', again: 'Play again'
    },

    tune: {
      kick: 'Name that tune',
      job: { play: 'Name the tune. Fewer samples score more points.', res: 'See the answer. Then click Carry on.', end: 'Read your score. Then choose a button.' },
      help: { play: ['Click Play it to hear the tune.', 'Then pick its name below.'], heard: ['Know the tune? Click its name.', 'Not sure? Click More samples, then Play it.'], top: ['Know the tune? Click its name.', 'Not sure? Click Play it again.'], res: ['Read which tune it was.', 'Click Carry on.'], resOk: ['You named the tune. See your points.', 'Click Carry on.'], end: ['Click Play again for new tunes.', 'Or click Back to More to try.'] },
      names: { twinkle: 'Twinkle, Twinkle, Little Star', jingle: 'Jingle Bells', mary: 'Mary Had a Little Lamb', frere: 'Frère Jacques', london: 'London Bridge', macdonald: 'Old MacDonald' },
      at: '{n} samples a second', worth: 'A right answer now: {p} points', play: 'Play it', more: 'More samples',
      right: 'Right: {p} points.', wrong: 'No. It was {x}. No points.', no: 'Tune {i} of {of}', score: 'Points: {n}', rec: 'Booth record: {n}',
      nextT: 'Carry on', end: 'You scored {n} points. Your best: {b}.', beat: 'You beat the booth record.', again: 'Play again'
    },

    faces: { calm: '😎', think: '🤔', worry: '😬', smug: '😏', sad: '😭' },

    remix: {
      kick: 'Crush your beat',
      job: { free: 'Change your beat. Then click Start the dares.', dare: 'Do the dare. Click samples and bits.', end: 'Read your score. Then choose a button.' },
      help: { free: ['Click squares to change your beat.', 'Click Play and listen to it.', 'Click Start the dares.'],
        keepR: ['Fewer samples a second make a smaller file.', 'The {x} needs {r} or more. Click {r}.'],
        bitsNow: ['Your samples setting is correct.', 'Fewer bits shrink the file too.', 'Click the ringed bits button.'],
        end: ['Click Play again for new dares.', 'Or click Back to More to try.'] },
      rateL: 'Samples a second', bitsL: 'Bits', play: 'Play', stop: 'Stop', size: 'File: {kb} KB', gone: 'gone',
      go: 'Start the dares', intro: 'Crusher did {n} dares in {s} seconds. Beat him.',
      no: 'Dare {i}:', kb: 'Get the file to {kb} KB or less.', keep: 'Do not lose the {x} sound.', min: 'Use {b} bits or more.',
      done: 'Dares done: {n}', him: 'Crusher: {n}', clock: 'Clock',
      win: 'You did {n} dares. Crusher did {r}. You win.', draw: 'You did {n} dares. Crusher did {r}. A draw.', lose: 'You did {n} dares. Crusher did {r}. He wins.',
      best: 'Best: {n} dares', again: 'Play again'
    },

    quiz: { right: 'Right.', wrong: 'Not that one. The green one is right.', nextQ: 'Next question', count: 'Question {i} of {of}', jobNext: 'See if you were right. Then click {b}.', helpNext: ['See if you were right.', 'Click {b}.'] },
    end: {
      job: 'Click the right answer.', help: ['Read the question.', 'Click the answer you think is right.'],
      qs: [
        { stem: 'What does the sample rate tell you?', options: ['How many times a second the sound is measured', 'How loud the recording is', 'How long the recording lasts', 'How many speakers it uses'], explain: 'Sample rate is how often the sound is measured.' },
        { stem: 'What does bit depth tell you?', options: ['How many levels each sample can sit on', 'How many times a second the sound is measured', 'How long the song is', 'How many instruments play'], explain: 'More bits give each sample more levels to sit on.' },
        { stem: 'You halve the sample rate and change nothing else. What happens to the file?', options: ['It halves in size', 'It stays the same size', 'It doubles in size', 'Only the quality changes, not the size'], explain: 'Half the samples means half the numbers to store.' },
        { stem: 'A friend says: "More bits make a recording play faster." What is wrong?', options: ['Bits change the quality, not the speed', 'Nothing. That is right', 'Bits change the length, not the speed', 'It is the sample rate that makes it faster'], explain: 'Bit depth changes how exact each sample is.' },
        { stem: 'You record a short clip of sound. Which file type do you save it as?', options: ['.mp3', '.csv', '.pdf', '.png'], explain: 'An MP3 is a squeezed sound file.' }
      ],
      toFelt: 'Next', feltJob: 'Click one answer on each line. Then click Finish.', feltHelp: ['Click one answer on each line.', 'Click Finish.'],
      felt: ['I can say what sample rate and bit depth each do.', 'I can tell when a sound has too few samples.', 'I can say what makes a sound file bigger.'],
      feltOpts: ['Not yet', 'Nearly', 'Yes'], enjoy: 'Did you enjoy today?', enjoyOpts: ['No', 'A bit', 'Yes'], finish: 'Finish',
      doneBig: 'You have finished. Well done.', score: 'End questions: {r} of {of} right.', doneLines: ['Everything you did is saved.'],
      doneJob: 'Read your result. Then click See more to try.', doneHelp: ['You are done. Everything is saved.', 'Click See more to try.'],
      doneJobBack: 'Read your result. Then click Back to where I was.', doneHelpBack: ['Your answers are saved.', 'Click Back to where I was.'],
      more: 'See more to try', backX: 'Back to More to try', backC: 'Back to where I was'
    },
    words: { minsLeft: 'Minutes of the lesson left: {m}', pause: 'Pause', paused: 'The lesson is paused. The clock has stopped.', carryOn: 'Carry on', welcome: 'Welcome back. Everything you did is still here.' }
  };
})(typeof window !== 'undefined' ? window : module.exports);
