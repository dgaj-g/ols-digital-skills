/* 10. WHAT MAKES THEM SCREAM? She makes three main pictures, the computer fills the gaps, and the cast shouts at twelve hidden things. Every showing needs something new, or one walks out. */
(function(){
var FILL=4,LO=-6.5,HI=5.6;
function lim(v,a,b){return Math.max(a,Math.min(b,v));}
function mouthAt(s){return[s.g.x-.1,1.75*Math.min(1.2,s.g.y/GT)-s.g.o*.7];}
function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}
function any(a,f){return a.some(f);}
function H(s){var P=pts(s.p);P.top=[s.g.x,s.g.y];P.mouth=mouthAt(s);P.prop=[s.o[0],s.o[1]+.25];return P;}
var KEY=HN.concat(['top','mouth','prop']);
/* what the cast can shout at. f looks at every picture, the ones the computer made too. h = the clue, then the drags that do it */
var HIT=[
 {k:'mouth',n:'RIGHT DOWN HIS THROAT!',f:function(a){return any(a,function(s){return s.g.o>.88;});},c:'They have never seen right down his throat.',e:1,d:[['mouth',function(s){return[s.g.x,1.75*Math.min(1.2,s.g.y/GT)-.75];}]]},
 {k:'high',n:'LIFT OFF!',f:function(a){return any(a,function(s){return s.p.y>2.4&&Math.abs(s.p.x-s.g.x)>1.4;});},c:'Nobody has left the ground yet.',e:1,d:[['body',function(s){return[s.g.x>-1?-3.6:2.4,3.5];}]]},
 {k:'flat',n:'HE IS A PANCAKE!',f:function(a){return any(a,function(s){return s.g.y<1.75;});},c:'Gulp is made of clay. Clay squashes.',e:2,d:[['top',function(s){return[s.g.x,1.5];}]]},
 {k:'hat',n:'NICE HAT!',f:function(a){return any(a,function(s){return Math.abs(s.o[0]-s.g.x)<1&&Math.abs(s.o[1]-s.g.y)<.7;});},c:'Gulp has nothing on his head.',e:0,d:[['prop',function(s){return[s.g.x,s.g.y+.25];}]]},
 {k:'near',n:'TOO CLOSE!',f:function(a){return any(a,function(s){return Math.abs(s.p.x-s.g.x)<2.3&&s.p.y<2.2;});},c:'You two are standing very far apart.',e:2,d:[['body',function(s){return[s.g.x>-2?s.g.x-1.7:s.g.x+1.7,1.4];}]]},
 {k:'arms',n:'HANDS UP!',f:function(a){return any(a,function(s){return s.p.a[1]>1.2&&s.p.b[1]>1.2;});},c:'What could your hands do?',e:0,d:[['a',function(s){return[s.p.x-.7,s.p.y+1.7];}],['b',function(s){return[s.p.x+.7,s.p.y+1.7];}]]},
 {k:'ate',n:'HE ATE IT!',f:function(a){return any(a,function(s){return s.g.o>.45&&dist([s.o[0],s.o[1]+.25],mouthAt(s))<.85;});},c:'Gulp is hungry. He eats anything that touches his mouth.',e:1,d:[['mouth',function(s){return[s.g.x,1.75*Math.min(1.2,s.g.y/GT)-.75];}],['prop',function(s){return mouthAt(s);}]]},
 {k:'fast',n:'JUMP SCARE!',f:function(a){return any(a,function(s,i){return i&&(Math.abs(s.g.x-a[i-1].g.x)>1.25||Math.abs(s.p.x-a[i-1].p.x)>1.25);});},c:'Two very different pictures make a very fast move.',e:1,d:[['top',function(s){return[-2.9,s.g.y];}]]},
 {k:'splits',n:'THE SPLITS!',f:function(a){return any(a,function(s){return Math.abs(s.p.c[0]-s.p.d[0])>1.9;});},c:'Your feet have hardly moved.',e:2,d:[['c',function(s){return[s.p.x-1.1,s.p.y-.35];}],['d',function(s){return[s.p.x+1.1,s.p.y-.35];}]]},
 {k:'swap',n:'THEY SWAPPED SIDES!',f:function(a){var z=a[a.length-1];return(a[0].p.x-a[0].g.x)*(z.p.x-z.g.x)<0&&Math.abs(z.p.x-z.g.x)>1;},c:'You always end on the same side as you started.',e:2,d:[['top',function(s){return[-2.6,s.g.y];}],['body',function(s){return[s.g.x+3,1.4];}]]},
 {k:'throw',n:'IT IS FLYING!',f:function(a){return any(a,function(s){return s.o[1]>3.9&&Math.abs(s.o[0]-s.g.x)>1.2;});},c:'Things can go up as well as people.',e:1,d:[['prop',function(s){return[s.g.x>.5?s.g.x-3:s.g.x+3,4.6];}]]},
 {k:'ride',n:'GIDDY UP!',f:function(a){return any(a,function(s){return Math.abs(s.p.x-s.g.x)<1.3&&Math.abs(s.p.y-.8-s.g.y)<.75;});},c:'Gulp has a wide head. Put somebody\'s feet on top of it.',e:1,d:[['top',function(s){return[s.g.x,2.2];}],['body',function(s){return[s.g.x,s.g.y+1.25];}]]}];
window.HIT=HIT;window.SCREAM={H:function(s){return H(s);}};
function cps(s){return{p:Clay.cp(s.p),g:Object.assign({},s.g),o:s.o.slice()};}
function mix(a,b,f){var m=function(x,y){return x+(y-x)*f;},s=cps(a);['x','y','n'].forEach(function(k){s.p[k]=m(a.p[k]||0,b.p[k]||0);});['a','b','c','d'].forEach(function(k){s.p[k]=[m(a.p[k][0],b.p[k][0]),m(a.p[k][1],b.p[k][1])];});s.g={x:m(a.g.x,b.g.x),y:m(a.g.y,b.g.y),o:m(a.g.o,b.g.o)};s.o=[m(a.o[0],b.o[0]),m(a.o[1],b.o[1])];return s;}
function fill(K){var A=[];for(var g=0;g<2;g++)for(var i=0;i<=FILL;i++)A.push(i?mix(K[g],K[g+1],i/(FILL+1)):cps(K[g]));A.push(cps(K[2]));return A;}
SC.scene=async function(){$('row').classList.remove('rt');bg('show');S.gulp.has(S.left);S.hero.show(1);S.hero.set(Clay.stand(-3));CAST.slice(0,3).forEach(function(k,j){fr(k,CX+j*1.15,.42);});S.gulp.set({x:3.4,l:.45,o:.05,ey:-1,k:.93,ang:-1});
 job('Gulp has stopped. He looks sad.','He is looking at the posters for your film.');talk('gulp','Everybody gets a part.',2000);await wait(2100);talk('gulp','Nobody ever gives ME a part.',2600);await wait(1700);
 S.part=await row([{t:'You can be the Hungry King',v:'the Hungry King',g:1},{t:'You can be the Star Dancer',v:'the Star Dancer'},{t:'You can be the Big Bad Monster',v:'the Big Bad Monster'}],'Pick any part. His name goes on the screen.');
 S.gulp.set({o:1,l:0,ey:0,ang:-.6,k:1});talk('gulp','ME? REALLY?',1500);await giggle(8);out('Pip');await ease(600,function(t){fr('Pip',3.4+t*(CX+3.45-3.4),1.9+Math.sin(t*3.1)*2-t*1.48);});FX.win();
 job('Pip pops out! Now pick something for your scene.','You plan it in three pictures: start, middle, end. That plan is a storyboard.');var it=await row([{t:'A pumpkin',v:'pumpkin',g:1},{t:'A pie',v:'pie'},{t:'A lamp',v:'lamp'},{t:'A squeaky duck',v:'duck'}],'Pick the thing you want in your scene.');
 await scream(it);};
async function scream(it){var L0=S.film.length,got={},shows=0,K,ALL=[],ed=0,crowd=CAST.slice(),held=null,oprop,thumbs=[],moved=0,NEED=6,MAX=HIT.length,R={body:20,limb:9,x0:LO,x1:HI},tries=0,hk=null,sec=170,open=null;
 clean();bg('show');S.hero.show(1);oprop=prop(it,.6,.45);var one={p:Clay.stand(-3.2),g:{x:3.6,y:GT,o:.15},o:[.4,.45]};K=[cps(one),cps(one),cps(one)];
 function seats(){CAST.forEach(function(k,j){fr(k,crowd.indexOf(k)<0?null:CX+j*1.15,.42);});}
 function set(s){S.hero.set(s.p);S.gulp.set(Object.assign(gset(s.g.y,s.g.x),{o:s.g.o,l:0,ang:s.g.x<s.p.x?.7:-.7,n:0,arm:0}));oprop.position.set(s.o[0],s.o[1],s.g.o>.45&&dist([s.o[0],s.o[1]+.25],mouthAt(s))<.85?2.4:.9);Clay.touch();}
 function pic(){S.thx=683;var t=thumb();S.thx=null;return t;}
 function n(){return Object.keys(got).length;}
 function pick(j){ed=j;held=null;hide();set(K[ed]);cells();line();}
 function cells(){strip(3,thumbs,ed);var fs=$('film').style;fs.zIndex=3;fs.left='auto';fs.right='16px';[].forEach.call($('film').children,function(d,j){d.style.cursor='pointer';d.onclick=function(){FX.step();pick(j);};});}
 function line(){job(['The start of your scene.','The middle of your scene.','The end of your scene.'][ed]+' Drag any dot.',shows?'Click 1, 2 or 3 to change a different picture.':'Do something they have never seen. Then show it.');}
 function board(){bar(540,14,170,'Screams '+n()+' of '+MAX,n()/MAX,'#ffc21a');for(var i=0;i<MAX;i++){var on=!!got[HIT[i].k];dot([730+i*22,28],8,on?'#ffc21a':'rgba(255,255,255,.75)','#2a2440');}}
 function draw(){board();var P=H(K[ed]);KEY.forEach(function(k){var c=PX(P[k][0],P[k][1]),big=k==='top'||k==='mouth'||k==='prop';dot(c,held===k?15:big?13:k==='body'?11:9,held===k?'#ffc21a':k==='top'?'#c9a6ff':k==='mouth'?'#ff9ab0':k==='prop'?'#8fe0a0':'#fff','#2a2440');});}
 function put9(k,w){var s=K[ed];if(k==='top')s.g={x:lim(w[0],-3,5.6),y:lim(w[1],1.45,4.9),o:s.g.o};else if(k==='mouth')s.g.o=lim((1.75*Math.min(1.2,s.g.y/GT)-w[1])/.7,0,1);else if(k==='prop')s.o=[lim(w[0],-7,6.3),lim(w[1]-.25,.35,4.8)];else{s.p=pull(s.p,k,w,null,R);s.p.y=lim(s.p.y,.5,4.2);s.p.x=lim(s.p.x,LO,HI);}set(s);}
 function save(){thumbs[ed]=pic();cells();}
 var told={},tAt=-9;
 function next1(){var q=HIT.filter(function(h){return!got[h.k];});return q.filter(function(h){return h.k===hk;})[0]||q[0];}
 function step(h){var s=K[h.e],P=H(s);for(var i=0;i<h.d.length;i++){var to=h.d[i][1](s),k=h.d[i][0];if(k==='mouth'){if(s.g.o<.9)return[k,to];}else if(dist(P[k],to)>.38)return[k,to];}return null;}
 function help1(){S.hint=null;var A=fill(K),fresh=HIT.filter(function(h){return!got[h.k]&&h.f(A);})[0],B=$('row').querySelector('button');if(fresh||n()>=MAX)return{el:B,t:'That is new! Show it to the cast.'};
  var h=next1();if(!h)return{el:B,t:'Show it to the cast.'};hk=h.k;var z=step(h);if(!z)return{el:B,t:'Show it to the cast.'};if(ed!==h.e)return{el:$('film').children[h.e],t:h.c+' Click picture '+(h.e+1)+'.'};
  var P=H(K[ed]),k2=h.k+z[0],at=PX(P[z[0]][0],P[z[0]][1]);if(!told[k2]){told[k2]=1;tAt=S.t;}if(told[k2]===1&&S.t-tAt<.4)return{at:at,t:h.c+' Move this part first. More help? Click Stuck? Show me.'};told[k2]=2;S.hint={to:z[1],till:S.t+7};return{at:at,t:h.c+' Drag this to the green circle.'};}
 function edit(first){return new Promise(function(res){var bs=[{t:'Show it to the cast',v:1,g:n()<NEED||!first}];if(n()>=NEED)bs.push({t:'Put this one in your film',v:2,g:0});
  row(bs,'').then(function(v){if(open){open=null;S.endRun(1);res(v);}});open=function(v){open=null;$('row').innerHTML='';S.endRun(1);res(v);};
  run({tick:function(){},over:draw,help:help1,
   down:function(m){var P=H(K[ed]),b=46;held=null;KEY.forEach(function(k){var c=PX(P[k][0],P[k][1]),d=Math.hypot(c[0]-m[0],c[1]-m[1]);if(d<b){b=d;held=k;}});if(held)hide();},
   move:function(m){if(held){moved=1;put9(held,Clay.un(m[0],m[1]));}},up:function(){if(held){held=null;save();}},
   play:function(g){var b=$('row').querySelector('button');if(!b)return;if(!g){b.click();return;}if(n()>=8){$('row').children[1].click();return;}var h=next1();for(var i=0;h&&i<6;i++){var z=step(h);if(!z)break;ed=h.e;put9(z[0],z[1]);}save();b.click();}});});}
 async function walk1(){var k=crowd[crowd.length-1];FX.no();talk([F[k].position.x+1.2,1.7],['I have seen this before. Bye.','Boring! I am going home.','Is that all you have?','Even I am leaving.'][4-crowd.length],1900);await wait(900);var x=F[k].position.x;await ease(900,function(t){fr(k,x-t*4.5,.42+Math.abs(Math.sin(t*16))*.25);});crowd.pop();seats();}
 function begin(){clock(sec,'The doors open soon',function(){if(open)open(3);else late=1;});}
 window.SCREAM.test=function(){var bad=[],keep=K,ke=ed;for(var z=0;z<60;z++)HIT.forEach(function(h){K=keep.map(cps);for(var u=0;u<z%6;u++){ed=Math.floor(Math.random()*3);var P=H(K[ed]),k=KEY[Math.floor(Math.random()*KEY.length)];put9(k,[P[k][0]+Math.random()*8-4,P[k][1]+Math.random()*4-2]);}var i=0,q;while(i++<8&&!h.f(fill(K))&&(q=step(h))){ed=h.e;put9(q[0],q[1]);}if(!h.f(fill(K)))bad.push(h.k+':'+(q?q[0]:'none'));});K=keep;ed=ke;set(K[ed]);return bad;};
 var late=0;for(ed=0;ed<3;ed++){set(K[ed]);thumbs[ed]=pic();}ed=0;seats();set(K[0]);cells();line();talk([CX+2.6,1.7],'Surprise us!',1800);begin();
 while(1){line();cells();var v=await edit(shows>0);if(v===3||late){late=0;if(n()>=NEED){v=2;}else{var w=await gone('The doors are opening and the scene is not ready.');if(w)continue;}}
  if(v===2)break;
  if(CK)CK.stop=1;shows++;ALL=fill(K);var fr9=ALL.filter(function(){return 1;}),news=HIT.filter(function(h){return!got[h.k]&&h.f(ALL);});
  over=board;job(shows===1?'You made 3 pictures. The computer made the 8 in between.':'Ssh! The cast is watching.',shows===1?'Animators call your three the keyframes.':'');$('film').style.display='none';await wait(shows===1?1500:300);await play(ALL.length,10,function(i){set(ALL[i]);},2);over=board;
  if(news.length){var big=[];over=function(){board();big.forEach(function(q){var u=Math.min(1,(S.t-q.a)/.16);if(S.t-q.a<2.2)num(683,q.y,q.t,'#e8123c',Math.round(20+28*u));});};for(var i=0;i<news.length;i++){got[news[i].k]=1;var hit=ALL.filter(function(q){return news[i].f([q]);})[0];set(hit||ALL[ALL.length-1]);FX.laugh(2);FX.pop();big.push({t:news[i].n,a:S.t,y:118+(i%3)*50});crowd.forEach(function(k){F[k].position.y=1.1;});Clay.touch();await wait(280);seats();Clay.touch();await wait(news.length>4?250:450);}
   job(news.length>1?news.length+' new screams in one go!':'They screamed!',n()>=NEED?'That is enough to fill the show. Can you find all '+MAX+'?':'They need '+(NEED-n())+' more. They will not scream at the same thing twice.');await wait(1300);}
  else{job('They have seen all of that before.','Every showing needs something new, or somebody goes home.');tries++;await walk1();if(!crowd.length){if(n()>=NEED){job('The cast has gone, but your scene is ready.','');await wait(900);v=2;break;}var w2=await gone('Everybody has gone home.');continue;}}
  over=null;if(CK)CK.stop=0;if(n()>=MAX){await wait(400);break;}set(K[ed]);}
 async function gone(why){S.lost=(S.lost||0)+1;over=null;$('film').style.display='none';S.gulp.set({x:3.4,l:.45,o:.05,ey:-1,k:.93,ang:-1});talk('gulp','They hated me.',2200);job(why,'Gulp thinks it is his fault.');await wait(900);await lost('Call them back. You keep every scream so far.','Call them back');crowd=CAST.slice();seats();sec=100;late=0;set(K[ed]);begin();return 1;}
 clockOff();over=null;$('film').style.display='none';$('film').style.left='';$('film').style.right='';ALL=fill(K);S.film.length=L0;for(var t=0;t<2;t++)ALL.forEach(function(s){set(s);rec();});S.lv.scene=n();S.mine={pics:ALL,fps:10,o:it,k:K};
 S.gulp.set({o:1,ang:-.6});talk('gulp','THEY LOVED ME!',1800);
 if(await stars('scene',n()>=10?3:n()>=8?2:1,'Your scene is in the film! You found '+n()+' of the '+MAX+' screams.'+ebest('bscene',n())+' Your best is '+S.lv.bscene+'.',n()<MAX?'There are '+(MAX-n())+' left to find.':'You found every single one.')==='again'){clean();await scream(it);}
}})();
