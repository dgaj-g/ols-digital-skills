/* Query Quest: the gates on the words. Loaded by gates.js once strings.js exists. Each has a control that must fail. */
module.exports = function (X) {
  const gate = X.gate, E = X.E, S = X.S, fs = X.fs, path = X.path, HOUR = X.HOUR;

  // W1 every number in the words comes from the rules
  { const ALLOW = [[/^end\.qs\./, [12, 13, 14]], [/^x\.l2$/, [2]]];
    const chk = (T, D) => { const f = []; (function w(o, p) { if (typeof o === 'string') { const m = o.replace(/\{[a-z0-9]+\}/gi, '').match(/\d[\d,]*/g); if (m && !/^data\./.test(p)) m.forEach(n => { const v = +n.replace(/,/g, ''), a = ALLOW.filter(x => x[0].test(p)); if (!a.some(x => x[1].indexOf(v) >= 0)) f.push(p + ': ' + n); }); } else if (o && typeof o === 'object') Object.keys(o).forEach(k => w(o[k], p ? p + '.' + k : k)); })(T, '');
      if (Object.keys(D || {}).length) f.push('a fact with no source'); return f; };
    gate('W1 numbers', chk(S, S.data), chk({ mega: { say: 'Win 3 orders.' } }, {}).concat(chk({}, { cd: 1 })), 'every figure in the words is filled in from the rules'); }

  // W2 the words: plain, short, UK, click not tap
  { const BAN = /\b(tap|tapping|trackpad|laptop|touch|swipe|your teacher will|awesome|click here|color|center|gray)\b/i, COLOURBTN = /\b(green|yellow|amber|red|blue|white|pink) (button|box)\b/i;
    const wc = t => t.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length, sents = t => t.split(/(?<=[.?!])\s+/);
    const LABEL = /aria|tag|^words\.|title|^data\.|chips|feltOpts|\.options\.|\.tiles\.\d+\.t$|^(f|v|tk|b)\.|\.opts\.|\.t\.|Btn$|^(next|start|helpBtn|helpBack|endBtn|key2)$|\.(goal|prize|silver|gold|goldTent|goldGoes|bronze|star|starTurn|all|wins|name)$/i;
    const chk = T => { const f = []; let lists = 0; (function w(o, p) { const parts = p.split('.'), last = parts[parts.length - 1];
        if (Array.isArray(o) && parts.indexOf('help') >= 0 && o.every(x => typeof x === 'string')) { lists++; if (o.length < 1 || o.length > 3) f.push(p + ': ' + o.length + ' help steps'); }
        if (typeof o === 'string') { if (!/^end\.felt\./.test(p)) sents(o).forEach(s => { if (wc(s) > 14) f.push(p + ': sentence of ' + wc(s) + ' words'); }); if (parts.indexOf('help') >= 0 && /^\d+$/.test(last) && wc(o) > 10) f.push(p + ': help step of ' + wc(o) + ' words');
          if (parts.some(x => /^job$/i.test(x)) && wc(o) > 11) f.push(p + ': job line of ' + wc(o) + ' words'); if (BAN.test(o)) f.push(p + ': banned word'); if (COLOURBTN.test(o)) f.push(p + ': a button named by colour'); if (/ {2}|^ | $/.test(o) && p !== 'jobLead') f.push(p + ': stray space');
          if (wc(o) > 5 && !/[.?!"…:]$/.test(o) && !LABEL.test(p)) f.push(p + ': no full stop'); }
        else if (o && typeof o === 'object') Object.keys(o).forEach(k => w(o[k], p ? p + '.' + k : k)); })(T, ''); chk.lists = lists; return f; };
    const f = chk(S), n = chk.lists; gate('W2 words', f, chk({ a: { say: 'This one sentence has far too many words in it for any pupil to read at all.', help: { x: ['Tap the switch.', 'This help step is much too long for a pupil to follow now.'] } } }), n + ' help lists, all of one to three steps; no long sentence, no banned word; job lines of eleven words at most'); }

  // W3 every string is used
  // keys the screens build from a code: each is counted as used only while the line that builds it is still in lesson.js
  const DYN = [[/^(set|fire)(Gold|Storm|StormB)$/, "T.help['set' + kind]"], [/^(set|fire)(Gold|Storm|StormB)$/, "T.help['fire' + kind]"], [/^(me|co)(Dup|Stick|Bust)$/, "T.last[x + 'Dup']"], [/^f[0-4]$/, "T.help['f' + q.form]"], [/^res(Gold|Storm)$/, "T.help['res' + (R.cs.length > 1 ? 'Storm' : kind)]"], [/^(lit|lost)$/, "T.help[ph]"]];
  { const code = ['lesson.js', 'shell.js', 'engine.js'].map(n => { try { return fs.readFileSync(path.join(HOUR, n), 'utf8'); } catch (e) { return ''; } }).join('\n'), own = fs.readFileSync(path.join(HOUR, 'strings.js'), 'utf8');
    const chk = T => { const f = [], seen = {}; (function w(o, p) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(k => { if (!seen[k]) { seen[k] = 1; const re = new RegExp("\\.\\s*" + k + "\\b|'" + k + "'|\\[" + k + "\\]"); if (!/^\d+$/.test(k) && !re.test(code) && own.indexOf("'" + k + "'") < 0 && !DYN.some(d => d[0].test(k) && code.indexOf(d[1]) >= 0)) f.push(p + '.' + k); } w(o[k], p + '.' + k); }); else if (Array.isArray(o)) o.forEach((x, i) => w(x, p + '.' + i)); })(T, 'S'); return f; };
    if (fs.existsSync(path.join(HOUR, 'lesson.js'))) gate('W3 every string used', chk(S), chk({ noSuchStringKey: 'x' }), 'no word is left unused'); }

  // W4 the end questions
  { const chk = Q => { const f = []; if (Q.qs.length !== 5) f.push('not five questions'); Q.qs.forEach((q, i) => { if (q.options.length !== 4 || new Set(q.options).size !== 4) f.push('question ' + (i + 1) + ' options'); if (!q.explain) f.push('question ' + (i + 1) + ' has no explanation'); }); if ((Q.felt || []).length !== 3) f.push('not three felt lines'); if ((Q.feltOpts || []).length !== 3) f.push('felt options'); return f; };
    gate('W4 end questions', chk(S.end), chk({ qs: S.end.qs.slice(1), felt: [], feltOpts: [] }), 'five questions, four options each, three felt lines'); }

  // W5 the end questions are true of the real field: each right answer checked by the rules
  { const P = E.people(), c = E.c, n = q => E.count(q, P);
    const chk = Q => { const f = [];
      const q1 = [[c('age', '>', 13)], [c('day', '=', 'sun', null, true)]], want = P.filter(p => p.age > 13 && p.day !== 'sun').length;
      if (n(q1) !== want || Q.qs[0].options[0] !== 'Age > 13 AND NOT Day = Sunday') f.push('question 1');
      if (n([[c('day', '=', 'sat')], [c('camp', '=', 'yes')]]) > n([[c('day', '=', 'sat')]]) || !/same tickets or fewer/.test(Q.qs[1].options[0])) f.push('question 2');
      if (JSON.stringify([11, 12, 13, 14, 15].filter(a => E.match(c('age', 'BETWEEN', 12, 14), { age: a }))) !== '[12,13,14]' || Q.qs[2].options[0] !== '12, 13 and 14') f.push('question 3');
      if (n([[c('day', '=', 'fri')], [c('day', '=', 'sat')]]) !== 0 || !/Loosen/.test(Q.qs[3].options[0])) f.push('question 4');
      if (n([[c('day', '=', 'fri'), c('day', '=', 'sat')]]) !== E.DAYN.fri + E.DAYN.sat || !/Every Friday ticket and every Saturday ticket/.test(Q.qs[4].options[0])) f.push('question 5');
      return f; };
    const bad = JSON.parse(JSON.stringify(S.end)); bad.qs[2].options[0] = '13 only';
    gate('W5 end questions are true', chk(S.end), chk(bad), 'each right answer is what the rules give on the real field'); }

  // W6 every code the rules use has its words, with its fills
  { const chk = T => { const f = [], P = E.people(), fill = (t, k) => t.indexOf('{' + k + '}') >= 0;
      E.ORDER.forEach(k => { if (!T.f[k]) f.push('no field name ' + k); E.FIELDS[k].vals.forEach(v => { if (typeof v === 'string' && !T.v[v]) f.push('no value name ' + v); }); });
      ['fri', 'sat', 'sun', 'ivy', 'larks', 'moss'].forEach(k => { if (!T.tk[k]) f.push('no ticket word ' + k); });
      E.KINDS.forEach(k => { const t = T.race.orders[k]; if (!t) { f.push('no order words for ' + k); return; } for (let s = 0; s < 40; s++) { const o = E.raceOrder('mega', 'w6' + s, s % 5), o2 = o.k === k ? o : null; if (o2) Object.keys(o2.f).forEach(x => { if (!fill(t, x)) f.push(k + ' order leaves out {' + x + '}'); }); } (t.match(/\{([a-z0-9]+)\}/g) || []).forEach(m => { if (['{day}', '{day2}', '{act}', '{act2}', '{v}', '{v2}'].indexOf(m) < 0) f.push(k + ' has a strange fill ' + m); }); });
      E.FAULTS.forEach(k => { if (!T.fix.fault[k]) f.push('no fault words for ' + k); });
      Object.keys(T.fix.fault).forEach(k => { if (E.FAULTS.indexOf(k) < 0) f.push('fault words with no fault: ' + k); });
      Object.keys(T.race.orders).forEach(k => { if (E.KINDS.indexOf(k) < 0) f.push('order words with no order: ' + k); });
      E.XIDS.forEach(id => { if (!T.x.tiles.some(t => t.id === id)) f.push('no tile for ' + id); if (!T[id] || !T[id].kick) f.push('no words for ' + id); });
      if (T.x.tiles.length !== E.XIDS.length) f.push('tile count'); T.x.tiles.forEach(t => { if (t.d.split(/\s+/).length > 7) f.push('tile line too long: ' + t.id); });
      E.QKINDS.forEach(k => { if (!T[k] || !T[k].job || !T[k].job.play || !T[k].help || !T[k].help.ready) f.push('quick-fire words for ' + k); });
      [0, 1, 2, 3, 4].forEach(i => { if (!T.count.help['f' + i]) f.push('no count help for form ' + i); });
      ['none', 'many', 'few', 'mix'].forEach(k => { if (!T.race.fb[k]) f.push('no run words for ' + k); });
      if (T.chips.length !== 7) f.push('chips'); return f; };
    const bad = JSON.parse(JSON.stringify(S)); delete bad.race.orders.notAct; bad.v.moss = '';
    gate('W6 words for every code', chk(S), chk(bad), E.KINDS.length + ' orders, ' + E.FAULTS.length + ' faults, ' + E.XIDS.length + ' games, every field and value named'); }
};
