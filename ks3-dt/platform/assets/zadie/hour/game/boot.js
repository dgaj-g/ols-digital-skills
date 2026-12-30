/* boot.js: starts one part at a time for the lesson, or by itself with ?at= */
const PARTS={edge,bridge,run,hide,questions:bubbles,peek,rubber,mine,two},ORDER=Object.keys(PARTS);
if(window.XPARTS)Object.assign(PARTS,XPARTS);
function wipe(){for(const q of ['#shelf','#tools','#strip','#tabs','#end','#clk','#job'])$(q).replaceChildren();$('#tabs').hidden=true;$('#top').hidden=$('#bot').hidden=false;$('#bot').className='';$('#card').classList.remove('on');document.querySelectorAll('.new,.beak,.ghost').forEach(e=>e.remove());$('#ttl').textContent='Zadie Never Looks Down';go('');SEL=null;OPEN=[];TOOLS=[];onChange=()=>{};UI.panels=[];UI.cur=null;UI.score=0;UI.lay=null;$('#strip').className='';UNDO={go(){},n:()=>0};window.onCur=window.onBoom=null;HINT=null;FOLLOW=0;delete $('#shelf').dataset.tab}
window.PART='';
window.Play=async function(part,g){g=g||{};wipe();window.PART=part;const o={};await PARTS[part](o,g);window.PART='';window.OUTP=o;if(window.HOST)HOST.done(JSON.parse(JSON.stringify(o)));return o};
(async()=>{await Promise.all(['20px Bang','20px Com'].map(f=>document.fonts.load(f)));window.READY=1;const m=/^#film=(.*)$/.exec(location.hash);if(m){showFilm(decodeURIComponent(m[1]));return}if(window.HOST){HOST.ready();return}
 const at=Q.get('at')||'edge',g={};let i=ORDER.indexOf(at);if(i<0){await Play(PARTS['x-'+at]?'x-'+at:at,g);window.ALLDONE=1;return}for(;i<ORDER.length;i++){Object.assign(g,await Play(ORDER[i],g));if(Q.has('one'))break}window.ALLDONE=1})();
