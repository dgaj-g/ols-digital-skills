/* eng.js: the page that is a hotel, the panel that changes it, and the paper people on the road */
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),wait=ms=>new Promise(r=>setTimeout(r,ms)),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=a=>a[Math.floor(Math.random()*a.length)];
const until=(f,ms)=>new Promise(r=>{const t0=performance.now(),t=setInterval(()=>{const v=f();if(v||(ms&&performance.now()-t0>ms)){clearInterval(t);r(v)}},60)});
/* sound, all made here */
let AC=null;addEventListener('pointerdown',()=>{try{AC=AC||new AudioContext()}catch(e){}},{once:true});
function tone(f,t,o={}){if(!AC||window.MUTE)return;const n=AC.currentTime+(o.d||0),g=AC.createGain(),s=AC.createOscillator();s.type=o.w||'triangle';s.frequency.setValueAtTime(f,n);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,n+t);g.gain.setValueAtTime(o.v||.12,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(g).connect(AC.destination);s.start(n);s.stop(n+t)}
const SND={in:()=>[523,659,784].forEach((f,i)=>tone(f,.25,{d:i*.08})),witch:()=>[620,540,640,520].forEach((f,i)=>tone(f,.12,{d:i*.1,w:'sawtooth',v:.05,to:f*.8})),bonk:()=>tone(180,.3,{w:'square',to:60,v:.12}),tick:()=>tone(900,.04,{v:.03}),set:()=>tone(500,.05,{v:.04,w:'sine'}),step:()=>tone(110,.05,{v:.04}),win:()=>[392,523,659,784,1046].forEach((f,i)=>tone(f,.4,{d:i*.1})),yawn:()=>tone(420,.7,{to:180,w:'sine',v:.08}),flap:()=>[0,.1,.2,.3].forEach(d=>tone(260,.06,{d,w:'square',v:.03})),slam:()=>{tone(90,.25,{w:'square',v:.16});tone(300,.1,{w:'sawtooth',v:.06})},splash:()=>tone(900,.6,{w:'sawtooth',to:80,v:.06})};
const snd=n=>SND[n]&&SND[n]();
/* view: world 0,0 is the ground in the middle of the road. k pixels to one unit */
const V={k:1,w:800,h:300,cx:0,gy:0,cam:0,pan:0};
function layout(){const s=$('#stage').getBoundingClientRect();V.sw=s.width;V.sh=s.height;V.Z=innerHeight>640&&innerWidth>1500?1.35:1;V.pw=V.pan?Math.max(290,Math.min(400,innerWidth*.23))+18:0;const need=V.need||760;V.k=Math.min(s.height/(V.tall||400),(s.width-V.pw)/need);V.gy=s.height-Math.max(34*V.k,30);V.cx=(s.width-V.pw)/2;$('#stage').style.setProperty('--gy',V.gy+'px');V.l=-V.cx/V.k;V.r=(s.width-V.pw-V.cx)/V.k;V.R=(s.width-V.cx)/V.k;cam()}
function cam(){$('#world').style.transform=`translate(${V.cx-V.cam*V.k}px,${V.gy+(V.cy||0)*V.k}px) scale(${V.k})`}
addEventListener('resize',layout);
/* colour sums */
const hex=c=>'#'+c.map(v=>Math.round(cl(v,0,255)).toString(16).padStart(2,'0')).join(''),rgb=(h='#000000')=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function hsv2(h,s,v){const f=n=>{const k=(n+h/60)%6;return 255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))};return hex([f(5),f(3),f(1)])}
function to(h){const[r,g,b]=rgb(h).map(v=>v/255),M=Math.max(r,g,b),d=M-Math.min(r,g,b);let H=!d?0:M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return{h:H*60,s:M?d/M:0,v:M}}
const lum=h=>{const[a,b,c]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*a+.7152*b+.0722*c},contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
/* the parts of the page and the lines each one has */
const E={sign:{tag:'h1',nm:'the sign'},sky:{tag:'body',nm:'the sky'},room:{tag:'.room',nm:'the rooms'},hotel:{tag:'.hotel',nm:'the hotel'},door:{tag:'button',nm:'the door'}};
const L={'font-size':{k:'n',u:'px',a:8,b:90,m:'how big the letters are, in tiny dots called px'},color:{k:'c',m:'the colour of the letters'},background:{k:'c',m:'the colour behind'},'border-radius':{k:'n',u:'%',a:0,b:50,m:'how round the corners are'},gap:{k:'n',u:'px',a:0,b:100,m:'the space between the rooms'},text:{k:'t',m:'the words on it'},'font-family':{k:'f',m:'the style of the letters'}};
const ST={};let ON={},SEL=null,HIST=[];
const EL=e=>e==='sign'?[$('#site h1')]:e==='room'?[...document.querySelectorAll('#site .room')]:e==='hotel'?[$('#site .body')]:e==='door'?[$('#site .dr button')]:[$('#stage')];
function put(e,p,v){(ST[e]=ST[e]||{})[p]=v;const u=L[p].u||'';EL(e).forEach(x=>{if(!x)return;if(e==='sky'){$('#stage').style.setProperty('--sky',v);const l=lum(v);$('#stage').style.setProperty('--dark',cl((.16-l)/.12,0,1));$('#glow').style.opacity=cl(l*2.2+.12,0,1)}else if(p==='text')x.textContent=v||' ';else if(p==='background'&&e==='room'){if(!x.classList.contains('off'))x.style.background=v}else x.style.setProperty(p,p==='font-family'?`'${v}'`:v+u)})}
let onset=null;function set(e,p,v){put(e,p,v);if(onset)onset(e,p,v)}
function mark(){const j=JSON.stringify(ST);if(HIST[HIST.length-1]!==j)HIST.push(j)}
function undo(){const now=JSON.stringify(ST);while(HIST.length&&HIST[HIST.length-1]===now)HIST.pop();const j=HIST.pop();if(!j)return;const o=JSON.parse(j);for(const e in o)for(const p in o[e])if(ST[e][p]!==o[e][p])set(e,p,o[e][p]);panel()}
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}});
/* what she may change now: allow({sign:['font-size']}) */
function allow(o){ON=o;if(o.room&&o.room.includes('background'))EL('room').forEach(x=>{if(x&&x.classList.contains('off')){x.classList.remove('off');x.style.background=(ST.room&&ST.room.background)||'#ffc94d'}});if(SEL&&!ON[SEL])SEL=null;V.pan=Object.keys(o).length?1:0;layout();for(const e in E)EL(e).forEach(x=>{if(x)x.classList.toggle('pe',!!o[e]&&e!=='sky')});panel()}
function pick(e){if(!ON[e])return;SEL=e;panel();snd('tick');if(window.onpick)onpick(e)}
function panel(){const P=$('#panel');for(const e in E)EL(e).forEach(x=>x&&x.classList.toggle('sel',SEL===e&&e!=='sky'));P.hidden=!V.pan;if(!V.pan)return;
 if(!SEL){P.innerHTML='<div class=hd>Click a part of the page</div><div class=mean>'+Object.keys(ON).map(e=>`<b>${E[e].nm}</b>`).join(', ')+'</div>';P._k=null;if(!P.classList.contains('un'))return}
 const key=SEL+'|'+(ON[SEL]||'');if(!SEL){if(!P.querySelector('#undo')){const b=document.createElement('button');b.id='undo';b.innerHTML='Undo <small>Ctrl + Z</small>';b.onclick=()=>{undo();snd('set')};P.append(b)}return}if(P._k!==key){P._k=key;P.innerHTML=`<div class=hd><code>${E[SEL].tag}</code> ${E[SEL].nm}</div>`;ON[SEL].forEach(p=>P.append(line(SEL,p)));P.classList.toggle('many',ON[SEL].length>1)}if(P.classList.contains('un')&&!P.querySelector('#undo')){const b=document.createElement('button');b.id='undo';b.innerHTML='Undo <small>Ctrl + Z</small>';b.onclick=()=>{undo();snd('set')};P.append(b)}P.querySelectorAll('.w').forEach(w=>w.up())}
