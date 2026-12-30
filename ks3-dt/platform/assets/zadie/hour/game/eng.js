// the panels, the things in them, the bubbles, the reading and the sounds
const NS='http://www.w3.org/2000/svg',PW=330,PH=220,Q=new URLSearchParams(location.search),SP=+Q.get('speed')||1;
const $=(s,r)=>(r||document).querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms/SP));
const S=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a||{})e.setAttribute(k,a[k]);p&&p.append(e);return e};
const H=(c,p,h)=>{const e=document.createElement('div');e.className=c;if(h!=null)e.innerHTML=h;p&&p.append(e);return e};
/* ---------- sound: all made here ---------- */
let AC;const ac=()=>AC||(AC=new(window.AudioContext||window.webkitAudioContext)());
function tone(f,t,d,o={}){if(Q.get('quiet'))return;try{const a=ac(),s=a.currentTime+t/SP,g=a.createGain(),v=a.createOscillator();v.type=o.w||'triangle';v.frequency.setValueAtTime(f,s);if(o.to)v.frequency.exponentialRampToValueAtTime(o.to,s+d);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(o.v||.16,s+.012);g.gain.exponentialRampToValueAtTime(.001,s+d);v.connect(g).connect(a.destination);v.start(s);v.stop(s+d+.05)}catch(e){}}
function hiss(t,d,f,v){if(Q.get('quiet'))return;try{const a=ac(),s=a.currentTime+t/SP,b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);const n=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();n.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=v||.25;n.connect(q).connect(g).connect(a.destination);n.start(s)}catch(e){}}
const SND={step:()=>hiss(0,.05,900,.2),turn:()=>{hiss(0,.09,2600,.12)},pop:()=>tone(520,0,.09,{to:820}),drop:()=>{tone(300,0,.1,{to:170});hiss(0,.06,500,.2)},fall:()=>tone(1100,0,.8,{to:240,w:'sine',v:.1}),
flump:()=>{hiss(0,.3,240,.7);tone(120,0,.25,{to:60})},boing:()=>{for(let i=0;i<5;i++)tone(170+i*30,i*.07,.12,{to:330+i*40,w:'sawtooth',v:.05})},harp:()=>[262,330,392,494,523,659,784,988,1047].forEach((f,i)=>tone(f,i*.07,.8,{v:.12})),
squelch:()=>{for(let i=0;i<8;i++)tone(260-i*9,i*.08,.09,{to:480-i*20,w:'sine',v:.13})},snap:()=>{hiss(0,.07,1800,.6);tone(160,.02,.12,{to:70,w:'square',v:.1})},honk:()=>{tone(310,0,.22,{w:'sawtooth',v:.09,to:260});tone(330,.28,.3,{w:'sawtooth',v:.09,to:240})},
gulp:()=>{tone(400,0,.16,{to:110,w:'sine',v:.25});tone(150,.2,.12,{to:320,w:'sine',v:.2})},snore:()=>{tone(75,0,.7,{to:115,w:'sawtooth',v:.05});tone(700,.8,.6,{to:950,w:'sine',v:.04})},roar:()=>{tone(130,0,.8,{to:55,w:'sawtooth',v:.16});hiss(0,.7,300,.4)},
ding:()=>{tone(784,0,.35);tone(1175,.12,.5)},hooray:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.1,.4)),blub:()=>{tone(300,0,.07,{to:600,w:'sine'});tone(360,.12,.07,{to:720,w:'sine'})},no:()=>tone(220,0,.25,{to:150})};
const snd=n=>SND[n]&&SND[n]();
/* ---------- drawing ---------- */
const ZS=.182;
function drawZ(l){const p=POSE[l.pose];l.in.replaceChildren();const g=S('g',{transform:`scale(${ZS}) translate(${-(p.hx+48)},${-(p.h-60)})`},l.in);
 S('image',{href:'game/a/z-'+l.pose+'.png',width:p.w,height:p.h},g);const f=S('g',{transform:`translate(${p.hx},${p.hy}) scale(${p.hk})`},g);f.innerHTML=FACE[l.face]||'';
 if(l.kevin!==false){const b=S('g',{class:'bowl',transform:`translate(${p.hx+52*p.hk},${p.hy-78})`},g);bowl(b)}}
