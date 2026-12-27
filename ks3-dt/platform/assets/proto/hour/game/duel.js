/* The poster duel. She makes a poster out of loose parts. Mrs Pringle reaches in and changes the parts.
   The press makes a flat copy. A flat copy can never be changed: not by Mrs Pringle, and not by the girl. */
var DUEL={
 TITLE:[['CHESS CLUB NIGHT','CHEESE CLUB NIGHT','CHEST CLUB NIGHT'],['COME AND PLAY','COME AND NAP','COME AND PAY'],['BEAT THE BOX','EAT THE BOX','BEAT THE FOX']],
 TIME:['TONIGHT 8:30','8:30 IN THE MORNING','TONIGHT 3:30'],
 PLACE:[['IN THE HALL','IN THE BINS','IN THE WALL'],['ON THE STAGE','ON THE MOON','ON THE STAIRS']],
 PARTS:['title','pic','time','place','back'],
 LV:[{peek:1.15,reach:1.05,act:.65,gap:2.1,small:24,need:20,two:47},{peek:1.05,reach:.95,act:.6,gap:1.8,small:10,need:23,two:40},{peek:.95,reach:.88,act:.56,gap:1.6,small:0,need:25,two:32},{peek:.88,reach:.8,act:.52,gap:1.4,small:0,need:27,two:22}]};
