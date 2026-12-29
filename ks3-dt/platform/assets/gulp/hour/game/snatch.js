/* 1. GULP eats the cast, then she snatches her star out of the air, piece by piece */
SC.start=async function(){bg('garden');S.left=['Pip','Dot','Moss','Biscuit'];S.gulp.has([]);S.hero.show(0);var N=S.left,i;
 N.forEach(function(k,j){fr(k,-5+j*2,.42);});job('Your clay film is showing tonight. Meet your cast: Pip, Dot, Moss and Biscuit.','They are made of clay. So is everything here.');
 var t0=S.t;act={tick:function(){N.forEach(function(k,j){F[k].position.y=.42+Math.abs(Math.sin(S.t*5+j))*.35;});Clay.touch();}};await next('Start');act=null;N.forEach(function(k,j){fr(k,-5+j*2,.42);});
 job('Wait. What is that noise?');FX.roar();await ease(500,function(t){S.gulp.set({x:13-t*4.6,o:.2});});
 for(i=3;i>=0;i--){var x=F[N[i]].position.x;S.gulp.set({o:1,l:.1});await ease(260,function(t){S.gulp.set({x:S.gulp.s.x+(x+3.3-S.gulp.s.x)*t});});await ease(170,function(t){fr(N[i],x+t*1.6,.42+t*1.3,1.6,1-t*.6);});fr(N[i],null);S.gulp.has(N.slice(i));S.gulp.set({o:.05});FX.gulp();popUp(PX(x+1.5,4)[0],150,'GULP!');over=drawPops;await wait(260);}
 over=null;job('Gulp has swallowed your whole cast! Now he wants your clay.','You need that clay to make a star.');talk('gulp','MORE!',2000);await next('Stop him');
 while(1){var f0=S.film.length,r=await snatch();if(r!=='again')break;S.film.length=f0;}};

