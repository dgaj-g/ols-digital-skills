/* own1.js: the shared part of the extras, and the one that uses the story's own street (dot). */
(function(){
var MG=null,KEYS={};
function rnd(a,b){return a+Math.random()*(b-a);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function L9(id){return S.lv&&S.lv[id]||0;}
function tx(s,a,b,n,c,al){x.font='900 '+n+'px Nunito,Arial';x.textAlign=al||'center';x.textBaseline='middle';x.fillStyle=c||'#1b2a41';x.fillText(s,a,b);}
function sky(a,b,g,y){var q=x.createLinearGradient(0,0,0,379);q.addColorStop(0,a);q.addColorStop(1,b);x.fillStyle=q;x.fillRect(0,0,1366,379);if(g){x.fillStyle=g;x.fillRect(0,y,1366,379-y);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(0,y,1366,5);}}
function cloud(a,b,s){Toy.ball(x,a,b,34*s,22*s,'#ffffff');Toy.ball(x,a+30*s,b+5*s,26*s,17*s,'#ffffff');Toy.ball(x,a-30*s,b+6*s,24*s,15*s,'#ffffff');}
function hearts(n,of,a,b){for(var i=0;i<of;i++){x.save();x.translate(a+i*30,b);x.globalAlpha=i<n?1:.25;x.fillStyle=i<n?'#e03131':'#868e96';x.beginPath();x.moveTo(0,9);x.bezierCurveTo(-18,-4,-9,-15,0,-6);x.bezierCurveTo(9,-15,18,-4,0,9);x.fill();x.restore();}}
/* little words that jump up where something happened */
var POP=[];function pop(s,a,b,c){POP.push({s:s,x:clamp(a,90,1276),y:b,c:c||'#2b8a3e',t:0});if(POP.length>6)POP.shift();}
function pops(dt){POP=POP.filter(function(p){p.t+=dt;x.save();x.globalAlpha=clamp((1.1-p.t)*3,0,1);x.lineWidth=6;x.strokeStyle='#fff';x.lineJoin='round';x.font='900 24px Nunito,Arial';x.textAlign='center';x.textBaseline='middle';var y=Math.max(90,p.y-p.t*34),h=x.measureText(p.s).width/2+12,X=clamp(p.x,h,1366-h);x.strokeText(p.s,X,y);x.fillStyle=p.c;x.fillText(p.s,X,y);x.restore();return p.t<1.1;});}
function bar(b){if(!b)return;x.fillStyle='#fff';x.strokeStyle='#1b2a41';x.lineWidth=3;x.beginPath();x.roundRect(1040,8,314,44,22);x.fill();x.stroke();x.save();x.beginPath();x.roundRect(1045,13,304,34,17);x.clip();x.fillStyle=b[2]||'#ffe066';x.fillRect(1045,13,304*clamp(b[1],0,1),34);x.restore();tx(b[0],1197,31,19);}
DR.mini=function(){if(!MG)return;var o=MG.o,G=o.G;o.draw(G,S.dt,S.t);pops(S.dt);if(o.bar)bar(o.bar(G));};
var AV1=window.AVOID;window.AVOID=function(){if(S.scene!=='mini')return AV1?AV1():[];var a=[[1036,0,330,58,6]];if(MG&&MG.o.G.over)a.push([240,100,886,175,8]);return MG&&MG.o.avoid?a.concat(MG.o.avoid(MG.o.G)):a;};
addEventListener('keydown',function(e){if(!MG||!C||!C.live||e.target.tagName==='INPUT')return;if(/^Arrow|^ $/.test(e.key))e.preventDefault();if(!e.repeat&&MG.o.key)MG.o.key(e.key,MG.o.G);KEYS[e.key]=1;});
addEventListener('keyup',function(e){delete KEYS[e.key];if(MG&&MG.o.keyup)MG.o.keyup(e.key,MG.o.G);});addEventListener('blur',function(){KEYS={};});
addEventListener('mouseup',function(){if(MG&&MG.o.up)MG.o.up(MG.o.G);});
/* o: {G (with step, over, ev), job, draw, bar, ev, at, down, move, up, key, pilot, type, ph, linger} */
async function owngame(o){var G=o.G,lin=null;POP=[];KEYS={};G.ev=G.ev||[];$('words').innerHTML='';$('row').innerHTML='';side(0);MG={o:o};S.scene='mini';job(o.job[0],o.job[1]);var inp=null;
 if(o.type){inp=document.createElement('input');inp.placeholder=o.ph;inp.maxLength=12;$('row').append(inp);inp.onkeydown=function(e){if(e.key!=='Enter')return;var v=inp.value.trim().toLowerCase();inp.value='';if(v&&!G.over)o.type(v,G);};inp.focus();MG.inp=inp;}
 help(function(){return G.over?{t:'That go is over. Click Got it to see your score.'}:o.at(G,inp);});
 await new Promise(function(ok){C={live:1,move:function(p,d){if(o.move)o.move(p,G,d);},down:function(p){if(o.down&&!G.over)o.down(p,G);},step:function(d){
  if(!G.over){if(window.PILOT&&o.pilot)o.pilot(G,window.PILOT,d);for(var q=d;q>1e-6&&!G.over;q-=.02)G.step(Math.min(.02,q));}
  G.ev.splice(0).forEach(function(e){if(o.ev)o.ev(e,G);});if(G.over){if(lin==null){lin=o.linger||1.3;hide();}else if((lin-=d)<=0&&ok){var f=ok;ok=null;f();}}}};});
 C=null;cv.style.cursor='default';$('row').innerHTML='';G.log&&G.log();return G;}
function star9(id,b){var m=(S.marks||{})[id],s='Your best is '+b+'.';return!b?'Have another go.':!m?s:b>=m[1]?s+' That is all three stars!':b>=m[0]?s+' Two stars. Get '+m[1]+' for the third.':s+' One star. Get '+m[0]+' for the second.';}
function lounge(){C=null;S.scene='room';S.ill=0;S.sad=0;S.joy=1;S.hat=0;S.trick='';S.x=683;S.y=318;S.r=84;side(0);$('words').innerHTML='';}
async function xgo(id,title,sub,play,say2){S.best=S.best||{};S.lv=S.lv||{};var best=S.best[id]!=null?S.best[id]:null;
 for(;;){lounge();job(title,sub[Math.min(sub.length-1,L9(id))]);if(!await row([{t:'Start',v:1,g:1},{t:'Back to More to try',v:0}],{t:'Read the top lines. Then click Start. To pick another one, click Back to More to try.',b:'Start'}))return best;
  var n=Math.max(0,Math.round(await play(L9(id)))),rec=best!==null&&n>best;best=best===null?n:Math.max(best,n);S.best[id]=best;var m=(S.marks||{})[id];if(m&&n>=m[0])S.lv[id]=Math.min(9,L9(id)+1);if(HOST&&HOST.best)HOST.best(id,n,S.lv);
  G.log.push(['x-'+id,'score '+n,'best '+best]);lounge();if(rec||m&&n>=m[1]){flash();talk(rec?'our best!':'wow!',1500);[523,659,784,1046].forEach(function(f,i){setTimeout(function(){snd(f,.25,'triangle',.1);},i*110);});}
  job(say2(n).replace(/\b1 (metre|point)s\b/,'1 $1')+(rec?' That beats your best!':''),star9(id,best));
  if(!await row([{t:'Play again',v:1},{t:'Back to More to try',v:0,g:1}],{t:'Click Play again, or Back to More to try.',b:'Play again'}))return best;}}
window.D2={rnd:rnd,clamp:clamp,tx:tx,sky:sky,cloud:cloud,hearts:hearts,pop:pop,owngame:owngame,xgo:xgo,keys:function(){return KEYS;}};

/* ---- dot: the street again, all eight houses ---- */
var XP=window.XP=window.XP||{};
XP.dot=function(){return xgo('dot','Save all eight houses.',['A new worm, a new street. Can you keep every house well?','This worm is faster. Can you keep every house well?'],function(l){return house({mode:2,l:l});},function(n){return n===8?'All eight houses stayed well!':n?n+(n===1?' house':' houses')+' never got ill.':'The worm got into Dot\'s house.';});};
})();
