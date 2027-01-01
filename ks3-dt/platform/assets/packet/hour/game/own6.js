(function(){'use strict';var R=Room,J=J1,XP=J.XP,D=window.D1,rnd=D.rnd,clamp=D.clamp,NAVY='#17324a',CREAM='#fffdf5',RED='#d1495b',GREEN='#2a7d4f',BLUE='#30638e',GOLD='#f2a900',BAD='#c62f3b',WARM='#c77700';
function any(a){return a[Math.random()*a.length|0];}
function hyp(a,b,c,d){return Math.hypot(a-c,b-d);}
function man(c,x,y,k,col,o){o=o||{};c.save();c.translate(x,y);c.scale(k,k);D.el(c,0,-14,11,15,col);D.el(c,0,-37,10,10,'#f3c9a5');D.pg(c,[[-11,-39],[-8,-50],[0,-53],[8,-50],[11,-39],[0,-44]],o.hair||'#6b3f1d');D.el(c,-4,-37,1.6,1.9,NAVY);D.el(c,4,-37,1.6,1.9,NAVY);
 c.strokeStyle='#7d2e3a';c.lineWidth=2;c.beginPath();if(o.sad)c.arc(0,-29,3.5,Math.PI*1.15,Math.PI*1.85);else c.arc(0,-34,3.8,.2,Math.PI-.2);c.stroke();
 if(o.wave!=null){D.ln(c,8,-20,20,-38+Math.sin(o.wave*14)*6,5,col);D.ln(c,-8,-20,-20,-38-Math.sin(o.wave*14)*6,5,col);}else{D.ln(c,8,-20,13,-34,5,col);D.bx(c,10,-43,6,12,NAVY,2);}c.restore();}
/* ---- Draw the cable: Barry is the message, and he goes exactly where her line goes ---- */
var SEA=332;
function Line(l){var L=Math.min(3,l),g={t:0,T:62,ev:[],hp:4,pts:0,over:null,shk:0,L:L,m:[700,240],pen:0,b:0,cam:0,cab:1300,home:6300+450*L,ob:[],run:0,fall:null,wait:1.2,st:0,hop:0},gen=620;
 g.v=function(){return 122+13*L+46*Math.min(1,g.t/g.T);};
 g.reset=function(x,y){g.p=[];g.b=0;g.ac=0;g.lp=[];for(var i=0;i<=30;i++)g.p.push([x+i*6,y,i*6]);};
 g.reset(120,235);
 g.tip=function(){return g.p[g.p.length-1];};
 g.at=function(s){var p=g.p,i=clamp(Math.floor((s-p[0][2])/6),0,p.length-2);while(i>0&&p[i][2]>s)i--;while(i<p.length-2&&p[i+1][2]<s)i++;var a=p[i],b=p[i+1],f=clamp((s-a[2])/((b[2]-a[2])||1),0,1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])];};
 g.solid=function(x,y){return g.ob.some(function(o){return o.k==='rock'?Math.abs(x-o.x)<o.w&&y>o.y-4:o.k==='storm'?Math.abs(x-o.x)<o.w&&y<o.y+4&&y>o.y-62:false;});};
 function fill(){while(gen<Math.min(g.home-260,g.cam+1700)){var r=Math.random(),y=rnd(175,285);
   if(g.nc==null||gen-g.nc>560-20*L){g.ob.push({k:'coil',x:gen,y:y});g.nc=gen;gen+=rnd(120,170);continue;}
   if(r<.38)g.ob.push({k:'house',x:gen,y:y,c:any(['#d1495b','#2a7d4f','#30638e','#c77700']),who:any(['#7b5ea7','#d1495b','#2a7d4f','#e07a1f'])});
   else if(r<.6)g.ob.push({k:'rock',x:gen,y:rnd(205,262),w:rnd(24,34)});
   else if(r<.78)g.ob.push({k:'storm',x:gen,y:rnd(196,240),w:rnd(44,58)});
   else g.ob.push({k:'whale',x:gen,j:-1});
   gen+=rnd(150,215)-14*L;}}
 g.cut=function(x){var i;for(i=0;i<g.p.length;i++)if(g.p[i][2]>g.b+30&&Math.abs(g.p[i][0]-x)<44)break;if(i<g.p.length&&i>2){g.p.length=i;g.lp=g.lp.filter(function(q){return q<g.tip()[2];});g.ac=0;return true;}return false;};
 g.step=function(dt){g.t+=dt;fill();var K=J.KEYS(),i;
  if(K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight){var q=g.tip();g.m=[clamp(q[0]-g.cam+((K.ArrowRight?1:0)-(K.ArrowLeft?1:0)+(K.ArrowUp||K.ArrowDown?.35:0))*70,60,1320),clamp(q[1]+((K.ArrowDown?1:0)-(K.ArrowUp?1:0))*60,150,322)];}
  if(g.fall){g.fall.t+=dt;g.fall.y+=(90+500*g.fall.t)*dt;if(!g.fall.s&&g.fall.y>SEA){g.fall.s=1;g.ev.push(['splash',g.fall.x]);}if(g.fall.t>1.25){if(g.hp<=0){g.over='lost';g.ev.push(['end']);return;}var x=g.fall.x+20,y=240;while(g.solid(x,y)||g.solid(x+90,y)||g.solid(x+180,y))x+=30;g.reset(x,y);g.cab=Math.max(g.cab,900);g.fall=null;g.wait=1.3;}}
  else{var a=g.cam+g.m[0],b=clamp(g.m[1],150,322),go=560*dt,n=0;while(go>=6&&n++<9){var e=g.tip(),d=hyp(e[0],e[1],a,b);if(d<8)break;if(g.cab<=0){if(!g.dry){g.dry=1;g.ev.push(['dry']);}break;}
    var ux=(a-e[0])/d,uy=(b-e[1])/d,nx=e[0]+ux*6,ny=e[1]+uy*6;if(nx>g.home+20)break;
    if(g.solid(nx,ny)){if(!(g.bump>g.t)){g.bump=g.t+.7;g.ev.push(['bump',nx,ny]);}var sy=e[1]+Math.sign(uy||1)*6;if(Math.abs(b-e[1])>7&&!g.solid(e[0],sy)){nx=e[0];ny=sy;}else break;}
    var h=Math.atan2(ny-e[1],nx-e[0]);if(g.hd!=null){var w=h-g.hd;while(w>Math.PI)w-=2*Math.PI;while(w<-Math.PI)w+=2*Math.PI;g.ac=(g.ac||0)*.985+(Math.abs(w)<2.2?w:0);}g.hd=h;
    g.p.push([nx,ny,e[2]+6]);g.cab-=6;go-=6;if(Math.abs(g.ac)>4.7){g.ac=0;g.lp.push(e[2]);g.ev.push(['loop0',nx,ny]);}
    g.ob.forEach(function(o){if(o.k==='coil'&&!o.got&&hyp(o.x,o.y,nx,ny)<32){o.got=1;g.dry=0;g.cab=Math.min(1500,g.cab+780-30*L);g.ev.push(['coil',o.x,o.y]);}if(o.k==='house'&&!o.on&&hyp(o.x,o.y,nx,ny)<34)o.on=1;});}
   if(g.wait>0)g.wait-=dt;else g.b+=g.v()*dt;g.hop=Math.max(0,g.hop-dt);
   var P=g.at(g.b);g.bx=P[0];g.by=P[1];g.ba=P[2];
   while(g.lp.length&&g.b>=g.lp[0]){g.lp.shift();g.pts+=20;g.ev.push(['loop',P[0],P[1]]);}
   g.ob.forEach(function(o){if(o.k==='house'&&!o.done&&o.on&&hyp(o.x,o.y,P[0],P[1])<40){o.done=g.t;g.run++;var s=Math.min(50,10*g.run);g.pts+=s;g.ev.push(['house',o.x,o.y,s]);}
    if(o.k==='house'&&!o.done&&!o.off&&P[0]>o.x+90){o.off=1;g.run=0;g.ev.push(['missed',o.x,o.y]);}
    if(o.k==='whale'){if(o.j<0&&o.x-P[0]<460+rnd(-1,1)*0)o.j=0;else if(o.j>=0&&o.j<3){o.j+=dt;var z=(o.j-1.25)/1.1;o.y=z>0&&z<1?SEA+40-215*Math.sin(z*Math.PI):null;if(o.y!=null&&!o.hit){if(!o.up){o.up=1;g.ev.push(['jump',o.x]);}var hits=g.p.some(function(q){return q[2]>g.b+30&&Math.abs(q[0]-o.x)<40&&q[1]>o.y-20;});if(hits&&g.cut(o.x)){o.hit=1;g.shk=.4;g.ev.push(['whale',o.x]);}else if(Math.abs(P[0]-o.x)<40&&P[1]>o.y-30&&!o.ride){o.ride=1;g.hop=.9;g.pts+=15;g.ev.push(['ride',P[0],P[1]]);}}}}});
   if(P[0]>g.home-12){var left=Math.max(0,Math.ceil(g.T-g.t));g.bon=50+2*left;g.pts+=g.bon;g.over='home';g.ev.push(['home']);return;}
   if(g.b>=g.tip()[2]-2){g.hp--;g.run=0;g.shk=.4;g.fall={x:P[0],y:P[1],t:0};g.ev.push(['fall',P[0],P[1]]);}}
  var X=(g.fall?g.fall.x:g.bx||150);g.cam+=(clamp(X-300,0,g.home-1000)-g.cam)*Math.min(1,dt*3.2);g.ob=g.ob.filter(function(o){return o.x>g.cam-200;});if(g.p.length>900)g.p.splice(0,200);
  if(!g.over&&g.t>=g.T){g.over='late';g.ev.push(['end']);}};
 g.next=function(){var e=g.tip();return g.ob.filter(function(o){return o.x>e[0]-20;}).sort(function(a,b){return a.x-b.x;});};
 g.step(.001);return g;}
