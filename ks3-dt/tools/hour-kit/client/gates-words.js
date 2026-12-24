/* Client Files: the gates on the words. Loaded by gates.js once strings.js exists. Each has a control that must fail. */
module.exports = function (gate, E) {
  const fs = require('fs'), path = require('path'), HOUR = path.join(__dirname, '..', '..', '..', 'platform', 'assets', 'client', 'hour');
  const S = require('../../../platform/assets/client/hour/strings.js').STRINGS;

  // W1 no figure is typed into the words: every number is filled in from the rules
  { const chk = T => { const f = []; (function w(o, p) { if (typeof o === 'string') { const m = o.replace(/\{[a-z0-9]+\}/gi, '').match(/\d[\d,]*/g); if (m) f.push(p + ': ' + m[0]); } else if (o && typeof o === 'object') Object.keys(o).forEach(k => w(o[k], p ? p + '.' + k : k)); })(T, ''); return f; };
    gate('W1 numbers', chk(S), chk({ lots: { say: 'You have 200 pounds.' } }), 'no figure is typed into the words; each is filled in from the rules'); }

  // W2 the words: plain, short, UK, click not tap
  { const BAN = /\b(tap|tapping|trackpad|laptop|touch|swipe|your teacher will|awesome|click here|color|center|gray)\b/i, COLOURBTN = /\b(green|yellow|amber|red|blue|white|pink|teal) (button|box)\b/i;
    const wc = t => t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length, sents = t => t.split(/(?<=[.?!])\s+/);
    const LABEL = /aria|tag|^words\.|title|chips|feltOpts|\.options\.|\.tiles\.\d+\.t$|^(f|m)\.|^st\.(who|wants|why)\.|^out\.lines\.|^x\.(silver|gold)\.|Btn$|^(next|start|helpBtn|helpBack|endBtn)$|\.(goal|prize|bronze|all|brief|clash|file|res)$/i;
    const chk = T => { const f = []; let lists = 0; (function w(o, p) { const parts = p.split('.'), last = parts[parts.length - 1];
        if (Array.isArray(o) && (parts.indexOf('help') >= 0 || /help/i.test(last)) && o.every(x => typeof x === 'string')) { lists++; if (o.length < 1 || o.length > 3) f.push(p + ': ' + o.length + ' help steps'); }
        if (typeof o === 'string') { if (!/^end\.felt\./.test(p)) sents(o).forEach(s => { if (wc(s) > 14) f.push(p + ': sentence of ' + wc(s) + ' words'); }); if ((parts.indexOf('help') >= 0 || parts.some(x => /help$/i.test(x))) && /^\d+$/.test(last) && wc(o) > 10) f.push(p + ': help step of ' + wc(o) + ' words');
          if (parts.some(x => /job/i.test(x)) && wc(o) > 11) f.push(p + ': job line of ' + wc(o) + ' words'); if (BAN.test(o)) f.push(p + ': banned word'); if (COLOURBTN.test(o)) f.push(p + ': a button named by colour'); if (/ {2}|^ | $/.test(o) && p !== 'jobLead') f.push(p + ': stray space');
          if (/[’‘]/.test(o)) f.push(p + ': curly apostrophe');
          if (wc(o) > 5 && !/[.?!"”…:]$/.test(o) && !LABEL.test(p)) f.push(p + ': no full stop'); }
        else if (o && typeof o === 'object') Object.keys(o).forEach(k => w(o[k], p ? p + '.' + k : k)); })(T, ''); chk.lists = lists; return f; };
    const f = chk(S), n = chk.lists; gate('W2 words', f, chk({ a: { say: 'This one sentence has far too many words in it for any pupil to read at all.', help: { x: ['Tap the switch.', 'This help step is much too long for a pupil to follow now.'] } } }), n + ' help lists, all of one to three steps; no long sentence, no banned word; job lines of eleven words at most'); }

  // W3 every string is used (keys the screens build from a code are listed with the line that builds them)
  const DYN = [[/^(bug|dbl|fix|steal|swap)E$/, "T[c + 'E']"], [/^(ring|give|build)P$/, "n[0] + 'P'"]];
  { const code = ['lesson.js', 'shell.js', 'engine.js'].map(n => { try { return fs.readFileSync(path.join(HOUR, n), 'utf8'); } catch (e) { return ''; } }).join('\n'), own = fs.readFileSync(path.join(HOUR, 'strings.js'), 'utf8');
    const chk = T => { const f = [], seen = {}; (function w(o, p) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (!seen[k]) { seen[k] = 1; const re = new RegExp("\\.\\s*" + k + "\\b|'" + k + "'|\\[" + k + "\\]"); if (!/^\d+$/.test(k) && !re.test(code) && own.indexOf("'" + k + "'") < 0 && !DYN.some(d => d[0].test(k) && code.indexOf(d[1]) >= 0)) f.push(p + '.' + k); } w(o[k], p + '.' + k); }); else if (Array.isArray(o)) o.forEach((x, i) => w(x, p + '.' + i)); })(T, 'S'); return f; };
    if (fs.existsSync(path.join(HOUR, 'lesson.js'))) gate('W3 every string used', chk(S), chk({ noSuchStringKey: 'x' }), 'no word is left unused'); }

  // W4 the end questions
  { const chk = Q => { const f = []; if (Q.qs.length !== 5) f.push('not five questions'); Q.qs.forEach((q, i) => { if (q.options.length !== 4 || new Set(q.options).size !== 4) f.push('question ' + (i + 1) + ' options'); if (!q.explain) f.push('question ' + (i + 1) + ' has no explanation'); const w = q.options.map(o => o.length); if (w[0] > Math.max(w[1], w[2], w[3])) f.push('question ' + (i + 1) + ': the right answer is the longest'); }); if ((Q.felt || []).length !== 3) f.push('not three felt lines'); if ((Q.feltOpts || []).length !== 3) f.push('felt options'); return f; };
    gate('W4 end questions', chk(S.end), chk({ qs: S.end.qs.slice(1), felt: [], feltOpts: [] }), 'five questions, four options each, the right answer never the longest, three felt lines'); }

  // W5 the end questions are true of the lesson's own rules
  { const chk = Q => { const f = [], o = i => Q.qs[i].options[0];
      if (E.built({ who: 'member', want: 'logo', why: 'modern' }).fault !== 'want' || o(0) !== 'A want.') f.push('question 1');
      if (!E.built({ who: 'member', want: 'away', why: 'wait' }).ok || E.built({ who: 'studio', want: 'away', why: 'modern' }).ok || !/^As a member, I want match news, so that I never travel/.test(o(1))) f.push('question 2');
      if (!/car park/.test(S.snap.noise[0]) || S.snap.noise.length !== E.SNAP.noise || E.raceKind('n0') !== 'junk' || !/Set it aside/.test(o(2))) f.push('question 3');
      if (E.raceKind('a:phone:0') !== 'clash' || !/Ask the client/.test(o(3))) f.push('question 4');
      if (E.NOPHONE !== 4 || E.users(['nightTxt']) <= E.users(['nightApp']) || E.built({ who: 'nophone', want: 'night', why: 'right' }).via !== 'text' || !/text/.test(o(4))) f.push('question 5');
      return f; };
    const bad = JSON.parse(JSON.stringify(S.end)); bad.qs[4].options[0] = 'Nothing changes.';
    gate('W5 end questions are true', chk(S.end), chk(bad), 'each right answer is what the rules of the games give'); }

  // W6 every code the rules use has its words, with its fills
  { const FAULTS = ['empty', 'builder', 'never', 'want', 'noreason', 'wrongreason', 'notext', 'again'], KICK = { rush: 'week' };
    const chk = T => { const f = [], has = (o, k, what) => { if (!o || !o[k]) f.push('no ' + what + ' for ' + k); };
      if (T.m.name.length !== E.M.length || T.m.face.length !== E.M.length || new Set(T.m.name).size !== E.M.length || new Set(T.m.face).size !== E.M.length) f.push('member names or faces');
      Object.keys(E.F).forEach(k => has(T.f, k, 'feature name')); E.NEEDS.forEach(k => { has(T.m.need, k, 'need label'); has(T.m.needTo, k, 'need words'); });
      E.WHO.forEach(k => has(T.st.who, k, 'who tile')); E.WANT.forEach(k => has(T.st.wants, k, 'want tile')); E.WHY.forEach(k => has(T.st.why, k, 'why tile')); FAULTS.forEach(k => has(T.st.fault, k, 'fault line'));
      const asks = E.asks().map(a => a.m + a.need); asks.forEach(k => has(T.ask, k, 'ask line')); Object.keys(T.ask).forEach(k => { if (asks.indexOf(k) < 0) f.push('ask line nobody says: ' + k); });
      E.REAL.concat(E.FAD).forEach(k => has(T.hook.note, k, 'desk note')); E.FAD.forEach(k => has(T.week.fad, k, "Gerry's call"));
      E.SNAP.pool.forEach(k => { if (!T.snap.a[k] || T.snap.a[k].length !== 2) f.push('no clash pair for ' + k); has(T.snap.ans, k, "Gerry's answer"); has(T.snap.fix, k, 'pinned note'); has(T.snap.built, k, 'Glint line'); });
      Object.keys(T.snap.a).forEach(k => { if (E.SNAP.pool.indexOf(k) < 0) f.push('clash words with no clash: ' + k); });
      E.SNAP.safe.forEach(k => { if (!T.snap.safe[k] || T.snap.safe[k].length !== 2) f.push('no safe pair for ' + k); }); if (T.snap.noise.length !== E.SNAP.noise) f.push('beside-the-point notes: ' + T.snap.noise.length);
      const notes = []; Object.keys(T.snap.a).forEach(k => notes.push.apply(notes, T.snap.a[k])); Object.keys(T.snap.safe).forEach(k => notes.push.apply(notes, T.snap.safe[k])); notes.push.apply(notes, T.snap.noise); if (new Set(notes).size !== notes.length) f.push('two notes with the same words');
      notes.forEach(n => { if (n.split(/\s+/).length > 10) f.push('note too long: ' + n); });
      if (T.why.lad.length !== E.LAD.length) f.push('ladders'); E.LAD.forEach((L, i) => { const a = T.why.lad[i] || []; if (a.length !== L.d + 1) f.push('ladder ' + i + ' has ' + a.length + ' lines'); if (!!L.tx !== /no smartphone/.test(a[a.length - 1] || '')) f.push('ladder ' + i + ': smartphone line'); if (!!L.tx !== !E.M[L.m].phone) f.push('ladder ' + i + ': wrong member'); });
      E.XIDS.forEach(id => { if (!T.x.tiles.some(t => t.id === id)) f.push('no tile for ' + id); const s = T[KICK[id] || id]; if (!s || !(s.kick || (s.say && s.tw && s.tw.length === 6))) f.push('no words for ' + id); has(T.x.silver, id, 'silver line'); has(T.x.gold, id, 'gold line'); });
      if (T.x.tiles.length !== E.XIDS.length) f.push('tile count'); T.x.tiles.forEach(t => { if (t.d.split(/\s+/).length > 7) f.push('tile line too long: ' + t.id); });
      if (T.chips.length !== 7) f.push('chips'); if (!/^Nine /.test(T.out.say) || E.XIDS.length !== 9) f.push('the count of games in the results line'); return f; };
    const bad = JSON.parse(JSON.stringify(S)); delete bad.snap.ans.phone; bad.why.lad[0].pop(); delete bad.ask['9subs'];
    gate('W6 words for every code', chk(S), chk(bad), E.M.length + ' members, ' + Object.keys(E.F).length + ' things to build, ' + E.SNAP.pool.length + ' clashes, ' + E.LAD.length + ' ladders, ' + E.XIDS.length + ' games: all named'); }
};
