#!/usr/bin/env node
/* make-deck-art.js — the pre-rendered art for the teacher decks (DFM 219f).
 *
 * WHY ART RATHER THAN SHAPES. The May 2026 deck Damien pointed at carries its
 * whole look in 21 pre-rendered PNGs and has not one shape-level gradient in
 * it. That is not a limitation, it is the technique: Apps Script's SlidesApp
 * cannot set a gradient, a soft shadow or a glow, so anything richer than a
 * flat fill has to arrive as a picture. Everything here is generated from code
 * and hosted on Pages, so a deck rebuild never depends on a file somebody made
 * by hand once.
 *
 * DETERMINISTIC BY DESIGN: the starfield uses a seeded generator, so running
 * this twice produces byte-identical files and a rebuild is a no-op in git.
 *
 * Usage: node make-deck-art.js [themeId]      (default: all themes)
 */
const fs = require('fs');
const path = require('path');
/* sharp is installed globally on both of his Macs (never a repo dependency —
   the deck art is a build-time tool, not something the platform ships) */
const sharp = require(require('child_process')
  .execSync('npm root -g').toString().trim() + '/sharp');

/* OUT_ROOT is env-overridable for ONE reason, the same reason pack-content's is:
   so `qa-deck-art` can re-render a theme into a scratch directory and compare it
   byte for byte against the committed art, without a check ever writing over the
   artwork it is checking. Nothing else may set it. */
const OUT_ROOT = process.env.KS3DT_DECK_ART_OUT ||
  path.join(__dirname, '..', '..', 'platform', 'assets', 'img', 'deck');
const W = 1440, H = 810;                 /* 2x the 720x405 deck canvas */

/* ---------------------------------------------------------------- themes ---
   One entry per lesson. Each is a committed colour world, harmonised with that
   lesson's pupil-side skin so the board and her screen belong together. More
   saturated than the May deck by his instruction ("noticeably more vibrant").
   `text` is checked against `ground` at build time by qa-deck-contrast. */
const THEMES = {
  'j1-01': {
    name: 'Mission Control',
    ground: '#0A1430', panel: '#101E46', accent: '#35E0FF', accent2: '#E4B824',
    text: '#FFFFFF', dim: '#A9C4E8',
    motif: 'orbital'          /* starfield + orbital arcs */
  },
  /* Amber Circuit — the object in her hands. The micro:bit is a near-black board
     with red-amber LEDs and a gold edge connector, so the board world is warm
     black and amber glow. Deliberately NOT a starfield: the orbital motif is
     Lesson 1's and stays Lesson 1's. */
  'j1-02': {
    name: 'Amber Circuit',
    ground: '#161006', panel: '#241906', accent: '#FFC24B', accent2: '#FF5A36',
    text: '#FFFFFF', dim: '#E8D9B8',
    motif: 'led-grid'         /* the micro:bit's own 5x5 face + circuit traces */
  },
  /* Arcade Glow — the lesson is a scoreboard, so the deck is a CRT: violet-black
     ground, neon magenta, phosphor green for the win moments. */
  'j1-03': {
    name: 'Arcade Glow',
    ground: '#120720', panel: '#1E0C33', accent: '#FF4FA3', accent2: '#48FF9E',
    text: '#FFFFFF', dim: '#D9C8F2',
    motif: 'scoreboard'       /* a ghosted seven-segment 0 + high-score rules */
  },
  /* The Case File — his own verdict anchors it: "I love the look of the actual
     case board." The deck wears the same world; noir gunmetal, manila folder,
     the red of a CASE stamp. */
  'j1-04': {
    name: 'The Case File',
    ground: '#101418', panel: '#1A2028', accent: '#F5DFA8', accent2: '#FF4D4D',
    text: '#FFFFFF', dim: '#C7CFD9',
    motif: 'casefile'         /* folder tab, fingerprint, pinboard strings */
  },
  /* Premiere Night — the lesson's climax IS a premiere, so the deck is the
     theatre front: velvet black-red, marquee bulbs, two spotlights. */
  'j1-05': {
    name: 'Premiere Night',
    ground: '#1C0910', panel: '#2A1018', accent: '#FF6E8C', accent2: '#FFE9B8',
    text: '#FFFFFF', dim: '#E8C9D2',
    motif: 'marquee'          /* bulb runs + crossed spotlight beams */
  },

  /* ══════════════════════ THE J2/J3 THEMES (K26, 17 Aug 2026) ═══════════════
     His ruling was REUSE — one generator, one house style — with the condition
     that reuse never becomes laziness (DFM 237a). So these two are built to the
     same two-layer motif contract as the five above and are held to the same
     contrast floor, and each is harmonised with its own year's pupil-side world
     so the board and her screen belong to one another (template §4).

     BEING DISTINCT WAS THE HARD PART, and it is worth recording why each choice
     was made rather than leaving it to look arbitrary.

     THE WORKBENCH (J2 Lesson 1) sits nearest to Lesson 2's Amber Circuit, which
     is already a warm dark board with an amber accent. Three things separate
     them, and all three are visible from the back of a room: the ground is an
     iron-warm CHARCOAL (`#1A1512`, lightness 9%) rather than Amber Circuit's
     near-black `#161006` (6%); the accent is COPPER at hue 24 rather than amber
     at hue 40; and the second accent is COLD STEEL — Amber Circuit has no cool
     colour anywhere in it, so a steel-blue hairline is unmistakably not that
     deck. The motif is a workshop rather than a circuit board.

     THE SCREENING ROOM (J3 Lesson 1) sits nearest to Lesson 5's Premiere Night.
     Same discipline: PLUM (hue 305) rather than red-black (hue 340), MARQUEE
     GOLD as the dominant accent rather than pink — and the accent is what a
     slide is mostly coloured by, since every kicker, bullet dot, beacon ring and
     screenshot frame takes it — with red-carpet crimson second (K11f). And the
     motif is the room's INTERIOR (seat backs, the projector's beam, the screen
     itself) where Premiere Night is the building's FRONT (marquee bulbs,
     spotlights). One is where the audience sits; the other is the facade. */
  'j2-01': {
    name: 'The Workbench',
    ground: '#1A1512', panel: '#2B2320', accent: '#F5822F', accent2: '#9FB6C4',
    text: '#FFFFFF', dim: '#D8C4B4',
    motif: 'forge'            /* embers + peg-board wall; bench, vice, anvil, hearth */
  },
  'j3-01': {
    name: 'The Screening Room',
    ground: '#170A16', panel: '#2D1429', accent: '#FFD666', accent2: '#FF4D67',
    text: '#FFFFFF', dim: '#D8BFD2',
    motif: 'screening'        /* beam dust + grain; seats, the beam, the screen */
  },

  /* ══════════════ THE TWO LESSON-2 THEMES (19 Aug 2026) ═════════════════════
     Both palettes are COPIED, value for value, out of the lesson's own
     `<lesson>.deck.json` theme block, which the deck renderer uses for every
     shape and every word on the slide. They are not re-chosen here. If the two
     ever drifted, the board's picture and the board's text would belong to two
     different colour worlds and nothing would say so — the one-fact-one-home
     rule (DFM 144) applied to a palette.

     WHY THE MOTIFS ARE NOT REUSED, and what makes each its own.
     THE BUREAU (J2 Lesson 2) is an office where something is written out again
     in another language: six Scratch blocks on one desk, six lines of Python on
     the other. So the drawing is a TRANSLATOR'S DESK — a nib and an inkwell in
     silhouette, a lamp pooling on the desktop, and the same thing said twice
     down the right of frame in two different hands. It could not be mistaken
     for the Workbench beside it in the same year: that theme is charcoal, copper
     and iron, and its objects are a vice and an anvil.
     THE CALL SHEET (J3 Lesson 2) is a theatre's running order, printed by her
     own program. So the drawing is BACKSTAGE — fly ropes dropping the full
     height of the frame with sandbags on their ends, a work lamp burning warm
     in a cold room, and a clipboard held at an angle. It could not be mistaken
     for the Screening Room beside it: that theme is plum and gold and is the
     view from the back of the AUDIENCE, looking at the beam and the screen.
     One is where the show is watched; this one is where the show is run.

     AND NEITHER DRAWS A HORIZONTAL RULE, which is a named fault class rather
     than a taste: he read Lesson 3's proofs and found "a faint background rule
     [that] lands on the first bullet's baseline and reads as an accidental
     underline". Every straight line in both motifs is VERTICAL or is a curve. */
  'j2-02': {
    name: 'The Bureau',
    ground: '#0E1D1B', panel: '#17302C', accent: '#3FC79A', accent2: '#F2B25C',
    text: '#FFFFFF', dim: '#C6DCD4',
    motif: 'bureau'           /* paper tooth + the same thing said twice; nib, inkwell, lamp */
  },
  'j3-02': {
    name: 'The Call Sheet',
    ground: '#052220', panel: '#0B3A36', accent: '#4DE3A3', accent2: '#FFB43D',
    text: '#FFFFFF', dim: '#B6DED4',
    motif: 'callsheet'        /* punched holes + grain; fly ropes, sandbags, work lamp, clipboard */
  },

  /* ══════════════ THE TWO LESSON-3 THEMES (27 Aug 2026) ═════════════════════
     Both palettes are COPIED, value for value, out of the lesson's own
     `<lesson>.deck.json` theme block, exactly as the Lesson-2 pair are. If the
     two ever drifted, the board's picture and the board's text would belong to
     two different colour worlds and nothing would say so (DFM 144).

     BEING DISTINCT was again the hard part, and both are separated by the two
     things that survive the back of a room: GROUND VALUE and HUE FAMILY.

     THE WORKSHOP (J2 Lesson 3) is the LIGHTEST ground in the whole set — slate
     at 17% lightness, where every other deck sits between 4% and 10%. That
     alone tells it from The Workbench beside it in the same year, which is a 9%
     warm charcoal; and where the Workbench is a warm ground with a warm copper
     accent and one cold hairline, this is a COLD ground with a warm lamp on it,
     which is the opposite arrangement rather than a nearby one. The second
     accent is Fred's own mint, so the board and the character she meets on her
     screen are the same green.

     THE CONTROL ROOM (J3 Lesson 3) is the only NEUTRAL near-black in the set —
     every other ground is tinted (plum, teal, navy, olive, oxblood), this one
     is not — and the only blue-and-magenta pairing anywhere in it. It could not
     be taken for The Screening Room or The Call Sheet beside it in the same
     year: one is plum and gold, the other dark teal, and both are rooms in a
     theatre. This is a mixing desk, which is the lesson itself — a row of
     things, in order, that you can take one out of and add one to.

     AND NEITHER DRAWS A HORIZONTAL RULE. Every straight line in both motifs is
     vertical or is a curve: the fault class he found on an approved deck ("a
     faint background rule [that] lands on the first bullet's baseline and reads
     as an accidental underline") is not allowed back in through a new theme. */
  'j2-03': {
    name: 'The Workshop',
    ground: '#1E2630', panel: '#2B3644', accent: '#FFC15E', accent2: '#5FD6B4',
    text: '#FFFFFF', dim: '#C9D4E2',
    motif: 'workshop'         /* two speech bubbles + a bench lamp, its flex, hung tools */
  },
  /* J2 LESSON 5 — THE SEARCH. The design gives this deck the same theme as
     Lesson 3 (workshop-slate: the slate bench, the amber lamp, the mint), so
     the J2 board stays one room across the loops unit. Same colours, same
     motif: a separate entry only so the art sits under this lesson's own path. */
  'j2-05': {
    name: 'The Workshop',
    ground: '#1E2630', panel: '#2B3644', accent: '#FFC15E', accent2: '#5FD6B4',
    text: '#FFFFFF', dim: '#C9D4E2',
    motif: 'workshop'
  },
  /* J2 LESSON 6 — THE HEADLINER. The design gives this deck the J2 theme the
     .gs knows (workshop-slate), so the J2 board stays one room. Same colours,
     same motif: a separate entry only so the art sits under this lesson's own path. */
  'j2-06': {
    name: 'The Workshop',
    ground: '#1E2630', panel: '#2B3644', accent: '#FFC15E', accent2: '#5FD6B4',
    text: '#FFFFFF', dim: '#C9D4E2',
    motif: 'workshop'
  },
  /* J2 LESSON 7 — CHART CRIMES. The deck carries the J2 workshop-slate theme
     the .gs knows, the same as Lesson 6: a separate entry only so the art sits
     under this lesson's own path. */
  'j2-07': {
    name: 'The Workshop',
    ground: '#1E2630', panel: '#2B3644', accent: '#FFC15E', accent2: '#5FD6B4',
    text: '#FFFFFF', dim: '#C9D4E2',
    motif: 'workshop'
  },
  /* J2 LESSON 8 — THE BAKE SALE MYSTERY. The J2 workshop-slate theme again,
     the same as Lessons 6 and 7: a separate entry only so the art sits under
     this lesson's own path. */
  'j2-08': {
    name: 'The Workshop',
    ground: '#1E2630', panel: '#2B3644', accent: '#FFC15E', accent2: '#5FD6B4',
    text: '#FFFFFF', dim: '#C9D4E2',
    motif: 'workshop'
  },
  'j3-03': {
    name: 'The Control Room',
    ground: '#08090F', panel: '#14161F', accent: '#5AA9FF', accent2: '#FF6EC7',
    text: '#FFFFFF', dim: '#B9C2D6',
    motif: 'desk'             /* a bank of faders at their own heights + a VU arc */
  },
  /* J2 LESSON 4 — THE SCHOOL AFTER THE BELL. A program that chooses is a fork
     in a road with a signpost at it; the lesson's own film draws exactly that,
     so the deck's ground does too: a signpost with a lamp, and two roads that
     leave it. Every straight line in it is a post or a road edge, drawn on a
     slant — never a rule. */
  'j2-04': {
    name: 'The Adventure',
    ground: '#131A2C', panel: '#1E2740', accent: '#E4B824', accent2: '#5FE08A',
    text: '#FFFFFF', dim: '#C9D4E2',
    motif: 'fork'             /* a signpost with a lit lamp, two roads leaving it */
  },
  /* J3 LESSON 4 — THE FACTORY FLOOR. A function is a machine built once and
     fed every order, and the film's machine has a slot in its top, a cog, and a
     chute: the ground carries that silhouette, low and faint, with a run of
     product cards leaving the chute. */
  'j3-04': {
    name: 'The Factory Floor',
    ground: '#0E1218', panel: '#1A2029', accent: '#FFB347', accent2: '#5AA9FF',
    text: '#FFFFFF', dim: '#C4CBD8',
    motif: 'factory'          /* a machine with a hopper, a cog and a chute; cards leaving it */
  },
  /* J1 LESSON 6 — THE OPERATING THEATRE. The pupil side is the theatre's deep
     green-black with a gold edge, so the board wears the same room: a heart
     monitor's trace running low across the frame, and the round theatre lamp
     hung top right. */
  /* J3 LESSON 5 — TWO LIGHTS. Two lighthouse keepers on one dark bay, and a
     boat drifting toward the rocks until every fault is fixed. The board wears
     the bay at night: a lighthouse low right with its beam swept across the
     frame, a second, smaller light far left, and a slow swell along the foot. */
  /* J3 LESSON 6 — THE NIGHT DESK. The design gives this deck the J3 theme the
     .gs knows (control-room), and a deck carries no story (DFM 302), so the
     board wears the control room's own colours and its bank of faders: a
     separate entry only so the art sits under this lesson's own path. */
  'j3-06': {
    name: 'The Control Room',
    ground: '#08090F', panel: '#14161F', accent: '#5AA9FF', accent2: '#FF6EC7',
    text: '#FFFFFF', dim: '#B9C2D6',
    motif: 'desk'
  },
  /* J3 LESSON 7 — TEACH IT TO SEE. The deck carries the J3 control-room theme
     the .gs knows, the same as Lesson 6: a separate entry only so the art sits
     under this lesson's own path. */
  'j3-07': {
    name: 'The Control Room',
    ground: '#08090F', panel: '#14161F', accent: '#5AA9FF', accent2: '#FF6EC7',
    text: '#FFFFFF', dim: '#B9C2D6',
    motif: 'desk'
  },
  /* J3 LESSON 8 — THE INTERN. The deck carries the J3 control-room theme
     the .gs knows, the same as Lessons 6 and 7: a separate entry only so the
     art sits under this lesson's own path. */
  'j3-08': {
    name: 'The Control Room',
    ground: '#08090F', panel: '#14161F', accent: '#5AA9FF', accent2: '#FF6EC7',
    text: '#FFFFFF', dim: '#B9C2D6',
    motif: 'desk'
  },
  /* J3 LESSON 9 — THE TRIBUNAL. The deck carries the J3 control-room theme
     the .gs knows, the same as Lessons 6, 7 and 8: a separate entry only so
     the art sits under this lesson's own path. */
  'j3-09': {
    name: 'The Control Room',
    ground: '#08090F', panel: '#14161F', accent: '#5AA9FF', accent2: '#FF6EC7',
    text: '#FFFFFF', dim: '#B9C2D6',
    motif: 'desk'
  },
  'j3-05': {
    name: 'Two Lights',
    ground: '#0B1424', panel: '#16223A', accent: '#FFC94A', accent2: '#5FC8E8',
    text: '#FFFFFF', dim: '#B8C6DA',
    motif: 'lighthouse'       /* two lights on a night bay, one beam, a low swell */
  },
  'j1-06': {
    name: 'The Operating Theatre',
    ground: '#0A1C21', panel: '#10292F', accent: '#4FE3B8', accent2: '#E4B824',
    text: '#FFFFFF', dim: '#B9D0D2',
    motif: 'theatre'          /* a heart-monitor trace + the round theatre lamp */
  },
  /* J1 LESSON 7 — SWITCHES & SECRETS. The pupil side is a dark room of lamps,
     each one a bit, on or off. The board wears the same room in the deck's own
     lamp-room colours, and the micro:bit's grid of lights is that room's
     motif already: a separate entry so the art sits under this lesson's path. */
  'j1-07': {
    name: 'The Lamp Room',
    ground: '#0B1A1F', panel: '#12272E', accent: '#F2B544', accent2: '#4FE3B8',
    text: '#FFFFFF', dim: '#B9CDD2',
    motif: 'led-grid'         /* a grid of lamps, some lit + circuit traces */
  },
  /* J1 LESSON 8 — PIXEL FACTORY. The pupil page wears the same dark ground as
     the Lamp Room, and a picture is a grid of squares: the lit grid is the
     pixel grid. Same colours, its own entry so the art sits under this path. */
  'j1-08': {
    name: 'The Pixel Factory',
    ground: '#0B1A1F', panel: '#12272E', accent: '#F2B544', accent2: '#4FE3B8',
    text: '#FFFFFF', dim: '#B9CDD2',
    motif: 'led-grid'
  },
  /* J1 LESSON 9 — SOUND BOOTH. The first LIGHT deck: the pupil page is a bright
     sky-blue stage with navy words, and the board wears the same room (his
     ruling, 22 Dec: light, bright stages). The two accents are the page's own
     pink and green, darkened until small words in them read on the light ground. */
  'j1-09': {
    name: 'Sound Booth',
    ground: '#CDEBFF', panel: '#FFFFFF', accent: '#C2185B', accent2: '#0B7358',
    wash: '#FFFFFF',          /* a dark accent blurred over a light ground goes muddy, so this deck's glow is white */
    text: '#1B2456', dim: '#4B5687',
    motif: 'soundwave'        /* a wave with its samples marked + the stepped copy a PC keeps */
  },
  /* J2 LESSON 9 — QUERY QUEST. The second LIGHT deck: the pupil page is a sunny
     festival field, and the board shows the same field. Its red and blue are the
     page's own, both darker so small words in them read on the green. */
  'j2-09': {
    name: 'Lumen Field',
    ground: '#CDEBB0', panel: '#FFFDF4', accent: '#B8271B', accent2: '#195BB0',
    wash: '#FFFFFF',
    text: '#2A2718', dim: '#5B5740',
    motif: 'festival'         /* bunting, two tents and a crowd of tickets, a few of them lit */
  },
  /* J3 LESSON 10 — CLIENT FILES. A LIGHT deck: the pupil page is a pale wooden
     desk covered in sticky notes, and the board shows the same desk. The page's
     coral is darkened here so small words in it read on the wood. */
  'j3-10': {
    name: 'Studio Desk',
    ground: '#EBDDC3', panel: '#FFFDF8', accent: '#B5341B', accent2: '#0B6B66',
    wash: '#FFFFFF',
    text: '#22303A', dim: '#54606A',
    motif: 'studiodesk'       /* wood grain, a folder edge, and a row of sticky notes along the foot */
  },
  /* J1 LESSON 10 — THE PACKET JOURNEY. A LIGHT deck: a pale green Iceland
     morning, the colours of the pupil's own map and of Nan's street. */
  'j1-10': {
    name: 'Iceland Postcard',
    ground: '#DDF3E4', panel: '#FFFDF8', accent: '#B8324A', accent2: '#1F5F7A',
    wash: '#FFFFFF',
    text: '#1F2A37', dim: '#4C5B66',
    motif: 'iceland'          /* snowy hills, tin-roofed houses, and numbered pieces on a cable under the sea */
  },
  /* J1 LESSON 11 — LOOK AT WALTER! A LIGHT deck: the lesson's own dogs in a row
     at the foot, looking up at the yellow board (walter-strip.py). */
  'j1-11': {
    name: 'Walter\'s Board',
    ground: '#FFF1C9', panel: '#FFFFFF', accent: '#6D28D9', accent2: '#B3261E',
    wash: '#FFFFFF',
    text: '#1F1B3A', dim: '#4F4A6B',
    motif: 'dogrow'           /* six dogs along the pavement and one billboard */
  },
  /* J1 LESSON 12 — COMIC DESIGN. A LIGHT deck: newspaper cream, magenta and blue, the comic's own cast along the foot. */
  'j1-12': {
    name: 'Zadie Never Looks Down',
    ground: '#FFF3C4', panel: '#FFFFFF', accent: '#C2185B', accent2: '#1B4FC4',
    wash: '#FFFFFF',
    text: '#17151F', dim: '#4A4658',
    motif: 'comicstrip'       /* printed dots and the cast walking along the foot */
  },
  /* J2 LESSON 11 — WEB DESIGN 1. A LIGHT deck: a warm sky, with the lesson's own black paper cut-outs along the foot. */
  'j2-11': {
    name: 'Gert\'s Hotel',
    ground: '#FFEBD0', panel: '#FFFFFF', accent: '#B3123F', accent2: '#4B2A86',
    wash: '#FFFFFF',
    text: '#1C1230', dim: '#4F4563',
    motif: 'papercut'         /* a low sun and the storybook guests, cut from black paper, on their way to the hotel */
  },
  /* J2 LESSON 12 — WEB DESIGN 2. A LIGHT deck: seaside cream, tomato red and sea green, with the pier's own cats along the foot. */
  'j2-12': {
    name: 'The Cats\u2019 Pier',
    ground: '#FFF3D6', panel: '#FFFFFF', accent: '#B8291A', accent2: '#0F6673',
    wash: '#FFFFFF',
    text: '#14284A', dim: '#44536F',
    motif: 'catspier'         /* a wooden pier over a green sea, with the lesson's cats on it */
  },
  /* J2 LESSON 10 — OUTBREAK. A LIGHT deck: the soft plastic toy box of the pupil
     page, peach and white, with the orange and violet of its buttons darkened
     so small words in them read on the peach. */
  'j2-10': {
    name: 'Toy Box',
    ground: '#FFE9D6', panel: '#FFFDF8', accent: '#B83D0B', accent2: '#5B3CC4',
    wash: '#FFFFFF',
    text: '#1B2A41', dim: '#4E5A6B',
    motif: 'toybox'           /* a row of round toy houses joined by a cable, and one small green worm on its way along it */
  },
  /* J3 LESSON 11 — PROTOTYPE SPRINT. A LIGHT deck: the paper chess-club hall of
     the pupil page, cream paper and cardboard, with its red and its blue
     darkened so small words in them read on the cream. */
  'j3-11': {
    name: 'Paper Hall',
    ground: '#F6EAD2', panel: '#FFFDF8', accent: '#B23A1E', accent2: '#1F5E8C',
    wash: '#FFFFFF',
    text: '#22303A', dim: '#54606A',
    motif: 'paperhall'        /* a chessboard floor, cut-paper chess pieces, and the cardboard box with somebody looking out of it */
  },
  /* J3 LESSON 13 — FILM TRAILER. A LIGHT deck: the queue outside The Pearl, the
     lesson's own wooden people rendered by pearl-strip.js, on the promenade. */
  'j3-13': {
    name: 'Pearl Street',
    ground: '#E9F6FF', panel: '#FFFFFF', accent: '#B8430B', accent2: '#0F6E6A',
    wash: '#FFFFFF',
    text: '#17324D', dim: '#3F5A75',
    motif: 'pearlstreet'      /* the queue for The Pearl, stood along the foot of the slide */
  },
  /* J3 LESSON 12 — ANIMATION. A LIGHT deck: the lesson's own clay, rendered by
     clay-strip.js, on a cream table. */
  'j3-12': {
    name: 'Clay Stage',
    ground: '#FFF3E0', panel: '#FFFFFF', accent: '#CB1F66', accent2: '#5B3FC4',
    wash: '#FFFFFF',
    text: '#2A2440', dim: '#5E5876',
    motif: 'claystage'        /* a clay character in five pictures of one jump, and Gulp waiting with his mouth open */
  }
};

