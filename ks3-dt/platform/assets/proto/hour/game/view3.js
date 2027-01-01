/* pictures for CUT IT LIVE (inside the box) and GET IT TO THE STAGE (the corridor) */
var OFF=document.createElement('canvas'),OUT=document.createElement('canvas');[OFF,OUT].forEach(function(c){c.width=1366;c.height=379;});
function onto(c,f){var k=x;x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,1366,379);try{f();}finally{x=k;}}
function skin(id){return id==='P'?PRI:id==='G'?GER:FOLK[id];}
function who3(h){var f=skin(h.id),s=1.5,k=f[4]*s,side=h.x>683?1:-1,px=h.x+side*62,go=h.st==='go'?h.t*260:h.st==='bye'?h.t*200:0;px+=side*go;person(f,px,432,{s:s,coat:h.st==='go',cross:h.st==='go',happy:h.st==='bye'||h.st==='take',fold:h.st==='go',walk:go?1:0,look:-side});
 if(h.st==='pat'||h.st==='take'){var kn=h.st==='pat'?Math.sin(S.t*(h.p<.35?22:9))*(h.p<.35?6:3):0;limb(px-side*24*k/1.5,432-112*k,h.x+kn,h.y+14,20,h.st==='go'?'#343a5c':f[2]);palm(h.x+kn,h.y,f[0],1);}}
function palm(a,b,c,k){pp([a-12*k,b+13*k,a-15*k,b-3*k,a-10*k,b-4*k,a-10*k,b-19*k,a-4*k,b-19*k,a-3*k,b-6*k,a-2*k,b-22*k,a+4*k,b-22*k,a+4*k,b-6*k,a+6*k,b-18*k,a+11*k,b-17*k,a+11*k,b-1*k,a+17*k,b-7*k,a+20*k,b-2*k,a+11*k,b+13*k],c,2);}
function loop(p){x.beginPath();p.forEach(function(q,i){i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);});x.closePath();}
function drawCut(H){var e=H.eye,pr=null;if(e){var gx=e.h.x+(e.st==='come'?(1-Math.min(1,e.t/1.5))*(e.h.x>683?700:-700):0);pr=function(){person(PRI,gx+30,440,{s:1.5,cross:1,walk:e.st==='come'&&e.t<1.5?1:0});};}
 onto(OUT,function(){hall({fl:330});H.hands.forEach(who3);if(pr)pr();});
 onto(OFF,function(){H.hands.forEach(who3);if(pr)pr();x.globalCompositeOperation='source-in';x.fillStyle='rgba(52,22,6,.62)';x.fillRect(0,0,1366,379);x.globalCompositeOperation='source-over';});
 var g=x.createRadialGradient(683,200,80,683,200,820);g.addColorStop(0,'#d99a5b');g.addColorStop(1,'#8f5526');x.fillStyle=g;x.fillRect(0,0,W,379);x.strokeStyle='rgba(90,45,10,.13)';x.lineWidth=3;for(var i=8;i<W;i+=17){x.beginPath();x.moveTo(i,0);x.lineTo(i,379);x.stroke();}
 x.fillStyle='rgba(240,205,150,.4)';x.fillRect(0,96,W,20);x.drawImage(OFF,0,0);
 H.holes.concat(H.path&&H.path.length>2?[]:[]).forEach(function(o){x.save();loop(o.p);x.clip();x.drawImage(OUT,0,0);x.restore();loop(o.p);x.lineJoin='round';x.strokeStyle='#f3cf9b';x.lineWidth=6;x.stroke();x.strokeStyle='rgba(90,45,10,.5)';x.lineWidth=1.5;x.stroke();});
 (S.tapes||[]).forEach(function(o){x.save();x.translate(o.x,o.y);x.rotate(-.12);pp([-o.r-22,-o.r*.7,o.r+20,-o.r*.7-4,o.r+24,o.r*.7,-o.r-18,o.r*.7+4],'#adb5bd',2);x.restore();});
 H.hands.forEach(function(h){if(h.st!=='pat')return;x.lineCap='round';x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=6;x.beginPath();x.arc(h.x,h.y,34,0,7);x.stroke();x.strokeStyle=h.p<.35?'#ff3b30':h.p<.65?'#ffd43b':'#b2f2bb';x.beginPath();x.arc(h.x,h.y,34,-Math.PI/2,-Math.PI/2+h.p*6.283);x.stroke();});
 H.hands.forEach(function(h){if(h.st==='take'&&h.o){var o=h.o,u=Math.min(1,h.t*4);palm(o.x,o.y+26*(1-u),skin(h.id)[0],1.15*u+.01);if(h.t>.5){x.save();x.translate(o.x+4,o.y-26);x.rotate(.1);pp([-24,-15,24,-15,24,15,-24,15],'#fff',2);tx('✓',0,0,20,'#2b8a3e');x.restore();}}});
 if(e&&e.st==='look'){x.save();x.beginPath();x.moveTo(e.h.x,e.h.y);x.arc(e.h.x,e.h.y,e.len,e.ang-e.w,e.ang+e.w);x.closePath();var q=x.createRadialGradient(e.h.x,e.h.y,10,e.h.x,e.h.y,e.len);q.addColorStop(0,'rgba(255,250,190,.95)');q.addColorStop(1,'rgba(255,240,140,.12)');x.fillStyle=q;x.fill();x.restore();}
 if(e&&(e.st==='look'||e.t>1.2)){var o=e.h,b=S.t%1.7<.1?.15:1;pp([o.x-30,o.y,o.x-12,o.y-19*b,o.x+12,o.y-19*b,o.x+30,o.y,o.x+12,o.y+17*b,o.x-12,o.y+17*b],'#fff',3);x.fillStyle='#5f3dc4';x.beginPath();x.arc(o.x+Math.cos(e.ang)*9,o.y+Math.sin(e.ang)*6,11*b,0,7);x.fill();x.fillStyle='#1a1030';x.beginPath();x.arc(o.x+Math.cos(e.ang)*11,o.y+Math.sin(e.ang)*7,5*b,0,7);x.fill();}
 if(H.path){x.setLineDash([9,6]);x.beginPath();H.path.forEach(function(q,i){i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);});x.lineTo(H.tip[0],H.tip[1]);x.strokeStyle='#fff';x.lineWidth=4;x.stroke();x.setLineDash([]);x.fillStyle='#ffd43b';x.beginPath();x.arc(H.path[0][0],H.path[0][1],8,0,7);x.fill();}
 sciss(H.tip[0],H.tip[1],H.path?Math.abs(Math.sin(S.t*18))*.42+.08:.32,H.inBeam(H.tip));
 x.fillStyle='rgba(30,12,0,'+(.25+.06*Math.sin(S.t*2))+')';x.fillRect(0,0,W,6);
 /* what is left: cardboard, her suspicion, the coats, the clock */
 bar3(868,14,170,H.left,H.left<.25?'#ff3b30':'#f3cf9b','Cardboard left');bar3(1050,14,170,H.sus,H.sus>.6?'#ff3b30':'#be4bdb','She thinks you are inside');
 for(i=0;i<3;i++){var cx=884+i*30;pp([cx-9,58,cx+9,58,cx+12,84,cx-12,84],i<H.out.length?'#ff3b30':'rgba(255,255,255,.35)',2);}tx(H.out.length+' of 3 gave up',1048,72,15,'#fff');clockFace([1300,52,40]);fxs();}
