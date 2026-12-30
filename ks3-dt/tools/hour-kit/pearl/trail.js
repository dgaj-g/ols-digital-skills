/* node tools/trail.js <outdir> [W] [H]: a real mouse uses every trailer control on the second film (Spring). Prints what each control did. */
const p=require('puppeteer'),fs=require('fs');const[,,out,W='1366',H='379']=process.argv;fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await p.launch({headless:'shell',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});try{const g=await b.newPage(),er=[];g.on('pageerror',e=>er.push(e.message));await g.setViewport({width:+W,height:+H});await g.goto('http://localhost:8173/game.html?one=1&at=trailer&speed=1');
const sl=m=>new Promise(r=>setTimeout(r,m));let n=0;const shot=async t=>g.screenshot({path:out+'/'+String(++n).padStart(2,'0')+'_'+t+'.png'});
const find=(re,all)=>g.evaluate((re,all)=>{const q=[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&new RegExp(re).test(e.textContent.trim()));return q.map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width,r.height];});},re,all);
const click=async(re,ms=300)=>{for(let i=0;i<60;i++){const q=await find(re);if(q.length){await g.mouse.click(q[0][0],q[0][1]);await sl(ms);return 1;}await sl(200);}console.log('NOT FOUND',re,'|',(await g.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()).join(' / '))).slice(0,400));return 0;};
const line=()=>g.evaluate(()=>[...document.querySelectorAll('#x .sh')].map(e=>((e.style.background.match(/\/(\w+)\.jpg/)||[])[1])+Math.round(e.getBoundingClientRect().width)).join(' '));
for(let i=0;i<100&&!(await g.evaluate(()=>!!window.READY).catch(()=>0));i++)await sl(200);
await click('^Spring');await sl(500);await shot('aud');console.log('aud',await line());
const q=await g.evaluate(()=>[...document.querySelectorAll('#row button')].map(e=>e.textContent));console.log('choices',JSON.stringify(q).slice(0,300));if(q[0])await click(q[q.length-1].slice(0,8).replace(/[()?.]/g,'.'));await sl(1500);await g.type('#row input','The giant is awake');await click('^Use these');await sl(1200);
const til=async i=>{const r=await g.evaluate(i=>{const e=TL&&TL.els[i];if(!e)return null;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];},i);if(r){await g.mouse.click(...r);await sl(350);}else console.log('no tile',i);};
for(const i of[0,4,5,2,7])await til(i);await shot('five');console.log('five',await line());
global.g=g;console.log('buttons',(await g.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()).join(' / '))).slice(0,600));
if(process.env.MORE)await eval('(async()=>{'+fs.readFileSync(process.env.MORE,'utf8')+'})()');
console.log('errors',er.length,JSON.stringify([...new Set(er)].slice(0,2)));}finally{await b.close();}})();
