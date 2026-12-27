/* The poster duel: the board, the poster, the press, the hand, the line, the people coming. */
var DC={back:['#ffe066','#a5d8ff','#fcc2d7','#b2f2bb'],ink:['#1971c2','#e03131','#5f3dc4','#d9480f'],pn:['horse','castle','robot','dragon']},G9D=null,DP={x:606,y:66,w:186};
var DPART={title:[0,15,50],pic:[0,56,36],time:[0,98,46],place:[0,116,46],back:[-42,60,14],bis:[36,30,17]},DN={title:'top line',pic:'picture',time:'time',place:'place',back:'background',bis:'gap'};
function pic9(n,c,e){e=e==null?2:e;
 if(n===0){pp([-24,34,24,34,18,20,14,2,20,-14,12,-28,0,-34,-6,-28,-26,-14,-24,-4,-6,-6,-16,8,-18,20],c,e);x.fillStyle='#fff';x.beginPath();x.arc(-3,-20,2.6,0,7);x.fill();}
 if(n===1){pp([-26,34,-26,-22,-18,-22,-18,-14,-10,-14,-10,-30,-4,-30,-4,-23,4,-23,4,-30,10,-30,10,-14,18,-14,18,-22,26,-22,26,34],c,e);pp([-7,34,-7,18,0,11,7,18,7,34],'#fff',0);pp([-20,-4,-14,-4,-14,5,-20,5],'#fff',0);pp([14,-4,20,-4,20,5,14,5],'#fff',0);}
 if(n===2){pp([-2,-34,2,-34,2,-24,-2,-24],c,0);pp([-16,-26,16,-26,17,-4,-17,-4],c,e);pp([-22,0,22,0,18,26,-18,26],c,e);pp([-14,26,-5,26,-5,34,-14,34],c,0);pp([5,26,14,26,14,34,5,34],c,0);pp([-31,2,-25,2,-25,20,-31,20],c,0);pp([25,2,31,2,31,20,25,20],c,0);pp([-10,-20,-4,-20,-4,-13,-10,-13],'#fff',0);pp([4,-20,10,-20,10,-13,4,-13],'#fff',0);pp([-9,6,9,6,9,16,-9,16],'#fff',0);}
 if(n===3){pp([-30,-24,-12,-34,2,-26,4,-10,14,-32,32,-24,22,-14,28,-6,18,-2,22,14,32,20,24,30,4,34,-16,34,-10,16,-14,-4,-30,-10],c,e);x.fillStyle='#fff';x.beginPath();x.arc(-12,-24,2.6,0,7);x.fill();pp([-36,-16,-30,-18,-44,-8],'#ff922b',0);}}
function turnip(){pp([-26,-2,-14,-18,14,-18,26,-2,16,18,0,36,-16,18],'#fff',2);pp([-26,-2,-14,-18,14,-18,26,-2],'#be4bdb',0);pp([-4,-18,-16,-34,-2,-30,0,-38,6,-30,18,-34,4,-18],'#2b8a3e',0);x.fillStyle='#1b2a41';x.beginPath();x.arc(-8,0,2.5,0,7);x.arc(8,0,2.5,0,7);x.fill();}
function words9(k,L,stage,b){if(k==='title')return DUEL.TITLE[L.title][b===true?0:b||0];if(k==='time')return DUEL.TIME[b||0];return b==='old'?DUEL.PLACE[0][0]:DUEL.PLACE[stage||0][b||0];}
function fw(s,a,b,w,z,c){x.font='800 '+z+'px Nunito,Arial';var m=x.measureText(s).width;tx(s,a,b,m>w?z*w/m:z,c);}
/* one poster, w wide and 1.3 w tall. L = her choices. loose = parts pinned on, else one flat sheet */
function post9(a,b,w,L,o){o=o||{};var B=o.bad||{},u=w/100,J=o.jig||{},l=o.loose;x.save();x.translate(a,b);x.scale(u,u);
 pp([-50,0,50,0,50,130,-50,130],B.back?(B.back===2?'#ced4da':'#a08a4f'):DC.back[L.back],o.e==null?4:o.e);
 function at(k,X,Y,f){x.save();var j=J[k]>0?Math.sin(J[k]*40)*3*J[k]:0;x.translate(X+j,Y);x.rotate(l?({title:-.02,time:.025,place:-.02}[k]||0):0);f();x.restore();}
 function strip(k,Y,h,col){at(k,0,Y,function(){if(l)pp([-46,-h/2,46,-h/2,46,h/2,-46,h/2],'#fff',2);fw(words9(k,L,o.stage,B[k]),0,1,87,k==='title'?13:11.5,col);if(l){x.fillStyle='#e03131';x.beginPath();x.arc(-43,-h/2+3,2.2,0,7);x.arc(43,-h/2+3,2.2,0,7);x.fill();}});}
 at('pic',0,56,function(){if(B.pic===1)turnip();else{if(B.pic===2)x.rotate(Math.PI);x.scale(.84,.84);pic9(L.pic,DC.ink[L.back],l?3:0);}});
 strip('title',14,19,'#1b2a41');strip('time',98,15,'#1b2a41');strip('place',116,15,'#1b2a41');
 if(o.bis)at('bis',36,34,function(){x.beginPath();x.fillStyle='#c68642';x.arc(0,0,13,0,7);x.fill();fw('FREE',0,-4,20,8,'#fff');fw('BISCUITS',0,4,24,7,'#fff');});
 else if(o.gap){x.save();x.translate(36,34);x.setLineDash([4,3]);x.strokeStyle='#e8590c';x.lineWidth=2;x.beginPath();x.arc(0,0,13+Math.sin(S.t*8),0,7);x.stroke();x.setLineDash([]);fw('+',0,1,20,18,'#e8590c');x.restore();}
 x.restore();}
