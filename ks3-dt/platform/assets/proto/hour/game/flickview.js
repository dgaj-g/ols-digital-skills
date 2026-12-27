/* Flick chess, drawn. A real table, real pieces, and no turns. */
var FV=null;
function disc(p,a,b,s,al){s=s||1;x.save();x.globalAlpha=al==null?1:al;x.translate(a,b);x.scale(s,s);var k=p.me?'#5f3dc4':'#c92a2a',d=p.me?'#3b1f94':'#8a1c1c';x.fillStyle='rgba(30,15,40,.3)';x.beginPath();x.arc(3,5,p.r+1,0,7);x.fill();x.fillStyle=d;x.beginPath();x.arc(0,2,p.r,0,7);x.fill();x.fillStyle=k;x.beginPath();x.arc(0,-1,p.r,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;x.beginPath();x.arc(0,-1,p.r-5,0,7);x.stroke();
 if(p.king)kingp(0,17,.58,'#ffd43b');else pawn(0,14,.66,'#fff','#e5dbff');x.restore();}
function aimer(a,b,c,d,w,k){var l=Math.hypot(c-a,d-b)||1,u=(c-a)/l,v=(d-b)/l;x.fillStyle=k;x.beginPath();x.moveTo(a-v*w,b+u*w);x.lineTo(c-u*18-v*w,d-v*18+u*w);x.lineTo(c-u*18-v*w*2.4,d-v*18+u*w*2.4);x.lineTo(c,d);x.lineTo(c-u*18+v*w*2.4,d-v*18-u*w*2.4);x.lineTo(c-u*18+v*w,d-v*18-u*w);x.lineTo(a+v*w,b-u*w);x.closePath();x.fill();}
function drawFlick(H,live){var t=S.t,T=FlickT,L=T[0],R=T[1],A=T[2],B=T[3],V=H.cfg;S.clk=150+30*Math.min(1,H.t/H.T);hall({fl:150,win:[]});
 person(PRI,1290,372,{s:1.05,cross:!FV.gr,wide:FV.oh>0?1:0,happy:FV.gr>0,flip:1,look:-1});FV.gr=Math.max(0,FV.gr-S.dt);FV.oh=Math.max(0,FV.oh-S.dt);FV.yay=Math.max(0,FV.yay-S.dt);
 person(6,60,312,{s:1.05,happy:FV.yay>0,up:FV.yay>0,wide:FV.sad>0});FV.sad=Math.max(0,FV.sad-S.dt);BX.over=-1;x.save();x.translate(170,318);x.scale(.95,.95);tinBox(H,{who:GIRL,x:0,up:FV.yay>0?1:0,mv:0},4,0);x.restore();
 pp([L-4,B+2,R+4,B+2,R-2,B+20,L+2,B+20],'#5c3717',0);pp([L-4,A-4,R+4,A-4,R+4,B+4,L-4,B+4],'#8a5426',5);
 for(var c=0;c<20;c++)for(var r=0;r<6;r++){x.fillStyle=(c+r)%2?'#e8bd84':'#fff1d6';x.fillRect(L+c*45,A+r*43,45,43);}
 FV.fall=FV.fall.filter(function(f){f.t+=S.dt;f.x+=f.vx*S.dt*.5;f.y+=f.vy*S.dt*.5+f.t*4;disc(f.p,f.x,f.y,Math.max(.1,1-f.t*1.3),Math.max(0,1-f.t*1.5));return f.t<.65;});
 if(H.cup){var q=H.cup;x.fillStyle='rgba(30,15,40,.25)';x.beginPath();x.arc(q.x+4,q.y+6,q.r+3,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(q.x,q.y,q.r+2,0,7);x.fill();x.strokeStyle='#1c7ed6';x.lineWidth=3;x.stroke();x.fillStyle='#fff';x.strokeRect(q.x+q.r,q.y-7,11,14);x.fillStyle='#a0591c';x.beginPath();x.arc(q.x,q.y,q.r-6,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;x.beginPath();x.arc(q.x-3,q.y-3,q.r-13,3.4,5);x.stroke();}
 if(H.plan&&live){var P=H.plan,z=.45+.4*Math.abs(Math.sin(t*9)),dx=P.q.x-P.p.x,dy=P.q.y-P.p.y,l=Math.hypot(dx,dy)||1;aimer(P.p.x+dx/l*P.p.r,P.p.y+dy/l*P.p.r,P.q.x-dx/l*(P.q.r+4),P.q.y-dy/l*(P.q.r+4),4,'rgba(224,49,49,'+z+')');x.strokeStyle='#e03131';x.lineWidth=4;x.beginPath();x.arc(P.q.x,P.q.y,P.q.r+7+Math.sin(t*12)*2,0,7);x.stroke();}
 H.p.forEach(function(p){disc(p,p.x,p.y,Math.min(1,.3+(H.t-p.born)*3));});
 var m=S.mouse,u=H.pull;if(u){if(H.p.indexOf(u)<0)H.pull=u=null;}
 if(u){var ax=u.x-m[0],ay=u.y-m[1],w=Math.hypot(ax,ay),k=Math.min(1,w/150);x.strokeStyle='#1b2a41';x.lineWidth=3;x.setLineDash([6,6]);x.beginPath();x.moveTo(u.x,u.y);x.lineTo(m[0],m[1]);x.stroke();x.setLineDash([]);if(w>12)aimer(u.x+ax/w*u.r,u.y+ay/w*u.r,u.x+ax/w*(u.r+34+k*150),u.y+ay/w*(u.r+34+k*150),4+k*4,k>.75?'#e8590c':'#4263eb');}
 else if(live){var o=H.under(m[0],m[1]);if(o){x.strokeStyle='#4263eb';x.lineWidth=4;x.beginPath();x.arc(o.x,o.y,o.r+6,0,7);x.stroke();}}
 if($('tip').style.display==='block'&&FV.g&&!u){var G=FV.g,bx=G.p.x-G.dx*115,by=G.p.y-G.dy*115,s=(t*.6)%1;x.strokeStyle='rgba(27,42,65,.7)';x.lineWidth=3;x.setLineDash([5,7]);x.beginPath();x.moveTo(G.p.x,G.p.y);x.lineTo(bx,by);x.stroke();x.setLineDash([]);E('👆',G.p.x+(bx-G.p.x)*Math.min(1,s*1.5),G.p.y+(by-G.p.y)*Math.min(1,s*1.5)+14,28);aimer(G.p.x+G.dx*G.p.r,G.p.y+G.dy*G.p.r,G.p.x+G.dx*100,G.p.y+G.dy*100,4,'rgba(66,99,235,.8)');}
 board9(400,170,'Points: '+H.got,'',20);var n=H.mine().length;board9(582,190,'Your pieces: '+n,n<2?'red':'',19);board9(784,200,'Her pieces: '+H.hers().length,'',19);var z9=Math.max(0,Math.ceil(H.T-H.t));board9(996,190,'Seconds: '+z9,z9<=10?'red':'',19);
 if(H.over){pp([520,180,1010,172,1016,252,514,258],H.over==='bell'&&H.got?'#d3f9d8':'#ffe3e3',6);tx(H.over==='bell'?'The clock strikes nine!':'All your pieces are off the table!',765,216,27,'#1b2a41');}
 fxs();}
function evFlick(H,v){var k=v[0],n=v[1];
 if(k==='flick')snd(200,.1,'triangle',.1,420);if(k==='her')snd(150,.14,'sawtooth',.05,260);if(k==='knock')snd(620+Math.random()*120,.05,'square',.03+n*.05);if(k==='cup')snd(1200,.12,'sine',.06);
 if(k==='off'||k==='lost'||k==='own'){FV.fall.push({p:n,x:n.x,y:n.y,vx:n.vx,vy:n.vy,t:0});var a=Math.max(400,Math.min(1130,n.x)),b=Math.max(130,Math.min(330,n.y));
  if(k==='off'){FV.yay=.9;FV.oh=.9;S.shake=.12;snd(520,.15,'triangle',.09,900);fx(v[3]>1?'Two with one flick! +'+v[2]:n.king?'Her king! +3':'Off it goes! +1',a,b);}
  if(k==='own'){FV.oh=.7;fx('She knocked off her own piece!',a,b,'#5c677d');}
  if(k==='lost'){FV.sad=1;if(n.tag==='her')FV.gr=1;snd(240,.3,'sawtooth',.07,90);fx(n.tag==='me'?'Too hard! You lost a piece.':'She knocked your piece off!',a,b,'#c92a2a');}}
 if(k==='spoilt')fx('You spoilt her shot!',1000,120,'#2b8a3e');if(k==='plan')snd(330,.08,'square',.03);
 if(k==='wave'){snd(660,.3,'sine',.08,990);fx(n%2?'More of them! Two of yours are back.':'She has brought a king! It is worth 3.',765,150,'#5f3dc4');}
 if(k==='bell'){snd(660,.6,'sine',.1);S.party=H.got?1.5:0;}if(k==='gone')snd(170,.5,'sawtooth',.1,60);}
function helpFlick(H){var g=FV.g,ok=g&&H.p.indexOf(g.p)>=0&&H.p.indexOf(g.q)>=0&&H.still(g.p)&&H.still(g.q)&&H.free(g.p,g.q);if(!ok){g=H.best(1);FV.g=g&&{p:g.p,q:g.q,dx:g.dx,dy:g.dy};g=FV.g;}
 if(!g||H.over)return{box:[FlickT[0],FlickT[2],900,258],r:0,t:'Wait for the pieces to stop.'};if(H.pull)return{at:[H.pull.x,H.pull.y],r:40,t:'Point the arrow at a red piece, then let go of the mouse.'};
 return{at:[g.p.x,g.p.y],r:36,t:'Hold the mouse on this purple piece. Pull it back, away from the red pieces, then let go.'};}
function pilotFlick(H){if(S.t<FV.next)return;var q=PILOT.q;FV.next=S.t+(q?1.9:2.9)*(.8+Math.random()*.4);if(PILOT.lose){var m=H.mine()[0];if(m)H.shoot(m,-150,0);return;}var g=H.best(1);if(!g)return;var a=Math.atan2(g.dy,g.dx)+(Math.random()+Math.random()-1)*(q?.08:.13),f=110+Math.random()*40;H.shoot(g.p,Math.cos(a)*f,Math.sin(a)*f);}
async function flick9(lv){FV={fall:[],yay:0,oh:0,gr:0,sad:0,next:S.t+1.5,g:null};if(!BX)BX={over:-1,say:[],w:0};var H=Flick({lv:lv});H.pr=1;
 H.up=function(){var p=H.pull;H.pull=null;if(p&&H.p.indexOf(p)>=0)H.shoot(p,p.x-S.mouse[0],p.y-S.mouse[1]);};
 await owngame({G:H,wide:374,job:['Knock her red pieces off the table!','Hold the mouse on a purple piece, pull back, then let go.'],draw:function(l){drawFlick(H,l);},ev:function(v){evFlick(H,v);},at:helpFlick,pilot:pilotFlick,linger:1.6,
  down:function(p){if(!window.PILOT)H.pull=H.under(p[0],p[1]);}});S.lastf=H;return H.got;}
XP.flick=function(){return xgo('flick','Mrs Pringle wants a game, and she does not wait her turn!',function(){return ['Flick her pieces off the table before she flicks yours.','She aims better now, and her tea is sliding about the table.','She has one more piece now, and she flicks faster.'][S.flicklv||0];},async function(){var l=S.flicklv||0,n=await flick9(l);if(n>=[8,6,6][l])S.flicklv=Math.min(2,l+1);S.fx=[];return n;},function(n){return (S.lastf.over==='gone'?'She knocked all your pieces off. ':'')+'You got '+n+(n===1?' point.':' points.');});};
