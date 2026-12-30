/* the help-only player: does nothing except what "Stuck? Show me" says. node help.js <part> ; env W H SPEED MAX(s real) SHOT=folder */
require('fs').mkdirSync(process.env.SHOTS||require('os').tmpdir()+'/zadie-shots',{recursive:true});const P=require('puppeteer'),fs=require('fs'),AT=process.argv[2],SP=+(process.env.SPEED||3),PORT=8200+Math.floor(Math.random()*500),W=+(process.env.W||1366),HH=+(process.env.H||341),ROOT=[__dirname+'/../build',__dirname+'/../../../platform/assets/zadie'].find(d=>require('fs').existsSync(d))+'/hour';
(async()=>{const srv=require('http').createServer((q,r)=>{const f=ROOT+decodeURIComponent(q.url.split('?')[0]);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':{html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2'}[f.split('.').pop()]||'application/octet-stream'});r.end(b)})}).listen(PORT);
const b=await P.launch({headless:'shell',protocolTimeout:60000,args:['--autoplay-policy=no-user-gesture-required']}),p=await b.newPage();await p.setViewport({width:W,height:HH});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
const raw=ms=>new Promise(r=>setTimeout(r,ms)),E=(f,a)=>p.evaluate(f,a);let sn=0;const shot=async t=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/${AT}_${String(++sn).padStart(2,'0')}.png`})};
await p.goto(`http://localhost:${PORT}/game.html?at=${AT}&one&speed=${SP}`);await raw(700);
const t0=Date.now(),REC=[];REC.errs=errs;let last='',same=0,ok=0,why='time';
while(Date.now()-t0<(+(process.env.MAX||150))*1000){
 const s=await E(()=>({done:window.ALLDONE,on:HELP.on,part:window.PART,err:window.HELPERR,vis:!!document.querySelector('#help').getClientRects().length,d:HELP.on?window.HELPDO:null,ring:document.querySelector('#ring').style.cssText,m:0,say:[...document.querySelectorAll('.bub')].map(e=>e.innerText).join(' / '),rg:!!document.querySelector('#ring').getClientRects().length,job:[...document.querySelectorAll('#job,#card h2,#card p,#card div div')].filter(e=>e.getClientRects().length).map(e=>e.innerText).join(' ').trim().slice(0,300),btn:[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length&&e.id!=='help').map(e=>(e.innerText.trim()||e.title||e.getAttribute('aria-label')||'').replace(/\s+/g,' '))}));
 if(s.done){ok=1;break} if(AT==='big'&&REC.length>40){ok=1;why='';break} if(s.err){console.log('HELPERR',s.err.slice(0,300));why='error';break}
 if(!s.on){if(s.vis)await E(()=>document.querySelector('#help').click());await raw(260);continue}
 if(!s.d){await raw(120);continue}
 const k=s.part+'|'+s.d.tip+'|'+s.d.k;if(k!==last){REC.push({t:Math.round((Date.now()-t0)*SP/1000),part:s.part,tip:s.d.tip,k:s.d.k,say:s.say.slice(0,200),vis:s.vis,ring:s.rg,job:s.job,btn:s.btn});if(process.env.V)console.log(REC[REC.length-1].t,s.d.k,s.d.tip.replace(/<[^>]+>/g,''),'<<',s.say.slice(0,70).replace(/\n/g,' / '));await shot(k)}
 same=k===last?same+1:0;last=k;if(same>(/wait|until/.test(s.d.k)?400:14)){why='stuck: '+k;await shot('stuck');break}
 const d=s.d;const off=async()=>{};
 if(d.k==='wait'||d.k==='until'){const ed=await E(()=>!!document.querySelector('#help.ed'));if(!ed){await E(()=>HELP.shut());if(d.k==='until'){for(let i=0;i<900;i++){const m=await E(()=>window.DRV&&DRV.m);if(m<=d.m||!await E(()=>!!document.querySelector('.snap')))break;await raw(15)}await p.keyboard.press('Space')}}await raw(d.k==='wait'?700:200);continue}
 if(d.k==='click'){await p.mouse.click(d.x,d.y)}
 if(d.k==='dbl')await p.mouse.click(d.x,d.y,{clickCount:2});
 if(d.k==='key')await p.keyboard.press(d.key===' '?'Space':d.key);
 if(d.k==='type'){await p.keyboard.down('Meta');await p.keyboard.press('a');await p.keyboard.up('Meta');await E(()=>{const e=document.activeElement;if(e.isContentEditable){const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r)}});await p.keyboard.type(d.text)}
 if(d.k==='drag'){await p.mouse.move(d.x,d.y);await p.mouse.down();for(let i=1;i<=8;i++){await p.mouse.move(d.x+(d.x2-d.x)*i/8,d.y+(d.y2-d.y)*i/8);await raw(12)}await p.mouse.up()}
 if(d.k==='slide')await E(d=>{const r=[...document.querySelectorAll('.sl input')].filter(x=>x.getAttribute('aria-label')===d.label&&x.getClientRects().length)[0];r.value=d.v;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))},d);
 await raw(420)}
await shot('end');if(process.env.EV)console.log("EV",await E(process.env.EV));const out=await E(()=>window.OUTP?JSON.stringify(OUTP).slice(0,200):'');fs.writeFileSync(`${process.env.SHOTS||require('os').tmpdir()+'/zadie-shots'}/${AT}_help_${W}x${HH}.json`,JSON.stringify({part:AT,size:W+'x'+HH,ok:!!ok,why:ok?'':why,errs,states:REC}));
console.log(`${ok&&!errs.length?'PASS':'FAIL'} ${AT} ${W}x${HH} ${ok?'':why} | ${REC.length} steps, ${Math.round((Date.now()-t0)*SP/1000)} s | ${out}`);await b.close();srv.close();process.exit(ok?0:1)})();