var LN=[[836,112],[906,116],[976,118],[1046,116],[1112,112]];
function drawDuel(){var G=G9D,L=S.look9,P=DP,i;if(!G)return;S.clk=105+14*G.t/G.T;hall({fl:300,win:[[1136,84]]});
 /* the line */
 x.strokeStyle='#868e96';x.lineWidth=3;x.beginPath();x.moveTo(800,92);x.quadraticCurveTo(980,112,1160,92);x.stroke();
 /* people coming */
 var n=Math.min(26,Math.max(0,Math.round(G.shown||0)));G.shown=(G.shown||0)+(G.n-(G.shown||0))*Math.min(1,S.dt*5);
 for(i=0;i<n;i++){var r=i%2,X=846+Math.floor(i/2)*39+r*18;person(i%10===6?0:i%10,X,r?356:334,{s:.52,happy:1,up:i>n-3&&G.cheer>0?1:0});}
 G.cheer=Math.max(0,(G.cheer||0)-S.dt);
 G.line.forEach(function(p){var a=Math.min(1,p.t/.5),s=Math.max(0,(p.t-3.3)/.9),k=Math.min(4,p.t*1.05),j=Math.floor(k),f=k-j,q=LN[j],q2=LN[Math.min(4,j+1)],X=q[0]+(q2[0]-q[0])*f,Y=96;x.save();
  if(p.bin){Y+=Math.max(0,p.t-2.2)*150;x.translate(X,Y+32);x.rotate((p.t-2.2)*2);x.translate(-X,-Y-32);x.globalAlpha=Math.max(0,1-(p.t-2.9));}else if(s>0){X+=s*70;Y-=s*4;x.globalAlpha=1-s*.8;}else if(a<1){X=P.x+(X-P.x)*a;Y=150+(96-150)*a;}
  var B={};p.bad.forEach(function(b,m){B[b]=p.how[m];});post9(X,Y,58,L,{bad:B,stage:p.stage,bis:p.bis,e:2});if(p.bad.length||p.bin){x.strokeStyle='#e03131';x.lineWidth=6;x.beginPath();x.moveTo(X-22,Y+12);x.lineTo(X+22,Y+62);x.moveTo(X+22,Y+12);x.lineTo(X-22,Y+62);x.stroke();}x.restore();});
 /* Mrs Pringle: she leans in from the side her hand comes from */
 var h=G.hands[0],pen=G.pen>0;function prin(side,st,t,d){var k=st==='peek'?Math.min(1,t/.3):st==='back'?Math.max(0,1-t/d):1,X=P.x+side*(118+(1-k)*-40);x.save();x.beginPath();x.rect(side<0?0:P.x+90,0,side<0?P.x-90:1366,379);x.clip();person('P'===0?0:PRI,X+side*44*k,322,{cross:1,look:-side});x.restore();}
 if(G.stun>1.2)person(PRI,P.x+178,322,{cross:1,up:1,wide:1});else if(pen)person(PRI,P.x+176,322,{cross:1,look:1});else G.hands.forEach(function(q){prin(q.side,q.st,q.t,q.d);});
 /* the board */
 pp([P.x-74,370,P.x-60,370,P.x-46,60,P.x-60,60],'#a9714b',3);pp([P.x+74,370,P.x+60,370,P.x+46,60,P.x+60,60],'#a9714b',3);pp([P.x-106,58,P.x+106,58,P.x+110,318,P.x-110,318],'#d8a670',5);
 for(var k in G.jig)G.jig[k]=Math.max(0,G.jig[k]-S.dt);
 post9(P.x,P.y,P.w,L,{bad:G.bad,stage:G.stage,loose:1,jig:G.jig,bis:G.bis,gap:G.bison&&!G.bis,e:3});
 /* her hand */
 G.hands.forEach(function(q){var c=DPART[q.part],u=P.w/100,X=P.x+c[0]*u,Y=P.y+c[1]*u,ex=P.x+q.side*102,p=q.st==='peek'?0:q.st==='reach'?q.t/q.d:q.st==='act'?1:1-q.t/q.d;p=p*p*(3-2*p);var hx=ex+(X+q.side*12-ex)*p,hy=Y+(q.st==='act'?Math.sin(S.t*30)*4:0),sx=P.x+q.side*150;
  limb(sx,250,hx+q.side*10,hy+4,24,'#6741d9',4);pp([hx-15,hy-11,hx+13,hy-13,hx+15,hy+11,hx-13,hy+12],'#f3c9a5',3);for(var f=0;f<3;f++)limb(hx-q.side*10,hy-8+f*8,hx-q.side*(26-(f===1?-4:0)),hy-9+f*9,8,'#f3c9a5',2);
  if(q.st==='act'){limb(hx-q.side*22,hy,hx-q.side*36,hy+15,7,'#212529',2);}});
 /* the press: a heavy lid that swings down over the poster */
 var pr=G.press,c=pr.st==='up'?0:pr.st==='fall'?Math.pow(pr.t/G.FALL,2.2):pr.st==='down'?1:Math.max(0,1-pr.t/1.88),H=28+c*234;
 pp([P.x-116,40,P.x+116,40,P.x+116+c*8,40+H,P.x-116-c*8,40+H],pr.st==='up'?'#f03e3e':'#c92a2a',7);pp([P.x-30,34+H,P.x+30,34+H,P.x+30,50+H,P.x-30,50+H],'#ffd43b',3);
 tx(pr.st==='up'?'THE PRESS':pr.st==='rise'?'getting ready':'',P.x,52,pr.st==='up'?16:14,'#fff');
 if(G.stun>1.2){var z=P.x+128;limb(P.x+168,250,z,190,22,'#6741d9',4);pp([z-26,170,z+22,166,z+26,196,z-22,200],'#ff8787',4);for(i=0;i<3;i++)limb(z-20,176+i*9,z-42,170+i*13,10,'#ff8787',2);}
 if(pen){var t=G.line[0],X2=t?LN[Math.min(4,Math.floor(t.t*1.05))][0]:880;limb(P.x+190,240,X2-10,150+Math.sin(S.t*24)*7,18,'#6741d9',3);limb(X2-8,146,X2+12,132+Math.sin(S.t*24)*7,6,'#212529',2);}
 /* Kit and Gerry */
 var sad=G.wrong>1||G.t>40&&G.n<G.need*.6;person(6,300,336,{happy:!sad,cross:sad,up:G.cheer>0?1:0,look:1,s:1.1});if(G.gerry===1||G.say&&G.sayw===1)person(GER,130+Math.min(1,(G.t-23)/.8)*50,330,{walk:G.gerry===1&&G.t<24,up:1,wide:1,look:1});
 if(G.gerry===1)bub('Wait! Do not press yet!',318,128,190,18,212,176);else if(G.say>0){G.say-=S.dt;bub(G.saying,G.sayw===1?318:290,G.sayw===1?128:150,200,18,G.sayw===1?212:300,G.sayw===1?176:222);}
 /* counters */
 pp([812,6,1086,6,1086,48,812,48],'#fff',4);tx('Coming '+G.n+' of '+G.need,950,34,22,G.n>=G.need?'#2b8a3e':'#1b2a41');pp([1096,6,1246,6,1246,48,1096,48],G.wrong>=G.wmax-1?'#ffe3e3':'#fff',4);tx('Wrong '+G.wrong+' of '+G.wmax,1171,34,18,G.wrong>=G.wmax-1?'#c92a2a':'#495057');
 seen9([396,2,90,52,9]);seen9([1090,2,160,52,8]);var l=Math.max(0,Math.ceil(G.T-G.t));pp([400,6,482,6,482,48,400,48],l<11?'#ffe3e3':'#fff',4);tx(l+' s',441,34,22,l<11?'#c92a2a':'#1b2a41');fxs();}
