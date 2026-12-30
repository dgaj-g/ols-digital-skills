/* part 8: Great-Aunt Queenie's scooter. animation-duration is the throttle */
async function queenie(o,g){ttl('Faster!');const HX=-230;let kind=0,X=0,v=0,dur=5,far=0,built=-900,next=900,H=[],n=5,crash=0,run=0,fall=0,jump=null,slow=0,last=0,over=0;
 const D=[];const ext=()=>{while(built<X+1500){const a=built;let b=a+700;D.push([a,b,deck(a,b)]);built=b}};
 /* one long pier with holes: a hole hides the planks */
 ext();
 const Q8=pup('scarf',0,{z:6,h:88,d:-1});Q8.d=1;const sc=el('sc8','<i></i><i></i><b></b><u></u>');sc.style.setProperty('--d','5s');
 const t=tag('sc',{sel:'.scooter',p:'animation-duration',u:'s',a:.5,b:5,s:.05,v:5,x:-300,y:155,c:'#e5432f',ends:['fast','slow'],px:(w,h)=>[cl(sx2(-300)-w/2,6,V.sw-w-6),6],on:x=>{dur=x;sc.style.setProperty('--d',x+'s')}});function sx2(x){return V.cx+x*V.k}
 const vt=()=>cl(300/dur,60,600);
 const P=pup('throw',V.r+300,{z:5,h:92});P.hid=1;const HT=[1,2,3,1,2],pile=[];
 const mkpile=()=>{pile.forEach(p=>PUPS.includes(p)&&p.gone());pile.length=0;HT.slice(0,n).forEach(h=>pile.push(pup('hat'+h,P.x,{z:6,h:28})))};
 let pv=0,gone=0;
 const chips=()=>chip(`Hats Pinch still has: ${n}`,`Crashes: ${Math.min(crash,3+kind)} of ${3+kind}`);
 const haz=()=>{const k=H.length&&H[H.length-1].k==='gap'?(Math.random()<.75?'band':'gap'):(Math.random()<.75?'gap':'band');const h={k,x:next,m:[]};
  if(k==='gap'){h.w=104;h.e=el('gp8');h.e.style.left=next+'px';h.s=el('sn8','GAP<b>go fast</b>')}else{h.w=0;h.s=el('sn8 sl','CATS<b>go slow</b>');h.m=['tuba','drum','pipe'].map((c,i)=>{const p=pup(c,next+i*52,{z:4,h:c==='drum'?56:76});return p})}
  h.s.style.left=next-(k==='gap'?250:300)+'px';H.push(h);next+=ran(610,720)+kind*90};
 const crashed=async(t,k)=>{crash++;chips();shake();fx(t,X,120,'#e5432f');if(crash>=3+kind&&run===1)over=1};
 TICK=dt=>{const n0=performance.now();ext();let want=slow>0?50:vt();slow-=dt;v+=(want-v)*Math.min(1,dt*3.4);if(!run)v=0;if(run===3)v+=(0-v)*Math.min(1,dt*6);X+=v*dt;
  let y=0;
  if(run===1||run===2){while(next<X+1000&&run===1)haz();
   H.forEach(h=>{if(h.d)return;if(h.k==='gap'){if(!h.j&&X>h.x-8){h.j=1;if(v>=190-kind*25){jump={a:X,b:h.x+h.w+34};snd('boing');Q8.say(rnd(['WHEEE!','Tally ho!','Geronimo!']),900)}else{h.d=1;fall=1.25;splash(X+30,2);Q8.say('I am WET!',1200);crashed('SPLASH!');X=h.x+h.w+30;slow=.5}}if(h.j&&X>h.x+h.w+20)h.d=1}
    else{h.m.forEach(p=>{if(!p.air)p.ph+=dt*7,p.y=Math.abs(Math.sin(p.ph))*5});if(X>h.x-46){if(v>172+kind*28){h.d=1;h.m.forEach((p,i)=>p.fly(150+i*70,380+i*50,{spin:400}).then(()=>p.gone()));snd('bonk');crashed('CRASH!');slow=.9}else if(!h.p){h.p=1;h.m[0].say(rnd(['After you, madam.','Good evening.','Lovely scooter!']),1300);snd('mew')}if(X>h.x+190)h.d=1}}})}
  if(jump){const k=(X-jump.a)/(jump.b-jump.a);if(k>=1)jump=null;else y=Math.sin(k*Math.PI)*58}
  if(fall>0){fall-=dt;y=-46*Math.sin(Math.min(1,fall/1.25)*Math.PI)}
  Q8.x=X-6;Q8.y=y+22;Q8.rot=y>0?-8:0;sc.style.transform=`translate(${X-44}px,${-y}px) rotate(${y>0?-8:0}deg)`;sc.style.setProperty('--sp',v<12?'paused':'running');
  if(P.hid===0){if(run===1){far+=(pv-v)*dt;far=cl(far,40,590);if(far<72&&!last&&y<30&&fall<=0&&n>0){last=1.1;n--;const h=pile[n];h.off=1;h.fly(-200,330,{spin:500}).then(()=>h.gone());snd('hat');snd('bonk');fx('Got one!',X+40,130,'#2f7d4f');Q8.say(rnd(['Got you!','Mine, I think!','AGAIN!','Oh, I LIKE this.']),1100);P.say(rnd(['OW!','My hats!','She is 94!','Stop that!']),1100);chips();P.bst=1.15}
     if(P.bst>0){P.bst-=dt;pv=v+400}else pv=165+(5-n)*13;last=Math.max(0,last-dt)}
    P.x=X+far;P.d=1;P.ph+=dt*11;let py=Math.abs(Math.sin(P.ph))*7;H.forEach(h=>{if(h.k==='gap'&&P.x>h.x-40&&P.x<h.x+h.w+40)py=Math.sin((P.x-h.x+40)/(h.w+80)*Math.PI)*56;if(h.k==='band'&&P.x>h.x-40&&P.x<h.x+150)py=Math.max(py,Math.sin((P.x-h.x+40)/190*Math.PI)*92)});P.y=py}
  pile.forEach((p,i)=>{if(p.off)return;p.x=P.x+2+Math.sin(n0/150+i)*(i+1);p.y=P.y+82+i*15});
  H=H.filter(h=>{if(h.x<X-900){h.e&&h.e.remove();h.s.remove();h.m.forEach(p=>PUPS.includes(p)&&p.gone());return false}return true});while(D.length&&D[0][1]<X-1000)D.shift()[2].remove();
  V.cam=X-HX;cam();V.camx=1};
 /* she wants a go */
 run=0;chip('Great-Aunt Queenie, 94');Q8.say('I am 94, dear. Is this thing ON?',2600);job('Great-Aunt Queenie, 94, wants to race. Each turn of her wheels takes <b>5 seconds</b>. Make that much quicker!');await wait(700);run=4;
 HINT=()=>HP.tag('sc',1.5,'A shorter time turns the wheels faster. Drag it to the left.',.35);await until(()=>dur<=2.2);Q8.say('FASTER! I was a racing driver!',0);snd('in');HINT=()=>HP.tag('sc',.8,'Even faster! Less than 1 second.',.12);await until(()=>dur<=1);Q8.say('NOW we are talking!',1500);snd('whee');HINT=null;await wait(1300);
 far=640;P.hid=0;pv=v;mkpile();P.say('Mine, all mine!',1700);snd('yowl');job('It is Pinch, with <b>five stolen hats!</b> Catch him!');run=5;for(let i=0;i<26;i++){far=640-i*9;await wait(40)}Q8.say('After that cat!',1500);
 HINT=()=>{const h=H.find(h=>!h.d&&h.x>X-10);const d=h?h.x-X:9e9;if(h&&h.k==='band'&&d<Math.max(400,v*1.35))return HP.tag('sc',2.4,'Cats on the pier! Slow down. A longer time is slower.',.5);if(H.some(h=>h.k==='band'&&h.p&&!h.d&&X<h.x+190))return HP.wait('Go past them slowly.');return HP.tag('sc',.75,'The way is clear. A shorter time is faster. Catch him!',.2)};
 for(let go8=0;;go8++){crash=0;kind=Math.min(3,go8);over=0;H.forEach(h=>{h.e&&h.e.remove();h.s.remove();h.m.forEach(p=>PUPS.includes(p)&&p.gone())});H=[];next=X+760;far=430;P.bst=0;last=0;mkpile();chips();run=1;job('Go <b>fast</b> to jump the gaps. Go <b>slow</b> past the cats. Catch Pinch!');let out=0;const c=clock(95*Math.min(1.7,EASE),'His boat leaves in',()=>out=1);await until(()=>n<=0||over||out);c.stop();if(n<=0)break;
  run=0;HINT2=HINT;P.say('Bye bye, Granny!',1500);snd('yowl');await card(over?'Queenie’s scooter is broken':'Pinch got away in his boat',over?'At a GAP sign, make the time short and go fast. At a CATS sign, make it long and go slow. You keep the hats you got back.':'When there is no sign ahead, make the time shorter to go faster. You keep the hats you got back.')}
 /* the end of the pier */
 HINT=null;run=2;t.lock(1);o.p8=Math.max(0,3-crash);P.say('No more hats! No more PIER!',0);snd('aah');job('The pier ends here! Pinch cannot stop!');H.forEach(h=>{h.d=1;if(h.x>X+40)[h.e,h.s].forEach(e=>e&&(e.style.transition='opacity .35s',e.style.opacity=0))});
 for(let i=0;i<30;i++){far=Math.max(far,70)+(300-far)*.12;await wait(30)}run=3;await until(()=>v<8,2500);run=0;v=0;t.off();
 const EX=X+250;const g8=el('gp8 end');g8.style.left=EX+'px';g8.style.width='1400px';P.hid=2;P.say('');P.x=EX+22;P.y=-46;P.d=-1;P.rot=0;let pull=0,slip=0;const rp=el('rp8');const tk=TICK;TICK=dt=>{tk(dt);if(P.hid===2){pull=Math.max(0,pull-dt*.55);P.x=EX+24;P.y=-52+pull*13;P.rot=Math.sin(performance.now()/130)*9;rp.style.cssText=`left:${X+30}px;width:${EX-X-10}px`}};
 P.say('HELP! I cannot swim!',0);Q8.say('Hold on. I know that tail.',2300);await wait(1500);job('Pull him up! Click <b>Pull!</b> again and again. Quick!');const b=document.createElement('button');b.className='let';b.id='run';b.textContent='Pull!';$('#over').append(b);const at=()=>{b.style.left=sx((X+EX)/2)-b.offsetWidth/2+'px';b.style.top=sy(150)+'px'};at();addEventListener('resize',at);b.onclick=()=>{pull+=1;snd('creak');b.blur()};HINT=()=>HP.hit(b,'Click <b>Pull!</b> again and again.');
 const tE=performance.now();await until(()=>pull>=5||performance.now()-tE>14000);HINT=null;b.remove();removeEventListener('resize',at);rp.remove();P.hid=3;P.rot=0;if(pull<5){P.say('');splash(EX+30,2);await wait(700)}else snd('boing');P.say('');P.x=EX-60;P.y=0;P.d=-1;snd('win');Q8.d=1;
 job('Pinch is safe. And it looks like Queenie knows him...');P.say('...Granny?',1700);snd('mew');await wait(1800);Q8.say('PINCHY! You never came to my party!',2300);await wait(2400);P.say('Nobody asked me.',1700);await wait(1800);
 Q8.say('Then I am asking. Cake at four?',2300);await wait(2400);P.say('...Is there jam?',0);snd('win');for(let i=0;i<14;i++){const h=pup('hat'+(1+i%3),X+ran(-220,240),{y:250+ran(0,160),z:9,h:32});h.fly(ran(-20,20),0,{g:260,spin:120,land:q=>q.y<=0&&(q.y=0,'ok')})}
 job('Five hats back, and a guest for tea. But one hat is still missing...');chip('Hats back: 5 of 5',`Crashes: ${crash}`);await go('Next')}
