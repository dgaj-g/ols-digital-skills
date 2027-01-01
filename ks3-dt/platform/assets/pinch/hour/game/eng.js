/* eng.js: the page that is a pier, the code tags that hang on it, and the cats */
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),wait=ms=>new Promise(r=>setTimeout(r,ms)),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=a=>a[Math.floor(Math.random()*a.length)],ran=(a,b)=>a+Math.random()*(b-a);
const until=(f,ms)=>new Promise(r=>{const t0=performance.now(),t=setInterval(()=>{const v=f();if(v||(ms&&performance.now()-t0>ms)){clearInterval(t);r(v)}},50)});
const el=(c,h,p)=>{const e=document.createElement('div');e.className=c;if(h)e.innerHTML=h;(p||$('#world')).append(e);return e};
/* sound, all made here */
let AC=null;addEventListener('pointerdown',()=>{try{AC=AC||new AudioContext()}catch(e){}},{once:true});
function tone(f,t,o={}){if(!AC||window.MUTE)return;const n=AC.currentTime+(o.d||0),g=AC.createGain(),s=AC.createOscillator();s.type=o.w||'triangle';s.frequency.setValueAtTime(f,n);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,n+t);g.gain.setValueAtTime(o.v||.12,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(g).connect(AC.destination);s.start(n);s.stop(n+t)}
let NB=null;function noise(t,f,v,d=0){if(!AC||window.MUTE)return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const n=AC.currentTime+d,s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;q.type='bandpass';q.frequency.setValueAtTime(f,n);q.frequency.exponentialRampToValueAtTime(f*.3,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(q).connect(g).connect(AC.destination);s.start(n);s.stop(n+t)}
const SND={in:()=>[523,659,784].forEach((f,i)=>tone(f,.22,{d:i*.07})),set:()=>tone(620,.04,{v:.03,w:'sine'}),win:()=>[392,523,659,784,1046].forEach((f,i)=>tone(f,.4,{d:i*.1})),splash:()=>{noise(.7,1400,.3);tone(300,.25,{to:80,v:.08})},boing:()=>{tone(150,.35,{to:620,v:.12});tone(620,.2,{d:.18,to:300,v:.05})},whee:()=>tone(500,.7,{to:1500,w:'sine',v:.07}),aah:()=>tone(1100,.9,{to:240,w:'sine',v:.08}),bonk:()=>tone(190,.25,{w:'square',to:60,v:.12}),mew:()=>{tone(700,.16,{to:980,w:'sawtooth',v:.03});tone(980,.22,{d:.15,to:560,w:'sawtooth',v:.03})},yowl:()=>{tone(500,.5,{to:1250,w:'sawtooth',v:.05});tone(1250,.4,{d:.45,to:420,w:'sawtooth',v:.04})},hat:()=>tone(880,.12,{to:1400,v:.05}),creak:()=>tone(130,.2,{to:170,w:'sawtooth',v:.04}),boo:()=>[180,220].forEach(f=>tone(f,.9,{to:f*.7,w:'sine',v:.12})),clap:()=>{for(let i=0;i<14;i++)noise(.05,1800,.08,i*.07+Math.random()*.05)},splat:()=>noise(.18,500,.25),tick:()=>tone(1000,.03,{v:.03}),pop:()=>tone(400,.08,{to:900,v:.08})};
const snd=n=>SND[n]&&SND[n]();
/* view: 0,0 is the middle of the pier, on the planks. k pixels to one unit. The sea is at SEA */
const V={k:1,cx:0,gy:0,cam:0},SEA=-36;
function layout(){const s=$('#stage').getBoundingClientRect(),need=V.need||1000,tall=V.tall||296;V.sw=s.width;V.sh=s.height;V.k=Math.min(s.height/tall,s.width/need);const spare=s.height/V.k-tall;V.gy=s.height-(58+spare*.3)*V.k;V.cx=s.width/2;V.l=-V.cx/V.k;V.r=(s.width-V.cx)/V.k;V.t=V.gy/V.k;$('#stage').style.setProperty('--sea',V.gy-SEA*V.k+'px');$('#stage').style.setProperty('--k',V.k);cam();TAGS.forEach(t=>t.at())}
function cam(){$('#world').style.transform=`translate(${V.cx-V.cam*V.k}px,${V.gy}px) scale(${V.k})`}
const sx=x=>V.cx+(x-V.cam)*V.k,sy=y=>V.gy-y*V.k;
const TAGS=[];addEventListener('resize',layout);
/* a code tag: one short line of the page's code, hung beside the thing it moves */
function tag(id,o){const d=document.createElement('div');d.className='tag'+(o.k?' '+o.k:'');d.dataset.t=id;d.style.setProperty('--c',o.c||'#e5432f');
 const f=v=>String(Math.round(v*100)/100);
 d.innerHTML=o.opts?`<div class=ln><b>${o.sel}</b> <span>${o.pre||''}<em class=fv></em>${o.post||''}</span></div><div class=ops>${o.opts.map((q,i)=>`<button data-i=${i}>${q.t}</button>`).join('')}</div>`:`<div class=ln><b>${o.sel}</b> { <span>${o.p}: ${o.pre||''}<input class=n inputmode=decimal>${o.u||''}${o.post||''};</span> }</div><input type=range min=${o.a} max=${o.b} step=${o.s||1}>${o.ends?`<div class=ends><i>${o.ends[0]}</i><i>${o.ends[1]}</i></div>`:''}`;
 $('#over').append(d);const t={id,o,d,v:o.v,x:o.x,y:o.y,on:o.on};const n=d.querySelector('.n'),r=d.querySelector('[type=range]');
 t.show=()=>{if(o.opts){d.querySelector('.fv').textContent=o.opts[t.v].c||o.opts[t.v].t;d.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===t.v));return}if(document.activeElement!==n)n.value=f(t.v);r.value=t.v};
 t.set=(v,q)=>{if(!o.opts)v=cl(Math.round(v*100)/100,o.a,o.b);if(v===t.v){t.show();return}t.v=v;t.show();if(!q){snd('set');t.last=performance.now()}t.on&&t.on(v)};
 if(o.opts)d.querySelectorAll('button').forEach(b=>b.onclick=()=>{t.set(+b.dataset.i);b.blur()});
 else{r.oninput=()=>t.set(+r.value);n.onfocus=()=>n.select();n.oninput=()=>{const v=parseFloat(n.value);if(!isNaN(v)&&v>=o.a&&v<=o.b){t.v=v;r.value=v;t.on&&t.on(v)}};n.onblur=()=>t.show();const st=o.s||1,big=st*10;
  n.onkeydown=k=>{const s={ArrowUp:1,ArrowDown:-1}[k.key];if(s){k.preventDefault();t.set(t.v+s*(k.shiftKey?big:st));n.value=f(t.v)}if(k.key==='Enter')n.blur()};r.onkeydown=k=>{if(k.shiftKey&&/^Arrow/.test(k.key)){k.preventDefault();t.set(t.v+(/Up|Right/.test(k.key)?big:-big))}}}
 t.at=()=>{const w=d.offsetWidth,h=d.offsetHeight;if(o.px){const q=o.px(w,h);d.style.left=q[0]+'px';d.style.top=q[1]+'px';return}d.style.left=cl(sx(t.x)-w/2,6,Math.max(6,V.sw-w-6))+'px';d.style.top=cl(sy(t.y)-h,4,Math.max(4,V.sh-h-4))+'px'};
 t.lock=b=>d.classList.toggle('lock',!!b);t.off=()=>{d.remove();const i=TAGS.indexOf(t);if(i>=0)TAGS.splice(i,1)};TAGS.push(t);t.show();t.at();return t}