function hills(c,off,base,h3){h3=h3||["#9cc7d2","#b3d6dc","#fff"];for(var i=0;i<8;i++){var w=170+(i*67)%110,x=((i*241-off)%1950+1950)%1950-280,h=70+(i*53)%80;D.pg(c,[[x-w,base],[x-w*.25,base-h],[x,base-h-16],[x+w*.3,base-h*.8],[x+w,base]],i%2?h3[0]:h3[1]);D.pg(c,[[x-w*.25,base-h],[x,base-h-16],[x+w*.3,base-h*.8],[x+w*.08,base-h*.78],[x-w*.08,base-h*.86]],h3[2]);}}
function sea(c,y,T,off,s){D.bx(c,0,y,1366,379-y,s||'#4f9fb0');for(var i=0;i<16;i++){var x=((i*97-off)%1500+1500)%1500-60;D.ln(c,x,y+9+i%3*13+Math.sin(T*2+i)*2,x+34,y+9+i%3*13+Math.sin(T*2+i)*2,3,'rgba(255,255,255,.55)');}}
function whale(c,x,y,z){c.save();c.translate(x,y);c.rotate(z);D.el(c,0,0,52,27,'#3f6f8f');D.el(c,6,10,42,15,'#cfe3ec');D.pg(c,[[-46,-4],[-78,-24],[-68,0],[-80,20],[-46,8]],'#3f6f8f');D.el(c,30,-6,3.4,4,'#fff');D.el(c,31,-6,1.8,2.4,NAVY);c.strokeStyle=NAVY;c.lineWidth=2.4;c.beginPath();c.arc(36,4,8,.2,2);c.stroke();c.restore();}
function road(c,p,a,b,w,f){c.strokeStyle=f;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.beginPath();var go=0;for(var i=0;i<p.length;i++){if(p[i][2]<a||p[i][2]>b)continue;if(go)c.lineTo(p[i][0],p[i][1]);else c.moveTo(p[i][0],p[i][1]);go=1;}c.stroke();}
var SKY;
XP.draw=function(){return J.xgo('draw','Draw the cable!',D.sub('draw',['A message can only go where the cable goes. Barry has the cake!','Barry is quicker, and the whales are awake.','It is further to Nan, and there is less cable.','Nobody has ever drawn a cable this fast.']),async function(l){var g=Line(l),P=D.pops();SKY=SKY||D.back('sky',{a:'#8fd3f4',b:'#fdf3d8',sun:[1180,150,34,'#ffd43b'],mc:'#b9d8d6',m:[[180,300,240],[620,310,320],[1080,300,280]],sea:SEA,g:'#4f9fb0',g2:'#3b8496'});
 function sx(x){return clamp(x-g.cam,190,1180);}
 await J.owngame({G:g,job:['Move the mouse to draw the cable. Stay ahead of Barry!','Light up the houses. Loops score 20!'],linger:2.2,
  bar:function(){return['Nan goes to bed in '+Math.max(0,Math.ceil(g.T-g.t))+' s',1-g.t/g.T,RED];},key:function(){},move:function(p){g.m=p;},down:function(p){g.m=p;},
  ev:function(e){var x=sx(e[1]||0),y=clamp((e[2]||230)-46,170,290);
   if(e[0]==='coil'){J.snd('pop');P.add('More cable!',x,y,WARM);}if(e[0]==='house'){J.snd('ta');P.add(any(['Hello Barry!','We are joined up!','The lights are on!'])+' +'+e[3],x,y);}if(e[0]==='missed')P.add('No cable for that house!',x,y,'#5b6670');
   if(e[0]==='loop0')J.snd('click');if(e[0]==='loop'){J.snd('ta');P.add('Loop the loop! +20',x,y,'#7b3fb5');}if(e[0]==='ride'){J.snd('ta');P.add('Whale ride! +15',x,y,BLUE);}
   if(e[0]==='whale'){J.snd('boom');P.add('Snap! Draw that bit again!',x,200,BAD);}if(e[0]==='bump')J.snd('click');if(e[0]==='dry'){J.snd('boom');P.add('No cable left!',sx(g.tip()[0]),y,BAD);}
   if(e[0]==='fall'){J.snd('boom');P.add('No cable! Aaaagh!',x,y,BAD);}if(e[0]==='splash')J.snd('pop');if(e[0]==='home')J.snd('ta');},
  pilot:function(){var e=g.tip(),q=PILOT;if(g.t<(g.pw||0))return;g.pw=g.t+q.r*.45;var n=g.next()[0],n2=g.next()[1],T=[Math.min(e[0]+190,g.cam+1290),235];
    var W=g.ob.filter(function(o){return o.k==='whale'&&o.j>=0&&o.j<2.4&&o.x>e[0]-10&&o.x-e[0]<130;})[0];if(W&&Math.random()<q.s&&e[0]-g.bx>110){g.m=[e[0]-g.cam,e[1]];return;}
    if(n){if(n.k==='rock'&&n.x-e[0]<230)T=[Math.max(e[0]+16,n.x-n.w-16),n.y-28];if(n.k==='rock'&&e[1]<n.y-14)T=[n.x+n.w+30,Math.min(e[1],n.y-26)];if(n.k==='storm'&&n.x-e[0]<230)T=[Math.max(e[0]+16,n.x-n.w-16),n.y+28];if(n.k==='storm'&&e[1]>n.y+14)T=[n.x+n.w+30,Math.max(e[1],n.y+26)];if((n.k==='house'||n.k==='coil')&&!n.on&&!n.got)T=[n.x+6,n.y];}
    if(g.home-e[0]<300)T=[g.home+15,250];
    g.m=[T[0]-g.cam+rnd(-1,1)*q.e,clamp(T[1]+rnd(-1,1)*q.e,152,320)];},
  avoid:function(){var e=g.tip();return[[e[0]-g.cam-40,e[1]-50,150,100,7],[400,100,560,60,5]].concat(g.next().slice(0,3).map(function(n){return[n.x-g.cam-50,(n.y||300)-55,100,110,5];}));},
  at:function(){var e=g.tip(),x=clamp(e[0]-g.cam,60,1290),n=g.next()[0];if(g.fall)return{at:[clamp(g.fall.x-g.cam,60,1290),250],r:50,t:'Barry ran out of cable. Move the mouse to the ring to draw again. Go through an orange coil.'};
    if(g.cab<60)return{at:[x,e[1]],r:34,t:'Your cable is nearly gone. Go through an orange coil to get more.'};if(n&&n.x-g.cam<1330){var q=[clamp(n.x-g.cam,60,1300),clamp(n.y||300,150,320)];
     if(n.k==='coil')return{at:q,r:40,t:'Draw through this coil. It gives you more cable.'};if(n.k==='house')return{at:q,r:46,t:'Draw through this house to join it up. It scores.'};if(n.k==='rock')return{at:[q[0],clamp(n.y-26,150,300)],r:30,t:'Draw over the top of this rock.'};if(n.k==='storm')return{at:[q[0],n.y+28],r:30,t:'Draw underneath this cloud.'};if(n.k==='whale')return{at:[q[0],290],r:44,t:'A whale jumps here. Wait for it, then draw past.'};}
    return{at:[x,e[1]],r:34,t:'Move the mouse to the right. The cable follows it.'};},
  draw:function(c,G,dt,T){c.save();D.shake(c,g,dt);D.put(c,SKY);var i,k=g.cam;hills(c,k*.15,SEA+4);sea(c,SEA,T,k);for(i=0;i<9;i++){var cx=((i*233-k*.25)%2000+2000)%2000-200;D.el(c,cx,150+i%3*28,44,11,'rgba(255,255,255,.7)');D.el(c,cx+18,143+i%3*28,26,12,'rgba(255,255,255,.7)');}
   c.save();c.translate(-k,0);
   g.ob.forEach(function(o){if(o.x<k-120||o.x>k+1500)return;
    if(o.k==='rock'){D.pg(c,[[o.x-o.w-10,380],[o.x-o.w,o.y+22],[o.x-o.w*.5,o.y],[o.x+o.w*.45,o.y+3],[o.x+o.w,o.y+26],[o.x+o.w+12,380]],'#6d7f8b');D.pg(c,[[o.x-o.w*.5,o.y],[o.x+o.w*.45,o.y+3],[o.x+o.w*.7,o.y+14],[o.x-o.w*.75,o.y+12]],'#fff');}
    if(o.k==='storm'){D.bx(c,o.x-o.w,o.y-44,o.w*2,32,'#56657a',16);D.el(c,o.x-o.w*.35,o.y-42,o.w*.5,17,'#6b7b90');D.el(c,o.x+o.w*.35,o.y-38,o.w*.5,14,'#6b7b90');[-.55,0,.55].forEach(function(f){D.el(c,o.x+f*o.w,o.y-16,o.w*.5,16,'#56657a');});if((T*1.4+o.x)%2<.25)D.pg(c,[[o.x-4,o.y-24],[o.x+10,o.y-24],[o.x+3,o.y-12],[o.x+12,o.y-12],[o.x-6,o.y+8],[o.x,o.y-6],[o.x-9,o.y-6]],'#ffd43b');}
    if(o.k==='house'){var y=o.y,on=o.done;D.pg(c,[[o.x-34,380],[o.x-24,y+26],[o.x+24,y+26],[o.x+34,380]],'#7a5236');if(on)D.el(c,o.x,y,54,48,'rgba(255,212,59,.35)');D.bx(c,o.x-28,y-16,56,42,on?'#fff3bf':'#e9ecef',3);D.pg(c,[[o.x-35,y-14],[o.x,y-40],[o.x+35,y-14]],o.c);D.bx(c,o.x-20,y-6,14,14,on?GOLD:'#5b6670',2);D.bx(c,o.x+6,y-6,14,14,on?GOLD:'#5b6670',2);if(on)man(c,o.x+44,y+26,.7,o.who,{wave:T});if(!on&&!o.off)D.tx(c,'?',o.x,y-52+Math.sin(T*5)*3,24,o.on?GREEN:NAVY,'center',CREAM);}
    if(o.k==='coil'&&!o.got){var z=o.y+Math.sin(T*4+o.x)*4;[20,14,8].forEach(function(r){c.strokeStyle=r===14?'#ffb86b':'#e8590c';c.lineWidth=5;c.beginPath();c.ellipse(o.x,z,r+3,r,0,0,7);c.stroke();});}
    if(o.k==='whale'){if(o.j>=0&&o.j<1.25)for(i=0;i<6;i++)D.el(c,o.x-26+i*10,SEA+6-((T*60+i*17)%34),4+i%3,4+i%3,'rgba(255,255,255,.9)');if(o.y!=null)whale(c,o.x,o.y,(o.j-1.8)*1.3-.25);}});
   var h=g.home;D.pg(c,[[h-30,380],[h-10,278],[h+500,268],[h+500,380]],'#6fae5a');D.cot(c,h+90,284,1.25,'#fff8e7',RED);D.badge(c,90,h+90,196,20,RED);R.drawNan(c,h+20,284,.62,{mood:g.over==='late'?0:1});
   var e=g.tip();road(c,g.p,-1,1e9,9,'rgba(23,50,74,.35)');road(c,g.p,g.b,1e9,6,'#e8590c');road(c,g.p,-1,g.b,6,GOLD);road(c,g.p,-1,g.b,2,'#fff');
   if(!g.over&&!g.fall){D.el(c,e[0],e[1],10,10,CREAM);D.el(c,e[0],e[1],7,7,'#e8590c');D.pg(c,[[e[0]+3,e[1]-4],[e[0]+30,e[1]-34],[e[0]+38,e[1]-26],[e[0]+9,e[1]+2]],GOLD);}
   if(g.fall){if(g.fall.y<SEA+30)R.drawBarry(c,g.fall.x,g.fall.y,.5,{dir:1,arm:1,face:1,hold:'cake',rot:0});if(g.fall.s)for(i=0;i<7;i++)D.el(c,g.fall.x-36+i*12,SEA-Math.sin(Math.min(1,g.fall.t)*3)*(20+i%3*16),6,9,'#fff');}
   else{c.save();var up=g.hop>0?Math.sin(g.hop/.9*Math.PI)*62:0;c.translate(g.bx,g.by-up);c.rotate(g.ba+(up?g.hop*7:0));D.bx(c,-20,-7,40,7,RED,4);c.translate(0,-6);R.drawBarry(c,0,0,.5,{dir:1,arm:1,face:'happy',hold:'cake'});c.restore();if(g.p.length&&g.tip()[2]-g.b<150&&g.wait<=0&&!g.over)D.tx(c,'Draw!',g.bx+10,g.by-86,26,BAD,'center',CREAM);}
   c.restore();
   D.bx(c,470,108,300,8,'rgba(23,50,74,.25)',4);D.bx(c,470,108,300*clamp((g.bx||0)/g.home,0,1),8,RED,4);D.badge(c,90,782,112,12,RED);D.el(c,470+300*clamp((g.bx||0)/g.home,0,1),112,8,8,GOLD);D.tx(c,'How far to number 90',620,134,16,NAVY,'center',CREAM);
   D.tx(c,'Cable',898,117,18,NAVY,'right',CREAM);D.bx(c,906,104,130,14,'rgba(23,50,74,.25)',6);D.bx(c,906,104,130*clamp(g.cab/1500,0,1),14,g.cab<260&&T%.4<.2?BAD:'#e8590c',6);
   D.hearts(c,g.hp,4,1222,122);D.tx(c,'Points: '+g.pts,1130,122,24,NAVY,'center',CREAM);P.draw(c,dt);if(g.over)D.end(c,g.over==='home'?'Barry is at Nan\'s! +'+g.bon:g.over==='late'?'Nan has gone to bed!':'Barry is soaked!',g.over==='home');c.restore();}});return g.pts;},
 function(n){return'You scored '+n+(n===1?' point. Barry went exactly where your cable went.':n?' points. Barry went exactly where your cable went.':' points. Barry can only go where your cable goes.');});};
