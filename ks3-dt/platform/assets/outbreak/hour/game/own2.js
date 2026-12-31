/* own2.js: four more small games: blanket, lift, cannon, roofs. Uses own1.js (window.D2). */
(function(){
var D=window.D2,rnd=D.rnd,clamp=D.clamp,tx=D.tx,pop=D.pop,XP=window.XP;
function houseAt(a,y,w,h,c,rc,t){Toy.box(x,a,y-h,w,h,8,c);x.fillStyle=rc;x.beginPath();x.moveTo(a-12,y-h+4);x.lineTo(a+w/2,y-h-34);x.lineTo(a+w+12,y-h+4);x.fill();}

/* ---- blanket: the house is ill, so everybody has to come out. Bounce them across to the van. ---- */
XP.blanket=function(){return D.xgo('blanket','That house is full of worms. Get the neighbours out!',['They jump from the window. Bounce them to the van.','More of them jump at once now. Bounce them to the van.'],async function(l){
 var FL=306,G={t:0,b:683,to:683,p:[],nx:.6,score:0,lives:3,n:0,w:96,ev:[]};var UP=465,PER=2*UP/520,FALL=(90+Math.sqrt(8100+1040*(FL-14-150)))/520;
 /* a new neighbour only jumps when the landings are far enough apart to reach them all */
 function gapOk(g){return G.p.every(function(q){if(q.dead!=null)return true;var u=((due(q).t-FALL)%PER+PER)%PER;return Math.min(u,PER-u)>=g;});}
 G.step=function(d){G.t+=d;var k=D.keys(),v=(k.ArrowRight?1:0)-(k.ArrowLeft?1:0);if(v)G.to=clamp(G.to+v*820*d,240,1130);G.b+=clamp(G.to-G.b,-2200*d,2200*d);G.w=Math.max(40,96-3*l-G.n*2.4);
  G.nx-=d;if(G.nx<=0&&gapOk(Math.max(.4,.62-.01*G.n-.03*l))){G.nx=Math.max(1,3.6-.17*G.n-.2*l)*rnd(.85,1.15);G.n++;G.p.push({x:176,y:150,vx:rnd(120,150)+Math.min(70,G.n*2.2+l*5),vy:-90,c:G.n%COL.length,r:20,h:0});G.ev.push(['jump']);}
  G.p=G.p.filter(function(q){if(q.dead!=null){q.dead+=d;return q.dead<1;}q.vy+=520*d;q.x+=q.vx*d;q.y+=q.vy*d;
   if(q.x>1172&&q.y>205){G.score++;G.ev.push(['safe']);return false;}
   if(q.vy>0&&q.y>=FL-14&&q.y<FL+16&&Math.abs(q.x-G.b)<G.w){q.y=FL-14;q.vy=-UP;q.h++;G.dip=.2;G.ev.push(['boing',q.h]);}
   else if(q.y>346){q.y=346;q.dead=0;G.lives--;G.ev.push(['ouch',q.x]);if(G.lives<=0)G.over='lost';}return true;});if(G.dip>0)G.dip-=d;};
 function due(q){var a=260,b=q.vy,c=q.y-(FL-14),u=(-b+Math.sqrt(Math.max(0,b*b-4*a*c)))/(2*a);return{t:u,x:q.x+q.vx*u};}
 function next(){var b=null;G.p.forEach(function(q){if(q.dead!=null)return;var z=due(q);if(z.x<1165&&(!b||z.t<b.t))b=z;});return b;}
 await D.owngame({G:G,job:['Move the blanket with your mouse. Bounce the neighbours to the van!','If three neighbours hit the ground, the game is over.'],
  move:function(p){G.to=clamp(p[0],240,1130);},pilot:function(G,P){var z=next();if(!z||z===G.pz)return;var k=Math.round(z.x/12);if(k!==G.pk){G.pk=k;var u=z.x+rnd(-1,1)*P.e*2.4;setTimeout(function(){G.to=clamp(u,240,1130);},P.r*420);}},
  ev:function(e){if(e[0]==='boing')snd(300+e[1]*110,.2,'sine',.12,620+e[1]*110);if(e[0]==='safe'){snd(760,.25,'triangle',.12,1250);pop('Safe!',1235,170);if(G.score===5)job('Five are out! The ill house is cut off from the rest.','The go ends when all three hearts are gone.');}if(e[0]==='ouch'){snd(130,.4,'sawtooth',.12,60);pop('Ouch!',e[1],270,'#c92a2a');}},
  at:function(){var z=next();return z?{at:[clamp(z.x,240,1130),FL],r:46,t:'The next one lands here. Move the blanket under it.'}:{t:'Somebody is about to jump. Move your mouse to put the blanket near the house.'};},
  bar:function(){return['Safe: '+G.score,1,'#b2f2bb'];},avoid:function(){var a=[[230,240,910,130,5],[60,60,170,310,5]];G.p.forEach(function(q){if(q.dead==null&&q.x!=null)a.push([q.x-40,q.y-60,80,90,6]);});return a;},
  draw:function(G,dt,t){D.sky('#a5d8ff','#e7f5ff','#8ce99a',334);D.cloud(520,120,.8);D.cloud(900,95,.9);houseAt(24,338,150,214,'#c0eb75','#5c940d',t);x.fillStyle='#364fc7';x.beginPath();x.roundRect(106,130,54,54,8);x.fill();Bug(x,66,190,20,'worm',t,{});Bug(x,112,254,24,'worm',t+1,{});tx('Ill house',99,306,17);
   Toy.box(x,1180,232,170,92,16,'#ffffff');Toy.box(x,1296,254,52,40,8,'#74c0fc',{flat:1});Toy.ball(x,1216,328,20,20,'#495057');Toy.ball(x,1314,328,20,20,'#495057');tx('SAFE',1236,276,24,'#2b8a3e');D.hearts(G.lives,3,1200,84);
   var y=FL+(G.dip>0?12:0);Pet(x,{x:G.b-G.w-14,y:346,r:26,col:COL[0],t:t,joy:1});Pet(x,{x:G.b+G.w+14,y:346,r:26,col:COL[3],t:t,joy:1});Toy.tube(x,[[G.b-G.w,FL-6],[G.b-G.w/2,y+3],[G.b,y+8],[G.b+G.w/2,y+3],[G.b+G.w,FL-6]],13,'#ff6b6b');
   G.p.forEach(function(q){Toy.sh(x,q.x,346,18,5,.2);Pet(x,{x:q.x,y:q.y+14,r:q.r,col:COL[q.c],t:t,joy:q.dead==null,sad:q.dead!=null});});}});
 return G.score;},function(n){return'You got '+n+(n===1?' neighbour':' neighbours')+' out safely.';});};

/* ---- cannon: three shots across the town; worms bounce it on, mud stops it ---- */
XP.cannon=function(){return D.xgo('cannon',S.name+' wants to fly across the town!',['Three shots. Your longest one counts. Worms are bouncy!','More mud today. Three shots, and your longest one counts.'],async function(l){
 var GR=330,G={shot:0,best:0,ph:'ang',t:0,a:0,pw:0,x:0,y:0,vx:0,vy:0,fl:3,cam:0,th:[],ev:[],d:[]};
 function town(){G.th=[];var a=620;while(a<16000){a+=rnd(150,300);var m=Math.random();G.th.push({x:a,k:m<.46?'worm':m<.46+.2+.02*Math.min(6,l)?'mud':m<.86?'big':'kite',y:rnd(90,190)});}G.th=G.th.filter(function(q){return q.k!=='kite'||(q.y=rnd(100,200));});}
 function ready(){G.shot++;G.ph='ang';G.t=0;G.x=150;G.y=250;G.fl=3;G.cam=0;town();}
 ready();function ang(){return .25+.95*(.5-.5*Math.cos(G.t*2.5));}function pw(){return .5-.5*Math.cos(G.t*3.4);}
 function press(){if(G.over)return;if(G.ph==='ang'){G.a=ang();G.ph='pow';G.t=0;snd(400,.1,'triangle',.1);}else if(G.ph==='pow'){G.pw=pw();G.ph='fly';G.t=0;var v=430+520*G.pw;G.vx=Math.cos(G.a)*v;G.vy=-Math.sin(G.a)*v;G.ev.push(['bang']);}else if(G.ph==='fly'&&G.fl>0){G.fl--;G.vy=Math.min(G.vy,0)-270;G.vx+=70;G.ev.push(['flap']);}}
 function m(){return Math.max(0,Math.round((G.x-150)/20));}
 G.step=function(d){G.t+=d;if(G.ph==='end'){if(G.t>1.5){if(G.shot>=3)G.over='end';else ready();}return;}if(G.ph!=='fly')return;G.vy+=560*d;G.x+=G.vx*d;G.y+=G.vy*d;G.cam=Math.max(0,G.x-420);
  G.th.forEach(function(q){if(q.u||Math.abs(q.x-G.x)>46)return;if(q.k==='kite'){if(Math.abs(q.y-G.y)<44){q.u=1;G.vx+=150;G.vy=-330;G.fl=Math.min(3,G.fl+1);G.ev.push(['kite']);}}else if(G.y>GR-46&&G.vy>0){q.u=1;if(q.k==='mud'){G.vx=0;G.y=GR;land('mud');}else{G.vy=q.k==='big'?-560:-430;G.vx=G.vx*.98+(q.k==='big'?110:60);G.ev.push(['boing',q.k]);}}});
  if(G.ph==='fly'&&G.y>=GR){G.y=GR;if(G.vx>120&&Math.abs(G.vy)>90){G.vy*=-.48;G.vx*=.66;G.ev.push(['bump']);}else land('stop');}};
 function land(w){var n=m();G.d.push(n);G.ph='end';G.t=0;G.vx=0;var r=n>G.best;G.best=Math.max(G.best,n);G.ev.push(['land',w,n,r]);}
 await D.owngame({G:G,job:['Click to set the angle. Click again when Power is high!','In the air, each click is a flap. You get three.'],linger:.3,down:press,key:function(k){if(k===' ')press();},
  pilot:function(G,P,d){if(G.ph==='ang'){if(Math.abs(ang()-.78)<.03+P.e*.004&&G.t>.5)press();}else if(G.ph==='pow'){if(pw()>.97-P.e*.016&&G.t>.4)press();}else if(G.ph==='fly'&&G.vy>0&&G.y>GR-90&&G.fl>0&&!G.th.some(function(q){return q.k!=='mud'&&q.k!=='kite'&&Math.abs(q.x-G.x-G.vx*.15)<44;}))press();},
  ev:function(e){if(e[0]==='bang'){flash();snd(110,.5,'square',.14,40);job('Fly! Click to flap.','Flap when it is about to hit the mud.');}if(e[0]==='flap')snd(500,.15,'sine',.12,900);if(e[0]==='boing'){snd(240,.3,'sine',.14,820);pop(e[1]==='big'?'BOING!':'Boing!',G.x-G.cam,240);}if(e[0]==='kite'){snd(800,.3,'triangle',.12,1400);pop('Whee! One more flap',G.x-G.cam,150);}if(e[0]==='bump')snd(170,.12,'sine',.12,90);
   if(e[0]==='land'){snd(e[3]?700:160,.4,'triangle',.12,e[3]?1200:80);pop(e[2]+' metres!',G.x-G.cam,200,e[3]?'#2b8a3e':'#e8590c');job(e[1]==='mud'?'Splat! The mud stopped it at '+e[2]+(e[2]===1?' metre.':' metres.'):'It stopped at '+e[2]+(e[2]===1?' metre.':' metres.'),G.shot<3?(3-G.shot===1?'One more shot.':'Two more shots.'):'That was the last shot.');}},
  at:function(){return G.ph==='ang'?{at:[190,240],r:60,t:'Click when the cannon points about halfway up.'}:G.ph==='pow'?{at:[330,200],r:50,t:'Click when the bar is nearly full.'}:G.ph==='fly'?{t:G.fl?'Click to flap just before it hits the ground or mud.':'No flaps left. Click Got it, then watch it land.'}:{t:G.shot<3?'Click Got it. The next shot starts by itself.':'Nothing to click yet. Click Got it, then just watch.'};},
  bar:function(){return['Shot '+Math.min(3,G.shot)+' of 3 · Best '+G.best+' m',1,'#d0bfff'];},avoid:function(){return[[110,130,300,200,5]];},
  draw:function(G,dt,t){D.sky('#74c0fc','#fff3bf','#8ce99a',GR);var c=G.cam;for(var i=0;i<8;i++)D.cloud(((i*260-c*.18)%2080+2080)%2080-200,110+i%3*34,.7);
   for(i=0;i<16;i++){var a=((i*170-c*.5)%2720+2720)%2720-200,h=60+i*37%70;houseAt(a,GR+2,96,h,['#ffd8a8','#d0bfff','#a5d8ff','#fcc2d7'][i%4],['#e8590c','#7048e8','#1c7ed6','#c2255c'][i%4],t);}
   for(var k=Math.floor(c/500);k<Math.floor(c/500)+5;k++)if(k>0)tx(k*25+' m',150+k*500-c,358,17);
   G.th.forEach(function(q){var a=q.x-c;if(a<-80||a>1450)return;if(q.k==='mud'){Toy.ball(x,a,GR+6,52,12,'#7f5539');}else if(q.k==='kite'){x.save();x.translate(a,q.y+Math.sin(t*2+q.x)*6);x.rotate(.3);Toy.box(x,-20,-20,40,40,5,q.u?'#ced4da':'#f06595');x.restore();}else Bug(x,a,GR-(q.k==='big'?26:16)+(q.u?10:0),q.k==='big'?38:25,'worm',t+q.x,{});});
   if(c<500){x.save();x.translate(150-c,GR-34);x.rotate(-(G.ph==='ang'?ang():G.a));Toy.box(x,-20,-30,130,60,20,'#e03131');x.restore();Toy.ball(x,140-c,GR-14,30,30,'#495057');}
   if(G.ph==='pow'||G.ph==='ang'){var p=G.ph==='pow'?pw():0;x.fillStyle='#fff';x.strokeStyle='#1b2a41';x.lineWidth=3;x.beginPath();x.roundRect(316,130,30,150,12);x.fill();x.stroke();x.fillStyle=p>.85?'#2f9e44':'#ff922b';x.beginPath();x.roundRect(320,276-142*p,22,142*p,8);x.fill();tx('Power',331,298,16);}
   else{x.save();x.translate(G.x-c,G.y-26);x.rotate(G.ph==='fly'?G.t*3:0);Pet(x,{x:0,y:26,r:28,col:COL[0],t:t,joy:1});x.restore();for(i=0;i<3;i++){x.globalAlpha=i<G.fl?1:.2;Toy.ball(x,1130+i*34,82,12,12,'#4dabf7');x.globalAlpha=1;}tx('Flaps',1080,82,17);tx(m()+' m',1290,84,24);}}});
 return G.best;},function(n){return'Your longest shot was '+n+' metres.';});};

/* ---- roofs: Space to jump; the worms are right behind ---- */
function star(a,b,r){x.fillStyle='#228be6';x.strokeStyle='#fff';x.lineWidth=3;x.lineJoin='round';x.beginPath();for(var i=0;i<10;i++){var g=-Math.PI/2+i*Math.PI/5,k=i%2?r*.48:r;x.lineTo(a+Math.cos(g)*k,b+Math.sin(g)*k);}x.closePath();x.stroke();x.fill();}
XP.roofs=function(){return D.xgo('roofs','Run, '+S.name+'! The worms are behind you.',['Press Space to jump. Press it again in the air to jump higher.','Longer gaps today. Press Space twice for a big jump.'],async function(l){
 var G={t:0,x:0,y:240,vy:0,j:0,v:300+l*12,lead:330,r:[],ev:[],air:0,co:0};
 function add(){var q=G.r[G.r.length-1],s=q?q.x+q.w+rnd(85,130+Math.min(90,G.x/110)+l*6):-200,w=q?rnd(330,620):1300,y=q?clamp(q.y+rnd(-48,48),215,300):240,o=[],st=[];if(q&&w>380&&Math.random()<.6)o.push({x:s+w*rnd(.5,.68)});for(var i=0;q&&i<3;i++)st.push({x:s+60+i*46,y:y-(Math.random()<.5?40:88)});G.r.push({x:s,w:w,y:y,o:o,st:st,c:G.r.length});}
 for(var i=0;i<6;i++)add();function under(a){return G.r.find(function(q){return a>=q.x-8&&a<=q.x+q.w+8;});}
 function jump(){if(G.over||G.fell)return;if(G.j<2){G.vy=G.j?-400:-470;G.j++;G.ev.push(['jump']);}}
 G.step=function(d){G.t+=d;if(G.fell){G.fell-=d;G.y+=420*d;if(G.fell<=0){G.fell=0;if(G.lead<=0){G.over='lost';return;}var q=G.r.find(function(q){return q.x+q.w>G.x+60;});G.x=Math.max(G.x,q.x+30);G.y=q.y-150;G.vy=0;G.j=0;}G.lead-=70*d;return;}
  G.v=Math.min(720,G.v+d*5.2);var sp=G.slow>0?.45:1;if(G.slow>0)G.slow-=d;G.x+=G.v*sp*d;G.lead=Math.min(360,G.lead+(G.slow>0?-135:9-Math.min(16,G.t*.17))*d);G.vy+=1180*d;var oy=G.y;G.y+=G.vy*d;var u=under(G.x);
  if(u&&G.vy>=0&&oy<=u.y+10&&G.y>=u.y){G.y=u.y;G.vy=0;G.j=0;}else if(G.y>400){G.fell=.7;G.lead-=105;G.ev.push(['fall']);}else if(!G.j&&!u)G.j=1;
  G.r.forEach(function(q){q.o.forEach(function(o){if(!o.u&&Math.abs(o.x-G.x)<26&&G.y>q.y-38){o.u=1;G.slow=.6;G.ev.push(['trip']);}});q.st.forEach(function(s){if(!s.u&&Math.abs(s.x-G.x)<30&&Math.abs(s.y-(G.y-24))<40){s.u=1;G.lead=Math.min(360,G.lead+7);G.co++;G.ev.push(['star']);}});});
  if(G.r[0].x+G.r[0].w<G.x-700){G.r.shift();add();}if(G.lead<=0){G.lead=0;G.over='lost';}};
 function danger(){var u=under(G.x),o=u&&u.o.find(function(o){return!o.u&&o.x>G.x;});var a=u?u.x+u.w-G.x:0,b=o?o.x-G.x:1e4;return{d:Math.min(a,b),w:b<a?'chimney':'gap',air:!u};}
 await D.owngame({G:G,job:['Press Space to jump the gaps and the chimneys.','Blue stars push the worms back.'],down:jump,key:function(k){if(k===' '||k==='ArrowUp')jump();},
  pilot:function(G,P){var z=danger();if(G.y>=((under(G.x)||{y:999}).y)-2&&G.j===0){var k=z.w==='gap'?.13:.24;if(G.pr==null)G.pr=rnd(-1,1)*P.e*2.6;if(z.d<G.v*k+G.pr){if(Math.random()>P.r*.12)jump();G.pr=null;}}else if(G.j===1&&G.vy>150){var n=G.r.find(function(q){return q.x>G.x;}),f=under(G.x);if(!f&&n&&G.y>n.y-95)jump();}},
  ev:function(e){if(e[0]==='jump')snd(360,.16,'sine',.1,720);if(e[0]==='star')snd(900,.1,'triangle',.08,1300);if(e[0]==='trip'){snd(150,.25,'square',.1,80);pop('Bump!',420,180,'#c92a2a');}if(e[0]==='fall'){snd(500,.6,'sine',.12,90);pop('Whoops!',420,250,'#c92a2a');}},
  at:function(){var z=danger();return G.fell?{t:'It climbs back up. The worms are closer now!'}:G.lead<120?{t:'The worms are close. Press Space at the next gap and catch the blue stars!'}:z.w==='chimney'?{t:'Press Space just before the chimney.'}:{t:'Press Space at the edge of the roof. Twice for a big jump.'};},
  bar:function(){return[Math.round(G.x/20)+' m',G.lead/360,G.lead<120?'#ff8787':'#8ce99a'];},avoid:function(){return[[40,150,700,220,6]];},
  draw:function(G,dt,t){D.sky('#ffd8a8','#fff0f6',null);Toy.ball(x,1130,140,44,44,'#ffd43b');for(var i=0;i<14;i++){var a=((i*190-G.x*.3)%2660+2660)%2660-200;x.fillStyle=i%2?'#fcc2d7':'#eebefa';x.fillRect(a,250-i*41%90,130,300);}
   var c=G.x-420;G.r.forEach(function(q){var a=q.x-c;if(a>1420||a+q.w<-40)return;Toy.box(x,a+10,q.y+14,q.w-20,300,8,['#a5d8ff','#b2f2bb','#ffec99','#d0bfff'][q.c%4]);for(var k=0;k<q.w/80-1;k++){x.fillStyle='#fff';x.beginPath();x.roundRect(a+36+k*80,q.y+44,34,36,6);x.fill();}Toy.box(x,a,q.y,q.w,20,8,['#1c7ed6','#2f9e44','#f08c00','#7048e8'][q.c%4]);
    q.o.forEach(function(o){Toy.box(x,o.x-c-17,q.y-36,34,40,5,o.u?'#ced4da':'#e03131');});q.st.forEach(function(s){if(!s.u)star(s.x-c,s.y+Math.sin(t*4+s.x)*3,15);});});
   var wx=420-G.lead;for(i=5;i>=0;i--){var b=wx-i*54-Math.sin(t*9+i)*5,f=under(c+b);if(b>-60)Bug(x,b,(f?f.y:270)-24-Math.abs(Math.sin(t*8+i))*14,32,'worm',t+i*.4,{open:i===0,look:[1,0]});}
   Pet(x,{x:420,y:G.y+Math.abs(Math.sin(G.t*16))*(G.j?0:-7),r:30,col:COL[0],t:t,look:[1,0],joy:G.lead>150,sad:G.lead<100});}});
 return Math.round(G.x/20);},function(n){return'You ran '+n+' metres over the roofs.';});};
})();
