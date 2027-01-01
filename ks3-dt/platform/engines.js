/* OLS KS3 DT — activity engines. Each engine mounts one lesson chunk:
   Engines[type].mount(host, chunk, ctx). Engines call ctx.awardBadge(chunk.badge)
   when the chunk carries a badge, then ctx.next().
   Marking is ALWAYS server-side (ctx.markItem / recap / exit APIs) — no answer
   keys exist client-side (red team #1). */
(function (global) {
  'use strict';

  var Engines = global.Engines = {};
  var esc = function (s) { return App.esc(s); };
  /* the job line follows the screen inside a part (V99) */
  var sayJob = function (job, steps, ring) { if (App.showMe && App.showMe.say) App.showMe.say(job, steps, ring); };
  /* V102 (29 Nov live walk, J1 L2): a part whose screens each ask for something different names each
     screen's job and steps. The words are the content's own ({job, showMe, soloJob, soloShowMe}). */
  var sayStage = function (o, solo) {
    if (!o) return;
    var job = (solo && o.soloJob) || o.job;
    /* V103: o.ring [{sel, tag, all}] names what Show me rings on this screen */
    if (job) sayJob(job, (solo && o.soloShowMe) || o.showMe || null, o.ring || null);
  };
  /* V102: a card that replaces the one she pressed at the foot of the page opened scrolled down, with its
     title under the sticky job line (live: the next rung's name was hidden). Bring its top clear. */
  function clearTop(el) {
    var jw = document.getElementById('job-wrap');
    for (var k = 0; k < 4; k++) {
      if ((global.scrollY || global.pageYOffset || 0) <= 0) return;
      var jr = (jw && !jw.hidden) ? jw.getBoundingClientRect() : null;
      var room = (jr && jr.top < global.innerHeight / 2) ? jr.bottom : 0;
      var d = el.getBoundingClientRect().top - room - 12;
      if (d >= -2) return;
      try { global.scrollBy(0, Math.round(d)); } catch (e) { return; }
    }
  }
  /* Resolve repo-relative asset paths through App.asset so engine-rendered media
     works under the hosted (googleusercontent) origin too. Absolute URLs pass through. */
  var asset = function (p) { return /^https?:/i.test(String(p)) ? p : App.asset(p); };

  /* DFM 192a — the ONLY markup a pupil string may carry, and the only formatter
     allowed to build it. Damien's hook-card ask was that key words stand out
     ("fault", "BUG", "QA"…), and briefing lines render as plain text today.
     ORDER MATTERS: escape the WHOLE line first, so nothing a content author
     types can become live HTML, THEN turn **paired** markers into <b>. An
     unmatched ** renders literally. Every line that carries no ** comes back
     byte-identical to esc(line) — that equality is the lock control (DFM 176)
     that keeps L1/L2/L3/L5's hooks unchanged, asserted in qa-l4-visual. */
  function fmtBold(s) {
    return esc(String(s == null ? '' : s)).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  }
  /* exposed so the harness can run every other lesson's lines through the real
     function rather than a copy of it (a copy would pass while the engine drifts) */
  App.fmtBold = fmtBold;

  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  }
  /* LIVE BUG (30 Jul 2026): a chunk could be finished TWICE. On the real app a
     save takes a second or two, so after the badge pop closed the pupil was
     still looking at the old screen and its Finish button - and the second
     click advanced her a SECOND time, marking the NEXT chunk complete without
     ever showing it. Badge 2 and the whole Vault were lost that way, with no
     route back. One finish per mounted chunk, always. */
  /* `bonus` is added to the badge's own XP — the standing +5 stretch pattern,
     for engines whose stretch is inside their own chunk. It is always OPTIONAL
     and defaults to 0, so every existing caller behaves identically. Anything
     that uses it must stay inside the server's 40-XP-per-event ceiling, which
     qa-xp-ceiling computes from the content and enforces at the pack. */
  /* `earned` defaults to TRUE and only the two paired set-pieces pass it false.
     THE FAULT IT FIXES: the Match and the Swap carry a way-out on every screen,
     including the very first, and pressing it called straight through to here —
     which awards the chunk's badge whenever the chunk has one. So a pupil could
     open the Prediction Match, press the way out, and be handed twelve XP and a
     badge for having predicted nothing, on a card whose own words say the Match
     pays "as long as you play all six rounds". That is a sentence the screen
     contradicts (DFM 35), and it is the kind of thing only a walk finds.
     Leaving early still WORKS — the way out is never a trap (DFM 265c) — it
     simply does not pay, it says so before she commits, and the detail is still
     recorded so the Live tab shows how far she really got. */
  /* An explain is one sentence for every answer, or (J3 L4 The Rescue) a JSON list with one line per
     option, in option order: she reads the line for the option she clicked. A warm-up's options are
     shuffled on the server, so its lines come keyed by the option's own words ({"byOption":{...}},
     made by pack-content from a list): she still reads the line for the words she clicked (25 Nov 2026). */
  function explainFor(ex, i, words) {
    var c = typeof ex === 'string' ? ex.charAt(0) : '';
    if (c === '[' || c === '{') {
      try {
        var a = JSON.parse(ex);
        if (Array.isArray(a)) return a[Number(i)] || '';
        if (a && a.byOption && typeof a.byOption === 'object') return String(a.byOption[String(words)] || '');
      } catch (e) { /* plain text */ }
    }
    return ex;
  }

  /* A full-screen lesson frame sits just under the lesson bar. V101 (29 Nov live walk): a pupil who scrolled down a
     list (the J1 L6 extra jobs at school size) and opened a job had the bar measured while it was scrolled off the
     top, so the frame went to the very top: the lesson bar vanished and the frame's own Back and Finish buttons hid
     under the site's top bar. The page goes back to the top first, then the bar is measured. */
  function rescueTop(wrap) {
    if ((global.scrollY || global.pageYOffset || 0) > 0) { try { global.scrollTo(0, 0); } catch (e) {} }
    var bar = document.querySelector('#player .player-top');
    wrap.style.setProperty('--rescue-top', Math.max(0, Math.round(bar ? bar.getBoundingClientRect().bottom : 0)) + 'px');
  }

  function finishChunk(ctx, detail, bonus, earned, busyHost) {
    if (ctx._finished) return;
    ctx._finished = true;
    if (earned === false) {
      /* V102 (29 Nov live walk): the skip button sat still for seconds while this saved; show it is working */
      if (busyHost) busyHost.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>Saving&hellip;</span></div>';
      var q = ctx.saveEvent({ xp: 0, detail: detail || '' });
      if (q && q.then) q.then(function () { ctx.next(); }, function () { ctx.next(); });
      else ctx.next();
      return;
    }
    if (ctx.chunk.badge) {
      var b = Number(bonus || 0)
        ? Object.assign({}, ctx.chunk.badge, { xp: Number(ctx.chunk.badge.xp || 0) + Number(bonus) })
        : ctx.chunk.badge;
      ctx.awardBadge(b, detail).then(function () { ctx.next(); });
    } else ctx.next();
  }
  /* DFM 290: a server call that never answers is a failure like any other —
     it must count towards the way out, not spin for ever. Local to the
     inspection cards; App.call itself is untouched (its saves queue to the
     outbox and must not be raced). Timer cleared on settle so a harness does
     not sit on a 25 s timer. */
  function callWithin(ctx, action, params) {
    if (typeof setTimeout !== 'function') return ctx.call(action, params);
    var ms = Number(global.OLS_CALL_TIMEOUT_MS) || 25000;
    var timer;
    return Promise.race([
      ctx.call(action, params),
      new Promise(function (resolve) {
        timer = setTimeout(function () { resolve({ ok: false, error: 'timeout' }); }, ms);
      })
    ]).then(function (r) { clearTimeout(timer); return r; },
            function () { clearTimeout(timer); return { ok: false, error: 'transport' }; });
  }
  /* the skip event names what the check answered — short, lower-case, safe */
  function whyOf(r) {
    var w = (r && r.error) ? String(r.error) : 'transport';
    return w.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20) || 'unknown';
  }
  /* mirror of the server's vhash_ - the vault placement check compares salted
     hashes so the answer map never reaches the client in plaintext */
  function vhash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(16);
  }

  /* ================= DragKit — ONE DRAG, ENDED EXACTLY ONCE ==================
     ORLA'S PHOTO, 7 Oct 2026 (J2 Lesson 3, "a number of students across the
     lesson series"): copies of code lines frozen over the card, and carried on
     to the NEXT card. Each drag engine ended its gesture on ONE signal only —
     "the button was let go", delivered to the very line being dragged. When that
     signal never came (the window lost focus mid-drag, a second finger landed,
     the line was redrawn or the card changed under the pointer) nothing else
     ever removed the floating copy, and because the copy lives on the PAGE, not
     the card, it followed her from card to card. The same lost ending left the
     line itself half-faded and still wired to the old drag, so it would not pick
     up properly again — "stuck", "won't follow the mouse".
     Every drag engine now starts its gesture here, and the gesture ends exactly
     once, on WHICHEVER comes first:
       - the release (pointerup) — the only ending that DROPS;
       - pointercancel, lost pointer capture (the line left the page), the window
         losing focus, the tab being hidden, the mouse moving with no button
         held (the release happened somewhere this page never heard), or a new
         drag starting — all of which put the line back where it was.
     The listeners sit on the WINDOW, in the capture phase, so they hear this
     pointer whatever element it is over and whether or not capture held.
     ONE DRAG AT A TIME: a second finger is ignored, and a new press cancels
     anything left over. SCROLLING IS PART OF THE DRAG: the page scrolls itself
     when she holds a line at the top or bottom edge, and each engine re-measures
     its drop zones when the page moves (it caches them, for smoothness).
     `qa-drag-ends` drives all of this with real mouse and touch input on every
     drag card in every lesson, with Version 69 as the control that must fail. */
  var DragKit = global.DragKit = {
    active: null,
    /* everything a drag can leave on the page; App.mountChunk calls this on
       every card change, and every new drag calls it first */
    sweep: function () {
      if (DragKit.active) DragKit.active.cancel();
      Array.prototype.forEach.call(
        document.querySelectorAll('[data-drag-ghost], body > .parsons-ghost, body > .pyrun-ghost'),
        function (g) { if (g.parentNode) g.parentNode.removeChild(g); });
    },
    /* h.move(ev) -> true once the engine counts it as a real drag;
       h.end(released, x, y) — released is true ONLY for a real pointerup;
       h.scroll() (optional) — the page moved under the drag */
    start: function (node, e, h) {
      if (e.isPrimary === false) return null;
      DragKit.sweep();
      var pid = e.pointerId, done = false, live = false, lastY = e.clientY, edgeRaf = 0;
      var EDGE = 56, MAXV = 22;
      var g = { cancel: function () { finish(false, NaN, NaN); } };
      function finish(released, x, y) {
        if (done) return;
        done = true;
        if (DragKit.active === g) DragKit.active = null;
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onUp, true);
        window.removeEventListener('pointercancel', onUp, true);
        window.removeEventListener('lostpointercapture', onLost, true);
        window.removeEventListener('blur', g.cancel);
        document.removeEventListener('visibilitychange', onHide);
        document.removeEventListener('scroll', onScroll, true);
        if (edgeRaf) { cancelAnimationFrame(edgeRaf); edgeRaf = 0; }
        try { node.releasePointerCapture(pid); } catch (err) { /* already gone */ }
        h.end(released, x, y);
      }
      function onMove(ev) {
        if (ev.pointerId !== pid) return;
        /* a mouse moving with no button down: the release happened where this
           page never heard it, so the drag is over */
        if (ev.pointerType === 'mouse' && ev.buttons === 0) { finish(false, ev.clientX, ev.clientY); return; }
        lastY = ev.clientY;
        if (h.move(ev)) { live = true; if (!edgeRaf) edgeRaf = requestAnimationFrame(edge); }
      }
      function onUp(ev) {
        if (ev.pointerId !== pid) return;
        finish(ev.type === 'pointerup', ev.clientX, ev.clientY);
      }
      /* fires AFTER pointerup on a normal drop (already finished by then), so
         reaching here means capture went without a release: the line was
         removed or redrawn under the pointer */
      function onLost(ev) { if (ev.pointerId === pid) finish(false, NaN, NaN); }
      function onHide() { if (document.hidden) finish(false, NaN, NaN); }
      function onScroll() { if (live && h.scroll) h.scroll(); }
      /* holding a line near the top or bottom edge scrolls the page, faster the
         closer she is, so a box below the fold can be reached mid-drag */
      function edge() {
        edgeRaf = 0;
        if (done || !live) return;
        var H = window.innerHeight, v = 0;
        if (lastY > H - EDGE) v = Math.min(MAXV, Math.ceil((lastY - (H - EDGE)) / EDGE * MAXV));
        else if (lastY < EDGE) v = -Math.min(MAXV, Math.ceil((EDGE - lastY) / EDGE * MAXV));
        if (!v) return;
        var before = window.pageYOffset;
        window.scrollBy(0, v);
        if (window.pageYOffset !== before) edgeRaf = requestAnimationFrame(edge);
      }
      try { node.setPointerCapture(pid); } catch (err) { /* the window listeners still hear it */ }
      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', onUp, true);
      window.addEventListener('pointercancel', onUp, true);
      window.addEventListener('lostpointercapture', onLost, true);
      window.addEventListener('blur', g.cancel);
      document.addEventListener('visibilitychange', onHide);
      document.addEventListener('scroll', onScroll, true);
      DragKit.active = g;
      return g;
    }
  };

  /* ================= PairKit (ARCHITECTURE section 12) ======================
     Auto-pairing + the monitored "Comms Channel". Any engine can gate its
     activity on PairKit.ensure(): the callback gets 'social' (auto-pairing
     switched off for the class - one machine, the original prompts), 'solo'
     (catch-up / review / teacher release / last agent standing) or 'paired'
     (live pair or trio + a ~2s polled channel). The waiting room, chat dock
     and identity-reveal card all live here so every future paired engine
     reuses them wholesale. */
  var PairKit = global.PairKit = {
    st: null, _pollT: null, _chT: null, _handler: null, _onPoll: null, _dock: null, _seen: null,
    _onEnd: null, _hooks: null,
    /* ---- WHAT THE CHANNEL HAS SAID, KEPT (S6b, 28 Aug 2026) --------------
       A beat that arrived while no screen was listening used to be GONE. The
       channel dispatched it, `_seen` marked it, and if the pupil was between
       screens at that moment — still filling in her report while her partner's
       run had already started — she lost the start of her own bot's session
       for ever, with nothing on any screen to say so. There was no backfill
       because there was nothing to back-fill FROM.
       So the pairing keeps its own transcript, in sequence order, and a screen
       that registers late is handed the whole thing (see `onEvent`). It is the
       CLIENT route on purpose: the channel already stores the messages, the
       server's own history is what fills this after a reload, and nothing on
       the server side had to move for it. */
    _log: null,
    LOG_KEEP: 300,
    transcript: function () { return (PairKit._log || []).slice(); },

    /* ---- THE PACED SEND QUEUE (S6a) -------------------------------------
       THE ROOT CAUSE, found in the server and confirmed on both sides
       (dev-server.js `doPairSend`, PathB_Code.gs `apiPairSend`): a member may
       send at most ONE channel message per second, and the refusal is
       `{ok:false, error:'too-fast'}` — silent, because the Swap's relay never
       read the reply. A bot that asks two questions and prints three lines
       fires seven sends inside two seconds, so most of them never existed:
       that is his missing second question and every missing printed line.
       `send` is left exactly as it is, because the chat dock depends on its
       immediate answer and shows its own "one message a second" toast to a
       pupil who is TYPING — a deliberate act she can simply repeat. A machine
       relay is not: a beat that is refused must be sent, not lost. So machine
       traffic goes through `relay`, which holds one in flight at a time, waits
       out the server's own limit, and retries. Order is therefore the order it
       was queued, which is what makes the watch feed's sequence honest. */
    RELAY_GAP_MS: 1100,
    _q: null, _qT: null, _qBusy: false,
    relay: function (ctx, kind, text) {
      return new Promise(function (done) {
        PairKit._q = PairKit._q || [];
        PairKit._q.push({ ctx: ctx, kind: kind, text: String(text || ''), done: done, tries: 0 });
        PairKit._pump();
      });
    },
    _pump: function () {
      if (PairKit._qBusy || !PairKit._q || !PairKit._q.length) return;
      if (!PairKit.st) {                       /* the pair is gone: settle, never hang */
        PairKit._q.splice(0, PairKit._q.length).forEach(function (j) { j.done({ ok: false, error: 'no-pair' }); });
        return;
      }
      PairKit._qBusy = true;
      var j = PairKit._q[0];
      var again = function () {
        PairKit._qBusy = false;
        PairKit._qT = setTimeout(function () { PairKit._pump(); }, PairKit.RELAY_GAP_MS);
      };
      PairKit.send(j.ctx, j.kind, j.text).then(function (r) {
        if (r && r.ok) { PairKit._q.shift(); j.done(r); return again(); }
        /* the server's own rate limit: wait it out. Anything else is a real
           refusal and is reported rather than retried for ever — a queue that
           never empties is its own kind of silent failure (DFM 42). */
        if (r && r.error === 'too-fast' && ++j.tries < 12) return again();
        PairKit._q.shift(); j.done(r || { ok: false, error: 'transport' });
        return again();
      }, function () {
        if (++j.tries < 12) return again();
        PairKit._q.shift(); j.done({ ok: false, error: 'transport' });
        return again();
      });
    },

    stop: function () {
      PairKit._stopGen = (PairKit._stopGen || 0) + 1;
      if (PairKit._pollT) { clearTimeout(PairKit._pollT); PairKit._pollT = null; }
      if (PairKit._chT) { clearTimeout(PairKit._chT); PairKit._chT = null; }
      if (PairKit._qT) { clearTimeout(PairKit._qT); PairKit._qT = null; }
      if (PairKit._hintT) { clearInterval(PairKit._hintT); PairKit._hintT = null; } /* V114 J1-B */
      PairKit._handler = null; PairKit._onPoll = null; PairKit._dock = null; PairKit._onEnd = null;
      PairKit.clearPops();
    },

    /* A PAIRING CARD NEVER OUTLIVES ITS PART (28 Nov 2026 live walk). The NO PARTNER
       card is on the page, not the card host, so a pupil who left the lesson while it
       was up found it floating over Lesson 1. Every way out of a part (stop, a new
       chunk, the hub) takes the partner / three / solo cards down with it. */
    clearPops: function () {
      Array.prototype.forEach.call(document.querySelectorAll('.pair-pop'), function (p) { p.remove(); });
    },

    /* ---- THE FIRST-MEETING WORDINGS ARE THE LESSON'S, NOT THE ENGINE'S -----
       K32(b): J2 and J3 pupils never sat J1 Lesson 1, so their first paired
       lesson gets the FULL introduction treatment — and in its own year's voice,
       not the Vault's. Every sentence on the waiting card, the matched pop, the
       trio pop and the solo notice can be supplied by the lesson, which is what
       puts them through the language gate and the read-aloud ledger like every
       other pupil sentence (DFM 190d: a string hardcoded in an engine escapes
       that gate entirely).
       EVERY FALLBACK BELOW IS J1'S OWN SHIPPED WORDING, so a lesson that
       supplies nothing renders byte-identically to the Vault (qa-pairwords
       proves it against the pre-change engine). */
    _w: null,
    say: function (k, dflt) {
      var w = PairKit._w || {};
      return w[k] == null ? dflt : String(w[k]);
    },
    /* the HTML twin: a lesson's sentence is ESCAPED (it is content, and content
       is never markup), while the J1 default is passed through untouched so the
       Vault's own entities render exactly as they always have */
    sayHtml: function (k, dfltHtml) {
      var w = PairKit._w || {};
      return w[k] == null ? dfltHtml : esc(String(w[k]));
    },
    /* A lesson's sentence with a call sign dropped into it. The SENTENCE is
       escaped (it is content) and the call sign goes in as its own bold element,
       so no lesson can ever put markup on a pupil's screen and no call sign can
       ever break the sentence around it. */
    fill: function (k, dfltHtml, token, html) {
      var w = PairKit._w || {};
      if (w[k] == null) return dfltHtml;
      var parts = String(w[k]).split(token);
      var out = esc(parts[0] || '');
      for (var i = 1; i < parts.length; i++) out += html + esc(parts[i] || '');
      return out;
    },
    ensure: function (ctx, host, cb, words, hooks) {
      PairKit.stop();
      PairKit._w = words || null;
      PairKit._hooks = hooks || null;
      PairKit.st = null; PairKit._seen = {};
      PairKit._log = []; PairKit._q = []; PairKit._qBusy = false;
      if (ctx.review || ctx.catchup) { cb('solo'); return; }
      if (!Number(App.state.pairing)) { cb('social'); return; }
      var stageIdx = Number(App.state.chunkIdx);
      /* A LATE REPLY NEVER PAINTS OVER THE NEXT SCREEN (26 Nov 2026 walk). The join call is a round trip;
         if she has moved to another part (the rail, Back, a remount) before it answers, the answer belongs
         to a screen that is gone and is dropped, and its polling stops with it. */
      var gen = PairKit._gen = (PairKit._gen || 0) + 1, lessonAt = ctx.lesson && ctx.lesson.id;
      function stale() {
        return PairKit._gen !== gen || Number(App.state.chunkIdx) !== stageIdx ||
          !(App.state.lesson && App.state.lesson.id === lessonAt);
      }
      var cbNow = cb; cb = function (m) { if (!stale()) cbNow(m); };
      var began = Date.now();
      var box = null, hintT = null;
      /* DAMIEN, 31 Jul 2026: "the girls need to be clearly shown when they actually
         do enter the vault, whether they are still waiting for someone to be matched
         with or not... very, very clear." Three states, each unmistakable and in
         plain words: WAITING (here), PAIRED/TRIO (matchPop) and the rare SOLO
         release. The matching rules themselves are untouched - pairs form while more
         than three are expected, the last three are held back for a trio, the last
         two pair, and only a genuinely last pupil is released alone. */
      function waitUi(r) {
        if (!box) {
          box = el('<div class="card pair-wait">' +
            '<div class="pw-radar"><span></span><span></span><span></span><i></i></div>' +
            '<h2>Waiting to be paired.</h2>' +
            '<p class="pw-status"></p>' +
            '<div class="pw-side"></div>' +
            '<p class="pw-hint" hidden></p>' +
            '<div class="pw-out"></div></div>');
          host.appendChild(box);
          if (PairKit._hintT) clearInterval(PairKit._hintT);
          hintT = PairKit._hintT = setInterval(longWait, 1000);
          /* THE WAY OUT IS ON THE WAITING SCREEN (spec SS C3 phase 1). A pupil at
             five-to-bell is never trapped waiting for a partner who may not
             come: leaving forfeits only the paired half, and the card says so in
             the lesson's own words. J1 supplies none of this, so the Vault's
             waiting card renders exactly as it did. */
          if (PairKit.say('leaveLabel', '')) {
            var outBox = box.querySelector('.pw-out');
            outBox.innerHTML = '<p class="pw-out-say">' + esc(PairKit.say('leaveSay', '')) + '</p>' +
              '<button class="ghost-btn pw-leave" type="button">' + esc(PairKit.say('leaveLabel', '')) + '</button>';
            App.armButton(outBox.querySelector('.pw-leave'), function () {
              if (PairKit._hooks && PairKit._hooks.onWaitOver) PairKit._hooks.onWaitOver('left');
              PairKit.stop();
              dropBox();
              cb('left');
            });
          }
        }
        var head = box.querySelector('h2');
        var stat = box.querySelector('.pw-status');
        if (r.initial) {
          /* DAMIEN, 31 Jul 2026 (rule 100): this card is up from the very first
             moment - the old blank gap while the first reply travelled was
             exactly the silent wait rule 42 forbids. */
          head.textContent = PairKit.say('openingHead', 'Opening the Vault…');
          stat.textContent = PairKit.say('openingSay', 'Checking who else is at the Vault right now…');
        } else if (Number(r.trioHold)) {
          head.textContent = PairKit.say('trioHoldHead', 'You are one of the last three.');
          stat.textContent = PairKit.say('trioHoldSay', 'The last three pupils share one Vault as a three — waiting for your third partner to arrive…');
        } else {
          head.textContent = PairKit.say('waitHead', 'Waiting to be paired.');
          stat.textContent = PairKit.say('waitSay', 'You are in the queue. The website is waiting for another pupil in your class to reach the Vault — the moment one does, you become partners and this screen changes by itself. Nothing is wrong: stay on this screen.');
        }
        /* THE SIDE SHOW IS THE ENGINE'S, NOT THE WAITING ROOM'S (K36). PairKit
           says only "she is still waiting, and this is how long for"; whether
           anything entertaining happens, and what, belongs to the lesson. That
           is what keeps J1's Vault exactly as it was — it passes no hook. */
        if (PairKit._hooks && PairKit._hooks.onWaiting) {
          PairKit._hooks.onWaiting(box.querySelector('.pw-side'), Date.now() - began, box);
        }
        longWait();
      }
      /* V114 J1-B: THE LONG-WAIT LINE SHOWS EVEN WHEN EVERY CALL FAILS. waitUi runs only at the start and after a
         good reply, so with every call failing (or one that never comes back) she sat on the radar for ever. The
         hint block is its own function, run by a 1-second timer started with the wait card and by waitUi; the
         timer dies with the box (dropBox) and in PairKit.stop(). Idempotent: one hint, at most one own button. */
      function longWait() {
        if (!box || !box.isConnected || stale()) { dropTimer(); return; }
        var hint = box.querySelector('.pw-hint');
        if (Date.now() - began > PairKit.WAIT_HINT_MS) {
          hint.hidden = false;
          hint.textContent = PairKit.say('waitLongSay', 'Waiting a while? Wave your teacher over — they can clear you for a solo run.');
          /* ⭐ HIS RULING, 28 Aug 2026 (S12). The Swap's long-wait hint told her
             to "press the button below and test your own bot instead" — and the
             only button below LEFT the Swap. A sentence that names a control
             that is not there is rule 35 broken by the screen itself, and it is
             worse than saying nothing, because she will look for it.
             The button is CONTENT-GATED: J1's Vault supplies no `waitOwnLabel`,
             so the Vault's waiting card renders byte for byte as it always has
             (the same gate that keeps every other lesson's wording its own). */
          if (PairKit.say('waitOwnLabel', '') && !box.querySelector('.pw-own')) {
            var ownBox = box.querySelector('.pw-out');
            ownBox.insertAdjacentHTML('afterbegin',
              '<button class="primary-btn pw-own" type="button">' +
              esc(PairKit.say('waitOwnLabel', '')) + '</button>');
            App.armButton(box.querySelector('.pw-own'), function () {
              if (PairKit._hooks && PairKit._hooks.onWaitOver) PairKit._hooks.onWaitOver('own');
              PairKit.stop();
              dropBox();
              cb('own');
            });
          }
        }
      }
      function dropTimer() { if (hintT) clearInterval(hintT); if (PairKit._hintT === hintT) PairKit._hintT = null; hintT = null; }
      function dropBox() { dropTimer(); if (box) box.remove(); }
      function poll() {
        ctx.call('pairJoin', { lessonId: ctx.lesson.id, stageIdx: stageIdx }).then(function (r) {
          if (stale()) return;
          if (!r || !r.ok) {
            // hard refusal degrades to the one-machine social mode; a wifi blip keeps listening
            if (r && r.error && r.error !== 'transport') { dropBox(); cb('social'); return; }
            PairKit._pollT = setTimeout(poll, 2500); return;
          }
          if (r.state === 'off') { dropBox(); cb('social'); return; }
          if (r.state === 'solo') {
            if (PairKit._hooks && PairKit._hooks.onWaitOver) PairKit._hooks.onWaitOver('solo');
            dropBox();
            // The gate released her alone: she is the last one at the Vault with
            // nobody left to match. Never silent - catch-up runs keep their own
            // banner and never reach here.
            PairKit._statePop({
              kicker: PairKit.say('soloKicker', 'NO PARTNER'),
              title: PairKit.say('soloTitle', 'Nobody left to pair with.'),
              lines: [PairKit.sayHtml('soloLine',
                'Everyone else in your class has already been through the Vault, so you are ' +
                'doing this one solo &mdash; you make the calls yourself, and everything else ' +
                'works the same.')],
              button: PairKit.say('soloButton', 'Open the Vault')
            }, function () { cb('solo'); });
            return;
          }
          if (r.state === 'paired') {
            if (PairKit._hooks && PairKit._hooks.onWaitOver) PairKit._hooks.onWaitOver('matched');
            PairKit.st = {
              pid: String(r.pid), mi: Number(r.mi), members: (r.members || []).map(String),
              trio: !!Number(r.trio), seq: 0,
              live: (r.members || []).map(function () { return 1; }),
              done: Number(r.done), rv: Number(r.rv), names: r.names || null,
              room: /^[a-z0-9]{12}$/.test(String(r.room || '')) ? String(r.room) : null
            };
            dropBox();
            /* THE OPERATION (J1 L6) passes hooks.quiet: its door screen says who is at the table, and the
               live room carries the moves, so neither the pop-up nor the Apps Script channel is wanted. */
            if (PairKit._hooks && PairKit._hooks.quiet) { cb('paired'); return; }
            PairKit._loop(ctx);   // channel stays live under the pop-up
            PairKit._matchPop(function () { cb('paired'); });
            return;
          }
          waitUi(r);
          PairKit._pollT = setTimeout(poll, 2000);
        });
      }
      waitUi({ initial: 1 });   // rule 100: on screen before the first reply, never a blank gate
      poll();
    },

    /* The shared modal behind the PAIRED / TRIO / SOLO states. `lines` are HTML
       so a call sign can be emphasised inside its own sentence - every call site
       below escapes anything that came from the server. */
    _statePop: function (o, cb) {
      var pop = el('<div class="badge-pop pair-pop"><div class="badge-pop-card">' +
        '<span class="reveal-kicker">' + esc(o.kicker) + '</span>' +
        '<h2>' + esc(o.title) + '</h2>' +
        o.lines.map(function (t) { return '<p class="pair-pop-line">' + t + '</p>'; }).join('') +
        '<button class="primary-btn" type="button">' + esc(o.button) + '</button>' +
        '</div></div>');
      document.body.appendChild(pop);
      requestAnimationFrame(function () { pop.classList.add('show'); });
      var btn = pop.querySelector('button');
      App.armButton(btn, function () {             // DFM 104 (one press only)
        btn.disabled = true;
        pop.classList.remove('show');
        setTimeout(function () { pop.remove(); }, 250);
        cb();
      });
      btn.focus();
    },

    /* DAMIEN, 31 Jul 2026 (rule 94): the pop names the partner(s) and carries his
       two standing warnings - the real identity stays secret until the Vault is
       sealed, and real names stay out of a channel the teacher reads. */
    _matchPop: function (cb) {
      var st = PairKit.st;
      if (!st) { cb(); return; }
      var trio = st.members.length > 2;
      var partners = st.members.filter(function (_, i) { return i !== Number(st.mi); });
      var pre = PairKit.say('signPrefix', 'Agent ');
      var tags = partners.map(function (cn) { return '<b>' + esc(pre + String(cn)) + '</b>'; });
      /* HER OWN CALL SIGN IS SAID FIRST (DFM 103, and K35(3): "ok, but make sure
         they are told what their codename is"). J1 supplies no `mineLine`, so
         the Vault's pop is exactly the three paragraphs it has always been. */
      var mine = String(st.members[Number(st.mi)] || '');
      var mineTag = '<b class="pk-mysign">' + esc(pre + mine) + '</b>';
      var mineHtml = PairKit.fill('mineLine', '', '{sign}', mineTag);
      var secret = PairKit.sayHtml(trio ? 'secretTrio' : 'secretPair',
        'Who ' + (trio ? 'they really are stays' : 'she really is stays') +
        ' secret until the Vault is sealed &mdash; so keep real names out of the message box, ' +
        'including your own. Remember: your teacher can read every message.');
      var lead = trio
        ? PairKit.fill('trioLead',
            'Your partners for this Vault are ' + tags.join(' and ') + '. Your class has an odd ' +
            'number at the Vault, so the last three share one Vault together.',
            '{signs}', tags.join(' and '))
        : PairKit.fill('pairLead',
            'Your partner for this Vault is ' + (tags[0] || '<b>another agent</b>') +
            '. She is at another computer, looking at the same Vault as you.',
            '{sign}', tags[0] || '');
      var close = PairKit.sayHtml(trio ? 'trioClose' : 'pairClose',
        trio ? 'Talk it through, agree, and take turns at the controls.'
             : 'Talk it through, agree, then whoever holds the controls drops the file.');
      var lines = [lead];
      if (mineHtml) lines.push(mineHtml);
      lines.push(secret, close);
      PairKit._statePop({
        kicker: PairKit.say(trio ? 'trioKicker' : 'pairKicker', trio ? 'GROUP OF THREE' : 'PARTNER FOUND'),
        title: PairKit.say(trio ? 'trioTitle' : 'pairTitle', trio ? 'You’re a three!' : 'You’ve been paired!'),
        lines: lines,
        button: PairKit.say('matchButton', 'Open the Vault together')
      }, cb);
    },

    /* the long-wait threshold, named rather than buried, so it has one home,
       a row in HUMAN_PACE_INVENTORY.md, and a harness can wind it forward to
       stand on the state it produces instead of waiting three real minutes */
    WAIT_HINT_MS: 180000,

    /* A SCREEN THAT ARRIVES LATE IS TOLD WHAT IT MISSED (S6b). Registering a
       handler replays the pairing's transcript into it, in sequence order, so
       the watch feed is built from the same code path whether a beat arrived a
       minute ago or a moment ago. The caller de-duplicates by sequence, which
       is what makes "exactly once, in order" true of both halves at once. */
    onEvent: function (fn) {
      PairKit._handler = fn;
      if (!fn) return;
      (PairKit._log || []).forEach(function (e) { try { fn(e); } catch (err) { /* one bad beat never stops the rest */ } });
    },
    onPoll: function (fn) { PairKit._onPoll = fn; },
    /* AUDIT FIX C-11: the teacher's "Reset pairing" now DISSOLVES pairs instead
       of deleting the registry, and says so on the channel (dis:1). Without this
       the poll below just kept failing quietly and both agents sat on "not your
       turn" until the page was reloaded. */
    onEnd: function (fn) { PairKit._onEnd = fn; },

    _loop: function (ctx) {
      var st = PairKit.st;
      if (!st) return;
      ctx.call('pairChannel', { lessonId: ctx.lesson.id, pid: st.pid, since: st.seq }).then(function (r) {
        if (r && r.ok && Number(r.dis) && PairKit.st === st) {
          var end = PairKit._onEnd;
          PairKit.st = null;
          PairKit.stop();
          if (end) end('reset');
          return;
        }
        if (r && r.ok && PairKit.st === st) {
          st.seq = Math.max(Number(st.seq), Number(r.seq));
          st.live = r.live || st.live;
          st.done = Number(r.done); st.rv = Number(r.rv);
          if (r.names) st.names = r.names;
          (r.ev || []).forEach(function (e) { PairKit._dispatch(e); });
          if (PairKit._onPoll) PairKit._onPoll();
        }
        if (PairKit.st === st) PairKit._chT = setTimeout(function () { PairKit._loop(ctx); }, 2000);
      });
    },

    _dispatch: function (e) {
      var seq = Number(e[0]);
      if (PairKit._seen[seq]) return;
      PairKit._seen[seq] = 1;
      /* kept BEFORE it is delivered, so a screen that mounts one tick later
         gets it too — the whole of S6b in one line */
      PairKit._log = PairKit._log || [];
      PairKit._log.push(e);
      if (PairKit._log.length > PairKit.LOG_KEEP) PairKit._log = PairKit._log.slice(-PairKit.LOG_KEEP);
      if (PairKit._dock) PairKit._dock(e);
      if (PairKit._handler) PairKit._handler(e);
    },

    /* ---- pairBlob (spec SS C3): one thing travels once ---------------------
       `put` publishes as ME; `get` reads a named member of my own pair. The
       server refuses anything else, so this helper carries no rules of its own
       (DFM 144: the rule lives in one home, and it is the server's). */
    blob: function (ctx, op, slot, valueOrMi) {
      var st = PairKit.st;
      if (!st) return Promise.resolve({ ok: false, error: 'no-pair' });
      var req = { lessonId: ctx.lesson.id, pid: st.pid, op: op, slot: slot };
      if (op === 'put') req.v = String(valueOrMi == null ? '' : valueOrMi);
      else req.mi = Number(valueOrMi);
      return ctx.call('pairBlob', req);
    },
    /* the other members of my pair, in index order — the one derivation both the
       swap's round-robin and the duel's reveal need */
    others: function () {
      var st = PairKit.st;
      if (!st) return [];
      var out = [];
      for (var i = 0; i < st.members.length; i++) if (i !== Number(st.mi)) out.push(i);
      return out;
    },
    /* ROUND-ROBIN PARTNER: in a pair this is simply the other one; in a trio it
       is the NEXT member round, so A tests B, B tests C, C tests A — each tests
       once and each is tested once (SS C3 phase 4). */
    nextRound: function () {
      var st = PairKit.st;
      if (!st) return -1;
      var n = st.members.length;
      if (n < 2) return -1;
      return (Number(st.mi) + 1) % n;
    },
    prevRound: function () {
      var st = PairKit.st;
      if (!st) return -1;
      var n = st.members.length;
      if (n < 2) return -1;
      return (Number(st.mi) + n - 1) % n;
    },

    /* ---- ARRIVAL IS UNMISTAKABLE (K35(1b) / spec SS C5) -------------------
       His words: "there needs to be a big flash or something on the screen to
       signify that they have received a message, something unmistakable and
       eye-catching."
       Three things happen together, and they are one event: a bright SWEEP
       across the thing that arrived, the new content ANIMATING IN under it, and
       a GLOW that stays until she interacts with it. The glow is the half that
       matters — a flash she was not looking at is a flash that did not happen.
       K21 IS UNTOUCHED. That ruling bans ambient travelling motion as
       atmosphere; an arrival is an EVENT, and an event may flash. The two are
       distinguished by whether anything actually changed.
       REDUCED MOTION gets the same information with no movement at all: the
       banner swaps to a high-contrast state and the glow becomes a solid
       border. Not a degraded version — the same event, said differently. */
    arrive: function (node, opts) {
      if (!node) return;
      opts = opts || {};
      var quiet = false;
      try { quiet = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
      node.classList.remove('pk-arrive', 'pk-arrive-quiet', 'pk-glow');
      /* force a reflow so a second arrival on the same node really replays */
      void node.offsetWidth;
      node.classList.add(quiet ? 'pk-arrive-quiet' : 'pk-arrive');
      node.classList.add('pk-glow');
      node.setAttribute('data-arrived', '1');
      var clear = function () {
        node.classList.remove('pk-glow');
        node.removeAttribute('data-arrived');
        node.removeEventListener('pointerdown', clear);
        node.removeEventListener('keydown', clear);
      };
      node.addEventListener('pointerdown', clear);
      node.addEventListener('keydown', clear);
      if (opts.announce !== false) {
        var live = node.querySelector('[data-arrive-live]');
        if (live) live.textContent = String(opts.announce || '');
      }
      return clear;
    },

    send: function (ctx, kind, text) {
      var st = PairKit.st;
      if (!st) return Promise.resolve({ ok: false, error: 'no-pair' });
      return ctx.call('pairSend', { lessonId: ctx.lesson.id, pid: st.pid, kind: kind, text: String(text || '') });
    },

    complete: function (ctx) {
      var st = PairKit.st;
      if (!st) return Promise.resolve({ ok: false });
      return ctx.call('pairComplete', { lessonId: ctx.lesson.id, pid: st.pid }).then(function (r) {
        if (r && r.ok && PairKit.st === st) { st.done = 1; st.rv = 1; st.names = r.names || st.names; }
        return r;
      });
    },

    /* ---- chat dock: the monitored channel UI ---- */
    dock: function (mountEl, ctx) {
      var st = PairKit.st;
      var d = el('<div class="chat-dock">' +
        '<div class="monitor-banner">&#128737;&#65039; ' +
        PairKit.sayHtml('monitorBanner', 'MONITORED CHANNEL &mdash; Mission Command (your teacher) can read every message.') +
        '</div>' +
        (PairKit.say('mineChip', '') ? '<div class="pk-mine-chip">' +
          PairKit.fill('mineChip', '', '{sign}',
            '<b>' + esc(PairKit.say('signPrefix', 'Agent ') + String((st.members || [])[Number(st.mi)] || '')) + '</b>') +
          '</div>' : '') +
        '<div class="turn-chip" hidden></div>' +
        '<div class="chat-log" aria-live="polite"></div>' +
        '<form class="chat-form">' +
        '<input class="chat-input" type="text" maxlength="240" autocomplete="off" placeholder="' +
        esc(PairKit.say('chatPlaceholder', 'Message your partner agent\u2026')) + '">' +
        '<button class="chat-send" type="submit">' + esc(PairKit.say('chatSend', 'Send')) + '</button></form></div>');
      mountEl.appendChild(d);
      var log = d.querySelector('.chat-log');
      var input = d.querySelector('.chat-input');
      var sendBtn = d.querySelector('.chat-send');
      var renderedSeq = {};
      function bubble(mi, text, seq) {
        if (seq != null) { if (renderedSeq[seq]) return; renderedSeq[seq] = 1; }
        var mine = mi === st.mi;
        log.insertAdjacentHTML('beforeend',
          '<div class="chat-msg' + (mine ? ' mine' : '') + '">' +
          '<span class="cm-who">' + esc(mine ? PairKit.say('meWho', 'You')
            : PairKit.say('signPrefix', 'Agent ') + (st.members[mi] || '?')) + '</span>' +
          '<span class="cm-text">' + esc(text) + '</span></div>');
        log.scrollTop = log.scrollHeight;
      }
      function sys(html) {
        log.insertAdjacentHTML('beforeend', '<div class="chat-sys">' + html + '</div>');
        log.scrollTop = log.scrollHeight;
      }
      PairKit._dock = function (e) {
        if (String(e[2]) === 'msg') bubble(Number(e[1]), String(e[3]), Number(e[0]));
      };
      d.querySelector('.chat-form').onsubmit = function (ev) {
        ev.preventDefault();
        var text = input.value.trim();
        if (!text) return;
        input.disabled = true; sendBtn.disabled = true;
        PairKit.send(ctx, 'msg', text).then(function (r) {
          input.disabled = false; sendBtn.disabled = false;
          if (r && r.ok) {
            bubble(st.mi, text, Number(r.seq));
            input.value = '';
          } else if (r && r.error === 'too-fast') App.toast('Easy, Agent — one message a second.');
          else App.toast('Message did not send — try again.');
          input.focus();
        });
      };
      sys(PairKit.sayHtml('chatOpenSay', 'Channel open. Say hello — and remember Mission Command can see this.'));
      return {
        sys: sys,
        setTurn: function (html, mine) {
          var chip = d.querySelector('.turn-chip');
          chip.hidden = false;
          chip.className = 'turn-chip' + (mine ? ' mine' : '');
          chip.innerHTML = html;
        }
      };
    },

    /* identity reveal - the badge-pop pattern from app.js */
    revealCard: function (cb) {
      var st = PairKit.st;
      var others = [];
      if (st) for (var i = 0; i < st.members.length; i++) {
        if (i === st.mi) continue;
        others.push({ cn: st.members[i], n: (st.names || [])[i] || '' });
      }
      var rows = others.map(function (o) {
        return '<p class="reveal-row"><span class="reveal-cn">Agent ' + esc(o.cn) + '</span>' +
          '<span class="reveal-arrow">&#9654;</span><span class="reveal-name">' + esc(o.n || 'a classmate') + '</span></p>';
      }).join('');
      var pop = el('<div class="badge-pop reveal-pop"><div class="badge-pop-card">' +
        '<span class="reveal-kicker">IDENTITY DECLASSIFIED</span>' +
        '<h2>Your partner ' + (others.length > 1 ? 'agents were' : 'agent was') + '&hellip;</h2>' +
        rows +
        '<button class="primary-btn" type="button">Debrief</button></div></div>');
      document.body.appendChild(pop);
      requestAnimationFrame(function () { pop.classList.add('show'); });
      App.armButton(pop.querySelector('button'), function () {   // DFM 104
        pop.classList.remove('show');
        setTimeout(function () { pop.remove(); }, 250);
        cb();
      });
    }
  };

  /* ================= shared item runner =================
     modes: 'feedback' (mark each tap, show why), 'neutral' (log + move on),
     'collect' (record silently).
     Options are ALWAYS shuffled at render (Damien, 22 Jul: authored keys
     clustered on A). curOrd maps display position -> source index, so every
     submit sends SOURCE indexes and the server contract is unchanged. This
     composes safely with the recap engine's server-side shuffle too: there the
     "source" is the server-sent order, and choices/correctIdx are mapped the
     same way. */
  function itemRunner(host, opts) {
    var idx = 0, right = 0, answers = {}, curOrd = [];
    /* V91 (26 Nov): a reload half way through the exit check used to start it again from question 1.
       opts.startAnswers carries the answers she already gave, and she picks up at the first one
       she has not answered. Only the exit check passes it (collect mode: nothing was marked yet). */
    if (opts.startAnswers) {
      Object.keys(opts.startAnswers).forEach(function (k) { answers[k] = opts.startAnswers[k]; });
      while (idx < opts.items.length - 1 && answers[opts.items[idx].id] != null) idx++;
    }
    var wrap = el('<div class="runner"></div>');
    host.appendChild(wrap);
    /* DAMIEN, 31 Jul 2026 (live run): opening the Licence Exam instantly answered
       question 1 on BOTH pupil accounts. The intro card's button and the first
       option render at the same screen position, so the tail of one click landed
       on an option that had not been on screen when the press began. The 26 Jul
       fix only guarded the graded exit check's question-to-question step; every
       mount had the same hole. Guard the render itself: an activation within
       GHOST_MS of a card appearing cannot have been aimed at it. */
    var GHOST_MS = 350;
    var shownAt = 0;

    function progress() {
      return opts.items.length > 1
        ? '<span class="runner-progress">' + (idx + 1) + ' of ' + opts.items.length + '</span>' : '';
    }

    /* Stems may carry \n line breaks (e.g. numbered algorithm steps), and a
       line written entirely inside backticks becomes a PROGRAM LINE on its own,
       centred and set apart.

       DAMIEN, 4 Aug 2026, on the exit check: the question ran the program the
       pupil had supposedly built into the same breath as the question about it,
       so neither read clearly. His shape: a lead-in line, a blank line, the
       program on its own line, a blank line, then the question. The backtick
       marker keeps that authorable from the lesson JSON instead of hard-coding
       one question's layout, so every lesson gets it. Everything stays escaped;
       only the line break and the code wrapper are markup. */
    /* 26 Nov walk (J3 L4 Do-Now): a stem with code INSIDE the sentence — "A line reads
       `print("Seats left: " + str(120 - 87))`. What does the console show?" — showed the
       backticks raw, because only a line that is nothing but code was wrapped. Thirteen
       Do-Now questions in J2 and J3 are written that way. Code inside a sentence is now set
       in the code face too; the text is escaped first, and esc() leaves backticks alone. */
    function inlineCode(html) {
      return html.replace(/`([^`]+)`/g, '<code class="q-icode">$1</code>');
    }
    function stemHtml(s) {
      return String(s == null ? '' : s).split('\n').map(function (line) {
        var m = /^\s*`([^`]+)`\s*$/.exec(line);
        if (m) return '<span class="q-code">' + esc(m[1]) + '</span>';
        return line.trim() ? '<span class="q-line">' + inlineCode(esc(line.trim())) + '</span>' : '';
      }).join('');
    }

    function show() {
      var it = opts.items[idx];
      curOrd = it.options.map(function (_, i) { return i; });
      for (var s = curOrd.length - 1; s > 0; s--) {
        var j = Math.floor(Math.random() * (s + 1));
        var t = curOrd[s]; curOrd[s] = curOrd[j]; curOrd[j] = t;
      }
      /* J3 L4 The Rescue: a question can name what she saw (seen), show the code it is about (code) and
         say one thing about that code (codeNote). Each only when the item has it, so every other lesson
         renders as before. */
      var codeHtml = (it.code ? '<pre class="q-pre">' + esc(it.code) + '</pre>' : '') +
        (it.codeNote ? '<p class="q-code-note">' + esc(it.codeNote) + '</p>' : '');
      var askHtml = '<h2 class="q-stem">' + stemHtml(it.stem) + '</h2>' +
        '<div class="q-options">' + curOrd.map(function (oi, i) {
          return '<button class="q-opt" type="button" data-i="' + i + '"><span class="q-letter">' +
            'ABCD'.charAt(i) + '</span><span>' + inlineCode(esc(it.options[oi])) + '</span></button>';
        }).join('') + '</div>';
      /* 30 Nov live walk (F-J3L4-12): five or more lines of code pushed the answers off a school PC's
         screen (the dash() question ended at 866 on a 737 window). Long code now sits beside the
         question, so she reads the code and the answers together; a narrow screen still stacks them. */
      var split = it.code && String(it.code).split('\n').length >= 5;
      wrap.innerHTML =
        '<div class="card q-card' + (split ? ' q-card-split' : '') + '">' +
        progress() +
        (it.topic ? '<span class="q-topic">' + esc(it.topic) + '</span>' : '') +
        (it.seen ? '<p class="q-seen">' + esc(it.seen) + '</p>' : '') +
        (split ? '<div class="q-split"><div class="q-split-code">' + codeHtml + '</div><div class="q-split-ask">' + askHtml + '</div></div>'
          : codeHtml + askHtml) +
        '<div class="q-feedback" hidden></div>' +
        '</div>';
      shownAt = Date.now();
      wrap.querySelectorAll('.q-opt').forEach(function (btn) {
        btn.onclick = function () { pick(Number(btn.getAttribute('data-i')), btn); };
      });
    }

    function lockOptions() {
      wrap.querySelectorAll('.q-opt').forEach(function (b) { b.disabled = true; });
    }

    /* Same live bug: the Next/Finish button stayed live while the badge pop and
       the save were in flight, so a second click ran this again. Guarded, and
       the button is disabled the moment it is used. */
    var advancing = false;
    function nextOrDone(e) {
      if (advancing) return;
      advancing = true;
      if (e && e.currentTarget && e.currentTarget.disabled !== undefined) e.currentTarget.disabled = true;
      idx++;
      if (idx < opts.items.length) { advancing = false; show(); }
      else opts.onDone({ right: right, total: opts.items.length, answers: answers });
    }

    function pick(i, btn) {
      if (Date.now() - shownAt < GHOST_MS) return;   // ghost click from the previous screen
      var it = opts.items[idx];
      var srcIdx = curOrd[i]; // display position -> source index (contract unchanged)
      var ord = curOrd;       // capture: async marking must not race the next show()
      answers[it.id] = srcIdx;
      if (opts.onAnswer) opts.onAnswer(answers);
      lockOptions();
      // AUDIT FIX (26 Jul 2026): 'collect' (the GRADED exit check) used to advance
      // synchronously inside this click handler, so the next question's options
      // were live at the same screen coordinates within milliseconds - the second
      // half of an 11-year-old's double-click landed on a question she never saw
      // and was recorded as her answer to it (options are shuffled, so effectively
      // at random; submitExit is first-wins, so it could never be corrected).
      // 'neutral' already waits 650ms and 'feedback' waits for the server; the
      // graded path was the only unguarded one.
      if (opts.mode === 'collect') { setTimeout(nextOrDone, 400); return; }
      if (opts.mode === 'neutral') {
        btn.classList.add('logged');
        // DAMIEN, 31 Jul 2026: the words stay, the tick goes - a tick beside an
        // answer reads as "you got it right" to a 12-year-old, and nothing on the
        // baseline is marked at all.
        btn.insertAdjacentHTML('beforeend', '<span class="q-logged">' + esc(opts.ackText || 'Logged') + '</span>');
        setTimeout(nextOrDone, 650);
        return;
      }
      /* feedback mode: the verdict for the SOURCE index. Since rule 97 the
         normal path is LOCAL and instant (markFn resolves from keys fetched at
         lesson open), and a resolved promise settles before the next paint, so
         none of the Checking scaffolding below ever appears. It stays for the
         fallback - a tap that beat the key fetch, or wifi that ate it - where
         the old silent 5s wait and the NEW-16 hang (30s+, no way out but a
         reload) would otherwise return. */
      btn.classList.add('checking');
      btn.insertAdjacentHTML('beforeend', '<span class="q-checking"><i class="q-spin"></i>Checking&hellip;</span>');
      wrap.querySelector('.q-card').classList.add('is-checking');

      var resolved = false, slowT = null, stuckT = null;

      function saying(html) {
        var s = btn.querySelector('.q-checking');
        if (s) s.innerHTML = html;
      }
      function clearWaits() {
        clearTimeout(slowT); clearTimeout(stuckT);
        var s = btn.querySelector('.q-checking');
        if (s) s.remove();
        btn.classList.remove('checking');
        var card = wrap.querySelector('.q-card');
        if (card) card.classList.remove('is-checking');
      }
      /* Each attempt arms its own timers, so a retry that also stalls offers the
         way out again rather than leaving her on a spinner for ever. */
      function sendMark() {
        clearTimeout(slowT); clearTimeout(stuckT);
        saying('<i class="q-spin"></i>Checking&hellip;');
        slowT = setTimeout(function () {
          if (resolved) return;
          saying('<i class="q-spin"></i>Still checking &mdash; hold on&hellip;');
        }, 8000);
        stuckT = setTimeout(function () {
          if (resolved) return;
          var fbs = wrap.querySelector('.q-feedback');
          fbs.hidden = false;
          fbs.className = 'q-feedback neutral';
          fbs.innerHTML = '<p>This is taking longer than it should &mdash; your connection may have dropped. Your answer is safe.</p>' +
            '<button class="primary-btn" type="button">Try again</button>';
          App.armButton(fbs.querySelector('button'), function () {   // DFM 104
            fbs.hidden = true; fbs.innerHTML = '';
            sendMark();
          });
        }, 20000);

        opts.markFn(it, srcIdx).then(function (r) {
          // A retry can land while the stalled first attempt is still in flight.
          // Only the first reply through renders, so `right` can never count twice.
          if (resolved) return;
          resolved = true;
          clearWaits();
          var fb = wrap.querySelector('.q-feedback');
          if (!r || !r.ok) {
            fb.hidden = false;
            fb.className = 'q-feedback neutral';
            fb.innerHTML = '<p>Hmm — could not check that one. Moving on.</p>' +
              '<button class="primary-btn" type="button">Next</button>';
            App.armButton(fb.querySelector('button'), nextOrDone);   // DFM 104
            return;
          }
          var opts_ = wrap.querySelectorAll('.q-opt');
          if (r.correct) { right++; btn.classList.add('right'); }
          else {
            btn.classList.add('wrong');
            var revealPos = ord.indexOf(Number(r.correctIdx)); // source -> display position
            if (revealPos !== -1 && opts_[revealPos]) opts_[revealPos].classList.add('reveal');
          }
          /* 25 Nov live walk at 1366x625: the feedback pushed the question and her answer off the top of the screen.
             Now only her answer and the right one stay, so the question, both answers and the line why fit together. */
          Array.prototype.forEach.call(opts_, function (o) { if (!o.classList.contains('right') && !o.classList.contains('wrong') && !o.classList.contains('reveal')) o.classList.add('q-opt-rest'); });
          fb.hidden = false;
          fb.className = 'q-feedback ' + (r.correct ? 'good' : 'bad');
          fb.innerHTML = '<p class="q-verdict">' + (r.correct ? 'Correct.' : 'Not this time.') + '</p>' +
            (explainFor(r.explain, srcIdx, (it.options || [])[srcIdx]) ? '<p class="q-explain">' + inlineCode(esc(explainFor(r.explain, srcIdx, (it.options || [])[srcIdx]))) + '</p>' : '') +
            '<button class="primary-btn" type="button">' + (idx === opts.items.length - 1 ? 'Finish' : 'Next') + '</button>';
          App.armButton(fb.querySelector('button'), nextOrDone);   // DFM 104
          fb.querySelector('button').focus({ preventScroll: true });
          try { fb.scrollIntoView({ block: 'nearest' }); } catch (e) { /* old browser: the page simply stays put */ }
        });
      }
      sendMark();
    }

    show();
  }

  function introCard(host, opts, beginLabel, onBegin) {
    var c = el('<div class="card intro-card">' +
      (opts.kicker ? '<span class="intro-kicker">' + esc(opts.kicker) + '</span>' : '') +
      '<h2>' + esc(opts.title) + '</h2>' +
      /* A blank line in the authored text becomes a real paragraph break.
         Added 4 Aug 2026: Lesson 2's rewritten ladder intro carries three
         distinct ideas (what the ladder is / how the pair works / who judges),
         and running them into one block is the wall of text rule 138.2 exists
         to prevent. Still escaped - only the break is markup. */
      String(opts.text || '').split(/\n\s*\n/).map(function (para) {
        return '<p class="intro-lead">' + esc(para.trim()) + '</p>';
      }).join('') +
      /* DFM 192b + 171: an intro that ends "every case is closed the same way:"
         must then SHOW the way as a real numbered list, one number per line —
         not as a chain of fragments buried in prose. Both fields are optional
         and no other engine passes them, so every other lesson's intro card
         renders byte-identically (locked in qa-l4-visual). */
      /* one step is a sentence, not a list: a lone "1." reads as if more are missing (V99, live walks J2 L3 + J3 L3) */
      (opts.steps && opts.steps.length === 1 ? '<p class="intro-lead">' + fmtBold(opts.steps[0]) + '</p>' : '') +
      (opts.steps && opts.steps.length > 1
        /* stepsClass is OPT-IN and defaults to the class Lesson 4 already uses,
           so the locked case board renders byte-identically (DFM 176). The J2
           inspection asks for its own, because on a centred card the shared one
           strands every number away from its own sentence — rule 171 says a
           numbered sequence renders one per line, and a number that has floated
           off the line it belongs to has not. */
        ? '<ol class="' + (opts.stepsClass || 'case-intro-steps') + '">' +
          opts.steps.map(function (s) { return '<li>' + fmtBold(s) + '</li>'; }).join('') + '</ol>'
        : '') +
      (opts.after ? '<p class="case-intro-after">' + fmtBold(opts.after) + '</p>' : '') +
      (opts.extra || '') +
      '<button class="primary-btn" type="button">' + esc(beginLabel) + '</button></div>');
    host.appendChild(c);
    /* DFM 104: every intro card replaces the screen under the pupil's finger.
       Target the CTA by its own class, not "the first button in the card":
       `extra` can now contain buttons of its own (the ladder intro carries the
       film re-watch, 3 Aug 2026), and picking the first one armed the WRONG
       button and left the real CTA dead. Caught by qa-film-reachable.js. */
    App.armButton(c.querySelector('button.primary-btn'), function () { host.innerHTML = ''; onBegin(); });
  }

  /* ================= PyRun — THE PYTHON RUNTIME (runner spec §A, v1) =========
     Built 19 Aug 2026, after the prototype gate (spec §B) proved Skulpt runs
     inside the Apps Script sandbox: `eval`/`new Function` are allowed on the
     googleusercontent origin, a cross-origin <script src> from Pages loads the
     library in ~450ms, a five-line program returns exact stdout, the execLimit
     guard fires on `while True: pass`, and thirty consecutive runs cost +1.8MB
     of a 4GB heap. Because the script tag works, NOTHING is inlined: the paste
     does not grow by a byte (the costed fallback was +966,760, a 2.25x paste).

     V1 SCOPE, and it is deliberately small (the spec's own scope discipline):
     assembled or authored code, real stdout, an honest error, an expected-output
     comparison. NO turtle. NO input(). NO free-typing beyond single-line blanks.
     Those arrive with the lessons that need them (J2 L3 input, J2 L5 turtle).

     THE CONSOLE IS HONEST (rule 35, and DFM 214's "say what her job is").
     It shows what the program really printed. On an error it shows the REAL
     Python error AND one plain-words line underneath it — never a fake error,
     and never a hidden one. The plain-words lines are CONTENT, not engine
     literals, because a string hardcoded in an engine escapes the language gate
     entirely (DFM 190d/192g); the engine's own copies are fallbacks that the
     harness proves are never the ones a pupil reads. */
  var PyRun = global.PyRun = {
    /* one home for the library (DFM 144). The gate proved this exact pair. */
    SRC: ['assets/vendor/skulpt/skulpt.min.js', 'assets/vendor/skulpt/skulpt-stdlib.js'],
    DEFAULT_LIMIT_MS: 5000,
    _p: null,

    /* Lazily loaded, and memoised: a pupil who never reaches a run card never
       pays for the library, and a pupil who runs twenty programs pays once. */
    load: function () {
      if (PyRun._p) return PyRun._p;
      PyRun._p = PyRun.SRC.reduce(function (chain, src) {
        return chain.then(function () {
          return new Promise(function (res, rej) {
            var s = document.createElement('script');
            s.src = asset(src);
            s.async = false;
            s.onload = function () { res(); };
            s.onerror = function () { rej(new Error('pyrun-load-failed')); };
            document.head.appendChild(s);
            setTimeout(function () { rej(new Error('pyrun-load-timeout')); }, 30000);
          });
        });
      }, Promise.resolve()).then(function () {
        if (typeof Sk === 'undefined') throw new Error('pyrun-no-sk');
        return true;
      });
      return PyRun._p;
    },

    /* The shape the prototype gate proved, unchanged: one configure per run,
       output captured, execLimit as the guard. Resolves EITHER way — a program
       that fails is not an exception in this app, it is the lesson working. */
    run: function (code, opts) { return PyRun.start(code, opts).p; },
    /* THE NEVER-CLOSED BRACKET NAMES ITS OWN LINE (live walk, J2 L2, 26 Nov 2026).
       Skulpt reports an unclosed bracket as "EOF in multi-line statement on line N",
       where N is the line AFTER the program ends: it kept reading, hoping for the
       closing bracket, and ran out. A pupil with a four-line program was told "line 5"
       and every lesson's words say "on that line" -- so she was sent to a line that
       does not exist. Python 3 itself names the line where the bracket was OPENED
       ("'(' was never closed"), so the number is moved to that line, and only ever
       moved back: a line already at or before the opener is left exactly as said. */
    eofLine: function (err, src) {
      var m = /EOF in multi-line statement on line (\d+)/.exec(err);
      if (!m) return err;
      var stack = [], lines = String(src || '').split('\n');
      for (var i = 0; i < lines.length; i++) {
        var s = lines[i], q = null;
        for (var j = 0; j < s.length; j++) {
          var c = s.charAt(j);
          if (q) { if (c === '\\') { j++; } else if (c === q) { q = null; } continue; }
          if (c === '#') break;
          if (c === '"' || c === "'") { q = c; continue; }
          if ('([{'.indexOf(c) !== -1) stack.push(i + 1);
          else if (')]}'.indexOf(c) !== -1) stack.pop();
        }
      }
      var at = stack.length ? stack[0] : 0;
      /* only the NUMBER is swapped, inside Python's own words: no sentence is written here */
      return (at && at < Number(m[1])) ? err.replace(m[0], m[0].replace(/\d+$/, String(at))) : err;
    },

    /* v1's shape, plus the three things runner v2 needs, all OPT-IN so a v1
       caller (both Lesson 2s) configures Skulpt with exactly the same keys it
       configured yesterday:
         - opts.inputfun: a function(prompt) returning a PROMISE. Skulpt suspends
           the program while it is pending, which is what makes input() a real
           wait rather than a modal (proved in the sandbox at SS B1).
         - opts.preamble: lines run BEFORE her program and hidden from the count.
           The only caller is a harness walk seeding `random` so a pinned shape
           can exist at all (DFM 199 -- never pin a number that can move).
         - opts.epilogue: lines run AFTER, printing the probe block SS A4 reads.
         - opts.onOut: called with each fragment the program prints, as it is
           printed. The Swap uses it to relay a conversation in the order it
           really happened; everything else ignores it and is untouched.
       ABANDONMENT IS NEVER A TRAP (DFM 143/265c). `start` hands back an
       `abandon()` that REJECTS every pending input, so a pupil who leaves a
       screen mid-conversation settles the run instead of leaving a suspended
       program holding the page. It is why the resolver rejects rather than
       simply never resolving: a promise nobody settles waits for ever. */
    start: function (code, opts) {
      opts = opts || {};
      var limit = Number(opts.limitMs || PyRun.DEFAULT_LIMIT_MS);
      var pending = [], dead = false;
      function abandon() {
        dead = true;
        var q = pending.splice(0, pending.length);
        q.forEach(function (rej) { try { rej(new Error('left this screen')); } catch (e) { /* settled */ } });
      }
      var p = PyRun.load().then(function () {
        var out = '';
        var conf = {
          /* `onOut` IS OPT-IN, AND IT EXISTS FOR ONE REASON (S6a). The Chatbot
             Swap's builder watches her own bot being used on somebody else's
             machine, and until this round the printed lines only reached her as
             one clump AFTER the run finished — so the order she saw could never
             be the order it happened in. Skulpt calls `output` per write rather
             than per print, so the caller does the line-buffering; a caller that
             asks for nothing gets exactly the run it got yesterday. */
          output: function (t) {
            out += t;
            if (opts.onOut) { try { opts.onOut(t); } catch (e) { /* a relay must never stop a run */ } }
          },
          read: function (x) {
            if (Sk.builtinFiles === undefined || Sk.builtinFiles.files[x] === undefined) {
              throw 'File not found: ' + x;
            }
            return Sk.builtinFiles.files[x];
          },
          execLimit: limit,
          __future__: Sk.python3
        };
        if (opts.inputfun) {
          conf.inputfunTakesPrompt = true;
          conf.inputfun = function (prompt) {
            if (dead) return Promise.reject(new Error('left this screen'));
            return new Promise(function (res, rej) {
              pending.push(rej);
              Promise.resolve(opts.inputfun(String(prompt == null ? '' : prompt)))
                .then(function (v) {
                  var i = pending.indexOf(rej); if (i !== -1) pending.splice(i, 1);
                  /* ---- THE RUN CLOCK IS RESET AS THE ANSWER ARRIVES — DFM 269,
                     his J2 Lesson 3 sit, 27 Aug 2026 ------------------------
                     Skulpt's limit check is `Date.now() - Sk.execStart > Sk.execLimit`
                     on every pass of the compiled block-dispatch loop, and
                     `Sk.execStart` is set exactly ONCE per program. So while the
                     program stood suspended at input(), the five-second budget was
                     being spent on a twelve-year-old READING THE QUESTION AND
                     TYPING — and every conversation answered at human speed died
                     with TimeLimitError at whatever input line it was standing on.
                     His three screenshots are three CORRECT programs, killed at
                     lines 1, 2 and 3, his own pasted bot among them.
                     Restarting the clock HERE — in the same promise chain that
                     resolves the answer, before control goes back to the runtime —
                     means each stretch of ACTUAL EXECUTION gets the full budget and
                     none of the waiting is billed. The guard is not weakened: a
                     genuine `while True: pass` never resolves an input, so nothing
                     ever resets its clock and it still dies at the limit. That is
                     what the budget exists to measure, and now it is the only thing
                     it measures.
                     IT LIVES IN THE ENGINE, NOT IN A UI LAYER, so every caller —
                     worked, assemble, editor, the extras zone, and both Lesson 2s'
                     v1 paths — inherits it identically (DFM 144: one fact, one
                     home). `lastYield` is moved with it wherever the runtime is
                     using one, for the same reason and by the same argument.
                     Proved by RUNNING it: qa-pyrun §8 answers after 6.5 s and
                     2.5 s and requires exact stdout, requires a real runaway to
                     still die, and requires a 10,000-line loop to still finish —
                     with the engine he sat as the failing control. */
                  try {
                    if (typeof Sk !== 'undefined') {
                      Sk.execStart = Date.now();
                      if (typeof Sk.lastYield !== 'undefined') Sk.lastYield = Date.now();
                    }
                  } catch (e) { /* no runtime to re-clock: the run is already over */ }
                  res(String(v == null ? '' : v));
                }, function (e) {
                  var i = pending.indexOf(rej); if (i !== -1) pending.splice(i, 1);
                  rej(e);
                });
            });
          };
        }
        Sk.configure(conf);
        var pre = opts.preamble ? String(opts.preamble) + '\n' : '';
        var post = opts.epilogue ? '\n' + String(opts.epilogue) : '';
        var preLines = pre ? pre.split('\n').length - 1 : 0;
        return Sk.misceval.asyncToPromise(function () {
          return Sk.importMainWithBody('<stdin>', false, pre + code + post, true);
        }).then(function () {
          return { ok: true, out: out, err: '', limitMs: limit, preLines: preLines };
        }, function (e) {
          return { ok: false, out: out, err: PyRun.eofLine(String(e), pre + code + post), limitMs: limit, preLines: preLines };
        });
      }, function () {
        return { ok: false, out: '', err: '', offline: true, limitMs: limit, preLines: 0 };
      });
      return { p: p, abandon: abandon };
    },

    /* Which plain-words line belongs to this error. The KEY is chosen here; the
       WORDS come from the lesson (cfg.errorWords), so every sentence a pupil
       reads has been through the gate and carries a read-aloud record. */
    errKind: function (errText) {
      var s = String(errText || '');
      if (/TimeLimitError/i.test(s)) return 'timelimit';
      if (/IndentationError|TabError/i.test(s)) return 'indent';
      if (/NameError/i.test(s)) return 'name';
      if (/SyntaxError/i.test(s)) return 'syntax';
      if (/TypeError/i.test(s)) return 'type';
      if (/ValueError/i.test(s)) return 'value';
      return 'other';
    },
    /* The engine's own words are a FALLBACK ONLY. qa-pyrun proves the lesson
       supplies every kind it can actually produce, so a pupil never reads one
       of these. They exist so a missing content key can never render a blank
       line where an explanation belongs (DFM 42: no silent nothing). */
    FALLBACK_WORDS: {
      timelimit: 'That program was still going after a few seconds, so it was stopped. Look for a loop that never ends.',
      indent: 'One of the lines is not lined up with the others. Lines inside a loop start four spaces in.',
      name: 'Python does not know that name. Check how it is spelled, and check you made it before you used it.',
      syntax: 'Python could not read that line. Look for a missing bracket or a missing speech mark.',
      type: 'You have joined a word to a number. Put str( ) around the number first.',
      value: 'Python understood the line, but not the value it was given.',
      other: 'Python stopped at the line named above. Read that line again, slowly.'
    },
    /* ---- v2: THE FINE KINDS, MEASURED IN THE SANDBOX (spec SS A5, K38a) ------
       The prototype gate ran every mistake these two builds can really produce,
       in the real serving origin, and the answer was not the one the design
       assumed: **Skulpt never says IndentationError.** A stray leading space, a
       loop body with no indent at all and a missing colon ALL arrive as the same
       `SyntaxError: bad input`, an unclosed bracket arrives as `EOF in multi-line
       statement`, and a mis-lined-up indent arrives as `unindent does not match`.
       Three more classes these lessons produce every day -- IndexError from a
       list position that is not there, AttributeError from `.add(` instead of
       `.append(`, ZeroDivisionError -- had no kind at all and fell to the
       generic. Authoring a line for IndentationError would have shipped a
       sentence no pupil could ever reach WHILE leaving the stray-space case
       reading the broken-quote line: wrong help, which is worse than none.
       THE FINE KIND IS TRIED FIRST AND THE COARSE KIND IS THE FALLBACK, which is
       what keeps j2-02 and j3-02 byte-identical: their `errorWords` maps carry
       only the v1 keys, no fine key is ever found in them, and the lookup lands
       exactly where it landed yesterday (qa-pyrun's control asserts it). */
    /* There is deliberately NO table of "which coarse kind does this fine kind
       fall back to". `errKind` already answers that question by running its own
       regexes over the same text, and a second copy of the answer is a second
       chance for the two to disagree (DFM 144) -- which is exactly what happened
       when this file first carried one: it said `unindent -> indent`, while the
       engine really returns `syntax` for Skulpt's own "unindent does not match"
       wording, because the `indent` branch tests for IndentationError and Skulpt
       never says it. The harness caught it before any content leaned on it, and
       the fix is the table's deletion, not its correction. */
    errKind2: function (errText) {
      var s = String(errText || '');
      if (/TimeLimitError/i.test(s)) return 'timelimit';
      if (/ExternalError/i.test(s)) return 'abandoned';
      if (/EOF in multi-line statement/i.test(s)) return 'eof';
      if (/unindent does not match/i.test(s)) return 'unindent';
      if (/IndentationError|TabError/i.test(s)) return 'unindent';
      if (/SyntaxError/i.test(s)) return 'badinput';
      if (/NameError/i.test(s)) return 'name';
      if (/TypeError/i.test(s)) return 'type';
      if (/IndexError/i.test(s)) return 'index';
      if (/AttributeError/i.test(s)) return 'attr';
      if (/ZeroDivisionError/i.test(s)) return 'zero';
      if (/ValueError/i.test(s)) return 'value';
      return 'other';
    },
    /* AND THERE IS DELIBERATELY NO SECOND FALLBACK TABLE FOR THE FINE KINDS.
       One was written, with six sentences in it, and it was deleted the same
       night: a new engine sentence that no gate reads is exactly the debt
       `ENGINE_STRINGS_DEBT.md` exists to stop growing, and this round's rule was
       that every string it adds is content-owned from birth. It costs nothing to
       drop, because qa-pyrun already proves -- by RUNNING each chunk's own
       decoys and watching what they raise -- that a lesson supplies words for
       every kind it can really produce. A fine kind a lesson forgot falls to its
       own COARSE sentence, which every chunk is likewise proved to carry, so the
       floor under a pupil is a real sentence either way and never a blank
       (DFM 42) and never raw Python. */
    plain: function (errText, words) {
      var fine = PyRun.errKind2(errText);
      var coarse = PyRun.errKind(errText);
      var w = (words && words[fine]) || (words && words[coarse]) ||
        PyRun.FALLBACK_WORDS[coarse] || PyRun.FALLBACK_WORDS.other;
      return { kind: fine, coarse: coarse, text: String(w) };
    },

    /* Expected-output comparison. Trailing spaces on a line and the final
       newline are forgiven, because neither is something a pupil can see on
       screen — comparing on invisible characters would be a fail state she
       could never diagnose (rule 35's family). Everything else must match. */
    tidy: function (s) {
      return String(s == null ? '' : s).replace(/\r/g, '')
        .split('\n').map(function (l) { return l.replace(/[ \t]+$/, ''); })
        .join('\n').replace(/\n+$/, '');
    },
    matches: function (actual, expected) {
      var want = Array.isArray(expected) ? expected.join('\n') : expected;
      return PyRun.tidy(actual) === PyRun.tidy(want);
    },

    /* WHERE IT FIRST GOES WRONG (V91, J3 L2 live walk, 26 Nov 2026). NOT YET on a
       target card said only that the output was not the target, and left her to
       compare two blocks of text letter by letter: a capital, a space, two lines
       swapped and a missing line all looked the same. The target is already on the
       card, so naming the first line that differs gives nothing away. Returns null
       when they match. */
    firstDiff: function (actual, expected) {
      var w = PyRun.tidy(Array.isArray(expected) ? expected.join('\n') : expected);
      var g = PyRun.tidy(actual);
      var want = w === '' ? [] : w.split('\n'), got = g === '' ? [] : g.split('\n');
      if (g === w) return null;
      if (got.length === want.length && got.slice().sort().join('\n') === want.slice().sort().join('\n')) return { kind: 'order' };
      for (var i = 0; i < Math.max(got.length, want.length); i++) {
        if (got[i] === want[i]) continue;
        if (i >= got.length) return { kind: 'short', n: i + 1, want: want[i] };
        if (i >= want.length) return { kind: 'long', n: i + 1, got: got[i] };
        if (got[i].toLowerCase() === want[i].toLowerCase()) return { kind: 'caps', n: i + 1, want: want[i], got: got[i] };
        if (got[i].replace(/\s+/g, '') === want[i].replace(/\s+/g, '')) return { kind: 'spaces', n: i + 1, want: want[i], got: got[i] };
        return { kind: got[i] === '' ? 'blank' : 'line', n: i + 1, want: want[i], got: got[i] };
      }
      return null;
    },
    /* the sentence is the LESSON's own (`pyDiffSay`, read aloud and cold-read like
       every pupil line); a lesson that names none shows no pointer, byte for byte */
    diffHtml: function (res, b, words, chatting) {
      if (!words || chatting || !res || !res.ok || !b || !b.target || !b.target.length) return '';
      if (String((b.check && b.check.kind) || 'target') !== 'target') return '';
      var d = PyRun.firstDiff(res.out, b.target);
      if (!d || !words[d.kind]) return '';
      var code = function (t) {
        t = String(t == null ? '' : t);
        return '<code class="q-icode">' + esc(t.length > 60 ? t.slice(0, 57) + '...' : t) + '</code>';
      };
      return '<p class="pyrun-diff">' + esc(String(words[d.kind]))
          /* functions, so a $ in what she printed is never read as a replacement pattern */
        .replace('{n}', function () { return esc(String(d.n || '')); })
        .replace('{want}', function () { return code(d.want); })
        .replace('{got}', function () { return code(d.got); }) + '</p>';
    },

    /* a one-line reason parked directly after a control that has gone to
       sleep, and taken away the moment it wakes. Nothing else on the platform
       needed one until a program could stop halfway through and wait. */
    waitNote: function (btn, text) {
      if (!btn) return;
      var n = btn.parentNode && btn.parentNode.querySelector('.pyrun-waitnote');
      if (!n) {
        n = el('<p class="pyrun-waitnote" role="status"></p>');
        btn.insertAdjacentElement('afterend', n);
      }
      n.textContent = String(text || '');
      n.hidden = false;
      return n;
    },
    clearWaitNote: function (btn) {
      var n = btn && btn.parentNode && btn.parentNode.querySelector('.pyrun-waitnote');
      if (n) n.remove();
    },

    /* THE VERDICT IS READ WHERE SHE IS LOOKING (J2 L4 walk, 26 Nov 2026). At
       school-PC size the NOT WORKING YET / IT WORKS box drew under the console,
       below the fold: she pressed RUN and saw nothing change. Measured on the
       next frame, so a Continue button appended in the same turn counts too. */
    verdictInView: function (v) {
      if (!v) return;
      var go = function () {
        try {
          var r = v.getBoundingClientRect();
          if (!r.height || (r.bottom <= (global.innerHeight || 0) && r.top >= 0)) return;
          var calm = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
          v.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
        } catch (e) { /* old browser: the page simply stays put */ }
      };
      if (global.requestAnimationFrame) global.requestAnimationFrame(go); else go();
    },

    /* ---- the console surface -------------------------------------------
       A NEW pupil surface, so it sets its OWN ink on its OWN ground and never
       inherits the shell's light text (the exact fault DFM 207g found on the
       studio QA desk: a light plate inheriting light type). qa-readability
       measures it on every skin. */
    console: function (host, labels) {
      labels = labels || {};
      var box = el('<div class="pyc">' +
        '<div class="pyc-bar"><span class="pyc-dot"></span><span class="pyc-title">' +
        esc(labels.title || 'The console') + '</span></div>' +
        '<div class="pyc-body" role="status" aria-live="polite"></div></div>');
      host.appendChild(box);
      var body = box.querySelector('.pyc-body');
      var api = {
        node: box,
        idle: function () {
          box.className = 'pyc';
          body.innerHTML = '<p class="pyc-idle">' +
            esc(labels.idle || 'Nothing has run yet. Build your program, then run it.') + '</p>';
        },
        /* DFM 42/161: the control that starts a wait owns the waiting state. */
        running: function () {
          box.className = 'pyc is-running';
          body.innerHTML = '<p class="pyc-run"><span class="pyc-spin"></span>' +
            esc(labels.running || 'Running your program…') + '</p>';
        },
        show: function (res, words) {
          var printed = PyRun.tidy(res.out);
          var html = '';
          if (res.offline) {
            box.className = 'pyc is-bad';
            body.innerHTML = '<p class="pyc-plain">' +
              esc(labels.offline || 'Python did not load just now. Ask your teacher, and try RUN again in a moment.') +
              '</p>';
            return;
          }
          if (printed) {
            html += '<p class="pyc-lead">' + esc(labels.printedLead || 'Your program printed this:') + '</p>' +
              '<pre class="pyc-out">' + esc(printed) + '</pre>';
          } else if (res.ok) {
            html += '<p class="pyc-lead">' + esc(labels.nothingLead || 'Your program ran, and it printed nothing at all.') + '</p>';
          }
          if (!res.ok) {
            var p = PyRun.plain(res.err, words);
            /* the REAL error, then ONE plain line under it. Both, always. */
            html += '<p class="pyc-lead pyc-errlead">' + esc(labels.errorLead || 'Python stopped, and this is exactly what it said:') + '</p>' +
              '<pre class="pyc-err">' + esc(String(res.err).replace(/^Error:\s*/, '')) + '</pre>' +
              '<p class="pyc-plain">' + esc(p.text) + '</p>';
          }
          box.className = 'pyc ' + (res.ok ? 'is-ok' : 'is-bad');
          body.innerHTML = html;
        }
      };
      api.idle();
      return api;
    },

    /* ================= v2: THE CHAT TRANSCRIPT (spec SS A1a / K38e) ==========
       A conversation is not a console. When a program asks a question, the
       question and the answer belong in a labelled exchange the pupil can read
       back -- her bot on one side, the person answering on the other, and FRED
       in a bubble style of his own so a side show can never be mistaken for the
       lesson.
       THE REPLY BOX IS A SIBLING ROW AND NEVER NESTS (DFM 267f, his Space-bar
       find). It sits in its own row beside its own Send button; nothing here
       puts an <input> inside a <button> or an <a>, and qa-nested-interactive
       audits the RENDERED DOM of this surface like every other. */
    chat: function (host, labels) {
      labels = labels || {};
      var box = el('<div class="pyx">' +
        '<div class="pyx-bar"><span class="pyx-dot"></span><span class="pyx-title">' +
        esc(labels.title || 'The conversation') + '</span></div>' +
        '<div class="pyx-log" role="log" aria-live="polite"></div>' +
        '<div class="pyx-ask" hidden></div></div>');
      host.appendChild(box);
      var log = box.querySelector('.pyx-log');
      var askRow = box.querySelector('.pyx-ask');
      var api = {
        node: box,
        clear: function () {
          log.innerHTML = '<p class="pyx-idle">' +
            esc(labels.idle || 'Nothing has been said yet. Run the bot to start the conversation.') + '</p>';
          askRow.hidden = true; askRow.innerHTML = '';
        },
        /* who: 'bot' | 'user' | 'side' | 'note' */
        say: function (who, text, whoLabel) {
          var first = log.querySelector('.pyx-idle');
          if (first) log.innerHTML = '';
          log.insertAdjacentHTML('beforeend',
            '<div class="pyx-row is-' + esc(who) + '">' +
            '<span class="pyx-who">' + esc(whoLabel || '') + '</span>' +
            '<span class="pyx-text">' + esc(String(text)) + '</span></div>');
          log.scrollTop = log.scrollHeight;
        },
        /* Ask, and resolve when she presses Send (or Enter in the box). The
           returned promise is what the runtime suspends on. */
        ask: function (prompt, whoLabel, sendLabel) {
          api.say('bot', prompt, whoLabel || labels.botWho || 'The bot');
          return new Promise(function (res) {
            askRow.hidden = false;
            askRow.innerHTML =
              '<label class="pyx-ask-lab" for="pyx-reply">' + esc(labels.replyLabel || 'Your reply') + '</label>' +
              '<input id="pyx-reply" class="pyx-reply" type="text" autocomplete="off" spellcheck="false" maxlength="40">' +
              '<button class="primary-btn pyx-send" type="button">' + esc(sendLabel || labels.sendLabel || 'Send') + '</button>';
            var inp = askRow.querySelector('.pyx-reply');
            var btn = askRow.querySelector('.pyx-send');
            var done = false;
            function send() {
              if (done) return;
              var v = String(inp.value || '').trim();
              if (!v) { inp.classList.add('wants'); inp.focus(); return; }
              done = true;
              askRow.hidden = true; askRow.innerHTML = '';
              api.say('user', v, labels.userWho || 'You');
              res(v);
            }
            btn.addEventListener('click', send);
            inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
            inp.focus();
          });
        },
        closeAsk: function () { askRow.hidden = true; askRow.innerHTML = ''; }
      };
      api.clear();
      return api;
    },

    /* ================= v2: THE FEATURE PROBES (spec SS A4) ===================
       "the checker runs her program under seeded probes and ticks each of the
       five features only when its OBSERVABLE EFFECT is real."
       So nothing here reads her code to decide whether she got it right. Each
       probe is a fact about a RUN:
         inputs   -- the runtime really asked at least N questions
         echoes   -- every answer the tester typed came back out in the printing
         joins    -- one printed line carries ALL of the typed answers at once
         grew     -- with the marked lines neutralised, the list ends up SHORTER
         shrank   -- with the marked lines neutralised, the list ends up LONGER
         ordered  -- the list ends the run in order, and has more than one thing
         varies   -- two runs on two different seeds print different things
         block    -- a heading line, then exactly N lines, each one of her own
       `grew`/`shrank` neutralise a line by replacing it with `pass` at the same
       indent -- the same substitution qa-pyrun uses on decoys, and the reason it
       is a substitution and not a deletion is that deleting the only line in a
       loop body would break the program instead of testing it.
       WRONG STAYS WRONG. A probe that does not hold is NOT YET, and NOT YET
       never names the line to change (DFM 210's family). */
    PROBE_START: '<<<OLSPROBE>>>',
    PROBE_END: '<<<OLSEND>>>',
    EPILOGUE: [
      'print("<<<OLSPROBE>>>")',
      'for _olsk in globals():',
      '    if _olsk[0:1] != "_":',
      '        _olsv = globals()[_olsk]',
      '        if isinstance(_olsv, list):',
      '            print("L|" + _olsk + "|" + "~".join([str(_olsx) for _olsx in _olsv]))',
      'print("<<<OLSEND>>>")'
    ].join('\n'),

    /* Split a run's stdout into what SHE sees and what the probe reported. The
       pupil's console is never shown the probe block. */
    splitProbe: function (out) {
      var s = String(out == null ? '' : out);
      var i = s.indexOf(PyRun.PROBE_START);
      if (i === -1) return { text: s, lists: {} };
      var j = s.indexOf(PyRun.PROBE_END, i);
      var body = s.slice(i + PyRun.PROBE_START.length, j === -1 ? s.length : j);
      var lists = {};
      body.split('\n').forEach(function (line) {
        var m = /^L\|([^|]*)\|([\s\S]*)$/.exec(line);
        if (!m) return;
        lists[m[1]] = m[2] === '' ? [] : m[2].split('~');
      });
      return { text: s.slice(0, i), lists: lists };
    },

    /* Neutralise every line matching `re`, keeping the block valid. */
    neutralise: function (code, re) {
      return String(code).split('\n').map(function (l) {
        if (!re.test(l)) return l;
        var indent = (/^[ \t]*/.exec(l) || [''])[0];
        return indent + 'pass';
      }).join('\n');
    },

    seedPreamble: function (seed) { return 'import random\nrandom.seed(' + Number(seed) + ')'; },

    /* The biggest list a run ended with -- her playlist, whatever she named it. */
    biggestList: function (lists) {
      var best = null;
      Object.keys(lists || {}).forEach(function (k) {
        if (!best || lists[k].length > lists[best].length) best = k;
      });
      return best ? lists[best] : null;
    }
  };

  /* ================= L4 — THE JUDGING ROUTINES FABLE WROTE (K44 / DFM 283) =====
     Lifted VERBATIM from KS3 DT Platform/L4_PROTOTYPES/probes/{run-py,paths,
     calls,relay-doors}.js, where they were proved against the platform's own
     Skulpt with 26 controls (§C14). The only substitution the contract allows
     is the runner: `runPy` was a minimal Skulpt runner with EXACTLY PyRun.start's
     shape, and here it IS PyRun.start, wrapped so the three routines keep the
     signature they were proved with — `runPy(code, { inputs, ask, onOut,
     limitMs, preamble, epilogue })` resolving `{ ok, out, err, asks }`. Nothing
     inside checkPaths / checkCalls / relayDoors was edited: the controls that
     proved them (qa-paths-probe, qa-calls-probe, qa-relay) run these functions
     off this object, so a drift here would fail there.
     WHAT `asks` IS FOR: every input( ) the program made, with the prompt it
     showed and the length of `out` at that moment — which is what lets a probe
     say what was printed BEFORE the question (the scene) and what came after
     (the road). An input with no answer left in the queue resolves '' (the
     program carries on with an empty answer), the honest way to observe "asked
     more questions than it should" without hanging. */
  PyRun.runPy = function (code, opts) {
    opts = opts || {};
    var inputs = (opts.inputs || []).slice();
    var out = '';
    var asks = [];
    var run = PyRun.start(code, {
      limitMs: opts.limitMs,
      preamble: opts.preamble,
      epilogue: opts.epilogue,
      onOut: function (t) {
        out += t;
        if (opts.onOut) { try { opts.onOut(t); } catch (e) { /* a relay must never stop a run */ } }
      },
      inputfun: function (prompt) {
        asks.push({ prompt: String(prompt == null ? '' : prompt), at: out.length });
        /* two resolvers, as PyRun.start has: a LIVE one (opts.ask — a real reply box,
           the pupil's own conversation) or the QUEUE (opts.inputs — a silent probe) */
        return opts.ask ? Promise.resolve(opts.ask(String(prompt == null ? '' : prompt)))
                        : Promise.resolve(inputs.length ? inputs.shift() : '');
      }
    });
    var p = run.p.then(function (r) {
      return { ok: !!r.ok, out: String(r.out || ''), err: String(r.err || ''), offline: !!r.offline, asks: asks };
    });
    p.abandon = run.abandon;
    return p;
  };

  /* paths.js — THE PATH CHECK (j2-04, spec §C1.2). Reference implementation.
   * What it judges, and only from OBSERVABLE EFFECTS (the L3 probe law — no code
   * tracing, no injection): the room is RUN once per declared word and once with a
   * stranger word, each answered by a single input( ), and for each run it reads
   *   scene  — everything printed BEFORE the first question
   *   story  — everything printed AFTER it, minus the door line
   *   door   — the LAST line of the form  NEXT: door A  /  NEXT: door B   (or null)
   * The five features of `myroom` (and training-3's three-word variant) are then
   * decided from those rows:
   *   scene-ask  — scene non-empty AND exactly one question asked AND the question
   *                names both declared words
   *   path (w)   — the run for w reached a door AND printed a story
   *   catch-all  — the stranger's run reached a door
   *   different  — story(w1) !== story(w2)
   * A run that stops with an error yields a row with `err` and no door; every
   * feature that depends on that row is NOT YET and the console shows the error. */
  PyRun.DOOR_RX = /^NEXT: door ([AB])\s*$/;
  PyRun.parseRoomRun = function (res) {
    var DOOR_RX = PyRun.DOOR_RX;
    function tidy(s) {
      return String(s == null ? '' : s).replace(/\r/g, '')
        .split('\n').map(function (l) { return l.replace(/[ \t]+$/, ''); })
        .join('\n').replace(/\n+$/, '');
    }
    var out = String(res.out || '');
    var firstAsk = res.asks && res.asks.length ? res.asks[0].at : out.length;
    var scene = tidy(out.slice(0, firstAsk));
    var after = tidy(out.slice(firstAsk)).split('\n').filter(function (l) { return l.trim() !== ''; });
    var door = null;
    var story = [];
    after.forEach(function (l) {
      var m = DOOR_RX.exec(l.trim());
      if (m) door = m[1]; else story.push(l);
    });
    return { scene: scene, story: story.join('\n'), door: door, asks: (res.asks || []).map(function (a) { return a.prompt; }) };
  };
  /* WHICH REPLIES MUST COME BACK OUT (14 Sep 2026, j2-04's name-the-player job).
     `usesReplies: true` means EVERY typed answer must appear in what was
     printed — the Lesson 3 chatbot rule, where a bot that ignores what you said
     is the fault. A room with a fork in it never echoes the CHOICE word (it
     chooses a road), so on a card that asks a name and then a choice the rule
     as written could not be passed by any pupil — the expert walk answered
     both questions for ever. `usesReplies: [0]` names the replies that must
     echo by position; `true` still means all of them. */
  PyRun.repliesToEcho = function (want, replies) {
    if (!want) return [];
    if (Array.isArray(want)) return want.map(function (i) { return replies[Number(i)]; }).filter(function (r) { return r != null; });
    return replies.slice();
  };
  /* THE SHAPE'S CAPITAL WORDS LEFT IN HER ROOM (J2 L4 walk, 26 Nov 2026). A room that kept
     "SAY WHAT HAPPENS ON THIS ROAD." on both roads did all five jobs and was told every word in
     it was her own. The card lists the shape's capital phrases (`placeholders`); any still in
     her code are returned, so the room cannot publish until they are her words. */
  PyRun.leftoverCaps = function (code, phrases) {
    var src = String(code || '');
    return (phrases || []).filter(function (p) {
      var q = String(p || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return !!q && new RegExp('(^|[^A-Za-z])' + q + '(?![A-Za-z])').test(src);
    });
  };
  PyRun.checkPaths = function (code, cfg, runPy) {
    runPy = runPy || PyRun.runPy;
    var parseRun = PyRun.parseRoomRun;
    function mentions(prompt, word) {
      return String(prompt || '').toLowerCase().indexOf(String(word || '').toLowerCase()) !== -1;
    }
    cfg = cfg || {};
    var words = (cfg.words || []).map(function (w) { return String(w || '').trim(); });
    var stranger = String(cfg.stranger || 'banana');
    var plan = words.map(function (w, i) { return { word: w, kind: 'word' + (i + 1) }; })
      .concat([{ word: stranger, kind: 'stranger' }]);
    var rows = [];
    return plan.reduce(function (chain, p) {
      return chain.then(function () {
        return runPy(code, { inputs: [p.word], limitMs: cfg.limitMs }).then(function (res) {
          var row = parseRun(res);
          row.word = p.word; row.kind = p.kind; row.ok = !!res.ok;
          row.err = res.ok ? '' : String(res.err || '');
          rows.push(row);
        });
      });
    }, Promise.resolve()).then(function () {
      var byKind = {}; rows.forEach(function (r) { byKind[r.kind] = r; });
      var w1 = byKind.word1, w2 = byKind.word2, st = byKind.stranger;
      var anyErr = rows.some(function (r) { return !r.ok; });
      var features = {};
      features['scene-ask'] = !anyErr && !!w1 && w1.scene.length > 0 && w1.asks.length === 1 &&
        words.length >= 2 && words.every(function (w) { return w && mentions(w1.asks[0], w); });
      /* A WORD'S ROAD IS ITS OWN ROAD (J2 L4 walk, 26 Nov 2026). A room whose elif still said
         "SECOND" sent her second word down the else road, printed the banana story, reached a
         door — and passed job 3 and the whole room. A word now passes only when its run tells a
         different story from the banana run, or when her code really compares with that word
         (so an else road that copies a story she wrote for a word is not punished). */
      function codeNames(word) {
        var q = String(word || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return !!q && new RegExp('==\\s*["\']' + q + '["\']').test(String(code || ''));
      }
      function ownRoad(w, word) {
        return !(st && st.ok && w.story === st.story && w.door === st.door) || codeNames(word);
      }
      features['path-1'] = !!(w1 && w1.ok && w1.door && w1.story.length > 0) && ownRoad(w1, words[0]);
      features['path-2'] = !!(w2 && w2.ok && w2.door && w2.story.length > 0) && ownRoad(w2, words[1]);
      features['catch-all'] = !!(st && st.ok && st.door);
      features['different'] = !!(w1 && w2 && w1.ok && w2.ok && w1.story !== w2.story);
      /* training-3's three-word variant asks for the same things under other names */
      features['paths-all'] = features['path-1'] && features['path-2'] && features['catch-all'] && features['different'];
      return { rows: rows, features: features };
    });
  };

  /* calls.js — THE FACTORY FLOOR'S JUDGE (j3-04, spec §C1.3). Reference implementation.
   * Her program is run ONCE with an EPILOGUE that drops every order into the named
   * machine and prints a marker line per order carrying the value handed back (its
   * repr) and its type; the hidden REFERENCE machine is run the same way; the two
   * marker sets are compared order by order. Nothing here reads her code — a
   * product is what the machine really handed back.
   *   product  — the value her machine returned, rendered the way a card shows it
   *              (strings without quotes, numbers as numbers, None as None)
   *   none     — true when her machine handed back nothing (printed instead of
   *              returning — the DFM/K keystone landing)
   *   defined  — false when the floor cannot find a machine of that name (NameError
   *              on the call), and then every order is "no machine"
   * A machine that raises on an order gives that order an `err` and no product. */
  PyRun.CALL_MARK = '@@L4CALL@@';
  PyRun.callsEpilogue = function (fn, args) {
    var MARK = PyRun.CALL_MARK;
    function pyLiteral(v) {
      if (typeof v === 'number') return String(v);
      if (v === null || v === undefined) return 'None';
      if (typeof v === 'boolean') return v ? 'True' : 'False';
      return JSON.stringify(String(v));   /* a JSON string is a valid Python string literal for our names */
    }
    var lines = [];
    args.forEach(function (a, i) {
      var call = fn + '(' + a.map(pyLiteral).join(', ') + ')';
      lines.push('try:');
      lines.push('    __v = ' + call);
      lines.push('    print("' + MARK + '", ' + i + ', repr(__v), type(__v).__name__)');
      /* A NAME MISSING INSIDE THE MACHINE IS NOT A MISSING MACHINE (14 Sep 2026,
         qa-l4-cards, DFM 197 — recorded, and the one edit to the lifted routine).
         As proved, every NameError on the call read as NOMACHINE, so a pupil who
         typed the slot's name wrong INSIDE her machine was told "the floor cannot
         find a machine called price — check the name on your def line", which is
         the wrong line to look at. Python's own message names the name that is
         missing; only when that name is the MACHINE'S is the machine missing.
         Fable's misspelt-machine control (`lable`) still lands here, because the
         name Python cannot find is then `label`. */
      lines.push('except NameError as _olse:');
      lines.push('    if "\'' + fn + '\'" in str(_olse):');
      lines.push('        print("' + MARK + '", ' + i + ', "NOMACHINE", str(_olse))');
      lines.push('    else:');
      lines.push('        print("' + MARK + '", ' + i + ', "ERROR", "NameError: " + str(_olse))');
      lines.push('except Exception as _olse:');
      lines.push('    print("' + MARK + '", ' + i + ', "ERROR", type(_olse).__name__ + ": " + str(_olse))');
    });
    return lines.join('\n');
  };
  PyRun.parseCallMarks = function (out) {
    var MARK = PyRun.CALL_MARK;
    var got = {};
    String(out || '').split('\n').forEach(function (l) {
      if (l.indexOf(MARK) !== 0) return;
      var rest = l.slice(MARK.length).trim();
      var sp = rest.indexOf(' ');
      var i = Number(rest.slice(0, sp));
      var body = rest.slice(sp + 1);
      if (body.indexOf('NOMACHINE ') === 0) { got[i] = { none: false, noMachine: true, err: body.slice(10) }; return; }
      if (body.indexOf('ERROR ') === 0) { got[i] = { none: false, err: body.slice(6) }; return; }
      var last = body.lastIndexOf(' ');
      var repr = body.slice(0, last), type = body.slice(last + 1);
      got[i] = { repr: repr, type: type, none: type === 'NoneType' };
    });
    return got;
  };
  PyRun.checkCalls = function (code, cfg, runPy) {
    runPy = runPy || PyRun.runPy;
    var MARK = PyRun.CALL_MARK;
    function display(m) {
      if (!m) return '';
      if (m.none) return 'None';
      if (m.type === 'str') { try { return JSON.parse(m.repr.replace(/^'(.*)'$/, function (_, s) { return '"' + s.replace(/"/g, '\\"') + '"'; })); } catch (e) { return m.repr.replace(/^['"]|['"]$/g, ''); } }
      return m.repr;
    }
    cfg = cfg || {};
    var fn = String(cfg.fn || '');
    var args = (cfg.args || []).map(function (a) { return Array.isArray(a) ? a : [a]; });
    var epi = PyRun.callsEpilogue(fn, args);
    var hers = null, ref = null;
    return runPy(code, { epilogue: epi, limitMs: cfg.limitMs }).then(function (r) {
      hers = r;
      return runPy(String(cfg.reference || ''), { epilogue: epi, limitMs: cfg.limitMs });
    }).then(function (r) {
      ref = r;
      var mine = PyRun.parseCallMarks(hers.out), want = PyRun.parseCallMarks(ref.out);
      var defined = !args.some(function (_, i) { return mine[i] && mine[i].noMachine; });
      var products = args.map(function (a, i) {
        var m = mine[i] || {}, w = want[i] || {};
        var ok = !!(m.repr && w.repr && m.repr === w.repr && m.type === w.type);
        return {
          order: a,
          product: m.noMachine ? '' : (m.err ? '' : display(m)),
          expected: display(w),
          ok: ok,
          none: !!m.none,
          noMachine: !!m.noMachine,
          err: m.err || ''
        };
      });
      /* her program may have died BEFORE the epilogue (a broken def, a stray line):
         then no marker exists at all and the honest answer is the real error */
      var ranAtAll = Object.keys(mine).length > 0;
      return {
        ok: hers.ok && ranAtAll,
        err: hers.ok ? '' : String(hers.err || ''),
        out: hers.out.split('\n').filter(function (l) { return l.indexOf(MARK) !== 0; }).join('\n'),
        defined: ranAtAll && defined,
        products: products,
        allOk: ranAtAll && defined && products.every(function (p) { return p.ok; })
      };
    });
  };

  /* relay-doors.js — DOOR RESOLUTION for the class adventure (j2-04, spec §C1.1).
   * Pure functions, no DOM, no network: the `relay` engine calls these with the
   * room list it fetched and the play so far.
   * nextRoom(play, rooms, rng)
   *   play  — { visited: [n, n, …], limit: 5 }
   *   rooms — every room the class has published PLUS the house rooms, [{ n, house, mine }]
   *   rng   — a function returning [0,1); the walkers pass a seeded one (DFM 199)
   *   → { n } the next room, or null when the adventure has reached its end
   *     (limit reached, or no unvisited room is left — with fewer rooms than the
   *     limit the adventure simply ends early, which is the solo route by birth:
   *     three house rooms plus hers is a whole adventure for one pupil)
   * The door LETTER never changes the choice: A and B both mean "another room I
   * have not seen". The letters exist so the fork's consequence is visible on the
   * pupil's own card (a different story, a different door line), not to route.
   * planPlay(rooms, limit, rng) → [n, …] the whole path at once, same rule, used by
   * the walkers and the deck capture so a play can be pinned. */
  PyRun.relayDoors = (function () {
    function nextRoom(play, rooms, rng) {
      rng = rng || Math.random;
      var limit = Number((play && play.limit) || 5);
      var visited = (play && play.visited) || [];
      if (visited.length >= limit) return null;
      var pool = (rooms || []).filter(function (r) { return visited.indexOf(r.n) === -1; });
      if (!pool.length) return null;
      var pick = pool[Math.floor(rng() * pool.length) % pool.length];
      return { n: pick.n };
    }
    function planPlay(rooms, limit, rng) {
      var play = { visited: [], limit: limit || 5 };
      var out = [];
      var next;
      while ((next = nextRoom(play, rooms, rng))) { out.push(next.n); play.visited.push(next.n); }
      return out;
    }
    /* a tiny seeded rng so a walk can be pinned (mulberry32) */
    function seeded(seed) {
      var a = seed >>> 0;
      return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        var t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    return { nextRoom: nextRoom, planPlay: planPlay, seeded: seeded };
  })();

  /* ---- L4 SURFACES SHARED BY THREE CARDS (§C13): the path table, the factory
     floor with its reject bin, and the bloat meter. Lifted from the prototype's
     paintTable / renderFloor / j3m1 with every pupil-facing word made CONTENT
     (the prototype hard-coded a handful — "Your product", "… and N more like
     these", the all-None sentence, "Python stopped:" — and a new engine sentence
     no gate reads is exactly the debt ENGINE_STRINGS_DEBT.md exists to stop
     growing, so those ride in the lesson's own `floor` / `pathTable` blocks under
     the keys below and go through the language gate like every other sentence).
     The grouping rule is Fable's: three pairs in the bin, then "and N more like
     these"; every product None collapses to one sentence naming return. */
  PyRun.pathTableHtml = function (T, r, opts) {
    T = T || {};
    opts = opts || {};
    var stoppedLead = String(T.stoppedLead || 'Python stopped:');
    return '<div class="pth"><h3>' + esc(T.title || '') + '</h3><p class="pth-lead">' + esc(T.lead || '') + '</p>' +
      '<table><thead><tr>' + (T.cols || []).map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (r.rows || []).map(function (row) {
        var word = row.kind === 'stranger' ? String(T.strangerLabel || row.word) : row.word;
        var said = row.ok ? esc(((row.scene ? row.scene + '\n' : '') + row.story).slice(0, 160))
          : '<span class="pth-err">' + esc(stoppedLead + ' ' + String(row.err || '').replace(/^Error:\s*/, '')) + '</span>';
        return '<tr class="' + (row.kind === 'stranger' ? 'pth-stranger' : '') + '">' +
          '<td class="pth-word"><code>' + esc(word) + '</code></td>' +
          '<td class="pth-story">' + said + '</td>' +
          '<td class="pth-door ' + (row.door ? 'is-ok' : 'is-none') + '">' +
          esc(row.door ? String(T.doorWord || 'door') + ' ' + row.door : String(T.noneWord || 'no door')) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  };
  PyRun.renderFloor = function (hostEl, F, results, fnName) {
    F = F || {};
    var list = results.products || [];
    var stoppedLead = String(F.stoppedLead || 'Python stopped:');
    var yourLabel = String(F.yourLabel || F.productLabel || 'Product');
    var noMachineCard = String(F.noMachineCard || '—');
    var html = '<div class="fac"><h3>' + esc(F.title || '') + '</h3><p class="fac-lead">' + esc(F.lead || '') + '</p>';
    if (!results.defined && results.ok) html += '<p class="fac-nomachine">' + esc(String(F.noMachine || '').replace('{fn}', fnName)) + '</p>';
    html += '<div class="fac-line">' + list.map(function (p) {
      var cls = p.ok ? 'is-ok' : p.none ? 'is-none' : 'is-bad';
      var shown = p.noMachine ? noMachineCard : p.err ? (stoppedLead + ' ' + p.err) : (p.none ? 'None' : p.product);
      return '<div class="fac-order ' + cls + '"><span class="fac-tag">' + esc(F.orderLabel || '') + '</span>' +
        '<span class="fac-in">' + esc(fnName + '(' + p.order.map(function (a) { return typeof a === 'number' ? a : '"' + a + '"'; }).join(', ') + ')') + '</span>' +
        '<span class="fac-tag">' + esc(F.productLabel || '') + '</span><div class="fac-product">' + esc(shown) + '</div>' +
        '<span class="fac-stamp">' + esc(p.ok ? (F.okStamp || '') : p.none ? (F.noneStamp || '') : (F.wrongStamp || '')) + '</span></div>';
    }).join('') + '</div>';
    var bad = list.filter(function (p) { return !p.ok; });
    var allNone = bad.length === list.length && bad.length > 0 && bad.every(function (p) { return p.none; });
    var pair = function (p) {
      return '<div class="fac-pair"><div><span class="fac-tag">' + esc(yourLabel) + '</span>' +
        esc(p.noMachine ? noMachineCard : p.err ? stoppedLead + ' ' + p.err : p.none ? 'None — ' + String(F.noneStamp || '') : p.product) + '</div>' +
        '<div><span class="fac-tag">' + esc(F.expectedLabel || '') + '</span>' + esc(p.expected) + '</div></div>';
    };
    html += '<div class="fac-reject"><h3>' + esc(F.rejectTitle || '') + '</h3>' + (bad.length
      ? (allNone ? '<p class="fac-reject-all">' + esc(String(F.allNoneSay || '').replace('{stamp}', String(F.noneStamp || ''))) + '</p>' + pair(bad[0])
               : '<p class="fac-reject-lead">' + esc(F.rejectLead || '') + '</p>' + bad.slice(0, 3).map(pair).join('') +
                 (bad.length > 3 ? '<p class="fac-reject-more">' + esc(String(F.moreSay || '').replace('{n}', String(bad.length - 3))) + '</p>' : ''))
      : '<p class="fac-empty">' + esc(F.rejectEmpty || '') + '</p>') + '</div></div>';
    hostEl.insertAdjacentHTML('beforeend', html);
  };
  /* THE BLOAT METER: two bars, two counts. Where the meter carries the two real
     programs (`before.lines` / `after.lines`) the counts are COMPUTED from them,
     so the number on the pupil's screen can never disagree with the program it
     describes; the authored numbers are what qa-bloat-meter holds to the same
     programs. */
  PyRun.meterHtml = function (M) {
    M = M || {};
    var before = (M.before && M.before.lines) ? M.before.lines.length : Number(M.beforeLines || 0);
    var after = (M.after && M.after.lines) ? M.after.lines.length : Number(M.afterLines || 0);
    var pct = before > 0 ? Math.max(4, Math.round(100 * after / before)) : 100;
    var unit = function (n) { return String(M.linesWord || '{n} lines').replace('{n}', String(n)); };
    return '<div class="fac-meter"><h3>' + esc(M.title || '') + '</h3>' +
      '<div class="fac-meter-row"><span>' + esc(M.beforeLabel || '') + '</span><div class="fac-meter-bar"><i style="width:100%"></i></div><b>' + esc(unit(before)) + '</b></div>' +
      '<div class="fac-meter-row"><span>' + esc(M.afterLabel || '') + '</span><div class="fac-meter-bar"><i style="width:' + pct + '%"></i></div><b>' + esc(unit(after)) + '</b></div>' +
      '<p class="fac-meter-say">' + esc(M.say || '') + '</p></div>';
  };
  /* THE STORY IS THE CONVERSATION (§C1.1 / the prototype's bench, j2-04): with a
     chunk's `chatPrints` on, every printed line is a story bubble as it is
     printed and a door line is the system line "You go through door A." (the
     chunk's own `chatLabels.doorSay`), so a room reads in order — scene,
     question, answer, road, door. One router, four call sites (worked, assembly,
     typed, staged); a chunk that does not ask keeps prints in the console only,
     exactly as every L3 card does. `needChat` is a function so a staged bench
     can create its conversation panel at the first line rather than at mount. */
  PyRun.storyRouter = function (cfg, needChat) {
    var on = !!(cfg && cfg.chatPrints);
    var buf = '';
    function line(l) {
      if (l.trim() === '') return;
      var chat = needChat();
      if (!chat) return;
      var m = PyRun.DOOR_RX.exec(l.trim());
      if (m) { chat.say('door', String((cfg.chatLabels || {}).doorSay || '').replace('{d}', m[1]), ''); return; }
      chat.say('bot', l, cfg.botWho || (cfg.chatLabels || {}).botWho || 'The bot');
    }
    return {
      on: on,
      onOut: on ? function (t) {
        buf += t;
        var parts = buf.split('\n');
        buf = parts.pop();
        parts.forEach(line);
      } : undefined,
      flush: function () { if (on && buf.trim()) line(buf); buf = ''; }
    };
  };
  /* a feature list whose probes are the L4 kinds is judged by the L4 routines;
     everything else is PyRun.checkFeatures, untouched */
  PyRun.hasL4Probes = function (feats) {
    return (feats || []).some(function (f) {
      return f.probe === 'scene-ask' || f.probe === 'path' || f.probe === 'different' || f.probe === 'calls';
    });
  };
  PyRun.callArgsFor = function (f, b) {
    if (f.args) return f.args;
    var src = (f.argsFrom === 'orders' || !f.argsFrom) ? (f.orders || b.orders || []) : [];
    var idx = f.argIndex;
    return src.map(function (o) {
      var a = Array.isArray(o) ? o : [o];
      return idx ? idx.map(function (i) { return a[i]; }) : a;
    });
  };

  /* ---- the feature checker: one run, a handful of honest comparisons -------
     Every probe below answers a question about what HAPPENED, and the answers
     are computed here rather than read off her source. The base run is seeded
     so a harness walk can pin a shape (DFM 199); a pupil's own run is seeded
     too, because a checker whose verdict changed between two identical presses
     would be a fail state she could never diagnose (rule 35's family). The
     `varies` probe is the one place a SECOND seed is used, and it is the only
     honest way to observe that a program really picks at random. */
  PyRun.checkFeatures = function (code, features, opts) {
    opts = opts || {};
    features = features || [];
    var answers = (opts.answers || []).slice();
    var limitMs = Number(opts.limitMs || 0) || undefined;
    var seedA = Number(opts.seed == null ? 4 : opts.seed);
    var seedB = seedA + 101;
    var asked = [];
    function resolver() {
      var n = 0;
      return function (prompt) {
        asked.push(String(prompt));
        var v = answers.length ? answers[n % answers.length] : 'x';
        n++;
        return Promise.resolve(v);
      };
    }
    function once(src, seed) {
      return PyRun.run(src, {
        limitMs: limitMs,
        preamble: PyRun.seedPreamble(seed),
        epilogue: PyRun.EPILOGUE,
        inputfun: resolver()
      }).then(function (r) {
        var sp = PyRun.splitProbe(r.out);
        return { ok: r.ok, err: r.err, offline: r.offline, out: r.out, text: sp.text, lists: sp.lists };
      });
    }
    var wantVaries = features.some(function (f) { return f.probe === 'varies'; });
    var strips = features.filter(function (f) { return f.probe === 'grew' || f.probe === 'shrank'; });
    var base = null, alt = null, stripped = {};
    asked = [];
    return once(code, seedA).then(function (r) {
      base = r;
      /* a program that could not run at all has no observable effects: every
         feature is NOT YET and the console shows the real error (SS A5 level 0) */
      if (!base.ok) return null;
      if (!wantVaries) return null;
      return once(code, seedB).then(function (r2) { alt = r2; });
    }).then(function () {
      if (!base.ok) return null;
      return strips.reduce(function (ch, f) {
        return ch.then(function () {
          var re = new RegExp(String(f.mark || '\\.append\\('));
          var src = PyRun.neutralise(code, re);
          if (src === code) { stripped[f.id] = { same: true }; return; }
          return once(src, seedA).then(function (r3) { stripped[f.id] = r3; });
        });
      }, Promise.resolve());
    }).then(function () {
      var baseList = base.ok ? PyRun.biggestList(base.lists) : null;
      var results = features.map(function (f) {
        if (!base.ok) return { id: f.id, ok: false };
        var ok = false;
        if (f.probe === 'inputs') {
          ok = asked.length >= Number(f.min || 1);
        } else if (f.probe === 'echoes') {
          var wanted = (opts.answers || []).slice(0, Number(f.count || (opts.answers || []).length));
          ok = wanted.length > 0 && wanted.every(function (a) { return base.text.indexOf(a) !== -1; });
        } else if (f.probe === 'joins') {
          var all = (opts.answers || []).slice(0, Number(f.count || (opts.answers || []).length));
          ok = all.length > 1 && base.text.split('\n').some(function (line) {
            return all.every(function (a) { return line.indexOf(a) !== -1; });
          });
        } else if (f.probe === 'grew') {
          var g = stripped[f.id];
          var gl = (g && !g.same && g.ok) ? PyRun.biggestList(g.lists) : null;
          ok = !!(baseList && gl && baseList.length > gl.length);
        } else if (f.probe === 'shrank') {
          var h = stripped[f.id];
          var hl = (h && !h.same && h.ok) ? PyRun.biggestList(h.lists) : null;
          ok = !!(baseList && hl && baseList.length < hl.length);
        } else if (f.probe === 'ordered') {
          ok = !!(baseList && baseList.length > 1 && baseList.every(function (v, i) {
            return i === 0 || String(baseList[i - 1]).toLowerCase() <= String(v).toLowerCase();
          }));
        } else if (f.probe === 'varies') {
          ok = !!(alt && alt.ok && alt.text !== base.text);
        } else if (f.probe === 'block') {
          var head = String(f.head || '').toLowerCase();
          var n = Number(f.lines || 3);
          var rows = base.text.split('\n');
          for (var i = 0; i < rows.length; i++) {
            if (rows[i].toLowerCase().indexOf(head) === -1) continue;
            var after = rows.slice(i + 1).filter(function (x) { return String(x).trim() !== ''; });
            if (after.length < n) continue;
            var take = after.slice(0, n);
            var fromList = baseList && take.every(function (x) { return baseList.indexOf(x.trim()) !== -1; });
            var distinct = {}; take.forEach(function (x) { distinct[x.trim()] = 1; });
            if (fromList && Object.keys(distinct).length === n) { ok = true; break; }
          }
        }
        return { id: f.id, ok: ok };
      });
      return { results: results, base: base, asked: asked.slice() };
    });
  };

  /* ---- the typed editor surface (spec SS A2) --------------------------------
     Monospace, line-numbered, a real Run and the same honest console. Tab puts
     four spaces in rather than leaving the box, because a pupil who tabs out of
     her own program mid-line has lost her place for a reason she cannot see.
     PASTE IS ALLOWED: typing practice is not the gate, and a pupil who copies a
     line she wrote two minutes ago is doing exactly what a programmer does. */
  PyRun.editor = function (host, cfg) {
    cfg = cfg || {};
    /* ---- SOFT WRAP, AND THE GUTTER STILL COUNTS LOGICAL LINES (K41b) -------
       His find, 27 Aug 2026: the editor column was too narrow for his own
       forty-character questions and they were CLIPPED SIDEWAYS — `wrap="off"`
       plus a half-width column, so the end of her own sentence was somewhere off
       the right of the box. Under the staged shape the editor is the full width
       of the card and the text WRAPS, which means one logical line can occupy
       two or three rows on screen. A gutter that prints one number per row would
       then lie about which line Python is talking about, so it measures how many
       rows each logical line really takes and pads itself to match: line 3 stays
       beside line 3, wherever the wrap falls.
       Gated, because a shape nothing is on should not change: an editor that
       does not ask for `softWrap` renders exactly as it did. */
    var soft = !!cfg.softWrap;
    var box = el('<div class="pye' + (soft ? ' is-soft' : '') + '">' +
      '<div class="pye-bar"><span class="pye-title">' + esc(cfg.title || 'Your program') + '</span>' +
      '<span class="pye-count" aria-live="polite"></span></div>' +
      '<div class="pye-body"><pre class="pye-nums" aria-hidden="true"></pre>' +
      '<textarea class="pye-code" spellcheck="false" autocomplete="off" autocapitalize="off" ' +
      'autocorrect="off" wrap="' + (soft ? 'soft' : 'off') + '" aria-label="' +
      esc(cfg.aria || 'Type your program here') + '"></textarea>' +
      (soft ? '<div class="pye-mirror" aria-hidden="true"></div>' : '') +
      '</div></div>');
    host.appendChild(box);
    var ta = box.querySelector('.pye-code');
    var nums = box.querySelector('.pye-nums');
    var count = box.querySelector('.pye-count');
    var mirror = box.querySelector('.pye-mirror');
    /* how many screen rows each logical line takes, measured rather than
       estimated — an estimated line count is the arithmetic DFM 164b names */
    function rowsPerLine(lines) {
      if (!mirror) return null;
      var cs = getComputedStyle(ta);
      mirror.style.font = cs.font;
      mirror.style.letterSpacing = cs.letterSpacing;
      mirror.style.padding = cs.padding;
      mirror.style.width = ta.clientWidth + 'px';
      mirror.innerHTML = '';
      var kids = [];
      lines.forEach(function (t) {
        var d = document.createElement('div');
        d.className = 'pye-mirror-line';
        d.textContent = t === '' ? '​' : t;
        mirror.appendChild(d);
        kids.push(d);
      });
      var lh = parseFloat(cs.lineHeight) || 20;
      return kids.map(function (d) { return Math.max(1, Math.round(d.offsetHeight / lh)); });
    }
    /* ---- THE TWO INDENT INCREMENTS (L4 spec §C1.5, config-gated) -----------
       J2's Lesson 4 is this cohort's FIRST meeting with indentation and J3's
       Lesson 4 is its first `def` body, so the editor has to make a pushed-in
       line VISIBLE and make the next one land pushed in by itself:
         indentGuides  every line that begins with four spaces draws a faint
                       guide in the gutter, LEFT of its number and never across
                       the digits (found in the prototype's own pixels); eight
                       spaces draw two.
         autoIndent    Enter after a line ending in ':' keeps that line's indent
                       and adds four spaces; Enter on any indented line keeps
                       its indent; a plain line is left to the browser.
       Both are OFF unless the lesson asks: the L2/L3 editors name neither, so
       they render the gutter they rendered yesterday, byte for byte
       (qa-editor-indent proves it against the engine he sat). The guides are
       drawn as gutter rows only under the flag, because a `<pre>` of digits is
       what every other editor on the platform already paints. */
    var guides = !!cfg.indentGuides;
    var autoIndent = !!cfg.autoIndent;
    function paint() {
      var lines = ta.value.split('\n');
      var n = lines.length;
      var rows = soft ? rowsPerLine(lines) : null;
      if (guides) {
        var lh = parseFloat(getComputedStyle(ta).lineHeight) || 20;
        nums.innerHTML = lines.map(function (l, i) {
          var ind = /^ {8}/.test(l) ? ' is-in2' : (/^ {4}/.test(l) ? ' is-in' : '');
          var h = rows ? Math.max(1, rows[i]) * lh : 0;
          /* THE GUIDE IS ITS OWN ELEMENT, BESIDE THE DIGIT, NEVER INSIDE ITS BOX
             (the first j2-4 / j3-4 expert walks, 14 Sep 2026): drawn as an inset
             shadow on the number's own box, the gold stripe was read by the
             readability sampler as the digit's ink — a 4.9:1 numeral measured
             at 2.1:1 — and it was not a sampler fault: the stripe really did sit
             in the glyph's box. A guide with no text of its own is measured by
             nobody, and the digit's box holds only the digit. */
          return '<div class="pye-gut"' + (h ? ' style="height:' + h + 'px"' : '') + '><span class="pye-guide' + ind + '"></span>' +
            '<span class="pye-num">' + (i + 1) + '</span></div>';
        }).join('');
      } else {
        var out = '';
        for (var i = 1; i <= n; i++) {
          out += i + '\n';
          if (rows) for (var k = 1; k < rows[i - 1]; k++) out += '\n';
        }
        nums.textContent = out;
      }
      count.textContent = String(n) + ' ' + (n === 1 ? (cfg.lineWord || 'line') : (cfg.linesWord || 'lines'));
    }
    ta.addEventListener('input', paint);
    ta.addEventListener('scroll', function () { nums.scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && autoIndent) {
        var a0 = ta.selectionStart;
        var before = ta.value.slice(0, a0);
        var line = before.slice(before.lastIndexOf('\n') + 1);
        var lead = (/^[ ]*/.exec(line) || [''])[0];
        var add = /:\s*$/.test(line) ? lead + '    ' : lead;
        if (add) {
          e.preventDefault();
          ta.value = before + '\n' + add + ta.value.slice(ta.selectionEnd);
          ta.selectionStart = ta.selectionEnd = a0 + 1 + add.length;
          paint();
        }
        return;
      }
      /* Backspace in a line's leading spaces takes away one whole indent (back to the
         last multiple of four), the way Tab and Enter put one in. Before this, one press
         took one space, and a pupil leaving an if block had to press it four times
         (J2 L4 live walk, 26 Nov). */
      if (e.key === 'Backspace' && ta.selectionStart === ta.selectionEnd && ta.selectionStart > 0) {
        var p0 = ta.selectionStart, bf = ta.value.slice(0, p0);
        var ln = bf.slice(bf.lastIndexOf('\n') + 1);
        if (/^ +$/.test(ln)) {
          var cut = ln.length % 4 || 4;
          e.preventDefault();
          ta.value = bf.slice(0, p0 - cut) + ta.value.slice(p0);
          ta.selectionStart = ta.selectionEnd = p0 - cut;
          paint();
          ta.dispatchEvent(new Event('input', { bubbles: true }));
        }
        return;
      }
      if (e.key !== 'Tab') return;
      e.preventDefault();
      var a = ta.selectionStart, b = ta.selectionEnd;
      ta.value = ta.value.slice(0, a) + '    ' + ta.value.slice(b);
      ta.selectionStart = ta.selectionEnd = a + 4;
      paint();
    });
    paint();
    return {
      node: box, area: ta,
      value: function () { return ta.value; },
      set: function (v) { ta.value = String(v == null ? '' : v); paint(); },
      /* insert AT THE CARET, and leave the caret after what landed, so the very
         next thing she types is the word she came to change (K38d's guided
         first insert depends on this) */
      insert: function (text) {
        var t = String(text);
        var a = ta.selectionStart, b = ta.selectionEnd;
        var before = ta.value.slice(0, a);
        var needsNl = before.length > 0 && !/\n$/.test(before);
        var add = (needsNl ? '\n' : '') + t + '\n';
        ta.value = before + add + ta.value.slice(b);
        var pos = before.length + add.length;
        ta.selectionStart = ta.selectionEnd = pos;
        paint();
        ta.focus();
        return pos;
      },
      focus: function () { ta.focus(); },
      lock: function () { ta.readOnly = true; box.classList.add('is-locked'); },
      unlock: function () { ta.readOnly = false; box.classList.remove('is-locked'); }
    };
  };

  /* ================= THE SIDE SHOW (K36, spec §C6) =========================
     HIS REDESIGN, 26 Aug 2026: "I think you should make it comical, to give them
     a giggle while they wait - it doesn't have to be about the lesson content,
     it's just a wee side show thing that appears while they wait and disappears
     when the message comes through and while they are working."
     So this is ENTERTAINMENT, and it is deliberately not teaching. It appears at
     GENUINE waits only — the pairing gate and the turn swap — never at the ~2s
     relays, where a character popping in and out would be noise rather than a
     giggle. It VANISHES the instant the match or the message lands, because the
     flash is the event and a comedian standing in front of it is in the way.
     SCRIPTED, NO AI (his standing ruling). Authored lines, plus the one trick
     that makes a scripted bot feel alive: her own words fed back into comic
     templates, on her own machine. NOTHING IS SAVED, NOTHING IS SENT, no XP —
     and the character says so in voice rather than in a notice, because a notice
     is the lesson talking and this is not the lesson.
     ONE MACHINERY, TWO BITS (K36d). `chat` is Fred: she types, he answers.
     `monologue` is Margo: she says nothing, the critic reviews the silence and
     gets steadily more theatrical. Same appear/vanish rules, same art states,
     same "I forget everything" honesty. */
  var SideShow = global.SideShow = {
    /* host: where it lives. cfg: the lesson's own content. */
    mount: function (host, cfg) {
      if (!host || !cfg) return { stop: function () {}, leave: function () {} };
      cfg = cfg || {};
      var art = cfg.art || {};
      var beat = 0, typing = null, timer = null, gone = false;
      var lines = (cfg.lines || []).slice();
      var box = el('<div class="sideshow" data-side="' + esc(cfg.id || 'side') + '">' +
        '<div class="ss-figure"><span class="ss-stage"><img class="ss-img" alt="' + esc(cfg.alt || '') + '" src="' +
        esc(asset(art.idle || '')) + '"></span><span class="ss-name">' + esc(cfg.name || '') + '</span></div>' +
        '<div class="ss-body"><div class="ss-log" role="log" aria-live="polite"></div>' +
        (cfg.mode === 'chat'
          ? '<div class="ss-ask"><label class="ss-ask-lab" for="ss-say">' + esc(cfg.replyLabel || 'Say something back') +
            '</label><input id="ss-say" class="ss-say" type="text" autocomplete="off" maxlength="40">' +
            '<button class="ghost-btn ss-send" type="button">' + esc(cfg.sendLabel || 'Say it') + '</button></div>'
          : '') +
        '</div></div>');
      host.appendChild(box);
      var log = box.querySelector('.ss-log');
      var img = box.querySelector('.ss-img');
      function face(state) {
        var src = art[state] || art.idle;
        if (src) img.src = asset(src);
        box.setAttribute('data-face', state);
      }
      function say(text, state) {
        if (gone) return;
        face('typing');
        clearTimeout(typing);
        typing = setTimeout(function () {
          if (gone) return;
          log.insertAdjacentHTML('beforeend',
            '<p class="ss-line">' + esc(String(text)) + '</p>');
          log.scrollTop = log.scrollHeight;
          face(state || 'idle');
        }, Number(cfg.typingMs == null ? 700 : cfg.typingMs));
      }
      /* HER OWN WORDS, FED BACK. The only "intelligence" here is a template with
         her sentence dropped into it, chosen in turn — which is exactly what a
         scripted bot is, and exactly what the lesson has just taught her a
         chatbot is. Nothing leaves this machine. */
      var herName = '';
      function fill(t, said) {
        /* a template never survives to the screen: an unfilled {you} or {name}
           is five characters of nonsense in front of a twelve-year-old */
        return String(t || '').replace(/\{you\}/g, said).replace(/\{name\}/g, herName || said);
      }
      function pick(list, at) {
        var a = list || [];
        return a.length ? a[at % a.length] : '';
      }
      say(cfg.open || '', 'idle');
      if (cfg.mode !== 'chat') {
        /* the critic reviews the silence, and gets worse about it */
        var every = Number(cfg.everyMs || 7000);
        timer = setInterval(function () {
          if (gone || beat >= lines.length) { clearInterval(timer); return; }
          /* THROUGH `fill` LIKE EVERY OTHER LINE. The monologue path used to
             say its line raw, so a `{you}` or `{name}` authored into a
             monologue would have rendered as those five or six characters on a
             pupil's screen. Nothing authors one today — Margo's lines are
             plain — and that is exactly the kind of thing that stays true until
             the day somebody adds one. There is no name in a monologue (she is
             never asked for one), so the placeholder resolves to nothing rather
             than to a stray word. */
          say(fill(lines[beat], ''), 'idle');
          beat++;
        }, every);
      } else {
        var inp = box.querySelector('.ss-say');
        var snd = box.querySelector('.ss-send');
        /* ---- V62/B5: THE FIRST REPLY ANSWERS THE QUESTION HE ASKED --------
           The opening line asks her one thing — "What should I call you?" —
           and the shipped rhythm was
             say(beat % 2 === 1 ? echo(v) : (next || echo(v)))
           with `beat` starting at 0. So her FIRST reply, the made-up name he
           has just asked for, took `lines[0]` — a canned sentence about not
           knowing what to do with that — EVERY SINGLE TIME, and the templates
           that actually carry her words fired on the 2nd, 4th and 6th. The one
           answer he asks for was the one answer he never used.
           Two counters rather than one parity test, which also fixes something
           nobody had filed: `lines[beat % lines.length]` on even beats only
           ever reached lines 0, 2 and 4, so half of the authored comedy — three
           of Fred's six lines — could not be reached at all. Each list now
           advances on its own, in the order it was written.
           The name is kept, so `{name}` can be spent once later in the script:
           a bot that asks your name and then never uses it is the fault he
           filed, and using it twice would be creepier than not asking. */
        var said = 0, lineAt = 0, echoAt = 0;
        var send = function () {
          var v = String(inp.value || '').trim();
          if (!v) { inp.classList.add('wants'); inp.focus(); return; }
          inp.value = '';
          log.insertAdjacentHTML('beforeend', '<p class="ss-line is-mine">' + esc(v) + '</p>');
          log.scrollTop = log.scrollHeight;
          var reply;
          if (said === 0) {
            herName = v;
            reply = fill(cfg.nameEcho || pick(cfg.echo, 0) || '{you}', v);
          } else if (said % 2 === 1) {
            reply = fill(pick(lines, lineAt++) || pick(cfg.echo, echoAt++) || '{you}', v);
          } else {
            reply = fill(pick(cfg.echo, echoAt++) || '{you}', v);
          }
          say(reply, 'idle');
          said++; beat = said;
        };
        snd.addEventListener('click', send);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
      }
      return {
        node: box,
        /* the match landed: one last line in character, then he is gone. The
           delay is short on purpose — the flash is the event, and the exit is a
           punchline, not a scene. */
        leave: function (why) {
          if (gone) return;
          gone = true;
          clearInterval(timer); clearTimeout(typing);
          var line = (why === 'matched' ? cfg.exitLine : (cfg.leaveLine || cfg.exitLine)) || '';
          var state = why === 'matched' ? (cfg.exitFace || 'devastated') : 'idle';
          if (line) {
            var src = art[state] || art.idle;
            if (src) img.src = asset(src);
            box.setAttribute('data-face', state);
            log.insertAdjacentHTML('beforeend', '<p class="ss-line is-exit">' + esc(line) + '</p>');
          }
          var ask = box.querySelector('.ss-ask');
          if (ask) ask.remove();
          box.classList.add('is-leaving');
          setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); },
            Number(cfg.exitMs == null ? 1400 : cfg.exitMs));
        },
        stop: function () {
          gone = true;
          clearInterval(timer); clearTimeout(typing);
          if (box.parentNode) box.parentNode.removeChild(box);
        }
      };
    }
  };

  /* ================= briefing (cinematic dossier) ================= */
  Engines.briefing = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      /* V103: a catch-up pupil reads lines written for her (J1 L5 said "Tonight the class plays it") */
      if (ctx && ctx.catchup && cfg && cfg.linesSolo) cfg = Object.assign({}, cfg, { lines: cfg.linesSolo });
      // optional hook-photo strip (real images, credited in assets/img/CREDITS.md)
      var photoStrip = (cfg.images && cfg.images.length)
        ? '<div class="dossier-photos">' + cfg.images.map(function (im) {
            /* DFM 192a: the strip crops every image to a 220x120 thumbnail, which
               reduced the 1947 moth to a sliver ("you can hardly make it out").
               `wide` is opt-in PER IMAGE so L2/L3/L5's hook strips, which are
               genuinely strips, render byte-identically (harness-locked). */
            return '<figure' + (im.wide ? ' class="wide"' : '') + '><img src="' + esc(asset(im.src)) + '" alt="' + esc(im.alt || '') + '" loading="lazy">' +
              (im.caption ? '<figcaption>' + esc(im.caption) + '</figcaption>' : '') + '</figure>';
          }).join('') + '</div>'
        : '';
      /* AN OPTIONAL FILM, ABOVE THE LINES (DFM 253a, 23 Aug 2026). His find on the
         side quest's opening card: it "talks about clouds as if the pupils are
         going to know what the cloud means". The fix he ordered is a concept
         animation ON the card, so the briefing engine gains the film slot its
         `video` field had promised and never had — the field existed in content
         with ZERO readers in this engine, verified before it was wired.
         CONFIG-GATED: a briefing that names no `video` produces exactly the DOM
         it produced before, byte for byte, which is what keeps J1's five
         signed-off lessons and both Year-One Lesson 1s untouched (DFM 176's
         config-gate precedent, asserted by a control).
         The player is the platform's own: controls, preload=metadata, playsinline
         — the same element the video engine and every rung part player use, so a
         pupil meets one film player on this platform and not two. */
      var film = cfg.video
        ? '<div class="dossier-film"><video controls preload="metadata" playsinline src="' +
            esc(asset(cfg.video)) + '"></video></div>'
        : '';
      /* the card widens ONLY when it carries a film, by a class rather than by
         :has(), so nothing depends on a selector a school browser may not have —
         and a briefing with no film keeps the exact 660px card it has always
         had. Rule 127: his own note that the pupil's video window should be
         bigger; a 592px player inside the unwidened card would have been the
         narrowest film on the platform. */
      /* ---- AN OPTIONAL SCRIPTED DEMO (spec §D1: "the DEMO bot's 20-second
         turn on screen"). A briefing that TELLS a pupil what a chatbot is, on
         the screen right before she builds one, is doing half the job: the other
         half is twenty seconds of one actually happening. It is authored, it is
         the same transcript every time, and it types itself out under the lines
         so it reads as a demonstration rather than something she has to answer.
         EVERY QUESTION IT ASKS IS ONE AN ELEVEN-YEAR-OLD CAN ANSWER WITHOUT
         THINKING (K36a, his ruling: "make sure you don't ask questions that
         might confuse them"). CONFIG-GATED: a briefing with no `demo` produces
         exactly the DOM it produced before, byte for byte. */
      var demo = (cfg.demo && cfg.demo.length)
        ? '<div class="dossier-demo"><div class="pyx"><div class="pyx-bar">' +
          '<span class="pyx-dot"></span><span class="pyx-title">' + esc(cfg.demoTitle || '') + '</span></div>' +
          '<div class="pyx-log"></div></div>' +
          (cfg.demoNote ? '<p class="dossier-demo-note">' + esc(cfg.demoNote) + '</p>' : '') + '</div>'
        : '';
      var d = el('<div class="dossier' + (cfg.video ? ' has-film' : '') + '">' +
        '<div class="dossier-top"><span class="dossier-clearance">' + esc(cfg.clearance || '') + '</span></div>' +
        '<h1 class="dossier-headline"></h1>' +
        film +
        '<div class="dossier-lines"></div>' +
        demo +
        photoStrip +
        '<button class="primary-btn dossier-cta" type="button" hidden>' + esc(cfg.cta || 'Continue') + '</button>' +
        '</div>');
      host.appendChild(d);
      var headline = d.querySelector('.dossier-headline');
      var linesBox = d.querySelector('.dossier-lines');
      var cta = d.querySelector('.dossier-cta');
      var timers = [];
      /* DFM 42/143 - A DEAD PLAYER MUST STILL SAY SOMETHING. The video engine
         learned this on j3-02 (19 Aug 2026): a film that is SET and does not
         load gives a broken player and not one word, which on a cover day with
         nobody in the room is a dead screen. This card's own lines tell her to
         watch the film first, so silence here would be worse than most. The
         sentence is content-owned so it goes through the language gate and the
         read-aloud ledger like every other pupil sentence (the DFM 190d/192g
         precedent - a string hardcoded in an engine escapes both). */
      var filmEl = d.querySelector('.dossier-film video');
      if (filmEl) {
        filmEl.addEventListener('error', function () {
          if (d.querySelector('.dossier-film-failed')) return;
          var f = el('<p class="dossier-film-failed" role="status">' +
            esc((cfg.videoFilm && cfg.videoFilm.fallback) ||
              'The film will not play just now. Carry on reading below - everything the film shows is said again on the cards that follow.') +
            '</p>');
          filmEl.insertAdjacentElement('afterend', f);
        });
      }
      /* DFM 104: the button is built hidden and revealed later, so the guard
         window has to start when it APPEARS, not when the card was built. */
      function showCta() {
        if (!cta.hidden) return;
        cta.hidden = false;
        App.armButton(cta, function () { finishChunk(ctx); });
      }
      /* the demo runs on its own clock, under the lines, and the safety net
         reveals it whole if a throttled tab ever stalls the animation */
      var demoLog = d.querySelector('.dossier-demo .pyx-log');
      function demoRow(t) {
        return '<div class="pyx-row is-' + (String(t.who) === 'you' ? 'user' : 'bot') + '">' +
          '<span class="pyx-who">' + esc(t.label || '') + '</span>' +
          '<span class="pyx-text">' + esc(t.text || '') + '</span></div>';
      }
      function demoAll() {
        if (!demoLog) return;
        demoLog.innerHTML = (cfg.demo || []).map(demoRow).join('');
      }
      function playDemo() {
        if (!demoLog) return;
        (cfg.demo || []).forEach(function (t, i) {
          timers.push(setTimeout(function () {
            demoLog.insertAdjacentHTML('beforeend', demoRow(t));
            demoLog.scrollTop = demoLog.scrollHeight;
          }, Number(cfg.demoStepMs || 1600) * i));
        });
      }
      /* ---- THE DEMO SITS UNDER THE SENTENCE THAT POINTS AT IT (F2, DFM 269's
         round; rule 35 on POSITION) ----------------------------------------
         His find, 27 Aug 2026: line 6 of the workshop card reads "Here is a small
         one running. Watch it once before you build your own." — and the demo
         rendered at the BOTTOM of the card, after six more lines. The sentence
         pointed at something that was not there.
         `demoAfterLine` is a 1-based line number; the demo block is MOVED into
         the lines, directly under that line. A briefing that does not name it
         renders byte-identically, which is what keeps every other briefing on
         the platform exactly as it is (the config-gate precedent, asserted by a
         control). */
      var demoNode = d.querySelector('.dossier-demo');
      var afterLine = Number(cfg.demoAfterLine || 0);
      function positionDemo() {
        if (!demoNode || !afterLine) return;
        var ps = linesBox.querySelectorAll('.dossier-line');
        if (!ps.length) return;
        var anchor = ps[Math.min(afterLine, ps.length) - 1];
        if (!anchor) return;
        if (anchor.nextSibling === demoNode) return;
        anchor.parentNode.insertBefore(demoNode, anchor.nextSibling);
      }
      function reveal() {
        timers.forEach(clearTimeout);
        headline.textContent = cfg.headline;
        /* the demo is held OUT of the way while the lines are rebuilt, then put
           back where it belongs — otherwise setting innerHTML would delete it */
        if (demoNode && demoNode.parentNode === linesBox) linesBox.removeChild(demoNode);
        linesBox.innerHTML = (cfg.lines || []).map(function (l) { return '<p class="dossier-line show">' + fmtBold(l) + '</p>'; }).join('');
        positionDemo();
        demoAll();
        showCta();
      }
      /* Safety net: a backgrounded tab throttles timers, so the animation can
         stall and strand a pupil with no way on. Reveal everything regardless
         after the animation's own worst case. */
      timers.push(setTimeout(reveal, 900 * ((cfg.lines || []).length + 1) +
        Number(cfg.demoStepMs || 1600) * (cfg.demo || []).length + 6000));
      // typewriter headline
      var hl = String(cfg.headline || ''), pos = 0;
      (function type() {
        if (pos <= hl.length) {
          headline.textContent = hl.slice(0, pos) + (pos < hl.length ? '▍' : '');
          pos++;
          timers.push(setTimeout(type, 45));
        } else {
          /* ON A CARD WITH A DEMO, THE WAY ON IS THERE FROM THE START. Five
             lines animating in at 900ms each plus the demo behind them put the
             Continue button about six and a half seconds away, which the
             confused-pupil walk reports as a screen with nothing on it -- and
             it is right to: a pupil who has read the card is held on it by an
             animation she did not ask for. The lines still arrive one at a
             time; she is simply never waiting on them (DFM 42/205). Only the
             demo cards are affected, so every briefing already in a pupil's
             hands behaves exactly as it did. */
          /* AND A CAP ON EVERY BRIEFING, not just the demo ones. The lines
             arrive one at a time at 900ms each, and J3 Lesson 3's call room has
             ELEVEN of them — so its Continue button was twelve seconds away,
             which the confused-pupil walk reported as a card with nothing on
             it. It was right to. The lines still arrive at their own pace; the
             way on simply stops being hostage to the last one. Four lines'
             worth is the cap, which is under four seconds on every card in the
             platform and changes nothing about how any of them look. */
          var ctaAt = Math.min((cfg.lines || []).length, 4) * 900 + 700;
          if (demoLog) showCta(); else timers.push(setTimeout(showCta, ctaAt));
          (cfg.lines || []).forEach(function (l, i) {
            timers.push(setTimeout(function () {
              var p = document.createElement('p');
              p.className = 'dossier-line'; p.innerHTML = fmtBold(l);
              linesBox.appendChild(p);
              positionDemo();
              /* capture p, never lastChild — throttled tabs batch rAF callbacks
                 and lastChild would point at the newest line for all of them */
              requestAnimationFrame(function () { p.classList.add('show'); });
              /* THE DEMO STARTS WHEN ITS OWN SENTENCE ARRIVES, not when the card
                 finishes. A pupil who has just read "Here is a small one running"
                 is looking at the demo; holding it back until six more lines have
                 typed themselves out would point her at a still box. */
              if (demoLog && afterLine && i === afterLine - 1) {
                playDemo();
                timers.push(setTimeout(showCta, 700));
              }
              if (i === cfg.lines.length - 1) {
                if (demoLog && !afterLine) {
                  playDemo();
                  /* THE WAY ON ARRIVES WITH THE DEMO, NOT AFTER IT. Holding it
                     back until the last line had played left this card with
                     nothing to press for about eleven seconds -- long enough
                     that the confused-pupil walk gave up on it and called the
                     lesson over, and long enough to strand a pupil who has
                     already read the thing. The transcript keeps playing
                     behind her; she is simply never held on a screen with no
                     way off it (DFM 42/205). */
                  timers.push(setTimeout(showCta, 700));
                }   /* the non-demo CTA is armed above, on a cap */
              }
            }, 900 * i));
          });
        }
      })();
      /* The Skip button is gone (Damien, live test 30 Jul): it only ever
         fast-forwarded the typing, its label promised something else, and he
         does not want pupils skipping the briefing at all. `reveal` still runs
         if the animation is interrupted. */
    }
  };

  /* ================= THE QUESTION EXTRAS ZONE (26 Nov 2026) =================
     His ask, 25 Nov: "plenty of extra tasks for those students who fly through it
     so that everyone can fully utilise the hour". The four first-day lessons (J1
     L1, the Drive side quest, J2 L1, J3 L1) have no code to build, so the pyrun
     extras hub had nothing to offer them and a quick pupil sat with nothing to do.
     This is the SAME zone (DFM 265's shape: it comes after the badge, pays
     nothing, records nothing, and the way out is on every screen she can reach)
     built from short sets of marked questions instead of builds. Each job runs
     through the itemRunner every quiz uses, so each answer is marked on the spot
     with its reason, from the keys fetched when the lesson opened.
     Its markup borrows the pyrun hub's classes, so the list of jobs looks and
     behaves like the one J2 and J3 pupils already know.
     CONFIG-GATED: only an items chunk that declares `extrasMode` gets it, so every
     other items chunk renders exactly as before. */
  function itemsExtras(host, chunk, ctx) {
    var cfg = chunk.config, jobs = cfg.jobs || [], doneJobs = {}, scores = {};
    /* V103 (29 Nov live walk, J1 side quest): inside a job the job line still said "Try an extra job";
       a job that names its own {job, showMe} says it while she is in it, and the list puts the part's back. */
    var saidJob = false;
    function partJob() { if (saidJob) { saidJob = false; sayStage(cfg, !!ctx.catchup); } }
    function finishLabel() { return cfg.finishLabel || ''; }
    function leave() { finishChunk(ctx, (chunk.id || 'extras') + '=extras', 0); }
    function paras(text, cls) {
      return String(text || '').split(/\n\s*\n/).filter(function (p) { return p.trim(); }).map(function (p) {
        return '<p class="' + cls + '">' + fmtBold(p.trim()) + '</p>';
      }).join('');
    }
    function hub() {
      host.innerHTML = '';
      global.scrollTo(0, 0);
      partJob();
      var lead = (ctx.review && cfg.reviewIntro) ? cfg.reviewIntro + '\n\n' + (cfg.intro || '') : (cfg.intro || '');
      var allDone = jobs.length > 0 && jobs.every(function (j) { return doneJobs[j.id]; });
      var promoted = allDone && cfg.allDoneLabel;
      var c = el('<div class="card pyrun-hub xj-hub">' +
        '<span class="intro-kicker">' + esc(cfg.kicker || '') + '</span>' +
        '<h2>' + esc(cfg.title || '') + '</h2>' + paras(lead, 'intro-lead') +
        '<div class="pyrun-jobs">' + jobs.map(function (j) {
          return '<button class="pyrun-job xj-job' + (doneJobs[j.id] ? ' done' : '') + '" type="button" data-job="' + esc(j.id || '') + '">' +
            '<b class="pyrun-job-title">' + esc(j.title || '') + '</b>' +
            '<span class="pyrun-job-whiff">' + esc(j.whiff || '') + '</span>' +
            (doneJobs[j.id] ? '<span class="pyrun-job-tick">' + esc(scores[j.id]) + '</span>' : '') +
            '</button>';
        }).join('') + '</div>' +
        (promoted && cfg.allDoneSay ? '<p class="pyrun-alldone-say">' + fmtBold(cfg.allDoneSay) + '</p>' : '') +
        '<div class="rung-actions pyrun-exit-row' + (promoted ? ' is-alldone' : '') + '">' +
        '<button class="' + (promoted ? 'primary-btn' : 'ghost-btn') + ' pyrun-finish xj-finish" type="button">' +
        esc(promoted ? cfg.allDoneLabel : finishLabel()) + '</button></div></div>');
      host.appendChild(c);
      c.querySelectorAll('.xj-job').forEach(function (btn) {
        App.armButton(btn, function () {
          var j = jobs.filter(function (x) { return String(x.id) === btn.getAttribute('data-job'); })[0];
          if (j) runJob(j);
        });
      });
      App.armButton(c.querySelector('.xj-finish'), leave);
    }
    /* A JOB: its questions, with both ways out under them on every question —
       back to the list, or on to the rest of the lesson — so "time up" half way
       through a job is still one click. */
    function exitRow(primaryBack) {
      return '<div class="rung-actions pyrun-exit-row xj-row">' +
        '<button class="' + (primaryBack ? 'primary-btn' : 'ghost-btn') + ' xj-back" type="button">' + esc(cfg.backLabel || '') + '</button>' +
        '<button class="ghost-btn pyrun-finish xj-finish" type="button">' + esc(finishLabel()) + '</button></div>';
    }
    function wireRow(root) {
      App.armButton(root.querySelector('.xj-back'), hub);
      App.armButton(root.querySelector('.xj-finish'), leave);
    }
    function runJob(j) {
      host.innerHTML = '';
      global.scrollTo(0, 0);
      var box = el('<div class="xj-run"></div>');
      var row = el('<div class="card xj-rowcard">' + exitRow(false) + '</div>');
      host.appendChild(box);
      host.appendChild(row);
      wireRow(row);
      itemRunner(box, {
        items: j.items || [], mode: 'feedback',
        markFn: function (it, i) { return ctx.markItem(it.id, i); },
        onDone: function (r) {
          doneJobs[j.id] = 1;
          scores[j.id] = String(cfg.scoreTick || '').replace('{right}', r.right).replace('{total}', r.total);
          jobDone(j, r);
        }
      });
      /* the job's own name sits on its first card, where she reads first */
      var first = box.querySelector('.q-card');
      if (first && j.title) first.insertAdjacentHTML('afterbegin', '<span class="intro-kicker xj-kicker">' + esc(j.title) + '</span>');
      if (j.job) { saidJob = true; sayStage(j, !!ctx.catchup); }
    }
    function jobDone(j, r) {
      host.innerHTML = '';
      global.scrollTo(0, 0);
      partJob();
      var c = el('<div class="card intro-card xj-done">' +
        '<span class="intro-kicker">' + esc(j.title || '') + '</span>' +
        '<h2>' + esc(String(cfg.scoreLine || '').replace('{right}', r.right).replace('{total}', r.total)) + '</h2>' +
        paras(cfg.doneSay, 'intro-lead') + exitRow(true) + '</div>');
      host.appendChild(c);
      wireRow(c);
    }
    hub();
  }

  /* ================= items (calibration / rules checks) ================= */
  Engines.items = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      if (cfg.extrasMode) { itemsExtras(host, chunk, ctx); return; }
      introCard(host, {
        /* The calibration card is named by the chunk itself ("Warm-up") - the old
           hardcoded "Console calibration" reintroduced the console vocabulary the
           Lesson 1 re-author removed (Damien, rule 25). */
        kicker: cfg.variant === 'calibration' ? '' : chunk.title,
        title: cfg.variant === 'calibration' ? chunk.title : 'Quick check',
        text: cfg.intro || ''
      }, cfg.startLabel || 'Start', function () { runFrom(0); });

      /* AN OPTIONAL TAIL (16 Aug 2026, for J3 Lesson 1's two Hard Cases).
         `stretchFrom` splits the item list: everything before it is the lesson,
         everything from it on is the extra challenge — offered on its own card,
         with a real way to decline, because "optional" with no button behind it
         is a promise the screen does not keep (the same fault the J2 inspection
         had). CONFIG-GATED: no existing chunk declares `stretchFrom`, so every
         J1 items chunk runs exactly as it always has (asserted). */
      function runFrom(start) {
        var split = Number(cfg.stretchFrom);
        var isStretch = start > 0;
        var end = (!isStretch && split > 0 && split < cfg.items.length) ? split : cfg.items.length;
        itemRunner(host, {
          items: cfg.items.slice(start, end), mode: 'feedback',
          markFn: function (it, i) { return ctx.markItem(it.id, i); },
          onDone: function () {
            if (!isStretch && end < cfg.items.length) { offerStretch(end); return; }
            finishChunk(ctx, isStretch ? 'stretch=1' : undefined,
              isStretch ? Number(cfg.stretchXp || 0) : 0);
          }
        });
      }

      function offerStretch(at) {
        host.innerHTML = '';
        var s = cfg.stretch || {};
        var c = el('<div class="card intro-card">' +
          '<span class="intro-kicker">' + esc(s.kicker || 'EXTRA CHALLENGE') + '</span>' +
          '<h2>' + esc(s.title || 'The hard ones') + '</h2>' +
          String(s.text || '').split(/\n\s*\n/).map(function (p) {
            return '<p class="intro-lead">' + esc(p.trim()) + '</p>';
          }).join('') +
          '<div class="confirm-actions">' +
          '<button class="primary-btn stretch-go" type="button">' + esc(s.goLabel || 'Give them a go') + '</button>' +
          '<button class="ghost-btn stretch-skip" type="button">' + esc(s.skipLabel || 'Stop here instead') + '</button>' +
          '</div></div>');
        host.appendChild(c);
        sayStage(s);  /* 1 Jan: the card and its harder cases each have a job line of their own (content-gated) */
        App.armButton(c.querySelector('.stretch-go'), function () { host.innerHTML = ''; if (s.goJob) sayJob(s.goJob, s.goShowMe || null); runFrom(at); });
        App.armButton(c.querySelector('.stretch-skip'), function () { finishChunk(ctx); });
      }
    }
  };

  /* ================= THE FILM OVERLAY — ONE HOME (DFM 144) ==================
     DAMIEN, 3 Aug 2026 (rule 138.2): a step must never assume a digital skill a
     pupil may simply not have. Where a step needs one — opening a browser tab —
     the card carries a short clip that SHOWS it, and his follow-up note appears
     once the clip has played.

     HOISTED OUT OF `Engines.steps` ON 26 AUG 2026 (DFM 262). It was a closure
     inside that engine's mount, which meant no other engine could offer a film
     however badly a pupil needed one — and the Inspection is exactly that case:
     it blocks correctly until the folders are really there, and a pupil who has
     forgotten HOW cannot reach the build card's film again, because a live run
     has no back-navigation by design (DFM 142b). His words: "we should allow the
     pupil to rewatch the video on that card incase they've forgotten how to do
     it, because they can't go back to the previous step".
     NOTHING ABOUT ITS BEHAVIOUR CHANGES in the move — markup, the timing
     backstop, the note reveal and the DFM 104 arming are byte-for-byte what they
     were, and qa-clip-overlay proves the steps engine's cards identical against
     the pre-change engine pulled out of git. */
  function openClip(clip) {
    var ov = el('<div class="ols-modal film-modal">' +
      '<div class="ols-modal-card ols-modal-film">' +
      '<h2>&#127909; ' + esc(clip.title || clip.label || 'Show me how') + '</h2>' +
      '<video controls autoplay muted playsinline src="' + esc(asset(clip.src)) + '"></video>' +
      (clip.note ? '<p class="clip-note" hidden>' + esc(clip.note) + '</p>' : '') +
      '<div class="confirm-actions"><button class="primary-btn clip-close" type="button">' + esc(clip.close || 'Back to the step') + '</button></div>' +
      '</div></div>');
    document.body.appendChild(ov);
    var vid = ov.querySelector('video');
    var note = ov.querySelector('.clip-note');
    if (note) {
      /* his note goes on screen "after it plays" - but it must not depend on
         a clean `ended`. A pupil can pause, and a browser can refuse to play
         at all (autoplay/power policies). So: on ended, on error, and as a
         backstop once the clip's own running time has passed. Never before -
         that would give the tip away ahead of the demonstration. */
      var showNote = function () { note.hidden = false; };
      /* THE BACKSTOP IS FOR "METADATA NEVER ARRIVES", AND ONLY THAT (fixed
         23 Aug 2026). It used to be a flat 30-second timer that ran whether
         metadata arrived or not - fine while the only clip was 13 seconds
         long, and wrong the moment the side quest's 1:53 and 2:27 films
         landed, because it popped the note halfway through the film and
         broke the rule stated directly above it. The moment the real length
         is known the guess is CANCELLED and replaced by it. A first attempt
         at this fix read vid.duration at mount, where it is NaN, and so
         changed nothing at all - caught before it shipped. */
      var backstop = setTimeout(showNote, 30000);
      vid.addEventListener('ended', showNote);
      vid.addEventListener('error', showNote);
      vid.addEventListener('loadedmetadata', function () {
        clearTimeout(backstop);
        var ms = ((vid.duration && isFinite(vid.duration)) ? vid.duration : 15) * 1000 + 1200;
        setTimeout(showNote, ms);
      });
    }
    /* V103 (29 Nov live walk of the side quest): ONE PART OF A FILM. A step
       can name clip.start / clip.end (seconds) to play only the part of the
       long film that shows that step - the walk found Drive steps 2-5 and
       OneDrive steps 2-4 with no film at all, and the only film ran 1:53 from
       the very start. It opens at start, stops at end, and a second press of
       play goes back to start. The note (if any) shows when the part ends. */
    var segA = Math.max(0, Number(clip.start) || 0), segB = Number(clip.end) || 0;
    if (segA || segB) {
      var toStart = function () { try { vid.currentTime = segA; } catch (e) {} };
      vid.addEventListener('loadedmetadata', toStart);
      if (segB > segA) {
        vid.addEventListener('timeupdate', function () {
          if (vid.currentTime >= segB && !vid.paused) {
            vid.pause();
            if (note) note.hidden = false;
          }
        });
        vid.addEventListener('play', function () {
          if (vid.currentTime >= segB - 0.25 || vid.currentTime < segA - 0.5) toStart();
        });
      }
    }
    /* V103: Escape closes the film, as Back does. The walk pressed Escape at
       1366x681 and nothing happened; Back sat below the fold (style.css now
       caps the film's height so Back stays on screen). */
    var onKey;
    var closeFilm = function () {
      try { vid.pause(); } catch (e) {}
      document.removeEventListener('keydown', onKey);
      ov.remove();
    };
    onKey = function (e) { if (e.key === 'Escape' || e.key === 'Esc') closeFilm(); };
    document.addEventListener('keydown', onKey);
    App.armButton(ov.querySelector('.clip-close'), closeFilm);   // DFM 104
  }

  /* THE GHOST CLIPROW, in one home too. The steps card has rendered this exact
     markup since 3 Aug; the Inspection now renders the SAME markup so a pupil
     meets a control she already recognises rather than a new one (138.1.3's
     spirit — a thing she has met is not a thing she has to decode). */
  function clipRowHtml(clip) {
    if (!clip || !clip.src) return '';
    return '<p class="step-cliprow"><button class="ghost-btn step-clip-btn" type="button">&#127909; ' +
      esc(clip.label || 'Show me how') + '</button></p>';
  }
  function wireClipRow(root, clip) {
    if (!root || !clip || !clip.src) return;
    var b = root.querySelector('.step-clip-btn');
    if (b) b.onclick = function () { openClip(clip); };
  }

  /* ================= steps (guided ladder, with practice sims) ============ */
  Engines.steps = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var i = 0;
      introCard(host, { kicker: chunk.title, title: chunk.badge ? chunk.badge.name : chunk.title, text: cfg.intro || '' }, 'Start', showStep);

      /* one home for the wiring too — this used to be the steps engine's own
         four lines, and two copies of a handler drift the first time one of them
         learns something (DFM 144) */
      function wireClip(card, st) { wireClipRow(card, st.clip); }

      function showStep() {
        if (i >= cfg.steps.length) { rulesCheck(); return; }
        var st = cfg.steps[i];
        var c = el('<div class="card step-card">' +
          '<span class="runner-progress">Step ' + (i + 1) + ' of ' + cfg.steps.length + '</span>' +
          '<div class="step-head"><span class="step-icon">' + esc(st.icon || '') + '</span><h2>' + esc(st.title) + '</h2></div>' +
          '<p class="step-text">' + esc(st.text) + '</p>' +
          /* A step can now carry a NUMBERED list and a PICTURE. Added 8 Aug 2026
             for the end-of-lesson "switch your micro:bit off" card: the actions
             are a sequence, and rule 135 says a sequence is a numbered list, not
             prose; and she cannot be expected to find a small black button on the
             back of a board she has only ever seen from the front, so the card
             shows her exactly where it is (rule 138.2 - shown, not just named).
             Both are optional, so every existing step is unchanged. */
          (st.lines && st.lines.length
            ? '<ol class="step-lines">' + st.lines.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>'
            : '') +
          (st.img
            ? '<figure class="step-fig"><img class="step-img" src="' + esc(asset(st.img)) + '" alt="' + esc(st.imgAlt || '') + '">' +
              (st.imgCap ? '<figcaption>' + esc(st.imgCap) + '</figcaption>' : '') + '</figure>'
            : '') +
          /* a downloadable file the step needs her to fetch (the blank program
             that clears her micro:bit for the next class, 8 Aug 2026) */
          (st.link && st.link.href
            ? '<p class="step-linkrow"><a class="ghost-btn step-link" href="' + esc(asset(st.link.href)) +
              '" target="_blank" rel="noopener" download>' + esc(st.link.label || 'Download') + ' &#8595;</a></p>'
            : '') +
          (st.note ? '<p class="step-note">' + esc(st.note) + '</p>' : '') +
          clipRowHtml(st.clip) +
          '<div class="step-action"></div></div>');
        host.innerHTML = '';
        host.appendChild(c);
        wireClip(c, st);
        sayStage(st, !!ctx.catchup);
        clearTop(c);
        /* V102: Stuck? Show me rings the file to fetch first, then the tick box */
        var lk = c.querySelector('.step-link');
        if (lk) lk.addEventListener('click', function () { lk.classList.add('got'); });
        var action = c.querySelector('.step-action');
        if (st.sim === 'username') {
          action.innerHTML = '<div class="sim-login"><label>Practice console</label>' +
            '<input class="text-input sim-user" maxlength="40" autocomplete="off" spellcheck="false" placeholder="type your username here">' +
            '<p class="sim-msg"></p><button class="primary-btn" type="button">Check it</button></div>';
          var input = action.querySelector('input'), msg = action.querySelector('.sim-msg');
          App.armButton(action.querySelector('button'), function () {   // DFM 104
            var v = input.value;
            if (!v.trim()) { msg.textContent = 'Nothing typed yet — give it a go.'; return; }
            if (/\s/.test(v.trim())) { msg.textContent = 'There is a space in it. Usernames never have spaces. Try again.'; return; }
            if (v === v.toUpperCase() && /[A-Z]/.test(v)) { msg.textContent = 'That is all in capitals. Usernames are in small letters. Turn Caps Lock off and try again.'; return; }
            msg.textContent = '';
            input.disabled = true;
            action.querySelector('button').disabled = true;
            c.insertAdjacentHTML('beforeend', '<p class="step-done">&#10003; Smooth typing, Agent.</p>');
            setTimeout(function () { i++; showStep(); }, 900);
          }, { repeat: true });   // a failed check must allow another go
          input.value = '';
        } else {
          action.innerHTML = '<button class="confirm-step" type="button"><span class="confirm-box"></span>' + esc(st.confirm || 'Done') + '</button>';
          /* DFM 104: this is the confirm Damien watched fire the NEXT card's
             button as well - the two sit at the same place on screen. */
          App.armButton(action.querySelector('button'), function () {
            action.querySelector('button').classList.add('ticked');
            setTimeout(function () { i++; showStep(); }, 550);
          });
        }
        /* V104 (W-SQ-1, live 29 Nov at 1366x737): step 1 opened at the top of the page with its tick box
           cut off at the foot. Bring the tick box into view, never pushing the card's title under the job line;
           again when the step's picture has loaded, since the picture pushes the box down */
        var tickBtn = action.querySelector('button');
        var tickInView = function () {
          try {
            var r = tickBtn.getBoundingClientRect(), over = r.bottom + 16 - global.innerHeight;
            if (over <= 0) return;
            var jw = document.getElementById('job-wrap'), jr = (jw && !jw.hidden) ? jw.getBoundingClientRect() : null;
            var room = c.getBoundingClientRect().top - ((jr && jr.top < global.innerHeight / 2) ? jr.bottom : 0) - 8;
            if (room > 0) global.scrollBy(0, Math.round(Math.min(over, room)));
          } catch (e) { /* the page simply stays put */ }
        };
        tickInView();
        var stImg = c.querySelector('.step-img');
        if (stImg && !stImg.complete) stImg.addEventListener('load', tickInView);
      }

      function rulesCheck() {
        host.innerHTML = '';
        if (!cfg.items || !cfg.items.length) { finishChunk(ctx); return; }
        introCard(host, { kicker: 'Nearly there', title: 'Check you have it', text: cfg.itemsIntro || '' }, 'Go', function () {
          itemRunner(host, {
            items: cfg.items, mode: 'feedback',
            markFn: function (it, ii) { return ctx.markItem(it.id, ii); },
            onDone: function (res) { finishChunk(ctx, 'rules=' + res.right + '/' + res.total); }
          });
        });
      }
    }
  };

  /* ================= tour (mini mission board + spotlight) ================= */
  Engines.tour = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      introCard(host, { kicker: chunk.title, title: 'Learn your way around', text: cfg.intro || '' }, 'Follow the light', startTour);

      function startTour() {
        var stage = el('<div class="tour-stage">' +
          '<div class="tour-board">' +
          '  <div class="tour-chip" data-t="progress"><span>Agent You</span><span class="tour-xp">45 XP</span></div>' +
          '  <div class="tour-tiles" data-t="grid">' +
          '    <div class="tile mini is-done"><span class="tile-icon">🛰️</span><span class="tile-title">Mission Control</span><span class="tile-state done">&#10003;</span></div>' +
          '    <div class="tile mini is-open"><span class="tile-icon">⚡</span><span class="tile-title">Make It Move</span><span class="tile-state open">Ready</span></div>' +
          '    <div class="tile mini is-locked" data-t="locks"><span class="tile-icon">🎯</span><span class="tile-title">Scoreboard Engineer</span><span class="tile-state lock">&#128274;</span></div>' +
          '  </div>' +
          '  <div class="tour-beacon" data-t="help">Stuck? Show me</div>' +
          '</div>' +
          '<div class="tour-callout"><h3></h3><p></p><button class="primary-btn" type="button">Next</button></div>' +
          '</div>');
        host.appendChild(stage);
        var si = 0;
        var callout = stage.querySelector('.tour-callout');
        function showStop() {
          stage.querySelectorAll('.tour-spot').forEach(function (n) { n.classList.remove('tour-spot'); });
          if (si >= cfg.stops.length) { stage.remove(); rulesCheck(); return; }
          var stop = cfg.stops[si];
          var target = stage.querySelector('[data-t="' + stop.target + '"]') || stage.querySelector('.tour-tiles');
          target.classList.add('tour-spot');
          callout.querySelector('h3').textContent = stop.title;
          callout.querySelector('p').textContent = stop.text;
          callout.querySelector('button').textContent = si === cfg.stops.length - 1 ? 'Got it' : 'Next';
          /* DFM 104: the button stays put while the words under it change, so
             re-arm on every stop - a fresh guard window per stop is the point. */
          App.armButton(callout.querySelector('button'), function () { si++; showStop(); });
        }
        showStop();
      }

      function rulesCheck() {
        introCard(host, { kicker: 'Nearly there', title: 'Quick check', text: cfg.itemsIntro || '' }, 'Go', function () {
          itemRunner(host, {
            items: cfg.items, mode: 'feedback',
            markFn: function (it, i) { return ctx.markItem(it.id, i); },
            onDone: function (res) { finishChunk(ctx, 'nav=' + res.right + '/' + res.total); }
          });
        });
      }
    }
  };

  /* ================= vault (drag-drop filing, genuine fail state) ========== */
  Engines.vault = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var keyId = (cfg && cfg.keyId) || 'vault';
      var salt = null, check = null;
      // Fetch the SALTED placement hashes once at mount (never the plaintext map).
      ctx.call('vaultInfo', { lessonId: ctx.lesson.id, keyId: keyId }).then(function (r) {
        if (r && r.ok) { salt = r.salt; check = r.check; }
      });
      // Crew resolution (section 12): 'social' = auto-pairing off (one machine,
      // original prompts), 'solo' = catch-up/review/teacher release/last agent,
      // 'paired' = live pair or trio over the Comms Channel.
      var autoPair = !!(cfg.paired) && !ctx.catchup && !ctx.review && Number(App.state.pairing) !== 0;
      var mode = 'social';
      // Catch-up runs are SOLO by definition — swap the pair prompts out so an
      // absent pupil is never told to confer with a partner who isn't there.
      var pairBanner = ctx.catchup
        ? '<div class="pair-banner">&#127919; Catch-up solo mission: no partner needed. Before each drop, say your reason in your head — "it goes there because&hellip;"</div>'
        : autoPair
          ? '<div class="pair-banner">&#128225; ' + esc(cfg.channelPrompt || cfg.pairPrompt || '') + '</div>'
          : '<div class="pair-banner">&#129309; ' + esc(cfg.pairPrompt || '') + '</div>';
      introCard(host, {
        kicker: chunk.title, title: 'The Vault',
        text: cfg.intro || '',
        extra: pairBanner
      }, 'Open the Vault', gate);

      function gate() {
        if (!autoPair) { mode = (ctx.catchup || ctx.review) ? 'solo' : 'social'; begin(); return; }
        PairKit.ensure(ctx, host, function (m) { mode = m; begin(); }, cfg.words || null);
      }

      function begin() {
        if (!check) { // hashes still loading: brief gold pulse, then retry
          host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>Opening the Vault&hellip; this can take a moment</span></div>';
          var tries = 0;
          var t = setInterval(function () {
            tries++;
            if (check) { clearInterval(t); host.innerHTML = ''; begin(); }
            else if (tries > 40) {
              clearInterval(t);
              ctx.call('vaultInfo', { lessonId: ctx.lesson.id, keyId: keyId }).then(function (r) {
                if (r && r.ok) { salt = r.salt; check = r.check; host.innerHTML = ''; begin(); }
                else host.innerHTML = '<div class="card"><p>The Vault door is stuck. Ask your teacher, then try again.</p></div>';
              });
            }
          }, 250);
          return;
        }
        var placed = {}, firstTryRight = 0, attempts = {};
        var seenDrop = {};   // "fileId|attempt" - applies each shared drop exactly once
        var dropCount = 0;   // shared attempt counter - drives the turn rotation
        var finished = false;
        var dock = null;
        var pst = PairKit.st;
        var slimBanner =
          ctx.catchup ? '&#127919; Solo run &mdash; reason each drop out in your head first.' :
          mode === 'solo' ? '&#127919; Solo run cleared by HQ &mdash; reason each drop out in your head first.' :
          mode === 'paired' ? '&#128225; Agree in the channel first &mdash; then whoever is at the controls releases the file.' :
          '&#129309; Agree together before you release each file.';
        /* DFM 103 (1 Aug 2026). Everything on this screen named the PARTNER -
           the turn banner, the toast, the channel bubbles - and nothing ever
           told a pupil her OWN call sign, so "Agent Copper Heron is at the
           controls" was half a sentence and the reveal at the end landed
           sideways. His wording direction, verbatim. Shown whenever she has a
           call sign at all: pair, trio, and the released-solo run that keeps
           one. */
        var myCn = (pst && pst.members && pst.members[Number(pst.mi)]) ? String(pst.members[Number(pst.mi)]) : '';
        var meLine = myCn
          ? '<div class="vault-me">In this activity, your secret identity codename is ' +
            '<b>Agent ' + esc(myCn) + '</b></div>'
          : '';
        var stage = el('<div class="vault-stage">' +
          meLine +
          '<div class="pair-banner slim">' + slimBanner + '</div>' +
          '<div class="vault-score">' + esc(cfg.scoreLabel || 'Vault Integrity') + ': <b id="vault-score">&mdash;</b></div>' +
          '<div class="vault-inbox"><h3>Inbox</h3><div class="vault-tray"></div></div>' +
          '<div class="vault-folders"></div>' +
          '</div>');
        if (mode === 'paired') {
          var wrap = el('<div class="vault-wrap paired"><div class="vault-side"></div></div>');
          wrap.insertBefore(stage, wrap.firstChild);
          host.appendChild(wrap);
          dock = PairKit.dock(wrap.querySelector('.vault-side'), ctx);
        } else host.appendChild(stage);
        var tray = stage.querySelector('.vault-tray');
        var foldersBox = stage.querySelector('.vault-folders');
        cfg.folders.forEach(function (f) {
          foldersBox.insertAdjacentHTML('beforeend',
            '<div class="vault-folder" data-id="' + esc(f.id) + '" style="--fc:' + esc(f.color) + '">' +
            '<div class="folder-tab"></div><div class="folder-label">' + esc(f.label) + '</div><div class="folder-files"></div></div>');
        });
        cfg.files.forEach(function (f) { tray.appendChild(fileCard(f)); });

        function fileCard(f) {
          var c = el('<div class="vault-file" data-id="' + esc(f.id) + '">' +
            '<span class="vf-icon">' + esc(f.icon) + '</span><span class="vf-label">' + esc(f.label) + '</span></div>');
          makeDraggable(c, f);
          return c;
        }

        /* Lag-free pointer drag: transform only, no transition while dragging,
           one write per frame. THE GESTURE IS DragKit's (Orla's photo, 7 Oct
           2026): a drag whose release the page never heard used to leave the
           file lifted, half-moved and still listening — it now goes home. */
        function makeDraggable(node, f) {
          node.addEventListener('pointerdown', function (e) {
            if (placed[f.id]) return;
            if (e.button != null && e.button !== 0) return;
            if (mode === 'paired' && !myTurn()) {
              App.toast('Not your drop — Agent ' + driverCn() + ' is at the controls.');
              return;
            }
            var startX = e.clientX, startY = e.clientY, px = startX, py = startY, raf = 0;
            /* the file moves WITH the page when it scrolls, so the scroll is
               added back or it slides out from under the pointer */
            var sx0 = window.pageXOffset, sy0 = window.pageYOffset;
            function paint() {
              raf = 0;
              var dx = px - startX + (window.pageXOffset - sx0), dy = py - startY + (window.pageYOffset - sy0);
              node.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(1.06)';
              hoverFolder(px, py);
            }
            var gest = DragKit.start(node, e, {
              move: function (ev) {
                px = ev.clientX; py = ev.clientY;
                if (!raf) raf = requestAnimationFrame(paint);
                return true;
              },
              scroll: function () { if (!raf) raf = requestAnimationFrame(paint); },
              end: function (released, x, y) {
                if (raf) { cancelAnimationFrame(raf); raf = 0; }
                node.classList.remove('dragging');
                var folder = released ? folderAt(x, y) : null;
                clearHover();
                if (folder) drop(node, f, folder);
                else snapBack(node);
              }
            });
            if (!gest) return;
            node.classList.remove('snapback');
            node.classList.add('dragging');
          });
        }
        function folderAt(x, y) {
          var els = document.elementsFromPoint(x, y);
          for (var i = 0; i < els.length; i++) {
            var fo = els[i].closest && els[i].closest('.vault-folder');
            if (fo) return fo;
          }
          return null;
        }
        function hoverFolder(x, y) {
          clearHover();
          var fo = folderAt(x, y);
          if (fo) fo.classList.add('hover');
        }
        function clearHover() {
          stage.querySelectorAll('.vault-folder.hover').forEach(function (n) { n.classList.remove('hover'); });
        }
        function snapBack(node) {
          node.classList.add('snapback');
          node.style.transform = '';
          setTimeout(function () { node.classList.remove('snapback'); }, 300);
        }
        /* ---- turn rotation (paired): the controls change hands every ATTEMPT,
           round-robin among members whose channel signal is live, so both (or
           all three) hands touch the mouse and a wrong drop forces a handover
           and a real conversation. All clients derive the same driver from the
           shared drop count. ---- */
        function activeIdxs() {
          var act = [];
          for (var i = 0; i < pst.members.length; i++) {
            if (i === pst.mi || Number((pst.live || [])[i])) act.push(i);
          }
          return act.length ? act : [pst.mi];
        }
        function driverIdx() { var act = activeIdxs(); return act[dropCount % act.length]; }
        function myTurn() { return mode !== 'paired' || driverIdx() === pst.mi; }
        function driverCn() { return String(pst.members[driverIdx()] || '?'); }
        var lastLiveKey = '';
        function refreshTurn() {
          if (mode !== 'paired' || !dock || finished) return;
          stage.classList.toggle('not-my-turn', !myTurn());
          if (myTurn()) dock.setTurn('&#127918; You are at the controls. Agree in the channel, then drag.', true);
          else dock.setTurn('&#128360; Agent ' + esc(driverCn()) + ' is at the controls &mdash; advise in the channel.', false);
          var key = (pst.live || []).join('');
          if (lastLiveKey && key !== lastLiveKey) {
            for (var i = 0; i < pst.members.length; i++) {
              if (i === pst.mi) continue;
              var was = lastLiveKey.charAt(i) === '1', is = key.charAt(i) === '1';
              if (was && !is) dock.sys('&#128246; Agent ' + esc(pst.members[i]) + '’s signal is weak &mdash; the controls pass on.');
              if (!was && is) dock.sys('Agent ' + esc(pst.members[i]) + ' is back on the channel.');
            }
          }
          lastLiveKey = key;
        }

        /* Apply one shared drop exactly once - locally-made or replayed from the
           channel. Score, rotation and completion all derive from this stream,
           so every member's screen and XP arithmetic agree.
           byMi = member index of the dropper, or null for a local drop. */
        function applyShared(fileId, folderId, ok, att, byMi) {
          var dk = fileId + '|' + att;
          if (seenDrop[dk]) return;
          seenDrop[dk] = 1;
          dropCount++;
          attempts[fileId] = Math.max(num(attempts[fileId]), att);
          var node = stage.querySelector('.vault-file[data-id="' + fileId + '"]');
          var folderEl = stage.querySelector('.vault-folder[data-id="' + folderId + '"]');
          var f = null;
          for (var i = 0; i < cfg.files.length; i++) if (String(cfg.files[i].id) === fileId) f = cfg.files[i];
          var who = byMi == null ? 'You' : 'Agent ' + String(pst.members[byMi] || '?');
          if (ok) {
            if (!placed[fileId]) {
              placed[fileId] = true;
              if (att === 1) firstTryRight++;
              if (node && folderEl) {
                node.style.transform = '';
                node.classList.add('filed');
                folderEl.querySelector('.folder-files').appendChild(node);
                folderEl.classList.add('accept');
                setTimeout(function () { folderEl.classList.remove('accept'); }, 500);
              }
            }
            updateScore();
            if (dock && f) dock.sys('&#128193; ' + esc(who) + ' filed “' + esc(f.label) + '”' + (att > 1 ? ' (attempt ' + att + ')' : '') + '.');
            if (Object.keys(placed).length === cfg.files.length) finishStage();
          } else {
            if (folderEl) {
              folderEl.classList.add('reject');
              setTimeout(function () { folderEl.classList.remove('reject'); }, 450);
            }
            if (node) {
              node.style.transform = '';
              node.classList.add('returned');
              setTimeout(function () { node.classList.remove('returned'); }, 700);
            }
            if (byMi == null) App.toast('Returned — the Vault disagrees. Talk it through and try again.');
            if (dock && f) dock.sys('&#8617;&#65039; The Vault returned “' + esc(f.label) + '” &mdash; talk it through, the controls change hands.');
          }
          refreshTurn();
        }
        function num(v) { var n = Number(v); return isNaN(n) ? 0 : n; }

        function drop(node, f, folderEl) {
          var fid = folderEl.getAttribute('data-id');
          var att = num(attempts[f.id]) + 1;
          var ok = vhash(salt + '|' + f.id + '|' + fid) === check[f.id];
          if (mode === 'paired') PairKit.send(ctx, 'drop', f.id + '|' + fid + '|' + (ok ? 1 : 0) + '|' + att);
          applyShared(String(f.id), fid, ok, att, null);
        }

        function finishStage() {
          if (finished) return;
          finished = true;
          if (mode === 'paired') {
            stage.classList.remove('not-my-turn');
            if (dock) dock.setTurn('&#128274; Vault sealed &mdash; stand by for the debrief.', true);
            PairKit.send(ctx, 'done', '');
            setTimeout(function () {
              PairKit.complete(ctx).then(function () {
                // C-11: if the channel was dissolved in this exact window there
                // is nobody left to declassify - never show an empty reveal
                if (PairKit.st) PairKit.revealCard(function () { PairKit.stop(); debrief(); });
                else { PairKit.stop(); debrief(); }
              });
            }, 700);
          } else setTimeout(debrief, 700);
        }

        function updateScore() {
          stage.querySelector('#vault-score').textContent = firstTryRight + '/' + cfg.files.length + ' first try';
        }

        function debrief() {
          var xp = 12 + firstTryRight * 3;
          // Record the placement result FIRST ('vp' key, no XP), which unlocks
          // the explanations server-side; explains are never sent pre-attempt.
          host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>Sealing the Vault&hellip;</span></div>';
          var pre = ctx.review ? Promise.resolve({ ok: true })
            : ctx.saveEvent({ detail: 'vp=' + firstTryRight + '/' + cfg.files.length });
          pre.then(function () {
            return ctx.call('vaultInfo', { lessonId: ctx.lesson.id, keyId: keyId, mode: 'explain' });
          }).then(function (er) {
            var explains = (er && er.ok && er.explain) || {};
            renderDebrief(explains, xp);
          });
        }

        function renderDebrief(explains, xp) {
          var why = cfg.files.map(function (f) {
            return '<li><span class="vf-icon">' + esc(f.icon) + '</span> ' + esc(explains[f.id] || '') + '</li>';
          }).join('');
          host.innerHTML = '';
          var d = el('<div class="card debrief-card">' +
            '<h2>Vault secured &middot; ' + esc(cfg.scoreLabel || 'Vault Integrity') + ': ' + firstTryRight + '/' + cfg.files.length + '</h2>' +
            '<ul class="vault-why">' + why + '</ul>' +
            '<button class="primary-btn" type="button">One more thing&hellip;</button></div>');
          host.appendChild(d);
          var dj = cfg.debriefJobs || {};
          var dsw = dj.whySteps || [];
          sayJob(dj.why || 'Read why each file goes in its folder.', [dsw[0] || 'Read the line beside each file.', dsw[1] || 'Click One more thing.']);
          d.querySelector('button').onclick = function () {
            host.innerHTML = '';
            // the debrief must narrate what ACTUALLY happened this run:
            // a live channel pair, a one-machine pair, or a solo mission
            var syncText =
              (ctx.catchup && cfg.debrief.syncCatchup) ? cfg.debrief.syncCatchup :
              (mode === 'paired' && cfg.debrief.syncLive) ? cfg.debrief.syncLive :
              (mode === 'solo' && cfg.debrief.syncCatchup) ? cfg.debrief.syncCatchup :
              cfg.debrief.sync;
            var s1 = el('<div class="card sync-card"><span class="sync-badge">SYNCHRONOUS</span><p>' + esc(syncText) + '</p><button class="primary-btn" type="button">And the flip side&hellip;</button></div>');
            host.appendChild(s1);
            var dss = dj.syncSteps || [];
            sayJob(dj.sync || 'Read what synchronous means.', [dss[0] || 'Read the card.', dss[1] || 'Click And the flip side.']);
            s1.querySelector('button').onclick = function () {
              host.innerHTML = '';
              var s2 = el('<div class="card sync-card async"><span class="sync-badge">ASYNCHRONOUS</span><p>' + esc(cfg.debrief.async) + '</p><button class="primary-btn" type="button">Claim the badge</button></div>');
              host.appendChild(s2);
              var dsa = dj.asyncSteps || [];
              sayJob(dj.async || 'Read what asynchronous means, then claim the badge.', [dsa[0] || 'Read the card.', dsa[1] || 'Click Claim the badge.']);
              s2.querySelector('button').onclick = function () {
                var badge = Object.assign({}, ctx.chunk.badge, { xp: xp });
                ctx.awardBadge(badge, 'vault=' + firstTryRight + '/' + cfg.files.length).then(function () { ctx.next(); });
              };
            };
          };
        }
        if (mode === 'paired') {
          // replay + live application of the shared stream; a partner's 'done'
          // is belt-and-braces (their final drop event already completes us)
          PairKit.onEvent(function (e) {
            var kind = String(e[2]);
            if (kind === 'drop') {
              var p = String(e[3]).split('|');
              applyShared(String(p[0]), String(p[1]), Number(p[2]) === 1, Number(p[3]), Number(e[1]));
            } else if (kind === 'done' && Object.keys(placed).length === cfg.files.length) finishStage();
          });
          PairKit.onPoll(refreshTurn);
          /* AUDIT FIX C-11: the teacher dissolved this pair (Reset pairing).
             Drop the channel and finish the Vault solo, in place: every file
             already filed stays filed, the turn lock lifts, and nothing needs a
             reload - which was the old bug's only escape route. */
          PairKit.onEnd(function () {
            if (finished) return;              // already sealed; the debrief owns the screen
            mode = 'solo';
            dock = null;
            var side = host.querySelector('.vault-side');
            if (side) side.remove();
            var wrapEl = host.querySelector('.vault-wrap');
            if (wrapEl) wrapEl.classList.remove('paired');
            stage.classList.remove('not-my-turn');
            var slim = stage.querySelector('.pair-banner.slim');
            if (slim) slim.innerHTML = '&#127919; HQ closed the channel &mdash; finish the Vault on your own. Everything you have filed is safe.';
            App.toast('HQ closed the channel &mdash; carry on solo, nothing is lost.', 4200);
          });
          refreshTurn();
        }
        updateScore();
      }
    }
  };

  /* ================= diagnostic (baseline: neutral ack, never marked) ====== */
  Engines.diagnostic = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      /* EVERY WORD ON THIS SCREEN IS J1'S UNTIL A LESSON SAYS OTHERWISE.
         Found by the J2 Lesson 1 cold read, 16 Aug 2026, and it is the biggest
         thing that read found: this engine hardcoded "The Licence Exam", "Open
         my Agent File", "Sealing your Agent File", "Agent File sealed" and
         "Sixteen answers" — so J2's Skills Snapshot, a fifth of her first hour,
         rendered in J1's agent fiction AND told a pupil answering twelve
         questions that she had answered sixteen (rule 35). None of it was ever
         readable by the language gate, because the gate reads CONTENT and these
         were engine literals (DFM 207b's G1 class).
         Every string is content-owned now with J1's exact wording as the
         fallback, so J1 renders byte-identically (asserted by qa-j1-unchanged)
         and every new year has to write — and get judged on — its own.
         `solo` was worse than a literal: the engine used it as a truthy FLAG
         and threw the authored sentence away (DFM 155 — content that names a
         field the engine ignores fails silently and looks fine in the JSON). */
      introCard(host, {
        kicker: chunk.title, title: cfg.examTitle || 'The Licence Exam',
        text: cfg.intro || '',
        extra: cfg.solo
          ? '<div class="solo-banner">&#129323; ' +
            esc(typeof cfg.solo === 'string' ? cfg.solo : 'Solo mission — your own answers only.') +
            '</div>'
          : ''
      }, cfg.openLabel || 'Open my Agent File', function () {
        itemRunner(host, {
          items: cfg.items, mode: 'neutral', ackText: cfg.ackText || 'Logged',
          onDone: function (res) {
            host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>' +
              esc(cfg.sealingLabel || 'Sealing your Agent File…') + '</span></div>';
            var payload = { lessonId: ctx.lesson.id, answers: res.answers };
            // review mode: never overwrite the original baseline record
            var submit = ctx.review ? Promise.resolve({ ok: true }) : ctx.call('submitBaseline', payload);
            submit.then(function (r) {
              if (!ctx.review && (!r || !r.ok)) App.enqueue('submitBaseline', payload);
              host.innerHTML = '';
              var seal = el('<div class="card seal-card"><div class="seal">&#128736;</div>' +
                '<h2>' + esc(cfg.sealTitle || 'Agent File sealed') + '</h2><p>' +
                esc(cfg.sealBody || 'Sixteen answers, logged for the record. At the end of the year you’ll open this file again — and see how far you’ve come.') +
                '</p>' +
                '<button class="primary-btn" type="button">' + esc(cfg.claimLabel || 'Claim the badge') + '</button></div>');
              host.appendChild(seal);
              seal.querySelector('button').onclick = function () { finishChunk(ctx, undefined); };
            });
          }
        });
      });
    }
  };

  /* ================= codename (picker + oath + belonging) ================= */
  Engines.codename = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var current = pickName();
      function pickName() {
        var a = cfg.adjectives[Math.floor(Math.random() * cfg.adjectives.length)];
        var n = cfg.nouns[Math.floor(Math.random() * cfg.nouns.length)];
        return a + ' ' + n;
      }
      introCard(host, { kicker: chunk.title, title: 'Choose your codename', text: cfg.intro || '' }, 'Show me', picker);

      function picker() {
        var c = el('<div class="card codename-card">' +
          '<p class="codename-label">Your codename</p>' +
          '<div class="codename-display">Agent <b id="cn-name"></b></div>' +
          '<div class="codename-actions">' +
          '<button class="ghost-btn" id="cn-shuffle" type="button">&#127922; Shuffle</button>' +
          '<button class="primary-btn" id="cn-keep" type="button">Keep this name</button>' +
          '</div></div>');
        host.appendChild(c);
        var nameEl = c.querySelector('#cn-name');
        nameEl.textContent = current;
        c.querySelector('#cn-shuffle').onclick = function () {
          var spins = 7;
          var t = setInterval(function () {
            current = pickName();
            nameEl.textContent = current;
            if (--spins <= 0) clearInterval(t);
          }, 70);
        };
        c.querySelector('#cn-keep').onclick = function () { host.innerHTML = ''; oath(); };
      }

      function oath() {
        var c = el('<div class="card oath-card"><h2>The Agent Oath</h2><div class="oath-lines"></div>' +
          '<button class="oath-sign" type="button" disabled><span class="oath-ring"></span>Hold to sign as Agent ' + esc(current) + '</button></div>');
        host.appendChild(c);
        var box = c.querySelector('.oath-lines');
        var signBtn = c.querySelector('.oath-sign');
        (cfg.oath || []).forEach(function (l, i) {
          setTimeout(function () {
            var p = document.createElement('p');
            p.className = 'oath-line'; p.textContent = l;
            box.appendChild(p);
            requestAnimationFrame(function () { p.classList.add('show'); });
            if (i === cfg.oath.length - 1) signBtn.disabled = false;
          }, 700 * i);
        });
        var holdTimer = null;
        /* DAMIEN, 3 Aug 2026: "in the card that begins 'one last thing, before
           you go' ... when the text was loading, after a split second it
           started loading again from the start."
           Cause, reproduced: signing never took the button out of service. It
           kept its pointerdown listener and was never disabled, so a second
           press after signing started a SECOND hold, which 1200ms later ran
           `host.innerHTML = ''; belonging()` a second time - wiping the card
           mid-reveal and restarting the lines. Rule 104's family: one gesture
           must arm exactly one transition. */
        var signed = false;
        function startHold() {
          if (signBtn.disabled || signed) return;
          signBtn.classList.add('holding');
          holdTimer = setTimeout(function () {
            signed = true;
            signBtn.disabled = true;
            signBtn.classList.add('signed');
            signBtn.textContent = 'Signed — Agent ' + current;
            setTimeout(function () { host.innerHTML = ''; belonging(); }, 800);
          }, 1200);
        }
        function endHold() {
          signBtn.classList.remove('holding');
          clearTimeout(holdTimer);
        }
        // pointer events cover mouse AND touch (tap-and-hold on tablets);
        // pointercancel matters there — a stray scroll/rotate mustn't leave the
        // ring stuck; contextmenu is suppressed so a long-press can't interrupt.
        signBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); startHold(); });
        signBtn.addEventListener('pointerup', endHold);
        signBtn.addEventListener('pointerleave', endHold);
        signBtn.addEventListener('pointercancel', endHold);
        signBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      }

      var belongingShown = false;
      function belonging() {
        if (belongingShown) return;   // second guard: this card reveals ONCE
        belongingShown = true;
        var b = cfg.belonging || {};
        var c = el('<div class="card belonging-card"><span class="belonging-kicker">' + esc(b.title || '') + '</span><div class="belonging-lines"></div>' +
          '<button class="primary-btn" type="button" hidden>Claim the final badge</button></div>');
        host.appendChild(c);
        var box = c.querySelector('.belonging-lines');
        var btn = c.querySelector('button');
        (b.lines || []).forEach(function (l, i) {
          setTimeout(function () {
            var p = document.createElement('p');
            p.className = 'belonging-line'; p.textContent = l;
            box.appendChild(p);
            requestAnimationFrame(function () { p.classList.add('show'); });
            if (i === b.lines.length - 1) btn.hidden = false;
          }, 1100 * i);
        });
        btn.onclick = function () {
          ctx.saveEvent({ codename: current });
          finishChunk(ctx, 'cn=' + current);
        };
      }
    }
  };

  /* ================= drivecheck (the side quest inspects the REAL Drive) ==
     Genuine consequence: the badge is only claimable after the server has
     actually found the folders in the pupil's own Google Drive. In preview
     the FakeServer simulates a pass and says so on screen.

     ITS PUPIL SENTENCES ARE CONTENT-OWNED (the 190d timerSay / 192g precedent).
     DFM 223(b) took "HQ" out of the side quest because no lesson teaches the
     word until Lesson 4 - the CONTENT was fixed and these three engine literals
     survived it, so they were still saying it on her screen on 22 Aug 2026. A
     string hardcoded in an engine never meets the language gate or the
     read-aloud ledger, which is the whole G1 class. The fallbacks below are
     deliberately NEUTRAL, never the old wording: a fallback is what ships if
     content ever goes missing, so it must be safe on its own. */
  Engines.drivecheck = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      introCard(host, { kicker: chunk.title, title: cfg.cardTitle || 'The Inspection', text: cfg.intro || '' }, 'Run the inspection', run);
      /* ---- THE ROUTE BACK TO THE FILM (DFM 262, his find, 25 Aug 2026) -------
         The Inspection is right to block until the folders are really there, and
         that is not what he objected to. What he objected to is that a pupil who
         has forgotten HOW is stranded: a live run has no back-navigation by
         design (DFM 142b, review mode is post-completion), so the film on the
         previous card is out of reach at exactly the moment she needs it.
         The row is config-gated — a drivecheck chunk with no `cfg.clip` renders
         byte-identically to the engine he has already sat, and qa-clip-overlay
         proves that against the pre-change engine rather than asserting it.
         IT GOES ON THE INTRO **AND** ON THE FAILURE STATE, and the second half is
         the one that matters: `run()` replaces the whole host, so a film on the
         intro alone disappears the instant she presses the button and could never
         reach the point of need. */
      appendClipRow(host);

      function appendClipRow(root) {
        if (!cfg.clip || !cfg.clip.src) return;
        var card = root.querySelector('.intro-card');
        if (!card) return;
        var lead = card.querySelectorAll('.intro-lead');
        var row = el(clipRowHtml(cfg.clip));
        var after = lead.length ? lead[lead.length - 1] : null;
        if (after && after.parentNode) after.parentNode.insertBefore(row, after.nextSibling);
        else card.appendChild(row);
        wireClipRow(card, cfg.clip);
      }

      /* ---- THE WAY OUT OF "COULD NOT RUN" (DFM 287, his find, 21 Sep 2026) ----
         At home the driveCheck call fails and this card used to carry ONE
         control, Try again, which ran the same call again: a pupil could press
         it for ever and never reach the OneDrive card. That is a one-way door
         with no door (the artefact check's precedent below: its skip button
         reveals once `tries` reaches two). The counter lives HERE, outside
         run(), because run() replaces the whole host on every attempt and a
         counter inside it would be born at zero each time. The way out carries
         no badge and no XP — `finishChunk(..., false)` saves a zero-XP event
         with `skipped=1` so the Live tab shows who carried on unproved, and
         the teacher can check her folders in class. Its words are content-
         owned (the 190d/192g precedent above); the fallbacks are neutral. */
      var tries = 0;
      function run() {
        host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>' +
          esc(cfg.checking || 'Looking inside your Drive…') + '</span></div>';
        callWithin(ctx, 'driveCheck', { lessonNum: String(ctx.lessonEntry.num) }).then(function (r) {
          host.innerHTML = '';
          if (!r || !r.ok) {
            tries++;
            var wayOut = tries >= 2;
            var errC = el('<div class="card"><h2>The inspection could not run</h2><p>' +
              (r && r.error === 'locked' ? 'This side quest is not unlocked for your class yet — check with your teacher.'
                : esc(cfg.errorText || 'The website could not be reached just then. Nothing is lost — try again in a moment.')) +
              '</p>' +
              (wayOut ? '<p class="dc-skip-note">' + esc(cfg.skipText || 'If the inspection still will not run, you can carry on without it and tell your teacher in class.') + '</p>' : '') +
              /* the FIRST failure renders byte-for-byte what it always did
                 (qa-clip-overlay locks that shape); only from the second does
                 the row gain its wrapper and the way out */
              (wayOut ? '<div class="rung-actions">' : '') +
              '<button class="primary-btn" type="button">Try again</button>' +
              (wayOut ? '<button class="ghost-btn dc-skip-btn" type="button">' + esc(cfg.skipLabel || 'Carry on without the inspection') + '</button></div>' : '') +
              '</div>');
            host.appendChild(errC);
            /* by class here too, for the same reason — this card carries one
               button today and "today" is exactly how the fault above got in */
            errC.querySelector('.primary-btn').onclick = function () { host.innerHTML = ''; run(); };
            var skipBtn = errC.querySelector('.dc-skip-btn');
            if (skipBtn) skipBtn.onclick = function () { finishChunk(ctx, 'skipped=1', 0, false, host); };
            return;
          }
          var results = { school: !!r.school, dtwork: !!r.dtwork };
          var pass = results.school && results.dtwork;
          var rows = (cfg.checks || []).map(function (c) {
            var okc = !!results[c.id];
            return '<li class="dc-row ' + (okc ? 'ok' : 'miss') + '"><span class="dc-mark">' + (okc ? '&#10003;' : '&#10007;') + '</span><span>' + esc(c.label) + '</span></li>';
          }).join('');
          var c2 = el('<div class="card dc-card"><h2>' + (pass ? 'Inspection passed' : 'Not quite there yet') + '</h2>' +
            (r.simulated ? '<p class="dc-sim">(Preview mode: this inspection is simulated — the live platform checks your real Drive.)</p>' : '') +
            '<ul class="dc-list">' + rows + '</ul>' +
            '<p>' + esc(pass ? (cfg.passText || '') : (cfg.failText || '')) + '</p>' +
            /* THE FAIL STATE ONLY. Her reading order becomes: what failed → what
               to do → the route to being SHOWN → try again (138.1.11 — the
               instruction lives where the need is). The PASS card gets no row
               because she is through, and the could-not-run card gets none
               because that is a network matter rather than a knowledge one:
               offering a film to a pupil whose page cannot reach the server
               would answer a question she is not asking. */
            (pass ? '' : clipRowHtml(cfg.clip)) +
            '<button class="primary-btn" type="button">' + (pass ? 'Claim the badge' : 'Run the inspection again') + '</button></div>');
          host.appendChild(c2);
          if (!pass) wireClipRow(c2, cfg.clip);
          /* V103 (29 Nov live walk): on a pass the job line still said "Let the website check" with the
             badge waiting. CONFIG-GATED: content that names passJob/passShowMe says them here. */
          if (pass && cfg.passJob) sayStage({ job: cfg.passJob, showMe: cfg.passShowMe }, false);
          /* BY CLASS, NEVER BY POSITION — and this line is the reason the rule
             exists. It used to read `c2.querySelector('button')`, "the first
             button in the card", which was true for as long as the card had one.
             The film row lands ABOVE the button on the fail state, so the first
             button became "Show me how" and the retry handler was wired to the
             wrong control: "Run the inspection again" was left completely dead,
             and a pupil who failed the check could never run it a second time.
             That is DFM 143(a) word for word — the fault that killed "Start
             climbing" when the ladder gained its film button — repeated by me in
             the same file. The confused-pupil walker found it before it shipped:
             it clicked the primary button 100 times and the screen never moved. */
          c2.querySelector('.primary-btn').onclick = pass
            ? function () { finishChunk(ctx, 'sqdrive=pass'); }
            : function () { host.innerHTML = ''; run(); };
        });
      }
    }
  };

  /* ================= recap (Do-Now engine, lessons 2+) ================= */
  Engines.recap = {
    mount: function (host, chunk, ctx) {
      if (ctx.review) { ctx.next(); return; } // a re-read never re-records recap data
      host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>Warming up your brain&hellip;</span></div>';
      ctx.call('recapStart', { lessonNum: String(ctx.lessonEntry.num) }).then(function (r) {
        host.innerHTML = '';
        if (!r || !r.ok || !r.items || !r.items.length) { ctx.next(); return; }
        introCard(host, {
          /* catching up on her own, nobody else is logging in (25 Nov live walk): the hub owns that title */
          kicker: 'Warm up', title: (ctx.catchup && chunk.config && chunk.config.soloTitle) || 'While everyone logs in…',
          text: 'Here are five quick questions from past lessons. Click an answer, then read why it is right or wrong. This is not a test.'
        }, 'Warm up', function () {
          itemRunner(host, {
            items: r.items, mode: 'feedback',
            markFn: function (it, i) {
              /* rule 97: the verdict renders instantly from the answers that rode
                 along with recapStart; the recording write still goes to the
                 server, fire-and-forget. Deliberately NOT queued for retry - the
                 recap tallies increment on the server, so a blind retry could
                 count one answer twice. A lost blip costs one tally, never the
                 verdict. */
              var send = ctx.call('recapAnswer', { lessonNum: String(ctx.lessonEntry.num), itemId: it.id, choice: i });
              if (it.a != null && Number(it.a) >= 0) {
                return Promise.resolve({ ok: true, correct: Number(i) === Number(it.a),
                  correctIdx: Number(it.a), explain: String(it.explain || ''), local: 1 });
              }
              return send;
            },
            onDone: function (res) {
              host.innerHTML = ''; // replace the last item card - the done card must never hide below the fold
              /* 30 Nov V107 (two cold readers agree): full sentences, and the number says what it counts */
              var c = el('<div class="card recap-done"><h2>Your brain is warmed up.</h2><p class="recap-score">You got ' + res.right + ' of the ' + res.total + ' questions right.</p>' +
                /* V108: the score line already says "5 of the 5"; only a miss needs a second line */
                (res.right === res.total ? '' : '<p>Anything you missed will come back at the start of a later lesson.</p>') +
                '<button class="primary-btn" type="button">Start today’s lesson</button></div>');
              host.appendChild(c);
              c.querySelector('button').onclick = function () { ctx.next(); };
            }
          });
        });
      });
    }
  };

  /* ================= exit check + self-eval ================= */
  /* ================= the rescue (J3 Lesson 4 "The Rescue") =================
     The whole hour is a story in its own page (assets/rescue/hour.html), shown full width in a frame.
     The story tells the platform what happened with postMessage; this engine is the only listener.
       save   her place (step, the hedgehog's name, the work so far) goes into HER lesson draft only.
              No teacher screen reads a draft, so the hedgehog's name never reaches one.
       badge  a story badge (b10/b11/b12) is recorded on the lesson with its XP. The server pays XP only
              for a detail key it has not seen, so a badge sent twice pays once. The story draws its own
              badge card, so the platform draws none.
       done   'quiz': she chose the 5 questions before the end. The exit check opens; the story is NOT
              marked finished, and the exit check offers the way back to it.
              'end': the story is over. The refusable EXTRA CHALLENGE card (cfg.stretch), then on.
     Her place goes back IN on the frame's address after the #, so the story reads it before its first
     frame, and nothing is fetched after load. */
  Engines.rescue = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config, s = App.state;
      /* 30 Nov live walk (F-J3L4-10): the 2 hard questions swap in their own help (ending, below); back in the story, the story's help */
      if (cfg.storyHelp == null) cfg.storyHelp = cfg.help; else cfg.help = cfg.storyHelp;
      var draft = s.draft = s.draft || {};
      var place = draft.rescue ? JSON.parse(JSON.stringify(draft.rescue)) : null;
      if (place && draft.exitAnswers) { place.data = place.data || {}; place.data.quizDone = 1; }
      var wrap = el('<div class="rescue-wrap"><p class="rescue-loading">' + esc(cfg.loading || '') + '</p>' +
        '<iframe class="rescue-frame" title="' + esc(chunk.title || 'The story') + '" allow="autoplay"></iframe></div>');
      host.appendChild(wrap);
      /* the story sits under the lesson's top bar (its title, help and way out stay in view) and fills the rest */
      function fit() {
        if (!wrap.isConnected) { window.removeEventListener('resize', fit); return; }
        rescueTop(wrap);
      }
      fit(); window.addEventListener('resize', fit);
      var frame = wrap.querySelector('iframe');
      frame.addEventListener('load', function () { var l = wrap.querySelector('.rescue-loading'); if (l) l.remove(); });
      frame.src = App.asset(cfg.page) + (place ? '#' + encodeURIComponent(JSON.stringify(place)) : '');
      var paid = {};
      function onMsg(e) {
        if (!frame.isConnected) { window.removeEventListener('message', onMsg); return; }
        var m = e.data;
        if (e.source !== frame.contentWindow || !m || m.rescue !== 1) return;
        if (m.type === 'save' && m.save && !ctx.review) {
          draft.rescue = m.save;
          ctx.saveEvent({ draft: draft });
        } else if (m.type === 'badge') {
          var b = (cfg.badges || {})[m.id];
          if (!b || paid[b.id] || ctx.review) return;
          paid[b.id] = 1;
          ctx.saveEvent({ xp: Number(b.xp || 0), detail: 'b' + b.id + '=1' });
        } else if (m.type === 'stuck') {
          var cb = asked[m.id]; delete asked[m.id];
          if (cb) cb(!!m.shown);
        } else if (m.type === 'done') {
          window.removeEventListener('message', onMsg);
          App.askStory = null;
          if (m.why === 'quiz') {
            var at = s.chunks.findIndex(function (c) { return c.engine === 'exitcheck'; });
            if (at !== -1) { s.chunkIdx = at; App.remountChunk(); return; }
          }
          ending();
        }
      }
      window.addEventListener('message', onMsg);
      /* "STUCK? SHOW ME" (V91, 26 Nov 2026). Walked 26 Nov: the green button opened the same general box at every step.
         Now it asks the story (hour-bridge.js), which shows its own next rung of help under her typing box and answers.
         cb(false) — nothing to show, or no answer within 0.8 s — and app.js opens the general box as before.
         Returns false once this story is gone, so the button is never left asking a frame that is not there. */
      var asked = {}, askN = 0;
      App.askStory = function (cb) {
        if (!frame.isConnected || !frame.contentWindow) { App.askStory = null; return false; }
        var id = ++askN; asked[id] = cb;
        try { frame.contentWindow.postMessage({ rescue: 1, type: 'stuck', id: id }, '*'); } catch (e) { delete asked[id]; return false; }
        setTimeout(function () { var c = asked[id]; if (c) { delete asked[id]; c(false); } }, 800);
        return true;
      };

      function ending() {
        var st = cfg.stretch;
        if (!st || ctx.review || draft.rescueStretch) { ctx.next(); return; }
        host.innerHTML = '';
        var c = el('<div class="card intro-card">' +
          (st.kicker ? '<span class="intro-kicker">' + esc(st.kicker) + '</span>' : '') +
          '<h2>' + esc(st.title || '') + '</h2>' +
          String(st.text || '').split(/\n\s*\n/).map(function (p) {
            return '<p class="intro-lead">' + esc(p.trim()) + '</p>';
          }).join('') +
          '<div class="stretch-actions"><button class="primary-btn stretch-go" type="button">' + esc(st.goLabel) + '</button>' +
          '<button class="ghost-btn stretch-skip" type="button">' + esc(st.skipLabel) + '</button></div></div>');
        host.appendChild(c);
        if (st.help) cfg.help = st.help;
        sayStage(st);
        App.armButton(c.querySelector('.stretch-go'), function () {
          host.innerHTML = '';
          if (st.goJob) sayJob(st.goJob, st.goShowMe || null);
          itemRunner(host, {
            items: st.items, mode: 'feedback',
            markFn: function (it, i) { return ctx.markItem(it.id, i); },
            onDone: function () {
              draft.rescueStretch = 1;
              var q = ctx.saveEvent({ xp: Number(st.xp || 0), detail: 'stretch=1', draft: draft });
              if (q && q.then) q.then(function () { ctx.next(); }, function () { ctx.next(); });
              else ctx.next();
            }
          });
        });
        App.armButton(c.querySelector('.stretch-skip'), function () { ctx.next(); });
      }
    }
  };

  /* The exit check after a story (cfg.storyChunk, J3 L4): she can reach the 5 questions before the story
     ends. Then, after her answers, she chooses: back to the story at her place, or on to the last screen.
     The story is finished only when its own end says so (draft.done holds its id). */
  function storyDone(name) {
    var d = App.state.draft || {};
    return !name || (d.done || []).indexOf(name) !== -1;
  }
  function goToChunk(id) {
    var at = App.state.chunks.findIndex(function (c) { return c.id === id; });
    if (at !== -1) { App.state.chunkIdx = at; App.remountChunk(); }
  }
  function storyBackCard(host, cfg, ctx) {
    var sb = cfg.storyBack || {};
    host.innerHTML = '';
    var c = el('<div class="card intro-card"><h2>' + esc(sb.title || '') + '</h2><p class="intro-lead">' + esc(sb.text || '') + '</p>' +
      '<div class="stretch-actions"><button class="primary-btn story-back" type="button">' + esc(sb.back || '') + '</button>' +
      '<button class="ghost-btn story-on" type="button">' + esc(sb.on || '') + '</button></div></div>');
    host.appendChild(c);
    App.armButton(c.querySelector('.story-back'), function () { goToChunk(cfg.storyChunk); });
    App.armButton(c.querySelector('.story-on'), function () { ctx.next(); });
  }

  /* 26 Nov walk (J3 L6 results card): the last card repeats each question, and it showed
     `day_no BETWEEN 40 AND 46` with the backticks raw. It now sets the stem as the question
     did: a line that is all code in the code block, code inside a sentence in the code face.
     Escaped first; only the line spans and the code wrapper are markup. */
  function fbStemHtml(s) {
    return String(s == null ? '' : s).split('\n').map(function (line) {
      var m = /^\s*`([^`]+)`\s*$/.exec(line);
      if (m) return '<span class="q-code">' + esc(m[1]) + '</span>';
      return line.trim() ? '<span class="q-line">' + esc(line.trim()).replace(/`([^`]+)`/g, '<code class="q-icode">$1</code>') + '</span>' : '';
    }).join('');
  }

  Engines.exitcheck = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      if (cfg.storyChunk && !ctx.review && App.state.draft && App.state.draft.exitAnswers) {
        App.state._exitAnswers = App.state.draft.exitAnswers;
        App.state._exitItems = cfg.items;
        if (storyDone(cfg.storyChunk)) { ctx.next(); return; }
        storyBackCard(host, cfg, ctx);
        return;
      }
      /* "Before you clock off…" was a raw engine literal on the exit check of
         EVERY lesson, and no gate has ever read it. Clocking off is workplace
         idiom (138.1.9): a twelve-year-old has never clocked off anything.
         Content-owned now, with the shipped wording as the fallback so J1's
         five signed-off lessons render byte-identically — J1's own wording is
         REPORTED to Damien as a proposed reword rather than changed under his
         lock (DFM 176/208). */
      var dp = (!ctx.review && global.App && App.state && App.state.draft && App.state.draft.exitPart) || null;
      var part = (dp && dp.chunk === chunk.id && dp.answers && Object.keys(dp.answers).length) ? dp.answers : null;
      if (!part) introCard(host, {
        kicker: cfg.kicker || 'Exit check',
        title: cfg.cardTitle || 'Before you clock off…',
        text: cfg.intro || ''
      }, cfg.readyLabel || 'Ready', run);
      function run() {
        host.innerHTML = '';
        /* V103 (29 Nov live walks, J1 L3-L5 + side quest): once Ready has gone, Show me still said
           "1. Click Ready." over the first question. Every exit check's first step is that click, so the
           questions keep the content's own steps from the second on. */
        var later = function (a) { return (a && a.length > 1) ? a.slice(1) : null; };
        sayStage({ job: cfg.job, soloJob: cfg.soloJob, showMe: later(cfg.showMe), soloShowMe: later(cfg.soloShowMe) }, !!ctx.catchup);
        itemRunner(host, {
          items: cfg.items, mode: 'collect', startAnswers: part,
          /* each answer is kept as she gives it, so a reload carries on from the next question */
          onAnswer: function (a) {
            if (ctx.review || !global.App || !App.state) return;
            App.state.draft = App.state.draft || {};
            App.state.draft.exitPart = { chunk: chunk.id, answers: a };
            ctx.saveEvent({ draft: App.state.draft });
          },
          onDone: function (res) {
            App.state._exitAnswers = cfg.items.map(function (it) { return res.answers[it.id]; });
            App.state._exitItems = cfg.items;
            // survive a refresh between exit check and self-eval
            if (!ctx.review) {
              App.state.draft = App.state.draft || {};
              App.state.draft.exitAnswers = App.state._exitAnswers;
              delete App.state.draft.exitPart;
              ctx.saveEvent({ draft: App.state.draft });
            }
            if (cfg.storyChunk && !ctx.review && !storyDone(cfg.storyChunk)) { storyBackCard(host, cfg, ctx); return; }
            ctx.next();
          }
        });
      }
      /* back after a reload with some answers given: straight to the next question, no intro card again */
      if (part) run();
    }
  };

  /* The private comment's one true length. The servers slice to this same
     number (Code.gs.template / dev-server.js); qa-comment-limit.js asserts all
     three agree, because a limit that lives in two places is a contract. */
  var SE_COMMENT_MAX = 60;

  Engines.selfeval = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var conf = [], diff = '', woke = false;
      var c = el('<div class="card se-card"><h2>How did it go?</h2><div class="se-rows"></div>' +
        (cfg.difficulty ? '<div class="se-diff"><p>How did today feel?</p><div class="se-diff-chips">' +
          '<button class="se-chip" data-d="0" type="button">&#128994; Easy</button>' +
          '<button class="se-chip" data-d="1" type="button">&#128993; Just right</button>' +
          '<button class="se-chip" data-d="2" type="button">&#128308; Tricky</button></div></div>' : '') +
        /* DAMIEN, 8 Aug 2026 (DFM 157a). This box used to accept 80 characters
           while BOTH servers stored only the first 60 (slice(0, 60)) - so a
           pupil who filled it silently lost a fifth of what she wrote, on the
           one screen that promises her words reach her teacher. The box now
           tells the truth, and the countdown means she can see the limit
           coming instead of meeting it invisibly. */
        (cfg.comment ? '<textarea class="se-comment" maxlength="' + SE_COMMENT_MAX + '" placeholder="Anything you want your teacher to know? (optional)"></textarea>' +
          '<p class="se-count" aria-live="polite"></p>' : '') +
        /* DFM 204 — found by the confused-pupil walker once its coverage was
           asserted. This button is born `disabled` on the COMPULSORY closing
           screen of every lesson (rule 68), and nothing said what unlocks it:
           a pupil who pressed it first got silence. Same fault as the Case 01
           stamp (DFM 192f), on the one screen nobody may skip. */
        '<p class="case-locked-note se-locked-note">' + esc(cfg.lockedNote ||
          'Answer every sentence above and say how today felt. Then you can click this button.') + '</p>' +
        '<button class="primary-btn se-submit" type="button" disabled>Send &amp; finish</button>' +
        (cfg.storyChunk && cfg.storyBackLabel && !ctx.review && !storyDone(cfg.storyChunk)
          ? '<button class="ghost-btn se-story-back" type="button">' + esc(cfg.storyBackLabel) + '</button>' : '') + '</div>');
      host.appendChild(c);
      var sbk = c.querySelector('.se-story-back');
      if (sbk) App.armButton(sbk, function () { goToChunk(cfg.storyChunk); });
      var rows = c.querySelector('.se-rows');
      cfg.statements.forEach(function (st, i) {
        conf.push(null);
        rows.insertAdjacentHTML('beforeend', '<div class="se-row"><p>' + esc(st) + '</p><div class="se-chips" data-row="' + i + '">' +
          '<button class="se-chip" data-v="2" type="button">&#10003; I can</button>' +
          '<button class="se-chip" data-v="1" type="button">&#8776; Getting there</button>' +
          '<button class="se-chip" data-v="0" type="button">&#10007; Not yet</button></div></div>');
      });
      var commentBox = c.querySelector('.se-comment');
      if (commentBox) {
        var countEl = c.querySelector('.se-count');
        var showCount = function () {
          var left = SE_COMMENT_MAX - commentBox.value.length;
          if (left <= 0) {
            countEl.textContent = 'The box is full — 0 characters left.';
            countEl.classList.add('is-full');
          } else {
            countEl.textContent = left + ' characters left';
            countEl.classList.remove('is-full');
          }
        };
        commentBox.addEventListener('input', showCount);
        showCount();
      }
      c.addEventListener('click', function (e) {
        var chip = e.target.closest('.se-chip');
        if (!chip) return;
        var row = chip.closest('.se-chips');
        if (row) {
          row.querySelectorAll('.se-chip').forEach(function (x) { x.classList.remove('on'); });
          chip.classList.add('on');
          conf[Number(row.getAttribute('data-row'))] = chip.getAttribute('data-v');
        } else if (chip.getAttribute('data-d') != null) {
          c.querySelectorAll('.se-diff-chips .se-chip').forEach(function (x) { x.classList.remove('on'); });
          chip.classList.add('on');
          diff = chip.getAttribute('data-d');
        }
        var all = conf.every(function (v) { return v !== null; }) && (!cfg.difficulty || diff !== '');
        c.querySelector('.se-submit').disabled = !all;
        var seNote = c.querySelector('.se-locked-note');
        if (seNote) seNote.hidden = all;
        /* 25 Nov walks: on a school PC the button sits below the bottom of the screen, so the moment it
           wakes up it is brought into view (once; she can still scroll back up to change an answer). */
        if (all && !woke) {
          woke = true;
          var seBtn = c.querySelector('.se-submit');
          if (seBtn.scrollIntoView) seBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
      c.querySelector('.se-submit').onclick = function () {
        if (ctx.review) {
          host.innerHTML = '';
          /* "mission report" and "Mission complete." below are J1's fiction and
             were reaching every year (found by the J2 L1 cold read). Both are
             content-owned now with J1's exact wording as the fallback. */
          var rv = el('<div class="card"><h2>Already filed</h2><p>' +
            esc(cfg.alreadyFiled || 'This mission report went to your teacher the first time — a review visit never overwrites it.') + '</p>' +
            '<button class="primary-btn" type="button">Finish reviewing</button></div>');
          host.appendChild(rv);
          rv.querySelector('button').onclick = function () { ctx.next(); };
          return;
        }
        var commentEl = c.querySelector('.se-comment');
        var payload = {
          answers: App.state._exitAnswers || (App.state.draft && App.state.draft.exitAnswers) || [],
          selfEval: { conf: conf.join(''), diff: diff, comment: commentEl ? commentEl.value.trim() : '' }
        };
        host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>Filing your report&hellip; this can take a moment</span></div>';
        App.submitExit(payload, function (r) {
          host.innerHTML = '';
          if (!r) {
            var safe = el('<div class="card"><h2>Report saved on this machine</h2><p>' +
              esc(cfg.offlineSay || 'Your connection has stopped, so your answers are saved on this computer. They send by themselves when it comes back.') + '</p>' +
              '<button class="primary-btn" type="button">Finish</button></div>');
            host.appendChild(safe);
            safe.querySelector('button').onclick = function () { ctx.next(); };
            return;
          }
          var items = App.state._exitItems || [];
          if (!items.length) {
            var ex = App.state.chunks.find(function (x) { return x.engine === 'exitcheck'; });
            items = ex ? ex.config.items : [];
          }
          var fbHtml = (r.feedback || []).map(function (f, i) {
            var it = items[i] || { stem: '', options: [] };
            var why = cfg.optionLines ? explainFor(f.explain, payload.answers[i], (it.options || [])[payload.answers[i]]) : f.explain;
            return '<div class="exit-fb ' + (f.correct ? 'good' : 'bad') + '">' +
              '<p class="exit-fb-verdict">' + (f.correct ? '&#10003; Correct' : '&#10007; Not quite') + '</p>' +
              (cfg.optionLines && it.stem ? '<p class="exit-fb-q">' + fbStemHtml(it.stem) + '</p>' : '') +
              (!f.correct && it.options[f.correctIdx] ? '<p class="exit-fb-ans">The answer: ' + esc(it.options[f.correctIdx]) + '</p>' : '') +
              (why ? '<p class="exit-fb-why">' + esc(why) + '</p>' : '') + '</div>';
          }).join('');
          /* THE LAST CARD OF THE LESSON, and until 22 Aug 2026 it could say
             nothing a lesson had written for it. Config-gated: a lesson that
             names no closingNote renders byte-identically, which is what keeps
             J1's five signed-off lessons and both Year-One Lesson 1s untouched
             (DFM 176's config-gate precedent). Verified rather than assumed:
             this card IS the final surface a pupil sees - the drivecheck pass,
             the exit items and the self-eval all run before it. */
          /* V108 (1 Dec live walk, L5-E1): with partTwo the lesson has a second exit part (the build
             puzzle). Its result is shown too, and the top line praises only when both parts are right. */
          var pt = cfg.partTwo || null;
          var p2 = pt ? (App.state._exitP || (App.state.draft && App.state.draft.exitP) || null) : null;
          var allRight = r.right === r.total && (!pt || !!(p2 && Number(p2.ok) === 1));
          if (pt) {
            var p2Html = '';
            if (p2) {
              var p2ok = Number(p2.ok) === 1;
              p2Html = (pt.label ? '<h3 class="exit-part-head">' + esc(pt.label) + '</h3>' : '') +
                '<div class="exit-fb ' + (p2ok ? 'good' : 'bad') + '">' +
                '<p class="exit-fb-verdict">' + (p2ok ? '&#10003; ' + esc(pt.rightVerdict || '') : '&#10007; ' + esc(pt.wrongVerdict || '')) + '</p>' +
                ((p2ok ? pt.right : pt.wrong) ? '<p class="exit-fb-why">' + esc(p2ok ? pt.right : pt.wrong) + '</p>' : '') +
                (!p2ok && p2.ans && p2.ans.length ? '<p class="exit-fb-ans">' + esc(pt.answerLead || '') + '</p>' +
                  '<ol class="parsons-answer">' + p2.ans.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ol>' : '') +
                '</div>';
            }
            fbHtml = (pt.firstHead ? '<h3 class="exit-part-head">' + esc(pt.firstHead) + '</h3>' : '') + fbHtml + p2Html;
          }
          var title = cfg.doneTitle || (allRight ? 'Nailed it.' : 'Report filed.');
          var score = cfg.scoreLine ? '<p class="exit-score">' + esc(cfg.scoreLine.replace('{n}', r.right).replace('{total}', r.total)) + '</p>' : '';
          var done = el('<div class="card exit-done"><h2>' + esc(title) + '</h2>' + score + fbHtml +
            (cfg.closingNote ? '<p class="exit-closing-note">' + esc(cfg.closingNote) + '</p>' : '') +
            /* J2 L5: Free flight (the lesson's last, optional step) or Finish (straight to the end). Config-gated:
               a lesson that names no flightLabel renders byte-identically. */
            (cfg.flightLabel ? '<div class="stretch-actions"><button class="primary-btn se-flight" type="button">' + esc(cfg.flightLabel) + '</button>' +
              '<button class="ghost-btn se-finish" type="button">' + esc(cfg.finishLabel || 'Finish') + '</button></div>'
              : '<button class="primary-btn" type="button">Finish the lesson</button>') + '</div>');
          host.appendChild(done);
          var dsd = cfg.doneSteps || [];
          sayJob(cfg.doneJob || 'Read your results, then click the button at the bottom.', [dsd[0] || 'Read each answer and why.', dsd[1] || 'Click the button at the bottom.']);
          if (cfg.flightLabel) {
            App.armButton(done.querySelector('.se-flight'), function () { ctx.next(); });
            App.armButton(done.querySelector('.se-finish'), function () { App.finishLesson(); });
          } else done.querySelector('button').onclick = function () { ctx.next(); };
        });
      };
    }
  };

  /* ================= catch-up intro ================= */
  Engines.catchupintro = {
    mount: function (host, chunk, ctx) {
      /* 25 Nov live walk: the old card ran to 37 words and its heading promised a summary it never gave.
         Now 23 words; the lesson's own opening names the job, as it does for the class. */
      var c = el('<div class="card catchup-card"><span class="intro-kicker">Catch up</span>' +
        '<h2>This lesson waited for you</h2>' +
        '<p>Go at your own pace, one step at a time, like the class did.</p>' +
        '<button class="primary-btn" type="button">Start the lesson</button></div>');
      host.appendChild(c);
      c.querySelector('button').onclick = function () { ctx.next(); };
    }
  };

  /* ================= ladder (L2+: physical-first challenge ladder) =========
     Rung cards for out-of-platform building (MakeCode/Scratch in another tab):
     each rung is a target behaviour the pair makes REAL, tested on the actual
     device - the platform never marks it, the physical result is the test
     (doc 07 L2). A Debug Hint costs 2 XP (a rung cleared clean scores 5, a
     hinted one 3); the badge XP honours clean
     rungs. Progress survives refresh via the draft. */
  Engines.ladder = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var rungs = cfg.rungs || [];
      /* DFM 175's arcade skin, opt-in per lesson. Lesson 2 names no skin, so
         every branch below it is skipped and its cards render byte-identically
         (DFM 176 keeps L1/L2 locked). */
      var skinned = !!(App.state.lesson && App.state.lesson.skin === 'arcade');
      var draft = (ctx.draft && ctx.draft.ladder) || {};
      var done = draft.done || [];      // rung ids cleared
      var hinted = draft.hinted || [];  // rung ids where the hint was bought
      var stretchDone = !!draft.stretch;
      var idx = 0;
      while (idx < rungs.length && done.indexOf(String(rungs[idx].id)) !== -1) idx++;
      var unpluggedDone = !!draft.unplugged || idx > 0;
      /* the rung (or the stretch) cleared a heartbeat ago, so the ladder that
         renders next can play the landing flash on it exactly once */
      var justCleared = null;

      function saveLadder() {
        if (ctx.review) return;
        App.state.draft = App.state.draft || {};
        App.state.draft.ladder = { done: done, hinted: hinted, unplugged: unpluggedDone ? 1 : 0, stretch: stretchDone ? 1 : 0 };
        ctx.saveEvent({ draft: App.state.draft });
      }

      /* THE PROGRESS LADDER. Damien, 4 Aug 2026, sitting Lesson 2: "the star and
         lightening icons are very hard to make out. is there a purpose to
         them?" - and then, on the prototype: "the ladder image and animation
         are perfect (and your recommendation); build it into the cards".
         So a drawn ladder replaces the row of bolts (DFM 149/152a). The rung
         she is ON glows, a rung she has cleared is gold for good, the rails
         gild as she climbs, and the STRETCH is a dashed rung with a star ABOVE
         the top - dashed while out of reach - which is also the answer to
         "I'm not sure which of the tasks I've done was the extra challenge?"

         The UNPLUGGED rung is drawn too, at the bottom. Lesson 2 calls it
         "Rung 1 - The Human Circuit" and the card promises "four small
         challenges, called rungs"; leaving it off put a four-rung promise above
         a three-rung drawing (rule 35). Lesson 3 has none and is unaffected. */
      function drawnRungs() {
        var list = rungs.map(function (r, i) {
          var isDone = done.indexOf(String(r.id)) !== -1;
          return { key: String(r.id), done: isDone, active: (i === idx) && !isDone };
        });
        if (cfg.unplugged) {
          list.unshift({ key: '__unplugged', done: unpluggedDone, active: !unpluggedDone });
        }
        /* exactly one rung ever glows: the lowest one not yet cleared */
        var seen = false;
        for (var i = 0; i < list.length; i++) {
          if (list[i].done) { list[i].active = false; continue; }
          list[i].active = !seen;
          seen = true;
        }
        return list;
      }

      function ladderSvg(withKey) {
        var drawn = drawnRungs();
        var n = drawn.length;
        if (!n) return '';
        var cleared = drawn.filter(function (d) { return d.done; }).length;
        var hasStretch = !!cfg.stretch;
        var GAP = 32, X1 = 22, X2 = 74, W = 96;
        /* laid out top-down: star, dashed stretch rung, then the real rungs */
        var topRungY = hasStretch ? 62 : 24;
        var railTop = topRungY - (hasStretch ? 40 : 14);
        var railBottom = topRungY + (n - 1) * GAP + 14;
        var H = railBottom + 8;

        var parts = ['<g class="lad-rails">' +
          '<line class="lad-rail" x1="' + X1 + '" y1="' + railTop + '" x2="' + X1 + '" y2="' + railBottom + '"/>' +
          '<line class="lad-rail" x1="' + X2 + '" y1="' + railTop + '" x2="' + X2 + '" y2="' + railBottom + '"/></g>'];

        if (hasStretch) {
          var allDone = cleared >= n;
          var state = stretchDone ? ' done' : (allDone ? ' offered' : '');
          parts.push('<line class="lad-bonus' + state + '" x1="' + X1 + '" y1="' + (topRungY - 28) +
            '" x2="' + X2 + '" y2="' + (topRungY - 28) + '"/>');
          parts.push('<polygon class="lad-star' + state + '" points="48,2 52,14 65,14 54,21 58,34 48,26 38,34 42,21 31,14 44,14"/>');
        }

        /* drawn top-first, so rung 1 sits at the BOTTOM the way a ladder is climbed.
           NO per-rung <title>: an SVG <title> is real text content, and naming each
           rung there put "Rung 4 - The Vanishing Ghost" into EVERY card's
           textContent, which made qa-l2-rung4 mistake the intro card for rung 4. */
        for (var i = n - 1; i >= 0; i--) {
          var d = drawn[i];
          var cls = 'lad-rung' + (d.done ? ' done' : (d.active ? ' active' : '')) +
            (justCleared === d.key ? ' landing' : '');
          var y = topRungY + (n - 1 - i) * GAP;
          parts.push('<line class="' + cls + '" x1="' + X1 + '" y1="' + y + '" x2="' + X2 + '" y2="' + y + '"/>');
        }

        var svg = '<svg class="lad' + (cleared ? ' lit' : '') + '" width="' + W + '" height="' + H +
          '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(ladderAria()) + '">' + parts.join('') + '</svg>';

        /* rule 13: a ladder reads at a glance, but the dashed rung does not -
           so it is named where she first meets it, on the intro card only */
        var key = withKey
          /* V94 (his 26 Nov ask: "super clear while being shorter"): the
             picture already shows the glow and the dashed rung, so the key only
             names what each mark means */
          ? '<p class="lad-key">Gold = done.' +
            (hasStretch ? ' &#9733; = extra challenge.' : '') + '</p>'
          : '';
        return '<div class="lad-wrap">' + svg + '</div>' + key;
      }

      /* a screen reader is told what the drawing shows */
      function ladderAria() {
        var drawn = drawnRungs(), n = drawn.length;
        var d = drawn.filter(function (x) { return x.done; }).length;
        var s = 'Ladder progress: ' + d + ' of ' + n + ' rungs complete';
        if (cfg.stretch) s += stretchDone ? ', extra challenge complete' : (d >= n ? ', extra challenge now available' : '');
        return s;
      }

      /* DAMIEN, 2 Aug 2026 (rule 135c): "flash it to the device" pointed at a
         film the pupil could no longer reach. Every rung card now carries a
         button that replays the lesson's film in a popup - seeked to the
         copy-it-across chapter by default - without touching her ladder place. */
      function filmBtn() {
        return (cfg.film && cfg.film.src)
          ? '<button class="ghost-btn rung-film-btn" type="button">&#127909; Watch the film again</button>' : '';
      }
      /* startAt: rung cards want the copy-it-across chapter (that is the step
         they are on). The ladder INTRO and rung 1 come straight after the film,
         so a pupil who reached them by mis-clicking "Done watching" may not have
         seen ANY of it - those open at the beginning. */
      function openFilm(startAt) {
        var f = cfg.film; if (!f || !f.src) return;
        /* DFM 104's family, L3 pre-sit review: two quick presses on the film
           button stacked two modals, and closing one left the other over the
           card. One gesture, one modal. */
        if (document.querySelector('.film-modal')) return;
        var seek = (typeof startAt === 'number') ? startAt : Number(f.defaultT || 0);
        var chips = (f.chapters || []).map(function (ch) {
          return '<button class="vid-chapter" type="button" data-t="' + Number(ch.t) + '">' + esc(ch.label) + '</button>';
        }).join('');
        var ov = el('<div class="ols-modal film-modal">' +
          '<div class="ols-modal-card ols-modal-film">' +
          '<h2>&#127909; Watch the film again</h2>' +
          '<video controls preload="metadata" playsinline src="' + esc(asset(f.src)) + '"></video>' +
          '<div class="vid-chapters">' + chips + '</div>' +
          '<div class="confirm-actions"><button class="primary-btn film-close" type="button">Back to the ladder</button></div>' +
          '</div></div>');
        document.body.appendChild(ov);
        var vid = ov.querySelector('video');
        vid.addEventListener('loadedmetadata', function () { try { vid.currentTime = seek; } catch (e) {} });
        ov.querySelectorAll('.vid-chapter').forEach(function (b) {
          b.onclick = function () { try { vid.currentTime = Number(b.getAttribute('data-t')) || 0; vid.play(); } catch (e) {} };
        });
        App.armButton(ov.querySelector('.film-close'), function () {   // DFM 104
          try { vid.pause(); } catch (e) {}
          ov.remove();
        });
      }
      function wireFilmBtn(card, startAt) {
        var fb = card.querySelector('.rung-film-btn');
        if (fb) fb.onclick = function () { openFilm(startAt); };
      }

      /* DAMIEN, 9 Aug 2026 (DFM 168): "split up the video in parts, and after
         each wee bit, then make the pupil do it on their computer, then
         confirm it's done and move on to the next part of the video."
         Each card can now carry its own slice of the film: the player opens at
         the part's start and pauses itself at the part's end (crossing once,
         from below - a pupil who presses play again afterwards has CHOSEN to
         continue, and the full film is behind the film button regardless).
         Everything here is gated on the part config existing, so a ladder
         without parts (Lesson 2) renders byte-identically to before. */
      /* DAMIEN, 9 Aug 2026 (DFM 170), on seeing every rung's scrubber read 8:44:
         "I want it to be split into the section that it's dealing with ONLY
         within each rung - i know it jumps to the specific chapter, but the
         problem is that a student who wants to rewind or go forward might
         accidentally stray into another part of the video that isn't being
         dealt with that particular rung."
         So a part is now its OWN FILE. Seeking one long film and pausing it at a
         boundary was never going to hold: the scrubber still showed the whole
         film and the pupil could drag anywhere in it. The part files are the very
         segments the full film is concatenated from (assemble.js), so they cannot
         drift out of step with it, and the whole film stays one click away on
         every card (DFM 143 untouched). */
      /* DAMIEN, 10 Aug 2026 (DFM 182), on the message that appears when a part
         finishes: "the wording needs to change to 'You've watched the tutorial,
         now build it using the instructions below'. This is clearer and makes
         more sense for a child, rather than 'That's the part...'"
         His sentence, with two truths added and both reported to him: each rung
         serves ONE PART of the tutorial rather than the whole of it, and the
         ladder-intro card has no build underneath it - the set-up list follows
         instead - so telling her to build there would send her looking for
         something that is not on the screen (DFM 35). */
      function partDoneLine(isIntro) {
        return '<p class="rung-part-done" hidden>Done? Now ' +
          (isIntro ? 'set up MakeCode' : 'build it') + ' below.</p>';
      }
      function partHtml(part, isIntro) {
        if (!part || !part.src) return '';
        return '<div class="rung-part">' +
          (skinned ? '<p class="now-showing">&#9654; NOW SHOWING</p>' : '') +
          '<p class="rung-step-head">&#9312; Watch: <b>' + esc(part.label || 'the film') + '</b></p>' +
          '<video class="rung-part-video" controls preload="metadata" playsinline src="' + esc(asset(part.src)) + '"></video>' +
          '<p class="rung-part-note"><span class="rung-part-len"></span>' +
          ' <button class="ghost-btn rung-part-replay" type="button">&#8635; Watch this part again</button></p>' +
          partDoneLine(isIntro) +
          '</div>';
      }
      function wirePart(root, part) {
        var v = root.querySelector('.rung-part-video');
        if (!v || !part || !part.src) return;
        var doneLine = root.querySelector('.rung-part-done');
        var lenLine = root.querySelector('.rung-part-len');
        /* the length is read off the file itself - never a number typed into the
           content, which could quietly stop being true after a re-record (35) */
        v.addEventListener('loadedmetadata', function () {
          if (!lenLine || !isFinite(v.duration)) return;
          var m = Math.max(1, Math.round(v.duration / 60));
          lenLine.textContent = 'About ' + m + ' minute' + (m === 1 ? '' : 's') + '.';
        });
        /* V94: once she has watched it, the length has done its job - the
           done line takes its place so the card does not grow */
        v.addEventListener('ended', function () {
          if (doneLine) doneLine.hidden = false;
          if (lenLine) lenLine.hidden = true;
        });
        var rb = root.querySelector('.rung-part-replay');
        if (rb) rb.onclick = function () {
          if (doneLine) doneLine.hidden = true;
          if (lenLine) lenLine.hidden = false;
          try { v.currentTime = 0; v.play(); } catch (e) {}
        };
      }

      /* DFM 171, his layout law: "the numbers listed one after another, with the
         next number on a new line because it isn't really readable at the
         moment." A numbered sequence is an ARRAY in the content and a real <ol>
         on the screen - never digits buried in a paragraph. Gated on the array
         existing, so Lesson 2's cards render byte-identically. */
      function stepList(lead, items, cls) {
        if (!items || !items.length) return '';
        return (lead ? '<p class="rung-steps-lead">' + esc(lead) + '</p>' : '') +
          '<ol class="' + cls + '">' +
          items.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') +
          '</ol>';
      }
      /* a card being replaced takes its playing part with it - stop it first */
      function pausePart() {
        var v = host.querySelector('.rung-part-video');
        if (v) { try { v.pause(); } catch (e) {} }
      }

      function openerRow() {
        return cfg.makecode
          ? '<p class="ladder-open"><a class="ghost-btn" href="' + esc(cfg.makecode.url) + '" target="_blank" rel="noopener">' + esc(cfg.makecode.label || 'Open MakeCode') + ' &#8599;</a>' +
            /* V94: a card with a set-up list says "keep its tab open" there */
            ((cfg.setup || []).length ? '' : '<span class="ladder-open-note">keep it open in its own tab &mdash; you will hop between it and this ladder</span>') + '</p>'
          : '';
      }

      /* DAMIEN, 4 Aug 2026 (DFM 152c): he asked whether pupils start a new
         MakeCode project per rung or keep overwriting one, and took the
         recommendation of ONE project that grows - the code accumulates, the
         hour has no spare minutes, and Bank Your Build wants a single sensibly
         named .hex. That has to be SAID, at the point she opens MakeCode, and
         as a numbered list rather than buried in prose (DFM 135/138.1.10). */
      function setupList() {
        var steps = cfg.setup || [];
        if (!steps.length) return '';
        return '<div class="ladder-setup"><p class="ladder-setup-lead">' +
          esc(cfg.setupLead || 'First, set up MakeCode:') + '</p><ol>' +
          steps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') +
          '</ol></div>';
      }

      // Catch-up runs are SOLO: swap the pair framing out (Session B rule -
      // an absent pupil is never told to confer with a partner who isn't there)
      var solo = !!ctx.catchup;
      /* V102: each ladder screen's job line and Show me steps (content: stageJobs.unplugged / rung / stretch) */
      var stage = function (k) { return (cfg.stageJobs || {})[k]; };
      /* DAMIEN, 3 Aug 2026: "the need to be able to watch the video again in case
         'Done watching' was pressed by mistake". The film button was only ever on
         the rung cards, so a mis-click on Done watching stranded her across the
         ladder intro AND the whole of rung 1 with no route back. It is on every
         ladder screen now, from the first one after the film. */
      introCard(host, {
        kicker: chunk.title, title: cfg.title || 'The Challenge Ladder',
        text: (solo && cfg.introSolo) ? cfg.introSolo : (cfg.intro || ''),
        extra: ladderSvg(true) + (cfg.introPart ? partHtml(cfg.introPart, true) : '') + openerRow() + setupList() + (cfg.film && cfg.film.src ? '<p class="ladder-open">' + filmBtn() + '</p>' : '')
      }, unpluggedDone ? 'Back to the ladder' : 'Start climbing', function () {
        if (!unpluggedDone && cfg.unplugged) unplugged(); else showRung();
      });
      wireFilmBtn(host, 0);
      wirePart(host, cfg.introPart);

      function unplugged() {
        var up = cfg.unplugged;
        var upLines = (solo && up.soloLines) ? up.soloLines : (up.lines || []);
        var upConfirm = (solo && up.soloConfirm) ? up.soloConfirm : (up.confirm || 'We both took a turn');
        var lines = upLines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');
        var c = el('<div class="card ladder-card"><span class="intro-kicker">' + esc(up.title || 'Rung 1') + '</span>' +
          '<h2>&#128268; ' + (solo ? 'No screens for this part. You act out both jobs.' : 'No screens for this part. You two act it out.') + '</h2>' +
          '<ol class="ladder-script">' + lines + '</ol>' +
          '<button class="confirm-step" type="button"><span class="confirm-box"></span><span>' + esc(upConfirm) + '</span></button>' +
          (cfg.film && cfg.film.src ? '<p class="ladder-open">' + filmBtn() + '</p>' : '') +
          '</div>');
        host.appendChild(c);
        wireFilmBtn(c, 0);
        sayStage(stage('unplugged'), solo);
        clearTop(c);
        c.querySelector('.confirm-step').onclick = function () {
          this.classList.add('ticked');
          unpluggedDone = true;
          saveLadder();
          /* the unplugged rung is on the ladder too, so it gets the same
             landing flash as any other rung she clears */
          setTimeout(function () {
            host.innerHTML = '';
            justCleared = '__unplugged';
            showRung();
            justCleared = null;
          }, 550);
        };
      }

      /* DFM 175's arcade skin. The strip shows what is TRUE and nothing else
         (rule 35): which rung she is on, and how many she has actually cleared.
         Returns '' unless the lesson opted into the skin, so every other ladder
         renders the markup it always did. */
      function ledStrip(nowLabel, cleared) {
        if (!skinned) return '';
        /* the seven-segment face renders DIGITS - every word belongs in a label,
           or it comes out as nonsense on a real scoreboard font */
        return '<div class="led-strip">' +
          '<span class="led-cell"><span class="led-label">Rung</span>' +
          '<span class="led-digits led-now">' + esc(nowLabel) + '</span>' +
          '<span class="led-label">of ' + rungs.length + '</span></span>' +
          '<span class="led-cell"><span class="led-label">Rungs cleared</span>' +
          '<span class="led-digits led-cleared">' + esc(String(cleared)) + '</span></span>' +
          '</div>';
      }

      function showRung() {
        if (idx >= rungs.length) { stretchOrFinish(); return; }
        pausePart();
        var r = rungs[idx];
        var hintUsed = hinted.indexOf(String(r.id)) !== -1;
        var c = el('<div class="card ladder-card">' +
          ledStrip(String(idx + 1), done.length) +
          '<span class="intro-kicker">' + esc(r.title) + '</span>' +
          ladderSvg() +
          (r.part ? partHtml(r.part, false) : '') +
          (r.part ? '<p class="rung-step-head">&#9313; Build it yourself</p>' : '') +
          '<h2 class="rung-target">' + esc(r.target) + '</h2>' +
          /* DAMIEN, 4 Aug 2026: "might need to have a screenshot image in the
             card to show them what a ghost icon looks like in makcode because I
             really don't know which one it is myself without hovering over and
             waiting for the wee pop up to tell me!" So a card picture is no
             longer always the finished blocks - it can be a single icon she has
             to FIND, which needs its own alt text and a caption saying what it
             is. Showing her which icon to look for is not giving her the answer
             (C-04); building the program around it is still hers. */
          (r.img ? '<figure class="rung-fig"><img class="rung-img' + (r.imgSmall ? ' rung-img-sm' : '') +
            '" src="' + esc(asset(r.img)) + '" alt="' + esc(r.imgAlt || 'The blocks for this rung') + '">' +
            (r.imgCap ? '<figcaption>' + esc(r.imgCap) + '</figcaption>' : '') + '</figure>' : '') +
          stepList(r.stepsLead, r.steps, 'rung-steps') +
          (r.note ? '<p class="rung-note">' + esc(r.note) + '</p>' : '') +
          (r.testSteps && r.testSteps.length
            ? '<div class="rung-test"><p class="rung-test-head">&#128293; <b>' +
              (r.part ? '&#9314; Prove it' : 'The real test') + '</b>' +
              (r.testLead ? ' &mdash; ' + esc(r.testLead) : ':') + '</p>' +
              '<ol class="rung-proof">' + r.testSteps.map(function (s) {
                return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>'
            : '<div class="rung-test"><p>&#128293; <b>' + (r.part ? '&#9314; Prove it &mdash; the real test:' : 'The real test:') + '</b> ' + esc(r.test || 'Flash it to the device and make it happen for real.') + '</p></div>') +
          /* C-04, approved 2 Aug 2026: the finished-blocks picture used to sit
             on the card, above a hint that charged 2 XP for less
             than the picture gave away free - so the rung taught copying, not
             debugging. The picture now lives INSIDE the hint, which is what
             makes the hint worth its price. Cards that teach by example (L2
             rung 2, L3 rung 1) keep theirs on the card via `img`. */
          '<div class="rung-hint" hidden><p>&#128161; ' + esc(r.hint || '') + '</p>' +
          (r.hintImg ? '<img class="rung-img" src="' + esc(asset(r.hintImg)) + '" alt="The finished blocks for this rung">' : '') +
          '</div>' +
          '<div class="rung-actions">' +
          '<button class="primary-btn rung-worked" type="button">It worked! &#9889;</button>' +
          (r.hint && !hintUsed ? '<button class="ghost-btn rung-hint-btn" type="button">Debug Hint (costs 2 XP)</button>' : '') +
          filmBtn() +
          '</div></div>');
        host.innerHTML = '';
        host.appendChild(c);
        sayStage(stage('rung'), solo);
        clearTop(c);
        /* DFM 143's letter: the two screens straight after the film open it at
           the BEGINNING, because a pupil who mis-clicked "Done watching" may
           have seen none of it. On a ladder with an unplugged rung (L2) that
           second screen is the unplugged card, which already opens at 0; on a
           ladder without one (L3) it is rung 1, so rung 1 opens at 0 too. */
        wireFilmBtn(c, (idx === 0 && !cfg.unplugged) ? 0 : undefined);
        wirePart(c, r.part);
        if (hintUsed) { c.querySelector('.rung-hint').hidden = false; }
        var hb = c.querySelector('.rung-hint-btn');
        /* DFM 104, L3 pre-sit review: these two were bare onclicks. Clearing a
           rung renders the NEXT rung's identical button in the same spot under
           her finger, so a double-click cleared two rungs at once. */
        if (hb) App.armButton(hb, function () {
          hinted.push(String(r.id));
          saveLadder();
          c.querySelector('.rung-hint').hidden = false;
          hb.remove();
        });
        App.armButton(c.querySelector('.rung-worked'), function () {
          done.push(String(r.id));
          saveLadder();
          /* "signal locked in" is Lesson 2's Signal Relay fiction and was leaking
             into every ladder lesson. Content may name its own (DFM 25). */
          App.toast(cfg.clearToast || 'Rung cleared &mdash; signal locked in.');
          idx++;
          /* the next card's ladder plays the landing flash on the rung she just
             cleared, then the flag is dropped so it fires exactly once */
          justCleared = String(r.id);
          showRung();
          justCleared = null;
          if (skinned) {
            var card = host.querySelector('.ladder-card');
            var dig = host.querySelector('.led-cleared');
            if (card) { card.classList.add('rung-won'); }
            if (dig) { dig.classList.add('rolling'); }
          }
        });
      }

      function stretchOrFinish() {
        pausePart();
        if (!cfg.stretch || stretchDone) { finishLadder(); return; }
        var s = cfg.stretch;
        var doneLbl = (solo && s.soloDoneLabel) || s.doneLabel;
        var c = el('<div class="card ladder-card">' +
          ledStrip('\u2605', done.length) +
          '<span class="intro-kicker">' + esc(s.title || 'Stretch') + '</span>' +
          ladderSvg() +
          '<h2 class="rung-target">' + esc(s.target) + '</h2>' +
          (s.img ? '<img class="rung-img" src="' + esc(asset(s.img)) + '" alt="Stretch blocks">' : '') +
          stepList(s.stepsLead, s.steps, 'rung-steps') +
          (s.note ? '<p class="rung-note">' + esc(s.note) + '</p>' : '') +
          (s.testSteps && s.testSteps.length
            ? '<div class="rung-test"><p class="rung-test-head">&#128293; <b>The real test</b>' +
              (s.testLead ? ' &mdash; ' + esc(s.testLead) : ':') + '</p><ol class="rung-proof">' +
              s.testSteps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>'
            : (s.test ? '<div class="rung-test"><p>&#128293; <b>The real test:</b> ' + esc(s.test) + '</p></div>' : '')) +
          '<div class="rung-actions">' +
          '<button class="primary-btn" type="button">We built it! &#11088;</button>' +
          '<button class="ghost-btn" type="button">Finish the ladder without it</button>' +
          filmBtn() +
          '</div></div>');
        /* V102: the lesson names the button (doneLabel; soloDoneLabel on a catch-up, where she built it alone) */
        if (doneLbl) c.querySelector('.rung-actions .primary-btn').textContent = doneLbl;
        host.innerHTML = '';
        host.appendChild(c);
        wireFilmBtn(c);
        sayStage(stage('stretch'), solo);
        clearTop(c);
        /* same guard as the rung buttons: this card replaces the one she just
           pressed, and both of these end the ladder */
        var btns = c.querySelectorAll('button');
        App.armButton(btns[0], function () { stretchDone = true; saveLadder(); finishLadder(); });
        App.armButton(btns[1], function () { finishLadder(); });
      }

      function finishLadder() {
        var clean = 0;
        rungs.forEach(function (r) {
          if (done.indexOf(String(r.id)) !== -1 && hinted.indexOf(String(r.id)) === -1) clean++;
        });
        var cleared = done.length;
        var xp = 7 + clean * 5 + (cleared - clean) * 3 + (stretchDone ? 5 : 0);
        var badge = Object.assign({}, ctx.chunk.badge, { xp: xp });
        var detail = 'ladder=' + cleared + '/' + rungs.length + (stretchDone ? '+s' : '');
        ctx.awardBadge(badge, detail).then(function () { ctx.next(); });
      }
    }
  };

  /* ================= parsons (distractor-free ordering, exit part 2) =======
     Tap-to-build: blocks are AUTHORED scrambled; the answer key is the
     lexicographic index of the correct permutation, judged via the ordinary
     markItem path - since rule 97 that is local and instant when the lesson's
     keys arrived at open, with the apiMark round trip as the fallback. One
     attempt, honest feedback, correct order revealed after, result recorded
     as a detail key (never blocks completion). */
  function permIndex(perm) {
    var n = perm.length, idx = 0, used = [];
    for (var i = 0; i < n; i++) {
      var smaller = 0;
      for (var j = 0; j < perm[i]; j++) if (used.indexOf(j) === -1) smaller++;
      var f = 1;
      for (var k = 2; k <= n - 1 - i; k++) f *= k;
      idx += smaller * f;
      used.push(perm[i]);
    }
    return idx;
  }
  function permFromIndex(idx, n) {
    var pool = [], out = [];
    for (var i = 0; i < n; i++) pool.push(i);
    for (var p = n - 1; p >= 1; p--) {
      var f = 1;
      for (var k = 2; k <= p; k++) f *= k;
      var d = Math.floor(idx / f);
      idx = idx % f;
      out.push(pool.splice(d, 1)[0]);
    }
    out.push(pool[0]);
    return out;
  }

  Engines.parsons = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var it = cfg.item;
      /* DAMIEN, 10 Aug 2026 (DFM 186), on Lesson 3's build-the-scoreboard card:
         "even though they are presented with 4 lines, they are actually 2
         separate code blocks, one forever and the other the input, but the end
         result looks like one continuous program that shows no reflection of the
         2 different blocks. How can we fix this?"
         He is right, and the card was already saying so in words: its own
         explanation reads "Two stacks, two shapes of code" while the screen
         numbered them 1-4 as one program. So a card can now declare its STACKS
         and the program side becomes one labelled box per stack, numbered within
         each box. The marking is untouched: the boxes are flattened in order and
         checked exactly as before, which is the same permutation the answer key
         already holds. Gated on cfg.stacks, so every other lesson's puzzle keeps
         the single column it has today, markup for markup. */
      var STACKS = (cfg.stacks && cfg.stacks.length) ? cfg.stacks : null;
      /* A PROGRAM WITH INDENTATION IN IT HAS TO SHOW ITS INDENTATION (26 Aug
         2026). HTML collapses leading spaces, so a block reading four spaces
         then `print(song)` drew flush left — and the card that then told a pupil
         the four spaces are what put the line inside the loop would have been
         pointing at something she could not see (rule 35). Config-gated: a
         puzzle that does not ask for `pre` renders exactly the markup every
         signed-off lesson's puzzle renders today. */
      var PRE = cfg.pre ? ' is-pre' : '';
      /* one box per stack; single-column mode is simply one box with no ceiling */
      var boxes = STACKS ? STACKS.map(function () { return []; }) : [[]];
      var capOf = function (k) { return STACKS ? Number(STACKS[k].size) || 0 : Infinity; };
      var flat = function () { return boxes.reduce(function (a, b) { return a.concat(b); }, []); };
      var boxOf = function (si) {
        for (var k = 0; k < boxes.length; k++) if (boxes[k].indexOf(si) !== -1) return k;
        return -1;
      };
      /* A NUMBERED SEQUENCE GETS ITS OWN LINES (DFM 171). The ordering cards were
         numbering their steps inside `intro`, which the card renders as one run-on
         paragraph — the fault the rule names. `introCard` has always been able to
         draw an <ol>; the parsons card just never handed it one. */
      /* ⭐ S1 — HIS SECOND SIT, AND THE ONE THAT SHOULD HAVE BEEN IMPOSSIBLE.
         "Exit check — part 2" was hard-coded here, and it had been sitting on
         line 119 of ENGINE_STRINGS_DEBT.md marked OUTSTANDING for days. On 27
         August a NEW card — j2-03's "Training build 2" — mounted this engine,
         and the parked string walked straight onto a pupil's screen saying she
         was in an exit check when she was in a training build. We knew, and
         knowing changed nothing: the ledger was a memo no gate read. It is a
         gate now (lib/ledger.js, both walkers, ratcheted per lesson).
         The kicker is the CONTENT'S, defaulting to the chunk's own title, so a
         card can never again be labelled by whichever lesson happened to mount
         the engine first. Lesson 3's exit check names its own kicker, so it
         renders exactly the words it renders today. */
      introCard(host, { kicker: cfg.introKicker || chunk.title || '',
        title: cfg.title || 'Build the program',
        text: cfg.intro || '', steps: cfg.steps || null, after: cfg.introAfter || null },
        cfg.readyLabel || 'Ready', build);

      function build() {
        /* V103 (29 Nov live walk, J1 L5 Part 2): Show me still said "1. Click Ready." over the blocks.
           Every build-it puzzle's first step is that click, so the build keeps the steps from the second on. */
        var later = function (a) { return (a && a.length > 1) ? a.slice(1) : null; };
        sayStage({ job: cfg.job, soloJob: cfg.soloJob, showMe: later(cfg.showMe), soloShowMe: later(cfg.soloShowMe) }, !!ctx.catchup);
        /* DAMIEN, 4 Aug 2026 (DFM 151). Three faults, all his:
           - the card never said what she was being asked to DO. It showed a
             sentence, a tray of blocks and an unexplained gesture: three
             fragments she had to join up herself. The target is now woven INTO
             the instruction ("in the order that makes this happen:"), which is
             what he meant by "incorporate the existing text to explain what
             they'd be building".
           - the how-to line sat UNDERNEATH the blocks, so it was read after she
             had already tried. It is above them now, and it is not small print.
           - "Tap a block to add it" used the banned word (DFM 150), and he
             expected to DRAG. Dragging is built; clicking still works. */
        var howMany = it.blocks.length;
        /* CONTENT OWNS THESE TWO SENTENCES NOW (S1's ledger sweep). They named
           "blocks" while both L3 lessons call them LINES on every other surface,
           and they named "Your program" while the tray beside them is whatever
           `trayLabel` says — two more places for one screen to call one thing
           two names, which is the fault `trayLabel` was added to close. The
           count is TEMPLATED as {n} and never typed twice (DFM's numeral-tie
           law, J5: compute the count or template it, never author it). Both
           defaults are the shipped wording, so a lesson that names neither
           renders exactly as it does today. */
        /* THE LESSON'S SENTENCE IS ESCAPED; THE SHIPPED DEFAULT IS NOT. The
           same rule PairKit already uses for its own first-meeting wordings: a
           lesson may never put markup on a pupil's screen, and the default —
           which carries its own entities and its own <b> — renders exactly the
           markup every signed-off puzzle renders today (DFM 176). `**bold**`
           is the authoring form for a lesson that wants emphasis. */
        var own = function (v, dflt) {
          return v == null ? String(dflt) : fmtBold(String(v));
        };
        var fillN = function (t) { return String(t).replace(/\{n\}/g, String(howMany)); };
        var goalLine = STACKS
          ? fillN(own(cfg.goalLineStacks, 'Build the program yourself with all {n} blocks. It does two jobs.' +
            ' Make <b>one stack of blocks for each job</b>, in its own box:'))
          : fillN(own(cfg.goalLine, 'Your challenge: build the program yourself. Move all {n}' +
            ' blocks across into <em>Your program</em>, and put them in the order that makes this happen:'));
        /* the same sweep: content owns the how-to line, and the default is the
           shipped sentence word for word so no locked puzzle moves (DFM 176) */
        var howLine = STACKS
          ? own(cfg.howLineStacks, '<b>How to build it:</b> drag each block into the right job &mdash; or click it to drop it into ' +
            'the first empty space. Drag blocks up and down inside a job, and drag one back to <b>Blocks</b> ' +
            'to take it out again.')
          : own(cfg.howLine, '<b>How to build it:</b> drag a block from <b>Blocks</b> across into ' +
            '<b>Your program</b> &mdash; or just click it, if you prefer. Drag the blocks up and down to change ' +
            'the order, and drag one back to <b>Blocks</b> to take it out again.');
        var progSide = STACKS
          ? '<div class="parsons-prog is-stacked"><h3>Your program</h3>' +
            STACKS.map(function (st, k) {
              return '<div class="pp-box" data-box="' + k + '">' +
                '<h4 class="pp-box-label">' + esc(st.label || ('Job ' + (k + 1))) + '</h4>' +
                '<ol class="pp-list" data-box="' + k + '"></ol></div>';
            }).join('') + '</div>'
          : '<div class="parsons-prog"><h3>Your program</h3><ol class="pp-list"></ol></div>';
        var c = el('<div class="card parsons-card">' +
          '<h2 class="parsons-goal">' + goalLine + '</h2>' +
          '<p class="parsons-target">&#127919; ' + esc(it.prompt) + '</p>' +
          '<p class="parsons-how">' + howLine + '</p>' +
          '<div class="parsons-cols">' +
          /* THE TRAY HAS A NAME THE CONTENT OWNS (28 Aug 2026). It was hard-coded
             to "Blocks" while both L3 lessons call them LINES on every other
             surface, so the take-back button offered to send a line back to a place
             the screen did not name — the separated read's finding, and the same
             word that once had the walker pressing "Take it back to the bLOCKs".
             The default is what shipped, so no locked lesson moves (DFM 221). */
          '<div class="parsons-tray"><h3>' + esc(cfg.trayLabel || 'Blocks') + '</h3><div class="pt-list"></div></div>' +
          progSide +
          '</div>' +
          /* DFM 204, same family: born disabled with nothing saying why. */
          '<p class="case-locked-note parsons-locked-note">' + esc(cfg.lockedNote ||
            'Move every block into Your program. Then you can click this button.') + '</p>' +
          /* THE CHECK BUTTON'S NAME IS THE CONTENT'S (29 Aug 2026, the cold
             reader's find). The help text tells her to press "Check my program"
             and the label was an engine literal, so the name she is sent to
             looking for appeared nowhere in the transcript anybody judges — the
             reader could not confirm the button exists, and neither could a
             machine. The default is the shipped wording, so no locked puzzle
             moves (DFM 176). */
          '<button class="primary-btn parsons-check" type="button" disabled>' +
          esc(cfg.checkLabel || 'Check my program') + '</button>' +
          '<div class="q-feedback" hidden></div></div>');
        host.appendChild(c);
        /* V108 (1 Dec live walk, L5-W5/S2): with keepPrompt, Show me keeps the description in view
           above the ringed block, and an empty how-to line takes no room */
        if (cfg.keepPrompt) {
          c.classList.add('keep-prompt');
          var howEl = c.querySelector('.parsons-how');
          if (howEl && !howEl.textContent.trim()) howEl.hidden = true;
        }
        var tray = c.querySelector('.pt-list');
        var progLists = Array.prototype.slice.call(c.querySelectorAll('.pp-list'));
        var prog = progLists[0];   /* single-column mode: the one and only list */
        /* The drop ZONES are the whole Blocks / Your program panels, not the
           inner lists. Hit-testing the lists made the target only as tall as the
           blocks already in it, so a drop onto the visible empty space of a
           panel did nothing - and the highlight classes went on the lists while
           the CSS styles the panels, so nothing lit up either. His standing drag
           rule: the whole thing you can see is the target. */
        var trayZone = c.querySelector('.parsons-tray'), progZone = c.querySelector('.parsons-prog');
        var checkBtn = c.querySelector('.parsons-check');

        var locked = false;          // set once she has checked - no more moving
        var dragSi = null;           // the block being dragged, by source index

        function moveInto(si, at, k) {
          k = k || 0;
          var from = boxOf(si);
          if (from !== -1) boxes[from].splice(boxes[from].indexOf(si), 1);
          /* A FULL JOB REFUSES A FIFTH BLOCK rather than silently swapping one
             out: a block that vanished from a box she had already filled would
             be a fault she could not see (DFM 43's family). It goes back where
             it came from and the tray keeps it. */
          if (boxes[k].length >= capOf(k)) {
            if (from !== -1) boxes[from].splice(Math.min(at == null ? boxes[from].length : at, boxes[from].length), 0, si);
            render();
            return;
          }
          if (at == null || at > boxes[k].length) at = boxes[k].length;
          boxes[k].splice(at, 0, si);
          render();
        }
        function firstOpenBox() {
          for (var k = 0; k < boxes.length; k++) if (boxes[k].length < capOf(k)) return k;
          return -1;
        }
        function takeOut(si) {
          var k = boxOf(si);
          if (k !== -1) { boxes[k].splice(boxes[k].indexOf(si), 1); render(); }
        }
        /* where would a drop at this pointer position land? Measured against the
           MIDPOINT of each placed block, so the whole block is a target rather
           than a thin seam between two of them. */
        function dropIndexAt(clientY, listEl) {
          var lis = Array.prototype.slice.call((listEl || prog).querySelectorAll('li:not(.pp-empty)'));
          for (var i = 0; i < lis.length; i++) {
            var r = lis[i].getBoundingClientRect();
            if (clientY < r.top + r.height / 2) return i;
          }
          return lis.length;
        }
        function clearMarks() {
          c.querySelectorAll('.pp-list li').forEach(function (li) { li.classList.remove('drop-before', 'drop-after'); });
          /* (the pp-empty placeholder never carries a mark - it is not a slot) */
          progZone.classList.remove('drop-empty');
          c.querySelectorAll('.pp-box').forEach(function (b) { b.classList.remove('drop-empty', 'drop-full'); });
          trayZone.classList.remove('drop-back');
        }

        /* POINTER-based drag, not HTML5 drag-and-drop. Two reasons, and the
           second is the one that decided it: HTML5 DnD cannot be driven by
           synthetic mouse input, so neither I nor a harness could ever prove it
           works - and a gesture I cannot test is a gesture I should not ship
           (DFM 146b). Pointer events also give a ghost that tracks the cursor
           with no transition, which is the lag-free feel his drag rule asks for.
           A press that never moves is still a CLICK, so both gestures work. */
        /* DFM 272's config gate, default = the shipped behaviour, so every
           signed-off lesson using this engine renders and behaves exactly as it
           did until he says the word (DFM 221). */
        var clickEjects = cfg.trayClickEject !== false;
        /* ONE default, in one place (DFM 144): the parsons tray and the pyrun tray
           are the same button to a pupil, so they cannot drift apart in the source. */
        var takeBackLabel = String(cfg.takeBackLabel || PY_SAY.takeBack);

        var ghost = null;
        var suppressClick = false;   // set by a completed drag, eaten by its own click
        var dragEndAt = 0;           // ...and only within a moment of that drag (see the click handler)

        function makeGhost(node, x, y) {
          var r = node.getBoundingClientRect();
          var g = node.cloneNode(true);
          g.className = 'parsons-block parsons-ghost';
          g.setAttribute('data-drag-ghost', '');
          g.style.width = r.width + 'px';
          g.style.height = r.height + 'px';
          g.dataset.dx = String(r.left - x);
          g.dataset.dy = String(r.top - y);
          document.body.appendChild(g);
          moveGhost(g, x, y);
          return g;
        }
        function moveGhost(g, x, y) {
          g.style.transform = 'translate(' + (x + Number(g.dataset.dx)) + 'px,' + (y + Number(g.dataset.dy)) + 'px)';
        }
        /* ---- THE GEOMETRY IS READ ONCE, WHEN THE GESTURE STARTS ------------
           His 27 Aug 2026 find: this was the laggy one. `showDropTarget` ran on
           EVERY pointermove and, on every one of them, cleared and rebuilt the
           marker and read a fresh rect for each box and each placed row — a
           forced layout per block per mouse movement. Nothing moves under a
           dragged ghost, so all of it is read once here and answered from the
           cache for the rest of the gesture; the marker is then written ONLY
           when the target it points at actually changes. Measured, both ways, by
           `qa-drag-smooth` against the engine he sat. */
        var geo = null, raf = 0, ptrX = 0, ptrY = 0, lastTarget = '';
        function inRect(r, x, y) {
          return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        }
        function midsOf(listEl) {
          var out = [];
          if (!listEl) return out;
          Array.prototype.slice.call(listEl.querySelectorAll('li:not(.pp-empty)')).forEach(function (li) {
            var b = li.getBoundingClientRect();
            out.push(b.top + b.height / 2);
          });
          return out;
        }
        function snapGeometry() {
          var g = {
            tray: trayZone.getBoundingClientRect(),
            prog: progZone.getBoundingClientRect(),
            boxes: []
          };
          if (STACKS) {
            Array.prototype.slice.call(c.querySelectorAll('.pp-box')).forEach(function (b) {
              var k = Number(b.getAttribute('data-box'));
              var listEl = b.querySelector('.pp-list');
              g.boxes.push({ k: k, el: b, rect: b.getBoundingClientRect(), list: listEl, mids: midsOf(listEl) });
            });
          } else {
            g.boxes.push({ k: 0, el: progZone, rect: g.prog, list: prog, mids: midsOf(prog) });
          }
          return g;
        }
        function indexFromMids(mids, y) {
          for (var i = 0; i < mids.length; i++) if (y < mids[i]) return i;
          return mids.length;
        }
        function inside(el, x, y) {
          var r = el.getBoundingClientRect();
          return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        }
        /* which job is the pointer over? The whole labelled BOX is the target,
           not its inner list - his standing drag rule (DFM feedback_drag_quality:
           "drop on the WHOLE picture"), which is why single-column mode hit-tests
           the panel rather than the <ol> too. Answered from the cache during a
           drag; the live read stays for the paths that are not one. */
        function boxAt(x, y, g) {
          var hit = -1;
          if (g) {
            g.boxes.forEach(function (b) { if (inRect(b.rect, x, y)) hit = b.k; });
            return hit;
          }
          c.querySelectorAll('.pp-box').forEach(function (b) {
            if (inside(b, x, y)) hit = Number(b.getAttribute('data-box'));
          });
          return hit;
        }
        /* where the drop would land, as a value that can be COMPARED — so the
           marker is only written when it changes */
        function targetAt(x, y, g) {
          if (STACKS) {
            var k = boxAt(x, y, g);
            if (k !== -1) {
              var b = g.boxes.filter(function (bb) { return bb.k === k; })[0];
              if (!b) return { kind: 'none' };
              if (boxes[k].length >= capOf(k) && boxOf(dragSi) !== k) return { kind: 'full', k: k };
              if (!b.mids.length) return { kind: 'empty', k: k };
              return { kind: 'at', k: k, at: indexFromMids(b.mids, y) };
            }
          } else if (inRect(g.prog, x, y)) {
            var mids = g.boxes[0].mids;
            if (!mids.length) return { kind: 'empty', k: 0 };
            return { kind: 'at', k: 0, at: indexFromMids(mids, y) };
          }
          if (inRect(g.tray, x, y) && boxOf(dragSi) !== -1) return { kind: 'back' };
          return { kind: 'none' };
        }
        function drawTarget(t, g) {
          clearMarks();
          if (t.kind === 'full') {
            var bf = g.boxes.filter(function (b) { return b.k === t.k; })[0];
            if (bf) bf.el.classList.add('drop-full');
            return;
          }
          if (t.kind === 'empty') {
            var be = g.boxes.filter(function (b) { return b.k === t.k; })[0];
            if (be) (STACKS ? be.el : progZone).classList.add('drop-empty');
            return;
          }
          if (t.kind === 'at') {
            var ba = g.boxes.filter(function (b) { return b.k === t.k; })[0];
            if (!ba) return;
            var kl = ba.list.querySelectorAll('li:not(.pp-empty)');
            if (!kl.length) return;
            if (t.at >= kl.length) kl[kl.length - 1].classList.add('drop-after');
            else kl[t.at].classList.add('drop-before');
            return;
          }
          if (t.kind === 'back') trayZone.classList.add('drop-back');
        }
        function commitDrop(si, x, y, g) {
          var k = STACKS ? boxAt(x, y, g) : (inRect(g && g.prog, x, y) || (!g && inside(progZone, x, y)) ? 0 : -1);
          if (k !== -1) {
            var cached = g && g.boxes.filter(function (b) { return b.k === k; })[0];
            var listEl = STACKS ? c.querySelector('.pp-box[data-box="' + k + '"] .pp-list') : prog;
            var at = cached ? indexFromMids(cached.mids, y) : dropIndexAt(y, listEl);
            var from = boxOf(si);
            /* dropping BELOW its own old position IN THE SAME box: the index
               shifts by one once the block is lifted out, or it lands one place
               short every time */
            if (from === k) {
              var cur = boxes[k].indexOf(si);
              if (cur !== -1 && at > cur) at -= 1;
            }
            moveInto(si, at, k);
          } else if (g ? inRect(g.tray, x, y) : inside(trayZone, x, y)) {
            takeOut(si);
          } else {
            render();            // dropped nowhere: put everything back as it was
          }
        }

        function wireDrag(node, si, isPlaced) {
          if (locked) return;
          node.addEventListener('pointerdown', function (e) {
            if (locked || (e.button !== undefined && e.button !== 0)) return;
            var sx = e.clientX, sy = e.clientY, moved = false;

            /* one write per frame, and the marker only when the target moves */
            function paint() {
              raf = 0;
              if (!ghost || !geo) return;
              moveGhost(ghost, ptrX, ptrY);
              var t = targetAt(ptrX, ptrY, geo);
              var key = t.kind + ':' + (t.k == null ? '' : t.k) + ':' + (t.at == null ? '' : t.at);
              if (key === lastTarget) return;
              lastTarget = key;
              drawTarget(t, geo);
            }
            /* THE GESTURE IS DragKit's (Orla's photo, 7 Oct 2026): it ends exactly
               once however it ends, and only a real release drops. */
            var gest = DragKit.start(node, e, {
              move: function (ev) {
                if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return false;
                if (!moved) {
                  moved = true; dragSi = si;
                  node.classList.add('dragging');
                  /* picked up where she PRESSED, so the copy sits under the
                     pointer exactly where she took hold of it */
                  ghost = makeGhost(node, sx, sy);
                  /* `.dragging` only changes opacity, so nothing has moved and
                     these are the rects a live read would return */
                  geo = snapGeometry();
                  lastTarget = '';
                }
                ev.preventDefault();
                ptrX = ev.clientX; ptrY = ev.clientY;
                if (!raf) raf = requestAnimationFrame(paint);
                return true;
              },
              /* the page scrolled under the drag: the cached zones moved with it */
              scroll: function () {
                if (!moved) return;
                geo = snapGeometry();
                lastTarget = '';
                if (!raf) raf = requestAnimationFrame(paint);
              },
              end: function (released, x, y) {
                if (raf) { cancelAnimationFrame(raf); raf = 0; }
                if (ghost) { ghost.remove(); ghost = null; }
                node.classList.remove('dragging');
                clearMarks();
                lastTarget = '';
                var g = geo; geo = null;
                /* A drag ends here. A press that never moved is left to the CLICK
                   handler below, so that keyboard activation (Enter or Space fires
                   click with no pointer events at all) keeps working - handling it
                   here instead locked out anyone not using a mouse. A drag that
                   ended WITHOUT a release drops nothing: the line stays where it
                   was. */
                if (moved && released) { suppressClick = true; dragEndAt = Date.now(); commitDrop(si, x, y, g); }
                dragSi = null;
              }
            });
            /* a fresh press: whatever click an earlier drag meant to swallow has
               gone (when the drop redraws the line, that click never arrives, and
               the flag used to eat her NEXT real click instead) */
            if (gest) suppressClick = false;
          });

          /* ENTER STAYS A DELIBERATE ACT (DFM 272). Where the body click no
             longer removes, the keyboard must still be able to: `preventDefault`
             cancels the button's own synthesised click so the block is taken out
             exactly once. */
          if (!clickEjects && isPlaced) {
            node.addEventListener('keydown', function (e) {
              if (locked || e.key !== 'Enter') return;
              e.preventDefault();
              takeOut(si);
            });
          }
          node.addEventListener('click', function () {
            if (locked) return;
            /* the tail of a drag — but only its own, a moment after it */
            if (suppressClick) { suppressClick = false; if (Date.now() - dragEndAt < 800) return; }
            /* A SINGLE CLICK NEVER DESTROYS PLACED WORK (DFM 272) — the same law
               and the same gate as the pyrun tray, because it is the same fault:
               one gesture that both builds and unbuilds. */
            if (isPlaced && !clickEjects) return;
            /* click-to-add drops into the first job with a space, box one first -
               which is also the order a keyboard user meets them in */
            if (isPlaced) takeOut(si);
            else { var k = firstOpenBox(); if (k !== -1) moveInto(si, null, k); }
          });
        }

        /* V103 (29 Nov live walk, J1 L4 at a school PC): each block she clicked left the Blocks
           panel, the panel shrank, and the next click landed on whatever slid up under the cursor
           (the locked note, the panel's empty foot). The panel now keeps the height it had while
           it held every block, so nothing moves under her mouse. Taken before a render clears it
           too, in case the panel was hidden when it was first drawn. */
        function holdTray() {
          if (trayZone.dataset.held || !trayZone.offsetHeight || !tray.querySelector('.parsons-block')) return;
          trayZone.style.minHeight = trayZone.offsetHeight + 'px';
          trayZone.dataset.held = '1';
        }
        function render() {
          holdTray();
          tray.innerHTML = '';
          progLists.forEach(function (l) { l.innerHTML = ''; });
          it.blocks.forEach(function (b, si) {
            if (boxOf(si) !== -1) return;
            var n = el('<button class="parsons-block' + PRE + '" type="button" draggable="false">' + esc(b) + '</button>');
            wireDrag(n, si, false);
            tray.appendChild(n);
          });
          if (!tray.children.length) {
            tray.appendChild(el('<p class="pt-empty">All of them are in your program.</p>'));
          }
          holdTray();
          /* DAMIEN, 8 Aug 2026: the numbers wandered left and right as blocks were
             added. Cause: .pp-list is a FLEX container, and a browser's automatic
             list marker (::marker) is not reliably positioned on a flex item - so
             "1." and "2." sat at different x. The number is now a real element in
             a fixed-width right-aligned column, which pins it exactly AND makes
             the alignment measurable, so a harness can hold it there. */
          /* numbering restarts INSIDE each job. Running 1-4 straight down two
             stacks is the very thing he caught: it draws one program where the
             micro:bit really has two. */
          boxes.forEach(function (list, k) {
            var listEl = progLists[k];
            list.forEach(function (si, i) {
              var n = el('<li><span class="pp-num">' + (i + 1) + '.</span>' +
                '<button class="parsons-block placed' + PRE + '" type="button" draggable="false">' + esc(it.blocks[si]) + '</button></li>');
              wireDrag(n.querySelector('button'), si, true);
              /* the labelled way back, a SIBLING of the block (DFM 272 + 267f) */
              if (!clickEjects && !locked) {
                var tb = el('<button class="ghost-btn take-back" type="button" aria-label="' +
                  esc(takeBackLabel + ': ' + String(it.blocks[si])) + '">' + esc(takeBackLabel) + '</button>');
                tb.addEventListener('click', function (e) { e.stopPropagation(); if (!locked) takeOut(si); });
                n.appendChild(tb);
              }
              listEl.appendChild(n);
            });
            if (!list.length) {
              /* the empty program names the tray's own thing (J2 L4 walk, 26 Nov 2026):
                 a lesson whose tray is "The lines" must not be told to drag a block.
                 The default is the shipped wording, so no locked puzzle moves. */
              listEl.appendChild(cfg.emptyNote != null ? el('<li class="pp-empty">' + esc(cfg.emptyNote) + '</li>') :
                el('<li class="pp-empty">Nothing here yet &mdash; drag or click a block across.</li>'));
            }
          });
          checkBtn.disabled = flat().length !== it.blocks.length;
          /* 25 Nov live walk (J1 L4 + L5): the "then this button wakes up" note
             stayed under an awake button. It speaks only while the button sleeps. */
          var pln = c.querySelector('.parsons-locked-note');
          if (pln) pln.hidden = !checkBtn.disabled;
        }
        render();

        checkBtn.onclick = function () {
          checkBtn.disabled = true;
          locked = true;
          c.querySelectorAll('.parsons-block').forEach(function (b) { b.disabled = true; });
          /* 25 Nov live walk (J1 L3): once marked, "Put this block back" did nothing
             but still looked live. The answer is in, so the way back goes. */
          c.querySelectorAll('.take-back').forEach(function (b) { b.remove(); });
          /* the boxes are flattened in order, job one then job two, and marked
             exactly as a single column always was - so the answer key is
             untouched by this whole change */
          ctx.markItem(it.id, permIndex(flat())).then(function (r) {
            var fb = c.querySelector('.q-feedback');
            fb.hidden = false;
            if (!r || !r.ok) {
              fb.className = 'q-feedback neutral';
              fb.innerHTML = '<p>Hmm &mdash; could not check that one. Moving on.</p><button class="primary-btn" type="button">Continue</button>';
            } else if (r.correct) {
              fb.className = 'q-feedback good';
              fb.innerHTML = '<p class="q-verdict">' + esc(cfg.doneText || 'Correct \u2014 that program does exactly what the mission asked.') + '</p>' +
                (r.explain ? '<p class="q-explain">' + esc(r.explain) + '</p>' : '') +
                '<button class="primary-btn" type="button">Continue</button>';
            } else {
              var order = permFromIndex(Number(r.correctIdx), it.blocks.length);
              /* THE ANSWER IS SHOWN IN THE SAME TWO BOXES SHE BUILT IN. Printing
                 the working order as one flat 1-4 list would teach, at the exact
                 moment she is most likely to believe it, the very falsehood this
                 fix exists to kill (DFM 186). */
              var answerHtml;
              if (STACKS) {
                var cut = 0;
                answerHtml = STACKS.map(function (st, k) {
                  var size = Number(st.size) || 0;
                  var slice = order.slice(cut, cut + size);
                  cut += size;
                  return '<div class="pa-box"><h4 class="pp-box-label">' + esc(st.label || ('Job ' + (k + 1))) + '</h4>' +
                    '<ol class="parsons-answer">' + slice.map(function (si) { return '<li>' + esc(it.blocks[si]) + '</li>'; }).join('') + '</ol></div>';
                }).join('');
              } else {
                /* the working order keeps its pushed-in lines pushed in (J2 L4 walk,
                   26 Nov): its own explanation says "pushed in under it", so a list
                   that flattened the four spaces taught the opposite. Opt-in with
                   the blocks' own `pre`, so every other puzzle is untouched. */
                answerHtml = '<ol class="parsons-answer' + PRE + '">' +
                  order.map(function (si) { return '<li>' + esc(it.blocks[si]) + '</li>'; }).join('') + '</ol>';
              }
              fb.className = 'q-feedback bad';
              fb.innerHTML = '<p class="q-verdict">Not quite &mdash; here is the working order:</p>' +
                answerHtml +
                (r.explain ? '<p class="q-explain">' + esc(r.explain) + '</p>' : '') +
                '<button class="primary-btn" type="button">Continue</button>';
            }
            if (!ctx.review && r && r.ok) ctx.saveEvent({ detail: 'ep=' + (r.correct ? 1 : 0) });
            /* V108 (L5-E1): with keepResult the results card can show this part too, so the
               verdict and the right order are kept for it (and in the draft, for a reload) */
            if (cfg.keepResult && !ctx.review && r && r.ok) {
              var keepOrder = r.correct ? [] : permFromIndex(Number(r.correctIdx), it.blocks.length).map(function (si) { return String(it.blocks[si]); });
              App.state._exitP = { ok: r.correct ? 1 : 0, ans: keepOrder };
              App.state.draft = App.state.draft || {};
              App.state.draft.exitP = App.state._exitP;
              if (ctx.saveDraft) ctx.saveDraft(App.state.draft);
            }
            /* V102 (29 Nov live walk, J1 L2): once marked, the job line still said to put the blocks in order */
            sayStage(cfg.after, !!ctx.catchup);
            fb.querySelector('button').onclick = function () { ctx.next(); };
            fb.querySelector('button').focus();
          });
        };
      }
    }
  };

  /* Pupil-facing fallbacks for the two Python engines. A lesson is REQUIRED to
     supply every one of these and qa-pyrun fails the build if it does not —
     these exist only so that a missing key can never render a mute control or
     an empty box where an explanation belongs (DFM 205's law, DFM 42's family).
     They are engine literals, which is exactly why they must never be the thing
     a pupil reads (DFM 192g); the harness proves they are not. */
  var PY_SAY = {
    pickBlockSay: 'Click a block on the left to start.',
    pickPythonSay: 'Now click the Python line you think does the same job.',
    wrongSay: 'Not a pair. Both go back — look at them again and try another one.',
    rightSay: 'That is a pair. Both are locked in.',
    lockedNote: 'Move at least one line into Your program. Then you can click this button.',
    /* S2(b), his second J2 L3 sit. A program holding two real input() lines
       died on a spliced line, and the checklist reported ALL THREE jobs "NOT
       WORKING YET" — including "Your bot asks two questions", which was TRUE.
       The probes never ran, because the probe pass dies on the same line the
       live run died on; so the card was not reporting a result, it was
       reporting the absence of one, in the words of a failure. A screen that
       blames a pupil for something it did not measure is rule 35's family at
       its worst. Nothing is claimed now: the run stopped, and the console says
       why. */
    runDiedSay: 'Your program stopped before it could be checked — read the console.',
    notCheckedLabel: 'not checked',
    blankEmptySay: 'One of the boxes is still empty. Type something into it, then run it again.',
    trayEmpty: 'Every line is in your program.',
    progEmpty: 'Nothing here yet — drag or click a line across.',
    matchedSay: 'The console said exactly what the target asked for.',
    notYetSay: 'The console did not say what the target asked for. Read what it really printed, change your program, and run it again.',
    /* HIS CLASS, 8 Oct 2026 (J2 L3, the colour card). A program that ran CLEAN
       but never printed an answer she typed was told "read the console" — and
       the console held no error to read. That state gets its own sentence:
       check.repliesSay on the build, then cfg.repliesSay, then this. */
    repliesSay: 'Your program ran to the end, but it did not print an answer you typed. Find the line that is meant to print your answer: the box name on that line must be outside the speech marks. Then look at every line after the input( ) line. A line that starts with that same box name and an = sign puts new words into the box and replaces your answer, so take that line out.',
    takeBack: 'Put this line back'
  };
  /* A BUILD MAY NARROW ITS LESSON'S ERROR WORDS (V92, J3 L2 live walk, 26 Nov 2026).
     The lesson's words cover every build in the part, so build 3 (one words gap)
     read "A number gap takes digits only" with no number gap on screen. A build's
     own errorWords key wins over the part's; every other key is the part's. */
  function pyErrWords(cfg, b) {
    var w = {}, k, src = cfg.errorWords || {}, own = (b && b.errorWords) || {};
    for (k in src) if (Object.prototype.hasOwnProperty.call(src, k)) w[k] = src[k];
    for (k in own) if (Object.prototype.hasOwnProperty.call(own, k)) w[k] = own[k];
    return w;
  }

  /* ================= snap — MATCH A BLOCK TO ITS PYTHON TWIN ================
     J2 Lesson 2, Phase 1 (runner spec §C). She taps a Scratch block she can
     read, then taps the Python line she believes is its twin. Right: they snap
     together and both leave the tray. Wrong: BOTH flash and bounce back, and
     nothing is revealed and nothing is named — the Isotope-Snap pattern, rebuilt
     small inside the platform.

     GENUINE CONSEQUENCE (feedback_genuine_consequence): no auto-correct, no
     telegraphing, no "not that one — try the third". The Python side is shuffled
     at mount, so a pupil who learns the order learns nothing.

     EVERY BLOCK IS GLOSSED AT FIRST MEETING (spec §C, his K4 taper): this
     cohort's Scratch is shaky and untrusted, so the picture on the card carries
     one plain line saying what the block does. Reading the blocks is TAUGHT in
     place, on the card, rather than assumed. */
  Engines.snap = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      introCard(host, {
        kicker: cfg.kicker, title: cfg.title, text: cfg.intro || '',
        steps: cfg.steps, stepsClass: 'snap-intro-steps'
      }, cfg.beginLabel || 'Open the desk', build);

      function build() {
        var pairs = cfg.pairs || [];
        var pys = cfg.pythons || [];
        /* the Python side is shuffled; the BLOCK side keeps its authored order,
           because the blocks are a taught sequence and the gloss on each one is
           written to be met in that order */
        var order = pys.map(function (_, i) { return i; });
        for (var i = order.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t;
        }
        var solved = {}, firstTry = 0, tries = {};
        var pickedBlock = null, pickedPy = null, busy = false;

        var c = el('<div class="card snap-card">' +
          '<h2 class="snap-goal">' + fmtBold(cfg.goalLine || '') + '</h2>' +
          '<p class="snap-how">' + fmtBold(cfg.howLine || '') + '</p>' +
          '<div class="snap-cols">' +
          '<div class="snap-side snap-blocks"><h3>' + esc(cfg.blocksLabel || 'The blocks') + '</h3><div class="snap-list"></div></div>' +
          /* DFM 138 (j2-02 cold read, 19 Aug 2026): `str( )` appears on this desk before
             anything explains it. `pythonNote` puts one line naming it as survivable at the
             top of the column she is actually reading, rather than a screen earlier. */
          '<div class="snap-side snap-pys"><h3>' + esc(cfg.pythonLabel || 'The Python lines') + '</h3>' +
          (cfg.pythonNote ? '<p class="snap-col-note">' + esc(cfg.pythonNote) + '</p>' : '') +
          '<div class="snap-list"></div></div>' +
          '</div>' +
          '<div class="snap-done" hidden></div>' +
          '<p class="snap-say" role="status" aria-live="polite">' + esc(cfg.pickBlockSay || PY_SAY.pickBlockSay) + '</p>' +
          '</div>');
        host.appendChild(c);
        var blockList = c.querySelector('.snap-blocks .snap-list');
        var pyList = c.querySelector('.snap-pys .snap-list');
        var say = c.querySelector('.snap-say');
        var doneBox = c.querySelector('.snap-done');

        function speak(t, kind) {
          say.textContent = String(t || '');
          say.classList.remove('is-wrong', 'is-right', 'flash');
          if (kind) say.classList.add('is-' + kind);
          void say.offsetWidth; say.classList.add('flash');
        }

        function render() {
          blockList.innerHTML = ''; pyList.innerHTML = '';
          pairs.forEach(function (p, bi) {
            if (solved[p.id]) return;
            var b = el('<button class="snap-block" type="button" data-b="' + bi + '">' +
              '<img class="snap-img" src="' + esc(asset(p.img)) + '" alt="' + esc(p.imgAlt || '') + '">' +
              '<span class="snap-gloss">' + esc(p.gloss || '') + '</span></button>');
            b.onclick = function () { onBlock(bi); };
            blockList.appendChild(b);
          });
          order.forEach(function (pi) {
            if (usedPython(pi)) return;
            var n = el('<button class="snap-py" type="button" data-p="' + pi + '"><code>' + esc(pys[pi]) + '</code></button>');
            n.onclick = function () { onPy(pi); };
            pyList.appendChild(n);
          });
          if (pickedBlock != null) {
            var sel = blockList.querySelector('[data-b="' + pickedBlock + '"]');
            if (sel) sel.classList.add('picked');
          }
          if (!blockList.children.length) finish();
        }
        function usedPython(pi) {
          return pairs.some(function (p) { return solved[p.id] && Number(p.py) === Number(pi); });
        }

        function onBlock(bi) {
          if (busy) return;
          pickedBlock = (pickedBlock === bi) ? null : bi;
          render();
          speak(pickedBlock == null ? (cfg.pickBlockSay || PY_SAY.pickBlockSay) : (cfg.pickPythonSay || PY_SAY.pickPythonSay));
        }
        function onPy(pi) {
          if (busy) return;
          if (pickedBlock == null) { speak(cfg.pickBlockFirstSay || cfg.pickBlockSay || PY_SAY.pickBlockSay); return; }
          var p = pairs[pickedBlock];
          busy = true; pickedPy = pi;
          tries[p.id] = (tries[p.id] || 0) + 1;
          ctx.markItem(p.id, pi).then(function (r) {
            var blockNode = blockList.querySelector('[data-b="' + pickedBlock + '"]');
            var pyNode = pyList.querySelector('[data-p="' + pi + '"]');
            if (r && r.ok && r.correct) {
              if (tries[p.id] === 1) firstTry++;
              if (blockNode) blockNode.classList.add('snapped');
              if (pyNode) pyNode.classList.add('snapped');
              solved[p.id] = 1; p.py = pi;
              speak(cfg.rightSay || PY_SAY.rightSay, 'right');
              setTimeout(function () { pickedBlock = null; busy = false; render(); }, 520);
            } else {
              /* BOTH bounce. Nothing is revealed, nothing is named, and the
                 block stays picked so the next tap is a real second guess. */
              if (blockNode) blockNode.classList.add('bounce');
              if (pyNode) pyNode.classList.add('bounce');
              speak(cfg.wrongSay || PY_SAY.wrongSay, 'wrong');
              setTimeout(function () {
                if (blockNode) blockNode.classList.remove('bounce');
                if (pyNode) pyNode.classList.remove('bounce');
                busy = false;
              }, 560);
            }
          });
        }

        function finish() {
          if (doneBox.hasAttribute('hidden') === false) return;
          /* ---- THE DESK ANNOUNCES ITSELF — his finding, 25 Aug 2026 --------
             Clearing the last pair used to set `hidden = false` and nothing
             else: no motion, no scroll, no change of weight. On a card as tall
             as this one the panel can appear entirely below the fold, so the
             moment the hour is built around could pass without the pupil
             seeing it happen. That is the DFM 42/146e family — a mode that
             changes announces itself on screen — applied to the one moment
             this activity exists for.
             The entrance is the badge-moment family already used elsewhere: a
             fade and a small rise, one gold border pulse, and the headline at
             card-title weight so the panel READS as an arrival rather than as
             more text. It is scrolled into view if any part of it is below the
             fold. Under prefers-reduced-motion there is no motion at all and
             the panel keeps exactly the same visual weight and the same
             scroll-into-view — reduced motion is not reduced information.
             The change is kept inside the snap card: snap is used by j2-02 and
             by nothing else (verified), so no other lesson can move. */
          doneBox.hidden = false;
          doneBox.innerHTML = '<p class="snap-verdict snap-verdict-head">' + fmtBold(cfg.doneText || '') + '</p>' +
            '<button class="primary-btn" type="button">' + esc(cfg.continueLabel || 'Continue') + '</button>';
          doneBox.classList.add('is-arriving');
          try {
            var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!reduced) {
              /* forcing layout before the class lands is what makes the
                 transition actually RUN rather than being coalesced away — the
                 fault a rendered-pixel probe catches and a source read cannot */
              void doneBox.offsetHeight;
              doneBox.classList.add('is-in');
            } else {
              doneBox.classList.add('is-in');
            }
            var r = doneBox.getBoundingClientRect();
            if (r.bottom > (window.innerHeight || 0) || r.top < 0) {
              doneBox.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
            }
          } catch (err) { doneBox.classList.add('is-in'); }
          speak(cfg.doneSay || '');
          var clean = firstTry;
          App.armButton(doneBox.querySelector('button'), function () {
            /* A STRING, NOT AN OBJECT — and it matters more than it looks.
               `finishChunk` hands its second argument straight to
               `ctx.awardBadge(badge, detail)`, which sends it to the server as
               the event's DETAIL KEY. The server grants XP only when the key is
               NEW (`detailAddsNew_`), which is the idempotency rule that stops a
               re-read paying twice. Passing `{ detail: '…' }` stringified to
               "[object Object]" — so the FIRST badge of the lesson wrote that,
               and every LATER badge in the same lesson was judged "not new" and
               ITS XP WAS SILENTLY DROPPED. Measured on the preview store, 25 Aug
               2026: j3-02's record read xp 31 (badge one, 21, plus the exit's
               flat 10) where the content promises 57 — and the badge pop had
               already told the pupil the full number. Rule 35 on her own points,
               and DFM 234's class exactly.
               It reached only `snap` and `pyrun`, the two engines written in the
               same 19 Aug round; every other finishChunk caller in this file
               already passes a string. */
            finishChunk(ctx, (chunk.id || 'snap') + '=' + clean + '/' + pairs.length,
              Math.min(Number(cfg.firstTryXp || 0) * clean, Number(cfg.firstTryXpCap || 0)));
          });
        }
        render();
      }
    }
  };

  /* ================= pyrun — BUILD IT, THEN MAKE THE CONSOLE SAY IT =========
     The card the runner spec commissions (§A/§C/§D). One engine, two very
     different jobs, because what varies between the years is the CARD and the
     cognitive frame, not the machinery:

       J2 Lesson 2, Phase 2 — one build, a tray carrying REAL SLIPS as decoys
       (no brackets, a capital S on Score, a duplicate line). She assembles the
       Python she has just learned to read, and the verifier console tells her
       what her program really did.

       J3 Lesson 2 — four builds in a ramp (exact print, two prints in order, a
       variable used twice, arithmetic in the output). Each build STATES its
       target output and she must MAKE THE CONSOLE SAY IT, typing into
       single-line blanks along the way.

     WHY THIS AND NOT AN EXTENSION OF `parsons` (a judgement call, recorded):
     the spec named parsons for Phase 2's assembly, written before this engine
     existed. Parsons is used by four lessons Damien has signed off (DFM
     176/203/218) and it LOCKS on check, which is the opposite of what a run
     card needs — a wrong program must hand the lines back and let her try
     again. Putting a retry loop, a runtime, a console and typed blanks inside
     it would have put all four locked lessons on the table for a mechanic none
     of them uses. So the assembly lives here, beside the run and the console it
     feeds, in ONE home; `parsons` is not touched by this round at all, and
     qa-j1-unchanged proves it.

     THE VERDICT IS MATCHED / NOT YET AND NEVER WHICH LINE TO FIX (spec §D).
     The console is honest about what happened; the diagnosis is hers. */
  Engines.pyrun = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var builds = cfg.builds || [];
      var at = 0, cleanFirst = 0, featureFirst = 0;
      var liveRun = null;      /* the run in flight, so leaving can abandon it */

      /* ---- THE EXTRA JOBS ZONE — DFM 265, HIS RULING, 26 Aug 2026 ---------
         His two sentences, and they are one design: "I'm not sure that we should
         offer extra XP for students who are naturally brighter, as this might
         seem unfair to a 'normal' student" and "the teacher says it's nearly
         time up and to finish — how can they leave their current task… so that
         they can still claim their badge, carry out the exit question(s) and
         completing their evaluation."
         The V54 in-chunk stretch OFFER is dead and its `stretch` field with it.
         An offer that interrupts the end of a badged chunk, promises points and
         has one way onward is the wrong shape for optional work: the promise is
         what makes leaving at time-up feel like a loss, and there was no way out
         of a half-done stretch at all.
         WHAT REPLACES IT is a zone of its own, AFTER the badge is banked, that
         pays nothing and traps nobody: a hub of jobs, and a "Finish the lesson"
         control on the hub AND inside every job, so the way out is on every
         screen she can reach. Nothing is written to her record from here — the
         chunk carries no badge, so `done` is `ctx.next()` and no more — which is
         also what makes the zone free to render LIVE in review mode (265d), so
         "come back when the lesson is finished" is true on screen rather than a
         promise.
         IT IS CONFIG-GATED, so a pyrun chunk without `extrasMode` renders
         byte-identically to the engine he has already sat (the drivecheck /
         briefing-film precedent), and qa-extras-zone proves that against the
         pre-change engine pulled out of git rather than asserting it. */
      var doneJobs = {};                 /* this sitting only — never a record */

      if (cfg.extrasMode) { hub(); return; }

      /* A RELOAD KEEPS THE BUILDS SHE HAS ALREADY MATCHED (V91, J3 L2 live walk,
         26 Nov 2026). Each build she passed moved `at` on in memory only, so a
         refresh (or a dropped connection) at build 2 of 2 sent her back to build 1
         and its intro card. Where she is now rides in her lesson draft (`pyAt`),
         with the first-try count so the bonus is not lost either. */
      /* App.state is absent where a gate mounts this engine on its own (qa-tray-order) */
      var appS = (global.App && global.App.state) || {};
      var keptAt = (!ctx.review && appS.draft && appS.draft.pyAt) || null;
      /* A MATCH IS KEPT THE MOMENT IT HAPPENS (V92, J3 L2 live walk, 26 Nov 2026).
         V91 saved `at` only when a build OPENED, so a reload after MATCHED but
         before Next build / Continue brought that build back empty — the last
         build of a part every time, since nothing opens after it. The match now
         rides in `pyAt.matched`: a reload goes on to the next build, or, after
         the last one, to a card that says it is matched and carries Continue. */
      if (keptAt && keptAt.chunk === chunk.id && Number(keptAt.at) >= 0 && Number(keptAt.at) < builds.length &&
          (Number(keptAt.at) > 0 || keptAt.matched)) {
        at = Number(keptAt.at);
        cleanFirst = Number(keptAt.clean || 0); featureFirst = Number(keptAt.feat || 0);
        if (!keptAt.matched) { startBuild(); return; }
        if (at + 1 < builds.length) { at++; startBuild(); return; }
        var lastB = builds[at] || {};
        introCard(host, {
          kicker: cfg.kicker,
          title: (lastB.tab ? String(lastB.tab) + ' — ' : '') + (cfg.matchedLabel || 'MATCHED'),
          text: cfg.keptMatchedSay || 'You have already finished this build. Click ' + (cfg.continueLabel || 'Continue') + '.'
        }, cfg.continueLabel || 'Continue', function () { at++; done(); });
        return;
      }
      /* 30 Nov live walk (F-J3L2-2, F-J3L3-5, F-J3L2-5): the job line follows her. A build with its own
         job says it when it opens; a build with doneJob says that once it works; a finished extras set
         says allDoneJob. Content-gated: a zone without these keys says exactly what it said before. */
      var bJob = false;
      function buildJob(b) { if (b && b.job) { bJob = true; sayStage(b, !!ctx.catchup); } }
      function matchedJob() { var b = builds[at]; if (b && b.doneJob) { bJob = true; sayJob(b.doneJob, b.doneShowMe || null); } }
      function hubJob(promoted) {
        if (promoted && cfg.allDoneJob) { bJob = true; sayJob(cfg.allDoneJob, cfg.allDoneShowMe || null); }
        else if (bJob) { bJob = false; sayStage(cfg, !!ctx.catchup); }
      }
      function keepMatched() {
        matchedJob();
        if (ctx.review || cfg.extrasMode || !ctx.saveDraft || !global.App || !App.state || App.state.draftUnavailable) return;
        if (App.state.lesson !== ctx.lesson) return;          /* a late save never lands in another lesson */
        var d0 = App.state.draft || {};
        d0.pyAt = { chunk: chunk.id, at: at, matched: true, clean: cleanFirst, feat: featureFirst };
        ctx.saveDraft(d0);
      }
      function keepAt() {
        if (ctx.review || cfg.extrasMode || !at || !ctx.saveDraft || !global.App || !App.state || App.state.draftUnavailable) return;
        if (App.state.lesson !== ctx.lesson) return;          /* a late save never lands in another lesson */
        var d0 = App.state.draft || {}, had = d0.pyAt || {};
        if (had.chunk === chunk.id && Number(had.at) === at) return;
        d0.pyAt = { chunk: chunk.id, at: at, clean: cleanFirst, feat: featureFirst };
        ctx.saveDraft(d0);
      }

      /* ---- A FILM AT THE POINT OF BUILDING (DFM 168, config-gated) --------
         "when a film teaches a build, the film is served in parts, at the point
         of building" — his own law from the Lesson 3 sit. This card's part is
         the one that shows the move she is about to make, so it sits ON the card
         that asks her to make it rather than eight minutes earlier. A pyrun
         chunk that names no `introVideo` renders exactly the intro card it
         rendered before, byte for byte. */
      var introFilm = cfg.introVideo
        ? '<div class="pyrun-intro-film"><video controls preload="metadata" playsinline src="' +
          esc(asset(cfg.introVideo)) + '"></video>' +
          (cfg.introVideoSay ? '<p class="pyrun-intro-film-say">' + esc(cfg.introVideoSay) + '</p>' : '') +
          '</div>'
        : '';
      /* A STAGED BUILD CARRIES ITS OWN FIRST FACE (K41b), so a generic intro
         card in front of it would be a second screen saying the same thing —
         which is the wall in miniature. The PLAN face holds the kicker, the
         title, the lead, the film and the three jobs, and it is the screen she
         lands on. */
      if ((builds[0] || {}).staged) { startBuild(); return; }
      introCard(host, {
        kicker: cfg.kicker, title: cfg.title, text: cfg.intro || '',
        steps: cfg.steps, stepsClass: 'pyrun-intro-steps', extra: introFilm
      }, cfg.beginLabel || 'Open the desk', function () { startBuild(); });

      /* THE HUB. The intro sits ABOVE the jobs, not under them: DFM 151 —
         "an instruction about HOW to interact belongs above the control, not
         below it" — and what the intro says (these pay nothing, nothing needs
         them, you can stop whenever your teacher calls time) is precisely what
         she has to know BEFORE she picks one, not after.
         In review mode the same card gains one sentence at the front, because
         a pupil who has finished the lesson is in a different situation from one
         who has just banked her badge, and the screen has to say which (DFM
         146e: a mode that changes the rules announces itself). */
      function hub() {
        host.innerHTML = '';
        var lead = (ctx.review && cfg.reviewIntro)
          ? cfg.reviewIntro + '\n\n' + (cfg.intro || '')
          : (cfg.intro || '');
        var jobs = builds.map(function (b) {
          return '<button class="pyrun-job" type="button" data-job="' + esc(b.id || '') + '">' +
            '<b class="pyrun-job-title">' + esc(b.title || b.tab || '') + '</b>' +
            '<span class="pyrun-job-whiff">' + esc(b.whiff || '') + '</span>' +
            (doneJobs[b.id] ? '<span class="pyrun-job-tick">' + esc(cfg.doneTick || 'job done') + '</span>' : '') +
            '</button>';
        }).join('');
        /* ---- S11(a): A FINISHED SET IS NOT A DEAD END --------------------
           His second sit: all three extra jobs ticked, and the only way onward
           was still a quiet grey line at the bottom that begins "Running out of
           time?" — a sentence written for a pupil who is ABANDONING the zone,
           offered to one who has finished it. She had done everything the
           screen asked and the screen had nothing to say about it.
           No silent auto-advance (that would take the choice off her, and this
           zone's whole promise is that she decides): the row PROMOTES. One
           primary button, saying what is true — that is all three — and one
           click. Content-gated on `allDoneLabel`, so a pyrun zone that does not
           supply one renders exactly the row it renders today. */
        var allDone = builds.length > 0 && builds.every(function (bb) { return doneJobs[bb.id]; });
        var promoted = allDone && (cfg.allDoneLabel || '');
        hubJob(promoted);
        var c = el('<div class="card pyrun-hub">' +
          '<span class="intro-kicker">' + esc(cfg.kicker || '') + '</span>' +
          '<h2>' + esc(cfg.title || '') + '</h2>' +
          '<p class="intro-lead">' + fmtBold(lead) + '</p>' +
          '<div class="pyrun-jobs">' + jobs + '</div>' +
          (promoted ? '<p class="pyrun-alldone-say">' + fmtBold(cfg.allDoneSay || '') + '</p>' : '') +
          '<div class="rung-actions pyrun-exit-row' + (promoted ? ' is-alldone' : '') + '">' +
          '<button class="' + (promoted ? 'primary-btn' : 'ghost-btn') + ' pyrun-finish" type="button">' +
          esc(promoted ? cfg.allDoneLabel : finishLabel()) + '</button>' +
          '</div></div>');
        host.appendChild(c);
        c.querySelectorAll('.pyrun-job').forEach(function (btn) {
          App.armButton(btn, function () {
            var i = builds.findIndex(function (b) { return String(b.id) === btn.getAttribute('data-job'); });
            if (i < 0) return;
            at = i;
            /* 30 Nov live walk (F-J3L3-9): an extra job opens at its top, not under the job bar */
            global.scrollTo(0, 0);
            startBuild();
          });
        });
        App.armButton(c.querySelector('.pyrun-finish'), function () { done(); });
      }
      function finishLabel() { return cfg.finishLabel || 'Finish the lesson'; }

      /* ---- THE REFUSABLE EXTRA BUILD (spec §D3/§E2, under DFM 259 + 265) ----
         DFM 265 killed the V54 stretch offer, and it named exactly what was
         wrong with it: it promised points, it had one way onward, and there was
         no way out of a half-done one. This is the same PLACE in the hour and
         none of those three faults. It pays NOTHING; refusing is a control of
         equal weight sitting beside accepting; and the extra build itself
         carries "finish this part" on its own card, so a pupil told "time up"
         half way through it banks her badge with one press. The extras hub
         (265's own shape) is still there afterwards, so this lesson carries a
         refusable stretch twice over. */
      function offerExtra() {
        var b = builds[at];
        host.innerHTML = '';
        var c = el('<div class="card py-offer-card">' +
          '<span class="intro-kicker">' + esc(b.offerKicker || cfg.offerKicker || '') + '</span>' +
          '<h2>' + esc(b.offerTitle || '') + '</h2>' +
          '<p class="intro-lead">' + fmtBold(b.offerLead || '') + '</p>' +
          '<p class="py-offer-free">' + fmtBold(b.offerFree || cfg.offerFree || '') + '</p>' +
          '<div class="rung-actions py-offer-row">' +
          '<button class="primary-btn py-offer-yes" type="button">' + esc(b.offerYes || cfg.offerYes || '') + '</button>' +
          '<button class="ghost-btn py-offer-no" type="button">' + esc(b.offerNo || cfg.offerNo || '') + '</button>' +
          '</div></div>');
        host.appendChild(c);
        /* 1 Jan 2027: the line at the top names the choice in front of her (content-gated) */
        if (b.offerJob) { bJob = true; sayJob(b.offerJob, b.offerShowMe || null); }
        App.armButton(c.querySelector('.py-offer-yes'), function () { startBuild(true); });
        App.armButton(c.querySelector('.py-offer-no'), function () { done(); });
      }

      function done() {
        if (liveRun) { try { liveRun.abandon(); } catch (e) { /* already settled */ } liveRun = null; }
        /* TWO WAYS TO EARN THE SAME BONUS, and which one applies is the chunk's
           own shape rather than a flag. An assemble/worked chunk pays per BUILD
           cleared first time (v1, untouched). A free build with feature probes
           pays per FEATURE that was real on the very first RUN — because there is
           only ever one "build" there, and paying it all-or-nothing would make a
           four-of-five program worth the same as an empty box. Clean-run
           weighting is what already pays first-try more, which is exactly why
           none of the help in these lessons carries a price (K38c). */
        var xp = Number(cfg.featureXp || 0)
          ? Math.min(Number(cfg.featureXp) * featureFirst, Number(cfg.featureXpCap || 0))
          : Math.min(Number(cfg.firstTryXp || 0) * cleanFirst, Number(cfg.firstTryXpCap || 0));
        /* AND THE KEY IS THE CHUNK'S OWN ID, not the engine's name. The server's
           idempotency rule keys on the text before the '=', so two chunks of the
           SAME engine in one lesson wrote the same key — and the second one was
           judged "not new", so its XP was dropped and its detail overwrote the
           first's. J3 Lesson 2 is exactly that shape: `callsheet-a` and
           `callsheet-b` are both pyrun, so the Call Sheet Printed badge has never
           granted a point, and the teacher's Live tab lost the first chunk's
           record as well. A chunk id is unique inside a lesson by construction,
           so this closes the CLASS and not just the instance (DFM 167b) — a
           lesson with two snap desks would have had the same fault. Nothing reads
           these keys but the server's idempotency check and the Live tab, both of
           which are better off with a name that says which activity it came
           from.
           CORRECTED 27 Aug 2026 (§F1): this comment used to say "the Live tab's
           RAW LEDGER", and there has never been a raw-ledger view in staff.js —
           it described a surface that did not exist, which is DFM 194(c)'s law
           in reverse (a code comment's claim is a hypothesis, never evidence).
           There IS a reader now: the Live tab renders one column per build
           chunk, named by the chunk's own title, and the CSV carries the same. */
        var detail = (chunk.id || 'py') + '=' + cleanFirst + '/' + builds.length;
        /* THE EXTRAS ZONE PAYS NOTHING AND RECORDS NOTHING (DFM 265a). No first-try
           counting, no bonus, and a detail string that says only that she passed
           through — the chunk carries no badge, so `finishChunk` takes the
           no-badge branch and this never reaches the server at all. That is the
           whole reason "Finish the lesson" is a free move at time-up: there is no
           promise on this screen for leaving to break. */
        if (cfg.extrasMode) { finishChunk(ctx, (chunk.id || 'extras') + '=extras', 0); return; }
        /* the chunk is finished, so where she was inside it is no longer needed */
        var dz = global.App && App.state && App.state.draft;
        if (dz && dz.pyAt && dz.pyAt.chunk === chunk.id) delete dz.pyAt;
        /* a STRING, for the reason spelled out on the snap desk's own call */
        finishChunk(ctx, detail, xp);
      }

      /* ================= THE HELP LADDER (spec SS A5 / K38) =================
         His direction, 26 Aug 2026: "There probably need to be a lot of hand
         holding with this lesson in terms of hints and help, and above all,
         clarity of instructions and interface."
         Three rungs, on EVERY build step of both hours, and every one of them
         FREE (K38c). There is no price label anywhere in these two lessons: the
         clean-run weighting already pays a first-try program more, so charging
         for help would be charging twice. J1's Debug Hint keeps its 2 XP where
         it shipped and is not touched.
           level 0  the honest console + the authored plain-words line (PyRun)
           level 1  "Show me the shape" -- the structural pattern with EMPTY
                    slots. Never her values, never the answer (DFM 210).
           level 2  "Show me how" -- the film clip for this exact move, opened
                    from wherever she is standing, INCLUDING the NOT YET state,
                    because that is the moment she needs it (DFM 262).
           level 3  (features only) a look-here nudge naming what to INSPECT.
         Both buttons are rendered as ghosts in one row, so a pupil meets the
         same two controls in the same place on every build step of both hours. */
      function helpRowHtml(b) {
        var bits = [];
        if (b && b.shape && b.shape.length) {
          bits.push('<button class="ghost-btn py-shape-btn" type="button">' +
            esc(cfg.shapeLabel || 'Show me the shape') + '</button>');
        }
        var clip = (b && b.clip) || cfg.clip;
        if (clip && clip.src) {
          bits.push('<button class="ghost-btn py-clip-btn" type="button">&#127909; ' +
            esc(clip.label || cfg.clipLabel || 'Show me how') + '</button>');
        }
        if (!bits.length) return '';
        return '<div class="py-help-row">' + bits.join('') + '</div>';
      }
      function wireHelpRow(card, b) {
        var sb = card.querySelector('.py-shape-btn');
        if (sb) sb.onclick = function () { openShape(b); };
        var cb = card.querySelector('.py-clip-btn');
        var clip = (b && b.clip) || cfg.clip;
        if (cb && clip) cb.onclick = function () { openClip(clip); };
      }
      function openShape(b) {
        var ov = el('<div class="ols-modal py-shape-modal"><div class="ols-modal-card">' +
          '<span class="intro-kicker">' + esc(cfg.shapeKicker || 'The shape') + '</span>' +
          '<h2>' + esc(b.shapeTitle || cfg.shapeTitle || 'What this looks like') + '</h2>' +
          '<p class="py-shape-lead">' + fmtBold(b.shapeLead || cfg.shapeLead || '') + '</p>' +
          '<pre class="py-shape-code">' + esc((b.shape || []).join('\n')) + '</pre>' +
          (b.shapeNote || cfg.shapeNote
            ? '<p class="py-shape-note">' + fmtBold(b.shapeNote || cfg.shapeNote) + '</p>' : '') +
          '<div class="confirm-actions"><button class="primary-btn py-shape-close" type="button">' +
          esc(cfg.shapeClose || 'Back to my program') + '</button></div>' +
          '</div></div>');
        document.body.appendChild(ov);
        App.armButton(ov.querySelector('.py-shape-close'), function () { ov.remove(); });
      }

      /* ================= WORKED MODE (spec SS D/E's stage-1 cards) ==========
         An authored program she can READ, with the gaps she has to put right,
         and a RUN that really runs it. When the program asks a question the
         answer is typed into a transcript beside the console rather than into a
         box that says "input" -- because what she is looking at IS a
         conversation, and calling it one is the whole point of the hour.
         The planted mistake is on the DEMO's program, never on her own build
         (DFM 210): she reads a real Python error, fixes it herself, and runs it
         clean. Nothing is pre-flagged and nothing auto-corrects. */
      function startWorked() {
        host.innerHTML = '';
        var b = builds[at];
        var picked = -1;
        var attempts = 0;
        var replies = [];
        if (b.styles && b.styles.length && picked < 0) { pickStyle(); return; }
        draw();

        function pickStyle() {
          var cards = b.styles.map(function (st, i) {
            return '<button class="py-style" type="button" data-i="' + i + '">' +
              '<b class="py-style-name">' + esc(st.name || '') + '</b>' +
              '<span class="py-style-whiff">' + esc(st.whiff || '') + '</span></button>';
          }).join('');
          var c = el('<div class="card py-style-card">' +
            '<span class="intro-kicker">' + esc(b.styleKicker || cfg.kicker || '') + '</span>' +
            '<h2>' + esc(b.styleTitle || '') + '</h2>' +
            '<p class="intro-lead">' + fmtBold(b.styleLead || '') + '</p>' +
            '<div class="py-styles">' + cards + '</div></div>');
          host.appendChild(c);
          c.querySelectorAll('.py-style').forEach(function (btn) {
            App.armButton(btn, function () { picked = Number(btn.getAttribute('data-i')); host.innerHTML = ''; draw(); });
          });
        }

        function programLines() {
          return (picked >= 0 ? b.styles[picked].lines : b.lines) || [];
        }

        function draw() {
          var lines = programLines();
          var vals = {};
          var html = lines.map(function (L, i) {
            var t = esc(String(L.t || ''));
            (L.blanks || []).forEach(function (bl) {
              /* A GAP CAN ARRIVE WITH SOMETHING ALREADY IN IT. That is how a
                 planted mistake gets onto the screen without being pointed at:
                 the demo program simply has a mis-typed box name in it, she
                 presses RUN, and Python tells her. Nothing is pre-flagged, and
                 the mistake is on the DEMO, never on her own build (DFM 210). */
              if (bl.pre != null && vals[bl.key] == null) vals[bl.key] = String(bl.pre);
              t = t.replace(esc(bl.slot || '____'),
                '<input class="pyrun-blank" type="text" spellcheck="false" autocomplete="off" ' +
                'data-key="' + esc(bl.key) + '" size="' + (Number(bl.size) || 8) + '" maxlength="' + (Number(bl.max) || 24) + '" ' +
                (bl.pre != null ? 'value="' + esc(String(bl.pre)) + '" ' : '') +
                'aria-label="' + esc(bl.label || 'type here') + '" placeholder="' + esc(bl.ph || '') + '">');
            });
            var hints = (L.blanks || []).map(function (bl) { return bl.label; }).filter(Boolean);
            /* a row, never a control: nothing here nests an input inside a
               button, and nothing here is clickable, so there is no keyboard
               behaviour to protect (DFM 267f) */
            return '<li class="pyw-line' + ((L.blanks || []).length ? ' has-blank' : '') + '">' +
              '<code>' + t + '</code>' +
              (hints.length ? '<span class="pyrun-blank-hint">' + esc(hints.join(' · ')) + '</span>' : '') +
              '</li>';
          }).join('');
          var c = el('<div class="card pyrun-card pyw-card" data-build="' + esc(b.id || '') + '">' +
            '<h2 class="pyrun-goal">' + fmtBold(b.goalLine || '') + '</h2>' +
            (b.brief ? '<p class="pyrun-brief">' + fmtBold(b.brief) + '</p>' : '') +
            (picked >= 0 && b.styles[picked].chosenSay
              ? '<p class="pyw-chosen">' + fmtBold(b.styles[picked].chosenSay) + '</p>' : '') +
            '<div class="pyw-prog"><h3>' + esc(cfg.progLabel || 'The program') + '</h3><ol class="pyw-list">' + html + '</ol></div>' +
            helpRowHtml(b) +
            '<button class="primary-btn pyrun-run" type="button">' + esc(cfg.runLabel || 'Run this program') + '</button>' +
            '<div class="pyw-stage"></div>' +
            '<div class="pyrun-verdict" hidden></div>' +
            '</div>');
          host.appendChild(c);
          wireHelpRow(c, b);
          /* THE BLOAT METER (§C13, j3-04 machine-1): config-gated, drawn under the
             verdict; a worked card that names no `meter` renders as it did */
          if (cfg.meter) c.appendChild(el(PyRun.meterHtml(cfg.meter)));
          var stage = c.querySelector('.pyw-stage');
          var chat = b.chat === false ? null : PyRun.chat(stage, cfg.chatLabels || {});
          var con = PyRun.console(stage, cfg.consoleLabels || {});
          var runBtn = c.querySelector('.pyrun-run');
          var verdict = c.querySelector('.pyrun-verdict');
          PyRun.load().catch(function () { /* reported honestly at RUN */ });
          c.querySelectorAll('.pyrun-blank').forEach(function (inp) {
            var k = inp.getAttribute('data-key');
            inp.addEventListener('input', function () { vals[k] = inp.value; });
            inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') ev.preventDefault(); });
          });

          function codeOf() {
            return lines.map(function (L) {
              var t = String(L.t || '');
              (L.blanks || []).forEach(function (bl) {
                t = t.replace(bl.slot || '____', String(vals[bl.key] == null ? '' : vals[bl.key]));
              });
              return t;
            }).join('\n');
          }
          function emptyBlank() {
            for (var i = 0; i < lines.length; i++) {
              var bls = lines[i].blanks || [];
              for (var k = 0; k < bls.length; k++) {
                var v = vals[bls[k].key];
                if (v == null || !String(v).trim()) return bls[k];
              }
            }
            return null;
          }

          runBtn.onclick = function () {
            var miss = emptyBlank();
            if (miss) {
              verdict.hidden = false;
              verdict.className = 'pyrun-verdict is-note';
              verdict.innerHTML = '<p>' + esc(cfg.blankEmptySay || PY_SAY.blankEmptySay) + '</p>';
              var inp = c.querySelector('.pyrun-blank[data-key="' + miss.key + '"]');
              if (inp) { inp.classList.add('wants'); inp.focus(); }
              return;
            }
            verdict.hidden = true;
            runBtn.disabled = true;
            attempts++;
            replies = [];
            if (chat) chat.clear();
            con.running();
            /* A DISABLED RUN MUST SAY WHY IT IS DISABLED, AND SAY IT BESIDE
               ITSELF. While the program is stopped on an input( ) the button is
               asleep on purpose, and the confused-pupil walk found exactly what
               that looks like from a pupil's chair: a button that will not act
               with nothing next to it saying what to do (DFM 42/205). The first
               attempt put the sentence in the verdict block, which on this card
               sits UNDER the console and the conversation -- four hundred
               pixels away, which is the "note two steps away" the rule is
               written against. It goes immediately after the button. */
            if (chat && cfg.waitingSay) PyRun.waitNote(runBtn, cfg.waitingSay);
            var storyW = PyRun.storyRouter(chat ? cfg : null, function () { return chat; });
            liveRun = PyRun.start(codeOf(), {
              limitMs: Number(cfg.limitMs || 0) || undefined,
              onOut: storyW.onOut,
              inputfun: chat ? function (prompt) {
                storyW.flush();
                return chat.ask(prompt, cfg.botWho || (cfg.chatLabels || {}).botWho, cfg.sendLabel)
                  .then(function (v) { replies.push(v); return v; });
              } : undefined
            });
            liveRun.p.then(function (res) {
              liveRun = null;
              PyRun.clearWaitNote(runBtn);
              storyW.flush();
              if (chat) chat.closeAsk();
              con.show(res, pyErrWords(cfg, b));
              var ok = judge(res);
              verdict.hidden = false;
              verdict.className = 'pyrun-verdict ' + (ok ? 'is-matched' : 'is-notyet');
              verdict.innerHTML = '<p class="pyrun-vtag">' +
                esc(ok ? (cfg.matchedLabel || 'MATCHED') : (cfg.notYetLabel || 'NOT YET')) + '</p>' +
                '<p class="pyrun-vsay">' + esc(ok ? (b.matchedSay || cfg.matchedSay || PY_SAY.matchedSay)
                                                  : (judge.usesMissing ? ((b.check && b.check.usesSay) || b.notYetSay || cfg.notYetSay || PY_SAY.notYetSay)
                                                   : judge.repliesMissing ? ((b.check && b.check.repliesSay) || cfg.repliesSay || PY_SAY.repliesSay)
                                                                          : (b.notYetSay || cfg.notYetSay || PY_SAY.notYetSay))) + '</p>';
              /* no first-difference line on the worked card: she typed nothing here, so "your program
                 printed" would not be true (its own NOT YET line already says so) */
              PyRun.verdictInView(verdict);
              if (!ok) { runBtn.disabled = false; return; }
              /* A ROOM THAT ASKS STAYS RUNNABLE ONCE IT WORKS: its own IT WORKS
                 line sends her back to RUN it and try the other road, and the
                 button had gone to sleep under that sentence (J2 L4 walk, 26 Nov) */
              if (chat) runBtn.disabled = false;
              if (attempts === 1 && !b.optional) cleanFirst++;
              c.querySelectorAll('.pyrun-blank').forEach(function (n) { n.disabled = true; });
              keepMatched();
              var last = (at + 1 >= builds.length);
              var go = el('<button class="primary-btn" type="button">' +
                esc(last ? (cfg.continueLabel || 'Continue') : (cfg.nextBuildLabel || 'Next step')) + '</button>');
              verdict.appendChild(go);
              App.armButton(go, function () { at++; if (at < builds.length) { global.scrollTo(0, 0); startBuild(); } else done(); });
            });
          };

          /* WHAT COUNTS AS RIGHT, and it is never "the program looked plausible".
             `target`  the exact printing, v1's rule, for a card with no typing;
             `clean`   it ran with no error at all -- the shape used where SHE
                       supplies words the card cannot know in advance;
             plus, on a conversation card, every answer she typed has to come
             back out in the printing, because a bot that ignores what you said
             is the fault the whole hour is about. */
          function judge(res) {
            if (!res.ok) return false;
            var kind = String((b.check && b.check.kind) || (b.target ? 'target' : 'clean'));
            /* check.uses, HERE TOO (31 Aug 2026). The first patch for his
               two-line find went on the OTHER marking site, and the control
               probe placed two lines, printed 3, and was told IT WORKS — the
               len card judges through THIS function. Both sites now ask the
               same question; the control is what caught the difference. */
            if (b.check && b.check.uses && b.check.uses.length) {
              var codeNow = codeOf();
              if (b.check.uses.some(function (frag) { return codeNow.indexOf(frag) === -1; })) {
                judge.usesMissing = true;
                return false;
              }
            }
            judge.usesMissing = false;
            judge.repliesMissing = false;
            if (kind === 'target') return PyRun.matches(res.out, b.target || []);
            if (b.check && b.check.usesReplies) {
              if (!replies.length) return false;        /* never asked: the generic line still fits */
              var text = String(res.out || '');
              var must = PyRun.repliesToEcho(b.check.usesReplies, replies);
              if (!must.length) return false;
              /* HIS CLASS, 8 Oct 2026: it ran clean, she was asked, and what she
                 typed never came back out — the colour card with two input( )
                 lines in it, or a line that refills the box after the question.
                 The flag picks the swallowed-answer sentence (check.repliesSay). */
              judge.repliesMissing = !must.every(function (r) { return text.indexOf(r) !== -1; });
              return !judge.repliesMissing;
            }
            return true;
          }
        }
      }

      /* ================= EDITOR MODE (spec SS A2 / K35(5) / K38d,e) =========
         HIS DESIGN, RULED: "could we have template lines for j2 and pure typing
         for j3? there needs to be some progression between year groups don't you
         think?" So one editor, two entry styles, chosen by the lesson:
           palette  a bank of template lines. Clicking one puts it in AT THE
                    CARET and she edits the words. The bank is SHUFFLED at mount,
                    because a tray served in solution order is an answer sheet
                    (DFM 258, applied to a palette as a served tray).
           typed    plain typing. The scaffolding is the worked -> parsons ->
                    faded ladder she has just climbed, never autocomplete.
         NO BLANK PAGE (K38d). A typed build opens with a REFUSABLE one-click
         starter: the shape she has been taught, carrying her own names and empty
         slots. It is scaffolding, not the answer -- the finished house program
         never appears (DFM 210).
         THE CHECKLIST STAYS ON SCREEN BESIDE THE EDITOR (K38e), so what she is
         being asked for is never one screen behind what she is typing. */
      /* ---- ONE CHIP, ONE ROUTE IN (S2a, DFM 144) -------------------------
         Both editor faces draw the same palette chip and both wire it the same
         way, so the markup and the wiring live in ONE place. They did not, and
         the cost was exactly the fault he met: the fix would have had to be
         written twice and one of the two would have been missed. */
      function chipHtml(t, i) {
        /* DRAGGABLE="FALSE" IS THE FIX ON THIS SIDE. The chip was wired for
           CLICK only; a pupil who DRAGGED one handed the job to the browser's
           own text-drag, which splices the raw characters at the drop caret —
           straight through the middle of a working line, past `ed.insert()`'s
           newline discipline. That is his merged line 3 and the SyntaxError
           after it. Marking the chip and its parts undraggable stops the
           browser inventing a drag; the editor below accepts a real one. */
        return '<button class="pyp-chip" type="button" draggable="false" data-i="' + i + '">' +
          '<b class="pyp-chip-name" draggable="false">' + esc(t.label || '') + '</b>' +
          '<code class="pyp-chip-code" draggable="false">' + esc(t.line || '') + '</code></button>';
      }
      /* `put(i)` is the card's own insert-and-say-so; everything below just
         decides when to call it, so a click and a drag can never diverge. */
      function wireChips(card, ed, put) {
        var dragging = null;
        card.querySelectorAll('.pyp-chip').forEach(function (btn) {
          btn.onclick = function () { put(btn.getAttribute('data-i')); };
          btn.addEventListener('dragstart', function (e) {
            dragging = btn.getAttribute('data-i');
            try {
              e.dataTransfer.effectAllowed = 'copy';
              e.dataTransfer.setData('text/x-ols-chip', String(dragging));
            } catch (err) { /* a browser that refuses custom types still has `dragging` */ }
          });
          btn.addEventListener('dragend', function () { dragging = null; });
        });
        if (!ed || !ed.area) return;
        /* THE EDITOR TAKES THE DROP ITSELF. Without this the textarea's default
           handler runs, and the default handler IS the splice. A drop carrying
           anything else — a file, text from another page — is left alone: it is
           not a chip and this card has no business claiming it. */
        ['dragenter', 'dragover'].forEach(function (evt) {
          ed.area.addEventListener(evt, function (e) {
            if (dragging == null) return;
            e.preventDefault();
            try { e.dataTransfer.dropEffect = 'copy'; } catch (err) { /* older engine */ }
            ed.area.classList.add('is-chip-drop');
          });
        });
        ed.area.addEventListener('dragleave', function () { ed.area.classList.remove('is-chip-drop'); });
        ed.area.addEventListener('drop', function (e) {
          if (dragging == null) return;
          e.preventDefault();
          ed.area.classList.remove('is-chip-drop');
          var i = dragging; dragging = null;
          /* the caret may be sitting mid-line where the pointer left it;
             `insert()` normalises to whole-line boundaries either way */
          put(i);
        });
      }

      /* A KNOWN TRAP GETS ITS OWN WORDS (V99, fault 36), on every pyrun card
         that marks a run: the typed editor AND the click-the-lines tray (the
         extras' Job 2 is a tray card). Opt-in per build through
         b.check.outSays; a build without it says what it said before. */
      function pyOutSay(b, res) {
        var list = (b && b.check && b.check.outSays) || [];
        if (!list.length || !res) return '';
        var lines = PyRun.tidy(res.out || '').split('\n').map(function (l) { return l.trim(); });
        for (var i = 0; i < list.length; i++) {
          if (list[i] && lines.indexOf(String(list[i].out).trim()) !== -1) return String(list[i].say || '');
        }
        return '';
      }

      function startEditor() {
        host.innerHTML = '';
        var b = builds[at];
        var attempts = 0;
        var replies = [];
        var feats = b.features || [];
        var state = {};                       /* feature id -> true once matched */
        var trayOrder = derangedOrder((b.palette || []).length);

        var checklist = feats.map(function (f) {
          return '<li class="pyf-item" data-f="' + esc(f.id) + '">' +
            '<span class="pyf-tag">' + esc(b.pendingLabel || cfg.pendingLabel || 'not yet') + '</span>' +
            '<span class="pyf-say">' + esc(f.label || '') + '</span>' +
            '<span class="pyf-nudge" hidden></span></li>';
        }).join('');

        var paletteHtml = (b.palette && b.palette.length)
          ? '<div class="pyp-palette"><h3>' + esc(b.paletteLabel || cfg.paletteLabel || 'Lines you can use') + '</h3>' +
            '<p class="pyp-palette-lead">' + fmtBold(b.paletteLead || cfg.paletteLead || '') + '</p>' +
            '<div class="pyp-palette-list">' + trayOrder.map(function (i) {
              var t = b.palette[i];
              return chipHtml(t, i);
            }).join('') + '</div></div>'
          : '';

        /* `.pye-wall`, NOT `.pye-card` (14 Sep 2026, the first j2-4 expert walk):
           `.pye-card` is the class the SENT card <pre> wears — the platform's one
           dark monospace block — and this card wore it too, which is the exact
           collision the K41 note below describes. Nothing on the platform stood
           on this shape until j2-04's fourth extra job (a room typed from a blank
           box, with no palette, no checklist and no film — none of the wall he
           rejected), so the navy-on-navy title went unmeasured until a walker
           stood here. One class, one world (DFM 207g). */
        var isExtraW = !!cfg.extrasMode;
        var c = el('<div class="card pyrun-card pye-wall" data-build="' + esc(b.id || '') + '">' +
          '<h2 class="pyrun-goal">' + fmtBold(b.goalLine || '') + '</h2>' +
          (b.brief ? '<p class="pyrun-brief">' + fmtBold(b.brief) + '</p>' : '') +
          '<div class="pye-cols">' +
          '<div class="pye-main"><div class="pye-host"></div>' + paletteHtml + '</div>' +
          /* no jobs and no starter → no side panel: a heading over an empty list
             is a promise the card does not keep (the blank-box extra job) */
          ((feats.length || (b.starter && b.starter.length))
            ? '<aside class="pye-side"><h3>' + esc(b.checklistLabel || cfg.checklistLabel || 'What it has to do') + '</h3>' +
              '<ol class="pyf-list">' + checklist + '</ol>' +
              (b.starter && b.starter.length
                ? '<div class="pye-starter"><p class="pye-starter-say">' + fmtBold(b.starterSay || cfg.starterSay || '') + '</p>' +
                  '<button class="ghost-btn pye-starter-btn" type="button">' + esc(b.starterLabel || cfg.starterLabel || 'Put the shape in for me') + '</button></div>'
                : '') +
              '</aside>'
            : '') + '</div>' +
          helpRowHtml(b) +
          '<button class="primary-btn pyrun-run" type="button">' + esc(cfg.runLabel || 'Run my program') + '</button>' +
          '<div class="pyw-stage"></div>' +
          '<div class="pyrun-verdict" hidden></div>' +
          /* the hub's two ways out, live from mount (DFM 265c), on this shape too */
          (isExtraW ? '<div class="rung-actions pyrun-exit-row">' +
            '<button class="ghost-btn pyrun-back" type="button">' + esc(cfg.backLabel || 'Back') + '</button>' +
            '<button class="ghost-btn pyrun-finish" type="button">' + esc(finishLabel()) + '</button>' +
            '</div>' : '') +
          '</div>');
        host.appendChild(c);
        if (isExtraW) {
          App.armButton(c.querySelector('.pyrun-back'), function () { hub(); });
          App.armButton(c.querySelector('.pyrun-finish'), function () { done(); });
        }
        wireHelpRow(c, b);

        var ed = PyRun.editor(c.querySelector('.pye-host'), b.editor || cfg.editor || {});
        var stage = c.querySelector('.pyw-stage');
        var chat = b.chat ? PyRun.chat(stage, cfg.chatLabels || {}) : null;
        var con = PyRun.console(stage, cfg.consoleLabels || {});
        var runBtn = c.querySelector('.pyrun-run');
        var verdict = c.querySelector('.pyrun-verdict');
        PyRun.load().catch(function () { /* reported honestly at RUN */ });

        /* THE GUIDED FIRST INSERT (K38d). The first chip she clicks says what
           just happened and what to do with it; after that they land quietly,
           because a tip repeated on every click is noise. */
        var firstInsert = true;
        function putChip(i) {
          var t = b.palette[Number(i)];
          if (!t) return;
          ed.insert(String(t.line || ''));
          if (firstInsert && (b.firstInsertSay || cfg.firstInsertSay)) {
            firstInsert = false;
            var note = c.querySelector('.pye-first-note');
            if (!note) {
              note = el('<p class="pye-first-note">' + fmtBold(b.firstInsertSay || cfg.firstInsertSay) + '</p>');
              c.querySelector('.pye-main').insertBefore(note, c.querySelector('.pyp-palette'));
            }
          }
        }
        wireChips(c, ed, putChip);
        var sb = c.querySelector('.pye-starter-btn');
        if (sb) {
          sb.onclick = function () {
            ed.set((b.starter || []).join('\n'));
            sb.disabled = true;
            /* 30 Nov live walk (F-J3L3-7): the empty-box note goes once the shape fills the box */
            if (verdict && verdict.classList.contains('is-note')) { verdict.hidden = true; verdict.innerHTML = ''; }
            var box = c.querySelector('.pye-starter');
            if (box && (b.starterDoneSay || cfg.starterDoneSay)) {
              box.insertAdjacentHTML('beforeend',
                '<p class="pye-starter-done">' + fmtBold(b.starterDoneSay || cfg.starterDoneSay) + '</p>');
            }
            ed.focus();
          };
        }

        function paintFeatures(results, ran, stopped) {
          feats.forEach(function (f) {
            var row = c.querySelector('.pyf-item[data-f="' + f.id + '"]');
            if (!row) return;
            var hit = (results || []).find(function (r) { return r.id === f.id; });
            var ok = !!(hit && hit.ok);
            if (ok) state[f.id] = true;
            row.className = 'pyf-item ' + (ok ? 'is-matched' : (stopped ? 'is-stopped' : (ran ? 'is-notyet' : '')));
            row.querySelector('.pyf-tag').textContent = ok
              ? (b.matchedLabel || cfg.matchedLabel || 'MATCHED')
              : (stopped ? (b.notCheckedLabel || cfg.notCheckedLabel || PY_SAY.notCheckedLabel)
                 : (ran ? (b.notYetLabel || cfg.notYetLabel || 'NOT YET')
                        : (b.pendingLabel || cfg.pendingLabel || 'not yet')));
            /* LEVEL 3 (K38b): a look-here nudge, and only ever a look-here. It
               names what to INSPECT and never the line to change. */
            var nu = row.querySelector('.pyf-nudge');
            /* a nudge on a run that never ran is a hint about a fault that has
               not been shown to exist — never on a stopped run */
            if (!ok && ran && !stopped && f.nudge) { nu.hidden = false; nu.textContent = f.nudge; }
            else { nu.hidden = true; nu.textContent = ''; }
          });
        }
        paintFeatures([], false);

        runBtn.onclick = function () {
          var code = ed.value();
          if (!String(code).trim()) {
            /* THE EMPTY BOX EXPLAINS ITSELF (DFM 205) — never a silent refusal */
            verdict.hidden = false;
            verdict.className = 'pyrun-verdict is-note';
            verdict.innerHTML = '<p>' + esc(b.emptySay || cfg.emptySay || PY_SAY.blankEmptySay) + '</p>';
            ed.focus();
            return;
          }
          verdict.hidden = true;
          runBtn.disabled = true;
          attempts++;
          replies = [];
          if (chat) chat.clear();
          con.running();
            /* A DISABLED RUN MUST SAY WHY IT IS DISABLED, AND SAY IT BESIDE
               ITSELF. While the program is stopped on an input( ) the button is
               asleep on purpose, and the confused-pupil walk found exactly what
               that looks like from a pupil's chair: a button that will not act
               with nothing next to it saying what to do (DFM 42/205). The first
               attempt put the sentence in the verdict block, which on this card
               sits UNDER the console and the conversation -- four hundred
               pixels away, which is the "note two steps away" the rule is
               written against. It goes immediately after the button. */
            if (chat && cfg.waitingSay) PyRun.waitNote(runBtn, cfg.waitingSay);
          /* HER RUN IS HER RUN. The conversation happens live, with her own
             answers, in her own transcript. The VERDICT then comes from a second,
             silent pass under fixed probe answers, so what the checklist reports
             is the same every time she presses RUN and can never turn on a word
             she happened to type (rule 35's family: a fail state she could not
             diagnose is a trap). */
          var storyE = PyRun.storyRouter(chat ? cfg : null, function () { return chat; });
          liveRun = PyRun.start(code, {
            limitMs: Number(cfg.limitMs || 0) || undefined,
            onOut: storyE.onOut,
            /* AND A PROGRAM THAT ASKS WHERE THERE IS NOWHERE TO ANSWER MUST
               STOP, NOT HANG. With no chat on the card, `inputfun` used to be
               left undefined, so the runtime suspended on the pupil's first
               input( ) and never came back: the console sat on "running", RUN
               stayed disabled, and there was no box anywhere on the screen to
               type into. A dead screen with a dead button is the mute lock DFM
               42/205 exist to forbid, and it is the exact state a pupil reaches
               by writing the one line this year is about. It now abandons
               immediately, which settles the run, re-arms RUN, and puts a real
               sentence in the console. */
            inputfun: chat ? function (prompt) {
              storyE.flush();
              return chat.ask(prompt, cfg.botWho || (cfg.chatLabels || {}).botWho, cfg.sendLabel)
                .then(function (v) { replies.push(v); return v; });
            } : function () { return Promise.reject(new Error('no-answer-here')); }
          });
          liveRun.p.then(function (res) {
            liveRun = null;
            PyRun.clearWaitNote(runBtn);
            storyE.flush();
            if (chat) chat.closeAsk();
            con.show(res, pyErrWords(cfg, b));
            /* THE RUN DIED, SO NOTHING WAS MEASURED, SO NOTHING IS CLAIMED
               (S2b). The probe pass runs the SAME source and dies on the SAME
               line, so every probe would come back false and the checklist
               would print three failures over work that was fine. */
            if (!res.ok) { runStopped(res); return; }
            if (!feats.length) {
              /* `check.kind: "clean"` on a typed build (j2-04's blank-box extra):
                 ran clean and used the lines the card names; a target-less build
                 that names no check marks as it always did */
              var kindE = String((b.check && b.check.kind) || 'target');
              var okE, usesMissingE = false;
              if (kindE === 'clean') {
                okE = res.ok;
                if (okE && b.check && b.check.uses && b.check.uses.length) {
                  usesMissingE = b.check.uses.some(function (frag) { return String(code).indexOf(frag) === -1; });
                  if (usesMissingE) okE = false;
                }
              } else okE = PyRun.matches(res.out, b.target || []);
              settle(res, okE, [], usesMissingE);
              return;
            }
            PyRun.checkFeatures(code, feats, {
              answers: b.probeAnswers || cfg.probeAnswers || [],
              limitMs: Number(cfg.limitMs || 0) || undefined,
              seed: Number(b.seed == null ? 4 : b.seed)
            }).then(function (out) {
              var results = out.results;
              paintFeatures(results, true);
              var all = results.every(function (r) { return r.ok; });
              /* an OPTIONAL build never touches the bonus. It pays nothing, so
                 letting its own first run overwrite the count would mean doing
                 the extra one could LOWER what she earned — the exact unfairness
                 DFM 265 exists to stop. */
              if (attempts === 1 && !b.optional) featureFirst = results.filter(function (r) { return r.ok; }).length;
              settle(res, all, results);
            });
          });
        };

        /* A RUN THAT NEVER RAN IS NOT AN ATTEMPT AGAINST HER. `attempts` was
           already counted when RUN was pressed, and the bonus is paid on what
           was real "on the very first RUN" — so leaving the count up would mean
           a syntax error on press one silently cost her the whole bonus for
           every press after it (DFM 265's family: never a price she cannot see
           and did not choose). */
        function runStopped(res) {
          attempts = Math.max(0, attempts - 1);
          paintFeatures([], false, true);
          verdict.hidden = false;
          verdict.className = 'pyrun-verdict is-note';
          verdict.innerHTML = '<p>' + esc(b.runDiedSay || cfg.runDiedSay || PY_SAY.runDiedSay) + '</p>';
          runBtn.disabled = false;
        }

        /* A KNOWN TRAP GETS ITS OWN WORDS (V99, fault 36). Opt-in per build:
           b.check.outSays = [{ out: 'None', say: '...' }]. When a printed line
           is exactly one of those, the nudge names the trap instead of the
           general "Not yet". Builds without it behave as before (DFM 176). */
        function outSay(res) { return pyOutSay(b, res); }

        function settle(res, ok, results, usesMissing) {
          verdict.hidden = false;
          verdict.className = 'pyrun-verdict ' + (ok ? 'is-matched' : 'is-notyet');
          var n = (results || []).filter(function (r) { return r.ok; }).length;
          var say = ok ? (b.matchedSay || cfg.matchedSay || PY_SAY.matchedSay)
                       : (usesMissing ? ((b.check && b.check.usesSay) || b.notYetSay || cfg.notYetSay || PY_SAY.notYetSay)
                                      : (outSay(res) || b.notYetSay || cfg.notYetSay || PY_SAY.notYetSay));
          verdict.innerHTML = '<p class="pyrun-vtag">' +
            esc(ok ? (cfg.matchedLabel || 'MATCHED') : (cfg.notYetLabel || 'NOT YET')) + '</p>' +
            (feats.length ? '<p class="pyf-count">' + esc(String(n) + ' / ' + String(feats.length)) + '</p>' : '') +
            '<p class="pyrun-vsay">' + esc(say) + '</p>' +
            ((ok || usesMissing) ? '' : PyRun.diffHtml(res, b, (ctx.lesson || {}).pyDiffSay, !!chat));
          PyRun.verdictInView(verdict);
          if (!ok) { runBtn.disabled = false; return; }
          if (attempts === 1 && !feats.length) cleanFirst++;
          /* HER PROGRAM HAS TO SURVIVE THE SCREEN IT WAS WRITTEN ON. The Swap is
             three chunks later and needs the bot she built; the draft is where a
             lesson's in-progress work already lives, it is class- and
             lesson-scoped, and it survives a reload — which a variable in this
             closure would not. The 8,000-character draft ceiling is the
             server's, and it drops an oversized draft SILENTLY, so the write is
             refused here where it can be seen rather than there where it cannot
             (DFM 157a: a limit that lives in two places is a contract). */
          if (b.saveAs && ctx.saveDraft) {
            var keep = String(ed.value());
            if (keep.length <= 3000) {
              var d = ctx.draft || {};
              d[String(b.saveAs)] = keep;
              ctx.saveDraft(d);
            }
          }
          ed.lock();
          c.querySelectorAll('.pyp-chip').forEach(function (n2) { n2.disabled = true; });
          if (isExtraW) {
            /* a finished extra job ticks on the hub and promotes the way back — the
               assemble card's own behaviour; a Continue here ended the whole zone */
            doneJobs[b.id] = true;
            matchedJob();
            var backW = c.querySelector('.pyrun-back');
            if (backW) backW.className = 'primary-btn pyrun-back';
            return;
          }
          /* a card-send build is not marked kept: its send is the step still to come on this screen */
          if (!b.sendCard) keepMatched();
          var last = (at + 1 >= builds.length);
          var go = el('<button class="primary-btn" type="button">' +
            esc(last ? (cfg.continueLabel || 'Continue') : (cfg.nextBuildLabel || 'Next step')) + '</button>');
          verdict.appendChild(go);
          App.armButton(go, function () {
            if (b.onDone && typeof cfg.onDoneHook === 'string') { /* reserved */ }
            at++; if (at < builds.length) { global.scrollTo(0, 0); startBuild(); } else done();
          });
          /* ---- THE CARD SEND (spec §E1's `card-send`, inside `engine`) ----
             One more thing once the program really works, on the SAME screen
             rather than a new one, because she is looking at the very thing she
             is about to send. It travels through the channel that is still open
             from the Match, and her partner's card arrives with the flash.
             A pupil with no partner (solo, catch-up, pairing off) is told so
             plainly and loses nothing — the card is hers either way. */
          if (b.sendCard) drawCardSend(verdict, res, b);
        }
      }

        /* the Now Playing block, taken out of what her program really printed —
           never re-composed from her list, so the card she sends is the card she
           made (rule 35 on a thing that travels to another pupil) */
        function cardText(res, b) {
          var head = String((b.sendCard || {}).head || '').toLowerCase();
          var rows = PyRun.tidy(res.out).split('\n');
          for (var i = 0; i < rows.length; i++) {
            if (rows[i].toLowerCase().indexOf(head) === -1) continue;
            var after = rows.slice(i + 1).filter(function (x) { return String(x).trim() !== ''; });
            return [rows[i]].concat(after.slice(0, Number((b.sendCard || {}).lines || 3))).join('\n');
          }
          return PyRun.tidy(res.out).split('\n').slice(0, 4).join('\n');
        }
        function drawCardSend(into, res, b) {
          var sc = b.sendCard || {};
          var text = cardText(res, b);
          var box = el('<div class="pye-cardsend" data-arrive-live>' +
            '<h3>' + esc(sc.title || '') + '</h3>' +
            '<pre class="pye-card">' + esc(text) + '</pre>' +
            '<p class="pye-cardsay">' + fmtBold(PairKit.st ? (sc.lead || '') : (sc.noPartnerSay || '')) + '</p>' +
            (PairKit.st ? '<button class="ghost-btn pye-send-card" type="button">' + esc(sc.sendLabel || '') + '</button>' : '') +
            '<div class="pye-theirs"></div></div>');
          into.appendChild(box);
          if (!PairKit.st) return;
          var theirs = box.querySelector('.pye-theirs');
          var btn = box.querySelector('.pye-send-card');
          var pollT = null;
          App.armButton(btn, function () {
            /* THE ASKING STOPS WHEN SHE MOVES ON (28 Nov 2026 walk): the card box
               leaving the page, or the pair being stopped, ends the poll. */
            var gen = PairKit._stopGen || 0;
            var gone = function () { return !box.isConnected || !PairKit.st || gen !== (PairKit._stopGen || 0); };
            btn.disabled = true;
            btn.textContent = sc.sendingLabel || sc.sendLabel || '';
            PairKit.blob(ctx, 'put', 'card', text).then(function () {
              btn.textContent = sc.sentLabel || '';
              theirs.innerHTML = '<p class="pye-waiting">' + esc(sc.waitSay || '') + '</p>';
              (function tick() {
                if (gone()) return;
                PairKit.blob(ctx, 'get', 'card', PairKit.nextRound()).then(function (r) {
                  if (gone()) return;
                  if (r && r.ok && Number(r.has) && String(r.v).trim()) {
                    theirs.innerHTML = '<h3>' + esc(sc.theirsTitle || '') + '</h3>' +
                      '<pre class="pye-card is-theirs">' + esc(String(r.v)) + '</pre>';
                    PairKit.arrive(theirs, { announce: sc.arrivedSay || '' });
                    return;
                  }
                  pollT = setTimeout(tick, 2500);
                });
              })();
            });
          });
        }


      /* ================= THE STAGED EDITOR — K41, his 27 Aug 2026 order ======
         His words, sitting the mybot card: "The interface needs a LOT of work
         and a COMPLETE DESIGN RETHINK - it is a complete mess and a child in J2
         is not going to have an earthly clue what they are supposed to do." …
         "Put yourself in the position of a J2 student. This is just a wall, a
         wall of too much information."
         WHAT WAS ON THAT WALL, all at once: title, intro, film, palette, editor,
         side checklist, starter, RUN, conversation, console and verdict — on the
         platform's ONE dark card, because `.pye-card` is the class the sent-card
         <pre> uses and the editor card wore it too. That collision is where the
         navy-on-navy title and the invisible verdict text came from: the card
         painted itself #16253F and `.pyrun-goal` kept `var(--ink)`, which is
         #17223B. One class, two worlds (DFM 207g), and nothing measured it.
         THE CODE PITCH IS APPROVED and is unchanged (K41a): two questions, two
         variables, a reply that uses both. What changes is the SHAPE.

         ONE JOB ON SCREEN AT A TIME (K41b):
           FACE 1, THE PLAN — what she is making, the film that shows it, and the
             three jobs in her own words, rendered FROM the build's feature list
             so the plan and the checklist can never say different things (DFM
             144). One button.
           FACE 2, THE BENCH — the same three jobs as a compact strip that fills
             in as she runs, the editor at FULL CARD WIDTH with soft wrap so a
             sixty-character question is not clipped sideways, the refusable
             starter, at most four job-named template lines, and RUN.
           THE CONVERSATION EXISTS ONLY WHEN A RUN FIRST ASKS, and the console
             only once a run has ended. Before that they are not empty panels
             waiting to be understood; they are not there.
           THE VERDICT — one row per job in the SAME words, a heading COMPUTED
             from the feature list (never authored — his "ALL FOUR" over 3/3),
             and "Next step".
         LIGHT GROUND, DARK PANELS ONLY FOR CODE (K41c): the editor and the
         console are dark because they are code surfaces; everything a pupil
         READS is ink on the light card.
         CONFIG-GATED on `staged`, and it is the only shape either L3 editor
         build uses. Nothing else on the platform uses editor mode at all. */
      function startEditorStaged() {
        var b = builds[at];
        var feats = b.features || [];
        var firstInsert = true;
        /* THE STAGED SHAPE INSIDE THE EXTRA JOBS (14 Sep 2026, the first j2-4
           expert walk). j2-04's fourth extra job is typed from a blank box, and
           the only editor the hub knew was the WALL he rejected (K41) — navy on
           navy, and a Continue that ended the whole zone. The staged shape is
           the ruled one, so it carries the hub's law here: the two ways out
           (back to the list, finish the lesson) live on both faces from the
           moment they mount (DFM 265c), a finished job ticks on the hub, and
           the way back is promoted to the primary action — the assemble card's
           own behaviour, mirrored. */
        var isExtraS = !!cfg.extrasMode;
        var exitRowS = isExtraS ? '<div class="rung-actions pyrun-exit-row">' +
          '<button class="ghost-btn pyrun-back" type="button">' + esc(cfg.backLabel || 'Back') + '</button>' +
          '<button class="ghost-btn pyrun-finish" type="button">' + esc(finishLabel()) + '</button>' +
          '</div>' : '';
        function wireExitS(card) {
          if (!isExtraS) return;
          App.armButton(card.querySelector('.pyrun-back'), function () { hub(); });
          App.armButton(card.querySelector('.pyrun-finish'), function () { done(); });
        }
        /* AN OPTIONAL BUILD STARTS FROM WHAT SHE ALREADY WROTE (§C13: the twist
           and the chain carry `from: "l4room"` / `"l4factory"`) — her saved draft
           is the starting text, so "your room is already in the box" is true */
        /* HER ROOM SURVIVES A RELOAD (J2 L4 walk, 26 Nov 2026). The room was kept only once every
           job was done, so a reload, or the Year map button, half-way through threw away all she
           had typed and her two words. Each RUN now keeps her room and words in her lesson draft
           (wipKey), and the bench opens on them; a room that passed opens on the room it passed with. */
        var wipKey = b.saveAs ? String(b.saveAs) + 'Wip' : '';
        var wipNow = (wipKey && ctx.draft && ctx.draft[wipKey]) || null;
        var keptCode = (wipNow && wipNow.code) ? String(wipNow.code)
          : (b.from && ctx.draft && ctx.draft[b.from]) ? String(ctx.draft[b.from])
          : (b.saveAs && ctx.draft && ctx.draft[b.saveAs]) ? String(ctx.draft[b.saveAs]) : '';
        var wipSavedAt = 0, wipTimer = 0;
        function keepWip(code) {
          if (!wipKey || ctx.review || !ctx.saveDraft || App.state.draftUnavailable) return;
          if (App.state.lesson !== ctx.lesson) return;          /* a late save never lands in another lesson */
          var now = Date.now(), d0 = App.state.draft || {};
          var had = d0[wipKey] || {};
          if (had.code === code && JSON.stringify(had.words || {}) === JSON.stringify(wordsVals)) return;
          if (now - wipSavedAt < 30000 && had.code) {           /* one save in 30 seconds; the latest room follows */
            if (!wipTimer) wipTimer = setTimeout(function () { wipTimer = 0; keepWip(keptCode); }, 30000 - (now - wipSavedAt));
            return;
          }
          var next = { code: String(code), words: wordsVals };
          var trial = {}; Object.keys(d0).forEach(function (k) { trial[k] = d0[k]; }); trial[wipKey] = next;
          /* the server drops a draft of 8,000 characters or more SILENTLY: stay well under it */
          if (String(code).length > 3000 || JSON.stringify(trial).length >= 7600) return;
          d0[wipKey] = next; wipSavedAt = now;
          ctx.saveDraft(d0);
        }
        /* THE TWO WORDS (§C13, j2-04 myroom): typed on the PLAN face, pinned on the
           BENCH, and the words the path check runs under */
        var wordsKept = (wipNow && wipNow.words) || (b.saveAs && ctx.draft && ctx.draft[String(b.saveAs) + 'Words']) || null;
        var wordsVals = (wordsKept && typeof wordsKept === 'object') ? wordsKept : {};
        var published = null;            /* her room number once roomPut has said so */
        var publishedCode = null;
        var state = {};                       /* feature id -> true once matched */
        var attempts = 0;
        var replies = [];
        var starterUsed = false;              /* the offer is a first-visit thing */

        /* ---- THE COUNT IS COMPUTED, NEVER AUTHORED (J5, his "ALL FOUR" over
           3/3). The engine picks the word; the WORDS are content, so they go
           through the language gate like every other sentence a pupil reads
           (DFM 192g). A lesson that forgets them gets the digit, which is true
           and plain — a fallback nothing is meant to reach. */
        function countWord(n) {
          var words = cfg.countWords || b.countWords;
          if (words && words[n]) return String(words[n]);
          return String(n);
        }
        function fill(s, doneN) {
          return String(s == null ? '' : s)
            .replace(/\{n\}/g, countWord(feats.length))
            .replace(/\{done\}/g, countWord(doneN == null ? 0 : doneN));
        }

        /* ---------------------------- FACE 1: THE PLAN --------------------- */
        function plan() {
          host.innerHTML = '';
          var film = cfg.introVideo
            ? '<div class="pye-plan-film"><video controls preload="metadata" playsinline src="' +
              esc(asset(cfg.introVideo)) + '"></video>' +
              (cfg.introVideoSay ? '<p class="pye-plan-say">' + esc(cfg.introVideoSay) + '</p>' : '') +
              '</div>'
            : '';
          var jobs = feats.map(function (f) {
            return '<li>' + esc(f.label || '') + '</li>';
          }).join('');
          /* THE SPEC CARD (§C13, j3-04 factory): the whole table on the PLAN face */
          var S = cfg.spec;
          var specHtml = S ? '<div class="fac-spec"><h3>' + esc(S.title || '') + '</h3><p class="fac-spec-lead">' + esc(S.lead || '') + '</p>' +
            '<table><thead><tr>' + (S.cols || []).map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
            (S.rows || []).map(function (r) {
              return '<tr><td><code>' + esc(r.fn) + '</code></td><td><code>' + esc(r.slots) + '</code></td><td>' + esc(r.gives) + '</td><td><code>' + esc(r.example) + '</code></td></tr>';
            }).join('') + '</tbody></table>' + (S.note ? '<p class="fac-spec-note">' + esc(S.note) + '</p>' : '') + '</div>' : '';
          /* THE TWO WORDS BOX (§C13, j2-04 myroom) */
          var Wd = cfg.words;
          var wordsHtml = Wd ? '<div class="pth-words"><h3>' + esc(Wd.title || '') + '</h3><p class="pth-words-lead">' + esc(Wd.lead || '') + '</p>' +
            '<div class="pth-words-row">' + (Wd.boxes || []).map(function (bx) {
              return '<label>' + esc(bx.label || '') + '<input type="text" maxlength="' + Number(bx.max || 12) + '" data-w="' + esc(bx.key) + '" value="' +
                esc(wordsVals[bx.key] || '') + '" autocomplete="off" spellcheck="false"></label>';
            }).join('') + '</div><p class="pth-words-say" hidden></p></div>' : '';
          var c = el('<div class="card pyrun-card pye-plan" data-build="' + esc(b.id || '') + '">' +
            '<span class="intro-kicker">' + esc(cfg.kicker || '') + '</span>' +
            '<h2>' + esc(cfg.title || '') + '</h2>' +
            (cfg.intro ? '<p class="intro-lead">' + fmtBold(cfg.intro) + '</p>' : '') +
            film +
            specHtml +
            '<h3 class="pye-plan-h">' + esc(cfg.planLabel || b.planLabel || '') + '</h3>' +
            '<p class="pye-plan-goal">' + fmtBold(b.goalLine || '') + '</p>' +
            '<ol class="pye-plan-list">' + jobs + '</ol>' +
            wordsHtml +
            (b.brief ? '<p class="pye-plan-brief">' + fmtBold(b.brief) + '</p>' : '') +
            '<button class="primary-btn pye-start" type="button">' +
            esc(cfg.startLabel || b.startLabel || 'Start writing') + '</button>' +
            exitRowS +
            '</div>');
          host.appendChild(c);
          wireExitS(c);
          /* the "type both words" refusal goes once she types (J2 L4 walk, 26 Nov 2026: it stayed
             up, red, over two filled boxes) */
          c.querySelectorAll('[data-w]').forEach(function (inp) {
            inp.addEventListener('input', function () { var sy = c.querySelector('.pth-words-say'); if (sy) sy.hidden = true; });
          });
          App.armButton(c.querySelector('.pye-start'), function () {
            if (Wd) {
              /* both words, and two different ones — the refusal explains itself
                 and points at the box (DFM 205) */
              var say = c.querySelector('.pth-words-say');
              var vals = {};
              (Wd.boxes || []).forEach(function (bx) { vals[bx.key] = String(c.querySelector('[data-w="' + bx.key + '"]').value || '').trim(); });
              var keys = (Wd.boxes || []).map(function (bx) { return bx.key; });
              if (keys.some(function (k) { return !vals[k]; })) {
                say.hidden = false; say.textContent = Wd.emptySay || '';
                var first = keys.filter(function (k) { return !vals[k]; })[0];
                c.querySelector('[data-w="' + first + '"]').focus();
                return;
              }
              if (keys.length > 1 && vals[keys[0]].toLowerCase() === vals[keys[1]].toLowerCase()) {
                say.hidden = false; say.textContent = Wd.sameSay || '';
                c.querySelector('[data-w="' + keys[1] + '"]').focus();
                return;
              }
              wordsVals = vals;
            }
            /* the typing box opens at the top of the page (J2 L4 walk, 26 Nov 2026): Start writing sits
               at the foot of a long plan, and the bench drew under a page still scrolled down, so she
               landed among the ready-made lines with her five jobs and her room out of sight above */
            global.scrollTo(0, 0);
            bench();
          }, { repeat: true });   /* a refused press (empty or same words) must leave the button alive — App.armButton is one-shot by default, and the L4 wrong-path walk found Start dead after its own refusal (14 Sep 2026) */
        }

        /* ---------------------------- FACE 2: THE BENCH -------------------- */
        function bench() {
          host.innerHTML = '';
          /* AT MOST FOUR TEMPLATE LINES, EACH NAMED BY THE JOB IT DOES (K41b).
             The shipped palette was six lines of raw Python with no job on them —
             a wall inside the wall. The cap is the engine's, so no future build
             can quietly grow one back. Served shuffled, because a tray in
             solution order is an answer sheet (DFM 258). */
          var pal = (b.palette || []).slice(0, 4);
          var palOrder = derangedOrder(pal.length);
          var paletteHtml = pal.length
            ? '<div class="pyp-palette"><h3>' + esc(b.paletteLabel || cfg.paletteLabel || '') + '</h3>' +
              '<p class="pyp-palette-lead">' + fmtBold(b.paletteLead || cfg.paletteLead || '') + '</p>' +
              '<div class="pyp-palette-list">' + palOrder.map(function (i) {
                var t = pal[i];
                return chipHtml(t, i);
              }).join('') + '</div></div>'
            : '';
          /* THE JOBS ARE NUMBERED HERE TOO. The plan face numbers them 1, 2, 3
             and the template lines are named "Job 1", "Job 3" — so a strip with
             no numbers on it would leave those labels pointing at something this
             screen never names (rule 13 / 138.1.3). */
          var jobs = feats.map(function (f, i) {
            return '<li class="pyf-item" data-f="' + esc(f.id) + '">' +
              '<span class="pyf-tag"><span class="pyf-num">' + (i + 1) + '</span>' +
              esc(b.pendingLabel || cfg.pendingLabel || 'not yet') + '</span>' +
              '<span class="pyf-say">' + esc(f.label || '') + '</span>' +
              '<span class="pyf-nudge" hidden></span></li>';
          }).join('');
          var Wd = cfg.words, S = cfg.spec;
          var pinnedHtml = (Wd && !b.optional)
            ? '<div class="pth-words-pinned"><span>' + esc(Wd.pinnedLabel || '') + '</span>' +
              (Wd.boxes || []).map(function (bx) { return '<code>' + esc(wordsVals[bx.key] || '') + '</code>'; }).join('') + '</div>'
            : '';
          var specHtml = S
            ? '<div class="fac-spec"><h3>' + esc(S.title || '') + '</h3><table><tbody>' + (S.rows || []).map(function (r) {
                return '<tr><td><code>' + esc(r.fn) + '(' + esc(r.slots) + ')</code></td><td>' + esc(r.gives) + '</td><td><code>' + esc(r.example) + '</code></td></tr>';
              }).join('') + '</tbody></table></div>'
            : '';
          var pubHtml = (cfg.publish && !b.optional)
            ? '<div class="pth-publish"><p class="pth-publish-note">' + esc(cfg.publish.lockedNote || '') + '</p>' +
              '<button class="ghost-btn pth-publish-btn" type="button" disabled>' + esc(cfg.publish.label || '') + '</button></div>'
            : '';
          var c = el('<div class="card pyrun-card pye-bench" data-build="' + esc(b.id || '') + '">' +
            '<h2 class="pyrun-goal">' + fmtBold(b.goalLine || '') + '</h2>' +
            pinnedHtml +
            /* a build that opens straight on the bench (the optional twist has no plan face) shows its own
               numbered steps here, and a build with no jobs gets no "five jobs" heading over an empty
               list (J2 L4 walk, 26 Nov 2026: the twist showed neither its steps nor any jobs) */
            (b.optional && b.brief ? '<p class="pye-plan-brief pye-bench-brief">' + fmtBold(b.brief) + '</p>' : '') +
            (feats.length
              ? '<h3 class="pye-strip-h">' + esc(b.checklistLabel || cfg.checklistLabel || '') + '</h3>' +
                '<ol class="pyf-list pye-strip">' + jobs + '</ol>'
              : '') +
            specHtml +
            '<div class="pye-host"></div>' +
            (b.starter && b.starter.length && !starterUsed
              ? '<div class="pye-starter"><p class="pye-starter-say">' + fmtBold(b.starterSay || cfg.starterSay || '') + '</p>' +
                '<button class="ghost-btn pye-starter-btn" type="button">' +
                esc(b.starterLabel || cfg.starterLabel || '') + '</button></div>'
              : '') +
            paletteHtml +
            helpRowHtml(b) +
            '<button class="primary-btn pyrun-run" type="button">' + esc(cfg.runLabel || 'Run my program') + '</button>' +
            '<div class="pyw-stage"></div>' +
            '<div class="pyl4-host"></div>' +
            '<div class="pyrun-verdict" hidden></div>' +
            pubHtml +
            exitRowS +
            /* THE REFUSABLE EXTRA HAS ITS WAY OUT ON THE CARD (DFM 265c), as the tray build's does: a pupil
               who said yes to the twist and cannot finish it is one press from the rest of the lesson
               (J2 L4 walk, 26 Nov 2026: the twist bench had no way on but a pass) */
            (b.optional && !isExtraS && (b.stopLabel || cfg.stopLabel)
              ? '<div class="rung-actions pyrun-exit-row"><button class="ghost-btn pyrun-stop" type="button">' +
                esc(b.stopLabel || cfg.stopLabel) + '</button></div>'
              : '') +
            '</div>');
          host.appendChild(c);
          wireExitS(c);
          if (c.querySelector('.pyrun-stop')) App.armButton(c.querySelector('.pyrun-stop'), function () { done(); });
          wireHelpRow(c, b);

          var ed = PyRun.editor(c.querySelector('.pye-host'),
            Object.assign({ softWrap: true }, b.editor || cfg.editor || {}));
          var l4host = c.querySelector('.pyl4-host');
          var pubBtn = c.querySelector('.pth-publish-btn');
          var pubNote = c.querySelector('.pth-publish-note');
          function setPublish(ready) {
            if (!pubBtn) return;
            pubBtn.disabled = !ready;
            pubBtn.className = (ready ? 'primary-btn' : 'ghost-btn') + ' pth-publish-btn';
            if (pubNote) pubNote.hidden = !!ready;
          }
          /* editing after a publish is said, once, and the button comes back
             (§C13's `changedSay`); saying it before she has published would be a
             sentence about something that has not happened */
          ed.area.addEventListener('input', function () {
            if (published == null || publishedCode === ed.value()) return;
            var box = c.querySelector('.pth-publish');
            if (box && !box.querySelector('.pth-publish-btn')) {
              box.innerHTML = '<p class="pth-publish-note pth-changed">' + esc(cfg.publish.changedSay || '') + '</p>' +
                '<button class="ghost-btn pth-publish-btn" type="button" disabled>' + esc(cfg.publish.label || '') + '</button>';
              pubBtn = box.querySelector('.pth-publish-btn'); pubNote = box.querySelector('.pth-publish-note');
              wirePublish();
            }
          });
          function goOn() { at++; if (at < builds.length) { global.scrollTo(0, 0); startBuild(); } else done(); }
          function wirePublish() {
            if (!pubBtn) return;
            App.armButton(pubBtn, function () {
              var P = cfg.publish;
              var code = String(ed.value());
              pubBtn.disabled = true;
              pubBtn.textContent = P.sendingSay || '';
              ctx.call('roomPut', { lessonId: ctx.lesson.id, code: code }).then(function (r) {
                if (!r || !r.ok) throw new Error((r && r.error) || 'transport');
                /* her number as the ADVENTURE will show it: the server's count
                   plus the house rooms (one derivation, roomNumberBase) */
                published = Number(r.n) + roomNumberBase(ctx);
                publishedCode = code;
                var box = c.querySelector('.pth-publish');
                box.innerHTML = '<div class="pth-published" data-arrive-live><span class="intro-kicker">' + esc(P.doneKicker || '') + '</span>' +
                  '<h3>' + esc(P.doneTitle || '') + '</h3><p>' + esc(String(P.doneSay || '').replace('{n}', String(published))) + '</p>' +
                  '<button class="primary-btn pth-published-go" type="button">' + esc(P.continueLabel || cfg.continueLabel || 'Continue') + '</button></div>';
                pubBtn = null;
                App.armButton(box.querySelector('.pth-published-go'), goOn);
                /* the card is the way on, so it is brought on screen (J2 L4 live walk, 26 Nov:
                   at 1366x681 it drew half below the fold) */
                PyRun.verdictInView(box.querySelector('.pth-published'));
              }).catch(function () {
                /* honest, and never a dead end: the button comes back, the room
                   she wrote is still in the box, and a way on that pays nothing
                   for the publish is offered beside it (DFM 265c) */
                var box = c.querySelector('.pth-publish');
                box.innerHTML = '<p class="pth-publish-note pth-fail">' + esc(P.failSay || '') + '</p>' +
                  '<button class="primary-btn pth-publish-btn" type="button">' + esc(P.label || '') + '</button>' +
                  (P.skipLabel ? '<button class="ghost-btn pth-publish-skip" type="button">' + esc(P.skipLabel) + '</button>' : '');
                pubBtn = box.querySelector('.pth-publish-btn'); pubNote = box.querySelector('.pth-publish-note');
                wirePublish();
                var skip = box.querySelector('.pth-publish-skip');
                if (skip) App.armButton(skip, goOn);
              });
            });
          }
          wirePublish();
          if (keptCode) ed.set(keptCode);
          var stage = c.querySelector('.pyw-stage');
          var runBtn = c.querySelector('.pyrun-run');
          var verdict = c.querySelector('.pyrun-verdict');
          /* NOT CREATED YET, AND THAT IS THE POINT (K41b). A conversation panel
             with nothing in it and a console saying "nothing has run yet" are two
             more things to understand before she has written a line. */
          var chat = null, con = null;
          function needConsole() {
            if (!con) con = PyRun.console(stage, cfg.consoleLabels || {});
            return con;
          }
          function needChat() {
            if (!chat) {
              chat = PyRun.chat(stage, cfg.chatLabels || {});
              /* THE CONVERSATION HAPPENED FIRST, SO IT READS FIRST. The console
                 is created the moment RUN is pressed and the conversation only
                 when the program first asks, so appending in creation order put
                 the ANSWER above the questions that produced it — a transcript
                 out of order is a screen that has to be decoded. */
              if (con && con.node && chat.node) stage.insertBefore(chat.node, con.node);
            }
            return chat;
          }
          PyRun.load().catch(function () { /* reported honestly at RUN */ });

          wireChips(c, ed, function (i) {
            var t = pal[Number(i)];
            if (!t) return;
            ed.insert(String(t.line || ''));
            if (firstInsert && (b.firstInsertSay || cfg.firstInsertSay)) {
              firstInsert = false;
              if (!c.querySelector('.pye-first-note')) {
                var note = el('<p class="pye-first-note">' + fmtBold(b.firstInsertSay || cfg.firstInsertSay) + '</p>');
                c.querySelector('.pyp-palette').insertAdjacentElement('afterend', note);
              }
            }
          });
          var sb = c.querySelector('.pye-starter-btn');
          if (sb) {
            sb.onclick = function () {
              ed.set((b.starter || []).join('\n'));
              starterUsed = true;
              /* 30 Nov live walk (F-J3L3-7): the empty-box note goes once the shape fills the box */
              if (verdict && verdict.classList.contains('is-note')) { verdict.hidden = true; verdict.innerHTML = ''; }
              var box = c.querySelector('.pye-starter');
              if (box) {
                box.innerHTML = '<p class="pye-starter-done">' +
                  fmtBold(b.starterDoneSay || cfg.starterDoneSay || '') + '</p>';
              }
              ed.focus();
            };
          }

          function paintJobs(results, ran, stopped) {
            feats.forEach(function (f) {
              var row = c.querySelector('.pyf-item[data-f="' + f.id + '"]');
              if (!row) return;
              var hit = (results || []).find(function (r) { return r.id === f.id; });
              var ok = !!(hit && hit.ok);
              if (ok) state[f.id] = true;
              row.className = 'pyf-item ' + (ok ? 'is-matched' : (stopped ? 'is-stopped' : (ran ? 'is-notyet' : '')));
              var num = row.querySelector('.pyf-num');
              row.querySelector('.pyf-tag').textContent = ok
                ? (b.doneLabel || cfg.doneLabel || 'done')
                : (stopped ? (b.notCheckedLabel || cfg.notCheckedLabel || PY_SAY.notCheckedLabel)
                   : (ran ? (b.notYetLabel || cfg.notYetLabel || 'NOT YET')
                          : (b.pendingLabel || cfg.pendingLabel || 'not yet')));
              if (num) row.querySelector('.pyf-tag').insertBefore(num, row.querySelector('.pyf-tag').firstChild);
              var nu = row.querySelector('.pyf-nudge');
              var say = (!ok && ran && !stopped) ? jobNudge(f, results) : '';
              if (say) { nu.hidden = false; nu.textContent = say; }
              else { nu.hidden = true; nu.textContent = ''; }
            });
          }
          paintJobs([], false);

          /* AN ANSWER ABOUT CODE THAT IS NO LONGER THERE IS MARKED AS OLD (J2 L4 live
             walk, 26 Nov 2026): after she edited, the last run's adventure and verdict
             stayed bright on screen as if they described the new code. They stay
             readable, since the nudges are what she is fixing from, but they dim, and
             the room's own `staleSay` line says to press RUN again. */
          var lastRun = null;
          ed.area.addEventListener('input', function () {
            if (lastRun == null) return;
            var stale = String(ed.value()) !== lastRun;
            [verdict, stage, l4host].forEach(function (n) { if (n) n.classList.toggle('is-stale', stale); });
            var note = verdict.querySelector('.pyrun-stale');
            if (stale && !note && cfg.staleSay && !verdict.hidden) {
              verdict.insertAdjacentHTML('afterbegin', '<p class="pyrun-stale">' + esc(cfg.staleSay) + '</p>');
            } else if (!stale && note) note.parentNode.removeChild(note);
          });

          runBtn.onclick = function () {
            var code = ed.value();
            if (!String(code).trim()) {
              verdict.hidden = false;
              verdict.className = 'pyrun-verdict is-note';
              verdict.innerHTML = '<p>' + esc(b.emptySay || cfg.emptySay || PY_SAY.blankEmptySay) + '</p>';
              ed.focus();
              return;
            }
            keptCode = code;
            keepWip(code);
            lastRun = String(code);
            [verdict, stage, l4host].forEach(function (n) { if (n) n.classList.remove('is-stale'); });
            verdict.hidden = true;
            runBtn.disabled = true;
            attempts++;
            replies = [];
            if (chat) chat.clear();
            needConsole().running();
            /* the last run's path check goes when a new run starts (J2 L4 walk, 26 Nov 2026) */
            if (l4host) l4host.innerHTML = '';
            if (cfg.waitingSay) PyRun.waitNote(runBtn, cfg.waitingSay);
            var storyS = PyRun.storyRouter(cfg, needChat);
            liveRun = PyRun.start(code, {
              limitMs: Number(cfg.limitMs || 0) || undefined,
              onOut: storyS.onOut,
              /* the conversation ARRIVES with the first question, which is also
                 the first moment its label ("The conversation") means anything */
              inputfun: function (prompt) {
                storyS.flush();
                return needChat().ask(prompt, cfg.botWho || (cfg.chatLabels || {}).botWho, cfg.sendLabel)
                  .then(function (v) { replies.push(v); return v; });
              }
            });
            liveRun.p.then(function (res) {
              liveRun = null;
              PyRun.clearWaitNote(runBtn);
              storyS.flush();
              if (chat) chat.closeAsk();
              needConsole().show(res, pyErrWords(cfg, b));
              /* S2(b) — HIS "FIXES NOT RECOGNISED". This is the card he sat.
                 The run died on the spliced line, the probe pass died with it,
                 and the strip told him three jobs were NOT WORKING YET while
                 two of them were plainly done. Nothing is measured here, so
                 nothing is claimed; the console already says exactly what
                 Python said and one plain line under it says what to look at. */
              if (!res.ok) {
                attempts = Math.max(0, attempts - 1);
                paintJobs([], false, true);
                verdict.hidden = false;
                verdict.className = 'pyrun-verdict is-note';
                verdict.innerHTML = '<p>' + esc(b.runDiedSay || cfg.runDiedSay || PY_SAY.runDiedSay) + '</p>';
                runBtn.disabled = false;
                return;
              }
              if (!feats.length) {
                /* a staged build with no jobs strip is judged like an assembly
                   card: by its target, or — `check.kind: "clean"` (the twist and
                   the chain's cousins) — by having run clean and used the lines
                   the card names; the sentence for a missing line is the card's own */
                var kindS = String((b.check && b.check.kind) || 'target');
                var okS, usesMissingS = false;
                if (kindS === 'clean') {
                  okS = res.ok;
                  if (okS && b.check && b.check.uses && b.check.uses.length) {
                    usesMissingS = b.check.uses.some(function (frag) { return String(code).indexOf(frag) === -1; });
                    if (usesMissingS) okS = false;
                  }
                } else okS = PyRun.matches(res.out, b.target || []);
                settleStaged(res, okS, [], c, verdict, ed, runBtn, usesMissingS);
                return;
              }
              /* ---- THE L4 KINDS (§C13): the path check and the floor's judge ----
                 Judged by Fable's routines from OBSERVABLE EFFECTS, in a silent
                 second pass under her declared words / the card's own orders; her
                 console shows HER run only (the L3 verdict-pass rule). */
              if (PyRun.hasL4Probes(feats)) {
                l4host.innerHTML = '';
                var pathFeats = feats.filter(function (f) { return f.probe === 'scene-ask' || f.probe === 'path' || f.probe === 'different'; });
                var callFeats = feats.filter(function (f) { return f.probe === 'calls'; });
                var results = [];
                var chain = Promise.resolve();
                if (pathFeats.length) {
                  var wk = ((cfg.words && cfg.words.boxes) || []).map(function (bx) { return wordsVals[bx.key] || ''; });
                  var wordsNow = wk.length ? wk : ((b.check && b.check.words) || []);
                  chain = chain.then(function () {
                    return PyRun.checkPaths(code, {
                      words: wordsNow,
                      stranger: (b.check && b.check.stranger) || cfg.stranger || 'banana',
                      limitMs: Number(cfg.limitMs || 0) || undefined
                    }).then(function (r) {
                      pathFeats.forEach(function (f) {
                        var ok = false;
                        if (f.probe === 'scene-ask') ok = !!r.features['scene-ask'];
                        else if (f.probe === 'different') ok = !!r.features['different'];
                        else if (f.probe === 'path') {
                          var w = String(f.word || '');
                          ok = !!(w === 'w1' ? r.features['path-1'] : w === 'w2' ? r.features['path-2'] : r.features['catch-all']);
                        }
                        results.push({ id: f.id, ok: ok });
                      });
                      if (cfg.pathTable) l4host.insertAdjacentHTML('beforeend', PyRun.pathTableHtml(cfg.pathTable, r));
                    });
                  });
                }
                callFeats.forEach(function (f) {
                  chain = chain.then(function () {
                    return PyRun.checkCalls(code, {
                      fn: f.fn, args: PyRun.callArgsFor(f, b), reference: f.reference,
                      limitMs: Number(cfg.limitMs || 0) || undefined
                    }).then(function (r) {
                      results.push({ id: f.id, ok: !!r.allOk, stopped: !r.ok });
                      if (cfg.floor && r.ok) PyRun.renderFloor(l4host, cfg.floor, r, String(f.fn));
                    });
                  });
                });
                chain.then(function () {
                  var ordered = feats.map(function (f) {
                    return results.filter(function (r) { return r.id === f.id; })[0] || { id: f.id, ok: false };
                  });
                  var stoppedAll = ordered.length > 0 && ordered.every(function (r) { return r.stopped; });
                  paintJobs(ordered, true, stoppedAll);
                  var jobsAll = ordered.every(function (r) { return r.ok; });
                  /* every job done, but the shape's capital words still in her room: not ready to publish */
                  var caps = jobsAll ? PyRun.leftoverCaps(code, b.placeholders || cfg.placeholders) : [];
                  var all = jobsAll && !caps.length;
                  if (attempts === 1 && !b.optional) featureFirst = ordered.filter(function (r) { return r.ok; }).length;
                  settleStaged(res, all, ordered, c, verdict, ed, runBtn, false, true, caps);
                  setPublish(all);
                });
                return;
              }
              /* HER RUN IS HER RUN; the VERDICT is a second, silent pass under
                 fixed probe answers, so what the jobs strip reports is the same
                 every time and can never turn on a word she happened to type. */
              PyRun.checkFeatures(code, feats, {
                answers: b.probeAnswers || cfg.probeAnswers || [],
                limitMs: Number(cfg.limitMs || 0) || undefined,
                seed: Number(b.seed == null ? 4 : b.seed)
              }).then(function (out) {
                var results = out.results;
                paintJobs(results, true);
                var all = results.every(function (r) { return r.ok; });
                if (attempts === 1 && !b.optional) featureFirst = results.filter(function (r) { return r.ok; }).length;
                settleStaged(res, all, results, c, verdict, ed, runBtn);
              });
            });
          };
        }

        /* A JOB THAT DEPENDS ON OTHERS WAITS FOR THEM (J2 L4 live walk, 26 Nov 2026):
           "Both roads print the same words" was shown when one road had never run at
           all. A feature may name `waitFor` (the jobs it compares) and `waitNudge`
           (what to say until those pass); its own `nudge` is only said once they do. */
        function jobNudge(f, results) {
          if (!f) return '';
          var w = f.waitFor || [];
          var ready = w.every(function (id) {
            var h = (results || []).find(function (r) { return r.id === id; });
            return !!(h && h.ok);
          });
          return ready ? (f.nudge || '') : (f.waitNudge || '');
        }
        function settleStaged(res, ok, results, c, verdict, ed, runBtn, usesMissing, l4, caps) {
          var n = (results || []).filter(function (r) { return r.ok; }).length;
          /* every job done but capital words from the shape still in her room (J2 L4 walk, 26 Nov):
             the card's own heading and sentence, with the phrases named */
          var capsLeft = !ok && caps && caps.length ? caps : null;
          /* ---- THE HEADING IS COMPUTED FROM THE FEATURE LIST (J5) ----------
             His exhibit: "ALL FOUR" printed over a count of 3/3, at the exact
             moment of her success. The label was AUTHORED and the count was
             derived, so the two could disagree and one day did. Now only one of
             them is a fact and the other is made from it. */
          /* a build with no jobs never says "all five jobs done" (J2 L4 walk, 26 Nov 2026: the twist did) */
          var hasJobs = !!(b.features || []).length;
          var head = ok
            ? fill(hasJobs ? (cfg.matchedAllLabel || b.matchedAllLabel || cfg.matchedLabel || 'MATCHED')
                           : (b.matchedLabel || cfg.matchedLabel || 'MATCHED'), n)
            : fill((capsLeft && cfg.capsLabel) || cfg.notYetLabel || 'NOT YET', n);
          var say = ok ? (b.matchedSay || cfg.matchedSay || PY_SAY.matchedSay)
                       : (usesMissing ? ((b.check && b.check.usesSay) || b.notYetSay || cfg.notYetSay || PY_SAY.notYetSay)
                                      : (b.notYetSay || cfg.notYetSay || PY_SAY.notYetSay));
          if (capsLeft && cfg.capsSay) say = String(cfg.capsSay).replace('{caps}', capsLeft.join(', '));
          /* ONE ROW PER JOB, IN THE SAME WORDS AS THE PLAN AND THE STRIP — she
             reads the same sentence in all three places (DFM 144). */
          var rows = (results || []).map(function (r) {
            var fi = -1;
            var f = (b.features || []).filter(function (x, i) {
              if (x.id === r.id) { fi = i; return true; } return false;
            })[0] || {};
            return '<li class="pyv-row ' + (r.ok ? 'is-matched' : 'is-notyet') + '">' +
              '<span class="pyv-tag"><span class="pyf-num">' + (fi + 1) + '</span>' +
              esc(r.ok ? (b.doneLabel || cfg.doneLabel || 'done')
                : (b.notYetLabel || cfg.notYetLabel || 'NOT YET')) + '</span>' +
              '<span class="pyv-say">' + esc(f.label || '') + '</span></li>';
          }).join('');
          verdict.hidden = false;
          verdict.className = 'pyrun-verdict ' + (ok ? 'is-matched' : 'is-notyet');
          /* THE VERDICT REPEATS EVERY NOT YET JOB'S NUDGE (§C13, found in the
             pixels: the strip is a screen away from the run) — for the L4 kinds,
             so a card he has already sat says exactly what it said */
          var nudges = (l4 && !ok) ? (results || []).filter(function (r) { return !r.ok; }).map(function (r) {
            var fi = -1, f = null;
            (b.features || []).forEach(function (x, i) { if (x.id === r.id) { f = x; fi = i; } });
            var say = jobNudge(f, results);
            return say ? '<li><b>' + esc(String(cfg.jobWord || 'Job') + ' ' + (fi + 1) + ':') + '</b> ' + esc(say) + '</li>' : '';
          }).join('') : '';
          verdict.innerHTML = '<p class="pyrun-vtag">' + esc(head) + '</p>' +
            (rows ? '<ol class="pyv-list">' + rows + '</ol>' : '') +
            '<p class="pyrun-vsay">' + esc(fill(say, n)) + '</p>' +
            (nudges ? '<ol class="pyv-nudges">' + nudges + '</ol>' : '');
          PyRun.verdictInView(verdict);
          if (!ok) { runBtn.disabled = false; return; }
          if (attempts === 1 && !(b.features || []).length) cleanFirst++;
          /* the Swap reads this draft — unchanged from the shape he approved */
          if (b.saveAs && ctx.saveDraft) {
            var keep = String(ed.value());
            if (keep.length <= 3000) {
              var d = App.state.draft || ctx.draft || {};
              d[String(b.saveAs)] = keep;
              /* the passed room is kept; its half-way copy goes, so the draft stays small */
              if (wipKey) { delete d[wipKey]; if (wipTimer) { clearTimeout(wipTimer); wipTimer = 0; } }
              if (cfg.words && Object.keys(wordsVals).length) d[String(b.saveAs) + 'Words'] = wordsVals;
              ctx.saveDraft(d);
            }
          }
          /* A ROOM THAT PUBLISHES IS NOT LOCKED AND CARRIES NO CONTINUE OF ITS OWN
             (§C13): the way on is the PUBLISHED card's button, and she may still
             edit and press RUN again before she publishes */
          if (cfg.publish && !b.optional) { runBtn.disabled = false; return; }
          ed.lock();
          c.querySelectorAll('.pyp-chip').forEach(function (n2) { n2.disabled = true; });
          /* once the refusable extra works, its Continue is the way on: the skip row under it goes,
             so two buttons that do the same thing never sit one above the other (J2 L4 cold read, 26 Nov 2026) */
          var skipRow = c.querySelector('.pyrun-stop'); if (skipRow && skipRow.parentNode) skipRow.parentNode.hidden = true;
          if (cfg.extrasMode) {
            doneJobs[b.id] = true;
            matchedJob();
            var backS = c.querySelector('.pyrun-back');
            if (backS) backS.className = 'primary-btn pyrun-back';
            return;
          }
          if (!b.sendCard) keepMatched();
          var last = (at + 1 >= builds.length);
          var go = el('<button class="primary-btn" type="button">' +
            esc(last ? (cfg.continueLabel || 'Continue') : (cfg.nextBuildLabel || 'Next step')) + '</button>');
          verdict.appendChild(go);
          App.armButton(go, function () {
            at++; if (at < builds.length) { global.scrollTo(0, 0); startBuild(); } else done();
          });
          if (b.sendCard) drawCardSend(verdict, res, b);
        }

        /* THE OFFER CARD IS THE PLAN FOR AN OPTIONAL EXTRA (DFM 265's shape):
           it has already said what the job is and let her refuse it, so a second
           plan face would be a screen for nothing. */
        if (b.optional) bench(); else plan();
      }

      function startBuild(accepted) {
        /* leaving a card while a program is waiting at input() must settle that
           program, never leave it suspended under the next screen (DFM 143/265c) */
        if (liveRun) { try { liveRun.abandon(); } catch (e) { /* already settled */ } liveRun = null; }
        keepAt();
        if (builds[at] && builds[at].optional && !accepted) { offerExtra(); return; }
        buildJob(builds[at]);
        var mode = String((builds[at] || {}).mode || cfg.mode || 'assemble');
        if (mode === 'worked') { startWorked(); return; }
        if (mode === 'editor') {
          /* K41's staged shape, config-gated per build; the wall shape is what
             the unstaged path still renders, and nothing on the platform is on
             it any more. */
          if (builds[at] && builds[at].staged) { startEditorStaged(); return; }
          startEditor(); return;
        }
        host.innerHTML = '';
        var isExtra = !!cfg.extrasMode;
        var b = builds[at];
        var lines = b.lines || [];
        var placed = [];                 // source indices, in her order
        var vals = {};                   // blank key -> typed value
        /* A GAP CAN ARRIVE WITH SOMETHING ALREADY IN IT — the worked card's rule
           (see startWorked), now on a tray line too: the planted mistake sits in
           the gap, she runs it as it is, Python says so, and she fixes THAT gap
           (j3-04's swap job, DFM 197 14 Sep 2026). A gap without `pre` is empty,
           as every gap was. */
        lines.forEach(function (L) {
          (L.blanks || []).forEach(function (bl) { if (bl.pre != null && vals[bl.key] == null) vals[bl.key] = String(bl.pre); });
        });
        var attempts = 0;
        /* ---- LINES ALREADY IN PLACE (§C13, j2-04 training-3 and its extras) ----
           `fixedTop` renders LOCKED at the top of Your program — read, not moved,
           and included in the run — with `fixedTopLabel` saying so; `fixedBlanks`
           are gaps INSIDE those fixed lines (one key may fill two slots, as the
           fourth-road question does), typed like any other gap. A build that
           names neither renders byte for byte as it did. */
        var fixedTop = b.fixedTop || [];
        var fixedBlanks = b.fixedBlanks || [];
        function fixedLineHtml(t) {
          var html = esc(t);
          fixedBlanks.forEach(function (bl) {
            var slot = esc(bl.slot || '____');
            while (html.indexOf(slot) !== -1) {
              html = html.replace(slot, '<input class="pyrun-blank pyrun-fixed-blank" type="text" data-key="' + esc(bl.key) + '" size="' +
                Number(bl.size || 8) + '" maxlength="' + Number(bl.max || 40) + '" autocomplete="off" spellcheck="false" ' +
                'aria-label="' + esc(bl.label || 'type here') + '" placeholder="' + esc(bl.ph || '') + '">');
            }
          });
          return html;
        }
        var fixedHtml = fixedTop.length
          ? '<div class="pyp-fixed"><p class="pyp-fixed-label">' + esc(b.fixedTopLabel || '') + '</p><ol class="pyp-fixed-list">' +
            fixedTop.map(function (t) { return '<li class="pyp-fixed-line"><code>' + fixedLineHtml(t) + '</code></li>'; }).join('') + '</ol>' +
            (fixedBlanks.length ? '<p class="pyrun-blank-hint pyp-fixed-hint">' + esc(fixedBlanks.map(function (bl) { return bl.label; }).filter(Boolean).join(' · ')) + '</p>' : '') +
            '</div>'
          : '';
        /* ---- THE TRAY SHUFFLE — DFM 258, HIS RULING, 25 Aug 2026 -----------
           His words, sitting j2-02's build: "the first four lines were the
           correct ones for me, in that exact order, the lines on the left
           should be shuffled and you should know this and apply this for ALL
           similar activities."
           He was right and it was worse than he saw: this tray had NO shuffle
           at all — it rendered `lines[]` in authored order — while the snap
           desk shuffles its Python column, marked-question options have
           shuffled by law since 22 July, and parsons is authored-scrambled with
           a permutation key. The tray was the one assembly surface on the
           platform with no protection, and every build in BOTH Lesson 2s
           authors its correct lines first, in program order, because that is
           how the source stays readable.
           THE GUARANTEE IS A DERANGEMENT, not merely "not the same order", and
           the difference matters. A plain reshuffle can legitimately leave the
           first four lines first and in order — rare, but a blocking gate that
           fails once in a few hundred runs is a gate people learn to re-run
           (DFM 146a). Requiring that NO line is served at its authored index
           makes the property deterministic: the solution can never be served
           first, in order, whatever the draw, so the harness can assert it
           every time rather than usually.
           Marking is output-based, so display order is free (spec §D); blanks
           are keyed by `bl.key` and never by position, so nothing a pupil types
           moves with the shuffle. */
        var trayOrder = derangedOrder(lines.length);

        /* no step strip in the extras zone: three jobs in a row would read as a
           sequence she has to finish, and the whole point is that she may do one,
           or none, and leave whenever the room is told to finish */
        var stepStrip = (!isExtra && builds.length > 1)
          ? '<div class="pyrun-steps">' + builds.map(function (x, i) {
              return '<span class="pyrun-step' + (i < at ? ' done' : (i === at ? ' now' : '')) + '">' +
                esc(x.tab || String(i + 1)) + '</span>';
            }).join('') + '</div>'
          : '';

        var c = el('<div class="card pyrun-card" data-build="' + esc(b.id || '') + '">' +
          stepStrip +
          '<h2 class="pyrun-goal">' + fmtBold(b.goalLine || '') + '</h2>' +
          /* ---- THE ACTION COMES FIRST, AND IT IS A REAL NUMBERED LIST -------
             His verdict on training build 3a, 27 Aug 2026: "VERY confusing". The
             card opened with a paragraph that described the two planted MISTAKES
             before it had said what she was being asked to DO — DFM 151's own
             fault ("the card must say what she is being asked to do, how she does
             it, and what the finished thing should be", in that order), with a
             sequence buried in prose, which DFM 171 renders one-per-line.
             So the ACTIONS are a numbered list at the top of the card, and the
             description of the mistakes follows them. A build that authors no
             `actions` renders exactly as it did (config-gated, control asserted). */
          ((b.actions && b.actions.length)
            ? '<ol class="pyrun-actions">' +
              b.actions.map(function (a) { return '<li>' + fmtBold(a) + '</li>'; }).join('') + '</ol>'
            : '') +
          (b.brief ? '<p class="pyrun-brief">' + fmtBold(b.brief) + '</p>' : '') +
          /* ---- THE TARGET BLOCK RENDERS ONLY WHEN IT HAS SOMETHING IN IT ----
             His find, 27 Aug 2026: "a wee white line" at the top of training
             build 3a, right where a reader's eye starts. This block was drawn on
             EVERY build — a lead paragraph and an expected-output <pre> — and a
             build that is checked by RUNNING authors neither, so an empty orange
             shell with a blank white strip in it shipped above the instruction
             (DFM 42/184's empty-element class).
             AN ABSENCE IS NOT AN ANSWER, so where the block goes the card now
             SAYS, in words a pupil reads, that there is nothing to copy and how
             the build is checked instead. The sentence is content-owned, so it
             goes through the language gate and carries a read-aloud record like
             every other pupil sentence (DFM 190d/192g).
             A build that DOES author a target renders byte-identically — the
             control asserts it, and eleven signed-off lessons depend on it. */
          ((b.target && b.target.length)
            ? '<div class="pyrun-target"><p class="pyrun-target-lead">' + esc(cfg.targetLead || '') + '</p>' +
              '<pre class="pyrun-target-out">' + esc(b.target.join('\n')) + '</pre></div>'
            : ((b.runCheckedSay || cfg.runCheckedSay)
              ? '<p class="pyrun-runcheck">' + fmtBold(b.runCheckedSay || cfg.runCheckedSay) + '</p>'
              : '')) +
          /* ---- S10: A FREE-WRITING CARD SHOWS WHAT FINISHED LOOKS LIKE -----
             His second sit, on the weekend job: "unreadable as a task". The
             card had no picture of success. A build with a TARGET shows the
             exact output it is aiming at; a build whose words are HERS can show
             no such thing — and the answer had been to show nothing, so she was
             left with three gap labels floating over a program and no idea what
             a finished run was supposed to look like.
             So a free-writing card carries ONE WAY IT COULD GO: a short worked
             exchange in the same shape as the conversation panel below it, and
             labelled, unmissably, as one way and not the way (DFM 210 — the
             finished answer never appears, and this is somebody else's bot
             talking about somebody else's weekend). Content-owned and
             config-gated: a build that names no `example` renders byte for byte
             as it does today, which is what keeps eleven signed-off lessons
             where they are. */
          ((b.example && b.example.lines && b.example.lines.length)
            ? '<div class="pyrun-example">' +
              '<p class="pyrun-example-lead">' + fmtBold(b.example.lead || '') + '</p>' +
              '<div class="pyrun-example-log">' + b.example.lines.map(function (ln) {
                var mine = String(ln.who || 'bot') === 'you';
                return '<div class="pyx-row is-' + (mine ? 'user' : 'bot') + '">' +
                  '<span class="pyx-who">' + esc(mine
                    ? ((cfg.chatLabels || {}).userWho || 'You')
                    : ((cfg.chatLabels || {}).botWho || 'The bot')) + '</span>' +
                  '<span class="pyx-text">' + esc(String(ln.text || '')) + '</span></div>';
              }).join('') + '</div>' +
              (b.example.after ? '<p class="pyrun-example-after">' + fmtBold(b.example.after) + '</p>' : '') +
              '</div>'
            : '') +
          '<p class="pyrun-how">' + fmtBold(cfg.howLine || '') + '</p>' +
          '<div class="pyrun-cols">' +
          '<div class="pyrun-tray"><h3>' + esc(cfg.trayLabel || 'The lines') + '</h3><div class="pyt-list"></div></div>' +
          '<div class="pyrun-prog"><h3>' + esc(cfg.progLabel || 'Your program') + '</h3>' + fixedHtml + '<ol class="pyp-list"></ol></div>' +
          '</div>' +
          '<p class="case-locked-note pyrun-locked-note">' + esc(cfg.lockedNote || PY_SAY.lockedNote) + '</p>' +
          '<button class="primary-btn pyrun-run" type="button" disabled>' + esc(cfg.runLabel || 'Run my program') + '</button>' +
          '<div class="pyrun-console-host"></div>' +
          '<div class="pyl4-host"></div>' +
          '<div class="pyrun-verdict" hidden></div>' +
          /* DFM 265(c): THE WAY OUT IS ON EVERY SCREEN. Not on the hub only, and
             not revealed once the job is finished — a pupil told "time up" is half
             way through a tray, and that is exactly the screen the control has to
             be on. Both controls are live from the moment the card mounts; neither
             is ever disabled. */
          (isExtra ? '<div class="rung-actions pyrun-exit-row">' +
            '<button class="ghost-btn pyrun-back" type="button">' + esc(cfg.backLabel || 'Back') + '</button>' +
            '<button class="ghost-btn pyrun-finish" type="button">' + esc(finishLabel()) + '</button>' +
            '</div>'
            /* AND THE SAME LAW ON A REFUSABLE EXTRA BUILD (265c): the way out is
               on the card itself, live from the moment it mounts, so "nearly time
               up" is one press away from the badge rather than a half-done tray */
            : (b.optional ? '<div class="rung-actions pyrun-exit-row">' +
              '<button class="ghost-btn pyrun-stop" type="button">' + esc(b.stopLabel || cfg.stopLabel || '') + '</button>' +
              '</div>' : '')) +
          '</div>');
        host.appendChild(c);
        if (isExtra) {
          App.armButton(c.querySelector('.pyrun-back'), function () { hub(); });
          App.armButton(c.querySelector('.pyrun-finish'), function () { done(); });
        }
        if (b.optional) App.armButton(c.querySelector('.pyrun-stop'), function () { done(); });

        var tray = c.querySelector('.pyt-list');
        var prog = c.querySelector('.pyp-list');
        var trayZone = c.querySelector('.pyrun-tray'), progZone = c.querySelector('.pyrun-prog');
        var runBtn = c.querySelector('.pyrun-run');
        var lockedNote = c.querySelector('.pyrun-locked-note');
        var verdict = c.querySelector('.pyrun-verdict');
        /* A FADED CARD CAN ALSO BE A CONVERSATION (opt-in, so both Lesson 2s
           render byte-identically). The third rung of a worked -> assemble ->
           faded ladder about a chatbot has to actually ask a question, or the
           ladder stops teaching the thing it was built for one step from the
           top. Where a card holds a conversation, what counts as RIGHT is that
           the program ran clean and used what the person typed — an exact
           expected-output compare cannot be authored against words she supplies. */
        var chatB = b.chat ? PyRun.chat(c.querySelector('.pyrun-console-host'), cfg.chatLabels || {}) : null;
        var repliesB = [];
        var con = PyRun.console(c.querySelector('.pyrun-console-host'), cfg.consoleLabels || {});
        /* warm the runtime while she is still reading, so RUN is not the first
           thing that ever waits on a megabyte (DFM 42's family) */
        PyRun.load().catch(function () { /* reported honestly at RUN, not here */ });

        /* ---- code assembly, blanks substituted where she typed them ---- */
        function codeOf() {
          var top = fixedTop.map(function (t) {
            var line = String(t);
            fixedBlanks.forEach(function (bl) {
              var slot = bl.slot || '____';
              while (line.indexOf(slot) !== -1) line = line.replace(slot, String(vals[bl.key] == null ? '' : vals[bl.key]));
            });
            return line;
          });
          return top.concat(placed.map(function (si) {
            var L = lines[si];
            var t = String(L.t || '');
            (L.blanks || []).forEach(function (bl) {
              t = t.replace(bl.slot || '____', String(vals[bl.key] == null ? '' : vals[bl.key]));
            });
            return t;
          })).join('\n');
        }
        function emptyBlank() {
          for (var f = 0; f < fixedBlanks.length; f++) {
            var fv = vals[fixedBlanks[f].key];
            if (fv == null || !String(fv).trim()) return fixedBlanks[f];
          }
          for (var i = 0; i < placed.length; i++) {
            var bls = lines[placed[i]].blanks || [];
            for (var k = 0; k < bls.length; k++) {
              var v = vals[bls[k].key];
              if (v == null || !String(v).trim()) return bls[k];
            }
          }
          return null;
        }
        /* the gaps inside the fixed lines: one key, every slot that carries it */
        if (fixedBlanks.length) {
          c.querySelectorAll('.pyp-fixed .pyrun-blank').forEach(function (inp) {
            var k = inp.getAttribute('data-key');
            if (vals[k] != null) inp.value = vals[k];
            inp.addEventListener('input', function () {
              vals[k] = inp.value;
              c.querySelectorAll('.pyp-fixed .pyrun-blank[data-key="' + k + '"]').forEach(function (o) { if (o !== inp) o.value = inp.value; });
            });
            inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') ev.preventDefault(); });
          });
        }

        /* ---- DFM 272's config gate ------------------------------------
           The DEFAULT is the shipped behaviour, so every lesson that does not
           name the field renders and behaves exactly as it did — which is what
           keeps the two signed-off Lesson 2s untouched until he says the word
           (DFM 221's report-never-fix rule, and the config-gate precedent that
           has kept every locked lesson byte-identical since DFM 176). j2-03 and
           j3-03 set it to false. */
        var clickEjects = cfg.trayClickEject !== false;
        var takeBackLabel = String(cfg.takeBackLabel || PY_SAY.takeBack);

        /* ---- pointer drag, with click as an equal citizen -------------- */
        /* ---- AND IT IS MEASURED ON HOW IT FEELS (his 27 Aug 2026 find) ----
           The shipped gesture read `getBoundingClientRect()` on both zones on
           EVERY pointermove and wrote the ghost's transform synchronously on
           every event. Each rect read forces the browser to lay the whole page
           out again, mid-gesture, and a mouse reporting at 240 Hz then asks for
           240 layouts and 240 style writes a second inside a 60 Hz frame. That
           is the jank, and his question "was the harness shite?" was fair: the
           old gate proved the drag WORKED and measured nothing about how it
           felt, so it could never have failed on this.
           NOTHING MOVES UNDER A DRAGGED GHOST, so every rect this gesture will
           ever need is read ONCE, when the gesture starts, and the drop index is
           computed from those cached midpoints for the rest of it. The ghost is
           written inside requestAnimationFrame — one write per frame, whatever
           the mouse's report rate. `qa-drag-smooth` counts both, on both
           engines, with the engine he sat as the failing control, and proves in
           the same run that the row still lands in exactly the same place. */
        var ghost = null, suppressClick = false, dragEndAt = 0;
        var geo = null, raf = 0, ptrX = 0, ptrY = 0, lastZone = '';
        function inRect(r, x, y) {
          return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        }
        /* every rect the gesture needs, read once, at the moment it starts */
        function snapGeometry() {
          var mids = [];
          Array.prototype.slice.call(prog.querySelectorAll('li:not(.pyp-empty)')).forEach(function (li) {
            var b = li.getBoundingClientRect();
            mids.push(b.top + b.height / 2);
          });
          return { prog: progZone.getBoundingClientRect(), tray: trayZone.getBoundingClientRect(), mids: mids };
        }
        function indexFromMids(mids, clientY) {
          for (var i = 0; i < mids.length; i++) if (clientY < mids[i]) return i;
          return mids.length;
        }
        /* the live read, kept for the paths that are NOT a drag (there is no
           cached geometry when nothing is being dragged) */
        function dropIndexAt(clientY) {
          var lis = Array.prototype.slice.call(prog.querySelectorAll('li:not(.pyp-empty)'));
          for (var i = 0; i < lis.length; i++) {
            var r = lis[i].getBoundingClientRect();
            if (clientY < r.top + r.height / 2) return i;
          }
          return lis.length;
        }
        /* a finished card takes every line out of service. A real <button> has
           `disabled`; a gap-carrying row is a div and has nothing of the kind, so
           it says so the way an announced control must (aria-disabled) and every
           handler asks before it acts. */
        function outOfService(node) {
          return !!(node.disabled || node.getAttribute('aria-disabled') === 'true');
        }
        function wire(node, si, isPlaced) {
          /* ENTER PLACES; SPACE NEVER DOES (DFM 267f). Only the gap-carrying rows
             need this: a real <button> already does the right thing natively, and
             adding a second Enter here would fire it twice. */
          if (node.tagName !== 'BUTTON') {
            node.addEventListener('keydown', function (e) {
              if (outOfService(node)) return;
              if (e.target && /input|textarea/i.test(e.target.tagName)) return;   /* she is typing */
              if (e.key !== 'Enter') return;
              e.preventDefault();
              if (isPlaced) take(si); else put(si, null);
            });
          } else if (!clickEjects && isPlaced) {
            /* A REAL <button> WHOSE CLICK NO LONGER REMOVES STILL HAS TO ANSWER
               ENTER (DFM 272's own wording: Enter is a deliberate act and it
               stays). `preventDefault` on the keydown cancels the button's own
               synthesised click, so the row is taken back exactly once. */
            node.addEventListener('keydown', function (e) {
              if (outOfService(node)) return;
              if (e.target && /input|textarea/i.test(e.target.tagName)) return;
              if (e.key !== 'Enter') return;
              e.preventDefault();
              take(si);
            });
          }
          node.addEventListener('pointerdown', function (e) {
            /* a press on a typing blank is TYPING, never a drag */
            if (e.target && /input/i.test(e.target.tagName)) return;
            if (outOfService(node)) return;
            if (e.button != null && e.button !== 0) return;
            var sx = e.clientX, sy = e.clientY, moved = false;
            /* ONE WRITE PER FRAME, and the zone highlight only when the zone
               actually changes — a class written on every event is a style
               invalidation on every event, for a screen that already looks
               exactly like that. */
            function paint() {
              raf = 0;
              if (!ghost || !geo) return;
              ghost.style.transform = 'translate(' + (ptrX + Number(ghost.dataset.dx)) + 'px,' +
                (ptrY + Number(ghost.dataset.dy)) + 'px)';
              var zone = inRect(geo.prog, ptrX, ptrY) ? 'prog'
                : (inRect(geo.tray, ptrX, ptrY) ? 'tray' : '');
              if (zone === lastZone) return;
              lastZone = zone;
              progZone.classList.toggle('drop-here', zone === 'prog');
              trayZone.classList.toggle('drop-back', zone === 'tray');
            }
            /* THE GESTURE IS DragKit's (Orla's photo, 7 Oct 2026): it ends exactly
               once however it ends, and only a real release drops. */
            var gest = DragKit.start(node, e, {
              move: function (ev) {
                if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 6) return false;
                if (!moved) {
                  moved = true;
                  node.classList.add('dragging');
                  var r = node.getBoundingClientRect();
                  ghost = node.cloneNode(true);
                  ghost.className = 'pyrun-line pyrun-ghost';
                  ghost.setAttribute('data-drag-ghost', '');
                  ghost.style.width = r.width + 'px';
                  /* held where she PRESSED, not where the pointer had got to by
                     the time the drag counted — or the copy jumps sideways by
                     that distance the moment it lifts */
                  ghost.dataset.dx = String(r.left - sx);
                  ghost.dataset.dy = String(r.top - sy);
                  ghost.style.transform = 'translate(' + r.left + 'px,' + r.top + 'px)';
                  document.body.appendChild(ghost);
                  /* `.dragging` only changes opacity, so nothing has moved and
                     these rects are the same ones a live read would return */
                  geo = snapGeometry();
                  lastZone = '';
                }
                ptrX = ev.clientX; ptrY = ev.clientY;
                if (!raf) raf = requestAnimationFrame(paint);
                return true;
              },
              /* the page scrolled under the drag: the cached zones moved with it */
              scroll: function () {
                if (!moved) return;
                geo = snapGeometry();
                lastZone = '';
                if (!raf) raf = requestAnimationFrame(paint);
              },
              end: function (released, x, y) {
                if (raf) { cancelAnimationFrame(raf); raf = 0; }
                if (ghost) { ghost.remove(); ghost = null; }
                node.classList.remove('dragging');
                progZone.classList.remove('drop-here'); trayZone.classList.remove('drop-back');
                lastZone = '';
                var g = geo; geo = null;
                /* a drag that ended WITHOUT a release drops nothing */
                if (!moved || !released) return;
                suppressClick = true; dragEndAt = Date.now();
                if (inRect(g && g.tray, x, y)) take(si);
                else if (inRect(g && g.prog, x, y)) {
                  put(si, g ? indexFromMids(g.mids, y) : dropIndexAt(y));
                }
              }
            });
            /* a fresh press: whatever click an earlier drag meant to swallow has
               gone (when the drop redraws the line, that click never arrives, and
               the flag used to eat her NEXT real click instead) */
            if (gest) suppressClick = false;
          });
          node.addEventListener('click', function (e) {
            if (e.target && /input/i.test(e.target.tagName)) return;
            if (outOfService(node)) return;
            /* the tail of a drag — but only its own, a moment after it */
            if (suppressClick) { suppressClick = false; if (Date.now() - dragEndAt < 800) return; }
            /* ---- A SINGLE CLICK NEVER DESTROYS PLACED WORK — DFM 272 -------
               His find, 27 Aug 2026, on training build 3b: "the third line was
               put back over to the left". He was typing into the gaps on the
               lines around it; one stray click on a placed line's BODY threw it
               back to the tray, silently, and the run then failed with an
               honest error about a box name he had never mistyped. Placing and
               removing were the same gesture, so the gesture that builds was
               the gesture that unbuilds.
               Removal is now a deliberate act: drag it back to the tray, press
               Enter on it, or press its own labelled control. The body click
               does nothing at all. */
            if (isPlaced && !clickEjects) return;
            if (isPlaced) take(si); else put(si, null);
          });
        }
        function put(si, at2) {
          var i = placed.indexOf(si);
          if (i !== -1) placed.splice(i, 1);
          if (at2 == null || at2 > placed.length) at2 = placed.length;
          placed.splice(at2, 0, si);
          render();
        }
        function take(si) {
          var i = placed.indexOf(si);
          if (i !== -1) { placed.splice(i, 1); render(); }
        }

        function lineHtml(L, cls, si) {
          var t = esc(String(L.t || ''));
          (L.blanks || []).forEach(function (bl) {
            var slot = esc(bl.slot || '____');
            t = t.replace(slot, '<input class="pyrun-blank" type="text" spellcheck="false" autocomplete="off" ' +
              'data-key="' + esc(bl.key) + '" size="' + (Number(bl.size) || 8) + '" maxlength="' + (Number(bl.max) || 24) + '" ' +
              'aria-label="' + esc(bl.label || 'type here') + '" placeholder="' + esc(bl.ph || '') + '">');
          });
          /* THE ONE SENTENCE THAT SAYS WHAT TO TYPE WAS INVISIBLE (j3-02 cold read, 19 Aug
             2026). `bl.label` reached the input's `aria-label` and nowhere else, so a sighted
             pupil with a mouse saw the placeholder and nothing more — "type it" for the
             theatre name, and a bare "0" for BOTH of build 4's numbers with nothing saying
             which was the price and which the seats. Four sentences written to the standard
             and then hidden. They now render as a caption on the line that owns the gap, and
             the aria-label stays exactly as it was for a screen reader. */
          var hints = (L.blanks || []).map(function (bl) { return bl.label; }).filter(Boolean);
          var hint = hints.length
            ? '<span class="pyrun-blank-hint">' + esc(hints.join(' · ')) + '</span>' : '';

          /* ---- THE SPACE BAR BELONGS TO TYPING — DFM 267(f), his find, 26 Aug 2026
             He typed THE HARBOUR LIGHT into build 3's gap and the whole line threw
             itself between The lines and Your program, twice — once per space.
             THE CAUSE WAS THIS TAG. A line rendered as a `<button>`, and a typed
             blank's `<input>` sat nested inside it: interactive content inside
             interactive content, which HTML's own content model forbids. A button
             owns the space bar, so Space activated the ANCESTOR, and the click it
             synthesises carries the button as `e.target` — so the guard four
             functions below ("a press on a typing blank is TYPING, never a drag"),
             which reads `e.target`, could never see the input at all. The guard was
             correct and unreachable.
             THE LAW IT WRITES: no interactive input is ever nested inside an
             interactive control. So a line that CARRIES A GAP is not a button: it is
             a row that is tabbable, announced as a button, and placed by Enter —
             while Space is left to the only thing a pupil could possibly mean by it
             while her caret is in a box. A line with NO gap stays a real `<button>`,
             because native keyboard behaviour is exactly right for those and there
             is nothing to protect. `qa-nested-interactive` audits the rendered DOM of
             every assembly card of every lesson (a grep cannot see this: the nesting
             happens at render) and types his own sentence with real key presses. */
          if ((L.blanks || []).length) {
            var say = String(L.t || '').replace(/\s+/g, ' ').trim();
            return '<div class="pyrun-line has-blank ' + cls + '" role="button" tabindex="0" ' +
              'draggable="false" data-si="' + si + '" ' +
              'aria-label="' + esc(say + ' — press Enter to move this line') + '">' +
              '<code>' + t + '</code>' + hint + '</div>';
          }
          return '<button class="pyrun-line ' + cls + '" type="button" draggable="false" data-si="' + si + '"><code>' + t + '</code>' + hint + '</button>';
        }
        function wireBlanks(root) {
          root.querySelectorAll('.pyrun-blank').forEach(function (inp) {
            var k = inp.getAttribute('data-key');
            if (vals[k] != null) inp.value = vals[k];
            inp.addEventListener('input', function () { vals[k] = inp.value; arm(); });
            inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') ev.preventDefault(); });
          });
        }
        function arm() {
          var enough = placed.length > 0;
          runBtn.disabled = !enough;
          lockedNote.hidden = enough;
          markStaleT();
        }
        /* AN ANSWER ABOUT LINES THAT HAVE MOVED IS MARKED AS OLD (V91, J3 L2 live walk,
           26 Nov 2026): the typed editor already dimmed its last verdict once she edited;
           the line tray did not, so NOT YET and its pointer stayed bright under a program
           she had already changed. Same dim, same `staleSay` line where the chunk has one. */
        var lastRunT = null;
        function markStaleT() {
          if (lastRunT == null || verdict.hidden || verdict.classList.contains('is-matched')) return;
          var st = codeOf() !== lastRunT;
          [verdict, c.querySelector('.pyrun-console-host'), c.querySelector('.pyl4-host')].forEach(function (n) {
            if (n) n.classList.toggle('is-stale', st);
          });
          var note = verdict.querySelector('.pyrun-stale');
          if (st && !note && cfg.staleSay) verdict.insertAdjacentHTML('afterbegin', '<p class="pyrun-stale">' + esc(cfg.staleSay) + '</p>');
          else if (!st && note) note.parentNode.removeChild(note);
        }
        /* V103: the same hold as the build-it Blocks panel (29 Nov live walk, J1 L4). The tray keeps
           the height it had with every line in it, so a click never lands on what slid up beneath. */
        function holdTray() {
          if (trayZone.dataset.held || !trayZone.offsetHeight || !tray.querySelector('.in-tray')) return;
          trayZone.style.minHeight = trayZone.offsetHeight + 'px';
          trayZone.dataset.held = '1';
        }
        function render() {
          holdTray();
          tray.innerHTML = ''; prog.innerHTML = '';
          /* the tray is drawn in the SERVED order (DFM 258), not the authored
             one; `si` stays the authored index everywhere else, so placement,
             blanks and the assembled code are untouched by it */
          trayOrder.forEach(function (si) {
            var L = lines[si];
            if (!L || placed.indexOf(si) !== -1) return;
            var n = el(lineHtml(L, 'in-tray', si));
            wire(n, si, false); wireBlanks(n);
            tray.appendChild(n);
          });
          if (!tray.children.length) tray.appendChild(el('<p class="pt-empty">' + esc(cfg.trayEmpty || PY_SAY.trayEmpty) + '</p>'));
          holdTray();
          placed.forEach(function (si, i) {
            /* HER LINES CARRY PYTHON'S OWN NUMBERS (J2 L4 walk, 26 Nov 2026). Under
               five locked lines numbered 1-5 hers restarted at 1, so "SyntaxError ...
               line 9" named a number that was on no line she could see — and every
               lesson tells her to look "on that line". The program Python runs is the
               locked lines then hers (codeOf), so hers count on from the last locked one.
               With no locked lines this is i + 1, exactly as before. */
            var li = el('<li><span class="pyp-num">' + (fixedTop.length + i + 1) + '.</span>' + lineHtml(lines[si], 'placed', si) + '</li>');
            /* BY CLASS, never "the first button in the li" — a gap-carrying row is
               not a <button> any more (DFM 267f), and the same habit is what killed
               "Start climbing" and then "Run the inspection again" (DFM 143a). */
            wire(li.querySelector('.pyrun-line'), si, true); wireBlanks(li);
            /* THE LABELLED WAY BACK (DFM 272). It is a SIBLING of the row, never
               a child of it: the row is a real <button> where it has no gap, and
               a control inside a control is the fault 267(f) closed. It says what
               it removes — the label plus the row's own line — so it is announced
               rather than decoded (DFM 149's family). */
            if (!clickEjects) {
              var say = String(lines[si].t || '').replace(/\s+/g, ' ').trim();
              var tb = el('<button class="ghost-btn take-back" type="button" aria-label="' +
                esc(takeBackLabel + ': ' + say) + '">' + esc(takeBackLabel) + '</button>');
              tb.addEventListener('click', function (e) {
                e.stopPropagation();
                if (outOfService(li.querySelector('.pyrun-line'))) return;
                take(si);
              });
              li.appendChild(tb);
            }
            prog.appendChild(li);
          });
          if (!placed.length) prog.appendChild(el('<li class="pyp-empty">' + esc(cfg.progEmpty || PY_SAY.progEmpty) + '</li>'));
          arm();
        }
        render();

        runBtn.onclick = function () {
          /* THE BLANK REFUSAL EXPLAINS ITSELF (spec §D's landmark, DFM 205's
             law): an empty box never fails silently and never fails mutely. */
          var miss = emptyBlank();
          if (miss) {
            verdict.hidden = false;
            verdict.className = 'pyrun-verdict is-note';
            verdict.innerHTML = '<p>' + esc(cfg.blankEmptySay || PY_SAY.blankEmptySay) + '</p>';
            var inp = c.querySelector('.pyrun-blank[data-key="' + miss.key + '"]');
            if (inp) { inp.classList.add('wants'); inp.focus(); }
            lastRunT = null;
            [verdict, c.querySelector('.pyrun-console-host'), c.querySelector('.pyl4-host')].forEach(function (n) { if (n) n.classList.remove('is-stale'); });
            return;
          }
          lastRunT = codeOf();
          [verdict, c.querySelector('.pyrun-console-host'), c.querySelector('.pyl4-host')].forEach(function (n) { if (n) n.classList.remove('is-stale'); });
          verdict.hidden = true;
          runBtn.disabled = true;
          repliesB = [];
          if (chatB) chatB.clear();
          con.running();
          /* the last run's path check goes when a new run starts (J2 L4 walk, 26 Nov 2026): it used to
             stay up, still showing the old run's SyntaxError rows, while the new run was going */
          var l4old = c.querySelector('.pyl4-host'); if (l4old) l4old.innerHTML = '';
          /* the assemble card owns a conversation too, and it was the one the
             confused walk was actually standing on when it reported a sleeping
             RUN with nothing beside it */
          if (chatB && cfg.waitingSay) PyRun.waitNote(runBtn, cfg.waitingSay);
          attempts++;
          /* THE STORY IS THE CONVERSATION (§C1.1 / the prototype's bench, j2-04):
             with `chatPrints` on, every printed line is a story bubble as it is
             printed and a door line is the system line "You go through door A."
             — so a room reads in order: scene, question, answer, road, door. A
             chunk that does not ask keeps prints in the console only, as every
             L3 card does. */
          var storyB = PyRun.storyRouter(chatB ? cfg : null, function () { return chatB; });
          liveRun = PyRun.start(codeOf(), {
            limitMs: Number(cfg.limitMs || 0) || undefined,
            onOut: storyB.onOut,
            inputfun: chatB ? function (prompt) {
              storyB.flush();
              return chatB.ask(prompt, cfg.botWho || (cfg.chatLabels || {}).botWho, cfg.sendLabel)
                .then(function (v) { repliesB.push(v); return v; });
            } : undefined
          });
          liveRun.p.then(function (res) {
            liveRun = null;
            PyRun.clearWaitNote(runBtn);
            storyB.flush();
            if (chatB) chatB.closeAsk();
            con.show(res, pyErrWords(cfg, b));
            var kindB = String((b.check && b.check.kind) || (b.target ? 'target' : 'target'));
            var ok;
            /* ---- THE L4 KINDS (§C13): judged by Fable's routines in a silent
               second pass; her live run above is HER run. `paths` reads the
               declared words, a `{key}` being a gap she filled; `calls` drops the
               card's own orders into the machine she named. The table / the floor
               is drawn under the console, where the run that produced it is. */
            if (kindB === 'paths' || kindB === 'calls') {
              var l4h = c.querySelector('.pyl4-host');
              l4h.innerHTML = '';
              var judge = kindB === 'paths'
                ? PyRun.checkPaths(codeOf(), {
                    words: ((b.check && b.check.words) || []).map(function (w) {
                      var m = /^\{(.+)\}$/.exec(String(w || ''));
                      return m ? String(vals[m[1]] == null ? '' : vals[m[1]]).trim() : String(w || '');
                    }),
                    stranger: (b.check && b.check.stranger) || cfg.stranger || 'banana',
                    limitMs: Number(cfg.limitMs || 0) || undefined
                  }).then(function (r) {
                    if (cfg.pathTable) l4h.insertAdjacentHTML('beforeend', PyRun.pathTableHtml(cfg.pathTable, r));
                    return res.ok && !!r.features['paths-all'];
                  })
                : PyRun.checkCalls(codeOf(), {
                    fn: b.check.fn, args: b.check.args || [], reference: b.check.reference,
                    limitMs: Number(cfg.limitMs || 0) || undefined
                  }).then(function (r) {
                    if (cfg.floor && r.ok) PyRun.renderFloor(l4h, cfg.floor, r, String(b.check.fn));
                    return res.ok && !!r.allOk;
                  });
              judge.then(function (okL4) { settleAssemble(okL4, false); });
              return;
            }
            var repliesMissing = false;
            if (kindB === 'clean') {
              ok = res.ok;
              if (ok && b.check && b.check.usesReplies) {
                var mustB = PyRun.repliesToEcho(b.check.usesReplies, repliesB);
                if (!repliesB.length || !mustB.length) ok = false;   /* never asked: the generic line still fits */
                else {
                  /* HIS CLASS, 8 Oct 2026: ran clean, asked, and a typed answer never
                     came back out — its own sentence (check.repliesSay), as at the
                     first marking site. */
                  repliesMissing = !mustB.every(function (r) { return String(res.out || '').indexOf(r) !== -1; });
                  if (repliesMissing) ok = false;
                }
              }
            } else ok = res.ok && PyRun.matches(res.out, b.target || []);
            /* HIS FIND, 31 Aug 2026, sitting the len card: the target is "3",
               and the two-line program — build the list, print len of it —
               prints 3. A pupil who spots that beats a card marked on OUTPUT
               ALONE, and the card's own brief claims four lines make the
               program. `check.uses` closes it, CONFIG-GATED: a build that
               names no `uses` marks exactly as before, byte for byte. When the
               output matches but a named line is missing, the card says THAT,
               honestly, with its own sentence — never the generic not-working
               line, because her program did work; it just did not do the job
               the card asked for. */
            var usesMissing = false;
            if (ok && b.check && b.check.uses && b.check.uses.length) {
              var codeNow = codeOf();
              usesMissing = b.check.uses.some(function (frag) { return codeNow.indexOf(frag) === -1; });
              if (usesMissing) ok = false;
            }
            settleAssemble(ok, usesMissing, repliesMissing);
            /* the card's own sentence first, then the chunk's, then the engine's,
               as every other pyrun renderer reads it (DFM 303; his "yes, fix them
               and deploy version 71", 7 Oct 2026) */
            function settleAssemble(ok, usesMissing, repliesMissing) {
            verdict.hidden = false;
            verdict.className = 'pyrun-verdict ' + (ok ? 'is-matched' : 'is-notyet');
            verdict.innerHTML = '<p class="pyrun-vtag">' +
              esc(ok ? (cfg.matchedLabel || 'MATCHED') : (cfg.notYetLabel || 'NOT YET')) + '</p>' +
              '<p class="pyrun-vsay">' + esc(ok ? (b.matchedSay || cfg.matchedSay || PY_SAY.matchedSay)
                : (usesMissing ? ((b.check && b.check.usesSay) || b.notYetSay || cfg.notYetSay || PY_SAY.notYetSay)
                 : repliesMissing ? ((b.check && b.check.repliesSay) || cfg.repliesSay || PY_SAY.repliesSay)
                                  : (pyOutSay(b, res) || b.notYetSay || cfg.notYetSay || PY_SAY.notYetSay))) + '</p>' +
              ((ok || usesMissing || repliesMissing) ? '' : PyRun.diffHtml(res, b, (ctx.lesson || {}).pyDiffSay, !!chatB));
            PyRun.verdictInView(verdict);
            if (ok) {
              /* the extras zone counts nothing: no first-try score, no bonus, no
                 record (DFM 265a). The tick a finished job earns is on the hub, for
                 this sitting only, and it dies with the page. */
              if (attempts === 1 && !isExtra && !b.optional) cleanFirst++;
              c.querySelectorAll('.pyrun-line').forEach(function (n) {
                n.disabled = true;                       /* a real <button> */
                if (n.tagName !== 'BUTTON') {            /* a gap-carrying row (267f) */
                  n.setAttribute('aria-disabled', 'true');
                  n.removeAttribute('tabindex');
                }
              });
              c.querySelectorAll('.pyrun-blank').forEach(function (n) { n.disabled = true; });
              /* 25 Nov live walk: matched means done, so the dead way back goes too. */
              c.querySelectorAll('.take-back').forEach(function (n) { n.remove(); });
              /* A ROOM THAT ASKS STAYS RUNNABLE ONCE IT WORKS. Its steps send her back
                 to RUN it with her other words, and the button had gone to sleep under
                 them (J2 L4 walk, 26 Nov 2026: training build 3, and the extra jobs) */
              if (chatB) runBtn.disabled = false;
              if (isExtra) {
                doneJobs[b.id] = true;
                matchedJob();
                /* ONE back control, not two. The ghost that has been sitting in the
                   exit row all along is PROMOTED to the primary action rather than a
                   second button being added beside it — she has just finished the
                   job, so going back to the list is the obvious next move, and a
                   success screen carrying two identical buttons is clutter. The
                   "Finish the lesson" ghost is untouched: both ways out stay live.
                   The handler is not re-armed and does not need to be: it was armed
                   BY CLASS at mount (DFM 143a — never "the first button in the
                   card", the fault that killed "Start climbing" and then "Run the
                   inspection again"), and only the class that styles it changes. */
                var back = c.querySelector('.pyrun-back');
                if (back) back.className = 'primary-btn pyrun-back';
                return;
              }
              keepMatched();
              var lastCore = (at + 1 >= builds.length);
              var moreLabel = lastCore ? (cfg.continueLabel || 'Continue')
                                       : (cfg.nextBuildLabel || 'Next build');
              var go = el('<button class="primary-btn" type="button">' + esc(moreLabel) + '</button>');
              verdict.appendChild(go);
              App.armButton(go, function () {
                at++;
                /* a new build starts at the TOP, as a new part does (app.js): the button
                   she pressed sits at the foot of the last one (live walk, J2 L2, 26 Nov) */
                if (at < builds.length) { global.scrollTo(0, 0); startBuild(); }
                else done();
              });
            } else {
              runBtn.disabled = false;
            }
            }
          });
        };
      }
    }
  };

  /* ================= chatswap — "The Chatbot Swap" (j2-03, spec §C3) =======
     K37 named it. The design decision it rests on is recorded in DFM's K37 row
     and worth restating where the code is: the bot's PROGRAM travels once and
     runs LOCALLY on the tester's machine, rather than every message being
     relayed through a channel that polls twice a second in each direction. A
     relayed conversation lands about four seconds after you type, which nobody
     would call a conversation; a local one answers instantly, and the builder
     watches the beats arrive at the channel's own cadence — which is exactly
     what a channel is good at.

     EACH TESTS ONCE AND EACH IS TESTED ONCE, and the shape of that differs by
     size, which is not an inconsistency: a PAIR takes two rounds (you test
     mine, then I test yours), a TRIO takes one (A tests B, B tests C, C tests
     A, all at the same moment). The invariant is the same either way.

     A BOT BREAKING IS THE MECHANIC WORKING. The tester sees the real error in
     the transcript, the report captures it, and the builder loses nothing for
     it — the swap pays FLAT, on phases done, never on how well the bot behaved.
     Nothing here is marked. */
  Engines.chatswap = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var W = cfg.words || {};
      var mode = null, side = null, sideAt = 0;
      var phases = 0;                 /* what the detail key records */
      var myCode = String((ctx.draft && ctx.draft.l3bot) || cfg.fallbackBot || '');
      var partnerReport = null;
      var reportSent = false;
      var pollT = null, liveRun = null;
      var sealed = false;

      introCard(host, {
        kicker: cfg.kicker, title: cfg.title, text: cfg.intro || '',
        steps: cfg.steps, stepsClass: 'swap-intro-steps'
      }, cfg.beginLabel || 'Open the door', gate);

      function stopSide(why) { if (side) { side.leave(why || 'matched'); side = null; } }
      /* an immediate removal with no exit line, for when the whole card is
         going anyway (DFM 275) */
      function dropSide() { if (side) { side.stop(); side = null; } }
      function clearAll() {
        if (pollT) { clearTimeout(pollT); pollT = null; }
        if (liveRun) { try { liveRun.abandon(); } catch (e) { /* settled */ } liveRun = null; }
      }
      function finish(earned) {
        clearAll(); stopSide('left'); PairKit.stop();
        finishChunk(ctx, (chunk.id || 'chatswap') + '=' + phases + '/' + Number(cfg.phaseCount || 4), 0, earned);
      }
      /* the same law as the Match's: the way out works from every screen, it
         says how far she has got before she commits to leaving, and a Swap she
         did not do does not pay for a Swap she did */
      function leave() {
        var all = Number(cfg.phaseCount || 4);
        if (phases >= all) { finish(true); return; }
        App.confirm(cfg.leaveTitle || '', String(cfg.leaveAsk || '')
          .replace('{done}', String(phases)).replace('{all}', String(all)),
          cfg.leaveYes || '', function (yes) { if (yes) finish(false); });
      }
      function finishRow(extra) {
        /* DFM 265(c) applied to a paired activity: the way out is on EVERY
           screen she can reach, live from the moment it mounts, never revealed
           only once something is finished. Leaving forfeits the swap and
           nothing else, and the sentence says so. */
        return '<div class="rung-actions swap-exit-row">' + (extra || '') +
          '<button class="ghost-btn swap-finish" type="button">' + esc(cfg.finishLabel || '') + '</button></div>';
      }
      function wireFinish(root) {
        var b = root.querySelector('.swap-finish');
        if (b) App.armButton(b, function () { leave(); });
      }

      function gate() {
        host.innerHTML = '';
        PairKit.ensure(ctx, host, onMode, W, {
          /* THE SIDE SHOW APPEARS AT A GENUINE WAIT AND NOWHERE ELSE (K36b).
             Eight seconds is the threshold: shorter and he would flicker in and
             out of a wait that was never long enough to be awkward, which is
             the opposite of the point. */
          onWaiting: function (slot, waitedMs) {
            if (!slot || side || waitedMs < Number(cfg.sideAfterMs == null ? 8000 : cfg.sideAfterMs)) return;
            sideAt = Date.now();
            side = SideShow.mount(slot, cfg.sideShow || {});
          },
          onWaitOver: function (why) { stopSide(why); }
        });
      }

      function onMode(m) {
        mode = m;
        if (m === 'left') { finish(false); return; }
        if (m === 'paired') { publish(); return; }
        /* S12: she stopped waiting and asked to test her own bot. It goes
           through the SOLO SEAT rather than straight into the test, because a
           mode that changes the rules announces itself (DFM 146e) — the card
           says what is happening before it happens, in the lesson's words. */
        if (m === 'own') { soloSeat(cfg.ownBotSay || ''); return; }
        soloSeat();
      }

      /* ---- phase 2: the handoff. One put, one get, no protocol. ---------- */
      function publish() {
        host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>' +
          esc(cfg.handingSay || '') + '</span></div>';
        PairKit.blob(ctx, 'put', 'bot', myCode).then(function (r) {
          if (r && r.ok) { phases = Math.max(phases, 1); rounds(); return; }
          /* honest, and never a dead end: a refused handoff leaves her testing
             her own bot rather than sitting on an error she cannot act on */
          soloSeat(cfg.handoffFailSay || '');
        });
      }

      /* Who tests whom, this round. A pair swaps; a trio goes round once. */
      function plan() {
        var st = PairKit.st;
        var n = st ? st.members.length : 0;
        if (n === 3) return [{ tester: Number(st.mi), builder: PairKit.nextRound() }];
        if (n === 2) {
          var other = PairKit.nextRound();
          return [{ tester: 0, builder: 1 }, { tester: 1, builder: 0 }].map(function (r) {
            return { tester: r.tester, builder: r.builder, other: other };
          });
        }
        return [];
      }
      var roundIdx = 0;
      function rounds() {
        var rs = plan();
        if (!rs.length) { soloSeat(); return; }
        if (roundIdx >= rs.length) { seal(); return; }
        var r = rs[roundIdx];
        var me = Number(PairKit.st.mi);
        if (Number(r.tester) === me) testerSeat(Number(r.builder));
        else builderSeat(Number(r.tester));
      }
      function nextRound() { roundIdx++; rounds(); }

      /* ---- phase 3: the tester's seat ----------------------------------- */
      function testerSeat(builderMi, soloCode) {
        clearAll();
        /* DFM 275's other half: she is about to WORK, so the side show ends
           here. `stop()` rather than `leave()` — the card is torn down in the
           next line, so an exit line would be written into a box nobody ever
           sees, and a handle left pointing at a removed node is how a side show
           fails to mount the next time one is wanted. */
        dropSide();
        host.innerHTML = '';
        var solo = soloCode != null;
        var code = solo ? soloCode : null;
        var c = el('<div class="card swap-card swap-test">' +
          '<span class="intro-kicker">' + esc(cfg.testKicker || '') + '</span>' +
          '<h2>' + esc(solo ? (cfg.soloTestTitle || '') : (cfg.testTitle || '')) + '</h2>' +
          '<p class="intro-lead">' + fmtBold(solo ? (cfg.soloTestLead || '') : (cfg.testLead || '')) + '</p>' +
          '<div class="swap-stage"></div>' +
          '<div class="swap-report" hidden></div>' +
          finishRow('<button class="ghost-btn swap-report-btn" type="button">' +
            esc(cfg.reportLabel || '') + '</button>') +
          '</div>');
        host.appendChild(c);
        wireFinish(c);
        var stage = c.querySelector('.swap-stage');
        var chat = PyRun.chat(stage, cfg.chatLabels || {});
        var con = PyRun.console(stage, cfg.consoleLabels || {});
        var reportBtn = c.querySelector('.swap-report-btn');
        reportBtn.disabled = true;

        function start(src) {
          chat.clear();
          con.running();
          /* ---- S6a: A PRINTED LINE IS RELAYED WHEN IT IS PRINTED -----------
             The shipped engine relayed every question as it was asked and every
             reply as it was typed, but split the WHOLE console output at the end
             of the run and sent it as one burst. So the builder's feed always
             read: both questions, both replies, then every printed sentence in a
             clump — and conversation order was structurally impossible for any
             bot that prints between questions, which is every bot this lesson
             teaches. Skulpt calls `output` per write, so the fragments are held
             until a newline and relayed a whole line at a time: what she reads
             on her own screen is what her partner reads on theirs. */
          var outBuf = '';
          liveRun = PyRun.start(src, {
            limitMs: Number(cfg.limitMs || 0) || undefined,
            onOut: function (chunk) {
              outBuf += String(chunk == null ? '' : chunk);
              var i;
              while ((i = outBuf.indexOf('\n')) !== -1) {
                var line = outBuf.slice(0, i);
                outBuf = outBuf.slice(i + 1);
                if (line.trim()) relay('bot', line);
              }
            },
            inputfun: function (prompt) {
              relay('bot', prompt);
              return chat.ask(prompt, cfg.botWho || (cfg.chatLabels || {}).botWho, cfg.sendLabel)
                .then(function (v) { relay('you', v); return v; });
            }
          });
          liveRun.p.then(function (res) {
            liveRun = null;
            chat.closeAsk();
            con.show(res, cfg.errorWords || {});
            /* a last line with no newline after it is still a line she read */
            if (outBuf.trim()) { relay('bot', outBuf); }
            outBuf = '';
            /* a bot that fell over is a FINDING, not a failure: the report is
               armed either way, and the card says so */
            reportBtn.disabled = false;
            phases = Math.max(phases, 2);
            var note = el('<p class="swap-done-say">' + fmtBold(res.ok ? (cfg.testDoneSay || '') : (cfg.testBrokeSay || '')) + '</p>');
            stage.appendChild(note);
          });
        }
        function relay(who, text) {
          if (solo || !PairKit.st) return;
          var t = String(text).slice(0, 100);
          /* THROUGH THE QUEUE, NEVER STRAIGHT AT THE CHANNEL. The server allows
             one message per member per second and refuses the rest silently;
             the queue holds one in flight, waits the limit out and retries, so
             the beats arrive in the order they happened and none is lost. */
          return PairKit.relay(ctx, 'msg',
            (who === 'bot' ? (cfg.relayBot || 'bot') : (cfg.relayYou || 'tester')) + ': ' + t);
        }

        if (solo) { start(code); }
        else {
          stage.insertAdjacentHTML('afterbegin',
            '<div class="panel-loading"><span class="panel-spinner"></span><span>' +
            esc(cfg.fetchingSay || '') + '</span></div>');
          waitForBot(builderMi, function (src) {
            var l = stage.querySelector('.panel-loading');
            if (l) l.remove();
            start(src);
          });
        }

        App.armButton(reportBtn, function () { reportForm(c, builderMi, solo); });
      }

      /* The partner may still be finishing her bot: poll until it arrives, and
         say so honestly while it does. NEVER-STRAND (spec §C3): after the held
         timeout the screen offers the solo seat or Finish — nothing owed is lost. */
      function waitForBot(builderMi, cb) {
        var began = Date.now();
        var hold = Number(cfg.holdMs == null ? 90000 : cfg.holdMs);
        (function tick() {
          PairKit.blob(ctx, 'get', 'bot', builderMi).then(function (r) {
            if (r && r.ok && Number(r.has) && String(r.v).trim()) { cb(String(r.v)); return; }
            if (Date.now() - began > hold) { stranded(); return; }
            pollT = setTimeout(tick, 2500);
          });
        })();
      }
      function stranded() {
        clearAll();
        host.innerHTML = '';
        var c = el('<div class="card swap-card swap-stranded">' +
          '<h2>' + esc(cfg.strandedTitle || '') + '</h2>' +
          '<p class="intro-lead">' + fmtBold(cfg.strandedSay || '') + '</p>' +
          finishRow('<button class="primary-btn swap-solo-btn" type="button">' +
            esc(cfg.strandedSoloLabel || '') + '</button>') + '</div>');
        host.appendChild(c);
        wireFinish(c);
        App.armButton(c.querySelector('.swap-solo-btn'), function () { testerSeat(-1, myCode); });
      }

      /* ---- the report: two short fields, honesty floors only ------------- */
      function reportForm(card, builderMi, solo) {
        var box = card.querySelector('.swap-report');
        box.hidden = false;
        box.innerHTML =
          '<h3>' + esc(cfg.reportTitle || '') + '</h3>' +
          '<p class="swap-report-lead">' + fmtBold(cfg.reportLead || '') + '</p>' +
          '<label class="swap-lab" for="swap-worked">' + esc(cfg.workedLabel || '') + '</label>' +
          '<input id="swap-worked" class="swap-field" type="text" maxlength="100" autocomplete="off">' +
          '<label class="swap-lab" for="swap-fix">' + esc(cfg.fixLabel || '') + '</label>' +
          '<input id="swap-fix" class="swap-field" type="text" maxlength="100" autocomplete="off">' +
          '<p class="swap-report-note">' + fmtBold(cfg.reportNote || '') + '</p>' +
          '<button class="primary-btn swap-send-report" type="button">' + esc(cfg.sendReportLabel || '') + '</button>' +
          /* ---- V62/B1: SOMETHING HAPPENS WHEN SHE PRESSES SEND -----------
             His words: "there should be a pulsing message to indicate that it
             is being sent, just to show the pupil that something is
             happening." Until now the press went straight into
             `PairKit.blob(put)` and then the paced channel queue with nothing
             on screen at all — and V61 made that gap LONGER, not shorter,
             because the report now waits its turn behind any beats still going
             out. A pupil who sees nothing move presses again.
             It is `aria-live="polite"`, so the sentence is spoken as well as
             pulsed; the pulse is decoration and is hidden from the reader that
             cannot see it. */
          '<p class="swap-sending" hidden aria-live="polite">' +
            '<span class="swap-sending-pulse" aria-hidden="true"></span>' +
            '<span class="swap-sending-text"></span></p>' +
          '<p class="swap-report-say" hidden></p>';
        var w = box.querySelector('#swap-worked'), f = box.querySelector('#swap-fix');
        var say = box.querySelector('.swap-report-say');
        var sending = box.querySelector('.swap-sending');
        var sendingText = box.querySelector('.swap-sending-text');
        var sendBtn = box.querySelector('.swap-send-report');
        function showSending(on) {
          sending.hidden = !on;
          if (on) sendingText.textContent = cfg.sendingSay || '';
          sendBtn.disabled = !!on;
          if (on) sendBtn.setAttribute('aria-busy', 'true');
          else sendBtn.removeAttribute('aria-busy');
        }
        App.armButton(sendBtn, function () {
          /* HONESTY FLOORS ONLY (DFM 193a). The machine never judges a pupil's
             own words for vocabulary or quality — it asks only that she wrote
             something. Judging what she wrote is the teacher's job at the desk. */
          var a = String(w.value || '').trim(), b = String(f.value || '').trim();
          if (a.length < 3 || b.length < 3) {
            say.hidden = false;
            say.textContent = cfg.reportShortSay || '';
            (a.length < 3 ? w : f).focus();
            return;
          }
          var text = (cfg.workedTag || 'worked') + ': ' + a.slice(0, 100) + ' | ' +
                     (cfg.fixTag || 'fix') + ': ' + b.slice(0, 100);
          reportSent = true;
          phases = Math.max(phases, 3);
          say.hidden = true;
          if (solo || !PairKit.st) { afterReport(); return; }
          showSending(true);
          /* the report travels TWICE, and each trip has its own reason: down the
             MONITORED channel so it arrives with the flash and the teacher can
             read it like every other thing one pupil sends another, and into the
             blob so it survives a reload (a channel keeps only its last events) */
          PairKit.blob(ctx, 'put', 'report', text).then(function () {
            /* THE REPORT QUEUES BEHIND THE BEATS, and that is the point: fired
               straight at the channel it could land inside the one-second
               window a relay had just used and be refused exactly as the beats
               were — leaving the partner watching a screen that would never
               advance. Same queue, same order, nothing lost. */
            return PairKit.relay(ctx, 'msg', (cfg.reportTag || 'REPORT') + ' ' + text);
          }).then(function () { showSending(false); afterReport(); })
            /* AND AN HONEST LINE IF IT DOES NOT GO. Before this there was no
               catch at all: a send that failed left her looking at a button she
               had already pressed, for ever, with no way to tell whether it had
               worked. She is told plainly, and the button comes back so she can
               press it again — the report she wrote is still in the two boxes,
               untouched (DFM 138.7: never an instruction she cannot obey where
               she sits, and never a dead end). */
            .catch(function () {
              showSending(false);
              say.hidden = false;
              say.textContent = cfg.sendFailSay || '';
              sendBtn.focus();
            });
        }, { repeat: true });   /* the short-report refusal and the send failure both hand the button back; App.armButton is one-shot by default and left it dead — found by the L4 round's wrong-path audit of every refusing button (14 Sep 2026) */
      }
      function afterReport() {
        if (mode !== 'paired' || !PairKit.st) { seal(); return; }
        var st = PairKit.st;
        if (st.members.length === 2 && roundIdx === 0) { watchWait(); return; }
        seal();
      }

      /* ---- phase 3b: the builder watches her own bot being used --------- */
      /* `last` says this watch is the one AFTER she has already filed her own
         report, so the Continue under the partner's report seals instead of
         asking `rounds()` where to go next. See the note on `watchWait`. */
      function builderSeat(testerMi, last) {
        clearAll();
        host.innerHTML = '';
        var c = el('<div class="card swap-card swap-watch">' +
          '<span class="intro-kicker">' + esc(cfg.watchKicker || '') + '</span>' +
          '<h2>' + esc(cfg.watchTitle || '') + '</h2>' +
          '<p class="intro-lead">' + fmtBold(cfg.watchLead || '') + '</p>' +
          '<div class="swap-feed" data-arrive-live aria-live="polite"><p class="swap-feed-idle">' +
          esc(cfg.watchIdleSay || '') + '</p></div>' +
          '<div class="swap-side"></div>' +
          finishRow() + '</div>');
        host.appendChild(c);
        wireFinish(c);
        var feed = c.querySelector('.swap-feed');
        /* the turn swap is the OTHER genuine wait (K36b): she has nothing to do
           but watch, and the beats arrive at the channel's own cadence */
        if (!side && cfg.sideShow) side = SideShow.mount(c.querySelector('.swap-side'), cfg.sideShow);
        /* ---- ONE BEAT, ONE PLACE, ONE TIME (S6) --------------------------
           The feed is built by SEQUENCE rather than by arrival: every beat
           carries the channel's own per-message number, so a beat replayed into
           a screen that mounted late lands where it belongs instead of at the
           bottom, and a beat delivered twice is drawn once. Appending on
           arrival was fine while arrival order was send order — and the paced
           queue is what makes that true again — but a feed that can only ever
           append cannot be back-filled, and being back-fillable is half of what
           S6 is for. */
        var beatSeen = {};
        function drawBeat(seq, t) {
          if (beatSeen[seq]) return;
          beatSeen[seq] = 1;
          var idle = feed.querySelector('.swap-feed-idle');
          if (idle) idle.remove();
          var isBot = t.indexOf(String(cfg.relayBot || 'bot') + ':') === 0;
          var node = el('<p class="swap-beat is-' + (isBot ? 'bot' : 'tester') + '" data-seq="' + seq + '">' + esc(t) + '</p>');
          var before = null;
          Array.prototype.some.call(feed.querySelectorAll('.swap-beat'), function (n) {
            if (Number(n.getAttribute('data-seq')) > seq) { before = n; return true; }
            return false;
          });
          feed.insertBefore(node, before);
          feed.scrollTop = feed.scrollHeight;
          /* ---- V62/B4, DFM 275: THE BEAT DOES NOT KILL THE SIDE SHOW ------
             This line used to call `stopSide('matched')`, so the FIRST beat of
             her partner's conversation ended the side show — at the exact
             moment her waiting began rather than ended. His K36b sentence
             ("vanishes the instant the match/message arrives") was written
             about the PAIRING MATCH, where the flash is the event and a
             comedian standing in front of it is in the way. Watching a feed
             tick along is waiting, not working. Refined by his ruling of
             29 Aug: the side show goes when she is WORKING (the tester's seat,
             which has never had one) or when an arrival is the thing she must
             look at (the match pop, where `onWaitOver` still ends it) — never
             merely because a message moved. */
          PairKit.arrive(feed, { announce: cfg.beatArrivedSay || '' });
        }
        PairKit.onEvent(function (e) {
          if (String(e[2]) !== 'msg') return;
          /* ---- V62/B2: WHOSE MESSAGE IS THIS? ASKED FIRST, ALWAYS ---------
             He sat the Swap and found his OWN report under "Their report on
             your bot". The whole fault was the order of these two lines: the
             REPORT branch returned before the skip-my-own filter ever ran, so
             her own report came back down the monitored channel and was stored
             as `partnerReport`. It then rendered under the partner's heading,
             was announced as "Their report has arrived", and poisoned the seal
             too — `seal()` re-fetches the real one only `if (!partnerReport)`,
             so the honest "their report did not arrive" line became
             unreachable as well.
             The filter is now the FIRST question asked of every message,
             because "is this mine?" is true of a report exactly as it is true
             of a beat, and a branch that answers before it has asked is a
             branch that will get it wrong again. Gated by S13/S13c in
             qa-swap-paired.js, which had never asked whose text it was. */
          if (Number(e[1]) === Number(PairKit.st.mi)) return;
          var t = String(e[3] || '');
          if (t.indexOf(String(cfg.reportTag || 'REPORT')) === 0) { partnerReport = t; return; }
          drawBeat(Number(e[0]), t);
        });
        /* ---- S8: EXACTLY ONCE, AND THEN STOP ASKING ----------------------
           His worst fault, and the mechanism was three lines: `onPoll` fired
           every two seconds, `reportArrived()` stayed true for ever once the
           report had landed, and `showMyReport` APPENDED a fresh card each
           time. Measured on V59: 2→13 cards on one screen and 1→12 on the
           other in twenty-four seconds, growing without limit, drowning the
           feed underneath. A latch, and the poll takes itself off the moment
           the card is drawn — a handler that has done its one job has no
           business still being registered (DFM 143's family). */
        var reportShown = false;
        PairKit.onPoll(function () {
          if (reportShown || !reportArrived()) return;
          reportShown = true;
          PairKit.onPoll(null);
          showMyReport(c, function () {
            if (last) { seal(); return; }
            roundIdx++; rounds();
          });
        });
      }
      /* ---- THE CONTINUE AFTER HER PARTNER'S REPORT SEALS, DIRECTLY -------
         The pupil who takes the TESTER'S seat first files her report and is
         sent here to watch her own bot being used — but `afterReport` reaches
         this by SHORT-CIRCUIT, so `roundIdx` is still 0. Without `last`, her
         Continue ran `roundIdx++; rounds()`, which resolved to round 1, where
         she is the BUILDER again, and re-mounted the watch screen. The poll
         there finds `partnerReport` already set, so it immediately draws the
         SAME report card a second time; her second Continue takes `roundIdx`
         past the end of the plan and seals. She gets there, by a route that
         shows her one card twice and one press that appears to do nothing.
         WHAT I FIRST WROTE HERE WAS WRONG, and it is worth leaving the
         correction visible. I called this a dead end the B2 fix had uncovered,
         and credited the harness with catching it — when what the harness had
         actually caught was ITSELF, pressing Fred's "Say it" button twenty
         times because DFM 275 had just put him on this screen above the
         Continue. **A control settled it: with this flag forced off, the paired
         sit still passes and both pupils still seal.** So this is a tidy-up of a
         redundant screen, not the repair of a fault, and it is not credited as
         one (DFM 196 — a fix nothing failed without is not a fix). */
      function watchWait() {
        var rs = plan();
        var r = rs[1];
        builderSeat(Number(r.tester), true);
      }
      function reportArrived() { return !!partnerReport; }
      /* THE REPORT READS AS TWO LABELLED LINES (28 Nov 2026 paired walk). It travels
         as one line, "worked: ... | change: ...", and was shown exactly so: tags,
         bar and all. The builder now reads what worked and what to change, each on
         its own line. Anything that is not in that shape is shown as it came. */
      function reportHtml(raw) {
        var t = String(raw || '').replace(String(cfg.reportTag || 'REPORT'), '').trim();
        var wt = (cfg.workedTag || 'worked') + ': ', ft = ' | ' + (cfg.fixTag || 'fix') + ': ';
        var i = t.indexOf(ft);
        if (t.indexOf(wt) !== 0 || i === -1) return '<p class="swap-report-text">' + esc(t) + '</p>';
        return '<p class="swap-report-text swap-report-line"><b>' + esc(cfg.workedHead || '') + '</b> ' + esc(t.slice(wt.length, i)) + '</p>' +
          '<p class="swap-report-text swap-report-line"><b>' + esc(cfg.fixHead || '') + '</b> ' + esc(t.slice(i + ft.length)) + '</p>';
      }

      function showMyReport(card, cb) {
        /* belt as well as braces: even if some future caller forgets the latch
           above, one card can only ever hold one report (DFM 144 — the fact has
           one home, and this is it) */
        if (card.querySelector('.swap-myreport')) return;
        var box = el('<div class="swap-myreport" data-arrive-live></div>');
        card.appendChild(box);
        box.innerHTML = '<h3>' + esc(cfg.gotReportTitle || '') + '</h3>' +
          reportHtml(partnerReport) +
          '<button class="primary-btn swap-go" type="button">' + esc(cfg.afterReportLabel || '') + '</button>';
        PairKit.arrive(box, { announce: cfg.reportArrivedSay || '' });
        App.armButton(box.querySelector('.swap-go'), function () { cb(); });
      }

      /* ---- phase 5: seal + reveal --------------------------------------- */
      function seal() {
        if (sealed) return;
        sealed = true;
        clearAll();
        phases = Math.max(phases, Number(cfg.phaseCount || 4));
        host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>' +
          esc(cfg.sealingSay || '') + '</span></div>';
        var go = function (names) {
          host.innerHTML = '';
          var who = (names || []).filter(function (_, i) { return !PairKit.st || i !== Number(PairKit.st.mi); });
          var c = el('<div class="card swap-card swap-seal">' +
            '<span class="intro-kicker">' + esc(cfg.sealKicker || '') + '</span>' +
            '<h2>' + esc(cfg.sealTitle || '') + '</h2>' +
            (who.length ? '<p class="swap-reveal">' + fmtBold(String(cfg.revealSay || '').replace('{names}', who.join(' and '))) + '</p>' : '') +
            (partnerReport
              ? '<div class="swap-myreport"><h3>' + esc(cfg.gotReportTitle || '') + '</h3>' +
                reportHtml(partnerReport) + '</div>'
              : '<p class="swap-noreport">' + fmtBold(cfg.noReportSay || '') + '</p>') +
            '<p class="swap-seal-say">' + fmtBold(cfg.sealSay || '') + '</p>' +
            '<button class="primary-btn swap-done" type="button">' + esc(cfg.doneLabel || '') + '</button>' +
            '</div>');
          host.appendChild(c);
          App.armButton(c.querySelector('.swap-done'), function () { finish(); });
        };
        if (mode === 'paired' && PairKit.st) {
          /* one last look for a report that may have landed while she was
             filing hers, then seal — the reveal never waits on it */
          PairKit.blob(ctx, 'get', 'report', PairKit.prevRound()).then(function (r) {
            if (!partnerReport && r && r.ok && Number(r.has)) partnerReport = String(r.v);
            return PairKit.complete(ctx);
          }).then(function (r) { go((r && r.names) || null); });
        } else go(null);
      }

      /* ---- solo / catch-up: the tester's seat, on her own bot ------------ */
      function soloSeat(why) {
        mode = mode === 'paired' ? mode : 'solo';
        host.innerHTML = '';
        var c = el('<div class="card swap-card swap-solo">' +
          '<span class="intro-kicker">' + esc(cfg.soloKicker || '') + '</span>' +
          '<h2>' + esc(cfg.soloTitle || '') + '</h2>' +
          '<p class="intro-lead">' + fmtBold((why ? why + ' ' : '') + (cfg.soloLead || '')) + '</p>' +
          finishRow('<button class="primary-btn swap-solo-go" type="button">' + esc(cfg.soloGoLabel || '') + '</button>') +
          '</div>');
        host.appendChild(c);
        wireFinish(c);
        App.armButton(c.querySelector('.swap-solo-go'), function () { testerSeat(-1, myCode); });
      }
    }
  };

  /* ================= relay — "The class adventure" (j2-04, spec §C1.1) ======
     Five rooms, one after another, chosen from the rooms her class has
     published plus the three HOUSE ROOMS the content ships — so one pupil
     alone plays a whole adventure (the solo route by birth: cover day, catch-up,
     the first to finish). One room's program runs in Skulpt in chat mode: every
     print is a story bubble, `input()` opens the reply row, and the room's DOOR
     LINE (`NEXT: door A` / `B`) is never printed as story — it renders as the
     system line "You go through door A." and the engine resolves the door to a
     random PUBLISHED room not yet visited in this play (`PyRun.relayDoors`,
     Fable's routine, proved). Numbers only, never names (the Vault's secrecy
     convention). A play-through of five rooms (or every room there is, if
     fewer) earns the badge ONCE; leaving mid-play asks first and pays nothing;
     the way out is on every screen (DFM 265c).
     THE STORY MOVES FORWARD: every room starts a fresh transcript, so its scene
     is the first thing she reads (§C13, found in the pixels).
     DETERMINISTIC UNDER WALK: a harness may set `window.__relaySeed`, and the
     door rng is then Fable's seeded mulberry32 so the walkers' paths are fixed
     (DFM 199); a pupil's play is unseeded. Nothing in content can seed it.
     ROOM NUMBERS: the house rooms carry their own numbers in content (1–3); a
     published room is shown as its server number PLUS the count of house rooms,
     which is the same number the myroom card's PUBLISHED card shows — one
     derivation (`roomNumberBase`), read from the lesson's own relay chunk. */
  function roomNumberBase(ctx) {
    var chunks = (ctx && ctx.lesson && ctx.lesson.chunks) || [];
    for (var i = 0; i < chunks.length; i++) {
      if (String(chunks[i].engine) === 'relay') return ((chunks[i].config || {}).houseRooms || []).length;
    }
    return 0;
  }
  Engines.relay = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var W = cfg.words || {};
      var L = cfg.chatLabels || {};
      var limit = Number(cfg.rooms || 5);
      var base = roomNumberBase(ctx);
      var house = (cfg.houseRooms || []).map(function (r) {
        return { n: Number(r.n), house: true, code: (r.lines || []).map(function (l) { return String(l.t || ''); }).join('\n') };
      });
      var pool = house.slice();          /* every room the play can land in */
      var codeCache = {};                /* server n -> code */
      var best = 0;                      /* the most rooms any play reached */
      var earned = false;
      var liveRun = null;
      var listed = false;
      var fill = function (t, m) {
        var out = String(t == null ? '' : t);
        Object.keys(m || {}).forEach(function (k) { out = out.split('{' + k + '}').join(String(m[k])); });
        return out;
      };
      function headFor(room) {
        return fill(room.mine ? W.roomMine : room.house ? W.roomHouse : W.roomHead, { n: room.n });
      }
      function finish(ok) {
        if (liveRun) { try { liveRun.abandon(); } catch (e) { /* settled */ } liveRun = null; }
        finishChunk(ctx, (chunk.id || 'classadventure') + '=' + best + '/' + limit, 0, ok);
      }
      /* the room list: once at open and on every Play again (§C1.1) */
      function listRooms() {
        return ctx.call('roomList', { lessonId: ctx.lesson.id }).then(function (r) {
          if (!r || !r.ok) return;
          var mine = r.mine == null ? null : Number(r.mine);
          pool = house.slice().concat((r.rooms || []).map(function (x) {
            return { n: base + Number(x.n), sn: Number(x.n), mine: mine != null && Number(x.n) === mine };
          }));
          listed = true;
        }, function () { /* an unreachable server: the house rooms are the pool, and the count says so */ });
      }
      function codeFor(room) {
        if (room.house) return Promise.resolve(room.code);
        if (codeCache[room.sn] != null) return Promise.resolve(codeCache[room.sn]);
        return ctx.call('roomGet', { lessonId: ctx.lesson.id, n: room.sn }).then(function (r) {
          if (!r || !r.ok) return null;
          codeCache[room.sn] = String(r.code || '');
          return codeCache[room.sn];
        }, function () { return null; });
      }

      /* ---- the intro, with the live count ---- */
      function intro() {
        host.innerHTML = '';
        introCard(host, {
          kicker: cfg.kicker, title: cfg.title, text: cfg.intro || '',
          steps: cfg.steps, stepsClass: 'rly-intro-steps',
          extra: '<p class="rly-count-line">' + esc(fill(W.roomsOpen, { n: pool.length })) + '</p>'
        }, cfg.beginLabel || 'Start the adventure', play);
        var line = host.querySelector('.rly-count-line');
        listRooms().then(function () { if (line) line.textContent = fill(W.roomsOpen, { n: pool.length }); });
      }

      /* ---- one play: rooms until the limit or the pool runs dry ---- */
      function play() {
        var rng = (typeof window !== 'undefined' && window.__relaySeed != null)
          ? PyRun.relayDoors.seeded(Number(window.__relaySeed)) : Math.random;
        var playState = { visited: [], limit: limit };
        var stopped = false;
        host.innerHTML = '';
        var card = el('<div class="card pyrun-card rly-card">' +
          '<div class="rly-strip"><span class="rly-room"></span><span class="rly-count"></span>' +
          '<span class="rly-open">' + esc(fill(W.roomsOpen, { n: pool.length })) + '</span></div>' +
          '<div class="pyw-stage"></div>' +
          '<div class="rung-actions rly-exit-row"><button class="ghost-btn rly-finish" type="button">' + esc(W.finishLabel || cfg.finishLabel || '') + '</button></div>' +
          '<div class="rly-leave-ask" hidden></div></div>');
        host.appendChild(card);
        var stage = card.querySelector('.pyw-stage');
        var chat = PyRun.chat(stage, L);
        /* THE WAY OUT, on the play screen itself: it asks first, says how far she
           has got, and a play she did not finish pays nothing (the duel/chatswap
           leave pattern) */
        App.armButton(card.querySelector('.rly-finish'), function () {
          if (earned) { stopped = true; finish(true); return; }
          var ask = card.querySelector('.rly-leave-ask');
          ask.hidden = false;
          ask.innerHTML = '<b>' + esc(W.leaveTitle || '') + '</b><p>' +
            esc(fill(W.leaveAsk, { done: playState.visited.length, all: Math.min(limit, pool.length) })) + '</p>' +
            '<div class="confirm-actions"><button class="ghost-btn rly-leave-yes" type="button">' + esc(W.leaveYes || '') + '</button> ' +
            '<button class="primary-btn rly-leave-no" type="button">' + esc(W.keepGoing || '') + '</button></div>';
          App.armButton(ask.querySelector('.rly-leave-yes'), function () { stopped = true; finish(false); });
          App.armButton(ask.querySelector('.rly-leave-no'), function () { ask.hidden = true; });
        });

        function step() {
          if (stopped) return;
          var next = PyRun.relayDoors.nextRoom(playState, pool, rng);
          if (!next) { end(); return; }
          playState.visited.push(next.n);
          best = Math.max(best, playState.visited.length);
          var room = pool.filter(function (r) { return r.n === next.n; })[0];
          var head = card.querySelector('.rly-room');
          head.className = 'rly-room' + (room.mine ? ' is-mine' : '');
          head.textContent = headFor(room);
          /* the count never promises more rooms than the class adventure holds (J2 L4 walk, 26 Nov 2026: "Room 4 of 5", then the end) */
          card.querySelector('.rly-count').textContent = fill(W.roomCount, { i: playState.visited.length, all: Math.min(limit, pool.length) });
          chat.clear();   /* a story moves forward: every room starts a fresh transcript */
          chat.say('note', '— ' + headFor(room) + ' —', '');
          /* a classmate's room comes from the server and can take seconds: a line says
             so, where the empty box used to sit silent (J2 L4 live walk, 26 Nov 2026) */
          if (!room.house && codeCache[room.sn] == null && W.openingSay) chat.say('note', W.openingSay, '');
          codeFor(room).then(function (code) {
            if (stopped) return;
            if (code == null) {
              chat.say('note', fill(W.brokenSay, { n: room.n }), '');
              setTimeout(step, 1500);
              return;
            }
            var door = null, buf = '', wordsAfterChoice = 0, chose = false;
            function line(l) {
              var m = PyRun.DOOR_RX.exec(l.trim());
              if (m) { door = m[1]; chat.say('door', fill(W.doorSay, { d: m[1] }), ''); return; }
              if (l.trim() === '') return;
              chat.say('bot', l, L.botWho || 'The room');
              if (chose) wordsAfterChoice += l.trim().split(/\s+/).length;
            }
            var run = PyRun.runPy(code, {
              ask: function (p) { chose = true; return chat.ask(p, L.botWho, L.sendLabel); },
              onOut: function (t) {
                buf += t;
                var parts = buf.split('\n');
                buf = parts.pop();
                parts.forEach(line);
              }
            });
            liveRun = run;
            run.then(function (res) {
              liveRun = null;
              if (stopped) return;
              if (buf.trim()) line(buf);
              buf = '';
              chat.closeAsk();
              if (!res.ok) chat.say('note', fill(W.brokenSay, { n: room.n }), '');
              chat.say('note', W.fetchingSay || '', '');
              /* READING TIME before the next room replaces this one: the lines
                 printed after her choice are hers to read, at the film law's pace
                 (1.2 s + 0.35 s a word) — never a half-second flash */
              var wait = Math.max(1500, 1200 + 350 * wordsAfterChoice);
              setTimeout(step, wait);
            }, function () { liveRun = null; });
          });
        }
        function end() {
          var whole = playState.visited.length >= Math.min(limit, pool.length);
          var first = !earned && whole;
          if (whole) earned = true;
          var list = playState.visited.map(String).join(', ').replace(/, (\d+)$/, ' ' + String(W.andWord || 'and') + ' $1');
          host.innerHTML = '';
          var endCard = el('<div class="card rly-end"><span class="intro-kicker">' + esc(W.endKicker || '') + '</span>' +
            '<h2>' + esc(W.endTitle || '') + '</h2>' +
            (first ? '<p class="rly-end-first">' + esc(W.endFirstSay || '') + '</p>' : '') +
            '<div class="rly-rooms">' + playState.visited.map(function (n) {
              var r = pool.filter(function (x) { return x.n === n; })[0] || {};
              return '<span class="rly-room' + (r.mine ? ' is-mine' : '') + '">' + esc(fill(W.roomHead, { n: n })) + '</span>';
            }).join('') + '</div>' +
            '<p class="intro-lead">' + esc(fill(W.endSay, { list: list })) + '</p>' +
            '<div class="confirm-actions"><button class="ghost-btn rly-again" type="button">' + esc(W.playAgainLabel || '') + '</button> ' +
            '<button class="primary-btn rly-done" type="button">' + esc(W.finishLabel || '') + '</button></div></div>');
          host.appendChild(endCard);
          /* 1 Jan 2027: at the end the line at the top says what to click (content-gated) */
          if (W.endJob) sayJob(W.endJob, W.endShowMe || null);
          App.armButton(endCard.querySelector('.rly-again'), function () { if (W.endJob) sayStage(cfg, !!ctx.catchup); listRooms().then(play, play); });
          App.armButton(endCard.querySelector('.rly-done'), function () { finish(earned); });
        }
        step();
      }
      listRooms().then(intro, intro);
    }
  };

  /* ================= orders — "The Rush: partner orders" (j3-04, spec §C1.4) ==
     On PairKit (pair / trio / solo): gate → ORDER FORM (three orders, honesty
     floors only) → the orders cross the channel as one frame → her floor runs
     HER machines on the partner's orders (the floor judge, expectations from
     the hidden reference) → her product cards cross back by pairBlob → the
     partner CHECKS each card (a human check beside the machine's) → seal +
     reveal. Trio: A→B→C→A. Solo: the Studio's own three orders arrive. Badge 3
     pays FLAT on completing the exchange, never on the partner's verdict or the
     machine's. Leaving is on every screen and pays nothing. Records
     `rush=<phases>/4`. The side show (Unit 7) at ≥ sideAfterMs on every
     genuine wait. */
  Engines.orders = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var W = cfg.words || {};
      var F = cfg.form || {}, U = cfg.run || {}, K = cfg.check || {}, SL = cfg.seal || {};
      var mode = null, side = null;
      var phases = 0;
      var sealed = false;
      var myOrders = null, theirOrders = null, myProducts = null, theirProducts = null;
      var myYes = null, theirYes = null;
      /* HOW MANY PRODUCTS WERE CHECKED, on each side (14 Sep 2026, qa-rush-paired):
         a factory of two machines makes SIX products from three orders, and the
         seal's sentence counted them against a literal "3" — "You said 6 of the
         3 products were right". The count travels with the verdict (CHK y/n),
         and the sentence takes it as {n}. */
      var myN = 0, theirN = 0;
      var fill = function (t, m) {
        var out = String(t == null ? '' : t);
        Object.keys(m || {}).forEach(function (k) { out = out.split('{' + k + '}').join(String(m[k])); });
        return out;
      };
      /* THE FACTORY IS HERS: the machines the factory card saved, and — where a
         pupil arrives with none — the factory's own starter shape, whose empty
         machines hand back nothing, so the products say so honestly; never the
         reference, which would make products she did not make. The floor's words
         and the two machines' references are read off the lesson's own factory
         chunk (one home, DFM 144). */
      var factory = (function () {
        var chunks = (ctx.lesson && ctx.lesson.chunks) || [];
        for (var i = 0; i < chunks.length; i++) {
          var c0 = chunks[i];
          if (String(c0.engine) !== 'pyrun') continue;
          var bs = ((c0.config || {}).builds || []);
          for (var j = 0; j < bs.length; j++) {
            if (bs[j].saveAs && (bs[j].features || []).some(function (f) { return f.probe === 'calls'; })) {
              return { cfg: c0.config, build: bs[j] };
            }
          }
        }
        return null;
      })();
      var myCode = String((ctx.draft && factory && ctx.draft[factory.build.saveAs]) ||
        (factory && (factory.build.starter || []).join('\n')) || '');
      var floorWords = (factory && factory.cfg.floor) || cfg.floor || {};
      var machines = (factory && factory.build.features || []).filter(function (f) { return f.probe === 'calls'; });

      introCard(host, {
        kicker: cfg.kicker, title: cfg.title, text: cfg.intro || '',
        steps: cfg.steps, stepsClass: 'ord-intro-steps'
      }, cfg.beginLabel || 'Open the Rush', gate);

      function stopSide(why) { if (side) { side.leave(why || 'matched'); side = null; } }
      function dropSide() { if (side) { side.stop(); side = null; } }
      function finish(earned) {
        dropSide(); PairKit.stop();
        finishChunk(ctx, (chunk.id || 'rush') + '=' + phases + '/' + Number(cfg.phaseCount || 4), 0, earned);
      }
      function leave() {
        var all = Number(cfg.phaseCount || 4);
        if (phases >= all) { finish(true); return; }
        App.confirm(cfg.leaveTitle || '', fill(cfg.leaveAsk, { done: phases, all: all }),
          cfg.leaveYes || '', function (yes) { if (yes) finish(false); });
      }
      function finishRow(extra) {
        return '<div class="rung-actions ord-exit-row">' + (extra || '') +
          '<button class="ghost-btn ord-finish" type="button">' + esc(cfg.finishLabel || '') + '</button></div>';
      }
      function wireFinish(root) {
        var b = root.querySelector('.ord-finish');
        if (b) App.armButton(b, function () { leave(); });
      }
      /* a genuine wait gets the side show (K36b), on the card that is waiting */
      function waitSide(root) {
        var slot = root.querySelector('.ord-side');
        if (!slot || side || !cfg.sideShow) return;
        setTimeout(function () {
          if (side || !slot.isConnected) return;
          side = SideShow.mount(slot, cfg.sideShow);
        }, Number(cfg.sideAfterMs == null ? 8000 : cfg.sideAfterMs));
      }
      var sign = function (mi) {
        var st = PairKit.st;
        return st ? PairKit.say('signPrefix', '') + String(st.members[mi] || '') : '';
      };
      var orderText = function (o) { return String(o[0]) + ' ' + String(o[1]); };
      var parseOrders = function (t) {
        return String(t || '').split(';').map(function (x) {
          var m = /^\s*(.+?)\s+(\d)\s*$/.exec(x);
          return m ? [m[1], Number(m[2])] : null;
        }).filter(Boolean);
      };

      function gate() {
        host.innerHTML = '';
        PairKit.ensure(ctx, host, onMode, W, {
          onWaiting: function (slot, waitedMs) {
            if (!slot || side || waitedMs < Number(cfg.sideAfterMs == null ? 8000 : cfg.sideAfterMs)) return;
            side = SideShow.mount(slot, cfg.sideShow || {});
          },
          onWaitOver: function (why) { stopSide(why); }
        });
      }
      function onMode(m) {
        mode = m;
        if (m === 'left') { finish(false); return; }
        if (m === 'paired') { form(); return; }
        /* THE STUDIO'S ORDERS, SAID BEFORE IT HAPPENS (DFM 146e), in the words
           for the way she got here: she stopped waiting (`own`), the class has
           pairing switched off (`social`, the teacher's setting), or PairKit has
           already told her nobody is left (`solo` — its own pop has just said so,
           so the card repeats the same words rather than "you stopped waiting") */
        ownCard(m === 'own' ? 'own' : (m === 'social' ? 'off' : 'solo'));
      }
      function ownCard(why) {
        mode = 'solo';
        host.innerHTML = '';
        var title = why === 'own' ? (W.ownTitle || '') : why === 'off' ? (W.offTitle || W.soloTitle || '') : (W.soloTitle || W.ownTitle || '');
        var kicker = why === 'own' ? (W.ownKicker || '') : (W.soloKicker || W.ownKicker || '');
        var line = why === 'own' ? (W.ownLine || '') : (W.soloLine || W.ownLine || '');
        var c = el('<div class="card ord-card-own"><span class="intro-kicker">' + esc(kicker) + '</span>' +
          '<h2>' + esc(title) + '</h2><p class="intro-lead">' + fmtBold(line) + '</p>' +
          finishRow('<button class="primary-btn ord-own-go" type="button">' + esc(W.ownButton || '') + '</button>') + '</div>');
        host.appendChild(c);
        wireFinish(c);
        App.armButton(c.querySelector('.ord-own-go'), function () {
          myOrders = ((cfg.solo || {}).orders || []).slice();
          theirOrders = myOrders.slice();
          phases = Math.max(phases, 1);
          arrived();
        });
      }

      /* ---- phase 1: the order form ---- */
      function form() {
        host.innerHTML = '';
        var rows = [1, 2, 3].map(function (n) {
          return '<div class="ord-row"><span class="ord-n">' + n + '</span>' +
            '<label>' + esc(F.nameLabel || '') + '<input type="text" maxlength="12" data-name="' + n + '" autocomplete="off" spellcheck="false"></label>' +
            '<label>' + esc(F.seatsLabel || '') + '<input type="number" min="1" max="9" data-seats="' + n + '"></label></div>';
        }).join('');
        var c = el('<div class="card ord-form-card"><span class="intro-kicker">' + esc(F.kicker || '') + '</span>' +
          '<h2>' + esc(F.title || '') + '</h2><p class="intro-lead">' + fmtBold(F.lead || '') + '</p>' +
          '<div class="ord-form">' + rows + '</div><p class="ord-say" hidden></p>' +
          '<p class="ord-wait" hidden aria-live="polite"></p><div class="ord-side"></div>' +
          finishRow('<button class="primary-btn ord-send" type="button">' + esc(F.sendLabel || '') + '</button>') + '</div>');
        host.appendChild(c);
        wireFinish(c);
        var sendBtn = c.querySelector('.ord-send'), say = c.querySelector('.ord-say'), wait = c.querySelector('.ord-wait');
        App.armButton(sendBtn, function () {
          var orders = [1, 2, 3].map(function (n) {
            return [String(c.querySelector('[data-name="' + n + '"]').value || '').replace(/[;\n]/g, ' ').trim().slice(0, 12),
                    Number(c.querySelector('[data-seats="' + n + '"]').value)];
          });
          /* honesty floors only (DFM 193a): a name, and a number from 1 to 9 */
          if (orders.some(function (o) { return !o[0] || !(o[1] >= 1 && o[1] <= 9) || o[1] !== Math.floor(o[1]); })) {
            say.hidden = false; say.textContent = F.emptySay || '';
            return;
          }
          say.hidden = true;
          sendBtn.disabled = true;
          wait.hidden = false; wait.textContent = F.sendingSay || '';
          PairKit.relay(ctx, 'msg', 'ORD ' + orders.map(orderText).join('; ')).then(function (r) {
            if (!r || !r.ok) throw new Error('send');
            myOrders = orders;
            phases = Math.max(phases, 1);
            wait.textContent = F.sentSay || '';
            waitSide(c);
            if (theirOrders) arrived();
          }).catch(function () {
            sendBtn.disabled = false;
            wait.hidden = false; wait.textContent = F.failSay || '';
          });
        }, { repeat: true });   /* the refusal (a blank name, seats outside 1–9) and the send failure both hand the button back — one-shot would leave it dead (14 Sep 2026) */
        /* the partner's orders may already be in the transcript, or arrive later */
        listen();
      }
      /* THE CHANNEL, READ BY WHO SENT IT (V62/B2's law): my own frames are skipped
         first; orders come from the member who orders from me (round-robin:
         prev), products from the one who fills for me (next). */
      function listen() {
        PairKit.onEvent(function (e) {
          if (!PairKit.st || String(e[2]) !== 'msg') return;
          var from = Number(e[1]);
          if (from === Number(PairKit.st.mi)) return;
          var t = String(e[3] || '');
          if (t.indexOf('ORD ') === 0 && from === PairKit.prevRound() && !theirOrders) {
            theirOrders = parseOrders(t.slice(4));
            if (myOrders) arrived();
          } else if (t.indexOf('PROD') === 0 && from === PairKit.nextRound() && !theirProducts) {
            PairKit.blob(ctx, 'get', 'products', PairKit.nextRound()).then(function (r) {
              if (r && r.ok && Number(r.has)) { try { theirProducts = JSON.parse(String(r.v)); } catch (x) { theirProducts = null; } }
              if (theirProducts && myProducts) check();
            });
          } else if (t.indexOf('CHK ') === 0 && from === PairKit.prevRound() && theirYes == null) {
            theirYes = Number(t.slice(4).split('/')[0]) || 0;
            theirN = Number(t.slice(4).split('/')[1]) || 0;
            if (myYes != null) seal();
          }
        });
      }

      /* ---- phase 2: their orders through MY factory ---- */
      function arrived() {
        if (!theirOrders) return;
        host.innerHTML = '';
        var who = mode === 'paired' ? sign(PairKit.prevRound()) : String(W.studioName || '');
        var c = el('<div class="card pyrun-card pye-bench ord-run-card"><span class="intro-kicker">' + esc(U.kicker || '') + '</span>' +
          '<h2>' + esc(fill(U.title, { sign: who })) + '</h2><p class="intro-lead">' + fmtBold(U.lead || '') + '</p>' +
          '<div class="fac"><h3>' + esc(U.kicker || '') + '</h3><div class="fac-line">' + theirOrders.map(function (o) {
            return '<div class="fac-order"><span class="fac-tag">' + esc(floorWords.orderLabel || '') + '</span><span class="fac-in">' + esc(o[0] + ' · ' + o[1]) + '</span></div>';
          }).join('') + '</div></div>' +
          '<button class="primary-btn pyrun-run" type="button">' + esc(U.runLabel || '') + '</button>' +
          '<div class="pyw-stage"></div><div class="fac-host"></div>' +
          '<p class="ord-wait" hidden aria-live="polite"></p><div class="ord-side"></div>' +
          finishRow() + '</div>');
        host.appendChild(c);
        wireFinish(c);
        var con = PyRun.console(c.querySelector('.pyw-stage'), (factory && factory.cfg.consoleLabels) || {});
        var runBtn = c.querySelector('.pyrun-run'), wait = c.querySelector('.ord-wait');
        App.armButton(runBtn, function () {
          runBtn.disabled = true;
          con.running();
          var results = [];
          var chain = Promise.resolve();
          machines.forEach(function (f) {
            chain = chain.then(function () {
              return PyRun.checkCalls(myCode, {
                fn: f.fn, args: PyRun.callArgsFor(f, { orders: theirOrders }), reference: f.reference
              }).then(function (r) { results.push({ fn: f.fn, r: r }); });
            });
          });
          chain.then(function () {
            var first = results[0] && results[0].r;
            con.show({ ok: !!(first && first.ok), out: first ? first.out : '', err: first ? first.err : '' },
              (factory && factory.cfg.errorWords) || {});
            var fh = c.querySelector('.fac-host'); fh.innerHTML = '';
            if (first && first.ok) results.forEach(function (x) { PyRun.renderFloor(fh, floorWords, x.r, String(x.fn)); });
            if (!first || !first.ok) {
              /* her factory stopped: said plainly, with the way back to the card
                 before this one in the sentence — and RUN comes back */
              wait.hidden = false; wait.textContent = U.brokenSay || '';
              runBtn.disabled = false;
              return;
            }
            myProducts = results.map(function (x) {
              return { fn: x.fn, products: x.r.products.map(function (p) {
                return { order: p.order, product: p.noMachine ? '' : (p.err ? '' : (p.none ? 'None' : p.product)), none: !!p.none, err: !!(p.err || p.noMachine) };
              }) };
            });
            phases = Math.max(phases, 2);
            if (mode !== 'paired') { theirProducts = myProducts; check(); return; }
            wait.hidden = false; wait.textContent = fill(U.sendingSay, { sign: sign(PairKit.prevRound()) });
            PairKit.blob(ctx, 'put', 'products', JSON.stringify(myProducts)).then(function (r) {
              if (!r || !r.ok) throw new Error('blob');
              return PairKit.relay(ctx, 'msg', 'PROD sent');
            }).then(function () {
              wait.textContent = U.sentSay || '';
              waitSide(c);
              if (theirProducts) check();
            }).catch(function () {
              wait.textContent = F.failSay || '';
              runBtn.disabled = false;
            });
          });
        }, { repeat: true });   /* a broken run (brokenSay) and a failed send both re-enable RUN, so it must stay armed (14 Sep 2026) */
      }

      /* ---- phase 3: she checks the products made from HER orders ---- */
      function check() {
        if (!theirProducts || !myOrders) return;
        dropSide();
        host.innerHTML = '';
        var who = mode === 'paired' ? sign(PairKit.nextRound()) : String(W.studioName || '');
        var lead = mode === 'paired' ? fill(K.lead, { sign: who }) : String(K.ownLead || fill(K.lead, { sign: who }));
        var cards = [];
        theirProducts.forEach(function (m) {
          (m.products || []).forEach(function (p) { cards.push({ fn: m.fn, p: p }); });
        });
        var c = el('<div class="card ord-check-card"><span class="intro-kicker">' + esc(K.kicker || '') + '</span>' +
          '<h2>' + esc(K.title || '') + '</h2><p class="intro-lead">' + fmtBold(lead) + '</p>' +
          '<div class="ord-check">' + cards.map(function (x, i) {
            var call = x.fn + '(' + (x.p.order || []).map(function (a) { return typeof a === 'number' ? a : '"' + a + '"'; }).join(', ') + ')';
            var made = x.p.none || x.p.err || !x.p.product ? (K.noneStamp || '') : x.p.product;
            return '<div class="ord-card' + (x.p.none || x.p.err ? ' is-none' : '') + '">' +
              '<div><span class="fac-tag">' + esc(K.orderLabel || '') + '</span><code>' + esc(call) + '</code></div>' +
              '<div><span class="fac-tag">' + esc(K.productLabel || '') + '</span><code class="ord-made">' + esc(made) + '</code></div>' +
              '<div class="ord-yn"><button class="ghost-btn" data-yn="y" data-i="' + i + '" type="button">' + esc(K.yes || '') + '</button>' +
              '<button class="ghost-btn" data-yn="n" data-i="' + i + '" type="button">' + esc(K.no || '') + '</button></div></div>';
          }).join('') + '</div><p class="ord-wait" hidden aria-live="polite"></p><div class="ord-side"></div>' + finishRow() + '</div>');
        host.appendChild(c);
        wireFinish(c);
        var answers = {};
        c.querySelectorAll('[data-yn]').forEach(function (b) {
          b.addEventListener('click', function () {
            answers[b.getAttribute('data-i')] = b.getAttribute('data-yn');
            c.querySelectorAll('[data-i="' + b.getAttribute('data-i') + '"]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
            if (Object.keys(answers).length < cards.length || myYes != null) return;
            myYes = Object.keys(answers).filter(function (k) { return answers[k] === 'y'; }).length;
            myN = cards.length;
            phases = Math.max(phases, 3);
            var w = c.querySelector('.ord-wait');
            w.hidden = false;
            if (mode !== 'paired') { w.textContent = K.ownDoneSay || ''; setTimeout(seal, 900); return; }
            w.textContent = K.doneSay || '';
            waitSide(c);
            PairKit.relay(ctx, 'msg', 'CHK ' + myYes + '/' + cards.length).then(function () {
              if (theirYes != null) seal();
            });
          });
        });
      }

      /* ---- phase 4: seal + reveal ---- */
      function seal() {
        if (sealed) return;
        sealed = true;
        dropSide();
        phases = Math.max(phases, Number(cfg.phaseCount || 4));
        host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>' + esc(SL.sealingSay || '') + '</span></div>';
        var go = function (names) {
          host.innerHTML = '';
          var own = mode !== 'paired';
          var prev = own ? -1 : PairKit.prevRound();
          var name = (!own && names && names[prev]) ? String(names[prev]) : '';
          var c = el('<div class="card ord-seal"><span class="intro-kicker">' + esc(SL.sealKicker || '') + '</span>' +
            '<h2>' + esc(own ? (SL.ownSealTitle || '') : (SL.sealTitle || '')) + '</h2>' +
            '<p class="intro-lead">' + fmtBold(own ? fill(SL.ownSealSay, { yes: myYes == null ? 0 : myYes, n: myN })
              : fill(SL.sealSay, { yes: theirYes == null ? 0 : theirYes, n: theirN || myN, sign: sign(prev), name: name })) + '</p>' +
            '<button class="primary-btn ord-done" type="button">' + esc(cfg.afterLabel || '') + '</button></div>');
          host.appendChild(c);
          App.armButton(c.querySelector('.ord-done'), function () { finish(true); });
        };
        if (mode === 'paired' && PairKit.st) {
          PairKit.complete(ctx).then(function (r) { go((r && r.names) || null); }, function () { go(null); });
        } else go(null);
      }
    }
  };

  /* ================= duel — "The Prediction Match" (j3-03, spec §C4) =======
     Six rounds. Both screens show the same few lines of Python; each pupil
     commits privately; then the code REALLY RUNS and both predictions sit beside
     the real output. Being right before the reveal is a point, and the point is
     PRIVATE to the pair — never posted, never on a board.

     XP NEVER TOUCHES A PREDICTION. The match pays flat, on finishing the six
     rounds, and it says so before the first one. That is what makes a guess
     round safe to offer at all, and it is why a wrong prediction can be left
     standing: nothing is riding on it, so nothing has to be rescued. Nothing
     is corrected in advance and nothing is re-guessed (DFM 210's family).

     THE GUESS ROUNDS ANNOUNCE THEMSELVES (K35(4), his ruling: "ok but make it
     super clear that it hasn't been taught yet"). Rounds 5 and 6 are on ground
     nobody has taught, so before the snippet appears a full-width banner in its
     own colour says exactly that — and it STAYS for the whole round, because a
     mode that changes the rules announces itself for its duration and a toast
     that vanishes in three seconds is not an announcement (DFM 146e). */
  Engines.duel = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var W = cfg.words || {};
      var rounds = cfg.rounds || [];
      var at = 0, right = 0, done = 0;
      var mode = null, side = null;
      var pollT = null, sealed = false;
      var mine = {}, theirs = {};      /* round index -> commit text, per member */

      introCard(host, {
        kicker: cfg.kicker, title: cfg.title, text: cfg.intro || '',
        steps: cfg.steps, stepsClass: 'duel-intro-steps'
      }, cfg.beginLabel || 'Take my seat', gate);

      function stopSide(why) { if (side) { side.leave(why || 'matched'); side = null; } }
      function clearPoll() { if (pollT) { clearTimeout(pollT); pollT = null; } }
      function finish(earned) {
        clearPoll(); stopSide('left'); PairKit.stop();
        finishChunk(ctx, (chunk.id || 'duel') + '=' + done + '/' + rounds.length, 0, earned);
      }
      /* THE WAY OUT NEVER TRAPS HER AND NEVER LIES TO HER. It is on every screen
         because a pupil at time-up has to be able to leave; it asks first when
         rounds are still unplayed, says exactly how many she has done, and then
         lets her go without the badge she has not earned. */
      function leave() {
        if (done >= rounds.length) { finish(true); return; }
        App.confirm(cfg.leaveTitle || '', String(cfg.leaveAsk || '')
          .replace('{done}', String(done)).replace('{all}', String(rounds.length)),
          cfg.leaveYes || '', function (yes) { if (yes) finish(false); });
      }
      function finishRow(extra) {
        return '<div class="rung-actions duel-exit-row">' + (extra || '') +
          '<button class="ghost-btn duel-finish" type="button">' + esc(cfg.finishLabel || '') + '</button></div>';
      }
      function wireFinish(root) {
        var b = root.querySelector('.duel-finish');
        if (b) App.armButton(b, function () { leave(); });
      }

      function gate() {
        host.innerHTML = '';
        PairKit.ensure(ctx, host, onMode, W, {
          onWaiting: function (slot, waitedMs) {
            if (!slot || side || waitedMs < Number(cfg.sideAfterMs == null ? 8000 : cfg.sideAfterMs)) return;
            side = SideShow.mount(slot, cfg.sideShow || {});
          },
          onWaitOver: function (why) { stopSide(why); }
        });
      }
      function onMode(m) {
        mode = m;
        if (m === 'left') { finish(); return; }
        if (m === 'paired') { PairKit.onEvent(onChannel); }
        /* ---- SHE STOPPED WAITING AND ASKED TO PLAY THE COMPUTER -----------
           The one-player Match already existed and already worked: any mode
           that is not `paired` simply draws the rounds. What was missing was a
           way for her to REACH it. The long-wait card sent her to a teacher,
           and failing that to the exit — and the exit says the Match "does not
           count and there is no badge for it", after the lesson opened by
           promising her the badge for playing all six rounds. On a cover day,
           or catching up alone, that promise was unkeepable. The Swap has had
           this button since V61; the Match simply supplied no `waitOwnLabel`,
           which is the key PairKit gates it on.
           IT ANNOUNCES ITSELF (DFM 146e), because a mode that changes the rules
           always does — and in its OWN words, because the server-released solo
           card says "everybody else has already played", which is untrue here:
           nobody has, she just stopped waiting. Config-gated on `ownTitle`, so
           a lesson that supplies no such strings behaves exactly as before. */
        if (m === 'own' && PairKit.say('ownTitle', '')) {
          PairKit._statePop({
            kicker: PairKit.say('ownKicker', ''),
            title: PairKit.say('ownTitle', ''),
            lines: [PairKit.sayHtml('ownLine', '')],
            button: PairKit.say('ownButton', '')
          }, function () { drawRound(); });
          return;
        }
        drawRound();
      }

      /* commits cross the channel as their own kind of line: `C<round>|<text>` */
      function onChannel(e) {
        if (String(e[2]) !== 'msg') return;
        var t = String(e[3] || '');
        var m = /^C(\d+)\|([\s\S]*)$/.exec(t);
        if (!m) return;
        var idx = Number(m[1]);
        var who = Number(e[1]);
        if (who === Number(PairKit.st.mi)) return;
        if (!theirs[idx]) theirs[idx] = {};
        /* line breaks travel as U+2028: the server turns every control character
           into a space, which made a three-line pick arrive as a different option */
        theirs[idx][who] = m[2].replace(/\u2028/g, '\n');
        if (idx === at) maybeReveal();
      }

      function othersIn(idx) {
        if (mode !== 'paired' || !PairKit.st) return true;
        var need = PairKit.others();
        var got = theirs[idx] || {};
        for (var i = 0; i < need.length; i++) if (got[need[i]] == null) return false;
        return true;
      }

      var revealTimer = null, revealShown = false;
      /* THE REVEAL IS REACHED THROUGH A HANDLE, NOT BY NAME. `showReveal` is
         declared inside `drawRound` — it closes over that round's card — and
         this function lives one scope out, so calling it by name was a
         ReferenceError every single time a partner's answer arrived. The effect
         in a classroom: two pupils commit, the second one's answer lands, and
         NOTHING happens; both sit looking at "waiting for your partner" until
         the forty-five second timeout drags the round open. Every round, every
         pair. The round hands its own reveal out as it draws itself. */
      var revealNow = null;
      function maybeReveal() {
        if (revealShown) return;
        /* SHE SEES NOTHING UNTIL SHE HAS LOCKED IN (28 Nov 2026 paired walk). Her
           partner's pick landing used to open the reveal on HER screen before she
           had chosen: "YOU undefined", and the answer in front of her. */
        if (mine[at] == null) return;
        if (!othersIn(at)) return;
        if (!revealNow) return;
        revealShown = true;
        clearTimeout(revealTimer);
        revealNow(false);
      }

      function drawRound() {
        clearPoll();
        revealShown = false;
        clearTimeout(revealTimer);
        if (at >= rounds.length) { seal(); return; }
        var r = rounds[at];
        host.innerHTML = '';
        var guess = !!r.guess;
        /* a typed round has no buttons to pick, so its notes say "type" (V99, J3 L3 live walk fault 28) */
        var typed = !(r.options || []).length;
        var tw = function (k) { return (typed && cfg[k + 'Typed'] != null) ? cfg[k + 'Typed'] : (cfg[k] || ''); };
        var strip = rounds.map(function (_, i) {
          return '<span class="duel-pip' + (i < at ? ' done' : (i === at ? ' now' : '')) +
            (rounds[i].guess ? ' is-guess' : '') + '">' + (i + 1) + '</span>';
        }).join('');
        var opts = (r.options || []).length
          ? '<div class="duel-options">' + derangedOrder(r.options.length).map(function (i) {
              return '<button class="duel-option" type="button" data-v="' + esc(r.options[i]) + '">' +
                esc(r.options[i]) + '</button>';
            }).join('') + '</div>'
          : '<div class="duel-typed"><label class="duel-lab" for="duel-say">' + esc(cfg.typedLabel || '') + '</label>' +
            '<textarea id="duel-say" class="duel-say" rows="3" spellcheck="false" autocomplete="off"></textarea></div>';
        var c = el('<div class="card duel-card' + (guess ? ' is-guess' : '') + '" data-round="' + at + '">' +
          '<div class="duel-strip">' + strip + '</div>' +
          (guess
            ? '<div class="duel-guess-banner" role="note"><b>' + esc(cfg.guessTag || '') + '</b> ' +
              esc(cfg.guessSay || '') + '</div>'
            : '') +
          '<h2 class="duel-goal">' + fmtBold(r.ask || cfg.ask || '') + '</h2>' +
          (r.lead ? '<p class="duel-lead">' + fmtBold(r.lead) + '</p>' : '') +
          '<pre class="duel-code">' + esc((r.code || []).join('\n')) + '</pre>' +
          opts +
          '<button class="primary-btn duel-lock" type="button">' + esc(cfg.lockLabel || '') + '</button>' +
          '<p class="duel-locked-note">' + esc(tw('lockedNote')) + '</p>' +
          '<div class="duel-wait" hidden data-arrive-live></div>' +
          '<div class="duel-reveal" hidden data-arrive-live></div>' +
          finishRow() + '</div>');
        host.appendChild(c);
        wireFinish(c);
        var picked = null;
        c.querySelectorAll('.duel-option').forEach(function (b) {
          App.armButton(b, function () {
            c.querySelectorAll('.duel-option').forEach(function (o) { o.classList.remove('is-picked'); });
            b.classList.add('is-picked');
            picked = b.getAttribute('data-v');
          });
        });
        var lock = c.querySelector('.duel-lock');
        App.armButton(lock, function () {
          var v = (r.options || []).length ? picked : String((c.querySelector('.duel-say') || {}).value || '').trim();
          if (!v) {
            /* the empty refusal explains itself and points at itself (DFM 205) */
            var note = c.querySelector('.duel-locked-note');
            note.classList.add('is-wants');
            note.textContent = tw('emptySay');
            var t = c.querySelector('.duel-say');
            if (t) t.focus();
            return;
          }
          mine[at] = v;
          lock.disabled = true;
          /* THE OPTIONS SAY WHY THEY HAVE STOPPED WORKING, and they say it where
             they are. Locking in disables all four of them, and the only
             sentence about it sat under the lock button — three hundred pixels
             from the option at the top, which is the "note two steps away" the
             mute-lock rule is written against. A pupil who clicks a dead button
             is owed a reason beside that button (DFM 42/205). */
          var optBox = c.querySelector('.duel-options') || c.querySelector('.duel-typed');
          if (optBox && !optBox.querySelector('.duel-optnote')) {
            var on = el('<p class="duel-optnote" role="status"></p>');
            on.textContent = tw('lockedSay');
            optBox.insertBefore(on, optBox.firstChild);
          }
          c.querySelectorAll('.duel-option').forEach(function (o) { o.disabled = true; });
          var ta = c.querySelector('.duel-say');
          if (ta) ta.readOnly = true;
          var wait = c.querySelector('.duel-wait');
          wait.hidden = false;
          wait.innerHTML = '<p class="duel-wait-say">' + esc(waitSay()) + '</p>';
          if (mode === 'paired' && PairKit.st) {
            PairKit.send(ctx, 'msg', 'C' + at + '|' + String(v).slice(0, 120).replace(/\r?\n/g, '\u2028'));
            /* REVEAL ON TIMEOUT, SAID HONESTLY (spec §C4). A partner who has
               wandered off must never freeze the room: after the held wait the
               reveal happens anyway and the screen says why. */
            revealTimer = setTimeout(function () {
              if (revealShown) return;
              revealShown = true;
              showReveal(true);
            }, Number(cfg.holdMs == null ? 45000 : cfg.holdMs));
            maybeReveal();
          } else {
            revealShown = true;
            setTimeout(function () { showReveal(false); }, 400);
          }
        }, { repeat: true });   /* the empty refusal must leave the lock alive; found by the L4 round's wrong-path walker on the same one-shot default (14 Sep 2026) */

        function waitSay() {
          if (mode !== 'paired' || !PairKit.st) return cfg.soloWaitSay || '';
          var pre = PairKit.say('signPrefix', '');
          var names = PairKit.others().map(function (i) { return pre + String(PairKit.st.members[i] || ''); });
          return String(cfg.waitSay || '').replace('{signs}', names.join(' and '));
        }

        revealNow = showReveal;
        function showReveal(timedOut) {
          clearTimeout(revealTimer);
          var box = c.querySelector('.duel-reveal');
          var wait = c.querySelector('.duel-wait');
          box.hidden = false;
          box.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>' +
            esc(cfg.runningSay || '') + '</span></div>';
          /* IT REALLY RUNS. The reveal is never an authored "answer" — the same
             snippet the pupils just read is handed to Python and whatever comes
             back is what the card shows. A seeded preamble keeps a walk pinnable
             (DFM 199) without touching what she can see. */
          PyRun.run((r.code || []).join('\n'), {
            limitMs: Number(cfg.limitMs || 0) || undefined,
            preamble: PyRun.seedPreamble(Number(r.seed == null ? 4 : r.seed))
          }).then(function (res) {
            wait.hidden = true;
            var real = res.ok ? PyRun.tidy(res.out) : String(res.err);
            var ok = judge(mine[at], real, r);
            if (!r.guess && ok) right++;
            done = at + 1;
            var rowsHtml = '';
            var pre = PairKit.say('signPrefix', '');
            rowsHtml += predRow(cfg.meWho || '', mine[at], ok, true);
            if (mode === 'paired' && PairKit.st) {
              PairKit.others().forEach(function (i) {
                var v = (theirs[at] || {})[i];
                rowsHtml += predRow(pre + String(PairKit.st.members[i] || ''),
                  v == null ? (cfg.noCommitSay || '') : v,
                  v == null ? null : judge(v, real, r), false);
              });
            }
            box.innerHTML =
              (timedOut ? '<p class="duel-timeout">' + fmtBold(cfg.timeoutSay || '') + '</p>' : '') +
              '<h3>' + esc(cfg.realTitle || '') + '</h3>' +
              '<pre class="duel-real' + (res.ok ? '' : ' is-err') + '">' + esc(real) + '</pre>' +
              '<div class="duel-preds">' + rowsHtml + '</div>' +
              '<p class="duel-teach">' + fmtBold(r.teach || '') + '</p>' +
              '<button class="primary-btn duel-next" type="button">' + esc(
                at + 1 >= rounds.length ? (cfg.lastLabel || '') : (cfg.nextLabel || '')) + '</button>';
            PairKit.arrive(box, { announce: cfg.revealArrivedSay || '' });
            /* 30 Nov live walk (F-J3L3-3): the next round opens at its top, its heading clear of the job bar */
            App.armButton(box.querySelector('.duel-next'), function () { at++; global.scrollTo(0, 0); drawRound(); });
          });
        }
      }

      function predRow(who, text, ok, isMine) {
        return '<div class="duel-pred' + (isMine ? ' is-mine' : '') +
          (ok == null ? '' : (ok ? ' is-right' : ' is-wrong')) + '">' +
          '<span class="duel-pred-who">' + esc(who) + '</span>' +
          '<span class="duel-pred-text">' + esc(text == null ? (cfg.noCommitSay || '') : String(text)) + '</span></div>';
      }

      /* Right BEFORE the reveal, and it is compared the way a person would:
         spaces and capitals forgiven, everything else exact. A typed prediction
         only has to say what the program prints, not how she formatted it —
         judging her on invisible characters would be a fail state she could
         never diagnose (rule 35's family). */
      function judge(said, real, r) {
        if (said == null) return null;
        var norm = function (x) {
          return String(x == null ? '' : x).replace(/\r/g, '').split('\n')
            .map(function (l) { return l.replace(/\s+/g, ' ').trim().toLowerCase(); })
            .filter(function (l) { return l !== ''; }).join('\n');
        };
        /* JUDGED AGAINST WHAT PYTHON ACTUALLY PRINTED, and against nothing
           else. This read `r.answer` first, with the real run only as a
           fallback -- two homes for one fact (DFM 144), and the wrong one
           winning: an author's typed answer that disagreed with the runtime
           would have told a pupil she was wrong while the console in front of
           her showed she was right. It also meant the six answers had to ship
           in the public content, where anyone with a browser's own inspector
           could read them BEFORE committing, which is the single thing this
           round is built to prevent. The reveal runs the line for real; the
           truth is what came out of it. */
        return norm(said) === norm(real);
      }

      function seal() {
        if (sealed) return;
        sealed = true;
        clearPoll();
        host.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>' +
          esc(cfg.sealingSay || '') + '</span></div>';
        var scored = rounds.filter(function (x) { return !x.guess; }).length;
        var go = function (names) {
          host.innerHTML = '';
          var who = (names || []).filter(function (_, i) { return !PairKit.st || i !== Number(PairKit.st.mi); });
          var c = el('<div class="card duel-card duel-seal">' +
            '<span class="intro-kicker">' + esc(cfg.sealKicker || '') + '</span>' +
            '<h2>' + esc(cfg.sealTitle || '') + '</h2>' +
            '<p class="duel-score">' + fmtBold(String(cfg.scoreSay || '')
              .replace('{right}', String(right)).replace('{of}', String(scored))) + '</p>' +
            (who.length ? '<p class="duel-reveal-names">' + fmtBold(String(cfg.revealSay || '').replace('{names}', who.join(' and '))) + '</p>' : '') +
            '<p class="duel-seal-say">' + fmtBold(cfg.sealSay || '') + '</p>' +
            '<button class="primary-btn duel-done" type="button">' + esc(cfg.doneLabel || '') + '</button></div>');
          host.appendChild(c);
          App.armButton(c.querySelector('.duel-done'), function () { finish(); });
        };
        if (mode === 'paired' && PairKit.st) {
          PairKit.complete(ctx).then(function (r) { go((r && r.names) || null); });
        } else go(null);
      }
    }
  };

  /* ================= artifact (bank your build: the website checks the REAL Drive) ==
     Teaches the save-to-Drive flow for external tools (Damien's condition:
     pupils are SHOWN how), then genuinely verifies a fresh file of the right
     kind is inside School > DT Work. Never blocks the lesson - the badge is
     the honest reward; the fallback path continues without it. */
  Engines.artifact = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config;
      var steps = (cfg.steps || []).map(function (s, i) {
        return '<li><span class="af-icon">' + esc(s.icon || '') + '</span><div><b>' + esc(s.title) + '</b><p>' + esc(s.text) + '</p></div></li>';
      }).join('');

      /* DAMIEN, 10 Aug 2026 (DFM 184/187). He asked at his Lesson 3 sit whether a
         film had ever been made showing how to save the .hex into Drive - there
         never had been - and then recorded one himself the same evening. It is
         one film with one home, shown two ways:
           Lesson 2, where saving to Drive is TAUGHT: open on the card.
           Lesson 3, where it is a REMINDER: behind a "Show me how" button, so a
           pupil who remembers is not made to sit through it (DFM 135c gives the
           route to being shown; it does not force it).
         Every line of this is gated on cfg.demo, so an artifact card without one
         - Lesson 5's ship desk - renders exactly as it did before. */
      function demoHtml() {
        var d = cfg.demo;
        if (!d || !d.src) return '';
        return '<div class="af-demo">' +
          /* V94 (his 26 Nov ask: shorter and super clear): the head is content's
             (demo.head) and carries the film's length beside it; the "won't load"
             line only appears if the film really fails to load */
          '<p class="af-demo-head">' + esc(d.head || 'Watch first') + ' <span class="af-demo-len"></span></p>' +
          '<video class="af-demo-video" controls preload="metadata" playsinline src="' + esc(asset(d.src)) + '"></video>' +
          '<p class="af-demo-fallback" hidden>If the film won&rsquo;t load, the written steps below cover everything it shows.</p>' +
          (d.note ? '<p class="af-demo-note">' + esc(d.note) + '</p>' : '') +
          '</div>';
      }
      function wireDemo(root) {
        var v = root.querySelector('.af-demo-video');
        if (!v) return;
        var lenLine = root.querySelector('.af-demo-len');
        /* the length is measured off the file, never typed into content - a
           number in a card stops being true the day the film is rebuilt (35) */
        v.addEventListener('loadedmetadata', function () {
          if (!lenLine || !isFinite(v.duration)) return;
          var m = Math.floor(v.duration / 60), s = Math.round(v.duration % 60);
          lenLine.textContent = '\u00b7 ' + (m ? m + ' minute' + (m === 1 ? '' : 's') + ' ' : '') + s + ' seconds';
        });
        v.addEventListener('error', function () {
          var fb = root.querySelector('.af-demo-fallback');
          if (fb) fb.hidden = false;
        });
      }

      var c = el('<div class="card af-card"><span class="intro-kicker">' + esc(chunk.title) + '</span>' +
        '<h2>' + esc(cfg.title || 'Bank your build') + '</h2>' +
        '<p class="intro-lead">' + esc(cfg.intro || '') + '</p>' +
        (cfg.demo && cfg.demo.src
          ? (cfg.demo.open
              ? demoHtml()
              : '<p class="af-demo-ask"><button class="ghost-btn af-demo-btn" type="button">Show me how</button></p>')
          : '') +
        '<ol class="af-steps">' + steps + '</ol>' +
        '<div class="rung-actions">' +
        /* DFM 254, HIS RULING, 23 Aug 2026 ("i would have liked to fold it in"):
           this engine spoke as HQ to a pupil who does not meet the word until
           Lesson 4, and called her Drive folder "your Vault", which is Lesson 1's
           own activity — the DFM 192(g) collision whose sweep reached the casework
           engine and missed this one. Every replacement below is his, verbatim
           from that entry's from-to table, and every one now has a CONTENT DOOR in
           front of it (the drivecheck precedent), so the words a pupil reads meet
           the language gate and the read-aloud ledger like every other pupil
           sentence — a string hardcoded in an engine escapes both (DFM 190d/192g).
           SCOPE, stated because the same words live elsewhere: the casework SHIP
           block and Lesson 4's clue routine keep their HQ, because Lesson 4 is
           where HQ is taught; Lesson 1's Vault engine is REPORTED in 254 and NOT
           ruled on, so it is untouched. */
        '<button class="primary-btn" type="button">' + esc(cfg.checkLabel || 'Run the inspection') + '</button>' +
        '<button class="ghost-btn" type="button" hidden>' + esc(cfg.skipLabel || 'Carry on without the check') + '</button>' +
        '</div><div class="af-result"></div></div>');
      host.appendChild(c);
      wireDemo(c);
      var askBtn = c.querySelector('.af-demo-btn');
      if (askBtn) {
        App.armButton(askBtn, function () {
          /* she chose to be shown: the film REPLACES the button rather than
             toggling it, so the card cannot end up half-open behind her */
          var slot = c.querySelector('.af-demo-ask');
          slot.outerHTML = demoHtml();
          wireDemo(c);
        });
      }
      /* the run/skip buttons are found by CLASS now, not by position: the demo
         button lands before them in the card, and "the first button" would have
         picked it up - the exact fault DFM 143(a) caught on the ladder intro */
      var runBtn = c.querySelector('.rung-actions .primary-btn');
      var skipBtn = c.querySelector('.rung-actions .ghost-btn');
      var box = c.querySelector('.af-result');
      var tries = 0;
      var lastWhy = '';
      /* DFM 290 (a teacher's report, 24 Sep 2026): from the SECOND failure of
         ANY kind — could-not-run included, which was the dead end she saw — the
         way out appears under the result. It earns nothing: no badge, a zero-XP
         event `skipped=<why>` so the Live tab shows who carried on unproved and
         what the check answered. Words are content-owned (skipText/skipLabel,
         DFM 190d/192g); the fallbacks are neutral. The FIRST failure and the
         found path render byte-for-byte what they always did (qa-artifact-wayout). */
      skipBtn.onclick = function () { finishChunk(ctx, 'skipped=' + (lastWhy || 'unknown'), 0, false, host); };
      function wayOut() {
        /* V108 (1 Dec live walk, L5-H1): after a first miss the job line and Show me say what to try (content missStage) */
        if (tries < 2) { if (cfg.missStage) sayStage(cfg.missStage, !!ctx.catchup); return; }
        box.insertAdjacentHTML('beforeend', '<p class="dc-skip-note af-skip-note">' +
          esc(cfg.skipText || 'If the check still will not run, you can carry on without it and tell your teacher in class.') + '</p>');
        skipBtn.hidden = false;
        /* V103 (29 Nov live walk): the job line now names the way out instead of the steps she already did */
        sayStage(cfg.failStage, !!ctx.catchup);
      }
      runBtn.onclick = function () {
        runBtn.disabled = true;
        skipBtn.disabled = true;
        box.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>' +
          esc(cfg.checking || 'Looking inside your Drive for your file\u2026') + '</span></div>';
        callWithin(ctx, 'artifactCheck', { lessonNum: String(ctx.lessonEntry.num), kinds: cfg.kinds || ['hex'], hours: cfg.hours || 3 }).then(function (r) {
          runBtn.disabled = false;
          skipBtn.disabled = false;
          tries++;
          if (!r || !r.ok) {
            lastWhy = whyOf(r);
            box.innerHTML = '<div class="dc-row miss"><span class="dc-mark">&#10007;</span><span>' +
              esc(r && r.error === 'locked'
                ? (cfg.lockedText || 'Your teacher has not opened this lesson yet \u2014 ask them.')
                : (cfg.errorText || 'The check could not reach your Drive \u2014 try again in a moment.')) + '</span></div>';
            wayOut();
            return;
          }
          if (r.found) {
            box.innerHTML = '<div class="dc-row ok"><span class="dc-mark">&#10003;</span><span>' +
              fmtBold(String(cfg.foundText || 'The website found **{name}** in your DT Work folder').replace('{name}', esc(r.name))) +
              (r.ageMin != null ? ' (saved ' + Number(r.ageMin) + ' min ago)' : '') + '.</span></div>' +
              (r.simulated ? '<p class="dc-sim">(Preview mode: this inspection is simulated &mdash; the live platform checks your real Drive.)</p>' : '') +
              '<p>' + esc(cfg.passText || 'Your build now follows your login anywhere. That is the whole point of the Vault.') + '</p>';
            runBtn.textContent = 'Claim the badge';
            runBtn.onclick = function () { finishChunk(ctx, 'bank=1'); };
            skipBtn.hidden = true;
            sayStage(cfg.foundStage, !!ctx.catchup);
          } else {
            lastWhy = r.noFolder ? 'no-folder' : 'not-found';
            box.innerHTML = '<div class="dc-row miss"><span class="dc-mark">&#10007;</span><span>' +
              (r.noFolder ? esc(cfg.noFolderText || 'The website could not find your School > DT Work folder. Build it right now in Drive \u2014 + New \u2192 Folder \u2192 "School", then "DT Work" inside it \u2014 and press the check button again. (The Files That Follow You side quest walks you through it too.)')
                : esc(cfg.missText || 'No freshly-saved build found in DT Work yet.')) + '</span></div>' +
              '<p>' + esc(cfg.failText || 'Check each step above, then press ' + (cfg.checkLabel || 'Run the inspection') + ' again.') + '</p>';
            wayOut();
          }
        });
      };
    }
  };

  /* ================= video (chaptered; graceful before filming) ============ */
  Engines.video = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {};
      if (!cfg.src) {
        var c = el('<div class="card video-soon"><span class="intro-kicker">' + esc(chunk.title || 'Tutorial') + '</span>' +
          '<h2>&#127909; Video on its way</h2><p>' + esc(cfg.fallback || 'This tutorial video is being filmed. For now, your teacher will talk you through this bit.') + '</p>' +
          '<button class="primary-btn" type="button">Continue</button></div>');
        host.appendChild(c);
        c.querySelector('button').onclick = function () { finishChunk(ctx); };
        return;
      }
      var chapters = (cfg.chapters || []).map(function (ch) {
        return '<button class="vid-chapter" data-t="' + Number(ch.t) + '" type="button">' + esc(ch.label) + '</button>';
      }).join('');
      /* DAMIEN, 3 Aug 2026 (rule 138.1.11): the pair logistics have to be said
         ON the card where they change - who watches where, and whose computer
         sends the program to the one micro:bit the pair shares. */
      var c2 = el('<div class="card video-card"><h2>' + esc(chunk.title) + '</h2>' +
        (cfg.intro ? '<p class="video-intro">' + esc(cfg.intro) + '</p>' : '') +
        '<video controls preload="metadata" playsinline ' + (cfg.poster ? 'poster="' + esc(asset(cfg.poster)) + '"' : '') + ' src="' + esc(asset(cfg.src)) + '"></video>' +
        (chapters ? '<div class="vid-chapters">' + chapters + '</div>' : '') +
        /* DFM 168 (L5 spec Part B): when a film is SPLIT and half of it lives
           somewhere else, the screen has to say where the other half went — or a
           pupil who watched to the end believes she has seen it all. Rendered
           only when content asks for it, so every video chunk without a `note`
           (Lessons 2 and 3) is byte-identical to before. */
        (cfg.note ? '<p class="video-note">' + esc(cfg.note) + '</p>' : '') +
        '<button class="primary-btn" type="button">Done watching</button></div>');
      host.appendChild(c2);
      var vid = c2.querySelector('video');
      /* DFM 42/143 — A DEAD PLAYER MUST STILL SAY SOMETHING (j3-02 cold read, 19 Aug 2026).
         `cfg.fallback` used to render ONLY in the `!cfg.src` branch above, i.e. only when no
         film had been set at all. The case it is written for is the OTHER one: a film that is
         set and does not load. A 404 gave her a broken player and not one word, which on a
         cover day with nobody in the room is a dead screen. The film's own words now render
         underneath the player the moment the element reports it cannot play. */
      vid.addEventListener('error', function () {
        if (c2.querySelector('.video-failed')) return;
        var f = el('<p class="video-failed" role="status">' +
          esc(cfg.fallback || 'The film will not play just now. Carry on — everything it shows is written again on the cards that come next. Tell whoever is in the room that the film would not play.') +
          '</p>');
        vid.insertAdjacentElement('afterend', f);
      }, true);
      c2.querySelectorAll('.vid-chapter').forEach(function (b) {
        b.onclick = function () { vid.currentTime = Number(b.getAttribute('data-t')); vid.play(); };
      });
      c2.querySelector('.primary-btn').onclick = function () { vid.pause(); finishChunk(ctx); };
    }
  };

  /* ================= tournament (the Reaction Rally console) ===============
     L3's whole-class event.

     REBUILT 10 Aug 2026 TO HIS OWN MECHANIC (DFM 185). He sat the lesson and
     said: "I don't think this activity is very clear. I think a better idea
     would be to have a timer, and when the timer starts, the pupils have to
     press a as many times as possible until the timer stops, then record their
     score. Then the highest combined score for a team wins." And, on sharing one
     micro:bit: "should it be that they each get two chances against the clock
     and record their own two scores and send them in, so even though they're
     sharing a microbit, they are still playing independently? Yes, I like that,
     and the referee's job is the person in the pair who isn't using the microbit
     at a turn... Each person does the 2 goes before handing over."

     So: TWO timed goes each, the partner referees, and every pupil sends in her
     OWN total under her OWN name. Three design facts worth keeping written down:
       - The timer lives on the PLAYER'S screen, not the front of the room. A
         front-of-class timer would strand a cover class and a catch-up pupil
         (rule 53), and pairs finish at different speeds anyway.
       - Goes are FIVE seconds and a go is capped at 45. The deployed server
         clamps a submitted score to 0-99 (tnAgg_), and this job does not touch
         the server - so two goes must not be able to sum past 99, or a fast
         pupil's honest total would be silently truncated. 2 x 45 = 90. The
         harness pins that arithmetic (DFM 157a: a limit living in two places is
         a contract, and one of them is lying unless something checks).
       - "Highest combined score for a team wins" needs NO new server code: every
         pupil's rt= is already summed into her team's total.
     Scores still land as detail keys (rt=total, rr=go1.go2), teams stay SEALED
     until the teacher fires the projector reveal, and Continue is available from
     the moment the score is transmitted. */
  Engines.tournament = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {};
      var max = Number(cfg.maxScore) || 10;
      var solo = !!ctx.catchup;
      var draft = (ctx.draft && ctx.draft.rally) || {};
      var GOES = 2;
      var secs = Number(cfg.timerSeconds) || 5;
      /* a draft written by the OLD three-round rally is treated as empty: its
         numbers meant something else entirely, and only his own test accounts
         can be holding one */
      var rounds = (draft.r && draft.r.length === GOES) ? draft.r.slice(0, GOES) : [null, null];
      var timed = Math.max(0, Math.min(GOES, Number(draft.t) || 0));  // goes whose timer has run
      var ticked = !!draft.c;
      var submitted = !!draft.sub;
      var pollTimer = null;
      var running = false;

      /* 3x5 dot-matrix digit font - the console displays scores the way the
         micro:bit's own LED grid would */
      var FONT = {
        '0': '111101101101111', '1': '010110010010111', '2': '111001111100111',
        '3': '111001111001111', '4': '101101111001001', '5': '111100111001111',
        '6': '111100111101111', '7': '111001010010010', '8': '111101111101111',
        '9': '111101111001111', '-': '000000111000000'
      };
      function ledHtml(val) {
        var s = (val == null) ? '-' : String(val);
        var out = '';
        for (var d = 0; d < s.length; d++) {
          var bits = FONT[s[d]] || FONT['-'];
          var dots = '';
          for (var i = 0; i < 15; i++) dots += '<i class="' + (bits[i] === '1' ? 'on' : '') + '"></i>';
          out += '<span class="led-digit">' + dots + '</span>';
        }
        return out;
      }
      /* his ruling: the two goes are ADDED, and the team with the highest
         combined score wins. The server already sums one number per pupil, so
         the number we send is her total. */
      function total() {
        var t = 0, any = false;
        rounds.forEach(function (v) { if (v != null) { t += v; any = true; } });
        return any ? t : null;
      }
      function saveDraft() {
        if (ctx.review) return;
        App.state.draft = App.state.draft || {};
        App.state.draft.rally = { r: rounds, t: timed, c: ticked ? 1 : 0, sub: submitted ? 1 : 0 };
        ctx.saveEvent({ draft: App.state.draft });
      }

      /* review = a re-read: static summary, zero network */
      if (ctx.review) {
        var t0 = total();
        host.appendChild(el('<div class="card rally-card"><span class="intro-kicker">' + esc(chunk.title) + '</span>' +
          '<h2>' + esc(cfg.title || 'The Reaction Rally') + '</h2>' +
          /* review mode cannot know whether the run was solo, and "your two
             goes" is true either way (L3 pre-sit review) */
          '<p class="intro-lead">' + (draft.sub && t0 != null ? 'Rally logged — your two goes made <b>' + t0 + '</b> together. The reveal happened live in class.' : 'The Rally runs live, in class — nothing to replay here.') + '</p>' +
          '<button class="primary-btn" type="button">Continue</button></div>'));
        host.querySelector('button').onclick = function () { ctx.next(); };
        return;
      }

      var intro = solo ? (cfg.soloIntro || cfg.intro) : cfg.intro;
      var rules = solo ? (cfg.soloRules || cfg.rules) : cfg.rules;
      var confirmLabel = solo ? (cfg.soloConfirm || cfg.confirm) : cfg.confirm;
      var ruleRows = (rules || []).map(function (r, i) {
        return '<li><span class="rally-rule-n">' + (i + 1) + '</span><span>' + esc(r) + '</span></li>';
      }).join('');
      var labels = (cfg.roundsLabel || ['Go 1', 'Go 2']).slice(0, GOES);
      var slots = labels.map(function (lab, i) {
        return '<div class="rally-round" data-i="' + i + '">' +
          '<span class="rally-round-label">' + esc(lab) + '</span>' +
          '<div class="led-display"></div>' +
          '<div class="rally-steps">' +
          '<button class="rally-step" data-d="-10" type="button" aria-label="Down ten">&minus;10</button>' +
          '<button class="rally-step" data-d="-1" type="button" aria-label="Down one">&minus;</button>' +
          '<button class="rally-step" data-d="1" type="button" aria-label="Up one">+</button>' +
          '<button class="rally-step" data-d="10" type="button" aria-label="Up ten">+10</button>' +
          '</div><span class="rally-locked-tag">Run the timer first</span></div>';
      }).join('');

      /* THE TIMER. One button, pressed by the referee on the player's screen. */
      var timerHtml = '<div class="rally-timer">' +
        '<p class="rally-timer-head">Go ' + '<span class="rally-go-n">1</span> of ' + GOES + '</p>' +
        '<div class="rally-timer-face"><span class="rally-timer-num">' + secs + '</span></div>' +
        '<div class="rally-timer-bar"><span class="rally-timer-fill"></span></div>' +
        /* his 11 Aug find: "the referee presses the button" never said WHOSE
           screen this is, and the referee is standing at someone else's machine.
           Content-driven (so it goes through the language gate like every other
           pupil sentence) and solo-aware, because a catch-up pupil has no
           referee and must not be told to wait for one (rule 35). */
        '<p class="rally-timer-say">' + esc(solo
          ? (cfg.soloTimerSay || 'You are refereeing yourself today. When you are ready, click the button below to start your ' + secs + ' seconds.')
          : (cfg.timerSay || 'Referee — this screen belongs to the player, not to you. When she is ready, click the button below to start her ' + secs + ' seconds.')) + '</p>' +
        '<button class="primary-btn rally-timer-btn" type="button">Start the ' + secs + ' seconds</button>' +
        '</div>';

      var c = el('<div class="card rally-card"><span class="intro-kicker">' + esc(cfg.kicker || chunk.title) + '</span>' +
        '<h2>' + esc(cfg.title || 'The Reaction Rally') + '</h2>' +
        '<p class="intro-lead">' + esc(intro || '') + '</p>' +
        '<ol class="rally-rules">' + ruleRows + '</ol>' +
        timerHtml +
        '<div class="rally-console">' + slots + '</div>' +
        '<p class="rally-total-row">Your total: <span class="rally-total">—</span></p>' +
        '<button class="confirm-step rally-confirm" type="button"><span class="confirm-box"></span>' + esc(confirmLabel || 'We played it fair') + '</button>' +
        /* DFM 185: every pupil now sends in HER OWN two goes under her own name,
           so the old "our score" / "my score" split has nothing left to describe */
        /* THE LOCKED NOTE (DFM 205's class, found on Lesson 3 by the confused-pupil
           walker on 14 Aug 2026 and fixed on his word, DFM 223). "Send in my
           scores" is born `disabled` and only wakes when the referee box is
           ticked, both goes have been played and both numbers are in — and
           nothing beside it said so, so a pupil who pressed it early got
           silence. The three things that would have explained it were all on
           screen and none was attached to the button: the rules list sits above
           the console, the tick is a control rather than a sentence, and the
           steppers' own tag speaks only about the steppers. Same shape as the
           closing screen and the ordering puzzle, which this rule already fixed. */
        '<p class="case-locked-note rally-locked-note">' + esc(cfg.lockedNote ||
          'Play both goes, put in both scores and tick the box above. Then you can click this button.') + '</p>' +
        '<div class="rung-actions"><button class="primary-btn rally-transmit" type="button" disabled>Send in my scores</button></div>' +
        '<div class="rally-after"></div></div>');
      host.appendChild(c);
      var confirmBtn = c.querySelector('.rally-confirm');
      var transmitBtn = c.querySelector('.rally-transmit');
      var afterBox = c.querySelector('.rally-after');

      var timerBtn = c.querySelector('.rally-timer-btn');
      var timerNum = c.querySelector('.rally-timer-num');
      var timerFill = c.querySelector('.rally-timer-fill');
      var timerSay = c.querySelector('.rally-timer-say');
      var goN = c.querySelector('.rally-go-n');
      var totalOut = c.querySelector('.rally-total');

      function paint() {
        c.querySelectorAll('.rally-round').forEach(function (slot) {
          var i = Number(slot.getAttribute('data-i'));
          /* a go's number cannot be typed until ITS timer has actually run:
             the score has to come off the micro:bit after a real five seconds,
             not out of thin air */
          var open = i < timed && !running && !submitted;
          slot.querySelector('.led-display').innerHTML = ledHtml(rounds[i]);
          slot.classList.toggle('is-locked-go', !open);
          slot.classList.toggle('has-score', rounds[i] != null); /* V103: Show me rings an open go that has no score yet */
          slot.querySelectorAll('.rally-step').forEach(function (b) { b.disabled = !open; });
        });
        var t = total();
        totalOut.textContent = t == null ? '—' : String(t);
        if (ticked) confirmBtn.classList.add('ticked');
        var allIn = rounds.every(function (v) { return v != null; });
        var ready = ticked && allIn && timed >= GOES;
        transmitBtn.disabled = !ready || submitted;
        /* the note disappears the moment it is satisfied, and once she has sent
           her scores there is nothing left to unlock (DFM 205's own rule) */
        var txNote = c.querySelector('.rally-locked-note');
        if (txNote) txNote.hidden = ready || submitted;
        if (goN) goN.textContent = String(Math.min(GOES, timed + 1));
        if (timerBtn) {
          /* V104 (cc, live 29 Nov): hiding the button once both goes were in made the tiles jump up under
             her cursor as she set go 2's score. It keeps its place, only unseen, until she sends */
          timerBtn.hidden = submitted;
          timerBtn.style.visibility = (timed >= GOES && allIn) ? 'hidden' : '';
          timerBtn.disabled = running || (timed >= GOES && allIn);
          timerBtn.textContent = timed >= GOES ? 'Run a go again' : 'Start the ' + secs + ' seconds';
        }
      }

      /* 3-2-1, then the five seconds, then hands off. Whole seconds only: a
         decimal counter would have her watching the screen instead of pressing. */
      function runTimer() {
        if (running || submitted) return;
        running = true;
        paint();
        var stage = 3;
        timerSay.textContent = 'Get ready…';
        c.querySelector('.rally-timer').classList.add('is-counting');
        var countIn = setInterval(function () {
          if (stage > 0) { timerNum.textContent = String(stage); stage--; return; }
          clearInterval(countIn);
          timerNum.textContent = 'GO!';
          timerSay.textContent = 'Press button A as fast as you can!';
          c.querySelector('.rally-timer').classList.add('is-live');
          var left = secs;
          timerFill.style.transition = 'none';
          timerFill.style.width = '100%';
          setTimeout(function () {
            timerFill.style.transition = 'width ' + secs + 's linear';
            timerFill.style.width = '0%';
          }, 30);
          var tick = setInterval(function () {
            left--;
            if (left > 0) { timerNum.textContent = String(left); return; }
            clearInterval(tick);
            timerNum.textContent = 'TIME!';
            timerSay.textContent = 'Time! Hands off. Read the number on the micro:bit.';
            c.querySelector('.rally-timer').classList.remove('is-live', 'is-counting');
            running = false;
            /* re-running before you submit is allowed and never re-locks a go -
               the referee is the one who decides a go was fair, not the app */
            if (timed < GOES) timed++;
            paint(); saveDraft();
          }, 1000);
        }, 700);
      }
      if (timerBtn) timerBtn.onclick = runTimer;

      c.querySelectorAll('.rally-step').forEach(function (btn) {
        btn.onclick = function () {
          if (submitted || running) return;
          var i = Number(btn.closest('.rally-round').getAttribute('data-i'));
          if (i >= timed) return;
          /* 25 Nov live walk: the first press on an empty go used to show 0 and drop
             the step, so +10 then + + + typed 3, not 13. Every press now counts;
             a pupil who scored nothing presses − to enter 0. */
          var v = (rounds[i] == null ? 0 : rounds[i]) + Number(btn.getAttribute('data-d'));
          rounds[i] = Math.max(0, Math.min(max, v));
          paint(); saveDraft();
        };
      });
      confirmBtn.onclick = function () {
        if (submitted) return;
        ticked = !ticked;
        confirmBtn.classList.toggle('ticked', ticked);
        paint(); saveDraft();
      };
      transmitBtn.onclick = function () {
        if (submitted) return;
        submitted = true;
        paint(); saveDraft();
        /* SAME KEYS as before, so the server, the CSV and the yearly archive are
           untouched: rt is now her TWO-GO TOTAL and rr its two parts. The total
           cannot pass the server's 0-99 clamp by construction (GOES x maxScore
           = 90) - qa pins that so a future maxScore edit cannot break it quietly. */
        var detail = 'rt=' + total() + ';rr=' + rounds.join('.');
        ctx.awardBadge(ctx.chunk.badge, detail).then(function () {
          /* S-1 (2 Aug 2026): awardBadge replaces the whole chunk host with the
             "Saving your badge..." panel, so this card - and afterBox with it -
             is already detached by the time we get here. Painting the suspense
             room into it left every pupil on a spinner for ever. Rebuild the
             screen the way a refresh does instead: the draft is saved above,
             so the fresh mount walks straight into afterTransmit() against a
             LIVE afterBox and startPoll() sees a box that is in the document. */
          if (App.remountChunk) App.remountChunk(); else afterTransmit();
        });
      };

      function lockConsole() {
        c.querySelector('.rally-rules').hidden = true;
        c.querySelector('.rally-console').classList.add('is-locked');
        var tb = c.querySelector('.rally-timer');
        if (tb) tb.hidden = true;                 /* the goes are over - the timer stops being an offer */
        confirmBtn.hidden = true;
        transmitBtn.parentNode.hidden = true;
      }

      /* post-transmit: solo logs and moves on; a live run holds the suspense */
      function afterTransmit() {
        lockConsole();
        /* V103 (29 Nov live walk): the job line said "Play two goes" after the scores were sent */
        sayStage(cfg.afterStage, solo);
        if (solo) {
          /* V104 (cold read r2): the live line names the teacher's big screen, which a catch-up pupil never sees */
          afterBox.innerHTML = '<div class="rally-sealed"><p class="rally-sealed-line">Score banked. ' + esc((cfg.suspense && cfg.suspense.sealedSolo) || 'Your team stays hidden for now.') + '</p>' +
            '<p class="rally-sub">Your class saw the teams on the big screen. Your points still count for your team.</p></div>' +
            '<div class="rally-reveal"></div>' +
            '<div class="rung-actions"><button class="primary-btn" type="button">Continue</button></div>';
          afterBox.querySelector('.primary-btn').onclick = function () { ctx.next(); };
          /* V104 (dd, live 29 Nov): the reveal showed her team on 0 beside "your points still count". Her
             score can reach the totals a moment after she sends, so ask again (three more times at most)
             while her team's total is below her own; and the sealed lines go once the reveal is up */
          var mineT = total() || 0, asks = 0;
          var askReveal = function () {
            ctx.call('tournament', { lessonId: ctx.lesson.id }).then(function (r) {
              if (!r || !r.ok || !r.revealed || !document.body.contains(afterBox)) return;
              var my = (r.teams || []).filter(function (t) { return t.mine; })[0];
              if (my && Number(my.total) < mineT && asks++ < 3) { setTimeout(askReveal, 3000); return; }
              var sealed = afterBox.querySelector('.rally-sealed');
              if (sealed) sealed.hidden = true;
              paintReveal(afterBox.querySelector('.rally-reveal'), r);
            });
          };
          askReveal();
          return;
        }
        /* Continue stays a GHOST during the wait - the reveal is the star of
           this screen, not the exit door (gate finding, engagement lens) */
        afterBox.innerHTML = '<div class="rally-sealed">' +
          '<p class="rally-sealed-line">' + esc((cfg.suspense && cfg.suspense.sealed) || 'Your team stays hidden. Your teacher will show all the teams on the big screen.') + '</p>' +
          '<div class="rally-counter"><span class="panel-spinner"></span><span class="rally-counter-text">' + esc((cfg.suspense && cfg.suspense.waiting) || 'Scores are landing\u2026') + '</span></div>' +
          '<p class="rally-sub">' + esc((cfg.suspense && cfg.suspense.revealTease) || 'Eyes on the big screen.') + '</p></div>' +
          '<div class="rally-reveal"></div>' +
          '<div class="rung-actions"><button class="ghost-btn rally-continue" type="button">Continue to the exit check</button></div>';
        afterBox.querySelector('.rally-continue').onclick = function () { stopPoll(); ctx.next(); };
        startPoll();
      }

      var liveAsks = 0;
      function stopPoll() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }
      function startPoll() {
        var tick = function () {
          if (!document.body.contains(afterBox)) { stopPoll(); return; }
          ctx.call('tournament', { lessonId: ctx.lesson.id }).then(function (r) {
            if (!r || !r.ok || !document.body.contains(afterBox)) return;
            var t = afterBox.querySelector('.rally-counter-text');
            if (t) t.textContent = Number(r.n) === 1 ? '1 pupil has sent in her scores so far.' : Number(r.n || 0) + ' pupils have sent in their scores so far.';
            if (r.revealed) {
              /* V104 (dd): her own score may reach the totals a moment late - wait up to three more polls */
              var myT = (r.teams || []).filter(function (t) { return t.mine; })[0];
              if (myT && Number(myT.total) < (total() || 0) && liveAsks++ < 3) return;
              stopPoll();
              var sealed = afterBox.querySelector('.rally-sealed');
              if (sealed) sealed.hidden = true;
              paintReveal(afterBox.querySelector('.rally-reveal'), r);
            }
          });
        };
        tick();
        pollTimer = setInterval(tick, 5000);
      }

      /* the pupil-side echo of the projector reveal: my team, my colours */
      function paintReveal(box, r) {
        if (!box || box.childNodes.length) return;
        var teams = (r.teams || []).slice().sort(function (a, b) { return Number(b.total) - Number(a.total); });
        var top = teams.length ? Number(teams[0].total) || 1 : 1;
        var place = 0, myRow = null;
        teams.forEach(function (t, i) { if (t.mine) { place = i + 1; myRow = t; } });
        /* V104 (dd, live 29 Nov): a 0-0-0 tie said "3rd place". A place shared with another team, or no
           team scoring yet, gives the plain heading instead of a made-up place */
        if (myRow) {
          var mt = Number(myRow.total);
          if (!mt || teams.some(function (t) { return t !== myRow && Number(t.total) === mt; })) myRow = null;
        }
        var suffix = place === 1 ? 'st' : place === 2 ? 'nd' : place === 3 ? 'rd' : 'th';
        var bars = teams.map(function (t, i) {
          var w = Math.max(6, Math.round((Number(t.total) / (top || 1)) * 100));
          return '<div class="rally-team' + (t.mine ? ' is-mine' : '') + '">' +
            '<span class="rally-team-name">' + esc(t.name) + (t.mine ? ' — YOU' : '') + '</span>' +
            '<span class="rally-team-track"><span class="rally-team-fill" style="width:' + w + '%"></span></span>' +
            '<span class="rally-team-total">' + Number(t.total) + '</span></div>';
        }).join('');
        box.innerHTML = '<div class="rally-declass">' +
          '<span class="reveal-kicker">THE TEAMS &mdash; REVEALED!</span>' +
          (myRow ? '<h3>You were on Team ' + esc(myRow.name) + ' — ' + place + suffix + ' place</h3>'
                 : '<h3>The teams stand revealed</h3>') +
          bars + '</div>';
        requestAnimationFrame(function () { box.classList.add('show'); });
        setTimeout(function () { box.classList.add('show'); }, 120); // hidden-tab rAF fallback
        /* the payoff has landed - Continue steps back into the spotlight */
        var contBtn = host.querySelector('.rally-continue');
        if (contBtn) { contBtn.classList.remove('ghost-btn'); contBtn.classList.add('primary-btn'); }
      }

      /* resume: a reloaded pupil who already transmitted lands back in the
         suspense room, not on a dead console */
      paint();
      if (submitted) { transmitBtn.disabled = true; afterTransmit(); }
    }
  };

  /* ================= casework (L4's Case Board) ============================
     Bug Detective, staged as an evidence board — NOT a ladder (Session 9 gate
     binding: L4 breaks the ladder+costed-hint+retest rhythm). Four case files
     pinned to a board; the training case (c1) unseals the rest IN ANY ORDER.
     The clue routine is a peer-consult protocol, not a point cost: HQ's clue
     (sprite only, never the fix) downgrades that case's stamp GOLD -> SILVER.
     Verification is the binding one: every case closes ONLY by re-playing the
     actual fixed Scratch game against a case-specific re-play script + a one
     sentence case log. No confirm-card marking exists anywhere in this engine.
     The tutorial video lives ON the board (Detective's Handbook), and the
     Release Desk (full-game RC check + ship-the-build to Drive via the generic
     artifactCheck, kinds:['sb3']) is a coda INSIDE the chunk — deliberately
     not a separate bank chunk (L2's Drive-drag gate stays unique). */
  Engines.casework = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {};
      var cases = cfg.cases || [];
      var solo = !!ctx.catchup;
      var draft = (ctx.draft && ctx.draft.casework) || {};
      var closed = (draft.closed || []).slice();
      var silver = (draft.silver || []).slice();
      var logs = Object.assign({}, draft.logs || {});
      var gg = !!draft.gg;          // evidence intake confirmed
      var rcDone = !!draft.rc;      // release-candidate full run done
      var rcScoreVal = Number(draft.rcs || 0); // score the RC run finished on
      var shipped = !!draft.ship;   // .sb3 landed in Drive (HQ-verified)
      var shipSkipped = !!draft.sk; // teacher-sanctioned skip
      var stretchDone = !!draft.stretch;
      var stretchNote = String(draft.sn || '');

      function saveBoard() {
        if (ctx.review) return;
        App.state.draft = App.state.draft || {};
        App.state.draft.casework = {
          closed: closed, silver: silver, logs: logs, gg: gg ? 1 : 0,
          rc: rcDone ? 1 : 0, rcs: rcScoreVal, ship: shipped ? 1 : 0,
          sk: shipSkipped ? 1 : 0, stretch: stretchDone ? 1 : 0, sn: stretchNote
        };
        ctx.saveEvent({ draft: App.state.draft });
      }

      var isClosed = function (id) { return closed.indexOf(String(id)) !== -1; };
      var isSilver = function (id) { return silver.indexOf(String(id)) !== -1; };
      var allClosed = function () {
        return cases.length && cases.every(function (cs) { return isClosed(cs.id); });
      };
      var caseUnsealed = function (cs) {
        if (!gg) return false;
        if (cs.training) return true;
        var trainingId = (cases.filter(function (c) { return c.training; })[0] || cases[0]).id;
        return isClosed(trainingId);
      };
      /* V103 (29 Nov live walk, J1 L4): the job line said "Find and fix the bugs…" on every board
         screen and Show me rang Job 05 when the Release Desk was next. Each screen now names its own
         job, steps and ring (content stageJobs), and each new card comes clear of the job line. */
      var cwStage = function (k, card) { sayStage((cfg.stageJobs || {})[k], solo); if (card) clearTop(card); };

      function starsHtml(n) {
        var out = '';
        for (var i = 0; i < 5; i++) out += '<span class="case-star' + (i < n ? ' lit' : '') + '">&#9733;</span>';
        return out;
      }
      function spannersHtml(n) {
        var out = '';
        for (var i = 0; i < n; i++) out += '&#128295;';
        return '<span class="case-spanners" title="difficulty">' + out + '</span>';
      }
      function stampHtml(id, mini) {
        return '<span class="case-stamp ' + (isSilver(id) ? 'silver' : 'gold') + (mini ? ' mini' : '') + '">CASE CLOSED</span>';
      }

      /* ---------- review reopen: static stamped board + logs, zero writes ---------- */
      if (ctx.review) {
        var rows = cases.map(function (cs) {
          return '<div class="case-review-row">' +
            '<span class="case-tab">' + esc(cs.num) + '</span><b>' + esc(cs.name) + '</b>' +
            (isClosed(cs.id) ? stampHtml(cs.id, true) : '<span class="case-open-note">left open</span>') +
            (logs[cs.id] ? '<p class="case-log-quote">&ldquo;' + esc(logs[cs.id]) + '&rdquo;</p>' : '') +
            '</div>';
        }).join('');
        host.appendChild(el('<div class="card case-review"><span class="intro-kicker">' + esc(chunk.title) + '</span>' +
          '<h2>Your case files, on record</h2>' + rows +
          (stretchDone ? '<p class="case-review-extra">&#11088; The Jellyfish Job: taken and closed.' + (draft.sn ? ' &ldquo;' + esc(String(draft.sn)) + '&rdquo;' : '') + '</p>' : '') +
          /* DFM 167b: "Vault" is Lesson 1's machine. Calling Drive a vault here
             gave one name two meanings — Drive is Drive on every L4 surface. */
          '<p class="case-review-extra">' + (draft.ship ? 'The fixed game is saved in your Drive.' : 'The fixed build lives on in Scratch.') + '</p>' +
          '<button class="primary-btn" type="button">Continue</button></div>'));
        host.querySelector('button').onclick = function () { ctx.next(); };
        return;
      }

      /* ---------- intro ---------- */
      var began = gg || closed.length;
      introCard(host, {
        kicker: chunk.title,
        title: cfg.title || 'The Case Board',
        text: (solo && cfg.introSolo) ? cfg.introSolo : (cfg.intro || ''),
        steps: cfg.introSteps,
        after: cfg.introAfter,
        extra: (solo ? '' : (cfg.pairNote ? '<p class="case-pair-note">&#128101; ' + esc(cfg.pairNote) + '</p>' : ''))
      }, began ? 'Back to the board' : 'Open the case board', boardView);

      /* ---------- the board ---------- */
      function boardView() {
        host.innerHTML = '';
        var closedCount = cases.filter(function (cs) { return isClosed(cs.id); }).length;
        var releaseOpen = allClosed();
        var caseCards = cases.map(function (cs, i) {
          var sealed = !caseUnsealed(cs);
          var done = isClosed(cs.id);
          return '<button class="case-pin case-file tilt' + (i % 4) + (sealed ? ' sealed' : '') + (done ? ' closed' : '') + '" data-case="' + esc(cs.id) + '" type="button"' + (sealed ? ' disabled' : '') + '>' +
            '<span class="case-pin-dot"></span>' +
            '<span class="case-tab">' + esc(cs.num) + (cs.training ? ' &middot; TRAINING' : '') + '</span>' +
            '<b class="case-name">' + esc(cs.name) + '</b>' +
            '<span class="case-stars">' + starsHtml(cs.stars) + '</span>' +
            spannersHtml(cs.spanners) +
            /* "SEALED" is a STATE, not a reason — and a state with no reason is the exact
   fault Damien hit on the re-play stamp. The Release Desk pin two rows down
   already got this right ("SEALED UNTIL ALL 4 CLOSE"); the case pins did not,
   and sit-wrongpath caught it on its first run (12 Aug 2026). The wording is
   content's (rule 172), and it names the ONE thing that unseals it. */
            (done ? stampHtml(cs.id, true) : (sealed
              ? '<span class="case-sealed-ribbon">' + esc(!gg
                  ? (cfg.sealedNoKit || 'SEALED UNTIL YOU HAVE THE GAME')
                  : (cfg.sealedRibbon || 'SEALED UNTIL CASE 01 CLOSES')) + '</span>'
              : '<span class="case-open-chip">OPEN</span>')) +
            '</button>';
        }).join('');
        var stretchSealed = !gg || !caseUnsealed({ training: false });
        var stretchCard = cfg.stretchCase
          ? '<button class="case-pin case-file case-stretch tilt2' + (stretchSealed ? ' sealed' : '') + (stretchDone ? ' closed' : '') + '" type="button"' + (stretchSealed ? ' disabled' : '') + '>' +
            '<span class="case-pin-dot"></span>' +
            '<span class="case-tab">' + esc(cfg.stretchCase.num) + ' &middot; STRETCH</span>' +
            '<b class="case-name">' + esc(cfg.stretchCase.name) + '</b>' +
            '<span class="case-stars">' + starsHtml(cfg.stretchCase.stars) + '</span>' +
            (stretchDone ? '<span class="case-stamp gold mini">JOB DONE</span>' : (stretchSealed
              ? '<span class="case-sealed-ribbon">' + esc((cfg.stretchCase && cfg.stretchCase.sealedRibbon) ||
                  'SEALED UNTIL CASE 01 CLOSES') + '</span>'
              : '<span class="case-open-chip">FEATURE REQUEST</span>')) +
            '</button>'
          : '';
        var b = el('<div class="case-board">' +
          '<div class="case-board-head"><span class="case-board-brand">OLS GAMES &middot; QA DIVISION</span>' +
          '<h2>The Case Board</h2>' +
          '<span class="case-board-count">' + closedCount + ' of ' + cases.length + ' cases closed</span></div>' +
          '<div class="case-board-grid">' +
          '<button class="case-pin case-tool tilt1" data-view="handbook" type="button"><span class="case-pin-dot"></span>' +
          '<span class="case-tool-icon">&#127909;</span><b>Detective&rsquo;s Handbook</b><span class="case-tool-note">training film &middot; watch any time</span></button>' +
          '<button class="case-pin case-tool tilt3' + (gg ? ' done' : '') + '" data-view="intake" type="button"><span class="case-pin-dot"></span>' +
          '<span class="case-tool-icon">&#128229;</span><b>Evidence Intake</b><span class="case-tool-note">' + (gg ? 'you have the broken game &#10003;' : 'START HERE &middot; get the broken game') + '</span></button>' +
          caseCards + stretchCard +
          '<button class="case-pin case-release tilt0' + (releaseOpen ? '' : ' sealed') + '" data-view="release" type="button"' + (releaseOpen ? '' : ' disabled') + '>' +
          '<span class="case-pin-dot"></span><span class="case-tab">RELEASE DESK</span>' +
          '<b class="case-name">Ship the fixed game</b>' +
          (releaseOpen ? '<span class="case-open-chip">' + (shipped || shipSkipped ? 'signed off' : 'ALL CASES CLOSED &mdash; GO') + '</span>' : '<span class="case-sealed-ribbon">SEALED UNTIL ALL 4 CLOSE</span>') +
          '</button>' +
          '</div>' +
          (cfg.boardTip ? '<p class="case-board-tip">' + cfg.boardTip + '</p>' : '') +
          '</div>');
        host.appendChild(b);
        b.querySelectorAll('.case-file[data-case]').forEach(function (btn) {
          btn.onclick = function () {
            var cs = cases.filter(function (c) { return String(c.id) === btn.getAttribute('data-case'); })[0];
            caseView(cs);
          };
        });
        var hb = b.querySelector('[data-view="handbook"]');
        hb.onclick = function () { handbookView(); };
        b.querySelector('[data-view="intake"]').onclick = function () { intakeView(); };
        var rel = b.querySelector('[data-view="release"]');
        if (releaseOpen) rel.onclick = function () { releaseView(); };
        var st = b.querySelector('.case-stretch');
        if (st && !stretchSealed) st.onclick = function () { stretchView(); };
        var trainOpen = cases.some(function (cs) { return cs.training && !isClosed(cs.id); });
        cwStage(!gg ? 'boardIntake' : !allClosed() ? (trainOpen ? 'boardFirst' : 'boardCases')
          : !(shipped || shipSkipped) ? 'boardRelease' : 'boardWrap', b);
      }

      function backRow(label) {
        return '<button class="ghost-btn case-back" type="button">&larr; ' + esc(label || 'Pin it back on the board') + '</button>';
      }
      function wireBack(card) {
        card.querySelector('.case-back').onclick = function () { host.innerHTML = ''; boardView(); };
      }

      /* ---------- evidence intake (get the broken game) ---------- */
      function intakeView() {
        host.innerHTML = '';
        var g = cfg.getgame || {};
        var steps = (g.steps || []).map(function (s) {
          return '<li><span class="af-icon">' + esc(s.icon || '') + '</span><div><b>' + esc(s.title) + '</b><p>' + esc(s.text) + '</p></div></li>';
        }).join('');
        var c = el('<div class="card case-filecard"><span class="intro-kicker">EVIDENCE INTAKE</span>' +
          '<h2>Get the broken game</h2>' +
          '<p class="intro-lead">' + esc(g.intro || '') + '</p>' +
          '<p class="case-getgame-btns">' +
          '<a class="primary-btn case-dl" href="' + esc(asset(g.file || '')) + '" download>&#11015;&#65039; Download the broken game</a> ' +
          '<a class="ghost-btn" href="' + esc(g.url || 'https://scratch.mit.edu/projects/editor/') + '" target="_blank" rel="noopener">Open the Scratch editor &#8599;</a></p>' +
          '<ol class="af-steps">' + steps + '</ol>' +
          '<button class="confirm-step" type="button"' + (gg ? ' disabled' : '') + '><span class="confirm-box' + (gg ? ' done' : '') + '"></span><span>' + esc(g.confirm || 'The broken game is open in Scratch and I can see its code') + '</span></button>' +
          backRow() + '</div>');
        host.appendChild(c);
        wireBack(c);
        var dl = c.querySelector('.case-dl');
        if (dl) dl.addEventListener('click', function () { dl.classList.add('got'); });
        cwStage(gg ? 'intakeDone' : 'intake', c);
        if (!gg) c.querySelector('.confirm-step').onclick = function () {
          this.classList.add('ticked');
          gg = true;
          saveBoard();
          App.toast('You have the broken game. Case 01 is now open.');
          setTimeout(function () { host.innerHTML = ''; boardView(); }, 650);
        };
      }

      /* ---------- the handbook (tutorial video, pinned to the board) ---------- */
      function handbookView() {
        host.innerHTML = '';
        var v = cfg.handbook || {};
        if (!v.src) {
          var c0 = el('<div class="card case-filecard"><span class="intro-kicker">DETECTIVE&rsquo;S HANDBOOK</span>' +
            '<h2>&#127909; Training film on its way</h2><p>' + esc(v.fallback || 'The handbook film is being made. Your teacher’s demo covers everything it will show.') + '</p>' +
            backRow() + '</div>');
          host.appendChild(c0);
          wireBack(c0);
          cwStage('handbook', c0);
          return;
        }
        var chapters = (v.chapters || []).map(function (ch) {
          return '<button class="vid-chapter" data-t="' + Number(ch.t) + '" type="button">' + esc(ch.label) + '</button>';
        }).join('');
        var c = el('<div class="card video-card case-filecard"><span class="intro-kicker">DETECTIVE&rsquo;S HANDBOOK</span>' +
          '<h2>' + esc(v.title || 'How to read someone else’s code') + '</h2>' +
          '<video controls preload="metadata" playsinline ' + (v.poster ? 'poster="' + esc(asset(v.poster)) + '"' : '') + ' src="' + esc(asset(v.src)) + '"></video>' +
          (chapters ? '<div class="vid-chapters">' + chapters + '</div>' : '') +
          '<p class="case-handbook-note">' + fmtBold(cfg.handbookNote || 'Come back to this film any time. Chapter 3 helps most while you are working on a case.') + '</p>' +
          backRow() + '</div>');
        host.appendChild(c);
        var vid = c.querySelector('video');
        c.querySelectorAll('.vid-chapter').forEach(function (bch) {
          bch.onclick = function () { vid.currentTime = Number(bch.getAttribute('data-t')); vid.play(); };
        });
        wireBack(c);
        cwStage('handbook', c);
      }

      /* ---------- a case file ---------- */
      function caseView(cs) {
        host.innerHTML = '';
        var done = isClosed(cs.id);
        var wasSilver = isSilver(cs.id);
        var clue = cs.clue || {};

        if (done) {
          /* DFM 201e: "as I was finishing writing the log and clicking the button
             for case 02, it said something about three catches, but I couldn't go
             back and check what that meant." He was right that he could not: a
             closed case collapsed to ticket + stamp + log, so every instruction
             she had just followed vanished the moment she succeeded. A finished
             case now keeps its file readable — read-only, no inputs, no clue
             ladder (the ladder's price only makes sense on an OPEN case). */
          var recordBits =
            '<div class="case-record"><span class="case-step-tag">THE CASE FILE, FOR THE RECORD</span>' +
            '<p><b>What the player saw:</b> ' + esc(cs.symptom) + '</p>' +
            '<p><b>Where you looked:</b> ' + esc(cs.look) + '</p>' +
            (cs.mechanicSteps && cs.mechanicSteps.length
              ? '<p class="case-mechanic">&#128295; <b>Doing that in Scratch:</b></p><ol class="case-mech-steps">' +
                cs.mechanicSteps.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ol>'
              : (cs.mechanic ? '<p class="case-mechanic">&#128295; <b>Doing that in Scratch:</b> ' + esc(cs.mechanic) + '</p>' : '')) +
            '<p><b>How you proved it:</b> ' + esc(cs.replay) + '</p>' +
            '<p class="case-record-tick">&#10003; ' + esc(cs.replayConfirm) + '</p></div>';
          var cDone = el('<div class="card case-filecard closed-file"><span class="intro-kicker">' + esc(cs.num) + '</span>' +
            '<h2>' + esc(cs.name) + '</h2>' +
            stampHtml(cs.id) +
            '<div class="case-ticket"><span class="case-stars">' + starsHtml(cs.stars) + '</span>' +
            '<p>&ldquo;' + esc(cs.ticket) + '&rdquo;</p><span class="case-player">&mdash; ' + esc(cs.player) + '</span></div>' +
            (logs[cs.id] ? '<div class="case-log-final"><b>Your case log:</b><p>&ldquo;' + esc(logs[cs.id]) + '&rdquo;</p></div>' : '') +
            recordBits +
            backRow() + '</div>');
          host.appendChild(cDone);
          wireBack(cDone);
          cwStage('caseClosed', cDone);
          return;
        }

        var logText = logs[cs.id] || '';
        var c = el('<div class="card case-filecard"><span class="intro-kicker">' + esc(cs.num) + (cs.training ? ' &middot; TRAINING CASE' : '') + '</span>' +
          '<h2>' + esc(cs.name) + '</h2>' +
          '<div class="case-ticket"><span class="case-stars">' + starsHtml(cs.stars) + '</span>' +
          '<p>&ldquo;' + esc(cs.ticket) + '&rdquo;</p><span class="case-player">&mdash; ' + esc(cs.player) + '</span></div>' +
          (cs.img ? '<figure class="case-evidence"><img src="' + esc(asset(cs.img.src)) + '" alt="' + esc(cs.img.alt || '') + '" loading="lazy">' +
            (cs.img.caption ? '<figcaption>' + esc(cs.img.caption) + '</figcaption>' : '') + '</figure>' : '') +
          '<div class="case-step"><span class="case-step-tag">1 &middot; SEE IT HAPPEN</span><p>' + esc(cs.symptom) + '</p></div>' +
          '<div class="case-step"><span class="case-step-tag">2 &middot; READ THE CODE</span><p>' + esc(cs.look) + '</p>' +
          '<p class="case-one-thing">&#128269; Find the one wrong thing. Do not rebuild the whole script.</p>' +
          '<div class="case-clue"></div></div>' +
          '<div class="case-step"><span class="case-step-tag">3 &middot; FIX IT &amp; FILE THE LOG</span>' +
          '<p>' + fmtBold(cfg.logLead || 'Make your fix in Scratch. Then write your case log in the box just below — one sentence with two halves: **what was wrong**, and **what you changed**.') + '</p>' +
          (cs.mechanicSteps && cs.mechanicSteps.length
            ? '<p class="case-mechanic">&#128295; <b>Doing that in Scratch:</b></p><ol class="case-mech-steps">' +
              cs.mechanicSteps.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ol>'
            : (cs.mechanic ? '<p class="case-mechanic">&#128295; <b>Doing that in Scratch:</b> ' + esc(cs.mechanic) + '</p>' : '')) +
          '<textarea class="case-log-input" maxlength="200" placeholder="' + esc(cs.logHint || 'The bug was... so I...') + '">' + esc(logText) + '</textarea>' +
          '</div>' +
          '<div class="case-step"><span class="case-step-tag">4 &middot; RE-PLAY TO PROVE IT</span>' +
          '<p>' + esc(cs.replay) + '</p>' +
          '<p class="case-honesty">' + fmtBold(cfg.proofNote || 'This tick is a promise. It says: I played the game again, and I watched the bug NOT happen.') + '</p>' +
          /* DFM 192f/193a: the reason a control is locked lives AT the control.
             This note is rendered from the start and only removed when the tick
             genuinely unlocks — the shipped bug was that the explanation lived
             two steps away AND stayed blank while the log box was empty, which
             is the exact state Damien sat in. */
          '<p class="case-locked-note"></p>' +
          '<button class="confirm-step case-close-btn locked" type="button" aria-disabled="true"><span class="confirm-box"></span><span>' + esc(cs.replayConfirm) + '</span></button></div>' +
          '<div class="case-stampzone"></div>' +
          backRow() + '</div>');
        host.appendChild(c);
        wireBack(c);
        cwStage('case', c);

        /* clue routine: free re-read -> peer consult -> HQ clue (stamp goes silver) */
        var clueBox = c.querySelector('.case-clue');
        var soloClue = solo && cfg.clueHqButtonSolo;
        function paintClue() {
          if (wasSilver || isSilver(cs.id)) {
            clueBox.innerHTML = '<div class="case-clue-open"><p><b>HQ&rsquo;s clue:</b> ' + esc(clue.hq || '') + '</p>' +
              '<p class="case-clue-cost">' + fmtBold(cfg.clueSilverNote || 'You took HQ’s clue, so this case stamps silver when it closes. Silver still counts. Solve the next one without the clue for gold.') + '</p></div>';
            return;
          }
          clueBox.innerHTML = '<button class="ghost-btn case-clue-btn" type="button">' + esc(cfg.clueButton || 'Stuck? Open the help steps') + '</button>';
          clueBox.querySelector('.case-clue-btn').onclick = function () {
            clueBox.innerHTML = '<div class="case-clue-open">' +
              /* DFM 201f: "help step one costs nothing, but a student doesn't know
                 what you mean by costs nothing. Do you mean it doesn't cost any
                 XP?" The ladder's only price anywhere is the GOLD stamp, and no
                 surface said so where she reads it. It does now, first line. */
              /* V103 (29 Nov live walk): on a catch-up "ask another pair" was a dead step. When content
                 gives the solo words, a pupil alone sees two clues: the free one, then HQ's. */
              (((soloClue && cfg.clueLadderCostSolo) || cfg.clueLadderCost) ? '<p class="case-clue-price">' + fmtBold((soloClue && cfg.clueLadderCostSolo) || cfg.clueLadderCost) + '</p>' : '') +
              '<p><b>' + esc(cfg.clueStep1Head || 'Help step 1 — re-read the ticket') + ':</b> ' + esc(clue.free || 'Read the ticket again. What exactly does the player say happens?') + '</p>' +
              (soloClue ? '' : '<p><b>' + esc(cfg.clueStep2Head || 'Help step 2 — ask another agency (another detective pair)') + ':</b> ' + esc(solo ? (clue.consultSolo || 'No other detective pairs are working today. You are the whole bug-finding team. Stuck after re-reading the ticket? Click the button for HQ’s clue below.') : (clue.consult || 'Ask another agency. That means another detective pair who have closed this case. Ask them one question.')) + '</p>') +
              '<button class="ghost-btn case-hq-btn" type="button">' + esc(soloClue || cfg.clueHqButton || 'Help step 3 — show HQ’s clue (this case will then stamp SILVER instead of GOLD)') + '</button></div>';
            clueBox.querySelector('.case-hq-btn').onclick = function () {
              if (!isSilver(cs.id)) { silver.push(String(cs.id)); saveBoard(); }
              paintClue();
            };
          };
        }
        paintClue();

        /* The log gates the close button - a case without a log isn't casework.
           WHAT THIS GATE MAY NOT DO (DFM 193a, written from Damien's own sit):
           it used to demand one of eight listed words (hat/trigger/event/when/
           key/top/arrow/start). That is a hidden vocabulary test on a child's
           own sentence, and it marked honest answers WRONG - "it was missing
           the block that makes it move, so I added one" failed it. The machine
           never vets a pupil's words. Only two honesty floors remain: enough of
           a sentence to be a log at all (>=6 words), and enough of it her own
           that the hint stem alone cannot clear it (>=3 words). Judging the
           log's QUALITY is the teacher's job at the desk, exactly as the brief
           says - and the real proof is still the re-play, not the text. */
        var ta = c.querySelector('.case-log-input');
        var closeBtn = c.querySelector('.case-close-btn');
        var lockedNote = c.querySelector('.case-locked-note');
        var stemWords = String(cs.logHint || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean);
        function logProblem() {
          var raw = ta.value.trim();
          var low = raw.toLowerCase();
          var words = low.replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
          if (words.length < 6) return fmtBold(cfg.nudgeShort || 'Write one sentence with both halves: what was wrong and what you changed.');
          var own = words.filter(function (w) { return stemWords.indexOf(w) === -1; });
          if (own.length < 3) return fmtBold(cfg.nudgeOwnWords || 'Say it in your own words. The grey line in the box is only a starter.');
          return '';
        }
        function gateClose() {
          var p = ta.value.trim()
            ? logProblem()
            : fmtBold(cfg.lockedNote || 'This stamp is locked until your case log in step 3 is written — both halves.');
          if (p) {
            closeBtn.classList.add('locked');
            closeBtn.setAttribute('aria-disabled', 'true');
            lockedNote.innerHTML = p;
            lockedNote.hidden = false;
          } else {
            closeBtn.classList.remove('locked');
            closeBtn.removeAttribute('aria-disabled');
            lockedNote.innerHTML = '';
            lockedNote.hidden = true;
          }
        }
        ta.oninput = function () {
          logs[cs.id] = ta.value.trim();
          gateClose();
        };
        ta.onblur = function () { saveBoard(); };
        gateClose();

        closeBtn.onclick = function () {
          /* Locked is not mute and not dead: the click gets an answer, and the
             answer points at the box that unlocks it. DFM 42/85/161. */
          if (closeBtn.classList.contains('locked')) {
            lockedNote.classList.remove('pulse');
            void lockedNote.offsetWidth;            // restart the animation
            lockedNote.classList.add('pulse');
            ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
            ta.classList.add('flash');
            setTimeout(function () { ta.classList.remove('flash'); }, 1000);
            ta.focus();
            return;
          }
          if (isClosed(cs.id)) return;          // double-tap / stale view guard
          /* Disabled AFTER a successful close is a finished control, not a mute
             lock: it ticks, the CASE CLOSED stamp lands beside it, and the board
             returns in 1.5s. qa-no-mute-locks exempts .ticked for that reason. */
          closeBtn.disabled = true;
          lockedNote.hidden = true;
          logs[cs.id] = ta.value.trim();
          closed.push(String(cs.id));
          saveBoard();
          closeBtn.classList.add('ticked');
          var zone = c.querySelector('.case-stampzone');
          zone.innerHTML = '<span class="case-stamp big ' + (isSilver(cs.id) ? 'silver' : 'gold') + '">CASE CLOSED</span>';
          var stamp = zone.firstChild;
          requestAnimationFrame(function () { stamp.classList.add('land'); });
          setTimeout(function () { stamp.classList.add('land'); }, 150); // hidden-tab rAF fallback
          var left = cases.filter(function (x) { return !isClosed(x.id); }).length;
          setTimeout(function () {
            App.toast(left ? (cs.training ? 'Training case closed. Cases 02 to 04 are now open. Take them in any order.' : left + ' case' + (left > 1 ? 's' : '') + ' still open.') : 'All four cases closed. Click the RELEASE DESK tab to send your fixed game to your Drive.');
            host.innerHTML = '';
            boardView();
          }, 1500);
        };
      }

      /* ---------- stretch: the feature-request job ---------- */
      function stretchView() {
        host.innerHTML = '';
        var s = cfg.stretchCase;
        var c = el('<div class="card case-filecard"><span class="intro-kicker">' + esc(s.num) + ' &middot; STRETCH &middot; FEATURE REQUEST</span>' +
          '<h2>' + esc(s.name) + '</h2>' +
          '<div class="case-ticket feature"><span class="case-stars">' + starsHtml(s.stars) + '</span>' +
          '<p>&ldquo;' + esc(s.ticket) + '&rdquo;</p><span class="case-player">&mdash; ' + esc(s.player) + '</span></div>' +
          '<div class="case-step"><span class="case-step-tag">THE JOB</span><p>' + esc(s.job) + '</p>' +
          (s.img ? '<img class="rung-img" src="' + esc(asset(s.img)) + '" alt="Starter blocks for the jellyfish">' : '') + '</div>' +
          '<div class="case-step"><span class="case-step-tag">PROVE IT</span><p>' + esc(s.test) + '</p>' +
          '<p class="case-rc-ask">' + esc(s.ask || 'One line for the release notes: what did you add, and what does it do to the player?') + '</p>' +
          '<textarea class="case-log-input case-stretch-note" maxlength="200" placeholder="' + esc(s.notePlaceholder || 'I added... and now...') + '"' + (stretchDone ? ' disabled' : '') + '>' + esc(stretchNote) + '</textarea>' +
          '<p class="case-locked-note"></p>' +
          '<button class="confirm-step' + (stretchDone ? '' : ' locked') + '" type="button"' + (stretchDone ? '' : ' aria-disabled="true"') + '><span class="confirm-box' + (stretchDone ? ' done' : '') + '"></span><span>' + esc(s.confirm) + '</span></button></div>' +
          backRow() + '</div>');
        host.appendChild(c);
        wireBack(c);
        cwStage(stretchDone ? 'caseClosed' : 'stretch', c);
        var snBox = c.querySelector('.case-stretch-note');
        var snBtn = c.querySelector('.confirm-step');
        var snNote = c.querySelector('.case-locked-note');
        if (!stretchDone) {
          /* DFM 192f: same mute-lock family as the case tick — it now says what
             unlocks it, from the first render, with the box still empty. */
          snBox.oninput = function () {
            stretchNote = snBox.value.trim();
            var short = stretchNote.replace(/[^a-z0-9 ]/gi, ' ').split(/\s+/).filter(Boolean).length < 6;
            snBtn.classList.toggle('locked', short);
            if (short) snBtn.setAttribute('aria-disabled', 'true'); else snBtn.removeAttribute('aria-disabled');
            snNote.innerHTML = short ? fmtBold(s.lockedNote || 'This tick unlocks when your release note above is written — a full sentence.') : '';
            snNote.hidden = !short;
          };
          snBox.oninput();
        } else { snNote.hidden = true; }
        if (!stretchDone) c.querySelector('.confirm-step').onclick = function () {
          if (this.classList.contains('locked')) {
            snNote.classList.remove('pulse');
            void snNote.offsetWidth;
            snNote.classList.add('pulse');
            snBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
            snBox.classList.add('flash');
            setTimeout(function () { snBox.classList.remove('flash'); }, 1000);
            snBox.focus();
            return;
          }
          this.classList.add('ticked');
          stretchDone = true;
          saveBoard();
          App.toast('Your new feature is in the game. The players are thrilled.');
          // if the build already shipped, the job was the last open file - clock off
          setTimeout(function () {
            host.innerHTML = '';
            if (shipped || shipSkipped) finishBoard(); else boardView();
          }, 700);
        };
      }

      /* ---------- release desk: RC check then ship-to-Drive ---------- */
      function releaseView() {
        host.innerHTML = '';
        var r = cfg.rc || {};
        var sh = cfg.ship || {};
        var c = el('<div class="card case-filecard"><span class="intro-kicker">RELEASE DESK</span>' +
          '<h2>' + esc(r.title || 'Release Candidate check') + '</h2>' +
          '<div class="case-step"><span class="case-step-tag">THE FULL RUN</span>' +
          '<p>' + esc(r.text || '') + '</p>' +
          '<ul class="case-rc-list">' + (r.watch || []).map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' +
          /* the backstop must not be the easiest tap on the board (gate run):
             the score you finished on can only be known by actually running it */
          '<p class="case-rc-ask">' + esc(r.ask || 'What score did you finish the full run on?') + '</p>' +
          '<input class="case-rc-score" type="number" min="1" max="999" inputmode="numeric" placeholder="fish caught"' + (rcDone ? ' disabled value="' + Number(draft.rcs || 0) + '"' : '') + '>' +
          '<p class="case-locked-note"></p>' +
          '<button class="confirm-step case-rc-btn' + (rcDone ? '' : ' locked') + '" type="button"' + (rcDone ? '' : ' aria-disabled="true"') + '><span class="confirm-box' + (rcDone ? ' done' : '') + '"></span><span>' + esc(r.confirm || 'Full run clean — every fix held') + '</span></button></div>' +
          '<div class="case-ship" ' + (rcDone ? '' : 'hidden') + '></div>' +
          backRow() + '</div>');
        host.appendChild(c);
        wireBack(c);
        var shipBox = c.querySelector('.case-ship');
        cwStage(rcDone ? null : 'release', c);

        function paintShip() {
          if (shipped || shipSkipped) {
            shipBox.innerHTML = '<div class="dc-row ok"><span class="dc-mark">&#10003;</span><span>' +
              (shipped ? 'Finished. The fixed game is in your Drive.' : 'Signed off without the Drive copy.') + '</span></div>' +
              '<button class="primary-btn case-finish-btn" type="button">Wrap up the board</button>';
            var fb = shipBox.querySelector('.case-finish-btn');
            fb.onclick = function () { maybeFinish(); };
            cwStage('shipped');
            return;
          }
          cwStage('ship');
          var steps = (sh.steps || []).map(function (s) {
            return '<li><span class="af-icon">' + esc(s.icon || '') + '</span><div><b>' + esc(s.title) + '</b><p>' + esc(s.text) + '</p></div></li>';
          }).join('');
          shipBox.innerHTML = '<span class="case-step-tag">SHIP IT</span>' +
            '<p>' + esc(sh.intro || '') + '</p>' +
            '<ol class="af-steps">' + steps + '</ol>' +
            '<div class="rung-actions">' +
            '<button class="primary-btn case-ship-btn" type="button">' + esc((cfg.ship && cfg.ship.checkLabel) || 'Run the HQ Inspection') + '</button>' +
            '<button class="ghost-btn case-ship-skip" type="button" hidden>' + esc((cfg.ship && cfg.ship.skipLabel) || 'Sign off without the Drive copy') + '</button>' +
            '</div><div class="af-result"></div>';
          var runBtn = shipBox.querySelector('.case-ship-btn');
          var skipBtn = shipBox.querySelector('.case-ship-skip');
          var box = shipBox.querySelector('.af-result');
          var tries = 0;
          /* DFM 290: the same way out as the artifact engine, from the SECOND
             failure of any kind. The skip keeps its existing path (`sk` in the
             draft, ship=0 in the badge) — the draft's key set is not extended. */
          function shipWayOut() {
            if (tries < 2) return;
            box.insertAdjacentHTML('beforeend', '<p class="dc-skip-note af-skip-note">' +
              esc((cfg.ship && cfg.ship.skipText) || 'HQ still cannot see your Drive? Click Sign off without the Drive copy. Tell your teacher in class. Your teacher can check your Drive with you.') + '</p>');
            skipBtn.hidden = false;
            cwStage('shipFail');
          }
          skipBtn.onclick = function () { shipSkipped = true; saveBoard(); paintShip(); };
          runBtn.onclick = function () {
            runBtn.disabled = true;
            skipBtn.disabled = true;
            box.innerHTML = '<div class="panel-loading"><span class="panel-spinner"></span><span>HQ is looking inside your Drive&hellip;</span></div>';
            callWithin(ctx, 'artifactCheck', { lessonNum: String(ctx.lessonEntry.num), kinds: sh.kinds || ['sb3'], hours: sh.hours || 3 }).then(function (res) {
              runBtn.disabled = false;
              skipBtn.disabled = false;
              tries++;
              if (!res || !res.ok) {
                box.innerHTML = '<div class="dc-row miss"><span class="dc-mark">&#10007;</span><span>' +
                  (res && res.error === 'locked'
                    ? esc((cfg.ship && cfg.ship.lockedText) || 'Your teacher has not opened this lesson yet \u2014 ask them.')
                    : esc((cfg.ship && cfg.ship.errorText) || 'The line to HQ dropped \u2014 try again in a moment.')) + '</span></div>';
                shipWayOut();
                return;
              }
              if (res.found) {
                shipped = true;
                saveBoard();
                box.innerHTML = '<div class="dc-row ok"><span class="dc-mark">&#10003;</span><span>HQ found <b>' + esc(res.name) + '</b> in your School &rarr; DT Work folder.</span></div>' +
                  (res.simulated ? '<p class="dc-sim">(Preview mode: this inspection is simulated &mdash; the live platform checks your real Drive.)</p>' : '');
                setTimeout(paintShip, 900);
              } else {
                box.innerHTML = '<div class="dc-row miss"><span class="dc-mark">&#10007;</span><span>' +
                  /* V103: the words are content's when it has them (live: "inspect again" beside a Check my Drive button) */
                  (res.noFolder ? (sh.noFolderText ? esc(sh.noFolderText) : 'We could not find a DT Work folder inside School in your Drive. Make it with + New, then Folder. Then check again.')
                    : (sh.missText ? esc(sh.missText) : 'Your game is not in the DT Work folder yet. Save it from Scratch, drag the file into DT Work, then check again.')) + '</span></div>';
                shipWayOut();
              }
            });
          };
        }

        var rcBtn = c.querySelector('.case-rc-btn');
        var rcScore = c.querySelector('.case-rc-score');
        var rcNote = c.querySelector('.case-locked-note');
        if (rcDone) { rcBtn.disabled = true; rcNote.hidden = true; paintShip(); }
        else {
          /* DFM 192f: third member of the mute-lock family — it announces its
             own unlock instead of sitting dead beside an empty number box. */
          rcScore.oninput = function () {
            var v = Number(rcScore.value);
            var bad = !(v >= 1 && v <= 999);
            rcBtn.classList.toggle('locked', bad);
            if (bad) rcBtn.setAttribute('aria-disabled', 'true'); else rcBtn.removeAttribute('aria-disabled');
            rcNote.innerHTML = bad ? fmtBold(r.lockedNote || 'This button unlocks when you type the number of fish you caught into the box above.') : '';
            rcNote.hidden = !bad;
          };
          rcScore.oninput();
          rcBtn.onclick = function () {
            if (rcBtn.classList.contains('locked')) {
              rcNote.classList.remove('pulse');
              void rcNote.offsetWidth;
              rcNote.classList.add('pulse');
              rcScore.scrollIntoView({ behavior: 'smooth', block: 'center' });
              rcScore.classList.add('flash');
              setTimeout(function () { rcScore.classList.remove('flash'); }, 1000);
              rcScore.focus();
              return;
            }
            rcBtn.classList.add('ticked');
            rcBtn.disabled = true;
            rcNote.hidden = true;
            rcScore.disabled = true;
            rcDone = true;
            rcScoreVal = Number(rcScore.value) || 0;
            saveBoard();
            shipBox.hidden = false;
            paintShip();
          };
        }
      }

      /* stretch nudge on the way out, then the badge */
      function maybeFinish() {
        if (cfg.stretchCase && !stretchDone) {
          host.innerHTML = '';
          var c = el('<div class="card case-filecard"><span class="intro-kicker">ONE FILE LEFT</span>' +
            '<h2>The Jellyfish Job is still pinned open</h2>' +
            '<p class="intro-lead">' + esc(cfg.stretchNudge || 'The build has shipped — but a five-star feature request is still on the board. Take the job, or clock off?') + '</p>' +
            '<div class="rung-actions">' +
            '<button class="primary-btn" type="button">Take the job &#11088;</button>' +
            '<button class="ghost-btn" type="button">Clock off</button></div></div>');
          host.appendChild(c);
          var btns = c.querySelectorAll('button');
          btns[0].onclick = function () { host.innerHTML = ''; stretchView(); };
          btns[1].onclick = function () { finishBoard(); };
          cwStage('nudge', c);
          return;
        }
        finishBoard();
      }

      function finishBoard() {
        /* count from the CASE LIST, never from the closed array's length -
           a replayed/duplicated entry must never inflate the award */
        var gold = 0, closedCount = 0;
        cases.forEach(function (cs) {
          if (!isClosed(cs.id)) return;
          closedCount++;
          if (!isSilver(cs.id)) gold++;
        });
        var xp = 4 + closedCount * 4 + gold + (rcDone ? 2 : 0) + (shipped ? 3 : 0) + (stretchDone ? 3 : 0);
        var badge = Object.assign({}, ctx.chunk.badge, { xp: xp });
        var detail = 'cw=' + closedCount + '/' + cases.length +
          ';g=' + gold + ';rc=' + (rcDone ? 1 : 0) + ';ship=' + (shipped ? 1 : 0) + (stretchDone ? ';s=1' : '');
        ctx.awardBadge(badge, detail).then(function () { ctx.next(); });
      }
    }
  };

  /* ================= studio (L5 Game Studio: contracts + the QA Desk) =======
     Two chunks share this engine via config.phase.
     'sign'  - a genuine CHOICE with commitment: three contract cards, one
               studio founded and NAMED before any teaching lands (media-
               computation: "a programme about something you chose"). Re-sign
               is allowed only until QA work exists; the badge detail is
               phase-stable ('sign=1') so tearing up a contract can never
               re-award XP.
     'build' - the Studio Desk: get the kit, read the blueprint, build in
               Scratch, then THE QA DESK - the block's distinct verification
               UI (L4 gate binding): four brief criteria, each a concrete
               observable TEST + an observed-OUTCOME question whose
               distractors are the real failure states. A pass lights the
               tick; a fail sets the cross AND reveals that failure's fix
               card - crosses are the job ("FOUND BY QA"), not shame. The
               READY FOR GALLERY button physically lights on the 4th tick.
               Submission = publishing the marquee listing (galleryOpen) -
               deliberately NOT a Drive/artifactCheck step (L2/L3/L4 spent
               that interaction; gate binding).
     Honesty envelope (accepted, as L4): a pupil can lie-pick the pass
     outcome - mitigations are the QA-partner protocol (brief), teacher
     circulation, and Press Night itself: the class plays what you shipped. */
  /* A SERVED ORDER IN WHICH NOTHING SITS WHERE IT WAS AUTHORED (DFM 258).
     Used by the pyrun tray. Re-draws until the permutation is a derangement,
     which a Fisher-Yates shuffle reaches about 37% of the time, so a handful of
     draws is plenty; the fallback is a rotation, which is a derangement by
     construction and can never loop. One or zero lines cannot be deranged and
     are returned as they are — there is nothing to hide in a tray of one. */
  function derangedOrder(n) {
    var idx = [], i;
    for (i = 0; i < n; i++) idx.push(i);
    if (n < 2) return idx;
    for (var tries = 0; tries < 32; tries++) {
      var o = stdShuffle(idx);
      var ok = true;
      for (i = 0; i < n; i++) { if (o[i] === i) { ok = false; break; } }
      if (ok) return o;
    }
    return idx.slice(1).concat(idx.slice(0, 1));
  }
  function stdShuffle(a) {
    var out = a.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }
  Engines.studio = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {};
      if (cfg.phase === 'build') return Engines.studio._build(host, chunk, ctx);
      return Engines.studio._sign(host, chunk, ctx);
    },

    /* ---------- phase 1: the contracts ---------- */
    _sign: function (host, chunk, ctx) {
      var cfg = chunk.config || {};
      /* ---- PUPIL SENTENCES LIVE IN CONTENT (rule 172; L5 spec Part D2) ----
         Damien met four engine literals on one Lesson 4 card that no gate could
         see, because the language harness reads CONTENT and these were code
         (DFM 192g). Casework's moved in the last round; the studio and gallery
         move now. `S(key, fallback)` keeps the engine's own words as the
         fallback, so nothing shifts on screen until content says otherwise, and
         the ledger and the banned-word sweep own every one of them the moment
         it does. */
      var S = function (k, d) { var t = (cfg.strings || {})[k]; return (typeof t === 'string' && t) ? t : d; };
      var solo = !!ctx.catchup;
      var draft = (ctx.draft && ctx.draft.studio) || {};
      /* V103 (29 Nov live walk, J1 L5): each studio screen names its own job and Show me ring (content stageJobs) */
      var stStage = function (k, card) { sayStage((cfg.stageJobs || {})[k], solo); if (card) clearTop(card); };
      var tpl = String(draft.tpl || '');
      var sn = String(draft.sn || '');
      var qaStarted = draft.qa && Object.keys(draft.qa).length;

      function saveStudio() {
        if (ctx.review) return;
        App.state.draft = App.state.draft || {};
        var d = App.state.draft.studio = App.state.draft.studio || {};
        d.tpl = tpl; d.sn = sn;
        ctx.saveEvent({ draft: App.state.draft });
      }
      function contractOf(id) {
        return (cfg.contracts || []).filter(function (c) { return String(c.id) === String(id); })[0] || null;
      }

      /* review reopen: the signed contract on record, zero writes */
      if (ctx.review) {
        var rc = contractOf(tpl);
        host.appendChild(el('<div class="card std-review"><span class="intro-kicker">' + esc(chunk.title) + '</span>' +
          '<h2>Contract on record</h2>' +
          (rc ? '<p class="intro-lead"><b>' + esc(sn || 'Your studio') + '</b> signed the <b>' + esc(rc.name) + '</b> contract.</p>'
              : '<p class="intro-lead">No contract was signed.</p>') +
          '<button class="primary-btn" type="button">Continue</button></div>'));
        host.querySelector('button').onclick = function () { ctx.next(); };
        return;
      }

      introCard(host, {
        kicker: chunk.title,
        title: cfg.title || 'Three contracts on the desk',
        text: (solo && cfg.introSolo) ? cfg.introSolo : (cfg.intro || '')
      }, tpl ? S('backToContracts', 'Back to the contracts') : S('seeContracts', 'See the contracts'), pickView);

      function pickView() {
        host.innerHTML = '';
        var cards = (cfg.contracts || []).map(function (c) {
          var signed = tpl === String(c.id);
          return '<button class="std-contract' + (signed ? ' signed' : '') + '" data-c="' + esc(c.id) + '" type="button">' +
            (c.img ? '<img class="std-contract-shot" src="' + esc(asset(c.img)) + '" alt="' + esc(c.imgAlt || c.name) + '" loading="lazy">' : '') +
            '<b class="std-contract-name">' + esc(c.name) + '</b>' +
            /* V108 (1 Dec live walk, L5-W1): a tile may carry its own short line (content tile) */
            '<span class="std-contract-pitch">' + esc(c.tile || c.pitch || '') + '</span>' +
            (signed ? '<span class="std-signed-chip">SIGNED' + (sn ? ' &middot; ' + esc(sn) : '') + '</span>' : '<span class="std-open-chip">OPEN</span>') +
            '</button>';
        }).join('');
        var briefItems = ((cfg.brief && cfg.brief.items) || []).map(function (it) {
          return '<li>' + esc(it) + '</li>';
        }).join('');
        var b = el('<div class="std-contracts">' +
          '<div class="std-head"><span class="std-brand">OLS GAMES &middot; COMMISSIONS</span>' +
          '<h2>' + esc((cfg.brief && cfg.brief.title) || 'Every contract carries the same brief') + '</h2>' +
          '<ul class="std-brief">' + briefItems + '</ul></div>' +
          '<div class="std-contract-row">' + cards + '</div>' +
          (cfg.signNote ? '<p class="std-note">' + esc(cfg.signNote) + '</p>' : '') +
          '</div>');
        host.appendChild(b);
        stStage('contracts', b);
        b.querySelectorAll('.std-contract').forEach(function (btn) {
          btn.onclick = function () { contractView(contractOf(btn.getAttribute('data-c'))); };
        });
      }

      function contractView(c, keep) {
        if (!c) return;
        host.innerHTML = '';
        var mine = tpl === String(c.id);
        var ships = (c.ships || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
        var adds = (c.adds || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
        var signBlock;
        if (mine) {
          signBlock = '<div class="std-signature done"><span class="std-sig-name">' + esc(sn) + '</span><span class="std-sig-line"></span>' +
            '<p class="std-sig-note">Contract signed.</p>' +
            (qaStarted ? '' : '<button class="ghost-btn std-tearup" type="button">Tear it up &amp; choose again</button>') +
            /* HIS FINDING (DFM 207b): "I'm not sure what it means by found the
               studio. What does that mean? do you mean that the studio has been
               created?" It meant FOUNDED — and to an 11-year-old "found" is the
               past tense of find. It was also a raw engine literal at three
               words, under the debt inventory's four-word floor, so no language
               gate ever read it. Content owns it now, and it says what the
               button does: pressing it opens the studio desk. */
            '<button class="primary-btn std-enter" type="button">' + (chunk.badge ? S('enterLabel', 'Open my studio') : S('enterContinue', 'Continue')) + '</button></div>';
        } else if (tpl && qaStarted) {
          signBlock = '<p class="std-note">Your studio already has QA work on the ' + esc((contractOf(tpl) || {}).name || 'other') + ' contract &mdash; finish that one.</p>';
        } else {
          signBlock = '<div class="std-signature">' +
            '<label class="std-sig-label" for="std-name">Sign with your studio name</label>' +
            '<input id="std-name" class="std-sig-input" maxlength="24" autocomplete="off" placeholder="' + esc(cfg.namePlaceholder || 'e.g. Golden Otter Games') + '" value="' + esc(sn) + '">' +
            '<p class="case-locked-note"></p>' +
            '<button class="primary-btn std-sign locked" type="button" aria-disabled="true">Sign the contract</button>' +
            (tpl ? '<p class="std-sig-note">Signing this tears up your ' + esc((contractOf(tpl) || {}).name || 'other') + ' contract.</p>' : '') +
            '</div>';
        }
        var card = el('<div class="card std-contract-full"><span class="intro-kicker">CONTRACT &middot; ' + esc(c.name) + '</span>' +
          '<h2>' + esc(c.headline || c.name) + '</h2>' +
          (c.img ? '<img class="std-contract-hero" src="' + esc(asset(c.img)) + '" alt="' + esc(c.imgAlt || c.name) + '" loading="lazy">' : '') +
          '<p class="intro-lead">' + esc(c.pitch || '') + '</p>' +
          '<div class="std-contract-cols"><div><b>The kit already does</b><ul>' + ships + '</ul></div>' +
          '<div><b>Your studio adds</b><ul>' + adds + '</ul></div></div>' +
          (c.theme ? '<p class="std-theme">&#127912; ' + esc(c.theme) + '</p>' : '') +
          signBlock +
          '<button class="ghost-btn std-back" type="button">&larr; ' + esc(S('backToContracts', 'Back to the contracts')) + '</button></div>');
        host.appendChild(card);
        /* V108 (1 Dec live walk, L5-W1): a contract with no kit lists drops the two empty columns,
           and the signing label may come from content (signLabel) */
        var kitCols = card.querySelector('.std-contract-cols');
        if (kitCols && !ships && !adds) kitCols.remove();
        var sigLabel = card.querySelector('.std-sig-label');
        if (sigLabel && S('signLabel', '')) sigLabel.textContent = S('signLabel', '');
        /* V108 (L5-S1/B1): the hero picture is drawn at a fixed size and at once, so the page never
           grows under her pointer when it arrives; that shift moved Open my studio as she clicked */
        var hero = card.querySelector('.std-contract-hero');
        if (hero) {
          hero.loading = 'eager';
          hero.style.width = 'auto';
          hero.style.maxWidth = '100%';
          hero.style.height = '30vh';
          hero.style.maxHeight = '240px';
          hero.style.objectFit = 'contain';
          hero.style.display = 'block';
          hero.style.marginLeft = 'auto';
          hero.style.marginRight = 'auto';
        }
        card.querySelector('.std-back').onclick = function () { host.innerHTML = ''; pickView(); };
        stStage(mine ? 'signed' : (tpl && qaStarted) ? 'locked' : 'contract', keep ? null : card);
        /* V108 (L5-S1): after signing, the page kept jumping to the top and Open my studio sat below
           the fold. Her place is kept, then the signature and its button are brought into view. */
        if (keep) {
          var place = function () {
            var sig = card.querySelector('.std-signature.done') || card.querySelector('.std-signature');
            if (!sig || !document.body.contains(sig)) return;
            var jw = document.getElementById('job-wrap');
            for (var k = 0; k < 4; k++) {
              var jr = (jw && !jw.hidden) ? jw.getBoundingClientRect() : null;
              var room = (jr && jr.top < global.innerHeight / 2) ? jr.bottom : 0;
              var r = sig.getBoundingClientRect();
              var d = 0;
              if (r.bottom > global.innerHeight - 12) d = r.bottom - global.innerHeight + 12;
              if (r.top + (d ? -d : 0) < room + 8) d = r.top - room - 8;
              if (Math.abs(d) < 2) return;
              try { global.scrollBy(0, Math.round(d)); } catch (e) { return; }
            }
          };
          try { global.scrollTo(0, keep.y || 0); } catch (e) {}
          place();
          if (hero && !hero.complete) hero.addEventListener('load', place);
          setTimeout(place, 150);
        }
        var input = card.querySelector('.std-sig-input');
        var signBtn = card.querySelector('.std-sign');
        var signNote = card.querySelector('.std-signature .case-locked-note');
        if (input && signBtn) {
          /* DFM 192f, the L4 pattern applied here: a control born disabled with
             no reason on screen is a dead end. It says what unlocks it. */
          input.oninput = function () {
            var short = input.value.trim().length < 3;
            signBtn.classList.toggle('locked', short);
            if (short) signBtn.setAttribute('aria-disabled', 'true'); else signBtn.removeAttribute('aria-disabled');
            if (signNote) {
              signNote.innerHTML = short ? fmtBold(cfg.signLockedNote || 'Type your studio name above — at least 3 letters — and the signing line unlocks.') : '';
              signNote.hidden = !short;
            }
          };
          input.oninput();
          signBtn.onclick = function () {
            if (signBtn.classList.contains('locked')) {
              if (signNote) { signNote.classList.remove('pulse'); void signNote.offsetWidth; signNote.classList.add('pulse'); }
              input.classList.add('flash');
              setTimeout(function () { input.classList.remove('flash'); }, 1000);
              input.focus();
              return;
            }
            tpl = String(c.id);
            sn = input.value.trim().slice(0, 24);
            saveStudio();
            var keepY = global.scrollY || global.pageYOffset || 0;
            host.innerHTML = '';
            contractView(c, { y: keepY });
          };
        }
        var tear = card.querySelector('.std-tearup');
        if (tear) tear.onclick = function () {
          if (!tear.classList.contains('arm')) {
            tear.classList.add('arm');
            tear.textContent = S('tearArm', 'Click again to shred this contract');
            setTimeout(function () { tear.classList.remove('arm'); tear.innerHTML = S('tearIdle', 'Tear it up &amp; choose again'); }, 4000);
            return;
          }
          tpl = ''; sn = '';
          saveStudio();
          host.innerHTML = '';
          pickView();
        };
        var enter = card.querySelector('.std-enter');
        if (enter) enter.onclick = function () {
          /* V108 (L5-B1): the first click is taken at once and shows it is working */
          if (enter.disabled) return;
          enter.disabled = true;
          enter.setAttribute('aria-busy', 'true');
          if (S('enterBusy', '')) enter.textContent = S('enterBusy', '');
          /* phase-stable detail: re-signing can never mint a second award */
          finishChunk(ctx, 'sign=1');
        };
      }
    },

    /* ---------- phase 2: the Studio Desk + QA Desk ---------- */
    _build: function (host, chunk, ctx) {
      var cfg = chunk.config || {};
      /* ---- PUPIL SENTENCES LIVE IN CONTENT (rule 172; L5 spec Part D2) ----
         Damien met four engine literals on one Lesson 4 card that no gate could
         see, because the language harness reads CONTENT and these were code
         (DFM 192g). Casework's moved in the last round; the studio and gallery
         move now. `S(key, fallback)` keeps the engine's own words as the
         fallback, so nothing shifts on screen until content says otherwise, and
         the ledger and the banned-word sweep own every one of them the moment
         it does. */
      var S = function (k, d) { var t = (cfg.strings || {})[k]; return (typeof t === 'string' && t) ? t : d; };
      var solo = !!ctx.catchup;
      var draft = (ctx.draft && ctx.draft.studio) || {};
      /* V103 (29 Nov live walk, J1 L5): the desk, blueprint, film and doors each name their own job (content stageJobs).
         kitGot: the kit link stays crossed off once clicked, so Show me moves on to the tick box */
      var stStage = function (k, card) { sayStage((cfg.stageJobs || {})[k], solo); if (card) clearTop(card); };
      var kitGot = false;
      var tpl = String(draft.tpl || '');
      var sn = String(draft.sn || '');
      var t = (cfg.templates || {})[tpl] || null;
      var kit = !!draft.kit;
      var qa = Object.assign({}, draft.qa || {});      // {cId: 'p'|'f'}
      var fq = Object.assign({}, draft.fq || {});      // found-by-QA tags
      var shipped = !!draft.ship;
      var beta = !!draft.beta;   // doors opened via the in-beta door (not all 4 ticks)
      var gt = String(draft.gt || '');
      var gh = String(draft.gh || '');
      var stretchDone = !!draft.stretch;
      var stretchNote = String(draft.stn || '');
      var crits = (t && t.criteria) || [];

      function saveDesk() {
        if (ctx.review) return;
        App.state.draft = App.state.draft || {};
        var d = App.state.draft.studio = App.state.draft.studio || {};
        d.tpl = tpl; d.sn = sn; d.kit = kit ? 1 : 0; d.qa = qa; d.fq = fq;
        d.ship = shipped ? 1 : 0; d.beta = beta ? 1 : 0; d.gt = gt; d.gh = gh;
        d.stretch = stretchDone ? 1 : 0; d.stn = stretchNote;
        ctx.saveEvent({ draft: App.state.draft });
      }
      var passCount = function () {
        return crits.filter(function (c) { return qa[c.id] === 'p'; }).length;
      };
      var fqCount = function () {
        return crits.filter(function (c) { return fq[c.id]; }).length;
      };
      var allPass = function () { return crits.length && passCount() === crits.length; };
      function buildXp() {
        /* XP from the AUTHORED criteria list, never array lengths (L4 law) */
        return passCount() * 4 + (shipped ? 3 : 0) + (stretchDone ? 3 : 0);
      }

      /* ---------- review reopen: the desk on record, zero writes ---------- */
      if (ctx.review) {
        var rows = crits.map(function (c) {
          var st = qa[c.id];
          return '<div class="std-review-row">' +
            '<span class="std-qa-state ' + (st === 'p' ? 'pass' : (st === 'f' ? 'fail' : '')) + '">' + (st === 'p' ? '&#10003;' : (st === 'f' ? '&#10007;' : '&middot;')) + '</span>' +
            '<b>' + esc(c.name) + '</b>' + (fq[c.id] ? '<span class="std-fq-chip">FOUND BY QA</span>' : '') + '</div>';
        }).join('');
        host.appendChild(el('<div class="card std-review"><span class="intro-kicker">' + esc(chunk.title) + '</span>' +
          '<h2>' + esc(sn || 'Your studio') + ' &mdash; on record</h2>' + rows +
          (shipped ? '<div class="gal-marquee-card mini"><span class="gal-mq-studio">' + esc(sn) + '</span><b class="gal-mq-title">' + esc(gt) + '</b><p class="gal-mq-how">' + esc(gh) + '</p></div>' : '<p class="intro-lead">The doors never opened.</p>') +
          (stretchDone ? '<p class="std-note">&#11088; Studio Note taken: &ldquo;' + esc(stretchNote) + '&rdquo;</p>' : '') +
          '<button class="primary-btn" type="button">Continue</button></div>'));
        host.querySelector('button').onclick = function () { ctx.next(); };
        return;
      }

      /* no contract on file (shouldn't happen on the normal rail): fall back
         to a plain template pick so nobody is ever stuck */
      if (!t) {
        var fallback = Object.keys(cfg.templates || {});
        var picks = fallback.map(function (k) {
          return '<button class="primary-btn std-fallback-pick" data-t="' + esc(k) + '" type="button">' + esc(cfg.templates[k].name) + '</button>';
        }).join(' ');
        host.appendChild(el('<div class="card"><h2>Pick your kit</h2><p class="intro-lead">Your contract went missing &mdash; choose the template you are building.</p><p>' + picks + '</p></div>'));
        host.querySelectorAll('.std-fallback-pick').forEach(function (btn) {
          btn.onclick = function () {
            tpl = btn.getAttribute('data-t');
            t = cfg.templates[tpl];
            crits = t.criteria || [];
            saveDesk();
            host.innerHTML = '';
            deskView();
          };
        });
        return;
      }

      var began = kit || Object.keys(qa).length;
      introCard(host, {
        kicker: chunk.title,
        title: (cfg.introTitle || 'The Studio Sprint'),
        text: (solo && cfg.introSolo) ? cfg.introSolo : (cfg.intro || ''),
        /* DFM 217, his find: the three desk steps were written into the intro
           PARAGRAPH ("STEP 1, THE KIT: ... STEP 2, ..."), which renders as run-on
           prose — the exact fault rule 171 exists to stop. introCard has taken a
           `steps` array since round 6 and this engine simply never passed one. */
        steps: cfg.introSteps || null,
        after: (solo && cfg.introSoloAfter) ? cfg.introSoloAfter : (cfg.introAfter || ''),
        extra: (solo || !cfg.pairNote) ? '' : '<p class="case-pair-note">&#128101; ' + esc(cfg.pairNote) + '</p>'
      }, began ? S('backToDesk', 'Back to the desk') : S('openStudio', 'Open the studio'), deskView);

      /* one expanded QA row at a time; remembered across re-renders,
         never persisted (reload folds the desk tidy again) */
      var openCrit = null;
      var lastOutcome = {};

      function deskView() {
        host.innerHTML = '';
        var ticks = passCount();
        var qaRows = crits.map(function (c, i) {
          var st = qa[c.id] || '';
          var open = openCrit === c.id;
          var stateIcon = st === 'p' ? '&#10003;' : (st === 'f' ? '&#10007;' : String(i + 1));
          var row = '<div class="std-qa-row' + (open ? ' open' : '') + (st ? ' ' + (st === 'p' ? 'pass' : 'fail') : '') + (kit ? '' : ' locked') + '" data-crit="' + esc(c.id) + '">' +
            '<button class="std-qa-head" type="button"' + (kit ? '' : ' disabled') + '>' +
            '<span class="std-qa-state' + (st ? ' ' + (st === 'p' ? 'pass' : 'fail') : '') + '">' + stateIcon + '</span>' +
            '<b>' + esc(c.name) + '</b>' +
            (fq[c.id] && st === 'p' ? '<span class="std-fq-chip" title="a test failed, you fixed it, and it passed - that is QA working">FOUND BY QA</span>' : '') +
            '<span class="std-qa-arrow">' + (open ? '&#9650;' : '&#9660;') + '</span></button>';
          if (open) {
            row += '<div class="std-qa-body"><div class="std-qa-test"><span class="std-qa-tag">THE TEST</span><p>' + esc(c.test) + '</p></div>';
            if (st === 'f') {
              var lastIdx = lastOutcome[c.id];
              var oc = (typeof lastIdx === 'number') ? c.outcomes[lastIdx] : null;
              row += '<div class="std-fix-card"><span class="std-qa-tag fail">FOUND BY QA &mdash; THE FIX</span>' +
                '<p>' + esc(oc && oc.fix ? oc.fix : (c.retryFix || 'Make your fix in Scratch, then run the test again.')) + '</p>' +
                (oc && oc.mech ? '<p class="case-mechanic">&#128295; <b>Doing that in Scratch:</b> ' + esc(oc.mech) + '</p>' : '') +
                '</div>';
            }
            row += '<button class="primary-btn std-qa-run" type="button">' + (st === 'f' ? S('qaRunAgain', 'I made the fix &mdash; run the test again') : S('qaRunFirst', 'I ran the test &mdash; record what happened')) + '</button>' +
              '<div class="std-qa-outcomes" hidden></div></div>';
          }
          row += '</div>';
          return row;
        }).join('');

        var readyState = shipped ? 'shipped' : (allPass() ? 'lit' : 'dim');
        var d = el('<div class="std-desk">' +
          '<div class="std-head"><span class="std-brand">' + esc(sn || 'YOUR STUDIO') + ' &middot; ' + esc(t.name).toUpperCase() + ' CONTRACT</span>' +
          '<h2>The Studio Desk</h2>' +
          '<span class="std-count">' + ticks + ' of ' + crits.length + ' QA checks passed</span></div>' +

          /* HIS FIND (DFM 212): the zones are numbered 1-2-3, but only the QA
             desk is gated — the blueprint is live from the first render. The
             numbers promised a chain the screen does not follow. They now say
             WHEN each zone is used, which is the true relationship, rather than
             locking the plan away (a pupil must be able to read the plan). */
          '<div class="std-toolrow">' +
          '<div class="card std-tool' + (kit ? ' done' : '') + '"><span class="std-qa-tag">1 &middot; THE KIT</span>' +
          ((cfg.zoneWhen && cfg.zoneWhen.kit) ? '<p class="std-zone-when">' + esc(cfg.zoneWhen.kit) + '</p>' : '') +
          '<p>' + esc((cfg.kit && cfg.kit.intro) || 'Download your starter kit and load it at scratch.mit.edu.') + '</p>' +
          '<p class="case-getgame-btns"><a class="primary-btn" href="' + esc(asset(t.file)) + '" download>&#11015;&#65039; Download the ' + esc(t.name) + ' kit</a> ' +
          '<a class="ghost-btn" href="https://scratch.mit.edu/projects/editor/" target="_blank" rel="noopener">Open the Scratch editor &#8599;</a></p>' +
          /* HIS QUESTION (DFM 207f): "should we have a note to say that they have
             to click on the apple to see the studio code note? Or is that part of
             the task?" Ruled: it is NOT the task — the confirm is a setup step,
             and the card asked her to tick something it never told her how to do.
             The sprite is named per kit (Apple / Door / True Tile), and
             qa-kit-facts checks the named sprite really owns a comment in that
             .sb3, so this pointer can never drift from the file it describes. */
          (t.noteWhere ? '<p class="std-note-where">&#128205; ' + esc(t.noteWhere) + '</p>' : '') +
          '<button class="confirm-step std-kit-confirm" type="button"' + (kit ? ' disabled' : '') + '><span class="confirm-box' + (kit ? ' done' : '') + '"></span><span>' + esc((cfg.kit && cfg.kit.confirm) || 'The kit is open in Scratch and I can see its code') + '</span></button></div>' +

          '<div class="card std-tool"><span class="std-qa-tag">2 &middot; THE BLUEPRINT</span>' +
          ((cfg.zoneWhen && cfg.zoneWhen.blueprint) ? '<p class="std-zone-when">' + esc(cfg.zoneWhen.blueprint) + '</p>' : '') +
          '<p>' + esc((t.blueprint && t.blueprint.intro) || 'Exactly what your studio adds - in order.') + '</p>' +
          '<button class="ghost-btn std-blueprint-btn" type="button">&#128506;&#65039; Open the blueprint</button> ' +
          /* the label is content's, not the engine's (rule 172): after the DFM 168
             split this button no longer serves "the masterclass" — it serves the
             half of the film that belongs HERE, beside the blueprint it walks
             through. The old text stays as the fallback so nothing else moves. */
          (cfg.masterclass && cfg.masterclass.src ? '<button class="ghost-btn std-rewatch" type="button">&#127909; ' +
            esc((cfg.masterclass.button || 'Re-watch the masterclass')) + '</button>' : '') +
          /* AND THE WAY BACK TO THE OTHER HALF (DFM 143, and the L5 spec's own
             words: "BOTH are one click away from both places"). Splitting the
             film moved the concept chapters off this screen — so without this
             button, a pupil who pressed "Done watching" a second too early could
             never see them again. That is precisely the stranding rule 143
             exists to prevent, and qa-film-reachable now proves this route. */
          (cfg.masterclassAlt && cfg.masterclassAlt.src ? ' <button class="ghost-btn std-rewatch-alt" type="button">&#127909; ' +
            esc((cfg.masterclassAlt.button || 'Watch the first half again')) + '</button>' : '') +
          '</div></div>' +

          '<div class="std-qadesk' + (kit ? '' : ' locked') + '"><div class="std-qadesk-head"><span class="std-qa-tag">3 &middot; THE QA DESK</span>' +
          ((cfg.zoneWhen && cfg.zoneWhen.qa) ? '<p class="std-zone-when">' + esc(cfg.zoneWhen.qa) + '</p>' : '') +
          '<p>' + esc(cfg.qaIntro || 'Four checks stand between your build and the gallery. Run each test in Scratch, then record what actually happened - crosses are QA doing its job.') + '</p>' +
          /* DFM 204 — FOUND BY THE CONFUSED-PUPIL WALKER, BEFORE HE SAT LESSON 5.
             Every check row is rendered `disabled` until the kit is confirmed, and
             the only sign of it was 60% opacity: a pupil who clicked a check got
             nothing, and nothing on screen told her why. That is exactly the Case
             01 experience he complained about (DFM 192f). The note is content, not
             an engine literal, so the language gate can see it (rule 172). */
          (kit ? '' : '<p class="case-locked-note">' + fmtBold(cfg.qaLockedNote ||
            'These four checks wake up the moment you tick step 1 above — the kit open in Scratch, with its STUDIO NOTE found. Until then there is nothing to test.') + '</p>') +
          (kit ? '' : '<span class="std-sealed-ribbon">SECURE THE KIT FIRST</span>') + '</div>' +
          qaRows + '</div>' +

          '<div class="std-ready-zone">' +
          '<button class="std-ready-btn ' + readyState + '" type="button"' + (readyState === 'lit' ? '' : ' disabled') + '>' +
          (shipped ? (beta ? S('doorsOpenBeta', 'Doors open &mdash; IN BETA') : S('doorsOpen', 'Doors open &mdash; see you at Press Night')) : S('readyLabel', 'Ready for gallery')) + '</button>' +
          (shipped ? '' : '<p class="std-ready-note">' + (allPass() ? S('readyAllPass', 'All four checks passed &mdash; open your doors.') : S('readyNote', 'Lights up when all four QA checks pass.')) + '</p>') +
          /* DFM 192f's hidden-state half: the beta door used to APPEAR out of
             nowhere once two checks were attempted. A control that materialises
             unannounced is as bad as one that sits mute — so its own place on
             the screen now says, from the start, what makes it appear. */
          (!shipped && !allPass()
            ? (Object.keys(qa).length >= 2
                ? '<button class="ghost-btn std-beta-door" type="button">Out of time? Open in beta &mdash; ask your teacher first</button>'
                : '<p class="std-beta-hint">' + fmtBold(cfg.betaHint || "Out of time? An 'open in beta' door appears here once you have tried at least two QA checks.") + '</p>')
            : '') +
          (shipped ? '<button class="primary-btn std-continue" type="button">Head to Press Night &rarr;</button>' : '') +
          '</div>' +

          '<div class="card std-stretch' + (stretchDone ? ' done' : '') + '"><span class="std-qa-tag">&#11088; STUDIO NOTE &middot; STRETCH</span>' +
          '<b>' + esc((t.stretch && t.stretch.title) || 'The second variable') + '</b>' +
          '<p>' + esc((t.stretch && t.stretch.text) || '') + '</p>' +
          (stretchDone ? '<p class="std-note">&#10003; Noted: &ldquo;' + esc(stretchNote) + '&rdquo;</p>' :
            '<textarea class="std-stretch-note" maxlength="140" placeholder="' + esc((t.stretch && t.stretch.placeholder) || 'What did you add, and what does it change?') + '"></textarea>' +
            /* V62 PART A: FOUR VISIBLE EMPTY BOXES (DFM 42/184). These three
               classes reserve a line of height so the card does not jump when a
               nudge appears — which is right, but it left 500-600px strips of
               nothing on screen with no way for anything to know they were
               deliberate. They are what they always were: STATUS LINES. Saying
               so out loud makes the reserved space declared rather than
               mysterious, and it means the nudge is now ANNOUNCED when it
               arrives instead of appearing in silence to a pupil using a
               reader. The empty-container law exempts a real live region for
               exactly this reason; it is a true label here, not a way round
               the gate. */
            '<p class="std-stretch-nudge" role="status" aria-live="polite"></p>' +
            '<button class="confirm-step std-stretch-confirm" type="button"><span class="confirm-box"></span><span>It works &mdash; I tested it</span></button>') +
          '</div>' +

          '</div>');
        host.appendChild(d);
        stStage(!kit ? 'kit' : shipped ? 'doorsOpen' : allPass() ? 'ready' : (Object.keys(qa).length >= 2 ? 'qaBeta' : 'qa'));
        var kitA = d.querySelector('.std-tool a[download]');
        if (kitA) { if (kitGot) kitA.classList.add('got'); kitA.addEventListener('click', function () { kitGot = true; kitA.classList.add('got'); }); }

        if (!kit) {
          var kc = d.querySelector('.std-kit-confirm');
          kc.onclick = function () {
            this.classList.add('ticked');
            kit = true;
            saveDesk();
            App.toast(S('kitToast', 'Kit secured &mdash; the QA Desk is open.'));
            setTimeout(function () { host.innerHTML = ''; deskView(); }, 600);
          };
        }
        d.querySelector('.std-blueprint-btn').onclick = function () { blueprintView(); };
        var rw = d.querySelector('.std-rewatch');
        if (rw) rw.onclick = function () { masterclassView(cfg.masterclass); };
        var rwa = d.querySelector('.std-rewatch-alt');
        if (rwa) rwa.onclick = function () { masterclassView(cfg.masterclassAlt); };

        d.querySelectorAll('.std-qa-row').forEach(function (row) {
          var cid = row.getAttribute('data-crit');
          var head = row.querySelector('.std-qa-head');
          head.onclick = function () {
            openCrit = (openCrit === cid) ? null : cid;
            host.innerHTML = '';
            deskView();
          };
          var run = row.querySelector('.std-qa-run');
          if (run) run.onclick = function () {
            var c = crits.filter(function (x) { return x.id === cid; })[0];
            var box = row.querySelector('.std-qa-outcomes');
            var order = stdShuffle(c.outcomes.map(function (_, i) { return i; }));
            box.innerHTML = '<p class="std-qa-q">' + esc(c.ask || 'What did you actually see?') + '</p>' +
              order.map(function (oi) {
                return '<button class="std-outcome" data-oi="' + oi + '" type="button">' + esc(c.outcomes[oi].t) + '</button>';
              }).join('');
            box.hidden = false;
            run.hidden = true;
            box.querySelectorAll('.std-outcome').forEach(function (ob) {
              ob.onclick = function () {
                var oi = Number(ob.getAttribute('data-oi'));
                var oc = c.outcomes[oi];
                lastOutcome[cid] = oi;
                if (oc.pass) {
                  if (qa[cid] === 'f') fq[cid] = 1;
                  qa[cid] = 'p';
                  openCrit = null;
                } else {
                  qa[cid] = 'f';
                }
                saveDesk();
                host.innerHTML = '';
                deskView();
                if (oc.pass && allPass()) {
                  var btn = host.querySelector('.std-ready-btn');
                  if (btn) {
                    requestAnimationFrame(function () { btn.classList.add('just-lit'); });
                    setTimeout(function () { btn.classList.add('just-lit'); }, 150); // hidden-tab rAF fallback
                  }
                }
              };
            });
          };
        });

        var ready = d.querySelector('.std-ready-btn');
        if (!shipped && allPass()) ready.onclick = function () { marqueeView(false); };
        var betaDoor = d.querySelector('.std-beta-door');
        if (betaDoor) betaDoor.onclick = function () {
          if (!betaDoor.classList.contains('arm')) {
            betaDoor.classList.add('arm');
            betaDoor.innerHTML = S('betaArm', 'Click again &mdash; players will see IN BETA on your listing');
            setTimeout(function () { betaDoor.classList.remove('arm'); betaDoor.innerHTML = S('betaIdle', 'Out of time? Open in beta &mdash; ask your teacher first'); }, 4000);
            return;
          }
          marqueeView(true);
        };

        var sc = d.querySelector('.std-stretch-confirm');
        if (sc) sc.onclick = function () {
          var ta = d.querySelector('.std-stretch-note');
          var nudge = d.querySelector('.std-stretch-nudge');
          var words = ta.value.trim().split(/\s+/).filter(Boolean);
          if (words.length < 5) {
            nudge.textContent = S('stretchNudge', 'Write a short note. Say what you added and what it changes. Use at least 5 words.');
            return;
          }
          stretchNote = ta.value.trim().slice(0, 140);
          stretchDone = true;
          saveDesk();
          host.innerHTML = '';
          deskView();
        };

        var cont = d.querySelector('.std-continue');
        if (cont) cont.onclick = function () {
          var xp = buildXp();
          var badge = Object.assign({}, ctx.chunk.badge, { xp: xp });
          var detail = 'qa=' + passCount() + '/' + crits.length + ';ship=1' +
            (beta ? ';b=1' : '') + (fqCount() ? ';fq=' + fqCount() : '') + (stretchDone ? ';s=1' : '');
          ctx.awardBadge(badge, detail).then(function () { ctx.next(); });
        };
      }

      function blueprintView() {
        host.innerHTML = '';
        var bp = t.blueprint || {};
        var steps = (bp.steps || []).map(function (s) {
          /* V95: the step itself stays short; the exact clicks sit behind a green opener (label from the content) */
          var how = (s.how && s.how.length) ? '<details class="std-bp-how"><summary>' + esc(bp.howLabel || '') + '</summary><ol>' +
            s.how.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ol></details>' : '';
          return '<li><span class="af-icon">' + esc(s.icon || '') + '</span><div><b>' + esc(s.title) + '</b><p>' + esc(s.text) + '</p>' + how + '</div></li>';
        }).join('');
        var c = el('<div class="card std-blueprint"><span class="intro-kicker">BLUEPRINT &middot; ' + esc(t.name) + '</span>' +
          '<h2>' + esc(bp.title || 'What your studio adds') + '</h2>' +
          '<ol class="af-steps">' + steps + '</ol>' +
          (bp.img ? '<figure class="std-blueprint-fig"><img src="' + esc(asset(bp.img)) + '" alt="' + esc(bp.imgAlt || 'The finished blocks') + '" loading="lazy">' +
            '<figcaption>' + esc(bp.imgCaption || 'The finished blocks - yours should read like this.') + '</figcaption></figure>' : '') +
          (bp.note ? '<p class="std-note">' + esc(bp.note) + '</p>' : '') +
          '<button class="ghost-btn std-back" type="button">&larr; Back to the desk</button></div>');
        host.appendChild(c);
        c.querySelector('.std-back').onclick = function () { host.innerHTML = ''; deskView(); };
        stStage('blueprint', c);
      }

      function masterclassView(which) {
        host.innerHTML = '';
        var v = which || cfg.masterclass || {};
        var chapters = (v.chapters || []).map(function (ch) {
          return '<button class="vid-chapter" data-t="' + Number(ch.t) + '" type="button">' + esc(ch.label) + '</button>';
        }).join('');
        var c = el('<div class="card video-card std-blueprint"><span class="intro-kicker">THE MASTERCLASS &middot; ANY TIME</span>' +
          '<h2>' + esc(v.title || 'Making your game react') + '</h2>' +
          '<video controls preload="metadata" playsinline ' + (v.poster ? 'poster="' + esc(asset(v.poster)) + '"' : '') + ' src="' + esc(asset(v.src)) + '"></video>' +
          (chapters ? '<div class="vid-chapters">' + chapters + '</div>' : '') +
          '<button class="ghost-btn std-back" type="button">&larr; Back to the desk</button></div>');
        host.appendChild(c);
        var vid = c.querySelector('video');
        c.querySelectorAll('.vid-chapter').forEach(function (bch) {
          bch.onclick = function () { vid.currentTime = Number(bch.getAttribute('data-t')); vid.play(); };
        });
        c.querySelector('.std-back').onclick = function () { host.innerHTML = ''; deskView(); };
        stStage('film', c);
      }

      /* opening the doors = publishing the LISTING (never a file anywhere).
         asBeta = the in-beta door: an unfinished game still exhibits ("in
         beta" is a real studio state) - critics see the tag, honesty holds */
      function marqueeView(asBeta) {
        host.innerHTML = '';
        var m = cfg.marquee || {};
        var c = el('<div class="card std-marquee-form"><span class="intro-kicker">' + (asBeta ? 'OPENING IN BETA' : 'READY FOR GALLERY') + '</span>' +
          '<h2>' + esc(m.title || 'Open the doors') + '</h2>' +
          '<p class="intro-lead">' + esc(asBeta ? (m.betaIntro || 'In beta is a real studio state. Your listing goes up with an IN BETA tag - reviewers play what is there.') : (m.intro || 'Your listing goes up on the class marquee. Make it worth a visit.')) + '</p>' +
          '<label class="std-sig-label" for="std-gt">Game title</label>' +
          '<input id="std-gt" class="std-sig-input" maxlength="28" autocomplete="off" placeholder="' + esc(m.titlePlaceholder || 'e.g. Sushi Drop') + '" value="' + esc(gt) + '">' +
          '<label class="std-sig-label" for="std-gh">How to play &mdash; one line</label>' +
          /* 90, not 80: the server's GAL_HOW_MAX is 90 and a limit that lives in
             two places is a contract (DFM 157a). The box was the one lying. */
          '<input id="std-gh" class="std-sig-input" maxlength="90" autocomplete="off" placeholder="' + esc(m.howPlaceholder || 'e.g. Arrow keys to move. Catch sushi, dodge wasabi!') + '" value="' + esc(gh) + '">' +
          '<div class="gal-marquee-card preview"><span class="gal-mq-studio"></span><b class="gal-mq-title"></b><p class="gal-mq-how"></p></div>' +
          '<p class="std-marquee-status" role="status" aria-live="polite"></p>' +
          '<p class="case-locked-note"></p>' +
          '<button class="primary-btn std-doors locked" type="button" aria-disabled="true">' + esc(m.confirmLabel || 'Open the doors') + '</button>' +
          '<button class="ghost-btn std-back" type="button">&larr; Back to the desk</button></div>');
        host.appendChild(c);
        c.querySelector('.std-back').onclick = function () { host.innerHTML = ''; deskView(); };
        stStage(asBeta ? 'doorsBeta' : 'doors', c);
        var ti = c.querySelector('#std-gt'), hi = c.querySelector('#std-gh');
        var doors = c.querySelector('.std-doors');
        var doorsNote = c.querySelector('.std-marquee-form .case-locked-note');
        var status = c.querySelector('.std-marquee-status');
        function paintPreview() {
          c.querySelector('.gal-mq-studio').textContent = sn || 'Your studio';
          c.querySelector('.gal-mq-title').textContent = ti.value.trim() || 'Your game';
          c.querySelector('.gal-mq-how').textContent = hi.value.trim() || 'How to play...';
          var short = ti.value.trim().length < 2 || hi.value.trim().length < 8;
          doors.classList.toggle('locked', short);
          if (short) doors.setAttribute('aria-disabled', 'true'); else doors.removeAttribute('aria-disabled');
          doorsNote.innerHTML = short ? fmtBold(cfg.doorsLockedNote || 'The doors open when your game title and the how-to-play line are both filled in.') : '';
          doorsNote.hidden = !short;
        }
        ti.oninput = paintPreview; hi.oninput = paintPreview;
        paintPreview();
        doors.onclick = function () {
          if (doors.classList.contains('locked')) {
            doorsNote.classList.remove('pulse'); void doorsNote.offsetWidth; doorsNote.classList.add('pulse');
            (ti.value.trim().length < 2 ? ti : hi).focus();
            return;
          }
          doors.disabled = true;
          gt = ti.value.trim().slice(0, 28);
          gh = hi.value.trim().slice(0, 80);
          saveDesk(); // the listing text survives a failed call
          status.textContent = 'Raising the marquee...';
          ctx.call('galleryOpen', { lessonId: ctx.lesson.id, gt: gt, gh: gh, tpl: tpl, sn: sn, beta: asBeta ? 1 : 0 }).then(function (r) {
            if (!r || !r.ok) {
              status.textContent = S('marqueeNoAnswer', 'The marquee did not answer') + ' (' + esc((r && r.error) || 'no reply') + ') - ' + S('tryAgain', 'try again.');
              doors.disabled = false;
              return;
            }
            shipped = true;
            beta = !!asBeta;
            saveDesk();
            App.toast('&#127914; ' + S('doorsToast', 'Doors open - your game is on the marquee.'));
            host.innerHTML = '';
            deskView();
            /* V103: the doors-open desk opened scrolled to the old form's height; bring the next button into view */
            var rz = host.querySelector('.std-ready-zone');
            if (rz && rz.scrollIntoView) rz.scrollIntoView({ block: 'center' });
          }).catch(function () {
            status.textContent = S('noConnection', 'No connection - try again.');
            doors.disabled = false;
          });
        };
      }
    }
  };

  /* ================= gallery (L5 Press Night: peer critique) ================
     Designed from PEER-CRITIQUE references, deliberately NOT L3's reveal
     (gate binding): Berger/EL Education gallery-critique norms (KIND -
     SPECIFIC - HELPFUL, modelled before anyone writes), d.school "I like /
     I wonder" stems, a Two-Stars-and-a-Wish style QUOTA (exactly 2 press
     passes required, a 3rd allowed) so attention can't pile onto one
     popular studio - and the marquee surfaces "needs a critic" studios
     first. Reviews are SIGNED with the critic's codename (accountability,
     Berger), teacher-readable in the staff lens with one-tap removal, and
     the banner says so. The mandatory receive-and-respond step (the V2
     note) is what stops gallery feedback being write-only. No scores, no
     ranking, no bars - the class-level beat is collective. */
  Engines.gallery = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {};
      /* pupil sentences live in content (rule 172; L5 spec Part D2) — same
         helper and same law as the studio engine above. */
      var S = function (k, d) { var t = (cfg.strings || {})[k]; return (typeof t === 'string' && t) ? t : d; };
      var solo = !!ctx.catchup;
      var quota = Number(cfg.quota) || 2;
      var stems = cfg.stems || {};
      var stemLike = stems.like || 'I like...';
      var stemWonder = stems.wonder || 'I wonder...';
      var draftAll = ctx.draft || {};
      var draft = draftAll.gallery || {};
      var studioDraft = draftAll.studio || {};
      var v2 = String(draft.v2 || '');
      var v2ok = !!draft.v2ok;
      var v2Typed = v2;        // unsaved text in the V2 note box (survives repaints)
      var feed = null;         // latest galleryFeed reply
      var seenReviews = {};    // for arrival animations + chime
      var firstPaint = true;
      var pollT = null;
      /* V108 (1 Dec live walk, L5-R1): the games she has reviewed, kept in her draft so the marquee
         marks them and their desk stops her before she types (the feed does not say) */
      var rvd = (draft.rvd || []).map(String);
      var galStage = '';
      var stageOf = function (k) {
        if (k === galStage) return;
        galStage = k;
        sayStage((cfg.stageJobs || {})[k], solo);
      };

      function saveGal() {
        if (ctx.review) return;
        App.state.draft = App.state.draft || {};
        App.state.draft.gallery = { v2: v2, v2ok: v2ok ? 1 : 0 };
        if (rvd.length) App.state.draft.gallery.rvd = rvd;
        ctx.saveEvent({ draft: App.state.draft });
      }
      function markReviewed(sid) {
        sid = String(sid);
        if (rvd.indexOf(sid) === -1) { rvd.push(sid); saveGal(); }
      }
      function chime() {
        try {
          var A = window.AudioContext || window.webkitAudioContext;
          if (!A) return;
          var ac = chime._ac = chime._ac || new A();
          var t0 = ac.currentTime;
          [660, 880].forEach(function (f, i) {
            var o = ac.createOscillator(), g = ac.createGain();
            o.frequency.value = f;
            g.gain.setValueAtTime(0.0001, t0 + i * 0.09);
            g.gain.exponentialRampToValueAtTime(0.05, t0 + i * 0.09 + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.09 + 0.35);
            o.connect(g); g.connect(ac.destination);
            o.start(t0 + i * 0.09); o.stop(t0 + i * 0.09 + 0.4);
          });
        } catch (e) {}
      }

      /* ---------- review reopen: read-only (feed reads are safe; no writes) ---------- */
      if (ctx.review) {
        var rv = el('<div class="card gal-review"><span class="intro-kicker">' + esc(chunk.title) + '</span>' +
          '<h2>Your Press Night, on record</h2><p class="intro-lead gal-review-status">Fetching your reviews&hellip;</p>' +
          (v2 ? '<div class="gal-v2-final"><b>Your V2 note:</b><p>&ldquo;' + esc(v2) + '&rdquo;</p></div>' : '') +
          '<div class="gal-review-list"></div>' +
          '<button class="primary-btn" type="button">Continue</button></div>');
        host.appendChild(rv);
        rv.querySelector('button').onclick = function () { ctx.next(); };
        ctx.call('galleryFeed', { lessonId: ctx.lesson.id }).then(function (r) {
          var statusEl = rv.querySelector('.gal-review-status');
          var list = rv.querySelector('.gal-review-list');
          if (!r || !r.ok || !r.myReviews || !r.myReviews.length) {
            statusEl.innerHTML = S('archived', 'The gallery has been archived &mdash; your reviews live in the class record now.');
            return;
          }
          statusEl.textContent = S('yourReviews', 'The reviews your game received:');
          list.innerHTML = r.myReviews.map(function (x) {
            return '<div class="gal-review-item"><span class="gal-rev-by">' + esc(x.bcn) + (x.sim ? ' <em class="gal-sim">simulated</em>' : '') + '</span>' +
              '<p><b>' + esc(stemLike) + '</b> ' + esc(x.l) + '</p><p><b>' + esc(stemWonder) + '</b> ' + esc(x.w) + '</p></div>';
          }).join('');
        }).catch(function () {});
        return;
      }

      /* ---------- solo catch-up: the gallery has closed ---------- */
      if (solo) {
        var closed = cfg.closed || {};
        introCard(host, {
          kicker: chunk.title,
          title: closed.title || 'Press Night has closed',
          text: closed.note || 'The gallery ran live in class. You can still browse the marquee - and every studio still files a V2 note.'
        }, 'Browse the marquee', function () { soloView(); });
        function soloView() {
          host.innerHTML = '';
          var c = el('<div class="std-desk gal-floor"><div class="std-head"><span class="std-brand">PRESS NIGHT &middot; LATE EDITION</span>' +
            '<h2>The marquee</h2><span class="std-count gal-total"></span></div>' +
            '<div class="gal-marquee-grid"></div>' +
            '<div class="card gal-v2-card"><span class="std-qa-tag">YOUR V2 NOTE</span>' +
            '<p>' + esc((cfg.v2 && (cfg.v2.promptSolo || cfg.v2.promptNoReviews)) || 'Version 2 is the better game you would make next. What is the one thing you would change, and why?') + '</p>' +
            '<textarea class="gal-v2-input" maxlength="200" placeholder="' + esc((cfg.v2 && (cfg.v2.placeholderSolo || cfg.v2.placeholder)) || 'In version 2 I would... because...') + '">' + esc(v2) + '</textarea>' +
            '<p class="gal-v2-nudge" role="status" aria-live="polite"></p>' +
            '<button class="primary-btn gal-v2-save" type="button">File the note &amp; wrap up</button></div></div>');
          host.appendChild(c);
          /* V103: the late-edition screen names its own job (V102 kept the class's "Show your game" line) */
          sayStage((cfg.stageJobs || {}).soloV2, solo);
          clearTop(c);
          ctx.call('galleryFeed', { lessonId: ctx.lesson.id }).then(function (r) {
            if (!r || !r.ok) return;
            c.querySelector('.gal-total').textContent = r.total + ' ' + S('filedOnNight', 'reviews were filed on the night');
            c.querySelector('.gal-marquee-grid').innerHTML = (r.studios || []).map(function (s) {
              return marqueeCardHtml(s, false);
            }).join('') || '<p class="std-note">The marquee is empty now.</p>';
          }).catch(function () {});
          c.querySelector('.gal-v2-save').onclick = function () {
            var ta = c.querySelector('.gal-v2-input');
            var nudge = c.querySelector('.gal-v2-nudge');
            var words = ta.value.trim().split(/\s+/).filter(Boolean);
            if (words.length < 6) {
              nudge.textContent = S('v2Nudge', 'Write what you would change and why. Use at least 6 words.');
              return;
            }
            v2 = ta.value.trim().slice(0, 200);
            v2ok = true;
            saveGal();
            var badge = Object.assign({}, ctx.chunk.badge, { xp: 7 });
            ctx.awardBadge(badge, 'rv=0;v2=1;sol=1').then(function () { ctx.next(); });
          };
        }
        return;
      }

      /* ---------- the Reviewer's Code, then the floor ---------- */
      var code = cfg.code || {};
      var rules = (code.rules || []).map(function (r2) { return '<li>' + esc(r2) + '</li>'; }).join('');
      introCard(host, {
        kicker: chunk.title,
        title: cfg.introTitle || 'Press Night',
        text: cfg.intro || '',
        /* V94: the head and banner are content's (code.head, code.banner), so
           the language gate and the ledger read them; short defaults */
        extra: '<div class="gal-code"><b class="gal-code-head">' + (code.head ? esc(code.head) : 'The Reviewer&rsquo;s Code') + '</b>' +
          '<ul class="gal-code-rules">' + rules + '</ul>' +
          (code.badExample ? '<p class="gal-code-eg"><span class="gal-eg-bad">&#10007; ' + esc(code.badExample) + '</span><br>' +
            '<span class="gal-eg-good">&#10003; ' + esc(code.goodExample || '') + '</span></p>' : '') +
          '<p class="gal-banner">&#128065;&#65039; ' + esc(code.banner || 'Your teacher reads every signed review.') + '</p></div>'
      }, 'Onto the floor', floorView);

      /* pupils never see review counts or a needs-a-critic tag (that would be
         a live popularity ranking - safety gate finding); the fairness lives
         in the SILENT fewest-first sort, and the teacher's lens keeps counts */
      function marqueeCardHtml(s, clickable) {
        var meta = s.mine ? ('YOUR STUDIO' + (s.b ? ' &middot; IN BETA' : '')) : (s.b ? 'IN BETA' : (s.tpl ? { catch: 'A CATCHING GAME', maze: 'A MAZE ESCAPE', quiz: 'A QUIZ SHOW' }[s.tpl] || 'ON SHOW' : 'ON SHOW'));
        /* V108 (L5-R1): a game she has reviewed says so on the marquee (content reviewedTag) */
        var done = !s.mine && S('reviewedTag', '') && rvd.indexOf(String(s.sid)) !== -1;
        return '<' + (clickable ? 'button type="button"' : 'div') + ' class="gal-marquee-card' + (s.mine ? ' mine' : '') + (clickable ? ' clickable' : '') + (done ? ' reviewed' : '') + '" data-sid="' + esc(s.sid) + '">' +
          (done ? '<span class="gal-mq-reviewed">' + esc(S('reviewedTag', '')) + '</span>' : '') +
          '<span class="gal-mq-studio">' + esc(s.sn || s.cn) + (s.sim ? ' <em class="gal-sim">simulated</em>' : '') + '</span>' +
          '<b class="gal-mq-title">' + esc(s.gt) + '</b>' +
          '<p class="gal-mq-how">' + esc(s.gh) + '</p>' +
          '<span class="gal-mq-meta">' + meta + '</span>' +
          '</' + (clickable ? 'button' : 'div') + '>';
      }

      function floorView() {
        host.innerHTML = '';
        var rounds = cfg.rounds || {};
        var c = el('<div class="std-desk gal-floor">' +
          '<div class="std-head"><span class="std-brand">OLS GAMES &middot; PRESS NIGHT</span>' +
          '<h2>The gallery floor</h2><span class="std-count gal-passes"></span></div>' +
          (rounds.note ? '<div class="gal-rounds"><p>' + esc(rounds.note) + '</p>' +
            (rounds.exhibitTip ? '<p class="gal-round-tip">&#127914; <b>Exhibiting?</b> ' + esc(rounds.exhibitTip) + '</p>' : '') +
            (rounds.tourTip ? '<p class="gal-round-tip">&#128584; <b>Touring?</b> ' + esc(rounds.tourTip) + '</p>' : '') + '</div>' : '') +
          '<div class="gal-mine-zone"><div class="gal-mine-card"></div><div class="gal-incoming"><b class="gal-incoming-head">Your reviews land here, live</b><div class="gal-incoming-list"></div></div></div>' +
          '<b class="gal-marquee-head">The marquee &mdash; pick a studio, play it at their desk, then review it here</b>' +
          '<div class="gal-marquee-grid"><p class="std-note">Raising the marquee&hellip;</p></div>' +
          '<div class="gal-v2-zone"></div>' +
          '</div>');
        host.appendChild(c);
        paintFeed();
        poll();
      }

      function applyFeed(r) {
        feed = r;
        if (!document.body.contains(host) || !host.querySelector('.gal-floor')) return;
        paintFeed();
      }

      function paintFeed() {
        var floor = host.querySelector('.gal-floor');
        if (!floor) return;
        var passes = floor.querySelector('.gal-passes');
        var given = feed ? feed.given : 0;
        /* DFM 35: the counter read "0 to spend" while a third review was still
           allowed, and the desk said so on the very next screen. Two surfaces,
           one truth — at quota it now states BOTH facts. */
        passes.innerHTML = given >= quota
          ? 'Press passes: <b>both spent</b> &#10003; &mdash; one bonus pass left'
          : 'Press passes: <b>' + Math.max(0, quota - given) + '</b> to spend';
        var mine = feed && feed.studios.filter(function (s) { return s.mine; })[0];
        /* V113 (1 Dec live walk): before the server's first answer the floor said "Your doors are not open yet"
           and "No other studios have opened yet" to a pupil who had just shipped. Until it answers, her card
           stays empty and the marquee keeps "Raising the marquee…". */
        floor.querySelector('.gal-mine-card').innerHTML = !feed ? ''
          : mine
          ? (marqueeCardHtml(mine, false) + (mine.hd ? '<p class="std-note">Your listing is hidden just now &mdash; have a word with your teacher.</p>' : ''))
          : '<p class="std-note">Your doors are not open yet &mdash; finish the Studio Desk first.</p>';
        var list = floor.querySelector('.gal-incoming-list');
        var myReviews = (feed && feed.myReviews) || [];
        if (!myReviews.length) {
          list.innerHTML = '<p class="gal-waiting">No reviews yet &mdash; reviewers are still playing&hellip;</p>';
        } else {
          var anyNew = false;
          list.innerHTML = myReviews.slice().reverse().map(function (x) {
            var isNew = !seenReviews[x.i] && !firstPaint;
            if (!seenReviews[x.i]) { if (!firstPaint) anyNew = true; }
            return '<div class="gal-review-item' + (isNew ? ' fresh' : '') + '"><span class="gal-rev-by">' + esc(x.bcn) + (x.sim ? ' <em class="gal-sim">simulated</em>' : '') + '</span>' +
              '<p><b>' + esc(stemLike) + '</b> ' + esc(x.l) + '</p><p><b>' + esc(stemWonder) + '</b> ' + esc(x.w) + '</p></div>';
          }).join('');
          myReviews.forEach(function (x) { seenReviews[x.i] = 1; });
          if (anyNew) {
            chime();
            list.querySelectorAll('.gal-review-item.fresh').forEach(function (n) {
              requestAnimationFrame(function () { n.classList.add('landed'); });
              setTimeout(function () { n.classList.add('landed'); }, 150); // hidden-tab rAF fallback
            });
          }
        }
        var grid = floor.querySelector('.gal-marquee-grid');
        var others = feed ? feed.studios.filter(function (s) { return !s.mine; }) : [];
        others.sort(function (a, b) { return (a.rn - b.rn) || String(a.gt).localeCompare(String(b.gt)); });
        if (feed) grid.innerHTML = others.length ? others.map(function (s) { return marqueeCardHtml(s, true); }).join('')
          : '<p class="std-note">No other studios have opened yet &mdash; watch the marquee light up.</p>';
        grid.querySelectorAll('.gal-marquee-card.clickable').forEach(function (btn) {
          btn.onclick = function () {
            var s = others.filter(function (x) { return String(x.sid) === btn.getAttribute('data-sid'); })[0];
            if (s) reviewDesk(s);
          };
        });
        styleReviewed(grid);
        paintV2Zone(floor);
        if (feed) firstPaint = false; // reviews already waiting on arrival never chime
        /* V108 (L5-J1): the floor, the open V2 note and the filed note each name their own job */
        var sj = cfg.stageJobs || {};
        var zk = v2ok ? 'v2Done' : (floor.querySelector('.gal-v2-input') ? 'v2' : 'floor');
        if (sj[zk]) stageOf(zk);
      }
      function styleReviewed(root) {
        [].slice.call(root.querySelectorAll('.gal-marquee-card.reviewed')).forEach(function (card) {
          card.style.borderLeftStyle = 'solid';
          card.style.borderLeftWidth = '6px';
          card.style.borderLeftColor = '#1E7D4F';
        });
        [].slice.call(root.querySelectorAll('.gal-mq-reviewed')).forEach(function (t) {
          t.style.display = 'inline-block';
          t.style.alignSelf = 'flex-start';
          t.style.background = '#1E7D4F';
          t.style.color = '#FFFFFF';
          t.style.borderRadius = '999px';
          t.style.padding = '2px 10px';
          t.style.fontSize = '13px';
          t.style.fontWeight = '700';
          t.style.marginBottom = '4px';
        });
      }

      function paintV2Zone(floor) {
        var zone = floor.querySelector('.gal-v2-zone');
        var given = feed ? feed.given : 0;
        var received = (feed && feed.myReviews) || [];
        var v2Prompt = received.length
          ? ((cfg.v2 && cfg.v2.prompt) || 'Pick a review that gave you an idea. Version 2 is the better game you would make next. What would you change, and why?')
          : ((cfg.v2 && cfg.v2.promptNoReviews) || 'Reviews are still coming in. Version 2 is the better game you would make next. What would you change, and why?');
        if (v2ok) {
          zone.innerHTML = '<div class="card gal-v2-card done"><span class="std-qa-tag">YOUR V2 NOTE &#10003;</span>' +
            '<p>&ldquo;' + esc(v2) + '&rdquo;</p></div>' +
            '<button class="primary-btn gal-wrap" type="button">Wrap Press Night &rarr;</button>';
          zone.querySelector('.gal-wrap').onclick = wrapView;
          return;
        }
        // AUDIT FIX (26 Jul 2026): the V2 note is the ONLY route out of Press
        // Night, and it used to lock on the full quota regardless of how many
        // other studios actually existed. If the lesson overran and only one
        // other pair opened their doors - or if a catch-up pupil arrived after
        // the 7-day archive sweep cleared the gallery - the chunk had no exit at
        // all, with no teacher override. Lock on what is ACHIEVABLE instead.
        // XP already scales with reviews given, so a short quota still scores honestly.
        // FIX (25 Nov 2026): the floor re-polls every 4 s and every poll repainted
        // this zone from the last SAVED note, so a pupil's half-typed note was
        // wiped mid-sentence ("a few words, then back to the start"). Once the
        // open note form is on screen it is never rebuilt - only its prompt line
        // is refreshed (it changes when the first review lands).
        // The lock is still decided FIRST, on every reply (25 Nov, regression walk):
        // the floor paints once before the server's first reply, when no other
        // studio is known yet, so the box opened; keeping that box alive let her
        // skip both reviews. Her half-typed words live on in v2Typed meanwhile.
        var others = (feed && feed.studios || []).filter(function (s) { return !s.mine; }).length;
        var need = Math.min(quota, others);
        var liveTa = zone.querySelector('.gal-v2-input');
        if (liveTa && given >= need) {
          var promptEl = zone.querySelector('.gal-v2-prompt');
          if (promptEl && promptEl.textContent !== v2Prompt) promptEl.textContent = v2Prompt;
          return;
        }
        if (given < need) {
          zone.innerHTML = '<div class="card gal-v2-card locked"><span class="std-qa-tag">YOUR V2 NOTE</span>' +
            '<p>Unlocks when ' + (need === 1 ? S('passOne', 'your press pass is') : S('passBoth', 'both press passes are')) +
            ' spent &mdash; reviews first, your V2 note second.</p></div>';
          return;
        }
        zone.innerHTML = '<div class="card gal-v2-card"><span class="std-qa-tag">YOUR V2 NOTE</span>' +
          '<p class="gal-v2-prompt">' + esc(v2Prompt) + '</p>' +
          '<textarea class="gal-v2-input" maxlength="200" placeholder="' + esc((cfg.v2 && cfg.v2.placeholder) || 'In version 2 I would... because a review said...') + '">' + esc(v2Typed) + '</textarea>' +
          '<p class="gal-v2-nudge" role="status" aria-live="polite"></p>' +
          '<button class="primary-btn gal-v2-save" type="button">File the V2 note</button></div>';
        // keep the half-typed note in memory so a trip to the Review Desk (bonus
        // pass) and back does not lose it either
        zone.querySelector('.gal-v2-input').oninput = function () { v2Typed = this.value; };
        zone.querySelector('.gal-v2-save').onclick = function () {
          var ta = zone.querySelector('.gal-v2-input');
          var nudge = zone.querySelector('.gal-v2-nudge');
          var words = ta.value.trim().split(/\s+/).filter(Boolean);
          if (words.length < 6) {
            nudge.textContent = S('v2Nudge', 'Write what you would change and why. Use at least 6 words.');
            return;
          }
          v2 = ta.value.trim().slice(0, 200);
          v2ok = true;
          saveGal();
          paintFeed();
        };
      }

      function reviewDesk(s) {
        host.innerHTML = '';
        var given = feed ? feed.given : 0;
        var spent = given >= 3;
        /* V108 (L5-R1): a game she has already reviewed stops her here, before she types */
        var seen = !spent && S('reviewedDesk', '') && rvd.indexOf(String(s.sid)) !== -1;
        var c = el('<div class="card gal-desk"><span class="intro-kicker">REVIEW DESK</span>' +
          marqueeCardHtml(s, false) +
          (seen ? '<p class="std-note gal-desk-seen">' + esc(S('reviewedDesk', '')) + '</p>' :
          spent ? '<p class="std-note">All three press passes are spent &mdash; head back to the floor.</p>' :
            '<p class="gal-desk-note">' + esc(cfg.deskNote || 'Play it at their desk first. Then write like a reviewer: kind, specific, helpful.') + '</p>' +
            '<label class="std-sig-label">' + esc(stemLike) + '</label>' +
            '<textarea class="gal-stem-input" data-stem="like" maxlength="200" placeholder="' + esc(cfg.likePlaceholder || 'name the exact bit you liked, and why it works') + '"></textarea>' +
            '<label class="std-sig-label">' + esc(stemWonder) + '</label>' +
            '<textarea class="gal-stem-input" data-stem="wonder" maxlength="200" placeholder="' + esc(cfg.wonderPlaceholder || 'a question or idea that could make version 2 even better') + '"></textarea>' +
            '<p class="gal-v2-nudge" role="status" aria-live="polite"></p>' +
            '<button class="primary-btn gal-file-btn" type="button">File the review &middot; signed</button>') +
          '<button class="ghost-btn std-back" type="button">&larr; Back to the floor</button></div>');
        host.appendChild(c);
        styleReviewed(c);
        c.querySelector('.std-back').onclick = function () { host.innerHTML = ''; floorView(); };
        /* V108 (L5-J1): the desk names its own job */
        stageOf(seen ? 'deskReviewed' : spent ? 'deskSpent' : 'desk');
        clearTop(c);
        var fileBtn = c.querySelector('.gal-file-btn');
        var fileLabel = fileBtn ? fileBtn.innerHTML : '';
        if (fileBtn) fileBtn.onclick = function () {
          var likeTa = c.querySelector('[data-stem="like"]');
          var wonderTa = c.querySelector('[data-stem="wonder"]');
          var nudge = c.querySelector('.gal-v2-nudge');
          var lw = likeTa.value.trim().split(/\s+/).filter(Boolean);
          var ww = wonderTa.value.trim().split(/\s+/).filter(Boolean);
          if (lw.length < 5 || ww.length < 5) {
            nudge.textContent = S('specificNudge', 'Specific means at least 5 real words in each line - name the exact thing.');
            return;
          }
          fileBtn.disabled = true;
          /* V108: the file button waits on the server, so it shows it is working (content filing) */
          fileBtn.setAttribute('aria-busy', 'true');
          if (S('filing', '')) fileBtn.textContent = S('filing', '');
          var unbusy = function () { fileBtn.disabled = false; fileBtn.removeAttribute('aria-busy'); fileBtn.innerHTML = fileLabel; };
          ctx.call('galleryPost', {
            lessonId: ctx.lesson.id, to: s.sid,
            like: likeTa.value.trim().slice(0, 200), wonder: wonderTa.value.trim().slice(0, 200)
          }).then(function (r) {
            if (!r || !r.ok) {
              unbusy();
              if (r && r.error === 'already-reviewed') markReviewed(s.sid);
              var msg = {
                'passes-spent': S('passesSpent', 'All three press passes are spent.'),
                'already-reviewed': S('alreadyReviewed', 'You already reviewed this studio - spread the passes around.'),
                'too-thin': S('tooThin', 'Too thin for print - name the exact thing.'),
                'own-studio': S('ownStudio', 'Nice try - you cannot review your own studio.')
              }[(r && r.error) || ''] || S('notFiled', 'The review did not file - try again.');
              nudge.textContent = msg;
              return;
            }
            markReviewed(s.sid);
            App.toast('&#128240; ' + S('reviewFiled', 'Review filed - signed and delivered.'));
            host.innerHTML = '';
            floorView();
          }).catch(function () {
            unbusy();
            nudge.textContent = S('noConnection', 'No connection - try again.');
          });
        };
      }

      function wrapView() {
        if (pollT) { clearTimeout(pollT); pollT = null; }
        host.innerHTML = '';
        var total = feed ? feed.total : 0;
        var studios = feed ? feed.studioCount : 0;
        var given = feed ? Math.min(feed.given, quota) : 0;
        var wrap = cfg.wrap || {};
        var c = el('<div class="card gal-wrapcard"><span class="intro-kicker">PRESS NIGHT &middot; CLOSING</span>' +
          '<h2>' + esc(wrap.title || 'The presses roll') + '</h2>' +
          '<p class="gal-wrap-stat"><b>' + total + '</b> reviews filed across the class tonight &middot; <b>' + studios + '</b> studios opened their doors.</p>' +
          '<p class="intro-lead">' + esc(wrap.note || 'Nobody gets a score or a ranking. Reviews that arrive late wait until next time you open Press Night.') + '</p>' +
          '<button class="primary-btn" type="button">Collect your press badge</button></div>');
        host.appendChild(c);
        /* V108 (L5-W4): the closing card may say its numbers more briefly (content wrap.stat,
           with {total} and {studios}); and it names its own job (L5-J1) */
        if (wrap.stat) {
          c.querySelector('.gal-wrap-stat').innerHTML = esc(wrap.stat)
            .replace('{total}', '<b>' + Number(total) + '</b>').replace('{studios}', '<b>' + Number(studios) + '</b>');
        }
        stageOf('wrap');
        clearTop(c);
        c.querySelector('button').onclick = function () {
          var xp = 3 * given + (v2ok ? 1 : 0);
          var badge = Object.assign({}, ctx.chunk.badge, { xp: xp });
          ctx.awardBadge(badge, 'rv=' + (feed ? feed.given : 0) + ';v2=' + (v2ok ? 1 : 0)).then(function () { ctx.next(); });
        };
      }

      function poll() {
        /* single chain: re-entering the floor never stacks a second poller */
        if (pollT) { clearTimeout(pollT); pollT = null; }
        if (!document.body.contains(host) || !host.querySelector('.gal-floor')) return;
        ctx.call('galleryFeed', { lessonId: ctx.lesson.id }).then(function (r) {
          if (r && r.ok) applyFeed(r);
        }).catch(function () {}).then(function () {
          if (document.body.contains(host)) pollT = setTimeout(poll, 4000);
        });
      }
    }
  };


  /* ================= compass (J3 Lesson 1's Find Your Compass) ==============
     HER JOB: answer three either/or questions about the kind of work she
     ENJOYS, and watch a needle settle on the side she leans to.

     THE LAWS THIS ENGINE IS BUILT ON, and they are his (K12/K13):
       IT DECIDES NOTHING. It is where she is standing today, said on screen
         before she taps and again after. The GCSE options window is January's,
         Digital Technology is optional, and choosing neither is a fine answer.
       THE RESULT READS BOTH WAYS (K13d). First the KIND of digital work that
         suits her, in plain words — that answer is true for every girl,
         including one who will never pick DT. The route mapping comes second,
         and only as an if.
       UNDECIDED IS A REAL RESULT, never a failure. A pupil who splits her three
         answers gets a needle that stands up straight and a card that says so.
       SHE CAN CHANGE HER MIND before she commits: taps are free until she
         presses the settle button (the place-all-then-check law again).

     CONFIG-GATED: no other lesson declares a `compass` chunk. */
  Engines.compass = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {};
      var pairs = cfg.pairs || [];
      var picks = pairs.map(function () { return null; });

      introCard(host, {
        kicker: chunk.title,
        title: cfg.introTitle || chunk.title,
        text: cfg.intro || '',
        extra: cfg.note ? '<p class="cmp-note">' + esc(cfg.note) + '</p>' : ''
      }, cfg.begin || 'Start', board);

      function board() {
        host.innerHTML = '';
        var rows = pairs.map(function (p, i) {
          return '<div class="cmp-row" data-r="' + i + '">' +
            '<p class="cmp-q">' + esc(p.q || '') + '</p>' +
            '<div class="cmp-sides">' +
            '<button type="button" class="cmp-side" data-side="design" data-r="' + i + '">' + esc(p.design) + '</button>' +
            '<button type="button" class="cmp-side" data-side="build" data-r="' + i + '">' + esc(p.build) + '</button>' +
            '</div></div>';
        }).join('');
        var c = el('<div class="card cmp-card">' +
          '<h2>' + esc(cfg.boardTitle || 'Which one sounds more like you?') + '</h2>' +
          (cfg.boardLead ? '<p class="intro-lead">' + esc(cfg.boardLead) + '</p>' : '') +
          '<div class="cmp-rows">' + rows + '</div>' +
          '<p class="cmp-locked-note">' + esc(cfg.lockedNote ||
            'Answer all three. Then you can click the button below.') + '</p>' +
          '<div class="confirm-actions"><button type="button" class="primary-btn cmp-settle" disabled>' +
            esc(cfg.settleLabel || 'Settle my compass') + '</button></div>' +
          '</div>');
        host.appendChild(c);

        c.querySelectorAll('.cmp-side').forEach(function (b) {
          b.onclick = function () {
            var r = Number(b.getAttribute('data-r'));
            picks[r] = b.getAttribute('data-side');
            c.querySelectorAll('.cmp-side[data-r="' + r + '"]').forEach(function (x) { x.classList.remove('on'); });
            b.classList.add('on');
            var all = picks.every(function (v) { return v !== null; });
            c.querySelector('.cmp-settle').disabled = !all;
            /* DFM 205: a locked control says what unlocks it, and the note goes
               the moment it is satisfied. */
            c.querySelector('.cmp-locked-note').hidden = all;
          };
        });
        App.armButton(c.querySelector('.cmp-settle'), settle);
      }

      function settle() {
        /* side 'a' is the designing-and-communicating side, 'b' is the
           building-and-problem-solving side.
           HOW THE FOUR RESULTS ARE REACHED, and why it is four and not three.
           The first cut had a/b/even and read `even` as an equal split — which
           with an ODD number of pairs can never happen, so the "undecided is a
           real answer" result his K13d ruling asks for was unreachable code.
           Found by the cold read of the built lesson, 16 Aug 2026.
           A CLEAN SWEEP (every pair to one side) is a clear lean. ANYTHING ELSE
           is a genuine middle — and it is the honest, common answer on day one —
           so it gets its own result that still tells her which way she tipped.
           Every outcome is a real answer about her; none of them is a failure. */
        /* THE FIELD NAMES ARE `design` / `build`, NEVER `a` / `b`. The packer's
           plaintext-leak guard forbids any `"a":` field in a public lesson file,
           because that is the shape of an answer key — and it caught this engine's
           first cut (16 Aug 2026). The guard is exactly right and was not touched;
           the naming is clearer anyway. */
        var a = picks.filter(function (v) { return v === 'design'; }).length;
        var b = pairs.length - a;
        var lean = a === pairs.length ? 'design' : b === pairs.length ? 'build'
          : a > b ? 'mixedDesign' : 'mixedBuild';
        var r = (cfg.results || {})[lean] || {};
        host.innerHTML = '';
        var deg = { design: -38, mixedDesign: -15, mixedBuild: 15, build: 38 }[lean] || 0;
        var c = el('<div class="card cmp-card cmp-result">' +
          '<div class="cmp-dial"><span class="cmp-dial-a">' + esc(cfg.designLabel || '') + '</span>' +
            '<span class="cmp-dial-b">' + esc(cfg.buildLabel || '') + '</span>' +
            '<span class="cmp-needle" style="--deg:' + deg + 'deg"></span></div>' +
          '<h2>' + esc(r.title || '') + '</h2>' +
          String(r.say || '').split(/\n\s*\n/).map(function (p) {
            return '<p class="intro-lead">' + esc(p.trim()) + '</p>';
          }).join('') +
          (r.route ? '<p class="cmp-route">' + esc(r.route) + '</p>' : '') +
          (cfg.resultNote ? '<p class="cmp-note">' + esc(cfg.resultNote) + '</p>' : '') +
          '<div class="confirm-actions"><button type="button" class="primary-btn cmp-done">' +
            esc(cfg.doneLabel || 'Keep going') + '</button></div>' +
          '</div>');
        host.appendChild(c);
        /* 30 Nov live walk (F-J3L1-5): the result kept the job line "Pick the one you enjoy more..." */
        sayStage(cfg.resultStage, !!ctx.catchup);
        requestAnimationFrame(function () { c.querySelector('.cmp-needle').classList.add('settled'); });
        App.armButton(c.querySelector('.cmp-done'), function () {
          /* her lean is saved so the January checkpoint (K13a) and the re-aimed
             L14-16 lessons can read it back. It is her own record, nothing else. */
          finishChunk(ctx, 'compass=' + lean);
        });
      }
    }
  };

  /* ================= inspect (J2 Lesson 1's Workshop Safety Inspection) =====
     HER JOB: look at a drawn scene of a DT room, flag the places she thinks
     break a room rule, then FILE THE REPORT and find out.

     THE THREE LAWS THIS ENGINE IS BUILT ON, each of them his:
       PLACE ALL, THEN CHECK (his genuine-consequence law). Nothing is judged
         until she presses File my inspection report. She can flag and unflag
         freely until then, so the screen never force-corrects her and never
         telegraphs an answer by reacting to a click.
       A WRONG FLAG COSTS NOTHING AND EARNS NOTHING (the platform's
         no-punishment logic, experienced before it is described). She is told
         that before she starts, not after she is stung by it.
       EVERY LOCKED CONTROL SAYS WHAT UNLOCKS IT (DFM 205). File my inspection
         report is live from the first moment — filing nothing is a real answer,
         and a scene with nothing wrong in it is a scene she must be able to
         pass. The note under the button says what filing will do.

     CONFIG-GATED: no other lesson declares an `inspect` chunk, so nothing that
     exists today renders one line differently (asserted).
  */
  Engines.inspect = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {};
      var scenes = cfg.scenes || [];
      var si = 0;
      /* XP IS CARRIED TO THE BADGE, NOT SPENT AS IT IS EARNED. The first cut
         called ctx.addXp() per scene — and the player's context has no such
         method, so every flag she got right would have scored nothing and
         nothing on screen would have said so. Content that names a field the
         engine ignores fails silently and looks fine in the JSON (DFM 155). It
         now accumulates and rides the chunk's own badge, the pattern every
         other scoring engine here uses. */
      var earned = 0;
      /* THE SIX RULES ARE STATED BEFORE SHE IS TESTED ON THEM. Found by the
         cold read, 16 Aug 2026: the inspection was asking her to judge a room
         against six rules the lesson had never put on a screen. That is rule 31
         (teach before test) broken by the activity the lesson is built around,
         and it is also the half of his K4 ruling that says the rules are
         RE-COVERED and then tested. `rules` renders as a real numbered list
         (DFM 171) and `after` is the prose that follows it. */
      introCard(host, {
        kicker: chunk.title,
        title: (cfg.introTitle || chunk.title),
        text: cfg.intro || '',
        steps: cfg.rules || null,
        stepsClass: 'insp-rules',
        /* `after` carries more than one paragraph, and introCard's own after
           field is a single <p> — so the paragraphs are built here rather than
           run together into one wall of text on the screen she reads first. */
        /* A CATCH-UP PUPIL HAS NOBODY BESIDE HER. `after` ends by telling her to
           talk it over with the pupil at the next machine — true in the room,
           false for a girl doing this alone days later (rule 35, and 138.1.6's
           "never an instruction the reader cannot obey where she sits"). Found
           by the cold read; the engine had never read ctx.catchup at all. */
        extra: String((ctx.catchup && cfg.afterSolo) || cfg.after || '').split(/\n\s*\n/).filter(Boolean)
          .map(function (para) { return '<p class="intro-lead">' + esc(para.trim()) + '</p>'; }).join('') +
          (cfg.steps && cfg.steps.length
            ? '<p class="insp-how-lead">' + esc(cfg.howLead || 'How the inspection works:') + '</p><ol class="insp-intro-steps">' +
              cfg.steps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>'
            : '')
      }, cfg.begin || 'Start the inspection', showScene);

      function showScene() {
        host.innerHTML = '';
        var sc = scenes[si];
        if (!sc) {
          var badge = Object.assign({}, ctx.chunk.badge || {},
            { xp: Number((ctx.chunk.badge || {}).xp || 0) + earned });
          if (ctx.chunk.badge) {
            ctx._finished = true;
            ctx.awardBadge(badge, 'insp=' + earned).then(function () { ctx.next(); });
          } else finishChunk(ctx, 'insp=' + earned);
          return;
        }
        var flagged = {};
        var filed = false;

        var zones = (sc.zones || []).map(function (z, i) {
          return '<button type="button" class="insp-zone" data-z="' + i + '"' +
            ' style="left:' + z.x + '%;top:' + z.y + '%;width:' + z.w + '%;height:' + z.h + '%"' +
            ' aria-pressed="false">' +
            '<span class="insp-zone-frame"></span>' +
            '<span class="insp-zone-flag" aria-hidden="true">&#9873;</span>' +
            '<span class="insp-zone-name">' + esc(z.name) + '</span>' +
            '</button>';
        }).join('');

        var card = el('<div class="insp">' +
          '<div class="insp-head">' +
            '<span class="insp-tab">' + esc(sc.tab || ('SCENE ' + (si + 1))) + '</span>' +
            '<h2>' + esc(sc.title) + '</h2>' +
            '<p class="insp-lead">' + esc(sc.lead || '') + '</p>' +
          '</div>' +
          '<div class="insp-stage">' +
            '<img class="insp-art" src="' + esc(asset(sc.art)) + '" alt="' + esc(sc.alt || '') + '">' +
            '<div class="insp-zones">' + zones + '</div>' +
          '</div>' +
          '<p class="insp-count" aria-live="polite"></p>' +
          '<div class="insp-actions">' +
            '<button type="button" class="primary-btn insp-file">' + esc(sc.fileLabel || 'File my inspection report') + '</button>' +
            /* AN OPTIONAL SCENE MUST BE REFUSABLE. The stretch scene's own lead
               says "If you would rather stop here, that is fine" and the screen
               gave her no way to stop — a promise with no control behind it, and
               the fail state his K11d stretch depends on. The skip button is a
               real answer, so it sits beside the file button rather than hiding
               under it. */
            (sc.optional
              ? '<button type="button" class="ghost-btn insp-skip">' + esc(sc.skipLabel || 'Stop here') + '</button>'
              : '') +
          '</div>' +
          '<p class="insp-note">' + esc(sc.fileNote || '') + '</p>' +
          '</div>');
        host.appendChild(card);

        var countEl = card.querySelector('.insp-count');
        function paintCount() {
          var n = Object.keys(flagged).length;
          countEl.textContent = n === 0
            ? (sc.noneYet || 'Nothing flagged yet.')
            : (n === 1 ? (cfg.countOne || 'You have flagged 1 place.')
                       : String(cfg.countMany || 'You have flagged {n} places.').replace('{n}', n));
        }
        paintCount();

        card.querySelectorAll('.insp-zone').forEach(function (b) {
          b.onclick = function () {
            if (filed) return;
            var k = b.getAttribute('data-z');
            if (flagged[k]) { delete flagged[k]; b.classList.remove('is-flagged'); b.setAttribute('aria-pressed', 'false'); }
            else { flagged[k] = 1; b.classList.add('is-flagged'); b.setAttribute('aria-pressed', 'true'); }
            paintCount();
          };
        });

        App.armButton(card.querySelector('.insp-file'), function () {
          if (filed) return;
          filed = true;
          report(card, sc, flagged);
        });
        var skipBtn = card.querySelector('.insp-skip');
        if (skipBtn) App.armButton(skipBtn, function () {
          if (filed) return;
          filed = true;
          si = scenes.length;   // an optional scene refused ends the inspection
          showScene();
        });
      }

      /* THE REPORT CARD. Every zone gets a row, in the order she sees them on
         the bench, so nothing is hidden: a correct flag NAMES the rule it
         breaks, a missed one is revealed as missed, and a flag on a station
         that was fine is answered plainly rather than scored. */
      function report(card, sc, flagged) {
        var rows = (sc.zones || []).map(function (z, i) {
          var wasFlagged = !!flagged[i];
          var kind = z.breaks ? (wasFlagged ? 'found' : 'missed') : (wasFlagged ? 'clear' : 'ok');
          var label = {
            found: cfg.labelFound || 'You found it',
            missed: cfg.labelMissed || 'You missed this one',
            clear: cfg.labelClear || 'Nothing wrong here',
            ok: cfg.labelClear || 'Nothing wrong here'
          }[kind];
          return '<li class="insp-row is-' + kind + '">' +
            '<span class="insp-row-tag">' + label + '</span>' +
            '<span class="insp-row-name">' + esc(z.name) + '</span>' +
            '<span class="insp-row-say">' + esc(z.breaks ? z.rule : (wasFlagged ? z.clearSay : z.okSay || z.clearSay)) + '</span>' +
            '</li>';
        }).join('');
        var found = (sc.zones || []).filter(function (z, i) { return z.breaks && flagged[i]; }).length;
        var total = (sc.zones || []).filter(function (z) { return z.breaks; }).length;

        card.querySelectorAll('.insp-zone').forEach(function (b) {
          var i = Number(b.getAttribute('data-z'));
          var z = sc.zones[i];
          b.classList.add('is-done');
          b.classList.add(z.breaks ? (flagged[i] ? 'is-found' : 'is-missed') : (flagged[i] ? 'is-clear' : 'is-fine'));
          /* A FLAG MEANS "I FLAGGED THIS", AND IT MUST GO ON MEANING THAT. The
             first cut marked a MISSED violation with the same flag glyph, so the
             one screen that is supposed to teach her what she overlooked showed
             her a flag she never planted. A symbol a pupil has to decode is an
             undefined term (DFM 149's law, applied to a mark). Missed gets its
             own mark, and the label underneath says the word. */
          var mark = b.querySelector('.insp-zone-flag');
          if (mark && z.breaks && !flagged[i]) mark.textContent = '!';
          var nameEl = b.querySelector('.insp-zone-name');
          if (nameEl) {
            nameEl.textContent = z.breaks
              ? (flagged[i] ? (cfg.labelFound || 'You found it') : (cfg.markMissed || 'Missed'))
              : (flagged[i] ? (cfg.labelClear || 'Nothing wrong here') : '');
          }
          b.disabled = true;
        });
        card.querySelector('.insp-actions').innerHTML = '';
        card.querySelector('.insp-note').textContent = '';
        card.querySelector('.insp-count').textContent = '';

        var rep = el('<div class="insp-report">' +
          '<h3>' + esc(sc.reportTitle || 'Your inspection report') + '</h3>' +
          '<p class="insp-score">' + esc(
            found === total
              ? (total === 1
                  ? (cfg.scoreOne || 'You found the one thing that breaks a rule.')
                  : String(cfg.scoreAll || 'You found all {total} of them.').replace('{total}', total))
              : String(cfg.scoreSome || 'You found {found} of the {total} things that break a rule. The rest are named below.')
                  .replace('{found}', found).replace('{total}', total)) +
          '</p>' +
          '<ul class="insp-rows">' + rows + '</ul>' +
          '<div class="confirm-actions"><button type="button" class="primary-btn insp-next">' +
            esc(sc.nextLabel || 'Next') + '</button></div>' +
          '</div>');
        card.appendChild(rep);
        rep.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        App.armButton(rep.querySelector('.insp-next'), function () {
          earned += found * (sc.xpPerFlag || 0) + (found === total ? (sc.xpClean || 0) : 0);
          si += 1;
          showScene();
        });
      }
    }
  };


  /* THE OPERATION (J1 L6, spec §3.1–3.3, §3.9, §7). One engine, four stages by chunk.config.stage:
     door | op | ward | letter | contest. The page (assets/l6/operation.html; the contest: assets/l6/contest.html, V2)
     runs in a frame, as the Rescue does;
     this side owns the pairing (PairKit, per lesson, quiet), the saves and the partner reveal.
     The frame is told its seat, the seats at the table and the live room by its hash; the live room
     carries the moves (Firebase, no sign-in, nothing that names a pupil — DFM 325).
     frame → here: {op:1, type: ready|begin|done|save|next|fallback|wardDone|alone}; here → frame: {op:1, type:'names'}.
     THE CONTEST (V2, stage 'contest'): the whole contest rides on draft.opC (the page's own save, handed back in the hash
     as H.contest), so a reload carries on where she was; 'done' ends the chunk ('done' with left:1 = Leave the contest:
     the chunk ends with no badge, V97); 'alone' is the page carrying on against
     Bernadette when the link dies (it saves its own opC). */
  /* The lesson's own pairing words sit on its first chunk. Every stage passes them, so a later stage's brief wait never
     flashes the Vault's words (J1 L6, J3 L5). */
  function lessonPairWords(cfg, ctx) {
    if (cfg.pairWords) return cfg.pairWords;
    var c = ((ctx.lesson && ctx.lesson.chunks) || []).filter(function (k) { return k.config && k.config.pairWords; })[0];
    return c ? c.config.pairWords : null;
  }
  /* Pair for this stage. A pupil who chose to work on her own stays on her own for the rest of the lesson. */
  function pairStage(ctx, host, draft, key, open, words) {
    if (draft[key] && !ctx.review) { open('own'); return; }
    PairKit.ensure(ctx, host, function (mode) {
      if ((mode === 'own' || mode === 'left') && !ctx.review) { draft[key] = 1; ctx.saveEvent({ draft: draft }); }
      open(mode);
    }, words, { quiet: true });
  }
  Engines.operation = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {}, s = App.state;
      var draft = s.draft = s.draft || {};
      var stage = cfg.stage || 'door', job = null, pw = lessonPairWords(cfg, ctx);
      /* THE EXTRA JOBS (DFM 259/265): stage 'extras' is a list of jobs, each one a stage of the same page.
         No points, the way out on every screen (the hub AND each job), leaving a job costs nothing. */
      function hub() {
        stage = 'extras'; job = null; host.innerHTML = '';
        /* V2 (DFM 390+): the hub is a platform card, so the platform's own help layer (App.showMe: job line, green
           Stuck? Show me, ring) mounts on it; each job is a frame with the page's own help layer, so it unmounts there */
        var done = draft.opExtras = draft.opExtras || {};
        var lead = (ctx.review && cfg.reviewIntro) ? cfg.reviewIntro + '\n\n' + (cfg.intro || '') : (cfg.intro || '');
        var jobs = (cfg.builds || []).map(function (b) {
          return '<button class="pyrun-job" type="button" data-job="' + esc(b.id) + '"><b class="pyrun-job-title">' + esc(b.title || '') + '</b>' +
            '<span class="pyrun-job-whiff">' + esc(b.whiff || '') + '</span>' +
            (done[b.id] ? '<span class="pyrun-job-tick">' + esc(cfg.doneTick || 'job done') + '</span>' : '') + '</button>';
        }).join('');
        var c = el('<div class="card pyrun-hub op-hub"><span class="intro-kicker">' + esc(cfg.kicker || '') + '</span><h2>' + esc(cfg.title || '') + '</h2>' +
          '<p class="intro-lead">' + esc(lead).replace(/\n\n/g, '<br><br>') + '</p><div class="pyrun-jobs">' + jobs + '</div>' +
          '<div class="rung-actions pyrun-exit-row"><button class="primary-btn pyrun-finish" type="button">' + esc(cfg.finishLabel || '') + '</button></div></div>');
        host.appendChild(c);
        c.querySelectorAll('.pyrun-job').forEach(function (b) {
          App.armButton(b, function () {
            job = b.getAttribute('data-job'); stage = job;
            if (App.showMe && App.showMe.hide) { try { App.showMe.hide(); } catch (e) { } }
            /* V2: every extra job is On your own (spec §5.8), so no pairing step between the list and the job */
            if (cfg.extrasMode) open('own'); else pairStage(ctx, host, draft, 'opOwn', open, pw);
          });
        });
        App.armButton(c.querySelector('.pyrun-finish'), finishExtras);
        if (cfg.job && App.showMe && App.showMe.mount) { try { App.showMe.mount(chunk); } catch (e) { } }
      }
      function finishExtras() { if (ctx.review) { ctx.next(); return; } finishChunk(ctx, (chunk.id || 'extras') + '=extras', 0); }
      function seedOf(room) { var h = 7; String(room || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h || 1; }
      function open(mode) {
        /* she went on alone at the door when nobody came (draft.opAlone): the rest of the hour is solo in that room */
        var st = PairKit.st, paired = mode === 'paired' && st && !(st.room && draft.opAlone === st.room);
        var seats = paired ? st.members.map(function (_, i) { return 'ABC'[i]; }) : ['A'];
        var H = { stage: stage, seat: paired ? 'ABC'[st.mi] : 'A', seats: seats,
          room: paired ? st.room : null, seed: seedOf(paired ? st.room : ''),
          names: paired && st.names ? st.names : null,
          round: Number(draft.opRound || 0), fallback: paired && st.room && draft.opFallback === st.room ? 1 : 0 };
        if (stage === 'letter') { H.letter = draft.op || null; if (!H.names && PairKit.st && PairKit.st.names && draft.op && (draft.op.seats || []).length > 1) H.names = PairKit.st.names; }
        if (stage === 'contest') H.contest = draft.opC || null;
        if (stage === 'door' && paired && pw && pw.waitOwnLabel) H.alone = { say: pw.waitLongSay || '', label: pw.waitOwnLabel };
        if (stage === 'ward' && !ctx.review && draft.ward) H.wardDone = 1;
        if (job) {
          var jb = (cfg.builds || []).filter(function (b) { return b.id === job; })[0];
          H.extras = { back: cfg.backLabel || '', finish: cfg.finishLabel || '', title: jb ? jb.title || '' : '' };
        }
        host.innerHTML = '';
        /* V101 (29 Nov live walk): the operation, the contest and every extra job draw their own job line and green
           Stuck? Show me, so the platform's corner button (which only tells) is hidden there, as on J3 L6 and L7.
           V102 (29 Nov live walk): the door draws its own job line and green Stuck? Show me too (ui2.js, LY.job), so a
           pupil at the door saw two Stuck? buttons; the corner one is hidden there as well. */
        var wrap = el('<div class="rescue-wrap"><p class="rescue-loading">' + esc(cfg.loading || '') + '</p>' +
          '<iframe class="rescue-frame own-help-frame" title="' + esc(chunk.title || 'The operation') + '"></iframe></div>');
        host.appendChild(wrap);
        function fit() {
          if (!wrap.isConnected) { window.removeEventListener('resize', fit); return; }
          rescueTop(wrap);
        }
        fit(); window.addEventListener('resize', fit);
        var frame = wrap.querySelector('iframe');
        frame.addEventListener('load', function () { var l = wrap.querySelector('.rescue-loading'); if (l) l.remove(); });
        frame.src = App.asset(cfg.page || 'assets/l6/operation.html') + '#' + encodeURIComponent(JSON.stringify(H));
        function tell(m) { m.op = 1; try { frame.contentWindow.postMessage(m, '*'); } catch (e) {} }
        function save(extra) { if (ctx.review) return null; var ev = extra || {}; ev.draft = draft; return ctx.saveEvent(ev); }
        function sendNames() {
          if (!paired) return;
          if (st.names) { tell({ type: 'names', names: st.names }); return; }
          PairKit.complete(ctx).then(function (r) { if (r && r.names) tell({ type: 'names', names: r.names }); });
        }
        var gone = false;
        function onMsg(e) {
          if (!frame.isConnected) { window.removeEventListener('message', onMsg); return; }
          var m = e.data;
          if (e.source !== frame.contentWindow || !m || m.op !== 1 || gone) return;
          if (m.type === 'ready') { if ((stage === 'letter' && !job) || stage === 'contest') sendNames(); }
          else if (stage === 'contest' && m.type === 'save' && m.opC) { draft.opC = m.opC; save(); }
          else if (stage === 'contest' && m.type === 'done') {
            gone = true; window.removeEventListener('message', onMsg);
            if (ctx.review) { ctx.next(); return; }
            /* V97: Leave the contest (the way out part-way, when the teacher says STOP): the chunk is done, no badge */
            if (m.left) { finishChunk(ctx, 'contest=left', 0, false); return; }
            finishChunk(ctx, 'contest');
          }
          else if (stage === 'contest' && m.type === 'alone') { save(); }
          else if (job && (m.type === 'next' || m.type === 'xfinish' || m.type === 'xback')) {
            gone = true; window.removeEventListener('message', onMsg);
            /* 'next' = the job's own end button (the job is ticked); 'xback' = the top bar's Back (leaving costs nothing) */
            if (m.type === 'next') { draft.opExtras = draft.opExtras || {}; draft.opExtras[job] = 1; save(); hub(); }
            else if (m.type === 'xback') hub(); else finishExtras();
          }
          else if (job) { /* a second patient run in a job never writes the lesson's own operation, round or fallback */ }
          else if (m.type === 'begin' || m.type === 'next') {
            gone = true; window.removeEventListener('message', onMsg);
            if (ctx.review) { ctx.next(); return; }
            finishChunk(ctx, stage === 'op' && draft.op ? 'chart=' + (draft.op.chart || []).length : stage);
          }
          else if (m.type === 'alone' && stage === 'door') {
            gone = true; window.removeEventListener('message', onMsg);
            if (ctx.review) { ctx.next(); return; }
            if (paired && st.room) { draft.opAlone = st.room; save(); }
            finishChunk(ctx, stage);
          }
          else if (m.type === 'fallback') { if (paired && st.room) { draft.opFallback = st.room; save(); } if (stage === 'contest') sendNames(); }
          else if (m.type === 'save') { draft.opRound = Number(m.round || 0); save(); }
          else if (m.type === 'done' && m.save) {
            draft.op = m.save; draft.opRound = Number(m.save.round || 0);
            save();
            sendNames();
          } else if (m.type === 'wardDone') {
            draft.ward = 1; save();
          }
        }
        window.addEventListener('message', onMsg);
      }
      if (cfg.extrasMode) { hub(); return; }
      pairStage(ctx, host, draft, 'opOwn', open, pw);
    }
  };

  /* SAME LIGHT (J3 L5 V2, J3_L5_SPEC_V2.md §7, §10): the whole hour is ONE page in ONE frame (chunk 'twolights', stage
     'story'); the extras chunk opens the same page at stage 'extras' on its own. The page does the sound check, then
     sends 'begin'; only then does this side pair, once (PairKit.ensure, quiet), and answer with 'pair' = {room, fire,
     seat, mode}. The pair rides on draft.tlPair, so a reload opens the same room at once and the room's own log puts her
     back on the same screen. A pupil who chose to work on her own (draft.tlOwn) stays on her own. Frame → here:
     {tl:1, type: loaded|begin|save|badge|names|done}; here → frame: {tl:1, type: pair|names}. Badges are paid once each. */
  Engines.twolights = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {}, s = App.state;
      var draft = s.draft = s.draft || {};
      var stage = cfg.stage || 'story', pw = lessonPairWords(cfg, ctx);
      var H = { stage: stage };
      if (stage === 'story' && draft.tlPair && !ctx.review) H.pair = draft.tlPair;
      /* 30 Nov live walk (F-J3L5-11/12): the extras page after the questions names its way out, and keeps the ticks she earned in the story */
      if (stage === 'extras') { H.finish = cfg.finishLabel || ''; H.xdone = Object.keys(draft.tlXd || {}); }
      var wrap = el('<div class="rescue-wrap"><p class="rescue-loading">' + esc(cfg.loading || '') + '</p>' +
        '<iframe class="rescue-frame twolights-frame" title="' + esc(chunk.title || 'The story') + '" allow="autoplay"></iframe></div>');
      host.appendChild(wrap);
      function fit() {
        if (!wrap.isConnected) { window.removeEventListener('resize', fit); return; }
        rescueTop(wrap);
      }
      fit(); window.addEventListener('resize', fit);
      var frame = wrap.querySelector('iframe');
      frame.addEventListener('load', function () { var l = wrap.querySelector('.rescue-loading'); if (l) l.remove(); });
      /* ?speed=N (staff and the dev server only) runs the hour's clocks faster, for checking */
      var speed = +(new URLSearchParams(location.search).get('speed') || 0), q = speed > 1 && (s.staff || /^localhost$|^127\./.test(location.hostname)) ? '?speed=' + speed : '';
      frame.src = App.asset(cfg.page || 'assets/twolights/hour.html') + q + '#' + encodeURIComponent(JSON.stringify(H));
      function tell(m) { m.tl = 1; try { frame.contentWindow.postMessage(m, '*'); } catch (e) {} }
      function save(extra) { if (ctx.review) return null; var ev = extra || {}; ev.draft = draft; return ctx.saveEvent(ev); }
      function pairUp() {
        if (ctx.review) { tell({ type: 'pair', pair: { room: 'review', seat: 'A', mode: 'solo' } }); return; }
        wrap.style.display = 'none';
        pairStage(ctx, host, draft, 'tlOwn', function (mode) {
          var st = PairKit.st, paired = mode === 'paired' && st && st.room && st.members && st.members.length > 1, pair;
          if (paired) pair = { room: st.room, fire: st.room, seat: 'ABC'[st.mi] || 'A', mode: st.members.length >= 3 ? 'trio' : 'pair' };
          else pair = { room: 'solo' + Math.random().toString(36).slice(2, 9), seat: 'A', mode: 'solo' };
          draft.tlPair = pair; save();
          /* PairKit's card sat in the host while she waited; the frame comes back in its place */
          Array.prototype.slice.call(host.children).forEach(function (c) { if (c !== wrap) c.remove(); });
          wrap.style.display = ''; fit();
          tell({ type: 'pair', pair: pair });
        }, pw);
      }
      var paid = {}, begun = false, gone = false, inFlight = [], asked = {}, askN = 0;
      /* 30 Nov live walk (F-J3L5-1): the lesson's green Stuck? Show me asks the story first, as the Rescue's does.
         While she picks a partner (the frame is hidden) or once the story has ended, the general help opens as before. */
      App.askStory = function (cb) {
        if (!frame.isConnected || !frame.contentWindow || gone) { App.askStory = null; return false; }
        if (wrap.style.display === 'none') return false;
        var id = ++askN; asked[id] = cb;
        tell({ type: 'stuck', id: id });
        setTimeout(function () { var c = asked[id]; if (c) { delete asked[id]; c(false); } }, 800);
        return true;
      };
      function onMsg(e) {
        if (!frame.isConnected) { window.removeEventListener('message', onMsg); return; }
        var m = e.data;
        if (e.source !== frame.contentWindow || !m || m.tl !== 1 || gone) return;
        if (m.type === 'begin' && !begun) { begun = true; pairUp(); }
        else if (m.type === 'save' && m.save && !ctx.review) {
          if (m.save.xd && m.save.xd.length) { draft.tlXd = draft.tlXd || {}; m.save.xd.forEach(function (id) { draft.tlXd[id] = 1; }); }
          if (stage !== 'extras') draft.tlSave = m.save;
          save();
        }
        else if (m.type === 'badge') {
          var b = (cfg.badges || {})[m.id];
          if (!b || paid[b.id] || ctx.review) return;
          paid[b.id] = 1;
          inFlight.push(Promise.resolve(ctx.saveEvent({ xp: Number(b.xp || 0), detail: 'b' + b.id + '=1' })).catch(function () {}));
        } else if (m.type === 'names') {
          var st = PairKit.st;
          if (!st || !st.room) return;
          if (st.names) { tell({ type: 'names', names: st.names }); return; }
          PairKit.complete(ctx).then(function (r) { if (r && r.names) tell({ type: 'names', names: r.names }); });
        } else if (m.type === 'stuck') {
          var c = asked[m.id]; if (c) { delete asked[m.id]; c(!!m.shown); }
        } else if (m.type === 'done') {
          gone = true; window.removeEventListener('message', onMsg); App.askStory = null;
          if (ctx.review) { ctx.next(); return; }
          // a badge sent a moment before 'done' finishes saving first, so the finish cannot race it
          Promise.all(inFlight).then(function () { finishChunk(ctx, stage === 'extras' ? (chunk.id || 'extras') + '=extras' : 'story=' + ((draft.tlSave && draft.tlSave.fault) || 0), 0); });
        }
      }
      window.addEventListener('message', onMsg);
    }
  };

  /* J2 L5 THE SEARCH (J2_L5_SEARCH_SPEC.md): the hour is its own page in a frame, as the Rescue is. Her place
     (draft.search: chapter, the lamb's name, where she found her, the badges she has, her typed programs) goes to
     the page on its address with her first name, and the page sends back save, badge and done. The 'flight' chunk
     opens the same page at the free flight (config stage 'free'). The platform draws no badge card over the hour. */
  Engines.search = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {}, s = App.state;
      var draft = s.draft = s.draft || {};
      var place = draft.search ? JSON.parse(JSON.stringify(draft.search)) : {};
      var first = String(s.name || '').trim().split(/\s+/)[0]; if (first) place.name = first;
      if (cfg.stage) place.stage = cfg.stage;
      var wrap = el('<div class="rescue-wrap"><p class="rescue-loading">' + esc(cfg.loading || '') + '</p>' +
        '<iframe class="rescue-frame search-frame" title="' + esc(chunk.title || 'The story') + '" allow="autoplay"></iframe></div>');
      host.appendChild(wrap);
      function fit() {
        if (!wrap.isConnected) { window.removeEventListener('resize', fit); return; }
        rescueTop(wrap);
      }
      fit(); window.addEventListener('resize', fit);
      var frame = wrap.querySelector('iframe');
      frame.addEventListener('load', function () { var l = wrap.querySelector('.rescue-loading'); if (l) l.remove(); });
      /* ?speed=N (staff and the dev server only) runs the hour's story clock faster, for checking */
      var speed = +(new URLSearchParams(location.search).get('speed') || 0), q = speed > 1 && (s.staff || /^localhost$|^127\./.test(location.hostname)) ? '?speed=' + speed : '';
      frame.src = App.asset(cfg.page || 'assets/search/hour.html') + q + '#' + encodeURIComponent(JSON.stringify(place));
      var paid = {};
      function onMsg(e) {
        if (!frame.isConnected) { window.removeEventListener('message', onMsg); return; }
        var m = e.data;
        if (e.source !== frame.contentWindow || !m || m.search !== 1) return;
        if (m.type === 'save' && m.save && !ctx.review) {
          draft.search = m.save;
          ctx.saveEvent({ draft: draft });
        } else if (m.type === 'badge') {
          var b = (cfg.badges || {})[m.id];
          if (!b || paid[b.id] || ctx.review) return;
          paid[b.id] = 1;
          ctx.saveEvent({ xp: Number(b.xp || 0), detail: 'b' + b.id + '=1' });
        } else if (m.type === 'done') {
          window.removeEventListener('message', onMsg);
          ctx.next();
        }
      }
      window.addEventListener('message', onMsg);
    }
  };

  /* J2 L6 THE HEADLINER (J2_L6_SPEC.md): the hour is its own page in a frame, as the Search is. Her place
     (draft.headliner: the screen she reached, both tabs of her sheet, points, badges, the festival name) goes to
     the page as {stage, name, saved} on its address, and the page sends back save, badge, poster and done.
     Badges pay only from the page's badge event, which the page sends only on the judge's ok (gate G5). The
     'free' chunk opens the same page at the free tasks (config stage 'free'). */
  Engines.headliner = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {}, s = App.state;
      var draft = s.draft = s.draft || {};
      var place = { stage: cfg.stage || 'hour' };
      if (draft.headliner) place.saved = JSON.parse(JSON.stringify(draft.headliner));
      var first = String(s.name || '').trim().split(/\s+/)[0]; if (first) place.name = first;
      var wrap = el('<div class="rescue-wrap"><p class="rescue-loading">' + esc(cfg.loading || '') + '</p>' +
        '<iframe class="rescue-frame headliner-frame" title="' + esc(chunk.title || 'The story') + '" allow="autoplay"></iframe></div>');
      host.appendChild(wrap);
      function fit() {
        if (!wrap.isConnected) { window.removeEventListener('resize', fit); return; }
        rescueTop(wrap);
      }
      fit(); window.addEventListener('resize', fit);
      var frame = wrap.querySelector('iframe');
      frame.addEventListener('load', function () { var l = wrap.querySelector('.rescue-loading'); if (l) l.remove(); });
      /* ?speed=N (staff and the dev server only) runs the hour's clocks faster, for checking */
      var speed = +(new URLSearchParams(location.search).get('speed') || 0), q = speed > 1 && (s.staff || /^localhost$|^127\./.test(location.hostname)) ? '?speed=' + speed : '';
      frame.src = App.asset(cfg.page || 'assets/headliner/hour.html') + q + '#' + encodeURIComponent(JSON.stringify(place));
      var paid = {};
      function onMsg(e) {
        if (!frame.isConnected) { window.removeEventListener('message', onMsg); return; }
        var m = e.data;
        if (e.source !== frame.contentWindow || !m || m.headliner !== 1) return;
        if (m.type === 'save' && m.save && !ctx.review) {
          var poster = draft.headliner && draft.headliner.poster;
          draft.headliner = m.save;
          if (poster && !m.save.poster) draft.headliner.poster = poster;
          ctx.saveEvent({ draft: draft });
        } else if (m.type === 'badge') {
          var b = (cfg.badges || {})[m.id];
          if (!b || paid[b.id] || ctx.review) return;
          paid[b.id] = 1;
          ctx.saveEvent({ xp: Number(b.xp || 0), detail: 'b' + b.id + '=1' });
        } else if (m.type === 'poster' && !ctx.review) {
          draft.headliner = draft.headliner || {};
          draft.headliner.poster = { festival: String(m.festival || '').slice(0, 40), price: Number(m.price) || 0 };
          ctx.saveEvent({ draft: draft });
        } else if (m.type === 'done') {
          window.removeEventListener('message', onMsg);
          ctx.next();
        }
      }
      window.addEventListener('message', onMsg);
    }
  };

  /* J3 L6 THE NIGHT DESK (J3_L6_SPEC.md): the Headliner's frame pattern. Her place (draft.nightdesk: the screen she
     reached, the question box, her stamps, the rush clock's seconds, points, badges, her name for the page) goes to
     the page as {stage, name, saved}, and the page sends back save, badge, frontpage and done. Badges pay only from
     the page's badge event, which the page sends only on the stamp judge's ok (gate G5). The 'free' chunk opens the
     same page at the free headlines (config stage 'free'). */
  Engines.nightdesk = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {}, s = App.state;
      var draft = s.draft = s.draft || {};
      var place = { stage: cfg.stage || 'hour' };
      if (draft.nightdesk) place.saved = JSON.parse(JSON.stringify(draft.nightdesk));
      var first = String(s.name || '').trim().split(/\s+/)[0]; if (first) place.name = first;
      var wrap = el('<div class="rescue-wrap"><p class="rescue-loading">' + esc(cfg.loading || '') + '</p>' +
        '<iframe class="rescue-frame nightdesk-frame" title="' + esc(chunk.title || 'The story') + '" allow="autoplay"></iframe></div>');
      host.appendChild(wrap);
      function fit() {
        if (!wrap.isConnected) { window.removeEventListener('resize', fit); return; }
        rescueTop(wrap);
      }
      fit(); window.addEventListener('resize', fit);
      var frame = wrap.querySelector('iframe');
      frame.addEventListener('load', function () { var l = wrap.querySelector('.rescue-loading'); if (l) l.remove(); });
      /* ?speed=N (staff and the dev server only) runs the hour's clocks faster, for checking */
      var speed = +(new URLSearchParams(location.search).get('speed') || 0), q = speed > 1 && (s.staff || /^localhost$|^127\./.test(location.hostname)) ? '?speed=' + speed : '';
      frame.src = App.asset(cfg.page || 'assets/nightdesk/hour.html') + q + '#' + encodeURIComponent(JSON.stringify(place));
      var paid = {};
      function onMsg(e) {
        if (!frame.isConnected) { window.removeEventListener('message', onMsg); return; }
        var m = e.data;
        if (e.source !== frame.contentWindow || !m || m.nightdesk !== 1) return;
        if (m.type === 'save' && m.save && !ctx.review) {
          var front = draft.nightdesk && draft.nightdesk.frontpage;
          draft.nightdesk = m.save;
          if (front && !m.save.frontpage) draft.nightdesk.frontpage = front;
          ctx.saveEvent({ draft: draft });
        } else if (m.type === 'badge') {
          var b = (cfg.badges || {})[m.id];
          if (!b || paid[b.id] || ctx.review) return;
          paid[b.id] = 1;
          ctx.saveEvent({ xp: Number(b.xp || 0), detail: 'b' + b.id + '=1' });
        } else if (m.type === 'frontpage' && !ctx.review) {
          var p = m.page || {};
          draft.nightdesk = draft.nightdesk || {};
          draft.nightdesk.frontpage = { name: String(p.name || '').slice(0, 40), printed: [].concat(p.printed || []).slice(0, 6), spiked: [].concat(p.spiked || []).slice(0, 6), corrected: !!p.corrected };
          ctx.saveEvent({ draft: draft });
        } else if (m.type === 'done') {
          window.removeEventListener('message', onMsg);
          ctx.next();
        }
      }
      window.addEventListener('message', onMsg);
    }
  };


  /* ================= teach it to see (J3 Lesson 7 "Teach It To See") =================
     The whole hour is one page (assets/see/hour.html) in a frame: her drawings, the learner, the five extras,
     the end questions and How did it go? all live there, so "Go to the end questions" and "Back to where I was"
     never leave the page. This engine is the only listener.
       save  her place and what she taught go into HER lesson draft only (a small save: 28 x 28 numbers a drawing).
       end   she pressed Finish after How did it go?: the end answers and her three choices are filed as the
             lesson's exit submission (the server marks them against lesson.exit.items; the first one filed wins).
             The page stays open, so she can keep drawing until the bell.
       done  leave the page (not sent by the page today; kept so a later page can).
     Her place goes back IN on the frame's address after the #, so the page reads it before its first frame. */
  Engines.see = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {}, s = App.state;
      var draft = s.draft = s.draft || {};
      var who = 0, id = String(s.email || s.name || 'me');
      for (var i = 0; i < id.length; i++) who = (who * 31 + id.charCodeAt(i)) >>> 0;
      var place = { who: who.toString(36), words: cfg.words || {} };
      /* V116: the short draw-first chunk before the Do-Now opens the same page in its first-screen-only mode */
      if (cfg.first) place.first = 1;
      if (draft.see) place.saved = JSON.parse(JSON.stringify(draft.see));
      /* 30 Nov live walk (F-J3L7-1): after a teacher's Start again the frame's own copy on this computer is old - send the reset time so the page drops it */
      var rst = Number((s.resets || {})[String((ctx.lessonEntry || {}).num)] || 0);
      if (rst) place.reset = 1767225600000 + rst * 60000;
      var wrap = el('<div class="rescue-wrap"><p class="rescue-loading">' + esc(cfg.loading || '') + '</p>' +
        '<iframe class="rescue-frame see-frame" title="' + esc(chunk.title || 'The lesson') + '" allow="autoplay"></iframe></div>');
      host.appendChild(wrap);
      function fit() {
        if (!wrap.isConnected) { window.removeEventListener('resize', fit); return; }
        rescueTop(wrap);
      }
      fit(); window.addEventListener('resize', fit);
      var frame = wrap.querySelector('iframe');
      frame.addEventListener('load', function () { var l = wrap.querySelector('.rescue-loading'); if (l) l.remove(); });
      /* ?speed=N (staff and the dev server only) runs the lesson clock faster, for checking */
      var speed = +(new URLSearchParams(location.search).get('speed') || 0), q = speed > 1 && (s.staff || /^localhost$|^127\./.test(location.hostname)) ? '?speed=' + speed : '';
      frame.src = App.asset(cfg.page || 'assets/see/hour.html') + q + '#' + encodeURIComponent(JSON.stringify(place));
      var filed = false;
      function onMsg(e) {
        if (!frame.isConnected) { window.removeEventListener('message', onMsg); return; }
        var m = e.data;
        if (e.source !== frame.contentWindow || !m || m.see !== 1) return;
        if (m.type === 'save' && m.save && !ctx.review) {
          draft.see = m.save;
          ctx.saveEvent({ draft: draft });
        } else if (m.type === 'end' && !ctx.review && !filed) {
          filed = true;
          var felt = [].concat(m.felt || []).slice(0, 3).map(function (v) { v = Number(v); return v >= 0 && v <= 2 ? String(v) : '0'; });
          /* V116: "Did you enjoy today?" goes in the self-check's second field as e0 / e1 / e2 (no server change; staff count it, never by name) */
          var joy = Number(m.enjoy), diff = joy >= 0 && joy <= 2 && m.enjoy !== null && m.enjoy !== undefined ? 'e' + joy : '';
          App.submitExit({ answers: [].concat(m.answers || []).slice(0, 5).map(Number), selfEval: { conf: felt.join(''), diff: diff, comment: String(m.comment || '').trim().slice(0, SE_COMMENT_MAX) } }, function () {});
        } else if (m.type === 'done') {
          window.removeEventListener('message', onMsg);
          ctx.next();
        }
      }
      window.addEventListener('message', onMsg);
    }
  };

  /* V117 (J1 L7): one engine for every lesson page built on the kit shell (assets/<name>/hour.html).
     Same talk as the see engine, with three changes: the page comes from config.page (no default),
     her place is kept in draft[config.key], and a message counts only when it says { hour: 1, lesson: config.lesson }. */
  Engines.hour = {
    mount: function (host, chunk, ctx) {
      var cfg = chunk.config || {}, s = App.state, key = cfg.key;
      var draft = s.draft = s.draft || {};
      var who = 0, id = String(s.email || s.name || 'me');
      for (var i = 0; i < id.length; i++) who = (who * 31 + id.charCodeAt(i)) >>> 0;
      var place = { who: who.toString(36), words: cfg.words || {} };
      if (cfg.first) place.first = 1;
      if (draft[key]) place.saved = JSON.parse(JSON.stringify(draft[key]));
      var rst = Number((s.resets || {})[String((ctx.lessonEntry || {}).num)] || 0);
      if (rst) place.reset = 1767225600000 + rst * 60000;
      var wrap = el('<div class="rescue-wrap"><p class="rescue-loading">' + esc(cfg.loading || '') + '</p>' +
        '<iframe class="rescue-frame see-frame" title="' + esc(chunk.title || 'The lesson') + '" allow="autoplay"></iframe></div>');
      host.appendChild(wrap);
      function fit() {
        if (!wrap.isConnected) { window.removeEventListener('resize', fit); return; }
        rescueTop(wrap);
      }
      fit(); window.addEventListener('resize', fit);
      var frame = wrap.querySelector('iframe');
      /* cfg.again (31 Dec 2026): on the live site GitHub once sent its own "bad day" page in place of the lesson, and nothing asked again.
         A lesson with this setting says { type: 'here' } when it has opened. Not heard 2 seconds after a load: ask again by itself, five times,
         with "Opening the lesson." showing. After that she gets a button with the words in cfg.again. */
      var again = cfg.again, tries = 0, timer = 0, note = wrap.querySelector('.rescue-loading');
      if (again) frame.style.visibility = 'hidden';
      function here() { clearTimeout(timer); again = ''; if (note) note.remove(); frame.style.visibility = ''; }
      function reopen() { frame.src = url.replace('#', (q ? '&' : '?') + 'again=' + (++tries) + '#') + encodeURIComponent(JSON.stringify(place)); }
      function notHere() {
        if (!again || !frame.isConnected) return;
        if (tries % 6 < 5) return reopen();
        note.innerHTML = '<button type="button" class="primary-btn">' + esc(cfg.again) + '</button>';
        note.firstChild.onclick = function () { note.textContent = cfg.loading || ''; reopen(); };
      }
      frame.addEventListener('load', function () { if (!cfg.again) { if (note) note.remove(); } else if (again) { clearTimeout(timer); timer = setTimeout(notHere, 2000); } });
      var speed = +(new URLSearchParams(location.search).get('speed') || 0), q = speed > 1 && (s.staff || /^localhost$|^127\./.test(location.hostname)) ? '?speed=' + speed : '';
      var url = App.asset(cfg.page) + q + '#', opened = false;
      function openPage() { if (opened) return; opened = true; frame.src = url + encodeURIComponent(JSON.stringify(place)); }
      if (!cfg.carry) openPage();
      else {   // something the pupil made in an earlier lesson comes with her: J3 L11 uses her Lesson 10 stories. No answer in 4 seconds, or none saved: the page opens without it.
        setTimeout(openPage, 4000);
        App.call('loadDraft', { lessonNum: String(cfg.carry.lesson) }).then(function (r) {
          var d = r && r.ok && r.draft && r.draft[cfg.carry.key];
          if (d && d[cfg.carry.field]) place.carry = d[cfg.carry.field];
          openPage();
        }, openPage);
      }
      var filed = false;
      /* one more try 6 seconds later if the first is lost. Her own copy is safe in her saved place either way. */
      function sendFilm(film, again) {
        function lost() { if (again) setTimeout(function () { sendFilm(film, 0); }, 6000); }
        ctx.call('filmPut', { lessonId: ctx.lesson.id, film: film }).then(function (r) { if (!r || (!r.ok && r.error === 'busy')) lost(); }, lost);
      }
      function onMsg(e) {
        if (!frame.isConnected) { window.removeEventListener('message', onMsg); return; }
        var m = e.data;
        if (e.source !== frame.contentWindow || !m || m.hour !== 1 || m.lesson !== cfg.lesson) return;
        if (m.type === 'here') {
          here();
        } else if (m.type === 'save' && m.save && !ctx.review) {
          draft[key] = m.save;
          ctx.saveEvent({ draft: draft });
        } else if (m.type === 'film' && cfg.film && !ctx.review && typeof m.film === 'string' && m.film.length <= 1000) {
          sendFilm(m.film, 1);   // J3 L12: her finished film, for her teacher to play from the Live tab
        } else if (m.type === 'end' && !ctx.review && !filed) {
          filed = true;
          var felt = [].concat(m.felt || []).slice(0, 3).map(function (v) { v = Number(v); return v >= 0 && v <= 2 ? String(v) : '0'; });
          var joy = Number(m.enjoy), diff = joy >= 0 && joy <= 2 && m.enjoy !== null && m.enjoy !== undefined ? 'e' + joy : '';
          App.submitExit({ answers: [].concat(m.answers || []).slice(0, 5).map(Number), selfEval: { conf: felt.join(''), diff: diff, comment: String(m.comment || '').trim().slice(0, SE_COMMENT_MAX) } }, function () {});
        } else if (m.type === 'done') {
          window.removeEventListener('message', onMsg);
          ctx.next();
        }
      }
      window.addEventListener('message', onMsg);
    }
  };

})(window);
