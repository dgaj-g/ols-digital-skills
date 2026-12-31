/* One sound as a wave, the dots a computer measures, and the numbers it keeps: the idea of the lesson in one picture. */
const N = [5, 8, 9, 8, 5, 2, 1, 2, 5, 8, 9, 8, 5], X = i => 40 + i * 65, Y = v => 196 - v * 19;
let d = ''; for (let i = 0; i <= 240; i++) { const t = i / 20; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(5 + 4.05 * Math.sin(t * Math.PI / 4)).toFixed(1); }
module.exports = [{ name: 'open-wave', w: 860, h: 262, says: 'a sound as a wave, with a dot at each measurement and its number below', marks: { line: '#w', dots: '.d', nums: '#n' },
  html: '<body style="background:#fff;color:#1B2456"><svg width="860" height="262" viewBox="0 0 860 262">' + N.map((v, i) => '<line x1="' + X(i) + '" x2="' + X(i) + '" y1="' + Y(v) + '" y2="216" stroke="#B9C6E6" stroke-width="2"/>').join('') +
    '<path id="w" d="' + d + '" fill="none" stroke="#2F6BFF" stroke-width="5"/>' + N.map((v, i) => '<circle class="d" cx="' + X(i) + '" cy="' + Y(v) + '" r="8" fill="#F08A1C" stroke="#1B2456" stroke-width="2"/>').join('') +
    '<g id="n">' + N.map((v, i) => '<rect x="' + (X(i) - 21) + '" y="216" width="42" height="36" rx="7" fill="#FFF3C9" stroke="#1B2456" stroke-width="2"/><text x="' + X(i) + '" y="242" text-anchor="middle" font-family="Nunito,Arial" font-weight="800" font-size="23" fill="#1B2456">' + v + '</text>').join('') + '</g></svg></body>' }];
