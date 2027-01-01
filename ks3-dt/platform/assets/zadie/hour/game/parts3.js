/* ROUND 3: hide (three looks) and the rubber */
/* ================= 3. hide: he comes three times, and each time it is harder ================= */
const HQ={sofa:'Ooh. A sit down.',hippo:'Did that hippo say Kevin?',pineapple:'A pineapple. With legs.',moon:'Is it night already?',snail:'...',umbrella:'Sorry, madam.',octopus:'I never listen to an octopus.',giraffe:'Nice hat, giraffe.'};
/* what each picture really covers, 16 by 16: a gap in the picture is a gap you can see her through */
const SOLID={"sofa":"01803fd83ffc7ffc7ffc7ffeffffffffffffffffffffffff8421042000000000","hippo":"03e03ff07ff87ffcfffefffefffefffefffe7fff7fff7fef58e668e040e000c0","pineapple":"00000f903fe00fe00fe00fc007800fe01ff01ff01ff01ff07ff43ff80fe00000","moon":"07c01ff03ff87ffc7ffefffefffffffffffffffffffe7ffe7ffc3ff81ff007e0","snail":"06000f801f801fc01fc03fc03fe03fe03fe03fe01fe41ffe3ffc7ffc7bfc0000","umbrella":"00fe07fe0ffc1ff83ff07fe07fc0ffc0ffe01ff01ff01ff01f800f8000800000","octopus":"060406640ffccff4fff66ffe07fe0ff87ff867fce7e76cc110611ea0052000c0","giraffe":"000c001f001800380038007001f00fe03fe03fc0384038407040704048404c00"};
const solid=(l,px,py)=>{const m=SOLID[l.k],w=l.w||l.h*(AR[l.k]||1);if(!m)return true;let i=Math.floor(((px-l.x)/w+.5)*16);const j=Math.floor((py-(l.y-l.h))/l.h*16);if(i<0||i>15||j<0||j>15)return false;if(l.f<0)i=15-i;return !!(parseInt(m.substr(j*4,4),16)>>(15-i)&1)};
async function hide(){UI.score=1;$('#clk').textContent='It is 3:15. The comic is printed at 4:00.';const RF=[[-10,340,196,'#3f9d6b']];const [a,b,c]=strip([{c:C[2],cap:'THE SWAN',roof:RF},{c:C[1],roof:RF},{c:C[0],roof:RF}]);TOOLS=['front','back','flip'];
 const s=a.add({k:'swan',x:230,y:202,h:104,f:-1}),z=a.add({k:'zadie',pose:'arms',face:'fear',x:80,y:196,lock:1});await light(0);await say(z,'Not him. Anybody but him.');snd('honk');await say(s,'You sat on me.');await light(null);
 const clk=$('#clk');let tick,left=0,round=0,busy=0,ok,gone=new Set(),y,kv;const fin=new Promise(r=>ok=r);
 const stopT=()=>{clearInterval(tick);clk.classList.remove('hot')};
 const RD=[{t:24,job:'The swan is coming! Drag in something to <b>hide Zadie behind</b>.'},{t:20,job:'He is coming back, and now she is <b>standing up</b>. Hide all of her!'},{t:20,job:'Last time! Now you must hide <b>Zadie and Kevin</b>.'}];
 const box=l=>l.k==='zadie'?{l:l.x-(l.pose==='floor'?36:24),r:l.x+(l.pose==='floor'?38:26),t:l.y-(l.pose==='floor'?96:122),b:l.y-4}:{l:l.x-13,r:l.x+13,t:l.y-24,b:l.y};
 /* how much of t is covered by things in FRONT of it: a small grid, so two things can share the job */
 const cover=t=>{const q=box(t),i=b.L.indexOf(t),F=b.L.filter((l,j)=>j>i&&!l.lock);let n=0;for(let u=0;u<6;u++)for(let v=0;v<8;v++){const px=q.l+(u+.5)/6*(q.r-q.l),py=q.t+(v+.5)/8*(q.b-q.t);if(F.some(l=>solid(l,px,py)))n++}return n/48};
 const things=()=>b.L.filter(l=>!l.lock);
 function set(){busy=0;b.clear();c.clear();const r=RD[round];kv=null;y=b.add({k:'zadie',pose:round===1?'arms':'floor',face:'fear',x:round===2?110:165,y:196,lock:1,kevin:round!==2});if(round===2)kv=b.add({k:'bowl',x:255,y:196,lock:1});job(r.job);open(b);pick(null);go('');start(r.t);$('#end').innerHTML='The swan looks 3 times. This is time <b>'+(round+1)+'</b>.'}
 function start(n){stopT();left=n;clk.classList.add('hot');const f=()=>{if(window.HELD&&HELD())return;clk.textContent='The swan looks in '+left+(left===1?' second':' seconds');if(left<=5||left%5===0)snd('step');if(left--<=0)read()};f();tick=setInterval(f,1000/SP)}
 shelf(Object.keys(HQ),(k,P,pt)=>{if(busy||gone.has(k))return;const mine=things();if(mine.length>=(round===2?3:2)){b.del(mine[0])}const l=b.add({k,x:pt.x,y:Math.max(HT[k]*.8,Math.min(206,pt.y+HT[k]/2)),h:Math.min(130,HT[k])});b.back(l);jig(l,'pop',200);pick(l);go('Read it').onclick=read});
 async function read(){if(busy)return;busy=1;stopT();clk.textContent='Here he comes!';go('');pick(null);open();c.clear();a.hush();const T=things(),cz=cover(y),ck=kv?cover(kv):1,need=.6,win=cz>=need&&ck>=need;
  await light(1);const w=b.add({k:'swan',x:400,y:202,h:104,f:-1,lock:1});snd('step');await move(w,{x:290},900,'lin');await wait(400);const K=T[T.length-1];
  if(!win){const bx=box(cz<need?y:kv),beh=T.some(l=>b.L.indexOf(l)<b.L.indexOf(y)&&Math.abs(l.x-y.x)<l.w/2+10);
   if(cz>=need){await say(w,'Hello, Kevin.');snd('blub')}
   else if(!T.length)await say(w,'You are not even hiding.');
   else if(beh){await say(w,'I can see you.');await say(y,'No you can’t. I am a '+NAME[K.k]+'.')}
   else if(cz>.2)await say(w,'Lovely '+NAME[K.k]+'. It has your '+(round===1?'hair':'knees')+'.');
   else await say(w,'You are not even hiding.');
   found(!T.length?'h-none':beh?'h-front':'h-hair','Found!');snd('honk');b.hush();b.sfx('HONK!',165,60);face(y,'shock');await jig(w,'shake');b.hush();b.del(w);await light(2);const n=c.add({k:'zadie',pose:'walk',face:'fear',x:20,y:196,lock:1}),v=c.add({k:'swan',x:-90,y:202,h:104,lock:1});jig(n,'walk',1000);move(v,{x:230},1000,'lin');await move(n,{x:400},1000,'lin');c.clear();await light(null);face(y,'fear');b.hush();open(b);busy=0;
   job(!T.length?'Too late! <b>Drag something in</b> before he comes back.':cz>=need?'He saw <b>Kevin</b>! Hide him too.':beh?'He can see her: she is <b>in front</b> of it.':'He can see part of her. <b>Cover all of her</b>.');if(T.length){pick(K);go('Read it').onclick=read}start(RD[round].t);return}
  await say(w,'Hm. Nobody here.');const k=K.k;
  if(k==='octopus'){await say(K,'She is behind me.');face(y,'shock');await say(w,HQ.octopus)}
  else if(k==='moon'){await say(w,HQ.moon);jig(w,'breathe',900);snd('snore');b.sfx('zzz',250,40,'#fff');await wait(700)}
  else if(k==='giraffe'){await say(w,HQ.giraffe);b.hush();snd('blub');await say(K,'Thank you. It is a fish.')}
  else if(k==='pineapple'){await say(w,HQ.pineapple);await wait(300);await say(w,'I have seen worse.')}
  else if(k==='sofa'){await say(w,HQ.sofa);b.hush();snd('flump');b.front(w);await move(w,{x:Math.min(250,K.x+30),y:178},500,'io');await wait(600);await say(w,'This sofa is breathing.')}
  else if(k==='umbrella'){await say(K,'Get your own umbrella.');await say(w,HQ.umbrella)}
  else if(k==='snail'){await say(K,'I would hurry up if I were you.');await say(w,'Why?')}
  else{snd('blub');await say(y,'Shh, Kevin!',{kind:'think',ms:900});await say(w,HQ.hippo)}
  T.forEach(l=>{gone.add(l.k);const e=$(`.it[data-k=${l.k}]`);e.classList.add('used');found('h-'+l.k,'Behind the '+NAME[l.k])});b.hush();
  round++;if(round<3){await say(w,round===1?'I will be back.':'I am coming back AGAIN.');b.hush();T.forEach(l=>move(l,{x:460},900,'in'));await move(w,{x:460},900,'in');snd('ding');await say(y,round===1?'He took my '+NAME[k]+'!':'Kevin, get down.',{ms:900});await light(null);set();return}
  await move(w,{x:430},600,'lin');b.del(w);await light(2);const n=c.add({k:'zadie',pose:'walk',face:'gap',x:-20,y:196,lock:1});jig(n,'walk',900);await move(n,{x:150},900,'lin');await say(n,'I am brilliant at this.');const v=c.add({k:'swan',x:-90,y:202,h:104,lock:1});c.back(v);await move(v,{x:40},900,'lin');await wait(300);face(n,'fear');await say(v,'...hello.');c.hush();await c.face(n);await wait(900);await c.wide();BOOK.push('hide');await light(null);clk.textContent='It is 3:20. The comic is printed at 4:00.';job('He never found her! The things in front cover the things behind. Artists call that <b>layers</b>.');$('#end').textContent='';go('Next part').onclick=()=>ok()}
 HINT=()=>{if(busy)return null;const T=things(),aim=[y].concat(kv?[kv]:[]);let need=aim.filter(t=>cover(t)<.66);if(!need.length)return HP.hit('#go','She is hidden. Click <b>Read it</b>.');const t=need[0],q=box(t);
  /* something already in the right place, but behind her */
  const l=T.find(l=>Math.abs(l.x-t.x)<16&&b.L.indexOf(l)<b.L.indexOf(t));if(l)return HP.tool(l,'front','It is <b>behind</b> something. Click <b>Bring to front</b>.');
  const fits=k=>{const l={k,x:t.x,y:205,h:Math.min(130,HT[k])};let n=0;for(let u=0;u<6;u++)for(let v=0;v<8;v++)if(solid(l,q.l+(u+.5)/6*(q.r-q.l),q.t+(v+.5)/8*(q.b-q.t)))n++;return n/48};
  const k=Object.keys(HQ).filter(k=>!gone.has(k)&&!T.some(l=>l.k===k)).sort((a,b)=>t===kv?HT[a]-HT[b]:fits(b)-fits(a)).find(k=>fits(k)>.67);return k?HP.bring(k,b,t.x,205,t===kv?'Kevin needs hiding too. Drag <b>the '+NAME[k]+'</b> on to him.':'Drag <b>the '+NAME[k]+'</b> right on top of Zadie.',Math.min(130,HT[k])):null};
 set();await fin;HINT=null;go('')}

