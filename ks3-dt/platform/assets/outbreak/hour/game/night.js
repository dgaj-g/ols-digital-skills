/* THE NIGHT WATCH. Rules only, no drawing. Stage 1366 x 379.
 street cable (left): worms come in along it, but the guard's update also comes down it.
 files: Mo reaches for them half asleep; an opened sick file starts a virus, which eats a word. Once updated, the guard knows them.
 shelf (right): copies of words. While it is plugged in, worms can crawl there too.
 spy: creeps up only when the mouse is far away. logger: writes down any word typed. Both SHOW a word to strangers; they do not eat it. */
(function(g){
var CAB=[96,262],SH=[1236,214],MO=[683,292];
var NIGHTS=[
 {len:55,worm:2.7,file:6.5,spy:0,log:0,up:7,shelf:0,shape:[26]},
 {len:65,worm:2.6,file:5.2,spy:0,log:0,up:8,shelf:1,shape:[22,44],surge:[58,2]},
 {len:62,worm:6.4,file:7.4,spy:24,log:17,up:8,shelf:1,shape:[27],surge:[54,2],walk:46},
 {len:64,worm:2.7,file:5.0,spy:12,log:15,up:8,shelf:1,shape:[17,33],surge:[45,0],giant:1}];/* night.js entry 4 is made by the endless extra */
/* o.from: a lost night goes on from here, not from bedtime */
function Night(n,words,rnd,ease,o){o=o||{};rnd=rnd||Math.random;ease=ease||0;var C=NIGHTS[n],slow=n===2?1.07+.42*ease:1+.34*ease,id=1;
 var N={n:n,cfg:C,t:0,len:C.len,cable:true,shelfOn:false,up:0,known:false,worms:[],files:[],spy:null,log:null,mouse:[683,150],ev:[],over:null,
  words:words.map(function(w,i){return{w:w.w||w,k:w.k,i:i,st:'home',copy:false,seen:!!w.seen,x:0,y:0,busy:0};}),shake:0,shape:0,next:{worm:1.6,file:4,spy:6,log:9}};
 N.words.forEach(function(w,i){var m=N.words.length,top=Math.ceil(m/2),r=i<top?0:1,k=r?m-top:top,a=(r?i-top:i)-(k-1)/2;w.x=834+a*118;w.y=98+r*42;});
 function say(k,o){N.ev.push([k,o]);}
 if(o.from){N.t=o.from;while(N.shape<C.shape.length&&N.t>=C.shape[N.shape])N.shape++;}
 /* night 3: Mo gets up asleep and walks. Its words go with it. Any of its words turns it round. */
 if(C.walk){N.mo={x:683,d:rnd()<.5?-1:1,wait:3.5,last:null};N.words.forEach(function(w){w.ox=(w.x-834)*.86;w.y-=6;w.x=683+w.ox;});}
 function mx(){return N.mo?N.mo.x:683;}N.mx=mx;N.trk=0;
 N.home=function(){return N.words.filter(function(w){return w.st==='home';});};
 N.kept=function(){return N.words.filter(function(w){return w.st==='home'||w.copy;});};
 N.toggle=function(){N.cable=!N.cable;if(!N.cable&&!N.known)N.up=Math.max(0,N.up-1.5);say(N.cable?'cableIn':'cableOut');};
 N.shelf=function(){if(!C.shelf)return;N.shelfOn=!N.shelfOn;say(N.shelfOn?'shelfIn':'shelfOut');};
 N.copy=function(w){if(!C.shelf||!N.shelfOn||w.copy||w.busy||w.st!=='home'||N.words.some(function(q){return q.busy;}))return false;w.busy=1.5;say('copying',w);return true;};
 N.squash=function(id){var i=N.worms.findIndex(function(q){return q.id===id;});if(i<0)return;var q=N.worms.splice(i,1)[0];if(q.has)q.has.st='home',say('saved',q.has);say('squash',q);};
 N.bin=function(id){var i=N.files.findIndex(function(q){return q.id===id;});if(i>=0){say('binned',N.files.splice(i,1)[0]);}};
 N.throwLog=function(){if(N.log){N.log=null;say('logOff');}};
 /* one of her own words, typed: Mo does the trick in its sleep and everything near the bed falls off. Ten seconds before it works again. */
 N.type=function(s){var w=N.home().filter(function(q){return q.w.toLowerCase()===String(s).trim().toLowerCase();})[0];if(!w)return false;if(N.log&&!w.seen){w.seen=true;say('logged',w);}
  if(N.g){if(N.shake>0)return'wait';N.shake=.6;N.trk=1;var u=N.g.used[w.w];N.g.used[w.w]=1;N.g.x=Math.max(70,N.g.x-(u?70:200));N.g.hit=1;say('trick',w);say(u?'weak':'knock',w);return true;}
  if(N.mo&&N.mo.last===w.w)return'same';if(N.shake>0)return'wait';N.shake=N.mo?3.2:10;N.trk=1;
  N.worms.slice().forEach(function(q){if(Math.abs(q.x-mx())<(N.mo?230:430))N.squash(q.id);});N.files.forEach(function(f){f.paw=0;});if(N.mo){N.mo.last=w.w;N.mo.d*=-1;N.mo.wait=1;}say('trick',w);return true;};
 function lose(w,why){N.why=N.why||[];N.why.push(why+Math.round(N.t));w.st='gone';w.busy=0;say('eaten',{w:w,why:why});}
 N.step=function(dt){if(N.over)return;N.t+=dt;if(N.shake>0)N.shake-=dt;if(N.trk>0)N.trk-=dt;
  if(N.g)return giant(dt);if(N.mo)walk(dt);
  if(N.shape<C.shape.length&&N.t>=C.shape[N.shape]){N.shape++;N.known=false;N.up=0;say('shape');}
  /* out of date for long: more and more gets in */
  N.stale=N.known?0:(N.stale||0)+dt;
  /* the endless night: from 90 seconds on it keeps getting faster, so it always ends */
  var H=n===4?1+Math.max(0,N.t-90)/40:1;
  /* the one nobody knows yet: no guard, no cable stops it. It eats words, and every copy if the shelf is plugged in. */
  if(C.surge&&!N.surged&&N.t>=C.surge[0]){N.surged=true;if(N.shelfOn)N.words.forEach(function(w){w.copy=false;});var hs=N.home();for(var z0=0;z0<((C.surge[1]?Math.max(1,C.surge[1]-(ease>1?1:0)):0)+(N.shelfOn&&n>1?(C.giant?4:ease?0:1):0))&&hs.length;z0++)lose(hs.splice(Math.floor(rnd()*hs.length),1)[0],'new');say('surge',N.shelfOn);if(C.giant){var gn=N.worms.length;N.worms.forEach(function(q){if(q.has)q.has.st='home';});N.worms=[];N.files=[];N.spy=N.log=null;N.words.forEach(function(w){w.busy=0;});N.snap=N.words.map(function(w){return{st:w.st,copy:w.copy,seen:w.seen};});N.g={x:60,n:Math.min(9,5+gn),used:{},t:0,hit:0};N.shake=0;say('giant');return;}}
  if(N.cable&&!N.known){N.up+=dt;if(N.up>=C.up){N.known=true;say('known');}}
  ['worm','file','spy','log'].forEach(function(k){if(!C[k])return;N.next[k]-=dt;if(N.next[k]>0)return;N.next[k]=C[k]*slow/H*(.8+.4*rnd())*(k==='file'&&N.stale>11?.42:1);
   if(k==='worm'){if(N.cable&&N.known){say('guard');return;}if(N.cable&&N.worms.length<14){N.worms.push({id:id++,x:CAB[0]+20,y:CAB[1],age:0});say('wormIn');}}
   if(k==='file'){if(N.known){say('guard');return;}if(N.files.length<6){N.files.push({id:id++,x:N.mo?spot():683+(rnd()<.5?-1:1)*(110+rnd()*70),y:312,paw:0});say('fileIn');}}
   if(k==='spy'&&!N.spy){N.spy={x:rnd()<.5?230:1090,y:330};say('spyIn');}
   if(k==='log'&&!N.log){N.log={t:0};say('logIn');}});
  N.worms.slice().forEach(function(q){q.age+=dt;var v=(q.has?96:88)/slow*Math.min(3,H);
   if(q.has){q.x-=v*dt*1.25;q.has.x0=q.x;if(q.x<CAB[0]+10){lose(q.has,'worm');q.has=null;N.worms.splice(N.worms.indexOf(q),1);}return;}
   var T=N.home().filter(function(w){return!N.worms.some(function(z){return z.has===w;});}).map(function(w){return{x:w.x,y:w.y,w:w};});if(N.shelfOn)N.words.forEach(function(w){if(w.copy)T.push({x:SH[0],y:SH[1],c:w});});
   T.sort(function(a,b){return Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y);});var t=T[0];if(!t)return;var d=Math.hypot(t.x-q.x,t.y-q.y);
   if(d<14){if(t.w){q.has=t.w;t.w.st='held';t.w.busy=0;say('grab',t.w);}else{t.c.copy=false;say('copyEaten',t.c);q.x-=60;}}else{q.x+=(t.x-q.x)/d*v*dt;q.y+=(t.y-q.y)/d*v*dt;}
   if(q.age>4.6*slow/H&&N.worms.length<14){q.age=0;N.worms.push({id:id++,x:q.x-34,y:Math.min(330,q.y+26),age:0});say('split');}});
  N.files.slice().forEach(function(f){if(N.mo){f.paw=Math.abs(f.x-mx())<34?1:Math.max(0,Math.min(.9,1-(Math.abs(f.x-mx())-34)/170));if((f.x-mx())*N.mo.d<0&&f.paw<1)f.paw=0;}else f.paw+=dt/(4.2*slow)*H;if(N.known){N.files.splice(N.files.indexOf(f),1);say('guard');return;}
   if(f.paw>=1){N.files.splice(N.files.indexOf(f),1);var h=N.home();if(h.length)lose(h[Math.floor(rnd()*h.length)],'virus');}});
  if(N.spy){var s=N.spy,near=Math.hypot(N.mouse[0]-s.x,N.mouse[1]-s.y)<210;s.still=near;if(near){s.held=(s.held||0)+dt;if(s.held>1.6){N.spy=null;say('spyOut');}}else{s.x+=(683-s.x>0?1:-1)*52/slow*dt;if(Math.abs(s.x-683)<70){var u=N.words.filter(function(w){return w.st==='home'&&!w.seen;});if(u.length){var z=u[Math.floor(rnd()*u.length)];z.seen=true;say('photo',z);}N.spy=null;}}}
  N.words.forEach(function(w){if(w.busy){w.busy-=dt;if(!N.shelfOn||w.st!=='home')w.busy=0;else if(w.busy<=0){w.busy=0;w.copy=true;say('copied',w);}}});
  if(!N.home().length&&!N.words.some(function(w){return w.st==='held';}))end();else if(N.t>=N.len)end();};
 function spot(){var z=0,a;do{a=370+rnd()*630;z++;}while(z<20&&(Math.abs(a-mx())<170||N.files.some(function(f){return Math.abs(f.x-a)<80;})));return a;}
 function walk(dt){var m=N.mo;if(m.wait>0){m.wait-=dt;}else m.x+=m.d*C.walk/slow*dt;
  if(m.x<340){m.x=340;m.d=1;m.wait=1.2;var h=N.home();m.fell=(m.fell||0)+1;for(var i=0;i<(m.fell>1&&!ease?2:1)&&h.length;i++)lose(h.splice(Math.floor(rnd()*h.length),1)[0],'edge');say('edgeL');}
  if(m.x>1030){m.x=1030;m.d=-1;m.wait=1.2;var c=N.words.filter(function(w){return w.copy;});if(c.length){c.forEach(function(w){w.copy=false;});say('edgeR',1);}else{N.shelfOn=!N.shelfOn;say('edgeR',0);}}
  N.words.forEach(function(w){w.x=m.x+w.ox;});}
 /* night 4: every worm joins into one. Each word Mo still has knocks it back once. */
 function giant(dt){var G=N.g;G.t+=dt;if(G.hit>0){G.hit-=dt*2;}else G.x+=(60+2*G.t)/slow*dt;
  if(G.x>=540){G.x-=250;var h=N.home();for(var i=0;i<3&&h.length;i++)lose(h.splice(Math.floor(rnd()*h.length),1)[0],'giant');say('bite');}
  if(!N.home().length||N.t>=N.len)end();}
 function end(){N.worms.forEach(function(q){if(q.has)q.has.st='home';});var back=N.words.filter(function(w){return w.st==='gone'&&w.copy;});N.back=back;N.left=N.kept().length;N.over=N.home().length&&N.left>=Math.ceil(N.words.length*(n>1?.6:.67))?'won':'lost';say('end',N.over);}
 return N;}
g.Night=Night;g.NIGHTS=NIGHTS;g.NPOS={CAB:CAB,SH:SH,MO:MO};if(typeof module!=='undefined')module.exports={Night:Night,NIGHTS:NIGHTS};
})(typeof window!=='undefined'?window:globalThis);
