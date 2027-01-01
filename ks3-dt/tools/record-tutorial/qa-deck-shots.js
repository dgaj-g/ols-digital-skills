#!/usr/bin/env node
/* qa-deck-shots.js — A PICTURE ON A SLIDE IS A CLAIM ABOUT A SCREEN.
 * This gate makes the claim provable. (DFM 225b, 15 Aug 2026.)
 *
 * WHY IT EXISTS. Lesson 1's deck shipped with Slides 14, 15 and 16 carrying the
 * Vault's inbox under three other screens' names — the Licence Exam, the
 * codename picker and the closing screen — and it was projected eight feet wide
 * in front of a class before anybody noticed. The capture script had asked
 * "did I arrive?", been told NO, and photographed the screen anyway.
 *
 * The capture script now fails loudly at the shutter (see capture-deck-shots.js).
 * This is the SECOND net, and it works on evidence rather than on trust: every
 * shot leaves a manifest row saying which chunk it came from and quoting, word
 * for word, what was on the card. This gate re-reads those rows against the
 * lesson's own packed content and refuses the pack if a picture cannot show it
 * was standing where it says it was.
 *
 * FOR EVERY SHOT A DECK REFERENCES:
 *   1. a manifest row exists;
 *   2. its chunkId is a real chunk of that lesson;
 *   3. its words are that chunk's words — the recorded anchor is verbatim in
 *      the chunk's packed content. Screens the ENGINE draws (the codename
 *      picker, the pairing pop, the waiting card) own no lesson sentences at
 *      all, so they are held to a pinned expectation kept HERE, in the gate,
 *      where a manifest cannot certify itself;
 *   4. the PNG exists on disk;
 *   5. the chunk has not moved since the picture was taken (the freshness
 *      ratchet — a lesson whose screen changes invalidates its own shots).
 *
 * AND IT PROVES ITSELF: a planted fixture whose snippet belongs to a different
 * chunk must be REJECTED, and this gate fails if that fixture ever passes.
 *
 * Usage: node qa-deck-shots.js        (exit 0 = pass, 1 = fail)
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const scene = require('../slides-deck/scene-layout.js');   /* the opening slides (kind 'scene') */

const ROOT = path.join(__dirname, '..', '..');
const CONTENT = path.join(ROOT, 'content');
const IMG = path.join(ROOT, 'platform', 'assets', 'img', 'deck');

/* ═══════════ THE PINNED EXPECTATIONS (screens the engine draws) ════════════
   These screens carry no sentence from the lesson JSON — the codename picker
   is chrome and a generated name, the pairing pop is the engine's own words.
   So the gate pins what each one MUST say. The pin lives here and not in the
   manifest on purpose: a row that could vouch for itself vouches for nothing. */