/* ================= 6. the rubber: keep something between him and her until four ================= */
const RUBQ={trampoline:'BOING',sofa:'I will just sit down for a minute.',moon:'Night night.',crocodile:'He ATE my rubber!',harp:'I know this one.',octopus:'How many ARMS has it got?',goldfish:'I cannot rub out glass.',hippo:'This is going to take ages.'};
let RUBN=0;
/* X = the endless go in More to try: no four o'clock, one try, the score is the seconds */
async function rubber(o,g,X){UI.score=1;const LEN=X?1e9:60,CAP=4;let again=1,first=1,ez=.8;while(again){again=0;ez+=.2;/* he gets a little slower after every loss, so nobody is stuck */const roof=[[-10,340,196,'#e2712f']];const P=strip([0,1,2,3].map(i=>({c:C[i],roof})));TOOLS=['copy','front','back','del'];go('');shelf([],()=>{});$('#end').textContent='';const clk=$('#clk');clk.classList.remove('hot');clk.textContent='It is 3:59. The comic is printed at 4:00.';
 const z=P[2].add({k:'zadie',pose:'arms',face:'smile',x:165,y:196,lock:1});let sw=[];const mk=(i,x,f)=>{const s=P[i].add({k:'swan',x,y:202,h:104,f,lock:1});s.i=i;s.seen={};const r=S('rect',{x:34,y:-66,width:26,height:15,rx:3,fill:'#ff8fb4',stroke:'#111','stroke-width':2.4,transform:'rotate(18 40 -60)'},s.an);s.rb=r;sw.push(s);return s};
 const s1=mk(0,-60,1);
 if(first&&!X){job('');await light(2);await say(z,'We did it, Kevin! One minute to four.');await light(0);await move(s1,{x:80},700,'lin');await say(s1,'I found a rubber.');P[0].hush();await say(s1,'I am going to rub you OUT.');await light(null)}else await move(s1,{x:60},300,'lin');first=0;
 P.forEach(p=>p.hush());job(X?'The clock has <b>stopped</b>. How long can you keep him away from Zadie?':'Keep things <b>in his way</b> until four o’clock! Big things take longer to rub out.');open(...P);UI.cur=P[1];
 const room=p=>p.L.filter(l=>!l.lock).length<CAP;let over=0,t=0,rubbed=0;
 const count=k=>UI.panels.some(p=>p.L.some(l=>l.k===k&&!l.lock));
 const sync=()=>document.querySelectorAll('.it').forEach(e=>e.classList.toggle('used',count(e.dataset.k)));
 shelf(Object.keys(RUBQ),(k,p,pt)=>{if(over||count(k))return;if(!room(p)){p.sfx('FULL',165,60);snd('no');setTimeout(()=>p.over.querySelector('.sfx')&&p.over.querySelector('.sfx').remove(),700/SP);return}const l=p.add({k,x:pt.x,y:Math.min(206,Math.max(HT[k]*.7,pt.y+HT[k]/2)),h:Math.min(120,HT[k])});l.hp=1;jig(l,'pop',200);pick(l);sync()});
 onChange=(l,what)=>{if(what==='copy'&&SEL){SEL.hp=1;if(l.P.L.filter(q=>!q.lock).length>CAP){l.P.del(SEL);pick(l);snd('no');job('That panel is <b>full</b>. Put the next one somewhere else.')}}if(what==='size')l.h=Math.min(140,l.h),put(l);sync()};
 HINT=()=>{if(over)return null;/* the swan with the least in his way comes first */const free=Object.keys(RUBQ).filter(k=>!count(k));if(!free.length)return HP.wait('Everything is in use. Watch for the next gap!');
  const way=s=>{const d=s.f;let hp=0;P.forEach((p,i)=>{if((i-s.i)*d<0||(i-2)*d>0)return;p.L.forEach(l=>{if(!l.lock&&(p!==s.P||(l.x-s.x)*d>0)&&(i!==2||(z.x-l.x)*d>0))hp+=l.h*l.hp})});return hp+Math.abs(2-s.i)*60};
  const s=[...sw].sort((a,b)=>way(a)-way(b))[0],d=s.f;let i=s.i,x;const k=free.sort((a,b)=>((s.seen[a]?1:0)-(s.seen[b]?1:0))||HT[b]-HT[a])[0];const spot=[];for(let j=s.i;(2-j)*d>=0&&j>=0&&j<4;j+=d){const from=j===s.i?s.x+d*95:(d>0?70:260),to=j===2?z.x-d*70:(d>0?290:40);if((to-from)*d>=0&&room(P[j]))spot.push([j,j===s.i?from:Math.round((from+to)/2)])}if(!spot.length)return HP.wait('That way is full. Watch the other side!');[i,x]=spot[0];
  return HP.bring(k,P[i],Math.max(20,Math.min(310,x)),204,'Put <b>'+(k==='goldfish'?'big Kevin':'the '+NAME[k])+'</b> between the swan and Zadie.')};
 const lines=new Map();const talk=(s,txt,ms,kind)=>{const old=lines.get(s);old&&old.forEach(e=>e.remove());const b=bubble(s.P,s,txt,{still:1,kind});const e=[b,b.T].filter(Boolean);lines.set(s,e);setTimeout(()=>e.forEach(x=>x.remove()),(ms||1300)/SP)};
 const clip=l=>{const p=(1-l.hp)*100,fromL=(l.dir||1)*(l.f||1)>0;l.an.style.clipPath=fromL?`inset(-5% -5% -5% ${p}%)`:`inset(-5% ${p}% -5% -5%)`};
 const kill=l=>{if(SEL===l)pick(null);l.P.del(l);rubbed++;sync()};
 const lost=await new Promise(res=>{let last=performance.now(),sec=-1;(function f(now){const dt=Math.min(.05,(now-last)/1000)*SP;last=now;t+=dt;const n=Math.floor(t);if(n!==sec){sec=n;clk.textContent=X?n+' SECONDS':'3:59 AND '+Math.min(59,n)+' SECONDS';clk.classList.toggle('hot',!X&&n>44);if(!X&&n>=50)snd('step');
    if(n===28&&sw.length===1){job('Oh no. He has found the <b>Duplicate</b> button!');const s2=mk(3,325,-1);s2.stun=4;s2.lazy=1.75;put(s2);snd('honk');talk(s2,'There are TWO of me now.',2600)}}
   if(t>=LEN){res(null);return}
   for(const s of sw){if(s.stun>0){s.stun-=dt;if(s.stun<=0){s.rb.style.display='';s.r=0;s.y=202;put(s)}continue}
    const p=P[s.i],d=s.f;const ahead=p.L.filter(l=>!l.lock&&(l.x-s.x)*d>-14).sort((a,b)=>(a.x-b.x)*d)[0];
    const zd=p===z.P?(z.x-s.x)*d:1e9;const sp=(32+t*.3)*dt/(s.lazy||1)/ez;
    if(ahead&&(ahead.x-s.x)*d<zd+20){const gap=Math.max(26,Math.min(ahead.w/2+30,70)),dd=(ahead.x-s.x)*d;if(dd>gap){s.x+=Math.min(sp,dd-gap)*d;s.wk=(s.wk||0)+dt;s.r=Math.sin(s.wk*12)*3;put(s)}
      else{ahead.dir=d;const k=ahead.k;if(!ahead.met){ahead.met=1;const n=s.seen[k]=(s.seen[k]||0)+1;snd({trampoline:'boing',sofa:'flump',moon:'snore',crocodile:'snap',harp:'harp',octopus:'squelch',goldfish:'blub',hippo:'snore'}[k]);
         if(n<=1){talk(s,RUBQ[k],1700);ahead.sl={octopus:2.4,hippo:1.7,goldfish:3}[k]||1;
          if(k==='trampoline'){kill(ahead);s.stun=1.1;const to=Math.max(0,Math.min(3,s.i-d));move(s,{y:-120,r:360*d},550,'out').then(()=>{if(over)return;P[s.i].del(s);s.i=to;s.P=P[to];P[to].g.append(s.g);P[to].L.push(s);s.x=d>0?30:300;s.r=0;return move(s,{y:202},400,'in')});continue}
          if(k==='sofa'||k==='moon'||k==='harp'){s.stun=3.6;if(k==='sofa'){s.x=ahead.x;s.y=182;P[s.i].front(s)}put(s);jig(s,'breathe',900);continue}
          if(k==='crocodile'){s.stun=3.6;s.rb.style.display='none';jig(ahead,'hop');continue}}
         else{ahead.sl=.8;talk(s,rnd(['Not this time.','I know this one.','Seen it.']),900)}}
        const T=(.55+ahead.h/62)*(ahead.sl||1)*(s.lazy||1)*ez/(1+t*.008);ahead.hp-=dt/T;s.wk=(s.wk||0)+dt;s.r=Math.sin(s.wk*26)*4;put(s);if(Math.floor(s.wk*5)!==s.lk){s.lk=Math.floor(s.wk*5);hiss(0,.05,1500,.12)}if(ahead.hp<=0)kill(ahead);else clip(ahead)}}
    else if(zd<62){res(s);return}
    else{s.x+=sp*1.5*d;s.wk=(s.wk||0)+dt;s.r=Math.sin(s.wk*12)*3;put(s);if(s.x*d>(d>0?PW+30:30)){const to=s.i+d;P[s.i].del(s);s.i=to;s.P=P[to];P[to].g.append(s.g);P[to].L.push(s);s.x=d>0?-30:360;put(s);P[to].front(s)}
      if(p===z.P&&zd<150&&!z.sc){z.sc=1;face(z,'fear');talk(z,'He is right THERE!',1200,'shout')}}
    if(z.sc&&!sw.some(q=>q.P===z.P&&Math.abs(q.x-z.x)<150))z.sc=0,face(z,'smile')}
   requestAnimationFrame(f)})(last)});
 over=1;HINT=null;onChange=()=>{};pick(null);open();clk.classList.remove('hot');UI.panels.forEach(p=>p.hush());
 if(lost){const n=Math.floor(t);await light(2);face(z,'shock');await say(z,'Not the hair!');for(let q=0;q<=20;q++){z.an.style.clipPath=`inset(${q*4.3}% -20% -5% -20%)`;if(q%4===0)hiss(0,.05,1500,.12);await wait(45)}P[2].hush();await wait(300);await say(lost,'I have left you your shoes.');await light(null);RUBN=Math.max(RUBN,n);if(X){o.score=n;const b=(g&&g.x&&g.x.big)||0;await card(n>b&&b?'Your longest yet!':'Only her shoes are left',`You kept him away for <b>${n} seconds</b>.`+(b?`<br>Your best before was ${b}.`:''),'Finished');UI.score=0;return}
  await card('Only her shoes are left',`You kept him away for <b>${n} seconds</b>.<br>${n<28?'You need 60. Put big things between him and Zadie!':'You need 60. There are two swans now, so block <b>both</b> sides!'}<br>Anything he rubs out comes back. Use it again!`,'Try again');again=1;continue}
 clk.textContent='FOUR O\'CLOCK';snd('ding');job('');P[2].sfx('PRINTED!',165,50);await wait(900);await light(2);face(z,'gap');await say(z,'Printed! You cannot rub out PAPER.');P[2].hush();const s=sw[0];await light(s.i);await say(s,'So I am in this comic for ever?');P[s.i].hush();await say(s,'...do I look all right?');await light(null);BOOK.push('rubber');UI.score=0;await card('Four o’clock!',`He rubbed out <b>${rubbed} things</b> and never got to Zadie.<br>Kevin is safe! Now make <b>your own</b> page.`,'Make my own')}}
