/* node lost-gate.js : (1) the graphics card drops the picture in the middle of each part: it must come back by itself, and the game must go on. (2) any one file, or three at once, lost on the first load: the page must start by itself. Each has a control that must fail. */
const p=require('puppeteer'),L=require('./lesson.js'),fs=require('fs'),path=require('path'),R=L.R;let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log((v?'PASS ':'FAIL ')+n+(v?'':' '+(x||'')));},sl=ms=>new Promise(r=>setTimeout(r,ms));
const serve=(lose,strip)=>L.serve({lose,strip});
(async()=>{const b=await p.launch({headless:'shell',args:L.ARGS});
 const open=async(s,u,W=1366,H=379)=>{const c=await b.createBrowserContext(),g=await c.newPage();g.errs=[];g.on('pageerror',e=>g.errs.push(e.message));await g.setViewport({width:W,height:H});await g.goto('http://localhost:'+s.address().port+'/'+u);g.shut=()=>c.close();return g;};
 /* 1 the picture */
 const s=await serve([]),colours=g=>g.evaluate(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const c=document.querySelector('#c')||document.querySelector('canvas'),k=document.createElement('canvas');k.width=120;k.height=60;const x=k.getContext('2d');x.drawImage(c,0,0,120,60);const d=x.getImageData(0,0,120,60).data,z=new Set();for(let i=0;i<d.length;i+=4)if(d[i+3])z.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return z.size;});
 const PARTS=['start','street','chop','dare','scary','beat','words','mine','poster','duel','trailer','xbeat','xdare','xscary','xduel','xtrailer'];
 const one=async(at,back)=>{const g=await open(s,'hour/game.html?at='+at);await g.waitForFunction('window.READY');await sl(3500);const a=await colours(g);const can=await g.evaluate(back=>{const c=document.querySelector('#c')||document.querySelector('canvas'),x=(c.getContext('webgl2')||c.getContext('webgl')),e=x&&x.getExtension('WEBGL_lose_context');if(!e)return 0;e.loseContext();if(back)setTimeout(()=>e.restoreContext(),400);return 1;},back);await sl(1800);const z=await colours(g),errs=g.errs.slice();await g.shut();return{at,a,z,can,errs};};
 const res=[];for(let i=0;i<PARTS.length;i+=5)res.push(...await Promise.all(PARTS.slice(i,i+5).map(x=>one(x,1))));
 const f=res.filter(r=>!r.can||r.a<12||r.z<r.a*.6||r.errs.length);ok('the picture comes back by itself in all '+res.length+' parts',!f.length,JSON.stringify(f).slice(0,500));
 const c=await one('chop',0);ok('control: with no picture given back, the check sees it is gone',c.z<c.a*.6,JSON.stringify(c));s.close();
 /* 2 the files */
 const files=[];for(const h of['hour.html','hour/game.html'])for(const m of fs.readFileSync(path.join(R,h),'utf8').matchAll(/<(?:script[^>]*src|link[^>]*href)="([^"?]+)/g))files.push([h,path.posix.join(path.posix.dirname(h),m[1])]);
 const up=async(h,lose,strip)=>{const v=await serve(lose,strip),g=await open(v,h==='hour.html'?'hour.html':'hour/game.html?at=start',1366,520);const good=await g.waitForFunction(h==='hour.html'?"window.App&&App.info&&App.info().scr":"window.READY&&S.st==='start'",{timeout:strip?6000:90000}).then(()=>1,()=>0);await g.shut();v.close();return good;};
 const jobs=files.map(([h,x])=>[h,[x]]).concat([['hour.html',files.filter(q=>q[0]==='hour.html').slice(1,4).map(q=>q[1])],['hour/game.html',files.filter(q=>q[0]!=='hour.html').slice(2,5).map(q=>q[1])]]),no=[];
 for(let i=0;i<jobs.length;i+=6)await Promise.all(jobs.slice(i,i+6).map(async j=>{if(!await up(...j))no.push(j[1].join('+'));}));
 ok(jobs.length+' lost-file loads all start by themselves',!no.length&&jobs.length>22,no.join(', '));
 ok('control: without the reload line a lost file leaves it broken',!await up('hour/game.html',['hour/game/boot.js'],1));
 /* 3 one clip that never comes: the part must still be played to its end, with the still in its place */
 const clip=async(gone)=>{const v=await L.serve({gone}),g=await open(v,'hour/game.html?at=chop&one=1&speed=4');await g.waitForFunction('window.READY',{timeout:20000}).catch(()=>0);await sl(4000);const n=await g.evaluate(()=>[window.S&&S.st,window.S&&S.t]);await sl(1500);const m=await g.evaluate(()=>window.S&&S.t),e=g.errs.slice();await g.shut();v.close();return{st:n[0],on:m>n[1]+1,e};};
 const q=await clip(['clips/goose.webm','clips/heart.webm','clips/launch.webm']);ok('three clips that never come do not stop the game',q.st==='chop'&&q.on&&!q.e.length,JSON.stringify(q));
 const z=await clip(['game/slice.js']);ok('control: a game file that never comes does stop it',!(z.st==='chop'&&z.on),JSON.stringify(z));
 await b.close();console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0);})();