/* a tiny seeded PRNG so the starfield is the same every build */
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function stars(seed, n, opts) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = Math.round(r() * W), y = Math.round(r() * H);
    const rad = (r() * (opts.max - opts.min) + opts.min).toFixed(2);
    const o = (r() * 0.55 + 0.2).toFixed(2);
    out += `<circle cx="${x}" cy="${y}" r="${rad}" fill="#fff" opacity="${o}"/>`;
  }
  return out;
}

/* the orbital grid — wide, slow arcs that read as a control room without
   becoming a pattern the eye fixes on */
function orbits(t, opacity) {
  let out = '';
  const rings = [
    { cx: 1180, cy: 120, r: 520 }, { cx: 1180, cy: 120, r: 700 },
    { cx: 120, cy: 760, r: 460 }, { cx: 120, cy: 760, r: 640 }
  ];
  rings.forEach(o => {
    out += `<circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" fill="none" ` +
      `stroke="${t.accent}" stroke-width="1.5" opacity="${opacity}"/>`;
  });
  return out;
}

/* ---------------------------------------------------------------- motifs ---
   Every theme draws in TWO layers, and every motif fills both: `dust`, the fine
   texture that stops the ground reading as a flat slab, and `lines`, the
   structural drawing that gives the lesson its own world. Two layers, because
   that is exactly what Lesson 1 already had — a starfield and a set of orbital
   arcs — and keeping the same two slots, in the same order, with the same
   whitespace, is what lets Lesson 1's four backgrounds go on rebuilding BYTE
   FOR BYTE while four new worlds are added beside it. `qa-deck-art` proves that
   claim on every run rather than trusting it (DFM 196: the guard was standing
   before the first branch was written).

   Each motif is quieter on `section` backgrounds than on `title`, because the
   text has to win — the density knobs are the same `starCount` / `orbitOpacity`
   the variants already tuned per slide kind. */
function ledDot(cx, cy, r, fill, op) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" opacity="${op}"/>`;
}

