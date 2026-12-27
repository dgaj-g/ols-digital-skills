// NODE_PATH=$(npm root -g) node ks3-dt/tools/hour-kit/packet/page-gate.js [picture folder] : the lesson page inside a parent frame, the way the platform holds it.
// Checks saving, reload in mid part, best scores, the End button over a game, and thirteen sizes. The games themselves are walked by recwalks.sh.
const http=require('http'),fs=require('fs'),path=require('path'),P=require('puppeteer'),dir=path.join(__dirname,'..','..','..','platform','assets','packet'),pics=process.argv[2];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf'},zz=ms=>new Promise(r=>setTimeout(r,ms));
const PARENT='<!doctype html><body style="margin:0"><iframe id="L" style="border:0;width:100vw;height:100vh;display:block" allow="autoplay"></iframe><script>window.M=[];addEventListener("message",function(e){if(e.data&&e.data.hour)M.push(e.data);});function open9(p,q){document.getElementById("L").src="about:blank";setTimeout(function(){document.getElementById("L").src="/hour.html"+(q||"")+"#"+encodeURIComponent(JSON.stringify(p));},60);}</script>';
let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n+(x===undefined?'':'  '+JSON.stringify(x).slice(0,220)));};
(async()=>{
 const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/parent'){r.writeHead(200,{'content-type':'text/html'});return r.end(PARENT);}fs.readFile(path.join(dir,u),(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(u)]||'application/octet-stream'});r.end(e?'':b);});}).listen(0);
 const b=await P.launch({headless:'shell',args:['--no-sandbox','--mute-audio']}),errs=[];
 const page=async(w,h)=>{const c=await b.createBrowserContext(),p=await c.newPage();await p.setViewport({width:w,height:h});p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>r.status()>=400&&!/favicon/.test(r.url())&&errs.push(r.status()+' '+r.url()));await p.goto(`http://localhost:${s.address().port}/parent`);return p;};
 const lf=p=>p.frames().find(f=>/hour\.html/.test(f.url())),open=async(p,place,q)=>{await p.evaluate((a,c)=>open9(a,c),place,q||'');for(let i=0;i<60;i++){await zz(100);const f=lf(p);if(f&&await f.evaluate(()=>!!(window.App&&window.Host&&App.st)).catch(()=>0))break;}await zz(900);return lf(p);};
 const look=f=>f.evaluate(()=>({scr:st.scr,x:st.x,g:st.g,id:Host.id(),veil:App.veil(),game:document.body.classList.contains('gaming')}));
 const over=f=>f.evaluate(()=>{const v=document.getElementById('veilBtn');if(v&&App.veil())v.click();});
 const saved=async p=>{await lf(p).evaluate(()=>App.flush());await zz(150);return p.evaluate(()=>{const a=M.filter(m=>m.type==='save');return a.length?a[a.length-1].save:null;});};
 const WHO={who:'k3f9'};
 let sv,gotSave;const haveSave=new Promise(z=>{gotSave=z;});
 const core=async()=>{const p=await page(1366,379);
 let f=await open(p,{...WHO}),a=await look(f);ok('opens on Start with the game up',a.scr==='start'&&a.id==='start'&&a.game,a);
 // core in order, each part ended the way the game ends it
 f=await open(p,{...WHO,reset:Date.now()});await over(f);const seen=[];
 for(let i=0;i<6;i++){a=await look(f);seen.push(a.scr);await f.evaluate(i=>Host.done({t9:i}),i);await zz(700);}
 a=await look(f);ok('core runs in order to More to try',seen.join()==='start,run1,keep1,run2,goose,keep2'&&a.scr==='x-menu'&&!a.game,[seen,a.scr]);
 // mid part save, then reload
 await f.evaluate(()=>{go('run1');Shell.save();Shell.render();});await zz(900);sv=await saved(p);gotSave();ok('a save reaches the platform',!!sv,sv&&JSON.stringify(sv).length);ok('save under 6,000 characters',JSON.stringify(sv).length<6000,JSON.stringify(sv).length);
 f=await open(p,{...WHO,saved:sv});a=await look(f);ok('reload in mid part comes back to that part',a.scr==='run1',a);ok('reload shows Welcome back',a.veil==='welcome',a.veil);if(pics)await p.screenshot({path:pics+'/welcome.png'});await over(f);await zz(500);a=await look(f);ok('the game is up after Welcome back',a.id==='run1'&&a.game&&!a.veil,a);
 // an extra, best kept
 await f.evaluate(()=>{go('x-rope');Shell.save();Shell.render();});await zz(900);await f.evaluate(()=>Host.done({score:410}));await zz(500);await f.evaluate(()=>{go('x-rope');Shell.save();Shell.render();});await zz(900);await f.evaluate(()=>Host.done({score:120}));await zz(500);a=await look(f);ok('a lower score never replaces her best',a.x.rope===410,a.x);
 sv=await saved(p);f=await open(p,{...WHO,saved:sv});await over(f);await zz(300);a=await look(f);ok('best is kept after a reload',a.x.rope===410&&a.scr==='x-menu',a.x);
 // End button over a running game
 await f.evaluate(()=>{go('x-ship');Shell.save();Shell.render();});await zz(1500);const eb=await f.evaluate(()=>{const e=[...document.querySelectorAll('.strip button')].filter(q=>q.offsetWidth&&/end/i.test(q.textContent))[0];if(!e)return null;const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);const o=e.textContent;const hit=t===e||e.contains(t);e.click();return{o,hit};});await zz(800);a=await look(f);ok('End button can be clicked over a game and opens the questions',eb&&eb.hit&&a.scr==='e-q'&&!a.game,[eb,a.scr,a.id]);if(pics)await p.screenshot({path:pics+'/endq.png'});
 };
 // thirteen sizes, side by side, each in its own window (the menu's pictures must be big enough to see); then the control: a menu far too wide must be caught
 const size=async(z,wide)=>{const[w,h]=z.split('x').map(Number),q=await page(w,h);const res=[];for(const[n,scr]of[['menu','x-menu'],['game','run1'],['endq','e-q']]){const g=await open(q,{...WHO,saved:{...sv,scr}});await over(g);if(wide)await g.addStyleTag({content:'.xs button{width:900px!important}'});await zz(500);
   const r=await g.evaluate(()=>{const o=[],W=innerWidth,H=innerHeight,G=document.body.classList.contains('gaming');for(const e of document.querySelectorAll('button,h2,.strip *,#stage *')){const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')continue;if(G&&e.closest('#stage'))continue;if(r.right>W+1||r.bottom>H+1||r.left<-1||r.top<-1)o.push('off '+(e.textContent||e.id).slice(0,24));if(e.tagName==='BUTTON'&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3))o.push('tight '+e.textContent.slice(0,24));}
    if(G){const i=document.getElementById('game').getBoundingClientRect();if(i.bottom>H+1||i.height<200)o.push('game frame '+Math.round(i.top)+' '+Math.round(i.bottom));}const jb=document.querySelector('.job').getBoundingClientRect();for(const e of document.querySelectorAll('.strip *')){const r=e.getBoundingClientRect();if(r.width&&jb.height&&r.bottom>jb.top+1)o.push('strip over job '+e.textContent.slice(0,16));}for(const c of document.querySelectorAll('.xs button')){const k=[...c.children].map(e=>e.getBoundingClientRect());const pic=c.querySelector('img');if(pic&&(pic.offsetHeight<60||pic.offsetWidth<80))o.push('thin picture '+pic.offsetWidth+'x'+pic.offsetHeight);for(let i=0;i<k.length;i++)for(let j=0;j<i;j++)if(Math.min(k[i].right,k[j].right)-Math.max(k[i].left,k[j].left)>1&&Math.min(k[i].bottom,k[j].bottom)-Math.max(k[i].top,k[j].top)>3)o.push('card words cross '+c.children[1].textContent);}return[...new Set(o)].slice(0,4);});if(pics)await q.screenshot({path:`${pics}/${z}_${n}.png`});if(r.length)res.push(n+': '+r.join(' / '));}await q.close();return res;};
 const SIZES=['1366x379','1366x520','1366x627','1600x640','1440x740','1600x760','1024x520','1024x627','1024x768','1280x800','1440x900','1536x730','1920x1080'];
 const all=await Promise.all([core(),haveSave.then(()=>Promise.all(SIZES.map(z=>size(z)))),haveSave.then(()=>size('1366x379',1))]);
 SIZES.forEach((z,i)=>ok('size '+z,!all[1][i].length,all[1][i]));ok('control: a menu that is too wide is caught',all[2].length>0,all[2]);

 ok('no page errors or missing files',!errs.length,[...new Set(errs)].slice(0,4));console.log(bad?bad+' FAILED':'ALL PASS');await b.close();s.close();process.exit(bad?1:0);})().catch(e=>{console.log('STOPPED',e.message);process.exit(1);});
