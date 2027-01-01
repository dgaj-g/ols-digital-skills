/* START (convince them) and CLUB NIGHT (the hunt). Rules are in belief.js and hunt.js; this is what she sees. */
var CROWD=[[1,110],[4,215],[0,320],[6,470,{board:1}],['G',872],['P',1010],[8,1130],[3,1240]];
function crowd(o,own){return CROWD.map(function(w){return[w[0],w[1],Object.assign({},w[2]||{},typeof o==='function'?o(w[0]):o,(own||{})[w[0]]||{})];});}
/* ---------- START ---------- */
var B9=.55;
S.belief=null;
function drawBelief(){if(S.belief===null)return;S.bshow=S.bshow===undefined?S.belief:S.bshow+(S.belief-S.bshow)*Math.min(1,S.dt*5);var a=572,b=62,w=322,v=S.bshow,low=v<.3;pp([a-12,b-25,a+w+12,b-28,a+w+14,b+27,a-10,b+29],'#fff',0);tx('A girl',a+4,b-11,16,'#c92a2a','left');tx('A real machine',a+w-4,b-11,16,'#2b8a3e','right');x.fillStyle='#e9ecef';x.fillRect(a,b+1,w,15);x.fillStyle=low?'#e03131':v>.75?'#2f9e44':'#f59f00';x.fillRect(a,b+1,w*Math.max(.02,Math.min(1,v)),15);}
async function pSay(){B9=S.belief=.55;S.bshow=undefined;
 for(var i=0;i<BELIEF_ASK.length;i++){var A=BELIEF_ASK[i];
  cast(round({who:crowd({},{P:{cross:1,up:1},G:{wide:1}}),say:[A.q,1064,108,1022,146]}));snd(180,.12,'square',.12);setTimeout(function(){snd(180,.12,'square',.12);},180/SP);
  job(i===0?'You are hiding inside the machine. Answer her!':i===1?'She does not give up. Quick!':'One more question.',i===0?'If they work out it is you, club night is over.':'What would a machine say?');
  $('row').innerHTML='';var said=null,t0=S.t,T=A.s,EX=['56 beep','error error','one battery'][i];S.fuse=function(){return Math.max(0,1-(S.t-t0)/T);};
  ask('Type your answer',"Say it",30,null,EX).then(function(v){said=v;});S.ask9=1;while(said===null&&S.fuse()>0)await wait(60);if(said===null){var ip=document.querySelector('#row input');if(ip)said=ip.value.trim().replace(/[<>]/g,'')||null;}S.fuse=null;S.ask9=0;$('row').innerHTML='';idle();
  if(said){S.words.push(said);S.said=S.said||said;snd(300,.1,'square',.1);snd(450,.25,'square',.08);}
  var r=belief(i,said||'');B9=S.belief=Math.max(0,Math.min(1,B9+r.d));var good=r.d>0,out=B9<=0;
  cast(round({girl:out?{wide:1}:null,who:crowd(function(k){return good?{happy:1,up:k===0||k===4}:{look:k==='P'?-1:1,wide:!!out};},{P:good?{cross:1,happy:0,up:0}:{cross:1,up:1,happy:0},G:good?{happy:1}:{wide:1}}),says:(said?[[said,683,130,683,152,280]]:[]).concat([[r.say,good?320:1064,108,good?320:1022,146,240]])}));
  if(good){snd(523,.12,'triangle',.14);snd(784,.2,'triangle',.12);}else snd(220,.4,'sawtooth',.1,140);
  if(out){S.shake=.4;job('The lid is lifting!','Gerry sits on it. "It is only the wiring! Give it a minute."');B9=S.belief=.35;}
  else job(good?'They think it is a real machine!':'Uh oh. That sounded like a girl.',good?'Keep it up.':'They are starting to wonder.');
  await row([{t:i<2?'Next question':'Phew!',v:1,g:1}]);}
 S.belief=null;}
