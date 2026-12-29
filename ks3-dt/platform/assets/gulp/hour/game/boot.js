/* boot.js: starts one part of the film when the lesson page asks for it, and hands back what must be saved.
   Without a lesson page round it, ?at=<part> starts there and plays on to the end. */
var ORDER=['start','make','spit','laugh','drop','sneak','licked','inside','chase','scene','show'],XS=['run','sticky','cake','climb','free'];
var KEEP=['name','look','saved','left','star','lv','took','part','title','dares','mvw','mvj'],CAP={scene:12,show:10};
function blank(){WAITS=[];clockOff();act=over=snapF=pose=say=CK=grip=null;S.hint=S.take=S.auto=S.play=S.endRun=S.abort=S.obj=null;snap(0);hide();help(null);job('');$('row').innerHTML='';$('row').className='';$('pan').style.display=$('card').style.display=$('film').style.display='none';$('film').className='';$('film').innerHTML='';$('film').style.left=$('film').style.right='';$('help').style.display='block';clean();Clay.look(0);}
/* a part tried on its own needs a star, a name and the right friends still inside Gulp */
function stock(p){var i=ORDER.indexOf(p);if(i<0)i=99;if(i>1&&!S.name)S.name='Zuzu';if(!S.look)S.look={skin:3,body:0,hair:i>1?1:-1,hc:4,eyes:0,top:1,extra:0};
 if(!S.left)S.left=i<3?['Pip','Dot','Moss','Biscuit']:i<4?['Pip','Moss','Biscuit']:i<5?['Pip','Biscuit']:i<10?['Pip']:[];}
var FILM={};
/* the whole film must fit in her saved work: the longest part gives up a picture at a time */
function fitFilm(){for(;;){var ks=Object.keys(FILM),n=0,big=null;ks.forEach(function(k){n+=FILM[k].length;if(!big||FILM[k].length>FILM[big].length)big=k;});if(n<=3900||!big)return;var f=Film.open(FILM[big]);if(f.length<5)return;FILM[big]=Film.pack(Film.thin(f,f.length-1));}}
window.Play=async function(p,d){d=JSON.parse(JSON.stringify(d||{}));FILM=d.film||{};delete d.film;var best=d.x||{};delete d.x;delete d.marks;Object.assign(S,d);['lv','star','dares'].forEach(function(k){S[k]=S[k]||{};});Object.keys(best).forEach(function(k){S.lv[k]=best[k];});
 S.film=[];ORDER.forEach(function(k){if(k!==p&&FILM[k])S.film=S.film.concat(Film.open(FILM[k]));});S.ff=FILM.free?Film.open(FILM.free).map(function(s){var q=s.f[0]||s.o[0]||['duck',.4,.45];return{p:s.p,g:{x:s.g.x||0,y:GT*(s.g.k==null?1:s.g.k)+(s.g.h||0),o:s.g.o||0},o:[q[1],q[2]],b:s.b,t:q[0]};}):[];stock(p);var x=p.replace(/^x-/,''),n0=S.film.length;
 S.walk=S.mvw?Film.poses(S.mvw):S.walk0;S.jump=S.mvj?Film.poses(S.mvj):S.jump0;S.st=x;S.done=0;blank();S.hero.dress(S.look);S.ghost.dress(S.look);S.g2.dress(S.look);S.gulp.has(S.left);
 await SC[x]();
 if(p==='sneak')S.mvw=Film.pose(S.walk);if(p==='chase')S.mvj=Film.pose(S.jump);var o={};if(x!==p)o.score=x==='free'?(!S.ff||!S.ff.length)?null:Object.keys(S.dares).filter(function(k){return S.dares[k];}).length:S.lv[x]||0;else{var f=Film.thin(S.film.slice(n0),CAP[p]||7);if(f.length)FILM[p]=Film.pack(f);}
 if(S.ff&&S.ff.length)FILM.free=Film.pack(S.ff);KEEP.forEach(function(k){if(S[k]!=null)o[k]=S[k];});fitFilm();o.film=FILM;if(p==='show')o.share=Film.share(S,FILM,ORDER);blank();S.done=1;if(HOST)HOST.done(JSON.parse(JSON.stringify(o)));return o;};
