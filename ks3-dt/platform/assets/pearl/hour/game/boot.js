/* boot.js: opens one part at a time for the lesson page, hands back what she made, and runs the whole game by itself when there is no lesson page round it. */
var view_=Toy.view,NEAR=0;Toy.view=function(n,s){NEAR=n==='near'||n==='pearl';$('job').className=NEAR?'rt':'mid';return view_(n,s);};function mx(w){return NEAR?970-w/2:683-w/2;}
function turn(f){watching().forEach(function(p,j){if(!f||f(p,j))p.ry=0;});}
var ORDER=['start','street','chop','dare','scary','beat','words','mine','poster','duel','trailer'],XS=['beat','dare','scary','duel','trailer'],KEEP=['star','riff','caps','scaryLine','scaryName','studio','trailer'];
/* a clean street: nothing of the last part may stay on */
function blank(){WAITS=[];clockOff();act=null;S.auto=S.endRun=null;hide();help(null);job('');$('row').innerHTML='';$('x').innerHTML='';tiles(null);$('card').style.display='none';Street.clear();Street.brain=null;Street.off=null;Music.stop();clearInterval(megaAd.i);Toy.pearl.words(null);Toy.pearl.grade(null);Toy.mega.words(null);if(Toy.night)Toy.night(0);}
/* a part tried by itself still needs what the parts before it made */
function stock(){S.studio=S.studio||'Night Owl Films';S.riff=S.riff&&S.riff.length?S.riff:[0,4,8,12].map(function(i,n){return{i:i,l:n%2};}).concat([{i:6,l:2},{i:14,l:3}]);S.caps=S.caps||[['goose','I asked for chips!'],['launch','Next stop, the moon!']];S.scaryLine=S.scaryLine||['wood','lost','foot','face'];S.scaryName=S.scaryName||'It Is Behind You';}
window.Play=async function(p,d){d=JSON.parse(JSON.stringify(d||{}));var x=p.replace(/^x-/,''),ex=x!==p,b=d.x||{};delete d.x;Object.assign(S,d);S.star=S.star||{};S.lv={};Object.keys(b).forEach(function(k){S.lv[k]=b[k];});S.st=p;S.done=0;S.now=0;blank();if(p!=='start')stock();await SC[ex?'x'+x:x]();
 var o={};if(ex)o.score=S.now||0;(ex?['star']:KEEP).forEach(function(k){if(S[k]!=null)o[k]=S[k];});if(p==='trailer')o.share=packFilm(S.trailer);blank();S.done=1;o=JSON.parse(JSON.stringify(o));if(HOST)HOST.done(o);return o;};
window.J3={probe:function(){return{st:S.st,done:S.done,live:LIVE(),help:!!$('help').offsetParent,job:$('job').innerText};},S:S,ORDER:ORDER,XS:XS,HOST:HOST};
(async function(){if(document.readyState!=='complete')await new Promise(function(r){addEventListener('load',r);});if(window.LOST)return;try{await Promise.all(['800 19px Nunito','40px Chewy','40px Creepster'].map(function(f){return document.fonts.load(f);}));}catch(e){}
 Toy.init($('c'));S.rdy=1;fit();Toy.tune();S.ms=Toy.tune();if(S.ms>24){PR=.7;fit();if(Toy.tune()>24)Toy.easy();}requestAnimationFrame(frame);window.READY=1;
 var fm=/^#film=(.*)$/.exec(location.hash);if(fm){try{fm=decodeURIComponent(fm[1]);}catch(e){fm='';}watch(fm);return;}if(HOST){HOST.ready();return;}
 var from=Q.get('at')||ORDER[0],i=ORDER.indexOf(from),g={x:{}};if(i<0){await Play('x-'+from.replace(/^x-?/,''),{});S.st='end';job('End');return;}
 for(;i<ORDER.length;i++){Object.assign(g,await Play(ORDER[i],g));if(Q.get('one'))break;}S.st='end';job('End');})();
