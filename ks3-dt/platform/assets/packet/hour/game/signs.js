/* "The signposts": rules only. Everybody follows the signs. */
(function(g){'use strict';
var N={A:[130,196],B:[385,122],C:[385,264],D:[640,192],F:[890,122],G:[890,264],H:[1110,194],Z:[1262,194]},
 E=[['A','B'],['A','C'],['B','C','spring'],['B','D'],['C','D'],['B','F','puffins'],['C','G','ponies'],['D','F'],['D','G'],['F','G','words'],['F','H'],['G','H'],['H','Z']];
var R=E.map(function(e,i){var a=N[e[0]],b=N[e[1]];return{i:i,a:e[0],b:e[1],s:e[2]||null,len:Math.hypot(a[0]-b[0],a[1]-b[1])};});
var OUT={};Object.keys(N).forEach(function(n){OUT[n]=R.filter(function(r){return r.a===n||r.b===n;}).map(function(r){return r.i;}).sort(function(i,j){return ang(n,i)-ang(n,j);});});
function oth(r,n){return R[r].a===n?R[r].b:R[r].a;}
function ang(n,i){var o=oth(i,n);return Math.atan2(N[o][1]-N[n][1],N[o][0]-N[n][0]);}
var HOLD={spring:6,puffins:5,ponies:5,words:8},SEE=46;
var RUN={one:{nan:44,van:84,start:'A',vans:[['cake',2],['balloons',15],['lights',28]],strikes:3},
 two:{nan:45,van:90,start:'A',vans:[['cake',2],['band',13],['chairs',24],['sheep',35],['cousins',46]],strikes:4,cut:{t:20,road:11}}};
function Signs(o){var s={t:0,o:o,sign:{A:0,B:5,C:6,D:7,F:10,G:11,H:12},mv:[],used:{},seen:{},saw:{},x:0,ev:[],over:null,inn:0,shut:{},cross:0,clicks:0};
 function ev(k,a){s.ev.push([k,a,s.t]);}
 s.exits=function(n){return OUT[n].filter(function(i){return!s.shut[i];});};
 s.turn=function(n){var x=s.exits(n),i=x.indexOf(s.sign[n]);s.sign[n]=x[(i+1)%x.length];s.clicks++;ev('turn',n);};
 function put(m,r,from){m.r=r;m.from=from;m.to=oth(r,from);m.d=0;if(m.nan){if(s.used[r]&&!s.home){strike('again');}s.used[r]=1;m.sight=R[r].s&&!s.seen[R[r].s]?R[r].s:null;}}
 function strike(k,a){if(s.home)return;s.x++;s.cross=2.2;ev('strike',{k:k,v:a,n:s.x});if(s.x>=(o.strikes||3)){s.home=1;ev('fed');}}
 s.pos=function(m){var a=N[m.from],b=N[m.to],k=Math.min(1,m.d/R[m.r].len);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};
 s.nan={nan:1,k:'nan'};put(s.nan,s.sign[o.start],o.start);s.mv.push(s.nan);
 s.path=function(n,ban){var q={},pq=[[0,n,null]];while(pq.length){pq.sort(function(a,b){return a[0]-b[0];});var c=pq.shift();if(q[c[1]])continue;q[c[1]]=c;if(c[1]==='Z')break;OUT[c[1]].forEach(function(i){if(!s.shut[i])pq.push([c[0]+R[i].len+(ban&&ban[i]||0),oth(i,c[1]),c[2]==null?i:c[2]]);});}return q.Z?[q.Z[0],q.Z[2]]:[1e9,null];};
 s.step=function(dt){if(s.over)return;s.t+=dt;if(s.cross>0)s.cross-=dt;
  o.vans.forEach(function(v,i){if(!v.go&&s.t>=v[1]&&!s['v'+i]){s['v'+i]=1;var m={k:v[0]};put(m,s.sign[o.start],o.start);s.mv.push(m);ev('van',v[0]);}});
  if(o.cut&&!s.cutd&&s.t>=o.cut.t){s.cutd=1;s.shut[o.cut.road]=1;Object.keys(s.sign).forEach(function(n){if(s.shut[s.sign[n]])s.sign[n]=s.exits(n)[0];});s.mv.forEach(function(m){if(m.r===o.cut.road){var f=m.from;m.from=m.to;m.to=f;m.d=R[m.r].len-m.d;}});ev('cut',o.cut.road);}
  s.mv=s.mv.filter(function(m){var v=m.nan?o.nan*(s.home?1.7:1):o.van;
   if(m.nan&&m.hold>0){m.hold-=dt;if(m.hold<=0)ev('go',m.look);return true;}
   m.d+=v*dt;if(m.sight&&m.d>=R[m.r].len*.5){s.seen[m.sight]=1;m.look=m.sight;m.sight=null;if(!s.home){m.hold=(o.hold||1)*HOLD[m.look];ev('sight',m.look);}}
   if(m.d<R[m.r].len)return true;var n=m.to;
   if(n==='Z'){if(m.nan){s.over=s.inn>=o.vans.length?'won':'home';ev(s.over);}else{s.inn++;ev('in',m.k);if(s.inn>=o.vans.length){s.over='won';ev('won');}return false;}return true;}
   var r=m.nan&&s.home?s.path(n)[1]:n==='Z'?12:s.sign[n];put(m,r,n);ev('at',{m:m.k,n:n});return true;});
  var p=s.pos(s.nan);s.mv.forEach(function(m){if(m.nan||s.saw[m.k])return;var q=s.pos(m);if(m.r===s.nan.r&&Math.hypot(p[0]-q[0],p[1]-q[1])<SEE){s.saw[m.k]=1;strike('saw',m.k);}});};
 /* the best next road for one walker, used by the help and the bots */
 s.want=function(m){var n=m.to;if(n==='Z')return null;if(!m.nan){var ban={};ban[s.nan.r]=s.nan.hold>0||s.nan.from!==n?900:250;return s.path(n,ban)[1];}
  var busy={};s.mv.forEach(function(v){if(!v.nan)busy[v.r]=1;});
  function best(at,used,dep){var top=[0,null];if(dep>9)return top;s.exits(at).forEach(function(i){if(used[i]||i===12)return;used[i]=1;var q=best(oth(i,at),used,dep+1),v=R[i].len/o.nan+(R[i].s&&!s.seen[R[i].s]?HOLD[R[i].s]:0)+q[0]-(dep===0&&busy[i]?25:0);used[i]=0;if(v>top[0]||top[1]==null)top=[v,i];});return top;}
  var w=best(n,Object.assign({},s.used),0)[1];if(w==null)w=s.exits(n).filter(function(i){return i!==12;}).sort(function(a,b){return(a===m.r)-(b===m.r);})[0];return w;};
 s.eta=function(m){return(R[m.r].len-m.d)/(m.nan?o.nan:o.van)+(m.hold>0?m.hold:0)+(m.nan&&m.sight?HOLD[m.sight]*(o.hold||1):0);};
 /* the next sign that needs turning. Vans are looked at all the way to 90, so there is always time to get a road ready */
 s.next=function(){var first={},go=s.mv.filter(function(m){return m.to!=='Z'&&!(m.nan&&s.home);}),jobs=[];
  function add(n,r,m,t){if(r!=null)jobs.push({n:n,r:r,m:m,eta:t});}
  go.forEach(function(m){var t=s.eta(m),n=m.to,r=s.want(m),c=0;add(n,r,m,t);if(m.nan)return;while(r!=null&&c++<6){t+=R[r].len/o.van;n=oth(r,n);if(n==='Z')break;r=s.path(n)[1];add(n,r,m,t);}});
  jobs.sort(function(a,b){return a.eta-b.eta;});for(var i=0;i<jobs.length;i++){var q=jobs[i];if(first[q.n])continue;first[q.n]=1;if(s.sign[q.n]!==q.r)return q;}return null;};
 return s;}
/* signs to start a go with: if she touches nothing, Nan gets home first. Doing nothing must never win. */
function Idle(o,sg){var s=Signs(o),n=0;Object.assign(s.sign,sg);while(!s.over&&n++<9000)s.step(.05);return s.over;}
function Fair(o){var s=Signs(o),K=Object.keys(s.sign).filter(function(n){return n!==o.start;}),i,sg=Object.assign({},s.sign);for(i=0;i<60&&Idle(o,sg)!=='home';i++){var n=K[(i*3+i/7|0)%K.length],x=OUT[n];sg[n]=x[(x.indexOf(sg[n])+1)%x.length];}Object.assign(s.sign,sg);return s;}
g.Fair=Fair;g.Signs=Signs;g.SG={N:N,R:R,OUT:OUT,oth:oth,ang:ang,HOLD:HOLD,RUN:RUN};if(typeof module!=='undefined')module.exports=g.SG,g.SG.Signs=Signs,g.SG.Fair=Fair;
})(typeof window!=='undefined'?window:globalThis);
