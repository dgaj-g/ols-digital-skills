/* THE GOOSE, LIVE: rules only. She lays the cables; geese bite them; Barry (her mouse) chases geese and mends bites. */
(function(g){'use strict';
var N=[[330,150],[680,150],[1030,150],[1030,275],[680,275],[330,275],[110,212],[855,212]],NAME=['lights','music','tub','telly','oven','fan','router','switch'],PX=80,OUT=[[1400,215],[1400,120],[-40,290]];
function len(a,b){return Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1])/PX;}
function Lay(max){var s={max:max,E:[],used:0};function tot(){s.used=s.E.reduce(function(t,e){return t+len(e[0],e[1]);},0);}
 s.has=function(a,b){for(var i=0;i<s.E.length;i++){var e=s.E[i];if(e[0]===a&&e[1]===b||e[0]===b&&e[1]===a)return i;}return -1;};
 s.add=function(a,b){if(a===b||a<0||b<0)return'none';if(s.has(a,b)>=0)return'same';if(s.used+len(a,b)>s.max+.05)return'long';s.E.push([a,b]);tot();return'ok';};
 s.cut=function(i){s.E.splice(i,1);tot();};s.clear=function(){s.E=[];tot();};
 s.on=function(){return on(s.E,{});};s.all=function(){return s.on().length===6;};return s;}
function on(E,cut){var o={6:1},ch=true;while(ch){ch=false;E.forEach(function(e,i){if(cut[i])return;if(o[e[0]]&&!o[e[1]])o[e[1]]=ch=1;else if(o[e[1]]&&!o[e[0]])o[e[0]]=ch=1;});}return[0,1,2,3,4,5].filter(function(n){return o[n];});}
/* what she made: line, ring, star or her own */
function shape(E){var d=[0,0,0,0,0,0,0,0];E.forEach(function(e){d[e[0]]++;d[e[1]]++;});if(d[7]>=5)return'star';var tri=E.length>=on(E,{}).length+(d[7]?2:1);return tri?'ring':Math.max.apply(0,d)<=2?'line':'own';}
function Party(o,R){R=R||Math.random;var s={E:o.E,T:o.T,t:0,m:100,cut:{},b:{x:680,y:212,tx:680,ty:212,dir:1,fix:-1,ft:0},G:[],ev:[],over:'',sum:0,bites:0,caught:0,worst:0},at=o.geese.slice();
 function ev(k,a){s.ev.push([k,a]);}
 s.mid=function(e,u){var a=N[e[0]],b=N[e[1]];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];};
 s.onn=function(c){return on(s.E,c||s.cut);};
 function pick(q){var c=[];s.E.forEach(function(e,i){if(s.cut[i]||s.G.some(function(z){return z!==q&&z.e===i;}))return;var u=.3+R()*.4,p=s.mid(e,u),cc=Object.assign({},s.cut);cc[i]=1;var dam=s.onn().length-s.onn(cc).length,far=Math.hypot(p[0]-s.b.x,p[1]-s.b.y);c.push([(1+dam*.7)*(.35+Math.min(1,far/500))*(.5+R()),i,p]);});if(!c.length){q.e=-1;return;}c.sort(function(a,b){return b[0]-a[0];});q.e=c[0][1];q.p=c[0][2];q.w=0;}
 s.step=function(dt){if(s.over)return;s.t+=dt;var b=s.b,dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy),v=o.vb||300;if(d>2){var u=Math.min(1,v*dt/d);b.x+=dx*u;b.y+=dy*u;if(Math.abs(dx)>4)b.dir=dx>0?1:-1;}b.run=d>6;
  while(at.length&&s.t>at[0]){at.shift();var h=OUT[s.G.length%3];s.G.push({x:h[0],y:h[1],hx:h[0],hy:h[1],e:-1,out:0,w:0,dir:-1});ev('goose',s.G.length);}
  s.G.forEach(function(q){if(q.out>0){q.out-=dt;var ox=q.hx-q.x,oy=q.hy-q.y,od=Math.hypot(ox,oy);if(od>4){var k=Math.min(1,430*dt/od);q.x+=ox*k;q.y+=oy*k;q.dir=ox>0?1:-1;}return;}
   if(q.e<0||s.cut[q.e])pick(q);if(q.e<0)return;
   if(Math.hypot(q.x-b.x,q.y-b.y)<48){q.out=o.away||4;q.e=-1;q.w=0;s.caught++;ev('caught',q);return;}
   var gx=q.p[0]-q.x,gy=q.p[1]-q.y,gd=Math.hypot(gx,gy);if(gd>5){var z=Math.min(1,(o.vg||150)*dt/gd);q.x+=gx*z;q.y+=gy*z;q.dir=gx>0?1:-1;q.w=0;}else{q.w+=dt;if(q.w>=(o.wind||1.1)){var was=s.onn();s.cut[q.e]=q.p;var now=s.onn();s.bites++;var lost=was.filter(function(n){return now.indexOf(n)<0;});s.worst=Math.max(s.worst,lost.length);ev('bite',{e:q.e,p:q.p,lost:lost});q.e=-1;q.w=0;}}});
  var f=-1;Object.keys(s.cut).forEach(function(i){var p=s.cut[i];if(Math.hypot(p[0]-b.x,p[1]-b.y)<44)f=+i;});if(f!==b.fix){b.fix=f;b.ft=0;}if(f>=0){b.ft+=dt;if(b.ft>=(o.mend||1.2)){var w0=s.onn();delete s.cut[f];b.fix=-1;ev('mend',s.onn().filter(function(n){return w0.indexOf(n)<0;}));}}
  var n=s.onn().length;s.sum+=n/6*dt;s.m=Math.min(100,s.m-(6-n)*(o.dr||1.9)*dt+(n===6?2.2*dt:0));if(s.m<=0){s.m=0;s.over='lost';ev('lost');}else if(s.t>=s.T){s.over='won';ev('won');}};
 s.score=function(){return Math.round(100*s.sum/Math.max(.01,s.t));};return s;}
var LV=[{max:26,T:40,geese:[1.5,7,22],dr:2.4,vg:165},{max:34,T:45,geese:[1.5,7,16,26],dr:2.6}];
g.W={N:N,NAME:NAME,PX:PX,Lay:Lay,Party:Party,on:on,shape:shape,len:len,LV:LV};if(typeof module!=='undefined')module.exports=g.W;
})(typeof window==='undefined'?global:window);
