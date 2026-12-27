/* own5.js: two small games: roll (a ball that grows as it rolls up worms), lift (a helicopter with a swinging rope). Uses own1.js (window.D2). */
(function(){
var D=window.D2,rnd=D.rnd,clamp=D.clamp,tx=D.tx,pop=D.pop,XP=window.XP,RED='#c92a2a',GRN='#2b8a3e',VIO='#5f3dc4';
function fan(){[523,659,784,1047].forEach(function(f,i){setTimeout(function(){snd(f,.2,'triangle',.1);},i*80);});}
function big(s,a,b,n,c){x.font='900 '+n+'px Nunito,Arial';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=n*.26;x.strokeStyle='#fff';x.strokeText(s,a,b);x.fillStyle=c||'#1b2a41';x.fillText(s,a,b);}
function hyp(a,b){return Math.sqrt(a*a+b*b);}

/* ---- roll: small worms stick to the ball and it grows. Big worms hunt it. Dot rides on top and can fall off. ---- */
XP.roll=function(){return D.xgo('roll','Roll up the small worms! Keep away from the big ones!',['Your ball grows with every worm. Soon you can roll up the big ones.','More big worms are hunting now. Grow fast.'],async function(l){
 var CX=683,CY=236,T=70,G={t:0,score:0,lives:3,ev:[],w:[],r:24,x:0,y:0,vx:0,vy:0,to:[900,236],st:[],dash:0,cd:0,up:0,big:14,chip:null,ct:7,sp:0,dot:null,safe:2,com:0,ck:0,z:1.1,n:0};
 function scr(){return Math.min(108,24+Math.log(G.r/24)/Math.LN2*22);}
 function add(s,far,giant){var a=rnd(0,6.283),q=(far||760)/G.z;G.w.push({x:G.x+Math.cos(a)*q,y:G.y+Math.sin(a)*q*.55,s:s,n:rnd(0,6),a:a+3.14,g:giant||0});}
 for(var i=0;i<16;i++)add(rnd(9,20),rnd(190,680));for(i=0;i<2;i++)add(rnd(32,40),620);
 function hit(w){if(G.safe>0)return;G.safe=1.6;var q=hyp(G.x-w.x,G.y-w.y)||1;G.vx=(G.x-w.x)/q*700/G.z;G.vy=(G.y-w.y)/q*420/G.z;G.r=Math.max(22,G.r*.8);var n=Math.ceil(G.st.length*.3);G.st.splice(0,n);G.com=0;
  if(G.dot){G.lives--;G.ev.push(['ouch']);if(G.lives<=0)G.over='lost';}else{var a=rnd(0,6.283);G.dot={x:G.x-Math.cos(a)*230/G.z,y:G.y-Math.sin(a)*110/G.z,c:7};G.ev.push(['fell']);}}
 G.step=function(d){G.t+=d;G.safe-=d;G.cd-=d;G.dash-=d;G.up-=d;G.ck-=d;if(G.ck<0)G.com=0;
  var k=D.keys(),kx=(k.ArrowRight?1:0)-(k.ArrowLeft?1:0),ky=(k.ArrowDown?1:0)-(k.ArrowUp?1:0);if(kx||ky){G.byKey=1;G.to=[CX+kx*300,CY+ky*150];}else if(G.byKey)G.to=[CX,CY];
  var dx=G.to[0]-CX,dy=(G.to[1]-CY)*1.7,q=hyp(dx,dy),v=(G.dash>0?620:Math.min(1,q/110)*300)/G.z;if(q<14)v=0;
  var ax=q?dx/q*v:0,ay=q?dy/q*v*.8:0,e=Math.min(1,d*(G.dash>0?14:5));G.vx+=(ax-G.vx)*e;G.vy+=(ay-G.vy)*e;G.x+=G.vx*d;G.y+=G.vy*d;
  var m=hyp(G.vx,G.vy);if(m>1){var th=m*d/G.r,ux=G.vx/m,uy=G.vy/m,c=Math.cos(th),s=Math.sin(th);G.st.forEach(function(p){var f=p.x*ux+p.y*uy,sd=-p.x*uy+p.y*ux,nf=f*c+p.z*s,nz=p.z*c-f*s;p.x=nf*ux-sd*uy;p.y=nf*uy+sd*ux;p.z=nz;});}
  G.z+=(scr()/G.r-G.z)*Math.min(1,d*2.5);
  G.w=G.w.filter(function(w){w.n+=d*8;var a=G.x-w.x,b=G.y-w.y,r=hyp(a,b)||1,eat=G.up>0||w.s<G.r*.95,tg=[a/r,b/r],vv;
   if(!eat&&G.dot){var p=G.dot.x-w.x,o=G.dot.y-w.y,u=hyp(p,o)||1;if(u<r){tg=[p/u,o/u];}}
   if(eat){vv=r*G.z<230?(118+6*l)/G.z:40/G.z;tg=r*G.z<230?[-tg[0],-tg[1]]:[Math.cos(w.a),Math.sin(w.a)];}else vv=((w.g?150:128)+9*l+G.t*.45)/G.z*(r*G.z<520?1:.6);
   var ta=Math.atan2(tg[1],tg[0]);w.a+=clamp(Math.atan2(Math.sin(ta-w.a),Math.cos(ta-w.a)),-1,1)*d*(eat?5:2.6);w.x+=Math.cos(w.a)*vv*d;w.y+=Math.sin(w.a)*vv*.8*d;
   if(r<G.r*.92+w.s*.62){if(eat){G.com++;G.ck=1.5;G.n++;var pt=(w.g?150:5)+Math.min(10,G.com)*(w.g?10:1);G.score+=pt;G.r+=Math.min(w.s,G.r*1.5)*.085;var f=rnd(0,6.283),h=rnd(-.3,.9),hh=Math.sqrt(1-h*h);G.st.push({x:Math.cos(f)*hh,y:Math.sin(f)*hh,z:h,s:w.g?1.5:rnd(.8,1.1)});if(G.st.length>30)G.st.shift();G.ev.push([w.g?'giant':'got',pt]);return false;}hit(w);}
   return r*G.z<1050;});
  if(G.dot){G.dot.c-=d;if(hyp(G.x-G.dot.x,G.y-G.dot.y)<G.r+26/G.z){G.dot=null;G.score+=25;G.ev.push(['back']);}else if(G.dot.c<=0){G.dot=null;G.lives--;G.safe=2;G.ev.push(['late']);if(G.lives<=0)G.over='lost';}}
  G.sp-=d;if(G.sp<0){G.sp=.32;var sm=0,lg=0;G.w.forEach(function(w){if(w.s<G.r*.95)sm++;else lg++;});if(sm<17)add(G.r*rnd(.4,.85));if(lg<3+Math.min(4,l)+Math.floor(G.t/22))add(G.r*rnd(1.25,1.75));}
  if(G.t>G.big){G.big+=19;add(G.r*2.1,740,1);G.ev.push(['come']);}
  G.ct-=d;if(!G.chip&&G.ct<0){var a=rnd(0,6.283);G.chip={x:G.x+Math.cos(a)*470/G.z,y:G.y+Math.sin(a)*150/G.z,c:11};}
  if(G.chip){G.chip.c-=d;if(hyp(G.x-G.chip.x,G.y-G.chip.y)<G.r+26/G.z){G.chip=null;G.ct=13;G.up=5.5;G.ev.push(['up']);}else if(G.chip.c<0){G.chip=null;G.ct=6;}}
  if(G.t>=T)G.over='time';};
 function sx(a){return CX+(a-G.x)*G.z;}function sy(b){return CY+(b-G.y)*G.z*.85;}
 function aim(){if(G.dot)return{o:G.dot,k:'dot'};if(G.chip&&hyp(G.chip.x-G.x,G.chip.y-G.y)*G.z<620)return{o:G.chip,k:'chip'};var b=null,s0=1e9;G.w.forEach(function(w){if(G.up>0||w.s<G.r*.95){var q=hyp(w.x-G.x,w.y-G.y)*G.z,n=0;G.w.forEach(function(e){if(!(G.up>0)&&e.s>=G.r*.95&&hyp(e.x-w.x,e.y-w.y)*G.z<170)n+=300;});q+=n-(w.g?200:0);if(q<s0){s0=q;b=w;}}});return b&&{o:b,k:'w'};}
 await D.owngame({G:G,job:['Roll over the green worms. Run from the red ones.','Move the mouse or use the arrow keys. Click or press space to dash.'],
  move:function(p,G){if(!G.lm||hyp(p[0]-G.lm[0],p[1]-G.lm[1])>6){if(G.lm)G.byKey=0;G.lm=p.slice();}if(!G.byKey)G.to=p.slice();},
  down:function(p,G){G.byKey=0;G.to=p.slice();if(G.cd<=0){G.dash=.32;G.cd=1.3;G.ev.push(['dash']);}},
  key:function(k,G){if(k===' '&&G.cd<=0){G.dash=.32;G.cd=1.3;G.ev.push(['dash']);}},
  pilot:function(G,P,d){G.byKey=0;G.pt=(G.pt||0)-d;if(G.pt>0)return;G.pt=P.r*.45;var a=aim(),fx=0,fy=0,nr=1e9;if(a){var q=hyp(a.o.x-G.x,a.o.y-G.y)||1;fx=(a.o.x-G.x)/q;fy=(a.o.y-G.y)/q;}
   if(!(G.up>0))G.w.forEach(function(w){if(w.s>=G.r*.95){var q=(hyp(w.x-G.x,w.y-G.y)-w.s-G.r)*G.z;nr=Math.min(nr,q);if(q<190*P.s){var f=(190-q)/75,u=hyp(G.x-w.x,G.y-w.y)||1;fx+=(G.x-w.x)/u*f;fy+=(G.y-w.y)/u*f;}}});
   var u=hyp(fx,fy)||1;G.to=[CX+fx/u*260+rnd(-1,1)*P.e*2,CY+fy/u*150+rnd(-1,1)*P.e*2];if(nr<45&&G.cd<=0&&Math.random()<P.s){G.dash=.32;G.cd=1.3;}},
  ev:function(e){var s=scr();
   if(e[0]==='got'){snd(300+Math.min(12,G.com)*55,.12,'sine',.12,480+G.com*60);pop('+'+e[1],CX+(G.com%2?s+34:-s-34),CY-34,GRN);if(G.com===6)pop('Six in a row!',CX,CY-s-92,VIO);}
   if(e[0]==='giant'){G.shk=.5;fan();pop('You rolled up the giant! +'+e[1],CX,CY-s-96,VIO);}
   if(e[0]==='come'){snd(90,.6,'sawtooth',.13,60);pop('A giant worm is coming!',CX,126,RED);}
   if(e[0]==='fell'){G.shk=.4;snd(140,.4,'sawtooth',.14,50);pop('Dot fell off! Go and get Dot!',CX,CY-s-90,RED);}
   if(e[0]==='ouch'||e[0]==='late'){G.shk=.4;snd(110,.5,'sawtooth',.14,45);pop(e[0]==='late'?'Too slow for Dot!':'Ouch!',CX,CY-s-90,RED);}
   if(e[0]==='back'){fan();pop('Dot is back on! +25',CX,CY-s-90,GRN);}
   if(e[0]==='up'){fan();pop('Updated! Roll up anything!',CX,CY-s-92,VIO);}
   if(e[0]==='dash')snd(420,.18,'triangle',.08,900);},
  at:function(){var a=aim();if(!a)return{at:[CX,CY],r:60,t:'Keep rolling. More worms are on the way.'};var p=[clamp(sx(a.o.x),190,1310),clamp(sy(a.o.y),125,335)];return{at:p,r:44,t:a.k==='dot'?'Dot fell off. Move the mouse here to pick Dot up.':a.k==='chip'?'Roll over this update. Then you can roll up any worm.':'This worm is small enough. Move the mouse here to roll it up.'};},
  bar:function(){return['Points: '+G.score,1-G.t/T,T-G.t<12?'#ffa8a8':'#b2f2bb'];},
  avoid:function(){var a=[[CX-90,CY-110,180,180,9]];G.w.forEach(function(w){if(!(G.up>0)&&w.s>=G.r*.95){var X=sx(w.x),Y=sy(w.y),q=Math.min(120,w.s*G.z*1.3+10);if(X>-60&&X<1426&&Y>-60&&Y<440)a.push([X-q,Y-q,2*q,2*q,6]);}});return a;},
  draw:function(G,dt,t){G.shk=Math.max(0,(G.shk||0)-dt);x.save();if(G.shk>0)x.translate(rnd(-6,6),rnd(-5,5));x.fillStyle='#ffe8cc';x.fillRect(-10,-10,1390,400);
   var g=96;while(g*G.z<62)g*=2;var g0=Math.floor((G.x-CX/G.z)/g),g1=Math.ceil((G.x+CX/G.z)/g),h0=Math.floor((G.y-CY/G.z/.85)/g),h1=Math.ceil((G.y+190/G.z/.85)/g),C=['#ffd8a8','#ffec99','#ffdeeb','#d8f5a2'];
   for(var i=g0;i<=g1;i++)for(var j=h0;j<=h1;j++)if((i+j)&1){x.fillStyle=C[((i>>1)+j&3)];x.fillRect(sx(i*g),sy(j*g),g*G.z+1,g*G.z*.85+1);}
   var L=[],s=scr();
   G.w.forEach(function(w){var a=sx(w.x),b=sy(w.y),r=w.s*G.z;if(a<-160||a>1530||b<-120||b>500)return;var e=G.up>0||w.s<G.r*.95;L.push([b,function(){x.globalAlpha=.5;x.fillStyle=e?'#8ce99a':'#ff8787';x.beginPath();x.ellipse(a,b+r*.35,r*1.35,r*.7,0,0,7);x.fill();x.globalAlpha=1;Bug(x,a,b,r*1.15,'worm',w.n,{c:e?['#2f9e44','#a9e34b']:['#a61e1e','#ff6b6b']});if(!e)tx('!',a,b-r-12,w.g?40:26,RED);}]);});
   if(G.chip){var c=G.chip;L.push([sy(c.y),function(){var a=sx(c.x),b=sy(c.y)+Math.sin(t*5)*5;Toy.box(x,a-46,b-20,92,40,14,'#4dabf7');tx('Update',a,b,18,'#fff');}]);}
   if(G.dot){var o=G.dot;L.push([sy(o.y),function(){var a=sx(o.x),b=sy(o.y);x.strokeStyle=RED;x.lineWidth=6;x.beginPath();x.arc(a,b,38,-1.57,-1.57+6.283*o.c/7);x.stroke();Pet(x,{x:a,y:b+20,r:22,col:COL[3],t:t,sad:1,look:[0,0]});tx('Help!',a,b-52,20,RED);}]);}
   L.push([CY+4,function(){Toy.sh(x,CX,CY+s*.86,s*1.05,s*.3);Toy.ball(x,CX,CY,s,s,G.up>0?'#74c0fc':'#ffa94d');G.st.slice().sort(function(a,b){return a.z-b.z;}).forEach(function(p){if(p.z<-.15)return;Bug(x,CX+p.x*s*.86,CY+p.y*s*.86,s*.3*p.s*(.75+.25*p.z),'worm',0,{c:['#2f9e44','#a9e34b']});});
    if(G.safe>0&&Math.floor(t*12)%2)x.globalAlpha=.55;var bb=CY-s+4+Math.abs(Math.sin(t*11))*-5;Pet(x,{x:CX-(G.dot?0:17),y:bb,r:21,col:COL[0],t:t,joy:G.com>3,look:[clamp(G.vx/200,-1,1),0]});if(!G.dot)Pet(x,{x:CX+21,y:bb,r:17,col:COL[3],t:t+1,joy:G.com>3,look:[clamp(G.vx/200,-1,1),0]});x.globalAlpha=1;}]);
   L.sort(function(a,b){return a[0]-b[0];}).forEach(function(f){f[1]();});x.restore();
   function arrow(o,c){var a=sx(o.x),b=sy(o.y);if(a>40&&a<1326&&b>90&&b<370)return;var q=Math.atan2(b-CY,a-CX),p=clamp(CX+Math.cos(q)*900,210,1320),u=clamp(CY+Math.sin(q)*300,130,340);x.save();x.translate(p,u);x.rotate(q);x.fillStyle=c;x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(26,0);x.lineTo(-14,-20);x.lineTo(-14,20);x.closePath();x.stroke();x.fill();x.restore();}
   if(G.dot)arrow(G.dot,GRN);if(G.chip)arrow(G.chip,'#228be6');G.w.forEach(function(w){if(w.g&&!(G.up>0)&&w.s>=G.r*.95)arrow(w,RED);});
   x.fillStyle='#fff';x.beginPath();x.roundRect(816,8,208,44,14);x.fill();tx('Ball: '+Math.round(G.r*2)+' cm wide',920,31,18);D.hearts(G.lives,3,1210,82);if(G.over)big(G.over==='time'?'Time! Your ball is '+Math.round(G.r*2)+' cm wide':'Out of hearts!',CX,120,42,G.over==='time'?GRN:RED);}});
 return G.score;},function(n){return'You scored '+n+'. An antivirus is stronger after every update too.';});};

/* ---- lift: a helicopter with a swinging rope. Ill friends make the ones beside them ill. Fly them to the glass house, or throw them in. ---- */
XP.lift=function(){return D.xgo('lift','They are ill! Lift them out before it spreads!',['An ill friend makes the friends close by ill too. Be quick.','It spreads faster now, and the glass house is on wheels.','Flying worms bite through the rope. Keep it away from them.'],async function(l){
 var T=70,GY=322,LN=88,CAP=6,BW=74,RIM=236,LV=Math.min(4,l),G={t:0,score:0,ev:[],h:{x:300,y:140,vx:0,vy:0},to:[300,140],c:{x:300,y:228,vx:0,vy:0},got:null,cool:0,cut:0,p:[],in:[],sky:[],drop:[],next:2.2,rain:28,com:0,ck:0,best:0,saved:0,bx:1180,tilt:0,fly:7};
 var HOME=[90,190,300,390,500,590,690,800,890,985];
 HOME.forEach(function(a,i){G.p.push({i:i,x:a+rnd(-14,14),y:GY,vx:0,vy:0,ill:0,air:0,s:rnd(0,6),w:rnd(-1,1)>0?1:-1,g:0,safe:0});});
 function spreadT(){return Math.max(4,8.6-LV*.45-G.t*.014);}
 function illN(){return G.p.filter(function(q){return q.ill&&!q.in;}).length;}
 function make(q,why){if(q.ill||q.safe>0)return;q.ill=1;q.s=0;G.ev.push(['ill',q.x,q.y,why,q.i===2]);}
 function wormOn(q){G.drop.push({q:q,x:q.x,y:-20});}
 function well(){return G.p.filter(function(q){return !q.ill&&!q.in&&!q.air&&q!==G.got;});}
 function let(){if(!G.got||G.over)return;var q=G.got;G.got=null;G.cool=.45;q.air=1;q.ring=0;q.vx=G.c.vx;q.vy=G.c.vy;q.fx=q.x;G.ev.push(['let',q.x,q.y,Math.abs(q.vx)>330]);}
 G.step=function(d){if(G.over)return;G.t+=d;G.cool-=d;G.cut-=d;G.ck-=d;if(G.ck<0)G.com=0;if(G.t>=T){G.over='time';G.ev.push(['end']);return;}
  if(LV>0)G.bx=1130+Math.sin(G.t*(.5+LV*.08))*(LV>1?120:80);
  var k=D.keys(),h=G.h,c=G.c,sp=520*d;if(k.ArrowLeft)G.to[0]=Math.max(40,h.x-150);if(k.ArrowRight)G.to[0]=Math.min(1326,h.x+150);if(k.ArrowUp)G.to[1]=h.y-90;if(k.ArrowDown)G.to[1]=h.y+90;
  var ax=clamp((clamp(G.to[0],40,1326)-h.x)*5,-560,560),ay=clamp((clamp(G.to[1],104,226)-h.y)*6,-380,380),e=1-Math.exp(-d*6);h.vx+=(ax-h.vx)*e;h.vy+=(ay-h.vy)*e;h.x+=h.vx*d;h.y+=h.vy*d;
  /* the hook hangs on the rope */
  c.vy+=1050*d;var damp=Math.exp(-d*.75);c.vx*=damp;c.vy*=damp;c.x+=c.vx*d;c.y+=c.vy*d;var len=G.cut>0?26:LN,rx=c.x-h.x,ry=c.y-h.y,q0=hyp(rx,ry)||1;if(q0>len){var nx=rx/q0,ny=ry/q0;c.x=h.x+nx*len;c.y=h.y+ny*len;var vr=(c.vx-h.vx)*nx+(c.vy-h.vy)*ny;if(vr>0){c.vx-=vr*nx;c.vy-=vr*ny;}}
  if(c.y>GY-12){c.y=GY-12;c.vy=Math.min(0,c.vy);}
  if(G.got){G.got.x=c.x;G.got.y=c.y+44;}
  /* pick up: an ill friend first, else anybody the hook touches */
  if(!G.got&&G.cool<0&&G.cut<=0){var b=null,bd=33;G.p.forEach(function(q){if(q.in||q.air)return;var z=hyp(q.x-c.x,(q.y-26)-c.y)+(q.ill?-14:18);if(z<bd){bd=z;b=q;}});if(b){G.got=b;b.g=1;G.ev.push(['got',b.x,b.y,b.ill]);}}
  /* people */
  G.ry=172+Math.sin(G.t*.9)*(14+6*Math.min(3,LV));G.rf=Math.max(0,(G.rf||0)-d);G.p.forEach(function(q){q.safe-=d;if(q===G.got||q.in)return;
   if(q.air){var oy=q.y;q.vy+=(q.um?160:900)*d;if(q.um)q.vy=Math.min(q.vy,70);q.x+=q.vx*d;q.y+=q.vy*d;if(q.x<24||q.x>1342){q.vx*=-.6;q.x=clamp(q.x,24,1342);}
    var o=q.x-G.bx;if(q.ill&&!q.ring&&!q.um&&Math.hypot(q.x-(G.bx-150),q.y-20-G.ry)<40){q.ring=1;G.rf=.7;G.ev.push(['ring',G.bx-150,G.ry]);}
    if(!q.um&&oy<=RIM+8&&q.y>RIM+8&&Math.abs(o)<(LV?BW-6:BW+10)){q.air=0;var far=Math.round(Math.abs(q.x-q.fx)/10);if(q.ill){q.in=5.5;G.saved++;G.com++;G.ck=9;var pts=(20*Math.min(5,G.com)+far*2)*(q.ring?2:1);G.score+=pts;G.best=Math.max(G.best,far);G.ev.push(['in',q.x,RIM-24,pts,far,G.com]);}else{q.in=G.p.some(function(z){return z.in&&z.ill;})?5.5:1.2;if(q.in>2)q.ill=1;G.ev.push(['oops',q.x,RIM-24,q.in>2]);}return;}
    if(!q.um&&q.y>RIM+10&&Math.abs(o)<BW+16&&Math.abs(o)>BW-22){q.vx=(o>0?1:-1)*Math.max(150,Math.abs(q.vx)*.5);q.x=G.bx+(o>0?1:-1)*(BW+18);G.ev.push(['clang',q.x,q.y]);}
    if(q.y>=GY){q.y=GY;if(q.um||Math.abs(q.vy)<150){q.air=0;q.um=0;q.vx=0;}else{q.vy*=-.42;q.vx*=.6;G.ev.push(['thud',q.x,q.y]);}}return;}
   if(q.y<GY)q.y=GY;q.n=(q.n||rnd(1,3))-d;if(q.n<0){q.w=rnd(-1,1)>0?1:-1;q.n=rnd(1.5,4);}var sp2=q.ill?26:9;if(q.ill){var m=null,md=260;G.p.forEach(function(z){if(z===q||z.ill||z.in||z.air||z===G.got)return;var a=Math.abs(z.x-q.x);if(a<md){md=a;m=z;}});if(m&&md>50)q.w=m.x>q.x?1:-1;else if(m)sp2=0;}
   q.x=clamp(q.x+q.w*sp2*d,40,1366-40);if(Math.abs(q.x-G.bx)<BW+30)q.x=G.bx-(BW+30);
   if(q.ill){q.s+=d/spreadT();if(q.s>=1){q.s=0;var n=0;G.p.forEach(function(z){if(z!==q&&!z.ill&&!z.in&&!z.air&&z!==G.got&&Math.abs(z.x-q.x)<76&&n<(LV>1?2:1)){n++;make(z,'near');}});G.ev.push(['puff',q.x,q.y-20]);}}});
  /* the glass house makes them better */
  G.p.forEach(function(q){if(!q.in)return;q.x=G.bx+(q.i%5-2)*24;q.y=GY-8;q.in-=d;if(q.in<=0){q.in=0;var was=q.ill;q.ill=0;q.safe=5;q.air=1;q.um=1;q.y=RIM-60;q.vy=-130;q.vx=rnd(-210,-110);q.x=G.bx;if(was){G.score+=10;G.ev.push(['ok',q.x,RIM-60]);}}});
  /* worms drop in */
  if(G.t>G.next){G.next=G.t+Math.max(4.4,9-LV*.45-G.t*.035);var w=well();if(w.length)wormOn(w[Math.floor(rnd(0,w.length-.01))]);}
  if(G.t>G.rain){G.rain+=20;var w2=well().sort(function(){return Math.random()-.5;}).slice(0,LV>1?3:2);w2.forEach(wormOn);G.ev.push(['rain']);}
  G.drop=G.drop.filter(function(z){if(z.dead)return false;z.y+=(150+LV*12)*d;z.x+=(z.q.x-z.x)*Math.min(1,d*3);if(hyp(z.x-c.x,z.y-c.y)<30||(G.got&&hyp(z.x-G.got.x,z.y-G.got.y)<34)){G.score+=15;G.ev.push(['whack',z.x,z.y]);return false;}if(z.y>GY-40){if(!z.q.in&&!z.q.air&&z.q!==G.got&&Math.abs(z.q.x-z.x)<40)make(z.q,'worm');else G.ev.push(['miss',z.x,z.y]);return false;}return true;});
  /* flying worms bite the rope */
  if(LV>1&&G.t>G.fly){G.fly=G.t+rnd(6,9);var sd=Math.random()<.5?-1:1;G.sky.push({x:sd<0?-40:1406,y:rnd(150,205),v:-sd*(130+LV*12),n:0});}
  G.sky=G.sky.filter(function(z){z.x+=z.v*d;z.n+=d;if(G.cut<=0&&z.y>h.y&&z.y<c.y){var f=(z.y-h.y)/(c.y-h.y||1),r=h.x+(c.x-h.x)*f;if(Math.abs(r-z.x)<18){G.cut=1.6;G.ev.push(['snip',z.x,z.y]);if(G.got)let();return false;}}return z.x>-60&&z.x<1426;});
  if(illN()>=CAP){G.over='lost';G.ev.push(['end']);}};
 function worst(){var b=null,bs=-1;G.p.forEach(function(q){if(!q.ill||q.in||q.air||q===G.got)return;var n=q.s;G.p.forEach(function(z){if(z!==q&&!z.ill&&!z.in&&Math.abs(z.x-q.x)<90)n+=.6;});n-=Math.abs(q.x-G.h.x)/900;if(n>bs){bs=n;b=q;}});return b;}
 await D.owngame({G:G,job:['Lift ill friends into the glass house. Six ill ends the go!','Mouse flies. Click drops. Throw through the gold ring for double.'],
  move:function(p,G){var k=D.keys();if(k.ArrowLeft||k.ArrowRight||k.ArrowUp||k.ArrowDown||(G.mp&&G.mp[0]===p[0]&&G.mp[1]===p[1]))return;G.mp=[p[0],p[1]];G.to=[p[0],p[1]-40];},
  down:function(){let();},key:function(k){if(k===' ')let();},
  pilot:function(G,P,d){G.pw=(G.pw||0)-d;if(G.pw>0)return;var c=G.c,h=G.h;if(G.got){G.to=[G.bx-(c.x-h.x)*.2,132];if(!G.got.ill){let();return;}var ty=Math.max(.05,(RIM-G.got.y)/420),lx=c.x+c.vx*ty;if(Math.abs(lx-G.bx)<BW*.55+P.e*2*Math.random()&&G.got.y<RIM-4){let();G.pw=P.r*.7;}return;}
   var w=worst();if(w){var o=w.x-c.x;G.to=[w.x+clamp((h.x-c.x)*.4,-30,30)+rnd(-1,1)*P.e,Math.abs(o)<70?214:150];}else G.to=[Math.max(300,G.bx-420),140];},
  ev:function(e){
   if(e[0]==='ill'){snd(170,.3,'sawtooth',.09,90);pop(e[4]?'Dot is ill!':e[3]==='near'?'It spread!':'Ill!',e[1],e[2]-70,RED);}
   if(e[0]==='got'){snd(420,.12,'triangle',.12,640);if(!e[3])pop('This friend is well!',e[1],e[2]-96,'#c2410c');}
   if(e[0]==='let'){snd(e[3]?520:360,.16,'sine',.1,e[3]?980:300);}
   if(e[0]==='ring'){snd(880,.2,'sine',.12,1320);pop('Through the ring! Double!',e[1],e[2]-52,'#c77700');}
   if(e[0]==='in'){fan();pop('+'+e[3],e[1],e[2]-8,GRN);if(e[4]>=16)pop('Long throw! '+e[4]+' metres',e[1]-60,e[2]-46,VIO);else if(e[5]>1)pop(e[5]+' in a row!',e[1]-60,e[2]-46,VIO);}
   if(e[0]==='oops'){snd(200,.3,'square',.08,120);pop(e[3]?'That friend was well!':'Nobody ill in there',e[1]-40,e[2]-20,RED);}
   if(e[0]==='clang'){snd(900,.18,'triangle',.12,500);pop('Clang!',e[1],e[2]-60,'#c2410c');}
   if(e[0]==='thud')snd(120,.12,'sine',.14,60);
   if(e[0]==='ok'){snd(660,.2,'sine',.1,990);pop('Better! +10',e[1]-20,e[2]-34,GRN);}
   if(e[0]==='whack'){snd(300,.12,'square',.09,700);pop('Whack! +15',e[1],e[2]-30,GRN);}
   if(e[0]==='rain'){G.shk=.35;snd(90,.6,'sawtooth',.13,60);pop('Worms are falling!',683,132,RED);}
   if(e[0]==='snip'){G.shk=.3;snd(1200,.12,'square',.09,300);pop('Rope bitten!',e[1],e[2]-30,RED);}},
  at:function(G){if(G.over)return null;var c=G.c;if(G.got){if(!G.got.ill)return{at:[c.x,c.y+22],r:46,t:'This friend is well. Click to let go, away from ill ones.'};if(Math.abs(c.x-G.bx)<60)return{at:[G.bx,RIM],r:80,t:'You are over the glass house. Click to let go now!'};return{at:[G.bx,RIM],r:80,t:'Fly your ill friend here. Click to let go above it.'};}
   var w=worst();if(w)return{at:[w.x,w.y-24],r:48,t:'This friend is ill. Fly low and hook them.'};
   if(G.drop[0]&&G.drop[0].y>112)return{at:[G.drop[0].x,G.drop[0].y],r:36,t:'A worm is falling. Hit it with your hook.'};
   return{at:[c.x,c.y],r:36,t:'Nobody needs you yet. Move the mouse to swing the hook.'};},
  bar:function(G){return['Points: '+G.score,1-G.t/T,G.t>T-12?'#ffa8a8':'#b2f2bb'];},
  avoid:function(G){var a=[[G.bx-90,150,180,190,5],[G.c.x-75,G.c.y-60,190,190,6],[720,0,330,60,5]];G.p.forEach(function(q){a.push([q.x-26,q.y-60,52,64,1]);});return a;},
  draw:function(G,dt,t){var A=[['#ffe8cc','#fff9db','#b2f2bb'],['#c5f6fa','#e3fafc','#ffe066'],['#e5dbff','#fff0f6','#96f2d7']][l%3],h=G.h,c=G.c,i;G.shk=Math.max(0,(G.shk||0)-dt);
   x.save();if(G.shk>0)x.translate(rnd(-4,4),rnd(-3,3));D.sky(A[0],A[1],A[2],GY-4);
   for(i=0;i<9;i++){var a=60+i*165,b=70+(i*37%50);x.globalAlpha=.55;Toy.box(x,a-44,GY-4-b,88,b,14,['#ffc9c9','#a5d8ff','#d0bfff','#ffd8a8'][i%4]);x.globalAlpha=1;}
   /* the glass house, back */
   function glass(front){x.save();x.translate(G.bx,0);if(!front){x.fillStyle='rgba(208,235,255,.75)';x.beginPath();x.roundRect(-BW,RIM,BW*2,GY-RIM+4,[4,4,26,26]);x.fill();if(LV>0)[-46,46].forEach(function(o){Toy.ball(x,o,GY+12,13,13,'#495057');});}
    else{x.strokeStyle='#4dabf7';x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(-BW,RIM);x.lineTo(-BW,GY-20);x.quadraticCurveTo(-BW,GY+4,-BW+24,GY+4);x.lineTo(BW-24,GY+4);x.quadraticCurveTo(BW,GY+4,BW,GY-20);x.lineTo(BW,RIM);x.stroke();x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=6;x.beginPath();x.moveTo(-BW+18,RIM+16);x.lineTo(-BW+18,GY-36);x.stroke();}x.restore();}
   ring(0);glass(0);G.p.forEach(function(q){if(q.in)who1(q);});glass(1);lbl2('Cut off here',G.bx,GY+32);
   function ring(f){var a=G.bx-150,b=G.ry||172,k=1+(G.rf||0)*.35;x.save();x.lineCap='butt';x.lineWidth=11*k;x.strokeStyle=f?'#ffc425':'#d99a00';x.beginPath();x.ellipse(a,b,17*k,40*k,0,f?-1.57:1.57,f?1.57:4.71);x.stroke();if(f){x.lineWidth=3;x.strokeStyle='#fff3bf';x.beginPath();x.ellipse(a+1,b,18*k,41*k,0,-1.2,.2);x.stroke();tx('x2',a,b-56,18,'#a35f00');}x.restore();}
   function who1(q){if(q.ill&&!q.in&&q!==G.got&&!q.air){x.fillStyle='rgba(224,49,49,.13)';x.beginPath();x.ellipse(q.x,GY+2,76,14,0,0,7);x.fill();x.strokeStyle='#e03131';x.lineWidth=5;x.lineCap='round';x.beginPath();x.arc(q.x,q.y-64,11,-1.57,-1.57+6.283*Math.max(.02,q.s));x.stroke();}
    if(q.um){x.fillStyle='#ff8787';x.beginPath();x.arc(q.x,q.y-66,30,Math.PI,0);x.fill();x.strokeStyle='#495057';x.lineWidth=3;x.beginPath();x.moveTo(q.x,q.y-66);x.lineTo(q.x,q.y-30);x.stroke();}
    if(!q.in&&q!==G.got&&!q.air)Toy.sh(x,q.x,GY+4,24,6);
    x.save();if(q.air&&!q.um){x.translate(q.x,q.y-20);x.rotate(q.vx*.0012*Math.sin(t*9));x.translate(-q.x,-(q.y-20));}Pet(x,{x:q.x,y:q.y,r:q.ill?24:21,col:COL[1+q.i%9],t:t+q.i,ill:!!q.ill,sad:!!q.ill,joy:!!q.um||q.safe>3,look:[0,0]});if(q.ill){x.fillStyle='#e03131';[[-11,-9],[10,-6],[-5,-27],[12,-22],[1,-4]].forEach(function(z){x.beginPath();x.arc(q.x+z[0],q.y+z[1]-2,3.6,0,7);x.fill();});}x.restore();if(q.ill&&!q.in&&!q.air&&q!==G.got)tx('!',q.x,q.y-63,17,'#e03131');if(q.i===2&&!q.um)tx('Dot',q.x,q.y+16,16,q.ill?RED:'#1b2a41');}
   G.p.forEach(function(q){if(!q.in&&q!==G.got)who1(q);});
   ring(1);
   G.drop.forEach(function(z){x.strokeStyle='rgba(201,42,42,.35)';x.lineWidth=3;x.setLineDash([5,7]);x.beginPath();x.moveTo(z.x,z.y+16);x.lineTo(z.q.x,GY-60);x.stroke();x.setLineDash([]);Bug(x,z.x+8,z.y,46,'worm',t+z.x,{});});
   G.sky.forEach(function(z){x.save();x.translate(z.x,z.y+Math.sin(z.n*6)*4);if(z.v<0)x.scale(-1,1);x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(0,-16,9,17+Math.sin(z.n*40)*6,.4,0,7);x.fill();Bug(x,6,0,46,'worm',z.n,{});x.restore();});
   /* rope, hook, who is on it */
   x.strokeStyle='#7a5230';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(h.x,h.y+20);x.lineTo(c.x,c.y);x.stroke();
   if(G.got){x.save();x.translate(c.x,c.y);x.rotate(-Math.atan2(c.x-h.x,c.y-h.y));x.translate(-c.x,-c.y);who1(G.got);x.restore();}
   Toy.ball(x,c.x,c.y,13,11,G.cut>0?'#adb5bd':'#fab005');
   /* the helicopter: her creature flies it */
   G.tilt+=(clamp(h.vx/560,-1,1)*.24-G.tilt)*Math.min(1,dt*8);x.save();x.translate(h.x,h.y);x.rotate(G.tilt);var f=h.vx<-20?-1:h.vx>20?1:(G.f||1);G.f=f;x.save();x.scale(f,1);Toy.box(x,-86,-10,56,13,6,'#ff922b');Toy.ball(x,-86,-8,11,15,'#ffd43b');x.restore();Toy.ball(x,0,0,46,29,'#ff922b');x.save();x.beginPath();x.ellipse(f*10,-4,28,21,0,0,7);x.fillStyle='#e7f5ff';x.fill();x.clip();Pet(x,{x:f*10,y:16,r:17,col:COL[0],t:t,joy:G.com>1,look:[f,.6]});x.restore();x.strokeStyle='#495057';x.lineWidth=5;x.beginPath();x.moveTo(0,-28);x.lineTo(0,-40);x.stroke();x.fillStyle='rgba(73,80,87,.45)';x.beginPath();x.ellipse(0,-41,72*Math.abs(Math.cos(t*31))+10,5,0,0,7);x.fill();x.restore();
   var n=illN();x.fillStyle=n>=CAP-1?'#ffe3e3':'#ffffff';x.beginPath();x.roundRect(766,8,258,44,14);x.fill();for(i=0;i<CAP;i++){x.fillStyle=i<n?'#e03131':'#e9ecef';x.beginPath();x.arc(846+i*28,30,10,0,7);x.fill();}tx('Ill:',804,31,20,'#1b2a41');
   if(n>=CAP-1&&!G.over&&Math.sin(t*9)>-.4)big('One more and it is over!',683,150,30,RED);
   x.restore();
   if(G.over)big(G.over==='time'?'Time! The town is safe!':'Six are ill. It spread too fast!',683,200,44,G.over==='time'?GRN:RED);}});
 function lbl2(s,a,b){tx(s,a,b,17,'#1b2a41');}
 return G.score;},function(n){return'You scored '+n+'. Cut an ill computer off and it cannot make the others ill.';});};
})();
