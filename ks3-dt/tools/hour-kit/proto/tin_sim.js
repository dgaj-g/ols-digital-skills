/* bots on The biscuit tin. From hour/game: node ../../tools/tin_sim.js. A pupil who does nothing must score 0. */
const vm=require('vm'),fs=require('fs');const c={console,Math};c.window=c;c.globalThis=c;vm.createContext(c);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../../../platform/assets/proto/hour/game','tin.js'),'utf8'),c);
const N=+process.env.N||400,B={idle:0,rush:{r:9,m:1,cap:6},slow:{r:.8,m:.2,cap:2},careful:{r:.5,m:.08,cap:3},quick:{r:.3,m:.03,cap:4},greedy:{r:.5,m:.08,cap:6}};
for(const lv of [0,1,2]){let o='level '+lv;for(const k in B){let s=[],out=0;for(let i=0;i<N;i++){const H=c.Tin({lv}),b=B[k];let st='',at=0,miss=0,home=0;
 while(!H.over){if(b){if(H.st!==st){st=H.st;if(st!=='look')at=H.t;if(st==='warn')miss=Math.random()<b.m;}const late=H.t-at<b.r;const stop=(st==='warn'||st==='look')&&!late&&!miss||st==='away'&&late&&H.looks>0;
  if(H.carry>=b.cap||H.T-H.t<6)home=1;if(!H.carry&&H.T-H.t>12)home=0;
  if(stop){H.dir=0;H.hold=false;}else if(home&&H.carry){H.dir=-1;H.hold=false;}else if(H.atTin()){H.dir=0;H.hold=true;}else{H.dir=1;H.hold=false;}}
  H.step(1/30);H.ev.length=0;}s.push(H.got);out+=H.over==='caught';}s.sort((a,b)=>a-b);o+=` | ${k} ${s[N>>2]} ${s[N>>1]} ${s[N*3>>2]} out ${Math.round(100*out/N)}%`;}console.log(o);}