var NAMES={hair:['Curls','Bunches','Spikes','Long','Bun'],extra:['None','Crown','Bow','Glasses','Ears','Hat'],body:['Round','Tall','Wide'],eyes:['Big','Huge','Tiny']};
async function snatch(){clean();bg('table');S.gulp.has(S.left);S.gulp.set({x:8.5,o:.6});var L=S.look={skin:3,body:0,hair:-1,hc:4,eyes:0,top:1,extra:0},hx=-9.6,st=Clay.stand(hx),Mx=6.9,My=1.9,saved={hair:[],extra:[],body:[],eyes:[]};S.hero.dress(L);S.hero.set(st);S.hero.show(1);
 var all=[];[0,1,2,3,4].forEach(function(i){all.push(['hair',i]);all.push(['extra',i+1]);});[0,1,2].forEach(function(i){all.push(['body',i]);all.push(['eyes',i]);});all.sort(function(){return Math.random()-.5;});var h=all.findIndex(function(a){return a[0]==='hair';});all.unshift(all.splice(h,1)[0]);
 var box=prop('box',-6.6,.5,'#ffc21a',1.3),fly=[],eaten=[],got=[],T=0,nextAt=0,n=0,run1=0,best=0,tong=null,tAt=5,stick=Clay.stick('#ff7b8a',.2),wear=null,wT=0,loseAt=6;
 job('Click each piece of clay before it gets to his mouth.','You keep what you save. It is for your star.');
 function mk(a,x,y){var p=Clay.piece(a[0],a[1],Object.assign({},L,{hc:n%5}));p.position.set(x,y,.6);live.push(p);p.userData={k:'none'};return p;}
 function pos(q){var u=q.u,x=-6.4+(Mx+6.4)*u;q.x=x;q.y=q.w===0?.55+(u>.8?(u-.8)*7:0):q.w===1?.5+Math.abs(Math.sin(u*9.4))*(1.4+u):2.6+Math.sin(u*7+q.s)*1.3*(1-u*.6);q.y=q.y*(1-Math.max(0,u-.85)/.15)+My*Math.max(0,u-.85)/.15;q.p.position.set(x,q.y,.6);q.p.rotation.z=q.w===0?-x*1.6:Math.sin(S.t*5+q.s)*.4;}
 function eat(q){kill(q.p);fly=fly.filter(function(z){return z!==q;});eaten.push(q.a);run1=0;FX.gulp();S.gulp.set({o:.1});setTimeout(function(){S.gulp.set({o:.7});},200/SP);var m=PX(Mx,My);popUp(m[0]-40,m[1]-70,'GULP! '+NAMES[q.a[0]][q.a[1]]+' gone');}
 function save(q){fly=fly.filter(function(z){return z!==q;});if(tong&&tong.q===q)tong=null;run1++;best=Math.max(best,run1);got.push(q.a);saved[q.a[0]].push(q.a[1]);FX.pop();var a=[q.x,q.y],z=PX(q.x,q.y);popUp(z[0],z[1]-20,NAMES[q.a[0]][q.a[1]]+'!','#1f7a3d');ease(280,function(t){q.p.position.set(a[0]+(hx-a[0])*t,a[1]+(2.6-a[1])*t+Math.sin(t*3.1)*1.2,.8);}).then(function(){kill(q.p);L[q.a[0]]=q.a[1];if(q.a[0]==='hair')L.hc=got.length%5;S.hero.dress(L);wT=S.t+.5;});}
 function hitAt(m,x,y,r){var c=PX(x,y);return Math.hypot(c[0]-m[0],c[1]-m[1])<r;}
 function down(m){if(tong){var e=tip();if(hitAt(m,e[0],e[1],46)){tong=null;tAt=T+4.2;S.gulp.set({l:.8,ex:0});talk('gulp','OW! My tongue!',900);FX.splat();var c=PX(e[0],e[1]);popUp(c[0],c[1]-20,'SMACK!');return;}}
  var b=null,bd=52;fly.forEach(function(q){var c=PX(q.x,q.y),d=Math.hypot(c[0]-m[0],c[1]-m[1]);if(d<bd){bd=d;b=q;}});if(b)save(b);}
 function tip(){var f=Math.min(1,tong.t/1.05);return[Mx+(tong.q.x-Mx)*f,My+(tong.q.y-My)*f];}
 var end1=await run({down:down,tick:function(dt,end){T+=dt;var sp=.105+Math.min(.1,n*.0075);
   if(n<all.length&&T>=nextAt){var a=all[n],q={a:a,u:0,w:n<2?0:(n%3),s:n*2.1};q.p=mk(a,-6.4,.6);n++;fly.push(q);nextAt=T+Math.max(1,1.75-n*.05);}
   fly.slice().forEach(function(q){if(tong&&tong.q===q&&tong.t>1.05){q.u=Math.min(1,q.u+dt*1.6);}else q.u+=dt*sp*(q.w===2?1.15:1);pos(q);if(q.u>=1){if(tong&&tong.q===q)tong=null;eat(q);}});
   if(!tong&&T>tAt&&n>3){var c=fly.filter(function(q){return q.u>.25&&q.u<.75;})[0];if(c){tong={q:c,t:0};tAt=T+4;}}if(tong){tong.t+=dt;var e=tip();stick.set([Mx,My],e,1.1);}else stick.set(null);
   var p=Clay.stand(hx);if(S.t<wT){p.y=1.5;p.a=[-.8,1.6];p.b=[.8,1.6];p.m=1;}S.hero.set(p);Clay.touch();
   if(eaten.length>=loseAt)end('lost');else if(n>=all.length&&!fly.length)end('ok');},
  over:function(){bar(800,14,250,'Gulp has eaten '+eaten.length+' of '+loseAt,eaten.length/loseAt,'#ff8fa8');bar(545,14,240,'Saved '+got.length+(run1>2?' · '+run1+' in a row':''),got.length/16,'#8fe0a0');if(tong){var c=tip(),z=PX(c[0],c[1]);dot(z,34,null,'#e8123c');}},
  help:function(){if(tong){var e=tip();return{at:PX(e[0],e[1]),t:'Click the end of his tongue to smack it.'};}var q=fly.slice().sort(function(a,b){return b.u-a.u;})[0];return q?{at:PX(q.x,q.y),t:'Click this piece now. It is nearest his mouth.'}:{t:'Wait for the next piece to jump out of the box.'};},
  play:function(good){if(!good)return;if(tong){var e=tip();down(PX(e[0],e[1]));return;}var q=fly.filter(function(q){return q.u>.12;})[0];if(q)down(PX(q.x,q.y));}});
 stick.set(null);fly.forEach(function(q){kill(q.p);});
 if(end1==='lost'){S.lost=(S.lost||0)+1;S.gulp.set({o:.1,k:1.06});talk('gulp','BUUURP!',1500);FX.roar();job('Gulp ate six pieces. There is not enough clay left for a star.','But he ate too fast. He burps it all back.');await wait(1500);stick.rm();await lost('This time, click the piece nearest his mouth first.');return'again';}
 /* he breathes in: everything she saved lifts off */
 job('He is breathing in! Click your pieces to knock them back.','Hold on until he runs out of breath.');S.gulp.set({o:1,ang:.6,l:0});talk('gulp','HHHHHHH',1500);FX.roar();var air=14,A=air,keep=got.slice(-8),old=got.slice(0,-8),lostN=0;L=S.look=Object.assign(L,{hair:-1,extra:0});S.hero.dress(L);
 var fl=keep.map(function(a,i){var q={a:a,x:-8.6+(i%4)*.9,y:.8+Math.floor(i/4)*1.9+(i%2)*.5,v:0,s:i};q.p=mk(a,q.x,q.y);return q;});
 function knock(m){var b=null,bd=54;fl.forEach(function(q){var c=PX(q.x,q.y),d=Math.hypot(c[0]-m[0],c[1]-m[1]);if(d<bd){bd=d;b=q;}});if(b){b.v=-7;FX.pop();}}
 await run({down:knock,tick:function(dt,end){air-=dt;fl.slice().forEach(function(q){q.v+=dt*(2.1+(q.s%3)*.5+(A-air)*.09)*(q.v<0?3:1);q.v=Math.min(q.v,3.6);q.x=Math.max(-9.4,q.x+q.v*dt);var u=Math.max(0,(q.x-2)/4.9);q.p.position.set(q.x,q.y+(My-q.y)*u+Math.sin(S.t*6+q.s)*.12,.6);q.p.rotation.z+=dt*q.v*.5;if(q.x>=Mx-.2){kill(q.p);fl=fl.filter(function(z){return z!==q;});lostN++;var i=saved[q.a[0]].indexOf(q.a[1]);if(i>=0)saved[q.a[0]].splice(i,1);FX.gulp();var m=PX(Mx,My);popUp(m[0]-40,m[1]-70,NAMES[q.a[0]][q.a[1]]+' gone');}});
   var p=Clay.stand(hx);p.n=.6;p.a=[-1.1,.8];p.b=[-.5,.9];p.m=1;S.hero.set(p);S.gulp.set({k:1+(1-air/A)*.08+Math.sin(S.t*20)*.01});Clay.touch();if(air<=0||!fl.length)end();},
  over:function(){bar(620,14,300,'His breath',air/A,'#b9a4ff');for(var i=0;i<9;i++){var u=(S.t*.9+i/9)%1,a=PX(-7+u*13,1+(i*1.7)%3.6*(1-u)+My*u*.4);ox.strokeStyle='rgba(255,255,255,.8)';ox.lineWidth=4;ox.beginPath();ox.moveTo(a[0],a[1]);ox.lineTo(a[0]+34,a[1]);ox.stroke();}},
  help:function(){var q=fl.slice().sort(function(a,b){return b.x-a.x;})[0];return q?{at:PX(q.x,q.p.position.y),t:'Click this piece to knock it back. It is nearest his mouth.'}:{t:'Wait. He is nearly out of breath.'};},
  play:function(good){if(!good)return;var q=fl.slice().sort(function(a,b){return b.x-a.x;})[0];if(q&&q.x>-3)knock(PX(q.x,q.p.position.y));}});
 fl.forEach(function(q){kill(q.p);});stick.rm();S.gulp.set({o:.05,l:.7,k:.95,ang:0});talk('gulp','Puff. Puff.',1600);
 ['hair','extra','body','eyes'].forEach(function(k){var v=saved[k];L[k]=v.length?v[v.length-1]:k==='hair'?-1:0;});S.hero.dress(L);S.saved=saved;var tot=got.length-lostN;S.lv.snatch=tot;
 return await stars('snatch',tot>=14?3:tot>=11?2:1,'You saved '+tot+' of 16 pieces. Your longest run was '+best+'.','Save 14 for three stars.');}

