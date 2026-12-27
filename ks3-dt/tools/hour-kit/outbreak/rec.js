// runs inside game.html: notes every different state (job line, help words, ring, buttons) and every word drawn on the picture
(function(){
var D=function(s){return String(s||'').replace(/\d+/g,'#');},seen={},rec=window.__rec={states:[],drawn:{},probe:null};
var $=function(i){return document.getElementById(i);},PART=(new URLSearchParams(location.search).get('part')||'?').split(':')[0],T0=performance.now();
var CP=CanvasRenderingContext2D.prototype,ft=CP.fillText;CP.fillText=function(s){var k='t|'+s;if(!rec.drawn[k])rec.drawn[k]=PART;return ft.apply(this,arguments);};
function box(e){var s=$('s').getBoundingClientRect(),k=s.width/1366,b=e.getBoundingClientRect();return[(b.left-s.left)/k,(b.top-s.top)/k,b.width/k,b.height/k];}
function hit(a,b){return Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));}
rec.look=function(){
 var pr=J2.probe(),show=pr.show,hide=pr.hide,j=$('job'),sm=j.querySelector('small'),h=pr.h,row=[].slice.call(document.querySelectorAll('#row button')).filter(function(b){return b.offsetWidth;}),r={part:PART,t:Math.round((performance.now()-T0)/1000),job:j.style.display==='none'?'':(j.firstChild&&j.firstChild.textContent||''),sub:sm?sm.textContent:'',tip:h?h.t||'':null,kind:h?(h.el?'el':h.at||h.box?'at':''):'',row:row.map(function(b){return b.textContent;}),live:pr.live,bad:[]};
 var k=D([r.job,r.sub,r.tip,r.kind,r.row].join('~'));if(seen[k])return;
 var up=$('tip').style.display==='block';
 if(h){if(!up)show(1);var t=box($('tip')),ring=$('ring').style.display==='block'?box($('ring')):null;
  if(t[0]<0||t[1]<0||t[0]+t[2]>1367||t[1]+t[3]>380)r.bad.push('help words off the screen');
  if($('tip').scrollWidth>$('tip').clientWidth+1)r.bad.push('help words wider than their box');
  if(hit(t,box(j))>60&&r.job)r.bad.push('help covers the job line');
  row.forEach(function(b){if(hit(t,box(b))>60)r.bad.push('help covers button '+b.textContent);});
  if(ring){if(hit(t,ring)>t[2]*t[3]*.12)r.bad.push('help covers its own ring');var cx=ring[0]+ring[2]/2,cy=ring[1]+ring[3]/2;if(cx<0||cy<0||cx>1366||cy>379)r.bad.push('ring off the screen');}
  if(h.el){r.on=h.el.textContent||h.el.placeholder||h.el.id;if(h.el.disabled)r.bad.push('ring on a dead button');if(!h.el.isConnected||!h.el.offsetWidth)r.bad.push('ring on nothing');}
  if(!up)hide();}
 [j,$('words'),$('side')].concat(row,[].slice.call(document.querySelectorAll('#words>*,#side>*'))).forEach(function(e){if(!e||!e.offsetWidth)return;var b=box(e);if(b[0]<-1||b[1]<-1||b[0]+b[2]>1367||b[1]+b[3]>380)r.bad.push('off the screen: '+e.textContent.slice(0,40));var em=e.querySelector('em');if(em)em.style.display='none';var wide=e.scrollWidth>e.clientWidth+2;if(em)em.style.display='';if(wide)r.bad.push('words outside their box: '+e.textContent.slice(0,40));});
 row.forEach(function(b){if(r.job&&hit(box(b),box(j))>40)r.bad.push('button on the job line: '+b.textContent);});
 seen[k]=1;rec.states.push(r);};
rec.errs=[];setInterval(function(){try{rec.look();}catch(e){if(rec.errs.length<5)rec.errs.push(e.message);}},60);
})();
