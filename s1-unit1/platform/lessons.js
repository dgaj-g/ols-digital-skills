/* lessons.js — v11 (11 Nov 2026): what each Unit 1 topic holds besides its exam questions.
 * The slide sets and the activities live on GitHub Pages (dgaj-g/s1-digital-technology-gcse, folder s1_platform/ and the
 * activity folders); this file says which belong to which topic, and the plain lines a pupil rates in "How did this topic go?".
 * The same object is inlined into the page and put at the top of Code.gs, so the server checks every id against it.
 * An activity id is never reused for another activity: the scores are kept under it.
 * v13 (11 Nov 2026), HIS RULING: only the activity sets made with him for the new course are listed (Software HQ, Databases HQ,
 * Spreadsheets HQ; Digital Data HQ added 19 Nov 2026, v21; Computer Hardware HQ added 28 Dec 2026, v24; Network Technologies HQ added 29 Dec 2026, v25; Cyberspace HQ added 1 Jan 2027, v32; Cloud Computing HQ added 1 Jan 2027, v33; Law, Work and Health HQ added 1 Jan 2027, v34). A new topic's HQ set is added here when he has it made. The older activities were taken off; their ids
 * are RETIRED and must never be given to a new activity, because pupils' old scores are still kept under them:
 * dh1-dh6 ns1-ns4 sw6 db6-db11 hw1 nt1-nt5 cy1-cy4 cl1-cl2 et1-et2 lg1-lg3 ap1-ap4 em1-em3. */
