/* HIDE AND SEEK INSIDE THE BOX. Rules only. x runs 0..100 along the inside of the front. */
(function(g){
var O=typeof require==='undefined'?g:require('../j3/box.js'),M=O.BoxM,press=O.pressFor;
var ST={night:12,table:50,away:84},SLOT=31,W0={S:7,M:11,L:17},NEED={night:3,table:3,away:2};
var LIVE={torch:3.2,needle:1.7,ear:2.8,biscuit:9,pepper:6},TELL={torch:1.2,needle:1.1,ear:1.2,biscuit:1.4,pepper:.1};
/* holes from HER front: middle, half width, low or high */
function holes(F){return F.map(function(b){return{k:b.k,x:8+84*(b.x||215)/430,r:W0[b.s]/2+2,low:b.y>=125};});}
function open(h){return h.reduce(function(a,q){return a+q.r*(q.low?1.3:1);},0)/22.5;}
var PLAIN=[{k:'night',x:90,y:60,s:'M',w:'NIGHT'},{k:'table',x:215,y:60,s:'M',w:'TABLE'},{k:'away',x:340,y:60,s:'M',w:'AWAY'}];
var CAP={lit:.5,heard:.5};
function Hide(c,R){R=R||Math.random;var e=c.ease||0,hot=Math.min(c.hotmax===undefined?3:c.hotmax,c.hot||0),F=c.front||PLAIN,H={cfg:c,holes:holes(F),x:58,dir:0,duck:false,hold:false,held:0,t:0,sus:0,top:0,i:-1,cur:null,two:null,card:null,cards:[],wk:null,cheek:0,bad:0,work:0,tr:null,n:0,next:c.first||6,served:0,yes:[],gone:[],line:[],ev:[],over:null,gap:.8,junk:[],words:[],from:c.from||0};H.i=H.from-1;H.ST=Object.assign({},ST);H.slot=SLOT;H.front=F;H.flip=false;H.tilt=0;H.tipn=0;H.wantTip=!!c.tips;H.tn=c.tips||0;H.turns=(c.turns||[]).slice();H.calm=0;H.grip=0;H.open=c.front?Math.max(.6,Math.min(1.45,open(H.holes))):1;
 function say(k,v){H.ev.push([k,v]);}
 function up(v,k){if(H.over)return;var T0=H.tr;if(CAP[k]&&T0){T0.cost=T0.cost||0;v=Math.min(v,CAP[k]-T0.cost);if(v<=0)return;T0.cost+=v;}H.sus=Math.min(1,H.sus+v/(1+.25*e));H.top=Math.max(H.top,H.sus);say('up',k);if(H.sus>=1){H.over='lost';H.why='caught';say('lid');}}
 /* THE QUEUE. Everybody in it can be seen, and everybody's patience runs down at once. Kit is always at the back. */
 var KIT=!c.front||press(c.front,M[6],c.step).ok,WHO=c.who.slice(),PAT=c.pat*(1+.25*e)*(1-.03*hot),LINE=c.line||4;H.kit=KIT;if(KIT&&!c.nokit&&WHO.indexOf(6)<0)WHO.push(6);H.total=WHO.length;
 function fill(){while(H.line.length<LINE&&H.i+1<WHO.length){H.i++;var m=M[WHO[H.i]];H.line.push({m:m,want:m.want,p:.8+.2*R(),st:'line',age:0,wait:0});}}
 fill();
 H.nth=function(){return H.yes.length+H.gone.length+(H.cur&&H.cur.st!=='go'?0:-1);};
 /* two people can ask at once (c.pair). cur is the one to serve next: the one whose card she holds, else the one with less patience */
 H.asks=function(){return[H.cur,H.two].filter(Boolean);};
 function swap(){var a=H.cur,b=H.two;if(!b||b.st!=='wait')return;function v(q){return q.st!=='wait'?9:q.p-(H.cards.indexOf(q.want)>=0?3:0);}if(!a||v(b)<v(a)-.02){H.cur=b;H.two=a;sync();}}
 function admit(q){q.pr=c.front?press(c.front,q.m,c.step):{k:q.want,ok:true,why:''};q.st='come';q.age=0;return q;}
 /* the shelves are not fixed down: when the box is lifted they slide to new places (c.slide) */
 function shuffle(){var k=['night','table','away'],o=R()<.5?1:2,f=Object.assign({},H.ST),t={};k.forEach(function(q,i){t[q]=f[k[(i+o)%3]];});H.sl={f:f,t:t,a:0};say('slide');}
 function slide(dt){var s=H.sl;s.a=Math.min(1,s.a+dt/1.3);var e=s.a*s.a*(3-2*s.a);for(var k in s.t)H.ST[k]=s.f[k]+(s.t[k]-s.f[k])*e;if(s.a>=1)H.sl=null;}
 H.left=function(){return WHO.length-H.i-1+H.line.length;};
 H.walk=function(q){q.st='out';q.age=0;H.gone.push(q.m.id);say('left',q.m);if(H.gone.length>=(c.lose||3)&&!H.over){H.over='lost';H.why='left';}};
 H.gripped=function(){return H.tilt!==0&&(H.hold||H.grip>0);};
 H.speed=function(){return (H.duck?14:36)*(H.mess()>1?.8:1);};
 H.mess=function(){return H.junk.filter(function(j){return j.k!=='step';}).length;};
 H.near=function(x,d){return Math.abs(H.x-x)<(d||6);};
 H.blocked=function(x){return H.junk.some(function(j){return Math.abs(j.x-x)<4;});};
 H.goal=function(){if(!H.cur||H.cur.st!=='wait')return null;return H.cards.indexOf(H.cur.want)>=0?H.slot:H.ST[H.cur.want];};
 function sync(){var w=H.cur&&H.cur.want;H.card=H.cards.indexOf(w)>=0?w:H.cards[0]||null;}
 H.at=function(){var d=H.tilt?8:6;for(var k in H.ST)if(H.near(H.ST[k],d))return k;return H.near(H.slot,d)?'slot':null;};
 /* Gerry turns the box round: every sign, hole and job goes to the other end */
 function flip(){for(var k in H.ST)H.ST[k]=100-H.ST[k];H.slot=100-H.slot;H.x=100-H.x;H.front=H.front.map(function(b){return Object.assign({},b,{x:430-b.x});});H.holes=holes(H.front);H.junk.forEach(function(j){j.x=100-j.x;});H.flip=!H.flip;}
 function spin(dt){var s=H.spin;s.a+=dt;if(!s.f&&s.a>=.7){s.f=1;flip();}if(s.a>=1.4){H.spin=null;H.calm=c.calm||4;H.next=Math.max(H.next,1);say('spun');}}
 /* They lift one end: the floor slopes and she slides, unless she holds on */
 function tip(dt){var P=H.tp;P.a+=dt;if(P.st==='warn'){if(P.a>=(H.tipn<2?1.7:1.1)){P.st='up';P.a=0;P.i=0;P.hit=0;say('lift',P.seq[0]);if(c.slide)shuffle();}return;}
  var to=P.st==='down'?0:P.seq[P.i],v=2.6*dt;H.tilt=Math.abs(to-H.tilt)<=v?to:H.tilt+(to>H.tilt?v:-v);
  if(P.st==='up'&&P.a>=(c.lean||2.8)){P.i++;P.a=0;P.hit=0;if(P.i>=P.seq.length)P.st='down';else say('lift',P.seq[P.i]);}
  if(P.st==='down'&&H.tilt===0){H.tp=null;H.wantTip=false;H.next=Math.min(H.next,1);say('flat');}}
 function startTip(){var g=H.goal(),d=H.tipn||g===null?(R()<.5?1:-1):(g>H.x?1:-1);H.tipn++;H.tp={st:'warn',a:0,seq:H.tipn<2?[d]:H.tipn<4?[d,-d]:[d,-d,d]};say('tipwarn',H.tipn);}
 /* SPACE: work where she is, post, or shove junk out */
 H.act=function(){if(H.over||H.spin)return;H.grip=.45;if(H.tr&&H.tr.on&&prank())return;
  if(H.duck){say('low');return;}
  swap();var q=H.cur,at=H.at(),w=q&&q.st==='wait'?q.want:null,i=H.cards.indexOf(w);
  if(at==='slot'&&w&&H.cards.length){
   if(i<0){H.cards.shift();sync();say('wrong');return;}
   H.cards.splice(i,1);H.served++;q.st='go';q.age=0;H.yes.push(q.m.id);H.line.forEach(function(z){z.p=Math.min(1,z.p+.05+.14*q.p);});H.sus=Math.max(0,H.sus-.025);sync();say('served',q.m);return;}
  if(at&&at!=='slot'){
   if(H.cards.length>1){if(i>=0){say('full');return;}H.cards.shift();say('drop');}
   if(H.wk!==at){H.wk=at;H.work=0;}
   H.work++;say('tick',at);if(H.work>=NEED[at]){H.work=0;H.cards.push(at);sync();say('card',at);}return;}
  var j=H.junk.filter(function(q){return H.near(q.x,7);}).sort(function(a,b){return(a.k==='step')-(b.k==='step');})[0];
  if(j){if(j.k==='step'){up(.05,'step');say('keep');return;}j.hp--;say('shove',j.k);if(j.hp<=0){H.junk.splice(H.junk.indexOf(j),1);say('out',j.k);}return;}
  if(!H.tilt)say('nothing');};
 /* GET HER BACK. Every trick has one risky moment. H.chance() is true only then. */
 H.slack=function(){var T=H.tr;return !!(T&&T.k==='biscuit'&&T.on&&Math.sin(T.a*2.4)<-.25);};
 H.chance=function(){var T=H.tr;if(!T||!T.on)return false;var d=Math.abs(H.x-T.x);
  if(T.k==='torch')return H.beams().some(function(b){return Math.abs(H.x-b.x)<b.h.r*.55;})&&H.lit();
  if(T.k==='needle')return T.a>.45&&d<9;
  if(T.k==='ear')return T.a>1.7&&d<9;
  if(T.k==='biscuit')return H.slack()&&d<9;
  if(T.k==='pepper')return H.held>=1.2&&H.holes.some(function(h){return Math.abs(H.x-h.x)<h.r+2;});
  return false;};
 function back(){var k=H.tr.k;H.tr=null;H.held=0;H.cheek++;H.sus=Math.max(0,H.sus-.15);H.line.concat(H.asks()).forEach(function(z){z.p=Math.min(1,z.p+.12);});H.next=c.every*(1+.2*e)+1;say('back',k);return true;}
 function prank(){var T=H.tr,k=T.k,d=Math.abs(H.x-T.x);if(k==='pepper'||k==='talk')return false;
  if(H.chance())return back();
  if(k==='ear'){H.bad++;up(.25,'heard');return true;}
  if(k==='torch'&&H.lit()||(k==='needle'||k==='biscuit')&&d<9&&!H.duck&&H.at()===null){H.bad++;up(.2,'early');return true;}
  return false;}
 H.speak=function(w){var T=H.tr;if(!T||T.k!=='talk')return;w=String(w).trim();if(w.length<2)return;H.words.push(w);H.tr=null;H.sus=Math.max(0,H.sus-.1);say('spoke',w);};
 H.beams=function(){var T=H.tr;if(!T||T.k!=='torch')return[];var o=[{x:T.x,h:T.h}];if(T.h2)o.push({x:T.x2,h:T.h2});return o;};
 H.lit=function(){var T=H.tr;return!!(T&&T.on)&&H.beams().some(function(b){return Math.abs(H.x-b.x)<b.h.r+3&&!(H.duck&&!b.h.low);});};
 function begin(k){var T={k:k,age:0,on:false,x:H.x};
  if(k==='torch'){T.h=H.holes.slice().sort(function(a,b){return Math.abs(a.x-H.x)-Math.abs(b.x-H.x);})[0];T.x=T.h.x;if(c.two){T.h2=H.holes.slice().sort(function(a,b){return Math.abs(a.x-H.x)-Math.abs(b.x-H.x);})[1];T.x2=T.h2.x;}}
  if(k==='ear')T.x=H.x;if(k==='needle')T.x=Math.max(3,Math.min(97,H.x+(R()-.5)*4));
  if(k==='biscuit'){var G=H.goal();T.x=G===null?H.x:(H.x+G)/2;}
  if(k==='talk')T.left=16+6*e;
  H.tr=T;say('tell',k);}
 H.step=function(dt){if(H.over)return;H.t+=dt;var T=H.tr,q=H.cur,mv=0;
  if(H.spin){spin(dt);return;}H.grip-=dt;H.calm-=dt;if(H.had&&!T&&c.tips){H.wantTip=true;H.tn=.9;}H.had=!!T;
  if(!T&&q&&q.st==='wait'&&!H.tp){if(H.turns.length&&H.nth()>=H.turns[0]&&q.age>1){H.turns.shift();H.spin={a:0};say('turn');return;}if(H.wantTip&&(H.tn-=dt)<=0)startTip();}
  if(H.tp)tip(dt);if(H.sl)slide(dt);
  if(H.tilt&&!H.gripped()){H.x+=H.tilt*20*dt;if((H.x<=2||H.x>=98)&&H.tp&&!H.tp.hit){H.tp.hit=1;H.x=Math.max(2,Math.min(98,H.x));var lost=H.cards.shift();sync();up(.12,'thump');say('thump',lost);if(H.over)return;}}
  if(H.dir&&!(T&&T.k==='talk')&&!H.gripped()){var x=Math.max(2,Math.min(98,H.x+H.dir*H.speed()*dt));mv=Math.abs(x-H.x);H.x=x;}
  if(T){T.age+=dt;
   if(T.k==='talk'){T.left-=dt;if(T.left<=0){H.tr=null;up(.3,'silent');}}
   else{if(!T.on&&T.age>TELL[T.k]*(1+.2*e)*(1-.12*hot)){T.on=true;T.a=0;say('on',T.k);}
    if(T.on){T.a+=dt;
     if(T.k==='torch'){T.x=T.h.x+Math.sin(T.a*1.9)*T.h.r*1.1;if(T.h2)T.x2=T.h2.x-Math.sin(T.a*1.9)*T.h2.r*1.1;if(H.lit())up(.62*H.open*dt,'lit');}
     if(T.k==='needle'&&!T.hit&&T.a<.4&&H.near(T.x,4.5)){T.hit=1;up(.4,'ouch');}
     if(T.k==='ear'&&mv>0)up(.55*dt,'heard');
     if(T.k==='biscuit'&&!H.duck&&H.near(T.x,3)){up(.42,'tug');T.a=99;}
     if(T.k==='pepper'){if(H.hold)H.held+=dt;
      if(H.held>=2.6){H.held=0;T.a=99;T.ok=1;say('phew');}
      else if(!H.hold&&H.held>=1.2){if(H.chance()){back();T=null;}else{H.held=0;T.a=99;T.ok=1;up(.3,'achoo');}}
      else if(!H.hold)H.held=Math.max(0,H.held-dt);
      if(T&&T.a>=LIVE.pepper&&!T.ok)up(.5,'achoo');}
     if(T&&T.a>=LIVE[T.k]*1){H.tr=null;say('off',T.k);}}}
   if(!H.tr&&T)H.next=c.every*(1+.2*e)*(1-.12*hot)*(.8+.4*R());}
  else if(c.tricks&&!H.tp&&!H.wantTip&&H.calm<=0&&(H.next-=dt)<=0&&q&&q.st==='wait'){begin(c.tricks[H.n++%c.tricks.length]);}
  if(c.junk&&H.nth()>=0&&c.junk[H.nth()]&&!H.junk['s'+H.nth()]){var J=c.junk[H.nth()];H.junk['s'+H.nth()]=1;H.junk.push({k:J,x:J==='step'?95:20+R()*50,hp:3});say('junk',J);}
  if(H.mess()>1)up(.012*(H.mess()-1)*dt,'junk');
  /* nine o'clock is real on club night: when it comes, whoever is still waiting has not been answered */
  if(c.T&&H.t>=c.T){H.over='nine';say('nine');return;}
  if(!(T&&T.k==='talk'))H.line.forEach(function(z){if(z.m.id===6)return;z.p-=dt*(c.back||.25)/PAT;});
  H.line.filter(function(z){return z.p<=0;}).forEach(function(z){H.line.splice(H.line.indexOf(z),1);H.walk(z);H.outs=(H.outs||[]).concat(z);});if(H.over)return;
  if(H.outs)H.outs=H.outs.filter(function(z){z.age+=dt;return z.age<4.2;});
  if(c.pair){pair(dt);return;}
  if(!q){H.gap-=dt;if(H.gap<=0){fill();q=H.line.shift();if(!q){H.over='won';say('won');return;}H.cur=admit(q);fill();sync();}return;}
  q.age+=dt;if(q.st==='come'){if(q.age>.9+(q.pr.ok?0:1.6)){q.st='wait';say('press',q.pr);}return;}
  if(q.st==='go'){if(q.age>.9){H.cur=null;H.gap=.35;}return;}
  if(!T||T.k!=='talk'){q.wait+=dt;q.p-=dt/PAT*(q.m.id===6?.6:1);if(q.p<.38&&!q.bang){q.bang=1;say('bang',q.m);up(.08,'slow');}
   if(q.p<=0){if(q.m.id===6){q.p=.25;q.bang=0;}else{H.cur=null;H.gap=.6;H.walk(q);H.outs=(H.outs||[]).concat(q);}}}};
 function pair(dt){var talk=H.tr&&H.tr.k==='talk';
  H.asks().forEach(function(q){q.age+=dt;if(q.st==='come'){if(q.age>.9+(q.pr.ok?0:1.6)){q.st='wait';say('press',q.pr);}return;}
   if(q.st==='go'){if(q.age>.9)q.end=1;return;}if(talk)return;
   q.wait+=dt;q.p-=dt/PAT*(q.m.id===6?.6:1);if(q.p<.38&&!q.bang){q.bang=1;say('bang',q.m);up(.08,'slow');}
   if(q.p<=0){if(q.m.id===6){q.p=.25;q.bang=0;}else{q.end=1;H.walk(q);H.outs=(H.outs||[]).concat(q);}}});
  if(H.over)return;if(H.cur&&H.cur.end){H.cur=H.two;H.two=null;H.gap=Math.max(H.gap,.5);}if(H.two&&H.two.end){H.two=null;H.gap=Math.max(H.gap,.5);}
  H.gap-=dt;if(H.gap<=0&&(!H.cur||!H.two)){fill();if(!H.cur&&!H.line.length){H.over='won';say('won');return;}
   for(var i=0;i<H.line.length;i++)if(!H.cur||H.line[i].want!==H.cur.want)break;
   if(i<H.line.length){var n=admit(H.line.splice(i,1)[0]);if(H.cur)H.two=n;else H.cur=n;fill();H.gap=.9;}}
  swap();sync();}
 return H;}
var RUNS={first:{who:[0,2,4],tricks:['torch','ear'],first:2.5,every:2.6,pat:14,line:3,nokit:1},
 hunt1:{who:[1,3,8,9,7,5],turns:[1,3,5],tricks:['torch','needle','ear'],first:2,every:1.2,pat:8.1,nokit:1},
 hunt2:{who:[0,4,2,8,1,9,3,7],tips:2,pair:1,slide:1,tricks:['biscuit','pepper','talk','torch','needle'],first:2,every:1.2,pat:14,nokit:1,hotmax:1},
 test1:{who:[0,3,4,1,2,8],tricks:['torch','needle','torch','ear'],first:2,every:1.5,pat:12},
 test2:{who:[5,8,2,7,9,3,1],tricks:['torch','pepper','needle','torch','biscuit'],first:2,every:1.4,pat:12},
 junk:{who:[3,1,5,9,2,0,4],tricks:['needle','torch','ear'],first:3,every:2.2,pat:11,junk:['horse','','disco','step','tuba','','bath']},
 club:{who:[1,3,8,2,0,5],tricks:['torch','needle','talk','biscuit','ear','torch','pepper','needle'],first:2,every:1.4,pat:12,T:75,lose:3}};
g.Hide=Hide;g.HideRuns=RUNS;g.HST=ST;g.HSLOT=SLOT;g.HPLAIN=PLAIN;g.hidePress=press;
})(typeof window==='undefined'?module.exports:window);
