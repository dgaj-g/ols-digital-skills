/* hub.js — v11 (11 Nov 2026): a topic's own page. Every Unit 1 topic now holds its slide sets, its activities, its exam
 * questions (the topics with a bank) and "How did this topic go?". The page is the parent of each activity: the activity
 * (on GitHub Pages, s1_platform/bridge.js) posts its score up, this page queues it and saves it with apiLessons, so a lost
 * connection never loses a score (the AS theory pattern: a queue kept in the browser, tried again every 15 seconds).
 * The server keeps the first score, the best score and the number of goes; the slide sets keep the last slide seen. */
var Hub = (function () {
  var L = S1L.S, T = App.t, h = T.h, fmt = T.fmt, el = T.el, wire = T.wire;
  var EPOCH = 1767225600000; // tmin_ in Code.gs counts minutes from 1 Jan 2026
  // the slides and activities come from GitHub Pages; on this computer's dev server ?actbase= may point at a local copy
  var BASE = S1L.base;
  try { var mb = /[?&]actbase=([^&#]+)/.exec(location.search); if (mb) { var b0 = decodeURIComponent(mb[1]); if (/^http:\/\/(localhost|127\.0\.0\.1):\d+\/$/.test(b0)) BASE = b0; } } catch (e) {}
  var ORIGIN = BASE.replace(/^(https?:\/\/[^\/]+).*$/, "$1");
  function LT(id) { return S1L.topics.filter(function (t) { return t.id === id; })[0]; }
  function pathIs(p, ap) { var want = "/" + ap; try { p = decodeURIComponent(String(p || "")); } catch (x) { return false; } return p.length >= want.length && p.slice(-want.length) === want; }
  function actByPath(p) { var o = null; S1L.topics.forEach(function (t) { t.acts.forEach(function (a) { if (!o && a.path && pathIs(p, a.path)) o = { t: t, a: a }; }); }); return o; }
  function actOf(id) { var o = null; S1L.topics.forEach(function (t) { t.acts.forEach(function (a) { if (a.id === id) o = { t: t, a: a }; }); }); return o; }
  function deckOf(id) { var o = null; S1L.topics.forEach(function (t) { t.decks.forEach(function (d) { if (d.id === id) o = { t: t, d: d }; }); }); return o; }
  function me() { return T.me(); }
  function decks(t) { return t.decks.filter(function (d) { return !d.trial || /^demo/i.test(T.boot.cls || ""); }); } // v29: a slide set on trial shows in the demo classes only
  function LS() { var m = me(); if (!m.lessons) m.lessons = { a: {}, s: {}, p: {} }; ["a", "s", "p"].forEach(function (k) { if (!m.lessons[k]) m.lessons[k] = {}; }); return m.lessons; }
  function isOpen(id) { var c = (me().cat || []).filter(function (x) { return x.id === id; })[0]; return !!(c && c.open); }
  function bankOf(id) { return (me().topics || []).filter(function (t) { return t.id === id; })[0] || null; }
  function tmin() { return Math.floor((Date.now() - EPOCH) / 60000); }
  function day(t) { try { return new Date(EPOCH + t * 60000).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); } catch (e) { return ""; } }
  function pad2(i) { return (i < 10 ? "0" : "") + i; }
  function slideUrl(d, i, k) { return BASE + "s1_platform/decks/" + d + "/" + pad2(i) + (k == null ? "" : "-" + k) + ".webp"; } // k: the picture after k clicks
  function actUrl(a, embed) { return BASE + a.path + (embed ? "?embed=1" : ""); }
  function crumb(t, last) { return T.crumbHome() + ' · <a id="cHub">' + h(t.title) + '</a>' + (last ? ' · ' + h(last) : ''); }
  function wireCrumb(t) { wire("cHome", T.home); wire("cHub", function () { topic(t.id); }); }
  // the exam-question line for one topic's current round, on the home tile and the topic page
  function examSum(b) { var n = b.round, r = b.rounds[n] || { s: {} }, o = { n: n, a: 0, m: 0, x: 0, q: 0, done: !!r.done };
    Object.keys(r.s).forEach(function (st) { o.a += r.s[st].a; o.m += r.s[st].m; o.x += r.s[st].x; o.q += r.s[st].n; });
    o.line = fmt(n > 1 ? L.exRoundOpen : L.exRound, { n: n }) + " · " + (o.done ? fmt(L.exDone, { m: o.m, x: o.x }) : o.a ? fmt(L.exPart, { a: o.a, q: o.q }) : L.exNone); return o; }
  // Help: a link beside the job line opens the lines that say how this screen works
  function job(line, help) { return '<p class="sub job">' + h(line) + ' <button type="button" class="link hbtn" id="hbtn" aria-expanded="false">' + h(L.help) + '</button></p><div class="card tight helpbox" id="hbox" hidden><ul>' + help.map(function (x) { return '<li>' + h(x) + '</li>'; }).join("") + '</ul><button type="button" class="link" id="hclose">' + h(L.helpClose) + '</button></div>'; }
  function wireHelp() { var b = document.getElementById("hbtn"), x = document.getElementById("hbox"); if (!b || !x) return; function set(on) { x.hidden = !on; b.setAttribute("aria-expanded", on ? "true" : "false"); } b.onclick = function () { set(x.hidden); }; wire("hclose", function () { set(false); b.focus(); }); }

  // ---- the queue: every slide and score goes through it, so nothing is lost when the connection drops ----
  var MEM = [], INFL = [], qBusy = false, qT = null, onQ = null;
  function qKey() { return "s1q:" + (me().email || "") + ":" + (T.boot.cls || ""); }
  function qLoad() { try { var v = JSON.parse(localStorage.getItem(qKey()) || "null"); if (Array.isArray(v)) return v; } catch (e) {} return MEM.slice(); }
  function qSave(q) { q = q.slice(-80); MEM = q.slice(); try { localStorage.setItem(qKey(), JSON.stringify(q)); } catch (e) {} }
  function uid() { return ((Date.now() % 6e7).toString(36) + Math.random().toString(36).slice(2, 7)).slice(0, 10); } // short: the server keeps her last 40 to count a resent score once
  function applyLocal(o) { // the screen shows a score at once; the server's answer replaces this when it comes back
    var Ls = LS(), now = tmin();
    if (o.op === "finish") { var A = actOf(o.id); if (!A) return; var s = o.s, m = o.m, e = Ls.a[o.id];
      if (!e) e = Ls.a[o.id] = [s, m, s, m, 0, now]; else if (m && (!e[3] || s * e[3] > e[2] * m || (s * e[3] === e[2] * m && m > e[3]))) { e[2] = s; e[3] = m; }
      e[4] = (e[4] || 0) + 1; e[5] = now; }
    if (o.op === "slide") { var D = deckOf(o.deck); if (!D) return; var g = Ls.s[o.deck] || [1, 1, now]; g[0] = o.i;
      if (o.v || g[3]) { g[3] = o.v ? S1L.seen.or(S1L.seen.of(g, D.d.n), S1L.seen.fit(o.v, D.d.n)) : S1L.seen.add(S1L.seen.of(g, D.d.n), o.i); g[1] = S1L.seen.count(g[3]); }
      else g[1] = Math.max(g[1] || 1, o.f || o.i); // saved by a page from before v25 and still waiting to send
      g[2] = now; Ls.s[o.deck] = g; Ls.p[D.t.id] = "d:" + o.deck; }
    if (o.op === "at") { var B = actOf(o.id); if (B) Ls.p[B.t.id] = "a:" + o.id; }
  }
  function push(o) {
    o.u = uid(); var q = qLoad();
    if (o.op === "slide" || o.op === "at") q = q.filter(function (x) { return INFL.indexOf(x.u) !== -1 || !(x.op === o.op && (o.op === "at" || x.deck === o.deck)); }); // only the newest place counts
    q.push(o); qSave(q); applyLocal(o);
    clearTimeout(qT); qT = setTimeout(flush, o.op === "finish" ? 0 : 1500);
    return o.u;
  }
  function waiting(u) { return qLoad().some(function (x) { return x.u === u; }); }
  function flush() {
    clearTimeout(qT); qT = null;
    if (qBusy) return; var q = qLoad(); if (!q.length) { if (onQ) onQ(); return; }
    qBusy = true; var batch = q.slice(0, 40); INFL = batch.map(function (x) { return x.u; });
    T.call("apiLessons", { ops: batch }, { quiet: true }).then(function (r) {
      qBusy = false; var sent = INFL; INFL = [];
      var left = qLoad().filter(function (x) { return sent.indexOf(x.u) === -1; }); qSave(left);
      me().lessons = r.lessons || me().lessons; left.forEach(applyLocal); // still waiting: keep showing it
      if (onQ) onQ();
      if ((r.res || []).indexOf("locked") !== -1) { T.reboot().then(T.home).catch(function () {}); return; } // the teacher locked the topic: home, where the tile says so
      if (left.length) flush();
    }, function () { qBusy = false; INFL = []; if (onQ) onQ(true); qT = setTimeout(flush, 15000); });
  }
  function start() { qLoad().forEach(applyLocal); if (qLoad().length) flush(); }
  setInterval(function () { if (!qBusy && !qT && T.me() && qLoad().length) flush(); }, 15000);
  window.addEventListener("pagehide", function () { if (qLoad().length) flush(); });

  // ---- what she has done (the lines on the topic page and the home tile) ----
  function deckLine(d) { var g = LS().s[d.id]; if (!g) return { t: L.deckNot, c: "", b: L.start, i: 1 }; if (g[1] >= d.n) return { t: fmt(L.deckAll, { n: d.n }), c: "done", b: L.again, i: 1 }; return { t: fmt(L.deckAt, { i: g[0], n: d.n }), c: "now", b: L.carry, i: g[0] }; }
  function actDone(a) { var e = LS().a[a.id]; return !!e; }
  function actLines(a) {
    var e = LS().a[a.id]; if (!e) return { t: L.actNot, c: "", s: "", b: L.play };
    var goes = e[4] === 1 ? L.actGoes1 : fmt(L.actGoesN, { n: e[4] });
    if (!a.scored || !e[3]) return { t: L.actDone, c: "done", s: goes, b: L.playAgain };
    return { t: fmt(L.actBest, { s: e[2], m: e[3], p: Math.round(100 * e[2] / e[3]) }), c: "done", s: fmt(L.actFirst, { s: e[0], m: e[1] }) + " · " + goes, b: L.playAgain };
  }
  function tileLine(t) { var d = t.acts.filter(actDone).length, seen = decks(t).some(function (x) { return LS().s[x.id]; }); if (!t.acts.length) return seen ? L.tileSeen : L.tileNone; return d || seen ? fmt(L.tileActs, { d: d, n: t.acts.length }) : L.tileNone; }
  function tileMeta(t) { var d = decks(t).length ? (decks(t).length === 1 ? L.deck1 : fmt(L.decksN, { n: decks(t).length })) : L.noDecks, a = !t.acts.length ? L.noActs : t.acts.length === 1 ? L.act1 : fmt(L.actsN, { n: t.acts.length }); return fmt(L.tileMeta, { d: d, a: a }); }

  // ---- the topic page ----
  // v13: the job line names only what the topic has (slides, activities, exam questions), then the topic check
  function jobLine(t, bank) {
    var p = [].concat(decks(t).length ? [L.jobSlides] : [], t.acts.length ? [L.jobActs] : [], bank ? [L.jobExam] : []);
    var s = p.length ? p.join(", ") + L.jobThen + L.jobEnd : L.jobEnd;
    return s.charAt(0).toUpperCase() + s.slice(1) + ".";
  }
  function topic(id) {
    unBig();
    var t = LT(id); if (!t || !isOpen(id)) return T.home();
    T.at({ screen: "hub", topic: id }); onQ = function () { if (T.cur().screen === "hub" && T.cur().topic === id) paintPend(); };
    var Ls = LS(), bank = bankOf(id), parts = [];
    // carry on where she left off: the last slide set or activity she opened in this topic
    var p = String(Ls.p[id] || ""), resume = "";
    if (p.indexOf("d:") === 0) { var D = deckOf(p.slice(2)); if (D && D.t.id === id) { var dl = deckLine(D.d); resume = '<div class="card tight resume"><button class="btn" id="resume" data-k="' + h(p) + '">' + h(fmt(L.resume, { w: D.d.title })) + '</button><span class="status">' + h(dl.t) + '</span></div>'; } }
    if (p.indexOf("a:") === 0) { var A = actOf(p.slice(2)); if (A && A.t.id === id) resume = '<div class="card tight resume"><button class="btn" id="resume" data-k="' + h(p) + '">' + h(fmt(L.resume, { w: A.a.title })) + '</button><span class="status">' + h(actLines(A.a).t) + '</span></div>'; }
    // 1 slides
    parts.push('<div class="card hubpart" data-hue="1"><h2>' + h(L.partSlides) + '</h2>' + (decks(t).length ? '<div class="stages">' + decks(t).map(function (d) { var x = deckLine(d); return '<div class="row"><div class="st">' + h(d.title) + '<small>' + h(fmt(L.slideCount, { n: d.n })) + '</small></div><div class="status ' + x.c + '">' + h(x.t) + '</div><button class="btn sm' + (x.c === "done" ? ' ghost' : '') + '" data-deck="' + h(d.id) + '" data-i="' + x.i + '">' + h(x.b) + '</button></div>'; }).join("") + '</div>' : '<p class="sub" style="margin:0">' + h(L.noDecksLine) + '</p>') + '</div>');
    // 2 activities
    var nd = t.acts.filter(actDone).length;
    if (!t.acts.length) parts.push('<div class="card hubpart" data-hue="2"><h2>' + h(L.partActs) + '</h2><p class="sub" style="margin:0" id="noActs">' + h(L.noActsLine) + '</p></div>');
    else parts.push('<div class="card hubpart" data-hue="2"><h2>' + h(L.partActs) + ' <small class="cnt">' + h(fmt(L.actsDone, { d: nd, n: t.acts.length })) + '</small></h2><div class="stages">' + t.acts.map(function (a) { var x = actLines(a); return '<div class="row"><div class="st">' + h(a.title) + (x.s ? '<small>' + h(x.s) + '</small>' : '') + '</div><div class="status ' + x.c + '">' + h(x.t) + '</div><button class="btn sm' + (x.c === "done" ? ' ghost' : '') + '" data-act="' + h(a.id) + '">' + h(x.b) + '</button></div>'; }).join("") + '</div></div>');
    // 3 exam questions (the topics with a question bank)
    if (bank) { var ex = examSum(bank);
      parts.push('<div class="card hubpart" data-hue="3"><h2>' + h(L.partExam) + '</h2><div class="stages"><div class="row"><div class="st">' + h(L.examLine) + '<small>' + h(fmt(L.examMeta, { s: bank.stages.length, q: ex.q, m: ex.x })) + '</small></div><div class="status' + (ex.done ? ' done' : ex.a ? ' now' : '') + '">' + h(ex.line) + '</div><button class="btn sm" id="hubExam">' + h(L.open) + '</button></div></div></div>'); }
    // 4 how did this topic go?
    var E = (me().checks || {})[id];
    parts.push('<div class="card hubpart" data-hue="4"><h2>' + h(L.partEval) + '</h2><div class="stages"><div class="row"><div class="st">' + h(L.evalLine) + '<small>' + h(fmt(L.evalParts, { n: t.parts.length })) + '</small></div><div class="status' + (E ? ' done' : '') + '">' + h(E ? fmt(L.evalSent, { d: day(E.t) }) : L.evalNot) + '</div><button class="btn sm' + (E ? ' ghost' : '') + '" id="hubEval">' + h(E ? L.evalChange : L.evalStart) + '</button></div></div></div>');
    var body = el('<div class="hub" style="max-width:920px"><h1>' + h(t.title) + '</h1>' + job(jobLine(t, bank), L.hubHelp) + '<div class="pend" id="pend" hidden>' + h(L.pending) + '</div>' + resume + parts.join("") + '</div>');
    T.shell(T.crumbHome(), body); wire("cHome", T.home); wireHelp(); paintPend();
    body.querySelectorAll("[data-deck]").forEach(function (b) { b.onclick = function () { slides(b.dataset.deck, +b.dataset.i || 1); }; });
    body.querySelectorAll("[data-act]").forEach(function (b) { b.onclick = function () { activity(b.dataset.act); }; });
    wire("hubExam", function () { T.pick(id); T.topic(); });
    wire("hubEval", function () { check(id); });
    wire("resume", function () { var k = document.getElementById("resume").dataset.k; if (k.indexOf("d:") === 0) { var d = deckOf(k.slice(2)).d; slides(d.id, deckLine(d).i); } else activity(k.slice(2)); });
  }
  function paintPend() { var x = document.getElementById("pend"); if (x) x.hidden = !qLoad().length; }

  // ---- a slide set ----
  var KEY = null;
  document.addEventListener("keydown", function (ev) { if (KEY && T.cur().screen === "slides" && !ev.altKey && !ev.metaKey && !ev.ctrlKey) KEY(ev); });
  function slides(deck, i) {
    var D = deckOf(deck); if (!D || !isOpen(D.t.id)) return T.home();
    unBig(); // a slide set always opens on the normal screen
    var t = D.t, d = D.d; i = Math.min(Math.max(1, i || 1), d.n);
    T.at({ screen: "slides", deck: deck, i: i }); onQ = null;
    var body = el('<div class="slides">' + job(L.slideJob, L.slideHelp) + '<div class="sbar2"><span class="sleft"><button class="btn sm" id="sagain" hidden></button><button class="btn sm ghost" id="srew" hidden></button></span><button class="btn sm ghost" id="sall" aria-expanded="false" aria-controls="spick">' + h(L.slidesAll) + '</button><button class="btn sm ghost" id="sfull" aria-pressed="false">' + h(L.fullWindow) + '</button></div><div class="spick" id="spick" hidden><div class="sphead"><h2>' + h(L.pickHead) + '</h2><button class="btn sm" id="spback"></button></div><div class="sgrid" id="sgrid"></div></div><div class="slide" id="slide"><img id="simg" alt=""><div class="smove" id="smove" aria-hidden="true" hidden></div><div class="sfail" id="sfail" hidden><p>' + h(L.slideFail) + '</p><button class="btn sm" id="sretry">' + h(L.tryAgain) + '</button></div></div><p class="smore" id="smore" aria-live="polite"></p><div class="snav"><button class="btn ghost" id="sprev">' + h(L.prev) + '</button><span class="scount" id="scount"></span><button class="btn" id="snext">' + h(L.next) + '</button></div></div>');
    var bar = '<div class="stagebar" data-hue="1"><div class="t" id="sbar"></div><div class="line"><i id="sline"></i></div></div>';
    T.shell(crumb(t, d.title), body, bar); wireCrumb(t); wireHelp();
    // a slide with click animations shows one picture per click (NN-0 … NN-(c-1)) before the finished slide NN, so an
    // answer stays hidden until she presses Next, as in the slideshow; s = clicks shown on slide i
    var img = document.getElementById("simg"), pre = new Image(), tries = 0, s = 0, step = false; // step: she pressed Next on this slide, so the click plays
    function clicks(j) { return (d.steps || {})[j] || 0; }
    function pic(j, k) { return k < clicks(j) ? slideUrl(deck, j, k) : slideUrl(deck, j); }
    // v26: on a slide whose parts move, each click plays the movement from the slideshow. The slide comes as see-through picture
    // layers (m/NN-L.webp) with the times and paths PowerPoint uses (m/NN.json, made by tools/deck_motion.py); between clicks the
    // ordinary picture shows, which is the same layers put together, so nothing jumps. If the layers do not load she gets the pictures.
    var MV = {}, run = null, calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    var stage = document.getElementById("smove");
    function layersOf(j, again) { // the layers of slide j, loading them the first time (again = she has opened the slide afresh, so try once more if they failed); null when nothing on the slide moves
      if ((d.moves || []).indexOf(j) < 0 || !window.fetch || !stage.animate) return null;
      if (MV[j] && (MV[j].st !== "bad" || !again)) return MV[j];
      var m = MV[j] = { st: "wait", then: [] }, at = BASE + "s1_platform/decks/" + deck + "/m/" + pad2(j);
      function end(st) { m.st = st; m.then.splice(0).forEach(function (f) { f(); }); }
      fetch(at + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (q) {
        m.hold = q.hold; m.ls = q.layers.map(function (l) { var e = new Image(), b = l.box; e.alt = ""; e.style.cssText = "left:" + b[0] + "%;top:" + b[1] + "%;width:" + b[2] + "%;height:" + b[3] + "%"; e.src = at + "-" + l.i + ".webp"; return { e: e, w: b[2], h: b[3], fx: l.fx }; });
        return Promise.all(m.ls.map(function (l) { return l.e.decode(); }));
      }).then(function () { end("ok"); }, function () { end("bad"); });
      return m;
    }
    function spot(l, x, y) { return "translate(" + (x * 1e4 / l.w) + "%," + (y * 1e4 / l.h) + "%)"; } // x, y in slide widths and heights
    function rest(m, k) { m.ls.forEach(function (l) { // every layer where it stands after k clicks
      var on = !(l.fx.length && l.fx[0].k === "in"), x = 0, y = 0;
      l.fx.forEach(function (e) { if (e.c > k) return; if (e.k === "move") { x = e.pts[e.pts.length - 1][0]; y = e.pts[e.pts.length - 1][1]; } else on = e.k === "in"; });
      l.e.style.opacity = on ? 1 : 0; l.e.style.transform = x || y ? spot(l, x, y) : "none"; }); }
    function path(l, e) { // PowerPoint's own speeding up (a) and slowing down (b), along the path by its length
      var at = [0], n = 30, out = [], v = 1 / (1 - e.a / 2 - e.b / 2), p = e.pts, q;
      for (q = 1; q < p.length; q++) at.push(at[q - 1] + Math.hypot((p[q][0] - p[q - 1][0]) * 16, (p[q][1] - p[q - 1][1]) * 9));
      var all = at[at.length - 1] || 1;
      for (var f = 0; f <= n; f++) { var u = f / n, g = u < e.a ? v * u * u / (2 * e.a) : u > 1 - e.b ? 1 - v * (1 - u) * (1 - u) / (2 * e.b) : v * (u - e.a / 2);
        g *= all; for (q = 1; q < p.length - 1 && at[q] < g; q++); var z = (g - at[q - 1]) / ((at[q] - at[q - 1]) || 1);
        out.push({ transform: spot(l, p[q - 1][0] + (p[q][0] - p[q - 1][0]) * z, p[q - 1][1] + (p[q][1] - p[q - 1][1]) * z) }); }
      return out;
    }
    function span(m, k) { var o = { ms: 0, go: false }; m.ls.forEach(function (l) { l.fx.forEach(function (e) { if (e.c === k) { o.ms = Math.max(o.ms, e.t + e.d); if (e.k === "move") o.go = true; } }); }); o.go = o.go || o.ms > 1500; return o; }
    // v29: a slide in d.plays starts by itself when she opens it and plays right through, with a wait after each part to read it (hold, in
    // m/NN.json). film = it is playing by itself. Pause, Previous and All slides stop it; then Next shows one part at a time and Play carries on.
    var film = false, ft = 0;
    function reel() { var m = MV[i]; return !calm && (d.plays || []).indexOf(i) >= 0 && m && m.st === "ok" ? m : null; }
    function onward() { clearTimeout(ft); if (!body.isConnected) return; s++; step = true; show(false); step = false; }
    function after() { // a part has finished by itself
      if (!film) return; if (s >= clicks(i)) { film = false; return say(); }
      ft = setTimeout(onward, ((MV[i] || {}).hold || [])[s - 1] || 2500);
    }
    function open() { // slide i, opened afresh
      show(true); var on = i, m = MV[i]; film = !calm && s === 0 && !!m && (d.plays || []).indexOf(i) >= 0;
      if (!film) return;
      function start() { if (!film || run || s || i !== on || !body.isConnected) return; if (m.st === "ok") { ft = setTimeout(onward, 600); say(); } else { film = false; say(); } }
      if (m.st === "wait") m.then.push(start); else start();
    }
    function pause() { clearTimeout(ft); film = false;
      if (run && run.m && !run.held) { clearTimeout(run.t); run.left = Math.max(0, run.end - performance.now()); run.held = run.as.filter(function (a) { return a.playState === "running"; }); run.held.forEach(function (a) { a.pause(); }); }
      say(); }
    function resume() { film = true;
      if (run && run.held) { run.held.forEach(function (a) { a.play(); }); run.held = null; run.end = performance.now() + run.left; run.t = setTimeout(run.over, run.left); say(); } else onward(); }
    function say() { var x = document.getElementById("smore"), b = document.getElementById("sagain"), m = MV[i], k = m && m.st === "ok" && s > 0 && span(m, s).go;
      var w = document.getElementById("srew"), f = reel(); w.hidden = !f; body.classList.toggle("reel", !calm && (d.plays || []).indexOf(i) >= 0); w.textContent = L.slideFromStart;
      if (f) { x.textContent = film ? L.slidePlaying : s < clicks(i) || run ? L.slidePaused : ""; b.hidden = !film && s >= clicks(i) && !run; b.disabled = false; b.textContent = film ? L.slidePause : L.slidePlay; return; }
      if (x) x.textContent = run && run.go ? L.slideWatch : s < clicks(i) ? L.slideMore : "";
      if (b) { b.hidden = !k; b.disabled = !!run; b.textContent = calm ? L.slideMoving : L.slideAgain; } }
    function stop() { if (!run) return; clearTimeout(run.t); run.as.forEach(function (a) { a.cancel(); }); run = null; document.getElementById("snext").classList.remove("busy"); }
    function hide() { stage.hidden = true; stage.textContent = ""; }
    function done(m) { // the movement is over, or she pressed Next to jump to its end
      stop(); rest(m, s); say();
      var at = s, on = i; (function off() { if (run || stage.hidden || s !== at || i !== on || !body.isConnected) return; if (img.complete && img.naturalWidth) hide(); else setTimeout(off, 60); })();
    }
    function play(asked) { // the movement of click s on slide i
      var m = layersOf(i); if (!m || m.st === "bad" || s < 1 || (calm && !asked)) return false;
      if (m.st === "wait") { // she was quicker than the pictures: hold the slide as it was for a moment
        var nx = document.getElementById("snext"), here = run = { as: [], t: setTimeout(function () { if (run === here) { film = false; stop(); img.src = pic(i, s); say(); } }, 4000), hold: true };
        nx.classList.add("busy"); m.then.push(function () { if (run !== here || !body.isConnected) return; stop(); img.src = pic(i, s); play(asked); say(); }); return true;
      }
      var o = span(m, s), as = [];
      rest(m, s - 1); stage.textContent = ""; m.ls.forEach(function (l) { stage.appendChild(l.e); }); stage.hidden = false; document.getElementById("sfail").hidden = true;
      m.ls.forEach(function (l) { l.fx.forEach(function (e) { if (e.c !== s) return;
        as.push(l.e.animate(e.k === "move" ? path(l, e) : e.k === "in" ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { delay: e.t, duration: Math.max(1, e.d), fill: "forwards" })); }); });
      var over = function () { if (body.isConnected) { done(m); after(); } };
      run = { as: as, go: o.go, m: m, over: over, end: performance.now() + o.ms + 60, t: setTimeout(over, o.ms + 60) };
      return true;
    }
    wire("sagain", function () { if (reel()) return film ? pause() : resume(); if (run) return; play(true); say(); });
    wire("srew", function () { clearTimeout(ft); s = 0; film = true; show(false); ft = setTimeout(onward, 600); });
    document.addEventListener("visibilitychange", function vis() { if (!body.isConnected) return document.removeEventListener("visibilitychange", vis); if (document.hidden && film) pause(); });
    function show(moved) {
      clearTimeout(ft); stop(); hide(); T.cur().i = i; tries = 0;
      document.getElementById("sfail").hidden = true; img.hidden = false;
      var more = s < clicks(i);
      if (!(step && play()) || !run.hold) img.src = pic(i, s); img.alt = fmt(L.slideOf, { i: i, n: d.n }) + ": " + d.title;
      document.getElementById("scount").textContent = fmt(L.slideOf, { i: i, n: d.n });
      document.getElementById("sbar").innerHTML = '<b>' + h(d.title) + '</b> · ' + h(fmt(L.slideOf, { i: i, n: d.n }));
      document.getElementById("sline").style.width = Math.round(100 * i / d.n) + "%";
      document.getElementById("sprev").disabled = i <= 1 && s === 0;
      var nx = document.getElementById("snext"); nx.textContent = i >= d.n && !more ? L.finish : L.next;
      if (more) pre.src = pic(i, s + 1); else if (i < d.n) pre.src = pic(i + 1, 0);
      var m = layersOf(i, moved); if (m && m.st === "wait") m.then.push(function () { if (body.isConnected) say(); }); layersOf(i + 1); say();
      // v25: v is every slide she has opened so far (S1L.seen), so the newest place in the queue carries them all, even if she steps
      // back before it saves. A slide skipped with All slides (or End) does not count, and counts as soon as she opens it.
      if (moved) push({ op: "slide", deck: deck, i: i, v: S1L.seen.add(S1L.seen.of(LS().s[deck], d.n), i) });
    }
    img.onload = function () { img.hidden = false; var f = document.getElementById("sfail"); if (f) f.hidden = true; }; // v18: a picture can finish loading after she has left the slide set
    img.onerror = function () { var f = document.getElementById("sfail"); if (!f || !stage.hidden) return; img.hidden = true; f.hidden = false; };
    wire("sretry", function () { tries++; document.getElementById("sfail").hidden = true; img.hidden = false; img.src = pic(i, s) + "?r=" + tries + Date.now().toString(36); });
    function go(k) { if (k > d.n) { flush(); return topic(t.id); } if (k < 1) return; i = k; s = 0; open(); }
    function next() {
      if (film && reel()) { if (run) done(run.m); if (s < clicks(i)) return onward(); film = false; return say(); } // it is playing by itself: on to its next part
      if (run && (run.go || run.held)) return done(run.m); // Next while something is moving: jump to the end of that movement
      if (s < clicks(i)) { s++; step = true; show(false); step = false; } else go(i + 1); }
    function prev() { film = false; if (s > 0) { s--; show(false); } else if (i > 1) { i--; s = clicks(i); show(true); } } // back to a slide: as she left it, all shown
    wire("sprev", prev);
    wire("snext", next);
    SCR = body; wire("sfull", function () { big(!BIG); });
    // v20: All slides. Each small picture is the slide as she meets it with Next: a slide with click reveals shows its
    // before-any-click picture (NN-0), so the grid never shows an answer; a jump opens the slide with nothing revealed yet
    var PICK = false;
    function pick(on) {
      if (on) { clearTimeout(ft); film = false; say(); }
      if (on && run) { if (run.m) done(run.m); else { stop(); img.src = pic(i, s); say(); } }
      PICK = on; body.classList.toggle("picking", on);
      var p = document.getElementById("spick"), g = document.getElementById("sgrid"), a = document.getElementById("sall");
      p.hidden = !on; a.setAttribute("aria-expanded", on ? "true" : "false");
      if (!on) { a.focus(); return; }
      document.getElementById("spback").textContent = fmt(L.pickBack, { i: i });
      var html = "";
      for (var j = 1; j <= d.n; j++) html += '<button type="button" class="sthumb' + (j === i ? ' cur" aria-current="true' : '') + '" data-k="' + j + '"><img loading="lazy" alt="" src="' + h(slideUrl(deck, j, clicks(j) ? 0 : null)) + '"><span class="sn">' + h(fmt(L.pickOne, { i: j })) + '</span>' + (j === i ? '<em>' + h(L.pickHere) + '</em>' : '') + '</button>';
      g.innerHTML = html;
      g.querySelectorAll(".sthumb").forEach(function (b) { b.onclick = function () { var k = +b.dataset.k; pick(false); go(k); }; });
      var c = g.querySelector(".cur"); if (c) { g.scrollTop = Math.max(0, c.offsetTop - (g.clientHeight - c.offsetHeight) / 2); c.focus({ preventScroll: true }); }
    }
    wire("sall", function () { pick(!PICK); });
    wire("spback", function () { pick(false); });
    KEY = function (ev) {
      if (PICK) { if (ev.key === "Escape") { ev.preventDefault(); pick(false); } return; } // while the grid is open the keys belong to it
      if (ev.key === "Escape" && BIG) { ev.preventDefault(); big(false); return; }
      if (ev.key === "ArrowRight" || ev.key === "PageDown") { ev.preventDefault(); if (i < d.n || s < clicks(i) || run) next(); } else if (ev.key === "ArrowLeft" || ev.key === "PageUp") { ev.preventDefault(); prev(); }
      else if (ev.key === "Home") { ev.preventDefault(); go(1); } else if (ev.key === "End") { ev.preventDefault(); go(d.n); }
    };
    open();
  }

  // ---- an activity, played inside this page so its score comes back ----
  var MSG = null;
  // v17: Full screen keeps the activity INSIDE this page (it fills the window), so its score still comes back. It never opens a separate tab.
  // v18: slide sets use the same Full screen. SCR is the screen it applies to; its button is #afull (activity) or #sfull (slides).
  var BIG = false, wentFS = false, SCR = null;
  function big(on) {
    BIG = on; if (SCR) SCR.classList.toggle("big", on);
    var b = SCR && SCR.querySelector("#afull,#sfull"); if (b) { b.textContent = on ? L.exitFull : L.fullWindow; b.setAttribute("aria-pressed", on ? "true" : "false"); }
    if (on && !document.fullscreenElement && document.documentElement.requestFullscreen) { try { document.documentElement.requestFullscreen().then(function () { wentFS = true; }, function () {}); } catch (x) {} }
    if (!on && wentFS && document.fullscreenElement && document.exitFullscreen) { wentFS = false; document.exitFullscreen().catch(function () {}); }
  }
  function unBig() { BIG = false; if (wentFS && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); wentFS = false; }
  document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement && wentFS) { wentFS = false; if (BIG) big(false); } }); // Esc leaves full screen: the page follows
  window.addEventListener("message", function (e) { if (MSG) MSG(e); });
  function activity(aid) {
    var A = actOf(aid); if (!A || !isOpen(A.t.id)) return T.home();
    var t = A.t, a = A.a, url = actUrl(a, true), waitU = null, readyT = null, ready = false, sentAt = false;
    if (T.cur().screen !== "activity") unBig(); // full screen carries over only when the activity's own Next opens the next one
    T.at({ screen: "activity", act: aid });
    var body = el('<div class="actscr">' + job(a.scored ? L.actJob : L.actJobDone, L.actHelp) + '<div class="actbar"><span class="status" id="asave" role="status"></span>' + (a.scored ? '' : '<button class="btn sm" id="afin">' + h(L.actFinished) + '</button>') + '<button class="btn sm ghost" id="afull" aria-pressed="false">' + h(L.fullWindow) + '</button></div><div class="actframe"><iframe id="aframe" title="' + h(a.title) + '" allow="fullscreen; autoplay" src="' + h(url) + '"></iframe><div class="afail card" id="afail" hidden><p>' + h(L.loadFail) + '</p><div class="actions"><button class="btn" id="aretry">' + h(L.tryAgain) + '</button></div></div></div><div class="actions"><button class="btn ghost" id="aback">' + h(L.back) + '</button></div></div>');
    T.shell(crumb(t, a.title), body); wireCrumb(t); wireHelp();
    var frame = document.getElementById("aframe");
    function status() {
      var x = document.getElementById("asave"); if (!x) return;
      var e = LS().a[aid];
      if (waitU && waiting(waitU)) { x.className = "status now"; x.textContent = qBusy || !(onQ && onQ.failed) ? L.actSaving : L.actRetry; return; }
      if (waitU && e) { x.className = "status done"; x.textContent = a.scored && e[3] ? fmt(L.actSaved, { s: e[2], m: e[3] }) : L.actSavedDone; return; }
      x.className = "status"; x.textContent = a.scored ? L.actWait : ""; // v14: a no-score activity has no score to save
    }
    onQ = function (failed) { onQ.failed = !!failed; if (T.cur().screen === "activity" && T.cur().act === aid) status(); };
    function armLoad() { clearTimeout(readyT); ready = false; readyT = setTimeout(function () { if (!ready && document.getElementById("afail")) document.getElementById("afail").hidden = false; }, 8000); }
    MSG = function (e) {
      if (T.cur().screen !== "activity" || T.cur().act !== aid) return;
      if (e.source !== frame.contentWindow || e.origin !== ORIGIN) return; // only this activity, from GitHub Pages
      var m = e.data; if (!m || m.t !== "s1act" || m.v !== 1) return;
      if (m.kind === "back") { topic(t.id); return; } // the activity's own "Back to HQ": the topic page is the HQ here
      if (!ownPage(m.path)) { // v16: the activity's own "Next" button opened another activity of the set inside this frame
        var B = actByPath(m.path); if (!B || B.a.id === aid || !isOpen(B.t.id)) return; // not one of ours: it never scores this activity
        if (m.kind === "ready") activity(B.a.id); // open it properly, so its screen, status and score are its own (it always says ready before it can finish)
        return;
      }
      if (m.kind === "ready") { ready = true; clearTimeout(readyT); document.getElementById("afail").hidden = true; if (!sentAt) { sentAt = true; push({ op: "at", id: aid }); } return; }
      if (m.kind === "finish") {
        if (!a.scored) { waitU = push({ op: "finish", id: aid, s: 0, m: 0 }); finBtn(); return status(); }
        var mx = Math.round(Number(m.max)), sc = Math.round(Number(m.score));
        if (!(mx > 0) || !isFinite(sc)) return; if (mx > 5000) return; sc = Math.min(Math.max(0, sc), mx);
        waitU = push({ op: "finish", id: aid, s: sc, m: mx }); status();
      }
    };
    function ownPage(p) { var want = "/" + a.path; try { p = decodeURIComponent(String(p || "")); } catch (x) { return false; } return p.length >= want.length && p.slice(-want.length) === want; }
    function finBtn() { var b = document.getElementById("afin"); if (b) { b.disabled = true; } }
    wire("afin", function () { waitU = push({ op: "finish", id: aid, s: 0, m: 0 }); finBtn(); status(); });
    wire("aretry", function () { document.getElementById("afail").hidden = true; armLoad(); frame.src = url + "&r=" + Date.now().toString(36); });
    wire("aback", function () { topic(t.id); });
    SCR = body; wire("afull", function () { big(!BIG); });
    if (BIG) big(true);
    armLoad(); status();
  }

  // ---- How did this topic go? ----
  function check(id) {
    var t = LT(id); if (!t || !isOpen(id)) return T.home();
    T.at({ screen: "check", topic: id }); onQ = null;
    var E = (me().checks || {})[id], r = E ? E.r.slice() : t.parts.map(function () { return 0; }), MAX = 500;
    var rows = t.parts.map(function (p, k) { return '<div class="erow" data-k="' + k + '"><div class="et">' + h(p) + '</div><div class="eopts" role="radiogroup" aria-label="' + h(p) + '">' + S1L.rate.map(function (w, j) { return '<button type="button" class="tog" role="radio" data-v="' + (j + 1) + '" aria-checked="false">' + h(w) + '</button>'; }).join("") + '</div></div>'; }).join("");
    var body = el('<div class="evalf" style="max-width:860px">' + job(L.evalJob, L.evalHelp) + '<div class="card"><h2>' + h(fmt(L.evalHead, { t: t.title })) + '</h2><div class="erows">' + rows + '</div><div class="lead">' + h(L.evalBox) + '</div><textarea id="ec" maxlength="' + MAX + '" placeholder="' + h(L.evalPh) + '"></textarea><div class="help" id="eleft"></div><div class="err" id="eerr"></div><div class="actions"><button class="btn" id="esend">' + h(L.evalSend) + '</button><button class="btn ghost" id="eback">' + h(L.back) + '</button></div></div></div>');
    T.shell(crumb(t, L.partEval), body); wireCrumb(t); wireHelp();
    var ta = document.getElementById("ec"); ta.value = E ? E.c || "" : "";
    function left() { document.getElementById("eleft").textContent = fmt(L.evalLeft, { n: MAX - ta.value.length }); }
    function paint() { body.querySelectorAll(".erow").forEach(function (row) { var k = +row.dataset.k; row.classList.toggle("miss", false); row.querySelectorAll(".tog").forEach(function (b) { var on = +b.dataset.v === r[k]; b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false"); }); }); }
    body.querySelectorAll(".erow").forEach(function (row) { var k = +row.dataset.k; row.querySelectorAll(".tog").forEach(function (b) { b.onclick = function () { r[k] = +b.dataset.v; paint(); if (r.every(Boolean)) document.getElementById("eerr").textContent = ""; }; }); });
    ta.oninput = left; left(); paint();
    wire("eback", function () { topic(id); });
    wire("esend", function () {
      var b = document.getElementById("esend"), err = document.getElementById("eerr");
      if (!r.every(Boolean)) { err.textContent = L.evalNeed; body.querySelectorAll(".erow").forEach(function (row) { row.classList.toggle("miss", !r[+row.dataset.k]); }); var first = body.querySelector(".erow.miss"); if (first && first.scrollIntoView) first.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      b.disabled = true;
      T.call("apiCheck", { topic: id, r: r, c: ta.value }, { save: true }).then(function (res) {
        if (!me().checks) me().checks = {}; me().checks[id] = res.e; checkDone(id);
      }, function (e) { b.disabled = false; if (e.code === "no-rating") err.textContent = L.evalNeed; });
    });
  }
  function checkDone(id) {
    var t = LT(id); T.at({ screen: "checkdone", topic: id });
    var body = el('<div style="max-width:760px">' + job(L.evalDoneJob, L.evalHelp) + '<div class="card done-card"><h2>' + h(L.evalDoneH) + '</h2><p>' + h(L.evalDoneP) + '</p><div class="actions"><button class="btn" id="eback">' + h(L.back) + '</button><button class="btn ghost" id="eagain">' + h(L.evalChange) + '</button></div></div></div>');
    T.shell(crumb(t, L.partEval), body); wireCrumb(t); wireHelp();
    wire("eback", function () { topic(id); }); wire("eagain", function () { check(id); });
  }
  return { topic: topic, slides: slides, activity: activity, check: check, start: start, flush: flush, tileLine: tileLine, tileMeta: tileMeta, examSum: examSum, queue: qLoad, base: function () { return BASE; } };
})();