/* ---- Swing, Barry!: he is a piece of the message, and he goes from router to router on a rope ---- */
function Swing(l){var L=Math.min(3,l),g={t:0,T:60,ev:[],hp:4,pts:0,over:null,shk:0,L:L,x:150,y:180,vx:330,vy:-120,cam:0,h:null,hold:false,n:0,last:-1,home:0,ms:[],pc:[],got:0,wait:1.4,geese:[],gg:9,a0:0,turn:0},x=250,i,N=44+5*L;
 for(i=0;i<N;i++){g.ms.push({i:i,x:x,y:rnd(150,186),down:i>3&&Math.random()<.10+.05*L&&!(g.ms[i-1]||{}).down,hit:0});x+=rnd(215,265+14*L);}
 g.home=x+40;for(i=0;i<8;i++){var a=g.ms[Math.round(2+i*(N-5)/8)];g.pc.push({n:i+1,x:a.x+rnd(90,130),y:rnd(185,265)});}
 g.can=function(m){return!m.down&&Math.hypot(m.x-g.x,m.y-g.y)<285&&m.y<g.y+30;};
 g.pick=function(){var b=null,s=1e9;g.ms.forEach(function(m){if(!g.can(m))return;var v=Math.abs(m.x-g.x-(g.vx>=0?105:-60))+(m.i<=g.last?90:0);if(v<s){s=v;b=m;}});return b;};
 g.grab=function(){if(g.h||g.over||g.wait>0)return;var m=g.pick();if(!m)return;g.h=m;g.len=Math.hypot(m.x-g.x,m.y-g.y);g.ht=0;g.turn=0;g.a0=Math.atan2(g.y-m.y,g.x-m.x);g.ev.push(['hook']);
  if(m.i>g.last){var sk=m.i-g.last-1;if(g.last>=0&&sk>0){g.pts+=10*sk;g.ev.push(['skip',m.x,m.y,10*sk]);}g.pts+=5;g.last=m.i;m.hit=1;g.n++;}};
 g.drop=function(){if(!g.h)return;g.h=null;if(g.vy<-60&&g.vx>0){g.vx*=1.06;g.vy*=1.08;}g.ev.push(['let']);};
 g.splash=function(w){g.hp--;g.shk=.45;g.h=null;g.free=0;g.ev.push([w||'wet',g.x]);if(g.hp<=0){g.hp=0;g.over='wet';g.ev.push(['end']);return;}var m=g.ms[Math.max(0,g.last)];g.back={t:0,x:g.x,y:g.y,m:m};g.wait=1.1;};
 g.step=function(dt){g.t+=dt;if(g.t>=g.T){g.over='late';g.ev.push(['end']);return;}g.wait-=dt;
  if(g.back){g.back.t+=dt;var f=Math.min(1,g.back.t/1);g.x=g.back.x+(g.back.m.x-95-g.back.x)*f;g.y=g.back.y+(g.back.m.y+20-g.back.y)*f;if(f>=1){var bm=g.back.m;g.back=null;g.vx=60;g.vy=120;bm.down=0;g.h=bm;g.len=Math.hypot(bm.x-g.x,bm.y-g.y);g.ht=0;g.turn=0;g.a0=Math.atan2(g.y-bm.y,g.x-bm.x);g.free=1;g.hold=false;}return;}
  if(g.t<1.4){g.x=150;g.y=180;return;}
  if(g.free){if(g.hold)g.free=2;else if(g.free===2){g.free=0;g.drop();}else g.ht=0;}else if(g.hold)g.grab();else g.drop();
  g.vy+=640*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
  if(g.h){var m=g.h,mx=Math.min(150,312-m.y);g.ht+=dt;if(g.len>mx)g.len=Math.max(mx,g.len-330*dt);var dx=g.x-m.x,dy=g.y-m.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
   g.x=m.x+ux*g.len;g.y=m.y+uy*g.len;var vr=g.vx*ux+g.vy*uy;g.vx-=vr*ux;g.vy-=vr*uy;var sp=Math.hypot(g.vx,g.vy),s=-uy*g.vx+ux*g.vy;if(g.free){g.vx*=1-.5*dt;g.vy*=1-.5*dt;if(sp<190&&Math.abs(g.x-m.x)<25)g.vx+=(g.vx<0?-1:1)*420*dt;}else if(sp<560&&sp>40){g.vx*=1+1.1*dt;g.vy*=1+1.1*dt;}
   var a=Math.atan2(uy,ux),da=a-g.a0;da=(da+9.4248)%6.2832-3.1416;g.turn+=da;g.a0=a;if(Math.abs(g.turn)>6.1){g.turn=0;if(m.lp||g.free)return;m.lp=1;g.pts+=20;g.ev.push(['loop',m.x,m.y]);}
   if(g.ht>4.2-.4*L){g.hold=false;g.need=1;g.h=null;g.free=0;m.down=1;g.ev.push(['snap',m.x,m.y]);}}
  else{g.vx=clamp(g.vx*(1-.05*dt),-420,680);if(g.y<128){g.y=128;g.vy=Math.max(0,g.vy);}}
  g.pc.forEach(function(p){if(!p.on&&Math.hypot(p.x-g.x,p.y-g.y)<46){p.on=1;g.got++;g.pts+=15;g.ev.push(['piece',p.x,p.y,p.n]);if(g.got%3===0&&g.hp<4){g.hp++;g.ev.push(['heart',p.x,p.y+30]);}}});
  g.gg-=dt;if(g.gg<=0){g.geese.push({x:g.cam+1480,y:rnd(150,265)});g.gg=rnd(6,9)-1.1*L;g.ev.push(['honk']);}
  g.geese.forEach(function(o){o.x-=(120+25*L)*dt;if(!o.h&&Math.hypot(o.x-g.x,o.y-g.y)<42){o.h=1;g.shk=.3;g.vx*=-.35;g.vy=-190;if(g.h){g.h=null;g.need=1;}g.pts=Math.max(0,g.pts-5);g.ev.push(['goose',g.x,g.y]);}});g.geese=g.geese.filter(function(o){return o.x>g.cam-100;});
  if(g.y>338)return g.splash();if(g.x>=g.home){g.over='home';g.bon=30+Math.ceil(g.T-g.t)*2;g.pts+=g.bon;g.ev.push(['end']);}
  g.cam+=(clamp(g.x-430,0,g.home-900)-g.cam)*Math.min(1,dt*5);};
 return g;}
