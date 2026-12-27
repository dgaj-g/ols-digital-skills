/* Club night: everybody hides under a box, and one of them is Mrs Pringle. Drawing, clicks, words and help. Rules are in boxes.js. */
var BX=null,BT=['biscuit','pepper','say'],BN={biscuit:'Biscuit',pepper:'Pepper',say:'Say something!'},BI={biscuit:'🍪',pepper:'🧂',say:'💬'},
 BSAY=['BEEP','WHIRR','404','CLUNK','ZZZT','56','BUZZ','PING'],BPR=['Yes, dear?','Beep, love.','Is it teatime?','Toast?','Ooh, hello!'];
var RING0=[[0,100,55,84,92,40,99,-12,78,-62,30,-96,-24,-99,-74,-70,-98,-18,-90,42,-52,86],[4,96,62,80,97,28,88,-40,50,-88,-6,-99,-60,-82,-95,-30,-93,34,-56,82],[-6,99,48,90,94,46,96,-20,66,-78,10,-97,-50,-88,-90,-44,-97,16,-70,72]];
/* keep the shape of the three best holes she cut: 14 points each, whole numbers */
function rings9(){var l=(S.cutholes||[]).slice().sort(function(a,b){return b.n-a.n||b.a-a.a;}).slice(0,3);S.rings=l.length<3?null:l.map(function(o){var r=[],m=0,i,q;for(i=0;i<14;i++){q=o.p[Math.floor(i*o.p.length/14)];r.push(q[0]-o.x,q[1]-o.y);}for(i=0;i<28;i+=2)m=Math.max(m,Math.hypot(r[i],r[i+1]));return r.map(function(v){return Math.round(v/(m||1)*100);});});}
function bname(w){return w==='P'?'Mrs Pringle':BoxM[w].n;}
function bcard(i){return[430+i*176,335,i>1?192:166,40];}
function ringp(R,a,b,r){x.beginPath();for(var i=0;i<R.length;i+=2)i?x.lineTo(a+R[i]*r/100,b+R[i+1]*r/100):x.moveTo(a+R[i]*r/100,b+R[i+1]*r/100);x.closePath();}
function boxOne(H,b,i){var t=S.t,mv=H.moving(b)&&!b.up,run=H.st==='run'||H.st==='caught',hers=i===H.p,f=b.who==='P'?PRI:FOLK[b.who],tip=b.up?Math.min(1,(b.up>.25?1:b.up/.25)):0,a=b.x,y=b.y,st=mv?Math.sin(t*17+i)*11:0,big=b.sn>0&&(hers||i===H.copy);
 if(big){a+=Math.sin(t*60)*5;}y-=mv?Math.abs(Math.sin(t*17+i))*4:0;
 if(b.up){person(b.who==='P'?PRI:b.who,b.x,b.y+4,{s:.66,happy:hers,up:hers,cross:!hers});}
 else{x.fillStyle='rgba(40,25,70,.2)';x.beginPath();x.ellipse(a,b.y+6,58,9,0,0,7);x.fill();[-1,1].forEach(function(q){limb(a+q*15,y-22,a+q*15+q*st,b.y-1,10,'#495057');pp([a+q*15+q*st-7,b.y-3,a+q*15+q*st+12,b.y-3,a+q*15+q*st+13,b.y+5,a+q*15+q*st-8,b.y+5],'#2b1a3a',0);});}
 var w=52,T=y-96,B=y-14,lit=b.lit>=BoxSEE(H)&&!b.up,tl=mv?Math.sin(t*17+i)*2:0;
 if(tip){var z=a>1100?-1:1;x.save();x.translate(a+w*z,B-tip*30);x.rotate(tip*1.15*z);x.translate(-a-w*z,-B);}
 pp([a-w,T+tl,a+w,T-tl,a+w+4,B,a-w-4,B],lit?'#ffe8a3':['#dba066','#d2955a','#e0a86f'][i%3],5);pp([a-w,T+tl,a+w,T-tl,a+w-11,T-11,a-w+13,T-10],'#eec08d',0);
 if(lit){x.save();x.beginPath();x.rect(a-w+2,T+2,w*2-4,B-T-3);x.clip();person(b.who==='P'?PRI:b.who,a,B+56,{s:.78,happy:hers,wide:hers});x.restore();}
 else{x.fillStyle='rgba(120,65,20,.16)';for(var q=a-w+10;q<a+w-6;q+=13)x.fillRect(q,T+4,2,B-T-7);
  (S.rings||RING0).forEach(function(R,n){var c=[[a-25,T+31,18],[a+25,T+27,18],[a+1,T+60,16]][n];ringp(R,c[0],c[1],c[2]);x.fillStyle='#3b2413';x.fill();x.lineWidth=4;x.strokeStyle='#f7dcb4';x.stroke();if(n<2&&!b.up&&Math.sin(t*1.3+i*2)>-.93){x.fillStyle='#fff';x.beginPath();x.arc(c[0],c[1],7,0,7);x.fill();x.fillStyle='#1b1230';x.beginPath();x.arc(c[0]+Math.sin(t*1.7+i*3)*3,c[1]+1,3.4,0,7);x.fill();}});}
 if(tip)x.restore();
 if(b.lit>.05&&!lit&&!b.up){x.strokeStyle='#ffd43b';x.lineWidth=7;x.beginPath();x.arc(a,(T+B)/2,40,-1.57,-1.57+6.28*b.lit/BoxSEE(H));x.stroke();}
 if(H.st==='play'&&BX.over===i&&!b.up){x.strokeStyle='#1864ab';x.lineWidth=4;x.strokeRect(a-w-6,T-14,w*2+12,B-T+20);}
 if(H.said&&!b.up){var s=hers||i===H.copy?BPR[(BX.w+(hers?0:2))%BPR.length]:BX.say[i%BX.say.length];x.font='800 16px Nunito,Arial';var sw=Math.max(56,x.measureText(s).width+16);pp([a-sw/2,B-31,a+sw/2,B-33,a+sw/2,B-5,a-sw/2,B-6],'#fff',3);tx(s,a,B-19,16,'#1b2a41');}}
