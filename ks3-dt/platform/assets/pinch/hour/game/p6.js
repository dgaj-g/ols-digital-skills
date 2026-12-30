/* part 6: the Three Toms. First she keeps them off the tomatoes, then she makes up their dance: animation-delay */
async function toms(o,g){ttl('The Three Toms');deck(-900,900);bunt(-430,430,196);let hits=0,done=0,tm=[],ph=0;const EA=()=>Math.min(1.4,EASE),JH=66;let JT=.78;
 const T=[['red','#c9281a',-230],['gold','#a86a00',0],['pink','#c2387e',230]].map((r,i)=>{const p=pup(r[0],r[2],{z:3,h:100});const b=document.createElement('button');b.className='tb6';b.id='tom'+(i+1);b.innerHTML=`<b>${i+1}</b>`;b.style.left=r[2]-55+'px';b.style.setProperty('--c',r[1]);$('#world').append(b);const q={i,p,b,t:9,dl:0,set:0};b.onpointerdown=e=>{e.preventDefault();press(i)};return q});
 const NOTE=[392,523,659];const hop=q=>{q.t=0;tone(NOTE[q.i],.3,{v:.13});tone(NOTE[q.i]*1.5,.18,{d:.05,v:.05});q.b.classList.remove('dn');void q.b.offsetWidth;q.b.classList.add('dn')};
 const LP=2.4;let clk6=0,beat=-1,loops=0;
 const press=i=>{const q=T[i];if(ph===0){if(q.t<JT)return;hop(q);return}if(ph===1){const v=Math.min(2.3,Math.round((clk6%LP)*10)/10);q.set=1;q.tag.set(v,1);q.dl=v;q.sk=1;hop(q);marks()}};
 const key=e=>{if(e.target.matches&&e.target.matches('input.n'))return;const i='123'.indexOf(e.key);if(i>=0&&e.key&&!e.repeat)press(i)};addEventListener('keydown',key);
 const roll=(x,v)=>{const e=el('tm6'),q={e,x,v,hit:{}};tm.push(q);return q};
 TICK=dt=>{T.forEach(q=>{q.t+=dt;const k=q.t/JT;q.p.y=k<1?Math.sin(k*Math.PI)*JH:0;q.p.rot=k<1&&ph===1?(q.mv===1?k*360:q.mv===2?-k*360:Math.sin(k*Math.PI*2)*10):0;if(ph===1&&q.mv===1&&k<1)q.p.rot=k*360});
  tm.slice().forEach(m=>{m.x+=m.v*dt;m.e.style.transform=`translate(${m.x-15}px,0) rotate(${m.x*3.6}deg)`;T.forEach(q=>{if(!m.hit[q.i]&&Math.abs(m.x-q.p.x)<25&&q.p.y<25){m.hit[q.i]=1;m.dead=1;hits++;snd('splat');shake();q.p.say(rnd(['SPLAT!','My FUR!','Not the face!','Cold!']),900);fx('SPLAT',q.p.x,60,'#e5432f');chips()}});if(m.dead||Math.abs(m.x)>Math.max(620,V.r+30)){if(!m.dead)snd('pop');m.e.remove();tm=tm.filter(z=>z!==m);if(!m.dead)done++;chips()}});
  if(ph===1){const a=clk6%LP;clk6+=dt;const b=clk6%LP;if(b<a)loops++;const n=Math.floor(clk6/.6);if(n!==beat){beat=n;tone(n%4?96:130,.13,{to:50,v:n%4?.09:.16});if(n%2)noise(.04,3200,.03)}
   T.forEach(q=>{if(!q.set)return;const d=q.dl;if(a<=b?d>=a&&d<b:d>=a||d<b){if(q.sk){q.sk=0}else hop(q)}});hd6.style.left=b/LP*100+'%'}};
 const chips=()=>{if(ph===0)chip(`Tomato hits: ${Math.min(hits,4)} of 4`)};
 const intro=pup('throw',V.r+40,{h:88,z:4});
 job('Meet the <b>Three Toms</b>, your pier’s dancers. Press <b>1</b>, <b>2</b> and <b>3</b> to make each one jump. Try them all!');const tried=[0,0,0];HINT=()=>{const i=T.findIndex((q,i)=>!tried[i]);return i<0?null:HP.hit(T[i].b,`Click this Tom, or press <b>${i+1}</b>. He jumps!`)};
 await until(()=>{T.forEach((q,i)=>{if(q.t<JT)tried[i]=1});return tried.every(Boolean)});HINT=null;T[1].p.say('We are STARS!',1200);await wait(900);
 intro.say('Stars? You are LUNCH!',1700);snd('yowl');await intro.walk(Math.min(V.r-60,430),260);intro.d=-1;await wait(700);
 HINT=()=>{let best=null;for(const m of tm)for(const q of T){const d=(q.p.x-m.x)/m.v;if(d>JT*.26&&d<JT*.62&&q.t>JT-.1&&(!best||d<best.d))best={d,q}}return best?HP.hit(best.q.b,`Now! Click Tom ${best.q.i+1}, or press <b>${best.q.i+1}</b>.`):HP.wait('Wait until a tomato is close to a Tom.')};
 let tries=0;for(;;){JT=.78*EA();hits=done=0;tm.forEach(m=>m.e.remove());tm=[];chips();job('Pinch is throwing tomatoes! Make each Tom jump just before one reaches him.');
  const L=[[1,200],[1,230],[-1,230],[1,270],[0,215],[-1,300],[1,330],[0,240],[1,360],[-1,380],[0,270]].slice(0,Math.max(3,11-4*tries));let n=0;
  for(const [s,v] of L){if(hits>=4)break;n++;const X=Math.max(500,Math.min(V.r-20,600));if(n===5)job('Now the tomatoes come from both sides!');intro.say(n%3===1?rnd(['Tomato!','Ripe ones!','Catch!']):'',600);if(s>=0)roll(X,-v/EA());if(s<=0)roll(-X,v/EA());const w=performance.now();await until(()=>hits>=4||!tm.length||(n>5&&performance.now()-w>1500*EASE&&tm.length<2&&Math.abs(tm[0].x)<120))}
  await until(()=>!tm.length||hits>=4);if(hits<4)break;tries++;HINT2=HINT;await card('The Toms are covered in tomato','Wait until the tomato is close. Then press the number under that Tom.')}
 HINT=null;JT=.78;o.p6=11-hits;snd('win');intro.say('I am out of tomatoes!',1300);await wait(700);intro.walk(V.r+80,320).then(()=>intro.gone());T[1].p.say('Now, our BIG dance.',1500);await wait(1500);
 /* her own dance */
 ph=1;chip('Your dance');const bar=document.createElement('div');bar.className='tl6';bar.innerHTML='<i class=hd></i>';$('#over').append(bar);const hd6=bar.firstChild;
 T.forEach(q=>{q.mv=0;q.tag=tag('t'+q.i,{sel:'.tom'+(q.i+1),p:'animation-delay',u:'s',a:0,b:2.3,s:.1,v:0,x:q.p.x*1.3,y:146,k:'mini',ends:['sooner','later'],c:['#c9281a','#a86a00','#c2387e'][q.i],on:v=>{q.dl=v;q.set=1;marks()}});q.tag.d.classList.add('d6');const m=document.createElement('button');m.className='mv6';m.textContent='jump';m.onclick=()=>{q.mv=(q.mv+1)%3;m.textContent=['jump','flip','spin'][q.mv];snd('set');m.blur()};q.tag.d.querySelector('.ln').append(m);q.tag.at()});
 function marks(){T.forEach(q=>{let e=bar.querySelector('.k'+q.i);if(!q.set)return;if(!e){e=document.createElement('b');e.className='k'+q.i;e.textContent=q.i+1;bar.append(e)}e.style.left=q.dl/LP*100+'%'})}
 job('Now <b>you</b> make up the dance! The red line goes round and round. Press 1, 2 or 3 when you want that Tom to jump.');
 HINT=()=>{const i=T.findIndex(q=>!q.set);return i<0?null:HP.hit(T[i].b,`The dance goes round and round. Click Tom ${i+1} at the moment you want him to jump.`)};
 await until(()=>T.every(q=>q.set));job('The page saved your dance. <b>animation-delay</b> is how long each Tom waits before he jumps. Change it if you like!');HINT=null;const fans=['tab','blue','pale','drum'].map((k,i)=>{const s=i%2?1:-1,p=pup(k,s*(Math.max(V.r,520)+40),{z:2,h:62});p.walk(s*(355+(i>>1)*62),190);return p});
 const tk=TICK;TICK=dt=>{tk(dt);fans.forEach((p,i)=>{if(!p.v)p.y=Math.abs(Math.sin(clk6*Math.PI/.6+i))*9})};
 const say=setInterval(()=>{if(HELD()||!PUPS.includes(fans[0])){if(!PUPS.includes(fans[0]))clearInterval(say);return}rnd(fans).say(rnd(['AGAIN!','Encore!','I am crying!','So good!','Look at them GO!']),1300)},2600/HOSTV());
 await go('That is my dance');clearInterval(say);snd('clap');snd('win');T.forEach(q=>q.tag.lock(1));for(let i=0;i<9;i++){const h=pup('hat'+(1+i%3),ran(-330,330),{y:210+ran(0,120),z:9,h:28});h.fly(ran(-20,20),0,{g:260,spin:120,land:q=>q.y<=0&&(q.y=0,'ok')})}
 job('Bravo! Every moving thing on a web page is timed like this.');removeEventListener('keydown',key);await wait(1700);await go('Fix the next bit')}
