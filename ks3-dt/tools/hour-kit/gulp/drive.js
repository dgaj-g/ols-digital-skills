/* Plays ONE part of the Lesson 12 hour with a real mouse, inside whatever page holds it (the platform's own window, or the lesson page alone).
   const D = require('./drive.js'); await D.part(page, hourFrame, { mode: 'help' | 'lose', until, cap })
   mode help: she reads the help and does what it says. mode lose: she loses the first go, then plays on.
   until(gameFrame, hourFrame, part): called on every turn; answer true to stop there. Returns {scr: where she is now, size, lost, lines, helps}. */
const sl=ms=>new Promise(r=>setTimeout(r,ms));
exports.game=async hour=>{for(const f of hour.childFrames())if(/game\.html/.test(f.url())&&await f.evaluate(()=>!!(window.READY&&S.st)).catch(()=>0))return f;return null;};
const gone=f=>{try{return typeof f.isDetached==='function'?f.isDetached():!!f.detached;}catch(e){return true;}};
exports.part=async(g,hour,o={})=>{try{return await part(g,hour,o);}catch(e){await sl(600);if(gone(hour))return {scr:'gone',lines:[]};throw e;}};
const part=async(g,hour,o={})=>{const mode=o.mode||'help',game=()=>exports.game(hour);let fr=null;
 const at=await hour.evaluate(()=>App.info().scr);if(!/^[a-z]/.test(at)||at==='x-menu'||/^e-/.test(at))return {scr:at};
let ended=0,dn=0,W_=0,N_=0,DR=0,CL=0,seen='',n=0,lost=0,same=0,lk='',lines=[],helps=0,t0=Date.now();const LOSE=mode==='lose';
const off=async()=>{const e=await fr.frameElement(),o=await e.boundingBox();return[o.x,o.y];};const plus=async c=>{if(!c)return c;const o=await off();return[c[0]+o[0],c[1]+o[1]];};const to=async(x,y)=>{const r=await fr.evaluate(()=>{const r=$('s').getBoundingClientRect();return[r.left,r.top,K];});const o=await off();return[o[0]+r[0]+x*r[2],o[1]+r[1]+y*r[2]];};
const drag=async(a,c)=>{a=await to(...a);c=await to(...c);await g.mouse.move(...a);await g.mouse.down();for(let i=1;i<=6;i++)await g.mouse.move(a[0]+(c[0]-a[0])*i/6,a[1]+(c[1]-a[1])*i/6);await g.mouse.up();};
while(Date.now()-t0<(o.cap||400000)){if(gone(hour))return {scr:'gone',lost,lines,helps};fr=await game();if(!fr){await sl(150);continue;}
 if(o.until&&await o.until(fr,hour,at))return {scr:at,lost};
 const s=await fr.evaluate(()=>{const j=$('job').innerText,v=e=>e.getBoundingClientRect().width>0;return{st:S.st,j,snap:v($('snap')),rows:[...$('row').children].map(e=>e.innerText||e.placeholder),play:!!(S.play&&act),hb:!!S.hb,walk:!!(S.st==='sneak'&&act&&S.sn&&$('row').children.length>3),mode:S.sn&&S.sn().mode,run:!!(S.st==='chase'&&act&&S.ch),pick:!!S.pick,help:!!HELP,ck:CK?Math.round(CK.left):null};});
 const inf=await hour.evaluate(()=>[App.info().scr,App.packSize()]).catch(()=>['',0]);if(await hour.evaluate(()=>App.veil())){await hour.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/Carry on/.test(b.textContent));b&&b.click();});await sl(200);continue;}if(inf[0]!==at)return {scr:inf[0],size:inf[1],lost,lines,helps};if(s.st!==at.replace('x-','')){await sl(40);continue;}
 const key=s.j+s.rows;if(key!==seen){seen=key;n++;lines.push((s.ck!=null?'['+s.ck+'s] ':'')+s.j.replace(/\n/g,' / ')+(s.rows.length?'  <'+s.rows.join('|')+'>':''));await fr.evaluate(()=>{$('fl').style.transition='none';$('fl').style.opacity=0;});
  if(s.rows.length===1&&/again|another|Carry|higher|Call them/i.test(s.rows[0]))lost++;W_+=key.split(/\s+/).length;N_++;}
 const bad=LOSE&&!lost;
 if(s.play&&LOSE){if(!bad)await fr.evaluate(()=>S.play&&S.play(1));else if(at==='inside'||at==='show'||at==='scene')await fr.evaluate(()=>S.play&&S.play(0));await sl(40);continue;}
 if(s.hb){const c=await plus(await fr.evaluate(()=>{const l=$('row').lastChild;if(!l)return null;const r=l.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];}));if(!c){await sl(30);continue;}await g.mouse.move(...c);await g.mouse.down();for(let q=0;q<200;q++){const t=await fr.evaluate(()=>{const f=HELP&&HELP();return S.hb?(f&&f.t)||'':'x';});if(/let go/i.test(t)||t==='x')break;await sl(25);}await g.mouse.up();await sl(60);continue;}
 if(s.walk){same=0;const c=await plus(await fr.evaluate(()=>{const l=$('row').lastChild;if(!l)return null;const r=l.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];}));if(!c){await sl(30);continue;}await g.mouse.move(...c);const wd=bad||s.mode==='sleep';if(wd&&!dn){await g.mouse.down();dn=1;}else if(!wd&&dn){await g.mouse.up();dn=0;}await sl(25);continue;}
 if(dn){await g.mouse.up();dn=0;}
 if(s.run){if(!bad)await fr.evaluate(()=>{const q=S.ch(),o=q.obs.find(o=>o.x>q.d-.6);if(o){const d=o.x-q.d;S.go(o.k!=='ruler'&&d<2.1&&d>1,o.k==='ruler'&&d<1.4);}});await sl(16);continue;}
 if(bad&&s.snap){if(at==='drop'){const o=await fr.evaluate(()=>S.obj());await drag(o,[o[0],o[1]+25]);}
   if(at==='laugh'){const o=await fr.evaluate(()=>pose?PX(...pts(pose.p).a):null);if(!o){await sl(60);continue;}await drag(o,[o[0]-50,o[1]-50]);}
   await fr.click('#snap');await sl(90);continue;}
 if(bad&&s.pick){await sl(200);continue;}
 if(!s.help){await sl(60);continue;}
 await fr.click('#help');helps++;const h=await fr.evaluate(()=>{const t=$('tip').innerText,r=$('ring').style,on=r.display==='block';return{t,on,ring:on?[parseFloat(r.left)+parseFloat(r.width)/2,parseFloat(r.top)+parseFloat(r.height)/2]:null,hint:S.hint&&S.hint.till>S.t?PX(...S.hint.to):null,obj:$('snap').style.display==='block'&&act&&S.obj?S.obj():null,inp:!!document.querySelector('#row input'),took:S.took||0};});
 if(/^(Not yet|Wait|Watch|Nothing to|Get ready|Good jump)/.test(h.t)){await sl(15);continue;}
 const k=s.j+h.t+(h.ring||'')+h.took;same=k===lk?same+1:0;lk=k;if(same>6){lines.push('STUCK on help: '+h.t+' @ '+h.ring);break;}
 if(!h.on){lines.push('no ring: '+h.t);await sl(300);continue;}
 if(h.hint)DR++,await drag(h.ring,h.hint);else if(h.obj&&!/Take the picture/i.test(h.t))DR++,await drag(h.obj,h.ring);else{let c=await to(...h.ring);if(s.rows.length>1&&!s.snap){const q=await plus(await fr.evaluate(()=>{const f=[...$('row').children].filter(e=>e.tagName==='BUTTON'),x=(f.find(e=>e.dataset.h)||f.find(e=>e.className==='g')||f[0]);if(!x)return null;const r=x.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];}));if(q&&/Which|How fast|again/.test(s.j+s.rows))c=q;}CL++;await g.mouse.click(...c);if(h.inp){await g.keyboard.type('Zuzu');await g.keyboard.press('Enter');}}
 await sl(40);}
return {scr:at,stuck:1,lost,lines,helps};};
