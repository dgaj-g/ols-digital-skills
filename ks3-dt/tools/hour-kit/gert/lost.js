/* any one file, or three at once, lost on the first load: the page must start by itself. Control: without the reload line it stays broken. */
const L=require('./lesson.js'),fs=require('fs'),path=require('path'),{ok,end}=L.score();
(async()=>{const b=await L.launch(),files=[];for(const h of['hour.html','hour/game.html'])for(const m of fs.readFileSync(path.join(L.R,h),'utf8').matchAll(/<(?:script[^>]*src|link[^>]*href)="([^"?]+)/g))files.push([h,path.posix.join(path.posix.dirname(h),m[1])]);
 const up=async(h,lose,strip)=>{const v=await L.serve({lose,strip}),c=await b.createBrowserContext(),g=await c.newPage();await g.goto('http://localhost:'+v.address().port+'/'+(h==='hour.html'?'hour.html?f=new':'hour/game.html?at=sign'));const good=await g.waitForFunction(h==='hour.html'?"window.App&&App.info&&App.info().scr&&document.styleSheets.length>1":"window.READY&&window.HP&&document.querySelectorAll('.room').length>0",{timeout:strip?6000:20000}).then(()=>1,()=>0);await c.close();v.close();return good;};
 const by=h=>files.filter(q=>q[0]===h).map(q=>q[1]),jobs=files.map(([h,x])=>[h,[x]]).concat([['hour.html',by('hour.html').slice(1,4)],['hour/game.html',by('hour/game.html').slice(2,5)]]),no=[];
 for(let i=0;i<jobs.length;i+=6)await Promise.all(jobs.slice(i,i+6).map(async j=>{if(!await up(...j))no.push(j[1].join('+'));}));
 ok(jobs.length+' lost-file loads all start by themselves',!no.length&&jobs.length>15,no);ok('control: without the reload line a lost file leaves it broken',!await up('hour/game.html',['hour/game/eng.js'],1));
 await b.close();process.exit(end());})();