var BADW={title:'Look at the top line!',pic:'Look at the picture!',time:'Look at the time!',place:'Look at the place!',back:'Look at the colour!'};
function speak9(s,w){var G=G9D;G.saying=s;G.sayw=w||0;G.say=2.6;}
function duelEv(){var G=G9D,e;G.jig=G.jig||{};while((e=G.ev.shift())){var q=e.p&&DPART[e.p],X=q?DP.x+q[0]*1.86:0,Y=q?DP.y+q[1]*1.86:0;
 if(e.k==='peek')snd(300,.12,'triangle',.06,360);if(e.k==='reach')snd(360,.3,'triangle',.05,520);
 if(e.k==='spoilt'){G.jig[e.p]=1;snd(180,.18,'square',.06,120);fx(['Ha!','Much better.','Tee hee!'][Math.floor(Math.random()*3)],DP.x+185,150,'#862e9c');}
 if(e.k==='fixed'){G.jig[e.p]=.4;fx('Put right!',DP.x-168,Y,'#2b8a3e');if(!Object.keys(G.bad).length&&!(G.bison&&!G.bis))duelJob();snd(700,.09);}
 if(e.k==='fine'){fx('That part was right',DP.x-178,Y,'#495057');snd(220,.12);}
 if(e.k==='bisc'){fx('Free biscuits!',DP.x+176,120,'#e8590c');duelJob();snd(880,.2);}
 if(e.k==='drop')snd(500,.4,'sawtooth',.05,140);
 if(e.k==='copy'){S.shake=e.y?.3:.14;snd(110,.2,'square',.1);fx(e.y?'YOWP! '+e.v+(e.v===1?' person':' people')+' saw that!':'Flat! '+e.v+(e.v===1?' more person':' more people'),e.y?DP.x+90:880,e.y?130:238,e.y?'#e03131':'#2b8a3e');if(e.y)setTimeout(function(){snd(900,.35,'sawtooth',.07,300);},60);}
 if(e.k==='badcopy'){S.shake=.3;snd(110,.4,'square',.1,70);fx('Wrong for good!',880,200,'#c92a2a');speak9(BADW[e.p]);job('That copy is flat. Nobody can put it right now.','Check every part before you press.');}
 if(e.k==='came'){G.cheer=.8;snd(620,.08);}if(e.k==='odd')fx('Somebody went the wrong way',1010,240,'#c92a2a');
 if(e.k==='pen'){fx('It will not change!',1010,176,'#862e9c');snd(260,.5,'sawtooth',.04,200);job('Her pen slides off. A flat copy cannot be changed.','Your design is still in parts, so it can.');}
 if(e.k==='gerry'){snd(520,.3,'square',.06);}
 if(e.k==='moved'){speak9('It is on the STAGE now!',1);snd(300,.4,'square',.07);job('The place has changed. Click it on your design.',e.c?'The flat ones say the old place. Bin them!':'It is on the stage now, not in the hall.');}
 if(e.k==='biscuit'){speak9('We have free biscuits!');snd(780,.25);job('Add the biscuits. Click the gap on your poster.','They will bring more people.');}
 if(e.k==='ready')snd(440,.05);}}
