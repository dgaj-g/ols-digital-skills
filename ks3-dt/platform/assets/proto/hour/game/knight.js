/* The knight's jump: rules only. She jumps like a chess knight round a chessboard floor and gathers Kit's pawns.
   Mrs Pringle steps one square at a time with her broom, and she always shows where she is going next. */
(function(g){
var COLS=12,ROWS=5,J=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
var KnightLV=[{beat:1.25,hunt:.35,max:19,dots:1,keep:8},{beat:1.02,hunt:.5,max:18,dots:1,keep:7},{beat:.9,hunt:.55,max:18,dots:0,keep:7}];
function Knight(c){var L=KnightLV[c.lv||0],H={cfg:L,T:c.T||60,t:0,ev:[],over:null,got:0,swept:0,lives:3,row:0,k:{c:1,r:2},q:{c:10,r:2,n:null},p:[],air:0,out:0,beat:2.2,kings:0};
  var rnd=c.rnd||Math.random;function say(a,b,d,e){H.ev.push([a,b,d,e]);}
  function at(a,b){return H.p.filter(function(p){return p.c===a&&p.r===b;})[0];}
  H.at=at;H.inb=function(a,b){return a>=0&&a<COLS&&b>=0&&b<ROWS;};
  H.isJump=function(a,b,f){f=f||H.k;return H.inb(a,b)&&Math.abs(a-f.c)*Math.abs(b-f.r)===2;};
  H.jumps=function(f){f=f||H.k;return J.map(function(j){return{c:f.c+j[0],r:f.r+j[1]};}).filter(function(s){return H.inb(s.c,s.r);});};
  H.danger=function(a,b){return a===H.q.c&&b===H.q.r||!!H.q.n&&a===H.q.n.c&&b===H.q.n.r;};
  function put(king){for(var i=0;i<60;i++){var a=Math.floor(rnd()*COLS),b=Math.floor(rnd()*ROWS);if(at(a,b)||a===H.k.c&&b===H.k.r||Math.max(Math.abs(a-H.q.c),Math.abs(b-H.q.r))<2)continue;H.p.push({c:a,r:b,king:king?1:0,age:0});return;}}
  for(var i=0;i<L.keep;i++)put();
  /* where Mrs Pringle steps next: the nearest pawn, or sometimes her */
  function plan(){var q=H.q,t=null,bd=99;if(rnd()<L.hunt&&!H.out)t=H.k;else H.p.forEach(function(p){var d=Math.max(Math.abs(p.c-q.c),Math.abs(p.r-q.r))+(p.king?-1:0);if(d<bd){bd=d;t=p;}});if(!t)t=H.k;q.n={c:q.c+Math.sign(t.c-q.c),r:q.r+Math.sign(t.r-q.r)};if(q.n.c===q.c&&q.n.r===q.r)q.n.c+=q.c?-1:1;}
  plan();
  function caught(){H.lives--;H.row=0;say('caught',H.lives,H.k.c,H.k.r);if(H.lives<=0){H.over='caught';return;}H.out=1.3;H.k=H.q.c>5?{c:1,r:2}:{c:10,r:2};H.beat=2.4;}
  H.jump=function(a,b){if(H.over||H.air>0||H.out>0)return false;if(!H.isJump(a,b)){if(a===H.k.c&&b===H.k.r)return false;if(!L.dots)H.row=0;say('wrong',a,b);return false;}
    H.from={c:H.k.c,r:H.k.r};H.k={c:a,r:b};H.air=.24;say('jump');return true;};
  function land(){var a=H.k.c,b=H.k.r,p=at(a,b);if(H.q.c===a&&H.q.r===b){caught();return;}
    if(p){H.p.splice(H.p.indexOf(p),1);H.row++;var n=p.king?5:Math.min(4,H.row);H.got+=n;say('pawn',n,H.row,p.king);}else{if(H.row>1)say('broke',H.row);H.row=0;}}
  H.step=function(d){if(H.over)return;H.t+=d;H.p.forEach(function(p){p.age+=d;});if(H.t>=H.T){H.over='bell';say('bell');return;}
    if(H.out>0)H.out-=d;if(H.air>0){H.air-=d;if(H.air<=0)land();if(H.over)return;}
    if(H.kings<3&&H.t>14+H.kings*17){H.kings++;put(1);say('king');}
    H.beat-=d;if(H.beat<=0){H.beat=L.beat*(H.T-H.t<15?.85:1);var q=H.q;q.f={c:q.c,r:q.r};q.c=q.n.c;q.r=q.n.r;q.at=H.t;var p=at(q.c,q.r);if(p){H.p.splice(H.p.indexOf(p),1);H.swept++;say('sweep',H.swept,p.king);if(H.swept>=L.max){H.over='swept';return;}}
      if(H.air<=0&&H.out<=0&&q.c===H.k.c&&q.r===H.k.r){caught();if(H.over)return;}
      H.p.forEach(function(p){if(!p.king)return;var o=[[1,0],[-1,0],[0,1],[0,-1]].map(function(j){return{c:p.c+j[0],r:p.r+j[1]};}).filter(function(s){return H.inb(s.c,s.r)&&!at(s.c,s.r)&&!(s.c===q.c&&s.r===q.r)&&!(s.c===H.k.c&&s.r===H.k.r);});if(o.length&&H.kstep){var s=o[Math.floor(rnd()*o.length)];p.c=s.c;p.r=s.r;}});H.kstep=!H.kstep;
      H.p=H.p.filter(function(p){return !(p.king&&p.age>11);});plan();}
    if(H.p.length<L.keep-1){put();put();say('more');}};
  /* the best square to jump to: a pawn now, or a square with a pawn one jump further on */
  H.best=function(deep){var b=null,bs=-99;H.jumps().forEach(function(s){var p=at(s.c,s.r),v=p?(p.king?14:6):0;if(H.danger(s.c,s.r))v-=20;var n=H.jumps(s).filter(function(z){return at(z.c,z.r)&&!H.danger(z.c,z.r);}).length;v+=n?(deep===0?.5:2+n*.5):0;if(v>bs){bs=v;b=s;}});return b?{c:b.c,r:b.r,pawn:!!at(b.c,b.r)}:null;};
  H.move=function(){return H;};return H;}
g.Knight=Knight;g.KnightB=[COLS,ROWS];
})(typeof window==='undefined'?globalThis:window);
