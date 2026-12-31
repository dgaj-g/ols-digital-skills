/* own3.js: three small games: bump (the tray), climb (the badge tower), pipe (the half-pipe). Uses own1.js (window.D2). */
(function(){
var D=window.D2,rnd=D.rnd,clamp=D.clamp,tx=D.tx,pop=D.pop,XP=window.XP,RED='#c92a2a',GRN='#2b8a3e',INK='#1b2a41';
function fan(){[523,659,784].forEach(function(f,i){setTimeout(function(){snd(f,.2,'triangle',.1);},i*90);});}
function big(s,a,b,n,c){x.font='900 '+n+'px Nunito,Arial';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=n*.26;x.strokeStyle='#fff';x.strokeText(s,a,b);x.fillStyle=c||INK;x.fillText(s,a,b);}

/* ---- bump: off the tray means off the network. Shove the worms over the edge, keep Dot on it. ---- */
XP.bump=function(){return D.xgo('bump','The worms are on Dot\'s tray. Shove them off!',['Off the tray means cut off. They can reach nobody from there.','Bigger worms this time. Let them charge, then step aside.'],async function(l){
 var CX=700,CY=236,RX=470,RY=122,T=60,G={t:0,T:T,score:0,lives:5,ev:[],w:[],nx:.4,n:0,tx:CX,ty:CY,cool:0,tilt:0,tv:0,me:{x:CX-90,y:CY,vx:0,vy:0,r:27,m:1.5,me:1},dot:{x:CX+90,y:CY,vx:0,vy:0,r:23,m:1.1,dot:1}};
 function out(o){var a=(o.x-CX)/RX,b=(o.y-CY)/RY;return a*a+b*b>1.03;}
 function edge(o){var a=(o.x-CX)/RX,b=(o.y-CY)/RY;return Math.sqrt(a*a+b*b);}
 function hit(a,b){var dx=b.x-a.x,dy=(b.y-a.y)*1.25,q=Math.hypot(dx,dy)||1,R=a.r+b.r;if(q>=R)return;dx/=q;dy/=q;var s=(R-q)/2;a.x-=dx*s;a.y-=dy*s;b.x+=dx*s;b.y+=dy*s;var v=(b.vx-a.vx)*dx+(b.vy-a.vy)*dy;if(v<0){var j=-1.9*v/(1/a.m+1/b.m);a.vx-=j*dx/a.m;a.vy-=j*dy/a.m;b.vx+=j*dx/b.m;b.vy+=j*dy/b.m;if(v<-90)G.ev.push(['bonk',(a.x+b.x)/2,(a.y+b.y)/2,-v]);}}
 G.dash=function(){if(G.cool>0||G.me.fall!=null)return;var dx=G.tx-G.me.x,dy=G.ty-G.me.y,q=Math.hypot(dx,dy)||1;G.me.vx+=dx/q*430;G.me.vy+=dy/q*430;G.cool=.9;G.ev.push(['dash']);};
 G.step=function(d){G.t+=d;G.cool-=d;var k=D.keys(),kx=(k.ArrowRight?1:0)-(k.ArrowLeft?1:0),ky=(k.ArrowDown?1:0)-(k.ArrowUp?1:0),m=G.me,all;
  if(kx||ky){G.tx=m.x+kx*160;G.ty=m.y+ky*160;}
  if(G.t>=T){G.over='time';return;}
  if(G.t>26&&!G.tip){G.tip=1;G.ev.push(['tip']);}if(G.tip)G.tv=Math.sin((G.t-26)*.8)*Math.min(1,(G.t-26)/4);
  G.nx-=d;if(G.nx<=0&&G.w.length<3+Math.ceil(l/2)+Math.floor(G.t/18)){G.n++;var fat=G.n%5===0,a=rnd(0,6.28);G.w.push({x:CX+Math.cos(a)*RX*.8,y:CY+Math.sin(a)*RY*.75,vx:0,vy:0,r:fat?36:21,m:fat?2.6:.85,fat:fat,dr:.55,ch:rnd(.8,1.8)});G.nx=Math.max(.9,2.7-.03*G.t-.25*l);G.ev.push(['land',fat]);}
  all=[m,G.dot].concat(G.w);
  all.forEach(function(o){if(o.fall!=null){o.fall+=d;return;}if(o.dr>0){o.dr-=d;return;}
   if(o.me){var dx=G.tx-o.x,dy=G.ty-o.y,q=Math.hypot(dx,dy);if(q>14){o.vx+=dx/q*760*d*Math.min(1,q/90);o.vy+=dy/q*760*d*Math.min(1,q/90);}}
   else if(o.dot){var e=edge(o);if(e>.45){o.vx-=(o.x-CX)/RX*230*d;o.vy-=(o.y-CY)/RY*150*d;}}
   else{o.ch-=d;var z=o.fat||(G.w.indexOf(o)%2)?m:G.dot;if(z.fall!=null)z=z===m?G.dot:m;var ax=z.x-o.x,ay=z.y-o.y,h=Math.hypot(ax,ay)||1;o.vx+=ax/h*(95+12*l)*d;o.vy+=ay/h*(95+12*l)*d;if(o.ch<=0){o.ch=rnd(1.7,2.6);o.go=.35;o.vx+=ax/h*(205+10*l);o.vy+=ay/h*(205+10*l);}if(o.go>0)o.go-=d;}
   o.vx+=G.tv*85*d;var f=Math.pow(o.me?.12:.22,d);o.vx*=f;o.vy*=f;o.x+=o.vx*d;o.y+=o.vy*d;});
  for(var i=0;i<all.length;i++)for(var j=i+1;j<all.length;j++)if(all[i].fall==null&&all[j].fall==null&&!(all[i].dr>0)&&!(all[j].dr>0))hit(all[i],all[j]);
  all.forEach(function(o){if(o.fall==null&&!(o.dr>0)&&out(o)){o.fall=0;if(o.me||o.dot){G.lives--;G.ev.push([o.me?'meoff':'dotoff',o.x,o.y]);if(G.lives<=0)G.over='lost';}else{var n=o.fat?3:1;if(G.t-(G.lt||-9)<.7)n++;G.lt=G.t;G.score+=n;G.ev.push(['off',o.x,o.y,n]);}}});
  G.w=G.w.filter(function(o){return!(o.fall>1);});[m,G.dot].forEach(function(o,i){if(o.fall>1.1){o.fall=null;o.x=CX+(i?70:-70);o.y=CY;o.vx=o.vy=0;o.dr=.4;}});};
 function mark(){var b=null,bs=-9;G.w.forEach(function(o){if(o.fall!=null||o.dr>0)return;var s=edge(o)*2-Math.hypot(o.x-G.me.x,o.y-G.me.y)/400-(o.fat?.8:0);if(s>bs){bs=s;b=o;}});return b;}
 await D.owngame({G:G,job:['Move the mouse to steer. Click to charge at a worm.','Arrow keys and the space bar work too. Stay on the tray.'],
  move:function(p){G.tx=p[0];G.ty=p[1];},down:function(p){G.tx=p[0];G.ty=p[1];G.dash();},key:function(k){if(k===' ')G.dash();},
  pilot:function(G,P,d){G.pt=(G.pt||0)-d;if(G.pt>0)return;G.pt=P.r*.5;var m=G.me,o=mark();if(edge(m)>.72){G.tx=CX;G.ty=CY;return;}if(!o){G.tx=CX;G.ty=CY;return;}var ox=o.x-CX,oy=o.y-CY,q=Math.hypot(ox,oy)||1,bx=o.x-ox/q*60,by=o.y-oy/q*40,al=(o.x-m.x)*ox+(o.y-m.y)*oy;if(al>0||Math.hypot(bx-m.x,by-m.y)<34){G.tx=o.x+rnd(-1,1)*P.e;G.ty=o.y+rnd(-1,1)*P.e;if(Math.hypot(o.x-m.x,o.y-m.y)<130&&Math.random()<P.s)G.dash();}else{G.tx=bx;G.ty=by;}},
  ev:function(e){if(e[0]==='bonk'){snd(150+rnd(0,60),.12,'square',Math.min(.12,e[3]/2600),70);G.bk=[e[1],e[2],.2];}if(e[0]==='dash')snd(260,.16,'sawtooth',.06,620);if(e[0]==='off'){snd(700,.35,'triangle',.12,160);pop(e[3]>1?'Cut off! +'+e[3]:'Cut off!',e[1],e[2],GRN);}if(e[0]==='meoff'){snd(320,.5,'sawtooth',.1,60);pop('You fell off!',e[1],e[2],RED);}if(e[0]==='dotoff'){snd(320,.5,'sawtooth',.1,60);pop('Dot is off! Help her!',e[1],e[2],RED);}if(e[0]==='tip'){snd(90,.9,'sawtooth',.12,60);pop('The tray is tipping!',CX,150,'#e67700');}if(e[0]==='land')snd(e[1]?90:200,.15,'sine',.12,60);},
  at:function(){var o=mark();return o?{at:[o.x,o.y-10],r:o.r+16,t:'Point at this worm. Click to charge and shove it off the edge.'}:{at:[G.me.x,G.me.y-20],r:44,t:'This is you. Stay in the middle until a worm lands.'};},
  bar:function(){return['Cut off: '+G.score,1-G.t/T,'#ffd8a8'];},
  draw:function(G,dt,t){D.sky('#d0bfff','#fff0f6','#ffd8a8',330);D.cloud(180,170,.8);D.cloud(1230,130,.9);D.hearts(G.lives,5,1216,82);x.save();x.translate(CX,CY);x.rotate(G.tv*.035);x.translate(-CX,-CY);
   Toy.sh(x,CX,364,RX*.8,14,.25);Toy.tube(x,[[CX,CY+60],[CX,362]],46,'#ff922b');x.fillStyle='#1971c2';x.beginPath();x.ellipse(CX,CY+20,RX+22,RY+16,0,0,7);x.fill();x.fillStyle='#339af0';x.beginPath();x.ellipse(CX,CY,RX+22,RY+14,0,0,7);x.fill();x.fillStyle='#e7f5ff';x.beginPath();x.ellipse(CX,CY,RX,RY,0,0,7);x.fill();x.strokeStyle='#a5d8ff';x.lineWidth=5;[.66,.33].forEach(function(k){x.beginPath();x.ellipse(CX,CY,RX*k,RY*k,0,0,7);x.stroke();});
   [G.me,G.dot].concat(G.w).sort(function(a,b){return a.y-b.y;}).forEach(function(o){var y=o.y+(o.fall!=null?o.fall*o.fall*330:0)-(o.dr>0?o.dr*500:0),k=o.fall!=null?Math.max(.1,1-o.fall*.7):1;if(y>420)return;Toy.sh(x,o.x,o.y+o.r*.5,o.r*1.1,o.r*.4,o.fall!=null?0:.22);
    if(o.me||o.dot){Toy.tube(x,[[o.x-o.r*.9,y+8],[o.x+o.r*.9,y+8]],20*k,o.me?'#ffd43b':'#69db7c');Pet(x,{x:o.x,y:y+12,r:o.r*k,col:COL[o.me?0:3],t:t,joy:o.fall==null&&o.me,sad:o.fall!=null||o.dot,look:[clamp(o.vx/200,-1,1),0]});tx(o.me?S.name:'Dot',o.x,y+30,15);}
    else{x.save();x.translate(o.x,y);if(o.vx<0)x.scale(-1,1);if(o.go>0)x.rotate(-.2);Bug(x,0,-6,o.r*1.15*k,'worm',t+o.x*.01,{});x.restore();if(o.ch<.4&&o.fall==null&&!(o.dr>0))big('!',o.x,y-o.r*2.1,26,RED);}});x.restore();
   if(G.bk&&(G.bk[2]-=dt)>0){x.strokeStyle='#ffd43b';x.lineWidth=5;for(var i=0;i<8;i++){var a=i*.785,r=18+(.2-G.bk[2])*130;x.beginPath();x.moveTo(G.bk[0]+Math.cos(a)*r,G.bk[1]+Math.sin(a)*r);x.lineTo(G.bk[0]+Math.cos(a)*(r+12),G.bk[1]+Math.sin(a)*(r+12));x.stroke();}}
   if(G.over)big(G.over==='time'?'You held the tray!':'The worms have the tray!',CX,170,42,G.over==='time'?GRN:RED);}});
 return G.score;},function(n){return'You shoved off '+n+(n===1?' worm.':' worms.')+' Off the network, a worm cannot spread.';});};

/* ---- climb: pads need the right badge (levels of access). The worms come up behind her. ---- */
var LV=[null,{n:'Visitor',c:'#ffd43b',d:'#e67700'},{n:'Staff',c:'#51cf66',d:'#2b8a3e'},{n:'Boss',c:'#9775fa',d:'#5f3dc4'}];
function badge(a,b,k,n){x.save();x.translate(a,b);x.scale(k,k);Toy.box(x,-17,-12,34,26,6,LV[n].c);x.fillStyle='#fff';x.beginPath();x.arc(-7,1,5,0,7);x.fill();x.fillRect(2,-4,11,3);x.fillRect(2,2,11,3);x.restore();}
XP.climb=function(){return D.xgo('climb','Climb the tower! The worms are coming up.',['Land on pads that match your badge. A better badge opens more pads.','They climb faster now. Grab a better badge early.'],async function(l){
 var X0=390,X1=1010,G={t:0,x:700,y:60,vy:560,to:700,score:0,top:0,cam:0,w:-240,lives:4,b:1,bt:0,p:[],it:[],spy:null,sp:9,ev:[],f:1},gen=0,n=0;
 function add(y,lv,x0){G.p.push({x:x0==null?rnd(X0+70,X1-70):x0,y:y,l:lv,w:lv===1?62-Math.min(16,y/500):58,mv:y>1500&&lv===1&&n%4===0?rnd(40,80):0,ph:rnd(0,6)});}
 add(0,1,700);function grow(){while(gen<G.cam+700){n++;gen+=Math.min(128,92+gen/110);add(gen,1);if(n%3===0)add(gen+rnd(-24,24),n%2?2:3);if(n===3)G.it.push({x:rnd(X0+80,X1-80),y:gen+60,b:2});else if(n%5===0)G.it.push({x:rnd(X0+80,X1-80),y:gen+58,b:Math.random()<(n<12?.12:.45)?3:2});}
  for(var i=0;i<G.p.length;i++)for(var j=0;j<i;j++){var a=G.p[i],b=G.p[j];if(a.l>1&&b.l===1&&Math.abs(a.y-b.y)<34&&Math.abs(a.x-b.x)<130)a.x=b.x>700?b.x-190:b.x+190;}
  G.p=G.p.filter(function(q){return q.y>G.cam-120;});G.it=G.it.filter(function(q){return!q.got&&q.y>G.cam-60;});}
 G.step=function(d){G.t+=d;grow();var k=D.keys(),v=(k.ArrowRight?1:0)-(k.ArrowLeft?1:0);if(v)G.to=clamp(G.x+v*150,X0+20,X1-20);G.x+=clamp((G.to-G.x)*9,-560,560)*d;var py=G.y;G.vy-=980*d;G.y+=G.vy*d;
  G.p.forEach(function(q){if(q.mv)q.x=clamp(q.x+Math.sin(G.t*1.6+q.ph)*q.mv*d,X0+60,X1-60);if(G.vy<0&&py>=q.y&&G.y<q.y&&Math.abs(G.x-q.x)<q.w+10){if(q.l>G.b){if(!q.no){q.no=.8;G.ev.push(['no',q.x,q.y,q.l]);}return;}G.y=q.y;G.vy=q.l===1?545:q.l===2?760:1000;q.b=.2;G.ev.push(['jump',q.x,q.y,q.l]);}if(q.no>0)q.no-=d;if(q.b>0)q.b-=d;});
  G.it.forEach(function(q){if(Math.hypot(q.x-G.x,q.y-G.y-26)<48){q.got=1;var up=q.b>=G.b;G.b=Math.max(G.b,q.b);G.bt=10;if(up)G.ev.push(['badge',G.b]);}});
  G.sp-=d;if(G.sp<=0&&!G.spy&&G.b>1){G.spy={x:G.x<700?X1+60:X0-60,y:G.y+90,v:G.x<700?-1:1};G.sp=rnd(6,9);G.ev.push(['spy']);}
  if(G.spy){var s=G.spy;s.x+=s.v*(230+18*l)*d;s.y+=clamp(G.y+30-s.y,-70,70)*d;if(!s.has&&Math.hypot(s.x-G.x,s.y-G.y-24)<42){s.has=G.b;s.v*=1.6;if(G.b>1){G.ev.push(['stole',G.b]);G.b=1;}}if(s.x<X0-90||s.x>X1+90)G.spy=null;}
  G.cam=Math.max(G.cam,G.y-175);G.top=Math.max(G.top,G.y);G.score=Math.floor(G.top/20);G.w=Math.max(G.w+(76+5*l+G.t*2.1)*d,G.cam-42);
  if(G.y<G.w-34){G.lives--;G.ev.push(['bite']);if(G.lives<=0){G.over='lost';return;}G.vy=930;G.y=G.w+5;add(G.w+60,1,Math.max(X0+70,Math.min(X1-70,G.x)));}};
 function sy(y){return 330-(y-G.cam);}
 function goal(){var b=null,bs=-1e9,h=G.y+Math.max(0,G.vy)*Math.max(0,G.vy)/1960;G.p.forEach(function(q){if(q.l>G.b||q.y>h-8||q.y<G.cam-90)return;var tt=(G.vy+Math.sqrt(Math.max(0,G.vy*G.vy+1960*(G.y-q.y))))/980;if(Math.abs(q.x-G.x)>tt*500+40)return;var s=q.y+(q.l-1)*170;if(s>bs){bs=s;b=q;}});return b;}
 await D.owngame({G:G,job:['Steer with your mouse. Land on yellow pads first.','Arrow keys work too. Grab green and purple badges to use more pads.'],
  move:function(p){G.to=clamp(p[0],X0+20,X1-20);},
  pilot:function(G,P,d){G.pt=(G.pt||0)-d;if(G.pt>0)return;G.pt=P.r*.45;var q=goal();if(!q)return;var u=q.x;if(G.vy>60&&Math.random()<P.s)G.it.forEach(function(i){if(i.b>G.b&&Math.abs(i.y-G.y-90)<120&&Math.abs(i.x-G.x)<240)u=i.x;});G.to=clamp(u+rnd(-1,1)*P.e*2.2,X0+20,X1-20);},
  ev:function(e){if(e[0]==='jump')snd(e[3]===1?330:e[3]===2?440:560,.18,'sine',.1,e[3]===1?620:e[3]===2?980:1500);if(e[0]==='no'){snd(130,.2,'square',.08,90);pop('Needs a '+LV[e[3]].n+' badge',e[1],sy(e[2])-18,RED);}if(e[0]==='badge'){fan();pop(LV[e[1]].n+' badge!',G.x,sy(G.y)-90,LV[e[1]].d);}if(e[0]==='spy')pop('Thief!',700,130,RED);if(e[0]==='stole'){snd(400,.5,'sawtooth',.1,90);pop('He took your '+LV[e[1]].n+' badge!',700,150,RED);}if(e[0]==='bite'){snd(110,.4,'sawtooth',.14,50);pop('The worms got a nibble!',G.x,250,RED);}},
  at:function(){var q=goal();return q?{at:[q.x,sy(q.y)],r:52,t:'Steer over here. Your badge opens this pad.'}:{at:[G.x,sy(G.y)-26],r:44,t:'Move the mouse left or right to find a pad.'};},
  bar:function(){return['Height: '+G.score+' m',clamp((G.y-G.w)/420,0,1),G.y-G.w<150?'#ffa8a8':'#b2f2bb'];},
  draw:function(G,dt,t){D.sky('#74c0fc','#e7f5ff');var o=G.cam*.25%420;D.cloud(200,120+o,1);D.cloud(1190,o-60,1.1);D.cloud(150,o-190,.9);D.cloud(1230,280+o,.8);
   x.fillStyle='#ffe8cc';x.fillRect(X0-24,0,X1-X0+48,379);x.save();x.beginPath();x.rect(X0-24,0,X1-X0+48,379);x.clip();x.fillStyle='#ffd8a8';for(var r=-1;r<9;r++)for(var c=0;c<8;c++)x.fillRect(X0-20+c*84+(((r-Math.floor(G.cam/52))%2+2)%2)*40,r*52+G.cam%52,78,46);x.restore();Toy.box(x,X0-44,-20,30,430,8,'#ff8787');Toy.box(x,X1+14,-20,30,430,8,'#ff8787');
   G.p.forEach(function(q){var y=sy(q.y)+(q.b>0?7:0);if(y<-30||y>400)return;var ok=q.l<=G.b;x.globalAlpha=ok?1:.55;Toy.box(x,q.x-q.w,y,q.w*2,17,8,LV[q.l].c);x.globalAlpha=1;if(q.l>1)tx(ok?LV[q.l].n:LV[q.l].n+' only',q.x,y+9,13,ok?'#fff':INK);});
   G.it.forEach(function(q){if(!q.got)badge(q.x,sy(q.y)+Math.sin(t*4)*4,1.35,q.b);});
   Pet(x,{x:G.x,y:sy(G.y),r:25,col:COL[0],t:t,joy:G.vy>0,look:[clamp((G.to-G.x)/90,-1,1),G.vy>0?-.6:.6]});badge(G.x+4,sy(G.y)-9,.62,G.b);
   if(G.spy){var s=G.spy,yy=sy(s.y);Toy.ball(x,s.x,yy,24,21,'#495057');x.fillStyle='#fff';x.fillRect(s.x-15,yy-9,30,10);x.fillStyle=INK;x.beginPath();x.arc(s.x-6+s.v*2,yy-4,3.5,0,7);x.arc(s.x+7+s.v*2,yy-4,3.5,0,7);x.fill();x.strokeStyle='#868e96';x.lineWidth=5;x.beginPath();x.moveTo(s.x-26,yy-28-Math.sin(t*50)*3);x.lineTo(s.x+26,yy-28+Math.sin(t*50)*3);x.stroke();if(s.has>1)badge(s.x,yy+30,1,s.has);}
   var wy=sy(G.w);if(wy<420){x.fillStyle='#d6336c';x.fillRect(X0-14,wy+16,X1-X0+28,400);for(var i=0;i<9;i++)Bug(x,X0+36+i*70,wy+10+Math.sin(t*5+i)*7,27,'worm',t+i,{});}
   D.hearts(G.lives,4,1212,82);panel(1110,240,226,84);tx('Your badge',1223,260,16);badge(1150,296,1.2,G.b);tx(LV[G.b].n,1240,297,22,LV[G.b].d);
   if(G.over)big('The worms got you!',700,190,42,RED);}});
 return G.score;},function(n){return'You climbed '+n+' metres. A Boss badge opens the most. That is why thieves want it.';});};

/* ---- pipe: one button. Push off in the gold strip, spin in the air, land on her feet. ---- */
function panel(a,b,w,h){x.save();x.shadowColor='rgba(30,30,70,.22)';x.shadowBlur=14;x.shadowOffsetY=6;x.fillStyle='#fff';x.beginPath();x.roundRect(a,b,w,h,16);x.fill();x.restore();}
XP.pipe=function(){return D.xgo('pipe','Eight ill neighbours need a laugh. Do your tricks!',['Keep them laughing! If nobody laughs, you lose a heart.','They are harder to please now. Go for two spins.'],async function(l){
 var L=300,Rr=1090,FL=352,RA=112,GR=250,T=60,ARC=RA*Math.PI/2,FLAT=Rr-L-2*RA,LEN=ARC*2+FLAT,G={t:0,s:ARC+40,v:300,air:0,a:0,sp:0,turn:0,score:0,ok:0,fell:0,lives:3,ev:[],hold:0,down:0,row:0,mood:1};
 var names=(S.words||[]).map(function(q){return q.w;});if(!names.length)names=['spin'];
 function at(s){var u;if(s<ARC){u=s/RA;return[L+RA-Math.cos(u)*RA,FL-RA+Math.sin(u)*RA,Math.PI/2-u];}if(s>ARC+FLAT){u=(s-ARC-FLAT)/RA;return[Rr-RA+Math.sin(u)*RA,FL-RA+Math.cos(u)*RA,-u];}return[L+RA+s-ARC,FL,0];}
 var SW=Math.max(45,85-10*l);G.at=at;G.mid=function(){return Math.abs(G.s-ARC-FLAT/2)<SW;};
 G.press=function(){G.hold=1;if(G.air||G.down>0)return;if(G.mid()&&!G.pu){G.pu=1;var q=1-Math.abs(G.s-ARC-FLAT/2)/SW,b=42+70*q;G.v+=Math.sign(G.v)*b;G.v=clamp(G.v,-440,440);G.ev.push(['push',q]);}else if(!G.mid()&&G.s>ARC&&G.s<ARC+FLAT&&!G.pu){G.pu=1;G.v*=.86;G.ev.push(['early']);}};
 G.step=function(d){G.t+=d;if(G.t>=T){G.over='time';return;}G.mood-=d/Math.max(8,13-1.3*l);if(G.mood<=0){G.mood=1;G.ok=Math.max(0,G.ok-1);G.row=0;G.lives--;G.ev.push(['sad']);if(G.lives<=0){G.over='lost';return;}}if(G.down>0){G.down-=d;return;}
  if(G.air){G.vy+=GR*d;G.y+=G.vy*d;var sd=G.air<0?1:-1;if(G.hold){G.sp=Math.min(7.6+.3*l,G.sp+22*d);}else G.sp*=Math.pow(.004,d);G.a+=G.sp*d;while(G.a-G.turn*6.283>5.4){G.turn++;G.ev.push(['turn',G.turn,G.x,G.y]);}
   if(G.y>=FL-RA&&G.vy>0){var off=((G.a+Math.PI)%6.283+6.283)%6.283-Math.PI,good=Math.abs(off)<Math.max(.65,.95-.08*l);G.s=G.air<0?0:LEN;G.v=(G.air<0?1:-1)*Math.min(G.vy,330);var air=G.air;G.air=0;
    if(good){if(G.turn){G.mood=1;var p=G.turn*G.turn*10+(Math.abs(off)<.3?10:0);G.row++;p+=5*(G.row-1);G.score+=p;G.ok=Math.min(8,G.ok+G.turn);G.ev.push(['land',p,Math.abs(off)<.3,G.turn,air]);}else{G.row=0;G.ev.push(['flat',air]);}}
    else{G.row=0;G.lives--;G.down=.9;G.v=(air<0?1:-1)*250;G.ev.push(['crash',air]);if(G.lives<=0)G.over='lost';}G.a=0;}return;}
  var th=at(G.s)[2];G.v+=Math.sin(th)*GR*d;G.v*=Math.pow(.955,d);G.s+=G.v*d;if(!G.mid()&&(G.s<ARC||G.s>ARC+FLAT))G.pu=0;
  if(Math.abs(G.v)<120&&G.s>ARC&&G.s<ARC+FLAT)G.v+=Math.sign(G.v||1)*200*d;
  if(G.s<0||G.s>LEN){var e=G.s<0?-1:1;G.air=e;G.vy=-Math.abs(G.v);G.y=FL-RA;G.x=e<0?L:Rr;G.a=0;G.sp=0;G.turn=0;G.ev.push(['up',e]);}};
 G.left=function(){return(-G.vy+Math.sqrt(Math.max(0,G.vy*G.vy+2*GR*(FL-RA-G.y))))/GR;};
 await D.owngame({G:G,job:['Click or press space when '+S.name+' is in the gold strip to speed up.','In the air, hold to spin. Let go before you land.'],
  down:function(){G.press();},up:function(G){G.hold=0;},key:function(k){if(k===' ')G.press();},keyup:function(k,G){if(k===' ')G.hold=0;},
  pilot:function(G,P){if(!G.air){G.hold=0;G.pl=null;if(G.mid()&&!G.pu){if(G.aim==null)G.aim=rnd(-1,1)*P.e*4;if((G.s-ARC-FLAT/2-G.aim)*Math.sign(G.v)>-6){G.aim=null;if(Math.random()<P.s)G.press();else G.pu=1;}}return;}if(G.pl==null){var tl=G.left()-.45;G.pl=Math.max(0,Math.floor(tl*(7.4)/6.283));G.er=rnd(-1,1)*P.e*.045;}G.hold=G.pl>0&&G.a+G.sp*.18<G.pl*6.283+G.er;},
  ev:function(e){if(e[0]==='push'){snd(300,.2,'triangle',.12,500+e[1]*500);pop(e[1]>.7?'Perfect push!':'Push!',683,322,'#e67700');}if(e[0]==='sad'){snd(300,.6,'triangle',.12,110);pop('Nobody laughed. One is ill again!',683,262,RED);}if(e[0]==='early')pop('Too early!',G.at(G.s)[0],270,RED);if(e[0]==='up')snd(420,.5,'sine',.06,760);if(e[0]==='turn'){snd(520+e[1]*140,.16,'square',.06,760+e[1]*140);pop(names[(e[1]-1+G.row)%names.length]+'!',e[2]+(e[2]<683?120:-120),clamp(e[3],130,300),'#7048e8');}if(e[0]==='land'){fan();pop((e[2]?'Perfect landing! +':'Landed! +')+e[1],683,335,GRN);}if(e[0]==='crash'){snd(120,.5,'sawtooth',.14,40);pop('Splat!',e[1]<0?470:900,270,RED);}},
  at:function(){if(G.down>0)return{at:[G.at(G.s)[0],300],r:50,t:'Up you get. Next, click when '+S.name+' is in the gold strip.'};if(G.air){var u=G.left();return{at:[G.x,G.y-10],r:56,t:G.hold?(u<.55?'Let go of the mouse button now. '+S.name+' is about to land.':'Let go of the mouse button when '+S.name+' is nearly the right way up.'):u>1.1?'Hold the mouse button now to spin.':'Do not spin now. '+S.name+' is about to land.'};}return{at:[683,340],r:60,t:'Click when '+S.name+' is inside this gold strip.'};},
  bar:function(){return['Points: '+G.score,1-G.t/T,'#d0bfff'];},
  draw:function(G,dt,t){D.sky('#99e9f2','#fff9db','#ffc9c9',356);D.hearts(G.lives,3,1210,82);
   panel(410,104,546,102);x.fillStyle='#e9ecef';x.beginPath();x.roundRect(430,192,506,8,4);x.fill();x.fillStyle=G.mood>.35?'#40c057':'#fa5252';x.beginPath();x.roundRect(430,192,Math.max(8,506*G.mood),8,4);x.fill();if(G.mood<.35)tx('Make them laugh, quick!',683,224,20,RED);for(var i=0;i<8;i++){var up=i<G.ok;Pet(x,{x:452+i*66,y:180-(up?Math.abs(Math.sin(t*7+i))*10:0),r:21,col:COL[(i+1)%COL.length],t:t+i,ill:up?0:1,sad:!up,joy:up});}
   x.fillStyle='#4263eb';x.beginPath();x.moveTo(L-70,379);x.lineTo(L-70,FL-RA+4);x.lineTo(L,FL-RA+4);for(var s=0;s<=LEN;s+=8){var p=at(s);x.lineTo(p[0],p[1]+4);}x.lineTo(Rr+70,FL-RA+4);x.lineTo(Rr+70,379);x.fill();x.strokeStyle='#dbe4ff';x.lineWidth=8;x.lineJoin='round';x.beginPath();for(s=0;s<=LEN;s+=6){p=at(s);s?x.lineTo(p[0],p[1]+4):x.moveTo(p[0],p[1]+4);}x.stroke();Toy.box(x,L-76,FL-RA-6,78,14,6,'#ff8787');Toy.box(x,Rr-2,FL-RA-6,78,14,6,'#ff8787');
   x.fillStyle=G.mid()&&!G.air?'#ffe066':'#fab005';x.beginPath();x.roundRect(L+RA+FLAT/2-SW,FL-2,2*SW,13,6);x.fill();Pet(x,{x:Rr+40,y:FL-RA-6,r:26,col:COL[3],t:t,joy:G.row>0});
   var X,Y,A;if(G.air){X=G.x+(G.air<0?-1:1)*-24;Y=G.y;A=(G.air<0?1:-1)*(Math.PI/2)-(G.air<0?-1:1)*G.a;if(1){A=(G.air<0?Math.PI/2:-Math.PI/2)+(G.air<0?1:-1)*G.a;}}else{p=at(G.s);X=p[0]+Math.sin(p[2])*4;Y=p[1];A=p[2];if(G.down>0)A+=1.9;}
   x.save();x.translate(X,Y);if(G.air){x.translate(0,0);}x.rotate(A);if(G.air)x.translate(0,24);Toy.tube(x,[[-27,-6],[27,-6]],8,'#ffd43b');Toy.ball(x,-15,-2,5,5,INK);Toy.ball(x,15,-2,5,5,INK);Pet(x,{x:0,y:-8,r:24,col:COL[0],t:t,joy:G.down<=0,sad:G.down>0});x.restore();
   if(G.row>1)big(G.row+' in a row!',683,232,22,'#7048e8');if(G.over)big(G.ok>=8?'All eight are laughing!':G.over==='time'?'Time is up!':'Out of hearts!',683,250,40,G.ok>=8?GRN:RED);}});
 return G.score;},function(n){return'Your tricks scored '+n+' points.';});};
})();
