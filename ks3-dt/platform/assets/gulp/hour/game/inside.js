/* 7b. inside Gulp: three leaps out of his tummy. The bend in picture 1 sets how far she can move in pictures 2 to 4. */
SC.inside=async function(){var i,r,st=Clay.stand(-3),X0=-3;
 bg('garden');S.gulp.has(S.left);S.hero.show(1);S.hero.set(Clay.stand(-2));S.gulp.set({x:9,o:.2,l:0,ang:.6});job('Gulp is back. He ate your film, and he is still hungry.');
 await ease(900,function(t){S.gulp.set({x:9-t*8.2,o:.2+t*.8,h:Math.abs(Math.sin(t*12))*.3});});rec();S.hero.show(0);S.gulp.set({o:.05,h:0,x:-1});FX.gulp();rec();talk('gulp','GULP!',1300);await wait(900);
 bg('tummy');S.gulp.set({x:30});S.hero.show(1);S.hero.set(st);
 var soup=prop('soup',0,-1.4,'#ff9f43'),pad=prop('biscuit',X0,0),goal=null,T=170,LV=[[-.2,.6],[.8,.4],[1.2,1.3]],n=0,tries=0,last=0;
 function level(){var f=CK?1-Math.max(0,CK.left)/CK.all:last;last=f;soup.position.y=-1.55+f*1.35+Math.sin(S.t*2)*.04;Clay.touch();}
 over=level;fr('Pip',5.2,3.3);talk([5.2,4.75],'You came! I am stuck.',2600);
 job(S.name+' is inside Gulp! The orange soup is rising.','Leap up the biscuits to get out. A low bend makes a long leap.');await next('Start leaping');
 while(n<3){if(!goal)goal=prop('biscuit',LV[n][0],LV[n][1]);var tx=LV[n][0],ty=LV[n][1],R={body:1.15,limb:1.3,x0:-6,x1:4};if(!CK)clock(T,'The soup is rising');
  over=function(){level();if(pose&&S.pi>0)ringAt(tx,ty+.75,.6,'#1f9d55','rgba(95,208,104,.18)',[9,7]);};
  r=await shoot({n:4,start:st,R:R,before:function(i,pr){S.pi=i;if(i)R.body=.65+1.05*Math.max(0,Math.min(1,(.95-S.bend)/.57));},
   line:function(i){job(['Bend low. Drag the big dot down.','Push off! Drag the big dot to the biscuit.','In the air. Keep going.','Land on the biscuit.'][i],'Picture '+(i+1)+' of 4'+(i?'. The circle shows how far you can go.':''));},
   after:function(i,p){if(!i)S.bend=p.y;FX.pop();rec();},
   auto:function(i,p,pr){pr=pr||st;if(!i)return pull(pr,'body',[X0,.8],pr,this.R);var k=4-i,q=pull(pr,'body',[pr.x+(tx-pr.x)/k,pr.y+(ty+.95-pr.y)/k+.45+(i===1?.3:i===2?.15:0)],pr,this.R);return q;}});
  if(r.s==='time'){tries++;S.film.length-=r.fr.length;over=null;soup.position.y=.1;S.hero.show(0);FX.gulp();job('The soup got '+S.name+'! Pip pulls her out, but he loses colour.');await wait(1300);S.hero.show(1);S.hero.set(st);T=80;await lost('You start again on this biscuit.','Carry on');continue;}
  var p=r.fr[3],ok=Math.abs(p.x-tx)<.95&&Math.abs(p.y-.95-ty)<.6;
  if(!ok){tries++;var weak=S.bend>.55;S.film.length-=4;if(CK)CK.left-=16;FX.splat();var q=Clay.cp(p);await ease(420,function(t){q.y=p.y-t*(p.y+.6);S.hero.set(q);});S.hero.set(st);job(weak?'Too short! That was a small bend, so it was a small leap.':'Splash! You missed the biscuit.',weak?'Bend lower in picture 1.':'In picture 4, put her feet in the green circle.');await wait(2300);continue;}
  FX.win();var e=Clay.stand(tx);e.y=ty+.95;S.hero.set(e);await wait(260);n++;var px=pad.position.x,gx=goal.position.x,f0=F.Pip.position.x,fy=F.Pip.position.y;
  await ease(650,function(t){var a=t*(tx-X0),b=t*ty;pad.position.set(px-a,-b,0);goal.position.set(gx-a,ty-b,0);e.x=tx-a;e.y=ty+.95-b;S.hero.set(e);fr('Pip',f0-a*.35,fy-b*.4);});
  kill(pad);pad=goal;goal=null;S.hero.set(st);if(n===1)talk([F.Pip.position.x,F.Pip.position.y+1.35],'My colour is going.',2300);if(n===2)talk([F.Pip.position.x,F.Pip.position.y+1.35],'Make him LAUGH. Then he lets go!',3200);}
 var bell=prop('bell',-1.6,3.5),side=0;S.pi=0;function spot(i){return[i%2?-1.25:-2,2.75];}
 job('This is the back of his throat.','Tickle it four times and he will sneeze.');await next('Tickle');if(!CK||CK.stop)clock(60,'The soup is rising');
 while(1){over=function(){level();if(pose){var a=spot(S.pi);ringAt(a[0],a[1],.42,'#1f9d55','rgba(95,208,104,.35)');}};
  r=await shoot({n:4,start:st,R:{body:1.15,limb:1.3,x0:-4,x1:-2},before:function(i){S.pi=i;},line:function(i){job(i?'Now the other side. Hand in the green circle.':'Put a hand in the green circle.','Tickle '+(i+1)+' of 4');},
   after:async function(i,p,fs,ths){var a=spot(i),P=pts(p);if(Math.min(Math.hypot(P.a[0]-a[0],P.a[1]-a[1]),Math.hypot(P.b[0]-a[0],P.b[1]-a[1]))>.5){fs.length--;FX.no();job('Missed. The hand has to be in the green circle.');await wait(1100);return'back';}bell.rotation.z=i%2?-.35:.35;FX.laugh(i);talk([1.5,4.4],['Hm?','Hee.','Hee hee!','Ah... AH...'][i],900);rec();},
   auto:function(i,p,pr){return pull(pr||st,'b',spot(i),pr||st,this.R);}});
  if(r.s!=='time')break;tries++;S.film.length-=r.fr.length;over=null;FX.gulp();job('The soup reached her feet. Pip holds her up.');await wait(1000);await lost('Tickle again. You still have time.','Carry on');clock(80,'The soup is rising');}
 over=null;clockOff();$('film').style.display='none';clean();bg('garden');S.gulp.set({x:5,o:1,l:.6,k:.9});FX.roar();talk('gulp','ACHOO!',1500);
 for(i=0;i<9;i++){var z=Clay.stand(3.2-i*.8);z.y=1.6+Math.sin(i/8*3.14)*1.3-(i/8)*.65;z.n=-.6;z.a=[-1,1.5];z.b=[1,1.5];S.hero.set(z);rec();await wait(80);}S.hero.set(Clay.stand(-3.4));S.gulp.set({o:.2,l:0,k:1});FX.win();S.lv.inside=tries;
 job('Out! Pip is still in there. He told you how to free him.','Animators bend a character before every jump. It is called anticipation.');await next('Next');};