function bowl(b){S('path',{d:'M-40,-34 A52,52 0 1 0 40,-34 Z',fill:'#eafcff',stroke:'#111','stroke-width':5},b);S('path',{d:'M-50,-8 A52,52 0 1 0 50,-8 Z',fill:'#8fe3ff'},b);S('image',{href:'game/a/goldfish.png',x:-34,y:-12,width:68,height:39,class:'fish'},b);S('path',{d:'M-40,-34 A52,52 0 1 0 40,-34 Z',fill:'none',stroke:'#111','stroke-width':6},b);S('ellipse',{cx:0,cy:-34,rx:42,ry:8,fill:'#fff',stroke:'#111','stroke-width':5},b)}
function put(l){const w=l.h*(AR[l.k]||1);l.w=w;if(l.im){l.im.setAttribute('x',-w/2);l.im.setAttribute('y',-l.h);l.im.setAttribute('width',w);l.im.setAttribute('height',l.h)}if(l.bw)l.bw.setAttribute('transform',`translate(0,${-8*l.h/18}) scale(${ZS*l.h/18})`);l.g.setAttribute('transform',`translate(${l.x},${l.y}) rotate(${l.r||0}) scale(${l.f||1},1)`)}
class Panel{
 constructor(host,o){this.el=H('p',host);this.o=o;this.el.style.setProperty('--c',o.c||'#8fe0f5');this.svg=S('svg',{viewBox:`0 0 ${PW} ${PH}`},this.el);this.bg=S('g',{},this.svg);this.g=S('g',{},this.svg);this.over=H('ov',this.el);if(o.cap)H('cap',this.el,o.cap);this.L=[];(o.roof||[]).forEach(r=>this.roof(...r));this.el.P=this;if(o.blank)this.el.classList.add('blank')}
 roof(x0,x1,y,c){const g=this.bg;S('rect',{x:x0-4,y,width:x1-x0+8,height:400,fill:c||'#7a4fd0',stroke:'#111','stroke-width':2.6},g);S('rect',{x:x0-9,y:y-7,width:x1-x0+18,height:12,fill:'#fff',stroke:'#111','stroke-width':2.6},g)}
 add(l){l=Object.assign({f:1,r:0},l);l.P=this;l.g=S('g',{class:'ly'},this.g);l.an=S('g',{class:'an'},l.g);if(l.k==='zadie'){l.in=S('g',{},l.an);l.h=129;drawZ(l)}else if(l.k==='bowl'){l.h=l.h||18;l.bw=S('g',{},l.an);bowl(l.bw)}else l.im=S('image',{href:'game/a/'+l.k+'.png'},l.an);this.L.push(l);put(l);return l}
 cam(x,y,k,ms){this.C=this.C||{x:PW/2,y:PH/2,k:1};const a={...this.C},b={x,y,k},s=performance.now();return new Promise(r=>{const f=()=>{const t=ms?Math.min(1,(performance.now()-s)*SP/ms):1,e=EZ.io(t),c=this.C={x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,k:a.k+(b.k-a.k)*e},w=PW/c.k,h=PH/c.k;this.svg.setAttribute('viewBox',`${c.x-w/2} ${c.y-h/2} ${w} ${h}`);t<1?requestAnimationFrame(f):r()};f()})}
 face(l,k,ms){const m=mouth(l,1);return this.cam(m.x+(l.f||1)*0,m.y-8,k||3.1,ms==null?220:ms)}
 wide(ms){return this.cam(PW/2,PH/2,1,ms==null?220:ms)}
 z(){return this.L.find(l=>l.k==='zadie')}
 del(l){l.g.remove();this.L=this.L.filter(x=>x!==l)}
 clear(){[...this.L].forEach(l=>this.del(l));this.hush()}
 hush(){this.over.replaceChildren()}
 front(l){this.g.append(l.g);this.L=this.L.filter(x=>x!==l).concat(l)}
 back(l){this.g.prepend(l.g);this.L=[l].concat(this.L.filter(x=>x!==l))}
 lines(on){this.sl&&this.sl.remove();if(on){this.sl=S('g',{class:'speed'},this.bg);for(let i=0;i<11;i++)S('line',{x1:20+i*29,x2:20+i*29,y1:(i*53)%120,y2:(i*53)%120+60,stroke:'#fff','stroke-width':3,'stroke-linecap':'round',style:`animation-delay:${-i*.13}s`},this.sl)}}
 sfx(t,x,y,c){const e=H('sfx',this.over,t);e.style.left=x/PW*100+'%';e.style.top=y/PH*100+'%';if(c)e.style.color=c;return e}
}
const pose=(l,p,f)=>{if(l.k!=='zadie')return;l.pose=p||l.pose;l.face=f||l.face;drawZ(l)};
const face=(l,f)=>pose(l,l.pose,f);
const EZ={lin:t=>t,out:t=>1-(1-t)*(1-t),in:t=>t*t,io:t=>t<.5?2*t*t:1-2*(1-t)*(1-t),back:t=>1+2.4*Math.pow(t-1,3)+1.4*Math.pow(t-1,2)};
const move=(l,to,ms,e)=>new Promise(r=>{const a={};for(const k in to)a[k]=l[k]||0;const s=performance.now(),F=EZ[e||'io'];(function f(){const t=Math.min(1,(performance.now()-s)*SP/ms);for(const k in to)l[k]=a[k]+(to[k]-a[k])*F(t);put(l);t<1?requestAnimationFrame(f):r()})()});
const jig=(l,n,ms)=>l.an.animate({squash:[{transform:'none'},{transform:'scale(1.18,.7)'},{transform:'scale(.94,1.1)'},{transform:'none'}],shake:[{transform:'none'},{transform:'translate(-5px,0) rotate(-3deg)'},{transform:'translate(5px,0) rotate(3deg)'},{transform:'none'}],hop:[{transform:'none'},{transform:'translateY(-14px)'},{transform:'none'}],walk:[{transform:'none'},{transform:'translateY(-4px) rotate(2deg)'},{transform:'none'},{transform:'translateY(-4px) rotate(-2deg)'},{transform:'none'}],breathe:[{transform:'none'},{transform:'scale(1.02,1.05)'},{transform:'none'}],pop:[{transform:'scale(.2)'},{transform:'scale(1.12)'},{transform:'none'}]}[n],{duration:(ms||420)/SP,iterations:n==='walk'?(ms>900?3:2):1}).finished;
/* where a mouth is, in panel units */
const mouth=(l,raw)=>{const m=mouth0(l),c=l.P&&l.P.C;if(raw||!c||c.k===1)return m;const q=(x,y)=>({x:(x-c.x)*c.k+PW/2,y:(y-c.y)*c.k+PH/2}),a=q(m.x,m.y),b=q(m.x,m.top);return{x:a.x,y:a.y,top:b.y,hw:m.hw*c.k}};
const mouth0=l=>l.k==='zadie'?{x:l.x+(l.r?0:6)*(l.f),y:l.y-(l.pose==='sit'||l.pose==='floor'?(POSE[l.pose].h-60-POSE[l.pose].hy-95)*ZS:(POSE[l.pose].h-60-POSE[l.pose].hy-95)*ZS),top:l.y-(POSE[l.pose].h-60-POSE[l.pose].hy+(l.kevin===false?20:130))*ZS,hw:17}:(M=>({x:l.x+l.f*(M[0]-.5)*l.w,y:l.y-l.h*(1-M[1]),top:l.y-l.h,hw:Math.max(4,Math.min(24,(l.h-60)*.17))}))({crocodile:[.06,.78],swan:[.98,.2],pelican:[.95,.3],hippo:[.95,.65],umbrella:[.46,.28],harp:[.72,.35],octopus:[.55,.35],bowl:[.5,.4],ostrich:[.9,.1],snail:[.85,.75]}[l.k]||[.5,.3]);
const blub=t=>/blub/i.test(t)?t:t.replace(/[^\s.,!?]+/g,(w,i)=>i?'blub':'Blub');
/* a shout bubble: spikes all round the words */
function burst(b,w,h){const v=S('svg',{viewBox:`-9 -9 ${w+18} ${h+18}`,class:'bst'}),n=Math.max(5,Math.round(w/17)),m=Math.max(2,Math.round(h/15)),p=[],j=i=>(i*7%5)-2;
 for(let i=0;i<n;i++)p.push([w*i/n+2,2],[w*(i+.5)/n,-6+j(i)*.8]);for(let i=0;i<m;i++)p.push([w-2,h*i/m+2],[w+6+j(i)*.6,h*(i+.5)/m]);for(let i=0;i<n;i++)p.push([w-w*i/n-2,h-2],[w-w*(i+.5)/n,h+6-j(i+2)*.8]);for(let i=0;i<m;i++)p.push([2,h-h*i/m-2],[-6-j(i+1)*.6,h-h*(i+.5)/m]);
 S('polygon',{points:p.map(q=>q.map(z=>z.toFixed(1)).join()).join(' '),fill:'#ffe14a',stroke:'#111','stroke-width':2.4,'stroke-linejoin':'miter'},v);b.prepend(v);v.style.cssText=`left:${-900/w}%;top:${-900/h}%;width:${100+1800/w}%;height:${100+1800/h}%`}
