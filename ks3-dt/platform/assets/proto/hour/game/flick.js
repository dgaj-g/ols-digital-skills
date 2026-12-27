/* Flick chess: rules only. Both of them flick at once: there are no turns. Knock hers off the table and keep yours on it. */
(function(g){
var L=316,R=1216,T=96,B=354,MAX=980,DEC=620;
var FlickLV=[{wait:5.2,warn:1.6,err:.14,cup:0,hers:4},{wait:4.7,warn:1.45,err:.13,cup:1,hers:4},{wait:4.1,warn:1.3,err:.12,cup:1,hers:5}];
function Flick(c){var V=FlickLV[c.lv||0],H={cfg:V,T:c.T||75,t:0,ev:[],over:null,got:0,wave:0,p:[],cup:V.cup?{x:766,y:225,r:26}:null,plan:null,next:3.4,pull:null,shots:0,n:0,gap:0},rnd=c.rnd||Math.random;
  function say(a,b,d,e){H.ev.push([a,b,d,e]);}
  function clear(px,py,r){return !H.p.some(function(q){return Math.hypot(q.x-px,q.y-py)<q.r+r+6;})&&!(H.cup&&Math.hypot(H.cup.x-px,H.cup.y-py)<H.cup.r+r+4);}
  function add(me,king){var r=king?30:23,px,py,i=0;do{px=me?L+70+rnd()*190:R-70-rnd()*(H.wave>1?330:230);py=T+44+rnd()*(B-T-88);}while(!clear(px,py,r)&&++i<80);H.p.push({id:H.n++,x:px,y:py,vx:0,vy:0,me:me?1:0,king:king?1:0,r:r,m:king?2.4:1,tag:'',born:H.t});}
  H.mine=function(){return H.p.filter(function(p){return p.me;});};H.hers=function(){return H.p.filter(function(p){return !p.me;});};
  function wave(){H.wave++;for(var i=0;i<V.hers;i++)add(0,H.wave%2===0&&i===0);var m=H.mine().length,n=H.wave===1?4:Math.min(5,m+2);while(m++<n)add(1);H.plan=null;H.next=Math.max(H.next,2.4);if(H.wave>1)say('wave',H.wave,n);}
  wave();
  H.still=function(p){return Math.hypot(p.vx,p.vy)<14;};
  /* dx, dy: which way, and how far she pulled back (150 is a full pull) */
  H.shoot=function(p,dx,dy){var l=Math.hypot(dx,dy);if(H.over||l<12||!p||H.p.indexOf(p)<0||!H.still(p)||H.gap>0)return false;var v=MAX*Math.min(1,l/150);p.vx=dx/l*v;p.vy=dy/l*v;p.tag='me';H.shots++;H.gap=.35;H.run=0;say('flick',v/MAX);return true;};
  H.under=function(a,b){return H.mine().filter(function(p){return H.still(p)&&Math.hypot(p.x-a,p.y-b)<p.r+20;}).sort(function(p,q){return Math.hypot(p.x-a,p.y-b)-Math.hypot(q.x-a,q.y-b);})[0]||null;};
  /* is the line from one piece to another free? */
  H.free=function(p,q){var dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1;return !H.p.concat(H.cup?[H.cup]:[]).some(function(o){if(o===p||o===q)return false;var a=((o.x-p.x)*dx+(o.y-p.y)*dy)/l;if(a<0||a>l)return false;return Math.abs((o.x-p.x)*dy-(o.y-p.y)*dx)/l<o.r+p.r+2;});};
  /* the easiest knock: a clear line to a piece that is near an edge along that line */
  function edge(q,ux,uy){var a=ux>0?(R-q.x)/ux:ux<0?(L-q.x)/ux:9e9,b=uy>0?(B-q.y)/uy:uy<0?(T-q.y)/uy:9e9;return Math.min(a,b);}
  H.best=function(me,mine){var b=null,bs=9e9;(mine||(me?H.mine():H.hers())).forEach(function(p){if(!H.still(p))return;(me?H.hers():H.mine()).forEach(function(q){if(!H.still(q))return;var free=H.free(p,q);var dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,s=l+edge(q,dx/l,dy/l)*1.4+(q.king?160:0)+(free?0:900);if(s<bs){bs=s;b={p:p,q:q,dx:dx/l,dy:dy/l,free:free};}});});return b;};
  function hit(p,q){var dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,o=p.r+q.r-l;if(o<=0)return;dx/=l;dy/=l;var M=p.m+q.m;p.x-=dx*o*q.m/M;p.y-=dy*o*q.m/M;q.x+=dx*o*p.m/M;q.y+=dy*o*p.m/M;var v=(p.vx-q.vx)*dx+(p.vy-q.vy)*dy;if(v<=0)return;var j=1.93*v/M;p.vx-=j*q.m*dx;p.vy-=j*q.m*dy;q.vx+=j*p.m*dx;q.vy+=j*p.m*dy;var s=p.tag==='me'||q.tag==='me'?'me':p.tag||q.tag;p.tag=q.tag=s;if(v>40)say('knock',Math.min(1,v/700));}
  function bump(p){var c=H.cup;if(!c)return;var dx=p.x-c.x,dy=p.y-c.y,l=Math.hypot(dx,dy)||1,o=p.r+c.r-l;if(o<=0)return;dx/=l;dy/=l;p.x+=dx*o;p.y+=dy*o;var v=p.vx*dx+p.vy*dy;if(v<0){p.vx-=1.8*v*dx;p.vy-=1.8*v*dy;if(v<-60)say('cup');}}
  H.step=function(d){if(H.over)return;H.t+=d;if(H.gap>0)H.gap-=d;if(H.cup)H.cup.y=225+84*Math.sin(H.t*.9);if(H.t>=H.T){H.over='bell';say('bell');return;}
    for(var n=0;n<3;n++){var e=d/3;H.p.forEach(function(p){var v=Math.hypot(p.vx,p.vy);if(!v)return;var w=Math.max(0,v-DEC*e);p.x+=p.vx*e;p.y+=p.vy*e;p.vx*=w/v;p.vy*=w/v;if(!w)p.tag='';bump(p);});
      for(var i=0;i<H.p.length;i++)for(var k=i+1;k<H.p.length;k++)hit(H.p[i],H.p[k]);
      H.p=H.p.filter(function(p){if(p.x>L-4&&p.x<R+4&&p.y>T-4&&p.y<B+4)return true;if(H.plan&&(H.plan.p===p||H.plan.q===p)){H.plan=null;H.next=V.wait*.7;if(!p.me)say('spoilt');}
        if(!p.me&&p.tag==='me'){H.run=(H.run||0)+1;var g=(p.king?3:1)+(H.run>1?1:0);H.got+=g;say('off',p,g,H.run);}else say(p.me?'lost':'own',p);return false;});}
    if(!H.hers().length)wave();if(!H.mine().length){H.over='gone';say('gone');return;}
    /* Mrs Pringle picks a piece, points for a moment, then flicks */
    H.next-=d;if(!H.plan&&H.next<=V.warn){var b=H.best(0);if(b){H.plan={p:b.p,q:b.q};say('plan');H.next=V.warn;}else H.next=V.warn+.5;}
    if(H.plan&&H.next<=0){var P=H.plan;H.plan=null;H.next=V.wait*(.85+rnd()*.3)*(H.T-H.t<15?.75:1);if(H.p.indexOf(P.p)>=0&&H.p.indexOf(P.q)>=0&&H.still(P.p)){var a=Math.atan2(P.q.y-P.p.y,P.q.x-P.p.x)+(rnd()+rnd()-1)*V.err*1.6,f=MAX*(.72+rnd()*.2);P.p.vx=Math.cos(a)*f;P.p.vy=Math.sin(a)*f;P.p.tag='her';say('her');}}};
  H.move=function(){return H;};return H;}
g.Flick=Flick;g.FlickT=[L,R,T,B];
})(typeof window==='undefined'?globalThis:window);
