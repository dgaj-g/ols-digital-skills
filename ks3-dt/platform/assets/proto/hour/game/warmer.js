/* Ask Gerry. She is inside the box and cannot see. Ring, and he points. He also changes his mind. No page in here. */
(function(g){
var NX=13,NY=5;
function Warmer(o){o=o||{};var R=o.rnd||Math.random,lv=o.level||0,G={T:60,t:0,lv:lv,x:6,y:2,fx:6,fy:2,found:0,mood:1,over:0,ev:[],ask:0,trail:[],mv:0,said:null,flip:0,stools:[],asks:0};
 function ev(k,a){G.ev.push(Object.assign({k:k},a||{}));}function stool(a,b){return G.stools.some(function(s){return s[0]===a&&s[1]===b;});}
 function place(far){for(var i=0;i<300;i++){var a=Math.floor(R()*NX),b=Math.floor(R()*NY),d=Math.abs(a-G.x)+Math.abs(b-G.y);if(d>=far&&!stool(a,b)){G.gx=a;G.gy=b;return;}}}
 for(var i=0;i<4+lv*2;i++){var a=Math.floor(R()*NX),b=Math.floor(R()*NY);if(Math.abs(a-6)+Math.abs(b-2)>1&&!stool(a,b)&&!stool(a-1,b-1)&&!stool(a+1,b+1)&&!stool(a-1,b+1)&&!stool(a+1,b-1))G.stools.push([a,b]);}
 function fresh(){place(5);G.changed=0;G.flip=G.found>0&&R()<.42+lv*.08?1.6+R()*1.6:0;G.said=null;G.since=0;}fresh();
 G.dir=function(k){if(G.over||G.mv>0||G.ask>0)return;var d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(!d)return;var a=G.x+d[0],b=G.y+d[1];if(a<0||b<0||a>=NX||b>=NY)return;if(stool(a,b)){G.mv=.7;G.mood-=.05;ev('bump',{a:a,b:b});return;}G.trail.push([G.x,G.y]);if(G.trail.length>9)G.trail.shift();G.fx=G.x;G.fy=G.y;G.x=a;G.y=b;G.mv=.17;G.mm=.17;};
 G.ring=function(){if(G.over||G.ask>0)return;G.ask=.75;G.asks++;var dx=G.gx-G.x,dy=G.gy-G.y;G.said={dx:Math.sign(dx),dy:Math.sign(dy),far:Math.abs(dx)+Math.abs(dy),t:0,ch:G.changed};G.changed=0;ev('ask',{ch:G.said.ch});};
 G.step=function(d){if(G.over)return;G.t+=d;G.since+=d;if(G.mv>0)G.mv=Math.max(0,G.mv-d);if(G.ask>0)G.ask=Math.max(0,G.ask-d);if(G.said)G.said.t+=d;
  if(G.flip>0&&G.since>=G.flip){G.flip=0;G.old=[G.gx,G.gy];place(4);G.changed=1;}
  if(G.old&&G.changed&&G.x===G.old[0]&&G.y===G.old[1]&&G.mv<=0){G.old=null;ev('stale');}
  G.mood-=d*(.036+lv*.009+G.t/4500);if(G.x===G.gx&&G.y===G.gy&&G.mv<=0){G.found++;G.mood=Math.min(1,G.mood+.5);G.trail=[];ev('found');fresh();}
  if(G.mood<=0){G.mood=0;G.over=1;G.lost=1;ev('lost');}else if(G.t>=G.T){G.over=1;ev('end');}};
 /* ask again after `every` steps */
 G.move=function(every){every=every||3;var s=G.said;if(!s||s.used>=every||(!s.dx&&!s.dy))return{a:'ring'};var l=[];if(s.dx)l.push(s.dx>0?'ArrowRight':'ArrowLeft');if(s.dy)l.push(s.dy>0?'ArrowDown':'ArrowUp');var w={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  l=l.filter(function(k){return!stool(G.x+w[k][0],G.y+w[k][1]);});if(!l.length)l=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].filter(function(k){var a=G.x+w[k][0],b=G.y+w[k][1];return a>=0&&b>=0&&a<NX&&b<NY&&!stool(a,b);});return{a:'dir',k:l[(s.used||0)%l.length]};};
 return G;}
g.Warmer=Warmer;g.WX={NX:NX,NY:NY};})(typeof window!=='undefined'?window:module.exports);
