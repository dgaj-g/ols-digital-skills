/* ============================================================
   TOPIC 3 — Seismic Activity and its Management
   CCEA A2 Geography · Unit A2 1 · Option A · Booklet 3 of 3

   EVERY fact here traces to the teacher's own uploaded material
   for request 44: her pupil copy (with the 9-mark script and the
   examiner's comments, and the Tohoku answer), the A2 Plate
   Tectonics textbook (updated edition, pp45–63), the A21 revision
   book (pp22–28) and the CCEA specification.
   Inventories: Claude Work/…/Geography/issue-44-extracts/.

   Where two of her sources give different figures, both are
   shown, or the one used is named — see the PR for the list.
   Authoring rules: AUTHORING.md (same folder). Nothing invented.
   ============================================================ */
window.OLS_A2PT_TOPICS = window.OLS_A2PT_TOPICS || [];
window.OLS_A2PT_TOPICS.push({
  id: 'seismic-activity',
  num: 3,
  title: 'Seismic Activity and its Management',
  volumeName: 'Seismic Activity & its Management',
  strap: 'Waves · Shaking · Liquefaction · Tsunamis · Prediction · Tohoku',

  spec: [
    { id: 'i', text: 'Demonstrate knowledge and understanding of <strong>the nature of seismic events and their impact</strong> — P, S and L waves, seismic shaking, liquefaction and tsunamis.' },
    { id: 'ii', text: 'Demonstrate knowledge and understanding of <strong>the attempts to predict seismic events</strong> — seismic gap theory and dilation.' },
    { id: 'iii', text: '<strong>Evaluate how a country prepares for and responds to</strong> seismic activity.' }
  ],

  frontis: {
    kind: 'earthquakes',
    caption: 'Every earthquake named in this volume. Most lie on plate margins — around ' +
      '95% of all earthquakes do. Choose a name to open its chapter.',
    points: [
      { name: 'Tohoku', place: 'Japan, 2011', lon: 142.37, lat: 38.3, chapter: 'tohoku', dx: 26, dy: -16, anchor: 'start' },
      { name: 'Great Kanto', place: 'Japan, 1923', lon: 139.6, lat: 35.4, chapter: 'seismic-shaking', dx: 26, dy: 30, anchor: 'start' },
      { name: 'Kobe', place: 'Japan, 1995', lon: 135.2, lat: 34.69, chapter: 'liquefaction', dx: -24, dy: 30, anchor: 'end' },
      { name: 'Sumatra', place: 'Indian Ocean, 2004', lon: 95.85, lat: 3.3, chapter: 'tsunamis', dx: -24, dy: 32, anchor: 'end' },
      { name: 'Maharashtra', place: 'India, 1993', lon: 76.5, lat: 18.07, chapter: 'predicting-quakes', dx: -24, dy: -16, anchor: 'end' },
      { name: 'Istanbul', place: 'North Anatolian Fault', lon: 29.0, lat: 41.0, chapter: 'seismic-gap', dx: 0, dy: -30 },
      { name: 'Christchurch', place: 'New Zealand, 2011', lon: 172.64, lat: -43.53, chapter: 'liquefaction', dx: -24, dy: 30, anchor: 'end' },
      { name: 'Alaska', place: 'USA, 1964', lon: -147.6, lat: 61.0, chapter: 'seismic-shaking', dx: 0, dy: -28 },
      { name: 'San Francisco', place: 'USA, 1906', lon: -122.42, lat: 37.77, chapter: 'seismic-shaking', dx: -26, dy: -22, anchor: 'end' },
      { name: 'Loma Prieta', place: 'USA, 1989', lon: -121.88, lat: 37.04, chapter: 'seismic-gap', dx: -26, dy: 8, anchor: 'end' },
      { name: 'Parkfield', place: 'USA', lon: -120.43, lat: 35.9, chapter: 'seismic-gap', dx: -26, dy: 38, anchor: 'end' },
      { name: 'Mexico City', place: 'Mexico, 1985', lon: -99.13, lat: 19.43, chapter: 'seismic-shaking', dx: 22, dy: 26, anchor: 'start' },
      { name: 'Haiti', place: 'Caribbean, 2010', lon: -72.5, lat: 18.45, chapter: 'seismic-shaking', dx: 26, dy: -12, anchor: 'start' },
      { name: 'Yungay', place: 'Peru, 1970', lon: -77.6, lat: -9.14, chapter: 'seismic-shaking', dx: -24, dy: 8, anchor: 'end' },
      { name: 'Valdivia', place: 'Chile, 1960', lon: -73.2, lat: -39.8, chapter: 'tsunamis', dx: -24, dy: 8, anchor: 'end' }
    ]
  },

  chapters: [

    /* ======================================================
       1 — WHAT AN EARTHQUAKE IS
       ====================================================== */
    {
      id: 'seismic-basics', num: 1,
      title: 'What Makes an Earthquake',
      subtitle: 'Stress, the focus and the epicentre, how deep, and where',
      specIds: ['i'],
      blocks: [
        { type: 'text', html:
          '<p>Volume I explained why the plates move; Volume II followed the magma. This ' +
          'volume is about the moment the rock itself gives way — the waves that spread out, ' +
          'what they do to the ground and to buildings, whether anyone can say when the next ' +
          'one will come, and how one country, Japan, prepares and responds.</p>' +
          '<p>On average, earthquakes kill about <strong>10,000 people a year</strong>. Apart from tropical ' +
          'cyclones, floods and droughts, they cause more death and destruction than any other ' +
          'natural hazard — and they can change a landscape in seconds.</p>' },

        { type: 'callout', genre: 'speclink', title: 'Where this sits',
          html: '<p>This opens specification statement (i): <em>the nature of seismic events ' +
          'and their impact — P, S and L waves, seismic shaking, liquefaction and tsunamis</em>. ' +
          'Chapters 2 to 5 take each of those four in turn.</p>' },

        { type: 'keyterms', terms: [
          { term: 'Earthquake', def: 'A sudden release of stress along a fault, sending shock waves through the rock. Slow deformation stores strain energy in the rock until it snaps.' },
          { term: 'Fault', def: 'A fracture in the rock along which movement takes place when the stress is released.' },
          { term: 'Focus', def: 'The point underground where the rock breaks and the energy is released.' },
          { term: 'Epicentre', def: 'The point on the surface directly above the focus.' },
          { term: 'Benioff zone', def: 'The zone of earthquake foci along a subducting plate at a destructive margin, from shallow to deep.' }
        ] },

        { type: 'heading', text: 'Where the stress comes from' },
        { type: 'text', html:
          '<p>Stress builds up in rocks as they are pulled apart (<strong>tensional</strong> ' +
          'stress) or pushed together (<strong>compressional</strong> stress). The rock deforms ' +
          'slowly, storing <strong>strain energy</strong>, until it can take no more and snaps ' +
          'along a fault. That sudden release is the earthquake.</p>' +
          '<p>There are two main causes:</p><ul>' +
          '<li><strong>Movement at plate boundaries</strong> — the release of stress where ' +
          'plates meet. About <strong>95%</strong> of earthquakes happen at plate boundaries.</li>' +
          '<li><strong>Magma moving beneath volcanoes</strong> — as Volume II showed, swarms of ' +
          'small earthquakes are a warning sign of an eruption.</li></ul>' },

        { type: 'data', facts: [
          { value: '10,000', label: 'Deaths from earthquakes in an average year', detail: 'Textbook figure; a single great quake can kill far more.' },
          { value: '95', unit: '%', label: 'Earthquakes that happen at plate boundaries' },
          { value: '75', unit: '%', label: 'Earthquakes with a shallow focus, under 70 km', detail: 'Shallow quakes do the most damage.' }
        ] },

        { type: 'heading', text: 'How deep is the focus?' },
        { type: 'text', html:
          '<p>Foci are grouped by depth. The deeper the focus, the more the energy is spent ' +
          'before it reaches the surface, so <strong>deeper earthquakes are less ' +
          'damaging</strong>.</p><ul>' +
          '<li><strong>Shallow</strong>: from the surface to 70 km — about 75% of all earthquakes.</li>' +
          '<li><strong>Intermediate</strong>: 70 to 300 km.</li>' +
          '<li><strong>Deep</strong>: 300 to 700 km.</li></ul>' +
          '<p>At <strong>destructive margins</strong> the foci follow the subducting plate down, ' +
          'from shallow to deep — the <strong>Benioff zone</strong>. At the other margins ' +
          'earthquakes are mostly <strong>shallow</strong>.</p>' },

        { type: 'classify', title: 'How deep?',
          prompt: 'Sort each focus depth into its group.',
          columns: ['Shallow', 'Intermediate', 'Deep'],
          items: [
            { text: 'A focus 24 km down (Tohoku, 2011)', col: 'Shallow' },
            { text: 'A focus 10 km below a conservative margin', col: 'Shallow' },
            { text: 'A focus 150 km down the subducting plate', col: 'Intermediate' },
            { text: 'A focus 280 km down', col: 'Intermediate' },
            { text: 'A focus 450 km down the Benioff zone', col: 'Deep' },
            { text: 'A focus 650 km down', col: 'Deep' }
          ] },

        { type: 'callout', genre: 'keypoint', title: 'Why the margin matters',
          html: '<p>Every kind of margin has earthquakes, but only <strong>destructive</strong> ' +
          'margins have them at all three depths. Conservative margins, such as the San Andreas ' +
          'Fault, have shallow foci — which is why their earthquakes can be so damaging even ' +
          'at moderate magnitude.</p>' },

        { type: 'cloze', title: 'The causes',
          prompt: 'Fill each gap.',
          segments: [
            { t: 'txt', text: 'Rocks are put under stress as they are pulled apart (' },
            { t: 'gap', answer: 'tensional', alt: ['tension', 'tensile'] },
            { t: 'txt', text: ' stress) or pushed together (' },
            { t: 'gap', answer: 'compressional', alt: ['compression', 'compressive'] },
            { t: 'txt', text: ' stress). The stress is released suddenly along a ' },
            { t: 'gap', answer: 'fault', alt: ['fault line', 'faultline', 'fault plane'] },
            { t: 'txt', text: '. The point underground where this happens is the ' },
            { t: 'gap', answer: 'focus', alt: ['hypocentre', 'hypocenter'] },
            { t: 'txt', text: ', and the point on the surface above it is the ' },
            { t: 'gap', answer: 'epicentre', alt: ['epicenter'] },
            { t: 'txt', text: '. About 95% of earthquakes occur at plate ' },
            { t: 'gap', answer: 'boundaries', alt: ['boundary', 'margins', 'margin'] },
            { t: 'txt', text: '.' }
          ] },

        { type: 'checkpoint', title: 'Checkpoint — the vocabulary', items: [
          { type: 'mcq',
            stem: 'What is the <em>epicentre</em> of an earthquake?',
            teach: 'Epicentre = the point on the surface directly above the focus.',
            options: [
              { text: 'The point on the surface directly above the focus', correct: true, why: 'Correct — the focus is underground; the epicentre is the surface point above it.' },
              { text: 'The point deep underground where the rock first breaks apart', why: 'That is the focus.' },
              { text: 'The place where the most damage happens', why: 'Damage often depends on the ground and the buildings, not just distance from the epicentre.' },
              { text: 'The line of the fault on the surface', why: 'The fault is the fracture; the epicentre is a single point.' }
            ] },
          { type: 'mcq',
            stem: 'Why is a deep-focus earthquake usually less damaging than a shallow one of the same size?',
            teach: 'Energy is spent travelling up through the rock, so less reaches the surface.',
            options: [
              { text: 'The waves lose energy travelling up through more rock', correct: true, why: 'Yes — the deeper the focus, the less energy is left when the waves reach the surface.' },
              { text: 'Deep earthquakes only happen in empty areas', why: 'Depth has nothing to do with how many people live above.' },
              { text: 'Deep earthquakes release no S waves', why: 'All earthquakes release P, S and L waves.' },
              { text: 'Deep earthquakes only ever happen at constructive margins', why: 'Deep foci are found in the Benioff zone at destructive margins.' }
            ] },
          { type: 'mcq',
            stem: 'At which kind of margin are earthquake foci found at shallow, intermediate and deep levels?',
            teach: 'Destructive — the foci follow the subducting plate down the Benioff zone.',
            options: [
              { text: 'Destructive', correct: true, why: 'Correct — the Benioff zone runs from shallow to as deep as 700 km.' },
              { text: 'Constructive', why: 'Earthquakes at constructive margins are mostly shallow.' },
              { text: 'Conservative', why: 'Conservative margins such as the San Andreas have shallow foci.' },
              { text: 'All margins equally', why: 'Only destructive margins have foci at all three depths.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       2 — P, S AND L WAVES
       ====================================================== */
    {
      id: 'seismic-waves', num: 2,
      title: 'P, S and L Waves',
      subtitle: 'Three kinds of wave, and the two scales that measure an earthquake',
      specIds: ['i'],
      blocks: [
        { type: 'text', html:
          '<p>When the rock snaps, the energy travels outwards from the focus as ' +
          '<strong>seismic waves</strong>. There are three kinds. They travel at different ' +
          'speeds, through different materials, and do very different amounts of damage. ' +
          'Because they arrive at different times, seismologists can use them to locate the ' +
          'focus within minutes.</p>' },

        { type: 'sim', id: 'seismic-waves',
          caption: 'Watch the stress build and release, then follow the three kinds of wave out from the focus.' },

        { type: 'heading', text: 'The three waves' },
        { type: 'text', html:
          '<p><strong>P waves (primary)</strong> are <strong>compressional</strong>: the rock ' +
          'is squeezed and stretched in the direction the wave travels, like a slinky pushed ' +
          'from one end. They pass through <strong>solids, liquids and gases</strong>, travel ' +
          'fastest, so they <strong>arrive first</strong>, and do <strong>little damage</strong>.</p>' +
          '<p><strong>S waves (secondary)</strong> shake the rock at <strong>right angles</strong> ' +
          'to the direction of travel. They pass through <strong>solids only</strong>, travel ' +
          'more slowly than P waves and do <strong>more damage</strong>.</p>' +
          '<p><strong>L waves (surface, or long)</strong> travel along the surface. There are two ' +
          'kinds: <strong>Love waves</strong>, which shake the ground from side to side, and ' +
          '<strong>Rayleigh waves</strong>, which roll the ground like a wave on the sea. They ' +
          'are the <strong>slowest</strong> — about 90% of the speed of S waves — but do ' +
          '<strong>the most damage</strong>.</p>' },

        { type: 'data', facts: [
          { value: '5.5–6', unit: 'km/s', label: 'Speed of P waves', detail: 'Your textbook says 5.5 km/s; your revision book says about 6 km/s, and up to 13 km/s in the core.' },
          { value: '3–3.5', unit: 'km/s', label: 'Speed of S waves', detail: 'Your textbook says 3 km/s; your revision book says 3.5 km/s.' },
          { value: '~90', unit: '%', label: 'Speed of L waves, compared with S waves', detail: 'The slowest waves, and the most damaging.' }
        ] },

        { type: 'classify', title: 'P, S or L?',
          prompt: 'Sort each description to the wave it describes.',
          columns: ['P wave', 'S wave', 'L wave'],
          items: [
            { text: 'Compressional, like a slinky', col: 'P wave' },
            { text: 'Travels through solids, liquids and gases', col: 'P wave' },
            { text: 'Arrives first; little damage', col: 'P wave' },
            { text: 'Shakes the rock at right angles to its travel', col: 'S wave' },
            { text: 'Travels through solids only', col: 'S wave' },
            { text: 'Travels along the surface only', col: 'L wave' },
            { text: 'Includes Love and Rayleigh waves', col: 'L wave' },
            { text: 'Slowest, but does the most damage', col: 'L wave' }
          ] },

        { type: 'sequence', title: 'Who arrives first?',
          prompt: 'A seismometer 300 km from the focus records the waves. Put them in the order they arrive.',
          items: [
            'P waves — squeeze and stretch the rock',
            'S waves — shake the rock at right angles',
            'L waves — roll along the surface'
          ] },

        { type: 'match', title: 'Two kinds of surface wave',
          prompt: 'Drag each description onto the term it fits.',
          pairs: [
            { left: 'Love wave', right: 'Shakes the ground from side to side' },
            { left: 'Rayleigh wave', right: 'Rolls the ground up and down, like a wave on the sea' },
            { left: 'P wave', right: 'Pushes and pulls the rock in its direction of travel' },
            { left: 'S wave', right: 'Moves the rock at right angles, through solids only' }
          ] },

        { type: 'callout', genre: 'howdoweknow', title: 'Why the ground matters',
          html: '<p>The same waves do very different damage on different ground. ' +
          '<strong>Unconsolidated sediment</strong> — loose sands, clays and mud — amplifies ' +
          'the shaking, wobbling like a jelly, while solid rock does not. In the 1906 San ' +
          'Francisco earthquake, the areas of severe damage (Mercalli VII and above) matched the ' +
          'areas of soft alluvium almost exactly.</p>' },

        { type: 'heading', text: 'Measuring an earthquake' },
        { type: 'text', html:
          '<p>Two scales are used. The <strong>Modified Mercalli scale</strong> has 12 levels, ' +
          'I to XII, based on the <strong>observed impact</strong> on people and buildings. The ' +
          '<strong>Richter scale</strong> records the <strong>energy released and the wave ' +
          'size</strong>. It is open-ended and <strong>logarithmic</strong>: each whole number ' +
          'up means a <strong>10-fold</strong> increase in wave size. Your textbook says a ' +
          'magnitude 7 releases <strong>30 times</strong> the energy of a magnitude 6, and ' +
          'compared with a magnitude 5 it has 100 times the wave motion and 900 times the ' +
          'energy.</p>' +
          '<p>The 2004 Indian Ocean earthquake measured <strong>9.1</strong>, one of the highest ' +
          'ever recorded — equal in energy to about <strong>23,000</strong> Hiroshima atomic ' +
          'bombs.</p>' },

        { type: 'data', facts: [
          { value: '900,000', label: 'Earthquakes a year under magnitude 2.5', detail: 'Recorded but not felt.' },
          { value: '30,000', label: 'A year at 2.5–5.4', detail: 'Felt, but only minor damage.' },
          { value: '500', label: 'A year at 5.5–6.0', detail: 'Slight structural damage.' },
          { value: '100', label: 'A year at 6.1–6.9', detail: 'Can be destructive in a populous area.' },
          { value: '20', label: 'A year at 7.0–7.9', detail: 'A major event, with serious damage.' },
          { value: '1', label: 'Every 5–10 years at 8.0 and above', detail: 'Total destruction of the local region.' }
        ] },

        { type: 'match', title: 'The Mercalli scale',
          prompt: 'Drag each description onto its Mercalli level.',
          pairs: [
            { left: 'II', right: 'Felt by some at rest, especially on upper floors' },
            { left: 'V', right: 'Felt by nearly all, many wakened; trees and poles move' },
            { left: 'VII', right: 'Everyone runs out; damage to ordinary buildings' },
            { left: 'IX', right: 'Damage even to well-designed buildings; some ground cracking' },
            { left: 'XII', right: 'Damage total; waves seen on the ground surface' }
          ] },

        { type: 'callout', genre: 'examtip', title: 'Distinguish means compare',
          html: '<p>A question that says <em>distinguish between P, S and L waves</em> wants the ' +
          'differences side by side: <strong>how each moves</strong> the rock, <strong>what it ' +
          'can travel through</strong>, <strong>how fast</strong> and in what order it arrives, ' +
          'and <strong>how much damage</strong> it does. A description of each wave in turn, ' +
          'with no comparison, will not reach the top level.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — waves and scales', items: [
          { type: 'mcq',
            stem: 'Which wave can travel through solids, liquids and gases?',
            teach: 'Only P waves — they are compressional, so any material can carry them.',
            options: [
              { text: 'P waves', correct: true, why: 'Correct — compressional waves pass through any material.' },
              { text: 'S waves', why: 'S waves travel through solids only.' },
              { text: 'Love waves', why: 'Love waves are surface waves, travelling along the ground.' },
              { text: 'Rayleigh waves', why: 'Rayleigh waves are surface waves too.' }
            ] },
          { type: 'mcq',
            stem: 'Which type of seismic wave does the most damage?',
            teach: 'L (surface) waves — slowest, but they shake the ground surface itself.',
            options: [
              { text: 'L waves', correct: true, why: 'Yes — the surface waves arrive last and cause most of the destruction.' },
              { text: 'P waves', why: 'P waves arrive first and do little damage.' },
              { text: 'S waves', why: 'S waves do more damage than P waves, but less than L waves.' },
              { text: 'All three do the same damage', why: 'They differ greatly — that is the point of distinguishing them.' }
            ] },
          { type: 'mcq',
            stem: 'How much bigger is the wave size of a magnitude 7 earthquake than a magnitude 6?',
            teach: 'The Richter scale is logarithmic: one whole number = 10 times the wave size.',
            options: [
              { text: '10 times', correct: true, why: 'Correct. (Your textbook gives about 30 times the energy.)' },
              { text: '1 more unit, so a little bigger', why: 'The scale is logarithmic, not ordinary counting.' },
              { text: '2 times', why: 'Each step is a 10-fold increase in wave size.' },
              { text: '100 times', why: 'That is the difference between a 7 and a 5.' }
            ] },
          { type: 'mcq',
            stem: 'What does the Modified Mercalli scale measure?',
            teach: 'Observed impact on people and buildings, in 12 levels.',
            options: [
              { text: 'The observed impact on people and buildings', correct: true, why: 'Yes — I is barely felt; XII is total damage.' },
              { text: 'The total energy released when the rock breaks at the focus', why: 'That is the Richter scale.' },
              { text: 'How far below the surface the focus lies', why: 'Neither scale measures depth.' },
              { text: 'How fast the P waves travel through rock', why: 'Wave speed is not a scale of earthquake size.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       3 — SEISMIC SHAKING
       ====================================================== */
    {
      id: 'seismic-shaking', num: 3,
      title: 'Seismic Shaking',
      subtitle: 'Ground deformation, collapsing buildings, and the landslides, floods and fires that follow',
      specIds: ['i'],
      blocks: [
        { type: 'text', html:
          '<p>An earthquake can change the landscape in seconds. Most of its harm, though, ' +
          'comes from what the shaking does to the things people have built — and from the ' +
          'hazards it sets off.</p>' },

        { type: 'heading', text: 'Ground deformation — the only direct impact' },
        { type: 'text', html:
          '<p><strong>Ground deformation</strong> — the surface being distorted or displaced — ' +
          'is the only direct impact of an earthquake on the surface. The ground can move ' +
          'vertically, horizontally, or both.</p><ul>' +
          '<li>Along the <strong>San Andreas Fault</strong>, earthquakes offset roads, walls, ' +
          'fences and even furrows in ploughed fields sideways — a fence was offset in 1906.</li>' +
          '<li>Vertical movement can leave cliff-like steps across the countryside, from a few ' +
          'centimetres to several metres high. The <strong>Alaska earthquake of 1964</strong> ' +
          'lifted the land by an average of <strong>2 m</strong>, in places up to ' +
          '<strong>12 m</strong>, over an area of <strong>400,000 km²</strong>.</li></ul>' },

        { type: 'heading', text: 'Shaking and buildings' },
        { type: 'text', html:
          '<p>Earthquake waves move the ground with a <strong>shear</strong> motion, so ' +
          'buildings braced with <strong>triangles</strong> resist it better than simple ' +
          'boxes. As little as <strong>20–30 cm</strong> of shaking is devastating for weak ' +
          'buildings.</p><ul>' +
          '<li><strong>Heavy roofs</strong>: in <strong>Kobe, 1995</strong>, many traditional ' +
          'houses with heavy tiled roofs collapsed.</li>' +
          '<li><strong>Pancaking</strong>: one floor fails — often an open ground floor used ' +
          'for shops — and the floors above fall flat onto one another. It happened in Kobe and ' +
          'in <strong>Haiti in 2010</strong>. Traditional pagodas, which flex, survived.</li>' +
          '<li><strong>Vertical motion</strong>: in one Californian earthquake a 3-tonne fire ' +
          'truck bounced in its garage and damaged a wall over a metre above it.</li>' +
          '<li><strong>Weak walls</strong>: mud brick (adobe) or poorly mortared brick offers ' +
          'little resistance and causes a large share of the deaths.</li>' +
          '<li><strong>Resonance</strong>: when the shaking matches a building\'s own sway, the ' +
          'impact grows. In <strong>Mexico City, 1985</strong>, waves from a distant earthquake ' +
          'brought down several medium-sized tower blocks, while smaller and taller buildings ' +
          'nearby survived.</li>' +
          '<li><strong>Falling glass and fixtures</strong> injure people in the street and indoors.</li></ul>' +
          '<p>More developed countries now try to make buildings in earthquake-prone regions ' +
          '<strong>"life safe"</strong> — in Japan through strict building regulations ' +
          '(Chapter 9). Strengthening existing structures is called <strong>retrofitting</strong>, ' +
          'as on the Golden Gate Bridge.</p>' },

        { type: 'callout', genre: 'place', place: 'Loma Prieta, California, 1989',
          html: '<p>The shaking lasted only <strong>15 seconds</strong>, but dozens of concrete ' +
          'columns sheared away and a 1 km section of the upper tier of the Interstate 880 ' +
          'highway (the <strong>Nimitz structure</strong>) fell onto the road below. Around ' +
          '<strong>50 people</strong> died at this one site.</p>' },

        { type: 'callout', genre: 'thinkdiscuss', title: 'Earthquakes don\'t kill people, buildings do',
          html: '<p>Your revision book asks how far this cliché is true. Use this chapter: ' +
          'which deaths were caused by buildings, and which by landslides, fires, liquefaction ' +
          'or the sea? Chapter 5 will add the strongest counter-example.</p>' },

        { type: 'heading', text: 'Earthquake-proof buildings' },
        { type: 'steps', items: [
          'An <strong>ID number on the roof</strong>, visible to helicopters assessing the damage afterwards.',
          '<strong>Automatic shutters</strong> over the windows stop people below being showered with glass.',
          '<strong>Rolling weights on the roof</strong> counteract the shock waves.',
          '<strong>Glass panels flexibly anchored</strong> to the steel frame.',
          'An <strong>interlocking steel frame with cross-bracing</strong> — triangles — resists the shear motion.',
          '<strong>Rubber shock absorbers</strong> in the foundations soak up the movement.',
          '<strong>Reinforced foundations</strong> set deep in the bedrock.'
        ] },

        { type: 'heading', text: 'The secondary hazards' },
        { type: 'text', html:
          '<p>The shaking sets off other hazards, which can kill more people than the shaking ' +
          'itself.</p><ul>' +
          '<li><strong>Landslides</strong>: an earthquake in central China in 1976 killed at least ' +
          '<strong>250,000</strong> people; near the epicentre, most died in hundreds of ' +
          'landslides that buried rural settlements. In <strong>Peru in 1970</strong>, a ' +
          'magnitude 7.8 earthquake sent <strong>50 million m³</strong> of ice, rock and mud ' +
          'falling over <strong>3,000 m</strong> and travelling <strong>11 km</strong>, burying ' +
          'two towns including <strong>Yungay</strong> and killing <strong>18,000</strong> people.</li>' +
          '<li><strong>Floods</strong>: shaking can weaken or destroy dams and river levées, and ' +
          'landslides can block river channels; the natural dam may later break.</li>' +
          '<li><strong>Fires</strong>: in <strong>San Francisco in 1906</strong>, fires burned ' +
          'for <strong>3 days</strong> and destroyed <strong>500 blocks</strong>. Broken gas pipes ' +
          'and electrical cables started them, and the broken water mains left the fire ' +
          'fighters with no water. After the <strong>Great Kanto earthquake of 1923</strong>, fires ' +
          'from collapsed wooden homes joined into a <strong>firestorm</strong> that engulfed ' +
          'parks where <strong>50,000</strong> survivors had taken refuge; over ' +
          '<strong>140,000</strong> died in all.</li></ul>' },

        { type: 'classify', title: 'Direct impact or secondary hazard?',
          prompt: 'Sort each event: was it the ground itself moving, or a hazard the shaking set off?',
          columns: ['Ground deformation (direct)', 'Secondary hazard'],
          items: [
            { text: 'A fence offset sideways along the San Andreas, 1906', col: 'Ground deformation (direct)' },
            { text: 'Land lifted 2 m on average over 400,000 km², Alaska 1964', col: 'Ground deformation (direct)' },
            { text: 'A cliff-like step across a field', col: 'Ground deformation (direct)' },
            { text: 'Yungay buried by rock and ice, Peru 1970', col: 'Secondary hazard' },
            { text: '500 blocks burned, San Francisco 1906', col: 'Secondary hazard' },
            { text: 'A firestorm in the parks, Great Kanto 1923', col: 'Secondary hazard' },
            { text: 'A landslide blocks a river, which floods the valley', col: 'Secondary hazard' }
          ] },

        { type: 'cloze', title: 'Landslides, floods and fires',
          prompt: 'Fill each gap.',
          segments: [
            { t: 'txt', text: 'In Peru in 1970, an earthquake of magnitude ' },
            { t: 'gap', answer: '7.8' },
            { t: 'txt', text: ' sent rock and ice down onto the town of ' },
            { t: 'gap', answer: 'Yungay' },
            { t: 'txt', text: '. Shaking can break ' },
            { t: 'gap', answer: 'dams', alt: ['dam'] },
            { t: 'txt', text: ' and levées, causing floods. In San Francisco in 1906, fires burned for three days because the water ' },
            { t: 'gap', answer: 'mains', alt: ['pipes', 'pipelines', 'main', 'pipe'] },
            { t: 'txt', text: ' were broken. The Great ' },
            { t: 'gap', answer: 'Kanto', alt: ['Great Kanto', 'Kantō'] },
            { t: 'txt', text: ' earthquake of 1923 killed over 140,000 people.' }
          ] },

        { type: 'checkpoint', title: 'Checkpoint — shaking', items: [
          { type: 'mcq',
            stem: 'What is <em>pancaking</em>?',
            teach: 'One floor fails and the floors above fall flat onto each other.',
            options: [
              { text: 'One floor fails and the floors above collapse flat onto it', correct: true, why: 'Correct — often an open ground floor used for shops gives way first.' },
              { text: 'A building tilts and sinks into ground that has liquefied', why: 'That is liquefaction (Chapter 4).' },
              { text: 'The roof slides off as the walls sway from side to side', why: 'Heavy roofs are a danger, but pancaking is the collapse of floor onto floor.' },
              { text: 'The ground along the fault rises in a sudden cliff-like step', why: 'That is ground deformation.' }
            ] },
          { type: 'mcq',
            stem: 'Why are buildings braced with triangles better at surviving shaking?',
            teach: 'The ground moves with a shear motion; triangles hold their shape against it.',
            options: [
              { text: 'Triangles resist the shear motion of the shaking', correct: true, why: 'Yes — a box frame distorts sideways, a triangle does not.' },
              { text: 'Triangles are lighter than other shapes', why: 'It is their rigidity against shear, not their weight.' },
              { text: 'Triangles stop P waves from reaching the building', why: 'Nothing stops the waves arriving.' },
              { text: 'Triangles make the building resonate', why: 'Resonance makes damage worse, not better.' }
            ] },
          { type: 'mcq',
            stem: 'Why did fires destroy 500 blocks of San Francisco in 1906?',
            teach: 'The shaking broke the water mains, so the fires could not be put out.',
            options: [
              { text: 'The earthquake broke the water mains', correct: true, why: 'Correct — with the mains broken, the fire fighters had no water, so the fires burned for three days.' },
              { text: 'A tsunami spread burning oil', why: 'Your sources give broken water mains as the reason.' },
              { text: 'Lava flowed into the city', why: 'There is no volcano — this is a conservative margin.' },
              { text: 'The fire service had been warned too late', why: 'The problem was water, not warning.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       CHAPTER 4 — Liquefaction
       ====================================================== */
    {
      id: 'liquefaction', num: 4,
      title: 'Liquefaction',
      subtitle: 'When shaking turns solid ground into something that flows',
      specIds: ['i'],
      blocks: [
        { type: 'text', html:
          '<p>Soft, loose sediment does not just pass the shaking on — it <strong>amplifies</strong> ' +
          'it. Liquefaction can happen in dry or wet sediment, but it is clearest when there is ' +
          'water in it. Your textbook compares it to wiggling your toes in wet sand at the beach: ' +
          'the sand around your feet goes soft and runny.</p>' },

        { type: 'keyterms', terms: [
          { term: 'Liquefaction', def: 'When a saturated or partly saturated soil loses its strength in the shaking and starts to flow like a liquid.' },
          { term: 'Pore spaces', def: 'The gaps between the grains of a sediment. In a saturated soil they are full of water.' },
          { term: 'Reclaimed land', def: 'Land made by filling in the sea or a lake with loose material. Highly likely to liquefy.' },
          { term: 'Lateral spreading', def: 'Ground sliding sideways over a liquefied layer, cracking roads and runways open.' },
          { term: 'Sand boil', def: 'Water and sand forced up to the surface. Not very dangerous in itself, but a sign that liquefaction has happened.' }
        ] },

        { type: 'sim', id: 'liquefaction',
          caption: 'Follow the grains: touching before the shaking, floating apart during it, and settling again with the building left tilted.' },

        { type: 'heading', text: 'What happens to the grains' },
        { type: 'text', html:
          '<p>Before the earthquake, water fills the pore spaces, but the grains still touch, and ' +
          '<strong>friction between them</strong> holds the sediment together. It can carry the weight ' +
          'of a building. During the shaking the <strong>water pressure rises</strong>. Water now ' +
          'surrounds every grain, there is <strong>no grain-to-grain contact</strong>, and the sediment ' +
          'flows like a fluid. When the shaking stops, the water pressure falls and the soil becomes ' +
          'solid again — but whatever sank or tilted stays that way.</p>' },

        { type: 'sequence', title: 'From solid to liquid and back',
          prompt: 'Put the stages of liquefaction in order, first to last.',
          items: [
            'Water fills the pore spaces, but the grains touch and friction holds them together',
            'The earthquake shaking makes the water pressure rise',
            'The grains lose contact with each other, surrounded by water',
            'The sediment flows like a liquid and buildings sink or tilt',
            'The shaking stops, the water pressure falls and the soil is solid again'
          ] },

        { type: 'heading', text: 'Where it is worst' },
        { type: 'text', html:
          '<p><strong>Beach sediments, lake-bed sediments and reclaimed land</strong> are highly ' +
          'likely to liquefy, especially saturated, low-density sandy soils near the coast. It is ' +
          'wisest not to build on them in an earthquake zone: the ground can fail to support ' +
          'buildings, and the pipes buried in it bend and fracture.</p>' },

        { type: 'classify', title: 'At risk of liquefaction?',
          prompt: 'Sort each kind of ground by its risk of liquefying in an earthquake.',
          columns: ['High risk', 'Lower risk'],
          items: [
            { text: 'Reclaimed land on the edge of a bay', col: 'High risk' },
            { text: 'Saturated sandy beach sediment', col: 'High risk' },
            { text: 'Old lake-bed sediments', col: 'High risk' },
            { text: 'Solid bedrock', col: 'Lower risk' },
            { text: 'Loose, water-filled infill in a port', col: 'High risk' },
            { text: 'Hard rock on high ground', col: 'Lower risk' }
          ] },

        { type: 'heading', text: 'What it does' },
        { type: 'text', html:
          '<ul>' +
          '<li><strong>Foundations fail.</strong> Lower floors sink, or the whole building tilts — ' +
          'in <strong>Niigata, Japan, in 1964</strong>, apartment blocks were tipped right over. ' +
          'Such buildings may be beyond repair.</li>' +
          '<li><strong>Pipes and cables break.</strong> Water, gas and sewage pipes and power cables ' +
          'in the ground are damaged.</li>' +
          '<li><strong>Water gets in.</strong> The upward water pressure can push water into buildings ' +
          'through service ducts.</li>' +
          '<li><strong>Ground spreads sideways.</strong> Sloping ground slides along the liquefied layer, ' +
          'opening cracks and fissures that split roads and runways.</li>' +
          '<li><strong>Manhole covers lift</strong> above the road, pushed up by the liquefied soil.</li>' +
          '<li>In <strong>Christchurch, New Zealand, in 2011</strong>, whole neighbourhoods were ' +
          'made unrecognisable by massive liquefaction; as the water drained, the slurry set ' +
          'like cement, making it difficult and expensive to remove.</li>' +
          '</ul>' },

        { type: 'data', facts: [
          { value: '4×', label: 'Damage on loose, often reclaimed land compared with bedrock', detail: 'San Francisco, 1906.' },
          { value: '7.2', label: 'Magnitude of the Kobe earthquake, 1995', detail: 'It lasted about 20 seconds.' },
          { value: 'Months', label: 'Time most of the port of Kobe could not be used', detail: 'Japanese trade was disrupted.' }
        ] },

        { type: 'callout', genre: 'place', place: 'Kobe, Japan, 1995',
          html: '<p>Kobe had just finished building the <strong>world’s largest container port ' +
          'terminal</strong>, on two islands reclaimed from the bay. The magnitude 7.2 earthquake turned ' +
          'the loose, water-filled infill to liquid. There was widespread liquefaction and sideways ' +
          'settlement; most of the port was damaged beyond use for months, and Japan’s trade was ' +
          'disrupted.</p>' },

        { type: 'callout', genre: 'place', place: 'Marina District, San Francisco, 1989',
          html: '<p>In the Loma Prieta earthquake, buildings on the reclaimed land of the Marina District ' +
          'collapsed, and gas and water pipelines ruptured. With the mains broken, the fires that ' +
          'followed were brought under control by pumping <strong>salt water from the bay</strong>.</p>' },

        { type: 'callout', genre: 'examtip', title: 'Use a named place',
          html: '<p>Liquefaction answers score higher with a named example and a detail: Kobe’s port on ' +
          'reclaimed islands, or the Marina District’s ruptured pipes. Say <em>why</em> the ground ' +
          'failed (saturated, loose sediment), not just <em>that</em> it did.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — liquefaction', items: [
          { type: 'mcq',
            stem: 'During liquefaction, why does the sediment start to flow?',
            teach: 'The water pressure rises and the grains lose contact, so friction no longer holds them.',
            options: [
              { text: 'The water pressure rises and the grains lose contact with each other', correct: true, why: 'Correct — with no grain-to-grain contact there is no friction to hold the sediment together.' },
              { text: 'Friction heats the grains until they melt and run off like a liquid', why: 'Nothing melts. The grains are still there; they just stop touching.' },
              { text: 'The water drains away, so the dry grains crumble and slide', why: 'The opposite — the water surrounds every grain.' },
              { text: 'The shaking presses the grains more tightly against each other', why: 'Tighter grains would make the ground stronger, not weaker.' }
            ] },
          { type: 'mcq',
            stem: 'Why was Kobe’s container port so badly hit in 1995?',
            teach: 'It was built on two reclaimed islands of loose infill, which liquefied.',
            options: [
              { text: 'It stood on reclaimed islands of loose, water-filled infill', correct: true, why: 'Yes — the infill liquefied and settled sideways, and the port was unusable for months.' },
              { text: 'A tsunami from the earthquake swept over the port and its cranes', why: 'Your sources give liquefaction as the cause at the port.' },
              { text: 'It was built on solid bedrock, which cracked apart along the fault', why: 'Bedrock is the safest ground. The port was on reclaimed land.' },
              { text: 'Fires spread down to it from the burning wooden houses in the city', why: 'Your sources give liquefaction of the reclaimed land as the cause.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       CHAPTER 5 — Tsunamis
       ====================================================== */
    {
      id: 'tsunamis', num: 5,
      title: 'Tsunamis',
      subtitle: 'Seismic sea waves: from a ripple in deep water to a wall of water at the coast',
      specIds: ['i'],
      blocks: [
        { type: 'text', html:
          '<p>After 26 December 2004 (the Indian Ocean) and 11 March 2011 (Japan), the Japanese word ' +
          '<em>tsunami</em> became known all over the world. Technically they are ' +
          '<strong>seismic sea waves</strong>: fast-moving waves that spread out from some large ' +
          'earthquakes under the sea.</p>' },

        { type: 'heading', text: 'How a tsunami starts' },
        { type: 'text', html:
          '<p>A section of oceanic crust suddenly rises or falls, and the whole column of water above ' +
          'it is pushed up or dropped. At a destructive margin, the edge of the overriding plate is ' +
          'dragged down as the other plate subducts; when it <strong>springs back up</strong>, it lifts ' +
          'the water above it. The waves spread out from the epicentre like ripples from a splash in ' +
          'a pond, at <strong>500–950 km per hour</strong>.</p>' },

        { type: 'sim', id: 'tsunami',
          caption: 'Watch the seabed jump, the long low wave cross the ocean, and the wave grow as the water gets shallow.' },

        { type: 'heading', text: 'Deep water and shallow water' },
        { type: 'text', html:
          '<p><strong>In deep water</strong> a tsunami is a very long, low wave — often <strong>less than ' +
          '1 m high</strong>, with a wavelength of <strong>100–700 km</strong>. Far from the shore it can ' +
          'pass under ships unnoticed.</p>' +
          '<p><strong>In shallow water</strong> the wave starts to “feel” the seabed. Friction slows the ' +
          'front of the wave, the water behind catches up and piles up, and the wave can reach ' +
          '<strong>30 m</strong> — as high as a ten-storey building.</p>' },

        { type: 'data', facts: [
          { value: '500–950', unit: 'km/h', label: 'Speed of a tsunami across the open ocean' },
          { value: '< 1', unit: 'm', label: 'Height in deep water', detail: 'With a wavelength of 100–700 km.' },
          { value: '30', unit: 'm', label: 'Height it can reach at the coast', detail: 'As tall as a ten-storey building.' },
          { value: '5–30', unit: 'min', label: 'From the sea pulling back to the first great wave' }
        ] },

        { type: 'cloze', title: 'Deep and shallow',
          prompt: 'Fill each gap with the right word.',
          segments: [
            { t: 'txt', text: 'In deep water a tsunami is often less than 1 m ' },
            { t: 'gap', answer: 'high', alt: ['tall', 'in height'] },
            { t: 'txt', text: ', with a wavelength of 100–700 km. Near the coast, ' },
            { t: 'gap', answer: 'friction' },
            { t: 'txt', text: ' with the seabed slows the front of the wave, so the water piles up and the wave grows to as much as ' },
            { t: 'gap', answer: '30', alt: ['thirty'] },
            { t: 'txt', text: ' m. The first sign is often the sea ' },
            { t: 'gap', answer: 'withdrawing', alt: ['retreating', 'receding', 'going out', 'pulling back', 'drawing back', 'moving back', 'withdraw', 'withdraws'] },
            { t: 'txt', text: ' from the shore — the moment to move inland and uphill.' }
          ] },

        { type: 'sequence', title: 'A tsunami reaches the coast',
          prompt: 'Put these events in the order they happen.',
          items: [
            'The seabed rises or falls in a large undersea earthquake',
            'A long, low wave crosses the deep ocean, unnoticed by ships',
            'Near the coast the wave slows and grows, and the sea withdraws from the shore',
            'The first great wave surges hundreds of metres inland',
            'Several more waves arrive, sometimes many minutes apart'
          ] },

        { type: 'callout', genre: 'keypoint', title: 'The sea pulls back first',
          html: '<p>Surprisingly, the first sign of a tsunami is often the <strong>water withdrawing</strong> ' +
          'from the shore. That is the moment to move to high ground. The first great wave arrives ' +
          '<strong>5 to 30 minutes</strong> later, and several more may follow. In Japan in 2011, many ' +
          'people went back after the first wave to check things out (Chapter 9).</p>' },

        { type: 'heading', text: 'Boxing Day, 2004' },
        { type: 'text', html:
          '<p>Off the north coast of Sumatra, Indonesia, a <strong>magnitude 9.1</strong> earthquake made ' +
          'a section of seabed <strong>over 1,500 km long fall by 15 m</strong>. The tsunami it set off ' +
          'was the main cause of the deaths around the Indian Ocean. The <strong>30 m</strong> wave ' +
          'destroyed luxury resorts and poor fishing villages alike — worst in Aceh (Indonesia), Phuket ' +
          '(Thailand), southern Sri Lanka and Tamil Nadu (India). It swept up to <strong>3 km inland</strong> ' +
          'and destroyed over <strong>140,000 homes</strong>. Twelve hours later it still killed two ' +
          'people in South Africa, <strong>5,000 km</strong> away.</p>' +
          '<p>The Pacific had a tsunami warning system, based in Honolulu, Hawaii. The Indian Ocean had ' +
          'none, and many people on its coasts had little or no experience of tsunamis. A warning ' +
          'system has since been set up there.</p>' },

        { type: 'data', facts: [
          { value: '9.1', label: 'Magnitude of the Sumatra earthquake, 2004' },
          { value: '230,000–245,000', label: 'Deaths', detail: 'Your textbook says 245,000 in 11 countries; your class notes say over 230,000 in 14 countries.' },
          { value: '3', unit: 'km', label: 'How far inland the wave reached in places' },
          { value: '140,000+', label: 'Homes destroyed' }
        ] },

        { type: 'callout', genre: 'didyouknow', title: 'Across a whole ocean',
          html: '<p>Your notes include a map of how long the tsunami from the <strong>Valdivia, Chile, ' +
          'earthquake of 1960</strong> took to cross the Pacific. A tsunami’s impact is limited to the ' +
          'coast, but it can reach the coasts of a whole ocean basin.</p>' },

        { type: 'heading', text: 'Prepare and protect' },
        { type: 'text', html:
          '<p>Your notes list seven ways to reduce the damage a tsunami does. Some work with nature, ' +
          'some are built defences, and some depend on people and planning.</p>' },

        { type: 'classify', title: 'Seven ways to reduce the damage',
          prompt: 'Sort each measure into the kind of approach it is.',
          columns: ['Working with nature', 'Built defences', 'People and planning'],
          items: [
            { text: 'Plant vegetation to absorb the wave’s energy', col: 'Working with nature' },
            { text: 'Let coral reefs develop', col: 'Working with nature' },
            { text: 'Plant large mangrove forests', col: 'Working with nature' },
            { text: 'Build artificial reefs to break the wave earlier', col: 'Built defences' },
            { text: 'Build seawalls', col: 'Built defences' },
            { text: 'Give an early warning to evacuate the coast', col: 'People and planning' },
            { text: 'Plan buildings’ materials and design, and avoid facing them at right angles to the wave', col: 'People and planning' }
          ] },

        { type: 'checkpoint', title: 'Checkpoint — tsunamis', items: [
          { type: 'mcq',
            stem: 'Why can a tsunami pass under a ship in the open ocean without being noticed?',
            teach: 'In deep water it is often under 1 m high, with a wavelength of 100–700 km.',
            options: [
              { text: 'It is often under 1 m high, with a very long wavelength', correct: true, why: 'Correct — the rise is so gentle and spread out that a ship barely feels it.' },
              { text: 'It travels too slowly for the ship to feel any movement', why: 'It travels at 500–950 km/h.' },
              { text: 'The wave only forms once it reaches shallow coastal water', why: 'It forms at the earthquake and crosses the ocean; it only grows tall near the coast.' },
              { text: 'Large ships are far too heavy for the wave to lift them', why: 'Ships do rise and fall — just too gently to notice.' }
            ] },
          { type: 'mcq',
            stem: 'What makes a tsunami grow taller as it reaches the coast?',
            teach: 'Friction with the shallower seabed slows the wave front, so the water piles up.',
            options: [
              { text: 'Friction with the shallow seabed slows the front, so the water piles up', correct: true, why: 'Yes — the wavelength shortens and the height rises.' },
              { text: 'Strong onshore winds push the water higher as it nears the beach', why: 'A tsunami is driven by the earthquake, not the wind.' },
              { text: 'A second earthquake near the shore adds more water to the wave', why: 'One earthquake is enough. The shape of the seabed does the rest.' },
              { text: 'The shallow water warms up in the sun and expands, raising the wave higher', why: 'Temperature plays no part.' }
            ] },
          { type: 'mcq',
            stem: 'In 2004, why did so many people on Indian Ocean coasts die?',
            teach: 'The Indian Ocean had no warning system, and many people had no experience of tsunamis.',
            options: [
              { text: 'There was no warning system, and many had no experience of tsunamis', correct: true, why: 'Correct — the Pacific had a warning system based in Honolulu; the Indian Ocean did not.' },
              { text: 'The earthquake itself flattened every building along the coasts', why: 'Your textbook says the tsunami, not the shaking, was the main cause of death.' },
              { text: 'The wave arrived on every coast before the earthquake could be felt', why: 'The earthquake came first; the wave took minutes to hours to arrive.' },
              { text: 'The coasts had so many seawalls that the water was trapped behind them', why: 'Seawalls were not the problem.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       CHAPTER 6 — Predicting earthquakes and dilation
       ====================================================== */
    {
      id: 'predicting-quakes', num: 6,
      title: 'Predicting Earthquakes',
      subtitle: 'Precursors, the well at Kobe and dilation theory',
      specIds: ['ii'],
      blocks: [
        { type: 'callout', genre: 'speclink', title: 'Where this sits',
          html: '<p>Spec (ii) asks for the <strong>attempts to predict seismic events</strong> — ' +
          '<strong>seismic gap theory</strong> and <strong>dilation</strong>. This chapter covers dilation ' +
          'and the search for warning signs; the next covers seismic gaps.</p>' },

        { type: 'text', html:
          '<p>Despite years of research, accurate prediction is still out of reach. We know the ' +
          '<em>regions</em> where most earthquakes happen, but not <em>when</em> they will happen or ' +
          'how big they will be. Even our knowledge of where is incomplete.</p>' },

        { type: 'callout', genre: 'place', place: 'Maharashtra, India, 1993',
          html: '<p>A magnitude 6.4 earthquake struck a region thought to be tectonically ' +
          '<strong>stable</strong>. No preparation existed, because none was thought to be needed. ' +
          '<strong>25,000 people</strong> died and 50 villages and towns were destroyed. It struck at ' +
          '<strong>4 am</strong>, so most died in their sleep. Poverty meant many of the injured were ' +
          'not treated properly, and disease broke out.</p>' },

        { type: 'text', html:
          '<p>Surprises happen in rich countries too. The Northridge earthquake near Los Angeles ' +
          '(your textbook dates it 1995) was on a <strong>fault no one knew about</strong>, running ' +
          'alongside the San Andreas — arguably the most closely studied fault in the world. Some ' +
          'researchers argue that anything less than a fully accurate prediction of place, time and ' +
          'size would be a waste of effort, and could even be dangerous socially and economically.</p>' },

        { type: 'data', facts: [
          { value: '£80m+', label: 'Japan’s yearly spending on earthquake prediction', detail: 'It has never successfully predicted a quake.' },
          { value: '< 1', unit: 'min', label: 'Warning expected for Tokyo–Yokohama', detail: 'This is detection time, not prediction: the gap between a quake at sea and the shaking reaching the coast.' }
        ] },

        { type: 'heading', text: 'Precursors' },
        { type: 'text', html:
          '<p>Your textbook starts with a classroom. The teacher tells everyone to leave their books ' +
          'at the front, sit at separate desks, take a sheet of lined paper, write their name and the ' +
          'numbers 1 to 10 down the margin, and not talk. Before anyone says it, the class knows a ' +
          'test is coming — every step points to it. That is a <strong>precursor</strong>: something ' +
          'that happens before an event and signals that it is coming.</p>' +
          '<p>If an earthquake is a sudden release of stress that has built up along a fault, then the ' +
          'task is to find and measure the signs of that growing stress.</p>' },

        { type: 'classify', title: 'Measurable or not?',
          prompt: 'Sort each suggested warning sign: one you can measure, or one based on less scientific observation.',
          columns: ['Measurable', 'Less scientific'],
          items: [
            { text: 'Ground rising, sinking or tilting', col: 'Measurable' },
            { text: 'Radon gas levels in well water', col: 'Measurable' },
            { text: 'Strange animal behaviour', col: 'Less scientific' },
            { text: 'Changes in the rock’s electrical resistivity', col: 'Measurable' },
            { text: '“Earthquake weather”', col: 'Less scientific' },
            { text: 'Changes in the speed of seismic waves', col: 'Measurable' }
          ] },

        { type: 'callout', genre: 'howdoweknow', title: 'The well at Kobe',
          html: '<p>In 1995 <em>New Scientist</em> reported on a well <strong>30 km from the epicentre</strong> ' +
          'of the Kobe earthquake. Researchers had monitored the radon gas in its water for months. On ' +
          '<strong>7 January 1995</strong> the radon level surged very high; by <strong>10 January</strong> it ' +
          'had dropped very low. The earthquake struck <strong>one week later</strong>. Was it a precursor? ' +
          'Could a warning system be built on it? Ground changes have also been found in the records ' +
          'after several Japanese earthquakes — but, as your textbook says, after the event is too late.</p>' },

        { type: 'heading', text: 'Dilation theory' },
        { type: 'text', html:
          '<p><strong>Dilation theory</strong> (also called dilatancy) says that as the rocks along a fault ' +
          'become stressed, they <strong>expand (dilate)</strong>, and many microscopic cracks open up. ' +
          'Those cracks change the rock in ways that can be measured — and if a pattern in the changes ' +
          'showed up before earthquakes, it could be used to predict them.</p>' },

        { type: 'match', title: 'What dilation changes',
          prompt: 'Match each change in the stressed rock to how it shows up.',
          pairs: [
            { left: 'Ground deformation', right: 'Land rising, tilting or sinking' },
            { left: 'Gas release', right: 'More radon gas coming out of the ground' },
            { left: 'Groundwater', right: 'Water levels in wells changing' },
            { left: 'Electrical resistivity', right: 'The rock conducting electricity differently' },
            { left: 'Seismic wave speed', right: 'Waves passing through the rock more slowly' }
          ] },

        { type: 'text', html:
          '<p>Temperature, local gravity and magnetism may change too. Ground equipment and satellite ' +
          'images have been used to test these ideas, but <strong>none has yet predicted an earthquake ' +
          'with any accuracy</strong>.</p>' },

        { type: 'cloze', title: 'Dilation in a nutshell',
          prompt: 'Fill each gap with the right word.',
          segments: [
            { t: 'txt', text: 'Stressed rocks along a fault ' },
            { t: 'gap', answer: 'expand', alt: ['dilate', 'swell', 'expands', 'dilates', 'swells', 'widen'] },
            { t: 'txt', text: ' as tiny ' },
            { t: 'gap', answer: 'cracks', alt: ['crack', 'fractures', 'microcracks', 'fissures', 'micro-cracks', 'microfractures'] },
            { t: 'txt', text: ' open up in them. This can release more ' },
            { t: 'gap', answer: 'radon' },
            { t: 'txt', text: ' gas, change well water levels and slow the speed of seismic waves. The theory was tested at ' },
            { t: 'gap', answer: 'Parkfield' },
            { t: 'txt', text: ' in California, but the 2004 earthquake there gave no precursors.' }
          ] },

        { type: 'callout', genre: 'examtip', title: 'Say what is measured',
          html: '<p>The examiner whose comments you will read in the Exam Room looks for one thing on ' +
          'dilation: say that it causes <strong>measurable changes</strong> — gas, water levels, electrical ' +
          'conductivity. Those changes are the whole point: they are what would be used to predict.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — prediction', items: [
          { type: 'mcq',
            stem: 'What is a <em>precursor</em>?',
            teach: 'Something that happens before an event and signals that it is coming.',
            options: [
              { text: 'A sign that happens before an earthquake and signals it is coming', correct: true, why: 'Correct — like the classroom steps that tell you a test is coming.' },
              { text: 'A smaller earthquake that follows a big one, often for weeks after', why: 'That is an aftershock.' },
              { text: 'The point on the surface directly above where the rock breaks', why: 'That is the epicentre.' },
              { text: 'An instrument on the ground that records how strongly it shakes', why: 'That is a seismometer.' }
            ] },
          { type: 'mcq',
            stem: 'According to dilation theory, why might radon gas levels change before an earthquake?',
            teach: 'Stressed rocks expand and microcracks open, which can let more gas escape.',
            options: [
              { text: 'Stressed rocks expand and open microcracks, letting gas out', correct: true, why: 'Yes — that is why radon in well water, as at Kobe, was watched.' },
              { text: 'Magma rises under the fault and gives off gas as it cools', why: 'That is a volcanic warning sign, not dilation.' },
              { text: 'The sea level falls, so gas trapped in the coastal rock can escape', why: 'Sea level is not part of dilation theory.' },
              { text: 'Animals sense danger and dig, disturbing gas in the soil', why: 'Animal behaviour is one of the less scientific signs.' }
            ] },
          { type: 'mcq',
            stem: 'Why is the minute of warning Japan expects for Tokyo not really a prediction?',
            teach: 'It is the time between detecting a quake at sea and the shaking reaching the coast.',
            options: [
              { text: 'It only comes after the earthquake has already started at sea', correct: true, why: 'Correct — it is detection, not prediction.' },
              { text: 'It is a long-term forecast made many years before the earthquake', why: 'A minute is far too short to be a long-range forecast.' },
              { text: 'It is based on watching for strange animal behaviour first', why: 'It is based on instruments detecting the real earthquake.' },
              { text: 'The system only works for volcanoes, not for earthquakes', why: 'It is an earthquake warning.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       CHAPTER 7 — Seismic gap theory
       ====================================================== */
    {
      id: 'seismic-gap', num: 7,
      title: 'Seismic Gap Theory',
      subtitle: 'Loma Prieta, Tokai, the North Anatolian “zip” and the wait at Parkfield',
      specIds: ['ii'],
      blocks: [
        { type: 'keyterms', terms: [
          { term: 'Seismic gap', def: 'A section of an active fault that has not moved for an unusually long time.' },
          { term: 'Seismic gap theory', def: 'Given enough time, all parts of an active fault will move. So a gap where stress has been building is the likeliest place for the next big earthquake.' }
        ] },

        { type: 'text', html:
          '<p>The theory came from work by American and Russian scientists. Where earthquakes are known ' +
          'to happen regularly but recent records show little activity, stress must be building — and ' +
          'an earthquake becomes more and more likely.</p>' },

        { type: 'diagram', id: 'seismic-gap' },

        { type: 'heading', text: 'Loma Prieta, 1989' },
        { type: 'text', html:
          '<p>Before 1989, twenty years of records along the San Andreas Fault showed three quiet ' +
          'sections: one around <strong>San Francisco</strong> in the north, one near <strong>Parkfield</strong> ' +
          'in the south, and one in the <strong>Santa Cruz Mountains</strong> south of San Francisco. The ' +
          'Loma Prieta earthquake and its aftershocks <strong>filled in the Santa Cruz gap</strong>. ' +
          'Ominously, the San Francisco gap remains.</p>' },

        { type: 'callout', genre: 'thinkdiscuss', title: 'Do the critics have a point?',
          html: '<p>Just because one section has not moved, it does not follow that it will move next. ' +
          'The unbroken stretch may be <strong>stronger</strong> than the sections around it, or movement ' +
          'on nearby sections may have <strong>relieved the strain</strong> on it. Which of these would you ' +
          'use to argue against the theory in an exam?</p>' },

        { type: 'callout', genre: 'place', place: 'Tokai, Japan',
          html: '<p>The Tokai region in south-west Japan is a gap that has <strong>not</strong> been filled. ' +
          'By the movement of the sections either side, and by historic intervals, it is overdue. But ' +
          'the magnitude 9 earthquake of 2011 did not happen there — it struck on the ' +
          '<strong>Tohoku</strong> fault, in the north-east.</p>' },

        { type: 'callout', genre: 'place', place: 'The North Anatolian Fault, Turkey',
          html: '<p>Along the north coast of Turkey, a series of earthquakes since 1939 has each struck a ' +
          'little further <strong>west</strong> along the fault — likened to a zip closing. If the pattern ' +
          'holds, the next epicentre lies further west again, putting <strong>Istanbul</strong>, with over ' +
          '<strong>14 million</strong> people, directly in harm’s way.</p>' },

        { type: 'heading', text: 'The Parkfield experiment' },
        { type: 'text', html:
          '<p>After Loma Prieta, Californian scientists decided to catch an earthquake. The hardest part ' +
          'of studying one is knowing when and where it will happen — but medium-sized earthquakes ' +
          'seemed to come regularly at <strong>Parkfield</strong> on the San Andreas Fault: in 1857, 1881, ' +
          '1901, 1922, 1934 and 1966, roughly every 20 years. Laser ranging devices, tiltmeters and ' +
          'seismographs were set up, and ground deformation, electrical resistivity, magnetism, gravity ' +
          'and temperature were monitored without a break — a test of dilation as well as of the gap.</p>' },

        { type: 'sequence', title: 'Waiting at Parkfield',
          prompt: 'Put the Parkfield story in order.',
          items: [
            'Medium earthquakes recorded at Parkfield from 1857 to 1966',
            'After Loma Prieta, scientists fill the area with instruments, expecting a quake within about 5 years',
            'They wait 15 years instead',
            'The 2004 earthquake comes with no precursors',
            'A borehole is drilled several kilometres down to the fault'
          ] },

        { type: 'text', html:
          '<p>The scientists waited not 5 years but <strong>15</strong>. The earthquake came in ' +
          '<strong>2004</strong>, and after a year of analysis they had found no pattern and no precursors. ' +
          'One scientist said, in effect, that it just happened: one moment nothing, the next an ' +
          'earthquake. Some researchers think the data must be gathered nearer the focus, so a borehole ' +
          'has been drilled several kilometres down to the fault, with instruments ready for the next ' +
          'event, 20 or 30 years from now.</p>' },

        { type: 'data', facts: [
          { value: '3', label: 'Quiet sections of the San Andreas before 1989', detail: 'San Francisco, Santa Cruz Mountains, Parkfield.' },
          { value: '15', unit: 'years', label: 'The wait at Parkfield, not the expected 5' },
          { value: '62', unit: '%', label: 'Chance of a magnitude 6.7+ quake in the San Francisco Bay area, 2003–2032', detail: 'USGS. The best science can offer is a probability.' }
        ] },

        { type: 'classify', title: 'Gap or dilation?',
          prompt: 'Sort each statement to the theory it belongs to.',
          columns: ['Seismic gap theory', 'Dilation theory'],
          items: [
            { text: 'All parts of an active fault will move eventually', col: 'Seismic gap theory' },
            { text: 'Stressed rocks expand as microcracks open', col: 'Dilation theory' },
            { text: 'Looks for quiet sections of a fault', col: 'Seismic gap theory' },
            { text: 'Watches radon gas and well water levels', col: 'Dilation theory' },
            { text: 'Loma Prieta filled the Santa Cruz gap', col: 'Seismic gap theory' },
            { text: 'Looks for a fall in seismic wave speed', col: 'Dilation theory' }
          ] },

        { type: 'callout', genre: 'keypoint', title: 'Where, but not when',
          html: '<p>Seismic gap theory can suggest <em>where</em> stress is building. Dilation hoped to say ' +
          '<em>when</em>. So far neither has given an accurate prediction, so the best science can do is a ' +
          'probability — which is why countries must <strong>prepare</strong> instead (Chapter 8).</p>' },

        { type: 'checkpoint', title: 'Checkpoint — seismic gaps', items: [
          { type: 'mcq',
            stem: 'Which gap did the Loma Prieta earthquake of 1989 fill?',
            teach: 'The Santa Cruz Mountains gap. The San Francisco gap remains.',
            options: [
              { text: 'The Santa Cruz Mountains gap', correct: true, why: 'Correct — the quake and its aftershocks filled it in.' },
              { text: 'The San Francisco gap', why: 'That one remains — ominously.' },
              { text: 'The Parkfield gap', why: 'Parkfield’s earthquake came in 2004.' },
              { text: 'The Tokai gap', why: 'Tokai is in Japan, and is still unfilled.' }
            ] },
          { type: 'mcq',
            stem: 'Which is a criticism of seismic gap theory?',
            teach: 'The quiet section may be stronger, or nearby movement may have relieved its strain.',
            options: [
              { text: 'The quiet section may be stronger than the sections around it', correct: true, why: 'Yes — so it may not be the next to move.' },
              { text: 'Faults never move twice in exactly the same place along their length', why: 'Parkfield shows sections of a fault do move again and again.' },
              { text: 'It can only be used for faults that lie under the sea', why: 'Loma Prieta and Parkfield are on land.' },
              { text: 'It only works where radon gas levels are measured as well', why: 'That is dilation theory.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       CHAPTER 8 — Preparing for and responding to earthquakes
       ====================================================== */
    {
      id: 'managing-quakes', num: 8,
      title: 'Predict, Protect, Prepare',
      subtitle: 'How a country gets ready for an earthquake it cannot predict',
      specIds: ['iii'],
      blocks: [
        { type: 'text', html:
          '<p>“Earthquakes do not kill people, falling structures do.” Your textbook says this is not ' +
          'entirely true, but it makes the point: it is often the <strong>built environment</strong> that ' +
          'turns an earthquake into a disaster.</p>' },

        { type: 'heading', text: 'The impacts' },
        { type: 'classify', title: 'Social or environmental?',
          prompt: 'Sort each impact of an earthquake into the right group.',
          columns: ['Social impact', 'Environmental impact'],
          items: [
            { text: 'Death, injury, fear and bereavement', col: 'Social impact' },
            { text: 'Bridges and flyovers collapse', col: 'Social impact' },
            { text: 'Homelessness and refugee camps', col: 'Social impact' },
            { text: 'Loss of jobs as factories close', col: 'Social impact' },
            { text: 'Landslides bury buildings or block drainage', col: 'Environmental impact' },
            { text: 'Liquefaction makes foundations sink', col: 'Environmental impact' },
            { text: 'Tsunamis devastate the coastline', col: 'Environmental impact' }
          ] },

        { type: 'text', html:
          '<p>How bad these impacts are often has less to do with the size of the earthquake than with ' +
          'the <strong>country</strong> it strikes. Countries that are more advanced scientifically and ' +
          'economically are better placed to prepare and respond. Two ideas matter:</p>' },

        { type: 'keyterms', terms: [
          { term: 'Knowledge', def: 'The scientific understanding of what the earthquake hazard is and where it lies.' },
          { term: 'Perception', def: 'How aware people are of the hazard, and how far that awareness leads them to prepare and plan.' }
        ] },

        { type: 'heading', text: 'The three Ps' },
        { type: 'text', html:
          '<p>Managing earthquakes starts before any event, and can be summed up as the three Ps: ' +
          '<strong>Prediction</strong>, <strong>Protection</strong> and <strong>Preparation</strong>.</p>' +
          '<p><strong>Prediction.</strong> As Chapters 6 and 7 showed, no theory yet gives a working ' +
          'prediction. But it is safe to say some places will certainly have big earthquakes, given ' +
          'their setting — California, Alaska, Japan, New Zealand and Italy, for a start.</p>' },

        { type: 'heading', text: 'Protection' },
        { type: 'text', html:
          '<p>Hit-and-miss attempts at earthquake-resistant buildings have been replaced by scientific ' +
          'design and testing, using computer modelling such as <strong>Building Information Modelling ' +
          '(BIM)</strong>. Each earthquake that is measured adds to what engineers know. Designs are tested ' +
          '“to destruction” on screen and on real <strong>shake tables</strong> — on 17 August 2013, ' +
          'researchers at the University of California, San Diego shook a four-storey wooden building ' +
          'on the world’s largest outdoor shake table until it collapsed.</p>' },

        { type: 'steps', items: [
          '<strong>Base isolation.</strong> The building is separated from its foundation and sits on bearings ' +
          'of rubber and lead. In an earthquake the foundation moves but the building above does not.',
          '<strong>An air cushion.</strong> Japanese engineers have gone further: sensors detect the shaking, ' +
          'a compressor forces air between building and foundation, and in under a second the building is ' +
          'lifted <strong>3 cm</strong>. Afterwards it settles back down.',
          '<strong>Land-use zoning.</strong> Avoid building on low-lying coasts where tsunamis are a threat, and ' +
          'on loose ground that may liquefy and amplify the shaking.'
        ] },

        { type: 'heading', text: 'Preparation — getting people ready' },
        { type: 'text', html:
          '<p>Preparation and perception go hand in hand. Regular <strong>drills</strong> teach the public and ' +
          'the emergency services what to do. Japanese and American children learn “Duck and Cover” from ' +
          'an early age. California runs online simulation events; Japan has an earthquake drill on ' +
          '<strong>1 September</strong> and a national tsunami drill in November. Emergency services and the ' +
          'military draw up plans with other authorities, so the response is co-ordinated.</p>' +
          '<p>Families make their own homes safer and keep an <strong>emergency kit</strong> that lets them ' +
          'manage on their own for up to <strong>72 hours</strong>.</p>' },

        { type: 'match', title: 'Safety advice',
          prompt: 'Match each situation to the advice given to residents.',
          pairs: [
            { left: 'Before: in the kitchen cupboard', right: '12 litres of water per person, canned food and a first aid kit' },
            { left: 'When the shaking begins indoors', right: 'Drop, take cover under a table, protect your head and hold on' },
            { left: 'If you are in bed', right: 'Stay there and protect your head with a pillow' },
            { left: 'If you are outdoors', right: 'Find a clear spot away from buildings, trees and power lines' },
            { left: 'If you are driving', right: 'Pull over somewhere clear and stay in the car' },
            { left: 'Afterwards', right: 'Listen to local radio and ignore rumours' }
          ] },

        { type: 'classify', title: 'Which P?',
          prompt: 'Sort each measure into Prediction, Protection or Preparation.',
          columns: ['Prediction', 'Protection', 'Preparation'],
          items: [
            { text: 'Watching radon levels in well water', col: 'Prediction' },
            { text: 'Mapping quiet sections of a fault', col: 'Prediction' },
            { text: 'Base isolation on rubber and lead bearings', col: 'Protection' },
            { text: 'Not building on reclaimed land', col: 'Protection' },
            { text: 'A national drill on 1 September', col: 'Preparation' },
            { text: 'A 72-hour emergency kit at home', col: 'Preparation' }
          ] },

        { type: 'callout', genre: 'didyouknow', title: 'A much smaller earthquake',
          html: '<p>Your revision book points to <strong>Haiti, 2010</strong>, where a much smaller earthquake ' +
          'than Tohoku killed over <strong>250,000</strong> people, many in buildings that pancaked. It ' +
          'suggests comparing it with Japan to see how far preparation decides the death toll.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — the three Ps', items: [
          { type: 'mcq',
            stem: 'How does base isolation protect a building?',
            teach: 'The building sits on bearings, so the foundation can move without moving the building.',
            options: [
              { text: 'It separates the building from its foundation on bearings', correct: true, why: 'Correct — rubber and lead bearings let the ground move beneath it.' },
              { text: 'It digs the foundations deeper into bedrock', why: 'Deeper foundations help on liquefiable ground, but that is not base isolation.' },
              { text: 'It makes the building much heavier so the shaking cannot move it', why: 'Heavy buildings, especially heavy roofs, are more dangerous.' },
              { text: 'It warns people to leave before the quake', why: 'That is preparation, not protection.' }
            ] },
          { type: 'mcq',
            stem: 'What is the difference between <em>knowledge</em> and <em>perception</em> of a hazard?',
            teach: 'Knowledge is the science of the hazard; perception is people’s awareness and whether it leads to action.',
            options: [
              { text: 'Knowledge is the science; perception is awareness that leads to action', correct: true, why: 'Yes — a country can have the knowledge, but people must perceive the risk to prepare.' },
              { text: 'They mean the same thing', why: 'Your textbook treats them as two separate ideas.' },
              { text: 'Knowledge is what the public believes; perception is what scientists measure', why: 'It is the other way round.' },
              { text: 'Perception is the magnitude of the earthquake', why: 'Magnitude is measured on the Richter scale.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       CHAPTER 9 — Case study: Tohoku, Japan, 2011
       ====================================================== */
    {
      id: 'tohoku', num: 9,
      title: 'Case Study: Tohoku, Japan, 2011',
      subtitle: 'A small-scale study of how a country prepares for and responds to an earthquake',
      specIds: ['iii'],
      blocks: [
        { type: 'callout', genre: 'speclink', title: 'Your case study',
          html: '<p>Spec (iii) asks you to <strong>evaluate</strong> how a country prepares for and responds ' +
          'to seismic activity, using a small-scale case study. Evaluate means weighing strengths ' +
          '<em>and</em> weaknesses and reaching a judgement — this chapter gives you both sides.</p>' },

        { type: 'data', facts: [
          { value: '9.0', label: 'Magnitude, Friday 11 March 2011, 2.46 pm' },
          { value: '72', unit: 'km', label: 'Epicentre off the east coast of Honshu', detail: 'Shallow focus, 24 km down.' },
          { value: '6', unit: 'min', label: 'Length of the shaking — unusually long' },
          { value: '30', unit: 'm', label: 'Height of the tsunami waves', detail: 'They reached the coast within an hour.' },
          { value: '16,000+', label: 'Deaths', detail: 'Textbook: 16,000, with over 2,000 still missing five years on. Revision book: 19,781 dead or missing.' },
          { value: 'US$360bn', label: 'Estimated total cost', detail: 'Over 47,000 buildings destroyed and 144,000 damaged.' }
        ] },

        { type: 'text', html:
          '<p>Here the <strong>Pacific Plate subducts beneath the overriding plate</strong> (your textbook ' +
          'calls it the Eurasian Plate; your revision book’s map shows the North American Plate). ' +
          'Centuries of stress built up between them was released at once. Japan sits where the ' +
          'Pacific, Philippine and Eurasian Plates meet.</p>' },

        { type: 'heading', text: 'Why Japan prepares' },
        { type: 'text', html:
          '<p>For a century Japan’s thinking has been shaped by <strong>1 September 1923</strong>, when the ' +
          'Great Kanto Earthquake devastated Tokyo and Yokohama and killed over 140,000 people. The date ' +
          'is marked every year by a national evacuation and response drill. Japan set out to map and ' +
          'understand its geology so it could predict the next big earthquake — yet despite decades of ' +
          'funding it has never predicted one accurately enough to be worthwhile.</p>' +
          '<ul>' +
          '<li>Its disaster policy rests on a report published in <strong>1963</strong> and updated every ' +
          'year with the lessons of each new event.</li>' +
          '<li>The aim is <strong>Disaster Risk Reduction (DRR)</strong>, and the government treats the cost ' +
          'of planning as an <strong>investment</strong>, not a cost.</li>' +
          '<li>Rebuilding follows <strong>“build back better”</strong> — <em>creative reconstruction</em>, not ' +
          'just putting back what was there.</li>' +
          '<li>Kobe’s <strong>Disaster Reduction and Human Renovation Institution (DRI)</strong> researches ' +
          'earthquakes and trains people in DRR; the UN’s 2010 “Making Cities Resilient” campaign used ' +
          'it as its model.</li>' +
          '</ul>' },

        { type: 'sequence', title: 'Japan’s building codes',
          prompt: 'Put the steps in the story of Japan’s building codes in order.',
          items: [
            '1950: the kyu-taishin codes are enforced across the whole country',
            '1978: a magnitude 7.4 earthquake strikes',
            '1981: stricter shin-taishin codes are introduced',
            '1995: the Kobe earthquake tests the new codes — some buildings fail',
            'After Kobe: rebuilt homes and offices get deeper foundations, shock absorbers, fireproof materials',
            '2007: independent double-checking of new buildings after falsified safety data'
          ] },

        { type: 'callout', genre: 'examtip', title: '1981, not 1991',
          html: '<p>The model Tohoku answer in your pupil copy dates the stricter codes to 1991. Your textbook ' +
          'and revision book both say <strong>1981</strong>. Use 1981.</p>' },

        { type: 'heading', text: 'Planning for the next one' },
        { type: 'text', html:
          '<p>Japan now plans for two scenarios: a <strong>Tokyo Inland Earthquake (TIE)</strong>, with an ' +
          'epicentre under land, and a <strong>Nankai Trough Earthquake (NTE)</strong> offshore along the ' +
          'deep trench off the south-east coast. The TIE plan, running from 2014 to 2024, aims to ' +
          '<strong>halve</strong> the estimated 23,000 deaths and 610,000 destroyed or burned buildings — for ' +
          'example by reinforcing housing (79% in 2008, aiming for 95% by 2020).</p>' },

        { type: 'heading', text: 'The warnings' },
        { type: 'text', html:
          '<p>Two warnings were needed. The <strong>earthquake warning</strong> went out just ' +
          '<strong>8 seconds</strong> after the first wave was detected, to 124 television stations; it ' +
          'automatically stopped bullet trains and lifts, and Tokyo had <strong>one minute’s</strong> warning ' +
          'before the strong shaking. Some people got text alerts on their phones.</p>' +
          '<p>The <strong>tsunami warning</strong> came 3 minutes after the quake, giving coastal residents ' +
          '20–40 minutes to leave. It went out on television, radio and loudspeakers, and firemen drove ' +
          'round sending people to high ground. But power cuts knocked out some television and radio, so ' +
          'many never heard it. The first estimates of the wave were only <strong>3–4 m</strong>, because the ' +
          'first estimate of the quake was too low (about magnitude 7.8) — so many people believed the sea ' +
          'walls would protect them. By the time the warning was raised, many had no time left. As one ' +
          'official put it, the waves were bigger than expected and many went back after the first wave.</p>' },

        { type: 'heading', text: 'The impacts and the response' },
        { type: 'text', html:
          '<ul>' +
          '<li>The 30 m waves swept over and destroyed the tsunami sea walls. <strong>94.5%</strong> of the ' +
          'deaths were caused by the tsunami.</li>' +
          '<li>The building codes worked. No buildings collapsed in Tokyo; only about <strong>250 deaths</strong> ' +
          '(1.3%) came from buildings falling, and only 18,000 of 125,000 buildings destroyed (14%) were lost ' +
          'to shaking or liquefaction.</li>' +
          '<li>The government declared an emergency, mobilised over <strong>100,000</strong> troops and kept ' +
          'the main highways for emergency traffic. <strong>91</strong> countries offered aid. Within a week ' +
          'motorways had reopened and new homes were being built.</li>' +
          '<li>Twitter and other social media spread updates faster than the traditional media, and ' +
          'medical care moved from injuries to psychological support.</li>' +
          '<li>Over 40% of Japan’s nuclear power was shut down; there were power cuts across the country, ' +
          'and factories such as Toyota and Sony stopped production.</li>' +
          '</ul>' },

        { type: 'callout', genre: 'place', place: 'Fukushima nuclear power plant',
          html: '<p>The tsunami caused the plant’s cooling system to fail. The reactors overheated and ' +
          'explosions released radioactivity. A <strong>20 km</strong> evacuation zone was set up and ' +
          '<strong>80,000</strong> people were evacuated; <strong>136,000</strong> living 20–30 km away were ' +
          'told to stay indoors. It took <strong>6 months</strong> and 3,000 workers to contain the meltdown. ' +
          'Radiation in eastern Fukushima Prefecture is 15 times higher than before, fish such as cod and ' +
          'sole were thought inedible until at least 2021, and the area by the plant may stay hazardous ' +
          'for up to 30 years.</p>' },

        { type: 'heading', text: 'What changed after 2011' },
        { type: 'text', html:
          '<ul>' +
          '<li>Warnings now go to <strong>every mobile phone</strong> in the area, by email and on local radio. ' +
          'Broadcasters are told to sound urgent. One channel warns in English, Chinese and Korean, after ' +
          '18 foreign nationals died.</li>' +
          '<li>A simpler message: get away from the sea and on to higher ground. Ships in harbour head ' +
          'out to deeper water.</li>' +
          '<li>The Promotion of Tsunami Countermeasures Act made <strong>5 November</strong> Tsunami ' +
          'Preparedness Day, with drills run by local government and companies.</li>' +
          '<li>Two terms were made clear: <strong>evacuation sites</strong> for immediate escape, and ' +
          '<strong>evacuation shelters</strong> such as schools for longer stays.</li>' +
          '<li>The earthquake was measured more precisely than any before it, improving earthquake ' +
          'models in Japan and beyond.</li>' +
          '</ul>' },

        { type: 'match', title: 'Site or shelter?',
          prompt: 'Match each term from Japan’s tsunami planning to its meaning.',
          pairs: [
            { left: 'Evacuation site', right: 'A place for immediate escape from the tsunami' },
            { left: 'Evacuation shelter', right: 'A school or community centre for a longer stay afterwards' },
            { left: 'Tsunami Preparedness Day', right: '5 November, with drills across Japan' },
            { left: 'National earthquake drill', right: '1 September, remembering the Great Kanto Earthquake' },
            { left: 'Build back better', right: 'Rebuilding with proven technology, not just as before' }
          ] },

        { type: 'heading', text: 'The sea-wall debate' },
        { type: 'text', html:
          '<p>Before 2011 about <strong>40%</strong> of the vulnerable coast had sea walls, some up to 12 m ' +
          'high. The Kamaishi breakwater, finished in 2009 after 30 years, was in the Guinness World Records ' +
          'as the world’s deepest. It collapsed, and Kamaishi was devastated; nearly <strong>90%</strong> of ' +
          'the sea walls on the north-east coast were damaged. The wall at <strong>Fudai</strong> did save its ' +
          'village.</p>' +
          '<p>Japan now plans a <strong>$6.8 billion</strong> wall linking 440 sections into one ' +
          '<strong>400 km</strong> wall, over 12 m high in places. Critics worry it will disrupt marine ' +
          'ecosystems and harm local fisheries, and doubt such walls work.</p>' },

        { type: 'classify', title: 'Strength or weakness?',
          prompt: 'Sort each point about Japan’s preparation and response.',
          columns: ['Strength', 'Weakness'],
          items: [
            { text: 'Only about 250 deaths from collapsing buildings', col: 'Strength' },
            { text: 'Bullet trains stopped automatically by the early warning', col: 'Strength' },
            { text: 'Motorways reopened within a week', col: 'Strength' },
            { text: 'The first tsunami estimate was only 3–4 m', col: 'Weakness' },
            { text: '20–30% of buildings still only meet the old kyu-taishin codes', col: 'Weakness' },
            { text: 'Power cuts stopped many people hearing the tsunami warning', col: 'Weakness' },
            { text: 'Ceilings fell even in shin-taishin buildings', col: 'Weakness' },
            { text: 'A 20 km zone evacuated 80,000 people from around Fukushima', col: 'Strength' }
          ] },

        { type: 'cloze', title: 'The verdict',
          prompt: 'Fill each gap to complete the judgement from your revision book.',
          segments: [
            { t: 'txt', text: 'The building ' },
            { t: 'gap', answer: 'codes', alt: ['code', 'regulations'] },
            { t: 'txt', text: ' undoubtedly reduced the death toll, and damage from shaking and liquefaction was minimal. But despite the investment in sea ' },
            { t: 'gap', answer: 'walls', alt: ['wall', 'sea walls', 'seawalls'] },
            { t: 'txt', text: ', flawed ' },
            { t: 'gap', answer: 'warnings', alt: ['warning'] },
            { t: 'txt', text: ' meant the tsunami had a devastating impact: ' },
            { t: 'gap', answer: '94.5' },
            { t: 'txt', text: '% of the deaths were caused by it.' }
          ] },

        { type: 'callout', genre: 'keypoint', title: 'Reaching a judgement',
          html: '<p>Your revision book concludes that, given the scale of a magnitude 9.0 earthquake, the ' +
          'Japanese response was <strong>good</strong>: early rescue and nuclear containment saved many lives, ' +
          'and huge sums went into new defences. But it was <strong>not perfect</strong>: doubts about the new ' +
          'sea walls and the lasting contamination remain. An 18-mark answer needs a judgement like this.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — Tohoku', items: [
          { type: 'mcq',
            stem: 'What caused most of the deaths in 2011?',
            teach: '94.5% of the deaths were caused by the tsunami.',
            options: [
              { text: 'The tsunami', correct: true, why: 'Correct — 94.5% of the deaths.' },
              { text: 'Collapsing buildings', why: 'Only about 250 deaths (1.3%) — the building codes worked.' },
              { text: 'Radiation from Fukushima', why: 'The meltdown was serious, but it did not cause most deaths.' },
              { text: 'Fires', why: 'Your sources give the tsunami as the main cause.' }
            ] },
          { type: 'mcq',
            stem: 'Why did many people not leave the coast in time?',
            teach: 'The first estimate of the wave was too low, and power cuts stopped the warnings reaching some.',
            options: [
              { text: 'The first wave estimate was 3–4 m, so they trusted the sea walls', correct: true, why: 'Yes — and power cuts meant some never heard the warning at all.' },
              { text: 'No tsunami warning was ever issued to the towns on the coast', why: 'A warning went out 3 minutes after the quake.' },
              { text: 'The tsunami arrived on the coast before the shaking had even started', why: 'The shaking came first; the waves took up to an hour.' },
              { text: 'There was no high ground anywhere near the coastal towns', why: 'Firemen were sending people to high ground.' }
            ] },
          { type: 'mcq',
            stem: 'Which is a criticism of Japan’s new $6.8 billion sea wall?',
            teach: 'Its effectiveness is doubted, and it may harm marine ecosystems and fisheries.',
            options: [
              { text: 'It may disrupt marine ecosystems and local fisheries', correct: true, why: 'Correct — and nearly 90% of the old walls on the north-east coast were damaged.' },
              { text: 'It is lower than the old walls it replaced', why: 'It will stand over 12 m in places.' },
              { text: 'It only protects Tokyo and not the towns of the north-east coast', why: 'It will run for 400 km along the coast.' },
              { text: 'No sea wall has ever protected any village in Japan', why: 'The wall at Fudai did protect its village.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       CHAPTER 10 — EXAM ROOM
       ====================================================== */
    {
      id: 'seismic-exam', num: 10,
      title: 'The Exam Room',
      subtitle: 'A real answer to mark, and four questions to write yourself',
      specIds: ['i', 'ii', 'iii'],
      blocks: [
        { type: 'text', html:
          '<p>All three statements are examined as extended answers: 7, 8 and 9 marks for (i) and ' +
          '(ii), and 18 marks for the case study in (iii). Start by marking a real answer, then ' +
          'write your own.</p>' },

        { type: 'marker',
          qid: 'm-seis-gap9',
          scriptLabel: 'A candidate\'s answer, published with the examiner\'s comments',
          question: 'Explain seismic gap theory and dilation in the context of seismic events. <strong>[9]</strong>',
          marks: 9,
          intro: 'This answer is reproduced exactly as it appears in your booklet, spelling ' +
            'included. Read it, decide which level it reaches and what mark you would give, ' +
            'then compare with the examiner.',
          answer:
            '<p>The seismic gap theory and dilation theory allow for prediction of when and where seismic activity such as earthquakes will take place. Knowing when and where seismic activity will occur allows for preparations to be put in place to reduce the negative impacts that will occur.</p>' +
            '<p>The seismic gap theory is based on the assumption that all parts of a fault will move eventually, meaning that an area of the fault which hasn\'t had any seismic activity in a significantly long time will be the next area for seismic activity to take place. Critics of the theory have argued that the area that hasn\'t had any activity may be stronger and the activity along other areas has reduced tension in this area which has not moved. In Japan, scientists predicted the next seismic activity would occur in Tokai due to the seismic gap theory but the next seismic activity was at Tohoku with no precursor.</p>' +
            '<p>The dilation theory is based on the principal that where seismic activity is likely to occur next this area will be under pressure. The pressure in the area causes cracks in rocks to expand resulting in the rocks expanding (dilating.) Using this theory, identifying areas where rocks have dilated along the fault will be where the next seismic event occurs. This theory was used for Loma Prieto, scientists predicted the next activity here would be in 5 years but no activity occurred until 15 years later in 2004 with no precursors. Although often unsuccessful when the two theories predict where the next seismic activity will be it does have potential to save lives as government can be prepared.</p>',
          bands: [
            { band: 'Level 1', range: 'Lowest marks', descriptor: 'Limited. One concept only, or both mentioned with little explanation and little use of terminology.' },
            { band: 'Level 2', range: 'Middle marks', descriptor: 'Sound. Both concepts are addressed and at least one is soundly explained, but the use of terminology is restricted.' },
            { band: 'Level 3', range: 'Highest marks', descriptor: 'Excellent. Both concepts well explained in the context of plate margins and stress, with the measurable changes of dilation and good terminology.' }
          ],
          verdict: {
            by: 'examiner',
            band: 'Level 2', mark: '6',
            commentary:
              '<p>The examiner\'s comments, as printed in your booklet:</p>' +
              '<p>Both concepts are addressed and one at least has a sound explanation of the approach and its relevance. The use of terminology may be restricted.</p>' +
              '<p>This question addresses Section 3 (ii) of the specification, \'demonstrate knowledge and understanding of the attempts to predict seismic events – seismic gap theory and dilation\'.</p>' +
              '<p>This context is readily and accurately identified by the candidate in the introductory two sentences and the response addresses both of the techniques required. In the description of seismic gap theory faults and activity are discussed though the plate margin context and the concepts of building and relieving of stress (compression or tension forces) are not developed.</p>' +
              '<p><em>Booklet note: need to mention pressure build up between plate margins as energy has not been released from the plate margins in a long period of time therefore large amount of stress and pressure build up.</em></p>' +
              '<p>While not required the candidate provides an exemplar which can help to demonstrate their understanding. The 1995 Kobe earthquake would be a more relevant event in this case.</p>' +
              '<p>On dilation theory the initial concept of pressure leading to expansion of cracks in rocks is accurately noted, though the context of plate margins is again assumed rather than stated.</p>' +
              '<p><em>Booklet note: …and rocks expand along the fault line as a result.</em></p>' +
              '<p>The answer does not elaborate the idea that such dilation causes measureable changes in the stressed rocks (gas emission, water level, electrical conductivity etc.); as these are the context for prediction this is a significant omission.</p>' +
              '<p>While the Loma Prieta example can be very useful in both seismic gap theory and dilation explanation it has not been fully developed here.</p>' +
              '<p>These limitations thereby confine this response to Level 2, \'both concepts are addressed\' while it lacks the \'well explained\' of a Level 3 response and terminology is \'restricted\'. Award Level 2: 6/9 marks</p>',
            caveat: 'The level names and the Level 2 wording are the examiner\'s; the short ' +
              'descriptions of Levels 1 and 3 are our summary of what the comments reward, because ' +
              'no full mark ranges are printed in your sources. Two slips in the answer are left as ' +
              'written: the 5-year wait and 2004 earthquake belong to Parkfield, not Loma Prieta.',
            tip: { title: 'How to turn 6 into 9',
              html: '<p>Take the examiner\'s three hints. Put both theories <strong>at the plate margin</strong>, ' +
                'with stress building because it has not been released. Say what dilation ' +
                '<strong>changes that can be measured</strong> — radon gas, well water levels, electrical ' +
                'conductivity, wave speed. And develop the example properly: Loma Prieta filling the Santa ' +
                'Cruz gap (Chapter 7), the Kobe well (Chapter 6), or Parkfield\'s 15-year wait.</p>' }
          }
        },

        { type: 'examq',
          qid: 'q-seis-waves7',
          source: 'Exam question in your textbook, p63',
          question: 'With reference to the nature of seismic events distinguish between P, S and L waves.',
          marks: 7,
          plan: [
            'All three waves start at the focus when stress is released…',
            'P waves are primary waves that push and pull…',
            'S waves are secondary waves that shake from side to side…',
            'L waves travel along the surface…',
            'So P waves arrive first and L waves do the most damage, because…'
          ],
          schemeNote: 'No official mark scheme is printed with this question. These points come from Chapter 2. "Distinguish" means you must show how the three differ, not just describe each one.',
          scheme: [
            { point: 'Context: energy released at the focus travels out as seismic waves' },
            { point: 'P waves: push-pull (compression), fastest, arrive first, travel through solids and liquids' },
            { point: 'S waves: side to side (shear), slower, arrive second, travel through solids only' },
            { point: 'L waves: travel along the surface, slowest, arrive last' },
            { point: 'L waves do the most damage (Love and Rayleigh waves)' },
            { point: 'Direct comparison words throughout: faster than, unlike, whereas' }
          ],
          model: '<p>When stress along a fault is released, energy travels out from the focus ' +
            'as three kinds of seismic wave. <mark>P (primary) waves push and pull the rock in ' +
            'the direction they travel</mark>, like a compressing spring; <mark>they are the ' +
            'fastest and arrive first</mark>, and they can pass through solids and liquids.</p>' +
            '<p><mark>S (secondary) waves, unlike P waves, shake the rock from side to side</mark>, ' +
            'at right angles to their direction of travel. <mark>They are slower, so they arrive ' +
            'second</mark>, and they can only travel through solids.</p>' +
            '<p>Whereas P and S waves travel through the body of the Earth, <mark>L waves travel ' +
            'along the surface</mark>. <mark>They are the slowest and arrive last, but they do the ' +
            'most damage</mark>, rolling and twisting the ground as Love and Rayleigh waves.</p>',
          modelNote: 'Written for this site from Chapter 2 and your textbook, p46.',
          examiner: 'Seven marks for three waves means comparison earns the marks. Every sentence ' +
            'should set one wave against another — speed, motion, what it travels through, damage.'
        },

        { type: 'examq',
          qid: 'q-seis-predict8',
          source: 'Exam question in your textbook, p63',
          question: 'Explain how seismic gap theory and dilation have been used to attempt to predict seismic events.',
          marks: 8,
          plan: [
            'Seismic gap theory says that all parts of an active fault will move…',
            'It was used on the San Andreas Fault, where…',
            'Its critics argue…',
            'Dilation theory says stressed rocks expand as microcracks open, which changes…',
            'It was tested at Kobe and Parkfield, where…',
            'Neither has yet produced an accurate prediction, so…'
          ],
          schemeNote: 'No official mark scheme is printed with this question. These points come from Chapters 6 and 7 and the examiner\'s comments on the 9-mark answer above.',
          scheme: [
            { point: 'Seismic gap explained: quiet sections of an active fault where stress builds' },
            { point: 'Plate margin context: stress builds because it has not been released' },
            { point: 'Use of the gap theory: Loma Prieta filled the Santa Cruz gap, 1989; San Francisco gap remains' },
            { point: 'Limits of the gap theory: stronger sections; Tokai unfilled while Tohoku struck' },
            { point: 'Dilation explained: rocks expand as microcracks open' },
            { point: 'Measurable changes named: radon, well water, resistivity, wave speed, ground tilt' },
            { point: 'Use of dilation: the Kobe well; Parkfield — 15 years, no precursors' }
          ],
          model: '<p><mark>Seismic gap theory assumes that, given time, every part of an active ' +
            'fault will move</mark>. Along a plate margin, a section that has not moved for an ' +
            'unusually long time is storing stress, so it is the likeliest place for the next ' +
            'earthquake. On the San Andreas Fault, twenty years of records showed three quiet ' +
            'sections, and in 1989 <mark>the Loma Prieta earthquake filled the Santa Cruz ' +
            'gap</mark>, leaving the San Francisco gap still open. But <mark>a quiet section may ' +
            'simply be stronger</mark>: Japan\'s overdue Tokai gap is still unfilled, while the ' +
            '2011 earthquake struck at Tohoku.</p>' +
            '<p><mark>Dilation theory says that stressed rocks along a fault expand as microscopic ' +
            'cracks open</mark>, and <mark>these cracks cause measurable changes: more radon gas, ' +
            'changing well water levels, altered electrical resistivity and slower seismic ' +
            'waves</mark>. At Kobe in 1995, radon in a well 30 km from the epicentre surged and ' +
            'fell in the week before the earthquake. <mark>At Parkfield, scientists monitored ' +
            'the fault for 15 years, but the 2004 earthquake gave no precursors</mark>. Neither ' +
            'theory has yet given an accurate prediction, so the best available is a probability, ' +
            'such as the USGS 62% chance of a magnitude 6.7+ quake in the Bay Area by 2032.</p>',
          modelNote: 'Written for this site from Chapters 6 and 7, your textbook (pp52–55) and your revision book (pp24–25).',
          examiner: 'The examiner on the 9-mark version wanted two things this model does: the ' +
            'plate-margin stress context, and the measurable changes that dilation produces.'
        },

        { type: 'examq',
          qid: 'q-seis-resourceA9',
          source: 'Exam question in your textbook, p63',
          question: 'Study Resource A which shows a model used in Japan to plan for a tsunami in a coastal town. Describe and explain how the different elements of the plan relate to the hazard posed by a tsunami.',
          marks: 9,
          resource: {
            label: 'Resource A: Tsunami response plan',
            html: '<p>Resource A is a drawn plan of a coastal town. The sea and the coastline run along ' +
              'the bottom, with a <strong>breakwater</strong> at each end of the shore. Houses and roads ' +
              'cover the town, with some tall buildings near the coast. <strong>High ground</strong> rises ' +
              'at the east end.</p>' +
              '<p>The plan\'s key shows:</p>' +
              '<ul>' +
              '<li>a red line marking the <strong>tsunami hazard area</strong> along the coastal strip;</li>' +
              '<li>a dotted line marking the <strong>recommended evacuation area</strong>;</li>' +
              '<li><strong>fast evacuation areas</strong> (light blue) and <strong>slow evacuation areas</strong> (dark blue) inside the hazard area;</li>' +
              '<li>yellow arrows for the <strong>direction of evacuation</strong>, inland and up to the high ground;</li>' +
              '<li><strong>evacuation routes</strong>: main roads and paths;</li>' +
              '<li>yellow circles for <strong>evacuation target points</strong>.</li>' +
              '</ul>' +
              '<p>Labels on the plan: <strong>Evacuation shelter</strong> (top left, inland); ' +
              '<strong>Evacuation site</strong> (a tall building near the shore); ' +
              '<strong>Evacuating sea side is prohibited</strong> (with a no-entry sign near the coast); ' +
              '<strong>High ground</strong>; <strong>Coastline</strong>; <strong>Breakwater</strong>.</p>'
          },
          plan: [
            'The red line marks the area a tsunami could reach, because…',
            'Breakwaters on the coast are there to…',
            'The arrows send people inland and to high ground, because…',
            'Evacuation sites near the shore are tall buildings, because…',
            'Fast and slow areas differ because…',
            'Shelters inland are for…'
          ],
          schemeNote: 'No official mark scheme is printed with this question. These points link each element of Resource A to the tsunami behaviour in Chapter 5 and Japan\'s planning in Chapter 9.',
          scheme: [
            { point: 'Hazard area: the coastal strip the waves could reach; waves can surge hundreds of metres inland' },
            { point: 'Breakwaters: built defences to break or reduce the wave, but they can be overtopped' },
            { point: 'Direction of evacuation: away from the sea and up to high ground — the simple post-2011 message' },
            { point: 'Seaward evacuation prohibited: waves come from the sea; the sea may withdraw first, drawing people out' },
            { point: 'Evacuation sites: tall buildings near the shore for immediate escape when time is short (5–30 minutes)' },
            { point: 'Fast and slow areas: how quickly people can reach safety decides where they should go' },
            { point: 'Evacuation shelters: schools or community centres inland for a longer stay afterwards' },
            { point: 'Explains with tsunami behaviour: several waves, so people must not go back after the first' }
          ],
          model: '<p>The <mark>red line marks the tsunami hazard area</mark>, the coastal strip a ' +
            'wave could reach. This matters because <mark>a tsunami can surge hundreds of metres ' +
            'inland</mark>, so everyone inside the line must move. The <mark>breakwaters</mark> at ' +
            'each end of the shore aim to break the wave\'s energy before it reaches the town, ' +
            'although in 2011 the 30 m waves swept over Japan\'s sea walls.</p>' +
            '<p>The <mark>yellow arrows point inland and up to the high ground</mark>, matching ' +
            'Japan\'s simple message since 2011: get away from the sea and on to higher ground. ' +
            '<mark>Evacuating towards the sea is prohibited</mark> because the waves come from the ' +
            'sea, and the water may first withdraw, tempting people on to the beach.</p>' +
            '<p>The first wave may arrive only 5–30 minutes after the sea withdraws, so not ' +
            'everyone can reach high ground. That is why <mark>tall evacuation sites stand near ' +
            'the shore</mark> for immediate escape, and why the plan separates <mark>fast and slow ' +
            'evacuation areas</mark>. Finally, the <mark>evacuation shelter inland</mark> is for ' +
            'longer stays, because several waves may follow and homes may be destroyed.</p>',
          modelNote: 'Written for this site from Resource A, your textbook (pp51–52 and 61–62) and Chapter 9.',
          examiner: 'The question asks you to <em>relate</em> each element to the hazard. Every ' +
            'element you name needs a "because" that uses how a tsunami behaves.'
        },

        { type: 'examq',
          qid: 'q-seis-tohoku18',
          source: 'The case study question answered in your booklet',
          question: 'With reference to a small scale study of seismic activity, describe and evaluate preparations for and responses to the seismic event.',
          marks: 18,
          plan: [
            'The Tohoku earthquake struck off north-east Japan on 11 March 2011…',
            'Japan prepared with strict building codes…',
            'This preparation worked because… However…',
            'Japan also prepared for tsunamis with sea walls…',
            'However, the tsunami…',
            'The response to the Fukushima meltdown…',
            'The long-term response is a new sea wall, but…',
            'Overall…'
          ],
          schemeNote: 'No official mark scheme is printed for this question. These points follow the answer in your booklet and your revision book\'s evaluation, with two figures corrected against your textbook.',
          scheme: [
            { point: 'Context: magnitude 9.0, 11 March 2011, Pacific Plate subducting, 30 m tsunami' },
            { point: 'Building codes described: kyu-taishin 1950, shin-taishin 1981, Kobe 1995 as a test' },
            { point: 'Building codes evaluated: about 250 deaths from collapse; but ceilings fell and 20–30% of buildings meet only the old code' },
            { point: 'Sea walls described: 40% of vulnerable coast, up to 12 m; Kamaishi breakwater' },
            { point: 'Sea walls evaluated: 94.5% of deaths from the tsunami; 3–4 m estimate; walls overtopped' },
            { point: 'Response described: Fukushima 20 km zone, 80,000 evacuated; 100,000 troops; warnings' },
            { point: 'Response evaluated: meltdown contained in 6 months, but radiation and food concerns' },
            { point: 'Long-term response: $6.8bn, 400 km wall; Fudai against Kamaishi; ecosystem and fishery concerns' },
            { point: 'An overall judgement weighing preparation against response' }
          ],
          model: '<p>The Tohoku earthquake, magnitude 9.0, struck 72 km off north-east Japan on ' +
            '11 March 2011, where the Pacific Plate subducts. Its 30 m tsunami caused most of the ' +
            'deaths.</p>' +
            '<p>Japan prepared with the world\'s strictest building codes: <mark>the kyu-taishin ' +
            'codes were enforced in 1950, and after a magnitude 7.4 quake in 1978 the stricter ' +
            'shin-taishin codes followed in 1981</mark>, tested by Kobe in 1995. This worked: ' +
            '<mark>no buildings collapsed in Tokyo and only about 250 deaths came from collapsing ' +
            'buildings</mark>. However, <mark>ceilings fell even in shin-taishin buildings, and ' +
            '20–30% of buildings still meet only the old codes</mark>.</p>' +
            '<p>Japan had also built <mark>sea walls along 40% of its vulnerable coast, some up to ' +
            '12 m high</mark>. Yet <mark>94.5% of the deaths were caused by the tsunami</mark>: the ' +
            'first estimate of the wave was only 3–4 m, so many trusted the walls, and power cuts ' +
            'stopped some hearing the warning.</p>' +
            '<p>In response, <mark>a 20 km zone around Fukushima was evacuated (80,000 people) and ' +
            '136,000 more were told to stay indoors</mark>; the meltdown was contained in 6 months, ' +
            'but <mark>radiation in eastern Fukushima is 15 times higher than before</mark>. In the ' +
            'long term, a <mark>$6.8 billion, 400 km wall</mark> is planned, but the Kamaishi ' +
            'breakwater collapsed while Fudai\'s wall held, and <mark>critics fear harm to marine ' +
            'ecosystems and fisheries</mark>.</p>' +
            '<p><mark>Overall, given the scale of a 9.0 earthquake, Japan\'s response was good — ' +
            'but not perfect</mark>, because doubts about the new walls and the lasting ' +
            'contamination remain.</p>',
          modelNote: 'Written for this site from the answer in your booklet and your revision book (pp26–28), shortened to show the describe-then-evaluate pattern. Two figures differ from the booklet answer: it dates the stricter codes 1991 (your textbook and revision book say 1981), and gives the sea-wall costs in pounds (your revision book says dollars).',
          examiner: 'Describe <em>and</em> evaluate, for preparation <em>and</em> response: four ' +
            'jobs. Give each a judgement backed by a figure, then finish with a verdict that ' +
            'weighs them up.'
        },

        { type: 'callout', genre: 'keypoint', title: 'Before you close the volume',
          html: '<p>Open the <strong>Plate Room</strong> and switch to Volume III — every plate you ' +
          'can label from memory is a diagram you can draw in the exam. Then set your confidence ' +
          'against statements (i), (ii) and (iii) on the contents page.</p>' }
      ]
    }
  ]
});
