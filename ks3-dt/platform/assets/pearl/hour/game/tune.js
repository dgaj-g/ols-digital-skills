function NOISE(l){[function(){snd(150,.22,'sine',.4,42);snd(70,.3,'triangle',.2,40);},function(){snd(520,.13,'sawtooth',.14,250);snd(300,.16,'square',.06,190);},function(){snd(660,.16,'triangle',.2);snd(990,.16,'triangle',.09);},function(){Music.noise(.09,.3,2500);snd(230,.08,'square',.1,120);}][l]();}
/* 5 PLAY THE STREET: four clips are four noises. Hit the notes, then play your own bars; they come back as the chorus. */
SC.beat=async function(o){o=o||{};
 var K=['launch','goose','horn','alarm'],KEY=['D','F','J','K'],COL=['#ff7a3d','#19a7a3','#ffc21a','#e8123c'],LX=[533,633,733,833],HY=300,TOP=84;
 job('Loading the film','');await Clips.load(K);Toy.view(0);megaAd();Toy.pearl.words(null);Toy.pearl.grade(null);Music.stop();
 for(;;){if(await go())break;}
 if(o.free){best_('beat',S.beatT);if(await stars('beat',S.rate,'You kept the street dancing for '+many(S.beatT,'second','seconds')+'.','Last 90 seconds for three stars.'))return SC.beat(o);return;}
 if(await stars('beat',S.rate,many(S.beatD,'person is','people are')+' dancing to a tune you made up.','Finish with 18 dancers for three stars.'))return SC.beat(o);
 function noise(l){[function(){snd(150,.22,'sine',.4,42);snd(70,.3,'triangle',.2,40);},function(){snd(520,.13,'sawtooth',.14,250);snd(300,.16,'square',.06,190);},function(){snd(660,.16,'triangle',.2);snd(990,.16,'triangle',.09);},function(){Music.noise(.09,.3,2500);snd(230,.08,'square',.1,120);}][l]();}
 async function go(){var flash=[0,0,0,0];Street.clear();crowd(12,{now:1});watching().forEach(function(p){p.ry=0;p.face('bored');});
  job('The Pearl’s speakers are broken.','Play the clips instead. Each one has its own noise. Try all four.');
  var tr={},tt=0;await run({tick:function(d,end){tt+=d;/* the song starts by itself if nobody tries the noises */if(Object.keys(tr).length===4||tt>25)end();},key:kd(function(l){tr[l]=1;press(l);}),down:md(function(l){tr[l]=1;press(l);}),over:function(){pads();},help:function(){for(var l=0;l<4;l++)if(!tr[l])return{x:900,y:270,at:[LX[l],HY,50,34],t:'Press '+KEY[l]+' on the keyboard, or click this picture.'};return{t:'Good.'};},auto:function(){for(var l=0;l<4;l++)if(!tr[l]){tr[l]=1;press(l);return;}}});
  /* the song: sections of 2 bars, 16 half-beats each */
  var G=[[0,-1,-1,-1,1,-1,-1,-1,0,-1,0,-1,1,-1,-1,-1],[0,-1,2,-1,1,-1,2,-1,0,0,2,-1,1,-1,3,-1],[0,3,2,-1,1,-1,3,3,0,-1,2,2,1,-1,3,2]],bpm=o.free?100:96,E=30/bpm,sec=-1,t=0,step=-1,notes=[],mine=null,ls=null,riffs=[],dn=9,streak=0,mode='',lab='',said='',sT=-9,free=0,PL=o.free?999:12,end_=0,tot=0,LEAD=1.55,sch=[],T0=LEAD+.4,made=0;
  function plan(){sec++;var m=sec%3,rd=Math.floor(sec/3),last=!o.free&&sec===8;if(sec>=PL)return 0;var a=T0;if(o.free||rd<4){if(m===0){mode='hit';var g=G[Math.min(2,rd)];if(o.free&&rd>2)g=G[2].map(function(v){return v<0&&Math.random()<.3?Math.floor(Math.random()*4):v;});add(g,a,'Hit them on the line');}else if(m===1){sch.push({a:a,b:a+16*E,free:1});ls={a:a,n:[]};}else{var q=[];for(var i=0;i<16;i++)q.push(-1);sch.push({a:a,b:a+16*E,mine:1,from:ls});}}
    T0+=16*E;return 1;}
  function add(g,a,l){g.forEach(function(v,i){if(v>=0)notes.push({l:v,t:a+i*E,s:0});});sch.push({a:a,b:a+16*E,lab:l});}
  plan();plan();plan();
  job('Hit the notes on the line.','Miss too many and the street stops dancing.');
  var r=await run({tick:function(d,end){t+=d;var c=sch.filter(function(q){return t>=q.a&&t<q.b;})[0];/* the thump counts the steps of the section it is in, so it always falls with the blocks */
     var s=c?sch.indexOf(c)*16+Math.floor((t-c.a)/st(c)):t<sch[0].a?Math.floor((t-sch[0].a)/E):step;if(s!==step){step=s;if(s%2===0)snd(62,.12,'sine',.22,40);if(s%4===2)Music.noise(.04,.1,6000);if(s%2===0)watching().forEach(function(p,i){if(i<dn){p.jump=.42;p.upW=s%4?0:1;}});}
     sch.forEach(function(q){if(q.mine&&!q.done&&t>=q.a-LEAD){q.done=1;if(!q.from.n.length){q.dull=1;NORA().forEach(function(z){notes.push({l:z.l,t:q.a+z.i*st(q),s:0,me:1,nora:1});});}riffs.push(q.from.n);}});
     free=c&&c.free?1:0;var nl=!c?'':c.free?'YOUR TURN':c.mine?(c.dull?'NORA PLAYS THIS BIT':'YOUR TUNE'):'';if(nl!==lab){lab=nl;if(c&&c.free)job('Your turn. Play anything!','You will hear this tune again later in the song.');else if(c&&c.mine)job(c.dull?'You left it empty, so Nora filled it in.':'That is your tune. Hit it!','The street is dancing to it.');else job('Hit the notes on the line.','A bit quicker now.');if(c&&c.mine){dn=Math.min(20,dn+2);FX.in();}}
     if(T0-t<16*E*1.2){if(sec%3===2&&sec<PL-1){bpm+=o.free?6:10;/* tempo steps up between rounds */E=30/bpm;}if(!plan()&&t>=T0+.3)return end(1);}
     notes.forEach(function(n){if(!n.s&&t>n.t+.17+.02*ez()){n.s=2;miss('Missed it');}});notes=notes.filter(function(n){return n.t>t-.6;});for(var i=0;i<4;i++)flash[i]=Math.max(0,flash[i]-d);
     var ps=watching();while(ps.length<Math.min(16,Math.ceil(dn))){if(!seat())break;ps=watching();}ps.forEach(function(p,i){p.ry=0;p.face(i<dn?(streak>7?'laugh':'happy'):'bored');if(i>=dn)p.upW=0;});if(dn<=0)end(o.free?1:0);},
    key:kd(hit),down:md(hit),
    over:function(){for(var i=0;i<4;i++){ox.fillStyle=free?'rgba(255,194,26,.30)':'rgba(23,50,77,.42)';ox.fillRect(LX[i]-46,TOP,92,HY-TOP+36);}ox.fillStyle='#fff';ox.fillRect(LX[0]-46,HY-2,392,4);if(free){var c=sch.filter(function(q){return q.free&&t>=q.a&&t<q.b;})[0];if(c)for(var j=0;j<16;j++){var x=LX[0]-40+j*24;var k=Math.floor((t-c.a)/st(c));rr(x,TOP+8,20,20,4,j===k?'#ffc21a':j<k?'rgba(255,255,255,.3)':'rgba(255,255,255,.75)');}ls&&ls.n.forEach(function(z){rr(LX[0]-40+z.i*24+3,TOP+11,14,14,3,COL[z.l]);});}
      pads();notes.forEach(function(n){var u=(n.t-t)/LEAD;if(u>1||n.s===1||u<-.15)return;var y=HY-u*(HY-TOP);rr(LX[n.l]-40,y-13,80,26,9,n.s===2?'rgba(255,255,255,.25)':COL[n.l],n.me?'#fff':0,n.me?4:0);if(n.me)txt('★',LX[n.l],y+1,17,'#fff');});
      if(lab)bub(lab,1035,206,28,free?'#ffc21a':'#fff');meter(920,250,230,30,dn/20,dn<5?'#e8123c':'#17a673','Dancing: '+Math.max(0,Math.ceil(dn)));if(streak>4&&!lab)txt(streak+' in a row',1010,205,24,'#17a673','#fff');},
    help:function(){if(free)return{x:920,y:130,at:[683,HY,210,40],t:'Press D, F, J and K any way you like. Fill all the boxes.'};var n=notes.filter(function(n){return!n.s;})[0];return n?{x:920,y:130,at:[LX[n.l],HY,52,34],t:'Press '+KEY[n.l]+' when the block sits on the white line.'}:{t:'Get ready. More blocks are coming down.'};},
    auto:function(){if(free){if(Math.random()<.35)hit(Math.floor(Math.random()*4));return;}notes.forEach(function(n){if(!n.s&&Math.abs(n.t-t)<.09)hit(n.l);});}});
  S.beatT=Math.round(t);S.beatD=Math.max(0,Math.ceil(dn));S.riff=riffs.filter(function(n){return n.length>3;}).pop()||riffs.filter(function(n){return n.length;}).pop()||NORA();if(o.free){S.rate=t>=90?3:t>=55?2:1;return 1;}
  if(!r){job('The street stopped dancing.','Listen for the thump. Press just as each block lands on the line.');await next('Try again');return 0;}
  watching().forEach(function(p,i){p.face(i%3?'happy':'laugh');});S.rate=dn>=18?3:dn>=13?2:1;return 1;
  function miss(w){dn-=.8/(1+.4*ez());streak=0;pops=pops.filter(function(p){return!p.miss;});pop(w,400,230,'#e8123c',22);pops[pops.length-1].miss=1;}
  function st(q){return(q.b-q.a)/16;}
  function NORA(){return G[0].map(function(v,i){return v<0?null:{i:i,l:v};}).filter(Boolean);}
  function hit(l){press(l);if(free){var c=sch.filter(function(q){return q.free&&t>=q.a&&t<q.b;})[0];if(c){var i=Math.min(15,Math.max(0,Math.round((t-c.a)/st(c))));if(!ls.n.some(function(z){return z.i===i;})){ls.n.push({i:i,l:l});/* every note played comes back, even one played at the very end */notes.push({l:l,t:c.b+i*st(c),s:0,me:1});sch.forEach(function(q){if(q.mine&&q.from===ls&&q.dull){q.dull=0;notes=notes.filter(function(n){return!n.nora;});}});dn=Math.min(20,dn+.12);}}return;}
   var n=notes.filter(function(n){return!n.s&&n.l===l&&Math.abs(n.t-t)<.17+.02*ez();})[0];if(n){n.s=1;streak++;dn=Math.min(20,dn+.26);var e=Math.abs(n.t-t);pop(e<.06?'Spot on!':'Yes',LX[l],HY-34,'#17a673',e<.06?24:18);}else if(notes.some(function(n){return!n.s&&n.t-t<.8;}))miss('Too soon');}
  function press(l){flash[l]=.14;noise(l);Toy.pearl.loop=1;Toy.pearl.cut(K[l],0,1);}
  function pads(){for(var i=0;i<4;i++){var f=flash&&flash[i]>0?5:0;rr(LX[i]-46-f/2,HY+6-f/2,92+f,58+f,9,COL[i]);cell(K[i],2,LX[i]-41,HY+11,82,46);rr(LX[i]-14,HY+36,28,26,7,'#17324d');txt(KEY[i],LX[i],HY+50,19,'#fff');}}
 }
 function kd(f){return function(c){var i=['KeyD','KeyF','KeyJ','KeyK'].indexOf(c);if(i>=0)f(i);};}
 function md(f){return function(m){for(var i=0;i<4;i++)if(Math.abs(m[0]-LX[i])<48&&m[1]>HY-30)f(i);};}
};
