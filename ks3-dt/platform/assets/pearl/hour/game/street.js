/* street.js: the people. They come along the street, stop and look, get bored, go in, or go over to MegaMax. What they do always follows from what is on the screens. */
var MO={f:'laugh',l:'love',s:'scared',w:'wow',d:'sad'},EM={f:'😂',l:'❤️',s:'😱',w:'🤩',d:'😢'};
var Street=(function(){
var P=[],Sx={heat:0,k:null,since:0,seen:{},n:0},o={};
function top(m){var b=null;Object.keys(m||{}).forEach(function(k){if(!b||m[k]>m[b])b=k;});return b;}
function add(q){q=q||{};var p=Toy.person(q.look);p.x=q.x==null?(Math.random()<.5?-1:1)*(9+Math.random()*2):q.x;p.z=q.z==null?2.2+Math.random()*3.2:q.z;p.st=q.st||'walk';p.dir=p.x<0?1:-1;if(q.dir)p.dir=q.dir;p.sp=q.sp||1.25+Math.random()*.5;p.at=0;p.love=q.love||null;p.say=null;P.push(p);p.g.position.set(p.x,0,p.z);return p;}
function gone(p){p.del();P.splice(P.indexOf(p),1);}
function go(p,x,z,then){p.st='go';p.tx=x;p.tz=z;p.then=then;}
function toward(p,x,z){return Math.atan2(x-p.x,z-p.z);}
function say(p,t,ms){p.say=t;p.sayT=S.t+(ms||1300)/1000;}
var api={P:P,add:add,gone:gone,go:go,say:say,top:top,o:o,toward:toward,
 clear:function(){P.slice().forEach(gone);api.brain=null;},
 enter:function(p,s,cb){go(p,s.door.x,s.door.z+.5,function(){go(p,s.door.x,s.door.z-.6,function(){gone(p);cb&&cb(p);});});},
 face:function(p,s){var g=s.g.position;p.ry=toward(p,g.x,g.z);},
 /* seats on the pavement in front of the Pearl */
 spot:function(i){var r=i%4,c=Math.floor(i/4);return[-4.6+r*1.12+(c%2)*.5,1.6+c*.95];},
 tick:function(d){for(var i=P.length-1;i>=0;i--){var p=P[i],mv=false;if(!p)continue;if(p.st==='walk'){p.x+=p.dir*p.sp*d;p.ry=p.dir*1.35;mv=true;if(Math.abs(p.x)>11.5&&p.x*p.dir>0){gone(p);if(api.off)api.off(p);continue;}}
  else if(p.st==='go'){var dx=p.tx-p.x,dz=p.tz-p.z,L=Math.hypot(dx,dz),v=(p.fast||2.6)*d;if(L<=v){p.x=p.tx;p.z=p.tz;p.st='stay';var t=p.then;p.then=null;if(t)t(p);}else{p.x+=dx/L*v;p.z+=dz/L*v;p.ry=Math.atan2(dx,dz);mv=true;}}
  if(P.indexOf(p)<0)continue;if(api.brain)api.brain(p,d);p.tick(d,mv);}},
 over:function(){P.forEach(function(p){var q=Toy.px(p.x,1.95*p.s,p.z);if(p.say&&S.t<p.sayT)bub(p.say,q[0],q[1]-14,16);else if(p.love)bub(EM[p.love],q[0],q[1]-14,18);if(p.bar!=null&&!(p.say&&S.t<p.sayT)&&!p.love)meter(q[0]-22,q[1]-6,44,11,p.bar,p.bar>.35?'#17a673':'#e8123c');});}};
return api;})();
/* how much a clip holds people: strong when it is new, fades as it runs, weak when they have just seen it */
var Hold={h:{},n:0,k:null,t:0,reset:function(){Hold.h={};Hold.n=0;Hold.k=null;Hold.t=0;},
 cut:function(k){var ago=Hold.h[k]==null?99:Hold.n-Hold.h[k];Hold.fast=Hold.k&&Hold.t<.55;Hold.again=ago<4;Hold.pow=(Hold.again?.35:1)*(CL[k].dull?.3:1);Hold.k=k;Hold.t=0;Hold.n++;Hold.h[k]=Hold.n;},
 at:function(){if(!Hold.k)return 0;var c=CL[Hold.k],g=Math.max(1.5,Math.min(2.8,c.n*.85));return Hold.t<g?Hold.pow:Math.max(0,Hold.pow*(1-(Hold.t-g)/1.1));},tick:function(d){Hold.t+=d;}};
