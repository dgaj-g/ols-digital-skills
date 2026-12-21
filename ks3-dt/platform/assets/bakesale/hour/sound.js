/* Browser-made sounds, no files: a click for a switch, a ding for right, a thud for wrong, a clunk for a lock that opens, a buzz when time is lost, a fanfare at the end.
   Every sound has a twin on the screen (the lamp, the right or wrong line, the open door), so a silent PC loses nothing. */
(function (g) {
  var ctx = null, on = true; function ac() { if (!ctx) { try { ctx = new (g.AudioContext || g.webkitAudioContext)(); } catch (e) { ctx = null; } } return ctx; }
  function tone(f, t, type, gain, when) { if (!on) return; var c = ac(); if (!c) return; try { var o = c.createOscillator(), v = c.createGain(), s = c.currentTime + (when || 0); o.type = type || 'sine'; o.frequency.value = f; v.gain.setValueAtTime(gain || 0.08, s); v.gain.exponentialRampToValueAtTime(0.0001, s + t); o.connect(v); v.connect(c.destination); o.start(s); o.stop(s + t + 0.02); } catch (e) {} }
  g.Sound = {
    toggle: function () { on = !on; return on; }, isOn: function () { return on; },
    on: function () { tone(880, 0.06, 'triangle', 0.05); }, off: function () { tone(440, 0.06, 'triangle', 0.04); },
    ding: function () { tone(660, 0.25, 'sine', 0.07); tone(990, 0.35, 'sine', 0.05, 0.08); },
    thud: function () { tone(140, 0.22, 'triangle', 0.09); tone(90, 0.3, 'triangle', 0.06, 0.05); },
    buzz: function () { tone(90, 0.18, 'square', 0.05); tone(90, 0.18, 'square', 0.05, 0.25); },
    clunk: function () { tone(180, 0.12, 'square', 0.05); tone(120, 0.25, 'triangle', 0.08, 0.1); tone(784, 0.3, 'sine', 0.05, 0.3); tone(1047, 0.4, 'sine', 0.05, 0.42); },
    tick: function () { tone(1200, 0.03, 'square', 0.02); },
    fanfare: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.3, 'sine', 0.06, i * 0.12); }); }
  };
})(window);
