/* J3 Lesson 4, The Rescue: the pictures for the slides. The start and the first typing screen come from the real start
   (the button, then the film). The later screens are opened with the test page that jumps to a step. */
const JUMP = 'probes/rescue/hour.html?h={at}&hfresh&mute&hspeed=1', REAL = 'platform/assets/rescue/hour.html';
const JOB = '#hcard', FN = '#hfn';
module.exports = { kind: 'page', title: 'The Rescue', chunk: 'rescue', url: JUMP, ready: 'document.readyState === "complete" && (document.getElementById("hcard"))', view: [860, 520],
  panel: 'body', next: '.nothing',
  shots: [
    { name: 'call', url: REAL, until: 'Someone needs your help', view: [1100, 640], cut: [180, 110, 740, 420], marks: { answer: '#answer' } },
    { name: 'pair', url: REAL, before: [['click', '#answer'], ['until', 'document.getElementById("cap").innerText.includes("stop shaking") && +getComputedStyle(document.getElementById("cap")).opacity > .9'], ['until', '+getComputedStyle(document.getElementById("cap")).opacity < .05'], ['wait', 300]] },
    { name: 'typing', url: REAL, before: [['click', '#answer'], ['until', 'document.getElementById("ch").innerText.includes("Type these 4 lines") && +getComputedStyle(document.getElementById("card")).opacity > .95'], ['wait', 900], ['type', '#inp', 'print("un']], px: {lines: [1205, 300, 372, 222], box: [1205, 550, 372, 66], timer: [1205, 696, 372, 70]}, marks: { lines: '#four', box: '#inp', timer: '#timer' } },
    { name: 'gap', at: 'r_call2', before: [['until', 'document.getElementById("hcard").innerText.includes("cross")'], ['wait', 2500]], px: {fn: [66, 68, 318, 212], job: [1170, 329, 443, 333]}, marks: { fn: FN, job: JOB } },
    { name: 'lane', at: 'l_plan', before: [['until', 'document.getElementById("hcard").innerText.includes("5 times")'], ['wait', 1500]], marks: { fn: FN, job: JOB, run: '#hrun' } },
    { name: 'door', at: 'd_def', before: [['until', 'document.getElementById("hcard").innerText.includes("def line")'], ['wait', 1500]], marks: { fn: FN, job: JOB } },
    { name: 'loop', at: 'd_loop', before: [['until', 'document.getElementById("hcard").innerText.includes("loop")'], ['wait', 1500]], marks: { fn: FN, job: JOB, run: '#hrun' } },
  ] };