/* game.html#film=<the shared text> only plays that film: this is what her teacher opens. Anything odd in the text is ignored, never run. */
function shared(t){var o,L,c=function(v,lo,hi,d){v=Math.round(+v);return v>=lo&&v<=hi?v:d;},w=function(v,n){return typeof v==='string'?v.slice(0,n):'';};try{o=JSON.parse(t);}catch(e){return null;}if(!o||typeof o.f!=='string'||t.length>950)return null;L=o.l||{};
 return{name:w(o.n,14)||'The star',title:w(o.t,30)||'My film',n:c(o.c,1,999,1),pics:Film.open(o.f).filter(function(s){s.f=s.f.filter(function(q){return Clay.FR[q[0]];});s.o=s.o.filter(function(q){return q[0];});return 1;}),
  look:{skin:c(L.skin,0,7,3),body:c(L.body,0,2,0),hair:c(L.hair,-1,9,-1),hc:c(L.hc,0,7,4),eyes:c(L.eyes,0,2,0),top:c(L.top,0,7,1),extra:c(L.extra,0,9,0),bits:(Array.isArray(L.bits)?L.bits:[]).slice(0,8).filter(function(b){return b&&Object.prototype.hasOwnProperty.call(Clay.BIT,b.k);}).map(function(b){return{k:b.k,q:c(b.q,0,9,0),x:Math.max(-3,Math.min(3,+b.x||0)),y:Math.max(-3,Math.min(3,+b.y||0))};})}};}
async function watch(t){var m=shared(t);blank();$('help').style.display='none';S.st='watch';if(!m||!m.pics.length){job('This film did not open.','Close it and click Play again.');return;}S.name=m.name;S.hero.dress(m.look);
 for(;;){job('');await title(m.title,1600);await title('Starring '+m.name,1300);for(var i=0;i<m.pics.length;i++){put(m.pics[i]);FX.step();await wait(190);}await wait(600);await title('The End',1300);S.watched=(S.watched||0)+1;job(m.title,'Starring '+m.name+'.');await next('Watch again');}}
window.J3={probe:function(){return{st:S.st,done:S.done,live:LIVE(),help:!!$('help').offsetParent,job:$('job').innerText};},S:S,ORDER:ORDER,XS:XS,HOST:HOST};
(async function(){if(document.readyState!=='complete')await new Promise(function(r){addEventListener('load',r);});if(window.LOST)return;try{await document.fonts.load('800 19px Nunito');}catch(e){}
 Clay.init($('c'));S.ms=Clay.tune();S.rdy=1;fit();S.look=null;var L0={skin:3,body:0,hair:1,hc:4,eyes:0,top:1,extra:0};S.hero=Clay.hero();S.ghost=Clay.hero('#ff4d7d');S.g2=Clay.hero('#3d9bff');[S.hero,S.ghost,S.g2].forEach(function(h){h.dress(L0);});S.gulp=Clay.gulp();Object.keys(Clay.FR).forEach(function(k){F[k]=Clay.friend(k);});S.left=null;
 S.jump0=[[.62,-.5,-.55],[2.05,-.35,-1],[2.75,-.6,-.45],[2.05,-.35,-.8],[.72,-.5,-.65]].map(function(w,i){var p=Clay.stand(0);p.y=w[0];p.c=[w[1],w[2]];p.d=[-w[1],w[2]];if(i>0&&i<4){p.a=[-.7,1.1];p.b=[.7,1.1];}return p;});
 S.walk0=S.walk=[[.55,-.7,-.55,-.75],[.1,-.8,-.1,-.45],[-.55,-.75,.55,-.7],[-.1,-.45,.1,-.8]].map(function(w){var p=Clay.stand(0);p.c=[w[0],w[1]];p.d=[w[2],w[3]];return p;});
 requestAnimationFrame(frame);window.READY=1;var fm=/^#film=(.+)$/.exec(location.hash);if(fm){try{fm=decodeURIComponent(fm[1]);}catch(e){fm='';}watch(fm);return;}if(HOST){HOST.ready();return;}
 var from=Q.get('at')||'start',i=ORDER.indexOf(from),g={x:{}};if(i<0){await Play('x-'+from,{});S.st='end';return;}
 for(;i<ORDER.length;i++){var o=await Play(ORDER[i],g);Object.assign(g,o);S.saveSize=JSON.stringify(g).length;}S.st='end';})();
