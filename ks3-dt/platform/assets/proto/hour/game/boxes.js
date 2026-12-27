/* EVERYBODY IN A BOX. Rules only. Ten places on the floor in two rows, and the ladder under the clock. */
(function(g){
var SL=[];for(var i=0;i<5;i++)SL.push([150+i*232,228]);for(i=0;i<5;i++)SL.push([210+i*232,314]);SL.push([1296,262]);
var CLK=10,CD={biscuit:9,pepper:8,say:13};
function Boxes(c,R){R=R||Math.random;var e=c.ease||0,hd=c.hard||0,H={cfg:c,t:0,T:c.T||62,need:c.need||6,copy:-1,got:c.got||0,b:[],p:0,st:'dive',age:0,cd:{biscuit:0,pepper:0,say:0},ev:[],mv:.6,burst:0,sneak:0,over:null,seen:0,bait:null,cloud:null,said:null,wrong:0,push:0};
 function say(k,v){H.ev.push([k,v]);}
 function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
 var pl=mix([0,1,2,3,4,5,6,7,8,9]),n=c.who.length+1;c.who.concat(['P']).forEach(function(w,i){H.b.push({who:w,s:pl[i],x:SL[pl[i]][0],y:SL[pl[i]][1],lit:0,up:0});});H.p=n-1;
 var greedy=c.greedy===undefined?c.who[0]:c.greedy;
 H.P=function(){return H.b[H.p];};
 H.moving=function(b){return Math.hypot(b.x-SL[b.s][0],b.y-SL[b.s][1])>2;};
 function free(){var o=[];for(var i=0;i<10;i++)if(!H.b.some(function(b){return b.s===i;}))o.push(i);return o;}
 function near(p,l){return l.sort(function(a,b){return Math.hypot(SL[a][0]-p[0],SL[a][1]-p[1])-Math.hypot(SL[b][0]-p[0],SL[b][1]-p[1]);});}
 function wander(){var l=H.b.filter(function(b){return!H.moving(b)&&b.s!==CLK&&!b.stay&&!b.up;});if(!l.length)return;
  var a=l[Math.floor(R()*l.length)],o=l.filter(function(b){return b!==a&&Math.abs(b.x-a.x)<260;});
  if(R()<.55&&o.length){var q=o[Math.floor(R()*o.length)],t=a.s;a.s=q.s;q.s=t;}else{var f=near([a.x,a.y],free());if(f.length)a.s=f[0];}}
 H.speed=function(){return (H.st==="shuffle"?345+H.got*52+hd*70:125+H.got*8+hd*24)*(1-.14*e);};
 H.ready=function(k){return H.st==='play'&&H.cd[k]<=0&&!H.over;};
 H.at=function(x,y){var r=-1,d=1e9;H.b.forEach(function(b,i){if(Math.abs(x-b.x)<62&&y>b.y-98&&y<b.y+14&&b.y>d-1e9&&(r<0||b.y>H.b[r].y))r=i;});return r;};
 /* lift a box */
 H.lift=function(i){var b=H.b[i];if(H.st!=='play'||H.over||!b||b.up)return false;
  if(i===H.p){H.got++;H.st='caught';H.age=0;b.up=1.1;H.sneak=0;H.bait=null;H.seen=0;say('caught',i);if(H.got===H.need)say('safe');return true;}
  H.wrong++;b.up=1.2;H.t+=c.cost||4;say('wrong',i);return false;};
 H.use=function(k,x,y){if(!H.ready(k))return false;H.cd[k]=CD[k]*(1-.2*e);
  if(k==='biscuit'){H.bait={x:x,y:y,age:0};H.sneak=0;say('biscuit');var f=near([x,y],free().concat(H.P().s<10?[H.P().s]:[]));H.P().s=f[0];H.P().stay=4.5;var gb=H.b.filter(function(b){return b.who===greedy;})[0];if(gb&&f[1]!==undefined&&free().indexOf(f[1])>=0){gb.s=f[1];gb.stay=4.5;}}
  if(k==='pepper'){H.cloud={x:x,y:y,age:0};var l=[];H.b.forEach(function(b,i){if(Math.hypot(b.x-x,(b.y-30-y)*1.4)<185){b.sn=1.7;b.stay=1.7;l.push(i);}});say('pepper',l);}
  if(k==='say'){H.said={age:0};H.b.forEach(function(b){b.stay=3.4;});say('say');}
  return true;};
 H.step=function(dt,mx,my){if(H.over)return;H.age+=dt;var P=H.P(),k,sp=H.speed();
  if(H.old)H.t+=dt;for(k in H.cd)H.cd[k]=Math.max(0,H.cd[k]-dt);
  if(H.bait&&(H.bait.age+=dt)>5)H.bait=null;if(H.cloud&&(H.cloud.age+=dt)>1.9)H.cloud=null;if(H.said&&(H.said.age+=dt)>3.4)H.said=null;
  H.b.forEach(function(b){b.up=Math.max(0,b.up-dt);b.stay=Math.max(0,(b.stay||0)-dt);b.sn=Math.max(0,(b.sn||0)-dt);var q=SL[b.s],d=Math.hypot(q[0]-b.x,q[1]-b.y),v=sp*(b===P&&H.bolt>0?2.6:1)*(b===P&&b.s===CLK?1.15:1)*dt;if(b.up)return;if(d<=v){b.x=q[0];b.y=q[1];}else{b.x+=(q[0]-b.x)/d*v;b.y+=(q[1]-b.y)/d*v;}});H.bolt=Math.max(0,(H.bolt||0)-dt);
  if(H.st==='caught'){if(H.age>1.2){H.st='run';H.age=0;var l=H.b.map(function(b,i){return i;}).filter(function(i){return i!==H.p&&H.b[i].s!==CLK&&!H.b[i].up&&Math.abs(H.b[i].x-P.x)>180;});H.from=H.p;H.to=l[Math.floor(R()*l.length)];if(P.s===CLK)P.s=free()[0];say('run',H.to);}return end();}
  if(H.st==='run'){if(H.age>.95){var t=H.b[H.to];P.who=t.who;t.who='P';H.p=H.to;H.st='dive';H.age=0;say('dive',H.to);}return end();}
  if(H.st==='dive'){if(H.age>(H.old?.45:1.7)){H.old=1;H.st='shuffle';H.age=0;H.burst=1.6+.26*Math.min(6,H.got)+.35*hd;H.mv=0;say('shuffle');}return end();}
  if(H.st==='shuffle'){H.burst-=dt;H.mv-=dt;if(H.mv<=0&&H.burst>0){H.mv=.3;wander();if(H.got>1||hd)wander();}if(H.burst<=0&&!H.b.some(function(b){return !b.up&&H.moving(b);})){H.burst=0;H.st='play';H.age=0;H.sneak=0;H.mv=.8;H.copy=-1;if(H.got>=3-hd){var o=H.b.map(function(b,i){return i;}).filter(function(i){return i!==H.p;});H.copy=o[Math.floor(R()*o.length)];if(!H.told){H.told=1;say('copy');}}say('play');}return end();}
  /* play */
  H.mv-=dt;if(H.mv<=0){H.mv=(1.15-.12*hd)*(1+.3*e);wander();}
  var h=mx===undefined?-1:H.at(mx,my);H.b.forEach(function(b,i){b.lit=i===h?Math.min(1.6,b.lit+dt):Math.max(0,b.lit-dt*3);});
  if(P.lit>=SEE(H)){H.seen+=dt;if(H.seen>1.25+.5*e&&!H.bolt&&!P.stay){H.seen=0;P.lit=0;var f=free().sort(function(a,b){return Math.abs(SL[b][0]-P.x)-Math.abs(SL[a][0]-P.x);});P.s=f[0];H.bolt=1.2;H.sneak=0;say('bolt');}}else H.seen=Math.max(0,H.seen-dt);
  /* left alone, she goes for the clock */
  if(P.s===CLK){if(!H.moving(P)){H.push+=dt;if(H.push>1.6+.6*e){H.push=0;H.t+=7;say('push');P.s=free()[Math.floor(R()*2)%free().length];H.sneak=0;}}}
  else{H.push=0;if(!P.stay&&(H.sneak+=dt)>(5.6+2.4*e-.7*hd)&&!H.moving(P)){P.s=CLK;H.sneak=0;say('sneak');}}
  end();};
 function end(){if(H.t>=H.T&&!H.over){H.t=H.T;H.over=H.got>=H.need?'won':'nine';say(H.over);}}
 return H;}
function SEE(H){return .55+.05*(H.cfg.hard||0);}
g.Boxes=Boxes;g.BoxSL=SL;g.BoxCD=CD;g.BoxSEE=SEE;
})(typeof window==='undefined'?module.exports:window);
