/* INSIDE THE MACHINE. Rules only, no drawing. */
(function(g){
var DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],KEY={night:/night|when|day|play|open|time/i,table:/table|league|top|first|score|points|winning/i,away:/away|home|match|where|game|travel/i};
/* members: want, trait. big = reads only big words, first = presses the top one, low = reaches only the low half, plain = needs plain words */
var M=[['Bridie',72,'night','big'],['Con',68,'away','big'],['Orla',15,'table','low'],['Dev',34,'night','first'],['Marta',41,'away','plain'],['Seamus',80,'night','big'],['Kit',11,'table','low'],['Nuala',55,'away','plain'],['Tariq',29,'night','first'],['Joan',47,'table','plain']].map(function(a,i){return{id:i,n:a[0],age:a[1],want:a[2],tr:a[3]};});
var SZ={S:[96,36,17],M:[146,50,25],L:[206,68,36]},BW=430,BH=250;
/* what one member presses on HER front, and why */
function press(F,m,step){var b=F.filter(function(q){return q.k===m.want;})[0],top=F.slice().sort(function(a,c){return a.y-c.y;})[0],bigs=F.filter(function(q){return q.s==='L';}),low=F.filter(function(q){return q.y>=BH/2;});
 if(m.tr==='first')return{k:top.k,ok:top.k===m.want,why:'first'};
 if(m.tr==='big'&&b.s!=='L')return{k:(bigs[0]||top).k,ok:false,why:'big'};
 if(m.tr==='low'&&b.y<BH/2&&!step)return{k:(low[0]||F[F.length-1]).k,ok:!!low[0]&&low[0].k===m.want,why:'low'};
 if(!KEY[m.want].test(b.w)){var o=F.filter(function(q){return q.k!==m.want;})[0];return{k:o.k,ok:false,why:'word',said:b.w};}
 return{k:m.want,ok:true,why:''};}
var EX={logo:10,disco:8,tune:12};
function Box(c,R){R=R||Math.random;var B={cfg:c,t:0,sus:0,i:-1,cur:null,day:Math.floor(R()*7),note:Math.floor(R()*7),rows:[],stamp:null,away:R()<.5,eye:null,sneeze:null,hold:0,ex:{},served:0,wrong:0,ev:[],over:null,gap:1.2,pat:c.pat*(1+.25*(c.ease||0))};
 (c.extras||[]).forEach(function(k){B.ex[k]=EX[k];});
 function say(k,v){B.ev.push([k,v]);}function up(v,k){B.sus=Math.min(1,B.sus+v);say('up',k);if(B.sus>=1&&!B.over){B.over='lost';say('lid');}}
 function mix(){var p=[];while(p.length<4){var n=4+Math.floor(R()*26);if(p.indexOf(n)<0)p.push(n);}B.rows=p.map(function(n,i){return{n:n,name:['Knights','Rooks','Pawns','Bishops'][i]};});if(B.sorted())mix();}
 B.sorted=function(){return B.rows.every(function(r,i){return!i||B.rows[i-1].n>r.n;});};
 function reset(){do{B.day=Math.floor(R()*7);}while(B.day===B.note);mix();B.stamp=null;}
 B.move=function(d){if(B.eye&&B.eye.on)up(Math.min(.05,d*.0006),'move');};
 function act(){if(B.over)return false;if(B.eye&&B.eye.on){up(.36,'seen');return false;}return true;}
 B.turn=function(){if(!act())return;B.day=(B.day+1)%7;say('tick');};
 B.lift=function(i){if(!act()||i<1)return;var r=B.rows.splice(i,1)[0];B.rows.splice(i-1,0,r);say('tick');};
 B.ink=function(a){if(!act())return;B.stamp=a;say('thump');};
 B.crank=function(k){if(!act()||!(k in B.ex))return;B.ex[k]=EX[k];say('crank',k);};
 B.right=function(k){return k==='night'?B.day===B.note:k==='table'?B.sorted():B.stamp===(B.away?'away':'home');};
 B.post=function(k){if(!act()||!B.cur||B.cur.st!=='wait')return;if(k===B.cur.m.want&&B.right(k)){B.served++;B.cur.st='go';B.cur.age=0;B.sus=Math.max(0,B.sus-.03);if(B.cur.wait<B.pat*.5)B.pat=Math.max(5.5,B.pat*.84);else if(B.cur.wait>B.pat*.9)B.pat*=1.08;say('right',B.cur.m);reset();}else{B.wrong++;say('wrong',k===B.cur.m.want?'card':'need');up(.3,'wrong');}};
 B.space=function(d){B.down=d;};
 B.step=function(dt){if(B.over)return;B.t+=dt;var q=B.cur;
  if(!q){B.gap-=dt;if(B.gap<=0){B.i++;if(B.i>=c.who.length){B.over='won';say('won');return;}var m=M[c.who[B.i]],p=c.front?press(c.front,m,c.stepUp):{k:m.want,ok:true,why:''};B.cur=q={m:m,p:p,st:'come',age:0,wait:0,bang:0};if(c.change&&c.change===B.i){var o=B.note;while(B.note===o)B.note=Math.floor(R()*7);B.away=!B.away;say('note');}}return;}
  q.age+=dt;if(q.st==='come'){if(q.age>1.3+(q.p.ok?0:1)){q.st='wait';q.age=0;say('press',q.p);}return;}
  if(q.st==='go'){if(q.age>1.1){B.cur=null;B.gap=.7;}return;}
  if(!B.eye&&!q.eyed&&(c.eyes||[]).indexOf(B.i)>=0&&q.age>3){q.eyed=1;B.eye={age:0,on:false};say('shadow');}
  if(B.eye){B.eye.age+=dt;if(!B.eye.on&&B.eye.age>1.1){B.eye.on=true;say('eye');}if(B.eye.age>3.5){B.eye=null;say('eyegone');}}else q.wait+=dt;
  if(q.wait>B.pat){if(!q.bang){q.bang=1;say('bang');up(.2,'slow');}up(.07*dt,'slow');}
  if(!B.sneeze&&(c.sneezes||[]).indexOf(B.i)>=0&&!q.sn&&q.age>5){q.sn=1;B.sneeze={age:0,held:0};say('tickle');}
  if(B.sneeze){B.sneeze.age+=dt;if(B.down)B.sneeze.held+=dt;if(B.sneeze.held>=2){B.sneeze=null;say('phew');}else if(B.sneeze.age>6){B.sneeze=null;say('achoo');up(.5,'sneeze');}}
  if(B.down){B.hold+=dt;if(B.hold>5){B.hold=0;say('gasp');up(.25,'gasp');}}else B.hold=0;
  Object.keys(B.ex).forEach(function(k){B.ex[k]=Math.max(0,B.ex[k]-dt);if(!B.ex[k]){up(.04*dt/(1+(c.ease||0)),'stopped');}});};
 reset();return B;}
var RUNS={one:{who:[0,1,2,3,4,6],eyes:[2,4],pat:17},two:{who:[5,9,7,8,1,2],eyes:[1,4],change:3,sneezes:[2],pat:16},test1:{who:[0,3,6,4,1],eyes:[2],pat:16},test2:{who:[5,8,2,7,9],eyes:[3],sneezes:[1],pat:16},gerry:{who:[3,1,6,5,9],eyes:[2],extras:['logo'],pat:16},club:{who:[0,6,1,8,4,2,5,7,9],eyes:[1,4,7],sneezes:[3,6],change:5,pat:15}};
g.Box=Box;g.BoxM=M;g.BoxRuns=RUNS;g.pressFor=press;g.SZ=SZ;g.DAYS=DAYS;g.BKEY=KEY;
})(typeof window==='undefined'?module.exports:window);