function line(e,p){const d=document.createElement('div'),l=L[p];d.className='w';d.dataset.p=p;
 const fire=v=>{set(e,p,v);d.up()};
 if(l.k==='n'){d.innerHTML=`<div class=ln><span class=p>${p}</span>:<input class=n value=0>${l.u};</div><input type=range min=${l.a} max=${l.b} tabindex=0><div class=mean>${l.m}</div>`;const n=d.querySelector('.n'),r=d.querySelector('[type=range]');
  r.onpointerdown=mark;r.oninput=()=>fire(+r.value);whole(n);n.onfocus=()=>{mark();n.select()};n.oninput=()=>{const v=parseInt(n.value,10);if(!isNaN(v)){set(e,p,cl(v,l.a,l.b));r.value=ST[e][p]}};n.onblur=()=>d.up();
  n.onkeydown=k=>{const s={ArrowUp:1,ArrowDown:-1}[k.key];if(s){k.preventDefault();fire(cl(ST[e][p]+s*(k.shiftKey?10:1),l.a,l.b))}if(k.key==='Enter')n.blur()};
  r.onkeydown=k=>{if(k.shiftKey&&/^Arrow/.test(k.key)){k.preventDefault();fire(cl(ST[e][p]+(/Up|Right/.test(k.key)?10:-10),l.a,l.b))}};
  d.up=()=>{const v=ST[e][p];if(document.activeElement!==n)n.value=v;r.value=v}}
 else if(l.k==='c'){d.innerHTML=`<div class=ln><span class=p>${p}</span>: <span class=sw></span><input class=hex maxlength=7>;</div><div class=sv><i></i></div><div class=hue><i></i></div><div class=mean>${l.m}</div>`;const s=d.querySelector('.sv'),h=d.querySelector('.hue'),x=d.querySelector('.hex');let c=to(ST[e][p]);
  const drag=(el,f)=>{el.onpointerdown=v=>{mark();el.setPointerCapture(v.pointerId);f(v);el.onpointermove=f;el.onpointerup=()=>{el.onpointermove=null}}},pos=(el,v)=>{const r=el.getBoundingClientRect();return[cl((v.clientX-r.left)/r.width,0,1),cl((v.clientY-r.top)/r.height,0,1)]};
  drag(s,v=>{const[a,b]=pos(s,v);c.s=a;c.v=1-b;fire(hsv2(c.h,c.s,c.v))});drag(h,v=>{c.h=pos(h,v)[0]*359.9;if(c.s<.12||c.v<.12){c.s=Math.max(c.s,.75);c.v=Math.max(c.v,.85)}fire(hsv2(c.h,c.s,c.v))});
  x.onfocus=mark;x.oninput=()=>{if(/^#[0-9a-f]{6}$/i.test(x.value))fire(x.value.toLowerCase())};
  d.up=()=>{const v=ST[e][p];if(hsv2(c.h,c.s,c.v)!==v){const t=to(v);if(t.s<.02||t.v<.02)t.h=c.h;c=t}s.style.background=`linear-gradient(to top,#000,#0000),linear-gradient(to right,#fff,hsl(${c.h} 100% 50%))`;s.firstChild.style.cssText=`left:${c.s*100}%;top:${100-c.v*100}%`;h.firstChild.style.left=c.h/3.6+'%';d.querySelector('.sw').style.background=v;if(document.activeElement!==x)x.value=v}}
 else if(l.k==='f'){d.innerHTML=`<div class=ln><span class=p>${p}</span>: <b class=fv></b>;</div><div class=fts>${FONTS.map(f=>`<button data-f="${f}" title="${f}" style="font-family:'${f}'">Aa</button>`).join('')}</div>`;d.onclick=k=>{const b=k.target.closest('button');if(b){mark();fire(b.dataset.f)}};d.up=()=>{d.querySelector('.fv').textContent=ST[e][p];d.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.f===ST[e][p]))}}
 else{d.innerHTML=`<div class="ln tg">&lt;<span class=p>${E[e].tag}</span>&gt;<input class=tx maxlength=${e==='sign'?34:22} spellcheck=false>&lt;/<span class=p>${E[e].tag}</span>&gt;</div><div class=mean>${l.m}</div>`;const x=d.querySelector('.tx');whole(x);x.onfocus=mark;x.oninput=()=>set(e,p,x.value);x.onkeydown=k=>{if(k.key==='Enter'&&window.onenter){set(e,p,x.value);onenter();if(e==='door')x.select()}};d.up=()=>{if(document.activeElement!==x)x.value=ST[e][p]}}
 return d}
