/* bots on the core hiding runs. From hour/game: node ../../tools/hide_sims.js. Idle must lose. */
const vm=require('vm'),fs=require('fs');const c={console,Math};c.window=c;c.globalThis=c;vm.createContext(c);['box.js','hide.js','hall.js'].forEach(f=>vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../../../platform/assets/proto/hour/game',f),'utf8'),c));
const {Hide,HideRuns,HALL}=c,N=+process.env.N||300,B={slow:{r:1.25,g:.75,err:.25},careful:{r:.7,g:.42,err:.06},quick:{r:.35,g:.24,err:.02}};
function game(cf,bot){const h=Hide(cf),dt=1/30,b=B[bot]||B.careful;let cd=0,miss=0,last=null,seenAt=0,key='',thumps=0;
 while(!h.over&&h.t<400){cd-=dt;const T=h.tr;if(bot==='masher'){if(cd<=0){cd=.3;h.dir=[-1,0,1][Math.random()*3|0];h.duck=Math.random()<.3;h.hold=Math.random()<.3;if(Math.random()<.5)h.act();}}
 else if(bot!=='idle'){if(T!==last){last=T;miss=Math.random()<b.err;}
  /* anything new on the floor (a turn, a lift) takes her a moment to notice */
  const k2=(h.flip?1:0)+'|'+(h.tp?h.tp.st+h.tp.i:'');if(k2!==key){key=k2;seenAt=h.t;}const fresh=h.t-seenAt<b.r;
  const see=T&&T.age>b.r&&!miss;let goal=h.goal(),dk=false,still=false;h.hold=false;
  if(goal===null)goal=h.x;
  if(see){if(T.k==='torch'){if(!T.h.low||T.h2)dk=true;}if(T.k==='needle'&&Math.abs(h.x-T.x)<7)goal=T.x+(h.x>=T.x?9:-9);if(T.k==='ear')still=true;if(T.k==='biscuit'&&Math.abs(h.x-T.x)<9)dk=true;if(T.k==='pepper')h.hold=T.on;if(T.k==='talk'&&T.age>4+b.g*4)h.speak('beep');}
  if(!fresh||!h.tp){h.duck=dk;h.dir=still||Math.abs(goal-h.x)<2?0:Math.sign(goal-h.x);if(h.tilt&&h.goal()===null&&bot!=='nohold'){h.hold=true;h.dir=0;}}
  if(!still&&cd<=0&&!h.hold&&!fresh){const g=h.goal();if(g!==null&&h.near(g,h.tilt?7:5)){h.act();cd=b.g;}}}
 h.step(dt);h.ev.forEach(v=>{if(v[0]==='thump')thumps++;});h.ev.length=0;}h.th=thumps;return h;}
const med=a=>{a.sort((x,y)=>x-y);return a[a.length>>1];};
if(process.env.H1)Object.assign(HideRuns.hunt1,JSON.parse(process.env.H1));if(process.env.H2)Object.assign(HideRuns.hunt2,JSON.parse(process.env.H2));
for(const r of (process.env.R||'first,hunt1,hunt2').split(','))for(const ease of [0,1]){let o=r+' go '+(ease+1);for(const b of ['idle','masher','slow','careful','quick']){let w=0,t=[],th=0,why={};for(let i=0;i<N;i++){const h=game(Object.assign({},HideRuns[r],{ease}),b);w+=h.over==='won';if(h.over!=='won')why[h.why]=(why[h.why]||0)+1;t.push(h.t);th+=h.th;}o+=` | ${b} ${Math.round(100*w/N)}% ${med(t).toFixed(0)}s${th?' th'+(th/N).toFixed(1):''}${b==='careful'||b==='slow'?JSON.stringify(why).replace(/"/g,''):''}`;}console.log(o);}
/* the extra "One more look": the box turns and tips. Lasting to the bell = not lost; the score = people answered */
for(const lv of [0,1,2]){let o='one more look '+lv;for(const b of ['idle','masher','slow','careful','quick']){let w=0,s=[],n=Math.ceil(N/2);for(let i=0;i<n;i++){const h=game(Object.assign(HALL.hide(lv),process.env.X?JSON.parse(process.env.X):{}),b);w+=h.over!=='lost';s.push(h.served);}s.sort((x,y)=>x-y);o+=` | ${b} lasts ${Math.round(100*w/n)}% score ${s[n>>2]} ${s[n>>1]} ${s[(n*3)>>2]}`;}console.log(o);}
