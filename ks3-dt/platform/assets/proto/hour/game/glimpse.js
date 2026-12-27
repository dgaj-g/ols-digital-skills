/* The bus. A poster drives past. Draw where its boxes were. That is a wireframe. No page in here. */
(function(g){
var W=200,H=250;/* one page, in its own small units */
function lay(R,n){for(var z=0;z<400;z++){var b=[],i,ok=1;for(i=0;i<n&&ok;i++){var w=[50,80,110,170][Math.floor(R()*4)],h=[34,50,70,100][Math.floor(R()*4)],a=Math.round(R()*(W-20-w)/10)*10+10,c=Math.round(R()*(H-20-h)/10)*10+10,r={x:a,y:c,w:w,h:h};ok=!b.some(function(q){return r.x<q.x+q.w+10&&q.x<r.x+r.w+10&&r.y<q.y+q.h+10&&q.y<r.y+r.h+10;});b.push(r);}if(ok)return b;}return lay(R,n-1);}
function over(a,b){var w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(w<=0||h<=0)return 0;var i=w*h;return i/(a.w*a.h+b.w*b.h-i);}
function mark(want,got){var p=[],s=0,i,j;want.forEach(function(w,a){got.forEach(function(q,b){p.push([over(w,q),a,b]);});});p.sort(function(a,b){return b[0]-a[0];});var ua={},ub={};p.forEach(function(q){if(q[0]>0&&!ua[q[1]]&&!ub[q[2]]){ua[q[1]]=ub[q[2]]=1;s+=Math.min(1,q[0]*1.15);}});return Math.round(100*s/Math.max(want.length,got.length));}
function Glimpse(o){o=o||{};var R=o.rnd||Math.random,lv=o.level||0,G={t:0,over:0,ev:[],n:0,score:0,miss:0,st:'bus',lv:lv,draw:[],cur:null,look:0};
 function ev(k,a){G.ev.push(Object.assign({k:k},a||{}));}
 function bus(){G.st='bus';G.t=0;var n=G.n;G.want=lay(R,Math.min(6,2+Math.floor((n+lv)/2)));G.see=Math.max(1.6,3.2-n*.18-lv*.2);G.skin=Math.floor(R()*5);G.kinds=G.want.map(function(){return Math.floor(R()*4);});G.draw=[];G.cur=null;G.dir=n%2?-1:1;ev('bus');}
 bus();
 G.start=function(p){if(G.st!=='draw'||G.draw.length>=G.want.length)return;G.cur={a:p,b:p};};
 G.drag=function(p){if(G.cur)G.cur.b=p;};
 G.up=function(){var c=G.cur;G.cur=null;if(!c||G.st!=='draw')return;var x=Math.max(0,Math.min(c.a[0],c.b[0])),y=Math.max(0,Math.min(c.a[1],c.b[1])),r={x:x,y:y,w:Math.min(W,Math.max(c.a[0],c.b[0]))-x,h:Math.min(H,Math.max(c.a[1],c.b[1]))-y};if(r.w<14||r.h<14){ev('tiny');return;}G.draw.push(r);ev('box');};
 G.undo=function(){if(G.st==='draw'&&G.draw.length){G.draw.pop();ev('undo');}};
 G.done=function(){if(G.st!=='draw')return;G.cur=null;G.pct=mark(G.want,G.draw);G.st='show';G.t=0;if(G.pct<34+lv*5){G.miss++;ev('bad',{p:G.pct});}else ev(G.pct>=80?'great':'good',{p:G.pct});G.score+=G.pct;};
 G.step=function(d){if(G.over)return;G.t+=d;if(G.st==='bus'&&G.t>=G.see+1.4){G.st='draw';G.t=0;G.lim=5+G.want.length*2.6-lv*.5;ev('draw');}
  else if(G.st==='draw'&&G.t>=G.lim)G.done();else if(G.st==='show'&&G.t>=2.6){G.n++;if(G.miss>=2){G.over=1;G.lost=1;ev('lost');}else if(G.n>=6){G.over=1;ev('end');}else bus();}};
 G.move=function(){return G.st==='bus'?{a:'look'}:G.st==='show'?{a:'see'}:G.draw.length<G.want.length?{a:'draw',i:G.draw.length}:{a:'done'};};
 return G;}
g.Glimpse=Glimpse;g.GLX={W:W,H:H,mark:mark};})(typeof window!=='undefined'?window:module.exports);
