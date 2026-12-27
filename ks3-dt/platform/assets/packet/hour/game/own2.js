/* More to try, part 2: The tightrope */
(function(){'use strict';var R=Room,J=J1,XP=J.XP,D=window.D1,rnd=D.rnd,clamp=D.clamp,SNOW=D.back('land',{a:'#c9d9f2',b:'#ffffff',sun:[1180,70,30,'#fff4c9'],mc:'#93a9cf',m:[[90,170,200],[430,206,150],[760,176,210],[1180,196,200]],sea:'#b9d3ea',g:'#eaf1fa',g2:'#ffffff'}),DUSK=D.back('land',{a:'#c8b6e6',b:'#ffe3cf',sun:[250,120,30,'#fffbe8'],mc:'#8c84b8',m:[[40,150,190],[300,206,150],[1080,206,170],[1330,140,220]],sea:'#7fa9cf',g:'#7fae86',g2:'#9fc79f',more:function(c){[['#9be3c0',60],['#c5f0b4',96]].forEach(function(q,k){c.globalAlpha=.55;c.strokeStyle=q[0];c.lineWidth=26;c.beginPath();for(var x=0;x<=1366;x+=20)c[x?'lineTo':'moveTo'](x,q[1]+Math.sin(x*.008+k)*18+Math.sin(x*.021)*7);c.stroke();c.globalAlpha=1;});}}),HILL=D.back('hill',{a:'#ffd9a0',b:'#fff6e0',sun:[683,210,60,'#fffbe6'],mc:'#d9a88a',m:[[60,200,190],[420,170,230],[980,176,240],[1330,206,170]]});
function shake(c,g,dt){if(g.shk>0){g.shk-=dt;c.translate(rnd(-5,5)*g.shk*2,rnd(-4,4)*g.shk*2);}}
var IT=['cake','sheep','goose','balloons','chair','flowers','table','tub'],SZ={cake:.62,flowers:.44,balloons:.5,chair:.52,goose:.6,sheep:.52,table:.36,tub:.4};

/* 5. The tightrope: carry the cake along a cable, and stay up */
function Rope(l){var g={t:0,T:62,ev:[],m:0,a:0,w:0,falls:0,over:null,down:0,gs:[],gust:0,gw:null,shk:0,air:0,safe:0},next=3,ng=6,L=Math.min(3,l);
 g.step=function(dt){g.t+=dt;if(g.t>=g.T){g.over='time';return;}
  if(g.down>0){g.down-=dt;g.air+=dt;if(g.down<=0){if(g.falls>=3){g.over='fell';return;}g.a=0;g.w=0;g.gs=[];g.gust=0;g.gw=null;g.m=Math.floor(g.m/20)*20;g.air=0;g.safe=1.2;next=g.t+3;ng=g.t+5;g.ev.push(['up']);}return;}
  if(g.t>next){next=g.t+rnd(4.2,6.2)-L*.6;g.gs.push({s:Math.random()<.5?-1:1,t:-1.1,stay:rnd(2.4,3.6)});}
  if(g.t>ng){ng=g.t+rnd(6,8.5)-L*.8;g.gw={s:Math.random()<.5?-1:1,t:-1};}
  var f=0;g.gs=g.gs.filter(function(q){var b=q.t<0;q.t+=dt;if(b&&q.t>=0)g.ev.push(['honk',q]);if(q.t>=0&&q.t<q.stay)f+=q.s*(.95+.14*L);return q.t<q.stay+1;});
  g.gust=0;if(g.gw){var c=g.gw;b=c.t<0;c.t+=dt;if(b&&c.t>=0)g.ev.push(['gust',c]);if(c.t>=0)g.gust=c.s*(1.35+.2*L);if(c.t>.8)g.gw=null;f+=g.gust;}var b;
  var u=(J.KEY('ArrowLeft')||g.l?-1:0)+(J.KEY('ArrowRight')||g.r?1:0);g.u=u;g.safe-=dt;if(g.safe>0)f=0;
  g.w+=(g.a*2.1+f+u*2.7)*dt;g.w*=1-.55*dt;g.a+=g.w*dt;var o=g.m;g.m+=(2.6+.3*L)*clamp(1.25-Math.abs(g.a)*1.5,.15,1)*dt;if(Math.floor(g.m/20)>Math.floor(o/20))g.ev.push(['pole',Math.floor(g.m/20)*20]);
  if(Math.abs(g.a)>.95){g.falls++;g.down=2.1;g.shk=.5;g.ev.push(['fall']);}};
 return g;}
XP.rope=function(){return J.xgo('rope','The tightrope',function(){return['Barry is walking the cable with the cake on his head.','Heavier geese and stronger wind.','The geese have brought their friends.','Nobody has ever got far tonight.'][Math.min(3,J.lvl('rope'))];},async function(l){var g=Rope(l),P=D.pops();
 await J.owngame({G:g,job:['Hold the left or right arrow key to keep Barry upright.','A goose or the wind tips him. Lean the other way.'],linger:1.6,
  bar:function(){return['Nan is '+Math.max(0,Math.ceil(g.T-g.t))+' seconds away',1-g.t/g.T,'#d1495b'];},
  ev:function(e){if(e[0]==='honk'){J.snd('pop');P.add('HONK!',683+e[1].s*190,130,'#c77700');}if(e[0]==='gust')J.snd('click');if(e[0]==='fall'){J.snd('boom');P.add('SPLASH!',683,330,'#1c7ed6');}if(e[0]==='pole'){J.snd('ta');P.add(e[1]+' metres! Safe from here.',683,120);}if(e[0]==='up')J.snd('pop');},
  pilot:function(){if(g.t<(g.p||0))return;g.p=g.t+PILOT.r*.42;var z=g.a+g.w*.5+rnd(-1,1)*PILOT.r*.16;g.l=z>.05;g.r=z<-.05;},
  avoid:function(){return[[500,110,366,240,8]];},
  at:function(){if(g.down>0)return{t:g.falls>=3?'That was the last fall. See how far he got.':'Splash! Wait. He starts again from the last pole.'};var z=g.a+g.w*.4,q=g.gs.filter(function(v){return v.t<0;})[0];if(Math.abs(z)<.1&&q){var e=Math.min(1,-q.t/1.1);return{at:[clamp(683+q.s*(190+e*480),60,1306),250-e*130],r:44,t:'Look at the goose on the '+(q.s<0?'left. Get ready to hold the right arrow key.':'right. Get ready to hold the left arrow key.')};}return{at:[683,236],r:70,t:Math.abs(z)<.08?'If he tips left, hold the right arrow. If he tips right, hold the left arrow.':z>0?'He is tipping right. Hold the left arrow key.':'He is tipping left. Hold the right arrow key.'};},
  draw:function(c,G,dt,T){c.save();shake(c,g,dt);var i,VX=683,VY=170;D.put(c,DUSK);D.bx(c,0,262,1366,120,'#4f9fb0');D.pg(c,[[0,380],[0,300],[520,262],[846,262],[1366,300],[1366,380]],'#86b35a');D.pg(c,[[430,380],[640,262],[726,262],[936,380]],'#5fb3c4');
   for(i=9;i>=1;i--){var z=i*10-(g.m%10)+1.5,k=13/z;if(k>2.4)continue;var id=Math.floor(g.m/10)+i,sx=id%2?1:-1,a=VX+sx*(250+id*37%130)*k,b=262+66*k;if(id%3)D.cot(c,a,b,k*.95,['#fffdf5','#e9c46a','#f4a6a0'][id%3],['#a23b4a','#30638e','#2a7d4f'][id%3]);else D.tree(c,a,b,k*1.1);}
   for(i=5;i>=0;i--){z=i*20-(g.m%20)+2.2;k=9/z;if(z<2.4||k>3.4)continue;D.bx(c,VX-60*k,VY+30*k,8*k,170*k,'#7a5236');D.bx(c,VX+52*k,VY+30*k,8*k,170*k,'#7a5236');D.bx(c,VX-66*k,VY+27*k,132*k,8*k,'#8f6243',3);if(k>.45)D.tx(c,(Math.floor(g.m/20)+i)*20+' m',VX+92*k,VY+22*k,clamp(16*k,8,30),'#17324a','center','#fffdf5');}
   D.pg(c,[[VX-1.5,VY+22],[VX+1.5,VY+22],[VX+9,380],[VX-9,380]],'#17324a');D.pg(c,[[VX-.5,VY+22],[VX+.5,VY+22],[VX+3,380],[VX-3,380]],'#f2a900');
   if(g.down>0){var f=g.air,fy=318+f*f*210;if(fy<460){c.save();c.translate(VX+Math.sign(g.a)*f*130,fy);c.rotate(g.a+Math.sign(g.a)*f*3);R.drawBarry(c,0,0,.95,{dir:1,arm:1,face:1});c.restore();}else{D.el(c,VX+Math.sign(g.a)*150,372,90,20,'#d7f0f5');if(f<2)D.tx(c,'Brrr!',VX+Math.sign(g.a)*150,336,28,'#17324a','center','#fffdf5');}}
   else{c.save();c.translate(VX,338);c.rotate(g.a*.75);R.drawBarry(c,0,0,.95,{dir:1,walk:T*2,arm:1,face:Math.abs(g.a)>.45?1:0});R.drawAt(c,'cake',{x:0,y:-172,s:.5});D.ln(c,-230,-86,230,-86,7,'#7a5236');D.ln(c,-230,-86,-206,-86,9,'#d1495b');D.ln(c,206,-86,230,-86,9,'#d1495b');
    g.gs.forEach(function(q){if(q.t<0||q.t>=q.stay)return;R.drawAt(c,'goose',{x:q.s*190,y:-88,s:.72});});c.restore();
    g.gs.forEach(function(q){var e;if(q.t<0){e=-q.t/1.1;R.drawAt(c,'goose',{x:VX+q.s*(190+e*480),y:250-e*130,s:.72});D.tx(c,'!',VX+q.s*(190+e*480),150-e*40,32,'#c62f3b','center','#fffdf5');}else if(q.t>=q.stay){e=q.t-q.stay;R.drawAt(c,'goose',{x:VX+q.s*(190+e*500),y:250-e*220,s:.72});}});}
   if(g.gw){for(i=0;i<9;i++){var y=110+i*24,s=g.gw.s,q=((T*900+i*211)%1500)-60,x=s>0?q:1366-q;c.globalAlpha=g.gw.t<0?.35:.85;D.ln(c,x,y,x-s*90,y,4,'#fffdf5');}c.globalAlpha=1;D.tx(c,g.gw.s>0?'Wind \u2192':'\u2190 Wind',g.gw.s>0?250:1116,190,30,'#17324a','center','#fffdf5');}
   for(i=0;i<3;i++)D.tx(c,'\u2665',1240+i*34,354,30,i<3-g.falls?'#d1495b':'#7f9c66','center','#fffdf5');D.tx(c,Math.floor(g.m)+(Math.floor(g.m)===1?' metre':' metres'),1080,354,24,'#17324a','center','#fffdf5');P.draw(c,dt);if(g.over)D.tx(c,g.over==='time'?'Nan is at the door!':'He is too wet to go on!',683,150,44,'#c62f3b','center','#fffdf5');c.restore();}});return g.m;},
 function(n){return'Barry carried the cake '+n+' metres.';});};

})();
