/* CLUB NIGHT: MRS PRINGLE HIDES IN THE BOX. Rules only. x runs 0..100 as in hide.js; the holes are the ones the girl cut. */
(function(g){
var CD={torch:2,biscuit:13,pepper:16,boo:14,ear:12},WIND=.45,FLASH=.4;
function Hunt(c,R){R=R||Math.random;var e=c.ease||0,h=c.holes,H={cfg:c,t:0,T:c.T||62,need:c.need||7,all:c.all||11,hands:c.hands||0,made:c.made||{},ev:[],over:null,cd:{torch:0,biscuit:0,pepper:0,boo:0,ear:0},
  P:{x:50,to:20,duck:false,st:'walk',wait:0,alert:0,face:1},beam:null,bait:null,cloud:null,hear:0,last:null,lastT:-9,prev:null,catches:0,wall:0};
 function say(k,v){H.ev.push([k,v]);}
 function rnd(a,b){return a+R()*(b-a);}
 H.sees=function(q){var P=H.P;return Math.abs(P.x-q.x)<(P.duck?(q.low?q.r*.55:-1):q.r+1);};
 H.seen=function(){for(var i=0;i<h.length;i++)if(H.sees(h[i]))return i;return -1;};
 H.ready=function(k){return !H.over&&H.cd[k]<=0&&!H.beam&&H.P.st!=='caught'&&H.P.st!=='flee';};
 function gap(){for(var i=0,x;i<9;i++){x=rnd(5,95);if(h.every(function(q){return Math.abs(x-q.x)>q.r+3;}))return x;}return x;}
 function roam(){var P=H.P;P.to=gap();if(Math.abs(P.to-P.x)<18)P.to=gap();P.st='walk';}
 H.use=function(k,i){var q=h[i],P=H.P;if(!q||!H.ready(k)){say('notyet',k);return false;}
  H.cd[k]=CD[k]*(1-.1*e);
  if(k==='torch'){H.beam={i:i,age:0,hit:false};say('wind',i);return true;}
  var fool=H.prev===k;H.prev=k;
  if(k==='ear'){H.hear=4;H.last='ear';H.lastT=H.t;say('ear',i);return true;}
  if(k==='biscuit'){H.bait={i:i,age:0,no:fool};if(fool){P.alert=2.2;say('nofool',k);}else{P.st='lure';P.to=q.x;P.duck=false;P.alert=0;H.last=k;H.lastT=H.t;say('biscuit',i);}return true;}
  if(k==='pepper'){H.cloud={i:i,age:0};if(Math.abs(P.x-q.x)<24){P.st='sneeze';P.wait=1.5;P.duck=false;P.alert=0;H.last=k;H.lastT=H.t;say('sneeze',P.x);}else{P.alert=2.2;say('nothing',k);}return true;}
  if(k==='boo'){if(fool){P.alert=2.2;say('nofool',k);return true;}
   if(Math.abs(P.x-q.x)<30){var w=h.filter(function(z){return z!==q;}).sort(function(a,b){return Math.abs(a.x-P.x)-Math.abs(b.x-P.x);})[0];P.st='run';P.to=w.x;P.duck=false;P.alert=0;H.last=k;H.lastT=H.t;say('boo',P.x);}else{P.alert=2.2;say('nothing',k);}return true;}};
 function hit(){var P=H.P,m=H.last&&H.t-H.lastT<5.5?H.last:'torch',fresh=!H.made[m],n=fresh?2:1;H.made[m]=(H.made[m]||0)+1;H.catches++;H.hands=Math.min(H.all,H.hands+n);
  say('caught',{how:m,fresh:fresh,n:n,hole:H.beam.i});P.st='caught';P.wait=1.3;P.duck=false;H.last=null;H.bait=null;if(H.hands>=H.all){H.over='all';say('all');}}
 H.step=function(dt){if(H.over)return;H.t+=dt;var P=H.P,k;for(k in H.cd)H.cd[k]=Math.max(0,H.cd[k]-dt);H.hear=Math.max(0,H.hear-dt);P.alert=Math.max(0,P.alert-dt);
  if(H.cloud&&(H.cloud.age+=dt)>1.8)H.cloud=null;
  if(H.beam){H.beam.age+=dt;if(!H.beam.hit&&H.beam.age>WIND&&H.sees(h[H.beam.i])&&P.st!=='caught'){H.beam.hit=true;hit();if(H.over)return;}
   if(H.beam.age>WIND+FLASH){if(!H.beam.hit&&P.st!=='caught'){P.alert=2.6-.4*e;say('miss',H.beam.i);if(P.st==='walk'||P.st==='wait')roam();}H.beam=null;}}
  if(H.bait){H.bait.age+=dt;if(H.bait.age>5||H.bait.no&&H.bait.age>1.5)H.bait=null;}
  if(P.st==='walk'||P.st==='lure'||P.st==='run'||P.st==='flee'){var v=(P.st==='run'||P.st==='flee'?58:P.st==='lure'?30:P.alert?27:24+1.2*H.catches)*(1+.13*(c.hard||0))*dt,d=P.to-P.x;P.face=d<0?-1:1;P.duck=P.st==='flee'||P.st==='walk'&&P.alert>0;
   if(Math.abs(d)<=v){P.x=P.to;if(P.st==='lure'){P.st='eat';P.wait=1.6+.3*e;say('nibble');}else if(P.st==='run'){P.st='puff';P.wait=1.15+.25*e;say('puff');}else{P.st='wait';P.wait=rnd(.4,1.3);}}
   else P.x+=P.face*v;}
  else{P.wait-=dt;if(P.st==='wait')P.duck=P.alert>0||R()<0;if(P.wait<=0){H.bait=null;if(P.st==='caught'){P.alert=3-.4*e;P.st='flee';P.to=P.x<50?rnd(80,95):rnd(5,20);}else roam();}}
  if(H.t>=H.T){H.over=H.hands>=H.need?'won':'nine';say(H.over);}};
 return H;}
g.Hunt=Hunt;g.HuntCD=CD;
})(typeof window==='undefined'?module.exports:window);
