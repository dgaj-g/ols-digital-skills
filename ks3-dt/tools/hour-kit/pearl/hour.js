/* node tools/hour.js [speed] [shots dir] [W] [H] [start part]: plays the whole hour in the real page, first part to the thank-you screen.
   Prints game minutes for each part, errors, saved size. MAX= limit in ms. */
const p=require('puppeteer'),fs=require('fs');const[,,SP='2',OUT='',W='1366',H='520',AT='start']=process.argv;
(async()=>{const b=await p.launch({headless:'shell',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});try{
const g=await b.newPage(),er=[];g.on('pageerror',e=>er.push(e.message.slice(0,160)));g.on('requestfailed',r=>{if(!/webm/.test(r.url()))er.push('LOST '+r.url().slice(-50));});g.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))er.push(r.status()+' '+r.url().slice(-50));});
await g.setViewport({width:+W,height:+H});await g.goto('http://localhost:'+(process.env.PORT||8174)+'/hour.html?speed='+SP+'&f=new'+(AT==='start'?'':',at_'+AT));
const t0=Date.now(),sl=m=>new Promise(r=>setTimeout(r,m));let cur='',base=0,total=0,n=0,last='',same=0,maxPack=0;const seen=[];if(OUT)fs.mkdirSync(OUT,{recursive:true});
while(Date.now()-t0<(+process.env.MAX||400000)){
 const inf=await g.evaluate(()=>{const v=e=>e&&e.offsetParent!==null;const i=App.info();const w=[...document.querySelectorAll('.veil button,#welcome button')].find(v);if(w)w.click();return{scr:i.scr,part:i.part||i.id||'',pack:App.packSize(),txt:document.body.innerText.slice(0,160).replace(/\n+/g,' | ')};}).catch(e=>({e:e.message}));
 if(inf.e){er.push('INFO '+inf.e);await sl(300);continue;}maxPack=Math.max(maxPack,inf.pack||0);
 const f=g.frames().find(f=>/game\.html/.test(f.url()));let r={};if(f)r=await f.evaluate(()=>{if(!window.READY)return{};const q=document.querySelector('#row button.g'),inp=document.querySelector('#row input');if(inp&&!inp.value)inp.value='Best night ever';let c='';if(q){c=q.textContent;q.click();}if(window.S&&S.auto)S.auto();return{t:S.t,st:S.st,c,j:document.getElementById('job').textContent.slice(0,90)};}).catch(()=>({}));
 const key=inf.scr+'/'+(r.st||'');if(key!==cur){if(cur)console.log(cur.padEnd(24),((r.t||0)-base>0?Math.round((r.t||0)-base):'-')+'s','at',Math.round((Date.now()-t0)/1000)+'s');cur=key;base=r.t||0;seen.push(key);if(OUT)await g.screenshot({path:OUT+'/s'+String(seen.length).padStart(2,'0')+'.png'});}
 const sig=key+(r.j||'')+Math.round(r.t||0);if(sig===last){if(++same>120){console.log('STUCK',key,inf.txt);if(OUT)await g.screenshot({path:OUT+'/stuck.png'});break;}}else same=0;last=sig;
 if(/^x-menu/.test(inf.scr)){console.log('MENU reached');if(OUT)await g.screenshot({path:OUT+'/menu.png'});break;}
 await sl(80);}
console.log('screens',seen.length,'pack',maxPack,'errors',er.length,JSON.stringify([...new Set(er)].slice(0,4)));}finally{await b.close();}})();