const CHROME_PINS = {
  /* J3 L7 Teach It To See: the whole hour is one page in a frame, so the chunk holds none of its
     words. Each picture is pinned to the words that prove which screen it is. */
  'j3-07': {
    'see-teach': { must: [/your job now: draw an umbrella/i, /stuck\? show me/i, /what your computer/i], says: 'Part 1, an umbrella drawn in the white box' },
    'see-fool': { must: [/next drawing/i, /your computer said/i], says: 'Part 2, a neighbour\'s drawing and what the computer thinks' },
    'see-sure': { must: [/a person checks when it is under/i, /keep this line/i], says: 'Part 3, the line under which a person checks' },
    'see-more': { must: [/choose any activity/i, /the speed round/i, /the bad teacher/i], says: 'the five extra activities' }
  },
  /* J1 L8 Pixel Factory (V121): one hour page in a frame, like J3 L7, so each picture is pinned to its own screen's words. */
  'j1-08': {
    'pixels-paint': { must: [/make the toad wink/i, /the number sheet/i, /what each number means/i, /stuck\? show me/i], says: 'Part 1, the wink trick: the number sheet beside the picture, before Check' },
    'pixels-fewer': { must: [/the machine ran out/i, /rows painted/i, /order 2 of 4/i], says: 'Part 2, an order the machine could not finish' },
    'pixels-colours': { must: [/colours unlocked: 4 of 4/i, /two bits are two switches/i], says: 'Part 3, two switches with all four colours unlocked' },
    'pixels-job': { must: [/order 1 of 3/i, /a phone icon/i, /set both sliders/i, /limit: 2,000 bytes/i], says: 'Part 4, the two sliders, with nothing sent yet' },
    'pixels-more': { must: [/choose something to try/i, /beat the clock/i, /which settings\?/i], says: 'the ten things to try' }
  },
  /* J3 L9 The Tribunal: one hour page in a frame, like the four before it, so each picture is pinned to its own screen's words. */
  'j1-09': {
    'booth-samples': { must: [/read the rule\. then click start/i, /each bid must be lower/i, /if the sound breaks, he loses/i], says: 'Call his bluff, the rule before round 1' },
    'booth-bits': { must: [/hold the levels/i, /each dot is a sample, saved on its nearest line, called a level/i], says: 'Hold the levels, before Start' },
    'booth-size': { must: [/stack the stick/i, /halve its sample rate or its bits\. it then earns fewer stars/i], says: 'Stack the stick, before Start' },
    'booth-squeeze': { must: [/click every sound no ear can hear/i, /squeezed out: 0%/i, /noticed: 0 \(at 3 you lose\)/i], says: 'the Squeeze it belt with nothing thrown away' },
    'booth-more': { must: [/discs won: \d+ of 33/i], says: 'the More to try games' }
  },
  /* J1 L10 The Packet Journey: the game runs in a page inside the hour page, and its words are read from there. */
  'j1-10': {
    'packet-send': { must: [/pieces 1 and 2 are one job/i, /his arms give out/i], says: 'Send it, the pieces coming in out of order' },
    'packet-signs': { must: [/signposts/i, /the balloons are coming/i, /do not let nan see/i], says: 'Signposts, a van on the road' },
    'packet-goose': { must: [/here comes another goose/i, /stand on a bite to mend it/i], says: 'the goose party with everything joined' },
    'packet-rush': { must: [/the chairs are coming/i, /get them to 90/i], says: 'Rush hour, a van on the road with one road dug up' },
    'packet-more': { must: [/the party goes on\. now try these/i, /draw the cable!/i, /slam the door!/i, /not played yet/i], says: 'the ten games in More to try' }
  },
  /* J1 L11 Look at Walter!: the design editor runs in a page inside the hour page. */
  'j1-11': {
    'walter-tug': { must: [/[345] of 6 dogs look at walter/i, /show his face close up/i], says: 'the board next to the sausage advert, some dogs won and the others each asking for something' },
    'walter-words': { must: [/still waiting for you/i, /saturday 11 am/i], says: 'the board by the road, read from a passing car' },
    'walter-rush': { must: [/make it fit/i, /van leaves in/i], says: 'the same design made to fit a phone, with the van clock running' },
    'walter-sign': { must: [/walter.s sign/i, /five callers are coming/i], says: 'the sign for the front door' },
    'walter-more': { must: [/walter has a home! what will you do next/i, /the job machine/i], says: 'the games in More to try' }
  },
  'j2-12': {
    'pinch-hover': { must: [/when a cat steps on a board, point at it/i], says: 'a board on the pier that jumps while the pointer is on it' },
    'pinch-delay': { must: [/you are the ghosts/i], says: 'the ghost train, with one delay for each ghost' },
    'pinch-phone': { must: [/it works on a phone! now test it on a big screen/i], says: 'a narrow page with the cats stacked, and the rule that stacks them' },
    'pinch-own': { must: [/your own pier/i, /open my pier/i], says: 'a pupil\'s own pier being built, with the code card for one thing on it' },
    'pinch-more': { must: [/your pier is open! what will you play next/i], says: 'the six games in More to try' }
  },
  'j2-11': {
    'gert-dark': { must: [/each colour brings a different visitor/i], says: 'the sky colour being changed, with a new visitor for each colour' },
    'gert-gap': { must: [/as wide as each bear/i], says: 'the gap between the rooms being set for a falling bear' },
    'gert-door': { must: [/exactly what the button says/i], says: 'the words on the door being changed, with guests outside' },
    'gert-own': { must: [/open my doors/i], says: 'a pupil\'s own place, with three guests waiting for it to open' },
    'gert-more': { must: [/your place is open! what will you do next/i], says: 'the six games in More to try' }
  },
  'j1-12': {
    'zadie-run': { must: [/swan is after her/i], says: 'the panels ahead of Zadie being filled, with the swan close behind' },
    'zadie-hide': { must: [/bring to front/i, /read it/i], says: 'Zadie hidden behind the moon, with Bring to front beside it' },
    'zadie-bubbles': { must: [/thought/i, /say it/i], says: 'one secret in a thought bubble and one lie in a speech bubble' },
    'zadie-scream': { must: [/read it/i], says: 'three frames on one big picture: wide, close-up and the surprise' },
    'zadie-more': { must: [/no words allowed/i, /beat the swan/i], says: 'the six comics in More to try' }
  },
  /* J2 L10 Outbreak: the game runs in a page inside the hour page, and its words are read from there. */
  'j3-13': {
    'pearl-street': { must: [/make them laugh, then make them jump/i], says: 'picking clips for the street, with the queue outside The Pearl' },
    'pearl-dez': { must: [/last one\. make it count/i], says: 'a frightened Big Dez' },
    'pearl-poster': { must: [/make it mad and easy to read/i, /put it up/i], says: 'the poster being made, First bus in' },
    'pearl-trailer': { must: [/make them laugh/i, /test it on the street/i], says: 'the trailer desk with clips, words and captions in place' },
    'pearl-more': { must: [/not played yet/i], says: 'the games in More to try' }
  },
  'j3-12': {
    'gulp-make': { must: [/a very different pose\. big changes scare him/i, /take picture/i], says: 'the first poses in front of Gulp' },
    'gulp-drop': { must: [/is it floating, or is it crashing down/i], says: 'something falling on his tongue, picture by picture' },
    'gulp-sneak': { must: [/hold the button to walk\. let go before his eye opens/i], says: 'the walk she made, past Gulp asleep' },
    'gulp-scene': { must: [/the middle of your scene/i], says: 'the middle picture of her scene' },
    'gulp-more': { must: [/not played yet/i], says: 'the things to make and play in More to try' }
  },
  'j3-11': {
    'proto-hide': { must: [/start hiding cutting the corridor club night/i, /bridie got the right answer!/i], says: 'Hiding, the pupil inside the box with the first person answered' },
    'proto-cut': { must: [/hands are feeling for a hole/i, /draw a ring round each hand/i], says: 'Cutting, the first hole' },
    'proto-corridor': { must: [/the stairs by quarter past eight!/i, /click throws an extra at her/i], says: 'the corridor, with the cards of what people need' },
    'proto-club': { must: [/got her! watch where she runs/i, /follow that box with your eyes/i], says: 'Club night, the first catch' },
    'proto-more': { must: [/the club stays open\. now try these/i, /the biscuit tin/i, /not played yet/i], says: 'the games in More to try' }
  },
  'j2-10': {
    'outbreak-night': { must: [/keep the words safe\. click any bug/i, /[1-9] copies/i], says: 'Night 2, with the backup shelf' },
    'outbreak-street': { must: [/get into seven houses/i, /the repair crew will chase you/i], says: 'the worm in the toy street' },
    'outbreak-storm': { must: [/keep the words safe\. click any bug/i, /[1-9] copies/i], says: 'Night 4, the storm' },
    'outbreak-show': { must: [/type two words, then press enter/i, /never the same mix twice/i], says: 'the show, two words mixed' },
    'outbreak-more': { must: [/the street is safe\. now try these/i, /big air!/i, /airlift!/i, /not played yet/i], says: 'the ten games in More to try' }
  },
  'j3-09': {
    'tribunal-case1': { must: [/claim 1 of 6/i, /conor says maeve knew/i, /click the evidence that tests his claim/i], says: 'Case 1, the first thing Conor says' },
    'tribunal-case2': { must: [/case 2 of 3: the homework helper/i, /click your first verdict/i], says: 'Case 2, the case file with no verdict chosen' },
    'tribunal-case3': { must: [/case 3 of 3: the data centre/i, /click your first verdict/i], says: 'Case 3, the case file with no verdict chosen' },
    'tribunal-more': { must: [/choose something to try/i, /hang up in time/i, /fair headline/i], says: 'the things to try' }
  },
  /* J2 L9 Query Quest: one hour page in a frame, so each picture is pinned to its own screen's words. */
  'j3-10': {
    'client-lots': { must: [/lot 1 of 6/i, /away match news on the app/i, /click one member to ask/i], says: 'The wishlist, the first lot before a question is asked' },
    'client-hold': { must: [/part two: hold on!/i, /read the rules\. then click start/i, /gerry throws his notes on one desk/i], says: 'Hold on!, the rules screen before Start' },
    'client-pitch': { must: [/part three: the pitch/i, /read the rules\. then click start/i, /write one user story a round/i], says: 'The pitch, the rules screen before Start' },
    'client-week': { must: [/part four: launch week/i, /read the rules\. then click start/i, /members arrive and wait 8 seconds/i], says: 'Launch week, the rules screen before Start' },
    'client-more': { must: [/click any game/i, /hold the street/i, /discs won: 0 of 27/i], says: 'More to try, all nine games before any are played' }
  },
  'j2-09': {
    'quest-mega': { must: [/build the query for the order/i, /order 1 of 5/i, /won: 0/i], says: 'Megaphone, the first order with an empty query' },
    'quest-dry': { must: [/stay dry/i, /then click start/i], says: 'Stay dry, the rules before Start' },
    'quest-tent': { must: [/fill the tent/i, /pick a sign\. everyone it fits comes into your tent/i, /0 of 40/i], says: 'Fill the tent, the rules with both tents empty' },
    'quest-lan': { must: [/ivy rain has picked one ticket/i, /name the ticket before cormac does/i], says: 'Light the lantern, the rules with the whole crowd still in' },
    'quest-more': { must: [/discs won: \d+ of 36/i], says: 'the More to try games' }
  },
  'j2-08': {
    'bakesale-break': { must: [/faults found: 0 of 4/i, /what the faults did/i, /click the four typing errors/i], says: 'Part 1, the fault count with nothing found yet' },
    'bakesale-build': { must: [/click a heading/i, /no headings yet/i, /build it/i], says: 'Part 2, the three empty tables before a heading is placed' },
    'bakesale-link': { must: [/the note for order 8/i, /cake number/i, /save order/i], says: 'Part 4, the number buttons with nothing chosen' },
    'bakesale-test': { must: [/a cupcake must go up to £1\.75/i, /cells changed: 0/i], says: 'Part 3, the price change before a cell is changed' },
    'bakesale-more': { must: [/choose something to try/i, /festival helpers/i, /your own table/i], says: 'the twelve things to try' }
  },
  'j1-01': {
    codename: {
      must: [/your codename/i, /shuffle/i, /keep this name/i],
      says: 'the codename picker (label, Shuffle, Keep this name)'
    },
    selfeval: {
      must: [/how did it go/i],
      says: 'the How did it go? screen'
    },
    'vault-waiting': {
      must: [/(waiting|finding|looking)/i],
      says: 'the waiting card while a partner is found'
    },
    'vault-matched': {
      must: [/pair|partner|matched/i],
      says: 'the pop-up that names her partner'
    }
  },
  /* L2–L5, verbatim from each spec §4. Same principle as Lesson 1's: these are
     the words the ENGINE draws, which no lesson sentence can vouch for, so the
     expectation is pinned HERE where a manifest row cannot certify itself. */
  'j1-02': {
    film: { must: [/find makecode/i, /test it properly/i], says: 'the chapter buttons' },
    selfeval: { must: [/how did it go/i], says: 'the How did it go? heading' }
  },
  'j1-03': {
    /* The spec pinned the whole Rally CARD ("Start the 5 seconds" + "Send in my
       scores"). The card photographed at 1:2.05 — a ribbon on a slide — so the
       shot is now the `.rally-timer` block, which is the console's heart and
       does not contain the send button at all. The pin follows the picture: a
       pinned expectation that describes a screen the shot no longer shows would
       fail honest work and teach everyone to distrust the gate.
       (In practice this row also carries a content anchor — the referee line is
       the lesson's own sentence — so the pin is the belt to that pair of
       braces.) */
    rally: {
      must: [/start the 5 seconds/i],
      says: 'the timer face and its start button'
    },
    /* the rung's own slice of the film is drawn entirely by the ladder engine —
       the part heading, the player and the re-watch control own no lesson
       sentence, so this is the only thing that can vouch for it */
    rung1: {
      must: [/watch this part/i],
      says: 'the “Watch this part” film block on the rung card'
    },
    selfeval: { must: [/how did it go/i], says: 'the How did it go? heading' }
  },
  'j1-04': {
    board: { must: [/case board/i], says: 'the board heading' },
    case1: { must: [/case 01/i, /case log/i], says: 'the case number and the log box' },
    selfeval: { must: [/how did it go/i], says: 'the How did it go? heading' }
  },
  'j1-05': {
    contracts: {
      must: [/catch it/i, /maze escape/i, /quiz master/i],
      says: 'all three contract names'
    },
    film: {
      must: [/from sequence to selection/i, /the if\/else block/i],
      says: 'the two chapter buttons'
    },
    desk: { must: [/ready for gallery/i], says: 'the READY FOR GALLERY button' },
    press: { must: [/press night/i, /i like/i, /i wonder/i], says: 'the heading and the two stems' },
    selfeval: { must: [/how did it go/i], says: 'the How did it go? heading' }
  },
  /* J2/J3 Lesson 1, 17 Aug 2026. Only the badge card needs a pin in each: every
     other shot in both decks stands on a screen that carries one of its own
     lesson's sentences, so the manifest's anchor does the vouching. The badge
     card is entirely engine-drawn — "Badge earned", the badge's own name and its
     points — so nothing in the lesson JSON can certify it, and the expectation
     is pinned HERE where a manifest row cannot certify itself. Each pin names
     the badge, because a picture of the WRONG badge is exactly the kind of thing
     that reads as fine and teaches the class the wrong screen. */
  'j2-01': {
    badge: {
      must: [/badge earned/i, /your workbench/i, /\+\s*12\s*XP/i],
      says: 'the first badge card — Your Workbench, and its points'
    },
    selfeval: { must: [/how did it go/i], says: 'the How did it go? heading' }
  },
  'j3-01': {
    badge: {
      must: [/badge earned/i, /studio pass/i, /\+\s*12\s*XP/i],
      says: 'the first badge card — Studio Pass, and its points'
    },
    selfeval: { must: [/how did it go/i], says: 'the How did it go? heading' }
  }
};

/* The pictures on the opening slides (31 Dec 2026). opening-shots.js takes them from the built lesson; each is pinned to the
   job line or the words that only its own screen has. */
