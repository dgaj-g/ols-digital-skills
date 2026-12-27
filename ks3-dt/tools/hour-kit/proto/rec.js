// runs inside game.html: notes every different state (job line, help words, ring, buttons) and every word drawn on the picture
(function(){
var D=function(s){return String(s||'').replace(/\d+/g,'#');},seen={},rec=window.__rec={states:[],drawn:{},probe:null};
['tx','bub','fx'].forEach(function(n){var o=window[n];if(!o)return;window[n]=function(s){var k=n+'|'+s;if(!rec.drawn[k])rec.drawn[k]=G.part||'?';return o.apply(this,arguments);};});
function box(e){var s=$('s').getBoundingClientRect(),k=s.width/1366,b=e.getBoundingClientRect();return[(b.left-s.left)/k,(b.top-s.top)/k,b.width/k,b.height/k];}
function hit(a,b){return Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));}
rec.look=function(){
 var j=$('job'),sm=j.querySelector('small'),h=HELP&&HELP(),row=[].slice.call(document.querySelectorAll('#row button')),r={part:G.part,t:Math.round(S.t),job:j.style.display==='none'?'':(j.firstChild&&j.firstChild.textContent||''),sub:sm?sm.textContent:'',tip:h?h.t||'':null,kind:h?(h.el?'el':h.at?'at':''):'',row:row.map(function(b){return b.textContent;}),live:!!(C&&C.live),bad:[]};
 var k=D([r.job,r.sub,r.tip,r.kind,r.row].join('~'));if(seen[k])return;
 var up=$('tip').style.display==='block',was=S.dt;
 if(h){if(!up)show(1);var t=box($('tip')),ring=$('ring').style.display==='block'?box($('ring')):null;
  if(t[0]<0||t[1]<0||t[0]+t[2]>1367||t[1]+t[3]>380)r.bad.push('help words off the screen');
  if($('tip').scrollWidth>$('tip').clientWidth+1)r.bad.push('help words wider than their box');
  if(hit(t,box(j))>60&&r.job){r.bad.push('help covers the job line');r.why={up:up,tip:t,job:box(j),ring:ring,at:h.at||null,live:!!(C&&C.live),avoid:window.AVOID?AVOID():[]};}
  row.forEach(function(b){if(hit(t,box(b))>60)r.bad.push('help covers button '+b.textContent);});
  if(ring){if(hit(t,ring)>t[2]*t[3]*.12)r.bad.push('help covers its own ring');var cx=ring[0]+ring[2]/2,cy=ring[1]+ring[3]/2;if(cx<0||cy<0||cx>1366||cy>379)r.bad.push('ring off the screen');}
  if(h.el){r.on=h.el.textContent||h.el.placeholder||h.el.id;if(h.el.disabled)r.bad.push('ring on a dead button');if(!h.el.isConnected||!h.el.offsetWidth)r.bad.push('ring on nothing');}
  if(!up)hide();}
 [j].concat(row).forEach(function(e){if(!e.offsetWidth)return;var b=box(e);if(b[0]<-1||b[1]<-1||b[0]+b[2]>1367||b[1]+b[3]>380)r.bad.push('off the screen: '+e.textContent.slice(0,40));if(e.scrollWidth>e.clientWidth+2)r.bad.push('words outside their box: '+e.textContent.slice(0,40));});
 row.forEach(function(b){if(r.job&&hit(box(b),box(j))>40)r.bad.push('button on the job line: '+b.textContent);});
 seen[k]=1;rec.states.push(r);};
rec.errs=[];setInterval(function(){try{rec.look();}catch(e){if(rec.errs.length<5)rec.errs.push(e.message);}},60);
})();
