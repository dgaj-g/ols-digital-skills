/* what was drawn a moment ago: speech bubbles and labels the help words must not cover */
var SEEN9={t:-1,z:[]};function seen9(z){if(SEEN9.t!==S.t||SEEN9.z.length>60)SEEN9={t:S.t,z:[]};SEEN9.z.push(z);}
/* text, labels, speech, and her cut-out front */
function tx(s,a,b,z,c,al){x.font='800 '+(z||18)+'px Nunito,Arial';x.fillStyle=c||'#2b1a0a';x.textAlign=al||'center';x.textBaseline='middle';x.fillText(s,a,b);}
function box(a,b,w,h,c,r,st){x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,r||8);x.fill();if(st){x.strokeStyle=st;x.lineWidth=3;x.stroke();}}
function talkB(s,a,b){bub(s,a,b,400,18);}
/* speech on a torn strip of paper; (a,b) is the middle, tail points down to (ta,tb) if given */
function bub(s,a,b,mx,z,ta,tb){z=z||19;x.font='800 '+z+'px Nunito,Arial';var L=[],l='';s.split(' ').forEach(function(w){if(l&&x.measureText(l+' '+w).width>(mx||240)){L.push(l);l=w;}else l=l?l+' '+w:w;});L.push(l);var w=Math.max.apply(0,L.map(function(q){return x.measureText(q).width;}))/2+13,h=L.length*(z+3)/2+6;seen9([a-w,b-h,w*2,h*2+(tb>b?Math.min(30,tb-b-h):0),8]);a=Math.max(w+6,Math.min(W-w-6,a));if(S.scene==='hide'&&b<112&&a<942)a=Math.min(a,934-w);
 if(ta!==undefined){pp([ta,tb,a-11,b+h-3,a+13,b+h-3],'#fff',0);}pp([a-w,b-h+2,a+w-3,b-h-2,a+w,b+h-2,a-w+3,b+h+2],'#fff',0);L.forEach(function(q,i){tx(q,a,b-h+6+(i+.5)*(z+3),z,'#1d1230');});}
var BWID=430,BHEI=250,FX=[452,62,1.2];
/* the box, seen from the front, with whatever holes are in it now */
function holeBox(a,b,k,sel){var F=S.front||HPLAIN.map(function(h){return{k:h.k,x:h.x-43,y:h.y,s:'M',w:h.w};});pp([a-14,b-13,a+BWID*k+15,b-10,a+BWID*k+13,b+BHEI*k+12,a-13,b+BHEI*k+14],'#d9975a',6);x.strokeStyle='rgba(120,65,20,.16)';x.lineWidth=2;for(var i=6;i<BWID*k;i+=13*Math.max(k,.7)){x.beginPath();x.moveTo(a+i,b-8);x.lineTo(a+i,b+BHEI*k+8);x.stroke();}
 F.forEach(function(q){var z=SZ[q.s],X0=a+q.x*k,Y0=b+q.y*k,w=z[0]*k,h=z[1]*k;pp([X0,Y0+1,X0+w,Y0-1,X0+w-1,Y0+h,X0+1,Y0+h+1],q===sel?'#ffd43b':'#fff',0);x.strokeStyle=q===sel?'#e8590c':'#7a4a1c';x.lineWidth=q===sel?5:3;x.strokeRect(X0,Y0,w,h);var s=q.w||'?';tx(s,X0+w/2,Y0+h/2+1,fit(s,w-10,z[2]*k),'#1864ab');});}
function fit(s,w,z){for(;z>8;z--){x.font='800 '+z+'px Nunito,Arial';if(x.measureText(s).width<=w)break;}return z;}
/* cutting time: Kit shows how high Kit can reach, Mrs Pringle likes every bit of light */
function front(sel){hall({fl:334,win:[[24,120]],clk:[1050,58,36]});var F=S.front,k=F.some(function(b){return b.k==='table'&&b.y>=125;}),cur=F.reduce(function(a,b){return a+(b.s==='L'?2:b.s==='M'?1:0);},0);
 var wait=S.t-(S.cut0||S.t),mad=wait>70;(S.wait||[3,8]).forEach(function(m,i){person(m,212+i*66,356,{fold:wait>35,cross:mad,look:1});});person(PRI,348,356,{happy:cur>3,look:1});person(6,412,358,{board:!k,up:k,happy:k,look:1,wide:k&&S.t%2<.6});
 holeBox(FX[0],FX[1],FX[2],sel);x.setLineDash([9,8]);x.strokeStyle='#5f3dc4';x.lineWidth=3;x.beginPath();x.moveTo(FX[0]-8,FX[1]+150);x.lineTo(FX[0]+524,FX[1]+150);x.stroke();x.setLineDash([]);tx('Kit can reach below this line',FX[0]+400,FX[1]+162,14,'#5f3dc4');if(k)bub('I can reach!',395,216,200,17);}