const TAG=id=>TAGS.find(t=>t.id===id);
/* the pier: planks from a to b, with legs and a railing */
function deck(a,b,o={}){const e=el('deck',`<div class=rail></div><div class=pl></div>`);e.style.left=a+'px';e.style.width=b-a+'px';if(o.norail)e.classList.add('nr');const n=Math.max(1,Math.round((b-a)/130));for(let i=0;i<=n;i++){const l=document.createElement('i');l.style.left=6+(b-a-22)*i/n+'px';e.prepend(l)}return e}
function booth(x,name='',c='#e5432f',w=104){const e=el('booth',`<div class=aw></div><div class=nm>${name}</div><div class=ct></div>`);e.style.left=x-w/2+'px';e.style.width=w+'px';e.style.setProperty('--c',c);return e}
function box(c,x,y,w,h,html){const e=el(c,html);e.style.cssText+=`left:${x-w/2}px;bottom:${y}px;width:${w}px;height:${h}px`;return e}
/* cats. f: 1 if the picture looks right, -1 if left. hd: middle of the head, top of the head, hat width, as parts of the picture */
const CAST={tab:[86,1,[.42,.16,.72]],blue:[84,1,[.52,.2,.74]],pale:[86,1,[.46,.18,.72]],kit:[74,1,[.5,.14,.6]],scarf:[92,-1,[.37,.1,.5]],throw:[104,-1,[.78,.1,.42]],cold:[106,1,[.36,.08,.56]],tuba:[104,1,[.36,.08,.5]],pipe:[104,-1,[.2,.08,.36]],cello:[104,-1,[.52,.12,.44]],red:[124,1],gold:[122,-1],pink:[122,1],drum:[70,1],hat1:[34,1],hat2:[34,1],hat3:[34,1]};
const PUPS=[];
function pup(k,x,o={}){const c=CAST[k],h=o.h||c[0],e=document.createElement('div');e.className='pup';e.innerHTML=`<div class=in><img src=game/a/${k}.webp style="height:${h}px"></div>`;(o.in||$('#world')).append(e);const p={k,e,x,y:o.y||0,h,f:c[1],d:o.d||1,v:0,ph:Math.random()*6,rot:0,o:1,s:1,b:null,air:null};if(o.z!==undefined)e.style.zIndex=o.z;PUPS.push(p);
 p.walk=(tx,v,fn)=>new Promise(r=>{p.tx=tx;p.v=v;if(Math.abs(tx-p.x)>1)p.d=tx>p.x?1:-1;p.each=fn;p.done=r});p.stop=()=>{const d=p.done;p.v=0;p.done=null;if(d)d(0)};
 p.say=(t,ms)=>{p.b&&p.b.remove();clearTimeout(p.bt);p.b=null;if(!t)return;const b=document.createElement('div');b.className='bub';b.textContent=t;$('#over').append(b);p.b=b;p.bw=0;place(p);if(ms!==0)p.bt=setTimeout(()=>p.say(''),ms||900+t.length*62)};
 p.hat=n=>{if(p.H)p.H.remove();p.H=null;p.hn=n;if(!n)return p;const q=c[2]||[.5,.1,.5],i=document.createElement('img');i.className='hat';i.src=`game/a/hat${n}.webp`;i.style.cssText=`left:${q[0]*100}%;bottom:${(1-q[1])*100}%;width:${q[2]*100}%`;p.e.firstChild.append(i);p.H=i;p.lift(0);return p};
 p.lift=v=>{if(p.H)p.H.style.transform=`translate(-50%,38%) translateY(${-v*34}%) rotate(${v*14*Math.sin(performance.now()/60)}deg)`};
 /* the hat goes: it flies off on its own */
 p.blow=(vx=160,vy=420)=>{if(!p.hn)return null;const h=pup('hat'+p.hn,p.x,{y:p.y+p.h*.8,z:9});p.hat(0);snd('hat');h.fly(vx,vy,{spin:500});return h};
 /* thrown: it goes through the air until land(p) says so, or it is in the sea */
 p.fly=(vx,vy,o={})=>new Promise(r=>{p.v=0;p.done=null;p.air={vx,vy,g:o.g||900,spin:o.spin===undefined?420:o.spin,land:o.land,r}});
 p.gone=()=>{p.say('');e.remove();const i=PUPS.indexOf(p);if(i>=0)PUPS.splice(i,1);if(p.done){const d=p.done;p.done=null;d(0)}if(p.air){const r=p.air.r;p.air=null;r('gone')}};
 p.fade=async(ms=380)=>{const t0=performance.now();while(p.o>0&&PUPS.includes(p)){p.o=1-(performance.now()-t0)/ms;draw(p);await wait(30)}p.gone()};
 if(o.hat)p.hat(o.hat);draw(p);return p}
