/* the story cards, the poster beat and the last file choice */
var CARD9={night:['Which night|do we play?','NIGHT'],away:['Is the away|match on?','AWAY'],table:['Where are we|in the league?','TABLE'],subs:['Have I|paid?','']};
/* the three stories she wrote last lesson (or the ready-made three), pinned up in front of the box */
var MODEL9=[{who:'nophone',want:'night'},{who:'member',want:'table'},{who:'member',want:'away'}];
function cards9(){var l=S.stories||MODEL9;l.forEach(function(s,i){var c=CARD9[s.want];if(!c)return;var a=[908,1086,1264][i],b=118+Math.max(0,1-(S.t-S.ct-i*.25)*4)*-260;seen9([a-88,100,176,176,9]);x.save();x.translate(a,b);x.rotate([-.03,.015,.03][i]);
 pp([-80,0,80,0,80,150,-80,150],'#fff9db',5);pp([-14,-9,14,-9,14,9,-14,9],'#e03131',2);c[0].split('|').forEach(function(w,k){tx(w,0,38+k*22,18,'#1b2a41');});if(s.who==='nophone')tx('(no smartphone)',0,102,14,'#5c6b7f');
 pp([-62,114,62,114,62,138,-62,138],c[1]?'#2b8a3e':'#c2410c',2);tx(c[1]?'ON THE BOX':'NEXT TIME',0,132,15,'#fff');x.restore();});}
async function stories9(){var l=S.stories||MODEL9;var late=l.some(function(s){return s.want==='subs';});
 cast({box:1,girl:{},who:[['G',470,{happy:1}],[6,320,{board:1}]],over:cards9});
 job(S.mine9?'These are your three user stories from last lesson.':'These are three user stories from the members.',late?'A user story says what one person needs. One of yours has to wait until next time.':'A user story says what one person needs. Each one is a sign on your box.');await row([{t:'Got it',v:1,g:1}]);}