function Duel(o){o=o||{};var R=o.R||Math.random,V=DUEL.LV[o.level||0],e=o.ease||0,z=1+e*.22,
 G={T:60,t:o.cut||0,n:o.n0||0,need:Math.max(13,V.need-e*2),wrong:0,wmax:4+(e>1?1:0),level:o.level||0,bad:{},hands:[],line:[],ev:[],odd:[],stage:0,bis:0,bison:false,press:{st:'up',t:0},stun:0,lock:0,good:0,yowps:0,over:false,lost:false,log:[],gerry:0};
 var next=1.2,pen=11,FALL=.45,REC=2.1;G.FALL=FALL;
 if(G.t>27)G.stage=1;if(G.t>43)G.bison=true,G.bis=0;
 function ev(k,d){d=d||{};d.k=k;G.ev.push(d);}
 G.anybad=function(){return DUEL.PARTS.filter(function(k){return G.bad[k];});};
 G.hit=function(){return G.hands.filter(function(h){return h.st==='act'||h.st==='reach'&&h.t>h.d*.35;})[0];};
 function hand(){var used=G.hands.map(function(h){return h.part;}),l=DUEL.PARTS.filter(function(k){return !G.bad[k]&&used.indexOf(k)<0&&k!==G.last;});if(!l.length)return;
  if(R()<.6)l=l.filter(function(k){return k!=='back';}).concat(l.length>1?[]:l);var k=l[Math.floor(R()*l.length)]||'pic';G.last=k;
  var s=G.hands.length?-G.hands[0].side:R()<.5?-1:1;G.hands.push({part:k,st:'peek',t:0,d:V.peek*z*(.75+R()*.6),side:s});ev('peek',{side:s});}
 G.fix=function(k){if(G.over)return;if(k==='bis'){if(G.bison&&!G.bis){G.bis=1;ev('bisc');}return;}if(G.lock>0)return;
  if(G.bad[k]){delete G.bad[k];ev('fixed',{p:k});}else{G.lock=1.1;ev('fine',{p:k});}};
 G.drop=function(){if(G.over||G.press.st!=='up')return false;G.press={st:'fall',t:0};ev('drop');return true;};
 function land(){var h=G.hit(),b=G.anybad();G.press={st:'down',t:0};
  if(h){G.hands=G.hands.filter(function(q){return q!==h;});G.stun=3.2;next=3.4;G.yowps++;ev('yowp',{p:h.part,side:h.side});}
  G.line.push({t:0,bad:b.slice(),how:b.map(function(k){return G.bad[k];}),stage:G.stage,v:b.length?0:(h?3:2)+(G.bis?1:0),bis:G.bis});
  if(b.length){G.wrong++;G.odd.push({p:b[0],h:G.bad[b[0]],stage:G.stage});ev('badcopy',{p:b[0],h:G.bad[b[0]]});if(G.wrong>=G.wmax)end(true,'wrong');}else{G.good++;ev('copy',{y:!!h,v:G.line[G.line.length-1].v});}}
 function out(p){if(p.bad.length){G.n=Math.max(0,G.n-1);ev('odd',{p:p.bad[0],h:p.how[0]});}else{G.n+=p.v;ev('came',{v:p.v});}}
 function end(lost,why){if(G.over)return;if(!lost){G.line.forEach(function(p){if(!p.bin)out(p);});lost=G.n<G.need;why=lost?'few':'';}G.over=true;G.lost=lost;G.why=why;}
 G.step=function(d){if(G.over)return;G.t+=d;G.stun=Math.max(0,G.stun-d);G.lock=Math.max(0,G.lock-d);if(!G.log[Math.floor(G.t)])G.log[Math.floor(G.t)]=G.n+1;
  var P=G.press;P.t+=d;if(P.st==='fall'&&P.t>=FALL)land();else if(P.st==='down'&&P.t>=.22)G.press={st:'rise',t:0};else if(P.st==='rise'&&P.t>=REC-.22){G.press={st:'up',t:0};ev('ready');}
  if(G.over)return;
  G.line.forEach(function(p){p.t+=d;});G.line=G.line.filter(function(p){if(p.t<4.2)return true;if(!p.bin)out(p);return false;});
  if(G.stage===0&&G.t>=23&&!G.gerry){G.gerry=1;ev('gerry');}
  if(G.stage===0&&G.t>=26){G.stage=1;G.gerry=2;G.bad.place='old';G.hands=G.hands.filter(function(h){return h.part!=='place';});var c=0;G.line.forEach(function(p){if(!p.bin){p.bin=1;p.t=Math.max(p.t,2.2);c++;}});ev('moved',{c:c});}
  if(!G.bison&&G.t>=42){G.bison=true;ev('biscuit');}
  /* her pen on a flat one: it slides off */
  if(G.t>=pen&&G.line.some(function(p){return p.t<1.6&&!p.bin;})&&!G.hands.length&&!G.stun){pen=G.t+19;G.pen=1.7;next=Math.max(next,1.9);ev('pen');}
  if(G.pen)G.pen=Math.max(0,G.pen-d);
  G.hands=G.hands.filter(function(h){h.t+=d;if(h.t<h.d)return true;h.t=0;
   if(h.st==='peek'){h.st='reach';h.d=V.reach*z;ev('reach',{side:h.side});return true;}
   if(h.st==='reach'){h.st='act';h.d=V.act*z;return true;}
   if(h.st==='act'){G.bad[h.part]=h.part==='back'||h.part==='pic'?1+(G.t>=V.small&&R()<.5?1:0):(G.t>=V.small&&R()<.75?2:1);ev('spoilt',{p:h.part});h.st='back';h.d=.4;return true;}
   return false;});
  if(G.stun<=0&&!G.pen){next-=d;if(next<=0){if(G.hands.length<(G.t>=V.two+e*6?2:1)&&G.gerry!==1)hand();next=V.gap*z*(.6+R()*.8)*(G.t>=V.two?.7:1);}}
  if(G.t>=G.T)end(false);};
 /* the most helpful thing to do now */
 G.move=function(){var b=G.anybad(),h=G.hit();if(G.press.st==='fall')return{a:'wait',w:'fall'};if(b.length)return{a:'fix',k:b[0],h:G.bad[b[0]]};if(G.bison&&!G.bis)return{a:'fix',k:'bis'};
  if(G.press.st!=='up')return{a:'wait',w:'rise'};if(G.gerry===1)return{a:'wait',w:'gerry'};if(h){var left=h.st==='act'?h.d-h.t:h.d-h.t+V.act*z;return left>FALL+.03?{a:'press',hand:1}:{a:'wait',w:'hand'};}
  if(G.hands.some(function(q){return q.st==='reach'||q.st==='peek';}))return{a:'wait',w:'hand'};return{a:'press'};};
 return G;}
if(typeof module!=='undefined')module.exports={Duel:Duel,DUEL:DUEL};