async function pStart2(){G.mark('start');
 cast({box:1,girl:{},who:[['G',470,{up:1}],[6,320,{board:1}],['P',1060,{cross:1}]],say:['There is a girl in that box. I know it!',1010,112,1010,146,250]});
 job('Gerry runs your chess club. He promised everybody a machine that answers questions.','It is not built yet, so you are hiding inside the box. Mrs Pringle wants to catch you.');await row([{t:'Shut the lid',v:1,g:1}]);await pSay();
 cast({box:1,girl:{wide:1},note:1,nx:915,ny:150,who:[['G',470,{up:1}],[6,320,{board:1}],['P',1060,{cross:1}]],say:['I have nowhere else to go on a Friday.',290,150,320,200]});
 job('The chess club shuts for good at nine tonight.','Members left because nobody answered their questions. The club stays open only if this machine works.');await row([{t:'So what is the plan?',v:1,g:1}]);
 cast({box:1,girl:{wide:1},note:1,nx:915,ny:150,who:[['G',470,{up:1,wide:1}],[6,320,{board:1}],['P',1060,{cross:1}]],say:['Quick! They are coming back at half past six!',250,120,440,176]});
 job('Today you test a prototype.','A prototype is an early version you try on real people first. Tonight, that is you in a box.');await row([{t:'Get ready in the box',v:1,g:1}]);await stories9();}
/* ---------- CLUB NIGHT ---------- */
var N9=null,TOOL='torch',NB={a:318,b:982,t:118,f:316},TK=['torch','biscuit','pepper','boo','ear'],CTN={torch:'Torch',biscuit:'Biscuit',pepper:'Pepper',boo:'Boo!',ear:'Listen'},TI={torch:'🔦',biscuit:'🍪',pepper:'🧂',boo:'📢',ear:'👂'};
function NX(v){return NB.a+22+v*(NB.b-NB.a-44)/100;}
function tcard(i){return[318+i*134,325,128,49];}
function setHoles(){var F=(S.front||DEF()),h=HuntHoles(F),l=h.map(function(q,i){var b=F[i],ht={S:40,M:50,L:62}[b.s];return{i:i,q:q,a:NX(q.x),w:2*q.r*6.2-8,h:ht,y:136+(b.y/250)*(NB.f-150-ht)};}).sort(function(p,q){return p.y-q.y;});
 l.forEach(function(o,n){for(var j=0;j<n;j++)if(Math.abs(l[j].a-o.a)<(l[j].w+o.w)/2+8)o.y=Math.max(o.y,l[j].y+l[j].h+7);});for(var n=l.length-1,lim;n>=0;n--){lim=NB.f-10-l[n].h;for(var j=n+1;j<l.length;j++)if(Math.abs(l[j].a-l[n].a)<(l[j].w+l[n].w)/2+8)lim=Math.min(lim,l[j].y-l[n].h-7);l[n].y=Math.min(l[n].y,lim);}
 return l.sort(function(p,q){return p.i-q.i;});}
