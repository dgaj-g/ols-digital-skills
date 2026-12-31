/* own4.js: one small game: fence (box the worms in). Uses own1.js (window.D2). */
(function(){
var D=window.D2,rnd=D.rnd,clamp=D.clamp,tx=D.tx,pop=D.pop,XP=window.XP,RED='#c92a2a',GRN='#2b8a3e',INK='#1b2a41';
function fan(){[523,659,784].forEach(function(f,i){setTimeout(function(){snd(f,.2,'triangle',.1);},i*90);});}
function big(s,a,b,n,c){x.font='900 '+n+'px Nunito,Arial';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=n*.26;x.strokeStyle='#fff';x.strokeText(s,a,b);x.fillStyle=c||INK;x.fillText(s,a,b);}

/* ---- fence: lay a rope across the floor. Whatever the worms are cut off from is safe. ---- */
XP.fence=function(){return D.xgo('fence','Fence the worms in before they reach your friends!',['Walk out, loop round, and come back to the mats.','More worms this time. Take smaller bites of floor.'],async function(l){
 var C=10,GW=100,GH=27,X0=200,Y0=94,T=75,MAT=['#ffc9c9','#ffd8a8','#ffec99','#b2f2bb','#99e9f2','#bac8ff','#eebefa'];
 var G={t:0,T:T,score:0,lives:5,ev:[],w:[],g:null,room:0,saved:0,got:0,cov:0,tr:[],dir:[0,0],acc:0,wait:0,hurt:0,to:[700,230]};
 /* every room has its own islands of mats, and its own floor */
 var ISL=[[],[[28,11,7,5],[65,11,7,5]],[[46,7,8,13]],[[18,8,5,4],[38,15,5,4],[58,8,5,4],[78,15,5,4]],[[24,12,52,3]]],FLR=[['#f8f0e3','#eadfcb'],['#e6fcf5','#c3ecdf'],['#fff4e6','#f5dcc0'],['#e7f5ff','#c5dff2'],['#fff0f6','#f3cfe0']];
 function at(a,b){return a<0||b<0||a>=GW||b>=GH?1:G.g[b*GW+a];}
 function cell(px,py){return[Math.floor((px-X0)/C),Math.floor((py-Y0)/C)];}
 function room(){G.room++;G.g=new Uint8Array(GW*GH);for(var b=0;b<GH;b++)for(var a=0;a<GW;a++)if(a<2||b<2||a>=GW-2||b>=GH-2)G.g[b*GW+a]=1;(ISL[(G.room-1+l)%ISL.length]).forEach(function(o){for(var b=o[1];b<o[1]+o[3];b++)for(var a=o[0];a<o[0]+o[2];a++)G.g[b*GW+a]=1;});G.base=0;for(b=0;b<G.g.length;b++)G.base+=G.g[b];G.tr=[];G.me=[50,GH-1];G.sf=[50,GH-1];G.dir=[0,0];G.w=[];
  for(var i=0;i<Math.min(5,1+G.room+(l>2?1:0));i++)worm();pal();cover();}
 function worm(){for(var k=0;k<60;k++){var a=Math.floor(rnd(8,GW-8)),b=Math.floor(rnd(4,12));if(at(a,b)===0){var an=rnd(.5,1)*(Math.random()<.5?1:-1)+(Math.random()<.5?Math.PI:0),v=62+5*l+4*G.room;G.w.push({x:X0+a*C+5,y:Y0+b*C+5,vx:Math.cos(an)*v,vy:Math.sin(an)*v,n:rnd(0,6)});return;}}}
 function pal(){for(var k=0;k<80;k++){var a=Math.floor(rnd(12,GW-12)),b=Math.floor(rnd(8,GH-7));if(at(a,b)===0){G.pal={x:X0+a*C+5,y:Y0+b*C+5,c:G.saved%8===0?3:1+(G.saved*3)%9,an:rnd(0,6),ill:0,new:1};return;}}G.pal=null;}
 function cover(){var n=0;for(var i=0;i<G.g.length;i++)if(G.g[i]===1)n++;var e=G.base;G.cov=clamp((n-e)/(GW*GH-e),0,1);}
 function shut(){var q=G.tr.length;G.tr.forEach(function(p){G.g[p[1]*GW+p[0]]=1;});G.tr=[];var seen=new Uint8Array(GW*GH),fill=0,box=0,pals=0,open=[],i;
  for(i=0;i<G.g.length;i++){if(G.g[i]||seen[i])continue;var st=[i],c=[];seen[i]=1;while(st.length){var k=st.pop();c.push(k);[k-1,k+1,k-GW,k+GW].forEach(function(m){if(!G.g[m]&&!seen[m]){seen[m]=1;st.push(m);}});}open.push(c);}
  open.sort(function(a,b){return b.length-a.length;});
  open.forEach(function(c,n){var set=new Uint8Array(GW*GH);c.forEach(function(k){set[k]=1;});var inn=function(o){var p=cell(o.x,o.y);return set[p[1]*GW+p[0]];},ws=G.w.filter(inn),p=G.pal&&inn(G.pal);
   if(!ws.length||(n>0&&c.length<230&&!p)){c.forEach(function(k){G.g[k]=1;});fill+=c.length;if(ws.length){box+=ws.length;ws.forEach(function(w){G.ev.push(['box',w.x,w.y]);});G.w=G.w.filter(function(w){return ws.indexOf(w)<0;});}if(p){pals++;G.ev.push(['pal',G.pal.x,G.pal.y,G.pal.c]);G.pal=null;G.wait=2.2;}}});
  cover();G.saved+=pals;G.got+=box;var pts=Math.round((fill+q)/14)+pals*40+box*50;G.score+=pts;G.ev.push(['shut',pts]);if(G.cov>.74||!G.w.length){G.score+=60;G.lives=Math.min(5,G.lives+1);G.ev.push(['room']);G.nr=1.2;}}
 function hurt(why){if(G.hurt>0)return;G.lives--;G.hurt=2.6;G.ev.push([why]);if(why==='cut'){G.tr.forEach(function(p){G.g[p[1]*GW+p[0]]=0;});G.tr=[];G.me=G.sf.slice();G.dir=[0,0];}if(G.lives<=0)G.over='lost';}
 room();
 G.step=function(d){G.t+=d;G.hurt-=d;if(G.nr>0){G.nr-=d;if(G.nr<=0)room();return;}
  var k=D.keys(),kx=(k.ArrowRight?1:0)-(k.ArrowLeft?1:0),ky=(k.ArrowDown?1:0)-(k.ArrowUp?1:0);G.acc+=d*25;
  while(G.acc>=1){G.acc-=1;var t,dx,dy,o=[];if(kx||ky){G.byKey=1;if(kx)o.push([kx,0]);if(ky)o.push([0,ky]);}else if(!G.byKey){t=cell(G.to[0],G.to[1]);dx=clamp(t[0],0,GW-1)-G.me[0];dy=clamp(t[1],0,GH-1)-G.me[1];if(Math.abs(dx)>=Math.abs(dy)){if(dx)o.push([Math.sign(dx),0]);if(dy)o.push([0,Math.sign(dy)]);}else{if(dy)o.push([0,Math.sign(dy)]);if(dx)o.push([Math.sign(dx),0]);}}
   for(var i=0;i<o.length;i++){var a=G.me[0]+o[i][0],b=G.me[1]+o[i][1];if(a<0||b<0||a>=GW||b>=GH||at(a,b)===2)continue;var was=at(G.me[0],G.me[1]);G.me=[a,b];G.dir=o[i];if(at(a,b)===0){if(was===1)G.sf=[a-o[i][0],b-o[i][1]];G.g[b*GW+a]=2;G.tr.push([a,b]);if(G.tr.length%4===1)G.ev.push(['lay']);}else if(G.tr.length)shut();break;}
   if(G.nr>0)return;}
  G.w.forEach(function(w){w.n+=d*6;var nx=w.x+w.vx*d,ny=w.y+w.vy*d,p=cell(nx,w.y),q=cell(w.x,ny);if(at(p[0],p[1])===1){w.vx=-w.vx;nx=w.x;}if(at(q[0],q[1])===1){w.vy=-w.vy;ny=w.y;}var z=cell(nx,ny);if(at(z[0],z[1])===1){w.vx=-w.vx;w.vy=-w.vy;}else{w.x=nx;w.y=ny;}
   var c=cell(w.x,w.y);if(at(c[0],c[1])===2||(G.tr.length&&Math.hypot(w.x-X0-G.me[0]*C-5,w.y-Y0-G.me[1]*C-5)<20))hurt('cut');
   if(G.pal&&G.pal.ill<=0&&Math.hypot(w.x-G.pal.x,w.y-G.pal.y)<27){G.pal.ill=5;hurt('bite');}});
  if(G.pal){var u=G.pal;u.ill-=d;u.an+=rnd(-1,1)*d*3;var ux=u.x+Math.cos(u.an)*22*d,uy=u.y+Math.sin(u.an)*22*d,e=cell(ux+Math.cos(u.an)*24,uy+Math.sin(u.an)*24);if(at(e[0],e[1])!==0)u.an+=2;else{u.x=ux;u.y=uy;}}
  else if((G.wait-=d)<0)pal();
  if(G.t>=T)G.over='time';};
 function plan(){ /* a short safe loop: out, along, back */
  if(G.tr.length)return null;var best=null,bs=-1e9;for(var n=0;n<26;n++){var a=Math.floor(rnd(3,GW-3)),up=Math.random()<.5,b;if(up){b=GH-1;while(b>0&&at(a,b-1)===1)b--;}else{b=0;while(b<GH-1&&at(a,b+1)===1)b++;}var w=Math.floor(rnd(7,20))*(Math.random()<.5?1:-1),h=Math.floor(rnd(5,13))*(up?-1:1),a2=clamp(a+w,2,GW-3),b2=clamp(b+h,2,GH-3),mx=X0+(a+a2)*C/2,my=Y0+(b+b2)*C/2,near=1e9;if(at(a,b+Math.sign(h))!==0)continue;G.w.forEach(function(q){near=Math.min(near,Math.hypot(q.x+q.vx*.6-mx,(q.y+q.vy*.6-my)*1.3));});var s=Math.min(near,330)+Math.abs((a2-a)*(b2-b))*.5-Math.abs(a-G.me[0])*2.4;if(G.pal&&(G.pal.x-X0-a*C)*(G.pal.x-X0-a2*C)<0&&(G.pal.y-Y0-b*C)*(G.pal.y-Y0-b2*C)<0)s+=130;if(s>bs){bs=s;best=[[a,b],[a,b2],[a2,b2],[a2,b],[a2,up?GH-1:0]];}}return best;}
 function px(p){return[X0+p[0]*C+5,Y0+p[1]*C+5];}
 function tip(){if(G.tr.length){var p=G.me,bst=null,q=1e9;for(var b=0;b<GH;b++)for(var a=0;a<GW;a++)if(at(a,b)===1){var z=Math.abs(a-p[0])+Math.abs(b-p[1]),bk=(a-p[0])*G.dir[0]+(b-p[1])*G.dir[1];if(bk<0)z+=9;if(z<q){q=z;bst=[a,b];}}return bst;}var bare=function(h){return h&&at(h[2][0],h[2][1])===0;};if(!G.hp||G.t-G.hpt>(bare(G.hp)?3:.3)){G.hp=plan();G.hpt=G.t;}if(bare(G.hp))return G.hp[2];var m=G.me,nb=null,nq=1e9;for(var j=0;j<GH;j++)for(var i=0;i<GW;i++)if(at(i,j)===0){var d=Math.abs(i-m[0])+Math.abs(j-m[1]);if(d<nq){nq=d;nb=[i,j];}}return nb;}   /* the ring is always on bare floor */
 function near(){var h=G.hp&&G.hp[2];return G.tr.length&&G.tr.length<7&&h&&at(h[0],h[1])===0?h:null;}
 await D.owngame({G:G,job:['Walk out and back to the coloured mats to fence off some floor.','Use the mouse or arrow keys. Keep your rope off the worms.'],
  move:function(p,G){if(!G.lm||Math.hypot(p[0]-G.lm[0],p[1]-G.lm[1])>6){if(G.lm)G.byKey=0;G.lm=p.slice();}G.to=p;},
  pilot:function(G,P,d){G.byKey=0;G.pt=(G.pt||0)-d;if(G.pt>0)return;var m=G.me;
   if(!G.pl||(!G.tr.length&&G.pi>1&&G.pw!==G.t&&at(m[0],m[1])===1&&G.pi>=3)||G.lv!==G.lives){G.lv=G.lives;G.pl=plan();G.pi=0;G.pt=P.r*.5;if(!G.pl)return;}
   var q=G.pl[G.pi];if(!q){G.pl=null;return;}if(Math.abs(q[0]-m[0])+Math.abs(q[1]-m[1])<2){G.pi++;G.pt=P.r*.12;return;}if((G.sk=G.sk&&G.sk[0]===m[0]&&G.sk[1]===m[1]?[m[0],m[1],G.sk[2]+d]:[m[0],m[1],0])[2]>.8){G.pl=null;G.sk=null;return;}G.to=px(q);},
  ev:function(e){if(e[0]==='lay')snd(500+G.tr.length*8,.05,'triangle',.05);if(e[0]==='shut'){snd(392,.2,'triangle',.12,784);if(e[1]>0)pop('+'+e[1],X0+G.me[0]*C,Y0+G.me[1]*C-26,GRN);}if(e[0]==='box'){fan();pop('Boxed in! +50',e[1],e[2]-20,'#5f3dc4');}if(e[0]==='pal'){fan();pop((e[3]===3?'Dot is':'A friend is')+' safe! +40',e[1],e[2]-34,GRN);}if(e[0]==='cut'){snd(120,.4,'sawtooth',.14,50);pop('A worm bit the rope!',700,200,RED);}if(e[0]==='bite'){snd(140,.4,'sawtooth',.14,60);pop('Ouch! Fence your friend off.',700,200,RED);}if(e[0]==='room'){fan();pop('Room clear! +60',700,170,GRN);}},
  at:function(){var z=near();if(z)return{at:px(z),r:40,t:'Keep going out to here. Then turn and walk back to the mats.'};var q=tip();if(!q)return{at:[X0+G.me[0]*C,Y0+G.me[1]*C],r:40,t:'Move off the mats, onto the bare floor.'};var p=px(q);return{at:p,r:40,t:G.tr.length?'Walk back to the mats here. That finishes your rope.':'Walk out onto the plain floor to here. Then turn and walk back.'};},
  bar:function(){return['Points: '+G.score+' · '+Math.max(0,Math.ceil(T-G.t))+' s left',1-G.t/T,T-G.t<12?'#ffa8a8':'#d0bfff'];},
  avoid:function(){return[[X0+G.me[0]*C-40,Y0+G.me[1]*C-40,80,80,9]];},
  draw:function(G,dt,t){D.sky('#e5dbff','#fff0f6','#fcc2d7',340);Toy.box(x,X0-12,Y0-10,GW*C+24,GH*C+20,12,'#b197fc');var fl=FLR[(G.room-1+l)%FLR.length];x.fillStyle=fl[0];x.fillRect(X0,Y0,GW*C,GH*C);x.strokeStyle=fl[1];x.lineWidth=2;for(var i=1;i<9;i++){x.beginPath();x.moveTo(X0,Y0+i*30);x.lineTo(X0+GW*C,Y0+i*30);x.stroke();}
   for(var b=0;b<GH;b++){var a=0;while(a<GW){if(at(a,b)!==1){a++;continue;}var s=a,f=Math.floor(a/5);while(a<GW&&at(a,b)===1&&Math.floor(a/5)===f)a++;x.fillStyle=MAT[(f+Math.floor(b/5)*3)%7];x.fillRect(X0+s*C,Y0+b*C,(a-s)*C+.5,C+.5);if(at(s,b+1)!==1&&b<GH-1){x.fillStyle='rgba(60,40,90,.22)';x.fillRect(X0+s*C,Y0+b*C+C,(a-s)*C,4);}}}
   if(G.tr.length){x.lineCap='round';x.lineJoin='round';[['#7048e8',11],['#ffd43b',6]].forEach(function(o){x.strokeStyle=o[0];x.lineWidth=o[1];x.beginPath();x.moveTo(X0+G.sf[0]*C+5,Y0+G.sf[1]*C+5);G.tr.forEach(function(p){x.lineTo(X0+p[0]*C+5,Y0+p[1]*C+5);});x.stroke();});}
   if(G.pal){var u=G.pal;Pet(x,{x:u.x,y:u.y+20,r:19,col:COL[u.c],t:t+1,ill:u.ill>0,sad:u.ill>0,look:[0,0]});tx(u.c===3?'Dot':'Friend',u.x,u.y+34,14);}
   G.w.forEach(function(w){Bug(x,w.x,w.y,25,'worm',w.n,{});});
   var m=px(G.me);if(!(G.hurt>0&&Math.floor(t*10)%2))Pet(x,{x:m[0],y:m[1]+17,r:21,col:COL[0],t:t,joy:!!G.tr.length,look:G.dir});
   D.hearts(G.lives,5,1226,72);tx('Floor fenced',1282,150,17);tx(Math.round(G.cov*100)+'%',1282,178,28,'#5f3dc4');tx('Goal: 74%',1282,204,14);tx('Friends safe',1282,246,16);tx(G.saved,1282,272,26,GRN);tx('Worms boxed in',1282,308,16);tx(G.got,1282,334,26,'#5f3dc4');
   if(G.over)big(G.over==='lost'?'The worms got through!':'Time! '+G.score+' points',700,220,42,G.over==='lost'?RED:GRN);}});
 return G.score;},function(n){return'You scored '+n+'. A fence keeps a worm away from the next computer.';});};

})();