const MOTIFS = {
  /* LESSON 1 — untouched, and it must stay untouched. These two lines are the
     whole of the original drawing, moved into the registry unchanged. */
  orbital: {
    dust: (t, o) => stars(o.seed, o.starCount, { min: 0.6, max: 2.2 }),
    lines: (t, op) => orbits(t, op)
  },

  /* LESSON 2 — the micro:bit's own face. A 5x5 LED matrix, glowing, sitting
     right of frame at the size it would be if the board were held up to the
     projector, plus the loose dots of a board's other components. */
  'led-grid': {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      /* the 5x5 face — the one thing every pupil will be holding */
      const cell = o.quiet ? 34 : 62, x0 = o.quiet ? 1250 : 1010, y0 = o.quiet ? 36 : 190;
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
          /* a fixed diagonal reads as a lit pattern rather than a dead grid */
          const lit = (row + col) % 3 === 0;
          out += ledDot(x0 + col * cell, y0 + row * cell, (lit ? 13 : 9) * (o.quiet ? 0.6 : 1),
            t.accent, (lit ? 0.30 : 0.12).toFixed(2));
        }
      }
      /* the scattered components — deterministic, and sparse enough to read as
         texture rather than as a second pattern competing with the face */
      const n = Math.round(o.starCount * 0.45);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.6 + 0.6).toFixed(2), t.accent2, (r() * 0.22 + 0.06).toFixed(2));
      }
      return out;
    },
    lines: (t, op, o) => {
      /* circuit traces: orthogonal, with the mitred corner a real board has */
      const paths = [
        o && o.quiet ? 'M0,120 H210 L270,180 H400' : 'M0,120 H210 L300,210 H520', 'M0,690 H160 L250,600 H470',
        o && o.quiet ? `M${W},210 H1210 L1180,180 H1040` : `M${W},250 H1210 L1120,340 H960`, `M${W},640 H1260 L1170,730 H900`
      ];
      return paths.map(d => `<path d="${d}" fill="none" stroke="${t.accent}" ` +
        `stroke-width="2" opacity="${op}" stroke-linejoin="miter"/>`).join('') +
        /* the gold edge connector's pin teeth, along the very bottom */
        Array.from({ length: 24 }, (_, i) =>
          `<rect x="${300 + i * 36}" y="${H - 14}" width="14" height="14" ` +
          `fill="${t.accent}" opacity="${(op * 0.9).toFixed(3)}"/>`).join('');
    }
  },

  /* LESSON 3 — a scoreboard on a CRT. A single huge seven-segment 0 ghosted
     right of frame (the number her forever loop will be showing), the ruled
     lines of a high-score table, and the faintest scanline whisper. */
  scoreboard: {
    dust: (t, o) => {
      /* the 0, drawn as the six segments a real seven-segment digit lights */
      const X = 1040, Y = 175, w = 250, h = 460, s = 34, g = 12;
      const seg = (x, y, ww, hh) =>
        `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="${s / 2}" ` +
        `fill="${t.accent}" opacity="0.13"/>`;
      const d =
        seg(X + s, Y, w - s * 2, s) +                                  /* top    */
        seg(X + s, Y + h - s, w - s * 2, s) +                           /* bottom */
        seg(X, Y + s + g, s, h / 2 - s - g * 1.5) +                     /* upper L */
        seg(X, Y + h / 2 + g / 2, s, h / 2 - s - g * 1.5) +             /* lower L */
        seg(X + w - s, Y + s + g, s, h / 2 - s - g * 1.5) +             /* upper R */
        seg(X + w - s, Y + h / 2 + g / 2, s, h / 2 - s - g * 1.5);      /* lower R */
      /* CRT scanlines — every fourth row, and barely there */
      let scan = '';
      for (let y = 0; y < H; y += 4) {
        scan += `<rect x="0" y="${y}" width="${W}" height="1" fill="#000" opacity="0.10"/>`;
      }
      return d + scan;
    },
    lines: (t, op) => {
      /* the ruled lines of a high-score table, left of frame */
      let out = '';
      for (let i = 0; i < 7; i++) {
        out += `<rect x="90" y="${175 + i * 66}" width="640" height="1.5" ` +
          `fill="${t.accent}" opacity="${(op * (i === 0 ? 1.6 : 0.7)).toFixed(3)}"/>`;
      }
      /* and the phosphor rule under the top row — the current leader */
      out += `<rect x="90" y="${175 + 66}" width="240" height="3" ` +
        `fill="${t.accent2}" opacity="${(op * 1.5).toFixed(3)}"/>`;
      return out;
    }
  },

  /* LESSON 4 — the case file. A kraft folder tab along the top edge, one
     fingerprint low-right, and the red strings of a pinboard crossing the
     corners. Noir, but never so dark that the manila stops reading. */
  casefile: {
    dust: (t, o) => {
      /* the fingerprint: concentric arcs, offset so they read as a whorl and
         not as a target */
      let out = '';
      for (let i = 0; i < 14; i++) {
        const rr = 26 + i * 15;
        const cx = 1215 + Math.round(Math.sin(i * 0.6) * 9);
        const cy = 610 + Math.round(Math.cos(i * 0.5) * 7);
        out += `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" ` +
          `stroke="${t.accent}" stroke-width="2" opacity="0.055" ` +
          `stroke-dasharray="${170 + i * 22} ${60 + i * 6}"/>`;
      }
      /* paper tooth — sparse specks so the ground reads as card, not as glass */
      const r = rng(o.seed);
      const n = Math.round(o.starCount * 0.7);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.3 + 0.5).toFixed(2), t.accent, (r() * 0.10 + 0.03).toFixed(2));
      }
      return out;
    },
    lines: (t, op) => {
      /* FIRST, kill the haze. The shared radial lifts the middle of every ground
         towards `panel`, which on a gunmetal palette turns the centre of the
         slide into flat grey mist — the generic look he calls ugly, and it is
         the one thing a case file must not be. A dark wash and a heavy vignette
         put the noir back before anything is drawn on top. (Lesson 1 is
         untouched by this: it is drawn by its own branch.) */
      const wash =
        `<rect width="${W}" height="${H}" fill="${t.ground}" opacity="0.62"/>` +
        `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W * 0.78}" ry="${H * 0.72}" ` +
        `fill="none" stroke="#000" stroke-width="300" opacity="0.42" filter="url(#soft2)"/>`;
      /* the folder tab. Anchored LEFT and only a third of the width, which is
         where the tab of a file sitting proud in a drawer actually is — the
         full-width version read as a random notch in a bar. */
      const tab =
        `<rect x="0" y="0" width="${W}" height="10" fill="${t.accent}" ` +
        `opacity="${(op * 3.2).toFixed(3)}"/>` +
        `<path d="M96,10 H392 L436,74 H150 Z" fill="${t.accent}" ` +
        `opacity="${(op * 2.6).toFixed(3)}"/>` +
        `<path d="M96,10 H392 L436,74 H150 Z" fill="none" stroke="${t.accent}" ` +
        `stroke-width="2" opacity="${(op * 5).toFixed(3)}"/>`;
      /* pinboard strings — the stamp red has to be SEEN or the board is just
         grey; they run corner to corner behind everything */
      const strings = [
        { d: `M-20,168 L392,-20`, o: 1.0 },
        { d: `M${W + 20},130 L${W - 330},-20`, o: 0.85 },
        { d: `M-20,${H - 205} L330,${H + 20}`, o: 0.75 },
        { d: `M${W + 20},${H - 150} L${W - 250},${H + 20}`, o: 0.6 }
      ].map(s => `<path d="${s.d}" stroke="${t.accent2}" stroke-width="2.5" ` +
        `fill="none" opacity="${(op * 4.5 * s.o).toFixed(3)}"/>`).join('');
      return wash + strings + tab;
    }
  },

  /* LESSON 5 — the theatre front. Runs of marquee bulbs top and bottom, and two
     spotlight beams crossing behind where the wordmark sits. */
  marquee: {
    dust: (t, o) => {
      /* the bulb runs. Every third bulb is brighter, the way a real marquee
         chases — a perfectly even run reads as a dotted line, not as lights. */
      let out = '';
      const step = 48;
      for (let x = 30; x < W; x += step) {
        const i = Math.round((x - 30) / step);
        const bright = i % 3 === 0;
        [34, H - 34].forEach(y => {
          out += ledDot(x, y, bright ? 9 : 6, t.accent2, (bright ? 0.42 : 0.18).toFixed(2));
          if (bright) out += ledDot(x, y, 20, t.accent2, '0.07');
        });
      }
      /* film grain */
      const r = rng(o.seed);
      const n = Math.round(o.starCount * 1.1);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.1 + 0.4).toFixed(2), '#fff', (r() * 0.10 + 0.03).toFixed(2));
      }
      return out;
    },
    lines: (t, op) => {
      /* Two spotlights washing the stage — they SPLAY OUTWARDS from high centre.
         The first version crossed, and crossing beams draw a enormous letter V
         across the middle of every slide: the eye reads a letterform before it
         reads anything written on top of it, and the text would have had to
         fight it. Splayed and much fainter, they light the slide instead of
         decorating it. */
      const beams = [
        `M560,-40 L690,-40 L250,${H + 40} L-140,${H + 40} Z`,
        `M${W - 560},-40 L${W - 690},-40 L${W - 250},${H + 40} L${W + 140},${H + 40} Z`
      ].map(d => `<path d="${d}" fill="${t.accent2}" opacity="${(op * 0.30).toFixed(3)}" ` +
        `filter="url(#soft)"/>`).join('');
      /* the lamp flare where each beam leaves its housing */
      const lamps = [610, W - 610].map(x =>
        `<ellipse cx="${x}" cy="-10" rx="150" ry="90" fill="${t.accent2}" ` +
        `opacity="${(op * 1.1).toFixed(3)}" filter="url(#soft)"/>`).join('');
      return beams + lamps;
    }
  },

  /* J2 LESSON 1 — THE WORKBENCH. The room after hours: the hearth still warm at
     one end, embers going up, a peg-board of tools on the wall and the bench
     itself running across the lower third with a vice clamped to it. Everything
     is silhouette and glow, because a background that draws itself in detail
     competes with the words written on top of it. */
  forge: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      /* THE PEG-BOARD, upper right: a regular grid of small holes, which is what
         a tool wall actually looks like from across a room. Regular on purpose —
         it is the one ORDERED thing in the drawing, and it reads as a wall
         rather than as scatter. Kept faint: it sits behind the heading. */
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 9; col++) {
          out += ledDot(1010 + col * 46, 92 + row * 46, 4.5, t.accent2, '0.10');
        }
      }
      /* THE EMBERS. The year's pupil-side world has sparks drifting up, so the
         board has them too. Weighted DOWNWARDS — an ember has just left the
         hearth, so most of them are still low — and warmest at the bottom. */
      const n = Math.round(o.starCount * 1.15);
      for (let i = 0; i < n; i++) {
        /* y biased low by squaring the random draw, which puts roughly three
           quarters of them in the bottom half without any of them being placed
           by hand */
        const y = Math.round(H - Math.pow(r(), 2) * H);
        const x = Math.round(r() * W);
        const rad = (r() * 2.0 + 0.7).toFixed(2);
        const hot = y > H * 0.62;
        out += ledDot(x, y, rad, hot ? t.accent : t.dim,
          (r() * (hot ? 0.42 : 0.20) + 0.08).toFixed(2));
      }
      return out;
    },
    lines: (t, op) => {
      /* THE HEARTH, low left. A blurred wash, not a shape: an ellipse with a
         hard edge reads as something somebody drew (the generic look he calls
         ugly), and blurred it reads as heat. */
      const hearth =
        `<ellipse cx="140" cy="${H - 30}" rx="360" ry="190" fill="${t.accent}" ` +
        `opacity="${(op * 1.35).toFixed(3)}" filter="url(#soft)"/>`;
      /* ── NOT ONE STRAIGHT RULE ANYWHERE, AND THAT IS THE DESIGN, NOT A TASTE ─
         He read the finished Lesson 3 proofs and found "a faint background rule
         [that] lands on the first bullet's baseline and reads as an accidental
         underline". It was reported rather than fixed, because fixing it meant
         redrawing artwork he had already approved. It is a KNOWN fault class, so
         no new theme gets to reproduce it: the bench is not drawn as a line
         across the slide, it is IMPLIED by two objects standing at the same
         height in the bottom corners. A soft silhouette can sit behind a
         sentence; a horizontal rule cannot. */

      /* THE VICE, bottom left — the one object in a workshop that says "work is
         held here while it is worked on". Jaws, slide, screw and handle. */
      const vy = H - 74;
      const vice =
        `<rect x="196" y="${vy - 54}" width="88" height="30" rx="3" fill="${t.accent2}" ` +
        `opacity="${(op * 1.5).toFixed(3)}"/>` +
        `<rect x="290" y="${vy - 58}" width="32" height="34" rx="3" fill="${t.accent2}" ` +
        `opacity="${(op * 1.9).toFixed(3)}"/>` +
        `<rect x="232" y="${vy - 24}" width="40" height="34" fill="${t.accent2}" ` +
        `opacity="${(op * 1.3).toFixed(3)}"/>` +
        `<rect x="200" y="${vy + 10}" width="104" height="16" rx="4" fill="${t.accent2}" ` +
        `opacity="${(op * 1.3).toFixed(3)}"/>` +
        `<rect x="322" y="${vy - 47}" width="86" height="9" rx="4" fill="${t.accent2}" ` +
        `opacity="${(op * 1.6).toFixed(3)}"/>` +
        `<circle cx="416" cy="${vy - 42.5}" r="13" fill="none" stroke="${t.accent2}" ` +
        `stroke-width="7" opacity="${(op * 1.6).toFixed(3)}"/>`;

      /* THE ANVIL, bottom right. Three parts, because that is what makes the
         silhouette readable rather than a lump: the long top face with the horn
         tapering off it, the narrow waist beneath, and the flared base. An anvil
         is the one workshop object that is recognisable in outline alone, which
         is why it carries the theme instead of a hammer. */
      const ax = 990, ay = H - 214;
      const anvil =
        `<g transform="translate(${ax},${ay})" fill="${t.accent}" ` +
        `opacity="${(op * 1.5).toFixed(3)}">` +
        `<path d="M26,0 H244 Q302,4 334,26 Q294,34 244,34 H26 Q10,34 10,17 Q10,0 26,0 Z"/>` +
        `<path d="M116,34 H172 L186,116 H102 Z"/>` +
        `<path d="M64,116 H222 L242,162 H44 Z"/>` +
        `</g>`;
      return hearth + vice + anvil;
    }
  },

  /* J3 LESSON 1 — THE SCREENING ROOM. Seen from the back of the room: the seat
     backs in front of you, the projector's beam going over your shoulder, and
     the screen itself lit at the far end. The year's world is plum velvet and
     one beam sweeping, so the board is the same room with the house lights down. */
  screening: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      /* DUST IN THE BEAM. The specks are only visible where the light is, so
         they are placed INSIDE the wedge rather than sprinkled over the slide:
         the beam leaves the projector high left and widens to the right, so the
         band a mote may sit in gets taller the further right it is. That is what
         makes it read as light rather than as noise. */
      const n = Math.round(o.starCount * 1.25);
      for (let i = 0; i < n; i++) {
        const fx = r();                         /* how far along the beam */
        const x = Math.round(60 + fx * (W - 60));
        const mid = 150 + fx * 250;             /* the beam's centre line */
        const spread = 34 + fx * 190;           /* and how wide it is there */
        const y = Math.round(mid + (r() - 0.5) * spread);
        if (y < 0 || y > H) continue;
        const rad = (r() * 1.7 + 0.5).toFixed(2);
        out += ledDot(x, y, rad, '#fff', (r() * 0.34 + 0.10).toFixed(2));
      }
      /* FILM GRAIN over the whole frame, so the plum is card and not glass */
      const g = Math.round(o.starCount * 0.55);
      for (let i = 0; i < g; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.1 + 0.4).toFixed(2), t.dim, (r() * 0.11 + 0.03).toFixed(2));
      }
      return out;
    },
    lines: (t, op) => {
      /* THE BEAM, as one soft wedge. Deliberately NOT two crossing beams: that
         is Lesson 5's marquee, and crossing beams draw a letterform across the
         middle of every slide (the fault already found and fixed there). */
      const beam =
        `<path d="M-30,116 L-30,184 L${W + 40},${H * 0.92} L${W + 40},${H * 0.10} Z" ` +
        `fill="${t.accent}" opacity="${(op * 0.55).toFixed(3)}" filter="url(#soft2)"/>` +
        `<ellipse cx="-10" cy="150" rx="120" ry="70" fill="${t.accent}" ` +
        `opacity="${(op * 1.0).toFixed(3)}" filter="url(#soft)"/>`;
      /* THE SCREEN, right of frame — AND IT IS A GLOW, NOT AN OUTLINE.
         The first version drew it as a clean rectangle with a gold edge, and the
         edge landed exactly where a bullets slide's text runs: a bright border
         behind sentences reads as a box somebody drew round them. That is the
         fault he found on Lesson 3's proofs and reported ("a faint background
         rule … reads as an accidental underline") — a known class, so it does
         not get reproduced in a new theme. Blurred and unbordered it is also
         truer to the room: from the back seats the screen is light, not a frame. */
      /* Placed HIGH RIGHT and running off the edge of the frame, because that is
         where a slide has least writing on it: the heading is short and starts at
         the left, and the bullets begin below. The room is seen at an angle from
         the back, so a screen that leaves the frame is what the geometry of the
         room would actually give you. */
      const screen =
        `<rect x="1078" y="58" width="420" height="228" rx="8" fill="${t.dim}" ` +
        `opacity="${(op * 1.1).toFixed(3)}"/>` +
        `<rect x="1048" y="34" width="470" height="276" rx="24" fill="${t.dim}" ` +
        `opacity="${(op * 1.1).toFixed(3)}" filter="url(#soft)"/>`;
      /* THE SEATS. Two staggered rows of seat backs along the bottom edge, the
         near row larger and darker — which is the whole trick that says "you are
         standing at the back". Silhouettes in the crimson, so the second accent
         is somewhere the eye actually meets it. Curves, never rules, and low
         enough that only the crowns of the far row reach the text band. */
      let seats = '';
      const row = (y, w, h, gap, opa, colour) => {
        let s = '';
        for (let x = -w / 2; x < W + w; x += w + gap) {
          s += `<path d="M${x},${H} L${x},${y + h * 0.35} ` +
            `Q${x},${y} ${x + w * 0.5},${y} Q${x + w},${y} ${x + w},${y + h * 0.35} ` +
            `L${x + w},${H} Z" fill="${colour}" opacity="${opa}"/>`;
        }
        return s;
      };
      /* TWO ROWS AT CLEARLY DIFFERENT HEIGHTS. Made the same height they merged
         into one crimson stripe along the bottom edge — a rule by accident,
         which is the thing this theme is not allowed to do. The far row's crowns
         standing well above the near row's is also the only thing that says
         "there are rows", i.e. that this is a room and not a border. */
      seats += row(H - 96, 150, 96, 26, (op * 1.5).toFixed(3), t.accent2);
      seats += row(H - 44, 196, 44, 46, (op * 1.9).toFixed(3), t.accent2);
      return beam + screen + seats;
    }
  },

  /* J2 LESSON 2 — THE BUREAU. A translator's desk after the office has gone
     quiet: one lamp still lit over it, a nib and an inkwell lying where they
     were put down, and, pinned up the right-hand side, the same six things
     written out twice — once in blocks, once in lines. That last part is the
     lesson itself turned into wallpaper, and it is the only ORDERED thing in
     the drawing, which is what makes it read as a wall of work rather than as
     scatter (the peg-board's trick, on a different object). */
  bureau: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      /* THE SAME THING SAID TWICE, eight rows down the right of frame. On the
         left of each pair a rounded BAR — a block, the shape she has been
         dragging since Year 8. On the right, three small squares — a line of
         type. Kept faint: on a bullets slide a screenshot sits over this
         column, and on every other slide it has to stay behind the heading. */
      for (let i = 0; i < 8; i++) {
        const y = 96 + i * 74;
        out += `<rect x="1006" y="${y}" width="118" height="26" rx="9" ` +
          `fill="${t.accent}" opacity="0.11"/>`;
        for (let k = 0; k < 3; k++) {
          out += `<rect x="${1168 + k * 46}" y="${y + 8}" width="34" height="10" rx="3" ` +
            `fill="${t.accent2}" opacity="0.10"/>`;
        }
      }
      /* PAPER TOOTH. Sparse specks so the ground reads as laid paper under a
         lamp rather than as glass — the same reason the case file has it. */
      const n = Math.round(o.starCount * 0.85);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.3 + 0.5).toFixed(2), t.dim, (r() * 0.10 + 0.03).toFixed(2));
      }
      return out;
    },
    lines: (t, op) => {
      /* THE LAMP, top left, where a desk lamp actually is: above the work,
         throwing down. Amber, because amber is the second accent and a colour
         that appears nowhere the eye meets it is a colour that is not in the
         theme. Blurred — a hard ellipse reads as a shape somebody drew. */
      const lamp =
        `<ellipse cx="210" cy="-30" rx="330" ry="240" fill="${t.accent2}" ` +
        `opacity="${(op * 1.25).toFixed(3)}" filter="url(#soft)"/>`;
      /* THE NIB, bottom left. A fountain-pen nib is recognisable in outline
         alone — a tapered leaf, a slit down the middle, one round breather
         hole — which is why it carries the theme instead of a pen, and it is
         drawn tip-DOWN as it would lie on a desk. */
      const nx = 168, ny = H - 250;
      const nib =
        `<g transform="translate(${nx},${ny}) rotate(-18)" opacity="${(op * 1.6).toFixed(3)}">` +
        `<path d="M0,0 Q34,14 34,86 Q34,168 17,208 Q0,168 0,86 Q0,14 0,0 Z" ` +
        `transform="translate(-17,0)" fill="${t.accent}"/>` +
        `<rect x="-1.6" y="70" width="3.2" height="126" fill="${t.ground}" opacity="0.85"/>` +
        `<circle cx="0" cy="62" r="9" fill="${t.ground}" opacity="0.85"/>` +
        `</g>`;
      /* THE INKWELL, to its right. Squat body, short neck, a glint on the
         shoulder — the object that says the nib is not a decoration. */
      const ix = 300, iy = H - 118;
      const well =
        `<g transform="translate(${ix},${iy})" opacity="${(op * 1.5).toFixed(3)}">` +
        `<path d="M-62,0 Q-70,-74 -34,-86 L34,-86 Q70,-74 62,0 Z" fill="${t.accent2}"/>` +
        `<rect x="-26" y="-108" width="52" height="26" rx="7" fill="${t.accent2}"/>` +
        `<ellipse cx="-24" cy="-58" rx="13" ry="22" fill="${t.text}" opacity="0.20"/>` +
        `</g>`;
      /* ONE STROKE OF INK, and it is a CURVE that climbs. Not a rule: a rule
         across a slide lands on a bullet's baseline and reads as an underline,
         which is a fault he found on an approved deck and which no new theme is
         allowed to reproduce. This one starts at the nib and leaves the frame. */
      const stroke =
        `<path d="M196,${H - 62} Q470,${H - 150} 690,${H - 92} T${W + 40},${H - 210}" ` +
        `fill="none" stroke="${t.accent}" stroke-width="7" stroke-linecap="round" ` +
        `opacity="${(op * 1.1).toFixed(3)}"/>`;
      return lamp + stroke + nib + well;
    }
  },

  /* J3 LESSON 2 — THE CALL SHEET. Backstage, not front of house: the fly ropes
     coming down out of the grid with their sandbags on, one work lamp burning
     because the house lights are off, and the call sheet itself on a clipboard,
     held at an angle the way anything held in one hand is. */
  callsheet: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      /* THE PUNCHED HOLES of a ring binder, down the left margin. It is the one
         thing every call sheet in every theatre has in common, it is VERTICAL,
         and it cannot be mistaken for anything else on a slide. Kept to the top
         half so it never runs into the clipboard standing at the bottom. */
      for (let i = 0; i < 7; i++) {
        out += `<circle cx="44" cy="${72 + i * 68}" r="11" fill="none" ` +
          `stroke="${t.dim}" stroke-width="3" opacity="0.14"/>`;
      }
      /* GRAIN over the whole frame, so the teal is card and not glass. */
      const n = Math.round(o.starCount * 0.95);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.2 + 0.45).toFixed(2), t.dim, (r() * 0.10 + 0.03).toFixed(2));
      }
      return out;
    },
    lines: (t, op) => {
      /* THE FLY SYSTEM, hard right. Four ropes out of the grid with sandbags on
         their ends — the thing you are standing under backstage, and the thing
         you are never standing under in the auditorium, which is what separates
         this theme from the Screening Room in the same year.
         PLACED RIGHT AND HIGH ON PURPOSE: ropes are vertical so they can never
         land on a bullet's baseline (the accidental-underline class), and the
         bags stop above the middle of the frame so nothing hangs behind a
         sentence. On a bullets slide this is the column the screenshot covers.
         THE BAG IS LONG AND NARROW, not a trapezoid: the first version read as
         four plant pots, which is a drawing nobody can name. */
      /* MOVED INTO THE TOP-RIGHT CORNER AND SHORTENED, after the proofs were read
         (19 Aug 2026). The first version hung the bags down to 60% of the frame
         and they sat behind the right-hand end of every bullet and every centred
         closer line — visual noise behind words, which is the one thing a
         background is not allowed to be. The heading is short and left-aligned
         and the kicker is top-left, so the corner above the text band is the
         part of a slide that is genuinely empty on every kind. */
      const ropes = [
        { x: 1200, bag: 168 }, { x: 1272, bag: 228 },
        { x: 1348, bag: 132 }, { x: 1420, bag: 206 }
      ].map(r2 =>
        `<rect x="${r2.x}" y="0" width="2.5" height="${r2.bag}" fill="${t.accent}" ` +
        `opacity="${(op * 1.6).toFixed(3)}"/>` +
        `<path d="M${r2.x - 15},${r2.bag} L${r2.x + 17},${r2.bag} ` +
        `L${r2.x + 20},${r2.bag + 104} Q${r2.x + 1},${r2.bag + 120} ${r2.x - 18},${r2.bag + 104} Z" ` +
        `fill="${t.accent}" opacity="${(op * 1.3).toFixed(3)}"/>`).join('');
      /* THE WORK LAMP, low left, standing at the side of the stage and pooling
         on the floor — the one warm source in a cold room, and the only place
         the orange appears, because a colour the eye never meets is not in the
         theme. Blurred: a hard ellipse reads as a shape somebody drew. */
      const lamp =
        `<ellipse cx="150" cy="${H + 40}" rx="380" ry="270" fill="${t.accent2}" ` +
        `opacity="${(op * 1.5).toFixed(3)}" filter="url(#soft)"/>` +
        `<ellipse cx="150" cy="${H - 26}" rx="54" ry="38" fill="${t.accent2}" ` +
        `opacity="${(op * 2.2).toFixed(3)}" filter="url(#soft)"/>`;
      /* THE CLIPBOARD, standing in that pool, tilted the way anything held in
         one hand is. The SHEET IS DRAWN, not glowed: the first version blurred
         it into the ground at stdDeviation 70 and left the clip hanging in mid
         air — an orange blob with nothing under it, which is a drawing nobody
         can name. It is a flat pale rectangle at low opacity instead, so it
         reads as paper without ever competing with a sentence, and the ruled
         rows on it are SHORT and sit inside the board's own tilt, so no line of
         them crosses the slide. */
      const rows = Array.from({ length: 5 }, (_, i) =>
        `<rect x="30" y="${58 + i * 38}" width="${i % 2 ? 138 : 182}" height="6" rx="3" ` +
        `fill="${t.ground}" opacity="0.34"/>`).join('');
      /* AND THE CLIPBOARD DROPPED INTO THE BOTTOM BAND, for the same reason and
         found the same way: at its old height its clip and the top third of its
         sheet sat under the bullets on four slides and under the centred closer
         lines on a fifth. Only its top ~200pt shows now, standing in the lamp's
         pool the way a board propped against a wall would — and it is dimmer,
         because a pale slab behind a sentence is a slab whatever it depicts. */
      const cb =
        `<g transform="translate(168,${H - 196}) rotate(-8)">` +
        `<rect x="0" y="0" width="252" height="300" rx="10" fill="${t.dim}" ` +
        `opacity="${(op * 1.15).toFixed(3)}"/>` +
        rows +
        `<rect x="78" y="-18" width="94" height="30" rx="9" fill="${t.accent2}" ` +
        `opacity="${(op * 2.0).toFixed(3)}"/>` +
        `<rect x="104" y="-35" width="42" height="21" rx="7" fill="${t.accent2}" ` +
        `opacity="${(op * 1.7).toFixed(3)}"/>` +
        `</g>`;
      return lamp + ropes + cb;
    }
  },

  /* J2 LESSON 3 — THE WORKSHOP. Somebody in a shed has built a machine that
     talks back, and the hour is spent making one and then handing it to
     somebody else to try. So the drawing is THE BENCH AT NIGHT: two speech
     bubbles overlapping where the work is, the lamp that is the only light in
     the room, its flex dropping out of frame, and a rack of tools hung behind. */
  workshop: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      /* A RACK OF HUNG TOOLS down the right of frame: each a vertical shaft
         with a loop at the top, each a different length, the way tools actually
         hang on a board. Kept faint — on a bullets slide a screenshot sits over
         this column, and on every other slide it stays behind the heading. */
      if (o.quiet) out += '<g transform="translate(0,-36) scale(1,0.85)">';
      for (let i = 0; i < 7; i++) {
        const x = 1046 + i * 52;
        const len = 108 + ((i * 37) % 5) * 26;
        out += `<circle cx="${x}" cy="88" r="11" fill="none" stroke="${t.accent2}" ` +
          `stroke-width="5" opacity="0.13"/>`;
        out += `<rect x="${x - 4}" y="99" width="8" height="${len}" rx="4" ` +
          `fill="${t.accent2}" opacity="0.11"/>`;
        out += `<rect x="${x - 13}" y="${99 + len - 26}" width="26" height="30" rx="7" ` +
          `fill="${t.accent}" opacity="0.10"/>`;
      }
      if (o.quiet) out += '</g>';
      /* SAWDUST, so the ground reads as a workshop under a lamp, not as glass. */
      const n = Math.round(o.starCount * 0.8);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.4 + 0.5).toFixed(2), t.dim, (r() * 0.10 + 0.03).toFixed(2));
      }
      return out;
    },
    lines: (t, op, o) => {
      /* THE LAMP, hung top left as a bench lamp is, throwing down. Its stem
         goes UP out of frame — a vertical, never a rule. */
      const lamp =
        `<ellipse cx="252" cy="10" rx="360" ry="252" fill="${t.accent}" ` +
        `opacity="${(op * 1.2).toFixed(3)}" filter="url(#soft)"/>` +
        `<rect x="248" y="-40" width="7" height="118" fill="${t.dim}" ` +
        `opacity="${(op * 1.4).toFixed(3)}"/>` +
        `<path d="M182,120 L322,120 L286,74 L218,74 Z" fill="${t.accent}" ` +
        `opacity="${(op * 1.9).toFixed(3)}"/>`;
      /* TWO SPEECH BUBBLES, overlapping, low left. The whole lesson is a program
         that asks and a person who answers, so the machine's bubble is drawn in
         the accent and the person's in the mint behind it, and they overlap
         because that is what a conversation is. Outlines only — a filled bubble
         at this size reads as a blob. */
      const bx = 210, by = H - 232;
      const bubbles =
        `<g opacity="${(op * 1.5).toFixed(3)}">` +
        `<path d="M${bx - 130},${by} q0,-58 74,-58 h150 q74,0 74,58 q0,58 -74,58 ` +
        `h-108 l-52,44 v-44 q-64,-6 -64,-58 Z" fill="none" stroke="${t.accent}" ` +
        `stroke-width="7" stroke-linejoin="round"/>` +
        `<path d="M${bx + 92},${by + 128} q0,-50 64,-50 h132 q64,0 64,50 q0,50 -64,50 ` +
        `h-96 l-46,38 v-38 q-54,-6 -54,-50 Z" fill="none" stroke="${t.accent2}" ` +
        `stroke-width="7" stroke-linejoin="round"/>` +
        `</g>`;
      /* THREE DOTS inside the machine's bubble: the one thing on a screen that
         says a program is thinking, and the state Fred is in most of the hour. */
      let dots = `<g opacity="${(op * 2.0).toFixed(3)}">`;
      for (let k = 0; k < 3; k++) {
        dots += `<circle cx="${bx - 46 + k * 46}" cy="${by + 2}" r="11" fill="${t.accent}"/>`;
      }
      dots += `</g>`;
      /* THE FLEX, dropping from the lamp and leaving frame at the bottom. A
         curve, not a line. */
      const flex =
        `<path d="M252,120 Q214,300 268,470 T196,${H + 40}" fill="none" ` +
        `stroke="${t.dim}" stroke-width="5" stroke-linecap="round" ` +
        `opacity="${(op * 0.9).toFixed(3)}"/>`;
      if (o && o.quiet) {
        return lamp + `<path d="M252,120 Q60,190 66,360 T150,${H + 40}" fill="none" stroke="${t.dim}" ` +
          `stroke-width="5" stroke-linecap="round" opacity="${(op * 0.9).toFixed(3)}"/>` +
          '<g transform="translate(0,162) scale(0.8)">' + bubbles + dots + '</g>';
      }
      return lamp + flex + bubbles + dots;
    }
  },

  /* J2 LESSON 4 — THE FORK. A signpost, its lamp lit, and two roads leaving
     it at a slant; the lesson's own image (the film's second chapter). */
  fork: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      /* faint stars: the adventure is set after the bell, doors open, lights off */
      const n = Math.round(o.starCount * 0.9);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.5 + 0.5).toFixed(2), t.dim, (r() * 0.12 + 0.03).toFixed(2));
      }
      return out;
    },
    lines: (t, op, o) => {
      /* THE SIGNPOST, low left: a post, a plate, and a lamp on top that is LIT —
         the whole lesson is a lamp lighting TRUE. The lamp's glow is a soft
         ellipse, the plate a rounded rectangle, the post a vertical. */
      const px = 236, top = H - 400;
      const post =
        `<rect x="${px - 6}" y="${top + 40}" width="12" height="${H - top + 20}" rx="6" ` +
        `fill="${t.dim}" opacity="${(op * 1.2).toFixed(3)}"/>`;
      const lamp =
        `<ellipse cx="${px}" cy="${top + 10}" rx="150" ry="120" fill="${t.accent2}" ` +
        `opacity="${(op * 0.9).toFixed(3)}" filter="url(#soft)"/>` +
        `<circle cx="${px}" cy="${top + 10}" r="34" fill="${t.accent2}" opacity="${(op * 2.2).toFixed(3)}"/>`;
      const plate =
        `<rect x="${px - 92}" y="${top + 88}" width="184" height="58" rx="14" fill="none" ` +
        `stroke="${t.accent}" stroke-width="7" opacity="${(op * 1.8).toFixed(3)}"/>`;
      /* TWO ROADS leaving the post, drawn as slanted bands that widen toward the
         bottom of frame: one lit (the road that runs), one dark. A slant is not
         a rule. */
      const roads =
        `<path d="M${px + 40},${H - 150} L${px + 300},${H - 190} L${px + 420},${H + 40} L${px + 60},${H + 40} Z" ` +
        `fill="${t.accent}" opacity="${(op * 0.9).toFixed(3)}"/>` +
        `<path d="M${px + 40},${H - 150} L${px - 220},${H - 200} L${px - 360},${H + 40} L${px + 10},${H + 40} Z" ` +
        `fill="${t.dim}" opacity="${(op * 0.35).toFixed(3)}"/>`;
      if (o && o.quiet) return '<g transform="translate(0,340) scale(0.58)">' + lamp + post + plate + roads + '</g>';
      return lamp + post + plate + roads;
    }
  },

  /* J3 LESSON 4 — THE FACTORY. A machine built once: a body, a hopper in the
     top, a cog on the face and a chute out of its side, with a run of product
     cards leaving the chute — the film's own machine as a silhouette. */
  factory: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      /* PRODUCT CARDS leaving the chute, down the right of frame, each a rounded
         rectangle a little lower and a little further right than the last */
      for (let i = 0; i < 6; i++) {
        const x = o.quiet ? 900 + i * 62 : 1000 + i * 44, y = o.quiet ? 580 + i * 32 : 300 + i * 52;
        out += `<rect x="${x}" y="${y}" width="${o.quiet ? 90 : 150}" height="${o.quiet ? 26 : 46}" rx="${o.quiet ? 7 : 10}" fill="none" ` +
          `stroke="${t.accent}" stroke-width="5" opacity="0.12"/>`;
      }
      /* grit on the floor */
      const n = Math.round(o.starCount * 0.7);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.3 + 0.5).toFixed(2), t.dim, (r() * 0.10 + 0.03).toFixed(2));
      }
      return out;
    },
    lines: (t, op, o) => {
      /* THE MACHINE, low left: hopper (a trapezium), body (a rounded box), a
         cog on its face, and the chute leaving to the right on a slant */
      const mx = 210, my = H - 330;
      const body =
        `<rect x="${mx - 140}" y="${my}" width="280" height="210" rx="18" fill="none" ` +
        `stroke="${t.dim}" stroke-width="7" opacity="${(op * 1.4).toFixed(3)}"/>`;
      const hopper =
        `<path d="M${mx - 84},${my - 90} L${mx + 84},${my - 90} L${mx + 44},${my} L${mx - 44},${my} Z" ` +
        `fill="none" stroke="${t.dim}" stroke-width="7" stroke-linejoin="round" opacity="${(op * 1.4).toFixed(3)}"/>`;
      /* the cog: a ring with eight teeth */
      let cog = `<g opacity="${(op * 2.0).toFixed(3)}">` +
        `<circle cx="${mx + 30}" cy="${my + 110}" r="46" fill="none" stroke="${t.accent}" stroke-width="8"/>`;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        const x1 = mx + 30 + Math.cos(a) * 50, y1 = my + 110 + Math.sin(a) * 50;
        const x2 = mx + 30 + Math.cos(a) * 68, y2 = my + 110 + Math.sin(a) * 68;
        cog += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ` +
          `stroke="${t.accent}" stroke-width="10" stroke-linecap="round"/>`;
      }
      cog += `</g>`;
      /* the lamp on the face, lit amber */
      const lamp =
        `<ellipse cx="${mx - 78}" cy="${my + 60}" rx="70" ry="60" fill="${t.accent}" ` +
        `opacity="${(op * 0.8).toFixed(3)}" filter="url(#soft)"/>` +
        `<circle cx="${mx - 78}" cy="${my + 60}" r="18" fill="${t.accent}" opacity="${(op * 2.2).toFixed(3)}"/>`;
      /* the chute: a slanted band out of the machine's right side */
      const chute =
        `<path d="M${mx + 140},${my + 150} L${mx + 330},${my + 214} L${mx + 330},${my + 250} L${mx + 140},${my + 186} Z" ` +
        `fill="${t.accent2}" opacity="${(op * 0.9).toFixed(3)}"/>`;
      if (o && o.quiet) return '<g transform="translate(40,340) scale(0.6)">' + body + hopper + cog + lamp + chute + '</g>';
      return body + hopper + cog + lamp + chute;
    }
  },

  /* J3 LESSON 3 — THE CONTROL ROOM. A playlist is a row of things in order that
     you can take one out of, add one to and re-order, and the object that IS
     that is a mixing desk: a bank of faders each at its own height, and the
     needle that answers back when something plays. Every straight line in it is
     a fader track, which is vertical by nature. */
  /* J1 LESSON 6 — the operating theatre: the monitor's faint grid dots as the
     dust, and as the lines a heart trace across the lower third with the round
     theatre lamp, three rings, top right. */
  theatre: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      const n = Math.round(o.starCount * 0.5);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.4 + 0.5).toFixed(2), t.accent, (r() * 0.18 + 0.05).toFixed(2));
      }
      return out;
    },
    lines: (t, op) => {
      const y = 640;
      let d = 'M0,' + y;
      for (let x = 0; x < W; x += 240) {
        d += ' H' + (x + 120) + ' L' + (x + 140) + ',' + (y - 70) + ' L' + (x + 160) +
          ',' + (y + 40) + ' L' + (x + 175) + ',' + y + ' H' + (x + 240);
      }
      const rings = [150, 108, 66].map((rad, i) =>
        `<circle cx="1220" cy="150" r="${rad}" fill="none" stroke="${t.accent2}" ` +
        `stroke-width="2" opacity="${(op * (0.6 + i * 0.2)).toFixed(3)}"/>`).join('');
      return `<path d="${d}" fill="none" stroke="${t.accent}" stroke-width="3" ` +
        `opacity="${op}" stroke-linejoin="round"/>` + rings;
    }
  },

  /* J3 LESSON 5 — the night bay: sea-spray stars as the dust; as the lines a
     lighthouse low right throwing one soft beam, a far second light left, and
     a swell across the foot drawn as long arcs, never a rule. */
  lighthouse: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      const n = Math.round(o.starCount * 0.7);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H * 0.7),
          (r() * 1.3 + 0.4).toFixed(2), t.dim, (r() * 0.16 + 0.04).toFixed(2));
      }
      return out;
    },
    lines: (t, op, o) => {
      const lx = o && o.quiet ? 1350 : 1150, base = 600, top = 360;
      const beam = `<path d="M${lx},${top - 18} L${W + 40},${top - 170} L${W + 40},${top + 110} Z" ` +
        `fill="${t.accent}" opacity="${(op * 0.5).toFixed(3)}" filter="url(#soft)"/>` +
        `<path d="M${lx},${top - 18} L120,${top - 120} L120,${top + 60} Z" ` +
        `fill="${t.accent}" opacity="${(op * 0.35).toFixed(3)}" filter="url(#soft)"/>`;
      const tower = `<g opacity="${(op * 1.8).toFixed(3)}">` +
        `<path d="M${lx - 34},${base} L${lx - 20},${top} L${lx + 20},${top} L${lx + 34},${base} Z" fill="${t.dim}"/>` +
        `<rect x="${lx - 26}" y="${top - 36}" width="52" height="36" rx="4" fill="${t.accent}"/>` +
        `<path d="M${lx - 32},${top - 36} L${lx},${top - 66} L${lx + 32},${top - 36} Z" fill="${t.dim}"/></g>`;
      const far = `<g opacity="${(op * 1.5).toFixed(3)}">` +
        `<path d="M196,${base + 10} L203,${base - 90} L221,${base - 90} L228,${base + 10} Z" fill="${t.dim}"/>` +
        `<circle cx="212" cy="${base - 102}" r="10" fill="${t.accent2}"/></g>`;
      let d = 'M0,' + (base + 40);
      for (let x = 0; x < W; x += 160) d += ` Q${x + 80},${base + 10} ${x + 160},${base + 40}`;
      const swell = `<path d="${d}" fill="none" stroke="${t.accent2}" stroke-width="3" opacity="${op}"/>`;
      return beam + far + tower + swell;
    }
  },

  desk: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      /* THE FADER BANK down the right of frame — fourteen tracks, each with its
         cap at its own height. A list, drawn. The heights come from the index,
         so a rebuild is byte-identical. */
      if (o.quiet) out += '<g transform="translate(710,-22) scale(0.5)">';
      for (let i = 0; i < 14; i++) {
        const x = 1004 + i * 32;
        const cap = 160 + ((i * 53) % 11) * 20;
        out += `<rect x="${x - 2}" y="120" width="4" height="300" rx="2" ` +
          `fill="${t.dim}" opacity="0.12"/>`;
        out += `<rect x="${x - 12}" y="${cap}" width="24" height="15" rx="4" ` +
          `fill="${i % 4 === 0 ? t.accent2 : t.accent}" opacity="0.16"/>`;
      }
      if (o.quiet) out += '</g>';
      /* ROOM DUST in the light off the monitors. */
      const n = Math.round(o.starCount * 0.75);
      for (let i = 0; i < n; i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H),
          (r() * 1.3 + 0.5).toFixed(2), t.dim, (r() * 0.09 + 0.03).toFixed(2));
      }
      return out;
    },
    lines: (t, op, o) => {
      /* THE GLOW off the desk itself: low and wide, from BELOW rather than
         above, because a lit desk in a dark room throws light up at whoever is
         standing at it. */
      const glow =
        `<ellipse cx="300" cy="${H + 40}" rx="440" ry="270" fill="${t.accent}" ` +
        `opacity="${(op * 1.15).toFixed(3)}" filter="url(#soft)"/>`;
      /* THE VU ARC, bottom left, needle over. An arc and a needle are both
         recognisable in outline alone, and neither is a horizontal rule. */
      const vx = 246, vy = H - 96;
      const vu =
        `<g opacity="${(op * 1.7).toFixed(3)}">` +
        `<path d="M${vx - 168},${vy} A168,168 0 0 1 ${vx + 168},${vy}" fill="none" ` +
        `stroke="${t.dim}" stroke-width="6" stroke-linecap="round"/>` +
        `<path d="M${vx - 46},${vy - 152} A168,168 0 0 1 ${vx + 168},${vy}" fill="none" ` +
        `stroke="${t.accent2}" stroke-width="6" stroke-linecap="round"/>` +
        `<line x1="${vx}" y1="${vy}" x2="${vx + 96}" y2="${vy - 128}" ` +
        `stroke="${t.text}" stroke-width="5" stroke-linecap="round"/>` +
        `<circle cx="${vx}" cy="${vy}" r="13" fill="${t.accent}"/>` +
        `</g>`;
      /* FOUR TALL FADERS in the foreground, at four different heights, big
         enough to read as objects rather than as texture. This is the list the
         lesson is about, at the size a room can see it. */
      let bank = `<g opacity="${(op * 1.5).toFixed(3)}">`;
      [0, 1, 2, 3].forEach((k) => {
        const x = 486 + k * 92;
        const cap = 236 + [148, 44, 210, 96][k];
        bank += `<rect x="${x - 4}" y="196" width="8" height="392" rx="4" ` +
          `fill="${t.dim}" opacity="0.55"/>`;
        bank += `<rect x="${x - 27}" y="${cap}" width="54" height="30" rx="9" ` +
          `fill="${k === 2 ? t.accent2 : t.accent}"/>`;
      });
      bank += `</g>`;
      /* THE SIGNAL, a curve leaving frame right — what the desk is for. */
      const signal =
        `<path d="M${vx + 190},${H - 176} Q560,${H - 262} 812,${H - 150} T${W + 40},${H - 300}" ` +
        `fill="none" stroke="${t.accent}" stroke-width="7" stroke-linecap="round" ` +
        `opacity="${(op * 1.0).toFixed(3)}"/>`;
      if (o && o.quiet) return glow + signal + '<g transform="translate(0,110) scale(0.87)">' + vu + '</g>';
      return glow + signal + bank + vu;
    }
  },

  /* J2 LESSON 9 — the crowd as a query sees it: rows of tickets at the foot of
     the field, a few of them lit, with bunting along the top edge and a tent at
     each side. Everything stays in the top 44 and the bottom band, clear of the
     words. On the closer (o.low) the tents go and the crowd sits lower. */
  festival: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      for (let i = 0; i < Math.round(o.starCount * 0.12); i++) {
        out += ledDot(Math.round(r() * W), Math.round(60 + r() * H * 0.7),
          (r() * 5 + 2).toFixed(1), '#FFFFFF', (r() * 0.2 + 0.08).toFixed(2));
      }
      return out;
    },
    lines: (t, op, o) => {
      const low = !!(o && o.low), k = Math.min(1, op * 6), top = low ? 752 : 706;
      let out = '<path d="M0,4 H' + W + '" stroke="#7A5C2E" stroke-width="3" opacity="0.5"/>';
      /* the flags stop at 22 (11 pt): the small label above the title starts at 12 pt */
      for (let x = 0, i = 0; x < W; x += 32, i++) {
        out += '<path d="M' + (x + 4) + ',5 h24 l-12,17 Z" fill="' + [t.accent, '#FFD23F', t.accent2, '#FFFFFF'][i % 4] + '" opacity="0.85"/>';
      }
      out += '<path d="M0,' + (top + 8) + ' Q' + (W * 0.3) + ',' + (top - 34) + ' ' + (W * 0.55) + ',' + (top + 2) +
        ' T' + W + ',' + (top - 8) + ' V' + H + ' H0 Z" fill="#8CC668" opacity="0.75"/>';
      if (!low) {
        [[70, t.accent], [W - 190, t.accent2]].forEach(q => {
          const x = q[0], c = q[1], y = top - 62;
          for (let i = 0; i < 6; i++) {
            out += '<path d="M' + (x + 60) + ',' + y + ' L' + (x + i * 20) + ',' + (y + 48) + ' h20 Z" fill="' + (i % 2 ? '#FFFFFF' : c) + '" opacity="' + (0.9 * k).toFixed(2) + '"/>';
          }
          out += '<rect x="' + (x + 8) + '" y="' + (y + 48) + '" width="104" height="34" fill="#FFFDF4" opacity="' + (0.95 * k).toFixed(2) + '"/>';
        });
      }
      const r = rng(o.seed + 9);
      for (let row = 0; row < (low ? 1 : 2); row++) {
        for (let x = 14; x < W - 20; x += 40) {
          const lit = r() < 0.16;
          out += '<rect x="' + x + '" y="' + (top + 34 + row * 36 - (low ? 6 : 0)) + '" width="28" height="26" rx="5" fill="' + (lit ? '#FFD23F' : '#FFFDF4') +
            '" stroke="' + (lit ? '#7A5C2E' : '#5E9A45') + '" stroke-width="' + (lit ? 3 : 1.5) + '" opacity="' + (lit ? 1 : 0.7) + '"/>';
        }
      }
      return out;
    }
  },

  /* J3 LESSON 10 — the desk itself: fine upright grain, the coral folder edge
     along the top, and sticky notes stuck along the foot. Three of the notes are
     written on (who, what, why) and the rest are blank, so the row is the lesson
     in one drawing. It stays in the top 44 and the bottom band, clear of the
     words. On the closer (o.low) the notes slide further off the foot. */
  studiodesk: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      for (let x = 0; x < W; x += 14 + Math.round(r() * 26)) {
        out += '<path d="M' + x + ',0 C' + (x + 5) + ',' + Math.round(H * 0.3) + ' ' + (x - 5) + ',' + Math.round(H * 0.7) + ' ' + x + ',' + H +
          '" fill="none" stroke="#A9834C" stroke-width="' + (r() * 1.4 + 0.5).toFixed(1) + '" opacity="' + (r() * 0.10 + 0.05).toFixed(2) + '"/>';
      }
      return out;
    },
    lines: (t, op, o) => {
      const low = !!(o && o.low), top = low ? 754 : 690, k = Math.min(1, op * 7);
      const r = rng(o.seed + 5), INK = ['#FFE873', '#C4E4FF', '#FFC9DC', '#CDEFD2'];
      let out = '<rect x="0" y="0" width="' + W + '" height="26" fill="#F0CF95"/><rect x="0" y="26" width="' + W + '" height="5" fill="#F2674A"/>';
      [70, 250, 430].forEach((x, i) => { out += '<path d="M' + x + ',31 v-15 q0,-9 9,-9 h132 q9,0 9,9 v15 Z" fill="' + (i ? '#FFFDF8' : t.accent2) + '" opacity="0.95"/>'; });
      for (let x = 26, i = 0; x < W - 60; x += 158, i++) {
        const y = Math.round(top + r() * 26), a = (r() * 9 - 4.5).toFixed(1), c = INK[i % 4], w = 128, h = 128;
        out += '<g transform="rotate(' + a + ' ' + (x + 64) + ' ' + (y + 64) + ')" opacity="' + (0.98 * k).toFixed(2) + '">' +
          '<rect x="' + (x + 5) + '" y="' + (y + 6) + '" width="' + w + '" height="' + h + '" fill="#6B4E22" opacity="0.22"/>' +
          '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>';
        if (i % 3 === 1) for (let q = 0; q < 3; q++) out += '<rect x="' + (x + 16) + '" y="' + (y + 22 + q * 22) + '" width="' + [92, 70, 82][q] + '" height="7" rx="3" fill="' + (q === 1 ? t.accent : t.text) + '" opacity="0.55"/>';
        out += '</g>';
      }
      return out;
    }
  },

  /* J1 LESSON 10 — Iceland from the sea. Snowy hills, a row of tin-roofed houses
     on the shore, and the cable under the water with the numbered pieces of one
     message going along it, out of order, as they do in the lesson. All of it is
     in the bottom band, below where the words sit. */
  toybox: {
    dust: (t, o) => {
      const r = rng(o.seed), C = ['#FFFFFF', '#FFD3AE', '#E6D8FF'];
      let out = '';
      for (let i = 0; i < Math.round(o.starCount * 0.2); i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H * 0.72),
          (r() * 12 + 5).toFixed(1), C[i % 3], (r() * 0.35 + 0.3).toFixed(2));
      }
      return out;
    },
    lines: (t, op, o) => {
      const low = !!(o && o.low), k = Math.min(1, op * 7), g = v => (v * k).toFixed(2);
      const floor = low ? 784 : 742, z = low ? 0.42 : 1;
      let out = '<rect x="0" y="' + floor + '" width="' + W + '" height="' + (H - floor) + '" fill="#FFC79B" opacity="' + g(1) + '"/>' +
        '<rect x="0" y="' + floor + '" width="' + W + '" height="' + (low ? 4 : 7) + '" fill="#FFFFFF" opacity="' + g(0.9) + '"/>';
      const WALL = ['#FF9A5A', '#A98BE8', '#6FCFC0', '#FFD45E', '#F58FB0', '#8FC1F0'], n = 6, x0 = 150, dx = (W - 300) / (n - 1);
      const cy = floor + (low ? 14 : 34);
      out += '<path d="M0,' + cy + ' L' + W + ',' + cy + '" stroke="' + t.accent2 + '" stroke-width="' + (low ? 4 : 8) + '" stroke-linecap="round" opacity="' + g(0.85) + '"/>';
      for (let i = 0; i < n; i++) {
        const x = x0 + i * dx, w = 78 * z, h = 62 * z, y = floor - h;
        out += '<g opacity="' + g(1) + '"><path d="M' + x + ',' + floor + ' L' + x + ',' + cy + '" stroke="' + t.accent2 + '" stroke-width="' + (low ? 4 : 8) + '"/>' +
          '<rect x="' + (x - w / 2) + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + 14 * z + '" fill="' + WALL[i] + '"/>' +
          '<path d="M' + (x - w * 0.64) + ',' + (y + 8 * z) + ' Q' + x + ',' + (y - 62 * z) + ' ' + (x + w * 0.64) + ',' + (y + 8 * z) + ' Z" fill="' + WALL[(i + 3) % 6] + '"/>' +
          '<circle cx="' + (x - w * 0.18) + '" cy="' + (y + h * 0.42) + '" r="' + 9 * z + '" fill="#FFFDFA"/><circle cx="' + (x - w * 0.16) + '" cy="' + (y + h * 0.44) + '" r="' + 4 * z + '" fill="' + t.text + '"/>' +
          '<circle cx="' + (x + w * 0.18) + '" cy="' + (y + h * 0.42) + '" r="' + 9 * z + '" fill="#FFFDFA"/><circle cx="' + (x + w * 0.2) + '" cy="' + (y + h * 0.44) + '" r="' + 4 * z + '" fill="' + t.text + '"/></g>';
      }
      const wx = x0 + dx * 1.45, q = low ? 7 : 15;   /* the worm, between the second house and the third */
      for (let i = 0; i < 5; i++) out += '<circle cx="' + (wx + i * q * 1.35).toFixed(1) + '" cy="' + (cy - q * 0.9 - (i % 2) * q * 0.45).toFixed(1) + '" r="' + q + '" fill="' + (i === 4 ? '#4FA83D' : '#6CC257') + '" opacity="' + g(1) + '"/>';
      out += '<circle cx="' + (wx + 4.3 * q * 1.35).toFixed(1) + '" cy="' + (cy - q * 1.15).toFixed(1) + '" r="' + (q * 0.32).toFixed(1) + '" fill="#FFFDFA" opacity="' + g(1) + '"/>';
      return out;
    }
  },
  /* J3 LESSON 11 — the hall the chess club meets in, cut out of paper. A
     chessboard floor, a row of paper chess pieces, and the cardboard box in the
     middle of them with holes cut in it and two eyes looking out. All of it is
     in the bottom band, below where the words sit. */
  paperhall: {
    dust: (t, o) => {
      const r = rng(o.seed), C = ['#FFFFFF', '#E9D3A6', '#F3C9B4'];
      let out = '';
      for (let i = 0; i < Math.round(o.starCount * 0.16); i++) {
        const x = Math.round(r() * W), y = Math.round(r() * H * 0.72), s = (r() * 12 + 7).toFixed(1), a = Math.round(r() * 90);
        out += '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" transform="rotate(' + a + ' ' + x + ' ' + y + ')" fill="' + C[i % 3] + '" opacity="' + (r() * 0.35 + 0.3).toFixed(2) + '"/>';
      }
      return out;
    },
    lines: (t, op, o) => {
      const low = !!(o && o.low), k = Math.min(1, op * 7), g = v => (v * k).toFixed(2);
      const floor = low ? 784 : 742, z = low ? 0.42 : 1, sq = low ? 24 : 48;
      let out = '<rect x="0" y="' + floor + '" width="' + W + '" height="' + (H - floor) + '" fill="#FFFDF8" opacity="' + g(1) + '"/>';
      for (let x = 0, i = 0; x < W; x += sq, i++) for (let q = 0; q * sq < H - floor; q++) if ((i + q) % 2) {
        out += '<rect x="' + x + '" y="' + (floor + q * sq) + '" width="' + sq + '" height="' + Math.min(sq, H - floor - q * sq) + '" fill="#D9B27A" opacity="' + g(0.8) + '"/>';
      }
      out += '<rect x="0" y="' + floor + '" width="' + W + '" height="' + (low ? 3 : 5) + '" fill="' + t.text + '" opacity="' + g(0.55) + '"/>';
      /* one paper piece: a white edge first, then the colour, so it looks cut out */
      const TOP = {
        pawn: '<circle cx="0" cy="-74" r="17"/>',
        rook: '<path d="M-24,-66 L-24,-96 L-13,-96 L-13,-86 L-6,-86 L-6,-96 L6,-96 L6,-86 L13,-86 L13,-96 L24,-96 L24,-66 Z"/>',
        bishop: '<path d="M0,-112 C24,-92 20,-70 0,-62 C-20,-70 -24,-92 0,-112 Z"/><circle cx="0" cy="-114" r="6"/>',
        king: '<path d="M-21,-64 L-26,-92 L26,-92 L21,-64 Z"/><rect x="-4" y="-120" width="8" height="30"/><rect x="-13" y="-112" width="26" height="8"/>'
      };
      const piece = (kind, x, c) => {
        const b = '<path d="M-31,0 L-31,-12 L-20,-20 L-11,-64 L11,-64 L20,-20 L31,-12 L31,0 Z"/>' + TOP[kind];
        return '<g transform="translate(' + x + ' ' + floor + ') scale(' + z + ')" opacity="' + g(1) + '">' +
          '<g fill="#FFFDF8" stroke="#FFFDF8" stroke-width="9" stroke-linejoin="round">' + b + '</g><g fill="' + c + '">' + b + '</g></g>';
      };
      [['rook', 110, t.accent2], ['pawn', 260, t.accent], ['bishop', 410, t.accent2], ['pawn', 560, t.accent],
       ['pawn', 960, t.accent2], ['king', 1110, t.accent], ['pawn', 1250, t.accent2], ['rook', 1360, t.accent]]
        .forEach(p => { out += piece(p[0], p[1], p[2]); });
      /* the box: cardboard, a lid, one hole with two eyes, one hole for a hand */
      out += '<g transform="translate(760 ' + floor + ') scale(' + z + ')" opacity="' + g(1) + '">' +
        '<rect x="-73" y="-125" width="146" height="125" rx="4" fill="#FFFDF8"/><rect x="-67" y="-119" width="134" height="119" fill="#C99355"/>' +
        '<rect x="-67" y="-119" width="134" height="20" fill="#B27C40"/><rect x="-7" y="-119" width="14" height="119" fill="#E9D3A6" opacity="0.8"/>' +
        '<rect x="-46" y="-86" width="92" height="30" rx="5" fill="' + t.text + '"/>' +
        '<circle cx="-17" cy="-71" r="10" fill="#FFFDF8"/><circle cx="17" cy="-71" r="10" fill="#FFFDF8"/>' +
        '<circle cx="-13" cy="-70" r="4.5" fill="' + t.text + '"/><circle cx="21" cy="-70" r="4.5" fill="' + t.text + '"/>' +
        '<circle cx="36" cy="-28" r="13" fill="' + t.text + '"/></g>';
      return out;
    }
  },
  /* J1 LESSON 11 — the dogs on the pavement by the board (walter-strip.py). */
  dogrow: {
    dust: (t, o) => {
      const r = rng(o.seed), C = ['#FFD166', '#C9B6FF', '#A8E6CF', '#FF9A8B'];
      let out = '';
      for (let i = 0; i < Math.round(o.starCount * 0.12); i++)
        out += '<circle cx="' + Math.round(r() * W) + '" cy="' + Math.round(r() * H * 0.68) + '" r="' + (r() * 6 + 3).toFixed(1) + '" fill="' + C[i % 4] + '" opacity="' + (r() * 0.3 + 0.3).toFixed(2) + '"/>';
      return out;
    },
    lines: (t, op, o) => {
      const low = !!(o && o.low), k = Math.min(1, op * 10).toFixed(2), top = low ? 784 : 752, z = low ? 0.34 : 0.78; /* clear of the title's last line and the closer's last line */
      const png = fs.readFileSync(path.join(__dirname, 'walter', 'strip.png')).toString('base64');
      return '<rect x="0" y="' + top + '" width="' + W + '" height="' + (H - top) + '" fill="#D9D3EE" opacity="' + k + '"/>' +
        '<image href="data:image/png;base64,' + png + '" x="' + (low ? W - 1440 * z - 20 : (W - 1440 * z) / 2).toFixed(0) + '" y="' + (top + 12 - 240 * z).toFixed(0) + '" width="' + (1440 * z) + '" height="' + (240 * z) + '" opacity="' + k + '"/>';
    }
  },
  /* J2 LESSON 11 — the hotel's guests, cut from black paper (gert-strip.py). */
  papercut: {
    dust: (t, o) => '<circle cx="' + (W - 190) + '" cy="150" r="210" fill="#FFC46B" opacity="0.35"/><circle cx="' + (W - 190) + '" cy="150" r="130" fill="#FF9E5E" opacity="0.32"/>',
    lines: (t, op, o) => {
      const low = !!(o && o.low), k = Math.min(1, op * 10).toFixed(2), top = low ? 788 : 762, z = low ? 0.34 : 0.78;
      const png = fs.readFileSync(path.join(__dirname, 'gert', 'strip.png')).toString('base64');
      return '<rect x="0" y="' + top + '" width="' + W + '" height="' + (H - top) + '" fill="#140C26" opacity="' + k + '"/>' +
        '<image href="data:image/png;base64,' + png + '" x="' + (low ? W - 1440 * z - 20 : (W - 1440 * z) / 2).toFixed(0) + '" y="' + (top + 2 - 240 * z).toFixed(0) + '" width="' + (1440 * z) + '" height="' + (240 * z) + '" opacity="' + k + '"/>';
    }
  },
  /* J2 LESSON 12 — the pier's cats on their planks (pinch-strip.py). */
  catspier: {
    dust: (t, o) => { let out = ''; for (let i = 0; i < 9; i++) out += '<rect x="' + (W - 40 - i * 64) + '" y="0" width="32" height="' + (150 - i * 13) + '" fill="#F2B632" opacity="0.32"/>'; return out; },
    lines: (t, op, o) => {
      const low = !!(o && o.low), k = Math.min(1, op * 10).toFixed(2), top = low ? 780 : 744, z = low ? 0.34 : 0.78;
      const png = fs.readFileSync(path.join(__dirname, 'pinch', 'strip.png')).toString('base64');
      let planks = ''; for (let x = 0; x < W; x += 80) planks += '<rect x="' + (x + 78) + '" y="' + top + '" width="2" height="16" fill="#7A3F1D" opacity="' + k + '"/>';
      return '<rect x="0" y="' + (top + 16) + '" width="' + W + '" height="' + (H - top) + '" fill="#0F6673" opacity="' + k + '"/>' +
        '<rect x="0" y="' + top + '" width="' + W + '" height="16" fill="#C9803F" opacity="' + k + '"/>' + planks +
        '<image href="data:image/png;base64,' + png + '" x="' + (low ? W - 1440 * z - 20 : (W - 1440 * z) / 2).toFixed(0) + '" y="' + (top + 2 - 240 * z).toFixed(0) + '" width="' + (1440 * z) + '" height="' + (240 * z) + '" opacity="' + k + '"/>';
    }
  },
  /* J1 LESSON 12 — the comic's cast on a printed page (zadie-strip.py). */
  comicstrip: {
    dust: (t, o) => {
      let out = '';
      for (let y = 0; y < 12; y++) for (let x = 0; x < 34 - y * 2; x++)
        out += '<circle cx="' + (W - 14 - x * 28 - (y % 2) * 14) + '" cy="' + (16 + y * 24) + '" r="' + (7 - y * 0.5).toFixed(1) + '" fill="#F5C518" opacity="0.42"/>';
      return out;
    },
    lines: (t, op, o) => {
      const low = !!(o && o.low), k = Math.min(1, op * 10).toFixed(2), top = low ? 784 : 752, z = low ? 0.34 : 0.78;
      const png = fs.readFileSync(path.join(__dirname, 'zadie', 'strip.png')).toString('base64');
      return '<rect x="0" y="' + top + '" width="' + W + '" height="' + (H - top) + '" fill="#1B4FC4" opacity="' + k + '"/>' +
        '<rect x="0" y="' + (top - 4) + '" width="' + W + '" height="6" fill="#17151F" opacity="' + k + '"/>' +
        '<image href="data:image/png;base64,' + png + '" x="' + (low ? W - 1440 * z - 20 : (W - 1440 * z) / 2).toFixed(0) + '" y="' + (top + 2 - 240 * z).toFixed(0) + '" width="' + (1440 * z) + '" height="' + (240 * z) + '" opacity="' + k + '"/>';
    }
  },
  /* J3 LESSON 13 — the queue for The Pearl. A render of the lesson's own wooden
     people (pearl-strip.js), stood on a sandy promenade. */
  pearlstreet: {
    dust: (t, o) => {
      const r = rng(o.seed), C = ['#FFD166', '#FF9A7A', '#7FD8D0', '#9CCBFF'];
      let out = '';
      for (let i = 0; i < Math.round(o.starCount * 0.14); i++)
        out += '<circle cx="' + Math.round(r() * W) + '" cy="' + Math.round(r() * H * 0.7) + '" r="' + (r() * 6 + 3).toFixed(1) + '" fill="' + C[i % 4] + '" opacity="' + (r() * 0.3 + 0.3).toFixed(2) + '"/>';
      return out;
    },
    lines: (t, op, o) => {
      const low = !!(o && o.low), k = Math.min(1, op * 10).toFixed(2), top = low ? 780 : 742, z = low ? 0.3 : 0.8;   /* 0.8 keeps the hats clear of the line of words above them */
      const png = fs.readFileSync(path.join(__dirname, 'pearl', 'strip.png')).toString('base64');
      return '<path d="M0,' + (top + 8) + ' C300,' + (top - 10) + ' 560,' + (top + 14) + ' 900,' + top + ' S1300,' + (top + 10) + ' ' + W + ',' + (top - 2) + ' L' + W + ',' + H + ' L0,' + H + ' Z" fill="#F6DDAE" opacity="' + k + '"/>' +
        '<image href="data:image/png;base64,' + png + '" x="' + (low ? W - 1440 * z - 20 : (W - 1440 * z) / 2).toFixed(0) + '" y="' + (top + 14 - 240 * z).toFixed(0) + '" width="' + (1440 * z) + '" height="' + (240 * z) + '" opacity="' + k + '"/>';
    }
  },
  /* J3 LESSON 12 — one jump in five pictures, and Gulp. The clay is a render of
     the lesson's own characters (clay-strip.js), laid on a pink clay table. */
  claystage: {
    dust: (t, o) => {
      const r = rng(o.seed), C = ['#FFD166', '#FF9FB6', '#B9A5FF', '#8EDC9C'];
      let out = '';
      for (let i = 0; i < Math.round(o.starCount * 0.14); i++)
        out += '<circle cx="' + Math.round(r() * W) + '" cy="' + Math.round(r() * H * 0.7) + '" r="' + (r() * 6 + 3).toFixed(1) + '" fill="' + C[i % 4] + '" opacity="' + (r() * 0.3 + 0.3).toFixed(2) + '"/>';
      return out;
    },
    lines: (t, op, o) => {
      const low = !!(o && o.low), k = Math.min(1, op * 10).toFixed(2), top = low ? 780 : 742, z = low ? 0.4 : 0.88;   /* 0.88 keeps the jump clear of the line of words above it */
      const png = fs.readFileSync(path.join(__dirname, 'clay', 'strip.png')).toString('base64');
      return '<path d="M0,' + (top + 8) + ' C300,' + (top - 10) + ' 560,' + (top + 14) + ' 900,' + top + ' S1300,' + (top + 10) + ' ' + W + ',' + (top - 2) + ' L' + W + ',' + H + ' L0,' + H + ' Z" fill="#FF9FB6" opacity="' + k + '"/>' +
        '<image href="data:image/png;base64,' + png + '" x="' + (low ? W - 1440 * z - 20 : (W - 1440 * z) / 2).toFixed(0) + '" y="' + (top + 14 - 240 * z).toFixed(0) + '" width="' + (1440 * z) + '" height="' + (240 * z) + '" opacity="' + k + '"/>';
    }
  },
  iceland: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      for (let i = 0; i < Math.round(o.starCount * 0.22); i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H * 0.7),
          (r() * 4 + 2).toFixed(1), '#FFFFFF', (r() * 0.45 + 0.25).toFixed(2));
      }
      return out;
    },
    lines: (t, op, o) => {
      const low = !!(o && o.low), sea = low ? 772 : 716, k = Math.min(1, op * 7);
      const g = v => (v * k).toFixed(2);
      const hill = (x, w, h) => '<path d="M' + (x - w) + ',' + sea + ' L' + x + ',' + (sea - h) + ' L' + (x + w) + ',' + sea + ' Z" fill="#8FB9C4" opacity="' + g(0.75) + '"/>' +
        '<path d="M' + x + ',' + (sea - h) + ' l' + (w * 0.36).toFixed(0) + ',' + (h * 0.36).toFixed(0) + ' l' + (-w * 0.16).toFixed(0) + ',' + (-h * 0.07).toFixed(0) +
        ' l' + (-w * 0.13).toFixed(0) + ',' + (h * 0.11).toFixed(0) + ' l' + (-w * 0.17).toFixed(0) + ',' + (-h * 0.11).toFixed(0) + ' l' + (-w * 0.24).toFixed(0) + ',' + (h * 0.05).toFixed(0) + ' Z" fill="#FFFFFF" opacity="' + g(0.95) + '"/>';
      let out = low ? '' : hill(1010, 210, 84) + hill(1330, 230, 104) + hill(1170, 190, 124);
      const ROOF = ['#D94A3D', '#2F7FA3', '#E8A93A', '#3F8F6B', '#B8324A'];
      if (!low) for (let i = 0; i < 6; i++) {
        const x = 905 + i * 86, y = sea - 34;
        out += '<g opacity="' + g(1) + '"><rect x="' + x + '" y="' + y + '" width="56" height="34" fill="#FFFDF8"/>' +
          '<path d="M' + (x - 6) + ',' + (y + 1) + ' L' + (x + 28) + ',' + (y - 25) + ' L' + (x + 62) + ',' + (y + 1) + ' Z" fill="' + ROOF[i % 5] + '"/>' +
          '<rect x="' + (x + 9) + '" y="' + (y + 10) + '" width="12" height="12" fill="' + t.accent2 + '"/><rect x="' + (x + 34) + '" y="' + (y + 10) + '" width="13" height="24" fill="' + ROOF[(i + 1) % 5] + '"/></g>';
      }
      out += '<rect x="0" y="' + sea + '" width="' + W + '" height="' + (H - sea) + '" fill="#7CC0D8" opacity="' + g(1) + '"/>' +
        '<rect x="0" y="' + sea + '" width="' + W + '" height="5" fill="#FFFFFF" opacity="' + g(0.9) + '"/>';
      const cy = x => (low ? 794 : 764) + (low ? 3 : 9) * Math.sin(x / 150);
      let c = ''; for (let x = 0; x <= W; x += 12) c += (x ? 'L' : 'M') + x + ',' + cy(x).toFixed(1);
      out += '<path d="' + c + '" fill="none" stroke="' + t.accent2 + '" stroke-width="' + (low ? 4 : 6) + '" opacity="' + g(0.95) + '"/>';
      [2, 1, 4, 3, 6, 5, 8, 7].forEach((n, i) => {
        const x = 120 + i * 168, y = cy(x), q = low ? 11 : 22;
        out += '<g opacity="' + g(1) + '"><rect x="' + (x - q * 1.25).toFixed(1) + '" y="' + (y - q * 0.95).toFixed(1) + '" width="' + (q * 2.5).toFixed(1) + '" height="' + (q * 1.9).toFixed(1) + '" rx="4" fill="#FFFDF8" stroke="' + t.accent + '" stroke-width="' + (low ? 2 : 3) + '"/>' +
          '<text x="' + x + '" y="' + (y + q * 0.52).toFixed(1) + '" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="' + Math.round(q * 1.45) + '" text-anchor="middle" fill="' + t.text + '">' + n + '</text></g>';
      });
      return out;
    }
  },

  /* J1 LESSON 9 — a sound wave with its samples marked on it, and the stepped
     copy a PC rebuilds from them. It is the lesson in one drawing. It lives in
     the bottom band, below where the words sit, and has no horizontal rule. */
  soundwave: {
    dust: (t, o) => {
      const r = rng(o.seed);
      let out = '';
      for (let i = 0; i < Math.round(o.starCount * 0.18); i++) {
        out += ledDot(Math.round(r() * W), Math.round(r() * H * 0.62),
          (r() * 5 + 2).toFixed(1), i % 3 ? '#FFFFFF' : t.accent2, (r() * 0.16 + 0.05).toFixed(2));
      }
      return out;
    },
    /* on the closer the wave runs low and flat: at full height it went straight
       through "See you in a fortnight." (read off the 23 Dec proof) */
    lines: (t, op, o) => {
      const mid = o && o.low ? 772 : 672, k = o && o.low ? 0.3 : 1;
      const y = x => mid + k * (62 * Math.sin(x / 118) + 26 * Math.sin(x / 47 + 1.1));
      const STEP = 60;
      let wave = '', steps = '', marks = '';
      for (let x = 0; x <= W; x += 6) wave += (x ? 'L' : 'M') + x + ',' + y(x).toFixed(1);
      for (let x = 0; x <= W; x += STEP) {
        const v = y(x).toFixed(1);
        steps += (x ? 'V' : 'M0,') + v + 'H' + (x + STEP);
        marks += '<line x1="' + x + '" y1="' + v + '" x2="' + x + '" y2="' + H + '" stroke="' + t.accent2 +
          '" stroke-width="3" opacity="' + (op * 1.5).toFixed(3) + '"/>' +
          ledDot(x, v, 9, t.accent, (op * 3.2).toFixed(3));
      }
      return '<path d="' + steps + 'V' + H + 'H0Z" fill="#FFFFFF" opacity="' + (op * 3).toFixed(3) + '"/>' + marks +
        '<path d="' + wave + '" fill="none" stroke="' + t.accent + '" stroke-width="7" stroke-linecap="round" opacity="' +
        (op * 2.4).toFixed(3) + '"/>';
    }
  }
};

function base(t, o) {
  /* a real radial lift under the top-left, so the ground is never a flat slab */
  return `<defs>
      <radialGradient id="lift" cx="26%" cy="18%" r="82%">
        <stop offset="0%" stop-color="${t.panel}" stop-opacity="1"/>
        <stop offset="100%" stop-color="${t.ground}" stop-opacity="1"/>
      </radialGradient>
      <linearGradient id="glow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
        <stop offset="50%" stop-color="${t.accent}" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
      </linearGradient>
      <!-- every wash is blurred: a hard-edged ellipse reads as a SHAPE somebody
           drew, which is exactly the generic look he calls ugly. Blurred, the
           same ellipse reads as light. -->
      <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="70"/>
      </filter>
      <filter id="soft2" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="110"/>
      </filter>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#lift)"/>
    ${o.quiet && t.motif === 'bureau' ? QUIET_DEFS + '<g mask="url(#quiet)">' + MOTIFS.bureau.dust(t, o) + '</g>' : MOTIFS[t.motif].dust(t, o)}
    ${o.plain ? MOTIFS[t.motif].lines(t, o.orbitOpacity, o).replace(/<image [^>]*>/g, '') : MOTIFS[t.motif].lines(t, o.orbitOpacity, o)}`;
}
/* The title slide's words sit in one block in the middle of the frame, x 90 to
   1350 and y 190 to 555. On these decks the drawing used to run straight
   through them (a dial, a row of dots, a speech bubble behind "The Headliner"),
   so on the title slide ONLY each motif stands its drawing in the free space
   above or below the words: look for `o.quiet`. The bureau's two long columns
   have nowhere else to go, so they fade out behind the words (1 Jan 2027). */
const QUIET_TITLES = new Set(['j1-02', 'j1-07', 'j1-08',
  'j2-02', 'j2-03', 'j2-04', 'j2-05', 'j2-06', 'j2-07',
  'j3-03', 'j3-04', 'j3-05', 'j3-06', 'j3-07', 'j3-08', 'j3-09']);
const QUIET_DEFS = `<defs>
      <filter id="quietBlur" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="26"/></filter>
      <mask id="quiet" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
        <rect width="${W}" height="${H}" fill="#fff"/>
        <rect x="120" y="170" width="${W - 240}" height="385" rx="40" fill="#000" opacity="0.94" filter="url(#quietBlur)"/>
      </mask></defs>`;
/* `plain` leaves a lesson's rendered people off the slides that carry cards: a
   strip of heads showing between two cards looked like a mistake (1 Jan 2027).
   They still stand on the title and on the last slide. */

const VARIANTS = {
  /* the title slide: brightest, with a horizon glow under the wordmark */
  title: (t, id) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    ${base(t, { seed: 20260814, starCount: 190, orbitOpacity: 0.16, quiet: QUIET_TITLES.has(id) })}
    <ellipse cx="${W / 2}" cy="${H * 0.60}" rx="${W * 0.42}" ry="130"
             fill="${t.wash || t.accent}" opacity="0.13" filter="url(#soft)"/>
    <rect x="${W * 0.28}" y="${H * 0.615}" width="${W * 0.44}" height="3" fill="url(#glow)"/>
  </svg>`,

  /* content slides: quieter, so text always wins */
  section: (t) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    ${base(t, { seed: 77712, starCount: 120, orbitOpacity: 0.10, plain: true })}
  </svg>`,

  /* the STOP slides: unmistakable from the back of the room. A wide accent
     wash across the top third and a heavy vignette, so a teacher glancing up
     knows instantly that the room is meant to be facing her. */
  stop: (t) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    ${base(t, { seed: 4242, starCount: 90, orbitOpacity: 0.08, plain: true })}
    <rect width="${W}" height="${H}" fill="${t.ground}" opacity="0.35"/>
    <ellipse cx="${W * 0.5}" cy="-120" rx="${W * 0.7}" ry="420"
             fill="${t.wash || t.accent}" opacity="0.20" filter="url(#soft2)"/>
    <rect x="0" y="0" width="${W}" height="6" fill="url(#glow)"/>
  </svg>`,

  /* the closer: warm, gold-lit, the hour ending well */
  closer: (t) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    ${base(t, { seed: 99001, starCount: 150, orbitOpacity: 0.12, low: true })}
    <ellipse cx="${W * 0.5}" cy="${H * 1.02}" rx="${W * 0.55}" ry="300"
             fill="${t.wash || t.accent2}" opacity="0.17" filter="url(#soft2)"/>
  </svg>`
};

/* the glow frame a screenshot sits inside, built to the shot's own size so the
   picture is never stretched (rule 146b's spirit: what is promised visually is
   produced in real pixels) */
/* ── CROPPING A SCREENSHOT TO ITS TOP (DFM 237b, 18 Aug 2026) ───────────────
   Six approved J1 shots render 83–141pt wide on a 720pt slide because they are
   near-square cards sitting in a row UNDER a stop slide's bullets: the height
   left over is what decides the width, so a tall picture comes out narrow. The
   cure the gate itself names first is "photograph a wider, COMPLETE element",
   and that is what `crop` does — it keeps the top of the card down to the
   bottom of a named element inside it (the first rating row, the first marquee
   card), which is landscape, complete in itself, and the part a teacher points
   at. The fraction is measured in the browser off the real boxes, so it cannot
   drift when text wraps differently in a different lesson, and it is recorded
   in the manifest: a cropped picture that does not say it was cropped is a
   claim about a screen nobody can check (the film-frame precedent). */
async function frameShot(srcPng, outPng, t, crop) {
  let img = sharp(srcPng);
  /* `keepFrac` keeps the TOP of the card down to a named element; `fromFrac`
     (K42b, 14 Sep 2026) starts the picture AT a named element instead of at the
     card's top — the two build cards of the Lesson 3s carry six numbered steps
     and a brief above their two columns, and a picture that starts at the
     columns is the complete thing a teacher points at, at twice the width. */
  const fromFrac = crop && crop.fromFrac > 0 && crop.fromFrac < 1 ? crop.fromFrac : 0;
  if (crop && ((crop.keepFrac > 0 && crop.keepFrac < 1) || fromFrac)) {
    const m0 = await img.metadata();
    const top = Math.round(m0.height * fromFrac);
    const keep = Math.max(top + 1, Math.round(m0.height * (crop.keepFrac > 0 && crop.keepFrac < 1 ? crop.keepFrac : 1)));
    img = sharp(await img.extract({ left: 0, top: top, width: m0.width, height: keep - top })
      .png().toBuffer());
  }
  const meta = await img.metadata();
  const PAD = 26, R = 14;
  const w = meta.width + PAD * 2, h = meta.height + PAD * 2;
  const frame = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <defs><filter id="g" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="10"/></filter></defs>
      <rect x="${PAD - 6}" y="${PAD - 6}" width="${meta.width + 12}" height="${meta.height + 12}"
            rx="${R + 6}" fill="${t.accent}" opacity="0.55" filter="url(#g)"/>
      <rect x="${PAD - 3}" y="${PAD - 3}" width="${meta.width + 6}" height="${meta.height + 6}"
            rx="${R + 3}" fill="none" stroke="${t.accent}" stroke-width="2.5" opacity="0.95"/>
    </svg>`);
  await sharp(frame)
    .composite([{ input: await img.png().toBuffer(), top: PAD, left: PAD }])
    .png().toFile(outPng);
  return { w, h };
}