function HuntHoles(F){var W={S:9,M:14,L:20};return F.map(function(b){return{x:8+84*b.x/430,r:W[b.s]/2+2,low:b.y>=125};});}
var V9=null;
function people9(){var m=(S.miss||[]),l=[1,4,0,6,2,8,3,5,7,9].filter(function(i){return m.indexOf(i)<0;}).concat(m);return l;}
function drawHunt(){var H=N9.H,P=H.P,px=NX(P.x),t=S.t;hall({fl:300,win:[[60,110],[1010,112]]});
 var L=N9.who,SL=[45,1328,105,1268,165,1208,225,1148,280,1088],here=L.length-N9.miss;
 L.forEach(function(id,n){var back=n>=here,a=SL[n];if(back){if(!N9.back)return;var k=Math.min(1,(t-N9.back)/1.4);a=1500+(a-1500)*k;}var up=n<H.hands;person(id,a,326,{happy:up||t<N9.laugh,up:up,look:a<650?1:-1,wide:!!H.beam});});
 var cg=P.st==='caught';if(cg)person(PRI,px,NB.f+3-62*Math.min(1,(t-N9.pop)/.14),{wide:0,happy:1,up:1});
 pp([NB.a,NB.t,NB.b,NB.t-4,NB.b+3,NB.f+4,NB.a-3,NB.f+2],'#d9975a',6);x.fillStyle='rgba(120,65,20,.14)';for(var i=NB.a+10;i<NB.b-8;i+=16)x.fillRect(i,NB.t+3,2,NB.f-NB.t-4);
 V9.forEach(function(o){var lit=H.beam&&H.beam.i===o.i&&H.beam.age>.45,a=o.a-o.w/2,pts=[a,o.y+2,a+o.w,o.y-2,a+o.w-2,o.y+o.h,a+3,o.y+o.h+2];
  x.save();x.beginPath();x.moveTo(pts[0],pts[1]);for(var j=2;j<8;j+=2)x.lineTo(pts[j],pts[j+1]);x.closePath();x.clip();x.fillStyle=lit?'#fff3bf':'#4a2d18';x.fillRect(a-4,o.y-6,o.w+8,o.h+12);
  if(!cg)person(PRI,px,NB.f+3,{duck:P.duck,walk:P.st==='walk'||P.st==='lure'||P.st==='run'||P.st==='flee',wide:P.st==='caught'||P.st==='run',happy:P.st==='caught'||P.st==='eat',flip:P.face<0});
  if(!lit){x.fillStyle='rgba(40,20,8,.34)';x.fillRect(a-4,o.y-6,o.w+8,o.h+12);}x.restore();
  x.strokeStyle='#f3cf9b';x.lineWidth=5;x.lineJoin='round';x.beginPath();x.moveTo(pts[0],pts[1]);for(j=2;j<8;j+=2)x.lineTo(pts[j],pts[j+1]);x.closePath();x.stroke();
  var m=S.mouse,over=!H.over&&Math.abs(m[0]-o.a)<o.w/2+6&&m[1]>o.y-8&&m[1]<o.y+o.h+8;if(over){x.strokeStyle='#1864ab';x.lineWidth=4;x.strokeRect(a-6,o.y-7,o.w+12,o.h+14);}
  if(H.beam&&H.beam.i===o.i&&!lit){x.strokeStyle='#ffd43b';x.lineWidth=7;x.beginPath();x.arc(o.a,o.y+o.h/2,o.w*(.9-H.beam.age),0,7);x.stroke();}
  if(H.bait&&H.bait.i===o.i)E('🍪',o.a+Math.sin(t*3)*3,o.y+o.h+4,30);
  if(H.cloud&&H.cloud.i===o.i)for(j=0;j<7;j++){x.fillStyle='rgba(90,90,90,'+(.5-H.cloud.age*.27)+')';x.beginPath();x.arc(o.a+Math.sin(j*2.1)*H.cloud.age*50,o.y+o.h/2+Math.cos(j*1.7)*H.cloud.age*24,9+H.cloud.age*6,0,7);x.fill();}});
 /* what gives her away: the card bulges, she giggles, and with "Listen" her steps show */
 if(P.st==='wait'&&!H.over){x.strokeStyle='#8f5a28';x.lineWidth=4;for(i=0;i<3;i++){x.beginPath();x.arc(px,(NB.t+NB.f)/2+20,26+i*13+Math.sin(t*16)*2,-1,1);x.stroke();x.beginPath();x.arc(px,(NB.t+NB.f)/2+20,26+i*13+Math.sin(t*16)*2,2.14,4.14);x.stroke();}}
 if(H.hear>0){E('👣',px,NB.t-14+Math.abs(Math.sin(t*9))*-7,34);}
 if(P.st==='sneeze')bub('ACHOO!',px,NB.t-12,200,22,px,NB.t+20);if(P.st==='puff'&&!(N9.shout&&t<N9.shout[2]))bub('Puff, puff!',px,NB.t-12,200,20,px,NB.t+20);if(P.st==='eat')bub('Mmm. Custard cream.',px,NB.t-12,260,20,px,NB.t+20);
 if(cg){var sd=px<650?1:-1;bub(N9.line,px+sd*180,104,260,21,px+sd*38,104);}
 if(N9.shout&&t<N9.shout[2])bub(N9.shout[0],N9.shout[1],NB.t-10,280,22,N9.shout[1],NB.t+30);
 if(C&&C.live)TK.forEach(function(k,i){var c=tcard(i),rd=H.cd[k]<=0,on=TOOL===k,nf=k!=='torch'&&H.prev===k,f=1-H.cd[k]/HuntCD[k];pp([c[0],c[1],c[0]+c[2],c[1]-2,c[0]+c[2]+1,c[1]+c[3],c[0]-1,c[1]+c[3]+1],on?'#fff3bf':'#fff',0);if(on){x.strokeStyle='#e8590c';x.lineWidth=5;x.strokeRect(c[0]+1,c[1]+1,c[2]-2,c[3]-2);}
  x.globalAlpha=rd?1:.4;E(TI[k],c[0]+27,c[1]+24,28);tx((i+1)+'. '+CTN[k],c[0]+50,c[1]+19,17,'#1d1230','left');x.globalAlpha=1;tx(!rd?'Not ready':H.made[k]?'1 hand':'2 hands',c[0]+50,c[1]+37,13,rd&&!H.made[k]?'#2b8a3e':'#495057','left');if(!rd){x.fillStyle='#1864ab';x.fillRect(c[0]+4,c[1]+c[3]-6,(c[2]-8)*f,4);}});
 var left=Math.max(0,H.T-H.t),hot=left<12;pp([862,10,1228,8,1230,76,860,78],'#fff',0);tx(H.hands>=7?'The club is safe! Get all 11.':'Hands up: '+H.hands+' of 7',876,28,20,H.hands>=7?'#2b8a3e':'#1d1230','left');for(i=0;i<11;i++){x.fillStyle=i<H.hands?'#2f9e44':i<7?'#dee2e6':'#f1f3f5';x.fillRect(876+i*31,43,27,11);}x.fillStyle='#ffe3e3';x.fillRect(876,61,337,8);x.fillStyle=hot?(Math.sin(t*16)>0?'#e03131':'#ff8787'):'#f59f00';x.fillRect(876,61,337*left/62,8);fxs();}
