/* 0 THE QUEUE: fire popcorn at hungry people and they queue for The Pearl. Then MegaMax switches on a big screen and takes them all. Popcorn is no good now. She needs a trailer. */
SC.start=async function(){
 var T=Toy.T,NEED=15,FLY=.5,G=null,barrel,shots=[],gulls=[],wt=0,gt=0,people=0,kept=0,combo=0,best=0,big=0,hits=0,out=0,recoil=0,crumbs=[],steal=0;
 job('Loading the street','');await Clips.load(['side','launch']);Street.clear();Toy.view(0,1);Toy.pearl.grade(null);Toy.pearl.cut('side');Toy.pearl.loop=1;Toy.pearl.words(function(x){x.fillStyle='#17324d';x.fillRect(0,0,640,360);x.textAlign='center';x.fillStyle='#ffc21a';x.font='92px Chewy';x.fillText('Film tonight',320,165,600);x.fillStyle='#fff';x.font='800 40px Nunito';x.fillText('Popcorn is free',320,250,600);});
 Toy.mega.cut(null);clearInterval(megaAd.i);Toy.mega.words(function(x){x.fillStyle='#2a2140';x.fillRect(0,0,640,360);x.textAlign='center';x.fillStyle='#8a5cd0';x.font='900 60px Nunito';x.fillText('OPENING SOON',320,200,600);});
 cannon();
 try{for(;;){if(await go())break;}await robbed();}finally{if(G&&G.parent)G.parent.remove(G);}
 job('Your trailer needs a film studio. What is yours called?','It goes on your trailer. Do not use your own name.');S.studio=await ask('Type a studio name','Open my studio',22,'Click in the white box and make up a studio name. Try a colour and an animal.');
 Toy.view('pearl');Toy.pearl.words(function(x){x.fillStyle='#10131f';x.fillRect(0,0,640,360);x.textAlign='center';x.fillStyle='#ffc21a';x.font='76px Chewy';x.fillText(S.studio,320,180,600);x.fillStyle='#fff';x.font='800 30px Nunito';x.fillText('presents',320,250);});FX.win();
 S.rate=best>=8?3:best>=4?2:1;S.star.start=Math.max(S.star.start||0,S.rate);
 job(S.studio+' is open. You have one hour to save The Pearl.','First, find out what makes a street stop and look.');await next('Show me the clips');Toy.pearl.words(null);

 async function go(){Street.clear();shots=[];gulls=[];people=0;combo=0;big=0;out=0;wt=0;gt=5;
  for(var i=0;i<kept;i++)seat({now:1});people=kept;
  job('Nora needs a queue. Fire popcorn at hungry people!','Click a little in front of them. Feed four in a row for a BIG POP!');
  if(!hits)for(i=0;i<3;i++)walker(i*3.4-5);
  clock(60+12*ez(),'Doors open in',function(){out=1;});
  var r=await run({tick:function(d,end){if(out)end(0);if(people>=NEED)end(1);step(d*slow());},down:fire,over:over,
   help:function(){var g=gulls[0],p=pick();if(g&&g.p)return{at:[g.x-34,g.y,34,28],t:'A gull is after somebody in the queue. Hit it first.'};return p?{at:aim(p).concat([34,30]),t:big?'You have a BIG POP. Click where the most hungry people are.':'This person is walking. Click inside the ring, just in front of them.'}:{t:shots.length?'Your popcorn is in the air. Now find the next hungry person.':'Nobody hungry is near. Wait a moment for the next one.'};},
   auto:function(){if(S.t-steal<.42)return;var g=gulls[0],p=pick();if(g&&g.p){steal=S.t;fire([g.x+g.vx*FLY,g.y+g.vy*FLY]);}else if(p){steal=S.t;fire(aim(p));}}});
  clockOff();if(r)return 1;
  kept=Math.floor(people*.6);job('The doors opened and only '+people+' came. Nora needs '+NEED+'.','Aim where they will be, not where they are.');await next('Try again');return 0;}

 function walker(x){var l=Math.random()<.5,p=Street.add({x:x==null?(l?-10.8:10.8):x,z:3.3+Math.random()*2,dir:x==null?(l?1:-1):(Math.random()<.5?1:-1),sp:1.5+Math.random()*1.1+people*.05});p.hungry=1;p.face('sad');return p;}
 function head(p,dt){return Toy.px(p.x+(p.st==='walk'?p.dir*p.sp*(dt||0):0),1.35*p.s,p.z);}
 function aim(p){return head(p,FLY);}
 function pick(){var b=null;Street.P.forEach(function(p){if(!p.hungry||p.st!=='walk'||p.got||shots.some(function(s){return s.p===p;}))return;var q=aim(p);if(q[0]<40||q[0]>1326)return;if(!b||Math.abs(p.x)<Math.abs(b.x))b=p;});return b;}
 function mouth(){return Toy.px(0,1.55,6);}
 function fire(m){if(shots.length>4)return;var q=mouth();recoil=1;snd(130,.16,'square',.12,50);snd(700,.08,'triangle',.06,1500,.02);var near=null;Street.P.forEach(function(p){if(!p.hungry||p.st!=='walk')return;var a=aim(p);if(Math.hypot(a[0]-m[0],a[1]-m[1])<44)near=p;});shots.push({x0:q[0],y0:q[1],x:m[0],y:m[1],t:0,p:near,big:big,bits:(big?Array(34).fill(0):[0,1,2,3,4,5,6]).map(function(){return big?[Math.random()*250-125,Math.random()*130-65,Math.random()*7+8]:[Math.random()*30-15,Math.random()*22-11,Math.random()*4+6];})});if(big){big=0;snd(70,.4,'sawtooth',.16,30);}}
 function step(d){recoil=Math.max(0,recoil-d*5);if(G){var m=S.m||[683,150],q=mouth();barrel.rotation.y=Math.max(-1.2,Math.min(1.2,-(m[0]-q[0])/420));barrel.position.z=recoil*.25;}
  wt-=d;if(wt<=0){wt=1.15-Math.min(.35,people*.02);if(Street.P.filter(function(p){return p.hungry;}).length<7)walker();}
  gt-=d;if(gt<=0&&people>3&&!gulls.length){gt=6.5;var w=watching(),v=w[Math.floor(Math.random()*w.length)];if(v){var q2=Toy.px(v.x,2.3,v.z);gulls.push({x:1366,y:60,p:v,vx:0,vy:0,f:0,tx:q2[0],ty:q2[1]});snd(1100,.25,'sawtooth',.05,700);snd(1200,.25,'sawtooth',.05,760,.28);}}
  gulls.forEach(function(g){g.f+=d;var sx=g.x,sy=g.y;if(g.p){var L=Math.hypot(g.tx-g.x,g.ty-g.y),v=Math.min(L,330*d);g.x+=(g.tx-g.x)/(L||1)*v;g.y+=(g.ty-g.y)/(L||1)*v;if(L<8){var p=g.p;g.p=null;if(p.seat!=null){people--;combo=0;leave(p,'My popcorn!');FX.bad();pop('−1',g.x,g.y,'#e8123c',30);}}}else{g.x-=420*d;g.y-=(g.hit?-160:260)*d;}g.vx=(g.x-sx)/(d||1);g.vy=(g.y-sy)/(d||1);});gulls=gulls.filter(function(g){return g.x>-80&&g.y>-80&&g.y<H+80;});
  shots.forEach(function(s){s.t+=d/FLY;if(s.t>=1)land(s);});shots=shots.filter(function(s){return s.t<1;});crumbs=crumbs.filter(function(c){return S.t-c.t<1.4;});}
 function land(s){var g=gulls.filter(function(g){return g.p&&Math.hypot(g.x-s.x,g.y-s.y)<58;})[0];if(g){g.p=null;g.hit=1;FX.win();pop('Got it!',g.x,g.y,'#17a673',30);return;}
  if(s.big){var n=0;Street.P.slice().forEach(function(p){if(!p.hungry||p.got)return;var q=head(p);if(Math.abs(q[0]-s.x)<210&&Math.abs(q[1]-s.y)<130){n++;feed(p);}});crumbs.push({x:s.x,y:s.y,t:S.t,b:s.bits});FX.chop();pop(n?(n>1?'BIG POP! '+n+' fed at once!':'BIG POP!'):'BIG POP! But nobody was there.',s.x,s.y-50,'#e8123c',36);return;}
  var b=null,bd=50;Street.P.forEach(function(p){if(!p.hungry||p.got)return;var q=head(p),l=Math.hypot(q[0]-s.x,(q[1]-s.y)*.8);if(l<bd){bd=l;b=p;}});
  if(!b){combo=0;FX.pop();crumbs.push({x:s.x,y:s.y,t:S.t,b:s.bits});return;}
  feed(b);combo++;best=Math.max(best,combo);S.popBest=best;if(combo%4===0){big=1;FX.win();pop('BIG POP ready!',s.x,s.y-34,'#e8123c',34);return;}if(combo>2)snd(500+combo*60,.12,'triangle',.12);pop(combo>2?combo+' in a row!':'Yum!',s.x,s.y-34,'#17a673',combo>2?30:24);
 }
 function feed(b){b.got=1;b.hungry=0;hits++;b.jump=.5;b.face('love');b.love='l';FX.in();join(b);people++;}
 function join(p){var u={};Street.P.forEach(function(q){if(q.seat!=null)u[q.seat]=1;});for(var i=0;i<16&&u[i];i++);var q=Street.spot(Math.min(15,i));p.seat=i;p.fast=4.2;Street.go(p,q[0],q[1],function(){p.love=null;p.st='watch';p.face('happy');Street.face(p,Toy.pearl);});}
 function corn(x,y,r){ox.fillStyle='#fff6d8';ox.strokeStyle='#d9a441';ox.lineWidth=1.5;ox.beginPath();[[0,-.5],[.55,0],[0,.5],[-.55,0]].forEach(function(o){ox.moveTo(x+o[0]*r+r*.62,y+o[1]*r);ox.arc(x+o[0]*r,y+o[1]*r,r*.62,0,6.3);});ox.stroke();ox.fill();ox.fillStyle='#ffc21a';ox.beginPath();ox.arc(x,y,r*.3,0,6.3);ox.fill();}
 function over(){meter(mx(230),jb(),230,30,people/NEED,'#17a673','Queue: '+people+' of '+NEED);
  crumbs.forEach(function(c){c.b.forEach(function(b){corn(c.x+b[0]*1.5,c.y+14+b[1]*.5,b[2]*.8);});});
  Street.P.forEach(function(p){if(p.hungry&&p.st==='walk'&&!p.got){var q=Toy.px(p.x,2.05*p.s,p.z);bub('🍿?',q[0],q[1]-8,17);}});
  shots.forEach(function(s){var t=s.t,x=s.x0+(s.x-s.x0)*t,y=s.y0+(s.y-s.y0)*t-Math.sin(t*3.14)*70;s.bits.forEach(function(b){corn(x+b[0]*t*1.3,y+b[1]*t*1.3,b[2]);});});
  gulls.forEach(gull);
  if(S.m&&act&&big){ox.fillStyle='rgba(255,194,26,.28)';ox.strokeStyle='#ff7a3d';ox.lineWidth=5;ox.beginPath();ox.ellipse(S.m[0],S.m[1],190+Math.sin(S.t*8)*8,110+Math.sin(S.t*8)*5,0,0,6.3);ox.fill();ox.stroke();txt('BIG POP',S.m[0],S.m[1]-84,24,'#e8123c','#fff');}
  if(S.m&&act){ox.strokeStyle='#e8123c';ox.lineWidth=3;ox.beginPath();ox.arc(S.m[0],S.m[1],20,0,6.3);ox.moveTo(S.m[0]-28,S.m[1]);ox.lineTo(S.m[0]-12,S.m[1]);ox.moveTo(S.m[0]+12,S.m[1]);ox.lineTo(S.m[0]+28,S.m[1]);ox.stroke();}}
 function gull(g){txt('🐦',g.x,g.y+Math.sin(g.f*14)*5,g.hit?34:46);if(g.p)bub('Mine!',g.x+4,g.y-34,16);}
 function cannon(){var L=function(c){return new T.MeshLambertMaterial({color:c});},B=function(w,h,d,c){var m=new T.Mesh(new T.BoxGeometry(w,h,d),L(c));m.castShadow=true;return m;};G=new T.Group();var box=B(1.25,.8,.9,'#e8483f');box.position.y=.62;G.add(box);[-.42,0,.42].forEach(function(x){var s=B(.2,.82,.92,'#fff4e2');s.position.set(x,.62,0);G.add(s);});
  [-.5,.5].forEach(function(x){var w=new T.Mesh(new T.CylinderGeometry(.3,.3,.14,18),L('#17324d'));w.rotation.z=1.57;w.position.set(x*1.42,.3,0);G.add(w);});
  barrel=new T.Group();var b=new T.Mesh(new T.CylinderGeometry(.2,.3,.95,18),L('#ffc21a'));b.rotation.x=-.75;b.position.set(0,1.3,-.2);b.castShadow=true;barrel.add(b);var r=new T.Mesh(new T.TorusGeometry(.22,.07,8,20),L('#ff7a3d'));r.rotation.x=.82;r.position.set(0,1.64,-.53);barrel.add(r);G.add(barrel);G.position.set(0,0,6);Toy.pearl.g.parent.add(G);}
 async function robbed(){hide();gulls=[];shots=[];Street.P.slice().forEach(function(p){if(p.seat==null)Street.gone(p);});job('You did it! The queue goes right down the street.','Best run: '+best+' in a row.');FX.win();watching().forEach(function(p){p.jump=.5;p.face('laugh');});await wait(1900);
  Toy.mega.words(null);megaAd();FX.gasp();Music.play('race');Toy.view(0);job('Oh no. What is THAT?','');watching().forEach(function(p){p.face('wow');Street.face(p,Toy.mega);p.jump=.5;});await wait(1500);
  var q=watching(),n=q.length,i=0,wt2=0,no=['Popcorn? Shh!','I am watching this!','Out of the way!','Look at THAT!'],sh=0,stay=null,h0=head;job('Stop them! Fire!','Somebody might stay for popcorn.');
  await run({tick:function(d,end){step2(d);wt2-=d;if(wt2<=0&&i<q.length){wt2=.36;var p=q[i++];if(p!==stay){p.seat=null;p.fast=2.4;p.face('wow');n--;Street.enter(p,Toy.mega);}}if(i>=q.length&&!Street.P.filter(function(p){return p!==stay;}).length)end();},down:fire,
   over:function(){meter(mx(230),jb(),230,30,n/NEED,'#e8123c','Queue: '+n+' of '+NEED);shots.forEach(function(s){var t=s.t,x=s.x0+(s.x-s.x0)*t,y=s.y0+(s.y-s.y0)*t-Math.sin(t*3.14)*70;s.bits.forEach(function(b){corn(x+b[0]*t*1.3,y+b[1]*t*1.3,b[2]);});});},help:function(){var p=Street.P.filter(function(p){return p!==stay;})[0];return p?{at:head(p).concat([34,30]),t:'Try your popcorn on them. See if they stop.'}:{t:'Watch where they go.'};},auto:function(){var p=Street.P.filter(function(p){return p!==stay;})[0];if(S.t-steal>.6&&p){steal=S.t;fire(head(p,.3));}}});
  function step2(d){recoil=Math.max(0,recoil-d*5);var m=S.m||[683,150],q=mouth();barrel.rotation.y=Math.max(-1.2,Math.min(1.2,-(m[0]-q[0])/420));barrel.position.z=recoil*.25;shots.forEach(function(s){s.t+=d/FLY;if(s.t>=1){var b=null,bd=60;Street.P.forEach(function(p){var h=head(p),l=Math.hypot(h[0]-s.x,h[1]-s.y);if(l<bd){bd=l;b=p;}});FX.pop();if(b){if(sh===2&&!stay){stay=b;var z=Street.spot(2);b.fast=1.6;Street.go(b,z[0],z[1],function(){b.st='watch';});b.face('love');b.love='l';b.jump=.6;if(q.indexOf(b)<i)n++;FX.win();Street.say(b,'Ooh, butter! I am staying.',2600);pop('One stayed!',h0(b)[0],h0(b)[1]-60,'#17a673',32);sh++;}else if(b!==stay){Street.say(b,no[sh++%4],1200);b.jump=.2;}}}});shots=shots.filter(function(s){return s.t<1;});}
  Music.stop();Toy.view('pearl');var nora=Street.add({x:-4.4,z:2.2,st:'stay',look:{coat:'#e8483f',hair:'#e9e4da',kind:0}});nora.ry=.15;nora.face('sad');
  job((stay?'Only one stayed.':'Every one of them went.')+' If nobody comes tonight, Nora has to close.','MegaMax only won because of what was on its screen.');await next('We have a film too');nora.face('happy');Street.say(nora,'It is called Wing It!',2600);Toy.pearl.words(null);Toy.pearl.cut('launch');job('Wing It! is a cat, a dog and a home-made spaceship.','Make a trailer so good that they all come back.');await next('I will do it');Street.clear();}
};
