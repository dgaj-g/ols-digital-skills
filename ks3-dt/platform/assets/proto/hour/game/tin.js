/* THE BISCUIT TIN. Rules only. Creep to the tin under your box, and stand still whenever Mrs Pringle looks. */
(function(g){
var HOME=205,TIN=1075,TOP=230;
function Tin(c,R){R=R||Math.random;var lv=c.lv||0,H={cfg:c,t:0,T:c.T||70,x:HOME,v:0,dir:0,hold:false,pick:0,got:0,carry:0,tin:c.tin||24,out:0,lives:3,st:'away',age:0,ev:[],over:null,safe:0,rv:[],stolen:0,looks:0,far:false};
 var WARN=[1.3,1.1,.95][lv],LOOK=[[1,1.7],[1.1,2],[1.2,2.3]][lv];
 function say(k,v){H.ev.push([k,v]);}function rnd(a,b){return a+R()*(b-a);}
 H.next=rnd(2.2,3);H.warn=WARN;
 (c.who||[1,8,2]).forEach(function(w,i){H.rv.push({who:w,x:HOME-20+i*34,v:0,go:1,slow:0,wait:4+i*4,bold:.05+.04*i,n:0,lane:i,out:0,has:0});});
 /* how fast she can go, and how long her box takes to stop: a full box is slower and slides more */
 H.max=function(){return TOP-H.carry*14;};H.brake=function(){return 780-H.carry*75;};
 H.atTin=function(){return H.x>TIN-46;};H.atHome=function(){return H.x<HOME+30;};
 H.moving=function(){return Math.abs(H.v)>16||H.pick>0&&H.hold;};
 H.move=function(){return H;};
 function caught(){H.lives--;H.stolen+=H.carry;say('caught',H.carry);H.tin+=H.carry;H.carry=0;H.pick=0;H.v=0;H.out=1.9;H.hold=false;if(H.lives<=0){H.over='caught';return;}}
 H.step=function(d){if(H.over)return;H.t+=d;H.age+=d;if(H.t>=H.T){H.over='bell';say('bell');return;}
  /* Mrs Pringle */
  if(H.st==='away'&&H.age>H.next){H.st='warn';H.age=0;H.warn=WARN*rnd(.9,1.15);H.fake=R()<[.15,.28,.36][lv]&&H.looks>1;say('warn');}
  else if(H.st==='warn'&&H.age>H.warn){H.age=0;if(H.fake){H.st='away';H.next=rnd(.7,2);say('fake');}else{H.st='look';H.len=rnd(LOOK[0],LOOK[1]);H.looks++;say('look');}}
  else if(H.st==='look'&&H.age>H.len){H.st='away';H.age=0;H.next=rnd(1.3,3.4-lv*.35);say('back');}
  /* the other boxes */
  H.rv.forEach(function(r){if(r.out>0){r.out-=d;if(r.out<=0){r.x=HOME-20+r.lane*34;r.go=1;r.has=0;r.wait=2;}return;}if(r.wait>0){r.wait-=d;r.v=0;return;}
   if(H.st==='warn'||H.st==='look'){if(H.st==='look'&&H.age<.05&&!r.dice){r.dice=1;r.fool=R()<r.bold*2.4;}r.v=r.fool&&H.st==='look'?60:H.st==='warn'&&H.age<.3?r.v:0;if(r.fool&&H.st==='look'&&H.age>.35){r.out=2;r.fool=0;if(r.has){H.tin++;r.has=0;}r.v=0;say('rival',r.who);}}
   else{r.dice=0;r.fool=0;r.v=(96+r.lane*12)*r.go;}r.x+=r.v*d;
   if(r.go>0&&r.x>TIN-70-r.lane*34){r.wait=1.2;r.go=-1;if(H.tin>0){H.tin--;r.has=1;say('taken',r.who);}}if(r.go<0&&r.x<HOME-10+r.lane*34){r.go=1;r.wait=1.5;if(r.has){r.n++;r.has=0;}}});
  /* her */
  if(H.out>0){H.out-=d;H.v=0;if(H.out<=0){H.x=HOME;say('again');}return;}
  var m=H.max(),b=H.brake();if(H.dir)H.v+=H.dir*(H.v*H.dir<0?b:360)*d;else H.v=Math.abs(H.v)<b*d?0:H.v-Math.sign(H.v)*b*d;H.v=Math.max(-m,Math.min(m,H.v));H.x+=H.v*d;if(H.x<HOME-40){H.x=HOME-40;H.v=0;}if(H.x>TIN){H.x=TIN;H.v=0;}
  if(H.atTin()&&H.hold&&Math.abs(H.v)<40&&H.carry<6&&H.tin>0){H.pick+=d;if(H.pick>.5){H.pick=.001;H.carry++;H.tin--;say('pick',H.carry);}}else H.pick=0;
  if(H.atHome()&&H.carry){H.got+=H.carry;say('home',H.carry);H.carry=0;}
  if(H.st==='look'&&H.age>.12&&H.moving())caught();
  if(H.tin<=0&&!H.carry&&!H.rv.some(function(r){return r.has;})&&!H.over){H.over='empty';say('empty');}};
 return H;}
g.Tin=Tin;g.TinX=[HOME,TIN];
})(typeof window==='undefined'?globalThis:window);