function hitHole(p){var r=-1;V9.forEach(function(o){if(Math.abs(p[0]-o.a)<o.w/2+8&&p[1]>o.y-9&&p[1]<o.y+o.h+9)r=o.i;});return r;}
function down9(p){for(var i=0;i<5;i++){var c=tcard(i);if(p[0]>c[0]&&p[0]<c[0]+c[2]&&p[1]>c[1]){pick9(TK[i]);return;}}var h=hitHole(p);if(h<0)return;var k=TOOL;if(N9.H.use(k,h)){if(k!=='torch')TOOL='torch';if(k==='boo'){N9.shout=[(S.words[N9.w++%Math.max(1,S.words.length)]||'BOO')+'!',V9[h].a,S.t+1.4];}}}
function pick9(k){var H=N9.H;if(H.cd[k]>0){fx(CTN[k]+' is not ready yet',tcard(TK.indexOf(k))[0]+64,300,'#868e96');return;}TOOL=k;snd(440,.06,'triangle',.08);if(k!=='torch')tell9('pick'+k,{biscuit:'Biscuit: she cannot walk past one.',pepper:'Pepper: use it close to her.',boo:'Boo: she runs from the noise.',ear:'Listen: hear where she walks.'}[k],'Now click one of your holes.');}
addEventListener('keydown',function(e){if(!(C&&C.live&&C.hunt9))return;var n='12345'.indexOf(e.key);if(n>=0&&e.key){e.preventDefault();pick9(TK[n]);}});
var CRY9=['Oh, you are good!','Not again!','Mind my cardigan!','How do you DO that?','Stop, my sides hurt!','I am too old for this!','You again!'];
/* each line is said once, the first time it matters; then one steady line */
var TOLD9={};function tell9(k,a,b){if(TOLD9[k])return;TOLD9[k]=1;job(a,b);N9.told=S.t+4;}
function ev9(){var H=N9.H;if(N9.told&&S.t>N9.told&&!H.ev.length){N9.told=0;if(H.hands<7)job('Catch Mrs Pringle with the torch.','You need seven hands by nine o\'clock.');else job('The club is safe!','Can you get all eleven?');}H.ev.splice(0).forEach(function(v){var k=v[0],a=v[1];
 if(k==='caught'){N9.line=CRY9[(H.catches-1)%CRY9.length];N9.laugh=S.t+1.6;snd(784,.15,'triangle',.14);setTimeout(function(){snd(1047,.25,'triangle',.14);},110/SP);S.shake=.12;fx('+'+a.n+(a.n>1?' hands':' hand'),NX(H.P.x),172);N9.pop=S.t;
  var was=H.hands-a.n;if(was<7&&H.hands>=7){S.party=1;[523,659,784,1047].forEach(function(f,i){setTimeout(function(){snd(f,.3,'triangle',.14);},i*110/SP);});job('Seven hands! The club is safe!','There is still time. Can you get all eleven?');}
  else tell9(a.fresh?'fresh':'stale',a.fresh?(a.how==='torch'?'Got her! Two hands go up.':CTN[a.how].replace('!','')+' worked! Two hands go up.'):'Got her! One hand goes up.',a.fresh?'A trick you have not used yet gets two hands.':'They have seen that one. Try something new.');
  if(N9.miss&&!N9.back&&H.hands>=4){N9.back=S.t;N9.shout=['I heard laughing from the bus stop!',1130,S.t+2.2];}}
 else if(k==='miss'){snd(200,.12,'sine',.1);fx('Nobody there!',V9[a].a,V9[a].y-20,'#868e96');}
 else if(k==='wind')snd(600,.08,'triangle',.06);
 else if(k==='biscuit'){snd(520,.12,'sine',.1);tell9('biscuit','She can smell it. Wait for her to reach it.','Then click that hole with the torch.');}
 else if(k==='nibble')snd(300,.2,'square',.06);
 else if(k==='sneeze'){snd(900,.3,'sawtooth',.12,200);tell9('sneeze','She is sneezing. Torch, quick!','Click the hole where you can see her.');}
 else if(k==='boo'){snd(150,.4,'sawtooth',.14);tell9('boo','She is running. Watch the other holes!','She stops to puff when she gets there.');}
 else if(k==='ear'){snd(330,.1,'sine',.1);tell9('ear','Follow the footsteps.','Get your torch to a hole before she passes it.');}
 else if(k==='nofool'){snd(180,.2,'square',.08);tell9('nofool','She will not fall for that twice in a row.','Try a different trick next.');}
 else if(k==='nothing'){snd(180,.2,'square',.08);tell9('nothing','She was too far from that hole.','Watch for the card bulging. That is where she is.');}});}
