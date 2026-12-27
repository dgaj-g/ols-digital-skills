/* The show, round 12. Rules only. Two words typed together = two tricks at once, a new trick with its own name. */
(function(g){
function Gig(o,rnd){rnd=rnd||Math.random;var G={t:0,len:o.len||50,mood:58,ease:o.ease||0,used:{},n:0,cheers:0,streak:0,best:null,typing:9,ask:null,askT:9,man:null,mans:0,over:null,ev:[],fin:0};
 G.key=function(a,b){return b&&b!==a?a+'+'+b:a;};
 G.type=function(){G.typing=0;};
 G.step=function(d){if(G.over)return;G.t+=d;G.typing+=d;G.mood-=d*(G.typing<1.2?2.8:5.4)*(1-.16*Math.min(4,G.ease))*(G.t<7?.65:1+.12*(1-.22*Math.min(4,G.ease))*(G.t-7)/43);
  if(G.mood<=0){G.mood=0;G.over='lost';return;}if(G.t>=G.len){G.over='won';return;}
  if(!G.fin&&G.t>G.len-13){G.fin=1;G.ev.push(['fin']);}
  if(!G.ask&&G.n>=2&&G.t>G.askT&&G.best&&G.best!==G.asked){G.ask=G.asked=G.best;G.askT=G.t+12;G.askEnd=G.t+11;G.ev.push(['ask',G.ask]);}
  if(G.ask&&G.t>G.askEnd){G.late=G.ask;G.lateT=G.t+5;G.ask=null;}
  if(!G.man&&G.mans<3&&G.t>[10,22,34][G.mans]){G.mans++;G.man={t:0,seat:Math.floor(rnd()*4)};G.ev.push(['man']);}
  if(G.man){G.man.t+=d;if(G.man.t>5.6-G.mans*.5+G.ease*.4){G.man=null;G.mood=Math.max(1,G.mood-14);G.streak=0;G.ev.push(['shout']);}}};
 G.throwOut=function(){if(!G.man)return false;G.man=null;G.mood=Math.min(100,G.mood+7);G.cheers+=10;return true;};
 G.act=function(a,b){var k=G.key(a,b),mix=k.indexOf('+')>0,u=G.used[k]||0,r={mix:mix,again:G.ask===k||G.late===k&&G.t<G.lateT,old:u,got:0};G.used[k]=u+1;G.n++;
  if(r.again){r.got=24;if(G.ask===k)G.ask=null;G.late=null;G.used[k]=1;}else if(u)r.got=-17;else r.got=mix?36:4;
  if(r.got>0){G.streak++;G.cheers+=r.got*(G.fin?2:1)+(G.streak>2?5:0);if(mix&&!r.again&&rnd()<.75||!G.best)G.best=mix?k:G.best;}else G.streak=0;
  G.mood=Math.max(1,Math.min(100,G.mood+r.got));return r;};
 return G;}
g.Gig=Gig;if(typeof module!=='undefined')module.exports=Gig;
})(typeof window!=='undefined'?window:globalThis);
