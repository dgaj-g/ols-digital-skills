/* Plays ONE part of the Lesson 13 hour with a real mouse, inside whatever page holds it (the platform's own window, or the lesson page alone).
   const D = require('./drive.js'); await D.part(page, hourFrame, { mode: 'help' | 'lose', until, cap })
   mode help: she reads the help and does what it says. mode lose: she sits still until she loses once, then plays on.
   until(gameFrame, hourFrame, part): called on every turn; answer true to stop there. Returns {scr: where she is now, lost, lines, helps}.
   Where a help card names a skill (timing, dodging), the hands come from the part's own robot; every other step is done from the card alone. */
const sl=ms=>new Promise(r=>setTimeout(r,ms));
exports.ARGS=['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'];
exports.game=async hour=>{for(const f of hour.childFrames())if(/game\.html/.test(f.url())&&await f.evaluate(()=>!!(window.READY&&S.st)).catch(()=>0))return f;return null;};
const gone=f=>{try{return typeof f.isDetached==='function'?f.isDetached():!!f.detached;}catch(e){return true;}};
exports.part=async(g,hour,o={})=>{try{return await part(g,hour,o);}catch(e){await sl(600);if(gone(hour))return{scr:'gone',lines:[],lost:0,helps:0};throw e;}};
const part=async(g,hour,o)=>{const at=await hour.evaluate(()=>App.info().scr);if(at==='x-menu'||/^e-/.test(at))return{scr:at};
 const lines=[],t0=Date.now();let lost=0,helps=0,same=0,lk='',seen='',wasLost=0,fr;
 while(Date.now()-t0<(o.cap||400000)){if(gone(hour))return{scr:'gone',lost,lines,helps};
  const now=await hour.evaluate(()=>{if(App.veil()){const b=[...document.querySelectorAll('.veil button,#veilBtn')].find(b=>b.offsetParent);if(b)b.click();}return App.info().scr;});if(now!==at)return{scr:now,lost,lines,helps};
  fr=await exports.game(hour);if(!fr){await sl(150);continue;}
  if(o.until&&await o.until(fr,hour,at))return{scr:at,lost,lines,helps};
  const s=await fr.evaluate(()=>{const v=e=>e&&e.offsetParent&&getComputedStyle(e).display!=='none',q=[...$('row').children].filter(v);return{st:S.st,job:$('job').innerText.trim(),row:q.map(e=>e.innerText||e.placeholder||''),inp:!!$('row').querySelector('input'),btn:!!v($('help')),ck:typeof CK!=='undefined'&&CK?Math.round(CK.left):null};}).catch(()=>null);
  if(!s){await sl(100);continue;}if(!s.job&&!s.row.length){await sl(60);continue;}
  const key=s.job+'|'+s.row;if(key!==seen){seen=key;lines.push((s.ck!=null?'['+s.ck+'s] ':'')+s.job.replace(/\s*\n\s*/g,' / ').slice(0,160)+(s.row.length?' <'+s.row.join('|')+'>':''));}
  const L=s.row.length&&/again|Fix my trailer|Fix my poster|Send him back|Take it back|Wake him up|Hang on/i.test(s.row.join())&&!/^Next/.test(s.row[0]);if(L&&!wasLost)lost++;wasLost=L;
  const sit=o.mode==='lose'&&!lost;if(sit&&!s.row.length){await sl(100);continue;}
  const off=await(async()=>{const b=await(await fr.frameElement()).boundingBox();return[b.x,b.y];})();
  if(s.inp){const c=await fr.evaluate(()=>{const r=$('row').querySelector('input').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];});await g.mouse.click(c[0]+off[0],c[1]+off[1]);await g.keyboard.type('Best night ever');await g.keyboard.press('Enter');await sl(200);continue;}
  if(s.btn&&!sit){const c=await fr.evaluate(()=>{const r=$('help').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,$('tip').offsetParent?1:0];}).catch(()=>null);if(c&&!c[2]&&(helps<6||Math.random()<.12)){await g.mouse.click(c[0]+off[0],c[1]+off[1]);}}
  const h=await fr.evaluate(()=>{const h=typeof HELP==='function'?HELP():HELP&&HELP(),bx=$('s').getBoundingClientRect(),T=$('tip'),shown=!!T.offsetParent;let ring=null;if(h&&h.el&&h.el.getBoundingClientRect){const r=h.el.getBoundingClientRect();ring=[r.left+r.width/2,r.top+r.height/2,r.width];}else if(h&&h.at)ring=[bx.left+h.at[0]*K,bx.top+h.at[1]*K,(h.at[2]||34)*2*K];const said=T.innerText.trim();if(shown)hide();return{t:h?h.t:'',ring,shown,said};}).catch(()=>null);
  if(!h){await sl(60);continue;}if(h.shown){helps++;if(!h.said)lines.push('no ring: help opened with nothing in it at '+s.job.slice(0,60));}
  const click=async r=>g.mouse.click(r[0]+off[0],r[1]+off[1]);
  if(s.row.length){const q=h.ring&&h.ring[2]>4?h.ring:await fr.evaluate(()=>{const e=$('row').querySelector('button.g')||$('row').querySelector('button'),r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width];}).catch(()=>null);if(q)await click(q);await sl(250);continue;}
  const t=h.t;if(!t){await sl(100);continue;}
  const skill=()=>fr.evaluate(()=>{if(act&&act.auto)act.auto();else if(S.auto)S.auto();}).catch(()=>0);
  if(/^Hold the Space bar|^Keep holding|arrow keys|Run out of it|Jump over|block sits on the white line|One of yours is in this row|bars at the bottom/.test(t)){await skill();await sl(50);continue;}
  if(/^(Wait|Watch|Get ready|Good\.|You need|This one is new|All four|Remember|More|People are)/.test(t)){await sl(50);continue;}
  const kk=t+(h.ring||'')+s.job;same=kk===lk?same+1:0;lk=kk;if(same>(/any way you like/.test(t)?400:60)){lines.push('STUCK on help: '+t);return{scr:at,stuck:1,lost,lines,helps};}
  const m=t.match(/Press ([A-Z0-9])\b/);if(m){await fr.evaluate(()=>window.focus());await g.keyboard.press(/\d/.test(m[1])?'Digit'+m[1]:'Key'+m[1]);await sl(300);continue;}
  if(/Press Space/.test(t)){await fr.evaluate(()=>window.focus());await g.keyboard.press('Space');await sl(200);continue;}
  if(h.ring){const x=h.ring[0]+off[0],y=h.ring[1]+off[1];
   if(/drag down through/.test(t)){await g.mouse.move(x,y-60);await g.mouse.down();for(let i=1;i<=3;i++)await g.mouse.move(x,y-60+i*40);await g.mouse.up();await sl(60);continue;}
   if(/Hold the mouse|Slice it/.test(t)){await g.mouse.move(x-75,y-25);await g.mouse.down();for(let i=1;i<=4;i++)await g.mouse.move(x-75+i*37,y-25+i*12);await g.mouse.up();await sl(60);continue;}
   await click(h.ring);await sl(130);continue;}
  await skill();await sl(150);}
 lines.push('STUCK: out of time');return{scr:at,stuck:1,lost,lines,helps};};
