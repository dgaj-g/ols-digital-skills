const P=require('puppeteer'),SC=process.argv[4]||require('os').tmpdir();
(async()=>{const b=await P.launch({headless:'shell',args:['--no-sandbox']});
await Promise.all(['x-knight','x-flick'].map(async part=>{const p=await b.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.setViewport({width:1366,height:379,deviceScaleFactor:1});
await p.goto('file://'+process.cwd()+'/game.html?part='+part);await new Promise(r=>setTimeout(r,1500));
const go=()=>p.evaluate(()=>{const b=document.querySelector('#row button');b&&b.click();});await go();await new Promise(r=>setTimeout(r,1200));
const cr=await p.evaluate(()=>{const r=$('c').getBoundingClientRect();return[r.left,r.top,r.width/1366,r.height/379];}),X=a=>cr[0]+a*cr[2],Y=a=>cr[1]+a*cr[3];
await p.click('#help');await new Promise(r=>setTimeout(r,700));await p.screenshot({path:`${SC}/real_${part}_help.png`});
let shot=0,n=0,t0=Date.now();
while(Date.now()-t0<30000){const g=await p.evaluate(k=>{if(!S.own)return null;const H=S.own.G;if(H.over)return null;if(k==='x-knight'){if(H.air>0||H.out>0)return 0;const b=H.best(1);return b&&[KB.x+(b.c+.5)*KB.w,KB.y+(b.r+.5)*KB.h];}const b=H.best(1);return b?[b.p.x,b.p.y,b.p.x-b.dx*130,b.p.y-b.dy*130]:0;},part);
 if(g===null)break;if(!g){await new Promise(r=>setTimeout(r,150));continue;}
 if(part==='x-knight')await p.mouse.click(X(g[0]),Y(g[1]));else{await p.mouse.move(X(g[0]),Y(g[1]));await p.mouse.down();await p.mouse.move(X(g[2]),Y(g[3]),{steps:6});if(!shot++)await p.screenshot({path:`${SC}/real_${part}_pull.png`});await p.mouse.up();}
 n++;if(n===8)await p.screenshot({path:`${SC}/real_${part}_8.png`});await new Promise(r=>setTimeout(r,part==='x-knight'?700:1800));}
console.log(part,'actions',n,'points',await p.evaluate(()=>S.own?S.own.G.got:'finished '+((S.lastk||S.lastf||{}).got)),'errors',er.join('|')||'none');
if(part==='x-knight'){await p.evaluate(()=>{const s=$('c');s.id='c';});}
}));await b.close();})();
