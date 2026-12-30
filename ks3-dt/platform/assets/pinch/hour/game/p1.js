/* part 1: the first ride. animation-duration */
const say1=(p,t,ms)=>p.say(t,ms);
function wheel(x,cy,R){const legs=[-1,1].map(s=>{const l=el('leg');l.style.cssText=`left:${x-4}px;height:${cy+16}px;transform:rotate(${s*20}deg);z-index:0`;return l}),e=el('whl','<div class=rim></div>');e.style.cssText=`left:${x}px;bottom:${cy}px;z-index:1`;e.querySelector('.rim').style.cssText=`width:${R*1.62}px;height:${R*1.62}px`;
 const arms=[...Array(6)].map((_,i)=>{const a=el('arm','',e);a.style.width=R+'px';return a});el('hub','',e);
 const C=['#e5432f','#1f8fa0','#f6b73c','#8b4fb8','#2f7d4f','#e27aa0'],tubs=C.map(c=>{const t=el('tub');t.style.cssText=`--c:${c};width:62px;height:34px;z-index:4`;return t});
 const w={x,cy,R,a:0,dur:12,tubs,arms,rider:null};w.pos=i=>{const t=(w.a+i*60)*Math.PI/180;return[x+R*Math.sin(t),cy+R*Math.cos(t)]};
 w.draw=()=>{for(let i=0;i<6;i++){arms[i].style.transform=`rotate(${w.a+i*60-90}deg)`;const[X,Y]=w.pos(i);tubs[i].style.transform=`translate(${X-31}px,${-(Y-30)}px) rotate(${w.sw||0}deg)`}if(w.rider){const[X,Y]=w.pos(0),r=w.rider;r.x=X;r.y=Y-20;r.rot=w.sw||0}};
 w.tick=dt=>{w.a=(w.a+360/w.dur*dt)%360;w.sw=Math.sin(w.a*Math.PI/180)*Math.min(26,14/w.dur);w.draw()};w.draw();return w}