/* ══════════════════ THE COMPOSED STILLS (spec §2, each lesson) ═════════════
   Three of the twenty-five deck pictures are not screenshots of the app at all,
   and pretending they were would have been the easy lie: they are the lesson's
   OWN pictures — the hook photographs, the annotated reset-button photo, a
   frame lifted out of a locked film — arranged for a projector.
   They are built here, beside the backgrounds, for the same reason the
   backgrounds are: Apps Script cannot compose anything, so a picture that needs
   composing has to arrive as a picture.

   TWO RULES GOVERN ALL OF THEM AND BOTH COME FROM HIM.
   1. **The caption is the lesson's own caption.** The board and her screen say
      the same words about the same photograph (DFM 144/167b — one fact, one
      wording). Nothing here writes new prose.
   2. **A credit that is on the card is on the slide.** `microbit-reset.jpg` is
      CC BY 4.0 and `l4-moth.jpg` is a U.S. Navy photograph; both carry their
      credit in the lesson's own `imgCap`/`caption`, so both carry it here.
      qa-deck-shots greps for the credit rather than trusting this comment. */

/* a real wrapper: measured in characters against the box width, because a
   caption that overflows a projected slide is a caption nobody reads */
function wrapText(s, perLine) {
  const words = String(s).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) { cur = w; continue; }
    if ((cur + ' ' + w).length <= perLine) cur += ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* one photo, scaled to FIT its box (never cropped, never stretched — his own
   standing complaint about the moth thumbnail was a crop, DFM 192a) */