const OPENING_PINS = {
  'j1-01': {
    'question': { must: [/very top right/i], says: 'a warm-up question with the job line above it' },
    'vault': { must: [/inbox/i, /never save this/i], says: 'the Vault before a file is moved' },
    'drive': { must: [/open your real drive/i], says: 'the first step of The Real Vault' },
    'codename': { must: [/shuffle/i, /keep this name/i], says: 'the codename card' },
    'oath': { must: [/patient with myself/i, /hold to sign/i], says: 'the five promises, all on show' }
  },
  'j1-02': {
    'rung': { must: [/button B show/i, /debug hint/i], says: 'rung 2, with its challenge, its test and its buttons' },
    'steps': { must: [/inspection/i], says: 'the steps for saving the program' },
    'packup': { must: [/extract/i], says: 'the two links that are kept for home' }
  },
  'j1-03': {
    'rung': { must: [/every press of button A/i, /debug hint/i], says: 'rung 2, with its challenge, its test and its buttons' },
    'rally': { must: [/referee/i, /start the 5 seconds/i], says: 'the clock and the two score boxes' }
  },
  'j1-04': {
    'board': { must: [/Evidence Intake/i], says: 'the Case Board, before any case is open' },
    'intake': { must: [/Get the broken game/i], says: 'the card that gives her the broken game' },
    'ticket': { must: [/The Broken Scoreboard/i], says: 'the top of a case file: the ticket and the picture' },
    'steps': { must: [/Find the one wrong thing/i], says: 'parts 1 and 2 of a case file' },
    'log': { must: [/Only tick if you saw it work/i], says: 'the case log and the last tick' },
    'release': { must: [/Play the whole game for a minute/i], says: 'the whole-game check at the Release Desk' }
  },
  'j1-10': {
    'plan': { must: [/Nan is 80 today/i, /sheep goes on the/i], says: 'the party plan before any choice is right' },
    'pieces': { must: [/breaks into eight pieces/i], says: 'the message in pieces on the map' },
    'wrong': { must: [/New photo/i], says: 'Uncle Barry after the pieces landed mixed up' },
    'send': { must: [/dropping its anchor/i], says: 'the map while the numbered pieces cross' },
    'ships': { must: [/dropping its anchor/i], says: 'the second message on the map' },
    'street': { must: [/Get them to 90/i], says: 'the street with its signposts' },
    'cables': { must: [/things still have no cable/i], says: 'the garden with one cable laid' },
    'goose': { must: [/It eats cables/i], says: 'the garden with the party on and a goose' },
    'rush': { must: [/A digger cut a road/i], says: 'the street with one road dug up' },
    'more': { must: [/Click a game/i], says: 'the ten extra games' }
  },
  'j1-11': {
    'drive': { must: [/one point for every metre/i], says: 'the empty road board before the drive' },
    'words': { must: [/Pick a design on the left/i], says: 'the design screen with the note from Orla' },
    'dogs': { must: [/of 6 dogs look at Walter/i], says: 'the board with one dog looking' },
    'van': { must: [/The van leaves in/i], says: 'the phone job before the van leaves' },
    'shadow': { must: [/Make the cars stop for Shadow/i], says: 'the dark road board' },
    'sid': { must: [/put right/i], says: 'the board after Sid has spoiled it' },
    'door': { must: [/Five callers are coming/i], says: 'the door sign before it is hung' },
    'duke': { must: [/then Animate/i], says: 'the last board with the Animate list open' },
    'result': { must: [/Which boards can a driver read/i], says: 'the end of the drive' },
    'more': { must: [/Walter has a home/i], says: 'the five extra jobs' }
  },
  'j1-12': {
    'edge': { must: [/Quick, she is falling/i], says: 'the fourth panel before anything is dragged in' },
    'bridge': { must: [/gap is too wide/i], says: 'the gap between the two roofs' },
    'run': { must: [/swan is after her/i], says: 'the next empty panel of the run' },
    'hide': { must: [/Hide all of her/i], says: 'the second time the swan comes' },
    'bubbles': { must: [/the lie she says/i], says: 'the two boxes to type in' },
    'peek': { must: [/Keep the hippo a secret/i], says: 'the big picture with three panel boxes' },
    'rubber': { must: [/Keep things in his way/i], says: 'the clock before four' },
    'mine': { must: [/Make the next adventure/i], says: 'a page of their own before it is finished' },
    'letters': { must: [/Readers have sent you/i], says: 'the three letters' },
    'more': { must: [/Your pages are printed/i], says: 'the six extra comics' }
  },
  'j2-11': {
    'sign': { must: [/Drag the size until the giant/i], says: 'the first screen with the tiny sign' },
    'witch': { must: [/The witch is back for your letters/i], says: 'the letters game near its start' },
    'sky': { must: [/Change the colour of the sky/i], says: 'the sky part before any visitor comes' },
    'hide': { must: [/Hide the sign/i], says: 'the sign hidden in the sky' },
    'cat': { must: [/The cat only sleeps in round things/i], says: 'the cat part before a corner is changed' },
    'roll': { must: [/Round corners make the hotel roll/i], says: 'the hotel rolling past a guest' },
    'bears': { must: [/Bears are falling off a beanstalk/i], says: 'the first bears falling' },
    'words': { must: [/Guests do exactly what the button says/i], says: 'the door before new words are typed' },
    'door': { must: [/to trick the witch/i], says: 'the door game near its start' },
    'sneak': { must: [/Make a big change so a guest leaves her/i], says: 'the page of the Gingerbread Inn before it is changed' },
    'race': { must: [/A coach full of guests/i], says: 'the first coach in the race' },
    'code': { must: [/These guests ask in web code/i], says: 'three guests asking in web code' },
    'page': { must: [/Give the witch the five things/i], says: 'the page for the witch before anything is done' },
    'night': { must: [/Everybody reacts to your page/i], says: 'opening night at the page for the witch' },
    'pick': { must: [/Who is it for/i], says: 'the eight guests to choose from' },
    'place': { must: [/Make it look like your place/i], says: 'the new place at its start' },
    'more': { must: [/What will you do next/i], says: 'the page with the six extra games' }
  },
  'j2-12': {
    'pier': { must: [/The first ride/i, /seconds for one turn/i], says: 'the wheel turning for the first time' },
    'wheel': { must: [/The number is the seconds/i], says: 'a guest on the wheel with his fun bar' },
    'throw': { must: [/Throw him off the wheel/i], says: 'Pinch on top of the wheel' },
    'board': { must: [/When a cat steps on a board/i], says: 'a cat on a purple board' },
    'boat': { must: [/This boat is far away/i], says: 'a cat on the catapult and a boat far out' },
    'signs': { must: [/Read what each cat wants/i], says: 'the three signs, with Pinch painting one' },
    'ghost': { must: [/You are the ghosts/i], says: 'the car at the first ghost door' },
    'toms': { must: [/Pinch is throwing tomatoes/i], says: 'the Three Toms and a tomato' },
    'squeeze': { must: [/Each ring shows/i], says: 'a wide page with a high ring' },
    'scooter': { must: [/Go fast to jump the gaps/i], says: 'Queenie coming up to a gap' },
    'golden': { must: [/Golden Hat/i], says: 'the wall, the catapult and the hat' },
    'yours': { must: [/This pier is all yours/i], says: 'the pier before the pupil changes it' },
    'day': { must: [/You are open/i], says: 'the pier on opening day with two thieves' },
    'more': { must: [/Pick what to play next/i], says: 'the six games to choose from' }
  },
  'j3-11': {
    'box': { must: [/Answer her like a machine/i, /Type something a machine would say/i], says: 'the pupil inside the box while the lid is pulled' },
    'ask': { must: [/Bridie wants to know the night/i], says: 'the first member asking a question' },
    'torch': { must: [/Torch! The light is coming in/i], says: 'torch light coming in through a hole' },
    'ear': { must: [/Mrs Pringle has her ear to the box/i], says: 'Mrs Pringle listening to the box' },
    'two': { must: [/are both asking/i], says: 'two members asking at once' },
    'slope': { must: [/The floor is sloping/i], says: 'the box tipping up at one end' },
    'card': { must: [/You have the card Bridie needs/i], says: 'the right card in hand' },
    'hole': { must: [/Cut a hole for each hand/i], says: 'a green ring round the first hand' },
    'low': { must: [/It is Kit/i], says: 'a hand low down on the cardboard' },
    'light': { must: [/Keep your scissors out of her light/i], says: 'Mrs Pringle looking in while holes are cut' },
    'many': { must: [/Eighteen hands now/i], says: 'many hands and holes taped shut' },
    'push': { must: [/Move the mouse to catch things/i], says: 'the box rolling along the corridor with things falling' },
    'jump': { must: [/Space bar jumps/i], says: 'the box on the way to club night' },
    'which': { must: [/Which one is she/i], says: 'eight boxes with one under the mouse' },
    'say': { must: [/does not sound like a machine/i], says: 'eight boxes that each say something' },
    'more': { must: [/Click a game/i], says: 'the eleven games to choose from' }
  },
  'j3-12': {
    'clay': { must: [/sucking your clay into his mouth/i], says: 'clay flying towards Gulp' },
    'change': { must: [/Now a very different pose/i], says: 'the second picture with the first one behind it in pink' },
    'sneak': { must: [/Hold the button to walk/i], says: 'sneaking past Gulp while he sleeps' },
    'strip': { must: [/Click Gulp before he gets to the projector/i], says: 'Gulp on the film strip' },
    'run': { must: [/Space bar: jump/i], says: 'the run along the table' },
    'keys': { must: [/made the 8 in between/i], says: 'the three main pictures and the ones between' },
    'dance': { must: [/Do what Gulp shouts for/i], says: 'the last dance on the stage' },
    'more': { must: [/Click a film or a game/i], says: 'the five things to choose from' },
    'pose': { must: [/Drag Zuzu into a pose/i], says: 'the first picture' },
    'tongue': { must: [/His tongue has her arm/i], says: 'his tongue round one arm' },
    'spit': { must: [/Dodge, catch or throw/i], says: 'a lump of clay in the air with a red ring' },
    'laugh': { must: [/is it time to be silly/i], says: 'waiting for his eyes to close' },
    'drop': { must: [/The piano is really heavy/i], says: 'the piano before it drops' },
    'fell': { must: [/Did he believe you/i], says: 'watching his face after the drop' },
    'walk': { must: [/One foot in front, one behind/i], says: 'the first picture of the walk' }
  },
  'j3-13': {
    'popcorn': { must: [/Fire popcorn at hungry people/i, /Doors open in/i], says: 'the popcorn cannon and the street' },
    'street': { must: [/Someone is shouting for a feeling/i, /Last bus in/i], says: 'the street with nine clips along the foot' },
    'slice': { must: [/Slice adverts and repeats/i], says: 'pictures flying into the projector' },
    'trim': { must: [/Trim off the grey part/i], says: 'a clip with a grey part to trim' },
    'hold': { must: [/hold on longer than they do|plays the same shot/i], says: 'the same shot on two screens' },
    'dez': { must: [/Pick four clips to scare him/i, /Dez nods off in/i], says: 'Big Dez with four empty places' },
    'dark': { must: [/Hold Space to make it dark/i], says: 'Big Dez in the dark' },
    'beat': { must: [/Hit the notes on the line/i], says: 'the crowd dancing' },
    'words': { must: [/When he talks, press 1 or 2/i], says: 'two captions to choose from' },
    'button': { must: [/Keep Button alive/i, /The film ends in/i], says: 'Button and the five shots' },
    'poster': { must: [/Make it mad and easy to read/i, /Put it up/i], says: 'the poster and its buttons' },
    'van': { must: [/Move your words above the van/i], says: 'a van in front of the poster' },
    'name': { must: [/Click your four clips/i], says: 'four clips waiting for a name' },
    'trailer': { must: [/Test it on the street/i, /Open the doors/i], says: 'the table where a trailer is made' },
    'people': { must: [/Watch the people, not the film/i], says: 'the crowd watching the trailer' },
    'more': { must: [/Click a game to play/i, /Go to the end questions/i], says: 'the five extra games' }
  },
  'j1-07': {
    'off': { must: [/It is dark\. There is one switch/i], says: 'the one switch, off' },
    'on': { must: [/You are locked in/i], says: 'the one switch, on' },
    'clock': { must: [/Start the clock/i, /35 minutes/i], says: 'the four doors before the clock starts' },
    'find': { must: [/Door 1 · Step 1 of 5/i, /Patterns found: 1 of 4/i], says: 'the first lock with one pattern found' },
    'p1': { must: [/Door 1 · Step 1 of 5/i], says: 'the first lock, close up' },
    'worth': { must: [/Door 2 · Step 1 of 11/i, /add up to/i], says: 'the first lock of Door 2 with no lamp on' },
    'p2': { must: [/Door 2 · Step 1 of 11/i], says: 'the five lamps of Door 2, close up' },
    'word': { must: [/Work out the secret word/i], says: 'the secret word, not answered' },
    'p3': { must: [/Work out the secret word/i], says: 'the alphabet of Door 3, close up' },
    'dial': { must: [/Read the dial/i, /Reading 1 of 3/i], says: 'the dial at Door 4, not answered' },
    'p4': { must: [/Read the dial/i], says: 'the dial of Door 4, close up' },
    'more': { must: [/Choose something to try/i, /Set a secret/i], says: 'the ten extra activities' }
  },
  'j1-06': {
    'patient': { must: [/Begin the operation/i], says: 'Bernadette, before the operation starts' },
    'table': { must: [/Click a part to take it out/i, /0 of 7 jobs/i], says: 'the operating table with nothing found yet' },
    'cards': { must: [/Which job did this part do/i], says: 'a part that has been taken out, and the seven jobs' },
    'question': { must: [/Ward round/i, /Question 1 of 6/i], says: 'the first contest question, not answered' },
    'order': { must: [/Lock in this order/i], says: 'the four mixed-up steps, not answered' }
  },
  'j1-05': {
    'contracts': { must: [/catch it/i, /quiz master/i], says: 'the contracts to choose from' },
    'contract': { must: [/studio name/i, /sign the contract/i], says: 'the foot of an opened contract' },
    'kit': { must: [/1 · the kit/i, /download the/i], says: 'the first part of the studio desk' },
    'blueprint': { must: [/2 · the blueprint/i], says: 'the second part of the studio desk' },
    'qa': { must: [/3 · the qa desk/i], says: 'the third part of the studio desk' },
    'test': { must: [/the test/i, /i tried it/i], says: 'one test, opened' },
    'press': { must: [/the marquee/i, /a catching game/i], says: 'the class board' },
    'review': { must: [/file the review/i], says: 'the review form' }
  },
  'j1-08': {
    'p1': { must: [/click a number on the sheet to change it/i], says: 'Paint by numbers' },
    'p2': { must: [/click a size for the machine to paint/i], says: 'Fewer squares' },
    'p3': { must: [/click the switches to find all four patterns/i], says: 'Colours' },
    'p4': { must: [/set both sliders\. then click send it/i], says: 'Right for the job' },
    'hook': { must: [/click sharper until you can name the picture/i], says: 'the first screen' },
    'paint': { must: [/click a number on the sheet to change it/i], says: 'Paint by numbers, up close' },
    'fewer': { must: [/click a size for the machine to paint/i], says: 'Fewer squares, up close' },
    'switch': { must: [/click the switches to find all four patterns/i], says: 'Colours, up close' },
    'job': { must: [/set both sliders\. then click send it/i], says: 'Right for the job, up close' }
  },
  'j1-09': {
    'p1': { must: [/bid lower than crusher/i], says: 'Samples' },
    'p2': { must: [/put the pink square on the line nearest each dot/i], says: 'Bits' },
    'p3': { must: [/line the song up with a space/i], says: 'File size' },
    'p4': { must: [/click every sound no ear can hear/i], says: 'Squeeze' },
    'p5': { must: [/line drops\? click smaller numbers/i], says: 'Live show' },
    'hook': { must: [/move the mouse up and down to draw your tune/i], says: 'the first screen' },
    'copy': { must: [/see how wrong its copy is/i], says: 'the copy beside the tune' },
    'bluff': { must: [/bid lower than crusher/i], says: 'Samples, up close' },
    'lev': { must: [/put the pink square on the line nearest each dot/i], says: 'Bits, up close' },
    'stick': { must: [/line the song up with a space/i], says: 'File size, up close' },
    'sq': { must: [/click every sound no ear can hear/i], says: 'Squeeze, up close' },
    'live': { must: [/line drops\? click smaller numbers/i], says: 'Live show, up close' }
  },
  'j2-10': {
    'hatch': { must: [/something is inside your computer\. click the egg/i], says: 'the first screen' },
    'trick': { must: [/now type its word/i], says: 'typing the word on the egg' },
    'guard': { must: [/click it before mo opens it/i], says: 'guarding Mo' },
    'show': { must: [/type two words, then press enter/i], says: 'the show' },
    's-start': { must: [/click the egg/i], says: 'Start' },
    'night': { must: [/keep the words safe\. click any bug that gets in/i], says: 'a night' },
    'street': { must: [/get into seven houses/i], says: 'the worm in the street' },
    's-storm': { must: [/with pip/i], says: 'the storm' },
    's-show': { must: [/never the same mix twice/i], says: 'the show' },
    'nightrow': { must: [/your job now|start night 1/i], says: 'a night, with the row of parts' },
    'nightbug': { must: [/click it before mo opens it/i], says: 'a night, with a bug in it' },
    'sh-a': { must: [/antivirus: out of date/i], says: 'the antivirus sign' },
    'sh-b': { must: [/updating/i], says: 'the antivirus sign, updating' },
    'sh-c': { must: [/antivirus: up to date/i], says: 'the antivirus sign, up to date' },
    'worm': { must: [/pink worm/i], says: 'the worm' },
    'file': { must: [/yellow virus file/i], says: 'the virus file' },
    'shelf': { must: [/backup shelf/i], says: 'the backup shelf' },
    'spy': { must: [/purple spy bug/i], says: 'the spy bug' },
    'log': { must: [/blue bug/i], says: 'the blue bug' },
    'walk': { must: [/mo is walking into trouble/i], says: 'the wall of words' },
    'giant': { must: [/all the worms joined into one/i], says: 'the giant worm' }
  },
  'j3-09': {
    'hook': { must: [/click stop the clip just before the bar is full/i], says: 'the first screen' },
    'claim': { must: [/click the evidence that tests his claim/i], says: 'Case 1, a claim' },
    'study': { must: [/a real study, 1 of 3/i], says: 'Case 2, a study' },
    'p2': { must: [/choose your settings\. then click run the term/i], says: 'Case 2' },
    'p3': { must: [/rest on this evidence, or pass it/i], says: 'Case 3' },
    'term': { must: [/choose your settings\. then click run the term/i], says: 'the term, up close' },
    'hl': { must: [/higher or lower, 1 of 5/i], says: 'Higher or lower' },
    'vote': { must: [/click your vote/i], says: 'a class vote' },
    'fakes': { must: [/throw out the cards that are not evidence/i], says: 'the cards that are not evidence' },
    'appeal': { must: [/is ms devlin right about your evidence/i], says: 'the appeal' }
  },
  'j3-10': {
    'grab': { must: [/click three notes before the clock runs out/i], says: 'the first screen' },
    'ask': { must: [/lot 1 of 6/i, /click one member to ask about this lot/i], says: 'The wishlist, before a question is asked' },
    'bid': { must: [/too dear\? click drop out/i], says: 'The wishlist' },
    'hold': { must: [/click a note\. then click what to do with it/i], says: 'Hold on!' },
    'pitch': { must: [/build your story card/i], says: 'The pitch' },
    'week': { must: [/click what to build next/i], says: 'Launch week' }
  },
  'j2-01': {
    'screen': { must: [/padlock/i, /step 2 of 5/i], says: 'the top of a lesson screen, on the padlock step' },
    'flag': { must: [/station 1/i, /file my inspection report/i], says: 'scene 1 with one station flagged and the report button' },
    'snapshot': { must: [/coat picture/i, /3 of 12/i], says: 'one of the twelve questions, not answered yet' },
    'extras': { must: [/robot routes/i, /finish the rest/i], says: 'the list of extra jobs and the button that leaves it' }
  },
  'j2-02': {
    'desk': { must: [/speech bubble/i, /variable called score/i], says: 'the matching desk, with the blocks and what each one does' },
    'film': { must: [/There is no sound/i, /Meet print/i], says: 'the film card, with its four part buttons' },
    'build': { must: [/make the console print exactly this/i, /Run my program/i], says: 'build 1 with one line moved across' },
    'console': { must: [/Python stopped/i, /Python could not read that line at all/i, /not yet/i], says: 'the console after a run that Python could not read' },
    'extras': { must: [/The Bureau.s extra jobs/i, /Two counters/i, /Nearly time up/i], says: 'the list of extra jobs and the button that leaves it' }
  },
  'j2-03': {
    'talk': { must: [/What is your first name/i, /Nice to meet you/i], says: 'the small chatbot on the first card, when its whole conversation has run' },
    'film': { must: [/There is no sound/i, /The program stops and waits/i], says: 'the film card, with its three part buttons' },
    'waiting': { must: [/Your bot is waiting for your answer/i, /The conversation/i], says: 'training build 1 stopped on its question, with the reply space open' },
    'gaps': { must: [/That is me finished/i, /Run my bot/i], says: 'training build 3 with the greeting line moved across' },
    'bench': { must: [/What your bot has to do/i, /Write the shape for me/i], says: 'the typing page with the three jobs along the top' },
    'extras': { must: [/The Workshop.s extra jobs/i, /Running out of time/i], says: 'the list of extra jobs and the button that leaves it' }
  },
  'j2-04': {
    'talk': { must: [/You are in the canteen/i, /trolley/i], says: 'the canteen room of the adventure, played by a player' },
    'film': { must: [/fork in the road/i, /no sound/i], says: 'the film card with its three parts' },
    'canteen': { must: [/You are in the canteen/i, /Run my room/i], says: 'build 1, the canteen room' },
    'road': { must: [/The lines/i, /Your program/i], says: 'build 3, the library room before any line is moved' },
    'plan': { must: [/names a place/i, /First word/i], says: 'the five jobs and the two word boxes' },
    'extras': { must: [/password door/i, /hour nearly up/i], says: 'the four extra jobs' },
    'bench': { must: [/Your two words/i, /not yet/i, /Your room/i], says: 'the typing page before anything is typed' }
  },
  'j2-05': {
    'message': { must: [/lamb.s gone/i, /Snow.s coming/i], says: 'the message from Nuala about her lost lamb' },
    'clock': { must: [/light all 20 prints/i, /The clock starts when you type/i], says: 'step 3 of The tracks, before the clock starts' },
    'loop': { must: [/Type these 3 lines/i, /range\(20\)/i], says: 'step 5 of The tracks: the first loop' },
    'field': { must: [/Count the walls round this field/i, /range\(\?\)/i], says: 'step 2 of The walls, with the map of the three fields' },
    'count': { must: [/Listen to BEEP count/i, /say\(i\)/i], says: 'step 2 of The growing square: BEEP counts the rounds' },
    'guess': { must: [/Read Dad.s flight/i, /What will it do/i], says: 'step 2 of The way home: a flight to read and three guesses' },
    'flight': { must: [/Pick a card/i, /Finish/i], says: 'Free flight with its five cards' },
    'bar': { must: [/Count the walls round this field/i, /Run/i], says: 'the bottom of the screen in The walls' }
  },
  'j2-06': {
    'message': { must: [/Aoife . Lumen festival/i, /main act/i], says: 'the three messages that start the story' },
    'numbers': { must: [/Tickets: 1,200 at/i, /Ivy Rain.s fee/i], says: 'the list of prices Aoife sends' },
    'sheet': { must: [/D3/i], says: 'the sheet with the first sum to write' },
    'copy': { must: [/Fill down/i], says: 'the sheet with the Fill down button' },
    'if': { must: [/Big night/i, /Quiet night/i], says: 'the worked example of an IF sum' },
    'call': { must: [/1 of 3/i, /The call/i], says: 'the first question of the phone call' },
    'pin': { must: [/Look at the Sum bar/i], says: 'the Shop page after the copy goes wrong' },
    'free': { must: [/lowest whole-pound ticket price/i], says: 'the first free time challenge' },
    'strip': { must: [/You are here/i], says: 'the strip of parts along the top' },
    'guess': { must: [/Guess first/i], says: 'a guess before a number is changed' }
  },
  'j2-07': {
    'hook': { must: [/Ticket sales shoot up/i, /The scale starts at/i], says: 'the first chart with its slider' },
    'screen': { must: [/CHART 1 OF 4/i, /Is this chart fair/i], says: 'the first chart to judge, nothing chosen' },
    'case': { must: [/CHART 4 OF 4/i, /T-shirt sales have exploded/i], says: 'the fourth chart to judge, nothing chosen' },
    'lie': { must: [/Car parking doubles/i, /times as tall/i], says: 'the scale trick before the slider is moved' },
    'hours': { must: [/Nobody wants our burgers/i, /Hours on the chart/i], says: 'the hours trick before any hour is hidden' },
    'honest': { must: [/Your chart appears here/i, /Send to four readers/i], says: 'the five tabs with nothing chosen' },
    'readers': { must: [/A stall holder/i, /Clear to me/i], says: 'the four readers' },
    'which': { must: [/TABLE 1 OF 4/i, /Which chart fits this best/i], says: 'the first table with no chart chosen' },
    'more': { must: [/Spot it fast/i, /Go to the end questions/i], says: 'the ten extra activities' }
  },
  'j2-08': {
    'hook': { must: [/order from Sarah/i, /The bake sale sheet/i], says: 'the first sheet with no extra order clicked' },
    'screen': { must: [/Click your first suspect/i, /Who has the six missing cupcakes/i], says: 'the four suspect cards, nothing chosen' },
    'faults': { must: [/Click the four typing errors/i, /The bake sale sheet/i], says: 'the three rows before any error is found' },
    'desk': { must: [/Compare the two cards/i, /Redund/i], says: 'the first order slip, nothing chosen' },
    'build': { must: [/Click a heading/i, /One typing error lost a/i], says: 'five headings and three empty tables' },
    'point': { must: [/Click the field that shows/i, /Pupils Pupil name Form/i], says: 'the small Pupils table, nothing clicked' },
    'bill': { must: [/Type your answer/i, /Pupils Pupil number/i], says: 'the three linked tables' },
    'old': { must: [/Change each cupcake price/i, /The old sheet/i], says: 'the old sheet before any price is changed' },
    'more': { must: [/Choose something to try/i, /A new case/i], says: 'the extra activities' }
  },
  'j2-09': {
    'hook': { must: [/Click every Sunday ticket/i, /Cormac/i], says: 'the first race, finding tickets by hand' },
    'screen': { must: [/Grab the megaphone/i, /A query asks a database a question/i], says: 'the card that says what today is about' },
    'mega': { must: [/Build the query for the order/i, /Order 1 of 5/i], says: 'the megaphone order and the query being built' },
    'lit': { must: [/Order 1 of 5/i, /Won/i], says: 'the tickets that the first query lit' },
    'lost': { must: [/Order 3 of 5/i, /Aoife needs/i], says: 'an order with one word lost' },
    'dry': { must: [/Change your ticket so it does not match/i, /Query 1 of 12/i], says: 'the cannon query and the ticket' },
    'gold': { must: [/Change your ticket so it does match/i, /Query 4 of 12/i], says: 'the gold prize query' },
    'tent': { must: [/Click a sign to let more people in/i, /Round 1/i], says: 'the two tents and the signs' },
    'lan': { must: [/Ask Ivy a query/i, /Cormac/i], says: 'the lantern game with tickets ruled out' },
    'ticket': { must: [/Build the query for the order/i], says: 'three tickets close up' },
    'more': { must: [/Click any game/i, /On the gate/i], says: 'the extra games' }
  },
  'j3-01': {
    'screen': { must: [/A padlock is normal/i], says: 'the top of a lesson screen during the five steps' },
    'step': { must: [/A padlock is normal/i], says: 'one of the five steps with its tick box' },
    'case': { must: [/1 OF 6/i, /Nothing wrong here/i], says: 'the first room case before anybody answers' },
    'zero': { must: [/1 OF 12/i], says: 'the first Portfolio Zero question before anybody answers' },
    'pairs': { must: [/Which one sounds more like you/i, /Show my compass/i], says: 'the three pairs before anybody picks' },
    'extras': { must: [/Extra jobs/i, /Finish the rest of the lesson/i], says: 'the list of extra jobs' }
  },
  'j3-02': {
    'screen': { must: [/1 . TITLE/i, /Print the theatre/i], says: 'the top of the lesson screen in the first build' },
    'film': { must: [/print, exactly/i, /Done watching/i], says: 'the film card before the film is played' },
    'build': { must: [/THE TARGET/i, /THE HARBOUR LIGHT/i], says: 'the first build before any line is moved' },
    'moved': { must: [/Every line is in your program/i, /Put this line back/i], says: 'the first line moved across with its gap still empty' },
    'nearly': { must: [/NOT YET/i, /A capital letter is different/i], says: 'a run that did not match because the capitals are missing' },
    'venue': { must: [/Tonight at THE HARBOUR LIGHT/i, /Thank you for coming/i], says: 'the third build before any line is moved' },
    'extras': { must: [/The encore sheet/i, /These jobs are extra/i], says: 'the list of extra jobs' }
  },
  'j3-03': {
    'screen': { must: [/Put the 4 lines in the order/i, /First make the list/i], says: 'Build 2 before any line is moved' },
    'order': { must: [/The lines/i, /Move every line into Your program/i], says: 'Build 2 with the four lines on the left' },
    'run': { must: [/Run this program/i, /Nothing has run yet/i], says: 'Build 1 before the program is run' },
    'gaps': { must: [/The lines/i, /the job that takes one out/i], says: 'Build 3 with six lines and three gaps' },
    'extras': { must: [/Leave the extra jobs/i], says: 'the three extra jobs and the way out' },
    'round': { must: [/Pick one, then lock it in/i, /Nothing is shown until you do/i], says: 'round 1 before anything is picked' },
    'film': { must: [/rack of boxes|Counting starts at 0/i, /Done watching/i], says: 'the first film and its four parts' },
    'film2': { must: [/Taking one out/i, /Done watching/i], says: 'the second film and its three parts' }
  },
  'j3-04': {
    'call': { must: [/ANSWER THE CALL/i, /Lightning flashes are bright/i], says: 'the start screen with the red button' },
    'pair': { must: [/Pause the story/i], says: 'Billy and Bobby hanging from the branch in the opening film' },
    'typing': { must: [/RUNG 1 OF 8/i, /Type these 4 lines to push the ladder up 1 rung/i, /You have typed 0 of the 32 lines/i], says: 'the first typing screen at the branch' },
    'gap': { must: [/THE RIVER/i, /cross\(.Bobby.\)/i, /Now fill the gap/i], says: 'the river, with the gap called who in the function' },
    'lane': { must: [/THE LANE/i, /Type dash\(\) 5 times/i, /0 of 5 dashes/i], says: 'the lane before any dash is typed' },
    'door': { must: [/THE DOOR/i, /Write the def line/i], says: 'the door before the function is written' },
    'loop': { must: [/THE DOOR/i, /Write a loop that calls rescue/i], says: 'the door when the function is finished and the loop is next' }
  },
  'j3-05': {
    'boat': { must: [/Marigold, is coming home in fog/i, /Show me around/i], says: 'the story page before the tour' },
    'eg-point': { must: [/Watch a fault being fixed/i, /2 Point/i, /lamp_onn/i], says: 'the worked example at the Point step' },
    'eg-fix': { must: [/Watch a fault being fixed/i, /3 Fix/i], says: 'the worked example at the Fix step' },
    'eg-name': { must: [/Watch a fault being fixed/i, /4 Name/i], says: 'the worked example at the Name step' },
    'reader': { must: [/You are the Reader. Press RUN/i], says: 'the first fault on the screen of the Reader before RUN' },
    'help': { must: [/Help/i], says: 'the help buttons of the Fixer at the Point step' },
    'silent': { must: [/A function only runs when it is called/i], says: 'the page before The horn' },
    'return': { must: [/return, a new word/i, /The radio got None/i], says: 'the page before The radio' },
    'night': { must: [/You are the Reader. Press RUN/i, /The whole night/i], says: 'the last program before RUN' },
    'extras': { must: [/Each program has one fault/i, /Cliff light/i], says: 'the list of extra programs' },
    'bay': { must: [/You are the Reader. Press RUN/i], says: 'the picture of the bay beside the code' }
  },
  'j3-06': {
    'message': { must: [/went home sick/i, /Stamp PRINT/i], says: 'the message from Dee that gives the job' },
    'table': { must: [/60 of 60/i, /phone_hours/i], says: 'the table of people on the tour' },
    'rule': { must: [/18 of 60/i, /Your job now/i], says: 'Dee showing the rule age < 20' },
    'stamped': { must: [/1 · The question You are here|The question/i, /Your job now/i], says: 'how Dee stamps one headline' },
    'stamps': { must: [/The question/i, /Your job now/i], says: 'the PRINT and SPIKE buttons' },
    'desk': { must: [/write a rule, then press Enter/i, /60 of 60/i], says: 'the desk with an empty rule box' },
    'help': { must: [/cafe_visits|phone_hours/i], says: 'the help open over the desk' },
    'hints': { must: [/write a rule, then press Enter/i], says: 'the first hint open' },
    'and': { must: [/3 of 60/i, /watch Dee use AND/i], says: 'Dee showing AND' },
    'between': { must: [/watch Dee use BETWEEN/i], says: 'Dee showing BETWEEN' },
    'or': { must: [/watch Dee use OR/i], says: 'Dee showing OR' },
    'not': { must: [/watch Dee use NOT/i], says: 'Dee showing NOT' },
    'clock': { must: [/three minutes/i, /Start the clock/i], says: 'the screen before the clock starts' },
    'late': { must: [/choose an extra job/i], says: 'the late shift menu' }
  },
  'j3-07': {
    'noidea': { must: [/No idea/i, /Go to the warm-up/i], says: 'the first drawing, before the computer has been taught anything' },
    'pick': { must: [/Choose a second thing to teach it/i, /Start teaching it/i], says: 'one thing chosen and the second still to choose' },
    'teach': { must: [/Draw a sun in the white box. This is sun 3 of 3/i, /It thinks/i], says: 'the third sun being drawn' },
    'help': { must: [/Press and hold in the white box/i, /Do this 3 times/i], says: 'the help open over the drawing screen' },
    'test': { must: [/Read its answer/i, /84 % sure/i], says: 'the answer to one test drawing' },
    'learned': { must: [/Your computer got 4 of 4 right/i, /on top of each other/i], says: 'what the computer has learned after Part 1' },
    'who': { must: [/Choose who draws next/i, /The person beside me will draw/i], says: 'the choice of who draws in Part 2' },
    'swap': { must: [/Swap seats. The person beside you draws a sun/i], says: 'the drawing screen after the seats are swapped' },
    'cat': { must: [/Draw a cat. It has never seen one/i], says: 'the empty white box waiting for a cat' },
    'line': { must: [/Choose when a person checks its answers/i, /less sure than/i], says: 'the sixteen drawings and the five numbers' },
    'card': { must: [/Name it. Then choose its weak spot/i], says: 'the fact card before it is filled in' },
    'more': { must: [/Choose any activity/i, /A third thing/i], says: 'the ten extra activities' }
  },
  'j3-08': {
    'hook': { must: [/Ship it/i, /Done. Tested and working/i], says: 'the first job from the Intern, before the code is used' },
    'screen': { must: [/Click Run the tests/i, /total.2, 5./i], says: 'the first code and its three test cards, not run yet' },
    'card': { must: [/Click the line of code that is wrong/i], says: 'one test card after it was run and failed' },
    'inbox': { must: [/Click a ticket to open it/i, /Not opened yet/i], says: 'four tickets, none opened' },
    'ticket': { must: [/TICKET 1 OF 4/i, /Click Run the tests/i], says: 'the first ticket before its tests are run' },
    'own': { must: [/Type a number and its double/i], says: 'the two empty boxes for a test of your own' },
    'list': { must: [/Choose a list and the right answer/i], says: 'a list of songs being chosen for a test' },
    'day': { must: [/Time now: 9:00/i, /TICKET 1 OF 3/i], says: 'the first ticket of the day before anything is run' },
    'menu': { must: [/Choose something to try/i], says: 'the ten extra activities' }
  }
};
for (const l of Object.keys(OPENING_PINS)) for (const n of Object.keys(OPENING_PINS[l])) (CHROME_PINS[l] = CHROME_PINS[l] || {})['open-' + n] = OPENING_PINS[l][n];

