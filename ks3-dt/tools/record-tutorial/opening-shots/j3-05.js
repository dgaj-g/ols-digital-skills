/* J3 Lesson 5, Bug Bounty: the pictures for the slides. Two robot pupils play the lesson together (the `tag` shots);
   the boat story and the list of extra programs need only one page. The four steps are shown with the lesson's OWN
   worked example, and the fixing screens are taken before anybody chooses a line, so no slide gives an answer away. */
const HOUR = 'platform/assets/twolights/hour.html';
const up = '!document.getElementById("card").classList.contains("show") && document.getElementById("job").textContent.length > 9';
const w = n => `document.getElementById("wstep") && /${n}/i.test(document.getElementById("wstep").innerText)`;
module.exports = { kind: 'page', title: 'Bug Bounty', chunk: 'twolights', url: HOUR + '?room=SOLO{at}&seat=A&mode=solo', ready: 'document.querySelector("button[data-act]")', view: [1060, 640],
  panel: '#app', next: '.nothing', pairUrl: HOUR + '?room={room}&seat={seat}&mode=pair&t=2', pairView: [1180, 680],
  shots: [
    { name: 'boat', cut: [180, 40, 500, 290], before: [['click', 'button[data-act="horn"]'], ['until', '!!document.querySelector("button[data-act=yes]")'], ['click', 'button[data-act="yes"]'], ['until', '!!document.querySelector("button[data-act=pair]")'], ['click', 'button[data-act="pair"]'], ['until', '!!document.querySelector("button[data-act=cold]")'], ['wait', 1500]] },
    { name: 'eg-point', tag: 'w1', until: w('Point'), cut: [234, 25, 712, 450], marks: { step: '#wstep', code: '#wprog .ln:last-child', con: '#wcon', cap: '#wcap' } },
    { name: 'eg-fix', tag: 'w1', until: w('Fix'), settle: 1500, cut: [234, 25, 712, 450], marks: { step: '#wstep', code: '#wprog .ln:last-child' } },
    { name: 'eg-name', tag: 'w1', until: w('Name'), cut: [234, 25, 712, 510], marks: { step: '#wstep', cards: '#wcards' } },
    { name: 'reader', tag: 'ch1-f1-run', seat: 'reader', until: up, px: {job: [10, 170, 1620, 58], steps: [0, 114, 1640, 122], run: [17, 703, 97, 53], late: [1044, 8, 389, 42], pause: [1442, 8, 185, 42], cards: [765, 548, 859, 145], bay: [765, 250, 859, 255]}, marks: { job: '#job', steps: '#steps', run: '#run', late: '#latebtn', pause: '#pausebtn', cards: '#cards', bay: '#bay' } },
    { name: 'bay', tag: 'ch1-f1-run', seat: 'reader', until: up, settle: 1500, part: ['#bay'], pad: 0 },
    { name: 'help', tag: 'ch1-f1-point', seat: 'fixer', part: ['#helprow', '#cards'], pad: 8, marks: { help: '#helpbtn', stuck: '#sigbtn', cards: '#cards' } },
    { name: 'silent', tag: 'r2', seat: 'reader', settle: 6000, cut: [234, 25, 712, 322], marks: { code: '#page .prog' } },
    { name: 'return', tag: 't3', seat: 'reader', settle: 6000, cut: [234, 25, 712, 420], marks: { code: '#page .prog .ln[data-n="2"]' } },
    { name: 'night', tag: 'ch4-f5-run', seat: 'reader', until: up, settle: 6500, marks: { job: '#job' } },
    { name: 'extras', cut: [175, 25, 700, 320], url: HOUR + '#' + encodeURIComponent(JSON.stringify({ stage: 'extras', finish: 'Is the hour nearly up? Click here to finish the lesson.' })), ready: 'document.querySelector(".xlist")', marks: { list: '.xlist', finish: 'button[data-act="home"]' } },
  ] };
