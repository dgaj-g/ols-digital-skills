/* A flower of 36 squares beside its 36 numbers: the idea of the lesson, in a picture the lesson never uses. */
const P = ['002200', '021120', '021120', '002200', '033030', '003300'], C = ['#3E7FD6', '#F6CE3E', '#E2453C', '#2FA35B'], N = ['Blue', 'Yellow', 'Red', 'Green'];
const grid = (id, f) => '<div id="' + id + '" style="display:grid;grid-template-columns:repeat(6,44px);gap:3px">' + P.join('').split('').map(f).join('') + '</div>';
module.exports = [{ name: 'open-flower', w: 900, h: 300, says: 'a small picture beside the numbers a computer would store for it', marks: { sheet: '#s', picture: '#g', key: '#k', one: '#g div:nth-child(27)' },
  html: '<body style="background:#12272E;color:#fff;display:flex;align-items:center;justify-content:center;gap:46px">' +
    grid('s', n => '<div style="height:44px;border:2px solid #4B6A73;border-radius:5px;display:grid;place-items:center;font:800 21px Nunito,Arial">' + n + '</div>') +
    grid('g', n => '<div style="height:44px;background:' + C[n] + '"></div>') +
    '<div id="k" style="display:grid;gap:14px;font:800 21px Nunito,Arial;padding:10px">' + N.map((n, i) => '<div style="display:flex;gap:12px;align-items:center"><i style="width:30px;height:30px;background:' + C[i] + '"></i>' + i + ' &nbsp;' + n + '</div>').join('') + '</div></body>' }];
