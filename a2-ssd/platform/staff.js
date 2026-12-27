/* platform/staff.js — the staff page (SPEC §10): the bare /exec link with no class. Passcode once per account (the owner is admitted by email, D56).
 * Tabs: Classes · Papers · Live · Coursework · Export. Every string from strings.json (D5). window.Staff.boot(app, bootReply). */
(function () {
  'use strict';
  const C = window.A2CONTENT;
  const T = (k, v) => window.App.T(k, v), h = (s) => window.App.h(s);
  const PAPERS = {}; C.papers.forEach((p) => { PAPERS[p.id] = p; });
  const label = (q) => q.label || q.id.split('-').pop();
  const EPOCH = 1767225600000;
  const pad = (n) => (n < 10 ? '0' : '') + n;
  const dateOf = (m) => { const d = new Date(EPOCH + m * 60000); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); };
  const at = (m) => new Date(EPOCH + m * 60000), hm = (m) => { const d = at(m); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const dayKey = (d) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
  function dayName(m, now) {
    const d = at(m), t = at(now), y = at(now - 1440);
    if (dayKey(d) === dayKey(t)) return T('staff.today');
    if (dayKey(d) === dayKey(y)) return T('staff.yesterday');
    return T('staff.day', { day: T('staff.days').split(',')[d.getDay()], date: d.getDate(), month: T('staff.months').split(',')[d.getMonth()] });
  }
  const mins = (n) => (n < 60 ? T('staff.act.min', { n }) : T('staff.act.hm', { h: Math.floor(n / 60), m: n % 60 }));
  const marked = (n) => T(n === 1 ? 'staff.act.marked1' : 'staff.act.marked', { n });
  let app, ME = '', OWNER = false, TAB = 'live', CLS = '', CLASSES = [], timer = null;
  let VIEW = 0;   // bumped whenever the staff view changes (tab, class, Live topic): a reply that lands after its view has gone is dropped, never painted into the new tab (v28)
  const sel = (k) => { try { return localStorage.getItem('a2staff:' + k) || ''; } catch (e) { return ''; } };
  const keep = (k, v) => { try { localStorage.setItem('a2staff:' + k, v); } catch (e) {} };

  function call(req) {
    const v = VIEW, gone = () => new Promise(() => {});
    return window.OLS_TRANSPORT.call('apiStaff', req).then((r) => {
      if (v !== VIEW) return gone();
      if (!r || r.ok === false) { const e = new Error((r && r.error) || 'error'); e.code = (r && r.error) || 'error'; throw e; }
      const box = app && app.querySelector('[data-msg]'); if (box) box.hidden = true;   // a call that lands clears any earlier "could not reach" line, so a refresh that works never sits under a stale error (v20)
      return r;
    }, (e) => { if (v !== VIEW) return gone(); throw e; });
  }
  function frame(inner) {
    app.innerHTML = '<header class="bar"><span class="title">' + h(T('staff.title')) + '</span><span class="who">' + h(ME) + '</span></header><div id="sys"></div><main class="staff">' + inner + '</main>';
  }
  function failText(e) {
    return e.code === 'owner-only' ? T('staff.ownerOnly') : e.code === 'not-staff' ? T('staff.bad') : T('staff.offline');   // staff wording, never the pupil "work is kept" line (L1)
  }
  function fail(e) {
    const box = app.querySelector('[data-msg]');
    if (box) { box.textContent = failText(e); box.hidden = false; }
  }
  // on Live the topic buttons stay up while a topic loads or fails, so the teacher can change topic at once (v29: found live, the bar vanished for the whole call)
  const liveBar = () => (TAB === 'live' ? topicSwitch() : '');
  const wireBar = () => { if (TAB === 'live') wireTopic(); };
  function loading() { const p = pane(); if (p) { p.innerHTML = liveBar() + '<p class="note">Loading<span class="dots"></span></p>'; wireBar(); } }   // a pane is never blank while its first call is out (v21)
  function retryCard(load) {   // a lost first load paints Try again in the pane, never a blank pane under a red line; a lost refresh keeps the grid and shows the line (v21)
    return (e) => {
      const p = pane();
      if (p && !p.querySelector('[data-refresh]')) {
        p.innerHTML = liveBar() + '<div class="card"><p>' + h(failText(e)) + '</p><button class="btn" data-retry>' + h(T('sys.retry')) + '</button></div>'; wireBar();
        p.querySelector('[data-retry]').addEventListener('click', () => { loading(); load(); });
      } else fail(e);
    };
  }
  function boxRetry(box, again) {   // a lost load inside a box or drawer shows why and Try again there, never an empty box (v22)
    return (e) => {
      box.innerHTML = '<p>' + h(failText(e)) + '</p><button class="btn sec" data-retry>' + h(T('sys.retry')) + '</button>';
      box.querySelector('[data-retry]').addEventListener('click', again);
    };
  }

  // ---------- passcode ----------
  function gate() {
    frame('<div class="passbox"><label for="pass"><b>' + h(T('staff.passcode')) + '</b></label><input id="pass" type="password" autocomplete="off"><button class="btn">' + h(T('staff.enter')) + '</button>' +
      '<p class="err" data-msg hidden></p><p class="note">' + h(T('staff.pupilsUse')) + '</p></div>');
    const inp = app.querySelector('#pass'), btn = app.querySelector('.passbox .btn');
    const go = () => {
      if (!inp.value) return;
      btn.disabled = true;
      call({ op: 'check', pass: inp.value }).then((r) => { OWNER = !!r.owner; open(); }, (e) => {
        btn.disabled = false; inp.value = ''; inp.focus();
        const m = app.querySelector('[data-msg]'); m.textContent = e.code === 'bad-pass' ? T('staff.bad') : T('sys.offline'); m.hidden = false;
      });
    };
    btn.addEventListener('click', go);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    inp.focus();
  }

  // ---------- shell ----------
  function open() {
    if (OWNER) call({ op: 'health' }).catch(() => {}); // the owner's visit keeps the store under its limit (D76)
    TAB = sel('tab') || 'live';
    loadClasses().then(paint, () => {   // a lost or hung call (the transport gives up after 30 s) shows Try again, never an empty class list (v19)
      frame('<div class="card"><p>' + h(T('sys.offline')) + '</p><button class="btn" data-retry>' + h(T('sys.retry')) + '</button></div>');
      app.querySelector('[data-retry]').addEventListener('click', open);
    });
  }
  function loadClasses() {
    return call({ op: 'classes' }).then((r) => {
      CLASSES = r.classes; OWNER = !!r.owner;
      if (!CLASSES.some((c) => c.name === CLS)) CLS = CLASSES.some((c) => c.name === sel('cls')) ? sel('cls') : (CLASSES[0] || {}).name || '';
    });
  }
  function paint() {
    clearInterval(timer); timer = null; VIEW++;
    const tabs = [['classes', 'staff.tabClasses'], ['papers', 'staff.tabPapers'], ['live', 'staff.tabLive'], ['coursework', 'staff.tabCoursework'], ['export', 'staff.tabExport']];
    if (!CLASSES.length) TAB = 'classes';
    const pick = TAB !== 'classes' && CLASSES.length ? '<span class="cls"><label for="cls">' + h(T('staff.class')) + '</label><select id="cls">' +
      CLASSES.map((c) => '<option' + (c.name === CLS ? ' selected' : '') + '>' + h(c.name) + '</option>').join('') + '</select></span>' : '';
    frame('<div class="stabs">' + tabs.map(([k, s]) => '<button data-tab="' + k + '"' + (k === TAB ? ' class="on"' : '') + '>' + h(T(s)) + '</button>').join('') + pick + '</div><div id="pane"></div><p class="err" data-msg hidden></p>');
    app.querySelectorAll('.stabs [data-tab]').forEach((b) => b.addEventListener('click', () => { TAB = b.dataset.tab; keep('tab', TAB); paint(); }));
    const s = app.querySelector('#cls');
    if (s) s.addEventListener('change', () => { CLS = s.value; keep('cls', CLS); paint(); });
    ({ classes: vClasses, papers: vPapers, live: vLive, coursework: vCoursework, export: vExport })[TAB]();
  }
  const pane = () => app.querySelector('#pane');
  function twoPress(btn, confirmText, act) { // a destructive button asks once, in its own words, then acts on the second press
    let armed = false, t = null;
    const orig = btn.textContent;
    btn.addEventListener('click', () => {
      if (!armed) { armed = true; btn.textContent = confirmText; btn.classList.add('arm'); t = setTimeout(() => { armed = false; btn.textContent = orig; btn.classList.remove('arm'); }, 5000); return; }
      clearTimeout(t); btn.disabled = true; act(() => { btn.disabled = false; armed = false; btn.textContent = orig; btn.classList.remove('arm'); });
    });
  }
  function classLink(name) { return String((window.OLS_BOOT && window.OLS_BOOT.baseUrl) || location.href.split('?')[0]) + '?class=' + encodeURIComponent(name); }

  // ---------- Classes ----------
  function vClasses() {
    const list = CLASSES.length ? '<ul class="clist">' + CLASSES.map((c) => '<li data-c="' + h(c.name) + '"><b>' + h(T(c.n === 1 ? 'staff.classLine1' : 'staff.classLine', { name: c.name, n: c.n, date: c.c ? dateOf(c.c) : '' })) + '</b>' +
      '<button class="btn sec" data-copy>' + h(T('staff.copy')) + '</button>' + (c.mine || OWNER ? '<button class="btn ghost" data-del>' + h(T('staff.delete')) + '</button>' : '') + '</li>').join('') + '</ul>'
      : '<p class="note">' + h(T('staff.noClasses')) + '</p>';
    pane().innerHTML = list + '<div class="card"><h3>' + h(T('staff.add')) + '</h3><div class="row"><label for="newc">' + h(T('staff.className')) + '</label><input id="newc" class="txt" maxlength="40" style="max-width:260px" autocomplete="off">' +
      '<button class="btn" data-create disabled>' + h(T('staff.create')) + '</button></div><p class="note" data-rule>' + h(T('staff.rule')) + '</p><p class="note" data-copied hidden>' + h(T('staff.copied')) + '</p></div>';
    pane().querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => {
      const link = classLink(b.closest('li').dataset.c), done = () => { const m = pane().querySelector('[data-copied]'); m.hidden = false; setTimeout(() => { m.hidden = true; }, 3000); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, () => prompt(T('staff.copy'), link));
      else prompt(T('staff.copy'), link);
    }));
    pane().querySelectorAll('[data-del]').forEach((b) => {
      const name = b.closest('li').dataset.c;
      twoPress(b, T('staff.deleteConfirm', { name }), (reset) => call({ op: 'delete', name }).then(() => loadClasses()).then(paint, (e) => { reset(); fail(e); }));
    });
    const inp = pane().querySelector('#newc'), btn = pane().querySelector('[data-create]'), rule = pane().querySelector('[data-rule]');
    inp.addEventListener('input', () => {
      const ok = /^[A-Za-z0-9-]{1,40}$/.test(inp.value.trim());
      btn.disabled = !ok; rule.className = ok || !inp.value ? 'note' : 'err'; rule.textContent = T('staff.rule');
    });
    const create = () => {
      const name = inp.value.trim(); if (btn.disabled) return;
      btn.disabled = true;
      call({ op: 'create', name }).then((r) => { CLS = r.name; keep('cls', CLS); return loadClasses(); }).then(paint, (e) => {
        btn.disabled = false;
        if (e.code === 'taken') { rule.className = 'err'; rule.textContent = T('staff.taken'); }
        else if (e.code === 'bad-name') { rule.className = 'err'; rule.textContent = T('staff.rule'); }
        else fail(e);
      });
    };
    btn.addEventListener('click', create);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') create(); });
  }

  // ---------- Papers ----------
  function vPapers() {
    loading();
    const N = window.NORM;
    Promise.all([call({ op: 'papers', name: CLS }), call({ op: 'papers', name: CLS, topic: 'norm' })]).then(([r, rn]) => {
      pane().innerHTML = '<p class="note">' + h(T('staff.papersNote')) + '</p><div data-list="sql"></div><h3 class="nhead">' + h(T('staff.n.papersHead')) + '</h3><div data-list="norm"></div>';
      const list = (box, topic, x, titleOf, defaults) => {
        let order = x.order.slice(), openL = x.open.slice();
        const can = x.canManage;
        const draw = () => {
          box.innerHTML = '<ul class="plist">' + order.map((id, i) => {
            const on = openL.includes(id);
            return '<li data-p="' + id + '"><b>' + h(titleOf(id)) + '</b><span class="st ' + (on ? 'on' : 'off') + '">' + h(T(on ? 'staff.isOpen' : 'staff.isLocked')) + '</span>' +
              (can ? '<button class="btn sec" data-toggle>' + h(T(on ? 'staff.lock' : 'staff.open')) + '</button><span class="row" style="gap:4px"><button class="btn ghost" data-up aria-label="' + h(T('staff.up')) + '" title="' + h(T('staff.up')) + '"' + (i ? '' : ' disabled') + '>▲</button>' +
                '<button class="btn ghost" data-down aria-label="' + h(T('staff.down')) + '" title="' + h(T('staff.down')) + '"' + (i < order.length - 1 ? '' : ' disabled') + '>▼</button></span>' : '<span></span><span></span>') + '</li>';
          }).join('') + '</ul>' + (can ? '<div class="row"><button class="btn sec" data-all>' + h(T('staff.openAll')) + '</button><button class="btn ghost" data-reset>' + h(T('staff.resetOrder')) + '</button></div>' : '<p class="note">' + h(T('staff.ownerOnly')) + '</p>');
          if (!can) return;
          const save = () => call(Object.assign({ op: 'papers', name: CLS, set: true, order, open: openL }, topic === 'norm' ? { topic } : {})).then((y) => { order = y.order; openL = y.open; draw(); }, (e) => { fail(e); draw(); });
          box.querySelectorAll('.plist li').forEach((li) => {
            const id = li.dataset.p, i = order.indexOf(id);
            li.querySelector('[data-toggle]').addEventListener('click', () => { openL = openL.includes(id) ? openL.filter((z) => z !== id) : openL.concat(id); save(); });
            li.querySelector('[data-up]').addEventListener('click', () => { if (i > 0) { order.splice(i, 1); order.splice(i - 1, 0, id); save(); } });
            li.querySelector('[data-down]').addEventListener('click', () => { if (i < order.length - 1) { order.splice(i, 1); order.splice(i + 1, 0, id); save(); } });
          });
          box.querySelector('[data-all]').addEventListener('click', () => { openL = order.slice(); save(); });
          box.querySelector('[data-reset]').addEventListener('click', () => { order = defaults(); save(); });
        };
        draw();
      };
      list(pane().querySelector('[data-list="sql"]'), 'sql', r, (id) => T('map.paper', { year: PAPERS[id].year, title: PAPERS[id].title }), () => C.papers.map((p) => p.id));
      list(pane().querySelector('[data-list="norm"]'), 'norm', rn, (id) => N.title(N.paperOf(id)), () => window.A2CONTENT.norm.order.slice());
    }, retryCard(() => vPapers()));
  }

  // ---------- Live ----------
  let LIVE = null;
  function paperCell(pu, pid) {
    const p = PAPERS[pid]; let first = 0, best = 0, n = 0, cold = true, seen = false, flag = false;
    p.parts.forEach((q) => { const r = pu.P[q.id]; if (!r) { cold = false; return; } if (r.fl) flag = true; if (r.f == null) { cold = false; return; } n++; first += r.f; best += r.b != null ? r.b : r.f; if (r.d !== 1) cold = false; if (r.sb) seen = true; });
    const ev = pu.E[pid], amber = ev && (ev.f === 2 || Object.keys(ev.l || {}).some((k) => ev.l[k] === 2));
    if (!n && !flag) return '<td class="c empty">—</td>';
    return '<td class="c" data-cell="' + h(pu.email) + '|' + pid + '" tabindex="0">' + (n ? first + (best > first ? '<small>' + best + '</small>' : '') : '·') +
      (n && n < p.parts.length ? '<small>' + h(T('staff.cellParts', { n, of: p.parts.length })) + '</small>' : '') +
      (cold && n === p.parts.length ? '<span class="tg">' + h(T('staff.tagUnaided')) + '</span>' : '') + (seen ? '<span class="tg">' + h(T('staff.tagSeen')) + '</span>' : '') +
      (flag ? '<span class="tg red">' + h(T('staff.tagFlag')) + '</span>' : '') + (amber ? '<span class="amber" aria-label="' + h(T('staff.eval')) + '"></span>' : '') + '</td>';
  }
  function ago(now, m) { const d = now - m; return !m ? '—' : d < 1 ? T('staff.justNow') : d < 60 ? T('staff.minAgo', { n: d }) : dayName(m, now) + ' ' + hm(m); }
  // the Last seen cell's second line (D100): the last session's working time and answers marked
  const lastLine = (s) => (s ? [s[2] ? mins(s[2]) : '', s[3] ? marked(s[3]) : ''].filter(Boolean).join(' · ') : '');
  function vLive() {
    if (TOPIC === 'norm') return vNLive();
    if (TOPIC === 'init') return vILive();
    const load = () => call({ op: 'live', name: CLS }).then((r) => {
      LIVE = r;
      const d = new Date(), stamp = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      const order = r.order;
      pane().innerHTML = topicSwitch() + '<div class="row" style="margin-bottom:10px"><button class="btn sec" data-refresh>' + h(T('staff.refresh')) + '</button><span class="note">' + h(T('staff.updated', { time: stamp })) + '</span></div>' +
        (r.pupils.length ? '<div class="scroll"><table class="grid"><tr><th>' + h(T('staff.pupil')) + '</th><th>' + h(T('staff.lastSeen')) + '</th>' + order.map((id) => '<th>' + h(PAPERS[id].year) + '</th>').join('') + '</tr>' +
          r.pupils.map((pu) => '<tr' + (pu.me ? ' class="me"' : '') + '><td><button class="who" data-act="' + h(pu.email) + '" title="' + h(T('staff.act.open')) + '">' + h(pu.n || pu.email) + '</button>' + (pu.n && r.pupils.filter((x) => x.n === pu.n).length > 1 ? ' <small class="note">' + h(pu.email.split('@')[0]) + '</small>' : '') + (pu.me ? ' ' + h(T('staff.you')) : '') + '</td><td class="seen">' + h(ago(r.now, pu.seen)) + (lastLine(pu.last) ? '<small>' + h(lastLine(pu.last)) + '</small>' : '') + '</td>' + order.map((id) => paperCell(pu, id)).join('') + '</tr>').join('') + '</table></div>'
          : '<p class="note">' + h(T('staff.nothing')) + '</p>') +
        '<p class="note" style="margin-top:10px">' + h(T('staff.legend')) + '</p>' + (r.pupils.some((pu) => pu.me) ? '<button class="btn ghost" data-clear>' + h(T('staff.clearMine')) + '</button>' : '');
      pane().querySelector('[data-refresh]').addEventListener('click', load);
      wireTopic();
      pane().querySelectorAll('[data-cell]').forEach((td) => {
        const openIt = () => { const [em, pid] = td.dataset.cell.split('|'); drawer(em, pid); };
        td.addEventListener('click', openIt);
        td.addEventListener('keydown', (e) => { if (e.key === 'Enter') openIt(); });
      });
      pane().querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => activity(b.dataset.act)));
      const clr = pane().querySelector('[data-clear]');
      if (clr) twoPress(clr, T('staff.clearConfirm', { name: CLS }), (reset) => call({ op: 'clearMine', name: CLS }).then(load, (e) => { reset(); fail(e); }));
    }, retryCard(() => load()));
    loading();
    load();
    timer = setInterval(() => { if (!document.hidden && TAB === 'live' && !app.querySelector('.drawer')) load(); }, 60000);
  }
  const EVV = ['ev.can', 'ev.getting', 'ev.not'], FEEL = ['ev.easy', 'ev.right', 'ev.tricky'];

  // ---------- Live · Normalisation (spec §9) ----------
  let TOPIC = ['norm', 'init'].includes(sel('topic')) ? sel('topic') : 'sql', NSEL = sel('npaper'), ISUB = sel('isub') === 'icase' ? 'icase' : 'igrid';
  const topicSwitch = () => '<div class="ttabs" role="group">' + [['sql', 'staff.n.sql'], ['norm', 'staff.n.norm'], ['init', 'Reasons for systems development']].map(([k, s]) => '<button data-topic="' + k + '"' + (k === TOPIC ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + h(k === 'init' ? s : T(s)) + '</button>').join('') + '</div>';
  const wireTopic = () => pane().querySelectorAll('[data-topic]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.topic === TOPIC) return; TOPIC = b.dataset.topic; keep('topic', TOPIC); clearInterval(timer); timer = null; const d = app.querySelector('.drawer'); if (d) d.remove(); VIEW++; vLive(); }));
  const nParts = (pid) => window.NORM.partsOf(window.NORM.paperOf(pid));
  function nPaperSum(pu, pid) {
    let first = 0, best = 0, n = 0, cold = true, seen = false, flag = false; const parts = nParts(pid), P = pu.N.P;
    parts.forEach((q) => { const r = P[q.id]; if (!r) { cold = false; return; } if (r.fl) flag = true; if (r.f == null) { cold = false; return; } n++; first += r.f; best += r.b != null ? r.b : r.f; if (r.d !== 1) cold = false; if (r.s) seen = true; });
    return { first, best, n, of: parts.length, cold: cold && n === parts.length, seen, flag };
  }
  const nAmber = (ev) => !!ev && (ev.f === 2 || Object.keys(ev.l || {}).some((k) => ev.l[k] === 2));
  function nCell(pu, pid) {
    const p = window.NORM.paperOf(pid), s = nPaperSum(pu, pid), ev = pu.N.E[pid];
    if (!s.n && !s.flag) return '<td class="c empty">—</td>';
    return '<td class="c" data-ncell="' + h(pu.email) + '|' + pid + '" tabindex="0">' + (s.n ? s.first + '/' + p.marks + (s.best > s.first ? '<small>' + s.best + '</small>' : '') : '·') +
      (s.n && s.n < s.of ? '<small>' + h(T('staff.cellParts', { n: s.n, of: s.of })) + '</small>' : '') +
      (s.cold ? '<span class="tg">' + h(T('staff.tagUnaided')) + '</span>' : '') + (s.seen ? '<span class="tg">' + h(T('staff.tagSeen')) + '</span>' : '') +
      (s.flag ? '<span class="tg red">' + h(T('staff.tagFlag')) + '</span>' : '') + (nAmber(ev) ? '<span class="amber" aria-label="' + h(T('staff.eval')) + '"></span>' : '') + '</td>';
  }
  function nRowEnd(pu, order, open) {
    let first = 0, of = 0, sent = 0, amber = false;
    order.forEach((pid) => { const s = nPaperSum(pu, pid); if (s.n || open.includes(pid)) { first += s.first; of += window.NORM.paperOf(pid).marks; } const ev = pu.N.E[pid]; if (ev) { sent++; if (nAmber(ev)) amber = true; } });
    return '<td class="c tot"><b>' + first + '/' + of + '</b>' + (sent ? ' <span class="' + (amber ? 'amber' : 'evdot') + '" title="' + h(T('staff.n.evSent', { n: sent })) + '" aria-label="' + h(T('staff.n.evSent', { n: sent })) + '"></span>' : '') + '</td>';
  }
  function nStrip(order, open) {
    const box = pane().querySelector('[data-nstrip]'); if (!box) return;
    if (!NSEL || !order.includes(NSEL)) NSEL = open.find((id) => order.includes(id)) || order[0];
    const p = window.NORM.paperOf(NSEL), pupils = LIVE.pupils;
    box.innerHTML = '<p class="note">' + 'Loading' + '<span class="dots"></span></p>';
    call({ op: 'nprog', name: CLS, paper: NSEL }).then((r) => {
      const byId = {}; r.parts.forEach((x) => { byId[x.id] = x; });
      box.innerHTML = '<h3>' + h(window.NORM.title(p)) + '</h3>' + nParts(NSEL).map((q) => {
        const x = byId[q.id] || { started: 0, full: 0, miss: null }, not = r.pupils - x.started;
        return '<div class="prog"><p><b>' + h(window.NORM.partName(q)) + '</b> · ' + h(T('staff.n.full', { n: x.full, of: r.pupils })) +
          (x.miss ? ' · ' + h(T('staff.n.missed', { label: x.miss.label, n: x.miss.n })) : '') + (not > 0 ? ' <span class="nchip">' + h(T('staff.n.notStarted', { n: not })) + '</span>' : '') + '</p>' +
          '<div class="strip">' + pupils.map((pu) => { const rr = pu.N.P[q.id], f = rr && rr.f != null ? rr.f : null; return '<i class="' + (f == null ? '' : f >= q.marks ? 'd' : 'p') + '" title="' + h((pu.n || pu.email) + ' · ' + (f == null ? T('staff.noAnswer') : f + ' / ' + q.marks)) + '"></i>'; }).join('') + '</div></div>';
      }).join('');
    }, boxRetry(box, () => nStrip(order, open)));
  }
  function vNLive() {
    const load = () => call({ op: 'live', name: CLS }).then((r) => {
      LIVE = r;
      const d = new Date(), stamp = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      const order = r.norder, open = r.nopen, N = window.NORM;
      if (!NSEL || !order.includes(NSEL)) NSEL = order.slice().reverse().find((id) => r.pupils.some((pu) => nPaperSum(pu, id).n)) || open.find((id) => order.includes(id)) || order[0];
      pane().innerHTML = topicSwitch() + '<div class="row" style="margin-bottom:10px"><button class="btn sec" data-refresh>' + h(T('staff.refresh')) + '</button><span class="note">' + h(T('staff.updated', { time: stamp })) + '</span></div>' +
        (r.pupils.length ? '<div class="nstrip" data-nstrip></div><p class="note">' + h(T('staff.n.pickPaper')) + '</p><div class="scroll"><table class="grid"><tr><th>' + h(T('staff.pupil')) + '</th><th>' + h(T('staff.lastSeen')) + '</th>' +
          order.map((id) => { const p = N.paperOf(id); return '<th class="c' + (id === NSEL ? ' on' : '') + '" data-sp="' + id + '" tabindex="0" title="' + h(N.title(p)) + '">' + h(String(p.year)) + (open.includes(id) ? '' : '<small>' + h(T('staff.isLocked')) + '</small>') + '</th>'; }).join('') + '<th>' + h(T('staff.n.total')) + '</th></tr>' +
          r.pupils.map((pu) => '<tr' + (pu.me ? ' class="me"' : '') + '><td><button class="who" data-act="' + h(pu.email) + '" title="' + h(T('staff.act.open')) + '">' + h(pu.n || pu.email) + '</button>' + (pu.n && r.pupils.filter((x) => x.n === pu.n).length > 1 ? ' <small class="note">' + h(pu.email.split('@')[0]) + '</small>' : '') + (pu.me ? ' ' + h(T('staff.you')) : '') + '</td><td class="seen">' + h(ago(r.now, pu.seen)) + (lastLine(pu.last) ? '<small>' + h(lastLine(pu.last)) + '</small>' : '') + '</td>' +
            order.map((id) => nCell(pu, id)).join('') + nRowEnd(pu, order, open) + '</tr>').join('') + '</table></div>'
          : '<p class="note">' + h(T('staff.nothing')) + '</p>') +
        '<p class="note" style="margin-top:10px">' + h(T('staff.n.legend')) + '</p>';
      pane().querySelector('[data-refresh]').addEventListener('click', load);
      wireTopic();
      pane().querySelectorAll('[data-sp]').forEach((th) => { const pick = () => { NSEL = th.dataset.sp; keep('npaper', NSEL); pane().querySelectorAll('[data-sp]').forEach((x) => x.classList.toggle('on', x === th)); nStrip(order, open); }; th.addEventListener('click', pick); th.addEventListener('keydown', (e) => { if (e.key === 'Enter') pick(); }); });
      pane().querySelectorAll('[data-ncell]').forEach((td) => {
        const openIt = () => { const [em, pid] = td.dataset.ncell.split('|'); nDrawer(em, pid); };
        td.addEventListener('click', openIt);
        td.addEventListener('keydown', (e) => { if (e.key === 'Enter') openIt(); });
      });
      pane().querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => activity(b.dataset.act)));
      if (r.pupils.length) nStrip(order, open);
    }, retryCard(() => load()));
    loading();
    load();
    timer = setInterval(() => { if (!document.hidden && TAB === 'live' && TOPIC === 'norm' && !app.querySelector('.drawer')) load(); }, 60000);
  }
  // ---------- Live · Reasons for systems development (INITIATION_SPEC: staff grid, drawer, case study) ----------
  // Plain words here, not T() keys: this topic's staff strings are not in the string table (nothing a pupil sees).
  const IC = () => (window.A2CONTENT && window.A2CONTENT.init) || { parts: [], bullets: [] };
  const I_LABEL = 'Reasons for systems development';
  const I_EVAL = { can: 'I can do this', getting: 'Getting there', not: 'Not yet' };
  const I_BEAT = { door: 'choosing how to start', ask: 'reading the question', lesson: 'reading the lesson', turn: 'writing the answer', march: 'tying it to the case study', another: 'on another question' };
  const iSub = () => '<div class="ttabs" role="group" aria-label="Reasons view">' + [['igrid', 'Marks'], ['icase', 'Case study (March)']].map(([k, s]) => '<button data-ttab="' + k + '"' + (k === ISUB ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + h(s) + '</button>').join('') + '</div>';
  const iHead = (q) => h(q.src.replace(/^(Summer|Winter) /, '').replace(', Q', ' Q'));
  const iCell = (pu, q) => {
    const r = ((pu.I && pu.I.P) || {})[q.id];
    const cell = (cls, txt) => '<td class="c' + cls + '" data-icell="' + h(pu.email) + '|' + q.id + '" tabindex="0" title="' + h(q.ask) + '">' + txt + '</td>';
    if (!r) return cell('', '');
    if (r.f == null) return cell(r.fl ? ' hot' : '', (r.k ? '…' : '') + (r.fl ? '<span class="tg red">!</span>' : ''));
    let s = String(r.f) + (r.b > r.f ? '·' + r.b : '');
    if (r.tb != null) s += ' / ' + r.tb;
    return cell(r.fl ? ' hot' : '', h(s) + (r.fl ? '<span class="tg red">!</span>' : ''));
  };
  const iCaseHtml = (cs) => '<div class="part icase"><b>' + h(T('staff.i.caseHead')) + '</b>' +
    '<p class="note">' + h(T('staff.i.caseNote', { empty: IC().topic.marchEmpty })) + '</p>' +
    '<p><label for="csorg">Organisation</label><br><input id="csorg" data-cs-org maxlength="60" value="' + h(cs ? cs.org : '') + '" placeholder="The organisation the case study is about" style="width:100%"></p>' +
    '<p><label for="cstext">' + h(T('staff.i.caseText')) + '</label><br><textarea id="cstext" data-cs-text rows="12" style="width:100%" placeholder="Paste the whole case study here">' + h(cs ? cs.text : '') + '</textarea></p>' +
    '<p><label for="csterms">' + h(T('staff.i.caseTerms')) + '</label><br><input id="csterms" data-cs-terms style="width:100%" value="' + h(cs ? (cs.terms || []).join(', ') : '') + '" placeholder="The people, places, systems and problems named in the text"></p>' +
    '<div class="row"><button class="btn" data-cs-save>' + h(cs ? 'Save the changes' : 'Save the case study') + '</button>' + (cs ? '<button class="btn ghost" data-cs-clear>' + h(T('staff.i.caseDown')) + '</button>' : '') +
    '<span class="note" data-cs-msg>' + h(cs ? 'Saved' + (cs.by ? ' by ' + cs.by : '') + '. Pupils see it now.' : 'Not set yet. Pupils see the line above.') + '</span></div></div>';
  function vILive() {
    let stamp = '';
    // switching Marks / Case study repaints from the data already here, then refreshes (a lost refresh keeps the view and shows the line)
    const paint = (r) => {
      const bullets = IC().bullets, yr = (q) => +((String(q.src).match(/\d{4}/) || [0])[0]);
      const parts = bullets.flatMap((b) => IC().parts.filter((q) => q.b === b.id).sort((a, c) => yr(a) - yr(c)));
      // Q43: how the class did on each question (the teacher's own row left out)
      const kids = r.pupils.filter((pu) => !pu.me), recOf = (pu, q) => ((pu.I && pu.I.P) || {})[q.id] || {};
      const tried = (q) => kids.filter((pu) => recOf(pu, q).f != null).length, full = (q) => kids.filter((pu) => recOf(pu, q).f === q.pm).length;
      const missed = parts.filter((q) => tried(q) >= 2).map((q) => ({ q, r: full(q) / tried(q) })).sort((a, c) => a.r - c.r)[0];
      const groupRow = '<tr class="grp"><th colspan="3"></th>' + bullets.map((b, i) => { const n = parts.filter((q) => q.b === b.id).length; return n ? '<th colspan="' + n + '">Page ' + (i + 1) + ' · ' + h(b.short) + '</th>' : ''; }).join('') + '</tr>';
      const sumRows = '<tr class="sum"><td>' + h(T('staff.i.sumTried')) + '</td><td></td><td></td>' + parts.map((q) => '<td class="c">' + tried(q) + '</td>').join('') + '</tr>'
        + '<tr class="sum"><td>' + h(T('staff.i.sumFull')) + '</td><td></td><td></td>' + parts.map((q) => '<td class="c">' + full(q) + '</td>').join('') + '</tr>';
      const grid = r.pupils.length ? '<div class="scroll"><table class="grid igrid">' + groupRow + '<tr><th>' + h(T('staff.pupil')) + '</th><th>' + h(T('staff.lastSeen')) + '</th><th title="Pages ticked in Know it">Pages</th>' +
          parts.map((q) => '<th class="c" title="' + h(q.ask) + '">' + iHead(q) + '</th>').join('') + '</tr>' +
          r.pupils.map((pu) => '<tr' + (pu.me ? ' class="me"' : '') + '><td><button class="who" data-act="' + h(pu.email) + '" title="' + h(T('staff.act.open')) + '">' + h((pu.n || pu.email) + (pu.me ? ' (you)' : '')) + '</button>' + (pu.n && r.pupils.filter((x) => x.n === pu.n).length > 1 ? ' <small class="note">' + h(pu.email) + '</small>' : '') + '</td><td>' + h(ago(r.now, pu.seen)) + '</td>' +
            '<td class="c">' + Object.keys((pu.I && pu.I.G) || {}).length + ' of ' + bullets.length + '</td>' + parts.map((q) => iCell(pu, q)).join('') + '</tr>').join('') + sumRows + '</table></div>' +
          (missed ? '<p class="note">' + h(T('staff.i.missed', { src: missed.q.src, full: full(missed.q), tried: tried(missed.q) })) + '</p>' : '') +
          '<p class="note" style="margin-top:10px">' + h(T('staff.i.key')) + '</p>'
        : '<p class="note">' + h(T('staff.nothing')) + '</p>';
      pane().innerHTML = topicSwitch() + iSub() + '<div class="row" style="margin-bottom:10px"><button class="btn sec" data-refresh>' + h(T('staff.refresh')) + '</button><span class="note">' + h(ISUB === 'icase' ? 'Loaded ' + stamp : T('staff.updated', { time: stamp })) + '</span></div>' +
        (ISUB === 'icase' ? iCaseHtml(r.icase) : grid);
      pane().querySelector('[data-refresh]').addEventListener('click', load);
      wireTopic();
      pane().querySelectorAll('[data-ttab]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.ttab === ISUB) return; ISUB = b.dataset.ttab; keep('isub', ISUB); paint(LIVE); load(); }));
      pane().querySelectorAll('[data-icell]').forEach((td) => {
        const openIt = () => { const [em, pid] = td.dataset.icell.split('|'); iDrawer(em, pid); };
        td.addEventListener('click', openIt);
        td.addEventListener('keydown', (e) => { if (e.key === 'Enter') openIt(); });
      });
      pane().querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => activity(b.dataset.act)));
      const save = pane().querySelector('[data-cs-save]');
      if (save) save.addEventListener('click', () => {
        const org = pane().querySelector('[data-cs-org]').value.trim(), text = pane().querySelector('[data-cs-text]').value.trim(), terms = pane().querySelector('[data-cs-terms]').value.split(',').map((s) => s.trim()).filter(Boolean);
        const msg = pane().querySelector('[data-cs-msg]');
        if (!org || !text) { msg.textContent = 'Give the organisation’s name and the case study text first.'; return; }
        save.disabled = true; save.textContent = 'Saving…';
        call({ op: 'icase', set: { org, text, terms }, name: CLS }).then(load, (e) => { save.disabled = false; save.textContent = 'Save the case study'; fail(e); });
      });
      const clr = pane().querySelector('[data-cs-clear]');
      if (clr) twoPress(clr, 'Take it down? Pupils’ March room goes back to “not out yet”. Their written answers and marks stay.', (reset) => call({ op: 'icase', set: { org: '', text: '', terms: [] }, name: CLS }).then(load, (e) => { reset(); fail(e); }));
    };
    const load = () => call({ op: 'live', name: CLS }).then((r) => {
      LIVE = r;
      const d = new Date(); stamp = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      paint(r);
    }, retryCard(() => load()));
    loading();
    load();
    timer = setInterval(() => { if (!document.hidden && TAB === 'live' && TOPIC === 'init' && ISUB === 'igrid' && !app.querySelector('.drawer')) load(); }, 60000);
  }
  // one pupil at one question: her words beside the examiner's points (✓ where she ticked) and the model answer (op iscripts: served, never shipped)
  function iDrawer(email, id) {
    const pu = LIVE.pupils.find((x) => x.email === email), q = IC().parts.find((x) => x.id === id); if (!pu || !q) return;
    const old = app.querySelector('.drawer'); if (old) old.remove();
    const r = ((pu.I && pu.I.P) || {})[id] || {}, who = pu.n || pu.email;
    const head = r.f == null ? '<p class="note">' + h(r.k ? 'Written, not marked yet.' : T('staff.noAnswer')) + '</p>'
      : '<p>' + h((r.d === 1 ? (q.kind === 'match' ? 'Answered it straight away' : 'Wrote it straight away') : 'Learnt it first') + ' · first try ' + r.f + ' of ' + q.pm + (r.b > r.f ? ' · best ' + r.b + ' of ' + q.pm : '') + ' · ' + (r.a === 1 ? '1 attempt' : r.a + ' attempts') + (r.tb != null ? ' · March: ' + r.tb + ' of ' + q.marks : '')) + '</p>' +
        (r.s ? '<p class="note">' + h(T('staff.sawAnswer')) + '</p>' : '');
    const beatTxt = r.fl ? (r.fl.b === 'turn' && q.kind === 'match' ? 'choosing the answers' : (I_BEAT[r.fl.b] || r.fl.b)) : '';
    const flag = r.fl ? '<p data-flagline><span class="tg red">' + h('Asked for help while ' + beatTxt) + '</span> <button class="btn sec" data-ack>' + h(T('staff.ack')) + '</button></p>' : '';
    app.insertAdjacentHTML('beforeend', '<aside class="drawer idrawer" role="dialog" aria-label="' + h(who) + '"><div class="row" style="justify-content:space-between"><h3>' + h(who + ' · ' + q.src) + '</h3><button class="btn ghost" data-close>' + h(T('staff.close')) + '</button></div>' +
      '<div class="part" data-part="' + h(id) + '"><b>' + h(q.ask) + '</b> <span class="note">' + h(q.marks + (q.marks === 1 ? ' mark' : ' marks') + (q.tm ? ', ' + q.pm + ' for points now' : '')) + '</span>' + head + flag + '<div data-detail><p class="note">Loading<span class="dots"></span></p></div></div></aside>');
    const dr = app.querySelector('.drawer');
    dr.querySelector('[data-close]').addEventListener('click', () => dr.remove());
    const ack = dr.querySelector('[data-ack]');
    // S6: one press, a busy state, then the line says it is done and the ! leaves the grid
    if (ack) ack.addEventListener('click', () => {
      const was = ack.textContent; ack.disabled = true; ack.textContent = 'Acknowledging…'; ack.classList.add('busy'); ack.setAttribute('aria-busy', 'true');
      call({ op: 'ack', topic: 'init', name: CLS, email, part: id }).then(() => {
        delete pu.I.P[id].fl;
        dr.querySelector('[data-flagline]').innerHTML = '<span class="tg">Acknowledged ✓ Her hand is down.</span>';
        const td = app.querySelector('[data-icell="' + email.replace(/"/g, '') + '|' + id + '"]');
        if (td) { td.classList.remove('hot'); const t = td.querySelector('.tg.red'); if (t) t.remove(); }
      }, (e) => { ack.disabled = false; ack.textContent = was; ack.classList.remove('busy'); ack.removeAttribute('aria-busy'); fail(e); });
    });
    const box = dr.querySelector('[data-detail]');
    call({ op: 'iscripts', name: CLS, email, part: id }).then((rr) => {
      const ticks = new Set(r.t || []), tt = new Set(r.tt || []);
      const points = '<ul class="check">' + rr.labels.map((l, i) => '<li class="' + (ticks.has(i) || tt.has(i) ? 'hit' : 'miss') + '">' + h(l.l) + (l.tie ? ' <span class="note">[March]</span>' : '') + (l.auto ? ' <span class="note">[checked by the words]</span>' : '') + '</li>').join('') + '</ul>';
      const ch = rr.picks || null, rows = q.rows || [];
      const mine = rr.kind === 'match' ? (r.f == null ? '' : '<p class="lab">' + h(T('staff.i.choices')) + '</p>' + (ch && rows.length ? '<ul class="check">' + rows.map((row, i) => '<li class="' + (rr.right && rr.right[i] ? 'hit' : 'miss') + '"><b>' + h(row.text) + ':</b> ' + h(ch[i] != null && ch[i] >= 0 && row.opts[ch[i]] != null ? row.opts[ch[i]] : 'no choice') + '</li>').join('') + '</ul>' : '<p class="note">' + h(T('staff.i.choicesLater')) + '</p>'))
        : rr.text ? '<p class="lab">Her answer</p><pre>' + h(rr.text) + '</pre>' : '';
      const tie = rr.ttext ? '<p class="lab">Her March tie</p><pre>' + h(rr.ttext) + '</pre>' : '';
      const ev = rr.ev ? '<p class="lab">' + h(T('staff.eval')) + '</p><p>' + h(I_EVAL[rr.ev.v] || rr.ev.v) + (rr.ev.c ? ' · ' + h(rr.ev.c) : '') + '</p>' : '';
      box.innerHTML = '<div class="twocol"><div>' + mine + tie + (rr.text && rr.kind !== 'match' ? '<p class="lab">The examiner’s points · ✓ = she ticked it</p>' + points : '') + '</div><div class="exampl"><p class="lab">The examiner’s answer</p><p>' + h(rr.model) + '</p></div></div>' + ev;
    }, boxRetry(box, () => iDrawer(email, id)));
  }
  // one part's mark points: ✓ / ✗, the mark, the note where a point was lost
  const nPoints = (v) => (v ? '<ul class="check">' + v.points.map((pt) => '<li class="' + (pt.awarded >= pt.of ? 'hit' : 'miss') + '">' + h(pt.label) + ' <span class="note">[' + pt.awarded + '/' + pt.of + ']' + (pt.awarded < pt.of && pt.note ? ' · ' + h(pt.note) : '') + '</span></li>').join('') + '</ul>' : '');
  const nInput = (inp, kind) => {
    if (!inp) return '';
    if (kind === 'tables') return '<div class="row" style="flex-wrap:wrap;align-items:flex-start">' + window.NORM.structCards(inp) + '</div>' + ((inp.x || []).length ? '<p class="note">' + h(T('staff.n.leftOut', { names: inp.x.join(', ') })) + '</p>' : '');
    return '<pre>' + h(typeof inp === 'string' ? inp : JSON.stringify(inp)) + '</pre>';
  };
  function nDrawer(email, pid) {
    const pu = LIVE.pupils.find((x) => x.email === email), N = window.NORM, p = N.paperOf(pid); if (!pu) return;
    const old = app.querySelector('.drawer'); if (old) old.remove();
    const ev = pu.N.E[pid], s = nPaperSum(pu, pid), who = pu.n || pu.email;
    const parts = nParts(pid).map((q) => {
      const r = pu.N.P[q.id];
      if (!r || r.f == null) return '<div class="part"><b>' + h(N.partName(q)) + '</b><p class="note">' + h(T('staff.noAnswer')) + '</p>' + (r && r.fl ? '<p><span class="tg red">' + h(T('staff.flagAt', { label: q.label, beat: T('staff.beat.' + (r.fl.b || 'turn')) })) + '</span></p>' : '') + '</div>';
      return '<div class="part" data-part="' + q.id + '"><b>' + h(N.partName(q)) + '</b>' +
        '<p>' + h(T(r.d === 1 ? 'staff.n.doorNow' : 'staff.n.doorLearn')) + ' · ' + h(T('staff.firstAnswer', { t: r.f, of: q.marks })) + (r.b > r.f ? ' · ' + h(T('staff.bestAnswer', { t: r.b, of: q.marks })) : '') + ' · ' + h(r.a === 1 ? T('staff.attempts1') : T('staff.attempts', { n: r.a })) + '</p>' +
        (r.s ? '<p class="note">' + h(T('staff.sawAnswer')) + '</p>' : '') +
        (r.fl ? '<p><span class="tg red">' + h(T('staff.flagAt', { label: q.label, beat: T('staff.beat.' + (r.fl.b || 'turn')) })) + '</span> <button class="btn sec" data-ack>' + h(T('staff.ack')) + '</button></p>' : '') +
        '<div data-detail><p class="note">' + 'Loading' + '<span class="dots"></span></p></div></div>';
    }).join('');
    const evHtml = ev ? '<div class="part"><b>' + h(T('staff.eval')) + '</b>' + Object.keys(ev.l || {}).map((k) => '<p>' + h(N.EVAL_LINE[k] || k) + ' · <b>' + h(T(EVV[ev.l[k]])) + '</b></p>').join('') +
      '<p>' + h(T('staff.feel', { f: T(FEEL[ev.f]) })) + '</p>' + (ev.c ? '<p>' + h(T('staff.comment', { c: ev.c })) + '</p>' : '') + '</div>' : '<div class="part"><b>' + h(T('staff.eval')) + '</b> <span class="note">' + h(T('staff.evalNone')) + '</span></div>';
    app.insertAdjacentHTML('beforeend', '<aside class="drawer ndrawer" role="dialog" aria-label="' + h(who) + '"><div class="row" style="justify-content:space-between"><h3>' + h(who) + ' · ' + h(N.title(p)) + ' · ' + h(T('staff.n.paperMark', { t: s.first, of: p.marks })) + '</h3>' +
      '<button class="btn ghost" data-close>' + h(T('staff.close')) + '</button></div>' + parts + evHtml + '</aside>');
    const dr = app.querySelector('.drawer');
    dr.querySelector('[data-close]').addEventListener('click', () => dr.remove());
    dr.querySelectorAll('[data-ack]').forEach((b) => {
      const part = b.closest('[data-part]').dataset.part;
      twoPress(b, T('staff.ackConfirm'), (reset) => call({ op: 'ack', topic: 'norm', name: CLS, email, part }).then(() => { delete pu.N.P[part].fl; b.parentElement.remove(); }, (e) => { reset(); fail(e); }));
    });
    // each started part: her first and best answers beside the examiner's, each mark point ✓ / ✗ (op nscripts re-judges on the server)
    dr.querySelectorAll('[data-part]').forEach((el) => {
      const part = el.dataset.part, q = N.PART[part].part, box = el.querySelector('[data-detail]');
      call({ op: 'nscripts', name: CLS, email, part }).then((r) => {
        if (!r.a.length) { box.innerHTML = '<p class="note">' + h(T(r.archived ? 'staff.archived' : 'staff.nothing')) + '</p>'; return; }
        const first = r.a[0]; let bi = 0; r.a.forEach((x, i) => { if (x.m != null && x.total > r.a[bi].total) bi = i; });
        const mine = '<p class="lab">' + h(T('staff.firstAnswer', { t: first.total, of: q.marks })) + '</p>' + nInput(first.input, r.kind) + nPoints(first.verdict) +
          (bi > 0 ? '<p class="lab">' + h(T('staff.bestAnswer', { t: r.a[bi].total, of: q.marks })) + '</p>' + nInput(r.a[bi].input, r.kind) + nPoints(r.a[bi].verdict) : '');
        const theirs = r.kind === 'tables' && r.model ? '<p class="lab">' + h(T('staff.n.model')) + '</p><div class="row" style="flex-wrap:wrap;align-items:flex-start">' + N.structCards(r.model) + '</div>' : '';
        box.innerHTML = (theirs ? '<div class="twocol"><div>' + mine + '</div><div class="exampl">' + theirs + '</div></div>' : mine) +
          (r.twin ? '<p>' + h(T('staff.n.twin', { t: r.twin.f, of: r.twin.of })) + (r.twin.b > r.twin.f ? ' · ' + h(T('staff.aqBest', { t: r.twin.b, of: r.twin.of })) : '') + '</p>' : '') +
          (r.a.length > 1 ? '<button class="btn ghost" data-all>' + h(T('staff.showAll')) + '</button><div data-scripts></div>' : '');
        const all = box.querySelector('[data-all]');
        if (all) all.addEventListener('click', () => {
          all.nextElementSibling.innerHTML = '<p class="note">' + h(T('staff.allNote')) + '</p>' + r.a.map((a, i) => '<p>' + h(a.verdict && a.verdict.total !== a.total ? T('staff.attemptThen', { n: i + 1, t: a.total, of: q.marks, now: a.verdict.total }) : T('staff.attemptN', { n: i + 1, t: a.total, of: q.marks })) + ' · <span class="note">' + h(dateOf(a.m)) + '</span></p>' + nInput(a.input, r.kind) + nPoints(a.verdict)).join('');
          all.remove();
        });
      }, boxRetry(box, () => nDrawer(email, pid)));
    });
  }
  function drawer(email, pid) {
    const pu = LIVE.pupils.find((x) => x.email === email), p = PAPERS[pid]; if (!pu) return;
    const old = app.querySelector('.drawer'); if (old) old.remove();
    const ev = pu.E[pid];
    const parts = p.parts.map((q) => {
      const r = pu.P[q.id];
      if (!r) return '<div class="part"><b>' + h(T('staff.drawerPart', { label: label(q) })) + '</b><p class="note">' + h(T('staff.noAnswer')) + '</p></div>';
      const tw = r.t && C.twins[r.t];
      return '<div class="part" data-part="' + q.id + '"><b>' + h(T('staff.drawerPart', { label: label(q) })) + '</b> <span class="note">' + h(q.ask) + '</span>' +
        (r.f != null ? '<p>' + h(T(r.d === 1 ? 'staff.doorCold' : 'staff.doorLearn')) + ' · ' + h(T('staff.firstAnswer', { t: r.f, of: q.marks })) + (r.b > r.f ? ' · ' + h(T('staff.bestAnswer', { t: r.b, of: q.marks })) : '') + ' · ' + h(r.a === 1 ? T('staff.attempts1') : T('staff.attempts', { n: r.a })) + '</p>'
          : '<p class="note">' + h(T('staff.noAnswer')) + '</p>') +
        (r.rm || []).map((c) => '<p class="note">' + h(T('staff.remarked', { date: dateOf(c[0]), which: T('staff.rm.' + c[1]), from: c[2], to: c[3] })) + '</p>').join('') +
        (r.s ? '<p class="note">' + h(T('staff.sawAnswer')) + '</p>' : '') +
        (tw && r.tf != null ? '<p>' + h(T('staff.aqAnswer', { id: tw.id, t: r.tf, of: tw.marks })) + (r.tb > r.tf ? ' · ' + h(T('staff.aqBest', { t: r.tb, of: tw.marks })) : '') + '</p>' : '') +
        (r.fl ? '<p><span class="tg red">' + h(T('staff.flagAt', { label: label(q), beat: T('staff.beat.' + r.fl.b) })) + '</span> <button class="btn sec" data-ack>' + h(T('staff.ack')) + '</button></p>' : '') +
        (r.f != null ? '<button class="btn ghost" data-all>' + h(T('staff.showAll')) + '</button><div data-scripts></div>' : '') + '</div>';
    }).join('');
    const evHtml = ev ? '<div class="part"><b>' + h(T('staff.eval')) + '</b>' + Object.keys(ev.l || {}).map((k) => '<p>' + h(T('ev.line.' + k)) + ' · <b>' + h(T(EVV[ev.l[k]])) + '</b></p>').join('') +
      '<p>' + h(T('staff.feel', { f: T(FEEL[ev.f]) })) + '</p>' + (ev.c ? '<p>' + h(T('staff.comment', { c: ev.c })) + '</p>' : '') + '</div>' : '<div class="part"><b>' + h(T('staff.eval')) + '</b> <span class="note">' + h(T('staff.evalNone')) + '</span></div>';
    app.insertAdjacentHTML('beforeend', '<aside class="drawer" role="dialog" aria-label="' + h(pu.n || pu.email) + '"><div class="row" style="justify-content:space-between"><h3>' + h(pu.n || pu.email) + ' · ' + h(T('map.paper', { year: p.year, title: p.title })) + '</h3>' +
      '<button class="btn ghost" data-close>' + h(T('staff.close')) + '</button></div>' + parts + evHtml + '</aside>');
    const dr = app.querySelector('.drawer');
    dr.querySelector('[data-close]').addEventListener('click', () => dr.remove());
    dr.querySelectorAll('[data-ack]').forEach((b) => {
      const part = b.closest('[data-part]').dataset.part;
      twoPress(b, T('staff.ackConfirm'), (reset) => call({ op: 'ack', name: CLS, email, part }).then(() => { delete pu.P[part].fl; b.parentElement.remove(); }, (e) => { reset(); fail(e); }));
    });
    dr.querySelectorAll('[data-all]').forEach((b) => b.addEventListener('click', () => {
      const part = b.closest('[data-part]').dataset.part, box = b.nextElementSibling, q = p.parts.find((x) => x.id === part);
      b.disabled = true;
      call({ op: 'scripts', name: CLS, email, part }).then((r) => {
        const tw = r.part.t && C.twins[r.part.t];
        // each attempt: the mark given at the time; today's re-judge beside it where it differs (D97); the ticks are today's marking
        const why = (pt) => (pt.missing ? ' · ' + T('staff.missing', { names: pt.missing.join(', ') }) : '') + (pt.nofield ? ' · ' + T('staff.nofield', { names: pt.nofield.join(', ') }) : '');
        const one = (a, i, of) => '<p>' + h(a.verdict && a.verdict.total !== a.total ? T('staff.attemptThen', { n: i + 1, t: a.total, of, now: a.verdict.total }) : T('staff.attemptN', { n: i + 1, t: a.total, of })) + ' · <span class="note">' + h(dateOf(a.m)) + '</span></p>' + (a.script != null ? '<pre>' + h(a.script) + '</pre>' : '') +
          (a.verdict && a.verdict.spell ? a.verdict.spell.map((x) => '<p class="spell">' + h(T('staff.spell', x)) + '</p>').join('') : '') +
          (a.verdict ? '<ul class="check">' + a.verdict.points.map((pt) => '<li class="' + (pt.awarded >= pt.of ? 'hit' : 'miss') + '">' + h(pt.label) + ' <span class="note">[' + pt.awarded + '/' + pt.of + ']' + h(why(pt)) + '</span></li>').join('') + '</ul>' : '');
        box.innerHTML = '<p class="note">' + h(T('staff.allNote')) + '</p>' + (r.a.length ? r.a.map((a, i) => one(a, i, q.marks)).join('') : '<p class="note">' + h(T(r.archived ? 'staff.archived' : 'staff.nothing')) + '</p>') +
          (tw && r.t.length ? '<p><b>' + h(T('staff.aqAnswer', { id: tw.id, t: r.part.tf, of: tw.marks })) + '</b></p>' + r.t.map((a, i) => one(a, i, tw.marks)).join('') : '');
        b.remove();
      }, (e) => { b.disabled = false; fail(e); });
    }));
  }

  // ---------- one pupil's activity (D100): sessions newest first, each with its timed events ----------
  const PART = {}; C.papers.forEach((p) => p.parts.forEach((q) => { PART[q.id] = { p, q }; }));
  function activity(email) {
    const pu = [LIVE, CWR].map((x) => x && x.pupils.find((y) => y.email === email)).find(Boolean); if (!pu) return;
    const old = app.querySelector('.drawer'); if (old) old.remove();
    app.insertAdjacentHTML('beforeend', '<aside class="drawer" role="dialog" aria-label="' + h(pu.n || pu.email) + '"><div class="row" style="justify-content:space-between"><h3>' + h(T('staff.act.title', { name: pu.n || pu.email })) + '</h3>' +
      '<button class="btn ghost" data-close>' + h(T('staff.close')) + '</button></div><div data-acts><p class="note">' + h(T('staff.act.loading')) + '</p></div></aside>');
    const dr = app.querySelector('.drawer'), box = dr.querySelector('[data-acts]');
    dr.querySelector('[data-close]').addEventListener('click', () => dr.remove());
    call({ op: 'activity', name: CLS, email }).then((r) => { box.innerHTML = timeline(r); }, boxRetry(box, () => activity(email)));
  }
  function evText(e) {
    if (e.k === 'j') return T('staff.ev.joined');
    if (e.k === 'cw') return cwEvText(e);
    if (e.k === 'e') return T('staff.ev.eval', { paper: PAPERS[e.paper] ? PAPERS[e.paper].year : e.paper });
    if (/^i[abstfge]$/.test(e.k)) return iEvText(e);
    const x = PART[e.part]; if (!x) return e.part;
    const part = T('staff.ev.part', { year: x.p.year, label: label(x.q) }), tw = e.id && C.twins[e.id];
    if (e.k === 'a') return e.n === 0 ? T('staff.ev.first', { part, t: e.t, of: x.q.marks, door: T(e.d === 1 ? 'door.cold' : 'door.learn') }) : T('staff.ev.again', { part, t: e.t, of: x.q.marks });
    if (e.k === 't') return T(e.n === 0 ? 'staff.ev.aq' : 'staff.ev.aqAgain', { part, id: tw ? tw.id : e.id, t: e.t, of: tw ? tw.marks : '' });
    if (e.k === 's') return T('staff.ev.sawAnswer', { part });
    if (e.k === 'w') return T('staff.ev.sawWorked', { part, id: tw ? tw.id : e.id });
    if (e.k === 'f') return T('staff.ev.flag', { part, beat: T('staff.beat.' + e.b) });
    return '';
  }
  // Reasons events in the activity timeline (27 Nov live walk: its work showed as 'Nothing marked')
  function iEvText(e) {
    if (e.k === 'ig') { const bs = IC().bullets, i = bs.findIndex((b) => b.id === e.b); return 'Reasons · ticked Know it page ' + (i + 1) + (i >= 0 ? ' (' + bs[i].short + ')' : ''); }
    const q = IC().parts.find((x) => x.id === e.part); if (!q) return e.part;
    const part = 'Reasons ' + q.src.replace(/^(Summer|Winter) /, '') + ' · ';
    if (e.k === 'ia') return part + 'first answer ' + e.f + ' / ' + q.pm + ' · ' + (e.d === 1 ? (q.kind === 'match' ? 'answered it straight away' : 'wrote it straight away') : 'learnt it first');
    if (e.k === 'ib') return part + 'tried again · ' + e.a + ' tries in all · best ' + e.b + ' / ' + q.pm;
    if (e.k === 'is') return part + 'opened the examiner’s answer';
    if (e.k === 'it') return part + 'March mark · best ' + e.b + ' / ' + q.marks;
    if (e.k === 'if') return part + 'asked for help while ' + (e.b === 'turn' && q.kind === 'match' ? 'choosing the answers' : (I_BEAT[e.b] || e.b));
    if (e.k === 'ie') return part + 'How did it go? ' + (I_EVAL[e.v] || e.v);
    return '';
  }
  function timeline(r) {
    // recorded sessions take the events inside them; the rest (before time was recorded) group by gaps of over 30 minutes, marked "about"
    const ses = r.sessions.map((s) => ({ a: s[0], b: s[1], act: s[2], ev: [] })), loose = [];
    r.events.forEach((e) => { const s = ses.find((x) => e.m >= x.a - 1 && e.m <= x.b + 1); if (s) s.ev.push(e); else loose.push(e); });
    let g = null;
    loose.forEach((e) => { if (!g || e.m - g.b > 30) { g = { a: e.m, b: e.m, ev: [], rough: true }; ses.push(g); } g.ev.push(e); g.b = e.m; });
    ses.sort((x, y) => y.a - x.a);
    const d = at(r.now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const ws = Math.floor((d.getTime() - EPOCH) / 60000), wk = ses.filter((s) => s.a >= ws);
    // marks an event stands for: one each, except a Reasons 'tried again' line (every try after the first) and a March line (every tie mark)
    const isMark = (e) => (e.k === 'a' || e.k === 't' || e.k === 'ia' ? 1 : e.k === 'ib' ? e.a - 1 : e.k === 'it' ? e.a : 0);
    const time = wk.reduce((t, s) => t + (s.rough ? 0 : s.act), 0), nMarked = r.events.filter((e) => e.m >= ws).reduce((n, e) => n + isMark(e), 0);
    const stat = (v, k) => '<div class="stat"><b>' + h(v) + '</b><span>' + h(T(k)) + '</span></div>';
    const head = (s) => {
      const day = dayName(s.a, r.now), n = s.ev.reduce((k, e) => k + isMark(e), 0);
      const t = s.rough ? (s.a === s.b ? T('staff.act.headAboutAt', { day, at: hm(s.a) }) : T('staff.act.headAbout', { day, from: hm(s.a), to: hm(s.b) }))
        : T('staff.act.head', { day, from: hm(s.a), to: hm(s.b), time: mins(s.act) });
      return t + (n ? ' · ' + marked(n) : '');
    };
    return '<div class="stats">' + stat(time ? mins(time) : '—', 'staff.act.weekTime') + stat(String(wk.length), 'staff.act.weekSessions') + stat(String(nMarked), 'staff.act.weekMarked') + '</div>' +
      '<p class="note">' + h(T('staff.act.note')) + '</p>' +
      (ses.length ? ses.map((s, i) => '<details class="sess' + (s.rough ? ' rough' : '') + '"' + (i === 0 ? ' open' : '') + '><summary>' + h(head(s)) + '</summary>' +
        (s.ev.length ? '<ul class="evs">' + s.ev.map((e) => '<li><span class="at">' + h(hm(e.m)) + '</span><span>' + h(evText(e)) + '</span></li>').join('') + '</ul>' : '<p class="note">' + h(T('staff.act.nothingMarked')) + '</p>') +
        '</details>').join('') : '<p class="note">' + h(T('staff.act.none')) + '</p>') +
      (r.untimed ? '<p class="note">' + h(T('staff.act.archived')) + '</p>' : '');
  }

  // ---------- Coursework (DESIGN §6.7): pupils down the side, chapters across, the whole guide at the right ----------
  const CWBASE = window.A2_CW || 'https://dgaj-g.github.io/ols-digital-skills/a2-ssd/content/coursework/';
  let CWIX = null, CWR = null;
  const cwIndex = () => (CWIX ? Promise.resolve(CWIX) : fetch(CWBASE + 'index.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((ix) => { CWIX = ix; return ix; }));
  const cwChs = () => CWIX.chapters.filter((c) => c.built);
  const one = (n, k1, kn) => T(n === 1 ? k1 : kn, { n });
  const times = (n) => (n === 1 ? T('staff.cw.once') : n === 2 ? T('staff.cw.twice') : T('staff.cw.nTimes', { n }));
  const when = (m, now) => (m ? ago(now, m) : '—');
  // ticks count only rows still in the chapter (a row taken out of the guide keeps its old tick on the server, but it is not a step any more)
  const cwOn = (c, w) => { const live = new Set(c.steps); return ((w || {}).k || []).filter((id) => live.has(id)); };
  const cwTot = (pu) => cwChs().reduce((t, c) => t + cwOn(c, pu.W[c.id]).length, 0);
  // the one-off "guide has changed" message (app.js NOTICE): who it was for (used the guide before the change) and who has confirmed it
  const cwFirst = (pu) => Object.keys(pu.W).reduce((m, ch) => { const f = /^\d\d$/.test(ch) && pu.W[ch].f; return f && (!m || f < m) ? f : m; }, 0);
  function cwNotice(rows) {
    const N = window.App.NOTICE; if (!N) return '';
    const due = rows.filter((x) => { const f = cwFirst(x.pu); return f && f < N.at; }); if (!due.length) return '';
    const not = due.filter((x) => !((x.pu.W.N || {})[N.id]));
    return '<p class="note cwsum">' + h(T('staff.cw.notice', { r: due.length - not.length, n: due.length }) + (not.length ? ' ' + T('staff.cw.noticeNot', { names: not.map((x) => x.name).join(', ') }) : '')) + '</p>';
  }
  const cwLatest = (pu) => { let best = null, l = -1; Object.keys(pu.W).forEach((ch) => { if (/^\d\d$/.test(ch) && (pu.W[ch].l || 0) > l) { l = pu.W[ch].l || 0; best = ch; } }); return best; };
  function cwEvText(e) {
    const c = /^\d\d$/.test(e.x) ? +e.x : e.x;
    return T({ o: 'ev.cwOpen', t: 'ev.cwTick', u: 'ev.cwUntick', d: 'ev.cwDone', n: 'ev.cwUndone', w: 'ev.cwDownload', x: 'ev.cwClear', r: 'ev.cwNotice' }[e.c] || 'ev.cwOpen', { c, id: e.x, file: e.x });
  }
  function vCoursework() {
    pane().innerHTML = '<p class="note">' + h(T('staff.cw.loading')) + '</p>';
    const load = () => Promise.all([cwIndex(), call({ op: 'coursework', name: CLS })]).then(([, r]) => { CWR = r; cwPaint(); }, retryCard(() => load()));
    const cwPaint = () => {
      const r = CWR, chs = cwChs(), all = chs.reduce((t, c) => t + c.steps.length, 0), sort = sel('cwsort') || 'name';
      const d = new Date(), stamp = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      const rows = r.pupils.map((pu) => ({ pu, tot: cwTot(pu), now: cwLatest(pu), name: pu.n || pu.email }));
      const byName = (a, b) => a.name.localeCompare(b.name);
      rows.sort(sort === 'most' ? (a, b) => b.tot - a.tot || byName(a, b) : sort === 'least' ? (a, b) => a.tot - b.tot || byName(a, b) : sort === 'seen' ? (a, b) => (b.pu.seen || 0) - (a.pu.seen || 0) || byName(a, b) : byName);
      const cls = rows.filter((x) => !x.pu.me);   // the teacher's own row is shown but never counted, as on Live (F59; missed here until the 27 Dec live walk)
      const twin = (x) => x.pu.n && rows.filter((y) => y.pu.n === x.pu.n).length > 1 ? x.pu.email.split('@')[0] : '';   // two pupils, one first name (F58)
      const opened = cls.filter((x) => chs.some((c) => x.pu.W[c.id])).length, marked = cls.filter((x) => chs.some((c) => (x.pu.W[c.id] || {}).d)).length;
      const cell = (x, c) => {
        const w = x.pu.W[c.id], n = c.steps.length, at = h(x.pu.email) + '|' + c.id;
        if (!w) return '<td class="c e" data-cw="' + at + '" title="' + h(T('staff.cw.notOpened')) + '" tabindex="0">—</td>';
        const t = cwOn(c, w).length;
        const title = T(w.o === 1 ? 'staff.cw.cellTitle1' : 'staff.cw.cellTitle', { c: c.n, t, n, o: w.o, when: when(w.l, r.now) });
        return '<td class="c ' + (w.d ? 'd' : 's') + (x.now === c.id ? ' now' : '') + '" data-cw="' + at + '" title="' + h(title) + '" tabindex="0">' + (w.d && n ? '✓ ' : '') + h(n ? T('staff.cw.cell', { t, n }) : T(w.d ? 'staff.cw.cellDone0' : 'staff.cw.cellOpen0')) + '</td>';
      };
      const head = '<tr><th class="p">' + h(T('staff.cw.pupil')) + '</th><th>' + h(T('staff.cw.seen')) + '</th>' + chs.map((c) => '<th>' + h(T('staff.cw.ch', { c: c.n })) + '<small>' + h(c.title) + '</small></th>').join('') + '<th>' + h(T('staff.cw.whole')) + '</th></tr>';
      const body = rows.map((x) => {
        const pct = all ? Math.round(100 * x.tot / all) : 0, pu = x.pu;
        return '<tr' + (pu.me ? ' class="me"' : '') + '><td class="p"><button class="who" data-act="' + h(pu.email) + '" title="' + h(T('staff.act.open')) + '">' + h(x.name) + '</button>' + (twin(x) ? ' <small class="note">' + h(twin(x)) + '</small>' : '') + (pu.me ? ' ' + h(T('staff.you')) : '') + '</td><td class="seen">' + h(ago(r.now, pu.seen)) + '</td>' +
          chs.map((c) => cell(x, c)).join('') + '<td class="w"><div class="cwbar"><i style="width:' + pct + '%"></i></div>' + h(T('staff.cw.cell', { t: x.tot, n: all })) + '</td></tr>';
      }).join('');
      const sum = cls.reduce((t, x) => t + x.tot, 0);
      const foot = '<tr class="foot"><td class="p">' + h(T('staff.cw.class')) + '</td><td></td>' + chs.map((c) => {
        let dn = 0, st = 0; cls.forEach((x) => { const w = x.pu.W[c.id]; if (w) { if (w.d) dn++; else st++; } });
        return '<td>' + h(dn + st ? T('staff.cw.foot', { d: T('staff.cw.footDone', { n: dn }), s: T('staff.cw.footStarted', { n: st }) }) : T('staff.cw.footNone')) + '</td>';
      }).join('') + '<td>' + h(T('staff.cw.avg', { p: cls.length && all ? Math.round(100 * sum / (all * cls.length)) : 0 })) + '</td></tr>';
      const sorts = [['name', 'staff.cw.sortName'], ['most', 'staff.cw.sortMost'], ['least', 'staff.cw.sortLeast'], ['seen', 'staff.cw.sortSeen']];
      pane().innerHTML = '<div class="row cwctl"><button class="btn sec" data-refresh>' + h(T('staff.refresh')) + '</button><span class="note">' + h(T('staff.updated', { time: stamp })) + '</span>' +
        '<span class="sortbox"><label for="cwsort">' + h(T('staff.cw.sort')) + '</label><select id="cwsort">' + sorts.map(([v, k]) => '<option value="' + v + '"' + (v === sort ? ' selected' : '') + '>' + h(T(k)) + '</option>').join('') + '</select></span></div>' +
        (rows.length ? '<p class="note cwsum">' + h(T('staff.cw.summaryLine', { a: one(cls.length, 'staff.cw.pupils1', 'staff.cw.pupils'), b: one(opened, 'staff.cw.opened1x', 'staff.cw.openedN'), c: one(marked, 'staff.cw.done1x', 'staff.cw.doneN') })) + '</p>' : '') +
        cwNotice(cls.map((x) => twin(x) ? Object.assign({}, x, { name: x.name + ' (' + twin(x) + ')' }) : x)) +
        (opened ? '' : '<p class="note">' + h(T('staff.cw.empty')) + '</p>') +
        (rows.length ? '<div class="scroll"><table class="grid cwg">' + head + body + foot + '</table></div><p class="note" style="margin-top:10px">' + h(T('staff.cw.legend')) + '</p>' : '');
      pane().querySelector('[data-refresh]').addEventListener('click', load);
      pane().querySelector('#cwsort').addEventListener('change', (e) => { keep('cwsort', e.target.value); cwPaint(); });
      pane().querySelectorAll('[data-cw]').forEach((td) => {
        const openIt = () => { const [em, ch] = td.dataset.cw.split('|'); cwDrawer(em, ch); };
        td.addEventListener('click', openIt);
        td.addEventListener('keydown', (e) => { if (e.key === 'Enter') openIt(); });
      });
      pane().querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => activity(b.dataset.act)));
    };
    load();
    timer = setInterval(() => { if (!document.hidden && TAB === 'coursework' && !app.querySelector('.drawer')) load(); }, 60000);
  }
  function cwDrawer(email, ch) {
    const pu = CWR.pupils.find((x) => x.email === email), c = CWIX.chapters.find((x) => x.id === ch); if (!pu || !c) return;
    const old = app.querySelector('.drawer'); if (old) old.remove();
    const w = pu.W[ch], name = pu.n || pu.email, p = (k, v) => '<p>' + h(T(k, v)) + '</p>';
    let html;
    if (!w) html = p('staff.cw.never', { name, c: c.n });
    else {
      const on = new Set(cwOn(c, w)), now = CWR.now;
      const shots = {}; c.steps.forEach((id) => { const s = id.split('.')[1]; (shots[s] = shots[s] || []).push(id); });
      const scr = (w.a || '').split('-'), inStage = ((c.stages || []).find((x) => x[0] === scr[0]) || [])[2];
      html = p('staff.cw.ticked', { t: on.size, n: c.steps.length }) +
        (w.o === 1 ? p('staff.cw.opened1', { first: when(w.f, now) }) : p('staff.cw.opened', { o: w.o || 0, first: when(w.f, now), last: when(w.l, now) })) +
        (w.a ? p('staff.cw.lastScreen', { s: scr[0], k: scr[1], of: inStage || '—' }) : '') +
        (w.d ? p('staff.cw.done', { when: when(w.d, now) }) : p('staff.cw.notDone')) +
        p('staff.cw.copies', { c: w.c || 0, r: w.r || 0 }) +
        Object.keys(pu.W.D || {}).map((f) => p('staff.cw.downloads', { file: f, times: times(pu.W.D[f]) })).join('') +
        (c.stages || []).map(([sid, title]) => {
          const ids = shots[sid] || []; if (!ids.length) return '';
          return '<div class="stg"><b>' + h(T('staff.cw.stage', { s: sid, title, t: ids.filter((id) => on.has(id)).length, n: ids.length })) + '</b>' +
            ids.map((id) => '<span class="sq' + (on.has(id) ? ' on' : '') + '" title="' + h(id) + '"></span>').join('') + '</div>';
        }).join('');
    }
    app.insertAdjacentHTML('beforeend', '<aside class="drawer cwd" role="dialog" aria-label="' + h(name) + '"><div class="row" style="justify-content:space-between"><h3>' + h(T('staff.cw.title', { name, c: c.n, title: c.title })) + '</h3>' +
      '<button class="btn ghost" data-close>' + h(T('staff.close')) + '</button></div>' + html + '</aside>');
    const dr = app.querySelector('.drawer');
    dr.querySelector('[data-close]').addEventListener('click', () => dr.remove());
  }

  // ---------- Export ----------
  function vExport() {
    pane().innerHTML = '<div class="card"><p class="note">' + h(T('staff.csvNote')) + '</p><button class="btn" data-csv>' + h(T('staff.csv')) + '</button></div>';
    const b = pane().querySelector('[data-csv]');
    b.addEventListener('click', () => {
      const was = b.textContent; b.disabled = true; b.textContent = 'Getting the file…'; b.classList.add('busy'); b.setAttribute('aria-busy', 'true');
      call({ op: 'csv', name: CLS }).then((r) => {
        const url = URL.createObjectURL(new Blob(['﻿' + r.csv], { type: 'text/csv;charset=utf-8' }));
        const a = document.createElement('a'); a.href = url; a.download = r.file; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }, fail).then(() => { b.disabled = false; b.textContent = was; b.classList.remove('busy'); b.removeAttribute('aria-busy'); });
    });
  }

  function boot(host, r) {
    app = host; ME = r.email;
    call({ op: 'check' }).then((x) => { OWNER = !!x.owner; if (x.admitted) open(); else gate(); }, () => gate());
  }
  window.Staff = { boot };
})();
