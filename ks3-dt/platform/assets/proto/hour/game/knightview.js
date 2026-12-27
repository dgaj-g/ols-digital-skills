/* The knight's jump, drawn. The hall floor is one big chessboard. */
var KB={x:392,y:86,w:72,h:56},KV=null;
function kc(c,r){return[KB.x+c*KB.w+KB.w/2,KB.y+r*KB.h+KB.h/2];}
function pawn(a,b,s,k,e){x.save();x.translate(a,b);x.scale(s,s);x.fillStyle='rgba(40,20,60,.22)';x.beginPath();x.ellipse(2,2,17,6,0,0,7);x.fill();
 pp([-15,2,-12,-7,-6,-10,-5,-24,5,-24,6,-10,12,-7,15,2],k,0);pp([-10,-24,10,-24,7,-29,-7,-29],e||k,0);pp([-9,-37,-4,-45,4,-45,9,-37,5,-29,-5,-29],k,0);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(-3,-22,3,11);x.restore();}
function kingp(a,b,s,k){x.save();x.translate(a,b);x.scale(s,s);x.fillStyle='rgba(40,20,60,.22)';x.beginPath();x.ellipse(2,2,19,7,0,0,7);x.fill();
 pp([-17,2,-13,-8,-8,-11,-7,-33,7,-33,8,-11,13,-8,17,2],k,0);pp([-13,-33,13,-33,15,-48,6,-41,0,-50,-6,-41,-15,-48],k,0);pp([-2.5,-62,2.5,-62,2.5,-58,7,-58,7,-53,2.5,-53,2.5,-48,-2.5,-48,-2.5,-53,-7,-53,-7,-58,-2.5,-58],k,0);x.fillStyle='rgba(255,255,255,.45)';x.fillRect(-4,-30,3,17);x.restore();}
