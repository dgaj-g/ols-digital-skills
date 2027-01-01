/* 6 WORDS IN HIS MOUTH: she types words blind, they become the captions, she lands them as he talks. */
function line_(x,y,h,k,t_,n,sel){rr(x,y,466,h,12,sel?'#ffc21a':'#fff','#17324d',3);rr(x+8,y+10,30,30,7,'#17324d');txt(k,x+23,y+26,20,'#fff');ox.font='800 18px Nunito';var L=wrap(ox,t_,400);L.forEach(function(l,q){txt(l,x+48,y+20+q*21,18,'#17324d',0,'left');});txt(n,x+48,y+h-11,13,'#5a6b7c',0,'left');}
SC.words=async function(){
 var ASK=[['Type a food you hate.','a food','cold beans'],['Type something you would shout at a bus.','a shout','Wait for me'],['Type a silly name for a pet.','a name','Sir Fluff'],['Type a place you do not want to go.','a place','the dentist']];
 var SH=[['wave',4.2,'Hello, {2}!','Hello! I am {2} and I have come to fix your ship.'],['slide',4,'{0}!','Who put {0} on the stairs? I nearly slipped!'],['horn',3.6,'{1}!','{1}! That is what this horn says when it is cross.'],['panic',3.8,'{0} on fire!','Do not panic, but somebody set fire to {0} and to my seat!'],['spin',4,'Next stop, {3}!','Next stop, {3}! Please hold on to your tail and your hat.'],['sad',4.4,'Sorry, {2}.','Sorry, {2}. I only wanted to take you to {3}.']];
 job('Loading the film','');await Clips.load(SH.map(function(s){return s[0];}));var w=null,lau=0,rec=[];Street.clear();Toy.view('pearl');Toy.pearl.grade(null);Toy.pearl.words(null);Toy.pearl.loop=1;Toy.pearl.cut('wave');
 job('This film has no words. Rose cannot hear, so she needs captions.','You write what the dog says. First, a few odd questions.');await next();
 w=[];for(var i=0;i<4;i++){job(ASK[i][0],'Question '+(i+1)+' of 4. Do not ask why yet.');var a=(await ask(ASK[i][1],'Use it',18))||ASK[i][2];w.push(a.replace(/[.!?]+$/,'')||ASK[i][2]);FX.pop();}
 for(;;){if(await go())break;}
 var one=lau,rec1=rec;Toy.pearl.words(null);job('“More!” shouts the street. Now the cat wants to talk too.','Two more odd questions first.');await next();
 var AS2=[['Type a job you would hate.','a job','bin tester'],['Type something you might find under a bed.','a thing','an old sock']];for(i=0;i<2;i++){job(AS2[i][0],'Question '+(i+1)+' of 2.');a=(await ask(AS2[i][1],'Use it',18))||AS2[i][2];w.push(a.replace(/[.!?]+$/,'')||AS2[i][2]);FX.pop();}
 var DU=[['team',0,'My last job was {4}.','That explains the smell.'],['window',1,'No. It is my lunch.','Is that {5}?'],['shock',0,'Go on. It is only {5}.','{1}!'],['squash',1,'I thought you were {0}.','You are sitting on me, {2}.'],['tumble',0,'Are we there yet?','We are landing on {3}!']];
 job('Loading the film','');await Clips.load(DU.map(function(s){return s[0];}));for(;;){if(await chat())break;}
 lau+=one;rec=rec1.concat(rec);S.rate=lau>=160?3:lau>=120?2:1;Toy.pearl.words(null);S.caps=rec;if(await stars('words',S.rate,'Rose read every word. The street laughed '+lau+' times.','Get 160 laughs for three stars.'))return SC.words();
 /* two of them talking: the moving bars show who. Her caption has to go to the right one. */
 async function chat(){lau=0;rec=[];Street.clear();Toy.view('pearl');var bad=0,q;job('Press 1 when the dog talks. Press 2 when the cat talks.','Rose has to know who said what.');await next('Show the film');
  for(q=0;q<DU.length;q++){bad+=await pair(q);if(bad>3+ez()){job('Rose is lost. Who said that?','Too many wrong words. Look at the moving bars. Fat and slow is the dog. Thin and fast is the cat.');Toy.pearl.words(null);await next('Try again');return 0;}}
  Toy.pearl.words(null);return 1;}
 async function pair(q){var s=DU[q],L=[fill(s[2]),fill(s[3])],ord=[s[1],1-s[1]],t=0,n=0,miss=0,st=.7+Math.random()*.9,show=null,till=0,res='',rT=-9,done=0;Toy.pearl.loop=1;Toy.pearl.words(null);Toy.pearl.cut(s[0],0,1);FX.cut();job('Chat '+(q+1)+' of 5','Who is that? Fat, slow bars: dog. Thin, fast bars: cat.');
  await run({tick:function(d,end){t+=d;if(done){done-=d;if(done<=0)end();return;}if(n>1){if(t>till)done=.4;return;}if(t>st&&Math.floor(t*9)!==Math.floor((t-d)*9))snd((ord[n]?420:190)+Math.random()*130,.07,'sawtooth',.05,150);if(t>st+1.5)land(-1);},
    key:function(c){if(c==='Digit1'||c==='Numpad1')put(0);if(c==='Digit2'||c==='Numpad2')put(1);},down:function(m){if(m[0]>880&&m[0]<1350){if(m[1]>150&&m[1]<206)put(0);else if(m[1]>=212&&m[1]<268)put(1);}},
    over:function(){[0,1].forEach(function(k){var x0=60+k*215,c=k?'#7fd0ff':'#ffc21a';for(var j=0;j<(k?11:5);j++){var h=k?7+(j%2)*8:16+(j%2)*18;rr(x0+(k?j*9:j*20),248-h/2,k?5:14,h,k?2:6,c);}txt(k?'2  Cat: thin, fast':'1  Dog: fat, slow',x0+48,284,18,'#17324d','#fff');});(function(){var tk=!done&&n<2&&t>st,k=ord[n];rr(40,104,430,96,14,'#fff','#17324d',4);txt('Voice',76,88,18,'#17324d','#fff');for(var j=0;j<(tk&&k?34:17);j++){var h=!tk?5:k?8+Math.abs(Math.sin(t*34+j*2.3))*26:16+Math.abs(Math.sin(t*9+j*.9))*58;rr(tk&&k?58+j*12:58+j*24,154-h/2,tk&&k?6:16,h,tk&&k?3:7,tk?'#17324d':'#b9c8d6');}})();
     if(show){ox.font='800 27px Nunito';var wd=ox.measureText(show[1]).width;rr(440-wd/2-14,330,wd+28,40,8,'rgba(8,12,24,.9)');txt(show[1],440,350,27,show[0]?'#7fd0ff':'#ffc21a');}
     line_(880,150,56,'1',L[0],'the dog',show&&!show[0]);line_(880,212,56,'2',L[1],'the cat',show&&show[0]);meter(900,330,300,30,(one+lau)/160,'#17a673','Laughs: '+(one+lau));if(t-rT<1.3)bub(res,640,150,24);},
    help:function(){return n>1||t<st?{x:500,y:250,t:'Wait. The voice bars are about to jump.'}:{x:500,y:250,at:[1115,ord[n]?240:178,240,30],t:ord[n]?'Thin, fast bars. That is the cat. Press 2.':'Fat, slow bars. That is the dog. Press 1.'};},
    auto:function(){if(n<2&&t>st+.05)put(ord[n]);}});Toy.pearl.words(null);return miss;
  function put(k){if(done||n>1)return;if(t<st){if(t>till)pop('Nobody has spoken yet!',330,120,'#e8123c',24);return;}land(k);}
  function land(k){var who=ord[n],ok=k===who;if(ok){var g=t-st<.6?11:8;lau+=g;pop('+'+many(g,'laugh','laughs'),300,120,'#17a673',28);res=n?'“Ha! Good one!”':'“Ha ha!”';show=[who,L[who]];rec.push([s[0],L[who]]);FX.in();}else{miss++;res=k<0?'“Who said something?”':who?'“But the cat said that!”':'“But the dog said that!”';show=k<0?null:[k,L[who]];FX.bad();}rT=t;n++;till=t+1.5;st=t+1.5+Math.random()*.8;}
 }
 function fill(t,cap){var s=t.replace(/\{(\d)\}/g,function(_,n){return w[n];});return s.charAt(0).toUpperCase()+s.slice(1);}
 function capt(s,frac){return function(x){x.clearRect(0,0,640,360);x.font='800 27px Nunito';x.textAlign='left';var L=wrap(x,s,560),n=0,tot=s.length,y=344-(L.length-1)*34;L.forEach(function(l){var wd=x.measureText(l).width,x0=320-wd/2;x.fillStyle='rgba(8,12,24,.86)';x.fillRect(x0-10,y-27,wd+20,36);var done=Math.max(0,Math.min(1,(frac*tot-n)/l.length));x.fillStyle='#fff';x.fillText(l,x0,y);if(frac<1.01){x.save();x.beginPath();x.rect(x0-4,y-30,(wd+8)*done,42);x.clip();x.fillStyle='#ffc21a';x.fillText(l,x0,y);x.restore();}n+=l.length+1;y+=34;});};}
 async function go(){lau=0;rec=[];Street.clear();Toy.view('pearl');var bad=0,ro=Toy.person?null:null;
  job('Now you see. Those are the dog’s words!','When he talks, press 1 for the short line. Press 2 for the long one.');await next('Show the film');
  for(var i=0;i<SH.length;i++){var g=await shot(i);if(!g)bad++;if(bad>2+ez()){job('Rose lost the story.','“He was talking. There was nothing to read!” Start again.');Toy.pearl.words(null);await next('Try again');return 0;}}
  var LN=45-5*ez();if(lau<LN){job('Only '+many(lau,'laugh','laughs')+'. The street needs '+LN+'.','Long lines get more laughs, but only if you press the moment he talks.');Toy.pearl.words(null);await next('Try again');return 0;}
  /* the whole scene with her words */
  job('Here is the whole scene, in your words.','');Toy.view('near');crowd(12,{now:1});turn(function(){return 0;});for(i=0;i<rec.length;i++){Toy.pearl.loop=1;Toy.pearl.cut(rec[i][0],0,1);FX.cut();Toy.pearl.words(capt(rec[i][1],2));await wait(500);watching().forEach(function(p){p.face('laugh');p.jump=.4;});await wait(1500);}
  return 1;}
 async function shot(i){var s=SH[i],len=s[1],sp=[fill(s[2]),fill(s[3])],t=0,on=-1,at=0,talk=.7+Math.random()*1.1,res='',done=0,rate=22,frac=0,early=0;Toy.pearl.loop=1;Toy.pearl.words(null);Toy.pearl.cut(s[0],0,1);FX.cut();
  job('Shot '+(i+1)+' of 6','When he talks, press 1 or 2. Is there time to read the long one?');
  await run({tick:function(d,end){t+=d;if(done){done-=d;if(done<=0)end();return;}if(t>talk&&t<talk+1.7&&Math.floor(t*9)!==Math.floor((t-d)*9))snd(190+Math.random()*130,.07,'sawtooth',.05,150);
     if(on>=0){frac=(t-at)*rate/sp[on].length;if(frac>=1){res=on?2:1;var n=on?18:9;if(at-talk<.35){n+=3;}lau+=n;rec.push([s[0],sp[on]]);pop('+'+many(n,'laugh','laughs'),300,150,'#17a673',30);FX.in();[0,.12,.24].forEach(function(a){snd(500+Math.random()*200,.1,'triangle',.08,300,a);});done=1.5;return;}}
     if(t>=len){res=0;done=1.7;FX.bad();Toy.pearl.words(null);rec.push([s[0],sp[0]]);pop(on<0?'He talked. She saw nothing.':'Cut off! She got '+Math.floor(frac*sp[on].split(' ').length)+' words.',330,150,'#e8123c',26);}},
    key:function(c){if(c==='Digit1'||c==='Numpad1')put(0);if(c==='Digit2'||c==='Numpad2')put(1);},
    down:function(m){if(m[0]>880&&m[0]<1350){if(m[1]>150&&m[1]<206)put(0);else if(m[1]>=212&&m[1]<290)put(1);}},
    over:function(){if(on>=0&&!(done&&!res))big(sp[on],done?2:Math.min(1,frac));var tk=t>talk&&t<talk+1.7&&!done;/* the sound, drawn */for(var j=0;j<12;j++){var h=tk?14+Math.abs(Math.sin(t*20+j*1.7))*52:5;rr(40+j*17,150-h/2,11,h,5,tk?'#ffc21a':'rgba(255,255,255,.7)');}if(tk&&on<0)bub('He is talking!',138,212,26,'#ffc21a');
     line_(880,150,56,'1',sp[0],'short',on===0);line_(880,214,78,'2',sp[1],'long, twice the laughs',on===1);meter(900,330,300,30,lau/80,'#17a673','Laughs: '+lau);
     rr(900,304,300,12,6,'#fff','#17324d',2);rr(900,304,300*Math.max(0,1-t/len),12,6,'#ff7a3d');txt('Shot ends',1245,310,15,'#17324d','#fff');
     if(done)bub(res===2?'“Ha! I read ALL of that!”':res===1?'“Ha ha! Got it!”':'“What did he say?”',640,150,24);},
    help:function(){return t<talk?{x:500,y:250,t:'Wait. The bars on the left jump when he talks.'}:{x:900,y:255,at:[1115,180,240,30],t:'He is talking now. Press 1. Rose needs time to read it before the shot ends.'};},
    auto:function(){if(on<0&&t>talk+.02&&!done)put(t+sp[1].length/rate<len-.1?1:0);}});
  Toy.pearl.words(null);return res;
  function put(k){if(on>=0||done)return;if(t<talk){if(!early){early=1;pop('He has not spoken yet!',330,150,'#e8123c',26);FX.bad();lau=Math.max(0,lau-3);}return;}on=k;at=t;FX.pop();}
  function big(s,f){ox.font='800 27px Nunito';var L=wrap(ox,s,700),n=0,tot=s.length,y=350-(L.length-1)*38;L.forEach(function(l){ox.font='800 27px Nunito';var wd=ox.measureText(l).width,x0=440-wd/2;rr(x0-14,y-20,wd+28,38,8,'rgba(8,12,24,.9)');txt(l,x0,y,27,'#fff',0,'left');var u=Math.max(0,Math.min(1,(f*tot-n)/l.length));if(f<1.01&&u>0){ox.save();ox.beginPath();ox.rect(x0-4,y-24,(wd+8)*u,48);ox.clip();txt(l,x0,y,27,'#ffc21a',0,'left');ox.restore();}n+=l.length+1;y+=38;});}
 }
};