/* 9b. Gulp's own jump: one handle on the top of his head. Down = squash, up = stretch, then he leaves the floor. */
var GQ=.75,GT=4.1*GQ;function gset(y,x){var k=y<GT?y/GT:1+Math.min(.25,(y-GT)/GT*.6);return{q:GQ,k:k,h:Math.max(0,y-GT*k),x:x};}
function shootGulp(x){return new Promise(function(res){var N=6,ys=[],th=[],cy=GT,held=0,WANT=[1.7,3.7,4.75,3.7,1.6,GT],L=['Bend first. Squash him down low.','Push off! Stretch him up tall.','Top of the jump. Drag him as high as he goes.','Coming down. Keep him tall.','THUD! Squash him flat.','Let him go back to his own shape.'];
 function setY(y){cy=Math.max(1.35,Math.min(4.9,y));S.gulp.set(gset(cy,x));}function say_(){job(L[ys.length],'Picture '+(ys.length+1)+' of 6. Drag the dot on his head.');}
 over=function(){dot(PX(x,cy),13,'#fff','#2a2440');};
 act={down:function(m){var c=PX(x,cy);if(Math.abs(m[0]-c[0])<80&&Math.abs(m[1]-c[1])<60)held=m[1]-c[1]+.001;},move:function(m){$('c').className=held?'held':'grab';if(held)setY(Clay.un(m[0],m[1]-held)[1]);},up:function(){held=0;}};
 S.obj=function(){return PX(x,cy);};S.auto=function(){setY(WANT[ys.length]);return true;};snap(1);strip(N,th,0);say_();
 help(function(){var g=WANT[ys.length];return Math.abs(cy-g)<.3?{el:$('snap'),t:'That looks right. Take the picture.'}:{at:PX(x,g),t:g<cy?'Drag the dot on his head down to here.':'Drag the dot on his head up to here.'};});
 S.take=snapF=function(){flash();hide();held=0;S.took=(S.took||0)+1;ys.push(cy);rec();S.thx=PX(x,0)[0];th.push(thumb());S.thx=null;strip(N,th,ys.length);FX.pop();if(ys.length>=N){act=null;snapF=null;snap(0);help(null);over=null;$('c').className='';res(ys);}else say_();};});}
SC.gulpjump=async function(x){var f0,ys,again=0;S.gulp.set(Object.assign(gset(GT,x),{o:.4,l:0,ang:-.6,arm:0,n:0}));while(1){f0=S.film.length;ys=await shootGulp(x);job('Watch him go.');await play(6,8,function(i){put(S.film[f0+i]);if(i===4)FX.thud();},3);
  var ks=ys.map(function(y){return gset(y,x).k;}),lo=Math.min.apply(0,ks),hi=Math.max.apply(0,ks),good=lo<.75&&hi>1.08;S.gj=ys;
  if(good){FX.win();job('He squashes and stretches, so he looks soft and heavy.','That is called squash and stretch.');talk('gulp','I can DANCE!',1800);await next('Start the dance');return;}
  job(lo>=.75?'He never squashed down, so he moves like a stone.':'He never stretched up, so the jump looks small.','You can keep it or make it again.');var v=await row([{t:'Make it again',v:1,g:1},{t:'Keep it',v:0}]);if(!v||++again>2)return;S.film.length=f0;S.gulp.set(gset(GT,x));}};