async function fitted(src, boxW, boxH) {
  const buf = await sharp(src).resize({
    width: boxW, height: boxH, fit: 'inside', withoutEnlargement: false
  }).png().toBuffer();
  const m = await sharp(buf).metadata();
  return { buf, w: m.width, h: m.height };
}

/* the ground every composite sits on: the theme's own slide ground, so a
   composed still and a section background belong to one another */
function groundSvg(t, w, h) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><radialGradient id="g" cx="50%" cy="30%" r="80%">
      <stop offset="0%" stop-color="${t.panel}"/><stop offset="100%" stop-color="${t.ground}"/>
    </radialGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#g)"/>
  </svg>`;
}

/* THREE PHOTOGRAPHS SIDE BY SIDE, each under the lesson's own caption.
   `images` = [{src, caption}] straight out of the lesson's hook config. */
async function composeTrio(images, outPng, t) {
  const N = images.length;
  const PAD = 34, GAP = 26, CAP_H = 132;
  const cellW = Math.floor((1440 - PAD * 2 - GAP * (N - 1)) / N);
  const imgH = 330;
  const W2 = 1440, H2 = PAD * 2 + imgH + CAP_H;

  const layers = [];
  let overlay = '';
  for (let i = 0; i < N; i++) {
    const x = PAD + i * (cellW + GAP);
    const f = await fitted(images[i].src, cellW, imgH);
    const ix = x + Math.round((cellW - f.w) / 2);
    const iy = PAD + Math.round((imgH - f.h) / 2);
    layers.push({ input: f.buf, left: ix, top: iy });
    /* the accent rule under each photo — the theme's own hairline, so three
       unrelated photographs read as one set */
    overlay += `<rect x="${x}" y="${PAD + imgH + 14}" width="${cellW}" height="3" ` +
      `fill="${t.accent}" opacity="0.9"/>`;
    overlay += `<rect x="${ix - 3}" y="${iy - 3}" width="${f.w + 6}" height="${f.h + 6}" ` +
      `fill="none" stroke="${t.accent}" stroke-width="2" opacity="0.55"/>`;
    const lines = wrapText(images[i].caption || '', Math.floor(cellW / 10.2));
    lines.slice(0, 4).forEach((ln, k) => {
      overlay += `<text x="${x}" y="${PAD + imgH + 52 + k * 26}" fill="${t.dim}" ` +
        `font-family="Helvetica, Arial, sans-serif" font-size="19">${esc(ln)}</text>`;
    });
  }
  const buf = await sharp(Buffer.from(groundSvg(t, W2, H2)))
    .composite(layers.concat([{
      input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W2}" height="${H2}">${overlay}</svg>`),
      left: 0, top: 0
    }])).png({ compressionLevel: 9 }).toFile(outPng);
  return { w: W2, h: H2 };
}

