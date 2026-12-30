/* the whole hour in the real page (hour.html), start to thank-you screen, by the help alone. node hour.js [from] ; env W H SPEED MAX SHOT V ; extras once each */
require('fs').mkdirSync(process.env.SHOTS||require('os').tmpdir()+'/pier-shots',{recursive:true});const P=require('puppeteer'),fs=require('fs'),AT=process.argv[2]||'ride',SP=+(process.env.SPEED||3),PORT=8200+Math.floor(Math.random()*500),W=+(process.env.W||1366),HH=+(process.env.H||379),ROOT=[__dirname+'/../build',__dirname+'/../../../platform/assets/pinch'].find(d=>require('fs').existsSync(d));
(async()=>{const srv=require('http').createServer((q,r)=>{const f=ROOT+decodeURIComponent(q.url.split('?')[0]);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':{html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',jpg:'image/jpeg',woff2:'font/woff2'}[f.split('.').pop()]||'application/octet-stream'});r.end(b)})}).listen(PORT);
const b=await P.launch({headless:'shell',protocolTimeout:60000,args:['--autoplay-policy=no-user-gesture-required']}),p=await b.newPage();await p.setViewport({width:W,height:HH});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
const raw=ms=>new Promise(r=>setTimeout(r,ms)),GF=()=>p.frames().find(f=>/game\.html/.test(f.url())),E=(f,a)=>GF().evaluate(f,a),OY=()=>p.evaluate(()=>document.getElementById('game').getBoundingClientRect().top);let sn=0;const shot=async t=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/${AT}_${String(++sn).padStart(2,'0')}.png`})};
await p.goto(`http://localhost:${PORT}/hour.html?speed=${SP}&f=new${AT==='ride'?'':',at_'+AT}`);await raw(700);
const t0=Date.now(),REC=[];let XC='',XT=0,maxP=0,cur='',seen=new Set(),last='',same=0,ok=0,why='time';
while(Date.now()-t0<(+(process.env.MAX||900))*1000){
 const inf=await p.evaluate(()=>{const v=document.getElementById('veil');if(!v.hidden){const b=document.getElementById('veilBtn');b.click()}return{i:App.info(),pack:App.packSize(),x:App.st().x}});maxP=Math.max(maxP,inf.pack);const scr=inf.i.scr;
 if(scr!==cur){const t=Math.round((Date.now()-t0)*SP/1000);console.log('==',scr,'at',t+'s','pack',inf.pack);cur=scr;last='';same=0;await raw(500);await shot(scr);continue}
 if(!GF()||!await p.evaluate(()=>document.body.classList.contains('gaming'))){
  if(scr==='x-menu'){const nx=['boats','copy','dark','boards','rush','gold'].find(k=>!seen.has(k));if(nx){seen.add(nx);await p.click(`[data-act="open"][data-arg="${nx}"]`)}else await p.evaluate(()=>document.getElementById('endBtn').click());await raw(400);continue}
  if(scr==='e-done'){ok=1;break}
  const a=await p.evaluate(()=>{const l=App.auto();const e=l.length&&document.querySelector(l[0]);if(e)e.click();return l[0]||''});await raw(250);if(!a&&++same>30){why='stuck '+scr;break}continue}
 const s=await E(()=>({ed:!!document.querySelector('#help.ed'),done:window.ALLDONE,on:HELP.on,part:window.PART,err:window.HELPERR||((document.body.innerText.match(/.{0,20}(?:undefined|\bNaN\b|\[object).{0,20}/)||[''])[0]),vis:!!document.querySelector('#help').getClientRects().length,d:HELP.on?window.HELPDO:null,ring:document.querySelector('#ring').style.cssText,m:0,say:[...document.querySelectorAll('.bub')].map(e=>e.innerText).join(' / ')}));
 if(s.err){console.log('HELPERR',s.err.slice(0,300));why='error';break}
 if(cur!==XC){XC=cur;XT=Date.now()}if(/^x-(boards|rush)$/.test(cur)&&(Date.now()-XT)*SP>90000){/* these two get faster until she misses: after a minute and a half the player stops helping */if(s.on)await E(()=>HELP.shut());await p.mouse.move(4,4);await E(()=>{const g=document.querySelector('#go');if(g&&g.getClientRects().length)g.click()});await raw(400);continue}
 if(!s.on){if(s.vis)await E(()=>document.querySelector('#help').click());await raw(260);continue}
 if(!s.d){await raw(120);continue}
 const k=s.part+'|'+s.d.tip+'|'+s.d.k;if(k!==last){REC.push({scr:cur,ed:s.ed,n:(s.d.text||'').length,t:Math.round((Date.now()-t0)*SP/1000),part:s.part,tip:s.d.tip,k:s.d.k,say:s.say.slice(0,400)});if(process.env.V)console.log(REC[REC.length-1].t,s.d.k,s.d.tip.replace(/<[^>]+>/g,''),'<<',s.say.slice(0,70).replace(/\n/g,' / '));await shot(k)}
 same=k===last?same+1:0;last=k;if(same>(/wait|until/.test(s.d.k)?400:45)){why='stuck: '+k;console.log('FOCUS',await p.evaluate(()=>document.activeElement.id+' '+document.hasFocus()),await E(()=>document.activeElement.className+document.activeElement.tagName+' '+document.hasFocus()));await shot('stuck');break}
 const d=s.d,oy=await OY();for(const k of['y','y2'])if(d[k]!=null)d[k]+=oy;
 if(d.k==='wait'&&(s.part==='toms'||s.part==='ghost')){await raw(40);continue}/* she keeps the help open and waits for it to say Now */
 if(d.k==='wait'||d.k==='until'){const ed=await E(()=>!!document.querySelector('#help.ed'));if(!ed){await E(()=>HELP.shut());if(d.k==='until'){for(let i=0;i<900;i++){const m=await E(()=>window.DRV&&DRV.m);if(m<=d.m||!await E(()=>!!document.querySelector('.snap')))break;await raw(15)}await p.keyboard.press('Space')}}await raw(d.k==='wait'?700:200);continue}
 if(d.k==='hover')await p.mouse.move(d.x,d.y,{steps:4});if(d.k==='click'){await p.mouse.click(d.x,d.y)}
 if(d.k==='dbl')await p.mouse.click(d.x,d.y,{clickCount:2});
 if(d.k==='key')await p.keyboard.press(d.key===' '?'Space':d.key);
 if(d.k==='type'){if(d.x!=null)await p.mouse.click(d.x,d.y);await p.keyboard.down('Meta');await p.keyboard.press('a');await p.keyboard.up('Meta');await E(()=>{const e=document.activeElement;if(e.select)e.select();if(e.isContentEditable){const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r)}});await p.keyboard.type(d.text)}
 if(d.k==='drag'){await p.mouse.move(d.x,d.y);await p.mouse.down();for(let i=1;i<=8;i++){await p.mouse.move(d.x+(d.x2-d.x)*i/8,d.y+(d.y2-d.y)*i/8);await raw(12)}await p.mouse.up()}
 if(d.k==='slide')await E(d=>{const r=[...document.querySelectorAll('.sl input')].filter(x=>x.getAttribute('aria-label')===d.label&&x.getClientRects().length)[0];r.value=d.v;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))},d);
 await raw(420)}
await shot('end');if(process.env.EV)console.log("EV",await E(process.env.EV));const out='pack '+maxP;fs.writeFileSync(`${process.env.SHOTS||require('os').tmpdir()+'/pier-shots'}/${AT}_hour_${W}x${HH}.json`,JSON.stringify(REC));
console.log(`${ok&&!errs.length?'PASS':'FAIL'} ${AT} ${W}x${HH} ${ok?'':why} | ${REC.length} steps, ${Math.round((Date.now()-t0)*SP/1000)} s | ${out}`);await b.close();srv.close();process.exit(ok?0:1)})();