/* Pictures used under someone else's licence. The credit rides on the pupil's
   own card, so it must ride on the board too — and it is checked rather than
   remembered, because "keep the credit" is exactly the kind of instruction that
   survives one round and quietly dies in the next (DFM 150's law: anything a
   grep can find, a harness should be watching). */
const CREDIT_REQUIRED = {
  'j1-02': { 'reset-button': /SimonWaldherr/ },
  'j1-04': { moth: /public domain/i }
};

const fails = [];
const notes = [];
const fail = m => fails.push(m);

/* ───────────────────────────── helpers ──────────────────────────────────── */
const norm = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

function chunkStrings(chunk) {
  const out = [];
  (function walk(v) {
    if (typeof v === 'string') out.push(norm(v));
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.keys(v).forEach(k => walk(v[k]));
  })(chunk);
  return out;
}
/* The job line and the green Stuck? Show me bar (config job, showMe, soloJob,
   soloShowMe) draw in #job-wrap, outside the .chunk-host .card these shots photograph.
   config felt is the list the TEACHER's Evaluations page reads (DFM 420); no pupil screen draws it.
   config again is the button for a lesson page that did not open; no deck shot shows it (PR 295).
   None of them changes a shot, so they are left out of the fingerprint. */
function photoPart(c) {
  const x = JSON.parse(JSON.stringify(c));
  if (x.config) for (const k of ["job", "showMe", "soloJob", "soloShowMe", "felt", "again"]) delete x.config[k];
  return x;
}
function chunkHash(chunk) {
  return crypto.createHash('md5').update(JSON.stringify(photoPart(chunk))).digest('hex').slice(0, 12);
}
function shotsOn(deck) {
  const names = [];
  for (const sec of deck.sections || []) {
    for (const sl of sec.slides || []) {
      if (sl.shot) names.push(sl.shot);
      for (const n of sl.shots || []) names.push(n);
      if (sl.kind === 'scene') names.push(...scene.pictures(sl));
    }
  }
  return Array.from(new Set(names));
}

