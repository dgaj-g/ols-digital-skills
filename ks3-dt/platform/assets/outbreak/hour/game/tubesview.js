/* You be the worm: pictures and play. */
(function(){
var NM=['Pip','Boo','Fig','Zed','Tum','Bea','Moss','Dot'],V=null,LAY=null;
function col(i){return i===7?COL[3]:COL[[1,2,4,5,6,7,8][i]];}
/* a browser can drop a stored picture and hand it back empty: draw it again */
window.TubesNow=function(){return V&&V.T;};/* for the checks */
var LAYF=null;function layer(M,two){var c=document.createElement('canvas');['contextlost','contextrestored'].forEach(function(e){c.addEventListener(e,function(){if(LAY===c&&LAYF)LAYF();});});c.width=2732;c.height=758;var q=c.getContext('2d');q.scale(2,2);
 var g=q.createLinearGradient(0,0,0,379);if(two){g.addColorStop(0,'#c5dcff');g.addColorStop(1,'#a5e0c0');}else{g.addColorStop(0,'#fff6dc');g.addColorStop(1,'#ffe3b0');}q.fillStyle=g;q.fillRect(0,0,W,379);
 if(two){[[180,96],[620,60],[1010,110],[1240,50]].forEach(function(p){q.fillStyle='rgba(255,255,255,.55)';[[0,0,34],[30,8,26],[-30,8,24]].forEach(function(b){q.beginPath();q.arc(p[0]+b[0],p[1]+b[1],b[2],0,7);q.fill();});});q.fillStyle='rgba(43,138,62,.13)';for(var k=0;k<9;k++){q.beginPath();q.ellipse(80+k*160,380,130,60+k%3*26,0,0,7);q.fill();}}
 else{for(var a=0;a<18;a++)for(var b=0;b<5;b++){q.fillStyle=(a+b)%2?'rgba(255,146,43,.10)':'rgba(77,171,247,.09)';q.beginPath();q.roundRect(a*76+4,b*76+4,68,68,16);q.fill();}}
 function line(w,s,o){q.strokeStyle=s;q.lineWidth=w;q.lineCap='round';M.E.forEach(function(e){var p=TubeXY(e[0]),r=TubeXY(e[1]);q.beginPath();q.moveTo(p[0],p[1]+(o||0));q.lineTo(r[0],r[1]+(o||0));q.stroke();});}
 function gate(n,d){var p=TubeXY(n);q.save();line2(p,d,38,two?'#5c7cfa':'#f08c00');line2(p,d,28,'#ffffff');q.restore();}function line2(p,d,w,s){q.strokeStyle=s;q.lineWidth=w;q.lineCap='butt';q.beginPath();q.moveTo(p[0],p[1]);q.lineTo(p[0]+d[0],p[1]+d[1]);q.stroke();}
 line(40,'rgba(60,40,90,.16)',9);if(two)gate(M.in2,[0,-150]);gate(M.in,[-120,0]);line(38,two?'#5c7cfa':'#f08c00');line(28,'#ffffff');line(28,two?'rgba(145,190,255,.55)':'rgba(255,214,120,.55)');line(5,'rgba(255,255,255,.95)',-8);
 return c;}
var hl;function home(i,h,T){var p=TubeXY(h.n),X=p[0],Y=p[1],k=i===7?1.2:1,c=col(i),b=h.ill?'#8a9a3a':h.ok?c[0]:c[0],t=S.t;x.save();x.translate(X+(h.ill?Math.sin(t*22+i)*2:0),Y);x.scale(k,k);
 Toy.sh(x,2,32,44,9,.3);if(h.ok){x.strokeStyle='#ffffff';x.lineWidth=9;x.beginPath();x.roundRect(-39,-40,78,76,16);x.stroke();x.strokeStyle='#12b886';x.lineWidth=5;x.beginPath();x.roundRect(-39,-40,78,76,16);x.stroke();}
 Toy.box(x,-32,-22,64,54,9,b);x.fillStyle=h.ill?'#5c6b1e':c[1];x.beginPath();x.moveTo(-42,-18);x.lineTo(0,-50);x.lineTo(42,-18);x.closePath();x.lineJoin='round';x.lineWidth=7;x.strokeStyle=x.fillStyle;x.stroke();x.fill();
 x.fillStyle=h.ill?'#e9fac8':'#fff9db';x.beginPath();x.roundRect(-22,-13,44,40,8);x.fill();x.save();x.clip();Pet(x,{x:0,y:30,r:18,col:c,t:t+i,ill:h.ill?1:0,joy:h.ok||V.party?1:.3,sad:h.ill});x.restore();
 if(h.ill){Bug(x,24,-34+Math.sin(t*5+i)*3,13,'worm',t+i,{open:1});}x.restore();
 if(V.num&&V.num[i]!=null){x.fillStyle='#fff';x.strokeStyle='#1b2a41';x.lineWidth=3;x.beginPath();x.arc(X-30*k,Y-38*k,14,0,7);x.fill();x.stroke();x.fillStyle='#1b2a41';x.font='900 19px Nunito,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(V.num[i],X-30*k,Y-37*k);}
 if(i===7){x.font='900 18px Nunito,Arial';x.textAlign='center';x.textBaseline='middle';x.lineWidth=5;x.strokeStyle='#fff';x.fillStyle='#2b6d2f';x.strokeText('Dot',X,Y+52);x.fillText('Dot',X,Y+52);}
 if(i===7&&!T.two&&T.got()<7){x.fillStyle='#ffd43b';x.strokeStyle='#7a4b00';x.lineWidth=3;x.beginPath();x.roundRect(X-15,Y+2,30,25,6);x.fill();x.stroke();x.beginPath();x.arc(X,Y+2,9,Math.PI,0);x.stroke();}}
function snake(tr,n,c1,c2,r){for(var i=n;i>=0;i--){var p=at(tr,i*r*1.05);if(!p)continue;var k=i?r*(1-.035*i):r*1.22;Toy.ball(x,p[0],p[1]+(i?Math.sin(S.t*14-i)*2:0),k,k,i%2?c2:c1);}var h=tr[tr.length-1];if(!h)return;[-1,1].forEach(function(d){x.fillStyle='#fff';x.beginPath();x.arc(h[0]+d*6,h[1]-5,5.5,0,7);x.fill();x.fillStyle='#1b2a41';x.beginPath();x.arc(h[0]+d*6+1,h[1]-4,2.7,0,7);x.fill();});x.strokeStyle='#5c0a2e';x.lineWidth=2.5;x.beginPath();x.arc(h[0],h[1]+2,6,.2,2.9);x.stroke();}
function at(tr,d){for(var i=tr.length-1;i>0;i--){var a=tr[i],b=tr[i-1],L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(L>90)return null;if(d<=L){var k=L?d/L:0;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];}d-=L;}return tr[0];}
function trail(o,p){o.tr=o.tr||[p];var l=o.tr[o.tr.length-1];if(Math.hypot(l[0]-p[0],l[1]-p[1])>2)o.tr.push(p);if(o.tr.length>160)o.tr.shift();return o.tr;}
function fixer(f,T){var p=T.pos(f),b=Math.abs(Math.sin(S.t*11+p[0]*.02))*4;Toy.sh(x,p[0],p[1]+15,15,5,.3);Pet(x,{x:p[0],y:p[1]+15-b,r:15,col:['#74c0fc','#1864ab','#d0ebff'],t:S.t,joy:.4,look:[1,0]});x.fillStyle='#ff6b00';x.beginPath();x.arc(p[0],p[1]-13-b,12,Math.PI,0);x.fill();x.fillRect(p[0]-16,p[1]-14-b,32,5);if(f.rest>0&&f.at!=null){x.save();x.translate(p[0]+22,p[1]-20);x.rotate(Math.sin(S.t*16)*.6);x.fillStyle='#868e96';x.fillRect(-3,-2,6,22);x.beginPath();x.arc(0,-4,8,0,7);x.fill();x.restore();}}
function big(s,X,Y,z,f,o){x.font='900 '+z+'px Nunito,Arial';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=z*.28;x.strokeStyle=o||'#fff';x.strokeText(s,X,Y);x.fillStyle=f||'#1b2a41';x.fillText(s,X,Y);}
function ban(s,X,Y,ms,f){V.ban={s:s,x:Math.max(130,Math.min(1236,X)),y:Math.max(92,Y),t:S.t,e:S.t+ms/1000,f:f};}
function sign(a,b){Toy.sh(x,683,300,300,14,.3);Toy.box(x,383,84,600,150,24,'#ffd43b');x.fillStyle='#fff';x.beginPath();x.roundRect(399,98,568,120,16);x.fill();big(a,683,140,40,'#c2255c');big(b,683,190,23,'#1b2a41');}
DR.tubes=function(){var T=V.T,i;x.drawImage(LAY,0,0,1366,379);
 for(var k in T.gates){var e=k.split('-').map(Number),p=TubeXY(e[0]),q=TubeXY(e[1]),mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,hz=p[1]===q[1];x.save();x.translate(mx,my);if(!hz)x.rotate(Math.PI/2);var sh=T.gates[k]<2?Math.sin(S.t*40)*2:0;x.translate(sh,0);Toy.box(x,-9,-30,18,60,6,'#e03131');x.fillStyle='#fff';x.fillRect(-9,-8,18,5);x.fillRect(-9,6,18,5);x.restore();}
 T.h.forEach(function(h,i){home(i,h,T);});
 T.w.forEach(function(w){var p=T.pos(w);if(w.eat>0){Bug(x,p[0]+Math.sin(S.t*30)*3,p[1]+6,22,'worm',S.t,{open:1});x.strokeStyle='#e03131';x.lineWidth=5;x.beginPath();x.arc(p[0],p[1],46,-1.57,-1.57+6.28*(1-w.eat/(w.to===7?1.5:.8)));x.stroke();}else snake(trail(w,p),3,T.two?'#e64980':'#f06595',T.two?'#9c36b5':'#faa2c1',T.two?14:12);});
 T.f.forEach(function(f){fixer(f,T);});var m=T.pos(T.me);
 if(!T.two){if(!(T.dead>0)){if(!(T.free>0)||Math.sin(S.t*24)>-.3)snake(trail(T.me,m),3+T.got(),'#f03e3e','#ffa94d',13);}else{T.me.tr=null;}}
 else{Toy.sh(x,m[0],m[1]+19,20,6,.35);Pet(x,{x:m[0],y:m[1]+20-Math.abs(Math.sin(S.t*12))*(T.me.m!=null?5:1),r:20,col:COL[0],t:S.t,joy:1,look:[1,0],trick:V.party?'Spin':null,tt:(S.t*.9)%1});x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=3;x.beginPath();x.arc(m[0],m[1],25,0,7);x.stroke();if(T.busy>0){x.strokeStyle='#12b886';x.lineWidth=8;x.beginPath();x.arc(m[0],m[1],48,-1.57,-1.57+6.28*(1-T.busy/T.full));x.stroke();}}
 (V.fx||[]).forEach(function(f){var u=(S.t-f.t)/.6;if(u>1)return;x.globalAlpha=1-u;x.strokeStyle='#e64980';x.lineWidth=6;for(var a=0;a<8;a++){x.beginPath();x.moveTo(f.p[0]+Math.cos(a*.785)*(14+u*20),f.p[1]+Math.sin(a*.785)*(14+u*20));x.lineTo(f.p[0]+Math.cos(a*.785)*(24+u*44),f.p[1]+Math.sin(a*.785)*(24+u*44));x.stroke();}x.globalAlpha=1;});
 if(V.play){if(T.two){var u=T.up,r=u>.75;x.fillStyle='#fff';x.strokeStyle='#1b2a41';x.lineWidth=3;x.beginPath();x.roundRect(716,10,360,38,19);x.fill();x.stroke();x.fillStyle='#40c057';x.beginPath();x.roundRect(720,14,Math.max(30,352*u),30,15);x.fill();x.fillStyle='#1b2a41';x.font='900 19px Nunito,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText("Dot's update: "+Math.floor(u*100)+'%',896,30);
   x.textAlign='left';x.fillStyle='#fff';x.beginPath();x.roundRect(1090,10,262,38,19);x.fill();x.stroke();x.fillStyle='#1b2a41';x.fillText('Ill houses',1106,30);for(i=0;i<4;i++){x.globalAlpha=i<T.ill()?1:.22;Bug(x,1222+i*33,29,13,'worm',i<T.ill()?S.t:0,{open:1});x.globalAlpha=1;}}
  else{var l=Math.max(0,50-T.t);x.fillStyle='#fff';x.strokeStyle='#1b2a41';x.lineWidth=3;x.beginPath();x.roundRect(1010,8,342,44,22);x.fill();x.stroke();x.fillStyle=l<12?'#c92a2a':'#1b2a41';x.font='900 22px Nunito,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(T.got()+' of 8 houses · '+Math.ceil(l)+' s left',1181,31);}}
 if(V.close){x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,0,W,379);Toy.sh(x,683,300,120,18,.35);Pet(x,{x:683,y:298,r:92,col:COL[3],t:S.t,ill:1,sad:1});bubble('I feel awful. Come back?',905,130);}
 if(V.party){for(i=0;i<70;i++){var X=(i*197)%1366,Y=((S.t-V.party)*(90+i%5*30)+i*53)%400;x.fillStyle=['#f03e3e','#ffd43b','#4dabf7','#69db7c','#e599f7'][i%5];x.save();x.translate(X+Math.sin(S.t*3+i)*12,Y);x.rotate(S.t*4+i);x.fillRect(-5,-3,10,7);x.restore();}}
 if(V.sign)sign(V.sign[0],V.sign[1]);
 if(V.party&&T.two){[[300,COL[0],S.name],[1066,COL[3],'Dot']].forEach(function(q,i){var hop=Math.abs(Math.sin(S.t*6+i*.4))*34;Toy.sh(x,q[0],306,60,11,.3);Pet(x,{x:q[0],y:304-hop,r:62,col:q[1],t:S.t,joy:1});});if(S.t-V.party<4.5)bubble('You kept it out!',1130,92);}
 var b=V.ban;if(b&&S.t<b.e&&!V.sign&&!V.close){var z=Math.min(1,(S.t-b.t)*7);big(b.s,b.x,b.y-(1-z)*14,27,b.f||'#c2255c');}};


function who(i){return NM[i];}
function hn(i){return i===7?'Dot\'s house':V&&V.num&&V.num[i]!=null?'House '+V.num[i]:who(i)+'\'s house';}
var AV3=window.AVOID;window.AVOID=function(){var a=AV3?AV3():[];if(!V||!V.T||S.scene!=='tubes')return a;var T=V.T;a=a.slice();a.push([700,0,666,56,7]);try{a.push(pb(T.pos(T.me),42,6));(T.w||T.worms||[]).forEach(function(w){a.push(pb(T.pos(w),40,4));});for(var i=0;i<8;i++)a.push(pb(TubeXY(T.h[i].n),46,2));}catch(e){}return a;};
function pb(p,r,w){return[p[0]-r,p[1]-r,2*r,2*r,w];}
function shutIt(T){if(T.gate()){snd(160,.18,'square',.14,90);return;}var p=T.pos(T.me);ban(T.busy>0?'Wait for the update!':Object.keys(T.gates).length>=T.max?'Only '+(T.max>2?'three':'two')+' gates at a time!':'Go into a tube first!',p[0],p[1]-60,1200);}
function gateBtn(T){var b=document.createElement('button');b.id='gate';b.textContent='Shut a gate (space bar)';b.onclick=function(){b.blur();shutIt(T);};$('row').innerHTML='';$('row').appendChild(b);}
function drive(T){var hits=0,beat=0,K={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'};if(document.activeElement)document.activeElement.blur();var kd;
 return new Promise(function(r){kd=function(e){if(K[e.key]){T.turn(K[e.key]);e.preventDefault();}else if(e.key===' '&&T.two){e.preventDefault();shutIt(T);}};addEventListener('keydown',kd);
  function nodeAt(p){var b=-1,m=66;for(var i=0;i<24;i++){var q=TubeXY(i),d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<m){m=d;b=i;}}return b;}
  C={live:1,step:function(d){if(T.over)return;T.step(d);beat-=d;if(beat<=0){var hot=T.two?Math.max(T.up,T.ill()/4):T.t/50;beat=.62-.34*hot;snd(hits++%2?98:131,.09,'triangle',.07);}V.on(T);if(T.over)r(T.over);},move:function(p){cv.style.cursor=nodeAt(p)>=0?'pointer':'default';},down:function(p){var n=nodeAt(p);if(n>=0)T.go(n);}};
 }).then(function(v){removeEventListener('keydown',kd);C=null;cv.style.cursor='default';return v;});}
house=async function(one){if(!one&&S.words.length<3)await evening3(3);side(0);$('words').innerHTML='';S.trick=null;for(;;){var M=TubeMap(),ea=0,T,res,told={};
 function tell(k,a,b){if(told[k])return;told[k]=1;job(a,b);V.back=S.t+4.5;}
 /* ---- run 1: she is the worm ---- */
 if(one)ea=-.45*Math.min(5,one.l);T=Tubes({mode:1,map:M});V={T:T};LAY=layer(M,0);LAYF=function(){LAY=layer(M,0);};S.scene='tubes';
 if(!one||one.mode===1){if(one){job('Seven houses first. Then Dot\'s.','Get caught with no copies left, and it is over.');await row([{t:'Be the worm',v:1,g:1}]);}else{
 job('The repair crew built a toy copy of Dot\'s street.','To stop a worm, you must think like one. So you play the worm.');await row([{t:'Be the worm',v:1,g:1}]);}
 for(;;){T=Tubes({mode:1,map:M,ease:ea});V={T:T,play:1};var J=['Get into seven houses. Then get into Dot\'s.','Use the arrow keys, or click where to go. The repair crew will chase you.'];job(J[0],J[1]);
  help(function(){if(T.dead>0)return{t:'Caught! Wait for your worm to come back. Then keep going.'};var a=T.advise();if(!a)return{t:'Keep moving. Stay away from the crew.'};return{at:TubeXY(a.n),r:40,t:a.i===7?'Seven done! Click Dot\'s house.':'Click this house. Your worm runs there and leaves a copy.'};});
  V.on=function(T){if(V.back&&S.t>V.back){V.back=0;job(J[0],J[1]);}T.ev.splice(0).forEach(function(e){var p=e[1]!=null&&T.h[e[1]]?TubeXY(T.h[e[1]].n):T.pos(T.me);
   if(e[0]==='ill'){snd(300+T.got()*70,.22,'square',.1,600+T.got()*90);ban(e[2]?'Copy '+T.got()+'!':'A copy got in!',p[0],p[1]-66,1000);if(T.got()===7){told.dot=0;tell('dot','Seven houses! Dot\'s house is open. Go, go, go!','Use the arrow keys, or click Dot\'s house.');}}
   if(e[0]==='copy'){snd(220,.3,'sawtooth',.08,520);ban('It sent out its own worm!',1060,349,1700);tell('copy','Look! Your copies are copying themselves!','Nobody in those houses opened anything.');}
   if(e[0]==='fixers')tell('fix','Here comes the repair crew!','One chases you. One cleans up your copies.');if(e[0]==='third')tell('third','A third one! It tries to cut you off.','Keep moving. Turn back if you must.');
   if(e[0]==='mend'){snd(700,.2,'triangle',.1,500);ban('Cleaned!',p[0],p[1]-66,1000,'#0b7285');}if(e[0]==='caught'){snd(160,.5,'sawtooth',.13,60);V.fx=[{p:p,t:S.t}];ban('Got you!',p[0],p[1]-50,1100,'#1864ab');}
   if(e[0]==='again')ban('But you left a copy here!',p[0],p[1]-66,1500);if(e[0]==='locked')ban('Locked! '+(e[1])+' more first.',1230,150,1100);});};
  V.on(T);res=await drive(T);V.play=0;idle();G.log.push(['be the worm',res,Math.round(T.t),T.got()+' in']);if(one){snd(res==='won'?700:130,.6,res==='won'?'triangle':'sawtooth',.13,res==='won'?1400:50);await wait(700);return T.got()*5+(res==='won'?Math.max(0,Math.round(50-T.t)):0);}if(res==='won')break;
  snd(130,.7,'sawtooth',.13,50);job(res==='late'?'Too slow. The crew updated the whole street.':'The crew cleaned up every copy you left.','One copy is enough to start again.');await wait(900);await row([{t:'Slip back in',v:1,g:1}]);ea=Math.min(2,ea+1);}
 var tm=Math.round(T.t),od=T.order.slice();S.bestWorm=Math.min(S.bestWorm||99,tm);flash();snd(500,.7,'square',.1,1500);V.party=S.t;V.sign=['8 houses in '+tm+' seconds!','Best: '+S.bestWorm+' seconds. Nobody opened anything.'];job('You took the whole street.','A worm copies itself from one computer to the next, all by itself.');await wait(1500);
 if(await row([{t:'Go again, faster',v:1},{t:'What next?',v:0,g:1}]))continue;}
 if(one){tm=36;od=[0,1,2,3,4,5,6].sort(function(){return Math.random()-.5;}).concat(7);}
 /* ---- run 2: it got out ---- */
 var num={};od.filter(function(i){return i!==7;}).forEach(function(i,k){num[i]=k+1;});num[7]=8;ea=one?-.3*Math.min(5,one.l):0;LAY=layer(M,1);LAYF=function(){LAY=layer(M,1);};T=Tubes({mode:2,map:M,order:od,time:tm});V={T:T,num:num};snd(880,.4,'square',.12,440);setTimeout(function(){snd(880,.4,'square',.12,440);},500);
 if(one)job('A worm is loose. It visits the houses from 1 to 8.','Dot is number 8. A house you update stays well for good.');else job('Oh no. A real worm is loose on the real street.',T.max>2?'It goes YOUR way, 1 to 8. You get three gates.':'It goes YOUR way. Your numbers are on the roofs. Dot is number 8.');await row([{t:'Stop it, '+S.name+'!',v:1,g:1}]);
 for(;;){T=Tubes({mode:2,map:M,order:od,time:tm,ease:ea});V={T:T,num:num,play:1};told={};J=['Keep the worm away from Dot until Dot\'s update is done.','Go into houses to update them. Bump into worms to squash them. Shut gates.'];job(J[0],J[1]);
  help(function(){var a=T.advise();if(!a)return{t:T.busy>0?'Updating this house. Wait one second.':'No house needs you now. Click Dot\'s house and wait beside Dot.'};var q=a.w?T.pos(a.w):TubeXY(a.n);return{at:TubeXY(a.n),r:40,t:a.w?'A worm is coming. Click here to run into it.':a.home?'No house needs you now. Click Dot\'s house and wait beside Dot.':T.h[a.i].ill?hn(a.i)+' is ill. Click it to go in and clean it.':'Click '+hn(a.i).replace('H','h')+'. The update keeps worms out for good.'};});
  V.on=function(T){if(V.back&&S.t>V.back){V.back=0;job(J[0],J[1]);}T.ev.splice(0).forEach(function(e){var p=typeof e[1]==='number'&&T.h[e[1]]?TubeXY(T.h[e[1]].n):T.pos(T.me),n=NM[e[1]];
   if(e[0]==='ill'){snd(150,.5,'sawtooth',.12,60);if(e[1]!==7){ban(n+' is ill!',p[0],p[1]-66,1500);tell('ill',n+' is ill, and nobody opened anything!',T.ill()>2?'If four are ill at once, you lose the street.':'An ill house sends out more worms. Go in and clean it.');}}
   if(e[0]==='copy'){snd(240,.2,'sawtooth',.08,120);ban(n+' sent out a worm!',p[0],p[1]-66,1300);}if(e[0]==='ok'){snd(660,.3,'triangle',.12,1100);ban(n+' is safe for good!',p[0],p[1]-66,1200,'#087f5b');}
   if(e[0]==='heal'){snd(520,.4,'triangle',.13,1300);ban(n+' is better!',p[0],p[1]-66,1200,'#087f5b');}if(e[0]==='hit'){snd(180,.2,'square',.14,70);V.fx=(V.fx||[]).slice(-3).concat([{p:e[1],t:S.t}]);ban(e[2]===7&&e[1][0]>1050?'Just in time!':'Splat!',e[1][0],e[1][1]-44,800);}
   if(e[0]==='shut'){V.shut=1;ban('Gate shut!',p[0],p[1]-44,900,'#c92a2a');tell('gate','Gate shut! No worm can use that tube.','It has to go round, or wait. A gate lasts seven seconds.');}
   if(e[0]==='side'){snd(700,.5,'square',.11,300);ban('A second way in, at the top!',1060,349,2200);tell('side','It found another way in, at the top!','Now worms come from two sides.');}
   if(e[0]==='rush'){snd(520,.6,'square',.1,980);told.rush=0;tell('rush','Nearly done! Now they are ALL coming for Dot!','Stay close. Squash them. Press the space bar to shut a gate behind you.');}});};
  gateBtn(T);res=await drive(T);V.play=0;$('row').innerHTML='';idle();G.log.push(['it got out',res,Math.round(T.t),T.safe()+' never ill']);if(one){S.bestSafe=Math.max(S.bestSafe||0,res==='won'?T.safe():0);await wait(700);return res==='won'?T.safe():0;}if(res==='won')break;
  snd(130,.9,'sawtooth',.14,50);if(res==='lost')V.close=1;job(res==='lost'?'The worm got into Dot\'s house.':'Four houses are ill at once. There are too many worms.','The crew cleaned the street. The worm is slower now, but it is coming back.');await wait(1500);await row([{t:'Go back for Dot',v:1,g:1}]);ea=Math.min(3,ea+1);}
 var safe=T.safe();S.safe=safe;S.sick=T.h.map(function(h){return h.was?1:0;});T.w=[];snd(500,.7,'triangle',.13,1500);V.party=S.t;S.bestSafe=Math.max(S.bestSafe||0,safe);
 V.sign=['Dot is safe!',(safe===8?'Nobody got ill at all!':'Houses that never got ill: '+safe+'.')+' Worms squashed: '+(T.hits||0)+'.'];job('The updates stopped it. That worm can never get in again.',V.shut?'A firewall is a gate like yours. It blocks one way in, not all.':'A firewall is like a gate. It blocks one way in, not all.');await wait(2200);
 if(!await row([{t:safe<8?'New street, save all 8':'Try a new street',v:1},{t:'Go home',v:0,g:1}]))break;}
 V.play=0;job(S.name+' is home.','Dot and the neighbours want to see a show.');S.scene='room';S.ill=0;S.sad=0;S.joy=1;S.x=683;S.r=84;};
})();