function bubble(P,l,text,o={}){const kind=o.kind||'say',b=H('bub '+kind+(o.still?' still':''),P.over,'');const s=H('tx',b);s.textContent=l.k==='bowl'?blub(text):text;const m=mouth(l);const u=PW/P.el.clientWidth,mn=P.o.cap?26:5;b.style.maxWidth=(o.w||62)+'%';
 let w=b.offsetWidth*u,h=b.offsetHeight*u;let x=o.x!=null?o.x:m.x+(m.x<PW/2?18:-18)-w/2,y=o.y!=null?o.y:m.top-h-14;x=Math.max(5,Math.min(PW-w-5,x));
 if(y<mn&&o.y==null){b.style.maxWidth='95%';const w2=b.offsetWidth*u,h2=b.offsetHeight*u,y2=m.top-h2-9;if(y2>=mn){w=w2;h=h2;y=y2;x=Math.max(5,Math.min(PW-w-5,m.x-w/2))}}
 if(y<mn&&o.y==null){const right=m.x<PW/2,hw=Math.min(m.hw+14,70),av=(right?PW-m.x:m.x)-hw-6;b.style.maxWidth=av/PW*100+'%';w=b.offsetWidth*u;h=b.offsetHeight*u;y=Math.max(mn,Math.min(m.y-h*.6,PH-h-6));x=right?m.x+hw:m.x-hw-w}
 /* never over her face or Kevin */const zz=l.k!=='zadie'&&P.z&&P.z();if(zz&&o.x==null){const q=mouth(zz),hit=()=>x<q.x+32&&x+w>q.x-32&&y<q.y+16&&y+h>q.top-4;if(hit()){const nx=m.x>=q.x?q.x+34:q.x-34-w;if(nx>=5&&nx+w<=PW-5)x=nx;else if(q.top-h-8>=mn)y=q.top-h-8;else if((m.x>=q.x?PW-q.x:q.x)<125){x=m.x>=q.x?Math.max(5,q.x-34-w):Math.min(PW-w-5,q.x+34);y=Math.max(mn,m.y-h-30)}else{const av=(m.x>=q.x?PW-q.x:q.x)-40;b.style.maxWidth=av/PW*100+'%';const h0=h;w=b.offsetWidth*u;h=b.offsetHeight*u;x=m.x>=q.x?q.x+34:q.x-34-w;y=Math.max(mn,y+h0-h)}}}
 b.style.left=x/PW*100+'%';b.style.top=y/PH*100+'%';const FILL=kind==='shout'?'#ffe14a':'#fff',IN=kind==='shout'?6:2.6;if(kind==='shout')burst(b,w,h);
 const t=S('svg',{viewBox:`0 0 ${PW} ${PH}`,class:'tail'},P.over),cx=Math.max(x+14,Math.min(x+w-14,m.x)),below=m.y>y+h,cy=below?y+h:y+h/2;
 const zd=l.k==='zadie',tx=below&&zd?m.x:m.x+(m.x<cx?1:-1)*m.hw,ty=below&&zd?Math.max(cy+6,m.top-1):m.y-3;
 if(kind==='think'){[[.35,5],[.62,3.6],[.85,2.4]].forEach(q=>S('circle',{cx:cx+(tx-cx)*q[0],cy:cy+(ty-cy)*q[0],r:q[1],fill:'#fff',stroke:'#111','stroke-width':2},t))}
 else if(below){const L=Math.min(1,(ty-cy>70?70/(ty-cy):1));S('path',{d:`M${cx-7},${cy-IN} L${cx+(tx-cx)*L},${cy+(ty-cy)*L} L${cx+7},${cy-IN}`,fill:FILL,stroke:'#111','stroke-width':2,'stroke-linejoin':'round'},t)}
 else{const e=m.x<x?x:x+w,d=m.x<x?1:-1;S('path',{d:`M${e+d*IN},${cy-6} L${tx},${ty} L${e+d*IN},${cy+7}`,fill:FILL,stroke:'#111','stroke-width':2,'stroke-linejoin':'round'},t)}
 b.T=t;if(!o.still)snd('pop');return b}
