/* 8b. the missing scene: her own scene with Gulp. Three key pictures first, then the pictures in between, then a test show for the cast. Nothing here is right or wrong: the page only measures. */
var CX=-10.2;function SPK(i){return CX+(i+1)*1.15+1.2;}
var IDEAS=[{t:'Gulp steals the pie',o:'pie',s:[[-3.2],[4.6],[.6,.45]],l:['The start. Where are they, and who has the pie?','The middle. He grabs it! What does everybody do?','The end. Who gets the pie?']},
 {t:'Gulp creeps up on you',o:'lamp',s:[[-2.4],[5.4],[-5,.45]],l:['The start. Gulp is far away. Are you looking?','The middle. He is right behind you!','The end. The fright, or the hug. You choose.']},
 {t:'You two play ball',o:'pumpkin',s:[[-3.4],[4],[-1.6,2.4]],l:['The start. Who has the pumpkin?','The middle. It is up in the air!','The end. Is it caught, dropped or eaten?']}];
var WANTS={high:{n:'Somebody has to jump really high.',f:function(a){return Math.max.apply(0,a.map(function(s){return Math.max((s.p.y-.95)/1.3,(s.g.y-GT)/1.1);}));},w:'Drag somebody up higher.'},
 mouth:{n:'I want to see right down his throat.',f:function(a){return Math.max.apply(0,a.map(function(s){return s.g.o/.8;}));},w:'Open his mouth wider.'},
 near:{n:'They have to nearly bump noses.',f:function(a){return Math.max.apply(0,a.map(function(s){return 1.6-Math.abs(s.g.x-s.p.x)/4.6;}));},w:'Bring them closer together.'},
 fright:{n:'Make me jump! One sudden change.',f:function(a){return Math.max.apply(0,a.map(function(s,i){return i?gap(s,a[i-1])/2.6:0;}));},w:'Make one picture very different from the last.'},
 squash:{n:'Squash somebody flat.',f:function(a){return Math.max.apply(0,a.map(function(s){return Math.max((GT-s.g.y)/1.1,(.95-s.p.y)/.4);}));},w:'Drag somebody down lower.'}};
function gap(a,b){return diff(a.p,b.p)+Math.min(1.6,Math.abs(a.p.x-b.p.x)*.5)+Math.min(1.6,Math.abs(a.g.x-b.g.x)*.5)+Math.min(1.4,Math.abs(a.g.y-b.g.y)*.7)+Math.abs(a.g.o-b.g.o)*.8+Math.min(1.4,Math.hypot(a.o[0]-b.o[0],a.o[1]-b.o[1])*.5);}
function cps(s){return{p:Clay.cp(s.p),g:Object.assign({},s.g),o:s.o.slice()};}
SC.scene=async function(){$('row').classList.remove('rt');bg('show');S.gulp.has(S.left);S.hero.show(1);S.hero.set(Clay.stand(-3));CAST.slice(0,3).forEach(function(k,j){fr(k,CX+j*1.15,.42);});S.gulp.set({x:3.4,l:.45,o:.05,ey:-1,k:.93,ang:-1});
 job('Gulp has stopped. He looks sad.','He is looking at the posters for your film.');talk('gulp','Everybody gets a part.',2000);await wait(2100);talk('gulp','Nobody ever gives ME a part.',2600);await wait(1700);
 S.part=await row([{t:'You can be the Hungry King',v:'the Hungry King',g:1},{t:'You can be the Star Dancer',v:'the Star Dancer'},{t:'You can be the Big Bad Monster',v:'the Big Bad Monster'}],'Pick any part. His name goes on the screen.');
 S.gulp.set({o:1,l:0,ey:0,ang:-.6,k:1});talk('gulp','ME? REALLY?',1500);await giggle(8);out('Pip');await ease(600,function(t){fr('Pip',3.4+t*(CX+3.45-3.4),1.9+Math.sin(t*3.1)*2-t*1.48);});FX.win();
 job('He laughs so hard that Pip pops out!','Now he needs a scene. Your film has a hole in the middle.');await next('Make our scene');
 job('What happens in your scene?','You decide every picture. Gulp does what you say.');var id=await row(IDEAS.map(function(q,i){return{t:q.t,v:i,g:!i};}),'Pick the one you would watch.');
 var ks=Object.keys(WANTS).sort(function(){return Math.random()-.5;}).slice(0,3),TW=Q.get('wants'),who=['Moss','Biscuit','Pip'];if(TW)ks=TW.split('.');
 for(var i=0;i<3;i++){talk(who[i].length?[SPK(i),1.7]:0,WANTS[ks[i]].n,2300);job(who[i]+' wants something in your scene.','“'+WANTS[ks[i]].n+'”');await next('Got it');}
 var L0=S.film.length;await direct(IDEAS[id],ks,who,L0);};
