/* boot.js: starts one part of the evening when the lesson page asks for it, and hands back what must be saved. */
var XP=window.XP=window.XP||{},KEEP=['name','words','sick','safe','bestWorm','bestSafe','bestCheers','lv'];
function lvl(id){return S.lv&&S.lv[id]||0;}
async function nightPart(n){G.mark('night'+(n+1));S.copies=[];side(0);await evening3(5+n);await nightWatch(n);}
var PARTS={start:async function(){G.mark('start');await start();},night1:function(){return nightPart(0);},night2:function(){return nightPart(1);},
 street:async function(){G.mark('street');await house();},night3:function(){return nightPart(2);},night4:function(){return nightPart(3);},
 show:async function(){G.mark('show');S.scene='room';S.gone=[];await gig();}};
window.J2={probe:function(){return{h:HELP&&HELP(),show:show,hide:hide,live:!!(C&&C.live)};},S:S,XP:XP,PARTS:PARTS,HOST:HOST,
 boot:function(){Object.keys(XP).forEach(function(k){PARTS['x-'+k]=XP[k];});
  /* a part tried on its own needs a creature that already knows some words */
  function stock(p){if(p==='start'||S.name&&S.words.length)return;var n={night1:5,night2:5,street:6,night3:6,night4:7,show:8}[p]||8;n=+Q.get('n')||n;S.name=S.name||'Mo';S.words=TR.slice(0,n).map(function(q,i){return{w:IDEA[i],k:q};});}
  window.Play=async function(p,d){d=JSON.parse(JSON.stringify(d||{}));S.best=d.x||S.best||{};delete d.x;Object.assign(S,d);['lv','marks'].forEach(function(k){S[k]=S[k]||{};});G.done=0;C=null;S.scene='room';S.ill=0;S.hat=0;S.trick='';S.x=683;S.y=318;S.r=84;$('row').innerHTML='';hide();stock(p);words();
   var sc=await PARTS[p](),o={};if(/^x-/.test(p))o.score=sc;KEEP.forEach(function(k){if(S[k]!=null)o[k]=S[k];});G.done=1;if(HOST)HOST.done(o);};
  requestAnimationFrame(frame);if(window.LOST)return;if(HOST){HOST.ready();return;}
  (async function(){S.x=683;S.lv={};S.marks={};Object.keys(XP).forEach(function(k){S.lv[k]=+Q.get('lv')||0;});var p=Q.get('part');for(var k of p?p.split('.'):['start','night1','night2','street','night3','night4','show'])await Play(k,{});G.mark('end');document.body.dataset.done=1;G.done=1;})();}};
J2.boot();