/* the first click in a box picks all of it, so typing swaps it; a second click puts the cursor in the words */
function whole(x){let f=0;x.addEventListener('pointerdown',()=>f=document.activeElement!==x);x.addEventListener('click',()=>{if(f)x.select();f=0})}
/* clicking the page itself */
const hit=v=>{const a=document.elementsFromPoint(v.clientX,v.clientY);if(a.some(x=>x.closest&&x.closest('#panel,#top,#go,#card')))return null;for(const e of ['sign','door','room','hotel'])if(ON[e]&&EL(e).some(x=>x&&a.includes(x)))return e;return ON.sky&&a.includes($('#stage'))?'sky':null};
$('#stage').addEventListener('pointerdown',v=>{const e=hit(v);if(e)pick(e)});
$('#stage').addEventListener('pointermove',v=>{const h=hit(v);for(const e in E)EL(e).forEach(x=>x&&x.classList.toggle('hov',h===e&&e!=='sky'&&SEL!==e));$('#stage').style.cursor=h?'pointer':'default'});
/* the hotel */
function hotel(o={}){$('#site')&&$('#site').remove();const s=document.createElement('div');s.id='site';s.innerHTML=`<div class=sg><h1></h1><div class=pole></div></div><div class=roof></div><div class=body>${'<div class=cell><div class="room off"></div></div>'.repeat(3)}<div class=dr><button tabindex=-1></button></div></div>`;$('#world').prepend(s);if(o.cls)s.className=o.cls;
 const d={sign:{text:"Gert’s Hotel",'font-size':40,color:'#fff6df'},sky:{background:'#ff8a5c'},room:{'border-radius':0},hotel:{gap:16},door:{text:'Come in',background:'#d81f4a'}};for(const e in ST)delete ST[e];for(const e in d)for(const p in Object.assign({},d[e],o[e]))put(e,p,(o[e]&&o[e][p]!==undefined)?o[e][p]:d[e][p]);HIST=[]}
