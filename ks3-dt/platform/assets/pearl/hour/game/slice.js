/* 2 SLICE: cut the adverts and anything already shown, let new pictures through. */
SC.chop=async function(){
 var G=['heart','goose','launch','scream','wave','brolly','moon','slide','alarm','wings','shock','tumble','horn','window','squash','spin'];
 job('Loading the film','');await Clips.load(['launch']);G.forEach(im);Street.clear();Toy.view(0);megaAd();Toy.pearl.loop=1;Toy.pearl.cut('launch');Toy.pearl.words(null);Toy.pearl.grade(null);
 for(;;){if(await go())break;}
 for(;;){if(await trim())break;}
 S.rate=S.cutS>=105?3:S.cutS>=78?2:1;if(await stars('chop',S.rate,'You scored '+S.cutS+'. No adverts, no repeats and no boring bits.','Score 105 for three stars.'))return SC.chop();
 /* reel two: clips that drag on. Cut on the join and the grey part drops off. */
 async function trim(){var N=19,CW=84,F=[],bits=[],HP=4+Math.min(2,ez()),hp=HP,sc=0,run_=0,made=0,home=0,t=0,nxt=.5,trail=[],dn=0,note='',nT=-9,ks=G.slice().sort(function(){return Math.random()-.5;}),D_=['barn','list'];D_.forEach(im);Street.clear();Toy.view(0);crowd(8,{now:1});
  job('These clips start well, then get boring.','Slice where the grey part begins. Film makers call that trimming.');await next();
  job('Trim off the grey part.','Hold the mouse button down and slice across where the grey part begins.');
  var r=await run({tick:function(d,end){t+=d;if(hp<=0)return end(0);if(made>=N&&!F.length)return end(1);if(made<N&&(nxt-=d)<=0){nxt=Math.max(1.35,2.3-made*.07);toss();if(made>7&&made<N&&Math.random()<.4)toss();}
     F.forEach(function(f){f.a+=d/f.T;var u=f.a;f.x=f.x0+(1240-f.x0)*u;f.y=400-Math.sin(Math.min(1,u*.93)*Math.PI)*f.h-u*70;if(u>=1&&!f.gone){f.gone=1;home++;if(f.len-f.g*CW>34){hp--;run_=0;note='That bit dragged on!';nT=S.t;FX.bad();watching().slice(0,2).forEach(function(p){leave(p,'So boring.');});}else FX.pop();}});F=F.filter(function(f){return!f.gone;});bits.forEach(function(b){b.x+=b.vx*d;b.y+=b.vy*d;b.vy+=700*d;b.r+=b.vr*d;});bits=bits.filter(function(b){return b.y<520;});trail=trail.filter(function(q){return S.t-q[2]<.14;});},
   down:function(m){dn=1;trail=[[m[0],m[1],S.t]];},move:function(m,b){if(!b){dn=0;return;}if(!dn){dn=1;trail=[];}var l=trail[trail.length-1];trail.push([m[0],m[1],S.t]);if(l)hit(l,m);},up:function(){dn=0;},
   over:function(){rr(1246,120,110,124,14,'#17324d','#ffc21a',4);txt('PROJECTOR',1301,143,14,'#ffc21a');for(var i=0;i<N;i++)rr(1258+i%5*18,160+Math.floor(i/5)*20,14,15,3,i<home?'#17a673':'rgba(255,255,255,.25)');
     F.forEach(function(f){strip(f,f.x,f.y,0,0,f.len);});bits.forEach(function(b){strip(b.f,b.x,b.y,b.r,b.from,b.to);});
     if(trail.length>1){ox.lineCap='round';for(var j=1;j<trail.length;j++){ox.strokeStyle='rgba(255,255,255,.95)';ox.lineWidth=3+j*1.4;ox.beginPath();ox.moveTo(trail[j-1][0],trail[j-1][1]);ox.lineTo(trail[j][0],trail[j][1]);ox.stroke();}}
     txt('Score '+(S.cutS+sc),mx(0),jb()+16,24,'#17324d','#fff');txt('❤'.repeat(Math.max(0,hp))+'♡'.repeat(HP-Math.max(0,hp)),mx(0),jb()+44,24,'#e8123c','#fff');if(S.t-nT<1.6)bub(note,1130,92,18);},
   help:function(){var f=F.filter(function(f){return f.len-f.g*CW>34&&f.a>.05;})[0];if(!f)return{t:'Get ready. Another clip is coming.'};return{at:[at(f,f.g*CW),f.y,20,52],t:'Hold the mouse and drag down through this join. The grey part will fall off.'};},
   auto:function(){F.forEach(function(f){if(f.len-f.g*CW>34&&f.a>.3&&Math.random()<.5)cut(f,f.g*CW+Math.random()*16-8);});}});
  ox.clearRect(0,0,W,H);
  if(!r){job('The film dragged on and on.','Too many slow clips and everybody left. Slice where the colour turns grey.');await next('Try again');return 0;}
  S.cutS+=sc;return 1;
  /* a clip is measured from its good end, so one that starts with the dull part is simply drawn the other way round */
  function at(f,u){return f.x+(u-2*CW)*f.m;}
  function toss(){var g=1+Math.floor(Math.random()*3);F.push({a:0,T:Math.max(2.6,3.7-made*.07)*(1+.18*ez()),x0:180+Math.random()*420,h:225+Math.random()*60,x:-400,y:500,k:ks[made%ks.length],b:D_[made%2],g:g,len:4*CW,m:made>5&&Math.random()<.5?-1:1});made++;}
  function strip(f,x,y,r,from,to){ox.save();ox.translate(x,y);ox.rotate(r);var a=(from-2*CW)*f.m,b=(to-2*CW)*f.m,l=Math.min(a,b),w=Math.abs(b-a);ox.beginPath();ox.rect(l-5,-42,w+10,84);ox.clip();rr(l-4,-38,w+8,76,8,'#fff','#17324d',3);ox.beginPath();ox.rect(l,-32,w,64);ox.clip();for(var c=0;c<4;c++){var u=(c-2)*CW*f.m,xx=f.m>0?u:u-CW,dull=c>=f.g;cell(dull?f.b:f.k,dull?2:c+1,xx+2,-32,CW-4,64);if(dull){ox.fillStyle='rgba(120,128,140,.78)';ox.fillRect(xx,-32,CW,64);txt('zzz',xx+CW/2,0,22,'#fff');}}ox.restore();}
  function hit(a,b){F.slice().forEach(function(f){if(f.gone||S.t-(f.ct||-1)<.3)return;for(var s=0;s<=1;s+=.1){var x=a[0]+(b[0]-a[0])*s,y=a[1]+(b[1]-a[1])*s,u=(x-f.x)*f.m+2*CW;if(Math.abs(y-f.y)<36&&u>4&&u<f.len-4){if(Math.abs(b[1]-a[1])<Math.abs(b[0]-a[0])*.5)return;cut(f,u);return;}}});}
  function cut(f,u){f.ct=S.t;var j=f.g*CW,x=at(f,u);bits.push({f:f,x:f.x,y:f.y,from:u,to:f.len,vx:120*f.m,vy:-170,r:0,vr:2.4*f.m});FX.chop();
   if(u<j-34){f.gone=1;home++;hp--;run_=0;bits.push({f:f,x:f.x,y:f.y,from:0,to:u,vx:-120*f.m,vy:-90,r:0,vr:-2.4*f.m});pop('You cut the good bit!',x,f.y-54,'#e8123c',24);FX.bad();return;}
   f.len=u;if(u-j>34){pop('Nearly. Still a boring bit.',x,f.y-54,'#ff7a3d',22);return;}f.len=Math.min(u,j+2);run_++;sc+=Math.min(3,1+run_);pop(run_>2?run_+' clean cuts!':'Clean cut!',x,f.y-54,'#17a673',26);}
 }
 async function go(){var F=[],bits=[],line=[],used={},HP=4+Math.min(2,ez()),hp=HP,sc=0,combo=0,best=0,t=0,nxt=.6,trail=[],dn=0,n=0,done=0,note='',nT=-9;Street.clear();crowd(8,{now:1});
  job('MegaMax hid adverts in our film!','Hold the mouse and slice them. Slice any picture that comes round twice too.');await next();
  job('Slice adverts and repeats.','Let every new picture fly into the projector.');
  var r=await run({tick:function(d,end){t+=d;if(hp<=0)return end(0);if(line.length>=14)done=1;if(done){if(!F.length)end(1);}else if((nxt-=d)<=0){nxt=Math.max(.62,1.25-t*.013)*(1+.12*ez())*(Math.random()*.35+.8);var g=1+(t>16&&Math.random()<.35)+(t>34&&Math.random()<.3);while(g--)toss(g*.16);}
     F.forEach(function(f){if(f.w>0){f.w-=d;return;}f.a+=d/f.T;var u=f.a;f.x=f.x0+(1262-f.x0)*u;f.y=400-Math.sin(Math.min(1,u*.93)*Math.PI)*f.h-u*70;f.r=Math.sin(u*5+f.x0)*.16;if(u>=1&&!f.cut){f.cut=1;arrive(f);}});F=F.filter(function(f){return!f.cut;});bits.forEach(function(b){b.x+=b.vx*d;b.y+=b.vy*d;b.vy+=700*d;b.r+=b.vr*d;});bits=bits.filter(function(b){return b.y<520;});trail=trail.filter(function(q){return S.t-q[2]<.14;});},
   down:function(m){dn=1;trail=[[m[0],m[1],S.t]];hit(m,m);},move:function(m,b){if(!b){dn=0;return;}if(!dn){dn=1;trail=[];}var l=trail[trail.length-1];trail.push([m[0],m[1],S.t]);if(l)hit(l,m);},up:function(){dn=0;combo=0;},
   over:function(){ox.save();ox.fillStyle='#17324d';rr(1246,120,110,110,14,'#17324d','#ffc21a',4);txt('PROJECTOR',1301,143,14,'#ffc21a');for(var i=0;i<14;i++)rr(1258+i%5*18,160+Math.floor(i/5)*20,14,15,3,i<line.length?'#17a673':'rgba(255,255,255,.25)');ox.restore();
     F.forEach(function(f){if(f.w>0)return;ox.save();ox.translate(f.x,f.y);ox.rotate(f.r);face(f,-95,-54,190,108);ox.restore();});bits.forEach(function(b){ox.save();ox.translate(b.x,b.y);ox.rotate(b.r);ox.beginPath();if(b.s)ox.rect(-100,-60,200,60);else ox.rect(-100,0,200,60);ox.clip();face(b.f,-95,-54,190,108);ox.restore();});
     if(trail.length>1){ox.lineCap='round';for(var j=1;j<trail.length;j++){ox.strokeStyle='rgba(255,255,255,.95)';ox.lineWidth=3+j*1.4;ox.beginPath();ox.moveTo(trail[j-1][0],trail[j-1][1]);ox.lineTo(trail[j][0],trail[j][1]);ox.stroke();}}
     txt('Score '+sc,mx(0),jb()+16,24,'#17324d','#fff');txt('❤'.repeat(Math.max(0,hp))+'♡'.repeat(HP-Math.max(0,hp)),mx(0),jb()+44,24,'#e8123c','#fff');if(S.t-nT<1.6)bub(note,1130,92,18);},
   help:function(){var b=F.filter(function(f){return f.w<=0&&bad(f);})[0]||F.filter(function(f){return f.w<=0;})[0];if(!b)return{t:'Get ready. More pictures are coming.'};return{at:[b.x,b.y,110,66],t:b.ad?'That is a MegaMax advert. Hold the mouse and drag through it.':used[b.k]?'You have seen this one before. Slice it.':'This one is new. Leave it alone.'};},
   auto:function(){F.forEach(function(f){if(f.w<=0&&bad(f)&&f.a>.3&&Math.random()<.5)slice(f);});}});
  if(!r){job('The film is full of adverts and repeats.','Too many spoiled pictures and everybody left. Watch for pictures you have seen before.');ox.clearRect(0,0,W,H);await next('Try again');return 0;}
  S.cutS=sc;S.cutLine=line.slice();job('Here is your cut. No waiting, no repeats.','');await Clips.load(line);await wait(200);Toy.view('near');for(var i=0;i<line.length;i++){Toy.pearl.loop=0;Toy.pearl.cut(line[i],.2,1);FX.cut();watching().forEach(function(p){p.face(['wow','laugh','happy'][i%3]);p.jump=.4;});await wait(430);}Toy.view(0);return 1;
  function bad(f){return f.ad||used[f.k];}
  function toss(w){n++;var q=Math.random(),f={a:0,w:w,T:(2.7-Math.min(1,t*.018))*(1+.18*ez()),x0:90+Math.random()*560,h:230+Math.random()*70,x:0,y:0,r:0,v:Math.floor(Math.random()*3)},u=Object.keys(used),fl=F.map(function(z){return z.k;});if(n>2&&q<.3)f.ad=1;else if(u.length>1&&q<.62){f.k=u[Math.floor(Math.random()*u.length)];if(fl.indexOf(f.k)>=0)f.ad=1,f.k=null;}else{var fr=G.filter(function(k){return!used[k]&&fl.indexOf(k)<0;});if(!fr.length)f.ad=1;else f.k=fr[Math.floor(Math.random()*fr.length)];}f.s=Math.floor(Math.random()*4)+1;F.push(f);}
  function face(f,x,y,w,h){rr(x-5,y-5,w+10,h+10,9,f.ad?'#8a5cd0':'#fff');if(f.ad){txt(['BUY NOW!','50% OFF','MEGAMAX'][f.v],0,y+h*.42,30,'#ffe14d','#4a2a86');txt(['MEGA popcorn','MEGA seats','is better'][f.v],0,y+h*.76,19,'#fff');}else cell(f.k,f.s,x,y,w,h);}
  function hit(a,b){F.slice().forEach(function(f){if(f.w>0||f.cut)return;for(var s=0;s<=1;s+=.2){var x=a[0]+(b[0]-a[0])*s-f.x,y=a[1]+(b[1]-a[1])*s-f.y;if(Math.abs(x)<100&&Math.abs(y)<60){slice(f);return;}}});}
  function slice(f){f.cut=1;[1,0].forEach(function(s){bits.push({f:f,s:s,x:f.x,y:f.y,vx:s?-120:140,vy:s?-190:-90,r:f.r,vr:s?-3:3});});FX.chop();
   if(bad(f)){combo++;var p=combo>2?3:combo;sc+=1+p;pop(combo>1?combo+' in one cut!':f.ad?'Chop!':'Seen it!',f.x,f.y-50,'#17a673',26);}else{combo=0;sc=Math.max(0,sc-3);pop('That one was new!',f.x,f.y-50,'#e8123c',24);FX.bad();}}
  function arrive(f){if(bad(f)){hp--;note=f.ad?'An advert got in!':'We have seen that bit!';nT=S.t;FX.bad();watching().slice(0,2).forEach(function(p){leave(p,f.ad?'I hate adverts.':'Not again.');});}else{used[f.k]=1;line.push(f.k);sc+=2;FX.pop();}}
 }
};
