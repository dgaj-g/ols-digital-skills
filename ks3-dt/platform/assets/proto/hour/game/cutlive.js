/* CUT IT LIVE: rules only. She is inside the dark box; hands pat the cardboard; she cuts holes round them. */
(function(g){
var HANDY={0:228,1:132,2:182,3:128,4:176,5:238,6:300,7:212,8:140,9:190};
var REACH=44,TIP=430,PAT=9.5;
function poly(p){var a=0,cx=0,cy=0;for(var i=0;i<p.length;i++){var q=p[(i+1)%p.length],c=p[i][0]*q[1]-q[0]*p[i][1];a+=c;cx+=(p[i][0]+q[0])*c;cy+=(p[i][1]+q[1])*c;}a/=2;if(Math.abs(a)<1)return{a:0,x:p[0][0],y:p[0][1]};return{a:Math.abs(a),x:cx/(6*a),y:cy/(6*a)};}
function Cut(cfg){var rnd=cfg.rnd||Math.random,H={t:0,holes:cfg.holes||[],hands:[],q:cfg.who.slice(),tip:[683,215],to:[683,215],down:false,path:null,sus:cfg.sus||0,out:[],fed:[],left:1,ev:[],eye:null,gap:1.2,egap:cfg.eye||7,taped:!!cfg.taped,over:null,total:cfg.who.length,busy:0};
 var BUD=cfg.budget||43000,say=function(){H.ev.push([].slice.call(arguments));};
 H.used=function(){return H.holes.reduce(function(a,h){return a+h.a;},0);};
 H.left=1-(cfg.holes||[]).reduce(function(a,h){return a+h.a;},0)/BUD;
 H.near=function(h){var b=null,d0=1e9;H.holes.forEach(function(o){var d=Math.hypot(o.x-h.x,o.y-h.y)-o.r;if(d<REACH&&d<d0){d0=d;b=o;}});return b;};
 H.inBeam=function(p){var e=H.eye;if(!e||e.st!=='look')return false;var dx=p[0]-e.h.x,dy=p[1]-e.h.y,d=Math.hypot(dx,dy);if(d>e.len||d<8)return d<8;var da=Math.atan2(dy,dx)-e.ang;da=Math.atan2(Math.sin(da),Math.cos(da));return Math.abs(da)<e.w;};
 H.press=function(){if(H.over||H.path)return;H.down=true;H.path=[H.tip.slice()];H.len=0;say('snip');};
 H.release=function(){H.down=false;if(H.path)shut();};
 function shut(){var p=H.path;H.path=null;if(p.length<6||H.len<70){say('small');return;}var c=poly(p);if(c.a<700){say('small');return;}
  var o={p:p,a:c.a,x:c.x,y:c.y,r:Math.sqrt(c.a/Math.PI),n:0,t:H.t};H.holes.push(o);say('hole',o);H.left=1-H.used()/BUD;if(H.left<=0){H.left=0;H.over='fell';say('fell');}}
 H.step=function(dt){if(H.over)return;H.t+=dt;var dx=H.to[0]-H.tip[0],dy=H.to[1]-H.tip[1],d=Math.hypot(dx,dy),v=(H.path?TIP:1500)*dt;
  if(d>v){H.tip[0]+=dx/d*v;H.tip[1]+=dy/d*v;}else H.tip=H.to.slice();
  if(H.path){var l=H.path[H.path.length-1],s=Math.hypot(H.tip[0]-l[0],H.tip[1]-l[1]);if(s>7){H.path.push(H.tip.slice());H.len+=s;}
   var z=H.path[0];if(H.len>110&&Math.hypot(H.tip[0]-z[0],H.tip[1]-z[1])<20)shut();}
  /* hands */
  H.gap-=dt;if(H.q.length&&H.gap<=0&&H.hands.length<(cfg.max||4)){var id=H.q[0],xs=[],k=0,X;do{X=130+rnd()*1080;k++;}while(k<60&&H.hands.some(function(h){return Math.abs(h.x-X)<190;}));if(k<60){H.q.shift();var h={id:id,x:X,y:HANDY[id]+(rnd()-.5)*22,p:1,t:0,st:'pat'};H.hands.push(h);H.gap=cfg.every||2.3;say('come',h);}else H.gap=.5;}
  H.hands.forEach(function(h){h.t+=dt;if(h.st==='pat'){var o=h.t>.9&&H.near(h);if(o){h.st='take';h.o=o;h.t=0;o.n++;say('in',h);}else{h.p-=dt/(cfg.pat||PAT);if(h.p<.35&&!h.b){h.b=1;say('bang',h);}if(h.p<=0){h.st='go';h.t=0;H.out.push(h.id);say('out',h);if(H.out.length>=(cfg.lose||3))H.over='left';}}}
   else if(h.st==='take'){if(h.t>1.3){h.st='bye';h.t=0;H.fed.push(h.id);say('fed',h);}}});
  H.hands=H.hands.filter(function(h){return !((h.st==='go'||h.st==='bye')&&h.t>.8);});
  /* the eye */
  var e=H.eye;if(!e){H.egap-=dt;if(H.egap<=0&&H.holes.length){var hs=H.holes.slice().sort(function(a,b){return b.a-a.a;}),o=hs[Math.floor(rnd()*Math.min(3,hs.length))],s0=rnd()<.5?-1:1;H.eye={st:'come',h:o,t:0,s:s0,ang:s0<0?Math.PI:0,w:.2+o.r/260,len:520};say('eyecome',H.eye);}}
  else{e.t+=dt;if(e.st==='come'&&e.t>1.7){e.st='look';e.t=0;say('eye',e);}else if(e.st==='look'){var up=e.h.y>215?-1:1,f=e.t/3.2;e.ang=e.s<0?Math.PI-up*Math.PI*f:up*Math.PI*f;
    if(H.inBeam(H.tip)){H.sus+=dt*(H.path?1.5:.85);if(!e.saw){e.saw=1;say('seen');}if(H.sus>=1){H.sus=1;H.over='caught';}}
    if(e.t>3.2){if(!H.taped&&H.holes.length>1&&H.fed.length>=(cfg.tapeAt||4)){H.taped=!(cfg.tapes>1&&!H.t2);H.t2=1;var b=H.holes.slice().sort(function(a,b){return b.n-a.n;})[0];b.tape=.01;H.holes=H.holes.filter(function(q){return q!==b;});H.hands.forEach(function(h){if(h.o===b&&h.st==='take'){h.st='pat';h.t=0;}});say('tape',b);H.left=1-H.used()/BUD;}H.eye=null;H.egap=(cfg.eyeEvery||3.6)+rnd()*2;say('eyego');}}}
  if(!H.over&&!H.q.length&&!H.hands.length)H.over='won';};
 return H;}
Cut.HANDY=HANDY;Cut.poly=poly;g.CutLive=Cut;
})(typeof window==='undefined'?module.exports:window);
