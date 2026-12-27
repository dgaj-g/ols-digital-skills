/* J1 L10 round 2: what happens when Barry obeys. Pure rules, no drawing. words = 8 words, done in pairs: 1 goes on 2, 3 on 4 ... */
(function(g){'use strict';
var W=['cake','sheep','goose','balloons','table','chair','tub','flowers'];
/* the 15 photos */
var EV=['eats','sat','chase','barryfly','sheepfly','cakefly','bang','soup','fluff','flood','soak','squash','goosecake','sitsheep','ride'];
function pair(a,b,s){var e=[];
  function gone(){s.cake=false;}
  if((a==='sheep'&&b==='cake')||(a==='cake'&&b==='sheep')){gone();return['eats'];}
  if((a==='goose'&&b==='cake')||(a==='cake'&&b==='goose')){gone();e.push('goosecake');if(b==='goose'){s.cross=true;e.push('chase');}return e;}
  if(b==='balloons'){if(a==='cake')gone();if(a==='goose')s.cross=true;e.push('bang');if(a==='goose')e.push('chase');return e;}
  if(a==='balloons'){if(b==='sheep'){s.sheepUp=true;return['sheepfly'];}if(b==='cake'){s.cakeUp=true;return['cakefly'];}if(b==='goose'){s.cross=true;return['bang','chase'];}return e;}
  if(a==='tub'){e.push('soak');if(b==='cake')gone();if(b==='goose'){s.cross=true;e.push('chase');}return e;}
  if(b==='tub'){if(a==='cake'){gone();return['soup'];}if(a==='sheep')return['fluff'];if(a==='goose')return e;return['flood'];}
  if(b==='cake'){gone();return['squash'];}
  if(b==='goose'){s.cross=true;return['chase'];}
  if(a==='goose'&&b==='sheep')return['ride'];
  return e;}
/* when all four jobs are done, the animals and Barry do what they do */
function after(at,s){var e=[],inv={};for(var k in at)inv[at[k]]=k;
  var roam=(inv.sheep&&inv.sheep!=='balloons'&&inv.sheep!=='cake')||at.sheep==='table';
  if(roam&&s.cake&&!s.cakeUp&&(at.cake==='chair'||at.cake==='flowers')){s.cake=false;s.ateAt=at.cake;e.push('eats');}
  var on=inv.chair;
  if(on==='cake'&&s.cake){s.cake=false;e.push('sat');}
  else if(on==='balloons')e.push('barryfly');
  else if(on==='sheep')e.push('sitsheep');
  else if(on==='goose'){s.cross=true;e.push('chase');}
  return e;}
function run(w){var s={cake:true,cross:false},at={},ev=[];for(var i=0;i<8;i+=2){at[w[i]]=w[i+1];ev=ev.concat(pair(w[i],w[i+1],s));}ev=ev.concat(after(at,s));return{ev:ev,good:s.cake&&!s.cross,cake:s.cake,cross:s.cross,at:at,s:s};}
g.Rules={W:W,EV:EV,pair:pair,after:after,run:run};})(typeof window==='undefined'?global:window);