function honk(c,x,y,d,t){c.save();c.translate(x,y);c.scale(d,1);D.el(c,0,0,30,14,'#fff');D.ln(c,22,-4,44,-16,9,'#fff');D.el(c,48,-18,9,7,'#fff');D.pg(c,[[55,-21],[70,-16],[55,-13]],'#e8590c');D.el(c,50,-20,1.8,1.8,NAVY);var f=Math.sin(t*16)*22;D.pg(c,[[-12,-4],[10,-4],[-8,-10-f]],'#ced4da');c.restore();}
var FJORD=[],VIEW=[
 {sky:{a:'#ffd6c9',b:'#fff6dd',sun:[1010,170,40,'#ffd43b'],mc:'#c7a3b8',m:[[120,190,190],[460,150,230],[820,196,170],[1200,150,240]]},h:['#9cc7d2','#b3d6dc','#fff'],s:'#4f9fb0',on:''},
 {sky:{a:'#7cc8f0',b:'#e8f8ff',sun:[300,120,36,'#fff3b8'],mc:'#8fc09a',m:[[200,180,210],[640,170,190],[1080,160,240]]},h:['#7fb46a','#a3cc7e','#c9e39b'],s:'#2f8fc4',on:'town'},
 {sky:{a:'#ff9e6d',b:'#ffe3a3',sun:[690,230,64,'#fff1b0'],mc:'#c2708a',m:[[90,170,230],[420,200,160],[1000,196,180],[1290,150,230]]},h:['#b5739a','#d092a8','#ffd9c2'],s:'#a8638c',on:'ice'},
 {sky:{a:'#5a6fc0',b:'#cdeeea',sun:[1120,96,26,'#fffbe6'],mc:'#8f9ad0',m:[[160,190,200],[560,170,210],[980,190,190]],more:function(c){[['rgba(126,240,176,.55)',70],['rgba(180,150,255,.45)',105],['rgba(126,240,220,.4)',140]].forEach(function(q,k){var p=[],i;for(i=0;i<=30;i++)p.push([i*46,q[1]+Math.sin(i*.5+k*2)*24]);for(i=30;i>=0;i--)p.push([i*46,q[1]+34+Math.sin(i*.5+k*2+.5)*24]);D.pg(c,p,q[0]);});}},h:['#a9b9e6','#c6d2f2','#fff'],s:'#4673b0',on:'both'}];
