/* node lost-game-gate.js : the game's own page (hour/game.html) is lost on the first load, once and three times, cut off or answered "busy".
   The game must come up by itself. Control: with the old loader, which never asks again, the check must see the empty screen. */
const p=require('puppeteer'),fs=require('fs'),path=require('path'),http=require('http');
const A=path.join(__dirname,'../../platform/assets'),L=['pearl','gulp','proto','packet','outbreak','walter','zadie','gert','pinch'];let bad=0;
const T={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json',png:'image/png',jpg:'image/jpeg',webp:'image/webp',ttf:'font/ttf',woff2:'font/woff2',mp4:'video/mp4',mp3:'audio/mpeg'};
const serve=(how,times,old)=>new Promise(go=>{let n=0;const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);
 if(/\/hour\/game\.html$/.test(u)&&n++<times){if(how==='cut')return q.socket.destroy();r.writeHead(503);return r.end('busy');}
 fs.readFile(path.join(A,path.normalize(u)),(e,b)=>{if(e){r.writeHead(404);return r.end();}if(old&&/host\.js$/.test(u))b=String(b).replace("F.addEventListener('load', lost);",'');r.writeHead(200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(b);});}).listen(0,()=>go(s));s.asked=()=>n;});
(async()=>{const b=await p.launch({headless:'shell',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 const one=async([l,how,times,old])=>{const s=await serve(how,times,old),c=await b.createBrowserContext(),g=await c.newPage();await g.setViewport({width:1366,height:520});
  await g.goto('http://localhost:'+s.address().port+'/'+l+'/hour.html',{waitUntil:'domcontentloaded'}).catch(()=>0);let up=0;
  for(const end=Date.now()+(old?6000:12000);Date.now()<end&&!up;){await new Promise(r=>setTimeout(r,250));const f=g.frames()[1];if(f)up=await f.evaluate(()=>typeof Play==='function'&&document.readyState==='complete'&&document.querySelectorAll('canvas,svg,button').length>0).catch(()=>0);}
  const asked=s.asked();await c.close();s.closeAllConnections&&s.closeAllConnections();s.close();return{up:!!up,asked};};
 const jobs=L.flatMap(l=>[[l,'cut',1],[l,'busy',1],[l,'cut',3]]).concat([['pearl','busy',1,1]]);
 for(let i=0;i<jobs.length;i+=4)await Promise.all(jobs.slice(i,i+4).map(async j=>{const r=await one(j),v=j[3]?!r.up&&r.asked===1:r.up&&r.asked===j[2]+1;if(!v)bad++;console.log((v?'PASS ':'FAIL ')+(j[3]?'control: the old loader leaves an empty screen':j[0]+': '+j[1]+' '+j[2]+' time'+(j[2]>1?'s':'')+', the game comes up by itself')+(v?'':' '+JSON.stringify(r)));}));
 await b.close();console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0);})();