/* ───────────────── the check, one shot at a time ────────────────────────── */
/* Written as a pure function of (row, lesson, name) so the planted control can
   run the SAME code the real shots run — a control that exercises a copy of the
   logic proves nothing about the logic that ships. */
function checkShot(name, row, lesson, lessonJson, opts) {
  const errs = [];
  const png = path.join(IMG, lesson, 'shot-' + name + '.png');
  const pins = (CHROME_PINS[lesson] || {})[name];

  if (!row) return ['no manifest row — this picture cannot say where it was taken'];

  /* ══════════ THE TWO PICTURES THAT ARE NOT SCREENSHOTS ══════════════════
     Three of the twenty-five deck pictures never stood on a screen at all, and
     judging them by the screenshot rules would have meant either failing them
     for having no card text or — far worse — waving them through unchecked
     because they are "not really shots". Each gets the check that its own kind
     of claim deserves.

     A `content-asset` claims: these are the lesson's OWN pictures, under the
     lesson's OWN captions. So the sources must still be referenced by the chunk
     it names, must exist on disk, and where the picture carries somebody's
     copyright the credit must still be in the caption. A credited photograph
     composed without its credit is not a formatting slip.

     A `film-frame` claims: this is a frame of THAT film. So the film must exist
     and its md5 must match the one recorded — which is the freshness ratchet a
     film-sourced still needs, because a re-recorded film changes what its own
     stills show and nothing else would ever notice. */
  if (row.kind === 'content-asset') {
    const chunk0 = (lessonJson.chunks || []).find(c => c.id === row.chunkId);
    if (!chunk0) return ['names chunk "' + row.chunkId + '", which is not a chunk of ' + lesson];
    const own = chunkStrings(chunk0);
    for (const src of row.sources || []) {
      if (!own.some(s => s === src)) {
        errs.push('is composed from "' + src + '", which ' + row.chunkId +
          ' does not reference — the board would be showing a picture the lesson does not use');
      }
      if (!opts || !opts.skipFile) {
        const f = path.join(ROOT, 'platform', src);
        if (!fs.existsSync(f)) errs.push('its source picture is missing (' + src + ')');
      }
    }
    if (!(row.sources || []).length) errs.push('records no source pictures, so nothing proves what it is made of');
    const cap = norm(row.captions || '');
    if (!cap) errs.push('records no captions — the board must carry the lesson’s own words');
    else if (!own.some(s => cap.indexOf(s) !== -1 || s.indexOf(cap) !== -1)) {
      errs.push('carries captions that are not ' + row.chunkId + "'s own words: \"" + cap.slice(0, 60) + '…"');
    }
    if (CREDIT_REQUIRED[lesson] && CREDIT_REQUIRED[lesson][name] &&
        !CREDIT_REQUIRED[lesson][name].test(cap)) {
      errs.push('has lost its credit line — this photograph is used under licence and the ' +
        'credit must be visible on the slide, as it is on the pupil’s own card');
    }
    if (!opts || !opts.skipFile) {
      if (!fs.existsSync(png)) errs.push('the composed picture itself is missing (' + path.relative(ROOT, png) + ')');
    }
    if (!opts || !opts.skipFresh) {
      const now = chunkHash(chunk0);
      if (!row.chunkHash) errs.push('records no chunk fingerprint, so its freshness cannot be judged');
      else if (row.chunkHash !== now) {
        errs.push('was composed when ' + row.chunkId + ' looked different (fingerprint ' +
          row.chunkHash + ', now ' + now + ') — its pictures or captions may have moved');
      }
    }
    return errs;
  }

  if (row.kind === 'film-frame') {
    if (!row.src) return ['names no film, so nothing proves which film it came from'];
    const mp4 = path.join(ROOT, 'platform', row.src);
    if (!opts || !opts.skipFile) {
      if (!fs.existsSync(mp4)) {
        errs.push('names film "' + row.src + '", which is not on disk');
      } else {
        const now = crypto.createHash('md5').update(fs.readFileSync(mp4)).digest('hex').slice(0, 12);
        if (!row.filmHash) errs.push('records no film fingerprint, so a re-recorded film would silently keep this still');
        else if (row.filmHash !== now) {
          errs.push('was taken from an older cut of ' + row.src + ' (fingerprint ' +
            row.filmHash + ', now ' + now + ') — the film has been re-recorded, so re-take it');
        }
      }
      if (!fs.existsSync(png)) errs.push('the still itself is missing (' + path.relative(ROOT, png) + ')');
    }
    if (typeof row.tSeconds !== 'number') {
      errs.push('records no timestamp, so nobody can go back and look at the moment it claims');
    }
    return errs;
  }

  /* a `drawn` row claims: this picture is ours, made to show an idea that no screen shows. So it must say what it is,
     and the file that draws it must still be here to draw it again. */
  if (row.kind === 'drawn') {
    if (norm(row.says).length < 15) errs.push('is a drawing that does not say what it shows');
    if (!norm(row.cardText)) errs.push('is a drawing that records none of the words on it');
    const by = path.join(__dirname, 'opening-shots', lesson + '-draw.js');
    if (!fs.existsSync(by) || fs.readFileSync(by, 'utf8').indexOf("'" + name + "'") < 0) errs.push('is a drawing, and no file here draws it');
    if ((!opts || !opts.skipFile) && !fs.existsSync(png)) errs.push('the drawing itself is missing (' + path.relative(ROOT, png) + ')');
    return errs;
  }

  const chunk = (lessonJson.chunks || []).find(c => c.id === row.chunkId);
  if (!chunk) {
    errs.push('names chunk "' + row.chunkId + '", which is not a chunk of ' + lesson);
    return errs;               /* nothing else can be judged without the chunk */
  }

  if (!row.textSnippet || norm(row.textSnippet).length < 10) {
    errs.push('records no words from the card it photographed');
  }

  const own = chunkStrings(chunk);
  const anchor = norm(row.contentAnchor || '');
  if (anchor) {
    const held = own.some(s => s === anchor || s.includes(anchor) || anchor.includes(s));
    if (!held) {
      errs.push('quotes "' + anchor.slice(0, 60) + '…" as ' + row.chunkId +
        "'s own words, and that sentence is nowhere in " + row.chunkId);
    }
  } else if (pins) {
    /* the WHOLE card, not just its longest line — the pairing pop's longest
       sentence is about keeping real names out of the message box, and the
       words that prove which screen it is ("You've been paired!") sit above it */
    const said = norm(row.cardText || row.textSnippet);
    const missed = pins.must.filter(re => !re.test(said));
    if (missed.length) {
      errs.push('is pinned to be ' + pins.says + ', and the card said "' +
        said.slice(0, 70) + '…" — missing ' + missed.join(', '));
    }
  } else {
    errs.push('has no line of ' + row.chunkId + "'s own words on it, and no pinned " +
      'expectation for a screen the engine draws — so nothing proves what it shows');
  }

  if (!opts || !opts.skipFile) {
    if (!fs.existsSync(png)) errs.push('the picture itself is missing (' + path.relative(ROOT, png) + ')');
  }

  if (!opts || !opts.skipFresh) {
    const now = chunkHash(chunk);
    if (!row.chunkHash) errs.push('records no chunk fingerprint, so its freshness cannot be judged');
    else if (row.chunkHash !== now) {
      errs.push('was taken when ' + row.chunkId + ' looked different (fingerprint ' +
        row.chunkHash + ', now ' + now + ') — re-capture it, or the slide shows a screen ' +
        'the pupils will not meet');
    }
  }
  return errs;
}

