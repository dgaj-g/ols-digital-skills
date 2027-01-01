/* OLS KS3 Digital Technology — app core.
   One codebase, two homes: on the Apps-Script-served page window.OLS_TRANSPORT
   routes calls through google.script.run; on localhost/github.io it is absent and
   dev-server.js provides a localStorage-backed FakeServer (see ARCHITECTURE.md §7). */
(function (global) {
  'use strict';

  var App = global.App = {};

  /* ---------------- tiny helpers ---------------- */
  function $(sel) { return document.querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  App.$ = $; App.esc = esc;
  /* Resolve a repo-relative asset path. On the Apps-Script-served page the
     assembler injects OLS_ASSET_BASE (absolute github.io) because relative
     paths break under the googleusercontent origin. */
  App.asset = function (path) { return (global.OLS_ASSET_BASE || '') + path; };

  App.state = {
    email: '', name: '', codename: '', classCode: '', year: 'j1',
    man: null, me: null, locks: {}, lb: null, team: null, absence: [], kit: null,
    xp: 0, contentVersion: '', preview: false,
    showRealName: false,   // DFM 226 — her own screen's codename toggle
    lesson: null, chunkIdx: 0, catchup: false, pendingMin: 0,
    localKeys: null   // this lesson's answer key, fetched at open (rule 97: instant marking)
  };

  /* ---------------- boot params (sandboxed iframe: use OLS_BOOT, never location) */
  App.classCode = function () {
    var boot = global.OLS_BOOT;
    if (boot && boot.classCode) return String(boot.classCode);
    try { var q = new URLSearchParams(location.search).get('class'); if (q) return q; } catch (e) {}
    try { return localStorage.getItem('ks3dt-class') || ''; } catch (e) { return ''; }
  };
  App.baseUrl = function () {
    var boot = global.OLS_BOOT;
    if (boot && boot.baseUrl) return String(boot.baseUrl);
    return location.origin + location.pathname;
  };
  App.classLink = function (name) { return App.baseUrl() + '?class=' + encodeURIComponent(name); };

  /* ---------------- transport (centralised catch: every call is safe) -------- */
  var _T = null;
  function pickTransport() {
    if (global.OLS_TRANSPORT && typeof global.OLS_TRANSPORT.call === 'function') {
      App.state.preview = false;
      return global.OLS_TRANSPORT;
    }
    App.state.preview = true;
    return global.OLS_DEV_SERVER;
  }
  /* Progress-save indicator (Damien, 22 Jul): pupils must SEE saving happen.
     Amber "Saving…" while any progress write is in flight or queued; green
     "Saved" once the server has acked and the outbox is empty. */
  var SAVE_ACTIONS = { saveEvent: 1, submitExit: 1, submitBaseline: 1, catchup: 1 };
  App.saveStatus = function (state) {
    var chip = $('#save-chip');
    if (!chip) return;
    chip.hidden = false;
    chip.className = 'save-chip ' + state;
    chip.innerHTML = state === 'saving' ? 'Saving&hellip;' : 'Saved &#10003;';
  };

  App.call = function (action, params) {
    if (!_T) _T = pickTransport();
    if (!_T || typeof _T.call !== 'function') {
      console.error('[App.call] no transport available');
      return Promise.resolve({ ok: false, error: 'no-transport' });
    }
    var isSave = SAVE_ACTIONS[action] === 1;
    if (isSave) App.saveStatus('saving');
    stampRun(action, params);
    var p = Object.assign({ action: action, classCode: App.state.classCode }, params || {});
    return _T.call(p).then(function (r) {
      // green only when THIS write succeeded and nothing is still queued
      if (isSave && r && r.ok && outboxRead().length === 0 && !pendingDraft && !finishing()) App.saveStatus('saved');
      if (r && r.error === 'restarted') onRestarted(params || {});
      return r;
    }).catch(function (err) {
      console.error('[App.call ' + action + ']', err);
      return { ok: false, error: 'transport', message: String(err && err.message || err) };
    });
  };

  /* ---------------- which run a save belongs to (rules 413 and 414, 27 Dec 2026)
     A lesson can go back to the start while a pupil is still in it, or while a
     save from her last visit is still queued on this computer. Every save says
     which run it was made in (rs = the reset stamp in force when she opened the
     lesson), so the server can turn away work from a run that has been wiped. */
  var RUN_ACTIONS = { saveEvent: 1, submitExit: 1, submitBaseline: 1, catchup: 1, recapAnswer: 1 };
  var goneRuns = {};       // lesson number -> the last run the server said was wiped
  var restartSeen = {};    // lesson number -> this computer's time when we were told
  function clientMinF_() { return (Date.now() - 1767225600000) / 60000; }
  function openLessonIs(p) {
    var le = App.state.lessonEntry;
    return !!(le && p && (p.lessonNum != null ? String(p.lessonNum) === String(le.num) : p.lessonId === le.id));
  }
  function stampRun(action, p) {
    if (RUN_ACTIONS[action] === 1 && p && p.rs == null && openLessonIs(p)) p.rs = Number(App.state.runAt || 0);
  }
  function stampDraft(lessonNum, draft) {
    if (draft && typeof draft === 'object' && openLessonIs({ lessonNum: lessonNum })) draft.r = Number(App.state.runAt || 0);
  }
  function entryFor(p) {
    var hit = null;
    ((App.state.man && App.state.man.lessons) || []).forEach(function (l) {
      if (p.lessonNum != null ? String(l.num) === String(p.lessonNum) : l.id === p.lessonId) hit = l;
    });
    return hit;
  }
  function lessonName(le) { return le && !le.side ? 'Lesson ' + le.num : 'This side quest'; }
  /* The words are content's (content/themes.json restartWords); {lesson} is the
     lesson's name. The words in the code are only the fallback. */
  function restartWords() { return (App.state.kit || {}).restartWords || {}; }
  function withName(line, name) { return line.replace('{lesson}', name); }
  function runKey() { return 'ks3dt-runs:' + (App.state.email || '_pending') + ':' + (App.state.classCode || ''); }
  /* The server's stamps, turned into this computer's own time. Resume points kept
     on this computer carry its clock, and a school PC's clock can be minutes out.
     Each stamp is turned once, the first time it is seen, and remembered. */
  function readResets(r) {
    var s = App.state, raw = r.resets || {}, seen = {}, out = {}, keep = {};
    try { seen = JSON.parse(localStorage.getItem(runKey()) || '{}') || {}; } catch (e) {}
    Object.keys(raw).forEach(function (num) {
      var at = Number(raw[num] || 0);
      if (!at) return;
      var e = seen[num];
      if (!e || Number(e.s) !== at) e = { s: at, at: r.now == null ? at : at + (clientMinF_() - Number(r.now)) };
      if (restartSeen[num]) e.at = Math.max(Number(e.at), restartSeen[num]);
      out[num] = Number(e.at); keep[num] = e;
    });
    restartSeen = {};
    try { localStorage.setItem(runKey(), JSON.stringify(keep)); } catch (e2) {}
    s.runStamps = raw;
    s.resets = out;
  }
  /* Drop everything this page still holds from a wiped run: the waiting draft, the
     remembered resume point and the queued saves (never one already on its way). */
  function forgetRun(le) {
    var num = String(le.num);
    if (pendingDraft && pendingDraft.lessonNum === num) { pendingDraft = null; clearTimeout(draftTimer); draftTimer = null; draftFirstAt = 0; }
    delete draftMemo[memoKey(num)];
    outboxWrite(outboxRead().filter(function (e, i) {
      var p = e.params || {};
      return (i === 0 && flushing) || RUN_ACTIONS[e.action] !== 1 || !(String(p.lessonNum) === num || p.lessonId === le.id);
    }));
    updateOutboxDot();
  }
  function onRestarted(p) {
    var le = entryFor(p), s = App.state;
    if (!le) return;
    var num = String(le.num), run = Number(p.rs || 0);
    if (goneRuns[num] != null && goneRuns[num] >= run) return;   // already dealt with
    goneRuns[num] = run;
    var inIt = !!s.lesson && s.lessonEntry && String(s.lessonEntry.num) === num;
    if (inIt && Number(s.runAt || 0) !== run) return;            // she has begun the new run
    restartSeen[num] = clientMinF_();
    forgetRun(le);
    if (inIt) {
      s.pendingMin = 0;
      App.toast(withName(restartWords().gone || '{lesson} has been put back to the start by your teacher. Click it to begin.', lessonName(le)), 7000);
      guardToHub();
    } else if (!s.lesson && $('#hub') && !$('#hub').hidden) {
      App.refreshState().then(function (ok) { if (ok && !App.state.lesson && !$('#hub').hidden) renderHub(); });
    }
  }

  /* ---------------- save-resilience outbox (red team #4) ---------------------
     Critical writes queue here; flushed with backoff; cleared only on server ok. */
  /* AUDIT FIX (26 Jul 2026): the queue is keyed to the PUPIL. It used to be one
     shared key, and the server attributes a flushed write to whoever is signed in
     at flush time - so on any shared browser profile pupil A's queued badge, exit
     answers and free-text comment could land on pupil B's record (and first-wins
     would then lock B out of her own exit check). The clearance key below was
     already email-scoped; this one was not. */
  function outboxKey() { return 'ks3dt-outbox:' + (App.state.email || '_pending'); }
  function outboxRead() { try { return JSON.parse(localStorage.getItem(outboxKey()) || '[]'); } catch (e) { return []; } }
  function outboxWrite(q) { try { localStorage.setItem(outboxKey(), JSON.stringify(q)); } catch (e) {} }
  /* V137, 28 Dec 2026 - A FINISH IS NEVER ONLY IN MEMORY. submitExit spreads a class
     out over 5 seconds, so a pupil who clicked Finish and closed the page at once lost
     her finish, her ratings and her comment, and a lesson that ends inside its own page
     never sends them twice. The finish is kept on this computer from the click until the
     server answers. Closing the page sends it there and then; if even that is cut off,
     it goes the next time she opens the platform here. The server keeps the first copy
     only, so sending it twice changes nothing. A finish the server will not take because
     the lesson has been withdrawn since goes back to being kept: it never holds up her
     other saves. Held by qa-finish-close.js. */
  var waitingFinish = {};   // the finishes made on this page that the server has not answered yet
  function finishing() { return Object.keys(waitingFinish).length > 0; }
  function heldKey() { return 'ks3dt-finish:' + (App.state.email || '_pending'); }
  function heldRead() { try { return JSON.parse(localStorage.getItem(heldKey()) || '[]'); } catch (e) { return []; } }
  function heldWrite(q) { try { if (q.length) localStorage.setItem(heldKey(), JSON.stringify(q)); else localStorage.removeItem(heldKey()); } catch (e) {} }
  function sameFinish(a, b) { return a.lessonId === b.lessonId && a.classCode === b.classCode; }
  function keepFinish(p) { heldWrite(heldRead().filter(function (h) { return !sameFinish(h, p); }).concat([p])); }
  function holdFinish(p) { waitingFinish[p.lessonId] = p; keepFinish(p); updateOutboxDot(); }
  function dropFinish(p) { delete waitingFinish[p.lessonId]; heldWrite(heldRead().filter(function (h) { return !sameFinish(h, p); })); updateOutboxDot(); }
  App.sendHeldFinish = function () {   // she is back: whatever was cut off goes into the queue
    var h = heldRead();
    if (!h.length) return;
    heldWrite([]);
    outboxWrite(outboxRead().concat(h.map(function (p) { return { action: 'submitExit', params: p, t: Date.now(), kept: 1 }; })));
  };
  /* Errors a retry can never fix. Everything else keeps retrying with backoff -
     dropping on (say) a momentary 'locked' or 'not-joined' silently threw the
     pupil's work away while the chip still went green. */
  var PERMANENT_ERRORS = { 'store-full': 1, 'sealed': 1, 'unknown-class': 1, 'not-joined': 1, 'bad-request': 1 };
  var flushing = false, backoff = 1000, lostWrite = false;
  App.enqueue = function (action, params) {
    stampRun(action, params);
    /* work from a run that has been wiped is not wanted: never queue it */
    if (RUN_ACTIONS[action] === 1 && params && params.rs != null) {
      var gone = entryFor(params);
      if (gone && goneRuns[String(gone.num)] != null && Number(params.rs) <= goneRuns[String(gone.num)]) { updateOutboxDot(); return; }
    }
    var q = outboxRead();
    q.push({ action: action, params: params, t: Date.now() });
    outboxWrite(q);
    updateOutboxDot();
    App.flushOutbox();
  };
  App.flushOutbox = function () {
    if (flushing) return;
    var q = outboxRead();
    if (!q.length) { updateOutboxDot(); return; }
    flushing = true;
    App.call(q[0].action, q[0].params).then(function (r) {
      flushing = false;
      if (r && r.ok) {
        var q2 = outboxRead(); q2.shift(); outboxWrite(q2);
        backoff = 1000;
        /* V103 (29 Nov live walk): work saved from an earlier visit is sent
           while the hub is already drawn, so the hub showed the side quest as
           Ready and the old XP until a second reload. When the last queued
           write lands and the hub is on screen, fetch the state and redraw. */
        if (!q2.length && !App.state.lesson && $('#hub') && !$('#hub').hidden && App.refreshState) {
          App.refreshState().then(function (ok) {
            if (ok && !App.state.lesson && !$('#hub').hidden) renderHub();
          });
        }
        App.flushOutbox();
      } else if (r && r.error === 'restarted') {
        /* the lesson went back to the start after this was saved: let it go
           quietly, it is not lost work (onRestarted has told her if need be) */
        var qr = outboxRead(); qr.shift(); outboxWrite(qr);
        backoff = 1000;
        App.flushOutbox();
      } else if (r && r.error === 'locked' && q[0].kept) {
        var qk = outboxRead(); qk.shift(); outboxWrite(qk);
        keepFinish(q[0].params);   // tried again the next time she opens the platform
        backoff = 1000;
        App.flushOutbox();
      } else if (r && r.error && PERMANENT_ERRORS[r.error] === 1) {
        // definitive server rejection: retrying can never succeed - drop it
        // rather than hammering forever. AUDIT FIX (26 Jul 2026): this branch
        // used to catch EVERY non-transport error, so a transient state error
        // (a lesson re-locked mid-save, a roster race) silently binned the
        // pupil's work - and the chip still went green because the queue was
        // empty. Now only genuinely permanent errors drop, and a drop is
        // remembered so the chip cannot claim the work was saved.
        var q3 = outboxRead(); q3.shift(); outboxWrite(q3);
        lostWrite = true;
        App.toast(r.error === 'store-full'
          ? 'Saving is full — tell your teacher to check the platform storage.'
          : 'One piece of work could not be saved — tell your teacher.', 6000);
        backoff = 1000;
        App.flushOutbox();
      } else {
        backoff = Math.min(backoff * 2, 30000);
        setTimeout(App.flushOutbox, backoff);
      }
      updateOutboxDot();
    });
  };
  /* V105, 30 Nov 2026 - THE SAVE JAM (a live incident, real classes).
     Every click in a lesson saved her resume point (the draft) straight away,
     so a class of 25 sent several saves a second and the server queue jammed.
     A save that carries nothing but the draft now waits until her clicks pause
     (DRAFT_IDLE_MS), and never longer than DRAFT_MAX_MS: only the newest draft
     is sent. Anything else (XP, a badge, minutes, a codename) still goes at
     once. A save that carries a draft makes older queued drafts for the same
     lesson stale: they are dropped so an old draft can never land last.
     Held by qa-save-jam.js. */
  var DRAFT_IDLE_MS = 2500, DRAFT_MAX_MS = 10000;
  var pendingDraft = null, draftTimer = null, draftFirstAt = 0;
  /* The newest resume point this page has written for each lesson. Leaving and
     coming straight back reads it from here, because the server copy may still
     be on its way (a queued or in-flight save). */
  var draftMemo = {};
  function memoKey(lessonNum) { return (App.state.classCode || '') + ':' + lessonNum; }
  App.draftMemo = function (lessonNum) {
    var d = draftMemo[memoKey(String(lessonNum))];
    if (d == null) return null;
    try { return JSON.parse(d); } catch (e) { return null; }
  };
  function rememberDraft(lessonNum, draft) {
    try { draftMemo[memoKey(String(lessonNum))] = JSON.stringify(draft); } catch (e) {}
  }
  function isDraftOnly(payload) {
    if (!payload || payload.draft == null) return false;
    return payload.detail == null && payload.codename == null && !Number(payload.xp || 0) && !Number(payload.minDelta || 0);
  }
  function dropStaleDrafts(lessonNum) {
    if (pendingDraft && pendingDraft.lessonNum === lessonNum) {
      pendingDraft = null; clearTimeout(draftTimer); draftTimer = null; draftFirstAt = 0;
    }
    var q = outboxRead(), keep = [], changed = false;
    q.forEach(function (e, i) {
      var p = e.params || {};
      // the head of the queue may be in flight: leave it exactly as it is
      if ((i === 0 && flushing) || e.action !== 'saveEvent' || String(p.lessonNum) !== lessonNum || p.draft == null) { keep.push(e); return; }
      changed = true;
      if (isDraftOnly(p)) return;
      delete p.draft; keep.push(e);
    });
    if (changed) outboxWrite(keep);
  }
  /* The one door for a save that must not be lost: sent now, queued in the
     outbox if it fails (only the outbox itself decides what is permanent). */
  App.sendSave = function (payload) {
    payload = payload || {};
    stampDraft(payload.lessonNum, payload.draft);
    if (payload.draft != null) { dropStaleDrafts(String(payload.lessonNum)); rememberDraft(payload.lessonNum, payload.draft); }
    return App.call('saveEvent', payload).then(function (r) {
      if (!r || !r.ok) App.enqueue('saveEvent', payload);
      return r;
    });
  };
  App.queueDraft = function (lessonNum, draft) {
    lessonNum = String(lessonNum);
    if (pendingDraft && pendingDraft.lessonNum !== lessonNum) App.flushDraft();
    stampDraft(lessonNum, draft);
    pendingDraft = { lessonNum: lessonNum, draft: draft };
    rememberDraft(lessonNum, draft);
    var now = Date.now();
    if (!draftFirstAt) draftFirstAt = now;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(App.flushDraft, Math.max(0, Math.min(DRAFT_IDLE_MS, draftFirstAt + DRAFT_MAX_MS - now)));
    App.saveStatus('saving');
  };
  App.flushDraft = function () {
    clearTimeout(draftTimer); draftTimer = null; draftFirstAt = 0;
    var p = pendingDraft;
    if (!p) return Promise.resolve({ ok: true });
    pendingDraft = null;
    var payload = { lessonNum: p.lessonNum, draft: p.draft };
    // minutes ride along now and then, so the teacher's time-on-task stays fresh
    var s = App.state;
    if (s.lesson && !s.review && s.lessonEntry && String(s.lessonEntry.num) === p.lessonNum && s.pendingMin >= 3) {
      payload.minDelta = Math.round(s.pendingMin); s.pendingMin = 0;
    }
    return App.sendSave(payload);
  };
  App.hasPendingDraft = function () { return !!pendingDraft; };
  document.addEventListener('visibilitychange', function () { if (document.hidden) App.flushDraft(); });
  global.addEventListener('pagehide', function () {
    App.flushDraft();
    Object.keys(waitingFinish).forEach(function (id) { App.call('submitExit', waitingFinish[id]); });   // still kept until the server answers
  });

  function updateOutboxDot() {
    // queued writes keep the chip amber; an emptied queue means all saved
    var chip = $('#save-chip');
    if (!chip || chip.hidden) return;
    if (outboxRead().length > 0 || pendingDraft || finishing()) { App.saveStatus('saving'); return; }
    // AUDIT FIX: an empty queue is NOT proof of a save if something was dropped
    if (lostWrite) { chip.hidden = false; chip.className = 'save-chip lost'; chip.innerHTML = 'Not saved &#9888;'; return; }
    App.saveStatus('saved');
  }
  global.addEventListener('online', function () { backoff = 1000; App.flushOutbox(); });

  /* ---------------- content fetch + localStorage cache (red team #9) --------- */
  var CONTENT_BASE = global.OLS_CONTENT_BASE || '../content/';
  function cacheKey(path) { return 'ks3dt-content:' + App.state.contentVersion + ':' + path; }
  App.fetchContent = function (path) {
    try {
      /* No version known yet (the staff panel before its gate check) - never
         read or write the cache: an unversioned key is never purged, so a copy
         stored under it would be served for ever (DFM 189, staff path). */
      var hit = App.state.contentVersion ? localStorage.getItem(cacheKey(path)) : null;
      if (hit) return Promise.resolve(JSON.parse(hit));
    } catch (e) {}
    /* THE VERSION GOES IN THE URL, and this is the half of DFM 189 that was
       never closed. That rule fixed the localStorage key: a new contentVersion
       means a new key, so a stale lesson can no longer be served out of it.
       Underneath it, GitHub Pages sends `cache-control: max-age=600`, so for ten
       minutes the BROWSER'S OWN HTTP cache answers this fetch without asking
       Pages at all — and the stale body it returns was then written into
       localStorage under the NEW key. The old content got laundered into the new
       version's slot and stayed there for good, because purgeOldContent only
       removes entries whose version DIFFERS.
       That is exactly what he hit on 17 Aug: Pages was serving the new lesson,
       the server was reporting the new version, a private window (empty HTTP
       cache) showed the new wording, and his ordinary tab kept the old one
       through repeated hard refreshes.
       Putting the version in the query string makes the URL change when the
       content changes, so a new version can never be answered from a cache of
       the old one — while a repeat load of the SAME version still comes from
       cache, which is what keeps a C2k machine quick. */
    var url = CONTENT_BASE + path + (App.state.contentVersion ? '?v=' + encodeURIComponent(App.state.contentVersion) : '');
    return fetch(url, { cache: 'default' }).then(function (r) {
      if (!r.ok) throw new Error('content ' + path + ' HTTP ' + r.status);
      return r.text();
    }).then(function (text) {
      try { if (App.state.contentVersion) localStorage.setItem(cacheKey(path), text); } catch (e) {}
      return JSON.parse(text);
    }).catch(function (err) {
      // wifi blip: last-resort stale read from ANY cached version
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && k.indexOf('ks3dt-content:') === 0 && k.slice(k.indexOf(':', 14) + 1) === path) {
            return JSON.parse(localStorage.getItem(k));
          }
        }
      } catch (e) {}
      throw err;
    });
  };
  function purgeOldContent() {
    try {
      var dead = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('ks3dt-content:') === 0 && k.indexOf('ks3dt-content:' + App.state.contentVersion + ':') !== 0) dead.push(k);
      }
      dead.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }

  /* The staff gate learns the version from its passcode check (no pupil boot
     ran): adopt it, drop every cached copy from another version. */
  App.setContentVersion = function (v) {
    v = String(v || '');
    if (!v || v === App.state.contentVersion) return;
    App.state.contentVersion = v;
    purgeOldContent();
  };

  /* ---------------- boot ---------------- */
  /* static starfield: drawn once (no animation loop — old C2k machines), the
     aurora's slow CSS drift supplies the life. Parameterised so Agent Kit
     themes can restyle it (density / base colour / accent colour / ratio). */
  var STAR_DEFAULTS = { density: 9000, base: '#CFE0FF', accent: '#FFD84D', ratio: 0.12 };
  var starParams = Object.assign({}, STAR_DEFAULTS);
  var drawStars = null;
  function initStars() {
    var c = document.getElementById('stars');
    if (!c || !c.getContext) return;
    drawStars = function () {
      var w = c.width = global.innerWidth, h = c.height = global.innerHeight;
      var ctx = c.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      var n = Math.floor((w * h) / starParams.density);
      for (var i = 0; i < n; i++) {
        var r = Math.random() * 1.3 + 0.3;
        ctx.globalAlpha = 0.2 + Math.random() * 0.55;
        ctx.fillStyle = Math.random() < starParams.ratio ? starParams.accent : starParams.base;
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, r, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    drawStars();
    var t;
    global.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(drawStars, 200); });
  }
  App.setStars = function (p) {
    starParams = Object.assign({}, STAR_DEFAULTS, p || {});
    if (drawStars) drawStars();
  };

  /* ---------------- Agent Kit: apply equipped theme + insignia --------------
     Cosmetic layer over the SHELL only — lesson reading surfaces are untouched
     (they use the fixed light-card palette). Vars come from content/themes.json
     and land as custom-property overrides on :root; the previous theme's
     overrides are removed first so switching back to default is exact. */
  var appliedVars = [];
  function kitTheme_(id) {
    var reg = App.state.kit;
    var th = null;
    if (reg && id) (reg.themes || []).forEach(function (t) { if (String(t.id) === String(id)) th = t; });
    return th;
  }
  function kitInsignia_(id) {
    var reg = App.state.kit;
    var g = null;
    if (reg && id) (reg.insignia || []).forEach(function (x) { if (String(x.id) === String(id)) g = x; });
    return g;
  }
  /* HIS K21 RULING, 17 Aug 2026, on the first cut of these effects: "the line
     through the screen is dreadful looking and needs removed... the vertical
     line that moves from left to right in the firewall skin is way too
     distracting. when i said that i wanted animation, i meant just way more
     gentle, subtle animation in the background, as if the whole wallpaper was
     gently pulsing, and the little stars gently move around the screen... The
     goal is to have them be distinctive, ethereal, calm and beautiful and
     ANIMATED."
     THE LAW THAT COMES OUT OF IT: ambient motion is ATMOSPHERE, never an EVENT.
     Nothing with a hard edge travels across the view — a line crossing the
     screen reads as something happening, and something happening takes the
     attention the lesson needs. What is left is light blooming and fading,
     particles drifting, and the wallpaper itself breathing.
     `wash()` is that breathing, and EVERY J2/J3 look carries it, so the calm is
     the shared floor and the per-look part is only its flavour. */
  function wash() { return '<span class="fx-wash"></span>'; }
  function motes(cls, n) {
    var s = '';
    for (var i = 1; i <= n; i++) s += '<span class="' + cls + ' m' + i + '"></span>';
    return s;
  }
  function syncFxLayer(fx) {
    var old = document.getElementById('fx-layer');
    if (old) old.remove();
    if (!fx) return;
    var d = document.createElement('div');
    d.id = 'fx-layer';
    d.className = 'fx-' + fx;
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = FX_PARTS[fx] || '';
    document.body.appendChild(d);
  }
  /* ---------------- the ambient layer, one look at a time ----------------
     DAMIEN, 16 Aug 2026 (K17d), after sitting both new lessons: "barely any
     difference in them and, worse, hardly a shred of animation, which is
     something i really wanted the j2 and j3 interfaces to have" — and, of his
     level-2 unlocks, "the colours are pretty dull."
     He was right on the built registry as well as on his screen: Firewall and
     Cutting Room carried NO fx at all, and each year's level-2 look reused its
     own default's effect, so an unlock animated exactly like the thing it
     replaced. Every J2/J3 look now has its OWN motion, and the two J1 effects
     are untouched — J1 is locked (DFM 176) and its two entries below are the
     same markup they have always been.
     House rule for every entry here: transform and opacity only (the compositor
     rule the comets set), nothing that can be read as a control, and every part
     is held still by the reduced-motion block in style.css. */
  var FX_PARTS = {
    /* --- J1, unchanged and untouchable --- */
    comets: '<span class="fx-comet c1"></span><span class="fx-comet c2"></span><span class="fx-comet c3"></span>',
    aurora: '<span class="fx-band"></span>',
    /* --- J2 --- */
    embers: wash() + (function () {
      var s = '';
      for (var i = 1; i <= 12; i++) s += '<span class="fx-ember e' + i + '"></span>';
      return s + '<span class="fx-forge"></span>';
    })(),
    copperglow: wash() + '<span class="fx-bloom b1"></span><span class="fx-bloom b2"></span>' +
      motes('fx-glint', 7),
    guardveil: wash() + '<span class="fx-veil"></span>' + motes('fx-glint', 6),
    /* --- J3 --- */
    spotlight: wash() + '<span class="fx-beam"></span>' + motes('fx-mote', 6) + '<span class="fx-house"></span>',
    flashbulbs: wash() + '<span class="fx-marquee"></span>' +
      '<span class="fx-flash f1"></span><span class="fx-flash f2"></span><span class="fx-flash f3"></span>' +
      motes('fx-mote', 6),
    silverdust: wash() + '<span class="fx-sheen"></span>' + motes('fx-dust', 9),
    /* --- the two level-3 unlocks, landing with each year's Lesson 2 --- */
    blueprint: wash() + '<span class="fx-draft"></span>' + motes('fx-glint', 8),
    greenroom: wash() + '<span class="fx-lamp"></span>' + motes('fx-mote', 8),
    /* --- levels 4 and 5, landing with each year's Lesson 4 (K42h, 14 Sep 2026).
       Same law as every look above: light that blooms and fades, particles
       that drift, the wallpaper breathing — nothing with an edge travelling
       across the view (K21), and every layer built to be SEEN (K22, measured by
       qa-fx-motion on the registry's own list). --- */
    patina: wash() + '<span class="fx-sheen"></span><span class="fx-bloom b1"></span>' + motes('fx-glint', 7),
    whiteheat: wash() + '<span class="fx-forge"></span><span class="fx-bloom b1"></span>' + motes('fx-spark', 9),
    suite: wash() + '<span class="fx-bloom b1"></span><span class="fx-bloom b2"></span><span class="fx-house"></span>' + motes('fx-mote', 6),
    backlot: wash() + '<span class="fx-lamp"></span><span class="fx-veil"></span>' + motes('fx-dust', 9)
  };
  /* ---------------- the DEFAULT look is the YEAR's, not J1's ----------------
     DAMIEN, 14 Aug 2026 (DFM 224b): "Each Year group must have it's own
     distinctive background colour. A soft animation would be great as well."
     Ruled to two worlds on 15 Aug (K11a): J2 opens on The Workbench, J3 on The
     Screening Room, J1's night sky untouched.
     A pupil record stores '' for "I have not chosen a look", and until now ''
     meant J1's midnight everywhere — which is exactly why a J2 girl was opening
     into another year's world. So '' RESOLVES here, in one place, and every
     reader downstream (the painter, the wardrobe's Equipped mark, the equip
     itself) asks this function rather than naming a theme.
     WHY THIS IS SAFE FOR J1, and it is the risky half: today a pupil on ''
     receives NO theme object and the stylesheet's own :root values paint the
     screen; now she receives midnight by name. Those are the same screen only
     because midnight overrides no custom properties and its starfield equals
     STAR_DEFAULTS — which is asserted in rendered pixels by qa-j1-unchanged.js
     and value-for-value by qa-year-worlds.js, never assumed. */
  var YEAR_DEFAULT_THEME = { 'j1': 'midnight', 'j2': 'workbench', 'j3': 'screeningroom' };
  App.defaultThemeId = function (year) {
    var y = String(year || (App.state && App.state.year) || 'j1');
    return YEAR_DEFAULT_THEME[y] || YEAR_DEFAULT_THEME.j1;
  };
  App.applyKit = function () {
    var s = App.state;
    var root = document.documentElement;
    appliedVars.forEach(function (v) { root.style.removeProperty(v); });
    appliedVars = [];
    var theme = kitTheme_((s.me && s.me.th) || App.defaultThemeId());
    var vars = (theme && theme.vars) || {};
    Object.keys(vars).forEach(function (k) {
      if (k.indexOf('--') !== 0) return; // custom properties only
      root.style.setProperty(k, String(vars[k]));
      appliedVars.push(k);
    });
    App.setStars(theme && theme.stars);
    /* "and the little stars gently move around the screen" — his own example of
       what he meant (K21). The starfield is one canvas, so it drifts as a whole:
       a few pixels over half a minute, which reads as the sky breathing rather
       than as anything moving. J1's canvas is PIXEL-PINNED by qa-j1-unchanged
       and gets no drift at all — the flag lives on the year's own looks. */
    var stars = document.getElementById('stars');
    if (stars) stars.classList.toggle('is-drifting', !!(theme && theme.drift));
    syncFxLayer(theme && theme.fx ? String(theme.fx) : '');
    var ins = kitInsignia_(s.me && s.me.fx);
    var el = $('#agent-insignia');
    if (el) { el.hidden = !ins; el.textContent = ins ? String(ins.glyph) : ''; }
  };
  /* DAMIEN, 3 Aug 2026 - "once earned, always hers." The Agent Kit unlocks from
     the HIGHEST XP she has ever reached, not her current total, so a teacher
     pressing Start again on an earlier lesson can never take back a costume she
     genuinely earned. Her RANK and her XP number still show the truth about her
     current work; only the wardrobe is permanent. The server keeps `mx` and
     validates against it too, so this is not merely a client courtesy. */
  App.everXp = function () {
    var s = App.state;
    return Math.max(Number(s.xp) || 0, Number(s.me && s.me.mx) || 0);
  };
  /* ---------------- the year's own view of the kit registry ----------------
     HIS K1 RULING, 14 Aug 2026: J2 and J3 must not inherit J1's agent fiction,
     its rank names or its wardrobe. One registry file still holds everything —
     adding a look is still a git push, no redeploy — but each year reads only
     its own slice of it: its rank ladder, the looks tagged for it, and its own
     kit NAME and explainer.
     Resolved ONCE here, at load, so every reader downstream (the clearance pop,
     the kit modal, the theme painter) is untouched and J1 renders exactly as it
     did. The server does the identical filtering in apiSetKit, so this is a
     convenience for her screen and never the security boundary.
     THE LEGACY READS ARE DELIBERATE (rule 42/35 family — never strand a pupil):
     a browser holding a themes.json cached from before this change has no
     clearancesByYear and no year tags, and localStorage survives a reload
     (DFM 189), so the old `clearances` key is still honoured and a look that
     names no year is treated as J1's. And if filtering ever leaves her with
     nothing to wear, midnight is put back — an empty wardrobe is a broken
     screen, not a rule. */
  App.resolveKit = function (reg, year) {
    if (!reg) return reg;
    var y = String(year || 'j1');
    var out = {}, k;
    for (k in reg) if (Object.prototype.hasOwnProperty.call(reg, k)) out[k] = reg[k];
    var by = reg.clearancesByYear;
    out.clearances = (by && by[y]) || (by && by.j1) || reg.clearances || [];
    var mine = function (item) {
      var t = item && item.year;
      return t == null ? (y === 'j1') : (t === 'all' || String(t) === y);
    };
    out.themes = (reg.themes || []).filter(mine);
    out.insignia = (reg.insignia || []).filter(mine);
    if (!out.themes.length) {
      out.themes = (reg.themes || []).filter(function (t) { return String(t.id) === 'midnight'; });
    }
    out.hub = (reg.hubs && (reg.hubs[y] || reg.hubs.j1)) || { name: 'Mission Control' };
    out.kit = (reg.kits && (reg.kits[y] || reg.kits.j1)) ||
      { name: 'Agent Kit', explainer: 'Your Agent Kit is kind of like this website’s own wardrobe or costumes!' };
    return out;
  };
  /* the kit's NAME is content now, not a literal (his K1 ruling) */
  App.kitName = function () {
    return ((App.state.kit || {}).kit || {}).name || 'Agent Kit';
  };
  /* THE HUB'S NAME, per year (found by the J2 L1 cold read, 16 Aug 2026). DFM 57
     kept "Mission Control" FOR J1 and required the lesson to explain it; it was
     never J2's or J3's, and it was a literal in index.html where no gate reads.
     J1's registry value reproduces the shipped label exactly. */
  App.hubName = function () {
    var reg = App.state.kit || {};
    var h = reg.hub || ((reg.hubs || {})[String(App.state.year || 'j1')]);
    return (h && h.name) || 'Mission Control';
  };
  App.paintHubName = function () {
    var n = App.hubName();
    var b = document.getElementById('player-back');
    if (b) b.innerHTML = '&larr; ' + esc(n);
  };
  /* ---- and so is every other word on the shared kit surfaces ----------------
     The kit modal, the level-up pop and both toasts are ONE set of screens
     serving three years, and J1's agent fiction is J1's alone (K1; DFM 25). A
     literal here reaches a J2 girl as vocabulary she must decode before she can
     read her own reward. So the rank word, the pop title and body, both toasts
     and the footer are registry text — which also ends the DFM 162b class,
     where a sentence split across two JavaScript strings renders perfectly and
     greps to nothing.
     The FALLBACKS are J1's exact wording, deliberately: a browser holding a
     themes.json cached from before this change (DFM 189 — up to five minutes)
     must still show a whole sentence rather than a blank. */
  var KIT_WORD_FALLBACK = {
    rankWord: 'Clearance',
    popTitle: 'Clearance upgraded',
    popBody: 'New looks unlocked. Click Open Agent Kit to try one.',
    savedToast: 'Equipped — saved to your Agent File.',
    insigniaLabel: 'Insignia',
    insigniaNote: 'shows beside your codename',
    insigniaLockedToast: 'That insignia is above your clearance.',
    nameFallback: 'Agent',
    lockedToast: 'Locked — Clearance {level} kit. {short} XP to go, Agent.',
    /* THE LADDER'S LAST RUNG MUST NOT CLAIM TO BE THE LAST RUNG THERE WILL EVER
       BE. J2 and J3 deliberately carry only the levels whose thresholds are real
       (§4a / DFM 165), so a J2 pupil crosses the top of her ladder at the END OF
       LESSON 1 — and was told "Top clearance reached. Legend." on her first day.
       Found by the J2 L1 cold read. J1's wording is the fallback, unchanged. */
    maxedLabel: 'Top {rank} reached. Legend.',
    /* the modal's own heading and the chip's tooltip: the last two places the
       kit's NAME was still a literal, so a J2 girl opened "your Kit Locker" and
       read "Agent Kit" at the top of it (rule 35, and K11b). */
    openTip: 'Open your Agent Kit',
    finishTitle: 'Mission complete',
    /* ONE literal per sentence, deliberately: a phrase split across two
       JavaScript strings renders perfectly and greps to nothing (DFM 162b), and
       that is how a banned wording once survived a sweep. */
    foot: 'Click to equip — every choice saves to your Agent File by itself. Earn XP by completing missions and nailing your checks; higher clearance unlocks more kit.'
  };
  function kitWord_(key, tokens) {
    var k = (App.state.kit || {}).kit || {};
    var s = String(k[key] != null && k[key] !== '' ? k[key] : (KIT_WORD_FALLBACK[key] || ''));
    if (tokens) Object.keys(tokens).forEach(function (t) {
      s = s.split('{' + t + '}').join(String(tokens[t]));
    });
    return s;
  }
  App.kitWord = kitWord_;

  /* Clearance ladder position for a given XP (clearances are ascending). */
  App.clearanceFor = function (xp) {
    var cs = (App.state.kit && App.state.kit.clearances) || [];
    var cur = { level: 1, xp: 0, name: 'Recruit' }, next = null;
    for (var i = 0; i < cs.length; i++) {
      if (Number(xp) >= Number(cs[i].xp)) cur = cs[i];
      else { next = cs[i]; break; }
    }
    return { cur: cur, next: next };
  };

  /* ---- V100 (28 Nov 2026, his live-walk rule: a forced lost or slow call on
     every first load must show Loading and a Try again card) ----
     The 28 Nov forced-call walk of V99 found two faults on the pupil's first load.
     LOST: a pupil who came in on her CLASS link landed on the bare-link screen
     ("ask your teacher for your class link") with "Refresh to try again" and no
     button. SLOW: "Getting your details" stayed up for over a minute with no way
     out. The same overlay covers opening a lesson and going back to the hub, and
     a slow call there had no way out either.
     Now every wait on the overlay is one numbered ATTEMPT (guardWait). A reply
     that belongs to an older attempt is dropped (guardLive), so pressing Try
     again while a slow reply is still on its way can never paint twice. A step
     still waiting after GUARD_SLOW_MS shows Try again under the spinner; a lost
     call on the first load shows the Try again card (bootLost). Only a class
     link the server does not know still goes to the join screen: Try again
     cannot fix that one. */
  var GUARD_SLOW_MS = 20000;
  /* The card's four lines are content-owned (content/themes.json bootWords),
     copied into the page by build-pathb.js because this card shows before any
     content can be fetched. The words below are only the local dev fallback. */
  function bootWords() { return window.OLS_BOOT_WORDS || {}; }
  var guardTry = 0, guardSlowT = null, bootLostCount = 0, bootHaveId = false;
  function guardBits() {
    var g = $('#guard');
    return { g: g, sp: g && g.querySelector('.guard-spinner'), more: $('#guard-more'), btn: $('#guard-retry') };
  }
  function guardArmSlow(my) {
    clearTimeout(guardSlowT);
    guardSlowT = setTimeout(function () {
      var b = guardBits();
      if (my !== guardTry || !b.g || b.g.hidden || !b.more || !b.btn) return;
      b.more.textContent = bootWords().slow || 'This is taking a while. Click Try again.';
      b.more.hidden = false;
      b.btn.hidden = false;
    }, GUARD_SLOW_MS);
  }
  /* start a new attempt: the overlay shows `html` and its spinner; `retry` is what Try again runs */
  function guardWait(html, retry) {
    var my = ++guardTry, b = guardBits();
    guardSays(html);
    if (b.sp) b.sp.hidden = false;
    if (b.more) b.more.hidden = true;
    if (b.btn) { b.btn.hidden = true; b.btn.onclick = function () { b.btn.hidden = true; retry(); }; }
    if (b.g) b.g.hidden = false;
    guardArmSlow(my);
    return my;
  }
  function guardLive(my) { return my === guardTry; }
  /* a later step of the same attempt: the slow clock starts again */
  function guardStep(my) { if (guardLive(my)) guardArmSlow(my); }
  function guardDone() {
    guardTry++;                       // nothing still on its way may paint after this
    clearTimeout(guardSlowT);
    var b = guardBits();
    if (b.more) b.more.hidden = true;
    if (b.btn) b.btn.hidden = true;
    if (b.sp) b.sp.hidden = false;
    if (b.g) b.g.hidden = true;
    guardSays('Getting your details&hellip;');
  }
  function bootLost() {
    clearTimeout(guardSlowT);
    bootLostCount++;
    var b = guardBits();
    $('#join').hidden = true;
    $('#nameform').hidden = true;
    guardSays(bootWords().lost || 'The page did not load.');
    if (b.sp) b.sp.hidden = true;
    if (b.more) {
      b.more.textContent = (bootWords().safe || 'Your work is safe. Click Try again.') +
        (bootLostCount >= 2 ? ' ' + (bootWords().tell || 'If it still does not load, tell your teacher.') : '');
      b.more.hidden = false;
    }
    if (b.btn) b.btn.hidden = false;
    if (b.g) b.g.hidden = false;
  }
  /* Try again on the first load picks up where it stopped: once she is known
     (and has a name) only the join and the mission board run again, so a name
     she typed is never asked for twice. */
  function bootRetry() {
    if (bootHaveId && App.state.name) joinAndLoad(); else bootWhoami();
  }

  App.boot = function () {
    initStars();
    App.state.classCode = App.classCode();
    wireChrome();
    if (!App.state.classCode) { showJoinLanding(); return; }
    bootWhoami();
  };

  function bootWhoami() {
    var my = guardWait('Getting your details&hellip;', bootRetry);
    App.call('whoami').then(function (r) {
      if (!guardLive(my)) return;
      if (!r || !r.ok) { bootLost(); return; }
      App.state.email = String(r.email || '');
      App.state.name = String(r.name || App.state.name || '');
      bootHaveId = true;
      if (!App.state.name) { guardDone(); showNameForm(); return; }
      joinAndLoad();
    });
  }

  function showJoinLanding(msg) {
    $('#guard').hidden = true;
    $('#join').hidden = false;
    if (msg) { var fb = $('#join-fallback'); fb.hidden = false; fb.textContent = msg; }
  }
  function showNameForm() {
    $('#guard').hidden = true;
    $('#nameform').hidden = false;
    $('#name-go').onclick = function () {
      var v = $('#name-input').value.trim();
      if (v.length < 2) { $('#name-msg').textContent = 'Type your name first.'; return; }
      App.state.name = v;
      $('#name-go').disabled = true;
      $('#nameform').hidden = true;
      joinAndLoad();
    };
  }

  function joinAndLoad() {
    var my = guardWait('Getting your details&hellip;', bootRetry);
    try { localStorage.setItem('ks3dt-class', App.state.classCode); } catch (e) {}
    App.call('join', { name: App.state.name }).then(function (r) {
      if (!guardLive(my)) return;
      if (!r || !r.ok) {
        if (r && r.error === 'unknown-class') {
          guardDone();
          showJoinLanding('That class link is not active. Check with your teacher.');
          return;
        }
        bootLost();
        return;
      }
      if (r.name) App.state.name = String(r.name);
      App.sendHeldFinish();
      App.flushOutbox(); // identity is known: this pupil's queue only (AUDIT FIX)
      guardStep(my);
      return App.refreshState().then(function (ok) {
        if (!guardLive(my)) return;
        if (!ok) { bootLost(); return; }
        guardDone();
        maybeIntro(function () { showHub(); });
      });
    });
  }

  App.refreshState = function () {
    return App.call('state').then(function (r) {
      if (!r || !r.ok) return false;
      var s = App.state;
      s.me = r.me; s.locks = r.locks || {}; s.lb = r.lb; s.team = r.team;
      s.pairing = Number(r.pairing == null ? 1 : r.pairing);
      s.absence = r.absence || []; s.year = r.year || 'j1';
      readResets(r);               // "start this lesson again" stamps, class and pupil
      s.test = Number(r.test || 0); // a test class: every lesson open, and a restart button
      s.contentVersion = String(r.contentVersion || 'v0');
      s.xp = r.me ? Number(r.me.xp || 0) : 0;
      s.codename = r.me ? String(r.me.cn || '') : '';
      /* whether she last chose to see her own name there (DFM 226) — her
         machine, her account, nowhere else */
      try { s.showRealName = localStorage.getItem(realNameKey()) === '1'; }
      catch (e) { s.showRealName = false; }
      purgeOldContent();
      return App.fetchContent(s.year + '/manifest.json').then(function (man) {
        s.man = man;
        // Kit registry rides along; its absence never blocks the platform
        return App.fetchContent('themes.json').then(
          function (reg) { s.kit = App.resolveKit(reg, s.year); },
          function () { s.kit = null; }
        );
      }).then(function () {
        App.applyKit();
        App.paintHubName();
        App.paintKitName();
        return true;
      }).catch(function () { return false; });
    });
  };

  /* ---------------- OLS intro (brand moment: once per device per day) -------- */
  function maybeIntro(done) {
    var today = new Date().toDateString();
    try { if (localStorage.getItem('ks3dt-intro') === today) { done(); return; } } catch (e) {}
    try { localStorage.setItem('ks3dt-intro', today); } catch (e) {}
    var portrait = global.innerHeight > global.innerWidth;
    var src = 'https://dgaj-g.github.io/ols-digital-skills/assets/' + (portrait ? 'intro-portrait.mp4' : 'intro.mp4');
    var wrap = document.createElement('div');
    wrap.className = 'intro-overlay';
    wrap.innerHTML = '<video muted autoplay playsinline src="' + src + '"></video>' +
      '<button class="ghost-btn intro-skip" type="button">Skip</button>';
    document.body.appendChild(wrap);
    var vid = wrap.querySelector('video');
    var finished = false;
    function end() { if (finished) return; finished = true; wrap.classList.add('gone'); setTimeout(function () { wrap.remove(); }, 450); done(); }
    vid.addEventListener('ended', end);
    vid.addEventListener('error', end);
    wrap.querySelector('.intro-skip').addEventListener('click', end);
    setTimeout(function () { if (vid.paused) end(); }, 2500); // autoplay blocked -> move on
    setTimeout(end, 15000); // hard cap
  }

  /* The full-screen guard is shared by sign-in and by opening a lesson; this is
     how its line is kept honest for whichever wait is actually happening. */
  function guardSays(html) {
    var t = $('#guard') && $('#guard').querySelector('.guard-text');
    if (t) t.innerHTML = html;
  }

  /* FIX PACKAGE item 7 (DAMIEN, 31 Jul: "yes, you must do this"). The round ?
     repeated the same three lines on every screen, so it never actually helped
     anyone: "the round ? repeats the same text for every activity. It must give
     proper, per-activity help." The text now comes from the chunk the pupil is
     standing on (content-authored, so every future lesson supplies its own), and
     the generic list survives only on the hub, where there is no activity to
     explain. */
  function renderHelp() {
    var title = $('#help-title'), body = $('#help-body'), generic = $('#help-generic');
    if (!title || !body || !generic) return;
    var ch = (App.state.lesson && App.state.chunks) ? App.state.chunks[App.state.chunkIdx] : null;
    /* A catch-up run shows different rules and a different button, so the help
       has to match the screen she is actually on (L3 pre-sit review): a solo
       pupil was told to "follow the five rules" above three of them. Content
       supplies soloHelp only where the chunk really differs. */
    var cfgH = (ch && ch.config) ? ch.config : null;
    var txt = cfgH ? String((App.state.catchup && cfgH.soloHelp) ? cfgH.soloHelp : (cfgH.help || '')) : '';
    if (txt) {
      title.textContent = ch.title ? ('Help with: ' + ch.title) : 'Help';
      /* A NUMBERED SEQUENCE GETS ITS OWN LINES HERE TOO (DFM 171, 28 Aug 2026). The
         help panel put the whole string into ONE paragraph, so a card that wrote its
         steps as "1. … 2. … 3. …" rendered them as run-on prose — the exact fault the
         rule names, on the panel a pupil opens BECAUSE she is already stuck. Lines are
         split on the newlines the content already writes; a run of lines that begin
         with a number becomes a real <ol>, everything else stays a paragraph, and a
         help string with no newlines in it renders byte-identically to before. */
      body.innerHTML = (function (t) {
        var out = [], list = [];
        var flush = function () {
          if (!list.length) return;
          out.push('<ol class="help-steps">' + list.map(function (x) {
            return '<li>' + esc(x.replace(/^\d+\.\s*/, '')) + '</li>';
          }).join('') + '</ol>');
          list = [];
        };
        String(t).split('\n').forEach(function (line) {
          var L = line.trim();
          if (!L) { flush(); return; }
          if (/^\d+\.\s/.test(L)) { list.push(L); return; }
          flush();
          out.push('<p class="help-text">' + esc(L) + '</p>');
        });
        flush();
        return out.join('');
      })(txt);
      body.hidden = false;
      generic.hidden = true;
    } else {
      title.textContent = 'Stuck?';
      body.innerHTML = '';
      body.hidden = true;
      generic.hidden = false;
    }
  }

  /* ---------------- show me: the job line and its help (task 10, 26 Nov 2026) ----------------
     His words, 25 Nov: "there absolutely MUST have more help available and clarity for pupils who
     might be stuck all to easily". The J3 L7 standard, now on every part the platform draws itself:
     a "Your job now:" line, a green "Stuck? Show me" beside it that opens a short bar of steps UNDER
     the line (never over her work), and a green ring with a short tag on the thing to use next. On
     a question every option is ringed, never only the right one. 20 s with no click or key pulses
     the button; 40 s shows the ring by itself. Closing touches nothing she has done. Every sentence
     comes from the part's own content (job, showMe; soloJob/soloShowMe on a catch-up) or, for the
     platform's own Do-Now and catch-up cards, from index.html. A part with no job line (the hour
     lessons that run in their own frame) keeps the corner button exactly as before. */
  var ShowMe = (function () {
    var cur = null, open = false, idleRing = false, last = Date.now(), idleMs = 20000, lastFirst = null, lastEls = null, builtin = null;
    /* V103 (29 Nov live walk): a screen inside a part may name what to ring (stage ring); a new part clears it */
    var sRing = null;
    /* 30 Nov live walk (F-J3L1-1, F-J3L2-1, F-J3L3-4/6): step 1 "Click Open the call sheet." stayed in the list
       after she had opened it. Once the Start/Open button that step 1 names has done its work, that step leaves
       the list for the rest of the part. */
    var gone = {};
    function keepSteps(steps) { var k = (steps || []).filter(function (x) { return !gone[x]; }); return k.length ? k : (steps || []); }
    function dropOpener(e) {
      var host = document.getElementById('chunk-host'), ol = document.getElementById('showme-steps');
      var b = cur && e.target && e.target.closest ? e.target.closest('button, a, [role="button"]') : null;
      if (!b || !host || !host.contains(b) || !ol || ol.children.length < 2) return;
      var t = (b.textContent || '').replace(/\s+/g, ' ').trim().replace(/[^A-Za-z0-9)]+$/, '');
      if (!/^(Start|Open|Begin)\b/.test(t)) return;
      var s1 = ol.children[0].textContent || '', ch = cur;
      if (!/^Click\b/.test(s1) || s1.toLowerCase().indexOf(t.toLowerCase()) === -1) return;
      global.setTimeout(function () {
        if (cur !== ch) return;
        var still = b.isConnected && b.offsetParent && !b.disabled && (b.textContent || '').replace(/\s+/g, ' ').trim().replace(/[^A-Za-z0-9)]+$/, '') === t;
        if (still) return;
        gone[s1] = 1;
        if (ol.children.length > 1 && ol.children[0].textContent === s1) ol.removeChild(ol.children[0]);
      }, 350);
    }
    /* 30 Nov live walk (F-PLAT-1: J2 L1 build done, J2 L2 desk done, J2 L3 training done, J2 L4 rooms and the
       adventure end card): once a part's work was finished, the job line and the Show me steps still named that
       work while the ring sat on the button that goes on. Now, when the ring's target is one onward button and no
       work is left on the screen, the job line and steps say to click it ("Click Next build."). When work comes
       back (the next build opens), the part's own words return. An engine's own words win: a line that already
       names the button, or points at "the button", is left alone. Quiz Next buttons and the pair wait are left
       alone, and a film still playing keeps its line. It only happens after the screen had work on it, so a
       reading card that only ever shows Continue keeps its own words. */
    var base = null, auto = '', worked = false;
    /* 1 Dec V112 (F-J2L4-6b): J2 L4's ready room has one way on, "Publish my room to the class adventure" */
    var ONWARD = /^(Continue|Carry on|Next|Go to|On to|Move on|Keep going|See the|See your|Back to the|Finish|Done|Return to|Publish)\b/i;
    function btnLabel(b) { return (b.textContent || '').replace(/\s+/g, ' ').trim().replace(/^[^A-Za-z0-9]+/, '').replace(/[^A-Za-z0-9)]+$/, ''); }
    function filmOn(host) {
      return [].slice.call(host.querySelectorAll('video')).some(function (v) { return usable(v) && !v.ended && v.currentTime > 0.5; });
    }
    function onwardLabel() {
      var host = document.getElementById('chunk-host'), t = target();
      if (!host || !t || t.els.length !== 1 || t.tag !== TAG.press) return '';
      var b = t.els[0];
      if (!b.closest || b.closest('.q-card, .q-feedback, .pair-wait, .intro-card')) return '';
      var lab = btnLabel(b);
      /* 30 Nov V106 re-walk (F-PLAT-5): the Do-Now done card ("Brain warmed up") kept the warm-up job and its
         three steps; its one way on is "Start today's lesson", so that is what the job line now says */
      if (!lab || lab.split(' ').length > 7 || !(ONWARD.test(lab) || b.closest('.recap-done')) || filmOn(host)) return '';
      var j = (base && base.job || '').toLowerCase();
      if (j.indexOf(lab.toLowerCase()) !== -1 || /\bthe button\b/.test(j)) return '';
      return lab;
    }
    function paint(job, steps) {
      document.getElementById('job-text').textContent = job;
      document.getElementById('showme-steps').innerHTML = steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    }
    function follow() {
      if (!cur || !base) return;
      var lab = onwardLabel();
      if (!lab) { if (!auto && target()) worked = true; }
      else if (!worked) lab = '';
      if (lab && lab !== auto) { auto = lab; paint('Click ' + lab + '.', ['Click ' + lab + '.']); if (open) ring(); }
      else if (!lab && auto) { auto = ''; paint(base.job, keepSteps(base.steps)); if (open) ring(); }
    }
    var TAG = { press: 'Click this', choose: 'Choose one', type: 'Type here', play: 'Click play', drag: 'Move these', click: 'Click this', line: 'Click a line', read: 'Read this' };
    var INTRO = '.card.intro-card button.primary-btn';
    /* what to ring, most-advanced state first: [selector, tag, ring all?, test]. Mapped from engines.js
       (WARMUP_TRIM_25NOV/ENGINE_RINGS.md); anything not listed falls through to the shared tail. */
    var RINGS = {
      briefing: [['.dossier-cta', 'press'], ['.dossier-film video', 'play', 0, 'unplayed'], ['.dossier-lines', 'read']],
      video: [['.video-card video', 'play', 0, 'unplayed'], ['.video-card .primary-btn', 'press'], ['.video-soon .primary-btn', 'press']],
      ladder: [['.confirm-step', 'press'], ['.ladder-card .rung-worked', 'press'], ['.rung-actions .primary-btn', 'press']],
      artifact: [['.af-card .rung-actions .primary-btn', 'press'], ['.af-demo-btn', 'press']],
      parsons: [['.pt-list .parsons-block', 'drag', 1], ['.parsons-check', 'press']],
      steps: [['.step-link:not(.got)', 'press'], ['.step-action .confirm-step', 'press'], ['input.sim-user', 'type', 0, 'empty']],
      selfeval: [['.se-chips', 'choose', 'row:.se-chip:.se-chip.on'], ['.se-submit', 'press']],
      compass: [['.cmp-row', 'choose', 'row:.cmp-side:.cmp-side.on'], ['.cmp-settle', 'press']],
      tour: [['.tour-callout .primary-btn', 'press']],
      vault: [['.vault-tray .vault-file', 'drag', 1]],
      diagnostic: [['.seal-card .primary-btn', 'press']],
      codename: [['#cn-keep', 'press'], ['.oath-sign', 'press'], ['.belonging-card .primary-btn', 'press']],
      tournament: [['.rally-transmit', 'press'], ['.rally-confirm', 'press'], ['.rally-step', 'press'], ['.rally-timer-btn', 'press']],
      operation: [['.op-hub .pyrun-job', 'click', 1]],
      casework: [['.case-close-btn', 'press'], ['textarea.case-log-input', 'type', 0, 'empty'], ['.case-file:not(.sealed):not(.closed)', 'click', 1]],
      studio: [['#std-name', 'type', 0, 'empty'], ['.std-sign', 'press'], ['.std-enter', 'press'], ['.std-kit-confirm', 'press'],
        ['.std-qa-outcomes .std-outcome', 'choose', 1], ['.std-qa-row:not(.pass) .std-qa-run', 'press'], ['.std-ready-btn.lit', 'press'],
        ['#std-gt', 'type', 0, 'empty'], ['#std-gh', 'type', 0, 'empty'], ['.std-doors button', 'press'], ['.std-continue', 'press']],
      gallery: [['textarea.gal-stem-input', 'type', 0, 'empty'], ['.gal-v2-save', 'press'], ['.gal-file-btn', 'press'], ['.gal-marquee-card.clickable', 'click', 1]],
      drivecheck: [['.dc-card .primary-btn', 'press']],
      /* the question extras zone (26 Nov): on its list, the jobs not done yet; inside a job the shared tail
         rings the answers and Next, as on every quiz */
      items: [['.xj-job:not(.done)', 'choose', 1]],
      inspect: [['.insp-report .insp-next', 'press'], ['.insp-file', 'press'], ['.insp-zone', 'click', 1]],
      snap: [['.snap-done .primary-btn', 'press'], ['.snap-py', 'choose', 1, 'picked:.snap-block'], ['.snap-block', 'click', 1]],
      pyrun: [['.pth-published-go', 'press'], ['.pth-publish-btn.primary-btn', 'press'], ['.pyrun-verdict.is-matched .primary-btn', 'press'], ['#pyx-reply', 'type', 0, 'empty'], ['.pyx-send', 'press'],
        ['.pyt-list .pyrun-line', 'line', 1], ['.pyrun-run', 'press'], ['.pyrun-job', 'click', 1]],
      chatswap: [['.swap-done', 'press'], ['.swap-go', 'press'], ['.swap-send-report', 'press'], ['.swap-report-btn', 'press']],
      relay: [['#pyx-reply', 'type', 0, 'empty'], ['.pyx-send', 'press']],
      duel: [['.duel-next', 'press'], ['.duel-done', 'press'], ['.duel-lock', 'press', 0, 'chosen:.duel-card .duel-option'], ['.duel-card .duel-option', 'choose', 1]]
    };
    var TAIL = [[INTRO, 'press'], ['.pair-wait .pw-own', 'press'], ['.q-feedback .primary-btn', 'press'], ['.q-opt', 'choose', 1],
      ['input[type="text"], input:not([type]), textarea', 'type', 0, 'empty'], ['button.primary-btn, .btn-primary', 'press']];
    function builtins() {
      if (builtin) return builtin;
      try { builtin = JSON.parse((document.getElementById('sm-builtin') || {}).textContent || '{}'); } catch (e) { builtin = {}; }
      return builtin;
    }
    function wordsFor(ch) {
      if (!ch) return null;
      var c = ch.config || {}, b = builtins()[ch.engine] || {}, solo = !!App.state.catchup;
      var job = (solo && c.soloJob) || c.job || (solo && b.soloJob) || b.job || '';
      var steps = (solo && c.soloShowMe) || c.showMe || (solo && b.soloShowMe) || b.showMe || [];
      return (job && steps.length) ? { job: String(job), steps: steps.map(String), ring: c.ring || null } : null;
    }
    function usable(e) {
      if (!e || e.disabled || e.getAttribute('aria-disabled') === 'true' || e.classList.contains('locked')) return false;
      if (!(e.offsetWidth || e.offsetHeight || e.getClientRects().length)) return false;
      var cs = global.getComputedStyle(e);
      return cs.visibility !== 'hidden' && cs.display !== 'none';
    }
    function pick(host, rule) {
      var sel = rule[0], all = rule[2], test = rule[3] || '';
      var els = [].slice.call(host.querySelectorAll(sel)).filter(usable);
      if (!els.length) return null;
      if (typeof all === 'string' && all.indexOf('row:') === 0) {      /* the first row with nothing chosen: all of its choices */
        var p = all.split(':'), row = null;
        els.some(function (r) { if (!r.querySelector(p[2])) { row = r; return true; } return false; });
        if (!row) return null;
        var opts = [].slice.call(row.querySelectorAll(p[1])).filter(usable);
        return opts.length ? opts : null;
      }
      if (test === 'empty') els = els.filter(function (e) { return !String(e.value || '').trim(); });
      if (test === 'unplayed') els = els.filter(function (e) { return e.paused && !e.ended && e.currentTime < 0.5; });
      if (test.indexOf('picked:') === 0 && !host.querySelector(test.slice(7) + '.picked, ' + test.slice(7) + '.on, ' + test.slice(7) + '.sel')) return null;
      if (test.indexOf('chosen:') === 0) {
        var ch = test.slice(7);
        if (!host.querySelector(ch + '.picked, ' + ch + '.on, ' + ch + '.sel, ' + ch + '.chosen, ' + ch + '[aria-pressed="true"]')) return null;
      }
      if (!els.length) return null;
      return all ? els : [els[0]];
    }
    function target() {
      var host = document.getElementById('chunk-host'), w = cur && wordsFor(cur);
      if (!host || !w) return null;
      var rules = (sRing || w.ring || []).map(function (r) { return [r.sel, r.tag || 'press', r.all ? 1 : 0, r.test || '']; })
        .concat(RINGS[cur.engine] || [], TAIL);
      for (var i = 0; i < rules.length; i++) {
        var got = pick(host, rules[i]);
        if (got) return { els: got, tag: TAG[rules[i][1]] || TAG.press };
      }
      return null;
    }
    function unring() {
      [].slice.call(document.querySelectorAll('.sm-ring')).forEach(function (e) { e.classList.remove('sm-ring'); });
      var tag = document.getElementById('sm-tag'); if (tag) tag.hidden = true;
      lastFirst = null;
    }
    /* THE TAG NEVER HIDES HER WORDS (26 Nov 2026). Hung a full tag's height above the ring, it lay
       over the line above ("Stop when your teacher calls time" lost three words on the Extra jobs
       card; on How did it go? it sat on the sentence the buttons answer). It now tries four spots in
       turn -- on the ring's top edge like a label on a frame, beside the ringed row, on the ring's
       bottom edge, then clear above -- and takes the first that covers no words and stays on screen
       under the job line. The choice is kept until the ring, the tag or the window changes, so the
       400 ms tick and scrolling only move it. qa-showme checks every part for covered words. */
    var tagKey = '', tagMode = -1, tagFirst = null;
    function tagSpots(r, h, els) {
      var right = r.right;
      (els || []).forEach(function (e) { var b = e.getBoundingClientRect(); if (Math.abs(b.top - r.top) < 6) right = Math.max(right, b.right); });
      return [
        { top: r.top - Math.round(h * 0.65), left: r.left + 12 },
        { top: r.top + Math.round((r.height - h) / 2), left: right + 14 },
        { top: r.bottom - Math.round(h * 0.35), left: r.left + 12 },
        { top: r.top - h - 10, left: r.left }
      ];
    }
    function coversWords(box) {
      var host = document.getElementById('chunk-host'); if (!host) return false;
      var walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT), n, rg = document.createRange();
      while ((n = walk.nextNode())) {
        if (!n.textContent.trim() || !n.parentElement) continue;
        var pb = n.parentElement.getBoundingClientRect();
        if (pb.bottom < box.top || pb.top > box.bottom || pb.right < box.left || pb.left > box.right) continue;
        rg.selectNodeContents(n);
        var qs = rg.getClientRects();
        for (var i = 0; i < qs.length; i++) {
          var q = qs[i];
          if (q.width >= 1 && q.left < box.right && q.right > box.left && q.top < box.bottom - 3 && q.bottom > box.top + 3) return true;
        }
      }
      return false;
    }
    function placeTag(first, text, els) {
      var tag = document.getElementById('sm-tag'), wrap = document.getElementById('job-wrap');
      if (!tag || !first) return;
      tag.textContent = text; tag.hidden = false;
      var r = first.getBoundingClientRect(), wb = wrap ? wrap.getBoundingClientRect().bottom : 0;
      var h = tag.offsetHeight, w = tag.offsetWidth, vw = global.innerWidth, vh = global.innerHeight;
      var spots = tagSpots(r, h, els);
      var fits = function (s) { return s.top >= wb + 4 && s.top + h <= vh - 4 && s.left >= 8 && s.left + w <= vw - 8; };
      var key = text + '|' + Math.round(r.width) + 'x' + Math.round(r.height) + '|' + vw + 'x' + vh + '|' + (els || []).length;
      if (key !== tagKey || first !== tagFirst || tagMode < 0 || !fits(spots[tagMode])) {
        tagKey = key; tagFirst = first; tagMode = -1;
        for (var i = 0; i < spots.length; i++) {
          var c = spots[i];
          if (fits(c) && !coversWords({ top: c.top, bottom: c.top + h, left: c.left, right: c.left + w })) { tagMode = i; break; }
        }
      }
      var s = spots[tagMode >= 0 ? tagMode : (spots[0].top >= wb + 4 ? 0 : 2)];
      tag.style.top = Math.round(Math.max(4, Math.min(vh - h - 4, s.top))) + 'px';
      tag.style.left = Math.round(Math.max(8, Math.min(vw - w - 8, s.left))) + 'px';
    }
    function bringIntoView(first, els) {
      var wrap = document.getElementById('job-wrap'), vh = global.innerHeight;
      var wbNow = function () { return wrap ? wrap.getBoundingClientRect().bottom : 0; };
      /* 26 Nov (V91, found on the live walk): on a question the answers were scrolled up under the
         bar, which hid the question's own code and words. Her answers mean nothing without the
         question, so it comes in first: its top just under the bar, the answers after it. The job
         line only sticks once the page scrolls, so the move is measured again after the first one.
         27 Nov (V96): measured until it settles (up to four moves), because when the job line sits low on
         the page two moves can both be spent before it sticks, leaving the question below the room. */
      var card = first.closest ? first.closest('.q-card') : null;
      var ctx = card ? [].slice.call(card.querySelectorAll('.q-seen, .q-pre, .q-stem')).filter(function (e) {
        return e.offsetHeight && e.textContent.trim();
      })[0] : null;
      /* V108 (1 Dec live walk, J1 L5 exit part 2): the steps say to follow the description, and the
         ringed block was scrolled up so the help covered it. A build puzzle that asks (keep-prompt)
         keeps its description in view, as a question does. */
      if (!ctx && first.closest) {
        var pk = first.closest('.parsons-card.keep-prompt');
        var pkG = pk ? pk.querySelector('.parsons-goal') : null;
        var pkT = pk ? pk.querySelector('.parsons-target') : null;
        /* the line that names the description comes in with it, when it has words */
        if (pkG && pkG.offsetHeight && pkG.textContent.trim()) ctx = pkG;
        else if (pkT && pkT.offsetHeight) ctx = pkT;
      }
      if (ctx) {
        var lastEl = (els && els.length) ? els[els.length - 1] : first;
        if (ctx.getBoundingClientRect().top >= wbNow() + 4 && lastEl.getBoundingClientRect().bottom <= vh - 8) return;
        for (var k = 0; k < 4; k++) {
          var d = ctx.getBoundingClientRect().top - wbNow() - 12;
          if (Math.abs(d) < 2) break;
          global.scrollBy(0, Math.round(d));
        }
        /* a question too tall for the room still keeps its first answer, ringed, on screen */
        var fb = first.getBoundingClientRect().bottom;
        if (fb > vh - 8) global.scrollBy(0, Math.round(fb - vh + 8));
        return;
      }
      var r = first.getBoundingClientRect(), wb = wbNow();
      var room = global.innerHeight - wb;
      if (r.top >= wb + 40 && r.bottom <= global.innerHeight - 8) return;
      var dy = (r.height + 80 <= room) ? (r.top - wb - 48) : (r.top - wb - 40);
      global.scrollBy(0, Math.round(dy));
    }
    function ring() {
      var t = target();
      [].slice.call(document.querySelectorAll('.sm-ring')).forEach(function (e) { if (!t || t.els.indexOf(e) === -1) e.classList.remove('sm-ring'); });
      if (!t) { var tg = document.getElementById('sm-tag'); if (tg) tg.hidden = true; lastFirst = null; return; }
      t.els.forEach(function (e) { e.classList.add('sm-ring'); });
      if (t.els[0] !== lastFirst) { lastFirst = t.els[0]; bringIntoView(t.els[0], t.els); }
      lastEls = t.els; placeTag(t.els[0], t.tag, t.els);
    }
    function setOpen(on) {
      open = !!on;
      var bar = document.getElementById('showme-bar'), btn = document.getElementById('job-help');
      if (bar) bar.hidden = !open;
      if (btn) { btn.setAttribute('aria-expanded', open ? 'true' : 'false'); btn.classList.remove('nudge'); }
      if (open) { idleRing = false; ring(); } else { idleRing = false; unring(); }
    }
    function poke() {
      last = Date.now();
      var btn = document.getElementById('job-help'); if (btn) btn.classList.remove('nudge');
      if (idleRing && !open) { idleRing = false; unring(); }
    }
    function tick() {
      if (!cur) return;
      var v = document.querySelector('#chunk-host video');
      if (document.hidden || (v && !v.paused && !v.ended)) last = Date.now();   /* watching a film is not being stuck */
      var idle = Date.now() - last, btn = document.getElementById('job-help');
      if (btn) btn.classList.toggle('nudge', !open && idle >= idleMs);
      if (!open && !idleRing && idle >= 2 * idleMs) idleRing = true;
      follow();
      if (open || idleRing) ring();
    }
    function mount(ch) {
      setOpen(false);
      sRing = null;
      var w = wordsFor(ch), wrap = document.getElementById('job-wrap');
      cur = w ? ch : null;
      document.body.classList.toggle('sm-on', !!w);
      if (!wrap) return;
      wrap.hidden = !w;
      if (!w) return;
      stickUnder();
      document.getElementById('job-text').textContent = w.job;
      gone = {}; base = { job: w.job, steps: w.steps }; auto = ''; worked = false;
      document.getElementById('showme-steps').innerHTML = w.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
      last = Date.now();
    }
    /* the line sticks just under the site's own top bar, which is sticky too and sits above it */
    function stickUnder() {
      var wrap = document.getElementById('job-wrap'), bar = document.getElementById('topbar');
      if (wrap) wrap.style.top = ((bar && !bar.hidden && bar.offsetHeight) ? bar.offsetHeight + 6 : 6) + 'px';
    }
    function hide() { setOpen(false); cur = null; base = null; auto = ''; worked = false; document.body.classList.remove('sm-on'); var w = document.getElementById('job-wrap'); if (w) w.hidden = true; }
    function wire() {
      var btn = document.getElementById('job-help'), close = document.getElementById('showme-close');
      if (btn) btn.onclick = function () { setOpen(!open); };
      if (close) close.onclick = function () { setOpen(false); };
      ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (evt) { document.addEventListener(evt, poke, { passive: true, capture: true }); });
      document.addEventListener('click', dropOpener, true);
      global.addEventListener('resize', function () { if (cur) stickUnder(); if (open || idleRing) ring(); });
      global.addEventListener('scroll', function () { if (lastFirst) placeTag(lastFirst, (document.getElementById('sm-tag') || {}).textContent || '', lastEls); }, { passive: true });
      global.setInterval(tick, 400);
    }
    /* a part with more than one screen names the job of the screen she is on (V99: the Vault's debrief cards kept
       "Drag each file…", the last card kept the self-check's line) */
    function say(job, steps, ringRules) {
      var wrap = document.getElementById('job-wrap');
      if (!cur || !wrap || wrap.hidden || !job) return;
      setOpen(false);
      sRing = (ringRules && ringRules.length) ? ringRules : null;
      base = { job: String(job), steps: (steps && steps.length) ? steps.map(String) : (base ? base.steps : []) }; auto = ''; worked = false;
      document.getElementById('job-text').textContent = String(job);
      if (steps && steps.length) document.getElementById('showme-steps').innerHTML = keepSteps(steps).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
      last = Date.now();
    }
    return { mount: mount, hide: hide, wire: wire, say: say, isOpen: function () { return open; }, close: function () { setOpen(false); },
      setIdle: function (ms) { idleMs = Math.max(200, Number(ms) || 20000); last = Date.now(); } };
  })();
  App.showMe = ShowMe;

  /* ---------------- chrome ---------------- */
  function wireChrome() {
    ShowMe.wire();
    /* a story in its own frame (The Rescue) is asked first: it shows its own next help under her typing box.
       Only when it has nothing to show (a film, the pause screen, no answer) does the general box open. */
    $('#help-beacon').onclick = function () {
      var general = function () { renderHelp(); App.openModal('help-modal'); };
      if (App.askStory && App.askStory(function (shown) { if (!shown) general(); })) return;
      general();
    };
    $('#help-close').onclick = function () { App.closeModal('help-modal'); };
    $('#agent-chip').onclick = function () { App.openKit(); };
    /* DAMIEN, 15 Aug 2026 (DFM 226): "clicking the codename in the top corner
       of her own screen switches it to her real first name and back". HER OWN
       SCREEN ONLY — nothing public moves, so the board, the Live tab and every
       shared surface still show the codename and the pseudonym rules are
       untouched. The click is stopped here so it never reaches the chip behind
       it, which opens the Agent Kit. */
    var nameEl = $('#agent-name');
    if (nameEl) nameEl.onclick = function (ev) {
      if (!canToggleName()) return;          /* nothing to switch to yet */
      ev.stopPropagation();
      App.state.showRealName = !App.state.showRealName;
      try { localStorage.setItem(realNameKey(), App.state.showRealName ? '1' : ''); } catch (e) { }
      paintAgentName();
    };
    $('#join-staff').onclick = function () { if (global.Staff) global.Staff.open(); };
    $('#staff-open').onclick = function () { if (global.Staff) global.Staff.open(); };
    /* FIX PACKAGE item 2 (Damien, 30 Jul): the pupil class link must not offer
       a Staff button at all - hidden, aria-hidden and out of the tab order, so
       it is unreachable by mouse AND keyboard. Staff use the bare /exec URL.
       Deliberately keyed on the URL/boot class ONLY - never the localStorage
       fallback - or a teacher's practice run as a pupil would hide Staff from
       her own bare teacher link on that machine forever (audit finding 25). */
    var urlClass = (function () {
      var boot = global.OLS_BOOT;
      if (boot && boot.classCode) return String(boot.classCode);
      try { return new URLSearchParams(location.search).get('class') || ''; } catch (e) { return ''; }
    })();
    if (urlClass) {
      ['join-staff', 'staff-open'].forEach(function (id) {
        var b = $('#' + id);
        if (!b) return;
        b.hidden = true;
        b.setAttribute('aria-hidden', 'true');
        b.tabIndex = -1;
      });
    }
    $('#player-back').onclick = function () { App.confirmLeaveLesson(); };
    document.querySelectorAll('.modal-close').forEach(function (b) {
      b.onclick = function () { App.closeModal(b.getAttribute('data-close')); };
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') ['help-modal', 'qr-modal', 'confirm-modal', 'kit-modal'].forEach(App.closeModal);
      if (e.key === 'Escape' && ShowMe.isOpen()) ShowMe.close();
    });
    // active-time heartbeat: visible + recently-interacting minutes count
    var lastInteract = Date.now();
    ['pointerdown', 'keydown', 'scroll'].forEach(function (evt) {
      document.addEventListener(evt, function () { lastInteract = Date.now(); }, { passive: true });
    });
    var beatN = 0;
    setInterval(function () {
      if (document.hidden) return;
      if (Date.now() - lastInteract > 90000) return;
      if (App.state.lesson) App.state.pendingMin += 0.5;
      // presence beacon every other beat (~60s) — feeds pairing + the staff
      // Pairing lens (section 12); review/catch-up runs never count as present
      beatN++;
      if (beatN % 2 === 0) App.ping();
    }, 30000);
    // NB: the outbox is NOT flushed here - App.state.email is not known yet and
    // the queue is per-pupil (AUDIT FIX). joinAndLoad flushes once identity lands.
  }

  /* Presence beacon (fire-and-forget; cache-only server-side). */
  App.ping = function () {
    var s = App.state;
    if (!s.lesson || s.review || s.catchup || !s.lessonEntry) return;
    App.call('ping', {
      lessonNum: String(s.lessonEntry.num),
      ci: Number(s.chunkIdx), cc: (s.chunks || []).length
    });
  };

  /* minutes since 2026-01-01 UTC - the server's tmin_() clock, for comparing a
     saved draft against a teacher's reset stamp */
  function clientTmin_() { return Math.floor((Date.now() - 1767225600000) / 60000); }

  App.openModal = function (id) { var m = $('#' + id); if (m) m.hidden = false; };
  App.closeModal = function (id) {
    var m = $('#' + id);
    if (m) m.hidden = true;
    /* AUDIT FIX C-08: closing the staff panel RE-LOCKS it, whichever path
       closed it (the x, Escape, its own idle clock). Hiding is not closing:
       the body still held answer keys, pupil emails and chat transcripts. */
    if (id === 'staff-modal' && global.Staff && global.Staff.lock) global.Staff.lock();
  };
  App.confirm = function (title, body, okLabel, cb) {
    $('#confirm-title').textContent = title;
    $('#confirm-body').textContent = body || '';
    var ok = $('#confirm-ok'), cancel = $('#confirm-cancel');
    ok.textContent = okLabel || 'Confirm';
    function close() { App.closeModal('confirm-modal'); ok.onclick = null; cancel.onclick = null; }
    ok.onclick = function () { close(); cb && cb(true); };
    cancel.onclick = function () { close(); cb && cb(false); };
    App.openModal('confirm-modal');
  };
  App.toast = function (msg, ms) {
    var t = $('#toast');
    /* Engine sources are ASCII, so callers write copy as HTML entities
       (&mdash;, &#127914;). textContent showed those raw on screen - pupils
       literally read "Rung cleared &mdash; signal locked in." Decode via a
       detached TEXTAREA: its content is raw text, so entities resolve but no
       markup is ever built, and we still assign with textContent. */
    var dec = document.createElement('textarea');
    dec.innerHTML = String(msg == null ? '' : msg);
    t.textContent = dec.value; t.hidden = false;
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.hidden = true; }, ms || 2600);
  };
  /* DFM 107 (1 Aug 2026). Copy CSV said "CSV copied." on Safari with an empty
     clipboard: this app runs inside a sandboxed cross-origin iframe, where
     navigator.clipboard.writeText can RESOLVE without writing anything, and
     nothing cross-origin can read the clipboard back to check. A promise that
     cannot be verified must not be reported as success (rule 43: a
     confirmation that isn't true is worse than none).
     So: execCommand first - it is synchronous and it RETURNS whether the copy
     happened - and when it says no, the text goes on screen in a selected box
     for the one keystroke that always works. No path can lie now. */
  App.copyText = function (text, doneMsg) {
    var str = String(text == null ? '' : text);
    var ta = document.createElement('textarea');
    ta.value = str; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select(); ta.setSelectionRange(0, str.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    if (ok) { App.toast(doneMsg || 'Copied.'); return; }
    App.copyBox(str);
  };

  /* The honest fallback: the text, already selected, and the keystroke. */
  App.copyBox = function (str) {
    var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
    var keys = mac ? '&#8984;C' : 'Ctrl+C';
    var ov = document.createElement('div');
    ov.className = 'badge-pop show copy-pop';
    ov.innerHTML = '<div class="badge-pop-card copy-card">' +
      '<h2>Press ' + keys + ' to copy</h2>' +
      '<p class="copy-lead">This browser would not let the page copy for you, so here is the text &mdash; ' +
      'it is already selected. Press ' + keys + ', then close this.</p>' +
      '<textarea class="copy-area" readonly rows="6"></textarea>' +
      '<button class="primary-btn" type="button">Close</button></div>';
    document.body.appendChild(ov);
    var area = ov.querySelector('.copy-area');
    area.value = str;
    area.focus(); area.select(); area.setSelectionRange(0, str.length);
    ov.querySelector('button').onclick = function () { ov.remove(); };
  };

  /* ---------------- ghost-click guard (DFM 104) ----------------
     A press landing within GHOST_MS of a control appearing cannot have been
     aimed at it: it is the tail of the press that dismissed the PREVIOUS card,
     arriving wherever the new card happens to put a button. The question
     runner has guarded its options since 31 Jul (rule 82); Damien then watched
     a steps confirm apparently fire the next card's button too, so the guard
     is one helper now and every card mount uses it. It also swallows the
     second half of a genuine double-click: one press, one advance. Buttons
     that are re-used across renders (the tour's Next) re-arm each render,
     which restarts the window - that is the point.
     Pass {repeat:true} for a control that is legitimately pressed more than
     once from the same screen (the practice-typing "Check it", which answers a
     validation message and waits for another go). Those keep the mount-time
     guard and lose only the one-press lock. */
  App.GHOST_MS = 350;
  App.armButton = function (btn, fn, opts) {
    if (!btn) return btn;
    var armedAt = Date.now(), used = false;
    var once = !(opts && opts.repeat);
    btn.onclick = function (e) {
      if (Date.now() - armedAt < App.GHOST_MS) return;
      if (once) { if (used) return; used = true; }
      fn.call(btn, e);
    };
    return btn;
  };

  /* V111 F-PLAT-K2 (1 Dec live walk, keyboard only): a pop-up card now takes the
     keyboard. Before, focus stayed on the page behind it, so a keyboard pupil had
     to Tab through the hidden page to reach the card's button, and Enter or Space
     could press a hidden step box.
     - A pupil working by keys gets focus on the card's button at once.
     - A pupil on the mouse is left alone (no keyboard ring appears on her card),
       but if she then presses Tab, Enter or Space it lands on the card.
     - Tab and Shift+Tab stay inside the card while it is up.
     GHOST_MS still swallows a held key. */
  App.byKeys = false;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ' || /^Arrow/.test(e.key)) App.byKeys = true;
  }, true);
  document.addEventListener('pointerdown', function () { App.byKeys = false; }, true);
  App.holdFocus = function (ov, first) {
    if (!ov || !first) return;
    var a = document.activeElement;
    if (App.byKeys || (a && a.tagName === 'IFRAME')) { try { first.focus({ preventScroll: true }); } catch (e) {} }
    function onKey(e) {
      if (!document.body.contains(ov)) { document.removeEventListener('keydown', onKey, true); return; }
      var inCard = ov.contains(document.activeElement);
      if (e.key === 'Tab') {
        var bs = Array.prototype.slice.call(ov.querySelectorAll('button'));
        if (!bs.length) return;
        e.preventDefault();
        var i = inCard ? bs.indexOf(document.activeElement) : -1;
        var j = i < 0 ? 0 : (i + (e.shiftKey ? bs.length - 1 : 1)) % bs.length;
        try { bs[j].focus({ preventScroll: true }); } catch (e2) {}
      } else if ((e.key === 'Enter' || e.key === ' ') && !inCard) {
        e.preventDefault();
        try { first.focus({ preventScroll: true }); } catch (e3) {}
      }
    }
    document.addEventListener('keydown', onKey, true);
  };

  /* ---------------- HUB ---------------- */
  function lessonState(le) {
    var lk = App.state.locks[String(le.num)];
    var delivered = lk && Number(lk.u) > 0;
    var open = lk && Number(lk.on) === 1;
    var rec = (App.state.me && App.state.me.L) ? App.state.me.L[String(le.num)] : null;
    var done = rec && Number(rec[0]) === 2;
    var flagged = App.state.absence.indexOf(le.id) !== -1;
    /* AUDIT FIX B-05 (27 Jul 2026): the tile used to open on the delivered date
       alone, so a re-locked lesson still read "Ready" on every pupil's hub while
       the staff grid said "Locked" - and opening it burned the first-wins exit
       check on a lesson that never ran. Mirrors lessonAccessible_ exactly: the
       lock's `on` flag decides, except that a pupil who already has a record
       keeps her place (never kick anyone out mid-lesson). */
    var accessible = !!delivered && (!!open || !!rec);
    return { delivered: !!delivered, open: !!open, accessible: accessible,
      done: !!done, flagged: flagged, ready: le.status === 'ready', started: !!rec && !done };
  }

  function showHub() {
    App.state.lesson = null;
    App.state.lessonFiled = false;
    App.state.localKeys = null;
    $('#player').hidden = true;
    if ($('#chunk-host')) $('#chunk-host').innerHTML = ''; // V104 (W-HUB-1): no old screen waits in the player
    $('#topbar').hidden = false;
    $('#help-beacon').hidden = false;
    ShowMe.hide();
    if (global.PairKit) global.PairKit.stop(); // no pair card or poll follows her to the hub (28 Nov walk)
    $('#hub').hidden = false;
    renderHub();
    maybeClearancePop();
  }
  App.showHub = showHub;

  /* Clearance-up celebration: fires on the hub (never mid-lesson) when this
     device last saw a lower clearance than the pupil now holds. First run on a
     device just records the current level quietly — no false fanfare. */
  function maybeClearancePop() {
    var s = App.state;
    if (!s.kit || !s.me) return;
    var lvl = Number(App.clearanceFor(s.xp).cur.level) || 1;
    var key = 'ks3dt-clearance:' + (s.email || 'x');
    var seen = null;
    try { seen = localStorage.getItem(key); } catch (e) {}
    if (seen == null || seen === '') {
      try { localStorage.setItem(key, String(lvl)); } catch (e) {}
      return;
    }
    if (lvl <= Number(seen)) {
      if (lvl < Number(seen)) { try { localStorage.setItem(key, String(lvl)); } catch (e) {} }
      return;
    }
    try { localStorage.setItem(key, String(lvl)); } catch (e) {}
    var rank = App.clearanceFor(s.xp).cur;
    var ov = document.createElement('div');
    ov.className = 'badge-pop';
    ov.innerHTML = '<div class="badge-pop-card">' +
      '<div class="finish-glyph">&#127894;&#65039;</div>' +
      '<h2>' + esc(kitWord_('popTitle')) + '</h2>' +
      '<p class="badge-pop-name">' + esc(kitWord_('rankWord')) + ' ' + Number(rank.level) +
      ' &mdash; ' + esc(rank.name) + '</p>' +
      /* DAMIEN, 31 Jul 2026: a pupil has never met the term "Agent Kit", so the
         old line explained nothing and the button asked her to open something she
         could not picture. His wording, verbatim. The last sentence is true:
         #agent-chip calls App.openKit (see wireChrome).
         14 Aug 2026 (his K1 ruling): the NAME and the explaining sentence now come
         from the registry, because J2's is a toolbench and J3's is a studio and
         neither is an Agent Kit. J1's registry values reproduce this wording
         exactly, so his approved sentence is unchanged on a J1 screen — proved by
         a rendered comparison, not by reading the source. */
      /* 26 Nov 2026 (his 25-words-a-screen standard): the explaining sentence
         says what the kit IS, which she needs once -- on her FIRST level-up,
         when this device has never seen her above the first level. Every later
         pop says only the one-line popBody, so the pop stays near 25 words. His
         J1 sentence is unchanged on the pop where it does its job. */
      '<p class="clearance-sub">' + (Number(seen) <= 1 ? esc(((App.state.kit || {}).kit || {}).explainer || '') + ' ' : '') +
      esc(kitWord_('popBody')) + '</p>' +
      '<div class="confirm-actions">' +
      '<button class="ghost-btn" data-act="later" type="button">Later</button>' +
      '<button class="primary-btn" data-act="open" type="button">Open ' + esc(App.kitName()) + '</button>' +
      '</div></div>';
    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('show'); });
    function close(thenOpen) {
      ov.classList.remove('show');
      setTimeout(function () { ov.remove(); if (thenOpen) App.openKit(); }, 250);
    }
    App.armButton(ov.querySelector('[data-act=later]'), function () { close(false); });  // DFM 104
    App.armButton(ov.querySelector('[data-act=open]'), function () { close(true); });
    App.holdFocus(ov, ov.querySelector('[data-act=later]'));   // V111 F-PLAT-K2: Later is the safe key, it only closes the card
  }

  /* ---------------- Agent Kit modal (pupil customisation) ---------------- */
  /* The kit's NAME on the two surfaces that were still literals in index.html —
     the modal's own heading and the chip's tooltip. Painted whenever the year is
     known, so a J2 girl's "Kit Locker" is headed Kit Locker. */
  App.paintKitName = function () {
    var h = document.querySelector('#kit-modal .kit-head h2');
    if (h) h.textContent = App.kitName();
    var chip = document.getElementById('agent-chip');
    if (chip) chip.title = kitWord_('openTip', { kit: App.kitName() });
  };

  App.openKit = function () {
    var s = App.state;
    if (!s.me) return; // not joined yet (staff preview of the join screen etc.)
    if (!s.kit) { App.toast('Your ' + App.kitName() + ' could not load — check your connection and refresh.'); return; }
    App.paintKitName();
    renderKit();
    App.openModal('kit-modal');
  };

  function kitClearanceXp_(level) {
    var cs = (App.state.kit && App.state.kit.clearances) || [];
    for (var i = 0; i < cs.length; i++) if (Number(cs[i].level) === Number(level)) return Number(cs[i].xp);
    return 0;
  }

  function renderKit() {
    var s = App.state;
    var reg = s.kit;
    var body = $('#kit-body');
    if (!reg || !body) return;
    var pos = App.clearanceFor(s.xp);
    var curTh = (s.me && s.me.th) || '';
    var curFx = (s.me && s.me.fx) || '';

    // clearance header: rank, XP, progress to the next rank
    var head = '<div class="kit-rank">' +
      '<div class="kit-rank-badge">' + Number(pos.cur.level) + '</div>' +
      '<div class="kit-rank-text">' +
      '<span class="kit-rank-name">' + esc(kitWord_('rankWord')) + ' ' + Number(pos.cur.level) +
      ' &mdash; ' + esc(pos.cur.name) + '</span>' +
      '<span class="kit-rank-xp">' + Number(s.xp) + ' XP</span>' +
      '</div></div>';
    if (pos.next) {
      var span = Number(pos.next.xp) - Number(pos.cur.xp);
      var into = Math.max(0, Number(s.xp) - Number(pos.cur.xp));
      var pct = span > 0 ? Math.min(100, Math.round(100 * into / span)) : 0;
      head += '<div class="kit-next"><div class="kit-next-track"><div class="kit-next-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="kit-next-label">' + Math.max(0, Number(pos.next.xp) - Number(s.xp)) + ' XP to ' +
        esc(kitWord_('rankWord')) + ' ' +
        Number(pos.next.level) + ' &mdash; ' + esc(pos.next.name) + '</span></div>';
    } else {
      head += '<div class="kit-next"><span class="kit-next-label maxed">' +
        esc(kitWord_('maxedLabel', { rank: kitWord_('rankWord').toLowerCase() })) + '</span></div>';
    }

    // interface themes
    var ever = App.everXp();
    /* If her points have gone DOWN (a teacher set an earlier lesson back to the
       start), the wardrobe will show items above her current rank. Say why, or
       the screen contradicts itself (rule 35). Only ever shown in that case. */
    if (ever > Number(s.xp)) {
      head += '<p class="kit-keeps">Your points went down when a lesson was set back to the start &mdash; ' +
        'but everything you had already unlocked is still yours to keep.</p>';
    }
    var themes = (reg.themes || []).map(function (t) {
      var needXp = kitClearanceXp_(t.clearance);
      var unlocked = ever >= needXp;
      var equipped = curTh ? String(t.id) === curTh : String(t.id) === App.defaultThemeId();
      var v = t.vars || {};
      var pv = '--pv0:' + (v['--space-0'] || '#060D1F') + ';--pv2:' + (v['--space-2'] || '#102040') + ';--pva:' + (v['--gold-hi'] || '#FFD84D');
      /* THE PREVIEW SHOWS THE LOOK (his K17d, 16 Aug 2026: "barely any
         difference in them"). Three near-identical dark rectangles with one dot
         told her nothing about what she was choosing, so a J2/J3 swatch also
         carries that look's own mid-tone and accent, and a still drawing of the
         motion it will bring. J1's swatch markup is deliberately untouched: the
         kit modal is a PIXEL-PINNED J1 surface (qa-j1-unchanged), a prettier
         preview is not DFM 208's legibility class, and J1 is locked — so the
         richer treatment is gated on the look's own year and J1 renders
         byte-identically by construction, not by luck. */
      var rich = (t.year === 'j2' || t.year === 'j3');
      if (rich) {
        pv += ';--pv3:' + (v['--space-3'] || '#1B2836') + ';--pvg:' + (v['--gold'] || '#FFD84D');
      }
      return '<button type="button" class="kit-theme' + (unlocked ? '' : ' is-locked') + (equipped ? ' is-equipped' : '') + '"' +
        ' data-theme="' + esc(t.id) + '" style="' + pv + '">' +
        (rich
          ? '<span class="kit-swatch is-rich sw-' + esc(t.fx || 'none') + '">' +
              '<span class="kit-swatch-node"></span><span class="kit-swatch-fx"></span>' +
              '<span class="kit-swatch-chips"><i></i><i></i><i></i></span>' +
            '</span>'
          : '<span class="kit-swatch"><span class="kit-swatch-node"></span><i></i><i></i><i></i></span>') +
        '<span class="kit-theme-name">' + esc(t.name) + '</span>' +
        '<span class="kit-theme-tag">' + esc(t.tag || '') + '</span>' +
        (equipped ? '<span class="kit-state on">Equipped</span>'
          : unlocked ? '<span class="kit-state go">Click to equip</span>'
          : '<span class="kit-state lock">&#128274; ' + esc(kitWord_('rankWord')) + ' ' +
            Number(t.clearance) + ' &middot; ' + needXp + ' XP</span>') +
        '</button>';
    }).join('');

    // insignia (incl. explicit None)
    var noneOn = !curFx;
    var chips = '<button type="button" class="kit-chip' + (noneOn ? ' is-equipped' : '') + '" data-insignia="">' +
      '<span class="kit-chip-glyph">&mdash;</span><span class="kit-chip-name">None</span></button>';
    chips += (reg.insignia || []).map(function (g) {
      var needXp = kitClearanceXp_(g.clearance);
      var unlocked = ever >= needXp;   // once earned, always hers
      var equipped = curFx === String(g.id);
      return '<button type="button" class="kit-chip' + (unlocked ? '' : ' is-locked') + (equipped ? ' is-equipped' : '') + '"' +
        ' data-insignia="' + esc(g.id) + '" data-clearance="' + Number(g.clearance) + '" data-need="' + needXp + '">' +
        '<span class="kit-chip-glyph">' + esc(g.glyph) + '</span>' +
        '<span class="kit-chip-name">' + esc(g.name) + '</span>' +
        (unlocked ? '' : '<span class="kit-chip-lock">&#128274;</span>') +
        '</button>';
    }).join('');

    /* HIS QUESTION, K17(a): "there are only 3 kits visible in the kit locker
       (same as J3), shouldn't there be far more... Is it a case that has more
       xp and lessons are added/unlocked, more kit interfaces become visible?"
       That IS the design (DFM 165 / K11c: a level exists only once its
       threshold is computed from a built lesson), but nothing on the screen
       said so, so three looks read as the whole collection. J1 has no note —
       all twelve of its looks are already there, and its modal is pinned. */
    var moreNote = kitWord_('moreNote');
    body.innerHTML = head +
      '<h3 class="kit-section">Interface</h3><div class="kit-themes">' + themes + '</div>' +
      (moreNote ? '<p class="kit-more">' + esc(moreNote) + '</p>' : '') +
      '<h3 class="kit-section">' + esc(kitWord_('insigniaLabel')) + ' <small>' +
      esc(kitWord_('insigniaNote')) + '</small></h3><div class="kit-chips">' + chips + '</div>' +
      '<p class="kit-foot">' + esc(kitWord_('foot')) + '</p>' +
      '<div class="confirm-actions" style="margin-top:6px"><button type="button" class="primary-btn" id="kit-done">Done</button></div>';

    body.querySelectorAll('.kit-theme').forEach(function (el) {
      el.onclick = function () { pickTheme(el, String(el.getAttribute('data-theme'))); };
    });
    body.querySelectorAll('.kit-chip').forEach(function (el) {
      el.onclick = function () { pickInsignia(el, String(el.getAttribute('data-insignia'))); };
    });
    var doneBtn = body.querySelector('#kit-done');
    if (doneBtn) doneBtn.onclick = function () { App.closeModal('kit-modal'); };
  }

  function lockedNudge_(el, clearance, needXp) {
    el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble');
    var short = Math.max(0, needXp - Number(App.state.xp));
    App.toast(kitWord_('lockedToast', { level: clearance, short: short }), 3200);
  }

  /* Equip = optimistic apply (instant, feels great) + server save; on a server
     refusal the previous kit is restored. The server re-checks clearance, so a
     DevTools call can't equip locked kit (cosmetic, but the rule is the rule). */
  function pickTheme(el, id) {
    var s = App.state;
    var th = kitTheme_(id);
    if (!th) return;
    if (el.classList.contains('is-locked')) { lockedNudge_(el, Number(th.clearance), kitClearanceXp_(th.clearance)); return; }
    var prev = (s.me && s.me.th) || '';
    var next = (id === App.defaultThemeId()) ? '' : id; // her year's default is stored as '' (record stays lean)
    if (prev === next) return;
    s.me.th = next;
    App.applyKit();
    renderKit();
    App.call('setKit', { themeId: next }).then(function (r) {
      if (!r || !r.ok) {
        s.me.th = prev;
        App.applyKit();
        renderKit();
        App.toast(r && r.error === 'kit-locked' ? 'That kit is above your clearance.' : 'Could not save your kit — try again.');
      } else {
        App.toast(kitWord_('savedToast'), 2000);
      }
    });
  }

  function pickInsignia(el, id) {
    var s = App.state;
    if (el.classList.contains('is-locked')) {
      lockedNudge_(el, Number(el.getAttribute('data-clearance')), Number(el.getAttribute('data-need')));
      return;
    }
    var prev = (s.me && s.me.fx) || '';
    if (prev === id) return;
    s.me.fx = id;
    App.applyKit();
    renderKit();
    App.call('setKit', { insigniaId: id }).then(function (r) {
      if (!r || !r.ok) {
        s.me.fx = prev;
        App.applyKit();
        renderKit();
        App.toast(r && r.error === 'kit-locked' ? kitWord_('insigniaLockedToast') : 'Could not save your kit — try again.');
      } else {
        App.toast(kitWord_('savedToast'), 2000);
      }
    });
  }

  /* ---------------- the codename toggle (DFM 226) ----------------
     She chose the codename and it is hers for the year, but it is HER name for
     herself: one click on it in the top corner shows her own first name, and
     one more puts the codename back. The choice is remembered on her own
     machine, under her own account, and travels nowhere else. */
  function realFirstName() {
    return String(App.state.name || '').trim().split(/\s+/)[0] || '';
  }
  function canToggleName() {
    return !!(App.state.codename && realFirstName());
  }
  function realNameKey() {
    return 'ks3dt-realname-' + (App.state.email || App.state.classCode || 'me');
  }
  function paintAgentName() {
    var s = App.state, el = $('#agent-name');
    if (!el) return;
    var real = realFirstName();
    var codename = s.codename ? 'Agent ' + s.codename : '';
    /* the last fallback is a nameless record, which the school's own accounts
       never produce — but "Agent" is J1's word, so even the unreachable case is
       the year's own (K1). */
    el.textContent = (s.showRealName && real) ? real : (codename || real || kitWord_('nameFallback'));
    var on = canToggleName();
    el.classList.toggle('name-toggle', on);
    el.setAttribute('title', !on ? '' : (s.showRealName
      ? 'Click to go back to your codename'
      : 'Click to show your own first name'));
  }

  function renderHub() {
    var s = App.state, man = s.man;
    $('#topbar-year').textContent = man.title;
    $('#hero-title').textContent = man.title;
    $('#hero-kicker').textContent = man.tagline || '';
    var who = s.codename ? 'Agent ' + s.codename : (s.name.split(' ')[0] || 'Agent');
    $('#hero-welcome').textContent = 'Welcome back, ' + who + '.';
    paintAgentName();
    $('#agent-xp').textContent = s.xp + ' XP';

    // Side quests never count toward the year ring or steal the hero CTA —
    // the 17-mission spine is the progress story; side quests are extras.
    var coreLessons = (man.lessons || []).filter(function (le) { return !le.side; });
    /* 25 Nov live walk: the big button used to point at the FIRST unfinished lesson and open it as a class lesson,
       so a pupil marked absent for Lessons 2-4 was sent into Lesson 2's class version ("While everyone logs in")
       while her class was on Lesson 5. Now: today's lesson (the newest open one she has not finished) comes first;
       with none, the first lesson she missed opens as a catch-up, exactly as its tile does. */
    /* 25 Nov live walk: a catch-up she has already started (she left it mid-way) comes before one she has not. */
    var doneCount = 0, continueTarget = null, continueStarted = false, catchupTarget = null, catchupStarted = false;
    coreLessons.forEach(function (le) {
      var st = lessonState(le);
      var started = !!(App.state.me && App.state.me.L && App.state.me.L[String(le.num)]);
      if (st.done) doneCount++;
      else if (st.flagged) {
        if (!catchupTarget || (started && !catchupStarted)) { catchupTarget = le; catchupStarted = started; }
      }
      else if (st.accessible && st.ready) { continueTarget = le; continueStarted = started; }
    });
    $('#ring-count').textContent = doneCount;
    var circ = 2 * Math.PI * 52;
    var fill = $('#ring-fill');
    fill.style.strokeDasharray = circ;
    fill.style.strokeDashoffset = circ * (1 - doneCount / (coreLessons.length || 1));

    var team = $('#hero-team');
    if (s.team && s.lb && s.lb.mode !== 'off') {
      team.hidden = false;
      team.innerHTML = '<span class="team-name">' + esc(s.team.name || 'Your team') + '</span><span class="team-xp">' + Number(s.team.teamXp || 0) + ' team XP</span>' +
        (s.team.revealed && s.team.members ? '<span class="team-members">' + s.team.members.map(esc).join(' &middot; ') + '</span>' : '<span class="team-members">teammates hidden for now&hellip;</span>');
    } else team.hidden = true;

    var cta = $('#hero-cta');
    if (continueTarget) {
      cta.hidden = false;
      /* 26 Nov walk (J3 L1): a lesson she left part-way said "Begin:" when no lesson was finished yet. */
      cta.textContent = ((doneCount || continueStarted) ? 'Continue: ' : 'Begin: ') + 'Lesson ' + continueTarget.num + ' — ' + continueTarget.title;
      cta.onclick = function () { App.openLesson(continueTarget.id, {}); };
    } else if (catchupTarget) {
      cta.hidden = false;
      cta.textContent = 'Catch up: Lesson ' + catchupTarget.num + ' — ' + catchupTarget.title;
      cta.onclick = function () { App.openLesson(catchupTarget.id, { catchup: true }); };
    } else cta.hidden = true;

    // public class board (only when the teacher deliberately enabled it)
    if (s.lb && s.lb.mode === 'public') {
      App.call('board').then(function (r) {
        if (!r || !r.ok || r.mode !== 'public' || !r.rows || !r.rows.length) return;
        if (App.state.lesson) return; // pupil moved on while we fetched
        var old = document.getElementById('class-board');
        if (old) old.remove();
        var rowsHtml = r.rows.map(function (row, i) {
          return '<div class="board-row' + (row.me ? ' me' : '') + '"><span class="board-rank">' + (i + 1) + '</span>' +
            '<span class="board-name">' + esc(row.label) + (row.me ? ' (you)' : '') + '</span>' +
            '<span class="board-v">' + Number(row.v) + (r.basis === 'completion' ? ' done' : ' XP') + '</span></div>';
        }).join('');
        var sec = document.createElement('section');
        sec.className = 'block'; sec.id = 'class-board';
        sec.innerHTML = '<h2 class="block-name" style="--blk:#E4B824">Class board</h2><div class="board-card-list">' + rowsHtml + '</div>';
        var boardEl = $('#board');
        boardEl.insertBefore(sec, boardEl.firstChild);
      });
    }

    // board grouped by block
    var blocks = {};
    (man.blocks || []).forEach(function (b) { blocks[b.id] = { meta: b, lessons: [] }; });
    (man.lessons || []).forEach(function (le) {
      (blocks[le.block] = blocks[le.block] || { meta: { name: '', color: '#4FA3D9' }, lessons: [] }).lessons.push(le);
    });
    var board = $('#board');
    board.innerHTML = '';
    Object.keys(blocks).forEach(function (bid) {
      var blk = blocks[bid];
      if (!blk.lessons.length) return;
      var sec = document.createElement('section');
      sec.className = 'block';
      sec.innerHTML = '<h2 class="block-name" style="--blk:' + esc(blk.meta.color) + '">' + esc(blk.meta.name) + '</h2><div class="tiles"></div>';
      var tiles = sec.querySelector('.tiles');
      blk.lessons.forEach(function (le) { tiles.appendChild(tile(le, blk.meta)); var rb = restartButton(le); if (rb) tiles.appendChild(rb); });
      board.appendChild(sec);
    });
  }

  /* Rule 413: in a test class the test pupil sends a lesson back to the start from
     the hub. The server refuses it in every other class; the button is only drawn here. */
  function restartButton(le) {
    var s = App.state;
    if (Number(s.test) !== 1 || !(s.me && s.me.L && s.me.L[String(le.num)])) return null;
    var name = le.side ? 'this side quest' : 'Lesson ' + le.num;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile-restart';
    b.setAttribute('data-num', String(le.num));
    var words = restartWords();
    var label = withName(words.button || 'Start {lesson} again', name);
    b.textContent = label;
    b.onclick = function () {
      App.confirm(label + '?', withName(words.clear || 'Everything you did in {lesson} will be cleared. You will begin at its first screen.', name), words.yes || 'Start it again', function (yes) {
        if (!yes) return;
        b.disabled = true;
        b.classList.add('is-busy');
        b.textContent = withName(words.busy || 'Clearing {lesson}…', name);
        App.call('testRestart', { lessonNum: String(le.num) }).then(function (r) {
          if (!r || !r.ok) {
            b.disabled = false; b.classList.remove('is-busy');
            b.textContent = label;
            App.toast(words.failed || 'That did not work. Click the button again.', 5000);
            return;
          }
          restartSeen[String(le.num)] = clientMinF_();
          forgetRun(le);
          App.refreshState().then(function () {
            if (App.state.lesson || $('#hub').hidden) return;
            renderHub();
            App.toast(withName(words.back || '{lesson} is back at the start. Click it to begin.', lessonName(le)), 4000);
          });
        });
      });
    };
    return b;
  }

  function tile(le, blockMeta) {
    var st = lessonState(le);
    var el = document.createElement('button');
    el.type = 'button';
    var cls = 'tile';
    if (st.done) cls += ' is-done';
    else if (st.accessible && st.ready) cls += ' is-open';
    else cls += ' is-locked';
    if (st.flagged) cls += ' is-flagged';
    if (le.side) cls += ' is-side';
    el.className = cls;
    el.style.setProperty('--blk', blockMeta.color || '#4FA3D9');
    // journey markup: a glowing node on the spine + a glass mission card
    el.innerHTML =
      '<span class="tile-icon">' + esc(le.icon || '📘') + '</span>' +
      '<span class="tile-card">' +
        '<span class="tile-num">' + esc(le.side ? 'Side Quest' : 'Lesson ' + le.num) + '</span>' +
        '<span class="tile-title">' + esc(le.title) + '</span>' +
        (le.story ? '<span class="tile-story">' + esc(le.story) + '</span>' : '') +
        '<span class="tile-tag">' + esc(le.tagline || '') + '</span>' +
        (st.done ? '<span class="tile-state done">&#10003; Complete</span>'
          : st.flagged ? '<span class="tile-state flag">Absent? Catch up</span>'
          : (st.accessible && st.ready) ? '<span class="tile-state open">' + (st.started ? 'Continue' : 'Ready') + '</span>'
          : '<span class="tile-state lock">&#128274;</span>') +
      '</span>';
    el.onclick = function () {
      if (st.flagged && !st.done) { App.openLesson(le.id, { catchup: true }); return; }
      if (st.accessible && st.ready) { App.openLesson(le.id, {}); return; }
      if (st.accessible && !st.ready) { App.toast('This lesson is being prepared — it will be ready before your class needs it.'); return; }
      el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble');
      App.toast('Locked — your teacher opens each lesson when it’s time.');
    };
    return el;
  }

  /* ---------------- LESSON PLAYER ---------------- */
  App.openLesson = function (lessonId, opts) {
    var man = App.state.man;
    var le = null;
    (man.lessons || []).forEach(function (l) { if (l.id === lessonId) le = l; });
    if (!le || !le.file) { App.toast('This lesson is being prepared.'); return; }
    /* Rule 42, no silent waits. The full-screen guard already covers the wait to
       open a lesson, but it was still saying "Getting your details" - the sign-in
       message - so the screen was telling her the wrong thing for five seconds.
       Restored afterwards, because sign-in shares this overlay. V100: one
       numbered attempt, so a slow fetch offers Try again and a late reply from
       an earlier attempt can never open the lesson a second time. */
    var my = guardWait('Opening your lesson&hellip;', function () { App.openLesson(lessonId, opts); });
    App.fetchContent(le.file).then(function (lesson) {
      if (!guardLive(my)) return;
      guardDone();
      App.state.lesson = lesson;
      App.state.lessonEntry = le;
      App.state.runAt = Number((App.state.runStamps || {})[String(le.num)] || 0);
      /* rule 97: pull this lesson's answer key in the background so every tap
         marks on this machine. Nothing waits on it - a tap that wins the race
         simply falls back to the server for that one answer. */
      App.state.localKeys = null;
      App.call('lessonKeys', { lessonId: le.id }).then(function (kr) {
        if (kr && kr.ok && kr.keys && App.state.lesson === lesson) App.state.localKeys = kr.keys;
      });
      App.state.catchup = !!(opts && opts.catchup);
      // Completed lessons re-open in REVIEW mode: everything is explorable again
      // (decision #10: pupils can always revisit) but nothing is re-recorded —
      // no XP re-awards, no exit/baseline overwrites.
      var recArr = (App.state.me && App.state.me.L) ? App.state.me.L[String(le.num)] : null;
      App.state.review = !!(recArr && Number(recArr[0]) === 2 && !App.state.catchup);
      App.state.chunkIdx = 0;
      App.state.chunks = buildChunks(lesson, App.state.catchup, App.state.review);
      /* DAMIEN, 3 Aug 2026: "needs to be more prominent on the screen and perhaps
         in gold rather than the same background colour". A toast disappears after
         three seconds; this stays up for the whole re-read. */
      var rvB = $('#review-banner');
      if (rvB) rvB.hidden = !App.state.review;
      $('#hub').hidden = true;
      /* V104 (W-HUB-1, live 29 Nov): opening the side quest showed J1 L6's last screen for a moment, because
         the player kept the last lesson's screen until the saved place loaded. Empty it first. */
      var oldHost = $('#chunk-host');
      if (oldHost) oldHost.innerHTML = '<p class="muted" style="padding:24px 4px">Loading…</p>';
      $('#player').hidden = false;
      $('#save-chip').hidden = true; // fresh lesson: chip appears on the first save
      $('#player-num').textContent = le.side ? 'Side Quest' : 'Lesson ' + le.num;
      $('#player-title').textContent = lesson.title;
      $('#player-xp').textContent = App.state.xp + ' XP';
      loadDraftThen(function () {
        // resume: skip chunks already completed on a previous visit/refresh
        // (review mode starts from the top instead — it's a re-read, not a resume)
        /* A teacher can send a lesson back to the start (30 Jul 2026). Her
           stamp lives on the class; a pupil's resume position lives in her own
           private storage, so the comparison has to happen here, on the
           pupil's own machine - and the stale draft is thrown away rather than
           left to resurrect on the next save. */
        var rstAt = Number((App.state.resets || {})[String(le.num)] || 0);
        /* 27 Dec 2026: a draft now carries the run it was made in (r), so this no
           longer rests on her clock; one from before that is still judged by time */
        var dr = App.state.draft || {};
        if (rstAt && (dr.r == null ? Number(dr.t || 0) < Math.floor(rstAt) : Number(dr.r) < App.state.runAt)) {
          App.state.draft = {};
          if (!App.state.draftUnavailable) App.sendSave({ lessonNum: String(le.num), draft: { t: clientTmin_() } });
        }
        var done = (App.state.review || !App.state.draft) ? [] : (App.state.draft.done || []);
        var idx = 0;
        /* V116 (J3 L7): a chunk set to come before the Do-Now counts as done once the Do-Now is, so work begun before it existed never repeats the Do-Now */
        var recapDone = done.indexOf('_recap') !== -1;
        while (idx < App.state.chunks.length - 1 && (done.indexOf(App.state.chunks[idx].id) !== -1 || (recapDone && App.state.chunks[idx].config && App.state.chunks[idx].config.beforeRecap))) idx++;
        App.state.chunkIdx = idx;
        /* 26 Nov live walk: J2/J3 L1 step 3 sends her to the green Saved word. On a resume her place
           came back from her saved record, so everything so far IS saved: show it now, not on her next save. */
        if (idx > 0 && !App.state.review && !App.state.draftUnavailable) { $('#save-chip').hidden = false; updateOutboxDot(); }
        renderRail(); mountChunk();
      });
    }).catch(function () {
      if (!guardLive(my)) return;
      guardDone();
      App.toast('Could not load the lesson — check your connection and try again.');
    });
  };

  function buildChunks(lesson, catchup, review) {
    var chunks = [], body = lesson.chunks || [];
    if (catchup) {
      chunks.push({ id: '_catchup', engine: 'catchupintro', title: 'You missed this one', minutes: 1, config: {} });
    }
    // review = a re-read of a completed lesson: no Do-Now (it would re-record
    // live retrieval data against the pupil's spacing history)
    /* V116 (J3 L7 Teach It To See): a lesson can put one short chunk before its Do-Now (config.beforeRecap).
       A re-read leaves it out, as it leaves out the Do-Now. Every other lesson has none, so nothing else moves. */
    body.forEach(function (c) { if (c.config && c.config.beforeRecap && !review) chunks.push(c); });
    body = body.filter(function (c) { return !(c.config && c.config.beforeRecap); });
    if (Number(lesson.num) > 1 && !review) {
      /* The Do-Now is built here rather than authored per lesson, so its round
         "?" help is carried here too (review finding S-2: every lesson's help
         must be about THAT screen). */
      chunks.push({ id: '_recap', engine: 'recap', title: 'Warm up', minutes: 3, config: {
        help: 'Five quick questions from past lessons. Click the answer you think is right. Read the reason, then go on to the next one. This is a warm-up, not a test.',
        /* catching up on her own, nobody else is logging in (25 Nov live walk) */
        soloTitle: 'First, a quick warm-up'
      } });
    }
    return chunks.concat(body);
  }

  function loadDraftThen(done) {
    App.call('loadDraft', { lessonNum: String(App.state.lessonEntry.num) }).then(function (r) {
      /* AUDIT FIX (26 Jul 2026): a FAILED call used to be indistinguishable from
         "no saved work yet" - apiLoadDraft always returns ok, so the empty branch
         was reachable only by transport failure. The pupil was then restarted at
         chunk 0 and her first Continue OVERWROTE the real draft: a four-second
         wifi blip destroyed a whole micro:bit build. Now a failure is remembered
         and every draft write is suppressed until a good read succeeds. */
      App.state.draftUnavailable = !(r && r.ok);
      App.state.draft = (r && r.ok && r.draft) ? r.draft : {};
      // V105: this page's own newest resume point wins over a server copy that may lag behind it
      var memo = (r && r.ok && !App.state.review) ? App.draftMemo(App.state.lessonEntry.num) : null;
      if (memo) App.state.draft = memo;
      if (App.state.draftUnavailable) {
        App.toast('Could not load your saved work — nothing will be overwritten. Refresh when your connection is back.', 6000);
      }
      done();
    });
  }

  /* DAMIEN, 3 Aug 2026: "once they complete a lesson ... they can jump to any
     part ... perhaps just check out a small section of it, example, the rules."
     A finished lesson already re-opens in REVIEW mode, which writes nothing, but
     the rail was decorative, so the only way back to the rules was to click
     forward through the whole hour. In review mode ONLY, every dot becomes a
     real button that jumps straight to that part, and a line under the rail
     names the part - a row of identical dots tells a twelve-year-old nothing on
     its own (rule 138.2). During a live run the rail stays exactly as it was:
     badges are completed in turn (DFM 37/41) and nothing here may skip them. */
  function railLabel(text) {
    var el = document.getElementById('rail-label');
    if (!el) return;
    var cur = App.state.chunks[App.state.chunkIdx];
    el.textContent = text
      ? 'Go to: ' + text
      : 'Finished — click any dot to look at that part again. You are on: ' + ((cur && cur.title) || '');
  }

  function renderRail() {
    var rail = $('#chunk-rail');
    var review = !!App.state.review;
    rail.innerHTML = '';
    rail.classList.toggle('reviewable', review);
    App.state.chunks.forEach(function (ch, i) {
      var cls = 'rail-dot' + (i < App.state.chunkIdx ? ' past' : i === App.state.chunkIdx ? ' now' : '') +
        (ch.badge ? ' badge-dot' : '');
      var d;
      if (review) {
        d = document.createElement('button');
        d.type = 'button';
        d.className = cls + ' rail-jump';
        d.setAttribute('aria-label', 'Go to ' + (ch.title || ('part ' + (i + 1))));
        d.onclick = function () {
          if (App.state.chunkIdx === i) return;
          /* A celebration pop (badge earned / clearance upgraded) is dismissed by
             its own buttons, which used to be the only way a chunk could change.
             Jumping is a second way, so the pop has to come down with it -
             otherwise it is left floating over the card she jumped to. */
          Array.prototype.forEach.call(document.querySelectorAll('.badge-pop'), function (ov) {
            ov.classList.remove('show');
            setTimeout(function () { ov.remove(); }, 250);
          });
          App.state.chunkIdx = i;
          mountChunk();          // re-renders the rail and its label
        };
        d.onmouseenter = d.onfocus = function () { railLabel(ch.title); };
        d.onmouseleave = d.onblur = function () { railLabel(null); };
      } else {
        d = document.createElement('span');
        d.className = cls;
      }
      d.title = ch.title || '';
      rail.appendChild(d);
    });

    var lab = document.getElementById('rail-label');
    if (!review) { if (lab) lab.remove(); return; }
    if (!lab) {
      lab = document.createElement('p');
      lab.id = 'rail-label';
      rail.parentNode.insertBefore(lab, rail.nextSibling);
    }
    railLabel(null);
  }

  function mountChunk() {
    var s = App.state;
    s.advancing = false;          // a chunk is on screen again: advancing is allowed
    var ch = s.chunks[s.chunkIdx];
    var host = $('#chunk-host');
    /* a drag copy lives on the PAGE, not the card: anything a drag left behind
       is swept before the next card opens, so nothing ever crosses a card
       (Orla's photo, 7 Oct 2026 — DragKit in engines.js) */
    if (global.DragKit) global.DragKit.sweep();
    if (global.PairKit && global.PairKit.clearPops) global.PairKit.clearPops(); // a pair card belongs to its part
    host.innerHTML = '';
    /* DFM 175, his 9 Aug instruction: "The layout of the cards should also be
       upgraded to be more aesthetically pleasing in this lesson - be inventive in
       the way you're delivering it... I feel there is something missing in terms
       of engagement." A lesson may name a SKIN, and only lessons that name one
       get any new styling - so Lessons 1 and 2, locked by DFM 176, render exactly
       the class string they rendered before. */
    var skin = (App.state.lesson && App.state.lesson.skin) ? ' skin-' + App.state.lesson.skin : '';
    host.className = 'chunk-host engine-' + ch.engine + skin;
    global.scrollTo(0, 0);
    renderRail();
    App.ping(); // fresh chunk position for the pairing/laggard picture
    var engine = global.Engines && global.Engines[ch.engine];
    if (!engine) {
      host.innerHTML = '<div class="card"><h2>' + esc(ch.title || '') + '</h2><p>This part is being prepared.</p>' +
        '<button class="primary-btn" type="button">Continue</button></div>';
      host.querySelector('button').onclick = function () { App.nextChunk(); };
      ShowMe.hide();
      return;
    }
    /* The part's starting job line goes up FIRST, so a part that names the job of the screen it opens on
       (sayStage at mount: the Rally after the scores are sent, a part reopened half-way) has the last word.
       The other way round, the starting line was written back over it: after sending her scores a J1 L3 pupil
       was still told to play two goes and send them (1 Jan 2027). */
    ShowMe.mount(ch);
    engine.mount(host, ch, App.engineCtx(ch));
  }
  /* Re-mount the chunk that is already on screen, from its saved draft.
     Added 2 Aug 2026 for the Reaction Rally wedge (review finding S-1): every
     other engine answers awardBadge with ctx.next(), so the "Saving your
     badge..." panel is replaced by the NEXT chunk. The Rally is the one engine
     that carries on in place - and it was painting its suspense room into a
     host that had just been wiped, so no pupil ever saw the reveal. It now
     rebuilds through this, which is exactly the route a refresh takes (draft
     .sub is saved BEFORE the badge, so the fresh mount lands in the suspense
     room). The resume path was already proven; nothing new is invented here. */
  App.remountChunk = mountChunk;

  App.engineCtx = function (ch) {
    var s = App.state;
    return {
      lesson: s.lesson,
      lessonEntry: s.lessonEntry,
      chunk: ch,
      draft: s.draft,
      preview: s.preview,
      call: App.call,
      markItem: function (itemId, choice) {
        /* DAMIEN, 31 Jul 2026 (rule 97): marking is instant. The key arrived in
           the background when the lesson opened; the server trip survives only
           for a tap that beats the key fetch or a fetch the wifi ate. A resolved
           promise settles before the next paint, so the Checking state never
           even renders on this path. */
        var k = s.localKeys && s.localKeys[itemId];
        if (k && k.a != null) {
          return Promise.resolve({ ok: true, correct: Number(choice) === Number(k.a),
            correctIdx: Number(k.a), explain: String(k.explain || ''), local: 1 });
        }
        return App.call('mark', { lessonId: s.lesson.id, itemId: itemId, choice: choice });
      },
      review: s.review,
      catchup: s.catchup,
      saveEvent: function (payload) {
        if (s.review) return Promise.resolve({ ok: true, xp: s.xp });
        payload = payload || {};
        // AUDIT FIX: with the draft unread, an engine's own progress save would
        // overwrite the stored draft with a blank one. Keep the XP/badge half.
        if (s.draftUnavailable && payload.draft) delete payload.draft;
        payload.lessonNum = String(s.lessonEntry.num);
        // V105: a save that only moves her resume point waits for a pause (save jam)
        if (isDraftOnly(payload)) { App.queueDraft(payload.lessonNum, payload.draft); return Promise.resolve({ ok: true, xp: s.xp, queued: 1 }); }
        if (s.pendingMin >= 1) { payload.minDelta = Math.round(s.pendingMin); s.pendingMin = 0; }
        return App.sendSave(payload).then(function (r) {
          if (r && r.ok && r.xp != null) { s.xp = Number(r.xp); syncXp(); }
          return r;
        });
      },
      saveDraft: function (data) {
        s.draft = data;
        if (s.review || s.draftUnavailable) return Promise.resolve({ ok: true, xp: s.xp });
        App.queueDraft(String(s.lessonEntry.num), data);
        return Promise.resolve({ ok: true, xp: s.xp, queued: 1 });
      },
      awardBadge: function (badge, detail) {
        /* DAMIEN, 3 Aug 2026: "the pupil is still able to claim badges, which is
           misleading since they've already been claimed". Nothing was ever
           re-awarded, but the card said "Badge earned" a second time. */
        if (s.review) return App.badgeCelebration(Object.assign({}, badge, { xp: 0, already: true }));
        // every badge carries a detail key: the server's XP idempotency rule
        // only grants XP when the event introduces a NEW key
        var d = detail || ('b' + String(badge.id || 'x') + '=1');
        /* LIVE BUG (30 Jul 2026): the save used to start only AFTER the pupil
           dismissed the badge, and the finished activity stayed on screen the
           whole time. On the real app that is a two-second window in which the
           old Finish button is still sitting there asking to be pressed - and
           pressing it skipped the next chunk for good. So: start saving
           immediately, and the moment the badge is dismissed put a plain
           "saving" panel up, so there is never a stale control to click. */
        var xpBefore = Number(s.xp) || 0;
        var save = App.engineCtx(ch).saveEvent({ xp: badge.xp || 0, detail: d });
        /* V108 (F-J1L6-B1, live walk 30 Nov): on a redo the card said "Badge
           earned +20 XP" though the server gave no XP (its key was already
           stored). The page cannot know that until the save answers, so the open
           card corrects itself the moment the XP total comes back unchanged. */
        if (Number(badge.xp || 0) > 0) save.then(function (r) {
          if (r && r.ok && !r.queued && r.xp != null && Number(r.xp) <= xpBefore) App.badgeAlreadyHeld();
        });
        return App.badgeCelebration(badge).then(function () {
          var host = $('#chunk-host');
          if (host) host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>Saving your badge&hellip;</span></div>';
          return save;
        });
      },
      toast: App.toast,
      confirm: App.confirm,
      next: App.nextChunk
    };
  };

  function syncXp() {
    $('#agent-xp').textContent = App.state.xp + ' XP';
    $('#player-xp').textContent = App.state.xp + ' XP';
  }

  App.badgeCelebration = function (badge) {
    return new Promise(function (resolve) {
      var ov = document.createElement('div');
      ov.className = 'badge-pop';
      /* DAMIEN, 3 Aug 2026: on a re-read the badge was never re-awarded, but the
         card still said "Badge earned" — so it read as though she had just won it
         again. It now says plainly that she already has it (rule 35). */
      ov.innerHTML = '<div class="badge-pop-card' + (badge.already ? ' already' : '') + '">' +
        '<img src="' + esc(App.asset(badge.icon)) + '" alt="">' + App.badgeCardWords(badge) +
        '<button class="primary-btn" type="button">' + (badge.already ? 'Keep looking' : 'Onward') + '</button></div>';
      ov.querySelector('.badge-pop-card')._badge = badge;
      document.body.appendChild(ov);
      requestAnimationFrame(function () { ov.classList.add('show'); });
      App.armButton(ov.querySelector('button'), function () {   // DFM 104
        ov.classList.remove('show');
        setTimeout(function () { ov.remove(); resolve(); }, 250);
      });
      App.holdFocus(ov, ov.querySelector('.badge-pop-card > button.primary-btn'));   // V111 F-PLAT-K2
    });
  };

  /* The words on the badge card. One place, so the card that turns into the
     already-held card (V108, below) shows the very same words as a re-read. */
  App.badgeCardWords = function (badge) {
    return (badge.already
          ? '<h2>You already have this badge</h2><p class="badge-pop-name">' + esc(badge.name) + '</p>' +
            '<p class="badge-pop-already">You earned it the first time you did this lesson. Looking through it again does not change anything you have already done.</p>'
          : '<h2>Badge earned</h2><p class="badge-pop-name">' + esc(badge.name) + '</p>') +
        (!badge.already && Number(badge.xp || 0) > 0 ? '<p class="badge-pop-xp">+' + Number(badge.xp) + ' XP</p>' : '');
  };

  /* V108 (F-J1L6-B1): the server gave no XP, so she held this badge already.
     Turn the open "Badge earned +20 XP" card into the already-held card in place. */
  App.badgeAlreadyHeld = function () {
    var card = document.querySelector('.badge-pop .badge-pop-card');
    if (!card || card.classList.contains('already')) return;
    card.classList.add('already');
    var btn = card.querySelector('button'), tmp = document.createElement('div');
    tmp.innerHTML = App.badgeCardWords({ name: (card._badge && card._badge.name) || '', already: true });
    [].slice.call(card.querySelectorAll('h2, .badge-pop-name, .badge-pop-xp')).forEach(function (n) { n.remove(); });
    while (tmp.firstChild) card.insertBefore(tmp.firstChild, btn);
  };

  App.nextChunk = function () {
    var s = App.state;
    /* Belt and braces for the 30 Jul live bug: whatever calls this, one advance
       per mounted chunk. Two calls in a row used to mark the NEXT chunk
       complete without ever showing it, and saved progress made that permanent. */
    if (s.advancing) return;
    s.advancing = true;
    // record completion for refresh-resume (fire-and-forget draft save)
    var doneId = !s.review && s.chunks[s.chunkIdx] && s.chunks[s.chunkIdx].id;
    if (doneId) {
      s.draft = s.draft || {};
      s.draft.done = s.draft.done || [];
      if (s.draft.done.indexOf(doneId) === -1) s.draft.done.push(doneId);
      var payload = { lessonNum: String(s.lessonEntry.num) };
      if (!s.draftUnavailable) { s.draft.t = clientTmin_(); payload.draft = s.draft; } // AUDIT FIX: never clobber an unread draft
      // flush accumulated active minutes with the chunk-advance save (review
      // finding: minutes were silently dropped unless a badge happened to fire)
      if (s.pendingMin >= 1) { payload.minDelta = Math.round(s.pendingMin); s.pendingMin = 0; }
      App.sendSave(payload);
    }
    if (s.chunkIdx < s.chunks.length - 1 && !s.endNow) { s.chunkIdx++; mountChunk(); }
    else { s.endNow = false; finishLesson(); }
  };
  /* J2 L5: the last card's Finish skips the optional free flight. The card's chunk is recorded done as
     nextChunk records it, then the lesson ends. */
  App.finishLesson = function () { App.state.endNow = true; App.nextChunk(); };

  function finishLesson() {
    var s = App.state;
    s.advancing = false;
    ShowMe.hide();
    if (global.PairKit) global.PairKit.stop();
    var wasCatchup = s.catchup;
    var num = String(s.lessonEntry.num);
    var caught = { lessonNum: num };
    if (wasCatchup) App.call('catchup', caught).then(function (r) { if (!r || !r.ok) App.enqueue('catchup', caught); });
    var ov = document.createElement('div');
    ov.className = 'badge-pop show';
    ov.innerHTML = '<div class="badge-pop-card finish">' +
      '<div class="finish-glyph">&#127942;</div>' +
      /* the last J1 literal on the shared finish overlay: a J2 girl ended her
         first hour on "Mission complete" (found by the J2 L1 cold read) */
      /* V103 (29 Nov live walk): the side quest ended on "Mission complete"; a lesson may name its own */
      '<h2>' + esc((s.lesson && s.lesson.finishTitle) || kitWord_('finishTitle')) + '</h2><p class="badge-pop-name">' + esc(s.lesson.title) + '</p>' +
      '<p class="badge-pop-xp">' + App.state.xp + ' XP total</p>' +
      '<button class="primary-btn" type="button">Back to ' + esc(App.hubName()) + '</button></div>';
    document.body.appendChild(ov);
    App.armButton(ov.querySelector('button'), function () {   // DFM 104
      ov.remove();
      guardToHub();
    });
    App.holdFocus(ov, ov.querySelector('button'));   // V111 F-PLAT-K2
  }

  /* Back to the hub after a lesson: the hub is shown whatever the reply (a lost
     call keeps the board she already had), but a slow one now offers Try again
     and only the newest attempt paints (V100). */
  function guardToHub() {
    var my = guardWait('Getting your details&hellip;', guardToHub);
    App.refreshState().then(function () {
      if (!guardLive(my)) return;
      guardDone();
      showHub();
    });
  }

  App.confirmLeaveLesson = function () {
    /* DAMIEN, 3 Aug 2026: in REVIEW this claimed her progress was saved. Nothing
       is written during a review (proven by qa-review-jump), so the message was
       simply untrue - rule 35. It now says what is actually happening. */
    var finished = !App.state.review && (App.state.lessonFiled ||
      (App.state.lessonEntry && lessonState(App.state.lessonEntry).done));
    var leaveBody = App.state.review
      ? 'This lesson is already finished and nothing you do here is recorded, so there is nothing to save. You can come back and look through it any time.'
      /* 25 Nov walks: after Send & finish this still said "Your progress so far is saved".
         The finished line is registry text (themes.json kits.<year>.leaveFinished), so the
         language gates read it; a cached registry without it falls back to the old line. */
      : (finished && App.kitWord('leaveFinished')) ||
        'Your progress so far is saved — you can come back to where you left off.';
    App.confirm('Leave the lesson?', leaveBody, 'Leave', function (yes) {
      if (!yes) return;
      if (global.PairKit) global.PairKit.stop(); // never poll a channel from the hub
      // flush active minutes so a pupil who worked but didn't finish a badge
      // still counts as present for absence inference
      App.flushDraft(); // V105: her newest resume point goes before she leaves
      if (App.state.lesson && !App.state.review && App.state.pendingMin >= 1) {
        App.sendSave({ lessonNum: String(App.state.lessonEntry.num), minDelta: Math.round(App.state.pendingMin) });
        App.state.pendingMin = 0;
      }
      guardToHub();
    });
  };

  /* Exit submission: 0-5s random jitter (red team #3), retry, outbox fallback. */
  App.submitExit = function (payload, onDone) {
    payload.lessonId = App.state.lesson.id;
    payload.classCode = App.state.classCode;
    stampRun('submitExit', payload);
    holdFinish(payload);
    App.flushDraft(); // V105: the resume point first, so the report never waits behind it
    var wait = Math.floor(Math.random() * 5000);
    setTimeout(function () {
      var attempts = 0;
      (function go() {
        attempts++;
        App.call('submitExit', payload).then(function (r) {
          if (r && (r.ok || r.error === 'restarted')) dropFinish(payload);
          if (r && r.ok) {
            App.state.lessonFiled = true;
            if (r.xp != null) { App.state.xp = Number(r.xp); syncXp(); }
            onDone(r);
          } else if (r && r.error === 'restarted') { return;   // onRestarted takes her to the hub
          } else if (attempts < 3) setTimeout(go, 1200 * attempts);
          else { dropFinish(payload); App.enqueue('submitExit', payload); onDone(null); }
        });
      })();
    }, wait);
  };

})(window);
