/* ============================================================
   TOPIC 2 — Volcanic Activity and its Management
   CCEA A2 Geography · Unit A2 1 · Option A · Booklet 2 of 3

   EVERY fact here traces to the teacher's own uploaded material
   for request 43: her Booklet 2 notes (scanned), her pupil copy
   (with the June 2018 script and examiner's comments and the
   Pinatubo scaffold), the A2 Plate Tectonics textbook (updated
   edition), the A21 revision book and the CCEA specification.
   Inventories: Claude Work/…/Geography/issue-43-extracts/.

   Where two of her sources give different figures, both are
   shown, or the one used is named — see the PR for the list.
   Authoring rules: AUTHORING.md (same folder). Nothing invented.
   ============================================================ */
window.OLS_A2PT_TOPICS = window.OLS_A2PT_TOPICS || [];
window.OLS_A2PT_TOPICS.push({
  id: 'volcanic-activity',
  num: 2,
  title: 'Volcanic Activity and its Management',
  volumeName: 'Volcanic Activity & its Management',
  strap: 'Margins · Hot spots · Hazards · Benefits · Pinatubo',

  spec: [
    { id: 'i', text: 'Demonstrate knowledge and understanding of <strong>volcanic activity at constructive and destructive plate margins and at hot spots</strong>.' },
    { id: 'ii', text: 'Demonstrate knowledge and understanding of the <strong>socio-economic and environmental hazards and benefits</strong> of volcanic activity.' },
    { id: 'iii', text: '<strong>Evaluate how a country prepares for and responds to</strong> volcanic activity.' }
  ],

  frontis: {
    kind: 'volcanoes',
    caption: 'Every volcano named in this volume. Most sit on the destructive margins around ' +
      'the Pacific — the Ring of Fire. Choose a name to open its chapter.',
    points: [
      { name: 'Mt St Helens', place: 'USA, 1980', lon: -122.18, lat: 46.2, chapter: 'volcanic-hazards', dx: -26, dy: -30, anchor: 'end' },
      { name: 'Kilauea', place: 'Hawaii', lon: -155.29, lat: 19.41, chapter: 'hot-spots' },
      { name: 'Montserrat', place: 'Caribbean, 1995–97', lon: -62.18, lat: 16.72, chapter: 'volcanic-hazards', dx: 28, dy: 10, anchor: 'start' },
      { name: 'Nevado del Ruiz', place: 'Colombia, 1985', lon: -75.32, lat: 4.89, chapter: 'volcanic-hazards', dx: -26, dy: 34, anchor: 'end' },
      { name: 'Eyjafjallajökull', place: 'Iceland, 2010', lon: -19.62, lat: 63.63, chapter: 'iceland-2010', dx: -26, dy: -26, anchor: 'end' },
      { name: "Giant's Causeway", place: 'Northern Ireland', lon: -6.51, lat: 55.24, chapter: 'volcanic-basics', dx: -26, dy: 34, anchor: 'end' },
      { name: 'Etna', place: 'Sicily', lon: 15.0, lat: 37.75, chapter: 'volcanic-benefits', dx: 0, dy: 44 },
      { name: 'Vesuvius', place: 'Italy', lon: 14.43, lat: 40.82, chapter: 'volcanic-benefits', dx: 26, dy: -26, anchor: 'start' },
      { name: 'Lake Nyos', place: 'Cameroon, 1986', lon: 10.3, lat: 6.44, chapter: 'eruptions-materials', dx: 0, dy: 44 },
      { name: 'Krakatoa', place: 'Indonesia, 1883', lon: 105.42, lat: -6.1, chapter: 'eruptions-materials', dx: -26, dy: 30, anchor: 'end' },
      { name: 'Tambora', place: 'Indonesia, 1815', lon: 118.0, lat: -8.25, chapter: 'volcanic-hazards', dx: 22, dy: 40, anchor: 'start' },
      { name: 'Pinatubo', place: 'Philippines, 1991', lon: 120.35, lat: 15.13, chapter: 'pinatubo', dx: -26, dy: -12, anchor: 'end' },
      { name: 'Fuji', place: 'Japan', lon: 138.73, lat: 35.36, chapter: 'volcanic-benefits', dx: 24, dy: -20, anchor: 'start' }
    ]
  },

  chapters: [

    /* ======================================================
       1 — WHAT "VOLCANIC" MEANS
       ====================================================== */
    {
      id: 'volcanic-basics', num: 1,
      title: 'What Makes a Volcano',
      subtitle: 'The definitions, the three settings, and where the Giant\'s Causeway fits',
      specIds: ['i'],
      blocks: [
        { type: 'text', html:
          '<p>Volume I explained why the plates move. This volume is about what happens when ' +
          'the rock beneath them melts and reaches the surface — where it happens, what it ' +
          'does to people and places, what good it brings, and how a country gets ready for it.</p>' },

        { type: 'callout', genre: 'speclink', title: 'Where this sits',
          html: '<p>This is the opening of specification statement (i): <em>volcanic activity ' +
          'at constructive and destructive plate margins and at hot spots</em>. The definitions ' +
          'here are the vocabulary for every answer in the rest of the volume.</p>' },

        { type: 'keyterms', terms: [
          { term: 'Volcanic', def: 'All the activity associated with the extrusion of magma onto the Earth\'s surface — from huge boulders, through lava flows, to emissions of steam and gases.' },
          { term: 'Volcano', def: 'Where molten rock (lava) and gas erupts and solidifies through a rift or vent in the crust.' },
          { term: 'Central vent', def: 'A single opening that an eruption comes from.' },
          { term: 'Fissure', def: 'A line of weakness that an eruption can come from instead of a single vent.' },
          { term: 'Dormant', def: 'No historic record of eruption, but the volcano cannot yet be regarded as extinct.' }
        ] },

        { type: 'text', html:
          '<p>Volcanoes are normally classified as <strong>active</strong>, <strong>dormant</strong> ' +
          'or <strong>extinct</strong>. Each year about 50 of the world\'s active volcanoes ' +
          'actually erupt. For some it is the first time in many centuries — Mt Pinatubo in ' +
          '1991. For others it is a regular event — Mt Etna on Sicily has some crater or vent ' +
          'activity most years. Some, such as Kilauea in Hawaii, are in almost continual activity.</p>' },

        { type: 'data', facts: [
          { value: '~50', label: 'Active volcanoes that erupt each year', detail: 'Out of all the world\'s active volcanoes.' },
          { value: '3', label: 'Settings for volcanic activity', detail: 'Constructive margins, destructive margins and individual hot spots.' }
        ] },

        { type: 'classify', title: 'How often does it erupt?',
          prompt: 'Sort the three volcanoes by how often they erupt.',
          columns: ['First time in centuries', 'Activity most years', 'Almost continual'],
          items: [
            { text: 'Mt Pinatubo, 1991', col: 'First time in centuries' },
            { text: 'Mt Etna, Sicily', col: 'Activity most years' },
            { text: 'Kilauea, Hawaii', col: 'Almost continual' }
          ] },

        { type: 'heading', text: 'Three settings' },
        { type: 'text', html:
          '<p>Volcanic activity is associated with three distinct locations: ' +
          '<strong>constructive margins</strong>, <strong>destructive margins</strong> and ' +
          'individual <strong>hot spots</strong>. The next two chapters take each in turn. The ' +
          'world map on the contents page shows the pattern: the great majority of named ' +
          'eruptions sit on the destructive margins around the Pacific.</p>' },

        { type: 'callout', genre: 'place', place: 'Antrim plateau',
          html: '<p>The nearest example is on your doorstep. The basalt rocks of the Antrim ' +
          'plateau — including those eroded by the sea at the <strong>Giant\'s Causeway</strong> ' +
          '— were produced by constructive margin activity some <strong>55 million years ago</strong>.</p>' },

        { type: 'callout', genre: 'examtip', title: 'Places for illustration',
          html: '<p>For statements (i) and (ii) the specification asks for <em>places for ' +
          'illustration</em> — named examples, not a detailed case study. Every chapter in ' +
          'this volume gives you some. Bank them as you go; you will need a range of them for ' +
          'the 18-mark question.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — the vocabulary', items: [
          { type: 'mcq',
            stem: 'Which definition matches the term <em>volcanic</em>?',
            teach: 'Volcanic = all the activity associated with the extrusion of magma onto the surface.',
            options: [
              { text: 'All the activity associated with the extrusion of magma onto the Earth\'s surface', correct: true, why: 'Yes — it covers everything from boulders and lava to steam and gases.' },
              { text: 'Only the lava that flows out of a central vent during an eruption', why: 'Too narrow. The term includes boulders, ash, steam and gases as well as lava.' },
              { text: 'Any movement of the lithosphere where two plates meet at a margin', why: 'That would include earthquakes and plate movement without any magma at all.' },
              { text: 'Magma that stays below the Earth’s surface and cools slowly into solid igneous rock', why: 'The definition is about extrusion — magma reaching the surface.' }
            ] },
          { type: 'mcq',
            stem: 'An eruption that comes from a line of weakness rather than a single opening is called…',
            teach: 'A fissure eruption — the alternative to a central vent.',
            options: [
              { text: 'A fissure eruption', correct: true, why: 'Correct — eruptions come either from a central vent or along a fissure.' },
              { text: 'A central vent eruption', why: 'A central vent is a single opening — the opposite case.' },
              { text: 'A dormant eruption', why: 'Dormant describes how recently a volcano has erupted, not where the magma comes out.' },
              { text: 'A hot spot eruption', why: 'Hot spot describes the setting of the volcano, not the shape of its opening.' }
            ] },
          { type: 'mcq',
            stem: 'The basalt of the Giant\'s Causeway was produced at which kind of setting?',
            teach: 'Constructive margin activity some 55 million years ago.',
            options: [
              { text: 'A constructive margin', correct: true, why: 'Yes — the Antrim plateau basalts formed at a constructive margin about 55 million years ago.' },
              { text: 'A destructive margin', why: 'Destructive margins produce silica-rich lava and steep cones, not plateau basalts.' },
              { text: 'A collision margin', why: 'Collision margins build fold mountains and have little volcanic activity.' },
              { text: 'A conservative margin', why: 'Conservative margins have no volcanic activity — no crust is made or destroyed.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       2 — CONSTRUCTIVE VS DESTRUCTIVE
       ====================================================== */
    {
      id: 'margin-volcanoes', num: 2,
      title: 'Two Kinds of Margin Volcano',
      subtitle: 'Runny basalt and gentle shields; sticky andesite and violent cones',
      specIds: ['i'],
      blocks: [
        { type: 'text', html:
          '<p>The type of margin decides the type of magma, and the type of magma decides ' +
          'almost everything else: how violent the eruption is, what comes out, how often, ' +
          'and the shape of the volcano it builds. Learn the chain, not a list.</p>' },

        { type: 'heading', text: 'Constructive margins' },
        { type: 'text', html:
          '<p><strong>75% of volcanic material</strong> is created at constructive margins, but ' +
          'eruptions are generally less violent. They extrude very hot, freely flowing ' +
          '<strong>basaltic</strong> (low silica) lava, which builds volcanoes with gentle slopes. ' +
          'Most of this activity is hidden beneath the sea, where magma forms the mountains of ' +
          'the mid-ocean ridges. As it extrudes onto the ocean floor it cools rapidly into ' +
          'bulbous shapes called <strong>pillow lavas</strong>, made of fine-textured basalt or ' +
          'gabbro. This is where the ocean plates are made, so <strong>over 65% of the Earth\'s ' +
          'crust</strong> is the result of this volcanic action.</p>' },

        { type: 'callout', genre: 'place', place: 'Iceland',
          html: '<p>Iceland gives easier access to these processes on land. Along with frequent ' +
          'eruptions from central volcanoes and fissures that create wide lava flows, thermal ' +
          'lakes and geysers are common.</p>' },

        { type: 'heading', text: 'Destructive margins' },
        { type: 'text', html:
          '<p>At destructive margins, including the Pacific <strong>Ring of Fire</strong>, ' +
          'eruptions tend to be more violent. The less fluid, acidic, <strong>silica-rich</strong> ' +
          'lava forms steeper, cone-shaped volcanoes. The magma comes from former ocean plate ' +
          'and ocean-floor sediment melting deep in the subduction zone; it rises through the ' +
          'plate above, causing violent eruptions in the mountains or along island arcs. ' +
          'Around <strong>80% of the world\'s active volcanoes</strong> are at destructive margins.</p>' },

        { type: 'data', facts: [
          { value: '75', unit: '%', label: 'Volcanic material made at constructive margins' },
          { value: '65+', unit: '%', label: 'Earth\'s crust formed by constructive margin volcanism' },
          { value: '~80', unit: '%', label: 'Active volcanoes found at destructive margins' }
        ] },

        { type: 'callout', genre: 'place', place: 'Mt Pinatubo, Philippines',
          html: '<p>The 1991 eruption of Mt Pinatubo on Luzon is the classic destructive-margin ' +
          'example. It sent a cloud of debris <strong>16 km wide</strong> more than ' +
          '<strong>30 km</strong> into the atmosphere, and ash 10 cm deep covered the ' +
          'landscape for a 60 km radius. Chapter 8 is the full case study.</p>' },

        { type: 'heading', text: 'The comparison table' },
        { type: 'text', html:
          '<p>This is Table 1 from the revision book — the comparison an examiner expects you ' +
          'to be able to rebuild from memory.</p>' +
          '<div class="tbl-wrap"><table class="tbl">' +
          '<thead><tr><th></th><th>Constructive</th><th>Destructive</th></tr></thead><tbody>' +
          '<tr><th>Melting</th><td>Decompression melting</td><td>Subduction melting, aided by hydration melting</td></tr>' +
          '<tr><th>Magma</th><td>Basaltic — runny, so gas escapes</td><td>Andesitic or rhyolitic — very viscous, so gas is trapped</td></tr>' +
          '<tr><th>Eruption</th><td>Rarely explosive</td><td>Explosive eruptions common, as trapped gas expands</td></tr>' +
          '<tr><th>Material</th><td>Lava flows</td><td>Some lava, plus tephra, ash and pyroclastic flows</td></tr>' +
          '<tr><th>Frequency</th><td>Frequent and continuous</td><td>Less frequent — vents become blocked</td></tr>' +
          '<tr><th>Volcano</th><td>Shield volcanoes — gently sloping but covering large areas</td><td>Composite volcanoes — steeper and more localised</td></tr>' +
          '</tbody></table></div>' +
          '<p>In both cases the magma is less dense than the rock around it, so it rises to ' +
          'collect in magma chambers.</p>' },

        { type: 'diagram', id: 'v1' },

        { type: 'classify', title: 'Constructive or destructive?',
          prompt: 'Sort each feature to the margin it belongs to.',
          columns: ['Constructive', 'Destructive'],
          items: [
            { text: 'Decompression melting', col: 'Constructive' },
            { text: 'Basaltic magma — gas escapes easily', col: 'Constructive' },
            { text: 'Shield volcanoes covering large areas', col: 'Constructive' },
            { text: 'Pillow lavas on the ocean floor', col: 'Constructive' },
            { text: 'Frequent, continuous eruptions', col: 'Constructive' },
            { text: 'Hydration melting', col: 'Destructive' },
            { text: 'Andesitic or rhyolitic magma — gas trapped', col: 'Destructive' },
            { text: 'Composite volcanoes, steep and localised', col: 'Destructive' },
            { text: 'Pyroclastic flows and tephra', col: 'Destructive' },
            { text: 'Vents become blocked, so eruptions are less frequent', col: 'Destructive' }
          ] },

        { type: 'sequence', title: 'Why a destructive margin explodes',
          prompt: 'Put the chain into the right order, from the subducting plate to the explosion.',
          items: [
            'The oceanic plate and its sediment subduct',
            'The plate melts deep in the subduction zone, helped by water',
            'Viscous, silica-rich magma rises through the plate above',
            'Gas cannot escape from the sticky magma',
            'The trapped gas expands and the eruption is explosive'
          ] },

        { type: 'cloze', title: 'Margin by margin',
          prompt: 'Fill each gap.',
          segments: [
            { t: 'txt', text: 'At constructive margins, melting is caused by ' },
            { t: 'gap', answer: 'decompression', alt: ['decompression melting', 'pressure release', 'a drop in pressure', 'lower pressure'] },
            { t: 'txt', text: '. The magma is ' },
            { t: 'gap', answer: 'basaltic', alt: ['basalt'] },
            { t: 'txt', text: ', so gas escapes and eruptions are rarely explosive. On the ocean floor it cools rapidly into ' },
            { t: 'gap', answer: 'pillow' },
            { t: 'txt', text: ' lavas. At destructive margins the magma is very ' },
            { t: 'gap', answer: 'viscous', alt: ['thick', 'sticky'] },
            { t: 'txt', text: ' and builds steep ' },
            { t: 'gap', answer: 'composite', alt: ['strato', 'stratovolcanoes', 'composite cones'] },
            { t: 'txt', text: ' volcanoes.' }
          ] },

        { type: 'callout', genre: 'examtip', title: 'Name the melting',
          html: '<p>"Magma rises" earns nothing on its own. Name the process: ' +
          '<strong>decompression melting</strong> at a constructive margin, ' +
          '<strong>subduction melting aided by hydration melting</strong> at a destructive ' +
          'margin. Then link the magma type to the eruption style — that link is what ' +
          'turns description into explanation.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — two kinds of margin', items: [
          { type: 'mcq',
            stem: 'Why are eruptions at destructive margins usually explosive?',
            teach: 'Viscous, silica-rich magma traps gas, which then expands.',
            options: [
              { text: 'Viscous magma traps gas, which then expands violently', correct: true, why: 'Exactly — the gas cannot escape until the pressure is released all at once.' },
              { text: 'The magma is much hotter than the magma at constructive margins', why: 'Constructive margins extrude very hot lava; heat is not the reason.' },
              { text: 'There is more magma than at constructive margins', why: 'The opposite — 75% of volcanic material comes from constructive margins.' },
              { text: 'The plates are moving apart quickly', why: 'Plates move apart at constructive margins, where eruptions are gentle.' }
            ] },
          { type: 'mcq',
            stem: 'Roughly what share of the world\'s active volcanoes are found at destructive margins?',
            teach: 'Around 80%.',
            options: [
              { text: 'About 80%', correct: true, why: 'Yes — around the Pacific Ring of Fire especially.' },
              { text: 'About 25%', why: 'Far too low; destructive margins hold most of the active volcanoes.' },
              { text: 'About 50%', why: 'Too low — around 80% are at destructive margins.' },
              { text: 'About 65%', why: '65% is the share of the Earth\'s crust formed at constructive margins — a different figure.' }
            ] },
          { type: 'mcq',
            stem: 'Which volcano type is gently sloping but covers a large area?',
            teach: 'Shield volcano — built by runny basaltic lava.',
            options: [
              { text: 'Shield volcano', correct: true, why: 'Correct — runny basalt flows a long way before it cools.' },
              { text: 'Composite volcano', why: 'Composite volcanoes are steeper and more localised.' },
              { text: 'Acid lava dome', why: 'An acid dome is steep-sided, from viscous lava.' },
              { text: 'Caldera', why: 'A caldera is a very large crater, not a volcano type built by lava.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       3 — HOT SPOTS
       ====================================================== */
    {
      id: 'hot-spots', num: 3,
      title: 'Hot Spots',
      subtitle: 'Volcanoes in the middle of a plate — Hawaii',
      specIds: ['i'],
      blocks: [
        { type: 'text', html:
          '<p>Not every volcano sits on a margin. Hawaii lies in the middle of the Pacific ' +
          'Plate, thousands of kilometres from the nearest boundary. The explanation is a ' +
          'plume of hot mantle that stays still while the plate moves over it.</p>' },

        { type: 'sim', id: 'hotspot',
          caption: 'Watch the plate carry each island away from the plume, then label the chain.' },

        { type: 'steps', items: [
          'A <strong>mantle plume</strong> — a column of hot material — rises beneath the Pacific Plate. The plume is <strong>static</strong>.',
          'As it rises, the pressure falls and the rock undergoes <strong>decompression melting</strong>.',
          'Magma breaks through the plate and builds a volcano on the sea floor, which grows into an island.',
          'The Pacific Plate moves from <strong>south-east to north-west</strong>, carrying the island off the plume.',
          'Cut off from its supply, the volcano becomes inactive, while a new one forms over the plume.',
          'The result is a <strong>linear chain</strong> of islands: only the south-east island is active, and the islands get <strong>older towards the north-west</strong>.'
        ] },

        { type: 'data', facts: [
          { value: '500', unit: 'km', label: 'Length of the Hawaiian chain north-west of Hawaii', detail: 'As given in the revision book.' },
          { value: '50', label: 'Islands and seamounts in the full chain', detail: 'Stretching over 6,000 km to the Aleutian Trench (textbook).' },
          { value: '10', unit: 'km', label: 'Height of Mauna Kea from ocean floor to summit', detail: 'Over 6 km up from the floor of the Pacific and 4 km above sea level — higher than Everest.' }
        ] },

        { type: 'callout', genre: 'examtip', title: 'Two marks hide here',
          html: '<p>The revision book flags both: describe the pattern as <strong>linear</strong>, ' +
          'and say that the <strong>plume stays static while the plate moves</strong>. Writing ' +
          'that "the hot spot moves" is a common error.</p>' },

        { type: 'heading', text: 'What a hot spot eruption is like' },
        { type: 'text', html:
          '<p>Hot spot volcanoes are among the <strong>most active and predictable</strong>. In ' +
          'Hawaii they produce lava that can flow rapidly and for long distances, so the ' +
          'volcanoes have very wide, gentle slopes. Kilauea on Big Island has been erupting for ' +
          'decades, and tourists can routinely watch lava cross the island and reach the sea. ' +
          'The dormant Mauna Kea, with Mauna Loa, makes the island the largest single volume of ' +
          'volcanic material in the world.</p>' },

        { type: 'keyterms', terms: [
          { term: 'Aa', def: 'A blocky lava.' },
          { term: 'Pahoehoe', def: 'A liquid lava with a surface skin that looks like coiled rope.' },
          { term: 'Mantle plume', def: 'A static column of hot mantle material rising beneath a plate, feeding a hot spot.' }
        ] },

        { type: 'match', title: 'Hawaii in four facts',
          prompt: 'Drag each description onto the name it fits.',
          pairs: [
            { left: 'Kilauea', right: 'Erupting for decades; tourists watch the lava reach the sea' },
            { left: 'Mauna Kea', right: 'Dormant; higher than Everest from the ocean floor' },
            { left: 'Aa', right: 'Blocky lava' },
            { left: 'Pahoehoe', right: 'Ropy lava with a coiled skin' }
          ] },

        { type: 'sequence', title: 'Youngest to oldest',
          prompt: 'The chain runs north-west from the plume. Put the stages of one island\'s life in order.',
          items: [
            'Forms over the static plume',
            'Grows into an active island',
            'Carried north-west by the Pacific Plate',
            'Cut off from the plume and becomes inactive',
            'Old island far to the north-west of the plume'
          ] },

        { type: 'checkpoint', title: 'Checkpoint — hot spots', items: [
          { type: 'mcq',
            stem: 'Why are the Hawaiian islands older towards the north-west?',
            teach: 'The plume is static; the Pacific Plate moves south-east to north-west.',
            options: [
              { text: 'The plate moves north-west over a plume that stays still', correct: true, why: 'Yes — each island is carried away from the plume in turn.' },
              { text: 'The plume moves south-east under a plate that stays still', why: 'The common error. The plume is static — it is the plate that moves.' },
              { text: 'Erosion is faster in the south-east', why: 'Erosion does not explain the age sequence of the islands.' },
              { text: 'A destructive margin lies to the south-east', why: 'Hawaii is mid-plate, far from any margin.' }
            ] },
          { type: 'mcq',
            stem: 'What kind of melting produces the magma at a hot spot?',
            teach: 'Decompression melting as the plume rises.',
            options: [
              { text: 'Decompression melting', correct: true, why: 'Correct — the rising plume is under less pressure, so it melts.' },
              { text: 'Hydration melting', why: 'Hydration melting needs water carried down by a subducting plate.' },
              { text: 'Subduction melting', why: 'There is no subduction under Hawaii.' },
              { text: 'Friction melting', why: 'Not one of the processes in her notes; the plume melts as pressure falls.' }
            ] },
          { type: 'cloze', title: 'The hot spot chain',
            teach: 'A static plume under a moving plate builds a linear chain, oldest to the north-west.',
            prompt: 'Fill each gap.',
            segments: [
              { t: 'txt', text: 'A static mantle ' },
              { t: 'gap', answer: 'plume' },
              { t: 'txt', text: ' rises under the Pacific Plate, which moves towards the ' },
              { t: 'gap', answer: 'north-west', alt: ['northwest', 'north west', 'NW'] },
              { t: 'txt', text: '. The islands form a ' },
              { t: 'gap', answer: 'linear', alt: ['line', 'straight', 'chain'] },
              { t: 'txt', text: ' chain.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       4 — ERUPTIONS AND WHAT COMES OUT
       ====================================================== */
    {
      id: 'eruptions-materials', num: 4,
      title: 'Explosions, Materials & Hazard Zones',
      subtitle: 'What a volcano throws out, how far it reaches, and how big an eruption can be',
      specIds: ['i', 'ii'],
      blocks: [
        { type: 'text', html:
          '<p>Some volcanoes erupt without significant violence, such as those of Hawaii. ' +
          'Elsewhere the force can be enormous. Before you can discuss hazards you need the ' +
          'names of the things a volcano produces — and a sense of how far each one travels.</p>' },

        { type: 'heading', text: 'Explosion' },
        { type: 'callout', genre: 'place', place: 'Krakatoa, Indonesia, 1883',
          html: '<p>The explosion was heard <strong>4,000 km away in Australia</strong>. The blast ' +
          'destroyed the island itself, and <strong>36,000 people</strong> drowned in the ' +
          '<strong>40 m tsunami</strong> that swept the coasts of neighbouring islands. On one ' +
          'island a ship was washed 20 km inland along a river valley. A 300 m high mountain ' +
          'was replaced by a 300 m deep submarine crater.</p>' },

        { type: 'keyterms', terms: [
          { term: 'Tsunami', def: 'A huge wave generated by a volcanic eruption or an earthquake, which can cross oceans at great speed and devastate coastal regions.' },
          { term: 'Volcanic Explosivity Index (VEI)', def: 'An open-ended scale of the size of an eruption, measured in a similar way to the Richter scale for earthquakes.' }
        ] },

        { type: 'data', facts: [
          { value: '0', label: 'VEI — a non-explosive eruption' },
          { value: '4', label: 'VEI — a cataclysmic event', detail: 'Eyjafjallajökull\'s central vent reached 4 in April 2010.' },
          { value: '8', label: 'VEI — a mega-colossal eruption', detail: 'Very rare — the Yellowstone supervolcano event of two million years ago.' }
        ] },

        { type: 'heading', text: 'What comes out' },
        { type: 'text', html:
          '<p>Volcanoes eject three groups of material. This is Figure A39 from the textbook:</p>' +
          '<div class="tbl-wrap"><table class="tbl">' +
          '<thead><tr><th>Lava (erupted magma)</th><th>Pyroclastic materials (ejected fragments)</th><th>Gases</th></tr></thead><tbody>' +
          '<tr><td>Acid — viscous and silica-rich, e.g. andesitic<br>Basic — free-flowing, e.g. aa (blocky) or pahoehoe (ropy)</td>' +
          '<td>Volcanic bombs<br>Stones (lapilli)<br>Hot ash and fine dust<br>Pumice<br>Cinders<br>Nuée ardente (glowing avalanche)</td>' +
          '<td>Steam<br>Sulphur dioxide<br>Carbon dioxide<br>Cyanide<br><em>Often issued from small vents called fumaroles</em></td></tr>' +
          '</tbody></table></div>' },

        { type: 'classify', title: 'Lava, fragment or gas?',
          prompt: 'Sort each material into its group.',
          columns: ['Lava', 'Pyroclastic material', 'Gas'],
          items: [
            { text: 'Andesitic', col: 'Lava' },
            { text: 'Aa', col: 'Lava' },
            { text: 'Pahoehoe', col: 'Lava' },
            { text: 'Volcanic bombs', col: 'Pyroclastic material' },
            { text: 'Lapilli', col: 'Pyroclastic material' },
            { text: 'Pumice', col: 'Pyroclastic material' },
            { text: 'Nuée ardente', col: 'Pyroclastic material' },
            { text: 'Sulphur dioxide', col: 'Gas' },
            { text: 'Carbon dioxide', col: 'Gas' },
            { text: 'Steam', col: 'Gas' }
          ] },

        { type: 'heading', text: 'Each hazard, with a place' },
        { type: 'text', html:
          '<p><strong>Lava</strong> rarely threatens life because its flow is relatively ' +
          'predictable, but it destroys property by swamping buildings or starting fires. Flows ' +
          'on Mt Etna in recent decades have destroyed cable car stations, overwhelmed houses, ' +
          'hotels and restaurants, and buried rich farmland, burning vines and orchards. Viscous ' +
          'lava from steeper volcanoes can move at up to 14 m per second.</p>' +
          '<p><strong>Pyroclastic flows</strong> — nuées ardentes, literally "glowing clouds" — are ' +
          'mixtures of superheated gas, hot ash and rock fragments that surge downhill at over ' +
          '30 m per second, up to 30–40 km from the volcano, at temperatures that may reach ' +
          '1,000°C. The revision book names them as the cause of more volcanic deaths than any ' +
          'other hazard — Pompeii, AD 79.</p>' +
          '<p><strong>Gases</strong> are often hot and toxic. One August night in 1986 at ' +
          '<strong>Lake Nyos</strong>, a crater lake in Cameroon, a heavier-than-air cloud rich in ' +
          'carbon dioxide swept down the valleys. Over 1,700 people died in their sleep, up to ' +
          '23 km away, as the cloud replaced the air; livestock and wildlife died too.</p>' +
          '<p><strong>Landslides</strong> happen when a volcano bulges as magmatic pressure builds. ' +
          'The 1980 eruption of Mt St Helens followed the collapse of its north side — the largest ' +
          'landslide ever recorded on film.</p>' +
          '<p><strong>Lahars</strong> are volcanic mudflows: hot ash mixed with river water, melted ' +
          'snow or heavy rain. In 1985 a lahar from <strong>Nevado del Ruiz</strong> in Colombia ' +
          'flowed at 100 km per hour through the town of Armero, some 50 km away. In one night over ' +
          '20,000 of the town\'s 23,000 people died.</p>' +
          '<p><strong>Jökulhlaups</strong> are floods caused by eruptions beneath ice sheets or ' +
          'glaciers. Small events happen almost every year in Iceland, where over 20 volcanoes lie ' +
          'beneath the ice.</p>' },

        { type: 'callout', genre: 'didyouknow', title: 'Sunsets from a disaster',
          html: '<p>Ash from Mt St Helens in 1980 entered the upper atmosphere and circled the ' +
          'globe, creating spectacular sunsets for months.</p>' },

        { type: 'match', title: 'Hazard to place',
          prompt: 'Drag each event onto the hazard it illustrates.',
          pairs: [
            { left: 'Toxic gas', right: 'Lake Nyos, Cameroon, 1986' },
            { left: 'Lahar', right: 'Armero, Colombia, 1985' },
            { left: 'Landslide', right: 'North flank of Mt St Helens, 1980' },
            { left: 'Tsunami', right: 'Krakatoa, Indonesia, 1883' },
            { left: 'Pyroclastic flow', right: 'Pompeii, AD 79' },
            { left: 'Lava flow', right: 'Cable car stations on Mt Etna' }
          ] },

        { type: 'heading', text: 'How far each hazard reaches' },
        { type: 'text', html:
          '<p>Some hazards are confined to the immediate area, such as lava flows. Lahars may ' +
          'travel many kilometres from the source, while ash falls can settle over hundreds of ' +
          'square kilometres or enter the upper troposphere and circle the globe.</p>' },

        { type: 'sim', id: 'hazard-zones',
          caption: 'Step out from the crater, zone by zone, and see which hazards reach each ring.' },

        { type: 'classify', title: 'Which zone?',
          prompt: 'The textbook diagram has four zones. Sort each hazard to the zone it is listed in.',
          columns: ['Crater', 'Adjacent (to 5 km)', 'Intermediate (to 20 km)', 'Distant (many km)'],
          items: [
            { text: 'Lava lake', col: 'Crater' },
            { text: 'Volcanic bombs', col: 'Adjacent (to 5 km)' },
            { text: 'Fire', col: 'Adjacent (to 5 km)' },
            { text: 'Lahars', col: 'Intermediate (to 20 km)' },
            { text: 'Nuée ardente', col: 'Intermediate (to 20 km)' },
            { text: 'Earthquakes', col: 'Distant (many km)' },
            { text: 'Upper atmosphere impacts', col: 'Distant (many km)' }
          ] },

        { type: 'callout', genre: 'thinkdiscuss', title: 'Rank them',
          html: '<p>Your booklet asks you to rank the hazards in order of risk to human life. ' +
          'Lava is slow and predictable; pyroclastic flows are fast and very hot; lahars travel ' +
          'far down valleys where people live. Where would you put ash, and why might the answer ' +
          'change with the weather? (Chapter 8 has a clue: a typhoon.)</p>' },

        { type: 'checkpoint', title: 'Checkpoint — materials and hazards', items: [
          { type: 'mcq',
            stem: 'Why does lava rarely threaten life, even though it destroys property?',
            teach: 'Its flow is relatively predictable, so people can move out of the way.',
            options: [
              { text: 'Its flow is relatively predictable', correct: true, why: 'Yes — people can usually get out of its path, though buildings cannot.' },
              { text: 'It is never hotter than 100°C', why: 'Lava is red hot; it burns vines, orchards and buildings.' },
              { text: 'It only erupts under the sea', why: 'Etna\'s lava flows reach houses, hotels and cable car stations on land.' },
              { text: 'It always cools within a few metres of the vent', why: 'Hawaiian lava flows rapidly and for long distances.' }
            ] },
          { type: 'mcq',
            stem: 'What killed over 1,700 people at Lake Nyos in 1986?',
            teach: 'A cloud of carbon dioxide from the crater lake.',
            options: [
              { text: 'A heavier-than-air cloud of carbon dioxide', correct: true, why: 'Correct — it replaced the air in the valleys up to 23 km away.' },
              { text: 'A lahar pouring down from the crater rim', why: 'Lahars killed at Armero, not at Lake Nyos.' },
              { text: 'A pyroclastic flow that swept through at night', why: 'No eruption cloud of hot ash was involved; it was gas.' },
              { text: 'A tsunami that surged across the lake', why: 'The deaths were from poisoning, not drowning.' }
            ] },
          { type: 'mcq',
            stem: 'On the VEI, what does a score of 8 describe?',
            teach: '8 = mega-colossal, e.g. Yellowstone two million years ago.',
            options: [
              { text: 'A very rare mega-colossal eruption', correct: true, why: 'Yes — such as the Yellowstone supervolcano event.' },
              { text: 'A non-explosive eruption', why: 'That is 0 on the index.' },
              { text: 'A cataclysmic event like Eyjafjallajökull', why: 'Cataclysmic is 4 — Eyjafjallajökull reached 4 in 2010.' },
              { text: 'The usual eruption of a shield volcano', why: 'Shield volcanoes are rarely explosive and score low.' }
            ] },
          { type: 'cloze', title: 'Mud and fire',
            teach: 'Lahars are volcanic mudflows (Armero, 1985); jökulhlaups are floods from eruptions under ice.',
            prompt: 'Fill each gap.',
            segments: [
              { t: 'txt', text: 'Volcanic mudflows are called ' },
              { t: 'gap', answer: 'lahars', alt: ['lahar'] },
              { t: 'txt', text: '. In 1985 one buried the town of ' },
              { t: 'gap', answer: 'Armero' },
              { t: 'txt', text: ' in Colombia. Floods from an eruption under ice are called ' },
              { t: 'gap', answer: 'jökulhlaups', show: 3, alt: ['jokulhlaups', 'jökulhlaup', 'jokulhlaup'] },
              { t: 'txt', text: '.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       5 — HAZARDS: SOCIO-ECONOMIC AND ENVIRONMENTAL
       ====================================================== */
    {
      id: 'volcanic-hazards', num: 5,
      title: 'The Hazards',
      subtitle: 'Socio-economic and environmental — the two words the examiner wants to see',
      specIds: ['ii'],
      blocks: [
        { type: 'callout', genre: 'speclink', title: 'Two headings, every time',
          html: '<p>Statement (ii) splits every hazard and every benefit into ' +
          '<strong>socio-economic</strong> (people, communities, jobs, money) and ' +
          '<strong>environmental</strong> (landscape, ecosystems, climate). The 2018 examiner ' +
          'said a 14/18 answer would have scored higher by using those two terms directly. ' +
          'Use them as your paragraph headings.</p>' },

        { type: 'heading', text: 'Socio-economic hazards' },
        { type: 'text', html:
          '<p>Volcanic hazards affect individuals and communities, causing costly damage to ' +
          'infrastructure, agriculture, industry and governments. Eruptions are often fatal, but ' +
          'the estimated <strong>200,000 deaths in the last 500 years</strong> is much lower than ' +
          'for other natural disasters (earthquakes and floods) or human ones (wars and traffic ' +
          'accidents). Sometimes warning signs allow prediction and evacuation; not always.</p>' +
          '<p>Deaths may come from <strong>secondary</strong> impacts. After the Skaftar Fires ' +
          '(Laki) eruption of 1783 in Iceland, one quarter of the island\'s population died in ' +
          'the famine. Other social impacts include homelessness, refugee movements and a huge ' +
          'psychological impact — people may refuse to return even when they can.</p>' },

        { type: 'callout', genre: 'place', place: 'Mt Pinatubo, 1991 — social',
          html: '<p>The eruption displaced <strong>over 100,000 people</strong>, many of whom could ' +
          'not return for years, if at all, because ash collapsed their houses and buried their ' +
          'farmland. The Aeta tribal people abandoned their mountain forest homes; in lowland ' +
          'refugee camps hundreds of their young children and elderly died of illness, because ' +
          'of overcrowding and inadequate water and medicine.</p>' },

        { type: 'text', html:
          '<p><strong>Economic</strong> losses follow. Lava can destroy any structure — houses, ' +
          'factories, roads, bridges, farms. Lahars, ash falls and jökulhlaups spread the ' +
          'destruction much wider. Damage to farmland, forestry or tourist amenity can take ' +
          'decades of restoration. The 1980 blast at Mt St Helens flattened several million trees ' +
          'over <strong>600 km²</strong>. In 2010 fine ash from Eyjafjallajökull spread over Europe, ' +
          'grounding planes and causing significant economic losses.</p>' },

        { type: 'callout', genre: 'place', place: 'Montserrat, 1995–1997',
          html: '<p>The Soufrière Hills volcano left most of this British dependency in the ' +
          'Caribbean uninhabitable. Over 7,000 of its 11,000 people had to be evacuated and ' +
          'resettled for several years at least. The relocation cost the British government ' +
          '<strong>over £100 million</strong>. In 1997 the main eruption killed 19 people and ' +
          'destroyed the capital, Plymouth.</p>' },

        { type: 'heading', text: 'The death toll table' },
        { type: 'text', html:
          '<p>Figure A42 — selected historical eruptions, including the top six in total deaths. ' +
          'Your booklet asks: <em>what do you notice?</em></p>' +
          '<div class="tbl-wrap"><table class="tbl">' +
          '<thead><tr><th>Location</th><th>Date</th><th>Deaths</th><th>Main cause of death</th></tr></thead><tbody>' +
          '<tr><td>Tambora, Indonesia</td><td>1815</td><td>92,000</td><td>Starvation</td></tr>' +
          '<tr><td>Krakatau, Indonesia</td><td>1883</td><td>36,417</td><td>Tsunami</td></tr>' +
          '<tr><td>Mt Pelée, Martinique</td><td>1902</td><td>29,025</td><td>Ash flow, nuée ardente</td></tr>' +
          '<tr><td>Nevado del Ruiz, Colombia</td><td>1985</td><td>25,000</td><td>Lahars — mudflows</td></tr>' +
          '<tr><td>Unzen, Japan</td><td>1792</td><td>14,300</td><td>Volcano collapse, tsunami</td></tr>' +
          '<tr><td>Laki, Iceland</td><td>1783</td><td>9,350</td><td>Starvation</td></tr>' +
          '<tr><td>Vesuvius, Italy</td><td>AD 79</td><td>3,360</td><td>Ash falls, pyroclastic flows</td></tr>' +
          '<tr><td>Pinatubo, Philippines</td><td>1991</td><td>900</td><td>Disease, lahars, ash fall</td></tr>' +
          '</tbody></table></div>' },

        { type: 'callout', genre: 'howdoweknow', title: 'Reading the table',
          html: '<p>Two of the three biggest tolls — Tambora and Laki — were caused by ' +
          '<strong>starvation</strong>, a secondary impact, not by the eruption itself. And ' +
          'Pinatubo, the largest eruption in the table\'s last hundred years, has the smallest ' +
          'toll: warning and evacuation made the difference. Different sources give slightly ' +
          'different figures — the revision book gives about 850 deaths for Pinatubo.</p>' },

        { type: 'sequence', title: 'Most deaths to fewest',
          prompt: 'From the table, put these eruptions in order of deaths, highest first.',
          items: [
            'Tambora, 1815',
            'Krakatau, 1883',
            'Nevado del Ruiz, 1985',
            'Laki, 1783',
            'Pinatubo, 1991'
          ] },

        { type: 'heading', text: 'Environmental hazards' },
        { type: 'text', html:
          '<p>These are the impacts on the <strong>landscape</strong>, the <strong>ecosystem</strong> ' +
          'and the <strong>climate</strong>. Volcanoes can re-write landscapes — scenes after an ' +
          'eruption are often described as lunar. Krakatoa replaced a 300 m mountain with a 300 m ' +
          'deep crater; at Mt St Helens the near 3,000 m summit lost 400 m. Explosions, lava and ' +
          'ash often kill all vegetation and animal life: over one million farm animals died at ' +
          'Pinatubo, though no accurate figure is known for the natural ecosystem. Lahars bury land ' +
          'in mud metres deep, as at Nevado del Ruiz.</p>' +
          '<p>Major eruptions can change the <strong>global climate</strong>. The cold summer of ' +
          '1815, with worldwide crop failures and a famine in which millions died, has been linked ' +
          'to Mt Tambora. Pinatubo threw so much ash so high that European summer temperatures the ' +
          'following year were around 2°C lower than average. Scientists speculate that past mass ' +
          'extinctions may have followed a series of eruptions that filled the upper atmosphere ' +
          'with dust and reduced insolation.</p>' },

        { type: 'classify', title: 'Socio-economic or environmental?',
          prompt: 'Sort each impact under the heading an examiner would expect.',
          columns: ['Socio-economic', 'Environmental'],
          items: [
            { text: 'Over 100,000 people displaced by Pinatubo', col: 'Socio-economic' },
            { text: 'Montserrat relocation cost over £100 million', col: 'Socio-economic' },
            { text: 'Flights grounded across Europe in 2010', col: 'Socio-economic' },
            { text: 'Children dying of illness in refugee camps', col: 'Socio-economic' },
            { text: 'Krakatoa\'s mountain replaced by a submarine crater', col: 'Environmental' },
            { text: 'European summers about 2°C cooler after Pinatubo', col: 'Environmental' },
            { text: 'Mt St Helens\' summit lowered by 400 m', col: 'Environmental' },
            { text: 'Vegetation buried by lava and its habitats lost', col: 'Environmental' }
          ] },

        { type: 'callout', genre: 'examtip', title: 'A place for every hazard',
          html: '<p>The revision book is blunt: you need to refer to a place for each hazard to ' +
          'reach the top level. A hazard without a place is description; a hazard with a place, ' +
          'a figure and its impact on people is evidence.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — the hazards', items: [
          { type: 'mcq',
            stem: 'What was the main cause of death after Tambora in 1815?',
            teach: 'Starvation — a secondary impact.',
            options: [
              { text: 'Starvation', correct: true, why: 'Yes — 92,000 deaths, mainly from starvation after crop failures.' },
              { text: 'Lahars', why: 'Lahars were the main cause at Nevado del Ruiz.' },
              { text: 'Tsunami', why: 'The tsunami was the main cause at Krakatau.' },
              { text: 'Pyroclastic flows', why: 'Ash and pyroclastic flows were the main cause at Vesuvius.' }
            ] },
          { type: 'mcq',
            stem: 'Which of these is an environmental hazard rather than a socio-economic one?',
            teach: 'Environmental = landscape, ecosystem or climate.',
            options: [
              { text: 'A cooler summer across Europe the following year', correct: true, why: 'Correct — a change to the climate.' },
              { text: 'Homes buried by ash so families cannot return', why: 'That is social — homelessness.' },
              { text: 'Airlines losing money as flights are grounded for days', why: 'That is economic.' },
              { text: 'A government paying to resettle islanders', why: 'That is economic — as at Montserrat.' }
            ] },
          { type: 'mcq',
            stem: 'How many people are estimated to have died in volcanic eruptions in the last 500 years?',
            teach: 'An estimated 200,000 — far fewer than from earthquakes or floods.',
            options: [
              { text: 'About 200,000', correct: true, why: 'Yes — much lower than other natural disasters such as earthquakes and floods.' },
              { text: 'About 20,000', why: 'Nevado del Ruiz alone killed over 20,000.' },
              { text: 'About 2 million', why: 'Far too high for the textbook estimate.' },
              { text: 'About 20 million', why: 'Far too high for the textbook estimate.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       6 — BENEFITS
       ====================================================== */
    {
      id: 'volcanic-benefits', num: 6,
      title: 'The Benefits',
      subtitle: 'New land, rich soil, minerals, energy and tourists',
      specIds: ['ii'],
      blocks: [
        { type: 'text', html:
          '<p>Despite their destructive image, volcanoes can benefit both people and the ' +
          'environment. The textbook even notes that volcanoes may have been the seed bed of all ' +
          'life on Earth. Five benefits, each with places.</p>' },

        { type: 'heading', text: '1 · Land creation' },
        { type: 'text', html:
          '<p>In 1963 a fishing fleet off the south coast of Iceland saw smoke rise from the sea ' +
          'and went to help what they thought was a boat in distress. They watched the summit of ' +
          'an underwater volcano breach the surface to form a new island, <strong>Surtsey</strong> ' +
          '— a chance for scientists to study a prisere and ecological succession. On ' +
          '<strong>Heimaey</strong> in 1973, Eldfell destroyed hundreds of houses, but the lava ' +
          'that threatened to block the harbour was stopped and actually improved the shelter for ' +
          'the fishing fleet. Volcanic islands such as Hawaii and the Antilles in the Caribbean ' +
          'developed unique plants and animals, increasing global biodiversity.</p>' },

        { type: 'heading', text: '2 · Fertile soils' },
        { type: 'text', html:
          '<p>Some lava flows and ash falls weather into rich, fertile soils; those rich in ' +
          'potassium or phosphorus are highly valued. <strong>Over 20% of Sicily\'s population</strong> ' +
          'lives and depends on the fertile slopes of Mt Etna — olive and orange groves and ' +
          'vineyards. Most of Italy has poor limestone soils, but around Naples the soils are more ' +
          'fertile because of past eruptions of Vesuvius. For the natural environment: in the three ' +
          'years after the 1912 eruption of Katmai, Alaska, the ash produced the tallest grass and ' +
          'largest berry crop ever known.</p>' },

        { type: 'heading', text: '3 · Minerals' },
        { type: 'text', html:
          '<p>Volcanic deposits supply sulphur, pumice, arsenic and boric acid. Pumice is an ' +
          'abrasive in soaps and cleaners; ash and pumice are aggregate for cement. Gold, uranium, ' +
          'opals and onyx are found in volcanic areas, and diamonds form in narrow channels called ' +
          'kimberlite pipes. At <strong>Ijen</strong> in Indonesia, workers climb into the 200 m ' +
          'deep crater to mine and carry out blocks of sulphur — on alternate days only, because ' +
          'the air harms their breathing.</p>' },

        { type: 'heading', text: '4 · Energy' },
        { type: 'text', html:
          '<p>Volcanic steam generates electricity in Iceland, New Zealand, Italy and the USA. The ' +
          'largest plant, <strong>The Geysers</strong> in California, generates 1,000 MW — said to ' +
          'be enough for San Francisco, a city of 800,000. Reykjavik gets most of its heating from ' +
          'geothermal water: over 50,000 homes receive water heated naturally to 87°C. Geothermal ' +
          'sources supply from 14% (Costa Rica) to 51% (Kenya) of national energy needs, releasing ' +
          'a small fraction of the carbon dioxide of fossil fuel plants.</p>' },

        { type: 'heading', text: '5 · Tourism' },
        { type: 'text', html:
          '<p>The 2001 eruption of Etna coincided with the holiday season, and thousands of visitors ' +
          'were flown, coached and sailed in to watch. Old Faithful in Yellowstone erupts around ' +
          'every 95 minutes for tens of thousands of visitors a year. Vesuvius and Pompeii attract ' +
          '400,000 and 2 million visitors a year. Mt Fuji\'s beauty is a priceless asset. The ' +
          'Giant\'s Causeway — Northern Ireland\'s leading tourist attraction — had over 850,000 ' +
          'visitors in 2015. The spin-off is common to all tourism: jobs and income from guides, ' +
          'accommodation, catering, transport and souvenirs.</p>' },

        { type: 'data', facts: [
          { value: '20+', unit: '%', label: 'Sicily\'s population living off Etna\'s slopes' },
          { value: '1,000', unit: 'MW', label: 'The Geysers, California', detail: 'Enough for San Francisco (800,000 people).' },
          { value: '87', unit: '°C', label: 'Geothermal water heating Reykjavik homes', detail: 'Over 50,000 homes (textbook).' },
          { value: '850,000+', label: 'Visitors to the Giant\'s Causeway, 2015' }
        ] },

        { type: 'match', title: 'Benefit to place',
          prompt: 'Drag each place onto the benefit it illustrates.',
          pairs: [
            { left: 'Land creation', right: 'Surtsey, Iceland, 1963' },
            { left: 'Fertile soils', right: 'Olive and orange groves on Etna' },
            { left: 'Minerals', right: 'Sulphur carried out of Ijen crater' },
            { left: 'Energy', right: 'The Geysers, California' },
            { left: 'Tourism', right: 'Old Faithful, Yellowstone' }
          ] },

        { type: 'classify', title: 'Who benefits?',
          prompt: 'Sort each benefit: does it mainly help people and the economy, or the natural environment?',
          columns: ['Socio-economic', 'Environmental'],
          items: [
            { text: 'Jobs for guides and hotel staff near Vesuvius', col: 'Socio-economic' },
            { text: 'Sulphur sold from Ijen', col: 'Socio-economic' },
            { text: 'Vineyards on the slopes of Etna', col: 'Socio-economic' },
            { text: 'Tallest grass ever known after Katmai', col: 'Environmental' },
            { text: 'Unique plants and animals on new volcanic islands', col: 'Environmental' },
            { text: 'New bare land on Surtsey, colonised by plants from scratch', col: 'Environmental' }
          ] },

        { type: 'callout', genre: 'examtip', title: 'Some benefits are both',
          html: '<p>Geothermal energy is the textbook\'s example of a benefit that is ' +
          '<em>both</em> economic and environmental: cheap heat and power, and low carbon. Saying ' +
          'so — and explaining why — is the kind of link that lifts an answer.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — the benefits', items: [
          { type: 'mcq',
            stem: 'Why do so many Sicilians live on the slopes of an active volcano?',
            teach: 'Weathered lava and ash make rich, fertile soils.',
            options: [
              { text: 'Weathered volcanic material makes rich, fertile soil', correct: true, why: 'Yes — olives, oranges and vines give high yields.' },
              { text: 'Etna never erupts any more', why: 'Etna is Europe\'s most active volcano, with activity most years.' },
              { text: 'The slopes are protected from lava flows by earth barriers', why: 'Barriers failed at Zafferana; they are not why people settle there.' },
              { text: 'Geothermal power is free on the slopes', why: 'The textbook links settlement on Etna to soils, not energy.' }
            ] },
          { type: 'mcq',
            stem: 'Which benefit does Surtsey (1963) illustrate?',
            teach: 'Land creation — a new island from an underwater eruption.',
            options: [
              { text: 'Land creation', correct: true, why: 'Correct — the summit of an underwater volcano breached the sea surface.' },
              { text: 'Geothermal energy', why: 'Surtsey is famous for forming, not for power.' },
              { text: 'Mineral extraction', why: 'That would be Ijen\'s sulphur.' },
              { text: 'Fertile soils', why: 'That would be Etna or Naples.' }
            ] },
          { type: 'cloze', title: 'Heat from below',
            teach: 'The Geysers, California: 1,000 MW. Reykjavik: over 50,000 homes heated by water at 87°C.',
            prompt: 'Fill each gap.',
            segments: [
              { t: 'txt', text: 'The largest geothermal plant, The ' },
              { t: 'gap', answer: 'Geysers', alt: ['Geyser'] },
              { t: 'txt', text: ' in California, generates 1,000 MW. Over 50,000 homes in ' },
              { t: 'gap', answer: 'Reykjavik', alt: ['Reykjavík'] },
              { t: 'txt', text: ' are heated by water at 87°C.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       7 — MANAGING VOLCANIC ACTIVITY
       ====================================================== */
    {
      id: 'managing-volcanoes', num: 7,
      title: 'Predict, Protect, Prepare',
      subtitle: 'How countries get ready for an eruption — and why it sometimes goes wrong',
      specIds: ['iii'],
      blocks: [
        { type: 'callout', genre: 'speclink', title: 'The evaluation statement',
          html: '<p>Statement (iii) asks you to <strong>evaluate</strong> how a country prepares ' +
          'for and responds to volcanic activity. This chapter gives you the general tools and ' +
          'the yardsticks; Chapters 8 and 9 apply them to two real countries.</p>' },

        { type: 'heading', text: 'The three Ps' },
        { type: 'steps', items: [
          '<strong>Prediction</strong> — when, where and exactly what is going to happen.',
          '<strong>Protection</strong> — developing physical structures to improve safety.',
          '<strong>Preparation</strong> — raising awareness and educating people in how to be ready for, and react to, the event.'
        ] },
        { type: 'text', html:
          '<p>Because volcanoes also bring benefits — fertile soils, tourism — management has a ' +
          'positive side too: developing those resources without increasing the risk.</p>' },

        { type: 'heading', text: 'Prediction' },
        { type: 'text', html:
          '<p>Some volcanoes are highly predictable, such as Mauna Loa in Hawaii or Etna. Others ' +
          'are not. Of the <strong>700 active volcanoes</strong>, only around <strong>70</strong> ' +
          'are continuously surveyed — mostly in Japan, New Zealand, Iceland and the USA. A good ' +
          'prediction needs the <em>time</em> and <em>length</em> of an eruption, and also its ' +
          '<em>scale</em> and the <em>nature of its impacts</em>. Getting any one wrong could be ' +
          'more disastrous than no prediction at all.</p>' },

        { type: 'heading', text: 'Monitoring the warning signs' },
        { type: 'text', html:
          '<p>Magma moving upwards causes earth tremors and bulging of the surface. The precursors ' +
          'to watch are local seismic events, deformation of the ground, and steam or gas release ' +
          '— plus melting snow caps, changing crater lake levels and dying vegetation.</p>' },

        { type: 'match', title: 'Tool to what it measures',
          prompt: 'Drag each measurement onto the monitoring tool that makes it.',
          pairs: [
            { left: 'Seismometer', right: 'Earth tremors as magma rises' },
            { left: 'Tiltmeter', right: 'Rises, falls or bulges in the surface' },
            { left: 'Correlation spectrometer', right: 'Changes in the gases released' },
            { left: 'Thermal infrared satellite', right: 'Heat radiated by the volcano' },
            { left: 'Gravity and magnetism survey', right: 'Subtle changes as new magma moves below' }
          ] },

        { type: 'callout', genre: 'place', place: 'Montserrat',
          html: '<p>Since 1995 scientists have tracked the Soufrière Hills volcano with satellite ' +
          'remote sensing, plotting lava flows and gas emissions using ultraviolet filters on ' +
          'camera shots.</p>' },

        { type: 'text', html:
          '<p><strong>Hazard mapping</strong> uses past eruptions and field surveys to show where ' +
          'each hazard is likely to reach. Weeks before the 1991 eruption, the USGS produced a map ' +
          'for Mt Pinatubo that correctly predicted the three main impacts. In the longer term, ' +
          'maps allow <strong>land-use planning</strong>: transport routes, hospitals and emergency ' +
          'stations kept out of risk areas, or designed for them.</p>' },

        { type: 'heading', text: 'When prediction fails' },
        { type: 'text', html:
          '<p>Seismic activity does not guarantee an eruption — Vesuvius has shown strong activity ' +
          'several times without one. Prediction is often right about timing but wrong about scale ' +
          'or direction.</p>' },

        { type: 'match', title: 'What went wrong?',
          prompt: 'Drag each failure onto the place where it happened.',
          pairs: [
            { left: 'Mt St Helens, 1980', right: 'Timing right — but the blast went sideways, beyond the 5 km zone' },
            { left: 'Nevado del Ruiz, 1985', right: 'Eruption declared not imminent the day before it happened' },
            { left: 'Mammoth Lake, 1980', right: 'People evacuated, no eruption, residents angry' },
            { left: 'Mt Ontake, 2014', right: 'Erupted with no significant earthquakes detected' }
          ] },

        { type: 'callout', genre: 'howdoweknow', title: 'The search for a reliable signal',
          html: '<p>A USGS scientist has argued that a seismic pattern called a ' +
          '<strong>long-period event</strong> — a particular frequency of movement linked to ' +
          'rising magma — is a reliable indicator, and laboratory models are being built to test ' +
          'it. Confidence was dented when Mt Ontake in Japan erupted in September 2014 without any ' +
          'significant earthquakes being detected.</p>' },

        { type: 'heading', text: 'Protection' },
        { type: 'text', html:
          '<p>Active intervention is rare. On <strong>Heimaey</strong>, Iceland, in 1973, trawlers ' +
          'and coastguard boats turned sea-water hoses on the advancing lava to cool and solidify ' +
          'it. On <strong>Etna</strong> in 1991–1993, when the town of Zafferana was threatened, ' +
          'quickly built earth barriers failed — but explosives set off nearer the source forced ' +
          'the lava into a new artificial channel that missed the town. Smaller-scale protection ' +
          'includes reinforced roofs.</p>' },

        { type: 'text', html:
          '<p>The textbook sets out four management options for any natural hazard:</p>' +
          '<div class="tbl-wrap"><table class="tbl">' +
          '<thead><tr><th>Option</th><th>Consequences</th></tr></thead><tbody>' +
          '<tr><td>1. Do nothing</td><td>Disasters may occur</td></tr>' +
          '<tr><td>2. Protect people from hazards</td><td>May not be possible and may reduce risk perception</td></tr>' +
          '<tr><td>3. Avoid the hazard</td><td>May not be possible and may limit development</td></tr>' +
          '<tr><td>4. Live with the hazards</td><td>Socio-economic life integrated with the threats and opportunities</td></tr>' +
          '</tbody></table></div>' },

        { type: 'heading', text: 'Preparation' },
        { type: 'text', html:
          '<p>Preparation involves the people at risk, the emergency services and local government, ' +
          'making sure information reaches people accurately and quickly so the most important ' +
          'response can happen — <strong>evacuation</strong>. Getting out of the way is often the ' +
          'only real response, and it takes good pre-planning to move large numbers of people fast ' +
          'and far enough. At Pinatubo, the 900 deaths were only <strong>5%</strong> of the probable ' +
          'total had ample warning not been given.</p>' +
          '<p><strong>Alert systems</strong> communicate how likely an eruption is. They usually have ' +
          'four to six stages, numbered or colour-coded. New Zealand\'s system, set by GNS Science ' +
          '(version 3.0, 2014), runs from 0 to 5.</p>' },

        { type: 'sequence', title: 'New Zealand\'s alert levels',
          prompt: 'Put the levels in order from 0 (lowest) to 5 (highest).',
          startAt: 0,
          items: [
            'No volcanic unrest',
            'Minor volcanic unrest',
            'Moderate to heightened volcanic unrest',
            'Minor volcanic eruption',
            'Moderate volcanic eruption',
            'Major volcanic eruption'
          ] },

        { type: 'callout', genre: 'didyouknow', title: 'Read the small print',
          html: '<p>The New Zealand chart warns that an eruption may occur at <em>any</em> level, ' +
          'and that levels may not move in sequence, because activity can change rapidly.</p>' },

        { type: 'heading', text: 'Short-term and long-term responses' },
        { type: 'text', html:
          '<p>The immediate response is <strong>evacuation</strong>; its scale and length depend on ' +
          'the eruption. On <strong>Montserrat</strong>, people were moved to neighbouring islands ' +
          'in preparation; the 1997 eruption killed 19, destroyed Plymouth, and the southern half ' +
          'of the island was abandoned — over 20 years on, Montserratians have yet to return to ' +
          'their former way of life. By contrast, in the villages on <strong>Etna</strong>, ash on ' +
          'tiled roofs and streets is swept up, washed down or given away as souvenirs within days.</p>' +
          '<p><strong>Long-term</strong> preparedness means hazard maps, evacuation strategies, ' +
          'designated shelter zones, emergency camps, and stored food and water. It also means ' +
          'making sure tourism does not raise the risk: visits to recently active craters are ' +
          'normally limited to researchers.</p>' },

        { type: 'classify', title: 'Which P?',
          prompt: 'Sort each action under prediction, protection or preparation.',
          columns: ['Predict', 'Protect', 'Prepare'],
          items: [
            { text: 'Tiltmeters on the crater rim', col: 'Predict' },
            { text: 'Sampling the gases from a vent', col: 'Predict' },
            { text: 'Explosives to divert lava on Etna', col: 'Protect' },
            { text: 'Sea-water hoses on Heimaey\'s lava', col: 'Protect' },
            { text: 'Reinforced roofs', col: 'Protect' },
            { text: 'A numbered alert-level system', col: 'Prepare' },
            { text: 'Evacuation drills in schools', col: 'Prepare' },
            { text: 'Stored emergency food and water', col: 'Prepare' }
          ] },

        { type: 'callout', genre: 'examtip', title: 'Evaluate, don\'t list',
          html: '<p>Every measure in this chapter has a yardstick you can judge it by: ' +
          '<em>lives saved, money saved, accuracy, speed, and who was left out</em>. An evaluation ' +
          'answer takes each action, says how well it worked by one of those yardsticks, and gives ' +
          'the evidence.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — the three Ps', items: [
          { type: 'mcq',
            stem: 'Why did people still die at Mt St Helens even though the timing of the 1980 eruption was well predicted?',
            teach: 'The direction was wrong: the blast went sideways beyond the 5 km zone.',
            options: [
              { text: 'The blast went sideways, beyond the exclusion zone', correct: true, why: 'Yes — the north flank collapsed and the blast was lateral.' },
              { text: 'There was no exclusion zone at all', why: 'A 5 km exclusion zone was set up.' },
              { text: 'Scientists told everyone it was not about to erupt at all', why: 'That happened at Nevado del Ruiz in 1985.' },
              { text: 'No monitoring equipment was in place', why: 'It was closely monitored.' }
            ] },
          { type: 'mcq',
            stem: 'Of about 700 active volcanoes, roughly how many are continuously surveyed?',
            teach: 'Around 70.',
            options: [
              { text: 'Around 70', correct: true, why: 'Correct — about one in ten.' },
              { text: 'Around 7', why: 'Too few; around 70 are.' },
              { text: 'Around 350', why: 'Too many; only around 70 are.' },
              { text: 'All of them', why: 'Far from it — only around 70.' }
            ] },
          { type: 'mcq',
            stem: 'At Zafferana on Etna in 1991–1993, what finally saved the town?',
            teach: 'Explosives near the source sent the lava into a new channel.',
            options: [
              { text: 'Explosives sent the lava into a new artificial channel', correct: true, why: 'Yes — after the earth barriers had failed.' },
              { text: 'Earth barriers built across the valley stopped the flow', why: 'The barriers failed.' },
              { text: 'Hoses spraying sea water cooled the lava until it set', why: 'That was Heimaey, Iceland, in 1973.' },
              { text: 'The flow stopped on its own before reaching the houses', why: 'It took active intervention.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       8 — CASE STUDY: MT PINATUBO 1991
       ====================================================== */
    {
      id: 'pinatubo', num: 8,
      title: 'Case Study: Mt Pinatubo, 1991',
      subtitle: 'How the Philippines prepared for and responded to a massive eruption',
      specIds: ['iii'],
      blocks: [
        { type: 'callout', genre: 'speclink', title: 'Your small-scale case study',
          html: '<p>This is the case study for statement (iii): <em>evaluate how a country prepares ' +
          'for and responds to volcanic activity</em>. Learn it in five parts — preparation, ' +
          'evaluation of the preparation, immediate response, long-term response, and an overall ' +
          'judgement. Each part has positives and negatives.</p>' },

        { type: 'text', html:
          '<p>Mt Pinatubo is on Luzon in the Philippines, on a destructive plate margin. After ' +
          'centuries of dormancy it erupted on <strong>15 June 1991</strong>. Around ' +
          '<strong>1 million people</strong> lived nearby. Its debris cloud was 16 km wide and ' +
          'rose more than 30 km; ash 10 cm deep covered a 60 km radius; over 20 million tonnes of ' +
          'material were released.</p>' },

        { type: 'data', facts: [
          { value: '15 June', label: 'Date of the main eruption, 1991' },
          { value: '~1 million', label: 'People living near the volcano' },
          { value: '~850–900', label: 'Deaths', detail: 'The revision book says about 850; the textbook table says 900.' },
          { value: '5,000–20,000', label: 'Lives saved, USGS/PHIVOLCS estimate', detail: 'Your scaffold sheet puts it at over 20,000.' }
        ] },

        { type: 'keyterms', terms: [
          { term: 'PHIVOLCS', def: 'Philippine Institute of Volcanology and Seismology.' },
          { term: 'USGS', def: 'United States Geological Survey.' },
          { term: 'Aeta', def: 'The indigenous tribal people who lived on the slopes of Pinatubo.' }
        ] },

        { type: 'sim', id: 'pinatubo',
          caption: 'Step through the ten weeks from the first steam to the eruption, then compare the predicted ash with what fell.' },

        { type: 'heading', text: '1 · Preparation: monitoring' },
        { type: 'text', html:
          '<p>On <strong>2 April 1991</strong> steam emissions were seen from the side of the ' +
          'volcano — the Aeta reported them — and PHIVOLCS scientists arrived to monitor on site. ' +
          'A <strong>10 km danger zone</strong> was declared. A USGS team arrived with ' +
          'seismometers, tiltmeters and other equipment. They recorded <strong>40–150 earthquakes ' +
          'a day</strong>, and daily flights with correlation spectrometers found sulphur dioxide ' +
          'rising from <strong>500 to 5,000 tonnes a day</strong> in five weeks. Field studies of ' +
          'old ash, lahar and pyroclastic deposits showed it had erupted only four or five times in ' +
          '2,000 years — a sign the eruption would be explosive.</p>' },

        { type: 'heading', text: '2 · Preparation: the hazard map and evacuation' },
        { type: 'text', html:
          '<p>The scientists produced a <strong>hazard map</strong> of the likely extent of ash ' +
          'fall, lahars and pyroclastic flows. As earthquakes increased and sulphur dioxide fell ' +
          'slightly — the magma was holding on to its gas, so the eruption would be highly explosive ' +
          '— phased evacuations were ordered.</p>' },

        { type: 'sequence', title: 'The countdown',
          prompt: 'Put the events of 1991 in order.',
          items: [
            'Steam seen from the side of the volcano (2 April)',
            'PHIVOLCS declares a 10 km danger zone',
            'USGS records rising sulphur dioxide and daily earthquakes',
            '20,000 people within 10 km evacuated (3 June)',
            '120,000 people within 18 km evacuated (7 June)',
            'Clark Air Base and people within 60 km evacuated (10 June)',
            'The main eruption (15 June)'
          ] },

        { type: 'callout', genre: 'place', place: 'Clark Air Base',
          html: '<p>Your scaffold sheet records that on 10 June the US air base, with 14,000 people, ' +
          'and a further 300,000 people from Angeles or within 60 km were evacuated. Aircraft were ' +
          'moved out of the way: the US Air Force averted about $200 million in losses, and ' +
          'Philippine and commercial airlines saved $50–100 million.</p>' },

        { type: 'heading', text: '3 · Evaluating the preparation' },
        { type: 'text', html:
          '<p><strong>Positive.</strong> The hazard map proved largely accurate: every area predicted ' +
          'to be affected was. Relatively few people died for an eruption of this size near about a ' +
          'million people. Only 20 of the 20,000 Aeta on the volcano were killed. Monitoring cost ' +
          'only about <strong>$1.5 million</strong> and the evacuations about <strong>$40 million</strong> ' +
          '— far less than the losses averted.</p>' +
          '<p><strong>Negative.</strong> The map <strong>underestimated the extent</strong> of the ' +
          'hazards: it predicted ash about 40 km to the east, but ash travelled about 65 km in ' +
          'places. And <strong>Typhoon Yunya</strong> arrived at the same time: its heavy rain added ' +
          'weight to the ash on roofs, causing more collapse than forecast — including schools, ' +
          'hospitals and thousands of houses in Olongapo.</p>' },

        { type: 'classify', title: 'Strength or weakness of the preparation?',
          prompt: 'Sort each point.',
          columns: ['Strength', 'Weakness'],
          items: [
            { text: 'Every area on the hazard map was affected', col: 'Strength' },
            { text: 'Monitoring cost only about $1.5 million', col: 'Strength' },
            { text: 'Only 20 of 20,000 Aeta on the volcano died', col: 'Strength' },
            { text: 'Aircraft moved away, averting losses', col: 'Strength' },
            { text: 'Ash travelled about 65 km, not the 40 km predicted', col: 'Weakness' },
            { text: 'Typhoon rain made wet ash heavy enough to collapse roofs', col: 'Weakness' }
          ] },

        { type: 'heading', text: '4 · The immediate response' },
        { type: 'text', html:
          '<p><strong>Positive.</strong> The National Disaster Co-ordinating Council was mobilised ' +
          'for evacuation, rescue and relief, providing shelter, sanitation, health care and basic ' +
          'education in the evacuation centres. Health advisories warned that the fine ash could ' +
          'irritate eyes and trigger asthma.</p>' +
          '<p><strong>Negative.</strong> Conditions in the centres were far from perfect. ' +
          'About <strong>600 of the 850 deaths</strong> may have been from disease in poor ' +
          'shelters — the Amoranto Velodrome in Quezon City housed 30,000 people. Many others moved ' +
          'to shanty towns in cities such as Angeles, where disease spread again. The Aeta suffered ' +
          'especially: hundreds of their children and elderly died of illness in lowland camps.</p>' },

        { type: 'heading', text: '5 · The long-term response' },
        { type: 'text', html:
          '<p><strong>Positive.</strong> A lahar warning system — rain gauges, acoustic monitors ' +
          'that detect the vibration of passing lahars, and manned watchpoints — was quickly set up ' +
          'and has saved hundreds of lives. The government set up <strong>Task Force Mt Pinatubo</strong> ' +
          'with a six-year mandate and a <strong>10 billion peso</strong> fund for resettlement ' +
          'centres, jobs, infrastructure repairs and relief. By 1996 every government department ' +
          'included post-eruption mitigation in its programmes.</p>' +
          '<p><strong>Negative.</strong> Engineers\' attempts to hold lahars behind dams and levees ' +
          'largely failed. Lahars on the Pasig-Potrero river (1991, 1992, 1994) killed dozens, and ' +
          'lahars have destroyed the homes of <strong>100,000 people</strong> since the eruption.</p>' },

        { type: 'classify', title: 'Short term or long term?',
          prompt: 'Sort each response.',
          columns: ['Immediate response', 'Long-term response'],
          items: [
            { text: 'Health advice about ash and asthma', col: 'Immediate response' },
            { text: 'Evacuation centres with basic education', col: 'Immediate response' },
            { text: 'Rescue and relief by the Disaster Co-ordinating Council', col: 'Immediate response' },
            { text: 'Rain gauges and acoustic lahar monitors', col: 'Long-term response' },
            { text: 'Task Force Mt Pinatubo\'s resettlement centres', col: 'Long-term response' },
            { text: 'Dams and levees to hold back lahars', col: 'Long-term response' }
          ] },

        { type: 'callout', genre: 'keypoint', title: 'The overall judgement',
          html: '<p>The revision book\'s verdict: thanks to the scientists and authorities, a massive ' +
          'eruption had a relatively small impact on human lives, so the <strong>preparation was ' +
          'very effective</strong>. The response helped a very large number of evacuees, but ' +
          '<strong>disease in inadequate shelters claimed more lives than the eruption itself</strong>. ' +
          'Despite the lahars, the long-term actions have been largely effective.</p>' },

        { type: 'callout', genre: 'howdoweknow', title: 'When sources disagree',
          html: '<p>Your sources give slightly different figures. Dormancy: over 500 years (revision ' +
          'book) or 600 years (scaffold sheet). Deaths: about 850 (revision book) or 900 (textbook). ' +
          'Lives saved: 5,000–20,000 (revision book) or over 20,000 (scaffold sheet). Size: the ' +
          'second largest eruption of the 20th century (scaffold sheet) or the world\'s largest in ' +
          'the last 100 years (textbook). Pick one figure, use it consistently, and you will not be ' +
          'penalised.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — Pinatubo', items: [
          { type: 'mcq',
            stem: 'Why did a slight fall in sulphur dioxide in early June worry the scientists?',
            teach: 'The magma was holding on to its gas, so the eruption would be highly explosive.',
            options: [
              { text: 'The magma was trapping its gas, so it would be highly explosive', correct: true, why: 'Yes — that is why phased evacuations were ordered.' },
              { text: 'It meant the volcano was calming down and slowly going back to sleep', why: 'The opposite: earthquakes were increasing at the same time.' },
              { text: 'It showed that a lahar was about to pour down the valleys', why: 'Lahars need water and ash; gas readings do not show them.' },
              { text: 'It meant the gas instruments had broken down in the ash', why: 'The readings were real and acted on.' }
            ] },
          { type: 'mcq',
            stem: 'What made roof collapse worse than the scientists forecast?',
            teach: 'Typhoon Yunya\'s heavy rain added weight to the ash.',
            options: [
              { text: 'Typhoon rain soaking the ash and making it heavy', correct: true, why: 'Correct — Typhoon Yunya arrived at the same time.' },
              { text: 'A lava flow reaching the town of Olongapo', why: 'The collapses were from the weight of ash, not lava.' },
              { text: 'An earthquake that shook the area after the eruption', why: 'The sources point to rain on the ash.' },
              { text: 'A tsunami that struck along the nearby coast', why: 'No tsunami is recorded for Pinatubo.' }
            ] },
          { type: 'mcq',
            stem: 'Which was the biggest weakness of the immediate response?',
            teach: 'Disease in overcrowded evacuation centres — about 600 deaths.',
            options: [
              { text: 'Disease spreading in overcrowded evacuation centres', correct: true, why: 'Yes — perhaps 600 of the 850 deaths.' },
              { text: 'No one was evacuated before the eruption', why: 'Tens of thousands were evacuated in phases.' },
              { text: 'The hazard map was never published', why: 'It was produced and used to guide evacuations.' },
              { text: 'The air base refused to move its aircraft or its families away', why: 'Aircraft were moved, saving $200 million.' }
            ] },
          { type: 'cloze', title: 'Pinatubo in numbers',
            teach: '10 km danger zone first; ash reached about 65 km, not 40 km; monitoring cost about $1.5 million.',
            prompt: 'Fill each gap.',
            segments: [
              { t: 'txt', text: 'On 3 June, 20,000 people within ' },
              { t: 'gap', answer: '10', show: 0, alt: ['ten'] },
              { t: 'txt', text: ' km were evacuated. The map predicted ash about 40 km east, but it reached about ' },
              { t: 'gap', answer: '65', show: 0 },
              { t: 'txt', text: ' km. Monitoring cost only about $' },
              { t: 'gap', answer: '1.5', show: 0 },
              { t: 'txt', text: ' million.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       9 — CASE STUDY: EYJAFJALLAJÖKULL, ICELAND, 2010
       ====================================================== */
    {
      id: 'iceland-2010', num: 9,
      title: 'Case Study: Eyjafjallajökull, Iceland, 2010',
      subtitle: 'A rich country that has chosen to live with its volcanoes',
      specIds: ['iii'],
      blocks: [
        { type: 'callout', genre: 'speclink', title: 'A second country to compare',
          html: '<p>Your textbook uses Iceland as its case study for statement (iii). Learn it ' +
          'alongside Pinatubo: the contrast between a poorer, densely peopled country and a ' +
          'rich, thinly peopled one is exactly what lifts an evaluation into the top level.</p>' },

        { type: 'text', html:
          '<p>Iceland sits on the Mid-Atlantic Ridge, a constructive margin, above a hot spot. ' +
          'Recent events include <strong>Eyjafjallajökull</strong> (2010), Grimsvötn (2011) and ' +
          'Holuhraun (2013–14), with Katla and Krafla still restless. Only ' +
          '<strong>333,000</strong> people live there — about the same as Belfast — most of them ' +
          'around the capital; elsewhere there are fewer than 2 people per km². Iceland has ' +
          'learned the hard way: the Laki eruption of 1783 killed over 9,300 people, about one in ' +
          'four of the population.</p>' },

        { type: 'callout', genre: 'keypoint', title: 'Iceland\'s choice: live with the hazards',
          html: '<p>Of the four options in Chapter 7, doing nothing is unrealistic, protection is ' +
          'unlikely at the scale of Iceland\'s volcanoes, and avoidance has limited relevance on ' +
          'an island built by volcanoes. So option 4 — <strong>living with the hazards</strong>, ' +
          'with social and economic life built around both the threats and the opportunities — ' +
          'is the logical choice.</p>' },

        { type: 'heading', text: 'Preparation: monitoring' },
        { type: 'text', html:
          '<p>Since independence in 1944 Iceland has monitored its own volcanoes. The ' +
          '<strong>Icelandic Volcanological Institute</strong> (University of Iceland) works ' +
          'with the <strong>Icelandic Meteorological Office</strong>. Since the early 1990s a ' +
          'network of 30–40 seismographs, locally made and mostly run by local people, has ' +
          'covered the island — though only a few could be read remotely from Reykjavik.</p>' },

        { type: 'heading', text: 'The 2010 eruption' },
        { type: 'text', html:
          '<p>Eyjafjöll is a 1,666 m peak beneath a 150 m-thick ice sheet, dormant for almost ' +
          '200 years. In March 2010 small vents and a 500 m fissure opened. In April a central ' +
          'vent erupted at <strong>VEI 4</strong>: magma meeting ice exploded into fine ash that ' +
          'rose 11,000 m. The acidic ash cut soil fertility and made water undrinkable, and ' +
          '<strong>jökulhlaups</strong> destroyed 20 farms and sections of Route 1, the ring road.</p>' },

        { type: 'heading', text: 'The immediate response' },
        { type: 'text', html:
          '<p>In April, 700 people were evacuated by Civil Protection and Emergency Management ' +
          'with fire and ambulance crews, some by helicopter; most were home within two days. ' +
          'Four sections of embanked highway were <strong>deliberately removed</strong> so ' +
          'meltwater could pass — far cheaper than losing the bridges. An ash emergency was ' +
          'declared on 14 April; people were warned by text and given face masks. Little ash fell ' +
          'on Reykjavik, and local flights resumed almost at once.</p>' },

        { type: 'heading', text: 'The wider impacts' },
        { type: 'text', html:
          '<p>Ash rose over 10 km into the westerlies and the jet stream and drifted over Europe. ' +
          'Ash is dangerous to aircraft — it cuts visibility, scratches windscreens and can stop ' +
          'engines — so European airspace closed.</p>' },
        { type: 'data', facts: [
          { value: '6 days', label: 'Flights grounded across Europe' },
          { value: '95,000', label: 'Flights cancelled', detail: 'Millions of passengers stranded.' },
          { value: '$200M', label: 'Lost by airlines each day' },
          { value: '$3M', label: 'Lost each day by the cut-flower trade' }
        ] },
        { type: 'text', html:
          '<p>At home, harvests fell for two years and some farmers went bankrupt; greenhouses ' +
          'were lost and food had to be imported; south-coast fishing ports closed; tourism dipped; ' +
          'national debt rose and Iceland endured a three-year recession.</p>' },

        { type: 'classify', title: 'Local or international?',
          prompt: 'Sort each impact by where it was felt.',
          columns: ['In Iceland', 'Beyond Iceland'],
          items: [
            { text: '20 farms destroyed by jökulhlaups', col: 'In Iceland' },
            { text: 'Harvests reduced for two years', col: 'In Iceland' },
            { text: 'South-coast fishing ports closed', col: 'In Iceland' },
            { text: '95,000 flights cancelled', col: 'Beyond Iceland' },
            { text: 'Millions of passengers stranded', col: 'Beyond Iceland' },
            { text: 'Cut-flower trade losing $3M a day', col: 'Beyond Iceland' }
          ] },

        { type: 'heading', text: 'The long-term response' },
        { type: 'text', html:
          '<p>The EU-funded <strong>FutureVolc</strong> project — three years, 26 member states ' +
          '— added gas detectors, GPS, heat sensors and seismometers. In 2016 a three-day ' +
          'exercise rehearsed a Katla eruption; the Scientific Advisory Board (the Met Office, the ' +
          'University of Iceland and Civil Protection) tested ash sampling and real-time data ' +
          'streaming, and the weaknesses it found became FutureVolc\'s focus.</p>' },

        { type: 'callout', genre: 'place', place: 'Katla',
          html: '<p>Katla has erupted nine times in 500 years, at intervals of 13 to 102 years, ' +
          'from a 10 km-wide caldera under the ice — and it is about 100 years since the last. ' +
          'A jökulhlaup could reach the lowlands in 90 minutes, yet evacuation takes 2–4 hours. ' +
          'So Katla has five tilt stations; an annual Information Day on 18 October (the date of ' +
          'the 1918 eruption); drills in workplaces and schools; warnings by radio, text and ' +
          'flares; evacuation centres on higher ground; and printed advice for residents.</p>' },

        { type: 'heading', text: 'Evaluation' },
        { type: 'text', html:
          '<p>Two people were missing, believed drowned — but no one in Iceland has died from ' +
          'direct volcanic activity in over 100 years. The reasons: remoteness, low population ' +
          'density, monitoring, experience, wealth, an educated workforce and strong communities. ' +
          'Grimsvötn in 2011 was larger but predicted accurately, with earlier evacuation and ' +
          'better-planned road breaching. The economy recovered; the ash is improving the soil; ' +
          'tourism reached record levels; Route 1 was rebuilt and upgraded within months of both ' +
          'events; and the EU investment keeps the monitoring well equipped.</p>' },

        { type: 'classify', title: 'Pinatubo or Eyjafjallajökull?',
          prompt: 'Sort each point to the case study it belongs to.',
          columns: ['Pinatubo 1991', 'Eyjafjallajökull 2010'],
          items: [
            { text: 'About 1 million people lived nearby', col: 'Pinatubo 1991' },
            { text: 'Disease in shelters killed more than the eruption', col: 'Pinatubo 1991' },
            { text: 'A typhoon made the ash heavier', col: 'Pinatubo 1991' },
            { text: 'Fewer than 2 people per km² outside the capital', col: 'Eyjafjallajökull 2010' },
            { text: 'Roads breached on purpose to save bridges', col: 'Eyjafjallajökull 2010' },
            { text: 'Most evacuees home within two days', col: 'Eyjafjallajökull 2010' }
          ] },

        { type: 'callout', genre: 'examtip', title: 'Use the contrast',
          html: '<p>Name one case study in the question, but a sentence of comparison shows ' +
          'judgement: "Iceland\'s evacuees were home in two days, while Pinatubo\'s shelters ' +
          'became the deadliest part of the disaster." Wealth, population density and experience ' +
          'explain most of the difference.</p>' },

        { type: 'checkpoint', title: 'Checkpoint — Iceland', items: [
          { type: 'mcq',
            stem: 'Why were four sections of embanked highway removed on purpose in 2010?',
            teach: 'To let meltwater through — cheaper than losing the bridges.',
            options: [
              { text: 'To let floodwater pass and save the bridges', correct: true, why: 'Yes — a cheap sacrifice to protect costly bridges.' },
              { text: 'To stop tourists driving towards the eruption', why: 'The sources give flooding, not tourists, as the reason.' },
              { text: 'To make room for evacuation helicopters', why: 'Helicopters did not need the road removed.' },
              { text: 'Because the lava had already melted them', why: 'They were removed deliberately, before the floods.' }
            ] },
          { type: 'mcq',
            stem: 'Why did European airspace close?',
            teach: 'Fine ash in the jet stream threatens aircraft visibility, windscreens and engines.',
            options: [
              { text: 'Fine ash can stop jet engines', correct: true, why: 'Correct — it also cuts visibility and scratches windscreens.' },
              { text: 'Toxic gas reached ground level across Europe', why: 'It was the ash high in the atmosphere that mattered.' },
              { text: 'Lava destroyed Iceland\'s main airport', why: 'Local flights in Iceland resumed almost at once.' },
              { text: 'The eruption caused a tsunami', why: 'There was no tsunami.' }
            ] },
          { type: 'mcq',
            stem: 'Why does Katla worry planners more than most volcanoes?',
            teach: 'A jökulhlaup could arrive in 90 minutes, but evacuation takes 2–4 hours.',
            options: [
              { text: 'Floods could arrive faster than people can leave', correct: true, why: 'Yes — 90 minutes against 2–4 hours.' },
              { text: 'It has never been monitored by any scientists or instruments', why: 'It has five tilt stations.' },
              { text: 'It has no warning system of any kind at all', why: 'It has tilt stations, drills, texts and flares.' },
              { text: 'It erupts every single year without fail', why: 'Nine times in 500 years.' }
            ] }
        ] }
      ]
    },

    /* ======================================================
       10 — EXAM ROOM
       ====================================================== */
    {
      id: 'volcanic-exam', num: 10,
      title: 'The Exam Room',
      subtitle: 'Real questions, a real Level 3 answer, and two to write yourself',
      specIds: ['ii', 'iii'],
      blocks: [
        { type: 'text', html:
          '<p>Statements (ii) and (iii) are usually examined as 9-mark or 18-mark extended ' +
          'answers. Start by marking two answers yourself, then write your own.</p>' },

        { type: 'marker',
          qid: 'm-volc-ns2018',
          scriptLabel: 'A candidate\'s answer, published with the examiner\'s comments',
          question: 'June 2018 NS: With reference to places for illustration purposes, discuss the socio-economic and environmental hazards and benefits of volcanic activity. <strong>[18]</strong>',
          marks: 18,
          intro: 'This answer is reproduced exactly as it appears in your booklet, spelling ' +
            'included. Read it, decide which level it reaches and what mark you would give, ' +
            'then compare with the examiner.',
          answer:
            '<p>Pyroclastic flows are the deadliest hazards of a volcanic eruption. These superheated clouds of tephra and poisonous gases, which include hydrogen sulphide, have been the biggest killer in volcanic eruptions. The incineration of buildings and the surrounding landscape, such as at Mount St Helens, USA in May 1980 can result in ecological destruction as well as all vegetation and animals are destroyed, sometimes with a preceding air blast that can topple trees. President Carter compared the landscape of Mount St Helens to the Moon following the eruption.</p>' +
            '<p>After pyroclastic flows, the greatest hazard from a volcanic eruption is a lahar – a volcanic mudflow produced when ash mixes with meltwater from a snow or icecap, or even precipitation. As evidenced at Armero, Colombia in 1985 from Nevado del Ruiz, social hazards are evidenced as thousands of people can die from being buried beneath metres of scalding mud. There are social repercussions from the loss of loved ones and the psychological trauma of a repeat event if survivors choose to stay put in the area.</p>' +
            '<p>Slow-moving lava flows, although they can be quickly outrun at walking pace, also tend to destroy any structure in their path, including homes and businesses, resulting in socio-economic uncertainty with the loss of personal possessions and profit. At Heimaey, Iceland in 1973, lava flows from the volcano Eldfell resulted in the destruction of dozens of homes and threatened the island’s main industry of angling.</p>' +
            '<p>Despite the inherent danger, volcanoes can be among the most popular tourist attractions of their respective countries. Tourism operators will quickly be able to exploit the visual appeal and historical notoriety of the volcanoes to attract would-be sightseers. In Campania, Italy, Mount Vesuvius and the Roman city of Pompeii, destroyed in 79 AD, attract 400,000 and two million visitors annually – an obvious indicator of the potential for economic growth and investment in the area.</p>' +
            '<p>The steam produced continuously by active (and dormant) volcanoes can also be viwed as a ‘green’ renewable source of energy compared to fossil fuels. The Geysers plant in northern California, on average, produces 1000 MW of energy to supply 800,000 residents of San Francisco. In Reykjavik Iceland, 400,000 homes are also supplied by electricity from water that has been naturally heated to 87°C. As there is minimal risk to the environment it is easy to see why this is becoming a popular source of energy.</p>' +
            '<p>Volcanic soils, formed from the hardened ash and lava deposits, are also rich in nutrients such as potassium, making them one of the most fertile soils in the world. On Sicily, roughly 20% of inhabitants live in the vicinity of Mount Etna – the most active volcano in Europe – vineyards and grapes that are grown on the slopes of the mountain represent a substantial proportion of the island’s income – up to 25%. At Ijen, Indonesia, workers also mine for gold and uranium deposits within the crater, despite the presence of sulphur gases. This can also account for the large numbers of people who live in the vicinity of volcanoes – the economic benefits outweigh the life-threatening negatives.</p>' +
            '<p>To conclude, both the benefits and hazards of volcanoes are equally attractive and hazardous environmentally and socio-economically.</p>',
          bands: [
            { band: 'Level 1', range: 'Lowest marks', descriptor: 'Limited. Few hazards or benefits, little or no place reference, socio-economic and environmental aspects barely separated, little discussion.' },
            { band: 'Level 2', range: 'Middle marks', descriptor: 'Sound. Hazards and benefits both covered with some places, but the range is narrower, one of socio-economic or environmental is thin, and discussion is mostly description.' },
            { band: 'Level 3', range: 'Highest marks', descriptor: 'Excellent. A range of hazards and benefits, places referred to in context, socio-economic and environmental impacts both addressed, good terminology and some overall discussion.' }
          ],
          verdict: {
            by: 'examiner',
            band: 'Level 3', mark: '14',
            commentary:
              '<p>The examiner\'s comments, as printed in your booklet:</p>' +
              '<p>The benefits and hazards of volcanic activity in socio-economic and environmental terms are described with places referred to in context. A range of impacts is described. Quality of written communication is excellent. There is good use of appropriate terminology.</p>' +
              '<p>The question relates to Section 2 (ii) of the specification and requires reference to places, but not detailed case study. Discussion of both the hazardous and beneficial outcomes of volcanic activity are needed and these across socio-economic and environmental contexts. The command word ‘discuss’ indicates more than just factual description is expected though full evaluation is not directly demanded here.</p>' +
              '<p>In this response the candidate opts to structure their answer into two sections, one dealing with volcanic hazards and the other with volcanic benefits. Within each section place references and socio-economic and environmental aspects are addressed. It should be noted that it is equally valid to use a hazard/benefits structure or indeed any approach that covers the required areas.</p>' +
              '<p>In the hazards section, three distinct and relevant forms of volcanic activity are described –pyroclastic, flows, lahars and lavas flows. For each of these relevant places are clearly identified. The range of impacts described addresses all three of the required elements - social, economic and environmental impacts. In the second section the benefits rather than volcanic events form the structure of the answer. Nonetheless the section provides a very good range of exemplar locations and identifies positive impacts across the social, economic and environmental aspects. It would help if the candidate identified the impacts more consistently using the terms ‘socio-economic’ and ‘environmental’ directly. The final two sentences provide some overall context, in recognition of the command word ‘discuss’.</p>' +
              '<p>The response thereby merits a Level 3 award. Award Level 3: 14/18 marks</p>',
            caveat: 'The level names are the examiner\'s; the short descriptions on the three ' +
              'buttons are our summary of what the comments reward, because no mark ranges are ' +
              'printed in your sources. One figure to check: the answer says 400,000 homes in ' +
              'Reykjavik, while your textbook says over 50,000 — the answer is left exactly as written.'
          }
        },

        { type: 'callout', genre: 'examtip', title: 'How to turn 14 into 18',
          html: '<p>Take the examiner\'s two hints. Label every impact as <strong>socio-economic</strong> ' +
          'or <strong>environmental</strong> in so many words, and <strong>discuss</strong> ' +
          'throughout — weigh hazards against benefits as you go, not just in two closing ' +
          'sentences.</p>' },

        { type: 'marker',
          qid: 'm-volc-pinatubo',
          scriptLabel: 'A practice answer from your booklet — not a model answer',
          question: 'With reference to a small-scale study of volcanic activity, describe and evaluate how a country prepares for, and responds to, volcanic activity <strong>[18]</strong>',
          marks: 18,
          intro: 'Your booklet gives this answer as a marking task. It is reproduced exactly ' +
            'as printed. Decide its level and mark — and, most importantly, what is missing.',
          answer:
            '<p>The Aeta tribe observed rising steam emissions from the volcano\'s side in April 1991, and the issue was reported to the Philippine Institute of Volcanology and Seismology (PHIVOLCS). Scientists monitored the volcano through the use of seismometers which recorded 400+ small earthquakes daily. As further help was needed, the United States Geological Survey (USGS) arrived with tilt meters, 7 seismometers and other equipment. They recorded earthquakes at a depth of 8km which continued at a rate of 40-150 a day over a 5-6km area. Their daily flights over the volcano which involved using correlation spectrometers, led to the discovery that daily S02 levels rose steadily from 500t (mid-April) to 5,000t (end of May). Furthermore, they conducted field studies to examine the eruption history by studying deposits of ash, lahars and pyroclastic materials. From this USGS and PHIVOLCS made a Hazard Perception Map.</p>' +
            '<p>On 3 rd June, 20,000 people within the 10km danger zone were evacuated, by 7th June 120,000 people within 18km were evacuated. The US airforce basin, consisting of 14,000 people and a further 300,000 people from Angeles or within 60 kilometres, were evacuated on June 10th.</p>' +
            '<p>The immediate response to the eruption involves the Philippine government mobilising the National Disaster Co-ordinating Council to aid in the evacuation, rescue and response relief. They supplied shelter and sanitation facilities in the evacuation centres, as well as social services like health and basic education. Local people were educated on the alert systems.</p>' +
            '<p>However, poor conditions in the evacuation centres like the Amoranto Velodrome in Quezon (houses 30,000 people), allowed diseases to spread easily.</p>' +
            '<p>In the years since the eruption, there has still been impacts to manage. In 1992-1994, the huge volume of ash mixed with tropical rain and formed lahars that flowed down the slopes. A system of monitoring and warning was built to predict lahars. Furthermore, in June 1991, the government established a task force, which allowed for the establishment of resettlement centres, the provision of employment opportunities, and the repair of destroyed infrastructure.</p>' +
            '<p>Unfortunately, the engineers\' attempts to contain lahars behind dams and levels largely failed. As a result, since 1991, the lahars have destroyed 100,000 homes and killed dozens of people.</p>',
          bands: [
            { band: 'Level 1', range: 'Lowest marks', descriptor: 'Limited. Little accurate detail of preparation or response and no real evaluation.' },
            { band: 'Level 2', range: 'Middle marks', descriptor: 'Sound. Accurate, detailed description of preparation and response, but evaluation is missing, implied or one-sided.' },
            { band: 'Level 3', range: 'Highest marks', descriptor: 'Excellent. Detailed description AND sustained evaluation — positives and negatives of each stage, with evidence, and an overall judgement.' }
          ],
          verdict: {
            band: 'Level 2', mark: 'around 10',
            commentary:
              '<p><strong>What it does well</strong></p><ul>' +
              '<li>Detailed, accurate preparation: PHIVOLCS, USGS, seismometers, tiltmeters, correlation spectrometers, SO₂ from 500 to 5,000 tonnes, field studies, the hazard map.</li>' +
              '<li>Precise evacuation figures and dates.</li>' +
              '<li>Covers the immediate and the long-term response, with two genuine weaknesses (disease in shelters, failed dams and levees).</li>' +
              '</ul>' +
              '<p><strong>Where it loses marks</strong></p><ul>' +
              '<li><strong>Almost no evaluation.</strong> The question says "describe <em>and evaluate</em>". There is no judgement of how well the preparation worked — no lives saved, no accuracy of the map, no cost against losses averted.</li>' +
              '<li><strong>Missing weaknesses of the preparation:</strong> ash reached about 65 km, not the 40 km predicted, and Typhoon Yunya made the ash heavier.</li>' +
              '<li><strong>Missing evidence of the response\'s effect:</strong> about 600 of the 850 deaths came from disease, and the lahar warnings have saved hundreds of lives.</li>' +
              '<li><strong>No introduction or conclusion</strong> — no overall judgement at all.</li>' +
              '</ul>' +
              '<p>Compare it with the scaffold in your booklet: every "The preparation proved to be ' +
              'successful as…" and "Overall…" line is an evaluation this answer leaves out.</p>',
            caveat: 'This verdict is our assessment: your booklet does not give a mark for this ' +
              'answer, so your teacher may justify a different one. Use it to compare your ' +
              'reasoning, not as the last word.'
          }
        },

        { type: 'examq',
          qid: 'q-volc-pinatubo18',
          source: 'Your booklet\'s scaffold task; the same question is in your textbook, p43',
          question: 'With reference to a small-scale study of volcanic activity, describe and evaluate how a country prepares for, and responds to, volcanic activity.',
          marks: 18,
          plan: [
            'Mt Pinatubo, located in Luzon in the Philippines, erupted in June 1991 after centuries of dormancy…',
            'Scientists monitored the volcano through the use of…',
            'The hazard map, which depicted the eruption\'s expected extent, was used to…',
            'The preparation proved to be successful as…',
            'However, the hazard map underestimated the extent of the volcanic hazards…',
            'The immediate response to the eruption involved…',
            'However, poor conditions in the evacuation centres…',
            'In the years since the eruption…',
            'In conclusion…'
          ],
          schemeNote: 'The plan is your booklet\'s own scaffold. No official mark scheme is printed for this question, so these points come from your revision book\'s evaluation of each stage. Tick the ones you made.',
          scheme: [
            { point: 'Monitoring described with detail: PHIVOLCS and USGS, seismometers, tiltmeters, SO₂ readings' },
            { point: 'Hazard map and phased evacuations, with distances and numbers' },
            { point: 'Preparation evaluated positively, with evidence: lives saved, low death toll, costs against losses averted' },
            { point: 'Preparation evaluated negatively: ash extent underestimated (about 65 km, not 40 km); Typhoon Yunya' },
            { point: 'Immediate response described: Disaster Co-ordinating Council, shelters, health advice' },
            { point: 'Immediate response evaluated: disease in shelters, about 600 deaths' },
            { point: 'Long-term response described and evaluated: lahar warnings succeed, dams and levees fail' },
            { point: 'An overall judgement that weighs preparation against response' }
          ],
          model: '<p>Mt Pinatubo, on Luzon in the Philippines, erupted on 15 June 1991 after ' +
            'centuries of dormancy, close to about a million people. The Philippines\' ' +
            'preparation was highly effective, but its response was more mixed.</p>' +
            '<p>When steam was seen in April 1991, <mark>PHIVOLCS declared a 10 km danger zone ' +
            'and the USGS brought seismometers and tiltmeters</mark>, recording 40–150 earthquakes ' +
            'a day, while <mark>correlation spectrometers showed SO₂ rising from 500 to 5,000 ' +
            'tonnes a day</mark>. A <mark>hazard map guided phased evacuations</mark>: 20,000 ' +
            'people within 10 km on 3 June, 120,000 within 18 km on 7 June.</p>' +
            '<p>This preparation <mark>saved an estimated 5,000–20,000 lives</mark>: only about ' +
            '850 died, and only 20 of the 20,000 Aeta on the volcano. It was also good value — ' +
            'monitoring cost about $1.5 million and evacuation about $40 million, while the US Air ' +
            'Force alone averted $200 million in losses. Yet <mark>the map underestimated the ' +
            'ash, which reached about 65 km rather than 40 km</mark>, and <mark>Typhoon Yunya\'s ' +
            'rain made the ash heavy enough to collapse roofs</mark>.</p>' +
            '<p>The <mark>National Disaster Co-ordinating Council</mark> ran evacuation centres ' +
            'with sanitation, health care and schooling. However, <mark>overcrowded centres ' +
            'such as the Amoranto Velodrome let disease spread — perhaps 600 of the 850 ' +
            'deaths</mark>. In the long term <mark>a lahar warning system has saved hundreds of ' +
            'lives</mark>, and Task Force Mt Pinatubo funded resettlement and repairs, though ' +
            '<mark>dams and levees largely failed</mark>, and lahars have destroyed 100,000 homes.</p>' +
            '<p><mark>Overall, the preparation was very effective; the response helped huge ' +
            'numbers but was weakened by disease, which claimed more lives than the eruption ' +
            'itself.</mark></p>',
          modelNote: 'Written for this site from your revision book (pp20–21), your textbook and your booklet\'s scaffold. It is shorter than a full exam answer: each paragraph shows the describe-then-evaluate pattern.',
          examiner: 'The word that decides the level is <em>evaluate</em>. For every stage — ' +
            'preparation, immediate response, long-term response — give a judgement with a ' +
            'piece of evidence, one positive and one negative, then finish with an overall verdict.'
        },

        { type: 'examq',
          qid: 'q-volc-bluelagoon9',
          source: 'Exam question in your textbook, p43',
          question: 'Study Resource A which concerns the Blue Lagoon, a geothermal tourist attraction in Iceland. Use the resource <strong>to help you</strong> describe and explain the potential socio-economic benefits of volcanic activity. (Reference should be made to places for illustration purposes.)',
          marks: 9,
          resource: {
            label: 'Resource A: The Blue Lagoon, Iceland',
            html: '<p>The Blue Lagoon is one of Iceland\'s most popular tourist destinations. Situated a few minutes from the nation\'s international airport, it is often the first or last stop on the holiday itinerary. The lagoon is man-made and was originally designed, in 1976, as the overflow for the nearby geothermal power plant at Svartsengi. Local people started to bathe in the water and some claimed it helped with skin ailments. By 1992 the lagoon was developed as a commercial business and a luxury hotel was completed in 2017 when the number of annual visitors passed 600,000.</p>' +
              '<p>Naturally heated water is raised from 2000 m down and used to run turbines to generate electricity. After creating the electricity the steam and hot water passes through a heat exchanger to provide heat for local housing, then the water is fed into the lagoon for recreational and medicinal users to bathe in. In Iceland between 2010 and 2015, tourism increased its contribution to national wealth (GDP) from 18% to 31% and tourist related employment grew from 16,000 to 22,000 jobs. The Blue Lagoon Company now employs hundreds of local people in a range of positions from security to head chefs.</p>'
          },
          plan: [
            'From the resource, geothermal energy at Svartsengi provides…',
            'The same water then heats…',
            'Tourism brings income and jobs, shown by…',
            'Beyond Iceland, volcanic soils support farming, for example…',
            'Minerals and tourism elsewhere, for example…'
          ],
          schemeNote: 'No official mark scheme is printed with this question. These points are drawn from the resource and Chapter 6. The bold words in the question mean you must use the resource AND go beyond it.',
          scheme: [
            { point: 'Uses the resource: electricity generated from geothermal water raised from 2,000 m' },
            { point: 'Uses the resource: the same water heats local housing' },
            { point: 'Uses the resource: tourism figures — 600,000 visitors, GDP share from 18% to 31%, jobs from 16,000 to 22,000' },
            { point: 'Explains why — cheap, renewable energy and spending by visitors bring wealth and employment' },
            { point: 'Goes beyond the resource with another place: soils, minerals, energy or tourism elsewhere' }
          ],
          model: '<p>Resource A shows how one volcanic area brings several socio-economic ' +
            'benefits. At Svartsengi, <mark>naturally heated water raised from 2,000 m drives ' +
            'turbines to generate electricity</mark>, and <mark>the same water then heats local ' +
            'housing</mark>, giving cheap, renewable energy. The waste water feeds the Blue ' +
            'Lagoon, which <mark>passed 600,000 visitors a year by 2017</mark>; nationally, ' +
            '<mark>tourism rose from 18% to 31% of GDP between 2010 and 2015 and tourism jobs ' +
            'from 16,000 to 22,000</mark>, and the Blue Lagoon Company employs hundreds of local ' +
            'people.</p>' +
            '<p>These benefits are found elsewhere. <mark>Volcanic soils on the slopes of Etna, ' +
            'rich in nutrients, support vineyards</mark> that bring income to Sicily, and ' +
            '<mark>at Ijen in Indonesia workers mine sulphur from the crater</mark>, earning a ' +
            'living despite the danger. Volcanoes such as Vesuvius also draw tourists, bringing ' +
            'spending and jobs to the surrounding area.</p>',
          modelNote: 'Written for this site from Resource A and the benefits in Chapter 6.',
          examiner: 'The resource alone will not reach the top mark: the bold words "to help you" ' +
            'mean you must also bring in your own places.'
        },

        { type: 'callout', genre: 'keypoint', title: 'Before you close the volume',
          html: '<p>Open the <strong>Plate Room</strong> and switch to Volume II — every plate you ' +
          'can label from memory is a diagram you can draw in the exam. Then set your confidence ' +
          'against statements (i), (ii) and (iii) on the contents page.</p>' }
      ]
    }
  ]
});