/* ───────────────────────────── the run ──────────────────────────────────── */
let checked = 0;
for (const year of fs.readdirSync(CONTENT)) {
  const dir = path.join(CONTENT, year, 'decks');
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.deck.json')) continue;
    const deck = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const lesson = deck.lesson;
    const lessonPath = path.join(CONTENT, year, 'lessons', lesson + '.json');
    if (!fs.existsSync(lessonPath)) { fail(lesson + ': no packed lesson to check its deck against'); continue; }
    const lessonJson = JSON.parse(fs.readFileSync(lessonPath, 'utf8'));

    const manPath = path.join(IMG, lesson, 'shots-manifest.json');
    const man = fs.existsSync(manPath)
      ? JSON.parse(fs.readFileSync(manPath, 'utf8')) : { shots: {} };

    for (const name of shotsOn(deck)) {
      checked++;
      const errs = checkShot(name, (man.shots || {})[name], lesson, lessonJson);
      errs.forEach(e => fail(lesson + ' › shot "' + name + '" ' + e));
    }
    notes.push(lesson + ': ' + shotsOn(deck).length + ' deck shots checked against ' +
      (lessonJson.chunks || []).length + ' chunks');
  }
}

/* ═════════════════ THE PLANTED CONTROL (DFM 196: controls first) ═══════════
   A row that says it photographed the Licence Exam while quoting the Vault's
   words is EXACTLY the failure this gate exists for — the one that shipped. It
   is fed through the same checkShot the real rows go through, and if it ever
   passes, this gate is broken and says so instead of staying quiet. */
