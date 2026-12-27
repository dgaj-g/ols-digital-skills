/* THE WOBBLY TOWER. Rules only. The trolley follows the mouse. People throw things; go under to catch, keep away to dodge.
   Quick moves make the tower sway, a tall one more. Too far and the top falls. A low doorway knocks off whatever is above it.
   Mrs Pringle chases. p = where she is. Every extra on board slows the box, so she gains. A thing thrown off the top lands in her way.
   Second half: her floor polisher breaks loose, shoots under the box and comes back. JUMP it. Every extra on board makes the jump lower.
   spare = seconds to spare. Extras on board use them up. If she reaches the box the run is over. */
(function(g){
/* k: height, width, need owner */
var K={step:{h:26,w:92,who:6},lamp:{h:36,w:52,who:2},words:{h:34,w:84,who:0},bell:{h:28,w:46,who:5},board:{h:22,w:88,who:3},
 horse:{h:58,w:100},bath:{h:46,w:112},tuba:{h:54,w:70},disco:{h:42,w:52},fish:{h:36,w:56},ladder:{h:58,w:40},light:{h:38,w:54}};
var LEGS=[{T:46,need:['step','lamp','words'],extra:['horse','disco','fish','ladder','tuba','light','bath'],doors:[17,35],top:140,gap:1.75,fly:2.0,from:5,base:33,ex:7},
 {T:52,need:['bell','board'],extra:['bath','tuba','light','horse','fish','ladder','disco'],doors:[13,27,42],top:186,gap:1.75,fly:1.9,from:1,base:36,ex:7,charge:[12,24,37]}];
var X0=90,X1=1276,REACH=70,G9=1150,CLR=34,REACHP=78;
function Tower(o){o=o||{};var L=LEGS[o.leg||0],R=o.R||Math.random,ez=Math.min(2,o.ease||0),hd=o.hard||0;
 var T={t:0,T:L.T,leg:o.leg||0,x:o.x||683,v:0,a:0,w:0,stack:(o.stack||[]).slice(),air:[],falls:[],ev:[],over:null,doors:L.doors.map(function(d){return{t:d+Math.round((R()*4-2)*10)/10,top:L.top+ez*16-(hd>1?10:0)+Math.round(R()*16-8),done:0};}),p:-260,stun:0,hits:0,ch:null,pol:null,jy:0,jv:0,jumps:0,crash:0,spare:o.spare===undefined?30:o.spare,shots:[],charges:(L.charge||[]).map(function(c){return c+Math.round((R()*3-1.5)*10)/10;}),need:(o.keep||[]).concat(L.need),dropped:0,best:0};
 /* the plan of throws: needs spread out, extras between */
 var ex=[],n=Math.floor((L.T-3)/(L.gap*(1+ez*.2))),plan=[],mix=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),z=a[i];a[i]=a[j];a[j]=z;}return a;};
 while(ex.length<n)ex=ex.concat(mix(L.extra));
 var miss=T.need.filter(function(k){return!T.stack.some(function(s){return s===k;});}),at=miss.map(function(_,i){return 1+Math.round(i*(n*.62)/Math.max(1,miss.length))+Math.floor(R()*2);}),last=683;
 mix(miss).forEach(function(k,i){plan[at[i]]=k;});for(var i=0;i<n;i++)if(!plan[i])plan[i]=ex.shift();
 T.plan=plan.map(function(k,i){return{t:.8+i*(L.gap*(1+ez*.2)),k:k};});T.again={};
 T.h=function(){return T.stack.reduce(function(s,k){return s+K[k].h;},0);};
 T.has=function(k){return T.stack.indexOf(k)>=0;};T.met=function(){return T.need.filter(T.has);};T.extras=function(){return T.stack.filter(function(k){return T.need.indexOf(k)<0;});};
 T.lim=function(){return Math.max(.2,.5-T.h()*.00115);};
 T.nextDoor=function(){return T.doors.find(function(d){return!d.done;});};
 function again(k){if(T.need.indexOf(k)<0)return;var c=T.again[k]=(T.again[k]||0)+1,t=T.t+3.4+R()*1.4;if(c<3+ez&&t+L.fly<T.T-.3)T.plan.push({t:t,k:k,re:c});else T.ev.push(['gone',k]);T.plan.sort(function(a,b){return a.t-b.t;});}
 function off(why){var k=T.stack.pop();if(!k)return;T.falls.push({k:k,x:T.x+Math.sin(T.a)*T.h(),y:T.h(),vx:(T.a>0?1:-1)*(120+R()*160),vy:60,t:0,why:why,n:T.dropped++});T.ev.push(['off',k,why]);again(k);}
 /* a click whips out the highest thing nobody needs, wherever it is. The more on top of it, the bigger the jolt. */
 T.ammo=function(){for(var i=T.stack.length-1;i>=0;i--)if(T.need.indexOf(T.stack[i])<0)return i;return -1;};
 T.drop=function(){var i=T.ammo();if(T.over||i<0)return false;var k=T.stack[i],y=T.stack.slice(0,i).reduce(function(z,q){return z+K[q].h;},0);T.w+=(T.a>0?1:-1)*.22*(T.stack.length-1-i);T.stack.splice(i,1);T.shots.push({k:k,x:T.x-70,y:y+20,t:0});T.dropped++;T.ev.push(['shot',k]);return true;};
 /* the jump: 104 high with nothing extra on board, 15 lower for each extra. It has to clear CLR. */
 T.high=function(){return Math.max(24,104-15*T.extras().length);};
 T.jump=function(){if(T.over||!T.leg||T.jy>0||T.jv>0)return false;T.jv=Math.sqrt(2*G9*T.high());T.jumps++;T.ev.push(['jump']);return true;};
 function polish(dt){var q=T.pol,o=q.x;if(q.wait>0){q.wait=Math.max(0,q.wait-dt);return;}q.x+=q.v*dt;
  if(!q.hit&&Math.abs(q.x-T.x)<REACHP){if(T.jy<CLR-ez*8){q.hit=1;T.crash++;T.ev.push(['crash']);off('crash');if(T.stack.length>3&&!ez)off('crash');T.w+=q.v>0?.45:-.45;T.p+=90-ez*30;}else q.over=1;}
  if(q.over&&!q.said&&Math.abs(q.x-T.x)>=REACHP){q.said=1;T.ev.push(['clear']);}
  if(q.v>0&&q.x>1500){q.v=-q.v*.9;q.wait=.5;q.hit=q.over=q.said=0;T.ev.push(['back']);}
  else if(q.v<0&&q.x<Math.max(-160,T.p+46)){if(T.p>-120&&q.over){T.stun=1.6;T.kb=520;T.ev.push(['bowl',T.p]);}T.pol=null;T.ch=null;}}
 T.step=function(dt,aim){if(T.over)return;T.t+=dt;T.spare=Math.max(0,T.spare-(.6-ez*.12)*T.extras().length*dt);if(T.spare<=0){T.over='late';return;}
  if(T.jv>0||T.jy>0){T.jv-=G9*dt;T.jy+=T.jv*dt;if(T.jy<=0){T.jy=0;T.jv=0;T.w+=(T.a>=0?1:-1)*.12;T.ev.push(['land']);}}
aim=Math.max(X0,Math.min(X1,aim));
  var want=Math.max(-760,Math.min(760,(aim-T.x)*5)),ac=Math.max(-2600,Math.min(2600,(want-T.v)*9));T.v+=ac*dt;T.x+=T.v*dt;
  var h=T.h(),k=26/(1+h/75),c=1.5;T.w+=(-k*T.a-c*T.w-ac*.00052*(.45+h/105))*dt;T.a+=T.w*dt;
  /* the chase */
  if(T.stun>0){T.stun-=dt;T.p=Math.max(-260,T.p-(T.kb||0)*dt/1.3);}else if(T.t>L.from){var c9=T.ch;
   if(!c9&&T.charges.length&&T.t>=T.charges[0]){T.charges.shift();T.ch=c9={t:0,back:0};T.p=Math.max(T.p,-70);T.ev.push(['warn']);}
   if(c9){c9.t+=dt;if(c9.t>=1.7+ez*.4&&!c9.go){c9.go=1;T.pol={x:T.p+46,v:560-ez*70,wait:0};T.ev.push(['charge']);}}
   if(!c9||c9.go)T.p+=(L.base+L.ex*T.extras().length)*(1-ez*.22)*(1+.1*hd)*dt;}
  if(T.pol)polish(dt);
  T.shots=T.shots.filter(function(q){q.t+=dt;q.x-=430*dt;var z=T.pol;if(z&&!z.wait&&z.x<T.x&&q.x<z.x+40&&q.x>z.x-60){T.hits++;T.ev.push(['hit',q.k,1,z.x]);T.pol=null;T.ch=null;return false;}if(q.x>T.p+46)return true;if(T.p>-30){T.hits++;T.ev.push(['hit',q.k,T.ch&&!T.pol?1:0]);T.kb=T.ch&&!T.pol?420:240;T.stun=1.3;if(!T.pol)T.ch=null;}return false;});
  if(T.p>T.x-165){T.over='caught';T.ev.push(['caught']);return;}
  if(T.stack.length>1&&Math.abs(T.a)>T.lim()){off('sway');if(T.stack.length>3)off('sway');T.a*=.45;T.w*=-.2;}
  while(T.plan.length&&T.plan[0].t<=T.t){var p=T.plan.shift(),d,x,tr=60;var lo=Math.max(X0+60,Math.min(620,T.p+330));do{x=lo+R()*(X1-60-lo);d=Math.abs(x-last);}while(--tr>0&&(d<150||d>620||Math.abs(x-T.x)<150));last=x;T.air.push({k:p.k,x:x,t:0,T:L.fly*(1+ez*.2),re:p.re||0,from:x+(R()<.5?-1:1)*(150+R()*120)});T.ev.push(['throw',p.k,p.re||0]);if(T.need.indexOf(p.k)>=0&&!ez&&T.plan[0]&&T.need.indexOf(T.plan[0].k)<0){var z=T.plan.shift(),sd=x<X0+230?1:x>X1-230?-1:R()<.5?-1:1;T.air.push({k:z.k,x:x+sd*(118+R()*30),t:-.25,T:L.fly,re:0,from:x-sd*190});T.ev.push(['throw',z.k,0]);}}
  T.air=T.air.filter(function(q){q.t+=dt;if(q.t<q.T)return true;if(Math.abs(q.x-T.x-Math.sin(T.a)*T.h()*.6)<REACH+ez*14&&T.stack.length<9){T.stack.push(q.k);T.w+=(q.x-T.x)*.0022;T.ev.push(['on',q.k]);T.best=Math.max(T.best,T.stack.length);}else{T.falls.push({k:q.k,x:q.x,y:0,vx:0,vy:0,t:0,why:'miss',n:0});T.ev.push(['miss',q.k]);again(q.k);}return false;});
  T.doors.forEach(function(d){d.x=683+(d.t-T.t)*330;if(!d.done&&d.x<=T.x){d.done=1;var n=0;while(T.h()>d.top){off('door');n++;}T.ev.push(['door',n]);if(n)T.w+=.5;}});
  if(T.t>=T.T)T.over=T.met().length===T.need.length?'won':'lost';};
 return T;}
Tower.CLR=CLR;Tower.K=K;Tower.LEGS=LEGS;g.Tower=Tower;if(typeof module!=='undefined')module.exports=Tower;
})(typeof window==='undefined'?globalThis:window);