function cell9(c,r,k,l){var a=KB.x+c*KB.w,b=KB.y+r*KB.h;x.fillStyle=k;x.fillRect(a+2,b+2,KB.w-4,KB.h-4);if(l){x.strokeStyle=l;x.lineWidth=4;x.strokeRect(a+4,b+4,KB.w-8,KB.h-8);}}
function drawKnight(H,live){var t=S.t,L=H.cfg;S.clk=150+30*Math.min(1,H.t/H.T);hall({fl:84,win:[]});
 pp([KB.x-10,KB.y-7,KB.x+12*KB.w+10,KB.y-7,KB.x+12*KB.w+14,KB.y+5*KB.h+9,KB.x-14,KB.y+5*KB.h+9],'#7a4a24',4);
 for(var c=0;c<12;c++)for(var r=0;r<5;r++){x.fillStyle=(c+r)%2?'#74b9a5':'#fff6df';x.fillRect(KB.x+c*KB.w,KB.y+r*KB.h,KB.w,KB.h);}
 if(H.q.n&&!H.over){cell9(H.q.n.c,H.q.n.r,'rgba(250,82,82,'+(.42+.16*Math.sin(t*12))+')','#c92a2a');}
 if(live&&L.dots&&H.out<=0&&H.air<=0)H.jumps().forEach(function(s){var p=kc(s.c,s.r);x.fillStyle=H.at(s.c,s.r)?'#e8590c':'#4263eb';x.globalAlpha=H.danger(s.c,s.r)?.3:.9;x.beginPath();x.arc(p[0],p[1]+16,7,0,7);x.fill();x.globalAlpha=1;});
 var m=S.mouse,hc=Math.floor((m[0]-KB.x)/KB.w),hr=Math.floor((m[1]-KB.y)/KB.h);if(live&&H.isJump(hc,hr)&&H.out<=0)cell9(hc,hr,'rgba(66,99,235,.16)','#4263eb');
 KV.bad=Math.max(0,KV.bad-S.dt);if(KV.bad>0)cell9(KV.at[0],KV.at[1],'rgba(134,142,150,.5)','#495057');
 var D=[];H.p.forEach(function(p){var o=kc(p.c,p.r),up=Math.max(0,.35-p.age)*120;D.push([o[1]+p.r*.01,function(){if(p.king){x.fillStyle='rgba(255,212,59,.45)';x.beginPath();x.arc(o[0],o[1]-2,27+Math.sin(t*6)*3,0,7);x.fill();if(p.age>8&&Math.sin(t*16)<0)return;kingp(o[0],o[1]+20-Math.abs(Math.sin(t*5))*5,.82,'#f59f00');}else pawn(o[0],o[1]+19-up,.9,'#5f3dc4','#4527a0');}]);});
 var q=H.q,a=kc(q.c,q.r),f=q.f?kc(q.f.c,q.f.r):a,u=q.at?Math.min(1,(H.t-q.at)/.3):1,px=f[0]+(a[0]-f[0])*u,py=f[1]+(a[1]-f[1])*u;
 D.push([py+.6,function(){var w=Math.sin(t*9)*10;person(PRI,px,py+24,{s:.5,cross:1,wide:KV.yay>0?1:0,walk:u<1,flip:q.n&&q.n.c<q.c});limb(px-24,py-26,px-34+w*.6,py+20,5,'#8d5524');pp([px-48+w*.6,py+27,px-20+w*.6,py+27,px-26+w*.6,py+14,px-42+w*.6,py+14],'#f08c00',0);}]);
 var g=kc(H.k.c,H.k.r),h=0;if(H.air>0&&H.from){var o=kc(H.from.c,H.from.r),v=1-H.air/.24;g=[o[0]+(g[0]-o[0])*v,o[1]+(g[1]-o[1])*v];h=Math.sin(v*3.14)*46;}
 D.push([g[1]+.8,function(){if(h){x.fillStyle='rgba(40,20,60,.25)';x.beginPath();x.ellipse(g[0],g[1]+20,22,7,0,0,7);x.fill();}if(H.out>0&&Math.sin(t*18)<0)return;x.save();x.translate(g[0],g[1]+24-h);x.scale(.62,.62);BX.over=-1;tinBox(H,{who:GIRL,x:0,up:0,mv:H.air>0},4,0);x.restore();}]);
 D.sort(function(a,b){return a[0]-b[0];}).forEach(function(d){d[1]();});
 KV.yay=Math.max(0,KV.yay-S.dt);person(6,92,322,{s:1.15,happy:KV.yay>0||H.got>0,up:KV.yay>0,wide:!!H.out});
 pp([146,252,368,252,360,324,154,324],'#c98a4b',4);var n=Math.min(24,H.got);for(var i=0;i<n;i++)pawn(168+(i%8)*25,273+Math.floor(i/8)*15,.42,'#5f3dc4','#4527a0');tx("Kit's box of pieces",257,315,14,'#fff');
 if(H.row>0){var s=Math.min(4,H.row+1);pp([150,196,366,192,368,240,152,242],H.row>2?'#ffd43b':'#fff',4);tx('Next pawn: '+s+(s===1?' point':' points'),259,218,20,'#1b2a41');}
 board9(400,170,'Points: '+H.got,'',20);board9(582,250,'Swept up: '+H.swept+' of '+L.max,H.swept>=L.max-4?'red':'',19);board9(844,150,'Lives: '+H.lives,H.lives<2?'red':'',19);var z=Math.max(0,Math.ceil(H.T-H.t));board9(1006,200,'Seconds: '+z,z<=10?'red':'',19);
 if(H.over){var w=H.over==='bell'?'Nine o\'clock! You saved '+(H.got?'them!':'none.'):H.over==='swept'?'She has swept up too many!':'Caught three times!';pp([560,180,1096,172,1102,252,554,258],H.over==='bell'&&H.got?'#d3f9d8':'#ffe3e3',6);tx(w,828,216,29,'#1b2a41');}
 fxs();}
