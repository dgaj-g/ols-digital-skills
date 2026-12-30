/* A second player: real mouse and keyboard, and it does only what the help card says.
   node tools/hand.js help|lose|idle <part> [speed] [W] [H]
   help: opens "Stuck? Show me" on every new state and follows it.  lose: sits still until it has lost once, then follows the help.  idle: does nothing; must lose twice.
   Where a card names a skill (timing, dodging), the hands come from the part's own robot; every other step is done from the card alone.
   env REC=<dir> writes what it met; CARDS=<dir> takes a picture of every card; HAND_PORT (else it serves the game itself), MAX(ms). */
const p=require('puppeteer'),fs=require('fs'),path=require('path');const[,,mode,at,SP='2',W='1366',H='379']=process.argv;
(async()=>{const own=process.env.HAND_PORT?null:await require('./lesson.js').serve();const b=await p.launch({headless:'shell',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});try{const g=await b.newPage(),D={part:at,mode,size:W+'x'+H,errs:[],states:[],stop:'',lost:0,clicks:0,keys:0,drags:0,skill:0,noring:[]};
g.on('pageerror',e=>D.errs.push(e.message));g.on('requestfailed',r=>{if(!/webm/.test(r.url()))D.errs.push('LOST '+r.url().slice(-40));});await g.setViewport({width:+W,height:+H});
await g.goto('http://localhost:'+(own?own.address().port+'/hour':process.env.HAND_PORT)+'/game.html?one=1&at='+at+'&speed='+SP);await g.waitForFunction('window.READY',{timeout:30000});
const sl=m=>new Promise(r=>setTimeout(r,m)),seen={},t0=Date.now();let down=0,same=0,lk='',nr=0;for(const d of[process.env.REC,process.env.CARDS])if(d)fs.mkdirSync(d,{recursive:true});
const look=()=>g.evaluate(()=>{const v=e=>e&&e.offsetParent&&getComputedStyle(e).display!=='none',j=$('job'),sm=j.querySelector('small'),q=[...$('row').children].filter(v),h=HELP&&HELP(),bx=$('s').getBoundingClientRect();let ring=null;if(h&&h.el&&h.el.getBoundingClientRect){const r=h.el.getBoundingClientRect();ring=[r.left+r.width/2,r.top+r.height/2,r.width];}else if(h&&h.at)ring=[bx.left+h.at[0]*K,bx.top+h.at[1]*K,(h.at[2]||34)*2*K];
 return{st:S.st,t:S.t,job:[...j.childNodes].filter(n=>n!==sm).map(n=>n.textContent).join('').trim(),sub:sm?sm.textContent:'',row:q.map(e=>e.innerText||e.placeholder||''),inp:!!$('row').querySelector('input'),tip:h?h.t:null,ring,run:!!act,clock:typeof CK!=='undefined'&&CK?Math.round(CK.left):null,btn:!!v($('help')),tiles:TL&&TL.els?TL.els.filter(v).length:0};});
const note=async(s,k)=>{if(seen[k])return;seen[k]=1;if(s.btn){await g.click('#help').catch(()=>0);}
 const bad=await g.evaluate(()=>{const bad=[],V=e=>e&&e.offsetParent,box=e=>e.getBoundingClientRect(),out=r=>r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1,hit=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));const T=$('tip'),J=$('job');
  for(const e of document.querySelectorAll('button'))if(V(e)){if(out(box(e)))bad.push('off the screen: '+e.innerText);if(e.scrollWidth>e.clientWidth+2)bad.push('words wider than the button: '+e.innerText);}
  if(V(J)&&J.innerText.trim()&&out(box(J)))bad.push('job card off the screen');
  if(V(T)){if(out(box(T)))bad.push('help off the screen');const R=$('ring');if(R.style.display==='block'&&hit(box(T),box(R))>box(R).width*box(R).height*.3)bad.push('help covers what it points at');}
  const real=V(T)?T.innerText:null;return{bad,real,ring:$('ring').style.display==='block'};});
 D.states.push({job:s.job,sub:s.sub,row:s.row,tip:bad.real,ring:bad.ring,clock:s.clock,btn:s.btn,t:Math.round(s.t),bad:bad.bad});
 if(process.env.CARDS)await g.screenshot({path:path.join(process.env.CARDS,at+'_'+mode+'_'+String(D.states.length).padStart(2,'0')+'.jpg'),type:'jpeg',quality:82}).catch(()=>0);
 await g.evaluate(()=>hide());};
const key=async k=>{D.keys++;await g.keyboard.press(k);};
const skill=async()=>{D.skill++;await g.evaluate(()=>{if(act&&act.auto)act.auto();else if(S.auto)S.auto();});};
while(Date.now()-t0<(+process.env.MAX||70000)){const s=await look().catch(e=>({e:e.message}));if(s.e){D.errs.push(s.e);break;}if(s.st==='end'){D.stop='done';break;}
 if(!s.job&&!s.row.length){await sl(60);continue;}
 await note(s,(s.job+'|'+s.row+'|'+s.tip).replace(/\d+/g,'#'));
 if(s.row.length&&/again|Fix my trailer|Fix my poster|Send him back|Take it back|Wake him up|Hang on/i.test(s.row.join())&&!/^Next/.test(s.row[0])){D.lost++;if(mode==='idle'&&D.lost>1){D.stop='lost twice';break;}}
 const sit=mode==='idle'||(mode==='lose'&&!D.lost);
 if(s.row.length){if(down){await g.keyboard.up('Space');down=0;}
  if(s.inp){await g.click('#row input');await g.keyboard.type('Best night ever');await g.keyboard.press('Enter');D.keys++;await sl(200);continue;}
  const q=s.ring&&s.ring[2]>4?s.ring:await g.evaluate(()=>{const e=$('row').querySelector('button.g')||$('row').querySelector('button'),r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width];}).catch(()=>null);if(q){D.clicks++;await g.mouse.click(q[0],q[1]);}await sl(250);continue;}
 if(sit||!s.tip){await sl(120);continue;}
 const t=s.tip;
 if(/^Hold the Space bar|^Keep holding|arrow keys|Run out of it|Jump over|block sits on the white line|One of yours is in this row|bars at the bottom/.test(t)){await skill();await sl(50);continue;}
 if(/^(Wait|Watch|Get ready|Good\.|You need|This one is new|All four|Remember|More|People are)/.test(t)){await sl(50);continue;}
 const kk=t+(s.ring||'')+s.job;same=kk===lk?same+1:0;lk=kk;if(same>(/any way you like/.test(t)?400:40)){D.stop='STUCK on: '+t;break;}
 const m=t.match(/Press ([A-Z0-9])\b/);if(m){await key(/\d/.test(m[1])?'Digit'+m[1]:'Key'+m[1]);await sl(300);continue;}
 if(/Press Space/.test(t)){await key('Space');await sl(200);continue;}
 if(/drag down through/.test(t)&&s.ring){D.drags++;const[x,y]=s.ring;await g.mouse.move(x,y-60);await g.mouse.down();for(let i=1;i<=3;i++)await g.mouse.move(x,y-60+i*40);await g.mouse.up();await sl(60);continue;}
 if(/Hold the mouse|Slice it/.test(t)&&s.ring){D.drags++;const[x,y]=s.ring;await g.mouse.move(x-75,y-25);await g.mouse.down();for(let i=1;i<=4;i++)await g.mouse.move(x-75+i*37,y-25+i*12);await g.mouse.up();await sl(60);continue;}
 if(s.ring){D.clicks++;await g.mouse.click(s.ring[0],s.ring[1]);await sl(130);continue;}
 if(D.noring.indexOf(t)<0)D.noring.push(t);await skill();await sl(150);}
if(!D.stop)D.stop='TIME';D.secs=Math.round((await g.evaluate(()=>S.t)));D.star=await g.evaluate(()=>S.star);if(process.env.REC)fs.writeFileSync(path.join(process.env.REC,at+'_'+mode+'_'+D.size+'.json'),JSON.stringify(D));
const bad=[...new Set(D.states.flatMap(s=>s.bad))];console.log('==',mode,at,D.stop,D.secs+'s','lost',D.lost,'states',D.states.length,'clicks',D.clicks,'keys',D.keys,'drags',D.drags,'skill',D.skill,JSON.stringify(D.star),bad.length?'BAD '+JSON.stringify(bad.slice(0,5)):'',D.noring.length?'NO RING '+JSON.stringify(D.noring):'','errs',JSON.stringify([...new Set(D.errs)].slice(0,2)));process.exitCode=/STUCK|TIME/.test(D.stop)||D.errs.length||bad.length?1:0;}finally{await b.close();if(own){own.closeAllConnections();own.close();}}})().catch(e=>{console.log('FAIL',at,mode,e.message.slice(0,200));process.exit(1);});