(function control() {
  const lessonPath = path.join(CONTENT, 'j1', 'lessons', 'j1-01.json');
  if (!fs.existsSync(lessonPath)) { fail('CONTROL could not run — j1-01 is not packed'); return; }
  const lessonJson = JSON.parse(fs.readFileSync(lessonPath, 'utf8'));
  const vault = (lessonJson.chunks || []).find(c => c.id === 'b3-vault');
  const vaultLine = chunkStrings(vault).filter(s => s.length > 40)[0];

  const planted = {
    name: 'exam-question',
    chunkId: 'b4-exam',                      /* the label it claims */
    selector: '.chunk-host .q-card',
    textSnippet: vaultLine,                  /* the screen it actually shows */
    contentAnchor: vaultLine,
    contentVersion: 'control',
    chunkHash: chunkHash((lessonJson.chunks || []).find(c => c.id === 'b4-exam'))
  };
  const errs = checkShot('exam-question', planted, 'j1-01', lessonJson,
    { skipFile: true, skipFresh: true });
  if (!errs.length) {
    fail('THE PLANTED CONTROL PASSED. A shot of the Vault labelled as the Licence ' +
      'Exam was accepted, which means this gate would not have caught the fault it ' +
      'was built for. Fix the gate before trusting any row above.');
  } else {
    notes.push('control: a Vault shot mislabelled "exam-question" was REJECTED — ' +
      errs[0].slice(0, 80) + '…');
  }

  /* the second half of the control: a stale row must fail too */
  const stale = Object.assign({}, planted, {
    textSnippet: 'Which of these is a piece of HARDWARE?',
    contentAnchor: 'Which of these is a piece of hardware?',
    chunkHash: '000000000000'
  });
  const staleErrs = checkShot('exam-question', stale, 'j1-01', lessonJson, { skipFile: true });
  if (!staleErrs.some(e => /looked different/.test(e))) {
    fail('THE FRESHNESS CONTROL PASSED. A shot taken of an older version of the ' +
      'exam chunk was accepted, so stale imagery can still reach a slide.');
  } else {
    notes.push('control: a shot of an older version of b4-exam was REJECTED as stale');
  }
  /* the third half: leaving out the help lines must not hide a change to the card */
  {
    const c0 = (lessonJson.chunks || []).find(c => c.config) || (lessonJson.chunks || [])[0];
    const helped = JSON.parse(JSON.stringify(c0)); helped.config = Object.assign({}, helped.config, { job: "control job line", showMe: ["control step"], felt: ["control teacher line"], again: "control try again line" });
    const reworded = JSON.parse(JSON.stringify(c0)); reworded.title = String(reworded.title || "") + " (control)";
    if (chunkHash(helped) !== chunkHash(c0)) fail("THE HELP-LINE CONTROL FAILED. Adding a job line or the teacher's felt list changed the fingerprint, though neither is in the photo.");
    else if (chunkHash(reworded) === chunkHash(c0)) fail("THE CARD-CHANGE CONTROL PASSED. A reworded card kept its old fingerprint, so a stale shot would be accepted.");
    else notes.push("control: help lines and the teacher's felt list leave the fingerprint alone; a reworded card changes it");
  }
})();

