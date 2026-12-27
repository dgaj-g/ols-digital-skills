/* GET IT TO THE STAGE: rules only. The box is on wheels; she leans to stop the pile tipping; four places on top. */
(function(g){
/* k, words, height, weight, who asked for it (none = nobody) */
var ALL={horse:['a rocking horse',46,3],ladder:['a tall ladder',74,2,6],disco:['a disco ball',34,2],tuba:['a tuba',52,3,5],bath:['a bath',34,5],step:['a small step',16,1,6],board:['a blackboard',58,3,0],fish:['a fish tank',36,4],bell:['a loud bell',18,1,5],light:['a chandelier',50,3,2],words:['a big letter card',22,1,0],lamp:['a desk lamp',26,1,2]};
var ORDER=[['horse',9],['ladder',16],['disco',23],['tuba',31],['bath',38],['step',46],['board',54],['fish',61],['bell',68],['light',75],['words',82],['lamp',89]];
var NEED=[6,5,0,2],PLACES=4,DOOR=150,FALL=.62;
function Stage(cfg){var rnd=cfg.rnd||Math.random,T={t:0,d:cfg.d||0,a:0,v:0,lean:0,pile:(cfg.pile||[]).slice(),left:cfg.left||80,ev:[],over:null,seen:{},bump:0,off:null,cheer:0};var say=function(){T.ev.push([].slice.call(arguments));};
 T.items=ORDER.filter(function(o){return o[1]>T.d+4;}).map(function(o){return{k:o[0],d:o[1],st:'wait'};});T.bumps=[14,28,42,50,64,78,86].filter(function(b){return b>T.d+3;}).map(function(d){return{d:d};});
 T.high=function(){return T.pile.reduce(function(a,k){return a+ALL[k][1];},0);};T.heavy=function(){return T.pile.reduce(function(a,k){return a+ALL[k][2];},0);};
 T.speed=function(){return 1.95/(1+T.heavy()*.055);};
 T.near=function(){return T.items.filter(function(i){return i.st==='wait'&&i.d-T.d<2.6&&i.d-T.d>-2.2;})[0]||null;};
 T.grab=function(){if(T.over)return;var i=T.near();if(!i)return;if(T.pile.length>=PLACES){say('full',i);return;}i.st='on';T.pile.push(i.k);T.v+=(rnd()<.5?-1:1)*(.16+ALL[i.k][2]*.05);T.cheer=1;say('on',i);};
 T.toss=function(){if(T.over||!T.pile.length)return;var k=T.pile.pop();T.v+=(rnd()<.5?-1:1)*.3;T.off={k:k,t:0};say('off',k);};
 T.step=function(dt){if(T.over)return;var E=Math.min(3,cfg.ease||0),K=1-.24*E;T.t+=dt;T.left-=dt;T.cheer=Math.max(0,T.cheer-dt);var h=T.high(),G=(.95+h*.0105)*K,L=2.5+h*.006;
  T.v+=(G*Math.sin(T.a)+T.lean*L+(rnd()-.5)*1.5*K*Math.sqrt(dt/.04))*dt-T.v*1.35*dt;T.a+=T.v*dt;
  T.d+=T.speed()*dt;T.bumps.forEach(function(b){if(!b.hit&&T.d>=b.d){b.hit=1;T.bump=.4;T.v+=(rnd()<.5?-1:1)*(.26+h*.0014)*K;say('bump',b);}});T.bump=Math.max(0,T.bump-dt);
  T.items.forEach(function(i){if(i.st==='wait'&&i.d-T.d<9&&!i.saw){i.saw=1;say('see',i);}if(i.st==='wait'&&i.d-T.d<-2.2){i.st='past';say('past',i);}});
  if(Math.abs(T.a)>FALL){T.over='fell';say('fell');}else if(T.left<=0)T.over='late';else if(T.d>=100){var cut=[];while(T.high()>DOOR)cut.push(T.pile.pop());T.cut=cut;T.over='won';say('door',cut);}};
 T.met=function(){var m={};T.pile.forEach(function(k){if(ALL[k][3]!==undefined)m[ALL[k][3]]=k;});return m;};
 return T;}
Stage.ALL=ALL;Stage.NEED=NEED;Stage.PLACES=PLACES;Stage.DOOR=DOOR;Stage.FALL=FALL;g.StageRun=Stage;
})(typeof window==='undefined'?module.exports:window);
