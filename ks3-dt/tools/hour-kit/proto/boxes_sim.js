/* bots for club night. A do-nothing pupil must lose. */
var B=require('../../../platform/assets/proto/hour/game/boxes.js');
var BOT={idle:null,masher:{mash:1.1},slow:{track:[.5,.12],hov:1.3,think:1.4,tools:.2},careful:{track:[.75,.1],hov:.95,think:.9,tools:.6},quick:{track:[.92,.07],hov:.75,think:.45,tools:.8}};
/* from catch three somebody copies her, so a noise points at two boxes */
function two(H,l){return H.copy>=0&&(!l||l.indexOf(H.copy)>=0)&&Math.random()<.5?H.copy:H.p;}
function play(b,o){var H=B.Boxes({who:[1,4,0,6,2,8,3],ease:o.ease||0,hard:o.hard||0,got:o.got||0,need:6}),m=[683,60],goal=-1,wait=1,hov=0,done=[],last='',N=0;
 while(!H.over&&N++<9000){H.step(1/30,m[0],m[1]);H.ev.splice(0).forEach(function(v){if(!b)return;if(v[0]==='play'){done=[];wait=b.think*.5;goal=b.track&&Math.random()<b.track[0]-b.track[1]*H.got+.12*(o.ease||0)?H.p:-1;}if(v[0]==='sneak'&&b.track&&Math.random()<(b.think<1?.6:.3))(wait=b.think,goal=H.p);if(v[0]==='push'||v[0]==='bolt'){done=[];}
   if(v[0]==='pepper'){if(v[1].indexOf(H.p)>=0){goal=two(H,v[1]);wait=b.think*.7;}else done=done.concat(v[1]);}if(v[0]==='say'&&Math.random()<(b.think<.6?.8:b.think<1?.6:.35)){goal=two(H);wait=b.think*1.6;}if(v[0]==='biscuit'){wait=2.2;goal=Math.random()<.6?H.p:-1;}});
  if(!b||H.st!=='play')continue;wait-=1/30;if(wait>0)continue;
  if(b.mash){H.lift(Math.floor(Math.random()*8));wait=b.mash;continue;}
  if(goal<0){if(Math.random()<b.tools*.5){var k=['say','pepper','biscuit'].filter(H.ready)[0];if(k){var q=H.b[Math.floor(Math.random()*8)];H.use(k,q.x,q.y-30);continue;}}var l=[0,1,2,3,4,5,6,7].filter(function(i){return done.indexOf(i)<0;});if(!l.length){done=[];continue;}goal=l.sort(function(a,c){return Math.abs(H.b[a].x-m[0])-Math.abs(H.b[c].x-m[0]);})[0];}
  m=[H.b[goal].x,H.b[goal].y-40];hov+=1/30;if(hov>b.hov){hov=0;if(goal===H.p&&H.at(m[0],m[1])===goal){H.lift(goal);}else{done.push(goal);wait=b.think*.35;}goal=-1;}}
 return H;}
var n=+process.argv[2]||300,hs=[0,1,2,3];hs.forEach(function(hd){Object.keys(BOT).forEach(function(k){var w=0,s=0,w2=0,a=[];for(var i=0;i<n;i++){var H=play(BOT[k],{hard:hd});a.push(H.got);if(H.over==='won')w++;else{var G=play(BOT[k],{hard:hd,ease:1,got:Math.max(0,H.got-0)});if(G.over==='won')w2++;}}a.sort(function(p,q){return p-q;});console.log('hard',hd,k,'first',Math.round(100*w/n)+'%','then',w<n?Math.round(100*w2/(n-w))+'%':'-','got',a[n*.1|0],a[n*.5|0],a[n*.9|0]);});});
if(play(null,{}).over!=='nine')throw 'do-nothing did not lose';
