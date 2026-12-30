/* 9 THE POSTER: she freezes one frame, sticks cut-outs on it and writes a few words. Then it has to be read from a moving bus. */
SC.poster=async function(){
 var ODD={goose:'Ha! A giant goose!',ring:'Is somebody drowning?',boat:'There is a boat in it!',plunger:'Why is there a plunger?',ext:'Is something on fire?',foot:'What a big foot!','💥':'It goes bang!','❤️':'Aww, a love story!','⭐':'It has a star!'};
 var PW=600,PH=337,X0=20,T=Toy.T,KS=['shock','goose','window','launch','brolly','moon'],SP={},ST=['goose','ring','boat','plunger','ext','foot','💥','❤️','⭐'],
  its=[],wd={w:1,x:300,y:285,s:26,c:0,f:0},blobs=[],sel=null,pic=document.createElement('canvas'),COL=['#fff','#ffe14d','#ff7a3d','#7be8ff'],FN=['Chewy','Creepster','Nunito'],words='',van=0,night=0,vg=null,LP={x:90,y:60,r:140},VY=186,off=0,cv=document.createElement('canvas'),things=[];
 pic.width=640;pic.height=360;cv.width=1024;cv.height=575;
 job('Loading the film','');await Clips.load(KS);ST.slice(0,6).forEach(function(n){var m=new Image();m.src='spr/'+n+'.png';SP[n]=m;});
 Street.clear();Toy.pearl.grade(null);Toy.pearl.words(null);Toy.pearl.loop=1;Toy.pearl.cut('launch',0,1);megaAd();$('job').className='';Toy.view(0);
 function Y0(){return Math.max(9,(H-PH)/2);}
 /* step 1: which clip */
 job('Three buses pass tonight. Make a poster!','Pick the clip with the best picture in it.');
 var k=await new Promise(function(res){tiles(KS,function(q){clockOff();res(q);});clock(25,'First bus in',function(){res('goose');});
  help(function(){return{el:TL.els[1],t:'Click any clip you like. You will freeze one picture from it.'};});S.auto=function(){res('goose');};});
 S.auto=null;tiles(null);help(null);FX.pop();Toy.pearl.loop=0;Toy.pearl.cut(null);
 /* step 2: run the film under the mouse and freeze it */
 var v=Clips.get(k).v,D=v.duration||CL[k].n,at=.1,moved=0,fl=0;v.pause();v.loop=false;$('job').className='po';
 job('Move your mouse across the film.','Click to freeze the best picture.');clock(30,'First bus in',function(){snap_();});
 function snap_(){pic.getContext('2d').drawImage(v,0,0,640,360);fl=1;Toy.pearl.words(function(x){x.drawImage(pic,0,0,640,360);});FX.cut();clockOff();S.endRun(1);}
 await run({tick:function(){if(!v.seeking&&Math.abs(v.currentTime-at*D)>.02)v.currentTime=at*D;},move:function(m){if(m[0]>X0-10&&m[0]<X0+PW+10){at=Math.max(0,Math.min(.985,(m[0]-X0)/PW));moved+=1;}},
  key:function(c){if(c==='ArrowRight'||c==='ArrowLeft'){at=Math.max(0,Math.min(.985,at+(c==='ArrowRight'?1:-1)/(24*D)));moved+=9;}if(c==='Space'||c==='Enter')snap_();},down:function(m){if(m[0]<X0+PW+10){at=Math.max(0,Math.min(.985,(m[0]-X0)/PW));snap_();}},
  over:function(){var y=Y0();rr(X0-7,y-7,PW+14,PH+14,12,'#ffc21a');if(v.readyState>1)ox.drawImage(v,X0,y,PW,PH);rr(X0+10,y+PH-24,PW-20,12,6,'rgba(23,50,77,.75)');var x=X0+10+at*(PW-20);rr(x-4,y+PH-34,8,32,4,'#ff7a3d','#fff',2);rr(816,jb()+12,338,92,14,'#fff','#17324d',2.5);txt('Picture '+(1+Math.floor(at*D*24))+' of '+Math.round(D*24),985,jb()+44,30,'#17324d');txt('One second of film is 24 pictures.',985,jb()+80,18,'#17324d');},
  help:function(){return{at:[X0+PW*.6,Y0()+PH/2,60,50],t:'The film runs as your mouse moves across it. Stop where you like it, then click.',x:816,y:jb()+122};},auto:function(){at=.5;snap_();}});
 async function say(){$('job').className='mid';job('What will your poster say?','A bus goes past fast, so use only a few words.');words=await ask('Your poster words','Use these words',40,'Click in the white box. Say what the film is, in five words or fewer. Then click Use these words.');}
 await say();
 board();
 /* step 3 and 4: dress it, then the bus. The second time a van is parked in front. The third time the street is dark and one lamp is left. */
 var got=[0,0,0];
 for(var b=0;b<3;b++){van=b===1?1:0;night=b===2?1:0;if(night){if(vg)Toy.rem(vg);Toy.view([-1.2,2.15,9,-1.2,2.1,.3,4.6]);job('MegaMax switched off the street lights!','One small lamp still works, and the last bus is coming.');await wait(700);LP.x=wd.x<300?520:80;LP.y=wd.y<168?300:40;fit();show_();Toy.night(1);FX.bad();await wait(2500);}if(van){job('MegaMax parked a van in front of it!','The next bus is coming, and it is faster.');Toy.view(0);vanIn();FX.bad();await wait(2600);}
  for(var tr=0;;tr++){blobs=[];await dress(b?35:tr?40:60);if(b)await guard(tr);var r=await ride(b);got[b]=r;if(r>=5){FX.win();break;}
   $('job').className='';job(r?'Only '+r+' of 8 people could read it all.':'Nobody could read it all.',why());await next('Fix my poster');}
  if(!b){job(got[0]+' of 8 people are coming to The Pearl!','');await wait(1700);}}
 Toy.night(0);things.forEach(function(m){Toy.rem(m);});Street.clear();Toy.view(0);
 var n=got[0]+got[1]+got[2];S.rate=n>=22?3:n>=16?2:1;$('job').className='';
 if(await stars('poster',S.rate,n+' of 24 people came because of your poster.','Get 22 off the buses for three stars.'))return SC.poster();return;

 /* ---- the words on the poster ---- */
 function lay(x){var MW=night?LP.r*2-16:PW-26;x.font='800 '+wd.s+'px '+FN[wd.f];var ls=[],l=[];words.toUpperCase().split(/\s+/).forEach(function(w){if(l.length&&x.measureText(l.concat(w).join(' ')).width>MW){ls.push(l);l=[];}l.push(w);});if(l.length)ls.push(l);var wm=Math.max.apply(null,ls.map(function(q){return x.measureText(q.join(' ')).width;})),h=ls.length*wd.s*1.02;wd.bw=wm;wd.bh=h;return ls;}
 function fit(){lay(ox);while((wd.bw>PW-14||wd.bh>PH-10)&&wd.s>18){wd.s*=.94;lay(ox);}wd.x=Math.max(wd.bw/2+7,Math.min(PW-wd.bw/2-7,wd.x));wd.y=Math.max(wd.bh/2+5,Math.min(PH-wd.bh/2-5,wd.y));}
 function sz(i){if(i.w)return[wd.bw/2,wd.bh/2];if(SP[i.n]){var m=SP[i.n];return[m.width*i.s/2,m.height*i.s/2];}return[52*i.s,52*i.s];}
 function paint(x){x.drawImage(pic,0,0,PW,PH);its.forEach(function(i){x.save();x.translate(i.x,i.y);x.rotate(i.r);var z=sz(i);if(SP[i.n])x.drawImage(SP[i.n],-z[0],-z[1],z[0]*2,z[1]*2);else{x.font=88*i.s+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(i.n,0,4);}x.restore();});
  var ls=lay(x);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';ls.forEach(function(l,j){var y=wd.y-wd.bh/2+(j+.5)*wd.s*1.02;x.lineWidth=Math.max(5,wd.s*.2);x.strokeStyle='#17324d';x.strokeText(l.join(' '),wd.x,y);x.fillStyle=COL[wd.c];x.fillText(l.join(' '),wd.x,y);});
  blobs.forEach(function(p){x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill();for(var i=0;i<7;i++){var g=i*.9+p.x,h=p.r*(1.05+.22*(i%3));x.beginPath();x.arc(p.x+Math.cos(g)*h,p.y+Math.sin(g)*h,p.r*(.16+.07*(i%3)),0,7);x.fill();}x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.arc(p.x-p.r*.35,p.y-p.r*.35,p.r*.2,0,7);x.fill();});
  if(night){x.fillStyle='rgba(12,20,62,.88)';x.beginPath();x.rect(0,0,PW,PH);x.arc(LP.x,LP.y,LP.r,0,Math.PI*2,true);x.fill('evenodd');x.lineWidth=5;x.strokeStyle='#ffe14d';x.beginPath();x.arc(LP.x,LP.y,LP.r,0,Math.PI*2);x.stroke();}}
 function lit(lx,ly){var ls=lay(ox),a=[],sp=ox.measureText(' ').width;ls.forEach(function(l,j){var y=wd.y-wd.bh/2+(j+.5)*wd.s*1.02,q=wd.x-ox.measureText(l.join(' ')).width/2;l.forEach(function(w){var m=ox.measureText(w).width;a.push(Math.hypot(Math.abs(q+m/2-lx)+m*.42,y-ly)<LP.r+8);q+=m+sp;});});return a;}
 function show_(){var x=cv.getContext('2d');x.setTransform(1024/PW,0,0,1024/PW,0,0);paint(x);x.setTransform(1,0,0,1,0,0);tex.needsUpdate=true;}
 /* which words can be seen, and how many a passenger has time for */
 function seen(){var ls=lay(ox),a=[],L_=night?lit(LP.x,LP.y):0,n_=0,sp=ox.measureText(' ').width;ls.forEach(function(l,j){var y=wd.y-wd.bh/2+(j+.5)*wd.s*1.02,q=wd.x-ox.measureText(l.join(' ')).width/2;l.forEach(function(w){var m=ox.measureText(w).width,c=q+m/2;q+=m+sp;a.push({w:w,p:blobs.some(function(p){return Math.abs(p.x-c)<m/2+p.r*.4&&Math.abs(p.y-y)<wd.s*.4+p.r*.5;}),ok:night?L_[n_++]:!van||y+wd.s*.3<VY});});});return a;}
 function readers(){var a=seen(),hid=a.filter(function(q){return q.p;}).length,clear=Math.min(1.4,wd.s/44);return[2.2,2.8,3.4,4,4.6,5.2,6,7].map(function(r,ri){var left=r*clear*(van||night?.94:1),o=[];a.forEach(function(q){if(!q.ok)return;left-=q.w.length>9?1.5:1;if(left>=-.05)o.push(q.w);});if(hid&&ri<hid*4)o=o.slice(0,Math.max(0,o.length-1));return{all:o.length===a.length,o:o};});}
 function why(){var a=seen();return a.some(function(q){return q.p;})?'There was paint on your words. Click it off faster.':a.some(function(q){return!q.ok;})?night?'Some of your words were in the dark. Put the light on all of them.':'The van hid some of your words. Move them up.':a.length>5&&wd.s>40?'That is too many words for a moving bus.':'The words were too small to read from a bus.';}
 function boxed(m,i){var z=sz(i);return Math.abs(m[0]-X0-i.x)<Math.max(26,z[0])&&Math.abs(m[1]-Y0()-i.y)<Math.max(22,z[1]);}
 function slot(j){return[664+j*75,Math.max(150,jb()+8)];}
 async function dress(sec){Street.clear();sel=wd;var drag=null,ended=0,left=sec;$('x').innerHTML='';$('job').className='po';
  for(;;){ended=0;job(night?'Shine the lamp on your words.':van?'Move your words above the van.':'Make it mad and easy to read.',night?'Click or drag to move the light.':van?'Only the top half shows now.':'Click things to stick them on.');
   var X=$('x'),bx=document.createElement('div');bx.style.cssText='position:absolute;left:664px;width:690px;display:flex;flex-wrap:wrap;gap:7px;align-items:center;font:800 15px Nunito';X.append(bx);
   var B=function(t,f,id,st){var e=document.createElement('button');e.textContent=t;if(id)e.id=id;if(st)e.style.cssText=st;e.onclick=function(){hide();f();};bx.append(e);return e;};
   var big=function(f){if(!sel)sel=wd;sel.s*=f;if(sel.w){sel.s=Math.min(110,Math.max(18,sel.s));fit();}else sel.s=Math.min(3,Math.max(.3,sel.s));FX.tick();},mv=function(d){if(!sel)sel=wd;sel.y+=d;if(sel.w)fit();else sel.y=Math.max(0,Math.min(PH,sel.y));FX.tick();};
   B('Bigger',function(){big(1.2);},'bg_');B('Smaller',function(){big(1/1.2);},'sm_');B('▲',function(){mv(-30);},'up_');B('▼',function(){mv(30);});B('Turn',function(){if(sel&&!sel.w){sel.r+=.3;FX.tick();}});B('Take off',function(){if(sel&&!sel.w){its.splice(its.indexOf(sel),1);sel=wd;FX.tick();}});
   COL.forEach(function(c,j){B('',function(){wd.c=j;FX.tick();},'','width:34px;height:34px;padding:0;background:'+c+';border:3px solid #17324d').setAttribute('aria-label',['White','Yellow','Orange','Blue'][j]+' words');});
   FN.forEach(function(f,j){B('Words',function(){wd.f=j;fit();FX.tick();},'','font-family:'+f);});B('New words',function(){S.endRun('w');},'nw_');B('Put it up',function(){S.endRun('go');},'go_').className='g';
   clock(left,night?'Last bus in':van?'Next bus in':'First bus in',function(){S.endRun('go');});
   fit();var out=await run({tick:function(){if(CK)left=CK.left;bx.style.top=slot(0)[1]+84+'px';},
    down:function(m){for(var j=0;j<ST.length;j++){var p=slot(j);if(m[0]>p[0]&&m[0]<p[0]+70&&m[1]>p[1]&&m[1]<p[1]+70){if(its.length>7)its.shift();var n=ST[j],q={n:n,x:120+its.length*137%400,y:n==='foot'?90:150+its.length*53%90,s:SP[n]?Math.min(1.1,130/SP[n].height):1.1,r:0};its.push(q);sel=q;FX.pop();return;}}
     if(night){if(m[0]>X0-6&&m[0]<X0+PW+6&&m[1]>Y0()-6&&m[1]<Y0()+PH+6){drag={i:LP,x:X0,y:Y0()};LP.x=m[0]-X0;LP.y=m[1]-Y0();FX.tick();}return;}
     var a=[wd].concat(its.slice().reverse()).filter(function(i){return boxed(m,i);});if(a.length){sel=a[0];drag={i:sel,x:m[0]-sel.x,y:m[1]-sel.y};}},
    move:function(m,bt){if(!drag)return;if(!bt){drag=null;return;}drag.i.x=Math.max(0,Math.min(PW,m[0]-drag.x));drag.i.y=Math.max(0,Math.min(PH,m[1]-drag.y));if(drag.i.w)fit();},up:function(){drag=null;},
    over:function(){var y=Y0();rr(X0-7,y-7,PW+14,PH+14,12,'#ffc21a');ox.save();ox.beginPath();ox.rect(X0,y,PW,PH);ox.clip();ox.translate(X0,y);paint(ox);
      if(van){ox.fillStyle='rgba(138,92,208,.9)';ox.fillRect(0,VY,PW,PH);txt('MEGAMAX VAN',300,VY+80,44,'#ffe14d','#3d2a78');}
      if(sel){var z=sz(sel);ox.setLineDash([8,6]);rr(sel.x-z[0]-5,sel.y-z[1]-3,z[0]*2+10,z[1]*2+6,8,null,'#ff7a3d',3);ox.setLineDash([]);}ox.restore();
      var pw=slot(0);rr(pw[0]-8,pw[1]-8,696,190,16,'rgba(255,255,255,.93)','#17324d',2.5);ST.forEach(function(n,j){var p=slot(j);rr(p[0],p[1],70,70,10,'#fff','#17324d',2.5);if(SP[n]){var m=SP[n],f=Math.min(58/m.width,58/m.height);ox.drawImage(m,p[0]+35-m.width*f/2,p[1]+35-m.height*f/2,m.width*f,m.height*f);}else txt(n,p[0]+35,p[1]+38,40,'#17324d');});},
    help:function(){var a=seen();if(!its.length)return{at:[slot(0)[0]+35,slot(0)[1]+35,38,38],t:'Click the goose to stick it on. Then drag it where you want it.'};
      if(a.length>5)return{el:$('nw_'),t:'People on a bus can only read a few words. Click New words and make it shorter.'};
      if(sel!==wd)return{at:[X0+wd.x,Y0()+wd.y,Math.max(30,wd.bw/2),Math.max(22,wd.bh/2)],t:'Now your words. Click them.'};
      if(night&&a.some(function(q){return!q.ok;}))return lit(wd.x,wd.y).every(Boolean)?{at:[X0+wd.x,Y0()+wd.y,Math.max(30,wd.bw/2),Math.max(22,wd.bh/2)],t:'Nobody can read words in the dark. Click your words to move the light there.'}:{el:$('sm_'),t:'Your words are too big for this light. Click Smaller.'};
      if(a.some(function(q){return!q.ok;}))return{el:$('up_'),t:'The van hides these words. Click ▲ to move them up.'};
      if(!night&&wd.s<60&&wd.bw<PW*.85&&wd.bh<(van?150:200))return{el:$('bg_'),t:'Your words are small for a moving bus. Click Bigger.'};
      return{el:$('go_'),t:night?'The light is on every word. Put it up for the last bus.':'Big words, and not many of them. Put it up for the bus.'};},
    auto:function(){if(!its.length)its.push({n:'goose',x:430,y:120,s:.6,r:0});wd.s=62;fit();wd.y=60;fit();LP.x=wd.x;LP.y=wd.y;S.endRun('go');}});
   X.innerHTML='';if(out!=='w')break;clockOff();await say();if(left<12)left=12;}
  clockOff();}
 /* the poster is up and the bus is on its way. The van throws paint at it. In the dark a seagull keeps knocking the lamp. */
 async function guard(tr){/* each go after a lost bus gives more time between throws */var ea=1+.35*Math.min(3,tr||0);blobs=[];var DUR=night?11:12,t=0,nx=.5,vx=0,vy=0,gull=0,gx=0,gy=0,wiped=0,drag=0,CO=['#8a5cd0','#ffd23f','#e8123c','#19a7a3'];sel=null;$('x').innerHTML='';$('job').className='po';
  job(night?'A seagull is after the lamp!':'MegaMax is throwing paint!',night?'Keep the light on your words.':'Click the paint off your words.');clock(DUR,night?'Last bus in':'Next bus in',null);
  await run({tick:function(d,end){t+=d;nx-=d;
     if(night){LP.x+=vx*d;LP.y+=vy*d;vx*=Math.exp(-d*1.1);vy*=Math.exp(-d*1.1);if(LP.x<0||LP.x>PW)vx=-vx;if(LP.y<0||LP.y>PH)vy=-vy;LP.x=Math.max(0,Math.min(PW,LP.x));LP.y=Math.max(0,Math.min(PH,LP.y));if(gull>0)gull-=d;
      if(nx<=0&&t<DUR-1.8){nx=1.5*ea;var g=LP.x>PW/2?-1:1;vx=g*(230+Math.random()*120);vy=(Math.random()-.5)*220;gull=.8;gx=LP.x-g*70;gy=LP.y;FX.bad();}}
     else if(nx<=0&&t<DUR-2){nx=Math.max(.42,.95-t*.05)*ea;var on=Math.random()<.75;blobs.push({x:on?wd.x+(Math.random()-.5)*wd.bw:40+Math.random()*520,y:on?wd.y+(Math.random()-.5)*wd.bh*.8:30+Math.random()*(VY-40),r:27+Math.random()*15,c:CO[Math.floor(Math.random()*4)]});if(blobs.length>9)blobs.shift();FX.pop();}
     if(t>=DUR)end(1);},
   down:function(m){var x=m[0]-X0,y=m[1]-Y0();if(night){if(x>-6&&x<PW+6&&y>-6&&y<PH+6){LP.x=x;LP.y=y;vx=vy=0;drag=1;FX.tick();}return;}for(var i=blobs.length-1;i>=0;i--){var p=blobs[i];if(Math.hypot(p.x-x,p.y-y)<p.r*1.35){blobs.splice(i,1);wiped++;FX.cut();pop(['Wiped!','Gone!','Clean!'][wiped%3],m[0],m[1]-10,'#17a673',22);return;}}},
   move:function(m,bt){if(!night||!drag)return;if(!bt){drag=0;return;}LP.x=Math.max(0,Math.min(PW,m[0]-X0));LP.y=Math.max(0,Math.min(PH,m[1]-Y0()));vx=vy=0;},up:function(){drag=0;},
   over:function(){var y=Y0();rr(X0-7,y-7,PW+14,PH+14,12,'#ffc21a');ox.save();ox.beginPath();ox.rect(X0,y,PW,PH);ox.clip();ox.translate(X0,y);paint(ox);if(van&&!night){ox.fillStyle='rgba(138,92,208,.9)';ox.fillRect(0,VY,PW,PH);txt('MEGAMAX VAN',300,VY+80,44,'#ffe14d','#3d2a78');}ox.restore();
     if(gull>0)txt('🕊️',X0+gx,y+gy,70,'#fff');var a=seen(),n=a.filter(function(q){return q.ok&&!q.p;}).length;rr(816,jb()+14,338,78,14,'#fff','#17324d',2.5);txt(n+' of '+a.length+(a.length===1?' word':' words')+' can be read',985,jb()+54,25,n===a.length?'#0f7a4c':'#c8102e');},
   help:function(){if(night)return{at:[X0+wd.x,Y0()+wd.y,Math.max(30,wd.bw/2),Math.max(22,wd.bh/2)],t:'The seagull knocks the light away. Click your words to bring the light back.',x:816,y:jb()+112};var p=blobs[blobs.length-1];return p?{at:[X0+p.x,Y0()+p.y,p.r+8,p.r+8],t:'Nobody can read words under paint. Click this splat to wipe it off.',x:816,y:jb()+112}:{t:'Nothing to click yet. The next splat is on its way.',x:816,y:jb()+112};},
   auto:function(){if(night){LP.x=wd.x;LP.y=wd.y;vx=vy=0;}else blobs.shift();}});
  clockOff();}
 /* ---- the street ---- */
 function put(m,x,y,z){m.position.set(x,y,z);things.push(Toy.add(m));return m;}var sign=[];
 var tex,bus;
 function board(){tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
  put(Toy.box(3.95,2.32,.14,'#ff7a3d',.05),-1.2,2.1,.2);put(new T.Mesh(new T.PlaneGeometry(3.73,2.1),new T.MeshBasicMaterial({map:tex})),-1.2,2.1,.31);[-2.8,.4].forEach(function(x){put(Toy.box(.14,1.1,.14,'#17324d',.03),x,.5,.15);});
  sign=things.slice();sign.forEach(function(m){m.visible=false;});bus=new T.Group();var bd=Toy.box(5.2,1.9,1.5,'#ffd23f',.22);bd.position.y=1.35;bus.add(bd);var st=Toy.box(5.24,.16,1.54,'#e8483f',.04);st.position.y=.8;bus.add(st);
  for(var i=0;i<5;i++){var w=Toy.box(.76,.68,.06,i===4?'#17324d':'#bfe9ff',.05);w.position.set(-1.95+i*.95,i===4?1.2:1.65,.76);if(i===4)w.scale.y=1.9;bus.add(w);}
  [-1.6,1.6].forEach(function(x){var c=Toy.cyl(.42,.42,.3,'#17324d',24);c.rotation.x=Math.PI/2;c.position.set(x,.42,.66);bus.add(c);});put(bus,-20,0,3.2);}
 function vanIn(){var g=new T.Group(),a=Toy.box(4.3,1.62,.9,'#8a5cd0',.14);a.position.y=1.15;g.add(a);var c=document.createElement('canvas');c.width=512;c.height=128;var x=c.getContext('2d');x.fillStyle='#ffd23f';x.fillRect(0,0,512,128);x.fillStyle='#3d2a78';x.font='900 92px Nunito';x.textAlign='center';x.textBaseline='middle';x.fillText('MEGAMAX',256,70);var p=new T.Mesh(new T.PlaneGeometry(2.6,.65),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));p.position.set(0,1.2,.52);g.add(p);
  [-1.4,1.4].forEach(function(x){var c=Toy.cyl(.34,.34,.2,'#17324d',20);c.rotation.x=Math.PI/2;c.position.set(x,.34,.45);g.add(c);});vg=put(g,-1.2,0,.9);}
 async function ride(b){Street.clear();show_();sign.forEach(function(m){m.visible=true;});bus.position.x=-30;$('job').className='';
  job(night?'You are on the last bus. Read it in the dark!':b?'You are on the fast bus. Quick, read it!':'You are on the bus now. Can you read it?','');var t=0,dur=b?2.7:3.6;
  function cm(sn){var q=-10+18*Math.min(1,t/dur);Toy.view([q,2.15,9,q,2.1,.3,4.6],sn);}
  t=0;cm(1);await run({tick:function(d,end){t+=d;cm(1);if(t>dur)end(1);},over:function(){ox.fillStyle='#e8483f';var j=Math.sin(t*22)*2;ox.fillRect(0,0,W,16+j);ox.fillRect(0,H-46+j,W,60);[0,W/2-14,W-28].forEach(function(q){ox.fillRect(q,0,28,H);});[180,420,900,1180].forEach(function(q,i){ox.fillStyle=['#7a3d1d','#e9e4da','#2b2f55','#3a2417'][i];ox.beginPath();ox.arc(q,H-4+j,40,0,7);ox.fill();});},help:function(){return{t:'Nothing to click yet. Read your poster as the bus goes by.',x:30,y:232};}});
  /* the bus pulls in and everybody says what they read */
  Toy.view(0,1);job('Who read all of it?','');var rs=readers().sort(function(){return Math.random()-.5;}),n=0;t=0;
  await run({tick:function(d,end){t+=d;var f=Math.min(1,t/1.3);bus.position.x=-16+17*(1-Math.pow(1-f,3));if(f>=1)end(1);},over:function(){}});
  for(var i=0;i<8;i++){var r=rs[i],p=Street.add({x:3,z:4.9,st:'stay'});p.face(r.all?'wow':'bored');p.jump=.4;Street.go(p,-3.4+i*.95,5.3,function(){});await wait(170);
   Street.say(p,r.all?(n%2&&its.length?ODD[its[(n>>1)%its.length].n]:'“'+cut_(r.o.join(' '),24)+'!”'):r.o.length?'“'+cut_(r.o.slice(0,3).join(' '),16)+'…” What?':'What poster?',1050);r.p=p;if(r.all){n++;FX.pop();}else FX.tick();job('Who read all of it?',n+' of 8 so far');await wait(520);}
  await wait(900);rs.forEach(function(r){if(r.all)Street.enter(r.p,Toy.pearl,function(){});else Street.go(r.p,11.5,5,function(){});});t=0;
  await run({tick:function(d,end){t+=d;bus.position.x=1+t*t*9;if(t>1.7)end(1);},over:function(){}});return n;}
 function cut_(s,n){return s.length>n?s.slice(0,n-1)+'…':s;}
};