/* QUARTER TO EIGHT, a story beat that opens the corridor: she makes a poster with Kit, the place changes, and only her design can be changed. */
var W9=[['Orla',2],['Con',1],['Marta',4],['Tariq',8],['Joan',9],['Nuala',7]];
async function poster9(){S.clk=105;S.fx=[];$('job').style.maxWidth='';
 cast({box:1,girl:{},who:[['G',470,{wide:1}],[6,850,{up:1}],['P',1220,{cross:1,press:1}]],says:[['Nobody knows club night is on!',290,112,440,172,230],['I cut out bits for a poster. Help me?',850,112,850,200,220]]});
 job('Quarter to eight, and nobody is coming.','No people, no club. Make a poster with Kit, fast.');await row([{t:'Make it with Kit',v:1,g:1}]);
 await make9();
 var L=S.look9,D={x:606,y:70,w:150},F={x:876,y:70,w:150},t0=S.t,pen=0,done=0,n=0,next=1.2,wk=[],tries=0;S.clk=112;S.fx=[];
 $('job').style.maxWidth='360px';$('row').innerHTML='';job('The place has changed! Fix the poster.','Everybody is walking to the wrong room.');scene('own');snd(520,.3,'square',.06);
 function sign(X,s,d){pp([X-62,206,X+62,206,X+62,246,X-62,246],'#1971c2',4);tx(s,X,233,20,'#fff');}
 S.own={av:[[D.x-100,20,200,280,8],[F.x-100,20,200,280,8],[1090,6,156,42,7]],frame:function(live){var t=S.t-t0;hall({fl:300,win:[]});sign(76,'HALL');sign(1286,'STAGE');
  if(live&&!done&&t>next&&n<W9.length){wk.push({w:W9[n],X:1180});n++;next=t+2.2;snd(300,.08,'triangle',.05);}
  person(6,330,336,{happy:done,cross:!done,look:1,s:1.1});person(GER,180,330,{up:1,wide:!done,happy:done,look:1});
  pp([D.x-96,58,D.x+96,58,D.x+100,284,D.x-100,284],'#d8a670',5);post9(D.x,D.y,D.w,L,{loose:1,stage:done?1:0,e:3,jig:{place:done?Math.max(0,.4-(t-done)):.15}});if(!done||t-done>1.1)post9(F.x,F.y,F.w,L,{e:3,stage:done?1:0});
  pp([D.x-84,272,D.x+84,272,D.x+84,296,D.x-84,296],'#fff',2);tx('Your design',D.x,290,17,'#1b2a41');pp([F.x-84,272,F.x+84,272,F.x+84,296,F.x-84,296],'#fff',2);tx('Flat copy (PNG)',F.x,290,17,'#1b2a41');
  if(pen>0){pen-=S.dt;var q=Math.sin(S.t*22)*26;limb(F.x+150,250,F.x+20+q,F.y+176,16,'#51cf66',3);limb(F.x+20+q,F.y+176,F.x+4+q,F.y+164,6,'#212529',2);}
  wk.forEach(function(k){if(live)k.X+=(done?210:-78)*S.dt;if(!done)k.X=Math.max(k.X,120+wk.indexOf(k)*62);person(k.w[1],k.X,374,{walk:done||k.X>121+wk.indexOf(k)*62,look:done?1:-1,flip:!done,happy:done,s:.5});});
  if(!done&&t<5)bub('It is on the STAGE now, not in the hall!',330,128,190,18,214,178);else if(done)bub('They are turning round!',330,128,190,18,330,206);
  if(!done){pp([1090,6,1246,6,1246,48,1090,48],n>3?'#ffe3e3':'#fff',4);tx('Wrong way: '+n,1168,34,18,n>3?'#c92a2a':'#1b2a41');}fxs();}};
 help(function(){return{box:[D.x-86,D.y+155,172,48],t:tries?'Your design still has loose parts. Click the place on it.':'The place is wrong. Click it on your design.'};});
 await new Promise(function(r){C={live:1,down:function(p){if(done)return;var y=(p[1]-D.y)/1.5;if(Math.abs(p[0]-F.x)<82&&p[1]>64&&p[1]<272){pen=1.1;tries++;S.shake=.15;snd(260,.4,'sawtooth',.05,190);fx('It will not change!',F.x,46,'#c92a2a');job('A flat copy is one picture. Nobody can change it.','Your design is still in loose parts.');return;}
   if(Math.abs(p[0]-D.x)<82&&y>-4&&y<134){if(y>104){done=S.t-t0;snd(700,.1);snd(880,.25,'triangle',.12);fx('Changed!',D.x,46,'#2b8a3e');job('You changed one part. Kit is making a new flat copy.','The old flat copy goes in the bin.');setTimeout(r,3000);}else{fx('That part is right',D.x,46,'#495057');snd(220,.12);}}}};
  if(window.PILOT){setTimeout(function(){if(C&&C.down)C.down([F.x,F.y+170]);},window.PILOT.q?1200:3200);setTimeout(function(){if(C&&C.down)C.down([D.x,D.y+174]);},window.PILOT.q?2600:6500);}});
 C=null;off();S.own=null;S.fx=[];S.clk=117;$('job').style.maxWidth='';
 cast({box:1,girl:{happy:1},who:[['G',470,{wide:1}],[6,870,{happy:1,up:1}],[2,1000,{happy:1}],[8,1110,{happy:1,up:1}]],say:['They are all going to the stage. So must we!',290,112,440,172,240]});
 job('The one you could change is called the design file.','The flat copy is a PNG. Everybody can see it, but nobody can change it.');await row([{t:'Get the box to the stage!',v:1,g:1}]);}
/* the last choice of the evening: which file goes to the people who build the real one */
async function send9(){var P=function(o){return{note:2,nx:1010,ny:150,box:1,girl:null,who:[['ME',560,o.me],['G',440,o.g],[6,330,o.k],['P',860,{happy:1}],[0,1130,{happy:1}],[8,1240,{happy:1}]],say:o.say};},bad=0;
 cast(P({me:{happy:1},g:{up:1},k:{board:1},say:['The builders need our design by nine tomorrow. Which file?',190,120,412,176,250]}));
 job('Send the right file to the builders.','They want to move one hole lower, for Kit.');
 while(await row([{t:'The flat picture (PNG)',v:0},{t:'The design file',v:1}],function(){return{none:1,b:'The design file',t:'They need to move a hole. Which file can still be changed? Click that one.'};})===0){bad=1;S.shake=.3;snd(200,.3,'sawtooth',.06,120);
  cast(P({me:{wide:1},g:{wide:1},k:{wide:1},say:['It is one flat picture! They cannot move a thing.',190,120,412,176,250]}));job('The hole is stuck where it is. Kit still cannot reach.','Send them something they can change.');}
 snd(523,.12,'triangle');snd(784,.3,'triangle');
 cast(P({me:{happy:1,up:1},g:{happy:1,up:1},k:{happy:1,up:1,board:1},say:['I can reach it!',330,130,330,200]}));job('Sent. They moved the hole down for Kit.','The design file goes to the builders. The flat picture goes on the wall.');await row([{t:'Finish',v:1,g:1}]);}