function lodger(i,k){const r=EL('room')[i%3];if(!r)return;r.classList.remove('off');r.style.background=(ST.room&&ST.room.background)||'#ffc94d';r.innerHTML=`<img src=game/a/${k}.webp>`}
/* paper people. f: 1 if the picture looks right, -1 if it looks left */
const CAST={giant:[172,1],giantg1:[128,1],giantg2:[112,-1],beauty:[132,-1],ball1:[124,1],ball2:[122,-1],bow1:[112,1],bow2:[112,-1],run:[106,1],rags:[122,-1],owl:[60,1],bat1:[30,1],bat2:[30,1],bear:[150,-1],witch:[128,1],cat:[56,1],gert:[126,-1]};
const PUPS=[];
function pup(k,x,o={}){const c=CAST[k],e=document.createElement('div');e.className='pup';e.innerHTML=`<img src=game/a/${k}.webp style="height:${o.h||c[0]}px">`;$('#world').append(e);const p={k,e,x,y:o.y||0,h:o.h||c[0],f:c[1],d:o.d||1,v:0,ph:Math.random()*6,o:1,s:1,fly:o.fly||0,b:null};if(o.z)e.style.zIndex=o.z;PUPS.push(p);draw(p);
 p.walk=(tx,v,fn)=>new Promise(r=>{p.tx=tx;p.v=v;if(tx!==p.x)p.d=tx>p.x?1:-1;p.each=fn;p.done=r});p.stop=()=>{const d=p.done;p.v=0;p.done=null;if(d)d(0)};
 p.say=(t,ms)=>{p.b&&p.b.remove();clearTimeout(p.bt);p.b=null;if(!t)return;const b=document.createElement('div');b.className='bub';b.textContent=t;$('#over').append(b);p.b=b;p.bw=0;place(p);if(ms!==0)p.bt=setTimeout(()=>p.say(''),ms||900+t.length*62)};
 p.gone=()=>{p.say('');e.remove();const i=PUPS.indexOf(p);if(i>=0)PUPS.splice(i,1);if(p.done){const d=p.done;p.done=null;d(0)}};
 p.fade=async(ms=380)=>{const t0=performance.now();while(p.o>0&&PUPS.includes(p)){p.o=1-(performance.now()-t0)/ms;p.s=.6+.4*Math.max(0,p.o);draw(p);await wait(30)}p.gone()};return p}
function draw(p){const w=p.v?Math.sin(p.ph)*5:0,hop=p.v&&!p.fly?Math.abs(Math.sin(p.ph))*4:p.fly?Math.sin(p.ph*.6)*8:0;p.e.style.transform=`translate(${p.x}px,${-(p.y+hop)}px) translateX(-50%) scale(${p.s})`;p.e.style.opacity=Math.max(0,p.o);p.e.firstChild.style.transform=`rotate(${(p.rot||0)+w}deg) scaleX(${p.d*p.f})`}
function place(p){const b=p.b;if(!b)return;if(!p.bw){p.bw=b.offsetWidth;p.bh=b.offsetHeight}const X=V.cx+(p.x-V.cam)*V.k,W=V.sw-V.pw;b.style.visibility=X<-20||X>V.sw+20?'hidden':'';const x=cl(X-p.bw/2,4,Math.max(4,W-p.bw-4)),y=cl(V.gy+(V.cy||0)*V.k-(p.y+p.h*p.s)*V.k-p.bh-12+(p.by||0),3,V.sh);b.style.transform=`translate(${x}px,${y}px)`;b.style.setProperty('--tl',cl(X-x-p.bw/2,-p.bw/2+16,p.bw/2-16)+'px')}
let LT=performance.now(),TICK=null;(function loop(){const n=performance.now(),dt=Math.min(.1,(n-LT)/1000);LT=n;if(window.HELD&&HELD()){requestAnimationFrame(loop);return}
 PUPS.slice().forEach(p=>{if(p.v){p.ph+=dt*9;const s=Math.sign(p.tx-p.x);p.x+=s*p.v*dt;if(p.each)p.each(p);if((p.tx-p.x)*s<=0){p.x=p.tx;p.v=0;const d=p.done;p.done=null;d&&d(1)}}else p.ph+=dt*(p.fly?9:0);draw(p);place(p)});if(TICK)TICK(dt,n);requestAnimationFrame(loop)})();
