/* More to try, part 1: drawing helpers, then Keep it up!, Puffin post */
(function(){'use strict';var R=Room,J=J1,XP=J.XP,rnd=function(a,b){return a+Math.random()*(b-a);},clamp=function(v,a,b){return v<a?a:v>b?b:v;};
var D=window.D1={rnd:rnd,clamp:clamp,
pg:function(c,p,f){c.fillStyle=f;c.beginPath();p.forEach(function(q,i){c[i?'lineTo':'moveTo'](q[0],q[1]);});c.closePath();c.fill();},
bx:function(c,a,b,w,h,f,r){c.fillStyle=f;c.beginPath();c.roundRect(a,b,w,h,r||0);c.fill();},
el:function(c,a,b,w,h,f){c.fillStyle=f;c.beginPath();c.ellipse(a,b,w,h,0,0,7);c.fill();},
ln:function(c,a,b,d,e,w,f){c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();},
tx:function(c,s,a,b,z,f,al,out){c.font='900 '+z+'px Nunito,"Arial Rounded MT Bold",Arial';c.textAlign=al||'center';c.textBaseline='middle';if(out){c.lineJoin='round';c.lineWidth=z*.32;c.strokeStyle=out;c.strokeText(s,a,b);}c.fillStyle=f;c.fillText(s,a,b);},
badge:function(c,n,a,b,r,f){D.el(c,a,b,r+3,r+3,'#fffdf5');D.el(c,a,b,r,r,f||'#d1495b');D.tx(c,n,a,b+1,r*1.25,'#fff');},
tree:function(c,a,b,k){D.bx(c,a-3*k,b-12*k,6*k,14*k,'#7a5236');D.pg(c,[[a-17*k,b-10*k],[a,b-52*k],[a+17*k,b-10*k]],'#2a7d4f');D.pg(c,[[a-13*k,b-28*k],[a,b-62*k],[a+13*k,b-28*k]],'#35925f');},
cot:function(c,a,b,k,w,r){D.bx(c,a-34*k,b-44*k,68*k,44*k,w,3);D.pg(c,[[a-42*k,b-42*k],[a,b-76*k],[a+42*k,b-42*k]],r);D.bx(c,a-9*k,b-27*k,18*k,27*k,'#30638e',2);D.bx(c,a-28*k,b-33*k,14*k,14*k,'#ffe9a8',2);D.bx(c,a+14*k,b-33*k,14*k,14*k,'#ffe9a8',2);},
/* a word that floats up and fades */
pops:function(){var l=[];return{add:function(s,a,b,f){for(var i=0;i<4&&l.some(function(p){return p[4]>.35&&Math.abs(p[2]-b)<25&&Math.abs(p[1]-a)<(String(p[0]).length+String(s).length)*6.5;});i++)b+=26;l.push([s,a,b,f||'#2a7d4f',1.3]);},draw:function(c,dt){l=l.filter(function(p){p[4]-=dt;p[2]-=26*dt;c.globalAlpha=clamp(p[4]*2,0,1);D.tx(c,p[0],p[1],p[2],24,p[3],'center','#fffdf5');c.globalAlpha=1;return p[4]>0;});}};},
/* the postcard sky and hills, kept as one picture and drawn again if the browser throws it away */
back:function(kind,look){var K=Object.assign({a:'#9fd3e6',b:'#fdf0cf',sun:[1150,86,38,'#fff6d8'],m:[[60,190,150],[330,150,210],[640,196,170],[900,140,230],[1240,182,190]],mc:'#6f9db1',snow:'#fffdf5',sea:'#4f9fb0',g:'#86b35a',g2:'#a5cb74'},look||{});var v=document.createElement('canvas');v.width=2732;v.height=758;function go(){var c=v.getContext('2d'),g=c.createLinearGradient(0,0,0,379);c.setTransform(2,0,0,2,0,0);g.addColorStop(0,K.a);g.addColorStop(1,K.b);c.fillStyle=g;c.fillRect(0,0,1366,379);D.el(c,K.sun[0],K.sun[1],K.sun[2],K.sun[2],K.sun[3]);if(K.more)K.more(c);
  K.m.forEach(function(m){D.pg(c,[[m[0]-m[2],300],[m[0],m[1]],[m[0]+m[2],300]],K.mc);D.pg(c,[[m[0]-m[2]*.23,m[1]+(300-m[1])*.23],[m[0],m[1]],[m[0]+m[2]*.23,m[1]+(300-m[1])*.23],[m[0]+m[2]*.08,m[1]+(300-m[1])*.17],[m[0]-m[2]*.07,m[1]+(300-m[1])*.26]],K.snow);});
  if(kind==='land'){D.bx(c,0,262,1366,40,K.sea);D.bx(c,0,292,1366,90,K.g);D.bx(c,0,292,1366,6,K.g2);}if(kind==='sea')D.bx(c,0,262,1366,120,K.sea);}
  go();v.addEventListener('contextlost',function(e){e.preventDefault();});v.addEventListener('contextrestored',go);return v;},
put:function(c,v){c.drawImage(v,0,0,1366,379);}};
function cl(c,x,y,k){[[0,0,34],[30,6,26],[-30,7,24],[8,10,30]].forEach(function(q){D.el(c,x+q[0]*k,y+q[1]*k,q[2]*k,q[2]*k*.6,'rgba(255,253,245,.85)');});}
var LAND=D.back('land'),PUFF=D.back('land',{a:'#f7b9a1',b:'#fff1d6',sun:[640,150,46,'#fff8e0'],mc:'#b98aa0',m:[[150,170,220],[520,196,180],[980,160,260],[1330,190,170]],sea:'#7fb6c4',g:'#a9c46c',g2:'#c6da8f',more:function(c){[[180,90,1.1],[880,70,1.3],[1230,150,.9]].forEach(function(q){cl(c,q[0],q[1],q[2]);});}}),SHIP=D.back('sea',{a:'#dfe9c9',b:'#fdf6dc',sun:[220,120,34,'#fff3b8'],mc:'#8fb09a',m:[[1180,210,160],[1330,186,190]],more:function(c){[[420,80,1.4],[760,120,1.1],[1060,70,1.5]].forEach(function(q){cl(c,q[0],q[1],q[2]);});}}),KIND=['cake','flowers','balloons','chair','goose','sheep','table'],SZ={cake:.72,flowers:.5,balloons:.6,chair:.62,goose:.7,sheep:.62,table:.42};
function shake(c,g,dt){if(g.shk>0){g.shk-=dt;c.translate(rnd(-5,5)*g.shk*2,rnd(-4,4)*g.shk*2);}}

/* 1. Keep it up! Only the next number may land. */
function Keep(l){var g={t:0,T:60,ev:[],o:[],need:1,made:0,lives:3,in:0,over:null,shk:0,grav:[62,78,92,104][Math.min(3,l)],max:3+Math.min(3,l)},bag=[],nx=1,wait=0;
 function deal(){if(!bag.length){for(var i=0;i<4;i++)bag.push(nx++);bag.sort(function(){return Math.random()-.5;});}var i=g.o.length===g.max-1&&!g.o.some(function(b){return b.n===g.need;})?bag.indexOf(g.need):0;return bag.splice(Math.max(0,i),1)[0];}
 g.step=function(dt){g.t+=dt;if(g.t>=g.T){g.over='time';return;}wait-=dt;if(g.o.length<g.max&&wait<=0){g.o.push({n:deal(),k:KIND[g.made++%7],x:1390,y:rnd(120,170),vx:-rnd(210,560),vy:-70,a:0,hit:0});wait=g.o.length<2?.5:1.5;}
  g.o=g.o.filter(function(b){b.vy=Math.min(260,b.vy+g.grav*dt);b.vx*=1-.35*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.vx*dt*.004;b.hit-=dt;if(b.x<60){b.x=60;b.vx=Math.abs(b.vx);}if(b.x>1306&&b.vx>0)b.vx=-b.vx;if(b.y<104){b.y=104;b.vy=Math.max(0,b.vy);}
   if(b.y<318)return true;if(b.n===g.need){g.need++;g.in++;g.ev.push(['in',b]);}else{g.lives--;g.shk=.5;g.ev.push(['smash',b]);g.o.push({n:b.n,k:b.k,x:b.x,y:200,vx:rnd(-60,60),vy:-190,a:0,hit:0,again:1});b.dead=1;if(g.lives<=0)g.over='smash';}return false;});};
 g.tap=function(p){var b=null,d=66;g.o.forEach(function(q){var e=Math.hypot(q.x-p[0],q.y-22-p[1]);if(e<d){d=e;b=q;}});if(!b)return;b.vy=-Math.sqrt(2*g.grav*150)*.93;b.vx+=clamp((b.x-p[0])*3,-120,120);b.hit=.2;g.ev.push(['tap',b]);};
 return g;}
XP.up=function(){return J.xgo('up','Keep it up!',function(){return['Bounce the party things. Only the next number may land.','Four in the air now, and they fall faster.','Five in the air. Stay calm.','Six in the air!'][Math.min(3,J.lvl('up'))];},async function(l){var g=Keep(l),P=D.pops();
 await J.owngame({G:g,job:['Click a thing to bounce it. Let only the next number land.','Barry needs 1 first, then 2, then 3.'],linger:1.6,
  bar:function(){return['Nan is '+Math.ceil(g.T-g.t)+' seconds away',1-g.t/g.T,'#d1495b'];},
  ev:function(e){var b=e[1];if(e[0]==='tap')J.snd('pop');if(e[0]==='in'){J.snd('click');P.add(['In!','Lovely!','Perfect!'][g.in%3],b.x,270);}if(e[0]==='smash'){J.snd('boom');P.add('Not yet! Barry wants '+g.need,clamp(b.x,190,1170),262,'#c62f3b');}},
  down:g.tap,pilot:function(){if(g.t<(g.p||0))return;var b=g.o.filter(function(q){return q.n!==g.need&&q.y>200&&q.vy>0;}).sort(function(a,c){return c.y-a.y;})[0];if(b){g.p=g.t+PILOT.r;g.tap([b.x+rnd(-20,20),b.y-22]);}},
  avoid:function(){return[[530,336,220,32,8,4000],[1224,336,100,32,8]].concat(g.o.map(function(b){return[b.x-30,b.y-50,60,70,4];}));},
  at:function(){var b=g.o.filter(function(q){return q.n!==g.need&&q.vy>0;}).sort(function(a,c){return c.y-a.y;})[0];return b&&b.y>150?{at:[b.x,b.y-20],r:42,t:'Click number '+b.n+' to bounce it. Only number '+g.need+' may land next.'}:{t:g.o.some(function(q){return q.vy>0&&q.y>60;})?'Let number '+g.need+' fall. Click all the others to bounce them.':'Wait for things to drop. Click to bounce them, but let number '+g.need+' land.'};},
  draw:function(c,G,dt){c.save();shake(c,g,dt);D.put(c,LAND);D.bx(c,0,316,1366,8,'#b5835a');D.bx(c,0,322,1366,60,'#a06f48');R.drawBarry(c,92,336,.62,{dir:1,arm:1,say:'Number '+g.need+', please!'});
   g.o.slice().sort(function(a){return a.n===g.need?1:-1;}).forEach(function(b){var s=SZ[b.k],nxt=b.n===g.need;D.el(c,b.x,326,30-(318-b.y)*.06,5,'rgba(60,40,20,.25)');c.save();c.translate(b.x,b.y);c.rotate(Math.sin(b.a*3)*.16);R.drawAt(c,b.k,{x:0,y:0,s:s*(b.hit>0?1.12:1)});c.restore();D.badge(c,b.n,b.x,b.y-24,nxt?19:16,nxt?'#2a7d4f':'#d1495b');});
   for(var i=0;i<3;i++)D.tx(c,'\u2665',1240+i*34,352,30,i<g.lives?'#d1495b':'#c9ab8c','center','#fffdf5');D.tx(c,'Landed in order: '+g.in,640,352,22,'#fffdf5','center','#7a5236');P.draw(c,dt);if(g.over)D.tx(c,g.over==='time'?'Nan is at the door!':'Too many broken!',683,190,46,'#c62f3b','center','#fffdf5');c.restore();}});return g.in;},
 function(n){return'You landed '+n+' things in the right order.';});};

/* 2. Puffin post: drop each letter down the chimney with its number */
function Puffin(l){var g={t:0,T:55,ev:[],x:0,y:100,vy:0,lives:3,n:0,over:null,h:[],drop:null,sk:[],shk:0,wind:0,v:[118,138,158,176][Math.min(3,l)],flap:0,cool:0},last=520,num=rnd(3,20)|0,W=['#e9c46a','#f4a6a0','#a8d5ba','#fffdf5','#bcd4e6'],C=['#a23b4a','#30638e','#2a7d4f','#7a5236'],sn=9;
 function add(){last+=rnd(150,235)-Math.min(3,l)*8;num+=1+(Math.random()*3|0);g.h.push({x:last,n:num,w:W[num%5],r:C[num%4],k:rnd(.95,1.25),mad:0,in:0});}
 for(var i=0;i<9;i++)add();
 function next(){var a=g.h.filter(function(h){return h.x-g.x>470&&!h.in&&!h.mad;});g.to=a[Math.random()*Math.min(3,a.length)|0];}next();
 g.top=function(h){return 318-82*h.k;};
 g.land=function(){var y=g.y+16,v=0,x=300,dt=.02;while(y<240&&v<999){v+=420*dt;y+=v*dt;x+=(g.wind+g.v*.25)*dt;}return x;};
 g.step=function(dt){g.t+=dt;if(g.t>=g.T){g.over='time';return;}g.x+=g.v*dt;g.flap+=dt;g.cool-=dt;var u=(J.KEY('ArrowUp')||g.up?-1:0)+(J.KEY('ArrowDown')||g.dn?1:0);g.y=clamp(g.y+u*150*dt,86,176);if(l)g.wind=Math.sin(g.t*.45)*(30+20*Math.min(3,l));
  while(last-g.x<1700)add();g.h=g.h.filter(function(h){return h.x-g.x>-90;});
  if(g.drop){var d=g.drop;d.v+=420*dt;d.y+=d.v*dt;d.x+=(g.wind-g.v*.75)*dt;d.a+=5*dt;var wx=d.x+g.x,hit=g.h.filter(function(h){return Math.abs(h.x-wx)<40*h.k&&d.y>g.top(h)+Math.abs(h.x-wx)*.5;})[0];
   if(hit||d.y>326){if(hit&&hit===g.to){g.n++;hit.in=1;g.ev.push(['in',d]);}else{g.lives--;g.shk=.4;if(hit)hit.mad=1;g.ev.push([hit?'wrong':'mud',d,hit]);if(g.lives<=0)g.over='lost';}g.drop=null;next();}}
  else if(g.to.x-g.x<230){g.lives--;g.shk=.4;g.ev.push(['past',{x:330,y:150},g.to]);if(g.lives<=0)g.over='lost';next();}
  sn-=dt;if(sn<0){sn=rnd(6,9)-Math.min(3,l);g.sk.push({x:1420,y:g.y,s:0});}
  g.sk=g.sk.filter(function(s){s.x-=(g.v+150)*dt;if(!s.s&&Math.hypot(s.x-300,(s.y-g.y)*1.3)<40){s.s=1;g.T-=5;g.shk=.5;g.ev.push(['bump',{x:330,y:g.y}]);}return s.x>-60;});};
 g.go=function(){if(g.drop||g.over||g.cool>0)return;g.drop={x:300,y:g.y+16,v:0,a:0};g.cool=.3;g.ev.push(['drop']);};
 return g;}
XP.puffin=function(){return J.xgo('puffin','Puffin post',function(){return['Drop each letter down the chimney with its number.','The wind is up. It blows your letters sideways.','Faster now, with more wind and more gulls.','The storm is here. Hold on to your letters!'][Math.min(3,J.lvl('puffin'))];},async function(l){var g=Puffin(l),P=D.pops();
 await J.owngame({G:g,job:['Press the space bar to drop the letter on the right house.','The number is the address. The arrow keys dodge the gulls.'],linger:1.6,
  bar:function(){return['The post shuts in '+Math.max(0,Math.ceil(g.T-g.t)),1-g.t/g.T,'#30638e'];},
  key:function(k){if(k==='Space')g.go();},down:function(){g.go();},
  ev:function(e){var d=e[1];if(e[0]==='drop')J.snd('pop');if(e[0]==='in'){J.snd('ta');P.add('Right address!',d.x+20,190);}if(e[0]==='wrong'){J.snd('boom');P.add('Hey! This is number '+e[2].n+'!',clamp(d.x+60,200,1100),180,'#c62f3b');}if(e[0]==='mud'){J.snd('boom');P.add('Into the mud!',d.x,270,'#7a5236');}if(e[0]==='past'){J.snd('boom');P.add('You flew past number '+e[2].n+'!',360,200,'#c62f3b');}if(e[0]==='bump'){J.snd('boom');P.add('Bump! 5 seconds gone',400,d.y,'#c62f3b');}},
  pilot:function(){var s=g.sk.filter(function(q){return q.x>280&&q.x<520&&!q.s;})[0];g.up=g.dn=0;if(s&&Math.abs(s.y-g.y)<46&&Math.random()<PILOT.s){if(g.y>130)g.up=1;else g.dn=1;}if(!g.drop&&Math.abs(g.to.x-g.x-g.land()+(g.er||0))<9){g.er=rnd(-1,1)*PILOT.e;g.go();}},
  at:function(){var s=g.sk.filter(function(q){return q.x>300&&q.x<640&&Math.abs(q.y-g.y)<44;})[0];if(s)return{at:[s.x,s.y],r:34,t:(s.y<g.y-6&&g.y<160?0:s.y>g.y+6&&g.y>100?1:g.y>130)?'Hold the up arrow key. Fly over the gull.':'Hold the down arrow key. Fly under the gull.'};var x=g.to.x-g.x;return{at:[clamp(x,40,1320),g.top(g.to)+6],r:44,t:x>1320?'Number '+g.to.n+' is coming. Wait for it.':g.drop?'The letter is falling. Watch where it lands.':x-g.land()<26?'Press the space bar now!':'Wait. Press space when the dotted line meets number '+g.to.n+'.'};},
  draw:function(c,G,dt,T){c.save();shake(c,g,dt);D.put(c,PUFF);for(var i=0;i<9;i++){var a=((i*190-g.x*.5)%1710+1710)%1710-60;D.tree(c,a,304,.7+(i%3)*.15);}
   g.h.forEach(function(h){var a=h.x-g.x,t=g.top(h);if(a>1460)return;D.bx(c,a-7,t-12,14,34,'#7a5236',2);D.cot(c,a,326,h.k,h.w,h.r);if(!g.over&&!h.in)for(var j=0;j<3;j++){c.globalAlpha=.45-j*.13;D.el(c,a+Math.sin(T*2+j)*4+j*4+g.wind*.1*j,t-20-j*11,6+j*3,5+j*2,'#fffdf5');c.globalAlpha=1;}
    D.bx(c,a-20,326-66*h.k,40,22,h===g.to?'#2a7d4f':'#17324a',5);D.tx(c,h.n,a,326-66*h.k+12,17,'#fff');if(h.in)D.tx(c,'\u2714',a,t-26,26,'#2a7d4f','center','#fffdf5');if(h.mad)D.tx(c,'Hmph!',a,t-24,19,'#c62f3b','center','#fffdf5');});
   D.bx(c,0,326,1366,54,'#d8b98a');if(!g.drop&&!g.over){var y=g.y+16,v=0,q=300;for(i=0;y<240&&i<90;i++){v+=420*.02;y+=v*.02;q+=(g.wind+g.v*.25)*.02;if(i%4===0)D.el(c,q,y,2.6,2.6,'#17324a');}}
   if(g.drop){c.save();c.translate(g.drop.x,g.drop.y);c.rotate(Math.sin(g.drop.a)*.4);D.bx(c,-15,-10,30,20,'#fffdf5',2);D.ln(c,-14,-9,0,2,2,'#d1495b');D.ln(c,0,2,14,-9,2,'#d1495b');c.restore();}
   var b=Math.sin(g.flap*22),py=g.y;D.el(c,292,py,27,15,'#1d2a36');D.el(c,300,py+5,19,10,'#fffdf5');D.pg(c,[[286,py-4],[270-6,py-4-b*24],[304,py-2]],'#33485a');D.el(c,319,py-9,12,11,'#1d2a36');D.el(c,322,py-8,8,8,'#fffdf5');D.el(c,323,py-10,2.4,2.4,'#17324a');D.pg(c,[[329,py-14],[348,py-6],[329,py-1]],'#f2803a');D.pg(c,[[329,py-14],[335,py-12],[335,py-2],[329,py-1]],'#30638e');
   if(!g.drop){D.bx(c,342,py-12,64,26,'#fffdf5',3);D.tx(c,'To '+g.to.n,374,py+2,18,'#c62f3b');}
   g.sk.forEach(function(s){var f=Math.sin(T*18+s.x)*16;D.el(c,s.x,s.y,24,9,'#8b8f98');D.pg(c,[[s.x-8,s.y],[s.x+6,s.y-f-6],[s.x+14,s.y]],'#5b626e');D.pg(c,[[s.x-22,s.y-4],[s.x-38,s.y+2],[s.x-22,s.y+4]],'#f2a900');D.el(c,s.x-18,s.y-3,2,2,'#111');});
   if(Math.abs(g.wind)>8){D.tx(c,g.wind>0?'Wind \u2192':'\u2190 Wind',1240,120,20,'#17324a','center','#fffdf5');}
   for(i=0;i<3;i++)D.tx(c,'\u2665',1240+i*34,354,30,i<g.lives?'#d1495b':'#b59a70','center','#fffdf5');D.tx(c,'Delivered: '+g.n,640,354,22,'#17324a');P.draw(c,dt);if(g.over)D.tx(c,g.over==='time'?'The post is shut!':'No more letters for you!',683,170,44,'#c62f3b','center','#fffdf5');c.restore();}});return g.n;},
 function(n){return'You delivered '+n+' letters to the right address.';});};

})();
