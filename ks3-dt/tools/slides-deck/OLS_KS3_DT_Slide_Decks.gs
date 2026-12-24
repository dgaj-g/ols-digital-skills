/**
 * OLS KS3 DT — TEACHER SLIDE DECKS
 * GENERATED FILE. Do not edit by hand: run
 *   node ks3-dt/tools/slides-deck/build-deck-gs.js
 * after editing content-src/<year>/decks/*.deck.json, and paste the result.
 *
 * Every word on every slide comes from packed content, so the language gate
 * reads it (DFM 219d) and a platform-wide wording sweep reaches it (DFM 147).
 *
 * TO RUN, ONE FUNCTION AT A TIME, from the toolbar dropdown:
 *   runDeckRound         THE WHOLE ROUND, ONE BUTTON: rebuilds every deck
 *                        that exists, then exports every proof set. Resumable
 *                        — if it says PAUSED, press Run again. It is the first
 *                        function in the file, so a fresh page selects it.
 *   createLesson2Deck    creates that deck ONCE, shares it read-only, and
 *   createLesson3Deck    LOGS ITS FILE ID. Read that id back: it is written into
 *   createLesson4Deck    the deck data and into the brief's two resource links
 *   createLesson5Deck    BEFORE the content is packed, so no teacher ever meets
 *   createJ2Lesson1Deck  a link that leads nowhere. Refuses to run twice.
 *   createJ3Lesson1Deck
 *   rebuildLesson1Deck   rebuilds a deck IN PLACE, keeping its file id so the
 *   rebuildLesson2Deck   two links in that lesson's teacher brief and the
 *   …3, …4, …5           department's shared copy keep working. Refuses to run
 *   rebuildJ2Lesson1Deck on a lesson whose deck has not been created yet.
 *   rebuildJ3Lesson1Deck
 *   exportDeckProofs     renders every slide of that deck to a picture in Drive
 *                        ("KS3 DT Deck Proofs"), so the built pixels are read
 *                        before anyone is told the deck is ready (DFM 225b).
 *                        Run it straight after the rebuild, every time.
 *   exportLesson2Proofs  the same, per lesson; exportAllDeckProofs does the set.
 *   …3, …4, …5
 *   exportJ2Lesson1Proofs / exportJ3Lesson1Proofs
 *
 * EVERY FUNCTION NAME CARRIES ITS YEAR FROM THE J2/J3 ROUND ON (K26, 17 Aug
 * 2026). "Lesson 1" is now three different lessons, so a dropdown entry reading
 * only rebuildLesson1Deck would be a coin toss in front of him. J1's five keep
 * their existing names exactly — they are in his run log and in the handover
 * file — and every new year is named for its year.
 *
 * Built 2026-12-24 from contentVersion 2026-12-24a.
 */

var PAGES_IMG = "https://dgaj-g.github.io/ols-digital-skills/ks3-dt/platform/assets/img/";
var DECKS = {
 "j1-01": {
  "id": "j1-01.deck",
  "lesson": "j1-01",
  "deckName": "KS3 DT · J1 Lesson 1 — Mission Control (Teacher Deck)",
  "driveFileId": "1-AEh8_78ht_AV9Ybu6HhrxH7cCGAxyyHDbG3WHk8XBE",
  "theme": {
   "id": "mission-control",
   "name": "Mission Control",
   "ground": "#0A1430",
   "panel": "#101E46",
   "accent": "#35E0FF",
   "accent2": "#E4B824",
   "text": "#FFFFFF",
   "dim": "#A9C4E8",
   "display": "Space Grotesk",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "chunk": "briefing",
    "label": "The opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 1 · Mission Control",
      "sub": "Your first Digital Technology lesson — J1 · Lesson 1 of 17",
      "notes": "WHERE THE CLASS IS: sitting down, logged in to the computer, nothing else open.\n\nSAY: welcome them in properly. Names, smiles, no screens yet — the lesson starts with you, not the computers.\n\nWHEN TO MOVE: as soon as the room is settled."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Log in with your own account — and learn how to keep it safe.",
       "Learn the rules of the DT rooms.",
       "Find your way around the lesson website, and earn your first badges.",
       "Show what you already know — nothing today is a test.",
       "Choose the codename that will be yours all year."
      ],
      "notes": "WHERE THE CLASS IS: still eyes front.\n\nSAY: read the five lines out. Tell them the fourth one matters — nothing today is a test, and nobody can fail anything.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What today is",
      "bullets": [
       "Your very first Digital Technology lesson at Our Lady's.",
       "Today gets you set up for the whole year: log in, find your way around, and know where your work is saved.",
       "You will earn your first badges as you go — and finish with a codename of your own."
      ],
      "notes": "SAY: set the tone — calm and unhurried, everyone gets there.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The rules of this room",
      "size": 15,
      "bullets": [
       "Food and drink stay packed away — one spill can end a computer.",
       "Line up quietly outside until your teacher arrives.",
       "Something broken, stuck or strange on screen? Tell your teacher straight away — you are never in trouble for reporting.",
       "Sit properly, and give your eyes regular breaks from the screen.",
       "Your login is YOURS: never share it, and sign out every time.",
       "Before you leave: chair in, area tidy, signed out."
      ],
      "notes": "SAY: deliver these as OUR rules, not the website's. The website revisits them later in the hour — you are giving the answers first, on purpose.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the lessons work",
      "size": 15,
      "shot": "warmup",
      "bullets": [
       "Everything lives on one screen called Mission Control — seventeen lessons on one board, all year.",
       "The main parts of each lesson are named sections called badges. Finish one, earn its badge.",
       "Badges bring points called XP. XP unlocks new colours for the website later in the year — it is private to you and your teacher, and nobody is ranked.",
       "Click an answer and you find out straight away whether you were right — and why. Read the reason every time.",
       "The green Stuck? Show me button is on every screen — and your teacher is always the last step."
      ],
      "notes": "SAY: point at the picture on the right — this is what every marked answer looks like: the verdict, the reason, then Next. Tell them to read the reason every single time, because that is where the learning is.\n\nIf the connection to the website slows down, a clicked answer says Checking… for a few seconds instead of answering straight away — worth one calm sentence if it happens.\n\nWHEN TO MOVE: straight on."
     }
    ]
   },
   {
    "id": "getting-in",
    "chunk": "briefing",
    "label": "Getting in together",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "One screen to get past — watch first",
      "bullets": [
       "The first time you open our class website, Google checks you are happy to let it in.",
       "You will see the next four screens ONCE — and never again.",
       "Watch the board first. Then we all do it together."
      ],
      "notes": "SAY: talk through the four pictures before anyone touches a mouse. Then walk the room while they do it.\n\nWHEN TO MOVE: straight on to the four steps."
     },
     {
      "kind": "step",
      "bg": "section",
      "heading": "Step 1 · It says Unverified — that is expected",
      "img": "c1",
      "text": "This website was built specially for our school, and Google says this about anything a school builds for itself.\n\nPress REVIEW PERMISSIONS.",
      "notes": "SAY: the word Unverified frightens people. Normalise it before anyone meets it alone."
     },
     {
      "kind": "step",
      "bg": "section",
      "heading": "Step 2 · What Google will share",
      "img": "c2",
      "text": "Just your name and your school email — so the website knows who you are.\n\nPress Continue.",
      "notes": "The navy bars in the picture are where each pupil's own name and school email appear."
     },
     {
      "kind": "step",
      "bg": "section",
      "heading": "Step 3 · Tick Select all",
      "img": "c3",
      "text": "These ticks let the website do its lesson jobs with your school account — like checking the folders you build in your own Drive later.\n\nTick the Select all box — all three ticks appear together.",
      "notes": "Ticking the three boxes one at a time works too. If anyone asks what the ticks mean: they let the lesson website work with the pupil's school Google account — for example the side quest checks the folders they build in their own Drive."
     },
     {
      "kind": "step",
      "bg": "section",
      "heading": "Step 4 · Scroll down, press Continue",
      "img": "c4",
      "text": "That is it — you will never see these screens again.",
      "notes": "Anyone stuck here has usually missed the scroll: the Continue button hides below the fold."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Ready? Go.",
      "bullets": [
       "Open Google Classroom — the class link is waiting there.",
       "Bookmark it: press the star, save to the Bookmarks bar.",
       "Read the Welcome together, then work to the END OF BADGE 2 — and stop there.",
       "Your screen tells you everything else. If you are stuck, press the green Stuck? Show me button, then put your hand up."
      ],
      "notes": "WHERE THE CLASS IS: about to touch their screens for the first time.\n\nSAY: the Welcome screen is worth reading ALOUD together — it types itself out, so wait for the last line, then read it while they follow on their own screens.\n\nThen they work alone: warm-up, Badge 1, Badge 2. Say the stop rule now — \"when you finish Badge 2, stop and look up.\"\n\nWalk the room. Quietly hand a credential slip to anyone whose login will not work.\n\nWHEN TO MOVE: when the first pupils finish Badge 2, stop the whole room for the Vault."
     }
    ]
   },
   {
    "id": "vault",
    "chunk": "b3-vault",
    "label": "STOP · The Vault",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — eyes front · The Vault",
      "shots": [
       "vault-door",
       "vault-waiting",
       "vault-matched"
      ],
      "bullets": [
       "You are about to be PAIRED with someone in this class — the website chooses, and it will tell you who.",
       "You share one Vault between two screens and take turns at the controls.",
       "Agree in the chat BEFORE a file moves — and say why: \"it goes there because…\"",
       "If the Vault throws a file back, you were wrong — talk it out and go again."
      ],
      "notes": "WHERE THE CLASS IS: they have just finished Badge 2. Screens ignored, eyes front.\n\nSAY: \"You are about to be paired with someone in this class — the website chooses, and they are probably not beside you. You share one Vault between two screens and take turns. Agree in the chat BEFORE a file moves. If the Vault throws a file back, you were wrong — talk it out and go again.\"\n\nPoint at each picture in turn: the door they will read, the waiting card while a partner is found, and the pop-up that names their partner. Naming these now is what stops thirty hands going up.\n\nTHEN send them in. On your own screen open the Live tab — the pairing panel shows who is waiting and who is paired; press Solo run beside anyone left stranded.\n\nExpect the room to get noisy. That is the activity working.\n\nWHEN TO MOVE: when most Vaults are sealed, stop the room again."
     }
    ]
   },
   {
    "id": "realvault",
    "chunk": "realvault",
    "label": "The Real Vault",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "The Real Vault",
      "shots": [
       "realvault"
      ],
      "bullets": [
       "The Vault you just filed was pretend — the real one is called Google Drive.",
       "Yours follows YOUR login: any computer in school, and at home tonight.",
       "Find the + New button — a side quest after this lesson builds your folders there."
      ],
      "notes": "WHERE THE CLASS IS: Vaults sealed, still facing front.\n\nDO: show YOUR own Drive on the board — drive.google.com, and the + New button.\n\nSAY: \"The Vault you just filed was pretend — this is the real one. Yours follows YOUR login: any computer in the school, and at home tonight.\"\n\nThen let them find theirs and tick the steps.\n\nWHEN TO MOVE: two or three minutes, no more."
     }
    ]
   },
   {
    "id": "exam",
    "chunk": "b4-exam",
    "label": "STOP · The Licence Exam",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "3",
      "heading": "STOP — The Licence Exam",
      "shots": [
       "exam-question",
       "exam-saved"
      ],
      "bullets": [
       "You will answer sixteen quick questions on your own, in silence.",
       "It is NOT a test: you cannot fail it, and nobody marks it.",
       "It is a photograph of what you know TODAY — in June you will see how far you have come.",
       "The screen says \"Answer saved\" and nothing else. That is it working."
      ],
      "notes": "WHERE THE CLASS IS: back from the Real Vault, facing front.\n\nSAY, before they touch it: \"Quiet and on your own now. It is not a test: you cannot fail it, and I am not marking it. It is a photograph of what you know today — in June we will look at it again and you will see how far you have come. The screen says Answer saved and nothing else. That is it working.\"\n\nPoint at the second picture as you say the last line — it is the one that worries them.\n\nThe room now goes quiet. If someone says it is not marking, one calm reminder to the class settles it.\n\nNothing for you to mark afterwards: scores land in the Live tab's Baseline column.\n\nWHEN TO MOVE: when the room has finished."
     }
    ]
   },
   {
    "id": "codename",
    "chunk": "b5-codename",
    "label": "STOP · Codename & finishing",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "4",
      "heading": "STOP — Your Codename",
      "shots": [
       "codename"
      ],
      "bullets": [
       "Shuffle as often as you like until you find a name you love.",
       "Once you press and hold to sign, the name is yours for the WHOLE YEAR.",
       "Then sign the five promises — read them properly, they are real.",
       "Give the last message thirty seconds of quiet — it is about you."
      ],
      "notes": "WHERE THE CLASS IS: exam finished, facing front.\n\nSAY: let it be fun, but give two warnings first. \"Shuffle as often as you like — but once you hold that button down and sign, the name is yours for the whole year.\" And the signing is press-and-hold, so nobody signs by accident.\n\nGive the closing message thirty seconds of quiet — it tells them that finding this hard at first is normal, and that they belong here. It is the best thirty seconds of the hour.\n\nWHEN TO MOVE: when the room has signed."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The last two screens",
      "shot": "selfeval",
      "bullets": [
       "One final question — this one IS marked, so think.",
       "Then \"How did it go?\" — three honest ratings and a private comment.",
       "The comment box comes to your teacher and nobody else.",
       "Everyone finishes both screens before leaving."
      ],
      "notes": "SAY: \"Last question — this one is marked, so think. Then tell me honestly how today felt. The comment box comes to me and nobody else.\"\n\nNobody leaves without finishing How did it go? It is how you hear from the pupils who never put a hand up.\n\nWHEN TO MOVE: when both screens are done."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "selfeval",
    "label": "Before you leave",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Sign out properly — if you stay signed in, the next person at this machine IS you.",
       "Chairs in, area tidy.",
       "In the next lesson, you will make a real computer react — you will press its buttons and make its lights do what you say."
      ],
      "notes": "SAY: hold the room to the two rules the lesson just taught — sign out, tidy up. \"If you stay signed in, the next person at this machine IS you as far as the school is concerned.\"\n\nThen tell them what is coming: next lesson they make a real computer react to a button press."
     }
    ]
   }
  ]
 },
 "j1-02": {
  "id": "j1-02.deck",
  "lesson": "j1-02",
  "deckName": "KS3 DT · J1 Lesson 2 — Make It Move (Teacher Deck)",
  "driveFileId": "1tLRxl53kjFaOw2kXOwxaTx4rPmPFzN5MYr4tOpOLh6A",
  "theme": {
   "id": "amber-circuit",
   "name": "Amber Circuit",
   "ground": "#161006",
   "panel": "#241906",
   "accent": "#FFC24B",
   "accent2": "#FF5A36",
   "text": "#FFFFFF",
   "dim": "#E8D9B8",
   "display": "Chakra Petch",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "chunk": "hook",
    "label": "The opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 2 · Make It Move",
      "sub": "A real computer in your hands, and you make it react — J1 · Lesson 2 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in, opening the class link from Google Classroom. The lesson opens on the Do-Now — five quick questions from Lesson 1 that mark themselves. The micro:bits and cables are already out, flat on the desks.\n\nSAY: welcome them in. One rule before anything else: the micro:bit and its cable stay flat on the desk — nobody plugs anything in until the film shows how.\n\nWHEN TO MOVE: when the Do-Now hands over to today's briefing screen (it types itself out), stop the room — eyes front."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Learn what an INPUT and an OUTPUT are — and spot them in machines all around you.",
       "Build a real program on a real micro:bit — a computer small enough to hold — and make it react when you press it.",
       "Test your program with your own hands — and when it does not do what you wanted, work out why yourself."
      ],
      "notes": "WHERE THE CLASS IS: eyes front, briefing screen waiting on their monitors.\n\nSAY: read the three lines out. Tell them the third one is the real skill — today they learn what programmers do when a thing does NOT work.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What today is",
      "bullets": [
       "Today you get a micro:bit in your hands: a real computer the size of a biscuit, with two buttons and a grid of 25 tiny lights.",
       "You and the person beside you share ONE micro:bit — but you BOTH build every program, each on your own computer.",
       "By the end of the hour it will react to your press and your shake — because you told it how."
      ],
      "notes": "SAY: hold a micro:bit up while you talk — the thing itself is the hook. The sharing rule matters: both of them build on their own screens; the device is shared only for the real test.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Three words that run the hour",
      "size": 15,
      "shot": "inputs-trio",
      "bullets": [
       "INPUT — something happens: you press a button, or you take a step.",
       "OUTPUT — something reacts: the doors open, the green man lights up, the count goes up.",
       "EVENT — the rule connecting them: when THIS happens, do THAT.",
       "Every machine that reacts to you works on that one idea — and these three photos are today's proof."
      ],
      "notes": "SAY: point at each photo as you name it — the lift button is pure input; the crossing is a press (input) becoming a green man (output); the tracker senses every step. Then say the event sentence slowly: when THIS happens, do THAT. The lesson repeats these three words on their screens — you are giving the answers first, on purpose.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour works",
      "size": 15,
      "bullets": [
       "First you watch a short film — and you BUILD ALONG with it on your own screen, in a website called MakeCode.",
       "Then comes the Signal Relay Ladder: four small challenges, called rungs, that you climb in order.",
       "Nobody marks the ladder. The micro:bit itself is the judge — either it does what the card says, or it doesn't.",
       "Stuck on a rung? The Debug Hint button nudges you towards the fix without giving it away — it costs 2 XP.",
       "Two badges are waiting today: Signal Relay for the ladder, and Vault Keeper for saving your program safely into your Google Drive."
      ],
      "notes": "SAY: the judge line is the tone of the hour — honest testing, not guessing. The Debug Hint is allowed and priced, not cheating.\n\nWHEN TO MOVE: straight on to the film slide."
     }
    ]
   },
   {
    "id": "film",
    "chunk": "howto",
    "label": "The film, build along",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The film — build along",
      "size": 15,
      "shot": "film",
      "bullets": [
       "Back to your screens: read the briefing on screen, then press Start the lesson.",
       "Watch the film on your OWN computer and BUILD ALONG on your own screen — both of you, at the same time.",
       "The film names the project make-it-move — type the name exactly. You use this one project all lesson.",
       "When the film reaches the real micro:bit, pick ONE of your two computers for that part — one micro:bit between you.",
       "When the film finishes, stop and look up."
      ],
      "notes": "[film-led — or demonstrate live if you are confident]\n\nWHERE THE CLASS IS: about to press Start the lesson; the film screen is next.\n\nSAY: read the five lines, then send them in. The film is silent and captioned; the chapter buttons under it let anyone re-watch a part — nobody needs to keep up.\n\nLIVE OPTION, only if you are confident: build the same program on the board in step with the film's chapters, pupils building along with you — they still type the project name make-it-move themselves, because the ladder's set-up card refers back to it. The exact path the film takes: makecode.microbit.org → New Project → name it make-it-move → Create → close the \"Welcome! Take a tour\" box → Input drawer → drag \"on button A pressed\" onto the workspace → Basic drawer → drag \"show icon\" INSIDE it → press A on the simulator: the heart lights → purple Download button → the .hex lands in Downloads → plug the micro:bit in by USB → drag the file onto the MICROBIT drive → the yellow light flashes while it copies → press the real button A.\n\nIF THE FILM WON'T LOAD: demonstrate live from that same path — the lesson's own fallback line tells pupils your demonstration covers everything.\n\nWHAT THEY WILL SEE: the film screen with four chapter buttons (the picture on this slide).\n\nWHEN TO MOVE: when the film ends and the ladder screen appears on most monitors, stop the whole room for the Human Circuit."
     }
    ]
   },
   {
    "id": "humancircuit",
    "chunk": "ladder",
    "label": "STOP · The Human Circuit",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — The Human Circuit",
      "size": 15,
      "bullets": [
       "Stand up — you and the person beside you are about to BE the machine.",
       "One of you is the SENSOR — the part that NOTICES something happen. The other is the ACTUATOR — the part that REACTS.",
       "The sensor mimes pressing a button, and the instant the actuator sees it, the actuator throws both arms up.",
       "Then the sensor mimes a shake, and the actuator waves both hands. Then you swap jobs and run both signals again.",
       "Finish by saying it together: the press is the INPUT, the reaction is the OUTPUT, the rule — when THIS happens, do THAT — is an EVENT."
      ],
      "notes": "WHERE THE CLASS IS: the film is done; the ladder's first rung — this mime — is on their screens.\n\nSAY: run it as a whole-room moment, from the front, with the slide up. It feels silly for ninety seconds and then the vocabulary sticks all year. Their screens carry the same script — after the mime they tick the confirm on the rung card.\n\nWHAT THEY WILL SEE: the rung 1 card with the same steps and a confirm line to tick.\n\nWHEN TO MOVE: when the room has said the sentence, sit them down and keep eyes front for the next two slides."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The ladder: rungs 2, 3 and 4",
      "size": 15,
      "shot": "rung2",
      "bullets": [
       "Every rung lives in the SAME project — make-it-move. You never start a new one.",
       "Each rung card gives you a challenge and a real test: build it, try it on the simulator (the little micro:bit picture in the corner of MakeCode), then prove it on the real micro:bit.",
       "Rung done? Press It worked! and the next rung appears. After rung 4, a stretch challenge appears for anyone who wants more.",
       "Stuck? The Debug Hint nudges you towards the fix without giving it away, and it costs 2 XP. The film is one click away on every rung card."
      ],
      "notes": "SAY: point at the picture — a rung card: the challenge at the top, the real test underneath, the Debug Hint button below. The rule of the room while they build is SHOW ME: a rung is done when the micro:bit does it in front of your eyes.\n\nWHEN TO MOVE: straight on — one more slide before they build."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Flashing — getting your program onto the micro:bit",
      "size": 15,
      "shot": "flash-film",
      "bullets": [
       "Press Download in MakeCode — a file ending in .hex lands in the Downloads folder. That file IS your program.",
       "Drag it onto the MICROBIT drive. Copying it across like this is called FLASHING.",
       "The yellow light on the back flashes while it copies. When it stops flashing, test it with your hands.",
       "If a box asks to replace the old file, say yes: each Download replaces the last one, and that is what you want."
      ],
      "notes": "WHERE THE CLASS IS: still eyes front, one slide from building.\n\nSAY: this is the one move that goes wrong most — the picture is the film's own frame of it. Downloading is not flashing: the file must be dragged across, and the yellow light is how you know it worked. Remind them: take turns at the micro:bit, swap every rung.\n\nWHAT THEY WILL SEE: rung 2's card, asking for a happy face on button B.\n\nWHEN TO MOVE: send them to the ladder. Circulate with one question — \"show me\". Nudge any pair done before minute 40 onto the stretch. When most pairs have rung 4 proven, stop the room for Bank Your Build."
     }
    ]
   },
   {
    "id": "bank",
    "chunk": "bank",
    "label": "STOP · Bank Your Build",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — Bank Your Build",
      "size": 15,
      "shots": [
       "bank"
      ],
      "bullets": [
       "A build that lives on one computer is a build you can lose.",
       "Yours goes into your Google Drive — the real Vault you met in Lesson 1.",
       "Press Download, open drive.google.com, click into School, then DT Work, and drag your .hex file in.",
       "The website then checks your Drive FOR REAL — the badge appears only when the file is really there.",
       "Watch the board first, then bank yours."
      ],
      "notes": "WHERE THE CLASS IS: rungs proven, eyes front.\n\nDO: bank YOUR build on the projector, start to finish — Download in MakeCode, new tab, drive.google.com, into School → DT Work, drag the .hex in, then press the inspection button on the lesson screen. Thirty seconds, and it is the save-your-work habit for the rest of the year.\n\nSAY: \"The file in my Downloads folder IS my program. Watch where it lands — School, then DT Work. Yours goes to the same place in YOUR Drive.\"\n\nWHAT THEY WILL SEE: the three steps on their screen, a short film of the same moves if they want it, and the check button underneath.\n\nWHEN TO MOVE: when most pairs have the badge, send them on — the finish line runs to the end of the lesson without you."
     }
    ]
   },
   {
    "id": "finish",
    "chunk": "exit",
    "label": "STOP · The finish line",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "3",
      "heading": "STOP — The finish line",
      "size": 15,
      "shots": [
       "selfeval"
      ],
      "bullets": [
       "Two questions — and unlike everything else today, these ARE marked, so read each one twice before you answer.",
       "Then Build the Program: put four real blocks into the order the sentence describes.",
       "Then two last jobs so the micro:bits are ready for the next class — your screen shows both, with pictures.",
       "Finish with How did it go? — three honest ratings and a private comment. Everyone finishes it before leaving."
      ],
      "notes": "WHERE THE CLASS IS: banked, eyes front for one minute.\n\nSAY: read the four lines. The marked questions are about today — both of them reward a pupil who tests carefully rather than guessing. The comment box comes to you and nobody else.\n\nWHAT THEY WILL SEE: the two questions, the block puzzle, the hand-back jobs, then the final screen (the picture).\n\nWHEN TO MOVE: send them in — the next slide stays up while they work."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Hand it back ready",
      "size": 15,
      "shot": "reset-button",
      "bullets": [
       "Clear your program off: the card gives you an empty program — flash it across exactly the way you have all lesson. Then press A and B: nothing happens, and that is right.",
       "Switch it off: hold the small black button on the BACK for about 5 seconds, until the little red light fades. With the cable still plugged in it may then blink slowly — that is normal. Unplug the cable, and hand both back.",
       "Nothing you made today is lost — your program is saved in MakeCode and banked in your Drive."
      ],
      "notes": "WHERE THE CLASS IS: working through the finish line at their own pace; this slide stays projected as the reference.\n\nSAY (as they reach it, not as a speech): the picture shows exactly where the reset button hides — on the BACK, between the USB socket and the battery socket.\n\nA calm check as devices come back: press A, press B — silence means cleared.\n\nWHEN TO MOVE: when the trays are filling and most pupils are on How did it go?, put the last slide up."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "selfeval",
    "label": "Before you leave",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Micro:bits and cables back in the tray — coiled, not knotted.",
       "Sign out properly — if you stay signed in, the next person at this machine IS you.",
       "Banked your build? Then it is already waiting for you at home — drive.google.com.",
       "Next lesson you make a micro:bit COUNT: you build a scoreboard, and the whole class competes on the scoreboards you built."
      ],
      "notes": "SAY: hold the room to the kit rule and the sign-out rule — both are the lesson's own teaching today. Then the hook for next time: Lesson 3 builds a scoreboard on this same little computer, and it ends in a whole-class reaction race.\n\n(The last line is Lesson 3's truth: its ladder builds a scoreboard program and its hour ends in the Reaction Rally, a whole-class team game.)"
     }
    ]
   }
  ]
 },
 "j1-03": {
  "id": "j1-03.deck",
  "lesson": "j1-03",
  "deckName": "KS3 DT · J1 Lesson 3 — Scoreboard Engineer (Teacher Deck)",
  "driveFileId": "1tx88EznqaFebj87_xx51HZvLMEuNo9HaZxcxeKaHyFM",
  "theme": {
   "id": "arcade-glow",
   "name": "Arcade Glow",
   "ground": "#120720",
   "panel": "#1E0C33",
   "accent": "#FF4FA3",
   "accent2": "#48FF9E",
   "text": "#FFFFFF",
   "dim": "#D9C8F2",
   "display": "Orbitron",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "chunk": "hook",
    "label": "The opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 3 · Scoreboard Engineer",
      "sub": "Build the invisible scorekeeper — J1 · Lesson 3 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in, opening the class link. The lesson opens on the Do-Now — five questions from Lessons 1 and 2 that mark themselves. Micro:bits and cables are out, flat on the desks, angled away from bright windows (LED digits wash out in direct daylight).\n\nSAY: welcome them in. The kit rule stands from last lesson: nothing is plugged in yet.\n\nWHEN TO MOVE: when the Do-Now hands over to the briefing screen, stop the room — eyes front."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "size": 15,
      "bullets": [
       "Make a VARIABLE — a named box where the computer keeps something it needs to remember.",
       "Use your variable to build a real, working score counter.",
       "Test your scoring code over several rounds — because a scoreboard that is right once can still be wrong.",
       "Use a FOREVER LOOP to keep your score on screen — and say how a loop is different from an event."
      ],
      "notes": "WHERE THE CLASS IS: eyes front, briefing waiting on their monitors.\n\nSAY: read the four lines. Land the third one hardest — today is as much about TESTING as building.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The invisible box behind every score",
      "size": 15,
      "shot": "scores-trio",
      "bullets": [
       "A VARIABLE is a named box in the computer's memory. The NAME never changes. The VALUE inside can change any time.",
       "The arcade's HIGH SCORES table, a GAA scoreboard, the step count on a wrist — behind every one is a box like that, called score, or steps.",
       "Today you make one with your own hands: a box called score, on your micro:bit."
      ],
      "notes": "SAY: point at each photo as you name it. Then say the box sentence twice, slowly — name stays, value changes. The film's opening animation shows exactly this box in 3D; you are giving them the idea first, on purpose.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Two shapes of code",
      "shot": "variable-box",
      "bullets": [
       "Last lesson was all EVENTS — code that sits and WAITS: when THIS happens, do THAT.",
       "Today you add the LOOP — code that never stops. The forever block starts by itself and goes round and round.",
       "Your scoreboard uses BOTH at once: buttons change the number, the loop keeps showing it."
      ],
      "notes": "SAY: the picture is from the film — the named box the animation builds. Keep the split simple: buttons CHANGE, the loop SHOWS. Pupils meet the same sentence again on the last screen of the hour.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour works",
      "size": 15,
      "bullets": [
       "The Scoreboard Ladder has three rungs, each one an upgrade — and each rung starts with its OWN short film.",
       "Watch the rung's film, build that step yourself, then PROVE it on the micro:bit. The micro:bit is the judge.",
       "The question of the hour: is your scoreboard counting, or is it lying? How would you KNOW? Your tests answer that.",
       "Then you register your scoreboard, and the hour ends in the REACTION RALLY — a whole-class speed test, scored on the scoreboards you built, in secret teams.",
       "There are three badges today: Scorekeeper, Rig Registered and Rally Contender. Stuck? The Debug Hint costs 2 XP."
      ],
      "notes": "SAY: plant the counting-or-lying question with weight — it is the hour's spine, and Rung 3's multi-round test answers it. Tease the Rally without the rules (they come at the Rally stop): teams are already mixed and sealed, and nobody learns who is with who until the very end.\n\nWHEN TO MOVE: straight on to the ladder slide."
     }
    ]
   },
   {
    "id": "ladder",
    "chunk": "ladder",
    "label": "The ladder, at their own pace",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The Scoreboard Ladder — build it",
      "size": 15,
      "shot": "rung1",
      "bullets": [
       "Back to your screens: read the briefing, press Start the lesson, and the ladder begins.",
       "Set up first: make a NEW project called scoreboard. Do NOT open last lesson's project — today starts from empty.",
       "On each rung, press play on its short film, build exactly what it showed, then run the proof steps on the card.",
       "Rung 2 makes you BREAK your program on purpose — the dark display is part of the lesson, not a mistake.",
       "Finish all three rungs and the stretch appears: teach your micro:bit to remember the best score ever."
      ],
      "notes": "[film-led] — the rung films are the teaching and are never replaced by a live demonstration; each card serves ONLY its own section, so nobody can stray into a later step.\n\nWHERE THE CLASS IS: about to press Start the lesson.\n\nSAY: read the five lines, then send them in. While they climb, circulate on ONE question — \"show me the multi-round test\". A pupil who says \"mine is broken, it only says 1\" has just met the difference between set and change: send her to Rung 2's film, not to the answer. A DARK display means the show block came out of the forever loop — ask \"where does the showing happen?\".\n\nWHAT THEY WILL SEE: rung cards like the picture — the rung's own film on top, the steps, the proof, the Debug Hint.\n\nWHEN TO MOVE: nothing to deliver until the Rally — the next screen (Register Your Rig) runs itself. When most pairs have registered, stop the room."
     }
    ]
   },
   {
    "id": "rig",
    "chunk": "rig",
    "label": "Register Your Rig",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Register Your Rig — before the Rally",
      "shot": "rig",
      "bullets": [
       "Your scoreboard is built — now it gets checked in, like a rally car before the race.",
       "It is the same routine as last lesson: press Download, open drive.google.com, click into School, then DT Work, and drag scoreboard.hex in.",
       "Press Check my Drive — the website really looks. When it is registered, you are ready to compete."
      ],
      "notes": "WHERE THE CLASS IS: this slide is delivered in the SAME front moment as the ladder slide — it is what comes after the climbing, so they hear it once now and meet it again on screen.\n\nSAY: one sentence is enough — \"when the ladder is climbed, register your rig; it is last lesson's Drive routine with a racing name.\"\n\nWHEN TO MOVE: send them to the ladder. The room runs itself until the Rally."
     }
    ]
   },
   {
    "id": "rally",
    "chunk": "rally",
    "label": "STOP · The Reaction Rally",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — The Reaction Rally",
      "size": 15,
      "shots": [
       "rally"
      ],
      "bullets": [
       "The speed test your scoreboard was built for: press button A as fast as you can, for five seconds.",
       "You play in your pair, but every pupil plays for HERSELF: two goes each, your scores under your own name.",
       "You are secretly on a team: the website has mixed the class into four hidden teams, and nobody learns who is with who until the reveal.",
       "One of you plays while the other REFEREES. Then you swap. The referee keeps it fair."
      ],
      "notes": "WHERE THE CLASS IS: rigs registered, eyes front. THE PROJECTOR IS STILL ON THIS DECK — the switch to the live lobby comes after the next slide.\n\nSAY: read the four lines with relish — this is the payoff of the hour. The fairness line matters: every score goes in under the player's own name, and the referee's eyes are the anti-cheat.\n\nWHEN TO MOVE: straight on to the rules slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The rules of the Rally",
      "size": 15,
      "bullets": [
       "Before every go: the player presses B for a fresh 0 — the referee checks the display really shows 0.",
       "The REFEREE presses Start the 5 seconds on the PLAYER'S screen. 3, 2, 1, GO.",
       "When the timer stops — hands off. Presses after the stop do not count, and the referee is watching.",
       "Enter EXACTLY the number the micro:bit shows (a two-digit score scrolls past over and over — watch it come round).",
       "Two goes each, swap jobs, then everyone presses Send in my scores on her OWN screen. Then eyes on the big screen."
      ],
      "notes": "WHERE THE CLASS IS: eyes front, about to play.\n\nSAY: walk the five rules once, slowly. Then send them in.\n\nDO, in this order: (1) switch the projector to the teacher tools — Live tab, Rally view: the sealed-teams lobby with its live scores-received counter goes on the big screen. If teams were never assigned, press Auto-assign hidden teams NOW, before any countdown — never after scores land. (2) Walk the room while they play; the referees do the policing, so you are watching for pairs who have not started, not for cheats. (3) When everyone is in — or a straggler has had a fair ninety seconds — stop the room; a pupil who never sends can call her total out to you. Never hold the payoff for a straggler. (4) Say it aloud BEFORE you press it: \"Somebody in this room just carried their team to victory, and nobody knows who is with who.\" THEN press REVEAL THE TEAMS — the bars race on the projector and every pupil's screen flips to her team at the same moment.\n\nWHAT THEY WILL SEE: the Rally console (the picture on the stop slide): the timer, two goes, the referee's tick, Send in my scores — and the send button says on it what wakes it.\n\nWHEN TO MOVE: after the reveal, bring the deck back up — the finish line."
     }
    ]
   },
   {
    "id": "finish",
    "chunk": "exit",
    "label": "STOP · The finish line",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — The finish line",
      "shots": [
       "selfeval"
      ],
      "bullets": [
       "Three questions — and these ARE marked. Think like a scoreboard engineer.",
       "Then Build the Scoreboard: put four real blocks into TWO separate stacks — the loop's job and the button's job.",
       "Then How did it go? — four honest ratings and a private comment. Everyone finishes it before leaving."
      ],
      "notes": "WHERE THE CLASS IS: buzzing from the reveal. Settle them with the marked-questions line.\n\nSAY: read the three bullets. The two-stack puzzle is the whole lesson in one screen — the loop shows, the button changes.\n\nWHAT THEY WILL SEE: the three questions, the two labelled boxes, then the final screen (the picture).\n\nWHEN TO MOVE: as the room finishes, the last slide goes up."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "selfeval",
    "label": "Before you leave",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Switch your micro:bit off the way Lesson 2 taught you: hold the black button on the back for about 5 seconds, until the red light fades. Then hand it and the cable back.",
       "Sign out properly — if you stay signed in, the next person at this machine IS you.",
       "Next lesson you become a bug detective: a games company has shipped a broken game, and four complaints are waiting for you."
      ],
      "notes": "SAY: both lines are rules — kit back, signed out — so say them as rules and keep this short. Then the tease: Lesson 4 is a Scratch detective story — a games company called OLS GAMES has shipped a broken game called Shark Attack, and they will read real code to find four real bugs."
     }
    ]
   }
  ]
 },
 "j1-04": {
  "id": "j1-04.deck",
  "lesson": "j1-04",
  "deckName": "KS3 DT · J1 Lesson 4 — The Broken Game (Teacher Deck)",
  "driveFileId": "1jCu9Rfvgs-rJXg8Aj7QMjfO1R-AbrTZqhR611MO2NwA",
  "theme": {
   "id": "case-file",
   "name": "The Case File",
   "ground": "#101418",
   "panel": "#1A2028",
   "accent": "#F5DFA8",
   "accent2": "#FF4D4D",
   "text": "#FFFFFF",
   "dim": "#C7CFD9",
   "display": "Special Elite",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "chunk": "hook",
    "label": "The opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 4 · The Broken Game",
      "sub": "One broken game, four faults to find, and you are the detectives — J1 · Lesson 4 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in. Two tabs today: the class link in one, and scratch.mit.edu in the other — both left alone until told. The Do-Now marks itself as they settle. No micro:bits today: the kit is a broken game.\n\nSAY: welcome them in, and set the two-tab rule now — it saves twenty \"where's my game?\" moments later.\n\nWHEN TO MOVE: when the Do-Now hands over to the briefing screen, stop the room — eyes front."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "READ code somebody else wrote — and work out what it is SUPPOSED to do.",
       "Find a bug — a mistake in a program — by testing, predicting and checking, never by guessing.",
       "Explain, in your own words, what was wrong and how you fixed it."
      ],
      "notes": "WHERE THE CLASS IS: eyes front, the briefing waiting on their monitors.\n\nSAY: read the three lines. Tell them the first is the rare one — most people can only read code they wrote themselves, and today they go further than that.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The first bug was an actual moth",
      "size": 15,
      "shot": "moth",
      "bullets": [
       "In 1947, one of the very first computers in the world stopped working, and the engineers searched the machine for the fault…",
       "…and found a real moth stuck inside it! They taped the moth into their logbook and wrote: \"First actual case of bug being found.\"",
       "Ever since, a BUG has meant a mistake in a program. Every game you have ever played had hundreds of them while it was being made."
      ],
      "notes": "WHERE THE CLASS IS: eyes front.\n\nSAY: tell the story rather than reading it — it is true, and the photograph on the slide is the actual logbook page. Pupils meet the same story again on their screens; you are the storyteller, the screen is the record.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "You are the new QA team",
      "size": 15,
      "bullets": [
       "The people who find bugs before the players do are called QA — short for Quality Assurance. It is a real job.",
       "Last night a games company called OLS GAMES released Shark Attack — and this morning the reviews are terrible.",
       "Four bugs got past the old testing team. Each player complaint is called a TICKET — and all four are waiting for you.",
       "Fix all four, and the players get their game back."
      ],
      "notes": "SAY: give it drama — the old testers missed four bugs, the reviews are in, and this class is the rescue team. Then send them back to their screens: read the briefing, then press Open the Case Board — and STOP there, eyes front, before touching any pin.\n\nWHAT THEY WILL SEE: the briefing with the moth photograph, then the Case Board.\n\nWHEN TO MOVE: when most screens show the Case Board, straight into the next section."
     }
    ]
   },
   {
    "id": "board",
    "chunk": "board",
    "label": "STOP · The Case Board",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — The Case Board",
      "size": 15,
      "shots": [
       "board"
      ],
      "bullets": [
       "This board is your home screen for the whole hour: the film, Evidence Intake, four cases, and the release desk.",
       "Every case closes the same way, and the order matters — the next slide is that order."
      ],
      "notes": "WHERE THE CLASS IS: Case Board on every screen, eyes front. THE NEXT FOUR SLIDES ARE ONE FRONT BLOCK — deliver S5 to S8, then send them to work.\n\nSAY: read the rhythm slowly — it is the lesson. The honesty line lands best said plainly: nobody is watching inside Scratch, which is exactly why a tester's word has to be worth something.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "heading": "How every case closes",
      "bullets": [
       "SEE the bug happen — play the game and watch it go wrong.",
       "READ the code that is supposed to be doing that job.",
       "FIX one thing, and only one thing.",
       "LOG it in one sentence with two halves: what was wrong, and what you changed — just like the engineers wrote in 1947.",
       "RE-PLAY, and watch the bug NOT happen. The website cannot see inside Scratch, so YOU are the tester: only tick what you truly watched happen."
      ],
      "notes": "WHERE THE CLASS IS: Case Board on every screen, eyes front. THE NEXT FOUR SLIDES ARE ONE FRONT BLOCK — deliver S5 to S8, then send them to work.\n\nSAY: read the rhythm slowly — it is the lesson. The honesty line lands best said plainly: nobody is watching inside Scratch, which is exactly why a tester's word has to be worth something.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Stuck? Help that is free — and help that costs",
      "size": 15,
      "bullets": [
       "Help step 1 — re-read the ticket. It is free, and it cracks more cases than anything else.",
       "Help step 2 — ask another agency: a pair who have already CLOSED that case. One question, detective to detective, and it is free.",
       "Help step 3 — HQ, the company's head office, gives you a clue naming WHERE the bug lives. Your stamp then turns SILVER instead of GOLD.",
       "A silver case still counts. Solve the next one without the clue for gold."
      ],
      "notes": "SAY: the price list matters — pupils protect gold stamps fiercely once they know silver exists. Your line for the hour when asked \"is this right?\": \"show me the re-play.\"\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Evidence Intake — get the broken game open",
      "size": 15,
      "shot": "intake",
      "bullets": [
       "Click Download the broken game. The file shark-attack-broken-edition.sb3 drops into your Downloads.",
       "Open the Scratch editor in your second tab — scratch.mit.edu. No login needed, ever.",
       "In Scratch, open the File menu and choose 'Load from your computer'. Pick the .sb3 from your Downloads, then press OK to replace.",
       "Keep BOTH tabs open all hour: case board here, game there."
      ],
      "notes": "SAY: walk the four steps on the slide, then let pairs do it. The card on their screens repeats every step, and its last step tours the crime scene — sprites, scripts, and the word CLONE.\n\nWHAT THEY WILL SEE: the Evidence Intake card (the picture), then a confirm line once the game is open.\n\nWHEN TO MOVE: when most pairs have the game open in Scratch — the shark, the fish, the score stuck on 0 — go straight to the training case."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Case 01 — we crack this one together",
      "size": 15,
      "shot": "case1",
      "bullets": [
       "The training case: FinnTastic_11 says the shark will not swim RIGHT. Left, up and down all work — right does nothing.",
       "Watch the board while your teacher closes it in front of you — the whole rhythm, log included.",
       "Then it is your turn: the same case, on your own screen, walks you through the same fix.",
       "After Case 01 closes, the other three cases open — take them in ANY order."
      ],
      "notes": "WHERE THE CLASS IS: game open in Scratch, eyes front for the live crack.\n\nDO, on the board or via Veyon, click by click: run the game, press RIGHT, watch nothing happen — the bug seen. Open the Shark's scripts and put the five stacks side by side (the minus button, bottom-right of the code area, shrinks them to fit). Compare: every WORKING arrow script starts with a hat block; the right-arrow stack has none. Say the sentence: \"a stack with no hat block never runs at all.\" Fix it the way their card teaches: Events (yellow) → find 'when space key pressed' → drag it onto the hatless stack until the white shadow line snaps it on → click the word 'space' → choose 'right arrow'. Re-play: a FULL lap, all four arrows. Then TYPE THE LOG on the projector, out loud: \"The right-arrow script had no hat block, so it never ran. I added when right-arrow pressed.\" Both halves — what was wrong, what I changed.\n\nSAY, as you finish: \"That is one case, closed. Three tickets left — and I am not solving those.\"\n\nWHEN TO MOVE: straight on to the last slide of this block."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Cases 2, 3, 4 — then the release desk",
      "size": 15,
      "shot": "release",
      "bullets": [
       "Work as a two-person detective agency: the PLAYER runs the game and reads the ticket aloud; the ENGINEER moves the blocks. SWAP JOBS at every new case.",
       "The film pinned to your Case Board — Reading Someone Else's Code — is your handbook. Chapter 3, Test like a detective, helps most while a case is open.",
       "When all four cases are closed, the release desk opens. Play the WHOLE game for one full minute and watch all four fixes hold at once.",
       "Then ship it: the fixed game goes into your Drive, and the players get their game back."
      ],
      "notes": "SAY: read the four lines, name the swap rule twice, then send them to work.\n\nWHILE THEY WORK: circulate on one question — \"show me the re-play.\" Deflect \"is this right?\" to the help ladder. Call the swap by name at each new case: the pair that never swaps has one pupil learning and one watching. One word to have ready: a CLONE is a temporary copy Scratch makes while the game runs — it is why two cases live in two different Fish scripts. Treat a bug that resurfaces at the release desk's full-minute run as the best teaching moment of the hour, not a failure.\n\nWHAT THEY WILL SEE: case files like Case 01's, each with its ticket, symptom, clue ladder and log box; then the release desk (the picture) with its four watch items and the fish-count box that proves they really played.\n\nWHEN TO MOVE: no stop until the finish line. When most pairs have shipped — or the hour demands it — stop the room."
     }
    ]
   },
   {
    "id": "finish",
    "chunk": "exit",
    "label": "STOP · The finish line",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — The finish line",
      "shots": [
       "selfeval"
      ],
      "bullets": [
       "Two questions — and these ARE marked. Think like a detective, not a guesser.",
       "Then Rebuild the Opening: put five real blocks into the order the sentence describes. Two of the blocks are new to you, and each one says on it what it does.",
       "Then How did it go? — three honest ratings and a private comment. Everyone finishes it before leaving."
      ],
      "notes": "WHERE THE CLASS IS: shipped (or parked), eyes front for one minute.\n\nSAY: read the three lines. The marked questions are the hour's two instincts — no hat, no run; and one lucky re-play proves nothing.\n\nWHAT THEY WILL SEE: the two questions, the five-block puzzle, then the final screen (the picture).\n\nWHEN TO MOVE: send them in; the last slide goes up as they finish."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "selfeval",
    "label": "Before you leave",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Sign out properly — if you stay signed in, the next person at this machine IS you.",
       "Chairs in, area tidy — no kit to hand back today.",
       "The Jellyfish Job stays open all week — put real danger into the shark game, then show your teacher.",
       "Next lesson OLS GAMES hires you to BUILD your own game — and the if-touching block is its superpower."
      ],
      "notes": "SAY: the Jellyfish line is an invitation, said like one. Then the tease: next lesson they stop fixing other people's games and build their own — and the if/else block from tonight’s stretch is the heart of it — name it aloud as you say so."
     }
    ]
   }
  ]
 },
 "j1-05": {
  "id": "j1-05.deck",
  "lesson": "j1-05",
  "deckName": "KS3 DT · J1 Lesson 5 — Game Studio (Teacher Deck)",
  "driveFileId": "1l9agcHZemr9HpwZRXufvIqY9a-SHWsHjQS1s8GYq3hg",
  "theme": {
   "id": "premiere-night",
   "name": "Premiere Night",
   "ground": "#1C0910",
   "panel": "#2A1018",
   "accent": "#FF6E8C",
   "accent2": "#FFE9B8",
   "text": "#FFFFFF",
   "dim": "#E8C9D2",
   "display": "Bebas Neue",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "chunk": "hook",
    "label": "The opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 5 · Game Studio",
      "sub": "You build your own game — and you test it like a real studio does — J1 · Lesson 5 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in. Two tabs again: the class link and scratch.mit.edu, both left alone until told. The Do-Now marks itself as they settle.\n\nSAY: welcome them in with the headline — last lesson they fixed somebody else's game; today they ship their own.\n\nWHEN TO MOVE: when the Do-Now hands over to the briefing screen, stop the room — eyes front."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Use IF/ELSE so your game reacts differently to different situations.",
       "Make a game YOURS — your look, your rules — while still doing everything the job asks for.",
       "Test your own game against a real checklist before anyone else plays it."
      ],
      "notes": "WHERE THE CLASS IS: eyes front, briefing waiting on their monitors.\n\nSAY: read the three lines. The third is the studio secret — testing your own work harder than your players will.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The block of the day: if/else",
      "size": 15,
      "shot": "ifelse-film",
      "bullets": [
       "Today you give your game a DECISION to make.",
       "It asks ONE question — like a snack machine checking whether it has been given enough money.",
       "Then it runs exactly ONE of two sets of blocks: one if the answer is yes, a different one if the answer is no.",
       "Computing calls this SELECTION — and it is the difference between a slideshow and a game."
      ],
      "notes": "SAY: say the question-and-two-outcomes sentence slowly, twice — it is the whole concept. The picture is the film's own frame of the real block: the IF part is the top gap, the ELSE part is the gap underneath. The film will build it in front of them in a few minutes.\n\nThe example is deliberately a snack machine and not anybody's game: the film teaches on a demo nobody is building, so no contract is handed its own answer.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Your studio opens today",
      "size": 15,
      "bullets": [
       "OLS GAMES is hiring new studios — and one of them is yours.",
       "Three CONTRACTS are on the desk: a catching game, a maze escape, a quiz show. You sign exactly ONE.",
       "Every contract asks for the same things: your game must CHOOSE, COUNT and END — and it must WORK. Everything else is yours.",
       "And tonight is PRESS NIGHT: the class plays the game you ship, and your studio gets its first signed reviews."
      ],
      "notes": "SAY: sell the hour — designer AND tester, both jobs hers. Land the fairness line: same brief, same checks, same XP, whichever contract she signs. Then the forecast: sign, watch the short masterclass, build for about twenty-five minutes, then the doors open.\n\nWHEN TO MOVE: straight on — three more slides in this front block, then they run on their own for half the hour."
     }
    ]
   },
   {
    "id": "sign",
    "chunk": "sign",
    "label": "The contracts",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Sign your contract",
      "size": 15,
      "shot": "contracts",
      "bullets": [
       "Read all THREE contracts before you sign — you are choosing the game you ship tonight.",
       "There is no easy option: every contract has the same jobs to do, the same checks and the same XP. Pick the one you WANT to build.",
       "Sign with a STUDIO NAME you will be proud to see up in lights tonight.",
       "Signed the wrong one? You can tear it up and re-sign, right up until your first QA test is recorded. Re-signing means a fresh kit, so anything you built in Scratch stays with the old contract."
      ],
      "notes": "SAY: read the four lines and keep this moment brisk — the contracts screen repeats every word, and the building time is the treasure. Names: one veto rule, said kindly — a studio name the whole class will see must be one she is proud of.\n\nWHAT THEY WILL SEE: the three contracts (the picture), each with what the kit ships and what her studio adds.\n\nWHEN TO MOVE: straight on."
     }
    ]
   },
   {
    "id": "masterclass",
    "chunk": "masterclass",
    "label": "The masterclass",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The masterclass — part one: the idea",
      "size": 15,
      "shot": "film",
      "bullets": [
       "After you sign, a short film teaches the if/else block itself — watch it whichever contract you picked.",
       "It is taught on ITS OWN demo, not on anybody's game. Nobody's answer is given away.",
       "Your BLUEPRINT on the Studio Desk then shows exactly where the block goes in YOUR game.",
       "Part two — the worked example and the tests — waits on your desk for when you are building."
      ],
      "notes": "[film-led — or demonstrate live if you are confident]\n\nWHERE THE CLASS IS: still eyes front; they sign and then meet this film at their own pace.\n\nSAY: read the four lines. The neutrality matters and is worth saying: the film builds a snack-machine demo that nobody is shipping, so watching it helps every contract equally.\n\nLIVE OPTION, only if you are confident, AFTER the film has played (or if it will not load): demonstrate the BLOCK itself on a BLANK Scratch project — never on any contract's kit: scratch.mit.edu → Control (gold) → drag out if/else → point at the two gaps: \"the IF part is the top gap, the ELSE part is the gap underneath\" → Sensing (light blue) → drag \"touching …?\" into the pointed question slot → say the sentence: \"one question, and exactly one of the two gaps runs.\" Do NOT build any contract's answer — the lesson's own rule is that no demo does a pupil's build for her.\n\nWHAT THEY WILL SEE: the film with its two chapters (the picture).\n\nWHEN TO MOVE: straight on to the sprint slide — the last one before they work."
     }
    ]
   },
   {
    "id": "sprint",
    "chunk": "build",
    "label": "The Studio Sprint",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The Studio Sprint",
      "size": 15,
      "shot": "desk",
      "bullets": [
       "Your desk works top to bottom, in three zones.",
       "THE KIT — get your game open in Scratch, and find the yellow STUDIO NOTE.",
       "THE BLUEPRINT — the exact blocks, in order.",
       "THE QA DESK — four tests that prove your game WORKS.",
       "You build your OWN game. The person beside you is your TESTER — when your teacher calls the swap, you run each other's four tests.",
       "Change how it looks as much as you like, but a game that LOOKS finished is not the same as a game that WORKS. READY FOR GALLERY lights up only when all four tests are green."
      ],
      "notes": "WHERE THE CLASS IS: end of the front block; the room is about to run itself for half an hour — sign → film → build, each at her own pace.\n\nSAY: read the lines, then send them in. The sprint is about twenty-five minutes; keep the clock yourself rather than putting it on the board, so you can stretch or shorten it as the room needs.\n\nWHILE THEY BUILD, circulate on ONE question: \"which QA check are you on?\" — the dim READY button does your nagging for you. Point stuck pupils at part two of the film on their own desk (the worked example) rather than re-teaching from the front. AT THE MIDPOINT, call the swap out loud: \"Testers — run the four tests on your partner's machine.\" A cross on a check is the desk working: it hands her the exact fix, and fixing it earns a FOUND BY QA badge.\n\nOut of time and not green? The beta door exists — after two attempted checks the desk offers \"Open in beta — ask your teacher first\". Say yes: an IN BETA listing gets reviewed for what is there, and nobody sits out Press Night.\n\nWHAT THEY WILL SEE: the desk (the picture) — kit, blueprint, four locked checks that wake when the kit tick is done.\n\nWHEN TO MOVE: when most studios show DOORS OPEN — or the clock says so — stop the room for Press Night."
     }
    ]
   },
   {
    "id": "press",
    "chunk": "press",
    "label": "STOP · Press Night",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — Press Night",
      "size": 15,
      "shots": [
       "press"
      ],
      "bullets": [
       "The doors are open across the studio floor.",
       "Half the room EXHIBITS — your game running full screen, you welcoming the players at your desk.",
       "The other half TOURS — you play two or three games at other people's desks, and you remember the studio names.",
       "Then we swap. Everyone gives, and gets, real signed reviews."
      ],
      "notes": "WHERE THE CLASS IS: doors open (some IN BETA — that counts), eyes front.\n\nSAY: read the four lines with premiere energy. Name the halves NOW (window side exhibits first, door side tours — whatever split fits the room) so the swap is one word later.\n\nWHEN TO MOVE: straight on to the code slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The Reviewer's Code",
      "size": 15,
      "bullets": [
       "You have TWO PRESS PASSES — each one is a signed review of another studio's game.",
       "KIND — you review the game, never the maker. Reviews build studios up.",
       "SPECIFIC — name the exact moment. \"The wasabi near the end got me twice\" beats \"it's good\" every time.",
       "HELPFUL — your \"I wonder…\" should hand that studio a real idea for version 2.",
       "Every review is signed with your name — write ones you would be proud to sign."
      ],
      "notes": "WHERE THE CLASS IS: eyes front, about to play each other's games.\n\nSAY: read the code, then the two stems — every review is \"I like…\" then \"I wonder…\". Give the good example aloud: \"I like how the lives counter makes every drop feel risky — I wonder what a golden apple worth 3 points would add.\" That is the bar.\n\nRUN IT ON A STOPWATCH: about a minute to set up, four minutes round one, call the swap, four minutes round two, then a final window for finishing reviews and the V2 note. Scan the Press Night lens (Live tab → Press Night) for fifteen seconds at each swap — every review lands there signed, Remove pulls one off a pupil's screen in seconds, quiet word second. In round two, steer strong reviewers to the studios the marquee floats to the top — it lists the least-reviewed first by itself.\n\nWHAT THEY WILL SEE: the marquee of every studio, their own reviews landing live, and the V2 note that unlocks once both their reviews are in.\n\nWHEN TO MOVE: when the final window closes, stop the room — the ship slide."
     }
    ]
   },
   {
    "id": "ship",
    "chunk": "ship",
    "label": "STOP · Ship it, then the finish line",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — Ship your game, then the finish line",
      "size": 15,
      "shots": [
       "selfeval"
      ],
      "bullets": [
       "A game that lives on one classroom machine is a game you can lose.",
       "Ship it: in Scratch, open the File menu and choose 'Save to your computer'. Then open drive.google.com, click into School, then DT Work, and drag the .sb3 in.",
       "Press Check my Drive — the website really looks. Your game then follows your login home.",
       "Then there are two marked questions, one last block puzzle, and How did it go?",
       "Everyone finishes How did it go? before leaving."
      ],
      "notes": "WHERE THE CLASS IS: buzzing from Press Night, eyes front for one minute.\n\nDO: ship YOUR OWN practice game on the projector — File → Save to your computer, drag it into School → DT Work, press the check. Thirty seconds, and it is the reason nobody's first authored game is lost at the bell.\n\nSAY: \"That .sb3 file IS your game. Tonight it follows your login home — drive.google.com.\"\n\nWHAT THEY WILL SEE: the three ship steps, the two questions, the puzzle, then the final screen (the picture).\n\nWHEN TO MOVE: send them in; the last slide goes up as they finish."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "selfeval",
    "label": "Before you leave",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Sign out properly — if you stay signed in, the next person at this machine IS you.",
       "Chairs in, area tidy.",
       "Tonight you shipped a game YOU made, and it is in your Drive right now — open drive.google.com at home and show somebody.",
       "Keep your reviews in mind: your V2 note is a real plan, and studios grow by building version 2."
      ],
      "notes": "SAY: end on the achievement — five lessons in, she has logged in like a professional, built a program on a micro:bit, kept score, found and fixed four bugs in Shark Attack, a game that was already out to players, and today released a game of her own. The third bullet is the take-home: her game is in her Drive, so she can open drive.google.com at home this evening and show somebody."
     }
    ]
   }
  ]
 },
 "j1-06": {
  "id": "j1-06.deck",
  "lesson": "j1-06",
  "deckName": "KS3 DT · J1 Lesson 6 — The Operation (Teacher Deck)",
  "driveFileId": "1minBeI_x-0McQvFlOhDNFXlX2DdDgvXwpdGtd_biWWA",
  "theme": {
   "id": "operating-theatre",
   "name": "The Operating Theatre",
   "ground": "#0A1C21",
   "panel": "#10292F",
   "accent": "#4FE3B8",
   "accent2": "#E4B824",
   "text": "#FFFFFF",
   "dim": "#B9D0D2",
   "display": "Bebas Neue",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "chunk": "c1",
    "label": "The opening and getting started",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "The Operation",
      "sub": "KS3 Digital Technology · J1 · Lesson 6",
      "notes": "WHERE THE CLASS IS: coming in, sitting at any PC and logging in.\n\nSAY: welcome them in. Ask them to log in and open the class link.\n\nWHEN TO MOVE: when most pupils are logged in, stop the room. Eyes front."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Name the seven main parts inside a computer and say what each one does.",
       "Say what the operating system is and what it does.",
       "Say how the processor and memory work together, step after step."
      ],
      "notes": "WHERE THE CLASS IS: eyes front.\n\nSAY: read the three aims slowly.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What today is about",
      "size": 15,
      "bullets": [
       "A computer is a box of parts. Each part has one job.",
       "Today you open one up, on screen, and fix it.",
       "Then you find out who tells the parts what to do.",
       "You work with a partner. The website picks your partner."
      ],
      "notes": "WHERE THE CLASS IS: eyes front.\n\nSAY: read the four lines. A computer is a box of parts. Each part has one job. Today you open one up, on screen, and fix it.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Getting started",
      "size": 15,
      "bullets": [
       "Sign in to the class website.",
       "Open Lesson 6.",
       "The website finds your partner. Wait for the screen to say who.",
       "Do not log in on two PCs."
      ],
      "notes": "WHERE THE CLASS IS: at their PCs, about to open Lesson 6.\n\nSAY: read the four lines. The website pairs pupils in the order they arrive. If the class is an odd number, the last three work as a team of three.\n\nWHEN TO MOVE: when every pair has pressed Begin and the patient is on the table. The room now runs itself."
     }
    ]
   },
   {
    "id": "operation",
    "chunk": "c2",
    "label": "The operation",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The operation",
      "size": 15,
      "bullets": [
       "Seven parts come out. Each one has a job card.",
       "You and your partner share one patient and take turns.",
       "Read what the patient says on screen. There is no sound."
      ],
      "notes": "WHERE THE CLASS IS: working in pairs on the operating table, for about sixteen minutes.\n\nSAY: nothing, once they are in. Walk round and ask one question: what did the patient just say? Never tell them which card is right.\n\nWHEN TO MOVE: when most pairs are on the contest."
     }
    ]
   },
   {
    "id": "contest",
    "chunk": "c3",
    "label": "The contest",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The contest",
      "size": 15,
      "bullets": [
       "Four rounds against your partner.",
       "The same question on both screens.",
       "Nobody sees your answer until you have both answered.",
       "One point for each right answer."
      ],
      "notes": "WHERE THE CLASS IS: each pupil playing against the partner, for about twenty-four minutes.\n\nSAY: read the four lines. A pupil who answers fast waits for the partner. Encourage the slower one, not the fast one.\n\nWHEN TO MOVE: about minute 45, or when most pairs are on the extra jobs. Pupils who finish the contest do the extra jobs until you call STOP."
     }
    ]
   },
   {
    "id": "exit",
    "chunk": "c8",
    "label": "STOP · Exit check",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP · Exit check",
      "size": 15,
      "bullets": [
       "Four questions, on your own.",
       "Then How did it go?"
      ],
      "notes": "WHERE THE CLASS IS: some pupils are on the extra jobs. Some are finishing the contest. Stop the room. Ask for eyes on you for one minute.\n\nSAY: \"STOP. If you are still in the contest, click Leave the contest. Then click Finish the lesson. Four questions come next. Answer them on your own. They are marked, and I see every answer on my Live tab.\"\n\nWHEN TO MOVE: tell them to start the four questions. When most pupils have finished the How did it go? screen, put the last slide up."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "c9",
    "label": "Before you leave",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "bullets": [
       "Sign out.",
       "Leave the PC as you found it."
      ],
      "notes": "WHERE THE CLASS IS: finishing How did it go?\n\nSAY: end on what they achieved. Today you took a computer apart and put it right. See you in a fortnight.\n\nWHEN TO MOVE: before anyone leaves, check that every pupil has finished How did it go? and signed out."
     }
    ]
   }
  ]
 },
 "j1-07": {
  "id": "j1-07.deck",
  "lesson": "j1-07",
  "driveFileId": "1Xiuj_Smddw4MV9ZzQnBUyZ_nMcBhZjWIaKQxwPCurJQ",
  "year": "j1",
  "theme": {
   "id": "lamp-room",
   "name": "The Lamp Room",
   "ground": "#0B1A1F",
   "panel": "#12272E",
   "accent": "#F2B544",
   "accent2": "#4FE3B8",
   "text": "#FFFFFF",
   "dim": "#B9CDD2",
   "display": "Space Grotesk",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J1 Lesson 7 — Switches & Secrets (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "hour-first",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Switches & Secrets",
      "sub": "Everything is 1s and 0s. Everything.",
      "notes": "WHERE THE CLASS IS: the class is coming in, signing in and opening the class link. The lesson opens in the dark with one switch to click. Then come five warm-up questions from earlier lessons. They mark themselves. Take the register while the class works.\n\nSAY: log in, open the class link and follow your screen."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Today: how a computer stores numbers and words",
      "bullets": [
       "A computer is full of tiny switches.",
       "Each switch is on or off.",
       "One switch is a bit. Eight switches make a byte."
      ],
      "notes": "WHEN: once most of the class has clicked the switch.\n\nSAY: read the three lines aloud. Do not explain them now. The four doors teach them one at a time."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour runs",
      "bullets": [
       "Click one switch on your screen, then answer five warm-up questions.",
       "Open four locked doors before the 35-minute clock runs out.",
       "Then try more activities, in any order.",
       "Last, answer five end questions."
      ],
      "notes": "WHEN: before the clock starts.\n\nSAY: a wrong try at a lock costs 15 seconds. If the clock runs out, you lose nothing and you keep going. Stuck? Click Stuck? Show me. It shows you what to do."
     }
    ]
   },
   {
    "id": "parts",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Door 1 · Switches make patterns",
      "bullets": [
       "Each switch is on or off.",
       "A pattern is one way to set all the switches.",
       "One switch, on or off, is called a bit."
      ],
      "notes": "WHERE THE CLASS IS: the clock has started and pupils are at the first door.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: try every way the switches can go. Count the patterns as you find them."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Door 2 · Lamps are numbers",
      "bullets": [
       "Each lamp is worth a number: 16, 8, 4, 2, 1.",
       "Add the lamps that are on.",
       "On, off, on, off, on is 16 + 4 + 1 = 21."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have opened Door 1.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: each lamp is worth double the lamp on its right. Add only the lamps that are on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Door 3 · Lamps are letters",
      "bullets": [
       "Give each letter a number. A is 1, Z is 26.",
       "Read the lamps as a number.",
       "Then find the letter with that number."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have opened Door 2.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: the same lamps can mean a number or a letter. Turn the lamps into a number, then find its letter."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Door 4 · One byte",
      "bullets": [
       "Eight lamps are one byte.",
       "One byte holds a number from 0 to 255.",
       "Send a number down a crackly wire and see what arrives."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have opened Door 3.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: try the crackly wire on your screen. Watch which way of sending a number gets through."
     }
    ]
   },
   {
    "id": "more",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "More to try",
      "bullets": [
       "Set a secret · Speed locks",
       "Hidden picture · Colours are numbers",
       "Bigger or smaller · Your word in lamps",
       "Riddles in lamps · Draw in bytes",
       "Double it · Tangled switches",
       "Choose any, in any order. You can go to the end questions at any time."
      ],
      "notes": "WHERE THE CLASS IS: the fastest pupils are out of the four doors. Leave this slide up while the rest of the class finishes.\n\nSAY: choose anything from the list. You can go back to the list at any time.\n\nTHE TEN: Set a secret: lock a word in lamps for the person beside you. Speed locks: open as many locks as you can in 60 seconds. Hidden picture: set eight rows of lamps and a picture appears. Colours are numbers: mix a colour with six switches. Bigger or smaller: two rows of lamps, click the bigger number. Your word in lamps: type a word and see it as bits. Riddles in lamps: four riddles, each answer hidden in lamps. Draw in bytes: draw a picture and see its eight numbers. Double it: the lamps move one place, work out the new number. Tangled switches: five puzzles where each switch flips more than one lamp."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "exit",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before the bell",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Click Go to the end questions now. It is at the top of every screen.",
       "Answer the five questions. Then say how it went and if you enjoyed it.",
       "Everything you did is saved."
      ],
      "notes": "WHEN: five minutes before the bell.\n\nSAY: everyone click Go to the end questions now, even if you are in the middle of something. It is saved.\n\nTHEN: ask one pupil what a bit is, and one pupil what a byte is."
     }
    ]
   }
  ]
 },
 "j1-08": {
  "id": "j1-08.deck",
  "lesson": "j1-08",
  "driveFileId": "1zjZ6TfiV9e63wj3h7zMlWmL-S7MfSCqLE99u8aOVaD0",
  "year": "j1",
  "theme": {
   "id": "pixel-factory",
   "name": "The Pixel Factory",
   "ground": "#0B1A1F",
   "panel": "#12272E",
   "accent": "#F2B544",
   "accent2": "#4FE3B8",
   "text": "#FFFFFF",
   "dim": "#B9CDD2",
   "display": "Space Grotesk",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J1 Lesson 8 — Pixel Factory (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "hour-first",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Pixel Factory",
      "sub": "Images are numbers wearing make-up.",
      "notes": "WHERE THE CLASS IS: the class is coming in, signing in and opening the class link. The lesson opens with a blurred photograph. Pupils click Sharper until they can name it. Then come five warm-up questions from earlier lessons. They mark themselves. Take the register while the class works.\n\nSAY: log in, open the class link and follow your screen."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Today: how a computer stores a picture",
      "bullets": [
       "A picture on a screen is a grid of small squares.",
       "Each square is a pixel.",
       "Each pixel is stored as a number."
      ],
      "notes": "WHEN: once most of the class has named the mystery picture.\n\nSAY: read the three lines aloud. Do not explain them now. The four parts teach them one at a time."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour runs",
      "bullets": [
       "Name the mystery picture, then answer five warm-up questions.",
       "Work through the four parts in order.",
       "Then try more activities, in any order.",
       "Last, answer five end questions."
      ],
      "notes": "WHEN: once the warm-up questions are under way.\n\nSAY: nothing is timed. A few screens ask for a sum, and you may use paper. If you are stuck, click Stuck? Show me. It shows you what to do."
     }
    ]
   },
   {
    "id": "parts",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 1 · Paint by numbers",
      "bullets": [
       "Each pixel has one number.",
       "The number says which colour.",
       "A key says what each number means."
      ],
      "notes": "WHERE THE CLASS IS: the warm-up questions are finished and pupils are at the first part.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: click a number on the sheet to change it. Watch the picture change. Then click Check.",
      "shot": "pixels-paint"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 2 · Fewer squares",
      "bullets": [
       "Pixels across × pixels down = pixels altogether.",
       "5 pixels across and 4 down makes 5 × 4 = 20 pixels.",
       "The number of pixels is the resolution."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Paint by numbers.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: click a size and watch the machine paint it. If the machine runs out of pixels, click a smaller size.",
      "shot": "pixels-fewer"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 3 · Colours",
      "bullets": [
       "More bits for each pixel, more colours.",
       "1 bit gives 2 colours. 2 bits give 4 colours.",
       "The bits for each pixel are the colour depth."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Fewer squares.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: click the switches to find every pattern. Each new pattern unlocks a colour.",
      "shot": "pixels-colours"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 4 · Right for the job",
      "bullets": [
       "A small file opens fast.",
       "A sharp picture needs more pixels.",
       "Each job needs its own settings."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Colours.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: read what each customer needs. Set both sliders, then click Send it. A wrong file comes back with the reason and costs a star.",
      "shot": "pixels-job"
     }
    ]
   },
   {
    "id": "more",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "More to try",
      "bullets": [
       "Beat the clock · Secret pictures",
       "Colour mixer · Hit the size",
       "Fix the picture · Draw your own",
       "Bits and colours · Stretch it",
       "How many pixels? · Which settings?",
       "Choose any, in any order. You can go to the end questions at any time."
      ],
      "notes": "WHERE THE CLASS IS: the fastest pupils have finished the four parts. Leave this slide up while the rest of the class finishes.\n\nSAY: choose anything from the list. You can go back to the list at any time.\n\nTHE TEN: Beat the clock: Paint a picture from its numbers in 60 seconds. Secret pictures: Three pictures hidden in rows of 0 and 1. Colour mixer: Mix red, green and blue light to match a colour. Hit the size: Make a file of an exact size. Then find another way. Fix the picture: One pixel is wrong. Find it and put it right. Draw your own: Paint your own picture. Watch its numbers grow. Bits and colours: Climb from 1 bit to 8 bits. Double every time. Stretch it: Make two pictures bigger. Only one stays sharp. How many pixels?: Five sums about pixels, bits and bytes. Which settings?: Six jobs. Choose the settings that fit each one.",
      "shot": "pixels-more"
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "exit",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before the bell",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Click Go to the end questions now. It is at the top of the screen.",
       "Answer the five questions. Then say how it went and if you enjoyed it.",
       "Everything you did is saved."
      ],
      "notes": "WHEN: five minutes before the bell.\n\nSAY: everyone click Go to the end questions now, even if you are in the middle of something. It is saved.\n\nTHEN: ask one pupil what a pixel is. Ask another pupil what happens to the file when a picture has more pixels."
     }
    ]
   }
  ]
 },
 "j1-09": {
  "id": "j1-09.deck",
  "lesson": "j1-09",
  "driveFileId": "19SdQjapqwyiyN2q5D8ouXflxFM3XnuFWG7gJH7Ig3J0",
  "year": "j1",
  "theme": {
   "id": "sound-booth",
   "name": "Sound Booth",
   "ground": "#CDEBFF",
   "panel": "#FFFFFF",
   "accent": "#C2185B",
   "accent2": "#0B7358",
   "text": "#1B2456",
   "dim": "#4B5687",
   "display": "Nunito",
   "body": "Nunito"
  },
  "deckName": "KS3 DT · J1 Lesson 9 — Sound Booth (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "hour-first",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Sound Booth",
      "sub": "Capture a wave. Keep the good bits.",
      "notes": "WHERE THE CLASS IS: the class is coming in, signing in and opening the class link. The lesson opens with a short game, Fool the sampler. Pupils shake the mouse to draw a tune, and a sampler tries to copy it. Then come five warm-up questions from earlier lessons. The screen marks the answers. Take the register while the class works.\n\nSAY: log in, open the class link and follow your screen."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Today: sound is stored as numbers",
      "bullets": [
       "A PC measures a sound again and again.",
       "Each measurement is a sample, stored as a number.",
       "Too few numbers, and the sound comes out wrong."
      ],
      "notes": "WHEN: once most of the class has fooled the sampler.\n\nSAY: here are three things you will find out today.\n\nTHEN: read the three lines aloud. Do not explain them now, because the games teach them one at a time."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour runs",
      "bullets": [
       "Fool the sampler, then five warm-up questions.",
       "Make your own beat.",
       "Five sound games.",
       "Then more games, in any order.",
       "Last, five end questions."
      ],
      "notes": "WHEN: once the warm-up questions are under way.\n\nSAY: keep your volume low. Every sound is drawn on the screen too. If you are stuck, click Stuck? Show me. It shows you what to do."
     }
    ]
   },
   {
    "id": "parts",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Samples · Call his bluff",
      "bullets": [
       "The sample rate is how many samples are taken each second.",
       "A high sound wiggles fast.",
       "Which needs more samples a second: a low drum or a high whistle?"
      ],
      "notes": "WHERE THE CLASS IS: pupils have made a beat and are playing against Crusher, a made-up rival.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: each bid is a number of samples a second. Every bid must be lower than the last. If Crusher calls your bluff, the PC plays the sound at your bid. If it comes out crushed, he wins the round. If it sounds right, you win the round. You can call his bluff in the same way.",
      "shot": "booth-samples"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Bits · Hold the levels",
      "bullets": [
       "Each sample is stored in bits.",
       "1 bit gives 2 levels. 2 bits give 4 levels.",
       "More levels copy the wave more exactly."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished the match with Crusher.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: move the mouse up and down to catch each dot on its nearest level. Three misses end the go. The grey catcher is Crusher. Outlast him.",
      "shot": "booth-bits"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "File size · Stack the stick",
      "bullets": [
       "File size = samples a second × bits a sample × seconds.",
       "More of any one makes a bigger file.",
       "More samples or more bits sound better, but take more room."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Hold the levels.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: if a song is too big for the gap, click Halve the rate or Halve the bits. It then takes half the room but earns fewer stars. Click Send to drop it onto the stick.",
      "shot": "booth-size"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Squeeze, then the Live show",
      "bullets": [
       "Compression makes a file smaller.",
       "An MP3 is a compressed sound file.",
       "Which sounds could you throw away without anyone noticing?"
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Stack the stick.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: in Squeeze, click every sound no ear can hear. Do it before the Squeezer, a made-up rival, takes it. Leave the sounds people can hear. Three wrong clicks spoil your track. In the live show, the line on your screen shows how much sound the internet can carry. When it is about to drop, choose fewer samples, fewer bits or Mono. Your stream then stays under the line.",
      "shot": "booth-squeeze"
     }
    ]
   },
   {
    "id": "more",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "More to try",
      "bullets": [
       "Be the sampler · Number tune · Left or right?",
       "Hold REC · Name that tune · Crush your beat",
       "Quick mix · Hold more levels · Pack it faster",
       "Storm night · Squeeze it faster",
       "Choose any, in any order. You can go to the end questions at any time."
      ],
      "notes": "WHERE THE CLASS IS: the fastest pupils have finished the live show. Leave this slide up while the rest of the class finishes.\n\nSAY: choose any game from the list. Each one has three discs to win: bronze, silver and gold.\n\nTHE ELEVEN: Be the sampler: Catch every sample on the beat. Number tune: A tune is a list. Remember it. Left or right: Call the channel before Crusher. Hold REC: Stop just before the card is full. Name that tune: Guess it from the fewest samples. Crush your beat: Beat the dares against the clock. Quick mix: Tiny jobs, faster and faster. Hold more levels: Starts with more levels to hold. Pack it faster: The songs fall faster. Storm night: The line changes faster. Squeeze it faster: The sounds slide faster.",
      "shot": "booth-more"
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "exit",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before the bell",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Click Go to the end questions now. It is at the top of the screen.",
       "Answer the five questions. Then say how it went and if you enjoyed it.",
       "Everything you did is saved."
      ],
      "notes": "WHEN: six minutes before the bell.\n\nSAY: everyone click Go to the end questions now, even if you are in the middle of something. It is saved. If you have no button yet, play on.\n\nTHEN: once the class has finished the questions, ask one pupil what the sample rate is. Ask another what happens to the file when each sample gets more bits."
     }
    ]
   }
  ]
 },
 "j2-01": {
  "id": "j2-01.deck",
  "lesson": "j2-01",
  "year": "j2",
  "deckName": "KS3 DT · J2 Lesson 1 — Welcome to the Workshop (Teacher Deck)",
  "driveFileId": "1uLvennkRTGvec5VAOgCwPM8O1XKT-xxRMkIy9gkyU1I",
  "theme": {
   "id": "workbench",
   "name": "The Workbench",
   "ground": "#1A1512",
   "panel": "#2B2320",
   "accent": "#F5822F",
   "accent2": "#9FB6C4",
   "text": "#FFFFFF",
   "dim": "#D8C4B4",
   "display": "Archivo Black",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "chunk": "briefing",
    "label": "The opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 1 · Welcome to the Workshop",
      "sub": "Your first Digital Technology lesson of the year — J2 · Lesson 1 of 17",
      "notes": "WHERE THE CLASS IS: seated, logged in to the computer, nothing else open. Most of these pupils have never used this website before, and this is their first-ever sign-in to it.\n\nSAY: \"Good morning. Books away, hands off the mice, and look up here — this hour starts with me, not with the computers.\"\n\nWHY: names and eye contact first. The whole of this lesson rests on the class believing that nothing today is a test, and that is easier to establish from the front than to repair later.\n\nWHEN TO MOVE: as soon as the room is settled."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Find out what your Workshop year is about: you build real things, and you learn how to keep them safe.",
       "Find your way around this website, and see where your work is saved.",
       "Learn the six rules of the DT rooms, then inspect a room and spot the places where a rule has been broken.",
       "Show what you can do already — the Snapshot is not a test and nobody can fail it.",
       "Finish the big parts of the lesson to earn a reward called a badge, and unlock a new look for your screen."
      ],
      "notes": "WHERE THE CLASS IS: still eyes front, screens ignored.\n\nSAY: \"Five things today.\" Then read the five lines out.\n\nWATCH FOR: the fourth line is the one to land hardest. A class that believes the Snapshot counts will guess badly, and the whole value of it is that it is honest.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What The Workshop means",
      "bullets": [
       "Your Digital Technology year is called The Workshop, because you work the way a real workshop works.",
       "You BUILD real things: programs that follow your instructions, spreadsheets that work things out for you, and web pages you write yourself.",
       "Then you learn to PROTECT what you build, and to spot the tricks people use to get at other people's work.",
       "Seventeen Workshop lessons this year, one every fortnight."
      ],
      "notes": "WHERE THE CLASS IS: eyes front.\n\nSAY: \"Two words for the whole year: build, then protect. You make real things, and then you learn how to look after them.\" Then read the four lines out.\n\nWHY: the pupils' own welcome card says the same thing in the same words a few minutes from now, so this is not a preamble — it is the first hearing of a sentence they are about to read for themselves.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The rules of these rooms",
      "size": 15,
      "bullets": [
       "Never come into the room without a teacher. Line up quietly outside, in single file, until your teacher arrives.",
       "No food and no drink anywhere near the machines.",
       "Look after the equipment. Nothing gets unplugged, moved or taken apart.",
       "Push your chair in and leave your area tidy before you go.",
       "Sign out every time you finish.",
       "Tell your teacher about anything broken, straight away."
      ],
      "notes": "WHERE THE CLASS IS: eyes front.\n\nSAY: \"These are our six rules, and they are the same in every DT room in the school.\" Then read all six out.\n\nWHY: deliver them as OUR rules, not the website's. The pupils meet the same six on their own screens later in the hour and then have to spot them being broken, so you are giving them the answers first, on purpose. These are word for word what the pupils will read.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Ready? Go.",
      "size": 15,
      "bullets": [
       "Open Google Classroom, then click the Digital Technology Lesson 1 link.",
       "Read the welcome card together — it types itself out, so wait for the last line.",
       "Then work on your own. The screen gives you five short steps, one at a time.",
       "When a card pops up to say you have finished that part, stop and look up. That card is your badge.",
       "If you get stuck on the way, click the green Stuck? Show me button, then put your hand up."
      ],
      "notes": "WHERE THE CLASS IS: about to open the website for the first time.\n\nSAY: \"Google Classroom first, then the Digital Technology Lesson 1 link. Nothing else.\" Wait until the room is on the welcome card before you say another word.\n\nTHEN SAY: \"We are going to read this together.\" The card types itself out, so wait for the last line, then read it aloud while pupils follow on their own screens. It also explains the Google permission screens they clicked through to get in, so nobody is left wondering what those were.\n\nTHEN SAY: \"Work through the five steps on your own. When your badge card pops up, stop and look up.\"\n\nWATCH FOR: if the link is not on Google Classroom, put the QR code from the Classes tab on the board instead. And walk the room — the pupils who need you are the ones who cannot find something on screen.\n\nWHEN TO MOVE: when the first badge cards appear, stop the whole room for the inspection."
     }
    ]
   },
   {
    "id": "workbench",
    "chunk": "workbench",
    "label": "Set up your workbench",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Five things to find",
      "shot": "workbench",
      "size": 15,
      "bullets": [
       "The Year map button at the top left. It takes you back to the page with all seventeen lessons on it — but do not press it yet.",
       "The padlocks on your year map. Nearly every tile has one, and that is normal: each lesson opens on the day you do it.",
       "The small green word Saved at the top right. There is no save button on this website.",
       "The green “Stuck? Show me” button, at the right end of the “Your job now” bar. It gives you help for the screen you are on.",
       "Your own name at the top right. It opens your Kit Locker, where the new looks for your screen are kept."
      ],
      "notes": "WHERE THE CLASS IS: on the second screen of the lesson, working down five short steps.\n\nSAY: \"Seven minutes on this now saves you a term of putting your hand up. Each step tells you exactly what to look for.\"\n\nTHEN SAY, pointing at the picture: \"The steps come one at a time. You tick the box yourself once you have found the thing, and the next step then appears. There is nothing to hurry.\"\n\nWATCH FOR: the padlock step. A locked tile looks like a fault to a pupil who has never seen this website, and every tile except today's is locked. Say that one out loud yourself rather than leaving it to the screen.\n\nWHEN TO MOVE: straight on to the badge slide while they work."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Badges, points and your Kit Locker",
      "shot": "badge",
      "bullets": [
       "There are four big parts to this lesson. Finish one and the website gives you a badge — a picture in your own record that says you did it.",
       "Every badge brings points. On the badge card the points are called XP.",
       "Points unlock new looks for your screen, and your looks are kept in your Kit Locker.",
       "Once you have unlocked a look it stays yours for the rest of the year."
      ],
      "notes": "WHERE THE CLASS IS: finishing the five steps. The first badge card is appearing on screens around the room.\n\nSAY: \"That card is a badge. There are four of them in this hour. Nothing is handed out and nothing is printed — a badge is a picture in your own record on this website, and it comes with points.\"\n\nWATCH FOR: a pupil who opens the Kit Locker and asks whether that is all there is. On day one it holds three looks — the one that pupil's screen is wearing and the two this lesson can unlock — and the rest arrive as the year unlocks new levels. That pupil is reading it right: it is the beginning of a collection, not the whole of it.\n\nWHEN TO MOVE: when badge cards have appeared around the room, stop everybody."
     }
    ]
   },
   {
    "id": "inspection",
    "chunk": "inspection",
    "label": "STOP · The Safety Inspection",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — eyes front · The Safety Inspection",
      "bullets": [
       "You are the safety inspector. You get a drawing of an ICT room just after a class has left it.",
       "Each computer and the space around it is called a station. There are five in the room.",
       "Click a station you think is breaking a rule and a flag goes on it. Click it again and the flag comes off.",
       "Nothing is marked until you press File my inspection report, so change your mind as often as you like.",
       "Talk it over with the pupil beside you — then each of you files your own report."
      ],
      "notes": "WHERE THE CLASS IS: first badge earned, screens ignored, eyes front. This is the longest activity of the hour, so the minute you spend here is the minute that makes it work.\n\nSAY: \"You are the safety inspector now. You will see a drawing of an ICT room just after a class has left it, with five stations along the bench. A station is one computer and the space around it. Click any station you think is breaking one of our six rules and a flag goes on it. Click it again and the flag comes off. Nothing is judged until you file your report, so change your mind as often as you like — and a flag on a station that turns out to be fine costs you nothing.\"\n\nTHEN SAY, and it is the sentence that decides the quality of the work: \"Talk it over with the pupil beside you. You each file your own report, so you do not have to agree.\"\n\nDO NOT SAY: anything about what is wrong in any of the rooms. The rooms are not on this deck for the same reason — every station in them is an answer.\n\nWHEN TO MOVE: straight on to the next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What the inspection looks like",
      "shot": "inspect-intro",
      "bullets": [
       "First you get the six rules again, written out, so nobody is guessing.",
       "Then a button that says Start the inspection.",
       "Five of the six rules are ones you can SEE in a room. The first one happens outside the door.",
       "You get four goes at it — your screen calls them Scene 1 of 4 to Scene 4 of 4 — then a harder extra challenge you can choose to do or skip."
      ],
      "notes": "WHERE THE CLASS IS: about to press into the inspection.\n\nSAY: \"The picture on the right is the screen you land on. Rules first, then Start the inspection.\"\n\nTHEN SAY: \"After the four scenes there is a harder extra challenge. It is genuinely optional — there is a Stop here instead button beside it and nothing is taken off you for pressing it.\"\n\nWHY: pupils only take an optional challenge if they believe it is optional, so say it rather than leaving it on the screen.\n\nWHILE THEY WORK: circulate. One of the four scenes turns on reading what is actually ON a screen rather than whether it is lit — the brief says which and why, and it is the one place not to help too early.\n\nWHEN TO MOVE: when most of the class has filed the fourth report, stop the room for the Snapshot. Pupils still on the extra challenge can finish it."
     }
    ]
   },
   {
    "id": "snapshot",
    "chunk": "snapshot",
    "label": "STOP · The Skills Snapshot",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — The Skills Snapshot",
      "bullets": [
       "Twelve quick questions about what you can do already.",
       "It is NOT a test, you cannot fail it, and nobody is marking it.",
       "Most of it is about things nobody has taught you yet, so not knowing is completely normal.",
       "You will not be told right or wrong, and that is on purpose.",
       "At the end of the year you answer some of them again, and you see the difference for yourself."
      ],
      "notes": "WHERE THE CLASS IS: inspection reports filed, facing front.\n\nSAY, and set the tone in one go before anybody starts it: \"Quiet and on your own now. Twelve quick questions. It is not a test, you cannot fail it, and I am not marking it. Most of them are about things nobody has taught you yet, so not knowing is completely normal and completely expected. You will not be told right or wrong, and that is deliberate — this is a record of where you are starting from, and it is only worth having if it is honest.\"\n\nWHY: the thing that ruins a starting-point record is a pupil who thinks it counts, so it is worth saying twice.\n\nIF A PUPIL ASKS WHETHER IT GIVES YOU A SCORE: nothing is marked on a pupil's screen and no pupil is ever told right or wrong. On the staff side you get a picture of how the class answered, and that is for your planning. That is the honest answer and it is the one to give.\n\nWHEN TO MOVE: straight on to the next slide, then let them start."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What the Snapshot looks like",
      "shot": "snapshot-q",
      "bullets": [
       "One question at a time, with four answers to choose from.",
       "When you click, the screen says Answer saved and nothing else. That is it working.",
       "There is no right-or-wrong message on these, so there is nothing to compare with anybody.",
       "If you do not know one, pick what seems most likely and keep going."
      ],
      "notes": "WHERE THE CLASS IS: about to start twelve questions on their own, in silence.\n\nSAY: \"The screen will say Answer saved and nothing else. That is it working, not the website being broken.\"\n\nWHY: somebody always asks, and answering it once to the whole room saves answering it at desk after desk.\n\nWATCH FOR: the picture on the right is what they will see twelve times over — a question and four answers. The words Answer saved appear where the chosen answer was, a moment after a pupil clicks, and that is the whole of the response.\n\nWHILE THEY WORK: this is the quietest part of the hour and the best chance to catch up with anyone whose sign-in was awkward at the start.\n\nWHEN TO MOVE: when the room has finished."
     }
    ]
   },
   {
    "id": "warrant",
    "chunk": "warrant",
    "label": "STOP · The Workshop Warrant",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "3",
      "heading": "STOP — The Workshop Warrant",
      "bullets": [
       "Your Warrant is your proof that you know your way around the Workshop.",
       "Six questions, and every one of them is about this hour.",
       "Read the reason underneath every answer. It tells you why the answer was right or wrong."
      ],
      "notes": "WHERE THE CLASS IS: Snapshot finished, facing front. Tell them this stop is a short one — it is, and saying so keeps the room with you.\n\nSAY: \"The Warrant is your proof that you know your way around the Workshop. Six questions, all of them about this hour — nothing from outside it. Read the reason underneath every answer, every single time.\"\n\nWHY: the reason under a marked answer is the teaching, and pupils will click past it if nobody tells them not to. It is the one habit worth establishing in the first hour of the year.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What the Warrant looks like",
      "shot": "warrant-intro",
      "bullets": [
       "A card tells you what the Warrant is. Then the six questions start.",
       "Click an answer and the screen tells you straight away whether you were right, with a short reason underneath.",
       "After the sixth question a badge lands, and your first new look is waiting on your year map."
      ],
      "notes": "WHERE THE CLASS IS: about to start the Warrant.\n\nSAY: \"The picture on the right is the card that opens it. Then six questions that behave the way the earlier ones did.\"\n\nTHEN SAY: \"The new look is not inside the lesson. It appears when you get back to your year map at the end.\"\n\nWHY: otherwise the pupils who finish first go hunting for it inside the lesson.\n\nWHILE THEY WORK: the Live tab shows how the class did question by question. Anything most of the room got wrong is worth a sentence to everybody rather than a conversation at every desk.\n\nWHEN TO MOVE: when the badge cards have landed."
     }
    ]
   },
   {
    "id": "next",
    "chunk": "next",
    "label": "What you build next",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What you build next",
      "bullets": [
       "One card before you finish, so you know where the year is going.",
       "Next comes From Blocks to Python — four lessons long.",
       "The first of them is Lesson 2, Translation Bureau, and it starts from your very first line of Python."
      ],
      "notes": "WHERE THE CLASS IS: Warrant done, reading one card on their own.\n\nSAY: \"One card about what you build next, then two screens and we are finished.\"\n\nWHY: nobody should leave the first hour of the year not knowing where it is going. The card names the block and the next lesson, and says plainly that nothing is assumed.\n\nWHEN TO MOVE: as soon as the card is confirmed."
     }
    ]
   },
   {
    "id": "finishing",
    "chunk": "exit",
    "label": "The last two screens",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The last two screens",
      "shot": "selfeval",
      "bullets": [
       "One question, on your own. This one IS marked, so think about it.",
       "You find out how you did right at the end, after the last screen.",
       "Then How did it go?, where you say honestly how the hour went.",
       "The comment box goes to your teacher and nobody else. Everyone finishes this screen before leaving."
      ],
      "notes": "WHERE THE CLASS IS: working through the last two screens on their own.\n\nSAY: \"One question now, on your own, and this one is marked — so think about it. You find out how you did right at the end, after the last screen, so do not sit waiting for an answer.\"\n\nTHEN SAY: \"Then tell me honestly how today went. The comment box comes to me and nobody else.\"\n\nWATCH FOR: the picture on the right is the final screen — three sentences to rate, a how-it-felt choice and a comment box.\n\nNOBODY LEAVES WITHOUT FINISHING How did it go? It is compulsory, and it is how you hear from the pupils who never put a hand up. The staff panel flags any pupil who answers Not yet, so a quiet pupil having a hard time reaches you without having to say so out loud.\n\nWHEN TO MOVE: when both screens are done."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "selfeval",
    "label": "Before you leave",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Sign out every time. If you stay signed in, anything the next person does on this computer looks like you did it.",
       "Chair in, area tidy, nothing left beside your machine.",
       "Next time: From Blocks to Python, starting with Lesson 2, Translation Bureau."
      ],
      "notes": "WHERE THE CLASS IS: finished, packing up.\n\nSAY: \"Two jobs before you stand up. Sign out — if you stay signed in, anything the next person does on this computer looks like you did it. Then chair in, area tidy, nothing left beside your machine.\"\n\nWHY: the class has just spent the biggest part of the hour flagging other people's untidy stations, so this is the moment those two rules land.\n\nWHEN TO MOVE: dismiss when the room is signed out and tidy."
     }
    ]
   }
  ]
 },
 "j2-02": {
  "id": "j2-02.deck",
  "lesson": "j2-02",
  "driveFileId": "1jQ7b5w32k2afrLbXVNQfnHfubEZ5AX30_GU4G4aTLnM",
  "year": "j2",
  "deckName": "KS3 DT · J2 Lesson 2 — Translation Bureau (Teacher Deck)",
  "theme": {
   "id": "bureau-desk",
   "name": "The Bureau",
   "ground": "#0E1D1B",
   "panel": "#17302C",
   "accent": "#3FC79A",
   "accent2": "#F2B25C",
   "text": "#FFFFFF",
   "dim": "#C6DCD4",
   "display": "Bitter",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "chunk": "briefing",
    "label": "The opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 2 · Translation Bureau",
      "sub": "Same job. Different language. — J2 · Lesson 2 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in to the computer, and opening the class link from Google Classroom. The lesson does not open on today's work. It opens on a warm-up called the Do-Now: a short set of questions from Lesson 1 that mark themselves as each pupil answers them. Nothing in it is graded and nothing about it is shown to the class.\n\nSAY: \"Log in, open the class link, and work through the warm-up questions on your own screen. When the screen hands you over to today's first card, stop there and look up.\"\n\nWHY: it is revision of the last lesson, and it gives you a settled room to take the register in.\n\nWHEN TO MOVE: when most of the room is sitting on today's first card, stop everybody, eyes front, and go on."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Read a Scratch block and say in your own words what it does.",
       "Find the line of Python that does the same job as a Scratch block.",
       "Put a short Python program together and run it for real.",
       "Read what your program printed on screen, and find out what it really did.",
       "Earn two badges: one for the matching desk, and one for your first program."
      ],
      "notes": "WHERE THE CLASS IS: eyes front, screens ignored.\n\nSAY: \"Five things today.\" Then read the five lines out.\n\nWHY: the third line is the one to land hardest. Every pupil in this room writes a program that really runs today, and that is true of the pupil who has never typed a line of code in her life.\n\nWATCH FOR: the word Python worries some pupils before they have seen any. The answer is on the next slide, so do not spend long here.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Same job. Different language.",
      "size": 15,
      "bullets": [
       "A translation bureau is an office where people write something out again in another language.",
       "That is your job for the next hour, at a desk on your screen: Scratch on one side, Python on the other.",
       "You have met Scratch before. It is the one where you drag coloured blocks together.",
       "Python is a programming language you TYPE instead of drag, and it is one of the most used in the world.",
       "A Scratch block and a line of Python can do exactly the same job."
      ],
      "notes": "WHERE THE CLASS IS: eyes front.\n\nSAY: \"A bureau is an office where things are written out again in another language. That is what you are for the next hour.\" Then read the five lines out.\n\nWHY: the pupils' own opening card says the same thing in the same words a minute from now, so this is the first hearing of a sentence they are about to read for themselves.\n\nTHE ONE TO SAY SLOWLY: a block and a line of Python can do the same job. It settles the biggest worry in the room, which is that Python is a new subject rather than a new way of writing something they already know.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Why anyone types code",
      "size": 15,
      "bullets": [
       "The block says it with a shape and a colour. Python says it with words and brackets.",
       "So today is not a new idea. It is a second way of writing down an idea you already have.",
       "Typing is far quicker once you know the words.",
       "Almost all of the software you use every day was typed rather than dragged.",
       "Scratch was built to teach you the ideas. Python is what people build with."
      ],
      "notes": "WHERE THE CLASS IS: eyes front.\n\nSAY: read the five lines out, and take the last one slowly.\n\nIF SOMEBODY ASKS why they were taught Scratch at all: Scratch was built to teach the ideas, and Python is what people build with. Both are true, and neither is a criticism of Scratch — the ideas the pupils bring from it are exactly what makes today possible.\n\nWHY: a pupil who decides Python is simply harder Scratch has missed the point of the next four lessons, and it is much easier to say this now than to unpick it later.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How this hour works",
      "size": 15,
      "bullets": [
       "You start with a short film. It has no sound, so every word you need is written on the screen.",
       "Then the matching desk: six Scratch blocks, and the Python line that does the same job as each one.",
       "Then you build a real program out of Python lines, and you run it.",
       "Anything your program prints comes up in a box under it called the console.",
       "It finishes with a card about your next lesson, one marked question, and a screen asking how the hour went."
      ],
      "notes": "WHERE THE CLASS IS: eyes front, about to be sent into the hour.\n\nSAY: read the five lines out, then: \"Read the card on your screen. When you are ready, click the button at the bottom of it.\"\n\nWHAT THEY WILL SEE: the opening card types itself out and says the same five things in longer words. The button at the bottom says Start the film.\n\nWATCH FOR: pupils who click the button before the card has finished typing. Nothing is lost, but that card is the plainest account of the hour they will get, so it is worth a nudge to read it.\n\nWHEN TO MOVE: let the room read. Walk the desks rather than talking over them, and go on to the next slide while they read."
     }
    ]
   },
   {
    "id": "film",
    "chunk": "film",
    "label": "The film",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The film — on your own screen",
      "shot": "film",
      "size": 15,
      "bullets": [
       "The film plays on your own computer, not on the board.",
       "It has no sound, so every word you need is written on the screen.",
       "It comes in four parts, and the buttons underneath jump you to any part.",
       "Everything the film shows is written again on the cards that come after it.",
       "Nothing here is marked."
      ],
      "notes": "WHERE THE CLASS IS: at the film, each pupil on her own screen.\n\nThe film does this part of the teaching. It is not shown from the front, and you are not expected to explain what it explains.\n\nSAY: \"The film is on your own computer, not on the board. It has no sound, so read the screen. Press play when you are ready.\"\n\nWHAT THEY WILL SEE: a player with four buttons under it, named \"Why anyone types code\", \"Meet print()\", \"A variable: a box with a name on it\" and \"Reading a whole program\". A pupil can jump to any part while she is on this screen.\n\nIF A FILM WILL NOT PLAY: that pupil carries on. Every block the film shows appears again on the very next screen, with a line underneath saying what it does, so nothing is lost. Her screen also tells her to say so out loud, so expect to be told.\n\nWHILE THEY WORK: this is the quietest stretch of the hour, and the best chance to sort out anyone whose login was awkward.\n\nWHEN TO MOVE: when most of the room has reached the end of the film, stop everybody for the next screen — six Scratch blocks down the left, six lines of Python down the right, and they click one of each to pair them up. Anyone still watching can finish."
     }
    ]
   },
   {
    "id": "bureau",
    "chunk": "bureau",
    "label": "STOP · The matching desk",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — eyes front · The matching desk",
      "bullets": [
       "Six Scratch blocks down the left. Six lines of Python down the right, shuffled.",
       "Exactly one Python line does the same job as each block.",
       "Under every block is a line saying what that block does, so you never have to remember Scratch.",
       "Click a block, then click the Python line you think does the same job.",
       "A pair that is right locks together and leaves the desk. A pair that is wrong comes back.",
       "The desk never tells you which one was wrong, and it never shows you an answer."
      ],
      "notes": "WHERE THE CLASS IS: film finished, screens ignored, eyes front. This is the reading half of the Bureau, and the minute you spend at the front is what makes it work.\n\nSAY: \"You are reading now, not writing. Six blocks on the left, six lines of Python on the right, and exactly one of those lines does the same job as each block. Under every block is a line telling you what that block does, so you are never being asked to remember Scratch.\"\n\nTHEN SAY: \"Click a block, then click the line you think matches it. If you are right, the pair locks and leaves the desk. If you are wrong, both come back and you try again — and nothing is taken off you for a wrong try.\"\n\nDO NOT SAY which line goes with which block. The six pairs are the whole activity, they are deliberately not on any slide, and naming one finishes the desk for the pupil who hears it.\n\nWHEN TO MOVE: straight on to the next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What the matching desk looks like",
      "shot": "desk",
      "size": 15,
      "bullets": [
       "The card explains it, then the button at the bottom says Open the desk.",
       "Click a block on the left and it gets a gold ring, so you can see which one you are working on.",
       "Then click a Python line on the right.",
       "Matched pairs leave the desk. Your job is to clear it.",
       "Some Python lines have str( ) in them. You do not need to know what that does yet — match on what the block does."
      ],
      "notes": "WHERE THE CLASS IS: about to open the desk.\n\nSAY: \"Read the card, then press Open the desk. Clear all six.\"\n\nWHILE THEY WORK: circulate, but let the desk do the deciding. A pupil who is stuck is best helped by being asked what her block actually does — the line underneath it says so — rather than by being pointed at a line of Python. You do not need to be able to read Python to run this activity.\n\nWATCH FOR: guessing. A wrong pair costs nothing, which is deliberate, but a pupil clicking at random learns nothing. Ask her which block she is working on and what it does, and the guessing usually stops.\n\nWHEN TO MOVE: a badge card lands as each desk is cleared. When those cards have appeared around the room, stop everybody for the build. Anyone still matching can finish while you talk."
     }
    ]
   },
   {
    "id": "build",
    "chunk": "build",
    "label": "STOP · Build it and run it",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — eyes front · Build it and run it",
      "bullets": [
       "There are THREE builds today, and they get harder as you go.",
       "Build 1 is a scoreboard: start at 0, add a point twice, print Score: and the number.",
       "Build 2 counts stars, and nothing tells you how many adding lines you need — the number in the target does.",
       "Build 3 prints TWO lines, so the order you stack them in shows up in the console.",
       "The lines are shuffled every time, and some of them have real mistakes in them.",
       "Press RUN. Your program is really run, and the console shows exactly what it printed.",
       "Finish all three and the Bureau's extra jobs open up: optional, worth no points, and you can stop whenever I call time."
      ],
      "notes": "WHERE THE CLASS IS: badge cards from the desk have landed, screens ignored, eyes front. This is the biggest part of the hour and the part the whole lesson has been walking towards, so it is worth the stop.\n\nSAY: \"Now you write them. There are three builds and they get harder as you go. The first is a scoreboard. The second counts stars, and nothing tells you how many adding lines you need — read the number in the target and work it out. The third prints two lines, so the order you stack them in is going to show up.\"\n\nSAY THIS TOO, because it is new today: the lines in the box are SHUFFLED every time. The order they appear in is not a hint, and some of them have real mistakes in them.\n\nTHE SENTENCE THAT MATTERS MOST, in your own words: the screen decides whether a program is right, not you. It compares what the console printed against the target on that pupil's own screen and answers MATCHED or NOT YET, so you never have to read a line of Python to teach this.\n\nAND SAY THIS ONE OUT LOUD TOO: a run that does not work costs a pupil nothing. The lines stay exactly where they were put, nothing is taken away, and RUN can be pressed as often as it takes. Being wrong and then reading what really printed IS the lesson, not a failure inside it.\n\nFOR THE ONES WHO FINISH EARLY: after the third build the screen opens the Bureau's extra jobs — a short list of optional jobs that carry NO POINTS at all, and that nothing later in the year needs. That is deliberate: they are for pupils with time or appetite, not a way for the quickest to get further ahead. They sit outside the hour, and they stay open after the lesson is finished, so a pupil can come back to them another day.\n\nAND THE ONE TO SAY OUT LOUD WHEN TIME IS UP: tell the room to click the grey button that reads “Nearly time up? Click here to finish the rest of the lesson.” It is on the list of jobs and inside every job, so nobody has to finish anything first and nobody loses anything by clicking it — a half-done job simply goes back to its start, and it takes each pupil straight on to the closing cards, the marked question and the evaluation.\n\nWHEN TO MOVE: straight on to the next two slides, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the build screen works",
      "shot": "build",
      "size": 15,
      "bullets": [
       "The lines you can use sit in The lines. Your program is the box beside it.",
       "The lines are shuffled every time, so the order you see them in is not the order you need.",
       "To ADD a line, drag it into Your program, or click the line itself.",
       "To MOVE a line, drag it up or down inside Your program.",
       "To TAKE a line out, drag it back to The lines.",
       "Python runs your program from the top line down, one line at a time.",
       "The RUN button turns on once at least one line is in Your program."
      ],
      "notes": "WHERE THE CLASS IS: about to open the first of the three builds.\n\nSAY: read the bullets out, and point at two of them — the shuffle and the order. \"The lines come up in a different order every time, so do not go by where they sit. And Python runs your program from the top line down: the right lines in the wrong order will not give you the right answer.\"\n\nWHAT THEY WILL SEE: two boxes side by side, the target printed above them, and a RUN button that is off until a line has been moved across. The screen says so in as many words, so a pupil who reports a dead button has simply not moved a line yet.\n\nWHILE THEY WORK: a line can be ADDED by clicking it instead of dragging it, which is worth saying to anyone struggling with the mouse. Moving a line up or down, and taking one back out, are drags.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The console",
      "shot": "console",
      "size": 15,
      "bullets": [
       "The console is the box under your program. It shows exactly what your program printed.",
       "If that is what The target shows, the screen says MATCHED.",
       "If it is not, the screen says NOT YET, your lines stay where they are, and you try again.",
       "If Python stops, the console shows Python's own words, and a line underneath in plain English.",
       "A wrong run costs you nothing. You can run as many times as you like."
      ],
      "notes": "WHERE THE CLASS IS: building, running, and reading the console.\n\nSAY: \"Read the console before you change anything. It tells you what your program really did, which is not always what you meant it to do.\"\n\nWHAT THEY WILL SEE: when Python stops, the console gives Python's own error words AND a line underneath in plain English saying what that error means. Both, never one instead of the other. The plain line is the one to point at.\n\nTHE HELP THAT ACTUALLY HELPS — three questions, in this order:\n1. What did the console print?\n2. What did you want it to print?\n3. Which one line are you going to change? You do not have to know any Python to ask those three questions, and they are worth more than an answer would be.\n\nIF A SCREEN SAYS PYTHON DID NOT LOAD: that pupil presses RUN again in a moment. Her screen tells her to tell you, so you will hear about it.\n\nWHEN TO MOVE: say “Hands up if all three of your builds have said MATCHED” — that is the word the screen shows when a program is right. When most hands are up, move the class on. Anyone still running can finish, and anyone who has moved on to the extra jobs can be told to click “Nearly time up? Click here to finish the rest of the lesson.” from wherever she is."
     }
    ]
   },
   {
    "id": "next",
    "chunk": "next",
    "label": "What you did, and what is next",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What you did, and what is next",
      "size": 15,
      "bullets": [
       "Two cards to read on your own. Nothing on them is marked.",
       "The first is what you can already do: you read six Scratch blocks and found the Python that does the same job.",
       "Then you wrote a working program yourself.",
       "The second is next fortnight, when you build a chatbot.",
       "A chatbot asks the person at the keyboard a question, and then uses what they typed."
      ],
      "notes": "WHERE THE CLASS IS: build finished, reading two cards on their own.\n\nSAY: \"Two cards, then the last two screens and we are finished.\"\n\nBEFORE THAT, IF ANYONE IS IN THE EXTRA JOBS: point them at the grey button that reads “Nearly time up? Click here to finish the rest of the lesson.” — it is on the list of jobs and inside every job, it costs nothing, and it brings her here.\n\nWHY: an hour ago most of this room had never seen a line of Python, and the first card is where they are told plainly what they have just done. It is worth letting it land rather than rushing it.\n\nWHAT THEY WILL SEE: the second card names the next lesson and says there is nothing to bring and nothing to do between now and then. It also tells them the matching desk stays open on this lesson, so a pupil can look back at the six pairs whenever she likes.\n\nWHEN TO MOVE: as soon as both cards are confirmed."
     }
    ]
   },
   {
    "id": "finishing",
    "chunk": "exit",
    "label": "The last two screens",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The last two screens",
      "shot": "selfeval",
      "size": 15,
      "bullets": [
       "You answer one question on your own, and this one IS marked.",
       "You are told whether you were right, and why, at the very end — after the last screen.",
       "Then a screen called How did it go? — three short questions about today, a choice about how hard the hour felt, and a comment box.",
       "The comment box goes to your teacher and nobody else.",
       "Everyone finishes this screen before leaving."
      ],
      "notes": "WHERE THE CLASS IS: working through the last two screens on their own.\n\nSAY: \"One question now, on your own, and this one is marked, so think about it. You are told how you did right at the end, after the last screen, so do not sit waiting for an answer.\"\n\nTHEN SAY: \"Then tell me honestly how today went. The comment box comes to me and nobody else.\"\n\nDO NOT talk the class through the question. You see how the class did on it afterwards, and that is only useful if the answers are theirs.\n\nNOBODY LEAVES WITHOUT FINISHING How did it go? It is compulsory, and it is how you hear from the pupils who never put a hand up.\n\nWHEN TO MOVE: when both screens are done."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "selfeval",
    "label": "Before you leave",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Finish How did it go? Nobody leaves without it.",
       "Sign out every time. If you stay signed in, anything the next person does on this computer looks like you did it.",
       "Chair in, area tidy, nothing left beside your machine.",
       "Next time: the program talks back, and you build a chatbot."
      ],
      "notes": "WHERE THE CLASS IS: finished, packing up.\n\nSAY: \"Two jobs before you stand up. Sign out — if you stay signed in, anything the next person does on this computer looks like you did it. Then chair in, area tidy, nothing left beside your machine.\"\n\nWHY: they are the room rules from Lesson 1, and this is the moment of the fortnight when they are easiest to hold.\n\nWHEN TO MOVE: dismiss when the room is signed out and tidy."
     }
    ]
   }
  ]
 },
 "j2-03": {
  "id": "j2-03.deck",
  "lesson": "j2-03",
  "driveFileId": "1JiMgC5cFh6CMTgZRFFbfw3KxghKSvpxx7xpxPwkOV9c",
  "year": "j2",
  "deckName": "KS3 DT · J2 Lesson 3 — Chatbot Workshop (Teacher Deck)",
  "theme": {
   "id": "workshop-slate",
   "name": "The Workshop",
   "ground": "#1E2630",
   "panel": "#2B3644",
   "accent": "#FFC15E",
   "accent2": "#5FD6B4",
   "text": "#FFFFFF",
   "dim": "#C9D4E2",
   "display": "Bitter",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 3 · Chatbot Workshop",
      "sub": "Your program asks. Somebody answers. — J2 · Lesson 3 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in, opening the class link from Google Classroom. The lesson does not open on today's work — it opens on the Do-Now, a short set of questions from the last two lessons that mark themselves as each pupil answers them. Nothing in it is graded and nothing about it is shown to the class.\n\nSAY: \"Log in, open the class link, and work through the warm-up on your own screen. When it hands you over to today's first card, stop and look up.\"\n\nWHY: it is revision, and it gives you a settled room to take the register in.\n\nWHEN TO MOVE: when most of the room is sitting on today's first card, stop everybody, eyes front, and go on."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Make a program stop and wait for somebody to type something.",
       "Keep what was typed, and use it later in the same program.",
       "Write a chatbot of your own, in your own words.",
       "Test somebody else's chatbot, and write down what you found."
      ],
      "notes": "SAY these as they are written. All four are things she will have DONE by the end of the hour, not things she will have heard about.\n\nWHY IT MATTERS: every program these pupils have written so far did exactly the same thing every time it ran. From today a program can do something different depending on what a person types into it. That is the whole hour in one sentence, and it is worth saying out loud.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The one new idea today",
      "bullets": [
       "A program can STOP in the middle and wait for a person.",
       "Whatever that person types is kept in a name, like any other value.",
       "The rest of the program can then use it.",
       "Nothing else about writing Python changes today."
      ],
      "notes": "SAY: \"There is one new idea today and everything else is what you already do. A program can stop halfway through, wait for somebody to type something, and then carry on using whatever was typed.\"\n\nDO NOT put the word input( ) on the board yet. The film shows it happening before it is named, and a pupil who has seen it happen understands the word when it arrives. Naming it here costs you that.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "How the hour is laid out",
      "bullets": [
       "A short film on your own screen, then three training builds.",
       "Then twelve minutes writing a chatbot that is yours.",
       "Then you swap: you test a partner's bot and they test yours.",
       "Two short screens at the end, and both are quick."
      ],
      "notes": "SAY it as written. Pupils work far better when they know the shape of the hour, and the Swap in particular is easier to run if the room already knows it is coming.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "Two things before we start",
      "bullets": [
       "Everything you write today is read by somebody else in this room.",
       "So write your bot's words the way you would speak to a person here.",
       "Nothing you type is marked for spelling.",
       "If your program stops with a red message, that is normal. Read the plain line underneath it."
      ],
      "notes": "SAY the first two as a pair, and mean them. The Swap is the reason: a pupil's own sentences will be read by a classmate within the hour, and saying so now is worth more than any rule said afterwards.\n\nSAY: \"If your program stops and Python puts up a message, that is not you being told off. Every one of those messages has a plain English line under it saying what to look at. Read that line.\"\n\nWHEN TO MOVE: straight on to the film slide, then let them go."
     }
    ]
   },
   {
    "id": "film",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The film — on your own screen",
      "bullets": [
       "It plays on your own computer, not on the board.",
       "It has no sound, so every word you need is written on the screen.",
       "It is in three parts, and the buttons underneath jump to any part.",
       "The film lasts just over four minutes. Watch it once, then move on to the next card."
      ],
      "notes": "WHERE THE CLASS IS: about to start the film on their own machines, headphones not needed.\n\nSAY: \"The film is on your screen, not mine. It has no sound at all, so you will not miss anything if the room is noisy. Just over four minutes. Watch it once and then keep going. Everything the film shows is written again on the cards after it, so you will not lose anything by moving on.\"\n\nWHAT THEY WILL SEE: a player with three buttons under it, named \"What a chatbot really is\", \"The program stops and waits\" and \"Reading the whole program\". A pupil can jump to any part while she is on this screen.\n\nDO NOT play it on the board. It is written to be read at each pupil's own pace, and reading it as a class removes the pausing that makes it work.\n\nWHILE IT RUNS: these four minutes are your chance to walk the room and check everybody is actually on it.\n\nWHEN TO MOVE: when most of the room is past it — the build cards explain themselves, so the stragglers can catch up there.",
      "shot": "film"
     }
    ]
   },
   {
    "id": "bench",
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — eyes front · The training builds",
      "bullets": [
       "Three builds, and they get harder as you go.",
       "The first one is already written: read it and run it.",
       "The second is in pieces and you put it in order.",
       "The third has gaps in it and you fill them in.",
       "Every one of them RUNS. If it stops, read the plain line under the red."
      ],
      "notes": "WHERE THE CLASS IS: film finished, eyes front. One minute here saves you ten walking the room.\n\nSAY: \"Three training builds, and they get harder. The first one is already written for you — read it, run it, and watch what happens when it asks you something. The second one is in pieces and you put the pieces in order. The third has gaps and you fill them.\"\n\nTHEN SAY: \"All three of them actually run. When you press RUN the program does what it says, including stopping and waiting for you.\"\n\nDO NOT walk anybody through build three from the front. It is the one that is marked, and it is meant to be worked out.\n\nWHEN TO MOVE: next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "What a build screen looks like",
      "bullets": [
       "The program is on the left. The console — where it talks — is on the right.",
       "RUN is at the bottom. Nothing happens until it is pressed.",
       "When the program asks a question, a box appears and the program waits.",
       "Type an answer, press the button, and the program carries on."
      ],
      "notes": "SAY it while the picture is up, pointing at each part. Most of the questions you will be asked in the next ten minutes are answered by this slide.\n\nWHAT THEY WILL SEE: the picture is the first build the moment its bot has asked its question — the program on the left, the conversation and the reply space on the right, and RUN switched off until the answer is sent.\n\nTHE ONE TO STRESS: the program WAITS. A pupil who does not realise the program has stopped on purpose thinks it has crashed.\n\nWHEN TO MOVE: send them in. Walk the room.",
      "shot": "asks"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "When Python stops",
      "shot": "console",
      "size": 15,
      "bullets": [
       "If Python stops, the console goes red and shows Python's own words.",
       "Under them is one line in plain English saying what to look at.",
       "Read that line first. It tells you which line of your program to check.",
       "A stopped run costs you nothing. Fix the line and press RUN again.",
       "The first build stops on purpose. The mistake is in there for you to find."
      ],
      "notes": "WHERE THE CLASS IS: about to press RUN on the first build, which has a mistake planted in it on purpose.\n\nSAY it with the picture up: \"When your program stops, this is what you see. Python's own words come first. The line under them is in plain English, and it tells you what to look at. Read that line first.\"\n\nWHAT THEY WILL SEE: the picture is the console after the first build's planted mistake — Python's own error words, and the plain line underneath. The two always appear together. The plain line is the one to point at.\n\nTHE ONE TO STRESS: a stopped run is not a failure and costs nothing. Build 1 stops on purpose — the wrong word is planted — so every pupil meets this screen in the first two minutes and knows what it means before she meets it on her own bot.\n\nTHE HELP THAT ACTUALLY HELPS — three questions, in this order: What did the console print? What did you want it to print? Which one line are you going to change? You do not need to know any Python to ask those, and they are worth more than an answer would be.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The lines are in the wrong order",
      "shot": "tray",
      "size": 15,
      "bullets": [
       "In Training build 3 you get the lines out of order. The order on the left is not a hint. You work out the correct order yourself.",
       "Click a line to move it into Your program, or drag it.",
       "Some lines have gaps in them. You type your own words into the gaps.",
       "To take a line back, press the button beside it that says Put this line back.",
       "RUN switches on as soon as there is at least one line in Your program."
      ],
      "notes": "WHERE THE CLASS IS: about to open the third training build, the one that carries the first badge.\n\nSAY it with the picture up, pointing at each part: \"The lines are on the left, and your program is on the right. The lines come up in a different order every time, so the order on the left is not a hint. You work out the correct order yourself.\"\n\nWHAT THEY WILL SEE: the picture is the third build before a line has been moved — the shuffled lines with their gaps, the empty program, and the RUN button still switched off.\n\nTHE ONE TO STRESS: the platform shuffles the lines afresh every time the card opens, for every pupil — the screen does not announce this, but it is true — so two neighbours see different orders, and the position of a line on the next desk tells her nothing. That is worth saying out loud, kindly, once.\n\nWHILE THEY WORK: a line can be added by clicking it instead of dragging it, which is worth saying to anyone struggling with the mouse. To take a line back she presses the button beside it that says Put this line back; clicking the line itself does nothing.\n\nWHEN TO MOVE: send them in. Walk the room."
     }
    ]
   },
   {
    "id": "mybot",
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — eyes front · Your own bot",
      "bullets": [
       "Twelve minutes. The bot is yours and every word in it is yours.",
       "It has to ask two things and use BOTH answers before it finishes.",
       "First, watch the film on the card called Your bot. It lasts just over two minutes.",
       "You can use the four ready-made lines on the card. The name on each line tells you what that line does. Using them is not cheating.",
       "Somebody in this room is going to read every word you write."
      ],
      "notes": "WHERE THE CLASS IS: the three training builds finished, eyes front. This is the biggest single block of the hour and the room needs to know what \"finished\" looks like before it starts.\n\nSAY: \"Twelve minutes. You are writing a chatbot and every word it says is yours. There are only two rules: it has to ask two things, and it has to use both answers before it finishes.\"\n\nTHEN SAY: \"There is a short film on that card and I want you to watch it first. It shows the two things people get stuck on.\"\n\nTHEN SAY, and say it plainly: \"Somebody else in this room is going to run your bot in about fifteen minutes and read every word of it. Write it for them.\"\n\nABOUT THE READY-MADE LINES: there are four, each named by the job it does, and a pupil who cannot start can click one and it lands in her program with the words still to change. Tell the room the ready-made lines are there, and that using them is not cheating — the words are still hers.\n\nWHEN TO MOVE: next slide, then twelve minutes of walking the room."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "First you plan",
      "shot": "plan",
      "size": 15,
      "bullets": [
       "You see the PLAN first. It shows the goal, the film, and the three jobs. The jobs are in the order you do them.",
       "Watch the film on the card before you type anything. It lasts just over two minutes.",
       "Press the button marked Start writing. The card turns into the page where you type."
      ],
      "notes": "SAY, with the picture up: \"The card starts by telling you what your bot has to do — three jobs, in order. There is a short film on it, and I want you to watch that first. When you press Start writing, the card turns into the page where you type, and those same three jobs move up to the top so you can see them the whole time.\"\n\nWHAT THEY WILL SEE: the picture is the PLAN face — the goal, the film, the three jobs, and the Start writing button. Nothing can be typed on this face, and that is deliberate: she reads what the bot has to do before she can start.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Then you type",
      "shot": "bench",
      "size": 15,
      "bullets": [
       "Your three jobs sit along the top of the page.",
       "You type in the black space underneath. There is room for as many lines as you need.",
       "Four ready-made lines sit under the black space. The name on each line tells you what that line does. Click one and it lands in your program.",
       "The three jobs tick only after you press RUN. Each job ticks if your bot really does that job."
      ],
      "notes": "SAY, with the picture up, pointing at each part: \"Your three jobs are along the top. You type in the black space underneath. The four ready-made lines are under it, and clicking one puts it into your program.\"\n\nWHAT THEY WILL SEE: the picture is the page where she types, before a character has been typed — the three jobs along the top, the empty box, and the four ready-made lines under it.\n\nTHE ONE TO STRESS: the three jobs are not read off her program. They watch her program while it RUNS. So a pupil who has written the right thing but not pressed RUN still sees \"not checked yet\" beside every job, and that is correct rather than broken.\n\nIF SHE ASKS why it will not tick: \"Have you run it since you changed it?\" answers most of it.\n\nABOUT THE READY-MADE LINES: using them is not cheating — the words are still hers to change.\n\nThe card deliberately shows one thing at a time. The conversation and the console are not on the page when she arrives. They appear when she presses RUN — the console first, saying it is running, and the conversation the first time her bot asks something.\n\nWHEN TO MOVE: send them in."
     }
    ]
   },
   {
    "id": "swap",
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "3",
      "heading": "STOP — eyes front · The Swap",
      "bullets": [
       "You are about to be given a partner. The website chooses.",
       "You are not told who they are, and they are not told who you are.",
       "You each get a call sign — Spanner 7, Chisel 3 — and that is what you are.",
       "You run their bot. They run yours. Then you each write a short report.",
       "The report goes to them. Write the one you would want back."
      ],
      "notes": "WHERE THE CLASS IS: bots written, eyes front. THIS SLIDE IS THE ONE TO SLOW DOWN ON, especially the first time you run a paired activity.\n\nSAY: \"In a moment the website is going to pair you with somebody else in this room. You do not choose, and I do not choose — it pairs whoever is ready at the same time.\"\n\nTHEN SAY: \"You are not told who your partner is and they are not told who you are. You are each given a call sign instead — you might be Spanner 7 and they might be Chisel 3. The screen tells you yours. Use it.\"\n\nTHEN SAY: \"You run their bot, they run yours, and then you each write a short report back. Write the report you would want to get.\"\n\nWHY NO REAL NAMES: an honest report is much easier to write, and much easier to read, when neither pupil knows whose it is. Say that out loud — pupils find it reassuring rather than strange.\n\nIF THE CLASS IS AN ODD NUMBER: the website holds the last three pupils and puts them in one group of three, so nobody is left waiting for a partner who is not coming. You do not have to do anything.\n\nIF SOMEBODY IS STILL WAITING: they are not stuck, and they do not need you. A cartoon chatbot called Fred keeps them company, and after a short wait the screen itself offers \"Test my own bot instead\" — which takes that pupil through the whole Swap alone, on their own bot, badge included. The same offer appears for a pupil whose partner's bot never arrives. Nothing on this screen needs a teacher to release it, which is what makes it safe on a cover day.\n\nWHEN TO MOVE: next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "While you wait",
      "shot": "wait",
      "size": 15,
      "bullets": [
       "You might have to wait for a partner. Nothing is wrong: stay on this screen.",
       "While you wait, a cartoon chatbot called Fred keeps you company. Talk to him if you like.",
       "The moment somebody is ready, the screen changes by itself.",
       "Have you been waiting a while? The screen offers you a button to test your own bot instead."
      ],
      "notes": "WHERE THE CLASS IS: bots finished at different times, so pupils reach the Swap at different times — the first ones through will wait.\n\nSAY it with the picture up: \"If you get this screen, you are in the queue and nothing is wrong. The website pairs whoever is ready at the same time. Fred is there to talk to while you wait.\"\n\nWHAT THEY WILL SEE: the picture is the waiting card, with Fred on it. Fred is a chatbot, and the card says so — he is not a pupil.\n\nIF SOMEBODY IS STILL WAITING: they do not need you. After a longer wait the screen itself offers \"Test my own bot instead\", which takes that pupil through the whole Swap alone, on her own bot, badge included. Nothing on this screen needs a teacher to release it.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "You have a partner",
      "shot": "matched",
      "size": 15,
      "bullets": [
       "This card appears the moment the website has found you a partner.",
       "The screen tells you your partner's call sign. It also tells you what you are called on their screen.",
       "Real names stay secret — theirs and yours. Keep them out of anything you type.",
       "Press Start the Swap. Your bot goes to them, and theirs comes to you."
      ],
      "notes": "SAY it with the picture up: \"This is the card you get when you have a partner. It tells you their call sign and yours. That is the only name either of you sees. Press Start the Swap.\"\n\nWHAT THEY WILL SEE: the picture is the PARTNER FOUND card, with two call signs on it — hers, and her partner's. The names on the picture are examples: every pair gets its own.\n\nTHE ONE TO STRESS: real names stay out of everything typed, including her own. You can see who is paired with whom on the Live tab, by call sign with real names in brackets.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "What the Swap looks like",
      "bullets": [
       "First you are in the tester's seat: their bot runs on your screen, exactly as they wrote it.",
       "You answer its questions like anybody would.",
       "When their bot has finished, the button marked Write the report turns on.",
       "There are two spaces: one for a thing that worked, and one for a thing you would change.",
       "Then you swap seats. They test your bot while you watch every line, and their report on YOUR bot comes back to you."
      ],
      "notes": "SAY, with the picture up: \"First you are the tester. Your partner's bot runs on your screen. Answer it like anybody would, and when it has finished, write the report.\"\n\nWHAT THEY WILL SEE: the picture is the tester's seat — a partner's bot running on her screen, mid-conversation, with the reply space waiting for her answer.\n\nTHE ONE TO STRESS: they are TESTING, not marking. The report is two short spaces, one sentence in each: one thing that worked, and one thing they would change. It is not a grade, and there is no score anywhere on the screen.\n\nTWO WAITS THAT ARE NOT FAULTS: when a pupil presses Send my report, the screen says \"Sending your report…\" for a moment while it travels. Then she waits for her partner's report about her bot, which arrives a few seconds after her partner presses Send my report. Neither wait is a freeze.\n\nWHAT YOU CAN SEE, on your own screen: open the class link yourself and sign in with your staff account — the same address the pupils use opens the teacher's view for a staff login. Click its Live tab. The Pairing panel there shows who is paired with whom, by call sign with real names in brackets, and its Channel button opens what a pair has actually sent each other. Use it if you need it — and tell the class it exists. A pupil who knows that the teacher can read the messages writes a better report.\n\nWHEN TO MOVE: send them in. This runs about eleven minutes.",
      "shot": "tester"
     }
    ]
   },
   {
    "id": "finishing",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The last two screens",
      "bullets": [
       "First a screen of three extra jobs. They are optional and none of them is marked.",
       "Then one question about what input( ) does. That one IS marked.",
       "You are told whether you were right, and why, at the very end.",
       "Then How did it go? — two ratings and a private line to me.",
       "Nobody leaves without finishing that one."
      ],
      "notes": "SAY: \"One marked question at the end. You are told whether you were right, and why, at the very end of the lesson — after the How did it go? screen.\"\n\nABOUT THE COMMENT BOX on the How did it go? screen: it goes to you and to nobody else. Pupils use it properly when they are told that plainly.\n\nWHAT THEY WILL SEE: the picture is the extra-jobs screen — three jobs, none of them ticked, and the button at the bottom that carries her straight on.\n\nEXTRA JOBS: every pupil lands on the extra-jobs screen after the Swap — it is not a reward for finishing early. There are three of them, they are worth no points at all, nothing there is marked or saved, and there is a button to carry straight on. Say so — a pupil who thinks she is missing marks will rush the ones that matter.\n\nWHEN TO MOVE: straight on to the closer.",
      "shot": "extras"
     }
    ]
   },
   {
    "id": "closer",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Finish How did it go? Nobody leaves without it.",
       "Sign out every time. Anything the next person does looks like you.",
       "Your bot is saved. It will still be there next lesson."
      ],
      "notes": "SAY the sign-out line every lesson without exception. On shared C2k machines it is the single habit that matters most.\n\nSAY: \"Your bot is saved. You do not need to write it down or email it to yourself.\"\n\nLAST THING: if the room has been noisy about the Swap, it is worth one sentence — \"the reports you wrote each other were better than I expected\" — said honestly. It sets up the next paired lesson."
     }
    ]
   }
  ]
 },
 "j2-04": {
  "id": "j2-04.deck",
  "lesson": "j2-04",
  "driveFileId": "1FF3ROyTXsO5g559mAuNj3PLY4FAdeF0q6PLkk1K1dWw",
  "year": "j2",
  "deckName": "KS3 DT · J2 Lesson 4 — Adventure Engine (Teacher Deck)",
  "theme": {
   "id": "workshop-slate",
   "name": "The Workshop",
   "ground": "#1E2630",
   "panel": "#2B3644",
   "accent": "#FFC15E",
   "accent2": "#5FD6B4",
   "text": "#FFFFFF",
   "dim": "#C9D4E2",
   "display": "Bitter",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 4 · Adventure Engine",
      "sub": "Your program chooses what happens next. — J2 · Lesson 4 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in, opening the class link from Google Classroom. The lesson does not open on today's work — it opens on the Do-Now, a short set of questions from the last three lessons. The questions mark themselves as each pupil answers them, but nothing in it counts, and nothing about it is shown to the class.\n\nSAY: \"Log in, open the class link, and work through the Do-Now questions on your own screen. When they hand you over to today's first card, stop and look up.\"\n\nWHY: it is revision, and it gives you a settled room to take the register in.\n\nWHEN TO MOVE: when most of the room is sitting on today's first card, stop everybody, eyes front, and go on."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Write an if line and an else line, so your program does one thing or the other.",
       "A road is one thing that can happen next in the story. Add a third road with the word elif, so your program can do a third thing.",
       "Test your room — the piece of the story you write — by trying every word a player could type, not just the one you expect.",
       "Write one room of a text adventure. A text adventure is a story that a program tells you one piece at a time, and a room is one piece of it. Then play through the rooms your classmates wrote."
      ],
      "notes": "SAY these as they are written. All four are things each pupil will have DONE by the end of the hour, not things she will have heard about.\n\nWHY IT MATTERS: every program these pupils have written so far ran its lines from the top to the bottom and did the same thing every time. From today a program can read what a person typed and then decide which lines to run. That last sentence is the whole hour, and it is worth saying out loud.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The one new idea today",
      "bullets": [
       "Every program you have written runs its lines from the top to the bottom, the same every time.",
       "Today your program reads what the player typed, and then it CHOOSES which lines to run.",
       "The line that chooses is a fork. The fork is the line that starts with if.",
       "Nothing else about writing Python changes today."
      ],
      "notes": "SAY: \"There is one new idea today and everything else is what you already do. Your program reads what the player typed, and then it chooses which lines to run. The line that does the choosing is called a fork, and it starts with the word if.\"\n\nDO NOT explain elif or else yet, and do not write either word up. The objectives slide named elif; leave it at the name. The film shows both of them working before it names them. In the film, each thing that can happen next is called a road. A pupil who has watched one road run in the film understands each word when the film names it. Explain the words now, and you take that understanding away.\n\nWHEN TO MOVE: straight on.",
      "shot": "briefing"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "How the hour is laid out",
      "bullets": [
       "First you watch a short film on your own screen. It has no sound.",
       "Then you do three training builds. You fix a room, you put a room in order, and you add a road to a room.",
       "Then you write your own room: a place in this school, one question, and two roads.",
       "Then you play the class adventure: five rooms, one after another, written by your classmates."
      ],
      "notes": "SAY it as written. Pupils work far better when they know the shape of the hour, and the last line is the one to land: the room each pupil writes is not an exercise, it goes into an adventure the whole class plays.\n\nTHE SETTING, said once: the adventure is set in this school after the bell has gone — everybody has gone home, the doors are still open, and odd things happen. Every pupil writes ONE room of it.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "Four things before we start",
      "bullets": [
       "Your room goes into the class adventure with a NUMBER on it. Your name is never shown.",
       "When you press RUN, your room really runs. If it stops, read the plain line under what Python said.",
       "Every hint is free. The grey button that says Show me the shape never costs a point.",
       "The website checks every road of your room before your room joins the adventure."
      ],
      "notes": "SAY the first one and mean it: nobody in the class will know which room is whose, and that is deliberate — a room stands on what happens in it, not on who wrote it.\n\nSAY the second one as a rule for the whole hour: when a program stops, the console (the panel that shows what the program printed) shows what Python said and one plain line underneath it. The plain line is written for an eleven-year-old, and it nearly always tells her the fix.\n\nTHE LAST ONE: the website plays each pupil's room three times before it will publish it — once with each of the two words the room offers, and once with a word nobody planned for. The screen calls this the path check. If the room breaks on any of the three plays, the pupil is shown which one. Say this now, so that the path check is expected when it appears and not a surprise.\n\nWHEN TO MOVE: send them into the opening card. It says the same things on their own screens, it plays one room of the adventure at the bottom, and its button reads Start the film."
     }
    ]
   },
   {
    "id": "film",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The film — on your own screen",
      "shot": "film",
      "bullets": [
       "It has no sound. Every word you need is written on the screen.",
       "It is in three parts. The three buttons under the film jump to each part.",
       "The middle part is the one to watch twice: a program with a fork in it, choosing a road.",
       "When the film finishes, press Done watching."
      ],
      "notes": "WHERE THE CLASS IS: about to start the film on their own screens. Nothing to cue up at the front.\n\nSAY: \"It is silent, and it is in three parts. The middle part has the new idea in it. Watch for a signpost with a lamp on it. The lamp lights up when the word in the box matches the word on the signpost, and then the road under it runs. When the film finishes, carry on to the next card.\"\n\nWHAT THEY WILL SEE: the picture is the film card with its three chapter buttons — A room of a text adventure, The fork: if, elif and else, Reading a whole room.\n\nWHILE THEY WATCH: circulate. A pupil who says the film will not play carries on to the next card, which says everything the film shows in writing — the card itself tells her so.\n\nWHEN TO MOVE: when most of the room has finished the film, stop everybody for the next slide."
     }
    ]
   },
   {
    "id": "training",
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — eyes front · The training builds",
      "bullets": [
       "Three builds, and they get harder as you go.",
       "The first one is already written. Run it, read what Python says, and fix the fork line.",
       "The second is a room in pieces, and you put it in order.",
       "The third has one road written, and you add the other two.",
       "The first and the third training builds are real programs. They run when you press RUN. If one stops, look under what Python said. There is a line there in plain words. Read that line."
      ],
      "notes": "WHERE THE CLASS IS: film finished, eyes front. One minute here saves you ten walking the room.\n\nSAY: \"There are three training builds, and they get harder. The first one is already written for you: it is the canteen room from the opening card, with one symbol wrong in it on purpose. Press RUN, read what Python says, and put it right. The second one is a room in eight pieces, and you put them in order. The third has one road done, and you add the other two.\"\n\nTHEN SAY: \"The first and the third really run. When you press RUN, the room asks you a question and waits for you to type, exactly as your chatbot did last lesson.\"\n\nDO NOT walk anybody through the third build from the front. It earns the first badge, and it is meant to be worked out.\n\nWHEN TO MOVE: next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "When Python stops",
      "shot": "console",
      "bullets": [
       "Press RUN my room on the first build and it stops. That is on purpose.",
       "The console shows what Python said, in red.",
       "Under it is one line in plain English, saying what to look at.",
       "The fork line asks a question with TWO equals signs. One equals sign puts something into a box (a variable).",
       "Fix the line, press RUN my room again, and type trolley when the room asks."
      ],
      "notes": "WHERE THE CLASS IS: about to press RUN on the first build, which has a mistake planted in it: the fork line has one equals sign where it needs two.\n\nSAY it with the picture up, pointing at the red and then at the line under it: \"When you press RUN, Python stops on the fork line. The red is exactly what Python said. The line under it is in plain English, and it tells you what to look at. A fork asks a question, and a question takes two equals signs.\"\n\nWHAT THEY WILL SEE: the picture is the first build after RUN — the room's lines above, and the console underneath with Python's message in red and the plain line under it.\n\nTHE ONE TO STRESS: nothing is lost when a program stops. The lines stay where they are and RUN can be pressed as often as it takes.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "A room in pieces",
      "bullets": [
       "Training build 2 gives you the eight lines of a working room, out of order.",
       "The place comes first, then the question. The fork cannot check an answer nobody has given yet.",
       "Each road has its own door line, pushed in under it.",
       "Click a line to move it into Your program, or drag it. Press Put this line back to send one back.",
       "You get one go. Afterwards the screen shows you the order that works."
      ],
      "notes": "WHERE THE CLASS IS: the first build fixed, about to open the second.\n\nSAY: \"Eight lines of a working room, out of order. Think about what has to come first: the room cannot check an answer before it has asked the question. And a door line belongs to the road above it, so it is pushed in under that road.\"\n\nWHAT THEY WILL SEE: the lines in a column on the left, headed The lines, and the order they build on the right, headed Your program. A line moves across when it is clicked or dragged, and the button beside it that says Put this line back sends it back.\n\nTHE ONE TO STRESS: one go. The screen shows the working order afterwards whether the pupil got it right or not, so a wrong go still teaches.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "Add a road, then the path check",
      "shot": "pathcheck",
      "bullets": [
       "Training build 3 has one road already written, and those lines cannot be moved.",
       "You add the second road with elif, and the road for anything else with else.",
       "Two of the lines you are given are mistakes on purpose. Leave those where they are.",
       "When you press RUN my room, the website plays your room three times and shows you a table: the path check.",
       "Each row is one play: what the player typed, what the room said, and which door they went through."
      ],
      "notes": "WHERE THE CLASS IS: about to open the third build, the one that earns the first badge.\n\nSAY it with the picture up, pointing at the table: \"This is the path check. When you press RUN, the website plays your room three times — once with each word that has a road of its own, and once with a word nobody planned for. Each play gets one row. The last column is the door the player went through. If it says no door, the road for that word has no door line, and the adventure would have nowhere to go.\"\n\nWHAT THEY WILL SEE: the picture is the path check as the website draws it after a run: three rows, the word typed, what the room said, and the door.\n\nTHE ONE TO STRESS: the third play uses a word that is not in the question. That is what else is for: it catches everything else, so nobody gets stuck.\n\nDO NOT walk the class through Build 3 from the front of the room. They do it themselves.\n\nWHEN TO MOVE: send them in. Walk the room."
     }
    ]
   },
   {
    "id": "myroom",
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — eyes front · Your room",
      "bullets": [
       "You each write one room. It is set in this school, after the bell has gone.",
       "Your room has a place, one question, and two roads the player can take.",
       "Decide your two words first. The question must SAY them.",
       "Put a door line on every road. If a road has no door line, the adventure cannot move on.",
       "The card lists five jobs your room has to do. When all five say done, you publish your room. It joins the class adventure with a number on it, not your name."
      ],
      "notes": "WHERE THE CLASS IS: the three training builds are finished, and eyes are front. This is the biggest block of the hour and the STOP slide is worth the minute.\n\nSAY: \"Now you write your own room. Pick a place in this school. Decide the two words the player can type before you write anything. Then write one question — it has to say those two words. Write two roads, one for each word, and a road for anything else. Every road ends with a door line.\"\n\nTHEN SAY: \"The card opens on a plan with the five jobs your room has to do. Read it, type your two words, then press Start writing. The short film on that card shows a room being written and what the path check tells you.\"\n\nTHE ONE TO STRESS: nobody's name goes on a room. When a room is published it gets a number, and that is all anybody sees.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "First you plan",
      "shot": "plan",
      "bullets": [
       "The card starts with a plan. The plan lists the five jobs your room has to do, in order. A short film is on the card too.",
       "Under the plan are two boxes for your two words. Type them before you start.",
       "The website uses your two words to test your room, so the question must say them.",
       "Then press Start writing."
      ],
      "notes": "SAY, with the picture up: \"The card starts with a plan. It lists five jobs, in order. One: say where the player is, and ask one question that says your two words. Two: a road for your first word. Three: a road for your second word. Four: a door for anything else. Five: the two roads tell different stories. Under the plan are two boxes. Type your two words into them before you press Start writing.\"\n\nWHAT THEY WILL SEE: the picture is the card — the five jobs, the film, the two word boxes, and the Start writing button.\n\nTHE ONE TO STRESS: the two words are not decoration. The website plays the room with each of them, and the first of the five jobs checks that the question says them. If the question does not say them, the first job stays at not yet.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "Then you type",
      "shot": "bench",
      "bullets": [
       "Your two words are pinned above the black space where you type.",
       "The five jobs are listed across the top. Each one says not yet until your room really does it.",
       "Beside the black space are ready-made lines. Click one, then change its CAPITAL words.",
       "There is a button that says Put the shape in for me. It puts the whole shape into your room, and every CAPITAL word is still yours to change."
      ],
      "notes": "SAY, with the picture up, pointing at each part: \"Your two words are pinned at the top so you cannot forget them. The five jobs are across the top and every one says not yet. The black space is where you type. Beside it are ready-made lines: click one, it goes in where your cursor is, and you change the words in capitals.\"\n\nWHAT THEY WILL SEE: the picture is the typing screen before anything has been typed — the pinned words, the five jobs all saying not yet, the empty black space, and the ready-made lines beside it.\n\nTHE ONE TO STRESS: a job ticks only when the pupil presses RUN my room and the room really does that job. Typing the line is not enough; running it is.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The path check, and Publish",
      "bullets": [
       "Press RUN my room and the website plays your room three times: your first word, your second word, and banana.",
       "The path check appears under the five jobs. If a row says no door, the road for that word has no door line. The road for a word you did not plan for is the else road.",
       "After a run, look under the line that says whether your room works. Every job that still says not yet is listed there again, with what to fix.",
       "When all five jobs say done, the Publish button wakes up.",
       "Publish sends your room into the class adventure. You are told its number."
      ],
      "notes": "SAY: \"Press RUN my room, and the website plays your room three times: once with each of your words, and once with banana — a word nobody planned for. The path check appears under the console, and each play gets one row. If a row says no door, the road for that word has no door line. When all five jobs say done, the Publish button wakes up. Press it, and your room is in the adventure, with a number.\"\n\nWHAT THEY WILL SEE: after a run, the path check table under the console, the five jobs ticking as the room does them, and — when all five are done — the Publish my room to the class adventure button switching on.\n\nTHE ONE TO STRESS: a room that is published and then changed has to be published again. The screen says so.\n\nWHEN TO MOVE: send them in. This runs about fifteen minutes. Walk the room. The question that unsticks almost everybody is: what does the path check say in its last column?"
     }
    ]
   },
   {
    "id": "adventure",
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "3",
      "heading": "STOP — eyes front · The class adventure",
      "bullets": [
       "You play five rooms, one after another. They come from the rooms this class wrote.",
       "Read the room, then type one of the words it offers you.",
       "The door sends you into another room. It could be one you have never seen, or it could be your own.",
       "Play it all the way to the end. The badge is for playing all five.",
       "Play again for a different path."
      ],
      "notes": "WHERE THE CLASS IS: rooms published, eyes front. Pupils will arrive here at different times, and that is fine — the adventure plays on each pupil's own screen.\n\nSAY: \"If you published your room, it is in. Now you play: five rooms, one after another, chosen from the rooms this class wrote. Read the room, type one of the words it offers, and the door takes you somewhere else. Nobody's name is on any room. Play all five — that is what earns the badge — and then play again for a different path.\"\n\nTHE ONE TO STRESS: a room that is not working is skipped by the screen itself, and the adventure moves on. Nobody is held up by a broken room.\n\nWHEN TO MOVE: next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "Playing a room",
      "shot": "play",
      "bullets": [
       "The strip at the top says which room you are in, and how many rooms are in the adventure.",
       "The room tells its story, then asks its question. You type a word and press Send.",
       "The door line is shown as a note: You go through door A.",
       "Then the next room loads. Read it from the top: it is somebody else’s room."
      ],
      "notes": "SAY, with the picture up: \"The strip at the top tells you which room you are in. The room tells its story, asks its question, and waits. Type one of the words it offers and press Send. The door line comes up as a note, and then the next room loads — somebody else's.\"\n\nWHAT THEY WILL SEE: the picture is one room playing — the strip at the top, the room's lines, the player's word, and the door note.\n\nTHE ONE TO STRESS: type one of the words the room offers. Anything else goes down the room's anything-else road, which is allowed, but the story is better if you play along.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The end, and the way on",
      "shot": "end",
      "bullets": [
       "After five rooms the screen says THE END and lists the rooms you went through.",
       "Your first whole adventure earns the badge.",
       "Press the Play again button, and you take a different path through the rooms in the class adventure.",
       "To move on, press the button that says Finish the adventure and carry on with the lesson."
      ],
      "notes": "SAY: \"After five rooms you reach the end, and the screen lists the rooms you went through. Your first whole adventure earns the badge. Play again if there is time — it takes a different path — or press the button that carries you on.\"\n\nWHAT THEY WILL SEE: the end card — THE END, the list of room numbers, Play again, and Finish the adventure and carry on with the lesson.\n\nTHE ONE TO STRESS: if a pupil tries to leave before the fifth room, the screen asks her first, and leaving early earns no badge. The screen says so.\n\nWHEN TO MOVE: send them in. This runs about ten minutes."
     }
    ]
   },
   {
    "id": "finishing",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The end of the lesson",
      "shot": "extras",
      "bullets": [
       "There is one marked question at the end. Your teacher sees how the class did on it.",
       "Then you put five lines of a fork in order. You get one go, and the working order is shown afterwards.",
       "Then you do the How did it go? screen. Everybody does it.",
       "Before those, you get a screen with four extra jobs on it. None of them is marked, and none of them is saved.",
       "Nearly time up? The button at the bottom of that screen carries you straight on."
      ],
      "notes": "SAY: \"There is one marked question at the end. Then there is a short ordering puzzle, and you get one go at it. Then comes the screen that asks how the hour went — everybody does that one, because it is how your teacher hears from the whole class.\"\n\nWHAT THEY WILL SEE: the picture is the extra jobs screen — four jobs, none of them marked — with the button at the bottom that says Is the hour nearly up? Click here to finish the rest of the lesson.\n\nTHE ONE TO STRESS: the extra jobs are for pupils with time. Nobody is held up by them; the button at the bottom carries everybody on.\n\nWHEN TO MOVE: when the room is on the last screens, move to the closing slide."
     }
    ]
   },
   {
    "id": "closer",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Finish the How did it go? screen. Nobody leaves until it is done.",
       "Sign out every time. If you do not, anything the next person does will look as if you did it.",
       "Your room is saved, and it stays in the class adventure."
      ],
      "notes": "SAY the sign-out line every lesson without exception. On shared C2k machines it is the single habit that matters most.\n\nSAY: \"Your room is saved and it stays in the adventure. You do not need to write it down.\"\n\nLAST THING: if a pupil landed in her own room while playing, she will want to tell you. Let her — it is the best evidence the hour worked."
     }
    ]
   }
  ]
 },
 "j2-05": {
  "id": "j2-05.deck",
  "lesson": "j2-05",
  "driveFileId": "1OofcGuqL-qmigRTxhiKpA1nx_Sx0de-iQwdSwXVtaX4",
  "year": "j2",
  "theme": {
   "id": "workshop-slate",
   "name": "The Workshop",
   "ground": "#1E2630",
   "panel": "#2B3644",
   "accent": "#FFC15E",
   "accent2": "#5FD6B4",
   "text": "#FFFFFF",
   "dim": "#C9D4E2",
   "display": "Bitter",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J2 Lesson 5 — Loop Machines (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "search",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 5 · Loop Machines",
      "sub": "J2 · Lesson 5 of 17",
      "notes": "WHERE THE CLASS IS: the class is coming in, logging in and opening the class link. The lesson opens on the Do-Now. This is three questions from earlier lessons, and they mark themselves. Take the register while the class works on it.\n\nSAY: \"Today is Lesson 5, Loop Machines. Log in, open the class link, and work through the three questions. When they are done, stop and look up.\"\n\nDO NOT describe what comes after the Do-Now. What pupils meet on screen is meant to be a surprise, so say nothing about it beyond these slides."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "Today you meet loops",
      "bullets": [
       "A loop makes the computer do the same job many times.",
       "You write the job once, then say how many times.",
       "You will also meet a counter called i. You will also meet three bugs, which are mistakes in a program."
      ],
      "notes": "SAY these as they are written. Do not explain loops now: the lesson explains each idea just before you use it."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Headphones on",
      "bullets": [
       "Sound is part of this lesson. Put your headphones on now.",
       "The lesson works with the sound off too. Every sound is shown as a picture on the screen.",
       "Sound turns on the first time you click a button. Until then, nothing makes a sound."
      ],
      "notes": "SAY: \"Headphones on now, please. Sound is part of today. If you have no headphones, everything still works with the sound off.\""
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "On your own",
      "bullets": [
       "You work on your own screen at your own speed. You do not wait for anyone, and no one waits for you.",
       "Every program you type really runs. If it is wrong, the screen tells you what it did and what to change.",
       "If you need to leave the room, click Pause at the bottom left of your screen. It stops everything."
      ],
      "notes": "SAY: \"Today you work on your own, at your own speed. Every program you type really runs. If your program is wrong, the screen tells you what it did and what to change. If you need to leave the room, click Pause before you go.\""
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Read every screen",
      "bullets": [
       "Every screen tells you one thing. Read it, then click Next.",
       "When it says type, type all the lines. Then click Run.",
       "If something goes wrong, read the yellow sentence. It tells you the fix."
      ],
      "notes": "SAY: \"Read before you type. You see the next screen only when you click Next.\""
     }
    ]
   },
   {
    "id": "story",
    "chunk": "search",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "Click Start the hour on your screen",
      "bullets": [
       "Open the class link and click Start the hour.",
       "If you need to leave the room, click Pause at the bottom left of your screen.",
       "If your screen says “Running out of time”, finish the chapter you are on and click Home."
      ],
      "notes": "SAY it once: \"Open the class link and click Start the hour. If you need to leave the room, click Pause. If your screen says “Running out of time”, finish the chapter you are on and click Home.\"\n\nTHEN: say nothing until the last screens. Walk around the room. A stuck pupil's screen names the fix in one sentence. After two wrong tries it circles the exact lines on the pupil's screen. A pupil who is quiet and typing is working."
     }
    ]
   },
   {
    "id": "finishing",
    "chunk": "exit",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The last screens",
      "bullets": [
       "First you answer five questions. Then you fill in the screen called “How did it go?”",
       "If there is time, you can do the part called Free flight. You can keep going until the bell."
      ],
      "notes": "SAY: \"At the end there are five questions, then the screen called How did it go? Everybody does both. If there is time after that, you can use Free flight until the bell.\""
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "close",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Finish the screen called “How did it go?” Nobody leaves until it is done.",
       "Sign out before you leave the computer.",
       "Your place is saved. Do not tell other classes what happens in the story. They have not played it yet."
      ],
      "notes": "SAY the sign-out line every lesson without exception. On shared C2k machines it is the single habit that matters most. Remind them to keep today a surprise for other classes."
     }
    ]
   }
  ]
 },
 "j2-06": {
  "id": "j2-06.deck",
  "lesson": "j2-06",
  "driveFileId": "1nCs5vC7Tq9caDPHTGKCg2sEAAjWuaCr3M7GN1uQjDNM",
  "year": "j2",
  "theme": {
   "id": "workshop-slate",
   "name": "The Workshop",
   "ground": "#1E2630",
   "panel": "#2B3644",
   "accent": "#FFC15E",
   "accent2": "#5FD6B4",
   "text": "#FFFFFF",
   "dim": "#C9D4E2",
   "display": "Bitter",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J2 Lesson 6 — Festival Planner (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "headliner",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "The Headliner",
      "sub": "Today you make a computer do your sums for you. When one number changes, it redoes every sum on its own. People use spreadsheets to plan parties, trips and whole festivals.",
      "notes": "WHERE THE CLASS IS: the class is coming in, logging in and opening the class link. The lesson opens on the Do-Now: five questions from earlier lessons that mark themselves. Take the register while the class works on it.\n\nSAY: read the sentences on the slide aloud, once, then stop. Say nothing about what happens on screen. The hour is a surprise."
     },
     {
      "kind": "objectives",
      "bg": "section",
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
      "kind": "bullets",
      "bg": "section",
      "heading": "Headphones on",
      "bullets": [
       "The hour has sound. Put your headphones on now.",
       "No headphones? Press the speaker button to turn sound off.",
       "Every sound also has its words on the screen. With the sound off, you can still read every word."
      ],
      "notes": "SAY: headphones on. If you have none, turn the sound off with the speaker button."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "On your own",
      "bullets": [
       "You work through your own screens at your own pace.",
       "Stuck? Press Give me a hint. The last hint shows the exact sum.",
       "Hints never cost you anything."
      ],
      "notes": "SAY: this is your own hour. Stuck means press the hint button, not put your hand up."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Read every screen",
      "bullets": [
       "Every screen says what to do and when it is done.",
       "The strip at the top shows which part you are in.",
       "Lost? Read the screen again from the top."
      ],
      "notes": "SAY: nothing on these screens is decoration. Read every line."
     }
    ]
   },
   {
    "id": "story",
    "chunk": "headliner",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "Start now",
      "bullets": [
       "Open the link and sign in with your school account.",
       "Start with the five warm-up questions.",
       "When a screen says Finish, you are done."
      ],
      "notes": "SAY: go. Leave the deck on this slide for the rest of the hour."
     }
    ]
   },
   {
    "id": "finishing",
    "chunk": "exit",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The last screens",
      "bullets": [
       "When you reach the badges, you are nearly finished.",
       "You answer five last questions about today. Then you fill in a short page about how it went.",
       "Press Finish. Everything you made is saved."
      ],
      "notes": "SAY: when you see your badges, you have about ten minutes left. Finish the last questions."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "close",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Your work is saved. You have nothing to print.",
       "Finished early? The last screen offers more to try."
      ],
      "notes": "SAY: everything is saved. See you in a fortnight."
     }
    ]
   }
  ]
 },
 "j2-07": {
  "id": "j2-07.deck",
  "lesson": "j2-07",
  "driveFileId": "1hAYXTd5vNyNL21vA730dsSP_f17L_crmKaALq9Zb7DA",
  "year": "j2",
  "theme": {
   "id": "workshop-slate",
   "name": "The Workshop",
   "ground": "#1E2630",
   "panel": "#2B3644",
   "accent": "#FFC15E",
   "accent2": "#5FD6B4",
   "text": "#FFFFFF",
   "dim": "#C9D4E2",
   "display": "Bitter",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J2 Lesson 7 — Chart Crimes (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "hour-first",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Chart Crimes",
      "sub": "You learn how a chart can tell the truth, and how one can mislead you.",
      "notes": "WHERE THE CLASS IS: the class is coming in, signing in and opening the class link. The lesson opens with one chart and a slider to drag. Then come five warm-up questions from earlier lessons. They mark themselves. Take the register while the class works.\n\nSAY: log in, open the class link and follow your screen."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Today: how a chart can trick you, and how to make an honest one",
      "bullets": [
       "A chart can use true numbers and still mislead.",
       "You learn three tricks to look for.",
       "You learn three kinds of chart and what each one is for."
      ],
      "notes": "WHEN: once most of the class has dragged the slider on the first chart.\n\nSAY: read the three lines aloud. Do not explain them now. The four parts teach them one at a time."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour runs",
      "bullets": [
       "Two minutes on one chart, then five warm-up questions.",
       "Work through four parts in order. Nothing is timed.",
       "Then try more activities, in any order.",
       "Last, answer five end questions."
      ],
      "notes": "WHEN: once the warm-up questions are under way.\n\nSAY: nothing in the four parts is timed, and a wrong answer loses you nothing. If an answer is wrong, the screen says so and you try again. If you are stuck, click Stuck? Show me. It shows you what to do."
     }
    ]
   },
   {
    "id": "parts",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Spot the trick",
      "bullets": [
       "Look at where the scale starts.",
       "Count what is on the chart against the table.",
       "Check the shapes are the right size."
      ],
      "notes": "WHERE THE CLASS IS: the warm-up questions are done and pupils are judging four newsletter charts.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: check each chart against its table of real numbers. Some charts may be fair."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Make it lie",
      "bullets": [
       "A scale that does not start at 0 makes a small gap look big.",
       "Two bars show 70 and 80. The scale starts at 60.",
       "The 80 bar looks twice as tall.",
       "From 0, the two bars are nearly level.",
       "Hiding some hours on a line chart can change the story."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Spot the trick.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: the numbers on the chart are true. Only the picture is false. That is how a chart lies."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Pick the chart",
      "bullets": [
       "Bar: separate things.",
       "Line: change over time.",
       "Pie: parts of one whole."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Make it lie.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: ask what the numbers are before you choose. Separate things, change over time, or parts of one whole?"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Make it honest",
      "bullets": [
       "An honest chart is the right kind of chart.",
       "Its scale starts at 0.",
       "Its title says what it shows, and a label runs up the side.",
       "Every number is in."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Pick the chart are building their own chart.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: four readers look at your chart. Read what confused them, change your chart and send it again."
     }
    ]
   },
   {
    "id": "more",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "More to try",
      "bullets": [
       "Spot it fast · Fix the chart · Pie trouble",
       "Stretch it · Read the scale · Your own chart",
       "Name the trick · The right headline",
       "Read the chart · What is missing?",
       "Choose any, in any order. You can go to the end questions at any time."
      ],
      "notes": "WHERE THE CLASS IS: the fastest pupils have finished Make it honest. Leave this slide up while the rest of the class finishes the four parts.\n\nSAY: choose anything from the list. You can go back to the list at any time.\n\nTHE TEN: Spot it fast: Fair or not fair? Judge charts for 90 seconds. Fix the chart: Three charts that trick people. Put each one right. Pie trouble: A pie chart that adds up to too much. Stretch it: Make one line look steep, then flat. Read the scale: Work out how big the gap really is. Your own chart: Type your own numbers. Draw a fair chart. Name the trick: Six more charts. Say what is wrong with each one. The right headline: Five fair charts. Choose the headline each one backs up. Read the chart: Find numbers on a chart. Type your answers. What is missing?: Four charts. Each one has left something out."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "exit",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before the bell",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Click Go to the end questions now. It is at the top of every screen.",
       "Answer the five questions. Then say how it went and if you enjoyed it.",
       "Everything you did is saved."
      ],
      "notes": "WHEN: five minutes before the bell.\n\nSAY: everyone click Go to the end questions now, even if you are in the middle of something. It is saved.\n\nTHEN: when the end questions are done, ask one pupil where they have seen a chart this week. Ask another what they will check first on the next chart they see."
     }
    ]
   }
  ]
 },
 "j2-08": {
  "id": "j2-08.deck",
  "lesson": "j2-08",
  "driveFileId": "10kio3jMZGyWJqz_TUERr--VNySrG1ATzM-zTsz1ZBE4",
  "year": "j2",
  "theme": {
   "id": "workshop-slate",
   "name": "The Workshop",
   "ground": "#1E2630",
   "panel": "#2B3644",
   "accent": "#FFC15E",
   "accent2": "#5FD6B4",
   "text": "#FFFFFF",
   "dim": "#C9D4E2",
   "display": "Bitter",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J2 Lesson 8 — The Bake Sale Mystery (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "hour-first",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "The Bake Sale Mystery",
      "sub": "You sort messy information into a database that makes sense.",
      "notes": "WHERE THE CLASS IS: the class is coming in, signing in and opening the class link. The lesson opens with a bake sale sheet and some missing cupcakes. Then come five warm-up questions from earlier lessons. They mark themselves. Take the register while the class works.\n\nSAY: log in, open the class link and follow your screen."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Today: why one big sheet goes wrong",
      "bullets": [
       "The same fact gets typed again and again.",
       "Soon the copies stop agreeing.",
       "A database stores each fact once."
      ],
      "notes": "WHEN: once most of the class has found the missing cupcakes.\n\nSAY: read the three lines aloud. Do not explain them now. The parts teach them one at a time."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour runs",
      "bullets": [
       "Find the missing orders, then answer five warm-up questions.",
       "Follow the clues through four parts.",
       "Then try more activities, in any order.",
       "Last, answer five end questions."
      ],
      "notes": "WHEN: once the warm-up questions are under way.\n\nSAY: six cupcakes are missing and you are going to find who has them. The order desk has a clock, so read fast. One screen asks you to work out a bill, and you may use paper. Do not tell anyone who has the cupcakes. If you are stuck, click Stuck? Show me. It shows you what to do."
     }
    ]
   },
   {
    "id": "parts",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 1 · Break the sheet",
      "bullets": [
       "Redundant data is the same fact stored more than once.",
       "Inconsistent data is copies of one fact that do not agree.",
       "A club sheet has a phone number typed three times. One of them is wrong."
      ],
      "notes": "WHERE THE CLASS IS: the warm-up questions are finished and pupils are at the first part.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: compare each row with the bright row at the top. Click a cell that does not match it. The club sheet on this slide is a different example.\n\nTHE PICTURE: there are four faults to find but three question marks, because two of the faults are the same kind.\n\nTHE ORDER DESK: this part ends with a clock. A slow or wrong answer loses a cupcake. Three right answers in a row win one back.",
      "shot": "bakesale-break"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 2 · Build the tables",
      "bullets": [
       "Make one table for each kind of thing.",
       "A club sheet splits into two tables: Members and Clubs.",
       "The phone number goes in Members. The room goes in Clubs."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Break the sheet.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: click a heading, then click the table it belongs in. Split the sheet your own way first. The screen builds your tables, and you can change them. The club sheet on this slide is a different example.",
      "shot": "bakesale-build"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 3 · Race the sheet",
      "bullets": [
       "Store a fact once. Change it once.",
       "A club member gets a new phone number.",
       "Change it in the Members table and it is right everywhere."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Build the tables.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: first work out the bill. You may use paper. Then a price goes up. Guess how many cells must change, then race the old sheet against your new tables. The club on this slide is a different example.",
      "shot": "bakesale-test"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 4 · Close the case",
      "bullets": [
       "A key field is different in every record.",
       "In a club, only one person is member number 7.",
       "Other tables store that number, not the name."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Race the sheet.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: a note on your screen gives a name and a cake. Click the number for that pupil and the number for that cake. You can find both numbers in the tables. Then click Save order. The club on this slide is a different example.\n\nTWO ENDINGS: there are two pupils called Jack Byrne in 9C. The box is with pupil 2 on some screens and pupil 5 on others, so two pupils side by side can both be right. Ask them which pupil number was on the slip.",
      "shot": "bakesale-link"
     }
    ]
   },
   {
    "id": "more",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "More to try",
      "bullets": [
       "A new case · Set your own case · Field, record or table?",
       "Find the key · Sort the library · Change it once",
       "Follow the link · Same pupil? · Add an order",
       "Bad keys · Festival helpers · Your own table",
       "Choose any, in any order. You can go to the end questions at any time."
      ],
      "notes": "WHERE THE CLASS IS: the fastest pupils have finished the four parts. Leave this slide up while the rest of the class finishes.\n\nSAY: start with A new case. There are ten, and they get harder. You can go back to the list at any time.\n\nTHE TWELVE: A new case: Ten more things go missing. The cases get harder. Set your own case: Choose a thief and clues. Can your partner solve it? Field, record or table: Race the clock. Name 12 highlighted parts. Find the key: Three new tables. Find the key field in each. Sort the library: Split a library sheet into three tables. Change it once: Count the cells that change. Old sheet or new tables? Follow the link: Race the clock. Five questions about the tables. Same pupil: Eight pairs of slips. Same pupil or not? Add an order: Three new orders arrive. Add them the right way. Bad keys: Test five fields. Could each one be the key field? Festival helpers: Race the clock. Three sheets, nine wrong cells. Your own table: Design a table and choose its key field.",
      "shot": "bakesale-more"
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "exit",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before the bell",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Click Go to the end questions now. It is at the top of the screen.",
       "Answer the five questions. Then say how it went and if you enjoyed it.",
       "Everything you did is saved."
      ],
      "notes": "WHEN: five minutes before the bell.\n\nSAY: everyone click Go to the end questions now, even if you are in the middle of something. It is saved.\n\nTHEN: when the end questions are done, ask one pupil what redundant data is. Ask another pupil what a key field is for."
     }
    ]
   }
  ]
 },
 "j2-09": {
  "id": "j2-09.deck",
  "lesson": "j2-09",
  "driveFileId": "1uaKHF7DliX5u7KCAvrRfNKb_D9hxMx4Uud0vD783BmI",
  "year": "j2",
  "theme": {
   "id": "lumen-field",
   "name": "Lumen Field",
   "ground": "#CDEBB0",
   "panel": "#FFFDF4",
   "accent": "#DB3325",
   "accent2": "#1F6FD6",
   "text": "#2A2718",
   "dim": "#5B5740",
   "display": "Nunito",
   "body": "Nunito"
  },
  "deckName": "KS3 DT · J2 Lesson 9 — Query Quest (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "hour-first",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Query Quest",
      "sub": "You ask a database questions and get back exactly the answers you need.",
      "notes": "WHERE THE CLASS IS: the class is coming in, signing in and opening the class link. The lesson opens with a race against Cormac, a made-up rival. Pupils click tickets by hand for twelve seconds. Then come five warm-up questions from earlier lessons. The screen marks the answers. Take the register while the class works.\n\nSAY: log in, open the class link and follow your screen."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Today: asking a database a question",
      "bullets": [
       "A database can hold thousands of records.",
       "Nobody can read them one by one.",
       "A question you ask a database is called a query."
      ],
      "notes": "WHEN: once most of the class has raced Cormac by hand.\n\nSAY: you have just searched by hand, and one query did it in a click.\n\nTHEN: read the three lines aloud. Do not explain more now, because the games teach the rest."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour runs",
      "bullets": [
       "Race Cormac by hand, then five warm-up questions.",
       "Four games on the festival field.",
       "Then choose from twelve more games.",
       "Last, five end questions."
      ],
      "notes": "WHEN: once the warm-up questions are under way.\n\nSAY: tonight someone lights the Lumen lantern with Ivy Rain. Your queries find out who. If you are stuck, click Stuck? Show me. It shows you what to do."
     }
    ]
   },
   {
    "id": "parts",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Megaphone · AND, OR, NOT, BETWEEN",
      "bullets": [
       "AND: a record has to pass both rules.",
       "OR: a record can pass either rule.",
       "NOT: every record the rule leaves out.",
       "BETWEEN: both end numbers and everything in the middle."
      ],
      "notes": "WHERE THE CLASS IS: the warm-up questions are finished and pupils are at the first game.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: Aoife shouts an order. Build its query before Cormac finds the tickets by hand. From the third order the megaphone crackles and you lose a word, so work it out. Win three of the five.\n\nTHE EXAMPLE: use a library, not the festival. A library asks for Author = Dahl AND Year > 1980. It gets only the books by Dahl that came out after 1980. Change AND to OR and it gets every book by Dahl, and every book by anyone that came out after 1980.",
      "shot": "quest-mega"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Stay dry · one fact decides",
      "bullets": [
       "A query lights the records that pass its rules.",
       "Change one fact and the record can drop out.",
       "Which fact would you change to slip past a query?"
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Megaphone.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: Cormac aims the water cannon with a query. Change one thing on your ticket so a blue query misses you. A gold query is a prize, so change your ticket until it hits you.",
      "shot": "quest-dry"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Fill the tent · OR widens",
      "bullets": [
       "Every sign you take joins your query with OR.",
       "OR never gives fewer results.",
       "Too loose a query gives far too many."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Stay dry.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: the fullest tent wins. If you go over 40 people, your rope snaps. Nobody comes in twice, so think about who is inside already.",
      "shot": "quest-tent"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Light the lantern · narrow it down",
      "bullets": [
       "A YES and a NO both tell you something.",
       "A good query rules out about half the tickets.",
       "Too strict a query lights nobody."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Fill the tent.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: Ivy Rain has picked one ticket. Ask a query and she says yes or no. Name the ticket before Cormac does. A Shush card makes him miss a go. You win Shush cards in the first three games.",
      "shot": "quest-lan"
     }
    ]
   },
   {
    "id": "more",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "More to try",
      "bullets": [
       "On the gate · Snap · More or fewer",
       "Hit the number · Water fight · Bullseye",
       "Crack his query · Fix it · Spotlight",
       "Storm · Big top · Lantern rematch",
       "Choose any, in any order. You can go to the end questions at any time."
      ],
      "notes": "WHERE THE CLASS IS: the fastest pupils have finished Light the lantern. Leave this slide up while the rest of the class finishes.\n\nSAY: choose any game from the list. Each one has three discs to win: bronze, silver and gold.\n\nTHE TWELVE: On the gate: Is this ticket in or out? Snap: Do two queries match? More or fewer: One change. Which way? Hit the number: How many will it light? Water fight: Soak his crew, not yours. Bullseye: Light an exact number. Crack his query: See his tickets. Build his query. Fix it: Mend his broken queries. Spotlight: Light one ticket alone. Storm: Two cannons at once. Big top: A bigger tent to fill. Lantern rematch: No Shush cards this time.",
      "shot": "quest-more"
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "exit",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before the bell",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Click Go to the end questions now. It is at the top of the screen.",
       "Answer the five questions. Then say how it went and if you enjoyed it.",
       "Everything you did is saved."
      ],
      "notes": "WHEN: six minutes before the bell.\n\nSAY: everyone click Go to the end questions now, even if you are in the middle of something. It is saved. If you have no button yet, play on.\n\nTHEN: once the class has finished the questions, ask one pupil what AND does to the number of results. Ask another what to do when a query lights nothing."
     }
    ]
   }
  ]
 },
 "j3-01": {
  "id": "j3-01.deck",
  "lesson": "j3-01",
  "year": "j3",
  "deckName": "KS3 DT · J3 Lesson 1 — The Studio Opens (Teacher Deck)",
  "driveFileId": "1pvulE-V1elKFuxRiKnbc-4KAfG66P1JMzSOFgAX9xsg",
  "theme": {
   "id": "screening-room",
   "name": "The Screening Room",
   "ground": "#170A16",
   "panel": "#2D1429",
   "accent": "#FFD666",
   "accent2": "#FF4D67",
   "text": "#FFFFFF",
   "dim": "#D8BFD2",
   "display": "Playfair Display",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "chunk": "briefing",
    "label": "The opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 1 · The Studio Opens",
      "sub": "Your first Digital Technology lesson of the year — J3 · Lesson 1 of 17",
      "notes": "WHERE THE CLASS IS: seated, logged in to the computer, nothing else open. These pupils have never used this website before, and this is their first-ever sign-in to it.\n\nSAY: \"Good morning. Books away, hands off the mice, and look up here — this hour starts with me, not with the computers.\"\n\nWHY: this is their last year of Digital Technology before GCSE and the hour is built to say so, so open it like something that matters.\n\nWHEN TO MOVE: as soon as the room is settled."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Find out what your Studio year builds: you make real work, you learn to judge it, and you get better at choosing.",
       "Find your way around this website, and see where your work is saved.",
       "Go back over the studio code — the six DT room rules you already know — and take on a new job with it.",
       "Show where you are starting from in Portfolio Zero, which is not a test and cannot be failed.",
       "Find your Compass: what kind of work you actually enjoy."
      ],
      "notes": "WHERE THE CLASS IS: still eyes front, screens ignored.\n\nSAY: \"Five things today.\" Then read the five lines out.\n\nWATCH FOR: the fourth line is the one to land hardest. A class that believes Portfolio Zero counts will guess badly, and the whole value of it is that it is honest.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What The Studio means",
      "bullets": [
       "Your Digital Technology year is called The Studio, because you work the way a real studio works.",
       "You CREATE real work: programs you write yourself, data you turn into something worth reading, and web pages you design for somebody else to use.",
       "You learn to JUDGE work, your own and other people's, against a standard instead of a feeling.",
       "And you get better at CHOOSING, because by the end you have real evidence about what you are good at."
      ],
      "notes": "WHERE THE CLASS IS: eyes front.\n\nSAY: \"Three words for the whole year: create, judge, choose.\" Then read the four lines out.\n\nWHY: every lesson this year lands under one of those three words, and the pupils' own opening card says the same thing in the same words a few minutes from now.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Why this year is worth doing",
      "size": 15,
      "bullets": [
       "In JANUARY you pick your GCSE options. Digital Technology is one of the subjects on that list, and it is optional.",
       "Plenty of people will pick it and plenty will not, and both of those are fine answers.",
       "If you do pick it there are two routes inside it, Multimedia and Programming, and by January you will know far more about which kind of work you enjoy.",
       "If you do not pick it, everything this year teaches you is still yours."
      ],
      "notes": "WHERE THE CLASS IS: eyes front. This is the slide the room will have questions about, so take it slowly.\n\nSAY: read all four lines exactly as they stand. They are the facts and they are load-bearing: the options window is JANUARY, not the end of the year, and Digital Technology is an optional subject.\n\nIF A PUPIL ASKS WHETHER THEY HAVE TO PICK DT: \"No. It is one of the choices, not a requirement.\" Say it plainly — it is on the slide because it is true.\n\nDO NOT SAY: anything that suggests a pupil has been sorted into a route, or that this hour decides anything. No pupil should leave thinking either.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Ready? Go.",
      "size": 15,
      "bullets": [
       "Open Google Classroom, then click the Digital Technology Lesson 1 link.",
       "Read the opening card together — it types itself out, so wait for the last line.",
       "Then work on your own. The screen gives you five short steps, one at a time.",
       "When a card pops up to say you have finished that part, stop and look up. That card is your badge.",
       "If you get stuck on the way, click the green Stuck? Show me button, then put your hand up."
      ],
      "notes": "WHERE THE CLASS IS: about to open the website for the first time.\n\nSAY: \"Google Classroom first, then the Digital Technology Lesson 1 link. Nothing else.\" Wait until the room is on the opening card before you say another word.\n\nTHEN SAY: \"We are going to read this together.\" The card types itself out, so wait for the last line, then read it aloud while pupils follow on their own screens. It repeats the options facts in the pupils' own words and explains what those Google permission screens were for.\n\nTHEN SAY: \"Work through the five steps on your own. When your badge card pops up, stop and look up.\"\n\nWATCH FOR: if the link is not on Google Classroom, put the QR code from the Classes tab on the board instead. And walk the room — the pupils who need you are the ones who cannot find something on screen.\n\nWHEN TO MOVE: when the first badge cards appear, stop the whole room for the studio code."
     }
    ]
   },
   {
    "id": "orientation",
    "chunk": "orientation",
    "label": "Find your way around",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Five things to find",
      "shot": "orientation",
      "size": 15,
      "bullets": [
       "The Year map button at the top left. It takes you back to the page with all seventeen lessons on it — but do not press it yet.",
       "The padlocks on your year map. Nearly every tile has one, and that is normal: each lesson opens on the day the class does it.",
       "The small green word Saved at the top right. There is no save button on this website.",
       "The green “Stuck? Show me” button, at the right end of the “Your job now” bar. It gives you help for the screen you are on.",
       "Your own name at the top right. It opens your Wardrobe, which holds the different looks your screen can wear."
      ],
      "notes": "WHERE THE CLASS IS: on the second screen of the lesson, working down five short steps.\n\nSAY: \"Seven minutes on this now saves you a term of putting your hand up. Each step tells you exactly what to look for.\"\n\nTHEN SAY, pointing at the picture: \"The steps come one at a time. You tick the box yourself once you have found the thing, and the next step then appears. There is nothing to hurry.\"\n\nWATCH FOR: the padlock step. A locked tile looks like a fault to a pupil who has never seen this website, and every tile except today's is locked. Say that one out loud yourself rather than leaving it to the screen.\n\nWHEN TO MOVE: straight on to the badge slide while they work."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Badges, points and your Wardrobe",
      "shot": "badge",
      "bullets": [
       "There are four big parts to this lesson. Finish one and the website gives you a badge — a picture in your own record that says you did it.",
       "Every badge brings points. On the badge card the points are called XP.",
       "Points unlock new looks for your screen, and your looks are kept in your Wardrobe.",
       "Once you have unlocked a look it stays yours for the rest of the year."
      ],
      "notes": "WHERE THE CLASS IS: finishing the five steps. The first badge card is appearing on screens around the room.\n\nSAY: \"That card is a badge. There are four of them in this hour. Nothing is handed out and nothing is printed — a badge is a picture in your own record on this website, and it comes with points.\"\n\nWATCH FOR: a pupil who opens the Wardrobe and asks whether that is all there is. On day one it holds three looks — the one that pupil's screen is wearing and the two this lesson can unlock — and the rest arrive as the year unlocks new levels. That pupil is reading it right: it is the beginning of a collection, not the whole of it.\n\nWHEN TO MOVE: when badge cards have appeared around the room, stop everybody."
     }
    ]
   },
   {
    "id": "code",
    "chunk": "code",
    "label": "STOP · The Studio Code",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — eyes front · The Studio Code",
      "bullets": [
       "A working studio writes its rules down, and then somebody has to decide whether people are keeping them.",
       "Today that somebody is you. You read six real situations and judge each one.",
       "For each one you decide whether it is IN LINE with the code or AGAINST it.",
       "Watch out: not every case is somebody doing something wrong.",
       "Nothing wrong here is a real answer, and it is the right answer more than once."
      ],
      "notes": "WHERE THE CLASS IS: first badge earned, screens ignored, eyes front.\n\nSAY: \"These are the same six DT room rules you already know — there is nothing new in them. What is new is the job. A working studio writes its rules down as a code of conduct, and then somebody has to decide whether people are keeping it. Today that somebody is you.\"\n\nTHEN SAY, and it is the sentence that changes how the class works: \"Not every case is somebody doing something wrong. Nothing wrong here is a real answer, and it is the right answer more than once.\"\n\nWHY: without that line pupils hunt for a fault in every case and get the clean ones wrong for the wrong reason.\n\nDO NOT SAY: how many of the six are clean. The lesson tells them only that it happens more than once, and that is deliberate.\n\nWHEN TO MOVE: straight on to the next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What a case looks like",
      "shot": "code-intro",
      "bullets": [
       "A card explains the job, then the first case opens.",
       "You read what happened, then click the answer that matches it.",
       "Every case is marked the moment you click, and you are told why.",
       "After the six there are two harder cases. They are optional — do them if you want, or press Stop here instead."
      ],
      "notes": "WHERE THE CLASS IS: about to press into the first case.\n\nSAY: \"The picture on the right is the card that opens it. The cases then come one at a time.\"\n\nTHEN SAY: \"The two hard cases at the end are optional. There is a Stop here instead button beside them and nothing is taken off you for pressing it.\"\n\nWHY: pupils only take an optional challenge if they believe it is optional, so say it rather than leaving it on the screen.\n\nWHILE THEY WORK: circulate, and read the reasons over shoulders rather than the marks. The interesting pupil is the one who picked a defensible wrong answer, and the reason on screen tells you which rule that pupil was weighing.\n\nWHEN TO MOVE: when most of the class has judged the sixth case, stop the room. Pupils still on the two hard cases can finish them."
     }
    ]
   },
   {
    "id": "portfolio",
    "chunk": "portfolio",
    "label": "STOP · Portfolio Zero",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — Portfolio Zero",
      "bullets": [
       "A portfolio is the collection of work somebody shows to prove what they can do.",
       "This is yours before you have made any of it — the zero at the start.",
       "Twelve quick questions. It is NOT a test, you cannot fail it, and nobody is marking it.",
       "Nine of them you might work out. Three just ask how you feel about your own work.",
       "You will not be told right or wrong, and that is on purpose."
      ],
      "notes": "WHERE THE CLASS IS: the studio code judged, facing front.\n\nSAY, and set the tone in one go before anybody starts it: \"A portfolio is the collection of work somebody shows to prove what they can do, and this is yours before you have made any of it. Quiet and on your own now. Twelve quick questions. It is not a test, you cannot fail it, and I am not marking it. Most of the nine are about things nobody has taught you yet, so not knowing is completely normal. The last three have no right answer at all — they just ask how you feel about your own work, so say what is true.\"\n\nWHY: the thing that ruins a starting-point record is a pupil who thinks it counts, so it is worth saying twice. Say the word portfolio out loud as well: the year is built on it and most of the class will not have met it.\n\nIF A PUPIL ASKS WHETHER IT GIVES YOU A SCORE: nothing is marked on a pupil's screen and no pupil is ever told right or wrong. On the staff side you get a picture of how the class answered the nine, and that is for your planning. That is the honest answer and it is the one to give.\n\nWHEN TO MOVE: straight on to the next slide, then let them start."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What Portfolio Zero looks like",
      "shot": "portfolio-q",
      "bullets": [
       "One question at a time, with four answers to choose from.",
       "When you click, the screen says Answer saved and nothing else. That is it working.",
       "There is no right-or-wrong message on these, so there is nothing to compare with anybody.",
       "You read this back twice: before your options in January, and again in the last lesson of the year."
      ],
      "notes": "WHERE THE CLASS IS: about to start twelve questions on their own, in silence.\n\nSAY: \"The screen will say Answer saved and nothing else. That is it working, not the website being broken.\"\n\nWHY: somebody always asks, and answering it once to the whole room saves answering it at desk after desk.\n\nWATCH FOR: the picture on the right is what they will see twelve times over — a question and four answers. The words Answer saved appear where the chosen answer was, a moment after a pupil clicks, and that is the whole of the response.\n\nWHILE THEY WORK: this is the quietest part of the hour and the best chance to catch up with anyone whose sign-in was awkward at the start.\n\nWHEN TO MOVE: when the room has finished."
     }
    ]
   },
   {
    "id": "compass",
    "chunk": "compass",
    "label": "STOP · Your Compass",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "3",
      "heading": "STOP — Your Compass",
      "bullets": [
       "Portfolio Zero asked what you can DO. Your Compass asks what you ENJOY.",
       "Three questions, each with two things to choose between.",
       "Neither side is better than the other and there is no right answer.",
       "Pick the one that sounds more like you, even if it is only slightly more.",
       "Your Compass decides nothing. It is where you are standing today."
      ],
      "notes": "WHERE THE CLASS IS: Portfolio Zero finished, facing front. This is the last new thing in the hour.\n\nSAY: \"Portfolio Zero asked what you can do. This asks something completely different: what you actually enjoy. Three questions, two things to choose between each time, and neither side is better than the other. Pick the one that sounds more like you, even if it is only slightly more.\"\n\nTHEN SAY, because it is the sentence that stops a pupil worrying: \"Your Compass decides nothing at all. It is where you are standing today, and today is the first day of the year. You look at it again in January, and people do change their minds.\"\n\nWHAT THE RESULT DOES: it names the kind of digital work the pupil most ENJOYS first, and only then mentions which GCSE route that side of the work belongs to. That order is the point — a pupil who never takes the subject still gets a true answer about what they enjoy. Landing near the middle is a real result, not a failure to decide, and on the first day of a year it will be the commonest one.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What the Compass looks like",
      "shot": "compass",
      "bullets": [
       "Three pairs on one screen. You can change any of them until you press the button.",
       "Then a needle settles, and you are told in plain words what it found.",
       "If you pick all three on one side, it lands firmly there. If you split them, it settles near the middle.",
       "Near the middle is a real answer, and on the first day of a year it is the most common one."
      ],
      "notes": "WHERE THE CLASS IS: about to answer the three pairs.\n\nSAY: \"All three pairs are on one screen, and you can change your mind until you press the button at the bottom. The button stays locked until you have picked one from each pair, and the screen says so.\"\n\nWATCH FOR: read the result with them if the room is quiet enough. It gives the kind of work the pupil ENJOYS first — designing and communicating, or building and problem-solving — and the GCSE route mapping second.\n\nWHEN TO MOVE: when the needles have settled and the badge cards have landed."
     }
    ]
   },
   {
    "id": "next",
    "chunk": "next",
    "label": "Where this year goes",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Where this year goes",
      "bullets": [
       "One card before you finish, with a picture of GCSE Digital Technology on it.",
       "Everybody who takes it does the same core work first. Then it splits into two routes: Multimedia, and Programming.",
       "You do not choose anything today. That choice belongs to your options in January, and the subject is optional."
      ],
      "notes": "WHERE THE CLASS IS: Compass settled, reading one card on their own.\n\nSAY: \"One card about where the year goes, with a picture of the two routes on it. Nobody chooses anything today.\"\n\nWHY: the card is a diagram, not a decision, and it says so in its own words. This is the one place in the hour where the two route names are worth reading out, because the pupils' own screens name them and so does the last question.\n\nWHEN TO MOVE: as soon as the card is confirmed. TAKE THIS SLIDE DOWN before the last two screens — see the next slide for why."
     }
    ]
   },
   {
    "id": "finishing",
    "chunk": "exit",
    "label": "The last two screens",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The last two screens",
      "shot": "selfeval",
      "bullets": [
       "One question, on your own. This one IS marked, so think about it.",
       "You find out how you did right at the end, after the last screen.",
       "Then How did it go?, where you say honestly how the hour went.",
       "The comment box goes to your teacher and nobody else. Everyone finishes this screen before leaving."
      ],
      "notes": "WHERE THE CLASS IS: working through the last two screens on their own.\n\nPUT THIS SLIDE UP AND TAKE THE ROUTES SLIDE DOWN. The marked question is about the two routes, so leaving the routes slide on the wall would hand the class the answer while they answer it.\n\nSAY: \"One question now, on your own, and this one is marked — so think about it. You find out how you did right at the end, after the last screen, so do not sit waiting for an answer.\"\n\nTHEN SAY: \"Then tell me honestly how today went. The comment box comes to me and nobody else.\"\n\nWATCH FOR: the picture on the right is the final screen — three sentences to rate, a how-it-felt choice and a comment box.\n\nNOBODY LEAVES WITHOUT FINISHING How did it go? It is compulsory, and it is how you hear from the pupils who never put a hand up. In this hour it matters more than usual: a pupil who is anxious about options will often say it here and nowhere else.\n\nWHEN TO MOVE: when both screens are done."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "selfeval",
    "label": "Before you leave",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Sign out every time. If you stay signed in, anything the next person does on this computer looks like you did it.",
       "Chair in, area tidy, nothing left beside your machine.",
       "Next time: First Words in Python. You write real code in it, starting from your very first line."
      ],
      "notes": "WHERE THE CLASS IS: finished, packing up.\n\nSAY: \"Two jobs before you stand up. Sign out — if you stay signed in, anything the next person does on this computer looks like you did it. Then chair in, area tidy, nothing left beside your machine.\"\n\nWHY: the class has just spent the biggest part of the hour judging other people for exactly these two things, so this is the moment they land.\n\nWHEN TO MOVE: dismiss when the room is signed out and tidy."
     }
    ]
   }
  ]
 },
 "j3-02": {
  "id": "j3-02.deck",
  "lesson": "j3-02",
  "year": "j3",
  "deckName": "KS3 DT · J3 Lesson 2 — First Words in Python (Teacher Deck)",
  "driveFileId": "1UKPEIO-HQk0uQmrOpc6n2O18R7B6lZaturlGNz9vxXQ",
  "theme": {
   "id": "call-sheet",
   "name": "The Call Sheet",
   "ground": "#052220",
   "panel": "#0B3A36",
   "accent": "#4DE3A3",
   "accent2": "#FFB43D",
   "text": "#FFFFFF",
   "dim": "#B6DED4",
   "display": "IBM Plex Mono",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "chunk": "briefing",
    "label": "The opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 2 · First Words in Python",
      "sub": "You write your first Python today, and make the computer print exactly the right words — J3 · Lesson 2 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in to the computer, then opening the class link from Google Classroom. The lesson opens itself on the Do-Now, which is a short warm-up of questions from Lesson 1. It marks itself as they settle, and it is never graded and never public.\n\nSAY: \"Log in, open the class link, and work through the warm-up questions. When the warm-up ends you land on a page headed “Every day on a film set starts with one sheet of paper.” — stop there and look up.\"\n\nWATCH FOR: a pupil who has not finished Lesson 1 gets no warm-up at all, because it only ever serves questions from lessons that pupil has completed. That screen goes straight to today's card, and it is correct rather than broken.\n\nWHEN TO MOVE: when most screens show the page headed “Every day on a film set starts with one sheet of paper.” — a page of text with no buttons on it yet — stop the room, eyes front."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Write a line of Python that prints exactly the words you want, and no other words.",
       "Put a word into a box with a name on it (a variable), use that box in more than one place, and change it in one place only.",
       "Get Python to work out a sum inside a printed line, then read the console — the strip where a program's words come out — to check the answer."
      ],
      "notes": "WHERE THE CLASS IS: eyes front, today's card waiting on their screens.\n\nSAY: \"Three things today.\" Then read the three lines out.\n\nWATCH FOR: the second line is the one that matters most. Typing a name once and printing it twice is the idea the rest of programming stands on, and it is the first time these pupils meet it.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What a call sheet is",
      "bullets": [
       "A call sheet is the single piece of paper a film or theatre crew works from.",
       "It carries the title, the times and the numbers everyone needs for the day, and somebody prints it every morning.",
       "In this lesson the call sheet is printed by a program, and this hour you write that program.",
       "The language is Python. You type it, it is one of the most used languages in the world, and a great deal of real software is written in it."
      ],
      "notes": "WHERE THE CLASS IS: eyes front, screens ignored.\n\nSAY: read the four lines out. The pupils' own card says the same thing in their own words in a moment, so they meet it twice on purpose.\n\nTHE THING TO KNOW BEFORE YOU START, and it is worth saying to the room in your own words: this class starts Python from zero by design — nothing from last year is assumed. Everything a pupil meets in this hour is taught in this hour. No pupil is behind at the start of it.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour works",
      "size": 15,
      "bullets": [
       "The job is always the same, and it is the whole lesson: MAKE THE CONSOLE SAY IT.",
       "First a short film, with no sound. Every word you need is written on the screen.",
       "Then four BUILDS. A build is one small job, and each one shows you the exact lines the call sheet must have.",
       "You put the Python together, press RUN, and the console shows you what your program really printed.",
       "Exactly what was asked for gets you MATCHED. Anything else gets you NOT YET, and a run that does not work costs you nothing."
      ],
      "notes": "WHERE THE CLASS IS: eyes front. This is the slide that sets the tone for the whole hour.\n\nSAY: read the five lines out, and land the last one hardest. A wrong run is not a mistake to be embarrassed about — it is how the hour is designed to be worked.\n\nWHY: pupils who believe a wrong run costs them something stop pressing RUN and start asking an adult instead, and the adult is not the one who is meant to be checking.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Ready? Go.",
      "size": 15,
      "bullets": [
       "Back to your screens. Today's card types itself out, so wait for the last line.",
       "We read it together. It tells you what a call sheet is and what this hour asks of you.",
       "Then press Start the film, and watch the film on your own computer.",
       "The film has no sound and it comes in four parts. The buttons underneath jump to any part.",
       "When the film ends, stop and look up."
      ],
      "notes": "WHERE THE CLASS IS: about to read today's card on their own screens.\n\nSAY: \"Back to your screens. The card types itself out, so wait for the last line before we read it.\" Wait until the room is on the card before you say another word.\n\nTHEN SAY: \"We are reading this together.\" Read it aloud while pupils follow on their own screens. It says the same thing in the pupils' own words, and it names the four builds in order.\n\nTHEN SAY: \"Press Start the film. Watch it on your own computer.\"\n\nWATCH FOR: if the class link is not on Google Classroom, go back to the teacher tools you used to unlock this lesson, open the Classes tab at the top, and put this class's QR code on the board — pupils scan it instead of using the link.\n\nWHEN TO MOVE: send them into the film, then put the film slide up while they watch."
     }
    ]
   },
   {
    "id": "film",
    "chunk": "film",
    "label": "The film",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The film — on your own screen",
      "shot": "film",
      "size": 15,
      "bullets": [
       "The film has no sound, so every word you need is written on the screen. Read as you watch.",
       "It comes in four parts, and the buttons underneath jump to any of them.",
       "The parts are: what Python is · print, exactly · a box with a name on it (a variable) · reading an error without fear.",
       "If the film will not play, carry on and tell whoever is in the room. Every idea in it is written again on the build cards.",
       "When it ends, stop and look up."
      ],
      "notes": "[FILM — pupil-led: every pupil watches it on their own computer, at their own pace. Nothing is played from the front, and there is nothing here for you to demonstrate.]\n\nWHERE THE CLASS IS: today's card read, the film screen open on every monitor.\n\nSAY: \"The film is silent, so read as you watch. It comes in four parts, and the buttons underneath let you go back over any part. When it ends, stop and look up.\"\n\nWHY IT MATTERS: the film is where a box with a name on it — a variable — is first shown, and where an error is shown as something to read rather than something to be afraid of. Both come straight back in the builds.\n\nWHILE THEY WATCH: walk the room. Anyone whose film will not play should simply carry on — the build cards carry every idea in it, and the pupil's own screen says so.\n\nWHEN TO MOVE: when most of the room has reached the end of the film, stop everybody for the first two builds."
     }
    ]
   },
   {
    "id": "callsheet-a",
    "chunk": "callsheet-a",
    "label": "STOP · The top of the call sheet",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — eyes front · The top of the call sheet",
      "bullets": [
       "Builds 1 and 2 are the two smallest jobs in Python.",
       "Build 1 prints one exact line. Build 2 prints two lines in the right order.",
       "The target at the top of the card is exactly what the console has to print — every letter, every space.",
       "The console prints exactly what your program says, never what you meant. One capital letter out of place and the printed line does not match The target.",
       "Nothing is taken off you for a run that does not work, and you can run as many times as you like."
      ],
      "notes": "WHERE THE CLASS IS: film finished, screens ignored, eyes front. Nobody has written a line of Python yet.\n\nSAY: read the five lines out. The word to lean on is EXACT — the console prints what the program really says, not what the pupil hoped it would say. The card puts it well: it does not guess what you meant, and tonight's audience is standing outside a theatre whose name has to be right.\n\nSAY THIS TOO, because it is what keeps a first coding lesson calm: a wrong run costs a pupil nothing and is part of the design. The lines come straight back and the pupil tries again.\n\nFOR YOU, AND IT IS THE REASON THIS HOUR IS SAFE TO COVER: the checker, not the teacher, is the authority on whether code is correct — you never need to read Python. RUN really runs the pupil's own program, the console shows what it printed, and the card gives the verdict on its own. Your job is the room, not the code.\n\nAND REMEMBER: this class starts Python from zero by design — nothing from last year is assumed. A pupil who says she has never done any of this before is exactly right, and is not behind.\n\nWHEN TO MOVE: straight on to the next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What a build looks like",
      "shot": "build",
      "size": 15,
      "bullets": [
       "Press Open the call sheet, and the first build opens.",
       "All the lines you can use are listed under the heading **The lines**.",
       "Drag the ones you want into **Your program**, in the order they should run.",
       "Some lines have a gap in them for you to type into, and each gap says what it wants.",
       "Press RUN my program. The console underneath shows exactly what your program printed.",
       "MATCHED means your console printed exactly what **The target** shows. NOT YET means it did not — your lines come back so you can try again."
      ],
      "notes": "WHERE THE CLASS IS: about to open the first build.\n\nSAY: \"Press Open the call sheet. Build one is one line long. Build two is two lines, and getting them the right way round is the whole of it.\"\n\nTHEN SAY: \"RUN stays asleep until you have moved at least one line into Your program, and the card tells you so.\"\n\nWHAT THE CONSOLE DOES: it shows what the program really printed. If Python stops instead, it shows Python's own words first and a plain-English line underneath them. The verdict never tells a pupil which line to change — that part is deliberately hers.\n\nIF A GAP IS LEFT EMPTY: RUN does not run at all. The card says which gap is still empty and puts the cursor in it, so nothing fails silently.\n\nWHILE THEY WORK: circulate, and read the CONSOLE over shoulders rather than the verdict. What actually came out tells you what a pupil thinks a line does, which is the only thing worth teaching into.\n\nWHEN TO MOVE: the badge card First Words lands when both builds have matched. When those cards start appearing around the room, stop everybody."
     }
    ]
   },
   {
    "id": "callsheet-b",
    "chunk": "callsheet-b",
    "label": "STOP · The rest of the call sheet",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — eyes front · The rest of the call sheet",
      "bullets": [
       "Builds 3 and 4 are the last two, and build 3 is the one that matters most.",
       "So far every word you printed was typed into the line that printed it.",
       "Now the theatre's name goes into a VARIABLE instead: a box with a name on it, holding one value.",
       "Two different lines then use that box. Change what is in the box, and both lines change with it.",
       "Then a sum. Python works it out inside the printed line, so nobody types the answer in.",
       "Finish both and the encore sheet opens up: optional, worth no points, and you can stop whenever I call time."
      ],
      "notes": "WHERE THE CLASS IS: the first badge earned, screens ignored, eyes front.\n\nSAY: read the five lines out, and take the middle three slowly. The pupils type the name once, into the gap in the first line, and it comes out twice.\n\nTHE PAYOFF, worth saying in your own words: if the show moved to a different theatre tomorrow, you would change one box, and every line that uses it would change with it. That is why anybody bothers with a variable at all.\n\nTHE ONE DIFFERENCE BUILD 3 IS REALLY ABOUT: a name used WITHOUT speech marks means the box. The same word INSIDE speech marks is just those letters. The card says it and the film showed it.\n\nDO NOT stand over a pupil reading her Python and correcting it. The checker, not the teacher, is the authority on whether code is correct, and you never need to read Python to help here. Ask what came out in the console instead, and let the pupil tell you.\n\nFOR THE ONES WHO FINISH EARLY: after build 4 matches, the screen opens the encore sheet — a short list of optional jobs that carry NO POINTS at all, and that nothing later in the year needs. That is deliberate: they are for pupils with time or appetite, not a way for the quickest to get further ahead. The first of them is the encore, where the house has to take 300 pounds and the pupil chooses both the price and the number of seats, so two pupils can both be correct with different numbers. They sit outside the hour, and they stay open after the lesson is finished, so a pupil can come back to them another day.\n\nAND THE ONE TO SAY OUT LOUD WHEN TIME IS UP: tell the room to click the grey button that reads “Nearly time up? Click here to finish the rest of the lesson.” It is on the encore sheet and inside every job, so nobody has to finish anything first and nobody loses anything by clicking it — a half-done job simply goes back to its start, and it takes each pupil straight on to the closing cards, the marked question and the evaluation.\n\nWHEN TO MOVE: straight on to the next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What changes in these two builds",
      "shot": "variable",
      "size": 15,
      "bullets": [
       "A line with = in it makes a variable: the name on the left, the value on the right.",
       "In Python, = means put this into that box. It does not mean is the same as.",
       "A line that fills a box has to come above any line that uses it.",
       "In the last build, one gap asks what a seat costs and the other asks how many seats there are.",
       "Press RUN, read the console, and fix what needs fixing. Nothing is taken off you for a run that does not work."
      ],
      "notes": "WHERE THE CLASS IS: about to open build 3.\n\nSAY: \"Press Open the call sheet again. Build three uses one box in two lines. Build four asks Python to do the sum for you.\"\n\nTHEN SAY: \"When a build matches, press Next build. After the last one, press Continue.\"\n\nWHAT THE LAST BUILD ADDS: the line wraps the sum in str( ) so the + can stick the answer onto the words, and the card says exactly how. Python refuses to join a word to a number on its own, and when it refuses the console explains why in plain English underneath Python's own message.\n\nTHIS IS THE LONGEST STRETCH OF THE HOUR, so keep circulating. The pupils who need you are the ones whose console still says nothing has run yet.\n\nWHEN TO MOVE: the badge card Call Sheet Printed lands when both builds have matched. When most of the room has it, bring them back together."
     }
    ]
   },
   {
    "id": "next",
    "chunk": "next",
    "label": "What you did, and what is next",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What you did, and what is next",
      "size": 15,
      "bullets": [
       "Two cards to read on your own, then the last two screens.",
       "The first card names what you now have: a title, two lines in the right order, a name you only had to type once, and a sum the program works out for itself.",
       "Nearly every program you will ever write uses those same four things.",
       "The second card is about next fortnight, when you build a playlist engine.",
       "Every box you made today holds ONE value. A playlist is a list of many, in an order."
      ],
      "notes": "WHERE THE CLASS IS: both badges earned, reading two short cards on their own.\n\nSAY: \"Two cards, on your own. Read the first one properly — it is the whole of today in four lines.\"\n\nBEFORE THAT, IF ANYONE IS ON THE ENCORE SHEET: point them at the grey button that reads “Nearly time up? Click here to finish the rest of the lesson.” — it is on the encore sheet and inside every job, it costs nothing, and it brings her here.\n\nWHAT THE FIRST CARD DOES: it names the four things the pupils have just used, in the pupils' own words. Those four lines are the ones worth being able to say out loud, and next lesson is built on them.\n\nWHAT THE SECOND CARD SAYS: next fortnight is a playlist engine. There is nothing to bring and nothing to do in between, and this lesson stays open on the year map — the screen showing all seventeen lessons, which they reach from the Year map button at the top left — for anyone who wants to look back through the four builds.\n\nWHEN TO MOVE: when both cards are confirmed, put the next slide up."
     }
    ]
   },
   {
    "id": "finishing",
    "chunk": "exit",
    "label": "The marked question",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "One question before you finish",
      "bullets": [
       "One question now, on your own, and this one IS marked.",
       "It is about the Python you wrote today, so think about it before you click.",
       "You find out whether you were right, and why, at the very end of the lesson.",
       "That comes after the How did it go? screen, so do not sit waiting for an answer."
      ],
      "notes": "NOTHING ABOUT THE MARKED QUESTION GOES ON THE BOARD. No slide in this deck shows the question or any part of it, so you can leave any slide up while they answer.\n\nWHERE THE CLASS IS: one question, on their own.\n\nSAY: \"One question, on your own, and this one is marked. The website records how the class did, so no conferring.\"\n\nTHEN SAY: \"You find out whether you were right, and why, right at the end — after the last screen. Do not sit waiting for it.\"\n\nWHY THE VERDICT IS HELD BACK: nobody sees the right answer while other pupils are still answering. Tell the class that plainly, or the wait reads as the website being broken.\n\nDO NOT answer it at a desk. It is the one marked thing in the hour, and it is the one honest read you get on the class.\n\nWHEN TO MOVE: when the room has answered, straight on to the last screen."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "selfeval",
    "label": "Before you leave",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "How did it go? — three sentences to rate, and one choice about how hard the hour felt.",
       "The comment box goes to your teacher and nobody else. Everyone finishes this screen before leaving.",
       "Sign out every time. If you stay signed in, anything the next person does on this computer looks like you did it.",
       "Chair in, area tidy, nothing left beside your machine."
      ],
      "notes": "WHERE THE CLASS IS: on the last screen, then packing up.\n\nSAY: \"Last screen. Three sentences to rate, one choice about how hard the hour felt, and a comment box that comes to me and nobody else.\"\n\nNOBODY LEAVES WITHOUT FINISHING How did it go? It is compulsory, and it is how you hear from the pupils who never put a hand up. After a first hour of real code it matters more than usual: a pupil who found it hard will often say so here and nowhere else.\n\nTHEN SAY: \"Sign out. Chair in. Nothing left beside your machine.\"\n\nWHY: they were taught this rule in Lesson 1 and know it perfectly well, so hold them to it here.\n\nWHEN TO MOVE: dismiss when the room is signed out and tidy."
     }
    ]
   }
  ]
 },
 "j3-03": {
  "id": "j3-03.deck",
  "lesson": "j3-03",
  "driveFileId": "1glDSt7CwXDAuQJoybk4ULDBHfturzfKuor2q9zB_3cQ",
  "year": "j3",
  "deckName": "KS3 DT · J3 Lesson 3 — Playlist Engine (Teacher Deck)",
  "theme": {
   "id": "control-room",
   "name": "The Control Room",
   "ground": "#08090F",
   "panel": "#14161F",
   "accent": "#5AA9FF",
   "accent2": "#FF6EC7",
   "text": "#FFFFFF",
   "dim": "#B9C2D6",
   "display": "IBM Plex Mono",
   "body": "Inter"
  },
  "sections": [
   {
    "id": "opening",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 3 · Playlist Engine",
      "sub": "One name. A whole set of things. — J3 · Lesson 3 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in, opening the class link from Google Classroom. The lesson opens on the Do-Now — questions from the last two lessons that mark themselves as each pupil answers them. Nothing in it is graded and nothing about it is shown to the class.\n\nSAY: \"Log in, open the class link, and work through the warm-up on your own screen. When it hands you over to today's first card, stop and look up.\"\n\nWHY: it is revision, and it gives you a settled room to take the register in.\n\nWHEN TO MOVE: when most of the room is on today's first card, stop everybody, eyes front, and go on."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "In this lesson you will…",
      "bullets": [
       "Keep a whole set of things under one name.",
       "Take one out, count them, add one on the end, and put them in order.",
       "Say what a line of Python is going to print BEFORE it runs.",
       "Write the program that runs a playlist, from nothing."
      ],
      "notes": "SAY these as written. The third one is the odd one out and it is deliberate: predicting is a skill in its own right, and the Match is fifteen minutes of practising it.\n\nWHY IT MATTERS: up to now one name has held one thing. Today one name holds twenty. Almost everything they will ever write afterwards depends on that.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The one new idea today",
      "bullets": [
       "A name can hold a whole set of things at once, in order.",
       "The places are numbered, and the numbering starts at 0.",
       "You can take one out, count them, add one on, and sort them.",
       "Everything else about writing Python is what you already do."
      ],
      "notes": "SAY it as written. The 0 is worth saying twice — it is the single thing this hour goes wrong on, and the film spends a whole part on it.\n\nDO NOT call it a list yet if you can help it. The film builds the picture first — a rack of numbered boxes — and the word lands better after the picture.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "How the hour is laid out",
      "bullets": [
       "A short film, then straight into the Match against a partner.",
       "A second short film, then three builds.",
       "Then twelve minutes writing the playlist engine — no pieces, you type it.",
       "Two short screens at the end."
      ],
      "notes": "SAY it as written. The Match coming early is unusual and worth flagging, because a room that expects to build first will be thrown by it.\n\nWHY THE MATCH IS EARLY: it is fifteen minutes of reading Python closely, against somebody. Everything they build afterwards is easier for having done it.\n\nWHEN TO MOVE: straight on."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "Two things before we start",
      "bullets": [
       "No music plays today. Nothing here makes a sound.",
       "The playlist is a set of song names in a program — that is all.",
       "In the Match you are guessing what Python will print, not racing.",
       "Getting one wrong costs you nothing. There is no penalty anywhere in it."
      ],
      "notes": "SAY the first two now, before anybody asks. Every class asks whether real music plays, and the answer landing early saves you three interruptions later.\n\nSAY: \"The Match is not a race. You are working out what a line of Python is going to print, and you get as long as you need.\"\n\nWHEN TO MOVE: on to the film slide, then let them go."
     }
    ]
   },
   {
    "id": "filma",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The first film — on your own screen",
      "bullets": [
       "It plays on your own computer, not on the board.",
       "No sound, so every word you need is written on the screen.",
       "Four parts, and the buttons underneath jump to any part.",
       "Just under four minutes."
      ],
      "notes": "WHERE THE CLASS IS: about to start the first film on their own machines.\n\nSAY: \"The film is on your screen, not mine. It has no sound at all. It is just under four minutes long, in four parts, and the buttons underneath take you back to any of them.\"\n\nWHAT THEY WILL SEE: a player with four buttons under it, named \"One box, then a rack of them\", \"Counting starts at 0\", \"How many things are in the list?\" and \"Adding one on the end\". A pupil can jump to any part while she is on this screen.\n\nDO NOT play it on the board — it is written to be read at each pupil's own pace.\n\nWHILE IT RUNS: walk the room and check everybody is on it. You will want the room together for the next slide.\n\nWHEN TO MOVE: when most of the room is past it. Pull the stragglers up — the Match needs everybody at once.",
      "shot": "film"
     }
    ]
   },
   {
    "id": "match",
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — eyes front · The Match",
      "bullets": [
       "You are about to be given a partner. The website chooses.",
       "You are not told who they are, and they are not told who you are.",
       "You each get a call sign — Director 3, Editor 5 — and that is what you are.",
       "Six rounds. You both say what a line of Python will print.",
       "You both commit first, THEN you see each other's. Nobody copies."
      ],
      "notes": "WHERE THE CLASS IS: first film finished, eyes front, everybody together. THIS SLIDE IS THE ONE TO SLOW DOWN ON, especially the first time you run a paired activity.\n\nSAY: \"In a moment the website pairs you with somebody else in this room. You do not choose and I do not choose — it pairs whoever is ready at the same time.\"\n\nTHEN SAY: \"You are not told who your partner is and they are not told who you are. You get a call sign instead — Director 3, Editor 5, and so on. The screen tells you yours.\"\n\nTHEN SAY, and this is the part that makes it work: \"You will both see the same line of Python. You each say what you think it prints. Neither of you sees the other's answer until you have BOTH said yours. So there is no point waiting to see what they put.\"\n\nTHEN SAY: \"Then the line actually runs, and you both find out.\"\n\nONE ROUND HAS NO OPTIONS: on round 2 neither pupil is given answers to choose from — they type what they think it prints. Say so; a pupil who expects buttons and gets a typing box wastes half a minute working it out.\n\nTHE LAST TWO ROUNDS ARE MEANT TO BE GOT WRONG. Rounds 5 and 6 are on a loop and on sort, and nothing has taught either. Each one puts a GUESS ROUND banner up before it starts, saying nobody has taught this yet and there are no points either way. Expect a room full of wrong answers there and say beforehand that this is the design, not a test — round 6 in particular catches nearly everybody, and the second film explains it straight afterwards.\n\nIF THE CLASS IS AN ODD NUMBER: the website holds the last three and puts them in one group of three. You do not have to do anything.\n\nIF SOMEBODY IS STILL WAITING: they are not stuck, and they do not need you. A cartoon theatre critic called Margo keeps them company, and after a short wait the screen itself offers \"Play the computer\" — that pupil then plays all six rounds on their own screen and keeps the badge. Nothing here needs a teacher to release it, which is what makes it safe on a cover day.\n\nWHEN TO MOVE: next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "While you wait",
      "shot": "wait",
      "size": 15,
      "bullets": [
       "You might have to wait for somebody to play against. Nothing is wrong: stay on this screen.",
       "While you wait, a cartoon theatre critic called Margo keeps you company.",
       "The moment somebody is ready, the screen changes by itself.",
       "If you have waited a long time, the screen offers you a button marked Play the computer. Press it and you play all six rounds on your own."
      ],
      "notes": "WHERE THE CLASS IS: pupils finish the film at different times, so they reach the Match at different times — the first ones through will wait.\n\nSAY it with the picture up: \"If you get this screen, you are in the queue and nothing is wrong. The website matches whoever is ready at the same time. Margo is there to keep you company.\"\n\nWHAT THEY WILL SEE: the picture is the waiting card, with Margo on it. She mostly talks to herself and is not a real chatbot, though she has one line for anything a pupil types at her — and she vanishes the moment an opponent arrives.\n\nIF SOMEBODY IS STILL WAITING: they do not need you. After a longer wait the screen itself offers \"Play the computer\", which runs all six rounds on that pupil's own screen, badge included. Nothing on this screen needs a teacher to release it.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "You have an opponent",
      "shot": "matched",
      "size": 15,
      "bullets": [
       "This card appears the moment the website has found you somebody to play against.",
       "The screen tells you your opponent's call sign. It also tells you what you are called on their screen.",
       "Real names stay secret — theirs and yours — until the Match ends.",
       "Press Start the Match. You both see the same code at the same moment."
      ],
      "notes": "SAY it with the picture up: \"This is the card you get when you have an opponent. It tells you their call sign and yours. That is the only name either of you sees until the Match is over. Press Start the Match.\"\n\nWHAT THEY WILL SEE: the picture is the MATCHED card, with two call signs on it — hers, and her opponent's. The names on the picture are examples: every pair gets its own.\n\nTHE ONE TO STRESS: real names stay out of everything until the Match ends, when the screen tells each pupil who she was playing. You can see who is matched with whom on the Live tab, by call sign with real names in brackets.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "What the Match looks like",
      "bullets": [
       "The lines of Python are in the middle of the card. Read them before you choose.",
       "You choose or type what it prints, then press Lock in my prediction.",
       "Once you lock in, the answers switch off and the screen waits for your opponent.",
       "When you have both locked in, the code runs for real, and both predictions sit beside what it really printed.",
       "Getting one wrong costs you nothing. Read the line that explains it, then press Next round."
      ],
      "notes": "SAY the bullets aloud, naming each part of the screen as you reach it. There is deliberately no picture of a round on this slide: any round photographed shows that round's code and its answer, and the Match is played after this slide.\n\nTHE ONE TO STRESS: the reveal is the line really running. It is not a stored answer and it is not marking — the class is watching Python do it.\n\nAND: locking in is final for that round, and nothing is shown until both have done it — so there is nothing to gain by waiting to see what the other one puts.\n\nIF A PAIR DISAGREES AND BOTH ARE WRONG: that is the best thing that can happen and it is worth saying so. Nothing is deducted.\n\nWHAT YOU CAN SEE: on the Live tab, the Pairing panel shows who is paired with whom, by call sign with real names in brackets, and Channel opens what a pair has sent each other.\n\nWHEN TO MOVE: send them in. This runs about eleven minutes.",
      "size": 15
     }
    ]
   },
   {
    "id": "filmb",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The second film",
      "bullets": [
       "Again on your own screen, again no sound.",
       "It picks up exactly where the Match left off.",
       "Three parts. Just under four minutes.",
       "It includes the one that caught nearly everybody."
      ],
      "notes": "WHERE THE CLASS IS: Match finished. Some pairs will be talking about the round that caught them — let that run for fifteen seconds, it is the point of the activity.\n\nSAY: \"This is the second film, and it works like the first: it is on your screen, it has no sound, and it is just under four minutes long. It carries straight on from the Match, and it explains the round that caught most of the room.\"\n\nWHAT THEY WILL SEE: a player with three buttons under it, named \"Taking one out\", \"Taking just the first three\" and \"Putting the titles in order, and the trap that catches people\".\n\nWHEN TO MOVE: when most of the room is past it.",
      "shot": "filmb"
     }
    ]
   },
   {
    "id": "bench",
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "2",
      "heading": "STOP — eyes front · The three builds",
      "bullets": [
       "Three builds, and they get harder.",
       "The first is written for you: read it and run it.",
       "The second is in pieces and you put it in order.",
       "The third is the one that carries the badge.",
       "All three RUN. If one stops, read the plain line under the red."
      ],
      "notes": "WHERE THE CLASS IS: second film finished, eyes front. One minute here saves you ten walking the room.\n\nSAY: \"Three builds. The first is already written — read it and run it. The second is in pieces. The third is yours to work out and it is the one that carries the badge.\"\n\nABOUT THE THIRD BUILD: six lines are on the card and four of them make the working program — the job is to use all four. Two are there to be read and left alone: one uses a word lists do not have, and one asks for position 3 in a list of three. The title added by the append line is the pupil's own to invent, so no two programs read the same. And a pupil who prints the right number using only two lines is refused by the card itself, with a message saying which lines the job asks for — so \"but it printed 3\" is answered on screen before it reaches you.\n\nDO NOT walk anybody through the third from the front.\n\nSAY ABOUT ERRORS: \"When a program stops, Python puts up a red message and there is a plain English line underneath it. Read that line first.\"\n\nWHEN TO MOVE: next slide, then send them in."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "What a build screen looks like",
      "bullets": [
       "The program is on the left. The console is on the right.",
       "RUN is at the bottom. Nothing happens until it is pressed.",
       "The console shows exactly what your program printed. The first build prints Now Playing and three titles.",
       "If Python stops, the console goes red. Read the plain line under the red first."
      ],
      "notes": "SAY it with the picture up, pointing at each part.\n\nWHAT THEY WILL SEE: the picture is the first build after its run — the six lines on the left, and on the right the console printing Now Playing - Top 3 and three titles, with IT WORKS underneath. That console is the shape of every playlist engine in the hour: make the list, add one, take one out, print the first three.\n\nTHE ONE TO STRESS: the console shows what the program REALLY did. When it is not what the target says, read the console and the lines above it side by side, and find the first line that is different.\n\nSAY ABOUT ERRORS: \"When a program stops, Python puts up a red message and there is a plain English line underneath it. Read that line first.\"\n\nWHEN TO MOVE: next slide.",
      "shot": "nowplaying"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The lines are in the wrong order",
      "shot": "tray",
      "size": 15,
      "bullets": [
       "In Build 3 you get six lines. They sit on the left in a mixed-up order. Two of them do not belong in the program. The order they sit in is not a clue. You work out the right order yourself.",
       "Four of the six make the working program. Two are there to be read and left alone.",
       "Click a line to move it into Your program, or drag it. Some lines have gaps you type into.",
       "To take a line back, press the button beside it that says Put this line back.",
       "RUN switches on as soon as there is at least one line in Your program."
      ],
      "notes": "WHERE THE CLASS IS: about to open the third build, the one that carries a badge.\n\nSAY it with the picture up, pointing at each part: \"The six lines are on the left, and your program is on the right. Four of them make the working program and two are wrong on purpose. The order on the left is not a hint. You work out the correct order yourself.\"\n\nWHAT THEY WILL SEE: the picture is the third build before a line has been moved — six shuffled lines with their gaps, the empty program, and the RUN button still switched off.\n\nTHE ONE TO STRESS: the platform shuffles the lines on THIS build afresh every time the card opens, for every pupil — the screen does not announce this, but it is true — so two neighbours see different orders, and the position of a line on the next desk tells her nothing. That is worth saying out loud, kindly, once. The second build is different: its four lines sit in the same order for everybody, and each pupil gets one go at it.\n\nDO NOT walk the class through Build 3 from the front of the room. They do it themselves.\n\nWHEN TO MOVE: send them in."
     }
    ]
   },
   {
    "id": "engine",
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "3",
      "heading": "STOP — eyes front · The engine",
      "bullets": [
       "Twelve minutes. You type this one — there are no pieces to drag.",
       "Five jobs: add a song, take one out, pick one at random, put them in A to Z order, and print Now Playing with the first three.",
       "The random one uses Python nobody has shown you. The card teaches it before you need it.",
       "Your five jobs sit along the top of the card, and they tick only after you press RUN."
      ],
      "notes": "WHERE THE CLASS IS: the three builds finished, eyes front. This is the biggest block of the hour and the hardest, and the room needs to know what finished looks like.\n\nSAY: \"You have twelve minutes, and you type this one from scratch — there are no lines to drag. It has five jobs to do, and they are listed across the top of the card so you can see which ones you have done.\"\n\nTHEN SAY: \"Those five are not read off your program. They watch your program while it runs. So if you have written the right thing and it still says NOT YET — have you pressed RUN since you changed it?\"\n\nTHAT ONE SENTENCE answers most of what you will be asked in the next twelve minutes.\n\nTHE ONE PIECE OF NEW PYTHON: the third job picks a song at random, and nothing before this hour has taught that. The card teaches it at the top, in two lines — import random on the very first line of the program, and random.choice(playlist) to pick one title out. You do not need to teach it from the front; you do need to know it is there, because it is the job pupils ask about.\n\nABOUT THE TWO PARTS: the card shows one thing at a time. The first face says what she is making before anything can be typed; Start writing gives her the page where she types, and the console is not on that page until she presses RUN. The next two slides are those two faces.\n\nWHEN TO MOVE: next slide, then walk the room."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "First you plan",
      "shot": "plan",
      "size": 15,
      "bullets": [
       "The card starts by showing you the goal and the five jobs, in the order you do them.",
       "Read the five jobs before you type anything. They are what the card checks.",
       "Press the button marked Start writing. The card turns into the page where you type."
      ],
      "notes": "SAY, with the picture up: \"The card starts by telling you what your engine has to do — five jobs, in order. When you press Start writing, the card turns into the page where you type, and those same five jobs move up to the top so you can see them the whole time.\"\n\nWHAT THEY WILL SEE: the picture is the PLAN face — the goal, the five jobs, and the Start writing button. Nothing can be typed on this face, and that is deliberate: she reads what the engine has to do before she can start.\n\nWHEN TO MOVE: next slide."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "Then you type",
      "bullets": [
       "You type your program into the black space. It numbers your lines for you.",
       "Tab moves you four spaces in — that is how lines go inside a loop.",
       "The five jobs are along the top. Each job ticks when your program really does that job.",
       "If you are stuck, press Show me the shape or Write the shape for me. You lose no points for using either."
      ],
      "notes": "SAY it with the picture up.\n\nWHAT THEY WILL SEE: the picture is the page where she types, before a character has been typed — the five jobs along the top, the empty box with its line numbers, and the help row under it.\n\nABOUT THE HELP: everything on that card is free — no points are taken for opening any of it, and nobody is shown who used it. Say that plainly. A pupil who thinks help costs her something will sit and do nothing instead, which costs her more.\n\nIF THE RANDOM JOB WILL NOT TICK, it is one of two things and the card's own nudge says both: the first line of the program has to read import random, and the line that prints Tonight has to use random.choice. Ask which of the two is missing rather than reading the program yourself.\n\nABOUT INDENTING: Tab puts four spaces in. Pupils who have only ever dragged blocks have never had to indent anything, and this is the first hour they meet it.\n\nWHEN TO MOVE: send them in.",
      "shot": "bench"
     }
    ]
   },
   {
    "id": "finishing",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "size": 15,
      "heading": "The last three screens",
      "bullets": [
       "First a screen of three extra jobs. They are optional and none of them is marked.",
       "Then one question about append. That one IS marked.",
       "Then you put three short lines of Python in the right order. You get one go, and you are shown the working order afterwards.",
       "You are told how you did at the very end, not as you go.",
       "Then How did it go? Nobody leaves without finishing it."
      ],
      "notes": "SAY: \"One marked question, then a short ordering puzzle. You are told whether you were right, and why, at the very end of the lesson — after the How did it go? screen.\"\n\nABOUT THE COMMENT BOX on the How did it go? screen: it goes to you and to nobody else.\n\nWHAT THEY WILL SEE: the picture is the extra-jobs screen — three jobs, none of them ticked, and the button at the bottom that carries her straight on.\n\nEXTRA JOBS: every pupil lands on the extra-jobs screen after the engine — it is not a reward for finishing early. There are three of them, they carry no points at all, nothing there is marked or saved, and a button on it carries a pupil straight on. Say so, or a pupil who thinks she is missing marks will rush what matters.\n\nWHEN TO MOVE: straight on to the closer.",
      "shot": "extras"
     }
    ]
   },
   {
    "id": "closer",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Finish How did it go? Nobody leaves without it.",
       "Sign out every time. Anything the next person does looks like you.",
       "Your playlist engine is saved. It will still be there next lesson."
      ],
      "notes": "SAY the sign-out line every lesson without exception. On shared C2k machines it is the single habit that matters most.\n\nSAY: \"Your engine is saved. You do not need to write it down or email it to yourself.\"\n\nLAST THING: if the Match went well, say so. It is the first time these pupils have worked against a partner they could not see, and a sentence about how they handled it makes the next one easier to run."
     }
    ]
   }
  ]
 },
 "j3-04": {
  "id": "j3-04.deck",
  "lesson": "j3-04",
  "driveFileId": "1W8Ga2dgqgdzxZheI3j1cQIqMXjqN7G1h-QXqIBYHFP8",
  "year": "j3",
  "theme": {
   "id": "control-room",
   "name": "The Control Room",
   "ground": "#08090F",
   "panel": "#14161F",
   "accent": "#5AA9FF",
   "accent2": "#FF6EC7",
   "text": "#FFFFFF",
   "dim": "#B9C2D6",
   "display": "IBM Plex Mono",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J3 Lesson 4 · The Rescue (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "rescue",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 4 · The Rescue",
      "sub": "J3 · Lesson 4 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in, opening the class link. The lesson opens on the Do-Now, a short set of questions from earlier lessons that mark themselves. Take the register while it runs.\n\nSAY: \"Log in, open the class link and do the warm-up questions. When they are done, stop and look up.\"\n\nDO NOT describe what comes after the warm-up. What pupils meet on screen is meant to be a surprise, so say nothing about it beyond these slides."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "Today you meet functions",
      "bullets": [
       "A function is a set of lines with a name. You write it once and use it as often as you like.",
       "You will write your own functions in Python.",
       "You are guided the whole way. Every step shows you what to do, and more help appears if a line is not right."
      ],
      "notes": "SAY these as they are written. Do not explain functions now: the lesson teaches them step by step."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Headphones on",
      "bullets": [
       "Put your headphones on now.",
       "Sound is part of this lesson.",
       "No headphones? Every step still works with the sound off."
      ],
      "notes": "SAY: \"Headphones on now, please. Sound is part of today. If you have no headphones, every step still works with the sound off.\""
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "On your own",
      "bullets": [
       "Work on your own screen, on your own.",
       "Do not talk to anyone about what you see, today or afterwards. Let everyone find it for themselves.",
       "Stuck? Put your hand up."
      ],
      "notes": "SAY: \"Today you work completely on your own. No talking, and no telling anyone what you see, today or at break. Let everybody find it for themselves. If you are stuck, put your hand up.\""
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Read every screen",
      "bullets": [
       "Read everything that appears on your screen before you type.",
       "Try your best at every step. If a line is not right, the screen tells you what to change.",
       "Your place is saved at every step."
      ],
      "notes": "SAY: \"Read every word on your screen before you type. Try your best. If a line is not right, the screen tells you what to change. Your place is saved at every step.\""
     }
    ]
   },
   {
    "id": "story",
    "chunk": "rescue",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "Start now",
      "bullets": [
       "Headphones on.",
       "On your own, no talking.",
       "Read everything on your screen.",
       "Need to leave the room? Press Pause, bottom left."
      ],
      "notes": "SAY: \"Start now. Headphones on, on your own, and read everything on your screen.\"\n\nTHEN: circulate for the rest of the hour. Chapter 2 and chapter 4 are where pupils most often slow down. A stuck pupil should read the card again: help grows each time a line is wrong."
     }
    ]
   },
   {
    "id": "finishing",
    "chunk": "exit",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The last screens",
      "bullets": [
       "At the end there are 5 questions. They are marked.",
       "Then comes the How did it go? screen. Everybody does it.",
       "Ten minutes left and not at the end yet? Press the button at the bottom to go to the 5 questions. You can go back afterwards."
      ],
      "notes": "SAY: \"With about ten minutes to go, if you are not at the end yet, press the button at the bottom that takes you to the 5 questions. You can go back afterwards. Everybody finishes the How did it go? screen.\""
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "close",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Finish the How did it go? screen. Nobody leaves until it is done.",
       "Sign out every time. If you do not, the next person at this computer is still signed in as you.",
       "Your place is saved.",
       "Remember: tell nobody what you saw today."
      ],
      "notes": "SAY the sign-out line every lesson without exception. On shared C2k machines it is the single habit that matters most. Remind them to keep today a surprise for other classes."
     }
    ]
   }
  ]
 },
 "j3-05": {
  "year": "j3",
  "theme": {
   "id": "control-room",
   "name": "The Control Room",
   "ground": "#08090F",
   "panel": "#14161F",
   "accent": "#5AA9FF",
   "accent2": "#FF6EC7",
   "text": "#FFFFFF",
   "dim": "#B9C2D6",
   "display": "IBM Plex Mono",
   "body": "Inter"
  },
  "id": "j3-05.deck",
  "lesson": "j3-05",
  "driveFileId": "1SD1-XW5KmBXLnvde1SrwPca10f7HLxslikDyL97pgdE",
  "deckName": "KS3 DT · J3 Lesson 5 — Bug Bounty (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "twolights",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Lesson 5 · Bug Bounty",
      "sub": "J3 · Lesson 5 of 17",
      "notes": "WHERE THE CLASS IS: coming in, logging in, opening the class link. The lesson opens on the Do-Now, a short set of questions from earlier lessons that mark themselves. Take the register while it runs.\n\nSAY: \"Log in, open the class link and do the warm-up questions. When they are done, stop and look up.\"\n\nDO NOT describe what comes after the warm-up. What pupils meet on screen is meant to be a surprise, so say nothing about it beyond these slides.",
      "bullets": []
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "Today you find faults",
      "bullets": [
       "Python's red lines name the line and the fault. You will read them first.",
       "Some faults are silent: nothing is red and nothing happens. You will find those too.",
       "You will meet one new word, return. The lesson teaches it when it is needed."
      ],
      "notes": "SAY these as they are written. Do not explain return now: the lesson teaches it when it is needed."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Headphones on",
      "bullets": [
       "Put your headphones on now.",
       "Sound is part of this lesson.",
       "No headphones? Every step still works with the sound off."
      ],
      "notes": "SAY: \"Headphones on now, please. Sound is part of today. If you have no headphones, every step still works with the sound off.\""
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "On your own screen",
      "bullets": [
       "Every step shows you what to do.",
       "Read every screen before you type.",
       "Stuck? Press Help. Either of you can, and it opens on both screens.",
       "The Fixer can press I’m stuck. The Reader can press Show where."
      ],
      "notes": "SAY: \"Everything you need is on your own screen. Every step shows you what to do. Read every screen before you type. If you are stuck, press the orange Help button. Either of you can press it, and it opens on both screens. The Fixer can press I’m stuck, so your partner knows. The Reader can press Show where, to point at the problem.\""
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Stay on the class link",
      "bullets": [
       "Keep the class link open the whole hour.",
       "If a screen says to share one computer, share with the person beside you and take turns.",
       "Do not close the tab; your place is saved."
      ],
      "notes": "SAY: \"Keep the class link open the whole hour. If your screen ever says to share one computer, share with the person beside you and take turns. Do not close the tab with the class link. Your place is saved.\"\n\nDO NOT say anything more about who works with whom. The screen tells pupils when to share."
     }
    ]
   },
   {
    "id": "story",
    "chunk": "twolights",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "STOP — eyes front · Short of time?",
      "bullets": [
       "At minute 48, point to the Short of time? button at the top. Press it only if you are still in the story.",
       "It shows the lines that are left."
      ],
      "notes": "SAY at minute 48 only: \"Eyes front for a moment. If you are still in the story, press the button at the top called Short of time? It shows you the lines that are left. Type them and you reach the end.\"\n\nTHEN: back to circulating."
     }
    ]
   },
   {
    "id": "finishing",
    "chunk": "exit",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The last screens",
      "bullets": [
       "Five questions, then How did it go.",
       "Then more faults to fix, if you want them."
      ],
      "notes": "SAY: \"At the end there are five questions. They are marked, so answer on your own. Then everybody does “How did it go?” After that, there are more faults to fix if you have time.\""
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "close",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Sign out.",
       "Lesson 6 is Data and AI."
      ],
      "notes": "SAY: \"Sign out before you go.\" Say it every lesson, without exception. Pupils share C2k machines, so signing out matters. Remind them not to tell other classes the story from today's lesson."
     }
    ]
   }
  ]
 },
 "j3-06": {
  "id": "j3-06.deck",
  "lesson": "j3-06",
  "driveFileId": "1ODW-b71fRBj6uCmGvKSQk0LnpdLsqz5yl9L9g25cSZo",
  "year": "j3",
  "theme": {
   "id": "control-room",
   "name": "The Control Room",
   "ground": "#08090F",
   "panel": "#14161F",
   "accent": "#5AA9FF",
   "accent2": "#FF6EC7",
   "text": "#FFFFFF",
   "dim": "#B9C2D6",
   "display": "IBM Plex Mono",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J3 Lesson 6 — Data Newsroom (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "nightdesk",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "The Night Desk",
      "sub": "Today you find out if a headline is telling the truth. You check it against the facts it came from. Your feed, adverts and the news tell you things every day. Some are not true.",
      "notes": "WHERE THE CLASS IS: the class is coming in, logging in and opening the class link. The lesson opens on the Do-Now: five questions from earlier lessons that mark themselves. Take the register while the class works on it.\n\nSAY: read the sentences on the slide aloud, once, then stop. Say nothing about what happens on screen. The hour is a surprise."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "What you will do today",
      "bullets": [
       "Ask a table a question by typing a rule.",
       "Join two rules with AND or OR. AND needs both. OR needs one.",
       "Use BETWEEN to keep every number from one end to the other.",
       "Use NOT to keep the rows that a rule does not match.",
       "Say if the numbers back a headline. If they do not, say why."
      ],
      "notes": "SAY: these are the five things. Do not explain them now. The screens teach them one at a time, with an example before every ask."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Headphones on",
      "bullets": [
       "The hour has sound. Put your headphones on now.",
       "No headphones? Press the speaker button to turn sound off.",
       "Every sound has its words on the screen too. Nothing is lost."
      ],
      "notes": "SAY: headphones on. If you have none, turn the sound off with the speaker button."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "On your own",
      "bullets": [
       "You work through your own screens at your own pace.",
       "Stuck? Press Hint. The last hint shows the rule.",
       "Hints never cost you anything."
      ],
      "notes": "SAY: this is your own hour. Stuck means press the hint button, not put your hand up."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Read every screen",
      "bullets": [
       "Every screen says what to do and when it is done.",
       "The strip at the top shows which part you are in.",
       "Lost? Read the screen again from the top."
      ],
      "notes": "SAY: nothing on these screens is decoration. Read every line."
     }
    ]
   },
   {
    "id": "story",
    "chunk": "nightdesk",
    "stop": true,
    "slides": [
     {
      "kind": "stop",
      "bg": "stop",
      "beacon": "1",
      "heading": "Start now",
      "bullets": [
       "Open the link and sign in with your school account.",
       "Start with the five warm-up questions.",
       "When a screen says Finish, you are done."
      ],
      "notes": "SAY: go. Leave the deck on this slide for the rest of the hour."
     }
    ]
   },
   {
    "id": "finishing",
    "chunk": "exit",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The last screens",
      "bullets": [
       "When you reach the badges, you are nearly finished.",
       "Five last questions on today, then one about how it felt.",
       "Press Finish. Everything you did is saved."
      ],
      "notes": "SAY: when you see your badges, you have about ten minutes left. Finish the last questions."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "close",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before you leave",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Your work is saved. You have nothing to hand in.",
       "Finished early? The last screen offers more to try."
      ],
      "notes": "SAY: everything is saved. See you in a fortnight."
     }
    ]
   }
  ]
 },
 "j3-07": {
  "id": "j3-07.deck",
  "lesson": "j3-07",
  "driveFileId": "1SRGKjmilrd4nV5fpv8jUk873JCcnu3-zmDFFVooiSbU",
  "year": "j3",
  "theme": {
   "id": "control-room",
   "name": "The Control Room",
   "ground": "#08090F",
   "panel": "#14161F",
   "accent": "#5AA9FF",
   "accent2": "#FF6EC7",
   "text": "#FFFFFF",
   "dim": "#B9C2D6",
   "display": "IBM Plex Mono",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J3 Lesson 7 — Teach It To See (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "see",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Teach It To See",
      "sub": "Today you teach your computer to know your drawings. Then you find out how it goes wrong.",
      "notes": "WHERE THE CLASS IS: the class is coming in, signing in and opening the class link. The lesson opens on one drawing of anything, and the computer says it has no idea. Then come five warm-up questions from earlier lessons. They mark themselves. Take the register while the class works.\n\nSAY: read the two sentences on the slide aloud. Then check that every pupil is sitting beside a partner."
     },
     {
      "kind": "objectives",
      "bg": "section",
      "heading": "What today is about",
      "bullets": [
       "Teach a computer to tell two things apart by giving it examples.",
       "Say why a computer gets another person’s drawings wrong.",
       "Show that a computer can be wrong even when it is very sure.",
       "Say when a person should check a computer’s answer."
      ],
      "notes": "SAY: these are the four things you will be able to do by the bell. Do not explain them now. The screens teach them one at a time."
     }
    ]
   },
   {
    "id": "parts",
    "chunk": "see",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 1 · Teach it",
      "bullets": [
       "Choose two things to teach your computer.",
       "Draw three of each in the white box.",
       "Your computer learns from your six drawings.",
       "Then you test it with four new drawings.",
       "If you are stuck, press the green button that says Stuck? Show me."
      ],
      "notes": "WHERE THE CLASS IS: the warm-up questions are finished and the screen to choose two things is open.\n\nSAY: choose any two things. Draw quickly. The drawings do not need to be good. Press the yellow button after each one.",
      "shot": "see-teach"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 2 · Fool it · Swap seats",
      "bullets": [
       "Your computer has only seen your drawings.",
       "Swap seats with the person beside you.",
       "Your partner draws six drawings on your computer.",
       "Then you see how many it got right.",
       "Nobody beside you? Press Nobody is beside me."
      ],
      "notes": "WHERE THE CLASS IS: pupils have tested their own computers and reached the screen that asks who draws next.\n\nSAY: swap seats with your partner now. Draw on their computer the way you always draw. Do not copy their drawings.\n\nWATCH FOR: a pupil with no partner. That pupil presses Nobody is beside me, and the computer brings drawings from another person.",
      "shot": "see-fool"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Part 3 · Sure and wrong",
      "bullets": [
       "Go back to your own seat.",
       "Draw a cat. Your computer has never seen one.",
       "See what your computer calls your cat.",
       "Read how sure it is.",
       "Then you choose when a person must check its answer."
      ],
      "notes": "WHERE THE CLASS IS: back in their own seats after the swap.\n\nSAY: your computer only knows your two things. Draw a cat and see what happens.\n\nAFTER THIS PART: each pupil names the computer, picks its weak spot and keeps a card about it. The card is used again in Lessons 8 and 9.",
      "shot": "see-sure"
     }
    ]
   },
   {
    "id": "more",
    "chunk": "see",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "More to try",
      "bullets": [
       "You have your card. Now there are ten extra activities.",
       "They are optional. You can do them in any order.",
       "You can leave an activity at any time."
      ],
      "notes": "WHERE THE CLASS IS: the fastest pupils have their cards, about 35 minutes into the lesson. Leave this slide up while the rest of the class finishes Parts 1 to 3.\n\nSAY: when you have your card, choose any extra activity.",
      "shot": "see-more"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Three questions for the room",
      "bullets": [
       "Why did your computer get your partner’s drawings wrong?",
       "Why did your computer call a cat one of your two things?",
       "When should a person check a computer’s answer?"
      ],
      "notes": "WHEN: about fifteen minutes before the bell. Ask the class to stop and look up.\n\nSAY: ask each question on the slide in turn. Take two or three answers to each question. Do not give the answers yourself. The end questions ask about the same ideas."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "exit",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Go to the end questions",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Press Go to the end questions now. The button is at the top of every screen.",
       "Your drawings are saved. You lose nothing.",
       "Answer the five questions. Then say how the lesson went and if you enjoyed it.",
       "Press Finish. You have nothing to hand in."
      ],
      "notes": "WHEN: ten minutes before the bell.\n\nSAY: press Go to the end questions now, even if you are in the middle of a drawing. Your drawing is saved."
     }
    ]
   }
  ]
 },
 "j3-08": {
  "id": "j3-08.deck",
  "lesson": "j3-08",
  "driveFileId": "1g7GUCHDY5Rh0v6xdlIjjmC_InbW2o0SCEqdf5jGNm6A",
  "year": "j3",
  "theme": {
   "id": "control-room",
   "name": "The Control Room",
   "ground": "#08090F",
   "panel": "#14161F",
   "accent": "#5AA9FF",
   "accent2": "#FF6EC7",
   "text": "#FFFFFF",
   "dim": "#B9C2D6",
   "display": "IBM Plex Mono",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J3 Lesson 8 — The Intern (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "hour-first",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "The Intern",
      "sub": "Today you use AI to help you write code, and learn where it cannot be trusted.",
      "notes": "WHERE THE CLASS IS: the class is coming in, signing in and opening the class link. The lesson opens with a café till the Intern wrote, and one button: Ship it. Then come five warm-up questions from earlier lessons. They mark themselves. Take the register while the class works.\n\nSAY: log in, open the class link and follow your screen."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Today: AI writes code fast. You check it.",
      "bullets": [
       "AI code can look right, sound sure and still be wrong.",
       "A test is the way to find out.",
       "You decide what ships."
      ],
      "notes": "WHEN: once most of the class has clicked Ship it and seen the customer complain.\n\nSAY: read the three lines aloud. Do not explain them now. The four parts teach them one at a time."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour runs",
      "bullets": [
       "Two minutes on screen, then five warm-up questions.",
       "Work through four parts in order.",
       "Then try more activities, in any order.",
       "Last, answer five end questions."
      ],
      "notes": "WHEN: once the warm-up questions are under way.\n\nSAY: nothing in the four parts can be failed. If a test fails or an answer is wrong, the screen says so and you try again. The last part's clock is part of the story: it never stops you. If you are stuck, click Stuck? Show me. It shows you what to do."
     }
    ]
   },
   {
    "id": "parts",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Test it",
      "bullets": [
       "A test calls the code with values where you already know the answer.",
       "total(2, 5) should give 7.",
       "If the code gives something else, the test fails."
      ],
      "notes": "WHERE THE CLASS IS: the warm-up questions are done and pupils are running three tests on the café till.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: you know the right answer before you run the code. The test shows whether the code agrees."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The inbox",
      "bullets": [
       "AI code can turn out four ways.",
       "A red line: it made something up.",
       "Every test fails: it did the wrong job.",
       "Some tests fail: one small slip.",
       "Every test passes."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Test it are testing four pieces of code from the Intern.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: run the tests on each piece and record what you saw. Not every piece is broken."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Your own test",
      "bullets": [
       "One passing test proves very little.",
       "total(2, 2) gives 4 whether the code adds or multiplies.",
       "Test with values the AI did not try."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished The inbox are writing a test of their own.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: the Intern ran one test and it passed. Choose a value that would catch it out."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Your call",
      "bullets": [
       "Test first.",
       "Then ship it, mend it or send it back.",
       "Shipping broken code costs the most."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Your own test are running a working day of three tickets.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: every choice costs time on the clock. The clock is part of the story: it never stops you, and you can try the day again."
     }
    ]
   },
   {
    "id": "more",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "More to try",
      "bullets": [
       "Quick review · Mend it · Made up or real?",
       "Ask it better · Break it · What will it print?",
       "Beat the Intern · It sounds sure",
       "Keep it out · Find the line",
       "Choose any, in any order. You can go to the end questions at any time."
      ],
      "notes": "WHERE THE CLASS IS: the fastest pupils have finished Your call. Leave this slide up while the rest of the class finishes the four parts.\n\nSAY: choose anything from the list. You can go back to the list at any time.\n\nTHE TEN: Quick review: Does the code do the job? Judge fast for 90 seconds. Mend it: Three broken lines. Type each one right. Made up or real?: Eight list tools. The Intern invented four of them. Ask it better: Choose the request that gets better code. Break it: Find three numbers that make the code fail. What will it print?: Read the code. Say what appears. Beat the Intern: Write the line yourself. The tests judge you. It sounds sure: Guess from its message. Then run the tests. Keep it out: What should never be pasted into an AI tool? Find the line: Longer code. Click the one line that is wrong."
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "exit",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before the bell",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Click Go to the end questions now. It is at the top of every screen.",
       "Answer the five questions. Then say how it went and if you enjoyed it.",
       "Everything you did is saved."
      ],
      "notes": "WHEN: six minutes before the bell.\n\nSAY: everyone click Go to the end questions now, even if you are in the middle of something. It is saved.\n\nTHEN: when the end questions are done, ask one pupil where they might use AI to help with code. Ask another what they will do before they trust what it writes."
     }
    ]
   }
  ]
 },
 "j3-09": {
  "id": "j3-09.deck",
  "lesson": "j3-09",
  "driveFileId": "1VBbSRayQPVZcyjHgZVSi5RmQVeTQ-W7n64twqizpOQU",
  "year": "j3",
  "theme": {
   "id": "control-room",
   "name": "The Control Room",
   "ground": "#08090F",
   "panel": "#14161F",
   "accent": "#5AA9FF",
   "accent2": "#FF6EC7",
   "text": "#FFFFFF",
   "dim": "#B9C2D6",
   "display": "IBM Plex Mono",
   "body": "Inter"
  },
  "deckName": "KS3 DT · J3 Lesson 9 — The Tribunal (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "hour-first",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "The Tribunal",
      "sub": "You weigh up the real costs of AI and reach your own verdict on it.",
      "notes": "WHERE THE CLASS IS: the class is coming in, signing in and opening the class link. The lesson opens with a short game: stop a voice clip in time. Then come five warm-up questions from earlier lessons. They mark themselves. Take the register while the class works.\n\nSAY: log in, open the class link and follow your screen."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Today: you are the judge",
      "bullets": [
       "You will judge three cases about AI.",
       "Test the evidence, give your verdict, then back it up.",
       "Opinions are never marked. Facts are."
      ],
      "notes": "WHEN: once most of the class has stopped the voice clip and clicked a first verdict.\n\nSAY: read the three lines aloud. A verdict is a decision you make after you weigh the evidence."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour runs",
      "bullets": [
       "Stop the clip and give your first verdict.",
       "Answer five warm-up questions.",
       "Judge three cases. A lawyer then appeals your rulings.",
       "Try more activities, in any order.",
       "Last, answer five end questions."
      ],
      "notes": "WHEN: once the warm-up questions are under way.\n\nSAY: a lawyer will appeal every ruling you make, so choose evidence you can defend. We will stop for a quick vote after each case. If you are stuck, click Stuck? Show me. It shows you what to do."
     }
    ]
   },
   {
    "id": "cases",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Case 1: the voice clip",
      "bullets": [
       "Conor copied Maeve's voice with AI and posted a fake clip.",
       "He says she knew. You test his claims.",
       "Clearly fine?",
       "Needs safeguards?",
       "Clearly harmful?"
      ],
      "notes": "WHERE THE CLASS IS: most of the class has closed Case 1.\n\nWHEN: when most of the class has closed this case. The vote takes one minute.\n\nSAY: hands up if your verdict was Clearly fine. Now Needs safeguards. Now Clearly harmful. One person for each verdict: which card decided it for you?",
      "shot": "tribunal-case1"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Case 2: the homework helper",
      "bullets": [
       "A school switches on an AI writing helper for all homework.",
       "Clearly fine?",
       "Needs safeguards?",
       "Clearly harmful?"
      ],
      "notes": "WHERE THE CLASS IS: most of the class has closed Case 2.\n\nWHEN: when most of the class has closed this case. The vote takes one minute.\n\nSAY: hands up if your verdict was Clearly fine. Now Needs safeguards. Now Clearly harmful. One person for each verdict: what did the homework helper do that decided it for you?",
      "shot": "tribunal-case2"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Case 3: the data centre",
      "bullets": [
       "A company wants a data centre beside a town.",
       "Clearly fine?",
       "Needs safeguards?",
       "Clearly harmful?"
      ],
      "notes": "WHERE THE CLASS IS: most of the class has closed Case 3.\n\nWHEN: when most of the class has closed this case. The vote takes one minute.\n\nSAY: hands up if your verdict was Clearly fine. Now Needs safeguards. Now Clearly harmful. One person for each verdict: how did you vote as the council, and what did the front page say?",
      "shot": "tribunal-case3"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Safeguards",
      "bullets": [
       "A safeguard is a rule or feature that stops harm.",
       "It lets something go ahead, safely.",
       "A seat belt is a safeguard. We still use cars."
      ],
      "notes": "WHEN: after the Case 3 vote. Leave this slide up while the class works through the appeal.\n\nSAY: each case had a safeguard that worked and one that changed nothing. Pick one case. Which safeguard changed nothing there, and why?"
     }
    ]
   },
   {
    "id": "more",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "More to try",
      "bullets": [
       "Appeal judge · Beat the voice clip",
       "The shop camera · Quick verdicts",
       "Fact or opinion sprint · Hang up in time",
       "Change my mind · Label it",
       "Put them in order · Fair headline",
       "Choose any, in any order. You can go to the end questions at any time."
      ],
      "notes": "WHERE THE CLASS IS: the fastest pupils have finished the appeal. Leave this slide up while the rest of the class finishes.\n\nSAY: choose anything from the list. You can go back to the list at any time.\n\nTHE TEN: Appeal judge: Ten levels. Stamp each ruling. One slip and the level is lost. Beat the voice clip (the second tile on the pupil screen): Stop the clip with the clock hidden. How close can you get? The shop camera: A fourth case: cameras that check every face. Quick verdicts: Five short situations. Can the lawyer guess what you do? Fact or opinion sprint: Sixty seconds. Sort as many as you can. Hang up in time: Six calls. Some are scams. Hang up at the first sign. Change my mind: Four loud views. Find the evidence that stops each one. Label it: Which of these need a \"Made with AI\" label? Put them in order: Four AI jobs. Put the least energy first. Fair headline: Build a headline that does not push the reader.",
      "shot": "tribunal-more"
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "exit",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before the bell",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Click Go to the end questions now. It is at the top of the screen.",
       "Answer the five questions. Then say how it went and if you enjoyed it.",
       "Everything you did is saved."
      ],
      "notes": "WHEN: five minutes before the bell.\n\nSAY: everyone click Go to the end questions now, even if you are in the middle of something. It is saved.\n\nTHEN: when the end questions are done, ask two pupils. Which case was hardest to judge? Which card decided it?"
     }
    ]
   }
  ]
 },
 "j3-10": {
  "id": "j3-10.deck",
  "lesson": "j3-10",
  "driveFileId": "1CMAt6Mpn5NYWjERKpfqQfvCVZquN2wLnYycFk8B-TaM",
  "year": "j3",
  "theme": {
   "id": "studio-desk",
   "name": "Studio Desk",
   "ground": "#EBDDC3",
   "panel": "#FFFDF8",
   "accent": "#B5341B",
   "accent2": "#0B6B66",
   "text": "#22303A",
   "dim": "#54606A",
   "display": "Nunito",
   "body": "Nunito"
  },
  "deckName": "KS3 DT · J3 Lesson 10 — Client Files (Teacher Deck)",
  "sections": [
   {
    "id": "opening",
    "chunk": "hour-first",
    "slides": [
     {
      "kind": "title",
      "bg": "title",
      "kicker": "OUR LADY'S GRAMMAR SCHOOL · DIGITAL TECHNOLOGY",
      "heading": "Client Files",
      "sub": "You turn what a client asks for into user stories you can build from.",
      "notes": "WHERE THE CLASS IS: the class is coming in, signing in and opening the class link. The lesson opens with a short game called Grab three. Ideas for an app land on a desk, and each pupil grabs three in fifteen seconds. Then come five warm-up questions from earlier lessons. The screen marks the answers. Take the register while the class works.\n\nSAY: log in, open the class link and follow your screen."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Today: working for a client",
      "bullets": [
       "A client is the person you build for.",
       "What a client wants is not always what the users need.",
       "Today you find the real needs and write them down."
      ],
      "notes": "WHEN: once most of the class has played Grab three.\n\nSAY: you have just picked ideas for an app. The club members then showed you which ones they use.\n\nTHEN: read the three lines aloud. Do not explain more now, because the games teach the rest."
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "How the hour runs",
      "bullets": [
       "Grab three, then five warm-up questions.",
       "Four games at the studio desk.",
       "Then nine more games, in any order.",
       "Last, five end questions."
      ],
      "notes": "WHEN: once the warm-up questions are under way.\n\nSAY: a chess club wants an app, and a rival studio wants the job. If you are stuck, click Stuck? Show me. It shows you what to do."
     }
    ]
   },
   {
    "id": "parts",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The wishlist · wants and needs",
      "bullets": [
       "A want is what the client says.",
       "A need is what the users cannot do without.",
       "How do you find out which is which?"
      ],
      "notes": "WHERE THE CLASS IS: the warm-up questions are finished and pupils are playing The wishlist.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: six ideas are for sale and you have two hundred pounds. Ask a member before every lot.\n\nTHE EXAMPLE: use a swimming club, not the chess club. The coach asks for a video wall. The swimmers want to know their lane times. The video wall is a want. The lane times are a need.",
      "shot": "client-lots"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Hold on! · reading a brief",
      "bullets": [
       "A brief is what the client asks for.",
       "Two notes that cannot both be true are a clash. Ask the client.",
       "A note that changes nothing in the app is beside the point."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished The wishlist.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: read before you grab. If two notes cannot both be true, ring Gerry. Gerry is the chair of the club, so he is your client.",
      "shot": "client-hold"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "The pitch · user stories",
      "bullets": [
       "As a… (who is it for?)",
       "I want to… (what do they want to do?)",
       "so that… (why?)",
       "“As a swimmer, I want to see my times, so that I can beat them.”"
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished Hold on!\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: write one story a round. Read it back before you pitch it.\n\nTHE EXAMPLE: the last line on the slide is a whole user story for a swimming club. Ask the class which words say who, which say what, and which say why.",
      "shot": "client-pitch"
     },
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "Launch week · who is waiting?",
      "bullets": [
       "The app is live and the members are queuing.",
       "You choose what is built next.",
       "The client will ring with new ideas. You can say no."
      ],
      "notes": "WHERE THE CLASS IS: pupils who have finished The pitch.\n\nWHEN: put this slide up only if the room needs it.\n\nSAY: build for the members who are waiting. A Rush card finishes a build at once. You win Rush cards in The wishlist, Hold on! and The pitch.",
      "shot": "client-week"
     }
    ]
   },
   {
    "id": "more",
    "chunk": "hour",
    "slides": [
     {
      "kind": "bullets",
      "bg": "section",
      "heading": "More to try",
      "bullets": [
       "Hold the street · Pop the wall · Stack it",
       "Face off · One more? · The long line",
       "Launch week · Rush week · Why?",
       "Choose any, in any order. You can go to the end questions at any time."
      ],
      "notes": "WHERE THE CLASS IS: the fastest pupils have finished Launch week. Leave this slide up while the rest of the class finishes.\n\nSAY: choose any game from the list. Each one has three discs to win: bronze, silver and gold.\n\nTHE NINE GAMES:\n1. Hold the street. Stop people walking on to Glint.\n2. Pop the wall. Aim. Pop. Bury Glint.\n3. Stack it. Build high. Knock his tower down.\n4. Face off. Smash them past Glint. Guard your gate.\n5. One more? Push your luck. Two bugs crash it.\n6. The long line. Lead a crowd. Cut Glint off.\n7. Launch week. A new week. A new queue.\n8. Rush week. Two builders. Twice the rush.\n9. Why? Dig for the real need.",
      "shot": "client-more"
     }
    ]
   },
   {
    "id": "closer",
    "chunk": "exit",
    "slides": [
     {
      "kind": "closer",
      "bg": "closer",
      "heading": "Before the bell",
      "sub": "See you in a fortnight.",
      "bullets": [
       "Click Go to the end questions now. It is at the top of the screen.",
       "Answer the five questions. Then say how it went and if you enjoyed it.",
       "Your three user stories are saved for next lesson."
      ],
      "notes": "WHEN: six minutes before the bell.\n\nSAY: everyone, click Go to the end questions now, even if you are in the middle of a game. Your work is saved.\n\nTHEN: once the class has finished the questions, ask one pupil for a want and a need from today. Ask another to say a user story aloud, with its who, its what and its why."
     }
    ]
   }
  ]
 }
};
var CONSENT = {
 "c1": {
  "b64": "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ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5otX2ZR/kt+BeACz5otX2ZR/kt+A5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",
  "mime": "image/jpeg",
  "from": "c1.jpg"
 },
 "c2": {
  "b64": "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iIgIiICIiAiLsgj8yYD3DuUHopYNASuHf3BepPci1TOWyIERFgEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAXlqoNgytHf3hepPcsxOCYWlF2Tx+XMR7j3C61taxERAREQEREBERAREQF7qNmoi/wB7ivCrnE3pha36FNuTNVaIi1rF5bjcaG0Wqe5XOqipaSBvXLNK7TWhepax+IvIb3X3yGzQseyxUhHU5h22Wf39XzdPoAfpP4vFt2202SkWtPGeER7y6vY3Zk9pbVXQziOcz+n6fq9+XeJao9rkpMLtcQhadCtrwSX/AEtjBGh+Mn8QWCHnvlHz/M+H4g3f+D9ih6f+Df6V6+KuGqvPIjebrUy0FkY8sa+MDzalw9QzfYAehcQe/YA99Th9gHjH2LyPgap8zWvP9sl6/wAeurp/QuVTT27aY7yLYj64/s+42jaOwOyreGtpb9o58Itj6zP+EfYh4lakVcdJmlridC46NdQtLXM+l0ZJ3/3SPxFbD0dZTXC3QV9FM2amqI2yxSN9HtcNgj8hUMWLw5WO1Z98J1twdcbPDqSnop2fGc/fpKR2c0dj2A3vuNDvNoAa0NaAABoAe5dPYa7RFZjXn6e75P8A1BqdmX1Kz2dGMxx9vifX39HKIi9754RFr3yLzFyFWc0ycUcQWWkqLrSRCStrqwAtZtrXHp2Q1rWh7dk72ToD5w2ERazWjmDl7j3lOyYlzTa7dLQXqQQU10pA1vS4uDerbPikAub1NLWkBwP0GRb7hfJld4jrPlVrzn2TEaeJoqbP58jfMIDuoeUB0P6tj4zjsfkGwlRF01VXSUNOaitqoaaEdjJM8MaPylVsmiliZJHKx7HjbXNcCHfiPvQVouOpvV07G/mXRBX0NVPLBTVtPNLEdSMjkDnMP0gHsg9CIordhnJZ8T4zBucawsQdJsfnyevk9HT5Wuj5fx+ve/cglRFS6SNrXOc9oDRtxJ9B9K6qWso66DzqKrgqY9664ZA9u/xhB3oi4BDhtpBH0IOUXAc13ySD+IrFuRrRkeRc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XnNhERQ6oiIgIiIIB5F4c5GbzA/k7iXLYKC5zxeXU0Ve4lhGgCGba9pa7pBLXAAEbB9NdGF8MchXvl2j5I5pv9HX1lsDfg6goSOiN7SS1ztNa1oaT1ADZJ0Se2jsKiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgK25BZabI8VuNhq5Zooa6nfTvkgeWPZ1DXU0j0I9R+JXJEGrVr4p8S+A2yoxXB85s1RYZJHmCWfQkhDjsu0+NxYTsnTXOAJJHcqWeFeJYOKMMqKSeu+Eb1cZBUXGsG+l7xvTW77lrdu7nuS4ntvQkxEBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAVpV2VpV0TYREVpEREBERAREQEREBdPwpkf3rfz6P+pdyuyi6qrH8KZH9638+j/qT4UyP71v59H/Ur4ihSx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6k+FMj+9b+fR/1K+Igsfwpkf3rfz6P+pPhTI/vW/n0f8AUr4iCx/CmR/et/Po/wCpPhTI/vW/n0f9SviILH8KZH9638+j/qT4UyP71v59H/Ur4iCx/CmR/et/Po/6l3K7K0q6JsIiK0iIiAiIgIiICIiArsrSrsouqoiIoUIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICtKuytKuibCIitIiIgIiICIiAiIgK7K0q7KLqqIiKFCIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiArSrsrSromwiIrSIiICIiAiIgIiICuytKuyi6qiIihQiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgK0q7K0q6JsIiK0iIiAiIgIiICIiArsrSrsouqoiIoUIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICtKuytKuibCIitIiIgIiICIiAiIgK7K0q7KLqqIiKFCIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIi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gIiICIiAiIgK7K0q7KLqqIiKFCIiAiIgIiICIiAtYvGfxTlee8Z0OQYnNX1ctkL31dmhkcW1MLtHzGxg6dIwj5tlrj8wB2dRB80PD54sLtxBZ24jktrmvmMNkL4GwvDaihLiS4R9XZ7SST0EjRJII7hT7efH3xlT2pz7DiuT19aWEsiqo4aeMO9wc8SPI7/M0qVs98M3DfItzlut7xRlLc5ndUldbJXUskh95cG/EcT87mk/SsJo/A5wdS1QlnjyKtYDvyp7gA0/R8RjT+lBpdV1PJXip8QkcgpmzXKt6IQ2FjhS2ylafUnv0sbskknbnOOtlwC+o+G4tb8J4+s2I2of9EtdJHSRuI0X9LQC8/S47cfpJXRhuA4Zx7ZHWnC8cobNSvIdI2mZ8aUgaBe87c8/S4krI0BERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERARFhHJvLGHcR47SXvNKmqgpKup9lidTwOmJf0udogeg0090Gbotd/t2OBv/ALXvH5tkXbB41OA5ZwyS/wB0gafWSS2TED/1QT+hBsGixbCuScE5Gtrq7Ccot95jYAZGQSaliB9OuJ2ns3/lALI6upioqCesnJEUMbpXkDZ6WjZ/8EHcih/j/wATPFHJucQYlitzuEtznjfLHHPRPia4Mb1O+MewOgT3+ZTAgIiICIiAiIgIiinkvxGcUcU3E2rJb+6a7ABzrZbojUTsB9OvWms9x05wJBBAQSsigbj/AMXXFHI2d0OI2iHIKO5VzzHTCvo2NZI4AnXUyR+uwPrpTygIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgK0q7K0q6JsIiK0iIiAiIgIiICIiArsrSrsouqoiIoUIiIC1K8f/8A2IYz/Lg/o8q21WpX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KRfU9asYd4NRiPP1HyY3kY1YprlJcBbzaPL6usuPR5nnnWur16fd6LadAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAVpV2VpV0TYREVpEREBERAREQEREBXZWlXZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFaVdlaVdE2ERFaRERAREQEREBERAV2VpV2UXVUREUKEREBEUW8xc8Yfw3b4I7uJrlequN0lJaaRzRI4AHUkrif3OIvHT1aJJ30td0u1enp21LbtIzKb3ikb1p4JSRabfb5/xVfr3+7J9vn/FV+vf7svZ5ZtPT94/l5/G6PV9pbkotNvt8/4qv17/AHZPt8/4qv17/dk8s2np+8fyeN0er7S3JRabfb5/xVfr3+7J9vn/ABVfr3+7J5ZtPT94/k8bo9X2luSi02+3z/iq/Xv92T7fP+Kr9e/3ZPLNp6fvH8njdHq+0tyUWm32+f8AFV+vf7sn2+f8VX69/uyeWbT0/eP5PG6PV9pbkotNvt8/4qv17/dk+3z/AIqv17/dk8s2np+8fyeN0er7S3JRabfb5/xVfr3+7J9vn/FV+vf7snlm09P3j+Txuj1faW5KLTb7fP8Aiq/Xv92T7fP+Kr9e/wB2Tyzaen7x/J43R6vtLclFpt9vn/FV+vf7sn2+f8VX69/uyeWbT0/eP5PG6PV9pbkotNvt8/4qv17/AHZPt8/4qv17/dk8s2np+8fyeN0er7S3JRabfb5/xVfr3+7J9vn/ABVfr3+7J5ZtPT94/k8bo9X2luSi02+3z/iq/Xv92T7fP+Kr9e/3ZPLNp6fvH8njdHq+0tyUWm32+f8AFV+vf7sn2+f8VX69/uyeWbT0/eP5PG6PV9pbkotNvt8/4qv17/dk+3z/AIqv17/dk8s2np+8fyeN0er7S3JRabfb5/xVfr3+7J9vn/FV+vf7snlm09P3j+Txuj1faW5KLTb7fP8Aiq/Xv92T7fP+Kr9e/wB2Tyzaen7x/J43R6vtLclFpt9vn/FV+vf7sn2+f8VX69/uyeWbT0/eP5PG6PV9pbkotNvt8/4qv17/AHZPt8/4qv17/dk8s2np+8fyeN0er7S3JRabfb5/xVfr3+7J9vn/ABVfr3+7J5ZtPT94/k8bo9X2luSi02+3z/iq/Xv92T7fP+Kr9e/3ZPLNp6fvH8njdHq+0tyUWm32+f8AFV+vf7sn2+f8VX69/uyeWbT0/eP5PG6PV9pbkotNvt8/4qv17/dk+3z/AIqv17/dk8s2np+8fyeN0er7S3JRabfb5/xVfr3+7J9vn/FV+vf7snlm09P3j+Txuj1faW5KLTb7fP8Aiq/Xv92T7fP+Kr9e/wB2Tyzaen7x/J43R6vtLclFpt9vn/FV+vf7sn2+f8VX69/uyeWbT0/eP5PG6PV9pbkotNvt8/4qv17/AHZPt8/4qv17/dk8s2np+8fyeN0er7S3JRabfb5/xVfr3+7J9vn/ABVfr3+7J5ZtPT94/k8bo9X2luSi02+3z/iq/Xv92T7fP+Kr9e/3ZPLNp6fvH8njdHq+0tyUUKcNeJbD+Xbh8AmjmsGR+W6VtvqZWyR1ABdsQSgDzHNYA5zS1p0ToODXOE1ryaulfStu3jEt9NSt43qzwERFrWIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiArSrsrSromwiIrSIiICIiAiIgIiICuytKuyi6qiIihQiIgL5DZblF2zXOLpld8m8yvuVQ6ol05xazZ7MZ1EkMaNNaCTprQPcvryvjau72JEZvP0/y5naU8Kx9RERd9yhERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREHdR1lXb7hBX0FVNS1dPI2aGogeWSRPadtc1w7tcCAQR3BC+tuC3yryfi3Gslr44Y6u6WqlrpmQAiNr5YWvcGgkkN2462Sde8r5GL6wcRfvfME/2dt/9GjXE7aiN2kul2bP4rQzJERfPOsIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiArSrsrSromwiIrSIiICIiAiIgIiICuytKuyi6qiIihQiIgL42r7JL42rvdif1/t/ly+0v6f3/wACIi7zliIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiIC+sHEX73zBP8AZ23/ANGjXyfX1g4i/e+YJ/s7b/6NGuL21+Sv1dHs781mZIiL511xERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFaVdlaVdE2ERFaRERAREQEREBERAV2VpV2UXVUREUKEREBfG1fZJfG1d7sT+v9v8uX2l/T+/8AgREXecsREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAX1g4i/e+YJ/s7b/AOjRr5Pr6wcRfvfME/2dt/8ARo1xe2vyV+ro9nfmszJERfOuuIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiArSrsrSromwiIrSIiICIiAiIgIiICuytKuyi6qiIihQiIgL42r7JL5o+IPg67cS5xNXUdL5mJXKoe621UXUW0+yXClkLiSHtGwCSetreoHYe1va7G1a1takzxnGP2y5vaNJmsWjlCG0RF9E5IiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAvrBxF+98wT/Z23/wBGjXze4k4jyXl/OG2Oxs9nooOmS43SVhdFRRE+p9Op7tENYCC4g9w0Oc36jWi1UFhx6gsdqp/Z6Cgp46Smh63P8uKNoaxvU4knQAGySfnXB7a1azu6cTxdTs6kxm3o9qIi4LqCIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgK0q7K0q6JsIiK0iIiAiIgIiICIiArsrSrsouqoiIoUIiIC6ayjpLhb56CvpYaqkqI3QzU87A+OVjhpzXNPZzSCQQexBXciDDfsRcT/AIMMN/MtN+wn2IuJ/wAGGG/mWm/YWZItne36pRuV9mG/Yi4n/Bhhv5lpv2E+xFxP+DDDfzLTfsLMkTvb9Um5X2Yb9iLif8GGG/mWm/YT7EXE/wCDDDfzLTfsLMkTvb9Um5X2Yb9iLif8GGG/mWm/YT7EXE/4MMN/MtN+wsyRO9v1SblfZhv2IuJ/wYYb+Zab9hPsRcT/AIMMN/MtN+wsyRO9v1SblfZhv2IuJ/wYYb+Zab9hPsRcT/gww38y037CzJE72/VJuV9mG/Yi4n/Bhhv5lpv2E+xFxP8Agww38y037CzJE72/VJuV9mG/Yi4n/Bhhv5lpv2E+xFxP+DDDfzLTfsLMkTvb9Um5X2Yb9iLif8GGG/mWm/YT7EXE/wCDDDfzLTfsLMkTvb9Um5X2Yb9iLif8GGG/mWm/YT7EXE/4MMN/MtN+wsyRO9v1SblfZhv2IuJ/wYYb+Zab9hPsRcT/AIMMN/MtN+wsyRO9v1SblfZhv2IuJ/wYYb+Zab9hPsRcT/gww38y037CzJE72/VJuV9mG/Yi4n/Bhhv5lpv2E+xFxP8Agww38y037CzJE72/VJuV9mG/Yi4n/Bhhv5lpv2E+xFxP+DDDfzLTfsLMkTvb9Um5X2Yb9iLif8GGG/mWm/YT7EXE/wCDDDfzLTfsLMkTvb9Um5X2Yb9iLif8GGG/mWm/YT7EXE/4MMN/MtN+wsyRO9v1SblfZhv2IuJ/wYYb+Zab9hPsRcT/AIMMN/MtN+wsyRO9v1SblfZhv2IuJ/wYYb+Zab9hPsRcT/gww38y037CzJE72/VJuV9mG/Yi4n/Bhhv5lpv2E+xFxP8Agww38y037CzJE72/VJuV9mG/Yi4n/Bhhv5lpv2E+xFxP+DDDfzLTfsLMkTvb9Um5X2Yb9iLif8GGG/mWm/YT7EXE/wCDDDfzLTfsLMkTvb9Um5X2Yb9iLif8GGG/mWm/YT7EXE/4MMN/MtN+wsyRO9v1SblfZhv2IuJ/wYYb+Zab9hPsRcT/AIMMN/MtN+wsyRO9v1SblfZhv2IuJ/wYYb+Zab9hPsRcT/gww38y037CzJE72/VJuV9mG/Yi4n/Bhhv5lpv2E+xFxP8Agww38y037CzJE72/VJuV9mG/Yi4n/Bhhv5lpv2E+xFxP+DDDfzLTfsLMkTvb9Um5X2Yb9iLif8GGG/mWm/YT7EXE/wCDDDfzLTfsLMkTvb9Um5X2Yb9iLif8GGG/mWm/YT7EXE/4MMN/MtN+wsyRO9v1SblfZ4rVaLTYbRDarHa6K2UEPV5VJRQNhij24uPSxoAGySToepJXtRFrmc8ZWIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgK0q7K0q6JsIiK0iIiAiIgIiICIiArsrSrsouqoiIoUIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICtKuytKuibCIitIiIgIiICIiAiIgK7K0q7KLqqIiKFCIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiArSrsrSromwiIrSIiICIiAiIgIiICuytKuyi6qiIihQiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgK0q7K0q6JsIiK0iIiAiIgIiICIiArsrSrsouqoiIoUIiIC6aurpaCgmrq6phpqWBhllnmeGMjYBsuc49gAO5JXctJ/FnmWVcic1WTw5YPK4ee+J9xa13SJpnjzGNkI7+XHHqQ/PvevihBnGaeObirHLpJb8ct92yiSN3S6ppg2CmP8Amvf8Z3f3hmvmJVrxzx88dXG4Mp8kxS+WSJ5A9picyrYz6XAdLtf5rSfoUx8UcBcd8SWGGnstmgrLt0j2m8VkbZKiZ+u5aT/g2/M1uh8+z3WQZ3xZgPJFimteXY1Q1wkaWsqvKa2ogJHyo5QOpp/Lo+8EdkF8xvJrBl+M0uQ4xdqa6Wyqb1Q1VM7qa73EfOCD2IOiD2IV1WC8T8UYvw7gDcVxcVEkbpXVFTVVLg6WplIAL3aAA7BoAAAAHz7J9PI/KOE8U4uL7mt4ZRQyOLIIGNMk1S8fwY2Du71Gz6DY2QgzFFqS3x/8bm6eW7DcoFHvXn6gL9fP0eZr/wBpbFcfck4byhijchwu8R3Cl6uiVmiyWnf9xIw92n8fYjuCR3QZYiw7kflHCeKcXF9zW8MooZHFkEDGmSapeP4MbB3d6jZ9BsbIWvTfH/xubp5bsNygUe9efqAv18/R5mv/AGkG2yLE+PuScN5QxRuQ4XeI7hS9XRKzRZLTv+4kYe7T+PsR3BI7rxcn8u4NxDjTLxmd0MHnEtpqOBvmVFU4eojZsb1sbcSGjY2RsIM5RanW3x9cZVV7ZTXDFskoKJ7un2stil6B87mNfvX4tn6CpXxTxG8b5vzH9jnGKivuFcab2uOviiZ7JIzymy9n9fVsBwBBaNEEH0Qd1Tz1itL4mKfhGS1Xg32doc2rbHH7KN05n7u6+v5II+T6/R3UqLSe8f44i1f6Jv8A7retouTOWMI4kxht7zS6+zMlcWU1LC3zKipcBsiNnv122Tpo2NkbCDNkWpVL4/eNpbsIarD8np6MuA9oAhe4D5ywP/8AAlbLYZmuMcg4fTZPiN2huVtqOzZY9gscPVj2nuxw2NtIB9PnQX9EUXcX894VyzlV8xzH6W8UVyswBqYLnAyJxHWWO6el7t9LgAd6+UEEoosF5W5ZxXhzCocny0VslLPVNo4oqGNskr5HNc7s1zmjQDHEnauXHme2Hk3jq35pjRqPg6u6+hlS0MlYWPcxzXtBIB20+89tH3oMoULYP4mcHz3ne5cXWm33aKtpHTsirZo2CGpdCSJNacXNHYlpI7gd9HQN5yPnnC8b53tPEdRSXisyG5eT0GigY+GHzCdeY4vBGmt6zpp00g9/RYpx5kvBtw8V+W2DEcJnt+d0ral9zuj6VjI5eiVrJSxwkOi57wSQ1vV3JQZPiPPWK5lz1f8Aie3Wq8Q3eyNndUVNRHGKd/lSMjd0EPLjsvBG2jttMR56xXMuer/xPbrVeIbvZGzuqKmojjFO/wAqRkbugh5cdl4I20dtrXvgn/Gdco/6K5f0yBOCf8Z1yj/orl/TIEG7CIsC5R5iwPh/H4rnmd0dC+o6hS0NMzzaipLfUMZ27DY25xDRsbPcIM9Ral0vj940kuflVWIZTBSEgCdrYHuH0lnmDX5CVsth2Z4zn+H0uUYldYrla6nfRNGC0gjsWuaQC1w94IBQYTxDz1ivM90yCgxu1Xiiksbom1BuEcbQ/wAwyAdHQ92/8E7e9eoTEeesVzLnq/8AE9utV4hu9kbO6oqaiOMU7/KkZG7oIeXHZeCNtHba178Bn/XTlP8A0tH/AMypTgn/ABnXKP8Aorl/TIEG7CKOeVucOPuHLZDPl9zk9sqGl1NbKNglqZwP4QbsBrdgjqcQN9t7UJ27x98aVF2bBcMTyWipHODfaQIZS0fO5geDr8Wyg2yRYxa8/wAXv/GcueY1Xi92dlLJVB1AOqR4Y0udGGHREnbXQ7RB7HSsPEXNOHc02G4XXEWXGFlvqBTzw3CJkcgJb1NcA17h0nuAd+rT2QSKijHl/nfCOE4bS7Lo7nO+6GUU8NuhZK8CPp6nODnt0PjtCzvHL/bsqw+15NZ5HSUFzpY6ync4ad0SNDhse46OiPcdoLmii+2884Xd/ELV8OW2kvFRfKPr9oqmQM9kj6Iw9239fV2JDPk/KOvTupQQW2/5BZMWx2qv2RXSmtltpWdc1VUvDGMHp6+8k6AA7kkALV/JvHvxxbLlJS41jF7v0bCR7U8spI5PpaHdT9f5zWn6FgPMFdkPiW8ZMPC9muMlJjFgmeyrezu1ro+1RO4e9wcfKYD2B16dTlt7gXFHH/GlihtmI41RUZjaA+sdG19TOR/CklI6nH9A32AHZBCWF+OfivIrrHb8jt11xd8rg1tTUhs9MD/lPZ8Zvf39OvnIWzVJV0tfQQ11DUw1NLOwSxTwvD2SMI2HNcOxBHcEKNuVeBOO+WMdqKS82Slo7q5h9nvNHC1lTA/3EuAHW3fqx2we/odEa9eEnMsmwHmXIPDnmlQZPZJJn27biRHLH8Z7Y99/LkZ+6ge7ROvjFBsBmHPWK4Xzxj3FFytd4nu98bA6nqaeOM07POlfE3rLnhw0WEnTT2I9VKi0n58/xm3Ff+itn9NnW7CCiWWKCB888jIoo2l73vIa1oA2SSfQLVnNPHbxvj9/mtmM2K55M2FxY+tjkbTU7yP/AKsuBc4evfpAPu2O6k/xOuuzfCRnBsrntqfYQHlm9+T5rPO9Pd5Xmb+jaiXwO03GEnD7nW9tslzbz5TdGzNaapjOsiPo6u/ldBb3b26i7fdBnvD/AIruOuW743HWR1WP31/eCiuLmdNT9EUgOnO/ySAfmB0dTuoMz/ws4DnPKtnzqmqavGa2heJan4EYyF1XIxzXRP6tEMe0g7cGkkEdxoFTmgtGV5FR4jgt5yq4QzzUlpopq+aOAAyPZEwvcGgkDZDTrZA+lYzxHyxYOZMBky3HKC5UVHHVvozFcGMbJ1sa1xOmOcNaePf8655u/e0cg/7OV/8AR3qDfBjf7Pi3g5vORZBXxUFsobxVT1FRKdNY0RQ/7yfQAdySAO5QbCci8iYzxdgFZl+V1boaKn01kUYDpaiQ/JijaSOp50feAACSQASMe4k5psvMGL3DJLPj19s9oo3+X7deGRRRzkAl/QWyO2GADqJ0Bv1OjrUaOPL/ABr+IQzSe12njqxSaHu8qMn0HuNRLrv6hjR79Dq2Z5/sYxbwR5XYMHom2+mobWyCKnpgQGUwkYJh853F5myfXZJ9SgwHNPHbxvj9/mtmM2K55M2FxY+tjkbTU7yP/qy4Fzh69+kA+7Y7rMuH/Fdx1y3fG46yOqx++v7wUVxczpqfoikB053+SQD8wOjrAvA7TcYScPudb22yXNvPlN0bM1pqmM6yI+jq7+V0FvdvbqLt91IOf+FnAc55Vs+dU1TV4zW0LxLU/AjGQuq5GOa6J/Vohj2kHbg0kgjuNAoJVzLM8awDDqvKMsukNuttMPjSydy9x9GMaO7nH3NHcrVuo+qB4Yy8GKl4/vstAHaFRJUxMlI+fy+439HWpp524Lt/OeN2y1V+T3OzfB07p4hTNbJDI5wAJkjOi4gAhpDhrqd67WV0/H3Hdg40dihxuzU+NQUxZNBURM8ryw09T5HO9TrZLyd+pJQdHGPKuG8uYb9ceHVz5YWP8qopahnlz0smt9EjdnR16EEg+4nRWarRTwQtjg8QnI1NjcskmLtgcIXEkhwFSRTk/OfL8z9K3rQRPzR4gMS4NksrMntN6rjdxOYPg2OJ/R5Xl9XV1yN9fNbrW/QqLYfH1xG+YNlxnM4mn1f7NTO1+Tz1iHj5a12T8XNcAWmWuBB7g/HpVtnPxzx7VQmGpwTGZoz6sktcDgfyFqDFuNfEHxXytUtoMVyNouhaXfBddGaeoIHr0tPZ/bv8Qu0PVeDmbxE4fwhcrTQ5Nab3XS3OKSWI22OJwYGFoPV1yN7nq92/RQl4lvDDj9gw6p5U4npX49dLLqtqqKhe5kbo2nbpogP8E9nyvikN6WnsCO8v8CZhZ+duB7Tk2WWW03O90L326udUUkcmpmaPUOoHp62OjeQNDbiB6II9+384n+9XMv8A73pv7deq2+O7iy6XmktsGL5eyWqmZAxz4KbpBc4NBOp/Tuo38ZmNY5a+ZuMYLZYLXRRVT3sqI6aljjbM3z4hp4aB1DTndj85+dbmMwTCIpWyxYbj7HtIc1zbdCCCPQg9KDIFHnMXMOO8K4VR5NktvudbS1Va2gZHbmMc8PdG94JD3tGtRn372R2UhrVPx+fvd7D/ALRxf0aoQcDx+cT774rmev8AV6b+3UtcV+IXjHl+d9Di12mgusbDI613GMQVHSPVzQCWvA9/S469+l38bYJg9bwhiMlZhuP1D5rHRuldNboXmQmnZsuJb33s72tRPE9h1h4R8R+EZlxnBHZ6urf7W620Q6I45IpGN2xg7NZIHFpaOx6Xdu5QbZ5/z1ivHXLuNcd3i1XipuWQuhbTT0kcboY/Nm8lvWXPDhpw2dA9v9ylRaT+KP8Af4cPf6W3/wDvErZvlHmLA+H8fiueZ3R0L6jqFLQ0zPNqKkt9QxnbsNjbnENGxs9wgz1FqXS+P3jSS5+VVYhlMFISAJ2tge4fSWeYNfkJU/RcsYTW8L1vKdouTrrjtJSS1cklIzcmowS9nQ7pIeNa6XaQZNJfrHDfY7JLebfHc5BtlC6oYJnDROwzfUewJ9Pcrh6DZXzTvnP2FXDx5Wrmanob19b9IyNkkLoIxUnVM6IkM8zp+U4fwvQH8SnLL/HFxTd+Pb9abPb8thuNZbqinpZX0kLWslfE5rHEiYkAOIOwEGRZv43eLMSy6psNtt93yM0shjmrbf5Ypy4eoje5236PbYGj7iR3U/4lklFmOB2bLLdDPDSXWjirYY6gASMZIwOAcASN6PfRK+eHhn5o4a4mw68x5zi1xuV+r6v4tVT0ENQ1tKI2hse5JGkfH8wkAaPxd7123szLk/jzifjuiveR10Fotj4msoaGCIeZIA0ajiib8wI9Pit7bICDPEWpLfH/AMbm6eW7DcoFHvXn6gL9fP0eZr/2lsVx9yThvKGKNyHC7xHcKXq6JWaLJad/3EjD3afx9iO4JHdBliKIcn8SXGuG8yVPHGSTXKgrqamNVPXyQtNJGwQGf5Qf1klo0AGElxAHqsOwzxlYDnfMFswWxY5f/wD9Izmngr6hsTG9QBPUWB5Iadfj7+iDY9FCFd4reJrTnGU4veqm6WypxtsvtU1TTt8ud7JWxeXD0vLnvLnjQ6R2DidAFYDQePfi2qyJlHWY1ktDb3uDfbpI4nlg+6dG15Ov80uP0INrUUGcneK/ivjaGgYKyfI6yvpmVkNPZyx4bC8BzHyPc4BocDsDu7WjrRBXk4n8XHG3KmWwYrHS3Ow3moGqaG4NYYqh2t9DJGOPxtA9nBu/QbPZBPypkkjiidLK9rGMBc5zjoNA9ST8yqUKeIrm3EeLcOlx7IqW7TVeQ22shozRQsexrgwM+OXPbobkb6A+9BLtrvVmvlM+ost2oblCx3Q+SjnZM1rtb0S0kA6I7L3L51eFvxI4FwxxzebBllBfp6msuXtkT7fTxyM6DExmiXSNO9sPu947rd/PuWMG4zwuHJswu4oaaoA9mgDeueocQD0xxju4jY2fQb7kIM2Rakt8f/G5unluw3KBR715+oC/Xz9Hma/9pbFcfck4byhijchwu8R3Cl6uiVmiyWnf9xIw92n8fYjuCR3QZYiLAuUeYsD4fx+K55ndHQvqOoUtDTM82oqS31DGduw2NucQ0bGz3CDPUWpdL4/eNJLn5VViGUwUhIAna2B7h9JZ5g1+QlbLYdmeM5/h9LlGJXWK5Wup30TRgtII7FrmkAtcPeCAUF+RRvyvznx7w3boZcuuUjq6oaX09romCWpmaP4QbsBrdgjqcQNggElQrbfH3xnU3ZtPccUyWgpXODfag2KXpH3Tmh4OvxbKDbJFaMZyiwZjilHkuM3SC5WqsZ5kNTCezh7wQe7SDsFpAIIIIBUD8geNPifCr/PZLZHcsoq4HFkstsDBTNcPVolc4dX42hw+lBsei1+4y8YPFfI+S0+OSC447dalwjpo7o1ginefRjZWOIDj6AO6dnQGydKX83zvFeOsPnyfMLvDbbdCQ3rftzpHn0Yxo7vcdHsB7ifQEoMiRalTeP7jZl1MUOHZRLRg69o1A15G/UM6/wD8ZbB8b8pYVyxipv2F3YVcMbgyogkb5c9M8/wZGHu3ffR7g6OiUGZIoL5W8V/F/FWRSY5Vvr75eYtiektLGPbTO+5le5zQ130DqI94CtHHXjO4rzzJqXHqyC6Y3X1T2xU7rixjoJZHHQYJGOPSSfe4NH0oNi0WHckcoYZxRiLshzO6CkgcSyCCMdc9U8DfREz+Efp7Ae8gLX6Dx+cYyXjyZsSyqGiJAFT0QOePpLBJ2H4nFBtkiseIZjjee4fSZRid0iuVrqgTHPGC3uDotc0gFrgRoggFXxAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAWj+LviofqvF7ju+mzz+cKUvGu7qJrma3/AOT2FvAtQfF7xFlAyO1868csqfhmztZ8IMpATK1sR6o6loHyunu14+5DTrQcg2+WoF2q/Hs3IK5tqtdqfQCokFM7qtveLqPQfjP36a9e6y/ifxj8aZrYYafM7jBiV/jYGzx1riKWZ2u745fQA/cv0RvXxtbWR5v4r+FMNsstVBltNkNYARFQ2VwqHSO+l4+I0fOS78QPoggOw84eJmxeJ/FOM+SKu208lwr6VtXRxU9LITTyP0fjxb6T0hx9d+nzrpulkb4iPqkd1xrJ5pJsbxhsjTQtkIDoqcsY5gI9OuZ+3EaPSdb7Ai4eGvE8v5j8SVx8R2b0JpaGN7zbmdJayaby/JY2MH5UcUex1e94HqQ7Vvz6vuHhr8f0vJNwt1RUYpkwe6WWFoJcyUN89rfd1sla1/T729PfvtBufJguFS4ocYkxKyusxZ5fwf7FH5Ib8wZrQWmOFWp3h++qRNwTH6iVuM5E0MbSvkJ1HLG58QO/UxytLQTs9O++3FbPSeI3g6PFDkJ5Nx91N5fmeQ2pBqj9Hs/+F39HStY+JKi6eIfx71XLsNunpMYsGjC6UDsGxmOCMn063EmUgb1ojfoSFF0sjfER9UjuuNZPNJNjeMNkaaFshAdFTljHMBHp1zP24jR6TrfYEbnyYLhUuKHGJMSsrrMWeX8H+xR+SG/MGa0Fphn1fcPDX4/peSbhbqioxTJg90ssLQS5kob57W+7rZK1r+n3t6e/fa2fk8RvB0eKHITybj7qby/M8htSDVH6PZ/8Lv6OlBrDhVqd4fvqkTcEx+olbjORNDG0r5CdRyxufEDv1McrS0E7PTvvtxVNRYYPED9Usvdjytz6nH8abI32HrIa6KmLI/L+gOmk6nfOCR8y7OJKi6eIfx71XLsNunpMYsGjC6UDsGxmOCMn063EmUgb1ojfoT5+RLndPDT4+6jkmqtc9XjOSh75HRAAyRyhvntafTzGStD+k62OnuOrYDdG5YBhF3xB2K3HE7PNZnR+UKH2RjY2N1r4gAHQR7i3RHu0tIOA8Kh46+qSXbC6aV8tNbo6xlO9524wujD4+o+93Q5uz8+1tBc/FLwVbsQdkDc+oK1nl9cdFSBz6qQ67MEJAc0n0+N0ge8hapeGzL63P/qhVdmdwpjTTXWGtqWwHv5UZjHlt379MDRv362gze8f44i1f6Jv/ut6i3mjO8WyTx418/KIulXiGP1Rt4oLe1r3ubC3uzTnNAa+bqLiDvR0PQESleP8cRav9E3/AN1vWO8jmPgDx/y53k1hFyxHJC+ZznwNlBZKG+d0gjXXHKA7XqWkenUgze7+K7wu33EX4vdMAu89ndF5IoxZ6ZjI26/gdMo6CO2i3RGhpYV4HcqhoufMwwqyVVZLjNdSy11EyrAEm4pmtjc5oJDXmKQ9Wve0eugtjqvmDwy0mIuyI5JhE1MI/MFPDHC+qd/kin15nV9BaPp0rP4cOYaXl+5ZDWW/i6mxyht0nlwXWAM1M1ztthdpoPmBoDndJI9PTY2GwS0gnj+wx9VOhmH/AEez5l+QO9r7EfN/8ajB/FpbvrUnx2YpUvwHGeSrV1R1+P3AQyTRj4zI5dFjyf8AJkjYB9MiCz+J2CXmDxb4BwbR1UsdJTsNXcZIdbj8wF7z37dTYYtjfvk+le7wQX2tscud8O31/RX2K4OqmRuPp8byZwPma18cZ/8AOFeHwii48oc/8gc736mbHLKW0VKzfU2N0miWtJ97Io4mb+Z6wjxK1N64P8XNzzXG4/Lhy2xTxnpPS0SSRGCQg/dNe2Kb6SR86DK/DrEeW/HRnvME48632t0kdBIfcZNwQa/9Hjfv8YVXBP8AjOuUf9Fcv6ZApV8GmEfWj4YLfcqiHorcgnfdJNjv5Z0yIfiLGB4/zyoq4J/xnXKP+iuX9MgQOCf8Z1yj/orl/TIE4J/xnXKP+iuX9MgTgn/Gdco/6K5f0yBOCf8AGdco/wCiuX9MgQbsLXnxLQ+Hi3VVjyrmOkdV3ajcPYqGhd1VNbEHE+W+PYDoQ4k7cWjexv4xB2GWgfiEfZ7P9UXsN45QpXz4e6Ojkb5sZki8hrSDtvfqY2bqc5oB2N9jvuGSXbxa8CZFjUmLX7h67DF5wYWdNHTAMBGupjA4Bjh6gtdsa2FT4BLsRd+Qseoqmea0skpqulEp0W7dKwu6fQOc0R7/AMwKbuQ/EXwlifF9TVx5HjuTNdT+VS2K21ENSag602NzG7EbPnLgAAD2J0DAHgCndU59yDUvhigdLBTPMUTOhjCZJT0tb7gPQD3ILn4DP+unKf8ApaP/AJlSnBP+M65R/wBFcv6ZAngM/wCunKf+lo/+ZUpwT/jOuUf9Fcv6ZAgsHCWL0HiO8XmbcgZ5ELparPMH09umPVE7qkeymjcPQxsZE4lvo52t7BIO6GR8dYPlmIyYzfsWtdVa3R+W2D2drfKGtAxkAFhHuLdELSrCcmHhQ8YuVY/mlNUQ4pkDy+GuZGXdMJkc+CcADbg0Pex4HcHegdaO0uR+JThPHMSkvz+QbLcmiPrjorZVMqamU67NETTtpPp8bpA95CDXbwuvuPFvjCzjhB9dJVWZ4mfA2Q+r4i10cmvQOdC4h2vUhvzBc+Hxh4f8fOb8TSnybddhIaGP0B6P+kU/49QPkH416PCVaMg5H8RWZc/3qhdSUNS6eCkB+S6WVzSWNOvjCONoaT7y4fSq/GJSVvHXPHHvOVmpuuSCVtNUsB6RI+F/mNa4/wDlI3yM38zEGO80WC4+IrxqX/DLPPIaTE7DOyMx+jqiOMuDfo3USxxu9+mHXopO8H3J1H9qXdob3UEfWU6odP1H4zaXpdO0n/8AmtH+YF0eB/Ha2rxLLuV72PMueTXR4Ezh3cxji97x9DpZHg/6MLXHmepvXCfNXK2C2iPyrTl0LHs0ekMhklbOC0e8AGeHXzOPzdwnPwP2KsyLI895nvTOqtutY6jilP3T3+0VGvoJdD/uK3KUaeH/AAj7H3hxxXHZYfKrPYxV1gI04TzfurwfpaXdP4mhSWg0d8Jb46Txp8qUFyIbdHGsA6+xPTXDzAAfpLT+RbxLSDxF4TmPDHiGpfEZx7SOnt80okukLWlzIZSOiQSgekUrf4XueT6EtU3YF4s+Gc1sUNTW5RS41cekefb7w/yfLd7w2U6Y8euiDvXqB6IJxWjt2fHXfVhKD4JIdJCWCpezuNttp696+Zum/jUq8q+MXjDC8dqIsPutPll/ewingoiXU0bj6Pll10lo9elpJPp23sYl4QuJcnGQXfnXkWOcXq+iQ0MdS3pkLZXdclQ5v8Hr7Bo7fF6jrRCCw8+f4zbiv/RWz+mzrdhaMeJe9WzHPqifHF+vVW2kt1DSW6oqahwJEcbaycucQAToD5gtiPtpuAfwk27/APgT/wBmglueCGpppKaoiZNDK0skjkaHNe0jRBB9QR7lqLyJ4HLdUXyTJOIcolxivDzLFb6lzzDG/wD8lMz90iH4w/17aHZZ/wAsci3XP/DTfMk8O+YmrrrVUN9rfb4CZnwhu5Y2CRmw4Nc14LRv4pAOzpY34fvFhhOQca0Fk5HyiCzZNboW081VdJeiOua0abN5p7dZGuoOIJOyNg9gjDGud+cvD3yPQ4bzxBVXWwzkAVtSRPMyLejNDUN7zAb25jyXeg+KfXe+GaKop454XtkikaHse3uHAjYIWhPi75axDl6oxjjrjUPyW6RV/m+10cZcxz3t6GwRH1eXEgkjsOlvc99bwYha6qx8e2Gy10vm1VDbqelmk3vqeyJrXHfv2QUGOc3fvaOQf9nK/wDo7181eObbyny5i1PwnhTGG1QVU15qg5xiiLyxrQ6d/fsOgBg18p/v9R9Kubv3tHIP+zlf/R3qFfAXbqKDw53W4xU8bauqvkzZpukdb2shi6Wk+uh1OIHuLnfOgx3wVcnU9rp7hwTk9BFaL7b6meaka+MRvqHBxM0UnzysIJG+5YNejO+4k8ENTTSU1REyaGVpZJHI0Oa9pGiCD6gj3LTvxf8AEFztF3pfEBx55tHd7ZJHJdfZRpw6CPLqgPnboNf87eknsHFZFd+Ys25f8FFXmPE1zktmX2tzPhqgomNfMGtafNEQcCQHAiVpb8bTS0HqBQWfkTwOW6ovkmScQ5RLjFeHmWK31LnmGN//AJKZn7pEPxh/r20OywvGud+cvD3yPQ4bzxBVXWwzkAVtSRPMyLejNDUN7zAb25jyXeg+KfWT/D94sMJyDjWgsnI+UQWbJrdC2nmqrpL0R1zWjTZvNPbrI11BxBJ2RsHtFPi75axDl6oxjjrjUPyW6RV/m+10cZcxz3t6GwRH1eXEgkjsOlvc99BvtDNFUU8c8L2yRSND2Pb3DgRsELULnzw3c3Z/mN/vmOchtq7JVPEtPjdXcaiJjAI2gsYw7iBLmn16R37kK4eIXN+Y+D+OOOajGaqB1mooKajvMjYGyPknhazUb5HA9Mcga8baAex79wFJNr8VXB9wwKLJ6jNqKgJi65bbUb9rifrZj8oDqcQe227afcUEP+CbNrXaZr3w1dcUZYMponyVU8/S8SVpY7oe2YOJ6Xx7aAB8UjZABBLtx1ol4cai5ct+PDJ+YKG3T0djgbPIXPGgPMYIYYna7F5YC8j52n6N72oNJ/Hv/wBaeLf9LW/8dKt2FpJ4/ZY4Mi4wnld0xxvrnOOt6AdSkqd5/FZ4fqeEyv5Ho3Ae6OkqXn/c2MlBn3Is9HS8PZXU3BzRSR2erdMXHQ6BC/f6FrZ9T/jqRw1lMzz/ANGdeg2Mf5Ygj6v0FiwrmnxHXTnhjOHeEbBdKyK5vDausfH0SVTAd9DW/wDzcXYFz3kdhogDe9reE+MqbiPha04ZHMyoqog6euqWDQmqHnbyPoHZo9/S1u0GtHja/wC27ij/AEr/AOkQrdhaT+Nr/tu4o/0r/wCkQrdhAWqfj8/e72H/AGji/o1QtrFqn4/P3u9h/wBo4v6NUIMBxLOPGxFxxYqTHMEo5bS2208dBUupYet8AiaI3nqlHct6T3A/Er5xr4beVs45qpOVfEPcWumo5I5obYZY5ZJnRncbXNi/c44gdO6W/K7ggbJW0XFv/YXhf8g0P9HYssQaT+KP9/hw9/pbf/7xKlLxLQ+Hi3VVjyrmOkdV3ajcPYqGhd1VNbEHE+W+PYDoQ4k7cWjexv4xBi3xR/v8OHv9Lb//AHiVjfiEfZ7P9UXsN45QpXz4e6Ojkb5sZki8hrSDtvfqY2bqc5oB2N9jvuGSXbxa8CZFjUmLX7h67DF5wYWdNHTAMBGupjA4Bjh6gtdsa2F5/AfV01bU8kYid19geaeeGCraHNc1xlY4ujOxt7AzqH+SAp05D8RfCWJ8X1NXHkeO5M11P5VLYrbUQ1JqDrTY3MbsRs+cuAAAPYnQMAeAKd1Tn3INS+GKB0sFM8xRM6GMJklPS1vuA9APcgoyfF8Zj+qs2Kwx47aW2qRkTn0DaSMQOPsT3bMeuknYB9PUBbO8ocf4HTcHZnU02E45DNFYq58ckdtha5jhTvIIIbsEH3rWTmG/UHHv1T7Hswyd76Sz+RTyOqSwuDY3QvgL+w2Q129632BWzOTZ/hvIHh35DrMMyClvNNR2aup55qbqLGv9kc7WyAD2cO42Pd6oIQ8DWJ4rfvD9eqy+YzZ7nUMyGaNs1bRRzPawU1OQ0Oc0nWyTr6SsRuVjj8Q31SG6YvkskkmM4uyRnsDHlrTDTljHMGvTrmeC4jR6ToHsCJG8An73G+/7STf0WmUdZ9X3Dw1+P6Xkm4W6oqMUyYPdLLC0EuZKG+e1vu62Sta/p97env32g3PkwXCpcUOMSYlZXWYs8v4P9ij8kN+YM1oLTHCrU7w/fVIm4Jj9RK3GciaGNpXyE6jljc+IHfqY5WloJ2enffbitnpPEbwdHihyE8m4+6m8vzPIbUg1R+j2f/C7+jpWsfElRdPEP496rl2G3T0mMWDRhdKB2DYzHBGT6dbiTKQN60Rv0JCw814PByR9U1hwqrkkjpbg6jbUOicGv8llK2STpJ9D0Mdo/Ot4rPxtx/j9Nb4LNhdhoxbiHUj46GPzIXAa6mv11dWidu3s7Oz3Wp94/wAcRav9E3/3W9bsIPnfifHNn5L+qX5fasgphVWqguldc6mmcfizCOUNax3ztL3s2PeNj3rZzxR4Fi148LGSTyWSgiqbPSCroJ4oGsfTGNzSWsIHZpbtpHpo/QFDfBP+M65R/wBFcv6ZAtivEV+9Vzz+SJf/AAQQP4FuL8dHG9dyXc7bBV3iqrZKOjlnaHimgjDdlgI+K5zy4E+umgDWzvGvGlj1pwrmnjnO8coILdc6yeR876Vgi8ySmlgcyQ9Ovjfuuur100fMFMPgk/emUP8AKVX/AMYUZ+P3/wCV+Lf9PcP+KkQbrLCuVMesF64ryKovFjttxlprRWGCSrpmTOiJhcdtLgenuB6fMFmqseaUdRceNsht9JGZKiptlTDEwernOicAP95CDU7wLYnit+4byOsvmM2e51DLyY2zVtFHM9rBBGQ0Oc0nWyTr6SscuVjj8Q31SG6YvkskkmM4uyRnsDHlrTDTljHMGvTrmeC4jR6ToHsCHgy5j474844yiw5vkdPZKr4QFdGKprtSsMTWEN0DtwLPk+vcaB7qnOLtV+HTx6nlGpoairxDK2OldPC3ZfFM1hmDf8tkgbJ09tt6R23sBulJguFS4ocYkxKyusxZ5fwf7FH5Ib8wZrQWmOFWp3h++qRNwTH6iVuM5E0MbSvkJ1HLG58QO/UxytLQTs9O++3FbPSeI3g6PFDkJ5Nx91N5fmeQ2pBqj9Hs/wDhd/R0rWPiSouniH8e9Vy7Dbp6TGLBowulA7BsZjgjJ9OtxJlIG9aI36EhvYtefEtD4eLdVWPKuY6R1XdqNw9ioaF3VU1sQcT5b49gOhDiTtxaN7G/jEHYZaB+IR9ns/1Rew3jlClfPh7o6ORvmxmSLyGtIO29+pjZupzmgHY32O+4ZJdvFrwJkWNSYtfuHrsMXnBhZ00dMAwEa6mMDgGOHqC12xrYVPgEuxF35Cx6iqZ5rSySmq6USnRbt0rC7p9A5zRHv/MCm7kPxF8JYnxfU1ceR47kzXU/lUtittRDUmoOtNjcxuxGz5y4AAA9idAwB4Ap3VOfcg1L4YoHSwUzzFEzoYwmSU9LW+4D0A9yC38JYnReI7xeZryBnYNytdmqRLDb5T1RP6pHtponA+sbWROJb/CIG9guB3OzDjPB85wmfFb/AI5QTUEkRii6IGsfTHWg+JwG2OHuI/8ADstL8FyceFLxj5VjuaQTwYrf3l0Vc2MuDYTI59PPofKa0Oex4HcEn16dHaLLPEvwxi2GTX5ud2W8SCIvgt9qq2VFRO7XxWdDSSzZ7bfoD3oIX5Kws+FzwR5BY8Zyq63Cqv8AXRUj6mctibC6RpEphY3uzqjjLTtxPod9lm3hO4UxbDuFrNmVVbaetyO/UsdfJW1EYe6CKQdUccWx8QdBaXa7kk7OgAMLvN8zPxXeCTIa52E/BVxt9WyptogmMjLk+HZkETXAOGmOc0dzt3YHsQPd4XfEpg0nEdswLOr/AEWPXqxxCjjluUoggqYGdoyJHaa1zW6aWuIJ0CN7IASJy/4XsB5avNsvDy7HblTTbqq21QMZJWRa+Q73dYOiHkOIGxo7GtXfF5lNHW+JfHcDyi5XaTFMdpaVlYactkqZTIA+WUb6WmUx9A2e2wT79KeOV/GHi2J360WDjSCkzy61NU1lTFQzF0QYewjjlYCHSucW66Q4DR33IUV+JmgvPHfiZwvnmtxptTbKuKmbcaGXpmZHUMYWyU7na6dmI6a4jRLXEeiDKqLxX+F634bHidLgF2bZY4vJFC6zUzo3N1r4wMp6ifeTsnZJKirw45ljlo8erqPjf4QpcNyLz6eOjrh0vjb5Jma0tDnD4krC1pJJ6T69ytrbTzF4ZrvibcgjyHCaSEx9b6atjhhqmHWy0wOHWSPT4oO/dtYnwvzvYuVOcb1YcS4rpoLLbmOmpshijjiexoHSDI3oHSZDvpAO9b2OziA19obrTeG/xi5TdOVsEqL5Q3OpqJaC4OiZI8Mkn8xtRD1/Ec4t7OGwWkkbHcGfo6vwneJTKLTLJLQy32mkLmUMjX22pqtjflv0GmYD5WmuOtHvokHx4z4pcFzfP8h455pxO14tDTVBgp4L4WVMDnsJa9lQ57ehjgRsHXTrY32HVA3ins/ANmqrNcuGLtbmZG6rPtNNj9V51M1gGxIC0lsbw/pADCPU9u20Er+ObBsgrKTD82tdpnutjsYlhr6ZoLmwNLo3Nc7XxulwaWud7tN2e6umPeI/wwch4K3Dctx6lxemniMDqCtt7TTREjW4pYmkM16h5DCCAeyv/I3iPyPhei46ocuwmoq4rtbqaW73V02iyQMaKiOOPXeVpId8YgHYHzkWvkxvg2znjmsyGuvGIUtVNTvlhq7RIynuAk6SQTAzT3v3/BkYfVBOHE2A8f8AH/HkFv43DJLNVu9r9rZVmqFW4tA83r2Qdho+TodvRZ0tQPABU3+Xi7KqesdO6yw3CL2Dr2WtlLCZg38nkkge8/Stv0BERAREQFaVdlaVdE2ERFaRERAREQEREBERAV2VpV2UXVUREUKEREBERBDua+F3hPOrpJdLniEdFXyu6pKm1yupS8n1LmNPQSfUkt2fnVrx3wfcD49c2V/1qzXWWN3Uxt0q3zxg/THsNcPocCFOyIOqmpqejo4qSkp4qenhYI44YmBjGNA0GtA7AAe4K1ZViOM5vjU2P5bZaS722Ugup6lnUA4ejmn1a4e5wII+dXpEGvTfBVwILkKk2O6mIO37KblL5Z+je+rX/eU3Yzi2O4bjcFgxaz0lptsG/LpqVnS0E+pPvLj7ydk+9XdEFlyrEcZzfGpsfy2y0l3tspBdT1LOoBw9HNPq1w9zgQR86hRvgq4EFyFSbHdTEHb9lNyl8s/RvfVr/vLYVEFoxnFsdw3G4LBi1npLTbYN+XTUrOloJ9SfeXH3k7J96gTnnm3j6xcoWziTlLj2Svxu4NZPUXeu0YYmuDg2WFjQXEtf8VzgWub8bQPbeySwzkjivCOV8ZFlzSzsrI4yXU9Sw+XPTOPqY5B3bvQ2PQ6GwUEJx8I+DrGqEZrUzWKa1xt8+N1TfH1NO4Ab+KzzD5v+aerfpoqOvDPIeTPHHmXKVotrqTHqSmkhpvidDWNcGQwRgAaB8qNx6R6a0s6p/ANxLFcRNNkmXT04dvyHVEDeofMXCHevxaK2IwnBMU46xKHGsOs0Fst0Z6yyPZdI8gAve47L3HQ7kk9gPQBBbJuJOPajmKHlSbHg7LYW9LLl7VONDyjF/g+vyz8QkfJ+n17q8ZdhmLZ5jUuP5fY6S726QhxgqG76XD0c1w0WO7n4zSD3PdX1EGvUXgq4FiuYqnWS6yxh2/ZX3KXy/wAXYh2v+8pyx/HbFimO01hxu00trttM3pipaWMMY3vsnQ9ST3JPcnuVc0QFZsqxWwZvh9di2U25twtFc0MqKZz3MDwHBw+MwhwIc0HYIPZXlEGMYJx7h3GeLux3CLM21W107ql0ImkmLpHAAuLpHOcTprR6+4Lwch8R8ecqw2+LPsdbd229z3Up9pmgMRf09XeJ7SQehvY79As2RB5bZbqGz2WjtFsp201FRwMpqeFm9RxsaGtaN+4AALFLFxJx7jPJ115DsmPClyS6tkbW13tU7/NEj2vf+5ueWN25jT8Vo9PxrNUQYVYuJOPcZ5OuvIdkx4UuSXVsja2u9qnf5oke17/3Nzyxu3MafitHp+NLFxJx7jPJ115DsmPClyS6tkbW13tU7/NEj2vf+5ueWN25jT8Vo9PxrNUQFifIHGmE8oY02x5vY4blSsf5kLi50csD9a6mPaQ5p+fR0feCssRBBuKeEbg7EsghvNPjM1yqYH+ZCLpUuqI2O9x8s6a7X+UCs/w3ifj/AI/yK833EbB8HXC8v8yvmFVNL5zupz99Mj3Nb8Z7j8UD1WZogwrA+JOPeMq261eD48LVNdnMdWu9qnm80sLi3tI9wboyP+Tr1+gJYuJOPcZ5OuvIdkx4UuSXVsja2u9qnf5oke17/wBzc8sbtzGn4rR6fjWaogxbOuOMJ5LsDbPm2PUt2pmEuiMm2yQuI0THI0hzD+Ijeu6ie3+C/gWhurK19guVY1juoU1TcJDF+UNIJH0ErYFEHktdqttks1NaLPQU1BQUsYigpaaMRxxNHoGtHYBWPO+PcO5MxduO5vZm3W2tnbUtgM0kJbI0EBwdG5rgdOcPX3lZOiCzYritgwjD6LFsWtzbfaKFpZT0zXueGAuLj8Z5LiS5xOySe6xjOOEeLuSMposjzXFIrrc6KJsME7qmeLTGvLw0tje1rh1OcfjA+pUgIgIiIKJoYainkp6iJksUjSx8cjQ5rmnsQQfUFQfkvhD4IyW6PuDsTktU0jup4tVU+njcd+6PZY3/ALoCnNEEO4V4XOE8Fusd0tmIMrq+JwdHU3WZ1UYyPQtY49AI9QenY+dTEiII4z7gbijk/JYcgznFPhW4w0zaRk/t1TBqJrnODemKRoPd7jvW+/4li32oHh1/B5+tq7+3U4IgxHj/AIwwbi2zVVpwSx/BNHVTe0TRe0zT9cnSG73K9xHYAaB0sFzbwq8KZ1fZb1ccXdb6+ZxfNNap3UwlcfUuYPibPckhoJ33JU0IgjLjrw/8UcXV/wAJYni0TLnogXGrkdUTsBGj0OeT0bGwekDe+6k1EQeC92a25HjVwx+803tNuuFNJSVUHW5nmRSNLXt6mkEbBI2CD8ys+CceYfxni78dwi0fBdtfO6pdB7RLPuRwaC7qlc53o1vbeuyydEHVVUtNXUM1FWQR1FNPG6KWGVoc2RjhotcD2IIJBCwTAOEuMuLrxWXTA8cfaKmsiEFQW19TMyRod1DbJJHN2D6HWxsgHRO5ARBC+beFXhTOr7Lerji7rfXzOL5prVO6mErj6lzB8TZ7kkNBO+5KvfHXh/4o4ur/AISxPFomXPRAuNXI6onYCNHoc8no2Ng9IG991JqIPFdrRa79ZKmz3u301wt9Uwxz0tTGJI5Gn3OaexUF1fgv4Dqrv7azHbjTR72aSG5TCI/7yXAficFsCiCy4riGM4PjMOP4lZaS022HZbT0zdAk+rnE93OPvcSSfnV6REGDch8Pcc8rOtzs+x34XNu8wUh9rnp/L8zp6/8ABPbvfQ313rXb3rC4fCL4d4JhKzjthcPQPuda8f7jMQVNqIMcxLAcKwO3uosOxe2WWJ3yzSQNY+T/AD3/ACnflJWRoiDCc34j495Gvdpu+ZY98JVtocXUMvtc8Pkkua49o3tDu7Wn4wPos2REBYpn/G2FcoY5BYc6svwrb4KkVcUPtEsHTKGuYHdUT2n5L3DW9d/xLK0QeS12yhstiorNbIPIoqKBlNTxdRd0RsaGtbtxJOgANkkr1oiDCso4k49zTPLNmeS48K6+WZ0bqCr9qnj8kxyeYz4jHhrtP7/GB+b0Xp5A40wnlDGm2PN7HDcqVj/MhcXOjlgfrXUx7SHNPz6Oj7wVliIINxTwjcHYlkEN5p8ZmuVTA/zIRdKl1RGx3uPlnTXa/wAoFZ/hvE/H/H+RXm+4jYPg64Xl/mV8wqppfOd1Ofvpke5rfjPcfigeqzNEGF8h8TcfcqW6no86xyC5imJNPN1vimh369MjCHAHQ23ejobHZebD+GeO8EwC7YXjdjfT2e7iQV8ElXNI6cPj8t3x3O6m7Z2+KR8/r3WeogxXAONsL4vxyew4LZvgq3z1LqySH2mWfqlLWsLuqV7iPisaNA67enqrhlWI4zm+NTY/ltlpLvbZSC6nqWdQDh6OafVrh7nAgj51ekQa9N8FXAguQqTY7qYg7fspuUvln6N76tf95TdjOLY7huNwWDFrPSWm2wb8umpWdLQT6k+8uPvJ2T71d0QYVNxJx7UcxQ8qTY8HZbC3pZcvapxoeUYv8H1+WfiEj5P0+vdZqiIMKsXEnHuM8nXXkOyY8KXJLq2RtbXe1Tv80SPa9/7m55Y3bmNPxWj0/GsiyLHrPlmK1+N5BR+2WuvhdT1NP5jo/MYfUdTSHD8YIKuaIMcwjBMU45xKPGcMtXwbao5HzNp/Pkm05x249UjnO7/jVsz/AIj495Rmtcud4/8ACr7U6R1Efa54PKMnR1/4J7erfls9d+nb1KzZEBERBDuT+Frg3LsqnyG74SxtdUyGWoNJVzUzJnE7LnMjeGgk7JIAJJJPdSJkWFYpl2IHFslsVHdLR0taKWpb1BvSNNLT6tcB6OBB+lX5EGvTfBVwILkKk2O6mIO37KblL5Z+je+rX/eU3Yzi2O4bjcFgxaz0lptsG/LpqVnS0E+pPvLj7ydk+9XdEBYnyBxphPKGNNseb2OG5UrH+ZC4udHLA/Wupj2kOafn0dH3grLEQQbinhG4OxLIIbzT4zNcqmB/mQi6VLqiNjvcfLOmu1/lArP8N4n4/wCP8ivN9xGwfB1wvL/Mr5hVTS+c7qc/fTI9zW/Ge4/FA9VmaIMUzzjXB+TLC20Zvj1LdaeMl0LpNslhJGiY5GkOafTej30N7UVW3wYcDW67Mrn4/cK4McHCnq7hI6LYPvAIJH0EkLYBEHmt9voLTaqe2WuigoqKmjEUFNTxiOOJgGg1rR2AA9wUU574Y+G+RL9LfL5i/s1zmcXz1dtndTOmJ9S9rfiucfe4jZ+dS+iCKuO/DnxJxheG3jGcZDrqwaZcK+V1RLF20ejq7MJBI20A6Ot6Ui3yxWbJbBU2PILZS3K3VTOialqoxIx4+kH6dEH1BAIVwRBr3U+CvgWoujqtljulPGXF3ssVyl8sfQNku1/3lMeG4LiPH2NMsGG2GktFA13WYoAdyO1rqe4kue7QA24k9lkKII05F4B4p5TuDbnl2LxzXNrPLFwpZX08xHuDnMID9e7rB17lasE8MHDPHl/gvtkxc1N1pz1Q1lxqH1Doj901jj0Bw9zunY9xUwIgsmWYfjGc4xPj2W2Wlu1tm+XBUN3o+5zXDRY4e5zSCPcVDMXgu4CjuxrHY3cZYvdRvuc/lD8ocH/+0tgUQW+yWOz43YKWx2C201tt1KwRwUtNGGMjH0Af7yfUnuVcERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAXgul8stjhjmvd4oLbHI7pY+sqGQhx9dAuI2V7186/GNzbiPJU9uxHH6W7R12O3OrhrH1cLGRucNR/uZDySNsPqB2QfRNrmvYHNcHNI2CDsEKLOIeesV5numQUGN2q8UUljdE2oNwjjaH+YZAOjoe7f+CdvevUKw8M+Jjj/lfIoMLxugv8Fxgt/tD3V9PEyPpj6GuALZHHe3D3LV/wvcuYXw/U8n33Ma6WNs1RSR0tJTM8yeqeH1JIY3YHYa2SQBsbPcbD6JKy5dlFrwrBLtlt6MvsFrpX1U4hb1Pc1o30tGwC4+g2QNnuQtbLJ49uMLhfY6O7Y3kNppJHhvtr2xzNjH3T2td1Af5ocfoWxl9u2NVnFdyvtcyG8Y5Ja5auZsbWzMq6UxF7gATpwczfqdHaDEOFOcca5wxy43SwW642+S3VAgqKetDdjqBLHNc0kEEA/MQQfoJlBQx4eMm4dvHFl2u/FGOSYzYqWukZWitjbC4yNjY90jneY/bQ147l3bR7ABYNlnjo4osF9mtlltl7yIQydDqykZHHTv8AnMbnu6ne/v0gH3Ejug2gRRJxD4jeOOZqmW3Y7UVlDeIYzK+13KMRylgIBewtLmvHceh2PeApbQQtyV4mcH4w5etXH96t92qaytbE+appY2GOlbK4tZ1bcC49tkAdgRrZ7KaVAnLmS8G2rxD4VaOQMJnu2W1rqdlpuEdKyRkPXUGOMSEyN2GyEu0Wu1vY7rKuQufcE4y5LsWE5SLjFWXlsb4auOOP2aBr5TF1Svc9paAQSTo6HdBKKLVfIPHjxZa8ikoLRYr/AHqkjeWOr4WRxMf9MbXuDiP84NUz8ZczYNyzhVTkmJ1k7mUY/wCm0VTGGVFKdEgPaCR3AOi0kHR77B0Hu5M5Sw/iXC3ZLmFe6GAu8uCmgaHz1T/uI2EjZ13JJAA9SFGfEXiww/l/kkYZaMbvlvqnwSVEU1V5RYWsGyHdLiQe/u2tTPEpzvhHM+fYfV2qkvrbHaQ8VsFXEyN7w+Rhf5YbIRssYBske5bfcJcxcOco5FJaOPsQntdVZaLrjkqbbBTiGEkM6I3RvcR6jY7DSCdEUF8qeLDi3i2/y49UzVt9vUB6Z6O1Ma8U7vuZJHODQ752jZHvAWMYZ44+J8lvkNrvdFd8ZdM4MZV1zWSUwJOh1PY4lv4y3Q95CDZtFRDNFUU8c8ErJYpGh7JGODmuaRsEEeoI96rQEWvvJfjC4p46yOox2P4RyK6UzzHUR2tjTFA8erHSvcAXD0PT1aOwdEaXl498aHFGc5JTWCuhumNV1U4RwvuTGGnkeToM8xjj0kn3uDR9KCUOW+V7Dw3gDMtyOguNbRvq2UYit7GOk6ntcQdPc0a+Iff8yyTE8jo8wwSzZXboZ4aS7UUVdDHUACRjJGB4DgCRvR76JWvvjs/evU/8uU3/AC5lYLH4t+MeLeDcGxiWO43+802P0LamntrGeXTO9nYeiSR7gOrv3DerXcHR7INuUUBcW+Lri7k3I4Mc/wCn49d6hwZTwXRrBHUPPoxkjXEdR9AHdJJ7DZOlPFTU01FRTVlZURU9PCwySzSvDGRtA2XOcewAAJJKDtRav5d46OKLBepbbY7beskETi11XSsZFTuIOj0OeQ534+nR9xKzLijxUcX8sXplhoKisst7k35NBdWNYajXuie1xa4/5Ow499A6QTciwXlflfGeHMIhynK4LjNRTVjKJjKCJsknmOY947Oc0a1G7vv5lk+OX2jyjDbRk1uZMyjulFDXQNmaGvEcrA9ocASAdOGwCe/vQXNeS43S2WehNbdrjSUFMCGmeqmbEwE+g6nEDaj3O+dMN495Uxzj++U13luuQOhbSPpIGPiZ5s3kt63OeCPjeugey1x8aPNuI3fGLpw7S0t2F/t1yp5ppnwsFMWiMv8Aiu6+onUjf4PrtButS1VNW0UVZRVEVTTytD45oXh7HtPoWuHYj6Qu1aq+HHxMcf3THME4gp6C/sv7KCO3mWSniFP5kUJLj1CQu6SGHXxd+nYLapARRTZvEFg955/reHfZLzQZHSvljBradjIZzG3r/c3B5J6mbe3bRto93opWQEUU8f8AiCwjkzlC8YPitHep6m0iV1RXyQRtpC2OQR7a8SEkOJ+L8UbGz20rDyp4sOLeLb/Lj1TNW329QHpno7UxrxTu+5kkc4NDvnaNke8BBOiLWTDPHHxPkt8htd7orvjLpnBjKuuaySmBJ0Op7HEt/GW6HvIWw17yG22LCbjldVI6a3UFDLcJH02nl8UcZkJZ307bR2790F1RYJxNyzjPMmFVOUYpT3KCip619C9twiZHIZGsY8kBrnDWpG99/P2XbypynjfEGCNyzKYbhNQuqmUgZQRNkkL3hxHZzmjWmn3oM2RWnFsiocuwi0ZTa2TsorrRxVsDZ2hsgZIwPaHAEgHRG9Eq7ICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgK0q7K0q6JsIiK0iIiAiIgIiICIiArsrSrsouqoiIoUIiIC0i8fGPWC1Y1iNwtdjttFV1VfVGoqKamZHJMSxhJe5oBd379/et3Vp59UDoaqXjXD7jHE51NBcpopJAOzXPiBaD+Pod/uQbO4niOKWO1UNZZMYs1tqTSMjM1HRRwvLS1pLeprQddh2+haGeEXiywcg8/5He8moY7hQY87zo6SYB0clRJI4Rl7T8poDHnXpsN38x3M4y5r415AobPZ8Zyemq7vLbm1L7c1rxLCGNaHh41ppBcB3Pf1Gx3WungM/66cp/6Wj/5lSgljxZ8dYvf/DNkF5fZqGK7WWFlXRVrIgySINe3rZsdy1zOodJ7b0fUBY1wJcaq4fU1bk2qldJ7LarvTRlx2QwCUgfk6tD6AFKfiR/eoZ3/ACW//wAQoh8O/wDi2b9/qN4/4JEGH+FzG7nl/gK5NxiyvLbjcK2sp6YBwb1yGjg6WEnsA4/FJ+YlYl4d+asA4RoLlgnKOAVdtvLayTz7r7E2WYAgDypmO08Nbo66eoHfp6k5r4S8sr8F8FOd5fbcemv89svMtR8HwyiJ0jRT0/UerR0Gt246BOmnQWcYTzhwHzzgbPssUeIWy+04eyejvpjY1jdnT6eeXR0Rrs1wcDvtrRIZTxnivhuzTlKblnjV9trL7GwOdHRyvpxSuc0sMhpfiljngkEubo9yO5JM7r5y2Ckw2wfVFMXpPD/c5qyyS1MQqhTyvliYx3V7TGx57vjEQ6tknR337BfRpBpP4o/3+HD3+lt//vEqxeNmyy5L4pcAxyB/RLc6GCiY75jJVvYD/wC0r74o/wB/hw9/pbf/AO8Snij/AH+HD3+lt/8A7xKDarHOL8Dxfj2DCbbjFtdZo4RDJBUU7JfaO2i6XY+O53qSfXa1G8Nlrgwj6oJyHgtpDm2ZtPWwx0xcXNaxlRG6MHfqWtcW7Pzn51vOtJ+IP8adyF/oq7/mQoLR4t8Wxi1eJDi+itmOWmipqt8bKmCmo442Tt9qYNPa0AOGiRo/OVs3ytNZOJOBMwzPEsftFpuVPbnMhnoqOOFwke4MjJLWjYD3tdo/Mte/GN++d4k/0sf9LjW03LOGycg8I5NhsD2sqLjQvjp3OOmiYfGj39HW1u/oQa5eDDhzGqnjX7LWTW6C83y61U3sk1c0TezRxyFjntDt/ujpGvJf66AA1t25b8QHCeJcmcTXh8lno4MgoqSSpt1yiiDJWSMaXCNzgNuY7XSQdgb2O4BUD+FLnnH+Pcdq+G+Uqn62q211swpKivHlxN6nkyQSu9I3Nf1kOd2IdrY0NyVz74ouOsZ4rutpw/KLbkWRXKlkpaVlrnbUxU/W0tMskjCWjpBJDdkk6GtbIDy+BzNrjk3h/qrDdKh878frvZKd73bIp3sD2M/7p6wPmAA9y2cWuvgy46umCeH03C+U0lNX5BVfCIgkGnRwdDWxdQ9xIBf+J49DtTfmMN0qeOb/AE9jLxdJbbUMoyw6cJjE4M0fn6tINRrpyN4TuDeV73NimIVOR5BPJ+6ewRx1FJRP38aKF8jtM+N3PQHaJ6dgDpEUeIbmfiPmDEIqm14Pc8ezWjqWEVMtPE1tRAQQ+OR7HbJB04dTe2jo9ysw8E2W8U4fLkkGa3C1WLK3TtEFbeHtgAgDdOjZJJoMcH9XU3YLtt9ent3+M7m3j7MrHQ4Nhzrbf62nqG1VVfKdrJY6dgBAhilHqXEguLT06AHck6DIPEJeKy//AFNbAbvcJXy1dQ62Omle4udI8U0gLiT6kkbP41JXhR4UxbDOFbLmFTbaetyK/wBJHcJa2ojD3QRSN644otj4g6HNLtdySdnQaBEvNP8AiueOv863f8iVZj4XvEvhE/EtswTO75Q45d7JTspYJ7lM2CCrp2jUbmyO01rmt6WlpPfQI3sgB4PGpw3jcfHR5bx6hitV6tlRCytfSNETaqOR4Y17g0f4Rr3M0/10SDvTdYvz7zHfr14DeO/+lvZW5Uzy7nO12nTtph0yg/58nQ4/iI9Cvb4teesbzvF6TiDjOtbklZcq2E1lRb/3WJ3S7ccEbh2kc5/Qdt2B0gbJPa4c+cEXqj8DGG223wOq7rhkIqK6GEB22SMJqS3XqGvId/mtcUE8cKcJYjxTxvbqCls1HLfJadj7lc5Yg+aeYgF4DiNhgPZrR20PeSSYI8aHEWP2TEKLl/D6KKx3ugr4mVclA3yRMHH4kum61K14b8YaJDjsnQUj8KeKbjfMuN7dFlmV2zHcjpKdkNdDdahtMyV7QAZY5HkNcHa3072CSNdgTD3iq5vs3KtPaeGeKZTkdVW3CN9TU0Y6o5XjYjhjd6P+M7qc4fFHSO576C4+JzK6jOfqe+A5ZWdPtdwuNFLUdPoZfZagSEfMOoO7LaDhz97ngH+zdu/osa1+8SfGlbj/ANT6sOM0jXVT8Wkopqt8Q2D0xvikfr7nrmJ+gevoVlXAPiG4rqfDxjlvvua2ex3Oy22G31dJc6llO/cLBGHMDiPMDmtDvi79dHugjPxR/v8ADh7/AEtv/wDeJWZ+OHHrBF4dpb9FY7ay6yXemD69tMwTuHS8aMmuo9gB6+gWv3IfK9u5d8euE3uxCU2S33i222hmkBb7Q1lYHOl6T6BzpDoHv0hu9HsNm/G3Q1VZ4T6yanidIyluVLPMWjfSzqLNn6Nvb/vQZb4fcRxSn8PmBXunxizRXM2anlNdHRRtmL3Rjqd5gb1bOzs777Kl5a9eHHmvjW5cM4HhMeT0zMkbRR234Ke1/nebEw77a10lrC4O3ruBvfZbCoNKvGTjNywTlTD+f8Xi6KmnqYqatLRoGaI9cLna9Q9gfGfdpjR71NHMvNFtsPg/qORbBV9Mt8oY4bQ4O08TVDOx+h0betxHzxkLPOVMDo+TOHr9hVZ0NNwpi2CV47RTt+NE/wDI9rSfnGx7182cJo845SynCvDtd/Ogt9lu9UZ4u4fTsLg6oDvdtgZN0/TIR7wg2H4YstZwf9T/AMq5TbEIchvdIaynkcPjRRk+VSn6e8hlHzh4CuPgw4cxqp41+y1k1ugvN8utVN7JNXNE3s0cchY57Q7f7o6RryX+ugANbdvYbk7Aosy4Bv8Ax/a44qUVNtNLRRj4rI3sAMLfoaHMYPxLVzwpc84/x7jtXw3ylU/W1W2utmFJUV48uJvU8mSCV3pG5r+shzuxDtbGhsJ48QHCeJcmcTXh8lno4MgoqSSpt1yiiDJWSMaXCNzgNuY7XSQdgb2O4BUKeHvNrjk31Pnkew3SofO/H7XcaSne92yKd9G97Gf909YHzAAe5Z7z74ouOsZ4rutpw/KLbkWRXKlkpaVlrnbUxU/W0tMskjCWjpBJDdkk6GtbIs3hv4ivdl8E+UUFypZKe7ZjR1csNM8dL2RSUxihBB9Cdl3f3PHp3Qd3gI/e1Xj/AGkqP6NTL1+Oz969T/y5Tf8ALmUY+CzmDDMHxXIOO84vdLjtZ8Jur4Jbm8U8Ty6NkckZe7QY5piHZxG+rt6FW7xoc7Ypm9mtnHeE3SG8U9LVC419xo3h8HU1rmMiY8dn/LLiR2+SNk70G3fB372bj/8A2eof+QxZ8sB4O/ezcf8A+z1D/wAhiz5AREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAVpyXGMfzHGKrHcotNNdLXVN6ZqWobtrtdwR7wQe4I0Qe4IV2RBF/H/AIe+KOMMtlyXDMdlobk+F1OJZK2eYMjcQS0Ne8jv0judnt6q94HxJx7xlW3WrwfHhaprs5jq13tU83mlhcW9pHuDdGR/ydev0BZqiC15Jjlmy7FK/Gsho/bLXXxGCpp/MdH5jD6jqYQ4fjBBVnxzjTCcS43nwHH7J7Jjs7Jo5KL2iWTqbKCJB1veX99n+F292lliIMTwHjTCeL8dqLFg1kFqt9RUGqlh9oln6pC1rC7qle4/JY0a3rt6eqjzK/CVwblt7nu9Tisltq6h/mTOtdU+nY93vPlgljd+/paPnU3ogwLjrhjjbimOc4RjMNBUVADZ6uSR888gHu8x5JDff0jQ330s9REGFZRxJx7mmeWbM8lx4V18szo3UFX7VPH5Jjk8xnxGPDXaf3+MD83omUcSce5pnlmzPJceFdfLM6N1BV+1Tx+SY5PMZ8Rjw12n9/jA/N6LNUQFhNn4j49sHKdx5HtOPez5NcWvbVV/tU7/ADA8tLv3Nzyxuy1vo0eizZEGE5lxHx7yBk1oyHLse+EblaHB1DP7XPD5JDw8fFje0O+MAfjArNkRBGnI3AXFfKlaLhl2MxyXINDfhGkkdTzkDsA5zCOsD3dQOvcsfw7wocI4XfYrzQ4s+4VsLg+GS6VDqlsTgdghh+JsdtEgkaU1ogIiIId5A8MHD3JGTS5FfcfmprrOd1FVbqh1OZz872jbS7/K1s+8ldts8MXCFrwasxSLCYZaGucx9VJLUze0TFjg5oMweHhoIB6WkN+hS6iDB71w9xzkPFtu45vGO+04zbvL9loPa52eV5bS1n7o14edBxHdx3vusXy3wwcK5lR2+G5YkKeS30sVFBU0VRJDN5MTAyNr3b/dNNa1oc/qdoeqmBEEW8ceHfifi26fC2LY2DdQC1twrpXVEzARo9Bd2ZsbBLQCdkeilL1GiiIIQy3wlcHZfe5bvU4tJbKuZxdKbVUup2PcfU+WNsB/EAso444I4u4qqH1mHYzFBcHtLHXCpkdPUdJ9QHvJ6QfeG6B96kdEHTV0lLX0E1DXU0NVSzsdFNBMwPZIxw0WuaexBB0QVA9f4M+BK69OuAxuupWveXupaa4SshO+5AGyWj6Gka9yn5EEZu8PnDhuGO1seEUsE2OuY+1mmqJ4WwObIJA4tY8CR3WASXhxPv2pCuVtt94tFTarrRQVtDVRuhnpqhgfHKwjRa5p7EEL1IgiPFvDLwxhmfUuY43iklHdKR7pKd3t9Q9kTi0tJDHPI9Cex2O/4lLiIgxrkHM7bx5xhe80upHs1spXT9BOjK/0ZGD87nlrR9LlrL4JsNrrrLlfOWSMEl0yCsmgppS3XUDJ5lRIPodIQ36PLd862M5N4yx3lnCm4rlM1xZbhUsqnNoZ/Jc9zQ4AOOjtvxt6+cA+5XnEsWs2EYPbMTx+nMFttsDaeBjjtxA9XOPvcSSSfeSUF6UacjcBcV8qVouGXYzHJcg0N+EaSR1POQOwDnMI6wPd1A69yktEEKYd4UOEcLvsV5ocWfcK2FwfDJdKh1S2JwOwQw/E2O2iQSNKa0RBDed+FzhnkLJZ8hvONSUtzqD1VFTbah1P5zve5zB8UuO9l2tn3kr0UXhj4QocDnxFmEQyW6plZPUPfVTCed7N9PVM14fobPxQQ36FLiILfY7JbMbxm349Zab2W22+njpKWDrc/wAuJjQ1repxLjoADZJKuCIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiArSrsrSromwiIrSIiICIiAiIgIiICuytKuyi6qiIihQiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgK0q7K0q6JsIiK0iIiAiIgIiICIiArsrSrsouqoiIoUIiICIiAiIgIiICIiAiIgIrNlGW41hWPSXzK73RWmgj2POqpA3rcGud0Mb6veQ1xDGguOjoFRp9tZwH9/n6rrf7FbaaGpeM0rM/SEW1KV4WmITIihv7azgP7/P1XW/2KfbWcB/f5+q63+xV+F1+ifiU9/p9UfKZEUN/bWcB/f5+q63+xT7azgP7/P1XW/2KeF1+ifiTv9Pqj5TIihv7azgP7/P1XW/2KfbWcB/f5+q63+xTwuv0T8Sd/p9UfKZEUN/bWcB/f5+q63+xT7azgP7/AD9V1v8AYp4XX6J+JO/0+qPlMiKG/trOA/v8/Vdb/Yp9tZwH9/n6rrf7FPC6/RPxJ3+n1R8pkRQ39tZwH9/n6rrf7FPtrOA/v8/Vdb/Yp4XX6J+JO/0+qPlMiKG/trOA/v8AP1XW/wBin21nAf3+fqut/sU8Lr9E/Enf6fVHymRFDf21nAf3+fqut/sU+2s4D+/z9V1v9inhdfon4k7/AE+qPlMiKG/trOA/v8/Vdb/Yp9tZwH9/n6rrf7FPC6/RPxJ3+n1R8pkRQ39tZwH9/n6rrf7FPtrOA/v8/Vdb/Yp4XX6J+JO/0+qPlMiKG/trOA/v8/Vdb/Yp9tZwH9/n6rrf7FPC6/RPxJ3+n1R8pkRQ39tZwH9/n6rrf7FPtrOA/v8AP1XW/wBinhdfon4k7/T6o+UyIob+2s4D+/z9V1v9in21nAf3+fqut/sU8Lr9E/Enf6fVHymRFDf21nAf3+fqut/sU+2s4D+/z9V1v9inhdfon4k7/T6o+UyIob+2s4D+/wA/Vdb/AGKfbWcB/f5+q63+xTwuv0T8Sd/p9UfKZEWG4Pyxx3yR5zcLyqiuc0PUZKXT4Z2tHTt/lSBr+jb2jr6enZ1vewsyWm1LUnFoxLZW0WjMSIiKWRERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAVpV2VpV0TYREVpEREBERAREQEREBXZWlXZRdVRERQoREQEReeurqO2WuouNwqI6akponTTTSHTY2NG3OJ+YAEoO8kNaXOIAHck+5R7fedOI8cq3Ut0zq2CZh05lKX1RafmPlNdo/Qtcr9l/JHidz+qxPBZJbRhtM7U8ryY2Oj3oPnI7uLtHpiHbt39C4ZdU8CeHri2yU8/JmQTVlRMOzqupfD5pHqY4YPj6/K7W/VGEv2LnTiPI6ttLa86thmedNZVF9KXH5h5rW7P0KQgQ5oc0gg9wR71q9TcCeHrlKyVE/GeQTUdRCO7qSpfN5RPoZIZ/j6/K3evVYjYcv5I8MWf0uJ51JLd8NqXaglYTIxse9F8BPdpbsdUR7d+3qHEN0EXnoa6judrp7jb6iOppKmJs0M0Z22RjhtrgfmIIK9CMiIiD5Zcz8s3rlzkipvNbUzC0U8kkVooHN6G01OXdiWBzh5rgGl7tnZGgelrQI6RF9zSldOsVrHCHzNrTad6eYiIrSIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiC549kN6xTKKLIsduM1uulFJ5tPUwn4zD6EEHs5pBILSCHAkEEEhfU3ifOPskcM4/mjqf2eavpz7REGdDWzxvdFL0DqcejzGP6dknp1vvsL5Pr6XeFP96LiX/pn9NnXG7ZpXu63xxzj+7o9nWnfmvphMiIi+cdcREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFaVdlaVdE2ERFaRERAREQEREBERAV2VpV2UXVUREUKEREBa8eMDLaix8N0ePUcpjkvlX5cpB0TBEOtw/K4x/k2Peth1ql426GeSw4bcmtPkQVFVA8+4OkbE5v6InISmzhXBKTj7hizWeKBrKyaFtXXya+NJPI0F2z7+ns0fQ0LWGotNm5N8d1+svJlykgoIJ56elgfP5QlbEQIYWu/ghzSX9tEnfvO1uhY7nTXrGLbeKNwdT1tLFUxOHoWvYHD9BUJc48O8WZne232+5nQYhfCwMkqpqiJrZ2gaaXxvc3ZA0A4Edho70NGEOU9ps3GXjusNl4zuUk9BPPBT1UDJ/NETZSRNC538INaA/vsg6942tnuasEpOQeGLzZ5YGvrIYXVdBJr40c8bSW6Pu6u7T9DisE4O4d4swy9uvtizOgy++BhZHVQ1ETmwNI04sjY52iRsFxJ7HQ1s7m2+XOmsuMXK8Vjg2noqWWplcfQNYwuP6Aggfwf5bUXzhusx6slMkljq/LiJOyIJR1tH5HCT8mh7lsOtUvBJQzx2HMrk5p8ieopYGH3F0bZXO/RK1bWozAiIg+NqIi+8fLiIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiIC+l3hT/ei4l/6Z/TZ180V9LvCn+9FxL/0z+mzrk9s/wDBH1/xL39nf8k/T+EyIiL5l2RERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAVpV2VpV0TYREVpEREBERAREQEREBXZWlXZRdVRERQoREQFgfMXHsfJnEVyxlpYyu7VNDK/0ZOzZbs+4EFzSfcHFZ4iD542zk3lyDH7bwfSXVuPTU9Y+idUTy+yzRhzu0T5ifiNaeru3uQQBvsDM1h8F9qkgFTmmbXGsrZfjyi2sbGA4+v7pIHF/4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sBZcQC2OpqZ3zOiB7EM6iQ3sdb1vXbayeXC8Zm5FhzuS2dWQQ0vsUdZ50g6Ydk9PR1dHq49+nff1V/RBguecPcfck1MNXlVjE9ZCzy46uGV8MoZvfSS0jqGyex3rZ16r2YLxlhPG9FPT4jZI6J1Rrz53PdLLLr0DnuJOhs9h2+hZciDA8n4a43zDL4Mpv2OMnu0JY72qOeWEv6NdPWGOAdrQGyN6AHou/PeJ8E5KbTuy2yiqqKYFsNVFI6KVjT36eppG2776OxtZqiCOsf4K4sxivtVfZ8WjhrbXK+elqjUSmQPcACXHq+P2A0HbA76A2Vk0GF4zS8iVWdwWzoyCqpRRTVnnSHrhBaQ3oLugd2N7gb7eqv6ILbf8fsuU47U2LIbdDcLdUt6ZaeYdnaOwdjuCCAQR3BHZR1j/AIbuIccyCG80WMmapgeJIRWVMk7I3A7BDHHRI929qV0QEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAVpV2VpV0TYREVpEREBERAREQEREBXZWlXZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFaVdlaVdE2ERFaRERAREQEREBERAV2VpV2UXVUREUKEREBERAREQEREBERAREQEWmHiP8AFFeqXKK7j7jSumtraCSWkul3azpmklHVG+GHqG42sO9yjTi4DoLQ3qfrd9l3lj8J+Zfnqp/bXV0eydXUpF5nGXh1NvpS27EZfWBF8n/su8sfhPzL89VP7afZd5Y/CfmX56qf21t8lv1Q1+Y16X1gRfJ/7LvLH4T8y/PVT+2n2XeWPwn5l+eqn9tPJb9UHmNel9YEXyf+y7yx+E/Mvz1U/tp9l3lj8J+Zfnqp/bTyW/VB5jXpfWBF8n/su8sfhPzL89VP7afZd5Y/CfmX56qf208lv1QeY16X1gRfJ/7LvLH4T8y/PVT+2n2XeWPwn5l+eqn9tPJb9UHmNel9YEXyf+y7yx+E/Mvz1U/tp9l3lj8J+Zfnqp/bTyW/VB5jXpfWBF8n/su8sfhPzL89VP7afZd5Y/CfmX56qf208lv1QeY16X1gRfJ/7LvLH4T8y/PVT+2n2XeWPwn5l+eqn9tPJb9UHmNel9YEXyf+y7yx+E/Mvz1U/tp9l3lj8J+Zfnqp/bTyW/VB5jXpfWBF8n/su8sfhPzL89VP7afZd5Y/CfmX56qf208lv1QeY16X1gRfJ/7LvLH4T8y/PVT+2n2XeWPwn5l+eqn9tPJb9UHmNel9YEXyf+y7yx+E/Mvz1U/tp9l3lj8J+Zfnqp/bTyW/VB5jXpfWBF8n/su8sfhPzL89VP7afZd5Y/CfmX56qf208lv1QeY16X1gRfJ/7LvLH4T8y/PVT+2n2XeWPwn5l+eqn9tPJb9UHmNel9YEXyf+y7yx+E/Mvz1U/tp9l3lj8J+Zfnqp/bTyW/VB5jXpfWBF8n/su8sfhPzL89VP7afZd5Y/CfmX56qf208lv1QeY16X1gRfJ/7LvLH4T8y/PVT+2n2XeWPwn5l+eqn9tPJb9UHmNel9YEXyf+y7yx+E/Mvz1U/tp9l3lj8J+Zfnqp/bTyW/VB5jXpfWBF8n/su8sfhPzL89VP7afZd5Y/CfmX56qf208lv1QeY16X1gRfJ/7LvLH4T8y/PVT+2n2XeWPwn5l+eqn9tPJb9UHmNel9YEXyf+y7yx+E/Mvz1U/tp9l3lj8J+Zfnqp/bTyW/VB5jXpfWBF8n/su8sfhPzL89VP7afZd5Y/CfmX56qf208lv1QeY16X1gRfKy1c48w2a7w3Kj5KyaSaLq6WVtfJVxHbS09UUxcx3YnW2nR0R3AK374F5soOZ8HmqnUnsN+tnlx3SkY13lBzw7olicd7Y/of8UnqaWkHY6XO8u1dnamz1354w36G101Z3eUpYREXPesREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAVpV2VpV0TYREVpEREBERAREQEREBXZWlXZRdVRERQoREQFHPMPMFm4gxmkuNwoJ7jWV0joqSiieI/M6QC5znkHpaNt9xO3Dt6kSMtR/G/8AJwX8df8A/myDj7eD+LH9df3dPt4P4sf11/d120+V8zeG+rjtuaUkuX4QHCOG4xOLnQN9AA892HX/AM3J27aa4eq2KwbkXEORrELpil3iq2tA86nd8SenJ90jD3H4/Q67Eow1w+3g/ix/XX93T7eD+LH9df3dbH5zyLiHHNiN0yu7xUjXA+TTt+PPUEe6Ng7n8foN9yFrrUZXzN4kKuW24XSS4hhBcY5rjK4tdO30ILx3edf/ADcfbvpzj6oJt4e5hs3L+M1dwt9BPbqyhkbHV0UrxJ0dQJY5rwB1NOne4HbT29CZHWo3gf8A/p3/APc//wDOVtyjIiIg+NqIi+8fLiIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAtl/A/++DvH+zs/wDSaZa0LZfwP/vg7x/s7P8A0mmXk2//AMe/0b9l/wCWrftERfHPoRERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAWo3jf8ATBf/ALof/my25Wo3jf8A/oJ/90P/AM2RiW2lRTU9ZSS0tXBFPBK0skilaHNe09iCD2I+ha65z4aai2305rwleJcavkRL/g9spZBJ7yI3fwN/cO2w+nxQtj0Rlrhg3hpqLlfRmvNt4lyW+SkP+D3Sl8EfvAkd/D19w3TB6fGC2Kp6ano6SOlpIIoIImhkcUTQ1rGjsAAOwH0LtRBqN4H/AP6d/wD3P/8AzlbcrUbwP/8A07/+5/8A+crblGIEREZfG1ERfePlxERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAWy/gf/AHwd4/2dn/pNMtaFsv4H/wB8HeP9nZ/6TTLybf8A+Pf6N+y/8tW/aIi+OfQiIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICtKuytKuibCIitIiIgIiICIiAiIgK7K0q7KLqqIiKFCIiAo45h4es3L+M0lvuFfPbqyhkdJSVsTBJ0dQAe1zCR1NOm+8HbR39QZHRBqN9o//Gd+pf7wn2j/APGd+pf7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akpmh81S/wC5Y0kenqSSAPygGAOWufLRlXCGQYvdMSyXGa+4U8bqD4VpCyOqDZmOIa75+kE+mvp9NhtJbLjR3iyUd3t03nUdZAypgl6S3rje0OadEAjYIOiNrm43CktNnq7rXy+VSUkL6ieTpLuhjGlzjobJ0Aew7rAbJmFhwTwx4zk2R1ns9DTWKh3obfI4wM6WMb/CcfcPynQBKjXIvEpYbzx9eaK6YZlViorrbamnoLnXUf8A0eZ74XBgLge2ydbHUPn7d0E94zk1lzDFaTJMdrPbLZVhxgn8t0fX0uLD8V4Dh8ZpHce5XZa88YciWXjDwTYnk1+pa6ppPNlpuiiY1z+p1TNo6c5o18U+9ZpgnOFm5Cziay2LHL4y2tikkivdVB5dNP0EAhp+nexvv27gIJSRQdc/EzYGXyvo8WwzKMqo7e8x1dztVL5lOwj1LXDex9J0D6jY0VnmPcr4RkvF0+f0N18qz0sbn1ZnbqWlLRtzJGDZDvTQG97Gt7CDNUUCDxUY42OO61OB5nT43JII23yShHkdzrew7WvxEn6N9lnmc8w4fgmK2m9VklVcvhkNNrpLbF5s1aCGkFgJA1p7fUj5Q1s9kGfoojw7n6xZLnVPh16xjIcUvNW0vpILzSmIVAAJ00+oJAOtgA+gJOgZcQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAREQEREBERAREQEREBapXnjix8meOvMrNf6q5U9PT2inqmOoJhE8uEdO3RJae2nHt+JbWqEcu4JyW9cyXXkLF+U6vFqq4wRU74qa3eY4MYxjdF/nN2CYwfQILrhXh5wnBM2o8ps9zyGaspBII2VlY2SI9bHMO2hg32cdd/XSxbAKSml8eXJtZJE108NDTMjeRssDo4erX4+kK+Y/xHyhacqt1zufPV3u1FTVDJZ6CS3dDalgOzGXecdAjtvRWUY9xoLDzllXIvw17R8PQwxew+zdHs/ltY3fmdZ6t9H3I1v3owjm3UFHL9Ucu1RJTxukixxtQxxHcSfuUfV+PpcR+Jei/sbH9USxV0bQ0yYxJ1kdurTqn1+f0H+4LPqXjT2bxFVvKfw11e1WoWz4O9m106cw9fmdff5Hp0+/1XNx41+EPEPaOUvhry/g62Otvwd7NvzNmU9fmdfb/C+nSfT17oIypMyyi58tZfS8G8a42HUtZ7Peb5c5PLFVUNc/fZjmk9+vuN73s62FZuN6/K6rx3XZ2Y2e22m9HHzHVw22XzIpQHQlr97J2W9HY9+wWY3XgzLrZyFecn4v5Mnxdl7mNRX0MtG2ojMjiS57dnXq4kDWxs6d7h7ePeBXYLy1JntRmtbfK6poX09Z7ZT/AB55nva50vX1nQ+KAGaOvukEZ8XfvNOX/wDX7r/RIlNXAf72zD/9QH/E5W7F+FBjXDWYYF9cvtX1xz1c/tvsfR7N58TY9dHmHr6enfyhveuyzXAcU+sfjWz4l7f7f8HQCD2nyvK8zuTvp2devpsoywHnHKLRY7jiVujweiyzLK2tPwHT1Ra1tPI0s6pC4929yz5gdbJHSoe8Ql25nqOG/K5FxPFKW2yVsToqq21LnTU8vxiBpzzslvUCW+7anzljiiPkqntFZRX+psF+ss5qLfc6dnWYyekuBbsEg9De4I0R7+4MdZD4b80z+z+VyFzDV3Krg0KER25rYIO46nOja5vW4tGt9iN+9GHVmLYrp43uLaW/ATUDbM6pgbMOpjqrpndvv23tkR/GGrK/FLR2up8Mt7nuLIzNTy08lI9zQXMlMzG/F+ktc8H6CVfuS+IrZyLi1spXXGa1Xu0ObJbbzTs/dKd41vtsEtJaDrYIIBB7d47vHhzznOLQ6i5E5irLqyBv/QYoqENiik9PMkaHDzD07HuPf5XqCGNcjxw1mL+HK13YB1jqXUYrY5BuN58ulDQ8HtotdIPxEqeOYKK01fAOXQXaKI0jLTUSN62ghj2Rl0ZaD/CDw0j6dLx5HxDYsr4PtvHV7ndL8HUcEFNco4w2SKWKMMErW7Ot6O27PYkb96j2fw+8h5HZ/rcznmm4XWwRN1HSRUgY6VwHxDK4u24A6OiTvXYg9wEZ5P8A4s/FP5RP9IqFsdyjSnH/AAw5LQ49D7PHR2SSCFkI6fLiEfSda9NM2saufAAuXhntXEf12eV8H1HtHwn7BvzP3SR+vK8zt/hNb6j6fSpknpqeroZaOqhjnglYYpIpGhzXtI0QQfUEdtINXuGaDnum4SsZwWXjllkmjdNCattR57iXu6jKWN0X7BB/EB7lcsN4iuzMQ5PtufZJi1LQ5LKySR9lqCYqCpa97nba8NDAHFnxSf4OuyusXAed4pXV1Jxfy1VY9j9ZK6X4MnpBUezF3qI3OP4tEdJ7DZJ7rLMa4HxOx8PXbAq6oqro29OMtzuMpDZp5dgh43vp6SAWg779zvZ2EZT/AGcuNOLHWy+4/iXImDUFG0PLHfunsbGjp2DoOa1oB30P0BvZA2r3kuOUHK+IceZvxhfLXil8t7HTWagqmsZGW9g+ERtB+Q6Jw+K0jXVsa9A4B5MGMjCBzfWDERGYPZBbWibyD28nr6t9PT8X5Wtfwddlk+WcAWK8YhjFuxq81uOXTF2htqukLRI9vcE+YPi9W3Dq7EaJPuJBDDpM+zPHeTMVt/OvG+OVHtNWKW1ZHb2tl9nmcWjqAcXFp30k66D22AdaWx6hG1cIZZdc6tGScp8l1GUts04qaG3w0bKaEStILXv6To/JHbp2fn1sGbkZEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAVpV2VpV0TYREVpEREBERAREQEREBXZWlXZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFaVdlaVdE2ERFaRERAREQEREBERAV2VpV2UXVUREUKEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAVpV2VpV0TYREVpEREBERAREQEREBXZWlXZRdVRERQoREQEReCpvlloql1PWXigp5m66o5qhjHDfcbBO0HvRdFJW0dfB59DVwVMW9dcMge3fzbC70BERAReS63S32SxVl5u1XHSUFFA+pqaiQ/FijY0uc4/QACVa8NzXF+QMRgyfD7tHc7VO5zGVDGPZ8Zp04FrwHNIPuICC/oiICIiAiKiWWKCF008jI42DbnvIAaPnJKCtFaLZlWMXqrkpbNkdouM8Z0+KkrI5nMPzENJIV1kkjhhfLK9scbAXOe46DQPUk+4IKkXXT1FPV0zKilninhf3bJE4Oa78RHYrsQEVnq8sxaguzLVX5LZ6Wvf2bST1kbJXfiYXbP+5XcEEAggg9wQg5RdVRU09JTOqKuoighZ8qSV4a1vu7k9gq45GSxNlie17HgOa5p2HA+hBQVIvNBcKCqqZqelraaeaE6ljjla50Z3rTgDsdwfVeG4ZVi9puMdBdcktFDVyHUdPVVkcUjz9DXEEoLui4Y9kkbXscHNcNhzTsEfOFaqrKcZobyy0VuRWmmuEnyKOasjZK78TCdn/cguyIumqq6ShpjUVtVDTQggGSZ4Y0b+koO5Fb4L9YqqcQ016t80jvRkdSxzj+QFeyeeCmp31FTNHDEwbdJI4Na0fOSfRB2IrV9c2N/fDav/vuP+teikvNouE5goLrRVUob1FkE7XuA+fQPp3CD2oqZJI4YXyyvbHGwFznuOg0D1JPuCtrclxxzg1t/tZcToAVUZJ/SguiKl8jI4XSvdpjWlxPr2WO4NnuKckYk3JsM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jnsdQZGVVO6KYDqDnFzdHzAN/OdIN1UREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAWqPjLrcYzXAMZwSxVtDdsur7/ABw26mpJ2ySRHTo5C/pJ6W7c1p37x/knW1yj+wcIcWYvyJV53ZMPpYMhq5ZJ5K+SaWZwfISXuY17y2MnZ7tA7Ej0KC+YnhdnxTiu14HBTxVFtoqBtA+ORgLZ29HS8vaex6yXEj39RUDjwy8h4dcblScOc11uK41cJnTmzz0ntApS718t5d9AAIDXaA2T6rZxEEYcS8H41xXgtwsjJ5b3cLw50l5u1Y3Ute53UCHdyQ0BztDZ+U4kkklRZbfC7yRikVdi+B88XOyYTWzOkdbvYRJUQsd8prJeoaJH8JvT85BK2iRBCnFnh4pOLeOc0w6hyiWvpcjfN5MstIGPo2PiMbWu08+aQCCXfE3r0CzLh/jr7FHDFnwH4Y+F/g3z/wDpvs/s/meZPJL8jqdrXma+Ud6379LOUQFrxlPhxyWj5Tued8L8lTYJVXg9dzoBSCennk2SZA0nQJJJ0Wnu5xBG9LYdEGu2BeFypxHnWz8r3fkqvyG+U7JzcnVtH3rZJInxAtf5n7m1rXABunfJ9QCAPRlvh6y6PmC7cjcRcp1GGV97DTdKOSibVQTvA11gE6+c6LT3LiCN6WwKINfMD8MlZiPPFt5YvHJdwyO9R08zLia2jANXLIxzA5jhJ+5Ma1zQGad8n1AIA7+RvDre8j5pm5P4+5OuGEXyupG0VwdBS+eKhjWtaCPjt18VjOx2NsaRohT4iCBc+8P+TXDmKflLi3kupw3Iq2nZTXFrqRtTBVhjWta4tJ0OzG7Ba4EgHt33bcY8L91tnN2Pcr5NypcMjyK3ySSVzqqhAZVB0ZjYyPUn7i1gce2nb36NWxiIIvtHElytnicvPLEmeXWpo7jRNpW2B7SIYSGsG+rr0WjoLgAwEFx7nvuUERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAVpV2VpV0TYREVpEREBERAREQEREBXZWlXZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFaVdlaVdE2ERFaRERAREQEREBERAV2VpV2UXVUREUKEREBEVsfkmOskcx9+tjXNOi11VGCD83qguaK2x5Fj80zIor7bJJHuDWsZVMJcT6ADfcq5ICIiAiIgIiICKwZnmmN8fYZVZXltxNvtFKWNmqBDJN0l7wxvxY2ucducB2HvV3oa2muVrprjRSeZTVMTZon6LepjgHNOj3HYj1QehERAREQERYzjnIOJZZlmQ41YLqau6Y7MynukBgkj9ne/r6R1OaGv35b+7SfT6QgyZERAREQEREBERAREQEREBERAREQEREBERAREQERYrkPJOD4pmlkxPIMhp6G83x/l26ke15dO4u6QNgEN24gDqI2ew2UGVIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIuirrKSgpnVNdVQU0LfWSZ4Y0flPZee23yy3lrnWe8UFwDflGkqGS6/H0kqopaY3scGMxnD3oiKWRERAREQERY5R55ilfyHW4NSXXzL/RRedUUfkSDoZpp31lvQe0jOwJ9foKumle+ZpEziMzj0j3n9E2tFcZnmyNERQoRFTJJHFE6WV7WMYC5znHQaB6klBUi6aarpayIy0lTDURg9JfE8PG/m2F3LMxMcJBERYBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBWlXZWlXRNhERWkREQEREBERAREQFdlaVdlF1VERFChERAWqHO/hk4esPC2aZxa8fqob3BTS10dQa+ZwEpd1E9BcW62T20tr1F3iO/epZ3/JUn/iEEV8IeGbh2v4lwbP63H6l18fRUt0fU/CEzW+eAH9XQHdOtj01pXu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38Edh85WKSyPmmdI87c47Kul8qCZGU4PYfGd/wDgVoXT2TT3a73rLmbXqb1t30gREXqeQREQEREBERAREQEREBERBXFI+GZsjDpzTsFZXTVDamlZM30I7j5isRV3sdQRI+nJ7EdTfxry7Xp71d71h69k1N227PKV9Tap2m1zHTVbTap39KbTAqTap2m0FW02qd/Sm0wKk2qdptBVtNqnf0ptMCpNqnabQVbTap39KbTAqTap2m0FW02qd/Sm0wKk2qdptBVtNqnf0ptMCpNqnabQVbTap39KbTAqTap2m0FW02qd/Sm0wKk2qdptBVtNqnf0ptMCpNqnabQVbTap39KbTAqTap2m0FW02qd/Sm0wKk2qdptBVtNqnf0ptMCpNqnabQVbXjXq39K8qzDEiIipgREQEREBERAREQF6Nrzru2sSzCrabVO02sMqtptU7TaCrabVO02gq2m1TtNoKtptU7TaCrabVO02gq2m1TtNoKtptU7TaCrabVO02gq2m1TtNoKtptU7TaCrabVO02gq2m1TtNoKtptU7TaCrabVO02gq2m1TtNoKtptU7TaCrabVO02gq2m1TtNoKtptU7TaCrabVO02gq2m1TtNoKtptU7TaCrabVO02gq2m1TtNoMZrpPNuMr99urQ/J2XnXLj1PLvnO1wu3WMREOFaczMiIiywIiICIsXsPIeIZNldzxyy3mGpuFuOpo2+jh7yw+jwD2JHofxjeYiZYyxjxEfvbMk/8ARf6VEnh3/e2Y3/6V/SpU8RH72zJP/Rf6VEnh3/e2Y3/6V/SpVt/9X7/4a/8A2fsk9Fi9+5DxDGcrtmOXq8w01wuJ1DG70aPcXn0YCewJ9T+I6yhapiYbMiIiwyIiIC9FDJ5VxifvQ6tH8vZedctPS8O+Y7WLRmJhms4mJZftNqnabXEd1VtNqnabQVbTap2m0FW02qdptBVtNqnabQVbTap2m0FW02qdptBVtNqnabQVbTap2m0FW02qdptBVtNqnabQVbTap2m0FW02qdptBVtNqnabQVbTap2m0FW02qdptBVtNqnabQVbTap2m0FW02qdptBVtNqnabQVbTap2m0FW02qdptBVtNqnabQVbTap2m0FW02qdptBVtedd210rMMSIiLLAiIgIiICIiAiIgLs2utVLEswqRUptYZVJtU7RBUipTaCpNqnaIKkVKbQVJtU7RBUipTaCpNqnaIKkVKbQVJtU7RBUipTaCpNqnaIKkVKbQVJtU7RBUipTaCpNqnaIKkVKbQVJtU7RBUipTaCpNqnaIKkVKbQVJtU7RBUipTaCpNqnaIKkVKbQYs4dLy35jpcLvrY/Lr5W6/hbH5e66F26zmIlwrRiZgREWWBERAWt3MPD1zsF8+yhxf5tHXUzzU1VHSjRaf4UsTfeD36mehBPb1C2RRXS80nMJtWLRiWsGT8w2zkvwoZJTVPlUeQ0zKU1VGDoSD2qEebHv1afePVpOj7iWMcw2zjTwoY3TU3lVmQ1LKo0tGTsRj2qYebJr0aPcPVxGh7yHPHA5HtWb4PR/PLcLZC38pliA/3uaPxj3hOB+ByfZc3zij+aW32yZv5RLKD/va0/jPuC9P+3uZ9M8mj8e9j1e7h7h653++fZQ5Q82srql4qaWjqhsuP8GWVvuA7dLPQADt6BbIoi817zecy31rFYxAiIoUIiIC5aOp4b850uF30cfmV8Tf8rZ/J3WLTiJlmsZmIZKipTa4juqk2qdogqRUptBUm1TtEFSKlNoKk2qdogqRUptBUm1TtEFSKlNoKk2qdogqRUptBUm1TtEFSKlNoKk2qdogqRUptBUm1TtEFSKlNoKk2qdogqRUptBUm1TtEFSKlNoKk2qdogqRUptBUm1TtEFSKlNoKl1qrapWYYkREWWBERAREQEREBERAXO1wuNozCraKnabQVbTap2m0FW0VO02gq2m1TtNoKtoqdptBVtNqnabQVbRU7TaCrabVO02gq2ip2m0FW02qdptBVtFTtNoKtptU7TaCraKnabQVbTap2m0FW0VO02gq2m1TtNoKtoqdptBVtNqnabQVbRU7TaCrabVO02gq2ip2m0FW02qdptBVtFTtNoKtptU7TaCraKnabQWu7w6eycDsR0n/wDArYsiniE8Do3e8ev0rH3sdHIWPGiDoro7Nqb1d32cza9Pdtve6lERel5RERAREQEREBERAREQEREBXO0Q/HfOR2HxQrcxjpJAxg2SdBZDBE2CBsTfcP8AevNtOpu13fd6tk09629Po7toqdptc501W02qdptBVtFTtNoKtptU7TaCraKnabQVbTap2m0FW0VO02gq2m1TtNoKtoqdptBVtNqnabQVbRU7TaCrabVO02gq2ip2m0FW02qdptBVtFTtNoKtptU7TaCraKnabQVbTap2m0FW0VO02gq2m1TtNoKtoqdptBVtNqnabQVbRU7TaCrabVO02gq2ip2m0FW1wuNrlCRERGBERAREQEREBERAVG1WuraCrab7qnabCyKtptU7TaYFW033VO02EFW02qdptMCrab7qnabCCrabVO02mBVtN91TtNhBVtNqnabTAq2m+6p2mwgq2m1TtNpgVbTfdU7TYQVbTap2m0wKtpvuqdpsIKtptU7TaYFW033VO02EFW02qdptMCrab7qnabCCrabVO02mBVtN91TtNhBVtNqnabTAq2m+6p2mwgq2m1TtNpgVbTfdU7TYQVbTap2m0wKtpvuqdpsIKtrw19J5zfNjH7oPUfOF7NptVS00nMJvSLxuyxz0Oiiu1XQtmJki+K/3j3FWt7HRvLXtII9xXT09WLxwcrV0bac8VKIi2NQiIgIiICIiAiIgJ6nQVTGOkeGsaST7grpSUTYSJJdOf83uC16mrFI4tulpW1J4OaCk8lvmyD45HYfMF7tqnabXMvabzmXVpSKRiFW033VO02FKlW02qdptMCrab7qnabCCrabVO02mBVtN91TtNhBVtNqnabTAq2m+6p2mwgq2m1TtNpgVbTfdU7TYQVbTap2m0wKtpvuqdpsIKtptU7TaYFW033VO02EFW02qdptMCrab7qnabCCrabVO02mBVtN91TtNhBVtNqnabTAq2m+6p2mwgq2m1TtNpgVbTfdU7TYQVbTap2m0wKtpvuqdpsIKtptU7TaYFW033VO02EFW1Wura7VgEREBERAREQEREBERAXRtd6821mBVtNqlNrIq2m1TtNoKtptUptBVtNqnabQVbTapTaCrabVO02gq2m1Sm0FW02qdptBVtNqlNoKtptU7TaCrabVKbQVbTap2m0FW02qU2gq2m1TtNoKtptUptBVtNqnabQVbTapTaCrabVO02gq2m1Sm0FW02qdptBVtNqlNoKtptU7TaCrabVKbQVbTap2m0FW02qU2gq2m1TtNoKtrrlijmb0yNB//AAKpNrMTjjDExE8JW+W2kHcTwR8zl5X007PlRO/J3V62m1vrtN458XmtslJ5cFhII9QR+NcK/ptbPF/o1+C/+lgRX/abTxf6Hgv/AK+ywLkAn0BP4lfk2ni/0PBf/Syspp3/ACYnfl7L1RW073M8AfM1XDabWu202nlwbK7JSOfFTFFHC3pjaB/4rs2qU2tEznjL0xERwhVtNqnabWGVW02qU2gq2m1TtNoKtptUptBVtNqnabQVbTapTaCrabVO02gq2m1Sm0FW02qdptBVtNqlNoKtptU7TaCrabVKbQVbTap2m0FW02qU2gq2m1TtNoKtptUptBVtNqnabQVbTapTaCrabVO02gq2m1Sm0FW02qdptBVtNqlNoKtptU7TaCrabVKbQVbTap2m0FW02qU2gq2u9eba9KxIIiLAIiICIiAiIgIiIC8hRFmGD3p70RZHPuXBRED3p70RBz7lwURA96e9EQc+5cFEQPenvREHPuXBRED3p70RBz7lwURA96e9EQc+5cFEQPenvREHPuXBRED3p70RBz7lwURA96e9EQc+5cFEQPenvREHPuXBRED3p70RBz7lwURA96e9EQc+5cFEQPenvREHPuXBRED3p70RBz7lwURA96e9EQc+5cFEQPenvREHPuXBRED3p70RBz7lwURA96e9EQc+5cFEQPenvREHPuXBRED3p70RBz7lwURA96e9EQc+5cFEQPenvREHPuXBRED3p70RBz7lwURA96e9EQc+5cFEQPenvREHPuXBRED3p70RBz7lwURA96e9EQc+5cFEQPenvREHPuXBRED3p70RBz7lwURA96e9EQc+5epEWJZERFgEREBERB//2Q==",
  "mime": "image/jpeg",
  "from": "c2.jpg"
 },
 "c3": {
  "b64": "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B+p2kuWwUFzni7Opoq9xLCNgCGbte0tdyglrgACNwe7bgwvRjUK96u0epGtN/o6+stgb5uoKEjkje0ktc7ZrWtDSeYAbknYk9NjsKiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgKNyCy02R4rcbDVyzRQ11O+nfJA8sezmG3M0juI7x8ykkQatWvSniXwG2VGK4PnNmqLDJI8wSz7CSEOO5ds+NxYTuTs1zgCSR1KtnRXSWDSjDKiknrvON6uMgqLjWDfle8b7Nbv1LW7u6nqS4npvsLMRAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiIC4fOmR/Jb69H9i5lLKLqqg/OmR/Jb69H9iedMj+S316P7FOIoUg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9iedMj+S316P7FOIgg/OmR/Jb69H9i5lLKJV0TYREVpEREBERAREQEREBSyiVLKLqqIiKFCIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAolSyiVdE2ERFaRERAREQEREBERAUsolSyi6qiIihQiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgKJUsolXRNhERWkREQEREBERAREQFLKJUsouqoiIoUIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICiVLKJV0TYREVpEREBERAREQEREBSyiVLKLqqIiKFCIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAolSyiVdE2ERFaRERAREQEREBERAUsolSyi6qiIihQiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgKJUsolXRNhERWkREQEREBERAREQFLKJUsouqoiIoUIiICIiAiIgIiICIiAiIgIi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eZWNoZwY5TUZlSZdrBHFRUNNMKltnMzZ56yQHmHbFpLWsJ6kblx6ghu+6DeOw1NXW4pbKyvj7OrmpIpZmfBe5gLh/GSpBEQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBEWL5FqTp9iNT5NlGb4/Z6jbfsK2viikI9jC7mP8SDKEVeUGvOi9ynENLqjivOTyhstxji3PqHORus+pqmmrKSOqpKiKogkHMyWJ4e1w9YI6EIOVERAREQEREBERAREQEREBERAREQEUdLf7FBXmhmvVujqg4MMD6lgfzHuHKTvv1HRSKAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAolSyiVdE2ERFaRERAREQEREBERAUsolSyi6qiIihQiIgIihspyzHMJxapyPK7vT2u10wBlqZydgSdgABuXOJ7mgEnwCCZRad5Tx/4pQXGemxHBbjeoWHlZV1tW2ja/8AzgwMe7b59j7Ao6w/hB7bLXsiyfTWppaYkc9Rbri2d7R47RvYwH/vIN1UWLYDqJiGpuIx5Jhl3iuFE48kjQOWSB+25ZIw9WuHqPeNiNwQVlKAioHVji50y0wutTYac1OS32ndyS0duLRFA7xbJMegI8Q0OIPQgKmm/hDJfL936UM8l7thevTHt37Db9G36UG8aKjNIeKrTbVq5QWKJ9TYchm37O23DbacjqRFKPRedvA8rj12B2V5oCKtNV9d9O9HKKI5Zc5H3CdhfT2qhYJamVvwuXcBrd+nM4gHY7b7LWuv/CFtFZta9Ky6nDvfVN35XuHzNhIaf0lBu+i1Z0/46NOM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xxsaGtY0bBoHQADwCo/QLhqsuhdyvF0iyCS/XG4xMp21EtKKfsImkucxoD3b8zuUk7/mNV5ICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiIC1p4xM51cwDAbZd9P69tBZZ5HU10rYIA+op3u27PZ7twxjvSHMACHAel6QWyy6d1tVtvllqrPeKGCuoKuMwz01QwPZKw94cD3hBqHw18XFhqcSpsK1bv76O70p7Omvtwkc+OsYSSBNIfePb3czjsQBud+/Ya867aN2G1OuFfqZjDomsMgZS3COpkeB8GOMuc79AWuufcAtluF0lr9O8ufZ4pHcwttziM8cfsZKDzAD1ODj7VhNH+D9zx9UG3DO8dgh36vgimldt/olrR+tBWPEFq/cOIPWWghxu3VxtdNtQWa3uZvNM+Rw5nloJ9N7g0bAno1vjuvRnR7B/wC5voXjOFvIM9BRjykg7jt3uMkux9XaPft7NlgujHC1p/o9XNvcbpr/AJE0EMulcxrfJ9xsexjG4ZuN+pLnbEjfYkK8UBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBEUbVZDYKGrfS1t8ttNOzbmimqWMc3cbjcE7joQUEki+IpYp4GTQyMkje0OY9h3a4HqCCO8L7QEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBERB07tdKKyWCuvNznEFFQ08lVUSu7mRsaXOd+gAleNud5XX57qXfsyrw7t7nWSVTm9/ZMc7ZjN/U1vK0fMF6FcbOoPuS4evczST8lwyaoFIADs4U7NnzOHsP7mw+yQqj+F3QmLPuHTUa73Cnb5Re6c2i0ySDbkfFyzc+/wTMIB/8ARuCC+OC7UH3Y8OMFiq5+e441Mbe8OO7jAfSgd83KXMH+qWxi8zeDbOpsE4mI8aubn09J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Cjo6dhlmqKiQRxxsA3LnOPQAesrzIreH/iY0hyaSpxa3Xxz9thcsVqXyNmb6i1mz9vY5oXBXYDxaapugtWQ2fPbhT84DYr26Smp2H4RExa39Peg4uJjVQa3a+xR4rHPWWqha212pkbSXVby880jW9+73EADvIa3oD0XoVg+nhxbhqtumz5AZorM6ineD0M0jD2hHs53u29ip7h04SaTTC7QZrnNVTXXKItzSU9MS6modxtzAkAvk2JG+wDdztudnLaJB5RcMWY0GnvFNj9yyCc0VDK+W3VUknQRGVjmNL9+5ok5Nye4AnwXq41wc0OaQQRuCPFaK8SvCPlVx1AuOfaX2+K5UtykNTW2eNzY5oZj798YcQHtcd3EA7gk7AjuqXH7NxgWq3MxewUGqFvomN7OOANqYYYm+pj3bNYOv5pAQbCcc2rFootPItKLZWRVF3uM8VTcYo3B3k0EZD2Nf6nPeGED4LST3jfGvwef/AIQ1D/1dv/51Kxq0cFGodZplfspyt/lWWz03PbLGyrYZHTue3d9RO5wZvy8x5Q4gnYl35pt/g20c1G0pqsykz7HhaBcWUbaX/tcFR2nZmbn/AL09223O3v27+nigrj8IR/hjg37yqv8ArjWyfCz+SFhH70k/p5FVPGNovqXqrkuK1WBY352hoaaojqXeWU8HZuc9haNpZG77gHu3V3aB4tfsK4ccWxfJqHyG7UNO9lRTdqyXs3GV7gOZhLT0cD0JQWQvMHjS/K8vP7zpP6Fq9PlojxPcO2sOofEZcsow7EBcrVPTU0cdR5wpYd3MiDXDlkla7oR6kG7WM/4E2f8AeMP9G1eZXGPBLFxj5RJIwtbNFRPYT+c3ySJu/wDG0j9C9OrHTTUeL22kqWck0NLFHI3cHlcGAEbjp3ha38VHDNcNWp6XM8KkpmZLSU/k89JUP7NtdEDuwNeejZG7uA5tgQQCRyhBsVjV5t9/wu1X621Mc9FW0kVTFKx27SxzAQd/0qVXlrTcPPFDHROxSDFshht0jiH0YucbaQknqT+69mfnXqDb4pILRSwTf3yOFjH9d+oaAUHZREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAWG6jap4VpXj0d1zG6+TdvztpKSFhknq3sbzFsbB+gcziGAuaHOHMFmS8mdSc/vWpmpFxy29zzF1RI4UtNJJzto6cOJjgYQGjlaD3gDmJc49XEn38Dh/abz3p6Q8vK5Hsaxrxluf+PBpP8nsy/klN/aE/Hg0n+T2ZfySm/tC0ERdr3Tx/Sfzc37flb9/jwaT/ACezL+SU39oT8eDSf5PZl/JKb+0LQRE908f0n8z7flb9/jwaT/J7Mv5JTf2hPx4NJ/k9mX8kpv7QtBET3Tx/SfzPt+Vv3+PBpP8AJ7Mv5JTf2hPx4NJ/k9mX8kpv7QtBET3Tx/SfzPt+Vv3+PBpP8nsy/klN/aE/Hg0n+T2ZfySm/tC0ERPdPH9J/M+35W/f48Gk/wAnsy/klN/aE/Hg0n+T2ZfySm/tC0ERPdPH9J/M+35W/f48Gk/yezL+SU39oT8eDSf5PZl/JKb+0LQRE908f0n8z7flb9/jwaT/ACezL+SU39oT8eDSf5PZl/JKb+0LQRE908f0n8z7flb9/jwaT/J7Mv5JTf2hPx4NJ/k9mX8kpv7QtBET3Tx/SfzPt+Vv3+PBpP8AJ7Mv5JTf2hPx4NJ/k9mX8kpv7QtBET3Tx/SfzPt+Vv3+PBpP8nsy/klN/aE/Hg0n+T2ZfySm/tC0ERPdPH9J/M+35W/f48Gk/wAnsy/klN/aE/Hg0n+T2ZfySm/tC0ERPdPH9J/M+35W/f48Gk/yezL+SU39oT8eDSf5PZl/JKb+0LQRE908f0n8z7flb9/jwaT/ACezL+SU39oT8eDSf5PZl/JKb+0LQRE908f0n8z7flb9/jwaT/J7Mv5JTf2hPx4NJ/k9mX8kpv7QtBET3Tx/SfzPt+Vv3+PBpP8AJ7Mv5JTf2hPx4NJ/k9mX8kpv7QtBET3Tx/SfzPt+Vv3+PBpP8nsy/klN/aE/Hg0n+T2ZfySm/tC0ERPdPH9J/M+35W/f48Gk/wAnsy/klN/aE/Hg0n+T2ZfySm/tC0ERPdPH9J/M+35W/f48Gk/yezL+SU39oT8eDSf5PZl/JKb+0LQRE908f0n8z7flb9/jwaT/ACezL+SU39oT8eDSf5PZl/JKb+0LQRE908f0n8z7flb9/jwaT/J7Mv5JTf2hPx4NJ/k9mX8kpv7QtBET3Tx/SfzPt+Vv3+PBpP8AJ7Mv5JTf2hPx4NJ/k9mX8kpv7QtBET3Tx/SfzPt+Vv3+PBpP8nsy/klN/aE/Hg0n+T2ZfySm/tC0ERPdPH9J/M+35W/f48Gk/wAnsy/klN/aE/Hg0n+T2ZfySm/tC0ERPdPH9J/M+35W/f48Gk/yezL+SU39oXdtXGno9cbvDR1lNk1phk5uatraKN0UezSRzCGR7+pAA2aepG+w3I890SeyOP8AH82ft+V7GUdZSXC3wV9BVQ1VJURtmhqIHh8crHDdrmuHRzSCCCOhBXMtMOCHP71Per1prWzzVVriojdKESSbtoy2VrJWMG2/K8zNdtzAAscQN3uK3PXz3K484Mk45dbBljLSLQIiLztoiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICiVLKJV0TYREVpEREBERAREQEREBSyiVLKLqqIiKFCIiAvG1eyS8bV3uxP7/AKf7cvtL+36/6ERF3nLEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQbL8D/AOUHeP8AZ2f9pplv2tBOB/8AKDvH+zs/7TTLftfLdrf9xPyh2+B/xCIi5j2iIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgKJUsolXRNhERWkREQEREBERAREQFLKJUsouqoiIoUIiIC8bV7JLxtXe7E/v+n+3L7S/t+v8AoREXecsREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERBsvwP/AJQd4/2dn/aaZb9rQTgf/KDvH+zs/wC00y37Xy3a3/cT8odvgf8AEIiLmPaIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAolSyiVdE2ERFaRERAREQEREBERAUsolSyi6qiIihQiIgLxtXskvG1d7sT+/6f7cvtL+36/6ERF3nLEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQbL8D/5Qd4/2dn/aaZb9rQTgf/KDvH+zs/7TTLftfLdrf9xPyh2+B/xCIi5j2iIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgKJUsolXRNhERWkREQEREBERAREQFLKJUsouqoiIoUIiIC8stZ9Jr1pHqRU2atppjaKiSSW0V7nc7amnDugLw1o7VoLQ9uw2J3A5XNJ9TVDZRiWNZrj0ljyuyUV2oJNz2NVGHcji1zedju9jwHOAe0hw3OxC9vB5k8a8zrcT4vNyePGauvOHkMi9LvxU9A/kH/Olb/XJ+KnoH8g/wCdK3+uXZ984PSf0/dz/d2T1j+fR5oovS78VPQP5B/zpW/1yfip6B/IP+dK3+uT3zg9J/T9z3dk9Y/n0eaKL0u/FT0D+Qf86Vv9cn4qegfyD/nSt/rk984PSf0/c93ZPWP59Hmii9LvxU9A/kH/ADpW/wBcn4qegfyD/nSt/rk984PSf0/c93ZPWP59Hmii9LvxU9A/kH/Olb/XJ+KnoH8g/wCdK3+uT3zg9J/T9z3dk9Y/n0eaKL0u/FT0D+Qf86Vv9cn4qegfyD/nSt/rk984PSf0/c93ZPWP59Hmii9LvxU9A/kH/Olb/XJ+KnoH8g/50rf65PfOD0n9P3Pd2T1j+fR5oovS78VPQP5B/wA6Vv8AXJ+KnoH8g/50rf65PfOD0n9P3Pd2T1j+fR5oovS78VPQP5B/zpW/1yfip6B/IP8AnSt/rk984PSf0/c93ZPWP59Hmii9LvxU9A/kH/Olb/XJ+KnoH8g/50rf65PfOD0n9P3Pd2T1j+fR5oovS78VPQP5B/zpW/1yfip6B/IP+dK3+uT3zg9J/T9z3dk9Y/n0eaKL0u/FT0D+Qf8AOlb/AFyfip6B/IP+dK3+uT3zg9J/T9z3dk9Y/n0eaKL0u/FT0D+Qf86Vv9cn4qegfyD/AJ0rf65PfOD0n9P3Pd2T1j+fR5oovS78VPQP5B/zpW/1yfip6B/IP+dK3+uT3zg9J/T9z3dk9Y/n0eaKL0u/FT0D+Qf86Vv9cn4qegfyD/nSt/rk984PSf0/c93ZPWP59Hmii9LvxU9A/kH/ADpW/wBcn4qegfyD/nSt/rk984PSf0/c93ZPWP59Hmii9LvxU9A/kH/Olb/XJ+KnoH8g/wCdK3+uT3zg9J/T9z3dk9Y/n0eaKL0u/FT0D+Qf86Vv9cn4qegfyD/nSt/rk984PSf0/c93ZPWP59Hmii9LvxU9A/kH/Olb/XJ+KnoH8g/50rf65PfOD0n9P3Pd2T1j+fR5oovS78VPQP5B/wA6Vv8AXJ+KnoH8g/50rf65PfOD0n9P3Pd2T1j+fR5oovS78VPQP5B/zpW/1yfip6B/IP8AnSt/rk984PSf0/c93ZPWP59Hmii9LvxU9A/kH/Olb/XJ+KnoH8g/50rf65PfOD0n9P3Pd2T1j+fR5oovS78VPQP5B/zpW/1yfip6B/IP+dK3+uT3zg9J/T9z3dk9Y/n0eaKL0u/FT0D+Qf8AOlb/AFyfip6B/IP+dK3+uT3zg9J/T9z3dk9Y/n0eaKL0u/FT0D+Qf86Vv9cu5auGfQyzXeG5Uen1FJNFzcrK2pnq4ju0tPNFNI5juhO27TsdiOoBWJ7Zw+UT+n7nu7J6wqHgx0mvVggr9T7/AE01E26UQo7VA92zpqdz2yPmewt3DXGOLszuNxznYhzHHbZEXB5Ge2fJOSzqYcUYqxWBERaG0REQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBEXQvV8suOWWa8ZBdqK12+EbyVVbM2GNnq3c4gIO+iq2g4j9DLldm22l1MsYnc7lb20joWE/6x4Df1q0Wua9gexwc1w3BB3BCD9REQEXRu95tOP2Se8X250ltt9OA6arq5WxRRgkAFznEAdSB19a+bJfrJktjhvOO3eiutumLhFV0UzZon8ri12zmkg7EEH2goJBERAREQEREBERAREQEREBFA2/NsOu2V1eL2vKbPW3ujDjU22nrI5KiANcGu54weZuxIB3HQkKeQEREBERAREQERRF/ynG8WohV5HfaC1xO35XVc7Yy/bwaCd3H2DdVSlrz3axuWJtFY3KXRV/Sa4aTVtYKWHOrU2QnlBmc6Ju/+k8Bv61nlPUU9XSx1NLPHPBI0OZLE4Oa8HuII6ELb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eEZlotDqZqHZaPLslyeeoqqqsu7G1PIBM+MNYHdGn0OYkDcE7bgAAZ1gfDRi2G0+XWCurRf8Nvtaytp8bracmK3uYSRyvLzznq0b7A7MZvvtuq3xS38RvD1SV2n+LYBT6hYoyoklsteKtlPJA2QlxbI3ff3xJIIA3LtnbHpbGhGMar2yjv8Ak+rt+nnu99qxUQ2RtUZqe0xDf9zjG5a0nm2IaSAGN6kkoKl4HsCw6o0dizufHqOXJKe7VUUNze0maNnZMZytO/Qcr3Db/OPrW3K1c4e8Q1w0dyyTTC44db67BpLlUVgyVlZHzsjMRDNo+fm9J7IxsW7jmd3jYjaCWMSwPiLnND2lvMw7Eb+IPgUGktuuXDFh+c5RSVtgyPV++VdfLNX3XzNHcRAXe+a1xLW9Hcx52DvPQ7AKb4R7xZH5xq/YsMNdDiDZYK220VYHNfSl4lD28pJIPotadyTtG3qV+6b2ziK0As1z06sOkVvzCglrpamgvkNyjp2v5w0c0oJ3PRo6O5COoBIAKyrh80v1XxHVDUvItS6OldVZEyCaOupaiN8VRKe0dI1jQ7mY1peGjmaO7puEFWYD/kl8v/19R/TxLbHRX8mvT7/Zu3fs0aonENG9SLX+DxyPTKux3ssqrJZnQW/yyB3OHSxuH7oHmMdGk9XLYTTCzXLHdEMOx+8U/k1xt1koqOqg52v7OWOBjHt5mkg7OBG4JB8CgytERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBYZqxhdRqFo3fMQpKmOmqa2Jhhkl35BJHI2Vodt1AJYATsdge4rM0QaZ4/ifGJg+OwYti8McNpoi8U7I5LZI30nue4h0vpkFznH0vX4KT/+HJ/+nmdbcojGmo3/AMOT/wDTzOozIMT4xM4x2fFsphjmtNaWCoZJJbI2+i9r2kui9MAOa0+j6luYiGmGaT4XUae6N2PEKupjqamiieZpIt+QySSOlcG79SAXkA7DcDuCzNERkREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQERQfnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YnnTI/kt9ej+xBOIoPzpkfyW+vR/YpxAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBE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thZAKLt5B6DHBzRzh3P0LQd+bfovymwPFKPTl2B09q5MedE+E0XbyH0HuLnDnLufqXE++8VkaLV9pza1351vveM+Pr8/j4r9lTe9R4a+np8kJjOIY5h+MDHsdtraS2Bz3eTukfMN3e+3Ly4nf1brA7lw36Q3O7OuD8ZfTue8vfFS1UsUTif80O2aPY3YK10WzFz+TivbJjyWi1vGdzufn6otx8V4itqxMR8ETjmM2HErDFZcbtcFuoYurYoQep8XOJ3Lj7SSVLIi8172vabWncy2xEVjUeAiIpZEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQFB+47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ye47HPi76aT7ynEQQfuOxz4u+mk+8nuOxz4u+mk+8pxEEH7jsc+LvppPvJ7jsc+LvppPvKcRBB+47HPi76aT7ynERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREFLXDiFoae5TQ0GNy1dMxxayd9V2RkA8eXkO38a6v4xjPkef5f/8Am1RS+XFfqdf6a7OiIice/rb93yc9qcn/AMv0j9m0OC6u0eY3KekqbT5r7PkDHuqO1D3O36H0W7dyslakadzwsqq+nfI1skgjLGk9Xbc2+38YV+Ynl42Za7tNsR6MVQ89/wDmuP8AyK+S7c7Hpx8tp40arGunWfL4uvwObOSke1nr6s7REXzLqiIiAiLC9S9VcK0lxI3/ADK6Cmjfu2mpYhz1FW8Dq2Jm43PUbk7NG43IQZoi1OdxuxRU7LvPoxl8ePvO7boSOVzfWN2ch6f5/wClbAab6n4bqvh7Miw26Cqg6Nnp5AGT0ryPeSs39E9/rB7wSOqDMUREBERAREQEREBERARFjNZqFh1Bqhb9Oqy9xRZPcKc1dLbjG8uliAkJcHBvKOkUnQnf0fmQZMiLo3m727H8dr77eKoUtvoKeSqqZ3NLhHExpc52wBJ2AJ6DdB3kUNiuV4/m+I0eUYtcmXG01nOYKpjHMD+R7mO6OAI2c1w6jwUygIiICIiAiIgIiICIiAiIgIsZxjULDszvt+s2M3uK4V1gqPJLnAyN7DTS8z28pLmgHrFIN27j0VkyAiIgIiICIiAiKkNVdW8owviQ00wS0Q259ryWcx1zqiJzpWjtGt/c3BwA6E94KC70REBERAREQEREBEVPaIZ5q7md1yuDU/AG4vBb6pkdteIZIu3aS/mbu8ntQ0NYe0bs0838QXCiIgIiICIiAixTP9RMZ03xnzzkdU5oeSynpYQHTVDh+axpI7vEkgDxPUKlKbjFx19wayrwy5w0hdsZo6hj3gevkIA/RzLp8Tsfm8uk5MGOZr69P9+P0ebNzMOG3dyW1LZZFF47kVmyvGqW/WCujraCpbzRys/iIIPUEHcEHqCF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FMR76Lo/vadwp7RHAaGza03vIo9UbZlN07Cenr6eFpE3O6Vhc927iSOZm24G25HVY5+PgeyzViKbp+Hu1vuNT4WmY1O/Bnj2z96kzM6t47mNfRTkV51eHFjNdY8eovd4WbPtuzexA8kDf/Gbf3rZ3v8Av/iWzeRamX7T/h+pMtzOyRnI5AIX26A8sYmc5225Bds0NG56n1d5VXwSMj/CY1QkcG88Ya3fpufNren6lZmvmp9w0y0+p6iz0sM1yuMxpoZJ28zIQGkueW/nHuAB6ddzvtscdpWjl8jh4Iw1nvUpPTcdOv3d9dVj5bONHscea83npMx6/XXqrF2fcUfuSOd+561tswh8q8m7Bm/Y7c3Pyc/abbde/fbrt4q4NN9UI9RNHqjLKejbSV1IJYamm3LmMmYwO6HvLSHNP6SPDdVLX49xGxac1eW3fVC0U8HkLqqejlYzlERZzFp2h5A7bpsOm/ivrhaJ/uF5kN+nlEn7OFPP4nHy8O+atabpaI+5vwnpMTvx+bPHy5K5q0mbamJ/Fr84Z/w/6nZFqdil2uORw0Ec1JVthj8jicwFpYD1Bceu6rvg9IEmdE9B2tJ/+OpHg7/xf5H/AAgz+jCjOEGWOBmezzPbHHHJSue9x2DQPKCSVXNwUw4+0cWKuqxOPUR8zDe17ca1p3P3v8OSm1l1m1Rya6RaR2O3wWm3uaDLVdmZHA83KXGRwG7uU+i0dPE+Kz3RvU/M8qv92xLPsadbrxbQSaqKFzIpNnBrmHvbzDcEEO2cDuB03NdUekcN0yq75Fw/6swUhEu1RRxyvDIi7dwaZGb8zN99gWnbbvOyyDSPVLUJmtNZpPqS6nra+Fj+zrImtD2uawPAJYA1zXM6g7A92/f0xzuNxsvHyV4mOuq1idda5K+G5nf4jBky1yVnLaes68prPy9GxCIi+JdsREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBU7q3oFatSbzFkduur7Jfo2tY6pbHzsnDfelwBBDh3BwPcANjsNriRericzNw8kZcFtWas2GmavcyRuGs44UrjeLdUvy7UmtuFy7NsdHM6J8zKbZzSSQ+Td27QWgAtA3367bK5rBp3bLbovTacXmVt4oGUrqSaR0XZdq0uJ3DeY8pG42IO4IBWZIvVyu2eZyqxXLfpE7jURGp+GoasXCw4pma16zGmscvCzktrqqmlxHVGut1oqXEvpnNkY4j1P7N4bJ3DqQPmVs6T6RWPSmxVFPQ1ElfcawtNXXytDS/l32a1u55Wjcnbcnc9Sem1hoq5XbfM5WP2WW+4nx6RG9euo6sYuDhxW79K9VK6rcPdJqHmUWW2nI5rDdgxjJniHtWy8nRrhs5pa4DYbgnoB0HeZW66I2+/wCgtt06vd7nqKm3kzQ3ZsezxNu885YXHmGzyCC7r37g7bWqiiO2OZFMeOL9KTuvSOmvjrf0nor7Hh71rd38Xi1vouGbKaqlismU6sXWvx2DYR22HtAxwHvRyukLWgbDoAfZt3qwdLNIP7mmC3nHPdD5085SOk8o8k7Dst4wzbl53b92/eFZ6K+T23zORSceS/3Z1OoiI6x59I/+04+Dhx271Y6/OVbaO6T/ANybH7jbPP8A538tqBP2nkvk/Js3l2253b/PuF19HtHRpQb6TkXngXV8LtvI/J+y7PtOnv3c2/aezu9qtFFoy9p8nL7Xv237TXe6R114eXT6abK8XFTu92Pw719Wul64YKujymqvOm+e12MsqCSaVge3s9+8Nkje08vXo0g7esrL9KtCbZpzfKnJLjeqi/5BUNcw1szCxsbXbF2zS5xLjt1cTvt4Dc724i35u3ObmxThvk3ExqekbmPSZ1ufza6cHBS/frXr/PIREXJesREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiIClkRRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEoiuibCIitIiIgIiIP/2Q==",
  "mime": "image/jpeg",
  "from": "c3.jpg"
 },
 "c4": {
  "b64": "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WP3WUY7mMnt5se/4WgNj0cBo+4joL5pcH4PVzc6RVMU9tnYJ7dSR6dE2c72YWevWSOzT2YQ49tfR4tngnpqh9PUwyQzMPS+ORpa5p+BB9F+n1lXJQR0L6qZ1LE90kcDnksY52upwb6AnQ2ffoL9X4/wOvE5fNxXmnN0vr+aP3+vs+TwcdOKvJavNrtv0lcOTuTr9yflrrrdXmGjiJbR0DHbZTs/97j2273/YAAKSi+kEE9TUMp6aGSaZ56WRxtLnOPwAHqvYwYMfD44x441WHHe9slptadzLvvw3f3sWM/8AlX+1zLVVnfBVjueOeHzG7TeKWSlrWRSyvgkHS5gknkkaHA+h6XjYPcHstEX4h4raL8bmtWdxNrf1l9xwsTGGkT7R/QREXA3iIiAolSyiVdE2ERFaRERAREQEREBERAUsolSyi6qiIihQiIgIiIMMuPhuo6i6TzW3Kn0dK95dHTyUXmmMfDq8xu/6F5f9zS78dh/9bP8A7st9Re5X/EniVY1GX9K/s4J8L4WZ3yfrP7sBPhod+Ow/+tn/AN2Xqt3hto6e6wT3LKn1lKx4dJTx0XlGQD3dXmO0D+Zboizb/EviUxqcv6V/YjwvhYnfJ+s/uIiLwneIiICIiAi8dzu1rslsfcbzcqO3UcZAfU1kzYY2knQ25xAGyQF9KC4UF0t0VwtlbT1tJMOqKoppGyRyD4tc0kEfmVcluXm10Y3G9PQiIpZEREBEX5e9kcTpJHtYxoLnOcdAAepJQfpFG2fIbBkNPJUWC+W26xRO6JJKGpZO1jvXRLCdH7F+bPkuOZF5/wA38gtd19nIE3sFXHP5RO9dXQTrejrfwK2TivG91np3+n3TF6zrU90oiItahERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBRGQ5TjuJ2wXDJL1R2yncelr6mQN6z8Gj1cfsG1LrkK52Z/N/jRuuPXysqG2WyCRnkRO1qKFzWOa0+4vkdsn10fsGvV8K4CnF3vbNblpSOaZjv9o+suXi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EOB+Pr7vJwFa5sg8SVyzvEsdqLHiDI5mCNx+h9JoAiafQnq+n0jYboD4b6zqqKjrYhHW0kFSwHYbNGHgH8xX2axrGBjGhrQNBoGgFuv47ijDkx4MPLa8an5p5frMV7RP9ERwN5vW177is7jp1/GX9REXzb0hERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQFB/PHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KfPHHP5R+5k/sqcRBB/PHHP5R+5k/sp88cc/lH7mT+ypxEEH88cc/lH7mT+ynzxxz+UfuZP7KnEQQfzxxz+UfuZP7KnERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERARFWMi5H4/xG6stmVZtj9lrXxCdtNca+KCR0ZJAcGucDolrhv7Cgs6L5088FVSRVVLNHNBKwSRyxuDmvaRsEEeoI77X0QEVUuvJ/HFiyN+P3rPMct92Y5jX0FVcYopmlwBaCxztgkOBHbvsK1oCIiAigbfm2HXbK6vF7XlNnrb3RhxqbbT1kclRAGuDXdcYPU3RIB2OxIU8gIiICIiAiIgIiICIiAiIgIiICIiAiKBfm2HRZszDpMps7MheNttDqyMVTh0dfaLfV9UF3p6d0E8iIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIvlU1VNRUctXWVEVPTxNL5JpnhjGNHqST2A+1B9UWWV/iS4KttwNFU8m2N0od0k073Ts3/lxtLf59q64vmuIZtbnV+I5La71Tt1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1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xPnJ+RfefsT4XL7Hm1908igfnJ+RfefsT5yfkX3n7E+Fy+x5tfdPIoH5yfkX3n7E+cn5F95+xPhcvsebX3TyKB+cn5F95+xfWHIad7tTQvjHxB6gsTw2SPQ82vumUX5jkjmjEkTw5p9CF+lobBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBVW8VzqmtdE1371GdAD3n4q1KiElzi4+pO128HSJtNp9GjPOoiH8REXouYREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQSVnrnU1a2Jzv3qQ6IPuPxVqVEBLXBw9Qdq9rzuMpEWi0erpwTuJgREXE3iIiAolSyiVdE2ERFaRERAREQEREBERAUsolSyi6qiIihQiIgKhq+Khrv4H+b8HPn9BERd7nEREBE9BsqO+cFh9p9m+W7d529eX7Szq3+be1UVm3aGJmI7pFE9RsIpZEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBXxUNXxcHHfy/i6MHqIiLgdAiIgKJUsolXRNhERWkREQEREBERAREQFLKJUsouqoiIoUIiICoavioa7+B/m/Bz5/QREXe5xROTZHbMTxarv93lMdLTM6iG93PJ7Na0e8k6AUsuc/FFe52/IOOxvLYXCSslb/GI0xn9H0/6V3+GcH8XxNMM9p7/AGjq0cTm8nHN2WZ5ytlWd18oqqySjthJ8u3U7y2MN93Xr65+0/zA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OfVzeVb2QKKe+bf5b93+1Pm3+W/d/tWfisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7U+bf5b93+1PisXueVb2QKKe+bf5b93+1Pm3+W/d/tT4rF7nlW9kCinvm3+W/d/tT5t/lv3f7U+Kxe55VvZAop75t/lv3f7V9Ycep2O3NM+QfADpCxPFY49TyreyOs9C6prWyub+9RnZJ95+CtS/McccMYjiYGtHoAv0vPzZZyW26aU5Y0IiLSsREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERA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aMvMjmMLnue4/wAJz3EucfQdye3ZT6IgIiICIiAiIgIiICIiAqbl3FWAZ5fKO8ZbjsVzrKNnlwvkmla0N2XdJa1wa4bJ+sCrkiD8Qww09NHT08TIoY2hjI42hrWNA0AAPQAe5ftEQEREBERAREQEREBZdlHh44my7Ipb5dMZ8uumf5k76OokgbMfeXNaQ3Z95ABPqStRRBDYvieO4XjkVhxe1QW23xkuEMWztx9XOc4lzj9pJPYfBTKIgIiICIiAvhXUVNcrZU26tiEtNUxOhmjJI62OBDhsd+4JX3RBUsK4wwTjwVJw7HYLa+pAE0okfLI8DuG9cjnO19m9K2oiAiIgIiICIiAiIgIiICIiAs6y7gzjPNb1JeLxj/RcJTuWppJnwOkPxcGnpJ+0jf2rRUW/h+JzcPbnw3ms/SdIyYqZI1eNwruHYLi2BWR1qxW1R0MD3eZKepz3yu1rbnuJJ/p0PdpWJEWvJlvltN8k7mfWe7NaxWOWsagREUKEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAXxbVUr6x9IyphdUMHU+EPBe0fEj1HqF9lgWKf4QzO/+b8H/VSoN9RFk2a892HFs2kw+y47fctvcDQ+ppbLB5wp/wDFcR36taOgDrfcg9kGsoqDxty5jPJkVbBbIq223agd01lpuMYiqIfd1dOztu+2/UH1A2N1S++JDH6PK6+wYviWT5dNbnmOtns9J5kMRBIcOr1OiD30B8CUG0oqXx7yji/JeJz3zHpKhvsrjHV0dSwMnp363pzdkdx6EEg6PvBAzan8WGH3VlM3G8Syq7VEmzPBFSt3Ss6tdTy1zh39e3u9SEG+oshyjxE4bi2d3bDZ7RkNde6B8UbKShpWyuq3SMDwItP2dAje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QA0DQA9Av6iAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgoQ4W4z+fUuYSYvDNd5ag1bpZppZGeaT1F/lucWb2d+nY+mlfURbs3EZc2vNtNtdI3O9QimOlN8sa2IiLSsREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAUSpZRKuibCIitIiIgIiICIiAiIgKWUSpZRdVRERQoREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBERAREQEREBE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QEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERARFQeS7zcnRW7CMdmMV5v8joRO31pado3LL9hA7D+fXcIIu63K6cn5JU4vjddNQ4xRPMV1u8B0+qf76eF3w/jO/92urQLFYLPjVmjtVjt8NFSx+jIx9Y/Fx9XH7T3X8x+w23GcbpLHaYBFSUzAxo97j73OPvJOyT8SpNAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBZ9leBVEd0dmOBSMteSR/Skib9GC4t9THK302fc74+vuI0FEFcwvMKLMbAayKF9JW07zBXUEvaSlmHqxw+HwPv/AD7AsazHOqZ+D5fTcnWuNwpHOZSX6njHaWAkNbNr+MwkfnGvdtaZHJHNCyWJ7XxvaHNc07DgfQhB+kREBVzNMwosOsArJYX1dbUPEFDQRd5KqY+jGj4fE+78+gbDJJHDC+WV7WRsaXOc46DQPUlZngtM/OMvqeTrpG40jXPpLDTyDtFACWum1/GeQfzDfu0g9uKYFUSXRuY57Iy6ZJIOqOJ30oLc31EcLfTY97vj6e8nQURAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREEbfbBZ8ls0lqvlvhraWT1ZIPqn4tPq0/aO6z+1XK6cYZJTYvkldNXYxWvEVqu852+lf7qeZ3w/iu/wDdvp1JRmQWG25NjdXY7tAJaSpYWOHvafc5p9xB0QfiEEmioPGl5uTYrjhGRTGW82CRsJnd61VO4bil+0kdj/NvuVfkBERAREQFEqWUSromwiIrSIiICIiAiIgIiICllEqWUXVUREUKEREBZvhzfnFzNl2WS/Tit722KiJ/geX9Kb+l5H9JWkLOuEB53EVPdHf3S41lVVyH4uMzm7/9EINFREQEREBERAREQEREBERAREQEREBERARFTeV8nqcN4ZyDI6J7WVdNTdMD3DfTI9wjade/ReD/ADLbgw2zZK4qd7TER+PRN7xSs2ntDwZfzZxrhF1far5kTPlCPXXSUsT53s+xxaCGn7CQfsUrhvJeEZ+yX5qX6GulhAdLAWOilYPiWPAJHu2AR9qoHAfGONW7ie2ZJdLPTXC93iL22esrYhM8NeSWtaXb0OkgnXqSSfdr13/gyjfzBj+eYRVUeNTUUwfXwU8GmVTQR2DWkBpc3ra747B9dr2cvDeG1vfh+a0Wrv5p1yzMfSI3ET6TuXFTJxMxGTUan09dfdsCLJs35D5CbyP8xeNsOhrq2KAVFTc7qHx0sbTrs07b1a6m9w499jR0V5sI5UzB3LH4NOTscobXep6c1VFU255dBUsAJIAJd7mPO9/wSCAuOPCs84vNjXbm1uObl99ezd8Xj5+Tr31vXTfttsSLCsm5szG3c73vjXG8Pp71WRQxfJwa8sJkdFHK50zi4NDGhz/TXo0bHqv1iHLvIFLzHScecq4rb7XVXKNz6Gpt7iWO0HEA/TeHA9JGwQQdbHfts/2JxPl+Z0/h5tbjc11vcR3T8bi5uXr3126b+7c0WR8k8t3my5tScfcd2CK/5bUM82SKYkQ0rNbBeepvcjv3cABrZ7gKGx/mDkKxcnWrCuXcSoba+8O8ugr7a/cbn70AR1vB2SAdEEbGxo7U08H4m+KMsa6xuI3HNMR6xHfTNuMx1vyz763rpv223VFkGccrZOOSPwdcWWClveQQxedXz1ri2no2kAgEhzdnThvv22B3JIHyxPlLNaDlGl4+5Xx6gttwuMZkttfbHOdBUEA7adudo9j7x31sdwViPCeInF5vTtza3HNy++u+vX7dT4vHzcv11vXTfttaLXyZBc+fb3xg20SRzWuibWurjMC2QFsJ6QzWx/dx33/B+1Xxc/4p/hDM5/zHF/2KJdALHifD48FscY41ulZn7zG5Z4bJa8W5vSZj8pERF5rpEREBERAREQEREBERAREQEREBERB47tbaW82KstNazrp6uF8Eg/xXAg/z91T+IbjVVPGzLTcH9VdZKmW0zn7Ynab/AOgWj+ZXxZ1gY9l5d5GtbO0bKykqwP8AGmhLnH/Qg0VERBQ+XrjVU3Gz7Tb39Nde6mK005+2V2nf+gHD+dXC022ls1io7TRM6KekhZBGP8VoAH8/ZUbPB7Vy7xza39431lXVkf40MIc0/wClaKgIiICIiAiIgIiICIiAiIgIiICIiAvlUVFPSUktVVzxQQRNL5JZXBrWNHckk9gB8V9VgHiOrq+95BhPFtFUvgp8grwa50f1vLa9jW/zDqe7XxY1dvh/B/F564d6jrMz7REbmfyhp4jN5OOb62s9T4kuHqa6exOyh8gBIdPFRzPiafzhnf8AOAQtIsl9s+SWOC8WK4wV9DONxzwO6mn4j7CPeD3HvULQcaYBbsaZYafELOaBrOgxy0rJC/trbnOBLnf4xO1VOMeJpuLcuyWsor6w43cHebT21zXbptHYJe4+5pc37QGknsunNTw/JitOCbVtHbm1PN+URqfX1hqpPEVtEZIiYn29Pz7tVRc/HmPlLO79cfwNYZbbhYqCTyTcro4sFQ8Df0AZGAb+Hc6IJ6d6Vx4q5YqM1uVzxXKbP8h5daiTVUA30PYCB5jN77bcO2z2c0gkHtOfwficOOcltdNTMRMTau/eO8f62zTjMd7RWPXtOuk/aWoIudLNzlyjmVxvVgwrBbbXXW31kjH1MshjpoYAS1pf1PG5HOB7AjsD2PfVl415by7Kbjk2HZNjNLbszs1M6eOlicWxTnQAB249P0nR9+ogh+wRpXm8D4nDW1r6+XUzHNG4ifWY9uqacdivMRG+v0nX2a1Dd7VU3We109zo5q6nHVNSxzNdLEO3dzAdj1HqPeFTcq5RpcW5XxvB5bFcKuW+EBtXCP3uHbi0dtfS1rbvTpGiudsRvnMcPiXzCvtOF2mpyaanaLjbpKlrYoGfvei1/mgH0Z/CPqfRb1mXJF1xvm3DMLp7fRS0186vPml6vMi0dfQ0df0grry+D/DZ606ZN0m2otEa+Xe+m+kd4/4mqnGebSbda6nXb66/7+zTUWI5xzVk+Nc4v4+seKQ3ueejY+hjjcWyPneNjrcXdIjADiTr0HqBsjx2TmDkqx8t2jDuV8RttsivcnlUNVb3kgPJAaCet4cOotaR9EjqB9PXjr4JxNscZI11rzRG43Md9xHfo3TxuKLcvXvrt03929IszuvJN0oPE/ZOMo6Cjdb7hbnVklS7q81rg2Y6HfWv3oe73lOW+Sbpx7VYtFbaCjqhd7iKOY1HV9Bu2929JHf6XvWinhue2THiiOt45o6+nX9pbJ4mkVtae1Z1P+vxaYizXlLlKfCqq2Y3jdo+W8tu7umht5JDGt3rzJCNfR2D7x6EkgAlU+XlflXAbzbJuXsVs0FguEwpzcLO9zjSyOBIDwXu2Bo/DsCQTrS2YPCeIzY4vXXXeomYiba9o9f9aRfi8dLTWd9O866R95b0iIvMdQiIgIiICIiAiIgIiICIiAiIgIiIM3zFvzd5mxHLIvoRXB7rFWkduvzPpQ/0PB/oC0hZ1zePJ4iqLo3+6W6spauM/Bwma3f/AKRWioCIiAiIgKJUsolXRNhERWkREQEREBERAREQFLKJUsouqoiIoUIiICzrhA+TxFT2t390t1ZVUkg+DhM52v8A0gtFWb4c75u8zZdicv0Irg9t9ogf4fmfRm/oeB/QUGkIiICIiAiIgIiICIiAiIgIiICIiAiIgKm8r4xU5lwzkGOULGvq6mm6oGOOg6RjhI1u/dssA/nVyRbcGa2HJXLTvWYmPw6pvSL1ms9pYlwJyhjNfxRbcau95pbde7PF7FPSV0oheWsJDXN6iNjp0D7wQd+7cjeuaoJuZMfwHBIqDIJauQ/KVTHKXx0kY0SWuZsFwaHkj/JHqe05l3CnGub3WS6X3HGG4Sa66umlfA9/2u6SA4/aQSpXCuNsL4+p5o8UskVG+cATTue6WWQD3F7iTr7B2+xezm4nw61r8RFbTa2/lnXLEz67idzEd4jUOKmPiYiMczGo9fXUfRkd4yHL+QfEhfOPaXPZcLtlniaYmUrAKitOmFxDiQf4Wxo/V19E9yqfa4pqLxxYpaZc9qMxdRwSxmsna3qgJhnJhLmk9ZGwSfd1a9y3vNOHOPc+urbpkdiEte1oYaqCZ8L3tHoHdJAd8NkEgdgV9LNw/wAcY/e7VeLPjMNJXWqN0dJPHNKC0ODg4uHVp7iHu+k4E+nfsNdmLxjhMeGa1iY3Sa6itf4pjXNzfxTuf9ejTbg8tr7mY/i3vc9t9tdmbYqxrv3Q7Ny5oJbZIy0n3Hy6Mf8AUSv7y1/fb8WH/Hf/ANtbBSYRjFDyHXZzS2zy7/XwCmqazzpD5kYDAG9Bd0DtEzuAD2+07XfCMYvuXWrJ7rbPaLraiTRVHnSM8rZ39Vrg13/SBXJXxXFGemXU6jHyenfk5fftv/s3Twt/Lmu4623+G9sQt1yocI8d+SVGVTx0NPfLc1tBXVJ6I3dofo9R7AfvT27PvaB71qdz5bwqg5Hs+GQ1T7ndrk4sYLcGTtp9kf3Uh30d9z23oNJOhrctmfH+JcgWqKgyu0R10cLi6GTqdHJET69L2kEb0Nj0OhsdlGYTxBx/x/XPr8bsbYq57Sw1c8rppA0+oaXE9O/frW/epzcXwXEY65M0W8ytYrqNanUaid94+saZphzY7TWmuWZ3v169405+ixuIeLTNLNkGeX3DJ6+U1dDU2+s9kFYxzuoML/R2gew+LXD1CtNJh+Bx89Y1aqzlzLslyKil9spIKip9ujjLD1OY94B8vqEfcbHYDeuy2XN+NcM5DpoIsqs7at9PvyZ2PdFLHv1Ac0g67eh2F8MI4pwXj2SWfF7Iynqpm9ElVLI6WVzf4oc4nQ7DsNA6XZfxzHfFzc1ovy8uoiut61vm7613jX020V4G1b61Exve+u+++3b8WZYp/hDM5/zHF/2KJdAKv0mEYxQ8h12c0ts8u/18Apqms86Q+ZGAwBvQXdA7RM7gA9vtO7AvF8Q4qnE2xzSJ+Wla9feI1P4O3h8U44tE+szP5yIiLgdAiIgIiICIiAiIgIiICIiAiIgIiICzrAz7Vy7yNdGd431lJSA/40MJa4f6VebtcqWzWKsu1a/op6SF88h/xWgk/wA/ZU/iG3VVNxsy7XBnTXXuplu04+2V22/+gGn+dBfEREGdZ4fZeXeObo/tGysq6Qn/ABpoQ1o/0LRVQ+XrdVVPGz7tb2dVdZKmK7U4+2J23f8AoFx/mVwtNypbzYqO7UT+unq4WTxn/FcAR/P3QexERAREQEREBERAREQEREBERAREQFz/AOI+hr7Jf8J5SoqZ89Pj9eBXNj+t5Zexzf5j0vaT8XtXQC+dRT09XSS0tXBHPBK0skilaHNe09iCD2IPwXb4fxnwmeubW4jcTHvExqY/KWniMPnY5pvSr2/k7j6540y/U2YWcURZ5jny1TI3R9t6c1xBa77CNqjYtyLduYKDPrdZLXFDY6emlobbcSXNfUyvY5oOj2A/hfEBzdr21fhs4eq7l7YcYfDs9ToYKyZkbj/k9XYfYNLSrNZbVj1kp7PZKCChoadvTFBA3pa0f+8n1JPcnuV15MvAYaTPDxa151rm1EV679Jnc+npDTWnEXmPMmIj6ev59mG+GbLcct/EkuLXO4UlqvFsrJ/a6WskEEh27fVp2t67tPw6e+uy8eG1tLmfjlvuT405tTZ7fbRTVFfD3imk6WMADvQ9wda7ERkjstIy7g7jXNr8+9Xuwn5Qk15tRTTvhMuu30g06J0Nb1v7VaMVxDHMJsDbLjFrit9GHF5YwlznuPYuc5xJcew7k+5defxPhZnNnxRbzMsTExOtRvUz13ufp0hpx8Nl+THfXLWe/rOu32+rGvDCxoqOQZA0dRvZBd7yAX6/6z/Sv7i3b90MzXX8hx/9ijWwYxhOMYabgcbtnsXyhOamq/fpJPMk7/S+m469T2GglLhGMUXIdbnNNbOi/wBdAKaorPOkPXGAwBvQXdA7Rs7gA9vtK15vFcV+I4jLETrJTljt3+Xv17dFU4W9ceOm4+Wd/wBf3Yjid7tGP+OLkH5dudJbGz0TPKfWTNia89MDtBziBvp76+APwXu5WId4ueLHNIIJeQR7/pFaTmHEXHueXeK6ZPj0dXWxtDPPjmkhc5o9GuLHDqH5+49ylrng2LXnK7TktytfnXS0DVDUefI3yf8AotcGu/6QK2f7U4bzKZtW35c0mOmt8vLEx17e/t9WPhcnLanTXNuPz3LH3sa790OjLmgltk20n3HyyP8AqJX98QX/AAy8Nn3/AC4f9fSrYPmTjB5DGc/Jn/w+IPZvbPOk/uetdPR1dHp79bTIcIxjKrzZrrfrZ7XWWWf2mgl86SPyZOpjurTXAO7xs7OBHb7StePxXFXiMOaYnVKcs9u/LaOnXt1Ztwt5x3puNzbf6xP+TFc8uNDj3jxw283qqiobe+zuh9qncGRtcRUtALj2HdzR/wBIKP8AEZllgumcYBYbXc6Wuq4Lo2pnFNKJBE0vja0OI7An6Xb10PtC3LNuO8Q5CtsNFldpZWNp3F0ErXujkiJ9el7SDo6Gx6HQ7dgoC38DcVW23UtJT4swimqW1jJnVM3mGVv1XOeHAuA9zT9H17d10cL4pwdJw5ssW58dZrqIjU99Tvf17Iy8LmnnpXWrTv136fsyLm20+V4ssWul5yK541aK6g9lZe6CUwvp5B5oLRJ/BBL2dR/ivO+21+s6wfAKSlt1qy7nLNLzHcKhjIKEV/yhtx+q8xgO7d9A69Xdl0RlOJ49mmPPsmTWyK4UT3B/lvJaWuHo5rgQWnue4PvKqeJ8F8Z4Zfo71Zsf6q+I7hnqp3zGI/FocdA/brf2quH8cx1w44ta1bUjWqxXU99Tuesd+vSWMnA2m9tRExad9d9PfpHdoNLB7NQw03mPk8qNrOt5252hrZ+1fVEXy8zvq9QREWAREQEREBERAREQEREBERAREQZ1zefO4iqLW3+6XGspaSMfFxma7X/olaKs3zF3zi5mxHE4vpxW97r7Wgd+jy/ow/0vJ/pC0hAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApZRKllF1VERFChERAVB5Ls1ybFbs3x2Ey3mwSOmEDfWqp3DUsX2kjuP59dyr8iCMx+/W3JsbpL5aZxLSVLA9p97T72uHuIOwR8QpNZbdbbdOMMkqcoxuhmrsYrXmW62iAbfSv8AfUQt+H8Zv/u106BYr/Z8ls0d1sdwhraWT0fGfqn4OHq0/Ye6CSREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBEWfZXntRJdHYdgUbLpkkn0ZJW/SgtzfQySu9Nj3N+Pr7gQ8WdVL84y+m4xtcjjSNcyrv1RGe0UAIc2Hf8Z5A/MNe7a0yOOOGFkUTGsjY0Na1o0GgegCr2F4fRYdYDRxTPq62oeZ66vl7yVUx9XuPw+A9359k2NAREQfmSOOaF8UrGvje0tc1w2HA+oKzPBal+D5fU8Y3SRwpHOfV2GokPaWAkudDv+Mwk/nG/dpacq5mmH0WY2AUcsz6Stp3iehr4u0lLMPR7T8PiPf8An0QFjRZ9ime1Ed0bh2exsteSRjpjld9GC4t9BJC702fe34+nvA0FAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBRmQX624zjdXfLtOIqSmYXuPvcfc1o95J0APiV/b7f7PjVmkut8uENFSx+r5D9Y/Bo9XH7B3Wf2q23Tk/JKbKMkoZqHGKJ4ltVonGn1T/dUTN+H8Vv/ALt9QSnGlmuTorjm+RQmK83+Rsxgd60tO0aii+wgdz/NvuFfkRAREQEREBRKllEq6JsIiK0iIiAiIgIiICIiApYHYBUSpKB3VTsP2aUXVV9ERFChERAREQFQbzxlTm8SZBhd1mxe9P7yPpWh1PUn11LCfon84+O+5V+RBm7cw5Fx0eVleBSXWJnrcMdk87rHx8h2nA/6F+/w1YbD/wB1Ib5a/j7bbZW6/P0grRUQZ3+HXiv8af0Gp/Vp+HXiv8af0Gp/VrREQZ3+HXiv8af0Gp/Vp+HXiv8AGn9Bqf1a0REGd/h14r/Gn9Bqf1afh14r/Gn9Bqf1a0REGd/h14r/ABp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/wAaf0Gp/VrREQZ3+HXiv8af0Gp/Vp+HXiv8af0Gp/VrREQZ3+HXiv8AGn9Bqf1afh14r/Gn9Bqf1a0REGd/h14r/Gn9Bqf1afh14r/Gn9Bqf1a0REGd/h14r/Gn9Bqf1afh14r/ABp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/wAaf0Gp/Vp+HXiv8af0Gp/VrREQZ3+HXiv8af0Gp/Vp+HXiv8af0Gp/VrREQZ3+HXiv8af0Gp/Vp+HXiv8AGn9Bqf1a0REGd/h14r/Gn9Bqf1afh14r/Gn9Bqf1a0REGd/h14r/ABp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/wAaf0Gp/VrREQZ3+HXiv8af0Gp/Vp+HXiv8af0Gp/VrREQZ3+HXiv8AGn9Bqf1afh14r/Gn9Bqf1a0REGd/h14r/Gn9Bqf1afh14r/Gn9Bqf1a0REGdfhy4zf8ARpb7PVSe6OGgqC4/0sC/juWRW/vWN4NlV2mP1SaP2eH+eR57f0LRkQZm+xcl5sejJrnDidod9a3WiTzKqUfxXz+jf+j6+8K647jFixOzttlgt0VHAO7unu6Q/wAZ7j3cftKl0QEREBERAREQRGRYxYsrtDrbf7dFWQerers6M/xmOHdp+0KlMsXJeEnoxm5w5ZaG/Vt13k8uqiH8Vk/o7/penuC0xEGct5ZbQ/vWSYNlVpmH1iKP2iH+aRh7/wBC/v4cuM2fRqr7PSye+OagqA4f0MK0VEGd/h14r/Gn9Bqf1afh14r/ABp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/wAaf0Gp/Vp+HXiv8af0Gp/VrREQZ3+HXiv8af0Gp/Vp+HXiv8af0Gp/VrREQZ3+HXiv8af0Gp/Vp+HXiv8AGn9Bqf1a0REGd/h14r/Gn9Bqf1afh14r/Gn9Bqf1a0REGd/h14r/ABp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/wAaf0Gp/VrREQZ3+HXiv8af0Gp/Vp+HXiv8af0Gp/VrREQZ3+HXiv8AGn9Bqf1afh14r/Gn9Bqf1a0REGd/h14r/Gn9Bqf1afh14r/Gn9Bqf1a0REGd/h14r/Gn9Bqf1afh14r/ABp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/wAaf0Gp/Vp+HXiv8af0Gp/VrREQZ3+HXiv8af0Gp/Vp+HXiv8af0Gp/VrREQZ3+HXiv8af0Gp/Vp+HXiv8AGn9Bqf1a0REGd/h14r/Gn9Bqf1afh14r/Gn9Bqf1a0REGd/h14r/ABp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/xp/Qan9WtERBnf4deK/xp/Qan9Wn4deK/wAaf0Gp/VrREQZ1+GrDZv8AuXDfLp8PYrbK7f5uoBfh2Yci5EPKxTApLVE/0uGRSeT0D4+Q3bif9C0hEFBs3GVOLxHkGa3WbKL0zvG+qaG09MfXUUI+iPzn4b7FX5EQEREBERAREQCdAlRKkp3dNO8/ZpRquibCIitIiIgIiICIiAiIgL2Ub/oujP5wvGv1G8xyB49yxMbhmJ0lEX8a4OaHD0K/q1LEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQERfxzg1pcfQIPNWP+i2MfnK8a/UjzJIXn3r8rbEahEiIiywIiICIiAiIgIiICIiD0U0/lu6HH6J/wBC9yiV6IKkx/Rf3b/1KLV9YVEvci/jXNc3bSCF/VChERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERARF/HOa1u3EAIP6vDUz+Y7oafoj/Sk9SZPos7N/wCtedbK1TMiIipIiIgIiICIiAiIgIiICIiAiIg/TJHxnbHEL1MrB6SN19oXjRYmIlmJ0kmzxO9Hj+fsvoCD6EFRKKeRnmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLIolE5DmSyKJROQ5ksiiUTkOZLEgepAXzdPE31eP5u6jUTkOZ7H1g9I27+0ryvkfIdvcSvyiqIiGJkREWWBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQERfCSuooZTHLVwRvHq18gBH8yD7ovjDVUtQ4tgqYZSO5DHh2v6F9kBERARRNXk1ioMtt2MVlyiiu9yjllo6RwPVM2MbeR212B95X8smVY5kdXc6WxXmjuE1rqTR10dPIHGnmHqx3wPr/AEH4FBLoiiY8msUuazYjHconXuCkbXSUQB62wud0h/prXV29UEsiIgIoWPLcdmzyfC4rpE++09G2vmomgl0cJd0hzjrQ767E70QdaKmI5I5YxJE9r2H0c07B/nQfpF+RLGZTEJGmRo2WA9wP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O9bC96IIXJcQxbMrY23ZXj1tvNKx3WyKup2yhjvi3Y+iftC/WOYnjGIWs23FrBbbNSOd1uhoadsLXu/jO6R3P2lTCIPBZ7HZMdtbbZj9noLTRNc57aWgp2QRBxOyQ1gA2T3JS3WOyWeetntFnoKCWunNTVvpadkTqmU+skhaB1vPvcdle9EEfa7DY7HQzUVks1vttNNK6aWCjp2Qskkd9Z7mtABcddye5XxpsXxmixU4xR47aaeyOa5htcNJGymLXElw8oDp0SSSNdySpZEFXxvjfj/D7jJcMWwux2irkBa6ooqKOKQtPq3qA2G9h2HZWhEQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERB//Z",
  "mime": "image/jpeg",
  "from": "c4.jpg"
 }
};
var W = 720, H = 405;
var FOLDER_NAME = 'KS3 DT Teacher Slide Decks';

/* ============================ the renderer ============================ */

function themeOf_(d) { return d.theme || {}; }

function bgImage_(slide, d, which) {
  var url = PAGES_IMG + 'deck/' + d.lesson + '/' + which + '-bg.png';
  var img = slide.insertImage(url);
  img.setLeft(0).setTop(0).setWidth(W).setHeight(H);
  img.sendToBack();
  return img;
}

/* ── **BOLD** IS RENDERED, NOT PROJECTED (19 Aug 2026, found by the proof read)
   j3-02's build slide carried three bullets written with markdown emphasis —
   "listed under the heading **The lines**" — and this renderer printed the
   asterisks LITERALLY, eight feet wide in front of a class. It is DFM 166's
   exact class ("a title card is plain text, not HTML": an entity rendered raw
   on his own screen), on a different surface and in a different notation.
   The author's intent was right: those three are the screen's own labels and
   they should stand out. So the markers are STRIPPED and the run between them
   is really made bold, which changes no sentence anybody judged and closes the
   class for every deck from here. Guarded in qa-deck-geometry, which now fails
   any slide string still carrying a marker after rendering. */
function markup_(str) {
  var s = String(str == null ? '' : str), out = '', runs = [], i = 0;
  while (i < s.length) {
    var a = s.indexOf('**', i);
    if (a === -1) { out += s.slice(i); break; }
    var b = s.indexOf('**', a + 2);
    if (b === -1) { out += s.slice(i); break; }
    out += s.slice(i, a);
    var start = out.length;
    out += s.slice(a + 2, b);
    runs.push([start, out.length]);
    i = b + 2;
  }
  return { text: out, bold: runs };
}

function text_(slide, str, x, y, w, h, o) {
  o = o || {};
  var m = markup_(str);
  var t = slide.insertTextBox(m.text, x, y, w, h);
  var st = t.getText().getTextStyle();
  st.setForegroundColor(o.color || '#FFFFFF');
  st.setFontSize(o.size || 16);
  st.setFontFamily(o.font || 'Inter');
  st.setBold(!!o.bold);
  for (var k = 0; k < m.bold.length; k++) {
    try {
      t.getText().getRange(m.bold[k][0], m.bold[k][1]).getTextStyle().setBold(true);
    } catch (e) { /* a range Slides will not take is not worth losing the slide over */ }
  }
  if (o.spacing) t.getText().getParagraphStyle().setLineSpacing(o.spacing);
  if (o.align) t.getText().getParagraphStyle().setParagraphAlignment(o.align);
  return t;
}

/* the kicker label every slide carries, so a teacher always knows where she is */
function kicker_(slide, d, label) {
  if (!label) return;
  var t = text_(slide, String(label).toUpperCase(), 44, 22, W - 88, 20,
    { size: 9, bold: true, color: themeOf_(d).accent, font: themeOf_(d).body });
  t.getText().getTextStyle().setBold(true);
}

/* THE ONE PLACE A LINE COUNT IS WORKED OUT (DFM 225e).
   Every block that advances down the slide asks this, and nothing anywhere
   advances by a fixed amount per item. The old closer added a flat 30pt a
   bullet, which was an ESTIMATED line count wearing layout clothes — so the
   moment a bullet wrapped, its second line landed under the next one and the
   word "you." was left orphaned on Slide 17.
   The calibration is bullets_'s own, kept: 78 characters filled a 610pt box at
   13pt, i.e. 0.60 x font size per character. Wrapping is worked out WORD by
   word rather than by dividing the length, because a long word straddling the
   end of a line is exactly the case a division misses. */
function lineCount_(str, boxW, size) {
  var perChar = 0.60 * (size || 13);
  var perLine = Math.max(8, Math.floor(boxW / perChar));
  /* MEASURE WHAT IS RENDERED, NOT WHAT IS WRITTEN. The emphasis markers are
     stripped before Slides ever sees them, so counting them would over-estimate
     every line they sit on — an arithmetic that describes a string nobody will
     read, which is the sin this whole function exists to end. */
  var words = markup_(str).text.split(/\s+/);
  var lines = 1, cur = 0;
  for (var i = 0; i < words.length; i++) {
    if (!words[i]) continue;
    var add = words[i].length + (cur ? 1 : 0);
    if (cur > 0 && cur + add > perLine) { lines++; cur = words[i].length; }
    else cur += add;
  }
  return lines;
}

/* NO LONE LAST WORD (read off the proofs, 15 Aug 2026).
   His find on Slide 17 was the word "you." sitting by itself on the last line.
   Fixing the line ADVANCE fixed the spacing but not the orphan, and the proofs
   showed four more of them — "who." on the Vault slide, "else." on the last-two-
   screens slide, "year." and "ranked." in the two-column list. No amount of
   arithmetic prevents this, because it depends on where the renderer breaks.
   So the last two words are tied together with a non-breaking space: whatever
   the box width, whatever the font does, they wrap as a pair and a single word
   can never be stranded. It costs nothing and it is true of every future deck.
   The AUTHORED sentence is untouched — this is a rendering nicety, so the
   language ledger's hash of the real text still matches. */
function tie_(s) {
  var t = String(s == null ? '' : s);
  var i = t.replace(/\s+$/, '').lastIndexOf(' ');
  if (i < 1) return t;
  return t.slice(0, i) + '\u00A0' + t.slice(i + 1);   /* the non-breaking space, written as an escape so the generated file stays plain ASCII */
}

function bullets_(slide, d, arr, top, size) {
  var th = themeOf_(d);
  var y = top;
  var fit = fitSize_(arr, W - 66 - 44, (H - 24) - top, size || 13, 1.462, 12);
  var sz = fit.size, LH = fit.lh;
  for (var i = 0; i < arr.length; i++) {
    /* a small accent dot instead of a bullet glyph: it reads as design rather
       than as a word-processor list */
    var dot = slide.insertShape(SlidesApp.ShapeType.ELLIPSE, 46, y + 6, 7, 7);
    dot.getFill().setSolidFill(th.accent);
    dot.getBorder().setTransparent();
    var lines = lineCount_(arr[i], W - 66 - 44, sz);
    var t = text_(slide, tie_(arr[i]), 66, y - 2, W - 66 - 44, Math.max(40, lines * LH + 10),
      { size: sz, color: th.text, font: th.body, spacing: 108 });
    y += Math.max(LH + 11, lines * LH + 12);
  }
  return y;
}

/* WHICH LESSON THIS IS, TAKEN FROM THE DECK'S OWN ID (read off the proofs,
   16 Aug 2026). The objectives slide used to say the words "LESSON 1" no matter
   whose deck it was, and on Lesson 1 that was true — which is exactly why it
   survived his style gate and every machine check: the one deck a human had
   looked at was the one the hardcoded answer happened to fit. A label that
   names a slide's own lesson is derived, never typed. */
function lessonKicker_(d) {
  var m = String(d.lesson || '').match(/(\d+)\s*$/);
  return m ? 'LESSON ' + parseInt(m[1], 10) : 'THIS LESSON';
}

/* WHERE THE CONTENT MAY START, given a heading that might wrap (read off the
   proofs, 16 Aug 2026). Lesson 4's "Stuck? Help that is free - and help that
   costs" wrapped to a second line and the word "costs" landed underneath the
   first bullet, because the heading was drawn in a fixed box and the bullets
   began at a fixed y. lineCount_ has existed since DFM 225(e); it was simply
   never asked about the heading. */
function headFloor_(heading, boxW, size, top, floor) {
  var lines = lineCount_(heading, boxW, size);
  return Math.max(floor, top + lines * (size * 1.25) + 18);
}

/* NOTHING RUNS OFF THE BOTTOM OF A SLIDE (read off the proofs, 16 Aug 2026).
   Lesson 5's Studio Sprint lost its last line - "only when all four tests are
   green" - over the bottom edge, and a bullet a class cannot read is worse than
   a bullet a class has to squint at. The type steps down half a point at a time
   until the block fits the room it actually has; a slide that already fits is
   rendered at exactly the size it was before, so approved decks are untouched. */
function fitSize_(arr, boxW, avail, base, lhFactor, gap) {
  for (var s = base; s >= base - 3.5; s -= 0.5) {
    if (s < 9) break;
    var lh = s * lhFactor, tot = 0;
    for (var i = 0; i < arr.length; i++) {
      tot += Math.max(gap + lh, lineCount_(arr[i], boxW, s) * lh + gap);
    }
    if (tot <= avail) return { size: s, lh: lh };
  }
  var sm = Math.max(9, base - 3.5);
  return { size: sm, lh: sm * lhFactor };
}

function shotUrl_(d, name) {
  return PAGES_IMG + 'deck/' + d.lesson + '/shot-' + name + '.png';
}
/* DFM 286: a screenshot that fails to arrive is RECORDED, never swallowed.
   The 17 Sep Lesson 3 decks went out with nineteen slides and no pictures
   because Pages had not been pushed yet and every insertImage miss vanished
   inside an empty catch. Every miss goes on this list; rebuildDeck_ prints it
   and throws, so a picture-less deck is a FAILED run in the Executions page. */
var MISSING_ = [];

/* place N framed screenshots in a row, sized to fit the space left under the
   text — never stretched, because a squashed screenshot of her own screen is
   worse than none */
function shots_(slide, d, names, top, maxH) {
  if (!names || !names.length) return;
  var gap = 12;
  var cellW = (W - 88 - gap * (names.length - 1)) / names.length;
  for (var i = 0; i < names.length; i++) {
    try {
      var img = slide.insertImage(shotUrl_(d, names[i]));
      var ratio = img.getWidth() / img.getHeight();
      var h = maxH, w = h * ratio;
      if (w > cellW) { w = cellW; h = w / ratio; }
      img.setWidth(w).setHeight(h);
      img.setLeft(44 + i * (cellW + gap) + (cellW - w) / 2).setTop(top);
    } catch (e) { MISSING_.push(d.lesson + ' ' + names[i]); }
  }
}

function slideTitle_(slide, d, s) {
  var th = themeOf_(d);
  bgImage_(slide, d, s.bg || 'title');
  if (s.kicker) {
    text_(slide, s.kicker, 44, 96, W - 88, 20,
      { size: 9.5, bold: true, color: th.accent2, font: th.body, align: SlidesApp.ParagraphAlignment.CENTER });
  }
  text_(slide, s.heading, 44, 130, W - 88, 70,
    { size: 40, bold: true, color: th.text, font: th.display, align: SlidesApp.ParagraphAlignment.CENTER });
  if (s.sub) {
    text_(slide, tie_(s.sub), 44, 248, W - 88, 40,
      { size: 13, color: th.dim, font: th.body, align: SlidesApp.ParagraphAlignment.CENTER });
  }
}

function slideObjectives_(slide, d, s) {
  var th = themeOf_(d);
  bgImage_(slide, d, s.bg || 'section');
  kicker_(slide, d, lessonKicker_(d));
  text_(slide, s.heading, 44, 52, W - 88, 34,
    { size: 27, bold: true, color: th.text, font: th.display });
  bullets_(slide, d, s.bullets || [], headFloor_(s.heading, W - 88, 27, 52, 108), 13.5);
}

function slideBullets_(slide, d, s, label) {
  var th = themeOf_(d);
  bgImage_(slide, d, s.bg || 'section');
  kicker_(slide, d, label);
  text_(slide, s.heading, 44, 52, W - 88, 32,
    { size: 25, bold: true, color: th.text, font: th.display });
  var hasShot = !!s.shot;
  var arr = s.bullets || [];
  var top = headFloor_(s.heading, W - 88, 25, 52, 104);
  if (hasShot) {
    /* text left, her real screen right — the two-column shape */
    var y = top;
    var fit = fitSize_(arr, 330, (H - 22) - top, s.size ? s.size - 2 : 11.5, 1.304, 12);
    for (var i = 0; i < arr.length; i++) {
      var dot = slide.insertShape(SlidesApp.ShapeType.ELLIPSE, 46, y + 6, 6, 6);
      dot.getFill().setSolidFill(th.accent);
      dot.getBorder().setTransparent();
      var bl = lineCount_(arr[i], 330, fit.size);
      text_(slide, tie_(arr[i]), 62, y - 2, 330, Math.max(40, bl * fit.lh + 10),
        { size: fit.size, color: th.text, font: th.body, spacing: 106 });
      y += Math.max(fit.lh + 11, bl * fit.lh + 12);
    }
    try {
      var img = slide.insertImage(shotUrl_(d, s.shot));
      var ratio = img.getWidth() / img.getHeight();
      var maxW = 250, maxH = H - (top + 16) - 34;
      var w = maxW, h = w / ratio;
      if (h > maxH) { h = maxH; w = h * ratio; }
      img.setWidth(w).setHeight(h).setLeft(W - 44 - w).setTop(top);
    } catch (e) { MISSING_.push(d.lesson + ' ' + s.shot); }
  } else {
    bullets_(slide, d, arr, top, s.size ? s.size - 2 : 13);
  }
}

function slideStep_(slide, d, s, label) {
  var th = themeOf_(d);
  bgImage_(slide, d, s.bg || 'section');
  kicker_(slide, d, label);
  text_(slide, s.heading, 44, 52, W - 88, 30,
    { size: 21, bold: true, color: th.text, font: th.display });
  text_(slide, tie_(s.text || ''), 44, 96, 300, H - 130,
    { size: 12.5, color: th.text, font: th.body, spacing: 112 });
  var c = CONSENT[s.img];
  if (c) {
    var blob = Utilities.newBlob(Utilities.base64Decode(c.b64), c.mime, s.img + '.png');
    var img = slide.insertImage(blob);
    var ratio = img.getWidth() / img.getHeight();
    var maxH = H - 100 - 28, maxW = 320;
    var h = maxH, w = h * ratio;
    if (w > maxW) { w = maxW; h = w / ratio; }
    img.setWidth(w).setHeight(h).setLeft(W - 44 - w).setTop(96);
  }
}

/* THE STOP SLIDE — the one a teacher puts up when the room must face front.
   Deliberately unmistakable from the back row: the beacon number, a heading
   that says STOP, and her pupils' own screens underneath. */
function slideStop_(slide, d, s, label) {
  var th = themeOf_(d);
  bgImage_(slide, d, s.bg || 'stop');
  kicker_(slide, d, label);
  if (s.beacon) {
    var ring = slide.insertShape(SlidesApp.ShapeType.ELLIPSE, 44, 46, 42, 42);
    ring.getFill().setSolidFill(th.accent);
    ring.getBorder().setTransparent();
    var n = text_(slide, String(s.beacon), 44, 54, 42, 26,
      { size: 20, bold: true, color: th.ground, font: th.display,
        align: SlidesApp.ParagraphAlignment.CENTER });
    n.getText().getTextStyle().setBold(true);
  }
  text_(slide, s.heading, s.beacon ? 100 : 44, 50, W - (s.beacon ? 100 : 44) - 44, 34,
    { size: 24, bold: true, color: th.text, font: th.display });
  var arr = s.bullets || [];
  var top = headFloor_(s.heading, W - (s.beacon ? 100 : 44) - 44, 24, 50, 104);
  var y = top;
  /* a stop slide that carries her screens keeps room for them; one that does
     not may use the whole page */
  var room = (H - (s.shots && s.shots.length ? 120 : 22)) - top;
  var fit = fitSize_(arr, W - 62 - 44, room, 12.5, 1.2, 11);
  for (var i = 0; i < arr.length; i++) {
    var dot = slide.insertShape(SlidesApp.ShapeType.ELLIPSE, 46, y + 6, 6, 6);
    dot.getFill().setSolidFill(th.accent);
    dot.getBorder().setTransparent();
    var sl = lineCount_(arr[i], W - 62 - 44, fit.size);
    text_(slide, tie_(arr[i]), 62, y - 2, W - 62 - 44, Math.max(36, sl * fit.lh + 10),
      { size: fit.size, color: th.text, font: th.body, spacing: 106 });
    y += Math.max(fit.lh + 11, sl * fit.lh + 11);
  }
  shots_(slide, d, s.shots, Math.max(y + 8, 214), H - Math.max(y + 8, 214) - 26);
}

function slideCloser_(slide, d, s, label) {
  var th = themeOf_(d);
  bgImage_(slide, d, s.bg || 'closer');
  kicker_(slide, d, label);
  text_(slide, s.heading, 44, 92, W - 88, 44,
    { size: 34, bold: true, color: th.text, font: th.display,
      align: SlidesApp.ParagraphAlignment.CENTER });
  /* THE CENTRED 500pt BOX. Each line is measured before anything is placed, so
     a wrapped bullet takes the room it actually needs and the block sits
     balanced between the heading and the sign-off line, whatever the words are
     (DFM 225e — layout arithmetic is never an estimate). */
  var arr = s.bullets || [];
  var BOX = W - 220, GAP = 12;
  var BAND_TOP = 150, BAND_BOTTOM = H - 74;   /* 74 = the sign-off line's room */
  /* AND THE BAND IS A CEILING, NOT A HOPE (read off the proofs, 16 Aug 2026).
     Lesson 3's closer ran four paragraphs, one of them wrapping to three lines,
     and the block simply grew past the band until "See you in a fortnight." was
     printed on top of "waiting for you." Measuring every line was only half the
     job (DFM 225e); the other half is doing something when the measurement does
     not fit. */
  var cf = fitSize_(arr, BOX, (BAND_BOTTOM - BAND_TOP), 13, 1.462, GAP);
  var SZ = cf.size, LH = cf.lh;
  var heights = [], total = 0;
  for (var m = 0; m < arr.length; m++) {
    var h = lineCount_(arr[m], BOX, SZ) * LH;
    heights.push(h);
    total += h + GAP;
  }
  if (arr.length) total -= GAP;
  var y = Math.max(BAND_TOP, BAND_TOP + ((BAND_BOTTOM - BAND_TOP) - total) / 2);
  for (var i = 0; i < arr.length; i++) {
    text_(slide, tie_(arr[i]), 110, y, BOX, heights[i] + 6,
      { size: SZ, color: th.text, font: th.body,
        align: SlidesApp.ParagraphAlignment.CENTER });
    y += heights[i] + GAP;
  }
  if (s.sub) {
    text_(slide, s.sub, 44, H - 62, W - 88, 26,
      { size: 13, bold: true, color: th.accent2, font: th.body,
        align: SlidesApp.ParagraphAlignment.CENTER });
  }
}

function renderSlide_(pres, d, s, label) {
  var slide = pres.appendSlide(SlidesApp.PredefinedLayout.BLANK);
  if (s.kind === 'title') slideTitle_(slide, d, s);
  else if (s.kind === 'objectives') slideObjectives_(slide, d, s);
  else if (s.kind === 'step') slideStep_(slide, d, s, label);
  else if (s.kind === 'stop') slideStop_(slide, d, s, label);
  else if (s.kind === 'closer') slideCloser_(slide, d, s, label);
  else slideBullets_(slide, d, s, label);
  /* THE SCRIPT: the teacher's own words, in presenter view, on every slide
     (DFM 220b — one source, two renderings; the brief prints the same text) */
  if (s.notes) {
    var np = slide.getNotesPage().getSpeakerNotesShape();
    if (np) np.getText().setText(s.notes);
  }
  return slide;
}

/* =================== rebuild a deck IN PLACE, keeping its id =============== */
function rebuildDeck_(lessonId) {
  var d = DECKS[lessonId];
  if (!d) throw new Error('no deck data for ' + lessonId);
  if (!d.driveFileId) {
    /* A REBUILD NEVER CREATES. If this deck has no id recorded yet, silently
       making a new file here would leave TWO decks in his Drive with the same
       name and no way to tell which one the brief links to. Creation is its own
       named function, run once, and it prints the id he reads back. */
    throw new Error(lessonId + ' has no driveFileId yet — run create' +
      lessonLabel_(lessonId) + 'Deck first, then record the id it logs.');
  }
  /* IN PLACE: the brief prints two links to this file id and the department
     already has it shared. A new file would break both (DFM 111/62). */
  var pres = SlidesApp.openById(d.driveFileId);
  MISSING_ = [];
  var old = pres.getSlides();
  for (var i = 0; i < old.length; i++) old[i].remove();
  var n = 0;
  for (var si = 0; si < d.sections.length; si++) {
    var sec = d.sections[si];
    for (var sl = 0; sl < sec.slides.length; sl++) {
      renderSlide_(pres, d, sec.slides[sl], sec.label);
      n++;
    }
  }
  pres.saveAndClose();
  var file = DriveApp.getFileById(pres.getId());
  try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); }
  catch (e) { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
  if (MISSING_.length) {
    Logger.log('================ DECK NOT READY: ' + MISSING_.length + ' PICTURE(S) MISSING ================');
    for (var mi = 0; mi < MISSING_.length; mi++) Logger.log('MISSING ' + MISSING_[mi]);
    Logger.log('Every name above must answer 200 at ' + PAGES_IMG + 'deck/<lesson>/shot-<name>.png');
    Logger.log('(push main so Pages serves it), then run this rebuild again. DFM 286.');
    throw new Error(lessonId + ': ' + MISSING_.length + ' screenshot(s) did not insert: ' + MISSING_.join(', '));
  }
  Logger.log('================ DECK REBUILT ================');
  Logger.log(d.deckName);
  Logger.log(n + ' slides written from contentVersion-packed data');
  Logger.log('Read-only link : https://docs.google.com/presentation/d/' + pres.getId() + '/edit');
  Logger.log('Make-a-copy    : https://docs.google.com/presentation/d/' + pres.getId() + '/copy');
  Logger.log('');
  Logger.log('NEXT, BEFORE ANYONE IS TOLD THIS DECK IS READY: run exportDeckProofs');
  Logger.log('from the dropdown. It renders every slide to a picture in Drive so the');
  Logger.log('BUILT PIXELS can be read, not the arithmetic that produced them.');
  return pres.getId();
}

/* THE NAME OF THE FUNCTION HE RUNS, DERIVED FROM THE DECK'S OWN ID.
   It used to be 'Lesson' + the number, which was right while J1 was the only
   year on the platform and wrong the moment J2 arrived: j1-01 and j2-01 both
   produced "Lesson1", so an error message would have told him to run a function
   that rebuilds a different year's deck. J1's five names are unchanged — they are
   in his own run log — and every other year is qualified by its year. */
function lessonLabel_(lessonId) {
  var parts = String(lessonId).split('-');
  var year = parts[0], num = String(Number(parts[1]));
  if (year === 'j1') return 'Lesson' + num;
  return year.toUpperCase() + 'Lesson' + num;
}

/* ============ create a deck ONCE, and print the id he reads back ==========
   Lessons 2-5 have no deck in his Drive yet. Creation is deliberately separate
   from rebuilding, and deliberately refuses to run twice, because the ORDER of
   this round depends on it: he creates each deck, reads its id back, the id is
   written into the deck data AND into the brief's two resource links, and only
   THEN is the content packed — so every link in every shipped brief is born
   live instead of pointing at nothing (L2 spec §7). */
function createDeck_(lessonId) {
  var d = DECKS[lessonId];
  if (!d) throw new Error('no deck data for ' + lessonId);
  if (d.driveFileId) {
    throw new Error(d.deckName + ' already exists (file id ' + d.driveFileId +
      '). Creating it again would leave two decks with the same name and the ' +
      'brief pointing at the wrong one. Run rebuild' + lessonLabel_(lessonId) +
      'Deck instead — it rebuilds in place and keeps every link working.');
  }
  var it = DriveApp.getFoldersByName(FOLDER_NAME);
  var folder = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
  var pres = SlidesApp.create(d.deckName);
  DriveApp.getFileById(pres.getId()).moveTo(folder);
  /* SlidesApp.create() opens with one default slide; it is removed so the deck
     starts on the title slide the data describes */
  var seeded = pres.getSlides();
  for (var i = 0; i < seeded.length; i++) seeded[i].remove();

  var n = 0;
  for (var si = 0; si < d.sections.length; si++) {
    var sec = d.sections[si];
    for (var sl = 0; sl < sec.slides.length; sl++) {
      renderSlide_(pres, d, sec.slides[sl], sec.label);
      n++;
    }
  }
  pres.saveAndClose();
  var file = DriveApp.getFileById(pres.getId());
  /* read-only to everyone who has the link, so any DT teacher opens it without
     asking for access (DFM 62) */
  try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); }
  catch (e) { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }

  Logger.log('================ DECK CREATED ================');
  Logger.log(d.deckName);
  Logger.log(n + ' slides written from contentVersion-packed data');
  Logger.log('Folder         : ' + FOLDER_NAME);
  Logger.log('');
  Logger.log('>>> THE FILE ID — READ THIS LINE BACK, IT IS THE ONE THING NEEDED <<<');
  Logger.log('>>> ' + pres.getId());
  Logger.log('');
  Logger.log('Read-only link : https://docs.google.com/presentation/d/' + pres.getId() + '/edit');
  Logger.log('Make-a-copy    : https://docs.google.com/presentation/d/' + pres.getId() + '/copy');
  Logger.log('');
  Logger.log('The brief\'s two links are filled in from that id, and the content is');
  Logger.log('packed AFTER it — so no teacher ever meets a resource row that leads');
  Logger.log('nowhere. From now on this deck is updated with rebuild' +
    lessonLabel_(lessonId) + 'Deck,');
  Logger.log('which keeps this id and therefore keeps every link working.');
  return pres.getId();
}

/* ═══════════ ONE BUTTON FOR A WHOLE ROUND (18 Aug 2026) ═══════════════════
   THIS IS THE FIRST PUBLIC FUNCTION IN THE FILE ON PURPOSE: a freshly loaded
   project selects it by default, so a whole round can be run without ever
   touching the function picker.

   WHY IT EXISTS. A round is now seven decks: rebuild each, then export each
   deck's proof set for the eyes-on-pixels read (DFM 225b). That was fourteen
   dropdown selections, each one a chance to run the wrong year's function in
   front of him — the exact risk the year-qualified names (template §7) were
   introduced to reduce. One entry point removes the choice entirely.

   IT IS RESUMABLE, because fourteen jobs do not fit in Apps Script's six
   minutes. It stops at four, records where it got to in a script property, and
   says so; pressing Run again picks up at the next job. Nothing is repeated and
   nothing is skipped — and because the position is stored rather than assumed,
   a browser crash or a closed tab costs one job, not the round.

   THE LIST IS DERIVED from the deck data, never typed (K23): a deck that exists
   is a deck this round covers, because existing is what puts it on the list. */
function runDeckRound() {
  var props = PropertiesService.getScriptProperties();
  var KEY = 'ks3dt.round.at';
  /* A DECK THAT DOES NOT EXIST YET IS A JOB, NOT A GAP (19 Aug 2026).
     This list used to be filtered to decks that already had a driveFileId, so
     a NEW deck was silently absent from the round and nothing said so — the
     DFM 204 fault inside the one entry point DFM 241 built to remove exactly
     this class of mistake. The round now covers every deck in the data: one
     with no file id is CREATED, one with a file id is REBUILT, and every one
     of them then has its proofs exported. createDeck_ still refuses to run
     twice, so a resumed round can never make a second copy. */
  var ids = Object.keys(DECKS).sort();
  var jobs = [], i;
  for (i = 0; i < ids.length; i++) {
    jobs.push({ kind: DECKS[ids[i]].driveFileId ? 'rebuild' : 'create', id: ids[i] });
  }
  for (i = 0; i < ids.length; i++) jobs.push({ kind: 'proof', id: ids[i] });

  /* A SAVED POSITION ONLY MEANS ANYTHING AGAINST THE LIST IT WAS SAVED FROM
     (19 Aug 2026, and it very nearly bit). The position is job 9; the job list
     it was taken against had 14 jobs and no creates in it. The moment the list
     grew to 18 with two creates at jobs 7 and 9, resuming at 9 would have
     stepped straight over BOTH of them and printed a clean round — a resumed
     round silently doing less than the round it claims to be. So the signature
     of the list rides with the position, and a position taken against a
     different list is discarded rather than trusted. This is the same law as
     the content-version gate: a key is only as good as the thing that filled
     it (DFM 236), and it removes the one step a human had to remember. */
  var SIG = 'ks3dt.round.sig';
  var sig = jobs.map(function (j) { return j.kind + ':' + j.id; }).join(',');
  var madeThisRound = [];
  var at = Number(props.getProperty(KEY) || 0);
  if (props.getProperty(SIG) !== sig) {
    if (at > 0) {
      Logger.log('The saved position was taken against a DIFFERENT round and has been');
      Logger.log('discarded. This round starts at job 1 — nothing is skipped.');
    }
    at = 0;
    props.setProperty(SIG, sig);
  }
  if (!(at >= 0) || at >= jobs.length) at = 0;
  var started = new Date().getTime();
  var BUDGET_MS = 4 * 60 * 1000;

  Logger.log('================ DECK ROUND ================');
  Logger.log(ids.length + ' deck(s): ' + ids.join(', '));
  var toMake = ids.filter(function (x) { return !DECKS[x].driveFileId; });
  if (toMake.length) {
    Logger.log('NEW THIS ROUND, created rather than rebuilt: ' + toMake.join(', '));
    Logger.log('Their file ids are printed below — they go into the deck data and the');
    Logger.log('briefs\' Resources rows before the content is packed again.');
  }
  Logger.log(jobs.length + ' jobs — every deck rebuilt, then every proof set exported');
  Logger.log('starting at job ' + (at + 1) + ' of ' + jobs.length);
  Logger.log('');

  while (at < jobs.length && (new Date().getTime() - started) < BUDGET_MS) {
    var job = jobs[at];
    Logger.log('---------- job ' + (at + 1) + ' of ' + jobs.length + ': ' +
      job.kind + ' ' + job.id + ' ----------');
    if (job.kind === 'rebuild') rebuildDeck_(job.id);
    else if (job.kind === 'create') createDeck_(job.id);
    else if (!DECKS[job.id].driveFileId) {
      /* A DECK CREATED THIS ROUND CANNOT HAVE ITS PROOFS EXPORTED IN THE SAME
         ROUND, and that is the design rather than a fault: the file id has to
         travel back through the CONTENT — into the deck data and the brief's
         two Resources rows — before this file knows it (template §7's two
         pushes). Before this branch the proof job threw a bare "has no
         driveFileId", which is true and tells nobody what to do about it.
         It now says the actual next step, and the round reports itself
         INCOMPLETE at the end instead of printing COMPLETE over a gap. */
      madeThisRound.push(job.id);
      Logger.log('NOT YET — ' + job.id + ' was created in this round, so its id is not in this');
      Logger.log('file. Put the id into content-src/<year>/decks/' + job.id + '.deck.json and');
      Logger.log('into that lesson\'s two Resources rows, pack, push, re-paste this file, and');
      Logger.log('run the round again. Its proofs come out on that pass.');
    }
    else exportDeckProofs_(job.id);
    at++;
    props.setProperty(KEY, String(at));
  }

  Logger.log('');
  if (at >= jobs.length) {
    props.deleteProperty(KEY);
    props.deleteProperty(SIG);
    if (madeThisRound.length) {
      Logger.log('============ ROUND DONE, BUT NOT FINISHED ============');
      Logger.log('New deck(s) this round: ' + madeThisRound.join(', ') + '. Their proofs are still owed —');
      Logger.log('put their file ids into the content, pack, push, re-paste, and run once more.');
      return at + '/' + jobs.length + ' (proofs owed: ' + madeThisRound.join(',') + ')';
    }
    Logger.log('================ ROUND COMPLETE ================');
    Logger.log('Every deck created or rebuilt in place, and every proof set exported.');
    Logger.log('The proofs are now read, slide by slide, before any deck is called ready.');
  } else {
    Logger.log('================ PAUSED, NOT FINISHED ================');
    Logger.log(at + ' of ' + jobs.length + ' jobs done. It stopped short of the six-minute');
    Logger.log('limit on purpose. PRESS RUN AGAIN — it starts at job ' + (at + 1) + '.');
  }
  return at + '/' + jobs.length;
}

/* Start the round again from job 1 — only needed if a round is abandoned
   half-way and the next one should not resume into it. */
function resetDeckRound() {
  PropertiesService.getScriptProperties().deleteProperty('ks3dt.round.sig');
  PropertiesService.getScriptProperties().deleteProperty('ks3dt.round.at');
  Logger.log('The round position is cleared. runDeckRound starts at job 1.');
}

function createLesson1Deck() { return createDeck_('j1-01'); }
function createLesson2Deck() { return createDeck_('j1-02'); }
function createLesson3Deck() { return createDeck_('j1-03'); }
function createLesson4Deck() { return createDeck_('j1-04'); }
function createLesson5Deck() { return createDeck_('j1-05'); }
function createLesson6Deck() { return createDeck_('j1-06'); }
function createLesson7Deck() { return createDeck_('j1-07'); }
function createLesson8Deck() { return createDeck_('j1-08'); }
function createLesson9Deck() { return createDeck_('j1-09'); }
function createJ2Lesson1Deck() { return createDeck_('j2-01'); }
function createJ2Lesson2Deck() { return createDeck_('j2-02'); }
function createJ2Lesson3Deck() { return createDeck_('j2-03'); }
function createJ2Lesson4Deck() { return createDeck_('j2-04'); }
function createJ2Lesson5Deck() { return createDeck_('j2-05'); }
function createJ2Lesson6Deck() { return createDeck_('j2-06'); }
function createJ2Lesson7Deck() { return createDeck_('j2-07'); }
function createJ2Lesson8Deck() { return createDeck_('j2-08'); }
function createJ2Lesson9Deck() { return createDeck_('j2-09'); }
function createJ3Lesson1Deck() { return createDeck_('j3-01'); }
function createJ3Lesson2Deck() { return createDeck_('j3-02'); }
function createJ3Lesson3Deck() { return createDeck_('j3-03'); }
function createJ3Lesson4Deck() { return createDeck_('j3-04'); }
function createJ3Lesson5Deck() { return createDeck_('j3-05'); }
function createJ3Lesson6Deck() { return createDeck_('j3-06'); }
function createJ3Lesson7Deck() { return createDeck_('j3-07'); }
function createJ3Lesson8Deck() { return createDeck_('j3-08'); }
function createJ3Lesson9Deck() { return createDeck_('j3-09'); }
function createJ3Lesson10Deck() { return createDeck_('j3-10'); }

function rebuildLesson1Deck() { return rebuildDeck_('j1-01'); }
function rebuildLesson2Deck() { return rebuildDeck_('j1-02'); }
function rebuildLesson3Deck() { return rebuildDeck_('j1-03'); }
function rebuildLesson4Deck() { return rebuildDeck_('j1-04'); }
function rebuildLesson5Deck() { return rebuildDeck_('j1-05'); }
function rebuildLesson6Deck() { return rebuildDeck_('j1-06'); }
function rebuildLesson7Deck() { return rebuildDeck_('j1-07'); }
function rebuildLesson8Deck() { return rebuildDeck_('j1-08'); }
function rebuildLesson9Deck() { return rebuildDeck_('j1-09'); }
function rebuildJ2Lesson1Deck() { return rebuildDeck_('j2-01'); }
function rebuildJ2Lesson2Deck() { return rebuildDeck_('j2-02'); }
function rebuildJ2Lesson3Deck() { return rebuildDeck_('j2-03'); }
function rebuildJ2Lesson4Deck() { return rebuildDeck_('j2-04'); }
function rebuildJ2Lesson5Deck() { return rebuildDeck_('j2-05'); }
function rebuildJ2Lesson6Deck() { return rebuildDeck_('j2-06'); }
function rebuildJ2Lesson7Deck() { return rebuildDeck_('j2-07'); }
function rebuildJ2Lesson8Deck() { return rebuildDeck_('j2-08'); }
function rebuildJ2Lesson9Deck() { return rebuildDeck_('j2-09'); }
function rebuildJ3Lesson1Deck() { return rebuildDeck_('j3-01'); }
function rebuildJ3Lesson2Deck() { return rebuildDeck_('j3-02'); }
function rebuildJ3Lesson3Deck() { return rebuildDeck_('j3-03'); }
function rebuildJ3Lesson4Deck() { return rebuildDeck_('j3-04'); }
function rebuildJ3Lesson5Deck() { return rebuildDeck_('j3-05'); }
function rebuildJ3Lesson6Deck() { return rebuildDeck_('j3-06'); }
function rebuildJ3Lesson7Deck() { return rebuildDeck_('j3-07'); }
function rebuildJ3Lesson8Deck() { return rebuildDeck_('j3-08'); }
function rebuildJ3Lesson9Deck() { return rebuildDeck_('j3-09'); }
function rebuildJ3Lesson10Deck() { return rebuildDeck_('j3-10'); }

/* ===================== the proofs (DFM 225b, standing) ====================
   A deck is never handed over on the strength of the code that built it. Slide
   17 shipped with the word "you." stranded on its own line, and nothing in the
   build could have said so: the arithmetic believed itself. So every slide is
   rendered to a picture and READ, eyes on pixels, before the deck is declared
   ready — DFM 194c, extended from the platform to decks.

   Rendering uses the Slides API's own thumbnail, taken through the advanced
   service when the project has it switched on and through a plain authorised
   request when it does not, so the proofs never depend on a setting somebody
   forgot to tick. */
var PROOFS_ROOT = 'KS3 DT Deck Proofs';

function subFolder_(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function thumbUrl_(presId, pageId) {
  /* the advanced service, if this project has Slides switched on */
  try {
    if (typeof Slides !== 'undefined' && Slides.Presentations && Slides.Presentations.Pages) {
      var r = Slides.Presentations.Pages.getThumbnail(presId, pageId,
        { 'thumbnailProperties.thumbnailSize': 'LARGE' });
      if (r && r.contentUrl) return r.contentUrl;
    }
  } catch (e) { /* fall through to the request below */ }
  var url = 'https://slides.googleapis.com/v1/presentations/' + presId +
    '/pages/' + pageId + '/thumbnail?thumbnailProperties.thumbnailSize=LARGE';
  var res = UrlFetchApp.fetch(url, {
    muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }
  });
  if (res.getResponseCode() !== 200) {
    throw new Error('could not render slide ' + pageId + ' — ' +
      res.getResponseCode() + ' ' + res.getContentText().slice(0, 200));
  }
  return JSON.parse(res.getContentText()).contentUrl;
}

function exportDeckProofs_(lessonId) {
  var d = DECKS[lessonId];
  if (!d) throw new Error('no deck data for ' + lessonId);
  if (!d.driveFileId) throw new Error(lessonId + ' has no driveFileId — build the deck first');
  var pres = SlidesApp.openById(d.driveFileId);
  var slides = pres.getSlides();
  if (!slides.length) throw new Error('the deck has no slides — run its rebuild function first');

  var root = subFolder_(DriveApp.getRootFolder(), PROOFS_ROOT);
  var folder = subFolder_(root, d.deckName);
  /* a proof set is a photograph of ONE build: last round's pictures are cleared
     so nobody can read a stale slide and think it is the current one */
  var old = folder.getFiles(), cleared = 0;
  while (old.hasNext()) { old.next().setTrashed(true); cleared++; }

  Logger.log('================ DECK PROOFS ================');
  Logger.log(d.deckName);
  Logger.log(slides.length + ' slides · folder "' + PROOFS_ROOT + '/' + d.deckName + '"' +
    (cleared ? ' (' + cleared + ' old proof(s) cleared)' : ''));
  var urls = [];
  for (var i = 0; i < slides.length; i++) {
    var num = (i + 1 < 10 ? '0' : '') + (i + 1);
    var name = 'proof-' + num + '.png';
    var blob = UrlFetchApp.fetch(thumbUrl_(pres.getId(), slides[i].getObjectId()))
      .getBlob().setName(name);
    var file = folder.createFile(blob);
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
    catch (e) { /* a domain that forbids link sharing still keeps the file */ }
    var link = 'https://drive.google.com/uc?export=view&id=' + file.getId();
    urls.push(link);
    Logger.log('  slide ' + num + '  ' + link);
  }
  Logger.log('');
  Logger.log('Folder: ' + folder.getUrl());
  Logger.log('THESE ARE READ BEFORE THE DECK IS DECLARED READY. Every slide, every');
  Logger.log('line — an orphaned word or a wrong screenshot only ever shows here.');
  return urls;
}

function exportDeckProofs() { return exportDeckProofs_('j1-01'); }
function exportLesson1Proofs() { return exportDeckProofs_('j1-01'); }
function exportLesson2Proofs() { return exportDeckProofs_('j1-02'); }
function exportLesson3Proofs() { return exportDeckProofs_('j1-03'); }
function exportLesson4Proofs() { return exportDeckProofs_('j1-04'); }
function exportLesson5Proofs() { return exportDeckProofs_('j1-05'); }
function exportLesson6Proofs() { return exportDeckProofs_('j1-06'); }
function exportLesson7Proofs() { return exportDeckProofs_('j1-07'); }
function exportLesson8Proofs() { return exportDeckProofs_('j1-08'); }
function exportLesson9Proofs() { return exportDeckProofs_('j1-09'); }
function exportJ2Lesson1Proofs() { return exportDeckProofs_('j2-01'); }
function exportJ2Lesson2Proofs() { return exportDeckProofs_('j2-02'); }
function exportJ2Lesson3Proofs() { return exportDeckProofs_('j2-03'); }
function exportJ2Lesson4Proofs() { return exportDeckProofs_('j2-04'); }
function exportJ2Lesson5Proofs() { return exportDeckProofs_('j2-05'); }
function exportJ2Lesson6Proofs() { return exportDeckProofs_('j2-06'); }
function exportJ2Lesson7Proofs() { return exportDeckProofs_('j2-07'); }
function exportJ2Lesson8Proofs() { return exportDeckProofs_('j2-08'); }
function exportJ2Lesson9Proofs() { return exportDeckProofs_('j2-09'); }
function exportJ3Lesson1Proofs() { return exportDeckProofs_('j3-01'); }
function exportJ3Lesson2Proofs() { return exportDeckProofs_('j3-02'); }
function exportJ3Lesson3Proofs() { return exportDeckProofs_('j3-03'); }
function exportJ3Lesson4Proofs() { return exportDeckProofs_('j3-04'); }
function exportJ3Lesson5Proofs() { return exportDeckProofs_('j3-05'); }
function exportJ3Lesson6Proofs() { return exportDeckProofs_('j3-06'); }
function exportJ3Lesson7Proofs() { return exportDeckProofs_('j3-07'); }
function exportJ3Lesson8Proofs() { return exportDeckProofs_('j3-08'); }
function exportJ3Lesson9Proofs() { return exportDeckProofs_('j3-09'); }
function exportJ3Lesson10Proofs() { return exportDeckProofs_('j3-10'); }

/* EVERY PROOF SET IN ONE RUN, and the list is DERIVED from the deck data rather
   than typed. It used to be a hardcoded array of five, which was true on the day
   it was written and would have silently skipped both new decks — the exact
   shape of K23's complaint ("a hardcoded list closes today's instance and
   nothing else"). A deck that exists is a deck whose proofs get exported,
   because existing is what puts it on the list. */
function exportAllDeckProofs() {
  var out = {}, ids = Object.keys(DECKS).sort(), done = 0;
  for (var i = 0; i < ids.length; i++) {
    if (!DECKS[ids[i]] || !DECKS[ids[i]].driveFileId) {
      Logger.log('(skipped ' + ids[i] + ' — no deck created yet)');
      continue;
    }
    out[ids[i]] = exportDeckProofs_(ids[i]);
    done++;
  }
  Logger.log('');
  Logger.log(done + ' of ' + ids.length + ' deck(s) had proofs exported. Any line above that');
  Logger.log('says "skipped" is a deck that has not been created yet — run its create function.');
  return out;
}