function drawBoxes(H,live){var t=S.t,left=Math.max(0,H.T-H.t),hot=left<13,L=BoxSL[10];S.clk=180-left/H.T*30;hall({fl:196,win:[[60,96],[640,60]]});
 BX.over=live?H.at(S.mouse[0],S.mouse[1]):-1;
 x.strokeStyle='#a0622d';x.lineWidth=7;x.lineCap='round';[[-22,-16],[22,16]].forEach(function(q){x.beginPath();x.moveTo(L[0]+q[0],L[1]+4);x.lineTo(L[0]+q[1],98);x.stroke();});x.lineWidth=5;for(var r=118;r<L[1];r+=24){x.beginPath();x.moveTo(L[0]-20,r);x.lineTo(L[0]+20,r);x.stroke();}
 person(6,62,326,{board:1,happy:H.got>=H.need,wide:hot&&H.got<H.need,up:H.got>=H.need});
 var o=H.b.map(function(b,i){return i;}).sort(function(a,b){return H.b[a].y-H.b[b].y;}),drawn=0;
 function runner(){drawn=1;var A=H.b[H.from],Z=H.b[H.to],k=Math.min(1,H.age/.95);if(H.st==='run')person(PRI,A.x+(Z.x-A.x)*k,A.y+(Z.y-A.y)*k+4,{s:.7,walk:1,wide:1,flip:Z.x<A.x});}
 o.forEach(function(i){if(H.st==='run'&&!drawn&&H.b[i].y>(H.b[H.from].y+H.b[H.to].y)/2)runner();var b=H.b[i];if(H.st==='dive'&&i===H.p){var k=H.age/(H.old?.45:1.7),h9=Math.max(0,1-k);person(PRI,b.x,b.y-20+h9*-46+(1-h9)*30,{s:.7,happy:1,up:1});}boxOne(H,b,i);});if(H.st==='run'&&!drawn)runner();
 var P=H.P();if(P.s===10&&!H.moving(P)&&!P.up){limb(P.x+30,P.y-84,1310,112,11,'#9c36b5');pp([1303,100,1318,100,1316,116,1304,116],'#ffe0c7',0);bub('Tick tock!',1196,150,160,19,P.x-40,P.y-70);}
 H.b.forEach(function(b,i){if(b.up&&i!==H.p)bub(BX.oi,Math.max(140,Math.min(1200,b.x)),b.y-150<96?b.y+4:b.y-166,230,18,b.x,b.y-104);if(b.sn>.5){var g=i===H.p||i===H.copy;if(g)bub('ACHOO!',Math.max(120,b.x),b.y-116,200,27,b.x,b.y-90);else tx('tchoo',b.x+44,b.y-104,15,'#495057');}});
 if(H.st==='caught')bub(BX.cry,Math.max(170,Math.min(1190,P.x)),Math.max(112,P.y-190),260,21,P.x,P.y-120);
 if(H.bait)E('🍪',H.bait.x,H.bait.y+Math.sin(t*5)*2,36);
 if(H.cloud)for(var j=0;j<11;j++){x.fillStyle='rgba(90,90,90,'+Math.max(0,.42-H.cloud.age*.2)+')';x.beginPath();x.arc(H.cloud.x+Math.sin(j*2.1)*Math.min(1,H.cloud.age*2)*150,H.cloud.y-20+Math.cos(j*1.7)*Math.min(1,H.cloud.age*2)*66,18+H.cloud.age*9,0,7);x.fill();}
 if(live&&BX.tool)E(BI[BX.tool],S.mouse[0]+18,S.mouse[1]-18,34);
 BT.forEach(function(k,i){var c=bcard(i),rd=H.cd[k]<=0,on=BX.tool===k;pp([c[0],c[1],c[0]+c[2],c[1]-2,c[0]+c[2]+1,c[1]+c[3],c[0]-1,c[1]+c[3]+1],on?'#fff3bf':'#fff',4);if(on){x.strokeStyle='#e8590c';x.lineWidth=5;x.strokeRect(c[0]+1,c[1]+1,c[2]-2,c[3]-2);}x.globalAlpha=rd?1:.4;E(BI[k],c[0]+21,c[1]+20,24);tx((i+1)+'. '+BN[k],c[0]+40,c[1]+20,16,'#1d1230','left');x.globalAlpha=1;if(!rd){x.fillStyle='#1864ab';x.fillRect(c[0]+4,c[1]+c[3]-6,(c[2]-8)*(1-H.cd[k]/BoxCD[k]),4);}});
 pp([862,10,1228,8,1230,76,860,78],'#fff',0);tx(H.got>=H.need?'Caught '+H.got+'. The club is safe!':'Caught: '+H.got+' of '+H.need,876,28,20,H.got>=H.need?'#2b8a3e':'#1d1230','left');tx(Math.ceil(left)+' s',1214,28,20,hot?'#c92a2a':'#1d1230','right');
 var N=Math.max(H.need,H.got);for(j=0;j<N;j++){x.fillStyle=j<H.got?'#2f9e44':'#dee2e6';x.fillRect(876+j*337/N,43,337/N-4,11);}x.fillStyle='#ffe3e3';x.fillRect(876,61,337,8);x.fillStyle=hot?(Math.sin(t*16)>0?'#e03131':'#ff8787'):'#f59f00';x.fillRect(876,61,337*left/H.T,8);
 if(hot&&live&&Math.ceil(left)!==BX.tk){BX.tk=Math.ceil(left);snd(BX.tk%2?760:620,.06,'square',.06);}fxs();}
