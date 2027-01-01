/* More to try, part 3: Slam the door!, and the small helpers the later games share */
(function(){'use strict';var R=Room,J=J1,XP=J.XP,D=window.D1,rnd=D.rnd,clamp=D.clamp,NAVY='#17324a',CREAM='#fffdf5',RED='#d1495b',GREEN='#2a7d4f',BLUE='#30638e',GOLD='#f2a900';
function any(a){return a[Math.random()*a.length|0];}
D.shake=function(c,g,dt){if(g.shk>0){g.shk-=dt;c.translate(rnd(-5,5)*g.shk*2,rnd(-4,4)*g.shk*2);}};
D.hearts=function(c,n,m,x,y){for(var i=0;i<m;i++)D.tx(c,'\u2665',x+i*32,y,30,i<n?RED:'#a9b3bd','center',CREAM);};
D.end=function(c,s,good){D.tx(c,s,683,215,44,good?GREEN:'#c62f3b','center',CREAM);};
D.left=function(g){return[Math.max(0,Math.ceil(g.T-g.t))+' seconds left',1-g.t/g.T,BLUE];};
function sub(id,a){return function(){return a[Math.min(a.length-1,J.lvl(id))];};}
D.sub=sub;

/* 1. Slam the door! Only what is addressed to number 90 may come in. WHEN she slams decides what happens:
   on the gold mat it bowls along the path into the next ones, on the blue mat it goes up and over them. */
var LAWN=D.back('land',{a:'#bfe3f2',b:'#fff3d8',sun:[1010,96,30,'#fff6d8'],mc:'#8fb0c9',m:[[420,186,170],[760,160,210],[1130,190,190]],sea:'#7fb6c4',g:'#9cc36a',g2:'#bcdb8c'}),BAD=['9','60','06','99','96','19','80','70'],NEAR=244,MID=326,FAR=420,COLS=['#f4a6a0','#ffd43b','#8ecae6','#b7e4c7','#e0c3fc'];
function Slam(l){var L=Math.min(3,l),g={t:0,T:60,ev:[],o:[],pts:0,in:0,cakes:3,shut:0,rest:0,over:null,shk:0,best:0},w=.4,n=0,lastBad=0,lines=[9,21,33,44,52],barry=[15,39];
 g.isBad=function(b){return b.k==='goose'||b.k==='sheep'||b.k==='box'&&b.n!=='90';};
 function add(k,bad,v,x,hide){g.o.push({k:k,n:bad?any(BAD):'90',x:x||1420,v:v,up:0,hide:hide,pop:0,st:'run',a:0,ch:0,c:any(COLS)});}
 g.step=function(dt){g.t+=dt;if(g.t>=g.T){g.over='time';g.ev.push(['end']);return;}g.shut-=dt;g.rest-=dt;w-=dt;var h=g.t/g.T,v0=rnd(215,285)*(1+.1*L+.4*h);
  if(lines.length&&g.t>lines[0]){lines.shift();var m=4+Math.min(2,L),v=235*(1+.1*L+.3*h);for(var i=0;i<m;i++)add(any(['goose','box','sheep','goose']),true,v,1430+i*112);g.ev.push(['line']);w=(m*112)/v+.7;}
  else if(barry.length&&g.t>barry[0]){barry.shift();add('barry',false,250);w=.9;}
  else if(w<=0){n++;var bad=lastBad<2&&Math.random()<.58||n===2;lastBad=bad?lastBad+1:0;var k=bad&&n>4&&Math.random()<.4?any(['goose','sheep']):'box';add(k,bad,k==='goose'?v0*1.2:v0,0,!bad&&n>7&&Math.random()<.18);w=(rnd(.6,1.15)-.09*L)*(1-.3*h);}
  g.o.forEach(function(b){if(b.st==='fly'){b.x+=b.fx*dt;b.up+=b.fy*dt;b.fy-=900*dt;b.a+=9*dt;return;}
   if(b.st==='roll'){b.x+=b.fx*dt;b.fx-=430*dt;b.a+=b.fx*dt/34;g.o.forEach(function(q){if(q.st==='run'&&Math.abs(q.x-b.x)<62){if(g.isBad(q)){b.ch++;q.st='fly';q.fx=rnd(260,620);q.fy=rnd(420,600);g.pts+=1+b.ch;g.best=Math.max(g.best,b.ch+1);g.ev.push(['bowl',q,b.ch+1]);}else{fell(q);b.fx=0;}}});if(b.fx<90||b.x>1500){b.st='fly';b.fx=160;b.fy=260;g.ev.push(['roll',b,b.ch+1]);}return;}
   b.x-=b.v*dt;b.pop-=dt;if(b.hide&&b.x<760){b.hide=0;b.k='goose';b.pop=.6;g.ev.push(['pop',b]);}
   if(g.shut>0&&b.x<FAR&&b.x>NEAR+8)g.hit(b);
   if(b.x<236&&b.st==='run'){b.st='in';if(g.isBad(b)){g.cakes--;g.shk=.5;g.ev.push(['bad',b]);if(g.cakes<=0)g.over='cake';}else if(b.k==='barry'){g.cakes=Math.min(5,g.cakes+1);g.pts+=3;g.ev.push(['barry']);}else{g.in++;g.pts+=2;g.ev.push(['in',b]);}}});
  g.o=g.o.filter(function(b){return b.st!=='in'&&b.x<1950&&b.up>-300;});};
 function fell(q){q.st='fly';q.fx=rnd(300,500);q.fy=rnd(300,420);g.pts=Math.max(0,g.pts-2);g.ev.push(['oops',q]);}
 g.hit=function(b){if(!g.isBad(b))return fell(b);g.pts++;if(b.x>MID){b.st='roll';b.fx=880;b.ch=0;g.ev.push(['splat',b]);}else{b.st='fly';b.fx=rnd(330,430);b.fy=rnd(640,720);g.ev.push(['lob',b]);}};
 g.slam=function(){if(g.over||g.rest>0)return;g.shut=.16;g.rest=.36;g.ev.push(['slam']);var b=g.next();if(b&&b.x<FAR&&b.x>NEAR)g.hit(b);};
 g.next=function(){return g.o.filter(function(b){return b.st==='run';}).sort(function(a,b){return(a.x-236)/a.v-(b.x-236)/b.v;})[0];};
 /* the best mat for this one: gold when the next one is bad too, blue when a real parcel is close behind */
 g.mat=function(b){var q=g.o.filter(function(o){return o.st==='run'&&o!==b&&o.x>b.x&&o.x<b.x+760;}).sort(function(x,y){return x.x-y.x;})[0];return!q||g.isBad(q)?'gold':'blue';};return g;}
function legs(c,x,y,T,v){[0,1.6].forEach(function(p){var s=Math.sin(T*v/18+p*2);D.ln(c,x-9+p*11,y-14,x-9+p*11+s*9,y,5,NAVY);});}
XP.door=function(){return J.xgo('door','Slam the door!',sub('door',['You are the network card on Nan\'s door. She lives at number 90.','Everybody runs faster now.','The geese have told their friends.','Hold on to your cakes.']),async function(l){var g=Slam(l),P=D.pops();
 await J.owngame({G:g,job:['Press the space bar to slam the door on anything not for 90.','A network card only lets in what has its own address.'],linger:2,bar:function(){return D.left(g);},key:function(k){if(k==='Space')g.slam();},down:function(){g.slam();},
  ev:function(e){var b=e[1];if(e[0]==='slam'){J.snd('boom');g.shk=.12;}if(e[0]==='splat')P.add(any(['SPLAT!','BONK!','OOF!']),470,210,'#c62f3b');if(e[0]==='lob'){J.snd('pop');P.add('Up and over!',470,210,BLUE);}if(e[0]==='bowl')J.snd('pop');if(e[0]==='roll'&&e[2]>1){J.snd('ta');P.add(e[2]>3?'STRIKE! '+e[2]+' down!':e[2]+' down!',clamp(b.x,420,1130),214,'#c62f3b');if(e[2]>3)g.shk=.4;}if(e[0]==='oops'){J.snd('pop');P.add(b.k==='barry'?'That was Uncle Barry!':'That one was for 90!',clamp(b.x,360,1130),158,'#c77700');}if(e[0]==='in'){J.snd('ta');P.add('For Nan!',330,186);}if(e[0]==='barry'){J.snd('ta');P.add('Uncle Barry brought a cake!',470,160,'#2a7d4f');}if(e[0]==='bad'){J.snd('boom');P.add(b.k==='box'?'Wrong house! It took a cake.':'It ate a cake!',470,160,'#c62f3b');}if(e[0]==='pop'){J.snd('pop');P.add('There was a goose in it!',b.x,238,'#c77700');}if(e[0]==='line')P.add('A whole line of them!',1080,150,'#c62f3b');if(e[0]==='end')J.snd('ta');},
  pilot:function(){var b=g.next();if(!b||!g.isBad(b))return;if(b.at==null){var m=g.mat(b);b.at=(m==='gold'?378:286)+rnd(-1,1)*PILOT.r*130-(b.pop>0?PILOT.r*70:0);}if(b.x<b.at&&b.x>NEAR){b.at=-1;g.slam();}},
  avoid:function(){return g.o.map(function(b){return[b.x-45,205,90,130,6];}).concat([[240,190,190,160,6],[270,135,400,50,5]]);},
  at:function(){var b=g.next();if(!b)return{t:'Get ready. Somebody is about to run up the path. Read the number they carry.'};var p=[clamp(b.x,300,1310),285],m=g.mat(b);return!g.isBad(b)?{at:p,r:44,t:b.k==='barry'?'Uncle Barry has a cake for Nan. Let him in.':b.x>1300?'Somebody for 90 is coming from here. Keep the door open.':'This one says 90. Keep the door open. Do not press anything.'}:b.x<(m==='gold'?FAR:MID)?{at:p,r:44,t:'Now! Press the space bar.'}:b.x>1300?{at:p,r:44,t:'Get ready. Somebody not for 90 is coming. Press the space bar when they are on the '+m+' mat.'}:m==='gold'?{at:[373,327],r:44,t:'The first one is not for 90. When it is on the gold mat, press the space bar.'}:{at:[285,327],r:44,t:'The first one is not for 90. Wait until it is on the blue mat. Then press the space bar.'};},
  draw:function(c,G,dt,T){c.save();D.shake(c,g,dt);D.put(c,LAWN);D.bx(c,250,318,1130,14,'#e9d8a6');D.cot(c,1180,292,.8,'#e9c46a','#30638e');D.tree(c,980,296,.9);
   D.bx(c,-20,70,270,264,'#e7f0f4');D.pg(c,[[-30,106],[-30,68],[160,68],[290,128],[250,128]],'#a23b4a');D.bx(c,150,196,100,136,'#ffe9a8');D.bx(c,20,200,104,64,'#8a5a3c',4);D.bx(c,27,207,90,50,'#ffe9a8',2);
   for(var i=0;i<g.cakes;i++)R.drawAt(c,'cake',{x:36+i*(g.cakes>3?19:27),y:256,s:.3});D.bx(c,14,262,116,8,'#8f6243',2);D.badge(c,'90',200,160,22,BLUE);
   var nb=g.next(),bad=nb&&g.isBad(nb),on=!bad||nb.x>FAR?'':nb.x>MID?'g':'b';D.bx(c,NEAR+8,316,MID-NEAR-11,40,on==='b'?'#1a8fe0':BLUE,5);D.bx(c,MID+3,316,FAR-MID-6,40,on==='g'?'#ffd43b':GOLD,5);D.tx(c,'throw',(NEAR+MID)/2+4,327,16,'#fff');D.tx(c,'it over',(NEAR+MID)/2+4,345,16,'#fff');D.tx(c,'knock',(MID+FAR)/2,327,16,NAVY);D.tx(c,'it over',(MID+FAR)/2,345,16,NAVY);
   if(g.shut>0){D.pg(c,[[250,196],[392,186],[392,330],[250,332]],'#a23b4a');D.pg(c,[[268,212],[374,205],[374,250],[268,254]],'#bf5563');D.pg(c,[[268,270],[374,268],[374,314],[268,316]],'#bf5563');D.el(c,380,264,5,6,GOLD);for(i=0;i<4;i++)D.ln(c,402+i*5,200+i*34,430+i*5,194+i*34,4,CREAM);}else{D.pg(c,[[150,196],[176,206],[176,326],[150,332]],'#a23b4a');}
   g.o.forEach(function(b){var y=320-(b.st==='fly'?b.up+20:b.st==='roll'?26:Math.abs(Math.sin(T*b.v/30))*7);c.save();c.translate(b.x,y);if(b.st!=='run')c.rotate(b.a);if(b.k==='barry'){R.drawBarry(c,0,4,.52,{dir:-1,arm:1,face:'happy',walk:T*9});if(b.st==='run'){R.drawAt(c,'cake',{x:-34,y:-52,s:.36});D.badge(c,'90',0,-140,17,BLUE);}}else if(b.k==='box'){if(b.st==='run')legs(c,0,0,T,b.v);var o=b.st==='roll'?38:0;D.bx(c,-34,-66+o,68,54,b.c,6);D.bx(c,-34,-44+o,68,7,CREAM);D.bx(c,-26,-60+o,52,36,CREAM,5);D.tx(c,b.n,0,-41+o,27,NAVY);}else{c.scale(b.st==='run'?-1:.9,1);R.drawAt(c,b.k,{x:0,y:b.st==='roll'?22:0,s:.8});}c.restore();if(b.st==='roll')for(var j=1;j<4;j++)D.el(c,b.x-30-j*22,330-j*3,11-j*2,7-j,'rgba(255,253,245,.75)');});
   D.tx(c,'Points: '+g.pts,683,358,24,CREAM,'center','#4c7a35');P.draw(c,dt);if(g.over)D.end(c,g.over==='time'?'Nan\'s door is safe!':'The cakes are all gone!',g.over==='time');c.restore();}});return g.pts;},
 function(n){return'You scored '+n+' points on Nan\'s door.';});};
})();
