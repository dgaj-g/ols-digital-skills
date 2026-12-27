/* can the poster duel be won, and by whom? node tools/duel_sim.js [runs] */
var D=require('../../../platform/assets/proto/hour/game/duel.js').Duel,N=+process.argv[2]||300;
var B={idle:null,random:{r:1},bash:{bash:1},fixonly:{fix:1,d:.5},slow:{d:1.15,miss:.2},girl:{d:.8,miss:.12},careful:{d:.6,miss:.04},safe:{d:.6,miss:.04,safe:1},quick:{d:.35,miss:.02}};
function run(b,o){var G=D(o),w=0,k=null,s=0;while(!G.over){G.step(.02);G.ev=[];if(!b)continue;w-=.02;if(w>0)continue;
 if(b.r){w=.45;Math.random()<.4?G.drop():G.fix(['title','pic','time','place','back','bis'][Math.floor(Math.random()*6)]);continue;}
 if(b.bash){w=.2;G.drop();continue;}
 var m=G.move();if(b.safe&&m.hand)m={a:'wait'};var q=m.a+(m.k||'')+(m.hand||'');if(q!==k){k=q;w=b.d*(.7+Math.random()*.6)*(m.hand?.6:1);continue;}if(m.a==='wait'){k=null;w=.05;continue;}
 k=null;if(Math.random()<b.miss){w=.3;if(m.a==='fix')G.drop();continue;}if(m.a==='fix')G.fix(m.k);else if(!b.fix)G.drop();}
 return G;}
[0,1,2,3].forEach(function(l){console.log('level '+l);Object.keys(B).forEach(function(n){var r=[0,1,2].map(function(e){if(l&&e)return'';var w=0,p=0,g=0,y=0;for(var i=0;i<N;i++){var G=run(B[n],{level:l,ease:e,cut:e?20:0,n0:e?6:0});w+=!G.lost;p+=G.n;g+=G.wrong;y+=G.yowps;}return Math.round(100*w/N)+'% n'+(p/N).toFixed(0)+' bad'+(g/N).toFixed(1)+' yowp'+(y/N).toFixed(1);});console.log('  '+(n+'         ').slice(0,9)+r.join(' | '));});});
