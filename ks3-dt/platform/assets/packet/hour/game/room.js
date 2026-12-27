/* J1 L10 rough: Nan's cottage in Iceland. Barry does EXACTLY what the words say. Stage units 1366 x 379. Draws + acts; no pupil words except Barry's speech, passed in. */
(function(){'use strict';
var T=Math.PI*2,FL=338,W=1366,H=379,c,t=0,R={};
function box(x,y,w,h,r,f){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();}
function el(x,y,a,b,f,r){c.beginPath();c.ellipse(x,y,a,b,r||0,0,T);c.fillStyle=f;c.fill();}
function ln(p,w,s){c.beginPath();c.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.lineWidth=w;c.strokeStyle=s;c.lineCap=c.lineJoin='round';c.stroke();}
function cv(x0,y0,x1,y1,x2,y2,w,s){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.lineWidth=w;c.strokeStyle=s;c.lineCap='round';c.stroke();}

var K=Rules.W,HOME={cake:[205,262],goose:[66,FL],table:[400,FL],chair:[590,FL],balloons:[730,FL],sheep:[830,FL],tub:[1035,FL],flowers:[1255,FL]},SZ={cake:[74,60],goose:[70,66],table:[190,74],chair:[84,48],balloons:[60,60],sheep:[118,76],tub:[170,34],flowers:[150,40]};
var O,B,fx,party,S,wet=0,N;
R.reset=function(){O={};K.forEach(function(k){O[k]={k:k,x:HOME[k][0],y:HOME[k][1],on:null,sq:0,show:true,mood:0,wob:0,s:1,flat:0,up:0,soup:0};});B={x:330,y:FL,dir:1,arm:0,hold:null,face:0,walk:0,say:'',shake:0,sit:0,icing:0,wet:0,tire:0,dizzy:0};fx=[];party={lights:0};S={cake:true,cross:false};R.at={};R.ev=[];wet=0;N=null;R.tasks=[];};
R.O=function(){return O;};R.B=function(){return B;};R.S=function(){return S;};R.party=function(){return party;};R.home=HOME;R.size=SZ;
function top(k){return O[k].y-SZ[k][1]*(O[k].s||1)*(O[k].flat?.4:1);}
function riders(k){return K.filter(function(j){return O[j].on===k&&O[j].show;});}
function settle(){K.forEach(function(k){riders(k).forEach(function(j){O[j].x=O[k].x;O[j].y=top(k)+2;});});}
R.tasks=[];R.speed=1;var Q=1.45;
function step(ms,f){return new Promise(function(ok){var a=0;R.tasks.push(function(dt){a+=dt*1000*R.speed*Q;var u=Math.min(1,a/ms);f(u);if(u>=1){ok();return true;}});});}
R.wait=function(ms){return step(ms,function(){});};
function ease(u){return u*u*(3-2*u);}
function go(x,v){var x0=B.x,d=Math.abs(x-x0);if(d<4)return Promise.resolve();B.dir=x>x0?1:-1;return step(Math.max(200,d*(v||1.7)),function(u){B.x=x0+(x-x0)*u;B.walk=u<1?1:0;carry();});}
function carry(){if(!B.hold)return;var o=O[B.hold];o.x=B.x;o.y=B.y-150*B.arm+B.tire*30;o.wob=Math.sin(t*(9+B.tire*14))*(.05+B.tire*.12);settle();}
R.carry=carry;
R.lift=async function(k){B.say='';B.sit=0;var o=O[k];await go(o.x-(o.x>B.x?70:-70));o.on=null;B.hold=k;var y0=o.y,x0=o.x;R.snd('lift');if(k==='sheep')o.mood=1;await step(380,function(u){u=ease(u);B.arm=u;o.x=x0+(B.x-x0)*u;o.y=y0+(B.y-150-y0)*u;settle();});};
/* arms give out: it lands on his own head */
R.dropOnHead=async function(){var k=B.hold,o=O[k];B.hold=null;B.arm=0;B.tire=0;B.dizzy=1;R.snd('boom');if(k==='tub'){splash(B.x,150,60);B.wet=1;}var y0=o.y,x=B.x+80*B.dir;x=Math.max(70,Math.min(1290,x));await step(420,function(u){o.y=y0+(FL-y0)*u*u;o.x=B.x+(x-B.x)*u;o.wob=(1-u)*.4;settle();});o.wob=0;await R.wait(1500);B.dizzy=0;};
R.put=async function(a,b){var o=O[a],p=O[b];if(p.on){p.on=null;}await go(p.x-(p.x>B.x?64:-64));var x0=o.x,y0=o.y,ty=top(b)+2;B.hold=null;B.tire=0;await step(340,function(u){u=ease(u);B.arm=1-u;o.x=x0+(p.x-x0)*u;o.y=y0+(ty-y0)*u-Math.sin(u*Math.PI)*24;o.wob=0;});o.on=b;R.at[a]=b;settle();R.snd('drop');p.sq=1;B.face=1;
  if(b==='tub')splash(p.x,FL-40,a==='goose'?16:34);
  var e=Rules.pair(a,b,S);for(var i=0;i<e.length;i++)await play(e[i],a,b);if(!e.length)await R.wait(380);B.face=0;};
R.after=async function(){await R.wait(250);var e=Rules.after(R.at,S),inv={};for(var k in R.at)inv[R.at[k]]=k;for(var i=0;i<e.length;i++){if(e[i]==='eats'){var o=O.sheep,x0=o.x,cx=O.cake.x+(O.cake.x>x0?-70:70),y0=o.y;o.on=null;await step(900,function(u){o.x=x0+(cx-x0)*u;o.y=y0+(FL-y0)*Math.min(1,u*3);o.hop=1;settle();});o.hop=0;}
  else{B.say=R.txt.sit;var c0=O.chair.x;await go(c0-60);B.dir=1;await step(320,function(u){B.x=c0-60+60*u;B.sit=u;B.y=FL-u*8;});}await play(e[i],inv.chair,'chair',1);}
  if(!e.some(function(v){return v!=='eats';})){B.say=R.txt.done;await R.wait(500);}};
async function play(e,a,b,late){R.ev.push(e);var px=B.x;
  if(e==='eats'){R.snd('munch');O.sheep.mood=2;px=O.sheep.x;var ck=O.cake;splat(ck.x,ck.y-24,20);await step(700,function(u){ck.s=1-u;});ck.show=false;O.sheep.s=1.28;}
  if(e==='sat'){R.snd('splat');splat(O.chair.x,FL-60,46);O.cake.flat=1;B.icing=1;B.say=R.txt.oh;px=O.chair.x;}
  if(e==='squash'){R.snd('splat');splat(O.cake.x,O.cake.y-20,34);O.cake.flat=1;settle();px=O.cake.x;}
  if(e==='goosecake'){R.snd('honk');O.cake.flat=1;splat(O.cake.x,O.cake.y-20,30);settle();px=O.cake.x;}
  if(e==='soup'){R.snd('splash');O.cake.show=false;O.tub.soup=1;splash(O.tub.x,FL-30,50,1);px=O.tub.x;}
  if(e==='fluff'){R.snd('baa');px=O.sheep.x;await step(700,function(u){O.sheep.s=1+.75*u;});O.sheep.mood=2;}
  if(e==='flood'){R.snd('splash');splash(O.tub.x,FL-30,90);px=O.tub.x;wet=1;}
  if(e==='soak'){R.snd('splash');splash(B.x,190,90);B.wet=1;B.say=R.txt.wet;if(b==='cake')O.cake.flat=1;settle();}
  if(e==='ride'){var o=O.sheep,x0=o.x;R.snd('baa');px=x0;o.hop=1;await step(1500,function(u){o.x=x0-Math.sin(u*Math.PI)*170;settle();});o.hop=0;}
  if(e==='sitsheep'){R.snd('baa');O.sheep.mood=1;O.sheep.sq=1;B.y=FL-50;px=O.chair.x;B.say=R.txt.sorry;}
  if(e==='sheepfly'||e==='cakefly'){var q=O[b],y0=q.y;px=q.x;R.snd('float');B.say=R.txt.back;await step(1100,function(u){q.y=y0+(218-y0)*ease(u);settle();});q.up=1;}
  if(e==='bang'){R.snd('boom');var bl=O.balloons,rider=bl.on||null;px=bl.x;for(var i=0;i<40;i++)fx.push({x:bl.x,y:bl.y-70,vx:(Math.random()-.5)*700,vy:-200+(Math.random()-.5)*500,r:3+Math.random()*5,c:['#ff6b6b','#ffd93d','#4dabf7'][i%3],l:.9});bl.show=false;B.shake=1;if(b==='balloons'){var w=O[a];w.on=null;if(a==='cake'){w.show=false;B.icing=1;splat(B.x,170,50);R.snd('splat');}else{var yy=w.y;await step(260,function(u){w.y=yy+(FL-yy)*u*u;settle();});w.sq=1;}}await R.wait(250);}
  if(e==='chase'){R.snd('honk');var g=O.goose;px=B.x;riders('goose').forEach(function(j){O[j].on=null;O[j].y=FL;});g.on=null;g.y=FL;g.mood=1;B.sit=0;B.y=FL;B.say=R.txt.run;B.arm=.6;var pts=B.x>680?[150,820]:[840,160];for(var n=0;n<2;n++){var s0=B.x,g0=g.x,to=pts[n];B.dir=to>s0?1:-1;g.dir=B.dir;if(n===1)shot(e,s0+(to-s0)*.3);await step(1000,function(u){B.x=s0+(to-s0)*u;B.walk=1;g.x=g0+(to-90*B.dir-g0)*Math.min(1,u*1.08);g.hop=1;if(Math.random()<.2)fx.push({x:g.x,y:g.y-40,vx:0,vy:-60,r:4,c:'#fff',l:1.2,g:80});});if(!n)R.snd('honk');}B.walk=0;B.arm=0;g.hop=0;B.shake=0;await R.wait(200);return;}
  if(e==='barryfly'){R.snd('float');B.say=R.txt.fly;px=O.chair.x;O.balloons.up=1;await step(1500,function(u){var h=110*ease(u);O.chair.y=FL-h;B.y=FL-8-h;settle();});}
  shot(e,px);await R.wait(late?900:650);B.shake=0;}
function shot(e,x){if(R.onEvent)R.onEvent(e,x);}
R.act=async function(w){for(var i=0;i<8;i+=2){B.say=R.txt.lift.replace('{x}',R.txt.n[w[i]]);await R.lift(w[i]);B.say=R.txt.on.replace('{x}',R.txt.n[w[i]]).replace('{y}',R.txt.at[w[i+1]]);await R.put(w[i],w[i+1]);}await R.after();};
R.nanIn=async function(early){N={x:1400,mood:0,say:'',walk:1};await step(1500,function(u){N.x=1400-545*u;});N.walk=0;B.say='';R.snd('ta');var good=S.cake&&!S.cross&&!early;N.mood=good?1:2;N.say=good?R.txt.happy:!S.cake?R.txt.nocake:early?R.txt.early:R.txt.goose;if(good){party.lights=1;R.confetti();}await R.wait(1800);return good;};
function splat(x,y,n){for(var i=0;i<n;i++)fx.push({x:x,y:y,vx:(Math.random()-.5)*460,vy:-120-Math.random()*340,r:2+Math.random()*7,c:['#fff','#ffd6e4','#f5a3bf','#a86a3a'][i%4],l:1.3});}
function splash(x,y,n,pink){for(var i=0;i<n;i++)fx.push({x:x,y:y,vx:(Math.random()-.5)*520,vy:-160-Math.random()*380,r:3+Math.random()*7,c:(pink?['#ffc9de','#fff','#ff8fb5']:['#a5d8ff','#fff','#74c0fc'])[i%3],l:1.3});}
R.oops=async function(say){B.say=say;B.wet=1;B.shake=1;R.snd('splash');splash(B.x,120,80);await R.wait(1500);B.shake=0;B.say='';};
R.bite=async function(n){var o=O.cake;if(!o.show||!S.cake){B.say='I will have a wee sit down.';await R.wait(900);return;}B.say='I will just try the cake.';await go(o.x-(o.x>B.x?60:-60));R.snd('munch');splat(o.x,o.y-24,14);o.s=n>1?.4:.72;if(n>1){S.cake=false;o.show=false;}await R.wait(700);};
function swap(ctx,b,n,x,y,k,f){var z=[c,B,N,R.mute];c=ctx;B=b||B;N=n||N;R.mute=1;c.save();c.translate(x,y);c.scale(k,k);f();c.restore();c=z[0];B=z[1];N=z[2];R.mute=z[3];}
R.drawBarry=function(ctx,x,y,k,b){swap(ctx,Object.assign({x:0,y:0,dir:1,arm:0,hold:null,face:0,walk:0,say:'',shake:0,sit:0,icing:0,wet:0,tire:0,dizzy:0},b),null,x,y,k,barry);};
R.drawNan=function(ctx,x,y,k,n){swap(ctx,null,Object.assign({x:0,mood:1,say:'',walk:0},n),x,y-FL*k,k,nan);};
R.clock=function(d){t+=d;};
R.drawAt=function(ctx,k,o){var z=c;c=ctx;c.save();c.translate(o.x,o.y);c.scale(o.s||1,o.s||1);D[k](o);if(k==='tub'){}c.restore();c=z;};
R.confetti=function(){for(var i=0;i<120;i++)fx.push({x:Math.random()*W,y:-20-Math.random()*200,vx:(Math.random()-.5)*60,vy:60+Math.random()*120,r:3+Math.random()*3,c:['#ff6b6b','#ffd93d','#4dabf7','#69db7c','#da77f2'][i%5],l:5,g:30});};
R.snd=function(){};
R.txt={n:{cake:'The cake',goose:'The goose',table:'The table',chair:'The chair',balloons:'The balloons',sheep:'The sheep',tub:'The hot tub',flowers:'The flowers'},at:{cake:'on the cake',goose:'on the goose',table:'on the table',chair:'on the chair',balloons:'on the balloons',sheep:'on the sheep',tub:'in the hot tub',flowers:'on the flowers'},
 lift:'{x}… right you are!',on:'{x}… {y}!',sit:'All done. I will sit down.',done:'All done! Just as you said.',oh:'Oh. That was the cake.',wet:'That was full of water!',sorry:'Sorry, sheep.',back:'Come back!',run:'NOT THE GOOSE!',fly:'I am leaving the ground!',happy:'My best birthday ever!',nocake:'Where is my cake?',early:'My party is not ready!',goose:'Why is that goose so cross?'};
/* ---------- drawing ---------- */
var grn=null;function grainy(){if(!grn){grn=document.createElement('canvas');['contextlost','contextrestored'].forEach(function(e){grn.addEventListener(e,function(){grn=null;});});grn.width=683;grn.height=190;var g=grn.getContext('2d');for(var i=0;i<11000;i++){g.fillStyle=i%2?'rgba(255,255,255,.10)':'rgba(60,30,10,.07)';g.fillRect(Math.random()*683,Math.random()*190,1.4,1.4);}}c.drawImage(grn,0,0,W,H);}
function hill(p,f){c.fillStyle=f;c.beginPath();p.forEach(function(q,i){i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.fill();}
function back(){var i,g=c.createLinearGradient(0,0,0,230);g.addColorStop(0,'#8ed1dc');g.addColorStop(.6,'#fbe7b8');g.addColorStop(1,'#f9c49a');c.fillStyle=g;c.fillRect(880,0,500,H);
  el(1255,118,40,40,'#fff3d0');
  hill([[880,232],[985,120],[1045,175],[1150,78],[1275,205],[1366,150],[1366,250],[880,250]],'#6f9fb0');hill([[985,120],[957,150],[975,143],[990,156],[1012,145]],'#fffdf5');hill([[1150,78],[1108,121],[1134,111],[1156,128],[1194,122]],'#fffdf5');
  hill([[880,226],[960,190],[1080,226],[1210,184],[1366,222],[1366,250],[880,250]],'#4c8496');
  c.fillStyle='#4f9fa0';c.fillRect(880,236,500,46);c.fillStyle='rgba(255,243,208,.55)';for(i=0;i<9;i++)c.fillRect(1180+((i*41)%130),241+i*4,46-i*2,2);
  hill([[880,276],[1100,262],[1366,272],[1366,H],[880,H]],'#7d9a4f');c.fillStyle='#69873f';c.fillRect(880,FL-8,500,H);
  for(i=0;i<9;i++){var fxx=950+i*49,fy=318-((i*37)%19);ln([fxx,fy,fxx,fy-9],2,'#4c6b2c');el(fxx,fy-11,4,4,['#fffdf5','#7b2d8b','#f2a900'][i%3]);}
  for(i=0;i<8;i++)hill([[1000+i*50,296],[1000+i*50,264],[1005+i*50,257],[1010+i*50,264],[1010+i*50,296]],'#fffdf5');ln([990,274,1366,274],5,'#fffdf5');
  /* the room: painted boards, red trim */
  c.fillStyle='#cfe5d8';c.fillRect(0,0,905,FL-8);for(i=0;i<31;i++){c.fillStyle='#b9d6c8';c.fillRect(i*30,0,3,FL-8);c.fillStyle='#dcefe4';c.fillRect(i*30+3,0,3,FL-8);}
  c.fillStyle='#30638e';c.fillRect(0,FL-52,905,44);c.fillStyle='#254f73';for(i=0;i<31;i++)c.fillRect(i*30,FL-52,2,44);c.fillStyle='#fffdf5';c.fillRect(0,FL-58,905,7);
  c.fillStyle='#b9824f';c.fillRect(0,FL-8,905,60);c.fillStyle='#fffdf5';c.fillRect(0,FL-13,905,6);c.strokeStyle='#96643a';c.lineWidth=2;for(i=0;i<9;i++){c.beginPath();c.moveTo(i*115-20,FL-7);c.lineTo(i*122-60,H);c.stroke();}
  c.fillStyle='#f2b632';c.fillRect(890,84,24,FL-92);c.fillStyle='#d99a1c';for(i=0;i<5;i++)c.fillRect(890+i*5,84,2,FL-92);hill([[872,92],[884,72],[932,72],[944,92]],'#a63446');
  /* window, clock, cupboard */
  c.fillStyle='#fffdf5';c.fillRect(556,108,158,112);g=c.createLinearGradient(0,118,0,210);g.addColorStop(0,'#8ed1dc');g.addColorStop(1,'#fbe0ae');c.fillStyle=g;c.fillRect(566,118,138,92);hill([[566,196],[598,160],[626,186],[660,150],[704,190],[704,210],[566,210]],'#6f9fb0');c.fillStyle='#4f9fa0';c.fillRect(566,198,138,12);c.fillStyle='#fffdf5';c.fillRect(631,118,7,92);c.fillRect(566,158,138,6);c.fillStyle='#a63446';c.fillRect(550,218,170,8);
  c.fillStyle='#e4572e';[[550,1],[720,-1]].forEach(function(q){c.beginPath();c.moveTo(q[0],104);c.lineTo(q[0]+q[1]*62,104);c.quadraticCurveTo(q[0]+q[1]*44,164,q[0]+q[1]*14,178);c.lineTo(q[0]+q[1]*20,218);c.lineTo(q[0],218);c.fill();});c.fillStyle='#fffdf5';c.fillRect(540,100,190,6);
  c.fillStyle='#a63446';c.fillRect(110,262,190,68);c.fillStyle='#8a2739';c.fillRect(204,272,3,58);c.fillRect(110,262,190,5);c.fillStyle='#fffdf5';c.fillRect(102,254,206,11);el(196,300,4,4,'#f2a900');el(215,300,4,4,'#f2a900');
  el(800,150,31,31,'#23303f');el(800,150,26,26,'#fffdf5');ln([800,150,800,131],4,'#23303f');ln([800,150,800+14*Math.cos(t*.2),150+14*Math.sin(t*.2)],3,'#d1495b');
  c.strokeStyle='#23303f';c.lineWidth=1.6;c.beginPath();for(i=0;i<=32;i++){var u=i/32,xx=14+u*880;i?c.lineTo(xx,97+Math.sin(u*Math.PI)*18):c.moveTo(xx,97);}c.stroke();
  for(i=0;i<16;i++){var bx=20+i*56,by=98+Math.sin(i/15*Math.PI)*18;c.fillStyle=['#e4572e','#f2a900','#30638e','#2a9d8f'][i%4];c.beginPath();c.moveTo(bx,by);c.lineTo(bx+30,by);c.lineTo(bx+15,by+27);c.fill();c.fillStyle='rgba(255,253,245,.8)';c.fillRect(bx+6,by+5,18,3);}
  grainy();
  if(party.lights)for(i=0;i<22;i++){var q=.55+.45*Math.sin(t*5+i);c.globalAlpha=q;el(20+i*41,92,7,7,['#ffd43b','#ff8787','#74c0fc'][i%3]);c.globalAlpha=1;}}
var D={
 goose:function(o){var h=o.hop?Math.sin(t*18)*6:0,m=o.mood===1;if(o.dir===-1)c.scale(-1,1);[-7,9].forEach(function(x,i){ln([x,-18,x+(i?h:-h),-2,x+(i?h:-h)+8,-1],4,'#f08c00');});el(-3,-30,31,19,'#fff');c.beginPath();c.moveTo(-28,-34);c.lineTo(-46,-46);c.lineTo(-26,-22);c.fillStyle='#fff';c.fill();el(-6,-32,19,11,'#dee2e6',m?-.5+Math.sin(t*22)*.4:.1);var a=m?.5:0;c.save();c.translate(18,-34);c.rotate(a);ln([0,0,6,-32],11,'#fff');el(8,-38,11,10,'#fff');c.beginPath();c.moveTo(16,-42);c.lineTo(36,-37-(m?4:0));c.lineTo(17,-34);c.fillStyle='#f76707';c.fill();if(m){c.beginPath();c.moveTo(16,-36);c.lineTo(33,-28);c.lineTo(14,-31);c.fill();}el(11,-41,2.4,3,'#111');if(m)ln([5,-49,15,-45],2.6,'#333');c.restore();},
 balloons:function(o){var s=Math.sin(t*2)*4;[[-24,-104,'#ff6b6b'],[0,-122,'#ffd43b'],[25,-102,'#4dabf7'],[-9,-84,'#69db7c']].forEach(function(b,i){ln([0,-6,b[0]+s,b[1]+20],1.6,'#868e96');el(b[0]+s,b[1],17,21,b[2]);el(b[0]+s-6,b[1]-8,4,6,'rgba(255,255,255,.7)');});box(-10,-12,20,12,4,'#845ef7');},
 chair:function(){box(-36,-98,9,98,3,'#2b8a3e');box(-38,-100,14,52,6,'#40c057');box(-40,-50,80,13,5,'#40c057');box(-34,-40,8,40,3,'#2b8a3e');box(28,-40,8,40,3,'#2b8a3e');},
 tub:function(o){el(0,-60,80,13,o.soup?'#ffc9de':'#a5d8ff');if(!o.off)for(var i=0;i<4;i++){var q=(t*.5+i*.27)%1;c.globalAlpha=.55*(1-q);el(-50+i*34+Math.sin(t+i)*6,-70-q*50,9+q*8,8+q*6,'#fff');c.globalAlpha=1;}},
 table:function(){box(-95,-74,190,16,6,'#e8590c');box(-95,-66,190,10,3,'#c44a08');[-82,70].forEach(function(x){box(x,-58,12,58,3,'#a63f0a');});for(var i=0;i<6;i++){c.fillStyle=i%2?'#fff':'#ffc9c9';c.beginPath();c.moveTo(-90+i*30,-62);c.lineTo(-60+i*30,-62);c.lineTo(-75+i*30,-44);c.fill();}},
 cake:function(o){var f=o.flat?.42:1;c.scale(1+(1-f)*.45,f);box(-42,-6,84,8,4,'#cfe8ff');box(-33,-34,66,30,6,'#a86a3a');box(-35,-38,70,14,7,'#ff8fb5');for(var i=0;i<6;i++)el(-29+i*11.6,-25,5,7+i%2*3,'#ff8fb5');box(-22,-54,44,20,6,'#fff0f6');if(f===1){[-12,0,12].forEach(function(x,i){box(x-2,-68,4,15,2,['#4dabf7','#ffd43b','#69db7c'][i]);el(x,-72+Math.sin(t*12+i)*.8,3,5,'#ff922b');el(x,-71,1.5,3,'#fff3bf');});}},
 sheep:function(o){var up=B.hold==='sheep',k=up?Math.sin(t*16)*9:0,ch=o.mood===2?Math.sin(t*6)*3:0;[-26,-12,14,28].forEach(function(x,i){ln([x,-24,x+(i%2?k:-k)*.7,-1+(up?10:0)],7,'#3b3b45');});
   [[-34,-46,20],[-14,-60,22],[12,-60,22],[32,-48,20],[0,-40,30],[-22,-36,20],[24,-36,20]].forEach(function(p){el(p[0],p[1],p[2],p[2]*.86,'#e7dfd2');});[[-32,-49,18],[-13,-63,19],[12,-63,19],[30,-51,17],[0,-46,26]].forEach(function(p){el(p[0],p[1],p[2],p[2]*.84,'#fffaf0');});
   c.save();c.translate(50,-58+ch);c.rotate(o.mood===1?-.18:.05);el(-9,-7,12,5,'#2f2f38',-.5);el(17,-7,12,5,'#2f2f38',.5);el(4,4,15,20,'#3b3b45');el(4,-14,12,8,'#fffaf0');var w=o.mood===1?1.35:1,bl=(t+1)%3.7<.13?.1:1;el(-3,0,5*w,6*w*bl,'#fff');el(11,0,5*w,6*w*bl,'#fff');el(-2,1,2.4,3*bl,'#111');el(12,1,2.4,3*bl,'#111');if(o.mood===1)el(4,15,4,5,'#ff8787');else cv(0,14,4,17,8,14,2,'#fff');c.restore();},
 flowers:function(){el(0,-8,78,14,'#7a4b2a');box(-74,-26,148,20,9,'#8a5733');el(0,-27,74,10,'#7cc65c');for(var i=0;i<7;i++){var x=-58+i*19;ln([x,-28,x+Math.sin(t*3+i)*2,-44],3,'#4e9a3b');el(x+Math.sin(t*3+i)*2,-47,7,7,['#ff8fb5','#ffd43b','#b197fc'][i%3]);el(x+Math.sin(t*3+i)*2,-47,2.6,2.6,'#fff');}}};
function thing(k){var o=O[k];if(!o.show)return;o.sq=Math.max(0,o.sq-.04);c.save();c.translate(o.x,o.y);c.rotate(o.wob);var s=Math.sin(o.sq*9)*o.sq*.13;var bob=o.up?Math.sin(t*2.2)*5:0;c.translate(0,bob);c.scale((1+s)*(o.s||1),(1-s)*(o.s||1));if(o.on===null&&B.hold!==k&&!o.up){c.globalAlpha=.16;el(0,2,SZ[k][0]*.55,7,'#000');c.globalAlpha=1;}D[k](o);c.restore();}
function tubFront(){var o=O.tub;if(B.hold==='tub'&&0)return;c.save();c.translate(o.x,o.y);c.rotate(o.wob);c.beginPath();c.moveTo(-85,-60);c.quadraticCurveTo(0,-38,85,-60);c.lineTo(74,-4);c.quadraticCurveTo(0,8,-74,-4);c.closePath();c.fillStyle='#b9763f';c.fill();c.lineWidth=3;c.strokeStyle='#8f5527';for(var i=-3;i<=3;i++){c.beginPath();c.moveTo(i*22,-49+Math.abs(i)*-2.6);c.lineTo(i*19,-1);c.stroke();}c.lineWidth=5;c.strokeStyle='#adb5bd';c.beginPath();c.moveTo(-80,-34);c.quadraticCurveTo(0,-14,80,-34);c.stroke();c.restore();}
function nan(){if(!N)return;var s=N.walk?Math.sin(t*14):0;c.save();c.translate(N.x,FL);c.globalAlpha=.16;el(0,2,32,6,'#000');c.globalAlpha=1;ln([-8,-24,-8+s*9,-4],10,'#e8c39e');ln([8,-24,8-s*9,-4],10,'#e8c39e');box(-17+s*9,-8,20,9,4,'#343a40');box(0-s*9,-8,20,9,4,'#343a40');c.beginPath();c.moveTo(-17,-88);c.lineTo(17,-88);c.lineTo(31,-18);c.lineTo(-31,-18);c.closePath();c.fillStyle='#7048e8';c.fill();el(0,-55,3,3,'#ffd43b');el(0,-38,3,3,'#ffd43b');cv(-16,-80,-40,-66,N.mood===1?-44:-30,N.mood===1?-96:-46,9,'#7048e8');box(-46,-48,26,20,5,'#e64980');cv(16,-80,34,-66,N.mood?38:28,N.mood?-98:-48,9,'#7048e8');el(0,-108,21,22,'#ffe0c2');el(0,-130,12,11,'#f1f3f5');c.beginPath();c.arc(0,-112,22,Math.PI,T);c.fillStyle='#f1f3f5';c.fill();[-8,8].forEach(function(x){el(x-1,-106,8,8,'#fff');c.lineWidth=2.4;c.strokeStyle='#495057';c.stroke();el(x-3,-105,2.6,3.2,'#111');});if(N.mood===2)el(-2,-93,4,5,'#a61e4d');else{c.beginPath();c.arc(-1,-97,7,.1,Math.PI-.1);c.fillStyle='#a61e4d';c.fill();}c.restore();if(N.say&&!R.mute)bubble(N.say,N.x-60,FL-190);}
function bubble(s,x,y){c.font='800 19px Nunito,Arial Rounded MT Bold,Arial';var w=c.measureText(s).width+34;x=Math.max(8+(R.cam||0),Math.min((R.cam||0)+(R.camW||W)-w-8,x-w/2));box(x,y,w,40,20,'#fff');c.lineWidth=2.5;c.strokeStyle='#333';c.stroke();c.fillStyle='#222';c.textAlign='left';c.textBaseline='middle';c.fillText(s,x+17,y+21);}
function barry(){var s=B.walk?Math.sin(t*15):0,b=B.walk?Math.abs(Math.cos(t*15))*4:Math.sin(t*2.4)*1.4,a=B.arm,sh=B.shake?Math.sin(t*38)*3*B.shake:0;c.save();c.translate(B.x+sh,B.y);c.globalAlpha=.16;el(0,2,38,7,'#000');c.globalAlpha=1;c.scale(B.dir,1);
  if(B.sit>.5){ln([-8,-48,24,-46,26,-8],15,'#3b5b92');ln([8,-48,34,-44,38,-8],15,'#3b5b92');box(16,-12,27,11,5,'#5c3a21');box(30,-12,27,11,5,'#5c3a21');}else{ln([-11,-44,-11+s*17,-5],15,'#3b5b92');ln([11,-44,11-s*17,-5],15,'#3b5b92');box(-24+s*17,-10,27,11,5,'#5c3a21');box(-1-s*17,-10,27,11,5,'#5c3a21');}
  c.translate(0,-b);
  function arm(x){if(a>.02){var ey=-88-40*a;cv(x,-88,x*1.7,-96,x*.95,ey-26*a+14,13,'#c92a2a');el(x*.95,ey-26*a+8,8,8,'#ffd0a8');}else{cv(x,-88,x*1.5,-68,x*1.35,-50+s*x*.2,13,'#c92a2a');el(x*1.35,-45+s*x*.2,8,8,'#ffd0a8');}}
  arm(-26);box(-31,-102,62,64,22,'#e03131');for(var i=0;i<5;i++){c.fillStyle='#fff';c.beginPath();c.moveTo(-28+i*12,-76);c.lineTo(-22+i*12,-86);c.lineTo(-16+i*12,-76);c.fill();}c.fillStyle='#fff';c.fillRect(-30,-70,60,3);arm(26);
  /* head */
  c.translate(0,-122);c.rotate(B.shake?Math.sin(t*20)*.03:Math.sin(t*1.7)*.03);el(0,0,25,27,'#ffd0a8');el(-24,2,5,7,'#f7ba8a');el(5,8,7,6,'#f7a57c');
  var bl=(t%4.1)<.12?.1:1,up=a>.4?-3:0;el(-5,-3,5.4,6.4*bl,'#fff');el(13,-3,5.4,6.4*bl,'#fff');el(-3,-2+up,2.6,3.2*bl,'#222');el(15,-2+up,2.6,3.2*bl,'#222');ln([-11,-13-B.shake*3,-1,-12-(B.face?4:0)],3.4,'#7a4a22');ln([9,-12-(B.face?4:0),19,-13-B.shake*3],3.4,'#7a4a22');
  if(B.face)el(5,19,7,5,'#a61e4d');else if(B.shake>.5)ln([-2,20,2,18,6,20,10,18],2.6,'#a61e4d');c.fillStyle='#7a4a22';c.beginPath();c.moveTo(5,10);c.quadraticCurveTo(-14,8,-14,18);c.quadraticCurveTo(-4,18,5,14);c.quadraticCurveTo(14,18,24,18);c.quadraticCurveTo(24,8,5,10);c.fill();
  if(B.icing){[[-14,-16,9],[4,-22,11],[18,-10,8],[-20,4,6]].forEach(function(p){el(p[0],p[1]-10,p[2],p[2]*.8,'#ffd6e4');});}if(B.wet)for(i=0;i<3;i++){var qq=(t*1.3+i*.33)%1;el(-20+i*20,6+qq*50,3,5,'rgba(77,171,247,'+(1-qq)+')');}
  c.fillStyle='#1864ab';c.beginPath();c.moveTo(-27,-12);c.quadraticCurveTo(-24,-40,0,-40);c.quadraticCurveTo(25,-40,27,-12);c.closePath();c.fill();box(-29,-18,58,10,5,'#fff');el(0,-41,8,8,'#fff');
  if(B.shake>.5){for(i=0;i<2;i++){var q=(t*1.6+i*.5)%1;el(-26+i*56,-10+q*26,3,5,'rgba(77,171,247,'+(1-q)+')');}}c.restore();
  if(B.dizzy){for(i=0;i<4;i++){var an=t*5+i*1.57;c.font='900 20px Arial';c.fillStyle='#fab005';c.textAlign='center';c.fillText('★',B.x+Math.cos(an)*34,B.y-165+Math.sin(an)*9);}}
  if(B.say&&!R.mute)bubble(B.say,B.x+(B.arm>.1?(B.x>(R.cam||0)+(R.camW||W)*.6?-150:150):0),Math.max(100,B.y-(B.sit?205:214)));}
R.tick=function(dt){t+=dt;var q=R.tasks;R.tasks=[];q=q.filter(function(f){return !f(dt);});R.tasks=q.concat(R.tasks);if(!B.walk&&B.hold)carry();};
R.draw=function(ctx,dt,cam,cw){c=ctx;R.cam=cam||0;R.camW=cw||W;R.tick(dt);back();
  if(wet>0){wet=Math.max(0,wet-dt*.25*R.speed);c.fillStyle='rgba(116,192,252,.6)';c.fillRect(0,FL+4-26*Math.sin(wet*Math.PI),W,60);}
  var d=function(k){return O[k].on?1+d(O[k].on):0;},ks=['flowers','tub','table','chair','sheep','goose','cake','balloons'].sort(function(a,b){return d(a)-d(b);});
  function one(k){thing(k);riders(k).forEach(one);if(k==='tub')tubFront();}
  ks.forEach(function(k){if(!O[k].on&&!under(k))one(k);});nan();barry();ks.forEach(function(k){if(!O[k].on&&under(k))one(k);});
  if(R.over)R.over(c);
  fx=fx.filter(function(p){p.l-=dt;p.vy+=(p.g==null?900:p.g)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>FL+20)p.l=0;c.globalAlpha=Math.max(0,Math.min(1,p.l));el(p.x,p.y,p.r,p.r*.8,p.c);c.globalAlpha=1;return p.l>0;});};
function under(k){var g=0;while(k&&g++<5){if(B.hold===k)return true;k=O[k].on;}return false;}
R.reset();window.Room=R;})();
