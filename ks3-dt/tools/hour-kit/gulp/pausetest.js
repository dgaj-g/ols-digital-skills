/* Pause must stop the game's clock and her go; reload must bring her back to the same part with everything kept */
const p=require('puppeteer'),L=require('./lesson.js');(async()=>{const s=await L.serve(),u='http://localhost:'+s.address().port+'/hour.html?speed=1&f=';
const b=await p.launch({headless:'shell',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}),g=await b.newPage();let bad=0;const say=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(x!=null?'  '+JSON.stringify(x):''));if(!ok)bad=1;};
g.on('pageerror',e=>say('page error '+e.message.slice(0,150),false));await g.setViewport({width:1366,height:520});const sl=m=>new Promise(r=>setTimeout(r,m));
const clickT=async t=>g.evaluate(t=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent!==null&&b.textContent.trim()===t);if(b)b.click();return!!b;},t);
const game=async()=>{for(let i=0;i<100;i++){for(const f of g.frames())if(/game\.html/.test(f.url())&&await f.evaluate(()=>!!(window.READY&&S.st)).catch(()=>0))return f;await sl(100);}};
await g.goto(u+'new,at_chase');await sl(800);await clickT('Carry on');let f=await game();await sl(2500);
const st=()=>f.evaluate(()=>[S.t,CK?CK.left:null]);const a0=await st();await sl(600);const a1=await st();say('clock runs in play',a1[0]>a0[0],[a0,a1]);
say('Pause button there',await clickT('Pause'));await sl(300);const a=await st();await sl(1500);const c=await st();say('nothing moves on Pause',Math.abs(c[0]-a[0])<.05,[a,c]);await g.screenshot({path:require('path').join(process.env.SHOTS||(process.env.SHOTS=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'gulp-shots-'))),'pause.png')});
say('Carry on there',await clickT('Carry on'));await sl(700);const d=await st();say('moves again',d[0]>c[0]+.3,[c,d]);
/* reload in the middle, with real saved work */
await g.evaluate(()=>{const s=App.st();s.g={name:'Zuzu',look:{skin:1,body:1,hair:0,hc:1,eyes:1,top:2,extra:1,bits:[]},took:31,saved:2,star:{spit:3},film:{}};s.x={climb:44};s.scr='chase';Shell.save();App.flush();});await sl(1800);
await g.goto(u.replace('&f=',''));await sl(800);say('welcome back shown',await clickT('Carry on'));f=await game();await sl(1500);
const r=await f.evaluate(()=>[S.st,S.name,S.took,S.star&&S.star.spit]);say('same part, same star',r[0]==='chase'&&r[1]==='Zuzu'&&r[2]>=31&&r[3]===3,r);say('best kept',await g.evaluate(()=>App.st().x.climb===44));
/* the game file lost on its first load */
await g.setRequestInterception(true);let n=0;g.on('request',q=>{if(/clay\.js/.test(q.url())&&n++<1)q.abort();else q.continue();});await g.setCacheEnabled(false);await g.goto(u+'new');await sl(6000);f=await game();say('a lost game file is fetched again',!!f&&n>1,n);
await b.close();s.close();process.exit(bad);})();
