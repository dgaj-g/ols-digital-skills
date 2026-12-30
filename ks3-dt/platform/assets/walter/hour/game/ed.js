/* ed.js: the design editor. One page, a list of layers, bottom layer first.
   Names, places and shortcuts follow the real programs: see ../REAL_TOOLS.md.
   Ed.make(host, {w,h,pics,fonts,colours,onchange}) -> ed. ed.save() -> short text, ed.load(text). */
(function (g) {
  'use strict';
  var EM = document.createElement.bind(document);
  function el(t, c, p) { var e = EM(t); if (c) e.className = c; if (p) p.appendChild(e); return e; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  var R = Math.round, HX = /^#[0-9a-f]{6}$/i;
  /* a layer as a short list. Order matters: only ever add to the end. */
  var COMMON = ['x', 'y', 'w', 'h', 'r', 'o', 'g', 'k'], KIND = {
    t: ['s', 'f', 'c', 'b', 'a', 'ls', 'lh', 'oc', 'ow', 'sh'], p: ['n', 'fx', 'fy', 'cx', 'cy', 'cw', 'ch'], s: ['n', 'c', 'oc', 'ow']
  };
  var DEF = { r: 0, o: 100, g: 0, k: 0, s: 90, f: 0, c: '#1c1c28', b: 0, a: 1, ls: 0, lh: 110, oc: '#ffffff', ow: 0, sh: 0, fx: 0, fy: 0, cx: 0, cy: 0, cw: 1000, ch: 1000, n: 0 };
  function pack(d) {
    var G = {}, gn = 0; /* groups are numbered 1, 2, 3 in layer order, so the same poster always saves as the same text */
    return JSON.stringify([d.bg].concat(d.L.map(function (i) {
      var a = [i.t].concat(COMMON.concat(KIND[i.t]).map(function (k) { var v = i[k]; if (k === 'g' && v) v = G[v] || (G[v] = ++gn); return v === DEF[k] ? 0 : typeof v === 'number' ? (v === 0 && DEF[k] ? -0.5 : R(v)) : String(v).replace('#', ''); }));
      if (i.t === 't') { a.push(i.x_); if (i.m) a.push(i.m, i.q || 1); } else if (i.m) a.push(i.m, i.q || 1); else while (a[a.length - 1] === 0) a.pop(); return a;
    })));
  }
  function unpack(s, o) {
    var j = JSON.parse(s), d = { bg: HX.test(j[0]) ? j[0] : '#ffffff', L: [] };
    j.slice(1, 61).forEach(function (a) {
      if (!Array.isArray(a) || !KIND[a[0]]) return; var i = { t: a[0] }, K = COMMON.concat(KIND[a[0]]);
      K.forEach(function (k, n) { var v = a[n + 1]; if (v === undefined || v === 0) v = DEF[k] === undefined ? 0 : DEF[k]; else if (v === -0.5) v = 0;
        if (k === 'c' || k === 'oc') { v = '#' + String(v).replace('#', ''); if (!HX.test(v)) v = DEF[k]; } else { v = +v; if (!isFinite(v)) v = DEF[k] || 0; } i[k] = v; });
      i.w = cl(i.w, 4, 6000); i.h = cl(i.h, 4, 6000); i.x = cl(i.x, -4000, 5000); i.y = cl(i.y, -4000, 5000);
      if (i.t === 't') { i.x_ = String(a[K.length + 1] || '').slice(0, 200); i.f = cl(R(i.f), 0, o.fonts.length - 1); i.s = cl(i.s, 8, 900); }
      if (i.t === 'p') { i.n = cl(R(i.n), 0, o.pics.length - 1); i.cw = cl(i.cw, 30, 1000); i.ch = cl(i.ch, 30, 1000); i.cx = cl(i.cx, 0, 1000 - i.cw); i.cy = cl(i.cy, 0, 1000 - i.ch); }
      if (i.t === 's') i.n = cl(R(i.n), 0, 4); var z = K.length + (i.t === 't' ? 2 : 1); i.m = cl(R(+a[z]) || 0, 0, MOVES.length - 1); i.q = i.m ? cl(R(+a[z + 1]) || 1, 1, 4) : 0; d.L.push(i);
    }); return d;
  }
  /* draws one layer. Used by the editor and by the finished poster, so both are always the same. */
  function paint(e, i, o) {
    var s = e.style; e.className = 'ly ' + i.t + (e.classList.contains('typing') ? ' typing' : ''); s.width = i.w + 'px'; s.transform = 'translate(' + i.x + 'px,' + i.y + 'px) rotate(' + i.r + 'deg)'; s.opacity = i.o / 100;
    if (i.t === 't') {
      if (!e.firstChild || e.firstChild.nodeName !== 'P') { e.textContent = ''; el('p', '', e); } var p = e.firstChild, q = p.style; if (p.textContent !== i.x_) p.textContent = i.x_;
      s.height = 'auto'; q.fontFamily = o.fonts[i.f].css; q.fontSize = i.s + 'px'; q.color = i.c; q.fontWeight = i.b ? 900 : (o.fonts[i.f].w || 400); q.textAlign = ['left', 'center', 'right'][i.a]; q.letterSpacing = i.ls / 100 + 'em'; q.lineHeight = i.lh / 100;
      q.webkitTextStroke = i.ow ? i.ow / 250 * i.s + 'px ' + i.oc : ''; q.paintOrder = 'stroke fill'; q.textShadow = i.sh ? '0 ' + i.sh / 300 * i.s + 'px ' + i.sh / 200 * i.s + 'px rgba(0,0,0,.65)' : '';
    } else if (i.t === 'p') {
      s.height = i.h + 'px'; var m = e.firstChild; if (!m || m.nodeName !== 'IMG') { e.textContent = ''; m = el('img', '', e); m.draggable = false; m.alt = ''; }
      if (m.getAttribute('src') !== o.pics[i.n].src) m.src = o.pics[i.n].src; var fw = i.w * 1000 / i.cw, fh = i.h * 1000 / i.ch, cx = i.fx ? 1000 - i.cx - i.cw : i.cx, cy = i.fy ? 1000 - i.cy - i.ch : i.cy;
      m.style.cssText = 'width:' + fw + 'px;height:' + fh + 'px;transform:translate(' + -cx * fw / 1000 + 'px,' + -cy * fh / 1000 + 'px) scale(' + (i.fx ? -1 : 1) + ',' + (i.fy ? -1 : 1) + ')';
    } else {
      s.height = i.h + 'px'; var d = e.firstChild; if (!d || d.nodeName !== 'DIV') { e.textContent = ''; d = el('div', '', e); } var bw = i.ow * 1.2;
      d.style.cssText = 'width:100%;height:100%;box-sizing:border-box;background:' + i.c + ';border:' + bw + 'px solid ' + i.oc + ';border-radius:' + ['0', '50%', Math.min(i.w, i.h) * .18 + 'px', '999px', '0'][i.n] + (i.n === 4 ? ';clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)' : '');
    }
  }
  function show(host, text, o) { var d = unpack(text, o), pg = el('div', 'pg', host); pg.style.cssText = 'width:' + o.w + 'px;height:' + o.h + 'px;background:' + d.bg; d.L.forEach(function (i) { paint(el('div', '', pg), i, o); }); return pg; }

  /* how a layer arrives on a screen. m is the move, q is when: 1st, 2nd, 3rd or 4th. Added on top of where the layer already sits. */
  var MOVES = ['', 'Rise', 'Drop', 'Pan', 'Pop', 'Stomp', 'Tumble', 'Wiggle', 'Fade'], KF = {
    Rise: ['translateY(900px)', 'translateY(-30px)', 'translateY(0)'], Drop: ['translateY(-900px)', 'translateY(34px)', 'translateY(-14px)', 'translateY(0)'], Pan: ['translateX(-1700px)', 'translateX(40px)', 'translateX(0)'], Pop: ['scale(.01)', 'scale(1.22)', 'scale(.94)', 'scale(1)'],
    Stomp: ['scale(5)', 'scale(.9)', 'scale(1.05)', 'scale(1)'], Tumble: ['translateX(1500px) rotate(540deg)', 'translateX(0) rotate(-12deg)', 'translateX(0) rotate(0deg)'], Wiggle: ['rotate(0deg)', 'rotate(-7deg)', 'rotate(6deg)', 'rotate(-5deg)', 'rotate(4deg)', 'rotate(0deg)'], Fade: ['scale(1)', 'scale(1)'] };
  var STEP = 1250;
  function arrive(e, i, delay, sp) { var n = MOVES[i.m]; if (!n || !e.animate) return; var t = n === 'Wiggle' ? 900 : n === 'Fade' ? 1000 : 720;
    e.animate(KF[n].map(function (k) { return { transform: k }; }), { duration: t / sp, delay: delay / sp, fill: 'backwards', composite: 'add', easing: 'cubic-bezier(.3,.6,.3,1)', iterations: n === 'Wiggle' ? 4 : 1 });
    if (n !== 'Wiggle') e.animate([{ opacity: 0 }, { opacity: i.o / 100 }], { duration: (n === 'Fade' ? 1000 : 90) / sp, delay: delay / sp, fill: 'backwards' }); }
  /* nodes[k] belongs to L[k] */
  function play(nodes, L, sp) { L.forEach(function (i, k) { if (i.m && nodes[k]) arrive(nodes[k], i, 500 + (i.q - 1) * STEP, sp || 1); }); }

  function make(host, o) {
    var ED = { sel: [], z: 1, zoom: 1, crop: null, edit: null, opt: o }, d = { bg: '#ffffff', L: [] }, N = 1, U = [], V = [], nodes = {};
    var view = el('div', 'view', host), wrap = el('div', 'wrap', view), pg = el('div', 'pg', wrap), ov = el('div', 'ov', wrap);
    pg.style.width = o.w + 'px'; pg.style.height = o.h + 'px';
    function find(id) { return d.L.filter(function (i) { return i.id === id; })[0]; }
    function chosen() { return ED.sel.map(find).filter(Boolean); }
    function hgt(i) { if (i.t === 't') { var n = nodes[i.id]; if (n) i.h = Math.max(4, R(n.offsetHeight)); } return i.h; }
    function snap() { return JSON.stringify({ d: d, s: ED.sel }); }
    var last = '';
    /* what: one word for the step just taken, so the lesson can tell what she used */
    var typed = 0; function commit(what) { var s = snap(), was = last && JSON.parse(last).d; if (was && JSON.stringify(was) === JSON.stringify(d)) return; if (last) U.push(last); if (U.length > 60) U.shift(); V.length = 0; last = s; draw(); var ty = typed && what !== 'type'; typed = 0; if (o.onchange) { if (ty) o.onchange('type', ED); o.onchange(what || '', ED); } }
    function back(s) { var j = JSON.parse(s); d = j.d; ED.sel = j.s; ED.crop = null; last = s; draw(); }
    ED.undo = function () { endText(); if (!U.length) return 0; V.push(last); back(U.pop()); if (o.onchange) o.onchange('undo', ED); return 1; };
    ED.redo = function () { if (!V.length) return 0; U.push(last); back(V.pop()); if (o.onchange) o.onchange('redo', ED); return 1; };
    ED.can = function () { return [U.length, V.length]; };
    function fit() { var a = view.clientWidth - 28, b = view.clientHeight - 28; ED.z = Math.min(a / o.w, b / o.h) * ED.zoom; wrap.style.width = o.w * ED.z + 'px'; wrap.style.height = o.h * ED.z + 'px'; pg.style.transform = 'scale(' + ED.z + ')'; frame(); }
    function draw() {
      pg.style.background = d.bg; var on = {};
      d.L.forEach(function (i, n) { var e = nodes[i.id]; if (!e) { e = nodes[i.id] = el('div', '', pg); e.dataset.id = i.id; } on[i.id] = 1; if (pg.children[n] !== e) pg.insertBefore(e, pg.children[n] || null); paint(e, i, o); });
      Object.keys(nodes).forEach(function (k) { if (!on[k]) { nodes[k].remove(); delete nodes[k]; } });
      ED.sel = ED.sel.filter(function (k) { return on[k]; }); d.L.forEach(hgt); frame(); if (o.ondraw) o.ondraw(ED);
    }
    ED.box = function (L) { L = L || chosen(); var a = 1e9, b = 1e9, c = -1e9, e = -1e9; L.forEach(function (i) { var h = hgt(i), t = i.r * Math.PI / 180, w2 = (Math.abs(i.w * Math.cos(t)) + Math.abs(h * Math.sin(t))) / 2, h2 = (Math.abs(i.w * Math.sin(t)) + Math.abs(h * Math.cos(t))) / 2, x = i.x + i.w / 2, y = i.y + h / 2; a = Math.min(a, x - w2); b = Math.min(b, y - h2); c = Math.max(c, x + w2); e = Math.max(e, y + h2); }); return { x: a, y: b, w: c - a, h: e - b }; };
    /* the frame with its handles */
    var fr = el('div', 'fr', ov), hs = {}, GV = el('div', 'gv', ov), GH = el('div', 'gh', ov), MQ = el('div', 'mq', ov);
    ['nw', 'ne', 'sw', 'se', 'e', 'w', 'n', 's', 'rot'].forEach(function (k) { hs[k] = el('i', 'hd ' + k, fr); hs[k].dataset.h = k; });
    function frame() {
      var L = chosen(), z = ED.z; fr.style.display = L.length && !ED.edit ? 'block' : 'none'; if (!L.length) return; var one = L.length === 1 && L[0], b = one ? { x: one.x, y: one.y, w: one.w, h: hgt(one) } : ED.box(L);
      fr.style.cssText += ';left:0;top:0;width:' + b.w * z + 'px;height:' + b.h * z + 'px;transform:translate(' + b.x * z + 'px,' + b.y * z + 'px) rotate(' + (one ? one.r : 0) + 'deg)';
      fr.className = 'fr' + (ED.crop ? ' crop' : '') + (L.some(function (i) { return i.k; }) ? ' lock' : '') + (!one ? ' many' : ' one-' + one.t);
    }
    function at(e) { var r = wrap.getBoundingClientRect(); return { x: (e.clientX - r.left) / ED.z, y: (e.clientY - r.top) / ED.z }; }
    function withGroup(ids) { var gs = {}; ids.forEach(function (k) { var i = find(k); if (i && i.g) gs[i.g] = 1; }); d.L.forEach(function (i) { if (i.g && gs[i.g] && ids.indexOf(i.id) < 0) ids.push(i.id); }); return ids; }
    ED.pick = function (ids) { endText(); ED.crop = null; ED.sel = withGroup(ids.slice()); if (last) { var j = JSON.parse(last); j.s = ED.sel; last = JSON.stringify(j); } draw(); if (o.onpick) o.onpick(ED); };
    /* guides: page edges and middle, and the edges and middles of every other layer */
    function guides(skip) { var X = [0, o.w / 2, o.w], Y = [0, o.h / 2, o.h], m = o.margin || 0; if (m) { X.push(m, o.w - m); Y.push(m, o.h - m); } d.L.forEach(function (i) { if (skip.indexOf(i.id) >= 0) return; var b = ED.box([i]); X.push(b.x, b.x + b.w / 2, b.x + b.w); Y.push(b.y, b.y + b.h / 2, b.y + b.h); }); return [X, Y]; }
    /* where a layer would really land if she let go of it at x, y */
    ED.snapAt = function (i, x, y) { var b = ED.box([i]), G = guides([i.id]), T = 7 / ED.z, dx = x - i.x, dy = y - i.y, a = near([b.x + dx, b.x + b.w / 2 + dx, b.x + b.w + dx], G[0], T), c = near([b.y + dy, b.y + b.h / 2 + dy, b.y + b.h + dy], G[1], T); return { x: x + (a ? a.k : 0), y: y + (c ? c.k : 0) }; };
    function near(vals, G, t) { var best = null; vals.forEach(function (v) { G.forEach(function (q) { var k = q - v; if (Math.abs(k) <= t && (!best || Math.abs(k) < Math.abs(best.k))) best = { k: k, q: q }; }); }); return best; }
    function lines(a, b) { GV.style.display = a ? 'block' : 'none'; GH.style.display = b ? 'block' : 'none'; if (a) GV.style.transform = 'translateX(' + a.q * ED.z + 'px)'; if (b) GH.style.transform = 'translateY(' + b.q * ED.z + 'px)'; }
    var drag = null, raf = 0, ev = null;
    function down(e) {
      if (e.button || ED.off) return; var h = e.target.dataset && e.target.dataset.h, n = e.target.closest && e.target.closest('.ly'), p = at(e); if (ED.edit) { if (nodes[ED.edit] && nodes[ED.edit].contains(e.target)) return; endText(); }
      e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      if (h) { var L = chosen(); if (L.some(function (i) { return i.k; })) return; drag = { m: h, p: p, L: copy(L), b: ED.box(L), one: L.length === 1 }; }
      else if (n) { var id = +n.dataset.id, i = find(id);
        if (e.shiftKey) { ED.pick(ED.sel.indexOf(id) >= 0 ? ED.sel.filter(function (k) { return k !== id && !(i.g && find(k).g === i.g); }) : ED.sel.concat(id)); return; }
        if (ED.crop && ED.crop === id) { drag = { m: 'pan', p: p, L: copy(chosen()) }; } else { if (ED.sel.indexOf(id) < 0) ED.pick([id]); if (chosen().some(function (i) { return i.k; })) return; if (e.altKey) { ED.dup(0); } drag = { m: 'move', id: id, sh: e.shiftKey || e.altKey, p: p, L: copy(chosen()), b: ED.box(), G: guides(ED.sel) }; } }
      else { if (ED.crop) { ED.endCrop(); return; } ED.pick([]); drag = { m: 'mq', p: p }; }
      try { view.setPointerCapture(e.pointerId); } catch (x) {} view.classList.add('busy');
    }
    function step() {
      raf = 0; if (!drag || !ev) return; var p = at(ev), dx = p.x - drag.p.x, dy = p.y - drag.p.y, T = 7 / ED.z, sh = ev.shiftKey;
      if (!drag.go && Math.hypot(dx, dy) * ED.z < 3) return; drag.go = 1;
      if (drag.m === 'move') { if (sh) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; } var b = drag.b, a = near([b.x + dx, b.x + b.w / 2 + dx, b.x + b.w + dx], drag.G[0], T), c = near([b.y + dy, b.y + b.h / 2 + dy, b.y + b.h + dy], drag.G[1], T); if (a) dx += a.k; if (c) dy += c.k; drag.snapped = !!(a || c); lines(a, c);
        drag.L.forEach(function (s) { var i = find(s.id); i.x = R(s.x + dx); i.y = R(s.y + dy); paint(nodes[i.id], i, o); }); frame(); return; }
      if (drag.m === 'mq') { var x = Math.min(p.x, drag.p.x), y = Math.min(p.y, drag.p.y), w = Math.abs(dx), h = Math.abs(dy); MQ.style.cssText = 'display:block;left:' + x * ED.z + 'px;top:' + y * ED.z + 'px;width:' + w * ED.z + 'px;height:' + h * ED.z + 'px'; drag.hit = d.L.filter(function (i) { var q = ED.box([i]); return !i.k && q.x < x + w && q.x + q.w > x && q.y < y + h && q.y + q.h > y; }).map(function (i) { return i.id; }); return; }
      var s = drag.L[0], it = find(s.id), t = s.r * Math.PI / 180, co = Math.cos(t), si = Math.sin(t);
      if (drag.m === 'rot') { var mx = s.x + s.w / 2, my = s.y + s.h / 2, r = Math.atan2(p.y - my, p.x - mx) * 180 / Math.PI + 90; r = R(((r % 360) + 540) % 360 - 180); if (sh) r = R(r / 15) * 15; else [0, 90, -90, 180, -180].forEach(function (q) { if (Math.abs(r - q) < 4) r = q; }); if (r === -180) r = 180; it.r = r; paint(nodes[it.id], it, o); frame(); return; }
      if (drag.m === 'pan') { var ux = (dx * co + dy * si) / s.w * s.cw * (s.fx ? -1 : 1), uy = (-dx * si + dy * co) / s.h * s.ch * (s.fy ? -1 : 1); it.cx = R(cl(s.cx - ux, 0, 1000 - s.cw)); it.cy = R(cl(s.cy - uy, 0, 1000 - s.ch)); paint(nodes[it.id], it, o); return; }
      if (!drag.one) { var B = drag.b, k = Math.max(.08, 1 + (/e/.test(drag.m) ? dx : -dx) / B.w), ox = /w/.test(drag.m) ? B.x + B.w : B.x, oy = /n/.test(drag.m) ? B.y + B.h : B.y; drag.L.forEach(function (q) { var i = find(q.id), cx = ox + (q.x + q.w / 2 - ox) * k, cy = oy + (q.y + q.h / 2 - oy) * k; i.w = R(q.w * k); i.h = R(q.h * k); if (i.t === 't') i.s = R(cl(q.s * k, 8, 900)); i.x = R(cx - i.w / 2); i.y = R(cy - i.h / 2); paint(nodes[i.id], i, o); }); frame(); return; }
      /* one layer: keep the opposite corner or side where it is, also when turned */
      var lx = dx * co + dy * si, ly = -dx * si + dy * co, e = drag.m, sx = /e/.test(e) ? 1 : /w/.test(e) ? -1 : 0, sy = /s/.test(e) ? 1 : /n/.test(e) ? -1 : 0, W = s.w + lx * sx, H = s.h + ly * sy;
      if (ED.crop) { var fw = s.w * 1000 / s.cw, fh = s.h * 1000 / s.ch, F = s.fx ? -1 : 1, Fy = s.fy ? -1 : 1, l = s.cx, r1 = s.cx + s.cw, u = s.cy, d1 = s.cy + s.ch; if (sx) { if (sx * F > 0) r1 = cl(l + W / fw * 1000, l + 40, 1000); else l = cl(r1 - W / fw * 1000, 0, r1 - 40); } if (sy) { if (sy * Fy > 0) d1 = cl(u + H / fh * 1000, u + 40, 1000); else u = cl(d1 - H / fh * 1000, 0, d1 - 40); } it.cx = R(l); it.cw = R(r1 - l); it.cy = R(u); it.ch = R(d1 - u); W = fw * it.cw / 1000; H = fh * it.ch / 1000; }
      else if (sx && sy && !(s.t === 's' && !sh)) { var q = Math.max(.04, Math.abs(W / s.w - 1) > Math.abs(H / s.h - 1) ? W / s.w : H / s.h); if (s.t === 't') { q = cl(q, 8 / s.s, 900 / s.s); it.s = R(s.s * q); } W = s.w * q; H = s.h * q; }
      W = Math.max(12, W); H = Math.max(6, H); it.w = R(W); it.h = R(H); if (s.t === 'p' && !ED.crop && !(sx && sy)) { /* side of a picture = crop, as Canva does */ }
      it.x = s.x; it.y = s.y; paint(nodes[it.id], it, o); H = hgt(it); W = it.w; var ax = -sx * (W - s.w) / 2 * -1, ay = -sy * (H - s.h) / 2 * -1; if (s.t === 't' && !sy) ay = (H - s.h) / 2;
      var cx2 = s.x + s.w / 2 + ax * co - ay * si, cy2 = s.y + s.h / 2 + ax * si + ay * co; it.x = R(cx2 - W / 2); it.y = R(cy2 - H / 2); paint(nodes[it.id], it, o); frame();
    }
    function move(e) { if (!drag) return; ev = e; if (!raf) raf = requestAnimationFrame(step); }
    function up(e) { if (!drag) return; ev = e; if (raf) { cancelAnimationFrame(raf); } step(); var k = drag, w = { move: 'move', rot: 'rotate', pan: 'crop' }[k.m] || (ED.crop ? 'crop' : 'resize'); drag = null; ev = null; lines(); MQ.style.display = 'none'; view.classList.remove('busy'); if (k.m === 'mq') { if (k.hit) ED.pick(k.hit); return; } if (k.m === 'move' && !k.go && !k.sh && ED.sel.length > 1) { ED.pick([k.id]); return; } if (k.go) { ED.snapped = !!k.snapped; commit(w); } }
    view.addEventListener('pointerdown', down); view.addEventListener('pointermove', move); view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('dblclick', function (e) { var n = e.target.closest('.ly') || (ED.sel.length === 1 && nodes[ED.sel[0]]); if (!n || ED.off) return; var i = find(+n.dataset.id); if (!i || i.k) return; if (i.t === 't') ED.type(i.id); if (i.t === 'p') ED.startCrop(i.id); });
    /* typing on the page itself */
    ED.type = function (id) { ED.pick([id]); var n = nodes[id], p = n.firstChild; ED.edit = id; n.classList.add('typing'); p.contentEditable = 'plaintext-only'; p.focus(); getSelection().selectAllChildren(p); frame();
      p.oninput = function () { if (p.innerText.length > 200) p.textContent = p.innerText.slice(0, 200); /* her words are kept as she types, so the size and colour tools can never put the old ones back */ var i = find(id), t = p.innerText.replace(/\n$/, ''); if (i && t.trim()) { i.x_ = t; typed = 1; } }; };
    function endText() { if (!ED.edit) return; var i = find(ED.edit), n = nodes[ED.edit], p = n && n.firstChild; ED.edit = null; if (!i) return; var t = p.innerText.replace(/\n$/, '').slice(0, 200); p.contentEditable = 'false'; p.oninput = null; p.blur(); getSelection().removeAllRanges(); n.classList.remove('typing'); if (!t.trim()) d.L = d.L.filter(function (q) { return q !== i; }); else i.x_ = t; commit('type'); draw(); }
    ED.endText = endText;
    ED.startCrop = function (id) { ED.pick([id]); if (find(id).t !== 'p') return; ED.crop = id; draw(); if (o.onpick) o.onpick(ED); }; ED.endCrop = function () { ED.crop = null; draw(); if (o.onpick) o.onpick(ED); };
    ED.add = function (t, p) { if (d.L.length >= 40) return null; endText(); var i = { id: N++, t: t }; COMMON.concat(KIND[t]).forEach(function (k) { i[k] = DEF[k] === undefined ? 0 : DEF[k]; }); i.w = 420; i.h = 300; if (t === 't') i.x_ = 'Your text'; if (t === 'p') i.h = R(i.w * o.pics[(p && p.n) || 0].h / o.pics[(p && p.n) || 0].w); if (t === 's') i.c = '#ffb703'; i.x = null; for (var k in p || {}) i[k] = p[k]; if (i.x === null) { i.x = R((o.w - i.w) / 2); i.y = R((o.h - i.h) / 2); } d.L.push(i); draw(); if (i.t === 't' && !(p && p.y != null)) { i.y = R((o.h - i.h) / 2); } ED.sel = [i.id]; commit('add ' + t); if (o.onpick) o.onpick(ED); return i.id; };
    /* a word is never broken in two: the box grows, about its middle, until the longest word fits */
    var pen = document.createElement('canvas').getContext('2d');
    function room(i) { if (i.t !== 't') return; var f = o.fonts[i.f]; pen.font = (i.b ? '900 ' : (f.w || 400) + ' ') + i.s + 'px ' + f.css; var need = 0; i.x_.split(/\s+/).forEach(function (q) { need = Math.max(need, pen.measureText(q).width + q.length * i.ls / 100 * i.s); }); need = Math.min(o.w * 1.5, Math.ceil(need * 1.02)); if (need > i.w) { i.x = R(i.x - (need - i.w) / 2); i.w = need; } }
    ED.set = function (p, what, live) { chosen().forEach(function (i) { if (i.k && !('k' in p)) return; for (var k in p) if (k in i) i[k] = p[k]; if ('s' in p || 'f' in p || 'b' in p || 'ls' in p || 'x_' in p) room(i); }); if (live) { chosen().forEach(function (i) { paint(nodes[i.id], i, o); }); frame(); } else commit(what || Object.keys(p)[0]); };
    ED.bg = function (c, live) { d.bg = c; if (live) pg.style.background = c; else commit('background'); };
    ED.del = function () { var S = ED.sel; d.L = d.L.filter(function (i) { return S.indexOf(i.id) < 0 || i.k; }); commit('delete'); if (o.onpick) o.onpick(ED); };
    ED.dup = function (off) { if (d.L.length + ED.sel.length > 40) return; var gm = {}, ids = []; d.L.filter(function (i) { return ED.sel.indexOf(i.id) >= 0; }).forEach(function (i) { var c = copy(i); c.id = N++; c.x += off === 0 ? 0 : 30; c.y += off === 0 ? 0 : 30; if (c.g) c.g = gm[c.g] || (gm[c.g] = N++); d.L.push(c); ids.push(c.id); }); ED.sel = ids; commit('duplicate'); };
    ED.group = function () { if (ED.sel.length < 2) return; var k = N++; var S = chosen(); S.forEach(function (i) { i.g = k; }); S = d.L.filter(function (i) { return i.g === k; }); var top = d.L.indexOf(S[S.length - 1]), rest = d.L.filter(function (i) { return i.g !== k; }), n = d.L.slice(0, top + 1).filter(function (i) { return i.g !== k; }).length; d.L = rest.slice(0, n).concat(S, rest.slice(n)); commit('group'); };
    ED.ungroup = function () { chosen().forEach(function (i) { i.g = 0; }); commit('ungroup'); };
    ED.order = function (how) { var S = d.L.filter(function (i) { return ED.sel.indexOf(i.id) >= 0; }), rest = d.L.filter(function (i) { return S.indexOf(i) < 0; }), n = d.L.slice(0, d.L.indexOf(S[0])).length; if (!S.length) return; n = how === 'front' ? rest.length : how === 'back' ? 0 : cl(n + (how === 'forward' ? 1 : -1), 0, rest.length); d.L = rest.slice(0, n).concat(S, rest.slice(n)); commit('order'); };
    ED.toPlace = function (id, n) { var i = find(id), rest = d.L.filter(function (q) { return q !== i; }); d.L = rest.slice(0, n).concat(i, rest.slice(n)); commit('order'); };
    /* one layer lines up with the page; several line up with each other, as Canva and Express do */
    ED.align = function (how) { var L = chosen().filter(function (i) { return !i.k; }); if (!L.length) return; var one = L.length === 1 || L.every(function (i) { return i.g && i.g === L[0].g; }), T = one ? { x: 0, y: 0, w: o.w, h: o.h } : ED.box(L), A = one ? ED.box(L) : null; L.forEach(function (i) { var b = A || ED.box([i]); if (how === 'left') i.x += R(T.x - b.x); if (how === 'centre') i.x += R(T.x + T.w / 2 - b.x - b.w / 2); if (how === 'right') i.x += R(T.x + T.w - b.x - b.w); if (how === 'top') i.y += R(T.y - b.y); if (how === 'middle') i.y += R(T.y + T.h / 2 - b.y - b.h / 2); if (how === 'bottom') i.y += R(T.y + T.h - b.y - b.h); }); commit('align'); };
    ED.key = function (e) {
      if (ED.off) return; var c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), S = ED.sel.length, hit = 1; if (ED.edit) { if (k === 'escape') endText(); return; } if (/^(input|textarea|select)$/i.test((e.target || {}).tagName || '') && e.target.type !== 'range') return;
      if (c && k === 'z' && !e.shiftKey) ED.undo(); else if (c && (k === 'y' || k === 'z')) ED.redo(); else if (c && k === 'a') ED.pick(d.L.filter(function (i) { return !i.k; }).map(function (i) { return i.id; }));
      else if (c && k === 'c' && S) { ED.clip = 1; ED.clipL = copy(chosen()); } else if (c && k === 'v' && ED.clipL) { ED.clipL.forEach(function (i) { i.x += 30; i.y += 30; }); if (d.L.length + ED.clipL.length <= 40) { var ids = []; ED.clipL.forEach(function (i) { var q = copy(i); q.id = N++; q.g = 0; d.L.push(q); ids.push(q.id); }); ED.sel = ids; commit('paste'); } }
      else if (c && k === 'd' && S) ED.dup(); else if (c && k === 'g' && S) { if (e.shiftKey) ED.ungroup(); else ED.group(); } else if (c && (k === ']' || k === '[') && S) ED.order(k === ']' ? (e.altKey ? 'front' : 'forward') : (e.altKey ? 'back' : 'backward'));
      else if (c && k === 'b' && S) ED.set({ b: chosen()[0].b ? 0 : 1 }, 'bold'); else if ((k === 'delete' || k === 'backspace') && S) ED.del(); else if (/^arrow/.test(k) && S) { var q = e.shiftKey ? 20 : 2, x = k === 'arrowleft' ? -q : k === 'arrowright' ? q : 0, y = k === 'arrowup' ? -q : k === 'arrowdown' ? q : 0; chosen().forEach(function (i) { if (!i.k) { i.x += x; i.y += y; } }); commit('nudge'); }
      else if (k === 'escape') { if (ED.crop) ED.endCrop(); else ED.pick([]); } else if (k === 'enter' && ED.crop) ED.endCrop(); else if (k === 'enter' && S === 1 && chosen()[0].t === 't') ED.type(ED.sel[0]); else hit = 0; if (hit) { e.preventDefault(); e.stopPropagation(); }
    };
    ED.save = function () { endText(); return pack(d); };
    ED.load = function (s, keep) { endText(); var n = unpack(s, o); d = n; d.L.forEach(function (i) { i.id = N++; }); var gm = {}; d.L.forEach(function (i) { if (i.g) i.g = gm[i.g] || (gm[i.g] = N++); }); ED.sel = []; ED.crop = null; if (!keep) { U = []; V = []; last = ''; } draw(); if (!keep) last = snap(); else commit('template'); if (o.onpick) o.onpick(ED); };
    ED.doc = function () { return d; }; ED.items = chosen; ED.find = find; ED.node = function (id) { return nodes[id]; }; ED.fit = fit; ED.setZoom = function (v) { ED.zoom = cl(v, 1, 4); fit(); }; ED.at = function (i) { var r = nodes[i].getBoundingClientRect(); return r; }; ED.draw = draw; ED.commit = commit;
    new ResizeObserver(fit).observe(view); draw(); last = snap(); fit(); return ED;
  }
  g.Ed = { make: make, show: show, pack: pack, unpack: unpack, play: play, arrive: arrive, MOVES: MOVES, STEP: STEP };
})(window);