var TOLDB={};function tellB(k,a,b){if(TOLDB[k])return;TOLDB[k]=1;job(a,b);BX.told=S.t+5;}
function steadyB(H){if(H.got>=H.need)job('The club is safe! Keep going.','How many more times can you catch her?');else job('Find Mrs Pringle. Click her box.','Catch her six times before nine o\'clock.');}
function evB(H,v){var k=v[0],a=v[1],b=typeof a==='number'&&H.b[a];
 if(k==='caught'){BX.cry=CRY9[(H.got-1)%CRY9.length];BX.tool='';snd(784,.15,'triangle',.14);setTimeout(function(){snd(1047,.25,'triangle',.14);},110/SP);S.shake=.12;fx('Got her!',b.x,b.y+14);tellB('caught','Got her! Watch where she runs.','Then follow that box with your eyes.');}
 else if(k==='safe'){S.party=1;[523,659,784,1047].forEach(function(f,i){setTimeout(function(){snd(f,.3,'triangle',.14);},i*110/SP);});TOLDB.safe=0;tellB('safe','Six times! The club is safe!','There is still time. Can you beat your best?');}
 else if(k==='wrong'){BX.oi=['Oi! I am playing!','Shut the lid!','Not me!','Do I look like her?'][H.wrong%4];snd(170,.25,'square',.08);fx('4 seconds lost',b.x,b.y+2,'#c92a2a');tellB('wrong','That was '+bname(b.who)+'. You lost four seconds.','Hold the mouse on a box first, to see who is inside.');}
 else if(k==='run')snd(300,.5,'triangle',.08,700);
 else if(k==='shuffle'){snd(180,.4,'sawtooth',.06,320);tellB('shuffle','She is under a box. Follow it!','They are all mixing themselves up.');}
 else if(k==='play'){snd(620,.08,'triangle',.08);tellB('play','Which one is she? Click her box.','Hold the mouse on a box to see who is inside.');}
 else if(k==='copy')tellB('copy',bname(H.b[H.copy].who)+' is copying her now!','Two of them sound like her. Use the light to be sure.');
 else if(k==='biscuit'){snd(520,.12,'sine',.1);tellB('biscuit','Two boxes are coming for the biscuit.','She is one of them. '+bname(H.cfg.who[0])+' likes biscuits too.');}
 else if(k==='pepper'){snd(900,.3,'sawtooth',.1,200);tellB('pepper','Look for the biggest sneeze.','Small sneezes are not her.');}
 else if(k==='say'){BX.w++;snd(330,.12,'square',.07);snd(500,.2,'square',.05);tellB('say','Read what is on every box.','One of them does not sound like a machine.');}
 else if(k==='bolt'){snd(300,.4,'sawtooth',.1,800);fx('She saw your light!',H.P().x,H.P().y-30,'#c92a2a');tellB('bolt','You looked too long, so she ran.','When you see her, click straight away.');}
 else if(k==='sneak'){snd(140,.4,'sine',.1);tellB('sneak','One box is creeping to the clock!','That is Mrs Pringle. Click it before she gets there.');}
 else if(k==='push'){snd(200,.5,'square',.1,90);S.shake=.3;fx('She pushed the clock on! 7 seconds lost',1080,120,'#c92a2a');tellB('push','She pushed the clock on by seven seconds!','When a box goes to the ladder, click it.');}}