const say=async(l,t,o={})=>{const P=l.P;if(!o.keep)P.hush();const b=bubble(P,l,t,o);await wait(o.ms||Math.max(1100,t.length*48));return b};
/* ---------- the page ---------- */
const UI={panels:[]};
function layout(){if(UI.lay)return UI.lay();const st=$('#strip'),n=UI.panels.length||4;if(!n)return;const W=innerWidth,H0=innerHeight,top=$('#top').getBoundingClientRect().height,bot=$('#bot').getBoundingClientRect().height,h=H0-top-bot-14,gap=10;let c=n,r=1;const fit=(c,r)=>Math.min((W-24-gap*(c-1))/c,((h-gap*(r-1))/r)*1.5);if(n===4&&fit(2,2)>fit(4,1)*1.12){c=2;r=2}else if(n>4&&fit(3,2)>fit(n,1)){c=3;r=2}const w=Math.floor(fit(c,r));st.style.gridTemplateColumns=`repeat(${c},${w}px)`;st.style.setProperty('--pw',w+'px')}
addEventListener('resize',layout);
function strip(list){const st=$('#strip');st.replaceChildren();UI.panels=list.map(o=>new Panel(st,o));layout();pick(null);return UI.panels}
async function light(i,work){const n=UI.panels.length,sw=$('#strip').getBoundingClientRect();UI.panels.forEach((p,j)=>{const on=j===i,e=p.el;e.classList.toggle('dim',i!=null&&j!==i);e.classList.toggle('big',on);if(on){const w=e.offsetWidth,h=e.offsetHeight,top=work?$('#top').offsetHeight:0,bot=work?$('#bot').offsetHeight:0,k=Math.min((innerHeight-12-top-bot)/h,1.42,innerWidth*.8/w),l=e.offsetLeft,t=e.offsetTop,L=Math.max(6,Math.min(innerWidth-w*k-6,l-w*(k-1)/2)),T=Math.max(6+top,Math.min(innerHeight-bot-h*k-6,t-h*(k-1)/2));e.style.transform=`translate(${L-l}px,${T-t}px) scale(${k})`}else e.style.transform=''});snd(i!=null?'turn':'');if(i!=null)await wait(180)}
const job=t=>{$('#job').innerHTML=t};
/* ---------- shelf, dragging, handles ---------- */
let SEL=null,OPEN=[],onChange=()=>{};
function shelf(items,cb){const s=$('#shelf');s.replaceChildren();items.forEach(k=>{const b=document.createElement('button');b.className='it';b.dataset.k=k;b.innerHTML=`<img src="game/a/${k}.png" alt="" draggable="false"><span>${LABEL[k]||NAME[k]}</span>`;s.append(b);
 b.onpointerdown=e=>{if(b.disabled)return;e.preventDefault();ac().resume&&ac().resume();const g=H('ghost',document.body,`<img src="game/a/${k}.png">`);const mv=e=>{g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';OPEN.forEach(P=>P.el.classList.toggle('over',hit(P,e)))};mv(e);const x0=e.clientX,y0=e.clientY;
  const up=e=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);g.remove();OPEN.forEach(P=>P.el.classList.remove('over'));let P=OPEN.find(P=>hit(P,e)),pt=P&&P.pt(e);if(!P&&Math.hypot(e.clientX-x0,e.clientY-y0)<9){P=OPEN.find(P=>P===UI.cur)||OPEN[0];pt=P&&{x:P.C?P.C.x:PW/2,y:PH*.62}}if(P){snd('drop');cb(k,P,pt)}};addEventListener('pointermove',mv);addEventListener('pointerup',up)}})}
