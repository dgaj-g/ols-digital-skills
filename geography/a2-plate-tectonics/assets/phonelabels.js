/* Phone labels — keeps diagram words readable on a phone.
   Every picture is drawn 1000 units wide. On a phone it shows about 360 px wide, so a
   15-unit label would be about 5 px tall. Whenever a picture is drawn narrow (a phone,
   or a laptop with a short screen), this lifts every word to at least FLOOR_PX on
   screen, wraps long labels onto two lines, and keeps each label inside the picture.
   Wide pictures are untouched: the originals are put back whenever it is wide again.
   A label can carry phone hints (data-ph-dx, data-ph-dy, data-ph-w) set by
   TM_SCENE.label(..., { phone: { dx, dy, w } }). */
(function () {
  'use strict';
  const FLOOR_PX = 10;          // smallest word on screen, in CSS px
  /* Pictures narrower than this get fitted on ANY device: phones, and laptops whose short
     screens shrink the animations to fit the window height (a 1366x768 laptop in Chrome
     shows them about 530-580 px wide). */
  const NARROW_PX = 600;
  /* Between NARROW_PX and this, words are only lifted to FLOOR_PX: nothing moves or wraps
     (a 1920 laptop at 125% scaling shows the animations about 720 px wide). */
  const MID_PX = 780;
  const WRAP_SHARE = 0.46;      // a label line may use this share of the picture width
  const PAD_PX = 3;             // gap kept between a label and the picture edge
  const LINE = 1.12;            // line height, in ems
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- keep and restore the originals ---------- */
  function keep(t) {
    if (t.dataset.fitKept) return;
    t.dataset.fitKept = '1';
    t.dataset.fitFs = t.getAttribute('font-size') || '';
    t.dataset.fitX = t.getAttribute('x') || '';
    t.dataset.fitY = t.getAttribute('y') || '';
    t.dataset.fitTxt = t.textContent;
  }
  function restore(t) {
    if (!t.dataset.fitKept || !t.dataset.fitOn) return;
    delete t.dataset.fitOn;
    const fs = t.dataset.fitFs;
    if (fs) t.setAttribute('font-size', fs); else t.removeAttribute('font-size');
    if (t.dataset.fitX) t.setAttribute('x', t.dataset.fitX);
    if (t.dataset.fitY) t.setAttribute('y', t.dataset.fitY);
    if (t.firstElementChild || t.textContent !== t.dataset.fitTxt) t.textContent = t.dataset.fitTxt;
  }
  function keepLine(l) {
    if (l.dataset.fitKept) return;
    l.dataset.fitKept = '1';
    l.dataset.fitX1 = l.getAttribute('x1');
    l.dataset.fitY1 = l.getAttribute('y1');
  }
  function restoreLine(l) {
    if (!l.dataset.fitKept) return;
    l.setAttribute('x1', l.dataset.fitX1);
    l.setAttribute('y1', l.dataset.fitY1);
  }

  /* ---------- label units: a halo copy and its text move together ---------- */
  function units(svg) {
    const out = [];
    const seen = new Set();
    svg.querySelectorAll('text').forEach((t) => {
      if (seen.has(t) || t.closest('[data-fit="no"]') || t.closest('defs')) return;
      const g = t.parentNode;
      if (g && g.classList && g.classList.contains('tm-label')) {
        const texts = [...g.children].filter((c) => c.tagName === 'text');
        texts.forEach((x) => seen.add(x));
        const line = [...g.children].find((c) => c.tagName === 'line') || null;
        out.push({ texts, main: texts[texts.length - 1], line, hint: g.dataset });
      } else {
        seen.add(t);
        out.push({ texts: [t], main: t, line: null, hint: t.dataset });
      }
    });
    return out;
  }

  /* ---------- wrap one label into lines that fit ---------- */
  function splitLines(text, nLines) {
    const words = text.split(' ');
    const target = text.length / nLines;
    const lines = [];
    let cur = '';
    words.forEach((w) => {
      const next = cur ? cur + ' ' + w : w;
      if (cur && lines.length < nLines - 1 &&
          Math.abs(next.length - target) > Math.abs(cur.length - target) && cur.length >= target * 0.6) {
        lines.push(cur); cur = w;
      } else cur = next;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function setLines(t, lines, x, fs, down) {
    while (t.firstChild) t.removeChild(t.firstChild);
    /* down: the first line keeps the baseline; otherwise the last line keeps it */
    const up = down ? 0 : (lines.length - 1) * LINE * fs;
    lines.forEach((ln, i) => {
      const s = document.createElementNS(NS, 'tspan');
      s.setAttribute('x', x);
      s.setAttribute('dy', (i === 0 ? -up : LINE * fs).toFixed(1));
      s.textContent = ln;
      t.appendChild(s);
    });
  }

  function shift(t, dx, dy) {
    const x = parseFloat(t.getAttribute('x') || '0') + dx;
    const y = parseFloat(t.getAttribute('y') || '0') + dy;
    t.setAttribute('x', x.toFixed(1));
    t.setAttribute('y', y.toFixed(1));
    t.querySelectorAll('tspan[x]').forEach((s) => s.setAttribute('x', x.toFixed(1)));
  }

  /* ---------- fit one picture ---------- */
  function num(el, k) { return parseFloat(el.getAttribute(k) || '0'); }
  function styleKey(t) {
    const cs = getComputedStyle(t);
    return [t.dataset.fitFs || cs.fontSize, cs.fontWeight, cs.fill, cs.fontFamily].join('|');
  }
  /* how wide a line may be, from where the label is anchored */
  function room(u, vb, pad) {
    const x = num(u.main, 'x') + (parseFloat(u.hint.phDx) || 0);
    const a = getComputedStyle(u.main).textAnchor;
    let r = a === 'end' ? x - vb.x - pad : a === 'start' ? vb.x + vb.width - pad - x
      : 2 * Math.min(x - vb.x, vb.x + vb.width - x) - 2 * pad;
    r = Math.max(r, vb.width * 0.28);
    return Math.min(r, parseFloat(u.hint.phW) || vb.width * WRAP_SHARE);
  }
  function wrap(u, txt, maxW, down) {
    if (!txt) return 1;
    if (u.main.textContent !== txt) u.texts.forEach((t) => { t.textContent = txt; });
    if (txt.indexOf(' ') < 0) return 1;
    const len = u.main.getComputedTextLength();
    if (len <= maxW) return 1;
    const lines = splitLines(txt, Math.min(4, Math.ceil(len / maxW)));
    const x = u.main.getAttribute('x') || '0';
    u.texts.forEach((t) => setLines(t, lines, x, u.fs, down));
    return lines.length;
  }
  function moveUnit(u, dx, dy) {
    if (!dx && !dy) return;
    u.texts.forEach((t) => shift(t, dx, dy));
    u.dx += dx; u.dy += dy;
  }
  function box(list) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    list.forEach((u) => {
      let b; try { b = u.main.getBBox(); } catch (e) { return; }
      if (!b || !b.width) return;
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    });
    return x0 === Infinity ? null : { x0, y0, x1, y1 };
  }
  function clampInto(list, vb, pad) {
    const b = box(list);
    if (!b) return;
    let cx = 0, cy = 0;
    if (b.x1 - b.x0 > vb.width - 2 * pad) cx = vb.x + vb.width / 2 - (b.x0 + b.x1) / 2;
    else if (b.x0 < vb.x + pad) cx = vb.x + pad - b.x0;
    else if (b.x1 > vb.x + vb.width - pad) cx = vb.x + vb.width - pad - b.x1;
    if (b.y0 < vb.y + pad) cy = vb.y + pad - b.y0;
    else if (b.y1 > vb.y + vb.height - pad) cy = vb.y + vb.height - pad - b.y1;
    list.forEach((u) => moveUnit(u, cx, cy));
  }
  /* lines written one under another (same x, same anchor, close together) form a stack */
  function stacks(us) {
    const groups = new Map();
    us.forEach((u) => {
      const host = u.main.parentNode.classList.contains('tm-label') ? u.main.parentNode.parentNode : u.main.parentNode;
      const k = Math.round(num(u.main, 'x')) + '|' + getComputedStyle(u.main).textAnchor;
      if (!groups.has(host)) groups.set(host, new Map());
      const m = groups.get(host);
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(u);
    });
    const out = [];
    groups.forEach((m) => m.forEach((list) => {
      list.sort((p, q) => num(p.main, 'y') - num(q.main, 'y'));
      let cur = [list[0]];
      for (let i = 1; i < list.length; i++) {
        const p = cur[cur.length - 1], q = list[i];
        const gap = num(q.main, 'y') - num(p.main, 'y');
        if (gap > 0 && gap <= 1.9 * Math.max(p.orig, q.orig)) cur.push(q);
        else { out.push(cur); cur = [q]; }
      }
      out.push(cur);
    }));
    return out;
  }
  /* flows: groups marked data-ph-flow="y:name" (or "x:name") are packed one after
     another down (or across) the picture on a phone, keeping their order */
  function flows(svg, vb, pad, gap, on) {
    const sets = new Map();
    svg.querySelectorAll('[data-ph-flow]').forEach((g) => {
      if (g.dataset.fitTf == null) g.dataset.fitTf = g.getAttribute('transform') || '';
      if (g.dataset.fitTf) g.setAttribute('transform', g.dataset.fitTf); else g.removeAttribute('transform');
      const k = g.dataset.phFlow;
      if (!sets.has(k)) sets.set(k, []);
      sets.get(k).push(g);
    });
    if (!on) return;
    sets.forEach((list, k) => {
      const ax = k.charAt(0) === 'x' ? 'x' : 'y';
      const bs = list.map((g) => g.getBBox());
      let at = ax === 'x' ? bs[0].x : bs[0].y;
      const moves = [];
      bs.forEach((b) => {
        const start = ax === 'x' ? b.x : b.y;
        moves.push(at - start);
        at += (ax === 'x' ? b.width : b.height) + gap;
      });
      at -= gap;
      const end = ax === 'x' ? vb.x + vb.width - pad : vb.y + vb.height - pad;
      const first = ax === 'x' ? bs[0].x : bs[0].y;
      const lo = (ax === 'x' ? vb.x : vb.y) + pad;
      const back = Math.min(Math.max(0, at - end), Math.max(0, first - lo));
      /* across the flow, the whole set shifts together to stay inside the picture */
      let c0 = Infinity, c1 = -Infinity;
      bs.forEach((b) => {
        c0 = Math.min(c0, ax === 'x' ? b.y : b.x);
        c1 = Math.max(c1, ax === 'x' ? b.y + b.height : b.x + b.width);
      });
      const cLo = (ax === 'x' ? vb.y : vb.x) + pad, cHi = (ax === 'x' ? vb.y + vb.height : vb.x + vb.width) - pad;
      const cross = c1 > cHi ? Math.max(cHi - c1, cLo - c0) : (c0 < cLo ? cLo - c0 : 0);
      list.forEach((g, i) => {
        const d = (moves[i] - back).toFixed(1), e = cross.toFixed(1);
        const t = ax === 'x' ? 'translate(' + d + ',' + e + ')' : 'translate(' + e + ',' + d + ')';
        g.setAttribute('transform', (g.dataset.fitTf ? g.dataset.fitTf + ' ' : '') + t);
      });
    });
  }
  function fit(svg) {
    if (!svg.isConnected) return;
    const us = units(svg);
    us.forEach((u) => {
      u.texts.forEach((t) => { keep(t); restore(t); });
      if (u.line) { keepLine(u.line); restoreLine(u.line); }
    });
    const vb = svg.viewBox && svg.viewBox.baseVal;
    const w = svg.getBoundingClientRect().width;
    const on = !!(vb && vb.width && w && w < NARROW_PX);
    const scale = on ? w / vb.width : 1;
    const floor = FLOOR_PX / scale;
    const pad = PAD_PX / scale;
    if (!on) {
      flows(svg, vb, pad, 0, false);
      if (vb && vb.width && w && w < MID_PX) {
        const lift = FLOOR_PX / (w / vb.width);
        us.forEach((u) => {
          const fs = parseFloat(u.main.getAttribute('font-size') || getComputedStyle(u.main).fontSize) || 15;
          if (fs < lift) u.texts.forEach((t) => { t.dataset.fitOn = '1'; t.setAttribute('font-size', lift.toFixed(1)); });
        });
      }
      return;
    }
    flows(svg, vb, pad, 0, false);
    us.forEach((u) => {
      u.orig = parseFloat(u.main.getAttribute('font-size') || getComputedStyle(u.main).fontSize) || 15;
      u.fs = Math.max(u.orig, floor);
      u.dx = 0; u.dy = 0;
      u.texts.forEach((t) => { t.dataset.fitOn = '1'; t.setAttribute('font-size', u.fs.toFixed(1)); });
    });
    stacks(us).forEach((st) => {
      if (st.length === 1) {
        const u = st[0];
        wrap(u, u.hint.phTxt || u.main.dataset.fitTxt, room(u, vb, pad), false);
      } else {
        /* join a sentence that runs on to the next line, then lay the stack out top-down */
        const paras = [];
        st.forEach((u) => {
          const txt = u.hint.phTxt || u.main.dataset.fitTxt;
          const last = paras[paras.length - 1];
          if (last && /^[a-z(]/.test(txt) && styleKey(last.u.main) === styleKey(u.main)) {
            last.txt += ' ' + txt;
            u.texts.forEach((t) => { t.textContent = ''; });
          } else paras.push({ u, txt });
        });
        let y = num(st[0].main, 'y');
        let prev = null;
        paras.forEach((p) => {
          const n = wrap(p.u, p.txt, room(p.u, vb, pad), true);
          if (prev) y += LINE * p.u.fs + (styleKey(prev.u.main) === styleKey(p.u.main) ? 0 : 0.15 * p.u.fs);
          moveUnit(p.u, 0, y - num(p.u.main, 'y'));
          y += (n - 1) * LINE * p.u.fs;
          prev = p;
        });
      }
      st.forEach((u) => {
        const hx = parseFloat(u.hint.phDx) || 0, hy = parseFloat(u.hint.phDy) || 0;
        moveUnit(u, hx, hy);
      });
      /* key entries keep their swatch: flows() moves those groups whole */
      if (!st[0].main.closest('[data-ph-flow]')) clampInto(st, vb, pad);
      st.forEach((u) => {
        if (u.line && (u.dx || u.dy)) {
          u.line.setAttribute('x1', (parseFloat(u.line.dataset.fitX1) + u.dx).toFixed(1));
          u.line.setAttribute('y1', (parseFloat(u.line.dataset.fitY1) + u.dy).toFixed(1));
        }
      });
    });
    flows(svg, vb, pad, 0.45 * floor, true);
  }

  /* ---------- run on every picture, now and later ---------- */
  const queued = new Set();
  let raf = 0;
  function queue(svg) {
    queued.add(svg);
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      const list = [...queued]; queued.clear();
      list.forEach((s) => { try { fit(s); } catch (e) { /* a picture never breaks the page */ } });
    });
  }
  const ro = window.ResizeObserver ? new ResizeObserver((es) => es.forEach((e) => queue(e.target))) : null;
  const watched = new WeakSet();
  function watch(svg) {
    if (watched.has(svg)) return;
    watched.add(svg);
    if (ro) ro.observe(svg);
    queue(svg);
  }
  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches('svg.tm-scene')) watch(root);
    root.querySelectorAll && root.querySelectorAll('svg.tm-scene').forEach(watch);
  }
  const mo = new MutationObserver((recs) => {
    recs.forEach((r) => {
      const tg = r.target;
      if (tg.nodeType === 1 && (tg.tagName === 'text' || tg.tagName === 'tspan')) return; // our own wraps
      r.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        scan(n);
        const host = tg.closest && tg.closest('svg.tm-scene');
        if (host && (n.tagName === 'text' || (n.querySelector && n.querySelector('text')))) queue(host);
      });
    });
  });
  function start() {
    scan(document.body);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('orientationchange', () => document.querySelectorAll('svg.tm-scene').forEach(queue));
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);

  window.TM_FIT = {
    /* change a label's words after it is drawn (keeps the phone fit right) */
    retext(t, str) {
      restore(t);
      t.textContent = str;
      if (t.dataset.fitKept) t.dataset.fitTxt = str;
      const host = t.closest('svg.tm-scene');
      if (host) queue(host);
    },
    refit(svg) { if (svg) queue(svg); else document.querySelectorAll('svg.tm-scene').forEach(queue); },
    FLOOR_PX
  };
})();