async function direct(I,ks,who,L0){var K=[],F9=[],ALL=[],st,ed=-1,gone=[],crowd=CAST.slice(),held=null,oprop,quit=null,thumbs=[],ghosts=null,GAP=3,R={body:20,limb:9,x0:-6.5,x1:5.5},shown=0,cheer=[0,0,0];
 clean();bg('show');S.hero.show(1);oprop=prop(I.o,I.s[2][0],I.s[2][1]);
 st={p:Clay.stand(I.s[0][0]),g:{x:I.s[1][0],y:GT,o:.15},o:I.s[2].slice()};
 function seats(){CAST.forEach(function(k,j){fr(k,crowd.indexOf(k)<0?null:CX+j*1.15,.42);});}
 function set(s){S.hero.set(s.p);S.gulp.set(Object.assign(gset(s.g.y,s.g.x),{o:s.g.o,l:0,ang:s.g.x<s.p.x?.7:-.7,n:0,arm:0}));oprop.position.set(s.o[0],s.o[1],.4);Clay.touch();}
 function H(s){var P=pts(s.p);P.top=[s.g.x,s.g.y];P.mouth=[s.g.x-.1,1.75*Math.min(1.2,s.g.y/GT)-s.g.o*.7];P.prop=[s.o[0],s.o[1]+.25];return P;}
 var KEY=HN.concat(['top','mouth','prop']);
 function pic(){S.thx=PX(0,0)[0];var t=thumb();S.thx=null;return t;}
 function show(at){strip(Math.max(thumbs.length,1),thumbs,at);[].forEach.call($('film').children,function(d,j){d.style.cursor='pointer';d.onclick=function(){if(ALL.length&&mode==='fix'){ed=j+(+$('film').dataset.b||0);st=cps(ALL[ed]);set(st);say9();show(ed);}};});}
 var tried={},mode='key',prev=null,nextK=null,msg;
 function tickets(){ks.forEach(function(k,i){var ok=ALL.length?cheer[i]>=1:0,on=crowd.indexOf(who[i])>=0;bar(984,64+i*33,370,(ok?'✓ ':'')+who[i]+': '+WANTS[k].n,on?(ok?1:0):0,'#8fe0a0',0);});}
 function draw9(){tickets();var P=H(st);if(nextK){var G=H(nextK);KEY.forEach(function(k){var c=PX(P[k][0],P[k][1]),e=PX(G[k][0],G[k][1]);if(Math.hypot(c[0]-e[0],c[1]-e[1])<26)return;ox.save();ox.strokeStyle='rgba(232,18,60,.55)';ox.lineWidth=3;ox.setLineDash([2,7]);ox.lineCap='round';ox.beginPath();ox.moveTo(c[0],c[1]);ox.lineTo(e[0],e[1]);ox.stroke();ox.restore();dot(e,8,'rgba(255,255,255,.6)','#e8123c',[4,4]);});}
  KEY.forEach(function(k){var c=PX(P[k][0],P[k][1]),big=k==='top'||k==='mouth'||k==='prop';dot(c,held===k?15:big?13:k==='body'?11:9,held===k?'#ffc21a':k==='top'?'#c9a6ff':k==='mouth'?'#ff9ab0':k==='prop'?'#8fe0a0':'#fff','#2a2440');});drawPops();}
 function say9(){if(mode==='key')job(I.l[K.length],'Main picture '+(K.length+1)+' of 3. Drag the dots on both of them.');else if(mode==='mid')job('Now the pictures in between. Go part of the way.','The red rings show where each dot is going next.');else job(ed<0?'Click any picture below to change it.':'Change picture '+(ed+1)+'. Then click Save picture.','Or show it to the cast again.');}
 function live9(){return run({down:function(m){var P=H(st),b=60;held=null;if(mode==='fix'&&ed<0)return;KEY.forEach(function(k){var c=PX(P[k][0],P[k][1]),d=Math.hypot(c[0]-m[0],c[1]-m[1]);if(d<b){b=d;held=k;}});if(held){hide();tried[held]=1;}},
  move:function(m){if(!held)return;S.moved=1;var w=Clay.un(m[0],m[1]);if(held==='top')S.h1=K.length;if(held==='top')st.g={x:Math.max(-3,Math.min(5.6,w[0])),y:Math.max(1.5,Math.min(5,w[1])),o:st.g.o};else if(held==='mouth')st.g.o=Math.max(0,Math.min(1,(1.75-w[1])/.7));else if(held==='prop')st.o=[Math.max(-7,Math.min(6,w[0])),Math.max(.3,Math.min(4.6,w[1]-.25))];else st.p=pull(st.p,held,w,null,R);set(st);},up:function(){held=null;},
  tick:function(){},over:draw9,help:hint9,play:function(g){auto(g);}});}
 function hint9(){S.hint=null;var P=H(st);if(mode==='key'){var d=gap(st,prev||first);if(d>1.2)return{el:$('snap'),t:'That is a clear picture. Take it now, or keep changing it.'};
  var w=ks[Math.min(2,K.length)],lo=w==='squash',L=[['mouth',[st.g.x,1.05],'Drag his mouth open.',w!=='mouth'||st.g.o>.8],['top',[st.g.x>1?-.6:4,lo?1.8:4.4],'Drag Gulp by the top of his head.',S.h1===K.length],['body',[st.p.x>-3?-5:-1.5,1.9],'Now drag yourself by the middle.',0]],q=L.filter(function(z){return!z[3];})[0];S.hint={to:q[1],till:S.t+2.5};return{at:PX(P[q[0]][0],P[q[0]][1]),t:q[2]};}
  if(mode==='mid'){var G=H(prev),N=H(nextK),q=(ALL.length-1)%(GAP+1)+1,f=q/(GAP+1),far=0,kk=null;KEY.forEach(function(k){var x=G[k][0]+(N[k][0]-G[k][0])/(GAP+2-q),y=G[k][1]+(N[k][1]-G[k][1])/(GAP+2-q),d=Math.hypot(P[k][0]-x,P[k][1]-y);if(d>far&&!tried[k]){far=d;kk=[k,x,y];}});if(far<.45)return{el:$('snap'),t:'Good. That is part of the way. Take the picture.'};S.hint={to:[kk[1],kk[2]],till:S.t+2.5};return{at:PX(P[kk[0]][0],P[kk[0]][1]),t:'Drag this a little way towards red.'};}
  var sad=[0,1,2].filter(function(i){return WANTS[ks[i]].f(ALL)<1;})[0],btn=$('row').querySelector('button');
  if(ed<0){if(sad==null)return{el:btn,t:'That should do it. Show it to the cast.'};var f=$('film').children[[3,5,7][sad]];return{el:f,t:who[sad]+' is waiting. Click this picture to change it.'};}
  if(sad==null)return{el:$('snap'),t:'Change anything you like. Then save it.'};
  var w=ks[sad],T=ALL.slice();T[ed]=st;if(WANTS[w].f(T)>=1)return{el:$('snap'),t:'That will do it. Save the picture.'};
  var far=ALL[Math.max(0,ed-1)].g.x>1?-2.8:5.4,q={high:['top',[st.g.x,4.8],'Drag Gulp up as high as he goes.'],squash:['top',[st.g.x,1.5],'Drag Gulp down until he is flat.'],mouth:['mouth',[st.g.x,1],'Drag his mouth wide open.'],near:['top',[st.p.x+1.7,st.g.y],'Drag Gulp right up to your nose.'],fright:['top',[far,ALL[Math.max(0,ed-1)].g.y>3?1.6:4.8],'Drag Gulp a long way from the last picture.']}[w];S.hint={to:q[1],till:S.t+2.5};return{at:PX(P[q[0]][0],P[q[0]][1]),t:q[2]};}
 function auto(g){if(mode==='key'){st=cps(st);var n=K.length;st.g={x:[4.6,1.4,-.6][n],y:[GT,4.4,1.7][n],o:[.2,1,.6][n]};st.p.x=[-3,-1.6,-3.4][n];st.p.a=[-.7,1.2-n*.6];st.p.b=[.8,1.3-n*.4];st.p.y=[.95,1.9,.8][n];st.o=[[1,.5],[.4,2.6],[-1.6,1]][n];}
  else if(mode==='mid'){var q=(ALL.length-1)%(GAP+1)+1,f=1/(GAP+2-q),m=function(a,b){return a+(b-a)*f;};var a=prev,b=nextK;st=cps(a);['x','y'].forEach(function(k){st.p[k]=m(a.p[k],b.p[k]);});['a','b','c','d'].forEach(function(k){st.p[k]=[m(a.p[k][0],b.p[k][0]),m(a.p[k][1],b.p[k][1])];});st.g={x:m(a.g.x,b.g.x),y:m(a.g.y,b.g.y),o:m(a.g.o,b.g.o)};st.o=[m(a.o[0],b.o[0]),m(a.o[1],b.o[1])];}
  set(st);if(S.take)S.take();}
 var first=cps(st);seats();set(st);S.moved=0;
 /* the cast is waiting. One walks off at each third of the clock. If they all go, she calls them back and carries on with her own pictures. */
 var GOERS=['Biscuit','Moss','Pip'],LINES=['This is taking ages. I am going home.','Nobody told me it was THIS slow.','Is there even a scene?'];
 function waiting(sec){gone=[];crowd=CAST.slice();seats();clock(sec,'The cast is waiting',allGone);}
 async function walkOff(k,i){gone.push(k);FX.no();talk([PX2(k),1.7],LINES[i],2200);await wait(900);var x=F[k].position.x;await ease(1100,function(t){if(gone.indexOf(k)>=0&&mode!=='fix')fr(k,x-t*4.5,.42+Math.abs(Math.sin(t*16))*.25);});if(gone.indexOf(k)>=0){crowd=crowd.filter(function(z){return z!==k;});seats();}}
 function PX2(k){return F[k].position.x+1.2;}
 var watch=setInterval(function(){if(!CK||CK.stop||S.st!=='scene'||mode==='fix')return;var want=Math.min(3,Math.floor((1-CK.left/CK.all)*3.6));if(gone.length<want)walkOff(GOERS[gone.length],gone.length);},200);
 async function allGone(){if(mode==='fix'){job('Time! The cast wants to see it now.');if(S.fixOut)S.fixOut();return;}S.lost=(S.lost||0)+1;S.endRun(0);snap(0);job('The cast got tired and went home.','Your pictures are safe. Call them back and keep going.');await lost('Call them back. You keep every picture you took.','Call them back');waiting(150);set(st);snap(1);S.take=snapF=S.keep;say9();show(mode==='key'?K.length:thumbs.length);live9();}
 function hold(v){if(CK)CK.stop=v;}
 waiting(210);
 /* three main pictures */
 for(;K.length<3;){say9();show(K.length);snap(1);await one(function(){if(prev&&gap(st,prev)<.7){hide();FX.no();job('That looks nearly the same as the last one.','Drag a dot a long way. Main pictures should be very different.');return 0;}K.push(cps(st));prev=cps(st);thumbs.push(pic());return 1;});}
 snap(0);hold(1);show(3);job('Three main pictures. Animators call them keyframes.','Watch them on their own.');await flick(K,3,3);job('It jumps about! There is nothing in between.','You need three pictures in each gap.');await next('Fill the gaps');hold(0);
 /* in between */
 mode='mid';ALL=[K[0]];thumbs=[thumbs[0]];var tk=[K[0],K[1],K[2]];
 for(var g=0;g<2;g++){nextK=tk[g+1];prev=tk[g];st=cps(prev);set(st);for(var q=0;q<GAP;q++){say9();show(thumbs.length);snap(1);await one(function(){if(gap(st,prev)<.12){hide();FX.no();job('Nothing has moved yet.','Drag a dot a little way towards red. Then take the picture.');return 0;}ALL.push(cps(st));prev=cps(st);thumbs.push(pic());return 1;});}
  ALL.push(tk[g+1]);set(tk[g+1]);thumbs.push(pic());prev=null;nextK=null;snap(0);hold(1);show(thumbs.length);await flick(ALL,8,2);hold(0);}
 $('row').classList.add('rt');/* test show, fix, show again */
 mode='fix';clearInterval(watch);clockOff();gone=[];crowd=CAST.slice();seats();var goes=0,fps=12,res;
 while(1){ed=-1;snap(0);S.take=snapF=null;job('How fast should your scene play?','Fast is for funny or scary. Slow is for sad or dreamy.');fps=await row([{t:'6 a second',v:6},{t:'12 a second',v:12,g:1},{t:'24 a second',v:24}],'Any speed is fine. Pick the one that suits your scene.');goes++;
  job('Ssh! The cast is watching.');show(-1);await flick(ALL,fps,3);cheer=ks.map(function(k){return WANTS[k].f(ALL);});
  for(var i=0;i<3;i++){var ok=cheer[i]>=1;talk([SPK(i),1.7],ok?['YES! That bit!','Ha! Brilliant!','Again! Again!'][i]:cheer[i]>.7?'So close! A bit more.':'Hmm. Where was my bit?',1100);if(ok){FX.laugh(2);F[who[i]].position.y=.9;}else FX.no();job(who[i]+(ok?' got it!':' is still waiting.'),'“'+WANTS[ks[i]].n+'”');await wait(1100);F[who[i]].position.y=.42;}
  var n=cheer.filter(function(c){return c>=1;}).length,fz=ALL.findIndex(function(s,i){return i&&gap(s,ALL[i-1])<.12;});
  job(n+' of 3 are happy.'+(fz>0?' Your film sticks at picture '+(fz+1)+'.':''),n===3?'Keep it, or make it even better.':'You can change any picture and show it again.');
  var c=await row(n===3?[{t:'Keep this scene',v:0,g:1},{t:'Change a picture',v:1}]:[{t:'Change a picture',v:1,g:1},{t:'Keep this scene',v:0}],n===3?'Keep it if you love it.':'Change a picture. '+WANTS[ks[cheer.findIndex(function(c){return c<1;})]].w);if(!c)break;
  clock(75,'The cast wants another look',allGone);res=await fix();clockOff();}
 clearInterval(watch);clockOff();$('row').classList.remove('rt');S.film.length=L0;for(var t=0;t<2;t++)ALL.forEach(function(s){set(s);rec();});n=cheer.filter(function(c){return c>=1;}).length;S.lv.scene=n;S.mine={pics:ALL,fps:fps,o:I.o};snap(0);S.take=snapF=null;$('film').style.display='none';
 await stars('scene',Math.max(1,n),'Your scene is in the film! '+n+' of 3 got what they wanted.','You can change it later in Free Film.');
 function one(ok){return new Promise(function(res){S.keep=S.take=snapF=function(){held=null;if(!ok())return;tried={};flash();hide();S.took=(S.took||0)+1;FX.pop();S.endRun(1);res();};live9();});}
 function fix(){return new Promise(function(res){say9();show(-1);var rb=null;S.take=snapF=function(){if(ed<0){hide();job('Click a picture in the row first.','Then drag the dots.');return;}flash();ALL[ed]=cps(st);thumbs[ed]=pic();FX.pop();popUp(683,150,'Saved picture '+(ed+1),'#1f7a3d');ed=-1;say9();show(-1);S.done=1;};live9();snap(1,'Save picture');
  row([{t:'Show it to the cast',v:1,g:1}],'').then(function(){S.fixOut=null;snap(0);S.endRun(1);res('ok');});help(hint9);S.fixOut=function(){var b=$('row').querySelector('button');if(b)b.click();};
  S.play=function(){var j=[0,1,2].filter(function(i){return cheer[i]<1;})[0],b=$('row').querySelector('button');if(j!=null&&!S.done){ed=4;st=cps(ALL[4]);var w=ks[j];if(w==='high')st.g.y=4.6;if(w==='mouth')st.g.o=1;if(w==='near'){st.g.x=0;st.p.x=-1.8;}if(w==='squash')st.g.y=1.5;if(w==='fright'){st.g.x=st.g.x>1?-2.8:5;st.g.o=st.g.o>.5?0:1;}set(st);S.take();cheer[j]=1;S.done=0;return;}S.done=0;if(b)b.click();};});}
 async function flick(a,f,times){await play(a.length,f,function(i){set(a[i]);},times);}
}
/* the last part starts at the dance now */
(function(){var o=SC.show.toString(),a=o.indexOf("job('Gulp has stopped."),b=o.indexOf("var L0=S.film.length");SC.show=eval('('+o.slice(0,a)+"S.gulp.set({x:5,l:0,o:.5,ey:0,k:1,ang:-.6});fr('Pip',-9.6,.42);job('The doors are open! Gulp is dancing already.','Now for the last scene: the big dance.');await next('Start the dance');"+o.slice(b)+')');})();
