/* You be the worm. Rules only, no drawing.
   Tubes({mode:1})  she drives the worm on a toy copy of the street.
   Tubes({mode:2,map,order,time,ease})  the worm goes her way; she drives her creature and keeps it from Dot until Dot's update is done. */
(function(g){
var CX=8,CY=3;function XY(i){return[96+(i%CX)*168,126+Math.floor(i/CX)*84];}
function near(i){var c=i%CX,r=Math.floor(i/CX),o=[];if(c>0)o.push(i-1);if(c<CX-1)o.push(i+1);if(r>0)o.push(i-CX);if(r<CY-1)o.push(i+CX);return o;}
function key(a,b){return a<b?a+'-'+b:b+'-'+a;}
function Map1(R){R=R||Math.random;var n=CX*CY,E={},seen=[8],st=[8],h=[],i,t;/* a tree, then some short cuts, so there is nearly always a second way round */
 while(st.length){var a=st[st.length-1],o=near(a).filter(function(b){return seen.indexOf(b)<0;});if(!o.length){st.pop();continue;}var b=o[Math.floor(R()*o.length)];E[key(a,b)]=1;seen.push(b);st.push(b);}
 var all=[];for(i=0;i<n;i++)near(i).forEach(function(b){if(b>i&&!E[key(i,b)])all.push(key(i,b));});all.sort(function(){return R()-.5;});all.slice(0,8).forEach(function(k){E[k]=1;});
 var rows=[],last=-1;for(i=1;i<=6;i++){do t=Math.floor(R()*3);while(t===last);last=t;rows.push(t);h.push(t*CX+i);}/* one house in each column, and a seventh in the emptiest */
 do t=Math.floor(R()*3)*CX+2+Math.floor(R()*5);while(h.indexOf(t)>=0);h.push(t);h.sort(function(p,q){return p%CX-q%CX||p-q;});h.push(15);
 var N=[];for(i=0;i<n;i++)N.push(near(i).filter(function(b){return E[key(i,b)];}));return{E:Object.keys(E).map(function(k){return k.split('-').map(Number);}),N:N,h:h,in:8,in2:[4,5,3].filter(function(q){return h.indexOf(q)<0;})[0]||4};}
function dist(a,b){var p=XY(a),q=XY(b);return Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);}
function Tubes(o,R){R=R||Math.random;o=o||{};var M=o.map||Map1(R),two=o.mode===2,ease=o.ease||0;
 var T={M:M,two:two,t:0,ev:[],over:'',h:[],w:[],f:[],gates:{},left:2,order:[],up:0,len:52,want:null,busy:0};
 M.h.forEach(function(n,i){T.h.push({n:n,ill:0,ok:0,was:0,got:0,cd:0});});
 function A(n,v,k){return{n:n,m:null,f:0,v:v,k:k,path:[],d:null};}
 T.house=function(n){return M.h.indexOf(n);};
 T.pos=function(a){var p=XY(a.n);if(a.m==null)return p;var q=XY(a.m),L=dist(a.n,a.m);return[p[0]+(q[0]-p[0])*a.f/L,p[1]+(q[1]-p[1])*a.f/L];};
 function way(a,b,ban){if(a===b)return[];var D=[],P=[],Q=[a],i;for(i=0;i<24;i++)D[i]=1e9;D[a]=0;while(Q.length){Q.sort(function(p,q){return D[p]-D[q];});var c=Q.shift();if(c===b)break;M.N[c].forEach(function(e){var k=D[c]+dist(c,e)+(ban?ban(c,e):0);if(k<D[e]&&k<1e6){D[e]=k;P[e]=c;Q.push(e);}});}
  if(D[b]>1e6)return null;var r=[];for(i=b;i!==a;i=P[i])r.unshift(i);r.len=D[b];return r;}
 function shut(a,b){return T.gates[key(a,b)]?1e7:0;}
 T.way=way;
 function send(a,b,ban){if(a.m==null){var p=way(a.n,b,ban);a.path=p||[];return!!p;}var q=way(a.m,b,ban),r=way(a.n,b,ban),L=dist(a.n,a.m);if(!q&&!r)return false;if(!q||r&&r.len+a.f<q.len+L-a.f){var n=a.n;a.n=a.m;a.m=n;a.f=L-a.f;a.path=r;}else a.path=q;return true;}
 T.send=send;
 function dir(a,b){return b===a+1?'r':b===a-1?'l':b>a?'d':'u';}var OP={l:'r',r:'l',u:'d',d:'u'};
 function to(n,d){return M.N[n].filter(function(e){return dir(n,e)===d;})[0];}
 var me=T.me=A(two?M.h[7]:M.in,two?275+ease*12:240,'me');
 T.go=function(b){me.d=null;T.want=null;send(me,b);};
 T.turn=function(d){me.path=[];T.want=d;if(me.m!=null&&OP[dir(me.n,me.m)]===d){var L=dist(me.n,me.m),n=me.n;me.n=me.m;me.m=n;me.f=L-me.f;}if(me.m!=null)me.d=dir(me.n,me.m);};
 function next(a){if(a.path.length)return a.path.shift();if(a!==me)return null;var e;if(T.want!=null&&(e=to(a.n,T.want))!=null){a.d=T.want;return e;}if(a.d){if((e=to(a.n,a.d))!=null)return e;var s=M.N[a.n].filter(function(q){return dir(a.n,q)!==OP[a.d];});if(s.length===1){a.d=dir(a.n,s[0]);return s[0];}}a.d=null;return null;}
 function move(a,s,arrive){var k=0;while(s>0&&k++<6){if(a.m==null){var e=next(a);if(e==null)return;a.m=e;a.f=0;}if(a!==me&&a.k==='worm'&&T.gates[key(a.n,a.m)]&&a.f<30){a.stuck=1;return;}a.stuck=0;var L=dist(a.n,a.m),q=Math.min(s,L-a.f);a.f+=q;s-=q;if(a.f>=L-.01){a.n=a.m;a.m=null;a.f=0;if(arrive(a))return;}}}
 T.ill=function(){return T.h.filter(function(h){return h.ill;}).length;};T.safe=function(){return T.h.filter(function(h){return!h.was;}).length;};T.got=function(){return T.h.filter(function(h){return h.got;}).length;};
 function catchd(a,b){var p=T.pos(a),q=T.pos(b);return Math.hypot(p[0]-q[0],p[1]-q[1])<30;}
 /* ---------- run 1: she is the worm ---------- */
 function sick(i,mine){var h=T.h[i];if(h.got||h.ok)return;if(i===7&&T.got()<7){if(mine)T.ev.push(['locked',7-T.got()]);return;}h.got=h.ill=1;h.cd=8+R()*3;T.order.push(i);T.ev.push(['ill',i,mine]);if(i===7){T.over='won';}}
 function one(d){if(T.dead>0){T.dead-=d;if(T.dead<=0){var c=T.h.filter(function(h){return h.ill;});if(!c.length){T.over='lost';return;}c.sort(function(p,q){return far(q.n)-far(p.n);});me.n=c[0].n;me.m=null;me.path=[];me.d=null;T.want=null;T.free=1.6;T.ev.push(['again',M.h.indexOf(me.n)]);}}
  else{if(T.free>0)T.free-=d;move(me,me.v*d,function(a){var i=T.house(a.n);if(i>=0)sick(i,1);return T.over;});}
  if(T.over)return;
  T.h.forEach(function(h,i){if(!h.ill||i===7)return;h.cd-=d;if(h.cd<=0&&T.w.length<3){h.cd=9;var j=pick(h.n);if(j>=0){var w=A(h.n,150,'worm');w.to=j;send(w,M.h[j]);T.w.push(w);T.ev.push(['copy',i]);}}});
  T.w.forEach(function(w){move(w,w.v*d,function(a){if(a.n===M.h[w.to]){sick(w.to,0);a.gone=1;return 1;}});if(!w.gone&&w.m==null&&!w.path.length)w.gone=1;});
  [[1.5,23,196,0],[1.5,7,160,1],[11,15,190,2]].forEach(function(q,i){if(T.t>q[0]&&!T.f[i]&&T.f.length===i&&!(i===2&&ease>1)){var f=A(q[1],q[2]-ease*24,'fix');f.job=q[3];T.f.push(f);T.ev.push([i===2?'third':'fixers']);}});
  T.f.forEach(function(f){if(f.rest>0){f.rest-=d;if(f.rest<=0&&f.at!=null){var h=T.h[f.at];if(h.ill){h.ill=0;h.ok=1;T.ev.push(['mend',f.at]);}f.at=null;}return;}
   f.think=(f.think||0)-d;if(f.think<=0){f.think=.45;if(f.job!==1&&!(T.dead>0)){var g=me.m==null?me.n:me.m;if(f.job===2){var on=M.N[g].filter(function(q){return q!==me.n;});if(on.length)g=on[Math.floor(R()*on.length)];}send(f,g);}else{var b=null,m=1e9;T.h.forEach(function(h,i){if(!h.ill)return;var p=way(f.n,h.n);if(p&&p.len<m){m=p.len;b=i;}});if(b!=null){f.to=b;send(f,T.h[b].n);if(f.m==null&&f.n===T.h[b].n){f.rest=2.2+ease*.6;f.at=b;}}}}
   move(f,f.v*d,function(a){var i=T.house(a.n);if(f.job===1&&i>=0&&T.h[i].ill&&i===f.to){f.rest=2.2+ease*.6;f.at=i;return 1;}});
   if(!(T.dead>0)&&!(T.free>0)&&catchd(f,me)){T.dead=1.1;T.ev.push(['caught']);f.rest=1.2;f.at=null;}});
  T.w=T.w.filter(function(w){return!w.gone;});if(T.t>50)T.over='late';}
 function far(n){var m=1e9;T.f.forEach(function(f){var p=way(f.n,n);if(p)m=Math.min(m,p.len);});return m;}
 function pick(n){var b=-1,m=1e9;T.h.forEach(function(h,i){if(h.got||i===7||T.w.some(function(w){return w.to===i;}))return;var p=way(n,h.n);if(p&&p.len<m){m=p.len;b=i;}});return b;}
 /* ---------- run 2: it goes her way ---------- */
 T.seq=(o.order||[0,1,2,3,4,5,6]).filter(function(i){return i!==7;});for(var z=0;z<7;z++)if(T.seq.indexOf(z)<0)T.seq.push(z);T.seq.push(7);
 var pace=Math.max(.88,Math.min(1,34/(o.time||34)))*(1-ease*.09);T.pace=pace;T.max=two&&o.time&&o.time<=34?3:2;
 function target(w){for(var i=0;i<8;i++){var j=T.seq[i],h=T.h[j];if(h.ok||h.ill)continue;if(j!==7&&T.w.some(function(q){return q!==w&&q.to===j;}))continue;return j;}return h&&!h.ok?7:-1;}
 function worm(n,fr){if(T.w.length>=5)return;var w=A(n,(fr?112:128)*pace,'worm');w.to=target(w);w.fr=fr;w.born=T.t;if(w.to<0)return;T.w.push(w);return w;}
 T.in=2.2;T.n2=0;
 function twoStep(d){
  T.up=Math.min(1,T.up+d/T.len);if(T.up>=1){T.over='won';return;}
  Object.keys(T.gates).forEach(function(k){T.gates[k]-=d;if(T.gates[k]<=0){delete T.gates[k];T.ev.push(['open',k]);}});
  T.in-=d;if(T.in<=0){var rush=T.len*(1-T.up)<13,side=T.t>24&&(T.n2++%2===0);T.in=(rush?4.2:T.t>24?5.5:8.5)*(1+ease*.22);if(rush&&!T.rush){T.rush=1;T.ev.push(['rush']);worm(side?M.in:M.in2);}if(side&&!T.side){T.side=1;T.ev.push(['side']);}if(worm(side?M.in2:M.in))T.ev.push(['in',side?1:0]);}
  T.h.forEach(function(h,i){if(!h.ill)return;h.cd-=d;if(h.cd<=0){h.cd=9+ease*2;if(worm(h.n,1))T.ev.push(['copy',i]);}});
  if(T.busy>0){T.busy-=d;if(T.busy<=0){var i=T.house(me.n),h=T.h[i];if(i>=0&&!h.ok&&i!==7){h.ok=1;var w=h.ill;h.ill=0;T.ev.push([w?'heal':'ok',i]);}}}
  else move(me,me.v*d,function(a){var i=T.house(a.n);if(i>=0&&i!==7&&!T.h[i].ok&&(a.d||!a.path.length||T.h[i].ill)){T.busy=T.h[i].ill?1.15:.75;T.full=T.busy;T.ev.push(['start',i]);return 1;}});
  T.w.forEach(function(w){if(w.eat>0){w.eat-=d;if(w.eat<=0){var h=T.h[w.to];if(h.ok)w.eat=0;else{h.ill=h.was=1;h.cd=6.5+ease;T.ev.push(['ill',w.to]);if(w.to===7){T.over='lost';return;}}w.to=-1;}}
   else{var th=w.to<0?null:T.h[w.to];if(!th||th.ok||th.ill&&w.to!==7){w.to=target(w);if(w.to<0){w.gone=1;return;}w.th=0;}
    w.th=(w.th||0)-d;if(w.th<=0){w.th=.5;if(!send(w,M.h[w.to],shut)){send(w,M.h[w.to]);}}
    if(w.m==null&&w.n===M.h[w.to]&&!w.path.length)w.eat=w.to===7?1.5+ease*.4:.8;else move(w,w.v*d,function(a){if(a.n===M.h[w.to]){w.eat=w.to===7?1.5+ease*.4:.8;return 1;}});}
   if(!w.gone&&catchd(w,me)){w.gone=1;T.hits=(T.hits||0)+1;T.ev.push(['hit',T.pos(w),w.to]);}});
  T.w=T.w.filter(function(w){return!w.gone;});if(!T.over&&T.ill()>=4)T.over='flood';}
 T.gate=function(){if(!two||T.busy>0)return 0;if(Object.keys(T.gates).length>=T.max)return 0;var a=me.m!=null?[me.n,me.m]:me.back!=null?[me.n,me.back]:null;if(!a)return 0;T.gates[key(a[0],a[1])]=7;T.ev.push(['shut']);return 1;};
 T.step=function(d){while(d>0&&!T.over){var s=Math.min(.03,d);d-=s;T.t+=s;var p=me.n;if(two)twoStep(s);else one(s);if(me.n!==p)me.back=p;}};
 /* what a sensible girl would do next: a place to go */
 T.advise=function(){var here=me.m==null?me.n:me.m,b=null,m=1e9;
  if(!two){if(T.dead>0)return null;var danger=function(a,b){var c=0;if(T.free>0)return 0;T.f.forEach(function(f){if(f.rest>.6)return;var q=f.m==null?f.n:f.m;if(b===q||b===f.n)c+=900;});return c;};
   T.h.forEach(function(h,i){if(h.got||i===7&&T.got()<7)return;var p=way(here,h.n,danger);if(p&&p.len<m){m=p.len;b=i;}});return b==null?null:{n:M.h[b],i:b};}
  if(T.busy>0)return null;
  T.w.forEach(function(w){var p=way(here,w.eat>0?w.n:w.m==null?w.n:w.m);if(!p)return;var left=w.eat>0?w.eat:(way(w.m==null?w.n:w.m,M.h[Math.max(0,w.to)])||{len:0}).len/w.v,mine=p.len/me.v,v=p.len+left*30-(w.to===7?1600-left*90:0);if(w.to===7?left<7.5:mine<left+1.2&&mine<2.6)if(v<m){m=v;b={n:w.eat>0?w.n:w.m==null?w.n:w.m,w:w};}});if(b)return b;
  T.seq.forEach(function(j,k){var h=T.h[j];if(j===7||h.ok)return;var p=way(here,h.n),v=p.len+(h.ill?-420:k*45);if(v<m){m=v;b={n:h.n,i:j};}});if(b)return b;return here===15?null:{n:15,home:1};};
 return T;}
g.Tubes=Tubes;g.TubeMap=Map1;g.TubeXY=XY;if(typeof module!=='undefined')module.exports={Tubes:Tubes,Map1:Map1};
})(typeof window!=='undefined'?window:globalThis);