/* ═══ THE CONTROLS FOR THE TWO NEW ROW KINDS (DFM 196: controls, then trust) ══
   A new kind of check is worth nothing until it has been watched to FAIL. Both
   of these reproduce a fault that could really happen: a composed still quietly
   losing the credit of a photograph used under licence, and a still surviving
   the re-recording of the very film it was cut from. Each runs through the SAME
   checkShot the real rows run through — a control that exercises a copy of the
   logic proves nothing about the logic that ships. */
(function newKindControls() {
  const lessonPath = path.join(CONTENT, 'j1', 'lessons', 'j1-02.json');
  if (!fs.existsSync(lessonPath)) { notes.push('(new-kind controls skipped — j1-02 is not packed yet)'); return; }
  const lessonJson = JSON.parse(fs.readFileSync(lessonPath, 'utf8'));
  const packup = (lessonJson.chunks || []).find(c => c.id === 'packup');
  if (!packup) { fail('CONTROL could not run — j1-02 has no packup chunk'); return; }
  const step = ((packup.config || {}).steps || [])[1] || {};

  /* (1) THE CREDIT CONTROL. The same row, twice: once with the real caption,
     once with the credit quietly dropped. The first must pass and the second
     must fail, or "keep the credit visible" is a hope rather than a rule. */
  const honest = {
    name: 'reset-button', kind: 'content-asset', chunkId: 'packup',
    sources: [step.img], captions: step.imgCap,
    contentVersion: 'control', chunkHash: chunkHash(packup)
  };
  const okErrs = checkShot('reset-button', honest, 'j1-02', lessonJson, { skipFile: true });
  if (okErrs.length) {
    fail('THE CREDIT CONTROL FAILED IN THE WRONG DIRECTION. A correctly composed, ' +
      'properly credited still was REJECTED (' + okErrs[0].slice(0, 90) + '…) — an ' +
      'over-tight gate is its own defect (DFM 146a), so fix this before trusting a pass.');
  } else {
    notes.push('control: a correctly credited content-asset row PASSES (the over-tightening guard)');
  }
  const stripped = Object.assign({}, honest, {
    captions: String(step.imgCap || '').replace(/Photo:.*$/i, '').trim()
  });
  const credErrs = checkShot('reset-button', stripped, 'j1-02', lessonJson, { skipFile: true });
  if (!credErrs.some(e => /credit/i.test(e))) {
    fail('THE CREDIT CONTROL PASSED. A composed still with the photographer’s credit ' +
      'stripped out was accepted, so this gate would not notice a licensed photograph ' +
      'being projected uncredited.');
  } else {
    notes.push('control: the same still with its CC BY credit dropped was REJECTED');
  }

  /* (2) THE RE-RECORDED FILM CONTROL. A still cut from a film that has since
     been re-shot shows a moment that no longer exists — and nothing else on the
     platform would ever look. */
  const filmRow = {
    name: 'flash-film', kind: 'film-frame', src: 'assets/video/l2/l2-tutorial.mp4',
    tSeconds: 238, filmHash: '000000000000', contentVersion: 'control'
  };
  const filmErrs = checkShot('flash-film', filmRow, 'j1-02', lessonJson, {});
  if (!filmErrs.some(e => /older cut|not on disk/.test(e))) {
    fail('THE FILM-FRESHNESS CONTROL PASSED. A still whose film has been re-recorded ' +
      'underneath it was accepted, so a slide could go on showing a moment the film ' +
      'no longer contains.');
  } else {
    notes.push('control: a still cut from an older version of l2-tutorial.mp4 was REJECTED');
  }
})();

/* the drawing and the opening picture: a drawing nothing here draws, and one game's picture under another's name, must fail */
(function openingControls() {
  const f = path.join(CONTENT, 'j1', 'lessons', 'j1-08.json');
  if (!fs.existsSync(f)) { fail('OPENING CONTROLS could not run: j1-08 is not packed'); return; }
  const lj = JSON.parse(fs.readFileSync(f, 'utf8')), skip = { skipFile: true, skipFresh: true };
  const drawn = { kind: 'drawn', says: 'a small picture beside its numbers', cardText: '0 1 2' };
  const shot = { kind: 'app', chunkId: 'hour', textSnippet: 'Set both sliders. Then click Send it.', cardText: 'Set both sliders. Then click Send it.' };
  const say = (good, what) => good ? notes.push('control: ' + what) : fail('CONTROL FAILED: ' + what);
  say(!checkShot('open-flower', drawn, 'j1-08', lj, skip).length, 'a drawing that its own file draws PASSES');
  say(checkShot('open-nobody', drawn, 'j1-08', lj, skip).length > 0, 'a drawing that no file draws is REJECTED');
  say(!checkShot('open-job', shot, 'j1-08', lj, skip).length, 'an opening picture of its own screen PASSES');
  say(checkShot('open-paint', shot, 'j1-08', lj, skip).length > 0, "an opening picture of another game's screen is REJECTED");
  say(shotsOn({ sections: [{ slides: [{ kind: 'scene', show: [{ labels: 'open-job' }] }] }] })[0] === 'open-job', 'pictures on opening slides are found');
})();

/* ───────────────────────────── the verdict ──────────────────────────────── */
notes.forEach(n => console.log('  ' + n));
if (fails.length) {
  console.error('');
  console.error('qa-deck-shots: FAILED — ' + fails.length + ' problem(s)');
  fails.forEach(f => console.error('  ✗ ' + f));
  console.error('');
  console.error('A deck screenshot is a promise to a class that this is what their');
  console.error('screen will look like. Re-capture with:');
  console.error('  node ks3-dt/tools/slides-deck/capture-deck-shots.js               (Lesson 1)');
  console.error('  node ks3-dt/tools/slides-deck/capture-teacher-layer.js --all      (Lessons 2–5)');
  console.error('Both need the preview served: node ks3-dt/tools/dev-static.js 8121');
  process.exit(1);
}
console.log('qa-deck-shots: PASSED — ' + checked +
  ' deck shots, each proved against the chunk it names, controls rejected');
