/* Spinning plates. Seven plates, one pair of hands. Keep up the ones somebody is waiting for. No page in here. */
(function(g){
var NEED=[['The next night','night'],['Who is top','table'],['Away games','away'],['A big clock','clock'],['Bus times','bus'],['How to join','join']],FANCY=[['Fireworks','fire'],['Robot voice','robot'],['Glitter','glit'],['Dancing cat','cat'],['Laser beams','laser']],PX=[258,421,584,747,910,1073,1236];
function Plates(o){o=o||{};var R=o.rnd||Math.random,lv=o.level||0,G={T:60,t:0,lv:lv,served:0,lost3:0,over:0,ev:[],x:747,to:3,on:-1,next:1,n:0};
 function pick(a,n){a=a.slice();var b=[];while(b.length<n)b.push(a.splice(Math.floor(R()*a.length),1)[0]);return b;}
 var l=pick(NEED,4).map(function(q){return{t:q[0],k:q[1],need:1};}).concat(pick(FANCY,3).map(function(q){return{t:q[0],k:q[1],need:0};}));G.p=[];while(l.length)G.p.push(l.splice(Math.floor(R()*l.length),1)[0]);
 G.p.forEach(function(p,i){p.i=i;p.x=PX[i];p.s=.55+R()*.4;p.dec=(p.need?1/15:1/9)*(1+lv*.16)*(.9+R()*.25);p.gone=0;p.who=null;});
 function ev(k,a){G.ev.push(Object.assign({k:k},a||{}));}
 G.go=function(i){if(i>=0&&i<7)G.to=i;};
 G.step=function(d){if(G.over)return;G.t+=d;var a=PX[G.to],v=560*d;if(Math.abs(G.x-a)<=v){G.x=a;G.on=G.to;}else{G.x+=a>G.x?v:-v;G.on=-1;}
  G.p.forEach(function(p){if(p.gone>0){p.gone-=d;if(p.gone<=0){p.gone=0;p.s=.75;ev('back',{i:p.i});}return;}
   if(G.on===p.i)p.s=Math.min(1,p.s+d*1.25);else p.s-=d*p.dec*(1+G.t/150);
   if(p.s<=0){p.s=0;p.gone=4;ev('smash',{i:p.i,who:p.who});if(p.who){p.who=null;G.lost3++;if(G.lost3>=3){G.over=1;G.lost=1;ev('lost');}}}
   if(p.who){p.who.t+=d;if(p.who.t>=p.who.max){G.served++;ev('served',{i:p.i,who:p.who});p.who=null;}}});
  if(!G.over&&G.t>=G.next&&G.t<G.T-3){var f=G.p.filter(function(p){return p.need&&!p.who&&!p.gone;}),up=G.p.filter(function(p){return p.who;}).length;if(f.length&&up<(G.t>25?4:3)){var p=f[Math.floor(R()*f.length)];p.who={t:0,max:6.5+R()*3.5,id:G.n++};ev('came',{i:p.i});}G.next=G.t+Math.max(1.7,3.4-lv*.3-G.t/45);}
  if(!G.over&&G.t>=G.T){G.over=1;ev('end');}};
 G.move=function(){var q=G.p.filter(function(p){return p.who&&!p.gone;}).map(function(p){return{i:p.i,v:p.s/p.dec-Math.abs(PX[p.i]-G.x)/560};}).sort(function(a,b){return a.v-b.v;});
  if(!q.length){var f=G.p.filter(function(p){return p.need&&!p.gone;}).sort(function(a,b){return a.s-b.s;})[0];return f?{a:'go',i:f.i,spare:1}:{a:'wait'};}
  if(G.on>=0&&G.p[G.on].who&&G.p[G.on].s<.93&&q[0].v>1.2)return{a:'go',i:G.on};return{a:'go',i:q[0].i};};
 return G;}
g.Plates=Plates;g.PLX=PX;})(typeof window!=='undefined'?window:module.exports);