/* 2. dress the star in what she saved, name her, and four free pictures */
SC.make=async function(){bg('stage');S.gulp.has(S.left);var L=S.look,x=-4,sv=S.saved||{hair:[0,2],extra:[1,3],body:[0],eyes:[0,1]};S.hero.show(1);S.hero.dress(L);S.hero.set(Clay.stand(x));
 job('Use what you saved. Make your star.','The grey ones are inside Gulp.');var P=$('pan');P.style.display='block';P.innerHTML='';
 function line(t,k,opts,sw){var d=document.createElement('div'),l=document.createElement('label');l.textContent=t;d.append(l);var bs=[];opts.forEach(function(o,i){var v=k==='hair'?i-1:i,b=document.createElement('button');if(sw){b.className='sw';b.style.background=o;b.title=t+' '+(i+1);}else{b.textContent=o;var ok=sv[k].indexOf(v)>=0||(k==='hair'&&v<0)||(k==='extra'&&!v)||(k==='body'&&!v)||(k==='eyes'&&!v);b.disabled=!ok;}bs.push([b,v]);
   b.onclick=function(){L[k]=v;on();S.hero.dress(L);var p=Clay.stand(x);p.m=1;p.a=[-.9,1.5];p.b=[.9,1.5];p.y=1.3;S.hero.set(p);FX.pop();setTimeout(function(){S.hero.set(Clay.stand(x));},170);};d.append(b);});function on(){bs.forEach(function(q){q[0].classList.toggle('on',q[1]===L[k]);});}on();P.append(d);}
 line('Hair','hair',['None'].concat(NAMES.hair));line('Extra','extra',NAMES.extra);line('Body','body',NAMES.body);line('Eyes','eyes',NAMES.eyes);line('Hair','hc',Clay.HC,1);line('Skin','skin',Clay.SKIN,1);line('Top','top',Clay.TOP,1);
 await next('This is my star');P.style.display='none';job('What is your star called?');S.name=await ask('Star name','Save');S.ghost.dress(L);S.g2.dress(L);FX.win();
 var a0=S.film.length;S.hero.set(Clay.stand(-1));S.cap='';await shoot({n:4,start:Clay.stand(-1),R:{body:9,limb:9,x0:-5,x1:3},line:function(i){job(['Clay cannot move by itself. Drag '+S.name+' into any pose. Take a picture.','Any other pose. Take another picture.','Sillier. Take another picture.','One more. Make it the silliest.'][i],'Picture '+(i+1)+' of 4');},after:function(i,p){p.m=i%2;FX.pop();rec();},
  auto:function(i,p){return[{x:-1.6,y:1.6,a:[-1,1.6],b:[1,.2],c:[-.5,-.8],d:[.5,-.7],n:-.5},{x:-.2,y:1.2,a:[-1,.2],b:[1,1.6],c:[-.5,-.7],d:[.6,-.6],n:.6},{x:-1.8,y:2.4,a:[-1.1,1.4],b:[1.1,1.4],c:[-.9,-.2],d:[.9,-.2],n:0},{x:-.4,y:.7,a:[-.6,1.8],b:[1.2,.7],c:[-.8,-.4],d:[.8,-.4],n:.8}][i];}});
 job('Watch. '+S.name+' is alive!','Each picture in a film is called a frame.');await play(4,5,function(i){put(S.film[a0+i]);},4);S.film.length=a0+4;job(S.name+' moves when you take pictures. That is how you beat Gulp.');await next('Get my cast back');};
