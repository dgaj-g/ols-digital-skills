/* part 7: one page on every size of screen. She drags the page's own edge, and a rule stacks the cats */
async function phone(o,g){ttl('The big squeeze');V.need=1000;deck(-900,900,{norail:1});
 const S7=.66,CX=-130,NEED=480,OFF=W=>W*S7/2-56;let W=900,lim=0,fell=0,busy=0,row=1,hats=[],got=0,miss=0,man=0;
 const pg=el('pg7','<div class=bar><i></i><i></i><i></i><b></b></div>'),wd=pg.querySelector('b'),hd=document.createElement('button');hd.className='hd7';hd.id='edge';hd.innerHTML='<i></i><i></i>';$('#world').append(hd);
 const C=[['blue','#1f8fa0'],['tab','#e5432f'],['pale','#8b4fb8']].map((c,i)=>{const t=el('tub7');t.style.setProperty('--c',c[1]);const p=pup(c[0],CX,{h:54,z:6});return{p,t,i,x:CX+(i-1)*OFF(900),y:0,out:0}});
 const setW=v=>{W=cl(Math.round(v/5)*5,330,900)};
 TICK=dt=>{const w=W*S7;pg.style.left=CX-w/2+'px';pg.style.width=w+'px';hd.style.left=CX+w/2-15+'px';wd.textContent=W+' px';const r=W>lim?1:0;if(r!==row){row=r;snd('pop')}const f=Math.min(1,dt*13);
  C.forEach(c=>{const tx=row?CX+(c.i-1)*OFF(W):CX,ty=row?0:c.i*61;c.x+=(tx-c.x)*f;c.y+=(ty-c.y)*f;c.t.style.transform=`translate(${c.x-52}px,${-c.y}px)`;if(!c.out){c.p.x=c.x;c.p.y=c.y+8}});
  if(row&&W<NEED&&!C[2].out)drop()};
 /* no room: the end cat goes in the sea, then climbs back */
 const drop=async()=>{const c=C[2],p=c.p;c.out=1;fell++;snd('aah');p.say(rnd(['AAAH!','No room!','Not AGAIN!']),900);await p.fly(150,330,{spin:420});if(!PUPS.includes(p))return;p.swim=1;await until(()=>!row||W>=NEED||!PUPS.includes(p));if(!PUPS.includes(p))return;p.swim=0;p.rot=0;c.out=0;snd('boing');p.say('Brrr!',800)};
 let gx=null;hd.onpointerdown=e=>{e.preventDefault();hd.setPointerCapture(e.pointerId);gx=sx(CX+W*S7/2)-(e.clientX-$('#stage').getBoundingClientRect().left);man=1};hd.onpointermove=e=>{if(gx===null)return;const X=e.clientX-$('#stage').getBoundingClientRect().left+gx;setW(2*((X-V.cx)/V.k-CX)/S7)};hd.onpointerup=hd.onpointercancel=()=>{gx=null};
 const key=e=>{if(e.target.matches&&e.target.matches('input'))return;const s={ArrowLeft:-20,ArrowRight:20}[e.key];if(s){e.preventDefault();setW(W+s*(e.shiftKey?3:1));man=1}};addEventListener('keydown',key);
 const toW=(v,t)=>{const r=hd.getBoundingClientRect(),y=r.top+r.height/2,x=r.left+r.width/2,x2=x+(v-W)*S7/2*V.k;if(Math.abs(v-W)<=26)return HP.wait('That is the right place. Now watch.');return{r:{x:r.left,y:r.top,w:r.width,h:r.height},to:x2,tip:t,do:{k:'drag',x,y,x2,y2:y}}};
 /* 1: squeeze it */
 chip('Page 900 px wide');job('This page is on a big screen. Now it has to fit a <b>phone</b>. Drag its edge to the left.');C[1].p.say('Lots of room!',2200);
 HINT=()=>fell?null:toW(360,'This is the edge of the page. Drag it to the left.');await until(()=>fell);HINT=null;job('They fell off! Three cats in a row need <b>480 px</b> (pixels). A phone is only 360 px wide.');await wait(2300);
 /* 2: the rule */
 lim=300;const TP=()=>V.r<600?{x:V.r-214,y:232}:{x:352,y:150};const t=tag('media',{sel:'@media',p:'max-width',u:'px',a:300,b:900,s:10,v:300,...TP(),c:'#1f8fa0',ends:['small page','wide page'],on:v=>{lim=v}});{const L=t.d.querySelector('.ln'),n=L.childNodes,s=L.querySelector('span');n[1].textContent=' (';s.lastChild.textContent='px)';L.lastChild.textContent=' { stack }'}
 job('On a page smaller than this number, the cats stack in a tower. Set it a bit bigger than <b>480</b>.');let seenS=0,seenB=0,f0=fell;
 const tk=TICK;TICK=dt=>{tk(dt);if(fell!==f0){f0=fell;seenS=seenB=0;C[1].p.say('We fell before we stacked! Bigger number!',1800)}if(!row&&W<=370&&lim>=NEED-5)seenS=1;if(row&&W>=860)seenB=1;chip(`Works on a phone: ${seenS?'✓':'not yet'}`,`Works on a big screen: ${seenB?'✓':'not yet'}`)};
 HINT=()=>{const h=HP.tag('media',560,'The cats need 480 px to stand in a row. Pick a slightly bigger number.',60);if(h&&h.do.k!=='wait')return h;if(!seenS)return toW(350,'Now squeeze the page and test your rule.');return toW(900,'Drag the edge to the right, as far as it goes.')};
 let told=0,wide=0;await until(()=>{if(lim>=NEED&&!told&&!seenS){told=1;job('Now test your rule. Squeeze the page to phone size, then make it wide again.')}if(lim>=NEED&&seenS&&!seenB&&!wide){wide=1;job('It works on a phone! Now test it on a big screen. Make the page <b>900 px</b> wide.')}if(!seenS)wide=0;if(row===0&&W>=860&&told<2){told=2;C[1].p.say('We never get to spread out! Smaller number.',2200)}return seenS&&seenB});
 HINT=null;TICK=tk;snd('win');C[1].p.say('We are a TOWER! And a row!',1700);job('One rule, and your page fits every screen. But look who is here...');await wait(1800);
 /* 3: Pinch throws the hats back */
 const P=pup('throw',V.r+60,{h:88,z:4});P.say('You want your hats? CATCH!',1900);snd('yowl');await P.walk(400,260);P.d=-1;
 const NG=11;const sc=()=>chip(`Hats caught: ${Math.min(11,got)} of ${NG}`,`Hats missed: ${miss} of 4`);
 const mk=h=>{const r=el('ring7');r.style.left=h.x-30+'px';r.style.bottom=h.y-30+'px';if(h.hi)r.classList.add('hi');return r};
 const thr=async(h,T)=>{hats.push(h);h.r=mk(h);P.say(rnd(['Hup!','Here!','Ha!','Catch THIS!','Bet you miss!']),700);await wait(h.w);if(h.stop)return;const q=pup('hat'+h.k,P.x-20,{y:74,h:34,z:8});snd('hat');const gr=h.hi?70:520,t0=74;let res='';
  const r=await q.fly((h.x-q.x)/T,(h.y-t0+gr*T*T/2)/T,{g:gr,spin:380,land:a=>{for(const c of C)if(!c.out&&Math.abs(a.x-c.p.x)<38&&a.y>c.p.y+22&&a.y<c.p.y+78){res=c;return'got'}if(a.y<=0&&a.air.vy<0)return'miss';if(a.x<V.l-70)return'miss'}});
  h.r.remove();hats=hats.filter(z=>z!==h);if(h.stop){q.gone();return}
  if(r==='got'){got++;snd('in');res.p.hat(h.k);fx('Caught!',h.x,h.y+30,'#2f7d4f',800);q.gone()}else{miss++;snd('splat');fx('Missed!',cl(q.x,V.l+60,400),Math.max(20,q.y+20),'#e5432f',900);q.fade(500)}sc()};
 const need=h=>h.hi?Math.min(400,lim-40):cl((Math.abs(h.x-CX)+56)*2/S7,Math.max(NEED,lim+10),900);
 HINT=()=>{const h=hats[0];if(!h)return HP.wait('Get ready. He is picking a hat.');return h.hi?toW(need(h),'That one is high. Squeeze the page, so the cats make a tower.'):toW(need(h),'The ring shows where the hat lands. Drag the edge until a cat is under it.')};
 const LO=(k=1)=>({x:CX+k*ran(140,236),y:54}),HI=()=>({x:CX,y:176,hi:1});
 for(;;){got=miss=0;hats=[];C.forEach(c=>c.p.hat(0));sc();job('Pinch is throwing hats. Each <b>ring</b> shows where one will land. Get a cat there! Wide page: a row. Small page: a tower.');const f1=fell;
  const L=[LO(-1),HI(),LO(1),[LO(1)],HI(),[LO(-1)],HI(),[LO(1)]];let n=0;
  for(const q of L){if(miss>=4)break;const two=Array.isArray(q),h=two?q[0]:q,sp=Math.max(.62,1-n*.045)*EASE;h.k=1+n%3;h.w=1350*sp;n++;if(n===4)job('Two hats at once! One for each end of the row.');if(n===5)job('Red ring, low down: make a row. Purple ring, high up: make a tower.');
   const a=[thr(h,1.15*Math.max(.8,sp))];if(two){const m={x:2*CX-h.x,y:h.y,k:1+n%3,w:h.w};a.push(thr(m,1.15*Math.max(.8,sp)))}await Promise.all(a);await wait(380)}
  if(miss<4)break;HINT2=HINT;P.say('Butterfingers! Ha ha!',1500);await card('Four hats fell in the sea','Look at the ring first. Red ring, low down: make a row. Purple ring, high up: make a tower.')}
 /* his last throw is himself */
 HINT=()=>toW(Math.max(700,lim+60),'He flies high. Make the page wide, so he sails over the cats.');P.say('No hats left? Then I throw ME!',2300);job('Pinch is coming himself! Make a <b>row</b>, so he sails right over.');await wait(2600*EASE);HINT=null;snd('whee');let hit=0;
 const T=1.1;await P.fly((CX-P.x)/T,(150-0+90*T*T/2)/T,{g:90,spin:300,land:a=>{if(!hit&&!row&&Math.abs(a.x-CX)<44){hit=1;a.air.vx=120;a.air.g=900;snd('bonk');shake()}if(a.x<CX-330&&a.air.g<200)a.air.g=900;return 0}});
 if(hit){C[2].p.say('OOF! He is heavy.',1800);fx('BONK!',CX,190,'#e5432f')}else{got++;C[1].p.say('Bye bye, Pinch!',1800);fx('SPLOSH!',CX-400,30,'#1f8fa0',1400)}
 await wait(1300);snd('win');job('Phones, tablets, big screens: a rule like yours is on nearly <b>every</b> web page.');chip(`Hats caught: ${Math.min(11,got)}`);removeEventListener('keydown',key);o.p7=got;C[1].p.say('Look how small I can go!',0);await go('Fix the next bit')}