function shore(c,on,off,T){if(!on)return;for(var i=0;i<9;i++){var x=((i*223-off)%2007+2007)%2007-200,y=on==='ice'||(on==='both'&&i%2)?0:1;
 if(y)D.cot(c,x,312,.42+(i%3)*.06,['#fffdf5','#ffd43b','#f4a6a0','#8ecae6'][i%4],['#d1495b','#30638e','#2a7d4f'][i%3]);
 else{var b=334+(i%3)*8+Math.sin(T*1.3+i)*2,w=34+(i*17)%30;D.pg(c,[[x-w,b],[x-w*.5,b-w*.8],[x-2,b-w*1.15],[x+w*.45,b-w*.6],[x+w,b]],'#f3fbff');D.pg(c,[[x-2,b-w*1.15],[x+w*.45,b-w*.6],[x+w,b],[x+w*.2,b]],'#c4e3f0');}}}
XP.swing=function(){return J.xgo('swing','Swing, Barry!',D.sub('swing',['Barry is a piece of your message. Swing him from router to router to Nan.','More routers are down. More geese are up.','It is further now, and the gaps are bigger.','Only the very best swing this far.']),async function(l){var g=Swing(l),P=D.pops();var V=VIEW[l%4];FJORD[l%4]=FJORD[l%4]||D.back('sky',V.sky);
 var free=function(){return!g.h&&!g.back&&g.wait<=0;};
 await J.owngame({G:g,job:['Hold the mouse button to grab a router. Let go to fly.','The space bar works too. Routers pass each piece along.'],linger:2.2,bar:function(){return['Nan goes to bed in '+Math.ceil(g.T-g.t)+' s',1-g.t/g.T,RED];},
  key:function(){},down:function(){g.md=true;},up:function(){g.md=false;},move:function(){},
  ev:function(e){var x=clamp((e[1]||0)-g.cam,190,1150),y=clamp((e[2]||230)-34,160,280);
   if(e[0]==='hook')J.snd('click');if(e[0]==='let')J.snd('pop');if(e[0]==='skip'){J.snd('ta');P.add('Missed one out! +'+e[3],x,y+70,BLUE);}if(e[0]==='loop'){J.snd('ta');P.add('Right round! +20',x,y+70,'#7b3fb5');}
   if(e[0]==='piece'){J.snd('ta');P.add('Piece '+e[3]+'! +15',x,y,GREEN);}if(e[0]==='snap'){J.snd('boom');P.add('Too long! That router broke.',x,y+70,BAD);}if(e[0]==='goose'){J.snd('boom');P.add('HONK!',x,y,BAD);}if(e[0]==='wet'){J.snd('boom');P.add('Splash! Sent again.',x,205,BAD);}if(e[0]==='heart'){J.snd('win');P.add('A heart back!',x,y+40,RED);}},
  pilot:function(){var q=window.PILOT;if(g.t<(g.pw||0))return;if(g.free===1){g.md=true;g.pw=g.t+q.r*.6;return;}if(g.h){var a=Math.atan2(g.x-g.h.x,g.y-g.h.y);if((g.vx>0&&a>.62+rnd(-1,1)*(1-q.s)*.8)||(g.ht>2.6&&g.vx>0&&a>.2)){g.md=false;g.pw=g.t+.1+q.r*.5;}}
   else if(free()){var m=g.pick();if(m&&(g.vy>-40||g.y>215)&&(m.i>g.last||g.y>235)){g.md=true;g.pw=g.t+q.r*.35;}}},
  at:function(){if(g.back||g.wait>0)return{at:[g.x-g.cam,g.y],r:50,t:'Get ready. Hold the mouse button when Barry starts to fall.'};if(g.free===1)return{at:[g.x-g.cam,g.y],r:54,t:'Barry is safe here. Hold the mouse button, then let go as he swings right.'};if(g.h){var a=Math.atan2(g.x-g.h.x,g.y-g.h.y);return g.vx>0&&a>.45?{at:[g.x-g.cam,g.y],r:54,t:'Let go now! Barry flies on to the next router.'}:{at:[g.x-g.cam,g.y],r:54,t:'Keep holding. Let go when Barry swings up on the right.'};}
   var m=g.pick();return m?{at:[clamp(m.x-g.cam,60,1300),m.y],r:44,t:'Hold the mouse button now. Barry throws his rope to this router.'}:{at:[clamp(g.x-g.cam,60,1300),g.y],r:54,t:'When Barry drops close to a router, hold the mouse button. Let go to fly on.'};},
  draw:function(c,G,dt,T){var K=J.KEYS(),dn=!!(g.md||K.Space);if(!dn)g.need=0;g.hold=dn&&!g.need;c.save();D.shake(c,g,dt);D.put(c,FJORD[l%4]);hills(c,g.cam*.25,304,V.h);if(V.on!=="ice")shore(c,V.on==="both"?"town":V.on,g.cam*.45,T);sea(c,318,T,g.cam,V.s);if(V.on==="ice"||V.on==="both")shore(c,"ice",g.cam*.7,T);var i,cx=g.cam,pk=free()?g.pick():null;
   c.save();c.translate(-cx,0);
   g.ms.forEach(function(m){if(m.x<cx-120||m.x>cx+1480)return;D.pg(c,[[m.x-46,379],[m.x-26,336],[m.x+24,332],[m.x+48,379]],'#6b7f8c');D.ln(c,m.x,334,m.x,m.y+12,7,m.down?'#8d99a3':'#8d5a3a');D.bx(c,m.x-25,m.y-12,50,24,m.down?'#adb5bd':m.hit?GREEN:BLUE,7);
    for(var j=0;j<3;j++)D.el(c,m.x-13+j*13,m.y,3.6,3.6,m.down?'#6c757d':(T*3+j|0)%3?'#fff':GOLD);D.ln(c,m.x-17,m.y-12,m.x-21,m.y-26,3,NAVY);D.ln(c,m.x+17,m.y-12,m.x+21,m.y-26,3,NAVY);
    if(m.down){for(j=0;j<3;j++){var u=(T*.6+j/3)%1;D.el(c,m.x+Math.sin(u*6+j)*6,m.y-18-u*26,5+u*7,5+u*7,'rgba(73,80,87,'+(.45-u*.4)+')');}D.tx(c,'down',m.x,m.y+27,15,BAD,'center',CREAM);}
    if(m===pk){c.strokeStyle=GOLD;c.lineWidth=5;c.beginPath();c.arc(m.x,m.y,36+Math.sin(T*9)*3,0,7);c.stroke();}});
   g.pc.forEach(function(p){if(!p.on){D.bx(c,p.x-19,p.y-14+Math.sin(T*3+p.n)*4,38,28,CREAM,5);D.ln(c,p.x-19,p.y-14+Math.sin(T*3+p.n)*4,p.x,p.y+Math.sin(T*3+p.n)*4,2,RED);D.ln(c,p.x+19,p.y-14+Math.sin(T*3+p.n)*4,p.x,p.y+Math.sin(T*3+p.n)*4,2,RED);D.badge(c,p.n,p.x,p.y+3+Math.sin(T*3+p.n)*4,11,RED);}});
   D.pg(c,[[g.home-70,379],[g.home-40,300],[g.home+520,296],[g.home+560,379]],'#6fae5a');D.cot(c,g.home+90,302,1.1,'#fff8e7',RED);D.badge(c,90,g.home+90,206,17,RED);R.drawNan(c,g.home+170,304,.62,{mood:g.over==='home'?'happy':undefined});
   if(g.h){c.strokeStyle=g.ht>2.8&&T%.25<.12?BAD:NAVY;c.lineWidth=4;c.beginPath();c.moveTo(g.h.x,g.h.y);c.lineTo(g.x,g.y-16);c.stroke();}
   c.save();c.translate(g.x,g.y);c.rotate(g.h?-Math.atan2(g.x-g.h.x,g.y-g.h.y):g.back?0:clamp(g.vx/1400,-.4,.4)+(g.vy<0?-.15:.25));R.drawBarry(c,0,34,.55,{dir:g.vx<0?-1:1,arm:1,face:g.over==='home'||g.h?'happy':1,wet:g.back?1:0});c.restore();
   if(!g.h&&!g.back&&g.vy>240)D.tx(c,'Aaaagh!',g.x,g.y-58,20,BAD,'center',CREAM);if(g.free===1&&!g.over)D.tx(c,'Hold, then let go',g.x,g.y+62,20,BLUE,'center',CREAM);
   g.geese.forEach(function(o){honk(c,o.x,o.y,-1,T);});c.restore();
   var fr=clamp(g.x/g.home,0,1);D.bx(c,470,108,300,8,'rgba(23,50,74,.25)',4);D.bx(c,470,108,300*fr,8,RED,4);D.badge(c,90,782,112,12,RED);D.el(c,470+300*fr,112,8,8,GOLD);D.tx(c,'How far to number 90',620,134,16,NAVY,'center',CREAM);D.tx(c,'Pieces: '+g.got+' of 8',910,113,18,NAVY,'center',CREAM);
   D.hearts(c,g.hp,4,1222,122);D.tx(c,'Points: '+g.pts,1110,122,24,NAVY,'center',CREAM);P.draw(c,dt);if(g.over)D.end(c,g.over==='home'?'Barry is at Nan\'s! +'+g.bon:g.over==='late'?'Nan has gone to bed!':'Barry is soaked!',g.over==='home');c.restore();}});return g.pts;},
 function(n){return'You scored '+n+(n===1?' point. Each router passed Barry on to the next one.':n?' points. Each router passed Barry on to the next one.':' points. Barry never got to the next router.');});};
})();