function evKnight(H,v){var fx=function(a,b,c,d){S.fx=(S.fx||[]).filter(function(f){return f.t<.25&&f.c==='#c92a2a';});window.fx(a,Math.max(480,Math.min(1170,b)),Math.max(112,c),d);},k=v[0],n=v[1],g=kc(H.k.c,H.k.r);
 if(k==='jump')snd(300,.12,'triangle',.08,620);
 if(k==='pawn'){KV.yay=.7;for(var i=0;i<Math.min(4,n);i++)snd(420+i*130,.12+i*.05,'triangle',.08);fx(v[3]?'The golden king! +5':'+'+n+(n>=4?' Super jump!':''),g[0],g[1]-50,n>=4?'#e8590c':'#2b8a3e');}
 if(k==='broke')fx('No pawn there. Back to 1 point.',g[0],g[1]-50,'#5c677d');
 if(k==='wrong'){KV.bad=.4;KV.at=[n,v[2]];snd(150,.12,'square',.05);fx('Two squares one way, then one across.',kc(Math.max(1,Math.min(10,n)),v[2])[0],kc(0,v[2])[1]-30,'#5c677d');}
 if(k==='sweep'){var q=kc(H.q.c,H.q.r);snd(200,.16,'sawtooth',.05,110);fx(v[2]?'She swept up the king!':'Swept up!',q[0],q[1]-64,'#c92a2a');}
 if(k==='caught'){S.shake=.4;snd(170,.4,'sawtooth',.1,70);fx('Got you!',kc(v[2],v[3])[0],kc(v[2],v[3])[1]-60,'#c92a2a');}
 if(k==='king'){snd(880,.3,'sine',.09,1300);fx('A golden king! It is worth 5.',828,120,'#e67700');}
 if(k==='bell'){snd(660,.6,'sine',.1);S.party=H.got?1.5:0;}}
function helpKnight(H){var g=kc(H.k.c,H.k.r),me=[g[0]-34,g[1]-50,68,78];if(H.out>0||H.over)return{box:me,r:0,t:'Wait. You will start again on this square.'};if(H.air>0&&KV.tip)return KV.tip;
 var b=H.best(1);if(!b)return{box:me,r:0,t:'Wait for a moment.'};
 var bx=[KB.x+b.c*KB.w,KB.y+b.r*KB.h,KB.w,KB.h];return KV.tip={box:bx,r:1,t:b.pawn?'Click this square. A pawn is on it, and it is one knight\'s jump away.':'Click this square. No pawn is one jump away, but this gets you nearer.',c:b.c,q:b.r};}
function pilotKnight(H){if(H.out>0||H.air>0||S.t<KV.next)return;var q=PILOT.q;KV.next=S.t+(q?.8:1.35)*(.8+Math.random()*.5);if(PILOT.lose){H.k.c!==H.q.c&&H.jumps().sort(function(a,b){return Math.hypot(a.c-H.q.c,a.r-H.q.r)-Math.hypot(b.c-H.q.c,b.r-H.q.r);}).slice(0,1).forEach(function(s){H.jump(s.c,s.r);});return;}
 var b=H.best(q?1:0);if(Math.random()<(q?.04:.1))b=H.jumps()[0];if(b)H.jump(b.c,b.r);}
async function knight9(lv){KV={bad:0,at:[0,0],yay:0,next:S.t+1,tip:null};if(!BX)BX={over:-1,say:[],w:0};var H=Knight({lv:lv});H.pr=1;
 await owngame({G:H,wide:374,job:['Save Kit\'s chess pieces!','Click a square to jump like a knight. Land on pawns.'],draw:function(l){drawKnight(H,l);},ev:function(v){evKnight(H,v);},at:helpKnight,pilot:pilotKnight,linger:1.6,
  down:function(p){var c=Math.floor((p[0]-KB.x)/KB.w),r=Math.floor((p[1]-KB.y)/KB.h);if(H.inb(c,r)&&!window.PILOT)H.jump(c,r);}});S.lastk=H;return H.got;}
XP.knight=function(){return xgo('knight','Kit has dropped all the chess pieces!',function(){return ['Jump like a knight and save them from Mrs Pringle\'s broom.','She sweeps faster now, and she comes after you more often.','She sweeps faster still, and the dots are gone. You find the jumps.'][S.knightlv||0];},async function(){var l=S.knightlv||0,n=await knight9(l);if(n>=[22,18,18][l])S.knightlv=Math.min(2,l+1);S.fx=[];return n;},function(n){var o=S.lastk;return (o.over==='caught'?'Mrs Pringle caught you three times. ':o.over==='swept'?'Mrs Pringle swept up '+o.swept+' pieces. ':'')+'You got '+n+(n===1?' point.':' points.');});};