function pickB(H,k){if(H.st!=='play'){fx('Wait until the boxes stop',683,318,'#495057');return;}if(H.cd[k]>0){fx(BN[k].replace('!','')+' is not ready yet',bcard(BT.indexOf(k))[0]+83,318,'#495057');return;}if(k==='say'){H.use('say');return;}BX.tool=BX.tool===k?'':k;snd(440,.06,'triangle',.08);if(BX.tool)tellB('pick'+k,k==='biscuit'?'She cannot walk past a biscuit.':'Pepper makes everybody near it sneeze.','Now click the floor where you want it.');}
function helpB(H){var P=H.P(),b=function(q,t){return{at:[q.x,q.y-52],r:66,track:1,t:t};},c=function(k,t){var q=bcard(BT.indexOf(k));return{at:[q[0]+83,q[1]+20],box:[q[0]-5,q[1]-5,q[2]+10,q[3]+10],track:1,t:t};};
 if(H.st==='caught')return b(P,'You caught her. Now watch where she runs.');if(H.st==='run')return b(H.b[H.to],'She is running to this box. Keep your eyes on it.');
 if(H.st==='dive')return b(P,'She is getting under this box. Keep your eyes on it until the boxes stop.');if(H.st==='shuffle')return b(P,'She is under this box. Keep your eyes on it until the boxes stop.');
 if(P.lit>=BoxSEE(H))return b(P,'It is Mrs Pringle! Click the box now.');if(P.s===10)return b(P,'She is going to push the clock on. Click this box!');
 if(BX.tool)return b(P,BX.tool==='biscuit'?'Click here to put the biscuit down.':'Click here to throw the pepper.');
 if(P.sn>0)return b(P,'That was the biggest sneeze. Hold the mouse here to see who it is.');
 if(H.said)return b(P,'This one does not sound like a machine. Hold the mouse here.');
 if(P.lit>0)return b(P,'Keep the mouse on this box. The light shows who is inside. If it is Mrs Pringle, click.');
 var k=BT.slice().reverse().filter(function(k){return H.ready(k);})[0];if(k&&H.age>3)return c(k,{say:'Click "3. Say something!" and read what each box says.',pepper:'Click "2. Pepper", then click a group of boxes.',biscuit:'Click "1. Biscuit", then click the floor. She will come to it.'}[k]);
 return b(P,'Hold the mouse on this box. The light shows who is inside.');}