async function ride(o,g){ttl('The first ride');deck(-900,300);const w=wheel(-90,112,76),T=tup(-330);let happy=0,wet=0,ck=null;
 const t=tag('wheel',{sel:'.wheel',p:'animation-duration',u:'s',a:.4,b:12,s:.1,v:12,x:262,y:150,c:'#e5432f',ends:['fast','slow'],on:v=>w.dur=v});w.dur=12;let prev=12;
 let R=null,L=0,fun=0,hot=0,state='';
 TICK=(dt,n)=>{w.tick(dt);if(!R)return;const lim=L*(1+.13*Math.sin(n/1700));if(state!=='on')return;const m=(lim*1.55-w.dur)/(lim*.55);R.lift(cl(m,0,1.3));fun=cl(fun+dt*(w.dur>8?-3:Math.min(16,17*L/w.dur)),0,100);bar.style.width=fun+'%';hot=m>1?hot+dt:Math.max(0,hot-dt*2);if(hot>.45)state='off'};
 const fb=el('funb','<b>Fun</b><u><i></i></u>',$('#over')),bar=fb.querySelector('i');fb.hidden=true;
 const board=async(k,hat,text)=>{R=pup(k,-230,{z:3,hat,y:0});R.say(text,2600);await R.walk(-150,170);const p=pup;w.rider=R;fun=0;hot=0};
 const score1=()=>chip(`Happy cats: ${happy} of 2`,`Cats in the sea: ${wet} of 3`);
 /* the very first turn: the wheel hardly moves */
 job('This is <b>Tuppence</b>. She got a pier for her birthday, but it is broken. The pier is a <b>web page</b>, so you can make it <b>move</b>.');T.say('My big wheel is stuck! That number is how long one turn takes. Drag it smaller.',0);
 R=pup('tab',0,{z:3,hat:2});w.rider=R;R.d=1;w.a=300;
 HINT=()=>HP.tag('wheel',4,'This is the time for one turn. Drag it to a smaller number.',.6);
 await wait(1700);R.say('Is it on?',0);await until(()=>w.dur<=6);snd('whee');R.say('Oooh! It moves!',1800);T.say('It MOVES!',1800);await wait(2000);
 const RD=[['tab',2,2,'Faster! But do not lose my hat.','Major Biscuits'],['pale',3.6,1,'I get sick. Be gentle.','Percy']];
 for(let i=0;i<2;){const[k,lim,hat,tx]=RD[i];if(R&&R.k!==k){const q=R;w.rider=null;R=null;q.y=0;q.x=w.x+60;q.walk(V.r+80,220).then(()=>q.gone())}
  t.set(7,1);t.on(7);if(!R||R.k!==k||w.rider!==R){await board(k,hat,tx)}else R.say(tx,2600);
  L=lim/Math.sqrt(EASE);fun=0;hot=0;fb.hidden=false;score1();job(i?'Fill this cat’s <b>fun bar</b> too. If the hat <b>lifts</b>, slow the wheel, or the cat falls off!':'The number is the seconds for one turn. Smaller is <b>faster</b>! Fill his fun bar, but keep his hat on.');state='on';
  HINT=()=>HP.tag('wheel',Math.round(L*1.45*10)/10,'Fast enough for fun. Slow enough to keep the hat on.',L*.09);
  let out=0;ck=clock(26,'The ride ends in',()=>out=1);await until(()=>state==='off'||fun>=100||out);ck.stop();const s=state;state='';
  if(s==='off'){HINT=null;await fling(R,w);R=null;wet++;score1();T.say('Hats do not swim!',1600);await wait(1300);if(wet>=3){await card('Three cats fell in the sea','The wheel was too fast for them.<br>When a hat lifts, make the number bigger to slow down.');wet=0;happy=0;i=0;score1()}continue}
  if(out&&fun<100){R.say(rnd(['I nearly fell asleep.','Is it over? Did it start?']),2200);snd('mew');await wait(1700);w.rider=null;const q=R;R=null;q.y=0;q.walk(V.r+80,200).then(()=>q.gone());continue}
  happy++;score1();snd('win');fx('WHEEE!',w.x,236,'#e5432f');R.lift(0);R.say(['Again! Again!','I was only sick once.'][i],2000);await wait(1900);i++}
 /* the burglar */
 fb.hidden=true;{const q=R;w.rider=null;R=null;q.y=0;q.x=w.x+60;q.walk(V.r+80,240).then(()=>q.gone())}t.set(6,1);t.on(6);
 job('Oh no! Somebody is stealing Tuppence’s hat.');const sw=pup('throw',-560,{z:6});sw.d=1;await sw.walk(-380,260);T.say('My birthday hat! STOP HIM!',1700);snd('yowl');sw.hat(3);await wait(1800);sw.say('Pinch the burglar was never here!',2300);await wait(500);await sw.walk(-140,230);w.rider=sw;R=sw;sw.d=1;
 /* three throws, each past the next flag. A faster wheel throws further and is harder to time */
 const FL=[10,20,30],MX=()=>V.r-300-30,Xm=m=>300+MX()*m/42,fl=FL.map(m=>{const f=el('flg',`<b>${m} m</b>`);f.style.left=Xm(m)+'px';f.style.whiteSpace='nowrap';return f});
 const lb=document.createElement('button');lb.className='let';lb.id='let1';lb.innerHTML='Let go! <i>space</i>';$('#over').append(lb);const at1=()=>{lb.style.left=sx(w.x)-lb.offsetWidth/2+'px';lb.style.top=sy(-10)+'px'};at1();addEventListener('resize',at1);
 let gone1=0,on1=0;const pull=e=>{if(e&&e.preventDefault)e.preventDefault();if(on1&&!HELD())gone1=1},k1=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)pull()}};lb.onpointerdown=pull;addEventListener('keydown',k1);
 let i1=0,best=0,left=5,h=null;const c1=()=>chip(`Flag ${i1+1} of 3`,`Best throw: ${best} metres`,`Throws left: ${left}`);
 HINT=()=>{if(!on1)return HP.wait('Watch where he lands.');const q=[4,2.2,1.3][i1]*Math.sqrt(EASE);if(w.dur>q+.25||w.dur<.9)return HP.tag('wheel',q,'A faster wheel throws him further.',.12);const a=w.a%360;return a>284&&a<346?HP.hit(lb,'Now! Click <b>Let go!</b> or press space.'):HP.wait('Wait until he is going up, on the left of the wheel.')};
 for(;i1<3;){c1();job(['<b>Pinch</b> the thief stole a hat! Throw him off the wheel, past the <b>10 metre</b> flag. Let go when he is going <b>up</b>.','He climbed back on! Spin the wheel faster, and throw him past the <b>20 metre</b> flag.','He is back again! This time, throw him past the <b>30 metre</b> flag.'][i1]);gone1=0;on1=1;await until(()=>gone1);on1=0;left--;
  const a=(w.a%360)*Math.PI/180,pw=1.15/Math.pow(w.dur/Math.sqrt(EASE),.8),vx=Math.cos(a)*pw,vy=-Math.sin(a)*pw;w.rider=null;let m=0;
  if(vx>.12&&vy>.05){const q=Math.max(0,Math.cos(a-315*Math.PI/180));m=Math.min(42,Math.round(40*pw*q));const X=Xm(m),U=300+m*7,T=(U+Math.sqrt(U*U+1800*(sw.y+40)))/900;snd('whee');setTimeout(()=>sw.say(m>=30?'I WILL BE BAAACK!':m>=20?'WHEEEE! I mean, STOP!':'AAAAAH!',1500),m>=20?500:200);if(i1===2&&m>=30){snd('aah');setTimeout(()=>h=sw.blow(-120,380),350)}await sw.fly((X-sw.x)/T,U,{spin:700})}
  else if(vy>0){sw.say('Wrong WAYYY!',1200);await sw.fly((-330-sw.x)/.9,380,{land:p=>p.air.vy<0&&p.y<=120&&(p.y=120,'roof')});snd('bonk');shake();T.say('My ROOF!',1500)}
  else{sw.say('Oof.',1200);await sw.fly(30,0,{land:p=>p.y<=0&&(p.y=0,'deck')});snd('bonk');sw.say('Ow. My tail.',1200)}
  best=Math.max(best,m);if(m)fx(m+' m!',sw.x,60,m>=FL[i1]?'#2f7d4f':'#e5432f',1500);
  if(m>=FL[i1]){snd('win');fl[i1].style.filter='grayscale(1)';i1++;if(i1===3)break;left=Math.max(left,3);if(sw.y<0)sw.swim=1;await wait(1300)}
  else{snd('mew');job(m?`He flew ${m} metres. The flag is at ${FL[i1]} metres. Try a faster wheel, or let go a bit sooner.`:vy>0?'Too soon! He went the wrong way. Let go nearer the top.':'Too late! He was going down. Let go when he is going up.');if(sw.y<0){sw.swim=1;sw.say('Is that all?',1200)}await wait(2100)}
  if(left<=0){c1();const HT=HINT;HINT=null;await card('Pinch is still on the wheel','Let go when he is on the left side, going up. Drag the number down to throw him further.');HINT=HT;left=5}
  sw.swim=0;sw.say(rnd(['One more ride, please.','I have a ticket now.','Again! Again!']),1400);sw.rot=0;w.rider=sw}
 HINT=null;removeEventListener('keydown',k1);removeEventListener('resize',at1);lb.remove();sw.swim=0;sw.gone();
 if(h){await h.fly(-430,520,{land:p=>p.x<-300,spin:300});h.gone()}fl.forEach(f=>f.remove());o.throw=best;T.hat(3);snd('win');T.say('My hat! You are hired.',0);o.p1=Math.max(0,3-wet);chip(`Best throw: ${best} metres`);job('You did it! Pinch is off the pier, and Tuppence has her hat back.');t.off();
 await go('Fix the next bit')}
/* off the wheel at the best place, over the end of the pier */
async function fling(r,w){await until(()=>{const a=w.a%360;return a>292&&a<340},2500);w.rider=null;r.say(rnd(['AAAAAH!','NOT THE SEEEA!']),1500);snd('aah');let h=null;const k=ran(590,640);const f=r.fly(k*.74,k*.7);await wait(350);h=r.blow(-120,380);await f;r.swim=1;r.rot=0;r.d=1;r.say(rnd(['Wet. I am WET.','I hate everything.','Blub.']),1500);setTimeout(()=>{r.swim=0;r.walk(V.r+120,90).then(()=>r.gone())},1500);return h}