function duelJob(){job('Get '+G9D.need+' people here by eight.','Click any part she spoils. Press when it is all right.');}
function duelAt(m){if(!m)return null;var c;if(m.a==='fix'){c=DPART[m.k];return{at:[DP.x+c[0]*1.86,DP.y+c[1]*1.86],r:m.k==='pic'?52:34,t:m.k==='bis'?'Click the gap to add the biscuits.':m.h==='old'?'The place has changed. Click it to put the new one on.':'She spoiled the '+DN[m.k]+'. Click it to put it right.'};}
 if(m.a==='press')return{el:$('fcopy'),t:m.hand?'Her hand is in the way. Press now and squash it!':'Every part is right. Press a flat copy now.'};
 return{t:{hand:'Here comes her hand. Press when it is over the poster.',rise:'The press is getting ready. Watch for her hand.',gerry:'Gerry has news. Do not press yet.',fall:'The press is coming down. If she spoils a part, click it. If not, just wait.'}[m.w]};}
function duelDown(p){var G=G9D;if(!G||G.over)return;var a=(p[0]-DP.x)/1.86,b=(p[1]-DP.y)/1.86;if(p[1]<66&&Math.abs(p[0]-DP.x)<120){G.drop();return;}if(Math.abs(a)>54||b<-2||b>134)return;
 var k=G.bison&&!G.bis&&Math.hypot(a-36,b-34)<17?'bis':b<25?'title':b>107?'place':b>89?'time':Math.abs(a)<32?'pic':'back';
 var h=G.hands.filter(function(q){return q.part===k&&(q.st==='act'||q.st==='reach'&&q.t>q.d*.5);})[0];if(h&&!G.bad[k]){fx('Drop the press on it!',DP.x,DP.y+110,'#1971c2');return;}G.fix(k);}
