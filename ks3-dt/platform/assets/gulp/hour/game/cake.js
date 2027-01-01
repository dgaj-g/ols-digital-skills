/* d. cake tower: her star rides each layer of cake across and drops it on the pile. What hangs over is cut off. Gulp eats from the bottom, faster and faster. */
SC.cake=async function(){var T3=THREE,cam=Clay.cam(),sc=Clay.scene(),G=Clay.geo,wr=S.hero.g.parent,wz=wr.position.z,H=.38,W0=2.5,ZD=1.5,SP=3.1,GAP=.62,
 COL=['#ff8fb5','#ffd34d','#8fd3ff','#b79cff','#8fe0a0','#ffab7a'];
 function view(y){cam.position.set(0,3.3+y,17);Clay.look(0);if(y){cam.position.y=3.3+y;cam.lookAt(0,1.95+y,0);}Clay.touch();}
 function at(x,y,z){return Clay.proj(x,y,z||0);}
 /* one layer: a sponge box, a cream top and cream drips. w is its width. */
 function make(w,c,top){var g=new T3.Group();g.userData.c=c;sc.add(g);Clay.put(g,G.BOX,c,[0,H*.42,0],[w,H*.84,ZD]);Clay.put(g,G.BOX,'#fff6e6',[0,H*.9,0],[w+.07,H*.2,ZD+.07]);for(var x=-w/2+.13,i=0;x<w/2-.06;x+=.27,i++)Clay.put(g,G.SL,'#fff6e6',[x,H*.78-(i%3)*.035,ZD/2+.02],[.115,.12+(i%3)*.035,.06]);return g;}
 while(1){clean();$('film').style.display='none';bg('kitchen');
  var pile=[],n=0,run3=0,best3=0,T=0,cut=[],lay=null,ph=0,sq=0,eat=0,bite=0,hic=0,cy=0,gx=4.6,lost1=null,miss='',seats=[],off=0,ate=0,fly=[],DONE=0;
  function top(){return pile.length*H;}
  function add(x,w,c){var g=make(w,c);pile.push({x:x,w:w,g:g,y:top(),sq:0});}
  function next1(){var p=pile[pile.length-1],s=off++%2?1:-1;lay={x:p.x,w:p.w,g:make(p.w,COL[off%6]),s:s,t:0,m:'up',c:COL[off%6],y:top()};}
  function speed(){return Math.max(1.05,2.2-n*.024);}      /* seconds for one swing across */
  function every(){return Math.max(.8,2.1-n*.018-Math.max(0,pile.length-4)*.15);}  /* seconds between bites */
  function chip(x,w,c,y,s){if(w<.03)return;var g=make(w,c);g.position.set(x,y,0);cut.push({g:g,vx:s*1.6,vy:1.5,r:-s*2.4});}
  function perch(){seats.forEach(function(q,i){var p=lay||pile[pile.length-1];q.t=[-1,1][i%2]*(p.w/2-.22);});}
  function drop(){if(!lay||lay.m!=='go')return;lay.m='fall';lay.v=0;}
  function land(){var p=pile[pile.length-1],d=lay.x-p.x,w=p.w-Math.abs(d),s=d>0?1:-1;Clay.touch();
   if(w<.12){lay.m='miss';lay.dir=s;miss=(d*(lay.dirv||1)<0)?'early':'late';FX.no();return;}
   n++;FX.thud();sq=1;var good=Math.abs(d)<.16;
   if(good){run3++;best3=Math.max(best3,run3);var nw=Math.min(W0,p.w+(run3>1?.25:.1));Clay.rm(lay.g);add(p.x,nw,lay.c);snd(440+run3*70,.12,'triangle',.16);popUp(at(-4.6,0)[0],at(0,top())[1]+45,run3>1?run3+' in a row! The cake grows':'Perfect!','#1f7a3d');
    if(run3%3===0){hic=3;FX.pop();popUp(at(gx+1.6,2.4)[0],150,'Cream up his nose!','#d6246e');for(var i=0;i<9;i++){var m=Clay.put(sc,G.SL,'#fff6e6',[p.x+.6,top(),.6],[.13,.13,.13]);fly.push({g:m,vx:(gx-p.x)*1.1+rnd(-1,1),vy:rnd(1,3)});}}}
   else{run3=0;var nx=p.x+d/2;Clay.rm(lay.g);add(nx,w,lay.c);chip(nx+s*(w/2+Math.abs(d)/2),Math.abs(d),lay.c,top()-H,s);snd(300,.1,'triangle',.12);
    if(Math.abs(d)>.42&&seats.length){var q=seats.filter(function(z){return(z.t||0)*s>0;})[0]||seats[0];seats=seats.filter(function(z){return z!==q;});q.vx=s*2.2;q.vy=3;q.x=nx+s*w/2;q.y=top();cut.push({f:q.k,vx:q.vx,vy:3,x:q.x,y:q.y});popUp(at(-4.6,0)[0],at(0,top())[1]+78,q.k+' fell off!','#d9480f');FX.roar();}
   }
   if(n%6===0){var k=CAST.filter(function(c){return!seats.some(function(z){return z.k===c;})&&!cut.some(function(z){return z.f===c;});})[0];if(k&&seats.length<2){seats.push({k:k,x:pile[pile.length-1].x,j:1});popUp(at(-4.6,0)[0],at(0,top())[1]+78,k+' climbs on!','#5b3fc4');FX.pop();}}
   next1();perch();}
  function chomp(){var b=pile.shift();ate++;FX.gulp();for(var i=0;i<7;i++){var m=Clay.put(sc,G.SL,i%2?b.g.userData.c:'#fff6e6',[b.x+rnd(-.6,1),rnd(0,.5),.8],[.09,.09,.09]);fly.push({g:m,vx:rnd(-3,3),vy:rnd(1,4)});}Clay.rm(b.g);pile.forEach(function(p){p.fall=(p.fall||0)+H;});}
  S.hero.show(1);S.gulp.set({x:gx,z:-1.9,q:.95,o:.25,h:0,l:0,k:1,ang:0});for(var i=0;i<4;i++)add(0,W0,COL[i]);pile.forEach(function(p){p.g.position.set(p.x,p.y,0);});wr.scale.setScalar(.55);S.hero.set(Clay.stand(0));wr.position.set(0,top(),wz);view(0);
  S.stk=function(){return{n:n,h:pile.length,w:pile[pile.length-1]?pile[pile.length-1].w:0,hic:hic,m:lay&&lay.m,run:run3,s:seats.length};};
  job('Build the cake faster than Gulp can eat it.','Ride each layer across. Press the space bar to drop it on the cake.');await next('Start baking');job('Press the space bar when your layer is over the cake.','What hangs over gets cut off. Your friends can fall off too.');next1();
  function aim(){var p=pile[pile.length-1];return p?p.x:0;}
  var R=await run({down:drop,key:function(s){if(s)drop();},
   help:function(){if(DONE)return{at:at(0,1),box:[60,96],t:'This go is over. Wait for your score.'};if(!lay||!pile.length)return{at:at(0,1),box:[60,96],t:'Wait. The next layer is coming.'};var p=pile[pile.length-1],pt=at(p.x,top()+.2);
     var lt=function(){return lay?at(lay.x,lay.y+.2):null;};if(lay.m==='up')return{at:lt()||pt,track:lt,box:[60,96],t:'Get ready. This layer will move across, over the cake.'};
     if(Math.abs(lay.x-p.x)<.3)return{at:pt,box:[60,96],t:'Now! Press the space bar.'};
     return{at:pt,box:[60,96],t:p.w<1?'Press the space bar when your layer is right above this one. A perfect drop makes the cake wider.':'Wait until your layer is right above this one. Then press the space bar.'};},
   play:function(g){if(!lay||lay.m!=='go')return;var d=lay.x-aim();if(S.ck!==lay){S.ck=lay;S.cd=g?rnd(-.3,.3)*(Math.random()<.45?.3:1):rnd(-1.1,1.1);}if(lay.pd!=null&&(lay.pd-S.cd)*(d-S.cd)<=0)drop();lay.pd=d;},
   tick:function(dt,end){if(DONE){DONE+=dt;if(DONE>1.5)end('x');}T+=dt;hic=Math.max(0,hic-dt);sq=Math.max(0,sq-dt*4);
    var tp=pile[pile.length-1];
    /* the tower: every layer settles and squashes a little */
    pile.forEach(function(p,i){p.fall=p.fall?Math.max(0,p.fall-dt*(3+p.fall*8)):0;p.y=i*H+p.fall;var k=i>=pile.length-2?Math.sin(sq*Math.PI)*.35*sq:0;p.g.position.set(p.x+Math.sin(T*2+i*.5)*.012*i,p.y,0);p.g.scale.set(1+k*.12,1-k,1);});
    if(lay){lay.t+=dt;var g=lay.g,hx,hy,pose=Clay.stand(0),ty=top()+(tp&&tp.fall||0);
     if(lay.m==='up'){var f=Math.min(1,lay.t/.42),e=f*f*(3-2*f);lay.x=tp.x+lay.s*SP*e;lay.y=ty+Math.sin(f*Math.PI/2)*GAP;if(f>=1){lay.m='go';lay.t=0;lay.x0=tp.x;}pose.a=[-.9,.75];pose.b=[.9,.75];pose.n=-lay.s*.3;}
     else if(lay.m==='go'){var q=speed(),z=Math.asin(.97*Math.cos(lay.t/q*Math.PI))/Math.asin(.97)*lay.s*SP;lay.dirv=Math.sign(lay.x0+z-lay.x)||1;lay.x=lay.x0+z;lay.y=ty+GAP;var ln=-Math.sin(lay.t/q*Math.PI)*lay.s;pose.n=ln*.35;pose.a=[-1.1,.5+ln*.5];pose.b=[1.1,.5-ln*.5];}
     else if(lay.m==='fall'){lay.v+=26*dt;lay.y-=lay.v*dt;pose.a=[-.7,1.8];pose.b=[.7,1.8];pose.y=1.1;if(lay.y<=ty){lay.y=ty;land();}}
     else if(lay.m==='miss'){lay.v+=20*dt;lay.y-=lay.v*dt;lay.x+=lay.dir*1.2*dt;pose.a=[-1.1,1.6];pose.b=[1.1,1.6];pose.c=[-.8,-.5];pose.d=[.8,-.5];if(lay.y<.3&&!DONE){DONE=.01;FX.gulp();popUp(at(lay.x,1.4)[0],at(lay.x,1.6)[1],'GULP!','#d9480f');wr.visible=false;Clay.rm(lay.g);lay=null;}}
     if(lay){lay.g.position.set(lay.x,lay.y,0);lay.g.scale.y=lay.m==='fall'?1.18:1;hx=lay.x;hy=lay.y+H;if(sq>.4&&lay.m==='up')pose.y=.7;S.hero.set(pose);wr.position.set(hx,hy,wz);}}
    seats.forEach(function(q){var p=lay&&lay.m!=='miss'?lay:null,b=p||pile[pile.length-1];if(!b)return;var w=b.w,t=q.t||0;q.x+=(b.x+t-q.x)*Math.min(1,dt*14);q.y=(p?p.y:top())+H;fr(q.k,q.x,q.y+Math.abs(Math.sin(T*6+t))*.05,.15,.8);});
    cut=cut.filter(function(c){c.vy-=13*dt;if(c.f){c.x+=c.vx*dt;c.y+=c.vy*dt;fr(c.f,c.x,c.y,.9,.8);if(c.y<-1.2){fr(c.f,null);return false;}return true;}c.g.position.x+=c.vx*dt;c.g.position.y+=c.vy*dt;c.g.rotation.z+=c.r*dt;if(c.g.position.y<cy-2){Clay.rm(c.g);return false;}return true;});
    fly=fly.filter(function(c){c.vy-=9*dt;c.g.position.x+=c.vx*dt;c.g.position.y+=c.vy*dt;if(c.g.position.y<-.8){Clay.rm(c.g);return false;}return true;});
    /* Gulp: his mouth opens as the next bite comes, then he lunges */
    if(!DONE&&!(lay&&lay.m==='miss')){if(hic<=0)bite+=dt/every();if(bite>=1){bite=0;eat=.3;if(pile.length>1)chomp();else{chomp();miss='ate';if(lay){lay.m='miss';lay.dir=1;lay.v=lay.v||0;}FX.roar();}}}
    eat=Math.max(0,eat-dt);var b0=pile[0]||{x:0,w:1},near=b0.x+b0.w/2+1.55,far=b0.x+b0.w/2+2.7,lk=hic>0?0:Math.max(0,(bite-.55)/.45),tx=eat>0?near-.35:far+(near-far)*lk;gx+=(tx-gx)*Math.min(1,dt*12);
    if(DONE&&!lay){gx+=(1.2-gx)*Math.min(1,dt*3);}
    S.gulp.set({x:gx,z:-1.9,q:.95,o:DONE?.05:eat>0?.05:hic>0?.7:.2+.8*lk,h:hic>0?Math.abs(Math.sin(T*16))*.12:Math.abs(Math.sin(T*3))*.05,n:hic>0?Math.sin(T*22)*.08:0,ex:-1,ey:pile.length>5?.6:0,ang:lk*.4,l:hic>0?.6:0});
    var want=Math.max(0,top()-1.12);cy+=(want-cy)*Math.min(1,dt*3.5);view(cy);},
   over:function(){bar(690,14,190,S.lv.cake?'Best: '+S.lv.cake:'No best yet',n/Math.max(30,S.lv.cake||0),'#ffd34d');bar(900,14,190,'Layers dropped: '+n,n/30,'#8fe0a0');bar(690,46,190,'Cake left: '+pile.length+(pile.length===1?' layer':' layers'),pile.length/12,pile.length<4?'#ff6b6b':'#ff8fb5');bar(900,46,190,hic>0?'He is sneezing!':'Gulp\'s next bite',hic>0?1:bite,hic>0?'#8fd3ff':bite>.7?'#ff6b6b':'#c9a6ff');
    if(run3)for(var i=0;i<3;i++)dot([1120+i*30,28],11,i<(run3-1)%3+1?'#ffc21a':'#fff','#2a2440');
    if(lay&&pile.length&&lay.m==='go'){var p=pile[pile.length-1],a=at(p.x-p.w/2,top()),b=at(p.x+p.w/2,top());ox.strokeStyle='rgba(42,36,64,.35)';ox.lineWidth=3;ox.setLineDash([6,7]);[a,b].forEach(function(q){ox.beginPath();ox.moveTo(q[0],q[1]);ox.lineTo(q[0],q[1]-GAP*57);ox.stroke();});ox.setLineDash([]);}}});
  pile.forEach(function(p){Clay.rm(p.g);});cut.concat(fly).forEach(function(c){if(c.g)Clay.rm(c.g);});if(lay)Clay.rm(lay.g);lay=null;CAST.forEach(function(k){fr(k,0,0,.6,1);fr(k,null);});
  wr.visible=true;wr.scale.setScalar(1);wr.position.set(0,0,wz);view(0);clean();bg('stage');S.gulp.set({x:5,z:0,q:1,o:.2,h:0,ang:0,l:0});S.hero.set(Clay.stand(-2));var b=ebest('cake',n);
  if(!await stars('cake',n>=30?3:n>=12?2:1,(miss==='ate'?'Gulp ate the whole cake. ':miss==='early'?'You dropped too early. ':'You dropped too late. ')+'You dropped '+n+' layer'+(n===1?'':'s')+'.'+b+' Your best is '+S.lv.cake+'.','30 layers for three stars.'))return;}};