function near9(){var H=N9.H;return V9.slice().sort(function(a,b){return Math.abs(H.cfg.holes[a.i].x-H.P.x)-Math.abs(H.cfg.holes[b.i].x-H.P.x);})[0];}
function mid9(o){return[o.a,o.y+o.h/2];}
function help9(){var H=N9.H,P=H.P,s=H.seen(),tc=function(k,t){var c=tcard(TK.indexOf(k));return{at:[c[0]+64,c[1]+24],box:[c[0]-6,c[1]-6,c[2]+12,c[3]+12],track:1,t:t};};
 if(H.beam||P.st==='caught'||P.st==='flee')return{at:mid9(near9()),r:60,track:1,t:'Wait a moment. She is on the move.'};
 if(H.bait&&P.st==='lure')return{at:mid9(V9[H.bait.i]),r:60,track:1,t:'She is on her way here. Click when you can see her.'};
 if(s>=0&&H.ready('torch'))return TOOL==='torch'?{at:mid9(V9[s]),r:60,track:1,t:'She is behind this hole. Click it now!'}:tc('torch','Click the torch first.');
 if(['sneeze','eat','puff'].indexOf(P.st)>=0)return{at:mid9(near9()),r:60,track:1,t:H.ready('torch')?'She is at this hole. Click it with the torch!':'She is at this hole. Wait until the torch is ready, then click the hole.'};
 if(P.st==='run')return{at:mid9(V9.slice().sort(function(a,b){return Math.abs(H.cfg.holes[a.i].x-P.to)-Math.abs(H.cfg.holes[b.i].x-P.to);})[0]),r:60,track:1,t:'She is running to this hole. Get ready to click it.'};
 if(TOOL!=='torch')return{at:mid9(near9()),r:60,track:1,t:'Click this hole. She is closest to this one.'};
 var k=['biscuit','pepper','boo','ear'].filter(function(k){return H.ready(k)&&H.prev!==k;}).sort(function(a,b){return(H.made[a]?1:0)-(H.made[b]?1:0);})[0];if(k&&!H.hear)return tc(k,H.made[k]?k==='ear'?'Click "5. Listen". You will hear where she is walking.':'Click "'+(TK.indexOf(k)+1)+'. '+CTN[k]+'". Then click a hole to bring her to it.':k==='ear'?'Click "5. Listen" to hear where she is. If you catch her, two hands go up.':'Click "'+(TK.indexOf(k)+1)+'. '+CTN[k]+'". Then click a hole near her. The first time it works, two hands go up.');
 return{at:mid9(near9()),r:60,track:1,t:'Watch this hole. Click it when you see her.'};}
