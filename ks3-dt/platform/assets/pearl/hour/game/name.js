/* 8 THEY STOLE IT: MegaMax plays her four clips in disguise on a wall of nine screens. Put her film's name on them, and keep it there. */
SC.duel=async function(o){o=o||{};
 var MY=(S.scaryLine||['barn','dogin','window','scream']).slice(0,4),NAME='BY '+String(S.studio||'My Studio').toUpperCase().slice(0,22),
  PO=['goose','slide','brolly','panic','alarm','tumble','spin','wings','horn','shock','heart','rip','scream','window','side','flap','team','button'].filter(function(k){return MY.indexOf(k)<0;}).slice(0,10),ALL=MY.concat(PO),T=Toy.T;
 job('Loading the film','');await Clips.load(ALL);ALL.forEach(im);Toy.pearl.grade(null);Toy.pearl.words(null);
 /* a lost wall is played again from that wall, never from the first one */var FROM=1,KT=0;
 for(;;){if(await go())break;}
 if(o.free){best_('duel',S.duelN);if(await stars('duel',S.rate,S.duelN?'You put your studio’s name on '+many(S.duelN,'time','times')+'.':'You put your name on none of them this time.','Do it 40 times for three stars.'))return SC.duel(o);return;}
 if(await stars('duel',S.rate,'MegaMax sold '+many(S.duelT,'ticket','tickets')+' with your film.','Keep it under 18 for three stars.'))return SC.duel(o);
 function own(){megaAd();clearInterval(megaAd.i);Toy.mega.words(function(x){x.fillStyle='#fff';x.fillRect(0,0,640,360);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#17324d';x.font='800 40px Nunito,Arial,sans-serif';x.fillText('SORRY. THIS WAS MADE',278,195);x.fillStyle='#e8123c';x.font='900 '+Math.min(76,780/NAME.length)+'px Nunito,Arial,sans-serif';x.fillText(NAME,278,275);});}
 function cam(sn){var g=Toy.mega.g,a=new T.Vector3(1.75,2.95,10),b=new T.Vector3(1.75,2.95,0);g.localToWorld(a);g.localToWorld(b);Toy.view([a.x,a.y-.55,a.z,b.x,b.y-.55,b.z,5.5],sn);$('job').className='rt';}
 function sh(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
 async function go(){Street.clear();cam(1);megaAd();for(var i=0;i<9;i++){var p=Street.add({x:0,z:0,st:'stay'});var v=new T.Vector3(2.5+i%5*.8-(i>4?.4:0),0,1.6+(i>4?.9:0));Toy.mega.g.localToWorld(v);p.x=v.x;p.z=v.z;p.g.position.set(v.x,0,v.z);p.ry=0;p.face('happy');}var fans=Street.P.slice();
  if(FROM>1)job('Back to wall '+FROM+'.','These four are yours. Put your studio’s name back on them.');else job('MegaMax stole the film you made for Big Dez!','It says MegaMax made it. Take it back: put your studio’s name on it.');
  await run({tick:function(){},over:function(){MY.forEach(function(k,j){var x=36+j%2*300,y=18+Math.floor(j/2)*176;rr(x-6,y-6,296,172,10,'#ffc21a');cell(k,2,x,y,284,160);txt('YOURS',x+48,y+18,18,'#fff','#17324d');});},help:function(){return{el:$('row').querySelector('button'),t:'MegaMax has disguised these four. Remember what happens in each one, then click I know my clips.',x:690,y:190};},auto:function(){act&&S.endRun(1);},down:function(){}},ready());
  $('row').innerHTML='';
  var CW=204,CH=115,G=8,X0=24,Y0=Math.max(9,(H-3*CH-2*G)/2),TOP=o.free?45:55,tix=FROM>1?Math.max(18,Math.min(28,KT)):0,lv=FROM-1,named=0,wrong=0,lost=0,look=-9,mess=[];
  function xy(s){return[X0+s%3*(CW+G),Y0+Math.floor(s/3)*(CH+G)];}
  for(;;){lv++;if(!o.free&&lv>4)break;var t0=tix;
   job(lv===1?'Click your four clips to put your studio’s name on them.':lv===2?'They have a sponge now. Knock it back at them!':lv===3?'A seagull! And now the screens swap places!':lv===4&&!o.free?'Last wall. MegaMax has a pen, to sign their own name!':'Wall '+lv+'. Anything could fly in!',lv===1?'Then keep it on all four for 3 seconds.':lv===3?'Click the seagull before it pecks your name off.':lv===4&&!o.free?'Knock it away, or click the clip to put your name back.':'Keep your name on all four for 3 seconds.');
   if(!await wall())lost=1;if(lost)break;fans.filter(function(p){return!p.gone;}).slice(0,3).forEach(function(p){p.gone=1;p.face('cross');Street.go(p,p.x-9,p.z+.6,function(){});});Street.P.forEach(function(p){p.jump=.3;});FX.win();own();job(['“Hold on. MegaMax did not make this!”','“They stole it? I want my money back!”','“'+S.studio+' made it! Take us to The Pearl!”','“Boo, MegaMax!”'][Math.min(3,lv-1)],o.free?'':'Three people walk out of MegaMax.');await wait(2100);megaAd();}
  S.duelN=named;S.duelT=Math.round(tix);
  if(o.free){S.rate=named>=40?3:named>=20?2:named?1:0;return 1;}
  if(lost){FROM=lv;KT=t0;job('MegaMax sold 55 tickets with your film.',wrong>3?'You named films that were not yours. Look before you click.':'Your clips had no name on them for too long. Look for what happens, not the colours.');await next('Take it back');return 0;}
  S.rate=tix<18?3:tix<34?2:1;job('“It was on the internet. I thought it was free!”','Nora: “Finding it does not make it yours. Ask, and name the maker.”');own();await next('Good. Say my name!');return 1;

  function wall(){var tiles_=sh(MY.concat(sh(PO).slice(0,5))).map(function(k,s){var e={},E=sh(['flip','up','col','zoom','grey']);for(var j=0;j<(lv<3?1:2);j++)e[E[j]]=1;if(lv===1&&e.up){e={flip:1};}var p=xy(s);return{k:k,s:s,x:p[0],y:p[1],mine:MY.indexOf(k)>=0,e:e,c:['#19a7a3','#e8123c','#8a5cd0','#17a673'][Math.floor(Math.random()*4)],zx:Math.random()*.4,zy:Math.random()*.4,n:0,no:-9};});
   tiles_.forEach(function(q){var v=Clips.get(q.k).v;v.loop=true;v.currentTime=Math.random()*.5;v.play().catch(function(){});});
   var hold=0,t=0,sp=null,pen=0,KD={sponge:['🧽','The sponge wipes your name off. Click it before it gets there.','SPLOSH!','#4db8ff'],gull:['🕊️','The seagull pecks your name off. Click it before it lands.','PLOP! On MegaMax!','#ffffff'],pen:['🖊️','They want to sign your film with their name. Click the pen before it gets there.','INK! All over MegaMax!','#3b2a86']},kd=lv===3?'gull':lv===4&&!o.free?'pen':'sponge',spT=lv===1?99:2.2,sw=lv<3?99:2.4;
   function mine(f){return tiles_.filter(function(q){return q.mine&&(f?q.n:!q.n);});}
   function hit(m){if(sp&&!sp.off&&Math.hypot(m[0]-sp.x,m[1]-sp.y)<44){sp.off=.55;sp.fx=sp.x;sp.fy=sp.y;sp.gx=830+Math.random()*420;sp.gy=H-78+Math.random()*30;FX.pop();spT=Math.max(1.6,3.4-lv*.35);return;}
    var q=tiles_.filter(function(q){return m[0]>q.x&&m[0]<q.x+CW&&m[1]>q.y&&m[1]<q.y+CH;})[0];if(!q||q.n)return;if(q.mine){q.n=1;q.f=0;q.nt=S.t;named++;FX.chop();if(mine(1).length===4)FX.pop();}else if(S.t-q.no>.8){q.no=S.t;wrong++;tix+=2;FX.bad();pop('That is somebody else’s film!',330,H/2,'#e8123c',28);}}
   return run({tick:function(d,end){t+=d;var u=mine().length;if(u){hold=0;tix+=u*d*.3*(1-.15*ez());}else{hold+=d;if(hold>=3)return end(1);}if(tix>=TOP)return end(0);
     spT-=d;if(!sp&&spT<=0){var w=mine(1);if(w.length){var q=w[Math.floor(Math.random()*w.length)];if(lv>4||o.free&&lv>1)kd=['sponge','gull','pen'][Math.floor(Math.random()*3)];pen=kd==='pen';sp={k:kd,q:q,x:X0+650,y:-40,t:0,off:0};}else spT=.6;}
     if(sp){if(sp.off){sp.off-=d;var g=1-Math.max(0,sp.off)/.55;sp.x=sp.fx+(sp.gx-sp.fx)*g;sp.y=sp.fy+(sp.gy-sp.fy)*g-Math.sin(g*3.14)*120;if(sp.off<=0){var B=[];for(var i=0;i<9;i++)B.push([(Math.random()-.5)*120,(Math.random()-.5)*70,14+Math.random()*26]);mess.push({x:sp.gx,y:sp.gy,t:S.t,c:KD[sp.k][3],b:B});FX.bad();pop(KD[sp.k][2],Math.max(840,Math.min(1200,sp.gx)),sp.gy-46,'#e8123c',30);Street.P.forEach(function(p){if(Math.random()<.6)p.jump=.35;});sp=null;}}else{var tx=sp.q.x+CW/2,ty=sp.q.y+CH/2,dx=tx-sp.x,dy=ty-sp.y,r=Math.hypot(dx,dy),v=(230+lv*30)*d;if(r>v){sp.x+=dx/r*v;sp.y+=dy/r*v;}else{sp.t+=d;sp.x=tx+Math.sin(S.t*18)*26;if(sp.t>.9){sp.q.n=0;sp.q.f=pen?1:0;FX.bad();sp=null;spT=Math.max(1.6,3.4-lv*.35);}}}}
     sw-=d;if(sw<=0&&hold<2.2){sw=Math.max(1.8,3.2-lv*.15);var a=Math.floor(Math.random()*9),b=(a+1+Math.floor(Math.random()*8))%9,A=tiles_.filter(function(q){return q.s===a;})[0],B=tiles_.filter(function(q){return q.s===b;})[0];A.s=b;B.s=a;FX.cut();}
     tiles_.forEach(function(q){var p=xy(q.s),f=Math.min(1,d*6);q.x+=(p[0]-q.x)*f;q.y+=(p[1]-q.y)*f;});},
    down:hit,
    over:function(){rr(X0-12,Y0-9,3*CW+2*G+24,3*CH+2*G+18,14,'#6b3fb5','#ffe14d',3);
     tiles_.forEach(function(q){var v=Clips.get(q.k).v,z=q.e.zoom?.55:1,vw=v.videoWidth||640,vh=v.videoHeight||360;ox.save();ox.beginPath();ox.rect(q.x,q.y,CW,CH);ox.clip();ox.translate(q.x+CW/2,q.y+CH/2);ox.save();ox.scale(q.e.flip?-1:1,q.e.up?-1:1);if(v.readyState>1)ox.drawImage(v,q.e.zoom?q.zx*vw:0,q.e.zoom?q.zy*vh:0,vw*z,vh*z,-CW/2,-CH/2,CW,CH);ox.restore();
      if(q.e.grey||q.e.col){ox.globalCompositeOperation=q.e.grey?'saturation':'color';ox.fillStyle=q.e.grey?'#777':q.c;ox.fillRect(-CW/2,-CH/2,CW,CH);ox.globalCompositeOperation='source-over';}
      if(q.n){var s=1+Math.max(0,.18-(S.t-q.nt))*4;ox.rotate(-.09);ox.scale(s,s);rr(-94,-21,188,42,8,'#17a673','#fff',4);txt(NAME,0,2,Math.min(27,240/NAME.length),'#fff');}
      else if(q.f){ox.rotate(.07);rr(-94,-21,188,42,8,'#6b3fb5','#ffe14d',4);txt('MADE BY MEGAMAX',0,2,19,'#ffe14d');}
      ox.restore();if(S.t-q.no<.7)rr(q.x+2,q.y+2,CW-4,CH-4,4,null,'#e8123c',6);});
     mess=mess.filter(function(m){return S.t-m.t<3.2;});mess.forEach(function(m){var a=S.t-m.t;ox.globalAlpha=Math.min(1,(3.2-a)*1.5);ox.fillStyle=m.c;ox.strokeStyle='#17324d';ox.lineWidth=1.5;m.b.forEach(function(b,i){ox.beginPath();ox.ellipse(m.x+b[0],m.y+b[1]+a*(6+i*2),b[2],b[2]*(1+a*.12),0,0,6.3);ox.stroke();ox.fill();});ox.globalAlpha=1;});if(sp)txt(KD[sp.k][0],sp.x,sp.y,66,'#fff');
     meter(884,Math.max(196,jb()+14),300,30,Math.min(1,tix/TOP),'#8a5cd0','MegaMax sells: '+Math.floor(tix));
     if(hold>0)meter(884,Math.max(234,jb()+52),300,30,hold/3,'#17a673','All named! Hold on');else txt(4-mine().length+' of 4 have your name on',1034,Math.max(249,jb()+67),20,'#17324d','#fff');
     if(S.t-look<.3)MY.forEach(function(k,j){cell(k,2,700+j*98,H-62,92,52);});},
    help:function(){look=S.t;if(sp&&!sp.off&&sp.q)return{at:[sp.x,sp.y,40,36],t:KD[sp.k][1],x:720,y:300};var q=mine()[0];if(!q)return{t:lv===1?'All four have your name on. Just wait now.':'All four have your name on. Now watch: something will fly in to spoil it.',x:720,y:300};return{at:[X0+(3*CW+2*G)/2,xy(q.s)[1]+CH/2,(3*CW+2*G)/2+4,CH/2+2],t:'One of yours is in this row. Look for what happens in it, then click it to put your name on.',x:720,y:300};},
    auto:function(){if(sp&&!sp.off&&Math.random()<.6)return hit([sp.x,sp.y]);var q=mine()[0];if(q&&Math.random()<.5)hit([q.x+CW/2,q.y+CH/2]);}});}
  function ready(){var b=document.createElement('button');b.className='g';b.textContent='I know my clips';b.onclick=function(){hide();S.endRun(1);};$('row').innerHTML='';$('row').append(b);return 0;}
 }
};
