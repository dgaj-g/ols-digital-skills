/* ui.js: the panels round the editor. Left: Templates, Media, Text, Shapes, Background; the same panel shows the settings of whatever is selected (as Adobe Express does).
   Top: undo, redo, Position, group, lock, duplicate, delete, zoom. Right: the job card (the lesson fills it) and Layers, top layer first. */
(function (g) {
  'use strict';
  function el(t, c, p, x) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; if (p) p.appendChild(e); return e; }
  var SH = ['Rectangle', 'Circle', 'Rounded rectangle', 'Pill', 'Star'];
  g.UI = function (host, o) {
    host.classList.add('studio'); var rail = el('div', 'rail', host), pan = el('div', 'pan', host), mid = el('div', 'mid', host), bar = el('div', 'bar', mid), stage = el('div', 'stage', mid), right = el('div', 'right', host), job = el('div', 'job', right), lay = el('div', 'lays', right);
    var tab = 'Media', ed, anim = 0, used = {}, U = { job: job, used: used, bar: bar };
    o.onchange = function (w) { used[w] = (used[w] || 0) + 1; tools(); if (o.did) o.did(w, ed); }; o.onpick = function () { if (ed) { panel(); layers(); tools(); if (o.picked) o.picked(ed); } }; o.ondraw = function () { if (ed) layers(); };
    ed = U.ed = g.Ed.make(stage, o);
    var RB = {}; ['Templates', 'Media', 'Text', 'Shapes', 'Background'].forEach(function (n) { var b = RB[n] = el('button', 'rb', rail); b.innerHTML = '<i class="ic ' + n + '"></i><span>' + n + '</span>'; b.onclick = function () { tab = n; anim = 0; ed.pick([]); panel(); }; });
    function btn(p, label, fn, tip, c) { var b = el('button', c || 'tb', p, label); if (tip) b.title = tip; b.onmousedown = function (e) { e.preventDefault(); }; b.onclick = fn; return b; }
    var T = {}; T.undo = btn(bar, '↶', function () { ed.undo(); }, 'Undo (Ctrl + Z)'); T.redo = btn(bar, '↷', function () { ed.redo(); }, 'Redo (Ctrl + Y)');
    T.pos = btn(bar, 'Position', function () { menu.hidden = !menu.hidden; }, 'Move to the front or back, or line up'); T.ani = btn(bar, 'Animate', function () { anim = !anim; panel(); }, 'Animate: choose how it arrives'); T.play = btn(bar, '▶ Play', function () { ed.pick([]); var L = ed.doc().L; g.Ed.play(L.map(function (i) { return ed.node(i.id); }), L); }, 'Play the page'); T.dup = btn(bar, 'Duplicate', function () { ed.dup(); }, 'Duplicate (Ctrl + D)'); T.grp = btn(bar, 'Group', function () { var L = ed.items(); if (L[0] && L[0].g) ed.ungroup(); else ed.group(); }, 'Group (Ctrl + G)'); T.del = btn(bar, 'Delete', function () { ed.del(); }, 'Delete');
    el('span', 'sp', bar); T.out = btn(bar, '−', function () { ed.setZoom(ed.zoom / 1.4); }, 'Zoom out'); T['in'] = btn(bar, '+', function () { ed.setZoom(ed.zoom * 1.4); }, 'Zoom in');
    var menu = el('div', 'menu', mid); menu.hidden = true;
    [['Forward', 'forward', 'Ctrl ]'], ['Backward', 'backward', 'Ctrl ['], ['To front', 'front', 'Ctrl Alt ]'], ['To back', 'back', 'Ctrl Alt [']].forEach(function (a) { var b = btn(menu, a[0], function () { ed.order(a[1]); }, a[2]); el('kbd', '', b, a[2]); }); el('hr', '', menu);
    ['Left', 'Centre', 'Right', 'Top', 'Middle', 'Bottom'].forEach(function (a) { btn(menu, a, function () { ed.align(a.toLowerCase()); }, '', 'tb al'); });
    document.addEventListener('pointerdown', function (e) { if (!menu.hidden && !menu.contains(e.target) && e.target !== T.pos) menu.hidden = true; }, true);
    function tools() { var c = ed.can(), L = ed.items(); T.ani.hidden = T.play.hidden = !o.motion; T.ani.classList.toggle('on', !!anim); T.undo.disabled = !c[0]; T.redo.disabled = !c[1]; T.pos.disabled = T.dup.disabled = T.del.disabled = !L.length; T.grp.disabled = L.length < 2; T.grp.textContent = L[0] && L[0].g ? 'Ungroup' : 'Group'; if (!L.length) menu.hidden = true; }
    function head(t) { el('h4', '', pan, t); }
    function colours(label, val, set) { var w = el('div', 'cw', pan); el('label', '', w, label); var r = el('div', 'sw', w); o.colours.forEach(function (c) { var b = el('button', 'c' + (c === val ? ' on' : ''), r); b.style.background = c; b.title = c; b.onclick = function () { set(c); panel(); }; });
      var p = el('input', 'c pick', r); p.type = 'color'; p.value = val; p.title = 'Any colour'; p.oninput = function () { set(p.value, 1); }; p.onchange = function () { set(p.value); }; if (g.EyeDropper) { var e = el('button', 'c eye', r, '⌖'); e.title = 'Eyedropper: take a colour from your picture'; e.onclick = function () { new g.EyeDropper().open().then(function (x) { set(x.sRGBHex.toLowerCase()); panel(); }, function () {}); }; } }
    function slide(label, k, a, b, i, unit) { var w = el('div', 'sl', pan); el('label', '', w, label); var v = el('b', '', w, i[k] + (unit || '')), r = el('input', '', w); r.type = 'range'; r.min = a; r.max = b; r.value = i[k]; r.setAttribute('aria-label', label); r.oninput = function () { var q = {}; q[k] = +r.value; v.textContent = r.value + (unit || ''); ed.set(q, label, 1); }; r.onchange = function () { var q = {}; q[k] = +r.value; ed.set(q, label); }; }
    function row() { return el('div', 'rw', pan); }
    function panel() {
      pan.textContent = ''; var L = ed.items(), i = L[0]; Object.keys(RB).forEach(function (k) { RB[k].classList.toggle('on', !L.length && k === tab); });
      if (!o.motion) anim = 0; T.ani.classList.toggle('on', !!anim);
      if (anim) { animate(L.length === 1 ? i : null); return; }
      if (L.length > 1) { head(L.length + ' layers selected'); el('p', '', pan, i.g ? 'They are grouped, so they move together.' : 'Group them to keep them together, or line them up in Position.'); return; }
      if (i && i.k) { head('This part is locked'); el('p', '', pan, 'It cannot move. To change it, click its padlock in Layers.'); return; }
      if (i && i.t === 'p') { head('Picture'); var P = o.pics[i.n];
        if (ed.crop) { el('p', '', pan, 'Drag the bars at the edges. Drag the picture to move it inside.'); btn(pan, 'Done', function () { ed.endCrop(); }, '', 'big'); return; }
        if (P.cut !== undefined) btn(pan, P.isCut ? 'Bring background back' : 'Remove background', function () { cutOut(i); }, '', 'big' + (P.isCut ? ' q' : ''));
        var r = row(); btn(r, 'Crop', function () { ed.startCrop(i.id); }, 'Crop (double-click the picture)'); btn(r, 'Flip', function () { ed.set({ fx: i.fx ? 0 : 1 }, 'flip'); }, 'Flip left to right'); slide('Opacity', 'o', 10, 100, i, '%'); return; }
      if (i && i.t === 't') { head('Text'); var f = el('div', 'fonts', pan); o.fonts.forEach(function (x, n) { var b = el('button', n === i.f ? 'on' : '', f, x.name); b.style.fontFamily = x.css; b.onclick = function () { ed.set({ f: n }, 'font'); panel(); }; });
        slide('Size', 's', 16, 420, i); colours('Colour', i.c, function (c, l) { ed.set({ c: c }, 'colour', l); }); var q = row(); var b = btn(q, 'Bold', function () { ed.set({ b: i.b ? 0 : 1 }, 'bold'); panel(); }, 'Bold (Ctrl + B)'); b.classList.toggle('on', !!i.b); ['Left', 'Centre', 'Right'].forEach(function (n, k) { var z = btn(q, n, function () { ed.set({ a: k }, 'text align'); panel(); }); z.classList.toggle('on', i.a === k); });
        slide('Outline', 'ow', 0, 40, i); if (i.ow) colours('Outline colour', i.oc, function (c, l) { ed.set({ oc: c }, 'outline colour', l); }); slide('Shadow', 'sh', 0, 40, i); slide('Letter spacing', 'ls', -8, 40, i); slide('Line spacing', 'lh', 70, 180, i, '%'); slide('Opacity', 'o', 10, 100, i, '%'); return; }
      if (i && i.t === 's') { head(SH[i.n]); colours('Colour', i.c, function (c, l) { ed.set({ c: c }, 'colour', l); }); slide('Border', 'ow', 0, 30, i); if (i.ow) colours('Border colour', i.oc, function (c, l) { ed.set({ oc: c }, 'border colour', l); }); slide('Opacity', 'o', 10, 100, i, '%'); return; }
      head(tab);
      if (tab === 'Media') { var m = el('div', 'grid', pan); o.pics.forEach(function (p, n) { if (p.hide || p.isCut) return; var b = el('button', '', m); b.style.backgroundImage = 'url(' + p.src + ')'; b.title = p.name; b.onclick = function () { ed.add('p', { n: n, w: 620 }); }; }); }
      if (tab === 'Text') { [['Add a heading', 170, 1100], ['Add a subheading', 95, 900], ['Add body text', 60, 760]].forEach(function (a) { var b = btn(pan, a[0], function () { var id = ed.add('t', { x_: a[0], s: a[1], w: a[2], f: a[1] > 150 ? 0 : 4, c: '#14213d' }); ed.type(id); }, '', 'addt'); b.style.fontSize = 12 + a[1] / 17 + 'px'; }); }
      if (tab === 'Shapes') { var s = el('div', 'grid sh', pan); SH.forEach(function (n, k) { var b = el('button', 's' + k, s); b.title = n; el('i', '', b); b.onclick = function () { ed.add('s', { n: k, w: k === 0 || k > 1 && k < 4 ? 620 : 340, h: k === 0 || k === 2 ? 300 : k === 3 ? 170 : 340 }); }; }); }
      if (tab === 'Background') colours('Page colour', ed.doc().bg, function (c, l) { ed.bg(c, l); });
      if (tab === 'Templates') { var t = el('div', 'temps', pan); (o.templates || []).forEach(function (x) { var b = el('button', '', t); b.title = x.name; var h = el('div', 'mini', b), p = g.Ed.show(h, x.doc, o); p.style.transform = 'scale(' + 168 / o.w + ')'; h.style.height = 168 * o.h / o.w + 'px'; b.onclick = function () { ed.load(x.doc, 1); used.template = 1; }; }); }
    }
    /* Animate: how one layer arrives, and when. The next free place is chosen for her. */
    function animate(i) { var M = g.Ed.MOVES, W = ['1st', '2nd', '3rd', '4th']; head('Animate'); if (!i) { el('p', '', pan, 'Click one thing on the page. Then choose how it arrives.'); return; }
      function put(m, q) { ed.set({ m: m, q: m ? q : 0 }, 'animate'); panel(); layers(); if (m) g.Ed.arrive(ed.node(i.id), ed.find(i.id), 0, 1); }
      function free() { var D = ed.doc().L; for (var q = 1; q < 5; q++) if (!D.some(function (z) { return z.m && z.q === q && z.id !== i.id; })) return q; return 4; }
      el('p', '', pan, 'How does it arrive?'); var b = el('div', 'mvs', pan); M.forEach(function (n, k) { if (!k) return; btn(b, n, function () { put(k, i.m ? i.q : free()); }, n).classList.toggle('on', i.m === k); });
      if (i.m) { el('p', '', pan, 'When?'); var r = el('div', 'rw whn', pan); W.forEach(function (n, k) { btn(r, n, function () { put(i.m, k + 1); }, n).classList.toggle('on', i.q === k + 1); }); btn(pan, 'Keep it still', function () { put(0, 0); }, '', 'big q'); } }
    /* Remove background: the picture is already cut out; a light passes over it while it changes */
    function cutOut(i) { var n = ed.node(i.id), P = o.pics[i.n], s = el('i', 'scan', n); setTimeout(function () { s.remove(); if (ed.find(i.id)) { ed.set({ n: P.cut }, P.isCut ? 'background back' : 'remove background'); panel(); } }, P.isCut ? 60 : 750); }
    function name(i) { return i.t === 't' ? i.x_.replace(/\s+/g, ' ') : i.t === 'p' ? o.pics[i.n].name : SH[i.n]; }
    var dragL = null;
    function layers() {
      lay.textContent = ''; el('h4', '', lay, 'Layers'); var box = el('div', 'lb', lay), D = ed.doc().L;
      D.slice().reverse().forEach(function (i, k) { var r = el('div', 'lr' + (ed.sel.indexOf(i.id) >= 0 ? ' on' : ''), box); r.dataset.id = i.id; var t = el('i', 'th ' + i.t, r); if (i.t === 'p') t.style.backgroundImage = 'url(' + o.pics[i.n].src + ')'; else if (i.t === 's') t.style.background = i.c; else t.textContent = 'T'; el('span', '', r, name(i)); if (o.motion && i.m) el('em', 'mq', r, ['1st', '2nd', '3rd', '4th'][i.q - 1]);
        var b = el('button', 'lk' + (i.k ? ' on' : ''), r, i.k ? '🔒' : '🔓'); b.title = i.k ? 'Unlock' : 'Lock'; b.onpointerdown = function (e) { e.stopPropagation(); }; b.onclick = function () { ed.pick([i.id]); ed.set({ k: i.k ? 0 : 1 }, 'lock'); panel(); };
        r.onpointerdown = function (e) { dragL = { id: i.id, y: e.clientY, r: r, from: k }; r.setPointerCapture(e.pointerId); };
        r.onpointermove = function (e) { if (!dragL || dragL.id !== i.id) return; var dy = e.clientY - dragL.y; if (Math.abs(dy) > 4) dragL.go = 1; if (dragL.go) { r.classList.add('drag'); r.style.transform = 'translateY(' + dy + 'px)'; } };
        r.onpointerup = function (e) { var q = dragL; dragL = null; if (!q) return; if (!q.go) { ed.pick(e.shiftKey ? ed.sel.concat(i.id) : [i.id]); return; } var to = Math.max(0, Math.min(D.length - 1, q.from + Math.round((e.clientY - q.y) / (r.offsetHeight + 3)))); if (to === q.from) layers(); else { ed.sel = [i.id]; ed.toPlace(i.id, D.length - 1 - to); panel(); } }; });
    }
    U.tab = function (n) { tab = n; ed.pick([]); panel(); }; U.panel = panel; U.anim = function (v) { if (v !== undefined) { anim = v; panel(); tools(); layers(); } return anim; }; U.name = name; document.addEventListener('keydown', function (e) { if (host.offsetParent) ed.key(e); }); panel(); layers(); tools(); U.host = host; U.o = o; (g.US = g.US || []).push(U); return U;
  };
})(window);