async function hunt9(){var hands=0,made={},L=0;for(;;L++){V9=setHoles();N9={H:Hunt({holes:HuntHoles(S.front||DEF()),T:L?40:62-(S.torchx&&S.torchlv>1?6:0),hands:hands,made:made,ease:L?1:0,hard:S.torchx?S.torchlv||0:0}),who:people9(),miss:(S.miss||[]).length,back:0,laugh:0,line:'',w:0};TOOL='torch';S.scene='hunt';$('s').className='hunt';
  if(L&&hands>=4)N9.back=S.t-2;job(L?'Gerry is holding the clock. Quick!':'Mrs Pringle is hiding. Catch her with the torch!',L?!hands?'Click her when you see her behind a hole. Get to seven.':'Your '+hands+(hands===1?' hand is':' hands are')+' still up. Get to seven.':'Wait until you see her behind a hole, then click it.');
  help(function(){return{el:$('row').firstChild,t:'Click here to start the hunt.'};});await row([{t:L?'Go!':'Lights on!',v:1,g:1}]);G.mark(L?'hunt again':'hunt');help(help9);
  await new Promise(function(r){C={live:1,hunt9:1,down:down9,end:r};});C=null;off();hands=N9.H.hands;made=N9.H.made;$('s').className='';S.left9=Math.round(N9.H.T-N9.H.t);if(hands>=7)return hands;
  S.clk=179;S.party=0;var up=0;cast({box:1,note:1,nx:915,ny:150,girl:null,who:crowd(function(k){return{fold:up++>=hands,up:up<=hands,look:1};},{P:{up:0,fold:0}}).filter(function(w){return w[0]!=='P';}),say:['One more go? I was just getting comfy.',683,112,683,152]});snd(300,.8,'sawtooth',.12,120);
  job(hands?'Nine o\'clock, and only '+hands+(hands===1?' hand.':' hands.'):'Nine o\'clock, and no hands are up.','Gerry climbs up and holds the hands of the clock. "It is not nine YET!"');await row([{t:'One more go',v:1,g:1}]);}}
async function pClub(){S.front=S.front||DEF();for(var again=0;;again=1){S.clk=150;S.party=0;if(!again){
   cast(round({who:crowd({happy:1,up:1},{P:{cross:1,up:0,happy:0}}),says:[['Me first!',215,112,215,146,160],['Is it my turn?',1130,112,1130,146,200]]}));S.shake=.5;snd(120,.5,'square',.12);job('Half past eight. They all ask at once!','The machine is shaking. It cannot keep up.');await row([{t:'Hold on tight',v:1,g:1}]);
   cast(round({girl:{wide:1},who:crowd({wide:1},{P:{up:1}}),say:['There is a GIRL in here!',1010,118,1010,146]}));S.shake=.5;snd(300,1,'triangle',.15,900);job('Mrs Pringle pulls off the lid.','Nobody says a word.');await row([{t:'Um. Hello?',v:1,g:1}]);
   cast(round({girl:{happy:1,up:1},who:crowd({happy:1},{P:{cross:0,look:-1}}),say:['I want a go in the box!',215,112,215,146]}));job('Then they all start to laugh.','Everybody wants to be the machine. Gerry runs to get more boxes.');await row([{t:'Bring them in',v:1,g:1}]);
   cast(round({girl:{happy:1,up:1},who:crowd({happy:1},{P:{cross:0,look:-1}}),say:['Catch me six times before nine o\'clock.',1010,112,1010,146,250]}));job('Every box has YOUR holes in it.','Mrs Pringle: "Catch me six times, and your club stays open."');await row([{t:'Get in, Mrs Pringle',v:1,g:1}]);}
  var h=await box9();S.fx=[];S.clk=180;S.party=1;var old=S.best||0,bst=Math.max(old,h);S.best=bst;
  cast({note:2,nx:1010,ny:150,box:1,girl:null,who:[['ME',560,{up:1,happy:1}],['G',440,{up:1,happy:1}],[6,330,{up:1,happy:1}],['P',860,h>=8?{up:1,happy:1}:{happy:1}],[0,1130,{happy:1,up:1}],[8,1240,{happy:1}]],say:[h>=8?'You are far too good at this.':'Best night I have had in years.',860,112,860,146]});snd(523,.2,'triangle');setTimeout(function(){snd(784,.5,'triangle');},200/SP);
job('You caught her '+h+(h===1?' time':' times')+'. The club stays open!',again?(h>old?'That is a new best!':'Your best is '+bst+'. The boxes move faster every time.'):'Can you catch her more than '+h+(h===1?' time?':' times?'));if(await row([{t:'Play again',v:1},{t:'Finish',v:0,g:1}])===0)break;}
 cast({note:2,nx:1010,ny:150,box:1,girl:null,who:[['ME',560,{happy:1}],['G',440,{up:1,happy:1}],[6,330,{up:1,happy:1}],['P',860,{happy:1}],[0,1130,{happy:1}],[8,1240,{happy:1}]],say:['Now we know what works. Will you build us the real one?',190,120,412,176]});
 job('That is what a prototype is for.','You found out what they need before anybody spent money on a real machine.');await row([{t:'I will build it',v:1,g:1}]);await send9();}
