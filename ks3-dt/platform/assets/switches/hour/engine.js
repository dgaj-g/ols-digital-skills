/* J1 Lesson 7, Switches & Secrets: the judging. Pure JavaScript, no page. It runs in the lesson page and in node (tools/gates.js).
   A row of lamps is an array of 0 and 1, left to right. The lamp on the right is worth 1; each lamp to its left is worth double. */
(function (g) {
  'use strict';
  function vals(n) { var a = []; for (var i = n - 1; i >= 0; i--) a.push(Math.pow(2, i)); return a; }           /* vals(5) = [16, 8, 4, 2, 1] */
  function value(bits) { var t = 0; for (var i = 0; i < bits.length; i++) t = t * 2 + (bits[i] ? 1 : 0); return t; }
  function bitsOf(num, n) { var a = []; for (var i = n - 1; i >= 0; i--) a.push((num >> i) & 1); return a; }
  function patterns(n) { return Math.pow(2, n); }
  function maxOf(n) { return Math.pow(2, n) - 1; }
  function key(bits) { return bits.join(''); }
  /* the lamps that are on, as their worths: [1,0,0,1,1] -> [16, 2, 1] */
  function litVals(bits) { var v = vals(bits.length); return v.filter(function (_, i) { return bits[i]; }); }

  /* letters: A is 1, B is 2, up to Z at 26. Five lamps a letter. 0 and 27 to 31 are no letter. */
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function letterOf(num) { return num >= 1 && num <= 26 ? ABC.charAt(num - 1) : null; }
  function numOf(letter) { var i = ABC.indexOf(String(letter).toUpperCase()); return i < 0 ? 0 : i + 1; }
  function encode(word) { return String(word).toUpperCase().split('').map(function (c) { return bitsOf(numOf(c), 5); }); }
  function decode(rows) { return rows.map(function (b) { return letterOf(value(b)) || '?'; }).join(''); }

  /* a lock that opens at one number */
  function tryLock(bits, target) { var t = value(bits); return { ok: t === target, total: t }; }
  /* a typed answer: digits only, leading spaces and zeros forgiven; anything else is not a number */
  function readTyped(text) { var s = String(text == null ? '' : text).trim(); return /^\d{1,4}$/.test(s) ? parseInt(s, 10) : null; }
  function tryRead(text, bits) { var n = readTyped(text); return { ok: n !== null && n === value(bits), typed: n }; }
  /* cracking a word: the letters she chose against the word; wrong holds the places that are wrong or empty */
  function tryCrack(letters, word) { var w = String(word).toUpperCase(), wrong = []; for (var i = 0; i < w.length; i++) if ((letters[i] || '') !== w.charAt(i)) wrong.push(i); return { ok: wrong.length === 0, wrong: wrong }; }
  /* spelling a word in lamps: her rows against the word */
  function trySpell(rows, word) {
    var w = String(word).toUpperCase(), wrong = [];
    for (var i = 0; i < w.length; i++) { var made = value(rows[i] || []); if (made !== numOf(w.charAt(i))) wrong.push({ i: i, made: made, letter: w.charAt(i), need: numOf(w.charAt(i)) }); }
    return { ok: wrong.length === 0, wrong: wrong };
  }
  /* finding every pattern: found is a map of pattern keys */
  function foundAll(found, n) { return Object.keys(found).length >= patterns(n); }
  function missing(found, n) { var out = []; for (var i = 0; i < patterns(n); i++) { var k = key(bitsOf(i, n)); if (!found[k]) out.push(k); } return out; }
  /* learning what each lamp is worth: a lamp is found when it is the only lamp on */
  function onlyOne(bits) { var on = -1; for (var i = 0; i < bits.length; i++) if (bits[i]) { if (on >= 0) return -1; on = i; } return on; }

  /* ---------- her own numbers and words: chosen from her place, so the person beside her has different ones ---------- */
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(str) { var h = 2166136261; str = String(str); for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  var POOLS = {
    seen: [[5, 6, 9, 10], [11, 13, 14, 19]],                 /* the total shows as she works */
    blind: [[21, 25, 26], [23, 27, 29]],                      /* she adds the lamps up herself */
    bare: [[15, 30, 18]],                                     /* no numbers on the lamps */
    read: [[3, 12, 17, 20], [22, 7, 28]],                     /* read a lock that is set: two lamps on, then three; the third read is always 31. No number is used twice. */
    byte: [[72, 100, 130, 145], [200, 177, 219, 238]],
    w3: ['KEY', 'MAP', 'JAR', 'BOX', 'WEB', 'FIG'],
    w4: ['MOON', 'FROG', 'JUMP', 'LAMP', 'SNOW', 'KITE', 'WAVE', 'DUCK'],
    spell: ['OUT', 'RUN', 'EXIT', 'OPEN']
  };
  function plan(who) {
    var r = rng(hash('switches|' + who)), pick = function (a) { return a[Math.floor(r() * a.length)]; };
    return { seen: POOLS.seen.map(pick), blind: POOLS.blind.map(pick), bare: POOLS.bare.map(pick), read: POOLS.read.map(pick).concat([31]), byte: POOLS.byte.map(pick),
      w3: pick(POOLS.w3), w4: pick(POOLS.w4), spell: pick(POOLS.spell) };
  }

  /* ---------- the crackly wire: why a computer uses only on and off ----------
     The wire moves every signal it carries by up to SHIFT of the full range, and shakes it a little as well.
     A dial with ten levels (0 to 9) has its levels one ninth of the range apart, so a shift of a sixth moves it to the wrong level about half the time.
     A lamp is either full or off. The same shift leaves full well above the half-way line and off well below it, so on and off are never mixed up. */
  var SHIFT = 0.17, SHAKE = 0.05;
  function wireShift(r) { return (r() * 2 - 1) * SHIFT; }
  function dialSend(digit, shift) { return Math.max(0, Math.min(1, digit / 9 + shift)); }     /* where the needle rests, 0 to 1 */
  function dialRead(x) { return Math.max(0, Math.min(9, Math.round(x * 9))); }                  /* the best anyone can do: the nearest level */
  function lampSend(bit, shift) { return Math.max(0, Math.min(1, (bit ? 1 : 0) + (bit ? -Math.abs(shift) : Math.abs(shift)))); }   /* brightness 0 to 1 */
  function lampRead(b) { return b > 0.5 ? 1 : 0; }
  /* three dial readings and three lamp readings for her, with the wire's shift fixed for each */
  function wirePlan(who) {
    var r = rng(hash('wire|' + who)), dial = [], lamps = [], used = {}, d, tries = 0;
    while (dial.length < 3 && tries < 200) {
      tries++; d = 1 + Math.floor(r() * 8); if (used[d]) continue;
      var sh = wireShift(r), x = dialSend(d, sh);
      /* at least two of her three dials rest on the wrong level, so the dial really is unreadable for everyone */
      if (dial.length < 2 && dialRead(x) === d) continue;
      used[d] = 1; dial.push({ sent: d, shift: sh, rest: x, best: dialRead(x) });
    }
    used = {};
    while (lamps.length < 3) {
      d = 1 + Math.floor(r() * 9); if (used[d]) continue; used[d] = 1;
      var bits = bitsOf(d, 4), shs = bits.map(function () { return wireShift(r); });
      lamps.push({ sent: d, bits: bits, bright: bits.map(function (b, i) { return lampSend(b, shs[i]); }) });
    }
    return { dial: dial, lamps: lamps };
  }

  /* ---------- extras ---------- */
  /* the hidden picture: eight rows of eight lamps, given as eight numbers */
  var PICS = { heart: [0, 102, 255, 255, 126, 60, 24, 0], face: [60, 66, 165, 129, 165, 153, 66, 60], house: [24, 60, 126, 255, 102, 102, 126, 126] };
  /* colours are numbers too: two lamps for red, two for green, two for blue. Each pair makes 0, 1, 2 or 3. */
  function colour(bits6) { var lv = [0, 85, 170, 255], c = [0, 1, 2].map(function (k) { return lv[value(bits6.slice(k * 2, k * 2 + 2))]; }); return 'rgb(' + c.join(',') + ')'; }
  function speedTargets(seed, n) { var r = rng(seed), out = [], last = -1, t; while (out.length < n) { t = 1 + Math.floor(r() * 31); if (t !== last) { out.push(t); last = t; } } return out; }
  function pairs(seed, n) {   // two different numbers from 1 to 31; every third pair has FEWER lamps on the bigger number
    var r = rng(seed), out = [];
    while (out.length < n) {
      var a, b;
      if (out.length % 3 === 2) { a = [4, 8, 16][Math.floor(r() * 3)]; b = a - 1 - Math.floor(r() * (a / 4)); }
      else { a = 1 + Math.floor(r() * 31); b = 1 + Math.floor(r() * 31); }
      if (a !== b) out.push(r() < 0.5 ? [a, b] : [b, a]);
    }
    return out;
  }
  /* a word she sets for the person beside her: only words from this list, so nothing unkind can be set */
  var SETWORDS = ['CAT', 'SUN', 'HAT', 'BUS', 'PEN', 'JAM', 'FOX', 'OWL', 'CUP', 'ZIP', 'BEE', 'ICE'];
  var LONG = ['THE KEY IS IN THE HAT', 'MEET ME AT THE GATE', 'LOOK UNDER THE MAT', 'TURN LEFT AT THE TREE'];
  function nameRows(text) { return String(text).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 10).split('').map(function (c) { return { c: c, bits: bitsOf(numOf(c), 5) }; }); }

  /* --- the four later extras --- */
  function shiftLeft(bits) { return bits.slice(1).concat([0]); }   // every lamp moves one place left: the number doubles (the caller keeps the first lamp off)
  function flip(bits, i) { var b = bits.slice(); [i - 1, i, i + 1].forEach(function (k) { if (k >= 0 && k < b.length) b[k] = b[k] ? 0 : 1; }); return b; }   // a tangled switch flips its own lamp and the lamps beside it
  function flipSolve(bits, target) {   // the fewest switches that turn these lamps into the target number; null when no set of switches can
    var n = bits.length, want = bitsOf(target, n).join(''), best = null;
    for (var m = 0; m < (1 << n); m++) {
      var b = bits, list = [];
      for (var i = 0; i < n; i++) if (m >> i & 1) { b = flip(b, i); list.push(i); }
      if (b.join('') === want && (!best || list.length < best.length)) best = list;
    }
    return best;
  }
  var DOUBLES = [3, 5, 12, 21, 60];                                 // Double it: the five starting numbers
  var FLIPS = [[4, 12], [4, 9], [4, 10], [6, 21], [6, 45]];        // Tangled switches: [how many lamps, the number to make]

  g.SwitchEngine = { shiftLeft: shiftLeft, flip: flip, flipSolve: flipSolve, DOUBLES: DOUBLES, FLIPS: FLIPS, vals: vals, value: value, bitsOf: bitsOf, patterns: patterns, maxOf: maxOf, key: key, litVals: litVals, ABC: ABC, letterOf: letterOf, numOf: numOf, encode: encode, decode: decode,
    tryLock: tryLock, readTyped: readTyped, tryRead: tryRead, tryCrack: tryCrack, trySpell: trySpell, foundAll: foundAll, missing: missing, onlyOne: onlyOne,
    rng: rng, hash: hash, POOLS: POOLS, plan: plan, SHIFT: SHIFT, SHAKE: SHAKE, wireShift: wireShift, dialSend: dialSend, dialRead: dialRead, lampSend: lampSend, lampRead: lampRead, wirePlan: wirePlan,
    PICS: PICS, colour: colour, speedTargets: speedTargets, pairs: pairs, SETWORDS: SETWORDS, LONG: LONG, nameRows: nameRows };
})(typeof window !== 'undefined' ? window : module.exports);
