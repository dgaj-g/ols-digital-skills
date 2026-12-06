/* ============================================================
   Diagrams — the frontispiece world map, the shared cross-section
   "scene grammar" every simulation inherits, and the static
   Atlas Plates.

   COLOUR CODE (the teacher's drawn-diagram convention, used
   everywhere without exception):
       blue  = oceanic lithosphere
       brown = continental lithosphere
       red   = magma movement
   ============================================================ */
(function () {
  'use strict';

  const W = window.TM_WORLD;
  const SVGNS = 'http://www.w3.org/2000/svg';

  const C = {
    oceanic: '#3B7DC4', oceanicDark: '#2C5F99',
    cont: '#9C6B44', contDark: '#7A5133',
    magma: '#E1462C', orange: '#F58220', yellow: '#FFC845',
    navy: '#1A3A6B', navyDeep: '#16305E', ink: '#12294F',
    sea: '#CFE2F3', seaDeep: '#A9C9E8', sky: '#EAF1F8'
  };
  const BOUNDARY = {
    constructive: { colour: '#E1462C', label: 'Constructive — plates moving apart' },
    destructive:  { colour: '#1A3A6B', label: 'Destructive — one plate subducts' },
    conservative: { colour: '#E4A11B', label: 'Conservative — plates sliding past' },
    collision:    { colour: '#9C6B44', label: 'Collision — two continents meet' }
  };

  function svg(tag, attrs) {
    const n = document.createElementNS(SVGNS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  /* ============================================================
     FRONTISPIECE — the world, its plates and its boundaries
     ============================================================ */

  /* Boundary traces in real lon/lat, projected at draw time. */
  const BOUNDARIES = [
    { id: 'mar', type: 'constructive', chapter: 'constructive', name: 'Mid-Atlantic Ridge',
      pts: [[-18,66],[-28,55],[-33,45],[-38,32],[-44,22],[-45,10],[-32,1],[-25,-7],
            [-14,-15],[-13,-25],[-14,-35],[-6,-45],[5,-52],[18,-55]] },
    { id: 'epr', type: 'constructive', chapter: 'constructive', name: 'East Pacific Rise',
      pts: [[-104,21],[-108,10],[-102,0],[-95,-10],[-105,-20],[-112,-30],[-115,-40],[-108,-50],[-98,-56]] },
    { id: 'eafr', type: 'constructive', chapter: 'constructive', name: 'East African Rift Valley',
      pts: [[35,15],[36,8],[36,0],[35,-8],[34,-15]] },
    { id: 'redsea', type: 'constructive', chapter: 'constructive', name: 'Red Sea',
      pts: [[43,13],[38,20],[34,27]] },
    { id: 'indian', type: 'constructive', chapter: 'constructive', name: 'Central Indian Ridge',
      pts: [[65,-5],[68,-18],[73,-28],[80,-38],[95,-45]] },
    { id: 'peru', type: 'destructive', chapter: 'destructive', name: 'Peru–Chile Trench',
      pts: [[-80,5],[-81,-5],[-77,-15],[-72,-25],[-72,-35],[-75,-45],[-77,-52]] },
    { id: 'tonga', type: 'destructive', chapter: 'destructive', name: 'Tonga Trench',
      pts: [[-172,-14],[-173,-19],[-175,-24],[-178,-29]] },
    { id: 'japan', type: 'destructive', chapter: 'destructive', name: 'Japan & Mariana Trenches',
      pts: [[153,50],[146,42],[143,36],[142,30],[145,22],[147,14],[146,8]] },
    { id: 'sunda', type: 'destructive', chapter: 'destructive', name: 'Sunda Trench',
      pts: [[94,3],[100,-5],[108,-10],[118,-11],[126,-11]] },
    { id: 'aleut', type: 'destructive', chapter: 'destructive', name: 'Aleutian Trench',
      pts: [[170,52],[-178,51],[-168,53],[-158,55],[-150,58]] },
    { id: 'sanand', type: 'conservative', chapter: 'conservative', name: 'San Andreas Fault',
      pts: [[-125,41],[-122,37],[-118,34],[-115,32]] },
    { id: 'naf', type: 'conservative', chapter: 'conservative', name: 'North Anatolian Fault',
      pts: [[41,40.5],[36,40.9],[31,40.7],[27,40.5]] },
    { id: 'him', type: 'collision', chapter: 'collision', name: 'The Himalayas',
      pts: [[71,35],[78,32],[85,28],[92,27],[97,28]] },
    { id: 'alps', type: 'collision', chapter: 'collision', name: 'The Alps',
      pts: [[6,45],[12,46],[17,46]] }
  ];

  /* A boundary that crosses the date line (the Aleutian Trench) is drawn as
     two pieces: one runs off the right edge, the other comes in from the left.
     Joining the points straight would draw a line across the whole map. */
  function boundaryPath(pts) {
    const xy = (lon, lat) => W.lon2x(lon).toFixed(0) + ',' + W.lat2y(lat).toFixed(0);
    let d = 'M' + xy(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (Math.abs(b[0] - a[0]) > 180) {
        const edge = a[0] > 0 ? 180 : -180;
        const bl = b[0] + (edge > 0 ? 360 : -360);
        const lat = a[1] + (b[1] - a[1]) * (edge - a[0]) / (bl - a[0]);
        d += 'L' + xy(edge, lat) + 'M' + xy(-edge, lat);
      }
      d += 'L' + xy(b[0], b[1]);
    }
    return d;
  }

  const PLATE_LABELS = [
    { name: 'PACIFIC PLATE', lon: -150, lat: -5, size: 30 },
    { name: 'NORTH AMERICAN', lon: -100, lat: 48, size: 26 },
    { name: 'SOUTH AMERICAN', lon: -58, lat: -18, size: 26 },
    { name: 'NAZCA', lon: -95, lat: -22, size: 23 },
    { name: 'EURASIAN PLATE', lon: 75, lat: 55, size: 28 },
    { name: 'AFRICAN PLATE', lon: 18, lat: -8, size: 27 },
    { name: 'INDO-AUSTRALIAN', lon: 122, lat: -27, size: 26 },
    { name: 'ANTARCTIC PLATE', lon: 40, lat: -70, size: 26 }
  ];

  function frontispiece() {
    const vb = { x: 0, y: 60, w: W.w, h: 1230 };
    const s = svg('svg', {
      viewBox: [vb.x, vb.y, vb.w, vb.h].join(' '),
      role: 'img',
      'aria-label': 'A simplified world map showing the major tectonic plates and the ' +
        'four types of plate margin between them.'
    });

    const defs = svg('defs');
    defs.innerHTML =
      '<linearGradient id="tm-fr-sea" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#1D3F73"/><stop offset="1" stop-color="#12294F"/></linearGradient>' +
      '<filter id="tm-fr-glow" x="-60%" y="-60%" width="220%" height="220%">' +
      '<feGaussianBlur stdDeviation="7" result="b"/>' +
      '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    s.appendChild(defs);

    s.appendChild(svg('rect', { x: 0, y: 0, width: W.w, height: W.h, fill: 'url(#tm-fr-sea)' }));

    /* Land — one fill + matching stroke closes the hairline gaps */
    s.appendChild(svg('path', {
      d: W.land, fill: '#2E5A96', stroke: '#2E5A96',
      'stroke-width': '2.5', 'stroke-linejoin': 'round', opacity: '0.92'
    }));

    /* Plate names */
    PLATE_LABELS.forEach((p) => {
      const t = svg('text', {
        x: W.lon2x(p.lon), y: W.lat2y(p.lat), 'text-anchor': 'middle',
        fill: 'rgba(255,255,255,0.42)', 'font-family': 'Anton, sans-serif',
        'font-size': p.size, 'letter-spacing': '2.5'
      });
      t.textContent = p.name;
      s.appendChild(t);
    });

    /* Boundaries */
    const ridgeGroup = svg('g', { id: 'tm-fr-ridges' });
    BOUNDARIES.forEach((b) => {
      const d = boundaryPath(b.pts);
      const col = BOUNDARY[b.type].colour;
      const g = svg('g', { class: 'fr-b', 'data-type': b.type, 'data-chapter': b.chapter });

      /* wide invisible hit line so a tap anywhere near it works */
      g.appendChild(svg('path', {
        d, fill: 'none', stroke: 'transparent', 'stroke-width': '30', 'stroke-linecap': 'round'
      }));

      if (b.type === 'constructive') {
        g.appendChild(svg('path', {
          d, fill: 'none', stroke: col, 'stroke-width': '7',
          'stroke-linecap': 'round', 'stroke-linejoin': 'round', filter: 'url(#tm-fr-glow)'
        }));
        ridgeGroup.appendChild(g);
      } else if (b.type === 'destructive') {
        g.appendChild(svg('path', {
          d, fill: 'none', stroke: '#8FB3DE', 'stroke-width': '7',
          'stroke-linecap': 'round', 'stroke-linejoin': 'round'
        }));
        g.appendChild(svg('path', {
          d, fill: 'none', stroke: '#8FB3DE', 'stroke-width': '17',
          'stroke-linecap': 'butt', 'stroke-dasharray': '2 22'
        }));
      } else if (b.type === 'conservative') {
        g.appendChild(svg('path', {
          d, fill: 'none', stroke: col, 'stroke-width': '7', 'stroke-linecap': 'round'
        }));
        g.appendChild(svg('path', {
          d, fill: 'none', stroke: col, 'stroke-width': '19',
          'stroke-dasharray': '3 26', 'stroke-linecap': 'butt', opacity: '.75'
        }));
      } else {
        g.appendChild(svg('path', {
          d, fill: 'none', stroke: col, 'stroke-width': '9',
          'stroke-linecap': 'round', 'stroke-dasharray': '17 9'
        }));
      }
      const title = svg('title');
      title.textContent = b.name + ' — ' + BOUNDARY[b.type].label;
      g.appendChild(title);
      if (b.type !== 'constructive') s.appendChild(g);
    });
    s.appendChild(ridgeGroup);

    /* Named example callouts */
    [
      { id: 'mar', lon: -30, lat: 18, name: 'MID-ATLANTIC RIDGE' },
      { id: 'peru', lon: -76, lat: -30, name: 'PERU–CHILE TRENCH' },
      { id: 'sanand', lon: -128, lat: 30, name: 'SAN ANDREAS' },
      { id: 'him', lon: 86, lat: 20, name: 'HIMALAYAS' },
      { id: 'tonga', lon: -168, lat: -27, name: 'TONGA' },
      { id: 'eafr', lon: 46, lat: -4, name: 'GREAT RIFT VALLEY' }
    ].forEach((m) => {
      const t = svg('text', {
        x: W.lon2x(m.lon), y: W.lat2y(m.lat), 'text-anchor': 'middle',
        fill: '#FFC845', 'font-family': 'Anton, sans-serif',
        'font-size': '25', 'letter-spacing': '1.5'
      });
      t.textContent = m.name;
      s.appendChild(t);
    });

    /* Gentle ridge pulse, paused when off-screen */
    if (window.gsap && !window.TM.prefersReduced()) {
      const tl = window.gsap.to(ridgeGroup, {
        opacity: 0.55, duration: 3.4, repeat: -1, yoyo: true, ease: 'sine.inOut'
      });
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => { e.isIntersecting ? tl.play() : tl.pause(); });
      });
      io.observe(s);
      window.TM.onLeave(() => { tl.kill(); io.disconnect(); });
    }

    return s;
  }

  function frontispieceLegend(onPick) {
    const ul = document.createElement('ul');
    ul.className = 'frontis-legend';
    const keys = {
      constructive: '<line x1="1" y1="6" x2="25" y2="6" stroke="#E1462C" stroke-width="4" stroke-linecap="round"/>',
      destructive: '<line x1="1" y1="6" x2="25" y2="6" stroke="#1A3A6B" stroke-width="3"/>' +
        '<path d="M4 6l3-4 3 4M13 6l3-4 3 4" fill="none" stroke="#1A3A6B" stroke-width="2"/>',
      conservative: '<line x1="1" y1="4" x2="25" y2="4" stroke="#E4A11B" stroke-width="2.6"/>' +
        '<line x1="1" y1="9" x2="25" y2="9" stroke="#E4A11B" stroke-width="2.6"/>',
      collision: '<line x1="1" y1="6" x2="25" y2="6" stroke="#9C6B44" stroke-width="4" stroke-dasharray="6 3"/>'
    };
    Object.keys(BOUNDARY).forEach((type) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<svg class="legend-key" viewBox="0 0 26 12" aria-hidden="true">' +
        keys[type] + '</svg>' + BOUNDARY[type].label;
      b.addEventListener('click', () => onPick(type));
      li.appendChild(b);
      ul.appendChild(li);
    });
    return ul;
  }

  /* ============================================================
     SCENE GRAMMAR — every cross-section sim/diagram is built from
     these primitives so the whole atlas looks like one hand.
     Scene space is 1000 x 580.
     ============================================================ */

  const SCENE = { w: 1000, h: 580, seaTop: 128, surface: 210 };

  function scene(opts) {
    opts = opts || {};
    const s = svg('svg', {
      viewBox: '0 0 ' + SCENE.w + ' ' + SCENE.h,
      class: 'tm-scene',
      role: opts.role || 'img'
    });
    if (opts.label) s.setAttribute('aria-label', opts.label);

    const defs = svg('defs');
    defs.innerHTML =
      '<linearGradient id="tm-asth" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#FFC845"/>' +
        '<stop offset="0.42" stop-color="#F58220"/>' +
        '<stop offset="1" stop-color="#C9331C"/></linearGradient>' +
      '<linearGradient id="tm-sea" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#DCEBF8"/><stop offset="1" stop-color="#A9C9E8"/></linearGradient>' +
      '<linearGradient id="tm-sky" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#F2F6FB"/><stop offset="1" stop-color="#E2EAF4"/></linearGradient>' +
      '<filter id="tm-soft" x="-30%" y="-30%" width="160%" height="160%">' +
        '<feGaussianBlur stdDeviation="9"/></filter>' +
      '<filter id="tm-magma-glow" x="-70%" y="-70%" width="240%" height="240%">' +
        '<feGaussianBlur stdDeviation="6" result="b"/>' +
        '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<marker id="tm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" ' +
        'markerHeight="6" orient="auto-start-reverse">' +
        '<path d="M0 0 L10 5 L0 10 z" fill="currentColor"/></marker>';
    s.appendChild(defs);
    return s;
  }

  /* Asthenosphere with the core-glow ramp */
  function asthenosphere(top) {
    const g = svg('g');
    g.appendChild(svg('rect', {
      x: 0, y: top, width: SCENE.w, height: SCENE.h - top, fill: 'url(#tm-asth)', opacity: '.92'
    }));
    return g;
  }

  /* A lithosphere slab. `pts` is a closed polygon in scene space. */
  function slab(pts, kind, extra) {
    const fill = kind === 'oceanic' ? C.oceanic : C.cont;
    const stroke = kind === 'oceanic' ? C.oceanicDark : C.contDark;
    return svg('path', Object.assign({
      d: 'M' + pts.map((p) => p[0] + ',' + p[1]).join('L') + 'z',
      fill, stroke, 'stroke-width': '2.5', 'stroke-linejoin': 'round'
    }, extra || {}));
  }

  /* Tapered magma arrow */
  function magmaArrow(x1, y1, x2, y2, width) {
    width = width || 13;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const px = -uy, py = ux;
    const headLen = Math.min(30, len * 0.35);
    const bx = x2 - ux * headLen, by = y2 - uy * headLen;
    const d =
      'M' + (x1 + px * width / 2) + ',' + (y1 + py * width / 2) +
      'L' + (bx + px * width / 2.4) + ',' + (by + py * width / 2.4) +
      'L' + (bx + px * width) + ',' + (by + py * width) +
      'L' + x2 + ',' + y2 +
      'L' + (bx - px * width) + ',' + (by - py * width) +
      'L' + (bx - px * width / 2.4) + ',' + (by - py * width / 2.4) +
      'L' + (x1 - px * width / 2) + ',' + (y1 - py * width / 2) + 'z';
    return svg('path', { d, fill: C.magma, filter: 'url(#tm-magma-glow)' });
  }

  /* Grey outlined block arrow for plate motion */
  function motionArrow(x, y, dir, len) {
    len = len || 74;
    const s2 = dir >= 0 ? 1 : -1;
    const h = 9, head = 20;
    const x2 = x + s2 * len;
    const bx = x2 - s2 * head;
    const d = 'M' + x + ',' + (y - h) + 'L' + bx + ',' + (y - h) +
      'L' + bx + ',' + (y - h - 8) + 'L' + x2 + ',' + y +
      'L' + bx + ',' + (y + h + 8) + 'L' + bx + ',' + (y + h) +
      'L' + x + ',' + (y + h) + 'z';
    return svg('path', {
      d, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': '2.2',
      'stroke-linejoin': 'round', opacity: '.95'
    });
  }

  /* Label with a dotted leader line */
  function label(x, y, text, opts) {
    opts = opts || {};
    const g = svg('g', { class: 'tm-label' });
    if (opts.phone) {  /* phone hints for assets/phonelabels.js */
      if (opts.phone.dx) g.dataset.phDx = opts.phone.dx;
      if (opts.phone.dy) g.dataset.phDy = opts.phone.dy;
      if (opts.phone.w) g.dataset.phW = opts.phone.w;
      if (opts.phone.txt) g.dataset.phTxt = opts.phone.txt;
    }
    if (opts.leadTo) {
      g.appendChild(svg('line', {
        x1: x, y1: y + 4, x2: opts.leadTo[0], y2: opts.leadTo[1],
        stroke: opts.leadColour || C.ink, 'stroke-width': '1.6',
        'stroke-dasharray': '2 4', opacity: '.75'
      }));
      g.appendChild(svg('circle', {
        cx: opts.leadTo[0], cy: opts.leadTo[1], r: '3.2',
        fill: opts.leadColour || C.ink
      }));
    }
    const t = svg('text', {
      x, y, 'text-anchor': opts.anchor || 'middle',
      'font-family': '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif',
      'font-size': opts.size || 15, 'font-weight': opts.weight || '700',
      'letter-spacing': '.6', fill: opts.colour || C.ink
    });
    t.textContent = text;
    if (opts.halo) {
      const h = t.cloneNode(true);
      h.setAttribute('stroke', '#fff');
      h.setAttribute('stroke-width', '4.5');
      h.setAttribute('stroke-linejoin', 'round');
      g.appendChild(h);
    }
    g.appendChild(t);
    return g;
  }

  window.TM_SCENE = {
    C, SCENE, svg, scene, asthenosphere, slab, magmaArrow, motionArrow, label
  };

  /* ============================================================
     STATIC DIAGRAMS (registered as Atlas Plates)
     ============================================================ */

  const DIAGRAMS = {};

  /* d1 — Earth's interior. Concentric bands, each a distinct colour, with a
     fanned set of labels on the right so no two leader lines cross. */
  DIAGRAMS.d1 = {
    title: "Inside the Earth",
    build: function () {
      const s = svg('svg', { viewBox: '0 0 1000 580', class: 'tm-scene',
        role: 'img', 'aria-label': "A cut-away of the Earth showing the crust, mantle, outer core and inner core, with the Moho and Gutenberg discontinuities marked." });
      s.appendChild(svg('rect', { x: 0, y: 0, width: 1000, height: 580, fill: '#F7F9FC' }));

      const cx = 300, cy = 290;
      const R = { crust: 250, moho: 233, mantle: 233, gutenberg: 140, outer: 140, inner: 66 };

      /* bands, outermost first */
      s.appendChild(svg('circle', { cx, cy, r: R.crust, fill: C.cont }));          /* crust */
      s.appendChild(svg('circle', { cx, cy, r: R.mantle, fill: '#F58220' }));      /* mantle */
      s.appendChild(svg('circle', { cx, cy, r: R.outer, fill: '#E1462C' }));       /* outer core */
      s.appendChild(svg('circle', { cx, cy, r: R.inner, fill: '#FFC845' }));       /* inner core */

      /* boundary rings — the two discontinuities drawn as real lines */
      s.appendChild(svg('circle', { cx, cy, r: R.moho, fill: 'none',
        stroke: '#fff', 'stroke-width': '3' }));
      s.appendChild(svg('circle', { cx, cy, r: R.gutenberg, fill: 'none',
        stroke: '#fff', 'stroke-width': '3' }));
      s.appendChild(svg('circle', { cx, cy, r: R.inner, fill: 'none',
        stroke: 'rgba(255,255,255,.6)', 'stroke-width': '2' }));
      s.appendChild(svg('circle', { cx, cy, r: R.crust, fill: 'none',
        stroke: C.ink, 'stroke-width': '3' }));

      /* in-band captions */
      s.appendChild(label(cx, cy + 6, 'INNER CORE', { colour: '#7A4B00', size: 13 }));
      s.appendChild(label(cx, cy + 108, 'OUTER CORE', { colour: '#fff', size: 13 }));
      s.appendChild(label(cx, cy + 208, 'MANTLE', { colour: '#fff', size: 13 }));

      /* leader anchor points, fanned from upper-right round to lower-right */
      function at(r, deg) {
        const a = deg * Math.PI / 180;
        return [Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))];
      }
      const LX = 620;
      return { svg: s, labels: [
        { id: 'crust',      text: 'Crust',                   x: LX, y: 88,  anchor: 'start', lead: at(245, -62) },
        { id: 'moho',       text: 'Moho discontinuity',      x: LX, y: 146, anchor: 'start', lead: at(238, -42) },
        { id: 'mantle',     text: 'Mantle',                  x: LX, y: 216, anchor: 'start', lead: at(190, -20) },
        { id: 'gutenberg',  text: 'Gutenberg discontinuity', x: LX, y: 288, anchor: 'start', lead: at(140, 2) },
        { id: 'outer',      text: 'Outer core',              x: LX, y: 366, anchor: 'start', lead: at(104, 26) },
        { id: 'inner',      text: 'Inner core',              x: LX, y: 442, anchor: 'start', lead: at(44, 52) }
      ] };
    }
  };

  /* d2 — lithosphere vs asthenosphere */
  DIAGRAMS.d2 = {
    title: 'Lithosphere and asthenosphere',
    build: function () {
      const s = scene({ label: 'A cross-section showing the rigid lithosphere — oceanic and continental — riding on the semi-molten asthenosphere below.' });
      s.appendChild(svg('rect', { x: 0, y: 0, width: 1000, height: 250, fill: 'url(#tm-sky)' }));
      s.appendChild(svg('rect', { x: 0, y: 132, width: 470, height: 118, fill: 'url(#tm-sea)' }));
      s.appendChild(asthenosphere(250));
      /* oceanic slab (thin) + continental slab (thick, standing above sea level) */
      s.appendChild(slab([[0, 206], [470, 206], [470, 250], [0, 250]], 'oceanic'));
      s.appendChild(slab([[470, 206], [524, 122], [884, 104], [1000, 136], [1000, 250], [470, 250]], 'continental'));
      s.appendChild(label(232, 234, 'OCEANIC LITHOSPHERE', { colour: '#fff', size: 14, phone: { dy: 8 } }));
      s.appendChild(label(748, 196, 'CONTINENTAL LITHOSPHERE', { colour: '#fff', size: 14 }));
      s.appendChild(label(500, 336, 'ASTHENOSPHERE', { colour: '#fff', size: 21, phone: { dy: -26 } }));
      s.appendChild(label(500, 366, 'semi-molten — partially melted rock that can flow,',
        { colour: 'rgba(255,255,255,.92)', size: 14, weight: '600', phone: { dy: -26 } }));
      s.appendChild(label(500, 388, 'which is what allows the rigid plates above it to move',
        { colour: 'rgba(255,255,255,.92)', size: 14, weight: '600', phone: { dy: -26 } }));
      return { svg: s, labels: [
        { id: 'ocean', text: 'Oceanic lithosphere — thinner, denser', x: 176, y: 62, lead: [232, 216] },
        { id: 'cont', text: 'Continental lithosphere — thicker, less dense', x: 748, y: 62, lead: [760, 150] },
        { id: 'asth', text: 'Asthenosphere', x: 500, y: 508, lead: [500, 430] }
      ] };
    }
  };

  /* v1 — shield volcano against composite cone (Table 1 "Form of volcano") */
  DIAGRAMS.v1 = {
    title: 'Shield volcano and composite cone',
    build: function () {
      const s = svg('svg', { viewBox: '0 0 1000 580', class: 'tm-scene',
        role: 'img', 'aria-label': 'Two volcanoes in cross-section. On the left, a wide, low, gently sloping shield volcano built of lava only. On the right, a steeper, more localised composite cone built of layers of lava and ash, with an acid lava dome and a column of gas and finer fragments.' });
      s.appendChild(svg('rect', { x: 0, y: 0, width: 1000, height: 580, fill: '#F7F9FC' }));
      s.appendChild(svg('rect', { x: 0, y: 430, width: 1000, height: 150, fill: '#CDB79E' }));
      s.appendChild(svg('line', { x1: 500, y1: 40, x2: 500, y2: 560, stroke: '#C9D3E0',
        'stroke-width': '2', 'stroke-dasharray': '6 6' }));
      s.appendChild(label(250, 44, 'CONSTRUCTIVE MARGINS AND HOT SPOTS', { size: 13, colour: '#5A6B85' }));
      s.appendChild(label(750, 44, 'DESTRUCTIVE MARGINS', { size: 13, colour: '#5A6B85' }));

      /* shield: wide, low, lava only — thin basalt flows */
      const sx = 250;
      s.appendChild(svg('path', { d: 'M30,430 C120,410 190,350 ' + (sx - 14) + ',336 L' + (sx + 14) +
        ',336 C310,350 380,410 470,430 z', fill: '#4A4A4F', stroke: '#2B2B30', 'stroke-width': '2' }));
      [[60, 424, 440, 424, 372], [96, 412, 404, 412, 360], [138, 394, 362, 394, 350]].forEach(([x1, y1, x2, y2, py]) => {
        s.appendChild(svg('path', { d: 'M' + x1 + ',' + y1 + ' Q' + sx + ',' + (py - 34) + ' ' + x2 + ',' + y2,
          fill: 'none', stroke: '#6E6E75', 'stroke-width': '2' }));
      });
      s.appendChild(svg('rect', { x: sx - 7, y: 336, width: 14, height: 160, fill: C.magma }));
      s.appendChild(svg('ellipse', { cx: sx, cy: 512, rx: 90, ry: 30, fill: C.magma, filter: 'url(#tm-soft)' }));
      s.appendChild(svg('path', { d: 'M' + (sx + 20) + ',340 C330,352 368,392 420,420', fill: 'none',
        stroke: C.orange, 'stroke-width': '5', 'stroke-linecap': 'round' }));

      /* composite: steep, layered lava and ash, dome in the crater */
      const cx = 750, top = 196;
      /* layers lie along the slopes, one on top of another: each layer is the
         cone outline moved down, so its edges run parallel to the surface */
      const bands = ['#7A5133', '#A9AEB5', '#8C5E3C', '#BEC3C9', '#7A5133', '#A9AEB5', '#8C5E3C', '#BEC3C9'];
      const run = (cx - 26 - 560) / (430 - (top + 4));
      bands.forEach((col, i) => {
        const dy = i * 24, ty = top + 4 + dy;
        const half = 26 + (430 - ty) * run;
        s.appendChild(svg('path', {
          d: 'M' + (cx - half).toFixed(1) + ',430 L' + (cx - 26) + ',' + ty + ' L' + (cx + 26) + ',' + ty +
            ' L' + (cx + half).toFixed(1) + ',430 z',
          fill: col, stroke: '#4A3A2C', 'stroke-width': '1.2'
        }));
      });
      s.appendChild(svg('rect', { x: cx - 8, y: top + 10, width: 16, height: 330, fill: C.magma }));
      s.appendChild(svg('ellipse', { cx, cy: 512, rx: 80, ry: 28, fill: C.magma, filter: 'url(#tm-soft)' }));
      s.appendChild(svg('path', { d: 'M' + (cx - 24) + ',' + (top + 6) + ' Q' + cx + ',' + (top - 30) + ' ' +
        (cx + 24) + ',' + (top + 6) + ' z', fill: '#5B3A26', stroke: '#3B2416', 'stroke-width': '2' }));
      s.appendChild(svg('path', { d: 'M' + (cx - 10) + ',' + (top - 20) + ' C' + (cx - 40) + ',' + (top - 60) + ' ' +
        (cx + 10) + ',' + (top - 70) + ' ' + (cx - 10) + ',' + (top - 96) + ' C' + (cx + 34) + ',' + (top - 96) + ' ' +
        (cx + 50) + ',' + (top - 60) + ' ' + (cx + 10) + ',' + (top - 20) + 'z', fill: '#8A9099', opacity: '.85' }));

      return { svg: s, labels: [
        { id: 'lavaonly', text: 'Lava only', x: 110, y: 300, anchor: 'middle', lead: [180, 386] },
        { id: 'gentle', text: 'Gently sloping, covers a large area', x: 330, y: 280, anchor: 'middle', lead: [380, 405], phone: { w: 220 } },
        { id: 'chamber1', text: 'Magma chamber', x: 120, y: 540, anchor: 'middle', lead: [180, 512] },
        { id: 'dome', text: 'Acid lava dome', x: 610, y: 170, anchor: 'middle', lead: [cx - 18, top - 4] },
        { id: 'column', text: 'Column of gas and finer fragments', x: 800, y: 84, anchor: 'middle', lead: [cx + 14, top - 70], phone: { dx: 110, dy: 60, w: 220 } },
        { id: 'layers', text: 'Layers of lava/ash', x: 900, y: 250, anchor: 'middle', lead: [850, 345] },
        { id: 'steep', text: 'Steeper and more localised', x: 600, y: 270, anchor: 'middle', lead: [652, 330], phone: { dx: -25, w: 260 } }
      ] };
    }
  };

  /* seismic-gap — the San Andreas Fault before and after Loma Prieta, 1989
     (Volume III, Chapter 7). Simplified strip, distances from San Francisco. */
  DIAGRAMS['seismic-gap'] = {
    title: 'Seismic gaps on the San Andreas Fault',
    build: function () {
      const s = svg('svg', { viewBox: '0 0 1000 580', class: 'tm-scene', role: 'img',
        'aria-label': 'Two strips along the San Andreas Fault, from San Francisco to 350 km south-east. Before 1989, twenty years of small earthquakes leave three quiet sections: near San Francisco, in the Santa Cruz Mountains and near Parkfield. After 1989, the Loma Prieta earthquake and its aftershocks fill the Santa Cruz gap; the San Francisco and Parkfield gaps remain.' });
      const X = (km) => 80 + km * 2.4;
      const GAPS = [[0, 50], [75, 130], [270, 310]];
      s.appendChild(svg('rect', { x: 0, y: 0, width: 1000, height: 580, fill: '#F7F9FC' }));

      /* a fixed scatter: the same 'random' dots on every load */
      const rnd = (n) => { const v = Math.sin(n * 12.9898 + 4.1414) * 43758.5453; return v - Math.floor(v); };
      function strip(top, title, after) {
        s.appendChild(label(80, top - 16, title.text, { size: 14, colour: '#5A6B85', anchor: 'start', phone: title.phone }));
        s.appendChild(svg('rect', { x: X(0), y: top, width: X(350) - X(0), height: 110, fill: '#E9DCC4', stroke: '#B3A283', 'stroke-width': '1.6' }));
        GAPS.forEach((g, i) => {
          if (after && i === 1) return;
          s.appendChild(svg('rect', { x: X(g[0]), y: top, width: X(g[1]) - X(g[0]), height: 110,
            fill: '#FFE9A8', stroke: '#E4A11B', 'stroke-width': '2', 'stroke-dasharray': '7 5' }));
        });
        s.appendChild(svg('line', { x1: X(0), y1: top + 55, x2: X(350), y2: top + 55, stroke: '#4A3424', 'stroke-width': '4' }));
        /* twenty years of small earthquakes, outside the gaps */
        for (let k = 0; k < 170; k++) {
          const km = rnd(k) * 350;
          if (GAPS.some((g) => km > g[0] - 2 && km < g[1] + 2)) continue;
          s.appendChild(svg('circle', { cx: X(km), cy: top + 14 + rnd(k + 500) * 82, r: 3.6, fill: C.navy, opacity: '.7' }));
        }
        if (after) {
          /* aftershocks scattered through the old gap */
          for (let k = 0; k < 46; k++) {
            const km = 78 + rnd(k + 900) * 49;
            s.appendChild(svg('circle', { cx: X(km), cy: top + 14 + rnd(k + 1400) * 82, r: 3.8, fill: C.magma, opacity: '.85' }));
          }
          const sx = X(100), sy = top + 55;
          let d = '';
          for (let i = 0; i < 10; i++) {
            const r = i % 2 ? 7 : 17, a = -Math.PI / 2 + i * Math.PI / 5;
            d += (i ? 'L' : 'M') + (sx + r * Math.cos(a)).toFixed(1) + ',' + (sy + r * Math.sin(a)).toFixed(1);
          }
          s.appendChild(svg('path', { d: d + 'Z', fill: C.yellow, stroke: C.magma, 'stroke-width': '2.4' }));
        }
      }
      /* on a phone the headings are shortened so the bigger words fit beside the key */
      strip(60, { text: 'BEFORE 1989 — TWENTY YEARS OF RECORDED EARTHQUAKES', phone: { txt: 'BEFORE 1989' } }, false);
      strip(290, { text: 'AFTER 1989 — THE LOMA PRIETA EARTHQUAKE AND ITS AFTERSHOCKS',
        phone: { txt: 'AFTER 1989 — LOMA PRIETA AND ITS AFTERSHOCKS', w: 900 } }, true);

      /* key */
      /* (each key entry is its own group, so a phone can pack the bigger words in a row) */
      const keyItem = (kids) => { const g = svg('g', { 'data-ph-flow': 'x:key' }); kids.forEach((k) => g.appendChild(k)); s.appendChild(g); };
      keyItem([svg('rect', { x: 640, y: 20, width: 22, height: 14, fill: '#FFE9A8', stroke: '#E4A11B', 'stroke-width': '1.6' }),
        label(668, 32, 'Seismic gap', { size: 13, colour: C.ink, anchor: 'start', weight: '600' })]);
      keyItem([svg('circle', { cx: 764, cy: 27, r: 4, fill: C.navy }),
        label(774, 32, 'Earthquake', { size: 13, colour: C.ink, anchor: 'start', weight: '600' })]);
      keyItem([svg('circle', { cx: 868, cy: 27, r: 4, fill: C.magma }),
        label(878, 32, 'Aftershock', { size: 13, colour: C.ink, anchor: 'start', weight: '600' })]);

      /* distance axis */
      s.appendChild(svg('line', { x1: X(0), y1: 432, x2: X(350), y2: 432, stroke: C.ink, 'stroke-width': '2' }));
      for (let km = 0; km <= 350; km += 50) {
        s.appendChild(svg('line', { x1: X(km), y1: 432, x2: X(km), y2: 440, stroke: C.ink, 'stroke-width': '2' }));
        s.appendChild(label(X(km), 458, String(km), { size: 13, colour: C.ink, weight: '600' }));
      }
      s.appendChild(label(500, 486, 'Distance south-east along the fault from San Francisco (km)',
        { size: 13, colour: '#5A6B85', weight: '600', phone: { w: 980, dy: 8 } }));

      return { svg: s, labels: [
        { id: 'sf', text: 'San Francisco gap', x: 140, y: 222, anchor: 'middle', lead: [140, 330], phone: { w: 210, dy: 8 } },
        { id: 'sc', text: 'Santa Cruz gap', x: 330, y: 222, anchor: 'middle', lead: [330, 112], phone: { w: 180, dy: 8 } },
        { id: 'pk', text: 'Parkfield gap', x: 776, y: 222, anchor: 'middle', lead: [776, 112] },
        { id: 'lp', text: 'Filled by Loma Prieta, 1989', x: 330, y: 540, anchor: 'middle', lead: [330, 372] }
      ] };
    }
  };

  /* ============================================================
     VOLUME II FRONTISPIECE — the same vendored world map, plate
     margins dimmed, with the atlas's named volcanoes plotted.
     Each point: { name, place, lon, lat, chapter, dx, dy, anchor }
     ============================================================ */
  /* kind 'volcanoes' (Volume II) draws a red cone; kind 'earthquakes'
     (Volume III) draws an epicentre: a gold dot inside two rings. */
  function volcanoFrontispiece(points, kind) {
    const quakes = kind === 'earthquakes';
    const vb = { x: 0, y: 60, w: W.w, h: 1230 };
    const s = svg('svg', {
      viewBox: [vb.x, vb.y, vb.w, vb.h].join(' '),
      role: 'img',
      'aria-label': quakes
        ? 'A simplified world map of plate margins with the earthquakes named in this volume ' +
          'marked on it. Most sit on plate margins around the Pacific.'
        : 'A simplified world map of plate margins with the volcanoes named in ' +
          'this volume marked on it. Most sit on destructive margins around the Pacific.'
    });
    const defs = svg('defs');
    defs.innerHTML =
      '<linearGradient id="tm-vf-sea" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#1D3F73"/><stop offset="1" stop-color="#12294F"/></linearGradient>' +
      '<filter id="tm-vf-glow" x="-80%" y="-80%" width="260%" height="260%">' +
      '<feGaussianBlur stdDeviation="6" result="b"/>' +
      '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    s.appendChild(defs);
    s.appendChild(svg('rect', { x: 0, y: 0, width: W.w, height: W.h, fill: 'url(#tm-vf-sea)' }));
    s.appendChild(svg('path', {
      d: W.land, fill: '#2E5A96', stroke: '#2E5A96',
      'stroke-width': '2.5', 'stroke-linejoin': 'round', opacity: '0.92'
    }));
    BOUNDARIES.forEach((b) => {
      const d = boundaryPath(b.pts);
      s.appendChild(svg('path', {
        d, fill: 'none', stroke: b.type === 'constructive' ? '#E1462C' : '#8FB3DE',
        'stroke-width': b.type === 'destructive' ? '6' : '4', opacity: '0.45',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'stroke-dasharray': b.type === 'destructive' ? '' : (b.type === 'constructive' ? '' : '10 8')
      }));
    });
    const marks = svg('g');
    (points || []).forEach((p) => {
      const x = W.lon2x(p.lon), y = W.lat2y(p.lat);
      const g = svg('g', { class: 'vf-pt' });
      if (quakes) {
        g.appendChild(svg('circle', { cx: x, cy: y, r: 24, fill: 'none', stroke: '#FFC845', 'stroke-width': '3', opacity: '0.55' }));
        g.appendChild(svg('circle', { cx: x, cy: y, r: 15, fill: 'none', stroke: '#FFC845', 'stroke-width': '3.5', opacity: '0.85' }));
        g.appendChild(svg('circle', { cx: x, cy: y, r: 7, fill: '#E1462C', stroke: '#FFC845', 'stroke-width': '2.5', filter: 'url(#tm-vf-glow)' }));
      } else {
        g.appendChild(svg('path', {
          d: 'M' + x + ',' + (y - 22) + 'L' + (x + 19) + ',' + (y + 12) + 'L' + (x - 19) + ',' + (y + 12) + 'Z',
          fill: '#E1462C', stroke: '#FFC845', 'stroke-width': '3', filter: 'url(#tm-vf-glow)'
        }));
      }
      const t = svg('text', {
        x: x + (p.dx || 0), y: y + (p.dy == null ? -32 : p.dy),
        'text-anchor': p.anchor || 'middle', fill: '#FFC845',
        'font-family': 'Anton, sans-serif', 'font-size': '27', 'letter-spacing': '1.2',
        stroke: '#12294F', 'stroke-width': '6', 'paint-order': 'stroke'
      });
      t.textContent = p.name.toUpperCase();
      g.appendChild(t);
      const title = svg('title');
      title.textContent = p.name + (p.place ? ' — ' + p.place : '');
      g.appendChild(title);
      marks.appendChild(g);
    });
    s.appendChild(marks);
    if (window.gsap && !window.TM.prefersReduced()) {
      const tl = window.gsap.from(marks.children, {
        opacity: 0, y: -18, duration: 0.5, stagger: 0.06, ease: 'back.out(2)'
      });
      window.TM.onLeave(() => tl.kill());
    }
    return s;
  }

  function volcanoLegend(points, onPick, kind) {
    const key = kind === 'earthquakes'
      ? '<circle cx="13" cy="10" r="8" fill="none" stroke="#E4A11B" stroke-width="1.5"/>' +
        '<circle cx="13" cy="10" r="3.5" fill="#E1462C"/>'
      : '<path d="M13 2 24 18H2Z" fill="#E1462C" stroke="#E4A11B" stroke-width="1.5"/>';
    const ul = document.createElement('ul');
    ul.className = 'frontis-legend vf-legend';
    (points || []).forEach((p) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<svg class="legend-key" viewBox="0 0 26 20" aria-hidden="true">' +
        key + '</svg>' +
        '<span><strong>' + window.TM.esc(p.name) + '</strong>' +
        (p.place ? ' · ' + window.TM.esc(p.place) : '') + '</span>';
      b.addEventListener('click', () => onPick(p.chapter));
      li.appendChild(b);
      ul.appendChild(li);
    });
    return ul;
  }

  window.TM_DIAGRAMS = {
    frontispiece, frontispieceLegend, volcanoFrontispiece, volcanoLegend, DIAGRAMS, BOUNDARY, C
  };
})();
