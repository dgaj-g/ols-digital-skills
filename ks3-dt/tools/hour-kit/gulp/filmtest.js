/* node filmtest.js : her film must come back the same, and the shared copy must stay under 950 characters */
global.window=global;const fs=require('fs'),P=__dirname+'/../../../platform/assets/gulp/hour/game/film.js';(0,eval)(fs.readFileSync(P,'utf8'));
let s=7;const R=(a,b)=>{s=(s*16807)%2147483647;return a+(b-a)*s/2147483647;},v=()=>[R(-1.4,1.4),R(-1.4,1.4)];
const fr=()=>({b:'garden',p:{x:R(-8,8),y:R(-1,4),a:v(),b:v(),c:v(),d:v(),n:R(-1,1),m:1,k:R(.5,1.6),e:0},v:true,g:{x:R(-10,10),o:.5,h:0,k:1},f:[['Pip',R(-6,6),0,1],['Dot',R(-6,6),R(0,3),1]],o:[['piano',R(-6,6),R(0,5),2]]});
const F=Array.from({length:77},fr),t=Film.pack(F),B=Film.open(t);let worst=0;
const cmp=(a,b,p)=>{if(typeof a==='number'){const d=Math.abs(a-b);if(!(d<=.1)){console.log('DIFF',p,a,b);process.exitCode=1;}worst=Math.max(worst,d);}else if(a&&typeof a==='object')Object.keys(a).forEach(k=>cmp(a[k],b&&b[k],p+'.'+k));else if(a!==b&&a!==undefined){console.log('DIFF',p,a,b);process.exitCode=1;}};
F.slice(0,20).forEach((f,i)=>cmp(f,B[i],i));
const S={name:'Wwwwwwwwwwwwww',title:'"\\The very long film name of 30',took:88,look:{skin:3,body:2,hair:4,hc:4,eyes:2,top:6,extra:5,bits:Array.from({length:12},(_,i)=>({k:'spike',q:i%2,x:R(-1,1),y:R(-1,1)}))}};
const sh=Film.share(S,{a:Film.pack(F.slice(0,40)),b:Film.pack(F.slice(40))},['a','b']);const back=JSON.parse(sh);
console.log({pictures:B.length,perPicture:(t.length/77).toFixed(1),worst:worst.toFixed(3),share:sh.length,sharePictures:Film.open(back.f).length,bits:back.l.bits.length});if(sh.length>950||B.length!==77)process.exitCode=1;
