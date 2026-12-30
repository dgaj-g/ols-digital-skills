/* 1 MIX IT: the street reacts to the JUMP between the last clip and this one. Find the reactions. */
SC.street=async function(){
 var K=['side','heart','goose','launch','alarm','sad','wings','rip','brolly'],MD={side:'q',heart:'l',goose:'f',launch:'w',alarm:'s',sad:'d',wings:'w',rip:'s',brolly:'f',slide:'f',panic:'s',flap:'w'},K0=K.slice(),SWAP={goose:'slide',alarm:'panic',launch:'flap'};
 /* what the street says for: mood before + mood now */
 var R={fs:['It was so funny a second ago!','scared'],ls:['Not the lovely dog!','scared'],ws:['They are going to fall!','scared'],ss:['Hold my hand!','scared'],ds:['It gets worse!','scared'],qs:['What did the cat see?','wow'],
  sf:['Phew! Ha ha!','laugh'],ff:['Stop! My sides!','laugh'],wf:['Who packed THAT?','laugh'],df:['Now I am laughing and crying!','laugh'],qf:['The cat is not amused!','laugh'],lf:['Ha! So romantic!','laugh'],
  fw:['They really did it!','wow'],sw:['They got away!','wow'],ww:['Faster! Faster!','wow'],dw:['Go on! You can do it!','wow'],lw:['Off they go together!','love'],qw:['The cat has a plan!','wow'],
  sl:['They are safe! Aww!','love'],dl:['They made up!','love'],fl:['I love these two!','love'],wl:['What a team!','love'],ql:['Somebody is in love!','love'],
  ld:['What did he DO?','sad'],sd:['Is the cat hurt?','sad'],fd:['Oh no. He is sorry.','sad'],wd:['He wrecked the ship?','sad'],qd:['Those two had a fight.','sad'],
  lq:['The cat is in LOVE!','love'],sq:['The cat is terrified!','scared'],fq:['The cat did not laugh!','laugh'],dq:['The cat will not forgive him!','sad'],wq:['The cat wants to fly it!','wow']};
 var ASK=[['Make the street think the cat is in love.','lq'],['Same cat, same face. Now make the cat look terrified.','sq'],['Make them laugh, then make them jump.','fs'],['Make them think the dog did something awful to the cat.','ld|sd|qd'],['Scare them, then let them breathe out.','sl|sf|sw']];
 job('Loading the film','');await Clips.load(K.concat(['slide','panic','flap']));Street.clear();Toy.view(0);megaAd();Toy.pearl.words(null);Toy.pearl.grade(null);
 var NEED=80,CRY={laugh:['Make me laugh!','😂'],sad:['Make me cry!','😢'],scared:['Scare me!','😱'],love:['Make me go aww!','😍'],wow:['Make my jaw drop!','😮']};
 for(;;){var won=await go();if(won)break;}
 S.rate=S.run>=4?3:S.run>=2?2:1;if(await stars('street',S.rate,'The street is full. Best run: '+S.run+' shouts in a row.','Answer 4 shouts in a row for three stars.'))return SC.street();
 async function go(){Street.clear();K=K0.slice();var fresh={},swapped=0;var prev='',cur='',at=0,seen={},nf=0,people=0,ask=0,over=0,saying='',sayT=0,face='plain',same=0,call=null,cw=1.2,streak=0,FOUND={},lastM='';S.mixF=0;S.run=0;Toy.pearl.loop=1;Toy.pearl.cut('launch');
  for(var i=0;i<4;i++)seat({now:1});people=4;
  job('The Pearl shuts tomorrow if this street stays empty.','Put one clip after another. People shout at the change between them.');await next();
  job(ASK[0][0],'Fill the street with '+NEED+' people before the last bus.');clock(118+20*ez(),'Last bus in',function(){over=1;});
  tiles(K,play);
  var r=await run({tick:function(d,end){if(over)end(0);if(!swapped&&people>=NEED*.5&&!call&&ask>=ASK.length)swap();if(people>=NEED)end(1);if(cur&&S.t-at>6){at=S.t;lose(1,'Nothing is changing.');}if(ask>=ASK.length&&!call){cw-=d;if(cw<=0)shout();}if(call&&S.t-call.t>10){var c=call;call=null;cw=1;streak=0;leave(c.p,'Too slow!');lose(3,'We are off.');}},
   over:function(){meter(mx(230),jb(),230,30,people/NEED,'#17a673','People: '+people+' of '+NEED);if(S.t-sayT<1.7)bub(saying,mx(0),jb()+92,28);if(call){var q=Toy.px(call.p.x,2.9,call.p.z),f=1-(S.t-call.t)/10,pu=1+.05*Math.sin(S.t*9);bub(CRY[call.m][1]+' '+CRY[call.m][0],q[0],q[1]-26,24*pu,'#ffe27a');rr(q[0]-60,q[1]+2,120,12,6,'#fff','#17324d',2);rr(q[0]-58,q[1]+4,Math.max(8,116*f),8,4,f<.35?'#e8123c':'#17a673');}if(streak>1)txt(streak+' in a row!',mx(0),jb()+48,24,'#ff7a3d','#fff');},
   help:function(){var w=want();return w?{el:tileEl(w),t:call?(call.two?'Put this one on first. Then the next clip can '+({laugh:'make them laugh',sad:'make them cry',scared:'scare them',love:'make them go aww',wow:'amaze them'})[call.m]+'.':'Click this one. You used it before, and it did just what they are asking for.'):fresh[w]?'This clip is new. Click it and see what the street shouts.':cur?'You have not tried this clip after the one that is on now. Click it.':'Click this clip first. Then see what the next one does to it.'}:{t:'Nothing to click yet. Watch what the street shouts.'};},
   auto:function(){if(cur&&S.t-at<.75)return;var w=want();if(w)TL.click(w,K.indexOf(w),tileEl(w));}});
  clockOff();tiles(null);S.mixF=nf;
  if(!r){job('The last bus has gone. '+many(people,'person','people')+' came.','The same change twice bores them. Try a clip you have not put there yet.');await next('Try again');return 0;}
  job('Look at them all!','You never changed a clip. You only changed what came before it.');await wait(1800);return 1;
  function want(){if(call){call.two=0;var ks=Object.keys(FOUND[call.m]||{}),g=K.filter(function(k){return k!==cur&&cur&&ks.indexOf(MD[cur]+MD[k])>=0;})[0];if(g)return g;call.two=1;return K.filter(function(k){return k!==cur&&ks.some(function(x){return x[0]===MD[k]&&K.some(function(j){return j!==k&&MD[j]===x[1];});});})[0];}var nw=K.filter(function(k){return fresh[k]&&k!==cur;})[0];if(nw&&!call&&cur)return nw;var a=ASK[ask];if(a){var ps=a[1].split('|');for(var i=0;i<ps.length;i++){if(cur&&MD[cur]===ps[i][0]){var g=K.filter(function(k){return MD[k]===ps[i][1]&&k!==cur;})[0];if(g)return g;}}return K.filter(function(k){return MD[k]===ps[0][0]&&k!==cur;})[0];}
   return K.filter(function(k){return k!==cur&&(!cur||!seen[MD[cur]+MD[k]]);})[0]||K.filter(function(k){return k!==cur;})[0];}
  function swap(){swapped=1;cw=2.2;K=K.map(function(k){if(SWAP[k]){fresh[SWAP[k]]=1;return SWAP[k];}return k;});if(SWAP[cur])cur='';at=S.t;tiles(K,play);K.forEach(function(k){if(fresh[k]){var e=tileEl(k);e.style.outline='6px solid #ffc21a';e.style.outlineOffset='-2px';e.style.borderRadius='10px';}});FX.gasp();pop('MegaMax pinched three clips!',683,268,'#e8123c',36);job('Nora found three new clips. They have gold edges.','Try them. Each one brings three more people.');}
  function shout(){var ms=Object.keys(FOUND).filter(function(m){return m!==lastM;}),m=ms[Math.floor(Math.random()*ms.length)];lastM=m;var p=Street.add({x:3.4+Math.random()*1.4,z:4.6,st:'stay'});p.ry=0;p.face('plain');call={m:m,p:p,t:S.t};FX.pop();if(!S.told){S.told=1;}job('Someone is shouting for a feeling. Give it to them!','Use the changes you found. You may need two clips.');}
  function lose(n,t){FX.bad();var ps=watching();for(var i=0;i<n&&people>1;i++){people--;var p=ps[ps.length-1-i];if(p)leave(p,t);}pop('−'+n,mx(0)+150,jb()+20,'#e8123c',26);}
  function gain(n,m){people=Math.min(NEED,people+n);for(var i=0;i<Math.min(n,3);i++)seat();pop('+'+n,mx(0)+150,jb()+20,'#17a673',34);}
  function play(k){if(S.t-at<.45)return;Toy.pearl.loop=1;Toy.pearl.cut(k,0,1);FX.cut();prev=cur;cur=k;at=S.t;if(!prev)return;
   if(prev===k){saying='You showed us that already!';sayT=S.t;lose(2,'Seen it.');return;}
   var key=MD[prev]+MD[k],q=R[key];if(!q)return;saying=q[0];sayT=S.t;if(fresh[k]){fresh[k]=0;seen[key]=0;tileEl(k).style.outline='';people=Math.min(NEED,people+3);seat();pop('New clip! +3',mx(0)+190,jb()+52,'#ff7a3d',28);}(FOUND[q[1]]=FOUND[q[1]]||{})[key]=1;var hitC=call&&call.m===q[1];watching().forEach(function(p){p.face(q[1]);if(q[1]!=='sad')p.jump=.42;});
   if(hitC){var c=call;call=null;cw=.9;streak++;S.run=Math.max(S.run,streak);c.p.face(q[1]);c.p.jump=.6;Street.enter(c.p,Toy.pearl);FX.win();gain(streak%3===0?10:6);if(streak%3===0)pop('The whole street wants in!',683,268,'#17a673',36);seen[key]=1;}else if(seen[key]&&call){}else if(seen[key]){saying=q[0]+' Again?';lose(2,'They keep doing that.');}
   else{seen[key]=1;nf++;gain(1);if(q[1]==='scared')FX.gasp();else FX.in();}
   var a=ASK[ask];if(a&&a[1].split('|').indexOf(key)>=0){ask++;gain(4);FX.win();turn(function(){return 1;});var b=ASK[ask];job(b?b[0]:'You know your clips now. Here come the shouts.',b?'Yes! Four more people for that one.':'');}}
 }
};