function draw(p){const w=p.v?Math.sin(p.ph)*5:0,hop=p.v?Math.abs(Math.sin(p.ph))*4:0;p.e.style.transform=`translate(${p.x}px,${-(p.y+hop)}px) translateX(-50%) scale(${p.s})`;p.e.style.opacity=Math.max(0,p.o);p.e.firstChild.style.transform=`rotate(${p.rot+w}deg) scaleX(${p.d*p.f})`}
function place(p){const b=p.b;if(!b)return;if(!p.bw){p.bw=b.offsetWidth;p.bh=b.offsetHeight}const X=sx(p.x);b.style.visibility=X<-20||X>V.sw+20?'hidden':'';const x=cl(X-p.bw/2,4,Math.max(4,V.sw-p.bw-4)),y=cl(sy(p.y+p.h*p.s)-p.bh-(p.H?20:9)+(p.by||0),3,V.sh);b.style.transform=`translate(${x}px,${y}px)`;b.style.setProperty('--tl',cl(X-x-p.bw/2,-p.bw/2+16,p.bw/2-16)+'px')}
/* a splash where something meets the sea */
function splash(x,big=1){snd('splash');for(let i=0;i<9*big;i++){const s=el('drop'),a=ran(-1,1);s.style.cssText=`left:${x+a*14}px;bottom:${SEA}px;width:${ran(5,13)}px`;s.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${a*40*big}px,${-ran(35,95)*big}px)`,opacity:1,offset:.45,easing:'ease-in'},{transform:`translate(${a*66*big}px,20px)`,opacity:.5}],{duration:ran(600,950),easing:'ease-out'}).onfinish=()=>s.remove()}}
let LT=performance.now(),TICK=null;(function loop(){const n=performance.now(),dt=Math.min(.05,(n-LT)/1000);LT=n;requestAnimationFrame(loop);if(HELD())return;
 PUPS.slice().forEach(p=>{const a=p.air;if(a){a.vy-=a.g*dt;p.x+=a.vx*dt;p.y+=a.vy*dt;p.rot+=a.spin*dt*Math.sign(a.vx||1);const L=a.land&&a.land(p,a);if(L){p.air=null;p.rot=0;a.r(L)}else if(p.y<SEA-8&&a.vy<0){p.air=null;p.rot=0;p.y=SEA-p.h*.35;splash(p.x,p.k[0]==='h'?.5:1);a.r('sea')}}
  else if(p.v){p.ph+=dt*9;const s=Math.sign(p.tx-p.x);p.x+=s*p.v*dt;if(p.each)p.each(p);if((p.tx-p.x)*s<=0){p.x=p.tx;p.v=0;const d=p.done;p.done=null;d&&d(1)}}
  else if(p.swim){p.ph+=dt*3;p.y=SEA-p.h*.42+Math.sin(p.ph)*4}draw(p);place(p)});if(TICK)TICK(dt,n)})();
function fx(t,x,y,c='#14284b',ms=1000){const e=el('fx',t);e.style.cssText=`left:${x}px;bottom:${y}px;color:${c}`;e.animate([{transform:'translate(-50%,0) scale(.6)',opacity:1},{transform:'translate(-50%,-14px) scale(1.15)',opacity:1,offset:.2},{transform:'translate(-50%,-50px) scale(1)',opacity:0}],{duration:ms,easing:'ease-out'}).onfinish=()=>e.remove()}
function shake(e=$('#stage')){e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake')}
/* words round the edge */
/* the job line always fits its bar: first smaller letters, then without the part's name (the row of names shows it too) */
let fitKey='';const fitJob=()=>{const j=$('#job'),T=$('#top'),key=()=>j.textContent+'|'+j.offsetWidth;if(key()===fitKey)return;const down=(from,to)=>{for(let n=from;n>=to;n--){j.style.fontSize=n+'px';if(j.offsetHeight<=42)return 1;}return 0;};T.classList.remove('tight');if(!down(19,15)){T.classList.add('tight');down(19,12);}fitKey=key();};new ResizeObserver(fitJob).observe($('#job'));addEventListener('load',()=>{fitKey='';fitJob();});if(document.fonts)document.fonts.ready.then(()=>{fitKey='';fitJob();});
const job=t=>{$('#job').innerHTML=t;fitJob();},ttl=t=>{$('#ttl').textContent=t},chip=(...a)=>{$('#end').innerHTML=a.map(t=>`<i>${t}</i>`).join('')};
const go=t=>new Promise(r=>{const b=$('#go');b.textContent=t;b.hidden=false;b.onclick=()=>{b.hidden=true;snd('set');r()}});
/* every card here is a loss: the next go is a little easier, up to four times */
let EASE=1;
const card=(h,t,b='Try again')=>new Promise(r=>{EASE=Math.min(2.2,EASE+.3);const c=$('#card');c.firstElementChild.innerHTML=`<h2>${h}</h2><div>${t}</div><button>${b}</button>`;c.classList.add('on');c.querySelector('button').onclick=()=>{c.classList.remove('on');snd('set');r()}});
/* a countdown on the clock chip. stop() ends it */
function clock(sec,name,over){let t=sec,on=1;const c=$('#clk'),sh=()=>{const s=Math.ceil(t);c.textContent=`${name} ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;c.classList.toggle('hot',t<=5)};sh();let l=performance.now();const h=setInterval(()=>{const n=performance.now();if(!HELD())t-=(n-l)/1000;l=n;if(t<=0){t=0;sh();stop();over&&over();return}sh()},100);function stop(){on=0;clearInterval(h);c.textContent='';c.classList.remove('hot')}return{stop,get t(){return t},get on(){return on},add(s){t+=s}}}
const tup=(x=-400)=>{const b=booth(x,'Tickets'),p=pup('kit',x,{y:36,h:66,z:1});b.style.zIndex=2;return p};
const lamp=x=>{const e=el('lamp');e.style.left=x-3+'px';return e},bunt=(a,b,y)=>{const e=el('bunt');e.style.cssText=`left:${a}px;width:${b-a}px;bottom:${y}px`;return e};