/* ONE photograph, wide, with a caption that MUST carry its credit line. */
async function composeCredited(src, outPng, t, caption) {
  const PAD = 34, boxW = 1440 - PAD * 2, boxH = 620;
  const f = await fitted(src, boxW, boxH);
  const lines = wrapText(caption || '', Math.floor(boxW / 11.4));
  const CAP_H = 30 + lines.length * 30;
  const W2 = 1440, H2 = PAD * 2 + f.h + CAP_H;
  const ix = PAD + Math.round((boxW - f.w) / 2);
  let overlay = `<rect x="${ix - 4}" y="${PAD - 4}" width="${f.w + 8}" height="${f.h + 8}" ` +
    `fill="none" stroke="${t.accent}" stroke-width="3" opacity="0.7"/>` +
    `<rect x="${PAD}" y="${PAD + f.h + 16}" width="${boxW}" height="3" fill="${t.accent}" opacity="0.9"/>`;
  lines.forEach((ln, k) => {
    overlay += `<text x="${PAD}" y="${PAD + f.h + 54 + k * 30}" fill="${t.dim}" ` +
      `font-family="Helvetica, Arial, sans-serif" font-size="22">${esc(ln)}</text>`;
  });
  await sharp(Buffer.from(groundSvg(t, W2, H2)))
    .composite([{ input: f.buf, left: ix, top: PAD }, {
      input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W2}" height="${H2}">${overlay}</svg>`),
      left: 0, top: 0
    }]).png({ compressionLevel: 9 }).toFile(outPng);
  return { w: W2, h: H2 };
}

