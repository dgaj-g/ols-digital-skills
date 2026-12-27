/* J1 L10 round 2: the live run. No drawing here: Barry obeys the pieces AS THEY LAND, in number order. Holding with nothing to put it on tires his arms. */
(function(g){'use strict';var L={};
/* o: words[8], limit s, cuts [{at}], speed, gap, tire s, on(event, data) */
L.start=function(o){var R=g.Room,M=g.PMap,on=o.on||function(){};L.o=o;L.got={};L.need=1;L.over=null;L.sent=8;L.dropped=0;L.cakes=0;L.wait=false;
  R.reset();M.reset({speed:o.speed||150,mend:o.mend,cuts:(o.cuts||[]).map(function(a){return{at:a+(Math.random()-.5)*(o.jit||3)};}),onShip:function(e){on('ship',e);},boom:function(e){on('boom',e);},onMend:function(e){on('mend',e);},onLost:function(p){on('lost',p.n);},onIn:function(p){if(L.got[p.n])on('twice',p.n);else{L.got[p.n]=1;on('in',p.n);}}});
  M.send(o.words.map(function(w,i){return{w:w,n:i+1};}),o.gap);
  (async function(){for(var i=0;i<8;i++){L.need=i+1;while(!L.got[i+1]){L.wait=true;await R.wait(60);if(L.over)return;if(R.B().hold&&R.B().tire>=1){var k=R.B().hold;on('drop',k);L.dropped++;await R.dropOnHead();if(k==='cake'){L.cakes++;if(L.cakes>1){R.S().cake=false;R.O().cake.flat=1;}on('cake',L.cakes);}if(L.over)return;await R.lift(k);}}L.wait=false;if(L.over)return;var w=o.words;
     if(i%2===0){R.B().say=R.txt.lift.replace('{x}',R.txt.n[w[i]]);await R.lift(w[i]);R.B().tire=0;}
     else{R.B().say=R.txt.on.replace('{x}',R.txt.n[w[i-1]]).replace('{y}',R.txt.at[w[i]]);await R.put(w[i-1],w[i]);}
     if(L.over)return;}
   L.need=9;L.end(true);})();};
L.tick=function(dt){var R=g.Room,M=g.PMap;if(L.over)return;M.tick(dt);var B=R.B();if(L.wait&&B.hold){B.tire=Math.min(1,B.tire+dt/(L.o.tire||7));B.say=B.tire>.55?'My arms!':R.txt.n[B.hold]+'… goes WHERE?';}else if(L.wait&&L.need<9&&!B.hold&&M.clock>3)B.say='What do I lift next?';
  if(M.clock>=L.o.limit)L.end(false);};
L.nan=function(){return Math.min(1,g.PMap.clock/L.o.limit);};
L.again=function(n){if(L.over)return false;var up=g.PMap.p.filter(function(p){return p.copy&&p.st!=='in'&&p.st!=='lost';}).length;if(up>=3)return false;g.PMap.again(L.o.words[n-1],n);L.sent++;return true;};
L.end=function(done){if(L.over)return;var S=g.Room.S();L.over={done:done,cake:S.cake,time:g.PMap.clock,win:done&&S.cake};L.o.on&&L.o.on('end',L.over);};
g.Live=L;})(typeof window==='undefined'?global:window);