/* the walking programs play like a person who sometimes loses track */
function pilotB(H){var q=PILOT.q,B=BX.bot;if(PILOT.lose&&!H.cfg.ease){H.t+=S.dt*2;return;}if(H.st!=='play'){B.i=-1;B.n=0;S.mouse=[683,350];return;}var P=H.P();if(P.s===10&&B.i!==H.p){B.i=H.p;B.at=S.t+(q?.3:.7);}
 if(B.i<0){B.i=Math.random()<(q?.95-.04*H.got:.74-.06*H.got)?H.p:Math.floor(Math.random()*H.b.length);B.at=S.t+(q?.25:.6);B.no={};}
 if(S.t<B.at)return;var b=H.b[B.i];S.mouse=[b.x,b.y-50];if(b.lit<BoxSEE(H)+(q?.12:.3))return;if(B.i===H.p){H.lift(B.i);B.i=-1;return;}
 B.no[B.i]=1;var k=q||B.n++%2?BT.slice().reverse().filter(function(k){return H.ready(k);})[0]:0;if(k){if(k==='say')H.use(k);else H.use(k,683,270);B.i=Math.random()<.6||H.copy<0?H.p:H.copy;B.at=S.t+(q?.6:1.4);return;}
 var l=H.b.map(function(_,i){return i;}).filter(function(i){return!B.no[i];});B.i=l.length?l[Math.floor(Math.random()*l.length)]:H.p;B.at=S.t+(q?.15:.4);}
async function box9(){var got=0;for(var L=0;;L++){var who=people9().filter(function(i){return i!==6;}).slice(0,7),H=Boxes({who:who,ease:L?1:0,got:got,hard:S.boxlv||0}),st=H.step;
  H.step=function(d){st(d,S.mouse[0],S.mouse[1]);};H.move=function(){return H;};BX={H:H,tool:'',w:0,oi:'',cry:'',told:0,over:-1,tk:0,bot:{i:-1,n:0},say:(S.words||[]).filter(function(w){return w&&w.length<11;}).slice(0,4).concat(BSAY).slice(0,8)};if(BX.say.length<8)BX.say=BSAY;
  G.mark(L?'boxes again':'boxes');S.party=0;
  await owngame({G:H,wide:620,job:L?['Gerry is watching the clock. Quick!',got?'You have caught her '+(got===1?'once':got+' times')+'. Get to six.':'You need to catch her six times.']:['Watch Mrs Pringle. She is getting under a box.','Follow that box!'],
   draw:function(l){drawBoxes(H,l);if(l&&BX.told&&S.t>BX.told&&!H.ev.length){BX.told=0;steadyB(H);}},ev:function(v){evB(H,v);},
   down:function(p){for(var i=0;i<3;i++){var c=bcard(i);if(p[0]>c[0]&&p[0]<c[0]+c[2]&&p[1]>c[1]-2){pickB(H,BT[i]);return;}}if(H.st!=='play')return;if(BX.tool){var k=BX.tool;BX.tool='';H.use(k,Math.max(150,Math.min(1140,p[0])),Math.max(200,Math.min(318,p[1])));return;}var h=H.at(p[0],p[1]);if(h>=0)H.lift(h);},
   key:function(k){var n=['Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3'].indexOf(k);if(n>=0)pickB(H,BT[n%3]);},at:function(){return helpB(H);},pilot:pilotB,linger:.7});
  got=H.got;if(got>=H.need){S.boxlv=Math.min(3,(S.boxlv||0)+1);return got;}
  S.clk=180;S.party=0;cast({box:1,note:1,nx:915,ny:150,girl:null,who:[['ME',560,{wide:1}],['G',440,{wide:1}],[6,320,{wide:1,board:1}],['P',1080,{up:1}],[0,1190,{look:-1}]],say:['Is that it? Have I nowhere to go?',300,120,320,206]});snd(300,.8,'sawtooth',.12,120);
  job('Nine o\'clock. You caught her '+(got===1?'once':got?got+' times':'no times')+'. You needed six.','Gerry looks at his watch. "Wait! That clock is a minute fast!"');await row([{t:'One more go',v:1,g:1}]);}}