/* A SINGLE FRAME OUT OF A LOCKED FILM. The films are current and locked
   (DFM 220c), so a still lifted from one can never be stale — and the deck then
   shows the class the EXACT pixels the film shows them, rather than a redrawing
   of it (the DFM 174 animation is the platform's best imagery; borrowing it is
   the point). The timestamp is chosen by eye and recorded in the manifest, and
   the mp4's md5 rides with it so a re-recorded film invalidates its own stills. */
async function filmFrame(mp4, tSeconds, outPng, t, caption, opts) {
  const { execFileSync } = require('child_process');
  const tmp = outPng.replace(/\.png$/, '.__frame.png');
  /* OUTPUT seeking (-ss after -i) — accurate to the frame. This film is long-GOP
     and input seeking lands on the previous keyframe, which on one trial handed
     back a frame TEN SECONDS away from the one that had been judged by eye. A
     still chosen by eye and then fetched approximately is not the still that was
     chosen. */
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', mp4, '-ss', String(tSeconds),
    '-frames:v', '1', '-q:v', '2', tmp], { stdio: 'pipe' });

  /* ── CROP / RING / INSET: making the taught thing legible on a wall ───────
     A frame can hold the right moment and still fail in the room. Lesson 2's
     drag lands on a file-explorer sidebar row about ten pixels tall — at slide
     size, projected, the target of the whole instruction is smaller than the
     text describing it, which is DFM 192e's law broken by scale rather than by
     choice ("large enough to read AT THE MOMENT IT TEACHES", and 121a: the
     thing an explanation points at must be visible).
     So a still may declare a CROP (show the part that teaches, bigger), a RING
     (draw the eye, no words) and an INSET (the same pixels, magnified). None of
     these invents anything: every pixel is the film's own, and what was done is
     recorded in the manifest so the choice is inspectable rather than implied. */
  if (opts && (opts.crop || opts.inset || opts.ring)) {
    const meta = await sharp(tmp).metadata();
    const c = opts.crop || { x: 0, y: 0, w: meta.width, h: meta.height };
    let base = sharp(tmp).extract({ left: c.x, top: c.y, width: c.w, height: c.h });
    let buf = await base.png().toBuffer();
    const layers = [];
    let over = '';
    if (opts.ring) {
      const r = opts.ring;
      over += `<rect x="${r.x - c.x}" y="${r.y - c.y}" width="${r.w}" height="${r.h}" rx="8" ` +
        `fill="none" stroke="${t.accent2}" stroke-width="4" opacity="0.98"/>`;
    }
    if (opts.inset) {
      const i = opts.inset, sc = i.scale || 3;
      const iw = Math.round(i.w * sc), ih = Math.round(i.h * sc);
      const cut = await sharp(tmp)
        .extract({ left: i.x, top: i.y, width: i.w, height: i.h })
        .resize({ width: iw, height: ih, kernel: 'nearest' }).png().toBuffer();
      /* placed explicitly when the still says where: an inset dropped in a
         corner by default will happily cover the very row it is magnifying */
      const ix = i.dx !== undefined ? i.dx : c.w - iw - 26;
      const iy = i.dy !== undefined ? i.dy : c.h - ih - 26;
      layers.push({ input: cut, left: ix, top: iy });
      over += `<rect x="${ix - 4}" y="${iy - 4}" width="${iw + 8}" height="${ih + 8}" ` +
        `fill="none" stroke="${t.accent2}" stroke-width="4" opacity="0.98"/>`;
    }
    if (over) {
      layers.push({
        input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.w}" height="${c.h}">${over}</svg>`),
        left: 0, top: 0
      });
    }
    if (layers.length) buf = await sharp(buf).composite(layers).png().toBuffer();
    fs.writeFileSync(tmp, buf);
  }

  const PAD = 34;
  const f = await fitted(tmp, 1440 - PAD * 2, 700);
  const lines = caption ? wrapText(caption, Math.floor((1440 - PAD * 2) / 11.4)) : [];
  const CAP_H = lines.length ? 30 + lines.length * 30 : 0;
  const W2 = 1440, H2 = PAD * 2 + f.h + CAP_H;
  const ix = PAD + Math.round((1440 - PAD * 2 - f.w) / 2);
  let overlay = `<rect x="${ix - 4}" y="${PAD - 4}" width="${f.w + 8}" height="${f.h + 8}" ` +
    `fill="none" stroke="${t.accent}" stroke-width="3" opacity="0.7"/>`;
  lines.forEach((ln, k) => {
    overlay += `<text x="${PAD}" y="${PAD + f.h + 54 + k * 30}" fill="${t.dim}" ` +
      `font-family="Helvetica, Arial, sans-serif" font-size="22">${esc(ln)}</text>`;
  });
  await sharp(Buffer.from(groundSvg(t, W2, H2)))
    .composite([{ input: f.buf, left: ix, top: PAD }, {
      input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W2}" height="${H2}">${overlay}</svg>`),
      left: 0, top: 0
    }]).png({ compressionLevel: 9 }).toFile(outPng);
  fs.unlinkSync(tmp);
  return { w: W2, h: H2 };
}

async function buildTheme(id) {
  const t = THEMES[id];
  if (!t) throw new Error('no theme ' + id);
  const dir = path.join(OUT_ROOT, id);
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, svg] of Object.entries(VARIANTS)) {
    const out = path.join(dir, name + '-bg.png');
    await sharp(Buffer.from(svg(t, id))).png({ compressionLevel: 9 }).toFile(out);
    console.log('  ' + path.relative(process.cwd(), out) +
      '  (' + (fs.statSync(out).size / 1024).toFixed(0) + ' KB)');
  }
}

if (require.main === module) {
  (async () => {
    const only = process.argv[2];
    for (const id of Object.keys(THEMES)) {
      if (only && id !== only) continue;
      console.log('theme ' + id + ' — ' + THEMES[id].name);
      await buildTheme(id);
    }
  })().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
}

module.exports = {
  THEMES, frameShot,
  composeTrio, composeCredited, filmFrame, wrapText
};