const hit=(P,e)=>{const r=P.el.getBoundingClientRect();return e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom};
Panel.prototype.pt=function(e){const r=this.svg.getBoundingClientRect(),c=this.C||{x:PW/2,y:PH/2,k:1};return{x:((e.clientX-r.left)/r.width-.5)*PW/c.k+c.x,y:((e.clientY-r.top)/r.height-.5)*PH/c.k+c.y}};
const z0=l=>l.k==='zadie';
function pick(l){SEL=l;document.querySelectorAll('.frame').forEach(e=>e.remove());if(!l){tools();return}const P=l.P;UI.cur=P;const f=H('frame',P.el);l.fr=f;const h=H('hd',f);if(z0(l))h.style.display='none';fr(l);tools();
 h.onpointerdown=e=>{e.stopPropagation();e.preventDefault();const p0=P.pt(e),h0=l.h,y0=l.y,cx=l.x,d0=Math.max(12,Math.hypot(p0.x-cx,p0.y-(y0-h0)));drag(e=>{const p=P.pt(e);const d=Math.hypot(p.x-cx,p.y-(y0-h0));l.h=Math.max(16,Math.min(230,h0*d/d0));put(l);fr(l)},()=>onChange(l,'size'))}}
function fr(l){if(!l.fr)return;const z=l.k==='zadie',w=z?84:l.w;const c=l.P.C||{x:PW/2,y:PH/2,k:1},x=(l.x-w/2-c.x)*c.k+PW/2,y=(l.y-l.h-c.y)*c.k+PH/2;l.fr.style.cssText=`left:${x/PW*100}%;top:${y/PH*100}%;width:${w*c.k/PW*100}%;height:${l.h*c.k/PH*100}%`}
function drag(mv,up){const u=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',u);up&&up()};addEventListener('pointermove',mv);addEventListener('pointerup',u)}
function grab(P){P.el.classList.add('open');P.svg.onpointerdown=e=>{if(!OPEN.includes(P))return;UI.cur=P;window.onCur&&onCur();const g=e.target.closest('.ly');const l=g&&P.L.find(l=>l.g===g);if(!l||l.lock){pick(null);return}e.preventDefault();pick(l);const p=P.pt(e),dx=l.x-p.x,dy=l.y-p.y;let m=0;drag(e=>{const q=P.pt(e);m=1;l.x=Math.max(0,Math.min(PW,q.x+dx));l.y=Math.max(20,Math.min(PH+60,q.y+dy));put(l);fr(l)},()=>m&&onChange(l,'move'))}}
let TOOLS=[],UNDO={go(){},n:()=>0};function tools(){const t=$('#tools');t.replaceChildren();TOOLS.forEach(k=>{const [n,f]={undo:['Undo',()=>UNDO.go()],flip:['Flip',l=>{l.f=-l.f;put(l)}],front:['Bring to front',l=>l.P.front(l)],back:['Send to back',l=>l.P.back(l)],copy:['Duplicate',l=>{const c=l.P.add({k:l.k,x:l.x+20,y:l.y,h:l.h,f:l.f});pick(c)}],del:['Delete',l=>{l.P.del(l);pick(null)}]}[k];const b=document.createElement('button');b.textContent=n;b.className='tool';b.dataset.t=k;b.disabled=k==='undo'?!UNDO.n():!SEL||((k==='del'||k==='copy')&&SEL.keep);b.onclick=()=>{const l=SEL;f(l);snd('drop');if(k!=='undo')onChange(l,k)};t.append(b)})}
const open=(...P)=>{OPEN.forEach(p=>p.el.classList.remove('open'));OPEN=P;P.forEach(grab);UI.cur=P[0]};
const go=(t,c)=>{const b=$('#go');b.textContent=t||'';b.className=c||'';b.hidden=!t;return b};
const press=t=>new Promise(r=>{const b=go(t);b.onclick=()=>{b.onclick=null;go('');snd('ding');r()}});

/* PRELOAD: nothing blinks in */window.KEEP=Object.keys(POSE).map(k=>'game/a/z-'+k+'.png').concat(['game/a/goldfish.png','game/a/swan.png','game/a/hippo.png','game/a/crocodile.png','game/a/pelican.png']).map(u=>{const i=new Image();i.src=u;return i});
