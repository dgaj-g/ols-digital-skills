/* GET IT TO THE STAGE: a chase. Rules only. Mrs Pringle runs behind to lock the hall doors. Members throw things on. Weight slows the trolley.
   Throw a BIG thing off when she is close and she falls over it. She steps over small things. Too soon and she hops over it. A thing you threw is gone. */
(function(g){
/* k -> weight */
var W={step:1,bell:1,lamp:1,words:1,horse:4,bath:5,disco:3,tuba:4,light:3,fish:4,ladder:3,board:3};
/* at, thing, who, words, need? */
var OFFERS=[[5,'horse',4,'Every show needs a horse!'],[11,'bell',8,'I just like bells!'],[18,'step',6,'I cannot reach the box!',1],[25,'bath',9,'It was free!'],[32,'lamp',2,'It is too dark for me to see!',1],[38,'step',3,'It matches my shoes!'],[45,'tuba',1,'I want to play a solo!'],[52,'bell',5,'I cannot hear my turn!',1],[58,'words',8,'Look at my lovely writing!'],[64,'disco',4,'Everybody loves disco!'],[71,'words',0,'I cannot read small letters!',1],[78,'lamp',7,'It looks lovely!'],[84,'fish',3,'My fish wants to come!']];
/* same things, a new order each go: needs are spread out, each need has a twin somebody only fancies */
var AT=[5,11,18,25,32,38,45,52,58,64,71,78,84];
function deal(r){var N=OFFERS.filter(function(o){return o[4];}),X=OFFERS.filter(function(o){return!o[4];}),mix=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),z=a[i];a[i]=a[j];a[j]=z;}return a;};N=mix(N);X=mix(X);var h=X.findIndex(function(o){return W[o[1]]>3;});X.unshift(X.splice(h,1)[0]);
 var at=[1+Math.floor(r()*2),4+Math.floor(r()*2),7+Math.floor(r()*2),10+Math.floor(r()*2)],out=[];for(var i=0;i<13;i++){var o=(at.indexOf(i)>=0?N:X).shift();out.push([AT[i]].concat(o.slice(1)));}return out;}
var SLOTS=6,NEAR=2.6,HOP=1.1;
function Chase(c){c=c||{};var T={t:0,d:c.d||0,gap:c.gap||5.5,cart:(c.cart||[]).slice(),fly:[],floor:[],ev:[],over:null,down:0,hop:0,trips:0,scoot:0,lost:(c.lost||[]).slice(),threw:0,bestgap:0},ease=Math.min(2,c.ease||0);
 T.off=(c.offers||OFFERS).map(function(o,i){return{i:i,d:o[0],k:o[1],who:o[2],say:o[3],need:!!o[4],st:o[0]<=T.d?'past':'wait'};});
 var ev=function(){T.ev.push([].slice.call(arguments));};
 T.heavy=function(){return T.cart.reduce(function(a,q){return a+W[q.k];},0);};
 T.speed=function(){return (g.V0||1.95)/(1+T.heavy()*(g.VW||.03));};
 T.her=function(){return T.down>0?0:(T.scoot?(g.H2||2.25):(g.H1||2.1))*(1-.12*ease);};
 T.toss=function(id){if(T.over)return null;var n=-1;T.cart.forEach(function(q,i){if(q.i===id)n=i;});if(n<0)return null;var q=T.cart.splice(n,1)[0];T.threw++;if(q.need)T.lost.push(q.i);T.fly.push({q:q,t:0,g:T.gap});ev('toss',q);return q;};
 T.near=function(){return T.down<=0&&T.gap<NEAR;};
 T.met=function(){var m={};T.cart.forEach(function(q){if(q.need)m[q.who]=q;});return m;};
 T.step=function(dt){if(T.over)return;T.t+=dt;T.d+=T.speed()*dt;T.gap+=(T.speed()-T.her())*dt;T.gap=Math.min(9,T.gap);T.down=Math.max(0,T.down-dt);T.hop=Math.max(0,T.hop-dt);
  if(!T.scoot&&T.d>50){T.scoot=1;ev('scoot');}
  T.off.forEach(function(o){if(o.st==='wait'&&o.d-T.d<4&&!o.saw){o.saw=1;ev('see',o);}if(o.st==='wait'&&T.d>=o.d){if(T.cart.length>=SLOTS){o.st='missed';if(o.need)T.lost.push(o.i);ev('full',o);}else{o.st='on';T.cart.push(o);ev('on',o);}}});
  T.fly=T.fly.filter(function(f){f.t+=dt;if(f.t<.35)return true;if(W[f.q.k]<3)ev('small',f.q);else if(T.down<=0&&T.gap<NEAR+.4){T.down=(g.D0||1.4)+(g.D1||.5)*W[f.q.k];T.trips++;ev('trip',f.q,W[f.q.k]);}else{T.hop=.5;ev(T.down>0?'waste':'hop',f.q);}return false;});
  if(T.gap<=0){T.gap=0;T.over='caught';ev('caught');}else if(T.d>=100){T.over=Object.keys(T.met()).length<2?'empty':'won';ev(T.over);}};
 return T;}
Chase.W=W;Chase.deal=deal;Chase.OFFERS=OFFERS;Chase.SLOTS=SLOTS;Chase.NEAR=NEAR;g.Chase=Chase;
})(typeof window==='undefined'?module.exports:window);
