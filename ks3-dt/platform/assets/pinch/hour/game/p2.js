/* part 2: the spring boards. :hover is HER pointer */
async function board(o,g,X){ttl(X?'Boing!':'Mind the gap');o.p2=0;
 deck(-900,-170);deck(-50,130);deck(250,430);const T=tup(-440);lamp(-330);lamp(40);lamp(330);bunt(-330,40,92);bunt(40,330,92);booth(385,'Cakes','#1f8fa0',84);
 let px=0;const B=[-200,100].map(x=>{const e=el('brd','<div></div>');e.style.left=x-30+'px';return{x,e,p:e.firstChild,on:0,up:0}});
 const t=tag('board',{sel:'.board:hover',p:'transform',pre:'translateY(-',u:'px',post:')',a:0,b:200,s:5,v:0,x:30,y:190,c:'#8b4fb8',ends:['low jump','high jump'],on:v=>px=v});
 let over=0,wet=0,live=[];const sc=n=>X?chip(`Cats across: ${over}`,`Cats in the sea: ${wet} of 3`,gold11('boards')):chip(`Cats across: ${over} of ${n}`,`Cats in the sea: ${wet} of 3`);
 TICK=dt=>{B.forEach(b=>{const h=b.e.matches(':hover');b.hit=h&&!b.on;b.on=h;b.up+=((h?px:0)-b.up)*Math.min(1,dt*18);b.p.style.transform=`translateY(${-b.up*.5}px)`;if(b.hit&&px)snd('boing')});
  live.forEach(p=>{if(p.air||p.end)return;const b=B[p.n];if(!b){p.x+=70*dt;p.v=1;p.ph+=dt*9;if(p.x>345){p.end='ok'}return}
   const d=p.x-b.x;if(d>=-30&&d<=34&&b.hit&&px){p.v=0;p.n++;p.thrown=1;const R=px*2.75/p.w;p.say(p.sw?'Not agaaain!':rnd(['WHEEE!','My tummy!','Wahey!']),900);p.lift(1);const f=p.sw&&px>=150?640:R,vy=300+Math.min(260,f*.5),T0=2*vy/900;p.fly(f/T0,vy,{spin:360,land:q=>{if(q.y>0||q.y<-24||q.air.vy>0)return 0;const X=q.x;if((X<-172||(X>-52&&X<132)||(X>248&&X<430))){q.y=0;return'land'}return 0}}).then(r=>{p.lift(0);if(r==='land'){snd('pop');if(p.x>248)p.n=9;else p.n=p.x>-60?1:0;if(p.n===1&&p.x>108)p.x=108}else p.end=r});return}
   if(d>-52&&d<-26&&b.on&&px&&!p.thrown){p.v=0;if(!p.b)p.say('The board is up. I am stuck!',1200);return}
   if(d<-30)p.thrown=0;const v=d>-30?34:d<-95?p.sp*1.9:p.sp;p.x+=v*dt;p.d=1;p.v=1;p.tx=1e4;p.ph+=dt*(v/9);if(d>32){p.v=0;p.say(rnd(['Nobody pointed!','Oh no.','GAP!']),900);p.fly(26,60,{spin:200}).then(r=>p.end=r)}});
  live.forEach(p=>{if(!p.end||p.dn)return;p.dn=1;if(p.end==='ok'){over++;snd('in');fx('Across!',p.x,120,'#2f7d4f');p.fade()}else if(p.sw){}else{wet++;p.swim=1;p.say(rnd(['Wet!','Cold! Cold!','Not funny.']),1100);setTimeout(()=>p.fade(),1500)}});live=live.filter(p=>!p.dn)};
 const NEED={n:80,h:135,k:45},K={n:['pale',84,1,74],h:['tab',120,1.7,58],k:['blue',54,.55,86]};
 const send=(k,hat)=>{const[n,h,w,sp]=K[k],p=pup(n,V.l-40,{h,z:3,hat});p.w=w;p.sp=sp*(X?Math.min(1.7,1+over*.025):1);p.n=0;p.kind=k;live.push(p);return p};
 const hint=()=>{const p=live.filter(q=>!q.air&&!q.end&&q.n<2).sort((a,b)=>(B[a.n].x-a.x)-(B[b.n].x-b.x))[0];if(!p)return HP.wait('Next cat coming. Watch the left side.');const b=B[p.n],d=p.x-b.x,need=p.sw?200:NEED[p.kind];
  if(Math.abs(px-need)>14)return HP.tag('board',need,p.sw?'Pinch! As big as it goes.':p.kind==='h'?'A big heavy cat. Make the number bigger.':p.kind==='k'?'A tiny kitten. Make the number smaller.':'This is how far the board jumps up. Drag it to 80.',9);
  if(b.on&&d<-26)return HP.off(b.e,'Move your pointer away from this board, so it goes down.')||HP.wait('Wait.');if(d>-20)return HP.over(b.e,'Now! Point at the board.');return HP.wait('Wait until the cat stands on the board.')};
 if(X){sc();job('Get as many cats across as you can. They get faster! It ends when three fall in the sea.');HINT=hint;let n=0,at=0,k='n';while(wet<3){if(live.length<2&&performance.now()>at&&(n%3||!live.length)){if(n%3===0)k=rnd(['n','h','k'].filter(q=>q!==k));send(k,1+n%3);n++;at=performance.now()+1500/HOSTV()}sc();await wait(60)}sc();live.forEach(p=>p.gone());live=[];return end11(o,over,'cats across the pier')}
 job('The number is how <b>high</b> a purple board jumps. Drag it to the right, then <b>point</b> at a board to see.');T.say('My guests fall in the gaps! Make the boards throw them over.',0);HINT=()=>px<60?HP.tag('board',80,'This is how far the board jumps up. Drag it to 80.',9):HP.over(B[0].e,'Now point at this board. No click.');
 let tried=0;await until(()=>{if(B[0].up>30||B[1].up>30)tried=1;return tried});T.say('It jumps when you point! Here they come.',2200);await wait(1100);
 for(;;){over=wet=0;const W=['n','n','h','k','k','h'],G=6;sc(G);HINT=hint;let i=0,at=0;job('When a cat steps on a board, <b>point</b> at it to throw the cat over the gap. Then point away.');
  let n=0;while(over<G&&wet<3){if(live.length<(n>2?2:1)&&performance.now()>at){const k=W[n%W.length];if(!live.some(p=>p.kind!==k)){if(n===2){job('This cat is big and heavy. Make the number bigger for him.')}if(n===3){job('A tiny kitten! Too big a number throws a kitten too far.')}send(k,k==='k'?0:1+n%3);at=performance.now()+1700*EASE/HOSTV();n++}}sc(G);await wait(60)}
  sc(G);if(wet>=3){HINT=null;live.forEach(p=>p.gone());live=[];await card('Three cats fell in the sea','Point when the cat is on the board. Big cats need a bigger number.');continue}break}
 snd('win');live.forEach(p=>p.gone());live=[];T.say('Nobody is wet! Well done.',1700);await wait(1200);
 for(;;){job('Pinch is back, and he stole a cake! Make the number huge, and throw him <b>right off the pier</b>.');const s=pup('throw',V.l-40,{z:5,hat:2});s.w=1;s.sp=70;s.n=0;s.sw=1;s.say('A cake? What cake?',2500);live.push(s);HINT=hint;await until(()=>s.end);if(s.end==='ok'||s.x<430){if(s.end==='ok')over--;s.gone();job('He got away! Make the number as big as it goes.');T.say('Bigger! Much bigger!',2200);await wait(1800);continue}
  s.say('I will be baaack!',0);s.swim=1;break}
 snd('win');job('Pinch is gone, and your guests can cross the pier.');HINT=null;o.p2=3-wet;await go('Fix the next bit')}
const HOSTV=()=>+Q.get('speed')||1;
