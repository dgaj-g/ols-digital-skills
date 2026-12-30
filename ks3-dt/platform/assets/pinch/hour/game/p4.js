/* part 4: links. The words on a sign can say anything. The href is where it really goes */
const WANT={tea:['Tea and a bun, please.','I want CAKE.','I could eat a whole pie.','My tummy is rumbling.','Is that fish pie I smell?'],bath:['I smell of fish.','I fell in mud.','Where is the soap?','A seagull got me.','My feet are filthy.'],bed:['I am so sleepy.','Yaaawn.','I need a nap.','Wake me on Tuesday.','My eyes are closing.'],sea:['I am a normal cat. Which way to the safe?','I am a hat doctor.']};
let HINT2=null;
async function signs(o,g,X11){ttl(X11?'Busload!':'This way');deck(-900,900);
 const PL={tea:135,bath:268,bed:401,sea:22},WD={tea:'Cakes',bath:'Bath',bed:'Beds'},CO={tea:'#1f8fa0',bath:'#8b4fb8',bed:'#f6b73c'};['tea','bath','bed'].forEach(k=>{const b=booth(PL[k],'#'+k,CO[k],112);b.dataset.id=k});
 const hole=el('trap','<b>#sea</b>');hole.style.left='-6px';
 const ID=['tea','bath','bed','sea'],O=ID.map(k=>({t:'#'+k,c:'#'+k}));let ok=0,lost=0,cur=-1,live=[],busy=0,stopped=1,goal=12,swap=0,pop=null,calm=0;
 const sb=document.createElement('div');sb.className='sb4';$('#over').append(sb);
 const S=['tea','bath','bed'].map((k,i)=>{const b=document.createElement('button');b.className='sg4';b.id='sg'+i;b.innerHTML='<b></b>';b.style.left=-295+i*112-50+'px';$('#world').append(b);
  const s={i,b,to:k,x:-295+i*112};s.word=w=>{s.w=w;b.firstChild.textContent=w;if(s.t){const l=s.t.d.querySelector('.ln span');l.lastChild.textContent='">'+w+'</a>'}};
  s.t=tag('sg'+i,{sel:'&lt;a',pre:'href="',post:'"&gt;x&lt;/a&gt;',opts:O,v:i,x:-183,y:128,c:CO[k],on:v=>{s.to=ID[v];show()}});s.t.d.hidden=true;s.word(WD[k]);
  b.onpointerenter=()=>{cur=i;show()};b.onfocus=()=>{cur=i;show()};b.onclick=()=>{cur=i;show();send(s);b.blur()};return s});
 const show=()=>{S.forEach(s=>{s.t.d.hidden=s.i!==cur;s.b.classList.toggle('on',s.i===cur)});if(cur<0){sb.hidden=true;return}sb.hidden=false;sb.innerHTML='tuppence.pier/<b>#'+S[cur].to+'</b>';S[cur].t.at()};show();
 const href=(s,k)=>{s.to=k;s.t.set(ID.indexOf(k),1);if(cur===s.i)show()};
 const chips=()=>X11?chip(`Cats in the right place: ${ok}`,`Mistakes: ${lost} of 3`,gold11('rush')):chip(`Cats in the right place: ${ok} of ${goal}`,`Lost cats: ${lost} of 3`);
 const QX=i=>-400-i*82;
 const add=(w,line,k)=>{const p=pup(k||rnd(['tab','blue','pale','cold','cello']),Math.min(V.l-40,QX(live.length)-80),{z:3,h:84,hat:k?2:0});p.w=w;p.line=line||rnd(WANT[w]);p.pt=1;live.push(p);return p};
 const bar=el('pt4','<i></i>');bar.hidden=true;
 let PT=11;TICK=dt=>{live.forEach((p,i)=>{const tx=QX(i);if(p.x<tx-1){p.x=Math.min(tx,p.x+dt*300);p.ph+=dt*10;p.v=0;p.y=Math.abs(Math.sin(p.ph))*4}else p.y=0});const f=live[0];bar.hidden=!f||f.x<QX(0)-2||stopped;
  if(f&&f.x>=QX(0)-2){if(!f.said){f.said=1;f.say(f.line,0)}if(!stopped){f.pt-=dt/PT;bar.style.left=f.x-34+'px';bar.firstChild.style.cssText=`width:${Math.max(0,f.pt)*100}%;background:${f.pt<.3?'#e5432f':'#2f9d5f'}`;if(f.pt<=0){live.shift();lost++;f.say('Too slow! I am off.',1300);snd('mew');shake();f.walk(V.l-60,260).then(()=>f.gone());chips()}}}};
 const send=async s=>{const p=live[0];if(!p||p.x<QX(0)-2)return;live.shift();const id=s.to,sea=id==='sea',tx=PL[id],T=sea?1.04:.956;p.say('');snd('whee');s.b.classList.remove('hit');void s.b.offsetWidth;s.b.classList.add('hit');busy++;
  const good=id===p.w;await p.fly((tx-p.x)/T,430,{spin:480,land:q=>!sea&&q.y<=0&&q.air.vy<0?(q.y=0,'ok'):0});busy--;
  if(good){ok++;snd('in');if(sea){fx('Pinch is OUT!',tx,60,'#e5432f',1500);shake()}else{p.say(rnd(['Purrfect.','Just right!','Aaah.']),900);fx('Yes!',tx,140,'#2f7d4f')}}
  else{lost++;snd(p.w==='sea'?'yowl':'mew');shake();p.say(p.w==='sea'?'Ha! Your hats are MINE!':sea?'I asked for WHAT?':{tea:'This is not cake.',bath:'WATER? No!',bed:'I am not sleepy!'}[id],1400);fx(p.w==='sea'?'Hats stolen!':'Wrong place',tx,140,'#e5432f')}
  chips();p.good=good;p.over=1;setTimeout(()=>p.fade(),1300/HOSTV())};
 /* Pinch pops up behind a sign with a paintbrush. Bonk him in time, or that sign goes somewhere else */
 const paint=async(ms,j,to)=>{const s=S[j===undefined?Math.floor(Math.random()*3):j],p=pup('throw',s.x+34,{z:1,h:80,y:-70});const h=document.createElement('button');h.className='ht4';h.id='pinch';h.style.left=s.x+6+'px';h.innerHTML='<i>🖌</i>';$('#world').append(h);let hit=0;h.onclick=()=>{hit=1};pop={h};
  for(let y=-70;y<16;y+=9){p.y=y;await wait(16)}p.say(rnd(['Heh heh.','Paint, paint...','Nobody will look.']),0);snd('creak');const end=performance.now()+ms;await until(()=>hit||performance.now()>end);h.remove();pop=null;
  if(hit){p.say('OW!',700);snd('bonk');fx('BONK!',s.x,130,'#e5432f');p.e.style.zIndex=8;await p.fly((PL.sea-p.x)/1.01,400,{spin:600});await wait(500);p.gone();return 1}
  const c=ID.filter(k=>k!==s.to);href(s,to||(Math.random()<.5?'sea':rnd(c)));s.b.classList.add('wet');setTimeout(()=>s.b.classList.remove('wet'),500);p.say('All done!',500);for(let y=16;y>-90;y-=9){p.y=y;await wait(16)}p.gone();return 0};
 HINT=()=>{if(pop)return HP.hit(pop.h,'Pinch is painting a new address! Click him.');const p=live[0];if(!p||p.x<QX(0)-2)return HP.wait('Next cat coming.');const w=p.w,want=w==='sea'?'That is Pinch in a hat! Send him to <b>#sea</b>.':`This cat needs the place called <b>#${w}</b>.`;
  let s=S.find(q=>q.to===w)||S.find(q=>q.w===WD[w])||S[2];if(cur!==s.i)return HP.over(s.b,want+' Point at the sign to see where it really goes.');if(s.to!==w)return HP.opt('sg'+s.i,ID.indexOf(w),want+' This sign goes somewhere else. Change it.');return HP.hit(s.b,`It goes to <b>#${w}</b>. Click the sign.`)};
 const clean=()=>{live.forEach(p=>p.gone());live=[];S.forEach((s,i)=>{s.word(WD[ID[i]]);href(s,ID[i])})};
 if(X11){stopped=0;chips();job('A whole busload of cats! Send each one to the right place. It ends after three mistakes.');let n=0,lw='',nx=performance.now()+4000;
  while(lost<3){while(live.length<4){const w=rnd(['tea','bath','bed'].filter(q=>q!==lw));lw=w;add(w)}PT=Math.max(3.4,9.5-ok*.24)*Math.min(1.4,EASE);if(!pop&&performance.now()>nx){n++;paint(Math.max(1300,2300-n*70)).then(()=>nx=performance.now()+Math.max(1500,4200-n*170))}await wait(60)}
  stopped=1;HINT=null;live.forEach(p=>p.gone());live=[];return end11(o,ok,'cats in the right place')}
 /* the first cat: the words lie */
 S[1].word('Bath');href(S[1],'tea');job('These signs are <b>links</b>. Click one, and the cat flies to that place. This cat wants a bath.');const f=add('bath','I smell of fish. Help!');await until(()=>f.x>=QX(0)-2);
 await until(()=>f.over);const wrong=!f.good;ok=lost=0;chips();if(wrong){job('The Bath sign sent the cat to the tea room! <b>Point</b> at the Bath sign to see where it really goes.');const q=add('bath','I STILL smell of fish.','blue');const h0=HINT;HINT=()=>cur!==1?HP.over(S[1].b,'Point at the Bath sign. Look at its address.'):S[1].to!=='bath'?HP.opt('sg1',1,'It goes to <b>#tea</b>. Change it to <b>#bath</b>.'):h0();await until(()=>q.over);HINT=h0;
  while(!q.good&&S[1].to!=='bath'){job('The sign’s address is still wrong. Change it to <b>#bath</b>.');await until(()=>S[1].to==='bath')}}
 else await wait(900);
 for(;;){ok=lost=0;clean();chips();stopped=0;PT=11*EASE;job('Read what each cat wants, then click the right sign. Pinch paints <b>wrong addresses</b> on them. When he pops up, click him!');const L=['tea','bed','bath','tea','bath','bed','bath','tea','bed','tea','bath','sea'];goal=L.length;let n=0,did={};
  await wait(300);
  while(lost<3&&(n<L.length||live.length||busy)){while(n<L.length&&live.length<3){const w=L[n];if(w==='sea'&&(live.length||busy))break;const used=n;add(w,WANT[w][Math.floor(used/3)%WANT[w].length],w==='sea'?'throw':0);if(w==='sea'){job('Is that a guest, or is it Pinch in a hat? If it is Pinch, change a sign to <b>#sea</b> and click it!')}n++}
   const done=ok+lost;PT=Math.max(7,11-done*.4)*EASE;if([1,3,5,8,9].includes(done)&&!did[done]&&!pop&&live.length){did[done]=1;paint((2400-done*60)*Math.min(1.5,EASE),done===1?1:undefined,done===1?'sea':0)}
   if(done===6&&!did.s&&!pop){did.s=1;const w=['Beds','Cakes','Bath'];S.forEach((s,i)=>s.word(w[i]));snd('yowl');shake();job('Pinch swapped the <b>words</b> on the signs! Point at a sign, and read its address.')}await wait(50)}
  if(lost<3)break;stopped=1;HINT2=HINT;live.forEach(p=>p.gone());live=[];await card('Three lost cats','The words on a sign can say anything. Point at it, and read its address.')}
 stopped=1;S.forEach(s=>s.t.d.hidden=true);snd('win');o.p4=ok-lost;job('A link’s words can say <b>anything</b>. Its address, the <b>href</b>, is where you really go. Look before you click!');HINT=null;const q=pup('kit',-400,{h:70,z:4});q.say('Now I want a nap too.',0);await go('Fix the next bit')}