function bar3(a,b,w,v,c,t){x.fillStyle='rgba(40,16,0,.62)';x.fillRect(a-5,b-5,w+10,40);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(a,b+19,w,11);x.fillStyle=c;x.fillRect(a,b+19,w*Math.max(0,Math.min(1,v)),11);tx(t,a+1,b+8,15,'#fff','left');}
function sciss(a,b,o,hot){x.save();x.translate(a,b);x.rotate(.7);[-1,1].forEach(function(q){x.save();x.rotate(q*o);pp([-4,0,4,0,2,-0,1,-34+34,5,40,-5,40],'#dee2e6',2);x.strokeStyle=hot?'#ff3b30':'#e8590c';x.lineWidth=6;x.beginPath();x.arc(q*4,53,11,0,7);x.stroke();x.restore();});x.restore();}

/* ---------- the corridor ---------- */
var PIC={
horse:function(){pp([-34,8,34,8,24,16,-24,16],'#c92a2a',2);pp([-24,-12,14,-12,18,8,10,8,6,-2,-14,-2,-18,8,-26,8],'#d9975a',3);pp([8,-12,18,-34,34,-26,28,-18,18,-8],'#d9975a',3);pp([8,-14,14,-34,18,-34,14,-10],'#5c3a12',2);},
ladder:function(){pp([-20,38,-12,-38,-6,-38,-13,38],'#f59f00',2);pp([20,38,12,-38,6,-38,13,38],'#f59f00',2);for(var i=0;i<5;i++)pp([-15+i,26-i*15,15-i,26-i*15,15-i,20-i*15,-15+i,20-i*15],'#ffd43b',1);},
disco:function(){for(var i=0;i<9;i++){var a=i%3,b=(i/3)|0;pp([-17+a*12,-17+b*12,-6+a*12,-17+b*12,-6+a*12,-6+b*12,-17+a*12,-6+b*12],['#e64980','#4dabf7','#ffd43b','#69db7c','#da77f2'][(i+((S.t*4)|0))%5],1.5);}},
tuba:function(){pp([-12,-26,28,-30,18,-6,2,-6],'#ffd43b',3);pp([0,-10,20,-10,16,26,-16,26,-26,12,-10,8,0,12],'#fab005',3);pp([-26,12,-34,4,-30,0,-20,8],'#f59f00',2);},
bath:function(){pp([-46,-14,46,-14,36,14,-36,14],'#fff',4);pp([-46,-14,46,-14,43,-6,-43,-6],'#74c0fc',0);pp([-28,14,-20,14,-24,20],'#868e96',1);pp([28,14,20,14,24,20],'#868e96',1);},
step:function(){pp([-26,-8,26,-8,26,0,-26,0],'#69db7c',3);pp([-22,0,-14,0,-14,9,-22,9],'#2b8a3e',2);pp([22,0,14,0,14,9,22,9],'#2b8a3e',2);},
board:function(){pp([-38,-28,38,-28,38,28,-38,28],'#2f5d43',5);tx('ABC',0,-2,26,'#fff');},
fish:function(){pp([-32,-18,32,-18,32,18,-32,18],'#a5d8ff',4);pp([-14,2,2,-6,10,2,18,-5,18,9,10,2,2,9],'#ff922b',1);},
bell:function(){pp([-12,6,-8,-9,8,-9,12,6],'#ffd43b',3);pp([-15,6,15,6,15,10,-15,10],'#f59f00',2);},
light:function(){pp([-3,-26,3,-26,3,0,-3,0],'#f59f00',1);pp([-36,0,36,0,26,10,-26,10],'#ffd43b',3);[-28,-10,10,28].forEach(function(a){pp([a-4,0,a+4,0,a+3,-13,a-3,-13],'#fff',2);});},
words:function(){pp([-34,-11,34,-11,34,11,-34,11],'#fff',3);tx('Aa',0,1,20,'#c92a2a');},
lamp:function(){pp([-14,13,14,13,10,8,-10,8],'#495057',2);pp([-2,8,2,8,8,-4,4,-6],'#495057',1);pp([-10,-13,8,-13,16,0,-12,0],'#ff6b6b',3);}};
var SAYC={6:'I cannot reach.',5:'I cannot hear it.',2:'It is too dark up there.',0:'I cannot read it.'},OFFER={horse:'Every show needs a horse!',ladder:'Take my big ladder!',disco:'Everybody loves a disco ball!',tuba:'My tuba is very loud!',bath:'Free bath! Why not?',step:'A small step?',board:'My blackboard!',fish:'Bring my fish!',bell:'A little bell?',light:'My best chandelier!',words:'A card with big letters?',lamp:'My desk lamp?'};
var HOLD={horse:4,ladder:3,disco:8,tuba:1,bath:9,step:7,board:4,fish:3,bell:8,light:9,words:7,lamp:1};
function drawStage(T){var PX=92,BX=560,sx=function(d){return BX+(d-T.d)*PX;},A=StageRun.ALL,FL=338;
 x.fillStyle='#96f2d7';x.fillRect(0,0,W,379);var o=-(T.d*PX*.96)%460;for(var i=-1;i<4;i++){var a=o+i*460;pp([a+40,70,a+170,68,a+172,300,a+38,300],'#ff8787',6);pp([a+60,92,a+150,90,a+150,170,a+60,172],'#d0ebff',4);pp([a+240,96,a+330,90,a+334,160,a+244,166],['#ffd43b','#da77f2','#74c0fc','#ffa94d'][(i+4)%4],5);}
 x.fillStyle='#fff';x.fillRect(0,298,W,81);x.fillStyle='#38446b';var t=((T.d*PX)%104)/52;for(i=-1;i<28;i++)for(var r=0;r<2;r++)if((i+r)%2===0){var u=(i-t)*52;x.beginPath();x.moveTo(u,298+r*40);x.lineTo(u+52,298+r*40);x.lineTo(u+44,338+r*41);x.lineTo(u-8,338+r*41);x.fill();}
 var dx=sx(101.3);if(dx<1500){pp([dx,-10,dx+260,-10,dx+260,FL-120-StageRun.DOOR+34,dx,FL-120-StageRun.DOOR+34],'#e64980',6);pp([dx,0,dx+26,0,dx+26,FL,dx,FL],'#c2255c',5);tx('CLUB NIGHT',dx+140,26,24,'#fff');}
 T.bumps.forEach(function(b){var a=sx(b.d);if(a>-60&&a<1430)pp([a-24,FL+6,a-12,FL-7,a+14,FL-7,a+26,FL+6],'#f08c00',3);});
 T.items.forEach(function(q){var a=sx(q.d);if(a<-90||a>1460)return;person(HOLD[q.k],a,300,{up:q.st==='wait',happy:q.st==='on',fold:q.st==='past',look:-1});if(q.st==='wait'){x.save();x.translate(a+30,300-StageRun.ALL[q.k][1]/2-FOLK[HOLD[q.k]][4]*196+16);PIC[q.k]();x.restore();}});
 person(GER,BX-128,FL+6,{walk:1,press:1,happy:T.cheer>0});
 var bb=T.bump>0?-Math.abs(Math.sin(T.bump*16))*7:0;x.save();x.translate(BX,FL+bb);[-58,58].forEach(function(w){x.save();x.translate(w,4-bb);x.rotate(T.d*2.4);pp([-13,-6,-6,-13,6,-13,13,-6,13,6,6,13,-6,13,-13,6],'#495057',3);x.restore();});
 x.rotate(T.a*.32);pp([-82,-118,80,-120,82,-8,-80,-8],'#d9975a',6);pp([-52,-92,54,-93,54,-58,-52,-58],'#2b1408',3);var ex=T.lean*12;[-16,16].forEach(function(q){x.fillStyle='#fff';x.beginPath();x.arc(q+ex,-76,10,0,7);x.fill();x.fillStyle='#1971c2';x.beginPath();x.arc(q+ex+T.lean*4,-76,5,0,7);x.fill();});tx('ASK ME',0,-34,22,'#5c3a12');
 x.translate(0,-120);var h=0;T.pile.forEach(function(k,n){var ih=A[k][1];x.save();x.rotate(T.a*.68*(1+n*.13));x.translate(0,-h-ih/2);PIC[k]();x.restore();h+=ih;});for(i=T.pile.length;i<4;i++){}x.restore();
 if(T.off){T.off.t+=S.dt;var z=T.off.t;if(z<1.4){x.save();x.translate(BX+z*250,FL-190-Math.sin(z*2.6)*90+z*z*110);x.rotate(z*4);PIC[T.off.k]();x.restore();}}
 var n=T.near();T.items.forEach(function(q){var a=sx(q.d);if(q.st==='wait'&&a<1330&&a>BX+110&&(q.d-T.d<7.5))bub(OFFER[q.k],a+24,244,200,17,a+10,206);});
 /* lean gauge right over her head */
 x.save();x.translate(BX,364);x.fillStyle='rgba(20,20,50,.75)';x.fillRect(-112,-7,224,15);x.fillStyle='#ff6b6b';x.fillRect(-110,-5,36,11);x.fillRect(74,-5,36,11);x.fillStyle='#69db7c';x.fillRect(-28,-5,56,11);x.fillStyle='#fff';x.fillRect(T.a/StageRun.FALL*108-5,-11,10,23);x.restore();
 /* cards from the hall */
 [6,5,2,0].forEach(function(w,i){var a=856+i*98,m=T.met()[w];pp([a,8,a+92,7,a+92,96,a,97],m?'#b2f2bb':'#fff',3);x.save();x.beginPath();x.rect(a+2,10,88,46);x.clip();var f=FOLK[w];person(w,a+46,10+f[4]*190*.62-2,{s:.62,happy:!!m});x.restore();var L=SAYC[w].split(' '),c=Math.ceil(L.length/2);tx(L.slice(0,c).join(' '),a+46,67,14,'#2b1a3a');tx(L.slice(c).join(' '),a+46,84,14,'#2b1a3a');if(m)tx('✓',a+80,20,22,'#2b8a3e');});
 clockFace([1305,52,42]);if(C&&C.stage){x.fillStyle='rgba(20,20,50,.75)';x.fillRect(300,352,130,24);tx('Room for '+(4-T.pile.length)+' more',365,364,15,'#fff');x.fillRect(720,352,600,24);x.fillStyle='#ffd43b';x.fillRect(730,360,5*T.d,8);tx('🚪',1262,363,19);pp([724+5*T.d,356,742+5*T.d,356,742+5*T.d,372,724+5*T.d,372],'#d9975a',2);}fxs();}

/* the fuse on "Say something": Mrs Pringle's hand comes down on the lid */
function drawFuse(){drawBelief();if(!S.fuse)return;var f=S.fuse(),hot=f<.35,A9=S.belief!==null?[533,300]:[483,400];x.fillStyle='rgba(40,16,0,.75)';x.fillRect(A9[0],172,A9[1],20);x.fillStyle=hot?'#ff3b30':'#ffd43b';x.fillRect(A9[0]+3,175,(A9[1]-6)*f,14);tx(hot?'She is lifting the lid!':'Before she lifts the lid',683,158,17,hot?'#c92a2a':'#2b1a0a');if(hot&&Math.sin(S.t*20)>0)S.shake=Math.max(S.shake||0,.05);}