async function duelGo(lv,o){o=o||{};if(!S.look9)S.look9={pic:0,back:0,title:0};S.look9.title=S.look9.title||0;G9D=Duel({level:lv,ease:o.ease,cut:o.cut,n0:o.n0});G9D.shown=G9D.n;G9D.jig={};S.fx=[];duelJob();var j0=G9D.t;$('job').style.maxWidth='360px';scene('own');
 S.own={frame:function(live){var G=G9D;if(live){if(window.PILOT)PILOTD(G);for(var d=S.dt;d>0&&!G.over;d-=.03)G.step(Math.min(.03,d));duelEv();if(G.over){var c=C;C={};c.end();}}drawDuel();}};
 var b=document.createElement('button');b.id='fcopy';b.className='g';b.style.cssText='position:relative;left:-8px';b.textContent='Press a flat copy (space bar)';b.onclick=function(){b.blur();if(C&&C.duel)G9D.drop();};$('row').innerHTML='';$('row').append(b);help(function(){return duelAt(G9D.move());});
 await new Promise(function(r){C={live:1,duel:1,down:duelDown,end:r};});C=null;off();$('job').style.maxWidth='';var G=G9D;S.flat={lost:!!G.lost,why:G.why,n:G.n,t:G.t,log:G.log,odd:G.odd,yowps:G.yowps,need:G.need};if(!G.lost&&!o.story)S.flatlv=Math.min(3,(S.flatlv||0)+1);S.own=null;G9D=null;return S.flat.n;}
addEventListener('keydown',function(e){if(e.code!=='Space'||!(C&&C.live&&C.duel))return;e.preventDefault();if(!e.repeat)G9D.drop();});
/* she makes the poster first: a picture, a colour, a top line */
async function make9(){var L=S.look9={pic:0,back:0,title:0},Q=[['pic',4,'Pick a picture for Kit\'s poster.','Kit has cut them all out of paper.'],['back',4,'Now pick the colours.','This is your poster. Make it yours.'],['title',3,'What should it say at the top?','Every part is loose, so you can still change it.']];
 for(var i=0;i<3;i++){var q=Q[i],n=q[1],xs=[];for(var j=0;j<n;j++)xs.push(683+(j-(n-1)/2)*200);
  job(q[2],q[3]);$('row').innerHTML='';scene('own');S.own={frame:function(){hall({fl:300,win:[]});pp([683-n*104,84,683+n*104,84,683+n*104+10,336,683-n*104-10,336],'#d8a670',5);xs.forEach(function(X,j){var K={pic:L.pic,back:L.back,title:L.title},hot=S.mouse&&Math.abs(S.mouse[0]-X)<90&&S.mouse[1]>80&&S.mouse[1]<340;K[q[0]]=j;post9(X,hot?92:100,172,K,{loose:1,e:hot?7:3});});person(6,120,344,{happy:1,up:1,look:1,s:1.1});}};
  help(function(){return{box:q[0]==='title'?[xs[0]-92,96,184,62]:[xs[0]-94,92,188,240],t:q[0]==='pic'?'Click the picture you like best.':q[0]==='back'?'Click the colours you like best.':'Click the top line you like best.'};});
  L[q[0]]=await new Promise(function(r){C={live:1,down:function(p){for(var j=0;j<n;j++)if(Math.abs(p[0]-xs[j])<92&&p[1]>84&&p[1]<336){C={};snd(660,.1);r(j);return;}}};if(window.PILOT)setTimeout(function(){r(i===2?1:1+i);},window.PILOT.q?900:2200);});}
 C=null;off();S.own=null;}
/* the test player on the page */
var PD9={n:0};function PILOTD(G){if(window.PILOT.lose&&!S.flat)return;if(G.t<PD9.last)PD9.n=0;PD9.last=G.t;var m=G.move(),k=m.a+(m.k||'')+(m.hand||'');if(k!==PD9.k){PD9.k=k;PD9.n=G.t+(window.PILOT.q?.35:.75)*(m.hand?.6:1);return;}if(G.t<PD9.n||m.a==='wait')return;PD9.k=null;if(m.a==='press')G.drop();else{var q=duelAt(m).at;S.mouse=q.slice();duelDown(q);}}