var S1L = {
  base: "https://dgaj-g.github.io/s1-digital-technology-gcse/",
  topics: [
    { id: "digital-data", spec: "1.1", title: "Digital data",
      decks: [{ id: "dd", title: "Digital data", n: 93, steps: {"2":3,"5":3,"6":6,"7":2,"8":2,"9":2,"10":4,"11":3,"12":3,"13":4,"14":3,"15":6,"16":3,"17":3,"18":3,"19":2,"20":5,"21":4,"22":6,"23":1,"24":2,"27":3,"28":4,"29":3,"30":4,"31":2,"32":2,"33":1,"34":2,"35":2,"36":3,"37":5,"38":6,"39":1,"40":1,"41":1,"42":3,"43":1,"44":2,"45":1,"46":2,"47":1,"50":3,"51":3,"52":2,"53":1,"54":1,"55":4,"56":3,"57":3,"58":5,"59":6,"60":3,"61":2,"62":1,"65":3,"66":3,"67":5,"68":4,"69":4,"70":3,"71":6,"72":1,"73":3,"74":3,"75":2,"76":1,"77":4,"78":3,"79":3,"80":5,"81":6,"82":6,"83":1,"84":1,"85":2,"86":1,"87":3,"88":1} }],
      acts: [
        { id: "dd1", title: "Byte Bank", path: "digital_data_hq/activity1.html", scored: true },
        { id: "dd2", title: "Club Sign-Up", path: "digital_data_hq/activity2.html", scored: true },
        { id: "dd3", title: "Photo Lab", path: "digital_data_hq/activity3.html", scored: true },
        { id: "dd4", title: "Sound Desk", path: "digital_data_hq/activity4.html", scored: true },
        { id: "dd5", title: "Format Depot", path: "digital_data_hq/activity5.html", scored: true }
      ],
      parts: [
        "Data and information, and the units from bit to terabyte",
        "Data types: integer, real, date/time, character and string",
        "Pixels, resolution and file size",
        "Bitmap and vector graphics",
        "Sound: sample rate, bit depth, bit rate and analogue to digital",
        "File formats, compression, buffering and streaming"
      ] },
    { id: "software", spec: "1.2", title: "Software",
      decks: [{ id: "sw", title: "Software", n: 41, steps: {"10":3,"16":3,"22":3,"25":2,"30":3,"32":4,"37":3,"38":3} }],
      acts: [
        { id: "sw1", title: "OS Control Room", path: "software_revision/activity1.html", scored: true },
        { id: "sw2", title: "Processing Mode Dispatch", path: "software_revision/activity2.html", scored: true },
        { id: "sw3", title: "Utility Toolkit", path: "software_revision/activity3.html", scored: true },
        { id: "sw4", title: "Virus Shield", path: "software_revision/activity4.html", scored: true },
        { id: "sw5", title: "Exam Arena", path: "software_revision/activity5.html", scored: true }
      ],
      parts: [
        "How system software shares out memory, storage and processing time",
        "Real-time, batch and multi-user processing",
        "Utilities: defragmenting, task scheduling, backup and restore",
        "Antivirus software and why updates matter"
      ] },
    { id: "databases", spec: "1.3", title: "Database applications",
      decks: [{ id: "db", title: "Database applications", n: 75, steps: {"10":1,"11":1,"12":2,"13":1,"14":1,"15":1,"16":1,"17":1,"18":1,"22":1,"23":2,"24":3,"25":1,"26":2,"27":1,"28":1,"29":1,"30":2,"35":1,"36":1,"37":1,"38":1,"39":1,"40":1,"41":1,"47":1,"48":1,"49":1,"50":1,"51":1,"52":1,"53":1,"54":1,"55":1,"60":2,"61":1,"62":1,"63":2,"64":1,"68":1,"69":1,"70":2,"71":1,"72":2} }],
      acts: [
        { id: "db1", title: "The Register", path: "databases_revision/activity1.html", scored: true },
        { id: "db2", title: "The Door", path: "databases_revision/activity2.html", scored: true },
        { id: "db3", title: "Query Gates", path: "databases_revision/activity3.html", scored: true },
        { id: "db4", title: "The Front Office", path: "databases_revision/activity4.html", scored: true },
        { id: "db5", title: "The Festival", path: "databases_revision/activity5.html", scored: true }
      ],
      parts: [
        "Tables, records, fields and key fields",
        "Queries, forms, reports, macros, relationships and importing data",
        "Choosing the right data type for a field",
        "Validation checks: presence, length, type, format and range",
        "Searching with <, >, =, <=, >=, AND, OR and BETWEEN",
        "Big data and data analytics"
      ] },
    { id: "spreadsheets", spec: "1.4", title: "Spreadsheet applications",
      decks: [{ id: "ss", title: "Spreadsheet applications", n: 98, steps: {"2":2,"5":3,"6":3,"7":2,"9":1,"10":1,"11":1,"12":1,"13":2,"14":1,"15":1,"16":1,"18":3,"19":5,"20":1,"21":1,"22":1,"23":2,"24":1,"25":1,"26":1,"27":2,"28":1,"29":1,"30":1,"31":1,"32":3,"33":2,"34":1,"35":1,"36":1,"37":1,"38":1,"39":1,"40":1,"41":1,"42":1,"43":1,"47":2,"48":3,"49":1,"50":1,"51":1,"52":1,"53":1,"54":1,"55":4,"56":4,"57":1,"58":1,"59":1,"60":1,"61":1,"62":1,"63":1,"67":3,"68":3,"70":1,"71":1,"72":1,"73":1,"74":2,"75":2,"79":1,"80":2,"81":1,"82":1,"83":1,"84":1,"85":1,"86":1,"87":1,"88":4,"89":3,"90":1,"91":1,"92":2,"93":1,"94":1} }],
      acts: [
        { id: "ss1", title: "Cinema Grid", path: "spreadsheets_revision/activity1.html", scored: true },
        { id: "ss2", title: "Tuck Shop Kitchen", path: "spreadsheets_revision/activity2.html", scored: true },
        { id: "ss3", title: "Booking Desk", path: "spreadsheets_revision/activity3.html", scored: true },
        { id: "ss4", title: "Safe Sheet", path: "spreadsheets_revision/activity4.html", scored: true },
        { id: "ss5", title: "Ski Trip", path: "spreadsheets_revision/activity5.html", scored: true }
      ],
      parts: [
        "Cells, rows, columns and data types",
        "Writing formulae and copying them",
        "Relative and absolute cell references",
        "Functions, IF and VLOOKUP",
        "Formatting, conditional formatting, validation and templates",
        "Charts, modelling, print areas and macros"
      ] },
    { id: "hardware", spec: "1.5", title: "Computer hardware",
      decks: [{ id: "hw", title: "Computer hardware", n: 49, steps: {"2": 5, "3": 1, "4": 4, "5": 5, "6": 4, "7": 4, "8": 4, "9": 4, "10": 6, "11": 9, "12": 28, "13": 4, "14": 5, "15": 5, "16": 4, "17": 5, "18": 7, "19": 7, "20": 5, "21": 5, "22": 5, "23": 6, "24": 8, "25": 4, "26": 6, "27": 5, "28": 5, "29": 5, "30": 5, "31": 6, "32": 6, "33": 6, "34": 7, "35": 6, "36": 9, "37": 6, "38": 6, "39": 6, "40": 4, "41": 6, "42": 3, "43": 5, "44": 17, "45": 7, "46": 11, "47": 24},
        moves: [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 37, 38, 39, 40, 42, 43, 44, 45, 46, 47],
        plays: [2, 3, 4, 5, 6, 7, 8, 9, 13, 14, 15, 16, 20, 21, 22, 25, 26, 27, 28, 29, 30, 31, 32, 37, 38, 39, 40, 45] }],
      acts: [
        { id: "ch1", title: "Name Detective", path: "computer_hardware_hq/activity1.html", scored: true },
        { id: "ch2", title: "Speed Lab", path: "computer_hardware_hq/activity2.html", scored: true },
        { id: "ch3", title: "Power Cut", path: "computer_hardware_hq/activity3.html", scored: true },
        { id: "ch4", title: "The Tech Shop", path: "computer_hardware_hq/activity4.html", scored: true },
        { id: "ch5", title: "Storage Rescue", path: "computer_hardware_hq/activity5.html", scored: true }
      ],
      parts: [
        "The CPU: fetch, decode, execute, and what each part does",
        "Clock speed, cache and cores",
        "RAM, ROM and cache",
        "Input and output devices, with advantages and disadvantages",
        "Hard disk, solid state and HD storage media",
        "Finding what I need in the notes booklet"
      ] },
    { id: "networks", spec: "1.6", title: "Network technologies",
      decks: [{ id: "nw", title: "Network technologies", n: 44, steps: { "2": 5, "3": 1, "4": 6, "5": 6, "6": 7, "7": 5, "8": 6, "9": 5, "10": 6, "11": 9, "12": 4, "13": 4, "14": 4, "15": 4, "16": 4, "17": 5, "18": 16, "19": 12, "20": 3, "21": 5, "22": 4, "23": 5, "24": 5, "25": 9, "26": 3, "27": 4, "28": 7, "29": 7, "30": 7, "31": 10, "32": 8, "33": 11, "34": 9, "35": 12, "36": 10, "37": 6, "38": 6, "39": 7, "40": 6, "41": 11, "42": 25 }, moves: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42],
        // plays = the slides that play by themselves (v30)
        plays: [2, 3, 4, 5, 8, 9, 10, 13, 14, 15, 16, 17, 21, 22, 23, 24, 27, 28, 30, 32, 37, 38, 40] }],
      acts: [
        { id: "nk1", title: "Group Chat", path: "network_technologies_hq/activity1.html", scored: true },
        { id: "nk2", title: "Right Connection", path: "network_technologies_hq/activity2.html", scored: true },
        { id: "nk3", title: "Sort the Traffic", path: "network_technologies_hq/activity3.html", scored: true },
        { id: "nk4", title: "Cut the Cable", path: "network_technologies_hq/activity4.html", scored: true },
        { id: "nk5", title: "The Pitch", path: "network_technologies_hq/activity5.html", scored: true }
      ],
      parts: [
        "LANs and WANs",
        "The World Wide Web, the Internet of Things and intranets",
        "Wi-Fi, Bluetooth, optical fibre, 4G and 5G",
        "Network cards, cables, switches and routers",
        "Bus, star and ring topologies",
        "Good and bad points of a network for an organisation"
      ] },
    { id: "cyberspace", spec: "1.7", title: "Cyberspace, network security and data transfer",
      decks: [{ id: "cy", title: "Cyberspace and network security", n: 43, steps: {"2": 5, "3": 1, "4": 4, "5": 4, "6": 5, "7": 5, "8": 5, "9": 4, "10": 5, "11": 6, "12": 10, "13": 7, "14": 15, "15": 5, "16": 5, "17": 5, "18": 5, "19": 5, "20": 6, "21": 6, "22": 11, "23": 12, "24": 5, "25": 6, "26": 5, "27": 5, "28": 5, "29": 5, "30": 8, "31": 11, "32": 17, "33": 5, "34": 5, "35": 5, "36": 6, "37": 6, "38": 7, "39": 6, "40": 9, "41": 24}, moves: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 30, 31, 32, 33, 34, 35, 36, 38, 39, 40, 41], plays: [2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 16, 17, 18, 19, 24, 25, 26, 27, 28, 33, 34, 35, 36, 39] }],
      acts: [
        { id: "cs1", title: "Prove It", path: "cyberspace_hq/activity1.html", scored: true },
        { id: "cs2", title: "Outbreak", path: "cyberspace_hq/activity2.html", scored: true },
        { id: "cs3", title: "Staff Keys", path: "cyberspace_hq/activity3.html", scored: true },
        { id: "cs4", title: "Scramble", path: "cyberspace_hq/activity4.html", scored: true },
        { id: "cs5", title: "Address Bar", path: "cyberspace_hq/activity5.html", scored: true }
      ],
      parts: [
        "Types of cyber crime",
        "Malware",
        "Passwords, levels of access, encryption, backup and firewalls",
        "Protocols: FTP, HTTP and HTTPS",
        "Finding what I need in the notes booklet"
      ] },
    { id: "cloud", spec: "1.8", title: "Cloud computing",
      decks: [{ id: "cc", title: "Cloud computing", n: 32, steps: {"2": 5, "3": 1, "4": 4, "5": 4, "6": 8, "7": 3, "8": 3, "9": 4, "10": 5, "11": 4, "12": 4, "13": 5, "14": 7, "15": 5, "16": 4, "17": 4, "18": 5, "19": 8, "20": 15, "21": 5, "22": 5, "23": 5, "24": 5, "25": 4, "26": 5, "27": 8, "28": 5, "29": 9, "30": 12}, moves: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], plays: [2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 15, 16, 17, 21, 22, 23, 24, 28] }],
      acts: [
        { id: "cc1", title: "Who Can Open It?", path: "cloud_computing_hq/activity1.html", scored: true },
        { id: "cc2", title: "Storm Week", path: "cloud_computing_hq/activity2.html", scored: true },
        { id: "cc3", title: "Because…", path: "cloud_computing_hq/activity3.html", scored: true },
        { id: "cc4", title: "Rescue Run Live", path: "cloud_computing_hq/activity4.html", scored: true },
        { id: "cc5", title: "All at Once", path: "cloud_computing_hq/activity5.html", scored: true }
      ],
      parts: [
        "What cloud computing is",
        "Advantages for an organisation",
        "Disadvantages for an organisation",
        "Gaming, file storage and file sharing",
        "Finding what I need in the notes booklet"
      ] },
    { id: "impact", spec: "1.9", title: "Ethical, legal and environmental impact",
      decks: [{ id: "et", title: "The law, right and wrong", n: 28, steps: {"2": 5, "3": 1, "4": 5, "5": 4, "6": 3, "7": 5, "8": 5, "9": 3, "10": 5, "11": 5, "12": 5, "13": 5, "14": 5, "15": 7, "16": 6, "17": 6, "18": 17, "19": 5, "20": 5, "21": 2, "22": 5, "23": 5, "24": 2, "25": 4, "26": 5, "27": 9}, moves: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27], plays: [2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14, 19, 20, 22, 23, 26] },
        { id: "wk", title: "Work, health and digital applications", n: 35, steps: {"2": 4, "3": 1, "4": 5, "5": 5, "6": 5, "7": 5, "8": 5, "9": 5, "10": 2, "11": 3, "12": 12, "13": 5, "14": 5, "15": 5, "16": 5, "17": 10, "18": 9, "19": 3, "20": 14, "21": 5, "22": 5, "23": 5, "24": 5, "25": 5, "26": 5, "27": 2, "28": 5, "29": 2, "30": 3, "31": 3, "32": 9, "33": 18}, moves: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 32, 33], plays: [2, 3, 4, 5, 6, 7, 8, 9, 13, 14, 15, 16, 21, 22, 23, 24, 26, 28] }],
      acts: [
        { id: "lw1", title: "Fourteen Days", path: "law_work_health_hq/activity1.html", scored: true },
        { id: "lw2", title: "Break-In Board", path: "law_work_health_hq/activity2.html", scored: true },
        { id: "lw3", title: "Little Record Book", path: "law_work_health_hq/activity3.html", scored: true },
        { id: "lw4", title: "New Shift", path: "law_work_health_hq/activity4.html", scored: true },
        { id: "lw5", title: "Set the Desk", path: "law_work_health_hq/activity5.html", scored: true }
      ],
      parts: [
        "Moral and ethical issues: internet and social media misuse, tracking, personal data",
        "The Data Protection Act 1998: its eight principles and who does what",
        "The Copyright, Designs and Patents Act 1988 and the Computer Misuse Act 1990",
        "The Consumer Contracts Regulations 2013",
        "Changes in jobs and work, new skills, and the environment",
        "Health and safety: RSI, back strain and eye strain",
        "Digital applications: games, simulations, apps, online training, banking and shopping"
      ] }
  ],
  // the three answers to each line of "How did this topic go?", 1 to 3
  rate: ["I've got it", "Getting there", "Not yet"],
  S: {
    // home tiles
    tileMeta: "{d} · {a}",
    decksN: "{n} slide sets", deck1: "1 slide set", noDecks: "No slides",
    actsN: "{n} activities", act1: "1 activity", noActs: "No activities",
    withExam: " · exam questions",
    tileNone: "Not started",
    tileActs: "{d} of {n} activities done",
    tileSeen: "Slides started",
    tileEval: " · topic check sent",
    // the topic page
    resume: "Carry on where you left off: {w}",
    // the job line names only what this topic has: "Go through the slides, play the activities, answer the exam questions,
    // then tell your teacher how the topic went." A topic with none of the three: "Tell your teacher how the topic went."
    jobSlides: "go through the slides", jobActs: "play the activities", jobExam: "answer the exam questions",
    jobThen: ", then ", jobEnd: "tell your teacher how the topic went",
    help: "Help",
    helpClose: "Close help",
    hubHelp: ["Slides: read them at your own speed. The app remembers the last slide you saw.",
      "Activities: play them here, on this page, so your score is saved. If you play one again, your best score is kept.",
      "Exam questions: answer real exam questions and see your marks straight away.",
      "How did this topic go?: tell your teacher which parts you are sure of. You can change your answers later."],
    partSlides: "Slides",
    partActs: "Activities",
    partExam: "Exam questions",
    partEval: "How did this topic go?",
    noDecksLine: "There are no slides for this topic here. Your teacher goes through it in class.",
    noActsLine: "There are no activities for this topic here yet.",
    slideCount: "{n} slides",
    deckNot: "Not started",
    deckAt: "Up to slide {i} of {n}",
    deckAll: "All {n} slides seen",
    start: "Start",
    carry: "Carry on",
    again: "Look again",
    actNot: "Not played yet",
    actBest: "Best: {s} of {m} ({p}%)",
    actFirst: "First go: {s} of {m}",
    actDone: "Done",
    actGoes1: "1 go",
    actGoesN: "{n} goes",
    play: "Play",
    playAgain: "Play again",
    actsDone: "{d} of {n} done",
    examLine: "Answer exam questions and get them marked.",
    exRound: "Round {n}",
    exRoundOpen: "Round {n} open",
    exDone: "done · {m} of {x} marks",
    exPart: "{a} of {q} questions done",
    exNone: "not started",
    examMeta: "{s} stages · {q} questions · {m} marks",
    open: "Open",
    evalLine: "Tell your teacher which parts of the topic you are sure of.",
    evalParts: "{n} lines to answer",
    evalHead: "How did the {t} topic go?",
    evalNot: "Not done yet",
    evalSent: "Sent to your teacher on {d}",
    evalStart: "Start",
    evalChange: "Change my answers",
    // the slide viewer
    slideJob: "Read each slide. Press Next, or use the arrow keys.",
    slideHelp: ["Press Next or the right arrow key to go on, and Previous or the left arrow key to go back.",
      "Some slides show their answer only when you press Next, so you can try the question first.",
      "On some slides the picture moves by itself. When it stops, press Next for the next part, or Show it again to watch that part again.",
      "Press All slides to see every slide, then press one to go straight to it. The Home key goes to slide 1 and the End key to the last slide.",
      "Press Full screen to make the slide fill the screen. Press Exit full screen, or the Esc key, to go back.",
      "The app remembers the last slide you saw, so you can stop and carry on later."],
    slideOf: "Slide {i} of {n}",
    slideMore: "There is more on this slide. Press Next to see it.",
    // v26: slides whose parts move
    slideWatch: "Watch the picture. Press Next to jump to the end of this part.",
    slideAgain: "Show it again",
    slideMoving: "Show it moving",
    // v20: All slides, a grid of every slide to jump to
    slidesAll: "All slides",
    pickHead: "Pick a slide to go to it.",
    pickBack: "Back to slide {i}",
    pickOne: "Slide {i}",
    pickHere: "You are here",
    prev: "Previous",
    next: "Next",
    finish: "Back to the topic",
    slideFail: "This slide has not loaded. Check your connection, then press Try again.",
    tryAgain: "Try again",
    // the activity screen
    actJob: "Play the activity to the end.",
    actJobDone: "Play the activity to the end, then press I've finished this.",
    actHelp: ["Play the activity on this page. When you reach the end, your score is sent to your teacher.",
      "If you play it again, your best score is kept.",
      "Press Full screen to make the activity fill your screen. Your score still saves.",
      "If the activity does not load, press Try again."],
    actWait: "Your score is saved when you reach the end.",
    actSaving: "Saving your score...",
    actSaved: "Saved. Your best: {s} of {m}.",
    actSavedDone: "Saved as done.",
    actRetry: "Not saved yet. The app keeps trying, so leave this page open.",
    actFinished: "I've finished this",
    fullWindow: "Full screen",
    exitFull: "Exit full screen",
    loadFail: "The activity has not loaded. Check your connection, then press Try again.",
    back: "Back to the topic",
    pending: "Some scores are still waiting to save. Leave this page open for a minute.",
    // "How did this topic go?"
    evalJob: "For each line, pick how sure you feel. Then send it to your teacher.",
    evalHelp: ["Pick one answer for every line. Be honest: it helps your teacher know what to go over again.",
      "The box at the bottom is for anything else you want to tell your teacher. You do not have to write in it.",
      "You can come back and change your answers later."],
    evalBox: "Anything you want to tell your teacher? You do not have to write anything.",
    evalPh: "For example, a part you would like gone over again.",
    evalSend: "Send to my teacher",
    evalNeed: "Pick an answer for every line first.",
    evalLeft: "{n} characters left",
    evalDoneH: "Sent to your teacher",
    evalDoneP: "Thank you. Your teacher can see your answers. You can change them any time.",
    evalDoneJob: "Your answers are with your teacher. Go back to the topic, or change your answers.",
    // staff
    tabActs: "Activities",
    tabEvals: "Topic checks",
    actsHead: "Activity scores",
    actsSub: "Each pupil's best score. Under it: their first score and how many goes they had.",
    actsCsv: "Download as a spreadsheet (CSV)",
    slidesCol: "Slides seen",
    slidesOf: "{a} of {n} slides",
    actsAvg: "Average best score in each activity",
    notPlayed: "-",
    noPupils: "No pupils have joined this class yet.",
    actsNone: "There are no activities or slides for this topic on the platform yet.",
    evalsHead: "How did this topic go?",
    evalsSub: "What each pupil said about each part of the topic. The newest answer counts.",
    evalsNone: "No pupil has sent this yet.",
    evalsCount: "{n} of {p} pupils have sent it",
    evalsTally: "{a} got it · {b} getting there · {c} not yet",
    comments: "What they wrote",
    noComments: "Nobody wrote anything.",
    sentOn: "sent {d}",
    sentCol: "Sent",
    notSent: "Not sent",
    rateShort: ["Got it", "Getting there", "Not yet"],
    store: "Storage used: {k} KB of about 500 KB.",
    lockedTopic: "This topic is locked for this class. Open it on the Topics tab."
  }
};
// v25: which slides of a set she has opened, as a short hex string (each character is four slides, slide 1 first). The page and the
// server both use this, so "Slides seen" is the number of slides opened: a slide she skips does not count, and counts once she opens it.
S1L.seen = {
  len: function (n) { return Math.ceil(n / 4); },
  ok: function (v, n) { return typeof v === "string" && v.length === S1L.seen.len(n) && /^[0-9a-f]+$/.test(v) && S1L.seen.fit(v, n) === v; },
  fit: function (v, n) { // the right length for a set of n slides, and nothing marked past the last slide
    var out = "", k, c, b; for (k = 0; k < S1L.seen.len(n); k++) { c = parseInt(v.charAt(k) || "0", 16) || 0; b = n - 4 * k; if (b < 4) c = c & ((1 << b) - 1); out += c.toString(16); } return out; },
  first: function (f, n) { var v = "", k; for (k = 0; k < S1L.seen.len(n); k++) v += Math.max(0, Math.min(15, (1 << Math.max(0, Math.min(4, f - 4 * k))) - 1)).toString(16); return S1L.seen.fit(v, n); },
  add: function (v, i) { var k = (i - 1) >> 2; return v.slice(0, k) + (parseInt(v.charAt(k), 16) | (1 << ((i - 1) % 4))).toString(16) + v.slice(k + 1); },
  or: function (a, b) { var out = "", k; for (k = 0; k < a.length; k++) out += (parseInt(a.charAt(k), 16) | parseInt(b.charAt(k), 16)).toString(16); return out; },
  count: function (v) { var c = 0, k, x; for (k = 0; k < v.length; k++) for (x = parseInt(v.charAt(k), 16); x; x >>= 1) c += x & 1; return c; },
  of: function (g, n) { return g && g[3] ? S1L.seen.fit(g[3], n) : S1L.seen.first((g && g[1]) || 1, n); } // a record from before v25 holds only the count, in order
};
if (typeof module !== "undefined" && module.exports) module.exports = S1L;
