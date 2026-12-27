// a pupil who only clicks the way-on buttons and never plays: node ../tools/idle.js [parts,..]   (run from hour/)
// each timed part must end in a loss (its way-on button leads back into the same part), and never move her on
const pp=require('puppeteer');(async()=>{
const parts=(process.argv[2]||'start,hunt,cut,chase,club,x-lid,x-cutting,x-corridor,x-tin,x-flat,x-plates,x-bus,x-bell,x-hide,x-knight,x-flick').split(','),SEC=+(process.env.SEC||150);
const b=await pp.launch({headless:'shell'});
async function one(part){const p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.setViewport({width:1366,height:379});await p.goto('file://'+process.cwd()+'/game.html?part='+part);
 const log=[],t0=Date.now();let last='';while((Date.now()-t0)/1000<SEC){const r=await p.evaluate(()=>{const t=q=>{const e=document.querySelector(q);return e&&e.offsetParent!==null?e.innerText.replace(/\s+/g,' ').trim():'';};const bs=[...document.querySelectorAll('#row button')].filter(e=>e.offsetParent!==null&&!e.disabled);return {j:t('#job'),b:bs.map(e=>e.innerText.trim())};});
  if(r.b.length){const k=r.j+' ['+r.b.join(' / ')+']';if(k!==last){last=k;log.push(((Date.now()-t0)/1000).toFixed(0)+'s '+k);}await new Promise(z=>setTimeout(z,900));await p.evaluate(()=>{const e=[...document.querySelectorAll('#row button')].filter(e=>e.offsetParent!==null&&!e.disabled)[0];if(e)e.click();});}
  await new Promise(z=>setTimeout(z,300));}
 await p.close();return part+(err.length?' ERRORS '+err[0]:'')+'\n   '+log.slice(-9).map(s=>s.slice(0,170)).join('\n   ');}
for(let i=0;i<parts.length;i+=8)console.log((await Promise.all(parts.slice(i,i+8).map(one))).join('\n'));await b.close();})();