function inn(x){$('#inn')&&$('#inn').remove();const e=document.createElement('div');e.id='inn';e.innerHTML='<div class=nm>Gingerbread Inn</div><div class=rf></div><div class=wl><s></s><u></u><s></s></div>';e.style.left=x-70+'px';$('#world').prepend(e);V.inn=x}
function fx(t,x,y,c,ms=900){const e=document.createElement('div');e.className='fx';e.textContent=t;e.style.cssText=`left:${x}px;bottom:${y}px;color:${c};transform:translateX(-50%)`;$('#world').append(e);e.animate([{translate:'0 0',opacity:1},{translate:'0 -30px',opacity:1,offset:.65},{translate:'0 -46px',opacity:0}],{duration:ms,easing:'ease-out'});setTimeout(()=>e.remove(),ms)}
function shake(e){e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake')}
/* words and boxes round the edge */
/* the job line always fits its bar: first smaller letters, then without the part's name (the row of names shows it too) */
let fitKey='';const fitJob=()=>{const j=$('#job'),T=$('#top'),key=()=>j.textContent+'|'+j.offsetWidth;if(key()===fitKey)return;const down=(from,to)=>{for(let n=from;n>=to;n--){j.style.fontSize=n+'px';if(j.offsetHeight<=45)return 1;}return 0;};T.classList.remove('tight');if(!down(18,15)){T.classList.add('tight');down(18,12);}fitKey=key();};new ResizeObserver(fitJob).observe($('#job'));addEventListener('load',()=>{fitKey='';fitJob();});if(document.fonts)document.fonts.ready.then(()=>{fitKey='';fitJob();});
const job=t=>{$('#job').innerHTML=t;fitJob();},ttl=t=>{$('#ttl').textContent=t},score=(h,w)=>{$('#end').innerHTML=h===null?'':`<i>${window.US?'Your guests':'Hotel guests'} ${h}</i>`+(w===undefined?'':`<i>Witch’s guests ${w}</i>`)};
const go=t=>new Promise(r=>{const b=$('#go');b.innerHTML=`<i>${t}</i> <b>Go on</b>`;b.hidden=false;b.onclick=()=>{b.hidden=true;snd('set');r()}});
/* every card here is a loss: the next go is a little slower, up to four times */
let EASE=1;
const card=(h,t,b)=>new Promise(r=>{EASE=Math.min(2.4,EASE+.35);const c=$('#card');c.firstElementChild.innerHTML=`<h2>${h}</h2><div>${t}</div><button>${b}</button>`;c.classList.add('on');c.querySelector('button').onclick=()=>{c.classList.remove('on');r()}});
/* a countdown on the clock chip. stop() ends it */
function clock(sec,name,over){let t=Math.round(sec*(1+(EASE-1)*.5)),on=1;const c=$('#clk'),sh=()=>{const s=Math.ceil(t);c.textContent=`${name} ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;c.classList.toggle('hot',t<=10)};sh();let l=performance.now();const h=setInterval(()=>{const n=performance.now();if(!(window.HELD&&HELD()))t-=(n-l)/1000;l=n;if(t<=0){t=0;sh();stop();over&&over();return}sh()},100);function stop(){on=0;clearInterval(h);c.textContent='';c.classList.remove('hot')}return{stop,get t(){return t},get on(){return on},add(s){t+=s}}}
async function checkin(p,i){await p.walk(0,170);snd('in');fx('+1',0,150,'#fff');p.fade();lodger(i,p.k)}
async function toinn(p,say){p.say(say||'',1500);await p.walk(V.inn,150);snd('witch');fx('Yum!',V.inn,150,'#fff');await p.fade()}
